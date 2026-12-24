// Three: past the first drinkers of the evening, on the pavement between the glass blocks of Broadgate.
const c = (s, o) => [3228.5 + .937 * s + .35 * o, -1436.8 + .35 * s - .937 * o]; // s metres along the road, o metres to her left
const at = (s, o, y) => { const [x, z] = c(s, o); return [x, y, z]; };
const P = (who, pal, s, o, yaw, more = {}) => ({ who, pal, seed: pal + s, at: [...c(s, o), yaw], R: 'pint', L: 'pocket', hold: [['pint', 'R', { full: more.full ?? .9, dark: more.dark }]], ...more });
const toast = t => ['pint', 'toast', Math.max(0, Math.min(1, (t - .55) * 3, (2.1 - t) * 3))]; // glasses meet at .9
export default {
  id: 'broadgate', file: '06d_broadgate', beats: 4, time: [[0, 'gold']], sun: { az: 272, el: 14 }, ev: .9, take: 1, f: 4, gap: 30, clock: 60,
  lead: { ride: { pts: [c(-22, 1.2), c(-12, 1.2), c(0, 1.3), c(12, 1.5), c(30, 1.7), c(50, 1.7), c(75, 1.7)], speed: 5.6, start: 18.2 }, acts: [[0, 'ride'], [.3, 'ride', { look: .5 }]] },
  empty: [[...c(-3, 0), 9, 'people', 1], [...c(7, 6), 6, 'people', 1], [...c(4, -2), 14, 'cars', 1]],
  cues: [P('gilet_man', 0, 5.35, 5.6, 168, { do: t => ({ R: toast(t), nod: .05, look: -.1 }) }), P('office_woman', 2, 5.85, 4.55, 350, { full: .8, L: 'talk', do: t => ({ R: toast(t), nod: .06 * Math.sin(t * 4), look: .15 }) }), P('suit_man', 1, 6.4, 5.5, 262, { full: .75, dark: 1, do: t => ({ R: ['pint', 'gulp', Math.max(0, Math.min(1, (t - .5) * 2))], look: -.3 }) }),
    P('boss_woman', 2, 6.8, 4.6, 285, { full: .5, L: 'hip' }), P('chore_man', 0, 5.9, 6.6, 215, { full: .95, do: t => ({ look: -.3 + t * .1 }) })], // "Quick one?" "Just the one."
  dress: [['k6', c(12.5, 5.2), 200], ['k6', c(13.9, 5.2), 200], ['pillar_box', c(10.2, 4.6), 200]],
  build: [['swing', 'Monzo', -58]],
  cam: { f: 4, hand: .5, keys: [{ t: 0, p: at(-4.4, -.9, 1.1), look: at(10, 6.1, 2.6), mm: 31, focus: 6 }, { t: 2.4, p: at(-2.6, -.8, 1.25), look: at(12, 6.6, 2.8), mm: 31, focus: 9 }] },
};
