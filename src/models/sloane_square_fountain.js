// The Venus Fountain in Sloane Square: a kneeling bronze Venus on a big bronze vase, three stone steps and an eight-sided pool lined with blue tiles.
// Modelled about its own axis with the front to +z, then turned to look along the square.
const R0 = 3.05, KERB = .42, TURN = 1.74, DEEP = .4;             // pool: middle to the flat of the inner wall, width of the kerb, way it looks, water level
const oct = (r, t = 0) => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * Math.PI * 2 + t, q = r / Math.cos(Math.PI / 8); return [Math.round(Math.sin(a) * q * 1000) / 1000, Math.round(Math.cos(a) * q * 1000) / 1000]; });
export const meta = {
  id: 'sloane_square_fountain', name: 'Venus Fountain, Sloane Square',
  about: 'Made by Gilbert Ledward and set up in 1953. Charles II and Nell Gwynn sit by the Thames in the relief on the vase.',
  kind: 'landmark', at: [51.49252, -0.157665], replaces: [],
  solid: [oct(R0 + KERB + .05, TURN)],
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

function face(x, y, z, r = 1, yaw = 0) { const c = Math.cos(yaw), s = Math.sin(yaw), at = (a, b, d) => [x + (a * c + d * s) * r, y + b * r, z + (d * c - a * s) * r], S = v => v * r; return [ell(at(0, 0, 0), [S(.09), S(.125), S(.11)], [0, yaw, 0], S(.03)), ell(at(0, -.075, .045), [S(.055), S(.05), S(.055)], [0, yaw, 0], S(.03)), cap(at(0, .025, .1), at(0, -.022, .118), S(.013), S(.02), S(.018)), ...[-1, 1].map(q => cut(ell(at(q * .04, .004, .112), [S(.021), S(.014), S(.016)], [0, yaw, 0]))), cap(at(-.045, .032, .092), at(.045, .032, .092), S(.018), S(.018), S(.02)), cap(at(-.022, -.062, .1), at(.022, -.062, .1), S(.013), S(.013), S(.012)), cap(at(0, -.05, -.015), at(0, -.2, -.03), S(.052), S(.058), S(.03))]; }

// ---------- running water: one surface material, one spray material, both driven by the clock
const clock = { value: 0 }; let waters;
function waterMats(k) {
  if (waters) return waters; const T = k.THREE, NZ = `float wh(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); } float wn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(wh(i), wh(i + vec2(1., 0.)), f.x), mix(wh(i + vec2(0., 1.)), wh(i + vec2(1., 1.)), f.x), f.y); }`;
  const pool = new T.MeshStandardMaterial({ color: 0x3f8fa6, roughness: .06, metalness: 0, transparent: true, opacity: .42, depthWrite: false }); pool.name = 'pool'; pool.userData.noShadow = true;
  pool.onBeforeCompile = s => { s.uniforms.wT = clock; s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 loc; varying vec2 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = loc;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vL; uniform float wT, uNight; ${NZ}
      float rip(vec2 p, float r0, float k) { float r = max(length(p) - r0, 0.); return sin(r * k - wT * 7.) * exp(-r * 1.9); }
      vec2 fall(int i) { float a = (float(i) + .5) * .7854; return vec2(sin(a), cos(a)) * 1.95; }
      float hgt(vec2 p) { float h = (wn(p * 3.1 + wT * vec2(.5, .35)) + wn(p * 6. - wT * vec2(.45, .6)) * .5) * .02; for (int i = 0; i < 8; i++) h += rip(p - fall(i), .05, 24.) * .0045; return h; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat rr = length(vL), foam = 0.; for (int i = 0; i < 8; i++) foam = max(foam, smoothstep(.34, .04, length(vL - fall(i))) * .8); { float f1 = wn(vL * 11. + vec2(wT * .8, -wT * .5)) * .6 + wn(vL * 26. - wT * 1.4) * .4; foam = smoothstep(.92 - foam * .78, 1.25 - foam * .5, f1); } diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.82, .9, .92), foam); diffuseColor.a = mix(diffuseColor.a, .92, foam);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ float e = .03, h0 = hgt(vL); vec2 d = vec2(hgt(vL + vec2(e, 0.)) - h0, hgt(vL + vec2(0., e)) - h0) / e; float far = 1. / (1. + length(vViewPosition) * .02); normal = normalize(normal - (viewMatrix * vec4(d.x, 0., d.y, 0.)).xyz * 1.5 * far); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.02, .16, .22) * uNight * (exp(-max(2.9 - rr, 0.) * 1.2) * .9 + .2) * (.7 + foam);`); };
  pool.customProgramCacheKey = () => 'vf-pool';
  const spray = new T.MeshStandardMaterial({ color: 0xf4f8fa, roughness: .5, transparent: true, depthWrite: false, side: T.DoubleSide }); spray.name = 'spray'; spray.userData.noShadow = true;
  spray.onBeforeCompile = s => { s.uniforms.wT = clock; s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 flow; varying vec4 vF; varying vec2 vS; uniform float wT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = flow; vS = uv; { float a = flow.w; transformed.x += (sin(wT * 1.7 + a) + sin(wT * 4.1 + a * 3.)) * .035 * max(flow.z, 0.); transformed.z += cos(wT * 1.3 + a * 2.) * .05 * max(flow.z, 0.); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vF; varying vec2 vS; uniform float wT, uNight; ${NZ}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nvec3 nS = normal; normal = normalize(mix(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz), .65));')
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ float v = vS.y * 9. - wT * 9. * (vF.z < 0. ? -vF.z : 1.); float n = wn(vec2(vS.x * 1.6 + vF.w, v * .55)) * .5 + wn(vec2(vS.x * 4.5 + vF.w * 2., v * 1.7)) * .32 + wn(vec2(vS.x * 11., v * 4.2)) * .18; float a = smoothstep(vF.y * .62, vF.y * .62 + .3, n); vec3 q = normalize(vNormal); float rim = abs(dot(q, normalize(vViewPosition))); diffuseColor.a = clamp(vF.x * a * smoothstep(.04, .62, rim), 0., 1.); diffuseColor.rgb *= .86 + n * .3; if (diffuseColor.a < .012) discard; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.05) * (1. - uNight) + vec3(.16, .42, .62) * uNight * .8;`); };
  spray.customProgramCacheKey = () => 'vf-spray'; return waters = { pool, spray };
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

// ---------- the figure, front to +z, metres at life size, kneeling on y = 0
function venus() {
  const L = [];
  // hips resting on the heels, a slight turn in the waist, chest and shoulders
  L.push(ell([0, .37, -.09], [.178, .15, .165], [.15, 0, 0], .07), ...both(ell([.085, .33, -.17], [.1, .115, .1], [0, 0, 0], .05)), ell([.005, .55, -.045], [.122, .15, .1], [-.05, 0, -.04], .08), ell([.0, .755, -.02], [.142, .165, .108], [-.1, .05, .02], .07));
  L.push(cap([-.155, .905, -.02], [.155, .9, -.02], .056, .056, .06), ...both(ell([.066, .775, .075], [.056, .058, .058], [.15, 0, 0], .028)), ell([0, .46, .035], [.115, .1, .07], [0, 0, 0], .07));
  // folded legs
  for (const s of [-1, 1]) { const k = s < 0 ? .045 : 0; L.push(...chain([[s * .085, .35, -.05], [s * .125, .27 + k * .3, .17], [s * .125, .135 + k, .4 + k]], [.112, .1, .066], 8, .04), ell([s * .125, .115 + k, .43 + k], [.058, .062, .06], [0, 0, 0], .03), ...chain([[s * .125, .075 + k * .5, .4 + k], [s * .13, .08, .18], [s * .115, .055, -.1], [s * .1, .05, -.2]], [.05, .064, .043, .034], 9, .025), ...fine([...chain([[s * .1, .055, -.19], [s * .095, .05, -.27], [s * .09, .03, -.36]], [.036, .034, .02], 5, .02), ell([s * .1, .075, -.2], [.032, .036, .034], [0, 0, 0], .015)])); }
  // right arm lifts the shell and tips it, left hand steadies the jar
  L.push(...chain([[-.185, .9, -.02], [-.315, .73, .06], [-.225, .72, .31]], [.052, .043, .027], 9, .03), ...fine([ell([-.205, .715, .345], [.034, .026, .046], [.1, .5, 0], .015), ...[0, 1, 2, 3].map(i => cap([-.2 + i * .012, .7 - i * .004, .37 + i * .006], [-.165 + i * .01, .672, .405 + i * .012], .011, .009, .006)), cap([-.19, .735, .35], [-.155, .745, .385], .012, .01, .006)]));
  L.push(...chain([[.185, .895, -.02], [.345, .69, .0], [.35, .525, .2]], [.052, .043, .027], 9, .03), ...fine([cap([.349, .56, .165], [.35, .515, .215], .028, .026, .01), ell([.35, .492, .235], [.04, .026, .05], [.35, 0, 0], .015), ...[0, 1, 2, 3].map(i => cap([.322 + i * .019, .485, .265], [.318 + i * .021, .455, .335], .012, .01, .006)), cap([.315, .49, .235], [.275, .45, .265], .012, .01, .006)]));
  // jar standing by the left knee
  L.push(...fine([ell([.35, .2, .27], [.115, .15, .115], [0, 0, 0], .02), cap([.35, .33, .27], [.35, .43, .27], .052, .044, .03), ell([.35, .455, .27], [.075, .02, .075], [0, 0, 0], .012), ell([.35, .03, .27], [.075, .03, .075], [0, 0, 0], .02), cut(ell([.35, .475, .27], [.05, .03, .05]))]));
  // conch, mouth down and forward
  L.push(...fine([...chain([[-.25, .775, .33], [-.185, .725, .42], [-.125, .665, .52]], [.008, .046, .046], 8, .015), ...[0, 1, 2, 3].map(i => ell([-.232 + i * .02, .762 - i * .014, .352 + i * .028], [.026 + i * .015, .013, .026 + i * .015], [1.05, .5, .3], .004)), ell([-.105, .64, .545], [.082, .024, .062], [.7, -.3, .2], .012), cut(ell([-.095, .632, .56], [.05, .034, .04], [.7, -.3, .2]))]));
  // bowed head turned to the shell, hair drawn back to a knot
  const hx = -.02, hy = 1.09, hz = .035, yaw = -.38;
  L.push(cap([0, .93, -.015], [hx * .7, 1.05, .01], .05, .046, .03), ...head(face(hx, hy, hz, .93, yaw)), ...head([ell([hx + .014, hy + .045, hz - .022], [.098, .095, .112], [.25, yaw, 0], .012), ell([hx + .055, hy + .035, hz - .135], [.058, .06, .055], [0, 0, 0], .014), ell([hx + .066, hy + .035, hz - .165], [.032, .034, .024], [0, 0, 0], .006)]));
  for (let i = 0; i < 9; i++) { const t = (i - 4) / 4; L.push(...head(chain([[hx - .035 + t * .068, hy + .098 - Math.abs(t) * .05, hz + .07 - Math.abs(t) * .035], [hx + .012 + t * .085, hy + .125 - Math.abs(t) * .065, hz - .03], [hx + .05 + t * .04, hy + .06 - Math.abs(t) * .03, hz - .115]], [.012, .02, .012], 5, .005))); }
  return L;
}

// ---------- the relief: soft shapes on the unrolled vase. x runs round it in metres (to the viewer's right), y up
const S2 = (x0, y0, x1, y1, r0, r1 = r0, h = .05) => ({ x0, y0, x1, y1, r0, r1, h }), line = (p, r, h) => p.slice(1).map((q, i) => S2(...p[i], ...q, Array.isArray(r) ? r[i] : r, Array.isArray(r) ? r[i + 1] : r, h));
const tree = (x, h, s = 1) => [...line([[x, .02], [x + .03 * s, .24], [x - .02 * s, .46], [x + .05 * s, h]], [.035, .028, .022, .012], .04), ...line([[x - .01, .42], [x + .14 * s, .56], [x + .24 * s, .6]], [.018, .012, .008], .032), ...[[.05, h], [-.1, h - .06], [.17, h - .02], [.27, .62], [-.02, h + .05], [.12, h + .06], [-.14, h - .16]].map(([a, b], i) => S2(x + a * s, b, x + a * s + .03, b + .02, .055 + (i % 3) * .012, .05, .036)), ...[[.2, .57], [.1, .6], [-.08, .56]].map(([a, b]) => S2(x + a * s, b, x + a * s, b, .02, .02, .058))];
function scene() {
  const L = [];
  // Charles, seated, one arm up to the fruit
  let x = -.55; L.push(S2(x, .3, x + .02, .44, .075, .085, .07), S2(x + .03, .585, x + .035, .6, .046, .043, .072), ...line([[x - .02, .6], [x - .035, .54], [x - .03, .48]], .034, .05), ...line([[x + .0, .26], [x + .17, .24], [x + .19, .07], [x + .25, .05]], [.06, .046, .03, .022], .07), ...line([[x - .02, .25], [x + .11, .2], [x + .1, .06], [x + .16, .04]], [.05, .042, .028, .02], .055), ...line([[x - .05, .47], [x - .17, .56], [x - .2, .68]], [.034, .025, .018], .062), ...line([[x + .08, .47], [x + .17, .39], [x + .26, .4]], [.034, .024, .017], .066), S2(x - .12, .16, x + .02, .16, .05, .05, .035)); L.push(...tree(x - .36, .7, 1));
  // Nell, leaning towards him, with her fan
  x = -.1; L.push(S2(x + .03, .29, x, .43, .072, .07, .07), S2(x - .025, .585, x - .025, .585, .042, .042, .072), ...line([[x + .0, .61], [x + .035, .55], [x + .05, .47]], [.034, .03, .02], .055), ...line([[x + .02, .25], [x - .12, .23], [x - .15, .07]], [.066, .06, .05], .066), ...line([[x + .04, .24], [x - .06, .16], [x - .06, .05], [x + .1, .04]], [.07, .07, .06, .05], .05), ...line([[x + .06, .46], [x + .16, .4], [x + .15, .52]], [.028, .022, .016], .062), ...[-2, -1, 0, 1, 2].map(i => S2(x + .15, .54, x + .15 + Math.sin(i * .38) * .1, .54 + Math.cos(i * .38) * .1, .012, .017, .05)), S2(x + .02, .15, x + .16, .15, .05, .05, .03));
  // Cupid with two arrows
  x = .42; L.push(S2(x, .28, x, .38, .05, .052, .06), S2(x - .005, .485, x - .005, .485, .043, .043, .064), ...line([[x, .25], [x - .09, .18], [x - .07, .06]], [.042, .034, .02], .06), ...line([[x + .02, .25], [x + .08, .16], [x + .05, .05]], [.042, .034, .02], .05), ...line([[x - .04, .39], [x - .13, .34], [x - .18, .4]], [.024, .018, .014], .058), ...line([[x + .05, .4], [x + .15, .5], [x + .13, .4]], [.035, .03, .015], .04), ...line([[x + .06, .38], [x + .19, .43], [x + .19, .33]], [.03, .024, .012], .035), ...line([[x - .22, .3], [x - .15, .54]], .009, .05), ...line([[x - .18, .29], [x - .11, .53]], .009, .05));
  // hound after a deer
  const beast = (x, y, s, deer) => { const q = (a, b) => [x + a * s, y + b * s]; L.push(...line([q(-.15, .02), q(0, 0), q(.14, .03)], [.055 * s, .05 * s, .06 * s], .055), ...line([q(.15, .05), q(.22, deer ? .19 : .1), q(deer ? .3 : .33, deer ? .2 : .1)], [.04 * s, .03 * s, .016 * s], .055), ...line([q(.13, -.01), q(.24, -.08), q(.33, -.06)], [.026 * s, .014 * s, .008], .045), ...line([q(.1, -.02), q(.18, -.12), q(.25, -.14)], [.022 * s, .012 * s, .008], .035), ...line([q(-.16, .0), q(-.25, -.09), q(-.36, -.11)], [.032 * s, .015 * s, .008], .045), ...line([q(-.13, -.01), q(-.19, -.12), q(-.3, -.15)], [.026 * s, .013 * s, .008], .035), ...line([q(-.2, .05), q(deer ? -.24 : -.36, deer ? .08 : .12)], [.014, .007], .04)); if (deer) L.push(...line([q(.22, .22), q(.18, .33), q(.24, .4)], [.01, .009, .006], .045), ...line([q(.24, .22), q(.27, .33), q(.34, .37)], [.01, .009, .006], .04), ...line([q(.18, .32), q(.11, .37)], .007, .035)); };
  beast(1.62, .36, .92, true); beast(2.42, .3, .75, false); L.push(...tree(1.12, .68, 1), ...tree(2.02, .7, -1), ...tree(2.95, .67, 1));
  // the river, and a swan on it
  for (let j = 0; j < 4; j++) { const p = []; for (let i = 0; i <= 30; i++) p.push([-2.75 + i * .058, .06 + j * .062 + Math.sin(i * 1.05 + j * 1.7) * .014]); L.push(...line(p, .011, .024)); }
  x = -1.85; L.push(S2(x - .12, .3, x + .09, .29, .06, .075, .06), ...line([[x + .12, .31], [x + .2, .4], [x + .15, .5], [x + .21, .55], [x + .27, .52]], [.035, .026, .02, .022, .009], .058), ...line([[x - .15, .33], [x - .02, .4], [x + .06, .34]], [.02, .035, .03], .07), ...line([[x - .2, .3], [x - .27, .36]], [.03, .008], .045)); for (const [a, b] of [[-2.55, .5], [-2.45, .56], [-2.62, .6], [-1.28, .5], [-1.36, .58]]) L.push(...line([[a, .28], [a + .02, b]], [.009, .006], .03), S2(a + .02, b, a + .025, b + .06, .014, .01, .04));
  return L;
}

export function build(k, detail) {
  const { THREE: T, put, shade, hash, U } = k, far = detail === 1, SEG = far ? 24 : 56, STONE = 0xc4bfb2, M = waterMats(k), plain = [], bronze = [], spray = [];
  const GREEN = new T.Color(0x5f7f6c), base = new T.Color();
  const cast = (c, open, up, x, y, z) => { const n = hash(Math.round(x * 14), Math.round(z * 14 + y * 3)) * .08; c.set(0x4b3b29).lerp(GREEN, Math.max(0, Math.min(.75, Math.max(0, up) * .3 + (1 - open) * .3 + n))); c.multiplyScalar(.5 + open * .62); };

  // ---------- the vase: foot, swelling belly with the relief, lettered lip
  const Y0 = .87, prof = [[.6, 0], [.62, .03], [.62, .1], [.54, .14], [.42, .19], [.36, .27], [.35, .33], [.41, .38], [.41, .42], [.37, .45], [.44, .5], [.66, .57], [.86, .68], [.955, .8]];
  const belly = [[.955, .8], [.99, .9], [1.0, 1.05], [1.0, 1.2], [1.005, 1.35], [1.02, 1.48], [1.05, 1.56]], lip = [[1.05, 1.56], [1.09, 1.585], [1.09, 1.61], [1.065, 1.63], [1.065, 1.775], [1.1, 1.79], [1.16, 1.815], [1.18, 1.85], [1.16, 1.885], [1.08, 1.89], [1.04, 1.86], [1.02, 1.78], [.3, 1.76]];
  const tone = g => shade(g, (x, y, z, c) => { const a = Math.atan2(x, z), run = hash(Math.round(a * 23), 5) * .5 + hash(Math.round(a * 61), 6) * .5, wet = Math.max(0, Math.min(1, (y - Y0) / 1.8)); c.copy(base.set(0x4b3b29)).lerp(GREEN, .1 + run * .42 * (1.1 - wet * .5)); c.multiplyScalar(.82 + run * .25); });
  const spin = (p, n) => turned(k, p.map(([r, y]) => [r, y + Y0]), 0xffffff, n); bronze.push(tone(spin(prof, SEG)), tone(spin(lip, SEG)));
  if (far) bronze.push(tone(spin(belly, SEG))); else {
    const L = scene(), C = 2 * Math.PI, nu = 300, nv = 34, y0 = .8, y1 = 1.56, rAt = y => { let i = 1; while (i < belly.length - 1 && belly[i][1] < y) i++; const [a, b] = belly[i - 1], [c, d] = belly[i]; return a + (c - a) * (y - b) / (d - b); };
    const near = Array.from({ length: 48 }, () => []); for (const s of L) { const r = Math.max(s.r0, s.r1) + .02, a = Math.min(s.x0, s.x1) - r, b = Math.max(s.x0, s.x1) + r; for (let i = Math.floor((a / C + 1.5) * 48); i <= Math.floor((b / C + 1.5) * 48); i++) near[((i % 48) + 48) % 48].push(s); }
    const lift = (u, y) => { let h = 0; const cell = near[Math.min(47, Math.max(0, Math.floor((u / C + 1.5) * 48) % 48))]; for (const s of cell) { const dx = s.x1 - s.x0, dy = s.y1 - s.y0; let X = u - s.x0; if (X > C / 2) X -= C; if (X < -C / 2) X += C; const Y = y - s.y0, t = Math.max(0, Math.min(1, (X * dx + Y * dy) / (dx * dx + dy * dy || 1e-9))), r = s.r0 + (s.r1 - s.r0) * t, d = Math.hypot(X - dx * t, Y - dy * t) / r; if (d < 1) h = Math.max(h, s.h * Math.sqrt(1 - d * d) * (.55 + .45 * Math.min(1, r / .05))); } return h; };
    const rows = [], tint = []; for (let j = 0; j <= nv; j++) { const y = y0 + (y1 - y0) * j / nv, row = []; for (let i = 0; i <= nu; i++) { const a = -Math.PI + C * i / nu, h = lift(a, y - y0 + .01) * Math.min(1, j / 2, (nv - j) / 2), r = rAt(y) + h; row.push([Math.sin(a) * r, y + Y0, Math.cos(a) * r]); tint.push(h); } rows.push(row); }
    const g = k.skin(rows, 0xffffff), P = g.attributes.position, col = g.attributes.color, c = new T.Color(); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), h = Math.hypot(x, z) - rAt(y - Y0), v = Math.max(0, Math.min(1, h / .055)); c.set(0x3a3a2c).lerp(base.set(0x6b563a), v); c.multiplyScalar(.75 + v * .45 + hash(Math.round(x * 20), Math.round(z * 20 + y * 7)) * .08); c.toArray(col.array, i * 3); } const ng = g.index ? g.toNonIndexed() : g; bronze.push(ng);
  }
  // ---------- Venus, on a low mound of bronze in the middle of the vase
  const HI = Y0 + 1.86, SC = 1.16; bronze.push(tone(spin([[.02 + .55, 1.72], [.55, 1.8], [.47, 1.85], [.3, 1.865], [.01, 1.865]], far ? 10 : 28)));
  bronze.push(put(figure(k, venus(), far ? .05 : .027, far ? .034 : .0125, cast, -9, far ? .034 : .0092), { at: [0, HI - .015, .0], rot: [0, .12, 0], scale: SC }));
  const P3 = p => { const c = Math.cos(.12), s = Math.sin(.12); return [(p[0] * c + p[2] * s) * SC, HI - .015 + p[1] * SC, (-p[0] * s + p[2] * c) * SC]; };

  // ---------- stone: three steps, the kerb of the pool in long blocks
  const plan = oct(1), grow = (r, p) => moulding(k, oct(r), p, STONE), grime = g => shade(g, (x, y, z, c) => { const n = hash(Math.round(x * 6), Math.round(z * 6)) * .1; c.multiplyScalar((y < DEEP + .05 && Math.hypot(x, z) < 3 ? .62 : y < .12 ? .78 : .95) + n); });
  for (const [r, a, b] of [[1.42, -.05, .55], [1.14, .55, .71], [.86, .71, .87]]) plain.push(grime(turned(k, [[r, a], [r, b - .05], [r + .025, b - .035], [r + .025, b - .008], [r, b], [r - .32, b], ...(r < 1 ? [[.01, b]] : [])], STONE, far ? 12 : 40)));
  plain.push(grime(grow(R0 + KERB, far ? [[.05, -.1], [.05, .12], [0, .12], [0, .5], [-KERB, .52]] : [[.05, -.1], [.05, .1], [.02, .13], [0, .13], [0, .36], [.02, .38], [.045, .4], [.045, .49], [.02, .52], [-KERB - .02, .53], [-KERB - .03, .51], [-KERB - .03, .45], [-KERB, .44]])));
  if (!far) for (let i = 0; i < 8; i++) { const [a, b] = [oct(R0 + KERB)[i], oct(R0 + KERB)[(i + 1) % 8]], [c, d] = [oct(R0)[i], oct(R0)[(i + 1) % 8]]; for (const t of [.003, .33, .67]) { const p = [0, 1].map(j => a[j] + (b[j] - a[j]) * t), q = [0, 1].map(j => c[j] + (d[j] - c[j]) * t), an = Math.atan2(p[0] - q[0], p[1] - q[1]), l = Math.hypot(p[0] - q[0], p[1] - q[1]); plain.push(k.box(.007, .012, l, 0x5f5a50, (p[0] + q[0]) / 2, .5195, (p[1] + q[1]) / 2, 0, an, 0), k.box(.007, .36, .012, 0x5f5a50, p[0], .3, p[1], 0, an, 0)); } }
  // ---------- blue tiles
  const tiles = []; { const P = [], UV = [], Q = (a, b, c, d, u) => { for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...[a, b, c, d][i]); UV.push(...u[i]); } }, o = oct(R0 + .005); for (let i = 0; i < 8; i++) { const [a, b] = [o[i], o[(i + 1) % 8]], w = Math.hypot(b[0] - a[0], b[1] - a[1]); Q([b[0], .02, b[1]], [a[0], .02, a[1]], [a[0], .46, a[1]], [b[0], .46, b[1]], [[0, 0], [w, 0], [w, .44], [0, .44]]); const c = [0, .03, 0]; for (const p of [c, [a[0], .03, a[1]], [b[0], .03, b[1]]]) { P.push(...p); UV.push(p[0], p[2]); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.computeVertexNormals(); const d = k.decal(g, 512, 512, (c, w) => { const n = 6, s = w / n; c.fillStyle = '#8fa9ae'; c.fillRect(0, 0, w, w); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const h = hash(i, j + 3), v = hash(i + 9, j); c.fillStyle = `hsl(${196 + h * 14}, ${52 + v * 16}%, ${30 + h * 14}%)`; c.fillRect(i * s + 2.5, j * s + 2.5, s - 5, s - 5); } }, { key: 'vf-tiles', rough: .3 }); d.mat.map.wrapS = d.mat.map.wrapT = T.RepeatWrapping; d.mat.polygonOffset = false; tiles.push(d); }

  // ---------- water: the pool, the thread from the shell, the film over the lip, eight small jets
  const extra = [...tiles]; { const o = oct(R0), P = [], N = [], L = []; for (let i = 0; i < 8; i++) { const [a, b] = [o[i], o[(i + 1) % 8]]; for (const p of [[0, 0], a, b]) { P.push(p[0], DEEP, p[1]); N.push(0, 1, 0); L.push(p[0], p[1]); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(L, 2)); g.setAttribute('loc', new T.Float32BufferAttribute(L, 2)); extra.push({ geo: g, mat: M.pool }); }
  const a = P3([-.09, .63, .56]), n = far ? 4 : 10; spray.push(stream(k, Array.from({ length: n + 1 }, (_, i) => { const t = i / n * .4; return { at: [a[0] + .02 * t, a[1] - 4.9 * t * t - .1 * t, a[2] + .55 * t], r: .014 + t * .02, t, o: .9, b: .1 + t * .9, sway: 0 }; }), far ? 4 : 7, 3));
  for (let i = 0; i < 8; i++) { const w = (i + .5) / 8 * Math.PI * 2, s = Math.sin(w), c = Math.cos(w); spray.push(...jet(k, [s * 2.86, DEEP + .04, c * 2.86], [s * 1.95, DEEP, c * 1.95], .62, .014, i * 1.9, far ? 5 : 12).slice(0, far ? 1 : 2)); bronze.push(put(k.cyl(.014, .02, .1, 0x6a5a40, 6), { at: [s * 2.87, DEEP + .0, c * 2.87], rot: [-.4 * c, 0, .4 * s] })); }
  extra.push({ geo: k.merge(spray.map(g => g)), mat: M.spray });
  // ---------- lettering round the lip
  if (!far) { const m = 64, P = [], N = [], V = [], r = 1.069; for (let i = 0; i < m; i++) { const f = j => [j / m * Math.PI * 2 - Math.PI, j / m]; for (const [j, y] of [[i, 0], [i + 1, 0], [i + 1, 1], [i, 0], [i + 1, 1], [i, 1]]) { const [w, u] = f(j); P.push(Math.sin(w) * r, Y0 + 1.635 + y * .135, Math.cos(w) * r); N.push(Math.sin(w), 0, Math.cos(w)); V.push(u, y); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); extra.push(k.decal(g, 4096, 82, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = `600 ${h * .8}px Georgia, serif`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.letterSpacing = '13px'; for (const [dy, f] of [[2.5, '#1d1a12'], [0, '#8c7650']]) { c.fillStyle = f; c.fillText('SWEETE THEMMES RUNNE SOFTLY TILL I END MY SONG  \u2022', w / 2, h * .54 + dy, w * .97); } }, { clear: 1, key: 'vf-verse', rough: .5 })); }

  const metal = k.merge(bronze.map(g => { for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(n)) g.deleteAttribute(n); return g.index ? g.toNonIndexed() : g; }));
  const all = [metal, k.merge(plain)]; for (const g of all) g.rotateY(TURN); for (const e of extra) e.geo.rotateY(TURN);
  const skinMat = metalMat(k); extra.push({ geo: metal, mat: skinMat });
  const lamps = far ? [] : Array.from({ length: 8 }, (_, i) => { const w = i / 8 * Math.PI * 2 + TURN; return k.cyl(.07, .07, .03, 0x9fd0dc, 8, Math.sin(w) * 2.3, .06, Math.cos(w) * 2.3); });
  return { parts: { plain: all[1], glow: lamps }, extra, animate(J, t) { clock.value = t; } };
}
let bronzeMat; /** Bronze that takes a little light from the pool lamps after dark. */
function metalMat(k) {
  if (bronzeMat) return bronzeMat; const base = k.materials().metal, m = bronzeMat = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .46, metalness: .55 });
  m.onBeforeCompile = s => { base.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.78, .84, .8) * uNight * (.27 * smoothstep(-.7, .5, -normalize(kN).y + .25) + .06);'); }; m.customProgramCacheKey = () => 'vf-bronze'; m.name = 'vf-bronze'; return m;
}
