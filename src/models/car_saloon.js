// The body comes from tools/cars/cars.mjs.
import { car } from './_car.js';
export const meta = { id: 'car_saloon', name: 'Executive saloon', about: 'Many London saloons are minicabs: look for the round licence disc in the back window.', kind: 'vehicle', demo: { roll: .3 } };
export const build = (k, detail) => car(k, 'car_saloon', detail, { who: 2 });
