// Afternoon tea treasure: Victoria sponge and scones on a two-tier china stand. Food is about 1.7 times life size so that it reads from the saddle.
export const meta = {
  id: 'cream_tea', name: 'Cream tea',
  about: 'Devon spreads the clotted cream first, Cornwall insists on the jam. This stand has one scone of each, to keep the peace.',
  kind: 'treasure',
};

// a shared slot with a little warmth of its own after dark, so the treasure can be seen in the tray; rim adds a cool edge light for black things
const own = {}; const lit = (k, slot, warm, rim = 0) => own[slot] ??= (() => { const a = k.materials()[slot], m = a.clone(); m.name = slot + '-lit'; m.customProgramCacheKey = () => a.customProgramCacheKey() + 'lit' + warm + '/' + rim; m.onBeforeCompile = s => { a.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += uNight * (diffuseColor.rgb * vec3(1., .82, .6) * ${warm.toFixed(3)} + vec3(.55, .7, 1.) * ${rim.toFixed(3)} * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.5));`); }; return m; })();
const JAM = 0xffffff /* coloured by the china atlas */, CREAM = 0xfff0cc, TAU = Math.PI * 2;

export function build(k, detail) {
  const { THREE, put, lathe, tube, paint, hash, shade, lerp } = k, far = detail > 0, q = (a, b) => far ? b : a;
  const gold = [], china = [], food = [], leaf = [];
  const wob = (x, y, z, s) => (Math.sin(x * 2.3 + s) + Math.sin(y * 3.1 + s * 1.7 + x) + Math.sin(z * 2.7 - s * 2.1 + y * 1.3)) / 3;

  // ---- helpers
  /** Closed lump: f(theta, phi) scales a unit direction; smooth all over. */
  const blob = (r, hex, { seed = 1, amp = .1, freq = 1.6, ws = 12, hs = 7, peak = 0, at = [0, 0, 0], rot } = {}) => {
    if (far) { ws = 7; hs = Math.min(hs, 4) - 1 } // the underside, always buried, is left open
    const P = [], I = [], add = (x, y, z) => { const n = 1 + amp * wob(x * freq, y * freq, z * freq, seed) * 1.6, t = Math.max(0, y) ** 4 * peak; P.push(x * r[0] * n * (1 - t * .25) + t * r[0] * .18, y * r[1] * n * (1 + t), z * r[2] * n * (1 - t * .25)); };
    add(0, 1, 0); for (let i = 1; i < hs; i++) for (let j = 0; j < ws; j++) { const a = i / (hs - 1) * 1.95, b = j / ws * TAU; add(Math.sin(a) * Math.sin(b), Math.cos(a), Math.sin(a) * Math.cos(b)); }
    const v = (i, j) => 1 + (i - 1) * ws + j % ws;
    for (let j = 0; j < ws; j++) { I.push(0, v(1, j), v(1, j + 1)); for (let i = 1; i < hs - 1; i++) I.push(v(i, j), v(i + 1, j), v(i, j + 1), v(i, j + 1), v(i + 1, j), v(i + 1, j + 1)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return put(paint(g, hex), { at, rot });
  };
  /** Rewrite uv into a pixel region [x, y, w, h] of an atlas W by H; f returns 0..1 pairs, or omit it to keep the geometry's own. */
  const uv = (g, [x, y, w, h], W, H, f) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv ?? new THREE.BufferAttribute(new Float32Array(p.count * 2), 2); for (let i = 0; i < p.count; i++) { const [a, b] = f ? f(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)) : [u.getX(i), u.getY(i)]; u.setXY(i, (x + 1.5 + Math.min(1, Math.max(0, a)) * (w - 3)) / W, 1 - (y + h - 1.5 - Math.min(1, Math.max(0, b)) * (h - 3)) / H); } g.setAttribute('uv', u); return g; };
  /** Drop triangles of no area (poles of lathes, middles of caps). */
  const clean = g => { const p = g.attributes.position.array, keep = [], D = (a, b) => Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]); for (let i = 0; i < p.length / 3; i += 3) if (D(i * 3, i * 3 + 3) > 1e-6 && D(i * 3 + 3, i * 3 + 6) > 1e-6 && D(i * 3, i * 3 + 6) > 1e-6) keep.push(i, i + 1, i + 2); const o = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) { const t = new Float32Array(keep.length * a.itemSize); keep.forEach((i, j) => { for (let c = 0; c < a.itemSize; c++) t[j * a.itemSize + c] = a.array[i * a.itemSize + c]; }); o.setAttribute(n, new THREE.BufferAttribute(t, a.itemSize)); } return o; };
  const warp = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i), p.getY(i), p.getZ(i))); return g; };
  const R = { cut: [0, 0, 512, 256], scone: [512, 0, 512, 256], sugar: [0, 256, 256, 256], bake: [256, 256, 200, 256], white: [460, 300, 48, 48], crust: [512, 256, 512, 256] }, F = (g, r, f) => uv(g, R[r], 1024, 512, f);
  const C = { plate: [0, 0, 512, 512], berry: [512, 0, 256, 256], jam: [768, 128, 256, 128], pot: [512, 256, 512, 128], white: [800, 40, 60, 60] }, K = (g, r, f) => uv(g, C[r], 1024, 512, f);

  /** Jam is glossy like the china, cream dull like the cake; each knows its colour. */
  const lay = gl => gl.forEach(g => g.jam ? china.push(K(g, 'jam', (x, y, z) => [.5 + x * 3 + y * .6, .5 + z * 3 + y * .8])) : food.push(F(g, 'white', () => [.5, .5]))), jamOf = g => { g.jam = true; return g; };

  // ---- china: scalloped plates, two little pots
  const plate = (r, y) => {
    const lobes = 8, pts = [[.014, .006], [r * .87, .006], [r * .93, .012], [r * .985, .0245], [r * 1.005, .025], [r, .019], [r * .84, -.004], [.02, -.006]].filter((_, i) => !far || (i !== 2 && i !== 4 && i !== 7)).reverse();
    const g = lathe(pts, 0xffffff, q(38, 16)); warp(g, (x, yy, z) => { const d = Math.hypot(x, z), e = Math.max(0, (d / r - .87) / .13), a = Math.atan2(x, z), s = 1 + e * .07 * (Math.abs(Math.cos(a * lobes / 2)) - .6); return [x * s, yy + e * .004 * Math.abs(Math.cos(a * lobes / 2)), z * s]; });
    K(g, 'plate', (x, yy, z) => [.5 + x / r * .485, .5 + z / r * .485]); const n = g.attributes.normal, w = C.white, py = g.attributes.position; for (let i = 0; i < n.count; i += 3) if (n.getY(i) + n.getY(i + 1) + n.getY(i + 2) < 0 && Math.min(py.getY(i), py.getY(i + 1), py.getY(i + 2)) < .01) for (let j = i; j < i + 3; j++) g.attributes.uv.setXY(j, (w[0] + 30) / 1024, 1 - (w[1] + 30) / 512);
    return put(g, { at: [0, y, 0] });
  };
  const Y1 = .062, Y2 = .288, T1 = Y1 + .006, T2 = Y2 + .006; china.push(plate(.262, Y1), plate(.186, Y2));

  // ---- gilded stand: domed foot, turned stem, loop handle
  gold.push(lathe([[.098, 0], [.1, .007], [.088, .014], [.045, .022], [.022, .04], [.036, .054]].filter((_, i) => !far || i % 2 < 1 || i === 1), 0xe2b24a, q(20, 9)));
  const stem = (y0, y1) => { const h = y1 - y0; return far ? k.cyl(.009, .012, h, 0xe2b24a, 5, 0, (y0 + y1) / 2, 0) : lathe([[.022, 0], [.022, .006], [.009, .014], [.007, h * .3], [.012, h * .42], [.017, h * .5], [.012, h * .58], [.007, h * .7], [.009, h - .014], [.026, h - .004], [.026, h]], 0xe2b24a, q(10, 6), 0, y0, 0); };
  gold.push(stem(T1, Y2 - .006), lathe([[.02, 0], [.02, .006], [.008, .014], [.0065, .13], [.012, .137], [.015, .146], [.012, .155], [.006, .162], [0, .163]].filter((_, i) => !far || [2, 3, 5, 8].includes(i)), 0xe2b24a, q(10, 6), 0, T2, 0));
  const hy = T2 + .158, loop = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * TAU, w = Math.sin(a); return [w * .052 * (1 - .15 * Math.cos(a)), hy + .073 - Math.cos(a) * .073, 0]; });
  gold.push(tube(loop, .0062, 0xe8bc55, q(20, 11), q(5, 3))); if (!far) for (const s of [-1, 1]) gold.push(paint(new THREE.SphereGeometry(.0095, 6, 4), 0xe8bc55, s * .052, hy + .073, 0));

  // ---- Victoria sponge slice: tip at the origin, crust towards +z
  const slice = (len, half, h) => {
    const o = []; const ring = (grow, y, wavy = 0, seed = 0) => { const L = [], n = q(5, 1), m = q(7, 2), e = grow; for (let i = 0; i <= n; i++) L.push([-Math.sin(half) * len * i / n, Math.cos(half) * len * i / n]); for (let i = 1; i < m; i++) { const a = -half + i / m * 2 * half; L.push([Math.sin(a) * len, Math.cos(a) * len]); } for (let i = n; i > 0; i--) L.push([Math.sin(half) * len * i / n, Math.cos(half) * len * i / n]);
      const cz = len * .66; return L.map(([x, z], i) => { const dx = x, dz = z - cz, d = Math.hypot(dx, dz) || 1, g = e + wavy * (hash(i, seed) - .35); return [x + dx / d * g, y + wavy * (hash(i, seed + 9) - .5) * .5, z + dz / d * g]; }); };
    const solid = (rows, hex, smooth) => { const mid = rs => { const c = rs.reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]], [0, 0, 0]).map(v => v / rs.length); return rs.map(() => c); }; return k.skin([mid(rows[0]), ...rows, mid(rows[rows.length - 1])], hex, { closeU: true, smooth }); };
    const layer = (y0, y1, top) => { const g = solid(far ? [ring(0, y0), ring(-.002, y1)] : [ring(-.004, y0), ring(0, y0 + .004), ring(0, y1 - .006), ring(-.006, y1)], 0xffffff, false), n = g.attributes.normal, p = g.attributes.position;
      const s = i => { const a = Math.floor(i / 3) * 3; return [n.getX(a), n.getY(a), n.getZ(a), (p.getZ(a) + p.getZ(a + 1) + p.getZ(a + 2)) / 3]; }; const pick = kind => { const idx = []; for (let i = 0; i < p.count; i += 3) { const [, ny, nz] = s(i), t = Math.abs(ny) > .55 ? (ny < 0 ? 'none' : 'sugar') : nz > .5 ? 'crust' : 'cut'; if (t === kind) idx.push(i, i + 1, i + 2); } const b = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'color']) b.setAttribute(a, new THREE.Float32BufferAttribute(idx.flatMap(i => [g.attributes[a].getX(i), g.attributes[a].getY(i), g.attributes[a].getZ(i)]), 3)); return b; };
      const v = y => (y - y0) / (y1 - y0); return [F(pick('cut'), 'cut', (x, y, z) => [.02 + (x < 0 ? .0 : .03) + Math.hypot(x, z) / len * .93, v(y)]), F(pick('crust'), 'crust', (x, y) => [.5 + x / len, v(y)]), F(pick('sugar'), top ? 'sugar' : 'crust', (x, y, z) => top ? [.5 + x / len * .9, z / len] : [.5 + x / len * .5, .5])]; };
    const a = h * .40, b = a + h * .1, c = b + h * .12;
    o.push(...layer(0, a, false)); o.push(...layer(c, h, true));
    const jam = solid([ring(-.003, a - .008), ...(far ? [ring(.003, (a + b) / 2)] : [ring(.002, a - .001, .006, 3), ring(.0025, b - .002, .003, 4)]), ring(-.004, b + .002)], JAM, true), cream = solid([ring(-.004, b - .003), ...(far ? [ring(.006, (b + c) / 2)] : [ring(.004, b + .003, .005, 7), ring(.0045, c - .003, .004, 8)]), ring(-.004, c + .004)], CREAM, true);
    return { food: o, gloss: [jamOf(jam), cream] };
  };
  const setSlice = (s, at, ry) => { food.push(...put(s.food, { at, rot: [0, ry, 0] })); lay(put(s.gloss, { at, rot: [0, ry, 0] })); };

  // ---- scones
  const jamB = (r, o) => jamOf(blob(r, JAM, o));
  const half = (which, r, seed) => { const pts = which ? [[0, 0], [.9, .0], [1.0, .08], [1.02, .3], [.98, .46], [.84, .57], [.45, .6], [0, .6]] : [[.88, 0], [.95, .08], [.97, .3], [.94, .5], [.8, .57]];
    const g = lathe(pts.map(([a, b]) => [a * r, b * r * 1.05]), 0xffffff, q(15, 7)); warp(g, (x, y, z) => { const d = Math.hypot(x, z) / r, s = 1 + .085 * d * wob(x / r * 3, y / r * 5, z / r * 3, seed) * 1.5; return [x * s, y * (1 + .09 * wob(x / r * 1.5, 0, z / r * 1.5, seed + 3)), z * s]; });
    const T = pts.map(([, b], i) => which ? .5 + [0, .02, .1, .22, .32, .4, .46, .5][i] : [.02, .12, .3, .42, .47][i]); return F(g, 'scone', (x, y, z) => [0, 0]) && F(g, 'scone', null, 0) && sconeUv(g, pts.length, q(15, 7), T, which); };
  const sconeUv = (g, n, seg, T, which) => { // lathe triangles come in order: segment by segment, profile step by step
    const src = new THREE.LatheGeometry(Array.from({ length: n }, (_, i) => new THREE.Vector2(i + 1, i)), seg).toNonIndexed().attributes.uv, u = g.attributes.uv; for (let i = 0; i < u.count; i++) { const t = T[Math.round(src.getY(i) * (n - 1))]; u.setXY(i, src.getX(i), t); } F(g, 'scone');
    if (which) { const p = g.attributes.position, [x, y, w, h] = R.bake; let m = 0; for (let i = 0; i < p.count; i++) m = Math.max(m, Math.hypot(p.getX(i), p.getZ(i))); for (let i = 0; i < u.count; i += 3) if ([0, 1, 2].every(j => T[Math.round(src.getY(i + j) * (n - 1))] >= .82)) for (let j = i; j < i + 3; j++) u.setXY(j, (x + w * (.5 + p.getX(j) / m * .49)) / 1024, 1 - (y + h * (.5 + p.getZ(j) / m * .49)) / 512); } return g; };
  const scone = (at, r, kind, seed, ry = 0) => { const fo = [half(0, r, seed)], gl = [], h = r * .58;
    if (kind === 'whole') fo.push(put(half(1, r, seed), { at: [0, h * .97, 0], rot: [.03, 0, .04] }));
    if (kind === 'cornish') gl.push(jamB([r * .99, r * .17, r * .97], { seed, amp: .07, freq: 2.6, ws: 18, hs: 5, at: [0, h + r * .06, 0] }), cream([r * .74, r * .44, r * .7], [0, h + r * .42, 0], seed));
    if (kind === 'devon') gl.push(cream([r * .98, r * .3, r * .95], [0, h + r * .17, 0], seed + 2, 0), jamB([r * .74, r * .15, r * .7], { seed: seed + 1, amp: .1, freq: 2.4, ws: 17, hs: 5, at: [0, h + r * .43, 0] }));
    if (kind === 'lid') { gl.push(jamB([r * .98, r * .13, r * .98], { seed, amp: .06, freq: 2.6, ws: 17, hs: 4, at: [0, h + r * .05, 0] }), cream([r * .98, r * .3, r * .98], [0, h + r * .2, 0], seed + 1, 0)); fo.push(put(half(1, r * .98, seed), { at: [0, h + r * .37, r * .02], rot: [.2, .4, .06] })); }
    const m = { at, rot: [0, ry, 0] }; food.push(...put(fo, m)); lay(put(gl, m)); };
  const cream = (r, at, seed, peak = .35) => shade(blob(r, CREAM, { seed, amp: .07, freq: 2.2, ws: 16, hs: 6, peak, at }), (x, y, z, c) => { const n = wob(x * 60, y * 40, z * 60, seed); if (n > .15) c.lerp(new THREE.Color(0xf3cf82), Math.min(.6, (n - .15) * 1.4)); });

  // ---- strawberries
  const berry = (at, s, rot) => { if (far && at[1] < T2 + .1) return; const o = [K(lathe([[0, 0], [.35, .08], [.72, .5], [.95, 1.0], [.98, 1.32], [.7, 1.62], [0, 1.68]].map(([a, b]) => [a * s, b * s]), 0xffffff, q(9, 6)), 'berry')]; const g = []; const n = q(7, 4); for (let i = 0; i < n; i++) { const a = i / n * TAU, T = (r, y, d = 0) => [Math.sin(a + d) * r * s, y * s, Math.cos(a + d) * r * s], A = T(.1, 1.72), B = T(.55, 1.8, .38), D = T(1.12, 1.62 + hash(i, 5) * .35), E = T(.55, 1.8, -.38); const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...E, ...D, ...A, ...D, ...B], 3)); b.computeVertexNormals(); g.push(paint(b, i % 2 ? 0x4f8a34 : 0x3f7429)); }
    g.push(k.rod([0, 1.65 * s, 0], [.12 * s, 2.15 * s, 0], .07 * s, 0x6f9a48, .06 * s, 5)); china.push(...put(o, { at, rot })); leaf.push(...put(g, { at, rot })); };

  // ---- laying the table. pos(angle from the front, radius)
  const pos = (deg, r, y) => { const a = deg * Math.PI / 180; return [Math.sin(a) * r, y, -Math.cos(a) * r]; };
  setSlice(slice(.144, .49, .125), [0, T2, -.165], 0);
  scone(pos(133, .104, T2), .056, 'lid', 2, 2.4); scone(pos(-133, .104, T2), .056, 'lid', 5, -2.4);
  scone(pos(-29, .168, T1), .064, 'cornish', 1, .4); scone(pos(29, .168, T1), .064, 'devon', 7, 1.4);
  scone(pos(-150, .165, T1), .062, 'whole', 4, 1);
  setSlice(slice(.135, .47, .112), pos(152, .226, T1), Math.PI - 152 * Math.PI / 180 + Math.PI);

  const pot = (at, fill) => { const r = .05, g = lathe([[r * .7, 0], [r * .74, .006], [r * .94, .026], [r, .05], [r * 1.05, .056], [r * .99, .058], [r * .84, .04]], 0xffffff, q(16, 7)); K(g, 'pot', (x, y, z) => [Math.atan2(x, z) / TAU + .5, y / .058]); fixSeam(g, C.pot); china.push(put(g, { at })); lay(put(fill, { at })); };
  const fixSeam = (g, [x, , w]) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i += 3) { const a = [0, 1, 2].map(j => (u.getX(i + j) * 1024 - x) / w); if (Math.max(...a) - Math.min(...a) > .5) for (let j = 0; j < 3; j++) if (a[j] < .5) u.setX(i + j, (x + w - 2) / 1024); } };
  pot(pos(-90, .172, T1), [jamB([.045, .012, .045], { seed: 4, amp: .08, freq: 3, ws: 14, hs: 4, at: [0, .046, 0] })]);
  pot(pos(90, .172, T1), [cream([.046, .034, .046], [0, .052, 0], 9, .3)]);
  if (!far) { const sp = pos(-90, .172, T1); gold.push(tube([[sp[0] + .012, sp[1] + .046, sp[2] + .005], [sp[0] - .02, sp[1] + .072, sp[2] - .02], [sp[0] - .05, sp[1] + .108, sp[2] - .035]], .0036, 0xe8bc55, q(6, 3), 5), paint(new THREE.SphereGeometry(.011, 8, 5), 0xe8bc55, sp[0] - .054, sp[1] + .113, sp[2] - .037)); }

  berry([-.004, T1 + .021, -.212], .023, [1.35, .5, 0]); berry([.0, T1 + .018, -.158], .02, [.5, 0, 1.5]);
  berry([.0, T2 + .152, -.075], .024, [Math.PI * .86, .4, 0]);
  berry(pos(180, .225, T1 + .02), .022, [-1.3, .5, .2]); berry(pos(180, .148, T2 + .02), .021, [-1.35, -.4, 0]);

  // ---- pictures
  const speck = (c, x, y, w, h, n, seed, cols, r0, r1, al = 1) => { for (let i = 0; i < n; i++) { c.globalAlpha = al * (.4 + hash(i, seed + 3) * .6); c.fillStyle = cols[Math.floor(hash(i, seed + 4) * cols.length)]; c.beginPath(); c.ellipse(x + hash(i, seed) * w, y + hash(i, seed + 1) * h, lerp(r0, r1, hash(i, seed + 2) ** 2), lerp(r0, r1, hash(i, seed + 5) ** 2), hash(i, seed + 6) * 3, 0, TAU); c.fill(); } c.globalAlpha = 1; };
  const grad = (c, [x, y, w, h], st) => { const g = c.createLinearGradient(0, y, 0, y + h); st.forEach(([o, s]) => g.addColorStop(o, s)); c.fillStyle = g; c.fillRect(x, y, w, h); }, clip = (c, r, f) => { c.save(); c.beginPath(); c.rect(...r); c.clip(); f(); c.restore(); };
  const drawFood = c => {
    clip(c, R.cut, () => { grad(c, R.cut, [[0, '#a8642a'], [.06, '#cf9244'], [.14, '#f0cb74'], [.5, '#f6d88a'], [.88, '#efc870'], [.96, '#cf9244'], [1, '#b87a38']]); speck(c, 0, 14, 512, 226, 700, 11, ['#d9a850', '#e2b45c', '#cf9a45'], 1, 5, .7); speck(c, 0, 14, 512, 226, 500, 21, ['#fff0b8', '#fbe5a0'], 1, 4, .8); speck(c, 0, 20, 512, 214, 90, 31, ['#b67f34', '#c48d3e'], 1.5, 5, .7); });
    clip(c, R.crust, () => { grad(c, R.crust, [[0, '#a8622a'], [.3, '#c98a42'], [.8, '#d59a4e'], [1, '#a8662e']]); speck(c, 512, 256, 512, 256, 600, 41, ['#b67434', '#e0ac60', '#9c5a24'], 1, 6, .5); });
    clip(c, R.sugar, () => { c.fillStyle = '#cf9048'; c.fillRect(...R.sugar); speck(c, 0, 256, 256, 256, 300, 51, ['#b87434', '#dda055'], 2, 8, .6); speck(c, 0, 256, 256, 256, 1500, 61, ['#fffaf0', '#ffffff', '#fdf3e2'], 1, 4.5, .85); });
    clip(c, [256, 256, 256, 256], () => { const [x, y, w, h] = R.bake; c.fillStyle = '#d29a56'; c.fillRect(x, y, w, h); c.save(); c.translate(x + w / 2, y + h / 2); c.scale(w / 256, 1); const g = c.createRadialGradient(0, 0, 10, 0, 0, 128); g.addColorStop(0, '#c08142'); g.addColorStop(.6, '#cb9048'); g.addColorStop(1, '#dcae6c'); c.fillStyle = g; c.fillRect(-128, -128, 256, 256); c.restore(); speck(c, x, y, w, h, 220, 101, ['#ad6e30', '#dca862'], 3, 10, .45); speck(c, x, y, w, h, 700, 111, ['#fffaf0'], .8, 3.4, .75); c.fillStyle = '#fff'; c.fillRect(456, 256, 56, 256); });
    clip(c, R.scone, () => { const [x, y, w, h] = R.scone; grad(c, R.scone, [[0, '#c48845'], [.12, '#cd9450'], [.2, '#d29a56'], [.27, '#e6c68e'], [.36, '#f1dfb8'], [.5, '#ead2a0'], [.6, '#f1dfb8'], [.8, '#e8cd98'], [.94, '#d2a868'], [1, '#b98a4c']]);
      speck(c, x, y + 60, w, 180, 420, 71, ['#d8a660', '#fbe9c0', '#e2b672'], 1, 6, .55); speck(c, x, y, w, 70, 260, 81, ['#ad6e30', '#d9a05c', '#e2b47a'], 2, 9, .45); speck(c, x, y, w, 90, 520, 91, ['#fffaf0'], .8, 3.2, .8);
      c.strokeStyle = '#b98544'; c.lineCap = 'round'; for (let i = 0; i < 46; i++) { c.globalAlpha = .35 + hash(i, 7) * .4; c.lineWidth = 1 + hash(i, 8) * 3; const a = x + hash(i, 9) * w, b = y + 100 + hash(i, 10) * 110; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + 14, b + hash(i, 12) * 12 - 6, a + 18 + hash(i, 13) * 26, b + hash(i, 14) * 10 - 5); c.stroke(); } c.globalAlpha = 1; });
  };
  const drawChina = c => {
    c.fillStyle = '#fbfaf5'; c.fillRect(0, 0, 1024, 512); const O = 256, ringAt = (r, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.arc(O, O, r, 0, TAU); c.stroke(); };
    ringAt(226, 32, '#9fd0cd'); ringAt(208, 3, '#c79a3c'); ringAt(248, 21, '#c99a38');
    // paper doily in the well
    c.fillStyle = '#e9ece8'; c.beginPath(); c.arc(O, O, 186, 0, TAU); c.fill(); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(O + Math.cos(a) * 178, O + Math.sin(a) * 178, 15, 0, TAU); c.fill(); c.fillStyle = '#c3cfcc'; c.beginPath(); c.arc(O + Math.cos(a) * 179, O + Math.sin(a) * 179, 5, 0, TAU); c.fill(); }
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(O, O, 168, 0, TAU); c.fill(); c.fillStyle = '#c9d4d1'; for (const [r, n, s] of [[156, 48, 4], [142, 32, 5.5], [126, 40, 3.5]]) for (let i = 0; i < n; i++) { const a = i / n * TAU; c.beginPath(); c.arc(O + Math.cos(a) * r, O + Math.sin(a) * r, s, 0, TAU); c.fill(); }
    const rose = (x, y, s) => { for (const d of [-1, 1]) { c.fillStyle = '#4f8152'; c.beginPath(); c.ellipse(x + d * s * 1.35, y + s * .3, s * .85, s * .4, d * .5, 0, TAU); c.fill(); } c.fillStyle = '#d9607c'; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); c.fillStyle = '#f0a0b2'; c.beginPath(); c.arc(x - s * .2, y - s * .2, s * .62, 0, TAU); c.fill(); c.strokeStyle = '#b83f5e'; c.lineWidth = s * .16; c.beginPath(); c.arc(x, y, s * .35, 0, 4.4); c.stroke(); };
    for (let i = 0; i < 16; i++) { c.save(); c.translate(O, O); c.rotate(i / 16 * TAU); rose(0, -226, 11); c.restore(); }
    // pots
    clip(c, C.pot, () => { const [x, y, w, h] = C.pot; c.fillStyle = '#c99a38'; c.fillRect(x, y, w, 12); c.fillStyle = '#9fd0cd'; c.fillRect(x, y + 12, w, 20); c.fillStyle = '#c99a38'; c.fillRect(x, y + 32, w, 3); c.fillRect(x, y + h - 10, w, 5); for (let i = 0; i < 7; i++) rose(x + (i + .5) / 7 * w, y + 72, 13); });
    clip(c, C.jam, () => { c.fillStyle = '#a50d18'; c.fillRect(...C.jam); speck(c, ...C.jam, 90, 121, ['#7d0510', '#c81a22', '#8f0812'], 5, 22, .6); speck(c, ...C.jam, 70, 131, ['#e8a24a'], 1.2, 2.4, .8); });
    // strawberry skin
    clip(c, C.berry, () => { grad(c, C.berry, [[0, '#f3b9a0'], [.14, '#e2402f'], [.35, '#cf1a1f'], [1, '#b80f1c']]); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = 512 + (j + (i % 2) * .5 + .25) / 9 * 250, y = 34 + i * 24; c.fillStyle = '#8e0a14'; c.beginPath(); c.ellipse(x, y, 5, 8, 0, 0, TAU); c.fill(); c.fillStyle = '#f2ca62'; c.beginPath(); c.ellipse(x, y + 1, 2.8, 5, 0, 0, TAU); c.fill(); } });
  };
  const dc = k.decal(clean(k.merge(china)), 1024, 512, drawChina, { key: 'cream-tea-china', rough: .16 }), df = k.decal(clean(k.merge(food)), 1024, 512, drawFood, { key: 'cream-tea-food', rough: .82 }); for (const d of [dc, df]) { d.mat.userData.noShadow = false; d.mat.polygonOffset = false; } // these are solid things, not stickers
  df.mat.vertexColors = true;
  for (const [d, w] of [[dc, .16], [df, .26]]) { d.mat.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .6) * ${w} * uNight;`); }; d.mat.customProgramCacheKey = () => 'cream-tea' + w; }
  return { parts: { leaf }, extra: [{ geo: clean(k.merge(gold)), mat: lit(k, 'gold', .18) }, dc, df] };
}
