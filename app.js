import '../css/fonts.css';
import '../css/style.css';
import { createIcons, LayoutTemplate, Languages, Maximize, Palette, Eye, SlidersHorizontal, Share2, Download, HardDrive, UserX, Menu, X, Undo2, Redo2, Save, Star, Search, Copy, Trash2, Plus, ZoomIn, ZoomOut, Expand, Shuffle, Pencil, FileJson, Keyboard, CircleHelp, Upload, Image, Type, Columns2, Grid2x2, List, Pointer } from 'lucide';

const ICONS = { LayoutTemplate, Languages, Maximize, Palette, Eye, SlidersHorizontal, Share2, Download, HardDrive, UserX, Menu, X, Undo2, Redo2, Save, Star, Search, Copy, Trash2, Plus, ZoomIn, ZoomOut, Expand, Shuffle, Pencil, FileJson, Keyboard, CircleHelp, Upload, Image, Type, Columns2, Grid2x2, List, Pointer };
export const icons = () => createIcons({ icons: ICONS });

const LOGO = '<svg viewBox="0 0 96 72" width="38" height="29" aria-hidden="true"><path fill="#b80c10" d="M34 4C34 4 10 34 10 48a24 24 0 0 0 48 0C58 34 34 4 34 4z"/><path fill="#000" d="M68 24C68 24 52 44 52 54a16 16 0 0 0 32 0C84 44 68 24 68 24z"/><path fill="#fff" fill-opacity=".85" d="M24 46a10 10 0 0 0 7 10 10 10 0 0 1-7-10z"/></svg>';
const page = document.body.dataset.page;
const NAV = [['index.html', 'হোম', 'home'], ['templates.html', 'টেমপ্লেট', 'templates'], ['designs.html', 'আমার ডিজাইন', 'designs'], ['index.html#features', 'ফিচার', ''], ['about.html', 'সম্পর্কে ও সাহায্য', 'about']];

function chrome() {
  const h = document.getElementById('app-header');
  if (h) {
    h.innerHTML = `<header class="nav"><a class="brand" href="index.html">${LOGO}<span>Double Drop Card</span></a>
      <button class="burger ico" aria-label="মেনু" aria-expanded="false"><i data-lucide="menu"></i></button>
      <nav aria-label="প্রধান মেনু">${NAV.map(([u, t, k]) => `<a href="${u}"${k && k === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="btn pri sm" href="editor.html">কার্ড তৈরি করুন</a></nav></header>`;
    const b = h.querySelector('.burger');
    b.addEventListener('click', () => { const o = h.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
  }
  const f = document.getElementById('app-footer');
  if (f) f.innerHTML = `<footer class="foot"><div class="wrap foot-grid">
    <div><a class="brand" href="index.html">${LOGO}<span>Double Drop Card</span></a><p>Professional Bangla News Cards in Seconds. ব্রাউজারেই তৈরি, আপনার ছবি কোথাও আপলোড হয় না।</p></div>
    <div><b>নেভিগেশন</b><a href="index.html">হোম</a><a href="editor.html">কার্ড তৈরি</a><a href="templates.html">টেমপ্লেট</a><a href="designs.html">আমার ডিজাইন</a></div>
    <div><b>ফিচার</b><a href="index.html#features">সব ফিচার</a><a href="about.html#how">কীভাবে কাজ করে</a><a href="about.html#help">সাহায্য</a></div>
    <div><b>আইনি</b><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms &amp; Conditions</a></div></div>
    <div class="wrap copy">© ${new Date().getFullYear()} Double Drop Card. সর্বস্বত্ব সংরক্ষিত।</div></footer>`;
}
chrome();
icons();
if (page === 'home') import('./pages.js').then((m) => m.home());
if (page === 'templates') import('./pages.js').then((m) => m.gallery());
if (page === 'designs') import('./designs.js').then((m) => m.init());
if (page === 'editor') import('./editor.js').then((m) => m.init());
