// One of the crowd in src/people: a belted trench coat, dark tights and ankle boots.
// This file only feeds the album and the workshop; the people in the street are drawn by src/people.js.
import { statue } from '../people/statue.js';
export const meta = {
  id: 'ped_woman', name: 'Londoner in a trench coat',
  about: 'The trench coat was made for British officers in the First World War. A century on, it is still what London wears for drizzle.',
  kind: 'person',
};
export async function build(k, detail) { return { extra: await statue('trench_woman', { detail, pal: 0, pose: { v: 1.4, go: 1, ph: .08 } }) }; }
