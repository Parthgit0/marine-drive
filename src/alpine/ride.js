// How it rides on a hill: the ground under the wheels, the barriers, and a rider who has a certain strength and gets tired.
import { clamp, damp } from '../data.js';
import { Grid } from '../streets.js';
import * as R from './route.js';
import { height } from './land.js';
import { railAt } from './things.js';

export const MASS = 84, STEADY = 335, HARD = 640, SPENT = 235, TANK = 9000; // kg with the bike; watts; joules above steady before the legs are empty (about half a minute flat out)
const { smooth } = R;

/** What src/bike.js and src/feel.js ask of the streets, answered for one mountain road. */
export class Road {
  constructor() { this.names = []; this.name = [0]; this.one = [0]; this.w = [R.HALF * 2]; this.rank = [5]; this.solid = this.posts = { near: () => [] }; this.trees = new Grid(12); this.q = {}; }
  nearest(x, z) { const q = R.locate(x, z, {}); q.e = 0; return q; }
  side() { return [0, 0, 0, 0]; }
  clear() { return true; }
  pad(x, z) { return R.PADS.some(p => Math.hypot(x - p.x, z - p.z) < p.r); }
  surface(x, z) { const d = R.locate(x, z, this.q).d; return d < R.HALF ? 0 : d < R.SHOULDER || this.pad(x, z) ? 3 : 2; }
  wear(x, z) { return { kind: ['asphalt', 'paving', 'grass', 'gravel'][this.surface(x, z)] }; }
  height(x, z) { const q = R.locate(x, z, this.q); if (q.d > 5.3) return height(x, z); const y = q.y + .02 - .06 * clamp((q.d - 1) / 3.3, 0, 1); return q.d < R.SHOULDER ? y : y + (height(x, z) - y) * smooth(q.d - R.SHOULDER); }
  rise(x0, z0, x1, z1) { return this.height(x1, z1) - this.height(x0, z0); }
  /** Up (+) or down (-) in the direction of travel, as rise over run. */
  grade(x, z, fx, fz) { return clamp((this.height(x + fx * .9, z + fz * .9) - this.height(x - fx * .9, z - fz * .9)) / 1.8, -.8, .8); }
  bumpPosts(p, r) { if (r < .28) return null; for (const q of this.trees.near(p.x, p.z, 1)) { const dx = p.x - q[0], dz = p.z - q[1], d = Math.hypot(dx, dz), m = r + q[2]; if (d < m && d > 1e-4) { p.x += dx / d * (m - d); p.z += dz / d * (m - d); return { hit: m - d, nx: dx / d, nz: dz / d }; } } return null; }
  /** Barriers, the feet of the arches, and an end to wandering off. */
  resolve(p, r) {
    if (r < .4) return null; const q = R.locate(p.x, p.z, this.q), side = q.o < 0 ? -1 : 1, d = Math.abs(q.o), nx = -q.dz * side, nz = q.dx * side; let over = 0;
    if (railAt(q.s, side) && d > R.RAIL - r && d < R.RAIL + 1.6) over = d - (R.RAIL - r); else if (d > 24 && !R.PADS.some(a => Math.hypot(p.x - a.x, p.z - a.z) < a.r)) over = d - 24;
    if (over) { p.x -= nx * over; p.z -= nz * over; return { hit: over, nx: -nx, nz: -nz }; } return null;
  }
}

/** Gives a bike hills and a tired rider. bike.tank: 0..1. */
export function legs(bike, road) {
  bike.tank = 1; bike.watts = 0; bike.slope = 0; bike.hill = 0; bike.spin = 7;
  bike.drive = (dt, I, surf) => {
    const [fx, fz] = bike.fwd(), v = Math.max(0, bike.v), g = road.grade(bike.pos.x, bike.pos.z, fx, fz), empty = bike.blown; if (I.sprint && empty) I.sprint = false;
    const want = I.go ? I.sprint ? HARD : bike.tank < .06 ? SPENT + (STEADY - SPENT) * .5 : STEADY : 0; bike.watts = damp(bike.watts, want, want > bike.watts ? 3 : 8, dt);
    const spend = bike.watts - STEADY; bike.tank = clamp(bike.tank - (spend > 0 ? spend : spend * .42) * dt / TANK, 0, 1); if (bike.tank <= 0) bike.blown = true; else if (bike.tank > .2) bike.blown = false;
    bike.slope = damp(bike.slope, g, 9, dt); bike.hill = damp(bike.hill, Math.atan(g), 3.5, dt); bike.spin = damp(bike.spin, clamp(4.6 + v * .42 + (I.sprint ? 1.7 : 0), 5, 10.2), 3, dt);
    const push = Math.min(bike.watts / (MASS * Math.max(v, 1.6)), 3.4) * clamp((20 - v) / 5, 0, 1), roll = [.05, .06, .62, .26][surf] ?? .1, air = .27 / MASS * v * v; // nobody pedals much beyond 70 km/h
    return push - (v > .02 || I.go ? roll : 0) - air - 9.81 * Math.sin(Math.atan(g));
  };
}
