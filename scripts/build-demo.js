'use strict';
// Builds a single self-contained HTML file of the app that runs entirely in the browser
// (no server, sample data included), for previews and stakeholder demos.
// Usage: node scripts/build-demo.js [output.html] [--trial-until=2027-01-03T20:00:00Z]
//   (default output: dist/promergon-demo.html)
// --trial-until makes a time-limited trial copy: the bar shows the end date, and after it
// the page shows only a "trial ended" notice. The check runs in the viewer's browser, so it
// stops normal use but is not a security control; also withdraw the shared link afterwards.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const args = process.argv.slice(2);
const trialArg = args.find((a) => a.startsWith('--trial-until='));
const trialUntil = trialArg ? new Date(trialArg.split('=')[1]) : null;
if (trialUntil && isNaN(trialUntil)) throw new Error('--trial-until must be an ISO date/time, e.g. 2027-01-03T20:00:00Z');
const out = path.resolve(args.find((a) => !a.startsWith('--')) || path.join(root, 'dist', 'promergon-demo.html'));

// Bundle the shared business rules as tiny CommonJS modules.
const modules = { catalog: 'server/lib/catalog.js', profile: 'server/lib/profile.js', csv: 'server/lib/csv.js' };
const bundle = `(function () {
  const defs = {${Object.entries(modules).map(([k, p]) => `\n    ${JSON.stringify(k)}: function (module, exports, require) {\n${read(p)}\n    }`).join(',')}
  };
  const cache = {};
  function req(name) {
    const key = name.replace(/^\\.\\//, '').replace(/\\.js$/, '');
    if (!cache[key]) { const module = { exports: {} }; cache[key] = module; defs[key](module, module.exports, req); }
    return cache[key].exports;
  }
  window.__prm = { catalog: req('catalog'), profile: req('profile'), csv: req('csv') };
})();`;

// Theme: honour an explicit data-theme on <html> as well as the OS setting.
let css = read('public/styles.css');
const darkVars = css.match(/@media \(prefers-color-scheme: dark\) \{\n  :root \{([\s\S]*?)\n  \}\n\}/);
if (!darkVars) throw new Error('dark theme block not found in styles.css');
css = css
  .replace('@media (prefers-color-scheme: dark) {\n  :root {', '@media (prefers-color-scheme: dark) {\n  :root:not([data-theme="light"]) {')
  .replace('@media (prefers-color-scheme: dark) { .btn-primary {', '@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .btn-primary {');
css += `\n:root[data-theme="dark"] {${darkVars[1]}\n}\n:root[data-theme="dark"] .btn-primary { background: #2563a3; border-color: #2563a3; }\n`;

const favicon = `data:image/svg+xml;base64,${Buffer.from(read('public/favicon.svg')).toString('base64')}`;
const appJs = read('public/app.js').replace(/src="favicon\.svg"/g, `src="${favicon}"`);

const demoCss = `
#demo-bar { background: #f59e0b; color: #2b1c00; font-size: .85rem; display: flex; flex-wrap: wrap; align-items: center; gap: .5rem 1rem;
  padding: .45rem max(1.25rem, env(safe-area-inset-right, 0px)) .45rem max(1.25rem, env(safe-area-inset-left, 0px)); }
#demo-bar strong { font-weight: 700; }
#demo-bar .grow { flex: 1; min-width: 12rem; }
#demo-bar label { display: flex; align-items: center; gap: .4rem; margin: 0; font-weight: 600; font-size: .85rem; }
#demo-bar select { width: auto; max-width: 70vw; padding: .3rem .5rem; font-size: 16px; background: #fff7e6; color: #2b1c00; border-color: #c27c00; }
#demo-bar button { background: transparent; border-color: #8a5a00; color: #2b1c00; padding: .3rem .7rem; font-size: .85rem; min-height: 36px; }
`;

const demoBar = `<div id="demo-bar" role="region" aria-label="Demo controls">
  <span class="grow"><strong id="demo-t1">Demo version.</strong> <span id="demo-t2">Runs in your browser with sample data; nothing is sent anywhere.</span></span>
  <label for="demo-user"><span id="demo-t3">View as</span> <select id="demo-user"></select></label>
  <button type="button" id="demo-reset">Reset sample data</button>
</div>`;

const demoUi = `(function () {
  const sel = document.getElementById('demo-user');
  const roleName = (u) => u.role === 'VENDOR' ? t('Vendor') : ((state.meta && state.meta.roles && state.meta.roles[u.role]) || u.role);
  function labels() {
    document.getElementById('demo-bar').setAttribute('aria-label', t('Demo version.'));
    document.getElementById('demo-t1').textContent = window.__prmTrialUntil
      ? t('Trial version, available until {date}.', { date: new Date(window.__prmTrialUntil).toLocaleString(I18N.locale(), { dateStyle: 'long', timeStyle: 'short' }) })
      : t('Demo version.');
    document.getElementById('demo-t2').textContent = t('Runs in your browser with sample data; nothing is sent anywhere.');
    document.getElementById('demo-t3').textContent = t('View as');
    document.getElementById('demo-reset').textContent = t('Reset sample data');
  }
  async function fill() {
    const me = (await api('GET', '/api/auth/me')).user;
    const users = window.__prmDemo.users();
    const opt = (u) => '<option value="' + u.id + '">' + esc(roleName(u) + ' – ' + (u.role === 'VENDOR' ? u.email.split('@')[1].split('.')[0] : u.name)) + '</option>';
    sel.innerHTML = '<option value="">' + esc(t('— signed out —')) + '</option><optgroup label="' + esc(t('PROMERGON staff')) + '">' + users.filter((u) => u.role !== 'VENDOR').map(opt).join('') +
      '</optgroup><optgroup label="' + esc(t('Vendors')) + '">' + users.filter((u) => u.role === 'VENDOR').map(opt).join('') + '</optgroup>';
    sel.value = me ? String(me.id) : '';
  }
  async function switchTo(uid) {
    window.__prmDemo.signInAs(uid ? Number(uid) : null);
    state.user = (await api('GET', '/api/auth/me')).user;
    state.app = null; state.step = 0; state.dirty = false;
    go(!state.user ? '#/' : state.user.role === 'VENDOR' ? '#/application' : '#/dashboard');
  }
  sel.addEventListener('change', () => switchTo(sel.value));
  document.getElementById('demo-reset').addEventListener('click', async () => {
    window.__prmDemo.reset();
    await fill();
    switchTo(null);
    toast(t('Sample data restored'));
  });
  window.addEventListener('hashchange', fill);
  document.addEventListener('submit', () => setTimeout(fill, 300));
  // Confirmation dialogs and file downloads are not available inside the demo frame.
  window.confirm = () => true;
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[href^="/api/"]');
    if (!a) return;
    ev.preventDefault();
    toast(a.href.includes('.csv') ? t('CSV export works in the installed app; it is switched off in this demo.') : t('File downloads work in the installed app; they are switched off in this demo.'));
  }, true);
  window.addEventListener('langchange', () => setTimeout(() => { labels(); fill(); }, 0));
  labels();
  fill();
})();`;

const esc = (s) => s.replace(/<\/script/gi, '<\\/script');
const appScripts = [bundle, read('scripts/demo/demo-api.js'), read('public/i18n.js'), appJs, demoUi];
const ended = `<div style="padding:15vh 16px"><div class="card" style="max-width:34rem;margin:0 auto;padding:2rem;text-align:center">
  <h1>The trial period has ended</h1><p>Thank you for trying the PROMERGON vendor registration portal. Please contact us to continue.</p>
  <h1 lang="ar" dir="rtl">انتهت الفترة التجريبية</h1><p lang="ar" dir="rtl">شكرًا لتجربتكم بوابة تسجيل الموردين لدى PROMERGON. يُرجى التواصل معنا للمتابعة.</p>
</div></div>`;
const scriptsHtml = trialUntil
  ? appScripts.map((c) => `<script type="text/plain" class="prm-app">\n${esc(c)}\n</script>`).join('\n') + `
<script>
(function () {
  window.__prmTrialUntil = ${JSON.stringify(trialUntil.toISOString())};
  if (Date.now() > Date.parse(window.__prmTrialUntil)) {
    document.getElementById('demo-bar').remove();
    document.getElementById('app').innerHTML = ${JSON.stringify(ended)};
    document.title = 'PROMERGON – trial ended';
    return;
  }
  for (const s of document.querySelectorAll('script.prm-app')) {
    const el = document.createElement('script');
    el.textContent = s.textContent;
    document.body.appendChild(el);
  }
})();
</script>`
  : appScripts.map((c) => `<script>\n${esc(c)}\n</script>`).join('\n');
const html = `<!DOCTYPE html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PROMERGON Vendor Registration</title>
<meta name="claude:search" content="A working demo of a supplier and subcontractor registration and prequalification portal for oil, gas and power projects. Vendors fill in a company application and upload documents; procurement staff review, score and approve them. Available in English and Arabic, with sample data.">
<meta name="description" content="Demo of the PROMERGON supplier and subcontractor registration and prequalification portal.">
<style>
${css}
${demoCss}
</style>
${demoBar}
<div id="app" aria-live="polite"><div class="boot">Loading…</div></div>
<div id="toast" role="status" aria-live="polite"></div>
${scriptsHtml}
`;

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`Demo written to ${out} (${(html.length / 1024).toFixed(0)} KB)`);
