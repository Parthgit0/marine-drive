// Marine Drive by itself: npm run marine (play), npm run marine:build (a folder any free static host can serve).
import { defineConfig } from 'vite';
import { cpSync, mkdirSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const out = 'dist-marine', catalogue = fileURLToPath(new URL('./src/marine/models.js', import.meta.url));
const cars = ['car_small', 'car_hatch', 'car_suv', 'car_saloon', 'white_van'].flatMap(c => [`m/${c}.car.json`, `m/${c}_far.car.json`]);
const DATA = ['tx-asphalt.webp', 'tx-paving.webp', 'green-leaf.webp', 'green-tilt.webp', 'green-bark.webp', 'green-bark-h.webp', 'sky-morning.webp', 'sky-noon.webp', 'sky-golden.webp', 'sky-night.webp', 'sky-rain.webp',
  'riders.webp', 'hero-play.json', 'hero-play.webp', 'hero-play-n.webp', 'hero-far.json', 'hero-hair.webp', 'hero-grip.json', 'hero-grip.webp', 'hero-grip-n.webp', 'hero-sleeve.json', 'hero-sleeve.webp', 'hero-sleeve-n.webp',
  ...cars, 'm/british_saloon.json', 'm/british_saloon_far.json', ...['student_f', 'student_m', 'shopper_woman', 'office_man', 'tourist_woman', 'old_man', 'runner_woman', 'runner_man'].map(p => `people/${p}.json`)];
export default defineConfig(({ command }) => ({
  base: './', publicDir: command === 'build' ? false : 'public', server: { port: 5201, strictPort: true, open: false }, build: { outDir: out, chunkSizeWarningLimit: 1500, rollupOptions: { input: 'marine.html' } },
  optimizeDeps: { entries: ['marine.html'] },
  plugins: [
    { name: 'marine-models', enforce: 'pre', resolveId(id) { return /models\/index\.js$/.test(id) ? catalogue : null; } },
    { name: 'marine-data', apply: 'build', closeBundle() { mkdirSync(`${out}/data`, { recursive: true }); for (const f of DATA) cpSync(`public/data/${f}`, `${out}/data/${f}`); cpSync('LICENSE', `${out}/LICENSE.txt`); renameSync(`${out}/marine.html`, `${out}/index.html`); } },
  ],
}));
