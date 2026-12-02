// Brand presets: metadata + small logo (data URL) kept in localStorage.
import { ls } from './storage.js';
import { sanitizeState, uid } from './customization.js';
const KEYS = ['portal', 'url', 'font', 'weight', 'footerText', 'dateFmt', 'logoPos', 'logoSize', 'logoBg', 'showLogo', 'tpl', 'colors'];
export const list = () => (Array.isArray(ls.get('presets', [])) ? ls.get('presets', []) : []);
export const save = (arr) => ls.set('presets', arr);
const pick = (s) => Object.fromEntries(KEYS.map((k) => [k, s[k]]));
export const create = (name, s, logo) => ({ id: uid(), name: String(name).slice(0, 60), logo: logo || '', data: pick(s), isDefault: false });
export const cleanData = (d) => pick(sanitizeState(d));
export function importText(text) {
  const j = JSON.parse(text);
  const arr = Array.isArray(j.presets) ? j.presets : j && j.data ? [j] : [];
  return arr.slice(0, 50).map((p) => ({
    id: uid(), name: String(p.name || 'Imported').slice(0, 60), isDefault: false, data: cleanData(p.data),
    logo: typeof p.logo === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(p.logo) ? p.logo : '',
  }));
}
export const exportText = (arr) => JSON.stringify({ app: 'double-drop-card', type: 'brand-presets', version: 1, presets: arr }, null, 2);
