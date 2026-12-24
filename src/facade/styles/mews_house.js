// A converted mews house in Chelsea or South Kensington: once a stable with rooms over it, about 1840 to 1880. Two low storeys of painted or bare brick, one wide pair of coach doors
// in a strong colour, a stable door beside them, a hayloft door and small casements above, and as many flower pots and as much ivy as the wall will hold.
export const meta = { id: 'mews_house', name: 'Mews house', years: [1840, 1880], districts: ['chelsea', 'southken', 'hanstown', 'pimlico'], terrace: true, chimneys: false,
  sample: { w: [5.4, 6, 4.6, 6.6, 9], h: [7.4, 7, 5.8, 8.4, 6.4], d: 8, mat: ['stock', 'stucco', 'stock', 'stock', 'red'], use: 'house', district: 'pimlico', rank: 6 } };
const PAINTED = [0xe9e6dc, 0xe6dfcb, 0xd5dcdc, 0xe4c7c0, 0xb9cbd6, 0xe9e6dc, 0xc7d2bd, 0xe8d9a4, 0xd8d4cb], STOCK = [0xa8946a, 0x9b875f, 0x8f7b58, 0x84745a, 0xb09c72], RED = [0x8a4637, 0x7c3d31, 0x934d3b];
const GATE = [0x17263f, 0x1d4034, 0x16181b, 0x2b3a45, 0x1d4034, 0x16181b, 0x7a1f22, 0x2f6a72, 0x5c7f96, 0xd2a032, 0x7f957f, 0x4c1f3a, 0x3c4a50, 0xc7c9c2];

const LEAF = [0x4d6b34, 0x3e5c2c, 0x5a7a3d, 0x6a8746, 0x37522a];
/** Leaves and petals as small flat diamonds, two triangles each, turned the way the bush is round. list: [x, y, z, nx, ny, nz, length, colour, spin] */
const CORNER = [[.5, 0], [0, .32], [-.5, 0], [0, -.32]], ORDER = [0, 1, 2, 0, 2, 3];
function foliage(k, list) {
  const n = list.length * 18, P = new Float32Array(n), N = new Float32Array(n), C = new Float32Array(n), c = new k.THREE.Color(); let w = 0, was = -1;
  for (const [x, y, z, a, b, d, s, hex, spin] of list) {
    const l = Math.hypot(a, d) || 1e-3, ux = d / l, uz = -a / l, vx = b * uz, vy = d * ux - a * uz, vz = -b * ux, e = Math.cos(spin) * s, f = Math.sin(spin) * s; if (hex !== was) c.set(was = hex);
    for (const i of ORDER) { const p = CORNER[i][0], q = CORNER[i][1], m = e * p - f * q, o = f * p + e * q; P[w] = x + ux * m + vx * o; P[w + 1] = y + vy * o; P[w + 2] = z + uz * m + vz * o; N[w] = a; N[w + 1] = b; N[w + 2] = d; C[w] = c.r; C[w + 1] = c.g; C[w + 2] = c.b; w += 3; }
  }
  const g = new k.THREE.BufferGeometry(); for (const [id, A] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(id, new k.THREE.BufferAttribute(A, 3)); return g;
}
/** Adds a round bush at x, y, z to list, n leaves and m petals on it; returns its dark heart. */
function bush(k, list, x, y, z, r, ry, n, m, petals, seed, s = .1) {
  for (let i = 0; i < n + m; i++) { const u = k.hash(seed + i * 3, 11), a = (i * .618 + u * .3) % 1 * Math.PI * 1.5 - Math.PI * .25, b = -.45 + 1.4 * k.hash(seed + i, 23), h = Math.cos(b), nx = Math.cos(a) * h, ny = Math.sin(b), nz = Math.sin(a) * h, o = i < n ? .92 + .2 * u : 1.16; list.push([x + nx * r * o, y + ny * ry * o, z + nz * r * o, nx, ny, nz, i < n ? s * (.8 + .5 * u) : .055 + .02 * u, i < n ? LEAF[(i + seed) % 5] : petals[i % petals.length], u * 6]); } return k.ball(r * .86, 0x2c4020, 0, 0, 0, 6, 3).scale(1, ry / r, 1).translate(x, y, z);
}

export function fits(p) {
  if (p.use !== 'house' || p.H >= 8.8 || p.H < 4.2 || p.rank < 6 || p.area >= 160 || p.W > 24 || p.mat === 'glass' || p.mat === 'metal' || p.mat === 'concrete') return 0;
  return p.district === 'chelsea' || p.district === 'southken' || p.district === 'hanstown' ? .95 : 0;
}
export function roof(p, h) { return p.H > 6.7 || p.H > 6.1 && h.chance({ seed: p.base ?? p.seed }, 'pitch', .5) ? { kind: 'pitched', rise: h.clamp(p.H - 5.6, 1.4, 2.5) } : 'parapet'; }

/** The paint of a wall: it moves through the list from door to door, so that two of a colour seldom stand side by side. */
const next = (p, h) => { const N = PAINTED.length, i = p.count > 1 ? Math.floor(h.hash(p.base ?? p.seed, 812) * N) + p.index * 2 : p.x === undefined ? p.seed : Math.round(p.x / 4) * 2 + Math.round(p.z / 4) * 4 + (h.chance(p, 'any', .15) ? 1 : 0); return PAINTED[((i % N) + N) % N]; };
function plan(f, h) {
  const p = f.plot, T = { seed: p.base ?? p.seed }, W = f.W, eaves = p.roof === 'pitched', par = eaves ? .16 : .5, hs = h.storeys(f.H - par, { ground: 2.8, first: 2.4, max: 2 }), right = h.chance(p, 'right', .5); let n, bw, x0;
  if (W < 2) n = 0; else if (!f.main) n = Math.max(1, Math.round(W / 2.7)); else if (W < 3.7) n = 1; else if (W < 7.4) { n = 2; bw = Math.min(2.85, (W - .62) / 1.5); const spare = W - 2 * bw; x0 = right ? spare - Math.max(0, spare) * .45 : Math.max(0, spare) * .45; } else n = Math.max(3, Math.round(W / 2.9)); // coach doors take a whole bay, the stable door the half of one
  const gates = []; if (f.main) for (let i = 0; i < n; i++) if (n === 2 ? i === (right ? 1 : 0) : !(i & 1)) gates.push(i);
  return { p, T, W, eaves, par, hs, n, bw, x0, gates, painted: p.mat === 'stucco' || p.mat === 'stone' || h.chance(p, 'painted', p.mat === 'red' ? .3 : .55), look: h.pick(p, 'gatekind', [0, 0, 1, 0, 2, 0, 1]) };
}
export function layout(f, h) {
  const { p, W, eaves, hs, n, bw, x0, gates, painted, look } = plan(f, h), red = p.mat === 'red', color = p.color ?? (painted ? next(p, h) : h.pick(p, 'brick', red ? RED : STOCK)), gate = h.pick(p, 'gate', GATE), dark = h.chance(p, 'dark', .18), up = W < 2 ? 0 : W < 3.4 ? 1 : Math.max(2, Math.round(W / 2.15));
  const floors = [{ h: hs[0], n, ...(bw ? { bw, x0 } : {}), head: painted ? 'none' : 'brick', headH: .22, sills: !f.main, trimW: painted && !dark ? .1 : 0 }]; const g = floors[0], gw = Math.min(2.45, (bw ?? W / Math.max(1, n)) - .3);
  g.win = f.main ? { w: .84, h: Math.min(2.12, hs[0] - .4), sill: .16, cols: 1, rows: 2, fw: .1, depth: .06 } : { w: .95, h: 1.15, sill: 1, cols: 2, rows: 3, fw: .05, depth: .1 }; // the stable door, drawn from afar as a glazed one
  if (gates.length) { g.doors = gates; g.door = { w: gw, h: Math.min(2.38, hs[0] - .3), fan: 0, sill: .03, color: gate, kind: look === 2 ? 'flush' : look === 1 ? 'glazed' : 'boarded', depth: .06 }; }
  if (hs[1]) { const c = gates.length ? (x0 ?? 0) + (gates[0] + .5) * (bw ?? W / n) : -1, q = { h: hs[1], n: up, win: { w: h.range(p, 'cw', .82, 1), h: Math.min(1.18, hs[1] - .95), sill: .68, cols: 2, rows: h.chance(p, 'rows', .6) ? 3 : 2, fw: .055, depth: .09 }, head: painted ? 'none' : 'brick', headH: .22 }; if (c >= 0 && up && h.chance(p, 'loft', .72)) { q.doors = [h.clamp(Math.round(c / (W / up) - .5), 0, up - 1)]; q.door = { w: 1.02, h: Math.min(1.78, hs[1] - .36), fan: 0, sill: .1, color: gate, kind: 'boarded', depth: .06 }; } floors.push(q); }
  return { wall: painted ? 'stucco' : red ? 'red' : 'stock', color, trim: dark ? 0x8f8d86 : 0xf0ede4, frame: dark ? 0x2a3134 : 0xe8e5dc, dirt: painted ? h.range(p, 'dirt', .1, .35) : h.range(p, 'dirt', .3, .75), cornice: eaves ? null : { top: .02, h: .1 }, floors };
}

export function dress(f, h) {
  const { p, W, eaves, gates, bw, look } = plan(f, h), L = f.L, F = L.floors, g = F[0], one = F[1], gate = g.door?.color ?? 0x16181b, second = h.chance(p, 'same', .6) ? gate : h.pick(p, 'second', GATE), ground = f.open(0), coach = ground.filter(o => o.door), stable = f.main ? ground.filter(o => !o.door) : [], loft = one ? f.open(1).find(o => o.door) : undefined;
  if (eaves) f.band('gutter', f.H - .13, { far: true, slot: 'iron', color: 0x2c2e2e }); else f.band('coping', f.H - .14, { far: true });
  for (const o of coach) f.put('gates', o.x, o.y, { far: true, color: gate, o: { w: o.w, h: o.h, kind: look } });
  for (const o of stable) f.put('stabledoor', o.x, .12, { far: true, color: second, o: { w: o.w, h: o.y + o.h - .12 } });
  if (loft) { f.put('gates', loft.x, loft.y, { far: true, color: gate, o: { w: loft.w, h: loft.h, kind: 0, beam: 0 } }); if (h.chance(p, 'hoist', .6)) f.put('hoist', loft.x, loft.y + loft.h + .16, { far: true }); else f.put('sill', loft.x, loft.y, { o: { w: loft.w + .2 } }); }
  f.each(o => f.put('sill', o.x, o.y, { o: { w: o.w + .2, h: .08, d: .1 } }), { from: f.main ? 1 : 0 });
  // green things
  const kind = p.seed % 4, bc = h.pick(p, 'boxc', [0x2a2f31, 0x8a5138, 0x6d5238]); if (h.chance(p, 'boxes', .75)) f.each(o => f.put('trough', o.x, o.y, { color: bc, o: { w: o.w, kind } }), { from: 1, to: 1 });
  if (f.main && coach.length) {
    const taken = ground.map(o => [o.x - o.w / 2 - .14, o.x + o.w / 2 + .14]).sort((a, b) => a[0] - b[0]), free = []; let x = .04; for (const [a, b] of taken) { if (a - x > .3) free.push([x, a]); x = Math.max(x, b); } if (W - .04 - x > .3) free.push([x, W - .04]);
    free.forEach(([a, b], i) => { const w = Math.min(b - a, 1.3); if (f.chance(700 + i, .88)) f.put('pots', (a + b) / 2, .12, { flip: !!(i & 1), o: { w: Math.round(w * 5) / 5, kind: (kind + i) % 3 } }); });
    const gap = free.reduce((m, q) => q[1] - q[0] > (m ? m[1] - m[0] : 0) ? q : m, null); if (gap && gap[1] - gap[0] > .75) f.put('peep', (gap[0] + gap[1]) / 2, 1.25, { far: true }); // a small window where there is room
    if (h.chance(p, 'lamp', .7)) { const c = coach[0], s = c.x < W / 2 ? 1 : -1; f.put('lantern', c.x + s * (c.w / 2 + .24), 2.16, {}); }
    const left = coach[0].x > W / 2, edge = Math.min(...ground.map(o => (left ? o.x : W - o.x) - o.w / 2)) - .06, over = left ? coach[0].x - coach[0].w / 2 : W - coach[0].x - coach[0].w / 2; if (one && edge > .16 && h.chance(p, 'ivy', .55)) f.put('ivy', left ? .02 : W - .02, .12, { far: true, flip: !left, o: { h: Math.round((f.H - .35) * 2) / 2, at: Math.round((one.y + .12) * 5) / 5, len: h.clamp(Math.floor(over * 2) / 2 + .3, .8, 2.6), w: Math.round(Math.min(.5, edge) * 10) / 10, kind: h.chance(p, 'wisteria', .4) ? 1 : 0 } }); else if (W > 3.6) f.put('pipe', left ? .1 : W - .1, .12, { color: h.pick(p, 'pipec', [0x2a2c2d, 0x33302b, 0x8d8779]), o: { h: f.H - (eaves ? .35 : .8), r: .04 } });
  }
}

export const parts = {
  // a pair of coach doors in a timber frame. kind: 0 boarded with strap hinges, 1 glazed above (the panes are the wall shader's), 2 a panelled garage door. y = 0 is the foot of the doors
  gates: { meta: { size: { w: 2.4, h: 2.35, kind: 0, beam: 1 } }, build: (k, detail, { w, h, kind, beam }) => {
    const W = 0xffffff, I = 0x17191b, a = w / 2, tint = [], iron = [], frame = [k.box(w + .2, .1, .07, W, 0, h + .05, .035)]; for (const s of [-1, 1]) frame.push(k.box(.1, h, .07, W, s * (a + .05), h / 2, .035)); if (beam) frame.push(k.box(w + .5, .16, .1, 0xc9c5bb, 0, h + .18, .05));
    if (kind === 2) { const m = 4; tint.push(k.box(w, h, .02, 0xd8d8d8, 0, h / 2, .01)); for (let r = 0; r < m; r++) for (let c = 0; c < (detail ? 1 : 4); c++) { const e = detail ? w - .1 : w / 4 - .1; tint.push(k.box(e, h / m - .1, .03, W, detail ? 0 : (c - 1.5) * w / 4, (r + .5) * h / m, .02)); } if (!detail) iron.push(k.box(.16, .03, .05, 0x9a9a94, 0, h * .42, .05)); return { frame, tint, iron }; }
    const lite = kind === 1 ? h * .36 : 0; for (const s of [-1, 1]) { const x = s * a / 2, l = a - .02, solid = h - lite, n = detail ? 1 : Math.max(2, Math.round(l / .2)); for (let i = 0; i < n; i++) tint.push(k.box(l / n - (detail ? 0 : .014), solid, .03, W, x + ((i + .5) / n - .5) * l, solid / 2, .015)); if (!detail) tint.push(k.box(l, solid, .012, 0x6a6a6a, x, solid / 2, .006));
      if (lite) { tint.push(k.box(l, .09, .04, W, x, solid + .04, .02), k.box(l, .1, .04, W, x, h - .05, .02)); for (const e of [-1, 1]) tint.push(k.box(.09, lite, .04, W, x + e * (l / 2 - .045), solid + lite / 2, .02)); if (!detail) { for (const e of [-1, 1]) tint.push(k.box(.028, lite, .032, W, x + e * l * .15, solid + lite / 2, .018)); tint.push(k.box(l, .028, .032, W, x, solid + lite * .52, .018)); } }
      if (!detail) { for (const y of lite ? [.3, solid - .16] : [.3, h - .3]) { tint.push(k.box(l, .12, .045, W, x, y, .0225)); iron.push(k.box(l * .72, .045, .02, I, x + s * l * .12, y, .05)); } iron.push(k.box(.03, .16, .05, I, s * .09, Math.min(1.05, h * .5), .05)); } }
    return { frame, tint, iron }; } },
  // a stable door in two halves, the upper one glazed (the panes are the wall shader's), with its frame and step. y = 0 is the pavement, h the height of the top
  stabledoor: { meta: { size: { w: .84, h: 2.15 } }, build: (k, detail, { w, h }) => {
    const W = 0xffffff, a = w / 2, y0 = .1, m = 1.12, frame = [k.box(w + .18, .09, .07, W, 0, h + .045, .035)], tint = [k.box(w, m - y0, .03, W, 0, (m + y0) / 2, .015), k.box(w, .1, .035, W, 0, h - .05, .0175), k.box(w, .1, .045, W, 0, m + .06, .0225)]; for (const s of [-1, 1]) { frame.push(k.box(.09, h, .07, W, s * (a + .045), h / 2, .035)); tint.push(k.box(.1, h - m, .035, W, s * (a - .05), (h + m) / 2, .0175)); }
    const o = { frame, tint, stone: k.box(w + .24, .1, .3, 0xa29d90, 0, .05, .15) }; if (!detail) { tint.push(k.box(.026, h - m, .03, W, 0, (h + m) / 2, .017), k.box(w, .026, .03, W, 0, (h + m) / 2 + .03, .017), k.box(w - .1, .1, .045, W, 0, y0 + .14, .0225), k.box(w - .1, .1, .045, W, 0, m - .12, .0225)); for (let i = 1; i < 5; i++) tint.push(k.box(.012, m - y0, .032, 0x707070, (i / 5 - .5) * w, (m + y0) / 2, .0165)); o.gold = [k.ball(.03, 0xd8ad52, a - .1, m - .02, .06, 6, 4), k.box(.2, .05, .012, 0xd8ad52, 0, .86, .036)]; } return o; } },
  // the beam and pulley that once lifted the hay. y = 0 is its underside
  hoist: { meta: { size: { d: .62 } }, build: (k, detail, { d }) => ({ timber: [k.box(.13, .16, d, 0x4a3b2d, 0, .08, d / 2)], iron: detail ? [] : [k.cyl(.07, .07, .035, 0x202224, 8, 0, -.1, d - .12, 0, 0, Math.PI / 2), k.box(.012, .12, .012, 0x202224, 0, -.02, d - .12), k.bar([0, -.16, d - .12], [0, -.34, d - .12], .009, 0x202224)] }) },
  // a small casement for the wall between the doors. y = 0 is its foot
  peep: { meta: { size: { w: .56, h: .78 } }, build: (k, detail, { w, h }) => { const W = 0xffffff, a = w / 2, t = .055, frame = [k.box(w, t, .05, W, 0, h - t / 2, .025), k.box(w, t, .05, W, 0, t / 2, .025)]; for (const s of [-1, 1]) frame.push(k.box(t, h, .05, W, s * (a - t / 2), h / 2, .025)); if (!detail) frame.push(k.box(.024, h, .035, W, 0, h / 2, .02), k.box(w, .024, .035, W, 0, h * .5, .02)); return { frame, glass: k.box(w, h, .012, W, 0, h / 2, .008), trim: k.box(w + .14, .06, .1, W, 0, -.03, .05) }; } },
  // a planted trough under a window. kind: 0 red, 1 white, 2 mauve, 3 trailing ivy
  trough: { meta: { size: { w: .95, kind: 0 } }, build: (k, detail, { w, kind }) => { 
    const L = [], C = [[0xc22a35, 0xe07a95], [0xf4f2ea, 0xe8dfb8], [0x8a6bb0, 0xb58ac8], []][kind], n = Math.max(3, Math.round(w / .2)), heart = Array.from({ length: n }, (_, i) => bush(k, L, ((i + .5) / n - .5) * (w - .08), .2 + .05 * k.hash(i, 8), .13, .11, .1 + .04 * k.hash(i, 3), 14, C.length ? 9 : 0, C, i * 17 + kind * 5));
    if (!C.length) for (let i = 0; i < 34; i++) { const u = k.hash(i, 31), x = (k.hash(i, 32) - .5) * w; L.push([x, .16 - .42 * u * (.5 + .5 * Math.sin(x * 9 + 2)), .215 - .06 * u, 0, .2, .98, .1, LEAF[i % 5], u * 6]); } return { tint: k.box(w, .16, .17, 0xffffff, 0, .08, .11), leaf: [...heart, foliage(k, L)] }; } },
  // pots of flowers and shrubs along the foot of the wall, w wide. y = 0 is the pavement
  pots: { meta: { size: { w: .8, kind: 0 } }, build: (k, detail, { w, kind }) => {
    const clay = [], heart = [], L = [], n = Math.max(1, Math.round(w / .3)), P = [0xa35c3c, 0x8f4f36, 0x3b4144, 0xb9b2a2], C = [[0xc22a35, 0xd8455c], [0xf0eee6, 0xe8dfb8], [0xe07a95, 0xd8587a], [0x8a6bb0, 0xb58ac8], [0xe0a83a, 0xd9772e]]; for (let i = 0; i < n; i++) { const e = i + kind * 7, u = k.hash(e, 2), v = k.hash(e, 5), r = .095 + .035 * u, h = .2 + .2 * v, x = ((i + .5) / n - .5) * w, z = .16; clay.push(k.cyl(r, r * .72, h, P[(i + kind) % 4], 7, x, h / 2, z), k.cyl(r * 1.1, r * 1.1, .035, P[(i + kind) % 4], 7, x, h - .017, z));
      if (v > .62) heart.push(bush(k, L, x, h + .3, z, .11, .34, 44, 0, [], e * 13)); else heart.push(bush(k, L, x, h + .08, z, r + .015, .1 + .07 * u, 20, v < .5 ? 9 : 0, C[(i + kind) % 5], e * 13)); } return { matte: clay, leaf: [...heart, foliage(k, L)] }; } },
  // ivy (kind 1: wisteria in flower) climbing the edge of the house from x = 0, h high and w wide, with a branch len long over the door at height at. y = 0 is the pavement
  ivy: { meta: { size: { h: 5, w: .4, at: 3, len: 2, kind: 0 } }, build: (k, detail, { h, w, at, len, kind }) => {
    const L = [], W = t => w * (.72 + .28 * Math.sin(t * 5.1 + 1)) + (w > .3 ? .1 * t : 0), Y = t => at + .16 * Math.sin(t * 6 + .5) - .1 * t, B = t => .24 * (1 - t * .6), m = detail ? 6 : 10, a = [[.02, 0]], up = [], dn = []; for (let i = 0; i <= m; i++) { const t = i / m; a.push([W(t) * .85, t * h * .97]); up.push([.1 + t * len * .96, Y(t) + B(t) * .7]); dn.push([.1 + t * len * .96, Y(t) - B(t) * .7]); } a.push([.02, h * .97]);
    const heart = [k.put(k.plate(a, .05, 0x33491f), { at: [0, 0, .025] }), k.put(k.plate([...dn, ...up.reverse()], .05, 0x33491f), { at: [0, 0, .03] })], n = Math.round(h * (detail ? 8 : 24)), q = Math.round(len * (detail ? 7 : 30)), s = detail ? .26 : .15, put = (x, y, i) => L.push([Math.max(.03, x), y, .065 + .07 * k.hash(i, 9), (k.hash(i, 41) - .5) * .9, (k.hash(i, 42) - .3) * .8, .8, s * (.75 + .6 * k.hash(i, 6)), LEAF[i % 5], k.hash(i, 7) * 6]);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n; put(W(t) * 1.1 * k.hash(i, 4), t * h, i); } for (let i = 0; i < q; i++) { const t = (i + .5) / q; put(.1 + t * len, Y(t) + (k.hash(i, 14) - .55) * 2.2 * B(t), i + 500); }
    if (kind) for (let i = 0, c = Math.round(len * (detail ? 2 : 6)); i < c; i++) { const t = (i + .4) / c, x = .15 + t * len, y = Y(t) - B(t) * .5; for (let j = 0; j < (detail ? 1 : 7); j++) L.push([x + (k.hash(i, j) - .5) * .09 * (1 - j / 8), y - j * .055, .16 + .03 * k.hash(j, i), 0, -.1, .99, detail ? .3 : .1 - j * .006, [0xa48bc6, 0xb9a3d6, 0x8d74b5][(i + j) % 3], detail ? 1.57 : j * 1.3]); }
    return { leaf: [...heart, foliage(k, L)] }; } },
};
