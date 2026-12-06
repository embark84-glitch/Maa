/* In-browser stand-in for the PROMERGON server, used only by the standalone demo build.
 * It answers the same /api/* routes as server/ with the same rules (catalog.js and profile.js
 * are bundled in unchanged), keeping data in memory and, when allowed, in localStorage.
 * Nothing is sent anywhere. Expects window.__prm = { catalog, profile, csv } set by the build. */
(function () {
  'use strict';
  const C = window.__prm.catalog;
  const P = window.__prm.profile;
  const KEY = 'promergon-demo-v1';
  const STAFF_PW = 'Promergon2026';
  const VENDOR_PW = 'Vendor2026pass';

  class HttpError extends Error {
    constructor(status, message, details) { super(message); this.status = status; this.details = details; }
  }
  const sqlNow = () => new Date().toISOString().replace('T', ' ').slice(0, 19);
  const ymd = (d) => d.toISOString().slice(0, 10);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  let db;
  const empty = () => ({ seq: {}, vendors: [], users: [], documents: [], reviews: [], audit: [], session: null });
  const id = (table) => (db.seq[table] = (db.seq[table] || 0) + 1);
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* private mode: memory only */ } }
  function load() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch { return null; } }

  // ------------------------------------------------------------ helpers (mirror server/services.js)
  const vendorRow = (vid) => {
    const v = db.vendors.find((x) => x.id === Number(vid));
    if (!v) throw new HttpError(404, 'Vendor not found.');
    return v;
  };
  const docsOf = (vid) => db.documents.filter((d) => d.vendor_id === vid)
    .sort((a, b) => a.doc_type.localeCompare(b.doc_type) || b.id - a.id);
  const profileOf = (v) => P.normalizeProfile(v.profile);
  const userById = (uid) => db.users.find((u) => u.id === uid);
  function audit(vendorId, userId, action, from = null, to = null, note = null) {
    db.audit.push({ id: id('audit'), vendor_id: vendorId, user_id: userId, action, from_status: from, to_status: to, note, created_at: sqlNow() });
  }
  function refresh(v) {
    const s = P.computeScore(v, profileOf(v), docsOf(v.id));
    v.auto_score = s.total; v.grade = s.grade; v.updated_at = sqlNow();
  }
  function detail(vid, internal) {
    const v = vendorRow(vid);
    const profile = profileOf(v);
    const documents = docsOf(v.id).map(({ stored, ...d }) => d);
    const history = db.audit.filter((a) => a.vendor_id === v.id).sort((a, b) => b.id - a.id).map((a) => {
      const u = userById(a.user_id);
      return { ...a, user_name: u?.name || null, user_role: u?.role || null };
    });
    const out = {
      vendor: { id: v.id, company_name: v.company_name, vendor_type: v.vendor_type, country: v.country, status: v.status,
        vendor_code: v.vendor_code, conditions: v.conditions, submitted_at: v.submitted_at, approved_at: v.approved_at,
        approval_expires_at: v.approval_expires_at, created_at: v.created_at, updated_at: v.updated_at },
      profile, documents, issues: P.validateForSubmission(v, profile, documents),
    };
    if (internal) {
      out.score = P.computeScore(v, profile, documents);
      out.history = history;
      out.reviews = db.reviews.filter((r) => r.vendor_id === v.id).sort((a, b) => b.id - a.id)
        .map((r) => ({ ...r, reviewer_name: userById(r.reviewer_id)?.name }));
      out.users = db.users.filter((u) => u.vendor_id === v.id).map(({ id: uid, name, email, active }) => ({ id: uid, name, email, active }));
    } else {
      out.history = history.filter((h) => h.to_status || h.action === 'SUBMITTED').map((h) => ({
        id: h.id, action: h.action, from_status: h.from_status, to_status: h.to_status, created_at: h.created_at,
        note: h.user_role === 'VENDOR' || ['CLARIFICATION_REQUIRED', 'REJECTED', 'CONDITIONALLY_APPROVED', 'SUSPENDED'].includes(h.to_status) ? h.note : null,
      }));
    }
    return out;
  }
  const publicUser = (u) => u && { id: u.id, email: u.email, name: u.name, role: u.role, discipline: u.discipline, vendor_id: u.vendor_id };

  // ------------------------------------------------------------ routes
  function handle(method, path, query, body, user) {
    const need = (ok, status = 403, msg = 'Insufficient permissions.') => { if (!ok) throw new HttpError(status, msg); };
    const isStaff = user && C.STAFF_ROLES.has(user.role);
    let m;

    if (method === 'GET' && path === '/api/meta') {
      return { vendorTypes: C.VENDOR_TYPES, sectors: C.SECTORS, categories: C.CATEGORIES, documentTypes: C.DOCUMENT_TYPES,
        statuses: C.STATUSES, roles: C.ROLES, disciplines: C.DISCIPLINES };
    }
    if (method === 'GET' && path === '/api/auth/me') return { user: publicUser(user) };
    if (method === 'POST' && path === '/api/auth/logout') { db.session = null; return { ok: true }; }
    if (method === 'POST' && path === '/api/auth/login') {
      const u = db.users.find((x) => x.email.toLowerCase() === String(body.email || '').trim().toLowerCase() && x.active);
      if (!u || u.password !== String(body.password || '')) throw new HttpError(401, 'Invalid email or password.');
      db.session = u.id; return { ok: true };
    }
    if (method === 'POST' && path === '/api/auth/register') {
      const { companyName, vendorType, country, name, email, password } = body;
      if (!companyName) throw new HttpError(400, 'Company name is required.');
      if (!C.VENDOR_TYPES[vendorType]) throw new HttpError(400, 'Select a vendor type.');
      if (!name) throw new HttpError(400, 'Your name is required.');
      if (!EMAIL_RE.test(email || '')) throw new HttpError(400, 'A valid email address is required.');
      if (typeof password !== 'string' || password.length < 10 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
        throw new HttpError(400, 'Password must be at least 10 characters, with letters and numbers.');
      if (db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) throw new HttpError(409, 'An account with this email already exists.');
      const v = { id: id('vendors'), company_name: companyName.trim(), vendor_type: vendorType, country: (country || '').trim() || null, status: 'DRAFT',
        vendor_code: null, conditions: null, submitted_at: null, approved_at: null, approval_expires_at: null, created_at: sqlNow(), updated_at: sqlNow(),
        profile: { company: { legalName: companyName.trim(), country: (country || '').trim() }, contacts: { primary: { name: name.trim(), email: email.trim() } } } };
      db.vendors.push(v);
      const u = { id: id('users'), email: email.trim(), password, name: name.trim(), role: 'VENDOR', discipline: null, vendor_id: v.id, active: 1, created_at: sqlNow() };
      db.users.push(u);
      audit(v.id, u.id, 'REGISTERED', null, 'DRAFT');
      refresh(v);
      db.session = u.id; return { ok: true };
    }
    if (method === 'POST' && path === '/api/auth/password') {
      need(user, 401, 'Please sign in.');
      if (user.password !== body.currentPassword) throw new HttpError(400, 'Current password is incorrect.');
      if (typeof body.newPassword !== 'string' || body.newPassword.length < 10) throw new HttpError(400, 'Password must be at least 10 characters.');
      user.password = body.newPassword; return { ok: true };
    }

    // ---------------- vendor portal
    if (path.startsWith('/api/vendor/')) {
      need(user?.role === 'VENDOR' && user.vendor_id, 403, 'Vendor account required.');
      const v = vendorRow(user.vendor_id);
      const editable = C.VENDOR_EDITABLE.has(v.status);
      if (method === 'GET' && path === '/api/vendor/application') return detail(v.id, false);
      if (method === 'PUT' && path === '/api/vendor/application') {
        if (!editable) throw new HttpError(409, 'Your application is locked while it is being processed.');
        const profile = P.normalizeProfile(body.profile);
        v.profile = profile;
        v.company_name = profile.company.legalName || v.company_name;
        v.country = profile.company.country || v.country;
        refresh(v);
        return detail(v.id, false);
      }
      if (method === 'POST' && path === '/api/vendor/documents') {
        if (!editable && !['APPROVED', 'CONDITIONALLY_APPROVED', 'SUSPENDED'].includes(v.status)) throw new HttpError(409, 'Documents cannot be uploaded at this stage.');
        const f = body.file;
        if (!f || !f.name) throw new HttpError(400, 'No file uploaded.');
        const t = C.DOCUMENT_TYPES[body.doc_type];
        if (!t) throw new HttpError(400, 'Unknown document type.');
        if (!/\.(pdf|jpe?g|png|docx?|xlsx?|zip)$/i.test(f.name)) throw new HttpError(400, 'File type not allowed. Allowed: .pdf, .jpg, .jpeg, .png, .doc, .docx, .xls, .xlsx, .zip');
        if (f.size > 15 * 1024 * 1024) throw new HttpError(400, 'File is too large (max 15 MB).');
        if (t.expires && !body.expiry_date) throw new HttpError(400, 'This document type requires an expiry date.');
        if (body.issue_date && body.expiry_date && body.expiry_date < body.issue_date) throw new HttpError(400, 'Expiry date cannot be before the issue date.');
        const d = { id: id('documents'), vendor_id: v.id, doc_type: body.doc_type, filename: f.name, mime: f.type, size: f.size,
          issue_date: body.issue_date || null, expiry_date: body.expiry_date || null, uploaded_at: sqlNow() };
        db.documents.push(d);
        audit(v.id, user.id, 'DOCUMENT_UPLOADED', null, null, `${t.name}: ${f.name}`);
        refresh(v);
        return { id: d.id, __status: 201 };
      }
      if (method === 'DELETE' && (m = path.match(/^\/api\/vendor\/documents\/(\d+)$/))) {
        if (!editable) throw new HttpError(409, 'Documents cannot be removed at this stage.');
        const i = db.documents.findIndex((d) => d.id === Number(m[1]) && d.vendor_id === v.id);
        if (i < 0) throw new HttpError(404, 'Document not found.');
        const [d] = db.documents.splice(i, 1);
        audit(v.id, user.id, 'DOCUMENT_DELETED', null, null, d.filename);
        refresh(v);
        return { __status: 204 };
      }
      if (method === 'POST' && path === '/api/vendor/submit') {
        if (!editable) throw new HttpError(409, 'Application has already been submitted.');
        const issues = P.validateForSubmission(v, profileOf(v), docsOf(v.id));
        if (issues.length) throw new HttpError(422, 'Application is incomplete.', issues);
        const from = v.status;
        v.status = 'SUBMITTED'; v.submitted_at = sqlNow();
        audit(v.id, user.id, 'SUBMITTED', from, 'SUBMITTED', body.note ? String(body.note).slice(0, 2000) : null);
        refresh(v);
        return detail(v.id, false);
      }
    }

    if (method === 'GET' && (m = path.match(/^\/api\/documents\/(\d+)\/download$/))) {
      throw new HttpError(400, 'Downloading files is switched off in this demo.');
    }

    // ---------------- staff back-office
    if (path.startsWith('/api/staff/')) {
      need(isStaff, 403, 'Staff access required.');
      if (method === 'GET' && path === '/api/staff/dashboard') {
        const byStatus = Object.fromEntries(Object.keys(C.STATUSES).map((s) => [s, 0]));
        for (const v of db.vendors) byStatus[v.status]++;
        const approved = db.vendors.filter((v) => ['APPROVED', 'CONDITIONALLY_APPROVED'].includes(v.status));
        const t = ymd(new Date());
        const in60 = ymd(new Date(Date.now() + 60 * 864e5));
        const in90 = ymd(new Date(Date.now() + 90 * 864e5));
        const expiringDocs = db.documents.filter((d) => d.expiry_date && d.expiry_date <= in60 && approved.some((v) => v.id === d.vendor_id))
          .sort((a, b) => a.expiry_date.localeCompare(b.expiry_date))
          .map((d) => { const v = vendorRow(d.vendor_id); return { id: d.id, doc_type: d.doc_type, filename: d.filename, expiry_date: d.expiry_date, vendor_id: v.id, company_name: v.company_name, vendor_code: v.vendor_code, expired: d.expiry_date < t }; });
        const requalDue = approved.filter((v) => v.approval_expires_at && v.approval_expires_at <= in90)
          .map(({ id: vid, company_name, vendor_code, approval_expires_at }) => ({ id: vid, company_name, vendor_code, approval_expires_at }));
        const queue = db.vendors.filter((v) => ['SUBMITTED', 'UNDER_REVIEW'].includes(v.status))
          .sort((a, b) => String(a.submitted_at).localeCompare(String(b.submitted_at)));
        const recent = db.audit.filter((a) => a.vendor_id && ['REGISTERED', 'SUBMITTED', 'STATUS_CHANGED', 'EVALUATION_RECORDED'].includes(a.action))
          .sort((a, b) => b.id - a.id).slice(0, 12)
          .map((a) => ({ action: a.action, from_status: a.from_status, to_status: a.to_status, created_at: a.created_at, vendor_id: a.vendor_id,
            company_name: vendorRow(a.vendor_id).company_name, user_name: userById(a.user_id)?.name }));
        return { byStatus, byType: [], expiringDocs, requalDue, queue, recent };
      }
      if (method === 'GET' && path === '/api/staff/vendors') {
        const q = (query.q || '').toLowerCase();
        return db.vendors.filter((v) => {
          const p = profileOf(v);
          if (query.status && v.status !== query.status) return false;
          if (query.type && v.vendor_type !== query.type) return false;
          if (query.category && !p.categories.includes(query.category)) return false;
          if (query.sector && !p.sectors.includes(query.sector)) return false;
          if (q && ![v.company_name, v.vendor_code, v.country].some((x) => String(x || '').toLowerCase().includes(q))) return false;
          return true;
        }).sort((a, b) => b.updated_at.localeCompare(a.updated_at) || b.id - a.id)
          .map((v) => ({ id: v.id, company_name: v.company_name, vendor_type: v.vendor_type, country: v.country, status: v.status,
            vendor_code: v.vendor_code, auto_score: v.auto_score, grade: v.grade, submitted_at: v.submitted_at,
            approval_expires_at: v.approval_expires_at, updated_at: v.updated_at, categories: profileOf(v).categories }));
      }
      if (method === 'GET' && (m = path.match(/^\/api\/staff\/vendors\/(\d+)$/))) {
        const d = detail(Number(m[1]), true);
        const tr = C.STAFF_TRANSITIONS[d.vendor.status] || {};
        d.allowedTransitions = Object.entries(tr).filter(([, roles]) => roles.includes(user.role)).map(([to]) => to);
        return d;
      }
      if (method === 'POST' && (m = path.match(/^\/api\/staff\/vendors\/(\d+)\/transition$/))) {
        const v = vendorRow(m[1]);
        const to = body.to;
        const note = String(body.note || '').trim();
        const roles = C.STAFF_TRANSITIONS[v.status]?.[to];
        if (!roles) throw new HttpError(409, `Cannot move from ${C.STATUSES[v.status]} to ${C.STATUSES[to] || to}.`);
        need(roles.includes(user.role), 403, 'Your role cannot perform this action.');
        if (['CLARIFICATION_REQUIRED', 'REJECTED', 'SUSPENDED', 'CONDITIONALLY_APPROVED'].includes(to) && !note)
          throw new HttpError(400, 'A note / reason is required for this action.');
        const from = v.status;
        if (to === 'APPROVED' || to === 'CONDITIONALLY_APPROVED') {
          const wasApproved = from === 'APPROVED' || from === 'CONDITIONALLY_APPROVED';
          v.vendor_code ||= `PRM-${C.VENDOR_CODE_PREFIX[v.vendor_type] || 'VEN'}-${String(v.id).padStart(5, '0')}`;
          v.conditions = to === 'CONDITIONALLY_APPROVED' ? note : null;
          if (!wasApproved) v.approved_at = new Date().toISOString();
          if (!((wasApproved || from === 'SUSPENDED') && v.approval_expires_at)) {
            const e = new Date(); e.setUTCFullYear(e.getUTCFullYear() + C.APPROVAL_VALIDITY_YEARS); v.approval_expires_at = ymd(e);
          }
        }
        v.status = to; v.updated_at = sqlNow();
        audit(v.id, user.id, 'STATUS_CHANGED', from, to, note || null);
        return detail(v.id, true);
      }
      if (method === 'POST' && (m = path.match(/^\/api\/staff\/vendors\/(\d+)\/reviews$/))) {
        const v = vendorRow(m[1]);
        if (!['SUBMITTED', 'UNDER_REVIEW', 'CONDITIONALLY_APPROVED'].includes(v.status)) throw new HttpError(409, 'Evaluations can only be recorded while the application is under review.');
        const { discipline, recommendation } = body;
        const score = Number(body.score);
        const comments = String(body.comments || '').trim();
        if (!C.DISCIPLINES[discipline]) throw new HttpError(400, 'Select a valid discipline.');
        if (user.role === 'EVALUATOR' && user.discipline && user.discipline !== discipline)
          throw new HttpError(403, `You may only evaluate the ${C.DISCIPLINES[user.discipline]} discipline.`);
        if (!Number.isInteger(score) || score < 0 || score > 100) throw new HttpError(400, 'Score must be a whole number from 0 to 100.');
        if (!['APPROVE', 'APPROVE_WITH_CONDITIONS', 'REJECT', 'CLARIFY'].includes(recommendation)) throw new HttpError(400, 'Select a valid recommendation.');
        if (recommendation !== 'APPROVE' && !comments) throw new HttpError(400, 'Comments are required unless recommending approval.');
        db.reviews.push({ id: id('reviews'), vendor_id: v.id, reviewer_id: user.id, discipline, score, recommendation, comments: comments || null, created_at: sqlNow() });
        audit(v.id, user.id, 'EVALUATION_RECORDED', null, null, `${C.DISCIPLINES[discipline]}: ${score}/100 – ${recommendation}`);
        return { ...detail(v.id, true), __status: 201 };
      }
      if (method === 'GET' && path === '/api/staff/avl') {
        return db.vendors.filter((v) => ['APPROVED', 'CONDITIONALLY_APPROVED'].includes(v.status))
          .sort((a, b) => a.vendor_code.localeCompare(b.vendor_code))
          .map((v) => { const p = profileOf(v); return { id: v.id, vendor_code: v.vendor_code, company_name: v.company_name, vendor_type: v.vendor_type,
            country: v.country, status: v.status, grade: v.grade, auto_score: v.auto_score, approved_at: v.approved_at,
            approval_expires_at: v.approval_expires_at, conditions: v.conditions, categories: p.categories, sectors: p.sectors, contact: p.contacts.primary }; });
      }
      if (path.startsWith('/api/staff/users')) {
        need(user.role === 'ADMIN');
        if (method === 'GET') {
          return db.users.slice().sort((a, b) => (a.role === 'VENDOR') - (b.role === 'VENDOR') || a.name.localeCompare(b.name))
            .map((u) => ({ id: u.id, email: u.email, name: u.name, role: u.role, discipline: u.discipline, active: u.active, created_at: u.created_at,
              company_name: u.vendor_id ? vendorRow(u.vendor_id).company_name : null }));
        }
        if (method === 'POST') {
          const { email, name, role, discipline, password } = body;
          if (!EMAIL_RE.test(email || '')) throw new HttpError(400, 'Valid email required.');
          if (!name) throw new HttpError(400, 'Name required.');
          if (!C.STAFF_ROLES.has(role)) throw new HttpError(400, 'Select a staff role.');
          if (role === 'EVALUATOR' && !C.DISCIPLINES[discipline]) throw new HttpError(400, 'Evaluators need a discipline.');
          if (typeof password !== 'string' || password.length < 10) throw new HttpError(400, 'Password must be at least 10 characters.');
          if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) throw new HttpError(409, 'Email already in use.');
          const u = { id: id('users'), email, password, name, role, discipline: role === 'EVALUATOR' ? discipline : null, vendor_id: null, active: 1, created_at: sqlNow() };
          db.users.push(u);
          return { id: u.id, __status: 201 };
        }
        if (method === 'PATCH' && (m = path.match(/^\/api\/staff\/users\/(\d+)$/))) {
          const u = userById(Number(m[1]));
          if (!u) throw new HttpError(404, 'User not found.');
          if (u.id === user.id) throw new HttpError(400, 'You cannot change your own account here.');
          u.active = body.active ? 1 : 0;
          return { ok: true };
        }
      }
    }
    throw new HttpError(404, 'Not found.');
  }

  // ------------------------------------------------------------ demo data (same set as scripts/seed-demo.js)
  function seed() {
    db = empty();
    const add = (name, email, role, discipline = null) => {
      const u = { id: id('users'), email, password: role === 'VENDOR' ? VENDOR_PW : STAFF_PW, name, role, discipline, vendor_id: null, active: 1, created_at: sqlNow() };
      db.users.push(u); return u;
    };
    const admin = add('System Administrator', 'admin@promergon.com', 'ADMIN');
    const officer = add('Sara Al-Mansour', 'procurement@promergon.com', 'PROCUREMENT_OFFICER');
    const mgr = add('Omar Khalid', 'manager@promergon.com', 'PROCUREMENT_MANAGER');
    const hse = add('Priya Nair', 'hse@promergon.com', 'EVALUATOR', 'HSE');
    add('James Carter', 'qaqc@promergon.com', 'EVALUATOR', 'QA_QC');
    add('Lina Haddad', 'technical@promergon.com', 'EVALUATOR', 'TECHNICAL');
    void admin;

    const y = new Date().getFullYear();
    const MANDATORY = {
      SUPPLIER: ['CR', 'TAX', 'PROFILE', 'FIN', 'BANK', 'MAF', 'CATALOGUE', 'CODE_OF_CONDUCT'],
      MANUFACTURER: ['CR', 'TAX', 'PROFILE', 'FIN', 'BANK', 'ISO9001', 'QA_MANUAL', 'CATALOGUE', 'CODE_OF_CONDUCT', 'PRODUCT_CERT'],
      SUBCONTRACTOR: ['CR', 'TAX', 'PROFILE', 'FIN', 'BANK', 'ORG', 'ISO9001', 'HSE_MANUAL', 'QA_MANUAL', 'HSE_STATS', 'INSURANCE', 'REFERENCES', 'CODE_OF_CONDUCT', 'ISO45001'],
      SERVICE_PROVIDER: ['CR', 'TAX', 'PROFILE', 'FIN', 'BANK', 'ORG', 'REFERENCES', 'CODE_OF_CONDUCT', 'ISO9001'],
    };
    const V = [
      ['Gulf Piping & Fabrication LLC', 'SUBCONTRACTOR', 'Saudi Arabia', 'Jubail', 'bids@gulfpiping.example', ['OG_DOWNSTREAM', 'OG_MIDSTREAM'], ['W-PIPE', 'W-WELD', 'W-MECH'], 42e6, 0.32, true, 19, 2004,
        [['Saudi Aramco', 'Ras Tanura refinery revamp', 'OG_DOWNSTREAM'], ['SABIC', 'Ethylene cracker piping', 'OG_DOWNSTREAM'], ['ADNOC Gas', 'Gas compression station', 'OG_MIDSTREAM']], ['SUBMIT', 'UNDER_REVIEW', 'APPROVED']],
      ['Voltline Power Systems', 'MANUFACTURER', 'United Arab Emirates', 'Abu Dhabi', 'sales@voltline.example', ['PWR_TND', 'PWR_GENERATION'], ['S-ELEQ', 'S-CABL'], 85e6, 0.2, true, 25, 1998,
        [['DEWA', '400/132 kV GIS substation', 'PWR_TND'], ['TAQA', 'CCGT switchgear package', 'PWR_GENERATION']], ['SUBMIT', 'UNDER_REVIEW', 'CONDITIONALLY_APPROVED']],
      ['Delta Valves Trading', 'SUPPLIER', 'Oman', 'Muscat', 'info@deltavalves.example', ['OG_UPSTREAM'], ['S-VALV', 'S-PIPE'], 6e6, null, false, 8, 2015,
        [['PDO', 'Wellhead valves supply', 'OG_UPSTREAM']], ['SUBMIT', 'UNDER_REVIEW']],
      ['SunGrid Renewables EPC', 'SUBCONTRACTOR', 'Egypt', 'Cairo', 'tenders@sungrid.example', ['PWR_RENEWABLES'], ['W-ELEC', 'W-CIVL', 'S-RENW'], 14e6, 1.4, true, 6, 2017,
        [['ACWA Power', '200 MWp PV plant BOS', 'PWR_RENEWABLES']], ['SUBMIT', 'CLARIFICATION_REQUIRED']],
      ['Apex Inspection Services', 'SERVICE_PROVIDER', 'India', 'Mumbai', 'ops@apexinspect.example', ['OG_DOWNSTREAM', 'PWR_GENERATION'], ['V-INSP'], 3e6, 0.6, true, 12, 2010,
        [['Reliance', 'Third-party inspection', 'OG_DOWNSTREAM']], ['SUBMIT']],
      ['Northwind Scaffolding Co', 'SUBCONTRACTOR', 'Qatar', 'Doha', 'admin@northwind.example', ['OG_UPSTREAM'], ['W-SCAF'], 1.2e6, 2.8, false, 3, 2021, [], []],
    ];
    V.forEach(([co, type, country, city, email, sectors, cats, turnover, trir, iso, years, est, refs, flow], n) => {
      db.session = null;
      handle('POST', '/api/auth/register', {}, { companyName: co, vendorType: type, country, name: 'Demo Contact', email, password: VENDOR_PW }, null);
      const vu = userById(db.session);
      handle('PUT', '/api/vendor/application', {}, { profile: {
        company: { legalName: co, registrationNumber: `CR-${4012270 + n * 731}`, taxNumber: `TRN-${300114502 + n * 9917}`, yearEstablished: est,
          country, city, address: `Industrial Area, ${city}`, ownership: 'LOCAL', employees: Math.round(turnover / 1e5) },
        contacts: { primary: { name: 'Demo Contact', title: 'Business Development Manager', email, phone: '+971 4 555 0100' } },
        sectors, categories: cats, scopeDescription: `${co} – sample demo vendor.`,
        financial: { currency: 'USD', turnover: [0, 1, 2].map((i) => ({ year: y - 1 - i, amount: Math.round(turnover * (1 - i * 0.08)) })), bankName: 'Emirates NBD', iban: 'AE070331234567890123456' },
        hse: { iso45001: iso, iso14001: iso, hsePolicy: true, trir, ltifr: trir === null ? null : trir / 2, fatalities3y: trir === null ? null : 0, manhours3y: turnover / 10 },
        quality: { iso9001: iso, qaManual: iso, certifications: type === 'MANUFACTURER' ? 'IEC 62271 type tests, KEMA certified' : '' },
        experience: { yearsOilGas: sectors.some((s) => s.startsWith('OG')) ? years : 0, yearsPower: sectors.some((s) => s.startsWith('PWR')) ? years : 0,
          references: refs.map(([client, project, sector], i) => ({ client, project, sector, scope: 'Supply / execution', value: 2e6 * (i + 1), year: y - 1 - i })) },
        capacity: { manpowerSkilled: 120, manpowerUnskilled: 80 },
        declarations: { antiBribery: true, sanctions: true, accuracy: true, signatoryName: 'Demo Contact', signatoryTitle: 'Managing Director' },
      } }, vu);
      if (!flow.length) return;
      for (const t of MANDATORY[type]) {
        const exp = C.DOCUMENT_TYPES[t].expires
          ? (t === 'INSURANCE' && flow.includes('APPROVED') ? ymd(new Date(Date.now() + 30 * 864e5)) : `${y + 2}-06-30`) : '';
        handle('POST', '/api/vendor/documents', {}, { doc_type: t, expiry_date: exp, file: { name: `${t.toLowerCase()}.pdf`, size: 184320 + t.length * 2048, type: 'application/pdf' } }, vu);
      }
      const vid = vu.vendor_id;
      handle('POST', '/api/vendor/submit', {}, { note: 'Submitted for prequalification.' }, vu);
      for (const to of flow.slice(1)) {
        if (to.includes('APPROVED'))
          handle('POST', `/api/staff/vendors/${vid}/reviews`, {}, { discipline: 'HSE', score: 85, recommendation: 'APPROVE', comments: 'HSE statistics verified.' }, hse);
        const note = { CLARIFICATION_REQUIRED: 'Please upload the signed HSE statistics for the last 3 years and confirm TRIR calculation basis.',
          CONDITIONALLY_APPROVED: 'Approved for S-ELEQ only. Submit updated KEMA type-test certificates within 90 days.' }[to] || '';
        handle('POST', `/api/staff/vendors/${vid}/transition`, {}, { to, note }, to.includes('APPROVED') ? mgr : officer);
      }
    });
    db.session = null;
    save();
  }

  db = load();
  if (!db || !Array.isArray(db.vendors) || typeof db.seq !== 'object') seed();

  // ------------------------------------------------------------ fetch shim
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, opts = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    if (!url.pathname.startsWith('/api/')) return realFetch(input, opts);
    let body = {};
    if (opts.body instanceof FormData) {
      for (const [k, v] of opts.body.entries()) body[k] = v instanceof File ? (v.name ? { name: v.name, size: v.size, type: v.type } : null) : v;
    } else if (typeof opts.body === 'string') {
      try { body = JSON.parse(opts.body); } catch { return new Response(JSON.stringify({ error: 'Malformed JSON.' }), { status: 400 }); }
    }
    const user = db.session ? userById(db.session) : null;
    let status = 200;
    let data;
    try {
      data = handle((opts.method || 'GET').toUpperCase(), url.pathname, Object.fromEntries(url.searchParams), body || {}, user && user.active ? user : null);
      if (data && data.__status) { status = data.__status; delete data.__status; }
      save();
    } catch (e) {
      if (!(e instanceof HttpError)) { console.error(e); status = 500; data = { error: 'Internal error in demo.' }; }
      else { status = e.status; data = { error: e.message, details: e.details }; }
    }
    return status === 204 ? new Response(null, { status }) : new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
  };

  window.__prmDemo = {
    users: () => db.users.filter((u) => u.active),
    signInAs(uid) { db.session = uid; save(); },
    reset() { seed(); },
  };
})();
