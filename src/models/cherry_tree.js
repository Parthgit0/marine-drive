// Street cherry: short banded trunk, a vase of rising limbs, light round head.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'cherry_tree', name: 'Cherry tree', about: 'Japanese cherries line many quiet London streets and turn them pink for about ten days in April.', kind: 'tree' };
const R = { seed: 41, tiles: ['cherry'], bark: 'cherry', barkTile: .7, tint: [1, 1, 1], h: 7.2, girth: .13, stem: [1.7, 2.3], crown: { y: 4.6, r: 2.9, up: 2.7, down: 2.2 }, boughs: 13, clumps: 5, spread: 1.2, cards: 11, size: .8, droop: .1, up: 1, gap: .3, clear: 2, lean: .07, moss: .1, limbs: 4 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
