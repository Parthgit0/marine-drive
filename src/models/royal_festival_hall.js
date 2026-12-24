// Royal Festival Hall. Built square to its own axes and turned onto the map at the very end: +z looks at the river, +x is the Hungerford Bridge side, -x the Queen Elizabeth Hall side.
export const meta = {
  id: 'royal_festival_hall', name: 'Royal Festival Hall',
  about: 'Built for the 1951 Festival of Britain. The auditorium is lifted above the foyers, and the architects called it the egg in the box.',
  kind: 'landmark', at: [51.5058, -0.1168],
  replaces: [18, 27465],
  // the river terrace with its cafe tables and the raised walk towards the Queen Elizabeth Hall; the plinth of the bust
  solid: [[[28.5, -36.2], [-24.9, -72.8], [-73.5, -1.9], [-53.1, 12.1], [-41.7, 7.8], [-7.8, -41.7], [21.7, -26.3]], [[3.9, 42.9], [3.2, 42.5], [2.8, 43.1], [3.5, 43.6]]],
};
const TURN = Math.atan2(-.8247, -.5655), C = -1.8;
const ST = 0xd9d5c9, ST2 = 0xcdc8ba, PAVE = 0xaaa69a, COP = 0x779a8a, COP2 = 0x668a7a, FR = 0x33433d, TEAL = 0x3f7a73, SLATE = 0x5c6d64, GL = 0x2c4a45, OAK = 0xa06c3f, STEEL = 0xb9bdbb;
const FEST = [0xc23b2e, 0xe0a92e, 0x2f6d9e, 0x3f8a77, 0xe8e2d2];

// ---- Portland stone in big thin modernist slabs, stacked joint over joint, with rain streaks and a soft wash of light after dark
let slab, room, pane, lit;
function mats(k) {
  if (slab) return;
  const T = k.THREE;
  slab = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 });
  slab.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP, gN;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = vec3(dot(position.xz, vec2(-.5655, .8247)), position.y, dot(position.xz, vec2(-.8247, -.5655))); gN = vec3(dot(normal.xz, vec2(-.5655, .8247)), normal.y, dot(normal.xz, vec2(-.8247, -.5655)));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 gP, gN; uniform float uNight;
float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 N = abs(normalize(gN)); vec2 q = N.y > .6 ? gP.xz : N.x > N.z ? gP.zy : gP.xy, sz = N.y > .6 ? vec2(1.2) : vec2(1.5, .8), u = q / sz, f = fract(u), w = fwidth(q);
  float v = clamp(1.15 - max(w.x, w.y) * 9., 0., 1.), v2 = clamp(1.2 - max(w.x, w.y) * 1.6, 0., 1.), j = min(min(f.x, 1. - f.x) * sz.x, min(f.y, 1. - f.y) * sz.y);
  diffuseColor.rgb *= 1. + (gh(vec3(floor(u), 5.)) - .5) * .11 * v2; diffuseColor.rgb *= 1. - (1. - smoothstep(.006, .022, j)) * .34 * v;
  diffuseColor.rgb *= .9 + gn(gP * .4) * .12 + gn(gP * 3.) * .06; if (N.y < .6) diffuseColor.rgb *= .92 + .13 * gn(vec3(gP.x * 2.3, gP.y * .16, gP.z * 2.3)); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { float y = gP.y, e = y > 21. ? 1.25 * exp((21. - y) * .16) : y > 17.6 ? .5 : y > 4.6 ? .85 * exp((4.6 - y) * .1) : .2; totalEmissiveRadiance += diffuseColor.rgb * (y > 21. ? vec3(.62, .78, 1.) : vec3(1., .82, .6)) * e * .42 * uNight * (abs(gN.y) > .6 ? .25 : 1.); }`);
  };
  slab.customProgramCacheKey = () => 'rfh-slab'; slab.name = 'slab';
  room = new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 });
  room.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vec3(1., .84, .6) * mix(.2, .85, uNight);'); };
  room.customProgramCacheKey = () => 'rfh-room'; room.name = 'room'; room.userData.noShadow = true;
  // panes with somebody still at work behind them: dark green glass by day, warm after dusk
  lit = new T.MeshStandardMaterial({ vertexColors: true, roughness: .1, metalness: .2 });
  lit.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .7, .38) * (.35 + vColor.g * 2.2) * uNight;'); };
  lit.customProgramCacheKey = () => 'rfh-lit'; lit.name = 'lit'; lit.userData.noShadow = true;
  pane = new T.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .5, roughness: .04, metalness: .55, depthWrite: false }); pane.name = 'pane'; pane.userData.noShadow = true;
}

// ---- upright block letters, built from strokes on a 0..1 high grid
const LET = {
  R: [.62, [[0, 0], [0, 1], [.38, 1], [.55, .9], [.6, .75], [.55, .6], [.38, .5], [0, .5]], [[.32, .5], [.62, 0]]], O: [.78, [[.39, 1], [.12, .88], [0, .5], [.12, .12], [.39, 0], [.66, .12], [.78, .5], [.66, .88], [.39, 1]]],
  Y: [.66, [[0, 1], [.33, .48], [.33, 0]], [[.66, 1], [.33, .48]]], A: [.7, [[0, 0], [.35, 1], [.7, 0]], [[.13, .32], [.57, .32]]], L: [.5, [[0, 1], [0, 0], [.5, 0]]], F: [.52, [[0, 0], [0, 1], [.52, 1]], [[0, .52], [.44, .52]]],
  E: [.52, [[.52, 0], [0, 0], [0, 1], [.52, 1]], [[0, .52], [.46, .52]]], S: [.56, [[.54, .84], [.42, .98], [.16, .99], [.02, .84], [.05, .62], [.28, .51], [.5, .4], [.55, .18], [.42, .02], [.14, 0], [0, .15]]], T: [.6, [[0, 1], [.6, 1]], [[.3, 1], [.3, 0]]],
  I: [0, [[0, 0], [0, 1]]], V: [.68, [[0, 1], [.34, 0], [.68, 1]]], H: [.62, [[0, 0], [0, 1]], [[.62, 0], [.62, 1]], [[0, .5], [.62, .5]]],
};
function letters(k, text, h, hex, d = .16, gap = .34) {
  const out = [], t = .15; let x = 0;
  for (const c of text) { if (c === ' ') { x += .55; continue; } const [w, ...S] = LET[c]; for (const p of S) for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], dx = b[0] - a[0], dy = b[1] - a[1]; out.push(k.box((Math.hypot(dx, dy) + t * .8) * h, t * h, d, hex, (x + (a[0] + b[0]) / 2) * h, (a[1] + b[1]) / 2 * h, 0, 0, 0, Math.atan2(dy, dx))); } x += w + gap; }
  return k.put(out, { at: [-(x - gap) * h / 2, 0, 0] });
}

const SHOPS = [['BOOKS', 0x2f5f4a], ['NOODLES', 0xb23a2c], ['COFFEE', 0x5b3b28], ['WINE BAR', 0x5a2438], ['TAPAS', 0xc9852a], ['KITCHEN', 0x2c5877], ['PIZZA', 0x2e7a5f], ['ICE CREAM', 0xc76b7e], ['RECORDS', 0x33373d], ['GRILL', 0x8a3322], ['TEA ROOM', 0x4d8a83], ['SOUVENIRS', 0x365a93]];

export async function build(k, detail) {
  mats(k);
  const far = detail > 0, { box, cyl, plate, wallWith, put, copy, rod, skin } = k, P = {}, E = { slab: [], room: [], pane: [], lit: [] };
  const add = (s, ...g) => { (E[s] || (P[s] ??= [])).push(...g.flat(4)); };
  /** block between two corners */
  const B = (s, x0, x1, y0, y1, z0, z1, hex) => add(s, box(x1 - x0, y1 - y0, z1 - z0, hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  /** one flat pane facing +z */
  const quad = (w, h, hex, x, y, z) => k.paint(new k.THREE.PlaneGeometry(w, h), hex, x, y, z);
  /** throws away the triangles that look inwards (-z), which nobody can see */
  const front = g => { const N = g.attributes.normal, keep = []; for (let i = 0; i < N.count; i += 3) if (N.getZ(i) > -.9) keep.push(i, i + 1, i + 2); for (const [n, a] of Object.entries(g.attributes)) { const z = a.itemSize, A = new Float32Array(keep.length * z); keep.forEach((v, j) => { for (let q = 0; q < z; q++) A[j * z + q] = a.array[v * z + q]; }); g.setAttribute(n, new k.THREE.BufferAttribute(A, z)); } return g; };
  /** cheap ball: 80 triangles, or 20 */
  const ball = (r, hex, x, y, z, sx = 1, sy = 1, sz = 1, d = 1) => { const g = new k.THREE.IcosahedronGeometry(r, d); g.scale(sx, sy, sz); g.computeVertexNormals(); return k.paint(g.index ? g.toNonIndexed() : g, hex, x, y, z); };
  const near = far ? () => {} : (f => f());
  /** railing along x from x0 to x1 (placed by at/rot) with slim posts, glass and a hardwood rail */
  const rail = (len, at, ry = 0, h = 1.1) => { if (far) return; const g = [box(len, .07, .11, OAK, 0, h)], m = [], n = Math.max(1, Math.round(len / 1.9)); if (!far) { for (let i = 0; i <= n; i++) m.push(box(.05, h, .07, STEEL, (i / n - .5) * (len - .06), h / 2)); for (const y of [.18, .4, .62, .84]) m.push(box(len, .022, .022, STEEL, 0, y)); } const o = { at, rot: [0, ry, 0] }; add('matte', put(g, o)); if (m.length) add('metal', put(m, o)); };
  /** a stone wall facing +z with windows cut through: ops [{x, y, w, h, box, back, bars}] ; box = depth of a projecting stone surround */
  const face = (w, h, ops, at, ry = 0, hex = ST) => {
    const o = { at, rot: [0, ry, 0] }, S = [], G = [], Q = [], F = [], R = [];
    S.push(put(front(wallWith(w, h, .5, hex, far ? [] : ops.map(q => ({ ...q, rise: 'flat' })))), { at: [0, 0, -.25] }));
    for (const q of ops) {
      const cy = q.y + q.h / 2; if (far) { (k.hash(q.x + at[0], q.y + ry) > .45 ? Q : G).push(box(q.w, q.h, .06, q.glass ?? GL, q.x, cy, .03)); continue; }
      const nb = q.bars ?? 1, big = q.w > 6, nr = big ? 4 : 1; for (let i = 0; i < nb; i++) for (let j = 0; j < nr; j++) { const v = k.hash(i + q.x * 3.1 + at[0], j + q.y * 1.7 + ry * 5), c = new k.THREE.Color(q.glass ?? GL).lerp(new k.THREE.Color(v > .5 ? 0x86b0a6 : 0x1c302d), big ? .1 + v * .4 : v * .35); (k.hash(big ? j * 7 + ry : q.x + at[2], big ? Math.floor(i / 2) : q.y + ry * 3) > .4 ? Q : G).push(quad(q.w / nb + .02, q.h / nr + .02, c.getHex(), q.x + ((i + .5) / nb - .5) * q.w, q.y + (j + .5) * q.h / nr, -.36)); if (!big && v > .66) R.push(quad(q.w / nb - .08, q.h * (.2 + v * .35), 0xd5cdb8, q.x + ((i + .5) / nb - .5) * q.w, q.y + q.h * (1 - (.2 + v * .35) / 2), -.32)); }
      if (big) for (let j = 1; j < 4; j++) F.push(box(q.w, .06, .1, FR, q.x, q.y + q.h * j / 4, -.29));
      if (q.box) { const d = q.box, t = .13; S.push(box(q.w + t * 2, t, d, ST, q.x, q.y + q.h + t / 2, d / 2 - .1), box(q.w + t * 2, t, d, ST2, q.x, q.y - t / 2, d / 2 - .1), box(t, q.h, d, ST, q.x - q.w / 2 - t / 2, cy, d / 2 - .1), box(t, q.h, d, ST, q.x + q.w / 2 + t / 2, cy, d / 2 - .1)); }
      else S.push(box(q.w + .2, .1, .5, ST2, q.x, q.y - .05, -.12));
      if (q.panel) R.push(quad(q.w, q.panel, q.col ?? TEAL, q.x, q.y + q.panel / 2, -.29));
      const n = q.bars ?? 1; for (let i = 0; i <= n; i++) F.push(box(.07, q.h, .1, FR, q.x + (i / n - .5) * (q.w - .07), cy, -.29)); for (const y of [q.y + .035, q.y + q.h - .035, ...(q.panel ? [q.y + q.panel] : []), ...(q.trans ? [q.y + q.trans] : [])]) F.push(box(q.w, .07, .1, FR, q.x, y, -.29));
    }
    add('slab', put(S, o)); add('glass', put(G, o)); add('lit', put(Q, o)); if (F.length) add('paint', put(F, o)); if (R.length) add('matte', put(R, o));
  };

  // ======== heights: riverside walk 0, terrace 4.6, great windows 9.7, roof terrace 17.6, top storey 21.2, vault 22.4 to 28
  const T1 = 4.6, F2 = 9.7, RT = 17.6, TOP = 21.2, X0 = -38.8, X1 = 37.2, ZF = 38, ZM = 5, ZB = -42, RX0 = -33.6, RX1 = 30.9, G0 = C - 26, G1 = C + 26;

  // ======== the main box. Cores first, then real walls hung on them
  B('slab', X0 + .5, G0, 0, RT - .5, ZM + .5, ZF - .5, ST2); B('slab', G1, X1 - .5, 0, RT - .5, ZM + .5, ZF - .5, ST2); B('slab', G0, G1, 0, RT - .5, ZM + .5, 27.4, ST2);
  B('slab', RX0 + .5, RX1 - .5, 0, RT - .5, ZB + .5, ZM + .5, ST2);
  B('slab', X0 - .15, X1 + .15, RT - .5, RT, ZM - .15, ZF + .15, ST); B('slab', RX0 - .15, RX1 + .15, RT - .5, RT, ZB - .15, ZM - .15, ST);

  // river front: two stone wings with a chequer of deep little windows
  const wing = (x0, x1, dir) => { const w = x1 - x0, ops = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) ops.push({ x: (c - 1.5) * w / 4.3, y: 1.1 + r * 2.95, w: 1.35, h: 1.75, box: .55, panel: .5, col: (r + c) % 3 ? TEAL : 0xc9a04a }); face(w, RT - .5 - T1, ops, [(x0 + x1) / 2, T1, ZF]); };
  wing(X0, G0 - .9, -1); wing(G1 + .9, X1, 1);
  // the great stone picture frame round the glass
  const ZG = ZF + 1.6; B('slab', G0 - .9, G0, T1, RT, ZF - 1, ZG, ST); B('slab', G1, G1 + .9, T1, RT, ZF - 1, ZG, ST); B('slab', G0, G1, 15.9, RT, ZF - 1, ZG, ST); B('slab', G0 - 1, G1 + 1, RT, RT + .12, ZF - 1.1, ZG + .12, ST2);
  B('slab', G0, G1, F2 - .75, F2, 27.4, ZG + 1.1, ST); // first floor and its balcony
  rail(G1 - G0, [C, F2, ZG + 1]);
  // foyers behind the glass
  const inside = () => {
    B('room', G0, G1, T1, T1 + .06, 27.4, ZG - 2.6, 0x7a5a45); B('room', G0, G1, F2, F2 + .05, 27.4, ZG - .4, 0x6d3f35); B('room', G0, G1, T1, F2 - .75, 27.4, 27.6, OAK); B('room', G0, G1, F2, 15.9, 27.4, 27.6, 0xb98a58);
    B('room', G0, G1, F2 - .85, F2 - .75, 27.6, ZG - 2.6, 0xcfc6b2); B('room', G0, G1, 15.8, 15.92, 27.6, ZG - .5, 0xd8cfba);
    if (far) return;
    for (let i = 0; i < 13; i++) { const x = G0 + (i + .5) * 4; B('room', x - .06, x + .06, T1, F2 - .8, 27.6, 27.75, 0x6f4526); B('room', x - 1.6, x + 1.6, F2 + .9, 15, 27.6, 27.7, [0x8c5a35, 0xa9743f, 0x3f6d68][i % 3]); for (const z of [30.4, 33.2]) add('glow', cyl(.16, .16, .05, 0xffdfa8, 6, x, F2 - .87, z), cyl(.16, .16, .05, 0xffdfa8, 8, x + 2, 15.77, z)); add('glow', ball(.26, 0xffcf8c, x, 12.9, 36.6, 1, .7)); add('metal', box(.03, 2.7, .03, 0x8a7a5a, x, 14.5, 36.6)); }
    for (let i = 0; i < 26; i++) { const x = G0 + 1 + i * 1.95 + k.hash(i, 3), z = 34 + k.hash(i, 4) * 4, y = i % 3 ? F2 : T1, c = [0x34404a, 0x8b3c33, 0x3c5a48, 0xb59a6b, 0x25282d][i % 5], zz = i % 3 ? z : z - 3.5; add('room', cyl(.2, .13, 1.45, c, 7, x, y + .76, zz), ball(.13, [0xb98a6b, 0x7c5238, 0xd2a486][i % 3], x, y + 1.62, zz, 1, 1.1, 1, 0)); }
    // the open stair climbing across the foyer
    for (let i = 0; i < 26; i++) { const f = i / 26; add('room', box(.42, .12, 2.4, 0xd9cdb4, C - 5.5 + i * .42, T1 + .2 + f * (F2 - T1 - .4), 30)); }
  }; inside();
  // columns and glass
  for (let i = 0; i <= 13; i++) { const x = G0 + i * 4; if (i && i < 13) add('plain', cyl(.24, .24, F2 - .75 - T1, 0xd4d0c4, far ? 5 : 12, x, (T1 + F2 - .75) / 2, ZG - .5)); }
  const zl = ZG - 2.6, zu = ZG - .4; add('pane', box(G1 - G0, F2 - .75 - T1, .03, 0x5c9a86, C, (T1 + F2 - .75) / 2, zl), box(G1 - G0, 15.9 - F2, .03, 0x5c9a86, C, (F2 + 15.9) / 2, zu));
  near(() => { for (let i = 0; i <= 26; i++) { const x = G0 + i * 2, m = i % 2 === 0; add('paint', box(m ? .13 : .07, 15.9 - F2, m ? .34 : .14, FR, x, (F2 + 15.9) / 2, zu + .05), box(.08, F2 - .75 - T1, .14, FR, x, (T1 + F2 - .75) / 2, zl + .03)); if (i < 26) { add('paint', box(1.93, .72, .06, i % 13 === 6 ? 0xc9a04a : TEAL, x + 1, F2 + .36, zu + .03)); } } for (const [y, z] of [[F2 + .75, zu], [14.2, zu], [15.85, zu], [T1 + .06, zl], [T1 + 2.5, zl]]) add('paint', box(G1 - G0, .09, .16, FR, C, y, z + .04)); });

  // name in letters a metre high on the stone band
  add('glow', put(letters(k, 'ROYAL FESTIVAL HALL', 1.02, 0xc4402f, .2), { at: [C, 16.24, ZG + .16] }));

  // ======== flanks. Front part: a tall stair window between small ones. Back part: egg-crate boxes over a green slate base
  for (const s of [1, -1]) {
    const ry = s * Math.PI / 2, x = s > 0 ? X1 : X0, xr = s > 0 ? RX1 : RX0, L = ZF - ZM, ops = [], zc = (ZF + ZM) / 2, u = z => s > 0 ? -(z - zc) : z - zc;
    ops.push({ x: u(zc - 2), y: 1, w: 12, h: 11, bars: 8, panel: 1, }); for (let r = 0; r < 4; r++) for (const z of [ZF - 3, ZF - 6.2, ZM + 2.8, ZM + 5.8]) ops.push({ x: u(z), y: 1.1 + r * 2.95, w: 1.35, h: 1.75, box: .5, panel: .5, col: r % 2 ? TEAL : 0x8fb0b8 });
    face(L, RT - .5 - T1, ops, [x, T1, zc], ry);
    face(L, T1, [0, 1, 2, 3, 4].map(i => ({ x: (i - 2) * 6.2, y: .5, w: 4.6, h: 2.9, bars: 3 })), [x + s * .1, 0, zc], ry, SLATE); B('slab', Math.min(x, x + s * .5), Math.max(x, x + s * .5), T1 - .35, T1, ZM, ZF, ST);
    // back part
    const LB = ZM - ZB, zb = (ZM + ZB) / 2, bx = [], cols = [0xb9553f, 0xd3a640, 0x3f7a9a, 0x4d8f82, 0xe3dccb]; for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) bx.push({ x: (c - 4) * 3.05, y: .85 + r * 2.95, w: 2.3, h: 2.05, box: 1.05, bars: 2, panel: .6, col: cols[Math.floor(k.hash(r * 9 + c, s + 5) * 5)] });
    for (const e of [-1, 1]) for (let r = 0; r < 4; r++) bx.push({ x: e * 19.6, y: 1.3 + r * 2.95, w: 1, h: 1, box: .3 });
    face(LB, RT - .5 - T1, bx, [xr, T1, zb], ry);
    face(LB, T1, [0, 1, 2, 3, 4, 5, 6].map(i => ({ x: (i - 3) * 6.4, y: i % 3 === 1 ? .05 : .7, w: 4.8, h: i % 3 === 1 ? 3.2 : 2.5, bars: 4, trans: 2.3 })), [xr + s * .1, 0, zb], ry, SLATE); B('slab', Math.min(xr, xr + s * .9), Math.max(xr, xr + s * .9), T1 - .35, T1, ZB, ZM - .2, ST);
  }
  // step in the plan where the 1965 front block is wider than the first hall behind it
  B('slab', X0, RX0, 0, RT - .5, ZM - .02, ZM + .5, ST); B('slab', RX1, X1, 0, RT - .5, ZM - .02, ZM + .5, ST);

  // ======== the Belvedere Road front: entrance under a long canopy, ribbon windows, and a tall central window
  { const w = RX1 - RX0, cx = (RX0 + RX1) / 2, ops = []; for (let r = 0; r < 4; r++) for (const e of [-1, 1]) for (let i = 0; i < 3; i++) ops.push({ x: e * (13.8 + i * 6.3), y: 1.1 + r * 2.95, w: 5.4, h: 1.7, bars: 4, box: .3 }); ops.push({ x: 0, y: 1, w: 17, h: 11, bars: 10, panel: 1 });
    face(w, RT - .5 - T1, ops, [cx, T1, ZB], Math.PI); face(w, T1, [{ x: 0, y: .05, w: 18, h: 3.3, bars: 12, trans: 2.4, glass: 0x4f6a5c }, ...[-1, 1].flatMap(e => [0, 1, 2].map(i => ({ x: e * (13.8 + i * 6.3), y: .7, w: 5, h: 2.5, bars: 4 })))], [cx, 0, ZB - .1], Math.PI, SLATE);
    B('slab', cx - 13, cx + 13, 3.75, 4.35, ZB - 6.4, ZB, ST); B('paint', cx - 13.06, cx + 13.06, 3.9, 4.2, ZB - 6.46, ZB - 6.3, TEAL); B('room', cx - 12.6, cx + 12.6, 3.7, 3.77, ZB - 6, ZB - .4, 0xd8cfba);
    near(() => { for (let i = 0; i < 8; i++) for (const z of [1.8, 4.4]) add('glow', cyl(.2, .2, .06, 0xffe2b0, 10, cx - 11.4 + i * 3.26, 3.68, ZB - z)); for (const e of [-9, 0, 9]) add('metal', rod([cx + e, 4.3, ZB - 5.4], [cx + e, 8.4, ZB - .1], .05, STEEL)); });
    add('glow', put(letters(k, 'ROYAL FESTIVAL HALL', .95, 0xc4402f, .16), { at: [cx, 4.5, ZB - 6], rot: [0, Math.PI, 0] })); }

  // the way in: four pairs of oak-framed glass doors with a mat, under the canopy
  near(() => { const cx = (RX0 + RX1) / 2, g = [], m = [], r = [], o = { at: [cx, 0, ZB - .1], rot: [0, Math.PI, 0] };
    for (let i = 0; i < 4; i++) { const c = (i - 1.5) * 3; for (const e of [-1, 1]) { const x = c + e * .72; for (const q of [-1, 1]) g.push(box(.1, 2.3, .1, OAK, x + q * .64, 1.2, -.2)); g.push(box(1.38, .14, .1, OAK, x, 2.3, -.2), box(1.38, .24, .1, OAK, x, .17, -.2)); r.push(quad(1.2, 1.95, 0x9a7a50, x, 1.26, -.215), quad(1.2, .5, 0xcbb081, x, 1.98, -.205)); m.push(cyl(.02, .02, 1.1, STEEL, 6, c + e * .14, 1.25, -.09)); } g.push(box(.14, 2.45, .16, FR, c - 1.5, 1.22, -.2)); }
    g.push(box(.14, 2.45, .16, FR, 6, 1.22, -.2), box(12.2, .16, .2, FR, 0, 2.47, -.2)); add('matte', put(g, o), put(box(12, .03, 1.9, 0x34383a, 0, .015, 1.1), o)); add('metal', put(m, o)); add('room', put(r, o)); });

  // ======== top storey, set back behind a roof terrace: thin columns, long glass, a flat white slab that oversails
  const S0 = X0 + 5.5, S1 = X1 - 5.5, SZ = ZF - 5.5, SB = ZB + 3.5, SX0 = RX0 + 3.6, SX1 = RX1 - 3.6;
  B('glass', S0, S1, RT, TOP - .4, ZM + 4, SZ, GL); B('glass', SX0, SX1, RT, TOP - .4, SB, ZM + 4, GL);
  { const strip = (n, f) => { for (let i = 0; i < n; i++) if (k.hash(Math.floor(i / 2), n) > .3) f(i); }, h = TOP - .4 - RT, y = RT + h / 2, a = (S1 - S0) / 24, b = (SX1 - SX0) / 20; strip(24, i => add('lit', box(a, h, .02, GL, S0 + (i + .5) * a, y, SZ + .01))); strip(20, i => add('lit', box(b, h, .02, GL, SX0 + (i + .5) * b, y, SB - .01))); for (const e of [0, 1]) { strip(8, i => add('lit', box(.02, h, 2.9, GL, e ? S1 + .01 : S0 - .01, y, ZM + 5.45 + i * 2.9))); strip(18, i => add('lit', box(.02, h, 2.5, GL, e ? SX1 + .01 : SX0 - .01, y, SB + 1.3 + i * 2.5))); } }
  B('slab', S0 - 2, S1 + 2, TOP - .4, TOP, ZM + 2, SZ + 2.4, ST); B('slab', SX0 - 1.6, SX1 + 1.6, TOP - .4, TOP, SB - 1.6, ZM + 2, ST);
  near(() => {
    for (let i = 0; i <= 24; i++) { const x = S0 + (S1 - S0) * i / 24; add('paint', box(.09, TOP - .4 - RT, .12, FR, x, (RT + TOP - .4) / 2, SZ + .04)); if (i % 3 === 0) add('plain', cyl(.11, .11, TOP - .4 - RT, 0xe2dfd4, 8, x, (RT + TOP - .4) / 2, SZ + 1.9)); }
    add('paint', box(S1 - S0, .5, .1, TEAL, (S0 + S1) / 2, RT + .25, SZ + .02), box(S1 - S0, .09, .13, FR, (S0 + S1) / 2, RT + 2.5, SZ + .03));
    for (const s of [0, 1]) for (let i = 0; i <= 18; i++) { const z = SB + (ZM - SB + 3) * i / 18; add('paint', box(.12, TOP - .4 - RT, .09, FR, s ? SX1 + .04 : SX0 - .04, (RT + TOP - .4) / 2, z)); if (i < 9) add('paint', box(.12, TOP - .4 - RT, .09, FR, s ? S1 + .04 : S0 - .04, (RT + TOP - .4) / 2, ZM + 4 + i * 2.9)); }
    for (let i = 0; i <= 20; i++) add('paint', box(.09, TOP - .4 - RT, .12, FR, SX0 + (SX1 - SX0) * i / 20, (RT + TOP - .4) / 2, SB - .04));
  });
  rail(X1 - X0, [(X0 + X1) / 2, RT, ZF - .1]); rail(ZF - ZM, [X1 - .15, RT, (ZF + ZM) / 2], Math.PI / 2); rail(ZF - ZM, [X0 + .15, RT, (ZF + ZM) / 2], Math.PI / 2); rail(ZM - ZB, [RX1 - .15, RT, (ZM + ZB) / 2], Math.PI / 2); rail(ZM - ZB, [RX0 + .15, RT, (ZM + ZB) / 2], Math.PI / 2); rail(RX1 - RX0, [(RX0 + RX1) / 2, RT, ZB + .15]);

  // ======== the auditorium: a stone box under a shallow copper vault
  const A0 = -21.1, A1 = 17.2, AC = (A0 + A1) / 2, HW = (A1 - A0) / 2, AZ0 = -33.2, AZ1 = 25.2, SP = 22.6, RISE = 5.3, n = far ? 12 : 32, R = (HW * HW + RISE * RISE) / (2 * RISE), am = Math.asin(HW / R), arc = (r, i, over = 0) => { const a = (i / n * 2 - 1) * (am + over); return [AC + Math.sin(a) * r, SP + RISE - R + Math.cos(a) * r]; };
  const gable = [[A1, TOP], ...Array.from({ length: n + 1 }, (_, i) => arc(R, n - i)), [A0, TOP]];
  add('slab', put(plate(gable.reverse(), AZ1 - AZ0, ST), { at: [0, 0, (AZ0 + AZ1) / 2] }));
  const DULL = new k.THREE.Color(0x5d5c48), OV = .035, Z0 = AZ0 - .9, Z1 = AZ1 + 1.3, strip = (r0, r1, z0, z1, hex, slot) => { const a = Array.from({ length: n + 1 }, (_, i) => arc(r1, i, OV)), b = Array.from({ length: n + 1 }, (_, i) => arc(r0, i, OV)), g = []; const q = (l, z) => l.map(p => [...p, z]); g.push(skin([q(a, z1), q(a, z0)], hex), skin([q(b, z0), q(b, z1)], hex), skin([q(b, z1), q(a, z1)], hex), skin([q(a, z0), q(b, z0)], hex)); for (const i of [0, n]) { const e = [[...b[i], z0], [...b[i], z1]], f = [[...a[i], z0], [...a[i], z1]]; g.push(skin(i ? [f, e] : [e, f], hex)); } add(slot, g); };
  const bays = far ? 1 : 20; strip(R + .12, R + .5, Z0, Z1, COP, 'plain'); if (!far) for (let i = 0; i < bays; i++) { const a = Z0 + (Z1 - Z0) * i / bays, b = Z0 + (Z1 - Z0) * (i + 1) / bays, q = z => Array.from({ length: n + 1 }, (_, j) => [...arc(R + .52, j, OV), z]); add('plain', k.shade(skin([q(b), q(a)], COP), (x, y, z, c) => { const f = Math.abs(x - AC) / HW; c.multiplyScalar(.93 + k.hash(i, 2) * .13); c.lerp(DULL, Math.max(0, f - .55) * .5 * k.hash(Math.round(x * 3), i) + k.hash(i, 8) * .1); })); }   // copper sheet, bay by bay, browner towards the gutters
  strip(R + .04, R + .4, Z1, Z1 + .16, ST, 'plain'); strip(R + .04, R + .4, Z0 - .16, Z0, ST, 'plain');   // white edge that draws the curve
  near(() => { for (let i = 1; i < 20; i++) { const z = Z0 + (Z1 - Z0) * i / 20; strip(R + .5, R + .6, z - .05, z + .05, COP2, 'plain'); } });
  // clerestory that follows the curve, front and back
  near(() => { for (const [z, s] of [[AZ1, 1], [AZ0, -1]]) for (let i = -9; i <= 9; i++) { const x = AC + i * 1.75, a = Math.asin((x - AC) / R), y = SP + RISE - R + Math.cos(a) * R; if (y - TOP < 2.4) continue; const h = Math.min(2.2, y - TOP - 1.5); add('lit', box(1.2, h, .1, GL, x, y - .75 - h / 2, z + s * .03)); for (const e of [-1, 1]) add('slab', box(.16, h + .3, .55, ST, x + e * .72, y - .75 - h / 2, z + s * .22)); add('slab', box(1.6, .14, .55, ST2, x, y - .75 - h - .1, z + s * .22)); } });
  // vents and lift heads on the flat roofs
  for (const [x, z, w, d, h] of [[-27, -20, 4, 7, 2.2], [23.6, -24, 4, 6, 2], [24, 12, 5, 7, 2.4], [-28, 14, 5, 6, 2.4]]) { B('plain', x - w / 2, x + w / 2, TOP, TOP + h, z - d / 2, z + d / 2, 0xbab6aa); near(() => { for (let i = 0; i < 6; i++) B('metal', x - w / 2 - .06, x + w / 2 + .06, TOP + .4 + i * .26, TOP + .5 + i * .26, z - d / 2 + .5, z + d / 2 - .5, 0x8c9290); }); }

  // ======== the river terrace, with shops and cafes in the front of it
  const W0 = -46, W1 = 40, Q0 = -39, Q1 = 33, ZT = 57.4, ZS = 47;
  const BAY = (Q1 - Q0) / 12;
  B('slab', Q0, Q1, T1 - .5, T1, 50.4, ZT, PAVE); B('slab', W0, W1, T1 - .5, T1, ZF - .5, 50.4, PAVE); B('slab', W0, X0, T1 - .5, T1, 8, ZF - .5, PAVE); B('slab', Q0 - .1, Q1 + .1, T1 - .72, T1 + .02, ZT, ZT + .22, ST);
  B('slab', W0 + .8, W1 - .1, 0, T1 - .5, ZF - .5, 50.2, SLATE); B('slab', W0 + .8, X0, 0, T1 - .5, 8.1, ZF - .5, SLATE); B('slab', Q0, Q0 + .4, 0, T1 - .5, 50.2, ZT - .2, ST); B('slab', Q1 - .4, Q1, 0, T1 - .5, 50.2, ZT - .2, ST);
  // side wall of the terrace towards the Queen Elizabeth Hall: windows in green slate
  face(50.4 - 8, T1 - .5, [0, 1, 2, 3, 4, 5].map(i => ({ x: (i - 2.5) * 6.8, y: .8, w: 4.6, h: 2.2, bars: 3 })), [W0 + .1, 0, 29.2], -Math.PI / 2, SLATE);
  B('room', Q0 + .4, Q1 - .4, .02, .17, 50.2, 55.4, 0x8a6a4c); B('room', Q0 + .4, Q1 - .4, T1 - .6, T1 - .5, 50.2, ZT - .1, 0xd9cfb8);
  add('pane', box(Q1 - Q0 - .8, T1 - .5, .03, 0x7fa296, (Q0 + Q1) / 2, (T1 - .5) / 2, 55.4));
  for (let i = 0; i < 12; i++) {
    const x = Q0 + (i + .5) * BAY, col = SHOPS[i][1], c = new k.THREE.Color(col).lerp(new k.THREE.Color(0xe6d6b8), .45).getHex(); B('room', x - BAY / 2, x + BAY / 2, .05, T1 - .55, 50.2, 50.35, c);
    B('paint', x - BAY / 2 + .2, x + BAY / 2 - .2, 3.02, 3.72, 55.42, 55.62, col); if (far) continue;
    B('room', x - BAY / 2 - .08, x + BAY / 2 * -1 + .08, .05, T1 - .55, 50.3, 55.3, 0xcfc2a6); add('plain', cyl(.2, .2, T1 - .7, 0xd6d2c6, 14, x - BAY / 2, (T1 - .7) / 2, 56.6));
    for (const e of [-3, -1.05, 1.05, 3]) B('paint', x + e * .95 - .04, x + e * .95 + .04, .02, T1 - .5, 55.34, 55.5, FR); B('paint', x - 1, x + 1, 2.4, 2.48, 55.34, 55.5, FR); for (const e of [-1, 1]) { B('paint', x + e * 2 - .95, x + e * 2 + .95, .02, .5, 55.34, 55.48, col); add('metal', box(.03, .9, .05, STEEL, x + e * .09, 1.15, 55.54)); }
    if (i % 4 === 0) for (let r = 0; r < 4; r++) { B('room', x - 2.5, x + 2.5, .5 + r * .62, .54 + r * .62, 50.4, 50.75, 0x6b4a30); for (let j = 0; j < 16; j++) { const h = .3 + k.hash(j, r + i) * .2; B('room', x - 2.4 + j * .3, x - 2.4 + j * .3 + .2, .54 + r * .62, .54 + r * .62 + h, 50.42, 50.7, [0xb5452f, 0x2f5f7a, 0xd8b04a, 0xe0d8c4, 0x3c6a50][Math.floor(k.hash(j + 7, r + i) * 5)]); } }
    else { B('room', x - 2.3, x + 1.4, .05, 1.1, 51.2, 51.8, 0x6b4a30); B('room', x - 2.35, x + 1.45, 1.1, 1.16, 51.1, 51.9, 0xe6ddc8); for (let j = 0; j < 7; j++) add('room', cyl(.05, .06, .34, [0x2f5f4a, 0xb58a3a, 0x7a2f2a][j % 3], 6, x - 2 + j * .5, 1.9, 50.5)); B('room', x - 2.3, x + 1.4, 1.68, 1.73, 50.4, 50.7, 0x6b4a30); }
    for (const e of [-1.6, 0, 1.6]) { add('glow', ball(.16, 0xffd08a, x + e, 2.75, 53.4, 1, .8, 1, 0)); add('room', box(.02, 1.3, .02, 0x2a2a2a, x + e, 3.5, 53.4)); }
    if (i % 3 === 1) { const g = skin([[[x - 2.7, 2.75, 59.1], [x + 2.7, 2.75, 59.1]], [[x - 2.7, 3.75, ZT + .2], [x + 2.7, 3.75, ZT + .2]]], col); add('cloth', g, box(5.4, .24, .03, col, x, 2.64, 59.1), skin([[[x + 2.7, 2.74, 59.1], [x - 2.7, 2.74, 59.1]], [[x + 2.7, 3.72, ZT + .2], [x - 2.7, 3.72, ZT + .2]]], 0xd8d0bd)); for (let j = 0; j < 6; j++) add('cloth', skin([[[x - 2.7 + j * .9, 2.765, 59.1], [x - 2.25 + j * .9, 2.765, 59.1]], [[x - 2.7 + j * .9, 3.765, ZT + .2], [x - 2.25 + j * .9, 3.765, ZT + .2]]], 0xeae3d2)); }
  }
  // stairs up to the terrace at both ends, and one at the back by the Queen Elizabeth Hall
  const flight = (x0, x1, zTop, dir) => { const N = far ? 7 : 28, d = 10.6 / N; for (let i = 0; i < N; i++) { const y = T1 * (1 - (i + 1) / (N + 1)), z = zTop + dir * i * d; B('slab', x0 + .06, x1 - .06, 0, y, Math.min(z, z + dir * d), Math.max(z, z + dir * d), i % 2 ? PAVE : ST2); }
    for (const x of [x0 + .15, x1 - .15]) { const a = dir > 0 ? 0 : Math.PI, pts = [[0, 0], [10.8, 0], [10.8, .35], [0, T1 + .3]]; add('slab', put(plate(pts, .3, ST), { at: [x, 0, zTop], rot: [0, -Math.PI / 2 * dir, 0] })); near(() => { for (const h of [.95]) add('matte', rod([x, T1 + .3 + h, zTop], [x, .3 + h, zTop + dir * 10.7], .035, OAK)); for (let j = 0; j <= 7; j++) add('metal', rod([x, T1 * (1 - j / 7) + .25, zTop + dir * 10.7 * j / 7], [x, T1 * (1 - j / 7) + 1.25, zTop + dir * 10.7 * j / 7], .025, STEEL)); }); } };
  flight(W0, Q0, 50.4, 1); flight(Q1, W1, 50.4, 1); flight(W0, X0 - .6, 8, -1);
  rail(Q1 - Q0, [(Q0 + Q1) / 2, T1, ZT + .1]); rail(42.4, [W0 + .15, T1, 29.2], Math.PI / 2); rail(12.4, [W1 - .15, T1, 44.2], Math.PI / 2); for (const x of [Q0 + .1, Q1 - .1]) rail(7, [x, T1, 53.9], Math.PI / 2);

  // ======== life on the terrace: parasols, tables, planters, festival pennants
  const table = (x, y, z, c, para) => { const g = [cyl(.4, .4, .04, 0xd9d4c6, 10, x, y + .73, z), cyl(.03, .03, .84, STEEL, 5, x, y + .3, z)]; for (let j = 0; j < 3; j++) { const a = j * 2.1 + x, cx = x + Math.cos(a) * .72, cz = z + Math.sin(a) * .72; g.push(box(.4, .04, .4, c, cx, y + .45, cz, 0, -a), box(.04, .42, .4, c, cx + Math.cos(a) * .19, y + .7, cz + Math.sin(a) * .19, 0, -a), box(.05, .56, .05, FR, cx + .15, y + .16, cz + .13), box(.05, .56, .05, FR, cx - .15, y + .16, cz - .13)); } if (para) { add('metal', cyl(.025, .025, 2.4, STEEL, 5, x, y + 1.2, z)); const t = new k.THREE.ConeGeometry(1.35, .5, 8).toNonIndexed(), b = new k.THREE.ConeGeometry(1.34, .48, 8).toNonIndexed(); b.scale(1, 1, 1); g.push(k.paint(t, c, x, y + 2.45, z)); for (let e = 0; e < 8; e++) { const a = (e + .5) * Math.PI / 4; g.push(box(.98, .14, .02, c, x + Math.sin(a) * 1.24, y + 2.15, z + Math.cos(a) * 1.24, 0, a)); } } add('matte', g); };
  near(() => {
    for (let i = 0; i < 15; i++) table(Q0 + 3 + i * 4.75, T1, 54.9 - (i % 2) * 2.6, FEST[i % 5], i % 2 === 0);
    for (let i = 0; i < 16; i++) { const x = Q0 + 2 + i * 4.52; if (i % 4 !== 0) table(x, .12, 59.9, FEST[(i * 2 + 1) % 5], false); }
    for (let i = 0; i < 9; i++) { const x = Q0 + 1.8 + i * 8.55; add('plain', k.rbox ? k.rbox(2.6, .6, .6, .05, 0xb9b4a7, x, .3, 61.3) : box(2.6, .6, .6, 0xb9b4a7, x, .3, 61.3)); for (let j = 0; j < 6; j++) add('leaf', ball(.3 + k.hash(j, i) * .1, [0x4c6b34, 0x5d7a3c, 0x3f5c30][j % 3], x - 1.02 + j * .41, .74 + k.hash(i, j) * .1, 61.3 + (k.hash(j, i + 20) - .5) * .16)); }
  });
  for (let i = 0; i < 8; i++) { const x = C + (i < 4 ? -1 : 1) * (14 + (i % 4) * 6.6), z = ZT - .35, /* none in the middle, where they would cross the name */ y1 = T1 + 7.4, w = 2.2, c = FEST[i % 5]; add('metal', cyl(.035, .06, 7.4, 0xdfe1de, far ? 4 : 8, x, T1 + 3.7, z)); if (!far) add('gold', ball(.09, 0xd9b04a, x, y1 + .06, z, 1, 1, 1, 0)); const m = far ? 2 : 9, r = [0, 1].map(v => Array.from({ length: m }, (_, j) => { const f = j / (m - 1); return [x + .05 + f * w, y1 - .15 - 1.15 * (v ? f * .5 : 1 - f * .5) + (v ? 0 : 0), z + Math.sin(f * 5 + i) * .16 * f]; })); const up = [r[0], r[1]].map((q, v) => q.map((p, j) => { const f = j / (m - 1); return [p[0], y1 - (v ? .1 + f * .55 : 1.3 - f * .55), p[2]]; })); add('cloth', skin(up, c), skin([[...up[1]], [...up[0]]], c)); }

  // ======== small lamps along the river edge of the terrace and under it
  near(() => { for (let i = 0; i <= 24; i++) add('glow', box(.5, .06, .1, 0xffd9a0, Q0 + 1 + i * 2.9, T1 - .56, ZT - .3)); });

  // ======== shop signs, one picture for all twelve
  const extra = [];
  { const g = []; SHOPS.forEach((s, i) => { const c = k.card(3.3, .6, Q0 + (i + .5) * BAY, 3.37, 55.64), u = c.attributes.uv; const cc = i % 3, rr = Math.floor(i / 3); for (let j = 0; j < u.count; j++) u.setXY(j, (cc + u.getX(j)) / 3, 1 - (rr + 1 - u.getY(j)) / 4); g.push(c.index ? c.toNonIndexed() : c); });
    const draw = (c, w, h) => SHOPS.forEach((s, i) => { const x = i % 3 * w / 3, y = Math.floor(i / 3) * h / 4; c.fillStyle = '#' + s[1].toString(16).padStart(6, '0'); c.fillRect(x, y, w / 3, h / 4); c.fillStyle = '#f6eedc'; c.font = `600 ${h / 4 * .62}px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s[0], x + w / 6, y + h / 8 + 3, w / 3 - 20); });
    if (!far) extra.push(k.decal(k.merge(g), 1536, 372, draw, { glow: 1, key: 'rfh-shops' })); }

  // ======== Nelson Mandela by Ian Walters, on his plinth beside the west wall
  near(() => {
    const x = 33.6, z = -27.1, br = 0x4a3524; B('plain', x - .4, x + .4, 0, 1.75, z - .4, z + .4, 0x8f8c84);
    // half-widths, half-depths and centres of the slices, then features pushed in and out of the face: a = 0 looks forward
    const cut = [[0, .33, .18, 0], [.03, .4, .215, 0], [.1, .44, .235, 0], [.2, .45, .235, 0], [.28, .44, .22, -.005], [.34, .385, .195, -.01], [.385, .29, .172, -.01], [.425, .195, .152, -.005], [.465, .145, .138, .005], [.51, .127, .13, .015], [.56, .124, .132, .025], [.592, .13, .15, .042], [.615, .138, .172, .05], [.64, .147, .186, .048], [.665, .154, .19, .046], [.69, .159, .193, .044], [.715, .163, .196, .042], [.74, .167, .198, .04], [.765, .17, .199, .037], [.79, .172, .2, .034], [.815, .173, .2, .031], [.84, .174, .2, .028], [.865, .175, .2, .025], [.89, .175, .2, .022], [.92, .175, .2, .018], [.955, .173, .199, .012], [.99, .168, .194, .006], [1.03, .156, .182, 0], [1.065, .136, .16, -.004], [1.095, .104, .124, -.006], [1.115, .06, .075, -.006], [1.122, .001, .001, -.006]];
    const bump = (a, y, a0, y0, wa, wy, h) => h * Math.exp(-(((Math.abs(a) - a0) / wa) ** 2) - ((y - y0) / wy) ** 2), NS = 44;
    const line = a => .955 + .02 * Math.cos(a * 2) - .2 * Math.min(1, Math.max(0, (Math.abs(a) - .95) / .35)), hair = (a, y) => y > line(a) && y > .66;
    const push = (a, y) => y < .42 ? .009 * Math.sin(a * 7 + y * 16) * Math.sin(Math.min(1, y / .3) * 2.6) - bump(a, y, 0, .2, .7, .13, .022) - bump(a, y, 0, .18, .05, .16, .008) : y < .58 ? bump(a, y, .55, .5, .16, .05, .008) : bump(a, y, 0, .765, .13, .03, .036) + bump(a, y, 0, .81, .085, .05, .02) + bump(a, y, .15, .757, .07, .02, .014) - bump(a, y, .42, .838, .2, .024, .02) + bump(a, y, .42, .834, .12, .012, .009) + bump(a, y, .4, .878, .3, .017, .011) + bump(a, y, .72, .775, .22, .035, .01) + bump(a, y, 0, .712, .28, .012, .015) - bump(a, y, 0, .695, .33, .006, .008) + bump(a, y, 0, .678, .25, .012, .016) - bump(a, y, 0, .655, .3, .01, .006) + bump(a, y, 0, .625, .3, .022, .012) - bump(a, y, .5, .725, .1, .04, .006);
    const rows = []; for (let i = 0; i < cut.length - 1; i++) { const n = cut[i][0] >= .615 && cut[i][0] < .9 ? 2 : 1; for (let q = 0; q < n; q++) { const f = q / n, [y, a, b, c] = cut[i].map((v, e) => v + (cut[i + 1][e] - v) * f), sq = y < .4 ? .8 : 1; rows.push(Array.from({ length: NS }, (_, j) => { const u = j / NS * 2 - 1, t = Math.PI * (.55 * u + .45 * u ** 3), d = push(t, y) + (hair(t, y) ? .007 + .006 * k.hash(j, i) : 0), sn = Math.sin(t), cs = Math.cos(t); return [Math.sign(sn) * Math.abs(sn) ** sq * (a + d), y, c + Math.sign(cs) * Math.abs(cs) ** sq * (b + d)]; })); } } rows.push(Array.from({ length: NS }, () => [0, 1.123, -.006]));
    const g = [k.shade(skin(rows, br, { closeU: true }), (X, Y, Z, c) => { if (hair(Math.atan2(X, Z), Y - .004)) c.multiplyScalar(.42 + k.hash(Math.round(X * 60), Math.round(Y * 60 + Z * 40)) * .16); else if (Y < .47) c.multiplyScalar(.7 + Math.min(.2, Y * .5)); else c.multiplyScalar(1.12 - Math.max(0, .84 - Math.abs(Y - .838) * 60) * .3 * (Z > .12 ? 1 : 0)); })];
    for (const e of [1, -1]) g.push(ball(.045, br, e * .176, .8, .005, .34, 1.1, .72), k.tube([[e * .15, .49, -.02], [e * .135, .455, .1], [e * .07, .4, .185], [e * .012, .31, .232]], .02, 0x2e2117, 10, 6)); // ears, open collar
    add('paint', put(g, { at: [x, 1.75, z], rot: [0, Math.PI / 2, 0] }));
  });

  const turn = { rot: [0, TURN, 0] }; for (const g of Object.values(P)) put(g, turn); for (const g of Object.values(E)) put(g, turn); for (const e of extra) put(e.geo, turn);
  return { parts: P, extra: [...extra, ...Object.entries({ slab, room, pane, lit }).map(([n, mat]) => ({ geo: k.merge(E[n]), mat }))] };
}
