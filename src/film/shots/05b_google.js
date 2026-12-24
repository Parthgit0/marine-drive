// Google's London offices: along St Giles High Street under the red, yellow, orange and lime fronts of Central Saint Giles.
const g = (x, z) => [90.1 + x, -856.7 + z];
export default {
  id: 'google', file: '05b_google', beats: 4, time: [[0, 'gold']], sun: { az: 232, el: 24 }, ev: .55, take: 1, gap: 30, clock: 40, f: 5.6,
  lead: { ride: { pts: [g(-125, 11.4), g(-105, 11), g(-91, 11.6), g(-78, 11.6), g(-58, 11), g(-44.5, 9.4), g(-31, 7.6), g(-5, 2), g(8, 1)], speed: 6, start: 35 }, acts: [[0, 'ride'], [.4, 'ride', { look: .45 }]] },
  empty: [[...g(-70, 14), 30, 'cars', 1], [...g(-92, 17), 7, 'people', 1]],
  cam: { hand: .35, keys: [{ t: 0, on: 'lead', p: [2.6, 1.0, -6.4], look: [-5.2, 7.4, 16], mm: 20 }, { t: 2.4, on: 'lead', p: [2.8, 1.35, -7.6], look: [-6.4, 8.6, 16], mm: 20 }] },
};
