// Everything in the film that moves is a pure function of the shot's time, so any frame, or any sliver of a frame, can be asked for in any order.
import * as THREE from 'three';
import { hash, clamp, lerp } from '../data.js';
export const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const smoother = t => { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
/** 0 before a, 1 after b, eased between. */
export const ramp = (t, a, b) => smooth((t - a) / (b - a || 1e-6));

/** A smooth curve through timed values. keys: [[t, number | [numbers]], ...] or a plain value. ends: how much of the end slopes to keep, 0 stops softly. */
export function track(keys, ends = [0, 0]) {
  if (!Array.isArray(keys) || !Array.isArray(keys[0])) return () => keys; const T = keys.map(k => k[0]), vec = Array.isArray(keys[0][1]), n = T.length;
  return t => spline(T, i => vec ? keys[i][1] : [keys[i][1]], n, t, ends, vec, true); // a value that rests stays put: no swing past the keys
}
/** Cubic through points given by get(i) at times T[i]; the points themselves may move (they are asked for each time). */
export function spline(T, get, n, t, ends = [0, 0], vec = true, tame = false) {
  const out = v => vec ? v : v[0]; if (n === 1 || t <= T[0]) return out(get(0)); if (t >= T[n - 1]) return out(get(n - 1)); let i = 0; while (t > T[i + 1]) i++;
  const h = T[i + 1] - T[i], u = (t - T[i]) / h, a = get(i), b = get(i + 1), o = i > 0 ? get(i - 1) : null, c = i + 2 < n ? get(i + 2) : null, h0 = i > 0 ? h && T[i] - T[i - 1] : 1, h1 = c ? T[i + 2] - T[i + 1] : 1, r = [];
  for (let k = 0; k < a.length; k++) { const d = (b[k] - a[k]) / h; let m0 = o ? ((a[k] - o[k]) / h0 * h + d * h0) / (h + h0) : d * ends[0], m1 = c ? ((c[k] - b[k]) / h1 * h + d * h1) / (h + h1) : d * ends[1]; if (tame) { if (o && (a[k] - o[k]) * d <= 0) m0 = 0; if (c && (c[k] - b[k]) * d <= 0) m1 = 0; const l = 3 * Math.abs(d); m0 = clamp(m0, -l, l); m1 = clamp(m1, -l, l); } const u2 = u * u, u3 = u2 * u; r.push((2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * h * m1); }
  return out(r);
}

/** Smooth steady noise in -1..1: a hand holding a camera, never the same twice, always the same again. */
export function drift(t, seed) { const f = (t, s) => { const i = Math.floor(t), u = smoother(t - i); return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1; }; return f(t * .7, seed) * .62 + f(t * 1.7 + 9, seed + 1) * .27 + f(t * 4.3 + 5, seed + 2) * .11; }

/** A road to ride along: points [[x, z], ...] and speeds [[t, metres a second], ...]. at(t) gives place, heading, lean and turn of the wheels. */
export class Ride {
  constructor(pts, speed, height, { start = 0, flat = .8 } = {}) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'), L = c.getLength(); this.L = L; const n = this.n = Math.max(8, Math.ceil(L / .25)); c.arcLengthDivisions = n * 6; c.updateArcLengths(); const X = [], Z = [], H = [];
    for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n); X.push(p.x); Z.push(p.z); H.push(height ? height(p.x, p.z) : 0); } const D = this.d = L / n; let last = 0; const yaw = X.map((_, i) => { const a = Math.max(0, i - 1), b = Math.min(n, i + 1); let y = Math.atan2(X[b] - X[a], -(Z[b] - Z[a])); while (y - last > Math.PI) y -= 2 * Math.PI; while (y - last < -Math.PI) y += 2 * Math.PI; return last = y; });
    const soft = (A, m) => { const w = Math.round(m / D); return A.map((_, i) => { let s = 0, k = 0; for (let j = -w; j <= w; j++) { const q = 1 - Math.abs(j) / (w + 1); s += A[clamp(i + j, 0, n)] * q; k += q; } return s / k; }); }; this.X = X; this.Z = Z; this.Y = soft(H, .5); this.yaw = soft(yaw, flat); const ys = soft(yaw, 1.6); this.K = soft(ys.map((_, i) => (ys[Math.min(n, i + 1)] - ys[Math.max(0, i - 1)]) / D / 2), 1);
    const v = track(speed, [0, 0]), t1 = (Array.isArray(speed) ? speed.at(-1)[0] : 0) + 60, dt = 1 / 120; this.v = v; this.dt = dt; this.S = [start]; for (let i = 0; i * dt < t1; i++) this.S.push(this.S[i] + v((i + .5) * dt) * dt);
  }
  dist(t) { const k = clamp(t / this.dt, 0, this.S.length - 1.001), i = Math.floor(k); return lerp(this.S[i], this.S[i + 1], k - i); }
  /** Place at s metres along, straight on beyond the ends. */
  on(s, side = 0) { const k = clamp(s / this.d, 0, this.n - .001), i = Math.floor(k), f = k - i, g = A => lerp(A[i], A[i + 1], f), yaw = g(this.yaw), over = s < 0 ? s : Math.max(0, s - this.L); return { x: g(this.X) + Math.sin(yaw) * over + Math.cos(yaw) * side, y: g(this.Y), z: g(this.Z) - Math.cos(yaw) * over + Math.sin(yaw) * side, yaw, k: g(this.K), s }; }
  at(t, side = 0) { const s = this.dist(t), q = this.on(s, side), v = this.v(t); q.v = v; q.lean = clamp(Math.atan(v * v * q.k / 9.81), -.5, .5); q.steer = Math.atan(1.11 * q.k) + (v < 2.2 ? Math.sin(s * 2.1) * .05 * (1 - v / 2.2) * smooth(v) : 0); return q; }
}
