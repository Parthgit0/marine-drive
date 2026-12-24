// Victoria Memorial: built in its own frame (+z = up The Mall, +x = towards Green Park), then turned and moved onto the map.
const C = [3.05, 2.25], YAW = 2.1277, SA = Math.sin(YAW), CA = Math.cos(YAW);                 // centre and bearing measured from the map footprint
const world = (x, z) => [+(C[0] + x * CA + z * SA).toFixed(2), +(C[1] - x * SA + z * CA).toFixed(2)];
const circle = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2; return world(Math.sin(a) * 26.7, Math.cos(a) * 26.7); });
const LIONS = [[-1, 1], [1, 1], [1, -1], [-1, -1]];                                            // Progress, Peace, Agriculture, Manufacture
const plinthRing = ([sx, sz]) => [[8.7, 21], [11.7, 21], [11.7, 26], [8.7, 26]].map(([x, z]) => world(x * sx, z * sz));

export const meta = {
  id: 'victoria_memorial', name: 'Victoria Memorial',
  about: 'Unveiled in 1911, it carries a marble Queen Victoria gazing up The Mall and a gilded Winged Victory on top.',
  kind: 'landmark', at: [51.50186, -0.14063], replaces: [14296, 18471, 18472, 18473, 18474],
  solid: [circle, ...LIONS.map(plinthRing)],
};

const MARBLE = 0xd0cabd, MARBLE2 = 0xbfb9ac, BRONZE = 0x64573f, GOLD = 0xf3c65c, T = 2.2; // T: height of the terrace

// the monument is floodlit after dark: the shared stone and gilding, plus warm light from below
const far0 = d => d > 0 ? .28 : 1, lit = new Map();
function flood(k, slot, power) {
  if (!lit.has(slot)) { const a = k.materials()[slot], m = a.clone(); m.onBeforeCompile = s => { a.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .54) * uNight * ${power.toFixed(2)} * (.5 - .5 * kN.y) * mix(1., .5, smoothstep(5., 17., kP.y) * (1. - smoothstep(17., 17.3, kP.y)));`); }; m.customProgramCacheKey = () => a.customProgramCacheKey() + 'vicmem' + power; m.name = slot; lit.set(slot, m); }
  return lit.get(slot);
}

export function build(k, detail) {
  let LOD = far0(detail); const lod = (q, f) => { const was = LOD; LOD *= q; const g = f(); LOD = was; return g; };
  const { THREE, hash, box, cyl, lathe, put, prism, merge, wallWith } = k, far = detail > 0, PI = Math.PI, { sin, cos, abs, max, min, exp, hypot } = Math;
  const n_ = (a, lo = 5) => max(lo, Math.round(a * LOD)), sub_ = n => LOD < .5 ? 1 : LOD < .8 ? max(1, Math.round(n * .5)) : n, tmp = new THREE.Color(), mix = (a, b, t) => a + (b - a) * t;

  // ---- surfaces with colour in the folds: f(u, v) -> [x, y, z, brightness]
  function surf(nu, nv, f, hex, close = true) {
    const P = [], K = [], I = [], m = close ? nu : nu + 1; tmp.set(hex); const { r, g, b } = tmp;
    for (let i = 0; i <= nv; i++) for (let j = 0; j < m; j++) { const q = f(j / nu, i / nv), s = q[3] ?? 1; P.push(q[0], q[1], q[2]); K.push(r * s, g * s, b * s); }
    const same = (a, b) => abs(P[a * 3] - P[b * 3]) + abs(P[a * 3 + 1] - P[b * 3 + 1]) + abs(P[a * 3 + 2] - P[b * 3 + 2]) < 1e-5; // skip the slivers at the poles
    for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const a = i * m + j, c = i * m + (j + 1) % m; if (!same(a, c)) I.push(a, c, a + m); if (!same(a + m, c + m)) I.push(c, c + m, a + m); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); G.setIndex(I); G.computeVertexNormals(); return G.toNonIndexed();
  }
  // profile [[r, y], ...] swept round the axis between two angles; crisp profile, smooth round
  function sweep(prof, seg, hex, a0 = 0, a1 = PI * 2) {
    const P = [], N = [], push = (p, a, n) => { P.push(sin(a) * p[0], p[1], cos(a) * p[0]); N.push(sin(a) * n[0], n[1], cos(a) * n[0]); };
    for (let i = 0; i < prof.length - 1; i++) { const p = prof[i], q = prof[i + 1], l = hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; for (let j = 0; j < seg; j++) { const a = mix(a0, a1, j / seg), b = mix(a0, a1, (j + 1) / seg); push(p, a, n); push(p, b, n); push(q, a, n); push(p, b, n); push(q, b, n); push(q, a, n); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return k.paint(G, hex);
  }
  // profile [[out, y], ...] run round a plan ring (same turning sense as sweep), mitred at the corners
  function mould(ring, prof, hex) {
    const n = ring.length, E = ring.map((p, i) => { const q = ring[(i + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
    const M = E.map((e, i) => { const d = E[(i + n - 1) % n], c = 1 + e[0] * d[0] + e[1] * d[1]; return [(e[0] + d[0]) / c, (e[1] + d[1]) / c]; }), at = (i, [o, y]) => { i %= n; return [ring[i][0] + M[i][0] * o, y, ring[i][1] + M[i][1] * o]; }, P = [];
    for (let s = 0; s < prof.length - 1; s++) for (let i = 0; i < n; i++) { const a = at(i, prof[s]), b = at(i + 1, prof[s]), c = at(i, prof[s + 1]), d = at(i + 1, prof[s + 1]); P.push(...a, ...b, ...c, ...b, ...d, ...c); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.computeVertexNormals(); return k.paint(G, hex);
  }
  const square = a => [[-a, a], [a, a], [a, -a], [-a, -a]];
  const catmull = (L, t) => { const n = L.length - 1, x = min(n - 1e-6, max(0, t * n)), i = Math.floor(x), f = x - i, a = L[max(0, i - 1)], b = L[i], c = L[i + 1], d = L[min(n, i + 2)]; return b.map((_, q) => { const A = a[q] ?? 0, B = b[q] ?? 0, C2 = c[q] ?? 0, D = d[q] ?? 0; return .5 * (2 * B + (C2 - A) * f + (2 * A - 5 * B + 4 * C2 - D) * f * f + (3 * B - A - 3 * C2 + D) * f * f * f); }); };
  // cloth: rings [y, cx, cz, rx, rz, fold depth], folds sharpen into ridges and shade themselves
  function robe(rings, hex, { seg = 40, sub = 3, folds = 9, seed = 1, twist = .8, cut } = {}) {
    seg = n_(seg, 8); const nv = far ? Math.ceil((rings.length - 1) * .75) : (rings.length - 1) * sub_(sub), amp = far ? .5 : 1;
    return surf(seg, nv + 2, (u, v) => {
      const vv = min(1, max(0, (v * (nv + 2) - 1) / nv)), q = catmull(rings, vv), end = v === 0 || v === 1 ? 0 : 1, a = u * PI * 2;
      const w1 = abs(sin(folds * a / 2 * 1 + hash(seed, 1) * 6 + twist * sin(q[0] * 2.3 + seed))), w = folds % 2 ? abs(sin((folds + 1) * a / 2 + hash(seed, 1) * 6 + twist * sin(q[0] * 2.3 + seed))) : w1, w2 = .5 + .5 * cos((folds + 4) * a + seed * 1.7 - twist * 1.4 * q[0]);
      const d = (1 - w) * .72 + w2 * .28, f = (1 + (d - .4) * (q[5] || 0) * amp) * (cut ? cut(a, q[0]) : 1); return [q[1] + sin(a) * q[3] * f * end, q[0], q[2] + cos(a) * q[4] * f * end, 1 - min(.5, (1 - d) * (q[5] || 0) * 2.6)];
    }, hex);
  }
  // round limb through points [x, y, z, r], frames carried along so that it never twists
  function limb(pts, hex, seg = 9, sub = 4, mod) {
    seg = n_(seg, 4); const nv = far ? max(2, Math.ceil((pts.length - 1) * .6)) : (pts.length - 1) * sub_(sub), R = [], V = (x, y, z) => new THREE.Vector3(x, y, z); for (let i = 0; i <= nv; i++) R.push(catmull(pts, i / nv)); let nx = null; const F = R.map((q, i) => { const a = R[max(0, i - 1)], b = R[min(nv, i + 1)], t = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); if (!nx) nx = abs(t.x) < .8 ? V(1, 0, 0) : V(0, 0, 1); nx.addScaledVector(t, -nx.dot(t)).normalize(); return [nx.clone(), t.clone().cross(nx)]; });
    return surf(seg, nv + 2, (u, v) => { const i = Math.round(v * (nv + 2)) - 1, c = min(nv, max(0, i)), q = R[c], e = i < 0 || i > nv ? 0 : 1, a = u * PI * 2, [x, y] = F[c], m = mod ? mod(a, c / nv) : 1, X = cos(a) * q[3] * e * m, Y = sin(a) * q[3] * e * m; return [q[0] + x.x * X + y.x * Y, q[1] + x.y * X + y.y * Y, q[2] + x.z * X + y.z * Y, mod ? min(1, .3 + m * .7) : 1]; }, hex);
  }
  const blob = (rx, ry, rz, hex, x = 0, y = 0, z = 0, d = null, nu = 14, nv = 9) => surf(n_(nu, 5), n_(nv, 3), (u, v) => { const a = u * PI * 2, b = (v - .5) * PI, X = sin(a) * cos(b), Y = sin(b), Z = cos(a) * cos(b), f = d ? d(a, b, X, Y, Z) : 1; return [x + X * rx * f, y + Y * ry * f, z + Z * rz * f, d ? min(1, .35 + .65 * f) : 1]; }, hex);
  // a head looking along +z, chin near y = -.11
  function head(hex, { hair = 'bun', fine = 1, full = 0 } = {}) {
    const g2 = (x, s) => exp(-x * x / (s * s)), H = surf(n_(20 * fine | 0, 6), n_(16 * fine | 0, 4), (u, v) => { const a = u * PI * 2, b = (v - .5) * PI, X = sin(a) * cos(b), Y = sin(b), Z = cos(a) * cos(b), fr = max(0, Z); let x = X * (.076 + full * .008) * (1 - .3 * max(0, -Y) ** 2 * (1 - full)), y = Y * .113, z = Z * .096;
      const nose = g2(X, .17) * fr * (Y < .12 && Y > -.42 ? (.12 - Y) / .42 * (Y < -.22 ? (Y + .42) / .2 : 1) : 0), eye = g2(abs(X) - .36, .16) * g2(Y - .08, .13) * fr, mouth = g2(X, .3) * g2(Y + .5, .07) * fr, brow = g2(abs(X) - .3, .3) * g2(Y - .27, .1) * fr, chin = g2(X, .3) * g2(Y + .82, .16) * fr;
      z += nose * .034 - eye * .011 - mouth * .008 + brow * .005 + chin * .014; return [x, y, z, 1 - eye * .16 - mouth * .2]; }, hex), out = [H];
    if (far) hair = ''; if (hair) out.push(blob(.088, .118, .104, hex, 0, .022, -.016, (a, b, X, Y, Z) => (Z > .25 && Y < .5 ? .8 : 1) * (1 + .04 * cos(a * 13 + Y * 9)) * (hair === 'bun' && Y < -.5 ? .8 : 1), 22, 12)); if (hair === 'bun') out.push(blob(.045, .045, .045, hex, 0, .03, -.13, a => 1 + .08 * cos(a * 7), 9, 6)); if (hair === 'long') out.push(limb([[0, .02, -.09, .06], [.02, -.12, -.1, .065], [0, -.24, -.11, .045], [.02, -.34, -.13, .015]], hex, 7)); return out;
  }
  // a person 1.75 m tall facing +z. arms and legs as joint positions; skirt as robe rings
  function human(o) { return lod(o.q ?? .53, () => human_(o)); }
  function human_(o) {
    const h = o.hex ?? MARBLE, m = o.male, P = [], py = o.py ?? .93, dx = o.sway ?? 0, lz = o.lean ?? 0, S = o.seed ?? 1, top = py + .5, w = m ? 1.12 : 1;
    P.push(robe([[py - .1, 0, 0, .15 * w, .115, 0], [py, 0, 0, .172, .125, 0], [py + .16, dx * .5, lz * .3, (m ? .142 : .125), .1, 0], [py + .33, dx, lz * .7 + .012, .158 * w, m ? .128 : .135, 0], [py + .45, dx, lz - .005, .172 * w, .095, 0], [py + .505, dx, lz - .01, .105 * w, .072, 0], [py + .54, dx, lz, .056, .054, 0], [py + .62, dx, lz + .012, .05, .052, 0]].map(r => { r[5] = o.bare ? 0 : .13; return r; }), h, { seg: o.bare ? 16 : 26, folds: 7, seed: S, twist: 2.4, sub: 2 }));
    if (!m && !far) for (const s of [-1, 1]) P.push(blob(.07, .068, .05, h, dx + s * .066, py + .34, lz * .7 + .092, null, 14, 10)); if (o.bare && m && !far) for (const s of [-1, 1]) P.push(blob(.085, .06, .04, h, dx + s * .08, py + .37, lz * .7 + .105, null, 9, 6));
    P.push(...put(head(h, { hair: o.hair ?? (m ? 'short' : 'bun') }), { at: [dx, top + .19, lz + .03], rot: [o.nod ?? 0, o.turn ?? 0, 0] }));
    for (const [s, A] of [[-1, o.armR], [1, o.armL]]) if (A) { const sh = [dx + s * .175 * w, py + .44, lz - .005], r = m ? 1.18 : 1, sl = o.sleeves ? 1.55 : 1, [e, q] = A; P.push(limb([[sh[0] - s * .05, sh[1] - .01, sh[2], .06 * r], [...sh, .06 * r * (sl > 1 ? 1.15 : 1)], [mix(sh[0], e[0], .5), mix(sh[1], e[1], .5), mix(sh[2], e[2], .5), .052 * r * sl], [...e, .042 * r * sl], [mix(e[0], q[0], .4), mix(e[1], q[1], .4), mix(e[2], q[2], .4), .041 * r * (sl > 1 ? 1.7 : 1)], [...q, .027 * r]], h, 9, 2)); if (far) continue; const l = hypot(q[0] - e[0], q[1] - e[1], q[2] - e[2]), d = [0, 1, 2].map(i => (q[i] - e[i]) / l); P.push(limb([[...q, .03], [q[0] + d[0] * .06, q[1] + d[1] * .06, q[2] + d[2] * .06, .042], [q[0] + d[0] * .13, q[1] + d[1] * .13, q[2] + d[2] * .13, .022]], h, 7, 2)); }
    for (const [s, L] of [[-1, o.legR], [1, o.legL]]) if (L) { const [q, a] = L, hp = [s * .09, py - .03, 0], cv = o.cover ? 1.12 : 1; P.push(limb([[...hp, .1 * cv], [mix(hp[0], q[0], .5), mix(hp[1], q[1], .5), mix(hp[2], q[2], .5), .088 * cv], [...q, .062 * cv], [mix(q[0], a[0], .35), mix(q[1], a[1], .35), mix(q[2], a[2], .35) - .012, .06 * cv], [...a, .036 * cv]], h, 10, 3)); if (far) continue; const f = o.foot?.[s] ?? [0, -.03, .16]; P.push(limb([[a[0], a[1] - .015, a[2] - .05, .034], [a[0], a[1] - .02, a[2] + .03, .043], [a[0] + f[0], a[1] + f[1], a[2] + f[2], .026]], h, 7, 2)); }
    if (o.skirt) P.push(robe(o.skirt, h, { seg: o.fseg ?? 38, folds: o.folds ?? 11, seed: S + 3, twist: o.twist ?? .7 })); return P;
  }
  const seatRobe = (w = 1, hem = 0) => [[hem, 0, .4, .3 * w, .27, .3], [.12, 0, .38, .26 * w, .25, .26], [.36, 0, .3, .24 * w, .3, .2], [.5, 0, .22, .25 * w, .35, .12], [.57, 0, .12, .24 * w, .3, .1], [.62, 0, .0, .21, .17, .1], [.72, 0, -.02, .17, .125, .1]];
  const standRobe = (o = {}) => [[0, 0, o.back ?? -.02, .3, .27, .3], [.1, 0, o.back ?? -.02, .26, .23, .3], [.4, 0, 0, .215, .185, .26], [.7, 0, 0, .2, .165, .2], [.95, 0, 0, .185, .14, .14], [1.08, 0, 0, .135, .11, .1], [1.13, 0, 0, .12, .1, 0]];

  // feathers and wings: leading edge given in a flat (out, up) frame, bent back by `sweepBack`
  function feather(b, d, len, w, nrm, hex, th = .012) { const D = new THREE.Vector3(...d).normalize(), N = new THREE.Vector3(...nrm).normalize(), S = N.clone().cross(D).normalize(), R = far ? [[0, .6], [1, .5]] : [[0, .5], [.6, 1], [1, .12]], m = R.length - 1; return surf(4, m, (u, v) => { const [t, q] = R[Math.round(v * m)], a = u * PI * 2, x = cos(a) * w * q, y = sin(a) * th * (1.2 - t), dip = -t * t * len * .06; return [b[0] + D.x * len * t + S.x * x + N.x * (y + dip), b[1] + D.y * len * t + S.y * x + N.y * (y + dip), b[2] + D.z * len * t + S.z * x + N.z * (y + dip), .86 + .14 * abs(cos(a))]; }, hex); }
  function wing(side, { edge, ang, len, back = .5, hex, n = 15, w = .062 }) {
    const c = cos(back), s = -sin(back), to = (a, b, off = 0) => [side * (a * c - off * s * 0) + side * off * -s, b, a * s + off * c * 1], nrm = [side * -s, 0, c], P = [], L = far ? [[1, 1, 0]] : [[1, 1, 0], [.62, .92, 1], [.34, .85, 2]]; if (far) n = 6;
    for (const [q, ww, i] of L) for (let j = 0; j < n - i; j++) { const t = (j + .5 * (i % 2) + .3) / (n - .4), p = catmull(edge, min(1, t)), a = mix(ang[0], ang[1], t ** 1.15), ln = catmull(len.map(x => [x]), t)[0] * q * (1 + .05 * (hash(j, i) - .5)); P.push(feather(to(p[0], p[1], 0), [side * cos(a) * c, sin(a), cos(a) * s], ln, w * ww * (far ? 3 : 1), nrm, hex, .012 + i * .012)); }
    P.push(limb(edge.map(([a, b], i) => [...to(a, b), .055 * (1 - .6 * i / (edge.length - 1))]), hex, 7, 3)); return P;
  }
  const wings = o => [...put(wing(1, o), { at: [.07, o.y, o.z ?? -.1] }), ...put(wing(-1, o), { at: [-.07, o.y, o.z ?? -.1] })];

  function lion(hex) { return lod(.5, () => lion_(hex)); }
  function lion_(hex) { // shoulder 1.15 m, walking to +z
    const P = [robe2([[-1.02, .93, .02, .02], [-.98, .95, .16, .2], [-.72, .95, .25, .31], [-.3, .92, .22, .27], [.1, .9, .25, .32], [.45, .93, .28, .39], [.72, 1.03, .25, .34], [.9, 1.15, .18, .24]], hex)];
    P.push(blob(.33, .47, .3, hex, 0, 1.12, .66, (a, b, X, Y) => .86 + .2 * abs(sin(a * 6.5 + Y * 5 + sin(b * 9))) + .06 * cos(b * 11), 40, 22), blob(.27, .36, .2, hex, 0, 1.26, .84, (a, b, X, Y) => .84 + .22 * abs(sin(a * 5.5 + 2 + Y * 4)), 30, 14));
    P.push(blob(.165, .175, .2, hex, 0, 1.34, .98, null, 14, 10), limb([[0, 1.31, 1.02, .13], [0, 1.28, 1.16, .105], [0, 1.27, 1.25, .085], [0, 1.26, 1.29, .05]], hex, 10, 2), limb([[0, 1.215, 1.0, .09], [0, 1.2, 1.17, .065], [0, 1.2, 1.22, .03]], hex, 8, 2), limb([[0, 1.42, 1.02, .05], [0, 1.37, 1.2, .042], [0, 1.345, 1.3, .04]], hex, 7, 2)); for (const s of [-1, 1]) if (!far) P.push(blob(.05, .065, .03, hex, s * .15, 1.5, .9, null, 8, 6), limb([[s * .04, 1.44, 1.13, .02], [s * .09, 1.44, 1.12, .032], [s * .13, 1.4, 1.06, .02]], hex, 6, 2));
    const leg = (s, a) => P.push(limb([[s * .1, a[0][0] + .19, a[0][1] - .02, a[0][2] * .45], ...a.map(([y, z, r], i) => [s * (i ? .17 : .155), y, z, r * (i ? 1.12 : 1.02)])], hex, 9, 2), blob(.085, .06, .13, hex, s * .17, .055, a[a.length - 1][1] + .05, null, 10, 6));
    leg(1, [[.95, .48, .17], [.68, .5, .13], [.45, .6, .085], [.24, .72, .07], [.08, .78, .07]]); leg(-1, [[.95, .45, .17], [.68, .4, .13], [.45, .38, .085], [.24, .33, .07], [.08, .34, .07]]); leg(1, [[.95, -.72, .22], [.68, -.62, .17], [.48, -.68, .095], [.3, -.88, .068], [.08, -.86, .065]]); leg(-1, [[.95, -.7, .22], [.68, -.52, .17], [.48, -.48, .095], [.3, -.62, .068], [.08, -.54, .065]]);
    P.push(limb([[0, 1.05, -.98, .045], [.03, .92, -1.18, .035], [.06, .62, -1.26, .028], [.1, .4, -1.18, .028], [.12, .32, -1.08, .06], [.12, .3, -.98, .012]], hex, 6, 3)); return P;
  }
  function robe2(L, hex) { return surf(n_(16, 7), far ? 6 : 18, (u, v) => { const q = catmull(L, v), a = u * PI * 2; return [sin(a) * q[2], q[1] - cos(a) * q[3], q[0]]; }, hex); }

  // ================= the ground, steps and basins
  const stone = [], plain = [], bronze = [], gold = [], water = [], glow = [], extra = [], Q = far ? .4 : 1, A0 = .413, A1 = PI - A0;
  const paving = 0xc3beb2, N = Math.round(75 * Q);
  plain.push(sweep([[26.35, 0], [26.35, .16], [0, .16]], N, 0xb4afa4));
  plain.push(sweep([[16, .16], [16, T], [15.6, T + .001], [11.3, T + .001]], N, paving), sweep([[11.3, T + .001], [10.7, T + .001]], N, 0x9c968a), sweep([[10.7, T + .001], [0, T + .001]], N, paving)); if (!far) plain.push(sweep([[15.2, T + .008], [14.8, T + .008]], N, 0x9c968a));
  for (const f of [0, PI]) { // two broad flights, flaring outwards
    const r0 = [26.2, 25.8, 25.4, 25, 24.6], h0 = .15, L1 = .75, r1 = Array.from({ length: 9 }, (_, i) => 19.9 - i * .4), w = .418, st = (r, a, b, inn, i) => plain.push(sweep(far ? [[r, a], [r, b], [inn, b]] : [[r - .03, a], [r - .03, b - .035], [r, b - .03], [r - .01, b], [inn, b]], Math.round(13 * Q), i % 2 ? 0xc4bfb4 : 0xcbc6bb, f - w, f + w));
    r0.forEach((r, i) => st(r, i * h0, (i + 1) * h0, i < 4 ? r0[i + 1] - .05 : 19.8, i)); r1.forEach((r, i) => st(r, L1 + i * (T - L1) / 9, L1 + (i + 1) * (T - L1) / 9, i < 8 ? r1[i + 1] - .05 : 15.7, i));
  }
  const side = (s, g) => put(g, { rot: [0, s > 0 ? PI / 2 : -PI / 2, 0] });                       // things built facing +z, sent to the park and palace-side basins
  for (const s of [1, -1]) {
    const a0 = s > 0 ? A0 : PI + A0, a1 = s > 0 ? A1 : PI + A1;
    plain.push(sweep([[26.35, .1], [26.35, .3], [26.2, .36], [26.2, .62], [26.34, .68], [26.34, .82], [26.2, .9], [25.7, .9], [25.56, .82], [25.56, .7], [25.7, .64], [25.7, .16]], Math.round(48 * Q), MARBLE2, a0, a1), sweep([[25.7, .2], [16, .2]], Math.round(60 * Q), 0x59655f, a0, a1));
    water.push(sweep([[25.7, .56], [16, .56]], Math.round(60 * Q), 0x57767a, a0, a1));
    // terrace wall with its sea frieze and parapet
    stone.push(sweep([[16.3, .16], [16.3, .75], [16.12, .85], [16.02, .9], [16.02, T - .2]], Math.round(36 * Q), MARBLE2, a0, a1));
    plain.push(sweep([[16.02, T - .2], [16.3, T - .08], [16.34, T + .06], [16.1, T + .12], [16.1, T + .8], [16.26, T + .86], [16.26, T + 1], [16.15, T + 1.05], [15.62, T + 1.05], [15.5, T + 1], [15.5, T + .86], [15.62, T + .8], [15.62, T]], Math.round(36 * Q), MARBLE, a0, a1));
    if (!far) for (let i = 0; i < 26; i++) { const t = (i + .5) / 26, a = mix(a0 + .03, a1 - .03, t); if (abs(a - (a0 + a1) / 2) < .31) continue; const m = a > (a0 + a1) / 2 ? 1 : -1; // dolphins and rolling waves
      const g = lod(.45, () => i % 2 ? [limb([[-.62, 1.05, 0, .1], [-.45, 1.32, .03, .15], [-.1, 1.5, .05, .17], [.25, 1.35, .04, .13], [.45, 1.12, .02, .07], [.56, 1.2, .02, .03]], MARBLE, 7, 2), limb([[-.72, .98, .02, .04], [-.86, .95, .02, .03]], MARBLE, 5, 1), limb([[.5, 1.12, .02, .04], [.68, 1.35, .02, .06], [.74, 1.5, .02, .015]], MARBLE, 5, 1), limb([[-.12, 1.6, .02, .06], [.02, 1.78, .02, .02]], MARBLE, 5, 1)] : [limb([[-.75, 1.0, 0, .06], [-.3, 1.1, .02, .1], [.1, 1.42, .03, .11], [.38, 1.55, .03, .09], [.55, 1.38, .03, .07], [.42, 1.22, .03, .05], [.3, 1.33, .03, .03]], MARBLE2, 6, 2), limb([[-.2, .98, 0, .06], [.3, 1.02, .02, .09], [.75, 1.0, 0, .05]], MARBLE2, 6, 1)]);
      plain.push(...put(g, { at: [sin(a) * 16.02, 0, cos(a) * 16.02], rot: [0, a, 0], scale: [m, 1, 1] })); }
    // fountain block: a shell niche, a raised bowl, bronze figures reclining on top
    const F = [], B = [], W = [], St = [], zf = 18.1;
    St.push(put(wallWith(9, 2.95, .7, MARBLE2, [{ x: 0, y: .9, w: 3, h: 1.95 }]), { at: [0, .1, zf - .35] }), box(9, 2.95, .4, MARBLE2, 0, 1.575, 15.9), box(.6, 2.95, 2, MARBLE2, 4.2, 1.575, 16.7), box(.6, 2.95, 2, MARBLE2, -4.2, 1.575, 16.7));
    F.push(surf(n_(28), n_(10), (u, v) => { const a = -PI / 2 + u * PI, e = 1 - v, r = 1.62, b = v * PI / 2, rib = 1 - .05 * abs(sin(a * 9)); return [sin(a) * r * (v < .5 ? 1 : cos((v - .5) * PI)) * rib, .9 + (v < .5 ? v * 2 * .5 : .5 + sin((v - .5) * PI) * 1.6), zf - .55 - cos(a) * 1.4 * (v < .5 ? 1 : cos((v - .5) * PI)) * rib, .8 + .2 * abs(sin(a * 9))]; }, MARBLE2, false));
    F.push(box(9.5, .22, 3.2, MARBLE, 0, 3.15, 16.75), box(9.25, .14, 2.95, MARBLE, 0, 2.98, 16.75), box(9.2, .16, 2.9, MARBLE2, 0, 3.34, 16.75), box(9.3, .5, .25, MARBLE2, 0, .4, zf + .08)); for (const q of [-1, 1]) F.push(box(1.1, 2.7, .2, MARBLE, q * 3.75, 1.5, zf + .06), box(1.3, .25, .3, MARBLE, q * 3.75, 2.78, zf + .06), box(1.3, .3, .3, MARBLE, q * 3.75, .75, zf + .06)); if (!far) F.push(...arch(1.5, .13, [0, 1.45, zf + .02], MARBLE), put(limb([[0, .32, .12, .1], [0, .1, .2, .17], [0, -.2, .12, .13], [.02, -.42, .04, .05]], MARBLE, 9, 3), { at: [0, 2.95, zf + .02] }));
    F.push(sweep([[0, .5], [.9, .55], [1.1, .7], [1.3, .75], [1.35, 1.05], [1.25, 1.12], [1.12, 1.05], [1.05, .95], [0, .95]], n_(40, 14), MARBLE).scale(1.5, 1, 1).translate(0, 0, zf - .05)); W.push(sweep([[1.12, 1.06], [0, 1.06]], n_(30, 12), 0x7b9a9c).scale(1.5, 1, 1).translate(0, 0, zf - .05));
    B.push(limb([[0, 1.95, zf - 1.9, .12], [0, 1.95, zf - 1.35, .2], [0, 1.9, zf - 1.1, .16]], BRONZE, 9, 2), blob(.3, .33, .22, BRONZE, 0, 2, zf - 1.75, (a, b, X, Y) => .86 + .16 * abs(sin(a * 6 + Y * 3)), 24, 12));
    const jet = (x, z0, z1, y0, y1, w) => surf(8, 8, (u, v) => { const t = 1 - v, a = u * PI * 2; return [x + sin(a) * w * (.35 + t * .65), mix(y0, y1, t * t), mix(z0, z1, t) + cos(a) * w * (.3 + .3 * t)]; }, 0xe6f2f4); W.push(jet(0, zf - 1.1, zf + .35, 1.88, 1.05, .1)); if (!far) W.push(surf(30, 4, (u, v) => { const a = -1.25 + u * 2.5, t = 1 - v, w = 1 + .02 * sin(a * 23) + .015 * sin(a * 41); return [sin(a) * (1.33 + t * .2) * 1.5 * w, mix(1.12, .54, t ** 1.6), zf - .05 + cos(a) * (1.33 + t * .2) * w]; }, 0xb9d2d4, false));
    const recl = q => lod(.62, () => { const g = human({ hex: BRONZE, py: .1, hair: s > 0 ? 'bun' : q > 0 ? 'short' : 'long', male: s < 0 && q > 0, bare: q > 0, seed: 5 + q + s, turn: .5 * q, lean: -.24, armR: [[-.34, .26, -.4], [-.34, .04, -.18]], armL: [[.34, .4, .04], [.2, .46, .3]], legL: [[.12, .42, .45], [.13, .06, .72]], legR: [[-.1, .16, .52], [-.06, .04, .98]], cover: 1, skirt: null }); if (!(s < 0 && q > 0)) g.push(limb([[0, .36, -.12, .11], [0, .15, 0, .17], [.05, .28, .3, .15], [.07, .37, .48, .12], [.05, .2, .72, .1], [.01, .09, .93, .1], [0, .07, 1.0, .125]], BRONZE, 28, 3, (a, t) => 1 + .3 * (abs(sin(a * 4 + t * 3)) - .5))); return g; });
    for (const q of [-1, 1]) B.push(...put(recl(q), { at: [q * 1.35, 3.42, 16.6], rot: [0, q * 1.2, 0], scale: 2.2 })); B.push(...(s > 0 ? [sweep([[.1, 0], [.5, .05], [.42, .25], [.2, .4], [.32, .7], [.62, 1.1], [.66, 1.5], [.4, 1.75], [.5, 1.9], [0, 1.92]], n_(20, 8), BRONZE)] : [limb([[0, 0, .1, .3], [0, .5, 0, .45], [0, 1.1, 0, .4], [0, 1.5, .05, .22], [0, 1.75, .1, .04]], BRONZE, 14, 3), limb([[-.6, .2, .3, .05], [.7, 1.9, .1, .04]], BRONZE, 6, 1), limb([[.6, .2, .3, .05], [-.7, 1.9, .1, .04]], BRONZE, 6, 1)]).map(g => put(g, { at: [0, 3.42, 16.5], scale: .82 })));
    plain.push(...side(s, F)); stone.push(...side(s, St)); bronze.push(...side(s, B)); water.push(...side(s, W));
  }
  function arch(r, t, at, hex) { return [surf(n_(24), 6, (u, v) => { const a = PI - u * PI, b = v * PI * 2; return [at[0] + cos(a) * (r + cos(b) * t), at[1] + sin(a) * (r + cos(b) * t), at[2] + -sin(b) * t]; }, hex, false)]; }

  // cheek walls beside the steps, and plinths for the lions
  for (const [sx, sz] of LIONS) {
    const a = Math.atan2(sx * .438, sz), W = [box(.6, 1.5, 5, MARBLE2, 0, .85, 20.4), box(.82, .16, 5, MARBLE, 0, 1.66, 20.4), box(.72, .1, 5, MARBLE, 0, 1.54, 20.4), box(1.3, 3.2, 1.5, MARBLE2, 0, 1.6, 17.1), box(1.6, .2, 1.8, MARBLE, 0, 3.25, 17.1), box(1.45, .14, 1.65, MARBLE, 0, 3.08, 17.1), box(1.55, .3, 1.75, MARBLE, 0, T + .1, 17.1)];
    plain.push(...put(W, { rot: [0, a, 0] })); if (!far) plain.push(...put([sweep([[.3, 0], [.34, .1], [.16, .2], [.2, .35], [.5, .6], [.56, .95], [.46, 1], [.4, .92], [0, .9]], 20, MARBLE)], { at: [sin(a) * 17.1, 3.35, cos(a) * 17.1] }));
    const p = [[8.75, 21.2], [11.65, 21.2], [11.65, 24.6]]; for (let i = 0; i <= 8; i++) { const t = i / 8 * PI; p.push([10.2 + cos(t) * 1.45, 24.6 + sin(t) * 1.2]); } p.push([8.75, 24.6]); const pr = p.filter((q, i) => !i || hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > .01).map(([x, z]) => [x * sx, z * sz]); if (sx * sz > 0) pr.reverse();
    plain.push(mould(pr, [[.22, 0], [.22, .35], [.1, .45], [0, .55], [0, 1.6], [.1, 1.68], [.24, 1.78], [.24, 1.95], [.1, 2.02], [-1.2, 2.02]], MARBLE), prism(pr, 1.9, 2.0, MARBLE));
    const i = LIONS.findIndex(l => l[0] === sx && l[1] === sz), G = [], L = put(lion(BRONZE), { at: [-.5, .05, -.1], scale: 1.12 }), b = BRONZE; G.push(...L, box(1.96, .1, 2.55, b, 0, .05, -.16));
    if (i === 0) G.push(...put(human({ hex: b, male: 1, bare: 1, seed: 21, turn: .1, nod: -.15, lean: .05, armR: [[-.42, 1.3, .1], [-.62, 1.25, .12]], armL: [[.42, 1.52, .1], [.4, 1.86, .18]], legL: [[.12, .52, .2], [.13, .1, .22]], legR: [[-.1, .5, -.02], [-.12, .1, -.3]] }), { at: [.42, .1, .2] }), ...put([limb([[.42, 1.75, .2, .02], [.4, 2.25, .22, .045]], b, 6, 1)], { at: [.42, .1, .2] }), ...put([robe([[.62, 0, 0, .2, .17, .3], [.8, 0, 0, .2, .16, .25], [.98, 0, 0, .185, .14, .15]], b, { seg: 28 })], { at: [.42, .1, .2] })), gold.push(...lionAt([put(surf(n_(10), 5, (u, v) => { const q = sin(v * PI * .92 + .25) * .11 * (1 + .25 * cos(u * PI * 2 * 3)); return [sin(u * PI * 2 + v * 2) * q, v * .38, cos(u * PI * 2 + v * 2) * q]; }, GOLD), { at: [.82, 2.36, .42] })], sx, sz));
    if (i === 1) G.push(...put(human({ hex: b, seed: 31, turn: -.1, sleeves: 0, armR: [[-.4, 1.2, .06], [-.58, 1.16, .16]], armL: [[.36, 1.5, .16], [.36, 1.82, .26]], skirt: standRobe() }), { at: [.42, .1, .2] }), ...put(sprig(b), { at: [.8, 1.95, .5] }));
    if (i === 2) G.push(...put(human({ hex: b, seed: 41, turn: .1, armR: [[-.38, 1.2, .08], [-.56, 1.14, .16]], armL: [[.34, 1.12, .06], [.3, 1.18, .32]], skirt: standRobe() }), { at: [.42, .1, .2] }), ...Array.from({ length: far ? 3 : 11 }, (_, j) => limb([[.72 + hash(j, 1) * .08, .75, .42, .02], [.78, 1.2, .46, .015], [.78 + (hash(j, 2) - .5) * .3, 1.75 + hash(j, 3) * .12, .42 + (hash(j, 4) - .5) * .26, .035], [.78 + (hash(j, 2) - .5) * .36, 1.9 + hash(j, 3) * .12, .42 + (hash(j, 4) - .5) * .3, .008]], b, 5, 2)));
    if (i === 3) G.push(...put(human({ hex: b, male: 1, seed: 51, armR: [[-.42, 1.25, .06], [-.6, 1.2, .14]], armL: [[.38, 1.12, .1], [.32, 1.38, .28]], legL: [[.12, .52, .1], [.14, .1, .06]], legR: [[-.1, .5, .02], [-.14, .1, -.12]] }), { at: [.42, .1, .2] }), ...put([robe([[.42, 0, .04, .2, .17, .22], [.7, 0, .02, .195, .165, .16], [.98, 0, 0, .18, .14, .08]], b, { seg: 26, folds: 7 }), limb([[.32, 1.1, .36, .02], [.32, 1.75, .3, .02]], b, 6, 1), box(.13, .13, .34, b, .32, 1.8, .3)], { at: [.42, .1, .2] }));
    bronze.push(...lionAt(G, sx, sz));
  }
  function lionAt(G, sx, sz) { return put(G, { at: [sx * 10.2, 2.02, sz * 23.35], rot: [0, sz > 0 ? 0 : PI, 0], scale: [1.36 * -sx * sz, 1.36, 1.36] }); }
  function sprig(hex, n = 9, l = .6) { return [limb([[0, 0, 0, .018], [.03, l * .5, .03, .014], [.08, l, .08, .006]], hex, 5, 2), ...(far ? [] : Array.from({ length: n * 2 }, (_, i) => { const t = .25 + .75 * i / (n * 2), s = i % 2 ? 1 : -1; return feather([.08 * t, l * t, .08 * t], [s * .8, .75, .1], .2 * (1.2 - t * .5), .035, [0, .2, 1], hex, .01); }))]; }

  // ================= pedestal: a square with four bows, a ship's prow at each corner
  const low = plain.splice(0), lowS = stone.splice(0), bow = []; for (let q = 0; q < 4; q++) { const c = cos(q * PI / 2), s = sin(q * PI / 2), add = (x, z) => bow.push([x * c + z * s, -x * s + z * c]), m = far ? 5 : 11; add(-5.3, 5.3); const a = Math.asin(3.03 / 3.3); for (let i = 0; i <= m; i++) { const t = mix(-a, a, i / m); add(sin(t) * 3.3, 4 + cos(t) * 3.3); } }
  plain.push(mould(bow, [[1.6, T], [1.6, T + .14], [1.55, T + .16], [1.2, T + .16], [1.2, T + .3], [1.15, T + .32], [.8, T + .32], [.8, T + .48], [.4, T + .48], [.4, T + 1], [.3, T + 1.06], [.12, T + 1.2], [.02, T + 1.24]], MARBLE2));
  stone.push(mould(bow, [[0, T + 1.2], [0, 5.35]], MARBLE)); plain.push(mould(bow, [[0, 5.3], [.1, 5.36], [.1, 5.46], [.2, 5.5], [.42, 5.68], [.46, 5.7], [.46, 5.92], [.36, 5.98], [.05, 6.06], [.05, 6.25], [-1, 6.25]], MARBLE), prism(bow, 6.1, 6.22, MARBLE2));
  if (!far) { for (let q = 0; q < 4; q++) { const g = []; for (let i = 0; i < 17; i++) { const t = mix(-1.08, 1.08, i / 16); g.push(put(box(.2, .1, .18, MARBLE, 0, 5.56, .22), { at: [sin(t) * 3.3, 0, 4 + cos(t) * 3.3], rot: [0, t, 0] })); }
    if (q) { for (const t of [-.62, 0, .62]) g.push(...put(wreath(.42, MARBLE), { at: [sin(t) * 3.32, 4.4, 4 + cos(t) * 3.32], rot: [0, t, 0] })); } plain.push(...put(g, { rot: [0, q * PI / 2, 0] })); } }
  function wreath(r, hex) { return [surf(24, 4, (u, v) => { const a = -u * PI * 2, b = v * PI * 2, t = .085 * (.72 + .5 * abs(sin(a * 7.5 + b * .5))) * (1 + .25 * cos(a + PI / 2)), q = r + cos(b) * t; return [cos(a) * q, sin(a) * q, sin(b) * t + .02, .7 + .3 * abs(sin(a * 7.5 + b * .5))]; }, hex), limb([[-.02, -r - .02, .05, .05], [-.16, -r - .2, .05, .045], [-.2, -r - .34, .04, .012]], hex, 5, 1), limb([[.02, -r - .02, .05, .05], [.16, -r - .2, .05, .045], [.2, -r - .34, .04, .012]], hex, 5, 1)]; }
  for (let q = 0; q < 4; q++) { // prows
    const H = 3, L = 1.95, P = [surf(n_(18, 8) & ~1, far ? 2 : 12, (u, v) => { const s = 2 * u - 1, w = 1.0 * (.42 + .58 * v ** .6), l = L * (.62 + .38 * v ** 1.6), band = far ? 0 : (abs(v - .62) < .04 || abs(v - .84) < .05 || abs(v - .3) < .03 ? .07 : 0), z = (1 - abs(s) ** 1.7) * l; return [s * (w + band), v * H, z + band * (1 - abs(s) * .6), band ? 1 : .93]; }, MARBLE, false)]; const o = []; for (let i = 0; i <= 12; i++) { const s = 1 - i / 6; o.push([s, (1 - abs(s) ** 1.7) * L]); } P.push(prism(o, H - .1, H, MARBLE));
    P.push(limb([[0, H - .55, L - .15, .14], [0, H - .1, L + .02, .15], [0, H + .32, L + .02, .13], [0, H + .55, L - .22, .11], [0, H + .42, L - .42, .09], [0, H + .26, L - .3, .07]], MARBLE, 10, 3)); if (!far) for (const s of [-1, 1]) P.push(blob(.1, .1, .05, MARBLE, s * .3, H - .72, L - .42, null, 8, 6), limb([[s * .8, .95, .35, .05], [s * .55, .85, .95, .06], [0, .8, L * .72 + .12, .08]], MARBLE, 6, 2)); P.push(limb([[0, .45, L * .55, .16], [0, .4, L * .8, .13], [0, .42, L * .92, .04]], MARBLE, 8, 2)); const a = PI / 4 + q * PI / 2; plain.push(...put(P, { at: [sin(a) * 6.35, 2.95, cos(a) * 6.35], rot: [0, a, 0] }));
  }
  const band = k.paint(new THREE.CylinderGeometry(3.335, 3.335, .85, far ? 8 : 28, 1, true, -.84, 1.68), 0xffffff, 0, 4.42, 4);
  extra.push(k.decal(band, 1536, 232, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#4a3a20'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${h * .52}px 'Trajan Pro', 'Cormorant Garamond', Georgia, serif`; c.fillText('VICTORIA REGINA IMPERATRIX', w / 2, h * .53, w * .93); }, { clear: 1, key: 'vicmem-name' }));

  // ================= pylon
  const y0 = 6.2, y1 = 14.1, hw = 2.75; plain.push(mould(square(hw), [[.45, y0], [.45, y0 + .5], [.3, y0 + .6], [.12, y0 + .72], [0, y0 + .78]], MARBLE), box(4.1, y1 - y0, 4.1, MARBLE2, 0, (y0 + y1) / 2, 0));
  for (let q = 0; q < 4; q++) { const g = [put(wallWith(hw * 2 - (q % 2 ? 1.4 : 0), y1 - y0, .7, MARBLE, [{ x: 0, y: 0, w: 3.1, h: 6.3 }]), { at: [0, y0, hw - .35] })], d = []; for (const s of [-1, 1]) d.push(box(.62, 6.2, .16, MARBLE, s * 2.2, y0 + .8 + 3.1, hw + .06), box(.76, .14, .24, MARBLE, s * 2.2, y0 + 7.05, hw + .08), ...(far ? [] : [box(.36, 5.4, .05, MARBLE2, s * 2.2, y0 + 3.9, hw + .15), limb([[s * 1.95, y0 + 7.12, hw + .1, .05], [s * 1.9, y0 + 7.3, hw + .2, .09], [s * 2.05, y0 + 7.32, hw + .2, .05]], MARBLE, 6, 2), limb([[s * 2.45, y0 + 7.12, hw + .1, .05], [s * 2.5, y0 + 7.3, hw + .2, .09], [s * 2.35, y0 + 7.32, hw + .2, .05]], MARBLE, 6, 2)]), box(.7, .16, .3, MARBLE, s * 2.2, y0 + 7.42, hw + .08));
    d.push(...arch(1.62, .11, [0, y0 + 4.75, hw + .02], MARBLE), box(.42, .75, .34, MARBLE, 0, y0 + 6.42, hw + .1)); if (!far) { for (const s of [-1, 1]) d.push(limb([[s * 1.75, y0 + 7.1, hw + .05, .07], [s * 1.3, y0 + 6.75, hw + .12, .13], [s * .8, y0 + 6.72, hw + .12, .13], [s * .25, y0 + 7.0, hw + .1, .07]], MARBLE, 8, 3)); }
    d.push(...(far ? [] : Array.from({ length: 15 }, (_, i) => box(.2, .17, .2, MARBLE, (i - 7) * .42, 14.98, hw + .28)))); stone.push(...put(g, { rot: [0, q * PI / 2, 0] })); plain.push(...put(d, { rot: [0, q * PI / 2, 0] })); }
  plain.push(mould(square(hw), [[.02, 14], [.16, 14.02], [.16, 14.2], [.22, 14.22], [.22, 14.4], [.3, 14.45], [.1, 14.5], [.1, 14.88], [.2, 14.92], [.2, 15.08], [.62, 15.14], [.66, 15.3], [.8, 15.42], [.8, 15.5], [-.1, 15.62], [-.1, 15.8], [-2, 15.8]], MARBLE), mould(square(2.3), [[.1, 15.7], [.1, 16], [0, 16.05], [-.12, 16.4], [-.18, 16.75], [-.05, 16.88], [.06, 16.95], [.06, 17.1], [-2.3, 17.1]], MARBLE));
  if (!far) for (let q = 0; q < 4; q++) plain.push(...put([...wreath(.36, MARBLE).map(g => g.translate(0, 16.42, 2.2)), blob(.24, .27, .1, MARBLE, 0, 16.42, 2.2)], { rot: [0, q * PI / 2, 0] }));

  // ================= the Queen, enthroned (statue four metres high)
  const queen = () => {
    const h = MARBLE, P = [robe([[0, 0, .42, .46, .36, .26], [.1, 0, .4, .38, .33, .26], [.3, 0, .32, .33, .36, .2], [.48, 0, .24, .32, .39, .14], [.575, 0, .17, .31, .37, .14], [.64, 0, .03, .27, .24, .12], [.76, 0, -.02, .215, .175, .1], [.92, 0, -.02, .185, .16, .08], [1.08, 0, -.02, .205, .172, .08], [1.2, 0, -.03, .235, .14, .06], [1.28, 0, -.035, .165, .105, 0], [1.33, 0, -.02, .078, .074, 0], [1.42, 0, -.01, .066, .068, 0]], h, { seg: 52, folds: 15, seed: 7, sub: 2, twist: .6 })];
    for (const s of [-1, 1]) P.push(limb([[s * .1, .53, .03, .085], [s * .13, .51, .26, .078], [s * .14, .47, .42, .066], [s * .145, .36, .47, .055], [s * .15, .1, .52, .045]], h, 10, 2), limb([[s * .13, .03, .6, .045], [s * .14, .025, .74, .04], [s * .14, .02, .81, .02]], h, 8, 2));
    P.push(...put(head(h, { hair: 'short', fine: 1.5, full: .8 }), { at: [0, 1.485, .025], scale: 1.22 }));
    P.push(limb([[-.17, 1.18, -.03, .085], [-.28, 1.02, 0, .088], [-.33, .87, .1, .085], [-.33, .84, .26, .075], [-.32, .86, .33, .04]], h, 12, 3), limb([[-.32, .86, .33, .04], [-.32, .87, .39, .045], [-.32, .87, .43, .02]], h, 8, 2), limb([[.17, 1.18, -.03, .085], [.28, 1.0, 0, .088], [.31, .84, .12, .085], [.24, .78, .3, .07], [.19, .77, .37, .04]], h, 12, 3), limb([[.19, .77, .36, .04], [.15, .76, .42, .05], [.13, .76, .45, .02]], h, 8, 2), blob(.075, .075, .075, h, .15, .86, .43, null, 14, 10), limb([[.15, .92, .43, .015], [.15, .98, .43, .02]], h, 5, 1), box(.05, .014, .014, h, .15, .985, .43));
    P.push(limb([[-.32, .62, .41, .017], [-.32, 1.0, .4, .016], [-.32, 1.5, .37, .016]], h, 7, 1), blob(.045, .06, .045, h, -.32, 1.54, .37, a => 1 + .12 * cos(a * 4), 12, 8), box(.07, .018, .018, h, -.32, 1.62, .37), box(.018, .08, .018, h, -.32, 1.62, .37));
    // veil and mantle, open at the front
    P.push(robe([[.5, 0, -.12, .4, .2, .2], [.85, 0, -.1, .33, .19, .2], [1.1, 0, -.085, .28, .17, .18], [1.25, 0, -.075, .23, .145, .16], [1.35, 0, -.06, .165, .13, .14], [1.48, 0, -.03, .132, .135, .12], [1.6, 0, -.015, .112, .12, .08], [1.655, 0, -.01, .055, .066, 0]], h, { seg: 40, folds: 13, seed: 12, sub: 2, twist: .3, cut: (a, y) => { const f = cos(a); return f > .25 ? (y > 1.62 ? 1 : 1 - .62 * min(1, (f - .25) * 2.2)) : 1; } }));
    P.push(robe([[.93, 0, .02, .06, .17, 0], [1.0, 0, .02, .07, .17, .1], [1.18, 0, 0, .05, .13, .1], [1.24, 0, -.02, .03, .1, 0]], h, { seg: 14, folds: 3, sub: 1 })); // ribbon of the Garter down the bodice
    P.push(sweep([[.062, 0], [.064, .03], [.058, .035]], 18, h).translate(0, 1.635, 0)); if (!far) { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; P.push(limb([[sin(a) * .062, 1.66, cos(a) * .062, .008], [sin(a) * .066, 1.7, cos(a) * .066, .009], [sin(a) * .035, 1.74, cos(a) * .035, .008], [0, 1.735, 0, .008]], h, 5, 2)); } } P.push(blob(.018, .022, .018, h, 0, 1.765, 0, null, 8, 6)); return P;
  };
  const throne = (h, back = 1.75, w = .56) => { const g = [box(w * 2, .5, .62, MARBLE2, 0, .25, -.12), box(w * 2 + .1, .06, .7, h, 0, .5, -.12), k.plate([...k.archPts(w * 2, back)], .14, h, [], .03).translate(0, 0, -.42), k.plate([...k.archPts(w * 1.62, back * .9)], .1, MARBLE2, [], .02).translate(0, .02, -.36)]; for (const s of [-1, 1]) { g.push(box(.15, .32, .62, MARBLE2, s * (w - .05), .66, -.08), box(.19, .06, .74, h, s * (w - .05), .84, -.04), limb([[s * (w - .05), .84, .3, .05], [s * (w - .05), .82, .36, .075], [s * (w - .05), .7, .35, .06], [s * (w - .05), .3, .3, .055], [s * (w - .05), .04, .34, .09]], h, 9, 2), box(.16, back * .78, .18, h, s * w, back * .39, -.42), blob(.1, .13, .1, h, s * w, back * .84, -.42, a => 1 + .1 * cos(a * 5), 12, 8)); } return g; };
  plain.push(...put([...throne(MARBLE), ...queen(), ...put([box(1.5, .14, 1.55, MARBLE, 0, -.07, .15), box(1.3, .05, 1.35, MARBLE2, 0, .0, .15)], {})], { at: [0, 6.62, 4.35], scale: 3.0 }));

  // Motherhood with her children, looking at the palace
  const child = (o = {}) => far ? [] : human({ q: .42, hex: MARBLE, male: 1, bare: 1, hair: 'short', py: .9, armR: [[-.3, 1.15, .1], [-.2, 1.2, .3]], armL: [[.3, 1.1, .08], [.32, .92, .25]], legL: [[.11, .5, .06], [.12, .1, .02]], legR: [[-.1, .5, .02], [-.12, .1, -.04]], ...o });
  const mother = [...human({ py: .62, seed: 61, nod: .28, turn: .15, armR: [[-.34, .82, .1], [-.16, .74, .34]], armL: [[.34, .84, .12], [.2, .82, .36]], legL: [[.14, .58, .5], [.14, .1, .5]], legR: [[-.14, .58, .5], [-.14, .1, .54]], cover: 1, sleeves: 1, skirt: seatRobe(1.25), folds: 13 }), ...throne(MARBLE, 1.5, .46), ...put(child({ py: .5, legL: [[.12, .5, .36], [.1, .12, .42]], legR: [[-.1, .5, .34], [-.08, .1, .36]], turn: -.5 }), { at: [.02, .4, .24], rot: [0, 1.2, .25], scale: .52 }), ...put(child({ turn: -.9 }), { at: [.62, 0, .5], rot: [0, -.6, 0], scale: .62 }), ...put(child({ turn: .8 }), { at: [-.62, 0, .5], rot: [0, .7, 0], scale: .56 })];
  plain.push(...put([...mother, box(1.75, .14, 1.4, MARBLE, 0, -.07, .15)], { at: [0, 6.6, -4.3], rot: [0, PI, 0], scale: 2.85 }));
  // Justice (towards Green Park) and Truth, winged
  const angel = t => { const h = MARBLE, A = t ? { armR: [[-.38, 1.5, .1], [-.4, 1.8, .2]], armL: [[.34, 1.12, .08], [.36, .98, .3]] } : { armR: [[-.34, 1.15, .1], [-.28, 1.02, .34]], armL: [[.38, 1.2, .1], [.46, 1.05, .28]] };
    const g = [...human({ seed: t ? 71 : 81, nod: .12, ...A, skirt: standRobe() }), ...wings({ y: 1.36, hex: h, edge: [[0, 0], [.2, .26], [.42, .42], [.62, .36]], ang: [-1.62, -1.2], len: [.75, 1.0, 1.25, 1.15], back: .35, n: 11 }), ...put(child({ turn: t ? .5 : -.5 }), { at: [t ? .56 : -.56, 0, .32], rot: [0, t ? -.4 : .4, 0], scale: .56 }), ...(far ? [] : put(human({ q: .48, py: .3, seed: t ? 91 : 95, nod: .35, turn: t ? .6 : -.6, armR: [[-.3, .5, .15], [-.1, .42, .32]], armL: [[.3, .5, .15], [.12, .5, .34]], hair: 'long', skirt: [[0, 0, .15, .32, .36, .28], [.1, 0, .14, .3, .34, .25], [.24, 0, .08, .24, .26, .2], [.4, 0, 0, .17, .14, .1], [.5, 0, 0, .12, .1, 0]] }), { at: [t ? -.52 : .52, 0, .3], rot: [0, t ? .7 : -.7, 0], scale: .9 })), box(1.75, .14, 1.3, h, 0, -.07, .15)];
    g.push(...(t ? [limb([[-.4, 1.9, .24, .02], [-.4, 2.0, .24, .02]], h, 6, 1), blob(.13, .17, .025, h, -.4, 2.15, .24, null, 14, 8)] : [limb([[-.28, 1.06, .38, .03], [-.28, 1.18, .37, .025]], h, 6, 1), box(.26, .035, .05, h, -.28, 1.02, .38), box(.075, .98, .022, h, -.28, .52, .4)])); return g; };
  plain.push(...put(angel(0), { at: [4.4, 6.58, 0], rot: [0, PI / 2, 0], scale: 2.5 }), ...put(angel(1), { at: [-4.4, 6.58, 0], rot: [0, -PI / 2, 0], scale: 2.5 }));

  // ================= the gilded crown of the monument
  const g0 = GOLD; gold.push(mould(square(1.15), [[.5, 17.1], [.5, 17.3], [.1, 17.42], [0, 17.5], [-.1, 18.5], [.02, 18.62], [.1, 18.7], [.1, 18.85], [-.35, 18.95], [-1.15, 18.95]], g0), sweep([[.72, 18.9], [.55, 19.02], [.42, 19.12], [.5, 19.2]], n_(24, 10), g0), blob(.66, .66, .66, g0, 0, 19.72, 0, null, 22, 13), put(k.torus(.665, .045, g0), { at: [0, 19.72, 0], rot: [PI / 2 + .35, 0, 0] }));
  // Constancy with a compass, Courage with a club
  const seated = c => [...human({ q: .5, hex: g0, py: .62, seed: c ? 101 : 111, turn: c ? .2 : -.2, male: !c, hair: c ? 'bun' : 'short', armR: [[-.36, .88, .08], [-.34, .76, .36]], armL: [[.36, .86, .1], [.26, .74, .36]], legL: [[.16, .58, .5], [.18, .1, .46]], legR: [[-.14, .58, .48], [-.16, .1, .6]], cover: 1, skirt: seatRobe(1.1), folds: 11 }), box(.7, .55, .6, g0, 0, .27, -.12), ...(c ? [blob(.13, .05, .13, g0, .24, .76, .46, null, 14, 6)] : [limb([[-.34, .04, .5, .09], [-.35, .45, .46, .065], [-.34, .9, .4, .03]], g0, 8, 2)])];
  gold.push(...put(seated(1), { at: [1.35, 17.12, 0], rot: [0, PI / 2, 0], scale: 1.72 }), ...put(seated(0), { at: [-1.35, 17.12, 0], rot: [0, -PI / 2, 0], scale: 1.72 }));
  const eagle = () => lod(.6, () => { const h = g0; return [limb([[0, .35, -.25, .06], [0, .5, -.12, .2], [0, .8, .02, .27], [0, 1.08, .08, .19], [0, 1.27, .12, .11], [0, 1.4, .18, .11], [0, 1.44, .26, .075]], h, 12, 3), limb([[0, 1.43, .26, .06], [0, 1.42, .38, .04], [0, 1.34, .44, .012]], h, 7, 2), ...[-.2, -.1, 0, .1, .2].map(a => feather([a * .4, .45, -.2], [a * 1.5, -.9, -.3], .6, .09, [0, .3, 1], h, .03)), ...[-1, 1].map(s => limb([[s * .12, .5, 0, .11], [s * .14, .25, .06, .07], [s * .14, .05, .12, .05], [s * .14, .02, .24, .02]], h, 7, 2)), ...wings({ y: .95, z: -.02, hex: h, edge: [[0, 0], [.35, .3], [.75, .42], [1.05, .62]], ang: [-1.55, .75], len: [.6, .85, .95, .85], back: .12, n: 12, w: .085 })]; });
  gold.push(...put(eagle(), { at: [0, 17.12, 1.5], scale: 1.15 }), ...put(eagle(), { at: [0, 17.12, -1.5], rot: [0, PI, 0], scale: 1.15 }));
  // Winged Victory: right arm raised to heaven, a palm in her left
  const victory = [...human({ hex: g0, seed: 121, sway: .02, lean: .05, nod: -.16, armR: [[-.27, 1.6, .16], [-.27, 1.93, .3]], armL: [[.36, 1.22, .06], [.44, 1.08, .28]], legR: [[-.07, .5, .1], [-.05, .1, .02]], cover: 1, fseg: 48, twist: 1.6, skirt: [[.1, .06, -.3, .22, .3, .5], [.22, .04, -.2, .24, .27, .42], [.45, .02, -.07, .21, .21, .32], [.7, 0, 0, .19, .165, .24], [.95, 0, 0, .18, .14, .16], [1.08, 0, .01, .135, .11, .1], [1.14, 0, .015, .12, .1, 0]] }), ...wings({ y: 1.36, z: -.09, hex: g0, edge: [[0, 0], [.24, .2], [.44, .5], [.52, .88]], ang: [-1.35, 1.05], len: [.6, .8, .95, .9], back: .68, n: 16, w: .068 }), ...put(sprig(g0, 11, .95), { at: [.45, 1.05, .32], rot: [0, 0, -.35] })];
  gold.push(...put(victory, { at: [0, 20.2, 0], scale: 2.12 }));

  if (!far) for (const a of [.5, -.5, PI / 2, -PI / 2, PI + .5, PI - .5]) { const r = abs(cos(a)) < .1 ? 12.2 : 12.6; plain.push(...put([box(.5, .22, .32, 0x4c4a45, 0, .11, 0)], { at: [sin(a) * r, T, cos(a) * r], rot: [0, a, 0] })); glow.push(put(box(.42, .03, .24, 0xffe2b0, 0, .235, 0), { at: [sin(a) * r, T, cos(a) * r], rot: [0, a, 0] })); }

  const place = L => put(put(L, { rot: [0, YAW, 0] }), { at: [C[0], 0, C[1]] });
  // bronze: green in the hollows and where rain runs, brown where it is dry
  const patina = g => k.shade(g, (x, y, z, c) => { const t = .5 + .5 * sin(x * 3.1 + sin(y * 4.3) * 1.4 + z * 2.7); c.lerp(tmp.set(0x64796a), .12 + .3 * t); });
  const weather = (g, amt = 1) => { const N = g.attributes.normal.array, P = g.attributes.position.array, K = g.attributes.color.array; for (let i = 0; i < N.length; i += 3) { const y = N[i + 1], f = 1 - amt * ((y < 0 ? -y * .3 : y > .6 ? .1 : 0) + .05 * (1 + sin(P[i] * 5 + P[i + 2] * 4)) * max(0, sin(P[i + 1] * .9 + 2))); K[i] *= f; K[i + 1] *= f * .995; K[i + 2] *= f * (1 - .03 * amt); } };
  for (const L of [stone, plain, bronze, gold, water, glow, low, lowS]) place(L); for (const L of [stone, plain, low, lowS]) L.forEach(g => weather(g)); if (!far) bronze.forEach(patina); for (const e of extra) place([e.geo]);
  const all = L => merge(L.map(g => g.index ? g.toNonIndexed() : g)); extra.push({ geo: all(stone), mat: flood(k, 'stone', .85) }, { geo: all(plain), mat: flood(k, 'plain', .85) }, { geo: all(gold), mat: flood(k, 'gold', .8) });
  return { parts: { stone: lowS, plain: low, metal: bronze, water, glow }, extra };
}
