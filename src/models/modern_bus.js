import { plates as regPlates } from './_car.js';
// A modern London double-decker with two staircases, three doors and a ribbon of glass curling round it.
// The whole skin is one function S(u, y): u runs round the bus in metres (0 = middle of the front, then near side, back, off side), y is height.
export const meta = {
  id: 'modern_bus', name: 'Modern double-decker bus',
  about: 'This London bus has three doors and two staircases, and the ribbons of glass curling up its sides follow the stairs.',
  kind: 'vehicle', demo: { speed: 1, brake: 0 },
};
const RED = 0x9c0c13, BLACK = 0x0d0f11, W = 1.26, H = 5.6, RF = .58, RR = .42, A = W - RF, B = A + RF * Math.PI / 2, C = B + 2 * H - RF - RR, D = C + RR * Math.PI / 2, HALF = D + W - RR, L = HALF * 2;
const uN = z => B + z + H - RF, uO = z => L - uN(z), uR = x => HALF + x, TOP = 4.4, FZ = -2.85, RZ = 2.85, AR = .575, AY = .49, WR = .485;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
function base(u) { // plan outline: [x, z, nx, nz]
  u = ((u % L) + L) % L; if (u > HALF) { const p = base(L - u); return [-p[0], p[1], -p[2], p[3]]; }
  if (u < A) return [-u, -H, 0, -1]; if (u < B) { const a = (u - A) / RF; return [-A - Math.sin(a) * RF, -H + RF - Math.cos(a) * RF, -Math.sin(a), -Math.cos(a)]; }
  if (u < C) return [-W, -H + RF + u - B, -1, 0]; if (u < D) { const a = (u - C) / RR; return [-W + RR - Math.cos(a) * RR, H - RR + Math.sin(a) * RR, -Math.cos(a), Math.sin(a)]; }
  return [-W + RR + u - D, H, 0, 1];
}
const inset = y => y < .62 ? .07 * ((.62 - y) / .36) ** 2 : y < 2.4 ? 0 : y < 3.72 ? .05 * ((y - 2.4) / 1.32) ** 1.5 : .05 + .42 * (1 - Math.sqrt(Math.max(0, 1 - ((y - 3.72) / .6) ** 2)));
function shift(x, z, y) { const q = x / W, f = ss(-H + 1.5, -H, z), r = ss(H - 1.1, H, z), l = Math.max(0, y - 1); return f * (.13 * q * q + .04 * l * l) - r * (.06 * q * q + .014 * l * l); }
function S(u, y, off = 0, d = inset(y)) { const [bx, bz, nx, nz] = base(u), x = bx - nx * (d - off), z = bz - nz * (d - off); return [x, y, z + shift(bx, bz, y)]; }

// ---------- the glass, as bands between two curves lo(u) and hi(u)
const rib = [ // the ribbon: up the back stairs, along the off side, down the front stairs
  u => { const b = ss(uR(-1.3), uO(3.5), u), f = ss(uO(-.55), uO(-4.3), u); return 3.02 - 2.1 * (1 - b) - 1.86 * f; },
  u => { const b = ss(uR(-1.5), uO(3.95), u), f = ss(uO(-.2), uO(-4.2), u); return 3.84 - 1.86 * (1 - b) - 1.78 * f; }];
const GLASS = [
  { id: 'screen', u0: uO(-3.78) - L, u1: uN(-4.98), r: .1, step: .13, nv: 3, lo: u => { const x = -u; return 1.3 - .52 * ss(.75, -1.25, x); }, hi: u => 2.72 - .42 * ss(1.15, 2.1, Math.abs(u)) },
  { id: 'door1', u0: uN(-4.93), u1: uN(-3.62), r: .07, nv: 2, lo: () => .37, hi: () => 2.3, door: 1 },
  { id: 'lower1', u0: uN(-3.5), u1: uN(-.82), r: .12, nv: 1, lo: () => 1.36, hi: () => 2.3, bars: [uN(-2.16)] },
  { id: 'door2', u0: uN(-.7), u1: uN(.72), r: .07, nv: 2, lo: () => .37, hi: () => 2.3, door: 1 },
  { id: 'lower2', u0: uN(.84), u1: uN(3.92), r: .12, nv: 1, lo: () => 1.36, hi: () => 2.3, bars: [uN(2.38)] },
  { id: 'door3', u0: uN(4.04), u1: D - .3, r: .07, nv: 2, lo: () => .37, hi: () => 2.3, door: 1 },
  { id: 'lowerO', u0: uO(3.7), u1: uO(-1.35), r: .14, nv: 1, step: .3, lo: () => 1.36, hi: u => Math.min(2.3, rib[0](u) - .17), bars: [uO(2), uO(.3)] },
  { id: 'upperF', u0: uO(-1.5) - L, u1: uN(-4.22), r: .2, step: .2, nv: 3, lo: u => Math.max(3.04 - .2 * ss(.8, -1.3, -u), u < -2 ? rib[1](u + L) + .15 : 0), hi: () => 3.92, bars: [0, uO(-3.4) - L], tip: 1 },
  { id: 'upperN', u0: uN(-4.06), u1: uN(4.62), r: .14, nv: 2, lo: () => 3.02, hi: () => 3.84, bars: [-2.33, -.6, 1.13, 2.86].map(uN) },
  { id: 'ribbon', u0: uR(-.72), u1: uO(-3.62), r: .2, step: .2, nv: 2, lo: rib[0], hi: rib[1], bars: [3.6, 2.1, .6, -.75].map(uO) },
  { id: 'upperR', u0: uN(4.8), u1: uR(.74), r: .16, step: .16, nv: 2, lo: u => Math.max(3.02, rib[1](u) + .15), hi: () => 3.84 },
];
for (const g of GLASS) { // rounded ends; also trim pointed ends to where the band is at least a hand wide
  while (g.hi(g.u0) - g.lo(g.u0) < .14) g.u0 += .02; while (g.hi(g.u1) - g.lo(g.u1) < .14) g.u1 -= .02;
  const lo = g.lo, hi = g.hi, cut = u => { const e = Math.min(u - g.u0, g.u1 - u), h = (hi(u) - lo(u)) * .49, r = Math.min(g.r, h); return e >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - Math.max(0, e)) ** 2)); };
  g.L = u => lo(u) + cut(u); g.H = u => hi(u) - cut(u);
}
const outline = (g, us, i = 0) => [...us.map(u => [u, g.L(u) + i]), ...us.slice().reverse().map(u => [u, g.H(u) - i])];

export function build(k, detail) {
  const { THREE } = k, far = detail > 0, V = (...p) => new THREE.Vector3(...p), P = { paint: [], matte: [], metal: [], glow: [], chrome: [] }, extra = [];
  const add = (s, ...g) => P[s].push(...g.flat(9));
  // columns where the plan bends
  const half = [0, A * .55]; { const n = far ? 2 : 8; for (let i = 0; i <= n; i++) half.push(A + (B - A) * i / n); for (const z of far ? [-4.1] : [-4.75, -4.4, -4.1, -3.6, -2, 0, 2, 3.6, 4.5, 4.85]) half.push(uN(z)); for (let i = 0; i <= (far ? 2 : 7); i++) half.push(C + (D - C) * i / (far ? 2 : 7)); if (!far) half.push(HALF - .42); half.push(HALF); }
  const kinks = [...half, ...half.slice(1, -1).map(u => L - u)].sort((a, b) => a - b), uniq = a => a.sort((p, q) => p - q).filter((u, i, b) => !i || u - b[i - 1] > .004);
  const surf = (Q, us, vs, hex, uv) => { // surface Q(u, v) with true normals
    const p = [], n = [], t = [], e = 2e-3, at = us.map(u => vs.map((_, j) => { const v = typeof vs === 'function' ? 0 : vs[j]; const y = typeof v === 'function' ? v(u) : v, a = V(...Q(u, y)), du = V(...Q(u + e, y)).sub(V(...Q(u - e, y))), dv = V(...Q(u, y + e)).sub(V(...Q(u, y - e))), m = du.cross(dv); if (m.lengthSq() < 1e-16) m.set(0, 1, 0); m.normalize(); return [a, m, uv ? uv(u, y) : [0, 0]]; }));
    const w = q => { p.push(...q[0]); n.push(...q[1]); t.push(...q[2]); }; for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) { const a = at[i][j], b = at[i + 1][j], c = at[i][j + 1], d = at[i + 1][j + 1], z = (r, s) => r[0].distanceToSquared(s[0]) < 1e-9; if (!z(a, b)) { w(a); w(b); w(d); } if (!z(c, d)) { w(a); w(d); w(c); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); return k.paint(g, hex);
  };
  const ridge = (pts, w, h, hex, closed, tent = closed) => { const n = pts.length, X = tent ? [[-1, .001], [0, h], [1, .001]] : [[-1, .001], [-1, h], [1, h], [1, .001]], R = X.map(() => []); for (let i = 0; i < n + (closed ? 1 : 0); i++) { const a = pts[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], q = pts[i % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * w / 2, y = (b[0] - a[0]) / l * w / 2; X.forEach(([s, o], j) => R[j].push(S(q[0] + x * s, q[1] + y * s, o))); } return k.skin(R, hex, { smooth: false }); };
  const line = (u0, u1, y, w, h, hex) => ridge(uniq([u0, ...kinks.flatMap(u => [u - L, u, u + L]).filter(u => u > u0 + .01 && u < u1 - .01), u1]).map(u => [u, y]), w, h, hex, false, h < .02);
  const frame = (u, y, off = 0) => { const e = 1e-3, n = V(...S(u + e, y)).sub(V(...S(u - e, y))).cross(V(...S(u, y + e)).sub(V(...S(u, y - e)))).normalize(), x = V(0, 1, 0).cross(n).normalize(); return new THREE.Matrix4().makeBasis(x, n.clone().cross(x), n).setPosition(V(...S(u, y)).addScaledVector(n, off)); };
  const on = (g, u, y, off = 0) => { const m = frame(u, y, off); return [g].flat(3).map(q => q.applyMatrix4(m)); }; // built facing +z, laid on the skin

  // ---------- red shell
  const arch = (z, r = AR) => { let y = .27; for (const c of [FZ, RZ]) { const d = Math.abs(z - c); if (d < r) y = Math.max(y, AY + Math.sqrt(r * r - d * d)); } return y; }, zOf = u => { const p = base(u); return Math.abs(p[2]) > .99 ? p[1] : 9; };
  const as = far ? [1.01, .999, .75, 0] : [1.008, .999, .975, .91, .81, .68, .52, .34, .17, 0], arches = [FZ, RZ].flatMap(c => as.flatMap(a => [c - a * AR, c + a * AR])).flatMap(z => [uN(z), uO(z)]), loop = us => uniq([...us, L]);
  const dirt = g => k.shade(g, (x, y, z, c) => { const t = ss(.85, .25, y); c.multiplyScalar(1 - .38 * t); });
  add('paint', dirt(surf(S, loop([...kinks, ...arches]), [u => arch(zOf(u)), ...(far ? [] : [u => mix(arch(zOf(u)), 1.3, .35)]), 1.3], RED)));
  add('paint', surf(S, loop([...kinks]), far ? [1.3, 3.72] : [1.3, 1.85, 2.4, 2.95, 3.4, 3.72], RED));
  const E = (u, a) => S(u, 3.72 + .6 * Math.sin(a), 0, .05 + .42 * (1 - Math.cos(a))), Rf = (u, t) => { const p = E(u, Math.PI / 2), q = [0, 0, Math.max(-H + 1.3, Math.min(H - 1.3, p[2]))]; return [mix(p[0], q[0], t), 4.32 + .08 * (1 - (1 - t) ** 2), mix(p[2], q[2], t)]; };
  add('paint', surf(E, loop([...kinks]), (far ? [0, .55, 1] : [0, .2, .4, .6, .8, 1]).map(a => a * Math.PI / 2), RED), surf(Rf, loop([...kinks]), far ? [0, .3] : [0, .28], RED));
  add('matte', surf(Rf, loop([...kinks]), far ? [.3, 1] : [.28, 1], 0xc9cbc8));
  // underside, wheel wells
  add('matte', far ? k.box(2.24, .06, 9.9, 0x101113, 0, .33, 0) : k.prism(uniq([0, A, mix(A, B, .5), B, ...[FZ, RZ].flatMap(c => [c - .57, c + .57]).map(uN), C, D].flatMap(u => [u, L - u])).slice(0, -1).flatMap(u => { const p = S(u, .32, -.012), a = [p[0], p[2]], b = [Math.sign(p[0]) * .74, p[2]], q = [FZ, RZ].flatMap(c => [c - .57, c + .57]).findIndex(z => Math.abs(z - base(u)[1]) < 1e-6); return q < 0 || Math.abs(p[0]) < 1.1 ? [a] : (q % 2 === 0) === (p[0] < 0) ? [a, b] : [b, a]; }), .3, .36, 0x101113), k.box(1.5, .95, 10, 0x08090a, 0, .82, 0)); if (!far) add('matte', [FZ, RZ].map(z => k.box(2.42, .04, 1.3, 0x08090a, 0, 1.12, z))); // keeps the sun out of the wheel arches
  if (!far) for (const c of [FZ, RZ]) for (const s of [-1, 1]) { const R = [[], []]; for (let i = 0; i <= 10; i++) { const a = -.385 + i / 10 * (Math.PI + .77), q = [c - s * Math.cos(a) * AR, AY + Math.sin(a) * AR]; R[0].push([s * .74, q[1], q[0]]); { const zz = c - s * Math.cos(a) * (AR - .014); R[1].push(S(s < 0 ? uN(zz) : uO(zz), AY + Math.sin(a) * (AR - .014), .003)); } } add('matte', k.skin([R[1], R[0]], 0x131416)); const u = z => s < 0 ? uN(z) : uO(z), lip = []; for (let i = 0; i <= 26; i++) { const a = -.33 + i / 26 * (Math.PI + .66); lip.push([u(c + s * Math.cos(a) * (AR + .012)), AY + Math.sin(a) * (AR + .012)]); } add('matte', ridge(lip, .04, .016, 0x17181a, false, true)); }

  // ---------- glazing: one long picture of the inside of the bus wrapped round it, dark by day and warm at night
  const TW = 4096, TH = 640, gm = [];
  for (const g of GLASS) {
    const ends = far ? [0, 1] : [0, .05, .25, .6, 1], us = uniq([...kinks.flatMap(u => [u - L, u, u + L]).filter(u => u > g.u0 && u < g.u1), ...ends.flatMap(t => [g.u0 + t * g.r, g.u1 - t * g.r]), ...(g.step ? Array.from({ length: Math.floor((g.u1 - g.u0) / (far ? 1.3 : g.step * 2.2)) }, (_, i) => g.u0 + i * (far ? 1.3 : g.step * 2.2)) : [])]), nv = far ? 1 : g.nv;
    gm.push(surf((u, y) => S(u, y, far ? .03 : .012), us, (g.door && !far ? [0, .07, .14, .5, 1] : Array.from({ length: nv + 1 }, (_, j) => j / nv)).map(t => u => mix(g.L(u), g.H(u), t)), 0xffffff, (u, y) => [u / L, y / TOP])); g.us = us;
    if (!far) add('matte', ridge(outline(g, us), .034, .02, BLACK, true));
  }
  const inside = k.decal(k.merge(gm), TW, TH, c => paintInside(c, TW, TH, k), { key: 'modern_bus-inside', glow: 1.5, rough: .05, shiny: 1 }); if (!inside.mat.userData.cabin) { inside.mat.userData.cabin = true; k.cabin(inside.mat, { half: [1.19, 5.35], decks: [[.42, 2.36, 1.36, 2.3, .28], [2.5, 4.2, 3.02, 3.84]], split: 2.52, full: .5, driver: [.7, .74, -4.45] }); } inside.mat.map.wrapS = THREE.RepeatWrapping; inside.mat.metalness = .12; inside.mat.emissive.set(0xffe2b4); extra.push(inside);

  // ---------- LED blinds and plates share one sheet
  const patch = (u0, u1, y0, y1, r, off = .02) => surf((u, y) => S(u, y, off), uniq([u0, ...kinks.flatMap(u => [u - L, u]).filter(u => (!far || Math.abs(u) < .01) && u > u0 && u < u1), u1]), [y0, y1], 0xffffff, (u, y) => [(r[0] + (u - u0) / (u1 - u0) * r[2]) / r[4], 1 - (r[1] + (1 - (y - y0) / (y1 - y0)) * r[3]) / r[5]]);
  const signs = [patch(-.98, .98, 2.38, 2.67, [0, 0, 1024, 152, 1024, 340], far ? .1 : .02), patch(uR(-.62), uR(-.14), 3.2, 3.5, [768, 160, 256, 160, 1024, 340], far ? .05 : .02)]; if (!far) signs.push(patch(uN(-3.4), uN(-2.28), 2.1, 2.27, [0, 160, 760, 115, 1024, 340]));
  extra.push(picks(k.decal(k.merge(signs), 2048, 1020, c => paintSigns(c), { key: 'modern_bus-blinds', glow: 2.2, rough: .5 }), 2, 3));
  const ads = [patch(uN(-2.95), uN(2.95), 2.41, 2.93, [0, 0, 1, 1, 1, 1], far ? .045 : .016), patch(uO(3.2), uO(-.35), 2.44, 2.9, [0, 0, .62, 1, 1, 1], far ? .045 : .016)]; { const a = ads[1].attributes.uv; for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) + 2); }
  extra.push(picks(k.decal(k.merge(ads), 2048, 1020, c => paintAds(c, k), { key: 'modern_bus-ads', rough: .32, shiny: 1 }), 1, 6));
  if (!far) { const edge = (u0, u1, y0, y1) => ridge([[u0, y0], [(u0 + u1) / 2, y0], [u1, y0], [u1, y1], [(u0 + u1) / 2, y1], [u0, y1]], .03, .02, 0x8d9194, true); add('metal', edge(uN(-2.95), uN(2.95), 2.41, 2.93), edge(uO(3.2), uO(-.35), 2.44, 2.9)); }
  const plates = [...on(k.card(.52, .115), 0, .47, .022), ...on(k.card(.52, .115), HALF, .8, .022)]; plates.forEach((g, b) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setX(i, (a.getX(i) * .9985 + .0007 + b) / 2); });
  if (!far) extra.push({ geo: k.merge(plates), mat: regPlates(k), tint: true });

  // ---------- lamps
  const lens = (r, hex, u, y, off = .01) => on(k.cyl(r * .9, r, .02, hex, far ? 5 : 12, 0, 0, .01, Math.PI / 2), u, y, off), bezel = (r, u, y) => on(k.lathe([[r * 1.3, 0], [r * 1.26, .022], [r * 1.05, .034], [r * .98, .012]], 0xb9bcbf, 12, 0, 0, 0, Math.PI / 2), u, y);
  const brake = [];
  for (const s of [-1, 1]) {
    for (const [x, r, h] of [[.98, .082, 0xfff6e2], [.76, .07, 0xfff0d2]]) { if (far) { add('glow', lens(r, 0xb9c6d2, s * x, .63, .012)); continue; } add('chrome', on(k.lathe([[r * 1.3, .004], [r * 1.24, .016], [r * 1.12, .016], [r * 1.08, .006]], 0x5c6165, 24, 0, 0, 0, Math.PI / 2), s * x, .63)); add('matte', on(k.cyl(r * 1.1, r * 1.1, .006, 0x08090a, 24, 0, 0, .004, Math.PI / 2), s * x, .63)); const eye = new THREE.SphereGeometry(r * .66, 14, 8).toNonIndexed(); eye.scale(1, 1, .42); eye.translate(0, 0, .006); add('glow', on(k.paint(eye, 0xb9c6d2), s * x, .63)); if (x > .9) add('glow', on(k.lathe([[r * 1.04, .006], [r * 1.0, .014], [r * .9, .014], [r * .86, .006]], 0xdfe6ec, 28, 0, 0, 0, Math.PI / 2), s * x, .63)); }
    if (!far) { add('paint', lens(.04, 0xd8690c, s * 1.13, .64)); add('glow', lens(.035, 0xfff2d8, s * .76, .43)); }
    const ru = HALF + s * .92; [[1.02, .062, 0xd8690c], [.84, .07, 0xb0070d], [.66, .055, 0xa0050b]].forEach(([y, r, h]) => { add(y > 1 ? 'paint' : 'glow', lens(r, h, ru, y)); if (!far) add('metal', bezel(r, ru, y)); }); if (!far) brake.push(lens(.066, 0xff1a14, ru, .84, .017)); // indicators are off, so they do not glow
  }
  if (!far) {
    // front: lower air intake, wipers, camera pod, step lights
    for (let i = 0; i < 3; i++) add('matte', line(-.62, .62, .335 + i * .036, .018, .012, BLACK)); add('matte', line(-.99, .99, 2.35, .012, .02, BLACK));
    const wipe = (a, b, c) => { const p = (q, o) => S(q[0], q[1], o); add('matte', k.rod(p(a, .03), p(b, .05), .011, BLACK, .008, 6), k.rod(p(c[0], .03), p(c[1], .03), .009, BLACK, .009, 5)); add('matte', on(k.cyl(.03, .035, .05, BLACK, 8, 0, 0, .02, Math.PI / 2), a[0], a[1])); };
    wipe([-.72, 1.2], [-.35, 1.55], [[-.62, 1.38], [-.06, 1.74]]); wipe([.62, 1.02], [.16, 1.36], [[.44, 1.12], [-.02, 1.62]]);
    // skirt, panel joints, door seals and grab lines
    add('matte', line(uN(-2.2), uN(2.2), .285, .03, .012, BLACK), line(uO(2.2), uO(-2.2), .285, .03, .012, BLACK), line(uO(-3.5) - L, uN(-3.5), .285, .04, .014, BLACK), line(uN(3.5), uO(3.5), .285, .04, .014, BLACK));
    const J = 0x5a080d, vert = (u, y0, y1, w = .007, h = .003, hex = J) => ridge([[u, y0], [u, mix(y0, y1, .5)], [u, y1]], w, h, hex, false, h < .015);
    add('paint', line(uN(-4), uN(4.6), 2.66, .014, .007, J), line(uO(2.7), uO(-.3), 2.62, .014, .007, J), line(-1.1, 1.1, .8, .012, .007, J));
    for (const z of [-1.5, 1.6, 3.7]) add('paint', vert(uN(z), .3, 1.33)); for (const z of [4.4, 1.6, .4, -.8, -1.9, -4.1]) add('paint', vert(uO(z), .3, 1.2)); add('paint', line(uO(4.4), uO(-4.1), 1.2, .013, .007, J));
    for (const g of GLASS) if (g.door) { const m = (g.u0 + g.u1) / 2; add('matte', vert(m, .39, 2.27, .035, .022, 0x08090a), vert(g.u0 + .07, .42, 2.24, .03, .02, 0x1b1d20), vert(g.u1 - .07, .42, 2.24, .03, .02, 0x1b1d20), line(g.u0 + .06, g.u1 - .06, .43, .07, .02, 0x1b1d20)); add('metal', line(g.u0 - .01, g.u1 + .01, .335, .03, .035, 0xa9adaf)); for (const s of [-1, 1]) add('metal', k.rod(S(m + s * .1, .95, .035), S(m + s * .1, 1.6, .035), .012, 0x8a5c38, .012, 6)); add('glow', on(k.box(.03, .03, .014, 0x3a7a46, 0, 0, .006), g.u1 + .06, 1.24)); }
    // engine grille and bonnet at the back
    for (let i = 0; i < 6; i++) add('matte', on(k.box(.92, .022, .03, 0x0c0d0e, 0, 0, .008, .5), uR(.25), 1.06 + i * .043)); add('paint', line(uR(-.8), uR(.8), .6, .014, .007, J));
    add('matte', on(k.box(1.5, .09, .05, 0x15171a), HALF, .42)); add('glow', on(k.box(.3, .03, .02, 0xd01018), HALF, 3.99));
    add('matte', on(k.cyl(.05, .06, .1, BLACK, 8, 0, 0, 0, Math.PI / 2), HALF, 2.62, .04)); // rear camera
    // roof: hatches and aerial
    for (const z of [-2.4, 2.2]) add('matte', k.cyl(.44, .5, .05, 0xb4b7b5, 4, 0, 4.41, z, 0, Math.PI / 4)); add('matte', k.lathe([[.05, 0], [.045, .03], [.012, .06], [.006, .16]], 0x1b1d1f, 8, 0, 4.39, -3.6));
  }
  // mirrors on curved arms
  for (const s of [-1, 1]) { const a = S(s * 1.12, 2.5, 0), x = -s; if (far) { add('matte', k.box(.17, .36, .1, BLACK, x * 1.42, 2.02, -5.56)); continue; }
    add('matte', k.tube([a, [x * 1.2, 2.56, -5.68], [x * 1.39, 2.5, -5.68], [x * 1.43, 2.28, -5.62], [x * 1.43, 2.1, -5.58]], .021, BLACK, 9, 6), k.rbox(.19, .4, .1, .05, BLACK, x * 1.43, 2.02, -5.57)); add('metal', k.box(.15, .34, .006, 0xcfd6da, x * 1.43, 2.02, -5.516)); }

  // ---------- wheels
  const wheel = (s, twin) => { const x = s * 1.07, r = [0, 0, -s * Math.PI / 2]; if (far) return { matte: [k.cyl(WR, WR, .28, 0x17181a, 8, x, 0, 0, ...r)], metal: [k.cyl(.27, .27, .02, 0x8f9396, 6, s * 1.215, 0, 0, ...r)] };
    const T = k.lathe([[.29, -.14], [.44, -.145], [.478, -.115], [WR, -.05], [WR, .05], [.478, .115], [.44, .145], [.3, .13]], 0x1a1b1d, 32, x, 0, 0, ...r), rim = k.lathe(twin ? [[.3, .13], [.285, .145], [.27, .11], [.25, .02], [.13, .02], [.12, .1], [.09, .13], [0, .135]] : [[.3, .13], [.285, .145], [.27, .125], [.24, .1], [.2, .135], [.12, .145], [.105, .19], [.08, .205], [0, .208]], 0x85898b, 30, x, 0, 0, ...r), nuts = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.2832, q = twin ? .165 : .165; return k.cyl(.012, .014, .03, 0xd9dcde, 5, x + s * (twin ? .035 : .152), Math.cos(a) * q, Math.sin(a) * q, ...r); }), holes = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.2832; return k.cyl(.024, .024, .01, 0x0b0c0d, 6, x + s * (twin ? .022 : .118), Math.cos(a) * .222, Math.sin(a) * .222, ...r); }); return { matte: [T, ...holes], metal: [rim, ...nuts] }; };
  const axle = (z, t) => { const a = wheel(-1, t), b = wheel(1, t); return { at: [0, WR, z], parts: { matte: [a.matte, b.matte], metal: [a.metal, b.metal] } }; }, joints = { front: axle(FZ, false), rear: axle(RZ, true) };
  if (!far) joints.brake = { at: [0, .84, 5.5], parts: { signal: brake.flat().map(g => k.put(g, { at: [0, -.84, -5.5] })) } };
  return { parts: P, extra, joints, animate(J, t, s) { J.front.rotation.x = J.rear.rotation.x = -(s.roll ?? (s.speed || 0) * t / WR); if (J.brake) J.brake.scale.setScalar(s.brake ? 1 : .001); } };
}

/** Lets each bus pick its own part of a picture (cols by rows of equal parts) by the number hidden in its colour. A second set of corners two units up picks another part. */
function picks(d, cols, rows) {
  const m = d.mat, n = cols * rows; if (!m.userData.picks) { m.userData.picks = true; const was = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = function (s, r) { was?.call(m, s, r); const put = v => `${v} = vec2((${v}.x + mod(pk, ${cols}.)) / ${cols}., 1. - (floor(pk / ${cols}.) + 1. - ${v}.y) / ${rows}.);`; s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\nfloat pk = 0.;\n#ifdef USE_INSTANCING_COLOR\npk = floor(fract(instanceColor.b * 2048.) * ${n}.02);\n#endif\n{ float up = step(1.5, uv.y); pk = mod(pk + up * 2., ${n}.); vMapUv.y -= up * 2.; ${put('vMapUv')}\n#ifdef USE_EMISSIVEMAP\n${put('vEmissiveMapUv')}\n#endif\n}`); }; m.customProgramCacheKey = () => 'pick' + cols + rows + key; }
  return { ...d, tint: true };
}
export const ROUTES = [['88', 'PARLIAMENT HILL FIELDS'], ['11', 'WATERLOO STATION'], ['24', 'HAMPSTEAD HEATH'], ['159', 'STREATHAM STATION'], ['9', 'HAMMERSMITH'], ['38', 'CLAPTON POND']];
function paintSigns(c) {
  c.fillStyle = '#050505'; c.fillRect(0, 0, 2048, 1020); const led = '#ffdf9a', T = (t, x, y, px, w, al = 'left') => { c.font = `700 ${px}px Cabin, 'Gill Sans', sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = led; c.fillText(t, x, y, w); };
  ROUTES.forEach(([n, to], i) => { c.save(); c.translate(i % 2 * 1024, (i >> 1) * 340); c.beginPath(); c.rect(0, 0, 1024, 340); c.clip(); const a = n.length > 2 ? 262 : 214; T(n, 22, 82, 168, a - 26); T(to, a + 32, 82, 90, 990 - a - 32); T(n, 14, 222, 112, 140); T(to, 172, 222, 64, 576); T(n, 896, 246, n.length > 2 ? 150 : 188, 236, 'center');
    c.fillStyle = 'rgba(5,5,5,.5)'; for (let x = 0; x < 1024; x += 4) c.fillRect(x, 0, 1, 330); for (let y = 0; y < 330; y += 4) c.fillRect(0, y, 1024, 1); c.restore(); }); // the grid of the LEDs
}
/** Six invented posters, 2048 x 170 each, for the long panels between the decks. */
function paintAds(c, k) {
  const W = 2048, H = 170, wash = (...s) => { const g = c.createLinearGradient(0, 0, W, 0); s.forEach((f, i) => g.addColorStop(i / (s.length - 1), f)); c.fillStyle = g; c.fillRect(0, 0, W, H); }, T = (t, x, y, px, f, w = 700, al = 'left', fam = k.FONT, sp = 0) => { c.font = `${w} ${px}px ${fam}`; c.letterSpacing = sp + 'px'; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(t, x, y); c.letterSpacing = '0px'; }, SERIF = "Georgia, 'Times New Roman', serif", glow = (x, y, r, f) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, f); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  const D = [
    () => { wash('#0b1626', '#15304d', '#2d4a63', '#0d1a2c'); glow(1560, 60, 260, 'rgba(240,225,180,.55)'); c.fillStyle = '#efe6cc'; c.beginPath(); c.arc(1560, 58, 30, 0, 7); c.fill(); c.fillStyle = '#060b13'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 16) c.lineTo(x, 138 - 16 * Math.sin(x * .004) - 9 * k.hash(x, 5)); c.lineTo(W, H); c.fill(); for (let i = 0; i < 17; i++) { c.fillStyle = '#0a111c'; c.fillRect(1120 + i * 52, 104, 49, 26); c.fillStyle = 'rgba(255,214,140,.85)'; for (let j = 0; j < 4; j++) c.fillRect(1125 + i * 52 + j * 11, 110, 7, 8); } T('THE LAST TRAIN TO MARGATE', 70, 72, 66, '#f1ead8', 400, 'left', SERIF, 5); T('IN CINEMAS FRIDAY', 72, 130, 30, '#d8b978', 600, 'left', k.FONT, 8); },
    () => { wash('#e9d9b0', '#eee2c4', '#e4cf9c'); T('It’s oats.', 80, 86, 124, '#23355a', 700); T('It’s milk, more or less.', 600, 92, 66, '#23355a', 600); for (const x of [1640, 1770]) { c.fillStyle = '#23355a'; c.fillRect(x, 26, 86, 150); c.fillStyle = '#f5efdf'; c.beginPath(); c.moveTo(x, 26); c.lineTo(x + 20, 4); c.lineTo(x + 66, 4); c.lineTo(x + 86, 26); c.fill(); T('OAT', x + 43, 84, 34, '#f5efdf', 700, 'center'); T('1 LITRE', x + 43, 118, 15, '#d9b45a', 600, 'center'); } },
    () => { wash('#2f95b4', '#57b6c6', '#9bd3cf', '#f0dcae'); c.fillStyle = '#e8cf98'; c.beginPath(); c.moveTo(900, H); c.quadraticCurveTo(1500, 112, W, 120); c.lineTo(W, H); c.fill(); c.strokeStyle = '#2c3d2a'; c.lineCap = 'round'; for (const [x, h] of [[1700, 118], [1830, 96]]) { c.lineWidth = 9; c.beginPath(); c.moveTo(x, H); c.quadraticCurveTo(x + 16, H - h / 2, x + 30, H - h); c.stroke(); c.lineWidth = 6; for (let a = 0; a < 7; a++) { const q = a / 7 * 6.28; c.beginPath(); c.moveTo(x + 30, H - h); c.quadraticCurveTo(x + 30 + Math.cos(q) * 32, H - h - 18 + Math.sin(q) * 14, x + 30 + Math.cos(q) * 62, H - h + 10 + Math.sin(q) * 26); c.stroke(); } } T('Winter sun', 80, 84, 112, '#ffffff', 700); T('Four hours away. Book by Sunday.', 640, 92, 54, '#ffffff', 600); },
    () => { wash('#1c0a0c', '#4c1016', '#7a1b1c', '#2a0c0f'); glow(520, 90, 460, 'rgba(255,170,70,.35)'); T('The Lamplighters', 80, 78, 104, '#f3c86c', 700, 'left', SERIF); T('A NEW MUSICAL', 84, 142, 26, '#f4e6c8', 600, 'left', k.FONT, 10); T('★★★★★', 1060, 62, 50, '#f3c86c', 700); T('Booking until June', 1060, 122, 42, '#f4e6c8', 600); for (const x of [1640, 1780, 1910]) { glow(x, 62, 120, 'rgba(255,205,120,.5)'); c.fillStyle = '#120708'; c.fillRect(x - 5, 84, 10, 90); c.fillStyle = '#ffe2a0'; c.fillRect(x - 13, 42, 26, 40); } },
    () => { wash('#e7e5df', '#dedbd3', '#cfcbc0'); c.fillStyle = '#c8402c'; c.fillRect(0, 0, 560, H); T('DEEP TIME', 40, 88, 92, '#f4efe6', 700, 'left', k.FONT, 2); T('Four billion years in eleven rooms', 610, 66, 56, '#22252a', 600); T('Free entry. Closed on Christmas Day.', 612, 124, 32, '#4c5056', 500); c.strokeStyle = '#3b3d41'; c.lineWidth = 5; for (let r = 8; r < 74; r += 9) { c.beginPath(); c.arc(1880 + r * .2, 88, r, .6 + r * .05, 6.4 + r * .04); c.stroke(); } },
    () => { wash('#123f36', '#1c5a4b', '#16493d'); T('Sell the bike.', 80, 88, 104, '#e9f3dc', 700); T('Keep the helmet hair.', 760, 90, 72, '#bfe08a', 600); T('SECOND-HAND, SAME DAY', 1660, 90, 26, '#e9f3dc', 600, 'left', k.FONT, 2); },
  ];
  D.forEach((f, i) => { c.save(); c.translate(0, i * H); c.beginPath(); c.rect(0, 0, W, H); c.clip(); f(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.12)'); g.addColorStop(.25, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,34,26,.26)'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (const x of [.25, .5, .75]) { c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(x * W, 0, 1.5, H); } c.restore(); });
}

function paintInside(c, w, h, k) {
  c.fillStyle = '#07090a'; c.fillRect(0, 0, w, h); const sx = w / L, sy = h / TOP;
  const R = (u, y, a, b, f) => { c.fillStyle = f; c.fillRect(u, y, a, b); }, grad = (y0, y1, ...s) => { const g = c.createLinearGradient(0, y0, 0, y1); s.forEach((f, i) => g.addColorStop(i / (s.length - 1), f)); return g; }, rr = (u, y, a, b, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(u, y, a, b, r); c.fill(); };
  const COAT = ['#39424d', '#4a3a32', '#2c3a34', '#5a2f35', '#55524a', '#29303f', '#6a5a35'], SKIN = ['#74513d', '#4a3225', '#85614b', '#5f4231'], HAIR = ['#1d1613', '#3a2a1e', '#5f5446', '#141214'];
  const person = (u, y, i) => { const q = n => k.hash(i, n), s = .92 + q(1) * .14; c.fillStyle = COAT[Math.floor(q(2) * 7)]; c.beginPath(); c.ellipse(u, y - .34, .21 * s, .24, 0, 0, 7); c.fill(); c.fillRect(u - .21 * s, y - .8, .42 * s, .46); c.fillStyle = SKIN[Math.floor(q(3) * 4)]; c.fillRect(u - .045, y - .17, .09, .1); c.beginPath(); c.ellipse(u, y, .083, .112, 0, 0, 7); c.fill(); c.fillStyle = HAIR[Math.floor(q(4) * 4)]; c.beginPath(); c.ellipse(u + .015, y + .055, .092, .072, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(u + .055, y + .01, .045, q(5) > .5 ? .15 : .085, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(u + .05 * s, y - .8, .16 * s, .66); };
  const deck = (u0, u1) => c.clearRect(u0, 0, u1 - u0, TOP); // left open: k.cabin shows the real inside here
  const door = (u0, u1) => { deck(u0, u1); R(u0, .2, u1 - u0, .22, '#1c1b1a'); for (const u of [u0 + .3, u1 - .3]) R(u - .012, .42, .024, 1.9, '#4f3522'); };
  const stairs = g => { deck(g.u0, g.u1, 3.02, 5); // where the ribbon leaves the upper deck, show steps and a copper handrail
    for (const [a, b] of [[g.u0 - .2, uO(3.6)], [uO(-.75), g.u1 + .2]]) { c.beginPath(); c.moveTo(a, g.lo(a) - .4); for (let u = a; u <= b; u += .05) c.lineTo(u, g.lo(u) - .4); for (let u = b; u >= a; u -= .05) c.lineTo(u, g.hi(u) + .3); c.closePath(); c.fillStyle = grad(1, 3.9, '#17181a', '#26241f', '#1a1a1a'); c.fill(); for (let u = a; u < b; u += .2) { const y = g.lo((u + .12)) + .2; R(u, y - .8, .21, .8, '#0c0c0c'); R(u, y - .018, .2, .018, '#4a412a'); } c.lineWidth = .036; c.strokeStyle = '#6e4a30'; c.beginPath(); for (let u = a; u <= b; u += .05) c.lineTo(u, g.lo(u) + .55); c.stroke(); c.lineWidth = .03; c.strokeStyle = '#8a8172'; c.beginPath(); for (let u = a; u <= b; u += .05) c.lineTo(u, g.hi(u) - .1); c.stroke(); } };
  const cab = g => { deck(g.u0, g.u1); // dashboard, wheel, cab door and sun blind; the driver behind them is k.cabin's
    c.fillStyle = '#121416'; c.beginPath(); c.moveTo(-3.7, .5); c.lineTo(-3.7, 1.42); c.lineTo(-1.6, 1.4); c.quadraticCurveTo(-.7, 1.5, 0, 1.22); c.lineTo(.9, .98); c.lineTo(1.6, .5); c.fill(); c.lineWidth = .04; c.strokeStyle = '#07080a'; c.beginPath(); c.ellipse(-.7, 1.5, .24, .1, 0, 0, 7); c.stroke(); R(-.95, 1.4, .5, .05, '#2a2e33'); rr(-.42, 1.4, .2, .2, .02, '#20262c'); rr(-.4, 1.42, .16, .15, .01, '#25424a'); R(-.16, 1, .045, 1.5, '#0d0f10'); R(-1.3, 2.05, 1.15, .4, '#0a0b0c'); R(.95, .5, .03, 2, '#4a3322'); };
  for (const o of [0, L]) { c.setTransform(sx, 0, 0, -sy, o * sx, h);
    for (const g of GLASS) { if (g.u1 + o < 0 || g.u0 + o > L) continue; const us = []; for (let i = 0; i <= 160; i++) us.push(mix(g.u0 + .035, g.u1 - .035, i / 160)); c.save(); c.beginPath(); outline(g, us, .035).forEach(p => c.lineTo(...p)); c.closePath(); c.clip();
      if (g.door) door(g.u0, g.u1); else if (g.id === 'screen') cab(g); else if (g.id === 'ribbon') stairs(g); else if (g.id[0] === 'l') deck(g.u0, g.u1, 1.36, g.id.length + g.u0 % 3 | 0); else deck(g.u0, g.u1, 3.02, 11);
      if (g.id === 'screen') R(-1.32, 2.3, 2.64, .6, '#060708'); if (g.id === 'upperF') { R(-1.3, 3.2, 2.6, .03, '#5d412c'); }
      for (const b of g.bars || []) R(b - .035, 0, .07, 4.4, '#07090a'); if (g.id[0] !== 'l' && !/upper|ribbon|door|screen/.test(g.id)) { R(g.u0, 0, g.u1 - g.u0, 4.4, 'rgba(6,10,12,.22)'); const y = g.id[0] === 'u' ? 3.9 : 2.4; R(g.u0, 0, g.u1 - g.u0, 4.4, grad(y - .85, y, 'rgba(150,175,190,0)', 'rgba(150,175,190,.13)')); } c.restore(); } }
  c.setTransform(1, 0, 0, 1, 0, 0);
}
