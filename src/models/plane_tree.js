// London plane, the tree of London streets. 0: an old giant for the Embankment, the parks and the squares; 1 and 2: street trees kept high and narrow by the council's tree surgeons; 3: another giant, higher and more crooked, so that an avenue does not repeat; 4 and 5: pollards, cut back to the same fists every third winter.
import { tree, pollard, stand } from '../green/grow.js';
export const meta = {
  id: 'plane_tree', name: 'London plane',
  about: 'The London plane is a hybrid that sheds its bark in flakes, which is said to help it cope with sooty city air.',
  kind: 'tree',
};
const both = { tiles: ['planeA', 'planeB', 'planeA', 'planeC'], bark: 'plane', tint: [1, 1, 1], droop: .5, moss: .15, pale: .84 }, KINDS = [
  { ...both, seed: 3, h: 22, girth: .5, stem: [5, 7.6], crown: { y: 12.4, r: 8.4, up: 9.4, down: 8.6 }, boughs: 26, clumps: 8, spread: 2.5, cards: 13, size: 1.1, gap: .3, clear: 3.4, low: 1.72, limbs: 5 },
  { ...both, seed: 8, h: 16, girth: .27, stem: [4.2, 6.6], crown: { y: 10.2, r: 4.9, up: 5.8, down: 5.2 }, boughs: 19, clumps: 6, spread: 2, cards: 16, size: .92, gap: .25, clear: 4.6, lean: .09, limbs: 4 },
  { ...both, seed: 17, h: 14.5, girth: .3, stem: [3.8, 5], crown: { y: 9.6, r: 4.6, up: 4.8, down: 4.4 }, boughs: 18, clumps: 6, spread: 1.9, cards: 16, size: .92, gap: .28, clear: 4, knob: 1, lean: .05, limbs: 4 },
  { ...both, seed: 12, h: 22.5, girth: .47, stem: [6, 8.4], crown: { y: 13.2, r: 7.9, up: 9.2, down: 8.4, shift: [.5, -.4] }, boughs: 25, clumps: 8, spread: 2.5, cards: 13, size: 1.1, gap: .31, clear: 4, low: 1.7, lean: .1, knob: .8, limbs: 4 },
  { ...both, seed: 311, h: 9.6, girth: .3, fork: 3.7, arms: 6, reach: 1.75, rise: 2.7, fists: 2, shoots: 9, long: 2.2, cards: 5, size: .92 },
  { ...both, seed: 327, h: 8.4, girth: .22, fork: 3.3, arms: 5, reach: 1.25, rise: 2.4, fists: 2, shoots: 9, long: 1.9, cards: 5, size: .86 },
];
export const green = { variants: 6, make: v => (v > 3 ? pollard : tree)(KINDS[v]), pic: true };
export const build = (k, detail) => stand(green, detail);
