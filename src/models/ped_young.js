// One of the crowd in src/people: a student with a padded jacket, a backpack and a coffee.
// This file only feeds the album and the workshop; the people in the street are drawn by src/people.js.
import { statue } from '../people/statue.js';
export const meta = {
  id: 'ped_young', name: 'Young Londoner',
  about: 'London has run on coffee since 1652, when its first coffee house opened in an alley off Cornhill.',
  kind: 'person',
};
export async function build(k, detail) { return { extra: await statue('student_f', { detail, pal: 0, pose: { v: 1.3, go: 1, ph: .1, L: 'coffee' }, has: ['coffeeL'] }) }; }
