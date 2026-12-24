// One of the crowd in src/people: grey suit, open wool coat, briefcase.
// This file only feeds the album and the workshop; the people in the street are drawn by src/people.js.
import { statue } from '../people/statue.js';
export const meta = {
  id: 'ped_city', name: 'City worker',
  about: 'More than half a million people work in the Square Mile, but only about nine thousand live there.',
  kind: 'person',
};
export async function build(k, detail) { return { extra: await statue('office_man', { detail, pal: 0, pose: { v: 1.45, go: 1, ph: .1, R: 'bag' }, has: ['briefcase'] }) }; }
