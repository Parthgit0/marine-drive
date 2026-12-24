// A town bike with a basket, chained to somebody's railings in spite of the notice. .55 x 1.75 m.
import { bicycle, gather } from './_bicycle.js';
export const meta = {
  id: 'railing_bike', name: 'Bicycle on the railings', kind: 'street',
  about: 'Many London railings carry a notice that bicycles will be removed. The bicycle is usually chained to the notice.',
  place: { max: 2600, at: 'wall', rail: true, chance: .085, size: [1.75, .5], tall: 1.05, walk: 1.2, face: 'along', turn: .04, apart: 9, near: 14, far: 75, maxNear: 5, maxFar: 22, colors: [0x1b1d21, 0x2d5f57, 0x7d1b1e, 0xdad3bd, 0x8fb0b5, 0x1f3557, 0x15161a] },
};
export function build(k, detail) { return { parts: gather(k, [[bicycle(k, !!detail, { bars: 'town', guards: true, basket: true, brown: true, crank: 1.1, chain: 0x3a3d42 }), [-.02, 0, 0], [0, 0, .075]]]) }; }
