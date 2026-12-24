// The Brompton Oratory: church by Herbert Gribble, 1880-84, front 1892-5, dome by George Sherrin with a lantern by E. A. Rickards, 1895-6.
// Built in its own frame (x along the front, z = 0 on its wall, +z out towards Brompton Road), then turned onto the map.
const A = Math.atan2(16.7, 36.2), CA = Math.cos(A), SA = Math.sin(A), OX = 7, OZ = 32.25;

export const meta = {
  id: 'brompton_oratory', name: 'Brompton Oratory',
  about: 'A Roman baroque church in Kensington, built from 1880. The Virgin stands on its pediment; the dome came last, in 1896.',
  kind: 'landmark',
  at: [51.4971, -0.1695],
  replaces: [41176],
};

/** A shared material with warm floodlights that come up after dark; glsl sets float f from kP (place) and kN (facing). */
const floodMats = {}; function flood(src, key, glsl) {
  if (floodMats[key]) return floodMats[key]; const m = src.clone(); m.name = key; m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => { src.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .02) { float f = 0.; ${glsl} totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .58) * f * uNight; }`); };
  return floodMats[key] = m;
}

export function build(k, detail) {
  const { box, cyl, lathe, plate, wallWith, prism, put, copy, mirror, merge, shade, hash, card, around, archPts, skin, rod } = k;
  const far = detail > 0, PI = Math.PI;
  const S0 = 0xcbc3b1, S1 = 0xd5cebe, S2 = 0xbfb7a5, S3 = 0xa8a090, DARK = 0x6f685a, LEAD = 0x858d90, LEAD2 = 0x979ea0, SLATE = 0x5a6067, GLASS = 0x20272d, OAK = 0x3a281a;
  const P = { stone: [], plain: [], roof: [], window: [], paint: [], glow: [], gold: [] }, tone = i => [S0, 0xcfc7b6, 0xc6beac, 0xd1cab9][Math.floor(hash(i, 5) * 4)];
  const wall = (...g) => P.stone.push(...g.flat(5)), trim = (...g) => P.plain.push(...g.flat(5));
  const L0 = 1.05, C1 = 12.3, E1 = 14.9, U0 = 16.3, C2 = 25.6, E2 = 28;           // floor, top of lower order, top of its cornice, foot and top of upper order, top cornice

  /** Drops triangles that mostly look back (-z) or have no area. */
  const cull = (g, lim = -1.5) => { if (Array.isArray(g)) return g.flat(5).map(q => cull(q, lim)); if (g.index) g = g.toNonIndexed(); const p = g.attributes.position.array, keep = []; for (let i = 0; i < p.length; i += 9) { const a = p[i + 3] - p[i], b = p[i + 4] - p[i + 1], c = p[i + 5] - p[i + 2], d = p[i + 6] - p[i], e = p[i + 7] - p[i + 1], h = p[i + 8] - p[i + 2], X = b * h - c * e, Y = c * d - a * h, Z = a * e - b * d, l = Math.hypot(X, Y, Z); if (l > 1e-6 && Z / l > lim) keep.push(i / 9); } if (keep.length * 9 === p.length) return g; for (const n of Object.keys(g.attributes)) { const at = g.attributes[n], s = at.itemSize * 3, o = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let q = 0; q < s; q++) o[j * s + q] = at.array[i * s + q]; }); g.setAttribute(n, new k.THREE.BufferAttribute(o, at.itemSize)); } return g; };
  const bx = (...a) => cull(box(...a), -.9), flat = g => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; };
  const nub = (r, hex, x, y, z, n = 7) => lathe([[0, -r], [r * .85, -r * .52], [r * .98, r * .1], [r * .62, r * .78], [0, r]], hex, n, x, y, z);

  // ---------- the orders
  const leaf = (w, h, r, out) => skin([[-1, 0, 1].map(s => [s * w * .8, 0, r - Math.abs(s) * .03]), [-1, 0, 1].map(s => [s * w, h * .62, r + .03 - Math.abs(s) * .05]), [-1, 0, 1].map(s => [s * w * .75, h, r + out * .7 - Math.abs(s) * .04]), [-1, 0, 1].map(s => [s * w * .35, h * .86, r + out])], S1, { smooth: false });
  /** Round column with a leafy capital (or, for the lower order, a plain ringed one with rosettes). Base at 0. */
  const column = (h, r, rich) => {
    const ch = rich ? r * 2.3 : r * 1.5; if (far) return [lathe([[r * 1.3, 0], [r, r * .6], [r * .86, h - ch], [r * 1.35, h - r * .3], [r * 1.35, h]], S0, 7)];
    const g = [box(r * 2.8, r * .4, r * 2.8, S1, 0, r * .2), lathe([[r * 1.38, r * .4], [r * 1.42, r * .52], [r * 1.36, r * .66], [r * 1.12, r * .74], [r * 1.1, r * .86], [r * 1.24, r * .96], [r * 1.2, r * 1.1], [r * 1.02, r * 1.2], [r, r * 1.5], [r * .985, h * .36], [r * .86, h - ch - .06], [r * .96, h - ch - .02], [r * .96, h - ch + .05], [r * .84, h - ch + .08]], S0, 18)];
    if (rich) { g.push(lathe([[r * .84, h - ch], [r * .9, h - ch * .5], [r * 1.2, h - ch * .13]], S2, 10), box(r * 2.75, ch * .14, r * 2.75, S1, 0, h - ch * .07)); g.push(...put(around(8, 0, () => leaf(r * .3, ch * .42, r * .86, r * .26)), { at: [0, h - ch, 0] }), ...put(around(8, 0, () => leaf(r * .3, ch * .7, r * .88, r * .36), PI / 8), { at: [0, h - ch, 0] })); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; g.push(put(cyl(r * .22, r * .22, r * .24, S1, 7), { at: [Math.sin(a) * r * 1.42, h - ch * .24, Math.cos(a) * r * 1.42], rot: [PI / 2, 0, -a] })); } }
    else { g.push(lathe([[r * .86, h - ch], [r * .88, h - ch * .55], [r * 1.02, h - ch * .5], [r * 1.02, h - ch * .42], [r * 1.26, h - ch * .24]], S1, 16), box(r * 2.6, ch * .24, r * 2.6, S1, 0, h - ch * .12)); g.push(...around(8, r * .87, () => box(.14, .14, .08, S1, 0, h - ch * .76, 0))); } return g;
  };
  const pilaster = (w, h, d, rich) => { const ch = rich ? w * 1.15 : w * .75, g = [bx(w * 1.3, .28, d + .16, S1, 0, .14, d / 2), bx(w * 1.16, .22, d + .08, S1, 0, .39, d / 2), bx(w, h - ch, d, S0, 0, (h - ch) / 2, d / 2)]; if (far) return [bx(w, h, d, S0, 0, h / 2, d / 2), bx(w * 1.25, ch * .8, d + .12, S1, 0, h - ch * .4, d / 2)]; g.push(bx(w * 1.08, .1, d + .06, S1, 0, h - ch, d / 2), bx(w * .96, ch, d, S2, 0, h - ch / 2, d / 2), bx(w * 1.32, ch * .16, d + .2, S1, 0, h - ch * .08, d / 2 + .02)); if (rich) { for (const i of [-1, 0, 1]) g.push(put(leaf(w * .16, ch * .42, d, .16), { at: [i * w * .33, h - ch, 0] })); for (const i of [-.5, .5]) g.push(put(leaf(w * .16, ch * .68, d, .2), { at: [i * w * .64, h - ch, 0] })); for (const i of [-1, 1]) g.push(cyl(w * .13, w * .13, .2, S1, 7, i * w * .55, h - ch * .26, d + .06, PI / 2)); } return g; };

  /** Entablature running along x: parts [[x0, x1, front z], ...]; y foot, h height, m modillion spacing. Back at z = -.4. */
  const entab = (parts, y, h, m = .62) => {
    const g = [], a = h * .3, f = h * .3, c = h - a - f; for (const [x0, x1, z] of parts) {
      const w = x1 - x0, x = (x0 + x1) / 2, lay = (e, y0, y1, hex) => g.push(cull(box(w + e * 2, y1 - y0, z + .4 + e, hex, x, (y0 + y1) / 2, (z + e - .4) / 2), -.9));
      lay(0, y, y + a * .45, S0); lay(.05, y + a * .45, y + a * .86, S1); lay(.13, y + a * .86, y + a, S1); lay(-.02, y + a, y + a + f, 0xc6beac); lay(.1, y + a + f, y + a + f + c * .18, S1);
      if (!far) { const n = Math.max(1, Math.round(w / m)); for (let i = 0; i < n; i++) g.push(bx(.24, c * .22, .46, S1, x + (i + .5 - n / 2) * w / n, y + a + f + c * .32, z + .28)); } lay(.55, y + a + f + c * .44, y + a + f + c * .72, S1); lay(.68, y + a + f + c * .72, y + h, S2);
    } return g;
  };
  const post = (w, h, x, y, z) => lathe([[w * .62, 0], [w * .78, h * .28], [w * .4, h * .62], [w * .6, h]], S0, 6, x, y, z);
  const balus = (x0, x1, y, z, posts = []) => { const w = x1 - x0, x = (x0 + x1) / 2, g = [bx(w, .2, .42, S1, x, y + .1, z), box(w, .2, .46, S1, x, y + 1.1, z)]; if (far) g.push(box(w, .9, .16, S3, x, y + .6, z)); else for (let i = 0, n = Math.round(w / .4); i < n; i++) g.push(post(.17, .82, x0 + (i + .5) * w / n, y + .2, z)); for (const p of posts) g.push(box(.8, 1.35, .66, S0, p, y + .66, z), box(.95, .14, .8, S1, p, y + 1.38, z)); return g; };
  const urn = (s, x, y, z) => lathe([[.2, 0], [.26, .1], [.1, .3], [.36, .7], [.42, 1], [.3, 1.15], [.36, 1.25], [.16, 1.5], [.1, 1.75], [0, 1.95]].map(p => p.map(v => v * s)), S1, far ? 6 : 10, x, y, z);

  /** A robed figure, h metres tall. */
  const figure = (h, arms = 1) => { const s = h / 2.4, g = [lathe([[.5, 0], [.44, .3], [.36, .9], [.33, 1.3], [.4, 1.62], [.36, 1.84], [.13, 1.98], [.12, 2.05]], S1, far ? 5 : 10), nub(.19, S1, 0, 2.2, .03, 9)]; if (!far) { for (const e of [-1, 1]) g.push(rod([e * .36, 1.76, 0], [e * .5, 1.36, .12], .12, S1, .1, 6), rod([e * .5, 1.36, .12], arms ? [e * .56, 1.05, .46] : [e * .1, 1.5, .4], .1, S1, .07, 6)); g.push(skin([[-.3, 2.3, -.02], [-.26, 2.1, -.2], [-.52, 1.6, -.24], [-.55, .2, -.42]].map(([x, y, z]) => [[x, y, z + .06], [0, y + (y > 2.2 ? .15 : 0), z - .1], [-x, y, z + .06]]).reverse(), S1)); g.push(lathe([[.17, 0], [.2, .12], [.16, .14]], S1, 8, 0, 2.34, .02)); } return put(g, { scale: s }); };
  const pane = (w, h, x, y, z, rise = 'round') => put(plate(archPts(w, h, rise, 10), .02, GLASS), { at: [x, y, z] });
  const bars = (w, h, x, y, z, n = 3, m = 5) => { const g = []; if (far) return g; for (let i = 1; i < n; i++) g.push(bx(.07, h - (Math.abs(i / n - .5) * w * .5), .07, DARK, x - w / 2 + i * w / n, y + h / 2 - Math.abs(i / n - .5) * w * .25, z)); for (let j = 1; j < m; j++) g.push(bx(w, .06, .07, DARK, x, y + j * (h - w / 2) / (m - 1), z)); return g; };
  const arch = (w, sp, t, d, x, y, z, hex = S1, foot = 0) => { const n = far ? 6 : 14, r = w / 2, o = [], q = []; if (foot) { o.push([r + t, -foot]); q.push([r, -foot]); } for (let i = 0; i <= n; i++) { const a = i / n * PI; o.push([Math.cos(a) * (r + t), sp + Math.sin(a) * (r + t)]); q.push([Math.cos(a) * r, sp + Math.sin(a) * r]); } if (foot) { o.push([-r - t, -foot]); q.push([-r, -foot]); } return cull(put(plate([...o, ...q.reverse()], d, hex), { at: [x, y, z] }), -.9); };
  const tri = (w, h, d, x, y, z) => { const g = [cull(put(plate([[-w / 2, 0], [w / 2, 0], [0, h]], d * .4, S2), { at: [x, y, z + d * .2] }), -.9), bx(w + .5, .16, d + .2, S1, x, y, z + d / 2)], L = Math.hypot(w / 2 + .25, h), a = Math.atan2(h, w / 2 + .25); for (const s of [-1, 1]) g.push(put(box(L, .2, d + .2, S1), { at: [x + s * (w / 4 + .06), y + h / 2 + .1, z + d / 2], rot: [0, 0, -s * a] })); return g; };

  // ================= the front: lower storey, five bays
  const PAIR = [3.05, 4.75, 9.55, 11.25], W = 39.8, CW = 24.6, door = { w: 4.3, h: 9.1 }, sd = { w: 3.05, h: 7.4 }, sx = 7.15;
  const dirt = g => shade(g, (x, y, z, c) => c.multiplyScalar((y < 1.6 ? .86 : 1) * (z < -.8 ? .72 : 1)));
  wall(dirt(put(wallWith(CW, E1 - .3, 1.3, S0, [{ x: 0, y: L0, ...door }, ...[-1, 1].map(s => ({ x: s * sx, y: L0, ...sd }))]), { at: [0, 0, -.65] })));
  for (const s of [-1, 1]) { const q = s * (CW / 2 + (W - CW) / 4), w = (W - CW) / 2, g = wallWith(w, E1 - .3, 1, S0, [{ x: -s * .35, y: 3.2, w: 2.5, h: 5.6 }]); wall(dirt(put(g, { at: [q, 0, -1.1] }))); const nx = q - s * .35; trim(put(plate(archPts(2.5, 5.6), .1, 0x8d8575), { at: [nx, 3.2, -1.5] }));
    trim(arch(2.5, 4.35, .32, .26, nx, 3.2, -.52, S1, 0), bx(3.9, .3, .8, S1, nx, 3.05, -.35), tri(4.1, 1.25, .5, nx, 9.75, -.6), bx(4.2, .55, .4, S1, nx, 9.4, -.45)); for (const e of [-1, 1]) trim(put(pilaster(.42, 6, .22, 0), { at: [nx + e * 1.78, 3.2, -.6] })); if (!far) trim(bx(.9, .8, .3, S2, nx, 2.4, -.5));
    if (!far) for (let c = 0; c < 21; c++) { const y = 1.5 + c * .52; for (const [a, b] of [[CW / 2, Math.abs(nx) - 2.15], [Math.abs(nx) + 2.15, W / 2]]) if (b - a > .15 && y < 11.6) wall(bx(b - a, .44, .1, tone(c * 3 + s), s * (a + b) / 2, y, -.56)); }                                               // channelled masonry
    for (const x of [W / 2 - .75, W / 2 - 2.35]) trim(put(pilaster(1.15, C1 - 2.3, .4, 0), { at: [s * x, 2.3, -.6] })); trim(put(pilaster(1.15, C1 - 2.3, .4, 0), { at: [s * (CW / 2 + .75), 2.3, -.6] }));
    wall(bx(w, 1.3, 1, S3, q, .65, -.35), bx(w, .3, 1.25, S1, q, 1.45, -.3), bx(3.2, .72, .7, S2, s * (W / 2 - 1.55), 1.95, -.25)); }
  for (const s of [-1, 1]) {
    for (const x of PAIR) { trim(...put(column(C1 - 2.3, .6, 0), { at: [s * x, 2.3, .78] }), put(pilaster(1.05, C1 - 2.3, .2, 0), { at: [s * x, 2.3, 0] })); }
    for (const x of [3.9, 10.4]) { wall(box(3.3, 1.9, 1.72, S3, s * x, .95, .72)); trim(box(3.5, .22, 1.9, S1, s * x, .4, .72), box(3.55, .26, 1.95, S1, s * x, 2.18, .72)); if (!far) trim(bx(2.6, 1.1, .1, S2, s * x, 1.25, 1.59)); }
    trim(arch(sd.w, sd.h - sd.w / 2, .36, .3, s * sx, L0, .08), arch(sd.w - .02, sd.h - sd.w / 2, .16, 1, s * sx, L0, -.5, S2, 0), bx(.5, .8, .5, S1, s * sx, L0 + sd.h + .3, .2), bx(2.9, 1.5, .16, S2, s * sx, 10.6, .02), bx(2.4, 1, .2, S1, s * sx, 10.6, .05), bx(3.2, .2, .4, S1, s * sx, 11.45, .1)); if (!far) trim(bx(.5, .3, .5, S1, s * (sx - sd.w / 2 - .2), L0 + sd.h - sd.w / 2, .1), bx(.5, .3, .5, S1, s * (sx + sd.w / 2 + .2), L0 + sd.h - sd.w / 2, .1));
    if (!far) for (const [e, x] of [[-1, -1], [1, 1]]) if (s === e) trim(cull(put(plate([[0, 0], [1.5, .3], [1.7, 2], [.9, 1.6], [.35, .8]], .16, S1), { at: [x * 1.5, 8.6, .08], scale: [x, 1, 1] }), 2));
  }
  trim(arch(door.w, door.h - door.w / 2, .5, .4, 0, L0, .12), arch(door.w - .02, door.h - door.w / 2, .2, 1, 0, L0, -.5, S2, 0), bx(.8, 1.3, .8, S1, 0, L0 + door.h + .45, .3)); for (const s of [-1, 1]) trim(bx(.72, .4, .7, S1, s * (door.w / 2 + .28), L0 + door.h - door.w / 2 - .1, .1));
  // porch behind the arches: back wall, vault in shadow, oak doors, lanterns
  wall(put(plate([[-CW / 2, 0], [CW / 2, 0], [CW / 2, 13], [-CW / 2, 13]], .3, S2, [[-1.6, 0, 3.2, 6], [-1, 1, 2.1, 4.4]].slice(0, 1).map(() => archPts(3, 6.2).map(([x, y]) => [x, y + L0]))), { at: [0, 0, -5] }), box(CW, .3, 4, S3, 0, 11, -3.2), box(CW, .12, 5.2, 0x9c968a, 0, L0 - .06, -2.6)); for (const s of [-1, 1]) wall(box(.4, 13, 4, S2, s * CW / 2, 6.5, -3.2));
  for (const [x, w, h] of [[0, 3, 5.2], [-sx, 2.1, 4.4], [sx, 2.1, 4.4]]) { P.paint.push(bx(w, h, .12, OAK, x, L0 + h / 2, -4.78)); trim(bx(w + .7, .4, .3, S1, x, L0 + h + .2, -4.7), bx(.35, h, .2, S1, x - w / 2 - .17, L0 + h / 2, -4.75), bx(.35, h, .2, S1, x + w / 2 + .17, L0 + h / 2, -4.75)); if (!far) { for (const e of [-1, 1]) for (const [y, t] of [[.2, .28], [.6, .36]]) P.paint.push(bx(w * .36, h * t, .08, 0x4a3422, x + e * w * .24, L0 + h * (y + .04), -4.68)); P.paint.push(bx(.06, h, .1, 0x1d140d, x, L0 + h / 2, -4.69)); } P.glow.push(nub(.26, 0xffd9a0, x, 7.6, -2.6, 7)); if (!far) P.paint.push(box(.03, 3.2, .03, 0x15120e, x, 9.4, -2.6)); }
  // steps down to the drive
  for (let i = 0; i < 6; i++) wall(box(CW - 1 + (far ? 0 : 0), .175, 2.35 - i * .3, i % 2 ? S2 : S3, 0, .0875 + i * .175, .95 - i * .15 + .0));

  // lower entablature: breaks forward over each pair of columns
  const brk = [[-W / 2, -CW / 2, -.12], [CW / 2, W / 2, -.12], [-CW / 2, CW / 2, .22], ...[-1, 1].flatMap(s => [3.9, 10.4].map(x => [s * x - 1.6, s * x + 1.6, 1.3]))]; trim(entab(brk, C1, E1 - C1));
  // attic plinth between the storeys
  wall(bx(CW, U0 - E1 + .2, 1, S0, 0, (U0 + E1) / 2 - .1, -.1)); for (const s of [-1, 1]) { for (const x of [3.9, 10.4]) { wall(box(3.1, U0 - E1, 1.75, S0, s * x, (U0 + E1) / 2, .3)); trim(box(3.3, .2, 1.95, S1, s * x, U0 - .1, .3)); } trim(...balus(s > 0 ? 5.5 : -8.8, s > 0 ? 8.8 : -5.5, E1, .55)); trim(...balus(s > 0 ? CW / 2 : -W / 2, s > 0 ? W / 2 : -CW / 2, E1, -.4, [s * (W / 2 - .5), s * (W / 2 - 3.2)]), urn(1.05, s * (W / 2 - .5), E1 + 1.45, -.4), urn(1.05, s * (W / 2 - 3.2), E1 + 1.45, -.4)); } trim(...balus(-2.3, 2.3, E1, .55));

  // ================= upper storey, three bays under the pediment
  const UW = 23.8, uh = C2 - U0; wall(dirt(put(wallWith(UW, E2 - E1 - .2, 1, S0, [{ x: 0, y: U0 + .9 - E1, w: 3.5, h: 6.6 }, ...[-1, 1].map(s => ({ x: s * sx, y: U0 + 1.2 - E1, w: 1.9, h: 4.6 }))]), { at: [0, E1, -.5] })));
  P.window.push(pane(3.5, 6.6, 0, U0 + .9, -.6)); trim(...bars(3.5, 6.6, 0, U0 + .9, -.52, 5, 7)); trim(arch(3.5, 4.85, .4, .3, 0, U0 + .9, .1), bx(4.9, .3, .8, S1, 0, U0 + .8, .25)); for (const s of [-1, 1]) trim(put(pilaster(.4, 5, .24, 0), { at: [s * 2.12, U0 + .9, 0] }));
  { const c = []; for (let i = 0; i <= 10; i++) { const a = PI * (.2 + .6 * i / 10); c.push([Math.cos(a) * 3, Math.sin(a) * 3 - 1.76]); } trim(cull(put(plate([...c, [-2.43, -.25], [2.43, -.25]], .6, S1), { at: [0, U0 + 7.95, .3] }), -.9)); if (!far) trim(nub(.4, S2, 0, U0 + 8.25, .55, 8), bx(1.6, .2, .3, S2, 0, U0 + 8.05, .6)); }
  for (const s of [-1, 1]) {
    for (const x of PAIR) trim(...put(column(uh, .52, 1), { at: [s * x, U0, .42] }), put(pilaster(.92, uh, .14, 0), { at: [s * x, U0, 0] }));
    trim(put(plate(archPts(1.9, 4.6), .1, 0x8d8575), { at: [s * sx, U0 + 1.2, -.75] }), arch(1.9, 3.65, .28, .26, s * sx, U0 + 1.2, .08), bx(2.9, .26, .7, S1, s * sx, U0 + 1.08, .2), tri(3, .85, .36, s * sx, U0 + 6.45, 0), bx(2.4, 1.1, .14, S2, s * sx, U0 + 8.35, .02)); if (!far) for (const e of [-1, 1]) trim(put(pilaster(.3, 4.9, .16, 0), { at: [s * sx + e * 1.32, U0 + 1.2, 0] }));
    // the great scroll that joins the wide storey to the narrow one
    const pts = [[11.9, E1 + .2], [18.3, E1 + .2], [18.3, E1 + 1]]; const N = far ? 8 : 20; for (let i = 0; i <= N; i++) { const t = i / N; pts.push([18.1 - 5 * Math.pow(Math.sin(t * PI / 2), .82), E1 + 1.2 + 7.9 * Math.pow(1 - Math.cos(t * PI / 2), .92)]); } pts.push([11.9, E1 + 9.3]);
    wall(put(plate(pts, .9, S0), { at: [0, 0, -.55], scale: [s, 1, 1] })); if (!far) { const line = pts.slice(3, -1); for (let i = 0; i < line.length - 1; i++) { const [a, b] = line[i], [c, d] = line[i + 1], l = Math.hypot(c - a, d - b); trim(put(box(l + .06, .3, 1.2, S1), { at: [s * (a + c) / 2, (b + d) / 2, -.5], rot: [0, 0, s * Math.atan2(d - b, c - a)] })); } }
    trim(put(cyl(.85, .85, 1.2, S1, far ? 8 : 18), { at: [s * 17.4, E1 + 1.55, -.5], rot: [PI / 2, 0, 0] }), put(cyl(.42, .42, 1.3, S2, far ? 6 : 14), { at: [s * 17.4, E1 + 1.55, -.48], rot: [PI / 2, 0, 0] }), put(cyl(.55, .55, 1.2, S1, far ? 6 : 14), { at: [s * 12.9, E1 + 9, -.5], rot: [PI / 2, 0, 0] }));
  }
  trim(entab([[-UW / 2, UW / 2, .16], ...[-1, 1].flatMap(s => [3.9, 10.4].map(x => [s * x - 1.5, s * x + 1.5, .92]))], C2, E2 - C2, .56));
  // pediment, with the block for the papal arms that was never carved
  const PH = 4.5, PW = UW + .9; wall(put(plate([[-PW / 2, 0], [PW / 2, 0], [0, PH]], .9, S0), { at: [0, E2, -.35] })); { const L = Math.hypot(PW / 2 + .5, PH), a = Math.atan2(PH, PW / 2 + .5); for (const s of [-1, 1]) { trim(put(box(L, .34, 1.9, S1), { at: [s * (PW / 4 + .1), E2 + PH / 2 + .25, .15], rot: [0, 0, -s * a] }), put(box(L, .26, 1.5, S2), { at: [s * (PW / 4 + .05), E2 + PH / 2 - .02, .05], rot: [0, 0, -s * a] })); if (!far) for (let i = 1; i < 20; i++) { const t = i / 20; trim(put(box(.26, .2, .5, S1), { at: [s * (PW / 2 + .2) * (1 - t), E2 + PH * t - .28, .45], rot: [0, 0, -s * a] })); } } } trim(bx(2.6, 2.2, .5, S2, 0, E2 + 1.6, .2), bx(3.4, .3, .7, S1, 0, E2 + .4, .2));
  trim(box(2.4, 1.1, 1.8, S1, 0, E2 + PH + .55, -.2), box(1.7, .7, 1.4, S0, 0, E2 + PH + 1.4, -.2), ...put(figure(3.5, 1), { at: [0, E2 + PH + 1.75, -.2] })); for (const s of [-1, 1]) trim(box(1.3, 1.3, 1.3, S0, s * (PW / 2 - .4), E2 + .6, -.3), urn(1.15, s * (PW / 2 - .4), E2 + 1.2, -.3));

  // ================= body: chapels low round the edge, tall nave, transepts and sanctuary
  const RING = [[-18.3, -84.3], [-14.7, -86.9], [-9.5, -84.3], [-5.8, -87.2], [-2.6, -88.4], [.4, -88.9], [3.2, -88.6], [6.4, -87.6], [9.8, -85.5], [13.2, -82.4], [18.2, -80], [18.2, -78.6], [19.7, -78.6], [19.9, -1.1], [12.4, -1.1], [12.4, -5.2], [-12.4, -5.2], [-12.4, -1.1], [-19.9, -1.1], [-19.9, -20.4], [-21.6, -21.6], [-22.3, -22.7], [-21.9, -26.1], [-21.1, -27.2], [-19.9, -28], [-19.3, -56.4], [-22.5, -56.6], [-22.2, -68.2], [-18.6, -68.1]], TOPY = 13.6;
  wall(shade(prism(RING, 0, TOPY, S0), (x, y, z, c) => c.multiplyScalar(y < 1 ? .86 : 1)), prism(RING.map(([x, z]) => [x * .93, -42 + (z + 42) * .965]), TOPY, TOPY + .25, 0x7c8084));
  const edge = (p, q, full) => {                                                   // one outer wall, seen from outside with p on the left
    const w = Math.hypot(q[0] - p[0], q[1] - p[1]), g = [bx(w, 1.2, .3, S3, 0, .6, .08), bx(w + .3, .45, .6, S1, 0, TOPY - .5, .2), bx(w + .5, .3, 1, S2, 0, TOPY - .12, .36), bx(w, .3, .3, S1, 0, 9.9, .1)], win = [], n = full ? Math.max(1, Math.round(w / 6.4)) : 0;
    if (full) { for (let i = 0; i <= n; i++) g.push(put(pilaster(1, 8.6, .3, 0), { at: [(i / n - .5) * (w - 1.3), 1.2, 0] })); for (let i = 0; i < n; i++) { const x = ((i + .5) / n - .5) * (w - 1.3); win.push(pane(2, 4.2, x, 4.2, .06)); g.push(arch(2, 3.2, .3, .3, x, 4.2, .1), ...bars(2, 4.2, x, 4.2, .1, 3, 5), bx(2.9, .22, .5, S1, x, 4.1, .15), bx(3.2, 1.6, .1, S2, x, 11.4, .03)); } g.push(...balus(-w / 2, w / 2, TOPY, .1, Array.from({ length: n + 1 }, (_, i) => (i / n - .5) * (w - .9)))); }
    const t = { at: [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], rot: [0, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), 0] }; trim(...put(g.flat(5), t)); P.window.push(...put(win, t)); };
  edge([19.9, -1.1], [19.7, -78.6], true); edge([-19.9, -20.4], [-19.9, -1.1], true); edge([-19.3, -56.4], [-19.9, -28], true); edge([-22.2, -68.2], [-22.5, -56.6], true); edge([18.2, -80], [13.2, -82.4]); edge([13.2, -82.4], [9.8, -85.5]); edge([9.8, -85.5], [3.2, -88.6]); edge([3.2, -88.6], [-5.8, -87.2]); edge([-5.8, -87.2], [-9.5, -84.3]);
  const NH = 24.6, CZ = -60, tall = (x0, x1, z0, z1) => { wall(box(x1 - x0, NH, z1 - z0, S0, (x0 + x1) / 2, NH / 2, (z0 + z1) / 2)); trim(box(x1 - x0 + .7, .4, z1 - z0 + .7, S1, (x0 + x1) / 2, NH - .5, (z0 + z1) / 2), box(x1 - x0 + 1.4, .35, z1 - z0 + 1.4, S2, (x0 + x1) / 2, NH, (z0 + z1) / 2)); };
  tall(-10.2, 10.2, -51, -5.3); wall(box(20.4, NH - 11.2, 4.6, S0, 0, (NH + 11.2) / 2, -3.2), box(25, 2.6, 4.2, S0, 0, 12.5, -3.2)); trim(box(21.8, .35, 5, S2, 0, NH, -3.4)); tall(-18.5, 18.5, -69, -51.2); tall(-9.6, 9.6, -82, -69.2);
  P.roof.push(put(k.roof(50, 21, 5, SLATE), { at: [0, NH + .15, -26], rot: [0, PI / 2, 0] }), k.roof(37.4, 18.4, 4.6, SLATE).translate(0, NH + .15, CZ), put(k.roof(14, 20, 4.8, SLATE, 'hip'), { at: [0, NH + .15, -75.5], rot: [0, 0, 0] }));
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { const z = -7.5 - i * 7.6, r = 1.9, half = []; const n = far ? 5 : 10; for (let j = 0; j <= n; j++) half.push([Math.cos(j / n * PI) * r, Math.sin(j / n * PI) * r]); const t = { at: [s * 10.2, 18.6, z], rot: [0, s * PI / 2, 0] }; P.window.push(put(plate(half, .06, GLASS), t)); trim(...put([arch(r * 2, 0, .35, .3, 0, 0, .1), bx(r * 2 + 1, .25, .5, S1, 0, -.1, .15), ...(far ? [] : [bx(.18, 1.8, .2, S1, -.65, .9, .08), bx(.18, 1.8, .2, S1, .65, .9, .08)])], t));
      const zz = z + 3.8; wall(put(plate([[0, 0], [8.4, 0], [8.2, 1.2], [5.6, 2], [2.8, 4], [1.2, 6.8], [0, 7.4]], .9, S0), { at: [s * 10.2, TOPY, zz], scale: [s, 1, 1] })); }
    const t = { at: [s * 18.5, 0, CZ], rot: [0, s * PI / 2, 0] }, g = [...tri(18, 4.2, .6, 0, NH, 0), arch(5, 0, .5, .4, 0, 18, .1), bx(6, .3, .6, S1, 0, 17.9, .15)]; for (const e of [-1, 1]) g.push(...put(pilaster(1.2, 9.6, .3, 0), { at: [e * 7.6, 14.6, 0] }), ...put(pilaster(1.2, 9.6, .3, 0), { at: [e * 4.6, 14.6, 0] })); trim(...put(g.flat(5), t)); const h = []; for (let j = 0; j <= 10; j++) h.push([Math.cos(j / 10 * PI) * 2.5, Math.sin(j / 10 * PI) * 2.5]); P.window.push(put(plate(h, .06, GLASS), { ...t, at: [s * 18.5, 18, CZ] })); }

  // ================= dome: square base, round drum with eight windows between paired columns, ribbed lead shell, baroque lantern
  const D = { stone: [], plain: [], roof: [], window: [], gold: [] }, R = 8.7, D0 = 29.2, D1 = 36.6, seg = far ? 16 : 40; D.stone.push(box(20, 4, 18.6, S0, 0, 27, 0), lathe([[R + 1.7, 28.8], [R + 1.7, D0 + .3], [R + .3, D0 + .5], [R, D0 + .6], [R, D1]], S0, seg)); D.plain.push(box(20.6, .4, 19.2, S1, 0, 28.9, 0));
  const ent = [[R, D1 - .2], [R + .75, D1], [R + .8, D1 + .5], [R + .7, D1 + .55], [R + .7, D1 + 1], [R + 1.35, D1 + 1.25], [R + 1.45, D1 + 1.6], [R + .3, D1 + 1.7], [R + .2, D1 + 3], [R + .5, D1 + 3.15], [R + .5, D1 + 3.4], [R - .2, D1 + 3.5]]; D.plain.push(flat(lathe(ent, S1, seg)));
  D.plain.push(...around(8, R, () => { const g = [arch(1.9, 3.3, .3, .5, 0, D0 + 1.7, .05), bx(2.9, .25, .7, S1, 0, D0 + 1.6, .15), ...tri(3, .8, .5, 0, D0 + 6.35, -.05)]; return g.flat(5); }), ...around(16, R + .42, i => far ? [lathe([[.36, D0 + .6], [.32, D1]], S0, 5)] : put(column(D1 - D0 - .7, .36, 1), { at: [0, D0 + .7, 0] }), PI / 16)); D.window.push(...around(8, R + .03, () => pane(1.9, 4.25, 0, D0 + 1.7, 0))); if (!far) D.plain.push(...around(8, R + .1, () => bars(1.9, 4.25, 0, D0 + 1.7, 0, 3, 5)));
  if (!far) D.plain.push(...around(48, R + 1, () => bx(.24, .24, .5, S1, 0, D1 + 1.12, 0))); D.plain.push(...around(8, R + .55, () => far ? [] : [urn(.8, 0, D1 + 1.65, .2)], PI / 8));
  const Y0 = D1 + 3.4, DH = 9.8, prof = t => [Math.cos(t * 1.36) * (R - .1), Math.sin(t * 1.36) / Math.sin(1.36) * DH], n = far ? 6 : 14, shell = []; for (let i = 0; i <= n; i++) { const [a, b] = prof(i / n); shell.push([a, Y0 + b]); } D.roof.push(lathe(shell, LEAD, seg));
  D.roof.push(...around(16, 0, () => { const o = [], q = [], N = far ? 5 : 12; for (let i = 0; i <= N; i++) { const [a, b] = prof(i / N * .985); o.push([a + .24 * Math.cos(i / N), Y0 + b + .26 * Math.sin(i / N * 1.4)]); q.push([a - .3, Y0 + b - .1]); } return put(plate([...o, ...q.reverse()], .42, LEAD2), { rot: [0, -PI / 2, 0] }); }, PI / 16));
  if (!far) D.roof.push(...around(8, 0, () => { const [a, b] = prof(.36); return [put(box(1.1, 1.35, 1.3, LEAD2), { at: [0, Y0 + b + .1, a - .25] }), ...tri(1.3, .5, .9, 0, Y0 + b + .8, a - .45).map(g => g)]; })), D.window.push(...around(8, 0, () => { const [a, b] = prof(.36); return card(.7, .95, 0, Y0 + b + .1, a + .42); }).map(g => shade(g, (x, y, z, c) => c.set(GLASS))));
  // lantern: ring, eight open bays with columns and little scrolls, bell-shaped cap, ball and cross; 61 m in all
  const T = Y0 + DH; D.plain.push(lathe([[2.5, -.5], [2.7, -.2], [2.7, .1], [2.2, .3], [2.1, .9], [2.3, 1]], S1, far ? 10 : 24, 0, T, 0), ...(far ? [cyl(1.25, 1.25, 3.4, S2, 8, 0, T + 2.7, 0)] : [cyl(.85, .85, 3.4, DARK, 10, 0, T + 2.7, 0), ...around(8, 1.35, () => column(3.4, .17, 0).map(g => g.translate(0, T + 1, 0)), PI / 8), ...around(8, 0, () => cull(put(plate([[1.5, 0], [2.35, 0], [2.3, .5], [1.9, .8], [1.75, 1.7], [1.95, 2.2], [1.5, 2.4]], .26, S1), { at: [0, T + 1, 0], rot: [0, -PI / 2, 0] }), 2 - 4), PI / 8), ...around(8, 1.62, () => arch(.75, 0, .14, .24, 0, T + 3.9, -.2)) ]), lathe([[1.6, 4.35], [1.75, 4.45], [1.75, 4.65], [2.05, 4.8], [2.05, 5], [1.5, 5.1]], S1, far ? 10 : 24, 0, T, 0));
  D.roof.push(lathe([[1.55, 5.05], [1.5, 5.5], [1.2, 6], [.7, 6.45], [.42, 6.9], [.36, 7.5], [.5, 7.65], [.2, 7.9]], LEAD, far ? 8 : 16, 0, T, 0)); D.gold.push(nub(.42, 0xd8a93e, 0, T + 8.25, 0, far ? 7 : 12), box(.14, 2.5, .14, 0xd8a93e, 0, T + 9.8, 0), box(1.3, .14, .14, 0xd8a93e, 0, T + 10.25, 0)); if (!far) D.plain.push(...around(8, 1.75, () => [urn(.42, 0, T + 4.95, 0)], PI / 8));
  for (const s in D) P[s].push(...put(D[s].flat(5), { at: [0, 0, CZ] }));

  // ================= onto the map, with light on the front and the dome after dark
  const f = v => v.toFixed(4), G = {}; for (const s in P) { const l = P[s].flat(6); if (l.length) G[s] = merge(put(l.map(g => cull(g, -2)), { at: [OX, 0, OZ], rot: [0, A, 0] })); }
  const M = k.materials(), lit = ['stone', 'plain', 'roof'].map(s => { const geo = G[s]; delete G[s]; return { geo, mat: flood(M[s], 'bo-' + s, `vec2 q = kP.xz - vec2(${f(OX)}, ${f(OZ)}); float x = q.x * ${f(CA)} - q.y * ${f(SA)}, z = q.x * ${f(SA)} + q.y * ${f(CA)}, y = kP.y, face = kN.x * ${f(SA)} + kN.z * ${f(CA)};
    f = smoothstep(-2.6, -1., z) * (.12 + .26 * exp(-max(y - 2., 0.) * .1)) * (.4 + .6 * max(face, 0.)); f = max(f, smoothstep(-5.5, -4., z) * step(z, -1.2) * step(y, 11.) * .22);
    float dm = step(length(vec2(x, z + 60.)), 11.) * smoothstep(28.8, 30., y); f = max(f, dm * (.1 + .16 * exp(-max(y - 30., 0.) * .1) + .14 * smoothstep(48., 51., y))); f *= 1. - smoothstep(.6, 1., kN.y) * .7;`) }; });
  return { parts: G, extra: lit };
}
