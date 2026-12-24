// Battersea Power Station as it stands since 2022: Scott's brick towers and concrete chimneys, the turbine halls and switch houses on either side,
// and the glass storeys that Wilkinson Eyre put on the roofs. Levels and chimney profile follow the survey drawings of the rebuilding (top of chimney 102.8 m above the street).
// Built in its own frame (u towards the east, v towards the south, river front at v = -84.5) and turned 12.4 degrees onto the map.
const A = .217, CA = Math.cos(A), SA = Math.sin(A), CX = 9, CZ = 12.8;
const PLAN = [[-37, -84.5], [-12.5, -84.5], [-12.5, -78.7], [12.5, -78.7], [12.5, -84.5], [37, -84.5], [37, -72.7], [55, -72.7], [55, -73.6], [65.1, -73.6], [65.1, -72.6], [78.7, -72.6], [78.7, 61.7], [66.3, 61.7], [66.3, 80], [37, 80], [37, 84.5], [12.5, 84.5], [12.5, 73.4], [-12.5, 73.4], [-12.5, 84.5], [-37, 84.5], [-37, 72.9], [-54.3, 72.9], [-54.3, 56.5], [-65.8, 56.5], [-65.8, 51.5], [-79.9, 51.5], [-79.9, -61.7], [-54.3, -61.7], [-54.3, -73.1], [-37, -73.1]];
const map = ([u, v]) => [+(CX + u * CA - v * SA).toFixed(2), +(CZ + u * SA + v * CA).toFixed(2)];
export const meta = {
  id: 'battersea_power_station', name: 'Battersea Power Station',
  about: 'Built in two halves between 1929 and 1955, it once made a fifth of London\'s electricity. A glass lift now rises out of one chimney.',
  kind: 'landmark',
  at: [51.4819, -0.1447],
  replaces: [46116, 46117, 46118, 46119, 46142, 46143, 46144, 46145, 46146, 46147, 46148, 46149],
  solid: [PLAN.map(map)],
};
const WEST = 0x8d7463, EAST = 0x9a7767, TOWER = 0x8f7562, SHADE = 0x5e4a3e, BAND = 0xab9281, COPE = 0x9d8c78, CREAM = 0xe9e3d3, STEEL = 0x1f2325, ROOF = 0x64676a, LAMP = 0xffd9a0;

export function build(k, detail) {
  const { THREE, box, prism, put, hash, decal, paint, lathe, skin } = k, far = detail > 0, PI = Math.PI;
  const P = { plain: [], metal: [], curtain: [], glass: [], window: [], roof: [], glow: [], signal: [], leaf: [] }, extra = [];
  const tone = (hex, i, j = 0, a = .07) => { const m = 1 + (hash(i, j) - .5) * a, f = s => Math.min(255, Math.round((hex >> s & 255) * m)); return f(16) << 16 | f(8) << 8 | f(0); };
  const turn = g => put(g, { rot: [0, -A, 0], at: [CX, 0, CZ] }), add = (slot, ...g) => { P[slot].push(...turn(g.flat(4))); };
  // ---------- quads: brick (position, colour) and panes of glass (position, uv in metres)
  const B = { p: [], c: [] }, W = { p: [], t: [] }, col = new THREE.Color(), cc = new Map(), rgb = h => { if (!cc.has(h)) { col.set(h); cc.set(h, [col.r, col.g, col.b]); } return cc.get(h); };
  // the four ways a wall can face: s runs along it in plan coordinates, d points out of it
  const SIDE = { N: (q, s, y, d) => [s, y, q - d], S: (q, s, y, d) => [s, y, q + d], E: (q, s, y, d) => [q + d, y, s], W: (q, s, y, d) => [q - d, y, s] }, FLIP = { N: 1, E: 1 };
  const world = ([u, y, v]) => [CX + u * CA - v * SA, y, CZ + u * SA + v * CA];
  const tri = (list, a, b, c, d) => { for (const p of [a, b, c, a, c, d]) list.push(...world(p)); };
  const brick = (a, b, c, d, hex) => { tri(B.p, a, b, c, d); const q = rgb(hex); for (let i = 0; i < 6; i++) B.c.push(...q); };
  /** A flat piece of wall seen from outside. */
  const flat = (side, q, s0, s1, y0, y1, d, hex) => { const f = (s, y) => SIDE[side](q, s, y, d), [a, b] = FLIP[side] ? [s1, s0] : [s0, s1]; brick(f(a, y0), f(b, y0), f(b, y1), f(a, y1), hex); };
  const pane = (side, q, s0, s1, y0, y1, d, id = 0) => { const f = (s, y) => SIDE[side](q, s, y, d), [a, b] = FLIP[side] ? [s1, s0] : [s0, s1], w = s1 - s0, n = Math.max(1, Math.round(w / .62)), m = Math.max(1, Math.round((y1 - y0) / .72)), u = Math.floor(hash(id, q * 3 + 5) * 16) / 16, v = Math.floor(hash(s0, id + q) * 32) / 32; tri(W.p, f(a, y0), f(b, y0), f(b, y1), f(a, y1)); const U = u + n / 16, V = v + m / 32; W.t.push(u, v, U, v, U, V, u, v, U, V, u, V); };
  /** Wall from s0 to s1, y0 to y1, with openings [{s0, s1, y0, y1, d, glass, hex}]. d = how deep; glass panes or bare brick at the back. */
  const wall = (side, q, s0, s1, y0, y1, hex, holes = [], seed = 1) => {
    holes = holes.filter(h => h.s0 >= s0 - .01 && h.s1 <= s1 + .01);
    if (far) { flat(side, q, s0, s1, y0, y1, 0, hex); holes.forEach((h, i) => h.glass ? pane(side, q, h.s0, h.s1, h.y0, h.y1, .06, i + seed) : flat(side, q, h.s0, h.s1, h.y0, h.y1, .06, h.hex ?? SHADE)); return; }
    const X = [...new Set([s0, s1, ...holes.flatMap(h => [h.s0, h.s1])])].sort((a, b) => a - b), Y = [...new Set([y0, y1, ...holes.flatMap(h => [h.y0, h.y1])])].sort((a, b) => a - b);
    for (let j = 0; j < Y.length - 1; j++) for (let i = 0; i < X.length - 1; i++) { const x = (X[i] + X[i + 1]) / 2, y = (Y[j] + Y[j + 1]) / 2; if (!holes.some(h => x > h.s0 && x < h.s1 && y > h.y0 && y < h.y1)) flat(side, q, X[i], X[i + 1], Y[j], Y[j + 1], 0, hex); }
    holes.forEach((h, i) => {
      const d = h.d ?? .45, f = (s, y, e) => SIDE[side](q, s, y, e), c = h.side ?? hex, [a, b] = FLIP[side] ? [h.s1, h.s0] : [h.s0, h.s1];
      brick(f(a, h.y0, 0), f(b, h.y0, 0), f(b, h.y0, -d), f(a, h.y0, -d), c); brick(f(a, h.y1, -d), f(b, h.y1, -d), f(b, h.y1, 0), f(a, h.y1, 0), c); brick(f(a, h.y0, 0), f(a, h.y0, -d), f(a, h.y1, -d), f(a, h.y1, 0), c); brick(f(b, h.y0, -d), f(b, h.y0, 0), f(b, h.y1, 0), f(b, h.y1, -d), c);
      if (h.glass) pane(side, q, h.s0, h.s1, h.y0, h.y1, -d, i + seed); else flat(side, q, h.s0, h.s1, h.y0, h.y1, -d, h.hex ?? hex);
    });
  };
  /** A brick box standing on the ground or on another one: only the sides asked for, and its top. */
  const block = (u0, u1, v0, v1, y0, y1, hex, sides = 'NSEW', top = COPE) => { for (const s of sides) s === 'N' ? flat('N', v0, u0, u1, y0, y1, 0, hex) : s === 'S' ? flat('S', v1, u0, u1, y0, y1, 0, hex) : s === 'E' ? flat('E', u1, v0, v1, y0, y1, 0, hex) : flat('W', u0, v0, v1, y0, y1, 0, hex); if (top !== null) brick([u0, y1, v1], [u1, y1, v1], [u1, y1, v0], [u0, y1, v0], top); };
  const slots = (list, w, y0, y1, o = {}) => list.map(s => ({ s0: s - w / 2, s1: s + w / 2, y0, y1, ...o }));
  const series = (n, a, b) => Array.from({ length: n }, (_, i) => a + (b - a) * (n > 1 ? i / (n - 1) : .5));
  /** Raised strip on a wall: a pilaster, a string course, a coping. */
  const strip = (side, q, s0, s1, y0, y1, d, hex) => { const f = (s, y, e) => SIDE[side](q, s, y, e), [a, b] = FLIP[side] ? [s1, s0] : [s0, s1]; flat(side, q, s0, s1, y0, y1, d, hex); brick(f(a, y1, d), f(b, y1, d), f(b, y1, 0), f(a, y1, 0), hex); if (y0 > .5) brick(f(a, y0, 0), f(b, y0, 0), f(b, y0, d), f(a, y0, d), hex); brick(f(a, y0, 0), f(a, y0, d), f(a, y1, d), f(a, y1, 0), hex); brick(f(b, y0, d), f(b, y0, 0), f(b, y1, 0), f(b, y1, d), hex); };
  /** The fluted crown that runs along the top of the long walls. */
  const crown = (side, q, s0, s1, y1, hex, h = 1.5) => { strip(side, q, s0, s1, y1 - .35, y1, .16, COPE); if (far) { flat(side, q, s0, s1, y1 - h - .3, y1 - .4, .05, tone(SHADE, 3, 1)); return; } const n = Math.round((s1 - s0) / 1.15), w = (s1 - s0) / n; for (let i = 0; i < n; i++) strip(side, q, s0 + w * (i + .22), s0 + w * (i + .78), y1 - h - .3, y1 - .35, .13, tone(hex, i, q)); };
  const band = (side, q, s0, s1, y0 = 6.7, y1 = 8.3) => { strip(side, q, s0, s1, y0, y1, .12, BAND); if (!far) { const n = Math.round((s1 - s0) / .6), w = (s1 - s0) / n; for (let i = 0; i < n; i++) flat(side, q, s0 + w * i, s0 + w * i + .05, y0 + .08, y1 - .08, .135, 0x86735f); } };

  // ---------- the four wash towers with their chimneys
  const ribs = 60, seg = far ? 32 : 64, ring = (r, y) => Array.from({ length: seg }, (_, i) => { const t = i / seg * PI * 2; return [Math.cos(t) * r, y, -Math.sin(t) * r]; });
  const chim = [], R = y => 4.3 - (y - 61) / 41.84 * .97;
  const chimney = (cu, cv) => {
    const g = skin([62, 73, 85, 96].map(y => ring(R(y) - .03, y)), CREAM, { closeU: true }), at = [cu, 0, cv];
    { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i += 3) { const a = [0, 1, 2].map(j => Math.atan2(-p.getZ(i + j), p.getX(i + j)) / (PI * 2)); if (Math.max(...a) - Math.min(...a) > .5) for (let j = 0; j < 3; j++) if (a[j] < 0) a[j] += 1; for (let j = 0; j < 3; j++) { uv[(i + j) * 2] = a[j] * ribs; uv[(i + j) * 2 + 1] = .5; } } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
    const plainUv = q => { const t = q.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, .2, .5); return q; };
    const ringAt = y => [[R(y) + .01, y - .34], [R(y) + .2, y - .12], [R(y) + .2, y + .08], [R(y), y + .16]];
    const smooth = [[5.12, 59], [5.12, 59.75], [4.86, 59.8], [4.86, 60.35], [4.58, 60.4], [4.58, 60.95], [R(61), 61], [R(62), 62]], cap = [[R(96) + .02, 96], [R(96.4) + .05, 96.15], ...ringAt(98), ...ringAt(100.72), [R(102.84), 102.84], [R(102.84) - .3, 102.84], [R(102.84) - .3, 100]];
    chim.push(put(g, { at }), ...[smooth, cap].map(l => put(plainUv(lathe(l, CREAM, seg)), { at }))); add('roof', box(5.6, .1, 5.6, 0x24211e, cu, 101, cv));
  };
  const bush = (hex, scale, at) => add('leaf', put(paint(new THREE.IcosahedronGeometry(1, far ? 0 : 1), hex), { scale, at }));
  const five = [-2.72, -1.36, 0, 1.36, 2.72];
  const tower = (cu, vs, seed) => { // vs = -1: the river towers, 1: the south ones
    const T = tone(TOWER, seed, 3, .05), F = vs < 0 ? 'N' : 'S', Bk = vs < 0 ? 'S' : 'N', out = 84.5 * vs, inn = 72.7 * vs, v0 = Math.min(out, inn), v1 = Math.max(out, inn), u0 = cu - 12.25, u1 = cu + 12.25, at = l => l.map(h => ({ ...h, s0: h.s0 + cu, s1: h.s1 + cu })), hc = 5.9, dark = { hex: SHADE, d: .55 };
    // front: two wide shoulders and a middle bay that stands forward and climbs through them
    const sh = side => { const a = side < 0 ? -12.25 : hc, b = side < 0 ? -hc : 12.25, H = [...slots([11.55, 10.65, 9.75].map(s => s * side), .46, 41.3, 47.5, dark), { s0: side < 0 ? -9 : 6.4, s1: side < 0 ? -6.4 : 9, y0: 41.1, y1: 44, d: .9, hex: 0x211d1b }]; wall(F, out, cu + a, cu + b, 0, 48.6, T, at(H), seed + side); };
    sh(-1); sh(1);
    const m = out + vs * .55, C = [...slots(five, .66, 41.3, 52.6, dark), ...slots(five, .66, 53.6, 56.5, { ...dark, hex: 0x4b382d }), ...slots(five, .3, 37.4, 38.1, { d: .3, hex: SHADE }), ...slots(five, .7, 9.6, 36.2, { d: .32, hex: tone(TOWER, seed, 9, .2) }), ...slots([-4.95, 4.95], 1, 48.9, 52.6, { d: .8, hex: 0x3d2e26 })];
    wall(F, m, cu - hc, cu + hc, 0, 57.1, tone(T, seed, 1), at(C), seed); for (const s of [-1, 1]) { const q = cu + s * hc, side = s < 0 ? 'W' : 'E', a = Math.min(m, out), b = Math.max(m, out); flat(side, q, a, b, 0, 48.6, 0, T); }
    for (const s of [-1, 1]) { strip(F, m, cu + s * 4.6 - .55, cu + s * 4.6 + .55, 8.3, 47.8, .3, T); if (!far) { strip(F, out, cu + s * 7.7 - .5, cu + s * 7.7 + .5, 8.3, 39.6, .22, T); strip(F, out, cu + s * 9.35 - .3, cu + s * 9.35 + .3, 8.3, 38.8, .12, T); } }
    // ends and the side towards the building, with flutes under the parapet
    const end = (side, q) => { const c = (v0 + v1) / 2; wall(side, q, v0, v1, 0, 48.6, T, [...slots([-4.6, -3.1, -1.5, 0, 1.5, 3.1, 4.6].map(s => c + s), .56, 41.3, 47.5, dark), ...slots([c - 3, c + 3], .5, 11, 38, { d: .3, hex: tone(TOWER, seed, 8, .2) })], seed); if (!far) for (const e of [-4.9, 4.9]) strip(side, q, c + e - .8, c + e + .8, 8.3, 40, .2, T); band(side, q, v0, v1); };
    end('W', u0); end('E', u1); flat(Bk, inn, u0, u1, 26, 48.6, 0, T);
    band(F, out, u0, cu - hc); band(F, out, cu + hc, u1); band(F, m, cu - hc, cu + hc);
    // shoulders step in twice, each with its pale lip
    const lip = far ? 0 : .12; block(u0 + .35, u1 - .35, v0 + .35, v1 - .35, 48.6, 50.75, T, 'NSEW', COPE); block(u0 + .85, u1 - .85, v0 + .8, v1 - .8, 50.75, 53, T, 'NSEW', COPE); brick([u0, 48.6, v1], [u1, 48.6, v1], [u1, 48.6, v0], [u0, 48.6, v0], COPE);
    for (const [e, y] of [[0, 48.6], [.35, 50.75], [.85, 53]]) for (const [s, q, a, b] of [['N', v0 + e, u0 + e, u1 - e], ['S', v1 - e, u0 + e, u1 - e], ['W', u0 + e, v0 + e, v1 - e], ['E', u1 - e, v0 + e, v1 - e]]) if (!(s === F && far)) { if (s === F) { strip(s, q, a, cu - hc, y - .4, y, .1 + lip, COPE); strip(s, q, cu + hc, b, y - .4, y, .1 + lip, COPE); } else strip(s, q, a, b, y - .4, y, .1 + lip, COPE); }
    // the block under the chimney: five niches a side, cut corners, then the round brick drum
    const hv = 5.55, cv = (v0 + v1) / 2, N5 = slots(five, .66, 53.6, 56.5, { ...dark, hex: 0x4b382d }), a0 = vs < 0 ? m : cv - hv, a1 = vs < 0 ? cv + hv : m; for (const [s, q] of [['W', cu - hc], ['E', cu + hc]]) wall(s, q, a0, a1, 48.6, 57.1, T, N5.map(h => ({ ...h, s0: h.s0 + cv, s1: h.s1 + cv })), seed + 5);
    wall(Bk, vs < 0 ? a1 : a0, cu - hc, cu + hc, 48.6, 57.1, T, at(N5), seed + 6); brick([cu - hc, 57.1, a1], [cu + hc, 57.1, a1], [cu + hc, 57.1, a0], [cu - hc, 57.1, a0], COPE);
    for (const [s, q, a, b] of [['N', a0, cu - hc, cu + hc], ['S', a1, cu - hc, cu + hc], ['W', cu - hc, a0, a1], ['E', cu + hc, a0, a1]]) strip(s, q, a, b, 56.75, 57.1, .16, COPE);
    { const n = far ? 16 : 32, r = 5.42; for (let i = 0; i < n; i++) { const p = i / n * PI * 2, w = (i + 1) / n * PI * 2, f = (t, y, e = 0) => [cu + Math.cos(t) * (r + e), y, cv - Math.sin(t) * (r + e)]; brick(f(p, 57.1), f(w, 57.1), f(w, 59), f(p, 59), tone(T, i, seed, .1)); brick(f(p, 59), f(w, 59), [cu, 59, cv], [cu, 59, cv], COPE); } }
    chimney(cu, cv);
    if (!far) { for (const s of five) add('glow', box(.3, .06, .16, LAMP, cu + s, 53.66, m - vs * .2)); }
    for (const s of [-1, 1]) add('signal', box(.34, .34, .34, 0x8a100c, cu + s * 3.2, 103, cv));
  };
  for (const [u, v, i] of [[-24.75, -1, 1], [24.75, -1, 2], [-24.75, 1, 3], [24.75, 1, 4]]) tower(u, v, i);

  // ---------- the boiler house between them
  const win = { glass: 1, d: .42, side: SHADE }, cu3 = [-2.45, 0, 2.45], G = 46.6;
  { const H = []; for (const [a, b, w3] of [[35.1, 37.7, 0], [30.7, 34, 0], [26.2, 29, 1], [19.6, 23.7, 0], [15.6, 18, 0], [12.4, 14, 0], [2.4, 5.4, 0]]) { H.push(...slots([-8.6, 8.6], 1.75, a, b, win)); w3 ? H.push({ s0: -3.3, s1: 3.3, y0: a, y1: b, ...win }) : H.push(...slots(cu3, 1.7, a, b, win)); }
    H.push(...slots(series(19, -11.4, 11.4), .52, 40.4, 45.4, { d: .5, hex: SHADE })); wall('N', -78.7, -12.5, 12.5, 0, G, tone(TOWER, 7, 1), H, 20); strip('N', -78.7, -12.5, 12.5, G - .4, G, .2, COPE); strip('N', -78.7, -12.5, 12.5, 39.4, 39.8, .14, COPE);
    // the low stone-coloured base with the river doors, and the ledge that carries the floodlights
    wall('N', -80.6, -12.5, 12.5, 0, 10.4, 0xa58d78, [...slots([-8.6, 8.6], 1.75, 6.9, 9, win), ...slots(cu3, 1.7, 6.9, 9, win), ...slots([-8.6, 8.6], 2.6, .1, 4.6, win), { s0: -3.6, s1: 3.6, y0: .1, y1: 4.6, ...win, d: .9 }], 24); strip('N', -80.6, -12.5, 12.5, 5.4, 5.9, .12, BAND);
    add('plain', box(25, .55, 3.1, 0x8d8071, 0, 10.65, -80.3)); add('glow', box(23, .06, .35, LAMP, 0, 10.34, -81.4)); add('metal', box(24.8, .95, .06, 0x39424a, 0, 11.4, -81.7)); if (!far) { for (const u of [-5.4, 5.4]) add('metal', put(k.cyl(.55, .55, .12, STEEL, 16), { rot: [PI / 2, 0, 0], at: [u, 32.2, -78.76] })); for (const u of series(9, -11.6, 11.6)) add('metal', box(.34, .4, .4, STEEL, u, 11.1, -81.3)); add('metal', box(7.6, .25, 1.6, STEEL, 0, 4.8, -81.2)); add('glow', box(6.8, .05, .3, LAMP, 0, 4.66, -81.4)); } }
  { const H = [...slots(cu3.map(s => s * 1.12), 2, 9.4, 25, win), ...slots(cu3.map(s => s * 1.12), 2, 26.2, 38.6, win), ...slots([-9, 9], 1.75, 9.4, 25, win), ...slots([-9, 9], 1.75, 26.2, 38.6, win), ...slots(series(19, -11.4, 11.4), .52, 41, 45.4, { d: .5, hex: SHADE }), { s0: -10.4, s1: -7.6, y0: .1, y1: 4, ...win }, { s0: 7.6, s1: 10.4, y0: .1, y1: 4, ...win }, { s0: -4, s1: 4, y0: .1, y1: 4, ...win }];
    wall('S', 73.4, -12.5, 12.5, 0, G, tone(TOWER, 7, 2), H, 21); band('S', 73.4, -12.5, 12.5); strip('S', 73.4, -12.5, 12.5, G - .4, G, .2, COPE); if (!far) for (const s of [-6.2, 6.2]) { strip('S', 73.4, s - 1, s + 1, 8.3, 39.5, .4, TOWER); strip('S', 73.4, s - .45, s + .45, 8.3, 39.5, .7, TOWER); } }
  // long sides above the turbine halls: tall windows of the offices, flutes along the top
  for (const [s, q] of [['W', -33.4], ['E', 33]]) { const n = 24, c = series(n, -67, 67); wall(s, q, -72.7, 72.7, 25, G, tone(s === 'W' ? WEST : EAST, 5, 1), [...slots(c, 2.1, 28.6, 35.6, win), ...slots(c, 2.1, 36.7, 43, win)], 30); crown(s, q, -72.7, 72.7, G, s === 'W' ? WEST : EAST, 2.1); }
  add('roof', box(66, .3, 145, ROOF, -.2, G - .7, 0), box(25, .3, 6, ROOF, 0, G - .7, -75.6)); // roof, hidden behind the parapet
  // glass storeys on the roof: one floor set back all round, then two rows of houses with a garden and the vault of the atrium between them
  const GLASS = 0x6f8290, PALE = 0x8fa0aa, storey = (u0, u1, v0, v1, y0, y1, hex = GLASS, step = 2.8, slot = 'glass') => {
    const w = u1 - u0, d = v1 - v0, u = (u0 + u1) / 2, v = (v0 + v1) / 2, n = Math.round(d / step), m = Math.max(1, Math.round(w / step)), h = y1 - y0, fl = h > 5.5 ? 2 : 1; add(slot, box(w, h, d, hex, u, y0 + h / 2, v)); add('metal', box(w + .7, .32, d + .7, 0x4d5357, u, y1 + .1, v));
    if (slot === 'glass' && h > 3) for (let f = 0; f < fl; f++) { const y = y0 + h * (f + .5) / fl, r = (i, j) => hash(i + f * 31, j + u0 + y0); for (let i = 0; i < n; i += far ? 2 : 1) for (const e of [0, 1]) if (r(i, e * 7 + 1) > .8) add('window', box(.05, h / fl - .5, step * .94, 0x6d7a80, e ? u1 : u0, y, v0 + d * (i + .5) / n)); for (let i = 0; i < m; i++) for (const e of [0, 1]) if (r(i, e * 7 + 3) > .74) add('window', box(w / m * .94, h / fl - .5, .05, 0x6d7a80, u0 + w * (i + .5) / m, y, e ? v1 : v0)); }
    if (far) return; for (let i = 0; i <= n; i++) for (const e of [u0 - .06, u1 + .06]) add('metal', box(.2, h, .07, STEEL, e, y0 + h / 2, v0 + d * i / n)); for (let i = 0; i <= m; i++) for (const e of [v0 - .06, v1 + .06]) add('metal', box(.07, h, .2, STEEL, u0 + w * i / m, y0 + h / 2, e)); if (fl > 1) add('metal', box(w + .3, .22, d + .3, STEEL, u, y0 + h / 2, v)); };
  storey(-31.8, 31.4, -70.5, 70.5, G - .5, 51); storey(-11.8, 11.8, -77, -70.6, G - .5, 51, PALE, 2.8, 'curtain'); storey(-11.8, 11.8, 70.6, 72, G - .5, 51, PALE, 2.8, 'curtain');
  add('plain', box(65, .5, 143, 0x8e8f8b, -.2, 51.9, 0)); for (const s of [-1, 1]) storey(s < 0 ? -29.4 : 14.2, s < 0 ? -14.2 : 29.4, -60, 60, 52.1, 59.2, 0x4c5a63, 4); storey(-10.4, 10.4, -68, -57, 52.1, 56.6, 0x3b454c); storey(-10.4, 10.4, 57, 68, 52.1, 56.6, 0x3b454c);
  { const n = far ? 6 : 12, rows = [-52, 52].map(v => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * PI; return [-Math.cos(a) * 8, 52.1 + Math.sin(a) * 1.9, v]; })); add('curtain', skin([rows[1], rows[0]], PALE)); }
  for (const u of [-12.2, 12.2]) for (let i = 0; i < (far ? 6 : 17); i++) { const l = far ? 17 : 5.4, v = -48 + i * (far ? 19 : 6); bush(tone(0x55683a, i, u, .4), [1.2, .9 + hash(i, 4) * .7, l / 2], [u, 52.7, v]); }

  // ---------- the turbine halls and switch houses
  const PLINTH = 0x7a6253, tall = { glass: 1, d: .5, side: 0x2a2523 }, sq = (us, ys, w = 1.25, h = 1.4) => ys.flatMap(y => us.map(u => ({ s0: u - w / 2, s1: u + w / 2, y0: y - h / 2, y1: y + h / 2, ...win }))), shop = (a, b, n) => slots(series(n, a, b), Math.min(4.2, Math.abs(b - a) / n * .8), .5, 4.3, { ...win, d: .7 });
  // west turbine hall, north and south ends
  wall('N', -73.1, -54.3, -37, 0, 28, WEST, [...slots([-38.9, -41.3, -43.7], 1.7, 6.9, 15.7, tall), ...slots([-38.9, -41.3, -43.7], 1.7, 16.5, 19.5, tall), ...slots([-49.5], 3, .3, 3.8, win)], 40); crown('N', -73.1, -54.3, -37, 28, WEST); wall('S', 72.9, -54.3, -37, 0, 28, WEST, [...slots([-50, -47.4, -44.8, -42.2], 1.6, 9.4, 24, tall), ...slots([-46], 5, .3, 4, win)], 41); crown('S', 72.9, -54.3, -37, 28, WEST); band('S', 72.9, -54.3, -37); band('N', -73.1, -54.3, -37, 5, 5.9);
  wall('W', -54.3, -73.1, -61.7, 0, 28, WEST, slots([-67.4], 1.5, 9, 22, tall), 42); flat('W', -54.3, -61.7, 56.5, 25, 28, 0, WEST); wall('W', -54.3, 56.5, 72.9, 0, 28, WEST, slots([61, 65, 69], 1.5, 9.4, 24, tall), 43); crown('W', -54.3, -73.1, 72.9, 28, WEST);
  // west switch house: five groups of five slits to the park side
  { const c = series(5, -47.5, 37.3).flatMap(m => [-4.8, -2.4, 0, 2.4, 4.8].map(e => m + e)), y = 26.2; wall('W', -79.9, -61.7, 51.5, 0, y, WEST, [...slots(c, 1.3, 10.4, 23.6, tall), ...shop(-57, 47, 18)], 44); band('W', -79.9, -61.7, 51.5); crown('W', -79.9, -61.7, 51.5, y, WEST);
    wall('N', -61.7, -79.9, -54.3, 0, y, WEST, [...slots([-55.9, -58.5, -61.1, -70.2, -75.3], 1.3, 8.6, 23.4, tall), ...shop(-76, -58, 4)], 45); band('N', -61.7, -79.9, -54.3); crown('N', -61.7, -79.9, -54.3, y, WEST); wall('S', 51.5, -79.9, -65.8, 0, y, WEST, slots([-76.5, -72.8, -69.1], 1.3, 10.4, 23.4, tall), 46); band('S', 51.5, -79.9, -65.8); crown('S', 51.5, -79.9, -65.8, y, WEST);
    wall('W', -65.8, 51.5, 56.5, 0, 24, WEST, [], 47); wall('S', 56.5, -65.8, -54.3, 0, 24, WEST, slots([-62.6, -60, -57.4], 1.3, 10.4, 21, tall), 48); add('roof', box(11.2, .3, 6, ROOF, -60, 23.6, 53.6)); add('roof', box(25.2, .3, 112.8, ROOF, -67.1, y - .9, -5.1)); }
  // east turbine hall, the raised stair tower with its framed window and flutes, the east switch house
  const er = 29.4; wall('N', -72.7, 37, 55, 0, er, EAST, [...sq([39.1, 42, 48.7, 51.3, 53.9], [25.2, 21.2, 15.7, 11.3]), ...sq([45.35], [25.2, 21.2, 15.7, 11.3], 1.9), ...slots([41, 46, 51], 2.6, .4, 4, win)], 50); crown('N', -72.7, 37, 55, er, EAST); band('N', -72.7, 37, 55, 6.4, 7.4);
  { const y = 33.4; wall('N', -73.6, 55, 65.1, 0, y, EAST, [{ s0: 57.6, s1: 62.6, y0: 23.6, y1: 27.8, ...win, d: .7 }, ...slots([57.2, 58.65, 60.1, 61.55, 63], .72, 7.8, 22, { ...tall, d: .7 })], 51); if (!far) for (const [a, b, c, d] of [[56.9, 63.3, 22.9, 23.6], [56.9, 63.3, 27.8, 28.5], [56.9, 57.6, 23.6, 27.8], [62.6, 63.3, 23.6, 27.8]]) add('metal', box(b - a, d - c, .5, STEEL, (a + b) / 2, (c + d) / 2, -73.8));
    flat('W', 55, -73.6, -72.7, 0, er, 0, EAST); flat('W', 55, -73.6, -67.5, er, y, 0, EAST); flat('E', 65.1, -73.6, -72.6, 0, er, 0, EAST); flat('E', 65.1, -73.6, -67.5, er, y, 0, EAST); flat('S', -67.5, 55, 65.1, er - 1, y, 0, EAST); add('roof', box(9.6, .3, 5.7, ROOF, 60.05, y - .7, -70.55)); crown('N', -73.6, 55, 65.1, y, EAST); for (const [s, q] of [['W', 55], ['E', 65.1], ['S', -67.5]]) s === 'S' ? strip(s, q, 55, 65.1, y - .35, y, .16, COPE) : strip(s, q, -73.6, -67.5, y - .35, y, .16, COPE); }
  wall('N', -72.6, 65.1, 78.7, 0, er, EAST, [...slots([68.8, 74.6], 1.35, 9.7, 26, tall), ...shop(68, 76, 2)], 52); band('N', -72.6, 65.1, 78.7); crown('N', -72.6, 65.1, 78.7, er, EAST);
  wall('E', 78.7, -72.6, 61.7, 0, er, EAST, [...slots(series(24, -57, 57), 1.3, 11.4, 25.8, tall), { s0: -67.4, s1: -63, y0: 14.6, y1: 18.4, ...win, d: .6 }, ...shop(-66, 56, 22)], 53); band('E', 78.7, -72.6, 61.7); crown('E', 78.7, -72.6, 61.7, er, EAST);
  wall('S', 61.7, 66.3, 78.7, 0, er, EAST, slots([69, 72.5, 76], 1.3, 11.4, 25, tall), 54); band('S', 61.7, 66.3, 78.7); crown('S', 61.7, 66.3, 78.7, er, EAST); wall('E', 66.3, 61.7, 80, 0, er, EAST, sq([64.5, 67.8, 71, 74.2, 77.4], [25, 21, 15.6, 11.2]), 55); band('E', 66.3, 61.7, 80); crown('E', 66.3, 61.7, 80, er, EAST);
  wall('S', 80, 37, 66.3, 0, er, EAST, [...sq(series(9, 39.6, 63.8), [25, 21, 15.6, 11.2]), ...shop(41, 62, 5)], 56); band('S', 80, 37, 66.3); crown('S', 80, 37, 66.3, er, EAST);
  add('roof', box(20.8, .3, 145.6, ROOF, -43.9, 27.1, 0), box(41.7, .3, 133.8, ROOF, 57.8, er - .9, -5.6), box(29, .3, 18.6, ROOF, 51.8, er - .9, 70.6), box(18, .3, 6, ROOF, 46, er - .9, -69.6));
  // roofs seen from the bridges and from above: lanterns, gardens
  { const n = far ? 5 : 10, vault = (cu, w, h, y, a, b, hex) => add('roof', skin([b, a].map(v => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 2 - 1; return [cu + t * w / 2, y + (1 - t * t) * h, v]; })), hex)); vault(45.5, 22, 2.6, er - .8, -66, 70, 0x777b7d);
    for (const [v, l] of [[-46, 26], [-10, 26], [26, 26], [56, 18]]) { add('curtain', put(k.roof(l, 5.4, 2.2, 0x55646c), { rot: [0, PI / 2, 0], at: [-44, 28.5, v] })); add('metal', box(5.8, 1.5, l + .4, 0x6e7477, -44, 27.8, v)); }
    for (let i = 0; i < (far ? 10 : 34); i++) { const u = -57 + hash(i, 3) * 1.5, v = -58 + i * (far ? 11 : 3.2); if (v < 48) bush(tone(0x5a6b3c, i, 2, .5), [1.3, .8 + hash(i, 9), far ? 5 : 1.8], [u, 26, v]); } }
  // the two glass storeys that float over each switch house
  storey(-76.6, -60.4, -56, 44, 25.6, 29, 0x30363a, 5); storey(-78.3, -58.9, -58, 46, 29.1, 36.6, 0x586873, 3); storey(61.6, 75, -61, 57, er - .8, er + 1.1, 0x30363a, 5); storey(60, 76.8, -63, 59, er + 1.2, 38.6, 0x64798a, 3);
  for (let i = 0; i < 12; i++) for (const u of [-78.6]) { add('plain', box(1, 7.2, .5, 0xa39c90, u, 32.8, -50 + i * 8.6), box(.9, 7.2, 2.6, 0x202325, u + .2, 32.8, -48.2 + i * 8.6)); }

  // granite plinth, wall lamps and shop fascias at street level
  if (!far) for (const [s, q, a, b, n] of [['N', -73.1, -54.3, -37, 3], ['N', -61.7, -79.9, -54.3, 4], ['W', -79.9, -61.7, 51.5, 18], ['S', 51.5, -79.9, -65.8, 2], ['S', 72.9, -54.3, -37, 2], ['N', -72.7, 37, 55, 3], ['N', -72.6, 65.1, 78.7, 2], ['E', 78.7, -72.6, 61.7, 22], ['S', 80, 37, 66.3, 5], ['E', 66.3, 61.7, 80, 3]]) for (let i = 0; i <= n; i++) { const e = a + .9 + (b - a - 1.8) * i / n, f = (y, d) => SIDE[s](q, e, y, d), al = s === 'N' || s === 'S'; add('metal', box(al ? .16 : .3, .55, al ? .3 : .16, STEEL, ...f(5.2, .15))); add('glow', box(al ? .12 : .16, .4, al ? .16 : .12, LAMP, ...f(5.2, .24))); }
  if (!far) for (let i = 0; i < PLAN.length; i++) { const p = PLAN[i], q = PLAN[(i + 1) % PLAN.length]; if (p[0] !== q[0] && p[1] !== q[1]) continue; const l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 2) continue; const al = p[1] === q[1]; add('plain', box(al ? l + .3 : .3, .36, al ? .3 : l + .3, 0x77716a, (p[0] + q[0]) / 2, .18, (p[1] + q[1]) / 2)); }

  // ---------- turn the collected quads into meshes
  const soup = (p, attrs) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); for (const [n, a, s] of attrs) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); return g; };
  const repeat = m => { m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.anisotropy = 16; m.map.needsUpdate = true; }, white = n => new Float32Array(n * 3).fill(1);
  // floodlight at dusk: warm from below up the towers and chimneys. Position is enough to know where a wall is.
  const FLOOD = `vec2 q = vP.xz - vec2(${CX.toFixed(1)}, ${CZ.toFixed(1)}), uv0 = vec2(q.x * ${CA.toFixed(5)} + q.y * ${SA.toFixed(5)}, -q.x * ${SA.toFixed(5)} + q.y * ${CA.toFixed(5)});`;
  const dress = (m, key, albedo, light) => { if (m.userData.bps) return; m.userData.bps = true; repeat(m); m.vertexColors = true; m.polygonOffset = false; m.userData.noShadow = false; m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vP; uniform float uNight; float bh2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float bn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(bh2(i), bh2(i + vec2(1, 0)), f.x), mix(bh2(i + vec2(0, 1)), bh2(i + vec2(1, 1)), f.x), f.y); }`).replace('#include <map_fragment>', '#include <map_fragment>\n' + albedo).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .01) { ${FLOOD} ${light} }`); }; m.customProgramCacheKey = () => key; };
  { const n = B.p.length / 3, g = soup(B.p, [['color', B.c, 3]]), p = g.attributes.position, N = g.attributes.normal, uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const X = N.getX(i), Y = N.getY(i), Z = N.getZ(i), l = Math.hypot(X, Z) || 1, x = p.getX(i), y = p.getY(i), z = p.getZ(i); uv[i * 2] = (Math.abs(Y) > .7 ? x : (x * Z - z * X) / l) / 1.8; uv[i * 2 + 1] = (Math.abs(Y) > .7 ? z : y) / 1.2; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const d = decal(g, 1024, 768, (c, w, h) => { c.fillStyle = '#c3b7a2'; c.fillRect(0, 0, w, h); const bw = w / 8, bh = h / 16; for (let r = 0; r < 16; r++) { const head = r % 4 === 3, m = head ? 16 : 8, b = w / m; for (let i = -1; i < m; i++) { const q = (i + m) % m, x = (i + (r % 2 ? .5 : head ? .25 : 0)) * b, y = r * bh, t = hash(q + 3, r + 11), v = 208 + t * 40, s = hash(q, r + 40); c.fillStyle = `rgb(${v + 6 * s | 0},${v - 3 * s | 0},${v - 9 * s | 0})`; c.fillRect(x + 2.5, y + 2.5, b - 5, bh - 5); c.fillStyle = 'rgba(255,240,225,.14)'; c.fillRect(x + 2.5, y + 2.5, b - 5, 3); c.fillStyle = 'rgba(30,18,12,.26)'; c.fillRect(x + 2.5, y + bh - 6, b - 5, 3.5); for (let a = 0; a < 6; a++) { c.fillStyle = a % 2 ? 'rgba(40,26,18,.14)' : 'rgba(255,235,215,.1)'; c.fillRect(x + 4 + hash(q * 9 + a, r) * (b - 16), y + 5 + hash(q * 9 + a, r + 60) * (bh - 14), 3 + hash(a, q) * 8, 2 + hash(a, r) * 4); } } } }, { key: 'bps-brick', rough: .93 });
    dress(d.mat, 'bps-brick', `{ float a = bn(vMapUv * vec2(.3, .1)), b = bn(vMapUv * vec2(1.1, .42) + 7.), s = bn(vec2(vMapUv.x * 1.7, vMapUv.y * .03)); diffuseColor.rgb *= .8 + .24 * a + .16 * b; diffuseColor.rgb *= 1. - .16 * smoothstep(.55, .85, s); diffuseColor.rgb *= mix(vec3(1.03, .99, .95), vec3(.96, 1., 1.04), bn(vMapUv * vec2(.12, .3) + 31.)); }`,
      `float tw = smoothstep(11.6, 12.6, abs(uv0.x)) * smoothstep(38.2, 37.6, abs(uv0.x)) * smoothstep(71.5, 72.5, abs(uv0.y)), mid = smoothstep(12.7, 12.4, abs(uv0.x)) * smoothstep(71.5, 73., abs(uv0.y)), y = max(vP.y, 0.); float up = exp(-y / 20.) * 1.05 + .1, hi = smoothstep(48.4, 48.7, y) * smoothstep(60., 49., y) * .75; float col = .7 + .3 * cos(uv0.x * .74); vec3 lit = vec3(1., .62, .36) * (tw * (up * col + hi) + mid * (up * .55) + (1. - max(tw, mid)) * exp(-y / 9.) * .3 * smoothstep(30., 26., y)); totalEmissiveRadiance += diffuseColor.rgb * lit * uNight * 1.5;`);
    extra.push(d); }
  { const g = k.merge(chim); turn(g); const d = decal(g, 64, 8, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d3cfc6'; c.fillRect(w * .46, 0, w * .5, h); c.fillStyle = '#97928a'; c.fillRect(w * .43, 0, 7, h); c.fillStyle = '#b5b0a7'; c.fillRect(w * .92, 0, 4, h); }, { key: 'bps-chimney', rough: .8 });
    dress(d.mat, 'bps-chimney', `{ float a = bn(vec2(vMapUv.x * .21 + vP.x * .0, vP.y * .05) + 3.), b = bn(vec2(vMapUv.x * .5, vP.y * .7)), l = smoothstep(.0, .05, abs(fract(vP.y / 1.2 + .5) - .5)); diffuseColor.rgb *= .9 + .12 * a + .05 * b; diffuseColor.rgb *= .965 + .035 * l; diffuseColor.rgb *= 1. - .14 * smoothstep(97., 102.8, vP.y); }`, `float y = vP.y - 60.; totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .56) * (exp(-max(y, 0.) / 22.) * 1.05 + .16) * uNight * (y > 38. ? .75 : 1.);`);
    extra.push(d); }
  { const n = W.p.length / 3, g = soup(W.p, [['uv', W.t, 2], ['color', white(n), 3]]); // steel windows: 16 by 32 small panes, by night lit floor by floor
    const bars = (c, w, h, hex) => { c.fillStyle = hex; for (let i = 0; i <= 16; i++) c.fillRect(i * w / 16 - 1.5, 0, 3, h); for (let i = 0; i <= 32; i++) c.fillRect(0, i * h / 32 - 1.5, w, i % 4 ? 3 : 6); };
    const d = decal(g, 512, 1024, (c, w, h) => { for (let j = 0; j < 32; j++) for (let i = 0; i < 16; i++) { const t = hash(i + 2, j + 70), r = 62 + t * 14; c.fillStyle = `rgb(${r * .82 | 0},${r * .95 | 0},${r * 1.06 | 0})`; c.fillRect(i * w / 16, j * h / 32, w / 16 + 1, h / 32 + 1); } bars(c, w, h, '#1b1f21'); }, { glow: 4.6, key: 'bps-panes', rough: .12 }), m = d.mat; m.emissive.setScalar(.27);
    if (!m.userData.bps) { m.userData.bps = true; repeat(m); m.polygonOffset = false; m.metalness = .25; const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#050403'; x.fillRect(0, 0, 256, 512); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const b = hash(i, j + 9); if (b < .34) continue; const f = x.createLinearGradient(0, j * 64, 0, j * 64 + 64); f.addColorStop(0, `rgba(255,214,150,${b * .85})`); f.addColorStop(1, `rgba(190,128,70,${b * .7})`); x.fillStyle = f; x.fillRect(i * 64, j * 64, 64, 64); } bars(x, 256, 512, 'rgba(5,4,3,.8)'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; m.emissiveMap = t; m.needsUpdate = true; }
    extra.push(d); }
  return { parts: P, extra };
}
