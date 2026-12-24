// What a hundred years of owners do to a street, for every style alike: aged() gives neighbours different paint, brick and dirt;
// clutter() adds the wires, pipes, vents, dishes, iron plates and flower pots that no architect drew.
import { hash, clamp } from '../data.js';
import { SIGN } from '../textures.js';

const mix = (a, b, t) => { let o = 0; for (const s of [16, 8, 0]) o |= Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t) << s; return o; }, tone = (a, k) => { let o = 0; for (const s of [16, 8, 0]) o |= Math.min(255, Math.round((a >> s & 255) * k)) << s; return o; };
/** Takes the plastic out of a strong colour: fired clay and old paint are never as pure as a number picked by hand. */
const dull = (c, max) => { const r = c >> 16, g = c >> 8 & 255, b = c & 255, hi = Math.max(r, g, b), lo = Math.min(r, g, b), s = hi ? (hi - lo) / hi : 0; if (s <= max) return c; const l = Math.round(r * .3 + g * .59 + b * .11); return mix(c, l << 16 | l << 8 | l, 1 - max / s); };
const PAINTED = [0xdfdbd0, 0xe4e0d6, 0xcfccc2, 0xd8d2c2, 0xb9bcb8, 0x8e9698, 0x5d6468, 0x3b4043, 0xc4b69a, 0xa9b3b0, 0xe2ddd3, 0xd5c9b4], STOCK = [0x7d776c, 0xa08a5c, 0x8a6c50, 0x6e6250, 0xa39172], RED = [0x7a4032, 0x9a5a44, 0x6f4640, 0x8a4a34, 0x94614c];
const OLD = new Set(['soho', 'covent', 'fitzrovia', 'marylebone', 'borough', 'waterloo', 'southwark', 'chelsea', 'spitalfields', 'clerkenwell', 'holborn', 'pimlico', 'hatton', 'lambeth', 'bermondsey', 'strand', 'southken', 'pimlicosouth']);

/** Called once by finish(), with the same answer each time, so that the wall, its mouldings and its far version agree. */
export function aged(L, f) {
  const p = f.plot; if (!p || p.seed === undefined) return L; const r = k => hash(p.seed, 900 + k), told = p.color !== undefined, brick = L.wall === 'stock' || L.wall === 'red', low = f.H < 17 && f.W < 16; L.dirt = clamp((L.dirt ?? .5) * (.5 + .95 * r(1)), .04, 1);
  if (brick) { const red = L.wall === 'red'; if (!told && low && OLD.has(p.district) && r(2) < (red ? .05 : .1)) { L.bare = L.color; L.wall = 'painted'; L.color = PAINTED[Math.floor(r(3) * PAINTED.length)]; L.dirt *= .8; L.trim = mix(L.trim ?? L.color, L.color, .5); } else L.color = tone(mix(dull(L.color, red ? .5 : .42), (red ? RED : STOCK)[Math.floor(r(4) * 5)], .5 * r(5)), (told ? .94 : .86) + (told ? .12 : .3) * r(6)); }
  else if (L.wall === 'stucco') L.color = tone(mix(L.color, [0xd9d3c4, 0xcfd0cb, 0xe9e5da, 0xd8c9ab][Math.floor(r(4) * 4)], .4 * r(5)), .9 + .12 * r(6));
  else if (L.wall === 'stone' || L.wall === 'smooth') L.color = tone(mix(L.color, r(4) < .5 ? 0xb7ab93 : 0xb9b9b4, .35 * r(5)), .9 + .14 * r(6));
  if (L.wall === 'red' && !told) { const buff = c => { const a = c >> 16, b = c & 255; return a && (a - b) / a > .26 ? mix(c, [0xb59d88, 0xa98d78, 0xbba995][Math.floor(r(13) * 3)], .55) : c; }; L.trim = buff(L.trim ?? 0xc9c2b2); for (const q of L.floors) if (q.color !== undefined && q.wall === 'smooth') q.color = buff(q.color); } // terracotta that has stood in smoke for a century is buff or dusty pink, not orange
  if (L.trim !== undefined) L.trim = tone(dull(L.trim, .3), .9 + .12 * r(7)); if (L.frame !== undefined) L.frame = (L.frame >> 8 & 255) > 150 ? mix(L.frame, r(8) < .3 ? 0xcfc8b4 : 0xf0efe9, .5 * r(9)) : L.frame;
  for (const q of L.floors) if (q.color !== undefined && q.wall === 'stucco') { q.color = tone(mix(q.color, r(10) < .25 ? [0x3a4145, 0x6f7a7a, 0xb8bdb6, 0xc9bb9c][Math.floor(r(11) * 4)] : q.color, .75), .92 + .1 * r(12)); } return L;
}

/** The first names on the sheet that belong to an estate agent, for the boards. */
const AGENTS = Array.from({ length: 5 }, (_, i) => 37 + i * 40).filter(i => i < SIGN.shops && (hash(i, 52) < .34 || hash(i, 52) >= .55));
/** Called after a style's own dress(): f.list already holds what the style put up. */
export function clutter(f) {
  const p = f.plot, L = f.L, F = L.floors, W = f.W; if (f.simple || f.y0 || W < 2.6 || f.H < 5.5 || !F[1]) return; const r = k => f.rnd(700 + k), wall = L.wall, brick = wall === 'stock' || wall === 'red' || wall === 'painted', smart = p.grand || p.district === 'belgravia' || p.district === 'stjames' || wall === 'metal' || wall === 'granite' || p.era === 'modern', poor = smart ? .25 : 1, y1 = F[1].y, shop = !!F[0].shops, top = f.H - Math.max(.9, L.parapet || 0), has = id => f.list.some(q => q.id === id), dark = 0x1b1c1d;
  const piers = q => { const a = []; if (q?.kind === 'windows' || q?.kind === 'house') for (let i = 1; i < q.n; i++) if (q.bw - (q.win?.w || 0) > .5) a.push(q.x0 + i * q.bw); return a; }, up = F.filter(q => q.i > 0), at = (q, k) => { const a = piers(q); return a.length ? a[Math.floor(r(k) * a.length)] : null; };
  // rainwater pipes: one at least, and one every nine metres or so of a long front
  if (!smart || W > 9) { const n = Math.max(has('pipe') ? 0 : r(1) < .7 ? 1 : 0, Math.floor(W / 11)), y0 = shop ? y1 + .1 : .12; for (let i = 0; i < n; i++) { const a = piers(F[1]), x = n < 2 ? (r(2) < .85 ? .14 : W - .14) : a.length ? a[Math.min(a.length - 1, Math.floor((i + .5) / n * a.length))] : W * (i + .5) / n; f.put('pipe', x, y0, { z: .02, color: brick ? [0x26282a, 0x33302b, 0x4a4b49][Math.floor(r(3) * 3)] : tone(L.color, .86), o: { h: top - y0 - .3, waste: r(4 + i) < .35 ? 1 : 0 } }); } }
  // cables clipped along the wall over the shops, and one that climbs to a window
  if (r(10) < (brick ? .62 : .16) * poor) { const n = 1 + Math.floor(r(11) * 3), len = Math.max(1.5, W - .3); f.put('cables', W / 2, y1 + (shop ? .16 : -.12) + .12 * r(12), { z: .012, o: { len: Math.round(len), n, k: Math.floor(r(13) * 3) } }); const x = at(F[1], 14); if (x !== null) { f.put('riser', x + .12, y1 + .2, { z: .012, o: { h: Math.round((top - y1) * (.35 + .5 * r(15))), k: Math.floor(r(16) * 3) } }); if (r(17) < .5) f.put('junction', x + .12, y1 + .34, { color: r(18) < .5 ? 0x9a9b96 : 0x2b2d2e }); } }
  if (brick || wall === 'stucco') { // vents and flues
    if (r(20) < .6) for (const q of up.slice(0, 3)) for (const x of piers(q)) if (hash(p.seed + q.i * 13 + Math.round(x * 10), 710) < .4) f.put('vent', x + .2, q.y + .36, { z: .004 });
    if (r(21) < .5 * poor) { const q = up[Math.floor(r(22) * up.length)], x = at(q, 23); if (x !== null) f.put('vent', x - .16, q.y + Math.min(1.5, q.h * .5), { o: { kind: 'flue' } }); } }
  if (brick && p.era !== 'postwar' && f.H > 9 && r(30) < .2) for (const q of up.slice(1, 3)) for (const x of [.22, .5, .78]) f.put('tieplate', W * x, q.y + .02, { o: { kind: r(31) < .5 ? 0 : 1 } }); // iron plates that hold an old front to its floors
  if (r(40) < (f.main ? .012 : .3) * poor) { const q = up[Math.max(0, up.length - 1 - Math.floor(r(41) * 2))], x = at(q, 42); if (x !== null) f.put( /* dishes hang at the back and the side, high up */ 'dish', x, q.y + q.h * .55, { o: { k: Math.floor(r(43) * 3) } }); }
  if (shop && !has('alarm') && r(44) < .4) f.put('alarm', W * (.15 + .7 * r(45)), y1 + .28, { color: [0xd9b12f, 0xcfd3d4, 0xa8332c, 0x3a5a8c][Math.floor(r(46) * 4)] }); if (shop && r(47) < .3) f.put('camera', r(48) < .5 ? .3 : W - .3, y1 - .12, { z: .02 });
  if (shop && r(49) < .14 * poor && p.district !== 'mayfair') { const x = at(F[1], 50); if (x !== null) f.put('vent', x, y1 + .5, { o: { kind: 'unit' }, z: .02 }); }
  // plants: pots along a balcony, boxes on a few sills
  const bal = f.list.filter(q => q.id === 'balcony'); if (bal.length && !shop && r(60) < .5) for (const b of bal) { const w = b.o?.w ?? 1, d = b.o?.d ?? .4, n = Math.min(5, Math.max(1, Math.round(w / 1.1))); for (let i = 0; i < n; i++) { const k = hash(p.seed + i * 7 + Math.round(b.x * 10), 720); if (k < .45) f.put('potplant', b.x + ((i + .5) / n - .5) * (w - .4), b.y + .01, { z: d * .62, o: { k: Math.floor(k * 9) } }); } }
  if (!shop && !has('windowbox') && !bal.length && r(61) < .13) f.each(o => { if (hash(p.seed + o.i * 7 + o.floor, 730) < .6) f.put('windowbox', o.x, o.y, { o: { w: o.w, kind: Math.floor(r(62) * 3) } }); }, { from: 0, to: 1 });
  if (!smart && f.main && AGENTS.length && r(70) < .055) { const x = r(71) < .5 ? .4 : W - .4, i = AGENTS[Math.floor(r(72) * AGENTS.length)], c = [0x23395b, 0x7a1f24, 0x1f4a3a, 0xe6e2d6][Math.floor(r(73) * 4)], y = Math.max(3.3, y1 + .35); f.put('letboard', x, y, { color: c, stay: true, far: true }); f.sign(x, y + .5, .8, .16, i, c, { z: .62, turn: Math.PI / 2, off: .0145, both: true }); f.sign(x, y + .26, .8, .14, AGENTS[0], c, { z: .62, turn: Math.PI / 2, off: .0145, both: true }); }
  if (r(80) < .07 && !smart && f.H > 8) f.put('weed', W * (.1 + .8 * r(81)), f.H - .1, { z: .04, o: { k: Math.floor(r(82) * 3) } }); // buddleia in the gutter
}

/** Foliage: n thin blades round x, y, z, reaching r out and h up; green, dusty and dry by turns. */
export const blades = (k, n, x, y, z, r, h, s, C = [0x33462a, 0x41522f, 0x4d5a3a, 0x5d6140]) => Array.from({ length: n }, (_, i) => { const a = i * 2.4 + s, t = k.hash(i, s + 3), q = r * (.25 + .75 * k.hash(i, s + 5)), l = .1 + .1 * k.hash(i, s + 7); return k.put(k.paint(new k.THREE.ConeGeometry(.02 + .022 * t, l, 3, 1, true), C[i % C.length]), { at: [x + Math.cos(a) * q, y + h * t, z + Math.sin(a) * q * .7], rot: [.5 + 1.1 * k.hash(i, s + 9), -a + 1.57, .5 * (t - .5)] }); });
const line = (k, pts, r, c) => pts.slice(1).map((b, i) => k.bar(pts[i], b, r, c, 3));
export const LIVED = {
  cables: { meta: { size: { len: 5, n: 2, k: 0 } }, build: (k, d, { len, n, k: s }) => { const o = []; for (let j = 0; j < n; j++) { const m = Math.max(2, Math.round(len / .9)), P = []; for (let i = 0; i <= m; i++) P.push([(i / m - .5) * len, j * .028 + (k.hash(i + j * 9, 41 + s) - .5) * .05 - (i % 2 ? .02 : 0), .008 + .006 * j]); o.push(...line(k, P, j ? .006 : .009, j === 1 ? 0x8d8b84 : 0x1a1a1b)); } return { matte: o }; } },
  riser: { meta: { size: { h: 5, k: 0 } }, build: (k, d, { h, k: s }) => { const m = Math.max(2, Math.round(h / 1.1)), P = []; for (let i = 0; i <= m; i++) P.push([(k.hash(i, 47 + s) - .5) * .045, i / m * h, .009]); P.push([-.28, h + .02, .009]); return { matte: line(k, P, .0075, s === 1 ? 0xa9a69d : 0x1a1a1b) }; } },
  junction: { meta: {}, build: k => ({ tint: [k.box(.17, .23, .08, 0xffffff, 0, 0, .04), k.box(.18, .02, .09, 0xd0d0d0, 0, .115, .045)] }) },
  tieplate: { meta: { size: { kind: 0 } }, build: (k, d, { kind }) => ({ iron: kind ? [k.box(.34, .05, .025, 0x2c2723, 0, 0, .014, 0, 0, .785), k.box(.34, .05, .025, 0x2c2723, 0, 0, .015, 0, 0, -.785), k.ball(.035, 0x26231f, 0, 0, .04, 6, 4)] : [k.cyl(.15, .16, .035, 0x2a2622, 12, 0, 0, .018, Math.PI / 2), k.ball(.04, 0x26231f, 0, 0, .045, 6, 4)] }) },
  dish: { meta: { size: { k: 0 } }, build: (k, d, { k: s }) => { const g = k.put(k.ball(.32, 0x9c9d99, 0, 0, 0, 12, 6).scale(1, 1.08, .22), { at: [.05, .1, .34], rot: [-.42, .5 - s * .5, 0] }); return { sheet: [g, k.bar([0, -.12, 0], [0, .06, .3], .018, 0x7d7f7e, 5), k.bar([.05, -.12, .4], [.2 - .2 * s, .12, .68], .009, 0x6f7170, 4), k.box(.05, .05, .09, 0x4a4c4c, .2 - .2 * s, .13, .68), k.box(.1, .16, .02, 0x7d7f7e, 0, -.12, .01)] }; } },
  camera: { meta: {}, build: k => ({ sheet: [k.box(.09, .09, .22, 0xcfd0cc, 0, 0, .2, .3), k.bar([0, .05, 0], [0, .04, .15], .014, 0xbfc0bc, 5)], matte: [k.cyl(.034, .034, .02, 0x0c0d0e, 8, 0, -.034, .31, Math.PI / 2 + .3)] }) },
  potplant: { meta: { size: { k: 0 } }, build: (k, d, { k: s }) => { const h = [.24, .3, .2, .34][s % 4], leaf = blades(k, 34, 0, h + .02, 0, .2, s % 2 ? .55 : .3, s); return { matte: k.cyl(.12, .085, h, [0x8d5038, 0x3a3e40, 0xb9b4a6, 0x7a4531][s % 4], 8, 0, h / 2, 0), leaf }; } },
  letboard: { meta: {}, build: k => ({ timber: [k.box(.05, 1.5, .05, 0xcfcabd, 0, .3, .1), k.box(.03, .04, 1, 0xcfcabd, 0, .9, .55)], tint: k.box(.025, .72, .86, 0xffffff, 0, .52, .62) }) },
  weed: { meta: { size: { k: 0 } }, build: (k, d, { k: s }) => ({ leaf: blades(k, 40, 0, .02, .08, .3, .6, s + 11, [0x4a5236, 0x5a5f42, 0x3f4a30]) }) },
};
