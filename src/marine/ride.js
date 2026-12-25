// The player's side of the race: what the road is to src/bike.js, and the rules applied to the bike.
import { angleTo } from '../data.js';
import * as R from './route.js';
import { Rules, touch, EDGE } from './rules.js';
import { height as land } from './town.js';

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
    const h = touch(this.T, q.s, q.o); if (h) { move(h.ds, h.d); this.hit = h; const k = Math.sign(h.ds || h.d); out = h.d ? { hit: Math.abs(h.d), nx: rx * k, nz: rz * k } : { hit: Math.abs(h.ds), nx: q.dx * k, nz: q.dz * k }; }
    if (Math.abs(q.o) > EDGE) { const k = Math.sign(q.o), b = Math.abs(q.o) - EDGE; move(0, -k * b); out ??= { hit: b, nx: -rx * k, nz: -rz * k }; } return out;
  }
}

export class Game extends Rules {
  constructor(bike, road, traffic, say) { super(traffic, say); this.b = bike; this.r = road; this.end = null; bike.spin = 9;
    bike.drive = (dt, I) => { const a = this.drive(dt, bike.v, I.go, I.sprint); if (I.sprint && !this.on) I.sprint = false; if (!I.steer) { const h = this.road?.yaw; if (h !== undefined && Math.abs(angleTo(bike.yaw, h)) < .7) bike.yaw += angleTo(bike.yaw, h) * (1 - Math.exp(-dt * 4.2)); } /* hands off the bars, the bike runs straight along the road */ bike.spin = this.on ? 11 : 8.6; return a; }; }
  reset() { super.reset(); this.end = null; }
  get v() { return this.b.v; }
  where() { const b = this.b, q = R.locate(b.pos.x, b.pos.z, {}); this.road = { ...q, yaw: Math.atan2(q.dx, -q.dz) }; this.s = q.s; this.o = q.o; }
  update(dt, live, riders) { this.where(); const h = this.r.hit; this.r.hit = null; this.b.v = this.after(dt, this.s, this.o, this.b.v, h, live, riders); if (this.sweep) this.shove(this.sweep * dt); }
  /** An elbow from another rider. */
  shove(d) { const q = this.road, p = this.b.pos; p.x += -q.dz * d; p.z += q.dx * d; }
}
