// The body comes from tools/cars/cars.mjs.
import { car } from './_car.js';
export const meta = { id: 'car_electric', name: 'Electric car', about: 'Every new London taxi since 2018 can run on electricity, and more and more private cars do too.', kind: 'vehicle', demo: { roll: .3 } };
export const build = (k, detail) => car(k, 'car_electric', detail, { who: 0 });
