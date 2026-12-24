// Black sacks and flattened boxes put out for the dustcart, 1.5 x .8 m, leaning on each other.
export const meta = {
  id: 'bin_bags', name: 'Rubbish out for collection', kind: 'street',
  about: 'In the narrow streets of the West End there is no room for bins, so shops leave sacks on the kerb at set hours, up to several times a day.',
  place: { at: 'kerb', max: 2600, every: 26, chance: .2, by: ['shop', 'pub', 'home', 'office'], districts: { soho: 2, legal: .9, city: .7, west: .8, east: 1.1, south: .9, westminster: .6 }, size: [1.45, .8], tall: .7, out: .62, walk: 1.2, turn: .15, apart: 14, solid: .35, near: 15, far: 75, maxNear: 8, maxFar: 40 },
};
export function build(k, detail) {
  const far = !!detail, { hash, THREE } = k, BLK = 0x111214, paint = [], matte = [];
  const sack = (i, x, z, r, h, lean = 0, hex = BLK) => { // a ball that sags, creased towards the knot
    const nu = far ? 8 : 26, nv = far ? 5 : 15, rows = []; for (let v = 0; v <= nv; v++) { const t = v / nv, a = t * Math.PI, row = []; for (let u = 0; u < nu; u++) { const b = u / nu * Math.PI * 2; let q = Math.sin(a) ** .72 * (1 + .1 * Math.sin(b * 2 + i * 2.1) + .05 * Math.sin(b * 3 + i)), up = (1 - Math.cos(a)) / 2; const neck = Math.max(0, (up - .62) / .38), fold = far ? 0 : (Math.sin(b * 9 + i * 3 + up * 3) * .5 + Math.sin(b * 15 + i) * .3) * (.05 + neck * .22) + (hash(u * 7 + i * 91, v) - .5) * .07; q *= 1 + fold; q *= 1 - neck * .45; row.push([Math.cos(b) * q * r, up ** .8 * h * (1 - neck * .06) + (up < .12 ? 0 : (hash(u + i * 50, v + 9) - .5) * (far ? 0 : .018)), Math.sin(b) * q * r]); } rows.push(row); }
    const g = [k.skin(rows.reverse(), hex, { closeU: true }), ...(far ? [] : [k.cyl(.02, .035, .05, hex, 7, 0, h * .96, 0), k.lathe([[.018, 0], [.05, .05], [.075, .085], [.05, .07], [0, .03]], hex, 9, 0, h * .97, 0)])]; paint.push(...g.map(q => k.put(q, { at: [x, 0, z], rot: [lean, i * 1.7, lean * .6] })));
  };
  sack(1, -.36, .06, .3, .56); sack(2, .1, -.12, .27, .48, .12); sack(3, .02, .2, .25, .6, -.1); if (!far) sack(4, -.12, -.2, .2, .34, .2, 0x181a1d);
  const card = (w, h, x, y, z, rx, ry, rz, hex) => { const b = k.put([k.box(w, h, .014, hex), ...(far ? [] : [k.box(w * .96, .03, .016, 0x8b6a45, 0, h * .16), k.box(.06, h, .017, 0xc9ab7c, w * .1, 0)])], { at: [x, y, z], rot: [rx, ry, rz] }); matte.push(...b); };
  card(.62, .5, .5, .27, .12, -.24, .16, .05, 0xa8835a); card(.5, .66, .47, .335, .2, -.26, .1, -.04, 0x96734b); if (!far) card(.4, .3, .55, .15, -.02, -.42, .3, .1, 0xb8946a);
  return { parts: { paint, matte } };
}
