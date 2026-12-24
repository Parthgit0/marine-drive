// What collects in the gutter: a can, a crushed cup, a crisp packet, receipts, cigarette ends, a few leaves. A strip 2 m long, .4 wide, lying flat on the road.
export const meta = {
  id: 'gutter_litter', name: 'Litter', kind: 'street',
  about: 'The City sweeps its streets every night of the year. By noon the crisp packets are back.',
  place: { max: 4500, at: 'road', across: [.462, .47], every: 34, chance: .34, streets: ['high', 'side', 'mews'], districts: { soho: 1.7, east: 1.3, south: 1.2, city: .7, west: .6, '*': 1 }, size: [2, .3], flat: true, face: 'along', solid: 0, order: 80, near: 24, far: 24, maxNear: 9, maxFar: 0, shadow: false },
};
export function build(k, detail) {
  const { hash, box, cyl, put, THREE } = k, m = [], scrap = (w, l, hex, x, z, a, lift, i) => { const g = new THREE.PlaneGeometry(w, l, 3, 3); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let j = 0; j < p.count; j++) p.setY(j, .006 + hash(j + i * 17, 3) * lift); g.computeVertexNormals(); const q = k.paint(g, hex); k.shade(q, (X, Y, Z, c) => c.multiplyScalar(.75 + 9 * Y)); m.push(put(q, { at: [x, 0, z], rot: [0, a, 0] })); };
  if (detail) return { parts: { matte: [box(.1, .02, .1, 0x8d8778, 0, .01, 0)] } };
  scrap(.13, .18, 0xb8413a, -.02, -.62, .5, .035, 1); scrap(.12, .15, 0xcfcabb, .08, .35, 1.9, .03, 2); scrap(.06, .14, 0xe3e0d6, -.05, .02, .3, .012, 3); scrap(.07, .1, 0xd9d5c7, .06, -.25, 2.6, .012, 4); scrap(.2, .26, 0xb99b74, .02, .82, .2, .02, 5); scrap(.09, .12, 0x49688c, .04, -.88, 1.1, .03, 6);
  m.push(put(cyl(.032, .032, .11, 0x8f2f2c, 12), { at: [.04, .032, .12], rot: [Math.PI / 2, 0, .9] }), put(cyl(.033, .033, .012, 0xb4b7b8, 12), { at: [.085, .032, .155], rot: [Math.PI / 2, 0, .9] }), put(cyl(.04, .03, .1, 0xddd8cb, 11), { at: [-.04, .034, -.4], rot: [Math.PI / 2 - .1, 0, -.5], scale: [1, 1, .8] }));
  for (let i = 0; i < 9; i++) m.push(put(cyl(.004, .004, .028, i % 3 ? 0xc9a26a : 0xdeddd6, 4), { at: [hash(i, 1) * .3 - .15, .006, hash(i, 2) * 2 - 1], rot: [Math.PI / 2, 0, hash(i, 3) * 6] })); for (let i = 0; i < 16; i++) scrap(.05 + hash(i, 7) * .04, .06 + hash(i, 8) * .05, [0x7d6a37, 0x8d7440, 0x6a5a30, 0x5f6a34][i % 4], hash(i, 4) * .34 - .17, hash(i, 5) * 2 - 1, hash(i, 6) * 6, .02, 20 + i);
  return { parts: { matte: m } };
}
