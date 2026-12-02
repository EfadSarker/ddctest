import { TEMPLATES, CATS, renderCard } from './templates.js';
import { sampleState } from './customization.js';
import { loadAllFonts } from './export.js';
import { ls } from './storage.js';
import { $, $$, dialog, el } from './ui.js';
import { icons } from './app.js';

export function drawSample(canvas, id, w, extra = {}) {
  const x = canvas.getContext('2d'), W = 1080;
  canvas.width = w; canvas.height = w;
  x.setTransform(w / W, 0, 0, w / W, 0, 0);
  renderCard(x, W, W, { ...sampleState(id), ...extra }, { photo: null, logo: null });
}
const tplCard = (t, favs) => `<article class="tcard" data-id="${t.id}"><canvas aria-label="${t.name} টেমপ্লেটের প্রিভিউ" role="img"></canvas>
  <div class="tinfo"><div><b>${t.name}</b><p>${t.desc}</p></div><button class="ico fav${favs.includes(t.id) ? ' on' : ''}" aria-label="পছন্দের তালিকা" data-fav="${t.id}"><i data-lucide="star"></i></button></div>
  <div class="tbtns"><button class="btn sm" data-prev="${t.id}">প্রিভিউ</button><a class="btn pri sm" href="editor.html?tpl=${t.id}">ব্যবহার করুন</a></div></article>`;

export async function home() {
  await loadAllFonts();
  $$('canvas[data-sample]').forEach((c) => drawSample(c, c.dataset.sample, 640));
  const box = $('#showcase');
  box.innerHTML = ['breaking-red', 'modern-portal', 'classic-newspaper', 'sports', 'business', 'special-announcement'].map((id) => tplCard(TEMPLATES.find((t) => t.id === id), [])).join('');
  $$('.tcard canvas', box).forEach((c, i) => drawSample(c, c.closest('.tcard').dataset.id, 420));
  wirePreview(box); icons();
}
function wirePreview(root) {
  root.addEventListener('click', (e) => {
    const p = e.target.closest('[data-prev]'); if (!p) return;
    const c = el('canvas', { class: 'dlg-canvas' }); drawSample(c, p.dataset.prev, 720);
    const t = TEMPLATES.find((x) => x.id === p.dataset.prev);
    dialog(el('div', { class: 'dlg-b' }, c, el('a', { class: 'btn pri', href: 'editor.html?tpl=' + t.id, text: 'এই টেমপ্লেট ব্যবহার করুন' })), t.name);
  });
}
export async function gallery() {
  await loadAllFonts();
  let cat = 'all', q = ''; const favs = ls.get('favs', []);
  const chips = $('#chips'), grid = $('#tgrid');
  chips.innerHTML = [['all', 'সব'], ['fav', '★ পছন্দের'], ...Object.entries(CATS)].map(([k, v]) => `<button class="chip${k === 'all' ? ' on' : ''}" data-cat="${k}">${v}</button>`).join('');
  const recent = ls.get('recent', []);
  if (recent.length) { $('#recent').hidden = false; $('#recentList').innerHTML = recent.map((id) => TEMPLATES.find((t) => t.id === id)).filter(Boolean).map((t) => `<a class="chip" href="editor.html?tpl=${t.id}">${t.name}</a>`).join(''); }
  const draw = () => {
    const list = TEMPLATES.filter((t) => (cat === 'all' || (cat === 'fav' ? favs.includes(t.id) : t.cat === cat)) && (t.name + t.desc + t.cat).toLowerCase().includes(q));
    grid.innerHTML = list.length ? list.map((t) => tplCard(t, favs)).join('') : '<p class="empty">কোনো টেমপ্লেট পাওয়া যায়নি। অন্য শব্দ বা ক্যাটাগরি চেষ্টা করুন।</p>';
    const io = typeof IntersectionObserver === 'undefined' ? { observe: (n) => drawSample(n, n.closest('.tcard').dataset.id, 480), unobserve() {} } : new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { drawSample(en.target, en.target.closest('.tcard').dataset.id, 480); io.unobserve(en.target); } }), { rootMargin: '200px' });
    $$('canvas', grid).forEach((c) => io.observe(c)); icons();
  };
  chips.addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; $$('.chip', chips).forEach((x) => x.classList.toggle('on', x === b)); draw(); });
  $('#q').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); draw(); });
  grid.addEventListener('click', (e) => {
    const f = e.target.closest('[data-fav]'); if (!f) return;
    const i = favs.indexOf(f.dataset.fav); i < 0 ? favs.push(f.dataset.fav) : favs.splice(i, 1); ls.set('favs', favs); f.classList.toggle('on');
  });
  wirePreview(grid); draw();
}
