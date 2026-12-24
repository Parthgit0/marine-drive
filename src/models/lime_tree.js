// Common lime: a tall dome that skirts nearly to the ground when let alone, with a fuzz of sprouts round the foot. 0: park; 1: street, lifted clear of the traffic.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'lime_tree', name: 'Lime tree', about: 'Not the citrus: this lime, or linden, flowers in July and hums with bees.', kind: 'tree' };
const both = { tiles: ['lime'], bark: 'ridged', barkTile: 1.6, tint: [1.04, 1.02, .9], droop: .5, up: .8, lean: .03, flare: 1.2 }, KINDS = [
  { ...both, seed: 21, h: 18, girth: .36, stem: [2, 6.4], pole: 1, crown: { y: 9.4, r: 5.4, up: 8.6, down: 7.2 }, boughs: 27, clumps: 6, spread: 2.1, cards: 12, size: 1.05, gap: .25, clear: 2, low: 1.7 },
  { ...both, seed: 24, h: 13, girth: .2, stem: [3.2, 5], pole: 1, crown: { y: 8, r: 3.5, up: 5, down: 4.4 }, boughs: 17, clumps: 5, spread: 1.6, cards: 15, size: .9, gap: .24, clear: 3 },
];
export const green = { variants: 2, make: v => tree(KINDS[v]), pic: true };
export const build = (k, detail) => stand(green, detail);
