// Late Victorian shop with rooms over it, about 1870 to 1895: red or yellow brick, stone lintels, a shaped gable on some.
export const meta = { id: 'victorian_shop', name: 'Victorian shop with rooms over', years: [1870, 1895], districts: ['soho', 'covent', 'fitzrovia', 'marylebone', 'borough', 'waterloo', 'hatton', 'clerkenwell', 'holborn'],
  sample: { w: [5.5, 6.5, 5, 7, 6], h: [11.5, 13, 12, 14.5, 11], mat: ['red', 'stock', 'red', 'red', 'stock'], use: 'shop', d: 10, district: 'soho' } };

export function fits(p) {
  if (p.use !== 'shop' || (p.mat !== 'red' && p.mat !== 'stock') || p.H < 8 || p.H > 18 || p.W > 15) return 0;
  return (meta.districts.includes(p.district) ? .9 : .6) * (p.era === 'victorian' ? 1 : p.era === 'edwardian' ? .6 : .2);
}
export function roof(p) { return p.H < 12 ? { kind: 'pitched', rise: 2.6 } : 'parapet'; }

export function layout(f, h) {
  const p = f.plot, red = p.mat === 'red', n = Math.max(1, Math.round(f.W / 2.6)), hs = h.storeys(f.H - .9, { ground: 3.9, first: 3.3, upper: 3, attic: 2.6 });
  const floors = hs.map((H, i) => ({ h: H, n, head: 'stone', headH: .3, band: i === 1 ? .2 : 0,
    win: { w: i === 1 && h.chance(p, 'wide', .5) ? 1.7 : 1.05, h: H - 1.35, sill: .72, cols: 2, rows: 2, meet: 1, lights: i === 1 && h.chance(p, 'wide', .5) ? 2 : 1 } }));
  floors[0] = { h: hs[0], shops: Array.from({ length: Math.max(1, Math.round(f.W / 6)) }, (_, i) => ({ paint: h.pick(p, 'paint' + i, [0x21392f, 0x4b1a1c, 0x1c2836, 0x2a2622, 0xb9b09c]), sign: f.name(i), door: h.pick(p, 'door' + i, ['left', 'right']), sells: h.pick(p, 'sells' + i, ['shelves', 'cafe', 'clothes']), stall: .55, fascia: .6, top: hs[0] - .3 })) };
  return { wall: p.mat, color: p.color ?? h.pick(p, 'brick', red ? [0x8a4637, 0x7c3d31, 0x934d3b] : [0x96866a, 0x857659, 0x776a53]), trim: h.pick(p, 'stone', [0xc3baa5, 0xb5a98f, 0xd2ccbe]), frame: 0xdcd9cf, dirt: h.range(p, 'dirt', .5, 1), cornice: { top: .4, h: .34 }, floors };
}

export function dress(f, h) {
  const p = f.plot, L = f.L, top = f.H - .74;
  f.shopfront({ kind: 'old' });                                                           // the ground floor, names and blinds
  f.band('string', L.floors[1]?.y ?? 3.9, { far: true });
  f.each(o => { f.put('sill', o.x, o.y, { o: { w: o.w + .25 } }); f.put('lintel', o.x, o.y + o.h, { o: { w: o.w + .36, point: h.chance(p, 'point', .5) ? 1 : 0 } }); }, { from: 1 });
  f.band('small', top, { far: true }); f.put('blocks', f.W / 2, top + .1, { far: true, o: { len: f.W - .1, gap: .3, h: .14, w: .13, d: .12 } }); f.band('coping', f.H - .12, { far: true });
  if (f.main && p.roof !== 'pitched' && f.W < 9 && h.chance(p, 'gable', .4)) f.put('gable', f.W / 2, f.H, { far: true, stay: true, z: -.06, o: { w: f.W * .62 } });
  if (h.chance(p, 'pipe', .5)) f.put('pipe', f.W - .1, 3.9, { color: 0x2c2d2c, o: { h: top - 4.2 } });
}

// two shapes only this style needs; f.put finds them before the shared ones
export const parts = {
  lintel: { meta: { size: { w: 1.4, point: 0 } }, build: (k, detail, { w, point }) => ({ trim: k.put(k.plate(point ? [[-w / 2, 0], [w / 2, 0], [w / 2, .2], [0, .36], [-w / 2, .2]] : [[-w / 2, 0], [w / 2, 0], [w / 2, .3], [-w / 2, .3]], .07, 0xffffff), { at: [0, 0, .035] }) }) },
  gable: { meta: { size: { w: 3.6 } }, build: (k, detail, { w }) => { const a = w / 2, H = w * .55; return { wall: k.put(k.plate([[-a, 0], [a, 0], [a, H * .35], [a * .55, H * .45], [a * .5, H * .8], [0, H], [-a * .5, H * .8], [-a * .55, H * .45], [-a, H * .35]], .3, 0xffffff), { at: [0, 0, -.1] }), trim: [k.box(w * 1.04, .1, .4, 0xffffff, 0, .05, -.1), k.box(a * 1.06, .1, .42, 0xffffff, 0, H * .8, -.1), ...(detail ? [] : [k.ball(w * .05, 0xffffff, 0, H + w * .04, -.1), k.cyl(w * .1, w * .1, .06, 0xffffff, 14, 0, H * .55, .06, Math.PI / 2)])] }; } },
};
