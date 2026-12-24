// Written by tools/catalogue.mjs. Do not edit.
import * as d0 from './covers.js';
import * as d1 from './dirt.js';
import * as d2 from './tactile.js';
import * as d3 from './words.js';
export const KINDS = [d0, d1, d2, d3].flatMap(m => m.kinds || [m.kind]).filter(Boolean);
