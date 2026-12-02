import { renderCard, getTpl, TEMPLATES } from './templates.js';
import { FONTS } from './customization.js';

export const loadImg = (url) => new Promise((res, rej) => {
  const i = new Image(); i.onload = () => { if (url.startsWith('blob:')) URL.revokeObjectURL(url); res(i); };
  i.onerror = () => { if (url.startsWith('blob:')) URL.revokeObjectURL(url); rej(new Error('Image failed to load')); }; i.src = url;
});
export const blobToImg = (b) => loadImg(URL.createObjectURL(b));
export const blobToDataURL = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
export function dataURLToBlob(d) {
  const m = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(d || '');
  if (!m) throw new Error('Invalid image data');
  const bin = atob(m[2]), a = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return new Blob([a], { type: m[1] });
}
/** Validate + downscale an uploaded image. Returns {img, blob}. */
export async function prepImage(file, max, maxBytes = 25e6) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('শুধু JPG, PNG বা WebP ছবি দিন');
  if (file.size > maxBytes) throw new Error('ফাইল অনেক বড় (সর্বোচ্চ ২৫ MB)');
  const img = await blobToImg(file);
  if (Math.max(img.width, img.height) <= max && file.size < 8e6) return { img, blob: file };
  const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
  const blob = await new Promise((r) => c.toBlob(r, type, 0.92));
  return { img: await blobToImg(blob), blob };
}
export async function loadFonts(families = FONTS) {
  try { await Promise.all(families.flatMap((f) => [400, 700].map((w) => document.fonts.load(`${w} 40px "${f}"`, 'অআকখ ক্ষ ABC')))); } catch { /* ignore */ }
}
export const ensureFonts = (s) => loadFonts([s.font || getTpl(s.tpl).font]);
export const loadAllFonts = () => loadFonts();
export async function renderToCanvas(s, A, W, H) {
  await ensureFonts(s);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  if (s.fmt === 'jpg') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); }
  renderCard(x, W, H, s, A);
  return c;
}
export const toBlob = (c, fmt, q = 92) => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Export failed — try a smaller size'))), fmt === 'jpg' ? 'image/jpeg' : 'image/png', q / 100));
export const fileName = (s, fmt) => ((s.name || 'double-drop-card').replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'double-drop-card') + '.' + fmt;
export function download(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export async function copyImage(blob) {
  if (!navigator.clipboard || !window.ClipboardItem) throw new Error('এই ব্রাউজারে কপি সাপোর্ট নেই');
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}
export const canShareFiles = () => { try { return !!navigator.canShare && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }); } catch { return false; } };
export const shareImage = (blob, name) => navigator.share({ files: [new File([blob], name, { type: blob.type })], title: name });
export { TEMPLATES };
