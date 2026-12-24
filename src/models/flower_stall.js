export const meta = {
  id: 'flower_stall', name: 'Flower stall',
  about: 'Columbia Road in east London still fills with flower stalls every Sunday, and the bunches get cheaper towards closing time.',
  kind: 'street',
};

// ---------- a small triangle bed: position, normal and colour per corner
function bed(k) {
  const P = [], N = [], C = [], cache = new Map(), V3 = k.THREE.Vector3, a = new V3(), b = new V3(), n = new V3();
  const lin = h => { if (Array.isArray(h)) return h; let c = cache.get(h); if (!c) cache.set(h, c = new k.THREE.Color(h).toArray()); return c; };
  return {
    lin, mix: (p, q, t) => { p = lin(p); q = lin(q); return [0, 1, 2].map(i => p[i] + (q[i] - p[i]) * t); },
    /** soft: a direction the shading leans to, so small petals do not sparkle; the winding is turned to agree with `face` if given */
    tri(p, q, r, cp, cq = cp, cr = cq, soft = null, amt = .8, face = null) {
      a.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); b.set(r[0] - p[0], r[1] - p[1], r[2] - p[2]); n.crossVectors(a, b).normalize();
      if (face && n.x * face[0] + n.y * face[1] + n.z * face[2] < 0) { [q, r] = [r, q]; [cq, cr] = [cr, cq]; n.negate(); }
      if (soft) { n.x += soft[0] * amt; n.y += soft[1] * amt; n.z += soft[2] * amt; n.normalize(); }
      for (const [v, c] of [[p, cp], [q, cq], [r, cr]]) { P.push(v[0], v[1], v[2]); N.push(n.x, n.y, n.z); C.push(...lin(c)); }
    },
    quad(p, q, r, s, c1, c2 = c1, soft, amt, face) { this.tri(p, q, r, c1, c1, c2, soft, amt, face); this.tri(p, r, s, c1, c2, c2, soft, amt, face); },
    geo(leafy = 0) { const g = new k.THREE.BufferGeometry(), A = (x, m) => new k.THREE.Float32BufferAttribute(x, m); g.setAttribute('position', A(P, 3)); g.setAttribute('normal', A(N, 3)); g.setAttribute('uv', A(new Float32Array(P.length / 3 * 2).fill(leafy), 2)); g.setAttribute('color', A(C, 3)); return g; },
  };
}
/** Under the awning: petals glow a little as light comes through them; after dark the festoon lights the whole display. uv.x = 1 marks petals and leaves. */
const shared = []; const litMat = (k, two) => { if (shared[two]) return shared[two]; const m = shared[two] = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: two ? k.THREE.DoubleSide : k.THREE.FrontSide }); m.name = 'flower-stall'; m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 fP, fN; varying float fL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfP = position; fN = normal; fL = uv.x;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 fP, fN; varying float fL; uniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec2 q = vec2(1.98, -1.3) - fP.yz; float d = length(q), f = max(0., dot(normalize(fN).yz, q / max(d, .01))); totalEmissiveRadiance += diffuseColor.rgb * (fL * .3 * (1. - uNight) + uNight * vec3(1., .74, .46) * (.12 + .5 * f + fL * .16) / (.55 + d * d * .55)); }'); }; m.customProgramCacheKey = () => 'flower-stall'; return m; };
const flat = g => { g.attributes.uv?.array.fill(0); return g; };
/** Leaves out triangles nobody can see: hide(normal, centre) -> true. */
const trim = (list, hide) => [list].flat(9).filter(Boolean).map(g0 => { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position.array, keep = []; for (let t = 0; t < p.length; t += 9) { const u = [p[t + 3] - p[t], p[t + 4] - p[t + 1], p[t + 5] - p[t + 2]], v = [p[t + 6] - p[t], p[t + 7] - p[t + 1], p[t + 8] - p[t + 2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); if (l > 1e-10 && !hide(n.map(q => q / l), [0, 1, 2].map(i => (p[t + i] + p[t + 3 + i] + p[t + 6 + i]) / 3))) keep.push(t / 9); } if (!keep.length) return null; const o = g.clone(); for (const [k, a] of Object.entries(g.attributes)) { const w = a.itemSize * 3, A = new a.array.constructor(keep.length * w); keep.forEach((t, i) => A.set(a.array.subarray(t * w, t * w + w), i * w)); const b = a.clone(); b.array = A; b.count = keep.length * 3; o.setAttribute(k, b); } return o; }).filter(Boolean);
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A little frame at c looking along d: f(radius, angle, height) -> world point */
function frame(c, d, spin = 0) {
  d = unit(d); const u = unit(cross(Math.abs(d[1]) > .95 ? [0, 0, 1] : [0, 1, 0], d)), v = cross(d, u);
  const f = (r, a, h) => { const x = Math.cos(a + spin) * r, y = Math.sin(a + spin) * r; return [0, 1, 2].map(i => c[i] + u[i] * x + v[i] * y + d[i] * h); }; f.d = d; f.c = c; f.out = a => { const x = Math.cos(a + spin), y = Math.sin(a + spin); return [0, 1, 2].map(i => u[i] * x + v[i] * y); }; return f;
}
const T = Math.PI * 2;

// ---------- the flowers. r = radius of the head
const bloom = {
  rose(B, f, r, c, lo) { // two nested cups with dark folds between them
    const n = lo ? 4 : 5, dk = B.mix(c, 0x300010, .5), lt = B.mix(c, 0xffffff, .2), md = B.mix(c, 0x300010, .1), top = f(0, 0, r * .74);
    for (let i = 0; i < n; i++) {
      const a = i / n * T, b = (i + 1) / n * T, m = (a + b) / 2, o = f.out(m), A = f(r * .8, a, -r * .45), D = f(r * .8, b, -r * .45), E = f(r * .92, a, r * .3), F = f(r * .92, b, r * .3), G = f(r * 1.06, m, r * .52);
      B.quad(A, D, F, E, dk, md, f.d, .7, o); B.tri(E, F, lo ? f(0, 0, r * .6) : G, md, md, lt, f.d, .7, lo ? f.d : o);
      if (lo) continue;
      const h = f(r * .64, m, r * .2), h2 = f(r * .64, m + T / n, r * .2); B.tri(E, G, h, c, lt, dk, f.d, 1, f.d); B.tri(G, F, h, lt, c, dk, f.d, 1, f.d); B.tri(F, h2, h, md, dk, dk, f.d, 1, f.d);
      B.tri(h, h2, top, dk, i % 2 ? c : dk, i % 2 ? lt : md, f.d, .5, f.out(b));
    }
  },
  tulip(B, f, r, c, lo) { // egg-shaped cup, three petals standing proud
    const n = lo ? 3 : 6, base = B.mix(c, 0xf4e08a, .45), lt = B.mix(c, 0xffffff, .28), dk = B.mix(c, 0x200010, .5), at = i => i / n * T;
    for (let i = 0; i < n; i++) {
      const a = at(i), b = at(i + 1), m = (a + b) / 2, o = f.out(m), hi = j => j % 2 ? r * 1.15 : r * 1.62, ri = j => j % 2 ? r * .74 : r * .7;
      const A = f(r * .98, a, r * .25), D = f(r * .98, b, r * .25), E = f(ri(i), a, hi(i)), F = f(ri(i + 1), b, hi(i + 1)), Z = f(0, 0, -r * .75);
      B.tri(Z, D, A, base, c, c, f.d, .3, o); B.quad(A, D, F, E, c, lt, f.d, .35, o); if (!lo) B.tri(E, F, f(0, 0, r * .5), c, c, dk, f.d, .8, f.d);
    }
  },
  petals(B, f, r, n, c0, c1, w = .5, lift = .1, droop = 0) { // flat ring of pointed petals
    for (let i = 0; i < n; i++) { const a = i / n * T, h = T / n * w, z = f(r * .12, a, 0), t = f(r, a, r * (lift - droop * (i % 2))), l = f(r * .62, a - h, r * lift * .9), q = f(r * .62, a + h, r * lift * .9); B.tri(z, l, t, c0, c1, c1, f.d, 1, f.d); B.tri(z, t, q, c0, c1, c1, f.d, 1, f.d); }
  },
  daffodil(B, f, r, c, lo, c2 = 0xff8a0a) {
    bloom.petals(B, f, r, lo ? 4 : 6, B.mix(c, 0xb0a020, .25), c, .92, .08, .12); const n = lo ? 3 : 5, dk = B.mix(c2, 0x702000, .55), lt = B.mix(c2, 0xffe060, .25);
    for (let i = 0; i < n; i++) { const a = i / n * T, b = (i + 1) / n * T, A = f(r * .25, a, 0), D = f(r * .25, b, 0), E = f(r * .4, a, r * .62), F = f(r * .4, b, r * .62); B.quad(A, D, F, E, c2, lt, f.d, .5, f.out((a + b) / 2)); if (!lo) B.tri(E, F, f(0, 0, r * .12), lt, lt, dk, f.d, 1, f.d); }
  },
  sunflower(B, f, r, c, lo) {
    bloom.petals(B, f, r, lo ? 7 : 12, 0xe88a00, c, .72, .12, .16); const n = lo ? 4 : 6;
    for (let i = 0; i < n; i++) { const a = i / n * T, b = (i + 1) / n * T, A = f(r * .5, a, r * .05), D = f(r * .5, b, r * .05), E = f(r * .3, a, r * .2), F = f(r * .3, b, r * .2); if (lo) { B.tri(A, D, f(0, 0, r * .2), 0x3a1c08, 0x3a1c08, 0x6a3a12, f.d, 1, f.d); continue; } B.quad(A, D, F, E, 0x2a1306, 0x7a4312, f.d, .8, f.d); B.tri(E, F, f(0, 0, r * .16), 0x6a3a10, 0x6a3a10, 0x2e1a08, f.d, 1, f.d); }
  },
  gerbera(B, f, r, c, lo, c2 = 0xffd23a) {
    bloom.petals(B, f, r, lo ? 6 : 11, B.mix(c, 0x300010, .35), c, .8, .1, .1); const n = lo ? 3 : 5;
    for (let i = 0; i < n; i++) B.tri(f(r * .3, i / n * T, r * .1), f(r * .3, (i + 1) / n * T, r * .1), f(0, 0, r * .26), B.mix(c2, 0x603000, .4), B.mix(c2, 0x603000, .4), c2, f.d, 1, f.d);
  },
  hydrangea(B, f, r, c, lo, _, k) { // a ball of four-petalled florets
    const n = lo ? 9 : 30; for (let i = 0; i < n; i++) { const h = 1 - (i + .5) / n * 1.35, q = Math.sqrt(1 - h * h), g = frame(f(q * r * .9, i * 2.4, h * r * .9), f.out(i * 2.4).map((x, j) => x * q + f.d[j] * h), k.hash(i, 7) * 3), s = r * (lo ? .62 : .36), t = B.mix(B.mix(c, 0xffffff, k.hash(i, 3) * .4), 0xb070e0, k.hash(i, 9) * .35), e = B.mix(t, 0x101040, .3), Z = g(0, 0, 0); B.quad(g(s, 0, 0), g(s, T / 4, 0), g(s, T / 2, 0), g(s, T * .75, 0), t, B.mix(t, e, .4), f.d, .35, g.d); if (!lo && i < 15) B.tri(g(s * .22, 0, s * .1), g(s * .22, T / 3, s * .1), g(s * .22, T / 1.5, s * .1), 0xf6f4d8, 0xf6f4d8, 0xf6f4d8, f.d, .5, g.d); }
  },
};
const leafy = (B, a, dir, len, w, c, side) => { // folded blade: two triangles
  dir = unit(dir); side = side || unit(cross(dir, Math.abs(dir[1]) > .9 ? [1, 0, 0] : [0, 1, 0])); const up = cross(side, dir), m = a.map((x, i) => x + dir[i] * len * .45 - up[i] * w * .25), t = a.map((x, i) => x + dir[i] * len - (i === 1 ? len * .1 : 0)), l = m.map((x, i) => x + side[i] * w + up[i] * w * .5), r = m.map((x, i) => x - side[i] * w + up[i] * w * .5), d = B.mix(c, 0x06180a, .4);
  B.tri(a, l, t, d, c, c, [0, 1, -.3], .8, [0, 1, -.35]); B.tri(a, t, r, d, B.mix(c, 0xd8f080, .15), c, [0, 1, -.3], .8, [0, 1, -.35]);
};

/** One full bucket's worth of flowers standing in a rim of radius r at `at`. */
function bunch(k, B, A, at, r, o, seed, lo) {
  const H = (i, j) => k.hash(seed * 13 + i, j + seed), [x, y, z] = at, R = r * (o.spread ?? 1.42), n = lo ? Math.min(7, Math.ceil((o.n ?? 11) * .5)) : o.n ?? 11, green = o.green ?? 0x3f8a35, tall = o.tall ?? .17, fwd = o.fwd ?? .45;
  const spot = (j, m) => { const t = (j + .4) / m, q = R * Math.sqrt(t), a = j * 2.39996 + seed; return { t, a, p: [x + Math.cos(a) * q, y + tall * (1 - .62 * t) + (H(j, 1) - .5) * (o.rough ?? .035), z + Math.sin(a) * q - .01], d: [Math.cos(a) * t * .95, 1, Math.sin(a) * t * .95 - fwd] }; };
  const dark = lo ? 0x2f6a2a : 0x1c4a1e, m = lo ? 5 : 8; for (let i = 0; i < m; i++) { const a = i / m * T, b = (i + 1) / m * T; A.tri([x + Math.cos(a) * r * .97, y - .01, z + Math.sin(a) * r * .97], [x, y + tall * (lo ? .3 : .5), z], [x + Math.cos(b) * r * .97, y - .01, z + Math.sin(b) * r * .97], 0x123214, dark, 0x123214, [0, 1, 0], .6, [Math.cos(a), .7, Math.sin(a)]); }
  const L = lo ? 2 : o.leaves ?? 10; for (let i = 0; i < L; i++) { const a = i / L * T + H(i, 4) * .5, e = .5 + H(i, 5) * 1.3; leafy(B, [x + Math.cos(a) * r * .55, y - .01, z + Math.sin(a) * r * .55], [Math.cos(a), e, Math.sin(a)], (o.leaf ?? .19) * (.8 + H(i, 6) * .45), o.leafW ?? .026, B.mix(green, i % 3 ? 0x2c6a2a : 0x7fb04a, .4)); }
  if (o.kind === 'spike') { for (let j = 0; j < n; j++) { const s = spot(j, n), len = o.len * (.8 + H(j, 2) * .35), q = lo ? 3 : 7, d = unit([s.d[0] * .3, 1, (s.d[2] + fwd) * .3 - .06]); for (let i = 0; i < q; i++) { const u = i / q, w = (o.w ?? .041) * (1 - u * .72) * (lo ? 1.7 : 1), h = s.p[1] - tall * .4 + len * u, c = [s.p[0] + d[0] * len * u, h, s.p[2] + d[2] * len * u], a = i * 2.2 + j, col = B.mix(o.c[j % o.c.length], i % 2 ? 0xffffff : 0x140a40, .2 * H(i, j)); for (let v = 0; v < 2; v++) { const b = a + v * Math.PI, f = frame(c, [Math.cos(b), .55, Math.sin(b) - .3], i); B.quad(f(w, 0, w * .5), f(w, T / 4, w * .9), f(w, T / 2, w * .5), f(w, T * .75, w * .5), col, B.mix(col, 0xffffff, .18), [0, .6, -.6], .5, f.d); } } } return; }
  if (o.kind === 'mist') { const q = lo ? 14 : 92; for (let j = 0; j < q; j++) { const s = spot(j, q), w = (lo ? .034 : .018) * (.8 + H(j, 3) * .6), f = frame([s.p[0] + (H(j, 7) - .5) * .03, s.p[1] + (H(j, 8) - .5) * .09, s.p[2]], s.d, j); B.tri(f(w, 0, 0), f(w, T / 3, 0), f(w, T / 1.5, 0), 0xffffff, 0xf4f4ec, 0xe4e8dc, [0, 1, -.4], 1.2, f.d); } return; }
  if (o.kind === 'gum') { for (let j = 0; j < n; j++) { const s = spot(j, n), d = unit([s.d[0] * .7, 1.1, s.d[2] * .5]), q = lo ? 2 : 6; for (let i = 0; i < q; i++) { const u = (i + .5) / q, c = [0, 1, 2].map(v => s.p[v] - (v === 1 ? .1 : 0) + d[v] * .3 * u), w = (lo ? .05 : .033) * (1.15 - u * .5); for (let v = 0; v < (lo ? 1 : 2); v++) { const b = i * 1.6 + v * Math.PI + j, f = frame(c, [Math.cos(b) * .6, .8, Math.sin(b) * .6 - .4], 0), g = B.mix(0x8fb8a0, 0x4f8468, H(i, j + v)), e = [Math.cos(b) * w, 0, Math.sin(b) * w], sh = p => p.map((y, t) => y + e[t]); B.quad(sh(f(w, 0, 0)), sh(f(w * .85, T / 4, 0)), sh(f(w, T / 2, 0)), sh(f(w * .85, T * .75, 0)), g, B.mix(g, 0xd8ecd8, .3), [0, 1, -.4], .6, f.d); } } } return; }
  for (let j = 0; j < n; j++) {
    const s = spot(j, n), f = frame(s.p, s.d, H(j, 2) * 6), c = B.mix(o.c[Math.floor(H(j, 3) * o.c.length)], H(j, 5) > .5 ? 0xffffff : 0x300818, H(j, 6) * .12);
    bloom[o.kind](B, f, o.r * (.88 + H(j, 4) * .26) * (lo ? 1.3 : 1), c, lo, o.c2, k);
    if (!lo && (o.kind === 'sunflower' || o.kind === 'tulip')) { const g = f(0, 0, -o.r * .4); B.tri(g, [x + (g[0] - x) * .3 - .007, y - .02, z + (g[2] - z) * .3], [x + (g[0] - x) * .3 + .007, y - .02, z + (g[2] - z) * .3], 0x5c9a3c, 0x2a5a22, 0x2a5a22, [0, .3, -1], .8, [0, 0, -1]); }
  }
}

const SORT = {
  daff: { kind: 'daffodil', c: [0xffdc1a, 0xffe640], r: .066, n: 11, tall: .18, leaf: .23, leafW: .013 },
  daffW: { kind: 'daffodil', c: [0xfff8e0, 0xfffdf0], r: .064, n: 11, tall: .19, leaf: .23, leafW: .013 },
  red: { kind: 'rose', c: [0xd8071c, 0xc40418, 0xe01228], r: .058, n: 10, tall: .15 },
  pink: { kind: 'rose', c: [0xff7fae, 0xff94bb, 0xf768a0], r: .058, n: 10, tall: .15 },
  peach: { kind: 'rose', c: [0xffb27a, 0xffc896, 0xffa468], r: .058, n: 10, tall: .15 },
  tulP: { kind: 'tulip', c: [0xff4f9a, 0xff6cab, 0xf03c88], r: .041, n: 12, tall: .2, leaf: .25, leafW: .02, green: 0x5a9a58 },
  tulR: { kind: 'tulip', c: [0xe81a1a, 0xff3a1c, 0xe81a1a], r: .041, n: 12, tall: .2, leaf: .25, leafW: .02, green: 0x5a9a58 },
  tulY: { kind: 'tulip', c: [0xffcc10, 0xffd93a, 0xffb80a], r: .041, n: 12, tall: .2, leaf: .25, leafW: .02, green: 0x5a9a58 },
  tulV: { kind: 'tulip', c: [0x8a2fc0, 0x6f22a4, 0xa64ad8], r: .041, n: 12, tall: .2, leaf: .25, leafW: .02, green: 0x5a9a58 },
  gerbO: { kind: 'gerbera', c: [0xff6a10, 0xff7c22, 0xff4a18], r: .068, n: 10, tall: .19, c2: 0x5a2a10 },
  gerbM: { kind: 'gerbera', c: [0xf0168a, 0xe00a70, 0xff4fae], r: .068, n: 10, tall: .19 },
  daisy: { kind: 'gerbera', c: [0xffffff, 0xfbfbf4], r: .053, n: 12, tall: .17 },
  sun: { kind: 'sunflower', c: [0xffc400, 0xffd012], r: .105, n: 7, tall: .3, spread: 1.55, fwd: .95, leaf: .27, leafW: .05, rough: .09 },
  hyd: { kind: 'hydrangea', c: [0x5a86f0, 0x7a94f8], r: .092, n: 5, tall: .15, spread: 1.25, leaf: .2, leafW: .05, leaves: 11 },
  delph: { kind: 'spike', c: [0x3a48e0, 0x5a50e8, 0x7a5cf0], n: 8, len: .44, tall: .2, spread: 1.15 },
  stock: { kind: 'spike', c: [0xff8fc4, 0xffffff, 0xf25aa8], n: 8, len: .36, tall: .2, spread: 1.15, w: .043 },
  mist: { kind: 'mist', tall: .26, spread: 1.6, leaves: 6, green: 0x7fa070 },
  gum: { kind: 'gum', n: 9, tall: .24, spread: 1.35, leaves: 5, green: 0x6f9a80 },
};
const ROWS = [['daff', 'red', 'tulP', 'hyd', 'peach'], ['pink', 'tulY', 'daisy', 'tulV', 'gerbO'], ['tulR', 'gerbM', 'mist', 'daffW', 'red'], ['sun', 'delph', 'gum', 'sun', 'stock']];
const PRICE = { daff: ['DAFFS', '£2'], red: ['ROSES', '£10'], tulP: ['TULIPS', '£5'], hyd: ['HYDRANGEA', '£8'], pink: ['ROSES', '£10'], daisy: ['DAISIES', '£4'], gerbO: ['GERBERA', '£6'], gerbM: ['GERBERA', '£6'], sun: ['SUNFLOWERS', '£7'] };
const TAGS = ['daff', 'red', 'tulP', 'hyd', 'daisy', 'gerbO', 'sun', 'pink'];

// ---------- all the lettering, on one sheet
function sheet(c, w, h) {
  const F = "Cabin, 'Gill Sans', 'Gill Sans MT', sans-serif", txt = (s, x, y, size, col, o = {}) => { c.font = `${o.w ?? 700} ${size}px ${o.f ?? F}`; c.textAlign = o.a ?? 'center'; c.textBaseline = 'middle'; c.fillStyle = col; if (o.max) c.fillText(s, x, y, o.max); else c.fillText(s, x, y); };
  const flower = (x, y, r, col, eye = '#ffd84a') => { for (let i = 0; i < 6; i++) { const a = i / 6 * T; c.fillStyle = col; c.beginPath(); c.ellipse(x + Math.cos(a) * r * .58, y + Math.sin(a) * r * .58, r * .5, r * .36, a, 0, T); c.fill(); } c.fillStyle = eye; c.beginPath(); c.arc(x, y, r * .27, 0, T); c.fill(); };
  const leaf = (x, y, r, a, col = '#6fb45a') => { c.fillStyle = col; c.beginPath(); c.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r, r * .36, a, 0, T); c.fill(); };
  c.fillStyle = '#123f2c'; c.fillRect(0, 0, w, 300);
  c.save(); c.font = `700 150px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '4px'; c.fillStyle = '#061c12'; c.fillText('FLOWERS', w / 2 + 8, 144); const g = c.createLinearGradient(0, 80, 0, 210); g.addColorStop(0, '#fff0b4'); g.addColorStop(.55, '#f3c64e'); g.addColorStop(1, '#d99a26'); c.fillStyle = g; c.fillText('FLOWERS', w / 2 + 2, 138); c.restore();
  txt('FRESH CUT DAILY', w / 2, 252, 40, '#f6ecd0', { w: 600 });
  for (const s of [-1, 1]) { const x = w / 2 + s * 452; leaf(x, 150, 34, -1.9); leaf(x, 150, 34, -1.2); leaf(x, 150, 34, 1.3); leaf(x, 150, 34, 2); flower(x, 118, 40, '#ff8fb8'); flower(x - s * 14, 190, 32, '#ffffff'); flower(x + s * 24, 172, 20, '#ff6a3a'); leaf(w / 2 + s * 200, 252, 20, 0); leaf(w / 2 + s * 240, 252, 12, 0); }
  // chalkboard
  c.fillStyle = '#20262a'; c.fillRect(0, 310, 460, 400); c.fillStyle = 'rgba(255,255,255,.045)'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse((i * 137) % 460, 320 + (i * 89) % 380, 90, 16, -.4, 0, T); c.fill(); } c.fillStyle = '#20262a';
  txt("TODAY'S BUNCHES", 230, 354, 44, '#ffe58a', { max: 400 }); c.strokeStyle = '#ff9cc0'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(50 + i * 9, 386 + Math.sin(i * .9) * 4); c.stroke();
  [['Tulips', '£5', '#ff9cc0'], ['Roses', '£10', '#ff7a7a'], ['Daffs', '£2', '#ffe04a'], ['Sunflowers', '£7', '#ffb83a'], ['Peonies', '£12', '#f4f0e6']].forEach(([a, b, col], i) => { txt(a, 46, 428 + i * 46, 39, '#f2efe6', { a: 'left', w: 500 }); txt(b, 414, 428 + i * 46, 41, col, { a: 'right' }); }); txt('Three tulip bunches £12', 230, 678, 33, '#a8e08a', { w: 600, max: 400 });
  // price tickets
  TAGS.forEach((t, i) => { const x = 470 + i % 3 * 184, y = 310 + Math.floor(i / 3) * 134, [a, b] = PRICE[t]; c.fillStyle = i % 2 ? '#fff6d8' : '#fffdf4'; c.fillRect(x, y, 176, 126); c.strokeStyle = '#1d6b45'; c.lineWidth = 6; c.strokeRect(x + 7, y + 7, 162, 112); txt(a, x + 88, y + 35, 31, '#1d4a34', { max: 146 }); txt(b, x + 88, y + 82, 66, '#d01832'); });
}

export function build(k, detail) {
  const { box, cyl, rod, lathe, tube, merge, put, hash } = k, lo = !!detail, B = bed(k), A = bed(k), D = bed(k), W = 1.72, lit = [], paint = [], matte = [], metal = [], glow = [], gold = [], cards = [];
  const G = 0x1c5a3e, G2 = 0x164a33, CREAM = 0xf3ead4, WOOD = 0xb08a58, S = lo ? 5 : 8;
  const sign = (w, h, [u0, v0, u1, v1], o) => { const g = k.card(w, h), U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, (u0 + U.getX(i) * (u1 - u0)) / 1024, 1 - (v1 + U.getY(i) * (v0 - v1)) / 720); cards.push(put(g, { ...o, rot: o.rot ?? [0, Math.PI, 0] })); };

  // ---- frame: four posts, rails and a boarded back
  for (const s of [-1, 1]) { paint.push(box(.07, 2.36, .07, G, s * W, 1.18, -.82), box(.07, 2.74, .07, G, s * W, 1.37, .8)); paint.push(rod([s * W, 2.33, -.9], [s * W, 2.7, .82], .025, G, .025, 4)); if (!lo) { paint.push(box(.11, .1, .11, G2, s * W, .05, -.82), box(.11, .1, .11, G2, s * W, .05, .8), box(.045, .06, 1.6, G, s * W, .95, 0)); paint.push(rod([s * W, 1.95, -.82], [s * W, 2.29, -1.28], .016, G, .016, 5)); } }
  paint.push(box(W * 2, .07, .05, G, 0, 2.33, -.82), box(W * 2, .07, .05, G, 0, 2.72, .8));
  if (!lo) lit.push(box(W * 2, 2.64, .008, 0x8a7a58, 0, 1.39, .8)); const nb = lo ? 1 : 11; for (let i = 0; i < nb; i++) { const w = W * 2 / nb, t = hash(i, 5); lit.push(box(w - (lo ? 0 : .007), 2.66, .026, [0xf2e3bf, 0xeddcb4, 0xf6e9ca][Math.floor(t * 3)], -W + w * (i + .5), 1.39, .8)); }
  if (!lo) paint.push(box(W * 2, .08, .03, G, 0, .75, .835), box(W * 2, .08, .03, G, 0, 1.95, .835));

  // ---- striped awning: a gently bellied slope, scalloped at the front and sides
  const z0 = .92, z1 = -1.38, yb = 2.8, yf = 2.32, SX = W + .14, ns = 17, seg = lo ? 1 : 3, sw = SX * 2 / ns, aw = t => { const s = Math.sin(t * Math.PI); return [yb + (yf - yb) * t - s * .045, z0 + (z1 - z0) * t]; }, GR = 0x1f8a55, wh = 0xfbf4e2, up = [0, 1, 0];
  for (let i = 0; i < ns; i++) {
    const xa = -SX + i * sw, xb = xa + sw, c = i % 2 ? wh : GR, un = B.mix(c, i % 2 ? 0xffe0a0 : 0x0c3a22, .25), lift = lo ? 0 : .012;
    for (let j = 0; j < seg; j++) { const [ya, za] = aw(j / seg), [yc, zc] = aw((j + 1) / seg), xm = (xa + xb) / 2; if (lo) A.quad([xa, ya, za], [xb, ya, za], [xb, yc, zc], [xa, yc, zc], c, c, up, .3, up); else { A.quad([xa, ya, za], [xm, ya + lift, za], [xm, yc + lift, zc], [xa, yc, zc], c, c, [-.15, 1, 0], .5, up); A.quad([xm, ya + lift, za], [xb, ya, za], [xb, yc, zc], [xm, yc + lift, zc], c, c, [.15, 1, 0], .5, up); } D.quad([xa, ya - .012, za], [xb, ya - .012, za], [xb, yc - .012, zc], [xa, yc - .012, zc], un, un, null, 0, [0, -1, 0]); }
    const flap = (p, q, out, col) => { const n = lo ? 2 : 4, h = .15, rr = .075, L = [], v = (t, y, o) => [p[0] + (q[0] - p[0]) * t + out[0] * o, y, p[1] + (q[1] - p[1]) * t + out[2] * o]; for (let e = 0; e <= n; e++) { const t = e / n; L.push([t, p[2] - h - Math.sin(t * Math.PI) * rr]); } for (const sd of lo ? [1] : [1, -1]) for (let e = 0; e < n; e++) { const o = sd * .004, f = out.map(x => x * sd), y1 = p[2] + (q[2] - p[2]) * L[e][0], y2 = p[2] + (q[2] - p[2]) * L[e + 1][0], d = q[2] - p[2]; A.quad(v(L[e][0], y1, o), v(L[e + 1][0], y2, o), v(L[e + 1][0], L[e + 1][1] + d * L[e + 1][0], o + .02), v(L[e][0], L[e][1] + d * L[e][0], o + .02), col, B.mix(col, 0x3a3020, .08), up, .15, f); } };
    flap([xa, z1, yf], [xb, z1, yf], [0, 0, -1], c);
  if (i < 9) for (const s of [-1, 1]) { const t = i / 9, t2 = (i + 1) / 9, [y1, za] = aw(t), [y2, zb] = aw(t2); flap([s * SX, za, y1], [s * SX, zb, y2], [s, 0, 0], i % 2 ? wh : GR); }
  }
  if (!lo) A.quad([-SX, yb, z0], [SX, yb, z0], [SX, yb - .14, z0], [-SX, yb - .14, z0], GR, GR, null, 0, [0, 0, 1]);

  // ---- name board standing on the awning
  { const o = []; for (let i = 0, n = lo ? 6 : 14; i <= n; i++) { const t = i / n; o.push([1.08 - 2.16 * t, .5 + Math.sin(t * Math.PI) * .12]); } const at = [0, 2.66, .1]; paint.push(put(k.plate([[-1.08, 0], [1.08, 0], ...o], .05, 0x123f2c), { at })); if (!lo) gold.push(tube([...o].map(p => [p[0], p[1] + at[1] + .008, at[2]]), .018, 0xf0c454, 14, 4), rod([-1.08, at[1], at[2]], [-1.08, at[1] + .5, at[2]], .018, 0xf0c454, .018, 4), rod([1.08, at[1], at[2]], [1.08, at[1] + .5, at[2]], .018, 0xf0c454, .018, 4)); sign(1.98, .53, [0, 6, 1024, 288], { at: [0, at[1] + .275, at[2] - .028] }); sign(1.98, .53, [0, 6, 1024, 288], { at: [0, at[1] + .275, at[2] + .028], rot: [0, 0, 0] });
    if (!lo) for (const s of [-1, 1]) paint.push(rod([s * .8, 2.6, .12], [s * .8, 2.85, .12], .02, G, .02, 5), rod([s * .8, 3.05, .13], [s * .8, 2.7, .5], .012, G, .012, 4)); }

  // ---- stepped staging on the left, five buckets to a step
  const x0 = -1.6, x1 = .62, cw = (x1 - x0) / 5, step = [[0, -1.02], [.3, -.6], [.62, -.2], [.94, .2]];
  step.forEach(([y, z], r) => {
    if (r) { const d = .42; matte.push(box(x1 - x0, .035, d, WOOD, (x0 + x1) / 2, y - .018, z)); const nn = lo ? 1 : 2; for (let i = 0; i < nn; i++) matte.push(box(x1 - x0, lo ? .26 : .11, .022, [0xa27b4b, 0xba9562][(i + r) % 2], (x0 + x1) / 2, y - (lo ? .16 : .1 + i * .13), z - d / 2 + .012)); }
    ROWS[r].forEach((t, i) => {
      const id = r * 5 + i, x = x0 + cw * (i + .5) + (hash(id, 1) - .5) * .05 + (r % 2 ? .02 : -.02), zz = z + (hash(id, 2) - .5) * .03, big = t === 'sun' || t === 'delph' ? 1.06 : 1, R = .148 * big, h = (r === 3 ? .3 : .27) * big, en = [0, 0xff9fc0, 0x86d0c4, 0xf6e6b4, 0x8fc0ea][+'40230240300213420140'[id]];
      const can = lathe(lo ? [[R * .74, 0], [R * 1.03, h]] : [[R * .74, 0], [R * .97, h * .93], [R * 1.08, h]], en || [0xc4cacc, 0xb4bbbe, 0xd0d4d4][id % 3], S, x, y, zz); if (!lo) k.shade(can, (a, b, c, q) => { if (b < y + .02) q.multiplyScalar(.6); }); lit.push(can);
      bunch(k, B, D, [x, y + h, zz], R, SORT[t], id + 1, lo);
      const tag = TAGS.indexOf(t); if (tag >= 0 && !(t === 'red' && r === 2)) { const u = 470 + tag % 3 * 184, v = 310 + Math.floor(tag / 3) * 134; sign(.15, .107, [u, v, u + 176, v + 126], { at: [x + (hash(id, 3) - .5) * .05, y + h * .56, zz - R * .985 - .012], rot: [.12, Math.PI, (hash(id, 4) - .5) * .16] }); }
    });
  });
  for (const x of [x0 + .02, x1 - .02]) step.forEach(([y, z], r) => { if (r) matte.push(box(.04, y - .03, .04, 0x8c6a40, x, (y - .03) / 2, z - .17), ...(lo ? [] : [box(.03, .05, .4, 0x9a764a, x, y - .06, z)])); });

  // ---- counter on the right with the price board, wrapping paper and bouquets
  const cx = 1.15, cz = -.52; lit.push(box(.94, .9, .5, G, cx, .45, cz)); matte.push(box(1.0, .045, .58, 0xc49c66, cx, .925, cz));
  if (!lo) for (const [a, b, w, h] of [[-.44, .47, .05, .84], [.44, .47, .05, .84], [0, .87, .84, .05], [0, .07, .84, .07]]) lit.push(box(w, h, .025, 0x2a7050, cx + a, b, cz - .258));
  matte.push(box(.7, .6, .02, 0xc9a26c, cx, .5, cz - .27)); sign(.64, .55, [0, 310, 460, 710], { at: [cx, .5, cz - .284] });
  // bouquets in paper, propped in a row along the counter
  const wrap = (x, y, z, col, sort, sd, lean) => {
    const n = lo ? 5 : 9, f = frame([x, y, z], [lean, 1, -.42], sd), top = .27, C2 = B.mix(col, 0x6a4a30, .35); for (let i = 0; i < n; i++) { const a = i / n * T, b = (i + 1) / n * T, H = j => top + (j % n % 2 ? .035 : -.01), r1 = .032, r2 = .125; B.quad(f(r1, a, 0), f(r1, b, 0), f(r2, b, H(i + 1)), f(r2, a, H(i)), C2, i % 2 ? col : B.mix(col, 0xffffff, .25), null, 0, f.out((a + b) / 2)); }
    const c = f(0, 0, top - .03), o = SORT[sort], q = lo ? 3 : o.kind === 'sunflower' ? 3 : 7; for (let j = 0; j < q; j++) { const t = (j + .3) / q, a = j * 2.4 + sd, p = f(.1 * Math.sqrt(t), a, top + .055 - t * .04), d = f.d.map((v, i) => v + f.out(a)[i] * t * .7); bloom[o.kind](B, frame(p, d, j), o.r * .95, o.c[j % o.c.length], lo, o.c2, k); } if (!lo) for (let j = 0; j < 7; j++) { const a = j / 7 * T + .3; leafy(B, f(.05, a, top - .05), f.out(a).map((v, i) => v * .9 + f.d[i]), .15, .022, 0x5c9a48); }
    if (!lo) { const bow = f(.062, 0, .07); for (const s of [0, 1, 2]) B.quad(f(.06, s * 2.1, .06), f(.06, s * 2.1 + 2.1, .06), f(.066, s * 2.1 + 2.1, .085), f(.066, s * 2.1, .085), 0xe0285a, 0xff6a90, null, 0, f.out(s * 2.1 + 1.05)); }
  };
  wrap(.84, .95, -.52, 0xd2a878, 'pink', 2, -.12); wrap(1.12, .95, -.56, 0xf6d6e0, 'tulP', 5, .02); wrap(1.4, .95, -.52, 0xd2a878, 'daisy', 3, .16);
  if (!lo) { // roll of kraft paper on its cutter, jars, ribbon and watering can
    matte.push(cyl(.055, .055, .62, 0xc79d68, 10, cx, 1.03, -.33, 0, 0, Math.PI / 2)); metal.push(box(.02, .16, .1, 0x9aa0a4, cx - .33, 1.02, -.33), box(.02, .16, .1, 0x9aa0a4, cx + .33, 1.02, -.33));
    matte.push(box(.95, .03, .2, WOOD, cx, 1.5, .68)); for (const s of [-.38, .38]) matte.push(box(.03, .14, .16, 0x8c6a40, cx + s, 1.42, .7));
    [0xff5a8a, 0xffd23a, 0x5ab0e8, 0xf4f0e4, 0xa05ad0].forEach((c, i) => matte.push(cyl(.05, .05, .055, c, 9, .78 + i * .085, 1.566, .66, 0, 0, Math.PI / 2)));
    lit.push(lathe([[.04, 0], [.07, .06], [.06, .16], [.035, .2], [.045, .24]], 0x4a90c8, 9, 1.34, 1.515, .67), lathe([[.05, 0], [.055, .1], [.03, .15], [.04, .18]], 0xf0a0b0, 9, 1.5, 1.515, .67));
    for (let i = 0; i < 5; i++) { const x = .78 + i * .19, c = [0xf26aa0, 0xb088e0, 0xffc860, 0xf0f0e0, 0xe0506a][i]; matte.push(rod([x, 2.1, .74], [x, 1.98, .72], .006, 0xd8c090, .006, 3)); for (let j = 0; j < 7; j++) { const a = j * 2.4, q = .07 * Math.sqrt((j + .5) / 7); leafy(B, [x, 1.98, .7], [Math.cos(a) * q * 4, -1, Math.sin(a) * q * 4 - .1], .2, .012, 0x8a9a58); const f = frame([x + Math.cos(a) * q, 1.77 + (j % 3) * .025, .68 + Math.sin(a) * q], [Math.cos(a) * .4, -.4, -1], j); B.quad(f(.032, 0, 0), f(.032, T / 4, .01), f(.032, T / 2, 0), f(.032, T * .75, .01), c, B.mix(c, 0xffffff, .3), [0, 0, -1], .8, f.d); } }
    paint.push(rod([.7, 2.1, .74], [1.62, 2.1, .74], .012, G, .012, 5));
    const wx = 1.52, wz = -1.02; metal.push(lathe([[.1, 0], [.1, .2], [.075, .235], [.06, .24]], 0xb8c0c2, 11, wx, 0, wz), rod([wx + .09, .05, wz], [wx + .27, .27, wz - .03], .016, 0xb8c0c2, .012, 6), cyl(.042, .016, .035, 0xc4ccce, 8, wx + .285, .29, wz - .032, 0, 0, -.7), tube([[wx - .09, .05, wz], [wx - .19, .15, wz], [wx - .13, .27, wz], [wx, .3, wz], [wx + .06, .23, wz]], .009, 0xaab2b4, 7, 4));
  }
  // a crate of primroses in front of the counter
  { const x = 1.02, z = -1.05, w = .66, d = .3; for (const s of [-1, 1]) { for (let i = 0; i < (lo ? 1 : 2); i++) matte.push(box(w, lo ? .16 : .068, .014, [0xc49a62, 0xb48a54][i], x, lo ? .09 : .045 + i * .085, z + s * d / 2)); matte.push(box(.016, .16, d, 0xa9824f, x + s * w / 2, .09, z)); } B.quad([x - w / 2, .13, z - d / 2], [x + w / 2, .13, z - d / 2], [x + w / 2, .13, z + d / 2], [x - w / 2, .13, z + d / 2], 0x1e3a1a, 0x1e3a1a, null, 0, up);
    [0xffe14a, 0xe83a8a, 0xffffff, 0x7a4ae0, 0xff7a2a, 0xffc0d8, 0xd01838, 0xffe14a].forEach((c, i) => { const px = x - w / 2 + .085 + i % 4 * .163, pz = z - .07 + Math.floor(i / 4) * .14; for (let j = 0; j < (lo ? 0 : 6); j++) { const a = j / 6 * T; leafy(B, [px, .13, pz], [Math.cos(a), .45, Math.sin(a)], .1, .024, 0x57a040); } for (let j = 0; j < (lo ? 1 : 5); j++) { const a = j / 5 * T + i, q = lo ? 0 : .042, f = frame([px + Math.cos(a) * q, .2 + (j % 2) * .015, pz + Math.sin(a) * q], [Math.cos(a) * .4, 1, Math.sin(a) * .4 - .5], a), n = 5, r = lo ? .07 : .031; for (let e = 0; e < n; e++) B.tri(f(0, 0, 0), f(r, e / n * T, .004), f(r, (e + .92) / n * T, .004), B.mix(0xffd020, c, .25), c, c, f.d, 1, f.d); } }); }

  // ---- hanging baskets at the two front corners
  for (const s of [-1, 1]) {
    const x = s * (W - .1), z = -1.16, y = 1.74; matte.push(put(lathe([[.02, -.15], [.1, -.12], [.155, -.04], [.17, .02]], 0x35481f, lo ? 5 : 9), { at: [x, y, z] })); if (!lo) for (let i = 0; i < 3; i++) { const a = i / 3 * T + .5; metal.push(rod([x + Math.cos(a) * .165, y + .02, z + Math.sin(a) * .165], [x, 2.24, z], .004, 0x707476, .004, 3)); }
    for (let i = 0; i < 6; i++) D.tri([x + Math.cos(i / 6 * T) * .17, y + .02, z + Math.sin(i / 6 * T) * .17], [x + Math.cos((i + 1) / 6 * T) * .17, y + .02, z + Math.sin((i + 1) / 6 * T) * .17], [x, y + .13, z], 0x1c4a1e, 0x1c4a1e, 0x2c6a2a, up, .5, up); const n = lo ? 13 : 32, L = lo ? 7 : 32; for (let i = 0; i < L; i++) { const a = i * 2.4, u = (i + .5) / L, h = .12 - u * .3, q = .1 + Math.sin(Math.min(1, u * 1.2) * 1.6) * .095; leafy(B, [x + Math.cos(a) * q, y + h, z + Math.sin(a) * q], [Math.cos(a) * .8, .35 - u * 2.6, Math.sin(a) * .8], lo ? .2 : .11 + u * .07, lo ? .06 : .03, B.mix(0x3f8f35, 0x8cc050, hash(i, 3) * .6)); }
    const pal = s < 0 ? [0xf02a8c, 0xff70b8, 0xffffff, 0x8a3ad8] : [0xff3a4a, 0xffffff, 0xf02a8c, 0xff9ac8]; for (let i = 0; i < n; i++) { const a = i * 2.4 + 1, u = (i + .5) / n, h = .19 - u * .38, q = u < .3 ? .22 * Math.sqrt(u / .3) * .9 : .225 - (u - .3) * .04, f = frame([x + Math.cos(a) * q, y + h, z + Math.sin(a) * q], [Math.cos(a), 1 - u * 1.3, Math.sin(a)], i), c = pal[Math.floor(hash(i, 6) * 4)], r = (lo ? .075 : .043) * (.85 + hash(i, 8) * .3), m = lo ? 3 : 5; for (let e = 0; e < m; e++) B.tri(f(0, 0, -.012), f(r, e / m * T, .006), f(r, (e + 1) / m * T, .006), B.mix(c, 0x60103a, .28), c, B.mix(c, 0xffffff, .15), f.d, 1, f.d); }
  }

  // ---- festoon of bulbs under the front edge
  { const z = -1.34, n = 9, y = t => 2.1 - Math.sin(((t * 3) % 1) * Math.PI) * .1, X = t => -SX + .06 + t * (SX * 2 - .12); if (!lo) for (let j = 0; j < 3; j++) paint.push(tube(Array.from({ length: 5 }, (_, i) => { const t = (j + i / 4) / 3; return [X(t), 2.1 - Math.sin(i / 4 * Math.PI) * .1, z]; }), .0055, 0x18201c, 6, 3));
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = X(t), h = y(t) - .012; if (!lo) paint.push(cyl(.014, .017, .035, 0x18201c, 6, x, h - .012, z)); glow.push(lathe(lo ? [[0, -.075], [.034, -.03], [.012, 0]] : [[0, -.088], [.031, -.068], [.031, -.04], [.013, -.004]], [0xffd890, 0xffc8a0, 0xffe4a8][i % 3], lo ? 4 : 6, x, h - .024, z)); } }

  // ---- petals dropped on the pavement
  if (!lo) for (let i = 0; i < 26; i++) { const x = -1.6 + hash(i, 21) * 3.1, z = -1.24 - hash(i, 22) * .22, a = hash(i, 23) * T, r = .018 + hash(i, 24) * .012, c = [0xff7fae, 0xd8071c, 0xffdc1a, 0xffffff, 0x4a9a3a][i % 5]; B.tri([x, .006, z], [x + Math.cos(a) * r * 1.6, .012, z + Math.sin(a) * r * 1.6], [x + Math.cos(a + .9) * r * 1.4, .008, z + Math.sin(a + .9) * r * 1.4], c, c, c, up, 1, up); }

  const low = (n, c) => n[1] < -.95 && c[1] < (lo ? 1.6 : 1), hid = (n, c) => low(n, c) || (lo && n[2] > .9 && c[2] < .7 && c[1] < 1.2); // undersides near the ground, and the staging's hidden backs far away
  return { parts: { paint: trim(paint, low), metal, glow, gold, cloth: A.geo() }, extra: [{ geo: merge([...trim([...lit, ...matte], hid).map(flat), D.geo()]), mat: litMat(k, 0) }, { geo: B.geo(1), mat: litMat(k, 1) }, k.decal(merge(cards), 1024, 720, sheet, { key: 'flower-stall', glow: .22, rough: .75 })] };
}
