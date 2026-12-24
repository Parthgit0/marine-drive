// 20 Fenchurch Street, the Walkie-Talkie. Built square to its own axes (u across the fronts, v from north to south), then turned to the real footprint.
// The whole outer shell is one family of ribs: up the east side, over the roof and down the west side. N and S are the concave glass fronts between.
export const meta = {
  id: 'walkie_talkie', name: '20 Fenchurch Street (the Walkie-Talkie)',
  about: 'In 2013 its curved south front focused the sun onto Eastcheap and melted parts of a parked Jaguar.',
  kind: 'landmark',
  at: [51.5113, -0.0835],
  replaces: [28231, 28232, 28233, 30703, 30704, 30705, 30706, 30707, 30708, 30709, 30710, 30711, 30712, 30713, 30714, 30715, 30716, 30717, 30718, 30719, 30720, 30721, 30722, 30723, 30724, 30725, 30726, 30727, 30728, 30729, 30730, 30731, 30732, 30733, 30734, 30735, 30736, 30737, 30738, 30739, 30740, 30741, 30742, 30743, 30744, 30745, 30746, 30747, 30748, 30749, 30750, 30751, 30752, 30753, 30754, 30755, 30756, 30757, 30758, 30759, 30760, 30761, 30762, 30763, 30764, 30765, 30766, 30767, 30768, 30769, 30770, 30771, 30772, 30773, 30774, 30775, 30776, 30777, 30778, 30779, 30780, 30781, 30782, 30783, 30784, 30785, 30786, 30787, 30788, 30789, 30790, 30791, 30792, 30793, 30794, 30795, 30796, 30797, 30798, 30799, 30800, 30801, 30802, 30803, 30804, 30805, 30806, 30807, 30808, 30809, 30810, 30811, 30812, 30813, 30814, 30815, 30816, 30817, 30818, 30819, 30820, 30821, 30822, 30823, 30824, 30825, 30826, 30827, 30828, 30829, 30830, 30831, 30832, 30833, 30834, 30835, 30836, 30837, 30838, 30839, 30840, 30841, 30842, 30843, 30844, 30845, 30846, 30847, 30848, 30849, 30850, 30851, 30852, 30853, 30854, 30855, 30856, 30857, 30858, 30859, 30860, 30861, 30862, 30863, 30864, 30865, 30866, 30867, 30868, 30869, 30870, 30871, 30872, 30873, 30874, 30875, 30876, 30877, 30878, 30879, 30880, 30881, 30882, 30883, 30884, 30885, 30886, 30887, 30888, 30889, 30890, 30891, 30892, 30893, 30894, 30895, 30896, 30897, 30898, 30899, 30900, 30901, 30902, 30903, 30904, 30905, 30906, 30907, 30908, 30909, 30910, 30911, 30912, 30913, 30914],
};
const YAW = 9.65 * Math.PI / 180, AT = [-2.7, 0, 3.1];
const FL = 3.9, DECK = 134.9, NTOP = 150.1, BASE = 7.7;
// height -> half width at the corners, north edge, south edge (metres, from the surveyed levels)
const LV = [[0, 20.1, -22.3, 22.3], [13.5, 20.8, -22.7, 22.6], [31, 21.9, -23.7, 23.1], [46, 23.1, -24.65, 23.85], [61.6, 24.3, -25.7, 24.95], [77, 25.4, -26.6, 26.45], [92, 26.1, -27.55, 28.4], [108, 26.4, -28.4, 30.85], [123, 25.95, -29.3, 33.65], [131, 25.5, -29.8, 35.2], [141, 24.9, -30.6, 36.7], [150, 24.2, -31.4, 37.4], [160, 23.4, -32.2, 37.6]];
const RIDGE = [[-33, 160], [-14.5, 160], [-5.8, 159.6], [2, 158.8], [9, 157.5], [15.3, 155.8], [21, 153.7], [26, 151.3], [29.7, 148.9], [32.6, 146.7], [34.8, 144.8], [38, 141.8]];
// smooth curve through a table (Catmull-Rom with uneven steps)
function curve(T, x, c) { let i = 0; while (i < T.length - 2 && x > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], h = b[0] - a[0], t = Math.max(0, Math.min(1, (x - a[0]) / h)), m = (p, q) => (q[c] - p[c]) / (q[0] - p[0]), A = i ? m(T[i - 1], b) : m(a, b), B = i < T.length - 2 ? m(a, T[i + 2]) : m(a, b), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * A + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * h * B; }
const W = y => curve(LV, y, 1), N = y => curve(LV, y, 2), S = y => curve(LV, y, 3), R = v => curve(RIDGE, v, 1);
const side = (t, y) => [W(y) + (2.5 + y * .004) * (1 - t * t), y, N(y) + (S(y) - N(y)) * (t + 1) / 2];           // t: -1 north corner, 1 south corner
const front = (s, a, y) => { const w = W(y) - 1.05; return [a * w, y, (s < 0 ? N(y) + .55 : S(y) - .55) - s * .95 * (1 - a * a)]; };   // a: -1..1 across, s: -1 north, 1 south

// Office glass: a reflecting pane with floor bands by day, and floors of lit offices by night. One picture for both fronts and the sides:
// columns 0-33 north, 34-67 south, 68-99 the flanks; one row per storey.
const COLS = 100, ROWS = 41; let office = null;
function officeGlass(k) {
  if (office) return office; const { hash } = k, W = 1000, H = 1024, cw = W / COLS, rh = H / ROWS, blank = k.card(1, 1);
  const lit = k.decal(blank, W, H, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    for (let r = 0; r < ROWS; r++) { const y = h - (r + 1) * rh; for (let i = 0; i < COLS; i++) {
      const zone = i < 34 ? 0 : i < 68 ? 1 : 2, room = Math.floor((i + (r * 5 % 4)) / 4), busy = hash(r, zone + 40), a = hash(r * 7 + zone, room); if (a * .72 + busy * .4 < .52) { if (hash(i, r) > .95) { c.fillStyle = 'rgb(70,58,40)'; c.fillRect(i * cw + 1, y + rh * .16, cw - 2, rh * .7); } continue; }
      const b = (.42 + a * .4) * (.82 + hash(i, r + 9) * .3), cool = hash(room, r + 3) > .72, C = cool ? [226, 236, 240] : [255, 218, 160], g = c.createLinearGradient(0, y + rh * .14, 0, y + rh * .92), q = m => 'rgb(' + C.map(e => Math.min(255, e * b * m) | 0) + ')';
      g.addColorStop(0, q(1.15)); g.addColorStop(.16, q(.95)); g.addColorStop(.6, q(.55)); g.addColorStop(1, q(.22)); c.fillStyle = g; c.fillRect(i * cw + .5, y + rh * .14, cw - 1, rh * .78);
      if (hash(i + 50, r) > .55) { c.fillStyle = 'rgba(20,16,12,.55)'; c.fillRect(i * cw + 1 + hash(r, i) * 3, y + rh * .66, 4, rh * .26); }
    } }
  }, { glow: 1, rough: .1 });
  const day = k.decal(blank, 16, 1024, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let r = 0; r < ROWS; r++) { const y = h - (r + 1) * rh; c.fillStyle = '#8d9599'; c.fillRect(0, y, w, rh * .12); c.fillStyle = '#d6dcde'; c.fillRect(0, y + rh * .8, w, rh * .2); } }, {});
  const m = lit.mat; m.map = day.mat.map; m.vertexColors = true; m.metalness = .5; m.polygonOffset = false; m.userData.noShadow = false; return office = m;
}
// The flank fins cast no shadows on the glass: from far off those thin shadows beat against the shadow map and drew rings on the wall.
let ribMat = null; const ribs0 = k => { if (!ribMat) { ribMat = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78 }); ribMat.userData.noShadow = true; ribMat.name = 'ribs'; } return ribMat; };

export function build(k, detail) {
  const { THREE, hash, box, cyl, rod, put, prism, decal, card } = k, far = detail > 0, col = new THREE.Color();
  const ALU = 0xd3d7d8, ALU2 = 0xb4bbbf, RIM = 0xdfe2e2, DARK = 0x3a4147;
  const P = { matte: [], metal: [], glass: [], clear: [], glow: [], leaf: [], plain: [], stone: [] }, raw = {};
  // four-sided faces, turned to face 'out'; tilt makes neighbouring panes catch the sky differently
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, q = 1) => [a[0] + b[0] * q, a[1] + b[1] * q, a[2] + b[2] * q], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const quad = (slot, a, b, c, d, out, hex, mul = 1, tilt = null, norms = null, uv = null) => {
    const q = raw[slot] ||= { p: [], n: [], c: [], t: [] }; let n = unit(cross(sub(c, a), sub(d, b))), V = [a, b, c, d], M = norms, X = uv; if (dot(n, out) < 0) { n = [-n[0], -n[1], -n[2]]; V = [a, d, c, b]; X = uv && [uv[0], uv[3], uv[2], uv[1]]; M = norms && [norms[0], norms[3], norms[2], norms[1]]; } if (tilt) n = unit(add(n, tilt)); col.set(hex).multiplyScalar(mul);
    for (const i of [0, 1, 2, 0, 2, 3]) { q.p.push(...V[i]); q.n.push(...(M ? M[i] : n)); q.c.push(col.r, col.g, col.b); if (X) q.t.push(...X[i]); }
  };
  // a fin following points p[], standing out along o[], w wide along s
  const fin = (slot, p, o, s, w, d, hex) => { for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]], A = add(a, o[i], d), B = add(b, o[i + 1], d), l = q => add(q, s, -w / 2), r = q => add(q, s, w / 2); quad(slot, l(A), r(A), r(B), l(B), o[i], hex); quad(slot, l(a), l(A), l(B), l(b), [-s[0], -s[1], -s[2]], hex, .86); quad(slot, r(a), r(A), r(B), r(b), s, hex, .86); } };

  const cell = (c, y) => [c / COLS, y / (ROWS * FL)];     // place in the office picture

  // ---------- the shell
  const SH = 3, nS = far ? 7 : 17, nR = far ? 6 : 12, y0 = BASE - 1.1;
  const rib = t => {                                       // points from the east foot over the roof to the west foot, with outward directions
    let v = side(t, 150)[2], e = 150; for (let i = 0; i < 6; i++) { e = R(v) - 3 - SH; v = side(t, e)[2]; }
    const U = side(t, e + SH * .6)[0], top = u => R(v) - 3 * (u / U) ** 2, half = []; for (let i = 0; i <= nS; i++) half.push(side(t, y0 + (e - y0) * i / nS));
    const a = half[nS], b = [U - 3.6, top(U - 3.6), v], c = [side(t, e + SH)[0] + .1, e + SH * .93, v], m = far ? 2 : 4; for (let i = 1; i <= m; i++) { const q = i / m; half.push([0, 1, 2].map(j => (1 - q) ** 2 * a[j] + 2 * q * (1 - q) * c[j] + q * q * b[j])); }
    for (let i = 1; i <= nR / 2; i++) { const u = b[0] * (1 - i / (nR / 2)); half.push([u, top(u), v]); }
    const p = [...half, ...half.slice(0, -1).reverse().map(q => [-q[0], q[1], q[2]])], o = p.map((q, i) => { const d = sub(p[Math.min(p.length - 1, i + 1)], p[Math.max(0, i - 1)]); return unit([d[1], -d[0], 0]); }); return { p, o };
  };
  const nT = far ? 14 : 46, ribs = Array.from({ length: nT + 1 }, (_, i) => rib(-1 + 2 * i / nT)), L = ribs[0].p.length, sh = nS + (far ? 2 : 4);
  for (let i = 0; i < nT; i++) for (let j = 0; j < L - 1; j++) {
    const A = ribs[i], B = ribs[i + 1], on = Math.min(j, L - 2 - j), roof = on >= sh, mid = on >= sh + (far ? 1 : 2), h = hash(i * 3 + 1, j), tilt = [0, (h - .5) * .03, (hash(j, i) - .5) * .03];
    if (roof && !mid || on >= nS && on < sh) quad('matte', A.p[j], A.p[j + 1], B.p[j + 1], B.p[j], A.o[j], ALU2, .82 + h * .08, null, [A.o[j], A.o[j + 1], B.o[j + 1], B.o[j]]);
    else quad(mid ? 'glass' : 'office', A.p[j], A.p[j + 1], B.p[j + 1], B.p[j], A.o[j], mid ? 0x5b707b : far ? 0x9aa7ae : 0x62747f, (mid ? .85 : .93) + h * (mid ? .3 : .14), tilt, null, mid ? null : [[i, A, j], [i, A, j + 1], [i + 1, B, j + 1], [i + 1, B, j]].map(([c, q, e]) => cell(68 + c / nT * 32, q.p[e][1])));
  }
  if (!far) ribs.forEach((r, i) => { if (i && i < nT) fin('ribs', r.p.map((q, j) => add(q, r.o[j], -.02)), r.o, [0, 0, 1], .42, .6, i % 2 ? ALU : 0xcdd2d4); });
  else ribs.forEach((r, i) => { if (i && i < nT) fin('matte', r.p, r.o, [0, 0, 1], 1.7, .3, ALU); });
  // ends of the shell: the bright blades that frame both fronts, and the soffit under the roof where it oversails the terraces
  for (const [r, s] of [[ribs[0], -1], [ribs[nT], 1]]) for (let j = 0; j < L - 1; j++) {
    const T = 1.25, q = (i, a, b) => add(add(r.p[i], r.o[i], a), [0, 0, s * b]), out = [0, 0, s], O = r.o[j], I = [-O[0], -O[1], 0];
    quad('matte', q(j, .5, .35), q(j + 1, .5, .35), q(j + 1, -T, .35), q(j, -T, .35), out, RIM); quad('matte', q(j, .5, .35), q(j + 1, .5, .35), q(j + 1, .5, -.3), q(j, .5, -.3), O, RIM); quad('matte', q(j, -T, .35), q(j + 1, -T, .35), q(j + 1, -T, -.7), q(j, -T, -.7), I, ALU, .8);
  }
  { const g = [0, 1, 2, 3, 4].flatMap(i => far ? (i % 2 ? [] : [[i * nT / 28 | 0, 1]]) : [[i * 3, 1]]).length, zone = far ? [[0, 3], [nT - 3, nT]] : [[0, 9], [nT - 10, nT]];
    for (const [a, b] of zone) for (let i = a; i < b; i++) for (let j = 0; j < L - 1; j++) { const A = ribs[i], B = ribs[i + 1], f = (r, q) => add(r.p[q], r.o[q], -1.2); if (g && Math.max(A.p[j][1], A.p[j + 1][1]) < 130) continue; quad('matte', f(A, j), f(A, j + 1), f(B, j + 1), f(B, j), [-A.o[j][0], -A.o[j][1], 0], 0xc4c9ca, .85); }
    if (!far) for (const [a, b] of zone) for (let i = a + 1; i < b; i += 3) { const r = ribs[i], q = r.p.map((e, j) => add(e, r.o[j], -1.2)).filter(e => e[1] > 136), o = r.o.filter((e, j) => r.p[j][1] - 1.2 * e[1] > 136).map(e => [-e[0], -e[1], 0]); fin('matte', q, o, [0, 0, 1], .3, .5, RIM); fin('glow', q.map((e, j) => add(e, o[j], .5)), o, [0, 0, 1], .16, .06, 0xe8b4e4); } }

  // ---------- the two concave fronts
  const nA = far ? 8 : 34;
  for (const s of [-1, 1]) {
    const yT = s < 0 ? NTOP : DECK, lines = [BASE]; for (let f = 2; f * FL - .22 < yT - 1.5; f += far ? 3 : 1) if (f * FL - .22 > BASE + 1.5) lines.push(f * FL - .22); lines.push(yT); const out = [0, 0, s];
    for (let i = 0; i < lines.length - 1; i++) for (let j = 0; j < nA; j++) { const a = -1 + 2 * j / nA, b = -1 + 2 * (j + 1) / nA, h = hash(i + (s > 0 ? 71 : 7), j), g = hash(j, i + 5), blind = !far && h > .93; quad('office', front(s, a, lines[i]), front(s, b, lines[i]), front(s, b, lines[i + 1]), front(s, a, lines[i + 1]), out, blind ? 0x8da0aa : 0x7690a0, .9 + h * .2, [(h - .5) * .035, (g - .5) * .035, 0], null, [[j, i], [j + 1, i], [j + 1, i + 1], [j, i + 1]].map(([c, e]) => cell((s < 0 ? 0 : 34) + c / nA * 34, lines[e]))); }
    const ny = far ? 8 : 20, down = (a, i) => front(s, a, BASE + .1 + (yT - BASE - .1) * i / ny);
    for (let j = 0; j <= nA; j += far ? 1 : 1) { const a = -1 + 2 * j / nA, p = Array.from({ length: ny + 1 }, (_, i) => down(a, i)); fin('matte', p, p.map(() => out), [1, 0, 0], far ? .9 : .26, far ? .25 : .5, ALU); }
    const nh = far ? 2 : 8; for (const y of lines) { const p = Array.from({ length: nh + 1 }, (_, i) => front(s, -1 + 2 * i / nh, y)); fin('matte', p, p.map(() => out), [0, 1, 0], y === yT ? .9 : far ? .5 : .24, y === yT ? .5 : s > 0 ? .36 : .2, y === yT ? RIM : ALU); }
    // clear screens round the open terraces
    if (!far) { const p = Array.from({ length: 13 }, (_, i) => add(front(s, -1 + i / 6, yT), [0, .4, 0])); for (let i = 0; i < 12; i++) quad('clear', p[i], p[i + 1], add(p[i + 1], [0, 1.5, 0]), add(p[i], [0, 1.5, 0]), out, 0xcfe0e4); fin('metal', p.map(q => add(q, [0, 1.5, 0])), p.map(() => out), [0, 1, 0], .08, .08, 0xb8bec2); }
  }

  // ---------- Sky Garden: stepped planting under the arched glass, seen through the set-back screens
  const inner = (y, v) => { let q = 0; const lim = side((2 * (v - N(y)) / (S(y) - N(y))) - 1, Math.min(y, R(v) - 7))[0]; q = lim - 1.6; return q; };
  const under = (u, v) => R(v) - 3 * (u / 26) ** 2 - 1.3;
  const slab = (y, a, b, h, hex, slot = 'plain') => P[slot].push(box((inner(Math.min(y, 146), (a + b) / 2)) * 2, h, b - a, hex, 0, y - h / 2, (a + b) / 2));
  slab(DECK + .15, 10, 34, .5, 0xb9b5aa); slab(NTOP + .1, -29.6, -12, .5, 0xb9b5aa);
  const step = [[21.3, 142.4], [12.9, 146.3], [6, 150.1]]; step.forEach(([v, y], i) => { const b = i ? step[i - 1][1] : DECK; P.plain.push(box(inner(y, v) * 2 - 1, y - b, 7, 0x8d9396, 0, (y + b) / 2, v - 3.5)); P.glow.push(box(inner(y, v) * 2 - 4, .35, .12, 0xe9b8ea, 0, y - .5, v + .06)); P.glow.push(k.shade(box(inner(y, v) * 2 - 4, y - b - 1, .1, 0x5a4664, 0, (y + b) / 2, v + .04), (a, e, c, q) => q.multiplyScalar(e > (y + b) / 2 ? .22 : .8))); if (!far) for (let u = -20; u <= 20; u += 2.5) P.metal.push(box(.08, 1.1, .08, 0xc0c6c8, u, y + .55, v - .2)); P.metal.push(box(42, .07, .07, 0xc0c6c8, 0, y + 1.1, v - .2)); });
  P.glow.push(box(30, 2.6, .2, 0xffdcae, 0, 152, 2.6)); P.plain.push(box(34, 6, 2, 0x6d7478, 0, 153, 1.2));
  for (const [v, y, s, n] of [[29.8, DECK, 1, far ? 8 : 22], [-22.4, NTOP, -1, far ? 8 : 22]]) for (let j = 0; j <= n; j++) {
    const w = 23.3, u = -w + 2 * w * j / n, u2 = -w + 2 * w * (j + 1) / n, c = (1 - (u / w) ** 2) * -s, p = [u, y, v + c], h = under(u, v); P.matte.push(box(.16, h - y, .3, RIM, u, (h + y) / 2, v + c)); if (j === n) continue; const c2 = (1 - (u2 / w) ** 2) * -s, h2 = under(u2, v), q = [u2, y, v + c2];
    quad(s > 0 ? 'clear' : 'glass', p, q, [u2, h2, q[2]], [u, h, p[2]], [0, 0, s], s > 0 ? 0xa9c4cc : 0x5c7280); if (!far) for (let e = y + 3.4; e < Math.min(h, h2); e += 3.4) P.matte.push(rod([u, e, p[2]], [u2, e, q[2]], .07, ALU, .07, 4));
  }
  if (!far) {
    const bush = (x, y, z, r, i) => { const g = k.paint(new THREE.IcosahedronGeometry(r, 1), [0x4f7a3a, 0x3f6a34, 0x66893f, 0x5a8048][i % 4]); const a = g.attributes.position, q = [0, 0, 0]; for (let j = 0; j < a.count; j++) { q[0] = a.getX(j); q[1] = a.getY(j); q[2] = a.getZ(j); const f = .78 + .45 * hash(Math.round((q[0] + 9) * 40), Math.round((q[1] * 7 + q[2]) * 40)); a.setXYZ(j, q[0] * f, q[1] * f * .8, q[2] * f); } g.computeVertexNormals(); P.leaf.push(put(g, { at: [x, y, z] })); };
    step.forEach(([v, y], s) => { const b = s ? step[s - 1][1] : DECK; for (let i = 0; i < 17; i++) { const u = -20 + i * 2.5 + (hash(i, s) - .5) * 1.4; if (Math.abs(u) > 3) { bush(u, b + .9, v + 1.2 + hash(s, i), .9 + hash(i, 4 + s) * .8, i + s); } } for (let i = 0; i < 6; i++) { const u = (i < 3 ? -1 : 1) * (6 + (i % 3) * 5.6 + hash(i, s + 9) * 2), H = 3 + hash(i, s) * 1.6; P.matte.push(cyl(.09, .15, H, 0x6b5a45, 6, u, b + H / 2, v + 2.6)); bush(u, b + H + .4, v + 2.6, 1.7, i); } });
  }

  // ---------- the ground floor: tall glass lobby set back behind leaning columns
  const ring = (g, y) => { const p = []; for (let i = 0; i <= 10; i++) p.push([side(-1 + i / 5, y)[0] - g, side(-1 + i / 5, y)[2] * (1 - g / 30)]); return [...p, ...p.slice().reverse().map(([u, v]) => [-u, v])]; };
  P.plain.push(prism(ring(.35, 4), y0 - .2, BASE + .35, 0xaeb4b6)); P.stone.push(prism(ring(.7, 4), 0, .35, 0x565a5e));
  P.matte.push(prism(ring(.05, 4), y0 - .1, y0 + .28, RIM));
  { const w = 18.4, d = 19.6, n = 12; if (far) P.glass.push(prism([[-w, -d], [w, -d], [w, d], [-w, d]], .1, y0 - .1, 0x51646e)); else {
      P.plain.push(box(w * 2, .06, d * 2, 0xb8b4aa, 0, .36, 0)); P.matte.push(box(30, y0 - .3, 26, 0x9a7a56, 0, y0 / 2, 0)); for (const s of [-1, 1]) { P.clear.push(put(card(w * 2, y0 - .4, 0, y0 / 2, 0), { at: [0, 0, s * d], rot: [0, s > 0 ? 0 : Math.PI, 0] })); P.glow.push(k.shade(box(30, y0 - .9, .06, 0x84603a, 0, y0 / 2, s * 13.02), (a, e, c, q) => q.multiplyScalar(e > 3 ? 1 : .3)), box(30, .16, .1, 0xffdfae, 0, y0 - .6, s * 13.1), box(30, .1, .1, 0xffdfae, 0, .5, s * 13.1));
        for (let i = 0; i <= 20; i++) P.matte.push(box(.16, y0 - .9, .16, i % 2 ? 0x86663f : 0x7a5c3a, -15 + i * 1.5, y0 / 2, s * 13.1)); for (const u of [-9, 9]) { P.stone.push(k.rbox(5, 1.05, 1, .08, 0xd8d5cc, u, .9, s * 15.6)); P.glow.push(box(4.4, .05, .06, 0xffe9c8, u, .5, s * 16.12)); } for (let i = 0; i < 7; i++) P.glow.push(cyl(.5, .5, .08, 0xfff0d6, 14, -15 + i * 5, y0 - .3, s * 16.4)); } }
    for (const s of [-1, 1]) { for (let i = 0; i <= n; i++) { const u = -w + 2 * w * i / n; P.metal.push(box(.12, y0 - .4, .28, 0xaab1b5, u, y0 / 2, s * (d + .1))); } for (const y of [.5, 3.2, 5]) P.metal.push(box(w * 2, .12, .2, 0xaab1b5, 0, y, s * (d + .1)));
      for (let i = 0; i < 9; i++) { const u = -18 + i * 4.5; P.plain.push(rod([u, .3, s * 21.1], [u * 1.03, y0 + .1, s * 21.75], .44, 0xd9dbd8, .5, far ? 6 : 14)); if (!far) { P.stone.push(cyl(.62, .66, .5, 0x4a4e52, 14, u, .5, s * 21.1)); P.glow.push(cyl(.22, .22, .06, 0xffe6bf, 10, u + 2.25, y0 - .22, s * 20.7)); } } }
    // east and west: granite piers with shop glass between
    const m = 12; for (const s of [-1, 1]) for (let i = 0; i <= m; i++) { const t = -1 + 2 * i / m, a = side(t, 4), b = side(Math.min(1, t + 2 / m), 4), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]); P.stone.push(put(box(1, y0, .8, 0x6b7075, 0, y0 / 2, 0), { at: [s * (a[0] - .75), 0, a[2] * .97], rot: [0, s * yaw, 0] })); if (i < m) { const A = [s * (a[0] - .95), .3, a[2] * .97], B = [s * (b[0] - .95), .3, b[2] * .97], up = (q, y) => [q[0], y, q[2]], O = [s, 0, 0]; quad('glass', A, B, up(B, y0), up(A, y0), O, 0x4a5b64, .9 + hash(i, 3) * .3); if (!far) { for (const y of [.55, 3.4]) P.metal.push(rod(up(A, y), up(B, y), .07, 0xa4abaf, .07, 4)); const M = A.map((q, j) => (q + B[j]) / 2); P.metal.push(box(.12, y0 - .4, .12, 0xa4abaf, M[0], y0 / 2, M[2])); P.glow.push(box(.1, .22, 1.6, 0xffe2b4, M[0] - s * .02, 3.75, M[2])); } } } }
  // Fenchurch Street entrance: glass canopy and three revolving doors
  P.glow.push(box(44, .3, .12, 0xe8b4e4, 0, NTOP + .7, -23.7)); P.metal.push(box(26.6, .16, 3.4, 0xc6cbce, 0, 6.42, -23.5), box(26.8, .5, .14, 0xd5d9da, 0, 6.3, -25.2)); 
  if (!far) {
    for (const u of [-5, 0, 5]) { P.metal.push(cyl(1.35, 1.35, .3, 0x8f979c, 20, u, 2.75, -20.1), cyl(1.4, 1.4, .06, 0x5f666a, 20, u, .12, -20.1)); P.clear.push(cyl(1.25, 1.25, 2.4, 0xbfd3d8, 20, u, 1.4, -20.1)); for (let i = 0; i < 2; i++) P.metal.push(box(2.4, 2.3, .05, 0x6b7378, u, 1.4, -20.1, 0, .5 + i * Math.PI / 2)); }
    for (let i = 0; i < 9; i++) P.glow.push(box(1.4, .04, .12, 0xfff0d2, -12 + i * 3, 6.32, -23.6));
    for (let i = 0; i < 6; i++) { const u = (i < 3 ? -15.75 + i * 4.5 : 6.75 + (i - 3) * 4.5); P.stone.push(k.rbox(2.6, .7, 1, .08, 0x7b8084, u, .65, 21)); for (let j = 0; j < 4; j++) { const g = k.paint(new THREE.IcosahedronGeometry(.42 + hash(i, j) * .14, 1), j % 2 ? 0x4c7238 : 0x3f6433); P.leaf.push(put(g, { at: [u - .9 + j * .6, 1.2, 21 + (hash(j, i) - .5) * .3], scale: [1, .85, 1] })); } }
  }
  const extra = []; if (!far) extra.push(decal(card(7, .42, 0, 6.3, -25.275, 0, Math.PI), 1024, 62, (c, w, h) => { c.fillStyle = '#d5d9da'; c.fillRect(0, 0, w, h); c.fillStyle = '#23282c'; c.font = '600 44px ' + k.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('20  FENCHURCH  STREET', w / 2, h / 2 + 3); }, { key: 'wt-address' }));

  for (const [slot, q] of Object.entries(raw)) { if (slot !== 'office' && slot !== 'ribs') P[slot] ||= []; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(q.c, 3)); if (slot === 'office') { g.setAttribute('uv', new THREE.Float32BufferAttribute(q.t, 2)); extra.push({ geo: g, mat: officeGlass(k) }); } else if (slot === 'ribs') extra.push({ geo: g, mat: ribs0(k) }); else P[slot].push(g); }
  const pose = { at: AT, rot: [0, -YAW, 0] }; for (const s in P) { if (!P[s].length) delete P[s]; else put(P[s], pose); } extra.forEach(e => put(e.geo, pose));
  return { parts: P, extra };
}
