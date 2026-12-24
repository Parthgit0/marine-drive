// Holly: a dark glossy cone, leafy nearly to the ground.
import { tree, stand } from '../green/grow.js';
export const meta = { id: 'holly_tree', name: 'Holly', about: 'Only female hollies carry berries, and only if there is a male tree near by.', kind: 'tree' };
const R = { seed: 61, tiles: ['holly'], bark: 'smooth', barkTile: 1, tint: [1.54, 1.57, 1.54], h: 7.5, girth: .12, stem: [.6, 2], pole: 1, crown: { y: 3.4, r: 1.95, up: 4, down: 2.7 }, boughs: 22, clumps: 5, spread: .9, cards: 9, size: .62, droop: .3, gap: .12, clear: .5, low: 1.75, lush: .1, thick: .3, twigs: 0 };
export const green = { make: () => tree(R), pic: true };
export const build = (k, detail) => stand(green, detail);
