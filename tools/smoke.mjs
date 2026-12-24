// Does the built game start? Opens dist/ in headless Chrome and waits until the map is read and the town is being built, which needs no graphics card. For the pull request checks: the real tests (tools/test.mjs) want one.
//   npm run build && node tools/smoke.mjs [seconds]
import fs from 'node:fs'; import path from 'node:path'; import { open } from './chrome.mjs'; import { serve, ROOT } from './serve.mjs';
const dist = path.join(ROOT, 'dist'), most = (+process.argv[2] || 90) * 1000; if (!fs.existsSync(path.join(dist, 'index.html'))) { console.error('no dist/: run npm run build first'); process.exit(2); }
const s = await serve(dist), g = await open('about:blank', { w: 480, h: 300 }), lost = [], said = [], t0 = Date.now(); let ok = false;
const here = `http://127.0.0.1:${s.port}/`; g.p.on('response', r => { if (r.url().startsWith(here) && r.status() >= 400) lost.push(r.status() + ' ' + r.url().slice(here.length - 1)); });
await g.p.goto(here + 'index.html');
const bad = () => [...lost, ...g.errors.filter(e => e.startsWith('page:'))];
while (Date.now() - t0 < most && !ok && !bad().length) {
  const now = await g.p.evaluate(() => ({ ride: !!window.LDN, err: document.querySelector('.err')?.textContent, text: document.querySelector('.load p')?.textContent })).catch(() => ({}));
  if (now.err) lost.push('the page says: ' + now.err); if (now.text && now.text !== said.at(-1)) { said.push(now.text); console.log(((Date.now() - t0) / 1000).toFixed(1) + ' s', now.text); }
  ok = now.ride || said.includes('Setting out the docks'); await new Promise(r => setTimeout(r, 100));
}
const wrong = bad(); console.log(wrong.length ? 'BAD\n' + wrong.join('\n') : ok ? 'the game starts' : 'BAD: still loading after ' + most / 1000 + ' s');
await Promise.race([g.close(), new Promise(r => setTimeout(r, 3000))]); s.close(); process.exit(ok && !wrong.length ? 0 : 1);
