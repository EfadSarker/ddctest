// 20 template definitions + one renderer. Seven composition engines
// (panel, top, split, frame, overlay, mag, banner) x distinct palettes, fonts,
// chips, ratios and decorations. No DOM access here, so it is testable in Node.
import { fitHeadline, wrap, setFont } from './headline-autofit.js';

export const CATS = { breaking: 'Breaking News', traditional: 'Traditional', modern: 'Modern', minimal: 'Minimal', editorial: 'Editorial', sports: 'Sports', business: 'Business', special: 'Special News' };
const T = (id, name, desc, cat, layout, o = {}) => ({
  id, name, desc, cat, layout, bg: '#ffffff', panel: '#000000', text: '#ffffff', accent: '#b80c10',
  footerBg: '#000000', footerText: '#ffffff', label: '', font: 'Hind Siliguri', pk: 'accent', tr: 0.58, th: 0.34, chip: 'box', align: '', cta: '', tone: null, ...o,
});
export const TEMPLATES = [
  T('breaking-red', 'ব্রেকিং রেড', 'Bold red panel with large white type', 'breaking', 'panel', { panel: '#b80c10', accent: '#000000', pk: 'panel', label: 'ব্রেকিং নিউজ', tr: 0.55 }),
  T('classic-newspaper', 'ক্লাসিক নিউজপেপার', 'Newsprint paper, framed photo, serif headline', 'traditional', 'frame', { bg: '#f3eee1', text: '#141414', accent: '#141414', footerBg: '#141414', footerText: '#f3eee1', font: 'Noto Serif Bengali' }),
  T('modern-portal', 'মডার্ন পোর্টাল', 'Full photo with a modern bottom headline', 'modern', 'overlay', { panel: '#000000' }),
  T('broadcast', 'ব্রডকাস্ট নিউজ', 'TV-style red and black headline bar', 'breaking', 'banner', { panel: '#0d0d0d', label: 'ব্রেকিং', footerBg: '#b80c10', th: 0.3 }),
  T('green-white', 'গ্রিন অ্যান্ড হোয়াইট', 'Elegant green and white editorial', 'traditional', 'panel', { panel: '#ffffff', text: '#0b5d3b', accent: '#0b5d3b', footerBg: '#0b5d3b', font: 'Noto Sans Bengali', tr: 0.56 }),
  T('minimal-white', 'মিনিমাল হোয়াইট', 'White page, black type, red accents', 'minimal', 'frame', { text: '#171717', footerBg: '#ffffff', footerText: '#171717', tr: 0.5 }),
  T('dark-red-premium', 'ডার্ক রেড প্রিমিয়াম', 'Burgundy panel with gold details', 'modern', 'panel', { panel: '#4a0a0f', accent: '#d9b26f', pk: 'panel', footerBg: '#2d0508', footerText: '#d9b26f', font: 'Noto Serif Bengali', tr: 0.6 }),
  T('image-dominant', 'ইমেজ ডমিন্যান্ট', 'Large photo, compact headline', 'modern', 'overlay', { th: 0.24, panel: '#000000' }),
  T('top-headline', 'টপ হেডলাইন', 'Headline on top, photo below', 'modern', 'top', { panel: '#ffffff', text: '#171717', font: 'Anek Bangla', tr: 0.55 }),
  T('split', 'স্প্লিট লেআউট', 'Photo and headline side by side', 'modern', 'split', { panel: '#171717', font: 'Baloo Da 2' }),
  T('breaking-alert', 'ব্রেকিং অ্যালার্ট', 'Prominent alert pill and bold headline', 'breaking', 'banner', { panel: '#ffffff', text: '#000000', label: 'ব্রেকিং অ্যালার্ট', chip: 'pill', footerBg: '#b80c10' }),
  T('editorial-magazine', 'এডিটোরিয়াল ম্যাগাজিন', 'Magazine cover feel with serif headline', 'editorial', 'mag', { panel: '#000000', font: 'Noto Serif Bengali' }),
  T('bangladesh', 'বাংলাদেশ ইন্সপায়ার্ড', 'Original red and green composition', 'special', 'panel', { panel: '#006a4e', accent: '#f42a41', pk: 'panel', label: 'বাংলাদেশ', footerBg: '#00382a' }),
  T('digital-newspaper', 'ডিজিটাল নিউজপেপার', 'Online newspaper style, light panel', 'traditional', 'top', { panel: '#f7f7f7', text: '#171717', footerBg: '#171717', tr: 0.6 }),
  T('premium-broadcast', 'প্রিমিয়াম ব্রডকাস্ট', 'News-channel lower third with live pill', 'breaking', 'banner', { panel: '#111111', label: 'লাইভ', chip: 'pill', font: 'Noto Sans Bengali', th: 0.3 }),
  T('sports', 'স্পোর্টস নিউজ', 'Dynamic blue and yellow sports look', 'sports', 'overlay', { panel: '#0a2a6b', accent: '#ffd400', label: 'খেলাধুলা', footerBg: '#0a2a6b', footerText: '#ffd400', font: 'Baloo Da 2' }),
  T('business', 'বিজনেস নিউজ', 'Navy and gold financial layout', 'business', 'top', { panel: '#0d1b2a', accent: '#c9a227', label: 'অর্থনীতি', footerBg: '#0d1b2a', footerText: '#c9a227', font: 'Noto Serif Bengali', tr: 0.56 }),
  T('international', 'ইন্টারন্যাশনাল নিউজ', 'Cool blue editorial frame', 'editorial', 'frame', { bg: '#eaf0f7', text: '#0b1f3a', accent: '#0a3d91', label: 'আন্তর্জাতিক', footerBg: '#0a3d91', font: 'Noto Sans Bengali' }),
  T('minimal-editorial', 'মিনিমাল এডিটোরিয়াল', 'Light fade over the photo, quiet serif', 'minimal', 'mag', { panel: '#ffffff', text: '#171717', footerBg: '#ffffff', footerText: '#171717', font: 'Noto Serif Bengali' }),
  T('special-announcement', 'স্পেশাল অ্যানাউন্সমেন্ট', 'Centered announcement card on the photo', 'special', 'banner', { panel: '#ffffff', text: '#171717', label: 'বিশেষ ঘোষণা', mid: true, th: 0.3 }),
  T('red-texture-center', 'রেড টেক্সচার সেন্টার', 'Big photo, textured red panel, centered serif headline', 'breaking', 'panel', { panel: '#a50d12', accent: '#6e0508', pk: 'panel', font: 'Noto Serif Bengali', align: 'center', tr: 0.73, tex: true, noBar: true, logoAt: 'tl' }),
  T('cream-campus', 'ক্রিম ক্যাম্পাস', 'Cream card, emblem at the seam, two-tone headline, 3-part footer', 'traditional', 'card', { panel: '#fcfbf3', text: '#111111', accent: '#d6191f', footerBg: '#fcfbf3', footerText: '#555555', tone: ['accent', 'text'], align: 'center', tr: 0.58, foot: 'row3', logoAt: 'jc', cta: 'বিস্তারিত কমেন্টে' }),
  T('navy-two-tone', 'নেভি টু-টোন', 'Navy headline on top (white + yellow), photo below', 'traditional', 'top', { panel: '#143a7b', accent: '#ffd400', footerBg: '#0d2a5c', tone: ['text', 'accent'], align: 'center', tr: 0.72, logoAt: 'br' }),
  T('photo-cta', 'ফটো প্লাস সিটিএ', 'Full photo, left headline, red call-to-action line', 'modern', 'overlay', { panel: '#000000', accent: '#e6141b', th: 0.27, noBar: true, logoAt: 'tl', cta: 'বিস্তারিত কমেন্টে' }),
  T('pill-white', 'পিল অ্যান্ড হোয়াইট', 'White card, date pill on the seam, red centered headline', 'modern', 'card', { panel: '#ffffff', text: '#d8232a', accent: '#d8232a', pillBg: '#16183a', pill: true, label: 'দেশজুড়ে', align: 'center', tr: 0.58, foot: 'center', logoAt: 'tr', logoBox: true, footerBg: '#ffffff', footerText: '#222222' }),
  T('navy-badge', 'নেভি ব্যাজ পোর্ট্রেট', 'Photo fading into navy, badge, date tag, link footer (great at 4:5)', 'modern', 'card', { panel: '#0e1530', accent: '#1b7cf0', badge: true, dateTag: true, fade: true, align: 'center', tr: 0.56, foot: 'row2', logoAt: 'tr', cta: 'বিস্তারিত লিংকে', footerBg: '#0e1530' }),
];
export const getTpl = (id) => TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];

const lum = (h) => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
export const ink = (h) => (lum(h) > 0.6 ? '#111111' : '#ffffff');
const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

/** Effective colours = template defaults + user/brand overrides (primary maps to the template's brand slot). */
export function palette(s) {
  const t = getTpl(s.tpl), o = s.colors || {}, sk = t.pk === 'accent' ? 'panel' : 'accent';
  const c = { panel: t.panel, accent: t.accent, text: t.text, bg: t.bg, footerBg: t.footerBg, footerText: t.footerText };
  if (o.primary) c[t.pk] = o.primary;
  if (o.secondary) c[sk] = o.secondary;
  for (const k of ['text', 'bg', 'footerBg', 'footerText']) if (o[k]) c[k] = o[k];
  return { ...c, primary: c[t.pk], secondary: c[sk] };
}
export function dateText(s) {
  if (!s.showDate) return '';
  if (s.date) return s.date;
  try { return new Date().toLocaleDateString(s.dateFmt === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return ''; }
}

export function placeholder(c, x, y, w, h) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#2b3a55'); g.addColorStop(0.55, '#d08a5c'); g.addColorStop(1, '#f0c68a');
  c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,236,190,.9)'; c.beginPath(); c.arc(x + w * 0.68, y + h * 0.5, Math.min(w, h) * 0.09, 0, 7); c.fill();
  c.fillStyle = '#1a2030';
  const bw = w / 9;
  [0.35, 0.55, 0.4, 0.7, 0.5, 0.62, 0.38, 0.58, 0.45].forEach((k, i) => c.fillRect(x + i * bw, y + h * (1 - k * 0.6), bw - 3, h * k * 0.6));
}

function photo(c, img, x, y, w, h, s, W, H, u) {
  c.save();
  c.beginPath();
  if (s.radius && c.roundRect) c.roundRect(x, y, w, h, s.radius * u); else c.rect(x, y, w, h);
  c.clip();
  if (img) {
    try { c.filter = `brightness(${s.bright}%) contrast(${s.contrast}%) saturate(${s.sat}%) blur(${s.blur * u}px)`; } catch { /* no filter support */ }
    const sc = Math.max(w / img.width, h / img.height) * s.zoom;
    c.translate(x + w / 2 + s.imgX * W, y + h / 2 + s.imgY * H);
    c.rotate((s.rot * Math.PI) / 180);
    c.drawImage(img, (-img.width * sc) / 2, (-img.height * sc) / 2, img.width * sc, img.height * sc);
  } else placeholder(c, x, y, w, h);
  c.restore();
  if (s.overlay) { c.fillStyle = `rgba(0,0,0,${s.overlay / 100})`; c.fillRect(x, y, w, h); }
}

function chipDraw(c, txt, x, y, font, u, bg, style, right) {
  c.font = `700 ${34 * u}px "${font}", sans-serif`;
  try { c.letterSpacing = '0px'; } catch { /* */ }
  const w = c.measureText(txt).width + 48 * u, h = 58 * u, X = right ? x - w : x;
  c.fillStyle = bg; c.beginPath();
  if (style === 'pill' && c.roundRect) c.roundRect(X, y, w, h, h / 2); else c.rect(X, y, w, h);
  c.fill();
  c.fillStyle = ink(bg); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt, X + 24 * u, y + h / 2 + 2 * u);
  return h;
}
function fitLine(c, txt, weight, size, maxW, font, min) {
  let sz = size;
  for (; sz > min; sz -= 1) { c.font = `${weight} ${sz}px "${font}", sans-serif`; if (c.measureText(txt).width <= maxW) break; }
  c.font = `${weight} ${sz}px "${font}", sans-serif`;
}
function logoBox(c, img, x, y, h, W, bg, pad) {
  const w = Math.min(W * 0.3, (img.width / img.height) * h), hh = (w * img.height) / img.width;
  if (bg) { c.fillStyle = '#ffffff'; c.beginPath(); if (c.roundRect) c.roundRect(x - pad, y - pad, w + pad * 2, hh + pad * 2, pad); else c.rect(x - pad, y - pad, w + pad * 2, hh + pad * 2); c.fill(); }
  c.drawImage(img, x, y, w, hh);
  return w;
}


const globe = (c, x, y, r, col) => {
  c.save(); c.strokeStyle = col; c.lineWidth = Math.max(1.5, r * 0.12);
  c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  c.beginPath(); c.ellipse(x, y, r * 0.45, r, 0, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r); c.stroke(); c.restore();
};
function urlGroup(c, txt, x, y, size, maxW, font, color, align) {
  fitLine(c, txt, 400, size, maxW - size * 1.4, font, 10);
  const r = size * 0.5, gap = size * 0.4, w = c.measureText(txt).width, tot = 2 * r + gap + w;
  const sx = align === 'c' ? x - tot / 2 : align === 'r' ? x - tot : x;
  globe(c, sx + r, y, r, color); c.fillStyle = color; c.textAlign = 'left'; c.fillText(txt, sx + 2 * r + gap, y + size * 0.04);
}
const splitWords = (txt) => { const m = txt.search(/,/); return m < 0 ? 0 : txt.slice(0, m + 1).split(/\s+/).filter(Boolean).length; };

export function renderCard(c, W, H, s, A, o = {}) {
  const t = getTpl(s.tpl), col = palette(s), u = Math.min(W, H) / 1080, P = Math.round(W * 0.055);
  const land = W / H > 1.25, tall = H / W > 1.2, L = land ? 'split' : t.layout, font = s.font || t.font;
  const al = s.align || t.align || 'left';
  if (land && t.layout === 'frame') col.panel = col.bg; // landscape turns frame templates into a split: reuse the paper colour
  if (['panel', 'top', 'split', 'banner', 'card'].includes(L) && Math.abs(lum(col.text) - lum(col.panel)) < 0.4) col.text = ink(col.panel); // keep headline readable on its panel
  c.save();
  c.textBaseline = 'middle';
  if (o.raw) {
    photo(c, A.photo, 0, 0, W, H, { ...s, bright: 100, contrast: 100, sat: 100, blur: 0, rot: 0, zoom: 1, imgX: 0, imgY: 0, radius: 0, overlay: 0 }, W, H, u);
    c.restore(); return { status: 'fits', size: 0 };
  }
  c.fillStyle = col.bg; c.fillRect(0, 0, W, H);
  const fh = s.footer && L !== 'card' && !(t.noBar && !land) ? Math.round(Math.max(H * 0.075, 70 * u)) : 0, bh = H - fh;
  const tr = Math.min(0.76, t.tr + (tall ? 0.1 : 0));
  const label = s.category || t.label, chipH = 58 * u, ctaText = s.cta || t.cta, date = dateText(s);
  let lp = s.logoPos;
  if (t.logoAt && (lp === 'fl' || lp === 'fr')) lp = t.logoAt === 'jc' && L !== 'card' ? 'tl' : t.logoAt;
  const lbg = s.logoBg || t.logoBox;
  let pb, pr = null, tb, va = 'middle', footH = 0;
  if (L === 'panel') { pb = [0, 0, W, bh * tr]; pr = [0, bh * tr, W, bh * (1 - tr)]; tb = [P, pr[1] + P * 0.5, W - 2 * P, pr[3] - P]; }
  else if (L === 'top') { pr = [0, 0, W, bh * (1 - tr)]; pb = [0, pr[3], W, bh * tr]; tb = [P, P * 0.6, W - 2 * P, pr[3] - P * 1.2]; }
  else if (L === 'split') { const sw = W * (land ? 0.5 : 0.46); pb = [0, 0, sw, bh]; pr = [sw, 0, W - sw, bh]; tb = [sw + P * 0.7, P * 0.9, W - sw - P * 1.4, bh - P * 1.8]; }
  else if (L === 'frame') { const ph = bh * (tall ? 0.56 : 0.5); pb = [P, P, W - 2 * P, ph]; tb = [P, P * 2 + ph, W - 2 * P, bh - ph - P * 2.8]; va = 'top'; }
  else if (L === 'overlay') { const th = bh * t.th * (tall ? 1.15 : 1); pb = [0, 0, W, bh]; tb = [P, bh - th - P * 0.7, W - 2 * P, th]; va = 'bottom'; }
  else if (L === 'mag') { pb = [0, 0, W, bh]; tb = [P, P * 0.8 + (label ? chipH + P * 0.4 : 0), W - 2 * P, bh * 0.38]; va = 'top'; }
  else if (L === 'card') {
    const ph = H * Math.min(0.7, t.tr + (tall ? 0.03 : 0));
    footH = (t.foot === 'center' ? 190 : 120) * u;
    const top = ph + (t.pill ? 60 * u : 0) + (t.badge ? 100 * u : 0) + (lp === 'jc' && A.logo && s.showLogo ? 120 * u : 0) + 20 * u;
    pb = [0, 0, W, ph]; pr = [0, ph, W, H - ph]; tb = [P, top, W - 2 * P, Math.max(80 * u, H - footH - top)];
  } else { // banner
    const th = bh * t.th * (tall ? 1.1 : 1), ph = th + P * 0.9, py = t.mid ? (bh - ph) / 2 : bh - ph - P * 0.7;
    pb = [0, 0, W, bh]; pr = [P * 0.7, py, W - P * 1.4, ph]; tb = [pr[0] + P * 0.7 + 14 * u, py + P * 0.45, pr[2] - P * 1.4 - 14 * u, th];
  }
  photo(c, A.photo, pb[0], pb[1], pb[2], pb[3], s, W, H, u);
  if (t.fade && L === 'card') { const g = c.createLinearGradient(0, pb[3] - pb[3] * 0.4, 0, pb[3]); g.addColorStop(0, rgba(col.panel, 0)); g.addColorStop(1, rgba(col.panel, 1)); c.fillStyle = g; c.fillRect(0, pb[3] - pb[3] * 0.4, W, pb[3] * 0.4 + 1); }
  if (L === 'overlay' || L === 'mag') {
    const gh = bh * (t.cta ? 0.75 : 0.68), up = L === 'overlay', y0 = up ? bh - gh : 0;
    const g = c.createLinearGradient(0, up ? bh : 0, 0, up ? bh - gh : gh);
    g.addColorStop(0, rgba(col.panel, 0.96)); g.addColorStop(0.55, rgba(col.panel, 0.8)); g.addColorStop(1, rgba(col.panel, 0));
    c.fillStyle = g; c.fillRect(0, y0, W, gh);
  } else if (pr) { c.fillStyle = col.panel; c.fillRect(...pr); }
  if (t.tex && pr) { c.fillStyle = 'rgba(255,255,255,.06)'; const st = 9 * u; for (let y = pr[1]; y < pr[1] + pr[3]; y += st) for (let x = pr[0]; x < pr[0] + pr[2]; x += st) c.fillRect(x, y, 2 * u, 2 * u); }
  c.fillStyle = col.accent;
  if (L === 'panel') c.fillRect(0, pb[3], W, 12 * u);
  else if (L === 'top') c.fillRect(0, pr[3], W, 12 * u);
  else if (L === 'split') c.fillRect(pr[0] - 6 * u, 0, 12 * u, bh);
  else if (L === 'banner') {
    c.fillRect(pr[0], pr[1], 14 * u, pr[3]);
    if (t.mid) { c.strokeStyle = col.accent; c.lineWidth = 5 * u; c.strokeRect(pr[0], pr[1], pr[2], pr[3]); }
  } else if (L === 'frame') { c.strokeStyle = col.accent; c.lineWidth = 3 * u; c.strokeRect(P * 0.4, P * 0.4, W - P * 0.8, bh - P * 0.8); }
  const corner = !!(A.logo && s.showLogo && ['tl', 'tr', 'br'].includes(lp));
  if (label && L !== 'card') {
    const right = lp === 'tl' && corner;
    let cx = right ? pb[0] + pb[2] - P * 0.5 : pb[0] + P * 0.5, cy = pb[1] + P * 0.5;
    if (L === 'banner') { cx = pr[0]; cy = pr[1] - chipH; right && (cx = pr[0] + pr[2]); }
    if (L === 'mag') { cx = P; cy = P * 0.8; }
    chipDraw(c, label, cx, cy, font, u, col.accent, t.chip, right && L !== 'mag');
  }
  if (L === 'card') {
    if (t.pill) { // date/label pill on the seam
      const txt = [label, date].filter(Boolean).join('   |   ');
      if (txt) {
        fitLine(c, txt, 700, 34 * u, W - 2 * P - 80 * u, font, 12 * u);
        const w = c.measureText(txt).width + 80 * u, h = 66 * u, x = (W - w) / 2, y = pb[3] - h / 2, bg = t.pillBg || col.accent;
        c.fillStyle = bg; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, h / 2); else c.rect(x, y, w, h); c.fill();
        c.fillStyle = ink(bg); c.textAlign = 'center'; c.fillText(txt, W / 2, y + h / 2 + 2 * u);
      }
    }
    if (t.badge) { // parallelogram badge
      const txt = s.category || s.portal || t.label || 'Double Drop';
      fitLine(c, txt, 700, 46 * u, W - 2 * P - 160 * u, font, 14 * u);
      const w = c.measureText(txt).width + 120 * u, h = 72 * u, x = (W - w) / 2, y = pb[3] + 22 * u, k = 26 * u;
      c.fillStyle = col.accent; c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + w, y); c.lineTo(x + w - k, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
      c.fillStyle = ink(col.accent); c.textAlign = 'center'; c.fillText(txt, W / 2, y + h / 2 + 3 * u);
    }
    if (t.dateTag && date) {
      fitLine(c, date, 700, 30 * u, W * 0.5, font, 12 * u);
      const w = c.measureText(date).width + 2 * P * 0.9, y = P * 0.9, h = 56 * u;
      c.fillStyle = 'rgba(0,0,0,.38)'; c.fillRect(0, y, w, h);
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, y - 3 * u, w, 2 * u); c.fillRect(0, y + h + 1 * u, w, 2 * u);
      c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(date, P * 0.9, y + h / 2 + 2 * u);
    }
    if (lp === 'jc' && A.logo && s.showLogo) { const h = 100 * u * (s.logoSize / 100); const w = Math.min(W * 0.3, (A.logo.width / A.logo.height) * h); logoBox(c, A.logo, (W - w) / 2, pb[3] + 14 * u, h, W, lbg, 8 * u); }
  }
  // desc line(s) + optional call-to-action line under the headline
  const dsz = Math.round(30 * u), ctaH = L !== 'card' && t.cta && ctaText ? 76 * u : 0;
  let dLines = [];
  if (s.desc) { setFont(c, { font, weight: 400, ls: 0 }, dsz); dLines = wrap(c, s.desc, tb[2]).slice(0, 2); }
  const dh = dLines.length ? dLines.length * dsz * 1.35 + 10 * u : 0;
  const box = { x: tb[0], y: tb[1], w: tb[2], h: tb[3] - dh - ctaH };
  const r = fitHeadline(c, s.headline || ' ', box, { font, weight: s.weight, lh: s.lh, ls: s.ls * u, auto: s.auto, size: s.fontSize * u, min: 28 * u, max: 150 * u, maxLines: s.maxLines });
  const total = r.lines.length * r.size * s.lh;
  const y0 = va === 'top' ? box.y : va === 'bottom' ? box.y + box.h - total : box.y + (box.h - total) / 2;
  c.textAlign = al; c.fillStyle = col.text;
  const tx = al === 'left' ? box.x : al === 'center' ? box.x + box.w / 2 : box.x + box.w;
  if (s.shadow) { c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 14 * u; c.shadowOffsetY = 2 * u; }
  const split = t.tone ? splitWords(s.headline || '') : 0;
  let wc = 0;
  r.lines.forEach((ln, i) => {
    const ly = y0 + i * r.size * s.lh + (r.size * s.lh) / 2 + r.size * 0.04, toks = ln.split(' ').filter(Boolean);
    if (split > 0) { // two-tone: text up to the first comma in colour 1, the rest in colour 2
      const k = Math.max(0, Math.min(toks.length, split - wc)), a = toks.slice(0, k).join(' '), b = toks.slice(k).join(' ');
      const wa = a ? c.measureText(a + (b ? ' ' : '')).width : 0, wb = b ? c.measureText(b).width : 0, tot = wa + wb;
      const sx = al === 'left' ? box.x : al === 'center' ? box.x + box.w / 2 - tot / 2 : box.x + box.w - tot;
      c.textAlign = 'left';
      if (a) { c.fillStyle = col[t.tone[0]]; c.fillText(a, sx, ly); }
      if (b) { c.fillStyle = col[t.tone[1]]; c.fillText(b, sx + wa, ly); }
      c.textAlign = al;
    } else c.fillText(ln, tx, ly);
    wc += toks.length;
  });
  c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
  try { c.letterSpacing = '0px'; } catch { /* */ }
  if (L === 'overlay' && !t.cta) { c.fillStyle = col.accent; c.fillRect(al === 'right' ? tx - 140 * u : al === 'center' ? tx - 70 * u : tx, y0 - 26 * u, 140 * u, 10 * u); }
  c.fillStyle = col.text;
  if (dLines.length) {
    setFont(c, { font, weight: 400, ls: 0 }, dsz); c.globalAlpha = 0.85; c.textAlign = al;
    dLines.forEach((ln, i) => c.fillText(ln, tx, y0 + total + 10 * u + i * dsz * 1.35 + dsz * 0.68));
    c.globalAlpha = 1;
  }
  if (ctaH) { fitLine(c, ctaText, 700, 50 * u, box.w, font, 14 * u); c.fillStyle = col.accent; c.textAlign = al; c.fillText(ctaText, tx, tb[1] + tb[3] - ctaH / 2); }
  if (corner) { // corner logo
    const h = 110 * u * (s.logoSize / 100), pad = 8 * u, w = Math.min(W * 0.3, (A.logo.width / A.logo.height) * h), hh = (w * A.logo.height) / A.logo.width;
    const x = lp === 'tl' ? pb[0] + P * 0.5 + pad : pb[0] + pb[2] - P * 0.5 - w - pad;
    const y = lp === 'br' ? pb[1] + pb[3] - P * 0.5 - hh - pad : pb[1] + P * 0.5 + pad;
    logoBox(c, A.logo, x, y, h, W, lbg, pad);
  }
  if (L === 'card' && t.foot) { // footer rows live inside the card panel
    const ft = col.footerText, fy = H - footH / 2 + (t.foot === 'center' ? 40 * u : 0), fs = 32 * u;
    c.textBaseline = 'middle';
    if (t.foot === 'center') {
      c.fillStyle = ft; c.fillRect(W / 2 - 50 * u, H - 150 * u, 100 * u, 2 * u);
      if (s.showUrl && s.url) urlGroup(c, s.url, W / 2, fy - 8 * u, 38 * u, W - 2 * P, font, ft, 'c');
      else if (s.portal) { fitLine(c, s.portal, 700, 36 * u, W - 2 * P, font, 12 * u); c.fillStyle = ft; c.textAlign = 'center'; c.fillText(s.portal, W / 2, fy - 8 * u); }
    } else if (t.foot === 'row3') {
      if (date) { fitLine(c, date, 400, fs, W * 0.3, font, 10 * u); c.fillStyle = ft; c.textAlign = 'left'; c.fillText(date, P, fy); }
      if (s.showUrl && s.url) urlGroup(c, s.url, W / 2, fy, fs * 1.1, W * 0.42, font, ft, 'c');
      if (ctaText) { fitLine(c, ctaText, 400, fs, W * 0.3, font, 10 * u); c.fillStyle = ft; c.textAlign = 'right'; c.fillText(ctaText, W - P, fy); }
    } else if (t.foot === 'row2') {
      if (ctaText) { fitLine(c, '• ' + ctaText, 400, fs, W * 0.4, font, 10 * u); c.fillStyle = ft; c.textAlign = 'left'; c.fillText('• ' + ctaText, P, fy); }
      if (s.showUrl && s.url) urlGroup(c, s.url, W - P, fy, fs * 1.1, W * 0.5, font, ft, 'r');
    }
  }
  if (fh) { // footer bar
    const y = H - fh, mid = y + fh / 2;
    c.fillStyle = col.footerBg; c.fillRect(0, y, W, fh);
    c.fillStyle = col.accent; c.fillRect(0, y, W, 3 * u);
    let lx = P, rx = W - P;
    if (A.logo && s.showLogo && (lp === 'fl' || lp === 'fr')) {
      const h = Math.min(fh * 0.88, fh * 0.62 * (s.logoSize / 100)), pad = s.logoBg ? 6 * u : 0;
      const w = Math.min(W * 0.3, (A.logo.width / A.logo.height) * h);
      if (lp === 'fl') { logoBox(c, A.logo, lx + pad, mid - h / 2, h, W, s.logoBg, pad); lx += w + pad * 2 + 16 * u; }
      else { rx -= w + pad * 2; logoBox(c, A.logo, rx + pad, mid - h / 2, h, W, s.logoBg, pad); rx -= 16 * u; }
    }
    const parts = [s.footerText, s.location, s.credit, s.showUrl && s.url, date].filter(Boolean).join('   |   ');
    const avail = rx - lx;
    c.fillStyle = col.footerText;
    let nameW = 0;
    if (s.portal) { c.textAlign = 'left'; fitLine(c, s.portal, 700, fh * 0.38, parts ? avail * 0.5 : avail, font, 10 * u); nameW = c.measureText(s.portal).width; c.fillText(s.portal, lx, mid + 2 * u); }
    if (parts) { c.textAlign = 'right'; fitLine(c, parts, 400, fh * 0.27, avail - nameW - 24 * u, font, 9 * u); c.fillText(parts, rx, mid + 2 * u); }
  }
  if (s.border) { c.strokeStyle = col.accent; c.lineWidth = s.border * 2 * u; c.strokeRect(0, 0, W, H); }
  c.restore();
  return { status: r.status, size: Math.round(r.size / u), lines: r.lines.length };
}
