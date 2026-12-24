// The London Eye. Worked out in its own frame: x = w, along the axle away from the river; z = u, along the bank towards County Hall; the hub is over x = z = 0.
// The survey puts the hub at HX, HZ and turns that frame by TH from true east and south.
// The wheel is one joint. The capsules hang in one mesh whose shader carries each cabin round the rim without tipping it, so the floors stay level.
const TH = -7.295 * Math.PI / 180, HX = -5.305, HZ = -4.573, HY = 69, TAU = Math.PI * 2;
const RI = 55.2, RO = 60.2, HW = 3.7, RC = 65.5, N = 32, DECK = 2.5;                  // inner chord, outer chords, half width, capsule centres, how many, boarding deck
const map = (w, u) => [HX + w * Math.cos(TH) + u * Math.sin(TH), HZ - w * Math.sin(TH) + u * Math.cos(TH)];
const rect = (w0, w1, u0, u1) => [[w0, u0], [w1, u0], [w1, u1], [w0, u1]].map(p => map(...p));
const RAMP = [14.3, 17], FEET = [[36.5, -12.7], [36.5, 12.7]], ANCHOR = [[52, -6.2], [52, 6.2]];
export const meta = {
  id: 'london_eye', name: 'London Eye',
  about: 'It has 32 capsules, but they are numbered up to 33: there is no number 13.',
  kind: 'landmark',
  at: [51.5033, -0.1196],
  replaces: [13219, 13220, 13222, ...Array.from({ length: 414 }, (_, i) => 31318 + i)],
  solid: [...FEET.map(([w, u]) => rect(w - 2.6, w + 2.6, u - 2.3, u + 2.3)), rect(RAMP[0], RAMP[1] + .1, -30, 30)],
  demo: { speed: 1 },
};

// ---------- finishes. `nt` holds the floodlight colour of each vertex, and in w the true radius of a cable (thickened a little far away so that it never breaks up)
const spin = { value: 0 }; let MATS = null;
function mats({ THREE, U }) {
  if (MATS) return MATS;
  const UP = 'float ca = cos(uSpin), sa = sin(uSpin); transformed.yz += vec2(cc.x * ca - cc.y * sa, cc.x * sa + cc.y * ca) - cc;';
  const make = (o, { up, wash = '', frag = '', end = '', key }) => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
    m.onBeforeCompile = s => {
      s.uniforms.uNight = U.uNight; s.uniforms.uSpin = spin;
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 nt; varying vec3 vNt; ${up ? 'attribute vec2 cc; uniform float uSpin;' : ''}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvNt = nt.rgb; ${wash} ${up ? UP : 'if (nt.w > 0.) { float far = -(modelViewMatrix * vec4(position, 1.)).z; transformed += normal * max(0., min(far * .0007, .2) - nt.w); }'}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNt; uniform float uNight;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${frag}`).replace('#include <opaque_fragment>', `${end}\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'eye-' + key; return m;
  };
  const lit = 'totalEmissiveRadiance += vNt * uNight;', depth = new THREE.MeshDepthMaterial();
  depth.onBeforeCompile = s => { s.uniforms.uSpin = spin; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cc; uniform float uSpin;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + UP); };
  depth.customProgramCacheKey = () => 'eye-depth';
  MATS = {
    // the wheel is washed with light from inside the rim, the legs and deck from below
    wheel: make({ roughness: .38, metalness: .05 }, { frag: lit, key: 'wheel', wash: 'if (nt.w == 0.) { float rr = length(position.yz); vNt *= rr > 8. ? .22 + .95 * max(0., -dot(normal.yz, position.yz) / rr) : .55; }' }),
    steel: make({ roughness: .38, metalness: .05 }, { frag: lit, key: 'steel', wash: 'if (nt.w == 0.) vNt *= .3 + .8 * max(0., -normal.x * .8 - normal.y * .6);' }), cabin: make({ roughness: .5 }, { up: 1, frag: lit, key: 'cabin' }), depth,
    glass: make({ roughness: .05, metalness: .1, transparent: true, depthWrite: false, envMapIntensity: 1.5 }, { up: 1, frag: lit, key: 'glass', end: 'float fr = pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.2); diffuseColor.a = clamp(mix(.4, .94, fr) + dot(reflectedLight.directSpecular, vec3(.35)), 0., 1.);' }),
  };
  MATS.glass.userData.noShadow = true; return MATS;
}

/** Collects triangles with colour, floodlight and capsule centre. */
class Mesh3 {
  constructor(k) { this.k = k; this.T = k.THREE; this.P = []; this.N = []; this.C = []; this.L = []; this.O = []; this.c = [0, 0]; this.off = [0, 0, 0]; this.col = new this.T.Color(); this.nt = [0, 0, 0, 0]; }
  hex(h) { this.col.set(h); return this; } light(r = 0, g = 0, b = 0, w = 0) { this.nt = [r, g, b, w]; return this; }
  v(p, n, nt = this.nt) { const o = this.off; this.P.push(p[0] + o[0], p[1] + o[1], p[2] + o[2]); this.N.push(n[0], n[1], n[2]); this.C.push(this.col.r, this.col.g, this.col.b); this.L.push(...nt); this.O.push(...this.c); }
  /** Tube through points with a radius at each; open ends. lights: optional floodlight per point. */
  path(pts, rad, seg = 6, { close = false, lights = null, axis = null } = {}) {
    const { T } = this, Q = pts.map(p => new T.Vector3(...p)), n = Q.length, R = []; let ref = axis ? new T.Vector3(...axis) : null;
    for (let i = 0; i < n; i++) {
      const t = Q[close ? (i + 1) % n : Math.min(n - 1, i + 1)].clone().sub(Q[close ? (i + n - 1) % n : Math.max(0, i - 1)]).normalize(); if (!ref) ref = Math.abs(t.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0);
      const a = ref.clone().cross(t).normalize(), b = t.clone().cross(a), r = Array.isArray(rad) ? rad[i] : rad, ring = [];
      for (let j = 0; j < seg; j++) { const g = (j + .5) / seg * TAU, d = a.clone().multiplyScalar(Math.cos(g)).addScaledVector(b, Math.sin(g)); ring.push([[Q[i].x + d.x * r, Q[i].y + d.y * r, Q[i].z + d.z * r], [d.x, d.y, d.z]]); } R.push(ring);
    }
    for (let i = 0; i < (close ? n : n - 1); i++) for (let j = 0; j < seg; j++) { const i2 = (i + 1) % n, j2 = (j + 1) % seg, A = R[i][j], B = R[i][j2], C = R[i2][j], D = R[i2][j2], l = lights?.[i], m = lights?.[i2]; for (const [q, w] of [[A, l], [B, l], [C, m], [B, l], [D, m], [C, m]]) this.v(q[0], q[1], w ?? this.nt); }
    return this;
  }
  rod(a, b, r, seg = 5) { return this.path([a, b], r, seg); }
  /** Circle about the axle (x) at x, radius r, centred on cy, cz. */
  hoop(x, r, th, n, seg, cy = 0, cz = 0) { return this.path(Array.from({ length: n }, (_, i) => [x, cy + Math.cos(i / n * TAU) * r, cz + Math.sin(i / n * TAU) * r]), th, seg, { close: true, axis: [1, 0, 0] }); }
  /** Any kit geometry, keeping its own colours. */
  add(...list) { for (const g0 of list.flat(4)) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color; for (let i = 0; i < p.count; i++) { this.col.fromBufferAttribute(c, i); this.v([p.getX(i), p.getY(i), p.getZ(i)], [n.getX(i), n.getY(i), n.getZ(i)]); } } return this; }
  geo(up) { const g = new this.T.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new this.T.Float32BufferAttribute(a, n)); f('position', this.P, 3); f('normal', this.N, 3); f('color', this.C, 3); f('nt', this.L, 4); if (up) f('cc', this.O, 2); this.P = this.N = this.C = this.L = this.O = null; return g; }
}

const WHITE = 0xe4e8ea, WHITE2 = 0xd3d9dc, GREY = 0x9aa2a7, DARK = 0x3a4045, CONC = 0xa9a59b;
const PINK = [1.5, .075, .42], pink = s => PINK.map(v => v * s), soft = s => [s * .75, s * .5, s * .45];                         // the floodlights
const COATS = [0x2f3d52, 0x8a2f2f, 0x3d5a45, 0xc9b28a, 0x1f2226, 0x6b7d92, 0xd8d3c8, 0xb8803a, 0x54436b, 0x35566e], SKIN = [0xe0b08c, 0x8a5a3c, 0xc98f68, 0x5e3c28, 0xecc4a4];

export function build(k, detail) {
  const { THREE, box, cyl, lathe, put, prism, hash } = k, far = detail > 0, M = mats(k), wheel = new Mesh3(k), st = new Mesh3(k), cab = new Mesh3(k), gl = new Mesh3(k);
  const S = {}, add = (s, ...g) => (S[s] ??= []).push(...g.flat(4)), at = (a, r, x = 0) => [x, Math.cos(a) * r, Math.sin(a) * r];

  // ---------- the wheel: a three-chord truss, spokes from its inner chord to both ends of the hub
  const seg = far ? 64 : 128, B = 64;
  wheel.hex(WHITE).light(...pink(1.15)); for (const s of [-1, 1]) wheel.hoop(s * HW, RO, .4, seg, far ? 4 : 7);
  wheel.light(...pink(1)).hoop(0, RI, .34, seg, far ? 4 : 7);
  wheel.hex(WHITE2);
  for (let i = 0; i < B; i++) {
    const a = i / B * TAU, b = (i + 1) / B * TAU, m = (i + .5) / B * TAU, q = far ? 3 : 5;
    wheel.light(...pink(.6)).rod(at(a, RO, -HW), at(a, RO, HW), .2, q); if (!far) wheel.rod(at(a, RO, i % 2 ? HW : -HW), at(b, RO, i % 2 ? -HW : HW), .13, 4);
    for (const s of [-1, 1]) { wheel.rod(at(m, RI, 0), at(a, RO, s * HW), .17, q); wheel.rod(at(m, RI, 0), at(b, RO, s * HW), .17, q); }
  }
  // spokes: 64, by turns to the river end and the land end of the hub; then 16 slanting ones that pass on the turning force
  const spoke = (a0, r0, a1, x, r) => { const p = at(a0, r0, x), q = at(a1, RI - .3, 0), hub = [...pink(.4), r], mid = [...pink(.09), r], rim = [...pink(.5), r], L = f => p.map((v, i) => v + (q[i] - v) * f); wheel.path([p, L(.14), L(.6), q], r, far ? 3 : 4, { lights: [hub, mid, mid, rim] }); };
  wheel.hex(0xdfe3e5); for (let i = 0; i < 64; i++) spoke((i + .5) / 64 * TAU, 2.5, (i + .5) / 64 * TAU, i % 2 ? 4.5 : -4.5, .045);
  for (let i = 0; i < 16; i++) { const a = (i + .25) / 16 * TAU; spoke(a - (i % 2 ? 1.35 : -1.35), 2.35, a, i & 2 ? 3.7 : -3.7, .045); }
  // hub, turning on the axle
  const along = (pts, hex, n) => put(lathe(pts, hex, n), { rot: [0, 0, -Math.PI / 2] }), hs = far ? 12 : 32;
  wheel.light(...pink(.5)).add(along([[1.35, -5.4], [2.05, -5.3], [2.75, -4.85], [2.75, -4.25], [2.1, -4], [1.85, -3.3], [1.85, 3.3], [2.1, 4], [2.75, 4.25], [2.75, 4.85], [2.05, 5.3], [1.35, 5.4]], WHITE, hs));
  if (!far) { for (let i = 0; i < 32; i++) for (const s of [-1, 1]) { const a = (i + (s > 0 ? .75 : .25)) / 32 * TAU; wheel.add(box(.5, .5, .2, GREY, ...at(a, 2.7, s * 4.55), a)); } for (const x of [-2.2, 0, 2.2]) wheel.hex(WHITE2).hoop(x, 1.9, .09, 28, 4); }
  // cradles for the capsules: two hoops each, on struts from the outer chords
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU, T = (r, t, x) => [x, Math.cos(a) * r - Math.sin(a) * t, Math.sin(a) * r + Math.cos(a) * t];
    for (const s of [-1, 1]) {
      wheel.hex(WHITE).light(...pink(.3)).hoop(s * 1.62, 2.27, .11, far ? 10 : 20, far ? 3 : 4, Math.cos(a) * RC, Math.sin(a) * RC);
      for (const t of [-1, 1]) wheel.light(...pink(.5)).rod(T(RO, t * 1.5, s * HW), T(RC - 1.75, t * 1.5, s * 1.62), .14, far ? 3 : 5);
      if (!far) { wheel.path([-2.45, -2.3, 2.3, 2.45].map(t => T(RO, t, s * HW)), [.38, .5, .5, .38], 7); wheel.rod(T(RC - 2.3, -.1, s * 1.62), T(RO, 0, s * HW), .11, 4); }
    }
    if (!far) for (const t of [-1, 1]) wheel.rod(T(RC - 1.75, t * 1.5, -1.62), T(RC - 1.75, t * 1.5, 1.62), .1, 4);
  }

  // ---------- capsules, built level round their own centre
  const prof = x => 2.08 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / 4, 2.7)), .5), FL = -.98;
  const XC = 4 * Math.pow(1 - (.98 / 2.08) ** 2, 1 / 2.7), cut = x => Math.abs(x) >= XC - 1e-6 ? 0 : Math.acos(Math.min(1, .98 / prof(x))); // where the floor meets the shell, so that the white belly ends in a level line
  const shell = (out, xs, belly, n, grow, col, nt) => { // the egg above the floor line (glass) or below it (belly); angle 0 = straight up
    const V = (x, j) => { const r = prof(x) * grow, u = cut(x), a = belly ? Math.PI - u + 2 * u * j / n : -Math.PI + u + 2 * (Math.PI - u) * j / n, e = .02, d = -(prof(Math.min(3.999, x + e)) - prof(Math.max(-3.999, x - e))) / (2 * e), l = Math.hypot(1, d) || 1; return [[x * grow, Math.cos(a) * r, Math.sin(a) * r], Math.abs(x) >= 4 ? [Math.sign(x), 0, 0] : [d / l, Math.cos(a) / l, Math.sin(a) / l]]; };
    out.hex(col).light(...nt); for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < n; j++) { const A = V(xs[i], j), B = V(xs[i], j + 1), C = V(xs[i + 1], j), D = V(xs[i + 1], j + 1); const t = [A, B, D, A, D, C]; for (const q of t) out.v(...q); }
  };
  const person = (out, x, y, z, i, yaw) => { // a small standing figure
    const h = 1.58 + hash(i, 3) * .24, c = COATS[Math.floor(hash(i, 7) * COATS.length)], w = .2 + hash(i, 4) * .04, s = Math.sin(yaw), t = Math.cos(yaw), o = out.off; out.off = [o[0] + x, o[1] + y, o[2] + z];
    out.hex(0x23272e).path([[0, 0, 0], [0, h * .48, 0]], [.11, .15], 4).hex(c).path([[0, h * .45, 0], [0, h * .7, 0], [0, h * .83, 0], [0, h * .87, 0]], [w * .85, w, w * .85, .06], 5).hex(SKIN[Math.floor(hash(i, 9) * 5)]).path([[0, h * .85, 0], [0, h * .92, 0], [0, h * .985, 0], [0, h, 0]], [.05, .1, .085, .005], 6);
    out.hex(c).light(...out.nt.map(v => v * .8)); for (const d of [-1, 1]) out.path([[d * w * .92, h * .8, 0], [d * w * 1.18, h * .62, .02], [d * w * 1.02, h * .47, .1]], [.05, .048, .035], 3); out.off = o;
  };
  const XB = far ? [-XC, -3, -1.6, 1.6, 3, XC] : [-XC, -3.4, -2.9, -2.2, -1.2, 0, 1.2, 2.2, 2.9, 3.4, XC], XS = [-4, ...(far ? [] : [-3.9]), ...XB, ...(far ? [] : [3.9]), 4];
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU, c = [Math.cos(a) * RC, Math.sin(a) * RC]; for (const o of [cab, gl]) { o.c = c; o.off = [0, ...c]; }
    shell(gl, XS, false, far ? 8 : 16, 1, 0x7d9fac, [.05, .035, .045]);
    shell(cab, XB, true, far ? 4 : 8, 1.012, WHITE, [.2, .04, .09]);
    const H = (x, th, n, s) => cab.hoop(x, prof(x) + .01, th, n, s);
    // level floor, softly lit
    cab.light(.42, .36, .28).hex(0x8b8f90); const R = x => Math.sqrt(Math.max(0, prof(x) ** 2 - FL * FL)); { const e = XB; for (let j = 0; j < e.length - 1; j++) { const [p, q] = [e[j], e[j + 1]], a = R(p), b = R(q); for (const [x, z] of [[p, -a], [p, a], [q, b], [p, -a], [q, b], [q, -b]]) cab.v([x * 1.015, FL, z * 1.015], [0, 1, 0]); } }
    cab.hex(WHITE).light(.16, .12, .16); if (far) { H(-1.62, .1, 8, 3); H(1.62, .1, 8, 3); continue; }
    for (const s of [-1, 1]) { H(s * 1.62, .085, 20, 3); H(s * 3.3, .06, 16, 3); }
    for (const g of [-1.12, -.42, .42, 1.12]) cab.path([-3.86, -3.3, -2.2, -.8, .8, 2.2, 3.3, 3.86].map(x => [x, Math.cos(g) * prof(x), Math.sin(g) * prof(x)]), .035, 3);
    // bench and passengers
    cab.light(.4, .24, .12).add(box(2.3, .1, .72, 0xb98a55, 0, FL + .46, 0), box(1.9, .42, .4, 0x6d7274, 0, FL + .21, 0));
    cab.light(.2, .17, .14); const crowd = 4 + Math.floor(hash(i, 1) * 4); for (let j = 0; j < crowd; j++) { const s = j % 2 ? 1 : -1, x = -2.7 + (j + hash(i, j + 20) * .7) / crowd * 5.6; person(cab, x, FL, s * Math.min(1.35, R(x) - .3) * (.75 + hash(j, i) * .25), i * 9 + j, 0); }
  }

  // ---------- what stands still
  // axle, held at the land end
  st.light(...pink(.5)).add(put(along([[.01, -7.4], [.7, -7.25], [1.15, -6.7], [1.3, -5.9], [1.3, 5.9], [1.55, 6.1], [1.55, 9.9], [1.3, 10.1], [1.15, 13.4], [1.5, 13.6], [1.5, 14.8], [1.1, 15.1], [.01, 15.2]], WHITE, far ? 10 : 24), { at: [0, HY, 0] }));
  // the two legs: 60 m tapered tubes leaning out over the river
  for (const [w, u] of FEET) {
    const s = Math.sign(u), A = [w, 1.5, u], E = [8, HY - .9, s * 1.45], L = f => A.map((v, i) => v + (E[i] - v) * f), n = far ? [0, .5, 1] : [0, .025, .12, .25, .4, .55, .7, .85, .97, 1], rad = f => f < .03 ? .75 + f * 16 : 1.18 + 1.95 * f * (1 - f) * 1.15 - f * .28;
    st.hex(WHITE).path(n.map(L), n.map(rad), far ? 8 : 20, { lights: n.map(f => [...pink(.42 * (1 - f) ** 2 + .07 + f ** 5 * .3), 0]) });
    if (!far) { for (const f of [.2, .4, .6, .8]) { st.hex(WHITE2).light(...pink(.25)).path([L(f - .002), L(f + .002)], rad(f) + .07, 20); st.path([L(f - .0021), L(f - .002)], [rad(f), rad(f) + .07], 20).path([L(f + .002), L(f + .0021)], [rad(f) + .07, rad(f)], 20); } }
    // hinge and plinth
    const yaw = Math.atan2(u * .85, w - 8); st.light(...pink(.3)); for (const d of [-1, 0, 1]) st.add(put(box(1.9, 1.7, .28, d ? WHITE2 : WHITE, 0, 0, d * .62), { at: [w, 1.45, u], rot: [0, yaw, 0] })); if (!far) st.add(put(cyl(.3, .3, 2, GREY, 12, 0, 0, 0, Math.PI / 2), { at: [w, 1.5, u], rot: [0, yaw, 0] }));
    add('plain', put(prism([[-2.3, -1.6], [-1.6, -2.3], [1.6, -2.3], [2.3, -1.6], [2.3, 1.6], [1.6, 2.3], [-1.6, 2.3], [-2.3, 1.6]], -.2, .55, CONC), { at: [w, 0, u], rot: [0, yaw, 0] }), put(box(3, .4, 2.6, 0xb8b4aa, 0, .7, 0), { at: [w, 0, u], rot: [0, yaw, 0] }));
    // floodlights at the foot
    for (const d of [-1, 1]) { const x = w - 1.9, z = u + d * 1.5; add('matte', box(.3, .3, .4, 0x202326, x, .72, z, 0, 0, .7)); add('glow', box(.03, .22, .32, 0xff5aa8, x - .13, .84, z, 0, 0, .7)); }
  }
  // saddle where legs meet axle
  st.light(...pink(.4)).add(box(3.4, 1.7, 3.7, WHITE, 8, HY - .75, 0), box(3.7, .3, 4, WHITE2, 8, HY - 1.65, 0));
  // back stays to the anchor blocks in the gardens
  for (const [w, u] of ANCHOR) {
    const s = Math.sign(u); for (const d of [-.45, .45]) { const p = [14.2, HY + .2, s * (1.45 + d * .3)], q = [w + d, 1.7, u + d * .6], m = p.map((v, i) => (v + q[i]) / 2 - (i === 1 ? .5 : 0)); st.hex(WHITE2).path([p, m, q], .075, far ? 3 : 6, { lights: [[...pink(.4), .075], [...pink(.12), .075], [...pink(.3), .075]] }); }
    if (!far) for (const d of [-.45, .45]) { const q = [w + d, 1.7, u + d * .6], r = [w + d + 1, .5, u + d * .6 + s * .13]; st.hex(GREY).light(...pink(.2)).path([[q[0] - .9, q[1] + 1.63, q[2] - s * .12], q, r], [.1, .16, .2], 8); }
    add('plain', k.lathe([[.01, .98], [3.6, .98], [3.75, .9], [3.75, .6], [4.1, .55], [4.1, -.1]], CONC, far ? 12 : 32).applyMatrix4(new THREE.Matrix4().makeScale(1.42, 1, 1).setPosition(w, 0, u)).toNonIndexed()); st.add(box(2.4, .3, 1.7, GREY, w + .7, 1.1, u));
  }
  // boarding deck beside the lowest capsules, over the water, with ramps up from Queen's Walk
  const D0 = 4.25, D1 = 14.3, U0 = 20.5, steps = far ? 0 : 1;
  add('matte', box(D1 - D0, .12, U0 * 2, 0x7d776c, (D0 + D1) / 2, DECK - .06, 0)); st.light(...soft(.12)).add(box(.35, .5, U0 * 2, WHITE2, D0 + .18, DECK - .3, 0), box(D1 - D0 - .5, .3, U0 * 2 - .2, GREY, (D0 + D1) / 2, DECK - .28, 0));
  for (let i = 0; i < 6; i++) for (const x of [5.2, 11.6]) st.hex(GREY).light().rod([x, -6.5, (i - 2.5) * 7.4], [x, DECK - .4, (i - 2.5) * 7.4], .38, far ? 5 : 10);
  const rail = (a, b, glass = true) => { // handrail between two points on a floor
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / 1.8)), P = f => a.map((v, i) => v + (b[i] - v) * f), up = (p, h) => [p[0], p[1] + h, p[2]]; st.hex(0xc3c9cc).light(...soft(.14)).rod(up(a, 1.1), up(b, 1.1), .035, far ? 3 : 6); if (far) return;
    for (let i = 0; i <= n; i++) st.rod(P(i / n), up(P(i / n), 1.1), .028, 4);
    if (glass) { const m = P(.5), yaw = -Math.atan2(b[2] - a[2], b[0] - a[0]), sl = Math.atan2(b[1] - a[1], L); add('clear', put(box(L, .82, .02, 0xc4dade), { at: up(m, .58), rot: [0, yaw, sl] })); } else for (const h of [.4, .75]) st.rod(up(a, h), up(b, h), .018, 4);
  };
  rail([D0 + .1, DECK, -U0], [D0 + .1, DECK, -8.2]); rail([D0 + .1, DECK, 8.2], [D0 + .1, DECK, U0]); for (const s of [-1, 1]) { rail([D0 + .1, DECK, s * U0], [D1, DECK, s * U0]); rail([D1 - .1, DECK, s * 10.6], [D1 - .1, DECK, s * U0]); } rail([D1 - .1, DECK, -7.4], [D1 - .1, DECK, 7.4]);
  for (const s of [-1, 1]) {
    // ramp along the river wall: from the promenade up to a landing, then across to the deck
    const [r0, r1] = RAMP, z0 = s * 30, z1 = s * 10.8, len = Math.abs(z1 - z0), an = Math.atan2(DECK, len), q = (r1 - r0) / 2, c = (r0 + r1) / 2;
    st.light(...soft(.1)); add('matte', put(box(r1 - r0, .1, Math.hypot(len, DECK), 0x7d776c), { at: [c, DECK / 2 - .05, (z0 + z1) / 2], rot: [s * an, 0, 0] })); for (const x of [r0 + .06, r1 - .06]) st.add(put(box(.12, .42, Math.hypot(len, DECK), WHITE2), { at: [x, DECK / 2 - .16, (z0 + z1) / 2], rot: [s * an, 0, 0] }));
    add('matte', box(r1 - r0, .1, 3.6, 0x7d776c, c, DECK - .05, s * 9)); st.add(box(r1 - r0, .4, 3.6, WHITE2, c, DECK - .3, s * 9));
    for (const f of [.3, .55, .8, 1, 1.15]) { const z = z0 + (z1 - z0) * f; for (const x of [r0 + .3, r1 - .3]) st.hex(GREY).rod([x, -.1, z], [x, Math.min(1, f) * DECK - .3, z], .09, far ? 3 : 8); }
    for (const x of [r0 + .06, r1 - .06]) rail([x, 0, z0], [x, DECK, z1]); rail([r1 - .06, DECK, z1], [r1 - .06, DECK, s * 7.2]); rail([r0, DECK, s * 7.2], [r1 - .06, DECK, s * 7.2]);
    // control cabin
    add('window', box(2.6, 1.15, 3.1, 0x26343c, 10.4, DECK + 1.62, s * 16)); st.light(...soft(.12)).add(box(2.8, 1.05, 3.3, WHITE, 10.4, DECK + .52, s * 16), box(3.3, .16, 3.8, WHITE, 10.4, DECK + 2.3, s * 16)); if (!far) for (const x of [-1.32, 0, 1.32]) for (const z of [-1.58, 1.58]) st.add(box(.12, 1.2, .12, WHITE, 10.4 + x, DECK + 1.62, s * 16 + z));
  }
  // steward's kiosk between the legs
  st.light(...soft(.12)).add(box(2, 1.05, 2.3, WHITE, 30.75, .52, -7.2), box(2.5, .14, 2.8, WHITE, 30.75, 2.42, -7.2), ...[-.94, .94].flatMap(x => [-1.09, 1.09].map(z => box(.12, 1.32, .12, WHITE, 30.75 + x, 1.7, -7.2 + z)))); add('window', box(1.86, 1.3, 2.16, 0x26343c, 30.75, 1.7, -7.2));
  // glass canopy over the queue, on slim white Y-posts
  const cw = [8, 13], CY = DECK + 3; for (let i = -2; i <= 2; i++) { const z = i * 4.6; st.hex(WHITE).light(...soft(.3)).rod([10.5, DECK, z], [10.5, CY - 1, z], .09, far ? 4 : 8).rod([10.5, CY - 1, z], [cw[0], CY, z], .06, far ? 3 : 6).rod([10.5, CY - 1, z], [cw[1], CY + .25, z], .06, far ? 3 : 6).rod([cw[0], CY, z], [cw[1], CY + .25, z], .06, 4); }
  for (const [x, y] of [[cw[0], 0], [10.5, .125], [cw[1], .25]]) st.rod([x, CY + y, -9.8], [x, CY + y, 9.8], .06, 4); add('clear', box(5.1, .03, 19.8, 0xc4dade, 10.5, CY + .19, 0, 0, 0, .05)); for (let i = -4; i < 5; i++) add('glow', box(.12, .05, 1.1, 0xffe2b8, 10.5, CY + .02, i * 2.3));
  if (!far) { for (const x of [8.6, 10, 11.4]) rail([x, DECK, -6.4], [x, DECK, 6.4], false); const q = new Mesh3(k); for (let i = 0; i < 26; i++) { const row = i % 4; person(q, 7.7 + row * 1.42 + (hash(i, 51) - .5) * .4, DECK, -6.2 + i * .48 + hash(i, 52) * .3, i + 400, 0); } const g = q.geo(); g.deleteAttribute('nt'); add('matte', g); }
  // drive towers: tyres on both sides of the rim turn the wheel
  for (const s of [-1, 1]) {
    st.light(...soft(.14)).add(box(13.6, 1.5, 1.6, WHITE2, 0, 2.6, s * 21.9), box(13.6, 1.5, 1.6, WHITE2, 0, 2.6, s * 27.9)); for (const x of [-6.1, 6.1]) { st.add(box(1.5, 1.3, 7.6, WHITE2, x, 2.6, s * 24.9)); for (const z of [21.9, 27.9]) st.hex(GREY).rod([x, -6.5, s * z], [x, 1.9, s * z], .6, far ? 6 : 12); }
    for (const x of [-1, 1]) {
      const g0 = 17.5 / 60.2, g1 = 30.5 / 60.2, arc = Array.from({ length: far ? 3 : 7 }, (_, i, A = i / (far ? 2 : 6)) => { const g = Math.asin(g0 + (g1 - g0) * A); return [x * 6.2, HY - Math.cos(g) * 60.2, s * Math.sin(g) * 60.2]; });
      st.hex(WHITE).light(...pink(.4)).path(arc, .55, far ? 4 : 10); for (const p of [arc[0], arc.at(-1)]) st.add(k.ball(.55, WHITE, ...p)); st.light(...soft(.12));
      for (const [z, y, f] of [[21.9, 3.3, .22], [27.9, 3.3, .8], [21.9, 3.3, .62], [27.9, 3.3, .4]]) { const j = f * (arc.length - 1), i = Math.floor(j), e = arc[i].map((v, c) => v + (arc[i + 1][c] - v) * (j - i)); st.rod([x * 6.2, y, s * z], e, .3, far ? 4 : 10); }
      if (far) continue; for (let i = 0; i < 4; i++) { const g = Math.asin(g0 + (g1 - g0) * (.14 + i * .24)), y = HY - Math.cos(g) * RO, z = s * Math.sin(g) * RO; add('matte', put(cyl(.52, .52, .34, 0x17191b, 18), { at: [x * 4.66, y, z], rot: [s * -g, 0, 0] })); st.add(put(cyl(.24, .24, .42, GREY, 10), { at: [x * 4.66, y, z], rot: [s * -g, 0, 0] })).hex(GREY).rod([x * 4.66, y + .3, z], [x * 6.2, y + .3, z], .11, 6); }
      const cat = arc.map(p => [x * 7.1, p[1] + .5, p[2]]); for (let i = 0; i < 6; i++) { const a = cat[i], b = cat[i + 1], l = Math.hypot(b[1] - a[1], b[2] - a[2]); st.add(put(box(1, .06, l, GREY), { at: [x * 7.1, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], rot: [-Math.atan2(b[1] - a[1], b[2] - a[2]), 0, 0] })); st.hex(0xc3c9cc).rod([x * 7.6, a[1] + 1, a[2]], [x * 7.6, b[1] + 1, b[2]], .03, 4).rod([x * 7.6, a[1], a[2]], [x * 7.6, a[1] + 1, a[2]], .025, 4); }
    }
  }

  // ---------- turn everything that stands still to its true bearing
  const place = { at: [HX, 0, HZ], rot: [0, TH, 0] }, still = st.geo(); put(still, place); const parts = {}; for (const s in S) parts[s] = put(S[s], place);
  const theta = (t, s) => (t * (s?.speed ?? 1) / 1800 * TAU + (s?.turn ?? .05)) % TAU; let done = false;
  return {
    parts, extra: [{ geo: still, mat: M.steel }],
    joints: { axle: { at: [HX, HY, HZ], rot: [0, TH, 0], extra: [{ geo: cab.geo(true), mat: M.cabin }, { geo: gl.geo(true), mat: M.glass }] }, wheel: { parent: 'axle', extra: [{ geo: wheel.geo(), mat: M.wheel }] } },
    animate(J, t, s) { spin.value = J.wheel.rotation.x = theta(t, s); if (!done) { done = true; for (const m of J.axle.children) if (m.material === M.cabin) m.customDepthMaterial = M.depth; } },
  };
}
