// A 240 litre wheelie bin, 1.07 m tall, .58 wide, .74 deep; the lid's colour says what goes in it. Handle and wheels to the wall (+z).
export const meta = {
  id: 'wheelie_bin', name: 'Wheelie bin', kind: 'street',
  about: 'It was first made in Slough in 1968, to move rubbish round a factory. The lid tells you what goes inside, and people put it all in anyway.',
  place: { max: 3000, at: 'home', streets: ['main', 'high', 'side', 'mews'], chance: .1, districts: { south: 1.5, east: 1.2, west: .7, '*': .8 }, size: [.6, .76], tall: 1.1, walk: 1.2, group: [1, 2], gap: .07, turn: .12, jitter: .12, apart: 5, dull: true, near: 14, far: 70, maxNear: 8, maxFar: 40, colors: [0x17191b, 0x17191b, 0x1f4c8a, 0x2c5a35, 0x6b4526, 0x2a2d30] },
};
export function build(k, detail) {
  const far = !!detail, { box, rbox, cyl, rod, put } = k, G = 0x2b2f31, g2 = 0x222527, matte = [], tint = [];
  // the tub: narrow at the foot, with a rim
  const ring = (y, w, z0, z1, r) => { const P = [], n = far ? 1 : 3; for (const [cx, cz, a0] of [[w / 2 - r, z1 - r, 0], [-w / 2 + r, z1 - r, 1], [-w / 2 + r, z0 + r, 2], [w / 2 - r, z0 + r, 3]]) for (let i = 0; i <= n; i++) { const a = (a0 + i / n) * Math.PI / 2; P.push([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]); } return P; };
  matte.push(k.skin([ring(.06, .43, -.22, .22, .05), ring(.3, .46, -.255, .25, .05), ring(.31, .475, -.265, .25, .05), ring(.9, .53, -.335, .29, .05), ring(.9, .57, -.355, .31, .05), ring(.975, .58, -.365, .315, .05)].reverse(), G, { closeU: true }));
  if (!far) { for (const x of [-.12, .12]) matte.push(box(.02, .5, .012, g2, x, .6, -.31, .12)); matte.push(box(.2, .2, .008, 0x373c3e, 0, .66, -.318, .12), box(.4, .02, .4, 0x141516, 0, .06, 0)); }
  // lid: a shallow dome a little too big, not quite shut because of the bag
  const lid = far ? [box(.59, .05, .72, 0xffffff, 0, .015, -.34)] : [rbox(.59, .74, .05, .05, 0xffffff, 0, .015, -.34, Math.PI / 2), rbox(.44, .52, .05, .05, 0xffffff, 0, .037, -.33, Math.PI / 2), rbox(.24, .04, .03, .012, 0xffffff, 0, .012, -.715)]; for (const g of lid) tint.push(put(g, { at: [0, .985, .335], rot: [-.045, 0, 0] })); // the wedge of the lid is hidden by its skirt
  if (!far) matte.push(rod([-.24, .955, .37], [.24, .955, .37], .016, g2, .016, 8), ...[-.24, 0, .24].map(x => box(.04, .05, .08, g2, x, .955, .335)));
  for (const s of [-1, 1]) matte.push(cyl(.1, .1, .05, 0x111213, far ? 8 : 16, s * .255, .1, .27, 0, 0, Math.PI / 2)); if (!far) { for (const s of [-1, 1]) matte.push(cyl(.05, .05, .056, 0x3a3e41, 12, s * .255, .1, .27, 0, 0, Math.PI / 2)); matte.push(rod([-.24, .1, .27], [.24, .1, .27], .012, 0x6b7074, .012, 6)); }
  for (const g of matte) k.shade(g, (x, y, z, c) => { if (y < .3) c.lerp(new k.THREE.Color(0x5d564a), .32 * (1 - y / .3)); });
  return { parts: { matte, tint } };
}
