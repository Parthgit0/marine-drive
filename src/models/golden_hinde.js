// Golden Hinde, St Mary Overie Dock: the 1973 sailing replica of Drake's galleon, bow to the street and stern to the Thames.
// Built in a ship's frame (z = metres forward of the stern, x = port, which is east), then turned to the map.
const TURN = -.237, STERN = [9.65, -7.1], C = Math.cos(TURN), S = Math.sin(TURN), M = (x, z) => [+(STERN[0] + x * C + z * S).toFixed(2), +(STERN[1] - x * S + z * C).toFixed(2)];
export const meta = {
  id: 'golden_hinde', name: 'Golden Hinde',
  about: 'A full-size replica of Francis Drake\'s galleon, launched in Devon in 1973, that has itself sailed around the world.',
  kind: 'landmark', at: [51.5070, -0.0904], replaces: [34460, 34461, 34462, 34463, 34464, 34465, 34466, 34467, 34468, 34469],
  solid: [[[-6.95, 15.9], [-5.6, 15.9], [-5.6, 22.3], [-6.95, 22.3]].map(p => M(...p))], // the visitors' steps on the quay
};
const RED = 0xa3231c, YEL = 0xd9a129, BLK = 0x1b1816, OAK = [0x6e4a2d, 0x65432a, 0x785234, 0x5e3f28], TAR = [0x2c2520, 0x332a23, 0x28221e, 0x372d25], SPAR = 0x9a6a38, DECK = [0xa08a68, 0x978160, 0xa9936f, 0x8d7858], CANVAS = 0xd9cdb0, ROPE = 0x8f7a56, TARRED = 0x2b241d, IRON = 0x1d1e20, WHITE = 0xe8e2d2, ST_G = 0xb01c22;

export function build(k, detail) {
  const { THREE, box, cyl, rod, lathe, put, plate, body, tube, clamp, lerp, hash: h } = k, far = detail > 0, PI = Math.PI;
  const bag = {}, extra = [], add = (slot, ...g) => { if (slot === 'paint') slot = 'matte'; /* sun-worn paint, not gloss */ (bag[slot] ??= []).push(...g.flat(4).filter(Boolean)); };
  // ---- loose triangles that always turn towards a given normal
  const cols = new Map(), lin = x => { let c = cols.get(x); if (!c) cols.set(x, c = new THREE.Color(x)); return c; };
  class Tri {
    constructor() { this.p = []; this.n = []; this.c = []; }
    t(a, b, c, hex, na, nb = na, nc = na, m = 1) {
      const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2], X = y1 * z2 - z1 * y2, Y = z1 * x2 - x1 * z2, Z = x1 * y2 - y1 * x2, L = Math.hypot(X, Y, Z); if (L < 1e-7) return;
      if (X * na[0] + Y * na[1] + Z * na[2] < 0) { [b, c] = [c, b]; [nb, nc] = [nc, nb]; } this.p.push(...a, ...b, ...c); this.n.push(...na, ...nb, ...nc); const q = lin(hex); for (let i = 0; i < 3; i++) this.c.push(q.r * m, q.g * m, q.b * m);
    }
    q(a, b, c, d, hex, na, nb = na, nc = na, nd = na, m = 1) { this.t(a, b, c, hex, na, nb, nc, m); this.t(a, c, d, hex, na, nc, nd, m); }
    geo() { if (!this.p.length) return null; const g = new THREE.BufferGeometry(), n = this.p.length / 3; for (const [s, v, w] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', new Float32Array(n * 2), 2], ['color', this.c, 3]]) g.setAttribute(s, new THREE.BufferAttribute(new Float32Array(v), w)); return g; }
  }
  const wood = new Tri(), pnt = new Tri(), ropes = new Tri(), flag = new Tri();

  // ---- the shape of the hull: half breadth at any height and distance from the stern
  const KEEL = -.78, sheer = z => z < 20 ? 2.15 + 2.05 * ((20 - z) / 18.4) ** 2 : 2.15 + 1.35 * ((z - 20) / 12.5) ** 2;
  const stem = y => 30.5 + 2.5 * (1 - Math.exp(-(y + .75) / 1.9)), aft = y => 2.75 - .19 * (y + .75);
  const beam = (z, y) => {
    const m = y < 1.4 ? 3.35 - .1 * ((1.4 - y) / 2.15) ** 2 : 3.35 - .088 * (y - 1.4) ** 1.4, ts = clamp((z - aft(y)) / 13, 0, 1), r0 = .7, u = clamp((z - 18) / (stem(y) - 18), 0, 1);
    return m * (r0 + (1 - r0) * Math.sin(ts * PI / 2)) * Math.max(0, 1 - u ** 2.6) ** .58;
  };
  const N = (sg, z, y) => { const e = .03, dz = (beam(z + e, y) - beam(z - e, y)) / (2 * e), dy = (beam(z, y + e) - beam(z, y - e)) / (2 * e), L = Math.hypot(1, dz, dy); return [sg / L, -dy / L, -dz / L]; };
  const HP = (sg, z, y, o = 0) => { const n = N(sg, z, y); return [sg * beam(z, y) + n[0] * o, y + n[1] * o * .3, z + n[2] * o]; };
  // a point at fraction t between two ends (numbers, 'stern' or 'stem') on the level line Y(z)
  const at = (t, Y, a, b) => { const T = b === 'stem' ? 1 - (1 - t) ** 1.6 : t; let z = 15; for (let i = 0; i < 4; i++) { const y = Y(z), za = a === 'stern' ? aft(y) : a, zb = b === 'stem' ? stem(y) - .015 : b; z = za + (zb - za) * T; } return [z, Y(z)]; };
  const over = d => z => sheer(z) + d;

  // ---- planking
  const NS = far ? 14 : 46, ST = far ? 4 : 14;
  for (const sg of [-1, 1]) for (let j = 0; j < ST; j++) {
    const lv = f => z => lerp(KEEL, sheer(z), f), s0 = j / ST, s1 = (j + (far ? 1 : .93)) / ST, s2 = (j + 1) / ST;
    for (let i = 0; i < NS; i++) {
      const pt = (t, s) => { const [z, y] = at(t, lv(s), 'stern', 'stem'); return [HP(sg, z, y), N(sg, Math.min(z, stem(y) - .05), y)]; }, a = pt(i / NS, s0), b = pt((i + 1) / NS, s0), c = pt((i + 1) / NS, s1), d = pt(i / NS, s1), pk = Math.floor((i + (j * 5) % 7) / 6), L = s0 < .42 ? TAR : OAK, hx = L[Math.floor(h(pk + 3, j * 7 + (sg > 0 ? 50 : 0)) * 3.99)];
      wood.q(a[0], b[0], c[0], d[0], hx, a[1], b[1], c[1], d[1], .9 + h(pk, j) * .2);
      if (!far) { const e = pt((i + 1) / NS, s2), f = pt(i / NS, s2); wood.q(d[0], c[0], e[0], f[0], 0x17110d, d[1], c[1], e[1], f[1]); }
    }
  }
  // ---- long timbers swept round the hull: wales, mouldings, rails
  const sweep = (T, Y, a, b, inn, out, ht, hex, n = 34) => {
    n = far ? Math.ceil(n / 4) : n; for (const sg of [-1, 1]) { let was = null; for (let i = 0; i <= n; i++) {
      const [z, y] = at(i / n, Y, a, b), nn = N(sg, b === 'stem' ? Math.min(z, stem(y) - .25) : z, y), l = Math.hypot(nn[0], nn[2]), nx = nn[0] / l, nz = nn[2] / l, x = sg * beam(z, y), P = (o, v) => [x + nx * o, y + v * ht / 2, z + nz * o], r = { A: P(out, -1), B: P(out, 1), D: P(-inn, 1), E: P(-inn, -1), n: [nx, 0, nz] };
      if (was) { T.q(was.A, r.A, r.B, was.B, hex, was.n, r.n, r.n, was.n); T.q(was.B, r.B, r.D, was.D, hex, [0, 1, 0]); T.q(was.A, r.A, r.E, was.E, hex, [0, -1, 0]); if (inn > .05) T.q(was.E, r.E, r.D, was.D, hex, was.n.map(q => -q), r.n.map(q => -q), r.n.map(q => -q), was.n.map(q => -q)); }
      if ((i === 0 && a !== 'stern') || i === n) T.q(r.A, r.B, r.D, r.E, hex, [0, 0, i ? 1 : -1]); was = r;
    } }
  };
  const BRK = 14.6, POOP = 6.9, FC = 25.7, FE = 30.7; // breaks in the decks, front of the forecastle
  sweep(wood, over(-.1), 'stern', 'stem', 0, .11, .24, BLK, 40); sweep(wood, z => lerp(KEEL, sheer(z), .5), 'stern', 'stem', 0, .1, .22, BLK, 40); if (!far) sweep(wood, z => lerp(KEEL, sheer(z), .635), 'stern', 'stem', 0, .07, .15, 0x231c18, 40);

  // ---- painted work: lozenges and chevrons laid out on the hull itself, no two paints overlapping
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const lozenge = (F, n, ground, line, fill, heart) => { // F(u, v) -> point, u and v 0..1
    const c = [F(0, 0), F(1, 0), F(1, 1), F(0, 1)], ring = s => [[.5, .5 - s], [.5 + s, .5], [.5, .5 + s], [.5 - s, .5]].map(q => F(...q)), a = ring(.5), b = ring(.4), d = ring(.17); if (far) { for (let i = 0; i < 4; i++) pnt.t(c[i], a[i], a[(i + 3) % 4], ground, n); pnt.q(...a, fill, n); return; }
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; pnt.t(c[i], a[i], a[(i + 3) % 4], ground, n); pnt.q(a[i], a[j], b[j], b[i], line, n); pnt.q(b[i], b[j], d[j], d[i], fill, n); } pnt.q(...d, heart, n);
  };
  const chevron = (F, n, up, line, down) => { const e = .13; pnt.t(F(e, 0), F(1 - e, 0), F(.5, 1 - 2 * e * .9), up, n); pnt.q(F(0, 0), F(e, 0), F(.5, 1 - 2 * e * .9), F(.5, 1), line, n); pnt.q(F(1, 0), F(1 - e, 0), F(.5, 1 - 2 * e * .9), F(.5, 1), line, n); pnt.t(F(0, 0), F(.5, 1), F(0, 1), down, n); pnt.t(F(1, 0), F(.5, 1), F(1, 1), down, n); };
  const band = (a, b, d0, d1, cells, f) => { for (const sg of [-1, 1]) for (let i = 0; i < cells; i++) { const F = (u, v) => { const [z, y] = at((i + u) / cells, over(lerp(d0, d1, v)), a, b); return HP(sg, z, y, .01); }, [z, y] = at((i + .5) / cells, over((d0 + d1) / 2), a, b); f(F, N(sg, z, y), i, sg); } };
  const inner = (a, b, d0, d1, n = 20) => { n = far ? 5 : n; for (const sg of [-1, 1]) for (let i = 0; i < n; i++) { const F = (t, d) => { const [z, y] = at(t, over(d), a, b); return HP(sg, z, y, -.1); }, [z, y] = at((i + .5) / n, over(d0), a, b); wood.q(F(i / n, d0), F((i + 1) / n, d0), F((i + 1) / n, d1), F(i / n, d1), OAK[i % 4], N(sg, z, y).map(q => -q)); } };
  const c1 = far ? 22 : 44;
  band('stern', 'stem', .02, .93, c1, (F, n, i) => lozenge(F, n, RED, BLK, YEL, RED)); inner('stern', 'stem', -.1, .95, 34);
  sweep(pnt, over(1), 'stern', 'stem', .15, .09, .13, BLK, 44); if (!far) sweep(pnt, over(.045), 'stern', 'stem', 0, .05, .07, YEL, 44);
  const chev = (F, n, i) => chevron(F, n, YEL, BLK, RED), loz2 = (F, n, i) => lozenge(F, n, BLK, i & 1 ? 0xe4d9bb : YEL, i & 1 ? RED : 0x24422f, YEL);
  band('stern', BRK, 1.07, 2.02, far ? 8 : 17, chev); inner('stern', BRK, 1.0, 2.05); band(FC, FE, 1.07, 2.02, far ? 4 : 8, chev); inner(FC, FE, 1.0, 2.05, 10);
  band('stern', POOP, 2.16, 3.05, far ? 4 : 8, loz2); inner('stern', POOP, 2.05, 3.05, 8);
  for (const [a, b, d, n] of [['stern', BRK, 2.09, 20], [FC, FE, 2.09, 10], ['stern', POOP, 3.12, 10]]) { sweep(pnt, over(d), a, b, .15, .09, .13, BLK, n); if (!far) sweep(pnt, over(d - .1), a, b, 0, .05, .06, YEL, n); }
  // open rails above, on turned posts
  const posts = (a, b, d, ht, n) => { if (far) return; for (const sg of [-1, 1]) for (let i = 0; i <= n; i++) { const [z, y] = at(i / n * .97 + .015, over(d), a, b), p = HP(sg, z, y, -.03); add('paint', cyl(.035, .05, ht, i & 1 ? YEL : RED, 5, p[0], y + ht / 2, p[2])); } sweep(pnt, over(d + ht), a, b, .06, .06, .08, RED, n); };
  posts(7.1, BRK, 2.14, .42, 12); posts(FC, FE, 2.14, .42, 8); posts('stern', POOP, 3.17, .4, 9);
  // ---- decks and the painted bulkheads between them
  const deck = (a, b, d) => { const n = far ? 3 : 10, w = far ? 2 : 22; for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) { const F = (s, u) => { const [z, y] = at(s, over(d), a, b); return [(u * 2 - 1) * Math.max(.02, beam(z, y) - .09), y, z]; }; wood.q(F(i / n, j / w), F((i + 1) / n, j / w), F((i + 1) / n, (j + 1) / w), F(i / n, (j + 1) / w), DECK[Math.floor(h(j, (i + j * 3) >> 2) * 3.99)], [0, 1, 0]); } };
  deck(BRK, FC, -.05); deck('stern', BRK, 1.05); deck('stern', POOP, 2.12); deck(FC, FE, 1.05); deck(FE, 'stem', .55);
  const bulk = (z, d0, d1, dir, cells, f) => { for (let i = 0; i < cells; i++) f((u, v) => { const y = sheer(z) + lerp(d0, d1, v), w = beam(z, y); return [((i + u) / cells * 2 - 1) * w, y, z + dir * .02]; }, [0, 0, dir], i); };
  const slab = (z, d0, d1, hex, t = .1) => { const y0 = sheer(z) + d0, w = beam(z, y0) * 2; return box(w, d1 - d0, t, hex, 0, y0 + (d1 - d0) / 2, z); };
  bulk(BRK, .1, 1.05, 1, far ? 4 : 8, (F, n) => lozenge(F, n, RED, BLK, YEL, RED)); bulk(POOP, 1.15, 2.05, 1, far ? 4 : 7, chev); bulk(FC, .1, 1.05, -1, far ? 4 : 8, (F, n) => lozenge(F, n, RED, BLK, YEL, RED)); bulk(FE, .55, 2.05, 1, far ? 3 : 6, chev);
  add('paint', slab(BRK, 1.02, 1.14, BLK, .22), slab(POOP, 2.06, 2.2, BLK, .22), slab(FC, 1.02, 1.14, BLK, .22), slab(FE, 2.03, 2.16, BLK, .22));
  if (!far) {
    for (const [z, d, dir] of [[BRK, 1.14, 1], [POOP, 2.2, 1], [FC, 1.14, -1]]) { const w = beam(z, sheer(z) + d) - .1, y = sheer(z) + d; add('paint', box(w * 2, .08, .09, RED, 0, y + .8, z)); for (let i = 0; i <= 8; i++) add('paint', cyl(.035, .05, .8, i & 1 ? YEL : RED, 5, (i / 4 - 1) * w, y + .4, z)); }
    add('matte', box(.8, .95, .06, 0x3b2718, 1.5, sheer(BRK) + .5, BRK + .05), box(.8, .95, .06, 0x3b2718, -1.4, sheer(FC) + .5, FC - .05));
    // waist: gratings, guns, capstan, barrels, the belfry
    const y = sheer(19) - .05; for (const z of [18.9, 22.6]) { add('matte', box(1.9, .22, 1.9, 0x5a3d26, 0, y + .1, z), box(1.6, .03, 1.6, 0x15100c, 0, y + .225, z)); for (let i = 0; i < 8; i++) add('matte', box(1.6, .05, .06, 0x8a6b47, 0, y + .24, z - .7 + i * .2), box(.06, .052, 1.6, 0x8a6b47, -.7 + i * .2, y + .241, z)); }
    add('matte', lathe([[.42, 0], [.3, .15], [.24, .6], [.4, .75], [.4, .95], [.01, .98]], 0x6b4526, 10, 0, sheer(12) + 1.05, 12)); for (let i = 0; i < 4; i++) add('matte', put(box(2, .07, .07, SPAR), { at: [0, sheer(12) + 1.9, 12], rot: [0, i * PI / 4, 0] }));
    for (const [x, z] of [[2.3, 24.9], [1.75, 24.7], [2.2, 24.2], [-2.3, 15.4]]) add('matte', lathe([[.22, 0], [.3, .2], [.31, .4], [.3, .6], [.22, .8], [.01, .8]], 0x7a5635, 10, x, y + .05, z), cyl(.315, .315, .05, IRON, 10, x, y + .25, z), cyl(.315, .315, .05, IRON, 10, x, y + .65, z));
    const by = sheer(26.4) + 1.05; for (const s of [-1, 1]) add('paint', box(.1, 1.5, .1, RED, s * .4, by + .75, 26.4)); add('paint', put(k.roof(1.1, .6, .35, RED), { at: [0, by + 1.5, 26.4] })); add('gold', lathe([[.22, 0], [.17, .1], [.13, .28], [.05, .36], [.01, .37]], 0xc79a3c, 10, 0, by + .95, 26.4));
  }

  // ---- guns run out through their ports
  const face = (sg, z, y, o) => { const n = N(sg, z, y); return { at: HP(sg, z, y, o), rot: [0, Math.atan2(n[0], n[2]), 0] }; };
  for (const sg of [-1, 1]) for (let i = 0; i < 7; i++) {
    const z = 7.9 + i * 2.72, y = sheer(z) - .72, f = face(sg, z, y, 0);
    add('matte', put(box(.62, .6, .04, 0x0c0a09, 0, 0, .035), f)); if (far) { add('paint', put(box(.7, .08, .5, RED, 0, .4, .28), f)); continue; }
    add('paint', put([box(.78, .08, .12, RED, 0, .34, .03), box(.78, .08, .14, RED, 0, -.34, .03), box(.08, .62, .12, RED, .36, 0, .03), box(.08, .62, .12, RED, -.36, 0, .03)], f), put([box(.72, .05, .66, 0x3a2719, 0, .5, .36, .32), box(.66, .02, .6, RED, 0, .468, .35, .32)], f));
    add('matte', put(k.merge([cyl(.095, .13, .9, IRON, 10, 0, 0, 0), cyl(.125, .125, .07, IRON, 10, 0, .43, 0), cyl(.13, .13, .05, IRON, 10, 0, .1, 0), cyl(.055, .055, .01, 0x050505, 8, 0, .468, 0)]), { rot: [PI / 2, 0, 0] }).applyMatrix4(new THREE.Matrix4().makeTranslation(0, -.05, .3)).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...f.at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...f.rot)), new THREE.Vector3(1, 1, 1))));
    for (const s of [-1, 1]) add('matte', put(rod([s * .26, .37, .06], [s * .26, .44, .6], .012, IRON, .012, 4), f));
  }

  // ---- the stern: planks, lozenges, a gallery with windows, and the hind herself in gold
  const TP = (u, y, o = 0) => [u * beam(aft(y), y), y, aft(y) - o], TN = [0, -.186, -.983], TOP = sheer(aft(7)) + 3.18;
  { const n = far ? 5 : 15; for (let i = 0; i < n; i++) { const y0 = lerp(KEEL, 3.2, i / n), y1 = lerp(KEEL, 3.2, (i + .93) / n), y2 = lerp(KEEL, 3.2, (i + 1) / n), L = y0 < .7 ? TAR : OAK; for (const s of [-1, 1]) wood.q(TP(0, y0), TP(s, y0), TP(s, y1), TP(0, y1), L[Math.floor(h(i, s + 4) * 3.99)], TN); wood.q(TP(-1, y1), TP(1, y1), TP(1, y2), TP(-1, y2), 0x17110d, TN); } }
  const tband = (y0, y1, cells, f) => { for (let i = 0; i < cells; i++) f((u, v) => TP((i + u) / cells * 2 - 1, lerp(y0, y1, v)), TN, i); }, tledge = (y, hex, ht = .12, d = .12) => { const w = beam(aft(y), y) * 2 + .16; return box(w, ht, d * 2, hex, 0, y, aft(y)); };
  tband(3.2, 4.1, far ? 4 : 7, (F, n) => lozenge(F, n, RED, BLK, YEL, RED)); tband(4.1, 5.8, 1, (F, n) => pnt.q(F(0, 0), F(1, 0), F(1, 1), F(0, 1), 0x23402f, n)); tband(5.8, 6.4, far ? 5 : 9, chev); tband(6.4, TOP, 1, (F, n) => pnt.q(F(0, 0), F(1, 0), F(1, 1), F(0, 1), BLK, n));
  add('paint', tledge(3.2, BLK, .16), tledge(5.8, BLK), tledge(6.4, YEL, .08), tledge(TOP, BLK, .16, .16));
  { // carved top board, with the hind on it
    const yb = TOP - .95, w = beam(aft(TOP), TOP), zb = aft(TOP) - .02, arc = [[-w, 0], [w, 0], [w, .28]]; for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; arc.push([Math.cos(a) * w * .8, .34 + Math.sin(a) * .85]); } arc.push([-w, .28]);
    add('paint', put(plate(arc, .1, BLK), { at: [0, TOP, zb] })); const inn = arc.map(([x, y]) => [x * .92, y * .9 + .03]); add('paint', put(plate(inn, .1, RED), { at: [0, TOP, zb - .03] }));
    const hind = [[5, 6.6], [4.4, 7.3], [3.9, 7.7], [3.7, 8.5], [3.4, 7.8], [3, 7.4], [2.6, 6.2], [2, 5.4], [0, 5.3], [-2, 5.4], [-3, 5.1], [-3.4, 4.4], [-3.1, 4.3], [-2.9, 3.4], [-3.3, 2.4], [-3.1, .2], [-2.6, .2], [-2.6, 2.3], [-1.9, 3.1], [-1.7, 2.3], [-2, .2], [-1.5, .2], [-1.1, 2.4], [-.7, 3.3], [1.2, 3.1], [1.5, 2.2], [1.3, .2], [1.8, .2], [2.1, 2.2], [2.3, 3], [2.8, 2.3], [3.6, 1.6], [3.3, .6], [3.7, .5], [4.1, 1.7], [3.2, 2.8], [3, 3.8], [3.3, 4.9], [3.8, 6], [4.6, 6.2]].map(([x, y]) => [(x - .8) * .2, y * .2]);
    add('gold', put(plate(hind, .12, 0xe0aa3a), { at: [0, yb - .15, aft(yb) - .16], rot: [-.186, PI, 0] })); if (!far) for (const s of [-1, 1]) add('gold', lathe([[.09, 0], [.12, .1], [.05, .2], [.13, .35], [.1, .5], [.01, .6]], 0xd9a53a, 8, s * (w - .02), TOP + .1, zb));
    // the great lantern
    add('glow', lathe([[.01, 0], [.2, .02], [.27, .55], [.01, .56]], 0xffc873, 6, 0, TOP + 1.45, zb - .35)); add('paint', lathe([[.3, .53], [.31, .6], [.14, .85], [.05, .9], [.04, 1.02], [.01, 1.04]], BLK, 6, 0, TOP + 1.45, zb - .35), cyl(.22, .1, .12, BLK, 6, 0, TOP + 1.4, zb - .35), rod([0, TOP + .9, zb], [0, TOP + 1.36, zb - .35], .05, BLK, .05, 6)); for (let i = 0; i < 6 && !far; i++) { const a = (i + .5) * PI / 3; add('paint', rod([Math.sin(a - PI / 6) * .21, TOP + 1.47, zb - .35 + Math.cos(a - PI / 6) * .21], [Math.sin(a - PI / 6) * .28, TOP + 2.0, zb - .35 + Math.cos(a - PI / 6) * .28], .018, BLK, .018, 4)); }
  }
  { // gallery: a balcony round the stern
    const y = 4.12, z = aft(y), w = beam(z, y); add('matte', box(w * 2 + 1.1, .12, 1.15, 0x4d3421, 0, y, z - .5)); add('paint', box(w * 2 + 1.16, .1, 1.21, BLK, 0, y - .1, z - .5));
    for (const x of [-1.7, -.6, .6, 1.7]) add('paint', put(plate([[0, 0], [.95, .75], [.95, .85], [0, .85]], .12, YEL), { at: [x, y - .98, z + .12], rot: [0, PI / 2, 0] }));
    const rail = (x0, z0, x1, z1, n) => { const a = Math.atan2(-(z1 - z0), x1 - x0), L = Math.hypot(x1 - x0, z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; add('paint', box(L + .1, .1, .12, BLK, mx, y + .95, mz, 0, a), box(L, .07, .08, RED, mx, y + .12, mz, 0, a)); if (!far) for (let i = 0; i <= n; i++) add('paint', lathe([[.035, 0], [.06, .2], [.03, .4], [.05, .6], [.035, .78]], RED, 6, lerp(x0, x1, i / n), y + .13, lerp(z0, z1, i / n))); };
    const e = w + .48, zz = z - 1.02; rail(-e, zz, e, zz, 13); rail(e, zz, e, z + .04, 4); rail(-e, zz, -e, z + .04, 4);
    for (const x of [-1.45, -.72, .72, 1.45]) { const yy = 5.02, zf = aft(yy); add('paint', put(k.wallWith(.62, .92, .1, YEL, [{ x: 0, y: .1, w: .44, h: .74 }]), { at: [x, yy - .46, zf - .05], rot: [0, PI, 0] })); add('window', box(.46, .76, .02, 0x55564c, x, yy, zf - .03)); if (!far) add('paint', box(.025, .72, .03, BLK, x, yy, zf - .06), box(.42, .025, .03, BLK, x, yy - .12, zf - .06), box(.42, .025, .03, BLK, x, yy + .12, zf - .06)); }
    add('matte', box(.62, 1.4, .08, 0x33241a, 0, y + .8, aft(4.9) - .04)); add('paint', box(.78, .1, .14, YEL, 0, y + 1.53, aft(5.6) - .02)); for (const s of [-1, 1]) add('paint', box(.08, 1.45, .1, YEL, s * .35, y + .8, aft(4.9) - .05));
    for (const s of [-1.09, 1.09, -1.83, 1.83, -.44, .44]) if (!far) add('paint', box(.1, 1.5, .08, BLK, s, 4.95, aft(4.95) - .03, .186));
  }
  // inside of the transom, seen over the poop
  wood.q([-beam(1.3, 6.3) + .1, 6.2, aft(6.2) + .1], [beam(1.3, 6.3) - .1, 6.2, aft(6.2) + .1], [beam(1.2, TOP) - .1, TOP, aft(TOP) + .1], [-beam(1.2, TOP) + .1, TOP, aft(TOP) + .1], OAK[1], [0, .186, .983]);
  // stem post, closing the planks at the bow
  { const n = far ? 4 : 14, lo = -.78, hi = sheer(32.6) + 1.02, w = .13, F = (i, o) => { const y = lerp(lo, hi, i / n); return [y, stem(y) + o]; }; for (let i = 0; i < n; i++) { const [y0, f0] = F(i, .16), [y1, f1] = F(i + 1, .16); wood.q([-w, y0, f0], [w, y0, f0], [w, y1, f1], [-w, y1, f1], 0x3a281b, [0, -.3, .95]); for (const s of [-1, 1]) wood.q([s * w, y0, f0], [s * w, y1, f1], [s * w * 1.6, y1, f1 - .5], [s * w * 1.6, y0, f0 - .5], 0x3a281b, [s, 0, .1]); } wood.q([-w, hi, stem(hi) + .16], [w, hi, stem(hi) + .16], [w * 1.6, hi, stem(hi) - .34], [-w * 1.6, hi, stem(hi) - .34], BLK, [0, 1, 0]); }
  // rudder
  add('matte', put(plate([[-.1, -.75], [1.35, -.75], [1.3, .3], [1.2, 1.5], [1.1, 3.05], [.55, 3.05]], .24, 0x33271e), { at: [0, 0, 2.75], rot: [0, PI / 2, 0] })); for (const y of far ? [] : [.1, 1.2, 2.3]) add('matte', box(.3, .11, .95, IRON, 0, y, aft(y) - .35));

  // ---- the beak, its rails, and the figurehead: a golden hind
  const beak = [[30.9, .6], [32.2, 1.5], [33.6, 2.75], [35, 3.85], [36.3, 4.5], [36.55, 4.95], [35.2, 4.75], [33.6, 4.3], [32.2, 4.1], [31.2, 4]]; add('matte', put(plate(beak, .26, 0x4a3221, [], far ? 0 : .04), { rot: [0, -PI / 2, 0] }));
  for (const s of [-1, 1]) {
    const yS = sheer(30.5), R = (d, x1, y1, z1, r, hex) => tube([[s * (beam(29.9, yS + d) + .05), yS + d, 29.9], [s * (beam(31.4, yS + d) + .22), yS + d + .0, 31.6], [s * .8, yS + d + .15, 33.8], [s * x1, y1, z1]], r, hex, far ? 5 : 16, far ? 4 : 6);
    add('paint', R(.98, .17, 5.05, 36.3, .075, RED), R(.2, .15, 4.5, 35.9, .07, YEL)); if (!far) { add('paint', R(.6, .16, 4.78, 36.1, .05, BLK)); for (const [z, x, y0, y1] of [[32.2, 1.34, 3.66, 4.42], [33.2, 1.0, 3.75, 4.55], [34.2, .68, 3.95, 4.75], [35.1, .42, 4.2, 4.9]]) add('paint', box(.07, y1 - y0, .1, BLK, s * x, (y0 + y1) / 2, z)); }
  }
  if (!far) for (let i = 0; i < 12; i++) { const z = 32.4 + i * .3, w = lerp(1.25, .25, i / 11); add('matte', box(w * 2, .05, .1, 0x7d6140, 0, 4.02 + i * .055, z)); }
  { const g = 0xe2ab38, sg = far ? 6 : 10; add('gold', body([{ at: [0, 4.72, 35.6], r: [.2, .24] }, { at: [0, 4.95, 36.05], r: [.3, .38] }, { at: [0, 5.25, 36.5], r: [.33, .45] }, { at: [0, 5.62, 36.82], r: [.27, .36] }, { at: [0, 6.0, 37.02], r: [.18, .25] }, { at: [0, 6.32, 37.16], r: [.14, .2] }, { at: [0, 6.48, 37.22], r: [.12, .16] }], g, sg), body([{ at: [0, 6.56, 37.02], r: [.09, .1] }, { at: [0, 6.56, 37.18], r: [.17, .19] }, { at: [0, 6.48, 37.42], r: [.15, .16] }, { at: [0, 6.34, 37.68], r: [.09, .1] }, { at: [0, 6.27, 37.84], r: [.075, .08] }, { at: [0, 6.25, 37.88], r: [.04, .04] }], g, sg));
    for (const s of [-1, 1]) { add('gold', body([{ at: [s * .1, 6.66, 37.08], r: [.06, .035] }, { at: [s * .27, 6.8, 36.98], r: [.1, .035] }, { at: [s * .46, 6.9, 36.9], r: [.015, .015] }], g, 6), body([{ at: [s * .2, 5.15, 36.65], r: .17 }, { at: [s * .23, 5.32, 37.15], r: .12 }, { at: [s * .23, 5.28, 37.45], r: .085 }, { at: [s * .23, 4.95, 37.42], r: .06 }, { at: [s * .23, 4.8, 37.5], r: .07 }, { at: [s * .23, 4.76, 37.56], r: .04 }], g, 7)); if (!far) add('matte', k.ball(.028, 0x120d08, s * .15, 6.54, 37.36)); } add('paint', put(k.torus(.2, .035, RED), { at: [0, 6.0, 37.02], rot: [PI / 2 + .35, 0, 0], scale: [1, 1.3, 1] })); }
  // anchors catted at the bow
  if (!far) for (const s of [-1, 1]) { const f = face(s, 28.7, 3.0, .2), g = [cyl(.05, .06, 2.1, IRON, 7, 0, 0, 0), k.torus(.13, .03, IRON, 0, 1.15, 0), box(.16, .16, 1.7, 0x4a3423, 0, .85, 0, 0, PI / 2)]; for (const e of [-1, 1]) g.push(tube([[0, -1, 0], [e * .4, -.9, 0], [e * .72, -.5, 0]], .05, IRON, 6, 5), put(plate([[-.13, -.1], [.13, -.1], [0, .24]], .04, IRON), { at: [e * .69, -.5, 0], rot: [0, PI / 2, -e * .5] })); add('matte', put(g, { at: [f.at[0], 2.75, f.at[2]], rot: [0, f.rot[1], .12] })); add('matte', put(box(.16, .16, 1.6, 0x4a3423), { at: [s * 2.35, sheer(29.4) + 1.15, 29.6], rot: [0, s * .9, 0] })); }

  // ---- masts, tops, yards and furled sails
  const line = (a, b, r, hex, sag = 0) => { // a rope: three flat sides are plenty
    const n = sag && !far ? 4 : 1, P = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)], d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new THREE.Vector3(Math.abs(d.y) > .8 ? 1 : 0, Math.abs(d.y) > .8 ? 0 : 1, 0).cross(d).normalize(), v = d.clone().cross(u), o = [0, 1, 2].map(i => { const q = i * PI * 2 / 3 + .5; return [u.x * Math.cos(q) + v.x * Math.sin(q), u.y * Math.cos(q) + v.y * Math.sin(q), u.z * Math.cos(q) + v.z * Math.sin(q)]; }), off = (p, i) => [p[0] + o[i][0] * r, p[1] + o[i][1] * r, p[2] + o[i][2] * r];
    for (let s = 0; s < n; s++) { const p = P(s / n), q = P((s + 1) / n); for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; ropes.q(off(p, i), off(q, i), off(q, j), off(p, j), hex, o[i], o[i], o[j], o[j]); } }
  };
  const seg = far ? 6 : 12, spar = (a, b, r, r2, hex = SPAR) => add('matte', rod(a, b, r, hex, r2, seg));
  const top = (y, z, r) => { // the basket the lookout stands in
    add('matte', cyl(r * .72, r * .45, .22, 0x5b3d25, seg, 0, y - .1, z)); const n = far ? 8 : 16, ht = .95, R = v => lerp(r * .74, r * 1.08, v); for (let i = 0; i < n; i++) { const F = (u, v) => { const a = (i + u) / n * PI * 2; return [Math.sin(a) * R(v), y + v * ht, z + Math.cos(a) * R(v)]; }, a = (i + .5) / n * PI * 2; (i & 1 ? (far ? (F, n) => pnt.q(F(0, 0), F(1, 0), F(1, 1), F(0, 1), YEL, n) : (F, n) => lozenge(F, n, RED, BLK, YEL, RED)) : (F, n) => pnt.q(F(0, 0), F(1, 0), F(1, 1), F(0, 1), RED, n))(F, [Math.sin(a) * .95, -.3, Math.cos(a) * .95]); wood.q(F(0, 0), F(1, 0), F(1, 1), F(0, 1), OAK[i % 4], [-Math.sin(a), .3, -Math.cos(a)]); }
    add('matte', cyl(r * .74, r * .74, .05, DECK[1], seg, 0, y + .03, z)); if (!far) add('paint', k.torus(r * 1.08, .05, BLK, 0, y + ht, z, PI / 2), k.torus(r * .75, .05, BLK, 0, y + .02, z, PI / 2));
  };
  const furled = (L, r, { drop = 0 } = {}) => { // yard along x at the origin, its sail rolled on the front and tied
    const G = [put(rod([-L / 2, 0, 0], [0, 0, 0], r * .5, SPAR, r, far ? 5 : 8)), rod([0, 0, 0], [L / 2, 0, 0], r, SPAR, r * .5, far ? 5 : 8)], n = far ? 8 : 34, list = [], tie = Math.round(L / 1.05), Sx = L * .455, big = r * 2.3;
    const rad = u => (.35 + .65 * (1 - Math.abs(u) ** 2.2)) * big * (1 + (far ? 0 : .2 * Math.abs(Math.sin((u + 1) / 2 * tie * PI))) + .25 * Math.exp(-u * u * 40)); for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, q = rad(u) * (i === 0 || i === n ? .4 : 1); list.push({ at: [u * Sx, r * .25 + q * .25 + .03 * h(i, L * 10), r * .7 + q * .7], r: [q, q * .92] }); }
    const sail = body(list, CANVAS, far ? 6 : 10); k.shade(sail, (x, y, z, c) => c.multiplyScalar(.86 + .2 * clamp((y + big) / (2 * big), 0, 1) + (far ? 0 : .07 * Math.sin(x * 9 + y * 22 + z * 14)))); const cl = [sail]; if (!far) for (let i = 0; i <= tie; i++) { const u = i / tie * 2 - 1, q = rad(u) + .012; if (Math.abs(u) < .98) G.push(cyl(q, q, .07, 0x7a6544, 10, u * Sx, r * .25 + q * .25, r * .7 + q * .7, 0, 0, PI / 2)); } return { G, cl };
  };
  const hang = (y, z, L, r, brace, o = {}) => { const f = furled(L, r), p = { at: [0, y, z], rot: [0, brace, o.tilt || 0] }; add('matte', put(f.G, p)); add('cloth', put(f.cl, p)); const c = Math.cos(brace), s = Math.sin(brace); return e => [e * L / 2 * .97 * c, y, z - e * L / 2 * .97 * s]; };
  const truck = (y, z) => add('gold', k.paint(new THREE.SphereGeometry(.13, 8, 6), 0xd9a53a, 0, y, z));
  const wrap = (z, y0, y1, r, n) => { if (!far) for (let i = 0; i < n; i++) add('matte', cyl(r + .03, r + .03, .2, ROPE, 12, 0, lerp(y0, y1, i / (n - 1)), z)); };
  const MASTS = [ // z, foot, lower masthead, top, topmast head, pole head, lower yard [y, length], upper yard, radius
    { z: 16.4, y0: 2, y1: 13.6, top: 12.3, y2: 19.8, y3: 24.4, yd: [11.2, 13.4, .19], yt: [18.6, 7.6, .12], r: .34, R: 1.2 },
    { z: 28.4, y0: 3.5, y1: 11.7, top: 10.5, y2: 16.8, y3: 20.4, yd: [9.5, 10.8, .16], yt: [15.7, 6.2, .1], r: .28, R: 1 }];
  for (const m of MASTS) {
    const { z, r } = m; spar([0, m.y0, z], [0, m.y1, z], r, r * .75); spar([0, m.top - .3, z + .38], [0, m.y2, z + .38], r * .6, r * .42); spar([0, m.y2 - 1, z + .6], [0, m.y3, z + .6], r * .34, r * .2); top(m.top, z + .12, m.R); add('matte', box(.36, .3, .85, 0x4a3423, 0, m.y1 - .1, z + .18), box(.3, .22, .6, 0x4a3423, 0, m.y2 - .1, z + .45), cyl(.38, .38, .06, 0x4a3423, 8, 0, m.y2 - .92, z + .45)); wrap(z, m.y0 + 2.6, m.top - 1.6, r * .86, 5); truck(m.y3 + .1, z + .6);
    const lo = hang(m.yd[0], z + r + .24, m.yd[1], m.yd[2], .07), up = hang(m.yt[0], z + .38 + .3, m.yt[1], m.yt[2], .07);
    for (const e of [-1, 1]) { line([0, m.y1 - .1, z + .2], lo(e), .022, ROPE); line([0, m.y2 - .05, z + .45], up(e), .018, ROPE); if (!far) { line([0, m.y1 - .3, z + .2], lo(e * .55), .016, ROPE); line(lo(e), up(e), .014, ROPE, .1); } }
    m.lo = lo; m.up = up;
  }
  const [MM, FM] = MASTS, MZ = 7; spar([0, 4, MZ], [0, 11.6, MZ], .24, .17); spar([0, 10.6, MZ + .26], [0, 15.6, MZ + .26], .12, .06); add('matte', box(.26, .24, .56, 0x4a3423, 0, 11.4, MZ + .12), cyl(.5, .3, .2, 0x4a3423, 8, 0, 10.6, MZ + .08)); wrap(MZ, 7.4, 10, .2, 3); truck(15.7, MZ + .26);
  { const f = furled(11.2, .14), p = { at: [.32, 9.6, MZ - .1], rot: [0, PI / 2 + .06, 0] }, q = g => put(put(g, { rot: [0, 0, .66] }), p); add('matte', q(f.G)); add('cloth', q(f.cl)); } // the lateen mizzen, slung aslant fore and aft
  // bowsprit and spritsail
  const BS = t => [0, lerp(4.7, 10.5, t), lerp(28.9, 39.3, t)]; spar(BS(0), BS(1), .24, .1); add('matte', put(cyl(.27, .27, .5, ROPE, 9), { at: BS(.42), rot: [1.06, 0, 0] })); { const p = BS(.74); m_sprit(p); }
  function m_sprit(p) { const f = furled(7, .1), o = { at: [0, p[1] - .28, p[2] + .05], rot: [0, 0, 0] }; add('matte', put(f.G, o)); add('cloth', put(f.cl, o)); for (const e of [-1, 1]) line(BS(.97), [e * 3.4, p[1] - .28, p[2] + .05], .016, ROPE); }

  // ---- standing rigging: channels, deadeyes, shrouds and ratlines
  const shrouds = (z0, z1, n, d, head, reach, topY) => { for (const sg of [-1, 1]) {
    const mz = (z0 + z1) / 2, my = sheer(mz) + d, feet = []; for (let i = 0; i < n; i++) { const z = lerp(z0, z1, i / (n - 1)), y = sheer(z) + d; feet.push(HP(sg, z, y, .52)); feet[i][1] = y + .08; }
    const a = feet[0], b = feet[n - 1], pa = HP(sg, z0 + .2, a[1] - .08, 0), pb = HP(sg, z1 - .2, b[1] - .08, 0), ex = q => [q[0] + sg * .1, q[1], q[2]], A = ex(a), B = ex(b); A[2] += .2; B[2] -= .2; for (const [v, ny] of [[0, 1], [-.09, -1]]) { const dn = q => [q[0], q[1] + v - .02, q[2]]; wood.q(dn(A), dn(B), dn([pb[0], B[1], pb[2]]), dn([pa[0], A[1], pa[2]]), BLK, [0, ny, 0]); } wood.q([A[0], A[1] - .02, A[2]], [B[0], B[1] - .02, B[2]], [B[0], B[1] - .11, B[2]], [A[0], A[1] - .11, A[2]], BLK, [sg, 0, 0]);
    const H = [sg * .16, head, mz * 0 + reach]; feet.forEach((f, i) => { const T = [H[0], H[1], H[2] - .05 * i], p = t => mix(f, T, t), L = Math.hypot(T[0] - f[0], T[1] - f[1], T[2] - f[2]); line(p(.75 / L), T, .03, TARRED); if (far) { line(f, p(.75 / L), .02, TARRED); return; } for (const s of [.12, .72]) { const c = p(s / L); add('matte', put(cyl(.115, .115, .09, 0x3a2a1c, 8), { at: c, rot: [0, 0, PI / 2] })); } for (const o of [-.06, 0, .06]) line([f[0], f[1] + .15, f[2] + o], [p(.7 / L)[0], p(.7 / L)[1], p(.7 / L)[2] + o], .009, ROPE); const c = HP(sg, f[2], f[1] - .85, .06); line(f, c, .022, IRON); });
    if (!far) { const y0 = Math.max(a[1], b[1]) + 1.15; for (let y = y0; y < head - 1.1; y += .4) { const q = i => { const f = feet[i], T = [H[0], H[1], H[2] - .05 * i], t = (y - f[1]) / (T[1] - f[1]); return mix(f, T, t); }; line(q(0), q(n - 1), .013, TARRED); } }
  } };
  shrouds(16.3, 12.6, 7, .98, 12.0, 16.35); shrouds(28.3, 25.3, 6, .98, 10.2, 28.35); shrouds(7, 4.7, 4, 2.07, 10.5, 7);
  for (const m of MASTS) for (const s of [-1, 1]) { const n = far ? 2 : 4, f = [], T = [s * .1, m.y2 - .95, m.z + .4]; for (let i = 0; i < n; i++) { const a = PI / 2 + (i - (n - 1) / 2) * .36 + .25; f.push([s * Math.sin(a) * m.R * 1.05, m.top + .95, m.z + .12 + Math.cos(a) * m.R * 1.05]); line(f[i], T, .02, TARRED); } if (!far) for (let y = m.top + 1.4; y < m.y2 - 1.8; y += .42) { const t = (y - m.top - .95) / (T[1] - m.top - .95); line(mix(f[0], T, t), mix(f[n - 1], T, t), .011, TARRED); } }
  // stays and running rigging
  const st = (a, b, r = .028, hex = TARRED, sag = .12) => line(a, b, r, hex, sag), mp = (m, y, o = 0) => [0, y, m.z + o];
  st(mp(MM, 12.1, .3), [0, 4.9, 29.9], .036); st(mp(MM, MM.y2 - .6, .5), mp(FM, FM.top + 1.1, -.1)); st(mp(MM, MM.y3 - .4, .6), mp(FM, FM.y2 - .2, .3), .018); st(mp(FM, 10.3, .3), BS(.62), .036); st(mp(FM, FM.y2 - .6, .5), BS(.88)); st(mp(FM, FM.y3 - .4, .6), BS(.99), .018); st([0, 11.4, MZ + .3], [0, 4.4, 16], .026); st([0, 15.2, MZ + .3], mp(MM, 12.6, -.8), .016); st(BS(.5), [0, 2.9, 33.6], .03, TARRED, 0);
  for (const e of [-1, 1]) { st(MM.lo(e), [e * 2, sheer(5) + 3.2, 4.6], .016, ROPE, .35); st(FM.lo(e), [e * .3, 11.6, MM.z + .3], .016, ROPE, .3); if (far) continue; st(MM.up(e), [e * .15, 11, MZ + .2], .014, ROPE, .25); st(FM.up(e), [e * .2, MM.y2 - 1.2, MM.z + .4], .014, ROPE, .25); st([e * .12, MM.y2 - .8, MM.z + .4], [e * 2.7, sheer(11) + 2.2, 11.2], .02, TARRED, .05); st([e * .12, FM.y2 - .8, FM.z + .4], [e * 2.6, sheer(24.4) + 1, 24.4], .02, TARRED, .05); for (const m of MASTS) for (const q of [.3, .62]) st(m.lo(e * q), [e * (beam(m.z - 1, 3) - .1), sheer(m.z) + 1, m.z + .9 - q], .011, ROPE, .08); }
  // lanterns on deck
  for (const [x, y, z] of [[0, sheer(BRK) + .85, BRK + .3], [.9, sheer(POOP) + 1.9, POOP + .3], [0, sheer(FC) + .85, FC - .3], [0, sheer(FE) + 1.7, FE + .3]]) add('glow', cyl(.09, .07, .24, 0xffc873, 6, x, y, z)); if (!far) for (const [x, y, z, e] of [[0, sheer(BRK) + .85, BRK + .3, -.3], [.9, sheer(POOP) + 1.9, POOP + .3, -.3], [0, sheer(FC) + .85, FC - .3, .3], [0, sheer(FE) + 1.7, FE + .3, -.3]]) add('matte', cyl(.02, .12, .1, IRON, 6, x, y + .17, z), cyl(.1, .1, .04, IRON, 6, x, y - .14, z), box(.04, .04, .32, IRON, x, y + .23, z + e / 2));
  // moorings to the quay
  for (const [x, z, bx, bz] of [[-2.3, 29, -5.9, 32.5], [-2.7, 5, -5.9, 1.8], [-3, 24.5, -5.9, 27.5]]) { line(HP(-1, z, sheer(z) + .5, .1), [bx, .55, bz], .035, 0xa8946a, .5); add('matte', lathe([[.2, .1], [.15, .2], [.13, .5], [.21, .58], [.2, .68], [.01, .74]], IRON, far ? 6 : 10, bx, 0, bz), cyl(.24, .26, .2, IRON, far ? 6 : 10, bx, .1, bz)); }

  // ---- colours at the mastheads: the cross of St George
  const colours = (x, y, z, L, H, dir, ph) => { // hoist at x,z flying towards dir
    const nu = far ? 5 : 15, nv = 5, P = (u, v) => { const w = Math.sin(u * 7 + ph) * .16 * u * L * .5, dx = Math.sin(dir), dz = Math.cos(dir); return [x + dx * u * L + dz * w, y - (1 - v) * H - u * u * .16 * L + Math.sin(u * 5 + ph + v) * .03, z + dz * u * L - dx * w]; }, V = [0, .2, .4, .6, .8, 1];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = P(i / nu, V[j]), b = P((i + 1) / nu, V[j]), c = P((i + 1) / nu, V[j + 1]), d = P(i / nu, V[j + 1]), red = j === 2 || (far ? i === 2 : i >= 6 && i <= 8), n = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(d[0] - a[0], d[1] - a[1], d[2] - a[2])).normalize().toArray(); for (const f of [1, -1]) { const m = n.map(q => q * f), o = p => p.map((q, i) => q + m[i] * .01); flag.q(o(a), o(b), o(c), o(d), red ? ST_G : WHITE, m); } }
  };
  colours(0, MM.y3, MM.z + .66, 2.7, 1.6, 1.15, 0); colours(0, FM.y3, FM.z + .66, 2.1, 1.25, 1.2, 1.4); colours(0, 15.6, MZ + .3, 1.6, 1, 1.1, 2.6);
  spar([0, TOP + .2, 1.55], [0, TOP + 4.1, .5], .05, .03, WHITE); colours(0, TOP + 4, .53, 2.4, 1.5, 2.3, .7);

  // ---- in the dock: log fenders alongside, a raft under the stern, the pinnace under her cover, and the visitors' steps
  const logs = (x0, x1, z, n = 4) => { for (let i = 0; i < n; i++) add('matte', cyl(.24, .24, Math.abs(x1 - x0), TAR[i % 4], far ? 5 : 9, (x0 + x1) / 2, -.05, z + (i - (n - 1) / 2) * .46, 0, 0, PI / 2)); if (!far) for (const x of [lerp(x0, x1, .15), lerp(x0, x1, .85)]) add('matte', box(.1, .05, n * .46, IRON, x, .2, z)); };
  for (const s of [-1, 1]) { logs(s * 3, s * 5, 16.5); logs(s * .2, s * 4.95, 29.35, 8); }
  add('matte', box(5.4, .75, 4.4, 0x2f2720, 0, -.28, 1.7)); for (let i = 0; i < (far ? 3 : 14); i++) { const n = far ? 3 : 14; add('matte', box(5.6, .07, 4.4 / n - .02, DECK[i % 4], 0, .13, -.5 + (i + .5) * 4.4 / n)); }
  { const rows = [], cov = [], n = far ? 7 : 16, z0 = 31.2, z1 = 41.3; for (let i = 0; i <= n; i++) { const u = i / n, z = lerp(z0, z1, u), w = Math.max(.03, 1.05 * Math.sin(clamp(u * 1.0 + .0, 0, 1) ** .8 * PI) ** .55), sh = .28 + .3 * (u * 2 - 1) ** 2, r = [], c = []; for (let j = 0; j <= 6; j++) { const a = (j / 6 - .5) * PI; r.push([Math.sin(a) * w, sh - Math.cos(a) ** .7 * (sh + .75), z]); } for (let j = 0; j <= 6; j++) { const v = j / 3 - 1; c.push([v * (w + .03), sh + .02 + .34 * (1 - Math.abs(v) ** 1.3) * Math.sin(u * PI) ** .4, z]); } rows.push(r); cov.push(c); }
    const hl = k.skin(rows, 0x6b2a20), cv = k.skin(cov.map(q => q.slice().reverse()), 0x77806a); k.shade(hl, (x, y, z, c) => { if (y > .1) c.set(y > .24 ? 0x8a6234 : 0x7d2219); }); add('paint', hl); add('cloth', cv); for (const s of [0, 6]) add('matte', tube(rows.filter((_, i) => i % (far ? 3 : 1) === 0).map(q => q[s]), .05, 0x4a3423, n, 5)); }
  { // steps up from the quay to the entry port
    const x = -6.25, z0 = 16.2, n = 15, Y = 3.24, run = .29, z1 = z0 + n * run, w = 1.05, T = 0x7a5d3c; for (let i = 0; i < n; i++) add('matte', box(w, .05, .3, DECK[i % 4], x, (i + 1) * Y / (n + 1), z0 + (i + .5) * run));
    for (const s of [-1, 1]) { add('matte', put(box(.07, .28, Math.hypot(z1 - z0, Y) + .1, T), { at: [x + s * (w / 2 + .03), Y / 2 - .04, (z0 + z1) / 2], rot: [-Math.atan2(Y, z1 - z0), 0, 0] })); }
    const ze = z1 + 1.35, xe = -3.0; add('matte', box(w + .14, .1, 1.35, DECK[0], x, Y - .02, (z1 + ze) / 2), box(xe - x, .1, 1.2, DECK[2], (x + xe) / 2 + .3, Y + .03, (z1 + ze) / 2)); for (const a of [-1, 1]) for (const z of [z1 + .1, ze - .1]) add('matte', box(.13, Y, .13, T, x + a * .5, Y / 2, z)); if (!far) add('matte', rod([x - .5, .2, z1 + .1], [x - .5, Y - .1, ze - .1], .045, T, .045, 5), rod([x - .5, .2, ze - .1], [x - .5, Y - .1, z1 + .1], .045, T, .045, 5));
    const post = (px, py, pz) => { add('matte', box(.07, 1.02, .07, T, px, py + .5, pz)); return [px, py + .95, pz]; }, rl = L => { for (let i = 1; i < L.length; i++) { line(L[i - 1], L[i], .022, WHITE, .05); line(L[i - 1].map((q, j) => j === 1 ? q - .42 : q), L[i].map((q, j) => j === 1 ? q - .42 : q), .018, WHITE, .05); } };
    const g = i => i * run / (z1 - z0) * Y; for (const s of [-1, 1]) { const L = []; for (const i of [0, 5, 10, 15]) L.push(post(x + s * .56, g(i) + .1, z0 + i * run + .02)); if (s < 0) L.push(post(x - .56, Y, ze - .05), post(x + .56, Y, ze - .02), post(-4.4, Y, ze - .02), post(-3.35, Y, ze - .02)); else L.push(post(-4.4, Y, z1 + .1), post(-3.35, Y, z1 + .1)); rl(L); }
    if (!far) { // a painted board for visitors, facing the quay
      add('paint', box(.06, .95, 2.5, BLK, x - .66, 2.05, z1 - .2)); const cd = put(k.card(2.36, .82), { at: [x - .7, 2.05, z1 - .2], rot: [0, -PI / 2, 0] });
      extra.push(k.decal(cd, 768, 268, (c, w, H) => { c.fillStyle = '#7f1814'; c.fillRect(0, 0, w, H); c.strokeStyle = '#d9a129'; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, H - 24); c.fillStyle = '#e3b244'; c.textAlign = 'center'; c.font = `700 88px Georgia, serif`; c.fillText('GOLDEN HINDE', w / 2, 128, w - 70); c.font = `400 40px Georgia, serif`; c.fillText('Come aboard this way', w / 2, 200); }, { key: 'hinde-board' }));
      for (const z of [z0, ze - .05]) { add('glow', k.paint(new THREE.SphereGeometry(.1, 8, 6), 0xffd595, x - .56, (z === z0 ? .1 : Y) + 1.16, z)); }
    }
  }

  if (!far) { // one of the crew in his Elizabethan best, waiting at the brow
    const g = [], b = (l, hx, n = 9) => g.push(body(l, hx, n)), HOSE = 0xd8d0bc, SK = 0xc68e68; for (const e of [-1, 1]) { b([{ at: [e * .1, .06, .02], r: .05 }, { at: [e * .1, .3, .01], r: .062 }, { at: [e * .1, .5, .01], r: .058 }, { at: [e * .1, .62, 0], r: .075 }], HOSE); b([{ at: [e * .1, .6, 0], r: .08 }, { at: [e * .115, .72, 0], r: .15 }, { at: [e * .1, .92, 0], r: .13 }], 0x8a241c); g.push(box(.1, .09, .26, 0x2b1c12, e * .1, .05, .06)); }
    b([{ at: [0, .88, 0], r: [.17, .13] }, { at: [0, 1.02, 0], r: [.155, .12] }, { at: [0, 1.25, .01], r: [.2, .135] }, { at: [0, 1.42, 0], r: [.17, .1] }, { at: [0, 1.48, 0], r: .06 }], 0x27382c); g.push(cyl(.15, .15, .05, 0xf0ece0, 12, 0, 1.5, .01)); b([{ at: [0, 1.5, .01], r: .06 }, { at: [0, 1.56, .02], r: [.085, .1] }, { at: [0, 1.66, .02], r: [.09, .11] }, { at: [0, 1.76, .01], r: [.07, .08] }], SK, 10); b([{ at: [0, 1.53, .1], r: [.02, .02] }, { at: [0, 1.56, .11], r: [.05, .03] }, { at: [0, 1.6, .115], r: [.05, .02] }], 0x4a3020, 7);
    g.push(cyl(.17, .19, .02, 0x1d1a1c, 14, 0, 1.73, 0), cyl(.1, .125, .13, 0x1d1a1c, 12, 0, 1.8, -.01), tube([[.1, 1.76, 0], [.15, 1.88, -.04], [.12, 1.95, -.16]], .022, 0xf0ece0, 6, 5));
    b([{ at: [.2, 1.38, 0], r: .07 }, { at: [.27, 1.2, .02], r: .062 }, { at: [.25, 1.02, .12], r: .045 }, { at: [.14, .98, .18], r: .04 }], 0x27382c, 7); b([{ at: [-.2, 1.38, 0], r: .07 }, { at: [-.36, 1.46, .05], r: .06 }, { at: [-.42, 1.68, .1], r: .045 }], 0x27382c, 7); g.push(k.ball(.045, SK, .1, .98, .2), k.ball(.05, SK, -.43, 1.76, .11)); add('matte', put(g, { at: [-4.7, 3.32, 21.2], rot: [0, -PI / 2 - .3, 0] }));
  }
  add('matte', wood.geo(), ropes.geo()); add('paint', pnt.geo()); add('cloth', flag.geo());
  const parts = {}, set = { at: [STERN[0], 0, STERN[1]], rot: [0, TURN, 0] }; for (const s in bag) parts[s] = put(bag[s], set); for (const e of extra) put(e.geo, set);
  return { parts, extra };
}
