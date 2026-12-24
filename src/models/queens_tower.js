// The Queen's Tower, T. E. Collcutt 1887-93: all that is left of the Imperial Institute. Built in its own frame (0,0 in the middle, +z = south, the lawn side), then turned 6.5 degrees onto the map.
const C = [-13.2, 5.5], YAW = .1144, SA = Math.sin(YAW), CA = Math.cos(YAW);
const world = (x, z) => [+(C[0] + x * CA + z * SA).toFixed(2), +(C[1] - x * SA + z * CA).toFixed(2)];
const LIONS = [-5.1, 5.1], LZ = 9.6;

export const meta = {
  id: 'queens_tower', name: "Queen's Tower",
  about: 'All that remains of the Imperial Institute, built for Queen Victoria\'s Golden Jubilee. Ten bells hang inside.',
  kind: 'landmark', at: [51.4984, -0.1767], replaces: [39519],
  solid: LIONS.map(x => [[x - 1, LZ - 1.7], [x + 1, LZ - 1.7], [x + 1, LZ + 1.7], [x - 1, LZ + 1.7]].map(p => world(...p))),
};

const lit = {}; function flood(src, key, glsl) {
  if (lit[key]) return lit[key]; const m = src.clone(); m.name = key; m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => { src.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .02) { float f = 0.; ${glsl} totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .88, .7) * f * uNight; }`); };
  return lit[key] = m;
}

export function build(k, detail) {
  const { THREE, box, cyl, lathe, plate, archPts, put, hash, shade, ball, rod } = k, far = detail > 0, PI = Math.PI, { sin, cos, abs, min, max, hypot, floor, round } = Math;
  const S0 = 0xd0c9b8, S1 = 0xdad4c5, S2 = 0xc0b8a6, S3 = 0xa9a18f, RED = 0x9a6552, COPPER = 0x8bab9b, COPPER2 = 0x789c8b, DARK = 0x23282b, GOLD = 0xe9b64c;
  const P = { stone: [], plain: [], roof: [], window: [], paint: [], gold: [], glow: [], matte: [] }, tone = (i, j = 1) => [S0, 0xd4cdbd, 0xcac2b1, S1][floor(hash(i, j) * 4)];
  const four = f => [0, 1, 2, 3].flatMap(i => put([f(i)].flat(4), { rot: [0, i * PI / 2, 0] })), corners = f => [0, 1, 2, 3].flatMap(i => put([f(i)].flat(4), { rot: [0, PI / 4 + i * PI / 2, 0] }));
  const square = a => [[-a, a], [a, a], [a, -a], [-a, -a]], ngon = (r, n, a0) => Array.from({ length: n }, (_, i) => [sin(a0 + i / n * PI * 2) * r, cos(a0 + i / n * PI * 2) * r]), octo = a => ngon(a / cos(PI / 8), 8, PI / 8);
  // a moulding: profile [[out, y], ...] run round a plan ring, mitred at the corners
  function mould(ring, prof, hex) {
    const n = ring.length, E = ring.map((p, i) => { const q = ring[(i + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; }), W = E.map((e, i) => { const d = E[(i + n - 1) % n], c = 1 + e[0] * d[0] + e[1] * d[1]; return [(e[0] + d[0]) / c, (e[1] + d[1]) / c]; }), at = (i, [o, y]) => { i %= n; return [ring[i][0] + W[i][0] * o, y, ring[i][1] + W[i][1] * o]; }, T = [];
    for (let s = 0; s < prof.length - 1; s++) for (let i = 0; i < n; i++) { const a = at(i, prof[s]), b = at(i + 1, prof[s]), c = at(i, prof[s + 1]), d = at(i + 1, prof[s + 1]); T.push(...a, ...b, ...c, ...b, ...d, ...c); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); G.computeVertexNormals(); return k.paint(G, hex);
  }
  const strip = g => { if (g.index) g = g.toNonIndexed(); const F = g.attributes.normal.array, keep = []; for (let i = 0; i < F.length / 9; i++) if (F[i * 9 + 2] + F[i * 9 + 5] + F[i * 9 + 8] > -2.9) keep.push(i); if (keep.length === F.length / 9) return g; for (const n of Object.keys(g.attributes)) { const a = g.attributes[n], s = a.itemSize * 3, o = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let q = 0; q < s; q++) o[j * s + q] = a.array[i * s + q]; }); g.setAttribute(n, new THREE.BufferAttribute(o, a.itemSize)); } return g; };
  const ring = (w, h, t, d, hex, rise = 'round', n = far ? 4 : 9) => { const o = archPts(w + t * 2, h + t, rise, n), i = archPts(w, h, rise, n); return put(plate([[-w / 2, 0], [-w / 2 - t, 0], ...o.slice(2).reverse(), [w / 2 + t, 0], [w / 2, 0], ...i.slice(2)].reverse(), d, hex), { at: [0, 0, d / 2] }); };
  const pane = (w, h, z, hex = DARK, rise = 'round') => k.paint(new THREE.ShapeGeometry(new THREE.Shape(archPts(w, h, rise, far ? 4 : 9).map(p => new THREE.Vector2(...p)))).toNonIndexed(), hex, 0, 0, z);
  const face = (w, y0, y1, a, holes, slot = 'stone', hex = S0, d = .7) => P[slot].push(...four(i => shade(plate([[-w / 2, y0], [w / 2, y0], [w / 2, y1], [-w / 2, y1]], d, hex, holes.map(([x, y, hw, hh]) => archPts(hw, hh, 'round', far ? 4 : 9).map(([p, q]) => [p + x, q + y]))).translate(0, 0, a - d / 2), (x, y, z, c) => c.multiplyScalar(z < a - d + .05 ? .6 : 1))));
  // a small round-headed window with its dressings; dark, or slatted for the bells
  function win(x, y, w, h, a, { louvre = 0, sill = 1 } = {}) {
    P.window.push(...four(() => pane(w, h, 0).translate(x, y, a - .5))); if (far) { P.plain.push(...four(() => strip(ring(w, h, .24, .14, S1)).translate(x, y, a))); return; }
    P.plain.push(...four(() => [strip(ring(w, h, .2, .16, S1)), strip(ring(w + .4, h + .2, .09, .24, S2)), strip(box(.26, .44, .34, S1, 0, h + .12, .12)), ...(sill ? [strip(box(w + .7, .16, .4, S1, 0, -.08, .12)), strip(box(.2, .3, .28, S2, -w / 2, -.3, .08)), strip(box(.2, .3, .28, S2, w / 2, -.3, .08))] : [])].map(g => g.translate(x, y, a))));
    if (louvre) { P.paint.push(...four(() => Array.from({ length: floor((h - w / 2) / .34) }, (_, i) => strip(box(w, .06, .34, 0x6f6a5e, x, y + .2 + i * .34, a - .34, .7))))); } else P.paint.push(...four(() => [box(.07, h, .06, 0x5a5348, x, y + h / 2, a - .45), box(w, .07, .06, 0x5a5348, x, y + h * .5, a - .45)]));
  }
  /** A balcony: corbels, slab, pierced parapet with posts. a = half-width of the wall below, out = how far it stands out. */
  function balcony(a, y, out, h = 1.15) {
    const r = a + out; P.plain.push(mould(square(a), [[0, y - 1.5], [.16, y - 1.42], [.2, y - 1.2], [.1, y - 1.12], [.1, y - .95], [.3, y - .85], [out * .55, y - .5], [out - .08, y - .42], [out + .1, y - .28], [out + .1, y - .06], [out, y], [-1.2, y + .01]], S1), mould(square(r), [[-.02, y + h - .2], [.06, y + h - .16], [.06, y + h], [-.34, y + h], [-.34, y + h - .2], [-.02, y + h - .2]], S1), mould(square(r), [[.02, y], [.02, y + .18], [-.3, y + .18]], S2));
    if (far) { P.plain.push(mould(square(r - .14), [[0, y + .15], [0, y + h - .15]], S3)); return; }
    const n = round(r * 2 / .42), m = max(3, round(r * 2 / 1.05)); P.plain.push(...four(() => Array.from({ length: n }, (_, i) => { const x = ((i + .5) / n - .5) * r * 2; return i % 5 === 2 ? box(.3, h - .3, .26, S0, x, y + h / 2, r - .14) : lathe([[.05, 0], [.1, .22], [.045, h - .4]], i % 2 ? S0 : S2, 4, x, y + .18, r - .14); })));
    P.plain.push(...four(() => Array.from({ length: m }, (_, i) => box(.3, .55, out * .8, S2, ((i + .5) / m - .5) * a * 2, y - .72, a + out * .36)))); P.plain.push(...corners(() => [box(.56, h + .16, .56, S1, 0, y + h / 2 + .05, (r - .14) * Math.SQRT2, 0, PI / 4), lathe([[.1, 0], [.26, .06], [.1, .18], [.26, .42], [.2, .62], [.06, .72], [.05, .95], [0, 1.0]], S0, 8, 0, y + h + .1, (r - .14) * Math.SQRT2)]));
  }
  P.brick = []; const bandRed = (a, ys, gap = 0, h = .3) => P.brick.push(...ys.flatMap(y => gap ? four(() => [-1, 1].map(s => strip(box(a - gap, h, .07, RED, s * (a + gap) / 2, y + h / 2, a)))) : mould(square(a), [[.0, y], [.035, y], [.035, y + h], [0, y + h]], RED)));   // courses of red brick; gap = half the width of an opening they stop at
  const strips = (a, y0, y1, w = 1.35, d = .28) => P.stone.push(...corners(() => box(w * 1.0, y1 - y0, w * 1.0, S1, 0, (y0 + y1) / 2, (a - w / 2 + d) * Math.SQRT2, 0, PI / 4)));    // pilaster strips clasping the corners

  // ================= the foot: steps, plinth, and a great arch in each side, 0 to 13.6 m
  const A1 = 6.55, B1 = 13.6; for (let i = 0; i < 3; i++) P.stone.push(mould(square(7.45 - i * .34), [[0, i * .17], [0, (i + 1) * .17], [-.4, (i + 1) * .17]], i % 2 ? 0xb3ab9a : 0xbab2a2)); P.stone.push(mould(square(6.8), [[0, .51], [-1, .51]], S3));
  P.stone.push(mould(square(A1), [[.22, .5], [.22, 1.5], [.12, 1.66], [0, 1.72]], S3)); face(A1 * 2, 1.4, B1, A1, [[0, 1.401, 4.1, 8.6]], 'stone', S0, 1.1);
  P.plain.push(...four(i => { const g = [ring(4.1, 8.6, .42, .16, S1, 'round', far ? 4 : 14), ring(4.94, 9.02, .5, .07, S2, 'round', far ? 4 : 14), ring(5.94, 2.98, .16, .3, S1, 'round', far ? 4 : 14).translate(0, 6.54, 0), box(.8, 1.4, .55, S1, 0, 9.0, .18)]; for (const s of [-1, 1]) g.push(box(1.1, .34, .42, S1, s * 2.5, 6.5, .1)); return g.map(q => strip(q).translate(0, 1.4, A1)); }));
  if (!far) P.plain.push(...four(() => Array.from({ length: 11 }, (_, i) => { const t = (i + .5) / 11 * PI, r = 2.72; return abs(t - PI / 2) < .1 ? [] : strip(put(box(.06, .5, .1, S3), { at: [cos(t) * r, 7.95 + sin(t) * r, A1 + .06], rot: [0, 0, t - PI / 2] })); })));
  // inside the arch: a panelled stone screen, with bronze-green doors on the lawn side and a window above
  P.plain.push(...four(() => pane(4.1, 8.6, 0, S2).translate(0, 1.4, A1 - 1.0))); P.plain.push(...four(() => [box(4.1, .4, .5, S1, 0, 6.35, A1 - .85), box(4.1, .16, .7, S1, 0, 6.62, A1 - .82)].map(strip)));
  P.paint.push(...four(i => { const z = A1 - .92, g = [box(2.3, 3.9, .1, 0x3d2c22, 0, 3.4, z)]; if (!far) for (const s of [-1, 1]) for (const y of [2.05, 3.35, 4.65]) g.push(box(.86, 1.0, .08, 0x4a372a, s * .56, y, z + .06)); if (!far) g.push(box(.05, 3.9, .06, 0x1c1512, 0, 3.4, z + .06)); return g.map(strip); })); P.plain.push(...four(() => strip(ring(2.3, 4.0, .28, .2, S1, 'flat')).translate(0, 1.42, A1 - .97)));
  P.window.push(...four(() => pane(2.2, 2.7, 0).translate(0, 6.9, A1 - .95))); if (!far) { P.plain.push(...four(() => strip(ring(2.2, 2.7, .2, .14, S1)).translate(0, 6.9, A1 - .98))); P.paint.push(...four(() => [box(.09, 2.7, .07, 0x5a5348, 0, 8.25, A1 - .9), box(2.2, .08, .07, 0x5a5348, 0, 8.1, A1 - .9)])); }
  // rusticated corners
  for (let i = 0; i < (far ? 3 : 13); i++) { const h = (B1 - 1.9) / (far ? 3 : 13), y = 1.72 + i * h, w = far ? 1.7 : i % 2 ? 1.5 : 1.9; P.plain.push(...corners(() => box(w, h - (far ? 0 : .09), w, tone(i, 3), 0, y + h / 2, (A1 + .16 - w / 2) * Math.SQRT2, 0, PI / 4))); }
  bandRed(A1, [2.9, 5.2], 3.0); bandRed(A1, [11.35]); if (!far) P.plain.push(...four(() => [-1, 1].flatMap(s => [strip(put(cyl(.5, .56, .16, S1, 14), { at: [s * 3.85, 10.2, A1 + .06], rot: [PI / 2, 0, 0] })), strip(put(cyl(.3, .36, .14, S2, 10), { at: [s * 3.85, 10.2, A1 + .16], rot: [PI / 2, 0, 0] }))])));
  balcony(A1, B1 + .3, .85, 1.25);

  // ================= the shaft: three tall stages, each a little slimmer
  const st = (a, y0, y1, holes, reds, cut = []) => { face(a * 2, y0, y1, a, holes); strips(a, y0, y1 - .1); P.plain.push(mould(square(a), [[.42, y0], [.42, y0 + .5], [.3, y0 + .62], [.3, y0 + .9], [.05, y0 + 1.05], [0, y0 + 1.05]], S1)); bandRed(a, reds); if (cut.length) bandRed(a, cut, 3.15); if (!far) P.brick.push(...corners(() => [...reds, ...cut].map(y => box(1.375, .3, 1.375, RED, 0, y + .15, (a - .675 + .28 + .012) * Math.SQRT2, 0, PI / 4)))); };
  const A2 = 5.45, A3 = 5.3, A4 = 5.2, B2 = 34, B3 = 50.5, B4 = 64.4;
  const h2 = [[0, 17.4, 1.0, 2.6], [0, 23.2, 1.0, 2.6], [0, 28.6, 1.0, 2.4]]; st(A2, B1 + .3, B2, h2, [16.2, 21.5, 22.3, 27, 27.8]); h2.forEach(([x, y, w, h]) => win(x, y, w, h, A2));
  const h3 = [[0, 37.4, 1.05, 2.9], [-1.15, 43.4, 1.05, 3.3], [1.15, 43.4, 1.05, 3.3]]; st(A3, B2, B3, h3, [36.1, 41.4, 42.2, 47.7]); h3.forEach(([x, y, w, h]) => win(x, y, w, h, A3));
  for (const [a, y0, y1] of [[A2, B1 + 1.3, B2 - 1.4], [A3, B2 + 1.2, B3 - 1.4]]) P.stone.push(...four(() => [-1, 1].map(s => strip(box(.62, y1 - y0, .2, S1, s * 2.35, (y0 + y1) / 2, a + .06)))));                          // slim strips up the middle of each face
  balcony(A2, B2, .8); balcony(A3, B3, 1.05, 1.25);
  // the belfry: pairs of tall louvred openings between columns
  const h4 = [[-1.45, 53.2, 1.75, 7.4], [1.45, 53.2, 1.75, 7.4]]; st(A4, B3, B4, h4, [62.1], [55.4, 58.2]); h4.forEach(([x, y, w, h]) => win(x, y, w, h, A4, { louvre: 1 })); if (!far) P.plain.push(...four(() => [-2.92, 0, 2.92].map(x => lathe([[.32, 0], [.32, .2], [.24, .34], [.22, 5.6], [.34, 6.0], [.36, 6.2]], S1, 9, x, 53.2, A4 + .2))));
  P.plain.push(...four(() => strip(box(7.6, .3, .5, S1, 0, 52.9, A4 + .1)))); balcony(A4, B4, 1.1, 1.3);

  // ================= the crown: an octagon with round turrets on the corners, flying buttresses, and the copper dome
  const O = 3.75, Y5 = B4, Y6 = 72.6; P.stone.push(mould(octo(O), [[.3, Y5], [.3, Y5 + .8], [0, Y5 + 1], [0, Y6 - 1.2]], S0)); P.brick.push(...[65.5, 70.95].map(y => mould(octo(O), [[0, y], [.035, y], [.035, y + .28], [0, y + .28]], RED)));
  P.plain.push(mould(octo(O), [[0, Y6 - 1.3], [.18, Y6 - 1.2], [.18, Y6 - .8], [.32, Y6 - .65], [.62, Y6 - .45], [.7, Y6 - .2], [.7, Y6], [.3, Y6 + .1], [.3, Y6 + .5], [-.4, Y6 + .6]], S1));
  const oct8 = f => Array.from({ length: 8 }, (_, i) => put([f(i)].flat(3), { rot: [0, i * PI / 4, 0] })).flat(); P.window.push(...oct8(() => pane(1.25, 4.0, 0).translate(0, 66.3, O + .02))); P.plain.push(...oct8(() => [ring(1.25, 4.0, .24, .26, S1), ...(far ? [] : [box(1.9, .2, .36, S1, 0, -.1, .12), box(.24, .46, .4, S1, 0, 4.1, .14)])].map(g => strip(g).translate(0, 66.3, O))));
  if (!far) { P.plain.push(...oct8(() => lathe([[.24, 0], [.2, .3], [.18, 5.2], [.3, 5.6]], S1, 7, 0, Y5 + 1, O / cos(PI / 8) + .02).rotateY(PI / 8))); P.paint.push(...oct8(() => Array.from({ length: 9 }, (_, i) => box(1.2, .05, .1, 0x6f6a5e, 0, 66.6 + i * .36, O + .06)))); }
  P.plain.push(...corners(i => { // turrets, open arcades under little domes
    const r = 1.34, d = A4 * Math.SQRT2 - .7, n = far ? 8 : 18, g = [lathe([[.2, B4 - 3.2], [.5, B4 - 2.6], [r * .8, B4 - 1.4], [r + .16, B4 - .4], [r + .16, B4 + .5], [r, B4 + .62], [r, B4 + 4.0], [r + .14, B4 + 4.15], [r + .14, B4 + 4.4]], S0, n, 0, 0, d), lathe([[r * .66, B4 + 4.4], [r * .66, B4 + 7]], S3, n, 0, 0, d), lathe([[r * .9, B4 + 6.9], [r + .1, B4 + 7.05], [r + .24, B4 + 7.3], [r + .24, B4 + 7.45], [r, B4 + 7.55]], S1, n, 0, 0, d)];
    for (let j = 0; j < (far ? 4 : 8); j++) { const t = j / (far ? 4 : 8) * PI * 2 + PI / 8; g.push(cyl(.13, .13, 2.6, S1, far ? 3 : 6, sin(t) * r * .92, B4 + 5.7, d + cos(t) * r * .92)); }
    P.roof.push(...put([lathe([[r + .06, B4 + 7.5], [r + .02, B4 + 7.9], [r * .82, B4 + 8.5], [r * .5, B4 + 9.0], [.16, B4 + 9.35], [.1, B4 + 9.6]], COPPER, n, 0, 0, d)], { rot: [0, PI / 4 + i * PI / 2, 0] })); P.gold.push(...put([lathe([[.1, B4 + 9.55], [.2, B4 + 9.75], [.05, B4 + 9.95], [.03, B4 + 10.7], [0, B4 + 10.75]], GOLD, 7, 0, 0, d)], { rot: [0, PI / 4 + i * PI / 2, 0] }));
    // the flying buttress from turret to octagon
    const za = O + .05, zb = d - r * .8, L = zb - za, top = [], low = []; for (let j = 0; j <= 8; j++) { const t = j / 8; top.push([t * L, 4.9 - t * 2.1 - .15 * sin(t * PI)]); low.push([t * L, 3.2 * sin((1 - t) * PI / 2) ** .8 + .1 + (1 - t) * .6]); } g.push(put(plate([...low, ...top.reverse()].map(([x, y]) => [x, y]), .5, S1), { at: [0, B4 + 1.2, za], rot: [0, -PI / 2, 0] })); if (!far) g.push(box(.62, .16, hypot(L, 2.1), S2, 0, B4 + 5.1, za + L / 2, Math.atan2(2.1, L))); return g;
  }));
  // the dome: eight ribbed gores of green copper, a lantern and a gilded finial, 87 m up
  const pr = [[4.05, 73.1], [4.12, 74.0], [4.02, 75.2], [3.72, 76.5], [3.2, 77.8], [2.45, 79], [1.55, 79.95], [.95, 80.35]], pd = far ? pr.filter((_, i) => i % 2 === 0 || i === 7) : pr, gore = far ? 16 : 48;
  P.roof.push(shade(k.skin(pd.map(([r, y]) => Array.from({ length: gore }, (_, j) => { const a = -j / gore * PI * 2, o = cos(PI / 8) / cos(((-a + PI * 4) % (PI / 4)) - PI / 8), m = .55; return [cos(a) * r * (1 + (o - 1) * m), y, sin(a) * r * (1 + (o - 1) * m)]; })), COPPER, { closeU: true }), (x, y, z, c) => { const s = hash(round(Math.atan2(z, x) * 7), 3); c.multiplyScalar(.88 + s * .22); }));
  P.roof.push(lathe([[4.35, 72.95], [4.35, 73.2], [4.1, 73.35]], COPPER2, far ? 16 : 40)); if (!far) for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, w = i % 2 ? .07 : .13; for (let j = 0; j < pr.length - 1; j++) { const [r, y] = pr[j], [q, z] = pr[j + 1]; P.roof.push(rod([sin(a) * (r + .02), y, cos(a) * (r + .02)], [sin(a) * (q + .02), z, cos(a) * (q + .02)], w, COPPER2, w, 5)); } }
  if (!far) P.roof.push(...Array.from({ length: 4 }, (_, i) => put([lathe([[.42, 0], [.42, .5], [.2, .75], [0, .85]], COPPER2, 8), put(cyl(.24, .24, .06, 0x2c3432, 10), { at: [0, .3, .42], rot: [PI / 2, 0, 0] })], { at: [sin(i * PI / 2 + PI / 8) * 3.65, 76, cos(i * PI / 2 + PI / 8) * 3.65], rot: [0, i * PI / 2 + PI / 8, 0] })).flat());
  P.plain.push(lathe([[1.2, 80.2], [1.25, 80.45], [1.05, 80.6], [1.0, 80.7]], S1, far ? 8 : 16), lathe([[.55, 80.7], [.55, 83]], S3, far ? 6 : 12), lathe([[.9, 82.9], [1.1, 83.05], [1.16, 83.25], [.9, 83.35]], S1, far ? 8 : 16)); P.plain.push(...Array.from({ length: far ? 4 : 8 }, (_, i) => { const a = (i + .5) / (far ? 4 : 8) * PI * 2; return cyl(.11, .12, 2.3, S1, far ? 3 : 6, sin(a) * .88, 81.8, cos(a) * .88); }));
  P.roof.push(lathe([[1.0, 83.3], [.95, 83.7], [.66, 84.2], [.24, 84.6], [.12, 84.9]], COPPER, far ? 8 : 16)); P.gold.push(lathe([[.12, 84.8], [.2, 85], [.1, 85.15], [.3, 85.4], [.34, 85.6], [.26, 85.8], [.08, 85.95], [.05, 87.2], [0, 87.5]], GOLD, far ? 6 : 12)); if (!far) P.gold.push(box(.7, .06, .06, GOLD, 0, 86.6, 0), box(.06, .06, .7, GOLD, 0, 86.6, 0));

  // ================= the two stone lions from the Institute's front door, sitting up on their blocks
  const lion = () => { const h = S1, n = far ? 5 : 14, B = (l, s = n) => k.body(l.map(([x, y, z, a, b]) => ({ at: [x, y, z], r: [a, b ?? a] })), h, s), g = [B([[0, .3, -.72, .2], [0, .42, -.6, .36, .34], [0, .62, -.35, .4, .42], [0, .95, 0, .34, .38], [0, 1.3, .2, .33, .33], [0, 1.6, .26, .24, .26], [0, 1.72, .28, .1]])], mane = new THREE.SphereGeometry(1, far ? 6 : 22, far ? 4 : 14), mp = mane.attributes.position; for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), y = mp.getY(i), z = mp.getZ(i), f = 1 + .07 * sin(Math.atan2(x, z) * 11 + y * 6); mp.setXYZ(i, x * f, y * f, z * f); } mane.computeVertexNormals(); g.push(k.paint(mane, S0).scale(.45, .62, .36).translate(0, 1.6, .16), B([[0, 1.76, .2, .1], [0, 1.77, .32, .25, .27], [0, 1.75, .48, .22, .23], [0, 1.67, .58, .16, .16], [0, 1.63, .72, .145, .135], [0, 1.62, .78, .1, .09], [0, 1.62, .8, .02]]));
    if (far) g.push(box(.7, 1.15, .22, h, 0, .6, .46), box(1.05, .6, .7, h, 0, .3, -.25)); else for (const s of [-1, 1]) { g.push(B([[s * .24, 1.2, .3, .13], [s * .25, .8, .42, .13], [s * .25, .35, .5, .1], [s * .25, .12, .54, .12, .1]], far ? 4 : 9), k.paint(new THREE.SphereGeometry(1, 8, 6), h).scale(.13, .09, .2).translate(s * .25, .09, .62), k.paint(new THREE.SphereGeometry(1, 10, 7), h).scale(.2, .34, .42).translate(s * .36, .42, -.3), k.paint(new THREE.SphereGeometry(1, 8, 6), h).scale(.12, .09, .24).translate(s * .4, .09, .08)); if (!far) g.push(k.paint(new THREE.SphereGeometry(1, 7, 5), h).scale(.075, .075, .045).translate(s * .27, 2.0, .28), box(.07, .03, .05, 0x8d8676, s * .095, 1.83, .525), box(.11, .04, .08, h, s * .095, 1.87, .52, .2)); } if (!far) g.push(box(.11, .06, .05, 0x8d8676, 0, 1.7, .765), box(.2, .015, .04, 0x8d8676, 0, 1.585, .76), B([[.2, .1, -.8, .06], [.5, .08, -.7, .055], [.62, .08, -.35, .05], [.6, .09, -.1, .09], [.58, .09, .05, .02]], 6)); return g; };
  for (const x of LIONS) { P.stone.push(put(mould([[-.85, 1.45], [.85, 1.45], [.85, -1.45], [-.85, -1.45]], [[.12, 0], [.12, .35], [0, .48], [0, 1.35], [.12, 1.45], [.16, 1.6], [.16, 1.72], [-.85, 1.74]], S0), { at: [x, 0, LZ] })); P.plain.push(...put(lion(), { at: [x, 1.72, LZ], scale: 1.12 })); }
  P.glow.push(...four(() => [-1, 1].map(s => far ? box(.26, .5, .26, 0xffe2b0, s * 3.0, 4.55, A1 + .35) : lathe([[0, 0], [.13, .04], [.17, .3], [.12, .5], [0, .52]], 0xffe2b0, 8, s * 3.0, 4.3, A1 + .35)))); if (!far) P.paint.push(...four(() => [-1, 1].map(s => box(.06, .06, .4, 0x23282b, s * 3.0, 4.86, A1 + .18))));

  // ---------- rain, soot, and onto the map
  const wash = g => { const A = g.attributes.position.array, N = g.attributes.normal.array, K = g.attributes.color.array; for (let i = 0; i < A.length; i += 3) { const y = A[i + 1], f = (N[i + 1] < -.5 ? .8 : 1) * (y < 1.5 ? .86 : 1) * (1 - .07 * max(0, sin(y * .55 + A[i] * .6))); K[i] *= f; K[i + 1] *= f * .995; K[i + 2] *= f * .975; } return g; };
  P.stone.forEach(wash); P.plain.forEach(wash); for (const s in P) put(P[s] = P[s].flat(4), { rot: [0, YAW, 0] }), put(P[s], { at: [C[0], 0, C[1]] });
  const all = L => k.merge(L.map(g => g.index ? g.toNonIndexed() : g)), m = k.materials(), up = 'float y = kP.y; f = .82 * (.6 - .4 * kN.y) * (.22 + .5 * smoothstep(24., 2., y) + .6 * smoothstep(50., 53., y) * smoothstep(76., 60., y));';
  return { parts: { window: P.window, paint: P.paint, gold: P.gold, glow: P.glow }, extra: [{ geo: all(P.stone), mat: flood(m.stone, 'qt-stone', up) }, { geo: all(P.plain), mat: flood(m.plain, 'qt-plain', up) }, { geo: all(P.brick), mat: flood(m.brick, 'qt-brick', up) }, { geo: all(P.roof), mat: flood(m.roof, 'qt-roof', 'f = .3;') }] };
}
