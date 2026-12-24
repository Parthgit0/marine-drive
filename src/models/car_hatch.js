// The commonest car in town. The body comes from tools/cars/cars.mjs.
import { car } from './_car.js';
export const meta = { id: 'car_hatch', name: 'Family hatchback', about: 'More than four in ten London homes have no car at all, which leaves a little more road for bicycles.', kind: 'vehicle', demo: { roll: .3 } };
export const build = (k, detail) => car(k, 'car_hatch', detail, { who: 0 });
