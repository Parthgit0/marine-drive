// A cast iron grating in the pavement over a warm cellar, .75 x .5 m. src/air.js makes the steam that comes out of it.
export const meta = {
  id: 'steam_vent', name: 'Steaming grating', kind: 'street',
  about: 'Kitchens, laundries and boiler rooms lie under many London pavements. On a cold morning you can see where they are.',
  place: { at: 'kerb', every: 90, chance: .16, by: ['shop', 'pub', 'office'], districts: { soho: 2.2, city: 1, legal: 1, east: 1, '*': .5 }, size: [.8, .55], out: 1.1, flat: true, solid: 0, apart: 120, max: 300, order: 82, near: 40, far: 40, maxNear: 4, maxFar: 0, shadow: false },
};
export function build(k) {
  const { box } = k, metal = [], matte = [box(.76, .01, .5, 0x070707, 0, .001, 0)]; for (const s of [-1, 1]) metal.push(box(.8, .022, .035, 0x4f4c48, 0, .004, s * .26), box(.035, .022, .55, 0x4f4c48, s * .385, .004, 0)); for (let i = 0; i < 13; i++) metal.push(box(.018, .02, .5, i % 2 ? 0x5a5650 : 0x4a4743, (i - 6) * .056, .004, 0)); metal.push(box(.76, .02, .02, 0x4a4743, 0, .003, 0)); return { parts: { metal, matte } };
}
