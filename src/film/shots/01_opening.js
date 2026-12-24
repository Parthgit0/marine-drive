// One take: out of the cloud over Westminster, down the Thames between Big Ben and the great wheel, over the Savoy and into the flower market in Southampton Street. The lead takes a bike, looks up, smiles, and rides at us.
export default {
  id: 'opening', file: '01_opening', beats: 21, time: [[0, 'two']], sun: { si: 7.6, exp: 1.35, az: 153, el: 44 }, centre: [438, -308], take: 3, ev: [[0, .1], [3.4, .1], [5.4, 0]], warmth: .1, warm: 16, f: 2.2, cost: 1.3, haze: .5,
  cloud: { lo: 420, hi: 700, cover: .58 }, free: [440.7, -306.4], empty: [[436, -309, 26, 'cars', 1], [437, -307, 7.5, 'people', 1]],
  build: [['grade', { con: 1.75, sat: 1.2, cool: .7, warm: 1.2, bloom: .03, key: .5 }], ['prune', [[444, -293, 2], [448.6, -295, 2], [448.7, -285.2, 2], [453.4, -287.5, 2]]], // the trees at the Strand end stand where the camera comes down
    ['board', 436.0, -303.3, 118, ['TULIPS', '£5 a bunch', '3 for £12']], ['bunting', [[436.0, -307.6, 6.2], [432.6, -312.6, 6.6], [428.9, -317.7, 6.4], [425.0, -323.0, 6.7]], 54], ['books', 438.6, -311.4, 234], ['pots', [[434.9, -301.6, 1.1], [435.4, -302.3, .85], [437.0, -313.4, 1.1], [428.9, -309.3, 1.1]]],
    ['folk', [
      { who: 'chore_man', pal: 1, wear: { jacket: 0x2f5a3c }, at: [434.9, -305.9], yaw: 118, R: 'offer', L: 'call', has: ['tulips'], y: 0 }, // "Lovely tulips! Fiver a bunch!"
      { who: 'old_woman', at: [435.6, -308.4], yaw: 262, R: 'arm', L: 'bag', has: ['carrier'], y: 0, nod: .2 }, { who: 'tourist_woman', at: [432.5, -309.6], yaw: 190, R: 'camera', has: ['camera'], y: 0 }, { who: 'office_woman', at: [433.6, -311.4], yaw: 168, L: 'arm', has: ['pinks'], R: 'offer', y: 0, see: [434.7, -306.3] },
      { who: 'student_f', at: [430.7, -313.0], yaw: 235, R: 'point', y: 0 }, { who: 'student_m', at: [431.3, -313.9], yaw: 250, R: 'pocket', L: 'pocket', y: 0 }, { who: 'old_man', at: [437.6, -310.4], yaw: 40, R: 'arm', L: 'arm', y: 0, nod: .5 }, { who: 'shopper_woman', at: [436.2, -313.9], yaw: 60, R: 'bag', L: 'bag', has: ['paperbag', 'paperbagL'], y: 0 },
      { who: 'dad', at: [424.5, -322.5], yaw: 140, L: 'coffee', has: ['coffeeL'], v: .8, y: 0 }, { who: 'biker_woman', at: [431.4, -319.4], yaw: 150, L: 'coffee', has: ['coffeeL'], v: .9, y: 0 }]]],
  dress: [['flower_stall', [432.9, -304.4], 54], ['flower_stall', [429.8, -308.7], 54], ['flower_stall', [434.7, -317.2], 234], ['k6', [437.4, -314.2], 234], ['k6', [436.7, -315.2], 234], ['pillar_box', [440.6, -308.5], 234]],
  lead: {
    dock: [440.7, -306.4, 54], how: { side: -1, turn: 1.57, from: [-3.6, 3.0], speed: 5.4 }, hero: [[2.6, 'hire', { rate: 1.4 }], [11.3, 'go', { rate: 1.25 }]],
    walk: { pts: [[431.0, -314.6], [433.6, -311.6], [436.6, -309.0], [440.35, -306.85], [439.4, -306.1], [438.2, -306.2], [438.4, -306.0]], speed: [[0, 1.28], [5.9, 1.36], [6.7, .15], [6.9, 0], [7.2, .7], [8.1, .62], [8.5, 0]], start: 2.2 },
    bike: [[0, [440.7, -306.4, 54]], [6.8, [440.7, -306.4, 54]], [7.4, [439.6, -305.6, 68]], [8.0, [438.8, -305.9, 110]], [8.6, [438.5, -306.1, 144]]],
    from: 9.0, ride: { pts: [[438.5, -306.1], [440.6, -303.0], [443.0, -299.6], [446, -295.4], [452, -287]], speed: [[0, 0], [1.0, 0], [2.0, 2.5], [3.0, 4.6], [4, 5]] },
    acts: [[0, 'walk_up'], [6.6, 'undock'], [8.5, 'mount'], [9.0, 'look_up'], [10.0, 'push_off'], [10.9, 'ride']],
  },
  cam: { log: true, f: 2.2, ends: [1, .4], hand: [[0, .1], [4.4, .1], [6.2, .5], [12, .6]], keys: [
    { t: 0, p: [226, 545, 1600], look: [338, 0, 760], mm: 24 }, { t: 1.0, p: [296, 215, 1130], look: [392, 20, 560], mm: 24 }, { t: 1.9, p: [396, 128, 800], look: [500, 10, 180], mm: 24 }, { t: 2.7, p: [498, 104, 430], look: [500, 0, -110], mm: 24 }, { t: 3.5, p: [545, 88, 110], look: [452, 0, -270], mm: 25 },
    { t: 4.1, p: [506, 76, -178], look: [440, 0, -302], mm: 26 }, { t: 4.65, p: [464, 28, -267], look: [438.5, 0, -305], mm: 27 }, { t: 5.4, p: [442.2, 3.4, -298.0], look: [438.4, 1.3, -306.6], mm: 28 }, { t: 6.1, p: [439.8, 1.75, -299.7], look: [439.2, 1.2, -306.6], mm: 29 },
    { t: 7.2, p: [440.2, 1.6, -300.2], look: [438.9, 1.15, -306.4], mm: 31 }, { t: 8.4, p: [440.7, 1.52, -300.8], look: [438.5, 1.15, -306.2], mm: 35 }, { t: 9.9, p: [441.1, 1.5, -301.5], look: [0, 1.4, 0], lk: 1, mm: 46 }, { t: 11.4, p: [441.0, 1.48, -301.9], look: [0, 1.47, 0], lk: 1, mm: 60 }, { t: 12.6, p: [442.4, 1.1, -300.2], look: [0, 1.36, 0], lk: 1, mm: 28 } ] },
};
