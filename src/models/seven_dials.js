// Seven Dials sundial pillar. Round granite steps, square seat and pedestal (turned to face the streets, as built), Tuscan Doric shaft,
// and a hexagonal dial stone whose six oval faces look N, NE, SE, S, SW and NW. Hour lines and gnomons are worked out for London, so they tell the time.
export const meta = {
  id: 'seven_dials', name: 'Seven Dials sundial pillar',
  about: 'Seven streets meet here but there are only six sundials: the pillar itself is said to be the seventh.',
  kind: 'landmark', at: [51.513771, -0.12700],
  replaces: [],
  solid: [Array.from({ length: 16 }, (_, i) => [+(3.42 * Math.sin(i * Math.PI / 8)).toFixed(2), +(3.42 * Math.cos(i * Math.PI / 8)).toFixed(2)])],
};
const TAU = Math.PI * 2, STONE = 0xcbc4b1, STONE2 = 0xc2bba9, GRAN = 0x9c9992, YORK = 0xa59d8e, TURN = -42 * Math.PI / 180;
const Y1 = .17, Y2 = .34, SEAT = .8, PED = 2.76, CAP = 8.86; // tops of: lower step, upper step, seat, pedestal, column

// ---- Portland stone seen close: mottling, rain streaks, drum joints, soot under ledges, moss on them, and a soft floodlight after dark
let stoneMat;
function portland(k) {
  if (stoneMat) return stoneMat;
  const m = stoneMat = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88 });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP, gN;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = position; gN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 gP, gN; uniform float uNight;
float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }
float led(float y, float top, float fall) { return y < top ? exp((y - top) / fall) : 0.; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 N = normalize(gN), q = gP + 20.; float px = length(fwidth(gP)), y = gP.y, near = clamp(1. - px * 60., 0., 1.);
  float big = gn(q * 1.3) * .6 + gn(q * 4.1) * .4, run = gn(vec3(q.x * 9., q.y * .55, q.z * 9.));
  diffuseColor.rgb *= .88 + big * .22; if (abs(N.y) < .6) diffuseColor.rgb *= .92 + run * .15;
  diffuseColor.rgb *= 1. + ((gn(q * 70.) - .5) * .16 - step(.8, gn(q * 45. + 7.)) * .09) * near;
  if (y > 3.15 && y < 8.3) { float d = (y - 3.1) / 1.032, f = abs(fract(d + .5) - .5) * 1.032, v = clamp(1. - px * 40., 0., 1.); diffuseColor.rgb *= 1. - (1. - smoothstep(.002, .007, f)) * .3 * v; diffuseColor.rgb *= 1. + (gh(vec3(floor(d), 5., 2.)) - .5) * .07; }
  float soot = led(y, 2.36, .1) * step(1.3, y) * .22 + led(y, 8.28, .22) * step(3., y) * .16 + led(y, 8.68, .06) * step(8.25, y) * .34 + led(y, .7, .09) * step(.34, y) * .25;
  soot += (1. - smoothstep(0., .22, y - .34)) * .16 * step(.33, y) * step(y, .75) + (1. - smoothstep(0., .1, y - .8)) * .2 * step(.79, y);
  diffuseColor.rgb *= 1. - soot * (.7 + run * .6);
  float ledge = smoothstep(.15, .8, N.y) * (.6 + .4 * step(y, 9.)), damp = smoothstep(.38, .72, gn(q * 5.) * .6 + gn(q * 17.) * .4);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.68, .72, .57), damp * (ledge * .3 + (1. - smoothstep(.8, 1.35, y)) * step(.8, y) * .32 + led(y, 2.72, .06) * step(2.6, y) * .5));
}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { vec3 N = normalize(gN); float e = 0.; for (int i = 0; i < 4; i++) { vec3 l = vec3(i < 2 ? -4.6 : 4.6, .3, (i == 0 || i == 2) ? -4.6 : 4.6) - gP; float d = length(l); e += max(0., dot(N, l / d) + .12) * 13. / (d * 3. + 13.); } totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .55) * e * .62 * uNight * smoothstep(.6, 3.4, gP.y); }`);
  };
  m.customProgramCacheKey = () => 'seven-dials-portland'; m.name = 'portland'; return m;
}

// ---- moulding tool: a profile [[r, y], ...] going up, swept round an n-sided plan (r = middle of a side) or a circle. Gentle bends are smoothed, sharp ones stay crisp.
function turned(k, prof, hex, n, round = false) {
  const P = [], N = [], U = [], m = prof.length, sn = []; for (let i = 0; i < m - 1; i++) { const dr = prof[i + 1][0] - prof[i][0], dy = prof[i + 1][1] - prof[i][1], l = Math.hypot(dr, dy) || 1; sn.push([dy / l, -dr / l]); }
  const mix = (a, b) => { if (!b || a[0] * b[0] + a[1] * b[1] < .72) return a; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; }, h = Math.PI / n, c = round ? 1 : Math.cos(h);
  for (let j = 0; j < n; j++) { const mid = j / n * TAU, a0 = mid - h, a1 = mid + h; for (let i = 0; i < m - 1; i++) {
    const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], n0 = mix(sn[i], sn[i - 1]), n1 = mix(sn[i], sn[i + 1]);
    const v = (a, r, y, q) => { const b = round ? a : mid; P.push(Math.sin(a) * r / c, y, Math.cos(a) * r / c); N.push(Math.sin(b) * q[0], q[1], Math.cos(b) * q[0]); U.push(0, 0); };
    if (r0 > 1e-5) { v(a0, r0, y0, n0); v(a1, r0, y0, n0); v(a1, r1, y1, n1); } if (r1 > 1e-5) { v(a0, r0, y0, n0); v(a1, r1, y1, n1); v(a0, r1, y1, n1); } } }
  const g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new k.THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new k.THREE.Float32BufferAttribute(U, 2)); return k.paint(g, hex);
}
/** arc of a profile: centre r,y, radii, from angle a to b in degrees (0 = outward, 90 = up) */
const arc = (r, y, rr, ry, a, b, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [r + Math.cos(t) * rr, y + Math.sin(t) * ry]; });
function tris(k, T, hex) { const g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(T, 3)); g.setAttribute('uv', new k.THREE.Float32BufferAttribute(new Float32Array(T.length / 3 * 2), 2)); g.computeVertexNormals(); return k.paint(g, hex); }
const quad = (T, a, b, c, d) => T.push(...a, ...b, ...c, ...a, ...c, ...d);
/** one face of the pedestal: mitred frame, profile [[inset, z], ...] from the edge inwards, closed by a flat panel */
function framed(k, w, y0, y1, prof, hex) { const T = [], R = ([i, z]) => [[-w / 2 + i, y0 + i, z], [w / 2 - i, y0 + i, z], [w / 2 - i, y1 - i, z], [-w / 2 + i, y1 - i, z]]; for (let i = 0; i < prof.length - 1; i++) { const a = R(prof[i]), b = R(prof[i + 1]); for (let j = 0; j < 4; j++) { const q = (j + 1) % 4; quad(T, a[j], a[q], b[q], b[j]); } } const e = R(prof.at(-1)); quad(T, ...e); return tris(k, T, hex); }
/** a stone in a ring, seen from above between two angles, with a worn arris */
function wedge(k, r0, r1, a0, a1, y0, y1, c, hex, n = 3, inner = false) { const T = [], p = (r, a, y) => [Math.sin(a) * r, y, Math.cos(a) * r], g = c * .8; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, A = i ? a : a + g / r1, B = i < n - 1 ? b : b - g / r1;
    quad(T, p(r0 + c, A, y1), p(r1 - c, A, y1), p(r1 - c, B, y1), p(r0 + c, B, y1)); quad(T, p(r1, a, y1 - c), p(r1, b, y1 - c), p(r1 - c, B, y1), p(r1 - c, A, y1)); quad(T, p(r1, a, y0), p(r1, b, y0), p(r1, b, y1 - c), p(r1, a, y1 - c)); if (inner) quad(T, p(r0, b, y1 - c), p(r0, a, y1 - c), p(r0 + c, A, y1), p(r0 + c, B, y1)); }
  quad(T, p(r0, a0, y1 - c), p(r1, a0, y1 - c), p(r1 - c, a0 + g / r1, y1), p(r0 + c, a0 + g / r1, y1)); quad(T, p(r1, a1, y1 - c), p(r0, a1, y1 - c), p(r0 + c, a1 - g / r1, y1), p(r1 - c, a1 - g / r1, y1)); return tris(k, T, hex); }

// ---- sundial sums. Face angle a: 0 = south, turning to the east. Axis of the Earth points north, 51.5 degrees up.
const PHI = 51.514 * Math.PI / 180, AX = [0, Math.sin(PHI), -Math.cos(PHI)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function dialOf(i) {
  const a = i * Math.PI / 3, n = [Math.sin(a), 0, Math.cos(a)], t = [Math.cos(a), 0, -Math.sin(a)], sg = dot(AX, n) > 0 ? 1 : -1, g = AX.map(v => v * sg), root = [-dot(g, t) * .13, sg < 0 ? .15 : -.12], lines = [];
  for (let h = 4; h <= 20; h++) { let best = null; const H = (h - 12) * Math.PI / 12; for (const d of [-23, -12, 0, 12, 23]) { const D = d * Math.PI / 180, s = [-Math.sin(H) * Math.cos(D), Math.cos(H) * Math.cos(PHI) * Math.cos(D) + Math.sin(D) * AX[1], Math.cos(H) * Math.sin(PHI) * Math.cos(D) + Math.sin(D) * AX[2]], q = Math.min(s[1] + .04, dot(s, n)); if (q > .07 && (!best || q > best.q)) best = { q, s }; } if (!best) continue; const f = dot(g, n) / dot(best.s, n), d = g.map((v, j) => v - best.s[j] * f), x = dot(d, t), y = d[1], l = Math.hypot(x, y); lines.push({ h: (h + 11) % 12 + 1, x: x / l, y: y / l }); }
  return { a, n, t, g, root, lines };
}
const DW = .46, DH = .62, CW = 512, CH = 690;
function drawDial(c, i, k) {
  const d = dialOf(i), ox = (i % 3) * CW, oy = (i / 3 | 0) * CH, sx = CW / DW, X = x => ox + CW / 2 + x * sx, Y = y => oy + CH / 2 - y * sx; c.save(); c.beginPath(); c.rect(ox, oy, CW, CH); c.clip();
  c.fillStyle = '#365fd0'; c.fillRect(ox, oy, CW, CH);
  for (let j = 0; j < 90; j++) { const x = ox + k.hash(j, i) * CW, y = oy + k.hash(j, i + 20) * CH, r = 20 + k.hash(j, i + 40) * 90, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, j % 2 ? 'rgba(150,180,245,.13)' : 'rgba(28,58,160,.1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  c.strokeStyle = 'rgba(206,216,240,.55)'; c.lineWidth = 6; c.beginPath(); c.ellipse(ox + CW / 2, oy + CH / 2, CW / 2 - 3, CH / 2 - 3, 0, 0, TAU); c.stroke();
  const hit = (l, m) => { const A = DW / 2 * m, B = DH / 2 * m, [rx, ry] = d.root, a = (l.x / A) ** 2 + (l.y / B) ** 2, b = 2 * (rx * l.x / A ** 2 + ry * l.y / B ** 2), e = (rx / A) ** 2 + (ry / B) ** 2 - 1; return (-b + Math.sqrt(Math.max(0, b * b - 4 * a * e))) / (2 * a); }; let last = null;
  c.lineCap = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "600 66px Georgia, 'Times New Roman', serif";
  const gilt = (o, f) => { c.save(); c.translate(o, o); c.strokeStyle = c.fillStyle = o ? 'rgba(18,36,110,.75)' : '#f2c85e'; f(); c.restore(); };
  for (const l of d.lines) { const T = hit(l, .83), E = hit(l, .66), S = .05, p = r => [X(d.root[0] + l.x * r), Y(d.root[1] + l.y * r)]; if (E < S + .02) continue; const N = p(T), close = last && Math.hypot(N[0] - last[0], N[1] - last[1]) < 60;
    for (const o of [3, 0]) gilt(o, () => { c.lineWidth = 5.5; c.beginPath(); c.moveTo(...p(S)); c.lineTo(...p(E)); c.stroke(); c.beginPath(); c.arc(...p(E), 7, 0, TAU); c.fill(); if (!close) c.fillText(String(l.h), ...N); }); if (!close) last = N; }
  c.restore();
}
function gnomon(k, d) { // stainless fin: straight style edge along the Earth's axis, swept back edge, two bolts
  const L = .43, u = dot(d.g, d.t), v = d.g[1], w = dot(d.g, d.n), m = Math.hypot(u, v), A = m * L, B = w * L, P = [[0, 0], [A, B]]; const c0 = [A, B], c1 = [A * .74, B * .5], c2 = [A * .8, B * .16 + .012], c3 = [A * .56, .012]; for (let i = 1; i <= 9; i++) { const t = i / 9, s = 1 - t; P.push([0, 1].map(q => s ** 3 * c0[q] + 3 * s * s * t * c1[q] + 3 * s * t * t * c2[q] + t ** 3 * c3[q])); } P.push([A * .5, 0]);
  const g = [k.plate(P, .009, 0xc3c8ca), k.cyl(.011, .011, .03, 0xa8adb0, 8, A * .2, .012, 0, 0, 0, 0), k.cyl(.011, .011, .03, 0xa8adb0, 8, A * .42, .012, 0, 0, 0, 0)];
  // plate axes: x -> along the sub-style on the face, y -> out of the face
  const X = d.t.map((t, i) => (t * u + (i === 1 ? v : 0)) / m), Yv = d.n, V = k.THREE.Vector3, x = new V(...X), y = new V(...Yv), M = new k.THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)); M.setPosition(...d.n.map((q, i) => q * .394 + d.t[i] * d.root[0] + (i === 1 ? CAP + 1.25 + d.root[1] : 0))); return g.map(q => q.applyMatrix4(M));
}
function pigeon(k, x, y, z, yaw, tone = 0x868c95, peck = 0) { // peck 1 = head down after crumbs
  const H = peck ? [0, .062, -.158] : [0, .243, -.088], mid = (a, b, t) => a + (b - a) * t, C = [0, .15, -.066], nk = t => [0, mid(C[1], H[1], t) + (peck ? .022 : 0) * Math.sin(t * Math.PI), mid(C[2], H[2], t) - (peck ? .03 : .012) * Math.sin(t * Math.PI)], col = q => new k.THREE.Color(q);
  const b = k.body([{ at: [0, .088, .2], r: [.032, .005] }, { at: [0, .096, .13], r: [.03, .014] }, { at: [0, .108, .075], r: [.047, .04] }, { at: [0, .12, .015], r: [.058, .057] }, { at: [0, .132, -.035], r: [.055, .059] }, { at: C, r: [.041, .045] }, { at: nk(.4), r: [.027, .029] }, { at: nk(.75), r: [.0195, .021] }, { at: H, r: [.012, .012] }], tone, 12);
  k.shade(b, (px, py, pz, c) => { if (pz < -.045) c.lerp(col(py > .15 ? 0x3d6355 : 0x5d4c69), .7); else if (pz > .17) c.multiplyScalar(.4); else if (py < .085) c.multiplyScalar(.8); });
  const pale = col(tone).lerp(col(0xc4c8ce), .35).getHex(), wing = s => { const w = k.body([{ at: [s * .036, .15, -.05], r: [.008, .012] }, { at: [s * .049, .14, -.02], r: [.012, .034] }, { at: [s * .05, .13, .03], r: [.013, .036] }, { at: [s * .038, .117, .085], r: [.011, .024] }, { at: [s * .016, .105, .15], r: [.006, .008] }], pale, 8); return k.shade(w, (px, py, pz, c) => { if (pz > .12 || (pz > .025 && pz < .035 && py < .15)) c.multiplyScalar(.32); }); };
  return k.put([b, wing(1), wing(-1), k.put(k.ball(1, col(tone).multiplyScalar(.8).getHex()), { at: H, scale: [.0195, .0205, .0235] }), k.rod([H[0], H[1] - .003, H[2] - .018], [H[0], H[1] - (peck ? .026 : .009), H[2] - .045], .0065, 0x4a4648, .002, 5), ...[-1, 1].flatMap(q => [k.ball(.0042, 0xc8662a, q * .0175, H[1] + .004, H[2] - .008), k.rod([q * .022, .08, 0], [q * .022, .006, -.005], .0045, 0xa3525a, .0045, 5), k.box(.02, .006, .038, 0xa3525a, q * .022, .004, -.013)])], { at: [x, y, z], rot: [0, yaw, 0] });
}

export function build(k, detail) {
  const far = detail > 0, S = [], base = [], paving = [], metal = [], gold = [], cloth = [], cup = [], extra = [], R = far ? 20 : 72, h = k.hash, tone = (hex, i, j, a = .1) => new k.THREE.Color(hex).multiplyScalar(1 - a / 2 + h(i, j) * a).getHex();
  const T = (p, hex = STONE) => S.push(turned(k, p, hex, R, true)), Q = (p, hex = STONE) => base.push(turned(k, p, hex, 4)), H = (p, hex = STONE) => S.push(turned(k, p, hex, 6));

  // ---- the island: a collar of old setts, two curved granite steps, York stone on top
  if (far) paving.push(turned(k, [[3.4, 0], [3.4, Y1], [3.02, Y1], [3.02, Y2], [0, Y2]], GRAN, 24, true), turned(k, [[4.15, 0], [4.12, .034], [3.38, .036]], 0x6f6d66, 24, true));
  else {
    paving.push(turned(k, [[4.16, 0], [4.13, .022], [3.36, .03]], 0x4d5038, 64, true), turned(k, [[3.38, 0], [3.38, Y1 - .02], [3, Y1 - .02], [2.98, Y2 - .012], [0, Y2 - .012]], 0x5b574f, 64, true));
    for (let r = 0; r < 6; r++) { const r0 = 3.42 + r * .122, n = Math.round(TAU * r0 / .19); for (let i = 0; i < n; i++) { const a = (i + (r % 2) * .5) / n * TAU, w = TAU / n, q = h(i, r + 3); paving.push(wedge(k, r0, r0 + .11, a, a + w * .93, 0, .036 + q * .009, .012, tone([0x85837f, 0x7a7674, 0x8d8a80, 0x716f70][q * 4 | 0], i, r, .16), 1, true)); } }
    for (let i = 0; i < 24; i++) paving.push(wedge(k, 2.95, 3.4, i / 24 * TAU + .002, (i + 1) / 24 * TAU - .002, 0, Y1, .014, tone(GRAN, i, 1, .14), 4));
    for (let i = 0; i < 20; i++) paving.push(wedge(k, 2.62, 3.02, i / 20 * TAU + .062, (i + 1) / 20 * TAU + .058, Y1 - .02, Y2, .014, tone(GRAN, i, 2, .14), 4));
    for (let i = 0; i < 14; i++) paving.push(wedge(k, 1.3, 2.612, i / 14 * TAU + .003, (i + 1) / 14 * TAU - .003, Y2 - .02, Y2, .005, tone(YORK, i, 3, .2), 5));
  }
  // ---- the square seat everybody eats lunch on
  Q([[1.42, Y2 - .02], [1.42, .69], [1.455, .69], ...(far ? [[1.455, SEAT]] : arc(1.43, .775, .025, .025, 0, 90, 4)), [.6, SEAT]], STONE2);
  if (!far) for (let s = 0; s < 4; s++) { const g = []; for (const x of [-.49, .49]) g.push(k.box(.006, .005, .72, 0x6f6a5d, x, SEAT - .0012, 1.09), k.box(.006, .34, .004, 0x7b7566, x, .52, 1.4195), k.box(.006, .09, .004, 0x7b7566, x, .735, 1.4545)); base.push(...k.put(g, { rot: [0, s * Math.PI / 2, 0] })); }
  // ---- pedestal
  Q([[.76, SEAT], [.76, .985], [.735, .99], ...arc(.735, 1.02, .03, .03, -90, 90, far ? 2 : 6), [.725, 1.055], [.715, 1.075], ...(far ? [] : [[.69, 1.082], [.655, 1.1], [.62, 1.135], [.592, 1.18], [.575, 1.225]]), [.565, 1.25], [.552, 1.25]]);
  for (let s = 0; s < 4; s++) base.push(k.put(framed(k, 1.104, 1.25, 2.375, far ? [[0, .552], [.13, .552], [.17, .505]] : [[0, .55], [.003, .552], [.118, .552], [.121, .561], [.133, .563], [.142, .556], [.146, .546], [.158, .538], [.168, .522], [.176, .518], [.18, .505]], STONE), { rot: [0, s * Math.PI / 2, 0] }));
  Q([[.552, 2.375], [.566, 2.375], [.566, 2.395], ...(far ? [] : [[.572, 2.42], [.59, 2.45], [.622, 2.485], [.66, 2.512]]), [.7, 2.53], [.7, 2.548], [.765, 2.552], [.765, 2.655], [.75, 2.665], ...(far ? [] : [[.68, 2.69], [.61, 2.715], [.56, 2.74]]), [.535, PED], [.3, PED]]);
  k.put(base, { rot: [0, TURN, 0] }); S.push(...base);
  // ---- column: Attic-looking base, swelling shaft, egg-and-dart capital
  const shaft = []; for (let i = 0; i <= (far ? 3 : 14); i++) { const t = i / (far ? 3 : 14); shaft.push([.398 - .062 * t ** 1.7, 3.12 + t * 5.06]); }
  T([[.44, PED], ...arc(.45, 2.835, .075, .075, -90, 90, far ? 3 : 10), [.468, 2.912], [.468, 2.935], ...(far ? [] : [[.45, 2.945]]), ...arc(.437, 2.97, .03, .026, -80, 90, far ? 2 : 6), [.43, 2.998], [.43, 3.018], ...(far ? [] : [[.416, 3.04], [.405, 3.075]]), ...shaft, ...(far ? [] : [[.34, 8.215], [.352, 8.235]]), [.352, 8.25], ...arc(.35, 8.275, .034, .024, -80, 85, far ? 2 : 6), [.342, 8.302], [.338, 8.32], [.338, 8.44], [.352, 8.445], [.352, 8.462], [.366, 8.464], [.366, 8.482], [.38, 8.484], [.38, 8.502], ...(far ? [[.47, 8.63]] : [[.402, 8.52], [.426, 8.55], [.443, 8.585], [.448, 8.62], [.44, 8.64]]), [.44, 8.66]]);
  if (!far) for (let i = 0; i < 20; i++) { const a = (i + .5) / 20 * TAU, put = (g, da = 0) => S.push(...k.put([g].flat(), { rot: [0, a + da, 0] }));
    const egg = k.paint(new k.THREE.SphereGeometry(1, 10, 8), 0xd2c8b1); put(k.put(egg, { at: [0, 8.583, .428], rot: [.42, 0, 0], scale: [.039, .056, .036] }));
    const U = []; for (let j = 0; j <= 10; j++) { const t = Math.PI * (j / 10) - Math.PI / 2; U.push([Math.sin(t) * .056, 8.588 - Math.cos(t) * .078, .432 + (1 - Math.cos(t)) * .022 - .004]); } U.unshift([-.056, 8.64, .462]); U.push([.056, 8.64, .462]); put(k.tube(U, .0085, STONE, 12, 5)); put(k.put(k.spire(.012, 0, .11, STONE, 4), { at: [0, 8.64, .458], rot: [Math.PI + .38, 0, 0] }), TAU / 40); }
  S.push(k.put(turned(k, [[.1, 8.652], [.475, 8.652], [.475, 8.665], [.492, 8.672], [.492, 8.775], ...(far ? [[.53, 8.82]] : [[.5, 8.782], [.505, 8.797], [.52, 8.81], [.532, 8.815]]), [.532, 8.838], [.52, 8.843], [.2, CAP]], STONE, 4), { rot: [0, TURN, 0] }));
  // ---- the turned foot of the dial stone, then six sides all the way up
  const Z = CAP; T([[.31, Z - .01], [.33, Z + .02], ...(far ? [[.335, Z + .15]] : arc(.2, Z + .11, .138, .13, -40, 78, 9)), [.21, Z + .262], [.2, Z + .275], ...(far ? [] : [[.18, Z + .3], [.168, Z + .35], [.166, Z + .4], [.172, Z + .44]]), [.18, Z + .47], ...arc(.185, Z + .497, .03, .024, -80, 80, far ? 2 : 6), [.185, Z + .53], [.19, Z + .56]]);
  H([[.17, Z + .53], ...(far ? [[.2, Z + .56], [.295, Z + .74]] : arc(.17, Z + .72, .125, .17, -78, 0, 8)), [.3, Z + .77], [.312, Z + .775], [.312, Z + .83], [.3, Z + .84], ...(far ? [] : [[.275, Z + .87], [.283, Z + .91]]), [.3, Z + .95], [.3, Z + 1.5], ...(far ? [] : [[.29, Z + 1.545], [.262, Z + 1.585]]), [.228, Z + 1.615], [.212, Z + 1.66], [.088, Z + 2.78], [.07, Z + 2.8], [.046, Z + 2.93], [0, Z + 2.935]]);
  for (let i = 0; i < 6; i++) { const d = dialOf(i); S.push(k.put(k.cyl(.5, .485, .1, STONE, far ? 14 : 40, 0, 0, 0, Math.PI / 2, 0, 0), { at: [d.n[0] * .341, Z + 1.25, d.n[2] * .341], rot: [0, d.a, 0], scale: [DW, DH, 1] }));
    const g = new k.THREE.CircleGeometry(.5, far ? 14 : 48), uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, (i % 3 + uv.getX(j)) / 3, 1 - ((i / 3 | 0) + 1 - uv.getY(j)) / 2);
    extra.push(k.put(k.paint(g, 0xffffff), { at: [d.n[0] * .3925, Z + 1.25, d.n[2] * .3925], rot: [0, d.a, 0], scale: [DW, DH, 1] })); metal.push(...gnomon(k, d));
    if (!far) gold.push(k.put(turned(k, [[.052, 0], [.05, .005], [.036, .011], [.018, .015], [0, .016]], 0xf0c050, 20, true), { at: [0, 1, 2].map(j => d.n[j] * .392 + d.t[j] * d.root[0] + (j === 1 ? Z + 1.25 + d.root[1] : 0)), rot: [Math.PI / 2, d.a, 0].map((v, j) => j === 1 ? 0 : v), scale: 1 })); }
  if (!far) gold.forEach((g, i) => { const d = dialOf(i), c = [0, 1, 2].map(j => d.n[j] * .392 + d.t[j] * d.root[0] + (j === 1 ? Z + 1.25 + d.root[1] : 0)); g.translate(-c[0], -c[1], -c[2]); g.rotateY(d.a); g.translate(...c); });
  gold.push(turned(k, [[.05, Z + 2.92], [.05, Z + 2.945], [.03, Z + 2.95], ...arc(0, Z + 3.03, .098, .098, -72, 90, far ? 6 : 14)], 0xf2c04e, far ? 10 : 28, true));
  const dials = k.decal(k.merge(extra.splice(0)), CW * 3, CH * 2, c => { for (let i = 0; i < 6; i++) drawDial(c, i, k); }, { key: 'seven-dials-faces', rough: .72, glow: .32 }); extra.push(dials);

  // ---- cut letters on the two long-view sides, bronze plaque on a third
  if (!far) {
    const side = (g, s) => k.put(g, { rot: [0, TURN + s * Math.PI / 2, 0] }), uvs = (g, u0, u1) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u0 + (u1 - u0) * u.getX(i)); return g; };
    extra.push(k.decal(k.merge([side(uvs(k.card(.72, .74, 0, 1.83, .507), 0, .5), 0), side(uvs(k.card(.72, .74, 0, 1.83, .507), .5, 1), 2)]), 2048, 1052, (c, w, H2) => {
      const say = (x, L, size, y0, step) => L.forEach((t, i) => { const [s, z] = Array.isArray(t) ? t : [t, size]; c.font = `500 ${z}px 'Cormorant Garamond', 'Hoefler Text', Baskerville, Georgia, serif`; const y = y0 + i * step; c.fillStyle = '#ded6c2'; c.fillText(s, x + 4, y + 5); c.fillStyle = '#837c6d'; c.fillText(s, x, y); }); c.clearRect(0, 0, w, H2); c.textAlign = 'center'; c.textBaseline = 'middle';
      say(512, ['UNVEILED', 'BY HER MAJESTY', ['QUEEN BEATRIX', 114], 'OF THE', 'NETHERLANDS', '29 JUNE 1989'], 96, 170, 140); say(1536, ['This Sundial', 'was built in 1694 by', 'Edward Pierce', 'and Thomas Neale', 'removed from', 'Seven Dials in 1773', 'and rebuilt', '1989'], 100, 96, 122);
    }, { clear: 1, key: 'seven-dials-letters', rough: .9 }));
    base.length = 0; metal.push(side(k.rbox(.66, .46, .022, .006, 0x4a3b2a, 0, 1.84, .514), 3));
    extra.push(k.decal(side(k.card(.63, .43, 0, 1.84, .5265), 3), 1024, 700, (c, w, H2) => {
      c.fillStyle = '#2e2a26'; c.fillRect(0, 0, w, H2); for (let j = 0; j < 260; j++) { c.fillStyle = `rgba(${j % 3 ? '120,82,48' : '70,110,96'},.07)`; const r = 20 + h(j, 5) * 90; c.beginPath(); c.arc(h(j, 6) * w, h(j, 7) * H2, r, 0, TAU); c.fill(); }
      c.strokeStyle = '#a87c4c'; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, H2 - 24); c.fillStyle = '#c99a62'; c.textAlign = 'center'; c.font = '600 44px Georgia, serif'; c.fillText('How To Tell The Time', w / 2, 78); c.font = '25px Georgia, serif'; c.fillText('Add or take off the minutes shown', w / 2, 126); c.fillText('to turn sundial time into Greenwich Mean Time', w / 2, 160);
      const x0 = 130, x1 = 890, y0 = 200, y1 = 580; c.fillStyle = '#6d4a2d'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.lineWidth = 2; c.strokeStyle = '#c0925c'; for (let i = 0; i <= 12; i++) { c.beginPath(); c.moveTo(x0 + (x1 - x0) * i / 12, y0); c.lineTo(x0 + (x1 - x0) * i / 12, y1); c.stroke(); } for (let i = 0; i <= 8; i++) { const y = y0 + (y1 - y0) * i / 8; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.fillStyle = '#c99a62'; c.font = '22px Georgia, serif'; c.textAlign = 'right'; const v = 20 - i * 5; c.fillText((v > 0 ? '+' : '') + v, x0 - 12, y + 8); }
      c.strokeStyle = '#f0cd92'; c.lineWidth = 6; c.beginPath(); for (let d = 0; d <= 365; d += 3) { const B = TAU * (d - 81) / 364, E = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B); c.lineTo(x0 + (x1 - x0) * d / 365, (y0 + y1) / 2 + E / 20 * (y1 - y0) / 2); } c.stroke(); // equation of time, the true curve
      c.fillStyle = '#c99a62'; c.textAlign = 'center'; c.font = '24px Georgia, serif'; 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ').forEach((m, i) => c.fillText(m, x0 + (x1 - x0) * (i + .5) / 12, y1 + 34));
    }, { key: 'seven-dials-plaque', rough: .45 }));
    // ---- regulars: pigeons, and somebody's flat white
    cloth.push(...pigeon(k, .1, 2.70, .66, 2.4), ...pigeon(k, -.62, 2.70, -.12, -1.1, 0x74797f), ...pigeon(k, 1.0, SEAT, -1.05, .7, 0x8f949b, 1), ...pigeon(k, -2.3, Y2, 1.2, 2.2, 0x7b8087, 1), ...pigeon(k, -2.05, Y2, 1.75, -.6, 0x6b6660));
    cup.push(k.lathe([[0, 0], [.028, 0], [.038, .095], [.041, .097], [.041, .105], [.036, .108], [.034, .116], [0, .116]], 0xe9e6df, 16, -.55, SEAT, 1.62), k.lathe([[.0335, .035], [.0372, .075]], 0x9a7046, 16, -.55, SEAT, 1.62));
  }
  extra.push({ geo: k.merge(S), mat: portland(k) });
  return { parts: { plain: [...paving, ...cup], metal, gold, ...(cloth.length ? { cloth } : {}) }, extra };
}
