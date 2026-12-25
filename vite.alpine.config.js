// The mountain by itself: npm run alpine (play), npm run alpine:build (a folder any free static host can serve).
import { defineConfig } from 'vite';
import { cpSync, mkdirSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const out = 'dist-alpine', catalogue = fileURLToPath(new URL('./src/alpine/catalogue.js', import.meta.url));
const DATA = ['tx-grass.webp', 'tx-gravel.webp', 'tx-gravel-h.webp', 'tx-asphalt.webp', 'tx-asphalt-h.webp', 'green-leaf.webp', 'green-tilt.webp', 'green-bark.webp', 'green-bark-h.webp', 'sky-morning.webp', 'sky-noon.webp', 'sky-golden.webp', 'sky-night.webp',
  'hero-play.json', 'hero-play.webp', 'hero-play-n.webp', 'hero-far.json', 'hero-hair.webp', 'hero-grip.json', 'hero-grip.webp', 'hero-grip-n.webp', 'hero-sleeve.json', 'hero-sleeve.webp', 'hero-sleeve-n.webp'];
export default defineConfig(({ command }) => ({
  base: './', publicDir: command === 'build' ? false : 'public', server: { port: 5200, strictPort: true, open: false }, build: { outDir: out, chunkSizeWarningLimit: 1500, rollupOptions: { input: 'alpine.html' } },
  optimizeDeps: { entries: ['alpine.html'] },
  plugins: [
    { name: 'mountain-models', enforce: 'pre', resolveId(id) { return /models\/index\.js$/.test(id) ? catalogue : null; } },
    { name: 'mountain-data', apply: 'build', closeBundle() { mkdirSync(`${out}/data`, { recursive: true }); for (const f of DATA) cpSync(`public/data/${f}`, `${out}/data/${f}`); cpSync('LICENSE', `${out}/LICENSE.txt`); renameSync(`${out}/alpine.html`, `${out}/index.html`); } },
  ],
}));
