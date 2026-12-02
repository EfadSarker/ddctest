import '../css/editor.css';
import { DEFAULT, sanitizeState, FONTS, CATEGORIES, SAMPLES, uid } from './customization.js';
import { TEMPLATES, CATS, getTpl, renderCard, palette } from './templates.js';
import { loadAllFonts, ensureFonts, renderToCanvas, toBlob, download, fileName, copyImage, canShareFiles, shareImage, blobToImg, blobToDataURL, dataURLToBlob, prepImage } from './export.js';
import { sizeOptions, getSize } from './social-export.js';
import { putDesign, getDesign, ls, clearAllData } from './storage.js';
import * as BP from './brand-presets.js';
import { $, $$, toast, dialog, el } from './ui.js';
import { icons } from './app.js';

let s = sanitizeState({}), A = { photo: null, logo: null }, B = { photo: null, logo: null };
let currentId = null, createdAt = null, before = false, view = 1, tplCat = 'all', busy = false;
const hist = []; let hi = -1, timers = {};
const favs = ls.get('favs', []);

const rng = (k, l, min, max, step = 1) => `<label class="f"><span>${l} <b data-v="${k}"></b></span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}"></label>`;
const txt = (k, l, ph = '') => `<label class="f"><span>${l}</span><input type="text" data-k="${k}" placeholder="${ph}" maxlength="200" autocomplete="off"></label>`;
const sel = (k, l, o) => `<label class="f"><span>${l}</span><select data-k="${k}">${o.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`;
const chk = (k, l) => `<label class="chk"><input type="checkbox" data-k="${k}"><span>${l}</span></label>`;
const clr = (k, l) => `<div class="cc"><label><span>${l}</span><input type="color" data-c="${k}"></label><button type="button" class="ico" data-cr="${k}" title="টেমপ্লেটের রঙে ফিরুন" aria-label="${l} রিসেট">↺</button></div>`;

const LEFT = `
<div class="seg" role="group" aria-label="মোড"><button data-mode="quick">কুইক মোড</button><button data-mode="adv">অ্যাডভান্সড মোড</button></div>
<section class="sec"><h3>১. ছবি</h3>
  <div class="drop" id="drop" tabindex="0" role="button" aria-label="ছবি আপলোড"><i data-lucide="upload"></i><b>ছবি আপলোড করুন</b><small>ড্র্যাগ করে ছাড়ুন বা ট্যাপ করুন · JPG, PNG, WebP</small></div>
  <input type="file" id="photoIn" accept="image/jpeg,image/png,image/webp" hidden>
  <div class="row2" id="photoBtns" hidden><button class="btn sm" id="photoRep">ছবি বদলান</button><button class="btn sm danger" id="photoDel">সরান</button></div>
  <p class="hint">প্রিভিউতে ছবি টেনে সরানো ও স্ক্রল করে জুম করা যায়।</p></section>
<section class="sec"><h3>২. হেডলাইন</h3>
  <textarea id="headline" data-k="headline" rows="4" maxlength="2000" placeholder="এখানে নিউজের শিরোনাম লিখুন…" aria-label="হেডলাইন"></textarea>
  <div class="meta"><span id="count">০</span><span id="fit" class="fit"></span></div>
  <div class="row2">${chk('auto', 'অটো ফিট')}<button class="btn sm" id="sample">নমুনা শিরোনাম</button></div>
  <div class="adv">${rng('fontSize', 'ম্যানুয়াল ফন্ট সাইজ', 20, 200)}${rng('maxLines', 'সর্বোচ্চ লাইন', 1, 10)}</div></section>
<section class="sec"><h3>৩. ব্র্যান্ড</h3>
  <label class="f"><span>ব্র্যান্ড প্রিসেট</span><select id="presetSel"></select></label>
  ${txt('portal', 'নিউজ পোর্টালের নাম', 'যেমন: আপনার নিউজ')}${txt('url', 'ওয়েবসাইট', 'www.example.com')}
  <div class="row2"><button class="btn sm" id="logoBtn">লোগো আপলোড</button><button class="btn sm danger" id="logoDel" hidden>লোগো সরান</button></div>
  <input type="file" id="logoIn" accept="image/jpeg,image/png,image/webp" hidden>
  <div class="checks">${chk('showLogo', 'লোগো')}${chk('showUrl', 'ওয়েবসাইট')}${chk('showDate', 'তারিখ')}</div>
  ${clr('primary', 'ব্র্যান্ড রঙ')}
  <details class="mini"><summary>আমার ব্র্যান্ড প্রিসেট</summary>
    <div class="btns3"><button class="btn sm pri" id="pSave">বর্তমান ব্র্যান্ডিং প্রিসেট হিসেবে সংরক্ষণ</button><button class="btn sm" id="pUpd">আপডেট</button><button class="btn sm" id="pRen">নাম বদলান</button><button class="btn sm" id="pDup">ডুপ্লিকেট</button><button class="btn sm" id="pDef">ডিফল্ট</button><button class="btn sm danger" id="pDel">মুছুন</button><button class="btn sm" id="pExp">JSON এক্সপোর্ট</button><button class="btn sm" id="pBak">সব ব্যাকআপ</button><button class="btn sm" id="pImp">ইমপোর্ট</button></div>
    <input type="file" id="pImpIn" accept="application/json,.json" hidden></details></section>
<section class="sec"><h3>খবরের তথ্য</h3>
  ${sel('category', 'ক্যাটাগরি', [['', 'নেই'], ...CATEGORIES.map((c) => [c, c])])}
  ${txt('cta', 'কল-টু-অ্যাকশন (যেমন: বিস্তারিত কমেন্টে)')}${txt('date', 'তারিখ (খালি থাকলে আজকের)', '')}${sel('dateFmt', 'তারিখের ধরন', [['bn', 'বাংলা'], ['en', 'English']])}
  <div class="adv">${txt('location', 'স্থান')}${txt('credit', 'প্রতিবেদক')}${txt('desc', 'সংক্ষিপ্ত বিবরণ')}${txt('footerText', 'কাস্টম ফুটার টেক্সট')}</div></section>
<div class="adv">
<section class="sec"><h3>টাইপোগ্রাফি</h3>
  ${sel('font', 'ফন্ট', [['', 'টেমপ্লেটের ডিফল্ট'], ...FONTS.map((f) => [f, f])])}${sel('weight', 'ওজন', [[400, 'রেগুলার'], [700, 'বোল্ড']])}
  ${rng('lh', 'লাইন হাইট', 0.9, 2, 0.05)}${rng('ls', 'অক্ষর ব্যবধান', -5, 20)}${sel('align', 'অ্যালাইন', [['', 'টেমপ্লেট ডিফল্ট'], ['left', 'বামে'], ['center', 'মাঝে'], ['right', 'ডানে']])}${chk('shadow', 'টেক্সট শ্যাডো')}
  <button class="btn sm" data-reset="type">টাইপোগ্রাফি রিসেট</button></section>
<section class="sec"><h3>ছবির সেটিং</h3>
  ${rng('zoom', 'জুম', 1, 4, 0.05)}${rng('rot', 'ঘূর্ণন', -180, 180)}${rng('bright', 'ব্রাইটনেস', 20, 200)}${rng('contrast', 'কনট্রাস্ট', 20, 200)}${rng('sat', 'স্যাচুরেশন', 0, 250)}${rng('blur', 'ব্লার', 0, 20)}${rng('overlay', 'ওভারলে', 0, 90)}${rng('radius', 'কোণা গোল', 0, 120)}
  <button class="btn sm" data-reset="img">ছবির সেটিং রিসেট</button></section>
<section class="sec"><h3>লোগো ও ফুটার</h3>
  ${rng('logoSize', 'লোগো সাইজ', 40, 250)}${sel('logoPos', 'লোগো অবস্থান', [['fl', 'ফুটার বামে'], ['fr', 'ফুটার ডানে'], ['tl', 'ছবির উপরে বামে'], ['tr', 'ছবির উপরে ডানে']])}${chk('logoBg', 'লোগোর সাদা ব্যাকগ্রাউন্ড')}${chk('footer', 'ফুটার দেখান')}${rng('border', 'বর্ডার', 0, 60)}</section>
<section class="sec"><h3>রঙ</h3>${clr('secondary', 'দ্বিতীয় রঙ')}${clr('text', 'হেডলাইনের রঙ')}${clr('bg', 'ব্যাকগ্রাউন্ড')}${clr('footerBg', 'ফুটার ব্যাকগ্রাউন্ড')}${clr('footerText', 'ফুটার টেক্সট')}
  <button class="btn sm" data-reset="colors">সব রঙ রিসেট</button></section>
<section class="sec"><button class="btn sm danger" id="resetAll">পুরো ডিজাইন রিসেট</button> <button class="btn sm" id="clearFields">সব ফিল্ড খালি করুন</button></section></div>`;

const STAGE = `
<div class="tb"><button class="ico" id="undo" title="Undo (Ctrl+Z)" aria-label="Undo"><i data-lucide="undo-2"></i></button><button class="ico" id="redo" title="Redo (Ctrl+Y)" aria-label="Redo"><i data-lucide="redo-2"></i></button>
 <span class="sp"></span><button class="ico" id="zout" aria-label="জুম আউট"><i data-lucide="zoom-out"></i></button><button class="btn sm" id="zfit">ফিট</button><button class="ico" id="zin" aria-label="জুম ইন"><i data-lucide="zoom-in"></i></button>
 <button class="ico" id="ba" title="আগে/পরে" aria-label="আগে/পরে"><i data-lucide="eye"></i></button><button class="ico" id="full" title="ফুলস্ক্রিন" aria-label="ফুলস্ক্রিন"><i data-lucide="expand"></i></button>
 <span class="sp"></span><button class="btn sm" id="save"><i data-lucide="save"></i> সেভ</button>
 <details class="menu"><summary class="btn sm">আরও</summary><div class="menu-b">
 <button id="saveCopy">কপি হিসেবে সেভ</button><button id="copyDesign">ডিজাইন কপি (JSON)</button><button id="expJson">ডিজাইন JSON এক্সপোর্ট</button><button id="impJson">ডিজাইন ইমপোর্ট</button><button id="help">সাহায্য ও শর্টকাট</button><button id="wipe">সব লোকাল ডেটা মুছুন</button></div></details>
 <input type="file" id="impIn" accept="application/json,.json" hidden></div>
<div class="canvas-wrap" id="cw"><canvas id="cv" aria-label="কার্ড প্রিভিউ" role="img"></canvas></div>
<div class="mbar"><button class="btn" id="mUp">ছবি</button><button class="btn pri" id="mDl">ডাউনলোড</button></div>
<section class="exp"><h3>এক্সপোর্ট</h3><div class="grid2">
 <label class="f"><span>সাইজ / প্ল্যাটফর্ম</span><select data-k="size">${sizeOptions()}</select></label>
 <label class="f"><span>ফরম্যাট</span><select data-k="fmt"><option value="png">PNG</option><option value="jpg">JPG</option></select></label></div>
 <div class="grid2" id="custom" hidden><label class="f"><span>প্রস্থ (px)</span><input type="number" data-k="cw" min="200" max="4000"></label><label class="f"><span>উচ্চতা (px)</span><input type="number" data-k="ch" min="200" max="4000"></label></div>
 ${rng('quality', 'কোয়ালিটি', 40, 100)}${txt('name', 'ফাইলের নাম', 'double-drop-card')}
 <div class="btns3"><button class="btn pri" id="dl"><i data-lucide="download"></i> ডাউনলোড</button><button class="btn" id="pv">প্রিভিউ</button><button class="btn" id="cp">কপি</button><button class="btn" id="sh" hidden>শেয়ার</button></div></section>`;
const RIGHT = `<h3>টেমপ্লেট</h3><div class="row2"><button class="btn sm" id="rand"><i data-lucide="shuffle"></i> র‍্যান্ডম</button></div><div class="chips" id="tcats"></div><div class="tpl-grid" id="tplGrid"></div>`;

const set = (k, v) => { s[k] = v; changed(); };
const defaults = (keys) => Object.fromEntries(keys.map((k) => [k, DEFAULT[k]]));
const RESETS = { type: ['font', 'weight', 'lh', 'ls', 'align', 'shadow', 'fontSize', 'maxLines', 'auto'], img: ['zoom', 'imgX', 'imgY', 'rot', 'bright', 'contrast', 'sat', 'blur', 'overlay', 'radius'] };

function syncUI() {
  $$('[data-k]').forEach((e) => {
    const v = s[e.dataset.k]; if (v === undefined) return;
    if (e.type === 'checkbox') e.checked = !!v; else if (document.activeElement !== e || e.type === 'range') e.value = v;
  });
  const pal = palette(s);
  $$('[data-c]').forEach((e) => { e.value = pal[e.dataset.c] || '#000000'; });
  $$('[data-v]').forEach((e) => { e.textContent = s[e.dataset.v]; });
  $('#custom').hidden = s.size !== 'custom';
  $('#photoBtns').hidden = !A.photo; $('#logoDel').hidden = !A.logo;
  $('#drop').classList.toggle('has', !!A.photo);
  $('#count').textContent = `${[...(s.headline || '')].length} অক্ষর`;
  $('#undo').disabled = hi <= 0; $('#redo').disabled = hi >= hist.length - 1;
  $$('.tpl').forEach((b) => b.classList.toggle('on', b.dataset.id === s.tpl));
}
const later = (k, fn, ms) => { clearTimeout(timers[k]); timers[k] = setTimeout(fn, ms); };
function changed() { draw(); later('c', commit, 500); later('t', drawThumbs, 300); $('#count').textContent = `${[...(s.headline || '')].length} অক্ষর`; $$('[data-v]').forEach((e) => { e.textContent = s[e.dataset.v]; }); $('#custom').hidden = s.size !== 'custom'; }
function commit() { const j = JSON.stringify(s); if (j === hist[hi]) return; hist.splice(hi + 1); hist.push(j); if (hist.length > 80) hist.shift(); hi = hist.length - 1; $('#undo').disabled = hi <= 0; $('#redo').disabled = true; }
function jump(d) { const n = hi + d; if (n < 0 || n >= hist.length) return; hi = n; s = sanitizeState(JSON.parse(hist[hi])); syncUI(); draw(); drawThumbs(); }

let raf;
const draw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); };
function paint() {
  const cv = $('#cv'), [W, H] = getSize(s), ps = Math.min(1, 1100 / Math.max(W, H));
  cv.width = Math.round(W * ps); cv.height = Math.round(H * ps);
  const x = cv.getContext('2d'); x.setTransform(ps, 0, 0, ps, 0, 0); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  const r = renderCard(x, W, H, s, A, { raw: before });
  const f = $('#fit');
  f.className = 'fit ' + r.status;
  f.textContent = r.status === 'fits' ? '✓ ঠিক আছে' : r.status === 'adjusted' ? `স্বয়ংক্রিয় সমন্বয় (${r.size}px)` : '⚠ লেখা বেশি বড়: ছোট করুন বা লাইন ভাঙুন';
  layout();
}
function layout() {
  const cv = $('#cv'), w = $('#cw'), ar = cv.height / cv.width;
  const aw = w.clientWidth - 24, ah = window.innerWidth < 1000 ? innerHeight * 0.5 : w.clientHeight - 24;
  const fw = Math.max(120, Math.min(aw, ah / ar));
  cv.style.width = Math.round(fw * view) + 'px'; cv.style.height = Math.round(fw * view * ar) + 'px';
  $('#zfit').textContent = Math.round(view * 100) + '%';
}

function drawThumbs() {
  const [W, H] = getSize(s), tw = 216, th = Math.round((tw * H) / W);
  $$('.tpl canvas').forEach((c) => {
    c.width = tw; c.height = th; const x = c.getContext('2d'); x.setTransform(tw / W, 0, 0, tw / H, 0, 0);
    renderCard(x, W, H, { ...s, tpl: c.closest('.tpl').dataset.id }, A);
  });
}
function buildTemplates() {
  $('#tcats').innerHTML = [['all', 'সব'], ['fav', '★'], ...Object.entries(CATS)].map(([k, v]) => `<button class="chip${k === tplCat ? ' on' : ''}" data-cat="${k}">${v}</button>`).join('');
  const list = TEMPLATES.filter((t) => tplCat === 'all' || (tplCat === 'fav' ? favs.includes(t.id) : t.cat === tplCat));
  $('#tplGrid').innerHTML = list.map((t) => `<div class="tpl${t.id === s.tpl ? ' on' : ''}" data-id="${t.id}"><button class="tpl-b" data-pick="${t.id}" aria-label="${t.name}"><canvas></canvas></button><span>${t.name}</span><button class="star${favs.includes(t.id) ? ' on' : ''}" data-fav="${t.id}" aria-label="পছন্দের">★</button></div>`).join('') || '<p class="hint">কোনো পছন্দের টেমপ্লেট নেই।</p>';
  drawThumbs();
}
function pickTemplate(id) {
  s.tpl = id; const r = [id, ...ls.get('recent', []).filter((x) => x !== id)].slice(0, 6); ls.set('recent', r);
  $$('.tpl').forEach((b) => b.classList.toggle('on', b.dataset.id === id)); changed();
}

async function setPhoto(f) {
  if (!f) return;
  try { const { img, blob } = await prepImage(f, 2400); A.photo = img; B.photo = blob; s.zoom = 1; s.imgX = 0; s.imgY = 0; syncUI(); changed(); }
  catch (e) { toast(e.message, 'err'); }
}
async function setLogo(f) {
  if (!f) return;
  try { const { img, blob } = await prepImage(f, 600, 10e6); A.logo = img; B.logo = blob; syncUI(); changed(); }
  catch (e) { toast(e.message, 'err'); }
}
const logoData = () => { if (!A.logo) return ''; const k = Math.min(1, 400 / Math.max(A.logo.width, A.logo.height)), c = document.createElement('canvas'); c.width = Math.round(A.logo.width * k); c.height = Math.round(A.logo.height * k); c.getContext('2d').drawImage(A.logo, 0, 0, c.width, c.height); return c.toDataURL('image/png'); };

// ---- brand presets
let presets = BP.list();
function fillPresets(selId) {
  const sel = $('#presetSel'); sel.textContent = '';
  sel.append(el('option', { value: '', text: '— প্রিসেট নেই —' }));
  presets.forEach((p) => sel.append(el('option', { value: p.id, text: p.name + (p.isDefault ? ' ★' : '') })));
  sel.value = selId || ''; 
}
const curPreset = () => presets.find((p) => p.id === $('#presetSel').value);
async function applyPreset(p) {
  Object.assign(s, BP.cleanData(p.data)); // brand fields only: headline/photo untouched
  if (p.logo) { try { B.logo = dataURLToBlob(p.logo); A.logo = await blobToImg(B.logo); } catch { /* ignore */ } }
  syncUI(); changed(); drawThumbs();
}
const persist = () => { if (!BP.save(presets)) toast('স্টোরেজ ভর্তি — পুরোনো প্রিসেট মুছুন', 'err'); };

// ---- designs
async function thumb() { const [W, H] = getSize(s), c = document.createElement('canvas'), w = 360; c.width = w; c.height = Math.round((w * H) / W); const x = c.getContext('2d'); x.setTransform(w / W, 0, 0, w / W, 0, 0); renderCard(x, W, H, s, A); return c.toDataURL('image/jpeg', 0.8); }
async function saveDesign(asCopy) {
  try {
    await ensureFonts(s);
    if (asCopy || !currentId) { currentId = uid(); createdAt = Date.now(); }
    await putDesign({ id: currentId, createdAt, updatedAt: Date.now(), headline: s.headline, tpl: s.tpl, name: s.name, state: s, photo: B.photo, logo: B.logo, thumb: await thumb() });
    toast('ডিজাইন সেভ হয়েছে — আমার ডিজাইনে দেখুন');
  } catch { toast('সেভ করা যায়নি (স্টোরেজ বন্ধ বা ভর্তি)', 'err'); }
}
async function expJson() {
  const o = { app: 'double-drop-card', type: 'design', version: 1, state: s, photo: B.photo ? await blobToDataURL(B.photo) : '', logo: B.logo ? await blobToDataURL(B.logo) : '' };
  download(new Blob([JSON.stringify(o)], { type: 'application/json' }), fileName(s, 'json').replace(/\.json$/, '') + '.ddc.json');
}
async function impJson(f) {
  try {
    if (f.size > 40e6) throw new Error('ফাইল অনেক বড়');
    const o = JSON.parse(await f.text()); if (o.app !== 'double-drop-card' || o.type !== 'design') throw new Error('এটি Double Drop Card ডিজাইন ফাইল নয়');
    s = sanitizeState(o.state); A = { photo: null, logo: null }; B = { photo: null, logo: null };
    if (o.photo) { B.photo = dataURLToBlob(o.photo); A.photo = await blobToImg(B.photo); }
    if (o.logo) { B.logo = dataURLToBlob(o.logo); A.logo = await blobToImg(B.logo); }
    currentId = null; syncUI(); changed(); buildTemplates(); toast('ডিজাইন ইমপোর্ট হয়েছে');
  } catch (e) { toast(e.message || 'ফাইল পড়া যায়নি', 'err'); }
}

// ---- export
async function render() { const [W, H] = getSize(s); return renderToCanvas(s, A, W, H); }
async function guarded(fn) { if (busy) return; busy = true; document.body.classList.add('busy'); try { await fn(); } catch (e) { toast(e.message || 'কিছু একটা ভুল হয়েছে', 'err'); } finally { busy = false; document.body.classList.remove('busy'); } }
const doDownload = () => guarded(async () => { const b = await toBlob(await render(), s.fmt, s.quality); download(b, fileName(s, s.fmt)); toast('ডাউনলোড শুরু হয়েছে'); });

function help() {
  const n = el('div', { class: 'dlg-b help' });
  n.innerHTML = '<ol><li>ছবি আপলোড করুন (প্রিভিউতে টেনে সরান, স্ক্রল করে জুম)।</li><li>হেডলাইন লিখুন — অটো ফিট মাপ ঠিক করে দেবে।</li><li>ব্র্যান্ড প্রিসেট বেছে নিন বা লোগো/নাম দিন।</li><li>ডানের তালিকা থেকে টেমপ্লেট বাছুন, ডাউনলোড করুন।</li></ol><p><kbd>Ctrl</kbd>+<kbd>Z</kbd> Undo · <kbd>Ctrl</kbd>+<kbd>Y</kbd> Redo · <kbd>Ctrl</kbd>+<kbd>S</kbd> সেভ · <kbd>Ctrl</kbd>+<kbd>E</kbd> ডাউনলোড</p>';
  dialog(n, 'সাহায্য');
}

export async function init() {
  $('#pLeft').innerHTML = LEFT; $('#pStage').innerHTML = STAGE; $('#pRight').innerHTML = RIGHT;
  const mode = ls.get('mode', 'quick'); const setMode = (m) => { document.body.dataset.mode = m; ls.set('mode', m); $$('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === m)); setTimeout(layout, 0); };
  setMode(mode);
  const q = new URLSearchParams(location.search);
  let loaded = false;
  if (q.get('design')) { try { const d = await getDesign(q.get('design')); if (d) { s = sanitizeState(d.state); B = { photo: d.photo || null, logo: d.logo || null }; A.photo = d.photo ? await blobToImg(d.photo) : null; A.logo = d.logo ? await blobToImg(d.logo) : null; currentId = d.id; createdAt = d.createdAt; loaded = true; } } catch { toast('ডিজাইনটি খোলা যায়নি', 'err'); } }
  if (q.get('tpl') && TEMPLATES.some((t) => t.id === q.get('tpl'))) s.tpl = q.get('tpl');
  presets = BP.list(); fillPresets();
  const def = presets.find((p) => p.isDefault);
  if (def && !loaded) { await applyPreset(def); $('#presetSel').value = def.id; if (q.get('tpl')) s.tpl = q.get('tpl'); }
  await loadAllFonts();
  buildTemplates(); syncUI(); icons(); paint(); commit();
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', draw);
  addEventListener('resize', () => later('r', layout, 100));
  if (canShareFiles()) $('#sh').hidden = false;

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset?.k) { const k = t.dataset.k; s[k] = t.type === 'checkbox' ? t.checked : typeof DEFAULT[k] === 'number' ? +t.value : t.value; changed(); }
    else if (t.dataset?.c) { s.colors[t.dataset.c] = t.value; changed(); }
  });
  document.addEventListener('click', async (e) => {
    const t = e.target.closest('button'); if (!t) return;
    const id = t.id, d = t.dataset;
    if (d.mode) return setMode(d.mode);
    if (d.cr) { delete s.colors[d.cr]; syncUI(); return changed(); }
    if (d.reset) { if (d.reset === 'colors') s.colors = {}; else Object.assign(s, defaults(RESETS[d.reset])); syncUI(); return changed(); }
    if (d.pick) return pickTemplate(d.pick);
    if (d.fav) { const i = favs.indexOf(d.fav); i < 0 ? favs.push(d.fav) : favs.splice(i, 1); ls.set('favs', favs); return t.classList.toggle('on'); }
    if (d.cat) { tplCat = d.cat; return buildTemplates(); }
    const acts = {
      undo: () => jump(-1), redo: () => jump(1), zin: () => { view = Math.min(3, view + 0.25); layout(); }, zout: () => { view = Math.max(0.25, view - 0.25); layout(); }, zfit: () => { view = 1; layout(); },
      ba: () => { before = !before; t.classList.toggle('on', before); draw(); }, full: () => ($('#cw').requestFullscreen?.() ?? toast('ফুলস্ক্রিন সাপোর্ট নেই', 'err')),
      save: () => saveDesign(false), saveCopy: () => saveDesign(true), expJson, impJson: () => $('#impIn').click(), help,
      copyDesign: async () => { try { await navigator.clipboard.writeText(JSON.stringify(s)); toast('ডিজাইন সেটিং কপি হয়েছে'); } catch { toast('কপি করা যায়নি', 'err'); } },
      wipe: async () => { if (confirm('সংরক্ষিত ডিজাইন, প্রিসেট ও সেটিং সব মুছে যাবে। নিশ্চিত?')) { await clearAllData(); presets = []; fillPresets(); toast('সব লোকাল ডেটা মুছে গেছে'); } },
      photoRep: () => $('#photoIn').click(), mUp: () => $('#photoIn').click(), photoDel: () => { A.photo = null; B.photo = null; syncUI(); changed(); },
      logoBtn: () => $('#logoIn').click(), logoDel: () => { A.logo = null; B.logo = null; syncUI(); changed(); },
      sample: () => { s.headline = SAMPLES[(SAMPLES.indexOf(s.headline) + 1) % SAMPLES.length]; $('#headline').value = s.headline; changed(); },
      rand: () => pickTemplate(TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)].id),
      dl: doDownload, mDl: doDownload,
      pv: () => guarded(async () => { const c = await render(); c.className = 'dlg-canvas'; c.style.maxWidth = '100%'; c.style.height = 'auto'; dialog(el('div', { class: 'dlg-b' }, c), `প্রিভিউ — ${c.width}×${c.height}`); }),
      cp: () => guarded(async () => { const o = { ...s, fmt: 'png' }; const c = await renderToCanvas(o, A, ...getSize(s)); await copyImage(await toBlob(c, 'png')); toast('ছবি কপি হয়েছে'); }),
      sh: () => guarded(async () => { const b = await toBlob(await render(), s.fmt, s.quality); await shareImage(b, fileName(s, s.fmt)); }),
      resetAll: () => { if (confirm('সব সেটিং ডিফল্টে ফিরবে (ছবি ও হেডলাইন থাকবে)।')) { const h = s.headline; s = sanitizeState({}); s.headline = h; syncUI(); changed(); drawThumbs(); } },
      clearFields: () => { if (confirm('হেডলাইন, তথ্য, ছবি ও লোগো মুছে যাবে।')) { Object.assign(s, { headline: '', portal: '', url: '', date: '', category: '', location: '', credit: '', desc: '', footerText: '' }); A = { photo: null, logo: null }; B = { photo: null, logo: null }; $('#headline').value = ''; syncUI(); changed(); drawThumbs(); } },
      pSave: () => { const n = prompt('প্রিসেটের নাম:', s.portal || 'আমার ব্র্যান্ড'); if (!n) return; const p = BP.create(n, s, logoData()); presets.push(p); persist(); fillPresets(p.id); toast('প্রিসেট সংরক্ষিত'); },
      pUpd: () => { const p = curPreset(); if (!p) return toast('আগে প্রিসেট বাছুন', 'err'); Object.assign(p, { data: BP.create('', s).data, logo: logoData() }); persist(); toast('প্রিসেট আপডেট হয়েছে'); },
      pRen: () => { const p = curPreset(); if (!p) return toast('আগে প্রিসেট বাছুন', 'err'); const n = prompt('নতুন নাম:', p.name); if (n) { p.name = n.slice(0, 60); persist(); fillPresets(p.id); } },
      pDup: () => { const p = curPreset(); if (!p) return toast('আগে প্রিসেট বাছুন', 'err'); const c = { ...p, id: uid(), name: p.name + ' (কপি)', isDefault: false }; presets.push(c); persist(); fillPresets(c.id); },
      pDef: () => { const p = curPreset(); if (!p) return toast('আগে প্রিসেট বাছুন', 'err'); presets.forEach((x) => { x.isDefault = x === p && !x.isDefault; }); persist(); fillPresets(p.id); },
      pDel: () => { const p = curPreset(); if (!p) return toast('আগে প্রিসেট বাছুন', 'err'); if (confirm(`"${p.name}" মুছে ফেলবেন?`)) { presets = presets.filter((x) => x !== p); persist(); fillPresets(); } },
      pExp: () => { const p = curPreset(); if (!p) return toast('আগে প্রিসেট বাছুন', 'err'); download(new Blob([BP.exportText([p])], { type: 'application/json' }), 'brand-preset.json'); },
      pBak: () => download(new Blob([BP.exportText(presets)], { type: 'application/json' }), 'brand-presets-backup.json'),
      pImp: () => $('#pImpIn').click(),
    };
    acts[id]?.();
  });
  $('#presetSel').addEventListener('change', (e) => { const p = curPreset(); if (p) applyPreset(p); });
  $('#photoIn').addEventListener('change', (e) => { setPhoto(e.target.files[0]); e.target.value = ''; });
  $('#logoIn').addEventListener('change', (e) => { setLogo(e.target.files[0]); e.target.value = ''; });
  $('#impIn').addEventListener('change', (e) => { impJson(e.target.files[0]); e.target.value = ''; });
  $('#pImpIn').addEventListener('change', async (e) => {
    try { const f = e.target.files[0]; if (f.size > 20e6) throw new Error('ফাইল অনেক বড়'); const add = BP.importText(await f.text()); presets.push(...add); persist(); fillPresets(); toast(`${add.length}টি প্রিসেট ইমপোর্ট হয়েছে`); } catch (err) { toast(err.message || 'ইমপোর্ট ব্যর্থ', 'err'); }
    e.target.value = '';
  });
  const drop = $('#drop'); drop.addEventListener('click', () => $('#photoIn').click()); drop.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), $('#photoIn').click()));
  ['dragover', 'drop'].forEach((ev) => document.addEventListener(ev, (e) => { if (!e.dataTransfer?.types?.includes('Files')) return; e.preventDefault(); if (ev === 'drop') setPhoto(e.dataTransfer.files[0]); }));
  const cv = $('#cv'); let drag = null;
  cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => { if (!drag || !A.photo) return; const r = cv.getBoundingClientRect(); s.imgX = Math.max(-1, Math.min(1, s.imgX + (e.clientX - drag.x) / r.width)); s.imgY = Math.max(-1, Math.min(1, s.imgY + (e.clientY - drag.y) / r.height)); drag = { x: e.clientX, y: e.clientY }; changed(); });
  cv.addEventListener('pointerup', () => { drag = null; });
  cv.addEventListener('wheel', (e) => { if (!A.photo) return; e.preventDefault(); s.zoom = Math.max(1, Math.min(4, +(s.zoom - e.deltaY * 0.002).toFixed(2))); $$('[data-k=zoom]').forEach((x) => { x.value = s.zoom; }); changed(); }, { passive: false });
  document.addEventListener('keydown', (e) => {
    const m = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
    if (m && k === 'z' && !typing) { e.preventDefault(); jump(e.shiftKey ? 1 : -1); } else if (m && k === 'y' && !typing) { e.preventDefault(); jump(1); }
    else if (m && k === 's') { e.preventDefault(); saveDesign(false); } else if (m && k === 'e') { e.preventDefault(); doDownload(); }
  });
  $$('.ed-tabs button').forEach((b) => b.addEventListener('click', () => { document.body.dataset.tab = b.dataset.tab; $$('.ed-tabs button').forEach((x) => x.classList.toggle('on', x === b)); }));
  document.body.dataset.tab = 'content';
}
