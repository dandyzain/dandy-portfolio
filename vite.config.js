import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// pdf.js fetches CMap files by name at runtime. Serve the copies that ship with
// pdfjs-dist from this origin (dev server and build output), not from a CDN.
const CMAP_DIR = fileURLToPath(new URL('./node_modules/pdfjs-dist/cmaps/', import.meta.url));
const CMAP_PATH = '/pdfjs/cmaps/';

function pdfjsCMaps() {
  return {
    name: 'pdfjs-cmaps',
    configureServer(server) {
      server.middlewares.use(CMAP_PATH, (req, res, next) => {
        let name;
        try {
          name = decodeURIComponent((req.url || '').split('?')[0].replace(/^\//, ''));
        } catch {
          return next();
        }
        const file = join(CMAP_DIR, name);
        if (!file.startsWith(CMAP_DIR) || !existsSync(file) || !statSync(file).isFile()) return next();
        res.setHeader('Content-Type', 'application/octet-stream');
        res.end(readFileSync(file));
      });
    },
    generateBundle() {
      for (const name of readdirSync(CMAP_DIR)) {
        this.emitFile({ type: 'asset', fileName: `pdfjs/cmaps/${name}`, source: readFileSync(join(CMAP_DIR, name)) });
      }
    },
  };
}

// The hero's lead paragraph is the LCP element on phones and uses this family (Latin
// subset). Preloading it lets the paragraph paint in its final face on first render.
// Without it, the font swaps in a moment later and reflows the paragraph (CLS).
const LEAD_FONT_FILE = /^plus-jakarta-sans-latin-wght-normal-.*\.woff2$/;

function preloadLeadFont() {
  return {
    name: 'preload-lead-font',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const files = Object.keys(ctx.bundle || {}).filter((f) => LEAD_FONT_FILE.test(f.split('/').pop()));
        return {
          html,
          tags: files.map((f) => ({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '', href: `/${f}` },
            injectTo: 'head',
          })),
        };
      },
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), pdfjsCMaps(), preloadLeadFont()],
  server: {
    port: 3000,
    open: false,
  },
  build: {
    rollupOptions: {
      output: {
        // Libraries change far less often than content: keep them in their own
        // long-cached chunks so a copy edit doesn't re-download React/Framer.
        manualChunks: {
          react: ['react', 'react-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
