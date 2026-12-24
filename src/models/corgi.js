// Pembroke corgi out for a trot. The body and head are smooth blended solids (little distance fields turned into a mesh here),
// and one fur material draws the hair and the white markings per pixel, so the edges of the blaze and bib stay furry up close.
export const meta = {
  id: 'corgi', name: 'Pembroke corgi',
  about: 'Queen Elizabeth II owned more than 30 corgis, most of them descended from Susan, an 18th birthday present in 1944.',
  kind: 'animal',
  demo: { speed: 1.4 },
};

const RED = 0xab7347, SAND = 0xb88a5c, DEEP = 0x8d5c37, CREAM = 0xd2b28a, BLACK = 0x17120f, PINK = 0xdcab9a;
let FUR = null;

const tone = (a, b, t) => { t = Math.min(1, Math.max(0, t)); let c = 0; for (const s of [16, 8, 0]) c |= Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t) << s; return c; };

// ---------- distance field helpers
const mix = (a, b, t) => a + (b - a) * t, sat = v => Math.min(1, Math.max(0, v)), step = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const ell = (cx, cy, cz, rx, ry, rz) => (x, y, z) => { x -= cx; y -= cy; z -= cz; const a = Math.hypot(x / rx, y / ry, z / rz), b = Math.hypot(x / rx / rx, y / ry / ry, z / rz / rz); return b < 1e-6 ? -Math.min(rx, ry, rz) : a * (a - 1) / b; };
const cone = (a, b, ra, rb) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return (x, y, z) => { const t = sat(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / L); return Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - mix(ra, rb, t); }; };
const both = f => (x, y, z) => f(Math.abs(x), y, z);
const blend = (k, ...fs) => (x, y, z) => { let d = fs[0](x, y, z); for (let i = 1; i < fs.length; i++) { const e = fs[i](x, y, z), h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } return d; };
const grad = (F, p, e = .002) => { const [x, y, z] = p, g = [F(x + e, y, z) - F(x - e, y, z), F(x, y + e, z) - F(x, y - e, z), F(x, y, z + e) - F(x, y, z - e)], l = Math.hypot(...g) || 1; return g.map(v => v / l); };
const onto = (F, p, lift = 0, n = 4) => { for (let i = 0; i < n; i++) { const d = F(...p) - lift, g = grad(F, p); p = p.map((v, j) => v - g[j] * d); } return p; };

/** Surface nets: the zero surface of F inside a box, as triangles [p, p, p] with outward winding. */
function net(F, lo, hi, cell) {
  lo = lo.map((l, i) => l - cell[i] * 1.5); hi = hi.map((h, i) => h + cell[i] * 1.5); // room for the outermost faces
  const n = lo.map((l, i) => Math.ceil((hi[i] - l) / cell[i]) + 1), at = (i, j, k) => i + n[0] * (j + n[1] * k), val = new Float32Array(n[0] * n[1] * n[2]), vert = new Map(), T = [], pos = (i, j, k) => [lo[0] + i * cell[0], lo[1] + j * cell[1], lo[2] + k * cell[2]];
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) val[at(i, j, k)] = F(...pos(i, j, k));
  const point = (i, j, k) => {
    const id = at(i, j, k); let v = vert.get(id); if (v) return v; const c = [0, 0, 0]; let m = 0;
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) { const q = [i + (a & 1), j + (a >> 1 & 1), k + (a >> 2)], c2 = a | b, r = [i + (c2 & 1), j + (c2 >> 1 & 1), k + (c2 >> 2)], u = val[at(...q)], w = val[at(...r)]; if (u < 0 !== w < 0) { const t = u / (u - w), P = pos(...q), Q = pos(...r); for (let e = 0; e < 3; e++) c[e] += mix(P[e], Q[e], t); m++; } }
    v = onto(F, c.map(q => q / m), 0, 2); vert.set(id, v); return v;
  };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const s = val[at(i, j, k)] < 0;
    for (let a = 0; a < 3; a++) {
      const d = [0, 0, 0]; d[a] = 1; if (s === val[at(i + d[0], j + d[1], k + d[2])] < 0) continue;
      const u = (a + 1) % 3, w = (a + 2) % 3, o = (p, q) => { const c = [i, j, k]; c[u] -= p; c[w] -= q; return point(...c); }, A = o(1, 1), B = o(0, 1), C = o(0, 0), D = o(1, 0);
      if (s) T.push([A, B, C], [A, C, D]); else T.push([A, C, B], [A, D, C]);
    }
  }
  return T;
}

// ---------- fur
function furMaterial(k) {
  if (FUR) return FUR; const m = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 }); m.name = 'corgi-fur';
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 fur; attribute vec2 mark; varying vec3 vF; varying vec2 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = fur; vM = mark;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vF; varying vec2 vM;
float fh(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float fn(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(fh(i), fh(i + vec3(1, 0, 0)), f.x), mix(fh(i + vec3(0, 1, 0)), fh(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(fh(i + vec3(0, 0, 1)), fh(i + vec3(1, 0, 1)), f.x), mix(fh(i + vec3(0, 1, 1)), fh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float fFade, fHair;`).replace('#include <color_fragment>', `#include <color_fragment>
{ float w1 = length(fwidth(vF)), on = step(.0001, dot(vF, vF)); fFade = clamp(1.4 - w1 * 1.1, 0., 1.) * on; float f2 = clamp(1.4 - w1 * .3, 0., 1.) * on;
  float clump = mix(.5, fn(vF * .24 + 7.), f2); fHair = mix(.5, fn(vF), fFade); float e = clump * .6 + fHair * .4 - .5;
  float w = smoothstep(-.0035, .0035, vM.x + e * .03 * on), d = smoothstep(-.03, .03, vM.y + e * .07 * on);
  diffuseColor.rgb *= mix(vec3(1.), vec3(.34, .27, .24), d * .75);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.79, .745, .665), w);
  diffuseColor.rgb *= 1. + (clump - .5) * mix(.42, .1, w) + (fHair - .5) * mix(.62, .2, w);
  float rim = 1. - abs(dot(normalize(vViewPosition), normalize(vNormal))); diffuseColor.rgb *= 1. + .38 * rim * rim * rim * on; }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (fFade > .01) normal = normalize(normal + (vec3(fHair, fn(vF + 31.), fn(vF + 57.)) - .5) * .55 * fFade);');
  };
  m.customProgramCacheKey = () => 'corgi-fur-1'; return FUR = m;
}
/** Collects triangles with fur coordinates and markings into one geometry. coat(x,y,z,n) -> [hex, white, dark]; dir = the way the hair lies. */
function pelt(k) {
  const P = [], N = [], C = [], U = [], K = [], col = new k.THREE.Color();
  const vertex = (p, n, coat, dir) => { const [hex, w = -1, d = -1] = coat(...p, n); col.set(hex); P.push(...p); N.push(...n); C.push(col.r, col.g, col.b); K.push(w, d); if (!dir) U.push(0, 0, 0); else { const l = p[0] * dir[0] + p[1] * dir[1] + p[2] * dir[2]; for (let i = 0; i < 3; i++) U.push((p[i] - dir[i] * l * .86) * 330 + 3); } };
  return {
    field(F, T, coat, dir) { const seen = new Map(); for (const t of T) for (const p of t) { let n = seen.get(p); if (!n) seen.set(p, n = grad(F, p)); vertex(p, n, coat, dir); } return seen; },
    solid(g, coat, dir) { g = [g].flat(); for (let q of g) { if (q.index) q = q.toNonIndexed(); const a = q.attributes, X = a.position.array, same = (u, v) => Math.abs(X[u * 3] - X[v * 3]) + Math.abs(X[u * 3 + 1] - X[v * 3 + 1]) + Math.abs(X[u * 3 + 2] - X[v * 3 + 2]) < 1e-6; for (let i = 0; i < a.position.count; i++) { const o = i - i % 3; if (same(o, o + 1) || same(o + 1, o + 2) || same(o, o + 2)) { coat(0, 0, 0, [0, 0, 0]); continue; } vertex([a.position.getX(i), a.position.getY(i), a.position.getZ(i)], [a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)], coat, dir); } } },
    // locks of longer hair: root p, surface normal n, lying along v; shaded with the normal of the coat beneath so they melt into it
    lock(p, n, v, len, wide, lift, coat, dir) {
      const d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; let t = v.map((q, i) => q - n[i] * d); const l = Math.hypot(...t) || 1; t = t.map(q => q / l);
      const s = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]], q = (a, b, c) => p.map((o, i) => o + t[i] * a * len + s[i] * b * wide + n[i] * c), A = q(-.25, -.7, -.004), B = q(-.25, .7, -.004), C1 = q(.4, .62, lift * .6 + .002), D = q(.4, -.62, lift * .6 + .002), E = q(1, 0, lift), nn = n.map((o, i) => o * .86 + t[i] * .3), c = coat(...p, n), same = () => c;
      for (const w of [A, C1, D, A, B, C1, D, C1, E]) vertex(w, nn, same, dir);
    },
    done() { const g = new k.THREE.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new k.THREE.Float32BufferAttribute(a, s)); f('position', P, 3); f('normal', N, 3); f('color', C, 3); f('fur', U, 3); f('mark', K, 2); return { geo: g, mat: furMaterial(k) }; },
  };
}

// ---------- the dog. World coordinates for the body; head, legs and tail about their pivots.
const HEAD = [0, .372, -.232], TAIL = [0, .268, .238], FRONT = [.058, .175, -.142], REAR = [.06, .18, .165];

export function build(k, detail) {
  const far = detail > 0, F = far ? 2 : 1, H = far ? 1.7 : 1, joints = {}, glossy = {};

  // ----- body
  const trunk = blend(.055,
    ell(0, .212, -.09, .098, .102, .15), ell(0, .215, .05, .092, .092, .17), ell(0, .222, .16, .1, .098, .098),
    ell(0, .222, -.186, .08, .1, .076), cone([0, .27, -.16], [0, .376, -.222], .088, .064),
    both(ell(.057, .185, .172, .052, .088, .072)), both(ell(.055, .195, -.135, .05, .085, .064)));
  const bodyCoat = (x, y, z, n) => {
    const ax = Math.abs(x), front = step(-.115, -.24, z), line = .142 + front * .2 + step(.0, .11, z) * -.03 + step(-.05, -.12, z) * .02;
    let w = line - y + step(-.150, -.175, z) * step(-.225, -.19, z) * .035 - ax * .06; if (n[1] < -.8) w = .05;
    const pants = step(.6, .95, n[2]) * step(.255, .2, y) * step(.02, .045, ax + (.25 - y) * .4);
    return [tone(tone(RED, SAND, step(.24, .15, y)), CREAM, pants), w, (y - .285) * .9 - ax * .25 - step(-.1, -.19, z) * .16 - step(.12, .24, z) * .03];
  };
  const b = pelt(k), lie = [0, -.5, .866], bt = net(trunk, [-.16, .08, -.32], [.16, .46, .32], [.0285 * F, .0275 * F, .041 * F]), bv = b.field(trunk, bt, bodyCoat, lie);
  if (!far) {
    let i = 0; for (const [p, n] of bv) {
      const [x, y, z] = p, h = k.hash(++i, 5), hang = (y - .318) * .86 + (z + .196) * -.51; if (hang > -.012 && hang < .062) continue; const bib = step(-.17, -.215, z) * step(.36, .30, y) * step(.1, .15, y), rump = step(.17, .22, z) * step(.27, .22, y), hem = step(-.35, -.75, n[1]) * step(.03, .05, Math.abs(x)) * .75, ruff = step(-.09, -.13, z) * step(-.2, -.15, z) * step(.2, .24, y) * .35;
      const f = Math.max(bib, rump, hem, ruff); if (h > f * .5) continue;
      b.lock(p, n, bib > .4 ? [x * 2, -1, .1] : rump > .4 ? [0, -1, .35] : hem > .3 ? [x * 4, -.5, .9] : [0, -.6, .8], .034 + k.hash(i, 6) * .022, .013, .006 + k.hash(i, 7) * .007, bodyCoat, lie);
    }
  }
  // red collar with a gold disc, hidden at the sides by the ruff
  { const c = [0, .318, -.196], ax = grad(cone([0, .27, -.16], [0, .376, -.222], .088, .064), [0, .4, -.243]), u = [1, 0, 0], v = [0, -ax[2], ax[1]], ring = Array.from({ length: far ? 9 : 19 }, (_, i, A) => { const a = i / (far ? 9 : 19) * Math.PI * 2, d = [0, 1, 2].map(j => u[j] * Math.cos(a) + v[j] * Math.sin(a)); let r = .03; for (let q = 0; q < 12; q++) r -= trunk(...c.map((o, j) => o + d[j] * r)); return [d, r]; });
    const rows = [[-.0075, .0], [-.0065, .0055], [.0065, .0055], [.0075, .0]].map(([h, o]) => ring.map(([d, r]) => c.map((q, j) => q + d[j] * (r + o) + ax[j] * h)));
    let g = k.skin(rows, 0xa3141c, { closeU: true }); const p = g.attributes.position, n = g.attributes.normal; if ((p.getX(0) - c[0]) * n.getX(0) + (p.getY(0) - c[1]) * n.getY(0) + (p.getZ(0) - c[2]) * n.getZ(0) < 0) g = k.skin(rows.reverse(), 0xa3141c, { closeU: true });
    const f = onto(trunk, [0, .29, -.29], .0055, 8); glossy.body = [g, k.cyl(.0135, .0135, .003, 0xc79a3c, far ? 6 : 11, f[0], f[1] - .012, f[2] - .004, Math.PI / 2 - .25)];
    if (!far) glossy.body[2] = k.paint(new k.THREE.TorusGeometry(.006, .0014, 3, 8), 0xc79a3c, f[0], f[1] + .004, f[2] - .002, 0, Math.PI / 2, 0);
  }
  joints.body = { at: [0, 0, 0], parts: { paint: glossy.body }, extra: [b.done()] };

  // ----- head, about the top of the neck
  const skull = blend(.034,
    ell(0, .034, -.03, .077, .053, .066), both(ell(.043, .001, -.034, .035, .037, .044)), ell(0, -.004, .004, .062, .058, .055),
    cone([0, .013, -.078], [0, .0125, -.142], .038, .0225), both(ell(.027, .06, -.076, .021, .012, .017)));
  const headCoat = (x, y, z, n) => {
    const ax = Math.abs(x), snout = step(-.104, -.128, z), blaze = mix(.0045, .0105, step(.075, .05, y)) * step(.1, .085, y) - ax * (1 - snout * .5) + snout * .021 - step(.066, .085, y) * .02 - step(-.05, -.01, z) * .06, low = -.006 - step(-.03, .015, z) * .05 - y + step(-.03, -.085, z) * .012 - step(-.03, .0, z) * .02;
    return [tone(SAND, RED, step(.0, .05, y + z * .3 + .02) * step(-.13, -.08, z) + step(-.02, .02, z)), Math.max(blaze, low), -.02 - Math.abs(ax - .036) * 1.2 + step(.05, .1, y) * .02];
  };
  const h = pelt(k), back = [0, .35, .937], hv = h.field(skull, net(skull, [-.11, -.09, -.21], [.11, .13, .08], [.0178 * H, .0172 * H, .0195 * H]), headCoat, back);
  const black = () => [BLACK], dark = () => [0x3a1413];
  if (!far) { let i = 0; for (const [p, n] of hv) { const [x, y, z] = p, f = step(.045, .06, Math.abs(x)) * step(.05, .02, y) * step(-.075, -.045, z); if (k.hash(++i, 9) > f * .95) continue; h.lock(p, n, [x * 3, -.55, .9], .032 + k.hash(i, 3) * .018, .012, .008, headCoat, back); } }
  // ears: cupped leaves, pink inside, red behind; one closed ring of points at each height
  const EAR = .112, nv = far ? 3 : 7, ring = far ? [-1, 0, 1, 9] : [-1, -.55, 0, .55, 1, 10.55, 10, 9.45], turn = s => [.05, -s * .3, -s * .27], root = s => [s * .048, .036, -.012];
  for (const s of [-1, 1]) {
    const wide = t => .043 * Math.pow(Math.max(.0005, 1 - Math.pow(t, 2.7)), .62) * (1 - .06 * step(.25, 0, t));
    const rows = Array.from({ length: nv + 1 }, (_, i) => { const t = Math.pow(i / nv, .85), w = wide(t); return ring.map(q => { const front = q > 5, u = q === 9 ? 0 : front ? q - 10 : q, c = 1 - u * u; return [u * w, t * EAR, (front ? .009 * c * (1 - t * .7) - .001 : .022 * c * (1 - t * .7) + .003) - .006 * t]; }); });
    let g = k.skin(rows, RED, { closeU: true }); { const n = g.attributes.normal, p = g.attributes.position; let q = 0; for (let i = 0; i < n.count; i++) q += n.getX(i) * p.getX(i); if (q < 0) g = k.skin(rows.reverse(), RED, { closeU: true }); }
    const L = g.clone(), lp = (L.index ? L.toNonIndexed() : L).attributes; k.put(g, { at: root(s), rot: turn(s) });
    let i = 0; h.solid(g, () => { const u = Math.abs(lp.position.getX(i)), y = lp.position.getY(i) / EAR, inner = lp.normal.getZ(i) < -.3 && u < wide(y) * .8; i++; return inner ? [PINK, step(.6, .1, y) * .02 - .012, -1] : [y < .3 ? RED : DEEP, -1, y > .8 ? .02 : -.03]; }, [0, 1, 0]);
    if (!far) for (let q = 0; q < 6; q++) { const u = q / 5 * 2 - 1, E = new k.THREE.Euler(...turn(s)), p = new k.THREE.Vector3(u * .03, .026 + (1 - u * u) * .01, .008 * (1 - u * u) - .003).applyEuler(E).add(new k.THREE.Vector3(...root(s))); h.lock(p.toArray(), [s * .25, .1, -.96], [s * .3 - u * .35, 1, 0], .036, .0075, .003, () => [CREAM, .05, -1], [0, 1, 0]); }
  }
  // open, laughing mouth
  const outward = (make, hex) => { let g = make(1); const p = g.attributes.position, n = g.attributes.normal, c = k.bounds(g).getCenter(new k.THREE.Vector3()); let q = 0; for (let i = 0; i < n.count; i++) q += n.getX(i) * (p.getX(i) - c.x); if (q > 0) return g; g = g.toNonIndexed ? (g.index ? g.toNonIndexed() : g) : g; for (const a of Object.values(g.attributes)) for (let i = 0; i < a.count; i += 3) for (let e = 0; e < a.itemSize; e++) { const x = (i + 1) * a.itemSize + e, y = x + a.itemSize, t = a.array[x]; a.array[x] = a.array[y]; a.array[y] = t; } for (let i = 0; i < g.attributes.normal.array.length; i++) g.attributes.normal.array[i] *= -1; return g; };
  const jaw = outward(() => k.body([{ at: [0, -.02, -.035], r: [.031, .015] }, { at: [0, -.037, -.08], r: [.0255, .0125] }, { at: [0, -.0475, -.112], r: [.0185, .0105] }, { at: [0, -.051, -.127], r: [.0095, .006] }], RED, far ? 6 : 10));
  h.solid(jaw, (x, y, z, n) => n[1] > .55 ? [0x3a1413] : [CREAM, n[1] > .25 ? -.004 : .04, -1], back);
  if (!far) {
    h.solid(k.paint(new k.THREE.SphereGeometry(1, 8, 5), 0, 0, 0, 0).scale(.0225, .015, .042).translate(0, -.02, -.077), dark);
    for (const s of [-1, 1]) h.solid(k.tube([[.017, -.026, -.14], [.027, -.024, -.118], [.034, -.022, -.098], [.041, -.013, -.082], [.0445, -.003, -.077]].map(p => onto(skull, [p[0] * s, p[1], p[2]], -.0008)), .0021, BLACK, 8, 3), black);
  }
  // tongue lolling over the front teeth
  const lp = [[-.022, -.06], [-.0285, -.085], [-.0345, -.112], [-.0395, -.131], [-.05, -.1415], [-.066, -.144], [-.078, -.1425], [-.085, -.1405]], lw = [.013, .015, .0155, .016, .0175, .0175, .0135, .006];
  const tongue = [1, 0].map(top => { const rows = lp.map(([y, z], i) => { const a = lp[Math.max(0, i - 1)], c = lp[Math.min(7, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]), ny = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l; return [-1, -.55, 0, .55, 1].map(u => { const o = top ? .0028 * (1 - u ** 4) - .0026 * Math.exp(-u * u * 12) : -.0022 * (1 - u ** 4); return [u * lw[i], y + ny * o, z + nz * o]; }); }); let g = k.skin(rows, 0xcf5f6c); let sum = 0; const n = g.attributes.normal; for (let i = 0; i < n.count; i++) sum += n.getY(i) - n.getZ(i); if ((sum > 0) !== !!top) g = k.skin(rows.reverse(), 0xcf5f6c); return g; });
  const shine = [tongue];
  // eyes and nose sit on the real surface
  for (const s of [-1, 1]) {
    const e = onto(skull, [s * .0355, .044, -.115], -.0035, 8), n = grad(skull, e), sp = (r, hex, a, c, o) => k.paint(new k.THREE.SphereGeometry(r, a, c), hex, e[0] + n[0] * o[0] + o[1] * s, e[1] + n[1] * o[0] + o[2], e[2] + n[2] * o[0]);
    if (!far) h.solid(sp(.0128, BLACK, 8, 4, [-.0022, 0, 0]), black); shine.push(sp(.0112, 0x1f0f08, far ? 6 : 8, far ? 4 : 5, [.0012, 0, 0]));
    if (!far) shine.push(k.paint(new k.THREE.SphereGeometry(.0025, 5, 3), 0xffffff, e[0] + n[0] * .0108 + .003, e[1] + n[1] * .0108 + .0045, e[2] + n[2] * .0108));
  }
  shine.push(k.paint(new k.THREE.SphereGeometry(1, far ? 6 : 9, far ? 4 : 6), 0x14110f).scale(.014, .0105, .0105).translate(0, .021, -.1615));
  if (!far) for (const s of [-1, 1]) shine.push(k.paint(new k.THREE.SphereGeometry(1, 5, 3), 0x000000).scale(.0034, .0026, .003).translate(s * .0064, .0195, -.17));
  joints.head = { at: HEAD, parent: 'body', parts: { paint: shine }, extra: [h.done()] };

  // ----- legs: stacked ovals, with toes pushed out of the paw
  const legs = { fl: [-1, 1], fr: [1, 1], bl: [-1, 0], br: [1, 0] };
  for (const [name, [s, fore]] of Object.entries(legs)) {
    const at = fore ? FRONT : REAR, y0 = -at[1];
    //            y      x     z     rx    rz
    const R = fore ? [[.035, -.008, .0, .012, .02], [.02, -.004, 0, .034, .046], [-.05, .001, .003, .0335, .0415], [-.112, 0, .002, .0243, .026], [-.146, 0, -.005, .0265, .031], [-.16, 0, -.0125, .031, .04], [y0 + .005, 0, -.0145, .0315, .042], [y0, 0, -.013, .027, .037]]
      : [[.045, -.012, .0, .012, .03], [.02, -.006, 0, .037, .06], [-.04, 0, -.001, .0395, .06], [-.074, .001, .006, .033, .046], [-.108, .001, .021, .0245, .029], [-.146, 0, .018, .0245, .029], [-.163, 0, .007, .03, .04], [y0 + .005, 0, .004, .0305, .043], [y0, 0, .005, .026, .038]];
    const seg = far ? 6 : 12, use = far ? R.filter((_, i) => i !== 1 && i !== 3 && i !== R.length - 2) : R, ang = Array.from({ length: seg }, (_, j) => j / seg * Math.PI * 2);
    const rows = use.map((r, i) => ang.map(a => { const c = Math.sin(a), d = -Math.cos(a), low = far ? 0 : step(y0 + .036, y0 + .02, r[0]), toe = 1 + low * step(.2, .7, -d) * .085 * Math.cos(a * 6); return [s * r[1] + c * r[3] * toe, r[0], r[2] + d * r[4] * toe]; }));
    rows.unshift(ang.map(() => [s * R[0][1], R[0][0] + .006, R[0][2]])); rows.push(ang.map(() => [0, y0, R[R.length - 1][2]]));
    let g = k.skin(rows, RED, { closeU: true }); { const n = g.attributes.normal, p = g.attributes.position; let q = 0; for (let i = 0; i < n.count; i++) q += n.getX(i) * p.getX(i); if (q < 0) g = k.skin(rows.reverse(), RED, { closeU: true }); }
    const l = pelt(k), sock = fore ? -.022 : -.1, down = [0, 1, 0], coat = (x, y, z) => [tone(RED, SAND, step(.03, -.05, y)), sock - y + (z < 0 ? .012 : -.012) - x * s * .15, -1]; l.solid(g, coat, down);
    if (!far) {
      const base = R[R.length - 2], pz = base[2] - base[4]; 
      for (const [x, z] of [[-.0195, .009], [-.0065, 0], [.0065, 0], [.0195, .009]]) l.solid(k.paint(new k.THREE.CylinderGeometry(.0008, .0028, .011, 4, 1, true), BLACK, x * 1.02, y0 + .0065, pz + z - .001, -.95), black);
      for (let i = 0; i < 3; i++) { const y = -.05 - i * .025, r = R.find(q => q[0] <= y) || base; l.lock([(i % 2 ? .3 : -.3) * r[3], y, r[2] + r[4] * .93], [(i % 2 ? .25 : -.25), 0, .97], [0, -1, .5], .03, .011, .006, coat, down); }
    }
    joints[name] = { at: [s * at[0], at[1], at[2]], parent: 'body', extra: [l.done()] };
  }

  // ----- tail: a happy brush carried up over the rump
  const path = [[0, -.014, -.035, .026], [0, .01, .01, .034], [0, .046, .036, .041], [0, .086, .036, .041], [0, .116, .012, .032], [0, .128, -.018, .019], [0, .124, -.044, .006]], brush = blend(.012, ...path.slice(1).map((q, i) => cone(path[i].slice(0, 3), q.slice(0, 3), path[i][3], q[3])));
  const tl = pelt(k), tcoat = (x, y, z) => [tone(RED, CREAM, step(.03, .075, z) * .75), y - .108 - z * .35, -1], tdir = [0, .94, .34]; tl.field(brush, net(brush, [-.07, -.07, -.11], [.07, .19, .11], [.023 * F, .026 * F, .023 * F]), tcoat, tdir);
  if (!far) for (let i = 0; i < 24; i++) { const t = .9 + (i % 12) / 12 * 4.9, q = Math.floor(t), f = t - q, c = path[q].map((v, j) => mix(v, path[q + 1][j], f)), a = i * 2.4, d = [path[q + 1][1] - path[q][1], path[q + 1][2] - path[q][2]], L = Math.hypot(...d), n = [Math.cos(a), -d[1] / L * Math.sin(a), d[0] / L * Math.sin(a)]; tl.lock([n[0] * c[3] * .97, c[1] + n[1] * c[3], c[2] + n[2] * c[3]], n, [0, d[0], d[1]], .036, .014, .006, tcoat, tdir); }
  joints.tail = { at: TAIL, parent: 'body', extra: [tl.done()] };

  return {
    parts: {}, joints,
    // s.speed in metres a second; at 0 the dog stands, pants, wags and looks about
    animate(J, t, s) {
      const v = Math.max(0, s.speed ?? 0), go = Math.min(1, v / .5), A = go * Math.min(.62, .3 + v * .16), stride = 4 * .175 * Math.sin(Math.max(A, .2)), w = Math.min(4.2, v / stride) * Math.PI * 2, p = t * w, still = 1 - go;
      const pant = Math.sin(t * 15) * .0016 * still, bob = Math.cos(p * 2 + .6);
      J.body.position.set(0, go * (.004 + bob * .007), 0); J.body.rotation.set(Math.sin(p * 2) * .018 * go, Math.sin(p) * .045 * go, Math.sin(p) * .05 * go);
      // each foot swings forward in the air and back along the ground; the leg gives a little so that the paw neither digs in nor floats
      const leg = (o, at, side, ph, reach) => { const a = Math.sin(p + ph) * A + reach * go, lift = Math.max(0, Math.cos(p + ph)), low = at[1] * Math.cos(a) + (a > 0 ? .026 : .05) * Math.abs(Math.sin(a)); o.rotation.x = a; o.position.set(side * at[0], low + lift * lift * .026 * go - J.body.position.y * .8, at[2]); };
      leg(J.fl, FRONT, -1, 0, .04); leg(J.br, REAR, 1, 0, -.04); leg(J.fr, FRONT, 1, Math.PI, .04); leg(J.bl, REAR, -1, Math.PI, -.04);
      const look = still * Math.sin(t * .7) * Math.sin(t * .31 + 1);
      J.head.position.set(HEAD[0], HEAD[1] + pant + go * Math.cos(p * 2 - .5) * .004, HEAD[2]); J.head.rotation.set(-.02 + go * Math.sin(p * 2 + .9) * .05 + pant * 9, look * .55 - Math.sin(p) * .05 * go, still * Math.sin(t * .43) * .13 - Math.sin(p) * .05 * go);
      J.tail.rotation.set(-.12 * go + .05, Math.sin(t * 13) * .18, Math.sin(t * 13) * (.2 + .28 * still));
    },
  };
}
