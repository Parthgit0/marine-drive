// A Sheffield stand with two bicycles locked to it: one whole, one that has lost its front wheel. 1.8 x .95 m, along the kerb.
import { bicycle, gather } from './_bicycle.js';
export const meta = {
  id: 'bike_stand', name: 'Sheffield stand', kind: 'street',
  about: 'A steel hoop named after the city that first bent old gas pipes into bicycle stands. Lock the wheels too: this one is a wheel short.',
  place: { at: 'kerb', every: 62, chance: .3, districts: { soho: 1.3, city: 1, legal: 1, east: 1.2, south: 1, west: .7, westminster: .7 }, size: [1.85, 1], tall: 1.05, out: .95, walk: 1.6, group: [2, 4], gap: .25, face: 'along', turn: .03, apart: 30, near: 15, far: 85, maxNear: 5, maxFar: 26, colors: [0x23272c, 0x7d1b1e, 0x27466b, 0x2f5a46, 0xb9bcbc, 0xc9a13a, 0x4d6c7c, 0x15161a, 0xd9d6cc, 0x6b3f5b] },
};
export function build(k, detail) {
  const far = !!detail, hoop = far ? [k.rod([0, 0, -.36], [0, .76, -.36], .025, 0x8b9093, .025, 4), k.rod([0, 0, .36], [0, .76, .36], .025, 0x8b9093, .025, 4), k.rod([0, .76, -.36], [0, .76, .36], .025, 0x8b9093, .025, 4)] : [k.tube([[0, 0, -.37], [0, .4, -.37], [0, .66, -.365], [0, .765, -.3], [0, .78, -.2], [0, .78, .2], [0, .765, .3], [0, .66, .365], [0, .4, .37], [0, 0, .37]], .0245, 0x9ea3a6, 44, 9), ...[-.37, .37].map(z => k.cyl(.055, .062, .012, 0x6d7174, 14, 0, .006, z))];
  return { parts: gather(k, [[{ metal: hoop }], [bicycle(k, far, { bars: 'drop', crank: .7, chain: 0x1d1e20 }), [.17, 0, .06], [0, .03, -.09]], [bicycle(k, far, { frame: 0x1b1d21, bars: 'flat', guards: true, noWheel: true, crank: 2.3, chain: 0xc27a1c }), [-.18, -.012, -.02], [-.035, Math.PI - .04, -.1]]]) };
}
