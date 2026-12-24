// Four: Brushfield Street, a barrow and its trader at the kerb, and the white church at the end.
const c = (s, o) => [3510.2 + .998 * s + .06 * o, -1225 - .06 * s - .998 * o]; // s metres along the road, o metres to her left
export default {
  id: 'spitalfields', file: '06e_spitalfields', beats: 4, time: [[0, 'gold']], sun: { az: 250, el: 15 }, ev: .75, take: 1, gap: 40,
  lead: { ride: { pts: [c(-30, 1.6), c(-10, 1.6), c(10, 1.6), c(30, 1.6), c(60, 1.6), c(90, 1.6)], speed: 5.6, start: 43 }, acts: [[0, 'ride'], [.7, 'ride', { look: .5 }]] },
  dress: [['fruit_stall', c(27.6, 5.4), 178]], empty: [[...c(26, 6), 6, 'people', 1], [...c(10, 5), 7, 'people', 1]],
  cues: [{ who: 'old_man', pal: 0, seed: 5, stoop: .06, at: [...c(25.3, 4.7), 235], R: 'hail', L: 'bag', hold: [['bag', 'L']], do: t => ({ R: ['wide', 'hail', .5 - .5 * Math.cos(t * 4.2)], nod: -.12, look: -.2, lean: -.05 }) }, // "Pound a bowl! Pound a bowl!"
    { who: 'shopper_woman', pal: 1, seed: 2, at: [...c(28.6, 3.95), 350], R: 'talk', L: 'bag', hold: [['paperbagL', 'L', { color: 0x35587a }]] }],
  build: [['board', ...c(23.2, 4.3), 266, ['£1 a bowl', 'Plums', 'Two for £1.50']]],
  cam: { hand: .3, keys: [{ t: 0, on: 'lead', p: [1.6, 1.75, -3.8], look: [-3.2, 2.7, 12], mm: 25 }, { t: 2.4, on: 'lead', p: [1.9, 3.1, -7], look: [-4.4, 3.0, 14], mm: 25 }] },
};
