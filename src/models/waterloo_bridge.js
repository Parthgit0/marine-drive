// Waterloo Bridge (Sir Giles Gilbert Scott, 1945): dressing around the deck, parapet walls and pier stubs that src/ground.js already draws.
// Worked in the bridge's own axes: u runs along the deck from the Strand to the South Bank, v across it (+ is upstream, west), y up. Turned to the map at the end.
const DX = .4867, DZ = .8736, CX = 3.1, CZ = 4.6, TURN = -Math.atan2(DZ, DX), END = 145.2;
const map = (u, v) => [CX + u * DX - v * DZ, CZ + u * DZ + v * DX];
// centre lines of the game's own parapet walls, [u, v], and the outlines of its four piers beyond the deck, clockwise from the deck
const EDGE = { 1: [[-146, 12.95], [-116.4, 12.9], [-39, 12.77], [37.5, 12.65], [146, 12.72]], '-1': [[-146, 12.93], [-116.6, 12.92], [-35, 12.88], [42, 12.85], [146, 12.81]] };
const edge = (u, s) => { const L = EDGE[s]; let i = 1; while (i < L.length - 1 && u > L[i][0]) i++; const [a, b] = [L[i - 1], L[i]], t = (u - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; };
const PIERS = [
  { u: -114.3, w: [[-112.2, 12.9], [-112.2, 13.4], [-113.96, 17.38], [-114.48, 17.44], [-116.4, 13.3], [-116.4, 12.9]], e: [[-116.5, -12.9], [-114.99, -16.02], [-114.36, -16.2], [-112.5, -12.9]] },
  { u: -37, w: [[-34.78, 12.8], [-34.78, 13.45], [-36.54, 17.61], [-37.07, 17.68], [-39, 13.51], [-39, 12.8]], e: [[-39.25, -12.9], [-37.7, -16.06], [-37.05, -16.24], [-35.2, -12.9]] },
  { u: 39.8, w: [[41.83, 12.7], [41.82, 13.79], [39.92, 17.97], [39.38, 18.01], [37.54, 13.73], [37.54, 12.7]], e: [[37.9, -12.9], [39.66, -16.24], [40.32, -16.4], [42.16, -12.9]] },
  { u: 116.6, w: [[118.74, 12.75], [118.72, 13.18], [116.91, 17.31], [116.38, 17.36], [114.52, 13.18], [114.5, 12.75]], e: [[114.5, -12.87], [116.18, -16.33], [116.83, -16.5], [118.73, -12.87]] },
];
export const meta = {
  id: 'waterloo_bridge', name: 'Waterloo Bridge',
  about: "Londoners call it the Ladies' Bridge: women did much of the building work while the men were away in the Second World War.",
  kind: 'landmark', at: [51.5086, -0.1169], replaces: [],
  solid: PIERS.flatMap(p => [1, -1].map(s => { const e = edge(p.u, s) * s; return [[p.u - 2.6, e - .2], [p.u + 2.6, e - .2], [p.u + 2.6, e + .2], [p.u - 2.6, e + .2]].map(q => map(...q)); })), // the railing runs straight on past the pier heads
};
const STONE = 0xdcd6c8, PALE = 0xe2ddd0, SHADE = 0xc2bcae, RAIL = 0xc3c7c4, POST = 0xaeb4b2;
const LIGHT = `vec3 river(float u, float t) { float a = sin(u * .045 + t * .21) * .5 + .5, b = sin(u * .021 - t * .13 + 1.7) * .5 + .5, c = sin(u * .11 - t * .5) * .5 + .5; return mix(mix(vec3(1., .72, .5), vec3(.95, .5, .72), a), vec3(.5, .62, 1.), b * .75) * (.6 + .4 * c); }`;

// ---- Portland stone in big sawn slabs, rain-washed where it faces the weather, black under ledges, green at the tide line; the river lights wash it after dark
let stoneM, ledM, poolM;
function stoneMat(k) {
  if (stoneM) return stoneM; const m = stoneM = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88 });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight; s.uniforms.uT = k.U.uTime;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 bP, bN;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvec2 q0 = position.xz - vec2(${CX}, ${CZ}); bP = vec3(dot(q0, vec2(${DX}, ${DZ})), position.y, dot(q0, vec2(-${DZ}, ${DX}))); bN = vec3(dot(normal.xz, vec2(${DX}, ${DZ})), normal.y, dot(normal.xz, vec2(-${DZ}, ${DX})));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 bP, bN; uniform float uNight, uT; ${LIGHT}
float bh(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float bn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(bh(i), bh(i + vec2(1, 0)), f.x), mix(bh(i + vec2(0, 1)), bh(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 N = normalize(bN); bool wall = abs(N.y) < .6; float side = abs(N.x) > .55 ? bP.z : bP.x; vec2 q = wall ? vec2(side, bP.y) : bP.xz;
  diffuseColor.rgb *= .86 + .2 * bn(q * .35) + .1 * bn(q * 2.3) + .05 * bn(q * 19.);
  if (wall) { bool band = bP.y > -1.62 && abs(bP.z) > 12.; vec2 S = band ? vec2(1.83, 4.) : vec2(1.83, .92); float c = floor((bP.y + 7.) / S.y), x = side / S.x + (band ? 0. : mod(c, 2.) * .5), y = fract((bP.y + 7.) / S.y), f = fract(x); float px = max(fwidth(side), fwidth(bP.y));
    float j = min(f, 1. - f) * S.x; if (!band) j = min(j, min(y, 1. - y) * S.y); float v = clamp(1.25 - px * 14., 0., 1.); diffuseColor.rgb *= 1. - (1. - smoothstep(.006, .02 + px, j)) * .34 * v;
    diffuseColor.rgb *= 1. + (bh(vec2(floor(x), c + 9.)) - .5) * .13;
    float run = bn(vec2(side * 2.6, bP.y * .35)) * .6 + bn(vec2(side * 7., bP.y * .5)) * .4; diffuseColor.rgb *= 1. - .17 * smoothstep(.45, .85, run) * (bP.y < -.3 ? 1. : .5); if (band) diffuseColor.rgb *= 1. - .3 * exp((bP.y + .36) * 5.) * step(bP.y, -.36);
    float tide = smoothstep(-3.7 + bn(vec2(side * .9, 1.)) * .35, -4.55, bP.y); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.36, .4, .27), tide); }
  else if (N.y < 0.) diffuseColor.rgb *= .8; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01 && bP.y < -.3) { float a = abs(bP.z), w = a > 12.4 ? exp((bP.y + .45) * 1.5) * .85 : (a > 9. ? .2 * exp((bP.y + 1.6) * .55) : .05); if (abs(bN.y) > .6 && a > 12.95) w = .1; totalEmissiveRadiance += diffuseColor.rgb * river(bP.x, uT) * w * uNight; }`);
  };
  m.customProgramCacheKey = () => 'waterloo-stone'; m.name = 'waterlooStone'; return m;
}
/** The line of light along each side (the Illuminated River lights of 2021): a dull diffuser by day. */
function ledMat(k) {
  if (ledM) return ledM; const m = ledM = new k.THREE.MeshStandardMaterial({ color: 0xb4b6b4, roughness: .5 }); m.userData.noShadow = true;
  m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.uniforms.uT = k.U.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float bU;').replace('#include <begin_vertex>', `#include <begin_vertex>\nbU = dot(position.xz, vec2(${DX}, ${DZ}));`); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float bU; uniform float uNight, uT; ${LIGHT}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += river(bU, uT) * 1.7 * uNight;'); };
  m.customProgramCacheKey = () => 'waterloo-led'; return m;
}
/** Soft pools of lamplight on the pavement, seen only at night. */
function poolMat(k) {
  if (poolM) return poolM; const T = k.THREE, m = poolM = new T.MeshBasicMaterial({ color: 0xffc98a, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); m.userData.noShadow = true;
  m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 bQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nbQ = uv * 2. - 1.;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 bQ; uniform float uNight;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat r2 = dot(bQ, bQ); diffuseColor.a = uNight * .2 * pow(max(0., 1. - r2), 2.);'); };
  m.customProgramCacheKey = () => 'waterloo-pool'; return m;
}

export function build(k, detail) {
  const far = detail > 0, T = k.THREE, stone = [], paint = [], dark = [], glow = [], signal = [], led = [], pools = [];
  // ---- a heap of flat quads, turned into one geometry
  const GAP = far ? 0x98a19e : 0x7a8482, heap = () => { const P = []; return { q(a, b, c, d) { P.push(...a, ...b, ...c, ...a, ...c, ...d); }, geo(hex) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return k.paint(g, hex); } }; };
  /** A profile [[outward, y], ...], listed from the road side over the top and down the river side, drawn along the parapet line. */
  const sweep = (prof, us, s, hex) => { const h = heap(); for (let i = 0; i < us.length - 1; i++) { const a = us[i], b = us[i + 1], ea = edge(a, s), eb = edge(b, s); for (let j = 0; j < prof.length - 1; j++) { const [o, y] = prof[j], [p, z] = prof[j + 1], A = [a, y, s * (ea + o)], B = [b, y, s * (eb + o)], C = [b, z, s * (eb + p)], D = [a, z, s * (ea + p)]; s > 0 ? h.q(A, D, C, B) : h.q(A, B, C, D); } } return h.geo(hex); };
  const cut = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), LONG = [-END, -116.4, -76, -37, 0, 39.8, 78, 116.6, END];
  for (const s of [1, -1]) {
    stone.push(sweep([[-.36, .05], [-.36, .3], [-.31, .35], [.31, .35], [.36, .3], [.36, .2], [.8, .15], [.84, .09], [.84, -.2]], LONG, s, PALE));      // kerb under the railing, and the string course that draws the bridge's long line
    stone.push(sweep([[.84, -.2], [.62, -.3], [.4, -.36], [.4, -1.46], [.3, -1.58]], LONG, s, STONE), sweep([[.3, -1.58], [-2.75, -1.86]], LONG, s, SHADE));
    led.push(sweep([[.46, -.37], [.46, -.43], [.4, -.43]], LONG, s, 0xffffff));
    // railing: the game's low wall stands inside it, so bars pass through and show on both faces
    dark.push(sweep([[-.19, .34], [-.19, 1], [.19, 1], [.19, .34]], LONG, s, GAP));
    paint.push(sweep(far ? [[-.3, .97], [-.3, 1.13], [.3, 1.13], [.3, .97]] : [[-.23, .96], [-.3, .99], [-.32, 1.05], [-.29, 1.12], [-.18, 1.165], [0, 1.18], [.18, 1.165], [.29, 1.12], [.32, 1.05], [.3, .99], [.23, .96]], LONG, s, RAIL));
    if (!far) {
      const h = heap(), p = heap(), bar = (H, u, w, d, y0, y1, side) => { const e = edge(u, s), v0 = s * e + side * .185, v1 = s * e + side * d, a = u - w / 2, b = u + w / 2, F = side > 0; const A = [a, y0, v1], B = [b, y0, v1], C = [b, y1, v1], D = [a, y1, v1], a0 = [a, y0, v0], b0 = [b, y0, v0], c0 = [b, y1, v0], d0 = [a, y1, v0]; if (F) { H.q(A, B, C, D); H.q(a0, A, D, d0); H.q(B, b0, c0, C); } else { H.q(B, A, D, C); H.q(A, a0, d0, D); H.q(b0, B, C, c0); } };
      const N = 121, bay = END * 2 / N; for (let i = 0; i <= N; i++) { const u = -END + i * bay; for (const f of [1, -1]) { if (i && i < N) bar(p, u, .09, .295, .34, 1, f); if (i < N) for (let j = 1; j < 11; j++) bar(h, u + bay * j / 11, .034, .262, .35, .975, f); } }
      paint.push(h.geo(RAIL), p.geo(POST));
    }
  }
  // ---- two haunched box beams side by side. They look like arches but work as beams, which is why the piers can be so slim
  const P = PIERS.map(p => p.u), soffit = u => { const top = -2.12, low = -4.25; let d = 99; for (const p of P) d = Math.min(d, Math.max(0, Math.abs(u - p) - 1.6)); const x = Math.max(0, 1 - d / 36.6); return top + (low - top) * Math.pow(x, 2.1); };
  const stops = [-END, ...P, END], us = stops.slice(1).flatMap((b, i) => cut(stops[i], b, far ? 8 : i && i < 4 ? 34 : 14).slice(i ? 1 : 0));
  for (const s of [1, -1]) { const o = heap(), n = heap(), b = heap(), V0 = s * 2.3, V1 = s * 10.15; for (let i = 0; i < us.length - 1; i++) { const a = us[i], c = us[i + 1], ya = soffit(a), yc = soffit(c), f = (H, v, dir) => dir > 0 ? H.q([a, ya, v], [c, yc, v], [c, -1.52, v], [a, -1.52, v]) : H.q([c, yc, v], [a, ya, v], [a, -1.52, v], [c, -1.52, v]); f(o, V1, s); f(n, V0, -s); const l = Math.min(V0, V1), r = Math.max(V0, V1); b.q([a, ya, l], [c, yc, l], [c, yc, r], [a, ya, r]); } stone.push(o.geo(STONE), n.geo(SHADE), b.geo(SHADE)); }
  if (!far) { // ribs under the footways, and the cross walls between the beams
    for (const s of [1, -1]) for (let i = -39; i < 40; i++) { const u = i * 3.66, e = edge(u, s), a = s * 10.1, b = s * (e - .1), g = heap(), w = .16, L = u - w, R = u + w, y = -1.6, z = -2.02, f = (A, B, C, D) => s > 0 ? g.q(A, B, C, D) : g.q(D, C, B, A); f([L, z, a], [L, y - .08, b], [L, -1.5, b], [L, -1.5, a]); f([R, y - .08, b], [R, z, a], [R, -1.5, a], [R, -1.5, b]); f([L, z, a], [R, z, a], [R, y - .08, b], [L, y - .08, b]); f([L, y - .08, b], [R, y - .08, b], [R, -1.5, b], [L, -1.5, b]); stone.push(g.geo(SHADE)); }
    for (let i = -11; i < 12; i++) { const u = i * 12.8; if (P.some(p => Math.abs(p - u) < 3)) continue; const y = Math.max(soffit(u) + .25, -2.9); stone.push(k.box(.5, -1.5 - y, 4.7, SHADE, u, (y - 1.5) / 2, 0)); }
  }
  // ---- piers: rounded cutwaters that follow the map's outlines, a low plinth, and a flat stone head behind the railing
  const round = (ring, r) => { // outward offset with rounded corners; ring in [u, v]
    let A = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; A += p[0] * q[1] - q[0] * p[1]; }); const L = A > 0 ? ring : [...ring].reverse(), n = L.length, out = [], m = far ? 1 : 5;
    for (let i = 0; i < n; i++) { const a = L[(i + n - 1) % n], b = L[i], c = L[(i + 1) % n], t0 = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2; let d = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.PI / 2 - t0; while (d < -.01) d += Math.PI * 2; while (d > Math.PI * 2) d -= Math.PI * 2; if (d > Math.PI) { out.push([b[0] + Math.cos(t0) * r, b[1] + Math.sin(t0) * r]); continue; } const N = Math.max(1, Math.ceil(d / 1.6 * m)); for (let j = 0; j <= N; j++) out.push([b[0] + Math.cos(t0 + d * j / N) * r, b[1] + Math.sin(t0 + d * j / N) * r]); } return out; };
  for (const p of PIERS) {
    const all = [...p.w, ...p.e]; stone.push(k.prism(round(all, .55), -8, -4.7, SHADE), k.box(4.1, 3.4, 20.4, STONE, p.u, -3.2, 0));
    for (const R of [p.w, p.e]) { // stone up to the string course, then the railing goes round, so the deck keeps one unbroken line
      const s = Math.sign(R[0][1]), O = round(R, .38), I = round(R, .3), mid = [R.reduce((t, q) => t + q[0], 0) / R.length, R.reduce((t, q) => t + q[1], 0) / R.length], inner = O.map(q => q.map((c, i) => mid[i] + (c - mid[i]) * .74)).reverse();
      stone.push(k.prism(round(R, .34), -4.9, -.1, STONE), k.prism(round(R, .62), -.2, .13, PALE), k.prism(round(R, .42), .1, .34, PALE), k.prism(round(R, .2), 1, 1.075, SHADE)); dark.push(k.prism(round(R, .22), .3, 1.06, GAP)); paint.push(k.prism(O, .97, 1.15, RAIL, [inner]));
      if (!far) for (let i = 0, left = .1; i < I.length; i++) { const a = I[i], b = I[(i + 1) % I.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; left < l; left += .22) { const u = a[0] + (b[0] - a[0]) * left / l, v = a[1] + (b[1] - a[1]) * left / l; if (Math.abs(v) > edge(u, s) + .3) paint.push(k.box(.034, .64, .1, RAIL, u, .655, v, 0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0)); } left -= l; } }
  }
  // ---- abutments, and a plain stone block where each railing ends
  for (const e of [1, -1]) { stone.push(k.box(2.4, 7.6, 27.2, STONE, e * (END + .9), -3.95, 0));
    for (const s of [1, -1]) { const v = s * edge(e * END, s), u = e * (END + .1); stone.push(k.box(1.7, 1.36, .98, STONE, u, .7, v), k.box(1.86, .16, 1.14, PALE, u, 1.44, v), k.spire(.46, 1.52, 1.64, PALE, 4, .3).translate(u, 0, v), k.box(1.8, .26, 1.08, SHADE, u, .13, v)); } }
  // ---- lamps: slim tapering columns on the line of the railing, one arm over the footway
  const LU = [-139.5, P[0], -88.5, -62.8, P[1], -11.4, 14.2, P[2], 65.4, 91, P[3], 139.5];
  for (const s of [1, -1]) for (const u of LU) {
    const e = s * edge(u, s), at = [u, 0, e], turn = [0, s > 0 ? Math.PI : 0, 0], put = g => k.put(g, { at, rot: turn });                              // built with the arm towards +z
    if (far) { paint.push(put(k.cyl(.05, .1, 7.2, POST, 4, 0, 4.6, 0)), put(k.box(.07, .07, 1.5, POST, 0, 8.05, .7))); glow.push(put(k.box(.26, .08, .7, 0xffd9a0, 0, 7.98, 1.5))); continue; }
    paint.push(...[k.lathe([[.31, .3], [.31, 1.2], [.27, 1.27], [.17, 1.34], [.15, 1.9], [.17, 1.94], [.17, 2], [.105, 2.06], [.06, 7.3], [.085, 7.34], [.085, 7.42], [.05, 7.46], [.045, 7.8], [0, 7.86]], POST, 12), k.tube([[0, 7.4, 0], [0, 7.86, .2], [0, 8.08, .62], [0, 8.12, 1.1]], .036, POST, 10, 6), k.put(k.lathe([[.0, .1], [.09, .095], [.16, .05], [.17, 0], [.15, -.03]], RAIL, 14), { at: [0, 8.1, 1.45], scale: [1, 1, 2.6] })].map(put));
    glow.push(put(k.put(k.lathe([[.15, 0], [.12, -.045], [0, -.065]].reverse(), 0xffdcA6, 14), { at: [0, 8.08, 1.45], scale: [1, 1, 2.5] })));
    pools.push(k.put(new T.PlaneGeometry(13, 11), { at: [u, .15, e - s * 3.6], rot: [-Math.PI / 2, 0, 0] }));
  }
  // ---- the pair of amber lights over the middle of each channel, for the boats
  if (!far) for (const s of [1, -1]) for (const c of [(P[0] + P[1]) / 2, (P[1] + P[2]) / 2, (P[2] + P[3]) / 2]) for (const d of [-.7, .7]) { const v = s * (edge(c, s) + .5); paint.push(k.box(.3, .34, .2, 0x2a2d2e, c + d, -1.3, v)); signal.push(k.cyl(.1, .1, .06, 0xff8a1c, 12, c + d, -1.3, v + s * .11, Math.PI / 2)); }
  stone.push(k.prism([[-END, -12.6], [END, -12.6], [END, 12.5], [-END, 12.5]], -1.5, -.12, SHADE)); // the slab, out of sight under the road
  const spin = g => k.put(g, { at: [CX, 0, CZ], rot: [0, TURN, 0] }), one = L => spin(k.merge(L.map(g => g.index ? g.toNonIndexed() : g)));
  const extra = [{ geo: one(stone), mat: stoneMat(k) }, { geo: one(led), mat: ledMat(k) }]; if (pools.length) extra.push({ geo: one(pools), mat: poolMat(k) });
  if (!far) { const cards = [1, -1].flatMap(e => [1, -1].map(s => k.put(k.card(1.36, .3), { at: [e * (END + .1), .98, s * (edge(e * END, s) - .497)], rot: [0, s > 0 ? Math.PI : 0, 0] }))); extra.push(k.decal(one(cards), 768, 170, (c, w, h) => { c.fillStyle = '#4c4031'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b79a63'; c.lineWidth = 5; c.strokeRect(11, 11, w - 22, h - 22); c.fillStyle = '#d8bd84'; c.font = `600 74px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WATERLOO BRIDGE', w / 2, h / 2 + 4, w - 70); }, { key: 'waterloo-name', rough: .45 })); }
  return { parts: { paint: one(paint), plain: one(dark), glow: one(glow), ...(signal.length ? { signal: one(signal) } : {}) }, extra };
}
