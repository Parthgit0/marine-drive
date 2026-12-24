// A mounted trooper of The Life Guards on a Cavalry Black, sword at the carry. Front faces -z, the rider's right hand is +x.
// The horse is a blended field of muscles and bones (`field`), and each mesh is found by shooting rays from an axis to that skin,
// so shoulders, legs and neck flow into each other and share one set of normals.
export const meta = {
  id: 'life_guard', name: 'Mounted Life Guard',
  about: 'Red tunic and white plume mean The Life Guards; blue tunic and red plume mean the Blues and Royals.',
  kind: 'person', demo: {},
};
const COAT = 0x1d1714, HOOF = 0x23201d, RED = 0xb3141c, NAVY = 0x141a33, WHITE = 0xe9e6dc, WOOL = 0xe6dfcd, BUFF = 0xe4e0d4, BLK = 0x121314, STEEL = 0xa7aeb4, BRASS = 0xd9a441, SKIN = 0xc9987d, HAIR = 0x15110f;
const POLL = [0, 2.07, -.885], DOCK = [0, 1.555, .955], HAND = [-.02, 1.865, -.235], BIT = [.066, .455, -.05]; // BIT in head space (x, along the face, out of the forehead)
const DY = -.8, DZ = -.6; // the way the face points

export function build(k, detail) {
  const { THREE, clamp, lerp, hash } = k, far = detail > 0, q = (a, b) => far ? b : a, PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
  const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = hyp(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

  // ---------------------------------------------------------------- blended fields. E ellipsoid, C round cone; x is mirrored
  const E = (c, r, b = .05) => (x, y, z) => { const X = (x - c[0]) / r[0], Y = (y - c[1]) / r[1], Z = (z - c[2]) / r[2], a = hyp(X, Y, Z), g = hyp(X / r[0], Y / r[1], Z / r[2]); return a < 1e-4 ? -Math.min(...r) : a * (a - 1) / g; };
  const C = (a, b, ra, rb) => { const d = sub(b, a), l = dot(d, d); return (x, y, z) => { const X = x - a[0], Y = y - a[1], Z = z - a[2], t = clamp((X * d[0] + Y * d[1] + Z * d[2]) / l, 0, 1); return hyp(X - d[0] * t, Y - d[1] * t, Z - d[2] * t) - (ra + (rb - ra) * t); }; };
  const field = L => (x, y, z) => { x = Math.abs(x); let d = 9; for (const [f, b] of L) { const e = f(x, y, z), h = Math.max(b - Math.abs(d - e), 0); d = Math.min(d, e) - h * h / (4 * b); } return d; };
  const grad = (F, p) => { const h = .004, d = F(...p); return norm([F(p[0] + h, p[1], p[2]) - d, F(p[0], p[1] + h, p[2]) - d, F(p[0], p[1], p[2] + h) - d]); };
  const hit = (F, c, r, max) => { let t = max; for (let i = 0; i < 22; i++) { const d = F(c[0] + r[0] * t, c[1] + r[1] * t, c[2] + r[2] * t); if (d < .0008) break; t -= Math.max(d * .92, .0008); if (t < .004) { t = .004; break; } } return add(c, r, t); };

  // ---------------------------------------------------------------- meshes from closed rings: rows[i] = list of [x,y,z]; nrm optional
  const T = new THREE.Color();
  const loft = (rows, hex, { nrm, open = false, tint, uv, cull } = {}) => {
    const n = rows.length, m = rows[0].length, P = rows.flat(), W = open ? m - 1 : m, N = nrm ? nrm.flat() : P.map(() => [0, 0, 0]), F = []; let vol = 0; const mid = P.reduce((s, p) => add(s, p, 1 / P.length), [0, 0, 0]);
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < W; j++) { const a = i * m + j, b = i * m + (j + 1) % m; for (const f of [[a, b, a + m], [b, b + m, a + m]]) { const g = cross(sub(P[f[1]], P[f[0]]), sub(P[f[2]], P[f[0]])), l = hyp(...g); if (l < 1e-9) continue; F.push([f, g]); vol += dot(g, sub(P[f[0]], mid)); } }
    for (const e of F) { if (cull && e[0].every(i => cull(P[i]))) { e[2] = 1; continue; } const s = nrm ? Math.sign(dot(e[1], add(add(N[e[0][0]], N[e[0][1]]), N[e[0][2]]))) || 1 : vol < 0 ? -1 : 1; if (s < 0) e[0] = [e[0][0], e[0][2], e[0][1]]; if (!nrm) for (const i of e[0]) N[i] = add(N[i], e[1], s); }
    if (!nrm) { const at = new Map(); P.forEach((p, i) => { const key = p.map(v => Math.round(v * 5e3)).join(); at.has(key) ? at.get(key).push(i) : at.set(key, [i]); }); for (const L of at.values()) if (L.length > 1) { const s = L.reduce((s, i) => add(s, N[i]), [0, 0, 0]); for (const i of L) N[i] = s; } }
    const pos = [], no = [], co = [], tx = []; for (const [f, , gone] of F) if (!gone) for (const i of f) { const c = T.set(hex), v = norm(N[i]); if (tint) tint(P[i], v, c); pos.push(...P[i]); no.push(...v); co.push(c.r, c.g, c.b); tx.push(...(uv ? uv(Math.floor(i / m) / (n - 1), i % m / (open ? m - 1 : m)) : [0, 0])); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(tx, 2)); return g;
  };
  const curve = (L, n) => { const m = L.length - 1, out = []; for (let i = 0; i <= n; i++) { const f = i / n * m, a = Math.min(m - 1, Math.floor(f)), t = f - a, g = j => L[clamp(j, 0, m)], [p, r, s, u] = [g(a - 1), g(a), g(a + 1), g(a + 2)]; out.push(r.map((_, x) => r[x] + .5 * t * (s[x] - p[x] + t * (2 * p[x] - 5 * r[x] + 4 * s[x] - u[x] + t * (3 * (r[x] - s[x]) + u[x] - p[x]))))); } return out; };
  const frame = (P, i, ref) => { const t = norm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])), sx = norm(add(ref, t, -dot(ref, t))); return [t, sx, cross(t, sx)]; };
  /** limb through [x, y, z, r across, r along]; capped */
  const limb = (L, hex, seg = 8, n = L.length - 1, { ref = [1, 0, 0], tint, warp, cap = true } = {}) => { const P = curve(L.map(p => [p[0], p[1], p[2], p[3], p[4] ?? p[3]]), n), rows = P.map((p, i) => { const [, a, b] = frame(P, i, ref); return Array.from({ length: seg }, (_, j) => { const w = (j + .5) / seg * PI * 2, s = warp ? warp(i / n, w) : 1; return add(add(p, a, cos(w) * p[3] * s), b, sin(w) * p[4] * s); }); }); if (cap) { rows.unshift(rows[0].map(() => P[0].slice(0, 3))); rows.push(rows[0].map(() => P[n].slice(0, 3))); } return loft(rows, hex, { tint }); };
  /** strap along points with outward normals */
  const strap = (P, N, w, t, hex, closed = false) => { const rows = [], nrm = [], l = P.length; for (const i of [...P.keys(), ...(closed ? [0] : [])]) { const a = P[closed ? (i + l - 1) % l : Math.max(0, i - 1)], b = P[closed ? (i + 1) % l : Math.min(l - 1, i + 1)], B = norm(cross(sub(b, a), N[i])), o = add(P[i], N[i], t), u = add(P[i], N[i], -t); rows.push([add(u, B, w / 2), add(o, B, w / 2 - t * .4), add(o, B, -w / 2 + t * .4), add(u, B, -w / 2)]); nrm.push([B, add(N[i], B, .5), add(N[i], B, -.5), B.map(v => -v)]); } return loft(rows, hex, { nrm, open: true }); };
  const orb = (r, hex, at, a = 6, b = 4, rot) => k.put(k.paint(new THREE.SphereGeometry(1, a, b), hex), { at, scale: r, rot });
  const map = (g, f, fn = f) => { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { p.setXYZ(i, ...f([p.getX(i), p.getY(i), p.getZ(i)])); n.setXYZ(i, ...fn([n.getX(i), n.getY(i), n.getZ(i)])); } return g; };
  /** shoot rays: stations {c, a, b, t, max}: ring in the plane of a and b, pushed along t by lift */
  const cast = (F, st, seg, hex, Fn = F, o = {}) => { const rows = st.map(s => Array.from({ length: seg }, (_, j) => { const w = (j + .5) / seg * PI * 2, c = cos(s.lift ?? 0), r = add(add(add([0, 0, 0], s.a, cos(w) * c), s.b, sin(w) * c), s.t ?? [0, 0, 1], sin(s.lift ?? 0)); return add(hit(F, s.c, r, s.max), r, s.off ?? 0); })); if (st[0].lift) rows.unshift(rows[0].map(() => mid(rows[0]))); if (st.at(-1).lift) rows.push(rows.at(-1).map(() => mid(rows.at(-1)))); return loft(rows, hex, { nrm: rows.map(r => r.map(p => grad(Fn, p))), ...o }); }, mid = r => r.reduce((s, p) => add(s, p, 1 / r.length), [0, 0, 0]);

  const R = { gold: [], paint: [], cloth: [] }, hair = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .44, metalness: 0 }); hair.name = 'coat';
  const H = { gold: [], paint: [] }, coat = [];

  // ================================================================ the horse
  const trunk = [
    [E([0, 1.29, .1], [.292, .355, .64]), .05], [E([0, 1.27, -.27], [.235, .35, .35]), .08], [C([0, 1.585, -.27], [0, 1.5, .12], .085, .1), .1], [C([0, 1.42, .1], [0, 1.45, .6], .18, .19), .08],
    [E([.105, 1.385, .67], [.185, .265, .31]), .07], [E([.155, 1.2, .74], [.135, .32, .235]), .06], [C([.12, 1.56, -.2], [.175, 1.21, -.44], .085, .12), .08], [E([.2, 1.24, -.27], [.09, .19, .14]), .05], [E([.082, 1.2, -.51], [.115, .17, .125]), .09],
  ], neck = [
    [C([0, 1.45, -.34], [0, 1.76, -.62], .19, .125), .1], [C([0, 1.76, -.62], [0, 2.05, -.85], .125, .088), .05], [C([0, 1.6, -.27], [0, 1.93, -.55], .085, .062), .08], [C([0, 1.93, -.55], [0, 2.1, -.82], .062, .06), .05], [C([0, 1.32, -.49], [0, 1.62, -.69], .15, .085), .1], [C([0, 1.62, -.69], [0, 1.93, -.85], .085, .07), .05],
  ], legs = [
    [C([.185, 1.14, -.4], [.175, .68, -.415], .105, .05), .06], [C([.2, 1.06, -.34], [.185, .8, -.37], .075, .035), .04], [E([.173, .545, -.418], [.05, .075, .055], .02), .05], [C([.172, .52, -.42], [.17, .24, -.405], .032, .03), .03], [C([.172, .5, -.375], [.17, .24, -.375], .02, .022), .02], [E([.17, .212, -.392], [.043, .046, .052]), .03], [C([.17, .2, -.405], [.17, .1, -.462], .034, .046), .03],
    [E([.185, 1.04, .53], [.095, .14, .13]), .07], [C([.18, 1.02, .6], [.158, .66, .84], .125, .05), .06], [C([.165, 1.02, .86], [.155, .64, .925], .06, .024), .05], [E([.155, .575, .872], [.044, .085, .056]), .04], [C([.155, .53, .865], [.155, .25, .832], .036, .032), .03], [C([.155, .58, .915], [.155, .25, .868], .024, .023), .02], [E([.155, .215, .838], [.043, .047, .053]), .03], [C([.155, .2, .825], [.155, .1, .768], .034, .046), .03],
  ];
  const Fo = field(neck), Ft = field(trunk), Fn = field([...trunk, ...neck]), Fa = field([...trunk, ...neck, ...legs]);
  const sheen = (p, n, c) => { const up = clamp(n[1], 0, 1), dn = clamp(-n[1], 0, 1); c.multiplyScalar(1 + up * .55 - dn * .45); c.b *= 1 + up * .25; };
  const X = [1, 0, 0], Y = [0, 1, 0];
  { // trunk, with rounded ends
    const st = [], n = q(14, 7), e = q(2, 1), e0 = q(5, 2); for (let i = -e0; i <= n + e; i++) { const f = clamp(i / n, 0, 1), l = i < 0 ? i / (e0 + .4) : i > n ? (i - n) / (e + .35) : 0; st.push({ c: [0, lerp(1.24, 1.3, f), lerp(-.4, .76, f)], a: X, b: Y, t: [0, 0, 1], lift: l * PI / 2, max: .62 }); } coat.push(cast(Ft, st, q(18, 9), COAT, Fa, { tint: sheen, cull: p => Fo(...p) < -.012 || (p[2] > -.27 && p[2] < .41 && p[1] > 1.36) }));
  }
  { const L = curve([[0, 1.42, -.38], [0, 1.6, -.53], [0, 1.78, -.665], [0, 1.93, -.775], [0, 2.045, -.85]], q(8, 3)); coat.push(cast(Fn, [...L.map((c, i) => { const [t, a, b] = frame(L, i, X); return { c, a, b, t, max: .34 }; }), ...(far ? [] : [.8, 1.35]).map(l => { const [t, a, b] = frame(L, L.length - 1, X); return { c: L.at(-1), a, b, t, lift: l, max: .2 }; })], q(14, 7), COAT, Fa, { tint: sheen, cull: p => Ft(...p) < -.012 })); }
  // legs: [y, z, x, max]
  const step = (s, h) => (h ? (s > 0 ? .03 : -.05) : (s > 0 ? -.03 : .035)), stand = (s, h) => p => [p[0] * s, p[1], p[2] + step(s, h) * (1 - smooth(.05, 1.05, p[1]))];
  const leg = (L, h) => { const P = L.map(p => [p[2], p[0], p[1]]), st = P.map((c, i) => { const [t, a, b] = frame(P, i, X); return { c, a, b, t, max: L[i][3] }; }); for (const s of [-1, 1]) { const g = cast(Fa, st, q(9, 5), COAT, Fa, { tint: sheen, cull: p => Ft(...p) < -.012 }), f = stand(s, h); if (s < 0) k.put(g, { scale: [-1, 1, 1] }); map(g, p => f([p[0] * s, p[1], p[2]]), v => v); if (s < 0 && h) k.shade(g, (x, y, z, c) => c.lerp(new THREE.Color(0xc4bdb0), smooth(.225, .19, y + .014 * sin(x * 170 + z * 90)))); coat.push(g); } };
  const thin = L => far ? L.filter((_, i) => i % 2 === 0 || i === L.length - 1) : L;
  leg(thin([[1.2, -.4, .16, .2], [1.08, -.395, .175, .19], [.95, -.4, .18, .17], [.82, -.405, .18, .14], [.7, -.412, .176, .11], [.61, -.416, .174, .1], [.545, -.416, .173, .1], [.48, -.412, .172, .09], [.37, -.399, .171, .08], [.25, -.392, .17, .08], [.212, -.392, .17, .09], [.17, -.415, .17, .08], [.12, -.45, .17, .08], [.085, -.468, .17, .07]]), false);
  leg(thin([[1.22, .68, .15, .3], [1.1, .66, .165, .28], [1.0, .67, .17, .25], [.88, .72, .168, .2], [.77, .785, .164, .16], [.68, .84, .16, .13], [.62, .872, .156, .11], [.56, .878, .155, .1], [.49, .872, .155, .09], [.35, .856, .155, .08], [.215, .84, .155, .09], [.17, .812, .155, .08], [.12, .782, .155, .08], [.085, .765, .155, .07]]), true);
  for (const s of [-1, 1]) for (const [x, z, h] of [[.17, -.478, false], [.155, .755, true]]) { // hooves
    const ring = (y, r, dz, f = 1) => Array.from({ length: q(9, 6) }, (_, j) => { const w = j / q(9, 6) * PI * 2, b = cos(w) > 0 ? .82 : 1.04; return [s * x + sin(w) * r * f, y, z + step(s, h) + dz + cos(w) * r * b]; }); R.paint.push(loft([ring(.106, .03, .012), ring(.092, .053, .008), ring(.008, .07, -.012), ring(0, .066, -.012)], HOOF));
  }

  // ---------------------------------------------------------------- head, in its own space (x, s down the face, u out of the forehead)
  const HD = v => [v[0], v[1] * DY - v[2] * DZ, v[1] * DZ + v[2] * DY];
  const Fh = field([
    [E([0, .1, -.015], [.088, .12, .095]), .05], [C([0, .16, .008], [0, .46, .012], .082, .05), .06], [E([.05, .175, -.085], [.043, .125, .105]), .05], [C([.03, .28, -.075], [.018, .5, -.045], .046, .03), .04], [E([0, .535, .002], [.056, .062, .052]), .04], [E([0, .555, -.045], [.034, .036, .026]), .025], [E([.036, .545, .026], [.024, .036, .024]), .02],
    [E([.072, .185, .035], [.026, .05, .026]), .03], [C([.07, .25, -.01], [.052, .37, -.006], .017, .01), .025],
  ]);
  { const st = [], n = q(12, 5), e = q(2, 1); for (let i = -e; i <= n + e; i++) { const f = clamp(i / n, 0, 1), l = i < 0 ? i / (e + .3) : i > n ? (i - n) / (e + .3) : 0; st.push({ c: [0, lerp(.09, .535, f), lerp(-.045, -.012, f)], a: X, b: [0, 0, 1], t: Y, lift: l * PI / 2, max: .24 }); }
    const star = (p, n, c) => { const w = HD(n); sheen(p, w, c); const d = hyp(p[0] / .026, (p[1] - .205) / .05); if (p[2] > 0) c.lerp(new THREE.Color(0xd8d2c6), smooth(1.35, .7, d)); const m = smooth(.5, .57, p[1]); c.lerp(new THREE.Color(0x3a302c), m * .55); };
    H.coat = [map(cast(Fh, st, q(14, 7), COAT, Fh, { tint: star }), HD)]; }
  if (!far) for (const s of [-1, 1]) { H.paint.push(orb([.014, .021, .019], 0x1a0d07, HD([s * .087, .192, .022]), 8, 6), orb([.007, .013, .009], 0x050404, HD([s * .05, .562, .03]), 6, 3)); H.coat.push(map(limb([[s * .084, .165, .032, .006], [s * .096, .185, .042, .008], [s * .09, .218, .034, .005]], 0x241c18, 5, 4), HD)); }
  // forelock and mane
  const lock = (P, w, t, hex, n = 3) => limb(P.map((p, i) => [...p, w * [.7, 1, .9, .2][i], t * [.8, 1, .8, .3][i]]), hex, 4, n);
  if (!far) for (const [x, l, d] of [[-.022, .15, -.012], [.003, .185, .004], [.026, .16, .014]]) H.coat.push(map(lock([[x * .5, .0, .06], [x * .8, .06, .092], [x + d * .5, .06 + l * .5, .1], [x + d, .06 + l, .094]], .02, .009, HAIR), HD));
  { // mane: one sheet of locks thrown to the off side
    const n = q(24, 7), rows = []; for (let i = 0; i <= n; i++) { const f = i / n, p = curve([[0, 1.72, -.275], [0, 1.9, -.415], [0, 2.045, -.575], [0, 2.145, -.735], [0, 2.165, -.85]], 40)[Math.round(f * 40)], len = (.2 + .05 * sin(f * 5)) * (far ? 1 : .86 + .3 * Math.abs(sin(i * PI / 3 + .4))), r = far ? 0 : (i % 3 === 0 ? -.006 : .005), row = [[-.02, p[1] - .02, p[2]], [.0, p[1] + .016, p[2]]]; for (let j = 1; j <= q(3, 2); j++) { const g = j / q(3, 2), y = p[1] - g * len, z = p[2] + g * .035 - (g * len) * .12, h = hit(Fn, [0, y, z], X, .3); row.push([Math.max(h[0], .02) + .014 + r - g * .006, y, z]); } row.push([.0, p[1] - len * .7, p[2]]); rows.push(row); } coat.push(loft(rows, HAIR));
  }
  // tail: a full, straight fall of hair
  const seg = q(14, 6), tail = [limb([[0, -.01, -.07, .03], [0, -.004, .012, .046, .04], [0, -.09, .07, .06, .044], [0, -.34, .095, .08, .056], [0, -.66, .085, .086, .06], [0, -.9, .07, .06, .045], [0, -1.04, .06, .02, .016]], HAIR, seg, q(9, 4), { warp: (u, w) => 1 + (far ? 0 : .1 * smooth(.05, .35, u) * sin(w * 7) + .09 * smooth(.1, .5, u) * sin(w * 2 + u * 7)) })];
  const ear = s => map(loft([[.0, .03, .02], [.035, .036, .026], [.075, .034, .024], [.108, .021, .014], [.142, .002, .002]].map(([y, w, d], i) => Array.from({ length: q(7, 4) }, (_, j) => { const a = j / q(7, 4) * PI * 2, c = cos(a); return [sin(a) * w + s * y * .06, y, c < -.3 && !far ? .3 * d + (i < 4 ? .004 : 0) : c * d]; })), COAT, { tint: (p, n, c) => { if (n[2] < -.5) c.multiplyScalar(.55); } }), v => v);

  // ---------------------------------------------------------------- bridle, breastplate, girth
  const on = (F, c, a, b, w0, w1, n, max, off) => { const P = [], N = []; for (let i = 0; i < n; i++) { const w = lerp(w0, w1, i / (n - (w1 - w0 > 6.2 ? 0 : 1))), r = add(add([0, 0, 0], a, cos(w)), b, sin(w)), p = hit(F, c, r, max), g = grad(F, p); P.push(add(p, g, off)); N.push(g); } return [P, N]; }, taut = ([P, N]) => [P.map((p, i) => i && i < P.length - 1 ? mix(p, mix(P[i - 1], P[i + 1], .5), .35).map((v, j) => v + N[i][j] * .006) : p), N];
  const S = [0, 0, 1], full = PI * 2;
  if (!far) {
    const st = (P, N, w, t, hex, cl) => map(strap(P, N, w, t, hex, cl), HD);
    H.paint.push(st(...on(Fh, [0, .375, -.02], X, S, 0, full, 12, .2, .004), .026, .004, BLK, true), st(...on(Fh, [0, .115, 0], X, norm([0, -.12, 1]), -.25, PI + .25, 9, .2, .005), .024, .004, BLK), st(...on(Fh, [0, .07, -.05], X, norm([0, .3, -1]), -.3, PI + .3, 8, .3, .004), .018, .003, BLK));
    for (const s of [-1, 1]) {
      const P = [], N = []; for (const [a, u] of [[.05, .02], [.13, 0], [.22, -.03], [.3, -.045], [.375, -.045], [.455, -.045]]) { const p = hit(Fh, [0, a, u], [s, 0, 0], .2), g = grad(Fh, p); P.push(add(p, g, .005)); N.push(g); } H.paint.push(st(P, N, .02, .004, BLK));
      const b = [s * BIT[0], BIT[1], BIT[2]]; H.gold.push(map(limb([[b[0], b[1] - .055, b[2] + .008, .005], [b[0] + s * .004, b[1], b[2], .008], [b[0], b[1] + .075, b[2] - .035, .005]], STEEL, 5, 3), HD), orb([.007, .02, .02], BRASS, HD([b[0] + s * .004, b[1], b[2]]), 6, 3), orb([.006, .017, .017], BRASS, HD([s * .096, .118, .012]), 6, 3));
    }
    H.gold.push(map(strap(...on(Fh, [0, .115, 0], X, norm([0, -.12, 1]), .7, PI - .7, 6, .2, .01), .011, .003, BRASS), HD));
    // breastplate round the base of the neck, with a boss, and the girth
    const bp = taut(on(Fn, [0, 1.42, -.4], X, norm([0, -.7, -.71]), -.35, PI + .35, 17, .5, .006)); R.paint.push(strap(...bp, .034, .005, BLK)); const c = add(bp[0][8], bp[1][8], .008); R.gold.push(orb([.03, .036, .014], BRASS, c, 10, 6, [.35, 0, 0]));
    R.paint.push(strap(...on(Ft, [0, 1.25, -.02], X, Y, -PI - .1, .1, 10, .5, .006), .1, .006, 0x1b1c1d));
  }
  const FUR = [], furry = g => { const d = k.decal(g, 512, 512, (c, w, h) => {
    c.fillStyle = '#cfc6b0'; c.fillRect(0, 0, w, h); c.lineCap = 'round'; const inks = ['#bdb39c', '#d3cab5', '#ddd5c2', '#e6dfce', '#eee8d9'];
    for (let i = 0; i < 4200; i++) { const x = hash(i, 1) * 256, y = hash(i, 2) * h, r = 2 + hash(i, 3) * 3.4, a = hash(i, 4) * 7; c.strokeStyle = inks[Math.floor(hash(i, 5) * 2 + i / 4200 * 3)]; c.lineWidth = 1.4 + hash(i, 6) * 2.2; c.beginPath(); c.arc(x, y, r, a, a + 2.4); c.stroke(); }
    c.fillStyle = '#dcd9cf'; c.fillRect(260, 0, 252, h); for (let i = 0; i < 700; i++) { const x = 262 + hash(i, 7) * 248, y = hash(i, 8) * h - 60; c.strokeStyle = ['#b9b5a9', '#f3f1ea', '#ffffff', '#cfcbc0', '#fbfaf5'][Math.floor(hash(i, 9) * 5)]; c.lineWidth = .8 + hash(i, 10) * 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + hash(i, 11) * 6 - 3, y + 80, x + hash(i, 12) * 10 - 5, y + 170); c.stroke(); }
  }, { key: 'life-guard-fur', rough: .95 }); d.mat.bumpMap = d.mat.map; d.mat.bumpScale = 1.6; return d; };
  // sheepskin over the saddle
  { const nz = q(10, 4), na = q(17, 7), rows = []; for (let i = -1; i <= nz + 1; i++) { const f = clamp(i / nz, 0, 1), edge = i < 0 || i > nz, z = lerp(-.33, .47, f), A = 1.74 * (1 - .3 * Math.abs(f * 2 - 1) ** 3.2) + (far ? 0 : (i % 2 ? .035 : -.035)), row = []; for (let j = -1; j <= na + 1; j++) { const g = clamp(j / na, 0, 1), rim = edge || j < 0 || j > na, a = (g * 2 - 1) * A + (rim ? 0 : (hash(i, j) - .5) * .05), r = [sin(a), cos(a), 0], zz = z + (rim ? 0 : (hash(j, i + 40) - .5) * .02), p = hit(Ft, [0, 1.3, zz], r, .5), up = .05 * Math.exp(-(((f - .08) / .1) ** 2)) + .07 * Math.exp(-(((f - .86) / .11) ** 2)); row.push(add(p, r, rim ? -.004 : .034 + (far ? .008 : hash(i * 3, j * 7) * .026) + up * smooth(.75, .1, Math.abs(a)))); } rows.push(row); } FUR.push(loft(rows, WOOL, { open: true, uv: (a, b) => [.01 + a * .47, .02 + b * .96] })); }

  // ================================================================ the rider
  const ZC = .1, CU = [[1.855, .168, .135, .13], [1.885, .15, .118, .112], [1.96, .156, .13, .117], [2.05, .175, .15, .128], [2.13, .186, .152, .132], [2.19, .172, .132, .122], [2.235, .128, .098, .096], [2.262, .078, .07, .068]];
  const cu = y => { let i = 0; while (i < CU.length - 2 && CU[i + 1][0] < y) i++; const f = clamp((y - CU[i][0]) / (CU[i + 1][0] - CU[i][0]), 0, 1); return CU[i].map((v, j) => lerp(v, CU[i + 1][j], f)); };
  const shell = (y, a, o = 0) => { const [, rx, f, b] = cu(y), c = cos(a); return [sin(a) * (rx + o), y, ZC - c * ((c > 0 ? f + .01 * c ** 10 : b) + o)]; };
  const cs = q(18, 8), ringAt = (y, o) => Array.from({ length: cs }, (_, j) => shell(y, j / cs * full, o));
  // cuirass, red lining at its edges, brass studs
  R.gold.push(loft([ringAt(1.853, 0), ...curve(CU.map(c => [c[0]]), q(8, 4)).slice(1).map(c => ringAt(c[0], 0))], STEEL));
  R.cloth.push(loft([ringAt(1.862, .008), ringAt(1.844, .008)], RED));
  if (!far) for (let i = 0; i < 14; i++) R.gold.push(k.paint(new THREE.OctahedronGeometry(.0062, 0), BRASS, ...shell(1.875, (i + .5) / 14 * full, .002)));
  // skirts of the tunic
  { const L = [[1.87, .15, .115, .11], [1.82, .19, .145, .15], [1.765, .245, .165, .205], [1.715, .27, .15, .24]]; R.cloth.push(loft(L.map(([y, rx, f, b], i) => Array.from({ length: cs }, (_, j) => { const a = j / cs * full, c = cos(a), w = 1 + (i / 3) * .05 * sin(a * 7); return [sin(a) * rx * w, y + (i === 3 ? .02 * Math.abs(sin(a)) : 0), ZC - c * (c > 0 ? f : b) * w]; })), RED)); }
  if (!far) R.paint.push(strap(...((n) => { const P = [], N = []; for (let i = 0; i < n; i++) { const a = i / n * full; P.push(shell(1.9, a, .007)); N.push([sin(a), 0, -cos(a)]); } return [P, N]; })(18), .022, .003, 0x1a1a1a, true));
  // pouch belt over the left shoulder with its red cord
  { const n = q(8, 3), P = [], N = [], pt = (x, y, s) => { const [, rx, f, b] = cu(y), h = Math.sqrt(Math.max(.02, 1 - (x / rx) ** 2)), r = s > 0 ? f : b; P.push([x, y, ZC - s * h * r - s * q(.006, .02)]); N.push(norm([x / rx / rx, .1, -s * h / r])); };
    for (let i = 0; i <= n; i++) pt(lerp(-.105, .142, i / n), lerp(2.222, 1.915, i / n), 1); P.push([.166, 1.897, ZC]); N.push(X); for (let i = n; i >= 0; i--) pt(lerp(-.1, .138, i / n), lerp(2.225, 1.915, i / n), -1); P.push([-.105, 2.268, ZC]); N.push(Y);
    R.cloth.push(strap(P, N, .056, .004, WHITE, true)); if (!far) { R.cloth.push(strap(P.slice(0, n + 1).map((p, i) => add(p, N[i], .005)), N, .011, .003, 0xa3121b)); const b = P[n + 2 + 4]; R.paint.push(k.box(.14, .075, .03, BLK, b[0], b[1] - .01, b[2] + .018, 0, 0, -.62)); R.gold.push(orb([.02, .02, .006], BRASS, [b[0], b[1] - .01, b[2] + .036], 8, 4)); } }
  // collar
  R.cloth.push(loft([[2.25, .07, .072], [2.3, .06, .064], [2.322, .058, .062], [2.322, .045, .045]].map(([y, a, b]) => Array.from({ length: q(10, 6) }, (_, j) => { const w = j / q(10, 6) * full; return [sin(w) * a, y, .098 - cos(w) * b]; })), NAVY));
  if (!far) for (const s of [-1, 1]) R.gold.push(k.box(.03, .024, .006, BRASS, s * .024, 2.29, .036, .12, s * .4, 0));
  // sleeves, gauntlets, shoulder scales
  const arm = (P, gl) => { R.cloth.push(limb(P, RED, q(9, 5), q(9, 3), { warp: (u, w) => 1 + (far ? 0 : .05 * sin(u * 26 + w)) })); R.cloth.push(limb(gl, WHITE, q(8, 5), q(3, 2))); };
  arm([[.12, 2.222, ZC, .04], [.165, 2.216, ZC, .055, .062], [.205, 2.18, ZC, .072, .077], [.248, 2.08, .12, .066, .07], [.288, 1.965, .135, .06, .062], [.3, 1.9, .06, .056], [.29, 1.868, -.03, .046]], [[.299, 1.898, .055, .07], [.292, 1.872, -.03, .05], [.288, 1.858, -.075, .034, .038], [.286, 1.85, -.11, .032, .042]]);
  arm([[-.12, 2.222, ZC, .04], [-.165, 2.216, ZC, .055, .062], [-.205, 2.18, ZC, .072, .077], [-.246, 2.07, .115, .066, .07], [-.268, 1.955, .105, .06, .062], [-.215, 1.89, .01, .056], [-.14, 1.872, -.075, .046]], [[-.213, 1.89, .008, .07], [-.14, 1.872, -.078, .05], [-.095, 1.866, -.13, .034, .038], [-.055, 1.863, -.17, .032, .042]]);
  const fist = (x, y, z, ry) => { R.cloth.push(orb([.036, .046, .05], WHITE, [x, y, z], q(7, 5), q(5, 4), [0, ry, 0])); if (!far) for (let i = 0; i < 4; i++) R.cloth.push(k.put(limb([[-.03, 0, -.036, .011], [0, 0, -.054, .0125], [.034, 0, -.034, .011]], 0xdedbd0, 3, 2), { at: [x, y + .032 - i * .021, z], rot: [0, ry, 0] })); };
  fist(.284, 1.85, -.14, .5); fist(-.03, 1.862, -.205, -.7);
  // brass shoulder scales, each plate lapping over the one below
  for (const s of [-1, 1]) {
    const n = q(12, 4), P = curve([[s * .108, 2.13, -.047], [s * .118, 2.198, -.017], [s * .125, 2.244, .05], [s * .128, 2.256, .1], [s * .124, 2.234, .16], [s * .112, 2.17, .218]], n + 1), N = P.map((p, i) => { const t = norm(sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])), v = [s * .045, p[1] - 2.13, (p[2] - .1) * 1.1], d = v[0] * t[0] + v[1] * t[1] + v[2] * t[2]; return norm(add(v, t, -d)); });
    if (far) R.gold.push(strap(P.map((p, i) => add(p, N[i], .005)), N, .044, .005, BRASS));
    else { R.gold.push(strap(P, N, .036, .003, 0x8a6124)); for (let i = 0; i < n; i++) { const up = P[i][1] + P[i + 1][1], f = P[i][2] < .1, lo = f ? i : i + 1, hi = f ? i + 1 : i, a = add(add(P[lo], sub(P[lo], P[hi]), .3), N[lo], .0095), b = add(P[hi], N[hi], .004), w = lerp(.036, .05, clamp((up / 2 - 2.13) / .13, 0, 1)); R.gold.push(strap(f ? [a, b] : [b, a], f ? [N[lo], N[hi]] : [N[hi], N[lo]], w, .004, i % 2 ? BRASS : 0xc08a36)); } R.gold.push(orb([.022, .022, .012], BRASS, [s * .106, 2.115, -.056], 8, 4)); }
  }

  // legs: white leathers into jackboots
  for (const s of [-1, 1]) {
    R.cloth.push(limb([[s * .08, 1.735, .12, .07], [s * .15, 1.72, .04, .09, .088], [s * .275, 1.65, -.09, .084, .088], [s * .37, 1.55, -.2, .064, .07]], BUFF, q(8, 5), q(4, 2), { cap: false }));
    R.paint.push(limb([[s * .338, 1.592, -.145, .078, .084], [s * .374, 1.545, -.213, .076, .086], [s * .39, 1.47, -.205, .066, .076], [s * .394, 1.35, -.15, .062, .074], [s * .396, 1.2, -.1, .054, .062], [s * .396, 1.09, -.07, .046, .054], [s * .398, 1.04, -.06, .044, .058]], BLK, q(9, 5), q(7, 3)));
    R.paint.push(limb([[s * .396, 1.045, -.02, .034, .036], [s * .397, 1.045, -.06, .043, .046], [s * .402, 1.026, -.14, .042, .037], [s * .41, 1.006, -.225, .046, .029], [s * .415, 1.0, -.29, .026, .02]], BLK, q(8, 4), q(5, 2)));
    if (!far) {
      R.paint.push(k.box(.055, .024, .05, 0x0c0c0c, s * .397, 1.0, -.03)); const v = [s * .404, .985, -.165];
      R.gold.push(limb([[v[0], v[1] + .165, v[2] + .01, .006], [v[0] - s * .05, v[1] + .08, v[2], .007], [v[0] - s * .055, v[1] - .012, v[2], .008], [v[0] + s * .055, v[1] - .012, v[2], .008], [v[0] + s * .05, v[1] + .08, v[2], .007], [v[0], v[1] + .165, v[2] + .01, .006]], STEEL, 4, 6, { ref: S, cap: false }), k.box(.1, .01, .05, STEEL, v[0], v[1] - .008, v[2]));
      R.gold.push(limb([[s * .44, 1.06, -.05, .006], [s * .424, 1.062, .0, .007], [s * .397, 1.062, .03, .008], [s * .397, 1.066, .085, .006], [s * .397, 1.06, .1, .011]], STEEL, 3, 4, { ref: Y }));
    }
  }

  // sword, upright at the carry
  { const b = [.285, 1.815, -.158], t = [.262, 2.8, -.085], ax = norm(sub(t, b)), at = f => add(b, ax, f), rows = [[.09, .0145, .005], [.5, .013, .004], [.9, .011, .0035], [.965, .0075, .0025], [.995, .0008, .0008]].map(([f, w, d]) => { const c = at(f); return [[0, -w], [d, 0], [0, w], [-d, 0]].map(([x, z]) => [c[0] + x, c[1], c[2] + z]); }); const bl = loft(rows, 0xe3e8ec); R.gold.push(far ? bl : bl);
    R.gold.push(limb([[...at(-.055), .012], [...at(-.03), .016], [...at(.08), .012]], far ? STEEL : BRASS, 6, 3));
    if (!far) { const g = new THREE.SphereGeometry(1, 9, 3, 0, full, 0, PI * .5); R.gold.push(k.put(k.paint(g, STEEL), { at: at(.062), scale: [.05, .022, .062], rot: [0, 0, 0] }), k.put(k.cyl(.05, .046, .006, STEEL, 9), { at: at(.062), scale: [1, 1, 1.24] }), limb([[...add(at(.06), [.004, 0, -.055]), .007, .014], [...add(at(.01), [.006, 0, -.064]), .006, .016], [...add(at(-.04), [.002, 0, -.035]), .005, .01], [...at(-.05), .005]], STEEL, 4, 4)); }
    // scabbard on the near side
    R.gold.push(limb([[-.33, 1.72, .24, .013, .018], [-.375, 1.4, .37, .012, .017], [-.4, 1.02, .5, .01, .015], [-.401, 1.0, .507, .014, .024]], STEEL, q(6, 4), q(4, 2)));
    if (!far) { for (const [y, z, x] of [[1.62, .28, -.345], [1.38, .378, -.377]]) R.gold.push(orb([.019, .011, .024], BRASS, [x, y, z], 7, 4)); R.cloth.push(limb([[-.16, 1.85, .12, .003, .012], [-.27, 1.77, .19, .003, .012], [-.35, 1.63, .275, .003, .012]], WHITE, 4, 3), limb([[-.15, 1.85, .18, .003, .012], [-.3, 1.66, .34, .003, .012], [-.375, 1.39, .39, .003, .012]], WHITE, 4, 4)); } }

  // ---------------------------------------------------------------- face
  const HC = [0, 2.45, .085], Ff = field([[E([0, .02, .01], [.073, .1, .092]), .04], [E([0, -.055, -.028], [.05, .055, .052]), .04], [E([0, -.088, -.054], [.021, .018, .018]), .025], [C([0, .012, -.082], [0, -.03, -.101], .009, .0125), .014], [E([.012, -.033, -.09], [.009, .008, .01]), .01], [E([0, -.058, -.079], [.024, .007, .012]), .008], [E([0, -.068, -.077], [.02, .006, .012]), .006], [E([.03, .026, -.072], [.028, .009, .014]), .014], [E([.042, -.025, -.05], [.022, .022, .022]), .025]]);
  { const n = q(14, 5), st = Array.from({ length: n }, (_, i) => ({ c: [0, 0, -.01], a: X, b: [0, 0, -1], t: Y, lift: lerp(-1.25, .75, i / (n - 1)), max: .2 })); const g = cast(Ff, st, q(14, 7), SKIN, Ff, { cull: p => p[1] > .062 && p[2] > -.075, tint: (p, n, c) => { if (p[2] < -.07 && Math.abs(p[0]) < .024 && p[1] < -.054 && p[1] > -.073) c.lerp(new THREE.Color(0x8d4236), .6); else if (p[2] < -.02 && p[1] < 0) c.lerp(new THREE.Color(0xb4654e), .22 * smooth(.02, .05, Math.abs(p[0]))); if (p[2] > .035) c.set(0x2c1d15); if (n[1] < -.5) c.multiplyScalar(.75); } }); R.cloth.push(k.put(g, { at: HC }), limb([[0, 2.25, .1, .046], [0, 2.4, .1, .05]], SKIN, q(8, 5), 1, { cap: false })); }
  if (!far) R.cloth.push(k.put(limb([[-.021, .001, .008, .0014], [0, -.0005, -.002, .0022], [.021, .001, .008, .0014]], 0x6e3028, 3, 4), { at: add(HC, [0, -.063, -.0885]) }));
  if (!far) for (const s of [-1, 1]) R.cloth.push(orb([.0112, .0052, .006], 0xd9d2c8, add(HC, [s * .029, .006, -.0785]), 6, 3), orb([.0056, .0056, .004], 0x1d1411, add(HC, [s * .0285, .0045, -.0835]), 6, 3), k.put(limb([[-.0145, -.0025, .006, .0025], [0, .0015, -.0015, .0042], [.0145, -.002, .007, .0025]], 0xa06a50, 4, 3), { at: add(HC, [s * .029, .0085, -.0825]) }), k.put(limb([[-.017, -.002, .004, .003], [0, .003, 0, .004], [.017, 0, .006, .003]], 0x3a251a, 4, 2), { at: add(HC, [s * .031, .024, -.087]) }), orb([.008, .022, .015], SKIN, add(HC, [s * .074, -.006, .012]), 6, 5));
  // helmet: polished steel dome, peak and neck guard drawn out of one skin, brass on every edge
  const hz = .093, rim = a => { const c = cos(a), f = smooth(.35, 1, c), b = smooth(.1, 1, -c); return [.093 + .004 + b * .012, .112 + f * .05 + b * .06, 2.487 - b * .085 + f * .004]; }, hs = q(20, 8);
  const hr = (f, o = 0) => Array.from({ length: hs }, (_, j) => { const a = j / hs * full; if (f < 0) { const [x, z, y] = rim(a); return [sin(a) * (x + o), y + f * .0, hz - cos(a) * (z + o)]; } const c = cos(f * PI / 2), y = 2.505 + sin(f * PI / 2) * .128; return [sin(a) * (.094 * c + o), y - (cos(a) < 0 ? .02 * (1 - f) * -cos(a) : 0), hz - cos(a) * (.113 * c + o)]; });
  R.gold.push(loft([hr(-1, -.012).map(p => add(p, Y, .004)), hr(-1), ...(far ? [0, .4, .75, 1] : [0, .15, .34, .55, .78, 1]).map(f => hr(f))], STEEL));
  if (!far) {
    const rp = hr(-1), rn = rp.map(p => norm([p[0], 0, p[2] - hz])); R.gold.push(strap(rp, rn, .009, .004, BRASS, true));
    // laurel and Garter star
    const st = Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? .017 : .034, a = i / 16 * full; return [sin(a) * r, cos(a) * r]; }); const pl = { at: [0, 2.558, hz - .1115], rot: [.42, PI, 0] }; R.gold.push(k.put(k.plate(st, .008, STEEL), pl), k.put(k.cyl(.013, .013, .012, 0x8d1a1c, 7, 0, 0, .002, PI / 2), pl)); for (const s of [-1, 1]) R.gold.push(limb([[s * .012, 2.518, hz - .118, .006], [s * .038, 2.53, hz - .112, .01, .007], [s * .046, 2.56, hz - .1, .01, .007], [s * .034, 2.588, hz - .084, .004]], BRASS, 5, 4, { cap: false }));
    for (const s of [-1, 1]) R.gold.push(orb([.008, .018, .018], BRASS, [s * .099, 2.497, hz - .012], 6, 3));
  }
  { const n = q(12, 5), P = [], N = []; for (let i = 0; i <= n; i++) { const w = lerp(-1.75, 1.75, i / n), v = Math.abs(w) / 1.75, r = [sin(w), 0, -cos(w)], c = [0, lerp(-.0855, .045, v ** 1.5), .0], p = hit(Ff, c, r, .2); P.push(add(add(p, HC), r, i % 2 ? .003 : .007)); N.push(r); } R.gold.push(strap(P, N, .0145, .003, BRASS)); } // chin scales, worn under the lip
  R.gold.push(k.lathe([[.034, 0], [.03, .008], [.016, .016], [.012, .05], [.018, .056], [0, .066]], BRASS, q(8, 5), 0, 2.626, hz));
  // plume: horsehair springing from the spike and falling round the helmet
  { const n = q(23, 8), m = q(7, 4), rows = [], gs = [0, .05, .15, .3, .5, .72, .88, 1], fs = far ? [0, .1, .3, .65, 1] : gs; for (let i = 0; i <= m; i++) { const f = fs[i]; rows.push(Array.from({ length: n }, (_, j) => { const a = j / n * full, c = cos(a), bk = smooth(.55, -.5, c), low = lerp(2.625, 2.42, bk) + (far ? 0 : (hash(j, 3) - .5) * .05), y = i === 0 ? 2.772 : lerp(2.766, low, f), lump = 1 + (far ? 0 : (j % 2 ? .07 : -.07) * smooth(0, .3, f)), e = clamp((y - 2.505) / .128, 0, 1), dome = Math.sqrt(1 - e * e), puff = .062 * Math.sqrt(clamp((2.772 - y) / .05, 0, 1)), r = i === 0 ? .001 : Math.max(puff, dome * .1 + .012) * lump, fl = 1 + .1 * smooth(.6, 1, f); return [sin(a) * r * .98 * fl, y, hz + .004 - c * r * (1 + .2 * dome) * fl]; })); } rows.push(rows[m].map(p => [p[0] * .85, p[1] + .012, hz + (p[2] - hz) * .85])); FUR.push(loft(rows, 0xf1efe8, { uv: (a, b) => [.53 + Math.abs(b * 2 - 1) * .45, .98 - a * .9] })); }

  // ---------------------------------------------------------------- joints
  const HB = HD(BIT), bit = add(POLL, HB), rel = sub(bit, HAND), rein = [];
  for (const s of [-1, 1]) for (const [d, w] of far ? [[0, .012]] : [[0, .009], [.045, .007]]) { const e = [s * BIT[0] - HAND[0] + s * .008, rel[1] - (d ? .077 : 0), rel[2] - (d ? .014 : 0)]; rein.push(limb([[s * .012, d ? -.03 : .0, -.03, .003, w], [s * .11 + .02, -.022 - d * .8, -.17, .003, w], [s * .152 + .02, -.055 - d, -.36, .003, w], [s * .135 + .02, -.1 - d, -.6, .003, w], [...e, .003, w]], 0x17181a, 3, q(7, 4), { cap: false })); }
  const L0 = hyp(rel[1], rel[2]), A0 = Math.atan2(rel[1], -rel[2]);
  const J = {
    head: { at: POLL, parts: H.gold.length ? { gold: H.gold, paint: H.paint } : {}, extra: [{ geo: k.merge(H.coat), mat: hair }] },
    tail: { at: DOCK, extra: [{ geo: k.merge(tail), mat: hair }] }, rein: { at: HAND, parts: { paint: rein } },
  };
  for (const [n, s] of [['earL', -1], ['earR', 1]]) J[n] = { at: HD([s * .052, .012, .03]), rot: [-.25, -s * .35, -s * .2], parent: 'head', extra: [{ geo: ear(s), mat: hair }] };
  const pulse = (t, every, len, at) => { const u = ((t + at) % every) / len; return u < 1 ? sin(u * PI) ** 2 : 0; };
  return {
    parts: R, extra: [{ geo: k.merge(coat), mat: hair }, furry(k.merge(FUR))], joints: J,
    animate(J, t) {
      const nod = .025 * sin(t * .7) - .13 * pulse(t, 11, 1.5, 3) * (1 + .5 * sin(t * 6)) + .07 * pulse(t, 17, 1.1, 9); J.head.rotation.x = nod;
      const c = cos(nod), s = sin(nod), y = POLL[1] + HB[1] * c - HB[2] * s - HAND[1], z = POLL[2] + HB[1] * s + HB[2] * c - HAND[2], g = hyp(y, z) / L0; J.rein.rotation.x = Math.atan2(y, -z) - A0; J.rein.scale.set(1, g, g);
      const sw = pulse(t, 7, 1.9, 2); J.tail.rotation.set(.05 * sin(t * .9) + .16 * sw, .25 * sw * sin(t * 3.3), .05 * sin(t * 1.1) + .42 * sw * sin(t * 3.3));
      const l = pulse(t, 5.3, .35, 1) + pulse(t, 5.3, .3, .55), r = pulse(t, 6.7, .4, 4); J.earL.rotation.set(-.25 + .1 * sin(t * .4), .35 + .9 * l, .2 + .25 * l); J.earR.rotation.set(-.25 + .08 * sin(t * .5 + 1), -.35 - .9 * r, -.2 - .25 * r);
    },
  };
}
