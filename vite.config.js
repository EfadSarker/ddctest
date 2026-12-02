import { defineConfig } from 'vite';
import { resolve } from 'path';

// Set SITE_URL (e.g. in Vercel > Settings > Environment Variables) to your real domain.
const SITE = (process.env.SITE_URL || 'https://your-domain.example').replace(/\/$/, '');
const pages = ['index', 'editor', 'templates', 'designs', 'about', 'privacy', 'terms', '404'];

const siteUrl = () => ({
  name: 'site-url',
  transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', SITE),
  generateBundle() {
    const urls = pages.filter((p) => p !== '404')
      .map((p) => `<url><loc>${SITE}/${p === 'index' ? '' : p + '.html'}</loc></url>`).join('\n');
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` });
    this.emitFile({ type: 'asset', fileName: 'robots.txt',
      source: `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n` });
  },
});

export default defineConfig({
  plugins: [siteUrl()],
  build: {
    outDir: 'dist',
    rollupOptions: { input: Object.fromEntries(pages.map((p) => [p, resolve(__dirname, p + '.html')])) },
  },
});
