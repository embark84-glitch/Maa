'use strict';
/*
 * B2C: customers find medicine across pharmacies and order from one of them.
 *
 * Privacy by design: customers only ever see a pharmacy's name, area, hours,
 * retail price and an availability level. Wholesale cost, suppliers and exact
 * stock stay with the pharmacy. A customer's address, phone and prescription
 * are shown only to the pharmacy that serves the order (and the address and
 * phone to the driver who carries it).
 */
const { HttpError, requireRole, toBinary, parseDataUrl } = require('../http');
const { deliveryCode } = require('../auth');
const { tx } = require('../store');
const { availability, productKey, suggestPrice } = require('../retail');
const { buildPrompt, parseMatches } = require('../../shared/recognize');
const v = require('../validate');

const ST = {
  PLACED: 'placed', CONFIRMED: 'confirmed', REJECTED: 'rejected', CANCELLED: 'cancelled',
  READY: 'ready', ASSIGNED: 'assigned', PICKED_UP: 'picked_up', DELIVERED: 'delivered',
};
const OPEN_SHOP = "o.type = 'pharmacy' AND o.verified = 1 AND o.retail_enabled = 1";
const LISTED = `s.visible = 1 AND s.qty > 0 AND ${OPEN_SHOP}`;
const MED_COLS = `s.product_key, MAX(s.name) AS name, MAX(s.generic_name) AS generic_name, MAX(s.category) AS category,
  MAX(s.form) AS form, MAX(s.strength) AS strength, MAX(s.pack_size) AS pack_size, MAX(s.image_url) AS image_url,
  MAX(s.rx_required) AS rx_required, MIN(s.retail_price) AS min_price, COUNT(DISTINCT s.pharmacy_id) AS pharmacies`;

const like = (q) => `%${q.replace(/[%_\\]/g, (c) => '\\' + c)}%`;
const shapeMed = (m, city) => ({ ...m, rx_required: !!m.rx_required, city_pharmacies: m.city_pharmacies ?? undefined, city: city || undefined });
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

function addEvent(db, orderId, status, actorId, note = null) {
  db.prepare('INSERT INTO retail_events (order_id, status, note, actor_id) VALUES (?, ?, ?, ?)').run(orderId, status, note, actorId);
}
function move(db, id, from, to, actorId, note = null, extra = {}) {
  const sets = ['status = ?', "updated_at = datetime('now')", ...Object.keys(extra).map((k) => `${k} = ?`)];
  const r = db.prepare(`UPDATE retail_orders SET ${sets.join(', ')} WHERE id = ? AND status IN (${from.map(() => '?').join(',')})`)
    .run(to, ...Object.values(extra), id, ...from);
  if (r.changes !== 1) throw new HttpError(409, `Order cannot move to "${to}" from its current status`);
  addEvent(db, id, to, actorId, note);
}
function restock(db, orderId) {
  for (const it of db.prepare('SELECT shelf_item_id, qty FROM retail_order_items WHERE order_id = ?').all(orderId)) {
    db.prepare('UPDATE shelf_items SET qty = qty + ? WHERE id = ?').run(it.qty, it.shelf_item_id);
  }
}

/** The order as this viewer may see it. */
function loadRetail(db, id, user) {
  const o = db.prepare(`
    SELECT r.*, ph.name AS pharmacy_name, ph.address AS pharmacy_address, ph.city AS pharmacy_city, ph.phone AS pharmacy_phone,
           c.name AS customer_name, d.name AS driver_name, d.phone AS driver_phone, d.vehicle AS driver_vehicle,
           EXISTS (SELECT 1 FROM retail_prescriptions p WHERE p.order_id = r.id) AS has_prescription
      FROM retail_orders r JOIN organizations ph ON ph.id = r.pharmacy_id JOIN users c ON c.id = r.customer_id
      LEFT JOIN users d ON d.id = r.driver_id WHERE r.id = ?`).get(id);
  if (!o) return null;
  const role = user.role;
  const mine = (role === 'customer' && o.customer_id === user.id)
    || (role === 'pharmacy' && o.pharmacy_id === user.org_id)
    || (role === 'driver' && o.fulfilment === 'delivery' && (o.driver_id === user.id || o.status === ST.READY))
    || role === 'admin';
  if (!mine) return null;
  if (role !== 'customer' && role !== 'admin') delete o.code;                    // only the customer holds the handover code
  if (role === 'driver' && o.driver_id !== user.id) { delete o.phone; delete o.customer_name; } // contact only once the job is theirs
  if (role === 'driver') delete o.has_prescription;
  o.has_prescription = !!o.has_prescription;
  o.items = db.prepare(`SELECT i.shelf_item_id, i.name, i.unit_price, i.qty, i.line_total, i.rx_required, s.image_url
    FROM retail_order_items i LEFT JOIN shelf_items s ON s.id = i.shelf_item_id WHERE i.order_id = ?`).all(id)
    .map((i) => ({ ...i, rx_required: !!i.rx_required }));
  o.events = db.prepare(`SELECT e.status, e.note, e.created_at, u.name AS actor_name, u.role AS actor_role
    FROM retail_events e LEFT JOIN users u ON u.id = e.actor_id WHERE e.order_id = ? ORDER BY e.id`).all(id);
  return o;
}

module.exports = (app, { db, recognize }) => {
  const customer = requireRole('customer');
  const pharmacy = requireRole('pharmacy');

  // ---------------------------------------------------------------- browsing (no account needed)

  app.get('/api/shop/home', (req, res) => {
    const categories = db.prepare(`SELECT s.category AS name, COUNT(DISTINCT s.product_key) AS n FROM shelf_items s
      JOIN organizations o ON o.id = s.pharmacy_id WHERE ${LISTED} AND s.category IS NOT NULL GROUP BY s.category ORDER BY n DESC`).all();
    const popular = db.prepare(`SELECT ${MED_COLS} FROM shelf_items s JOIN organizations o ON o.id = s.pharmacy_id
      WHERE ${LISTED} GROUP BY s.product_key ORDER BY pharmacies DESC, name LIMIT 8`).all();
    const pharmacies = db.prepare(`SELECT o.id, o.name, o.city, o.retail_hours AS hours,
        (SELECT COUNT(*) FROM shelf_items s WHERE s.pharmacy_id = o.id AND s.visible = 1 AND s.qty > 0) AS items
      FROM organizations o WHERE ${OPEN_SHOP} ORDER BY o.name`).all();
    res.json({ categories, popular: popular.map((m) => shapeMed(m)), pharmacies });
  });

  app.get('/api/shop/search', (req, res) => {
    const where = [LISTED]; const args = [];
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (q) {
      where.push("(s.name LIKE ?1 ESCAPE '\\' OR s.generic_name LIKE ?1 ESCAPE '\\' OR s.category LIKE ?1 ESCAPE '\\' OR s.barcode = ?2)");
      args.push(like(q), q.replace(/\D/g, '') || '-');
    }
    if (typeof req.query.category === 'string' && req.query.category) { where.push('s.category = ?'); args.push(req.query.category); }
    if (req.query.pharmacy) { where.push('s.pharmacy_id = ?'); args.push(v.int(req.query.pharmacy, 'pharmacy', { min: 1 })); }
    const rows = db.prepare(`SELECT ${MED_COLS} FROM shelf_items s JOIN organizations o ON o.id = s.pharmacy_id
      WHERE ${where.join(' AND ')} GROUP BY s.product_key ORDER BY name LIMIT 80`).all(...args);
    res.json({ results: rows.map((m) => shapeMed(m)) });
  });

  /** One medicine: every pharmacy that has it, cheapest first, and cheaper alternatives with the same active ingredient. */
  app.get('/api/shop/medicine', (req, res) => {
    const key = v.str(req.query.key, 'key', { max: 300 });
    const med = db.prepare(`SELECT ${MED_COLS} FROM shelf_items s JOIN organizations o ON o.id = s.pharmacy_id
      WHERE ${LISTED} AND s.product_key = ? GROUP BY s.product_key`).get(key);
    if (!med) throw new HttpError(404, 'This medicine is not available right now');
    const offers = db.prepare(`SELECT s.id AS item_id, s.retail_price AS price, s.qty, o.id AS pharmacy_id, o.name AS pharmacy_name,
        o.city, o.address, o.retail_hours AS hours, o.retail_delivery_fee AS delivery_fee
      FROM shelf_items s JOIN organizations o ON o.id = s.pharmacy_id WHERE ${LISTED} AND s.product_key = ? ORDER BY s.retail_price, o.name`).all(key)
      .map(({ qty, ...o }) => ({ ...o, availability: availability(qty) }));
    const alternatives = med.generic_name ? db.prepare(`SELECT ${MED_COLS} FROM shelf_items s JOIN organizations o ON o.id = s.pharmacy_id
      WHERE ${LISTED} AND lower(s.generic_name) = lower(?) AND s.product_key != ? GROUP BY s.product_key ORDER BY min_price LIMIT 6`)
      .all(med.generic_name, key) : [];
    res.json({ medicine: shapeMed(med), offers, alternatives: alternatives.map((m) => shapeMed(m)) });
  });

  /** A pharmacy's shop page: its listed items (prices and availability only). */
  app.get('/api/shop/pharmacies/:id', (req, res) => {
    const o = db.prepare(`SELECT o.id, o.name, o.city, o.address, o.retail_hours AS hours, o.retail_delivery_fee AS delivery_fee
      FROM organizations o WHERE o.id = ? AND ${OPEN_SHOP}`).get(v.int(req.params.id, 'id', { min: 1 }));
    if (!o) throw new HttpError(404, 'This pharmacy is not selling online right now');
    const items = db.prepare(`SELECT s.id AS item_id, s.product_key, s.name, s.generic_name, s.category, s.form, s.strength, s.pack_size,
        s.image_url, s.rx_required, s.retail_price AS price, s.qty FROM shelf_items s JOIN organizations o ON o.id = s.pharmacy_id
      WHERE ${LISTED} AND s.pharmacy_id = ? ORDER BY s.name`).all(o.id)
      .map(({ qty, ...i }) => ({ ...i, rx_required: !!i.rx_required, availability: availability(qty) }));
    res.json({ pharmacy: o, items });
  });

  /** Find by photo: a box, a strip or a prescription. Suggests medicines on sale; the customer chooses. */
  app.post('/api/shop/recognize', async (req, res) => {
    if (!recognize) throw new HttpError(503, 'Photo ordering is not set up on this server', { code: 'recognition_unavailable' });
    const img = parseDataUrl(req.body?.image);
    if (!img || !PHOTO_TYPES.includes(img.mime)) throw new HttpError(400, 'Upload a JPEG, PNG or WebP photo');
    if (img.bytes.length > 4_500_000) throw new HttpError(413, 'Upload is too large');
    const meds = db.prepare(`SELECT ${MED_COLS} FROM shelf_items s JOIN organizations o ON o.id = s.pharmacy_id
      WHERE ${LISTED} GROUP BY s.product_key ORDER BY name`).all();
    const catalog = meds.map((m, i) => ({ ...m, id: i + 1 }));
    const answer = await recognize({ prompt: buildPrompt(catalog), mime: img.mime, b64: img.b64, bytes: img.bytes });
    const { matches, not_found: notFound } = parseMatches(answer, catalog);
    res.json({ results: matches.map((m) => shapeMed(meds[m.product_id - 1])), not_found: notFound });
  });

  // ---------------------------------------------------------------- customer orders

  app.post('/api/shop/orders', customer, (req, res) => {
    const b = req.body || {};
    const pharmacyId = v.int(b.pharmacy_id, 'pharmacy_id', { min: 1 });
    const shop = db.prepare(`SELECT o.* FROM organizations o WHERE o.id = ? AND ${OPEN_SHOP}`).get(pharmacyId);
    if (!shop) throw new HttpError(400, 'This pharmacy is not selling online right now');
    if (!Array.isArray(b.items) || !b.items.length) throw new HttpError(400, 'items must be a non-empty list');
    if (b.items.length > 100) throw new HttpError(400, 'Too many items in one order');
    const fulfilment = b.fulfilment === 'pickup' ? 'pickup' : 'delivery';
    const address = fulfilment === 'delivery' ? v.str(b.address, 'address', { max: 300 }) : null;
    const phone = v.str(b.phone, 'phone', { max: 30 });
    const notes = v.str(b.notes, 'notes', { required: false, max: 500 });
    const qtyById = new Map();
    for (const it of b.items) {
      const id = v.int(it?.item_id, 'item_id', { min: 1 });
      qtyById.set(id, (qtyById.get(id) || 0) + v.int(it?.qty, 'qty', { min: 1, max: 50 }));
    }

    const orderId = tx(db, () => {
      const lines = [];
      for (const [id, qty] of qtyById) {
        const s = db.prepare('SELECT * FROM shelf_items WHERE id = ? AND pharmacy_id = ? AND visible = 1').get(id, pharmacyId);
        if (!s) throw new HttpError(400, 'One of the medicines is no longer available');
        const r = db.prepare("UPDATE shelf_items SET qty = qty - ?, updated_at = datetime('now') WHERE id = ? AND qty >= ?").run(qty, id, qty);
        if (r.changes !== 1) throw new HttpError(409, `Not enough ${s.name} at this pharmacy right now`, { code: 'stock', item_id: id });
        lines.push({ s, qty });
      }
      const rx = lines.some((l) => l.s.rx_required);
      let prescription = null;
      if (rx) {
        prescription = parseDataUrl(b.prescription);
        if (!prescription || !PHOTO_TYPES.includes(prescription.mime)) throw new HttpError(400, 'A photo of the prescription is needed for prescription medicines', { code: 'prescription_required' });
        if (prescription.bytes.length > 4_500_000) throw new HttpError(413, 'Upload is too large');
      }
      const subtotal = lines.reduce((sum, l) => sum + l.s.retail_price * l.qty, 0);
      const fee = fulfilment === 'delivery' ? shop.retail_delivery_fee : 0;
      const r = db.prepare(`INSERT INTO retail_orders (customer_id, pharmacy_id, status, fulfilment, subtotal, delivery_fee, total, address, phone, notes, rx_status, code)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(req.user.id, pharmacyId, ST.PLACED, fulfilment, subtotal, fee, subtotal + fee,
        address, phone, notes, rx ? 'pending' : 'none', deliveryCode());
      const id = Number(r.lastInsertRowid);
      for (const { s, qty } of lines) {
        const label = [s.name, s.strength, s.form, s.pack_size].filter(Boolean).join(' · ');
        db.prepare('INSERT INTO retail_order_items (order_id, shelf_item_id, name, unit_price, qty, line_total, rx_required) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .run(id, s.id, label, s.retail_price, qty, s.retail_price * qty, s.rx_required);
      }
      if (prescription) db.prepare('INSERT INTO retail_prescriptions (order_id, mime, data) VALUES (?, ?, ?)').run(id, prescription.mime, prescription.bytes);
      if (address) db.prepare('UPDATE users SET address = COALESCE(address, ?) WHERE id = ?').run(address, req.user.id);
      addEvent(db, id, ST.PLACED, req.user.id);
      return id;
    });
    res.status(201).json({ order: loadRetail(db, orderId, req.user) });
  });

  app.get('/api/shop/orders', requireRole('customer', 'pharmacy', 'driver', 'admin'), (req, res) => {
    const u = req.user;
    const [where, args] = u.role === 'customer' ? ['r.customer_id = ?', [u.id]]
      : u.role === 'pharmacy' ? ['r.pharmacy_id = ?', [u.org_id]]
        : u.role === 'driver' ? ['r.driver_id = ?', [u.id]] : ['1 = 1', []];
    const st = String(req.query.status || '').split(',').filter((x) => Object.values(ST).includes(x));
    const filter = st.length ? ` AND r.status IN (${st.map(() => '?').join(',')})` : '';
    const rows = db.prepare(`SELECT r.id FROM retail_orders r WHERE ${where}${filter} ORDER BY r.id DESC LIMIT 100`).all(...args, ...st);
    res.json({ orders: rows.map((r) => loadRetail(db, r.id, u)) });
  });

  app.get('/api/shop/orders/:id', requireRole('customer', 'pharmacy', 'driver', 'admin'), (req, res) => {
    const o = loadRetail(db, v.int(req.params.id, 'id', { min: 1 }), req.user);
    if (!o) throw new HttpError(404, 'Order not found');
    res.json({ order: o });
  });

  /** The prescription photo: only the customer who sent it and the pharmacy that serves the order. */
  app.get('/api/shop/orders/:id/prescription', requireRole('customer', 'pharmacy'), (req, res) => {
    const id = v.int(req.params.id, 'id', { min: 1 });
    const o = db.prepare('SELECT customer_id, pharmacy_id FROM retail_orders WHERE id = ?').get(id);
    const allowed = o && ((req.user.role === 'customer' && o.customer_id === req.user.id) || (req.user.role === 'pharmacy' && o.pharmacy_id === req.user.org_id));
    const img = allowed && db.prepare('SELECT mime, data FROM retail_prescriptions WHERE order_id = ?').get(id);
    if (!img) throw new HttpError(404, 'Not found');
    res.set('Cache-Control', 'private, no-store');
    res.type(img.mime).send(toBinary(img.data));
  });

  const ownOrder = (req, field, value) => {
    const o = db.prepare(`SELECT * FROM retail_orders WHERE id = ? AND ${field} = ?`).get(v.int(req.params.id, 'id', { min: 1 }), value);
    if (!o) throw new HttpError(404, 'Order not found');
    return o;
  };
  const respond = (req, res, id) => res.json({ order: loadRetail(db, id, req.user) });

  app.post('/api/shop/orders/:id/cancel', requireRole('customer', 'pharmacy'), (req, res) => {
    const isCustomer = req.user.role === 'customer';
    const o = isCustomer ? ownOrder(req, 'customer_id', req.user.id) : ownOrder(req, 'pharmacy_id', req.user.org_id);
    const reason = v.str(req.body?.reason, 'reason', { required: false, max: 300 });
    tx(db, () => { move(db, o.id, isCustomer ? [ST.PLACED] : [ST.CONFIRMED, ST.READY], ST.CANCELLED, req.user.id, reason); restock(db, o.id); });
    respond(req, res, o.id);
  });

  // ---------------------------------------------------------------- the pharmacy serves the order

  app.post('/api/shop/orders/:id/confirm', pharmacy, (req, res) => {
    const o = ownOrder(req, 'pharmacy_id', req.user.org_id);
    // Prescription medicines: confirming means the pharmacist checked the prescription.
    const extra = o.rx_status === 'pending' ? { rx_status: 'approved' } : {};
    tx(db, () => move(db, o.id, [ST.PLACED], ST.CONFIRMED, req.user.id, o.rx_status === 'pending' ? 'Prescription checked' : null, extra));
    respond(req, res, o.id);
  });

  app.post('/api/shop/orders/:id/reject', pharmacy, (req, res) => {
    const o = ownOrder(req, 'pharmacy_id', req.user.org_id);
    const reason = v.str(req.body?.reason, 'reason', { max: 300 });
    const extra = o.rx_status === 'pending' && req.body?.prescription_problem ? { rx_status: 'rejected' } : {};
    tx(db, () => { move(db, o.id, [ST.PLACED], ST.REJECTED, req.user.id, reason, extra); restock(db, o.id); });
    respond(req, res, o.id);
  });

  app.post('/api/shop/orders/:id/ready', pharmacy, (req, res) => {
    const o = ownOrder(req, 'pharmacy_id', req.user.org_id);
    tx(db, () => move(db, o.id, [ST.CONFIRMED], ST.READY, req.user.id, o.fulfilment === 'pickup' ? 'Ready for pickup at the pharmacy' : 'Packed, waiting for a driver'));
    respond(req, res, o.id);
  });

  /** Pickup at the counter: the customer shows their code. */
  app.post('/api/shop/orders/:id/handover', pharmacy, (req, res) => {
    const o = ownOrder(req, 'pharmacy_id', req.user.org_id);
    if (o.fulfilment !== 'pickup') throw new HttpError(409, 'This order is delivered by a driver');
    if (o.status !== ST.READY) throw new HttpError(409, 'Order cannot move to "delivered" from its current status');
    if (v.str(req.body?.code, 'code', { max: 10 }) !== o.code) throw new HttpError(400, 'Delivery code is incorrect');
    tx(db, () => move(db, o.id, [ST.READY], ST.DELIVERED, req.user.id, 'Collected at the pharmacy'));
    respond(req, res, o.id);
  });

  // ---------------------------------------------------------------- drivers

  app.get('/api/shop/deliveries/available', requireRole('driver'), (req, res) => {
    const rows = db.prepare(`SELECT r.id FROM retail_orders r WHERE r.status = ? AND r.fulfilment = 'delivery' ORDER BY r.updated_at`).all(ST.READY);
    res.json({ jobs: rows.map((r) => loadRetail(db, r.id, req.user)) });
  });

  app.post('/api/shop/deliveries/:id/:act', requireRole('driver'), (req, res) => {
    const id = v.int(req.params.id, 'id', { min: 1 });
    const o = db.prepare("SELECT * FROM retail_orders WHERE id = ? AND fulfilment = 'delivery'").get(id);
    if (!o) throw new HttpError(404, 'Delivery not found');
    const act = req.params.act;
    if (act === 'claim') {
      tx(db, () => move(db, id, [ST.READY], ST.ASSIGNED, req.user.id, `Driver ${req.user.name} assigned`, { driver_id: req.user.id }));
    } else {
      if (o.driver_id !== req.user.id) throw new HttpError(404, 'Delivery not found');
      if (act === 'pickup') tx(db, () => move(db, id, [ST.ASSIGNED], ST.PICKED_UP, req.user.id, 'Collected from the pharmacy, on the way'));
      else if (act === 'deliver') {
        if (o.status !== ST.PICKED_UP) throw new HttpError(409, 'Order has not been picked up yet');
        if (v.str(req.body?.code, 'code', { max: 10 }) !== o.code) throw new HttpError(400, 'Delivery code is incorrect');
        tx(db, () => move(db, id, [ST.PICKED_UP], ST.DELIVERED, req.user.id, 'Handed over to the customer'));
      } else throw new HttpError(404, 'Not found');
    }
    respond(req, res, id);
  });

  // ---------------------------------------------------------------- the pharmacy's shelf and shop settings

  app.get('/api/pharmacy/shelf', pharmacy, (req, res) => {
    const items = db.prepare('SELECT * FROM shelf_items WHERE pharmacy_id = ? ORDER BY visible DESC, name').all(req.user.org_id)
      .map((i) => ({ ...i, rx_required: !!i.rx_required, visible: !!i.visible }));
    const s = db.prepare('SELECT retail_enabled, retail_markup, retail_delivery_fee, retail_hours FROM organizations WHERE id = ?').get(req.user.org_id);
    res.json({ items, settings: { ...s, retail_enabled: !!s.retail_enabled } });
  });

  app.patch('/api/pharmacy/shelf/:id', pharmacy, (req, res) => {
    const id = v.int(req.params.id, 'id', { min: 1 });
    if (!db.prepare('SELECT 1 FROM shelf_items WHERE id = ? AND pharmacy_id = ?').get(id, req.user.org_id)) throw new HttpError(404, 'Product not found');
    const b = req.body || {}; const p = {};
    if (b.retail_price !== undefined) p.retail_price = v.money(b.retail_price, 'retail_price');
    if (b.qty !== undefined) p.qty = v.int(b.qty, 'qty', { min: 0, max: 1_000_000 });
    if (b.visible !== undefined) p.visible = b.visible ? 1 : 0;
    if (b.rx_required !== undefined) p.rx_required = b.rx_required ? 1 : 0;
    if (Object.keys(p).length) {
      db.prepare(`UPDATE shelf_items SET ${Object.keys(p).map((k) => `${k} = ?`).join(', ')}, updated_at = datetime('now') WHERE id = ?`).run(...Object.values(p), id);
    }
    const item = db.prepare('SELECT * FROM shelf_items WHERE id = ?').get(id);
    res.json({ item: { ...item, rx_required: !!item.rx_required, visible: !!item.visible } });
  });

  /** Add something to the shelf by hand (bought outside Maa). */
  app.post('/api/pharmacy/shelf', pharmacy, (req, res) => {
    const b = req.body || {};
    const item = {
      name: v.str(b.name, 'name', { max: 150 }), generic_name: v.str(b.generic_name, 'generic_name', { required: false, max: 150 }),
      category: v.str(b.category, 'category', { required: false, max: 60 }), form: v.str(b.form, 'form', { required: false, max: 60 }),
      strength: v.str(b.strength, 'strength', { required: false, max: 60 }), pack_size: v.str(b.pack_size, 'pack_size', { required: false, max: 60 }),
      barcode: b.barcode ? String(b.barcode).replace(/\D/g, '') || null : null,
    };
    const price = v.money(b.retail_price, 'retail_price');
    const qty = v.int(b.qty ?? 0, 'qty', { min: 0, max: 1_000_000 });
    try {
      const r = db.prepare(`INSERT INTO shelf_items (pharmacy_id, product_key, name, generic_name, category, form, strength, pack_size, barcode, rx_required, retail_price, qty)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(req.user.org_id, productKey(item), item.name, item.generic_name, item.category, item.form,
        item.strength, item.pack_size, item.barcode, b.rx_required ? 1 : 0, price, qty);
      res.status(201).json({ item: db.prepare('SELECT * FROM shelf_items WHERE id = ?').get(r.lastInsertRowid) });
    } catch (e) {
      if (/UNIQUE/.test(e.message)) throw new HttpError(409, 'This medicine is already on your shelf');
      throw e;
    }
  });

  app.put('/api/pharmacy/retail-settings', pharmacy, (req, res) => {
    const b = req.body || {};
    db.prepare('UPDATE organizations SET retail_enabled = ?, retail_markup = ?, retail_delivery_fee = ?, retail_hours = ? WHERE id = ?').run(
      b.retail_enabled ? 1 : 0, v.int(b.retail_markup ?? 25, 'retail_markup', { min: 0, max: 300 }),
      v.money(b.retail_delivery_fee ?? 0, 'retail_delivery_fee'), v.str(b.retail_hours, 'retail_hours', { required: false, max: 120 }), req.user.org_id);
    res.json({ ok: true });
  });

  /** Reprice everything on the shelf from its wholesale cost with the current markup. */
  app.post('/api/pharmacy/shelf/reprice', pharmacy, (req, res) => {
    const markup = db.prepare('SELECT retail_markup FROM organizations WHERE id = ?').get(req.user.org_id).retail_markup;
    const rows = db.prepare(`SELECT s.id, p.price AS cost FROM shelf_items s JOIN products p ON p.id = s.product_id WHERE s.pharmacy_id = ?`).all(req.user.org_id);
    tx(db, () => { for (const r of rows) db.prepare('UPDATE shelf_items SET retail_price = ? WHERE id = ?').run(suggestPrice(r.cost, markup), r.id); });
    res.json({ repriced: rows.length });
  });
};

module.exports.RETAIL_STATUS = ST;
