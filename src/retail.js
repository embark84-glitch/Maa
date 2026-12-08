'use strict';
/*
 * B2C helpers shared by the routes: how the same medicine is recognised across
 * pharmacies, how a pharmacy's shelf fills itself from its wholesale purchases,
 * and what a customer is allowed to see.
 */

/** The same medicine in every pharmacy: its barcode, or else name + strength + form. */
function productKey(p) {
  if (p.barcode) return `b:${p.barcode}`;
  const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return `n:${norm(p.name)}|${norm(p.strength)}|${norm(p.form)}`;
}

/** A first retail price: cost plus the pharmacy's markup, rounded up to 0.25 LYD. */
function suggestPrice(cost, markupPercent) {
  return Math.ceil((cost * (100 + markupPercent)) / 100 / 25) * 25;
}

/** Customers see an availability level, never the exact stock. */
const availability = (qty) => (qty <= 0 ? 'out' : qty <= 5 ? 'low' : 'in_stock');

/**
 * A delivered wholesale order goes onto the pharmacy's shelf: known medicines get
 * more stock, new ones are added with a suggested price (hidden until the pharmacy
 * turns selling on, which it controls per item and for the whole shop).
 */
function stockShelfFromOrder(db, orderId) {
  const order = db.prepare('SELECT pharmacy_id FROM orders WHERE id = ?').get(orderId);
  const markup = db.prepare('SELECT retail_markup FROM organizations WHERE id = ?').get(order.pharmacy_id).retail_markup;
  const lines = db.prepare(`
    SELECT i.qty, i.unit_price, p.id AS product_id, p.name, p.generic_name, p.category, p.form, p.strength,
           p.pack_size, p.barcode, p.image_url, p.rx_required
      FROM order_items i JOIN products p ON p.id = i.product_id WHERE i.order_id = ?`).all(orderId);
  for (const l of lines) {
    const key = productKey(l);
    const found = db.prepare('SELECT id FROM shelf_items WHERE pharmacy_id = ? AND product_key = ?').get(order.pharmacy_id, key);
    if (found) {
      db.prepare(`UPDATE shelf_items SET qty = qty + ?, image_url = COALESCE(image_url, ?), updated_at = datetime('now') WHERE id = ?`)
        .run(l.qty, l.image_url, found.id);
    } else {
      db.prepare(`INSERT INTO shelf_items (pharmacy_id, product_key, product_id, name, generic_name, category, form, strength,
          pack_size, barcode, image_url, rx_required, retail_price, qty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(order.pharmacy_id, key, l.product_id, l.name, l.generic_name, l.category, l.form, l.strength, l.pack_size,
          l.barcode, l.image_url, l.rx_required, suggestPrice(l.unit_price, markup), l.qty);
    }
  }
  return lines.length;
}

module.exports = { productKey, suggestPrice, availability, stockShelfFromOrder };
