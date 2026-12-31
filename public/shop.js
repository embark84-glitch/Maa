'use strict';
/*
 * Maa for customers (B2C), and the pharmacy and driver sides of customer orders.
 * Uses the helpers defined in app.js ($, t, api, money, thumb, openSheet, ICON, ...).
 *
 * The storefront never shows a pharmacy's costs, suppliers or exact stock: the
 * server only sends retail prices and an availability level.
 */

// ---------------------------------------------------------------- cart (one pharmacy at a time)

state.cart = readJson('maa.shopcart', null);
const saveCart = () => localSet('maa.shopcart', state.cart ? JSON.stringify(state.cart) : null);
function cartCount() {
  return state.cart ? Object.values(state.cart.items).reduce((n, i) => n + i.qty, 0) : 0;
}
function cartTotals() {
  const c = state.cart;
  if (!c) return { subtotal: 0, items: [] };
  const items = Object.entries(c.items).map(([id, i]) => ({ id: Number(id), ...i }));
  return { items, subtotal: items.reduce((s, i) => s + i.price * i.qty, 0), rx: items.some((i) => i.rx_required) };
}
/** Add from an offer. A cart holds one pharmacy; switching asks first. */
async function addToCart(offer, med, qty = 1) {
  if (state.cart && state.cart.pharmacy_id !== offer.pharmacy_id && Object.keys(state.cart.items).length) {
    const ok = await confirmSheet(t('Start a new cart?'), t('Your cart has medicines from {name}. An order comes from one pharmacy, so adding this one empties the cart.', { name: esc(state.cart.pharmacy_name) }), t('Start a new cart'));
    if (!ok) return false;
    state.cart = null;
  }
  state.cart ||= { pharmacy_id: offer.pharmacy_id, pharmacy_name: offer.pharmacy_name, delivery_fee: offer.delivery_fee, items: {} };
  const cur = state.cart.items[offer.item_id];
  state.cart.items[offer.item_id] = {
    qty: Math.min(50, (cur?.qty || 0) + qty), name: med.name, strength: med.strength, pack_size: med.pack_size,
    price: offer.price, image_url: med.image_url, rx_required: !!med.rx_required,
  };
  saveCart();
  toast(t('Added {name} to your cart', { name: med.name }));
  refreshCartBadge();
  return true;
}
function refreshCartBadge() {
  const btn = $('.cart-btn');
  if (!btn) return;
  const n = cartCount();
  btn.innerHTML = `${ICON.bag}${n ? `<span class="count">${n}</span>` : ''}`;
}
function confirmSheet(title, text, yes) {
  return new Promise((resolve) => {
    const sh = openSheet(`<h2>${title}</h2><p>${text}</p><div class="row"><button class="primary" id="yes">${yes}</button><button id="no">${t('Cancel')}</button></div>`);
    sh.onClose(() => resolve(false));
    $('#yes', sh.el).onclick = () => { resolve(true); sh.close(); };
    $('#no', sh.el).onclick = () => sh.close();
  });
}

// ---------------------------------------------------------------- shared bits

const CAT_ICON = {
  'مسكنات': ['pill', 18], 'نزلات البرد': ['thermo', 200], 'الحساسية': ['leaf', 110], 'السكري': ['drop', 205],
  'القلب والضغط': ['heart', 350], 'الجهاز الهضمي': ['stomach', 30], 'مضادات حيوية': ['capsule', 265], 'الحلق': ['throat', 330],
  'الجهاز التنفسي': ['lungs', 185],
};
const catIcon = (name) => CAT_ICON[name] || ['pill', hue(name)];
const availLabel = (a) => (a === 'low' ? `<span class="avail low">${t('Limited stock')}</span>` : `<span class="avail">${t('Available')}</span>`);
const rxTag = (m) => (m.rx_required ? `<span class="tag rx">${ICON.rx.replace('width="20" height="20"', 'width="14" height="14"')}${t('Prescription')}</span>` : '');
const medLine = (m) => medMeta(m.generic_name, m.form, m.pack_size);

function medCard(m) {
  return `<button class="med-card" data-key="${esc(m.product_key)}">
    ${thumb(m)}
    <span class="nm">${medName(m)}</span>
    <span class="small muted">${medLine(m)}</span>
    <span class="row small">${rxTag(m)}</span>
    <span class="from"><span class="small muted">${t('from')}</span><span class="price">${money(m.min_price)}</span></span>
    <span class="small muted">${m.pharmacies === 1 ? t('at 1 pharmacy') : t('at {n} pharmacies', { n: m.pharmacies })}</span>
  </button>`;
}
function resultRow(m) {
  return `<button class="result" data-key="${esc(m.product_key)}">
    ${thumb(m)}
    <span class="pinfo">
      <strong>${medName(m)}</strong>
      <span class="small muted">${medLine(m)}</span>
      <span class="row small">${rxTag(m)}<span class="muted">${m.pharmacies === 1 ? t('at 1 pharmacy') : t('at {n} pharmacies', { n: m.pharmacies })}</span></span>
    </span>
    <span class="price">${money(m.min_price)}</span>
  </button>`;
}
function bindMedLinks(root) {
  $$('[data-key]', root).forEach((b) => { b.onclick = () => { state.medKey = b.dataset.key; location.hash = '#medicine'; }; });
}

/** Find by photo: a pack, a strip or a prescription. */
function photoSearch(file) {
  const sheet = openSheet(`<h2>${t('Find by photo')}</h2>
    <div class="photo-wrap"><img id="pv" alt=""></div><div id="pb"><p class="muted">${t('Reading the photo… this can take up to a minute.')}</p></div>`);
  $('#pv', sheet.el).src = URL.createObjectURL(file);
  (async () => {
    try {
      const r = await api('POST', '/api/shop/recognize', { image: await shrinkImage(file) });
      if (!sheet.open()) return;
      sheet.close();
      state.photoResults = r;
      state.search = { q: '', category: '' };
      if (location.hash === '#search') render(); else location.hash = '#search';
    } catch (e) {
      if (!sheet.open()) return;
      const code = e.details?.code;
      $('#pb', sheet.el).innerHTML = `<p class="err">${esc(code === 'recognition_unavailable' ? t('Finding by photo is not set up yet.')
        : code === 'not_granted' ? t('Photo reading needs your permission to use Claude. Allow it and try again.') : e.message)}</p><button id="cl">${t('Close')}</button>`;
      $('#cl', sheet.el).onclick = sheet.close;
    }
  })();
}
const photoButton = (cls = 'camera') => `<label class="${cls}" for="findPhoto" title="${t('Find by photo')}">${ICON.camera.replace('width="18" height="18"', 'width="22" height="22"')}<span class="sr-only">${t('Find by photo')}</span></label>
  <input type="file" id="findPhoto" accept="image/*" hidden>`;
function bindPhoto(root) {
  const inp = $('#findPhoto', root);
  if (inp) inp.onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) photoSearch(f); };
}

// ---------------------------------------------------------------- home

async function renderStoreHome(view) {
  const { categories, popular, pharmacies } = await api('GET', '/api/shop/home');
  const u = state.user;
  const first = u?.name ? u.name.split(/[\s(]/)[0] : '';
  view.innerHTML = `
    <section class="hero">
      <h1>${first ? t('Hello {name}. What do you need today?', { name: esc(first) }) : t('Your medicine, found and delivered.')}</h1>
      <p>${t('Search every pharmacy on Maa at once, compare prices, and get it delivered or ready for pickup.')}</p>
      <form class="searchbox" id="hs" role="search">
        <input id="hq" type="search" enterkeyhint="search" placeholder="${t('Medicine name, active ingredient or symptom')}" aria-label="${t('Search')}">
        ${photoButton()}
      </form>
      <div class="trust">
        <span>${ICON.shield.replace('width="20" height="20"', 'width="16" height="16"')}${t('Licensed pharmacies only')}</span>
        <span>${ICON.rx.replace('width="20" height="20"', 'width="16" height="16"')}${t('Prescriptions checked by a pharmacist')}</span>
        <span>${ICON.cash.replace('width="20" height="20"', 'width="16" height="16"')}${t('Pay on delivery')}</span>
      </div>
    </section>

    ${!u ? `<ol class="how" aria-label="${t('How it works')}">
      <li><strong>${t('Search')}</strong>${t('Type the medicine name, or take a photo of the box.')}</li>
      <li><strong>${t('Choose a pharmacy')}</strong>${t('See every price side by side. The cheapest is first.')}</li>
      <li><strong>${t('Receive it')}</strong>${t('At your door or at the counter. Pay in cash when you get it.')}</li>
    </ol>` : ''}
    ${categories.length ? `<div class="section-head"><h2>${t('Shop by need')}</h2></div>
    <div class="cat-grid">${categories.map((c) => { const [ic, h] = catIcon(c.name); return `
      <button class="cat-tile" data-cat="${esc(c.name)}"><span class="ic" style="--h:${h}">${ICON[ic]}</span>
        <span>${esc(c.name)}<small>${t('{n} medicines', { n: c.n })}</small></span></button>`; }).join('')}</div>` : ''}

    ${popular.length ? `<div class="section-head"><h2>${t('Popular now')}</h2><a href="#search" class="small">${t('See all')}</a></div>
    <div class="h-scroll">${popular.map(medCard).join('')}</div>` : ''}

    <div class="section-head"><h2>${t('Pharmacies on Maa')}</h2></div>
    <div class="grid">${pharmacies.map((p) => `
      <a class="card pharm-card" href="#pharmacy-${p.id}"><span class="ic">${ICON.store}</span>
        <span><strong>${esc(p.name)}</strong><span class="small muted" style="display:block">${esc(p.city || '')}${p.hours ? ` · ${esc(p.hours)}` : ''}</span></span>
        <span class="small muted">${t('{n} items', { n: p.items })}</span></a>`).join('') || `<div class="card empty">${t('No pharmacies are selling online yet.')}</div>`}
    </div>
    ${!u ? `<div class="card row spread" style="margin-top:1.2rem"><span><strong>${t('Are you a pharmacy or a medicine company?')}</strong>
      <span class="small muted" style="display:block">${t('Order stock, get paid on your terms and sell to customers, all in Maa Business.')}</span></span>
      <a class="btn" href="#business">${t('Maa Business')}</a></div>` : ''}`;
  $('#hs', view).onsubmit = (e) => { e.preventDefault(); state.search = { q: $('#hq', view).value.trim(), category: '' }; state.photoResults = null; location.hash = '#search'; };
  $$('[data-cat]', view).forEach((b) => { b.onclick = () => { state.search = { q: '', category: b.dataset.cat }; state.photoResults = null; location.hash = '#search'; }; });
  bindMedLinks(view);
  bindPhoto(view);
}

// ---------------------------------------------------------------- search

async function renderSearch(view) {
  const s = (state.search ||= { q: '', category: '' });
  const photo = state.photoResults;
  const params = new URLSearchParams();
  if (s.q) params.set('q', s.q);
  if (s.category) params.set('category', s.category);
  const [{ results }, { categories }] = await Promise.all([
    photo ? { results: photo.results } : api('GET', `/api/shop/search?${params}`), api('GET', '/api/shop/home'),
  ]);
  view.innerHTML = `
    <form class="searchbox" id="ss" role="search" style="margin-bottom:.8rem">
      <input id="sq" type="search" enterkeyhint="search" value="${esc(s.q)}" placeholder="${t('Medicine name, active ingredient or symptom')}" aria-label="${t('Search')}" style="box-shadow:var(--shadow-1);border:1px solid var(--line)">
      ${photoButton('tool')}
    </form>
    <div class="chips"><button class="chip ${!s.category ? 'on' : ''}" data-c="">${t('All')}</button>
      ${categories.map((c) => `<button class="chip ${s.category === c.name ? 'on' : ''}" data-c="${esc(c.name)}">${esc(c.name)}</button>`).join('')}</div>
    ${photo ? `<div class="callout small row spread"><span>${t('Results from your photo')}${photo.not_found?.length ? ` · ${t('Not found on Maa:')} ${photo.not_found.map(esc).join('، ')}` : ''}</span>
      <button class="link" id="clearPhoto">${t('Clear')}</button></div>` : ''}
    <p class="small muted">${results.length === 1 ? t('1 medicine') : t('{n} medicines', { n: results.length })}</p>
    ${results.length ? `<div class="results">${results.map(resultRow).join('')}</div>`
      : `<div class="card empty">${t('Nothing found. Try the active ingredient (for example Paracetamol) or another spelling.')}</div>`}`;
  const input = $('#sq', view);
  let timer;
  input.oninput = () => { clearTimeout(timer); timer = setTimeout(() => { state.search.q = input.value.trim(); state.photoResults = null; render(); }, 350); };
  $('#ss', view).onsubmit = (e) => { e.preventDefault(); state.search.q = input.value.trim(); state.photoResults = null; render(); };
  $$('[data-c]', view).forEach((b) => { b.onclick = () => { state.search.category = b.dataset.c; state.photoResults = null; render(); }; });
  $('#clearPhoto', view)?.addEventListener('click', () => { state.photoResults = null; render(); });
  bindMedLinks(view);
  bindPhoto(view);
  if (!photo) setTimeout(() => { const i = $('#sq'); if (i && document.activeElement !== i && s.q) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 0);
}

// ---------------------------------------------------------------- one medicine: where to buy it

async function renderMedicine(view) {
  if (!state.medKey) { location.hash = '#search'; return; }
  const { medicine: m, offers, alternatives } = await api('GET', `/api/shop/medicine?key=${encodeURIComponent(state.medKey)}`);
  const best = offers[0];
  const back = `<p><a href="#search">${I18N.lang === 'ar' ? '→' : '←'} ${t('Back to search')}</a></p>`;
  view.innerHTML = `${back}
    <div class="med-hero">
      ${thumb(m, 'xl')}
      <div class="stack">
        <div>
          <h1>${medName(m)}</h1>
          <div class="muted">${medLine(m)}</div>
        </div>
        <div class="row">${rxTag(m)}${m.category ? `<span class="tag">${esc(m.category)}</span>` : ''}</div>
        ${best ? `<div class="best"><span><span class="tag sun">${t('Best price')}</span><span class="small" style="display:block;margin-top:.3rem">${esc(best.pharmacy_name)}</span></span>
          <span class="price">${money(best.price)}</span></div>` : ''}
        ${m.rx_required ? `<div class="safe-note">${ICON.rx}<span>${t('Prescription medicine: you will add a photo of your prescription at checkout, and the pharmacist checks it before preparing your order.')}</span></div>` : ''}
        <div class="card">
          <h2>${offers.length === 1 ? t('Available at 1 pharmacy') : t('Available at {n} pharmacies', { n: offers.length })}</h2>
          ${offers.map((o) => `
            <div class="offer">
              <span><strong>${esc(o.pharmacy_name)}</strong>
                <span class="small muted" style="display:block">${esc([o.city, o.hours].filter(Boolean).join(' · '))}</span>
                <span class="row small">${availLabel(o.availability)}<span class="muted">${t('Delivery {fee}', { fee: money(o.delivery_fee) })}</span></span></span>
              <span class="stack" style="justify-items:end;gap:.35rem"><span class="price">${money(o.price)}</span>
                <button class="primary small-btn" data-offer="${o.item_id}">${t('Add to cart')}</button></span>
            </div>`).join('')}
        </div>
      </div>
    </div>
    ${alternatives.length ? `<div class="section-head"><h2>${t('Same active ingredient')}</h2></div>
      <div class="safe-note" style="margin-bottom:.7rem">${ICON.shield}<span>${t('These contain the same active ingredient. Ask your pharmacist before switching, especially for long-term treatment.')}</span></div>
      <div class="h-scroll">${alternatives.map((a) => {
        const save = best && a.min_price < best.price ? best.price - a.min_price : 0;
        return medCard(a).replace('<span class="from">', save ? `<span class="tag sun">${t('Save {amount}', { amount: money(save) })}</span><span class="from">` : '<span class="from">');
      }).join('')}</div>` : ''}`;
  $$('[data-offer]', view).forEach((b) => {
    b.onclick = action(async () => { await addToCart(offers.find((o) => String(o.item_id) === b.dataset.offer), m); });
  });
  bindMedLinks(view);
}

// ---------------------------------------------------------------- a pharmacy's shop

async function renderPharmacyStore(view, id) {
  const { pharmacy: p, items } = await api('GET', `/api/shop/pharmacies/${id}`);
  view.innerHTML = `
    <div class="card row spread" style="margin-bottom:1rem">
      <span class="row"><span class="thumb ph" style="--h:${hue(p.name)}">${ICON.store}</span>
        <span><h1 style="margin:0">${esc(p.name)}</h1><span class="small muted">${esc([p.address, p.city].filter(Boolean).join('، '))}</span>
        <span class="row small muted">${p.hours ? `${ICON.clock.replace('width="20" height="20"', 'width="15" height="15"')} ${esc(p.hours)} · ` : ''}${t('Delivery {fee}', { fee: money(p.delivery_fee) })}</span></span></span>
    </div>
    <input id="pq" class="search" type="search" placeholder="${t('Search this pharmacy')}" aria-label="${t('Search')}">
    <div class="results">${items.map((i) => `
      <div class="result" data-name="${esc([i.name, i.generic_name, i.category].join(' ').toLowerCase())}">
        ${thumb(i)}
        <span class="pinfo"><strong>${medName(i)}</strong>
          <span class="small muted">${medLine(i)}</span><span class="row small">${rxTag(i)}${availLabel(i.availability)}</span></span>
        <span class="stack" style="justify-items:end;gap:.35rem"><span class="price">${money(i.price)}</span>
          <button class="primary small-btn" data-item="${i.item_id}">${t('Add')}</button></span>
      </div>`).join('') || `<div class="card empty">${t('Nothing on sale here right now.')}</div>`}</div>`;
  $('#pq', view).oninput = (e) => { const q = e.target.value.trim().toLowerCase(); $$('[data-name]', view).forEach((r) => { r.hidden = q && !r.dataset.name.includes(q); }); };
  $$('[data-item]', view).forEach((b) => {
    const i = items.find((x) => String(x.item_id) === b.dataset.item);
    b.onclick = action(() => addToCart({ ...i, pharmacy_id: p.id, pharmacy_name: p.name, delivery_fee: p.delivery_fee }, i));
  });
}

// ---------------------------------------------------------------- cart & checkout

async function renderCart(view) {
  const c = state.cart;
  const { items, subtotal, rx } = cartTotals();
  if (!c || !items.length) {
    view.innerHTML = `<div class="track-hero"><span class="ic">${ICON.bag}</span><h1>${t('Your cart is empty')}</h1>
      <p class="muted">${t('Find a medicine and add it from the pharmacy with the best price.')}</p><a class="btn primary" href="#search">${t('Find medicine')}</a></div>`;
    return;
  }
  const u = state.user;
  const mode = state.fulfilment || 'delivery';
  const fee = mode === 'delivery' ? c.delivery_fee : 0;
  view.innerHTML = `
    <h1>${t('Your cart')}</h1>
    <div class="checkout">
      <div class="stack">
        <div class="card stack">
          <div class="row spread"><h2 style="margin:0">${esc(c.pharmacy_name)}</h2><a class="small" href="#pharmacy-${c.pharmacy_id}">${t('Add more from this pharmacy')}</a></div>
          ${items.map((i) => `
            <div class="with-thumb" style="justify-content:space-between">
              <span class="with-thumb">${thumb(i, 'sm')}<span><strong>${medName(i)}</strong> <span class="small muted">${medMeta(i.pack_size)}</span>
                <span class="row small">${rxTag(i)}<span class="muted">${money(i.price)}</span></span></span></span>
              <span class="stepper"><button data-dec="${i.id}" aria-label="${t('Less')}">−</button><input value="${i.qty}" readonly aria-label="${t('Quantity')}"><button data-inc="${i.id}" aria-label="${t('More')}">+</button></span>
            </div>`).join('')}
          <div class="totals">
            <div class="row spread"><span>${t('Medicines')}</span><span>${money(subtotal)}</span></div>
            <div class="row spread"><span>${t('Delivery')}</span><span>${fee ? money(fee) : t('Free')}</span></div>
            <div class="row spread grand"><strong>${t('Total')}</strong><strong class="price">${money(subtotal + fee)}</strong></div>
          </div>
        </div>
      </div>
      <form class="card stack" id="co">
        <div class="seg" role="tablist"><button type="button" class="${mode === 'delivery' ? 'on' : ''}" data-mode="delivery">${t('Delivery')}</button>
          <button type="button" class="${mode === 'pickup' ? 'on' : ''}" data-mode="pickup">${t('Pick up at the pharmacy')}</button></div>
        ${mode === 'delivery' ? `<label>${t('Delivery address')}<input name="address" required value="${esc(u?.address || '')}" placeholder="${t('Area, street, building')}"></label>` : `<p class="small muted">${t('The pharmacy tells you when it is ready. Show your code at the counter.')}</p>`}
        <label>${t('Phone')}<input name="phone" type="tel" dir="ltr" required value="${esc(u?.phone || '')}"></label>
        ${rx ? `<div class="rx-box"><strong>${ICON.rx.replace('width="20" height="20"', 'width="16" height="16"')} ${t('Prescription needed')}</strong>
          <span class="small">${t('Add a clear photo of your prescription. Only the pharmacist preparing your order can see it.')}</span>
          <img id="rxPrev" alt="" hidden>
          <label class="btn" for="rxFile">${ICON.camera}<span id="rxLbl">${t('Add prescription photo')}</span></label>
          <input type="file" id="rxFile" accept="image/*" hidden></div>` : ''}
        <label>${t('Notes for the pharmacy (optional)')}<textarea name="notes" rows="2" maxlength="500"></textarea></label>
        <div class="safe-note">${ICON.cash}<span>${t('You pay in cash when you receive your order. Prices are set by the pharmacy.')}</span></div>
        ${u ? `<button class="primary big" type="submit" id="placeOrder">${t('Place order · {amount}', { amount: money(subtotal + fee) })}</button>`
          : `<button class="primary big" type="button" id="toLogin">${t('Sign in to order')}</button>`}
      </form>
    </div>`;
  const change = (id, d) => {
    const it = state.cart.items[id];
    it.qty += d;
    if (it.qty <= 0) delete state.cart.items[id];
    if (!Object.keys(state.cart.items).length) state.cart = null;
    saveCart(); render();
  };
  $$('[data-inc]', view).forEach((b) => { b.onclick = () => change(b.dataset.inc, 1); });
  $$('[data-dec]', view).forEach((b) => { b.onclick = () => change(b.dataset.dec, -1); });
  $$('[data-mode]', view).forEach((b) => { b.onclick = () => { state.fulfilment = b.dataset.mode; render(); }; });
  let rxData = state.rxData || null;
  const rxFile = $('#rxFile', view);
  if (rxFile) {
    const show = () => { if (rxData) { $('#rxPrev', view).src = rxData; $('#rxPrev', view).hidden = false; $('#rxLbl', view).textContent = t('Change photo'); } };
    show();
    rxFile.onchange = action(async (e) => { const f = e.target.files[0]; if (!f) return; rxData = state.rxData = await shrinkImage(f, 1800, 0.85); show(); });
  }
  $('#toLogin', view)?.addEventListener('click', () => { state.afterLogin = '#cart'; location.hash = '#login'; });
  $('#co', view).onsubmit = action(async (e) => {
    e.preventDefault();
    if (!state.user) { state.afterLogin = '#cart'; location.hash = '#login'; return; }
    if (rx && !rxData) throw new Error(t('Add a photo of your prescription first.'));
    const d = Object.fromEntries(new FormData(e.currentTarget));
    const { order } = await api('POST', '/api/shop/orders', {
      pharmacy_id: c.pharmacy_id, items: items.map((i) => ({ item_id: i.id, qty: i.qty })), fulfilment: mode,
      address: d.address, phone: d.phone, notes: d.notes || undefined, prescription: rx ? rxData : undefined,
    });
    state.cart = null; state.rxData = null; saveCart();
    toast(t('Order placed. The pharmacy has it now.'));
    location.hash = `#track-${order.id}`;
  });
}

// ---------------------------------------------------------------- customer orders

const RETAIL_STATUS = {
  placed: 'Waiting for the pharmacy', confirmed: 'Being prepared', rejected: 'Not accepted', cancelled: 'Cancelled',
  ready: 'Ready', assigned: 'Driver on the way to the pharmacy', picked_up: 'On the way to you', delivered: 'Delivered',
};
const retailLabel = (o) => (o.status === 'ready' ? t(o.fulfilment === 'pickup' ? 'Ready for pickup' : 'Waiting for a driver')
  : o.status === 'delivered' && o.fulfilment === 'pickup' ? t('Collected') : t(RETAIL_STATUS[o.status] || o.status));
const retailPill = (o) => `<span class="status ${o.status === 'confirmed' || o.status === 'ready' ? 'accepted' : o.status === 'picked_up' || o.status === 'assigned' ? 'assigned' : o.status}">${esc(retailLabel(o))}</span>`;
function retailProgress(o) {
  if (['rejected', 'cancelled'].includes(o.status)) return '';
  const steps = o.fulfilment === 'pickup'
    ? [['placed', 'Sent'], ['confirmed', 'Preparing'], ['ready', 'Ready'], ['delivered', 'Collected']]
    : [['placed', 'Sent'], ['confirmed', 'Preparing'], ['ready', 'Packed'], ['picked_up', 'On the way'], ['delivered', 'Delivered']];
  const rank = { placed: 0, confirmed: 1, ready: 2, assigned: 2, picked_up: o.fulfilment === 'pickup' ? 2 : 3, delivered: steps.length - 1 }[o.status];
  return `<ol class="progress" style="--steps:${steps.length}">${steps.map(([, l], i) => `<li class="${i < rank || o.status === 'delivered' ? 'done' : i === rank ? 'current' : ''}"><span class="dot"></span><span>${t(l)}</span></li>`).join('')}</ol>`;
}

async function renderMyOrders(view) {
  const { orders } = await api('GET', '/api/shop/orders');
  view.innerHTML = `<h1>${t('My orders')}</h1>
    ${orders.length ? `<div class="order-list">${orders.map((o) => `
      <a class="card order-card" href="#track-${o.id}">
        <div class="row spread"><strong>${esc(o.pharmacy_name)}</strong>${retailPill(o)}</div>
        <div class="row small">${o.items.slice(0, 4).map((i) => thumb(i, 'sm')).join('')}<span class="muted">${o.items.map((i) => esc(i.name.split(' · ')[0])).join('، ')}</span></div>
        <div class="row spread small"><span class="muted">${when(o.created_at)} · ${t(o.fulfilment === 'pickup' ? 'Pickup' : 'Delivery')}</span><strong class="price">${money(o.total)}</strong></div>
      </a>`).join('')}</div>`
      : `<div class="track-hero"><span class="ic">${ICON.bag}</span><h1>${t('No orders yet')}</h1><a class="btn primary" href="#search">${t('Find medicine')}</a></div>`}`;
  state.refreshTimer = setInterval(() => { if (!document.hidden) render(); }, 20000);
}

/** The customer's live tracking page. */
async function renderTrack(view, id) {
  const { order: o } = await api('GET', `/api/shop/orders/${id}`);
  const icon = { placed: 'clock', confirmed: 'box', ready: o.fulfilment === 'pickup' ? 'store' : 'box', assigned: 'truck', picked_up: 'truck', delivered: 'check', rejected: 'shield', cancelled: 'shield' }[o.status];
  const sub = {
    placed: o.rx_status === 'pending' ? 'The pharmacist is checking your prescription.' : 'The pharmacy will confirm your order shortly.',
    confirmed: 'Your medicines are being prepared.',
    ready: o.fulfilment === 'pickup' ? 'Come to the pharmacy and show your code at the counter.' : 'A driver will collect it soon.',
    assigned: 'A driver is collecting your order from the pharmacy.',
    picked_up: 'Your order is on its way. Give the driver your code when it arrives.',
    delivered: 'Get well soon.',
  }[o.status];
  const showCode = !['delivered', 'rejected', 'cancelled'].includes(o.status);
  const mine = o.status === 'picked_up' || (o.status === 'ready' && o.fulfilment === 'pickup');
  const waitWho = { placed: t('the pharmacy'), confirmed: t('the pharmacy'), ready: t('a driver'), assigned: t('the driver') }[o.status];
  const turnBadge = mine ? `<span class="turn mine">${t('Your turn')}</span>` : waitWho && o.status !== 'placed' ? `<span class="turn">${t('Waiting for {who}', { who: waitWho })}</span>` : '';
  const reason = ['rejected', 'cancelled'].includes(o.status) ? o.events[o.events.length - 1]?.note : null;
  view.innerHTML = `
    <p><a href="#my-orders">${I18N.lang === 'ar' ? '→' : '←'} ${t('My orders')}</a></p>
    <div class="stack">
      <div class="track-hero">
        <span class="ic">${ICON[icon].replace('width="20" height="20"', 'width="30" height="30"')}</span>
        ${turnBadge}
        <h1>${esc(retailLabel(o))}</h1>
        ${sub ? `<p class="muted" style="margin:0">${t(sub)}</p>` : ''}
        ${reason ? `<p class="err" style="margin:0">${esc(reason)}</p>` : ''}
        ${showCode ? `<div class="codebox"><span class="small muted">${t(o.fulfilment === 'pickup' ? 'Your pickup code' : 'Your delivery code')}</span><span class="code" dir="ltr">${esc(o.code)}</span></div>` : ''}
      </div>
      ${retailProgress(o)}
      ${o.driver_name && ['assigned', 'picked_up'].includes(o.status) ? `<div class="card row">${ICON.truck}<span><strong>${esc(o.driver_name)}</strong>${o.driver_vehicle ? ` · ${esc(o.driver_vehicle)}` : ''}${phone(o.driver_phone)}</span></div>` : ''}
      <div class="card stack">
        <div class="row spread"><h2 style="margin:0">${esc(o.pharmacy_name)}</h2><span class="small muted">${t('Order #{id}', { id: o.id })}</span></div>
        <span class="small muted">${esc([o.pharmacy_address, o.pharmacy_city].filter(Boolean).join('، '))}</span>${phone(o.pharmacy_phone)}
        ${o.items.map((i) => `<div class="with-thumb" style="justify-content:space-between"><span class="with-thumb">${thumb(i, 'sm')}${lineName(i.name)}<span class="muted small">× ${i.qty}</span></span><span>${money(i.line_total)}</span></div>`).join('')}
        <div class="totals">
          ${o.delivery_fee ? `<div class="row spread"><span>${t('Delivery')}</span><span>${money(o.delivery_fee)}</span></div>` : ''}
          <div class="row spread grand"><strong>${t('Total, paid in cash')}</strong><strong class="price">${money(o.total)}</strong></div>
        </div>
        ${o.fulfilment === 'delivery' ? `<span class="small muted">${ICON.pin.replace('width="20" height="20"', 'width="15" height="15"')} ${esc(o.address)}</span>` : ''}
        ${o.status === 'placed' ? `<button class="danger" id="cancelOrder">${t('Cancel order')}</button>` : ''}
      </div>
      <div class="card"><h2>${t('Tracking')}</h2><ul class="timeline">${o.events.map((e) => `<li><strong>${esc(retailLabel({ ...o, status: e.status }))}</strong><div class="small muted">${when(e.created_at)}</div></li>`).join('')}</ul></div>
    </div>`;
  $('#cancelOrder', view)?.addEventListener('click', action(async () => {
    if (!(await confirmSheet(t('Cancel this order?'), t('The pharmacy has not started preparing it yet.'), t('Cancel order')))) return;
    await api('POST', `/api/shop/orders/${o.id}/cancel`, {});
    toast(t('Order cancelled')); render();
  }));
  if (!['delivered', 'rejected', 'cancelled'].includes(o.status)) state.refreshTimer = setInterval(() => { if (!document.hidden) render(); }, 12000);
}

async function renderAccount(view) {
  const u = state.user;
  view.innerHTML = `<h1>${t('Account')}</h1>
    <div class="card stack">
      <div class="with-thumb">${thumb({ name: u.name }, 'lg')}<span><strong style="font-size:1.1rem">${esc(u.name)}</strong>
        <span class="small muted" style="display:block">${ltr(u.phone || '')} · ${ltr(u.email)}</span></span></div>
      ${u.address ? `<div class="small">${ICON.pin.replace('width="20" height="20"', 'width="15" height="15"')} ${esc([u.address, u.city].filter(Boolean).join('، '))}</div>` : ''}
      <div class="safe-note">${ICON.lock}<span>${t('Your address, phone and prescriptions are shared only with the pharmacy that serves your order, and the driver who delivers it.')}</span></div>
      <div class="row"><a class="btn" href="#my-orders">${t('My orders')}</a>${SHARED ? '' : `<button class="danger" id="out">${t('Log out')}</button>`}</div>
    </div>`;
  $('#out', view)?.addEventListener('click', logout);
}

// ---------------------------------------------------------------- pharmacy: customer orders

const SHOP_TABS = [['New', 'placed'], ['Preparing', 'confirmed'], ['Ready', 'ready,assigned,picked_up'], ['Done', 'delivered,rejected,cancelled'], ['All', '']];
async function renderShopOrders(view) {
  const tab = state.shopTab ?? 0;
  const { orders } = await api('GET', `/api/shop/orders?status=${SHOP_TABS[tab][1]}`);
  view.innerHTML = `<h1>${t('Customer orders')}</h1>
    <div class="tabs">${SHOP_TABS.map(([l], i) => `<button data-tab="${i}" class="${i === tab ? 'on' : ''}">${t(l)}</button>`).join('')}</div>
    ${orders.length ? `<div class="order-list">${orders.map((o) => `
      <a class="card order-card" href="#sorder-${o.id}">
        <div class="row spread"><strong>${t('Order #{id}', { id: o.id })} · ${esc(o.customer_name)}</strong>${retailPill(o)}</div>
        <div class="row small">${o.rx_status === 'pending' ? `<span class="tag rx">${t('Check prescription')}</span>` : ''}
          <span class="tag">${t(o.fulfilment === 'pickup' ? 'Pickup' : 'Delivery')}</span>
          <span class="muted">${t('{n} items', { n: o.items.length })} · ${when(o.created_at)}</span><strong class="price" style="margin-inline-start:auto">${money(o.total)}</strong></div>
      </a>`).join('')}</div>` : `<div class="card empty">${t('Nothing here yet.')}</div>`}`;
  $$('[data-tab]', view).forEach((b) => { b.onclick = () => { state.shopTab = Number(b.dataset.tab); render(); }; });
  state.refreshTimer = setInterval(() => { if (!document.hidden) render(); }, 15000);
}

/** One customer order, for the pharmacy (prepare, check prescription, hand over) or the driver (deliver). */
async function renderRetailOrder(view, id) {
  const { order: o } = await api('GET', `/api/shop/orders/${id}`);
  const role = state.user.role;
  const back = role === 'driver' ? '#jobs' : '#shop-orders';
  let actions = '';
  if (role === 'pharmacy') {
    if (o.status === 'placed') {
      actions = `${o.rx_status === 'pending' ? `<label class="check"><input type="checkbox" id="rxOk"> ${t('I checked the prescription and it matches the order')}</label>` : ''}
        <div class="row"><button class="primary" id="confirm">${t('Accept and prepare')}</button><button class="danger" id="reject">${t('Decline')}</button></div>`;
    } else if (o.status === 'confirmed') {
      actions = `<div class="row"><button class="primary" id="ready">${t(o.fulfilment === 'pickup' ? 'Ready for pickup' : 'Packed · call a driver')}</button><button class="danger" id="cancel">${t('Cancel order')}</button></div>`;
    } else if (o.status === 'ready' && o.fulfilment === 'pickup') {
      actions = `<form id="handover" class="row"><input name="code" inputmode="numeric" maxlength="6" dir="ltr" placeholder="${t('Code the customer shows')}" required style="max-width:220px">
        <button class="primary" type="submit">${t('Hand over')}</button></form>`;
    }
  } else if (role === 'driver') {
    if (o.status === 'ready') actions = `<button class="primary" id="claim">${t('Take this delivery')}</button>`;
    else if (o.status === 'assigned') actions = `<button class="primary" id="pickup">${t('Collected from the pharmacy')}</button>`;
    else if (o.status === 'picked_up') {
      actions = `<form id="deliverForm" class="row"><input name="code" inputmode="numeric" maxlength="6" dir="ltr" placeholder="${t('6-digit code from the customer')}" required style="max-width:240px">
        <button class="primary" type="submit">${t('Confirm delivery')}</button></form>`;
    }
  }
  view.innerHTML = `
    <p><a href="${back}">${I18N.lang === 'ar' ? '→' : '←'} ${t('Back')}</a></p>
    <div class="row spread"><h1>${t('Order #{id}', { id: o.id })}</h1>${retailPill(o)}</div>
    ${retailProgress(o)}
    <div class="stack">
      ${nextCard(retailNext(o, role), actions)}
      ${role === 'driver' && o.fulfilment === 'delivery' ? `<div class="callout"><strong>${t('Collect {amount} in cash from the customer', { amount: money(o.total) })}</strong></div>` : ''}
      ${role === 'pharmacy' && o.has_prescription ? `<div class="rx-box"><strong>${t('Prescription')}</strong><img id="rxImg" alt="${t('Prescription')}">
        <span class="small muted">${t('Visible only to your pharmacy.')}</span></div>` : ''}
      <div class="grid">
        <div class="card stack small"><h2>${t('Customer')}</h2>
          ${o.customer_name ? `<strong>${esc(o.customer_name)}</strong>` : `<span class="muted">${t('Shown once you take the job')}</span>`}
          ${o.phone ? phone(o.phone) : ''}
          ${o.fulfilment === 'delivery' ? `<span>${ICON.pin.replace('width="20" height="20"', 'width="15" height="15"')} ${esc(o.address || '')}</span>` : `<span class="tag">${t('Pickup at the pharmacy')}</span>`}
        </div>
        <div class="card stack small"><h2>${t('Pharmacy')}</h2><strong>${esc(o.pharmacy_name)}</strong><span>${esc([o.pharmacy_address, o.pharmacy_city].filter(Boolean).join('، '))}</span>${phone(o.pharmacy_phone)}</div>
      </div>
      <div class="card table-wrap"><h2>${t('Items')}</h2><table class="stack-table">
        <tr><th>${t('Product')}</th><th>${t('Qty')}</th><th>${t('Total')}</th></tr>
        ${o.items.map((i) => `<tr><td><div class="with-thumb">${thumb(i, 'sm')}${lineName(i.name)} ${i.rx_required ? `<span class="tag rx">${t('Prescription')}</span>` : ''}</div></td><td data-label="${t('Qty')}">${i.qty}</td><td data-label="${t('Total')}">${money(i.line_total)}</td></tr>`).join('')}
        ${o.delivery_fee ? `<tr class="sum"><td colspan="2" class="muted">${t('Delivery')}</td><td>${money(o.delivery_fee)}</td></tr>` : ''}
        <tr class="sum"><td colspan="2"><strong>${t('Total')}</strong></td><td><strong>${money(o.total)}</strong></td></tr></table>
        ${o.notes ? `<p class="small"><strong>${t('Notes:')}</strong> ${esc(o.notes)}</p>` : ''}</div>
      <div class="card"><h2>${t('Tracking')}</h2><ul class="timeline">${o.events.map((e) => `<li><strong>${esc(retailLabel({ ...o, status: e.status }))}</strong>
        <div class="small muted">${when(e.created_at)}${e.actor_name ? ` · ${esc(e.actor_name)}` : ''}</div>${e.note ? `<div class="small">${esc(I18N.tNote(e.note))}</div>` : ''}</li>`).join('')}</ul></div>
    </div>`;

  const post = async (path, body = {}) => { await api('POST', path, body); toast(t('Status updated')); render(); };
  const rxImg = $('#rxImg', view);
  if (rxImg) fetch(`/api/shop/orders/${o.id}/prescription`, { headers: { authorization: `Bearer ${state.token}` } })
    .then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b) rxImg.src = URL.createObjectURL(b); });
  $('#confirm', view)?.addEventListener('click', action(async () => {
    if ($('#rxOk', view) && !$('#rxOk', view).checked) throw new Error(t('Check the prescription first, then tick the box.'));
    await post(`/api/shop/orders/${o.id}/confirm`);
  }));
  $('#reject', view)?.addEventListener('click', () => {
    const sh = openSheet(`<h2>${t('Decline this order')}</h2><form id="rf" class="stack">
      <label>${t('Reason (the customer sees it)')}<input id="rr" required maxlength="300"></label>
      ${o.rx_status === 'pending' ? `<label class="check"><input type="checkbox" id="rxBad"> ${t('The problem is the prescription')}</label>` : ''}
      <div class="row"><button class="danger" type="submit">${t('Decline')}</button><button type="button" id="nb">${t('Cancel')}</button></div></form>`);
    $('#nb', sh.el).onclick = sh.close;
    $('#rf', sh.el).onsubmit = action(async (e) => { e.preventDefault(); await api('POST', `/api/shop/orders/${o.id}/reject`, { reason: $('#rr', sh.el).value.trim(), prescription_problem: !!$('#rxBad', sh.el)?.checked }); sh.close(); toast(t('Status updated')); render(); });
  });
  $('#ready', view)?.addEventListener('click', action(() => post(`/api/shop/orders/${o.id}/ready`)));
  $('#cancel', view)?.addEventListener('click', action(async () => {
    if (!(await confirmSheet(t('Cancel this order?'), t('The medicines go back on your shelf.'), t('Cancel order')))) return;
    await post(`/api/shop/orders/${o.id}/cancel`);
  }));
  $('#handover', view)?.addEventListener('submit', action(async (e) => { e.preventDefault(); await post(`/api/shop/orders/${o.id}/handover`, { code: String(toInt(new FormData(e.currentTarget).get('code'))).padStart(6, '0') }); }));
  $('#claim', view)?.addEventListener('click', action(() => post(`/api/shop/deliveries/${o.id}/claim`)));
  $('#pickup', view)?.addEventListener('click', action(() => post(`/api/shop/deliveries/${o.id}/pickup`)));
  $('#deliverForm', view)?.addEventListener('submit', action(async (e) => { e.preventDefault(); await post(`/api/shop/deliveries/${o.id}/deliver`, { code: String(toInt(new FormData(e.currentTarget).get('code'))).padStart(6, '0') }); }));
  if (!['delivered', 'rejected', 'cancelled'].includes(o.status)) state.refreshTimer = setInterval(() => { if (!document.hidden && !document.activeElement?.closest('form')) render(); }, 15000);
}

// ---------------------------------------------------------------- pharmacy: the shelf customers see

async function renderShelf(view) {
  const { items, settings: st } = await api('GET', '/api/pharmacy/shelf');
  view.innerHTML = `<h1>${t('My shelf')}</h1>
    <p class="muted">${t('What customers can buy from you. Medicines you receive through Maa are added here automatically with a suggested price.')}</p>
    <details class="card settings-box" ${st.retail_enabled ? '' : 'open'}>
      <summary><span><strong>${t('Shop settings')}</strong><span class="small muted">${st.retail_enabled ? t('Open to customers') : t('Hidden from customers')} · ${t('Markup {pct}%', { pct: st.retail_markup })} · ${t('Delivery {fee}', { fee: money(st.retail_delivery_fee) })}</span></span></summary>
    <form class="stack" id="rs">
      <label class="check opt"><input type="checkbox" name="retail_enabled" ${st.retail_enabled ? 'checked' : ''}>
        <span><strong>${t('Sell to customers on Maa')}</strong><span class="small muted">${t('Customers see your prices and whether something is available, never your costs, suppliers or stock counts.')}</span></span></label>
      <div class="form-grid">
        <label>${t('Markup for new items (%)')}<input name="retail_markup" inputmode="numeric" dir="ltr" value="${st.retail_markup}"></label>
        <label>${t('Delivery fee ({currency})', { currency: esc(state.config.currency) })}<input name="retail_delivery_fee" inputmode="decimal" dir="ltr" value="${(st.retail_delivery_fee / 100).toFixed(2)}"></label>
        <label>${t('Opening hours')}<input name="retail_hours" value="${esc(st.retail_hours || '')}" placeholder="${t('e.g. Every day 9 am – 11 pm')}"></label>
      </div>
      <div class="row"><button class="primary" type="submit">${t('Save shop settings')}</button><button type="button" id="reprice">${t('Reprice all from cost')}</button></div>
    </form></details>
    <div class="section-head"><h2>${t('{n} items on your shelf', { n: items.length })}</h2><button class="link" id="addItem">${t('Add an item')}</button></div>
    <input id="fq" class="search" type="search" placeholder="${t('Search your shelf')}" aria-label="${t('Search')}">
    <div class="card table-wrap"><table class="stack-table">
      <tr><th>${t('Product')}</th><th>${t('Price')}</th><th>${t('Stock')}</th><th>${t('Prescription')}</th><th>${t('On sale')}</th></tr>
      ${items.map((i) => `<tr data-row="${i.id}" data-name="${esc([i.name, i.generic_name].join(' ').toLowerCase())}">
        <td><div class="with-thumb">${thumb(i, 'sm')}<span><strong>${medName(i)}</strong> <span class="small muted">${medMeta(i.pack_size)}</span></span></div></td>
        <td data-label="${t('Price')}"><input class="num wide" data-f="retail_price" inputmode="decimal" dir="ltr" value="${(i.retail_price / 100).toFixed(2)}" aria-label="${t('Price')}"></td>
        <td data-label="${t('Stock')}"><input class="num" data-f="qty" inputmode="numeric" dir="ltr" value="${i.qty}" aria-label="${t('Stock')}"></td>
        <td data-label="${t('Prescription')}"><input type="checkbox" data-f="rx_required" ${i.rx_required ? 'checked' : ''} aria-label="${t('Prescription')}" style="width:18px;height:18px"></td>
        <td data-label="${t('On sale')}"><input type="checkbox" data-f="visible" ${i.visible ? 'checked' : ''} aria-label="${t('On sale')}" style="width:18px;height:18px"></td>
      </tr>`).join('')}
    </table>${items.length ? '' : `<div class="empty">${t('Your shelf fills up as your Maa orders are delivered. You can also add items by hand.')}</div>`}</div>`;
  $('#rs', view).onsubmit = action(async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    await api('PUT', '/api/pharmacy/retail-settings', { retail_enabled: !!d.retail_enabled, retail_markup: toInt(d.retail_markup), retail_delivery_fee: toAmount(d.retail_delivery_fee), retail_hours: d.retail_hours });
    toast(t('Shop settings saved'));
  });
  $('#reprice', view).onclick = action(async () => {
    if (!(await confirmSheet(t('Reprice your shelf?'), t('Every item bought through Maa gets cost plus your markup. Prices you set by hand are replaced.'), t('Reprice')))) return;
    const r = await api('POST', '/api/pharmacy/shelf/reprice', {});
    toast(t('{n} prices updated', { n: r.repriced })); render();
  });
  // Save each change as it is made.
  $$('[data-row]', view).forEach((row) => {
    row.addEventListener('change', action(async (e) => {
      const f = e.target.dataset.f;
      if (!f) return;
      const val = f === 'retail_price' ? toAmount(e.target.value) : f === 'qty' ? toInt(e.target.value) : e.target.checked;
      if ((f === 'retail_price' || f === 'qty') && !(val >= 0)) throw new Error(t('Enter a whole number'));
      await api('PATCH', `/api/pharmacy/shelf/${row.dataset.row}`, { [f]: val });
      toast(t('Saved'));
    }));
  });
  $('#fq', view).oninput = (e) => { const q = e.target.value.trim().toLowerCase(); $$('[data-row]', view).forEach((r) => { r.hidden = q && !r.dataset.name.includes(q); }); };
  $('#addItem', view).onclick = () => {
    const sh = openSheet(`<h2>${t('Add an item')}</h2><form id="af" class="stack"><div class="form-grid">
      <label>${t('Brand name')}<input name="name" required></label><label>${t('Generic name')}<input name="generic_name"></label>
      <label>${t('Strength')}<input name="strength"></label><label>${t('Form')}<input name="form"></label>
      <label>${t('Pack size')}<input name="pack_size"></label><label>${t('Category')}<input name="category"></label>
      <label>${t('Price ({currency})', { currency: esc(state.config.currency) })}<input name="retail_price" inputmode="decimal" dir="ltr" required></label>
      <label>${t('Stock')}<input name="qty" inputmode="numeric" dir="ltr" value="0"></label></div>
      <label class="check"><input type="checkbox" name="rx_required"> ${t('Prescription medicine')}</label>
      <div class="row"><button class="primary" type="submit">${t('Add')}</button><button type="button" id="cx">${t('Cancel')}</button></div></form>`);
    $('#cx', sh.el).onclick = sh.close;
    $('#af', sh.el).onsubmit = action(async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.currentTarget));
      await api('POST', '/api/pharmacy/shelf', { ...d, retail_price: toAmount(d.retail_price), qty: toInt(d.qty) || 0, rx_required: !!d.rx_required });
      sh.close(); toast(t('Added')); render();
    });
  };
}
