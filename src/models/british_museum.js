// The British Museum: Robert Smirke's Greek Revival quadrangle (1823-47), Sydney Smirke's round Reading Room (1857),
// J. J. Burnet's north front (1914) and the glass Great Court roof (2000). Built in its own frame: x along the south front,
// +z out towards Great Russell Street, 0 on the centre line; one still joint turns it 34.9 degrees onto the map.
const A = .60928, CA = Math.cos(A), SA = Math.sin(A), OX = .2;
const toMap = ([x, z]) => [+((x + OX) * CA + z * SA).toFixed(2), +(-(x + OX) * SA + z * CA).toFixed(2)];
const strip2 = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(toMap);
const ids = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const GATE = 126.6;                                                           // line of the forecourt railings

export const meta = {
  id: 'british_museum', name: 'The British Museum',
  about: 'Its south front has 44 Ionic columns, and the Great Court roof behind them is made of 3,312 panes, no two alike.',
  kind: 'landmark',
  at: [51.5194, -0.1269],
  replaces: [27335, 27336, ...ids(33507, 33511), ...ids(33513, 33566), ...ids(33568, 33832)],
  solid: [strip2(3.3, GATE - .5, 72.6, GATE + .5), strip2(-72.6, GATE - .5, -3.3, GATE + .5), strip2(72, 119, 72.8, GATE), strip2(-72.8, 119, -72, GATE)],
};

// warm floodlights on the south front after dark: columns, the wall behind them, the pediment and its sculpture
const own = {};
function flood(k, slot) {
  if (own[slot]) return own[slot]; const base = k.materials()[slot], m = own[slot] = base.clone(), was = base.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { was?.call(base, s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { vec3 N = normalize(kN); float y = kP.y, e = y < 2.05 ? .04 : y < 16.25 ? .07 + .4 * exp(-(y - 2.) * .17) : y < 19.4 ? .1 : .24; e *= clamp(.85 + .3 * N.z - .35 * N.y, .3, 1.2);
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .55) * e * uNight; }`); };
  m.customProgramCacheKey = () => 'british-museum-' + slot; m.name = 'british-museum-' + slot; return m;
}

export function build(k, detail) {
  const { THREE, paint, box, cyl, lathe, rod, plate, wallWith, archPts, prism, put, copy, merge, shade, skin, body, hash, card, around, roof } = k;
  const far = detail > 0, PI = Math.PI, extra = [];
  const P = { stone: [], plain: [], roof: [], window: [], glass: [], paint: [], gold: [], glow: [], clear: [], cloth: [] };
  const S0 = 0xc9c4b6, S1 = 0xd5d0c3, S2 = 0xbdb7a8, S3 = 0xa8a293, DIM = 0x8d887b, LEAD = 0x838a8e, WHITE = 0xdcdad2, IRON = 0x15171a, BRONZE = 0x4b3a29;
  const add = (slot, g, at, ry = 0) => { const a = [g].flat(4).filter(Boolean); if (at || ry) put(a, { at: at || [0, 0, 0], rot: [0, ry, 0] }); P[slot].push(...a); };
  const place = (o, at, ry) => { for (const s in o) add(s, o[s], at, ry); };
  const sides = f => { for (const s of [-1, 1]) f(s); };

  /** keep only the triangles for which f(centre, normal) is true */
  const keep = (g, f) => { if (g.index) g = g.toNonIndexed(); const p = g.attributes.position.array, n = g.attributes.normal.array, K = []; for (let i = 0; i < p.length; i += 9) if (f([(p[i] + p[i + 3] + p[i + 6]) / 3, (p[i + 1] + p[i + 4] + p[i + 7]) / 3, (p[i + 2] + p[i + 5] + p[i + 8]) / 3], [n[i], n[i + 1], n[i + 2]])) K.push(i / 9); const o = new THREE.BufferGeometry(); for (const m of ['position', 'normal', 'uv', 'color']) { const a = g.attributes[m]; if (!a) continue; const s = a.itemSize * 3, v = new Float32Array(K.length * s); K.forEach((i, j) => v.set(a.array.subarray(i * s, i * s + s), j * s)); o.setAttribute(m, new THREE.BufferAttribute(v, a.itemSize)); } return o; };
  const noBack = g => keep(g, (c, n) => n[2] > -.9), noEnds = g => keep(g, (c, n) => Math.abs(n[1]) < .9);
  // boxes with hidden faces left off, stamped from a template because there are thousands: f = no back, u = no top or bottom
  const TPL = { f: noBack(box(1, 1, 1, 0)), u: noEnds(box(1, 1, 1, 0)), fu: noEnds(noBack(box(1, 1, 1, 0))) }, tint = new THREE.Color();
  const stamp = (q, w, h, d, hex, x = 0, y = 0, z = 0) => { const g = new THREE.BufferGeometry(), T0 = TPL[q].attributes, p = T0.position.array.slice(), c = new Float32Array(p.length); tint.set(hex); for (let i = 0; i < p.length; i += 3) { p[i] = p[i] * w + x; p[i + 1] = p[i + 1] * h + y; p[i + 2] = p[i + 2] * d + z; tint.toArray(c, i); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(T0.normal.array.slice(), 3)); g.setAttribute('uv', new THREE.BufferAttribute(T0.uv.array.slice(), 2)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  const fbox = (...a) => stamp('f', ...a);
  /** offset a closed polygon outwards by d, mitred */
  const grow = (R, d) => { const n = R.length; let a = 0; R.forEach((p, i) => { const q = R[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; }); const s = a > 0 ? 1 : -1; const N = R.map((p, i) => { const q = R[(i + 1) % n], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z) || 1; return [s * z / l, -s * x / l]; }); return R.map((p, i) => { const u = N[(i + n - 1) % n], v = N[i], q = 1 + u[0] * v[0] + u[1] * v[1]; return [p[0] + (u[0] + v[0]) / Math.max(q, .4) * d, p[1] + (u[1] + v[1]) / Math.max(q, .4) * d]; }); };
  const both = H => [...H, ...H.slice().reverse().map(([x, z]) => [-x, z])];         // right half of an outline, mirrored to the left
  const dirt = (g, y0 = 0, h = 2.5) => shade(g, (x, y, z, c) => c.multiplyScalar(y < y0 + .1 ? .74 : 1));

  // ---------- heights
  const Y0 = 2, YC = 16.2, YF = 17.3, YD = 18.2, YE = 19.4;                            // stylobate, column top, frieze, dentils, cornice top

  // ---------- the Ionic order, after the temple of Athena at Priene
  const volute = (r, R) => { const a = [], n = 16, T = 2 * PI * 1.75; const pt = (i, w) => { const t = i / n, q = R * (1 - t * .78) - w, b = PI / 2 - t * T; return [Math.cos(b) * q, Math.sin(b) * q, 0]; }; const V = []; for (let i = 0; i < n; i++) { const w = R * .16 * (1 - i / n * .5), w2 = R * .16 * (1 - (i + 1) / n * .5), p = pt(i, 0), q = pt(i + 1, 0), u = pt(i, w), v = pt(i + 1, w2); V.push(...p, ...u, ...q, ...q, ...u, ...v); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.computeVertexNormals(); a.push(paint(g, S1), paint(new THREE.CircleGeometry(R * .2, 6), S1, 0, 0, .02)); return a; };
  const capital = r => {                                                              // top at y=0
    const R = r * .5, vx = r * 1.02, vy = -r * .62, d = r * 1.02;
    if (far) return [box(r * 3, r * .8, r * 2, S1, 0, -r * .5)];
    const g = [lathe([[r * .85, -r * 1.35], [r * .92, -r * 1.3], [r * .86, -r * 1.22], [r * 1.12, -r * .85]], S2, 12), box(r * 2.05, r * .5, d * 2 - .06, DIM, 0, -r * .5), noEnds(box(r * 2.1, r * .12, d * 2 + .04, S1, 0, -r * .3)), box(r * 2.5, r * .2, r * 2.3, S1, 0, -r * .1)];
    for (const s of [-1, 1]) {
      const b = lathe([[R, -d], [R * .93, -d * .7], [R * .66, 0], [R * .93, d * .7], [R, d]], S0, 9); g.push(put(b, { at: [s * vx, vy, 0], rot: [PI / 2, 0, 0] }));
      for (const e of [0, 1]) { const f = [paint(new THREE.CircleGeometry(R * .97, 10), 0x9b9588)], v = volute(r, R); if (s > 0) put(v, { rot: [0, 0, 0] }); else { put(v, { scale: [-1, 1, 1] }); } const all = [...put(f, { at: [0, 0, 0] }), ...put(v, { at: [0, 0, .045] })]; g.push(...(e ? put(all, { at: [s * vx, vy, -d], rot: [0, PI, 0], }) : put(all, { at: [s * vx, vy, d] }))); }
    }
    return g;
  };
  const shaft = (r, h, n = 20) => {
    if (far) return noEnds(cyl(r * .85, r, h, S0, 7, 0, h / 2)); const m = n * 3, rows = [];
    for (const [t, w] of [[0, 1], [.38, .975], [1, .85]]) { const o = []; for (let j = 0; j < m; j++) { const a = -j / m * PI * 2, d = r * w * (j % 3 === 1 ? .88 : 1); o.push([Math.cos(a) * d, t * h, Math.sin(a) * d]); } rows.push(o); }
    const g = skin(rows, S0, { closeU: true, smooth: false }); const c = g.attributes.color.array, q = g.attributes.position.array; for (let i = 0; i < q.length; i += 3) if (Math.hypot(q[i], q[i + 2]) < r * .885 * (1 - .15 * q[i + 1] / h) + .002) for (let e = 0; e < 3; e++) c[i + e] *= .72; return g;
  };
  const column = (r, h) => { const ch = r * 1.32; return merge([...(far ? [box(r * 2.6, r * .7, r * 2.6, S2, 0, r * .35)] : [box(r * 2.75, r * .32, r * 2.75, S2, 0, r * .16), lathe([[r * 1.34, r * .32], [r * 1.38, r * .46], [r * 1.24, r * .6], [r * 1.12, r * .72], [r * 1.24, r * .84], [r * 1.0, r * 1.02]], S1, 12)]), put(shaft(r, h - r - ch), { at: [0, r, 0] }), ...put(capital(r), { at: [0, h, 0] })]); };
  const COL = column(.76, YC - Y0), cols = [];
  for (const i of [.5, 1.5, 2.5, 3.5]) sides(s => { cols.push([s * i * 4.857, 74.5, 0], [s * i * 4.857, 69.65, 0]); });
  sides(s => { cols.push([s * 21.8, 69.65, 0], [s * 26.65, 69.65, 0], [s * 31.5, 69.65, 0]); for (const z of [74.5, 79.4, 84.3, 89.1]) cols.push([s * 31.5, z, 1]); for (const x of [31.5, 36.35, 41.2, 46.05, 50.9, 55.75]) cols.push([s * x, 94, 0]); cols.push([s * 55.75, 89.2, 1]); });
  cols.forEach(([x, z, q], i) => { const g = COL.clone(), t = .955 + hash(i, 3) * .07; const c = g.attributes.color.array; for (let j = 0; j < c.length; j++) c[j] *= t; add('plain', g, [x, Y0, z], q ? PI / 2 : 0); });

  // ---------- windows and walls: a panel laid on the body, with real openings. Faces +z, body face at z=0
  const T = .42;
  const win = (o, q) => {                                                            // q {x,y,w,h,rise,head,cols,rows,glaze}
    const { x, y, w, h } = q, rise = q.rise || 'flat'; o.window.push(shade(card(w, h, x, y + h / 2, .03), (a, b, c, e) => e.set(0x2a343b)));
    const nx = q.cols ?? 3, ny = q.rows ?? 5, bar = q.bar ?? WHITE; if (far) { o.paint.push(fbox(.12, h, .06, bar, x, y + h / 2, .06)); return; }
    for (let i = 0; i <= nx; i++) o.paint.push(stamp('fu', ...[i % nx ? .06 : .16, h, .08, bar, x + (i / nx - .5) * (w - .1), y + h / 2, .08])); for (let i = 0; i <= ny; i++) o.paint.push(fbox(w, i % ny ? .06 : .14, .07, bar, x, y + .06 + i / ny * (h - .12), .08));
    if (rise === 'flat') { const f = q.f ?? .26; o.plain.push(fbox(f, h + f, .12, S1, x - w / 2 - f / 2, y + h / 2 + f / 2, T + .05), fbox(f, h + f, .12, S1, x + w / 2 + f / 2, y + h / 2 + f / 2, T + .05), fbox(w, f, .12, S1, x, y + h + f / 2, T + .05)); if (q.head) o.plain.push(fbox(w + f * 2.4, .3, .1, S0, x, y + h + f + .15, T + .04), fbox(w + f * 4.2, .22, .5, S1, x, y + h + f + .41, T + .22)); }
    if (q.sill !== 0) o.plain.push(fbox(w + .7, .2, .34, S1, x, y - .1, T + .1));
  };
  const wall = (w, h, wins = [], { hex = S0, y0 = 0, doors = [] } = {}) => {            // base centre at 0,y0
    const o = { stone: [], plain: [], window: [], paint: [] }, open = [...wins, ...doors].map(q => ({ x: q.x, y: q.y - y0, w: q.w, h: q.h, rise: q.rise || 'flat' }));
    o.stone.push(put(noBack(wallWith(w, h, T, hex, open)), { at: [0, y0, T / 2] })); for (const q of wins) win(o, q); return o;
  };
  const band = (o, w, y, h, d, hex = S1) => o.plain.push(fbox(w, h, d + T, hex, 0, y + h / 2, (d + T) / 2));

  // ---------- bodies, from the map's own outlines
  const RG = 20.3;
  const WEST = [[-80.3, -73.7], [-14.1, -73.9], [-14.1, -88.4], [13.7, -88.4], [13.7, -74.1], [53.1, -74], [53.1, -62.8], [55.2, -62.8], [55.2, -52.4], [51.7, -52.4], [51.7, -19.3], [53.7, -19.3], [53.7, 4.1], [51.6, 4.1], [51.6, 44], [36.8, 44], [36.8, -53.3], [-36.8, -53.3], [-36.8, 44], [-50.9, 44], [-50.4, 3.6], [-50.3, -53], [-56.5, -53], [-56.5, -60.2], [-80.2, -60.2]];
  const FRONT = [[-81, 42.4], [-55.5, 42.4], [-55.5, 44], [56.7, 43.9], [56.7, 63.7], [50.4, 63.7], [50.4, 89.2], [36.6, 89.2], [36.6, 64.1], [-36.6, 64.1], [-36.6, 89.2], [-50.6, 89.2], [-51.1, 77.7], [-93.6, 77.6], [-93.6, 63.7], [-81, 57.7]];
  const EAST = [[56.7, 43], [72.7, 43], [72.7, 37.4], [95, 37.5], [95.1, 43.3], [95.7, 43.3], [95.8, 69.8], [94.9, 69.8], [95.2, 76], [89.4, 75.9], [89.4, 76.8], [50.4, 76.8], [50.4, 63.7], [56.7, 63.7]];
  const bodyOf = (R, h, o = {}) => { add('stone', dirt(prism(R, 0, h, o.hex ?? S2, o.holes)));
    add('plain', [prism(grow(R, .45), h - 1.3, h - .95, S1, [grow(R, -.3)]), prism(grow(R, .06), h, h + (o.par ?? .8), S0, [grow(R, -.5)])]); add('roof', prism(grow(R, -.4), h - .2, h + .12, o.top ?? LEAD, o.holes)); };
  bodyOf(WEST, 20); bodyOf(FRONT, RG, { par: .6 }); bodyOf(EAST, 20, { holes: [[[57, 56], [81, 56], [81, 63.4], [57, 63.4]]] });
  const simple = (R, h, hex = S2) => { add('stone', prism(R, 0, h, hex)); add('roof', prism(grow(R, -.35), h - .2, h + .06, LEAD)); if (!far) add('plain', prism(grow(R, .3), h - .8, h - .45, S1, [grow(R, -.2)])); };
  simple([[-80, -60.2], [-56.4, -60.2], [-56.4, -53], [-50.3, -53], [-50.4, 3.6], [-50.9, 43.5], [-80.9, 42.4], [-81.7, 17], [-86.5, 17], [-86.4, -31.1], [-81.7, -31.2]], 15);
  simple([[-102, -31.1], [-93.8, -38.1], [-86.4, -31.1], [-86.6, 16.9], [-93.8, 24.1], [-101.6, 17]], 19); simple([[-106.7, -46.2], [-81.7, -46.2], [-81.7, -31.1], [-106.5, -31.1]], 20); simple([[-106.6, 17], [-81.7, 17], [-81.7, 32.5], [-106.4, 32.3]], 20);
  simple([[-98, 42.9], [-80.9, 42.9], [-80.9, 57.7], [-93.6, 63.7], [-93.6, 77.6], [-51.1, 77.7], [-51.1, 84.9], [-86.5, 84.4], [-86.4, 82], [-98, 81.6]], 12); simple([[-101, 32.4], [-82.5, 32.5], [-82.5, 39.4], [-100.8, 39.2]], 10); simple([[-69.8, -.9], [-57, -.9], [-57, 12], [-69.8, 12]], 19);
  simple([[17.1, -95.9], [49.4, -95.8], [49.7, -82], [17.1, -82.3]], 10); simple([[51.6, 81.7], [62.7, 82], [62.8, 78.2], [73.5, 78], [73.5, 84], [72.6, 84], [72.6, 85.3], [51.4, 85.2]], 10); simple([[53.3, -74], [56.8, -74], [56.6, 43], [51.6, 43], [53.7, 4], [53.7, -19], [51.7, -19], [51.7, -52.4], [55.2, -52.4], [55.2, -62.8], [53.1, -62.9]], 10);
  // gallery roof lights
  const sky = (x, z, w, d, y) => { const along = w >= d; add('plain', box(w + .5, .9, d + .5, S1, x, y + .45, z)); const g = along ? roof(w, d, Math.min(w, d) * .24, 0x8fa3a8) : put(roof(d, w, Math.min(w, d) * .24, 0x8fa3a8), { rot: [0, PI / 2, 0] }); add('glass', put(keep(g, (c, n) => n[1] > -.9), { at: [x, y + .9, z] })); if (far) return; const L = Math.max(w, d), W = Math.min(w, d), n = Math.round(L / 3), H = W * .24, sl = Math.hypot(W / 2, H), a = Math.atan2(H, W / 2); for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const b = keep(box(.12, .08, sl, WHITE), (c, m) => m[1] > .5 || Math.abs(m[0]) > .5); put(b, { rot: [s * a, 0, 0] }); put(b, { at: [(i / n - .5) * (L - .1), H / 2 + .05, s * W / 4] }); add('paint', put(b, { at: [x, y + .9, z], rot: [0, along ? 0 : PI / 2, 0] })); } };
  sides(s => { sky(s * 33, 54, 22, 7, 20.4); sky(s * 43.6, 77, 6.5, 18, 20.4); sky(s * 44, 22, 6.5, 34, 20.1); sky(s * 44, -26, 6.5, 40, 20.1); sky(s * 26, -64, 20, 7, 20.1); }); sky(-68, -26, 14, 40, 15); sky(-70, 27, 14, 20, 15); sky(75, 49.5, 22, 5, 20.1); sky(75, 70, 24, 5, 20.1);

  // ---------- podium, steps, colonnade
  const POD = both([[16, 75.6], [16, 79.6], [18.4, 79.6], [18.4, 70.95], [30.2, 70.95], [30.2, 95.3], [57, 95.3], [57, 88], [50.4, 88], [50.4, 64]]);
  add('stone', dirt(prism(POD, 0, Y0 - .1, S0))); add('plain', [prism(grow(POD, .14), 0, .45, S3), prism(grow(POD, .12), Y0 - .32, Y0, S1)]);
  const ST = 12; for (let i = 0; i < ST - 1; i++) { const h = Y0 * (i + 1) / ST, d = 75.5 + (ST - 1 - i) * .36; add('plain', keep(box(32, Y0 / ST + .004, d - 75.4, i % 2 ? S1 : 0xcdc8bb, 0, h - Y0 / ST / 2, (d + 75.4) / 2), (c, n) => n[1] > .5 || n[2] > .5)); }
  const ARC = both([[17.72, 75.22], [17.72, 70.37], [30.78, 70.37], [30.78, 94.72], [56.47, 94.72], [56.47, 85.2], [50.3, 85.2], [50.3, 62]]);
  // entablature: two fasciae, plain frieze, dentils, corona and gutter
  add('stone', shade(prism(ARC, YC, YC + .5, S2), (x, y, z, c) => c.multiplyScalar(y < YC + .1 ? .86 : 1)));
  add('plain', [prism(grow(ARC, .07), YC + .5, YF - .16, S0), prism(grow(ARC, .22), YF - .16, YF, S1), prism(grow(ARC, .03), YF, YD, S0), prism(grow(ARC, .16), YD, YD + .12, S1), prism(grow(ARC, .2), YD + .12, YD + .46, S3), prism(grow(ARC, 1.0), YD + .46, YE - .3, S1), prism(grow(ARC, 1.16), YE - .3, YE, S2)]); add('roof', prism(grow(ARC, .9), YE - .1, YE + .05, LEAD));
  if (!far) { const E = grow(ARC, .2), n = E.length; for (let i = 0; i < n; i++) { const p = E[i], q = E[(i + 1) % n]; if (Math.max(p[1], q[1]) < 66 || (Math.abs(p[0]) < 52 && Math.abs(q[0]) < 52 && Math.abs(p[0]) > 49)) continue; const L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.round(L / .56), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, a = Math.atan2(-uz, ux); for (let j = 0; j < m; j++) { const t = (j + .5) / m * L, side = a + (E === 0 ? PI : 0); add('plain', put(keep(box(.33, .3, .46, S1), (c, e) => Math.abs(e[1]) < .5 && Math.abs(e[0]) < 2 || e[1] < -.5), { at: [p[0] + ux * t, YD + .3, p[1] + uz * t], rot: [0, side, 0] })); } } }
  // ceiling beams, one behind each column
  if (!far) { for (let i = -5.5; i < 6; i++) { const x = i * 4.857; add('plain', fbox(.9, .7, 5, S2, x, YC - .1, 67)); } for (const i of [-3.5, -2.5, -1.5, -.5, .5, 1.5, 2.5, 3.5]) add('plain', box(.9, .5, 4, S2, i * 4.857, YC + .02, 72.1)); sides(s => { for (const z of [74.5, 79.4, 84.3, 89.1]) add('plain', box(5, .5, .9, S2, s * 34.2, YC + .02, z)); }); }

  // walls behind the colonnade: tall windows below, plain ashlar above, for the galleries upstairs are lit from the roof
  const tall = x => ({ x, y: 3.7, w: 2.1, h: 5, head: 1, cols: 3, rows: 6 }), inner = (w, xs, doors = []) => { const o = wall(w, YC - Y0 + .1, xs.map(tall), { y0: Y0, doors, hex: S0 }); band(o, w, Y0, .8, .12, S2); band(o, w, 11.6, .35, .1); band(o, w, 11.95, .12, .2); return o; };
  const mainWall = inner(73, [-29.1, -24.3, -19.4, -14.57, -9.71, -4.86, 4.86, 9.71, 14.57, 19.4, 24.3, 29.1], [{ x: 0, y: Y0, w: 3.5, h: 7.6 }]); mainWall.plain = mainWall.plain.flatMap(g => { g.computeBoundingBox(); const b = g.boundingBox; return b.max.x - b.min.x > 70 && b.min.y < 3 ? [put(g.clone(), { scale: [.474, 1, 1], at: [-19.2, 0, 0] }), put(g.clone(), { scale: [.474, 1, 1], at: [19.2, 0, 0] })] : [g]; });
  place(mainWall, [0, 0, 64.1]); sides(s => { place(inner(25.1, [-7.6, -2.7, 2.2, 7.1].map(v => -s * v)), [s * 36.6, 0, 76.7], -s * PI / 2); place(inner(13.9, [-4.75, 0, 4.75]), [s * 43.5, 0, 89.2]); });
  { const z = 64.1 + T, D = BRONZE; add('window', shade(card(3.5, 7.6, 0, Y0 + 3.8, 64.16), (a, b, c, e) => e.set(0x1b1712))); sides(s => { add('plain', [fbox(.55, 8.2, .3, S1, s * 2.02, Y0 + 4.1, z + .12), fbox(.4, 1.1, .5, S2, s * 2.55, Y0 + 7.8, z + .25)]); for (const [y, h] of [[1.2, 1.8], [3.3, 1.7], [5.2, 1.5]]) add('paint', [fbox(1.25, h, .09, D, s * .86, Y0 + y, 64.24), fbox(.9, h - .4, .13, 0x5d4934, s * .86, Y0 + y, 64.26)]); add('paint', fbox(.2, 6.2, .14, 0x3b2d20, s * 1.62, Y0 + 3.1, 64.25)); });
    add('paint', [fbox(3.5, .25, .2, 0x3b2d20, 0, Y0 + 6.2, 64.25), fbox(.1, 6.2, .16, 0x3b2d20, 0, Y0 + 3.1, 64.26)]); add('plain', [fbox(5, .6, .28, S1, 0, Y0 + 7.9, z + .12), fbox(4.6, .5, .16, S0, 0, Y0 + 8.45, z + .08), fbox(6, .3, .8, S1, 0, Y0 + 8.85, z + .35), fbox(6.4, .16, .95, S2, 0, Y0 + 9.08, z + .42)]); }

  // ---------- pediment and its sculpture, Richard Westmacott's Progress of Civilisation (1851)
  const HW = 18.88, SL = .262, AP = HW * SL;
  add('plain', plate([[-HW + 1, YE], [HW - 1, YE], [0, YE + AP - .3]], .4, 0x8f979b)); P.plain.at(-1).translate(0, 0, 74.55);
  const rake = (d, t0, t1, zf, zb, hex) => { const w = HW + d, g = plate([[-w, YE + t0 - d * SL], [0, YE + AP + t0], [w, YE + t0 - d * SL], [w, YE + t1 - d * SL], [0, YE + AP + t1], [-w, YE + t1 - d * SL]], zf - zb, hex); g.translate(0, 0, (zf + zb) / 2); return g; };
  add('plain', [rake(0, -.12, .42, 76.18, 72, S1), rake(.16, .42, .74, 76.38, 72, S2), rake(-1.2, -.62, -.1, 75.3, 74.3, S0)]);
  add('roof', put(plate([[-HW, YE], [HW, YE], [HW, YE + .3], [0, YE + AP + .5], [-HW, YE + .3]], 18, LEAD), { at: [0, 0, 65] }));
  if (!far) { const n = 30, a = Math.atan(SL); sides(s => { for (let i = 1; i < n; i++) { const x = s * i / n * (HW - 1.3); add('plain', put(box(.33, .28, .34, S1), { at: [x, YE + (HW - Math.abs(x)) * SL - .24, 75.44], rot: [0, 0, -s * a] })); } }); }
  const fold = (g, q = 26) => shade(g, (x, y, z, c) => c.multiplyScalar(.8 + .24 * (.5 + .5 * Math.sin(x * q + y * 5 + z * 9))));
  const headOf = (x, y, r) => [paint(new THREE.IcosahedronGeometry(r, 1), S1, x, y, .02), paint(new THREE.IcosahedronGeometry(r * .72, 0), S2, x, y + r * .45, -r * .5)];
  const SKIRT = [[0, 0, 0, .185, .15], [0, .06, 0, .17, .145], [0, .25, .01, .145, .125], [0, .42, .02, .145, .12], [0, .54, .01, .125, .105], [0, .62, 0, .118, .09], [0, .72, 0, .135, .095], [0, .795, 0, .14, .08], [0, .83, 0, .09, .06], [0, .87, 0, .042, .042]];
  const POSE = {                                                                      // p [x, y, z, rx, ry], h head, a arms, f folds, c cloak; in body heights, facing +x when the pose has a side
    stand: { p: SKIRT, h: [0, .935], a: [[-.13, .78, -.21, .6, -.13, .47], [.13, .78, .24, .66, .27, .86]], f: [[-.1, .13, -.07, .11], [-.035, .16, -.03, .12], [.04, .16, .02, .12], [.11, .13, .07, .1]], c: [-.13, .5, .12, .78] },
    lean: { p: SKIRT.map(v => [v[0] + .05 * Math.sin(v[1] * 5 - 1), ...v.slice(1)]), h: [-.035, .935], a: [[-.16, .78, -.24, .6, -.1, .52], [.1, .78, .22, .62, .32, .67]], f: [[-.14, .13, -.03, .11], [-.08, .16, .01, .12], [-.01, .16, .05, .12], [.06, .13, .1, .1]], c: [.15, .48, -.14, .78] },
    sit: { p: [[.32, 0, .05, .15, .13], [.32, .06, .05, .13, .13], [.33, .22, .05, .105, .13], [.3, .34, .05, .11, .13], [.12, .37, .02, .13, .14], [-.03, .4, 0, .15, .13], [-.05, .52, 0, .12, .1], [-.04, .63, 0, .135, .095], [-.03, .7, 0, .14, .08], [-.02, .74, 0, .08, .06], [-.02, .775, 0, .042, .042]], h: [-.01, .84], a: [[-.14, .68, -.2, .5, -.02, .43], [.08, .68, .2, .54, .36, .47]], f: [[.24, .15, .27, .13], [.32, .18, .33, .14], [.41, .14, .39, .12]], c: [.08, .42, -.14, .7], seat: 1 },
    recline: { p: [[1.0, .06, 0, .06, .08], [.75, .11, .02, .09, .11], [.52, .23, .03, .11, .12], [.3, .17, .03, .13, .13], [.08, .15, .02, .15, .14], [-.04, .26, 0, .13, .11], [-.1, .38, 0, .14, .1], [-.13, .45, 0, .14, .08], [-.135, .5, 0, .07, .055], [-.14, .53, 0, .042, .042]], h: [-.14, .6], a: [[-.24, .43, -.34, .24, -.28, .05], [-.02, .44, .14, .36, .3, .3]], f: [], c: [.1, .2, -.22, .45] },
  };
  const figure = (x, H, pose, s = 1) => { const q = POSE[pose], z = .06; const g = [fold(body(q.p.map(v => ({ at: [v[0] * H, v[1] * H, v[2] * H], r: [v[3] * H, v[4] * H] })), S1, 9)), ...headOf(q.h[0] * H, q.h[1] * H, .07 * H)]; for (const a of q.a) g.push(rod([a[0] * H, a[1] * H, z], [a[2] * H, a[3] * H, z + .1], .045 * H, S1, .038 * H, 5), rod([a[2] * H, a[3] * H, z + .1], [a[4] * H, a[5] * H, z + .22], .037 * H, S1, .03 * H, 5));
    const top = pose === 'sit' ? .33 : .5; for (const f of q.f) g.push(noEnds(rod([f[0] * H, 0, f[1] * H], [f[2] * H, top * H, f[3] * H], .024 * H, 0xddd8cc, .014 * H, 4))); const c = q.c; g.push(rod([c[0] * H, c[1] * H, .085 * H], [c[2] * H, c[3] * H, .06 * H], .04 * H, 0xddd8cc, .035 * H, 5)); if (q.seat) g.push(box(.34 * H, .3 * H, .3 * H, S3, -.06 * H, .15 * H, 0));
    return put(g, { at: [x, YE + .02, 75.45], scale: [s, 1, 1] }); };
  if (!far) {
    const cast = [[0, 3.95, 'stand', 1], [-1.65, 3.45, 'lean', -1], [1.75, 3.45, 'lean', 1], [-3.3, 3.15, 'stand', -1], [3.35, 3.1, 'stand', 1], [-4.85, 2.75, 'lean', 1], [4.9, 2.75, 'lean', -1], [-6.9, 2.75, 'sit', 1], [6.95, 2.75, 'sit', -1], [-8.6, 2.3, 'sit', 1], [8.7, 2.3, 'sit', -1], [-10.4, 1.95, 'sit', -1], [10.5, 1.95, 'sit', 1], [-12.1, 1.85, 'recline', -1], [12.2, 1.85, 'recline', 1]];
    for (const c of cast) add('plain', figure(...c)); for (const s of [-1, 1]) add('plain', fold(body([[14.6, .12, .05], [14.9, .24, .2], [15.4, .24, .17], [15.9, .2, .1], [16.5, .1, .03]].map(v => ({ at: [s * v[0], YE + v[1], 75.5], r: [v[2] + .06, v[2] + .03] })), S1, 7)));
    add('gold', [k.ball(.36, 0xe0a93a, 1.0, YE + 2.95, 75.85), rod([-1.02, YE, 75.8], [-1.02, YE + 3.7, 75.8], .045, 0xe0a93a, .04, 6), ...around(2, 0, i => put(k.torus(.46, .03, 0xe0a93a), {}), 0).map(g => put(g, { at: [1.0, YE + 2.95, 75.85] }))]); add('plain', lathe([[.3, 0], [.22, .2], [.17, 1.2], [.2, 2.4], [.3, 2.55]], S0, 8, 1.0, YE, 75.8));
  } else add('plain', plate([[-13, YE], [13, YE], [0, YE + 3.6]], .7, S1).translate(0, 0, 75.1));

  // banners between the columns, as there nearly always are
  extra.push(k.decal(merge([0, 1].map(i => { const g = card(2.9, 8.4), u = g.attributes.uv; for (let j = 0; j < u.count; j++) u.setX(j, u.getX(j) / 2 + i / 2); return put(g, { at: [i ? 9.71 : -9.71, 10.7, 74.7] }); })), 768, 1112, (c, W, H) => {
    const w = W / 2; for (const i of [0, 1]) { c.save(); c.translate(i * w, 0); const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, i ? '#123f63' : '#9d3320'); gr.addColorStop(1, i ? '#0b2a45' : '#7c2415'); c.fillStyle = gr; c.fillRect(0, 0, w, H); c.fillStyle = i ? '#e3b04b' : '#17100d'; c.strokeStyle = c.fillStyle; c.beginPath();
      if (i) { c.moveTo(120, 760); c.bezierCurveTo(100, 600, 150, 520, 160, 430); c.bezierCurveTo(140, 380, 140, 330, 150, 250); c.lineTo(180, 300); c.lineTo(212, 300); c.lineTo(242, 250); c.bezierCurveTo(254, 330, 250, 380, 232, 430); c.bezierCurveTo(262, 520, 262, 640, 256, 760); c.closePath(); c.fill(); c.lineWidth = 18; c.beginPath(); c.moveTo(125, 750); c.bezierCurveTo(40, 760, 50, 640, 80, 620); c.stroke(); c.fillStyle = '#123f63'; c.fillRect(170, 344, 16, 9); c.fillRect(206, 344, 16, 9); c.fillRect(158, 446, 78, 12); }
      else { c.moveTo(140, 240); c.lineTo(244, 240); c.lineTo(236, 270); c.lineTo(222, 276); c.lineTo(222, 380); c.bezierCurveTo(330, 420, 330, 600, 222, 710); c.lineTo(216, 740); c.lineTo(250, 762); c.lineTo(134, 762); c.lineTo(168, 740); c.lineTo(162, 710); c.bezierCurveTo(54, 600, 54, 420, 162, 380); c.lineTo(162, 276); c.lineTo(148, 270); c.closePath(); c.fill(); c.lineWidth = 16; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(192 + s * 30, 300); c.bezierCurveTo(192 + s * 110, 300, 192 + s * 100, 400, 192 + s * 84, 440); c.stroke(); } c.fillStyle = '#d9793f'; c.fillRect(76, 470, 232, 10); c.fillRect(82, 590, 220, 10); for (let q = 0; q < 9; q++) { c.fillRect(92 + q * 23, 500, 13, 70); c.fillRect(92 + q * 23, 500, 21, 10); } }
      c.fillStyle = '#f3ead8'; c.textAlign = 'center'; c.font = `700 74px ${k.FONT}`; c.fillText(i ? 'EGYPT' : 'GREECE', w / 2, 910); c.font = `500 34px ${k.FONT}`; c.fillText('FREE ENTRY', w / 2, 985); c.restore(); }
  }, { rough: .9, key: 'bm-banner', double: true })); sides(s => add('paint', [box(3.2, .1, .1, IRON, s * 9.71, 14.95, 74.7), box(3.0, .09, .09, IRON, s * 9.71, 6.47, 74.7)]));

  // ---------- Great Court: a triangular lattice from the round Reading Room to the square court
  const CZ = -7.2, RR = 22, X1 = 36.8, ZN = -53.3, ZS = 44;
  { const n = [19, 25, 19, 25], M = 88, N = far ? 4 : 12, C = [[X1, ZS], [-X1, ZS], [-X1, ZN], [X1, ZN]];   // clockwise from the south-east corner
    const rect = f => { f = ((f % M) + M) % M; for (let s = 0, a = 0; s < 4; a += n[s++]) if (f <= a + n[s]) { const t = (f - a) / n[s], p = C[s], q = C[(s + 1) % 4]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; } };
    const a0 = Math.atan2(ZS - CZ, X1), at = (i, j) => { const f = j + (i % 2) * .5, t = i / N, e = rect(f); const u = a0 + f / M * 2 * PI; let v = Math.atan2(e[1] - CZ, e[0]); while (v < u - PI) v += 2 * PI; while (v > u + PI) v -= 2 * PI; const g = u * .45 + v * .55, c = [Math.cos(g) * RR, CZ + Math.sin(g) * RR], sp = Math.hypot(e[0] - c[0], e[1] - c[1]); return [c[0] + (e[0] - c[0]) * t, 23 - t * .7 + 4 * t * (1 - t) * (1.9 + sp * .075), c[1] + (e[1] - c[1]) * t]; };
    const V = [], B = [], step = far ? 4 : 1, tri = (a, b, c) => V.push(...a, ...b, ...c), vec = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const bar = (a, b, w) => { const d = vec(a, b), l = Math.hypot(d[0], d[2]) || 1, x = -d[2] / l * w, z = d[0] / l * w, y = .06, p = [a[0] + x, a[1] + y, a[2] + z], q = [a[0] - x, a[1] + y, a[2] - z], r = [b[0] + x, b[1] + y, b[2] + z], s = [b[0] - x, b[1] + y, b[2] - z]; B.push(...p, ...r, ...q, ...q, ...r, ...s); };
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j += step) { const o = i % 2, J = j + step; const a = at(i, j), b = at(i, J), c = at(i + 1, far ? j : o ? j + 1 : j), d = at(i + 1, far ? J : o ? j + 2 : j + 1);
      if (far) { tri(a, c, b); tri(b, c, d); bar(a, c, .16); bar(a, b, .16); }
      else if (o) { tri(a, at(i + 1, j), c); tri(a, c, b); bar(a, at(i + 1, j), .085); bar(a, c, .085); bar(a, b, .085); } else { tri(a, c, b); tri(b, c, d); bar(a, c, .085); bar(b, c, .085); bar(a, b, .085); } }
    const mk = (v, hex, up) => { const g = new THREE.BufferGeometry(); for (let i = 0; i < v.length; i += 9) { const ux = v[i + 3] - v[i], uz = v[i + 5] - v[i + 2], wx = v[i + 6] - v[i], wz = v[i + 8] - v[i + 2]; if (uz * wx - ux * wz < 0) for (let e = 0; e < 3; e++) { const t = v[i + 3 + e]; v[i + 3 + e] = v[i + 6 + e]; v[i + 6 + e] = t; } } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return paint(g, hex); };
    add('clear', shade(mk(V, 0xd4ebe6), (x, y, z, c) => {})); add('paint', mk(B, 0xe9ece9));
    add('plain', prism([[-X1 - 1, ZN - 1], [X1 + 1, ZN - 1], [X1 + 1, ZS + 1], [-X1 - 1, ZS + 1]], 20, 22.3, S1, [[[-X1 + .1, ZN + .1], [X1 - .1, ZN + .1], [X1 - .1, ZS - .1], [-X1 + .1, ZS - .1]]]));
    add('glow', box(X1 * 2, .2, ZS - ZN, 0x8d806b, 0, 1.9, (ZN + ZS) / 2)); add('stone', noEnds(cyl(RR - .3, RR - .3, 20.8, 0xe2ddd0, far ? 20 : 48, 0, 12.4, CZ)));
    add('glow', around(12, RR + .1, () => box(1.2, .25, .2, 0x7a5a30, 0, 13, 0), .13).map(g => g.translate(0, 0, CZ)));
    // the four porticoes inside
    const inPort = (w, d) => { const g = [box(w, 2.2, d, S1, 0, 16.4, d / 2), plate([[-w / 2, 17.5], [w / 2, 17.5], [0, 20.6]], d, S0).translate(0, 0, d / 2)]; if (!far) for (const x of [-1.5, -.5, .5, 1.5]) g.push(noEnds(cyl(.6, .7, 13.4, S1, 8, x * w / 4.2, 8.6, d - .8))); return g; };
    add('plain', inPort(24, 6.6), [0, 0, ZS], PI); add('plain', inPort(30, 2.8), [0, 0, ZN]); sides(s => add('plain', inPort(22.6, 4.3), [s * X1, 0, CZ], -s * PI / 2)); }
  // Reading Room: drum with twenty arched windows, ribbed copper dome, glazed eye
  { const seg = far ? 20 : 60, DY = 27.7, DH = 7.1, DR = 20.9, c = 0x9fb1a5, hat = r => DY + DH * Math.sqrt(1 - (r / (DR + .25)) ** 2);
    add('plain', lathe([[22.3, 22.6], [22.3, 23.35], [21.6, 23.5], [21.2, 23.7], [21.2, 27.3], [21.7, 27.45], [21.75, 27.75], [21, 27.9]], S0, seg, 0, 0, CZ));
    const pr = [[DR + .35, DY - .1], [DR + .3, DY + .5]]; for (let i = 0; i <= (far ? 5 : 12); i++) { const r = DR - (DR - 6.6) * (1 - (1 - i / (far ? 5 : 12)) ** 1.7); pr.push([r, hat(r)]); } add('roof', lathe(pr, c, seg, 0, 0, CZ));
    add('plain', lathe([[7.1, hat(6.6) - .4], [7.1, hat(6.6) + .25], [6.6, hat(6.6) + .3]], S1, far ? 16 : 40, 0, 0, CZ)); add('glass', [lathe([[6.4, 34.3], [6.4, 35.2]], 0x55646a, far ? 16 : 40, 0, 0, CZ), lathe([[6.6, 35.3], [3.4, 36.2], [.4, 36.6]], 0x9db4b8, 20, 0, 0, CZ)]); add('paint', lathe([[6.45, 35.15], [6.75, 35.2], [6.75, 35.35], [6.5, 35.4]], WHITE, far ? 16 : 40, 0, 0, CZ)); add('roof', lathe([[.9, 36.4], [.8, 36.9], [.15, 37.2], [.05, 38]], c, 8, 0, 0, CZ));
    if (!far) for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI, w = [], o = { plain: [], window: [], paint: [] }; o.plain.push(noBack(plate(archPts(3.7, 4.0, 'round', 8), .7, S1, [archPts(2.7, 3.45, 'round', 8).map(([x, y]) => [x, y + .06])]))); o.window.push(shade(paint(new THREE.ShapeGeometry(new THREE.Shape(archPts(2.7, 3.5, 'round', 8).map(p => new THREE.Vector2(...p)))), 0x26323a, 0, 0, -.1), () => {})); o.paint.push(...[-.45, .45].map(x => fbox(.09, 3.3, .08, WHITE, x, 1.65, -.04)), ...[1.1, 2.1].map(y => fbox(2.7, .08, .08, WHITE, 0, y, -.04)));
      for (const s in o) add(s, put(o[s], { at: [Math.sin(a) * 21.35, 23.55, CZ + Math.cos(a) * 21.35], rot: [0, a, 0] }));
      const b = a + PI / 20, L = []; for (let j = 0; j <= 8; j++) { const r = DR - (DR - 6.7) * j / 8; L.push([-.2, hat(r) + .16, r], [.2, hat(r) + .16, r]); } const v = []; for (let j = 0; j < 8; j++) { const [p, q, r, s] = [L[j * 2], L[j * 2 + 1], L[j * 2 + 2], L[j * 2 + 3]]; v.push(...p, ...q, ...r, ...q, ...s, ...r); for (const [m, n] of [[r, p], [q, s]]) { const m2 = [m[0], m[1] - .25, m[2]], n2 = [n[0], n[1] - .25, n[2]]; v.push(...m, ...m2, ...n, ...n, ...m2, ...n2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); add('roof', put(paint(g, 0x8a9d91), { at: [0, 0, CZ], rot: [0, b, 0] })); } }

  // ---------- north front on Montague Place: twenty engaged columns between two pavilions
  { const NR = [[-59, -116], [58.3, -116], [58.3, -99.7], [56, -95.5], [51.7, -96], [46.6, -97.6], [13.7, -97.6], [13.7, -88.4], [-14.1, -88.4], [-14.1, -97.6], [-48.2, -97.4], [-55.8, -96], [-59, -99]]; add('stone', dirt(prism(NR, 0, 20.4, S2))); add('roof', prism(grow(NR, -.4), 20.3, 20.6, LEAD)); add('plain', prism(grow(NR, .1), 20.4, 21.4, S0, [grow(NR, -.5)]));
    const YB = 5.6, YT = 16.6, sp = 4.95, bay = Array.from({ length: 19 }, (_, i) => (i - 9) * sp), wins = [...bay.flatMap(x => [...(Math.abs(x) < 1 ? [] : [{ x, y: 1.7, w: 1.6, h: 2.6, rows: 3, cols: 2, f: .15 }]), { x, y: 7, w: 1.9, h: 4.4, head: 1, rows: 4, cols: 2, f: .2 }, { x, y: 13.2, w: 1.9, h: 2.3, rows: 2, cols: 2, f: .18 }])], w = 98.4;
    const o = wall(w, 16.7, wins, { doors: [{ x: 0, y: 1, w: 2.8, h: 4 }] }); band(o, w, YB - .4, .4, .3); band(o, w, 0, .7, .15, S3);
    if (!far) for (let i = 1; i < 9; i++) for (const b of [...bay, bay[18] + sp]) { const x = b - sp / 2, j = Math.abs(x) < 3 && i > 0; o.plain.push(fbox(j ? 1.95 : sp - 1.99, .46, .1, i % 2 ? S0 : 0xcfcabc, j ? Math.sign(x) * 2.97 : x, .72 + i * .5, T + .04)); }
    if (!far) o.plain = o.plain.map(g => g); place(o, [0, 0, -116], PI);
    const H = keep(column(.6, YT - YB), c => c[2] > -.12); for (let i = 0; i < 20; i++) add('plain', H.clone(), [(i - 9.5) * sp, YB, -116 - T], PI);
    const ent = (x0, x1, z) => { const c = (x0 + x1) / 2, l = x1 - x0; for (const [y, h, d, x] of [[YT, .55, .75, S2], [YT + .55, .4, .85, S0], [YT + .95, .9, .75, S0], [YT + 1.85, .35, 1.0, S3], [YT + 2.2, .5, 1.75, S1], [YT + 2.7, .25, 1.95, S2]]) add('plain', box(l + (d - .75) * 2, h, d + 1, x, c, y + h / 2, z - (d + 1) / 2 + 1)); if (!far) for (let i = 0; i < l / .7; i++) add('plain', keep(box(.36, .3, .4, S1, x0 + .35 + i * .7, YT + 2.03, z - 1.05), (q, n) => n[2] < -.5 || Math.abs(n[0]) > .5)); }; ent(-49.2, 49.2, -116.1);
    sides(s => { const v = { ...wall(9.4, 16.7, [{ x: 0, y: 1.7, w: 2, h: 2.6, rows: 3, f: .2 }, { x: 0, y: 7, w: 2.4, h: 5, head: 1, rows: 5, f: .28 }, { x: 0, y: 13.4, w: 2.2, h: 2.1, rows: 2, f: .2 }], {}) }; band(v, 9.4, YB - .4, .4, .3); band(v, 9.4, 0, .7, .15, S3); for (const x of [-4, -2.7, 2.7, 4]) v.plain.push(fbox(.95, 10, .25, S1, x, YB + 5.1, T + .1), fbox(1.2, .7, .35, S1, x, YT - .35, T + .15), fbox(1.2, .4, .35, S2, x, YB + .2, T + .15)); add('stone', box(9.4, 21, 1.4, S2, s * 53.75, 10.5, -116.2)); place(v, [s * 53.75, 0, -116.9], PI); ent(s * 53.75 - 4.7, s * 53.75 + 4.7, -117); add('plain', box(9.8, 1.6, 2, S0, s * 53.75, 20.5, -116.4)); });
    // door, steps and the two lions
    add('paint', [box(2.8, 3.9, .1, BRONZE, 0, 2.95, -116.1), ...[-.7, .7].flatMap(x => [1.9, 3.7].map(y => box(1.1, 1.4, .1, 0x5d4934, x, y, -116.16)))]); for (let i = 0; i < 6; i++) add('plain', box(6.2, 1 / 6, 3.2 - i * .36, i % 2 ? S1 : S0, 0, (i + .5) / 6, -116.3 - (3.2 - i * .36) / 2)); sides(s => { add('plain', [box(.45, 5, .5, S1, s * 1.7, 3.4, -116.7), box(1.5, 1.6, 4.6, S1, s * 3.95, .8, -118.7), box(1.7, .18, 4.8, S2, s * 3.95, 1.65, -118.7)]);
      if (!far) { const L = 0xb9b2a2, D2 = 0xa39c8b, b = (l, n = 9, h = L) => body(l.map(v => ({ at: v.slice(0, 3), r: [v[3], v[4] ?? v[3]] })), h, n), ico = (q, h, x, y, z, e = 1) => put(paint(new THREE.IcosahedronGeometry(1, e), h), { scale: q, at: [x, y, z] });
        const g = [b([[0, .4, 1.95, .1], [0, .52, 1.8, .4], [0, .58, 1.35, .5, .56], [0, .56, .7, .42, .5], [0, .62, 0, .44, .56], [0, .74, -.55, .5, .66], [0, .8, -.95, .42, .6], [0, .7, -1.2, .2, .4]], 10), ico([.6, .72, .5], D2, 0, 1.32, -.98), ico([.42, .5, .34], D2, 0, .95, -1.25), ico([.33, .38, .4], L, 0, 1.45, -1.3), rod([0, 1.36, -1.45], [0, 1.3, -1.86], .23, L, .2, 8), ico([.2, .1, .14], L, 0, 1.12, -1.66, 0), ico([.09, .06, .06], 0x5d574b, 0, 1.45, -1.86, 0), box(.26, .035, .06, 0x5d574b, 0, 1.24, -1.85)];
        for (const t of [-1, 1]) g.push(rod([t * .34, .2, -.6], [t * .34, .15, -1.95], .2, L, .15, 7), ico([.19, .15, .26], L, t * .34, .15, -2.05), b([[t * .42, .5, 1.75, .12], [t * .46, .5, 1.45, .3, .44], [t * .5, .36, 1.0, .26, .32], [t * .52, .2, .7, .14]], 8), rod([t * .56, .13, 1.35], [t * .56, .12, .35], .13, L, .13, 6), ico([.09, .1, .07], L, t * .33, 1.76, -1.32, 0), ico([.05, .05, .04], 0x4e493f, t * .15, 1.56, -1.64, 0));
        g.push(rod([.3, .12, 2.0], [.82, .1, 1.3], .07, L, .06, 5), ico([.1, .1, .18], D2, .84, .12, 1.15, 0)); add('plain', merge(g.map(q => q.index ? q.toNonIndexed() : q)), [s * 3.95, 1.74, -118.5]); } }); add('plain', box(4.2, .4, 1, S1, 0, 5.4, -116.8)); }

  // ---------- the two residences that close the forecourt
  const house = (x, z0, z1, s, w) => { const h = 15.6, zc = (z0 + z1) / 2, d = z1 - z0; add('stone', dirt(box(w, h, d, 0xbab4a5, x, h / 2, zc))); add('roof', put(roof(d - 1.6, w - 1.6, 2.6, 0x5d646a, 'hip'), { at: [x, h + .4, zc], rot: [0, PI / 2, 0] }));
    const face = (l, n) => { const g = l / n, q = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * g), o = wall(l, h, q.flatMap(v => [{ x: v, y: 1.7, w: 1.3, h: 2.5, rows: 2, cols: 2, f: .16 }, { x: v, y: 6, w: 1.3, h: 3.1, rows: 2, cols: 2, f: .18, head: 1 }, { x: v, y: 11.2, w: 1.3, h: 2, rows: 2, cols: 2, f: .16 }]), {}); band(o, l, 5, .35, .14); band(o, l, 0, .7, .15, S3); return o; };
    place(face(d, 9), [x + s * w / 2, 0, zc], s * PI / 2); place(face(w, 4), [x, 0, z1]); add('plain', [box(w + 1.9, .4, d + 1.9, S1, x, h - .5, zc), box(w + 1, .8, d + 1, S0, x, h + .3, zc)]); for (const t of [-.32, .05, .36]) { add('plain', box(3.6, 3, 1.1, S2, x, h + 2.8, zc + t * d)); if (!far) for (let i = -2; i < 3; i++) add('plain', cyl(.13, .17, .7, 0xa8674a, 6, x + i * .65, h + 4.6, zc + t * d)); } };
  house(-80.4, 84.4, 119.2, 1, 15.6); house(80.6, 84.2, 119.1, -1, 15.6);
  // the White Wing towards Montague Street
  { const zs = [-10.4, -5.2, 0, 5.2, 10.4], o = wall(26.4, 18.6, zs.flatMap(x => [{ x, y: 1.7, w: 1.6, h: 3, rows: 2, cols: 2, f: .18 }, { x, y: 6.8, w: 1.7, h: 4, rows: 4, cols: 2, f: .2, head: 1 }, { x, y: 13.6, w: 1.6, h: 2.6, rows: 2, cols: 2, f: .18 }])); band(o, 26.4, 5.6, .4, .2); band(o, 26.4, 0, .7, .15, S3); place(o, [95.86, 0, 56.5], PI / 2); }
  // the sides on the service road from Montague Place: plain windows in the long low range, flat strips on the galleries above, windows in the White Wing's north face
  { const easy = (o, x, y, w, h) => { o.window.push(shade(card(w, h, x, y + h / 2, .03), (a, b, c, e) => e.set(0x2a343b))); if (far) return; sides(s => o.plain.push(stamp('fu', .24, h, .2, S1, x + s * (w / 2 + .12), y + h / 2, .1)));
      o.plain.push(fbox(w + .7, .3, .26, S1, x, y + h + .15, .13), fbox(w + .8, .18, .36, S1, x, y - .09, .18)); o.paint.push(stamp('fu', .07, h, .08, WHITE, x, y + h / 2, .05), ...[1, 2].map(i => stamp('fu', w, .07, .07, WHITE, x, y + h * i / 3, .05))); };
    const set = () => ({ window: [], plain: [], paint: [] }), o = set(); for (let i = 0; i < 16; i++) easy(o, (i - 7.5) * 7.3, 4.3, 1.8, 3.4); o.plain.push(fbox(116.8, .9, .2, S3, 0, .45, .1), fbox(116.8, .3, .16, S1, 0, 3.3, .08)); place(o, [56.8, 0, -15.5], PI / 2);
    for (let i = 0; i < 17; i++) { const z = -73 + i * 7.25, x = z < -62.8 ? 53.1 : z < -52.4 ? 55.2 : z < -19.3 ? 51.7 : z < 4.1 ? 53.7 : 51.6; add('plain', put(stamp('fu', 1.2, 8.7, .24, S1, 0, 14.35, .12), { at: [x, 0, z], rot: [0, PI / 2, 0] })); }
    const n = set(), q = set(); for (const [y, h] of [[1.7, 3], [6.8, 4], [13.6, 2.6]]) { for (const x of [-7, 0, 7]) easy(n, x, y, 1.7, h); for (const x of [-3.2, 3.2]) easy(q, x, y, 1.7, h); } n.plain.push(fbox(22.2, .4, .2, S1, 0, 5.8, .1), fbox(22.2, .7, .15, S3, 0, .35, .08)); q.plain.push(fbox(15, .4, .2, S1, 0, 5.8, .1)); place(n, [83.85, 0, 37.4], PI); place(q, [64.7, 0, 43], PI); }
  // the lower links between wings and residences
  place(wall(20.6, 11, [-7.5, -2.5, 2.5, 7.5].map(x => ({ x, y: 4, w: 1.6, h: 4, rows: 4, cols: 2, f: .2, head: 1 }))), [-61.6, 0, 84.94]); place(wall(20.6, 9.2, [-7.5, -2.5, 2.5, 7.5].map(x => ({ x, y: 3, w: 1.6, h: 3.6, rows: 4, cols: 2, f: .2, head: 1 }))), [62, 0, 85.34]);

  // ---------- forecourt: lawns, gates and railings
  sides(s => { const x0 = 13, x1 = 52, z0 = 101, z1 = 121, c = [s * (x0 + x1) / 2, (z0 + z1) / 2]; add('plain', box(x1 - x0 + .5, .1, z1 - z0 + .5, S3, c[0], .05, c[1])); add('cloth', box(x1 - x0, .12, z1 - z0, 0x55703a, c[0], .08, c[1])); });
  const post = (x, z) => { add('paint', far ? cyl(.07, .1, 3.6, IRON, 5, x, 1.8, z) : [lathe([[.24, 0], [.24, .25], [.13, .4], [.12, .9], [.07, 1.05], [.055, 3.3], [.12, 3.4], [.05, 3.5], [.2, 3.62]], IRON, 8, x, 0, z), cyl(.05, .3, .22, IRON, 6, x, 4.42, z), box(.03, .2, .03, IRON, x, 4.6, z)]); add('glow', cyl(.25, .16, .68, 0xffdca0, 6, x, 3.97, z)); };
  sides(s => { for (const z of [100, 111, 122]) post(s * 11.2, z); }); if (!far) for (const x of [-9.71, 0, 9.71]) { add('glow', cyl(.28, .2, .7, 0xffdca0, 6, x, 12.4, 72.1)); add('paint', [cyl(.05, .36, .25, IRON, 6, x, 12.9, 72.1), rod([x, 13, 72.1], [x, YC, 72.1], .025, IRON, .025, 4)]); }
  // stone gate piers with sphinx-plain caps
  const pier = (x, z, w = 1.15, h = 3.5) => add('plain', [box(w + .3, .5, w + .3, S3, x, .25, z), dirt(box(w, h - .5, w, S1, x, .5 + (h - .5) / 2, z), .5), box(w + .36, .22, w + .36, S1, x, h + .11, z), box(w + .2, .16, w + .2, S2, x, h + .3, z), k.spire((w + .1) / 2, h + .38, h + .8, S1, 4, w * .22)]);
  sides(s => { pier(s * 4.05, GATE, 1.3, 3.8); pier(s * 8.1, GATE); pier(s * 72.2, GATE); pier(s * 38, GATE, 1, 3.2); });
  const rail = (x0, z0, x1, z1, { y = .55, h = 2.35, gap = .27, plinth = 1 } = {}) => {
    const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), n = Math.round(L / (far ? 1.3 : gap)), bars = [], tips = []; if (plinth) add('plain', put([box(L, .45, .55, S3, 0, .22), box(L, .12, .62, S2, 0, .5)], { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rot: [0, a, 0] }));
    for (const v of [y + .16, y + h * .8]) bars.push(box(L, .07, .07, IRON, 0, v)); if (!far) bars.push(noEnds(box(L, .03, .05, IRON, 0, y + h * .68)));
    for (let i = 0; i < n; i++) { const x = (i + .5) / n * L - L / 2, big = i % 11 === 5; bars.push(stamp('u', big ? .075 : .036, h, big ? .075 : .036, IRON, x, y + h / 2)); if (far) continue; tips.push(k.spire(big ? .1 : .062, y + h - .02, y + h + (big ? .42 : .26), 0xd9a437).translate(x, 0, 0)); if (big) bars.push(box(.15, .1, .15, IRON, x, y + h - .02)); }
    const t = { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rot: [0, a, 0] }; add('paint', put(bars, t)); if (tips.length) add('paint', put(tips.map(noBase), t)); };
  const noBase = g => keep(g, (c, n) => n[1] > -.9);
  sides(s => { rail(s * 8.7, GATE, s * 37.5, GATE); rail(s * 38.5, GATE, s * 71.6, GATE); rail(s * 72.4, 119.6, s * 72.4, GATE - .6); rail(s * 4.75, GATE, s * 7.5, GATE, { y: .1, h: 2.7, gap: .2, plinth: 0 }); rail(s * 3.5, GATE - .3, s * 3.75, GATE - 3.3, { y: .12, h: 3, gap: .2, plinth: 0 }); });

  for (const s of ['plain', 'stone']) { const lit = [], rest = []; for (const g of P[s]) { g.computeBoundingBox(); const b = g.boundingBox; (b.min.z > 60 && b.max.z < 97 && b.min.x > -60 && b.max.x < 60 ? lit : rest).push(g); } P[s] = rest; if (lit.length) extra.push({ geo: merge(lit), mat: flood(k, s) }); }
  for (const s in P) if (!P[s].length) delete P[s];
  return { parts: {}, joints: { museum: { at: [OX * CA, 0, -OX * SA], rot: [0, A, 0], parts: P, extra } } };
}
