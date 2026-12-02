// Common social image sizes. These are presets, not guarantees of platform acceptance.
// Each size is listed once with the platforms it is commonly used for.
export const PRESETS = [
  ['Square 1080×1080 — Facebook, WhatsApp, Instagram (default)', 1080, 1080],
  ['Portrait 1080×1350 — Facebook, WhatsApp, Instagram', 1080, 1350],
  ['Story / Status 1080×1920 — WhatsApp, Instagram', 1080, 1920],
  ['Landscape 1200×630 — Facebook link/post', 1200, 630],
  ['Large square 1200×1200 — Universal', 1200, 1200],
  ['Large square 1600×1600 — Universal', 1600, 1600],
];
export const sizeOptions = () => PRESETS.map(([n, w, h]) => `<option value="${w}x${h}">${n}</option>`).join('') + '<option value="custom">Custom size…</option>';
export const clampDim = (n) => Math.min(4000, Math.max(200, Math.round(+n) || 1080));
export function getSize(s) {
  if (s.size === 'custom') return [clampDim(s.cw), clampDim(s.ch)];
  const [w, h] = s.size.split('x').map(Number);
  return [clampDim(w), clampDim(h)];
}
