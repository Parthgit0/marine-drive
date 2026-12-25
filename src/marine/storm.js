// Monsoon: puddles that take the grip away, and waves that come over the wall and across the road. Road terms only, no drawing, so it runs in Node too. Everybody in the race meets the same water.
import { hash, lerp } from '../data.js'; import * as R from './route.js';
export const CELL = 15, RISE = .9, WASH = 1.9, HALF = 6.5; // a puddle at most every 15 m; seconds a wave climbs before it falls, seconds it runs over the road, half its length
export const PUDDLES = Array.from({ length: Math.ceil(R.END / CELL) }, (_, i) => i > 2 && hash(i, 201) < .5 ? { s: (i + lerp(.3, .7, hash(i, 202))) * CELL, o: lerp(-4.2, 4.2, hash(i, 203)), a: lerp(2, 4.2, hash(i, 204)), b: lerp(.6, 1.15, hash(i, 205)) } : null);
export const SITES = []; for (let s = 130, i = 0; s < R.BEACH - 30; s += 74 + hash(i, 211) * 40, i++) if (s < R.FLYOVER - 25 || s > R.FLYOVER + 140) SITES.push({ s, every: lerp(8, 13, hash(i, 212)), late: hash(i, 213) * 13, far: lerp(-2.6, 1.2, hash(i, 214)) });
export class Storm {
  constructor() { this.on = false; }
  /** Seconds since the wave at this place began to climb. */
  age(q, t) { return (t + q.late) % q.every; }
  /** How far over the road its water has come, as o, or null. */
  front(q, t) { const e = this.age(q, t) - RISE; if (e < 0 || e > WASH) return null; const u = Math.min(1, e / .55); return lerp(R.EDGE.kerb, q.far, 1 - (1 - u) ** 2); }
  /** How hard water pushes at s, o: 0..1. */
  wash(t, s, o) { if (!this.on) return 0; for (const q of SITES) { const d = Math.abs(q.s - s); if (d > HALF) continue; const f = this.front(q, t); if (f !== null && o < f) return (1 - (this.age(q, t) - RISE) / WASH) * (1 - (d / HALF) ** 4); } return 0; }
  puddle(s, o) { if (!this.on) return false; const q = PUDDLES[Math.floor(s / CELL)]; return !!q && ((s - q.s) / q.a) ** 2 + ((o - q.o) / q.b) ** 2 < 1; }
}
