// Along the river at Pimlico with Battersea Power Station across the water: four chimneys, and Apple's London offices under them.
export default {
  id: 'battersea', file: '07b_battersea', beats: 4, time: [[0, 'gold'], [2.4, 'sunset']], ev: .35, take: 1, gap: 40, clock: 40, f: 5.6, haze: .7,
  lead: { ride: { pts: [[-1233, 2475.3], [-1214, 2477.8], [-1195.6, 2480.2], [-1172.8, 2484], [-1130, 2492.4], [-1064, 2507], [-1044, 2511.6]], speed: 6.4, start: 62 }, acts: [[0, 'ride'], [.5, 'ride', { look: -.6 }]] },
  empty: [[-1160, 2488, 46, 'cars', 1], [-1160, 2482, 16, 'people', 1]],
  cam: { f: 5.6, hand: .4, keys: [{ t: 0, on: 'lead', p: [-5.2, 1.15, -1.6], look: [14, 3.5, 1.2], mm: 33 }, { t: 2.4, on: 'lead', p: [-5.4, 1.2, -.6], look: [14, 3.7, .6], mm: 33 }] },
};
