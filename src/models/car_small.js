// The body comes from tools/cars/cars.mjs.
import { car } from './_car.js';
export const meta = { id: 'car_small', name: 'City car', about: 'On a weekday a London car moves at about the speed of a bicycle.', kind: 'vehicle', demo: { roll: .3 } };
export const build = (k, detail) => car(k, 'car_small', detail, { who: 3 });
