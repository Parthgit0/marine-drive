// Four others who want to be first. They ride by the player's own Rules, see the same traffic, and never get a push for being behind: what sets them apart is how often they look, how well they judge a gap and how early they spend their boost.
import { clamp, damp, hash } from '../data.js';
import * as R from './route.js';
import { Rules, touch, CRUISE, PUSH, BIKE, EDGE } from './rules.js';
// look: s between decisions; miss: m by which a gap is misjudged; near: m of air wanted; spend: boost saved up before using it; legs, burst: m/s at which they stop pushing, pedalling and boosting, never more than the player's own
export const RIDERS = [
  { name: 'Red', color: 0xd21f26, css: '#ff6b61', o: -1.2, look: .16, miss: .2, near: .24, spend: .4, legs: 12.2, burst: 18.1 }, { name: 'Blue', color: 0x1f62d6, css: '#7db4ff', o: 1.2, look: .2, miss: .24, near: .26, spend: .5, legs: 11.7, burst: 17 },
  { name: 'Green', color: 0x1f9a4c, css: '#6fdc93', o: -3.2, look: .26, miss: .3, near: .3, spend: .65, legs: 11.2, burst: 16.3 }, { name: 'White', color: 0xf0f0ea, css: '#ffffff', o: 3.2, look: .32, miss: .34, near: .33, spend: .75, legs: 10.8, burst: 15.7 },
];
const LINES = Array.from({ length: 21 }, (_, i) => -4.7 + i * .47);
class Rival {
  constructor(T, who, i) { Object.assign(this, who); this.i = i; this.T = T; this.r = new Rules(T); this.state = { roll: 0, crank: i, stand: 0 }; this.y = 0; }
  put(s, o = this.o0 ?? this.o) { this.o0 ??= this.o; Object.assign(this, { s, o, v: 0, vo: 0, aim: o, go: false, sprint: false, brake: false, next: this.look * this.i / 4, end: null, tilt: 0, n: 0 }); this.r.reset(); this.pose(0); }
  /** Looks 2.6 s ahead along each line, pedalling or boosting, and takes the one that gets furthest without touching. */
  plan(others) {
    const T = this.T, s = this.s, o = this.o, near = T.all.filter(q => q.dir > 0 && q.s > s - q.L / 2 - 2 && q.s < s + 62), k = Math.floor(this.r.t / 2.5), off = new Map(near.map(q => [q, (hash(q.id * 7 + this.i, k) - .5) * 2 * this.miss])); let best = -1e9, plan = [0, 0];
    for (const fast of this.r.boost > (this.sprint ? .03 : this.spend) && !this.r.hurt ? [1, 0] : [0]) for (const c of LINES) { let x = s, y = o, u = this.v, score = -Math.abs(c - this.aim) * .25, dead = 0; const top = fast ? PUSH : CRUISE;
      for (let i = 1; i <= 26 && !dead; i++) { u += (top - u) * .16; x += u * .1; y += clamp(c - y, -.26, .26); for (const q of near) { const qs = q.s + q.v * i * .1; if (Math.abs(qs - x) < q.L / 2 + 1.1 + i * .02) { const qo = q.vo ? q.o + q.vo * i * .1 : q.o + off.get(q) + clamp((q.to ?? q.o) - q.o, -.12 * i, .12 * i), air = Math.abs(qo - y) - q.w - BIKE.w; if (air < this.near + i * .006) { dead = i; break; } if (air < .8) score += .35; } }
        if (T.storm.on && i & 1 && T.storm.wash(T.t + i * .1, x, y) > .1) score -= 2.5;
        if (i < 14) for (const q of others) { const ds = q.s + q.v * i * .1 - x, d = Math.abs(q.o - y); if (Math.abs(ds) < 2.2 && d < .95) score -= 2; else if (ds > 2 && ds < 8 && d < .4) score += .12; } }
      score += (x - s) - (dead ? 34 - dead : 0) + (fast && !dead ? 2 : 0); if (score > best) { best = score; this.aim = c; plan = [fast, dead]; } }
    this.sprint = !!plan[0]; this.brake = plan[1] > 0 && plan[1] < 12 && this.v > 3; this.go = !this.brake;
  }
  update(dt, live, others) {
    if (live && (this.next -= dt) <= 0) { this.next = this.look; this.plan(others); } if (!live) { this.go = this.sprint = false; } if (this.end !== null) { this.sprint = false; this.brake = this.v > 7; this.go = !this.brake; }
    let v = this.v; if (live) { let a = this.r.drive(dt, v, this.go, this.sprint, this.sprint ? Math.min(PUSH, this.burst * this.T.form) : Math.min(CRUISE, this.legs * this.T.form) + (this.r.draft > .3 ? 2.4 : 0)); if (this.brake) a -= 7.6; v = Math.max(0, v + a * dt); } const was = this.vo, side = Math.min(3, v * .3); const grip = this.r.slick ? 3 : this.T.storm.on ? 6 : 7; this.vo += clamp(clamp((this.aim - this.o) * 2.6, -side, side) - this.vo, -grip * dt, grip * dt); this.o += this.r.sweep * dt;
    this.s += v * dt; this.o += this.vo * dt; const h = touch(this.T, this.s, this.o); if (h) { this.s += h.ds; this.o += h.d; if (h.d) this.vo = 0; } if (Math.abs(this.o) > EDGE) { this.o = clamp(this.o, -EDGE, EDGE); this.vo = 0; }
    this.v = this.r.after(dt, this.s, this.o, v, h, live, others); this.acc = dt ? (this.vo - was) / dt : 0; this.pose(dt);
  }
  pose(dt) { const p = R.at(this.s, this.o, this), S = this.state; this.yaw = p.yaw + Math.atan2(this.vo, Math.max(this.v, 3)); this.tilt = damp(this.tilt, clamp(Math.atan((this.acc || 0) / 9.81), -.5, .5), 7, dt); const st = S.stand = damp(S.stand, this.r.on ? 1 : 0, 5, dt), spin = this.go ? (this.r.on ? 11 : 8.6) * clamp(this.v / 6, .4, 1) : 0; this.spin = damp(this.spin || 0, spin, 6, dt); S.crank += this.spin * dt; S.roll += this.v * dt / .335; this.roll = -this.tilt + Math.sin(S.crank) * .07 * st + Math.sin(this.r.t * 23) * .16 * this.r.hurt; }
}
export class Rivals {
  constructor(traffic) { this.T = traffic; this.v = RIDERS.map((w, i) => new Rival(traffic, w, i)); this.reset(0); this.gone(); }
  reset(s) { for (const q of this.v) { q.off = false; q.put(s - (q.i > 1 ? 2.4 : 0)); } }
  /** Nobody else on the road, as behind the menu. */
  gone() { for (const q of this.v) q.off = true; }
  get on() { return this.v.filter(q => !q.off); }
  /** me: the player as { s, o, v }. t: seconds since the start. Hands back how far the player was elbowed sideways, m. */
  update(dt, live, me, t) {
    const L = this.on, all = [me, ...L]; for (const q of L) { q.update(dt, live, all.filter(p => p !== q)); if (live && q.end === null && q.s >= R.FINISH) q.end = t; }
    let nudge = 0; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], ds = b.s - a.s, d = b.o - a.o, w = .56 - Math.abs(d); if (w <= 0 || Math.abs(ds) >= BIKE.L * 2.1) continue; const n = Math.sign(d) || (i % 2 ? 1 : -1), k = n * Math.min(w / 2, 5 * dt); if (i) a.o = clamp(a.o - k, -EDGE, EDGE); else nudge -= n * Math.min(w / 2, 1.2 * dt); /* the player gives way less than they do */ b.o = clamp(b.o + k, -EDGE, EDGE); if (b.vo * k < 0) b.vo = 0; if (i && a.vo * k > 0) a.vo = 0; }
    return nudge;
  }
  /** Everybody in order: those who have finished by their time, the rest by where they are. */
  order(me) { return [me, ...this.on].sort((a, b) => a.end !== null && b.end !== null ? a.end - b.end : a.end !== null ? -1 : b.end !== null ? 1 : b.s - a.s); }
}
