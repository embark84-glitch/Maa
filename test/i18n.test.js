'use strict';
// Guards the Arabic translation: every interface string and every server message must have one.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const I18N = require('../public/i18n.js');
const C = require('../server/lib/catalog');
const P = require('../server/lib/profile');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const meta = {
  vendorTypes: C.VENDOR_TYPES, sectors: C.SECTORS, categories: C.CATEGORIES, documentTypes: C.DOCUMENT_TYPES,
  statuses: C.STATUSES, roles: C.ROLES, disciplines: C.DISCIPLINES,
};
const arabic = /[؀-ۿ]/;

function withArabic(fn) {
  const prev = I18N.lang;
  I18N.lang = 'ar';
  I18N.localizeMeta(meta);
  try { fn(); } finally { I18N.lang = prev; }
}

test('every interface string in app.js has an Arabic translation', () => {
  const s = read('public/app.js');
  const keys = new Set();
  for (const m of s.matchAll(/\bt\((['"])((?:\\.|(?!\1).)*)\1/g)) keys.add(m[2].replace(/\\'/g, "'"));
  for (const m of s.matchAll(/title: '([^']+)'/g)) keys.add(m[1]);
  for (const m of s.matchAll(/[A-Z_]+: \['([^']+)'/g)) keys.add(m[1]);
  for (const m of s.match(/const RECS = \{([^}]+)\}/)[1].matchAll(/: '([^']+)'/g)) keys.add(m[1]);
  for (const m of s.match(/const labels = \{([^}]+)\}/)[1].matchAll(/: '([^']+)'/g)) keys.add(m[1]);
  keys.delete('TRIR');
  keys.delete('LTIFR');
  const missing = [...keys].filter((k) => !(k in I18N.AR));
  assert.deepEqual(missing, [], `Add Arabic for these strings in public/i18n.js:\n${missing.join('\n')}`);
});

test('Arabic strings keep the same {placeholders} as the English', () => {
  const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  for (const [en, ar] of Object.entries(I18N.AR)) assert.equal(vars(ar), vars(en), en);
  for (const [en, ar] of I18N.SERVER_PATTERNS_AR) assert.equal(vars(ar), vars(en), en);
});

test('every reference-data label has Arabic', () => {
  for (const k of ['vendorTypes', 'sectors', 'statuses', 'roles', 'disciplines'])
    for (const code of Object.keys(meta[k])) assert.ok(I18N.CATALOG_AR[k][code], `${k}.${code}`);
  for (const code of Object.keys(C.DOCUMENT_TYPES)) assert.ok(I18N.CATALOG_AR.documentTypes[code], `documentTypes.${code}`);
  for (const c of C.CATEGORIES) assert.ok(I18N.CATALOG_AR.categories[c.code], `categories.${c.code}`);
});

test('every fixed server error message has Arabic', () => {
  const files = ['server/app.js', 'server/auth.js', 'server/routes/vendor.js', 'server/routes/staff.js', 'scripts/demo/demo-api.js'];
  const msgs = new Set();
  for (const f of files) {
    const s = read(f);
    for (const m of s.matchAll(/HttpError\(\d+, '([^']+)'/g)) msgs.add(m[1]);
    for (const m of s.matchAll(/error: '([^']+)'/g)) msgs.add(m[1]);
    for (const m of s.matchAll(/return '([^']+\.)';/g)) msgs.add(m[1]);
  }
  withArabic(() => {
    const untranslated = [...msgs].filter((m) => !arabic.test(I18N.server(m)));
    assert.deepEqual(untranslated, [], `Add Arabic for these server messages in public/i18n.js:\n${untranslated.join('\n')}`);
  });
});

test('generated messages (checklist, score, workflow) translate fully', () => {
  withArabic(() => {
    for (const type of Object.keys(C.VENDOR_TYPES)) {
      const v = { vendor_type: type };
      const docs = [{ doc_type: 'ISO9001', filename: 'iso.pdf', expiry_date: null }, { doc_type: 'CR', filename: 'cr.pdf', expiry_date: '2000-01-01' }];
      const issues = P.validateForSubmission(v, P.normalizeProfile({}), docs);
      assert.ok(issues.length > 5);
      for (const msg of issues) {
        const out = I18N.server(msg);
        assert.ok(arabic.test(out), `untranslated: ${msg}`);
        // Document names inside the message are translated too.
        for (const d of Object.values(C.DOCUMENT_TYPES)) assert.ok(!out.includes(d.name), `English document name left in: ${out}`);
      }
      const score = P.computeScore(v, P.normalizeProfile({}), docs);
      for (const i of score.items) assert.ok(arabic.test(I18N.server(i.label)), `score label: ${i.label}`);
      for (const s of Object.keys(score.sections)) assert.ok(arabic.test(I18N.server(s)), `score section: ${s}`);
    }
    const moved = I18N.server(`Cannot move from ${C.STATUSES.DRAFT} to ${C.STATUSES.APPROVED}.`);
    assert.ok(moved.includes(I18N.CATALOG_AR.statuses.DRAFT) && moved.includes(I18N.CATALOG_AR.statuses.APPROVED), moved);
    assert.match(I18N.server('Expiry date must be YYYY-MM-DD.'), /تاريخ الانتهاء/);
    assert.match(I18N.server(`You may only evaluate the ${C.DISCIPLINES.HSE} discipline.`), /الصحة والسلامة والبيئة/);
  });
});

test('English mode leaves text unchanged and localizeMeta keeps codes', () => {
  I18N.lang = 'en';
  assert.equal(I18N.t('Save draft'), 'Save draft');
  assert.equal(I18N.t('{n} record(s)', { n: 3 }), '3 record(s)');
  assert.equal(I18N.server('Vendor not found.'), 'Vendor not found.');
  I18N.lang = 'ar';
  const m = I18N.localizeMeta(meta);
  assert.equal(m.statuses.APPROVED, 'معتمد');
  assert.deepEqual(Object.keys(m.statuses), Object.keys(meta.statuses));
  assert.equal(m.categories.length, C.CATEGORIES.length);
  assert.equal(meta.statuses.APPROVED, 'Approved', 'original meta not modified');
  assert.equal(I18N.t('{n} record(s)', { n: 3 }), 'عدد السجلات: 3');
  I18N.lang = 'en';
});
