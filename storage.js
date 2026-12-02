// localStorage (small metadata) + IndexedDB (designs with image blobs).
const DB = 'double-drop-card', ST = 'designs';
const open = () => new Promise((res, rej) => {
  if (!window.indexedDB) return rej(new Error('IndexedDB unavailable'));
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: 'id' });
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const tx = async (mode, fn) => {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction(ST, mode); const r = fn(t.objectStore(ST));
    t.oncomplete = () => { db.close(); res(r && r.result); };
    t.onerror = t.onabort = () => rej(t.error);
  });
};
export const putDesign = (d) => tx('readwrite', (s) => s.put(d));
export const getDesign = (id) => tx('readonly', (s) => s.get(id));
export const allDesigns = () => tx('readonly', (s) => s.getAll());
export const delDesign = (id) => tx('readwrite', (s) => s.delete(id));
export const clearDesigns = () => tx('readwrite', (s) => s.clear());
export const ls = {
  get(k, d) { try { const v = localStorage.getItem('ddc.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ddc.' + k, JSON.stringify(v)); return true; } catch { return false; } },
  clearAll() { try { Object.keys(localStorage).filter((k) => k.startsWith('ddc.')).forEach((k) => localStorage.removeItem(k)); } catch { /* */ } },
};
export async function clearAllData() { try { await clearDesigns(); } catch { /* */ } ls.clearAll(); }
