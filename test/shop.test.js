'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { openDb } = require('../src/db');
const { createApp } = require('../src/app');
const { seed, DEMO_PASSWORD } = require('../src/seed');

let server; let base;
before(async () => {
  const db = openDb(':memory:');
  seed(db);
  const app = createApp({ db, secret: 'test-secret', currency: 'LYD', deliveryFee: 1000 });
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

async function api(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const type = res.headers.get('content-type') || '';
  return { status: res.status, body: type.includes('json') ? await res.json() : await res.arrayBuffer() };
}
const login = async (email) => (await api('POST', '/api/auth/login', { body: { email, password: DEMO_PASSWORD } })).body.token;
const JPEG = 'data:image/jpeg;base64,' + Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 0xff, 0xd9]).toString('base64');
const FORBIDDEN_KEYS = ['qty', 'stock', 'cost', 'price_cost', 'product_id', 'supplier_id', 'supplier_name', 'barcode'];

test('anyone can browse; customers see prices and availability, never stock, cost or suppliers', async () => {
  const home = (await api('GET', '/api/shop/home')).body;
  assert.ok(home.categories.length >= 3);
  assert.ok(home.pharmacies.some((p) => p.name === 'صيدلية الحياة'));
  const { results } = (await api('GET', '/api/shop/search?q=actifed')).body;
  assert.equal(results.length, 1);
  assert.equal(results[0].pharmacies, 2);
  const med = (await api('GET', `/api/shop/medicine?key=${encodeURIComponent(results[0].product_key)}`)).body;
  assert.equal(med.offers.length, 2);
  assert.ok(med.offers[0].price <= med.offers[1].price, 'cheapest first');
  assert.equal(med.offers.find((o) => o.pharmacy_name === 'صيدلية الحياة').availability, 'low', '3 left shows as limited, not as 3');
  for (const o of med.offers) for (const k of FORBIDDEN_KEYS) assert.ok(!(k in o), `offer leaks ${k}`);
  // Same active ingredient, other brand
  const pan = (await api('GET', '/api/shop/search?q=panadol')).body.results[0];
  const alt = (await api('GET', `/api/shop/medicine?key=${encodeURIComponent(pan.product_key)}`)).body.alternatives;
  assert.ok(alt.length >= 1 && alt.every((a) => a.generic_name === 'Paracetamol'));
  // Wholesale stays wholesale
  const customer = await login('customer@maa.test');
  assert.equal((await api('GET', '/api/products', { token: customer })).status, 403);
  assert.equal((await api('GET', '/api/suppliers', { token: customer })).status, 403);
  assert.equal((await api('GET', '/api/orders', { token: customer })).status, 403);
});

test('delivery order: pharmacy confirms, driver delivers with the customer code', async () => {
  const customer = await login('customer@maa.test');
  const pharmacy = await login('pharmacy@maa.test');
  const pharmacy2 = await login('pharmacy2@maa.test');
  const supplier = await login('supplier@maa.test');
  const driver = await login('driver@maa.test');
  const { pharmacy: shop, items } = (await api('GET', '/api/shop/pharmacies/1')).body;
  const dol = items.find((i) => i.name === 'Doliprane Vitamine C');

  assert.equal((await api('POST', '/api/shop/orders', { body: { pharmacy_id: 1, items: [] } })).status, 401, 'account needed to buy');
  const placed = await api('POST', '/api/shop/orders', { token: customer, body: {
    pharmacy_id: shop.id, items: [{ item_id: dol.item_id, qty: 2 }], fulfilment: 'delivery', address: 'حي دمشق', phone: '+218 93 000 0001' } });
  assert.equal(placed.status, 201, JSON.stringify(placed.body));
  const o = placed.body.order;
  assert.equal(o.total, dol.price * 2 + 700);
  assert.match(o.code, /^\d{6}$/);

  const shelf = (await api('GET', '/api/pharmacy/shelf', { token: pharmacy })).body.items.find((i) => i.id === dol.item_id);
  assert.equal(shelf.qty, 38, 'stock reserved');

  // Only the serving pharmacy sees the order, and it never sees the code.
  assert.equal((await api('GET', `/api/shop/orders/${o.id}`, { token: pharmacy2 })).status, 404);
  assert.equal((await api('GET', `/api/shop/orders/${o.id}`, { token: supplier })).status, 403);
  const seen = (await api('GET', `/api/shop/orders/${o.id}`, { token: pharmacy })).body.order;
  assert.equal(seen.code, undefined);
  assert.equal(seen.phone, '+218 93 000 0001');

  await api('POST', `/api/shop/orders/${o.id}/confirm`, { token: pharmacy });
  await api('POST', `/api/shop/orders/${o.id}/ready`, { token: pharmacy });
  const job = (await api('GET', '/api/shop/deliveries/available', { token: driver })).body.jobs.find((j) => j.id === o.id);
  assert.ok(job && job.phone === undefined && job.code === undefined, 'no contact details before the job is taken');
  const claimed = (await api('POST', `/api/shop/deliveries/${o.id}/claim`, { token: driver })).body.order;
  assert.equal(claimed.phone, '+218 93 000 0001');
  await api('POST', `/api/shop/deliveries/${o.id}/pickup`, { token: driver });
  assert.equal((await api('POST', `/api/shop/deliveries/${o.id}/deliver`, { token: driver, body: { code: '000000' === o.code ? '111111' : '000000' } })).status, 400);
  const done = (await api('POST', `/api/shop/deliveries/${o.id}/deliver`, { token: driver, body: { code: o.code } })).body.order;
  assert.equal(done.status, 'delivered');
  const mine = (await api('GET', '/api/shop/orders', { token: customer })).body.orders;
  assert.deepEqual(mine[0].events.map((e) => e.status), ['placed', 'confirmed', 'ready', 'assigned', 'picked_up', 'delivered']);
});

test('prescription medicines need a prescription photo that only that pharmacy can open', async () => {
  const customer = await login('customer@maa.test');
  const pharmacy = await login('pharmacy@maa.test');
  const pharmacy2 = await login('pharmacy2@maa.test');
  const driver = await login('driver@maa.test');
  const { items } = (await api('GET', '/api/shop/pharmacies/1')).body;
  const aug = items.find((i) => i.name === 'Augmentin');
  assert.equal(aug.rx_required, true);
  const body = { pharmacy_id: 1, items: [{ item_id: aug.item_id, qty: 1 }], fulfilment: 'pickup', phone: '+218 93 000 0001' };
  const missing = await api('POST', '/api/shop/orders', { token: customer, body });
  assert.equal(missing.status, 400);
  assert.equal(missing.body.details.code, 'prescription_required');
  const o = (await api('POST', '/api/shop/orders', { token: customer, body: { ...body, prescription: JPEG } })).body.order;
  assert.equal(o.rx_status, 'pending');
  assert.equal((await api('GET', `/api/shop/orders/${o.id}/prescription`, { token: pharmacy })).status, 200);
  assert.equal((await api('GET', `/api/shop/orders/${o.id}/prescription`, { token: pharmacy2 })).status, 404);
  assert.equal((await api('GET', `/api/shop/orders/${o.id}/prescription`, { token: driver })).status, 403);
  const confirmed = (await api('POST', `/api/shop/orders/${o.id}/confirm`, { token: pharmacy })).body.order;
  assert.equal(confirmed.rx_status, 'approved');
  // Pickup at the counter with the customer's code
  await api('POST', `/api/shop/orders/${o.id}/ready`, { token: pharmacy });
  assert.equal((await api('GET', '/api/shop/deliveries/available', { token: driver })).body.jobs.some((j) => j.id === o.id), false, 'pickups never reach drivers');
  const handed = await api('POST', `/api/shop/orders/${o.id}/handover`, { token: pharmacy, body: { code: o.code } });
  assert.equal(handed.body.order.status, 'delivered');
});

test('customer can cancel before confirmation and the stock comes back', async () => {
  const customer = await login('customer@maa.test');
  const { items } = (await api('GET', '/api/shop/pharmacies/4')).body;
  const it = items.find((i) => i.name === '1-2-3');
  const o = (await api('POST', '/api/shop/orders', { token: customer, body: { pharmacy_id: 4, items: [{ item_id: it.item_id, qty: 30 }], fulfilment: 'pickup', phone: '1' } }));
  assert.equal(o.status, 409, 'cannot order more than is on the shelf');
  const ok = (await api('POST', '/api/shop/orders', { token: customer, body: { pharmacy_id: 4, items: [{ item_id: it.item_id, qty: 3 }], fulfilment: 'pickup', phone: '1' } })).body.order;
  await api('POST', `/api/shop/orders/${ok.id}/cancel`, { token: customer });
  const pharmacy2 = await login('pharmacy2@maa.test');
  assert.equal((await api('GET', '/api/pharmacy/shelf', { token: pharmacy2 })).body.items.find((i) => i.id === it.item_id).qty, 20);
});

test('a delivered wholesale order fills the pharmacy shelf with a suggested price', async () => {
  const pharmacy = await login('pharmacy@maa.test');
  const supplier = await login('supplier@maa.test');
  const driver = await login('driver@maa.test');
  const { products } = (await api('GET', '/api/suppliers/2', { token: pharmacy })).body;
  const mel = products.find((p) => p.sku === 'NP-MEL-25');
  const order = (await api('POST', '/api/orders', { token: pharmacy, body: { supplier_id: 2, items: [{ product_id: mel.id, qty: 3 }], payment_terms: 'credit' } })).body.order;
  await api('POST', `/api/orders/${order.id}/accept`, { token: supplier });
  await api('POST', `/api/orders/${order.id}/ready`, { token: supplier });
  await api('POST', `/api/deliveries/${order.id}/claim`, { token: driver });
  await api('POST', `/api/deliveries/${order.id}/pickup`, { token: driver });
  await api('POST', `/api/deliveries/${order.id}/deliver`, { token: driver, body: { code: order.delivery_code } });
  const shelf = (await api('GET', '/api/pharmacy/shelf', { token: pharmacy })).body.items.find((i) => i.name === 'Mellitofix');
  assert.equal(shelf.qty, 3);
  assert.equal(shelf.retail_price, 5750, '46.00 LYD + 25% = 57.50');
  assert.equal(shelf.rx_required, true);
  // The pharmacy controls what is sold
  await api('PATCH', `/api/pharmacy/shelf/${shelf.id}`, { token: pharmacy, body: { retail_price: 55, visible: false } });
  const res = (await api('GET', '/api/shop/search?q=mellitofix')).body.results;
  assert.equal(res[0].pharmacies, 1, 'hidden item does not show for this pharmacy');
  await api('PUT', '/api/pharmacy/retail-settings', { token: pharmacy, body: { retail_enabled: false, retail_markup: 25, retail_delivery_fee: 7 } });
  assert.equal((await api('GET', '/api/shop/pharmacies/1')).status, 404, 'shop closed');
  await api('PUT', '/api/pharmacy/retail-settings', { token: pharmacy, body: { retail_enabled: true, retail_markup: 25, retail_delivery_fee: 7, retail_hours: '9-23' } });
});

test('customers sign up without a license and can buy at once', async () => {
  const r = await api('POST', '/api/auth/register', { body: { role: 'customer', name: 'سعاد', email: 'suad@x.ly', phone: '+218 91 5', password: 'longenough1', address: 'سوق الجمعة', city: 'طرابلس' } });
  assert.equal(r.status, 201);
  assert.equal(r.body.user.organization, null);
  assert.equal(r.body.user.city, 'طرابلس');
  assert.equal((await api('GET', '/api/shop/orders', { token: r.body.token })).status, 200);
});
