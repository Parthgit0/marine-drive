// The body comes from tools/cars/cars.mjs.
import { car } from './_car.js';
export const meta = { id: 'car_grand', name: 'Luxury off-roader', about: 'Londoners call a big four-wheel drive that never leaves town a Chelsea tractor.', kind: 'vehicle', demo: { roll: .3 } };
export const build = (k, detail) => car(k, 'car_grand', detail, { who: 2 });
