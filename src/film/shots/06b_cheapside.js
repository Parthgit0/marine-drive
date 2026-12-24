// The startup run, one: over the handlebars up Cheapside in the last sun, past a name on a flag, a Routemaster and a Tube complaint going the other way, under Bow Bells.
const c = (s, o) => [2334.9 + .967 * s + .26 * o, -685.7 + .257 * s - .966 * o]; // s metres east along the road, o metres to her left
export default {
  id: 'cheapside', file: '06b_cheapside', beats: 4, time: [[0, 'gold']], sun: { az: 268, el: 13 }, ev: .8, take: 1, gap: 40, clock: 30,
  lead: { ride: { pts: [c(-40, 2.1), c(-20, 2.1), c(0, 2.1), c(20, 2.1), c(40, 2.1), c(65, 2.1)], speed: [[0, 6.8], [2.4, 7.4]], start: 41 }, acts: [[0, 'ride']] },
  empty: [[...c(13, 6), 7, 'people', 1], [...c(18, 0), 46, 'cars', 1]],
  dress: [['k6', c(19, 5.4), 165], ['k6', c(20.4, 5.4), 165], ['pillar_box', c(15.5, 4.7), 165]],
  cues: [{ kind: 'routemaster', pts: [c(75, -1.9), c(40, -1.9), c(0, -1.9), c(-40, -1.9)], speed: 6.6, start: 38 }, { kind: 'taxi_classic', pts: [c(-10, 1.9), c(20, 1.9), c(60, 1.9), c(110, 1.9)], speed: 8.2, start: 27 }, { who: 'boss_woman', pal: 1, seed: 4, walk: { pts: [c(24, 4.9), c(12, 4.8), c(0, 4.7)], speed: 1.45, start: 8.2 }, pace: 1.45, R: 'call', L: 'coffee', hold: [['phone', 'R'], ['cup', 'L', { text: 'Bea', size: .95 }]], do: t => ({ look: .25 * Math.sin(t * 2), nod: .08 * Math.sin(t * 5) }) }], // "Central line's down. Again."
  cam: { hand: .35, bank: .45, keys: [{ t: 0, on: 'bars', p: [0, 1.72, -.5], look: [-3.2, -.5, 14], mm: 17 }, { t: 1.2, on: 'bars', p: [0, 1.72, -.5], look: [-4.6, -.2, 14], mm: 17 }, { t: 2.4, on: 'bars', p: [0, 1.72, -.5], look: [-7.4, 2.2, 14], mm: 17 }] },
};
