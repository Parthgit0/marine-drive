// Folds of worn cloth. A sewn and hung garment is still too smooth, so its fine mesh is creased here: rings that tilt and zigzag round limbs, a fan inside the elbow,
// pulls from the armpit and the crotch, a pile above cuffs and shoes, long falls in a coat. Heights are metres; valleys are narrow and ridges round, as in cloth.
import { V, clamp, smooth, lerp, noise, fbm } from './geo.mjs';
const bell = (x, w) => Math.exp(-((x / w) ** 2)), crease = n => { const t = Math.min(1, Math.abs(n - .5) * 2.4); return t * (1.7 - .7 * t); }; // 0 in the valley, 1 on the ridge
/** o.crease: how much this cloth folds (1 wool or cotton, .4 thick or stiff). Returns the height at body point b; info from over(). */
export function foldAt(p, q, kind, o) {
  const S = p.seed * 11.3, b = q.b, k = p.k; let h = 0;
  if (q.arm !== null && q.arm > -.05) { // sleeve
    const s = q.side < 0 ? 'L' : 'R', a = q.arm, A = p.j('arm' + s), E = p.j('fore' + s), H = p.j('hand' + s), ax = a < 1 ? V.mix(A, E, clamp(a)) : V.mix(E, H, clamp(a - 1)), x = (b[0] - ax[0]) * q.side, z = b[2] - ax[2], f = Math.atan2(x, -z), L = a * .27 * k, sd = S + (q.side > 0 ? 40 : 0);
    const zig = (noise(L * 9 + sd, 3, 1) - .5) * 2, t = L + .05 * zig * Math.sin(f + 1.2 * zig + sd), c = Math.cos(f), n = Math.sin(f);
    const r1 = crease(noise(c * .8 + sd, n * .8, t / .042)), r2 = crease(noise(c * 1.7 + sd + 9, n * 1.7, (t + .02 * n) / .028));
    const inner = .5 + .5 * Math.cos(f + .5), amp = .22 + .55 * bell(a - 1.02, .2) * (.45 + .8 * inner) + .34 * smooth(1.3, 1.6, a) * smooth(1.93, 1.72, a) + .35 * bell(a - .12, .2) * (x < 0 ? 1.3 : .3);
    h += (r1 - .4) * .0085 * amp + (r2 - .4) * .003 * amp;
    // the fan inside the elbow
    for (let i = -2; i <= 2; i++) { const d = L - .272 * k - i * (.011 + .02 * Math.abs(f + .3)) - .004 * zig; h -= .0055 * bell(d, .0085 + .003 * Math.abs(f)) * smooth(2.1, .5, Math.abs(f + .3)) * (.6 + .4 * noise(i * 3.1, sd, 2)); }
    h *= smooth(1.97, 1.8, a) * smooth(-.05, .1, a) * .9 + .1;
  } else if (kind === 'trousers' || (b[1] < p.hip - .03 && kind !== 'top')) {
    const side = b[0] < 0 ? -1 : 1, s = side < 0 ? 'L' : 'R', A = p.j('thigh' + s), E = p.j('shin' + s), H = p.j('foot' + s), y = b[1], ax = y > E[1] ? V.mix(E, A, clamp((y - E[1]) / (A[1] - E[1]))) : V.mix(H, E, clamp((y - H[1]) / (E[1] - H[1]))), x = (b[0] - ax[0]) * side, z = b[2] - ax[2], f = Math.atan2(x, -z), sd = S + (side > 0 ? 70 : 0), c = Math.cos(f), n = Math.sin(f);
    const zig = (noise(y * 6 + sd, 5, 2) - .5) * 2, t = y + .085 * zig * Math.sin(f + sd + zig), low = smooth(p.ankle + .3, p.ankle + .07, y), back = .5 - .5 * Math.cos(f);
    const r1 = crease(noise(c * .75 + sd, n * .75, t / lerp(.06, .034, low))), r2 = crease(noise(c * 1.5 + sd, n * 1.5 + 4, (t + .03 * n) / lerp(.034, .02, low)));
    const amp = .16 + .75 * low + .55 * bell(y - p.knee, .075) * (.5 + .9 * back) + .3 * bell(y - p.knee + .13, .08) + .4 * bell(y - p.hip + .1, .07) * back;
    h += (r1 - .4) * .0095 * amp + (r2 - .4) * .0035 * amp;
    // long soft falls down the leg
    h += (crease(noise(f * 1.1 + sd, y * 2.2, 7)) - .4) * .005 * smooth(p.crotch, p.crotch - .15, y) * (o.fit !== undefined && o.fit < .6 ? .2 : 1);
    // whiskers from the crotch towards the hips
    const cy = y - p.crotch - .01, cx = Math.abs(b[0]); for (let i = 0; i < 4; i++) { const d = cy + .035 - i * .026 - cx * (.05 + i * .24) - .006 * Math.sin(cx * 40 + i + S); h -= .0042 * bell(d, .009) * smooth(.0, .025, cx) * smooth(.15, .06, cx) * (b[2] < ax[2] + .03 ? 1 : .8) * (.55 + .45 * noise(i * 2.7, S, side)); }
    h *= smooth(p.waist - .01, p.waist - .06, y);
  }
  if (kind === 'top' || kind === 'skirt') if (q.arm === null || q.arm < .15) { // body of a top
    const z0 = p.j('spine2')[2], f = Math.atan2(b[0], -(b[2] - z0)), y = b[1], af = Math.abs(f), c = Math.cos(f), n = Math.sin(f), sideness = Math.abs(n), sd = S + 3, w = q.arm === null ? 1 : smooth(.15, -.05, q.arm);
    let g = 0; const zig = (noise(y * 5 + sd, 1, 4) - .5) * 2, t = y + (.05 + .05 * zig) * Math.cos(f * 2 + sd) + .11 * Math.max(0, sideness - .3) * zig;
    const waist = bell(y - p.waist - .03, .085 * k), amp = .1 + .62 * waist * (.35 + .9 * sideness) + (c < 0 ? .3 * bell(y - p.waist - .02, .1) : 0) + .25 * bell(y - p.crotch - .08, .09);
    g += (crease(noise(c * 1.1 + sd, n * 1.1, t / .046)) - .4) * .009 * amp + (crease(noise(c * 2.1 + sd, n * 2.1, t / .026)) - .4) * .003 * amp;
    // pulls from the armpit over chest and shoulder blade
    const S0 = p.j('arm' + (b[0] < 0 ? 'L' : 'R')), ux = Math.abs(S0[0]) - .03 - Math.abs(b[0]), uy = S0[1] - .085 * k - y; for (let i = 0; i < 4; i++) { const an = -.35 + i * .42 + .2 * noise(i * 3.3, S, c < 0 ? 5 : 1), d = ux * Math.sin(an) - uy * Math.cos(an), l = ux * Math.cos(an) + uy * Math.sin(an); g -= .0036 * bell(d, .013 + l * .07) * smooth(-.01, .02, l) * smooth(.19, .05, l) * (.5 + .5 * noise(i * 5.1, S, b[0] < 0 ? 1 : 2)); }
    // long falls: from the blades at the back, from the chest at the front
    g += (crease(noise(f * 2.6 + sd, y * 1.2, 11)) - .4) * .0045 * (.35 + .5 * smooth(p.waist + .3, p.waist, y));
    g *= smooth(p.neck[1] - .02, p.neck[1] - .13, y);
    h += g * w; }
  return h * (o.crease ?? 1);
}
const SOFT = { wool: .95, tweed: .8, denim: .85, knit: .7, chunky: .45, rib: .6, leather: .9, shell: 1 };
/** Creases a garment along its normals. */
export function fold(p, m, I, N, kind, o = {}) { const k = (SOFT[o.fab] ?? 1) * (o.puff ? .35 : 1) * (o.fit !== undefined && o.fit < .3 ? .12 : o.fit < .6 ? .55 : 1) * (o.creases ?? 1); for (let i = 0; i < N.length / 3; i++) { if (!I[i]) continue; const h = foldAt(p, I[i], kind, o) * k; for (let a = 0; a < 3; a++) m.P[i * 3 + a] += N[i * 3 + a] * h; } return m; }
/** How hollow (positive) or raised each point is against its surroundings, metres: for the shade that sits in folds. */
export function hollow(m, N, nb, times = 7) { let P = Float64Array.from(m.P); for (let k = 0; k < times; k++) { const o = P.slice(); for (let i = 0; i < nb.length; i++) { const L = nb[i]; if (!L.length) continue; for (let a = 0; a < 3; a++) { let s = 0; for (const j of L) s += o[j * 3 + a]; P[i * 3 + a] = o[i * 3 + a] * .4 + s / L.length * .6; } } } return Float32Array.from({ length: nb.length }, (_, i) => (P[i * 3] - m.P[i * 3]) * N[i * 3] + (P[i * 3 + 1] - m.P[i * 3 + 1]) * N[i * 3 + 1] + (P[i * 3 + 2] - m.P[i * 3 + 2]) * N[i * 3 + 2]); }
