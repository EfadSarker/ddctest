// Node smoke test: renders every template with real Bangla fonts to PNG (dev only).
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import fs from 'fs';
import { TEMPLATES, renderCard } from '../src/js/templates.js';
import { sampleState, SAMPLES } from '../src/js/customization.js';
const fam = { 'hind-siliguri': 'Hind Siliguri', 'noto-sans-bengali': 'Noto Sans Bengali', 'noto-serif-bengali': 'Noto Serif Bengali', 'baloo-da-2': 'Baloo Da 2', 'anek-bangla': 'Anek Bangla' };
for (const [d, n] of Object.entries(fam)) for (const w of [400, 700]) {
  const f = `node_modules/@fontsource/${d}/files/${d}-bengali-${w}-normal.woff2`;
  if (fs.existsSync(f)) GlobalFonts.registerFromPath(f, n); else console.log('missing', f);
}
const [W, H] = (process.argv[2] || '1080x1080').split('x').map(Number);
const out = process.argv[3] || '/tmp/out';
const only = process.argv[4];
const photo = process.env.PHOTO ? await loadImage(process.env.PHOTO) : null;
const logo = process.env.LOGO ? await loadImage(process.env.LOGO) : null;
for (const t of TEMPLATES) {
  if (only && t.id !== only) continue;
  const c = createCanvas(W, H), x = c.getContext('2d');
  const s = { ...sampleState(t.id), headline: process.env.HL || SAMPLES[0], category: process.env.CAT || '' };
  const r = renderCard(x, W, H, s, { photo, logo });
  console.log(t.id, r.status, r.size, r.lines);
  fs.writeFileSync(`${out}/${t.id}.png`, c.toBuffer('image/png'));
}
