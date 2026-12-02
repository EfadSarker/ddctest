export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function toast(msg, kind = 'ok') {
  let box = $('#toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('role', 'status'); document.body.append(box); }
  const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg; box.append(t);
  setTimeout(() => t.remove(), 3400);
}
export function dialog(node, title) {
  const d = document.createElement('dialog'); d.className = 'dlg';
  const h = document.createElement('div'); h.className = 'dlg-h';
  const b = document.createElement('b'); b.textContent = title || '';
  const x = document.createElement('button'); x.className = 'ico'; x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'বন্ধ করুন'); x.onclick = () => d.close();
  h.append(b, x); d.append(h, node);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  document.body.append(d); d.showModal(); return d;
}
export const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const k in attrs) k === 'text' ? (e.textContent = attrs[k]) : e.setAttribute(k, attrs[k]); e.append(...kids); return e; };
