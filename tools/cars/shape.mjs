// The shape of a car body as a formula: a side view (silhouette), bent back towards the corners, cut by a side wall that leans in.
// Negative inside. x = half width (mirrored), y up, front to -z, metres.
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Smooth curve through points [[x, y], ...] that never overshoots (monotone cubic); constant outside. */
export function curve(P) {
  if (typeof P === 'number') return () => P; if (P.length === 1) return () => P[0][1]; const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  return x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, a = t * t * (3 - 2 * t); return P[i][1] * (1 - a) + P[i + 1][1] * a + h * t * (1 - t) * (m[i] * (1 - t) - m[i + 1] * t); };
}
/** Dense line through control points (centripetal Catmull-Rom). A point with a third number is a sharp corner. */
export function trace(P, closed = false, step = .012) {
  const out = [], n = P.length, at = i => closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)];
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), D = (p, q) => Math.max(1e-3, Math.hypot(p[0] - q[0], p[1] - q[1])) ** .5, t0 = 0, t1 = t0 + D(a, b), t2 = t1 + D(b, c), t3 = t2 + D(c, d), len = Math.hypot(b[0] - c[0], b[1] - c[1]), k = Math.max(1, Math.ceil(len / step));
    const m = (j, p0, p1, p2, u0, u1, u2) => (u2 - u1) && (u1 - u0) ? ((p1[j] - p0[j]) / (u1 - u0) - (p2[j] - p0[j]) / (u2 - u0) + (p2[j] - p1[j]) / (u2 - u1)) : 0; const T1 = [0, 1].map(j => b[2] || (a === b) ? (c[j] - b[j]) : m(j, a, b, c, t0, t1, t2) * (t2 - t1)), T2 = [0, 1].map(j => c[2] || (c === d) ? (c[j] - b[j]) : m(j, b, c, d, t1, t2, t3) * (t2 - t1));
    for (let q = 0; q < k; q++) { const t = q / k, t3_ = t * t * t, tt = t * t; out.push([0, 1].map(j => (2 * t3_ - 3 * tt + 1) * b[j] + (t3_ - 2 * tt + t) * T1[j] + (-2 * t3_ + 3 * tt) * c[j] + (t3_ - tt) * T2[j])); } }
  if (!closed) out.push(P[n - 1].slice(0, 2)); return out;
}
/** Signed distance to a closed outline, negative inside. */
export function outline(P) { const n = P.length; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } const f = (x, y) => { let d = 1e9, s = 1; for (let i = 0, j = n - 1; i < n; j = i++) { const ax = P[j][0], ay = P[j][1], bx = P[i][0], by = P[i][1], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1e-9)), dx = wx - ex * t, dy = wy - ey * t; d = Math.min(d, dx * dx + dy * dy); const c1 = y >= ay, c2 = y < by, c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s; } return s * Math.sqrt(d); }; f.box = [x0, y0, x1, y1]; return f; }
/** Polygon with rounded corners as a signed distance. */
export function poly(P, r = 0) { if (!r) return outline(P); // shrink by r, then grow again
  const n = P.length; let A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const s = Math.sign(A), Q = P.map((p, i) => { const a = P[(i + n - 1) % n], c = P[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [c[0] - p[0], c[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), n1 = [-u[1] / lu * s, u[0] / lu * s], n2 = [-v[1] / lv * s, v[0] / lv * s], k = Math.max(.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]), q = p[3] ?? r; return [p[0] + (n1[0] + n2[0]) / k * r, p[1] + (n1[1] + n2[1]) / k * r]; }), f = outline(Q), g = (x, y) => f(x, y) - r; g.box = [f.box[0] - r, f.box[1] - r, f.box[2] + r, f.box[3] + r]; return g; }
/** Table of a function on a grid, read back smoothly. */
function table(f, x0, y0, x1, y1, h) { const w = Math.ceil((x1 - x0) / h) + 1, n = Math.ceil((y1 - y0) / h) + 1, T = new Float64Array(w * n); for (let j = 0; j < n; j++) for (let i = 0; i < w; i++) T[j * w + i] = f(x0 + i * h, y0 + j * h); const c = (a, b, d, e, t) => b + .5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a)));
  return (x, y) => { const u = clamp((x - x0) / h, 1, w - 2.001), v = clamp((y - y0) / h, 1, n - 2.001), i = u | 0, j = v | 0, a = u - i, b = v - j, R = k => { const o = (j + k) * w + i; return c(T[o - 1], T[o], T[o + 1], T[o + 2], a); }; return c(R(-1), R(0), R(1), R(2), b); }; }
const round = (a, b, r) => { const p = Math.max(a + r, 0), q = Math.max(b + r, 0); return Math.min(-r, Math.max(a, b)) + Math.pow(p ** 2.4 + q ** 2.4, 1 / 2.4); };
/** s: a car from cars.mjs. Returns f(x, y, z) and what the rest of the workshop needs to know about the body. */
export function carBody(s) {
  const sil = trace(s.sil, true), raw = outline(sil), [z0, y0, z1, y1] = raw.box, prof = table(raw, z0 - .5, y0 - .3, z1 + .5, y1 + .3, .0125), sweep = curve(s.sweep.map(q => [q[0], q[1]])), power = curve(s.sweep.map(q => [q[0], q[2]])), crown = curve(s.crown), belt = curve(s.belt), plan = curve(s.plan), side = curve(s.side), sill = curve(s.sill ?? .2), rad = curve(s.edge), low = curve(s.lowEdge ?? .05), crease = s.crease && curve(s.crease.y), cf = s.crease && curve(s.crease.fade ?? 1), top = curve(s.top || [[0, 0]]);
  const [la, lb, lc = 0] = s.lean, W = s.W, soft = (x, k) => x > k ? x : x < -k ? 0 : (x + k) * (x + k) / (4 * k), arch = s.arch;
  const wide = (y, z) => { const b = belt(z), y0 = sill(z), t = (y - y0) / (b - y0), h = Math.max(0, y - b); let o = side(clamp(t, -.4, 1)) + plan(z) + soft(y - b, s.beltSoft ?? .012) * la + h * h * lb;
    if (crease) { const d = y - crease(z), k = cf(z) * ss(b + .02, b - .08, y); o += k * (s.crease.up * soft(d, .006) * ss(.16, .02, d) + s.crease.down * soft(-d, .012) * ss(-.3, -.03, d)); }
    if (arch) for (const [i, za] of s.axles.entries()) { const q = Math.hypot(z - za, y - s.r - (arch.up || 0)), R = arch.r?.[i] ?? arch.R, e = q - R; o -= arch.flare * Math.exp(-((e - .01) ** 2) / (arch.wide ** 2)) * ss(s.r - .3, s.r - .02, y); o -= (arch.haunch?.[i] ?? 0) * Math.exp(-(((z - za) / .5) ** 2) - (((y - s.r - R - .06) / .13) ** 2)); }
    if (s.scoop) { const c = s.scoop; o += c.d * ss(c.y0, c.y0 + .1, y) * ss(c.y1 + .04, c.y1 - .06, y) * ss(c.z0, c.z0 + .35, z) * ss(c.z1, c.z1 - .35, z); } return W - o; };
  const F = (x, y, z) => { x = Math.abs(x); const t = Math.min(1.25, x / W), sw = sweep(z) * t ** power(z), a = prof(z - sw, y + crown(z) * t ** 2.2), b = (x - wide(y, z)) * .93, r = lerp(low(z), rad(z), ss(.32, .5, (y - y0) / (y1 - y0))); let f = round(a, b, r); if (s.more) f = s.more(f, x, y, z, { round, ss, clamp }); return f; };
  const nose = new Map(), edge = (y, end) => { const k = Math.round(y * 200) * 2 + (end > 0 ? 1 : 0); if (!nose.has(k)) { const Y = Math.round(y * 200) / 200; let z = end > 0 ? -1e9 : 1e9; for (let i = 0; i < sil.length; i++) { const a = sil[i], b = sil[(i + 1) % sil.length]; if ((a[1] - Y) * (b[1] - Y) > 0) continue; const q = a[1] === b[1] ? a[0] : lerp(a[0], b[0], (Y - a[1]) / (b[1] - a[1])); z = end > 0 ? Math.max(z, q) : Math.min(z, q); } nose.set(k, Math.abs(z) > 1e8 ? end * 0 : z); } return nose.get(k); };
  /** Metres along the skin from the middle of the nose (end -1) or the tail (end 1), round the corner and down the side. */
  const around = (x, y, z, end) => { x = Math.abs(x); const t = Math.min(1.25, x / W), f = edge(y, end) + sweep(end < 0 ? z0 + .1 : z1 - .1) * t ** power(end < 0 ? z0 + .1 : z1 - .1); return x + Math.max(0, (z - f) * -end); };
  const grad = (x, y, z, h = .003) => { const a = F(x + h, y, z) - F(x - h, y, z), b = F(x, y + h, z) - F(x, y - h, z), c = F(x, y, z + h) - F(x, y, z - h), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l, l / (2 * h)]; };
  /** Slides a point onto the skin. */
  const onto = p => { for (let i = 0; i < 4; i++) { const f = F(...p), g = grad(...p); const d = clamp(f / Math.max(g[3], .3), -.03, .03); p = [p[0] - g[0] * d, p[1] - g[1] * d, p[2] - g[2] * d]; if (Math.abs(f) < 2e-5) break; } return p; };
  /** First point of the skin met from p in direction d. */
  const hit = (p, d, far = 6) => { let t = 0; for (let i = 0; i < 400 && t < far; i++) { const f = F(p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t); if (f < 2e-4) return [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t]; t += Math.max(4e-4, f * .5); } return null; };
  /** z with the bend towards the corners taken out. */ const flat = (x, z) => z - sweep(z) * Math.min(1.25, Math.abs(x) / W) ** power(z);
  return { F, grad, onto, hit, around, belt, wide, edge, flat, box: [z0, y0, z1, y1], sil };
}
