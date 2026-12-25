// The game itself: threading traffic at speed. Close passes and slipstream fill the boost, boost makes the next pass closer, and one bump empties it.
import { angleTo, clamp, damp } from '../data.js';
import * as R from './route.js';
import { height as land } from './town.js';
export const CRUISE = 12.6, PUSH = 19.5, CLOSE = .85; // m/s pedalling, m/s boosting, metres of air that still count as close
const BIKE = { L: .9, w: .32 }; // half length, half width at the bars

/** What src/bike.js and src/feel.js ask of the streets. */
export class Road {
  constructor(traffic) { this.T = traffic; this.names = []; this.name = [0]; this.one = [1]; this.w = [R.HALF * 2]; this.rank = [2]; this.solid = this.posts = { near: () => [] }; this.q = {}; this.hit = null; }
  nearest(x, z) { const q = R.locate(x, z, {}); q.e = 0; return q; }
  side() { return [0, 0, 0, 0]; }
  clear() { return true; }
  bumpPosts() { return null; }
  surface(x, z) { const o = R.locate(x, z, this.q).o; return o > R.EDGE.kerb && o < R.EDGE.median ? 0 : 1; }
  wear() { return { kind: 'asphalt' }; }
  height(x, z) { return land(R.locate(x, z, this.q).o); }
  resolve(p, r) {
    if (r < .4) return null; const q = R.locate(p.x, p.z, this.q), rx = -q.dz, rz = q.dx; let out = null; const move = (ds, d) => { p.x += q.dx * ds + rx * d; p.z += q.dz * ds + rz * d; };
    for (const v of this.T.v) { if (v.dir < 0) continue; const ds = q.s - v.s, d = q.o - v.o, a = v.L / 2 + BIKE.L - Math.abs(ds), b = v.w + BIKE.w - Math.abs(d); if (a <= 0 || b <= 0) continue; if (b < a * .8 || b < .3 /* only a corner: glance off */ || Math.abs(ds) < v.L / 2 - .3) { const k = Math.sign(d) || 1; move(0, k * b); out = { hit: b, nx: rx * k, nz: rz * k }; this.hit = { v, side: 1 }; } else { const k = Math.sign(ds) || -1; move(k * a, 0); out = { hit: a, nx: q.dx * k, nz: q.dz * k }; this.hit = { v, side: 0, behind: k > 0 }; } break; }
    const lim = R.HALF - .25; if (Math.abs(q.o) > lim) { const k = Math.sign(q.o), b = Math.abs(q.o) - lim; move(0, -k * b); out ??= { hit: b, nx: -rx * k, nz: -rz * k }; } return out;
  }
}

export class Game {
  /** say(kind, text, points): what the display should shout. */
  constructor(bike, road, traffic, say) { this.b = bike; this.r = road; this.T = traffic; this.say = say; this.reset(); bike.spin = 9;
    bike.drive = (dt, I) => { const v = bike.v; this.on = this.boost > 0 && I.sprint && I.go && !(this.hurt > 0); if (I.sprint && !this.on) I.sprint = false; const top = this.on ? PUSH : CRUISE + (this.draft > .3 ? 2.4 : 0); if (!I.steer) { const h = this.road?.yaw; if (h !== undefined && Math.abs(angleTo(bike.yaw, h)) < .7) bike.yaw += angleTo(bike.yaw, h) * (1 - Math.exp(-dt * 4.2)); } /* hands off the bars, the bike runs straight along the road */ bike.spin = this.on ? 11 : 8.6; return I.go ? clamp((top - v) * 1.7, v > top ? -2.2 : 0, this.on ? 8 : 4.6) : -.5 - v * v * .004; }; }
  reset() { this.boost = .25; this.combo = 0; this.timer = 0; this.points = 0; this.close = 0; this.best = 0; this.hits = 0; this.hurt = 0; this.draft = 0; this.last = -9; this.t = 0; this.on = false; for (const v of this.T.v) v.seen = null; }
  update(dt, live) {
    const b = this.b, q = R.locate(b.pos.x, b.pos.z, {}); this.road = { ...q, yaw: Math.atan2(q.dx, -q.dz) }; this.s = q.s; this.o = q.o; this.t += dt; this.hurt = Math.max(0, this.hurt - dt); const h = this.r.hit; this.r.hit = null;
    if (h && live && !(h.behind)) { const into = h.side ? 2.2 + Math.abs(this.was - h.v.v) * .22 : this.was - h.v.v; if (into > 4 && !this.hurt) { b.v = Math.min(h.v.v * .4, 2); this.crash(h.v); } else if (into > 1.4 && !h.v.scraped) { b.v = Math.max(b.v, this.was * .78); h.v.scraped = 1; h.v.seen = 'spoilt'; if (this.combo) this.say('lost', 'Scrape'); this.combo = 0; } else b.v = Math.max(b.v, Math.min(this.was, h.v.v)); }
    this.was = Math.max(0, b.v); let tow = 0; for (const v of this.T.v) { if (v.dir < 0) continue; const ds = q.s - v.s, d = Math.abs(q.o - v.o), air = d - v.w - BIKE.w, reach = v.L / 2 + BIKE.L;
      if (ds < -reach && ds > -reach - 9 && d < v.w + .2 && v.v > 4 && b.v > 4) tow = Math.max(tow, (1 - (-ds - reach) / 9) * (v.w > 1.2 ? 1.3 : 1));
      if (ds < -reach) { v.scraped = 0; v.seen = { air: 9, dv: 0 }; } else if (ds <= reach) { if (v.seen && v.seen !== 'spoilt') { v.seen.air = Math.min(v.seen.air, air); v.seen.dv = Math.max(v.seen.dv, b.v - v.v); } } else { const e = v.seen; v.seen = null; if (live && e && e !== 'spoilt' && e.air < CLOSE && e.dv > 1.8) this.pass(e.air, v, e.dv); } }
    this.draft = damp(this.draft, tow, tow > this.draft ? 3 : 5, dt); if (this.draft > .3) this.boost = Math.min(1, this.boost + dt * .075); if (this.on) this.boost = Math.max(0, this.boost - dt * .27); if (this.combo && (this.timer -= dt) <= 0) this.combo = 0;
  }
  pass(air, v, dv) { this.combo++; this.close++; this.best = Math.max(this.best, this.combo); this.timer = 4.5; const twin = this.t - this.last < .55; this.last = this.t; const tight = air < .4, p = Math.round((tight ? 20 : 10) * clamp(dv / 5, .4, 2.4)) * 10 * this.combo * (twin ? 2 : 1) * (this.on ? 2 : 1); this.points += p; this.boost = Math.min(1, this.boost + (tight ? .15 : .1) + (twin ? .1 : 0)); this.say(twin ? 'twin' : tight ? 'tight' : 'close', twin ? 'Threaded!' : tight ? 'Inches!' : 'Close!', p); v.honk = 2; }
  crash(v) { this.hits++; this.hurt = 1.1; this.combo = 0; this.boost = Math.max(0, this.boost - .5); this.say('crash', 'Crash!'); v.honk = 2; }
}
