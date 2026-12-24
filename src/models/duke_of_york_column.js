// Duke of York Column. Everything stands in one turned joint ("base"): inside it the monument's own axes are x and z, and the Duke faces +z (south-south-east, over the Mall).
export const meta = {
  id: 'duke_of_york_column', name: 'Duke of York Column',
  about: "Every soldier gave a day's pay for it. Wags said the Duke, who died deep in debt, stood so high to escape his creditors.",
  kind: 'landmark', at: [51.50631, -0.131735],
  replaces: [27850, 27851],
  solid: [[[4.51, 1.2], [1.2, -4.51], [-4.51, -1.2], [-1.2, 4.51]]],
};
const GREY = 0xb0aea8, BLUE = 0x92979b, PINK = 0xaa9c94, BRONZE = 0x4d4a3c, TAU = Math.PI * 2;
const S0 = 8.12, S1 = 33.1, NC = 26; // shaft: foot, top, number of courses

// ---- granite: crystals, block joints, rain streaks, floodlights after dark
let granite, bronze;
const NOISE = `varying vec3 gP, gN; uniform float uNight;
float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
function material(k, name, o, colour, light) {
  const m = new k.THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP, gN;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = position; gN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 N = normalize(gN); float px = length(fwidth(gP));\n${colour}\n}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .01) { vec3 N = normalize(gN); ${light} }`);
  };
  m.customProgramCacheKey = () => name; m.name = name; return m;
}
const graniteMat = k => granite ??= material(k, 'york-granite', { roughness: .8 }, `
  float big = gn(gP * .6) * .6 + gn(gP * 2.3) * .4, run = gn(vec3(gP.x * 3.4, gP.y * .2, gP.z * 3.4));
  diffuseColor.rgb *= .86 + big * .26; if (abs(N.y) < .6) diffuseColor.rgb *= mix(1., .87 + run * .24, smoothstep(3., 9., gP.y) * .8 + .2);
  float fl = clamp(1. - px * 26., 0., 1.); if (fl > 0.) { float g = gn(gP * 60.), b = step(.73, gn(gP * 95. + 7.)), w = step(.76, gn(gP * 80. + 31.)); diffuseColor.rgb *= 1. + ((g - .5) * .42 - b * .38 + w * .16) * fl; }
  bool shaft = gP.y > ${S0.toFixed(2)} && gP.y < ${S1.toFixed(2)}; float r = length(gP.xz);
  if (shaft && r < 1.9) { float q = (gP.y - ${S0.toFixed(2)}) / ${((S1 - S0) / NC).toFixed(5)}, c = floor(q), v = clamp(1. - px * 7., 0., 1.), u = atan(gP.x, gP.z) / 6.2831853 * 6. + mod(c, 2.) * .5, f = fract(q), fu = fract(u);
    float j = min(min(f, 1. - f) * .96, min(fu, 1. - fu) * r * 1.047); diffuseColor.rgb *= 1. - (1. - smoothstep(.006, .02, j)) * .42 * v; float h = gh(vec3(floor(u), c, 5.)); diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.93, .95, .97), vec3(1.07, 1.03, 1.0), h), .85); }
  if (gP.y > 1.3 && gP.y < 5.2 && abs(N.y) < .5) { float q = (gP.y - 1.42) / .74, c = floor(q), u = dot(gP, vec3(N.z, 0., -N.x)) / 1.74 + mod(c, 2.) * .5, f = fract(q), fu = fract(u), v = clamp(1. - px * 12., 0., 1.);
    float j = min(min(f, 1. - f) * .74, min(fu, 1. - fu) * 1.74); diffuseColor.rgb *= 1. - (1. - smoothstep(.004, .014, j)) * .45 * v; diffuseColor.rgb *= .95 + gh(vec3(floor(u) + N.x * 9., c, 3. + N.z * 5.)) * .1; }
  if (gP.y < .8 && abs(N.y) < .5) { float u = dot(gP, vec3(N.z, 0., -N.x)) / 2.2 + step(.4, gP.y) * .5, fu = fract(u); diffuseColor.rgb *= 1. - (1. - smoothstep(.004, .014, min(fu, 1. - fu) * 2.2)) * .45 * clamp(1. - px * 12., 0., 1.); }
  diffuseColor.rgb *= .8 + .2 * smoothstep(0., .5, gP.y + run * .25);
  if (gP.y > 31.5 && gP.y < 38.) diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.76, .86, .8), .6 * smoothstep(.45, .85, run) * smoothstep(31.5, 34., gP.y));`, `
  vec3 e = vec3(.1); for (int i = 0; i < 4; i++) { float a = 1.5708 * float(i) + .7854; vec3 l = vec3(sin(a) * 9., .6, cos(a) * 9.) - gP; float d = length(l); e += max(0., dot(N, l / d) + .16) * 26. / (d * 7. + 18.); }
  if (gP.y > 34.) e += .55 * max(0., .45 - N.y * .5); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .57) * e * .62 * uNight * (.35 + .65 * smoothstep(.5, 7., gP.y));`);
const bronzeMat = k => bronze ??= material(k, 'york-bronze', { roughness: .46, metalness: .42 }, `
  float run = gn(vec3(gP.x * 9., gP.y * 1.3, gP.z * 9.)), b = gn(gP * 5.); diffuseColor.rgb *= .8 + b * .4;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.17, .25, .2), .4 * smoothstep(.5, .85, run) * smoothstep(-.3, .6, N.y + .3));`,
  `totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .6) * uNight * (gP.y > 30. ? 1.2 * max(.1, .55 - N.y * .5 + N.z * .25) : .25);`);

export function build(k, detail) {
  const far = detail > 0, { box, put, skin, shade, body, tube, lathe, rod, plate, capsule } = k, G = [], B = [], I = [];
  const tone = (h, f) => new k.THREE.Color(h).multiplyScalar(f).getHex(), lb = (r, hex, ...p) => k.paint(new k.THREE.SphereGeometry(r, 8, 6), hex, ...p);
  /** square moulding: profile [[half width, y], ...] going up, closed with a lid */
  const sq = (p, hex) => skin([...p, [0, p[p.length - 1][1]]].map(([w, y]) => [[-w, y, w], [w, y, w], [w, y, -w], [-w, y, -w]]), hex, { closeU: true, smooth: false });
  const arc = (r, R, y, n = far ? 4 : 9) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + i / n * Math.PI; return [R + Math.cos(a) * r, y + r + Math.sin(a) * r]; });

  // ---- pedestal: two broad steps, moulded foot, plain ashlar die with the little stair door, deep cornice
  G.push(sq([[3.3, 0], [3.3, .36], [3.27, .4]], tone(GREY, .93)), sq([[2.98, .4], [2.98, .78], [2.95, .82]], GREY));
  G.push(sq([[2.82, .82], [2.82, 1.08], [2.79, 1.14], [2.7, 1.2], [2.64, 1.28], [2.62, 1.38], [2.56, 1.42]], tone(GREY, 1.02)));
  const D = 2.52, dw = .5, dh = 3.42, dd = .42;
  if (far) G.push(sq([[D, 1.42], [D, 5.12]], GREY)); else G.push(k.prism([[-D, -D], [D, -D], [D, D], [dw, D], [dw, D - dd], [-dw, D - dd], [-dw, D], [-D, D]], 1.42, dh, GREY), k.prism([[-D, -D], [D, -D], [D, D], [-D, D]], dh, 5.12, GREY));
  G.push(sq([[2.4, 5.1], [2.57, 5.1], [2.6, 5.16], [2.6, 5.24], [2.64, 5.28], [2.72, 5.42], [2.8, 5.48], [2.8, 5.54], [3.0, 5.6], [3.02, 5.62], [3.02, 5.86], [3.08, 5.94], [3.1, 6.02], [3.1, 6.08], [2.62, 6.2]], tone(GREY, 1.02)));
  // door: iron leaf set back in a granite architrave
  if (!far) {
    const fr = (w, h, t) => plate([[-w - t, 0], [-w, 0], [-w, h], [w, h], [w, 0], [w + t, 0], [w + t, h + t], [-w - t, h + t]], .1, tone(GREY, 1.05), [], .014);
    G.push(put(fr(dw, dh - 1.42, .17), { at: [0, 1.42, D + .035] }), box(1.62, .11, .2, tone(GREY, 1.05), 0, dh + .24, D + .08), box(1.5, .06, .14, tone(GREY, .95), 0, dh + .16, D + .06));
    const dz = D - dd + .06; B.push(box(1, 2, .05, 0x23251f, 0, 2.42, dz)); for (const y of [1.78, 2.42, 3.06]) for (const x of [-.235, .235]) B.push(k.rbox(.36, .5, .05, .012, 0x2f3128, x, y, dz + .03)); for (let i = 0; i < 6; i++) for (const x of [-.45, 0, .45]) B.push(lb(.014, 0x3c3d30, x, 1.6 + i * .33, dz + .032)); B.push(lb(.035, 0x8d7440, .4, 2.36, dz + .05));
    // ventilation slits of the stair, on the other three sides
    for (let s = 1; s < 4; s++) I.push(put([box(.16, .72, .02, 0x0c0d0e, 0, 3.55, D + .001)], { rot: [0, s * Math.PI / 2, 0] })), G.push(put([box(.07, .86, .05, tone(GREY, 1.05), -.115, 3.55, D + .012), box(.07, .86, .05, tone(GREY, 1.05), .115, 3.55, D + .012), box(.16, .07, .05, tone(GREY, 1.05), 0, 3.945, D + .012), box(.16, .07, .05, tone(GREY, 1.05), 0, 3.155, D + .012)], { rot: [0, s * Math.PI / 2, 0] }));
  }

  // ---- column foot, bluer granite
  const seg = far ? 20 : 64;
  G.push(sq([[2.38, 6.18], [2.38, 6.92], [2.35, 6.96]], BLUE));
  G.push(lathe([[2.2, 6.95], ...arc(.41, 1.93, 6.96), [1.98, 7.78], [1.98, 7.9], [1.88, 7.93], [1.8, 8.0], [1.765, 8.12]], BLUE, seg));

  // ---- shaft of pink Peterhead granite, with the gentle swelling of a Tuscan column
  const rad = y => { const t = (y - S0) / (S1 - S0); return 1.75 - .05 * t - .2 * t * t; };
  { const n = far ? 5 : 26, p = []; for (let i = 0; i <= n; i++) { const y = S0 + (S1 - S0) * i / n; p.push([rad(y), y]); } G.push(lathe(p, PINK, seg)); }
  // stair windows, winding up with the 168 steps
  if (!far) for (let i = 0; i < 10; i++) { const y = 10.2 + i * 2.36, a = [0, Math.PI][i % 2], r = rad(y); I.push(put(box(.15, .62, .05, 0x0c0d0e, 0, y, r - .012), { rot: [0, a, 0] })); G.push(put([box(.24, .05, .06, tone(PINK, .86), 0, y - .335, r - .012), box(.05, .62, .06, tone(PINK, .8), -.1, y, r - .016), box(.05, .62, .06, tone(PINK, .8), .1, y, r - .016)], { rot: [0, a, 0] })); }

  // ---- Tuscan capital and the square balcony
  G.push(lathe([[1.5, 33.1], ...arc(.075, 1.5, 33.1, 5), [1.5, 33.26], [1.49, 33.66], [1.54, 33.68], [1.54, 33.75], [1.6, 33.78], [1.6, 33.84], [1.7, 33.9], [1.84, 34.0], [1.92, 34.1], [1.94, 34.17]], tone(PINK, 1.02), seg));
  G.push(sq([[0, 34.16], [1.98, 34.16], [2.0, 34.18], [2.0, 34.56], [2.04, 34.6], [2.12, 34.68], [2.14, 34.72], [2.14, 34.84], [2.11, 34.87]], tone(PINK, 1.04)));
  { const y = 34.87, R = 2.0, h = 1.12, K = 0x1a1c1d, n = far ? 4 : 27; // iron railing
    for (let s = 0; s < 4; s++) { const t = { rot: [0, s * Math.PI / 2, 0] }, g = [box(R * 2 + .06, .05, .07, K, 0, y + h, R), box(R * 2, .035, .035, K, 0, y + .1, R)]; if (!far) g.push(box(R * 2, .03, .03, K, 0, y + h - .17, R));
      for (let i = 1; i < n; i++) g.push(box(far ? .05 : .022, h, far ? .05 : .022, K, -R + i / n * R * 2, y + h / 2, R)); g.push(box(.07, h + .06, .07, K, R, y + h / 2, R)); if (!far) { g.push(lb(.07, K, R, y + h + .12, R)); for (let i = 0; i < n; i++) g.push(k.paint(new k.THREE.TorusGeometry(.055, .009, 4, 8), K, -R + (i + .5) / n * R * 2, y + h - .085, R)); } I.push(put(g, t)); } }

  // ---- drum and dome, after Wren's Monument
  const SG = far ? 16 : 48; G.push(lathe([[1.36, 34.86], [1.36, 35.1], [1.28, 35.16], [1.22, 35.22], [1.22, 36.5], [1.27, 36.54], [1.3, 36.62], [1.4, 36.68], [1.42, 36.72], [1.42, 36.82], [1.3, 36.88], [1.24, 36.9], [1.18, 37.06], [1.07, 37.22], [.95, 37.33], [.88, 37.37], [.88, 37.44], [.84, 37.48], [.82, 37.72], [.86, 37.76], [.86, 37.82], [0, 37.82]], tone(GREY, .96), SG));
  if (!far) { G.push(k.around(12, 0, () => box(.09, 1.28, .05, GREY, 0, 35.86, 1.225), Math.PI / 12)); I.push(put(k.rbox(.6, 1.22, .05, .02, 0x22241f, 0, 35.8, 1.21), { rot: [0, Math.PI, 0] })); }

  // ---- the Duke, modelled as a man 1.80 m tall facing +z in his Garter robes, then scaled to 4.11 m
  const N = [], C = BRONZE, C2 = tone(BRONZE, .8), C3 = tone(BRONZE, 1.25), n8 = far ? 6 : 14;
  const rings = (l, h = C, s = n8) => N.push(body(l.map(([x, y, z, a, b]) => ({ at: [x, y, z], r: [a, b ?? a] })), h, s));
  /** bent limb: points smoothed by a spline, rings carried along without twisting */
  const limb = (l, h = C, n = n8) => { const T = k.THREE, V = q => new T.Vector3(...q), cv = new T.CatmullRomCurve3(l.map(q => V(q))), m = l.length - 1, e = far ? 1 : 4, rows = []; let u = null;
    for (let i = 0; i <= m * e; i++) { const t = i / (m * e), P = cv.getPoint(t), d = cv.getTangent(t), a = Math.min(m - 1, Math.floor(i / e)), f0 = i / e - a, f = f0 * f0 * (3 - 2 * f0), R = j => (l[a][j] ?? l[a][3]) * (1 - f) + (l[a + 1][j] ?? l[a + 1][3]) * f; u = (u || (Math.abs(d.z) < .9 ? V([0, 0, 1]) : V([1, 0, 0]))).addScaledVector(d, -u?.dot(d) || 0); if (!i) u.addScaledVector(d, -u.dot(d)); u.normalize(); const w = d.clone().cross(u), ring = z => Array.from({ length: n }, (_, j) => { const b = j / n * TAU; return P.clone().addScaledVector(u, Math.cos(b) * R(3) * z).addScaledVector(w, Math.sin(b) * R(4) * z).toArray(); }); if (!i) rows.push(ring(0)); rows.push(ring(1)); if (i === m * e) rows.push(ring(0)); }
    N.push(skin(rows, h, { closeU: true })); };
  /** upright limb: level rings, so nothing twists; closed top and bottom */
  const post = (l, h = C, n = n8) => N.push(skin([[...l[0].slice(0, 3), 0], ...l, [...l[l.length - 1].slice(0, 3), 0]].map(([x, y, z, a, b]) => Array.from({ length: n }, (_, j) => { const t = j / n * TAU; return [x + Math.sin(t) * a, y, z + Math.cos(t) * (b ?? a)]; })), h, { closeU: true }));
  N.push(lathe([[.35, 0], [.35, .035], [.33, .045], [0, .045]], C2, far ? 10 : 28));
  for (const [s, f, o] of [[1, .1, .035], [-1, -.02, 0]]) { const y = .04; // stockinged legs, his left foot forward
    post([[s * .1 + o, y + .04, f - .03, .042, .048], [s * .1 + o, y + .12, f - .03, .042, .048], [s * .1 + o, y + .24, f - .036, .056, .064], [s * .1 + o, y + .34, f - .034, .068, .077], [s * .1 + o * .9, y + .44, f * .8 - .015, .062, .07], [s * .098 + o * .7, y + .52, f * .6 + .004, .072, .077], [s * .096 + o * .4, y + .66, f * .4, .088, .096], [s * .09, y + .8, f * .2, .1, .12]]);
    rings([[s * .1 + o, y + .035, f - .09, .03, .035], [s * .1 + o, y + .04, f - .05, .046, .046], [s * .115 + o, y + .045, f + .03, .046, .045], [s * .13 + o, y + .034, f + .1, .05, .034], [s * .14 + o, y + .025, f + .16, .026, .02]], C2, far ? 5 : 10);
    if (!far) { N.push(put(k.torus(.071, .011, C3), { at: [s * .098 + o * .8, y + .475, f * .7 - .005], rot: [Math.PI / 2, 0, 0], scale: [1, 1.1, 1] })); for (const q of [-1, 1]) N.push(put(lb(.03, C3), { at: [s * .125 + o + q * .022, y + .075, f + .06], scale: [1, .5, .7] })); } }
  // puffed trunk hose, slashed; doublet and sash
  { const rows = [[.7, .1], [.72, .195], [.8, .235], [.9, .225], [.98, .19], [1.02, .17]].map(([y, r]) => Array.from({ length: far ? 10 : 44 }, (_, j) => { const a = j / (far ? 10 : 44) * TAU, q = r + (far ? 0 : (j % 4 < 2 ? .008 : -.008)); return [Math.sin(a) * q, y, Math.cos(a) * q * .86]; })); N.push(skin(rows, C, { closeU: true })); }
  post([[0, .98, 0, .172, .142], [0, 1.1, .012, .176, .15], [0, 1.24, .02, .198, .155], [0, 1.37, .01, .205, .138], [0, 1.45, -.005, .165, .1], [0, 1.49, -.01, .1, .08], [0, 1.54, -.01, .075, .072]], C, far ? 8 : 22);
  if (!far) { N.push(put(k.torus(.176, .02, C3), { at: [0, 1.0, .004], rot: [Math.PI / 2, 0, 0], scale: [1, .86, 1] })); for (let i = 0; i < 7; i++) N.push(lb(.011, C3, 0, 1.06 + i * .05, .163 + Math.sin(i / 6 * Math.PI) * .012)); }
  // the great mantle: open in front, folds deepening to the hem, thrown back over his right shoulder and trailing behind
  { const cols = far ? 12 : 72, L = [[1.5, .115, .1, .5], [1.47, .175, .125, .42], [1.42, .245, .155, .4], [1.34, .275, .178, .46], [1.2, .292, .2, .62], [1.02, .302, .218, .78], [.8, .312, .238, .84], [.55, .328, .262, .88], [.3, .345, .29, .9], [.1, .362, .32, .9], [.05, .37, .335, .9]].reverse();
    const mk = o => L.map(([y, rx, rz, gap]) => Array.from({ length: cols + 1 }, (_, j) => { const u = j / cols, a = gap + (TAU - gap * 2) * u, d = Math.max(0, 1.45 - y) / 1.45, amp = far ? 0 : .034 * d ** .7, w = (Math.sin(a * 13 + Math.sin(a * 3) * 1.6 + y * .5) * .7 + Math.sin(a * 23 + 1.3) * .3) * amp, back = Math.max(0, -Math.cos(a)) * d * d * .06; return [Math.sin(a) * (rx + w - o), y, Math.cos(a) * (rz + w + back - o) - .02]; }));
    const out = skin(mk(0), C), inn = skin(mk(.016).map(r => r.reverse()), tone(BRONZE, .55)); N.push(out, inn);
    if (!far) for (const e of [0, cols]) N.push(tube(mk(.008).map(r => r[e]), .017, C3, 30, 6)); // the rolled front edges
  }
  // cape-collar and right shoulder hood
  if (!far) { const r = (y, a, b, z) => Array.from({ length: 28 }, (_, j) => { const t = .3 + (TAU - .6) * j / 27; return [Math.sin(t) * a, y - Math.max(0, -Math.cos(t)) * .02, Math.cos(t) * b + z]; }); const cape = [r(1.27, .374, .205, -.012), r(1.33, .362, .2, -.012), r(1.39, .325, .188, -.014), r(1.44, .262, .168, -.017), r(1.485, .18, .135, -.018), r(1.53, .1, .092, -.012), r(1.545, .085, .08, -.01)]; N.push(skin(cape, C, {}), tube(cape[0], .012, C3, 40, 6), skin(cape.slice(0, 5).map(q => q.map(([x, y, z]) => [x * .97, y, z * .97]).reverse()), tone(BRONZE, .55))); }
  // arms: left hand on the sword hilt, right hand gathering the mantle cords at his chest
  limb([[.13, 1.435, -.01, .045], [.18, 1.425, -.01, .068], [.232, 1.385, -.004, .08], [.264, 1.32, .002, .08], [.288, 1.25, .01, .076], [.315, 1.12, .035, .07], [.3, 1.04, .11, .066], [.272, 1.0, .19, .058], [.262, .985, .22, .046]]); limb([[.262, .985, .215, .032], [.252, .975, .25, .043, .034], [.24, .955, .28, .03]], C3, 8);
  limb([[-.13, 1.435, -.01, .045], [-.18, 1.425, -.01, .068], [-.232, 1.385, -.004, .08], [-.268, 1.32, .002, .08], [-.3, 1.25, .01, .076], [-.315, 1.13, .06, .07], [-.24, 1.115, .165, .066], [-.15, 1.17, .22, .056], [-.115, 1.195, .232, .044]]); limb([[-.12, 1.192, .23, .032], [-.075, 1.222, .238, .036, .042], [-.03, 1.245, .232, .03]], C3, 8);
  // sword at his left side
  N.push(rod([.25, .93, .275], [.36, .2, -.12], .016, C2, .01, 6), rod([.18, .915, .27], [.33, .925, .28], .011, C3, .011, 6), rod([.25, .93, .275], [.24, 1.02, .3], .013, C3, .013, 6), lb(.024, C3, .238, 1.035, .304));
  if (!far) {
    const ch = Array.from({ length: 19 }, (_, i) => { const a = -1.3 + i / 18 * 2.6; return [Math.sin(a) * .135, 1.475 - Math.cos(a) * .15 + .015, .098 + Math.cos(a) * .067]; }); // collar of the Order, with the George
    for (const [i, p] of ch.entries()) N.push(put(lb(i % 2 ? .012 : .019, C3), { at: p, scale: [1, 1, .55] })); N.push(lb(.03, C3).scale(.8, 1.2, .5).translate(0, 1.285, .18));
    N.push(put(plate(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, r = i % 2 ? .028 : .062; return [Math.sin(a) * r, Math.cos(a) * r]; }), .014, C3, [], .003), { at: [.2, 1.29, .155], rot: [0, .75, 0] })); // Garter star on the left breast
    for (const s of [-1, 1]) { N.push(lb(.022, C3, s * .1, 1.475, .108), tube([[s * .1, 1.47, .1], [s * .07, 1.34, .19], [s * .035, 1.2, .21], [s * .045 - .01, .95, .2], [s * .055 - .01, .72, .225]], .011, C3, 24, 6), put(lathe([[0, 0], [.03, .002], [.026, .07], [.014, .09], [.02, .105], [0, .12]], C3, 10), { at: [s * .055 - .01, .62, .226] })); } // cords and tassels
  }
  // head: heavy Hanoverian face, high forehead, short brushed hair; one surface, pushed in and out
  { const prof = [[1.47, .072, .07, -.008], [1.53, .066, .072, .004], [1.552, .07, .088, .016], [1.572, .08, .1, .02], [1.6, .087, .104, .019], [1.655, .088, .106, .012], [1.71, .085, .103, .005], [1.75, .073, .09, -.002], [1.775, .05, .062, -.005], [1.788, .02, .026, -.006], [1.79, 0, 0, -.006]];
    const at = y => { let i = 0; while (i < prof.length - 2 && y > prof[i + 1][0]) i++; const p = prof[i], q = prof[i + 1], t = Math.min(1, (y - p[0]) / (q[0] - p[0])); return [1, 2, 3].map(j => p[j] + (q[j] - p[j]) * t); };
    const line = [[0, 1.738], [.8, 1.728], [1.15, 1.69], [1.5, 1.668], [1.85, 1.6], [2.3, 1.56], [3.15, 1.545]], hair = a => { let i = 0; while (i < line.length - 2 && a > line[i + 1][0]) i++; const p = line[i], q = line[i + 1]; return p[1] + (q[1] - p[1]) * (a - p[0]) / (q[0] - p[0]); };
    const bump = [[.036, 1.693, .011, .024, .008], [.034, 1.673, -.015, .018, .011], [.034, 1.671, .011, .012, .0075], [.014, 1.631, .011, .008, .007], [.052, 1.64, .007, .02, .018], [.05, 1.585, .009, .022, .02], [0, 1.609, .01, .026, .006], [0, 1.594, .01, .021, .006], [0, 1.601, -.008, .03, .0035], [0, 1.581, -.005, .02, .006], [0, 1.563, .015, .022, .012], [0, 1.72, .005, .05, .02]];
    const face = (x, y) => { let d = 0; const X = Math.abs(x); for (const [bx, by, h, sx, sy] of bump) d += h * Math.exp(-(((X - bx) / sx) ** 2) - ((y - by) / sy) ** 2); const t = (1.694 - y) / .066; if (t > 0) d += (.01 + .024 * Math.min(t, 1)) * Math.exp(-((x / (.009 + .006 * Math.min(t, 1))) ** 2)) * (t < 1 ? Math.min(1, t * 4) : Math.exp(-(((t - 1) / .1) ** 2))); return d; };
    const nr = far ? 9 : 64, nc = far ? 10 : 72, rows = Array.from({ length: nr + 1 }, (_, i) => { const y = 1.47 + .32 * (1 - (1 - i / nr) ** 1.12), [rx, rz, oz] = at(y); return Array.from({ length: nc }, (_, j) => { const u = j / nc * TAU, a = u - .42 * Math.sin(u), b = Math.min(a, TAU - a), S = Math.sin(a), Q = Math.cos(a), over = far ? 0 : Math.max(0, Math.min(1, (y - hair(b)) / .012)) * Math.min(1, rx / .05), curl = over * (.011 + .005 * Math.sin(y * 210 + Math.sin(a * 7) * 1.7) * Math.sin(a * 11 + y * 60)), f = far || Q < .1 ? 0 : face(S * rx, y) * Math.min(1, Q * 2.5); return [S * (rx + curl), y + curl * .5, Q * (rz + curl) + oz + f]; }); });
    const g = [skin(rows, C, { closeU: true })]; if (!far) for (const s of [-1, 1]) g.push(put(k.torus(.017, .007, C), { at: [s * .092, 1.648, .002], rot: [0, s * 1.25, 0], scale: [.8, 1.35, 1] }), put(lb(.014, C2), { at: [s * .09, 1.645, .002], scale: [.5, 1.3, 1] }));
    N.push(...put(g, { at: [0, -1.5 * .08, 0], scale: 1.08 })); }
  const duke = k.merge(N.flat(3)); put(duke, { at: [0, 37.8, 0], scale: (41.99 - 37.8) / 1.815 }); B.push(duke);

  const nz = a => k.merge(a.flat(4).map(g => g.index ? g.toNonIndexed() : g));
  const stone = shade(nz(G), (x, y, z, c) => { const under = (y > 4.85 && y < 5.12) || (y > 33.3 && y < 33.68) ? .9 : 1; c.multiplyScalar(under); });
  return { parts: {}, joints: { base: { at: [0, 0, 0], rot: [0, .525, 0], parts: { matte: I }, extra: [{ geo: stone, mat: graniteMat(k) }, { geo: nz(B), mat: bronzeMat(k) }] } } };
}
