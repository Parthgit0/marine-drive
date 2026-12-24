// Statues of Parliament Square. Each bronze is "sculpted": soft shapes blended as a distance field, then skinned with a fine net (sculpt, below).
// Figures are designed at life size facing +z, his left hand at +x, then enlarged to the real height of the bronze and turned to their compass bearing.
export const meta = {
  id: 'churchill_statue', name: 'The statues of Parliament Square',
  about: 'Ivor Roberts-Jones made the 12 ft bronze of Winston Churchill, unveiled in 1973. He looks across the road at Parliament.',
  kind: 'landmark', at: [51.50084, -0.12643], replaces: [],
  solid: [[-1.6, 1.6, -1.6, 1.6, 0, 0], [-1, 1, -1, 1, -15.8, -1.4], [-1, 1, -1, 1, -53.4, 19.2], [-1, 1, -1, 1, -59.9, 30.7], [-1.1, 1.1, -1.1, 1.1, -56.4, 46.6]].map(([a, b, c, d, x, z]) => [[a + x, c + z], [b + x, c + z], [b + x, d + z], [a + x, d + z]]),
};
const TAU = Math.PI * 2, { sin, cos, abs, max, min, atan2, sqrt, exp, PI } = Math;
const hypot = (a, b, c = 0) => sqrt(a * a + b * b + c * c);
const sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;

// ---------- the sculptor's tools: distance functions
/** tapered limb */
const C = (a, b, ra, rb = ra) => { const [ax, ay, az] = a, bx = b[0] - ax, by = b[1] - ay, bz = b[2] - az, l = bx * bx + by * by + bz * bz || 1e-9; return (x, y, z) => { x -= ax; y -= ay; z -= az; let t = (x * bx + y * by + z * bz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; x -= bx * t; y -= by * t; z -= bz * t; return sqrt(x * x + y * y + z * z) - ra - (rb - ra) * t; }; };
const turn = (f, c, rot) => { // f in its own axes, turned by rot (x, then y, then z) and moved to c
  const [X, Y, Z] = rot, cx = cos(X), sx = sin(X), cy = cos(Y), sy = sin(Y), cz = cos(Z), sz = sin(Z), [px, py, pz] = c;
  return (x, y, z) => { x -= px; y -= py; z -= pz; let a = x * cz + y * sz, b = -x * sz + y * cz; x = a * cy - z * sy; z = a * sy + z * cy; a = b * cx + z * sx; z = -b * sx + z * cx; return f(x, a, z); };
};
const E0 = (r, s, t) => { const m = min(r, s, t); return (x, y, z) => { const a = x / r, b = y / s, c = z / t, k = sqrt(a * a + b * b + c * c), q = hypot(a / r, b / s, c / t); return q < 1e-6 ? -m : k * (k - 1) / q; }; };
const E = (c, r, rot) => turn(E0(...r), c, rot || [0, 0, 0]);
const B = (c, h, r, rot) => turn((x, y, z) => { x = abs(x) - h[0] + r; y = abs(y) - h[1] + r; z = abs(z) - h[2] + r; return hypot(max(x, 0), max(y, 0), max(z, 0)) + min(max(x, y, z), 0) - r; }, c, rot || [0, 0, 0]);
const T = (c, R, r, rot, sy = 1) => turn((x, y, z) => hypot(hypot(x, z) - R, y / sy) - r, c, rot || [0, 0, 0]); // ring round the y axis
let fine = .02; // net size in use: cloth is never thinner than the net can hold
/** a garment: rows [y, cx, cz, rx, rz] bottom to top; f(angle, y, x, z) pushes cloth out (angle 0 = front, + towards his left); hollow below `open` */
function robe(rows, f, { open = -9, thick = .02, hem = () => 0 } = {}) {
  thick = max(thick, fine * 1.9); const n = 64, y0 = rows[0][0], y1 = rows[rows.length - 1][0], tb = new Float32Array((n + 2) * 4);
  for (let i = 0; i <= n + 1; i++) { const y = mix(y0, y1, min(1, i / n)); let j = 0; while (j < rows.length - 2 && y > rows[j + 1][0]) j++; const a = rows[max(0, j - 1)], b = rows[j], c = rows[j + 1], d = rows[min(rows.length - 1, j + 2)], t = (y - b[0]) / (c[0] - b[0]); for (let q = 0; q < 4; q++) { const A = b[q + 1], D = c[q + 1], m0 = (D - a[q + 1]) / ((c[0] - a[0]) || 1) * (c[0] - b[0]), m1 = (d[q + 1] - A) / ((d[0] - b[0]) || 1) * (c[0] - b[0]); tb[i * 4 + q] = (2 * t ** 3 - 3 * t * t + 1) * A + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * D + (t ** 3 - t * t) * m1; } }
  return (x, y, z) => {
    let u = (y - y0) / (y1 - y0) * n; u = u < 0 ? 0 : u > n ? n : u; const i = (u | 0) * 4, w = u - (u | 0), cx = tb[i] + (tb[i + 4] - tb[i]) * w, cz = tb[i + 1] + (tb[i + 5] - tb[i + 1]) * w, rx = tb[i + 2] + (tb[i + 6] - tb[i + 2]) * w, rz = tb[i + 3] + (tb[i + 7] - tb[i + 3]) * w;
    const dx = x - cx, dz = z - cz, r = hypot(dx / rx, dz / rz) || 1e-6; let d = (hypot(dx, dz) || 1e-6) * (1 - 1 / r); if (d > .2) return max(d - .06, y0 - .1 - y, y - y1) * .82;
    const a = atan2(dx / rx, dz / rz), inner = d + thick + .025; d -= f(a, y, x, z);
    if (y < open + .1) d = max(d, -max(inner, y - open)); return max(d * .82, y0 + hem(a) - y, y - y1);
  };
}
/** emboss a flat outline [[x, y], ...]: 1 inside, 0 outside, soft edge e */
const mask = (p, e = .006) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const [x, y] of p) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } return (x, y) => { if (x < x0 - e || x > x1 + e || y < y0 - e || y > y1 + e) return 0; let d = 1e9, s = 1; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1], t = min(1, max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey))), bx = wx - ex * t, by = wy - ey * t; d = min(d, bx * bx + by * by); const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx; if ((a && b && c) || (!a && !b && !c)) s = -s; } return sm(e, -e, s * sqrt(d)); }; };
/** rounded pipes of cloth with tight valleys, 0..1 */
const pipe = t => { const c = abs(cos(t)); return c * (2 - c); };

// ---------- the bronze caster: a "surface net" over the blended shapes. list items: [f, blend radius, -1 to cut away]
function sculpt(k, list, lo, hi, cell, hex, soot = .7, flat = .975) {
  const nx = Math.ceil((hi[0] - lo[0]) / cell) + 1, ny = Math.ceil((hi[1] - lo[1]) / cell) + 1, nz = Math.ceil((hi[2] - lo[2]) / cell) + 1, N = 4, bx = Math.ceil(nx / N), by = Math.ceil(ny / N), bz = Math.ceil(nz / N), D = new Float32Array(nx * ny * nz), near = new Array(bx * by * bz), R = N * cell * .87 * 1.05;
  const ev = (L, x, y, z) => { let d = 9; for (let i = 0; i < L.length; i++) { const p = L[i], k = p[1] || 1e-4; let q = p[0](x, y, z); if (p[2] === -1) { q = -q; const h = k - abs(d - q); d = (d > q ? d : q) + (h > 0 ? h * h / k / 4 : 0); } else { const h = k - abs(d - q); d = (d < q ? d : q) - (h > 0 ? h * h / k / 4 : 0); } } return d; };
  const M = 4, big = new Map(), cut = (from, X, Y, Z, r) => { const L = []; for (let i = 0; i < from.length; i++) { const p = from[i]; if (p[0](X, Y, Z) < r + (p[1] || 0)) L.push(p); } return L; };
  for (let c = 0; c < bz; c++) for (let b = 0; b < by; b++) for (let a = 0; a < bx; a++) {
    const A = a >> 2, B = b >> 2, C = c >> 2, key = A + 64 * (B + 64 * C); let g = big.get(key); if (!g) { const s = M * N * cell, x = lo[0] + (A + .5) * s, y = lo[1] + (B + .5) * s, z = lo[2] + (C + .5) * s; big.set(key, g = [cut(list, x, y, z, R * M * 1.3), 0]); g[1] = abs(ev(g[0], x, y, z)) < R * M * 1.5; }
    const i1 = min(nx, a * N + N), j1 = min(ny, b * N + N), l1 = min(nz, c * N + N); let e = 1, L = g[0], on = false;
    if (g[1] && L.length) { const X = lo[0] + (a * N + (N - 1) / 2) * cell, Y = lo[1] + (b * N + (N - 1) / 2) * cell, Z = lo[2] + (c * N + (N - 1) / 2) * cell; e = ev(L, X, Y, Z); on = abs(e) < R * 1.4; if (on) L = cut(L, X, Y, Z, R * 1.5 + .012); } else if (L.length) e = ev(L, lo[0] + (a + .5) * N * cell, lo[1] + (b + .5) * N * cell, lo[2] + (c + .5) * N * cell);
    near[a + bx * (b + by * c)] = L;
    for (let l = c * N; l < l1; l++) for (let j = b * N; j < j1; j++) for (let i = a * N, o = i + nx * (j + ny * l); i < i1; i++, o++) D[o] = on ? ev(L, lo[0] + i * cell, lo[1] + j * cell, lo[2] + l * cell) : e;
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], Nn = [], K = [], I = [], to = [], alive = [], cellOf = [], base = new k.THREE.Color(hex), sy = nx, sz = nx * ny, cor = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1], edge = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], col = new k.THREE.Color();
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0, o = nx * (j + ny * l); i < nx - 1; i++, o++) {
    const s = D[o] < 0; if ((D[o + 1] < 0) === s && (D[o + sy] < 0) === s && (D[o + sy + 1] < 0) === s && (D[o + sz] < 0) === s && (D[o + sz + 1] < 0) === s && (D[o + sz + sy] < 0) === s && (D[o + sz + sy + 1] < 0) === s) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of edge) { const p = D[o + cor[a]], q = D[o + cor[b]]; if ((p < 0) === (q < 0)) continue; const t = p / (p - q); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    x = lo[0] + (i + x / n) * cell; y = lo[1] + (j + y / n) * cell; z = lo[2] + (l + z / n) * cell; id[o] = P.length / 3; to.push(id[o]); alive.push(1); cellOf.push(o);
    const L = near[((i / N) | 0) + bx * (((j / N) | 0) + by * ((l / N) | 0))], h = cell * .45, a = ev(L, x + h, y - h, z - h), b = ev(L, x - h, y - h, z + h), c = ev(L, x - h, y + h, z - h), d = ev(L, x + h, y + h, z + h); let gx = a - b - c + d, gy = -a - b + c + d, gz = -a + b - c + d; const g = hypot(gx, gy, gz) || 1; gx /= g; gy /= g; gz /= g; { const e = max(-h, min(h, (a + b + c + d) / 4)); x -= gx * e; y -= gy * e; z -= gz * e; }
    let ao = 0; for (const q of [.016, .05]) ao += max(0, 1 - max(0, ev(L, x + gx * q, y + gy * q, z + gz * q)) / q) / 2; const cv = min(1, max(-1, (ev(L, x - gx * .02, y - gy * .02, z - gz * .02) + .02) / .02)); // cv > 0 on proud edges, where hands and weather keep the metal bright
    col.copy(base); const f = (1 - soot * min(1, ao * 1.15)) * (1 + (soot > .6 ? .5 : .28) * max(0, cv)); P.push(x, y, z); Nn.push(gx, gy, gz); K.push(col.r * f, col.g * f, col.b * f);
  }
  // where the metal is nearly flat, join the vertices of 2 (then 4) cells into one: fewer triangles, same shape
  for (const w of [2, 4]) { const m = new Map(), n = P.length / 3; for (let v = 0; v < n; v++) if (alive[v]) { const c = cellOf[v], i = c % nx, j = (c / nx | 0) % ny, l = c / sz | 0, key = (i / w | 0) + 1024 * ((j / w | 0) + 1024 * (l / w | 0)); const g = m.get(key); g ? g.push(v) : m.set(key, [v]); }
    for (const g of m.values()) { if (g.length < 2) continue; const a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0]; for (const v of g) for (let t = 0; t < 3; t++) { a[t] += P[v * 3 + t] / g.length; b[t] += Nn[v * 3 + t]; c[t] += K[v * 3 + t] / g.length; } const L = hypot(...b); for (let t = 0; t < 3; t++) b[t] /= L || 1; let ok = L > g.length * .9; for (const v of g) { const x = P[v * 3] - a[0], y = P[v * 3 + 1] - a[1], z = P[v * 3 + 2] - a[2]; if (Nn[v * 3] * b[0] + Nn[v * 3 + 1] * b[1] + Nn[v * 3 + 2] * b[2] < flat || abs(x * b[0] + y * b[1] + z * b[2]) > cell * .22) { ok = false; break; } } if (!ok) continue; const t = g[0]; for (let i = 0; i < 3; i++) { P[t * 3 + i] = a[i]; Nn[t * 3 + i] = b[i]; K[t * 3 + i] = c[i]; } for (let i = 1; i < g.length; i++) { alive[g[i]] = 0; to[g[i]] = t; } } }
  const root = v => { while (to[v] !== v) v = to[v]; return v; }, nw = new Int32Array(P.length / 3).fill(-1), P2 = [], N2 = [], K2 = [], fin = v => { v = root(v); if (nw[v] < 0) { nw[v] = P2.length / 3; for (let t = 0; t < 3; t++) { P2.push(P[v * 3 + t]); N2.push(Nn[v * 3 + t]); K2.push(K[v * 3 + t]); } } return nw[v]; }, tri = (a, b, c) => { if (a !== b && b !== c && a !== c) I.push(a, b, c); };
  const quad = (a, b, c, d, s) => { a = id[a]; b = id[b]; c = id[c]; d = id[d]; if (a < 0 || b < 0 || c < 0 || d < 0) return; a = fin(a); b = fin(b); c = fin(c); d = fin(d); if (s) { tri(a, b, c); tri(a, c, d); } else { tri(a, c, b); tri(a, d, c); } };
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1, o = 1 + nx * (j + ny * l); i < nx - 1; i++, o++) { const s = D[o] < 0; if ((D[o + 1] < 0) !== s) quad(o - sy - sz, o - sz, o, o - sy, s); if ((D[o + sy] < 0) !== s) quad(o - 1 - sz, o - 1, o, o - sz, s); if ((D[o + sz] < 0) !== s) quad(o - 1 - sy, o - sy, o, o - 1, s); }
  const G = new k.THREE.BufferGeometry(), F = (n, a) => G.setAttribute(n, new k.THREE.Float32BufferAttribute(a, 3)); F('position', P2); F('normal', N2); F('color', K2); G.setAttribute('uv', new k.THREE.Float32BufferAttribute(new Float32Array(P2.length / 3 * 2), 2)); G.setIndex(new k.THREE.Uint32BufferAttribute(I, 1)); return G;
}
/** ordinary kit geometry, made to fit beside the sculpted kind */
const idx = (k, g) => { const n = g.attributes.position.count; g.setIndex(new k.THREE.Uint32BufferAttribute(Uint32Array.from({ length: n }, (_, i) => i), 1)); if (!g.attributes.uv) g.setAttribute('uv', new k.THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); return g; };
/** stand a piece at `at` with its own y along Y and its z as near Z as may be */
const pose = (k, g, at, Y, Z, s = 1) => { const v = a => new k.THREE.Vector3(...a), y = v(Y).normalize(), x = y.clone().cross(v(Z)).normalize(), z = x.clone().cross(y); return g.applyMatrix4(new k.THREE.Matrix4().makeBasis(x.multiplyScalar(s), y.multiplyScalar(s), z.multiplyScalar(s)).setPosition(...at)); };

// ---------- heads and hands
/** a head about .24 tall, centre of the skull at the origin, looking along +z */
function head(k, cell, hex, o = {}) {
  const w = o.wide ?? 1, j = o.jowl ?? 0, n = o.nose ?? 1, S = [], two = (f, b, s) => { for (const q of [-1, 1]) S.push([f(q), b, s]); };
  S.push([E([0, .032, -.014], [.079 * w, .09, .1]), 0], [E([0, -.04, .022], [.066 * w, .08, .074]), .04], [C([0, -.05, -.03], [0, -.19, -.05], .056 * w + j * .012, .066 * w + j * .012), .04]);
  S.push([E([0, -.098, .064], [.027 + j * .008, .021, .023]), .03]); // chin
  if (j) { two(q => E([q * .05, -.074, .036], [.031 * w, .038, .04]), .028); S.push([E([0, -.122, .03], [.05, .026, .042]), .03]); } // jowls and second chin
  two(q => E([q * .042 * w, -.028, .062], [.026, .024, .024]), .025); // cheeks
  o.pre?.(S); two(q => E([q * .031, .005, .1], [.0205, .0125, .0225], [0, 0, q * -.12]), .011, -1); // eye sockets
  two(q => C([q * .014, .022, .0925], [q * .053, .022 + (o.brow ?? 0), .0735], .0095 + j * .002, .007), .014); // brows
  two(q => E([q * .031, .0045, .0775], [.0145, .0105, .0125]), .002); two(q => C([q * .018, .0105, .0895], [q * .044, .0085, .082], .0036), .003); two(q => C([q * .02, -.0055, .0875], [q * .042, -.004, .0805], .003 + j * .002), .005); // eyes, lids and bags
  S.push([C([0, .016, .09], [0, -.022, .108 + n * .004], .0085, .0125 * n), .013], [E([0, -.025, .1], [.0185 * n, .0095, .013]), .008]); two(q => E([q * .0085, -.034, .104], [.0045, .004, .006]), .004, -1); // nose
  if (!o.beard) { S.push([E([0, -.06, .082], [.032, .017, .017]), .016]); for (const q of [-1, 1]) S.push([C([0, -.0585, .1], [q * .028, -.0605 + (o.smile ?? -.25) * .012, .087 + j * .004], .0036 + j * .0006, .0012 + j * .002), .009, -1]); S.push([E([0, -.068, .094], [.02, .0062, .009]), .008], [E([0, -.0515, .096], [.022, .0055, .008]), .007]); }
  two(q => C([q * .021, -.024, .1015], [q * (.037 + (o.smile > 0 ? .005 : 0)), -.049, .0865 + j * .004], .002 + j * .002), .015, -1); // lines from nose to mouth
  two(q => E([q * (.086 * w + .001), -.004, -.012], [.0105, .031 * (o.ear ?? 1), .02 * (o.ear ?? 1)], [0, q * .45, q * -.1]), .008); two(q => E([q * (.095 * w + .001), 0, -.002], [.007, .016, .009]), .006, -1); // ears
  if (o.tash) two(q => C([q * .003, -.043, .102], [q * .033, -.055, .086], .0095 * o.tash, .005), .007);
  o.more?.(S, two); const eyes = [-1, 1].map(s => idx(k, k.paint(new k.THREE.SphereGeometry(.0052, 7, 5), 0x17130f, s * .031, .0042, (o.pre ? .0852 : .0843)))); return k.merge([...eyes, sculpt(k, S, [-.125, o.y0 ?? -.17, -.145], [.125, .16, .135], cell, hex, .55, .988)]);
}
/** a hand: wrist at the origin, fingers along +y, palm towards +z, thumb on the side of +x times `side` */
function hand(k, cell, hex, side, curl = .3, o = {}) {
  const fat = max(o.fat ?? .0118, cell * .62), S = [[B([0, .05, 0], [.04, .05, .0145], .014), 0], [C([0, -.05, 0], [0, .02, 0], .027, .029), .02]];
  for (let f = 0; f < 4; f++) { const x = side * (.03 - f * .0205), L = [.034, .038, .036, .028][f], fan = (o.fan ?? .06) * (1.5 - f) * side; let p = [x, .092 - (f === 3 ? .008 : f === 0 ? .002 : 0), 0], a = curl * .55; for (let q = 0; q < 3; q++) { const l = L * [1.2, .8, .62][q], b = [p[0] + sin(fan) * l, p[1] + cos(a) * l, p[2] + sin(a) * l]; S.push([C(p, b, fat - q * .0006, fat - .0006 - q * .0008), q ? .003 : .008]); p = b; a += curl * [1.1, .9, 0][q]; } }
  const t = o.thumb ?? .6; S.push([C([side * .025, .018, .008], [side * (.04 + t * .02), .062, .018], .017, .0125), .016], [C([side * (.04 + t * .02), .062, .018], [side * (.036 + t * .03), .096, .02 + curl * .014], .0115, .009), .005]);
  return sculpt(k, S, [-.095, -.045, -.045], [.095, .235, .12], cell, hex);
}
const shoe = (S, x, z, a, l = .15) => { const s = sin(a), c = cos(a); S.push([C([x, .045, z], [x + s * l, .034, z + c * l], .046, .043), .02], [C([x, .062, z - .01], [x + s * l * .5, .058, z + c * l * .5], .047, .036), .03], [B([x + s * l * .42, .011, z + c * l * .42], [.05, .011, l * .82], .01, [0, a, 0]), .006]); };

// ---------- the figures, life size
function churchill(k, q, hex) {
  fine = q * .0168;
  const S = [], G = [], lapL = mask([[.03, 1.12], [.2, 1.3], [.225, 1.345], [.15, 1.365], [.165, 1.405], [.09, 1.45], [.05, 1.38]], .014), lapR = mask([[-.05, 1.12], [-.2, 1.3], [-.225, 1.345], [-.15, 1.365], [-.165, 1.405], [-.09, 1.45], [-.05, 1.38]], .014), vee = mask([[-.012, 1.15], [.055, 1.42], [-.055, 1.42]], .012), fl = mask([[.17, .885], [.32, .915], [.32, .965], [.17, .935]], .011), fr = mask([[-.17, .885], [-.32, .915], [-.32, .965], [-.17, .935]], .011);
  // greatcoat: a great bell of heavy cloth
  S.push([robe([[.2, .012, -.01, .378, .318], [.42, .008, -.008, .35, .293], [.65, 0, .004, .322, .275], [.88, 0, .022, .312, .276], [1.04, 0, .03, .31, .272], [1.18, 0, .02, .3, .244], [1.3, 0, .004, .282, .2], [1.38, 0, -.004, .235, .165], [1.46, 0, .006, .13, .115]], (a, y, x, z) => {
    const down = sm(1.12, .3, y), b = a + .28 * sin(2 * a + 1.1) + .13 * sin(5 * a + .4), front = z > .05 ? 1 : 0; let f = (pipe(b * 3.5 + .5 + y * .35) - .6) * .046 * down * (1 - .6 * exp(-((a / .42) ** 2))) + (pipe(b * 6 + 1.7 - y * .5) - .6) * .015 * down;
    f += .010 * sin(a * 3 + y * 17 + 1.5 * sin(y * 7)) * sm(.7, 1., y) * sm(1.4, 1.2, y) + .003 * sin(x * 29 + y * 13) * sin(y * 19 - x * 11 + z * 14); // drag of the cloth over the chest; the modeller's thumb
    if (!front) f += -.03 * exp(-((abs(a) - PI) ** 2) * 60) * sm(.95, .8, y) + .012 * exp(-(((y - .99) / .035) ** 2)) * sm(1.6, 2.2, abs(a)); // back vent and half belt
    if (front) { const edge = .055 + .02 * sin(y * 9); f += .015 * sm(edge + .006, edge - .006, x) * sm(1.2, 1.12, y) * sm(.05, .14, z); f += .02 * max(lapL(x, y), lapR(x, y)) - .035 * vee(x, y) + .012 * max(fl(x, y), fr(x, y)); }
    return f;
  }, { open: .62, thick: .03, hem: a => .012 * sin(a * 4 + 1) + .02 * cos(a) }), 0]);
  S.push([(x, y, z) => max(abs(x - .06 - (.6 - y) * .06) - max(0, (.62 - y) * .13), .04 - z, y - .62) * .9, .02, -1]); // the skirts part at the front
  for (const s of [-1, 1]) { S.push([C([s * .11, 1.375, -.012], [s * .255, 1.325, -.008], .082, .088), .07]); }
  S.push([E([0, 1.36, -.075], [.19, .12, .1]), .09]); // the stoop of the back
  // sleeves with deep cuffs
  const arm = (P, R, cuff) => { for (let i = 0; i < P.length - 1; i++) S.push([C(P[i], P[i + 1], R[i], R[i + 1]), i ? .03 : .045]); const a = P[P.length - 2], b = P[P.length - 1], t = (u) => a.map((v, i) => mix(v, b[i], u)); if (cuff) S.push([C(t(.52), t(.98), .077, .08), .006]); };
  const wr = (x, y, z) => { const e = exp(-(((y - 1.04) / .13) ** 2)); return .017 * (pipe(y * 15 + abs(x) * 9 + z * 5 + 1.3 * sin(z * 11 + y * 6)) - .65) * (.3 + e) + .004 * sin(y * 23 - z * 31 + x * 12); }, wrinkle = f => (x, y, z) => { const d = f(x, y, z); return d > .12 ? d - .02 : d - wr(x, y, z); }, i0 = S.length;
  arm([[-.27, 1.315, -.01], [-.425, 1.05, -.035], [-.372, .92, .2]], [.094, .083, .07], 1); arm([[.27, 1.315, -.01], [.41, 1.03, -.05], [.36, .85, .075]], [.094, .085, .074], 1); for (let i = i0; i < S.length; i++) if (S[i][1] > .01) S[i][0] = wrinkle(S[i][0]);
  S.push([C([.355, .87, .06], [.315, .8, .12], .055, .05), .04]); // the left hand is thrust in his pocket
  // turned-up collar, shirt and bow tie
  S.push([T([0, 1.44, .0], .098, .024, [.32, 0, 0], 2.1), .012], [(x, y, z) => max(abs(x) - .034 - max(0, y - 1.4) * .3, .06 - z, 1.38 - y) * .8, .01, -1], [C([0, 1.3, .06], [0, 1.44, .055], .085, .07), .004]);
  for (const s of [-1, 1]) S.push([C([s * .004, 1.415, .138], [s * .034, 1.417, .125], .008, .018), .003]); S.push([E([0, 1.415, .139], [.011, .012, .01]), .002]);
  for (const [x, y] of [[-.045, 1.08], [-.05, .94], [-.045, .8], [.135, 1.08], [.14, .94], [.135, .8]]) S.push([E([x, y, .022 + .276 * sqrt(1 - (x / .312) ** 2) + .012], [.0165, .0165, .011]), .002]);
  // trousers and boots
  for (const s of [-1, 1]) { const f = C([s * .135, .09, .02], [s * .125, .62, .02], .079, .105); S.push([(x, y, z) => f(x, y, z) - .017 * (pipe(y * 17 + z * 6 + x * 5 + 1.2 * sin(x * 17 + z * 9)) - .65) * sm(.36, .12, y) - .005 * cos(x * 60 + 1), .01]); shoe(S, s * .14, .035, s * .32, .155); }
  G.push(sculpt(k, S, [-.56, -.02, -.4], [.56, 1.55, .42], q * .0168, hex));
  // the head: bare, heavy, thrust forward, turned a little to his left
  const H = head(k, q * .0054, hex, { wide: 1.12, jowl: 1, nose: 1.08, brow: -.004, smile: -.3, pre: S => S.push([E([0, .044, .026], [.076, .058, .066]), .04]), more: (S, two) => { two(q => C([q * .016, .0165, .099], [q * .05, .0135, .083], .0058, .0045), .006); two(q => C([q * .02, -.0095, .09], [q * .043, -.0085, .0815], .0036), .006); two(q => C([q * .02, .036, .0935], [q * .012, .024, .1], .004), .008); two(q => E([q * .068, .006, -.05], [.018, .036, .044]), .04); } });
  G.push(pose(k, H, [.006, 1.578, .1], [-.03, 1, .06], [.2, 0, 1], 1.24));
  G.push(pose(k, hand(k, q * .0095, hex, 1, 1.12, { thumb: .2, fan: .03 }), [-.368, .905, .225], [.02, -.2, 1], [.06, -1, -.12], 1.18));
  G.push(idx(k, k.rod([-.362, .845, .325], [-.4, .0, .43], .0155, hex, .011, 12)), idx(k, k.ball(.03, hex, -.362, .855, .322)), idx(k, k.cyl(.0165, .0165, .035, hex, 12, -.399, .018, .428)));
  return G;
}
function lloydGeorge(k, q, hex) {
  fine = q * .0235;
  const S = [], G = [], lap = mask([[.02, 1.02], [.14, 1.28], [.1, 1.42], [.04, 1.42]]), lap2 = mask([[-.02, 1.02], [-.14, 1.28], [-.1, 1.42], [-.04, 1.42]]);
  S.push([robe([[.8, 0, 0, .19, .15], [1.0, 0, .02, .185, .15], [1.2, 0, .02, .2, .15], [1.34, 0, 0, .19, .125], [1.46, 0, 0, .09, .085]], (a, y, x, z) => z > 0 ? .014 * max(lap(x, y), lap2(x, y)) + .004 * sin(y * 40 + x * 30) : .004 * sin(y * 30 + x * 20)), 0]);
  // the coat, caught by the wind and thrown out behind him to his left
  S.push([robe([[.36, .13, -.15, .36, .2], [.6, .09, -.11, .31, .19], [.85, .04, -.05, .25, .17], [1.1, .01, -.015, .225, .165], [1.3, 0, -.01, .215, .14], [1.4, 0, -.01, .16, .11]], (a, y) => (pipe(a * 3.2 + y * 2.2 + .4 * sin(a * 3)) - .6) * .055 * sm(1.25, .5, y), { open: 1.2, thick: .024, hem: a => .05 * sin(a * 2 + .6) }), .02]);
  S.push([(x, y, z) => max(abs(x + .02 - (1.1 - y) * .12) - .055 - (1.15 - y) * .3, -.02 - z, y - 1.15) * .85, .02, -1]);
  S.push([robe([[.78, 0, .01, .165, .13], [1.0, 0, .025, .165, .135], [1.2, 0, .02, .17, .13]], (a, y, x) => .003 * sin(y * 50 + x * 20)), .005]); for (let i = 0; i < 5; i++) S.push([E([0, .88 + i * .055, .158 - abs(i - 2) * .003], [.009, .009, .007]), .002]);
  const arm = P => { S.push([C(P[0], P[1], .073, .06), .04], [C(P[1], P[2], .06, .05), .02], [C(P[2].map((v, i) => mix(v, P[1][i], .3)), P[2], .054, .056), .004]); };
  arm([[-.19, 1.34, -.005], [-.38, 1.19, .06], [-.56, 1.24, .22]]); arm([[.19, 1.34, -.005], [.3, 1.08, -.02], [.33, .86, .1]]);
  for (const s of [-1, 1]) { const f = C([s * .1, .09, s * .05], [s * .085, .82, 0], .058, .088); S.push([(x, y, z) => f(x, y, z) - .012 * (pipe(y * 18 + z * 7 + 1.2 * sin(x * 15)) - .65) * sm(.4, .12, y) - .004 * cos(x * 70), .01]); shoe(S, s * .105, s * .05, s * .3); }
  S.push([C([0, 1.36, .02], [0, 1.47, .015], .062, .056), .01], [C([0, 1.4, .076], [0, 1.18, .145], .012, .02), .004]);
  S.push([T([.34, .72, .17], .115, .011, [.25, 0, .5], .8), .004], [C([.34, .72, .17], [.385, .625, .195], .08, .074), .006]); // hat in hand
  G.push(sculpt(k, S, [-.68, -.02, -.46], [.6, 1.53, .4], q * .0235, hex));
  G.push(pose(k, head(k, q * .0105, hex, { tash: 1.15, smile: .1, brow: .002, more: (S, two) => { const wave = (x, y, z) => .004 * sin(z * 130 + y * 60) * sin(x * 40 + 1), h = E([0, .045, -.03], [.088, .088, .098]); S.push([(x, y, z) => h(x, y, z) - wave(x, y, z) + max(0, z - .035) * .8, .006]); two(q => E([q * .066, -.03, -.055], [.026, .05, .044]), .02); } }), [0, 1.572, .03], [.02, 1, .06], [-.25, .02, 1], 1.14));
  G.push(pose(k, hand(k, q * .0125, hex, 1, .22, { fan: .06, fat: .0132 }), [-.575, 1.243, .236], [-.62, .12, .72], [.35, .85, .2], 1.05), pose(k, hand(k, q * .0125, hex, -1, 1.2), [.333, .845, .108], [.05, -.9, .35], [-.8, -.2, .1], 1));
  return G;
}
function mandela(k, q, hex) {
  fine = q * .0225;
  const S = [], G = [];
  S.push([robe([[.74, 0, .005, .225, .165], [.92, 0, .012, .213, .162], [1.12, 0, .012, .215, .158], [1.3, 0, .002, .222, .142], [1.41, 0, -.006, .185, .118], [1.48, 0, -.006, .085, .08]], (a, y, x, z) => (pipe(a * 3 + y * 2 + .5) - .6) * .02 * sm(1.25, .8, y) + .0045 * sin(x * 62 + 2.5 * sin(y * 28)) * sin(y * 58 + 2 * sin(x * 33 + z * 30)) + (z > 0 ? .007 * sm(.024, .018, abs(x)) : 0), { open: .86, thick: .02 }), 0]); // the patterned shirt, worn loose
  const arm = P => { S.push([C(P[0], P[1], .075, .068), .04]); const f = C(P[1], P[2], .064, .047); S.push([(x, y, z) => f(x, y, z) - .009 * (pipe(z * 14 + y * 9 + x * 6) - .65), .02], [C(P[2].map((v, i) => mix(v, P[1][i], .18)), P[2], .046, .047), .004]); };
  arm([[-.2, 1.355, -.005], [-.33, 1.1, .02], [-.385, 1.17, .28]]); arm([[.2, 1.355, -.005], [.33, 1.1, .02], [.385, 1.17, .28]]);
  S.push([C([0, 1.38, .01], [0, 1.5, .01], .062, .058), .01]); for (const s of [-1, 1]) S.push([B([s * .05, 1.45, .066], [.042, .009, .03], .006, [.75, s * .3, s * -.62]), .006]);
  for (const s of [-1, 1]) { const f = C([s * .1, .09, .01 + s * -.03], [s * .095, .84, 0], .068, .1); S.push([(x, y, z) => f(x, y, z) - .015 * (pipe(y * 17 + z * 7 + 1.2 * sin(x * 15)) - .65) * sm(.45, .12, y) - .005 * cos(x * 60), .01]); shoe(S, s * .108, .01 - s * .03, s * .22); }
  G.push(sculpt(k, S, [-.5, -.02, -.24], [.5, 1.54, .38], q * .0225, hex));
  G.push(pose(k, head(k, q * .0103, hex, { nose: 1.2, smile: 1, wide: 1.04, more: (S, two) => { const h = E([0, .046, -.026], [.089, .09, .099]); S.push([(x, y, z) => h(x, y, z) - .0022 * sin(x * 260) * sin(y * 260) * sin(z * 260) + max(0, z - .03) * .8, .004]); two(q => E([q * .044, -.026, .068], [.022, .018, .018]), .015); } }), [0, 1.588, .03], [0, 1, .05], [0, .04, 1], 1.14));
  for (const s of [-1, 1]) G.push(pose(k, hand(k, q * .0122, hex, s, .22, { fan: .07, thumb: 1, fat: .0132 }), [s * .388, 1.172, .292], [s * .16, .3, .93], [s * -.55, .84, -.1], 1.2));
  return G;
}
function gandhi(k, q, hex) {
  fine = q * .0215;
  const S = [], G = [];
  const wrap = (a, y) => { const d = sm(1.4, .9, y); return (pipe(a * 2.2 + y * 7.5 + .5 * sin(a * 2 + y * 4)) - .6) * .026 * (.5 + d * .5) + (pipe(a * 5 - y * 9) - .6) * .009; };
  S.push([robe([[.36, 0, 0, .17, .15], [.55, 0, .01, .185, .16], [.8, 0, .015, .19, .16], [1.0, 0, .015, .2, .165]], (a, y) => (pipe(a * 5 + .6 + sin(a * 2)) - .6) * .03, { open: .7, thick: .022, hem: a => .03 * sin(a * 2 + 1) }), 0]);
  S.push([robe([[.62, .02, -.015, .25, .19], [.8, .01, 0, .242, .195], [1.0, 0, .015, .245, .195], [1.16, 0, .015, .245, .18], [1.3, 0, 0, .222, .148], [1.38, 0, -.005, .16, .115], [1.44, 0, 0, .085, .085]], wrap, { open: .8, thick: .03, hem: a => .13 * sin(a + .4) + .03 * sin(a * 3) }), .015]); // the shawl
  S.push([(x, y, z) => max(abs(x + .02) - max(0, (1.0 - y) * .28), .09 - z, y - 1.0) * .85, .03, -1]); // falls open below his hands
  S.push([robe([[.5, 0, .01, .165, .14], [.9, 0, .015, .175, .145], [1.1, 0, .01, .17, .13]], (a, y) => (pipe(a * 4 + y * 5) - .6) * .02), .01]);
  for (const s of [-1, 1]) { S.push([C([s * .2, 1.27, 0], [s * .245, 1.0, .045], .07, .068), .06], [C([s * .245, 1.0, .045], [s * .085, .975, .215], .066, .046), .04]); S.push([C([s * .08, .06, s * .03], [s * .078, .46, 0], .034, .055), .015], [C([s * .08, .035, s * .03], [s * .11, .026, .13 + s * .03], .031, .034), .02], [B([s * .094, .008, .055 + s * .03], [.046, .009, .13], .008, [0, s * .2, 0]), .003]); }
  S.push([C([0, 1.36, .01], [0, 1.5, .02], .052, .046), .012], [C([-.16, 1.33, .06], [.14, 1.12, .175], .035, .03), .03]);
  G.push(sculpt(k, S, [-.36, -.02, -.27], [.36, 1.54, .32], q * .0215, hex));
  const H = head(k, q * .0103, hex, { ear: 1.25, tash: 1, wide: .95, nose: 1.12, smile: .3 }), gl = [-1, 1].flatMap(s => [idx(k, k.torus(.0195, .0022, hex, s * .031, .004, .101)), idx(k, k.rod([s * .05, .006, .1], [s * .08, .006, .0], .002, hex, .002, 5))]); gl.push(idx(k, k.rod([-.012, .007, .104], [.012, .007, .104], .002, hex, .002, 5)));
  for (const g of [H, ...gl]) G.push(pose(k, g, [0, 1.548, .055], [0, 1, .1], [0, -.06, 1], 1.1));
  for (const s of [-1, 1]) G.push(pose(k, hand(k, q * .0118, hex, s, .75, { thumb: .3 }), [s * .075, .972, .222 + (s > 0 ? .02 : 0)], [-s, -.12, .25], [0, -.12, s > 0 ? -1 : -.95], .98));
  return G;
}
function fawcett(k, q, hex) {
  fine = q * .0215;
  const S = [], G = [], tweed = (x, y, z) => .0022 * sin((x + y) * 190) * sin((y - x + z) * 190), lap = mask([[.015, 1.08], [.12, 1.27], [.085, 1.4], [.03, 1.4]]), lap2 = mask([[-.015, 1.08], [-.12, 1.27], [-.085, 1.4], [-.03, 1.4]]);
  S.push([robe([[.05, 0, 0, .25, .22], [.3, 0, 0, .222, .195], [.6, 0, 0, .2, .165], [.85, 0, 0, .185, .145]], (a, y) => (pipe(a * 5 + .4 * sin(a * 3)) - .6) * .03 * sm(.9, .3, y), { open: .1 }), 0]); // walking skirt
  S.push([robe([[.5, 0, 0, .245, .2], [.7, 0, 0, .222, .178], [.9, 0, .005, .192, .15], [1.02, 0, .008, .165, .135], [1.18, 0, .015, .178, .142], [1.3, 0, 0, .172, .12], [1.4, 0, -.004, .085, .078]], (a, y, x, z) => (pipe(a * 3 + .9) - .6) * .024 * sm(1, .6, y) + tweed(x, y, z) + (z > 0 ? .012 * max(lap(x, y), lap2(x, y)) + .008 * sm(.036, .03, x) * sm(1.1, 1.05, y) : 0), { open: .62, thick: .02 }), .006]); // long tweed coat
  for (const s of [-1, 1]) S.push([C([s * .165, 1.285, 0], [s * .29, 1.06, .06], .06, .056), .04], [C([s * .29, 1.06, .06], [s * .305, 1.115, .245], .053, .042), .02], [C([s * .3, 1.095, .19], [s * .305, 1.115, .245], .047, .049), .004]);
  S.push([C([0, 1.33, .005], [0, 1.47, .012], .05, .045), .012], [T([0, 1.4, .006], .05, .012, [.15, 0, 0], 1.6), .008]); for (let i = 0; i < 4; i++) S.push([E([.012, .76 + i * .095, .158 - i * .006], [.012, .012, .009]), .002]); for (const s of [-1, 1]) shoe(S, s * .08, .09, s * .15, .13);
  G.push(sculpt(k, S, [-.4, -.02, -.27], [.4, 1.49, .32], q * .0215, hex));
  G.push(pose(k, head(k, q * .0103, hex, { wide: .93, nose: .88, smile: -.1, more: (S, two) => { const h = E([0, .046, -.024], [.089, .088, .1]); S.push([(x, y, z) => h(x, y, z) - .003 * sin(atan2(x, y) * 26 + z * 40) + max(0, z - .025) * .8, .006], [E([0, .075, -.095], [.05, .045, .045]), .012]); two(q => E([q * .07, -.005, -.045], [.026, .05, .05]), .015); } }), [0, 1.52, .03], [0, 1, .03], [0, .02, 1], 1.06));
  for (const s of [-1, 1]) G.push(pose(k, hand(k, q * .0118, hex, -s, 1.3, { thumb: .1 }), [s * .305, 1.115, .235], [-s * .06, .3, 1], [-s * .3, -1, .3], .9));
  return G;
}
/** her banner: (u, v) 0..1 to a point, v = 0 at the bottom */
const banner = (u, v) => { const x = (u - .5), sag = .035 * (1 - (2 * x) ** 2); return [x * .7 * (1 - .03 * (1 - v)), 1.135 - sag * (.35 + .65 * v) - (1 - v) * .37, .325 + .014 * sin(u * 13 + v * 2.2) * (1 - v * .6) - .02 * (1 - v) + .02 * (1 - (2 * x) ** 2)]; };

// ---------- finish: bronze and granite, both with the grime of a London square
const HEADS = `varying vec3 gP, gN; uniform float uNight;
float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
const LAMP = n => `#include <emissivemap_fragment>
if (uNight > .01) { vec3 N = normalize(gN); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .58) * uNight * ${n} * (.45 + .55 * clamp(.5 - N.y * .8, 0., 1.)); }`;
const mats = {};
function finish(k, kind) {
  if (mats[kind]) return mats[kind]; const br = kind === 'bronze', m = mats[kind] = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: br ? .46 : .62, metalness: br ? .36 : 0 });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP, gN;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = position; gN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEADS).replace('#include <emissivemap_fragment>', LAMP(br ? '.6' : '.24')).replace('#include <color_fragment>', '#include <color_fragment>\n' + (br ? `
float rough0; { vec3 N = normalize(gN); float a = gn(gP * 2.3), b = gn(gP * 9.), run = gn(vec3(gP.x * 13., gP.y * 1.1, gP.z * 13.)), up = smoothstep(.1, .9, N.y);
  diffuseColor.rgb *= .72 + a * .34 + b * .22; float green = clamp(smoothstep(.52, .86, run) * .42 + up * .3 * smoothstep(.3, .7, b) , 0., 1.) * smoothstep(-.7, .2, N.y);
  float l = dot(diffuseColor.rgb, vec3(.33)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .86, .74) * (l * 1.5 + .012), green); rough0 = .43 + green * .4 + b * .16; }` : `
{ vec3 N = normalize(gN); float px = length(fwidth(gP)), run = gn(vec3(gP.x * 4., gP.y * .4, gP.z * 4.)); diffuseColor.rgb *= .84 + gn(gP * 1.3) * .16 + run * .14; diffuseColor.rgb *= mix(.72, 1., smoothstep(0., .5, gP.y + gn(gP * 3.) * .2));
  float v = clamp(1. - px * 40., 0., 1.); if (v > 0.) diffuseColor.rgb *= 1. + ((gn(gP * 70.) - .5) * .42 - step(.76, gn(gP * 110. + 9.)) * .3 + step(.8, gn(gP * 85. + 40.)) * .2) * v; }`))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (br ? 'roughnessFactor = rough0;' : ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (br ? `{ float v = clamp(1. - length(fwidth(gP)) * 45., 0., 1.); if (v > 0.) { vec3 q = gP * 34.; float e = .35, c = gn(q); vec3 g = vec3(gn(q + vec3(e, 0, 0)), gn(q + vec3(0, e, 0)), gn(q + vec3(0, 0, e))) - c; normal = normalize(normal - (viewMatrix * vec4(g, 0.)).xyz * .4 * v); } }` : ''));
  };
  m.customProgramCacheKey = () => 'parliament-square-' + kind; m.name = kind; return m;
}

// ---------- lettering, all on one sheet
const ROWS = { churchill: [0, 0, 1024, 170], lg: [0, 176, 1024, 150], mandela: [0, 332, 512, 110], gandhi: [512, 332, 512, 110], fawcett: [0, 448, 512, 90], banner: [0, 544, 700, 370], faces: [0, 920, 1024, 104] };
function sheet(g) {
  const serif = "Georgia, 'Times New Roman', serif", put = (s, x, y, w, px, sp = '0px', font = serif, fill = '#25231f') => { g.font = `600 ${px}px ${font}`; g.letterSpacing = sp; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,252,240,.55)'; if (fill === '#25231f') g.fillText(s, x + 1.5, y + 2, w); g.fillStyle = fill; g.fillText(s, x, y, w); };
  put('CHURCHILL', 512, 90, 1000, 150, '10px'); put('DAVID LLOYD GEORGE', 512, 215, 980, 78, '6px', serif, '#cfd2d2'); put('1863 - 1945', 512, 290, 600, 48, '4px', serif, '#cfd2d2'); put('NELSON MANDELA', 256, 388, 490, 54, '3px'); put('MAHATMA GANDHI', 768, 372, 490, 48, '3px'); put('1869 - 1948', 768, 420, 300, 32, '2px'); put('MILLICENT GARRETT FAWCETT', 256, 494, 500, 32, '1px');
  g.fillStyle = '#8f8069'; g.fillRect(0, 544, 700, 370); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? 'rgba(60,45,30,.10)' : 'rgba(255,240,200,.05)'; g.fillRect(0, 544 + i * 4.1, 700, 2); }
  g.strokeStyle = '#4b3f30'; g.lineWidth = 5; g.strokeRect(14, 558, 672, 342); ['COURAGE', 'CALLS TO', 'COURAGE', 'EVERYWHERE'].forEach((s, i) => put(s, 350, 604 + i * 84, 630, 76, '3px', "'Gill Sans', Cabin, sans-serif", '#2a2119'));
  g.fillStyle = '#5b5a57'; g.fillRect(0, 920, 1024, 104); for (let i = 0; i < 13; i++) { const x = 8 + i * 78, a = (i * 37 % 11) / 11, b = (i * 53 % 7) / 7; g.fillStyle = `hsl(35,4%,${26 + a * 10}%)`; g.fillRect(x, 926, 70, 92); g.fillStyle = `hsl(35,5%,${15 + b * 8}%)`; g.beginPath(); g.ellipse(x + 35, 960, 19 + b * 5, 23, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + 35, 1018, 31, 24, 0, PI, TAU); g.fill(); g.fillStyle = `hsl(35,7%,${56 + a * 14}%)`; g.beginPath(); g.ellipse(x + 35 + b * 2, 964, 12.5, 17, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(30,28,26,.75)'; g.fillRect(x + 27, 960, 6, 2.5); g.fillRect(x + 38, 960, 6, 2.5); g.fillRect(x + 31, 972, 9, 2); }
}
const uvTo = (g, name) => { const [x, y, w, h] = ROWS[name], u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + 1 + u.getX(i) * (w - 2)) / 1024, 1 - (y + 1 + (1 - u.getY(i)) * (h - 2)) / 1024); return g; };

export function build(k, detail) {
  const far = detail > 0, q = far ? 2.7 : 1, BR = [], GR = [], TX = [], { skin, put, shade } = k, tone = (h, f) => new k.THREE.Color(h).multiplyScalar(f).getHex();
  /** square plinth from a profile [[half width, y], ...], optional depth factor; closed on top */
  const sq = (p, hex, dz = 0) => skin([...p, [0, p[p.length - 1][1], 1]].map(([w, y, e]) => { const d = e ? 0 : w + dz; return [[-w, y, d], [w, y, d], [w, y, -d], [-w, y, -d]]; }), hex, { closeU: true, smooth: false });
  const sign = (name, w, h, y, z, rx = 0) => uvTo(k.card(w, h, 0, y, z, rx), name);
  /** stand one statue: list of bronze parts, plinth, lettering; height of plinth, scale, place, compass bearing he faces */
  const stand = (bronze, stone, signs, y, s, at, bearing) => { const rot = [0, PI - bearing * PI / 180, 0], pos = [at[0], 0, at[1]]; for (const g of bronze) BR.push(put(g, { at: [at[0], y, at[1]], rot, scale: s })); for (const g of stone) GR.push(put(g, { at: pos, rot })); for (const g of signs) TX.push(put(g, { at: pos, rot })); };

  // Churchill: 3.66 m of bronze on a plain battered block of granite, one word on it
  const G1 = 0xaaa69d, b1 = .05 / 2.02;
  stand(churchill(k, q, 0x4a4035), [sq([[1.6, 0], [1.6, .13], [1.57, .16]], tone(G1, .82)), sq([[1.24, .16], [1.24, .4], [1.21, .43]], tone(G1, .93)), sq([[1.12, .43], [1.07, 2.4], [1.04, 2.44]], G1)], [sign('churchill', 1.8, .3, 1.95, 1.0855, -b1)], 2.44, 2.09, [0, 0], 125);
  // Lloyd George strides out on a block of Welsh slate
  const SL = 0x565b63; stand(lloydGeorge(k, q, 0x4c4336), [sq([[.95, 0], [.95, .1], [.93, .12]], 0x8d8a83), sq([[.74, .12], [.74, 1.66], [.72, 1.68]], SL)], [sign('lg', 1.2, .18, 1.2, .744)], 1.68, 1.4, [-15.8, -1.4], 185);
  // Fawcett, on granite with a band of portraits of those who won the vote
  const f = fawcett(k, q, 0x5d4d3a), fb = (n, m, dz) => { const g = new k.THREE.PlaneGeometry(1, 1, n, m), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [x, y, z] = banner(p.getX(i) + .5, p.getY(i) + .5); p.setXYZ(i, x, y, z + dz); } g.computeVertexNormals(); return g; };
  const back = k.paint(fb(far ? 6 : 24, far ? 2 : 8, -.012), 0x5d4d3a); { const p = back.attributes.position, n = back.attributes.normal; for (let i = 0; i < p.count; i += 3) { const a = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)]; p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, ...a); } for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } f.push(idx(k, back), idx(k, k.tube(Array.from({ length: 9 }, (_, i) => { const p = banner(i / 8, 1); return [p[0], p[1], p[2] - .006]; }), .0095, 0x5d4d3a, far ? 8 : 24, 6)));
  const fy = .95, fs = 1.5; TX.push(put(put(uvTo(k.paint(fb(24, 8, 0), 0xffffff), 'banner'), { at: [0, fy, 0], scale: fs }), { at: [-53.4, 0, 19.2], rot: [0, PI - 95 * PI / 180, 0] }));
  const fr = []; for (let i = 0; i < 4; i++) fr.push(put(sign('faces', 1.3, .15, .74, .703), { rot: [0, i * PI / 2, 0] }));
  stand(f, [sq([[.86, 0], [.86, .09], [.84, .11]], 0x8f8c86), sq([[.7, .11], [.7, .93], [.68, .95]], 0x85827c)], [sign('fawcett', .95, .16, .4, .703), ...fr], fy, fs, [-53.4, 19.2], 95);
  // Gandhi and Mandela stand low, near the people
  stand(gandhi(k, q, 0x4e4334), [sq([[.98, 0], [.98, .08], [.96, .1]], 0x8f8c86), sq([[.74, .1], [.74, .68], [.72, .7]], 0x9c9890)], [sign('gandhi', 1.15, .24, .4, .744)], .7, 1.56, [-59.9, 30.7], 95);
  stand(mandela(k, q, 0x55483a), [sq([[1.12, 0], [1.12, .1], [1.1, .12]], 0x928f88), sq([[.82, .12], [.82, .58], [.8, .6]], 0xa39f96)], [sign('mandela', 1.3, .27, .36, .824)], .6, 1.53, [-56.4, 46.6], 95);

  const t = k.decal(k.merge(TX.map(g => g.index ? g.toNonIndexed() : g)), 1024, 1024, sheet, { clear: 1, key: 'parliament-square-letters', rough: .7 });
  return { parts: {}, extra: [{ geo: k.merge(BR), mat: finish(k, 'bronze') }, { geo: k.merge(GR), mat: finish(k, 'granite') }, t] };
}
