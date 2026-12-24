// Clay pictures of a distance function, without a browser. Used while sculpting: node tools/hero/clay.mjs <part> [out.png] ["az,el,scale,cx,cy,cz" ...]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url'; import os from 'node:os';
const D = Math.PI / 180;
if (isMainThread) {
  const [part, out = `work/hero/${part}.png`, ...v] = process.argv.slice(2), sharp = (await import('sharp')).default, mod = await import(`./${part}.mjs`), views = v.length ? v.map(q => q.split(',').map(Number)) : mod.views, S = +(process.env.S || 460), n = Math.max(2, os.cpus().length - 2), W = [...Array(n)].map((_, i) => new Worker(fileURLToPath(import.meta.url), { workerData: { part, views, S, i, n } }));
  const buf = views.map(() => Buffer.alloc(S * S * 3)); await Promise.all(W.map(w => new Promise((ok, no) => { w.on('error', no); w.on('message', m => { if (m.done) return ok(); for (let x = 0; x < S; x++) for (let c = 0; c < 3; c++) buf[m.v][(m.y * S + x) * 3 + c] = m.row[x * 3 + c]; }); })));
  const cols = Math.min(4, views.length), rows = Math.ceil(views.length / cols); await sharp({ create: { width: cols * S, height: rows * S, channels: 3, background: '#222' } }).composite(buf.map((b, i) => ({ input: b, raw: { width: S, height: S, channels: 3 }, left: i % cols * S, top: Math.floor(i / cols) * S }))).png().toFile(out); console.log(out); process.exit();
}
const { part, views, S, i: me, n } = workerData, mod = await import(`./${part}.mjs`), f = mod.clay || mod.sdf, tint = mod.tint;
for (let v = 0; v < views.length; v++) { // az 0 looks at the face (front is +z here), positive turns to her left
  const [az, el, sc, cx, cy, cz, lens = 8] = views[v], ca = Math.cos(az * D), sa = Math.sin(az * D), ce = Math.cos(el * D), se = Math.sin(el * D), F = [-sa * ce, -se, -ca * ce], R = [ca, 0, -sa], U = [-sa * se, ce, -ca * se], dist = sc * lens;
  for (let y = me; y < S; y += n) { const row = new Uint8Array(S * 3); for (let x = 0; x < S; x++) {
    const px = ((x + .5) / S * 2 - 1) / lens, py = (1 - (y + .5) / S * 2) / lens; let d = [F[0] + R[0] * px + U[0] * py, F[1] + U[1] * py, F[2] + R[2] * px + U[2] * py]; const l = Math.hypot(...d); d = d.map(q => q / l); const o = [cx - F[0] * dist, cy - F[1] * dist, cz - F[2] * dist]; let t = dist - sc * 1.9, hit = false; const eps = sc * .0004;
    for (let i = 0; i < 160; i++) { const q = f(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t); if (q < eps) { hit = true; break; } t += q * .75; if (t > dist + sc * 2.2) break; }
    let c = [46, 50, 56]; if (hit) { const p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t], e = sc * .0012, g = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)], m = Math.hypot(...g) || 1, N = g.map(q => q / m); let ao = 0; for (let k = 1; k <= 4; k++) { const h = sc * .025 * k; ao += Math.max(0, h - f(p[0] + N[0] * h, p[1] + N[1] * h, p[2] + N[2] * h)) / h; } ao = Math.max(.15, 1 - ao * .3);
      const L = [R[0] * -.5 + U[0] * .62 - F[0] * .6, U[1] * .62 - F[1] * .6, R[2] * -.5 + U[2] * .62 - F[2] * .6], ll = Math.hypot(...L), nl = Math.max(0, (N[0] * L[0] + N[1] * L[1] + N[2] * L[2]) / ll); let sh = 1; { let s = sc * .02; for (let i = 0; i < 26; i++) { const q = f(p[0] + L[0] / ll * s, p[1] + L[1] / ll * s, p[2] + L[2] / ll * s); sh = Math.min(sh, 10 * q / s); if (sh < 0) { sh = 0; break; } s += Math.max(q, sc * .01); if (s > sc * 1.2) break; } sh = Math.max(0, sh); }
      const H = [L[0] / ll - d[0], L[1] / ll - d[1], L[2] / ll - d[2]], hl = Math.hypot(...H), sp = Math.pow(Math.max(0, (N[0] * H[0] + N[1] * H[1] + N[2] * H[2]) / hl), 40) * .25 * sh, k = tint ? tint(...p, N) : [.62, .52, .46], li = nl * sh * 1.05 + (.42 + .22 * N[1]) * ao; c = k.map(q => 255 * Math.pow(Math.min(1, q * li + sp), 1 / 1.6)); }
    row.set(c, x * 3); } parentPort.postMessage({ v, y, row }); }
}
parentPort.postMessage({ done: 1 });
