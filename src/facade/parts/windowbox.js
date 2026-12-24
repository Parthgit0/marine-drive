// A planted window box. kind: 0 geraniums, 1 clipped box, 2 trailing ivy
export const meta = { id: 'windowbox', name: 'Window box', size: { w: 1, kind: 0 } };
export function build(k, detail, { w, kind }) {
  const leaf = [], n = Math.round(w * (kind === 1 ? 170 : 130)), G = kind === 1 ? [0x2c3a24, 0x34442a, 0x3e4c30] : [0x35452b, 0x424f33, 0x4f583a, 0x2e3c26]; // many small blades, not balls: a box plant has a ragged edge
  for (let i = 0; i < n; i++) { const a = k.hash(i, 3), b = k.hash(i, 5), c = k.hash(i, 7), x = ((i + .5) / n - .5) * w * .97, low = kind === 2 && b < .5, y = low ? .14 - .34 * a : .16 + (kind === 1 ? .17 : .2) * a, z = low ? .22 + .03 * c : .04 + .16 * b; leaf.push(k.put(k.paint(new k.THREE.ConeGeometry(.022 + .018 * c, .055 + .045 * b, 3, 1, true), G[i % G.length]), { at: [x, y, z], rot: [low ? 2.7 : .2 + 2.2 * (b - .35), 6.3 * c, 1.8 * (k.hash(i, 19) - .5)] })); }
  if (kind === 0) for (let i = 0; i < Math.round(w * 9); i++) { const h = k.hash(i, 11); leaf.push(k.put(k.ball(.026 + .012 * h, h > .6 ? 0x9c2530 : h > .3 ? 0xa84a66 : 0xb9aeb0, 0, 0, 0, 5, 3), { at: [(k.hash(i, 13) - .5) * w * .94, .27 + .12 * h, .06 + .15 * k.hash(i, 17)] })); }
  return { matte: k.box(w, .17, .19, [0x2f3331, 0x6b675c, 0x4a3d30][kind % 3], 0, .085, .11), leaf };
}
