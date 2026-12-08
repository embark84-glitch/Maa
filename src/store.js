'use strict';
/* Database schema and transaction helper. No Node-only APIs: also used by the browser demo. */

const SCHEMA_VERSION = 5;

const SCHEMA = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS organizations (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  type          TEXT NOT NULL CHECK (type IN ('pharmacy','supplier')),
  name          TEXT NOT NULL,
  license_no    TEXT NOT NULL,
  address       TEXT NOT NULL,
  city          TEXT,
  phone         TEXT,
  verified      INTEGER NOT NULL DEFAULT 0,
  -- supplier terms of sale (ignored for pharmacies)
  allow_full       INTEGER NOT NULL DEFAULT 1,
  allow_partial    INTEGER NOT NULL DEFAULT 0,
  deposit_percent  INTEGER NOT NULL DEFAULT 30 CHECK (deposit_percent BETWEEN 1 AND 99),
  allow_credit     INTEGER NOT NULL DEFAULT 0,
  credit_days      INTEGER NOT NULL DEFAULT 30 CHECK (credit_days BETWEEN 1 AND 365),
  credit_limit     INTEGER NOT NULL DEFAULT 0 CHECK (credit_limit >= 0),   -- per pharmacy, minor units
  min_order_value  INTEGER NOT NULL DEFAULT 0 CHECK (min_order_value >= 0),
  bank_details     TEXT,
  products_updated_at TEXT,
  -- pharmacy selling to the public (ignored for suppliers)
  retail_enabled      INTEGER NOT NULL DEFAULT 0,
  retail_markup       INTEGER NOT NULL DEFAULT 25 CHECK (retail_markup BETWEEN 0 AND 300),  -- % over cost for new shelf items
  retail_delivery_fee INTEGER NOT NULL DEFAULT 1000 CHECK (retail_delivery_fee >= 0),
  retail_hours        TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  phone         TEXT,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('pharmacy','supplier','driver','admin','customer')),
  org_id        INTEGER REFERENCES organizations(id),
  vehicle       TEXT,
  approved      INTEGER NOT NULL DEFAULT 1,     -- drivers need admin approval
  claude_id     TEXT UNIQUE,                    -- shared-link pilot: the Claude account this login belongs to
  address       TEXT,                           -- customers: default delivery address
  city          TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  supplier_id   INTEGER NOT NULL REFERENCES organizations(id),
  name          TEXT NOT NULL,
  generic_name  TEXT,
  category      TEXT,
  form          TEXT,
  strength      TEXT,
  pack_size     TEXT,
  sku           TEXT NOT NULL,                    -- the company's own product code; imports match on it
  price         INTEGER NOT NULL CHECK (price >= 0),      -- minor units (cents)
  stock         INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  min_order_qty INTEGER NOT NULL DEFAULT 1 CHECK (min_order_qty >= 1),
  cold_chain    INTEGER NOT NULL DEFAULT 0,
  active        INTEGER NOT NULL DEFAULT 1,
  barcode       TEXT,                             -- GTIN/EAN printed on the pack
  rx_required   INTEGER NOT NULL DEFAULT 0,       -- prescription-only medicine
  image_url     TEXT,                             -- https link, bundled path, or api/product-images/<id>
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_products_supplier ON products(supplier_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_sku ON products(supplier_id, sku);
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);

CREATE TABLE IF NOT EXISTS product_images (
  product_id  INTEGER PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  mime        TEXT NOT NULL,
  data        BLOB NOT NULL,
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  pharmacy_id      INTEGER NOT NULL REFERENCES organizations(id),
  supplier_id      INTEGER NOT NULL REFERENCES organizations(id),
  placed_by        INTEGER NOT NULL REFERENCES users(id),
  status           TEXT NOT NULL,
  subtotal         INTEGER NOT NULL,
  delivery_fee     INTEGER NOT NULL,
  total            INTEGER NOT NULL,
  payment_terms    TEXT NOT NULL CHECK (payment_terms IN ('full','partial','credit')),
  upfront_required INTEGER NOT NULL,              -- must be paid before dispatch
  paid_amount      INTEGER NOT NULL DEFAULT 0,    -- confirmed by the supplier
  payment_reference TEXT,                         -- transfer receipt no. given by the pharmacy
  credit_days      INTEGER,
  due_date         TEXT,                          -- credit: set on delivery
  notes            TEXT,
  delivery_address TEXT NOT NULL,
  delivery_code    TEXT NOT NULL,
  driver_id        INTEGER REFERENCES users(id),
  created_at       TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_orders_pharmacy ON orders(pharmacy_id);
CREATE INDEX IF NOT EXISTS idx_orders_supplier ON orders(supplier_id);
CREATE INDEX IF NOT EXISTS idx_orders_driver   ON orders(driver_id);
CREATE INDEX IF NOT EXISTS idx_orders_status   ON orders(status);

CREATE TABLE IF NOT EXISTS order_items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id  INTEGER NOT NULL REFERENCES products(id),
  name        TEXT NOT NULL,
  unit_price  INTEGER NOT NULL,
  qty         INTEGER NOT NULL CHECK (qty > 0),
  line_total  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS order_payments (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  amount      INTEGER NOT NULL CHECK (amount > 0),
  method      TEXT NOT NULL CHECK (method IN ('bank_transfer','cash','card','cheque','other')),
  reference   TEXT,
  recorded_by INTEGER REFERENCES users(id),
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS api_keys (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  org_id       INTEGER NOT NULL REFERENCES organizations(id),
  prefix       TEXT NOT NULL,                     -- first characters, shown so people can tell keys apart
  key_hash     TEXT NOT NULL UNIQUE,
  label        TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  last_used_at TEXT,
  revoked_at   TEXT
);

CREATE TABLE IF NOT EXISTS product_imports (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  org_id      INTEGER NOT NULL REFERENCES organizations(id),
  source      TEXT NOT NULL CHECK (source IN ('excel','api')),
  file_name   TEXT,
  created     INTEGER NOT NULL,
  updated     INTEGER NOT NULL,
  unchanged   INTEGER NOT NULL,
  hidden      INTEGER NOT NULL,
  actor_id    INTEGER REFERENCES users(id),
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------- B2C: what a pharmacy sells to the public ----------
-- A shelf item is filled automatically when a B2B order is delivered, or added by hand.
-- Customers see its retail price and an availability level, never cost, supplier or exact stock.
CREATE TABLE IF NOT EXISTS shelf_items (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  pharmacy_id   INTEGER NOT NULL REFERENCES organizations(id),
  product_key   TEXT NOT NULL,                    -- same medicine across pharmacies: barcode, else name+strength+form
  product_id    INTEGER REFERENCES products(id),  -- the wholesale product it came from, if any
  name          TEXT NOT NULL,
  generic_name  TEXT,
  category      TEXT,
  form          TEXT,
  strength      TEXT,
  pack_size     TEXT,
  barcode       TEXT,
  image_url     TEXT,
  rx_required   INTEGER NOT NULL DEFAULT 0,
  retail_price  INTEGER NOT NULL CHECK (retail_price >= 0),
  qty           INTEGER NOT NULL DEFAULT 0 CHECK (qty >= 0),
  visible       INTEGER NOT NULL DEFAULT 1,
  updated_at    TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (pharmacy_id, product_key)
);
CREATE INDEX IF NOT EXISTS idx_shelf_key ON shelf_items(product_key);

CREATE TABLE IF NOT EXISTS retail_orders (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id   INTEGER NOT NULL REFERENCES users(id),
  pharmacy_id   INTEGER NOT NULL REFERENCES organizations(id),
  status        TEXT NOT NULL,
  fulfilment    TEXT NOT NULL CHECK (fulfilment IN ('delivery','pickup')),
  subtotal      INTEGER NOT NULL,
  delivery_fee  INTEGER NOT NULL,
  total         INTEGER NOT NULL,
  payment       TEXT NOT NULL DEFAULT 'cash' CHECK (payment IN ('cash')),
  address       TEXT,
  phone         TEXT NOT NULL,
  notes         TEXT,
  rx_status     TEXT NOT NULL DEFAULT 'none' CHECK (rx_status IN ('none','pending','approved','rejected')),
  code          TEXT NOT NULL,                    -- the customer gives it at handover
  driver_id     INTEGER REFERENCES users(id),
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_retail_customer ON retail_orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_retail_pharmacy ON retail_orders(pharmacy_id);

CREATE TABLE IF NOT EXISTS retail_order_items (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id      INTEGER NOT NULL REFERENCES retail_orders(id) ON DELETE CASCADE,
  shelf_item_id INTEGER NOT NULL REFERENCES shelf_items(id),
  name          TEXT NOT NULL,
  unit_price    INTEGER NOT NULL,
  qty           INTEGER NOT NULL CHECK (qty > 0),
  line_total    INTEGER NOT NULL,
  rx_required   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS retail_prescriptions (
  order_id      INTEGER PRIMARY KEY REFERENCES retail_orders(id) ON DELETE CASCADE,
  mime          TEXT NOT NULL,
  data          BLOB NOT NULL
);

CREATE TABLE IF NOT EXISTS retail_events (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id      INTEGER NOT NULL REFERENCES retail_orders(id) ON DELETE CASCADE,
  status        TEXT NOT NULL,
  note          TEXT,
  actor_id      INTEGER REFERENCES users(id),
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS order_events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status      TEXT NOT NULL,
  note        TEXT,
  actor_id    INTEGER REFERENCES users(id),
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
`;

/** Upgrades from older schema versions, applied in order. */
const MIGRATIONS = {
  3: [
    'ALTER TABLE products ADD COLUMN barcode TEXT',
    'ALTER TABLE products ADD COLUMN image_url TEXT',
  ],
  4: [
    'ALTER TABLE users ADD COLUMN claude_id TEXT',
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_users_claude ON users(claude_id)',
  ],
  5: [
    // Customers: the role check is part of the table, so the users table is rebuilt.
    'PRAGMA foreign_keys = OFF',
    `CREATE TABLE users_v5 (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE COLLATE NOCASE, phone TEXT,
      password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK (role IN ('pharmacy','supplier','driver','admin','customer')),
      org_id INTEGER REFERENCES organizations(id), vehicle TEXT, approved INTEGER NOT NULL DEFAULT 1, claude_id TEXT UNIQUE,
      address TEXT, city TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    `INSERT INTO users_v5 (id, name, email, phone, password_hash, role, org_id, vehicle, approved, claude_id, created_at)
      SELECT id, name, email, phone, password_hash, role, org_id, vehicle, approved, claude_id, created_at FROM users`,
    'DROP TABLE users',
    'ALTER TABLE users_v5 RENAME TO users',
    'PRAGMA foreign_keys = ON',
    'ALTER TABLE products ADD COLUMN rx_required INTEGER NOT NULL DEFAULT 0',
    'ALTER TABLE organizations ADD COLUMN retail_enabled INTEGER NOT NULL DEFAULT 0',
    'ALTER TABLE organizations ADD COLUMN retail_markup INTEGER NOT NULL DEFAULT 25',
    'ALTER TABLE organizations ADD COLUMN retail_delivery_fee INTEGER NOT NULL DEFAULT 1000',
    'ALTER TABLE organizations ADD COLUMN retail_hours TEXT',
  ],
};

/** Create tables on a new database, or upgrade an existing one in place. */
function applySchema(db) {
  let version = db.prepare('PRAGMA user_version').get().user_version;
  const hasTables = db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table' AND name = 'orders'").get().n > 0;
  if (hasTables && version < 2) {
    throw new Error('This database was made by an older version of Maa. Delete the data file (DB_FILE, default data/maa.db) and run "npm run seed" again.');
  }
  if (hasTables) {
    for (; version < SCHEMA_VERSION; version++) {
      for (const sql of MIGRATIONS[version + 1] || []) db.exec(sql);
    }
  }
  db.exec(SCHEMA); // creates anything missing (new tables and indexes)
  db.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);
}

/** Run fn inside a transaction; rolls back on throw. */
function tx(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const out = fn();
    db.exec('COMMIT');
    return out;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

module.exports = { applySchema, tx, SCHEMA_VERSION };
