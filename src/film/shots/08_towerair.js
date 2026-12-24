// Tower Bridge from downriver, the City behind it, a barge going home on the tide.
export default {
  id: 'towerair', file: '08_towerair', beats: 6, time: [[0, 'sunset']], take: 1, haze: .7, ev: -.3, centre: [3660, 250],
  cues: [{ kind: 'sailing_barge', y: -5.2, pts: [[3930, 380], [3860, 366], [3760, 350], [3660, 336]], speed: 3.2, start: 172 }, { kind: 'river_bus', y: -5.2, pts: [[3560, 262], [3660, 290], [3760, 312], [3900, 330], [4060, 350]], speed: 10, start: 125 }],
  cam: { hand: .1, keys: [{ t: 0, p: [3985, 30, 420], look: [3600, 44, 190], mm: 32 }, { t: 3.6, p: [3915, 78, 470], look: [3590, 46, 180], mm: 34 }] },
};
