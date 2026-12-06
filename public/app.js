/* PROMERGON Vendor Registration – single-page front-end (no framework, CSP-safe).
 * All user-facing text goes through t() from i18n.js (English is the key; Arabic in i18n.js). */
'use strict';

const state = { user: null, rawMeta: null, meta: null, app: null, step: 0, dirty: false, authMode: 'login' };
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Wrap data that may be in another script (names, emails, codes) so it keeps its own direction.
const bdi = (v) => `<bdi>${esc(v)}</bdi>`;
const parseDate = (s) => new Date(s.length === 10 ? s + 'T00:00:00' : s.replace(' ', 'T') + (s.includes('Z') ? '' : 'Z'));
const fmtDate = (s) => (s ? parseDate(s).toLocaleDateString(I18N.locale(), { year: 'numeric', month: 'short', day: 'numeric' }) : '—');
const fmtDateTime = (s) => (s ? parseDate(s).toLocaleString(I18N.locale(), { dateStyle: 'medium', timeStyle: 'short' }) : '—');
const today = () => new Date().toISOString().slice(0, 10);
const chip = (status) => `<span class="chip s-${esc(status)}">${esc(state.meta.statuses[status] || status)}</span>`;
const grade = (g) => (g ? `<span class="grade g${esc(g)}" title="${esc(t('Prequalification grade'))}">${esc(g)}</span>` : '');
const sv = (msg) => I18N.server(msg); // translate a message that came from the server

// ---------------------------------------------------------------- API
async function api(method, url, body) {
  const opts = { method, headers: { 'Accept-Language': I18N.lang } };
  if (body instanceof FormData) opts.body = body;
  else if (body !== undefined) { opts.body = JSON.stringify(body); opts.headers['Content-Type'] = 'application/json'; }
  const res = await fetch(url, opts);
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error ? sv(data.error) : t('Request failed ({status})', { status: res.status }));
    err.details = data.details?.map(sv);
    err.status = res.status;
    throw err;
  }
  return data;
}

function toast(msg, isErr) {
  const el = document.createElement('div');
  el.textContent = msg;
  if (isErr) el.className = 'err';
  $('#toast').append(el);
  setTimeout(() => el.remove(), isErr ? 6000 : 3000);
}

function errorBox(err) {
  return `<div class="alert"><strong>${esc(err.message)}</strong>${err.details?.length ? `<ul>${err.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}</div>`;
}

// Paint progress bars after render (inline style attributes are blocked by CSP).
function paintBars(root = document) {
  for (const el of $$('[data-w]', root)) el.style.width = `${Math.max(0, Math.min(100, Number(el.dataset.w)))}%`;
}

// ---------------------------------------------------------------- Profile helpers
function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}
function setPath(obj, path, value) {
  const keys = path.split('.');
  let o = obj;
  keys.forEach((k, i) => {
    if (i === keys.length - 1) { o[k] = value; return; }
    if (o[k] == null) o[k] = /^\d+$/.test(keys[i + 1]) ? [] : {};
    o = o[k];
  });
}
function collectForm(root) {
  const out = {};
  for (const el of $$('[name]', root)) {
    const name = el.name;
    if (el.type === 'checkbox' && el.dataset.array !== undefined) {
      const arr = getPath(out, name) || [];
      if (el.checked) arr.push(el.value);
      setPath(out, name, arr);
    } else if (el.type === 'checkbox') setPath(out, name, el.checked);
    else setPath(out, name, el.value);
  }
  return out;
}
function deepMerge(base, extra) {
  for (const [k, v] of Object.entries(extra)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) deepMerge(base[k], v);
    else base[k] = v;
  }
  return base;
}

// Field builders (labels are passed already translated) -----------------------
function field(p, name, label, { type = 'text', req, hint, span, options, placeholder, step } = {}) {
  const val = getPath(p, name);
  const id = 'f_' + name.replace(/\./g, '_');
  let input;
  if (type === 'select') {
    input = `<select id="${id}" name="${name}"><option value="">${esc(t('— Select —'))}</option>${Object.entries(options).map(([k, l]) => `<option value="${esc(k)}" ${val === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  } else if (type === 'textarea') {
    input = `<textarea id="${id}" name="${name}" dir="auto" placeholder="${esc(placeholder || '')}">${esc(val)}</textarea>`;
  } else {
    input = `<input id="${id}" type="${type}" name="${name}" value="${esc(val ?? '')}" placeholder="${esc(placeholder || '')}" ${type === 'text' ? 'dir="auto"' : ''} ${type === 'number' ? `min="0" step="${step || 'any'}"` : ''}>`;
  }
  return `<div class="${span || ''}"><label for="${id}">${esc(label)}${req ? ' <span class="req">*</span>' : ''}</label>${input}${hint ? `<div class="hint">${esc(hint)}</div>` : ''}</div>`;
}
function check(p, name, label, hint) {
  return `<label class="check"><input type="checkbox" name="${name}" ${getPath(p, name) ? 'checked' : ''}><span>${label}${hint ? `<div class="hint">${esc(hint)}</div>` : ''}</span></label>`;
}

// ---------------------------------------------------------------- Application sections (shared by vendor + staff)
const SECTIONS = [
  { key: 'company', title: 'Company information', render: secCompany },
  { key: 'contacts', title: 'Contacts', render: secContacts },
  { key: 'scope', title: 'Sectors & categories', render: secScope },
  { key: 'financial', title: 'Financial', render: secFinancial },
  { key: 'hse', title: 'HSE', render: secHse },
  { key: 'quality', title: 'Quality', render: secQuality },
  { key: 'experience', title: 'Experience & capacity', render: secExperience },
  { key: 'documents', title: 'Documents', render: null },
  { key: 'declaration', title: 'Declaration & submit', render: secDeclaration },
];

function secCompany(p) {
  return `<h3 class="section-title">${t('Legal entity')}</h3>
  <div class="grid g2">
    ${field(p, 'company.legalName', t('Registered legal name'), { req: true, span: 'span2' })}
    ${field(p, 'company.tradeName', t('Trade name (if different)'))}
    ${field(p, 'company.website', t('Website'), { type: 'url', placeholder: 'https://' })}
    ${field(p, 'company.registrationNumber', t('Commercial registration (CR) no.'), { req: true })}
    ${field(p, 'company.taxNumber', t('Tax / VAT registration no.'), { req: true })}
    ${field(p, 'company.yearEstablished', t('Year established'), { type: 'number', req: true, step: 1 })}
    ${field(p, 'company.ownership', t('Ownership'), { type: 'select', options: { LOCAL: t('Local'), FOREIGN: t('Foreign'), JV: t('Joint venture') } })}
    ${field(p, 'company.localContentPct', t('Local content / in-country value (%)'), { type: 'number', hint: t('Where applicable (e.g. IKTVA, ICV).') })}
    ${field(p, 'company.employees', t('Total permanent employees'), { type: 'number', step: 1 })}
  </div>
  <h3 class="section-title">${t('Registered address')}</h3>
  <div class="grid g2">
    ${field(p, 'company.country', t('Country'), { req: true })}
    ${field(p, 'company.city', t('City'))}
    ${field(p, 'company.address', t('Full address'), { type: 'textarea', req: true, span: 'span2' })}
  </div>`;
}
function contactBlock(p, key, title, req) {
  return `<h3 class="section-title">${esc(title)}</h3><div class="grid g4">
    ${field(p, `contacts.${key}.name`, t('Name'), { req })}
    ${field(p, `contacts.${key}.title`, t('Position'))}
    ${field(p, `contacts.${key}.email`, t('Email'), { type: 'email', req })}
    ${field(p, `contacts.${key}.phone`, t('Phone'), { type: 'tel', req })}
  </div>`;
}
function secContacts(p) {
  return contactBlock(p, 'primary', t('Primary / commercial contact'), true) +
    contactBlock(p, 'hse', t('HSE representative')) + contactBlock(p, 'quality', t('Quality (QA/QC) representative'));
}
function secScope(p) {
  const m = state.meta;
  const groups = {};
  for (const c of m.categories) (groups[c.group] ||= []).push(c);
  const sel = new Set(p.categories || []);
  const sectors = new Set(p.sectors || []);
  const groupTitle = { Supply: t('Supply of materials & equipment'), Works: t('Construction works / subcontracting'), Services: t('Services') };
  return `<h3 class="section-title">${t('Sectors served')} <span class="req">*</span></h3>
  <div class="cat-grid">${Object.entries(m.sectors).map(([k, l]) => `<label class="check"><input type="checkbox" name="sectors" data-array value="${k}" ${sectors.has(k) ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div>
  <h3 class="section-title">${t('Product & service categories')} <span class="req">*</span></h3>
  ${Object.entries(groups).map(([g, list]) => `<div class="cat-group"><h4>${esc(groupTitle[g] || g)}</h4>
    <div class="cat-grid">${list.map((c) => `<label class="check"><input type="checkbox" name="categories" data-array value="${c.code}" ${sel.has(c.code) ? 'checked' : ''}><span>${esc(c.name)} <code>${c.code}</code></span></label>`).join('')}</div></div>`).join('')}
  <div class="grid">${field(p, 'scopeDescription', t('Describe your scope, products, brands represented and key capabilities'), { type: 'textarea' })}</div>`;
}
function secFinancial(p) {
  const y = new Date().getFullYear();
  const tv = p.financial?.turnover || [];
  const rows = [0, 1, 2].map((i) => `<tr>
    <td><input type="number" name="financial.turnover.${i}.year" value="${esc(tv[i]?.year ?? y - 1 - i)}" step="1" min="1900" aria-label="${esc(t('Year'))}"></td>
    <td><input type="number" name="financial.turnover.${i}.amount" value="${esc(tv[i]?.amount ?? '')}" min="0" aria-label="${esc(t('Turnover'))}"></td></tr>`).join('');
  return `<h3 class="section-title">${t('Annual turnover (last 3 years)')} <span class="req">*</span></h3>
  <div class="grid g3">${field(p, 'financial.currency', t('Currency (ISO code)'), { placeholder: 'USD' })}</div>
  <div class="table-wrap"><table class="ref-table"><thead><tr><th>${t('Financial year')}</th><th>${t('Turnover')}</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="hint">${t('Upload audited financial statements under Documents.')}</p>
  <h3 class="section-title">${t('Bank details')}</h3>
  <div class="grid g2">
    ${field(p, 'financial.bankName', t('Bank name'), { req: true })}
    ${field(p, 'financial.accountName', t('Account name'))}
    ${field(p, 'financial.iban', t('IBAN / account no.'), { req: true })}
    ${field(p, 'financial.swift', t('SWIFT / BIC'))}
  </div>`;
}
function secHse(p) {
  const sub = state.app?.vendor.vendor_type === 'SUBCONTRACTOR';
  return `<h3 class="section-title">${t('Management systems')}</h3>
  ${check(p, 'hse.iso45001', t('Certified to ISO 45001 (Occupational Health & Safety)'))}
  ${check(p, 'hse.iso14001', t('Certified to ISO 14001 (Environmental management)'))}
  ${check(p, 'hse.hsePolicy', t('Documented HSE policy signed by top management'))}
  <h3 class="section-title">${t('HSE performance – last 3 years')} ${sub ? '<span class="req">*</span>' : ''}</h3>
  <div class="grid g4">
    ${field(p, 'hse.manhours3y', t('Total man-hours worked'), { type: 'number', step: 1 })}
    ${field(p, 'hse.trir', 'TRIR', { type: 'number', req: sub, hint: t('Recordable cases per 200,000 hrs') })}
    ${field(p, 'hse.ltifr', 'LTIFR', { type: 'number', hint: t('Lost-time injuries per 1,000,000 hrs') })}
    ${field(p, 'hse.fatalities3y', t('Fatalities'), { type: 'number', req: sub, step: 1 })}
  </div>`;
}
function secQuality(p) {
  return `<h3 class="section-title">${t('Quality management')}</h3>
  ${check(p, 'quality.iso9001', t('Certified to ISO 9001 (Quality management)'))}
  ${check(p, 'quality.qaManual', t('Documented QA/QC manual and inspection & test plans (ITPs)'))}
  <div class="grid">${field(p, 'quality.certifications', t('Product & industry certifications / licences'), { type: 'textarea', placeholder: t('e.g. API Q1, API 6D, API 5L, ASME U/S stamps, IEC 61439 type tests, ATEX/IECEx, UL, CE, NBIC R…') })}</div>`;
}
const sectorOptions = (v) => `<option value="">—</option>` + Object.entries(state.meta.sectors).map(([k, l]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${esc(l.split('(')[0])}</option>`).join('');
function secExperience(p) {
  const refs = p.experience?.references?.length ? p.experience.references : [{}];
  return `<h3 class="section-title">${t('Experience')}</h3>
  <div class="grid g3">
    ${field(p, 'experience.yearsOilGas', t('Years of experience in Oil & Gas'), { type: 'number' })}
    ${field(p, 'experience.yearsPower', t('Years of experience in Power'), { type: 'number' })}
  </div>
  <h3 class="section-title">${t('Major project references (last 5–10 years)')}</h3>
  <div class="table-wrap"><table class="ref-table cards"><thead><tr><th>${t('Client / end user')}</th><th>${t('Project')}</th><th>${t('Scope supplied / executed')}</th><th>${t('Sector')}</th><th>${t('Value (USD)')}</th><th>${t('Year')}</th><th></th></tr></thead>
  <tbody id="refs">${refs.map((r, i) => refRow(r, i)).join('')}</tbody></table></div>
  <button type="button" class="btn-sm" data-action="add-ref">${t('+ Add reference')}</button>
  <h3 class="section-title">${t('Resources & capacity')}</h3>
  <div class="grid g3">
    ${field(p, 'capacity.manpowerSkilled', t('Skilled manpower'), { type: 'number', step: 1 })}
    ${field(p, 'capacity.manpowerUnskilled', t('Semi / unskilled manpower'), { type: 'number', step: 1 })}
    ${field(p, 'capacity.workshopArea', t('Workshop / factory area (m²)'), { type: 'number' })}
    ${field(p, 'capacity.majorEquipment', t('Major owned plant, equipment & facilities'), { type: 'textarea', span: 'span-all' })}
  </div>`;
}
function refRow(r, i) {
  const n = (k) => `experience.references.${i}.${k}`;
  return `<tr>
    <td><input type="text" dir="auto" name="${n('client')}" value="${esc(r.client)}" aria-label="${esc(t('Client / end user'))}"></td>
    <td><input type="text" dir="auto" name="${n('project')}" value="${esc(r.project)}" aria-label="${esc(t('Project'))}"></td>
    <td><input type="text" dir="auto" name="${n('scope')}" value="${esc(r.scope)}" aria-label="${esc(t('Scope supplied / executed'))}"></td>
    <td><select name="${n('sector')}" aria-label="${esc(t('Sector'))}">${sectorOptions(r.sector)}</select></td>
    <td><input type="number" name="${n('value')}" value="${esc(r.value ?? '')}" min="0" aria-label="${esc(t('Value (USD)'))}"></td>
    <td><input type="number" name="${n('year')}" value="${esc(r.year ?? '')}" min="1950" step="1" aria-label="${esc(t('Year'))}"></td>
    <td><button type="button" class="btn-sm btn-danger" data-action="del-ref" aria-label="${esc(t('Remove reference'))}">✕</button></td></tr>`;
}
function secDeclaration(p) {
  const star = ' <span class="req">*</span>';
  return `<h3 class="section-title">${t('Declarations')}</h3>
  ${check(p, 'declarations.antiBribery', `<strong>${t('Anti-bribery & corruption.')}</strong> ${t('We have not offered, paid or received any bribe, kickback or improper payment and comply with applicable anti-corruption laws (e.g. FCPA, UK Bribery Act).')}${star}`)}
  ${check(p, 'declarations.sanctions', `<strong>${t('Sanctions & export control.')}</strong> ${t('The company, its owners and directors are not subject to UN, EU, UK, US or other applicable sanctions.')}${star}`)}
  ${check(p, 'declarations.conflictOfInterest', `<strong>${t('Conflict of interest.')}</strong> ${t('We have a relationship with a PROMERGON employee or their family that must be declared.')}`)}
  <div class="grid">${field(p, 'declarations.conflictDetails', t('If yes, provide details'), { type: 'textarea' })}</div>
  ${check(p, 'declarations.accuracy', `<strong>${t('Accuracy.')}</strong> ${t('The information provided is true and complete. We accept that false information leads to rejection or removal from the Approved Vendor List, and agree to notify PROMERGON of material changes.')}${star}`)}
  <h3 class="section-title">${t('Authorised signatory')}</h3>
  <div class="grid g2">
    ${field(p, 'declarations.signatoryName', t('Full name'), { req: true })}
    ${field(p, 'declarations.signatoryTitle', t('Position'), { req: true })}
  </div>`;
}

function documentsPanel(app, { editable, canUpload }) {
  const m = state.meta;
  const type = app.vendor.vendor_type;
  const td = today();
  const rows = Object.entries(m.documentTypes).map(([k, d]) => {
    const docs = app.documents.filter((x) => x.doc_type === k);
    const req = d.required.includes(type);
    if (!req && !docs.length) return '';
    const status = !docs.length ? `<span class="chip bad">${t('Missing')}</span>`
      : docs.every((x) => x.expiry_date && x.expiry_date < td) ? `<span class="chip bad">${t('Expired')}</span>`
      : `<span class="chip ok">${t('Provided')}</span>`;
    return `<tr><td><strong>${esc(d.name)}</strong>${req ? ' <span class="req">*</span>' : ''}${d.expires ? `<div class="hint">${t('Expiry date tracked')}</div>` : ''}</td>
      <td>${status}</td>
      <td>${docs.map((x) => `<div class="row"><a href="/api/documents/${x.id}/download">${bdi(x.filename)}</a>
        <span class="muted small"><span class="ltr">${(x.size / 1024).toFixed(0)} KB</span>${x.expiry_date ? ` · ${t('expires {date}', { date: fmtDate(x.expiry_date) })}` : ''}</span>
        ${x.expiry_date && x.expiry_date < td ? `<span class="chip bad">${t('expired')}</span>` : ''}
        ${editable ? `<button type="button" class="btn-sm btn-danger" data-action="del-doc" data-id="${x.id}">${t('Remove')}</button>` : ''}</div>`).join('') || '<span class="muted">—</span>'}</td></tr>`;
  }).join('');
  const firstMissing = Object.keys(m.documentTypes).find((k) => m.documentTypes[k].required.includes(type) && !app.documents.some((x) => x.doc_type === k));
  const upload = canUpload ? `<form id="upload-form" class="card">
    <h3>${t('Upload a document')}</h3>
    <div class="grid g4">
      <div class="span2"><label for="u_type">${t('Document type')} <span class="req">*</span></label><select id="u_type" name="doc_type" required>${Object.entries(m.documentTypes).map(([k, d]) => `<option value="${k}" ${k === firstMissing ? 'selected' : ''}>${esc(d.name)}${d.required.includes(type) ? ' *' : ''}</option>`).join('')}</select></div>
      <div><label for="u_issue">${t('Issue date')}</label><input id="u_issue" type="date" name="issue_date"></div>
      <div><label for="u_exp">${t('Expiry date')} <span class="req hidden" id="u_exp_req">*</span></label><input id="u_exp" type="date" name="expiry_date"></div>
      <div class="span2"><label for="u_file">${t('File')} <span class="req">*</span></label><input id="u_file" type="file" name="file" required accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.zip"><div class="hint">${t('PDF, image, Office or ZIP · max 15 MB')}</div></div>
      <div class="span2 row"><div class="spacer"></div><button class="btn-primary" type="submit">${t('Upload')}</button></div>
    </div></form>` : '';
  return `${upload}<div class="card"><div class="card-head"><h3>${t('Document register')}</h3><span class="muted small">${t('* mandatory for {type}', { type: esc(m.vendorTypes[type]) })}</span></div>
    <div class="table-wrap"><table class="cards"><thead><tr><th>${t('Document')}</th><th>${t('Status')}</th><th>${t('Files')}</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}

// ---------------------------------------------------------------- Shell
const langButton = (cls = 'btn-sm') => `<button type="button" class="${cls} lang-btn" data-action="lang" lang="${I18N.lang === 'ar' ? 'en' : 'ar'}">${I18N.lang === 'ar' ? 'English' : 'العربية'}</button>`;

function shell(content, active) {
  const u = state.user;
  const staff = u.role !== 'VENDOR';
  const links = staff
    ? [['#/dashboard', t('Dashboard')], ['#/vendors', t('Applications')], ['#/avl', t('Approved vendors')], ...(u.role === 'ADMIN' ? [['#/users', t('Users')]] : [])]
    : [['#/application', t('My application')]];
  links.push(['#/account', t('Account')]);
  return `<header class="topbar">
    <a class="brand" href="#/"><img class="brand-mark" src="favicon.svg" alt=""><span>PROMERGON<small>${t('Vendor Registration')}</small></span></a>
    <nav class="topnav">${links.map(([h, l]) => `<a href="${h}" class="${active === h ? 'active' : ''}">${esc(l)}</a>`).join('')}</nav>
    <div class="userbox"><span class="who">${bdi(u.name)} · ${esc(state.meta.roles[u.role])}${u.discipline ? ` (${esc(state.meta.disciplines[u.discipline])})` : ''}</span>
    ${langButton()}
    <button type="button" class="btn-sm" data-action="logout">${t('Sign out')}</button></div>
  </header><main>${content}</main><div class="foot">${t('PROMERGON · Oil & Gas and Power EPC · Supplier & subcontractor prequalification')}</div>`;
}

// On phones, .cards tables are shown as stacked cards; each cell shows its column name.
function labelTables(root = document) {
  for (const tb of $$('table.cards', root)) {
    const heads = $$('thead th', tb).map((th) => th.textContent.trim());
    for (const tr of $$('tbody tr', tb)) [...tr.cells].forEach((cell, i) => { if (heads[i]) cell.dataset.label = heads[i]; });
  }
}

function render(html) {
  $('#app').innerHTML = html;
  paintBars();
  labelTables();
  $('.steps button.active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  window.scrollTo(0, 0);
}

// ---------------------------------------------------------------- Auth views
function viewAuth(mode = state.authMode) {
  state.authMode = mode;
  const m = state.meta;
  render(`<div class="auth">
    <section class="auth-hero">
      <div class="brand"><img class="brand-mark" src="favicon.svg" alt=""><span>PROMERGON<small>${t('Engineering · Procurement · Construction')}</small></span></div>
      <div>
        <h1>${t('Supplier & Subcontractor Registration')}</h1>
        <p>${t("Join PROMERGON's Approved Vendor List to be invited to tender on our Oil & Gas and Power projects.")}</p>
        <ul>
          <li>${t('Register your company and complete one prequalification questionnaire')}</li>
          <li>${t('Upload certificates once — we track expiry dates and remind you to renew')}</li>
          <li>${t('Technical, QA/QC, HSE and financial evaluation by PROMERGON specialists')}</li>
          <li>${t('Follow your application status and respond to clarifications online')}</li>
        </ul>
      </div>
      <div class="sector-tags">${['Upstream', 'Midstream', 'Downstream', 'Power generation', 'T&D / Substations', 'Renewables'].map((s) => `<span>${esc(t(s))}</span>`).join('')}</div>
    </section>
    <section class="auth-panel"><div class="auth-box">
      <div class="auth-lang">${langButton('btn-sm')}</div>
      <div class="tabs" role="tablist">
        <button type="button" class="${mode === 'login' ? 'active' : ''}" data-action="auth-tab" data-mode="login">${t('Sign in')}</button>
        <button type="button" class="${mode === 'register' ? 'active' : ''}" data-action="auth-tab" data-mode="register">${t('Register as a new vendor')}</button>
      </div>
      <div id="auth-err"></div>
      ${mode === 'login' ? `<form id="login-form" class="stack">
        <div><label for="l_email">${t('Email')}</label><input id="l_email" type="email" name="email" required autocomplete="username"></div>
        <div><label for="l_pw">${t('Password')}</label><input id="l_pw" type="password" name="password" required autocomplete="current-password"></div>
        <button class="btn-primary" type="submit">${t('Sign in')}</button>
        <p class="muted small">${t('Vendors: new to PROMERGON? Choose “Register as a new vendor”. PROMERGON staff accounts are created by an administrator.')}</p>
      </form>` : `<form id="register-form" class="stack">
        <div><label for="r_co">${t('Company legal name')} <span class="req">*</span></label><input id="r_co" type="text" dir="auto" name="companyName" required></div>
        <div class="grid g2">
          <div><label for="r_type">${t('Registering as')} <span class="req">*</span></label><select id="r_type" name="vendorType" required><option value="">${esc(t('— Select —'))}</option>${Object.entries(m.vendorTypes).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></div>
          <div><label for="r_ctry">${t('Country')}</label><input id="r_ctry" type="text" dir="auto" name="country"></div>
        </div>
        <div><label for="r_name">${t('Your full name')} <span class="req">*</span></label><input id="r_name" type="text" dir="auto" name="name" required autocomplete="name"></div>
        <div><label for="r_email">${t('Business email')} <span class="req">*</span></label><input id="r_email" type="email" name="email" required autocomplete="email"></div>
        <div><label for="r_pw">${t('Password')} <span class="req">*</span></label><input id="r_pw" type="password" name="password" required minlength="10" autocomplete="new-password"><div class="hint">${t('At least 10 characters, with letters and numbers.')}</div></div>
        <button class="btn-accent" type="submit">${t('Create account & start registration')}</button>
      </form>`}
    </div></section></div>`);
}

// ---------------------------------------------------------------- Vendor portal
const EDITABLE = new Set(['DRAFT', 'CLARIFICATION_REQUIRED']);

async function viewApplication() {
  state.app = await api('GET', '/api/vendor/application');
  state.dirty = false;
  renderApplication();
}

function statusBanner(app) {
  const v = app.vendor;
  const lastNote = app.history.find((h) => h.to_status === v.status && h.note)?.note;
  const quote = (s) => (s ? `<p class="quote" dir="auto">${esc(s)}</p>` : '');
  const code = { code: bdi(v.vendor_code) };
  switch (v.status) {
    case 'DRAFT': return `<div class="banner"><h3>${t('Complete your registration')}</h3><p>${t('Fill in each section, upload the mandatory documents and submit from the final step. Your progress is saved as a draft.')}</p></div>`;
    case 'SUBMITTED':
    case 'UNDER_REVIEW': return `<div class="banner"><h3>${v.status === 'SUBMITTED' ? t('Application submitted') : t('Application under evaluation')}</h3><p>${t("Submitted {date}. PROMERGON's procurement, technical, QA/QC and HSE teams are reviewing your application. The form is locked during review.", { date: fmtDate(v.submitted_at) })}</p></div>`;
    case 'CLARIFICATION_REQUIRED': return `<div class="banner warn"><h3>${t('Clarification requested')}</h3><p>${t('Please update your application or documents as requested below and resubmit.')}</p>${quote(lastNote)}</div>`;
    case 'APPROVED': return `<div class="banner ok"><h3>${t('Approved vendor · {code}', code)}</h3><p>${t("You are on PROMERGON's Approved Vendor List. Approval valid until {date}. Keep your certificates up to date by uploading renewals under Documents.", { date: fmtDate(v.approval_expires_at) })}</p></div>`;
    case 'CONDITIONALLY_APPROVED': return `<div class="banner warn"><h3>${t('Conditionally approved · {code}', code)}</h3><p>${t('Valid until {date}, subject to the following conditions:', { date: fmtDate(v.approval_expires_at) })}</p>${quote(v.conditions)}</div>`;
    case 'REJECTED': return `<div class="banner bad"><h3>${t('Application not approved')}</h3>${quote(lastNote)}<p>${t('Contact PROMERGON procurement if you wish to discuss re-application.')}</p></div>`;
    case 'SUSPENDED': return `<div class="banner bad"><h3>${t('Registration suspended')}</h3>${quote(lastNote)}</div>`;
    default: return '';
  }
}

function renderApplication() {
  const app = state.app;
  const editable = EDITABLE.has(app.vendor.status);
  const canUpload = editable || ['APPROVED', 'CONDITIONALLY_APPROVED', 'SUSPENDED'].includes(app.vendor.status);
  const step = SECTIONS[state.step];
  let body;
  if (step.key === 'documents') body = documentsPanel(app, { editable, canUpload });
  else {
    body = `<form id="profile-form" class="card"><fieldset ${editable ? '' : 'disabled'}>${step.render(app.profile)}</fieldset></form>`;
    if (step.key === 'declaration') body += submitPanel(app, editable);
  }
  render(shell(`
    <div class="page-head"><div><h1>${bdi(app.vendor.company_name)}</h1><p class="muted">${esc(state.meta.vendorTypes[app.vendor.vendor_type])} · ${chip(app.vendor.status)}</p></div>
    ${editable ? `<button type="button" class="btn-primary" data-action="save">${t('Save draft')}</button>` : ''}</div>
    ${statusBanner(app)}
    <div class="wizard">
      <nav class="steps card" aria-label="${esc(t('Application sections'))}">${SECTIONS.map((s, i) => `<button type="button" data-action="step" data-step="${i}" class="${i === state.step ? 'active' : ''}"><span class="num">${i + 1}</span>${esc(t(s.title))}</button>`).join('')}</nav>
      <div>
        <h2>${esc(t(step.title))}</h2>
        ${body}
        <div class="wizard-foot">
          <button type="button" data-action="step" data-step="${state.step - 1}" ${state.step === 0 ? 'disabled' : ''}>${t('← Previous')}</button>
          ${state.step < SECTIONS.length - 1 ? `<button type="button" class="btn-primary" data-action="step" data-step="${state.step + 1}">${editable ? t('Save & continue →') : t('Next →')}</button>` : ''}
        </div>
      </div>
    </div>`, '#/application'));
  if (step.key === 'documents') bindUploadForm();
}

function submitPanel(app, editable) {
  if (!editable) return '';
  const issues = app.issues.map(sv);
  const clar = app.vendor.status === 'CLARIFICATION_REQUIRED';
  return `<div class="card" id="submit-card">
    <div class="card-head"><h3>${t('Ready to submit?')}</h3>${issues.length ? `<span class="chip warn">${t('{n} item(s) outstanding', { n: issues.length })}</span>` : `<span class="chip ok">${t('Complete')}</span>`}</div>
    ${issues.length ? `<p class="muted">${t('Save your changes to refresh this checklist. The following must be completed before submission:')}</p><ul>${issues.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : `<p>${t('All mandatory information and documents are provided.')}</p>`}
    <div><label for="submit-note">${t('Message to PROMERGON procurement (optional)')}</label><textarea id="submit-note" dir="auto" placeholder="${clar ? esc(t('Summarise how you addressed the clarification…')) : ''}"></textarea></div>
    <div class="row"><div class="spacer"></div><button type="button" class="btn-accent" data-action="submit">${clar ? t('Resubmit application') : t('Submit application')}</button></div>
  </div>`;
}

async function saveProfile({ quiet } = {}) {
  const form = $('#profile-form');
  if (!form || !EDITABLE.has(state.app?.vendor?.status)) return true;
  const data = collectForm(form);
  // Rebuild references list from current rows (indices may be sparse after deletions).
  if (data.experience?.references) data.experience.references = data.experience.references.filter(Boolean);
  const profile = deepMerge(structuredClone(state.app.profile), data);
  try {
    state.app = await api('PUT', '/api/vendor/application', { profile });
    state.dirty = false;
    if (!quiet) toast(t('Draft saved'));
    return true;
  } catch (e) {
    toast(e.message, true);
    return false;
  }
}

function bindUploadForm() {
  const form = $('#upload-form');
  if (!form) return;
  const sync = () => $('#u_exp_req').classList.toggle('hidden', !state.meta.documentTypes[$('#u_type').value]?.expires);
  $('#u_type').addEventListener('change', sync);
  sync();
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const btn = $('button[type=submit]', form);
    btn.disabled = true;
    try {
      await api('POST', '/api/vendor/documents', new FormData(form));
      toast(t('Document uploaded'));
      await viewApplication();
    } catch (e) {
      toast(e.message, true);
      btn.disabled = false;
    }
  });
}

// ---------------------------------------------------------------- Staff views
async function viewDashboard() {
  const d = await api('GET', '/api/staff/dashboard');
  const m = state.meta;
  const k = d.byStatus;
  const kpi = (v, l, href, hl) => `<a class="kpi ${hl ? 'hl' : ''}" href="${href}"><div class="v">${v}</div><div class="l">${l}</div></a>`;
  render(shell(`
    <div class="page-head"><div><h1>${t('Procurement dashboard')}</h1><p class="muted">${t('Vendor registration & prequalification overview')}</p></div>
    <a class="btn" href="/api/staff/avl.csv">${t('Export AVL (CSV)')}</a></div>
    <div class="kpis">
      ${kpi(k.SUBMITTED, t('New submissions'), '#/vendors?status=SUBMITTED', true)}
      ${kpi(k.UNDER_REVIEW, t('Under review'), '#/vendors?status=UNDER_REVIEW', true)}
      ${kpi(k.CLARIFICATION_REQUIRED, t('Awaiting vendor clarification'), '#/vendors?status=CLARIFICATION_REQUIRED')}
      ${kpi(k.APPROVED + k.CONDITIONALLY_APPROVED, t('Approved vendors'), '#/avl')}
      ${kpi(k.DRAFT, t('Drafts in progress'), '#/vendors?status=DRAFT')}
      ${kpi(k.REJECTED + k.SUSPENDED, t('Rejected / suspended'), '#/vendors?status=REJECTED')}
    </div>
    <div class="grid g2">
      <div class="card"><div class="card-head"><h3>${t('Review queue')}</h3><a href="#/vendors">${t('All applications →')}</a></div>
        ${d.queue.length ? `<div class="table-wrap"><table class="cards"><thead><tr><th>${t('Company')}</th><th>${t('Type')}</th><th>${t('Status')}</th><th class="num">${t('Score')}</th><th>${t('Submitted')}</th></tr></thead><tbody>
        ${d.queue.map((v) => `<tr class="clickable" data-href="#/vendors/${v.id}"><td>${bdi(v.company_name)}</td><td>${esc(m.vendorTypes[v.vendor_type])}</td><td>${chip(v.status)}</td><td class="num">${v.auto_score ?? '—'} ${grade(v.grade)}</td><td>${fmtDate(v.submitted_at)}</td></tr>`).join('')}
        </tbody></table></div>` : `<div class="empty">${t('No applications waiting for review.')}</div>`}</div>
      <div class="card"><div class="card-head"><h3>${t('Expiring / expired documents (60 days)')}</h3></div>
        ${d.expiringDocs.length ? `<div class="table-wrap"><table class="cards"><thead><tr><th>${t('Vendor')}</th><th>${t('Document')}</th><th>${t('Expiry')}</th></tr></thead><tbody>
        ${d.expiringDocs.map((x) => `<tr class="clickable" data-href="#/vendors/${x.vendor_id}"><td>${bdi(x.company_name)}<div class="hint ltr">${esc(x.vendor_code)}</div></td><td>${esc(m.documentTypes[x.doc_type]?.name)}</td><td><span class="chip ${x.expired ? 'bad' : 'warn'}">${fmtDate(x.expiry_date)}</span></td></tr>`).join('')}
        </tbody></table></div>` : `<div class="empty">${t('No approved-vendor documents expiring soon.')}</div>`}</div>
      <div class="card"><div class="card-head"><h3>${t('Requalification due (90 days)')}</h3></div>
        ${d.requalDue.length ? `<table><tbody>${d.requalDue.map((v) => `<tr class="clickable" data-href="#/vendors/${v.id}"><td>${bdi(v.company_name)}<div class="hint ltr">${esc(v.vendor_code)}</div></td><td>${fmtDate(v.approval_expires_at)}</td></tr>`).join('')}</tbody></table>` : `<div class="empty">${t('No requalifications due.')}</div>`}</div>
      <div class="card"><div class="card-head"><h3>${t('Recent activity')}</h3></div>
        ${d.recent.length ? `<ul class="timeline">${d.recent.map((a) => `<li><a href="#/vendors/${a.vendor_id}">${bdi(a.company_name)}</a> — ${esc(actionLabel(a))}<div class="hint">${bdi(a.user_name || '')} · ${fmtDateTime(a.created_at)}</div></li>`).join('')}</ul>` : `<div class="empty">${t('No activity yet.')}</div>`}</div>
    </div>`, '#/dashboard'));
}

function actionLabel(a) {
  if (a.action === 'SUBMITTED') return a.from_status === 'CLARIFICATION_REQUIRED' ? t('Resubmitted after clarification') : t('Application submitted');
  if (a.action === 'STATUS_CHANGED') return t('Status → {status}', { status: state.meta.statuses[a.to_status] });
  const labels = { REGISTERED: 'Registered', DOCUMENT_UPLOADED: 'Document uploaded', DOCUMENT_DELETED: 'Document removed', EVALUATION_RECORDED: 'Evaluation recorded', USER_CREATED: 'User created', USER_DISABLED: 'User disabled', USER_ENABLED: 'User enabled' };
  return labels[a.action] ? t(labels[a.action]) : a.action;
}

async function viewVendors(params) {
  const m = state.meta;
  const qs = new URLSearchParams(params);
  const rows = await api('GET', '/api/staff/vendors?' + qs);
  const opt = (obj, cur) => Object.entries(obj).map(([k, l]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${esc(l)}</option>`).join('');
  render(shell(`
    <div class="page-head"><div><h1>${t('Vendor applications')}</h1><p class="muted">${t('{n} record(s)', { n: rows.length })}</p></div></div>
    <form id="filter-form" class="filters card">
      <input type="text" dir="auto" name="q" placeholder="${esc(t('Search company, vendor code, country…'))}" value="${esc(params.q || '')}" aria-label="${esc(t('Search'))}">
      <select name="status" aria-label="${esc(t('Status'))}"><option value="">${t('All statuses')}</option>${opt(m.statuses, params.status)}</select>
      <select name="type" aria-label="${esc(t('Type'))}"><option value="">${t('All types')}</option>${opt(m.vendorTypes, params.type)}</select>
      <select name="sector" aria-label="${esc(t('Sector'))}"><option value="">${t('All sectors')}</option>${opt(Object.fromEntries(Object.entries(m.sectors).map(([k, l]) => [k, l.split('(')[0]])), params.sector)}</select>
      <select name="category" aria-label="${esc(t('Categories'))}"><option value="">${t('All categories')}</option>${opt(Object.fromEntries(m.categories.map((c) => [c.code, `${c.code} – ${c.name}`])), params.category)}</select>
    </form>
    <div class="card">${rows.length ? `<div class="table-wrap"><table class="cards"><thead><tr><th>${t('Company')}</th><th>${t('Type')}</th><th>${t('Country')}</th><th>${t('Categories')}</th><th>${t('Status')}</th><th class="num">${t('Auto score')}</th><th>${t('Updated')}</th></tr></thead><tbody>
      ${rows.map((v) => `<tr class="clickable" data-href="#/vendors/${v.id}"><td><strong>${bdi(v.company_name)}</strong>${v.vendor_code ? `<div class="hint ltr">${esc(v.vendor_code)}</div>` : ''}</td>
      <td>${esc(m.vendorTypes[v.vendor_type])}</td><td>${bdi(v.country || '—')}</td>
      <td class="small ltr">${v.categories.slice(0, 4).map(esc).join(', ')}${v.categories.length > 4 ? ` +${v.categories.length - 4}` : ''}</td>
      <td>${chip(v.status)}</td><td class="num">${v.auto_score ?? '—'} ${grade(v.grade)}</td><td>${fmtDate(v.updated_at)}</td></tr>`).join('')}
    </tbody></table></div>` : `<div class="empty">${t('No vendors match these filters.')}</div>`}</div>`, '#/vendors'));
  const form = $('#filter-form');
  let timer;
  const apply = () => {
    const p = Object.fromEntries([...new FormData(form)].filter(([, v]) => v));
    location.hash = '#/vendors' + (Object.keys(p).length ? '?' + new URLSearchParams(p) : '');
  };
  form.addEventListener('change', apply);
  form.q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(apply, 400); });
  form.addEventListener('submit', (e) => { e.preventDefault(); apply(); });
  if (params.q) { form.q.focus(); form.q.setSelectionRange(form.q.value.length, form.q.value.length); }
}

const TRANSITION_UI = {
  UNDER_REVIEW: ['Start review', 'btn-primary', false],
  CLARIFICATION_REQUIRED: ['Request clarification', '', true],
  APPROVED: ['Approve', 'btn-primary', false],
  CONDITIONALLY_APPROVED: ['Approve with conditions', '', true],
  REJECTED: ['Reject', 'btn-danger', true],
  SUSPENDED: ['Suspend', 'btn-danger', true],
};
const RECS = { APPROVE: 'Approve', APPROVE_WITH_CONDITIONS: 'Approve with conditions', CLARIFY: 'Clarification needed', REJECT: 'Reject' };

async function viewVendorDetail(id, tab = 'profile') {
  const d = await api('GET', `/api/staff/vendors/${id}`);
  state.app = d;
  const m = state.meta;
  const v = d.vendor;
  const u = state.user;
  const tabs = [['profile', t('Application')], ['documents', t('Documents ({n})', { n: d.documents.length })], ['evaluation', t('Evaluation ({n})', { n: d.reviews.length })], ['history', t('History')]];
  let body = '';
  if (tab === 'profile') {
    body = SECTIONS.filter((s) => s.render).map((s) => `<div class="card"><h2>${esc(t(s.title))}</h2><fieldset disabled>${s.render(d.profile)}</fieldset></div>`).join('');
  } else if (tab === 'documents') {
    body = documentsPanel(d, { editable: false, canUpload: false });
  } else if (tab === 'evaluation') {
    const canReview = ['SUBMITTED', 'UNDER_REVIEW', 'CONDITIONALLY_APPROVED'].includes(v.status) && u.role !== 'VENDOR';
    const discOpts = Object.entries(m.disciplines).filter(([k]) => u.role !== 'EVALUATOR' || !u.discipline || k === u.discipline);
    body = `<div class="card"><div class="card-head"><h3>${t('Automatic prequalification score')}</h3><div class="score-big"><span class="score-num">${d.score.total}</span>${grade(d.score.grade)}</div></div>
      <div class="table-wrap"><table><thead><tr><th>${t('Section')}</th><th>${t('Criterion')}</th><th class="num">${t('Points')}</th></tr></thead><tbody>
      ${d.score.items.map((i) => `<tr><td>${esc(sv(i.section))}</td><td>${esc(sv(i.label))}</td><td class="num">${i.points} / ${i.max}</td></tr>`).join('')}</tbody></table></div>
      <p class="hint">${t('Grades: A ≥ 75, B ≥ 60, C ≥ 45, D &lt; 45. The automatic score supports — but does not replace — discipline evaluation.')}</p></div>
      ${canReview ? `<form id="review-form" class="card"><h3>${t('Record evaluation')}</h3><div id="review-err"></div><div class="grid g3">
        <div><label for="rv_disc">${t('Discipline')}</label><select id="rv_disc" name="discipline" required>${discOpts.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></div>
        <div><label for="rv_score">${t('Score (0–100)')}</label><input id="rv_score" type="number" name="score" min="0" max="100" step="1" required></div>
        <div><label for="rv_rec">${t('Recommendation')}</label><select id="rv_rec" name="recommendation" required>${Object.entries(RECS).map(([k, l]) => `<option value="${k}">${esc(t(l))}</option>`).join('')}</select></div>
        <div class="span-all"><label for="rv_com">${t('Comments / findings')}</label><textarea id="rv_com" dir="auto" name="comments"></textarea></div>
        <div class="span-all row"><div class="spacer"></div><button class="btn-primary" type="submit">${t('Save evaluation')}</button></div></div></form>` : ''}
      <div class="card"><h3>${t('Discipline evaluations')}</h3>${d.reviews.length ? d.reviews.map((r) => `<div class="review"><div class="row"><strong>${esc(m.disciplines[r.discipline])}</strong><span class="chip ${r.recommendation === 'APPROVE' ? 'ok' : r.recommendation === 'REJECT' ? 'bad' : 'warn'}">${esc(t(RECS[r.recommendation]))}</span><div class="spacer"></div><strong class="ltr">${r.score}/100</strong></div>
        ${r.comments ? `<p class="quote small" dir="auto">${esc(r.comments)}</p>` : ''}<div class="hint">${bdi(r.reviewer_name)} · ${fmtDateTime(r.created_at)}</div></div>`).join('') : `<div class="empty">${t('No evaluations recorded yet.')}</div>`}</div>`;
  } else {
    body = `<div class="card"><ul class="timeline">${d.history.map((h) => `<li><strong>${esc(actionLabel(h))}</strong>${h.from_status && h.to_status ? ` <span class="muted small">${t('(from {status})', { status: esc(m.statuses[h.from_status]) })}</span>` : ''}
      ${h.note ? `<div class="note" dir="auto">${esc(h.note)}</div>` : ''}<div class="hint">${h.user_name ? bdi(h.user_name) : t('System')} · ${fmtDateTime(h.created_at)}</div></li>`).join('')}</ul></div>`;
  }

  const sec = d.score.sections;
  const issues = d.issues.map(sv);
  const actions = d.allowedTransitions.length ? `<div class="card"><h3>${t('Workflow actions')}</h3><div id="act-err"></div>
    <label for="act-note">${t('Note / reason')} <span class="muted small">${t('(sent to vendor for clarification, conditions, rejection or suspension)')}</span></label>
    <textarea id="act-note" dir="auto"></textarea>
    <div class="row">${d.allowedTransitions.map((to) => `<button type="button" class="${TRANSITION_UI[to]?.[1] || ''}" data-action="transition" data-to="${to}" data-note="${TRANSITION_UI[to]?.[2] ? 1 : 0}">${esc(TRANSITION_UI[to] ? t(TRANSITION_UI[to][0]) : m.statuses[to])}</button>`).join('')}</div>
    ${issues.length && d.allowedTransitions.some((to) => to.includes('APPROVED')) ? `<div class="alert small"><strong>${t('{n} completeness issue(s):', { n: issues.length })}</strong><ul>${issues.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>` : ''}
  </div>` : '';
  const avgReview = d.reviews.length ? Math.round(d.reviews.reduce((s, r) => s + r.score, 0) / d.reviews.length) : null;

  render(shell(`
    <p><a href="#/vendors">${t('← All applications')}</a></p>
    <div class="page-head"><div><h1>${bdi(v.company_name)}</h1><p class="muted">${esc(m.vendorTypes[v.vendor_type])} · ${bdi(v.country || '')} ${v.vendor_code ? `· <strong class="ltr">${esc(v.vendor_code)}</strong>` : ''} · ${chip(v.status)}</p></div></div>
    <div class="detail-grid">
      <div><div class="tabs">${tabs.map(([k, l]) => `<button type="button" class="${tab === k ? 'active' : ''}" data-action="detail-tab" data-tab="${k}" data-id="${v.id}">${esc(l)}</button>`).join('')}</div>${body}</div>
      <aside class="stack">
        <div class="card"><div class="card-head"><h3>${t('Prequalification')}</h3>${grade(d.score.grade)}</div>
          <div class="score-big"><span class="score-num">${d.score.total}</span><span class="muted">${t('/ 100 automatic')}<br>${avgReview !== null ? t('{n} avg. evaluator score', { n: avgReview }) : t('no evaluations yet')}</span></div>
          <div class="bars">${Object.entries(sec).map(([k, s]) => `<div><div class="lbl"><span>${esc(sv(k))}</span><span class="ltr">${Math.round(s.points)} / ${s.max}</span></div><div class="bar"><span data-w="${(100 * s.points) / s.max}"></span></div></div>`).join('')}</div>
        </div>
        ${actions}
        <div class="card"><h3>${t('Key facts')}</h3><dl class="kv">
          <dt>${t('Registered')}</dt><dd>${fmtDate(v.created_at)}</dd>
          <dt>${t('Submitted')}</dt><dd>${fmtDate(v.submitted_at)}</dd>
          <dt>${t('Approved')}</dt><dd>${fmtDate(v.approved_at)}</dd>
          <dt>${t('Requalify by')}</dt><dd>${fmtDate(v.approval_expires_at)}</dd>
          ${v.conditions ? `<dt>${t('Conditions')}</dt><dd dir="auto">${esc(v.conditions)}</dd>` : ''}
          <dt>${t('Primary contact')}</dt><dd>${bdi(d.profile.contacts.primary.name || '—')}<br><span class="small ltr">${esc(d.profile.contacts.primary.email)} ${esc(d.profile.contacts.primary.phone)}</span></dd>
          <dt>${t('Portal users')}</dt><dd class="ltr">${d.users.map((x) => esc(x.email)).join('<br>')}</dd>
        </dl></div>
      </aside>
    </div>`, '#/vendors'));

  const rf = $('#review-form');
  if (rf) rf.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(rf));
    try {
      await api('POST', `/api/staff/vendors/${v.id}/reviews`, { ...f, score: Number(f.score) });
      toast(t('Evaluation recorded'));
      viewVendorDetail(v.id, 'evaluation');
    } catch (err) { $('#review-err').innerHTML = errorBox(err); }
  });
}

async function viewAvl() {
  const rows = await api('GET', '/api/staff/avl');
  const m = state.meta;
  render(shell(`
    <div class="page-head"><div><h1>${t('Approved Vendor List')}</h1><p class="muted">${t('{n} approved supplier(s) & subcontractor(s)', { n: rows.length })}</p></div>
    <a class="btn btn-primary" href="/api/staff/avl.csv">${t('Download CSV')}</a></div>
    <div class="card">${rows.length ? `<div class="table-wrap"><table class="cards"><thead><tr><th>${t('Vendor code')}</th><th>${t('Company')}</th><th>${t('Type')}</th><th>${t('Categories')}</th><th>${t('Status')}</th><th>${t('Grade')}</th><th>${t('Contact')}</th><th>${t('Requalify by')}</th></tr></thead><tbody>
    ${rows.map((v) => `<tr class="clickable" data-href="#/vendors/${v.id}"><td><strong class="ltr">${esc(v.vendor_code)}</strong></td><td>${bdi(v.company_name)}<div class="hint">${bdi(v.country || '')}</div></td><td>${esc(m.vendorTypes[v.vendor_type])}</td>
      <td class="small ltr">${v.categories.map(esc).join(', ')}</td><td>${chip(v.status)}</td><td>${grade(v.grade)}</td>
      <td class="small">${bdi(v.contact.name || '')}<br><span class="ltr">${esc(v.contact.email || '')}</span></td><td>${fmtDate(v.approval_expires_at)}</td></tr>`).join('')}
    </tbody></table></div>` : `<div class="empty">${t('No approved vendors yet.')}</div>`}</div>`, '#/avl'));
}

async function viewUsers() {
  const users = await api('GET', '/api/staff/users');
  const m = state.meta;
  const staffRoles = Object.entries(m.roles).filter(([k]) => k !== 'VENDOR');
  render(shell(`
    <div class="page-head"><div><h1>${t('User administration')}</h1><p class="muted">${t('PROMERGON staff and vendor portal accounts')}</p></div></div>
    <form id="user-form" class="card"><h3>${t('Add staff user')}</h3><div id="user-err"></div><div class="grid g4">
      <div><label for="nu_name">${t('Name')}</label><input id="nu_name" type="text" dir="auto" name="name" required></div>
      <div><label for="nu_email">${t('Email')}</label><input id="nu_email" type="email" name="email" required></div>
      <div><label for="nu_role">${t('Role')}</label><select id="nu_role" name="role">${staffRoles.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></div>
      <div><label for="nu_disc">${t('Discipline (evaluators)')}</label><select id="nu_disc" name="discipline"><option value="">—</option>${Object.entries(m.disciplines).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></div>
      <div class="span2"><label for="nu_pw">${t('Temporary password')}</label><input id="nu_pw" type="text" name="password" required minlength="10" autocomplete="off"></div>
      <div class="span2 row"><div class="spacer"></div><button class="btn-primary" type="submit">${t('Create user')}</button></div>
    </div></form>
    <div class="card"><div class="table-wrap"><table class="cards"><thead><tr><th>${t('Name')}</th><th>${t('Email')}</th><th>${t('Role')}</th><th>${t('Company')}</th><th>${t('Status')}</th><th></th></tr></thead><tbody>
    ${users.map((x) => `<tr><td>${bdi(x.name)}</td><td class="ltr">${esc(x.email)}</td><td>${esc(m.roles[x.role])}${x.discipline ? `<div class="hint">${esc(m.disciplines[x.discipline])}</div>` : ''}</td><td>${bdi(x.company_name || 'PROMERGON')}</td>
      <td>${x.active ? `<span class="chip ok">${t('Active')}</span>` : `<span class="chip bad">${t('Disabled')}</span>`}</td>
      <td>${x.id !== state.user.id ? `<button type="button" class="btn-sm" data-action="toggle-user" data-id="${x.id}" data-active="${x.active ? 0 : 1}">${x.active ? t('Disable') : t('Enable')}</button>` : ''}</td></tr>`).join('')}
    </tbody></table></div></div>`, '#/users'));
  $('#user-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api('POST', '/api/staff/users', Object.fromEntries(new FormData(e.target)));
      toast(t('User created'));
      viewUsers();
    } catch (err) { $('#user-err').innerHTML = errorBox(err); }
  });
}

function viewAccount() {
  render(shell(`<div class="page-head"><div><h1>${t('Account')}</h1><p class="muted ltr">${esc(state.user.email)}</p></div></div>
    <form id="pw-form" class="card stack"><h3>${t('Change password')}</h3><div id="pw-err"></div>
      <div class="grid g2"><div><label for="pw_cur">${t('Current password')}</label><input id="pw_cur" type="password" name="currentPassword" required autocomplete="current-password"></div>
      <div><label for="pw_new">${t('New password')}</label><input id="pw_new" type="password" name="newPassword" required minlength="10" autocomplete="new-password"><div class="hint">${t('At least 10 characters, with letters and numbers.')}</div></div></div>
      <div class="row"><div class="spacer"></div><button class="btn-primary" type="submit">${t('Update password')}</button></div></form>
    <div class="card"><h3>${t('Language')}</h3><p class="muted">${t('Choose the language for this portal. Your choice is remembered on this device.')}</p>${langButton('btn')}</div>`, '#/account'));
  $('#pw-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api('POST', '/api/auth/password', Object.fromEntries(new FormData(e.target)));
      e.target.reset();
      toast(t('Password updated'));
    } catch (err) { $('#pw-err').innerHTML = errorBox(err); }
  });
}

// ---------------------------------------------------------------- Router
const go = (hash) => (location.hash === hash ? route() : (location.hash = hash));
async function route() {
  const [path, query] = location.hash.slice(1).split('?');
  const params = Object.fromEntries(new URLSearchParams(query || ''));
  try {
    if (!state.user) return viewAuth(path === '/register' ? 'register' : state.authMode);
    const staff = state.user.role !== 'VENDOR';
    const parts = (path || '/').split('/').filter(Boolean);
    if (parts[0] === 'account') return viewAccount();
    if (!staff) return viewApplication();
    if (parts[0] === 'vendors' && parts[1]) return await viewVendorDetail(Number(parts[1]), params.tab);
    if (parts[0] === 'vendors') return await viewVendors(params);
    if (parts[0] === 'avl') return await viewAvl();
    if (parts[0] === 'users' && state.user.role === 'ADMIN') return await viewUsers();
    return await viewDashboard();
  } catch (e) {
    if (e.status === 401) { state.user = null; return viewAuth(); }
    render(shell(errorBox(e), ''));
  }
}

async function switchLanguage(lang) {
  // Keep unsaved form entries before the page is redrawn in the other language.
  if (state.user?.role === 'VENDOR' && $('#profile-form')) await saveProfile({ quiet: true });
  I18N.setLang(lang);
  state.meta = I18N.localizeMeta(state.rawMeta);
  if (state.user?.role === 'VENDOR' && state.app && location.hash.startsWith('#/application')) renderApplication();
  else route();
}

// ---------------------------------------------------------------- Global event delegation
document.addEventListener('click', async (ev) => {
  const row = ev.target.closest('tr[data-href]');
  if (row && !ev.target.closest('a,button')) { location.hash = row.dataset.href; return; }
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  if (a === 'auth-tab') viewAuth(el.dataset.mode);
  else if (a === 'lang') switchLanguage(I18N.lang === 'ar' ? 'en' : 'ar');
  else if (a === 'logout') { await api('POST', '/api/auth/logout'); state.user = null; state.app = null; go('#/'); }
  else if (a === 'step') {
    const to = Number(el.dataset.step);
    if (to < 0 || to >= SECTIONS.length) return;
    if (!(await saveProfile({ quiet: true }))) return;
    state.step = to;
    renderApplication();
  } else if (a === 'save') {
    if (await saveProfile()) renderApplication();
  } else if (a === 'add-ref') {
    const tbody = $('#refs');
    const i = tbody.rows.length ? Math.max(...$$('input[name$=".client"]', tbody).map((x) => Number(x.name.split('.')[2]))) + 1 : 0;
    tbody.insertAdjacentHTML('beforeend', refRow({}, i));
    labelTables(tbody.closest('.table-wrap'));
  } else if (a === 'del-ref') {
    el.closest('tr').remove();
    if (state.app?.profile?.experience) state.app.profile.experience.references = [];
  } else if (a === 'del-doc') {
    if (!confirm(t('Remove this document?'))) return;
    try { await api('DELETE', `/api/vendor/documents/${el.dataset.id}`); toast(t('Document removed')); viewApplication(); } catch (e) { toast(e.message, true); }
  } else if (a === 'submit') {
    if (!(await saveProfile({ quiet: true }))) return;
    if (state.app.issues.length) { renderApplication(); toast(t('Please complete the outstanding items first.'), true); return; }
    if (!confirm(t('Submit your application to PROMERGON? The form will be locked during review.'))) return;
    try {
      state.app = await api('POST', '/api/vendor/submit', { note: $('#submit-note')?.value || '' });
      toast(t('Application submitted'));
      state.step = 0;
      renderApplication();
    } catch (e) { toast(e.message, true); }
  } else if (a === 'detail-tab') {
    location.hash = `#/vendors/${el.dataset.id}` + (el.dataset.tab !== 'profile' ? `?tab=${el.dataset.tab}` : '');
  } else if (a === 'transition') {
    const note = $('#act-note').value.trim();
    if (el.dataset.note === '1' && !note) { $('#act-err').innerHTML = errorBox(new Error(t('Please enter a note / reason for this action.'))); $('#act-note').focus(); return; }
    const label = el.textContent.trim();
    if (!confirm(`${label}: ${state.app.vendor.company_name}?`)) return;
    try {
      await api('POST', `/api/staff/vendors/${state.app.vendor.id}/transition`, { to: el.dataset.to, note });
      toast(t('{action} — done', { action: label }));
      route();
    } catch (e) { $('#act-err').innerHTML = errorBox(e); }
  } else if (a === 'toggle-user') {
    try { await api('PATCH', `/api/staff/users/${el.dataset.id}`, { active: el.dataset.active === '1' }); viewUsers(); } catch (e) { toast(e.message, true); }
  }
});

document.addEventListener('submit', async (ev) => {
  const form = ev.target;
  if (form.id !== 'login-form' && form.id !== 'register-form') return;
  ev.preventDefault();
  const btn = $('button[type=submit]', form);
  btn.disabled = true;
  try {
    const data = Object.fromEntries(new FormData(form));
    await api('POST', form.id === 'login-form' ? '/api/auth/login' : '/api/auth/register', data);
    state.user = (await api('GET', '/api/auth/me')).user;
    state.step = 0;
    go(state.user.role === 'VENDOR' ? '#/application' : '#/dashboard');
  } catch (e) {
    $('#auth-err').innerHTML = errorBox(e);
    btn.disabled = false;
  }
});

document.addEventListener('input', (ev) => { if (ev.target.closest('#profile-form')) state.dirty = true; });
window.addEventListener('beforeunload', (ev) => { if (state.dirty) { ev.preventDefault(); ev.returnValue = ''; } });
window.addEventListener('hashchange', route);

(async function init() {
  I18N.setLang(I18N.lang);
  try {
    [state.rawMeta, { user: state.user }] = await Promise.all([api('GET', '/api/meta'), api('GET', '/api/auth/me')]);
  } catch {
    $('#app').innerHTML = `<div class="boot">${t('Unable to reach the server. Please refresh.')}</div>`;
    return;
  }
  state.meta = I18N.localizeMeta(state.rawMeta);
  route();
})();
