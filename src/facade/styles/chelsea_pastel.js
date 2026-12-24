// Small painted terraced houses, about 1830 to 1860, as in Bywater Street, Godfrey Street and Smith Terrace in Chelsea: two or three low storeys and a parapet,
// two sashes wide, every house its own soft colour with white trims, a front door in a contrasting one, black railings and flowers at the windows.
export const meta = { id: 'chelsea_pastel', name: 'Chelsea painted terrace house', years: [1830, 1860], districts: ['chelsea', 'southken', 'hanstown', 'pimlico'], terrace: true,
  sample: { w: [4.6, 4.3, 5, 4.8, 5.4], h: [8.9, 8.9, 9.1, 11.6, 6.8], d: 9, mat: ['stucco', 'stucco', 'stock', 'stucco', 'stock'], use: 'house', district: 'pimlico' } };
const INK = 0x15171b, NAVY = 0x1b2c4c, RED = 0x8e2424, GREEN = 0x1d4034, PLUM = 0x4c1f3a, TEAL = 0x23606a, YOLK = 0xd9a62e, ROSE = 0xbb5f78, SKY = 0x7fa6bf, SAGE = 0x86a08a, WHITE = 0xe6e2d6;
// each wall colour with the doors that go with it. Like stands beside like in this list on purpose: paint() below steps from house to house by 2, 3, 5 or more places, so next door is always another hue
const PAINT = [[0xe2bfba, [NAVY, INK, GREEN]], [0xe5c9c8, [TEAL, INK, PLUM]], [0xa9c3d6, [YOLK, RED, NAVY]], [0x7b9cb4, [WHITE, YOLK, INK]], [0xe9dba6, [NAVY, GREEN, TEAL]], [0xe8c793, [GREEN, NAVY, PLUM]], [0xefe9dd, [NAVY, YOLK, GREEN]], [0xe9e6dc, [ROSE, SKY, RED, YOLK]], [0xb4d2bb, [PLUM, INK, ROSE]],
  [0xcdd6b0, [RED, NAVY, PLUM]], [0xc3b4d6, [INK, GREEN, YOLK]], [0xd8c2dc, [NAVY, SAGE, INK]], [0xeae0c6, [TEAL, RED, INK]], [0xe6e4e0, [SAGE, INK, SKY]], [0xc2d6d8, [RED, INK, ROSE]], [0xbd7a72, [INK, WHITE, NAVY]], [0xd9ad9c, [INK, TEAL, WHITE]]];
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
const AT = { chelsea: 1, southken: .3 };

export function fits(p) {
  if (p.use !== 'house' || (p.mat !== 'stucco' && p.mat !== 'stock') || p.H < 6 || p.H > 12.5 || p.W >= 8 || p.D > 22) return 0;
  return (AT[p.district] ?? 0) * (p.rank < 3 ? .5 : 1) * (p.rank >= 6 && p.H < 8.8 ? .55 : 1); // low houses in a lane are mostly mews
}
export function roof(p) { return p.H > 10.3 ? { kind: 'mansard', rise: 2.5 } : 'parapet'; }

/** Which paint: along a terrace, or from door to door on the map, it moves through the list in steps, so that next door is never the same. */
function paint(p, h) {
  const N = PAINT.length, i = p.count > 1 ? Math.floor(h.hash(p.base ?? p.seed, 811) * N) + p.index * 5 : h.chance(p, 'any', .1) || p.x === undefined ? Math.floor(h.rnd(p, 'paint') * N) : Math.round(p.x / 4) * 5 + Math.round(p.z / 4) * 3;
  return PAINT[((i % N) + N) % N];
}
function plan(f, h) {
  const p = f.plot, T = { seed: p.base ?? p.seed }, n = f.W < 2.2 ? 0 : f.W < 3.3 ? 1 : Math.max(2, Math.round(f.W / 2.35)), par = f.H < 7 ? .62 : .8;
  return { p, T, n, par, hs: h.storeys(f.H - par, { ground: 2.95, first: 2.8, upper: 2.5, max: 4 }), side: h.chance(T, 'side', .5) ? 0 : Math.min(n - 1, 2), guard: h.chance(T, 'guard', .45), arch: h.chance(T, 'arch', .55) ? 1 : 0, bare: p.mat === 'stock' && h.chance(p, 'bare', .1) };
}
export function layout(f, h) {
  const { p, T, n, par, hs, side, arch, bare } = plan(f, h), [wall, doors] = paint(p, h), told = p.color !== undefined && p.mat === 'stucco' && (p.count === 1 || h.chance(p, 'told', .25)); // a colour from the map is true of one house, not of the whole row
  const color = told ? p.color : bare ? h.pick(p, 'brick', [0x9b875f, 0x8f7b58, 0xa8946a]) : h.tone(wall, h.range(p, 'clean', .95, 1.03)), ww = Math.min(h.range(T, 'ww', .88, 1), f.W / Math.max(1, n) * .5), plate = h.chance(p, 'plate', .2), white = !told && h.chance(p, 'white', .14);
  const floors = hs.map((H, i) => ({ h: H, n, win: { w: ww, h: Math.min(i === 1 ? 1.75 : 1.5, H - .98), sill: i === 1 ? .55 : .62, cols: plate ? 2 : 3, rows: plate ? 2 : 4, meet: 1, fw: .05, depth: .13 }, trimW: bare ? 0 : .1, head: bare ? 'brick' : 'none', headH: .24, band: i === 1 ? .15 : 0 }));
  const g = floors[0]; g.win = { ...g.win, h: Math.min(1.65, hs[0] - 1.2), sill: .85 };
  if (white || bare) { g.wall = 'stucco'; g.color = 0xe6e2d8; g.head = 'none'; g.trimW = 0; g.rust = white && h.chance(p, 'rust', .6) ? .36 : 0; }
  if (f.main && n) { g.doors = [side]; g.door = { w: Math.min(.92, f.W / n * .52), h: Math.min(2.5, hs[0] - .36), fan: .42, arch, sill: .27, color: h.pick(p, 'door', doors), kind: 'panel', depth: .16 }; }
  return { wall: bare ? 'stock' : 'stucco', color, trim: h.pick(T, 'trim', [0xf5f3ec, 0xf0ede4, 0xf7f5f0]), frame: h.chance(p, 'black', .06) ? 0x22262a : 0xeeece4, dirt: h.range(p, 'dirt', .08, .38), cornice: { top: par - .3, h: .2 }, floors };
}

export function dress(f, h) {
  const { p, T, n, par, side, guard, arch, bare } = plan(f, h), L = f.L, F = L.floors, W = f.W, g = F[0], one = F[1], doors = f.open(0).filter(o => o.door), z = 1.02, rails = f.main && f.pave > 2.7 && doors.length > 0;
  f.band('small', f.H - par + .06, { far: true, size: .72 }); f.band('coping', f.H - .13, { far: true }); if (one) f.band('plat', one.y, { far: true, size: .6 });
  f.each((o, q) => { if (g.trimW || q.i) { if (!bare) f.put('surround', o.x, o.y, { far: q.i === 1, o: { w: o.w, h: o.h } }); } f.put('sill', o.x, o.y, { o: { w: o.w + .3, h: .09, d: .12 } }); });
  // the front door
  for (const o of doors) {
    const look = arch ? 'plain' : h.pick(T, 'case', ['pilasters', 'hood', 'hood']);
    if (look === 'hood') { f.put('surround', o.x, o.y, { far: true, o: { w: o.w, h: o.h, t: .13 } }); f.put('hood', o.x, o.y + o.h + .13, { far: true, o: { w: o.w + .52, d: .3, kind: 'flat', brackets: 1 } }); } else f.put('doorcase', o.x, o.y, { far: true, o: { w: o.w, h: o.h, kind: look, arch: o.arch } });
    f.put('steps', o.x, .12, { o: { w: 1.25, n: 1 } }); f.put('doorset', o.x, o.y, { z: .004 }); const away = o.x < W / 2 ? 1 : -1;
    if (h.chance(p, 'lamp', .3)) f.put('lantern', o.x + away * (o.w / 2 + .32), 2.15, {}); if (h.chance(p, 'tree', .3)) f.put('baytree', o.x - away * Math.min(.76, o.w / 2 + .3), .12, { color: h.pick(p, 'pot', [0x3a3f41, 0x9c5a3c, 0xd9d4c8]) });
  }
  // flowers, and low iron guards at the first floor
  const gay = h.chance(p, 'flowers', .62), up = h.chance(p, 'upbox', .4), bc = h.pick(p, 'boxc', [0x24282a, 0xe4e0d5, 0x24282a, 0x8a5138]), kind = p.seed % 4;
  f.each((o, q) => { if (guard && q.i === 1) f.put('guard', o.x, o.y, { far: true, stay: true, o: { w: o.w + .26 } }); if (gay && (q.i === 0 || q.i === 1 && up)) f.put('flowers', o.x, o.y, { color: bc, o: { w: o.w, kind } }); }, { to: 1 });
  if (rails) {
    const runs = [], R = { far: true, stay: true, z }; let x = .03; for (const d of doors) { runs.push([x, d.x - .66]); x = d.x + .66; } runs.push([x, W - .03]);
    for (const [u, v] of runs) { if (v - u < .45) continue; f.put('railing', (u + v) / 2, .12, { ...R, o: { len: v - u, h: 1, gap: .17 } }); f.pit((u + v) / 2, v - u, z - .06); for (const e of [u, v]) if (e > .1 && e < W - .1) f.put('railing', e, .12, { ...R, z: z / 2, turn: Math.PI / 2, o: { len: z, h: 1, gap: .17, posts: 0 } }); }
  }
  if (p.roof === 'mansard' && n) { const m = Math.max(1, Math.round(W / 2.8)); for (let i = 0; i < m; i++) f.put('dormer', (i + .5) * W / m, f.H + .12, { z: -.55, far: true, stay: true, frameColor: 0xe6e3da, o: { w: 1.1, h: 1.35, kind: 'flat', cols: 2 } }); }
  if (W > 3.5 && h.chance(p, 'pipe', .4)) f.put('pipe', side ? .1 : W - .1, .12, { color: h.chance(p, 'pipec', .6) ? h.tone(L.color, .93) : 0x26292a, o: { h: f.H - par - .5, r: .04 } });
  if (h.chance(p, 'alarm', .2) && one) f.put('alarm', W / 2, one.y + one.h * .8, { color: 0xd8d6cc });
}

export const parts = {
  // a flat painted frame round an opening, two steps deep when near. y = 0 is the foot of the opening
  surround: { meta: { size: { w: .95, h: 1.5, t: .1 } }, build: (k, detail, { w, h, t }) => { const a = w / 2, d = .045, o = [k.box(w + t * 2, t, d, 0xffffff, 0, h + t / 2, d / 2)]; for (const s of [-1, 1]) o.push(k.box(t, h, d, 0xffffff, s * (a + t / 2), h / 2, d / 2)); if (!detail) o.push(k.box(w + t * 2 + .06, .035, d + .035, 0xffffff, 0, h + t + .015, (d + .035) / 2)); return { trim: o }; } },
  // a low iron guard in front of a sash. y = 0 is the sill
  guard: { meta: { size: { w: 1.2 } }, build: (k, detail, { w }) => { const I = 0x17191c, d = .2, H = .34, a = w / 2, o = [k.box(w, .025, .025, I, 0, H, d), k.box(w, .02, .02, I, 0, .05, d)]; for (const s of [-1, 1]) o.push(k.box(.02, .02, d, I, s * a, H, d / 2), k.box(.02, .02, d, I, s * a, .05, d / 2), k.box(.025, H, .025, I, s * a, H / 2, d)); const n = Math.round(w / (detail ? .24 : .12)); for (let i = 1; i < n; i++) o.push(k.bar([(i / n - .5) * w, .05, d], [(i / n - .5) * w, H, d], detail ? .011 : .008, I, 3)); return { iron: o }; } },
  // a planted box on the sill. kind: 0 red and pink, 1 white, 2 mauve and blue, 3 clipped green
  flowers: { meta: { size: { w: .95, kind: 0 } }, build: (k, detail, { w, kind }) => {
    const L = [], C = [[0xc22a35, 0xe07a95, 0xd8455c], [0xf4f2ea, 0xe8dfb8], [0x8a6bb0, 0x6a7fc0, 0xb58ac8], []][kind], n = Math.max(3, Math.round(w / .2)), heart = Array.from({ length: n }, (_, i) => bush(k, L, ((i + .5) / n - .5) * (w - .1), .21 + .04 * k.hash(i, 8), .13, .105, .1 + .03 * k.hash(i, 3), 14, C.length ? 10 : 0, C, i * 17 + kind * 5));
    return { tint: k.box(w, .16, .17, 0xffffff, 0, .08, .11), leaf: [...heart, foliage(k, L)] }; } },
  // a clipped bay tree in a pot beside the door
  baytree: { meta: { size: { h: 1.3 } }, build: (k, detail, { h }) => { const L = []; return { tint: k.cyl(.14, .1, .28, 0xffffff, 8, 0, .14, .17), timber: k.bar([0, .25, .17], [0, h - .2, .17], .016, 0x5b4a38), leaf: [bush(k, L, 0, h - .1, .17, .15, .16, 40, 0, [], 3, .08), bush(k, L, 0, .3, .17, .1, .07, 10, 0, [], 9, .08), foliage(k, L)] }; } },
};
