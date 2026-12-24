// Millbank Tower, Ronald Ward and Partners 1963, as it stood before the rebuilding: two bulging fronts, two hollow ones, and steel mullions
// running unbroken from podium to crown. Built straight on the map axes (x east, z south), so the plan points below are the real ones.
export const meta = {
  id: 'millbank_tower', name: 'Millbank Tower',
  about: 'Finished in 1963 for the engineering firm Vickers, two of its sides curve outwards and the other two curve in.',
  kind: 'landmark',
  at: [51.4915, -0.1257],
  replaces: [65, 5028],
};

export function build(k, detail) {
  const { box, cyl, prism, put, merge, shade, hash, card } = k, far = detail > 0, PI = Math.PI, P = { metal: [], window: [], glass: [], plain: [], roof: [], stone: [], glow: [], matte: [] };
  const FL = 10 / 3, ST = 0xaab1b3, ST2 = 0x8d9698, SP = 0x64777d, GL = 0x1d2b30, CON = 0xb9b7ae, Y0 = FL * 3, YT = FL * 33, TOP = 118;      // floors sit on multiples of 3.33 m, like the lit windows
  const tint = (g, hex) => shade(g, (x, y, z, c) => c.set(hex));
  /** a quad standing on the segment p-q, facing outwards (p to q runs left to right as you face it) */
  const quad = (p, q, y0, y1, hex, d = 0) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ry = Math.atan2(-(q[1] - p[1]), q[0] - p[0]); return put(tint(card(L, y1 - y0), hex), { at: [(p[0] + q[0]) / 2 + Math.sin(ry) * d, (y0 + y1) / 2, (p[1] + q[1]) / 2 + Math.cos(ry) * d], rot: [0, ry, 0] }); };
  const trim = (g, f) => { const N = g.attributes.normal.array, keep = []; for (let i = 0; i < N.length / 9; i++) if (f(N[i * 9], N[i * 9 + 1], N[i * 9 + 2])) keep.push(i); for (const n of Object.keys(g.attributes)) { const at = g.attributes[n], s = at.itemSize * 3, o = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let q = 0; q < s; q++) o[j * s + q] = at.array[i * s + q]; }); g.setAttribute(n, new k.THREE.BufferAttribute(o, at.itemSize)); } return g; };
  const fin = (w, h, d, hex) => trim(box(w, h, d, hex), (x, y, z) => z > .5 || Math.abs(x) > .5);
  const curve = (a, m, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, c = [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2], u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
  /** mullions every s metres along a line of points */
  const fins = (pts, s, y0, y1, w, d, hex) => { const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), L = seg.reduce((a, b) => a + b, 0), n = Math.round(L / s); for (let i = 0; i <= n; i++) { let t = i / n * L * .99999, j = 0; while (j < seg.length - 1 && t > seg[j]) t -= seg[j++]; const p = pts[j], q = pts[j + 1], f = t / seg[j], ry = Math.atan2(-(q[1] - p[1]), q[0] - p[0]); P.metal.push(put(fin(w, y1 - y0, d, hex), { at: [p[0] + (q[0] - p[0]) * f + Math.sin(ry) * d / 2, (y0 + y1) / 2, p[1] + (q[1] - p[1]) * f + Math.cos(ry) * d / 2], rot: [0, ry, 0] })); } };

  // ---------- the tower: anticlockwise seen from above with south at the bottom, that is left to right for someone outside
  const SW = [-33.4, -73.4], SE = [-.2, -65.1], NE = [7, -93.9], NW = [-25.4, -101.3], n = far ? 5 : 12;
  const S = curve(SW, [-17.5, -64.7], SE, n), E = curve(SE, [.5, -80], NE, n), N = curve(NE, [-6.9, -101.7], NW, n), W = curve(NW, [-26.2, -86.9], SW, n), faces = [S, E, N, W], ring = [...S, ...E.slice(1), ...N.slice(1), ...W.slice(1, -1)];
  const inset = (R, d) => { const m = R.length; return R.map((p, i) => { const a = R[(i + m - 1) % m], b = R[(i + 1) % m], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z); return [p[0] + z / l * d, p[1] - x / l * d]; }); };
  faces.forEach((F, f) => {
    for (let i = 0; i < F.length - 1; i++) { const p = F[i], q = F[i + 1]; P.window.push(quad(p, q, Y0, YT, GL)); for (let j = 3; j <= 33; j++) { const y = j * FL; P.glass.push(quad(p, q, y - .35, y + .75, f % 2 ? 0x687b82 : 0x718389, .05)); if (!far) P.metal.push(put(trim(box(Math.hypot(q[0] - p[0], q[1] - p[1]), .07, .14, ST2), (x, y, z) => z > .5 || y > .5), { at: [(p[0] + q[0]) / 2, y + .78, (p[1] + q[1]) / 2], rot: [0, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), 0] })); } }
    fins(F, far ? 2.6 : 1.3, Y0, TOP - 1.3, far ? .2 : .13, far ? .3 : .34, ST);
  });
  // open crown: the mullions run on past a set-back plant floor to a thin roof slab
  { const core = inset(ring, 2.6); P.plain.push(prism(core, YT, TOP - 1, 0x73787a), prism(inset(ring, -.45), TOP - 1.3, TOP - .35, 0xb5b9b8), prism(ring, YT - .1, YT + .25, ST2)); P.roof.push(prism(inset(ring, .5), TOP - .35, TOP - .25, 0x6d7173)); if (!far) P.metal.push(...faces.flatMap(F => F.slice(1).map((q, i) => { const p = F[i]; return put(box(Math.hypot(q[0] - p[0], q[1] - p[1]), .16, .12, ST2), { at: [(p[0] + q[0]) / 2, YT + 3.6, (p[1] + q[1]) / 2], rot: [0, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), 0] }); }))); }
  P.plain.push(box(12, 3, 9, 0x8b8f8f, -13, TOP + 1.1, -83)); for (const [x, z, h] of [[-13, -83, 13], [-9, -85, 9], [-17, -81, 8], [-20, -87, 5], [-6, -79, 5]]) P.metal.push(cyl(.05, .14, h, 0x9aa0a2, far ? 4 : 7, x, TOP + h / 2 + (Math.abs(x + 13) < 5 ? 2.4 : -.3), z)); if (!far) for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; P.plain.push(cyl(.35, .35, .3, 0xd5d8d6, 10, -13 + Math.cos(a) * 7, TOP + 1.4, -83 + Math.sin(a) * 5.4, 0, -a, PI / 2)); P.metal.push(cyl(.05, .05, 2, ST2, 5, -13 + Math.cos(a) * 6.8, TOP + .7, -83 + Math.sin(a) * 5.4)); }
  // the smooth stair shaft up the western corner
  P.plain.push(cyl(2.5, 2.5, TOP - 1.6 - Y0, 0xc9c8c1, far ? 10 : 24, -32.6, (TOP - 1.6 + Y0) / 2, -74.4)); if (!far) for (let j = 4; j < 33; j++) P.plain.push(cyl(2.53, 2.53, .06, 0x9c9b95, 24, -32.6, j * FL, -74.4));

  // ---------- podium: glass over a recessed ground floor on round columns
  const R = [[-24.7, -31.9], [-4.5, -32.2], [9.6, -92.9], [-6.5, -102.1], [-10.7, -102.7], [-25.5, -102.1], [-26.2, -86.7], [-38.2, -64.3], [-32.8, -58.6]], H = 10.6, G = 3.9, back = inset(R, 2.2);
  P.plain.push(prism(R, G - .1, G + .5, CON), prism(inset(R, -.25), H - .4, H + .5, 0xc7c5bc), prism(inset(R, .3), .0, .16, 0x9b9a93)); P.roof.push(prism(inset(R, .2), H + .5, H + .56, 0x777b7c));
  R.forEach((p, i) => { const q = R[(i + 1) % R.length], bp = back[i], bq = back[(i + 1) % R.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ry = Math.atan2(-(q[1] - p[1]), q[0] - p[0]); if (L < 5) { P.window.push(quad(p, q, G + .4, H - .3, GL), quad(bp, bq, .1, G, GL)); return; }
    P.window.push(quad(p, q, G + .4, H - .3, GL), quad(bp, bq, .1, G, 0x26343a)); for (const [a, b] of [[G + .45, G + 1.15], [G + 3.1, G + 4.05]]) P.glass.push(quad(p, q, a, b, SP, .05)); fins([p, q], far ? 2.6 : 1.3, G + .4, H - .3, far ? .2 : .12, .24, ST);
    if (!far) { for (const y of [G + 1.2, G + 4.1]) P.metal.push(put(box(L, .07, .14, ST2), { at: [(p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2], rot: [0, ry, 0] })); fins([bp, bq], 2.6, .1, G, .1, .12, ST2); P.stone.push(put(box(Math.hypot(bq[0] - bp[0], bq[1] - bp[1]), .55, .3, 0x4a4c4c), { at: [(bp[0] + bq[0]) / 2, .3, (bp[1] + bq[1]) / 2], rot: [0, ry, 0] })); }
    const m = Math.max(1, Math.round(L / 7.8)); for (let j = 0; j < m; j++) { const t = (j + .5) / m, nx = Math.sin(ry), nz = Math.cos(ry); P.plain.push(cyl(.34, .34, G, 0xd0cec5, far ? 6 : 16, p[0] + (q[0] - p[0]) * t - nx * .75, G / 2, p[1] + (q[1] - p[1]) * t - nz * .75)); } });
  if (!far) for (let i = 0; i < 16; i++) { const t = (i + .5) / 16, x = -4.5 + 14.1 * t - 1.2, z = -32.2 - 60.7 * t; P.glow.push(cyl(.16, .16, .05, 0xffe4b8, 10, x, G - .12, z)); }

  // ---------- the way in from Millbank: canopy, steps, revolving door, the name
  { const a = [-4.5, -32.2], b = [9.6, -92.9], ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), u = .52, T = { at: [a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u], rot: [0, ry, 0] }, add = (s, ...g) => P[s].push(...put(g, T));
    add('plain', box(13, .38, 5.4, 0xd2d0c8, 0, 3.75, 1.5)); add('metal', box(13.1, .5, .12, ST, 0, 3.75, 4.22), box(.12, .5, 5.4, ST, -6.55, 3.75, 1.5), box(.12, .5, 5.4, ST, 6.55, 3.75, 1.5)); for (const s of [-1, 1]) add('metal', cyl(.12, .12, 3.6, ST, far ? 6 : 14, s * 5.6, 1.8, 3.5));
    add('stone', box(13.4, .15, 5.8, 0x8f8d86, 0, .075, 1.6)); if (!far) { add('glow', ...[-4.5, -1.5, 1.5, 4.5].map(x => box(1.6, .05, .3, 0xffe9c6, x, 3.54, 1.8))); add('metal', cyl(1.35, 1.35, .3, ST, 24, 0, 3, -1.5), ...[0, 1, 2, 3].map(i => box(2.5, 2.7, .05, ST2, 0, 1.5, -1.5, 0, i * PI / 4 + .3)).slice(0, 2)); add('window', tint(cyl(1.28, 1.28, 2.7, GL, 20, 0, 1.5, -1.5), 0x2a3a40)); for (const s of [-1, 1]) add('metal', box(.07, 2.9, .1, ST, s * 2.4, 1.6, -2), box(.07, 2.9, .1, ST, s * 4.4, 1.6, -2), box(.05, .9, .06, ST2, s * 2.7, 1.4, -1.9)); for (const s of [-1, 1]) { add('stone', box(3.4, .6, .9, 0x77756e, s * 9.4, .3, 1.6)); add('matte', ...Array.from({ length: 7 }, (_, i) => put(k.ball(.36, 0x2f4a28), { at: [s * 9.4 + (i - 3) * .45, .78, 1.6 + (hash(i, 3) - .5) * .25], scale: [1, .8 + hash(i, 4) * .4, 1] }))); } }
    const sign = put(card(6.4, .34, 0, 3.75, 4.3), T); var name = k.decal(sign, 1024, 56, (c, w, h) => { c.fillStyle = '#aab1b3'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b2225'; c.font = `600 ${h * .78}px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('M I L L B A N K   T O W E R', w / 2, h * .54); }, { key: 'millbank-name', rough: .4 }); }
  // things on the podium roof
  P.plain.push(box(7, 2.4, 5, 0x9a9c99, -20, H + 1.7, -46), box(4, 1.8, 6, 0x8b8f8f, -10, H + 1.4, -42)); if (!far) for (let i = 0; i < 5; i++) P.metal.push(cyl(.45, .45, .9, 0x9aa0a2, 12, -22 + i * 3, H + 1, -38 + (i % 2) * 1.4));

  const parts = {}; for (const s in P) if (P[s].length) parts[s] = merge(P[s].flat(3)); return { parts, extra: [name] };
}
