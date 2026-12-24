// Feeder pillar: the steel box that feeds the street lamps, .62 x .32 x 1.05 m, grey, with a warning triangle. Door faces -z.
export const meta = {
  id: 'feeder_pillar', name: 'Feeder pillar', kind: 'street',
  about: 'Street lamps and traffic signals are fed from boxes like this. Nobody notices one until somebody leaves its door open.',
  place: { order: 23, at: 'junction', chance: .2, streets: ['main', 'high', 'side'], size: [.66, .36], tall: 1.1, out: .6, walk: 1.4, apart: 60, near: 14, far: 90, maxNear: 4, maxFar: 22 },
};
export function build(k, detail) {
  const far = !!detail, { box, rbox, cyl } = k, G = 0x6d7472, paint = [], matte = [box(.68, .1, .38, 0x8f8a7f, 0, .05)], metal = [];
  paint.push(far ? box(.62, .92, .32, G, 0, .56) : rbox(.62, .92, .32, .012, G, 0, .56)); const roof = k.put(k.plate([[-.2, 0], [.2, 0], [.2, .015], [.03, .06], [-.2, .02]], .68, 0x767d7a), { at: [0, 1.02, 0], rot: [0, Math.PI / 2, 0] }); paint.push(roof);
  if (!far) { paint.push(k.put(k.plate([[-.27, 0], [.27, 0], [.27, .82], [-.27, .82]], .016, 0x727977, [], .005), { at: [0, .15, -.164], rot: [0, Math.PI, 0] })); for (let i = 0; i < 6; i++) paint.push(box(.24, .01, .012, 0x3f4544, 0, .22 + i * .026, -.186, .5)); metal.push(cyl(.014, .014, .02, 0xb9bdba, 10, .22, .58, -.184, Math.PI / 2), cyl(.014, .014, .02, 0xb9bdba, 10, .22, .8, -.184, Math.PI / 2)); for (const y of [.3, .8]) metal.push(cyl(.012, .012, .08, 0x878d8a, 7, -.285, y, -.17)); }
  for (const g of paint) k.shade(g, (x, y, z, c) => { if (y < .45) c.lerp(new k.THREE.Color(0x6a5a44), .4 * (1 - y / .45)); });
  const sign = k.decal(k.card(.3, .36, 0, .7, -.1835, 0, Math.PI, 0), 200, 240, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#e5bd22'; c.fillRect(24, 16, 152, 150); c.fillStyle = '#121212'; c.beginPath(); c.moveTo(100, 28); c.lineTo(166, 142); c.lineTo(34, 142); c.fill(); c.fillStyle = '#e5bd22'; c.beginPath(); c.moveTo(100, 48); c.lineTo(150, 133); c.lineTo(50, 133); c.fill(); c.fillStyle = '#121212'; c.beginPath(); c.moveTo(106, 62); c.lineTo(86, 100); c.lineTo(99, 100); c.lineTo(92, 128); c.lineTo(114, 90); c.lineTo(101, 90); c.lineTo(112, 62); c.fill(); c.font = '700 14px sans-serif'; c.textAlign = 'center'; c.fillText('DANGER OF DEATH', 100, 159, 140); c.save(); c.translate(92, 208); c.rotate(-.1); c.fillStyle = '#c9c4b6'; c.fillRect(-60, -18, 120, 34); c.fillStyle = '#8e2f2a'; c.font = '700 19px sans-serif'; c.fillText('KEEP IT CLEAR', 0, 6, 108); c.restore(); }, { key: 'feeder-pillar', clear: 1, rough: .6 });
  return { parts: { paint, matte, ...(far ? {} : { metal }) }, extra: far ? [] : [sign] };
}
