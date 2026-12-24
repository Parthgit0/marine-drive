// Draws the wall surfaces: brickwork in Flemish bond, Portland stone ashlar, and the marks that weather leaves on any wall.
//   node tools/walls-bake.mjs [preview.png]     -> public/data/wall-{brick,stone,wear}.webp, grey pictures of 2048 x 1024 one under another (src/facade/surface.js)
import path from 'node:path'; import sharp from 'sharp'; import { ROOT } from './serve.mjs';
const W = 2048, H = 1024, N = W * H, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hash = (i, j) => { let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/** Value noise that tiles: fx, fy cells over the picture. */
const vn = (x, y, fx, fy, s) => { const u = x / W * fx, v = y / H * fy, i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const g = (p, q) => hash(((p % fx) + fx) % fx + s * 131, ((q % fy) + fy) % fy + s * 57); return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
const fbm = (x, y, fx, fy, s, n = 4) => { let t = 0, a = .5, m = 0; for (let k = 0; k < n; k++) { t += a * vn(x, y, fx << k, fy << k, s + k); m += a; a *= .55; } return t / m; };
const plane = () => new Float32Array(N), save = async (name, L, q) => { const d = Buffer.alloc(N * L.length); L.forEach((p, k) => { for (let i = 0; i < N; i++) d[k * N + i] = clamp(p[i]) * 255; }); const f = path.join(ROOT, `public/data/wall-${name}.webp`); const r = await sharp(d, { raw: { width: W, height: H * L.length, channels: 1 } }).webp({ quality: q, effort: 6 }).toFile(f); console.log(name, L.length, 'planes', Math.round(r.size / 1024), 'KB'); return L; };
const out = {};
{ // ---- brick: 5.4 x 2.4 m, 16 pairs of stretcher and header by 32 courses; 379 px to the metre
  const tone = plane(), a = plane(), b = plane(), mask = plane(), hgt = plane(), P = 128, C = 32;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, wob = (vn(x, y, 24, 6, 90) - .5) * 5, yy = (y + wob + H) % H, c = Math.floor(yy / C), off = c & 1 ? 64 : 0, u = (x + off + (hash(c, 91) - .5) * 5 + W) % W, k = Math.floor(u / P), r = u - k * P, head = r > 85.3, id = c * 64 + k * 2 + (head ? 1 : 0), bw = head ? 42.7 : 85.3, bx = head ? r - 85.3 : r, by = yy - c * C;
    // each brick sits a little its own way: size, height, tilt
    const jx = (hash(id, 1) - .5) * 2.4, jy = (hash(id, 2) - .5) * 1.6, tl = (hash(id, 3) - .5) * .022, w2 = bw / 2 - 2 - hash(id, 4) * 1.3, h2 = C / 2 - 2 - hash(id, 5) * 1.1, X = Math.abs(bx - bw / 2 - jx), Y = Math.abs(by - C / 2 - jy - (bx - bw / 2) * tl), e = (fbm(x, y, 128, 64, 10, 3) - .5) * 4.2, rr = 3 + 2.5 * hash(id, 6), qx = Math.max(0, X - w2 + rr), qy = Math.max(0, Y - h2 + rr), d = rr - Math.hypot(qx, qy) + Math.min(0, Math.max(X - w2 + rr, Y - h2 + rr)) * -1 * 0 + (qx || qy ? 0 : Math.min(w2 - rr - X, h2 - rr - Y) + 0) + e; // how far inside the brick
    const chip = sm(.6, .75, fbm(x, y, 90, 45, 21, 3)) * sm(.6, .9, hash(id, 7)) * 9, m = sm(-.8, 1.1, d - chip * (hash(id, 8) > .75 ? 1 : 0)), g = fbm(x, y, 220, 110, 30, 3), f = hash(x + 5, y * 3 + 7), fold = Math.abs(vn(x, y, 60 + 0, 90, 40 + (id % 5)) - .5), pit = sm(.77, .85, vn(x, y, 420, 210, 50)), crease = sm(.045, .0, fold) * (hash(id, 9) > .45 ? 1 : .15);
    mask[i] = m; a[i] = hash(id, 11); b[i] = hash(id, 12); const face = .5 + (g - .5) * .62 + (f - .5) * .1 - pit * .24 - crease * .16 + (vn(x, y, 40, 40, 60) - .5) * .16 - .12 * sm(6, 0, d), joint = .5 + (fbm(x, y, 300, 150, 70, 2) - .5) * .5 + (f - .5) * .2 - .2 * sm(.62, .8, vn(x, y, 32, 32, 75));
    tone[i] = face * m + joint * (1 - m); hgt[i] = m * (.62 + (hash(id, 13) - .5) * .12 + (g - .5) * .16 - pit * .12 - crease * .08 + ((bx - bw / 2) / bw) * (hash(id, 14) - .5) * .12) + (1 - m) * (.3 + (joint - .5) * .16);
  }
  out.brick = await save('brick', [tone, a, b, mask, hgt], 74);
}
{ // ---- stone: 7.2 x 3.6 m in nine courses of three heights; blocks 0.5 to 1.2 m; joints 5 mm. 284 px to the metre
  const tone = plane(), a = plane(), b = plane(), mask = plane(), hgt = plane(), hs = [128, 104, 116, 96, 128, 108, 120, 100, 124], rows = []; let y0 = 0; hs.forEach((h, c) => { const cut = []; let x = Math.floor(hash(c, 1) * 200); const s = x; while (x < W + s - 170) { cut.push(x); x += 160 + Math.floor(hash(c * 40 + cut.length, 2) * 170); } rows.push([y0, h, cut]); y0 += h; });
  for (let y = 0; y < H; y++) { let c = 0; while (c < 8 && y >= rows[c + 1][0]) c++; const [ry, rh, cut] = rows[c]; for (let x = 0; x < W; x++) {
    let u = x < cut[0] ? x + W : x, k = cut.length - 1; while (k > 0 && u < cut[k]) k--; const l = cut[k], r = k + 1 < cut.length ? cut[k + 1] : cut[0] + W, id = c * 40 + k, i = y * W + x, e = (fbm(x, y, 160, 80, 5, 3) - .5) * 1.7, d = Math.min(u - l, r - u, y - ry, ry + rh - y) - .75 + e, m = sm(-.3, 1.2, d), g = fbm(x, y, 160, 80, 10, 4), bed = fbm(x, y, 14, 120, 20 + id % 4, 3), pit = sm(.64, .74, fbm(x, y, 130, 65, 30, 3)) * sm(.45, .6, vn(x, y, 20, 10, 31)), shell = sm(.7, .76, fbm(x, y, 110, 120, 40, 2)), f = hash(x + 9, y * 5 + 1), worn = sm(9, 0, d) * vn(x, y, 50, 25, 33);
    mask[i] = m; a[i] = hash(id, 11); b[i] = hash(id, 12); tone[i] = .5 + (g - .5) * .34 + (bed - .5) * .22 + (f - .5) * .07 - pit * .2 + shell * .14 - .16 * worn; hgt[i] = m * (.6 + (hash(id, 13) - .5) * .05 + (g - .5) * .12 - pit * .16 + shell * .05 - worn * .1) + (1 - m) * .42;
  } }
  out.stone = await save('stone', [tone, a, b, mask, hgt], 74);
}
{ // ---- wear: 4 x 4 m of runs, blots, cracks and grime
  const runs = plane(), blot = plane(), crack = plane(), grit = plane(); const cols = 512, s0 = new Float32Array(W), s1 = new Float32Array(W), s2 = new Float32Array(W); for (let x = 0; x < W; x++) { s0[x] = vn(x, 0, 48, 1, 1); s1[x] = vn(x, 0, 170, 1, 2); s2[x] = vn(x, 0, cols, 1, 3); }
  const feat = []; for (let i = 0; i < 26 * 13; i++) feat.push([((i % 26) + hash(i, 70)) / 26 * W, (Math.floor(i / 26) + hash(i, 71)) / 13 * H]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, dx = Math.round((vn(x, y, 30, 24, 4) - .5) * 5), X = (x + dx + W) % W, len = vn(X, y, 170, 5, 5), fade = vn(X, y, 48, 3, 6);
    runs[i] = clamp((sm(.5, .85, s1[X]) * sm(.25, .75, len) * .75 + sm(.55, .95, s2[X]) * sm(.3, .8, len) * .4 + sm(.45, .8, s0[X]) * sm(.2, .8, fade) * .55) * (.75 + .5 * vn(x, y, 300, 60, 8)));
    blot[i] = clamp((fbm(x, y, 10, 10, 20, 7) - .5) * 1.7 + .5); grit[i] = clamp(.5 + (fbm(x, y, 256, 256, 30, 3) - .5) * 1.1 + (hash(x, y + 77) - .5) * .22 - .4 * sm(.8, .86, vn(x, y, 300, 300, 34)));
    const wx = x + (fbm(x, y, 24, 24, 40, 4) - .5) * 120, wy = y + (fbm(x, y, 24, 24, 45, 4) - .5) * 90; let d1 = 1e9, d2 = 1e9; const ci = Math.floor(wx / W * 26), cj = Math.floor(wy / H * 13); for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const I = ((ci + p) % 26 + 26) % 26, J = ((cj + q) % 13 + 13) % 13, F = feat[J * 26 + I]; let ex = Math.abs(F[0] - wx) % W, ey = Math.abs(F[1] - wy) % H; ex = Math.min(ex, W - ex) * .5; ey = Math.min(ey, H - ey); const d = Math.hypot(ex, ey); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    crack[i] = sm(2.2, .2, d2 - d1) * sm(.42, .7, vn(x, y, 12, 12, 50)); }
  out.wear = await save('wear', [runs, blot, crack, grit], 68);
}
if (process.argv[2]) { const t = await Promise.all(Object.values(out).flatMap(L => L.slice(0, 5)).map((p, k) => sharp(Buffer.from(Uint8Array.from(p, v => clamp(v) * 255)), { raw: { width: W, height: H, channels: 1 } }).extract({ left: 0, top: 0, width: 1024, height: 640 }).png().toBuffer().then(input => ({ input, left: (k % 5) * 1024, top: Math.floor(k / 5) * 640 })))); await sharp({ create: { width: 5120, height: 1920, channels: 3, background: '#000' } }).composite(t).png().toFile(process.argv[2]); }
