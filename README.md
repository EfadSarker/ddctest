# Double Drop Card

Professional Bangla news photo cards in seconds. A static, privacy-friendly web app (Vite + vanilla JS) — no backend, no login, no API keys. Everything (editing, saving, exporting) runs in the browser.

## Features
- Editor with live preview, Quick mode (default) and Advanced mode; mobile layout with tabs and a bottom Download bar
- 26 templates: the original 20 plus 6 news-portal-style layouts (textured red centre, cream campus card with two-tone headline, navy two-tone, photo + call-to-action, date-pill white card, navy badge portrait). Built from 8 composition engines × distinct palettes, fonts, chips and ratios, gallery with search, categories, favourites and recently used
- Smart headline auto-fit using the real loaded Bangla fonts; grapheme-safe wrapping; never truncates text; status indicator (fits / adjusted / needs attention)
- 5 bundled Bangla fonts (Hind Siliguri, Noto Sans Bengali, Noto Serif Bengali, Baloo Da 2, Anek Bangla — SIL OFL, via `@fontsource`)
- Brand presets (create, update, rename, duplicate, delete, default, JSON export/import/backup)
- Photo: drag & drop, drag-to-reposition, scroll-to-zoom, rotate, brightness/contrast/saturation/blur/overlay/radius
- Social sizes (Facebook, WhatsApp, Instagram presets) with layout that adapts to square / portrait / story / landscape, plus custom size (200–4000 px)
- PNG/JPG export, quality slider, file name, preview, copy to clipboard, native share (where supported)
- Undo/redo (Ctrl+Z / Ctrl+Y), Save (Ctrl+S), Download (Ctrl+E), design JSON import/export, My Designs page, clear-all-data

## Local development
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs dist/
npm run preview    # serve the production build
# Optional dev checks (not needed for deployment):
npm i --no-save @napi-rs/canvas jsdom
npm run test:render   # renders every template to /tmp/out with the real fonts
npm run test:dom      # clicks through editor/gallery/home in jsdom and fails on any runtime error
```

## Deploy to Vercel
1. Create a GitHub repository and push this folder (`git init && git add . && git commit -m "Double Drop Card" && git remote add origin <url> && git push -u origin main`).
2. Open https://vercel.com/ and sign in with GitHub.
3. **Add New → Project**, import the repository.
4. Settings are read from `vercel.json` (Framework: Vite, Build: `npm run build`, Output: `dist`, Install: `npm install`).
5. Click **Deploy** and open the generated URL.

### Domain and SEO
No domain is hard-coded. Canonical/Open Graph URLs use the placeholder `https://your-domain.example`. In Vercel → Project → Settings → Environment Variables add `SITE_URL=https://your-real-domain` and redeploy; the build rewrites page URLs and generates `sitemap.xml` and `robots.txt` from it.
Custom domain: Project → Settings → Domains → Add → set the DNS records Vercel shows (A/CNAME) at your registrar → wait for verification; HTTPS is issued automatically.

## User guide
1. Upload a photo (or drop one anywhere on the editor). Drag the preview to reposition, scroll to zoom.
2. Type the headline. Auto Fit sizes it; turn it off in Advanced mode for a manual size.
3. Pick or save a Brand Preset (name, URL, logo, colours, footer, template).
4. Choose a template on the right. Your content is kept when switching.
5. In Export choose a size, PNG/JPG and quality, then Download.
6. Save stores the design in this browser (My Designs). Use *Export design JSON* for backups.

## Known limitations
- Saved designs/presets live only in the browser; clearing site data deletes them.
- Brand preset logos are stored as small data URLs in localStorage (not IndexedDB).
- Photo filters (brightness, contrast, saturation, blur) use `CanvasRenderingContext2D.filter`, which Safari/iOS may ignore; layout and text still export correctly there.
- Undo/redo covers settings and text, not photo/logo replacement.
- Social sizes are common presets, not guarantees of platform acceptance.
