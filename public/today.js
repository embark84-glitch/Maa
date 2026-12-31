'use strict';
/*
 * "Today": the first screen a pharmacy owner or a company sees. It answers one
 * question: what needs me right now? Everything else is one tap away.
 *
 * Also: the "next step" card shown on every order, which says whose turn it
 * is, what happens next, and puts the one button that moves it forward in reach.
 * Uses helpers from app.js and shop.js (t, api, money, ICON, retailLabel, ...).
 */

const dayPart = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const firstName = (u) => String(u?.name || '').split(/[\s(]/)[0];
const isToday = (iso) => iso && new Date(iso.replace(' ', 'T') + 'Z').toDateString() === new Date().toDateString();
const daysUntil = (d) => Math.round((new Date(`${d.slice(0, 10)}T00:00:00Z`) - new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z')) / 864e5);
const count = (en, enOne, n) => (n === 1 ? t(enOne) : t(en, { n }));

/** One "needs you" row: an icon, what it is, and the button that deals with it. */
const todo = ({ icon, tone = '', title, text, href, cta }) => `
  <a class="todo ${tone}" href="${href}">
    <span class="ic">${ICON[icon]}</span>
    <span class="todo-txt"><strong>${title}</strong>${text ? `<span class="small muted">${text}</span>` : ''}</span>
    <span class="btn small-btn ${tone === 'urgent' ? 'primary' : ''}">${cta}</span>
  </a>`;

const kpi = (label, value, note = '') => `<div class="kpi"><span>${label}</span><strong>${value}</strong>${note ? `<small>${note}</small>` : ''}</div>`;

const allClear = (text) => `<div class="all-clear">${ICON.check}<span><strong>${t('All caught up')}</strong><span class="small muted">${text}</span></span></div>`;

function todayHead(subtitle) {
  const u = state.user;
  return `<header class="today-head">
    <div><span class="eyebrow">${new Date().toLocaleDateString(I18N.locale, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      <h1>${t(dayPart())}${firstName(u) ? `${I18N.lang === 'ar' ? '، ' : ', '}${esc(firstName(u))}` : ''}</h1>
      <p class="muted">${subtitle}</p></div>
  </header>`;
}

async function renderToday(view) {
  return state.user.role === 'supplier' ? renderSupplierToday(view) : renderPharmacyToday(view);
}

async function renderPharmacyToday(view) {
  const [{ orders: buys }, { orders: sells }, { items: shelf, settings }] = await Promise.all([
    api('GET', '/api/orders'), api('GET', '/api/shop/orders'), api('GET', '/api/pharmacy/shelf'),
  ]);
  const open = (o) => !['delivered', 'rejected', 'cancelled'].includes(o.status);
  const toConfirm = sells.filter((o) => o.status === 'placed');
  const toPack = sells.filter((o) => o.status === 'confirmed');
  const atCounter = sells.filter((o) => o.status === 'ready' && o.fulfilment === 'pickup');
  const toPay = buys.filter((o) => o.status === 'accepted' && o.paid_amount < o.upfront_required);
  const arriving = buys.filter((o) => o.status === 'picked_up');
  const low = shelf.filter((i) => i.visible && i.qty <= 5);
  const credit = buys.filter((o) => o.payment_terms === 'credit' && o.status === 'delivered' && o.paid_amount < o.total && o.due_date);
  const dueSoon = credit.filter((o) => daysUntil(o.due_date) <= 7).sort((a, b) => a.due_date.localeCompare(b.due_date));

  const items = [];
  if (toConfirm.length) items.push(todo({ icon: 'bag', tone: 'urgent', href: '#shop-orders', cta: t('Review'),
    title: count('{n} customer orders to handle', '1 customer order to handle', toConfirm.length),
    text: toConfirm.some((o) => o.rx_status === 'pending') ? t('Includes a prescription to check') : t('Customers are waiting for your confirmation') }));
  if (toPay.length) items.push(todo({ icon: 'card', tone: 'urgent', href: `#order-${toPay[0].id}`, cta: t('Pay'),
    title: t('Send the deposit for order #{id}', { id: toPay[0].id }),
    text: t('{company} sends your order after it receives {amount}', { company: esc(toPay[0].supplier_name), amount: money(toPay[0].upfront_required - toPay[0].paid_amount) }) }));
  if (arriving.length) items.push(todo({ icon: 'truck', href: `#order-${arriving[0].id}`, cta: t('Show code'),
    title: t('Delivery on its way from {company}', { company: esc(arriving[0].supplier_name) }), text: t('Have your delivery code ready for the driver') }));
  if (toPack.length) items.push(todo({ icon: 'box', href: '#shop-orders', cta: t('Open'),
    title: count('Prepare {n} accepted orders', 'Prepare 1 accepted order', toPack.length), text: t('Mark each one ready when it is packed') }));
  if (atCounter.length) items.push(todo({ icon: 'store', href: '#shop-orders', cta: t('Open'),
    title: count('{n} orders waiting at the counter', '1 order waiting at the counter', atCounter.length), text: t('Ask for the pickup code when the customer arrives') }));
  if (dueSoon.length) items.push(todo({ icon: 'clock', tone: daysUntil(dueSoon[0].due_date) < 0 ? 'urgent' : '', href: `#order-${dueSoon[0].id}`, cta: t('View'),
    title: daysUntil(dueSoon[0].due_date) < 0 ? t('Credit payment overdue to {company}', { company: esc(dueSoon[0].supplier_name) }) : t('Credit payment due {date}', { date: day(dueSoon[0].due_date) }),
    text: t('{amount} to {company}', { amount: money(dueSoon[0].total - dueSoon[0].paid_amount), company: esc(dueSoon[0].supplier_name) }) }));
  if (low.length) items.push(todo({ icon: 'alert', href: '#new', cta: t('Reorder'),
    title: count('{n} items running low', '1 item running low', low.length),
    text: low.slice(0, 3).map((i) => esc(i.name)).join(I18N.lang === 'ar' ? '، ' : ', ') + (low.length > 3 ? ' …' : '') }));

  const salesToday = sells.filter((o) => o.status === 'delivered' && isToday(o.updated_at || o.created_at)).reduce((s, o) => s + o.total, 0);
  const owed = credit.reduce((s, o) => s + o.total - o.paid_amount, 0);

  view.innerHTML = `
    ${todayHead(items.length ? t('Here is what needs you today.') : t('Your pharmacy is running smoothly.'))}
    <section class="quick">
      <a class="quick-btn primary" href="#new">${ICON.box}<span>${t('New order')}</span></a>
      <a class="quick-btn" href="#shop-orders">${ICON.bag}<span>${t('Customer orders')}</span></a>
      <a class="quick-btn" href="#shelf">${ICON.store}<span>${t('My shelf')}</span></a>
    </section>
    <section>
      <div class="section-head"><h2>${t('Needs you now')}</h2>${items.length ? `<span class="count-pill">${items.length}</span>` : ''}</div>
      <div class="todos">${items.join('') || allClear(t('No orders or payments are waiting for you. New customer orders appear here instantly.'))}</div>
    </section>
    <section>
      <div class="section-head"><h2>${t('At a glance')}</h2></div>
      <div class="kpis">
        ${kpi(t('Customer sales today'), money(salesToday))}
        ${kpi(t('Purchases in progress'), String(buys.filter(open).length))}
        ${kpi(t('Owed on credit'), money(owed), credit.length ? count('to {n} companies', 'to 1 company', new Set(credit.map((o) => o.supplier_name)).size) : '')}
        ${kpi(t('Items for sale'), String(shelf.filter((i) => i.visible && i.qty > 0).length), settings.retail_enabled ? t('Shop open on Maa') : t('Shop hidden from customers'))}
      </div>
    </section>`;
  state.refreshTimer = setInterval(() => { if (!document.hidden) render(); }, 20000);
}

async function renderSupplierToday(view) {
  const [{ orders }, { products, updated_at: lastUpdate }] = await Promise.all([api('GET', '/api/orders'), api('GET', '/api/supplier/products')]);
  const review = orders.filter((o) => o.status === 'placed');
  const deposit = orders.filter((o) => o.status === 'accepted' && o.paid_amount < o.upfront_required);
  const pack = orders.filter((o) => o.status === 'accepted' && o.paid_amount >= o.upfront_required);
  const waiting = orders.filter((o) => o.status === 'ready_for_pickup');
  const credit = orders.filter((o) => o.payment_terms === 'credit' && o.status === 'delivered' && o.paid_amount < o.total);
  const overdue = credit.filter((o) => o.due_date && daysUntil(o.due_date) < 0);
  const lowStock = products.filter((p) => p.active && p.stock < p.min_order_qty * 5);

  const items = [];
  if (review.length) items.push(todo({ icon: 'list', tone: 'urgent', href: review.length === 1 ? `#order-${review[0].id}` : '#incoming', cta: t('Review'),
    title: count('{n} new orders to review', '1 new order to review', review.length),
    text: t('From {names}', { names: [...new Set(review.map((o) => esc(o.pharmacy_name)))].join(I18N.lang === 'ar' ? '، ' : ', ') }) }));
  if (deposit.length) items.push(todo({ icon: 'card', href: `#order-${deposit[0].id}`, cta: t('Record'),
    title: t('Confirm the deposit for order #{id}', { id: deposit[0].id }),
    text: t('Record {amount} from {pharmacy} when it arrives', { amount: money(deposit[0].upfront_required - deposit[0].paid_amount), pharmacy: esc(deposit[0].pharmacy_name) }) }));
  if (pack.length) items.push(todo({ icon: 'box', tone: 'urgent', href: pack.length === 1 ? `#order-${pack[0].id}` : '#incoming', cta: t('Open'),
    title: count('Pack {n} orders', 'Pack 1 order', pack.length), text: t('Mark each one ready so a driver can collect it') }));
  if (overdue.length) items.push(todo({ icon: 'clock', tone: 'urgent', href: `#order-${overdue[0].id}`, cta: t('View'),
    title: count('{n} credit payments overdue', '1 credit payment overdue', overdue.length),
    text: t('{amount} in total', { amount: money(overdue.reduce((s, o) => s + o.total - o.paid_amount, 0)) }) }));
  if (lowStock.length) items.push(todo({ icon: 'alert', href: '#products', cta: t('Update'),
    title: count('{n} products low in stock', '1 product low in stock', lowStock.length), text: lowStock.slice(0, 3).map((p) => esc(p.name)).join(I18N.lang === 'ar' ? '، ' : ', ') }));

  const monthStart = new Date().toISOString().slice(0, 7);
  const delivered = orders.filter((o) => o.status === 'delivered' && (o.updated_at || '').startsWith(monthStart));
  view.innerHTML = `
    ${todayHead(items.length ? t('Here is what needs you today.') : t('Every order is moving. Nothing is waiting on you.'))}
    <section class="quick">
      <a class="quick-btn primary" href="#incoming">${ICON.list}<span>${t('Orders')}</span></a>
      <a class="quick-btn" href="#import">${ICON.upload}<span>${t('Update products')}</span></a>
      <a class="quick-btn" href="#settings">${ICON.card}<span>${t('Payment terms')}</span></a>
    </section>
    <section>
      <div class="section-head"><h2>${t('Needs you now')}</h2>${items.length ? `<span class="count-pill">${items.length}</span>` : ''}</div>
      <div class="todos">${items.join('') || allClear(t('New orders from pharmacies appear here the moment they are sent.'))}</div>
    </section>
    <section>
      <div class="section-head"><h2>${t('At a glance')}</h2></div>
      <div class="kpis">
        ${kpi(t('Delivered this month'), money(delivered.reduce((s, o) => s + o.total, 0)), count('{n} orders', '1 order', delivered.length))}
        ${kpi(t('Waiting for a driver'), String(waiting.length))}
        ${kpi(t('Outstanding credit'), money(credit.reduce((s, o) => s + o.total - o.paid_amount, 0)), overdue.length ? `<span class="err">${t('{n} overdue', { n: overdue.length })}</span>` : '')}
        ${kpi(t('Products listed'), String(products.length), lastUpdate ? t('Updated {date}', { date: day(lastUpdate) }) : '')}
      </div>
    </section>`;
  state.refreshTimer = setInterval(() => { if (!document.hidden) render(); }, 20000);
}

// ---------------------------------------------------------------- next step on an order

/**
 * Whose turn it is on an order. mine: true when the person looking can move it forward.
 * waitingFor names who it is waiting on otherwise.
 */
function b2bNext(o, role) {
  const owed = Math.max(0, o.upfront_required - o.paid_amount);
  const S = o.status;
  if (S === 'rejected' || S === 'cancelled') return { done: true, bad: true, title: t(S === 'rejected' ? 'The company declined this order' : 'This order was cancelled') };
  if (S === 'delivered') {
    const credit = o.payment_terms === 'credit' && o.paid_amount < o.total;
    return { done: true, title: t('Order delivered'), text: credit && o.due_date ? t('{amount} is due on credit by {date}.', { amount: money(o.total - o.paid_amount), date: day(o.due_date) })
      : role === 'pharmacy' ? t('The items were added to your shelf for customers.') : '' };
  }
  const M = {
    pharmacy: {
      placed: { wait: t('the company'), title: t('The company is reviewing your order'), text: t('You will see it here as soon as they accept it.') },
      accepted: owed > 0 ? { mine: true, title: t('Send the deposit: {amount}', { amount: money(owed) }), text: t('Transfer it to the company, then add the receipt number below. They send the order once it arrives.') }
        : { wait: t('the company'), title: t('The company is packing your order'), text: t('Next, a driver collects it.') },
      ready_for_pickup: { wait: t('a driver'), title: t('Packed and waiting for a driver'), text: t('Drivers nearby can see it now.') },
      assigned: { wait: t('the driver'), title: t('{name} is collecting your order', { name: esc(o.driver_name || t('The driver')) }), text: t('Keep your delivery code ready.') },
      picked_up: { mine: true, title: t('Your order is on its way'), text: t('When it arrives, check the boxes and give the driver your code.') },
    },
    supplier: {
      placed: { mine: true, title: t('Accept or decline this order'), text: t('Check the items and payment terms. The pharmacy is notified immediately.') },
      accepted: owed > 0 ? { mine: true, title: t('Record the deposit when it arrives'), text: t('{amount} is due before dispatch. Record it below; then you can pack.', { amount: money(owed) }) }
        : { mine: true, title: t('Pack the order and mark it ready'), text: t('A driver is told as soon as you mark it ready.') },
      ready_for_pickup: { wait: t('a driver'), title: t('Waiting for a driver'), text: t('Keep the boxes ready at your counter.') },
      assigned: { wait: t('the driver'), title: t('{name} is on the way to collect it', { name: esc(o.driver_name || t('The driver')) }) },
      picked_up: { wait: t('the driver'), title: t('On the way to the pharmacy') },
    },
    driver: {
      ready_for_pickup: { mine: true, title: t('Take this delivery'), text: t('Collect from the company and deliver to the pharmacy.') },
      assigned: { mine: true, title: t('Collect the order from the company'), text: t('Tap the button once the boxes are with you.') },
      picked_up: { mine: true, title: t('Deliver to the pharmacy'), text: t('Ask the pharmacist for their 6-digit code.') },
    },
  };
  return M[role]?.[S] || { wait: '', title: statusLabel(S) };
}

function retailNext(o, role) {
  const S = o.status;
  const pickup = o.fulfilment === 'pickup';
  if (S === 'rejected' || S === 'cancelled') return { done: true, bad: true, title: retailLabel(o) };
  if (S === 'delivered') return { done: true, title: retailLabel(o) };
  const M = {
    pharmacy: {
      placed: { mine: true, title: o.rx_status === 'pending' ? t('Check the prescription, then accept') : t('Accept the order and start preparing'), text: t('The customer sees your answer right away.') },
      confirmed: { mine: true, title: t('Prepare the medicines'), text: pickup ? t('Mark it ready and the customer is told to come.') : t('Mark it packed and a driver is called.') },
      ready: pickup ? { mine: true, title: t('Hand over at the counter'), text: t('Ask for the customer’s pickup code and type it below.') } : { wait: t('a driver'), title: t('Waiting for a driver') },
      assigned: { wait: t('the driver'), title: t('A driver is coming to collect it') },
      picked_up: { wait: t('the driver'), title: t('On the way to the customer') },
    },
    driver: {
      ready: { mine: true, title: t('Take this delivery') },
      assigned: { mine: true, title: t('Collect from the pharmacy') },
      picked_up: { mine: true, title: t('Deliver to the customer'), text: t('Collect the cash and ask for their 6-digit code.') },
    },
  };
  return M[role]?.[S] || { wait: '', title: retailLabel(o) };
}

/** The card itself. `actions` is the HTML of the buttons that move the order forward. */
function nextCard(n, actions = '') {
  const badge = n.done ? '' : n.mine ? `<span class="turn mine">${t('Your turn')}</span>`
    : n.wait ? `<span class="turn">${t('Waiting for {who}', { who: n.wait })}</span>` : '';
  return `<section class="next-card ${n.mine ? 'mine' : ''} ${n.done ? 'done' : ''} ${n.bad ? 'bad' : ''}" aria-live="polite">
    <div class="next-head">${badge}</div>
    <h2>${n.title}</h2>
    ${n.text ? `<p class="muted">${n.text}</p>` : ''}
    ${actions ? `<div class="next-actions">${actions}</div>` : ''}
  </section>`;
}
