// Trafalgar Square: the two Lutyens fountains (barbed quatrefoil pools, two-tier centrepiece, bronze merfolk and dolphins),
// and the four plinths: Fourth Plinth (empty, NW), George IV (NE), Napier (SW), Havelock (SE).
// The square is turned 15 degrees: local u runs along the terrace (roughly east), v towards Whitehall (roughly south).
const TURN = Math.PI / 12, ca = Math.cos(TURN), sa = Math.sin(TURN);
const POOLS = [[-30.95, .15], [17.8, -12.8]], PL = { fourth: [-52.8, -20.6], george: [26.3, -40.8], napier: [-40.1, 27], havelock: [37.4, 6.4] };
const world = ([cx, cz], u, v) => [cx + u * ca + v * sa, cz - u * sa + v * ca];
const LIFTS = [[10.45, -44.2], [-40.95, -30.4]];   // two glazed lift shafts at the foot of the terrace
const LOBE_AT = 8.9, LOBE_R = 5.32, SQ = 9.12;
/** Pool outline in local u,v: a square with a round lobe on each side. */
function quatrefoil(n) {
  const half = Math.acos(-(SQ - LOBE_AT) / LOBE_R) - Math.asin((SQ - LOBE_AT) / LOBE_R) * 2, out = [];
  for (let q = 0; q < 4; q++) { const b = q * Math.PI / 2, c = Math.cos(b), s = Math.sin(b), add = (x, y) => out.push([x * c - y * s, x * s + y * c]); for (let i = 0; i <= n; i++) { const a = -half + i / n * half * 2; add(LOBE_AT + Math.cos(a) * LOBE_R, Math.sin(a) * LOBE_R); } add(SQ, SQ); }
  return out;
}
const rectPts = (w, d) => [[w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2], [-w / 2, -d / 2]];
const outline = (at, pts) => pts.map(p => world(at, ...p).map(v => Math.round(v * 100) / 100));

export const meta = {
  id: 'trafalgar_fountains', name: 'Trafalgar Square fountains',
  about: 'Lutyens redesigned these fountains as memorials to Admirals Jellicoe and Beatty; the bronze merfolk were added after the war.',
  kind: 'landmark',
  at: [51.5080, -0.12795],
  replaces: [26376, 26377, 27475, 27476, 32479, 32480],
  solid: [...POOLS.map(p => outline(p, quatrefoil(6).map(([x, y]) => [x * 1.03, y * 1.03]))), outline(PL.fourth, rectPts(3.1, 4.5)), outline(PL.george, rectPts(3.1, 4.5)), outline(PL.napier, rectPts(3, 3)), outline(PL.havelock, rectPts(3, 3)), ...LIFTS.map(p => outline(p, rectPts(1.95, 3.45)))],
  demo: {},
};

// ---------- mouldings: a profile [[offset, y], ...] (bottom to top, offset outwards) swept round a closed plan
function moulding(k, pts, prof, hex, crease = .8) {
  const n = pts.length; let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }); const sg = area > 0 ? 1 : -1;
  const en = pts.map((p, i) => { const q = pts[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1; return [dz / l * sg, -dx / l * sg]; });
  const mit = pts.map((_, i) => { const a = en[(i + n - 1) % n], b = en[i], d = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / d, (a[1] + b[1]) / d]; });
  const soft = pts.map((_, i) => { const a = en[(i + n - 1) % n], b = en[i]; if (a[0] * b[0] + a[1] * b[1] < crease) return null; const x = a[0] + b[0], z = a[1] + b[1], l = Math.hypot(x, z); return [x / l, z / l]; });
  const m = prof.length, pn = []; for (let j = 0; j < m - 1; j++) { const dx = prof[j + 1][0] - prof[j][0], dy = prof[j + 1][1] - prof[j][1], l = Math.hypot(dx, dy) || 1; pn.push([dy / l, -dx / l]); }
  const ps = j => { const a = pn[j - 1], b = pn[j]; if (!a || !b || a[0] * b[0] + a[1] * b[1] < crease) return null; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; }, sj = prof.map((_, j) => ps(j));
  const P = [], N = []; for (let i = 0; i < n; i++) { const i2 = (i + 1) % n, na = soft[i] || en[i], nb = soft[i2] || en[i]; for (let j = 0; j < m - 1; j++) {
    const v = (q, h, nn, pp) => [[pts[q][0] + mit[q][0] * prof[h][0], prof[h][1], pts[q][1] + mit[q][1] * prof[h][0]], [nn[0] * pp[0], pp[1], nn[1] * pp[0]]], lo = sj[j] || pn[j], hi = sj[j + 1] || pn[j];
    const A = v(i, j, na, lo), B = v(i2, j, nb, lo), C = v(i2, j + 1, nb, hi), D = v(i, j + 1, na, hi); for (const q of sg > 0 ? [A, C, B, A, D, C] : [A, B, C, A, C, D]) { P.push(...q[0]); N.push(...q[1]); } } }
  const g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new k.THREE.Float32BufferAttribute(N, 3)); return k.paint(g, hex);
}
const ringPts = n => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; });
const turned = (k, prof, hex, n) => moulding(k, ringPts(n), prof.map(([r, y]) => [(r - 1) * Math.cos(Math.PI / n), y]), hex);

// ---------- sculpture: soft-blended solids turned into one skin (surface nets), so that figures look modelled and not assembled
const cap = (a, b, ra, rb = ra, k = .06) => ({ a, b, ra, rb, k }), ell = (c, r, rot = [0, 0, 0], k = .06) => ({ c, r, rot, k });
function chain(pts, rs, n = 14, k = .05, sq) { // round chain along a smooth curve
  const at = t => { const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), u = f - i, P = j => pts[Math.max(0, Math.min(pts.length - 1, j))], R = j => rs[Math.max(0, Math.min(rs.length - 1, j))], cr = (a, b, c, d) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); return [[0, 1, 2].map(q => cr(P(i - 1)[q], P(i)[q], P(i + 1)[q], P(i + 2)[q])), R(i) + (R(i + 1) - R(i)) * u]; };
  const o = []; for (let i = 0; i < n; i++) { const [a, ra] = at(i / n), [b, rb] = at((i + 1) / n); o.push(cap(a, b, ra, rb, k)); } return o;
}
const flipX = L => L.map(p => p.a ? { ...p, a: [-p.a[0], p.a[1], p.a[2]], b: [-p.b[0], p.b[1], p.b[2]] } : { ...p, c: [-p.c[0], p.c[1], p.c[2]], rot: [p.rot[0], -p.rot[1], -p.rot[2]] });
const both = (...L) => [...L.flat(), ...flipX(L.flat())];
const len = (x, y, z) => Math.sqrt(x * x + y * y + z * z), cut = p => ({ ...p, sub: 1 }), fine = L => L.map(p => ({ ...p, f: p.f || 1 })), head = L => L.map(p => ({ ...p, f: 2 }));
/** Body in broad cells, whatever is marked fine (hands, snouts) in small ones, heads in the smallest. */
const figure = (k, L, h, hf, tone, floor, hh = hf) => k.merge([0, 1, 2].map(f => [L.filter(p => (p.f || 0) === f), [h, hf, hh][f], f ? undefined : floor]).filter(q => q[0].length).map(([l, c, fl]) => sculpt(k, l, c, tone, fl)));
function sculpt(k, prims, h, tone, floor = -9) {
  const T = k.THREE, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  const Q = prims.map(p => { if (p.a) { for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p.a[i] - p.ra, p.b[i] - p.rb); hi[i] = Math.max(hi[i], p.a[i] + p.ra, p.b[i] + p.rb); } const d = [p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2]]; return { ...p, d, l2: d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-9 }; }
    const e = new T.Matrix4().makeRotationFromEuler(new T.Euler(...p.rot)).elements, R = Math.max(...p.r); for (let i = 0; i < 3; i++) { const x = Math.hypot(e[i] * p.r[0], e[4 + i] * p.r[1], e[8 + i] * p.r[2]); lo[i] = Math.min(lo[i], p.c[i] - x); hi[i] = Math.max(hi[i], p.c[i] + x); } return { ...p, e, m: Math.min(...p.r), R }; });
  const dist = (p, x, y, z, safe) => {
    if (p.a) { const X = x - p.a[0], Y = y - p.a[1], Z = z - p.a[2], t = Math.max(0, Math.min(1, (X * p.d[0] + Y * p.d[1] + Z * p.d[2]) / p.l2)); return len(X - p.d[0] * t, Y - p.d[1] * t, Z - p.d[2] * t) - p.ra - (p.rb - p.ra) * t; }
    const X = x - p.c[0], Y = y - p.c[1], Z = z - p.c[2], e = p.e, a = (X * e[0] + Y * e[1] + Z * e[2]) / p.r[0], b = (X * e[4] + Y * e[5] + Z * e[6]) / p.r[1], c = (X * e[8] + Y * e[9] + Z * e[10]) / p.r[2], k0 = len(a, b, c); if (safe) return Math.max((k0 - 1) * p.m, len(X, Y, Z) - p.R); return k0 < .05 ? -p.m : k0 * (k0 - 1) / len(a / p.r[0], b / p.r[1], c / p.r[2]);
  };
  const o = lo.map(v => v - h * 2.5), N = hi.map((v, i) => Math.ceil((v - o[i]) / h) + 3), [nx, ny, nz] = N, F = new Float32Array(nx * ny * nz).fill(1), B = 6, rad = h * B * .87, at = (x, y, z) => x + nx * (y + ny * z), near = [];
  for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
    const cx = o[0] + (bx + (B - 1) / 2) * h, cy = o[1] + (by + (B - 1) / 2) * h, cz = o[2] + (bz + (B - 1) / 2) * h; near.length = 0; let hit = false; for (const p of Q) { const d = dist(p, cx, cy, cz, true); if (d < rad + p.k + h * 2.4) { near.push(p); hit ||= d < rad + h * 2.4; } } if (!hit) continue;
    for (let z = bz; z < Math.min(nz, bz + B); z++) for (let y = by; y < Math.min(ny, by + B); y++) for (let x = bx; x < Math.min(nx, bx + B); x++) { let f = 1; const X = o[0] + x * h, Y = o[1] + y * h, Z = o[2] + z * h; for (const p of near) { const d = dist(p, X, Y, Z); if (p.sub) { f = Math.max(f, -d); continue; } const w = Math.max(p.k - Math.abs(f - d), 0) / p.k; f = Math.min(f, d) - w * w * p.k * .25; } F[at(x, y, z)] = f; }
  }
  const id = new Int32Array(F.length).fill(-1), P = [], G = [], C = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) { const c = at(x, y, z); let s = 0; for (let i = 0; i < 8; i++) if (F[c + C[i]] < 0) s++; if (!s || s === 8) continue; let X = 0, Y = 0, Z = 0, n = 0; for (const [a, b] of E) { const fa = F[c + C[a]], fb = F[c + C[b]]; if (fa < 0 === fb < 0) continue; const t = fa / (fa - fb); X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; } { let a = 0, b = 0, d = 0; for (let i = 0; i < 8; i++) { const f = F[c + C[i]]; a += i & 1 ? f : -f; b += i & 2 ? f : -f; d += i & 4 ? f : -f; } const l = len(a, b, d) || 1; G.push(a / l, b / l, d / l); } id[c] = P.length / 3; P.push(o[0] + (x + X / n) * h, o[1] + (y + Y / n) * h, o[2] + (z + Z / n) * h); }
  const I = [], quad = (a, b, c, d, f) => P[a * 3 + 1] < floor && P[c * 3 + 1] < floor ? 0 : f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c), sx = 1, sy = nx, sz = nx * ny;
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const c = at(x, y, z), s = F[c] < 0; if (s !== F[c + sx] < 0) quad(id[c - sy - sz], id[c - sz], id[c], id[c - sy], s); if (s !== F[c + sy] < 0) quad(id[c - sx - sz], id[c - sx], id[c], id[c - sz], s); if (s !== F[c + sz] < 0) quad(id[c - sx - sy], id[c - sy], id[c], id[c - sx], s); }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.setAttribute('normal', new T.Float32BufferAttribute(G, 3)); const nn = g.attributes.normal, col = new Float32Array(P.length), q = new T.Color(), r = Math.max(h * 2.2, .07);
  for (let i = 0; i < P.length / 3; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = nn.getX(i), b = nn.getY(i), c = nn.getZ(i), s = v => Math.max(0, v), f = F[at(Math.min(nx - 1, s(Math.round((x + a * r - o[0]) / h))), Math.min(ny - 1, s(Math.round((y + b * r - o[1]) / h))), Math.min(nz - 1, s(Math.round((z + c * r - o[2]) / h))))]; tone(q, Math.max(0, Math.min(1, f / r)), b, x, y, z); q.toArray(col, i * 3); }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g = g.toNonIndexed(); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g;
}

// ---------- the figures. Front is +z, metres at life size, feet or waterline at y=0
function dolphin(p, r = 1) { // p: spine from tail to brow; last point is the brow
  const n = p.length, a = p[n - 2], b = p[n - 1], d = [0, 1, 2].map(i => b[i] - a[i]), l = Math.hypot(...d), u = d.map(v => v / l), q = (f, y = 0) => [b[0] + u[0] * f, b[1] + u[1] * f + y, b[2] + u[2] * f], yaw = Math.atan2(u[0], u[2]), t = p[0], w = [0, 1, 2].map(i => p[0][i] - p[1][i]), ty = Math.atan2(w[0], w[2]), mid = p[n - 3];
  return [...chain(p, [.045, .1, .17, .235, .21].map(v => v * r), 11, .05), ell(q(.04, .05), [.17 * r, .17 * r, .19 * r], [0, yaw, 0]), ...fine([ell(q(.06, .03), [.16 * r, .175 * r, .18 * r], [0, yaw, 0], .03), cap(q(.14, .03), q(.42, .07), .1 * r, .052 * r, .04), cap(q(.12, -.11), q(.34, -.12), .07 * r, .034 * r, .012),
    ...[-1, 1].map(s => ell([q(.1, .07)[0] + Math.cos(yaw) * s * .15 * r, q(.1, .07)[1], q(.1, .07)[2] - Math.sin(yaw) * s * .15 * r], [.042, .042, .042], [0, 0, 0], .008))]),
    ...fine([ell([mid[0], mid[1] + .22 * r, mid[2] - .02], [.045, .17 * r, .13 * r], [-.6, yaw, 0], .04), ...[-1, 1].map(s => ell([a[0] + Math.cos(yaw) * s * .25 * r, a[1] - .1, a[2] - Math.sin(yaw) * s * .25 * r], [.17 * r, .042, .1 * r], [0, yaw, -s * .6], .04))]),
    ...fine([cap(p[0], p[0].map((v, i) => v + (p[1][i] - v) * .5), .055 * r, .085 * r), ...[-1, 1].map(s => ell([t[0] + Math.cos(ty) * s * .16 * r, t[1] + .07, t[2] - Math.sin(ty) * s * .16 * r], [.23 * r, .045, .105 * r], [0, ty + s * .5, s * .45], .05))])];
}
const fluke = (at, r, yaw, tilt) => fine([ell([at[0], at[1], at[2]], [.075, .13, .075]), ...[-1, 1].map(s => ell([at[0] + Math.cos(yaw) * s * r * .62, at[1] + r * .38, at[2] - Math.sin(yaw) * s * r * .62], [r * .86, r * .33, .05], [tilt, yaw, s * .75], .05))]);
function face(x, y, z, r = 1, yaw = 0) { const c = Math.cos(yaw), s = Math.sin(yaw), at = (a, b, d) => [x + (a * c + d * s) * r, y + b * r, z + (d * c - a * s) * r], S = v => v * r; return [ell(at(0, 0, 0), [S(.09), S(.125), S(.11)], [0, yaw, 0], S(.03)), ell(at(0, -.075, .045), [S(.055), S(.05), S(.055)], [0, yaw, 0], S(.03)), cap(at(0, .025, .1), at(0, -.022, .118), S(.013), S(.02), S(.018)), ...[-1, 1].map(q => cut(ell(at(q * .04, .004, .112), [S(.021), S(.014), S(.016)], [0, yaw, 0]))), cap(at(-.045, .032, .092), at(.045, .032, .092), S(.018), S(.018), S(.02)), cap(at(-.022, -.062, .1), at(.022, -.062, .1), S(.013), S(.013), S(.012)), cap(at(0, -.05, -.015), at(0, -.2, -.03), S(.052), S(.058), S(.03))]; }
function merfolk(man) {
  const w = man ? 1.16 : 1, L = [ell([0, -.02, -.1], [1.0, .3, .72], [0, 0, 0], .15), ell([.35, .16, -.35], [.42, .28, .36], [.2, .5, .1], .12), ell([-.45, .1, -.3], [.45, .28, .4], [0, -.4, 0], .12)];
  L.push(ell([0, .66, .02], [.225 * (man ? .95 : 1.08), .19, .19], [0, 0, 0], .1), ell([.01, .9, .01], [.165 * w, .2, .13 * w], [0, 0, -.06], .09), ell([0, 1.17, .02], [.215 * w, .235, .155 * w], [-.06, 0, .04], .08), cap([-.25 * w, 1.36, 0], [.25 * w, 1.33, 0], .085 * w, .085 * w, .08));
  if (man) L.push(...both(ell([.105, 1.26, .125], [.13, .09, .075], [0, 0, 0], .04)), ...[.86, .96, 1.05].flatMap(y => both(ell([.045, y, .13], [.045, .045, .03], [0, 0, 0], .02)))); else L.push(...both(ell([.1, 1.2, .135], [.092, .092, .1], [.1, 0, 0], .035)));
  L.push(...head(face(man ? .02 : -.02, 1.73, .05, 1.28, man ? .25 : -.3)));
  if (man) { L.push(...fine([ell([.0, 1.8, .01], [.125, .125, .14], [0, .25, 0], .02), ell([.06, 1.585, .16], [.07, .1, .05], [.25, .25, 0], .025), ...both(ell([.06, 1.63, .12], [.04, .07, .05], [0, 0, 0], .02)), ...Array.from({ length: 15 }, (_, i) => { const a = .25 + 1.15 + i % 8 * .56, y = i < 8 ? 1.79 : 1.88; return ell([.0 + Math.sin(a) * (i < 8 ? .135 : .085), y, .01 + Math.cos(a) * (i < 8 ? .14 : .09)], [.045, .05, .045], [0, 0, 0], .008); })])); // arm to the conch
    L.push(...chain([[.29, 1.35, 0], [.63, 1.36, .24], [.44, 1.63, .54]], [.1, .078, .05], 8, .05), ...fine([...chain([[.085, 1.665, .2], [.26, 1.65, .4], [.44, 1.72, .57], [.55, 1.88, .66]], [.022, .05, .085, .12], 12, .02), ...[0, 1, 2, 3].map(i => ell([.23 + i * .075, 1.65 + i * i * .018, .37 + i * .066], [.062 + i * .016, .03, .062 + i * .016], [.5, .8, .9 - i * .25], .01)), ell([.565, 1.905, .672], [.165, .035, .15], [.35, 0, -.35], .02), cut(ell([.585, 1.945, .69], [.115, .1, .105], [.35, 0, -.35]))]), ...chain([[-.29, 1.35, 0], [-.66, 1.14, .1], [-.96, .98, .32]], [.1, .078, .055], 8, .05), ...fine([cap([-.84, 1.04, .2], [-.98, .965, .34], .062, .046), ell([-1.02, .94, .38], [.055, .04, .09], [.4, -.7, 0])])); }
  else { L.push(...fine([ell([-.0, 1.8, .0], [.128, .125, .14], [0, -.3, 0], .015), ell([.03, 1.86, -.13], [.085, .08, .08], [0, 0, 0], .015), ...[-1, 0, 1, 2].flatMap(i => chain([[-.02 + i * .012, 1.915, .1 - i * .02], [.03 + i * .05, 1.86, .06 - i * .05], [.05 + i * .045, 1.76, -.02 - i * .045]], [.022, .035, .025], 4, .008)), ...[-1, 0, 1].flatMap(i => chain([[-.06 + i * .012, 1.915, .1], [-.12 - i * .01, 1.85, .04 - i * .06], [-.12, 1.74, -.03 - i * .04]], [.022, .035, .025], 4, .008))]), ...chain([[-.02, 1.84, -.13], [.03, 1.55, -.24], [.13, 1.25, -.28], [.2, .92, -.24]], [.12, .12, .1, .05], 9, .04), ...chain([[.09, 1.8, -.05], [.17, 1.52, -.08], [.24, 1.22, -.2]], [.055, .06, .035], 7, .03), ell([.08, 1.4, -.24], [.13, .14, .06], [0, 0, 0], .03));
    L.push(...chain([[-.27, 1.36, 0], [-.6, 1.56, .04], [-.32, 1.86, .06]], [.08, .062, .042], 8, .04), ...fine([cap([-.43, 1.76, .06], [-.3, 1.87, .06], .05, .04), ell([-.22, 1.9, .05], [.075, .04, .05], [0, 0, .2])]), ...chain([[.27, 1.33, 0], [.62, 1.12, .12], [.95, .98, .34]], [.08, .062, .042], 8, .04), ...fine([cap([.84, 1.03, .24], [.96, .97, .35], .05, .038), ell([1.0, .945, .39], [.05, .034, .085], [.4, .7, 0])])); }
  const s = man ? -1 : 1; L.push(...chain([[0, .62, .02], [s * .06, .42, .3], [s * .12, .22, .72], [-s * .22, .16, 1.08], [-s * .58, .24, .98], [-s * .62, .6, .92]], [.2, .215, .185, .145, .1, .055], 15, .05), ...fluke([-s * .62, .6, .92], .27, .15, -.12), ...both(ell([.2, .6, .1], [.07, .15, .13], [.3, .2, .5], .05)));
  return L;
}
const leaper = () => dolphin([[.72, 1.06, -.98], [.84, .62, -.92], [1.0, .33, -.42], [1.12, .47, .14], [1.3, .82, .5]], 1.08);
const MOUTH = [1.42, .98, .8]; // dolphin's snout, before scaling
function officer(kind) {
  const nap = kind === 'napier', L = [], e = nap ? 1 : -1;
  L.push(ell([0, .76, -.01], [.182, .4, .15], [0, 0, 0], .03), cut(ell([0, .47, 0], [1.4, .15, 1.4])), cut(cap([0, .86, .19], [0, .58, .17], .02, .05)));
  const leg = (x, kn, ft, z) => L.push(...chain([[x, .9, 0], [x * 1.25, .5, kn], [x * 1.45, .13, z]], [.088, .06, .045], 6, .025), cap([x * 1.45, .05, z - .02], [x * 1.45 + ft, .04, z + .19], .05, .04, .03)); leg(.095, .05, .05, .04); leg(-.095, nap ? .1 : .0, -.05, nap ? .1 : -.05);
  // tunic: chest, nipped waist, skirts split over the thighs, belt, sash, epaulettes, buttons
  L.push(ell([0, 1.09, .004], [.158, .22, .118], [0, 0, 0], .06), ell([0, 1.29, .008], [.184, .17, .122], [-.05, 0, 0], .07), cap([-.15, 1.415, 0], [.15, 1.415, 0], .06, .06, .04));
  L.push(...fine([...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283; return cap([Math.sin(a) * .158, 1.0, Math.cos(a) * .118], [Math.sin(b) * .158, 1.0, Math.cos(b) * .118], .02, .02, .008); }), ell([0, 1.0, .135], [.036, .03, .018], [0, 0, 0], .006), ...both(ell([.2, 1.455, 0], [.075, .028, .07], [0, 0, -.22], .01)), ...both([0, 1, 2, 3].map(i => cap([.232 + i % 2 * .02, 1.425, -.045 + i * .03], [.25, 1.36, -.05 + i * .033], .014, .014, .004))), ...[1.1, 1.18, 1.26, 1.34].flatMap(y => both(ell([.05, y, .118 + (y - 1.08) * .04], [.015, .015, .015], [0, 0, 0], .003))), cap([0, 1.45, .0], [0, 1.505, .005], .072, .062, .01)]));
  L.push(...chain([[e * .14, 1.4, .07], [e * .03, 1.22, .12], [-e * .12, 1.03, .1]], [.018, .02, .018], 6, .01));
  L.push(...head([...face(0, 1.67, .02, 1.05, nap ? .15 : -.1), ell([0, 1.725, -.012], [.096, .095, .115], [0, 0, 0], .012), ...both(ell([.09, 1.66, .0], [.018, .035, .025], [0, 0, 0], .005)), ...(nap ? [ell([.01, 1.545, .072], [.078, .1, .055], [.15, .15, 0], .02), ell([.012, 1.6, .115], [.055, .025, .03], [0, .15, 0], .01), ...both(ell([.07, 1.6, .06], [.035, .075, .05], [0, 0, 0], .015), ell([.05, 1.64, -.09], [.055, .1, .05], [0, 0, 0], .015)), cap([0, 1.68, .125], [.004, 1.65, .148], .014, .02, .012)] : [...both(ell([.083, 1.63, .045], [.026, .07, .04], [0, 0, 0], .012)), ell([-.012, 1.612, .125], [.045, .016, .02], [0, 0, 0], .006), ell([0, 1.742, -.03], [.092, .068, .108], [0, 0, 0], .02)])]));
  // arms: one on the sword hilt, one with a scroll (Napier) or resting at the cloak
  const arm = (s, el, ha, r = 1) => L.push(...chain([[s * .2, 1.4, 0], el, ha], [.066 * r, .054, .038], 8, .022), ...fine([ell(ha, [.038, .036, .046], [0, 0, 0], .015), cap([(el[0] + ha[0] * 2) / 3, (el[1] + ha[1] * 2) / 3, (el[2] + ha[2] * 2) / 3], [el[0] * .4 + ha[0] * .6, el[1] * .4 + ha[1] * .6, el[2] * .4 + ha[2] * .6], .054, .056, .01)]));
  if (nap) { arm(-1, [-.33, 1.15, .05], [-.3, 1.09, .34]); arm(1, [.35, 1.16, -.03], [.3, 1.0, .22]); L.push(...fine([cap([-.42, 1.12, .4], [-.17, 1.08, .37], .03, .03, .005)])); } else { arm(-1, [-.36, 1.16, -.03], [-.3, 1.0, .24]); arm(1, [.33, 1.15, -.04], [.27, .93, .12]); }
  // cloak off the shoulders, hanging behind in folds
  for (let i = 0; i < 8; i++) { const f = (i - 3.5) / 3.5, w = i % 2, x = f * .19; L.push(...chain([[x, 1.43 - Math.abs(f) * .02, -.05 - (1 - f * f) * .035], [x * 1.3, 1.0, -.15 - w * .03], [x * 1.5, .5, -.18 - w * .045], [x * 1.65, .08, -.19 - w * .055]], [.035, .042, .05, .052], 5, .025)); }
  L.push(ell([0, .6, -.165], [.24, .56, .035], [0, 0, 0], .04)); return L;
}
function horseman() {
  const L = [ell([0, 1.26, -.02], [.29, .33, .72], [0, 0, 0], .12), ell([0, 1.27, .52], [.25, .34, .3], [0, 0, 0], .1), ell([0, 1.34, -.58], [.29, .33, .36], [0, 0, 0], .1), ...both(ell([.1, 1.3, .7], [.13, .18, .13], [0, 0, 0], .05), ell([.13, 1.3, -.66], [.17, .29, .28], [0, 0, 0], .06))];
  L.push(...chain([[0, 1.36, .5], [0, 1.62, .78], [0, 1.88, .95], [0, 2.02, 1.03]], [.29, .235, .175, .13], 8, .08), ell([0, 1.45, .74], [.14, .26, .16], [-.5, 0, 0], .08), ...fine([ell([0, 1.98, 1.06], [.1, .13, .15], [.3, 0, 0], .05), ell([0, 1.87, 1.12], [.085, .15, .13], [-.5, 0, 0], .05), cap([0, 1.93, 1.17], [0, 1.6, 1.36], .1, .066, .04), ell([0, 1.55, 1.375], [.066, .06, .066], [0, 0, 0], .03), ...both(cap([.05, 2.08, 1.02], [.07, 2.23, 1.05], .034, .012, .02), ell([.088, 1.92, 1.19], [.022, .026, .03], [0, 0, 0], .006), ell([.04, 1.58, 1.425], [.016, .022, .014], [0, 0, 0], .006)), cap([-.08, 1.72, 1.31], [.08, 1.72, 1.31], .022, .022, .008), ell([0, 2.06, 1.13], [.04, .09, .04], [-.5, 0, 0], .015)]));
  for (let i = 0; i < 9; i++) { const t = i / 8; L.push(ell([(i % 2 ? 1 : -1) * .035 + .02, 1.62 + t * .46, .47 + t * .42], [.055, .1, .075], [-.6, 0, .25], .02)); }
  const leg = (x, p, r) => [...chain(p.map(([y, z]) => [x, y, z]), r, 10, .05), cap([x, .1, p.at(-1)[1] + .02], [x, .035, p.at(-1)[1] + .05], .065, .085, .015)];
  L.push(...leg(.165, [[1.12, .55], [.85, .58], [.6, .6], [.35, .575], [.15, .57]], [.15, .1, .075, .05, .05]), ...leg(-.165, [[1.12, .55], [.85, .66], [.6, .7], [.35, .66], [.15, .68]], [.15, .1, .075, .05, .05]), ...leg(.175, [[1.15, -.6], [.88, -.56], [.64, -.76], [.38, -.76], [.15, -.72]], [.2, .13, .08, .055, .053]), ...leg(-.175, [[1.15, -.6], [.88, -.64], [.64, -.88], [.38, -.88], [.15, -.86]], [.2, .13, .08, .055, .053]));
  L.push(...chain([[0, 1.55, -.88], [0, 1.45, -1.08], [.02, 1.05, -1.14], [0, .6, -1.1]], [.06, .095, .1, .03], 9, .04));
  // the king: bareback, no stirrups, cloak over the shoulder
  L.push(ell([0, 1.7, -.08], [.2, .17, .2], [0, 0, 0], .07), ell([0, 1.95, -.08], [.19, .22, .155], [0, 0, 0], .06), ell([0, 2.17, -.06], [.22, .18, .16], [0, 0, 0], .05), cap([-.2, 2.28, -.08], [.2, 2.28, -.08], .08, .08, .05), ...head([...face(0, 2.55, -.04, 1.12, 0), ell([0, 2.625, -.07], [.11, .12, .13], [0, 0, 0], .02), ...Array.from({ length: 16 }, (_, i) => { const a = i < 9 ? 1.2 + i * .485 : i * .9, r = i < 9 ? 1 : .6; return ell([Math.sin(a) * .11 * r, i < 9 ? 2.61 : 2.705, -.07 + Math.cos(a) * .125 * r], [.036, .042, .036], [0, 0, 0], .006); })]));
  L.push(...both(chain([[.12, 1.68, -.02], [.35, 1.5, .27], [.385, 1.12, .16], [.39, .98, .14]], [.12, .1, .065, .05], 10, .04), [cap([.39, .92, .12], [.41, .88, .34], .05, .038)]));
  L.push(...chain([[-.23, 2.27, -.08], [-.4, 2.02, .0], [-.42, 1.98, .32]], [.075, .058, .04], 7, .03), ...fine([ell([-.42, 1.98, .37], [.05, .05, .055]), cap([-.42, 1.8, .42], [-.42, 2.2, .36], .03, .03, .01)]), ...chain([[.23, 2.27, -.08], [.34, 1.98, -.06], [.12, 1.83, .22]], [.075, .058, .04], 7, .03));
  for (let i = 0; i < 6; i++) { const f = (i - 2.5) / 2.5; L.push(...chain([[f * .15 + .02, 2.3, -.13], [f * .2, 2.0, -.25 - (i % 2) * .03], [f * .27, 1.72, -.36 - (i % 2) * .03], [f * .4, 1.5, -.55]], [.06, .065, .07, .05], 6, .05)); }
  L.push(...chain([[.17, 2.32, .0], [.02, 2.14, .1], [-.17, 1.88, .04]], [.05, .06, .05], 6, .03)); return L;
}
const pigeonPrims = () => [ell([0, .14, 0], [.055, .058, .115], [-.25, 0, 0], .03), cap([0, .17, .07], [0, .235, .1], .042, .03, .03), ell([0, .25, .108], [.029, .029, .034], [0, 0, 0], .015), cap([0, .245, .13], [0, .238, .158], .011, .006, .008), cap([0, .125, -.09], [0, .1, -.2], .035, .022, .03), ...both(cap([.025, .09, 0], [.025, 0, .01], .01, .01, .01))];

// ---------- running water: one surface material, one spray material, both driven by the clock
const clock = { value: 0 }; let waters;
function waterMats(k) {
  if (waters) return waters; const T = k.THREE, NZ = `float wh(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); } float wn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(wh(i), wh(i + vec2(1., 0.)), f.x), mix(wh(i + vec2(0., 1.)), wh(i + vec2(1., 1.)), f.x), f.y); }`;
  const pool = new T.MeshStandardMaterial({ color: 0x35818f, roughness: .07, metalness: 0, transparent: true, opacity: .66, depthWrite: false }); pool.name = 'pool'; pool.userData.noShadow = true;
  pool.onBeforeCompile = s => { s.uniforms.wT = clock; s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 loc; varying vec2 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = loc;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vL; uniform float wT, uNight; ${NZ}
      float rip(vec2 p, float r0, float k) { float r = max(length(p) - r0, 0.); return sin(r * k - wT * 7.) * exp(-r * .55); }
      vec2 fall(int i) { return i == 0 ? vec2(6.3, 5.) : i == 1 ? vec2(6.3, -5.) : i == 2 ? vec2(-6.3, 5.) : vec2(-6.3, -5.); }
      float hgt(vec2 p) { float h = (wn(p * 2.1 + wT * vec2(.5, .35)) + wn(p * 3.7 - wT * vec2(.45, .6)) * .6 + wn(p * 8. + wT * .9) * .22) * .05; h += rip(p, 3.6, 7.) * .012; for (int i = 0; i < 4; i++) h += rip(p - fall(i), .3, 9.) * .011; return h; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat rr = length(vL), foam = smoothstep(5.4, 3.6, rr); for (int i = 0; i < 4; i++) foam = max(foam, smoothstep(1.5, .2, length(vL - fall(i)))); { float f1 = wn(vL * 5. + vec2(wT * .8, -wT * .5)) * .6 + wn(vL * 13. - wT * 1.4) * .4; foam = smoothstep(.92 - foam * .78, 1.25 - foam * .5, f1); } diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.82, .9, .92), foam); diffuseColor.a = mix(diffuseColor.a, .92, foam);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ float e = .03, h0 = hgt(vL); vec2 d = vec2(hgt(vL + vec2(e, 0.)) - h0, hgt(vL + vec2(0., e)) - h0) / e; float far = 1. / (1. + length(vViewPosition) * .02); normal = normalize(normal - (viewMatrix * vec4(d.x, 0., d.y, 0.)).xyz * 1.5 * far); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.015, .16, .24) * uNight * (exp(-max(rr - 3.2, 0.) * .3) * 1.5 + .12) * (.7 + foam);`); };
  pool.customProgramCacheKey = () => 'tf-pool2';
  const spray = new T.MeshStandardMaterial({ color: 0xf4f8fa, roughness: .5, transparent: true, depthWrite: false, side: T.DoubleSide }); spray.name = 'spray'; spray.userData.noShadow = true;
  spray.onBeforeCompile = s => { s.uniforms.wT = clock; s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 flow; varying vec4 vF; varying vec2 vS; uniform float wT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = flow; vS = uv; { float a = flow.w; transformed.x += (sin(wT * 1.7 + a) + sin(wT * 4.1 + a * 3.)) * .035 * max(flow.z, 0.); transformed.z += cos(wT * 1.3 + a * 2.) * .05 * max(flow.z, 0.); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vF; varying vec2 vS; uniform float wT, uNight; ${NZ}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nvec3 nS = normal; normal = normalize(mix(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz), .65));')
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ float v = vS.y * 9. - wT * 9. * (vF.z < 0. ? -vF.z : 1.); float n = wn(vec2(vS.x * 1.6 + vF.w, v * .55)) * .5 + wn(vec2(vS.x * 4.5 + vF.w * 2., v * 1.7)) * .32 + wn(vec2(vS.x * 11., v * 4.2)) * .18; float a = smoothstep(vF.y * .62, vF.y * .62 + .3, n); vec3 q = normalize(vNormal); float rim = abs(dot(q, normalize(vViewPosition))); diffuseColor.a = clamp(vF.x * a * smoothstep(.04, .62, rim), 0., 1.); diffuseColor.rgb *= .86 + n * .3; if (diffuseColor.a < .012) discard; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.05) * (1. - uNight) + vec3(.16, .42, .62) * uNight * .8;`); };
  spray.customProgramCacheKey = () => 'tf-spray2'; return waters = { pool, spray };
}
/** Tube or bell of falling water through rings {at, r, t (seconds of flight), o (opacity), b (break-up), sway}. */
function stream(k, L, seg, seed, across = 1) {
  const T = k.THREE, P = [], N = [], UV = [], FL = [], R = L.map((q, i) => { const a = new T.Vector3(...(L[i + 1] || q).at).sub(new T.Vector3(...(L[i - 1] || q).at)), bell = q.bell; if (bell || a.lengthSq() < 1e-8) a.set(0, 1, 0); a.normalize(); const x = new T.Vector3(1, 0, 0); if (Math.abs(a.x) > .8) x.set(0, 0, 1); const s = x.cross(a).normalize(), u = a.clone().cross(s); return Array.from({ length: seg + 1 }, (_, j) => { const w = j / seg * Math.PI * 2, d = s.clone().multiplyScalar(Math.cos(w)).addScaledVector(u, Math.sin(w)); return { p: [q.at[0] + d.x * q.r, q.at[1] + d.y * q.r, q.at[2] + d.z * q.r], n: d.toArray(), uv: [j / seg * across * 4, q.t], f: [q.o, q.b, q.sway || 0, seed] }; }); });
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < seg; j++) for (const q of [R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i][j], R[i + 1][j + 1], R[i + 1][j]]) { P.push(...q.p); N.push(...q.n); UV.push(...q.uv); FL.push(...q.f); }
  const g = new T.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', UV, 2], ['flow', FL, 4]]) g.setAttribute(n, new T.Float32BufferAttribute(a, s)); return g;
}
/** A thrown jet: from a, landing at b, rising h above a. A tight core inside a loose veil. */
function jet(k, a, b, h, r, seed, n = 14) {
  const s0 = n > 8 ? 6 : 3;
  const G = 9.81, up = Math.sqrt(2 * G * h), T = (up + Math.sqrt(up * up + 2 * G * (a[1] - b[1]))) / G, ring = (r0, r1, o, br) => Array.from({ length: n + 1 }, (_, i) => { const f = i / n, t = f * T; return { at: [a[0] + (b[0] - a[0]) * f, a[1] + up * t - G / 2 * t * t, a[2] + (b[2] - a[2]) * f], r: r0 + (r1 - r0) * f, t, o: o * (1 - f * f * .35), b: br[0] + (br[1] - br[0]) * f }; });
  return [stream(k, ring(r * .55, r * 1.25, 1, [0, .75]), s0, seed), stream(k, ring(r * .8, r * 4.2, .6, [.75, 1.0]), s0 + 1, seed + 4)];
}

export function build(k, detail) {
  const { THREE: T, put, shade, box, hash } = k, far = detail === 1, SEG = far ? 12 : 26, stone = 0xc2beb4, M = waterMats(k), parts = { plain: [], glow: [], matte: [] }, bronze = [], wet = [], spray = [];
  const GREEN = new T.Color(0x6f9484), BROWN = new T.Color(0x67806f), spot = (g, at, u, v, y = 0, yaw = 0, scale = 1) => { const [x, z] = world(at, u, v); return put(g, { at: [x, y, z], rot: [0, TURN + yaw, 0], scale }); };
  const patina = (c, open, up, x, y, z) => { const n = hash(Math.round(x * 9), Math.round(z * 9 + y * 2)) * .12, v = Math.max(0, up) * .55 + (1 - open) * .35 + .22 + n; c.set(0x43382b).lerp(GREEN, Math.min(1, v)); c.multiplyScalar(.42 + open * .62); };
  const dark = (c, open, up, x, y, z) => { const n = hash(Math.round(x * 7), Math.round(z * 7)) * .1; c.set(0x3a3128).lerp(BROWN, Math.max(0, Math.min(1, up * .5 + n + .06))); c.multiplyScalar(.42 + open * .65); };

  // ---- fountains
  const plan = quatrefoil(far ? 6 : 15);
  const kerb = [[.62, -.3], [.62, .13], [.36, .13], [.36, .2], [.27, .29], [.27, .48], [.38, .53], [.42, .58], [.42, .64], [.36, .71], [-.27, .71], [-.33, .65], [-.33, .56], [-.27, .54], [-.27, .1]];
  const grime = g => shade(g, (x, y, z, c) => { const f = Math.min(1, Math.max(0, y) / .5); c.multiplyScalar(.78 + f * .22 + (hash(Math.round(x * 1.1), Math.round(z * 1.1)) - .5) * .07); });
  // lower drum, bowl, baluster, upper bowl, nozzle
  const centre = [[3.32, .05], [3.32, .62], [3.22, .7], [2.96, .72], [2.96, .86], [2.8, .96], [2.62, 1.0], [2.5, 1.1], [2.42, 1.28], [2.44, 1.5], [2.56, 1.66], [2.72, 1.76], [2.72, 1.9], [2.6, 1.94], [2.36, 1.94], [2.3, 1.84], [1.3, 1.8], [1.24, 1.86], [1.22, 2.0], [1.05, 2.1], [.84, 2.18], [.7, 2.34], [.62, 2.6], [.6, 2.9], [.68, 3.14], [.84, 3.28], [.84, 3.36], [1.1, 3.44], [1.5, 3.6], [1.76, 3.82], [1.88, 4.04], [1.94, 4.08], [1.94, 4.2], [1.86, 4.24], [1.74, 4.22], [1.66, 4.1], [.5, 4.02], [.46, 4.1], [.34, 4.24], [.3, 4.46], [.16, 4.52], [.12, 4.66], [.02, 4.67]];
  const flutes = n => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return put(k.tube([[0, 3.42, 1.06], [0, 3.54, 1.42], [0, 3.76, 1.74], [0, 4.0, 1.9]], .055, stone, 4, 4), { rot: [0, a, 0] }); });
  const maskPrims = [ell([0, 0, 0], [.2, .21, .14], [0, 0, 0], .04), ell([0, .02, .12], [.09, .08, .1], [0, 0, 0], .04), cap([0, -.07, .12], [0, -.08, .26], .07, .05, .03), ...both(ell([.09, .09, .1], [.045, .04, .04], [0, 0, 0], .015), ell([.18, .12, -.02], [.1, .13, .05], [0, 0, .6], .04))];
  const mask = far ? null : sculpt(k, maskPrims, .085, (c, open, up) => patina(c, open, up, 0, 0, 0));
  const S = 1.3, h = far ? .2 : .088, hf = far ? .1 : .042, folk = [merfolk(false), merfolk(true)].map(L => figure(k, L, h, hf, patina, -.02, far ? hf : .025)), fish = (g => k.merge([g, put(g.clone(), { scale: [-1, 1, 1] })]))(figure(k, leaper(), far ? .22 : .118, far ? .14 : .062, patina));
  const lean = L => far ? L.filter((_, i) => i % 2 === 0 || i === L.length - 1) : L, inner = plan.map(([x, y]) => { const l = Math.hypot(x, y); return [x * (1 - .27 / l * 1.1), y * (1 - .27 / l * 1.1)]; });
  const flat = (pts, y, hex) => { const g = new T.ShapeGeometry(new T.Shape(pts.map(p => new T.Vector2(p[0], -p[1])))); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return k.paint(g, hex); };
  POOLS.forEach((at, f) => {
    parts.plain.push(spot(grime(moulding(k, plan, far ? [[.62, -.3], [.62, .13], [.32, .13], [.27, .48], [.42, .58], [.36, .71], [-.3, .71], [-.27, .1]] : kerb, stone)), at, 0, 0));
    parts.matte.push(spot(flat(inner, .12, 0x5a9fac), at, 0, 0));
    parts.plain.push(spot(shade(turned(k, lean(centre), stone, SEG), (x, y, z, c) => { const a = Math.atan2(z, x), run = .5 + .5 * Math.sin(a * 9 + Math.sin(a * 23)); c.multiplyScalar(y < .8 ? .72 : y < 1.75 ? .84 - run * .14 : y > 2 && y < 3.3 ? .9 - run * .12 : .98 - (y > 3.3 && y < 4.05 ? run * .16 : 0)); if (y < 1.6) c.lerp(new T.Color(0x6f7a62), .16 * run + .06); }), at, 0, 0));
    if (!far) { parts.plain.push(flutes(24).map(g => spot(g, at, 0, 0))); }
    { const g = flat(inner, .47, 0xffffff), p = g.attributes.position, L = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { L[i * 2] = p.getX(i); L[i * 2 + 1] = p.getZ(i); } g.setAttribute('loc', new T.BufferAttribute(L, 2)); g.deleteAttribute('color'); wet.push(spot(g, at, 0, 0)); }
    for (const [r, y] of [[2.32, 1.9], [1.7, 4.17]]) { const g = flat(ringPts(far ? 12 : 28).map(q => [q[0] * r, q[1] * r]), y, 0xffffff), p = g.attributes.position, L = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { L[i * 2] = p.getX(i) * 1.6 + 1.5; L[i * 2 + 1] = p.getZ(i) * 1.6 + 1.5; } g.setAttribute('loc', new T.BufferAttribute(L, 2)); g.deleteAttribute('color'); wet.push(spot(g, at, 0, 0)); }
    // merfolk in the east and west lobes, looking outwards; dolphins throw to the sides
    for (const s of [1, -1]) { const g = folk[(f + (s > 0 ? 0 : 1)) % 2].clone(), out = s * Math.PI / 2; bronze.push(spot(g, at, s * 10.7, 0, .27, out, S), spot(fish.clone(), at, s * 10.7, 0, .27, out, S)); for (const d of [1, -1]) { const m = MOUTH.map(v => v * S); spray.push(...jet(k, [s * (10.7 + m[2]), m[1] + .27, d * m[0]], [s * 6.3, .47, d * 5], 1.5, .05, 3 + s + d * 2, far ? 6 : 14).map(q => spot(q, at, 0, 0))); } }
    // eight masks under the lower bowl
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * Math.PI * 2, c = Math.cos(a), n = Math.sin(a); if (mask) bronze.push(spot(put(mask.clone(), { at: [c * 2.62, 1.52, n * 2.62], rot: [0, Math.PI / 2 - a, 0], scale: 1.25 }), at, 0, 0)); spray.push(...jet(k, [c * 2.95, 1.44, n * 2.95], [c * 4.35, .47, n * 4.35], .12, .032, i * 1.7, far ? 4 : 9).slice(0, far ? 1 : 2).map(q => spot(q, at, 0, 0))); }
    // main jet: rising column, crown, falling veils, and the sheets over both rims
    const top = 9.4, seg = far ? 4 : 11, up = (r0, r1, o, b0, b1, y1 = top) => stream(k, Array.from({ length: far ? 5 : 11 }, (_, i) => { const q = i / (far ? 4 : 10); return { at: [0, 4.6 + (y1 - 4.6) * q, 0], r: r0 + (r1 - r0) * q * q, t: (1 - Math.sqrt(1 - q * .97)) * 1.0, o, b: b0 + (b1 - b0) * q, sway: q * q * 1.6 }; }), seg, 2);
    const drop = (r1, y0, o, b, seed) => stream(k, Array.from({ length: far ? 7 : 13 }, (_, i) => { const q = i / (far ? 6 : 12), t = q * 1.02; return { bell: true, at: [0, i < 2 ? y0 + [0, .12][i] - .1 : y0 - (y0 - 4.2) * q * q, 0], r: .06 + r1 * Math.sqrt(q), t: t + .5, o: o * (.55 + q * .45) * (i ? 1 : .7), b: b + q * .1, sway: 1.5 * (1 - q * q) }; }), seg + 6, seed, 2);
    const sheet = (r0, y0, r1, y1, o, b, seed) => stream(k, Array.from({ length: far ? 4 : 7 }, (_, i) => { const q = i / (far ? 3 : 6); return { bell: true, at: [0, y0 - (y0 - y1) * q * q, 0], r: r0 + (r1 - r0) * q, t: q * .16, sway: -.3, o, b: b + q * .16 }; }), far ? 9 : 30, seed, 7);
    spray.push(...[up(.07, .2, .95, 0, .8), up(.12, .5, .75, .55, .97, top + .25), drop(.62, top + .1, .8, .72, 1), drop(1.15, top - .35, .62, .84, 7), drop(1.6, top - 1.1, .45, .95, 13), sheet(1.95, 4.17, 2.2, 1.95, .72, .62, 5), sheet(2.73, 1.86, 2.95, .47, .5, .74, 9)].map(q => spot(q, at, 0, 0)));
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; parts.glow.push(spot(k.cyl(.09, .09, .06, 0x5fb4cc, far ? 4 : 8, Math.cos(a) * 3.75, .16, Math.sin(a) * 3.75), at, 0, 0)); }
    for (const s of [1, -1]) for (const d of [1, -1]) parts.glow.push(spot(k.cyl(.09, .09, .06, 0x5fb4cc, far ? 4 : 8, s * 12.9, .16, d * 1.6), at, 0, 0));
  });

  // ---- plinths: granite, moulded, in big blocks with fine joints
  const cards = [], letter = (at, d, y, w, h, row) => { const g = k.card(w, h, 0, y, 0), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (row + 1 - uv.getY(i)) / 3); cards.push(spot(g, at, 0, d)); };
  function plinth(at, w, d, H, hex) {
    const e = H - .62, j = .012, dado = [], n = 3; for (let i = 1; i < n; i++) { const y = 1.36 + (e - 1.36) * i / n; dado.push([-.34, y - j], [-.34 - j * 1.6, y - j * .4], [-.34 - j * 1.6, y + j * .4], [-.34, y + j]); }
    const g = moulding(k, rectPts(w, d), [[0, -.1], [0, .34], [-.03, .38], [-.1, .38], [-.1, .86], [-.12, .9], [-.15, .96], [-.14, 1.04], [-.2, 1.1], [-.24, 1.18], [-.3, 1.24], [-.34, 1.26], [-.34, 1.36], ...dado, [-.34, e], [-.3, e + .04], [-.3, e + .1], [-.24, e + .15], [-.16, e + .22], [-.1, e + .26], [-.02, e + .28], [-.02, e + .44], [-.05, e + .47], [-.16, e + .5], [-.2, H - .02], [-.22, H], [-w / 2 + .01, H]], hex);
    parts.plain.push(spot(shade(g, (x, y, z, c) => { c.multiplyScalar(y < .4 ? .8 : y > e + .01 && y < e + .27 ? .8 : y < 1.3 ? .9 : 1); c.multiplyScalar(.96 + hash(Math.round(y * 3), Math.round(x) + Math.round(z) * 3) * .08); }), at, 0, 0));
    if (!far) { const v = (x, z, y0, y1, side) => parts.plain.push(spot(box(side ? .006 : .014, y1 - y0, side ? .014 : .006, 0x6f6b63, x, (y0 + y1) / 2, z), at, 0, 0)), hw = w / 2 - .34, hd = d / 2 - .34; for (let i = 0; i < n; i++) { const y0 = 1.36 + (e - 1.36) * i / n + j, y1 = 1.36 + (e - 1.36) * (i + 1) / n - j, o = i % 2 ? .22 : -.2; for (const s of [1, -1]) { if (i !== 1) v(hw * o * 1.4, s * hd, y0, y1, false); v(s * hw, hd * (o + .25) * 1.2, y0, y1, true); v(s * hw, hd * (o - .4) * 1.3, y0, y1, true); } } }
  }
  plinth(PL.fourth, 2.97, 4.38, 4.9, 0xa3a09a); plinth(PL.george, 2.97, 4.38, 4.9, 0xa3a09a); plinth(PL.napier, 2.75, 2.75, 3.5, 0xb0a99c); plinth(PL.havelock, 2.75, 2.75, 3.5, 0xb0a99c);
  const oh = far ? .13 : .068, of = far ? .07 : .031, oq = far ? .07 : .0155, base = (at, w, d, y) => bronze.push(spot(shade(k.rbox(w, d, .16, .05, 0x3f362b, 0, 0, 0, -Math.PI / 2), (x, y, z, c) => c.multiplyScalar(.9)), at, 0, 0, y + .07));
  base(PL.napier, 1.45, 1.35, 3.5); base(PL.havelock, 1.45, 1.35, 3.5); base(PL.george, 1.75, 3.6, 4.9);
  bronze.push(spot(figure(k, officer('napier'), oh, of, dark, -9, oq), PL.napier, 0, .08, 3.63, 0, 1.85), spot(figure(k, officer('havelock'), oh, of, dark, -9, oq), PL.havelock, 0, .08, 3.63, 0, 1.85), spot(figure(k, horseman(), far ? .125 : .09, far ? .1 : .043, dark, -9, far ? .1 : .019), PL.george, 0, -.12, 5.03, 0, 1.42));
  const blade = (at, a, b) => { const q = v => [v[0] * 1.85, v[1] * 1.85, v[2] * 1.85 + .08]; bronze.push(spot(k.rod(q(a), q(b), .035, 0x4a4032, .02, 6), at, 0, 0, 3.63)); };
  blade(PL.napier, [.29, 1.04, .2], [.3, .06, .26]); blade(PL.havelock, [-.29, 1.06, .24], [-.3, .05, .3]);
  letter(PL.george, 2.19 - .335, 2.82, 1.7, .34, 0); letter(PL.napier, 1.375 - .335, 2.12, 1.6, .32, 1); letter(PL.havelock, 1.375 - .335, 2.12, 1.6, .32, 2);
  const names = far ? [] : [k.decal(k.merge(cards), 1024, 600, (c, w, h) => { ['GEORGE IV', 'NAPIER', 'HAVELOCK'].forEach((s, i) => { c.font = '600 118px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '14px'; c.fillStyle = 'rgba(236,230,216,.55)'; c.fillText(s, w / 2 + 2, h / 6 * (i * 2 + 1) + 4); c.fillStyle = '#3b352c'; c.fillText(s, w / 2, h / 6 * (i * 2 + 1)); }); }, { clear: 1, key: 'tf-names', rough: .9 })];

  // ---- the two glass lift shafts: steel frame, clear walls, lit from within after dark
  parts.paint = []; parts.clear = [];
  for (const at of LIFTS) {
    const W = 1.86, D = 3.36, H = 3.1, ST = 0x4a4e50, bx = (w, hh, d, hex, x, y, z) => spot(box(w, hh, d, hex, x, y, z), at, 0, 0);
    parts.plain.push(bx(W + .14, .16, D + .14, 0x8d8a83, 0, .08, 0)); parts.paint.push(bx(W + .2, .1, D + .2, ST, 0, H + .05, 0), bx(W - .5, .06, D - .5, 0x33383a, 0, H + .13, 0));
    for (const x of [-1, 1]) { for (const z of far ? [-1, 1] : [-1, -.33, .33, 1]) parts.paint.push(bx(.07, H - .16, .07, ST, x * (W / 2 - .035), (H + .16) / 2, z * (D / 2 - .035))); parts.clear.push(bx(.02, H - .2, D - .1, 0xb9d2d4, x * (W / 2 - .03), (H + .16) / 2, 0)); if (!far) parts.paint.push(bx(.05, .06, D - .1, ST, x * (W / 2 - .035), 1.1, 0)); }
    for (const z of [-1, 1]) { parts.clear.push(bx(W - .1, H - .2, .02, 0xb9d2d4, 0, (H + .16) / 2, z * (D / 2 - .03))); if (!far) parts.paint.push(bx(.05, H - .16, .06, ST, 0, (H + .16) / 2, z * (D / 2 - .035))); }
    parts.paint.push(bx(1.2, 2.3, 1.3, 0x8f9698, 0, 1.31, -.6), bx(.06, 2.0, .02, 0x2a2e30, 0, 1.2, .06)); parts.glow.push(bx(1.0, .04, .1, 0xfff0d2, 0, H - .06, .9));
  }

  // ---- pigeons, of course
  if (!far) {
    const bird = sculpt(k, pigeonPrims(), .036, (c, open, up, x, y, z) => { c.set(y > .19 ? 0x4c6058 : z < -.13 ? 0x3a3f46 : y < .07 ? 0xb0574a : Math.abs(x) > .035 && (z < -.02 && z > -.05 || z < -.075 && z > -.1) ? 0x2d3036 : 0x868c95); c.multiplyScalar(.6 + open * .4); });
    const sit = (at, u, v, y, yaw) => parts.matte.push(spot(bird.clone(), at, u, v, y - .085, yaw, 1.15));
    sit(PL.george, .01, -.24, 5.03 + 2.715 * 1.42, .6); sit(PL.fourth, .7, 1.5, 4.9, .4); sit(PL.fourth, .3, 1.75, 4.9, -.9); sit(PL.fourth, -.8, -.6, 4.9, 2.4); sit(PL.havelock, .75, 1.05, 3.5, .2); sit(PL.napier, 1.85 * .34 * 0, .06, 3.63 + 1.81 * 1.85, -.5);
    sit(POOLS[0], 5.2, 12.1, .71, 2); sit(POOLS[0], 4.75, 12.5, .71, .5); sit(POOLS[0], 9.0, 7.4, .71, 1.2); sit(POOLS[1], -9.1, 7, .71, -1.2); sit(POOLS[1], -3.6, 12.9, .71, .3); sit(POOLS[1], 9.3, -6.4, .71, 1.9); sit(POOLS[1], -.9, .4, 4.24, 1);
  }
  const bm = bronzeMat(k), join = L => { const n = {}; for (const a of Object.keys(L[0].attributes)) { const s = L[0].attributes[a].itemSize, A = new Float32Array(L.reduce((t, g) => t + g.attributes[a].array.length, 0)); let o = 0; for (const g of L) { A.set(g.attributes[a].array, o); o += g.attributes[a].array.length; } n[a] = new T.BufferAttribute(A, s); } const g = new T.BufferGeometry(); for (const a in n) g.setAttribute(a, n[a]); return g; };
  return { parts, extra: [{ geo: k.merge(bronze), mat: bm }, { geo: join(wet), mat: M.pool }, { geo: join(spray), mat: M.spray }, ...names], animate(J, t) { clock.value = t % 3600; } };
}
let bmat; const bronzeMat = k => bmat ||= Object.assign(new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .45 }), { name: 'patina' });
