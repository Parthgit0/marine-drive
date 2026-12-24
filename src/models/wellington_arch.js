// Wellington Arch. The stonework is modelled afresh to measurements taken off a scan of the real thing; the bronze quadriga is that scan.
// Worked in the arch's own frame: x runs along the long front (towards the south), +z is the west front (the way the horses charge), then turned onto the map at the end.
const TURN = -91.4 * Math.PI / 180, CX = .8, CZ = -.65;
const A = 11.25, B = 5.75, C = 8.42, D = 9.15;                     // half sizes: body long x deep, portico long x deep
const R = 3.1, RI = 3.28, SPR = 8.7, PL = 2.3, SOF = 14.05;        // arch radius, vault radius, springing, plinth top, underside of the entablature
const COLX = [4.45, 7.88], COLZ = 8.6;

export const meta = {
  id: 'wellington_arch', name: 'Wellington Arch', kind: 'landmark',
  about: 'The arch is hollow, and it once housed a tiny police station. The bronze chariot of war on top was unveiled in 1912.',
  at: [51.50253, -0.15083], replaces: [111], demo: {},
};

// floodlights after dark, soot under the cornices and rain streaks, laid over the shared stone materials
const own = {};
function lit(k, base, key, weather) {
  if (own[key]) return own[key];
  const m = own[key] = base.clone(), was = base.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    was?.call(base, s, r);
    if (!/varying vec3 kP/.test(s.fragmentShader)) { s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 kP, kN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nkP = position; kN = normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 kP, kN; uniform float uNight;'); }
    if (key === 'stone') s.fragmentShader = s.fragmentShader.replaceAll('.42', '.585').replaceAll('/ 1.1 ', '/ 1.45 ').replaceAll('vec2(1.1,', 'vec2(1.45,').replaceAll('* 1.1,', '* 1.45,');
    if (weather) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
{ float y = kP.y, u = abs(kN.x) > abs(kN.z) ? kP.z : kP.x; float run = texture2D(tNz, vec2(u * .21, y * .018)).g, blot = tri(.05).r;
  float under = smoothstep(15.6, 16.6, y) * (1. - smoothstep(16.9, 17.12, y)), attic = smoothstep(20.4, 21.7, y) * (1. - smoothstep(21.7, 21.75, y)), cap = smoothstep(12.2, 14., y) * (1. - smoothstep(14., 14.1, y));
  float ledge = smoothstep(1.2, 2.2, y) * (1. - smoothstep(2.2, 2.6, y)), foot = 1. - smoothstep(0., .9, y);
  float fine = texture2D(tNz, vec2(u * .55 + .3, y * .03)).g, st = smoothstep(.35, .7, run * .6 + fine * .4);
  float soot = under * .5 + (attic * .45 + cap * .4 + ledge * .4) * (.25 + st) + foot * .35 * blot + st * .2 + smoothstep(.45, .7, tri(.23).g) * .14;
  if (kN.y < -.5) soot += .22; if (kN.y > .7 && y > 3.) soot += .25 * blot + .12;
  diffuseColor.rgb *= mix(vec3(1.), vec3(.36, .34, .315), clamp(soot, 0., .9)); diffuseColor.rgb *= mix(vec3(.96, .915, .85), vec3(.9, .905, .9), smoothstep(.3, .7, blot)); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { vec3 N = normalize(kN), P = kP - vec3(${CX}, 0., ${CZ}), e = vec3(.05); float up = clamp(1.15 - P.y / 30., .25, 1.);
  float wash = max(0., .42 - N.y * .62) * up; e += vec3(1., .77, .5) * wash * .62; if (abs(P.z) < 3.2 && abs(P.x) < 6. && P.y < 13.) e += vec3(1., .66, .36) * .34;
  ${weather ? '' : 'e = vec3(1., .84, .6) * (.75 + max(0., -N.y) * .9);'} totalEmissiveRadiance += diffuseColor.rgb * e * uNight; }`);
  };
  m.customProgramCacheKey = () => 'wellington-' + key; m.name = 'wellington-' + key; return m;
}

export async function build(k, detail) {
  const { THREE, box, cyl, lathe, paint, plate, prism, archPts, put, skin, merge, hash, rod } = k, hi = !detail, PI = Math.PI;
  const G = { stone: [], plain: [], paint: [], glass: [], matte: [], gold: [], glow: [], clear: [] };
  const ST = 0xc9c3b7, ST2 = 0xc1b9ac, ST3 = 0xb1a799, DK = 0x867d70, IRON = 0x151718, GREEN = 0x27473f, GREEN2 = 0x3a5f54, DEEP = 0x13241f;
  const torus = (R0, r, hex, ...p) => paint(new THREE.TorusGeometry(R0, r, 5, 16), hex, ...p);
  const tone = (hex, i, j = 0, a = .07) => { const c = new THREE.Color(hex), f = 1 + (hash(i, j) - .5) * 2 * a; return c.multiplyScalar(f).getHex(); };
  const add = (slot, g, M) => { for (const q of [g].flat(4)) if (q) { if (M) q.applyMatrix4(M); G[slot].push(q); } };
  const quads = (Q, hex) => { const T = []; for (const q of Q) for (const i of q.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) T.push(...q[i]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals(); return paint(g, hex); };
  // a block standing out from a wall whose face is z = z0: no back
  const slab = (x0, x1, y0, y1, z0, z1, hex) => quads([[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]], hex);
  const cone = (hex, ...p) => paint(new THREE.SphereGeometry(.09, 6, 4), hex, ...p);
  const at = (x, y, z, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
  const FRONT = [at(0, 0, 0), at(0, 0, 0, PI)], ENDS = [at(A - .05, 0, 0, PI / 2), at(-A + .05, 0, 0, -PI / 2)], INNER = [at(-RI, 0, 0, PI / 2), at(RI, 0, 0, -PI / 2)];

  // ---- mouldings that run right round the cross-shaped plan, mitred at every corner: profile [[out, y, colour of the piece above], ...]
  const ring = (o, y, a = A, b = B, c = C, d = D) => [[-c - o, d + o], [c + o, d + o], [c + o, b + o], [a + o, b + o], [a + o, -b - o], [c + o, -b - o], [c + o, -d - o], [-c - o, -d - o], [-c - o, -b - o], [-a - o, -b - o], [-a - o, b + o], [-c - o, b + o]].map(p => [p[0], y, p[1]]);
  const rect = (o, y, a, b) => [[-a - o, b + o], [a + o, b + o], [a + o, -b - o], [-a - o, -b - o]].map(p => [p[0], y, p[1]]);
  const course = (prof, f, slot = 'plain') => { for (let i = 0; i < prof.length - 1; i++) { const p = f(prof[i][0], prof[i][1]), q = f(prof[i + 1][0], prof[i + 1][1]), n = p.length; add(slot, quads(p.map((v, j) => [v, p[(j + 1) % n], q[(j + 1) % n], q[j]]), prof[i][2] ?? ST)); } };

  // ---- walls
  const n = hi ? 28 : 12, arch = archPts(R * 2, SPR + R, 'round', n);
  for (const M of FRONT) {
    add('stone', put(plate([[-A + .05, 0], [A - .05, 0], [A - .05, SOF], [-A + .05, SOF]], 1.55, ST2, [arch.map(([x, y]) => [x, Math.max(y, .001)])]), { at: [0, 0, B - .05 - .775] }), M);
    const z = B - .05, strip = (r0, r1, d, hex) => { const out = archPts(r1 * 2, SPR + r1 - PL, 'round', n), inn = archPts(r0 * 2, SPR + r0 - PL, 'round', n).slice(2); return put(plate([out[0], [-r0, 0], ...inn.slice().reverse(), [r0, 0], ...out.slice(1)], d, hex), { at: [0, PL, z + d / 2] }); };
    add('plain', strip(R, 3.92, .07, ST), M); if (hi) { add('plain', strip(3.38, 3.92, .12, ST), M); add('plain', strip(3.7, 3.92, .2, ST2), M); }
    for (const s of [-1, 1]) { add('plain', slab(s < 0 ? -4.02 : R - .02, s < 0 ? -R + .02 : 4.02, 0, PL, z - 1.4, z + .24, ST), M); if (hi) add('plain', slab(s < 0 ? -4.05 : R - .05, s < 0 ? -R + .05 : 4.05, PL - .16, PL, z - 1.4, z + .29, ST), M); } // jamb plinths
    // porch plinths that carry the columns, and the plinth behind them
    for (const s of [-1, 1]) {
      const X = (a, b) => s < 0 ? [-b, -a] : [a, b], [p, q] = X(3.62, 8.78), [e, f] = X(8.7, 11.5);
      add('stone', slab(p, q, 0, PL - .18, z, 9.4, ST), M); add('plain', slab(...X(3.58, 8.82), PL - .18, PL, z, 9.46, ST), M); add('plain', slab(...X(3.55, 8.86), 0, .3, z, 9.5, ST3), M);
      add('stone', slab(e, f, 0, PL - .18, z - .1, 6, ST2), M); add('plain', slab(...X(8.7, 11.54), PL - .18, PL, z - .1, 6.06, ST), M); add('plain', slab(...X(8.7, 11.58), 0, .3, z - .1, 6.1, ST3), M);
      // low block between the columns, with its ledge
      add('plain', slab(...X(5.12, 7.2), PL, 4.4, z, z + .12, ST), M); add('plain', slab(...X(5.06, 7.26), 4.4, 4.58, z, z + .24, ST3), M);
      if (hi) { add('plain', slab(...X(3.92, 4.0), PL, 12.6, z, z + .03, ST3), M); add('plain', slab(...X(5.12, 7.2), PL, PL + .22, z, z + .2, ST3), M); }
      add('plain', slab(...X(3.95, 10.2), 12.58, 12.72, z, z + .09, ST), M);
    }
  }
  { const M = FRONT[0], z = B + .07; add('glass', slab(-6.62, -5.72, 3.3, 3.95, z, z + .03, 0x15181a), M); if (hi) { for (const [a, b, c, d] of [[-6.8, -5.54, 3.95, 4.1], [-6.8, -5.54, 3.15, 3.3], [-6.8, -6.62, 3.3, 3.95], [-5.72, -5.54, 3.3, 3.95]]) add('plain', slab(a, b, c, d, z, z + .1, ST), M); } }
  // end walls and the walls inside the archway: a door at the foot, a barred window over it
  const DOOR = { w: 1.44, h: 2.28 }, WIN = { w: 1.4, h: 3.24, y: 2.9 }, rectO = (o, x = 0) => [[x - o.w / 2, o.y ?? .001], [x + o.w / 2, o.y ?? .001], [x + o.w / 2, (o.y ?? 0) + o.h], [x - o.w / 2, (o.y ?? 0) + o.h]];
  const PANEL = { w: 5.76, h: 1.02, y: 10.2 };
  const openings = (M, face) => {
    add('paint', slab(-.72, .72, 0, 2.28, -.42, -.38, 0x1c2322), M); add('glass', slab(-.7, .7, 2.9, 6.14, -.36, -.34, 0x10151a), M);
    if (!hi) return; for (const s of [-1, 1]) { add('paint', slab(s * .35 - .25, s * .35 + .25, .25, 1.0, -.38, -.35, 0x232b2a), M); add('paint', slab(s * .35 - .25, s * .35 + .25, 1.15, 2.1, -.38, -.35, 0x232b2a), M); }
    for (let i = 0; i < 6; i++) add('paint', box(.035, 3.24, .035, IRON, -.58 + i * .232, 4.52, -.14), M); for (let i = 0; i < 9; i++) add('paint', box(1.4, .035, .03, IRON, 0, 3.05 + i * .37, -.14), M);
    const f = .17; add('plain', [slab(-.7 - f, -.7, 2.9, 6.14, 0, .09, ST), slab(.7, .7 + f, 2.9, 6.14, 0, .09, ST), slab(-.7 - f, .7 + f, 6.14, 6.14 + f, 0, .09, ST), slab(-.98, .98, 6.31, 6.43, 0, .17, ST), slab(-1.0, 1.0, 2.72, 2.9, 0, .2, ST)], M);
  };
  for (const M of ENDS) {
    add('stone', put(plate([[-B + .05, 0], [B - .05, 0], [B - .05, SOF], [-B + .05, SOF]], .6, ST, [rectO(DOOR), rectO(WIN), rectO(PANEL)]), { at: [0, 0, -.3] }), M); openings(M);
    for (const s of [-1, 1]) { const X = (a, b) => s < 0 ? [-b, -a] : [a, b]; add('stone', slab(...X(.74, 6), 0, PL - .18, 0, .3, ST2), M); add('plain', slab(...X(.74, 6.05), PL - .18, PL, 0, .35, ST), M); add('plain', slab(...X(.74, 6.1), 0, .3, 0, .38, ST3), M); }
    add('plain', slab(-4.6, 4.6, 12.58, 12.72, 0, .09, ST), M); if (hi) add('plain', slab(-4.6, 4.6, PL, PL + .22, 0, .14, ST3), M);
    // the long carved panel: wreaths either side of a palmette
    add('plain', slab(-2.88, 2.88, 10.2, 11.22, -.24, -.2, 0x6a6257), M);
    if (hi) { for (const x of [-2.3, -1.2, 1.2, 2.3]) { add('plain', [torus(.33, .085, DK, x, 10.71, -.13), torus(.14, .05, DK, x, 10.71, -.14), cone(DK, x, 10.71, -.12)], M); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + .3; add('plain', put(k.paint(new THREE.SphereGeometry(.07, 5, 3), 0x978d7f), { at: [x + Math.cos(a) * .4, 10.71 + Math.sin(a) * .4, -.1], rot: [0, 0, a + .8], scale: [1.5, .7, .6] }), M); } }
      for (let i = 0; i < 7; i++) { const a = PI / 2 + (i - 3) * .42, l = .42 + (i === 3 ? .06 : 0); add('plain', put(k.paint(new THREE.SphereGeometry(.1, 6, 4), 0x978d7f), { at: [Math.cos(a) * l * .7, 10.45 + Math.sin(a) * l * .75, -.13], rot: [0, 0, a], scale: [2.1, .62, .7] }), M); } add('plain', slab(-.3, .3, 10.28, 10.42, -.2, -.06, DK), M); }
  }
  for (const M of INNER) {
    add('stone', put(plate([[-4.2, 0], [4.2, 0], [4.2, SPR], [-4.2, SPR]], .6, ST2, [rectO(DOOR), rectO(WIN)]), { at: [0, 0, -.3] }), M); openings(M);
    for (const s of [-1, 1]) { const X = (a, b) => s < 0 ? [-b, -a] : [a, b]; add('stone', slab(...X(.74, 4.2), 0, PL, 0, .1, ST), M); if (hi) add('plain', slab(...X(1.05, 4.2), PL, PL + .2, 0, .1, ST3), M); }
    add('plain', slab(-4.2, 4.2, SPR - .24, SPR, 0, .1, ST), M); if (hi) add('plain', slab(-4.2, 4.2, SPR - .1, SPR + .02, 0, .16, ST), M);
  }
  // ---- coffered vault
  { const NA = 9, NZ = 7, L = 8.3, P = (a, r, z) => [Math.cos(a) * r, SPR + Math.sin(a) * r, z], Q = { rib: [], side: [], pan: [] };
    for (let i = 0; i < NA; i++) for (let j = 0; j < NZ; j++) {
      const a0 = i / NA * PI, a1 = (i + 1) / NA * PI, z0 = -L / 2 + j * L / NZ, z1 = z0 + L / NZ, da = .062, dz = .16, sm = hi ? 2 : 1;
      if (!hi) { Q.rib.push([P(a0, RI, z0), P(a0, RI, z1), P(a1, RI, z1), P(a1, RI, z0)].reverse()); continue; }
      const lay = (ia, iz, r0, ja, jz, r1, to) => { const o = [[a0 + ia, z0 + iz], [a1 - ia, z0 + iz], [a1 - ia, z1 - iz], [a0 + ia, z1 - iz]], p = [[a0 + ja, z0 + jz], [a1 - ja, z0 + jz], [a1 - ja, z1 - jz], [a0 + ja, z1 - jz]]; for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; to.push([P(o[e][0], r0, o[e][1]), P(o[f][0], r0, o[f][1]), P(p[f][0], r1, p[f][1]), P(p[e][0], r1, p[e][1])]); } };
      lay(0, 0, RI, da, dz, RI, Q.rib); lay(da, dz, RI, da, dz, RI + .13, Q.side); lay(da, dz, RI + .13, da + .034, dz + .1, RI + .13, Q.rib); lay(da + .034, dz + .1, RI + .13, da + .034, dz + .1, RI + .26, Q.side);
      const q = [[a0 + da + .034, z0 + dz + .1], [a1 - da - .034, z0 + dz + .1], [a1 - da - .034, z1 - dz - .1], [a0 + da + .034, z1 - dz - .1]]; Q.pan.push(q.map(c => P(c[0], RI + .26, c[1])));
      const am = (a0 + a1) / 2, c = P(am, RI + .24, (z0 + z1) / 2); add('plain', put(paint(new THREE.SphereGeometry(.17, 6, 3), 0xa3978a), { at: c, rot: [0, 0, am], scale: [.5, 1, 1] }));
    }
    const face = (list, hex) => { if (list.length) add('plain', quads(list.map(q => { const a = new THREE.Vector3(...q[0]), n = new THREE.Vector3(...q[1]).sub(a).cross(new THREE.Vector3(...q[2]).sub(a)), c = q.reduce((s, p) => s.add(new THREE.Vector3(...p)), new THREE.Vector3()).divideScalar(4), t = new THREE.Vector3(-c.x, SPR - c.y, 0); return n.dot(t) < 0 ? q.slice().reverse() : q; }), hex)); };
    face(Q.rib, ST2); face(Q.pan, 0x8d8172);
    // the little risers: each faces the middle of its own coffer
    if (hi) { const out = []; Q.side.forEach((q, i) => { const g = Math.floor(i / 4) * 4, m = new THREE.Vector3(); for (let e = 0; e < 4; e++) for (const p of Q.side[g + e]) m.add(new THREE.Vector3(...p)); m.divideScalar(16); const a = new THREE.Vector3(...q[0]), nn = new THREE.Vector3(...q[1]).sub(a).cross(new THREE.Vector3(...q[2]).sub(a)); out.push(nn.dot(m.sub(a)) < 0 ? q.slice().reverse() : q); }); add('plain', quads(out, ST3)); }
  }

  // ---- Corinthian order
  const leaf = (w, h, hex) => { const T = [[0, 0, .5], [.34, .05, .72], [.64, .09, .9], [.88, .18, .84], [.98, .32, .6], [.84, .42, .14]]; return skin(T.map(([y, z, s]) => [[-w / 2 * s, y * h, z * h - .02], [0, y * h, z * h + .045], [w / 2 * s, y * h, z * h - .02]]), hex, { smooth: true }); };
  const CAPH = 1.35, CD = 0x9c9182, CL = 0xb3a898;
  const abacus = (y0, y1, r, m, hex) => { const p = []; for (let i = 0; i < 4; i++) { const a = i * PI / 2, c = Math.cos(a), s = Math.sin(a); for (const [x, z] of [[-r, r - .1], [-r + .1, r], [-r * .5, m + (r - m) * .28], [0, m], [r * .5, m + (r - m) * .28], [r - .1, r]]) p.push([x * c + z * s, -x * s + z * c]); } return prism(p, y0, y1, hex); };
  const scroll = (x, y, z, a) => { const g = [cyl(.17, .17, .17, CD, 9, 0, 0, 0, 0, 0, PI / 2), cyl(.1, .1, .23, CL, 6, 0, 0, 0, 0, 0, PI / 2)]; return put(g, { at: [x, y, z], rot: [0, a, 0] }); };
  const capital = () => { if (!hi) return [lathe([[.47, 0], [.56, .45], [.6, .8], [.86, 1.17]], CD, 8), box(1.6, .18, 1.6, CL, 0, 1.26)]; const p = [lathe([[.48, 0], [.5, .5], [.56, .9], [.7, 1.17]], DK, 16)]; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; p.push(put(leaf(.42, .52, CL), { at: [Math.sin(a) * .47, 0, Math.cos(a) * .47], rot: [0, a, 0] })); p.push(put(leaf(.44, .84, CD), { at: [Math.sin(a + PI / 8) * .46, .08, Math.cos(a + PI / 8) * .46], rot: [0, a + PI / 8, 0] })); } for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; p.push(...scroll(Math.sin(a) * .9, 1.0, Math.cos(a) * .9, a), rod([Math.sin(a) * .5, .55, Math.cos(a) * .5], [Math.sin(a) * .84, 1.12, Math.cos(a) * .84], .07, CD, .06, 5)); p.push(cone(CL, Math.sin(a + PI / 4) * .68, 1.24, Math.cos(a + PI / 4) * .68)); } p.push(abacus(1.17, 1.27, .8, .62, CD), abacus(1.27, CAPH, .84, .66, CL)); return p; };
  const shaft = (r0, r1, y0, y1) => { if (!hi) return cyl(r1, r0, y1 - y0, ST3, 12, 0, (y0 + y1) / 2); const F = 20, rows = []; for (const [t, fl] of [[0, 0], [.012, 1], [.5, 1], [.985, 1], [1, 0]]) { const e = t < .3 ? 1 : 1 - Math.pow((t - .3) / .7, 1.5), r = r1 + (r0 - r1) * e, w = []; for (let i = 0; i < F; i++) for (const [u, d] of [[.09, 0], [.24, .72], [.5, 1], [.76, .72], [.91, 0]]) { const a = (i + u) / F * PI * 2, q = r - d * .042 * fl; w.push([Math.sin(a) * q, y0 + (y1 - y0) * t, Math.cos(a) * q]); } rows.push(w); } return skin(rows, ST2, { closeU: true }); };
  const base = () => hi ? [box(1.5, .14, 1.5, ST3, 0, .07), lathe([[.72, .14], [.76, .2], [.72, .27], [.64, .28], [.6, .33], [.62, .38], [.67, .39], [.69, .43], [.66, .47], [.57, .49], [.56, .56]], ST3, 16)] : [box(1.45, .45, 1.45, ST3, 0, .225)];
  for (const M of FRONT) for (const s of [-1, 1]) COLX.forEach((x, i) => { const T = new THREE.Matrix4().copy(M).multiply(at(s * x, PL, COLZ)); add('plain', base(), T); add('plain', shaft(.56, .485, .5, 12.7 - PL), T); add('plain', capital(), new THREE.Matrix4().copy(M).multiply(at(s * x, SOF - CAPH, COLZ))); if (hi) add('plain', lathe([[.48, 10.3], [.53, 10.33], [.53, 10.38], [.48, 10.41]], ST2, 14), T); });
  // pilasters, fluted, standing against a wall whose face is z
  const pilaster = (w = 1.12, d = .15) => { const h = 12.7 - PL, g = [];
    if (hi) { const F = 7, m = .09, u = (w - m * 2) / F, p = [[-w / 2, 0], [-w / 2, d]]; for (let i = 0; i < F; i++) { const x = -w / 2 + m + u * i; p.push([x + u * .16, d], [x + u * .3, d - .035], [x + u * .7, d - .035], [x + u * .84, d]); } p.push([w / 2, d], [w / 2, 0]); const T = []; for (let i = 0; i < p.length - 1; i++) T.push([[p[i][0], .5, p[i][1]], [p[i + 1][0], .5, p[i + 1][1]], [p[i + 1][0], h, p[i + 1][1]], [p[i][0], h, p[i][1]]]); g.push(quads(T, ST2), slab(-w / 2 - .02, w / 2 + .02, .42, .56, 0, d + .02, ST3), slab(-w / 2 - .06, w / 2 + .06, h - .07, h, 0, d + .05, ST2)); }
    else g.push(slab(-w / 2, w / 2, 0, h, 0, d, ST2));
    g.push(slab(-w / 2 - .14, w / 2 + .14, 0, .16, 0, d + .14, ST3), slab(-w / 2 - .1, w / 2 + .1, .16, .3, 0, d + .1, ST3)); if (hi) g.push(slab(-w / 2 - .05, w / 2 + .05, .32, .42, 0, d + .06, ST3));
    const c = [slab(-w / 2, w / 2, 0, 1.17, 0, d, DK), slab(-w / 2 - .22, w / 2 + .22, 1.17, 1.27, 0, d + .2, CD), slab(-w / 2 - .26, w / 2 + .26, 1.27, CAPH, 0, d + .24, CL)];
    if (hi) { for (const x of [-.42, -.14, .14, .42]) c.push(put(leaf(.33, .52, CL), { at: [x, 0, d] })); for (const x of [-.56, -.28, 0, .28, .56]) c.push(put(leaf(.33, .84, CD), { at: [x * .98, .08, d - .03] })); for (const s of [-1, 1]) c.push(...scroll(s * (w / 2 + .1), 1.0, d + .1, s * PI / 4)); c.push(cone(CL, 0, 1.25, d + .22)); }
    put(c, { at: [0, h, 0] }); return [...g, ...c]; };
  for (const M of FRONT) for (const x of [-10.66, -7.88, -4.5, 4.5, 7.88, 10.66]) add('plain', put(pilaster(Math.abs(x) < 5 ? 1.0 : 1.12), { at: [x, PL, B - .05] }), M);
  for (const M of ENDS) for (const x of [-5.16, 5.16]) add('plain', put(pilaster(), { at: [x, PL, 0] }), M);

  // ---- wreaths with the royal cypher
  const wreath = () => { const g = [cyl(.42, .42, .05, DK, 18, 0, 0, .025, PI / 2)]; if (!hi) return g; g.push(paint(new THREE.TorusGeometry(.36, .06, 4, 16), CD, 0, 0, .07)); for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2; g.push(put(paint(new THREE.SphereGeometry(.07, 4, 3), CL), { at: [Math.cos(a) * .37, Math.sin(a) * .37, .11], rot: [0, 0, a + 1.1], scale: [1.7, .7, .7] })); } g.push(paint(new THREE.TorusGeometry(.12, .03, 3, 7, 5), CD, 0, -.06, .07), box(.2, .06, .06, CD, 0, .11, .07), cone(CD, 0, .18, .07)); return g; };
  for (const M of FRONT) for (const x of [-6.17, -2.75, 0, 2.75, 6.17]) add('plain', put(wreath(), { at: [x, 13.36, B - .05] }), M);
  for (const M of ENDS) for (const x of [-2.6, 0, 2.6]) add('plain', put(wreath(), { at: [x, 13.36, 0] }), M);

  // ---- entablature, blocking course, attic
  add('plain', put(prism([[-C, D], [C, D], [C, B - .1], [-C, B - .1]].reverse(), SOF, SOF + .02, ST3, hi ? [[-7.2, -5.05], [-3.9, -1.45], [-1.2, 1.2], [1.45, 3.9], [5.05, 7.2]].map(([a, b]) => [[a, 6.1], [b, 6.1], [b, 7.95], [a, 7.95]]) : []), {}));
  add('plain', put(prism([[-C, D], [C, D], [C, B - .1], [-C, B - .1]].reverse(), SOF, SOF + .02, ST3, hi ? [[-7.2, -5.05], [-3.9, -1.45], [-1.2, 1.2], [1.45, 3.9], [5.05, 7.2]].map(([a, b]) => [[a, 6.1], [b, 6.1], [b, 7.95], [a, 7.95]]) : []), { rot: [0, PI, 0] }));
  if (hi) for (const M of FRONT) for (const [a, b] of [[-7.2, -5.05], [-3.9, -1.45], [-1.2, 1.2], [1.45, 3.9], [5.05, 7.2]]) { const y0 = SOF, y1 = SOF + .55, c = 6.1, d = 7.95; add('plain', quads([[[a, y0, c], [b, y0, c], [b, y1, c], [a, y1, c]], [[b, y0, d], [a, y0, d], [a, y1, d], [b, y1, d]], [[a, y0, d], [a, y0, c], [a, y1, c], [a, y1, d]], [[b, y0, c], [b, y0, d], [b, y1, d], [b, y1, c]], [[a, y1, c], [b, y1, c], [b, y1, d], [a, y1, d]]], ST3), M); add('plain', put(paint(new THREE.SphereGeometry(.42, 10, 5), DK), { at: [(a + b) / 2, y1, 7.02], scale: [1, .4, 1] }), M); }
  const E = hi ? [[0, SOF, ST], [0, 14.32, ST], [.045, 14.33, ST], [.045, 14.62, ST2], [.09, 14.66, ST2], [.17, 14.8, ST], [.2, 14.82, ST], [.2, 14.92, ST2], [.02, 14.95, ST], [.02, 15.72, ST2], [.07, 15.76, ST2], [.16, 15.88, ST3], [.18, 15.9, ST3], [.18, 16.14, ST2], [.34, 16.16, ST2], [.42, 16.28, ST3], [.42, 16.56, ST3], [1.12, 16.58, ST], [1.12, 16.82, ST], [1.17, 16.84, ST], [1.2, 16.92, ST], [1.32, 17.02, ST], [1.4, 17.1, ST], [1.4, 17.17, ST2], [.1, 17.34, ST], [.02, 17.35, ST]]
    : [[0, SOF, ST], [.045, 14.66, ST2], [.2, 14.92, ST2], [.02, 14.95, ST], [.02, 15.72, ST3], [.42, 16.28, ST3], [.42, 16.56, ST3], [1.12, 16.58, ST], [1.12, 16.82, ST], [1.4, 17.1, ST], [1.4, 17.17, ST2], [.02, 17.35, ST]];
  course(E, ring); course([[.02, 17.35, ST], [.02, 18.1, ST2], [.1, 18.12, ST], [.1, 18.24, ST3], [-3.2, 18.3, ST3]], ring, 'stone');
  add('plain', prism([[-A, B], [A, B], [A, -B], [-A, -B]].reverse(), 18.0, 18.22, 0x8d8a83));
  if (hi) { // dentils and modillions, set out along each straight face
    const run = (o, step, inset, f) => { const p = ring(o, 0), N = p.length; for (let i = 0; i < N; i++) { const a = p[i], b = p[(i + 1) % N], dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), n = Math.max(1, Math.round((L - inset * 2) / step)), M = at(0, 0, 0, Math.atan2(-dz, dx)); for (let j = 0; j <= n; j++) { const t = (inset + (L - inset * 2) * j / n) / L; f(new THREE.Matrix4().copy(M).setPosition(a[0] + dx * t, 0, a[2] + dz * t), i, j); } } };
    run(.17, .31, .1, (M, i, j) => add('plain', slab(-.09, .09, 15.92, 16.13, 0, .13, tone(ST2, i, j)), M));
    run(.41, .92, .32, (M, i, j) => { const c = tone(ST3, i, j + 40), s = (w, P) => { const Q = []; for (let e = 0; e < P.length - 1; e++) Q.push([[-w, P[e][1], P[e][0]], [w, P[e][1], P[e][0]], [w, P[e + 1][1], P[e + 1][0]], [-w, P[e + 1][1], P[e + 1][0]]]); for (const q of [-1, 1]) for (let e = 0; e < P.length - 1; e++) { const t = [[q * w, 16.57, 0], [q * w, P[e][1], P[e][0]], [q * w, P[e + 1][1], P[e + 1][0]]]; Q.push(q > 0 ? [t[0], t[1], t[2]].reverse() : t); } return quads(Q, c); }; add('plain', s(.17, [[0, 16.29], [.2, 16.31], [.34, 16.4], [.52, 16.4], [.6, 16.42], [.64, 16.48], [.62, 16.57]]), M); });
  }
  const AX = 8.42, AZ = 5.72, attic = (o, y) => rect(o, y, AX, AZ);
  course([[.55, 18.1, ST2], [.55, 18.62, ST3], [.06, 18.66, ST3], [.06, 18.9, ST3], [0, 18.94, ST]], attic); course([[0, 18.94, ST], [0, 21.62, ST]], attic, 'stone');
  course([[0, 21.62, ST2], [.05, 21.66, ST2], [.14, 21.8, ST], [.2, 21.84, ST], [.2, 21.98, ST2], [.03, 22.06, ST], [.03, 22.62, ST], [.08, 22.64, ST], [.08, 22.74, ST3], [-.6, 22.76, ST3], [-.6, 22.3, ST3]], attic); add('plain', prism(attic(-.55, 0).map(p => [p[0], p[2]]).reverse(), 22.2, 22.34, 0x8f8b83));
  const quad = (o, y) => rect(o, y, 4.25, 5.28).map(p => [p[0], p[1], p[2] + .06]); course([[.12, 22.3, ST3], [.12, 22.7, ST2], [0, 22.78, ST], [0, 23.66, ST2], [.1, 23.7, ST], [.1, 23.84, ST3], [-.12, 23.88, ST3], [-.12, 24.0, ST3]], quad); add('matte', put(prism(quad(-.2, 0).map(p => [p[0], p[2]]).reverse(), 23.8, 24.12, 0x5d584e), {}));

  // ---- roadway setts through the arch
  add('plain', box(6.3, .06, 18.6, 0x857a6e, 0, .03, 0)); if (hi) for (const s of [-1, 1]) add('plain', box(.3, .1, 18.6, 0xa79f91, s * 2.95, .05, 0));

  // ---- bronze gates, folded back against the walls on the west side
  for (const s of [-1, 1]) {
    const M = at(s * 2.86, 0, 2.7, -s * PI / 2), W = 2.86, g = [], bar = (w, h, x, y, d = .09, hex = GREEN) => g.push(box(w, h, d, hex, x, y, 0)), t = (R0, r, x, y, hex = GREEN2, z = .03, seg = 18) => g.push(paint(new THREE.TorusGeometry(R0, r, 4, seg), hex, x, y, z));
    add('paint', box(W, 7.7, .03, DEEP, 0, 4.02, -.03), M);
    bar(.15, 7.95, -W / 2 + .07, 4.05, .14); bar(.15, 7.95, W / 2 - .07, 4.05, .14); for (const y of [.2, 1.85, 5.0, 5.75, 6.9, 7.85]) bar(W, .13, 0, y, .13);
    if (hi) {
      t(1.36, .06, 0, 3.42, GREEN2, .05, 40); t(1.2, .035, 0, 3.42, GREEN, .05, 36); t(.62, .05, 0, 3.42, GREEN2, .05, 26); for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; g.push(put(paint(new THREE.SphereGeometry(.06, 4, 3), i % 2 ? GREEN2 : GREEN), { at: [Math.cos(a) * .91, 3.42 + Math.sin(a) * .91, .03], rot: [0, 0, a], scale: [4, .8, .7] })); }
      // the royal arms, picked out in worn colour and gilt
      const sh = [[-.19, .24], [-.19, -.04], [-.12, -.18], [0, -.28], [.12, -.18], [.19, -.04], [.19, .24]]; g.push(put(plate(sh, .05, 0x8a6f38), { at: [0, 3.36, .05] })); for (const [x, y, c] of [[-.085, .13, 0x6e2a24], [.085, .13, 0x7d6430], [-.085, -.03, 0x27384a], [.085, -.03, 0x6e2a24]]) g.push(box(.14, .14, .03, c, x, 3.36 + y, .08));
      add('gold', [box(.3, .06, .06, 0x8f7034, 0, 3.67, .06), ...[-1, 0, 1].map(i => paint(new THREE.SphereGeometry(.05, 6, 4), 0x8f7034, i * .11, 3.75 + (i ? 0 : .04), .06))], M);
      for (const q of [-1, 1]) g.push(put(k.body([{ at: [q * .5, 3.02, .04], r: .03 }, { at: [q * .42, 3.2, .06], r: .08 }, { at: [q * .36, 3.45, .07], r: .09 }, { at: [q * .4, 3.66, .07], r: .07 }, { at: [q * .36, 3.76, .08], r: .02 }], GREEN2, 6), {}));
      for (const q of [-1, 1]) for (const [y, v] of [[2.2, 1], [4.64, -1]]) { t(.17, .035, q * 1.12, y, GREEN2, .03, 12); t(.08, .025, q * 1.12, y, GREEN2, .04, 8); }
      for (const [y0, y1] of [[.27, 1.78], [5.82, 6.83]]) { const h = y1 - y0, m = (y0 + y1) / 2; bar(.07, h, 0, m); for (const q of [-1, 1]) { t(h * .27, .04, q * .5, m + h * .16, GREEN2, .03, 16); t(h * .13, .03, q * .5, m + h * .16, GREEN2, .04, 10); t(h * .2, .035, q * 1.02, m - h * .2, GREEN2, .03, 14); g.push(rod([q * .08, y0 + .05, .03], [q * .5, m - h * .1, .03], .03, GREEN2, .03, 4), rod([q * .75, m, .03], [q * 1.25, y1 - .08, .03], .03, GREEN2, .02, 4)); } }
      for (let i = 0; i < 9; i++) { t(.12, .03, -1.2 + i * .3, 5.38, GREEN2, .03, 10); t(.11, .028, -1.2 + i * .3, 7.38, GREEN2, .03, 10); } for (let i = 0; i < 10; i++) bar(.04, .85, -1.31 + i * .291, 7.38, .05);
      for (let i = 0; i < 9; i++) { const x = -1.2 + i * .3, h = .28 + .5 * (1 - Math.abs(i - 4) / 5) * (.8 + .2 * (i % 2)); g.push(put(paint(new THREE.SphereGeometry(.1, 6, 5), GREEN2), { at: [x, 7.92 + h * .5, 0], scale: [.8, h * 5, .5] })); }
    }
    add('paint', g, M);
  }

  // ---- the two gas-style lamp standards before the east side
  for (const s of [-1, 1]) {
    const M = at(s * 3.0, 0, -9.95), p = hi ? [cyl(.3, .32, .1, IRON, 8, 0, .05), lathe([[.24, .1], [.25, .7], [.19, .78], [.21, .85], [.15, .95], [.11, 1.15], [.14, 1.22], [.1, 1.3], [.075, 2.2], [.062, 3.45], [.1, 3.5], [.06, 3.58], [.05, 3.75], [.12, 3.8], [.13, 3.86]], IRON, 12), rod([-.36, 3.4, 0], [.36, 3.4, 0], .02, IRON, .02, 5)] : [cyl(.06, .16, 3.8, IRON, 6, 0, 1.9)];
    if (hi) for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, c = Math.cos(a), z = Math.sin(a); p.push(rod([c * .17, 3.86, z * .17], [c * .3, 4.42, z * .3], .016, IRON, .016, 4), rod([c * .3, 4.42, z * .3], [Math.cos(a + PI / 2) * .3, 4.42, Math.sin(a + PI / 2) * .3], .02, IRON, .02, 4), rod([c * .17, 3.87, z * .17], [Math.cos(a + PI / 2) * .17, 3.87, Math.sin(a + PI / 2) * .17], .016, IRON, .016, 4)); }
    p.push(k.spire(.24, 4.43, 4.68, IRON, 4, .07), lathe([[.07, 4.68], [.09, 4.74], [.05, 4.8], [.07, 4.86], [0, 4.98]], IRON, 8)); add('paint', p, M);
    add('glow', lathe([[.03, 3.95], [.07, 4.05], [.075, 4.2], [.03, 4.3]], 0xffd9a0, 8), M); add('clear', put(k.spire(.2, 3.88, 4.42, 0xdfe8ea, 4, .12), { at: [0, 8.3, 0], rot: [PI, 0, 0] }), M);
  }

  // ---- turn everything onto the map, then the bronze
  const Mx = at(CX, 0, CZ, TURN), parts = {}, mats = k.materials(), extra = []; for (const [s, l] of Object.entries(G)) if (l.length) { for (const g of l) g.applyMatrix4(Mx); if (s === 'stone' || s === 'plain') extra.push({ geo: merge(l), mat: lit(k, mats[s], s, true) }); else parts[s] = l; }
  const bronze = await k.scan(hi ? 'wellington_arch' : 'wellington_arch_far', { rough: .46, metal: .45, color: (x, y, z, c) => { if (!hi) { const l = (c.r + c.g + c.b) / 3; c.setRGB(.06 + l * .3, .058 + l * .28, .05 + l * .24); } else c.setRGB(1.15, 1.2, 1.05); } });
  for (const b of bronze) { // the ragged edge of the scan's roof goes: the plinth above replaces it
    const g = b.geo.index ? b.geo.toNonIndexed() : b.geo.clone(), P = g.attributes.position, keep = []; for (let i = 0; i < P.count; i += 3) { const y = [P.getY(i), P.getY(i + 1), P.getY(i + 2)]; if (Math.max(...y) > 24.2 && Math.min(...y) > 23.5) keep.push(i, i + 1, i + 2); }
    g.setIndex(keep); extra.push({ geo: g, mat: lit(k, b.mat, 'bronze' + detail, false) });
  }
  if (hi) { const w = [torus(.36, .05, 0x3b352c)]; for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; w.push(put(k.paint(new THREE.SphereGeometry(.07, 5, 3), 0x4a4336), { at: [Math.cos(a) * .37, Math.sin(a) * .37, 0], rot: [0, 0, a + 1], scale: [1.8, .7, .9] })); } parts.metal = put(w, { at: [-1.05, 34.3, -1.7], rot: [.3, 1.1, 0] }); }
  return { parts, extra };
}
