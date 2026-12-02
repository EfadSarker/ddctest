// Editor state defaults, validation and constants.
export const FONTS = ['Hind Siliguri', 'Noto Sans Bengali', 'Noto Serif Bengali', 'Baloo Da 2', 'Anek Bangla'];
export const CATEGORIES = ['বাংলাদেশ', 'আন্তর্জাতিক', 'রাজনীতি', 'খেলাধুলা', 'বিনোদন', 'অর্থনীতি', 'প্রযুক্তি', 'অন্যান্য'];
export const SAMPLES = [
  'এখানে আপনার সংবাদের শিরোনাম লিখুন, দীর্ঘ হলেও কার্ডে স্বয়ংক্রিয়ভাবে সুন্দরভাবে বসে যাবে',
  'রাজধানীতে তিন দিনব্যাপী আন্তর্জাতিক বইমেলা শুরু হচ্ছে আগামীকাল',
  'বিদ্যুৎ ও জ্বালানি খাতে নতুন প্রকল্পের উদ্বোধন করলেন প্রধান অতিথি',
  'Dhaka Metro Rail extends service hours from next week',
  'প্রযুক্তি খাতে নতুন বিনিয়োগ: তরুণ উদ্যোক্তাদের জন্য সুখবর',
];
export const COLOR_KEYS = ['primary', 'secondary', 'text', 'bg', 'footerBg', 'footerText'];
export const RANGES = {
  fontSize: [16, 300], maxLines: [1, 12], lh: [0.9, 2], ls: [-5, 20], zoom: [1, 4], imgX: [-1, 1], imgY: [-1, 1],
  rot: [-180, 180], bright: [20, 200], contrast: [20, 200], sat: [0, 250], blur: [0, 20], overlay: [0, 90],
  radius: [0, 120], border: [0, 60], logoSize: [40, 250], quality: [40, 100], cw: [200, 4000], ch: [200, 4000],
};
export const DEFAULT = {
  tpl: 'breaking-red', headline: SAMPLES[0], portal: '', url: '', date: '', dateFmt: 'bn', showDate: true, showUrl: true,
  showLogo: true, category: '', location: '', credit: '', desc: '', footerText: '', footer: true,
  font: '', weight: 700, auto: true, fontSize: 84, maxLines: 6, lh: 1.25, ls: 0, align: '', cta: '', shadow: false,
  zoom: 1, imgX: 0, imgY: 0, rot: 0, bright: 100, contrast: 100, sat: 100, blur: 0, overlay: 0, radius: 0, border: 0,
  logoSize: 100, logoPos: 'fl', logoBg: false, size: '1080x1080', cw: 1080, ch: 1080, fmt: 'png', quality: 92,
  name: '', colors: {},
};
const ENUMS = { align: ['', 'left', 'center', 'right'], logoPos: ['fl', 'fr', 'tl', 'tr'], fmt: ['png', 'jpg'], dateFmt: ['bn', 'en'], weight: [400, 700] };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** Whitelist + clamp every field; used for imports, presets and history. Never trusts input. */
export function sanitizeState(o) {
  const out = { ...DEFAULT, colors: {} };
  if (!o || typeof o !== 'object') return out;
  for (const k of Object.keys(DEFAULT)) {
    if (k === 'colors') continue;
    const d = DEFAULT[k], v = o[k];
    if (typeof v !== typeof d) continue;
    if (typeof d === 'number') {
      if (!Number.isFinite(v)) continue;
      const r = RANGES[k];
      out[k] = r ? Math.min(r[1], Math.max(r[0], v)) : v;
    } else if (typeof d === 'string') out[k] = v.slice(0, k === 'headline' || k === 'desc' ? 2000 : 200);
    else out[k] = v;
  }
  for (const k in ENUMS) if (!ENUMS[k].includes(out[k])) out[k] = DEFAULT[k];
  if (out.font && !FONTS.includes(out.font)) out.font = '';
  if (!/^\d{3,4}x\d{3,4}$/.test(out.size) && out.size !== 'custom') out.size = DEFAULT.size;
  if (o.colors && typeof o.colors === 'object')
    for (const k of COLOR_KEYS) if (typeof o.colors[k] === 'string' && /^#[0-9a-f]{6}$/i.test(o.colors[k])) out.colors[k] = o.colors[k];
  return out;
}
export const sampleState = (tpl) => ({ ...DEFAULT, colors: {}, tpl, portal: 'আপনার নিউজ পোর্টাল', url: 'www.yourportal.com' });
