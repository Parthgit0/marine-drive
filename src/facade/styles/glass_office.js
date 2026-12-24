// City office block, about 1990 to now: floor-high glass behind stone frames, metal fins or bronze ribs, a tall glazed entrance hall, a set-back crown.
export const meta = { id: 'glass_office', name: 'Glass office block', years: [1990, 2025], districts: ['city', 'barbican', 'southbank', 'londonbridge', 'southwark', 'victoria', 'holborn', 'oxford', 'towerhill', 'fleet', 'spitalfields'], chimneys: false, whole: true, sample: { w: [22, 16, 28, 14, 20], h: [30, 25, 36, 22, 28], mat: 'glass', use: ['house', 'shop', 'house', 'house', 'house'], d: 24, district: 'city' } };
const METAL = [0x5d676c, 0x3a4044, 0x8b9193, 0x6a5a48, 0x2b3034], STONE = [0xc9c2b2, 0xd6d1c4, 0xa9a294, 0xb8a58c, 0x9a5a44];

export function fits(p) { return p.mat === 'glass' && p.H > 8 && p.use !== 'theatre' ? (p.H > 60 ? .35 : 1) : 0; }
export function roof() { return 'parapet'; }

function plan(f, h) {
  const p = f.plot, kind = h.pick(p, 'kind', ['frame', 'fins', 'bands', 'frame', 'ribs']), shop = p.use !== 'house' && f.W > 3.4, B0 = { frame: h.range(p, 'b', 3, 4.5), fins: 3, bands: 3.6, ribs: 3 }[kind], n = f.W < 2 ? 0 : Math.max(1, Math.round(f.W / B0)), lobby = f.H > 17 ? 5.6 : 4.4, hs = h.storeys(f.H - f.y0 - 1.1, { ground: f.y0 > 2 ? 3.8 : lobby, upper: 3.85, max: 8 }); if (hs.length === 8 && f.H - f.y0 > 34) { const t = Math.round((f.H - f.y0 - 1.1 - lobby) / 3.85), l = (f.H - f.y0 - 1.1 - lobby) / t; return { p, kind, shop, n, B: f.W / Math.max(1, n), hs: [lobby, ...Array(Math.min(t, 40)).fill(l)] }; } return { p, kind, shop, n, B: f.W / Math.max(1, n), hs };
}
export function layout(f, h) {
  const { p, kind, shop, n, B, hs } = plan(f, h), stone = kind === 'frame', color = stone ? h.pick(p, 'stone', STONE) : p.color ?? h.pick(p, 'metal', METAL), dark = h.pick(p, 'frame', [0x24282b, 0x24282b, 0x5a4a38, 0x6f7678]), sill = kind === 'bands' ? 1 : .55;
  const floors = hs.map((H, i) => { if (stone && i) return { h: H, n, win: { w: B - h.range(p, 'pier', .55, .95), h: H - .95, sill: .3, cols: h.pick(p, 'cols', [2, 3, 2]), rows: 1, fw: .06, depth: .42 }, head: 'none', sills: false }; return { h: H, n, kind: 'curtain', post: i ? .035 : .06, win: { h: H - sill - (i ? .06 : .5), sill: i ? sill : .22, cols: i ? 2 : 1, rows: kind === 'fins' || !i ? 2 : 1 } }; });
  if (shop && f.y0 < 2) floors[0] = { h: hs[0], shops: Array.from({ length: Math.max(1, Math.round(f.W / 6.5)) }, (_, i) => ({ paint: h.pick(p, 'paint' + i, [0x1c1e20, 0x24282b, 0x3a4044, 0x1f2f2a, 0xb9b4a8]), sign: f.name(i), door: h.pick(p, 'sd' + i, ['left', 'middle', 'right']), sells: h.pick(p, 'sells' + i, ['cafe', 'office', 'clothes', 'cafe', 'shelves']), stall: .16, fascia: .7, top: Math.min(4.5, hs[0] - .5), recess: .3 })) };
  return { wall: stone ? 'smooth' : 'metal', color, trim: stone ? h.tone(color, .9) : h.pick(p, 'sp', [0x39424a, 0x59656b, 0x7c868a, 0x2d3336]), frame: dark, dirt: h.range(p, 'dirt', .08, .3), floors };
}

export function dress(f, h) {
  const { p, kind, shop, n, B, hs } = plan(f, h), L = f.L, F = L.floors, W = f.W, y1 = hs[0] + f.y0, top = f.H - 1.05; if (!n || !F[1]) { f.band('coping', f.H - .15, { far: true, slot: 'metal', color: 0x5d676c }); return; } const M = L.color, lh = F[1].lh ?? F[1].h, all = Math.max(1, Math.round((top - y1) / lh));
  if (shop && f.y0 < 2) f.shopfront({ kind: 'plain', blinds: .05, signs: .2 }); f.band([[0, 0], [.2, 0], [.2, .34], [0, .34]], y1 - .2, { far: true, slot: kind === 'frame' ? 'wall' : 'metal', color: M });
  if (kind === 'frame') { for (let i = 0; i <= n; i++) f.put('fin', i === 0 ? .2 : i === n ? W - .2 : i * B, y1, { far: true, wallColor: M, o: { w: .4, h: f.H - y1, d: .16, mat: 'wall' } }); for (let j = 2; j <= all; j += 2) f.band([[0, 0], [.1, 0], [.1, .22], [0, .22]], y1 + (j - 1) * lh - .11, { far: true, slot: 'wall' }); }
  else if (kind === 'bands') for (let j = 1; j <= all; j++) f.band([[0, 0], [.26, .02], [.26, .1], [.03, .14], [.03, .62], [0, .62]], y1 + (j - 1) * lh + .32, { far: true, slot: 'metal', color: M });
  else { const m = kind === 'fins' ? n * 2 : n * 2; for (let i = 0; i <= m; i++) f.put('fin', Math.min(W - .05, Math.max(.05, i * W / m)), y1, { far: kind === 'fins' ? !(i & 1) : true, color: M, o: { w: kind === 'fins' ? .06 : .16, h: top - y1, d: kind === 'fins' ? .42 : .2, mat: 'metal', hex: kind === 'fins' ? 0x9ba3a6 : 0x57493b } }); for (let j = 3; j < all; j += 3) f.band([[0, 0], [.12, 0], [.12, .16], [0, .16]], y1 + j * lh, { far: true, slot: 'metal', color: M }); }
  if (f.y0 < 2 && !shop) { const c = Math.max(1, Math.round(W / 6)); for (let i = 0; i <= c; i++) f.put('fin', Math.min(W - .3, Math.max(.3, i * W / c)), .12, { far: true, wallColor: M, o: { w: .55, h: y1 - .3, d: .3, mat: 'wall' } }); if (f.main && W > 6) f.put('canopy', (Math.floor(n / 2) + .5) * B, 3.1, { far: true, o: { w: Math.min(4.6, W * .4) } }); }
  f.band([[0, 0], [.1, .02], [.1, .8], [.16, .86], [.16, 1], [0, 1]], top, { far: true, slot: kind === 'frame' ? 'wall' : 'metal', color: M });
}
export const parts = {
  fin: { meta: { size: { w: .1, h: 20, d: .3, mat: 'metal', hex: 0xffffff } }, build: (k, detail, { w, h, d, mat, hex }) => ({ [mat]: [k.box(w, h, d, hex, 0, h / 2, d / 2)] }) },
  canopy: { meta: { size: { w: 4 } }, build: (k, detail, { w }) => ({ metal: [k.box(w, .1, 1.5, 0x4a5054, 0, .3, .75), k.box(w + .06, .2, .05, 0x3a4044, 0, .3, 1.5), ...[-1, 1].map(s => k.box(.05, .2, 1.5, 0x3a4044, s * w / 2, .3, .75))], glow: detail ? [] : [-1, 0, 1].map(s => k.box(.16, .02, .16, 0xfff0d2, s * w * .3, .24, .8)) }) },
};
