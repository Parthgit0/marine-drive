// The body comes from tools/cars/cars.mjs; here it gets its roof rack, ladders and the finger-writing on the back door.
import { car } from './_car.js';
export const meta = {
  id: 'white_van', name: 'White van',
  about: 'British slang has a name for its driver: "white van man". The rude finger-writing in the dirt is traditional too.',
  kind: 'vehicle',
  demo: { roll: .3, brake: 0 },
};
export const build = (k, detail) => car(k, 'white_van', detail, { who: 3, more({ add, extra, far }) {
  const T = k.THREE, ST = 0x85898b, AL = 0xb0b5b7, BLACK = 0x17191a, top = 2.43, bars = far ? [-.35, 2.2] : [-.3, .56, 1.42, 2.3];
  for (const z of bars) { add('metal', k.box(1.64, .03, .05, ST, 0, top, z)); if (!far) for (const s of [-1, 1]) add('matte', k.box(.03, .2, .06, BLACK, s * .8, 2.335, z, 0, 0, s * .14), k.box(.05, .02, .1, BLACK, s * .785, 2.252, z)); }
  if (!far) { for (const s of [-1, 1]) add('metal', k.rod([s * .8, 2.5, -.42], [s * .8, 2.5, 2.42], .013, ST, .013, 6)); add('metal', k.cyl(.026, .026, 1.5, AL, 8, 0, 2.47, 2.42, 0, 0, Math.PI / 2)); }
  const ladder = (x, y, z0, z1, w, n, hex) => { const o = [], m = (z0 + z1) / 2, len = z1 - z0; for (const s of [-1, 1]) o.push(k.box(.028, .07, len, hex, x + s * w / 2, y, m)); for (let i = 0; i < n; i++) o.push(far ? k.box(w, .03, .03, hex, x, y, z0 + len * (i + .5) / n) : k.paint(new T.CylinderGeometry(.016, .016, w - .02, 5, 1, true), hex, x, y, z0 + len * (i + .5) / n, 0, 0, Math.PI / 2)); return o; };
  add('metal', ladder(.38, top + .05, -.72, 2.62, .42, far ? 5 : 12, AL)); if (far) return add('metal', k.box(.13, .11, 3, 0xa5a39a, -.28, top + .07, .9));
  add('metal', ladder(.38, top + .125, -.55, 2.72, .36, 12, 0xa0a6a9)); add('matte', k.cyl(.055, .055, 3.0, 0xb8b5aa, 14, -.28, top + .075, .9, Math.PI / 2), k.cyl(.06, .06, .06, 0x2c2f32, 14, -.28, top + .075, -.6, Math.PI / 2), k.cyl(.06, .06, .06, 0x2c2f32, 14, -.28, top + .075, 2.4, Math.PI / 2));
  for (const z of [-.3, 1.42]) add('cloth', k.box(.54, .01, .035, 0xa84a1c, .38, top + .168, z), k.box(.008, .16, .035, 0xa84a1c, .655, top + .085, z), k.box(.008, .16, .035, 0xa84a1c, .105, top + .085, z));
  extra.push(k.decal(k.card(.56, .28, -.42, 1.13, 2.7035), 512, 256, (c, w, h) => { c.strokeStyle = c.fillStyle = 'rgba(250,250,248,.9)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.translate(w / 2, h / 2); c.rotate(-.05); c.font = `400 ${h * .3}px "Marker Felt", "Chalkboard SE", "Comic Sans MS", cursive`; c.fillText('ALSO AVAILABLE', 0, -h * .2, w * .9); c.fillText('IN WHITE', 0, h * .17, w * .62); }, { clear: 1, key: 'white_van-dirt', rough: .6 }));
} });
