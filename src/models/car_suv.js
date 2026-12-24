// The body comes from tools/cars/cars.mjs.
import { car } from './_car.js';
export const meta = { id: 'car_suv', name: 'Big family 4x4', about: 'Londoners call these Chelsea tractors: they climb nothing steeper than the kerb on the school run.', kind: 'vehicle', demo: { roll: .3 } };
export const build = (k, detail) => car(k, 'car_suv', detail, { who: 1 });
