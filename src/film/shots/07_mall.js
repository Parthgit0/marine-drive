// Down The Mall behind the lead, the palace ahead and the sun low over it, as the guard comes the other way.
const m = (s, o) => [-90 - .844 * s + .536 * o, 185 + .536 * s + .844 * o];
const guard = Array.from({ length: 12 }, (_, i) => ({ kind: 'kings_guard', y: .02, pts: [m(712, -5.1 - (i % 2) * 1.05), m(640, -5.1 - (i % 2) * 1.05)], speed: 1.35, start: 118 - Math.floor(i / 2) * 1.5 }));
export default {
  id: 'mall', file: '07_mall', beats: 4, time: [[0, 'gold']], ev: .3, take: 1, traffic: .3, gap: 60, ban: ['routemaster', 'modern_bus'], f: 4, haze: .8,
  build: [['redroad', m(520, 0), m(900, 0)], ['flags', m(560, 0), m(850, 0), 34, 11.5]],
  lead: { ride: { pts: [m(560, 2.6), m(600, 2.6), m(640, 2.8), m(690, 2.6), m(720, 2.6)], speed: 7.2 }, acts: [[0, 'ride']] },
  empty: [[...m(556, -1), 22, 'people', 1]],
  cues: [...guard, { kind: 'taxi_classic', pts: [m(700, -2.6), m(660, -2.6), m(600, -2.6), m(540, -2.6)], speed: 8.5, start: 84 }, { kind: 'taxi_electric', pts: [m(760, -2.6), m(700, -2.6), m(620, -2.6), m(540, -2.6)], speed: 8.5, start: 124 }],
  cam: { f: 4, hand: .4, keys: [{ t: 0, on: 'lead', p: [2.3, 1.0, -11.2], look: [2.0, 1.95, 6], mm: 66 }, { t: 2.4, on: 'lead', p: [2.0, 1.2, -9.6], look: [1.9, 2.05, 6], mm: 66 }] },
};
