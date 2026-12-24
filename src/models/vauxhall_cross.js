// Vauxhall Cross, Terry Farrell 1994: a stepped river palace of cream concrete and green glass, as anyone sees it from Vauxhall Bridge.
// Built in its own frame (x along the river front, to the right as seen from the water, which is the bridge end; +z towards the Thames), then turned onto the map.
const A = -2.0803, CA = Math.cos(A), SA = Math.sin(A), OX = 5.2 * CA, OZ = -5.2 * SA;
const toMap = ([x, z]) => [+(x * CA + z * SA + OX).toFixed(2), +(-x * SA + z * CA + OZ).toFixed(2)];
const strip = (a, b, w = .3) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z), u = -z / l * w, v = x / l * w; return [[a[0] + u, a[1] + v], [b[0] + u, b[1] + v], [b[0] - u, b[1] - v], [a[0] - u, a[1] - v]].map(toMap); };          // what the bike bumps into along a fence

export const meta = {
  id: 'vauxhall_cross', name: 'Vauxhall Cross',
  about: 'Terry Farrell\'s river ziggurat of 1994, headquarters of the Secret Intelligence Service, has been blown up on film more than once.',
  kind: 'landmark',
  at: [51.4873, -0.1243],
  replaces: [46129, 46130, 46131, 46132, 46133, 46134, 46135, 46136, 46137, 46138, 46139, 46140, 46141, 46605, 46606, 46607, 46608, 46609, 46610, 46611, 46612, 46613, 46614, 46615, 46616, 46617, 46618],
  solid: [strip([53.2, 34], [53.2, -30]), strip([50, -41], [18, -41])],
};

const floodMats = {}; function flood(src, key, glsl) {           // a shared material with floodlights that come up after dark
  if (floodMats[key]) return floodMats[key]; const m = src.clone(); m.name = key; m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => { src.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .02) { float f = 0.; ${glsl} totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .88, .66) * f * uNight; }`); };
  return floodMats[key] = m;
}

export function build(k, detail) {
  const { box, cyl, prism, put, mirror, merge, shade, hash, card } = k, far = detail > 0, PI = Math.PI;
  const slots = () => ({ plain: [], window: [], paint: [], roof: [], leaf: [], glow: [], metal: [], stone: [], glass: [] }), P = slots(), M = slots();
  const C0 = 0xd6c9a4, C1 = 0xe0d5b4, C2 = 0xc6b88f, C3 = 0xa89c80, GR = 0x2c5f50, GL = [0x1c4a41, 0x215349, 0x18423c], PAVE = 0xa9a493, LV = 3.36;
  const tone = i => [C0, 0xdacdaa, 0xd0c39c][Math.floor(hash(i, 3) * 3)]; let id = 0;
  const grow = (R, d) => { const n = R.length; return R.map((p, i) => { const a = R[(i + n - 1) % n], b = R[(i + 1) % n], nx = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], l = Math.hypot(x, z); return [-z / l, x / l]; }, m = nx(a, p), q = nx(p, b), c = Math.max(.4, 1 + m[0] * q[0] + m[1] * q[1]); return [p[0] + (m[0] + q[0]) / c * d, p[1] + (m[1] + q[1]) / c * d]; }); };

  /** Drop the triangles nobody sees; f(nx, ny, nz) says which to keep. */
  const trim = (g, f) => { const N = g.attributes.normal.array, keep = []; for (let i = 0; i < N.length / 9; i++) if (f(N[i * 9], N[i * 9 + 1], N[i * 9 + 2])) keep.push(i); for (const n of Object.keys(g.attributes)) { const at = g.attributes[n], s = at.itemSize * 3, o = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let q = 0; q < s; q++) o[j * s + q] = at.array[i * s + q]; }); g.setAttribute(n, new k.THREE.BufferAttribute(o, at.itemSize)); } return g; };
  const pierBox = (...a) => trim(box(...a), (x, y, z) => z > .5 || Math.abs(x) > .5), bandBox = (...a) => trim(box(...a), (x, y, z) => z > .5 || (far ? 0 : Math.abs(y) > .5)), barBox = (...a) => trim(box(...a), (x, y, z) => z > -.5 && Math.abs(y) < .5);
  /** A stretch of wall from p to q (left to right as you face it). A sheet of green glass set back behind cream piers and floor bands.
   *  s = bay, pw = pier, sh = height of the floor bands (0 = none), bars = glazing bars per bay, d = depth */
  function wall(D, p, q, y0, y1, { s = 6.7, pw = .8, sh = .6, bars = 4, d = .5, lv = LV, blind = false, slot = 0 } = {}) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = { at: [(p[0] + q[0]) / 2, y0, (p[1] + q[1]) / 2], rot: [0, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), 0] }, H = y1 - y0, g = [], w = [], b = []; id++; if (L < .3) return;
    if (y0 === 0 && !far) D.stone.push(put(box(L + .1, 1.1, .5, C3, 0, .55, -.1), t));
    if (blind) { g.push(box(L, H, d, tone(id), 0, H / 2, -d / 2)); if (!far) for (let y = lv; y < H - .5; y += lv) g.push(box(L, .16, .12, C2, 0, y, .02)); if (slot) { w.push(shade(card(slot, H - 2.6, 0, H / 2 + .4, .03), (x, y, z, c) => c.set(GL[0]))); for (const e of [-1, 1]) g.push(box(.35, H - 2.2, .3, C1, e * (slot / 2 + .17), H / 2 + .4, .06)); if (!far) for (let y = 2.2; y < H - 1; y += lv / 2) b.push(box(slot, .09, .1, GR, 0, y, .07)); } }
    else {
      const n = Math.max(1, Math.round(L / s)), S = L / n, f = Math.max(1, Math.round(H / lv)), h = H / f; w.push(shade(card(L, H, 0, H / 2, -d + .02), (x, y, z, c) => c.set(GL[id % 3])));
      for (let i = 0; i <= n; i++) g.push(pierBox(i % n ? pw : pw * 1.15, H, d, tone(id * 5 + i), Math.max(-L / 2 + pw * .57, Math.min(L / 2 - pw * .57, (i / n - .5) * L)), H / 2, -d / 2 + (i % n ? 0 : .03)));
      if (sh) for (let j = 0; j <= f; j++) g.push(bandBox(L, j && j < f ? sh : sh * .8, d - .12, tone(id * 7 + j), 0, Math.min(H - sh * .4, Math.max(sh * .4, j * h)), -d / 2 - .02)); else for (const y of [.35, H - .35]) g.push(box(L, .7, d - .1, C1, 0, y, -d / 2));
      if (!far && sh > 1) for (let j = 0; j < f; j++) g.push(bandBox(L, .13, .3, C1, 0, Math.min(H, (j ? j * h : 0) + sh * (j ? .5 : .82)) + .02, .04), bandBox(L, .05, .06, C3, 0, (j + 1) * h - sh * .5 - .02, .03));
      if (!far && bars) { for (let i = 0; i < n; i++) for (let j = 1; j < bars; j++) b.push(barBox(.09, H, .16, GR, (i / n - .5) * L + pw / 2 + j / bars * (S - pw), H / 2, -d + .1)); for (let j = 0; j < f; j++) for (const u of sh ? [.62] : [0, .5]) b.push(bandBox(L, .08, .14, GR, 0, (j + u) * h, -d + .1)); }
    }
    D.plain.push(...put(g, t)); D[id % 5 < 2 ? 'glass' : 'window'].push(...put(w, t)); D.paint.push(...put(b, t));
  }
  /** A tall bay of green glass standing out from a wall: centre c, facing out along n = [x, z], width w. */
  const bay = (D, c, n, w, y0, y1, out = .9) => { const u = [n[1], -n[0]], at = (s, d) => [c[0] + u[0] * s + n[0] * d, c[1] + u[1] * s + n[1] * d]; wall(D, at(-w / 2, out), at(w / 2, out), y0, y1, { s: 99, pw: .5, sh: .3, bars: 4, d: .35 }); const ry = Math.atan2(n[0], n[1]); D.plain.push(...put([box(.5, y1 - y0, out, C1, -w / 2 + .25, (y0 + y1) / 2, out / 2 - .05), box(.5, y1 - y0, out, C1, w / 2 - .25, (y0 + y1) / 2, out / 2 - .05), box(w + .5, .5, out + .5, C1, 0, y1 + .1, out / 2 + .1), box(w + .3, .4, out + .3, C2, 0, y0 - .1, out / 2 + .05)], { at: [c[0], 0, c[1]], rot: [0, ry, 0] })); };
  /** A flat roof with its ledge: a deep cream cornice in two steps. */
  const cap = (D, R, y, { out = .55, hex = PAVE, flat = false } = {}) => { if (far) { D.plain.push(prism(grow(R, out * .8), y - .3, y + .9, C0)); return; } if (!far) D.plain.push(prism(grow(R, out * .45), y - .55, y - .12, C2)); D.plain.push(prism(grow(R, out), y - .12, y + .32, C1)); if (!flat) { D.plain.push(prism(grow(R, out * .25), y + .32, y + .95, C0)); if (!far) D.plain.push(prism(grow(R, out * .5), y + .95, y + 1.1, C1)); D.roof.push(prism(grow(R, -.35), y + 1.1, y + 1.12, hex)); } else D.roof.push(prism(grow(R, -.1), y + .32, y + .34, hex)); };
  /** walls round a ring of points; o[i] = [base, style] for each edge, or null where it is hidden */
  const vol = (D, R, y1, o, c) => { R.forEach((p, i) => { const e = o[i]; if (e) wall(D, p, R[(i + 1) % R.length], e[0], y1, e[1]); }); cap(D, R, y1, c); D.roof.push(...(far ? [] : [prism(grow(R, -1.1), Math.min(...o.filter(Boolean).map(e => e[0])), y1 - .3, 0x3a3a34)])); };
  const W = { s: 3.35, pw: 1.75, sh: 1.75, bars: 2, d: .4 }, G = { s: 6.7, pw: .8, sh: .55, bars: 4, d: .6 }, T = { s: 2.6, pw: 1.25, sh: 0, bars: 0, d: .7 }, B = { blind: true };
  const arc = (cx, cz, r, n, a0 = -PI / 2, a1 = PI / 2) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.sin(a) * r, cz + Math.cos(a) * r]; });
  const bow = (D, cx, cz, r, y0, y1, n = far ? 5 : 9) => { const R = arc(cx, cz, r, n); for (let i = 0; i < n; i++) wall(D, R[i], R[i + 1], y0, y1, { s: 99, pw: .26, sh: .42, bars: 2, d: .3 }); return R; };
  /** clipped conifers in tubs, along a terrace */
  const trees = (D, x0, x1, z, y, n) => { if (far) return; for (let i = 0; i < n; i++) { const x = x0 + (i + .5) / n * (x1 - x0), h = 1.9 + hash(i, id) * .7; D.plain.push(cyl(.5, .4, .7, C2, 8, x, y + .35, z)); D.leaf.push(shade(cyl(.02, .62, h, 0x2c4a2a, 7, x, y + .75 + h / 2, z), (a, b, c, q) => q.multiplyScalar(.75 + hash(Math.round(a * 3), Math.round(b * 3)) * .5))); } };
  const rail = (D, x0, x1, z, y) => { if (far) return; const L = x1 - x0, n = Math.round(L / 1.6); D.paint.push(box(L, .06, .06, GR, (x0 + x1) / 2, y + .55, z), box(L, .04, .04, GR, (x0 + x1) / 2, y + .28, z)); for (let i = 0; i <= n; i++) D.paint.push(box(.05, .55, .05, GR, x0 + i / n * L, y + .28, z)); };

  // ---------- river terraces, from the water up
  { const R = [[0, 45], [9, 41.4], [24.3, 38], [24.3, 37], [-24.3, 37], [-24.3, 38], [-9, 41.4]]; wall(P, [-9, 41.4], [0, 45], 0, 7.7, { ...W, bars: 3 }); wall(P, [0, 45], [9, 41.4], 0, 7.7, { ...W, bars: 3 }); wall(P, [-24.3, 38], [-9, 41.4], 0, 7.7, W); wall(P, [9, 41.4], [24.3, 38], 0, 7.7, W); cap(P, R, 7.7); trees(P, -7, 7, 40.6, 8.8, 6); }
  { const R = [[9.2, 42], [36.6, 52], [38, 38], [24.3, 38]]; wall(M, R[0], R[1], 0, 4.3, { ...W, s: 4.6, pw: 2.6 }); wall(M, R[1], R[2], 0, 4.3, { ...W, s: 4.6, pw: 2.6 }); cap(M, R, 4.3); trees(M, 15, 23, 42.3, 5.4, 4); }
  // the big glazed winter garden of the lower storeys
  vol(P, [[-25, 37.6], [25, 37.6], [25, 10], [-25, 10]], 11.1, [[7.7, { ...G, s: 5 }]], {}); trees(P, -21, 21, 35.6, 12.2, 12); rail(P, -24, 24, 37.4, 12.2);
  // end pavilions: a cream frame with a round bay of green glass swelling out below it
  { const R = [[23.8, 38], [40.9, 38], [40.9, 27.6], [23.8, 27.6]]; vol(M, R, 17.8, [[4.3, { s: 4.3, pw: .9, sh: .7, bars: 3, d: .6 }], [0, W], null, [11.1, W]], {}); wall(M, [37.6, 38], [40.9, 38], 0, 4.3, B); const r = bow(M, 29.6, 38, 5, 4.3, 14.4); cap(M, [...r], 14.4, { out: .5 }); for (let i = 1; i < r.length - 1; i++) if (!far) M.plain.push(put(box(.34, 10.6, .9, C1, 0, 9.4, .2), { at: [r[i][0], 0, r[i][1]], rot: [0, Math.atan2(r[i][0] - 29.6, r[i][1] - 38), 0] })); if (!far) for (const x of [26.4, 32.8, 38.3]) M.plain.push(box(1, 1.8, 1, C1, x, 19.6, 37), box(1.3, .25, 1.3, C2, x, 20.6, 37)); }
  { const R = [[25, 27.6], [38.5, 27.6], [40, 19.4], [38.5, 9.2], [25, 9.2]]; vol(M, R, 14.4, [null, [0, { ...G, s: 4.2 }], [0, { ...G, s: 4.6 }], null, [11.1, G]], {}); trees(M, 27, 37, 25.4, 15.5, 4); }
  // prow in the middle
  { const R = [[-10.4, 20.2], [0, 24.2], [10.4, 20.2], [10.4, 10], [-10.4, 10]]; vol(P, R, 17.8, [[11.1, { ...G, s: 5.6, pw: .7 }], [11.1, { ...G, s: 5.6, pw: .7 }], [11.1, G], null, [11.1, G]], {}); trees(P, -8, 8, 19, 18.9, 5); }
  // the long middle terrace
  { const R = [[-38.5, 10.3], [38.5, 10.3], [38.5, -3], [-38.5, -3]]; vol(P, R, 21.1, [[11.1, { s: 5.5, pw: 1.05, sh: .75, bars: 3, d: .8 }]], {}); trees(M, 12, 22, 8.2, 22.2, 4); rail(M, 9, 23, 10.2, 22.2); }
  { const R = [[23, 9.4], [45.8, 9.4], [45.8, -3.2], [23, -3.2]]; vol(M, R, 27.8, [[21.1, { ...T, s: 2.85 }], [0, W], [0, W], [21.1, W]], {}); M.plain.push(box(22.8, 1.3, 1.4, C1, 34.4, 29.4, 3)); wall(M, [38.5, 9.4], [45.8, 9.4], 0, 21.1, W); if (!far) for (let i = 0; i < 9; i++) M.plain.push(box(.55, 1.5, 1.1, C1, 23 + (i + .5) * 22.8 / 9, 28.6, 9.7)); }
  { const R = [[36.5, -3.2], [42.8, -3.2], [43.4, -11], [42.8, -19.1], [36.5, -19.1]]; vol(M, R, 14.4, [null, [0, G], [0, G]], {}); const S = [[10.2, -3], [36.7, -3], [36.7, -19.1], [10.2, -19.1]]; cap(M, S, 21.1); wall(M, S[1], S[2], 14.4, 21.1, W); }

  // ---------- the middle: twin towers, the round bow between them, tall fins
  { const R = [[1.6, -3.2], [10.2, -3.2], [10.2, -19.1], [1.6, -19.1]]; vol(M, R, 37.8, [[21.1, { s: 2.15, pw: .75, sh: 0, bars: 0, d: .9 }], [21.1, { ...T, s: 4 }]], {}); const Q = [[2.3, -4.6], [9.5, -4.6], [9.5, -18], [2.3, -18]]; vol(M, Q, 41.2, [[37.8, { s: 1.8, pw: .5, sh: 0, bars: 0, d: .5 }], [37.8, { s: 2.7, pw: .6, sh: 0, bars: 0, d: .5 }], [37.8, B], [37.8, B]], { out: .7 }); for (let i = 0; i < 5; i++) M.plain.push(box(.55, 5.2, 1.5, C1, 1.9 + i * 2, 38.9, -3.3)); if (!far) M.metal.push(cyl(.05, .09, 6, 0x8f9694, 6, 5.9, 45, -11)); }
  { const r = bow(P, 0, 0.6, 5.9, 21.1, 31.1); cap(P, [...r], 31.1, { out: .6 }); if (!far) for (let i = 0; i < r.length; i++) P.plain.push(put(box(.42, 11.6, 1.1, C1, 0, 27, .25), { at: [r[i][0], 0, r[i][1]], rot: [0, Math.atan2(r[i][0], r[i][1] - .6), 0] })); wall(P, [-1.7, -4.5], [1.7, -4.5], 31.1, 37.8, { s: 9, pw: .3, sh: .4, bars: 3, d: .3 }); P.plain.push(box(3.4, .7, 14, C1, 0, 37.9, -11.5)); }
  { const R = [[-10.3, -19.1], [10.3, -19.1], [10.3, -34], [-10.3, -34]]; vol(P, R, 37.8, [null, [31.1, W], [31.1, W], [31.1, W]], {}); }

  // ---------- the two high wings and the slab behind
  { const R = [[20.5, -19.1], [49.8, -19.1], [49.8, -33.4], [20.5, -33.4]]; wall(M, R[0], [36.7, -19.1], 21.1, 31.1, W); wall(M, [36.7, -19.1], [42.8, -19.1], 14.4, 31.1, W); wall(M, [42.8, -19.1], R[1], 0, 31.1, W); wall(M, R[1], R[2], 0, 31.1, W); wall(M, R[2], [39, -33.4], 0, 31.1, W); M.plain.push(prism(grow(R, .45), 30.75, 31.35, C1)); const g = { s: 3.65, pw: .8, sh: .5, bars: 3, d: .7 }; vol(M, R, 37.8, [[31.35, g], [31.35, g], [31.1, g], [31.1, g]], { out: .8 }); const Q = [[23.5, -21.5], [46.8, -21.5], [46.8, -31], [23.5, -31]]; vol(M, Q, 40.2, [[38.6, B], [38.6, B], [38.6, B], [38.6, B]], { flat: true });
    if (!far) for (let i = 0; i <= 8; i++) M.plain.push(box(.5, 8, .9, C1, 20.8 + i * 3.59, 35, -18.9)); }
  { const R = [[-39, -33.4], [39, -33.4], [39, -38], [-39, -38]]; cap(P, R, 31.1); wall(M, [39, -33.4], [39, -38], 0, 31.1, B); wall(M, [39, -38], [15, -38], 0, 31.1, W); wall(P, [8, -38], [-8, -38], 0, 31.1, { ...G, s: 5.3 }); P.plain.push(prism([[-20.5, -19.1], [20.5, -19.1], [20.5, -33.4], [-20.5, -33.4]], 30.2, 31.1, C0)); wall(M, [10.3, -19.2], [20.5, -19.2], 21.1, 31.1, W);
    const S = [[8, -37], [15, -37], [15, -47.1], [8, -47.1]]; vol(M, S, 31.1, [null, [0, { ...B, slot: 1.5 }], [0, { ...B, slot: 2.6 }], [0, { ...B, slot: 1.5 }]], { out: .7 }); M.plain.push(box(5.4, 1.4, 7, C1, 11.5, 32.9, -42.2), box(5.9, .3, 7.5, C2, 11.5, 33.7, -42.2));
    // street door between the stair towers
    P.plain.push(box(16, .6, 6.5, C1, 0, 5.2, -41.4), box(16.2, .22, 6.8, C2, 0, 5.6, -41.5)); P.window.push(shade(card(12, 4, 0, 2.6, 0), (x, y, z, c) => c.set(GL[0])).rotateY(PI).translate(0, 0, -38.35)); for (const x of [-6, -3, 0, 3, 6]) P.paint.push(box(.14, 4.4, .2, GR, x, 2.6, -38.4)); for (const s of [-1, 1]) P.plain.push(cyl(.45, .45, 5, C0, far ? 8 : 16, s * 5, 2.5, -43.8)); for (const x of [-4, 0, 4]) P.glow.push(box(.7, .06, .7, 0xffe6bd, x, 4.88, -41.5)); }

  // ---------- tall green bays that break up the cream walls
  bay(M, [49.8, -26.25], [1, 0], 5.6, 4.3, 29.6); bay(M, [45.8, 3.1], [1, 0], 4.4, 4.3, 26); bay(M, [40.9, 32.8], [1, 0], 3.9, 3.4, 16.2, .7); for (const x of [27, 35.2, 43.4]) bay(M, [x, -19.1], [0, 1], 4.2, x > 40 ? 28 : 22.4, 30); for (const x of [21.5, 32.5]) bay(M, [x, -38], [0, -1], 5, 5, 29.4);

  // ---------- rails along the open terraces, and the low wall with railings towards the bridge and the street
  rail(M, 25, 38, 27.4, 15.5); rail(M, 24.5, 40, 37.6, 18.9); rail(P, -9.5, 9.5, 20.3, 18.9);
  if (!far) for (const [a, b] of [[[53.2, 34], [53.2, -30]], [[50, -41], [18, -41]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = [box(L, .75, .4, C0, 0, .37, 0), box(L + .1, .12, .55, C1, 0, .8, 0)], q = [box(L, .06, .06, GR, 0, 2.1, 0), box(L, .06, .06, GR, 0, 1, 0)], n = Math.round(L / .28), m = Math.round(L / 5.4); for (let i = 0; i <= n; i++) q.push(trim(box(.03, 1.45, .03, GR, (i / n - .5) * L, 1.58, 0), (x, y) => Math.abs(y) < .5)); for (let i = 0; i <= m; i++) g.push(box(.7, 2.3, .7, C0, (i / m - .5) * L, 1.15, 0), box(.9, .2, .9, C1, (i / m - .5) * L, 2.38, 0)); const u = { at: [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], rot: [0, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 0] }; P.plain.push(...put(g, u)); P.paint.push(...put(q, u)); }

  // ---------- lamps along the terraces
  if (!far) for (const [x, y, z] of [[13, 5.4, 41.6], [36, 5.4, 49.6], [22, 12.2, 36.6], [8, 12.2, 36.6]]) { M.metal.push(cyl(.05, .07, 2.6, 0x3a4a44, 6, x, y + 1.3, z)); M.glow.push(put(k.ball(.24, 0xffe9c4), { at: [x, y + 2.75, z] })); }
  if (!far) for (let i = 0; i < 6; i++) M.metal.push(cyl(.03, .05, 3 + hash(i, 1) * 3, 0x9aa19e, 5, 26 + i * 3.6, 42, -26 + hash(i, 2) * 4));

  const t = { at: [OX, 0, OZ], rot: [0, A, 0] }, parts = {}, weather = g => { const N = g.attributes.normal; let i = 0; return shade(g, (x, y, z, c) => { const ny = N.getY(i++); c.multiplyScalar(ny < -.5 ? .7 : ny > .7 ? .9 : .96 - (y < 1 ? .1 * (1 - y) : 0)); }); };
  for (const s in P) { const a = [...P[s].flat(3), ...mirror(M[s].flat(3))]; if (a.length) { const g = merge(a); parts[s] = put(s === 'plain' ? weather(g) : g, t); } }
  const geo = parts.plain; delete parts.plain;
  return { parts, extra: [{ geo, mat: flood(k.materials().plain, 'vx-plain', 'float y = kP.y; f = .075 + .11 * exp(-y * .07) + .07 * smoothstep(26., 40., y); f *= 1. - smoothstep(.4, 1., abs(kN.y)) * .6;') }] };
}
