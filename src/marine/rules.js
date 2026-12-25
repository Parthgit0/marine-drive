// The rules of the race, one copy for everybody: the player and each rival own a Rules, and none of them can do what the others cannot. No drawing, so it runs in Node too.
import { clamp, damp } from '../data.js';
import { HALF, SIGNALS, CHECKS } from './route.js'; import { light } from './crossing.js';
export const CRUISE = 13.6, PUSH = 21, CLOSE = .85; // m/s pedalling, m/s boosting, metres of air that still count as close
export const BIKE = { L: .9, w: .2 }, EDGE = HALF - .25; // half length, half width: the real handlebar, so what looks like a gap is one; how far from the middle of the road a wheel may go

/** What a bike at s, o has run into: which vehicle, from which side, and how far to move back out of it. */
export function touch(T, s, o) {
  for (const v of T.all) { if (v.dir < 0) continue; const ds = s - v.s, d = o - v.o, a = v.L / 2 + BIKE.L - Math.abs(ds), b = v.w + BIKE.w - Math.abs(d); if (a <= 0 || b <= 0) continue;
    if (b < Math.min(.6, (v.w + BIKE.w) * .55) /* only its side or a corner: slide off, over a few frames */ || Math.abs(ds) < v.L / 2 - .3) return { v, side: 1, deep: b, ds: 0, d: (Math.sign(d) || 1) * Math.min(b, .1) }; const k = Math.sign(ds) || -1; return { v, side: 0, behind: k > 0, ds: k * a, d: 0 }; }
  return null;
}
export class Rules {
  /** say(kind, text, points): what the display should shout, if anybody is looking. */
  constructor(traffic, say = () => {}) { this.T = traffic; this.say = say; this.reset(); }
  reset() { this.boost = .25; this.combo = this.timer = this.points = this.close = this.best = this.hits = this.hurt = this.draft = this.t = this.was = 0; this.last = this.soaked = -9; this.slick = this.sweep = this.wade = 0; this.on = false; this.s0 = null; this.dare = null; this.mem = new WeakMap(); }
  /** How hard the legs push, m/s². most: a rider who does not want to go faster than this. Boost is used up all the same. */
  drive(dt, v, go, sprint, most = 99) { this.on = this.boost > 0 && sprint && go && !(this.hurt > 0); const top = Math.min(most, this.on ? PUSH : CRUISE + (this.draft > .3 ? 2.4 : 0)); return go ? clamp((top - v) * 1.7, v > top ? -2.2 : 0, this.on ? 8 : 4.6) : -.5 - v * v * .004; }
  /** After moving: what the traffic did to a bike at s, o that is doing v. riders: everybody else in the race. Hands back the new speed. */
  after(dt, s, o, v, hit, live, riders = []) {
    this.t += dt; this.hurt = Math.max(0, this.hurt - dt); const M = this.mem, note = q => { let m = M.get(q); if (!m) M.set(q, m = { seen: null, scraped: 0 }); return m; };
    if (hit && live && !hit.behind) { const q = hit.v, m = note(q), into = this.was - q.v; if (hit.side && !(q.person && hit.deep > .22)) { /* brushing a side costs a little speed and the points for that pass, never the ride */ if (m.scraped || q.person) v = Math.max(v, this.was); else { v = Math.max(v, this.was * .93); m.scraped = 1; m.seen = 'spoilt'; this.say('brush', 'Brushed!'); } } else if (into > 4.5 && !this.hurt) { v = Math.min(q.v * .4, 2); this.crash(q); } else v = Math.max(v, Math.min(this.was, q.v)); }
    const S = this.T.storm; this.slick = 0; this.sweep = 0; if (S?.on && live) { const w = S.wash(this.T.t, s, o); if (w > .05) { this.sweep = 3.4 * w; if (v > 7) v -= 7 * w * dt; this.slick = 1; if (this.t - this.soaked > 3) { this.soaked = this.t; this.say('soak', 'Soaked!'); } } else if (S.puddle(s, o)) { this.slick = 1; if (v > 9) v -= 3 * dt; if (!this.wade) this.say('puddle', ''); this.wade = 1; } else this.wade = 0; }
    this.was = Math.max(0, v); let tow = 0; const behind = (ds, d, reach, w, u, k, far) => { if (ds < -reach && ds > -reach - far && d < w + .2 && u > 4 && v > 4) tow = Math.max(tow, (1 - (-ds - reach) / far) * k); };
    for (const q of this.T.all) { if (q.dir < 0) continue; const ds = s - q.s, d = Math.abs(o - q.o), air = d - q.w - BIKE.w, reach = q.L / 2 + BIKE.L; if (ds < -40 || ds > 40) continue; behind(ds, d, reach, q.w, q.v, q.w > 1.2 ? 1.3 : 1, 9);
      if (ds < -reach) { const m = note(q); m.scraped = 0; m.seen = { air: 9, dv: 0 }; } else if (ds <= reach) { const e = M.get(q)?.seen; if (e && e !== 'spoilt') { e.air = Math.min(e.air, air); e.dv = Math.max(e.dv, v - q.v); } } else { const m = M.get(q), e = m?.seen; if (m) m.seen = null; if (live && e && e !== 'spoilt' && e.air < CLOSE && e.dv > 1.8) this.pass(e.air, q, e.dv); } }
    for (const q of riders) behind(s - q.s, Math.abs(o - q.o), BIKE.L * 2, BIKE.w, q.v, 1, 8); // another bike shelters you as well as a taxi does
    this.draft = damp(this.draft, tow, tow > this.draft ? 3 : 5, dt); if (this.draft > .3) this.boost = Math.min(1, this.boost + dt * .075); if (this.on) this.boost = Math.max(0, this.boost - dt * .27); if (this.combo && (this.timer -= dt) <= 0) this.combo = 0;
    if (live && this.s0 !== null) { SIGNALS.forEach((g, k) => { if (this.s0 < g - 2 && s >= g - 2 && light(k, this.T.t) === 0 && this.T.cross.busy(k)) this.dare = g + 11; }); if (this.dare !== null && s > this.dare) { this.dare = null; this.boost = Math.min(1, this.boost + .3); const p = 300 * (this.combo + 1); this.points += p; this.say('dare', 'Ran the red!', p); } // through people and turning cars, untouched
      for (const c of CHECKS) if (this.s0 < c && s >= c) { this.boost = Math.min(1, this.boost + .3); this.say('check', '', 0); } } this.s0 = s; return v;
  }
  pass(air, v, dv) { this.combo++; this.close++; this.best = Math.max(this.best, this.combo); this.timer = 4.5; const twin = this.t - this.last < .55; this.last = this.t; const tight = air < .4, p = Math.round((tight ? 20 : 10) * clamp(dv / 5, .4, 2.4)) * 10 * this.combo * (twin ? 2 : 1) * (this.on ? 2 : 1); this.points += p; this.boost = Math.min(1, this.boost + (tight ? .15 : .1) + (twin ? .1 : 0)); this.say(twin ? 'twin' : tight ? 'tight' : 'close', twin ? 'Threaded!' : tight ? 'Inches!' : 'Close!', p); v.honk = 2; }
  crash(v) { this.hits++; this.hurt = 1.1; this.combo = 0; this.boost = Math.max(0, this.boost - .5); this.dare = null; this.say('crash', v.person ? 'Watch out!' : 'Crash!'); v.honk = 2; }
}
