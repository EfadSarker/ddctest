import { allDesigns, delDesign, clearDesigns, putDesign } from './storage.js';
import { getTpl } from './templates.js';
import { sanitizeState, uid } from './customization.js';
import { blobToImg, renderToCanvas, toBlob, download, fileName } from './export.js';
import { getSize } from './social-export.js';
import { $, toast } from './ui.js';
import { icons } from './app.js';

export async function init() {
  let items = [], q = '', sort = 'new', view = 'grid';
  try { items = await allDesigns(); } catch { $('#dlist').innerHTML = '<p class="empty">এই ব্রাউজারে ডিজাইন সংরক্ষণ সাপোর্ট নেই (প্রাইভেট মোড হতে পারে)।</p>'; return; }
  const list = $('#dlist');
  const render = () => {
    const rows = items.filter((d) => (d.headline + (d.name || '')).toLowerCase().includes(q)).sort((a, b) => sort === 'new' ? b.updatedAt - a.updatedAt : sort === 'old' ? a.updatedAt - b.updatedAt : (a.headline || '').localeCompare(b.headline || ''));
    list.className = 'dlist ' + view; list.textContent = '';
    $('#dempty').hidden = items.length > 0; $('#dtools').hidden = !items.length;
    for (const d of rows) {
      const card = document.createElement('article'); card.className = 'dcard';
      const img = new Image(); img.alt = 'ডিজাইনের থাম্বনেইল'; img.src = /^data:image\//.test(d.thumb || '') ? d.thumb : '';
      const info = document.createElement('div'); info.className = 'dinfo';
      const h = document.createElement('b'); h.textContent = (d.headline || 'শিরোনাম নেই').slice(0, 90);
      const m = document.createElement('small'); m.textContent = `${getTpl(d.tpl).name} · ${new Date(d.updatedAt).toLocaleDateString('bn-BD')}`;
      const bt = document.createElement('div'); bt.className = 'tbtns';
      const mk = (t, fn, cls = 'btn sm') => { const b = document.createElement('button'); b.className = cls; b.type = 'button'; b.textContent = t; b.onclick = fn; return b; };
      const edit = document.createElement('a'); edit.className = 'btn pri sm'; edit.href = 'editor.html?design=' + encodeURIComponent(d.id); edit.textContent = 'এডিট';
      bt.append(edit,
        mk('ডুপ্লিকেট', async () => { await putDesign({ ...d, id: uid(), createdAt: Date.now(), updatedAt: Date.now() }); items = await allDesigns(); render(); toast('ডুপ্লিকেট হয়েছে'); }),
        mk('ডাউনলোড', async () => {
          try {
            const s = sanitizeState(d.state); const A = { photo: d.photo ? await blobToImg(d.photo) : null, logo: d.logo ? await blobToImg(d.logo) : null };
            const [W, H] = getSize(s); const blob = await toBlob(await renderToCanvas(s, A, W, H), s.fmt, s.quality); download(blob, fileName(s, s.fmt));
          } catch (e) { toast(e.message, 'err'); }
        }),
        mk('মুছুন', async () => { if (!confirm('এই ডিজাইনটি মুছে ফেলবেন?')) return; await delDesign(d.id); items = items.filter((x) => x.id !== d.id); render(); }, 'btn sm danger'));
      info.append(h, m, bt); card.append(img, info); list.append(card);
    }
    icons();
  };
  $('#dq').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); render(); });
  $('#dsort').addEventListener('change', (e) => { sort = e.target.value; render(); });
  $('#dview').addEventListener('click', () => { view = view === 'grid' ? 'rows' : 'grid'; render(); });
  $('#dclear').addEventListener('click', async () => { if (!confirm('সব সংরক্ষিত ডিজাইন মুছে যাবে। নিশ্চিত?')) return; await clearDesigns(); items = []; render(); });
  render();
}
