// What happens at a red light: people walk over the zebra and a car turns in from the side street. Road terms only, no drawing, so it runs in Node too. Nobody in here looks out for bicycles.
import * as R from './route.js';
export const light = (i, t) => { const p = (t + i * 13) % CYCLE; return p < 15 ? 2 : p < 17 ? 1 : 0; }; // 2 green, 1 amber, 0 red
export const CYCLE = 25; const since = (i, t) => (t + i * 13) % CYCLE - 17, EACH = 9, TURN = 5.5, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export class Crossings {
  constructor(T) { this.T = T; this.people = []; this.cars = []; this.x = []; }
  reset() { const r = (a, b) => this.T.rnd(a, b); this.people = []; this.cars = []; this.x = []; let id = 1e6; R.SIGNALS.forEach((s, k) => { for (let i = 0; i < EACH; i++) { const side = i % 2; this.people.push({ id: id++, person: 1, dir: 1, k, n: i, s: s + r(-1.35, 1.35), side, o: side ? r(6, 7.6) : r(-8.2, -6), rest: 0, L: .5, w: .28, v: 0, vo: 0, pace: r(1.65, 2.15), late: r(0, 1.1), hue: r(0, 1), walk: 0 }); } }); for (const p of this.people) { p.rest = p.o; p.home = p.s; } }
  /** Is anybody in the way at signal k just now? */
  busy(k) { return this.x.some(q => q.k === k); }
  update(dt, P) {
    const T = this.T, t = T.t, V = T.v; for (const p of this.people) { const e = since(p.k, t);
      if (!p.go && e > p.late && e < p.late + .3) { p.go = 1; p.side = 1 - p.side; p.rest = p.side ? 6 + p.hue * 1.6 : -6 - p.hue * 2.2; } const off = Math.abs(p.o - p.rest) > .05, d = Math.sign(p.rest - p.o); let v = p.go && off ? p.pace : 0; if (!off) p.go = 0;
      if (v && Math.abs(p.o) < 5.8) { const ahead = p.o + d * .9; for (const u of V) if (u.dir > 0 && Math.abs(u.s - p.s) < u.L / 2 + .45 && Math.abs(u.o - ahead) < u.w + .7) { v = 0; if (u.v < .4) { const k = p.s > u.s - .5 ? 1 : -1; p.s += k * 1.4 * dt; p.walk += 1.4 * dt; } break; } /* round a car that has stopped on the zebra; wait for one that moves */
        if (P.some(b => b.v < 4 && Math.abs(b.s - p.s) < 1.6 && Math.abs(b.o - ahead) < .9)) v = 0; } if (v && Math.abs(p.s - p.home) > .1) p.s += Math.sign(p.home - p.s) * .5 * dt;
      p.vo += clamp(v * d - p.vo, -5 * dt, 5 * dt); p.o += p.vo * dt; if (off && Math.abs(p.o - p.rest) < .06) p.vo = 0; p.walk += Math.abs(p.vo) * dt; }
    const near = P[0].s; R.SIGNALS.forEach((s, k) => { const c = this.cars.find(q => q.k === k); if (!c) { if (s > near - 60 && s < near + 380 && since(k, t) < -4) { const i = [0, 1, 2, 4, 5, 6][Math.floor(T.rnd(0, 6))], q = T.make(1, i, s + 6.6, 46, T.rnd() < .5 ? 2 : 3); Object.assign(q, { k, along: 0, u: 0, turn: 0, long: q.L, wide: q.w, cross: 1 }); this.cars.push(q); } } else if (s < near - 90) this.cars.splice(this.cars.indexOf(c), 1); });
    for (let i = this.cars.length - 1; i >= 0; i--) { const c = this.cars[i], s0 = R.SIGNALS[c.k] + 6.6, e = since(c.k, t), to = R.LANES[c.lane], front = c.o - c.long / 2; let top = 7; if (!c.out) { if (e > .3 && e < 2.2 && c.o < 26 && !V.some(u => u.s > s0 - 4.5 - u.L / 2 && u.s < s0 + (u.dir > 0 ? 15 : 3.4) + u.L / 2)) c.out = 1; else top = front < 20.6 ? 0 : Math.min(7, Math.sqrt(Math.max(0, front - 20.4) * 4)); }
      if (c.out && V.some(u => Math.abs(u.s - c.s) < u.L / 2 + c.wide + .8 && u.o < c.o && c.o - u.o < u.w + c.long / 2 + 3.5)) top = 0; c.u += clamp(top - c.u, -7 * dt, 2.6 * dt); c.along += c.u * dt; const straight = 46 - to - TURN, a = clamp((c.along - straight) / TURN, 0, Math.PI / 2); c.o = a > 0 ? to + TURN * (1 - Math.sin(a)) : 46 - c.along; c.s = s0 + (a > 0 ? TURN * (1 - Math.cos(a)) : 0); c.vo = -c.u * Math.cos(a); c.v = c.u * Math.sin(a); const f = a > Math.PI / 4; c.L = f ? c.long : c.wide * 2; c.w = f ? c.wide : c.long / 2; c.state.roll += c.u * dt; c.state.brake = top < c.u - .5 || c.u < .2 ? 1 : 0; R.at(c.s, c.o, c); c.yaw = c.yaw - Math.PI / 2 + a;
      if (a >= Math.PI / 2) { this.cars.splice(i, 1); Object.assign(c, { k: undefined, cross: 0, o: to, to, vo: 0, v: c.u, look: 2, drift: 4, next: 12 }); V.push(c); } }
    this.x = [...this.people.filter(p => Math.abs(p.o) < 5 && (p.go || p.vo)), ...this.cars.filter(c => c.o - c.w < 6)];
  }
}
