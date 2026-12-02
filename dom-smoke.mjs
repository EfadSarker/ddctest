// Runtime smoke test: loads the real editor/gallery/designs code in jsdom (canvas calls are stubbed)
// and clicks through the main features, failing on any thrown error.
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import fs from 'fs';

const errors = [];
const mkCtx = () => new Proxy({}, { get: (t, k) => {
  if (k in t) return t[k];
  if (k === 'measureText') return (s) => ({ width: String(s).length * 12 });
  if (k === 'createLinearGradient') return () => ({ addColorStop() {} });
  return () => {};
}, set: (t, k, v) => { t[k] = v; return true; } });
async function load(file, page) {
  const html = fs.readFileSync(file, 'utf8').replace(/<script[^>]*src[^>]*><\/script>/g, '');
  const dom = new JSDOM(html, { url: 'http://localhost/' + file, pretendToBeVisual: true });
  const w = dom.window;
  w.HTMLCanvasElement.prototype.getContext = function () { return (this._c ||= mkCtx()); };
  w.HTMLCanvasElement.prototype.toBlob = function (cb) { cb(new w.Blob(['x'], { type: 'image/png' })); };
  w.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/jpeg;base64,AAAA';
  w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  w.HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new w.Event('close')); };
  w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {};
  w.confirm = () => true; w.prompt = () => 'Test';
  w.addEventListener('error', (e) => errors.push(page + ': ' + e.message));
  for (const k of ['window', 'document', 'navigator', 'localStorage', 'HTMLElement', 'Image', 'Event', 'Blob', 'File', 'FileReader', 'location', 'requestAnimationFrame', 'cancelAnimationFrame', 'URLSearchParams', 'CSS']) {
    try { Object.defineProperty(globalThis, k, { value: w[k] ?? globalThis[k], configurable: true, writable: true }); } catch { /* */ }
  }
  globalThis.URL.createObjectURL = () => 'blob:x'; globalThis.URL.revokeObjectURL = () => {}; globalThis.window = w; globalThis.confirm = () => true; globalThis.prompt = () => 'Test'; globalThis.alert = () => {}; globalThis.document = w.document; globalThis.innerHeight = 800; globalThis.addEventListener = w.addEventListener.bind(w);
  globalThis.indexedDB = undefined; w.indexedDB = undefined;
  w.document.body.dataset.page = page;
  return w;
}
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const tick = (ms = 30) => new Promise((r) => setTimeout(r, ms));
try {
  // ---- editor
  let w = await load('editor.html', 'editor');
  const chromeMods = await vite.ssrLoadModule('/src/js/editor.js');
  await chromeMods.init(); await tick();
  const $ = (s) => w.document.querySelector(s), $$ = (s) => [...w.document.querySelectorAll(s)];
  const fire = (el, type = 'input') => el.dispatchEvent(new w.Event(type, { bubbles: true }));
  const click = (sel) => { const e = typeof sel === 'string' ? $(sel) : sel; if (!e) throw new Error('missing ' + sel); e.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };
  const tpls = $$('.tpl-b'); if (tpls.length < 26) throw new Error('templates in panel: ' + tpls.length);
  for (const b of tpls) { click(b); await tick(2); }
  const h = $('#headline'); h.value = 'পরীক্ষা, শিরোনাম'; fire(h);
  for (const el of $$('[data-k]')) {
    if (el.type === 'range') { el.value = el.max; fire(el); el.value = el.min; fire(el); }
    else if (el.tagName === 'SELECT') for (const o of el.options) { el.value = o.value; fire(el); }
    else if (el.type === 'checkbox') { el.checked = !el.checked; fire(el); }
  }
  for (const el of $$('[data-c]')) { el.value = '#123456'; fire(el); }
  for (const id of ['undo', 'redo', 'zin', 'zout', 'zfit', 'ba', 'sample', 'rand', 'save', 'saveCopy', 'help', 'pSave', 'pUpd', 'pRen', 'pDup', 'pDef', 'pExp', 'pBak', 'copyDesign', 'resetAll', 'clearFields']) { click('#' + id); await tick(5); }
  for (const b of $$('[data-reset]')) click(b);
  for (const b of $$('[data-cr]')) click(b);
  for (const b of $$('[data-mode]')) click(b);
  for (const b of $$('[data-cat]')) { click(b); await tick(2); }
  click('#dl'); await tick(50); click('#pv'); await tick(50);
  console.log('editor OK');
  // ---- gallery
  w = await load('templates.html', 'templates');
  const m = await vite.ssrLoadModule('/src/js/pages.js'); await m.gallery(); await tick();
  const g = w.document; const q = g.querySelector('#q'); q.value = 'navy'; q.dispatchEvent(new w.Event('input', { bubbles: true }));
  g.querySelector('[data-prev]')?.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  console.log('gallery OK, cards:', g.querySelectorAll('.tcard').length);
  w = await load('index.html', 'home'); await m.home(); await tick(); console.log('home OK');
} catch (e) { errors.push(e.stack || String(e)); }
await vite.close();
if (errors.length) { console.error('FAIL\n' + errors.join('\n')); process.exit(1); } else console.log('ALL PASSED');
