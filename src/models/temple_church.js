// Temple Church. Modelled square to its own axis (x = towards the altar, z = its south side, origin = middle of the Round), then turned 7 degrees on to the map.
// Beside it, in Church Court, stands the column with two Templars on one horse.
export const meta = {
  id: 'temple_church', name: 'Temple Church',
  about: 'The Knights Templar built it round, like the Church of the Holy Sepulchre; the Patriarch of Jerusalem consecrated it in 1185.',
  kind: 'landmark', at: [51.5132, -0.1104],
  replaces: [33015, 33016, 33017, 33018, 33019, 33020, 33021, 33022, 33023],
  solid: [[[14.5, 18.8], [17.1, 18.8], [17.1, 21.4], [14.5, 21.4]], [[-8.1, -18.8], [0.1, -19.8], [0.5, -16.5], [-7.7, -15.4]]],
};
const PI = Math.PI, RAD = PI / 180, CX = -1.6, CZ = -3.1, TURN = 7.15 * RAD, COL = [15.8, 20.1];
const WARM = 0xb5aa96, WARM2 = 0xa99e8a, GREY = 0xaaa291, GREY2 = 0xa09887, PALE = 0xc2b9a6, LEAD = 0x8f999a, SLATE = 0x6a6966, IRON = 0x17191b, OAK = 0x4a3626, BRONZE = 0x57462f;

// ---- ashlar: small medieval courses that follow the curve of the Round, soot and rain streaks, floodlights after dark
let ashlar, leaded, statue;
function bronzeMat(k) { // dark weathered bronze, with a little light from below at night
  if (statue) return statue; const m = statue = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .45 });
  m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .78, .5) * uNight * (.75 - dot(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz) * .6);'); };
  m.customProgramCacheKey = () => 'temple-bronze'; m.name = 'bronze'; return m;
}
function stoneMat(k) {
  if (ashlar) return ashlar;
  const m = ashlar = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP, gN;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = position; gN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 gP, gN; uniform float uNight;
float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 N = normalize(gN); float px = length(fwidth(gP)), big = gn(gP * .45) * .6 + gn(gP * 1.7) * .4, run = gn(vec3(gP.x * 2.6, gP.y * .2, gP.z * 2.6));
  diffuseColor.rgb *= .7 + big * .4; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.7, .7, .72), smoothstep(.45, .85, run) * .75);
  diffuseColor.rgb *= mix(vec3(.7, .71, .66), vec3(1.), smoothstep(-.1, 1.5, gP.y + run * .8));
  if (abs(N.y) < .55 && distance(gP.xz, vec2(${COL[0].toFixed(1)}, ${COL[1].toFixed(1)})) > 1.6) { vec2 q = gP.xz - vec2(${CX}, ${CZ}), n = normalize(N.xz); float r = length(q), u = dot(gP, vec3(n.y, 0., -n.x)); if (r < 11.6 && dot(q / r, n) > .985) u = atan(q.x, q.y) * (r > 8. ? 10. : 5.6);
    float c = floor(gP.y / .25), L = .4 + gh(vec3(c, 3., 9.)) * .2; vec2 w = vec2(u / L + gh(vec3(c, 1., 5.)) * 7., gP.y / .25), f = fract(w), a = min(f, 1. - f) * vec2(L, .25); float v = clamp(1.25 - px * 9., 0., 1.);
    diffuseColor.rgb *= 1. + (gh(vec3(floor(w), 2.)) - .5) * .34 * v; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.02, .97, .89), step(.72, gh(vec3(floor(w), 6.))) * v); diffuseColor.rgb *= 1. - (1. - smoothstep(.004, .016, min(a.x, a.y))) * .3 * v; }
  float fl = clamp(1. - px * 26., 0., 1.); if (fl > 0.) diffuseColor.rgb *= 1. + (gn(gP * 42.) - .5) * .28 * fl; if (N.y > .6) diffuseColor.rgb *= vec3(.8, .82, .74); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { vec3 N = normalize(gN); float up = (.14 + .86 * exp(-gP.y * .17)) * (.55 + .45 * gn(vec3(gP.xz * .33, 1.))), lift = .26 * smoothstep(11., 12.6, gP.y) * exp(-max(0., gP.y - 12.) * .2); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .76, .47) * (up * .56 + lift) * (.72 - N.y * .5) * uNight; }`);
  };
  m.customProgramCacheKey = () => 'temple-ashlar'; m.name = 'ashlar'; return m;
}
// ---- leaded glass: dull from outside by day, saints and medallions in colour once the lamps are lit inside
function glassMat(k) {
  if (leaded) return leaded; const W = 512, H = 1024, T = k.THREE;
  const paint = lit => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), h = k.hash, RUBY = [150, 18, 26], BLUE = [22, 52, 142], GOLD = [218, 164, 54], GRN = [34, 96, 62], PEARL = [214, 206, 176];
    const ink = (q, v) => { const f = .7 + v * .5; return lit ? `rgb(${q.map(a => Math.min(255, a * f * 1.05) | 0)})` : `rgb(${q.map((a, i) => (a * .13 + [40, 45, 49][i]) * f | 0)})`; };
    g.fillStyle = ink(BLUE, .2); g.fillRect(0, 0, W, H); const s = 26;
    for (let j = 0; j < H / s; j++) for (let i = 0; i < W / s; i++) { const v = h(i, j), q = v < .42 ? BLUE : v < .62 ? RUBY : v < .76 ? GRN : v < .91 ? GOLD : PEARL; g.fillStyle = ink(q, h(j, i + 40)); g.beginPath(); g.moveTo(i * s + s / 2, j * s); g.lineTo(i * s + s, j * s + s / 2); g.lineTo(i * s + s / 2, j * s + s); g.lineTo(i * s, j * s + s / 2); g.fill(); }
    for (let n = 0; n < 4; n++) for (const x of [128, 384]) { const y = 128 + n * 256, dot = (r, q, v, a = x, b = y) => { g.fillStyle = ink(q, v); g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); }; dot(104, GOLD, .7); dot(94, RUBY, .6); dot(82, BLUE, .9);
      for (let i = 0; i < 12; i++) dot(6, PEARL, .8, x + Math.cos(i * PI / 6) * 88, y + Math.sin(i * PI / 6) * 88);
      for (let i = 0; i < 2 + n % 2; i++) { const a = x + (i - (1 + n % 2) / 2) * 44, q = [GRN, RUBY, PEARL, GOLD][(i + n + (x > 200)) % 4]; g.fillStyle = ink(q, .9); g.beginPath(); g.moveTo(a - 13, y - 18); g.lineTo(a + 13, y - 18); g.lineTo(a + 21, y + 62); g.lineTo(a - 21, y + 62); g.fill(); dot(17, GOLD, 1, a, y - 34); dot(10, PEARL, 1, a, y - 33); } }
    g.strokeStyle = lit ? '#050506' : '#15181a'; g.lineWidth = 2.6; for (let i = -H; i < W + H; i += s) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + H, H); g.moveTo(i, 0); g.lineTo(i - H, H); g.globalAlpha = .55; g.stroke(); } g.globalAlpha = 1;
    g.lineWidth = 7; for (let y = 0; y <= H; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(.5, .25); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const m = leaded = new T.MeshStandardMaterial({ map: paint(false), emissiveMap: paint(true), emissive: 0xffffff, roughness: .22, metalness: .15 });
  m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= mix(.03, 1.05, uNight);'); };
  m.customProgramCacheKey = () => 'temple-glass'; m.name = 'leaded'; return m;
}

export function build(k, detail) {
  const { THREE, box, cyl, lathe, rod, ball, put, copy, skin, shade, paint, prism, plate, archPts, around } = k, hi = !detail, AN = hi ? 7 : 3;
  const torus = (R, t, hex, ...p) => paint(new THREE.TorusGeometry(R, t, 5, 14), hex, ...p), W = [], G = [], lead = [], slate = [], iron = [], wood = [], gold = [], glow = [], pale = [], bronze = [], dark = []; // W stone, G leaded glass

  // ---------- tools. Walls are drawn flat, facing +z, then placed or bent round a circle
  const shapeOf = (pts, holes = []) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(...p)))); return new THREE.ShapeGeometry(s); };
  const face = (pts, hex, holes) => paint(shapeOf(pts, holes), hex);
  const to = (l, x, z, ry = 0, y = 0) => put([l].flat(9), { at: [x, y, z], rot: [0, ry, 0] });
  const mv = (g, x, y, z = 0) => [g].flat(9).map(q => q.translate(x, y, z));
  /** Wrap flat work round the y axis: x runs along the curve, z stands out from radius R, a0 is the bearing from south towards east. */
  const bend = (l, R, a0) => [l].flat(9).map(g => { const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const a = a0 + P.getX(i) / R, r = R + P.getZ(i), s = Math.sin(a), c = Math.cos(a), nx = N.getX(i), nz = N.getZ(i); P.setXYZ(i, s * r, P.getY(i), c * r); N.setXYZ(i, nx * c + nz * s, N.getY(i), nz * c - nx * s); } return g; });
  /** Everything round an opening from the hood mould to the glass: profile [[how far outside the opening, how far out of the wall], ...] */
  const surround = (w, h, rise, prof, hex, n = AN) => skin(prof.map(([o, d]) => archPts(w + o * 2, h + o, rise, n).map(([x, y]) => [x, y, d])), hex, { closeU: true, smooth: false });
  const pane = (w, h, rise, d, g = G) => { const q = paint(shapeOf(archPts(w, h, rise, AN)), 0xffffff); q.translate(0, 0, d); g.push(q); return q; };
  const quad = (a, b, c, d, hex, nu = 1, nv = 1) => { const L = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), R = []; for (let i = 0; i <= nv; i++) R.push(Array.from({ length: nu + 1 }, (_, j) => L(L(a, b, j / nu), L(d, c, j / nu), i / nv))); return skin(R, hex, { smooth: false }); };
  /** Length of moulding along x, profile [[out, y], ...] upwards. */
  const mould = (w, prof, hex, n = 1) => skin(prof.map(([d, y]) => Array.from({ length: n + 1 }, (_, i) => [(i / n - .5) * w, y, d])), hex, { smooth: false });
  const shaft = (h, r, hex = PALE) => hi ? lathe([[r * 1.9, 0], [r * 1.9, r * .8], [r * 1.35, r * 1.5], [r * 1.5, r * 2], [r, r * 2.6], [r, h - r * 4.6], [r * 1.3, h - r * 4.4], [r, h - r * 4], [r * 1.15, h - r * 2.4], [r * 1.9, h - r * 1.1], [r * 2, h - r * .9], [r * 2, h]], hex, 8) : cyl(r, r, h, hex, 5, 0, h / 2);
  /** Buttress facing +z on the wall plane: stages [[projection, top y], ...], each with a sloping weathering on top. */
  const buttress = (w, stages, hex, tip = .55) => { const p = []; let y = 0; stages.forEach(([d, t], i) => { const nx = stages[i + 1]?.[0] ?? 0, s = (d - nx) * 1.15 + (i === stages.length - 1 ? tip * .3 : 0), a = w / 2 - (i ? .04 * i : 0), pr = [[0, y], [d, y], [d, t - s], [nx, t], [0, t]]; const g = plate(pr, a * 2, hex); p.push(put(g, { rot: [0, -PI / 2, 0] })); if (hi && s > .1) p.push(box(a * 2 + .1, .09, .1, PALE, 0, t - s, d)); y = t; }); return p; };

  // ---------- THE ROUND: aisle wall, 12 bays of 30 degrees. South is bay 0, the west door bay -3.
  const RA = 10.3, HA = 9.5, BW = 30 * RAD * RA;
  /** Bent wall: full height beside the opening, sill below and spandrel above it. */
  const holed = (w, y0, y1, o, hex, n = hi ? 3 : 1) => {
    if (!o) return quad([-w / 2, y0, 0], [w / 2, y0, 0], [w / 2, y1, 0], [-w / 2, y1, 0], hex, hi ? 8 : 4);
    const out = archPts(o.w + o.o * 2, o.h + o.o, 'round', o.n ?? AN).slice(2).map(([x, y]) => [x, y + o.y]), e = o.w / 2 + o.o, T = [quad([-w / 2, y0, 0], [-e, y0, 0], [-e, y1, 0], [-w / 2, y1, 0], hex, n), quad([e, y0, 0], [w / 2, y0, 0], [w / 2, y1, 0], [e, y1, 0], hex, n)];
    if (o.y > y0) T.push(quad([-e, y0, 0], [e, y0, 0], [e, o.y, 0], [-e, o.y, 0], hex, n)); for (let i = 0; i < out.length - 1; i++) { const a = out[i], b = out[i + 1]; T.push(quad([b[0], b[1], 0], [a[0], a[1], 0], [a[0], y1, 0], [b[0], y1, 0], hex)); } return T;
  };
  /** Norman window: hood, roll, shafts in the nook, deep splay. */
  const norman = (w, h, o) => {
    const d = o.d ?? .62, a = o.o, p = [surround(w, h, 'round', hi ? [[a + .16, 0], [a + .16, .1], [a + .06, .13], [a, .05], [a, -.06], [a - .06, -.1], [a - .06, -.22], [.1, -.24], [.06, -.3], [.06, -.4], [0, -d]] : [[a, 0], [a, -.2], [0, -d]], PALE)];
    if (hi) for (const s of [-1, 1]) p.push(mv(shaft(h - w / 2 + .1, .075), s * (w / 2 + a - .1), .0, -.12)); p.push(box(w + a * 2 + .3, .16, .3, PALE, 0, -.08, .02)); return p;
  };
  const aisle = (i, kind) => {
    const a = i * 30 * RAD, hex = i % 2 ? WARM : WARM2, p = [], g = [];
    const o = kind === 'win' ? { w: 1.35, h: 3.7, y: 3.7, o: .36 } : kind === 'door' ? { w: 2.1, h: 3.5, y: 0, o: 1.0, n: hi ? 16 : 4 } : null; p.push(holed(BW, 0, HA, o, hex));
    if (kind === 'win') { p.push(mv(norman(o.w, o.h, o), 0, o.y)); mv(pane(o.w, o.h, 'round', -.58, g), 0, o.y); if (hi) iron.push(...bend([1, 2, 3].map(j => box(o.w, .035, .035, IRON, 0, o.y + j * .82, -.53)), RA, a)); }
    if (kind !== 'door') p.push(mould(BW, [[.3, 0], [.3, .55], [.22, .68], [.1, .74], [.1, .9], [0, 1.02]], WARM2, hi ? 8 : 4)); // plinth
    if (kind !== 'door') p.push(mould(BW, [[0, 3.24], [.12, 3.3], [.12, 3.38], [0, 3.52]], PALE, hi ? 6 : 3));
    p.push(mould(BW, [[0, HA - .95], [.1, HA - .9], [.18, HA - .72], [.18, HA - .62], [0, HA - .55]], PALE, hi ? 8 : 4), mould(BW, [[0, HA - .06], [.1, HA - .02], [.1, HA + .08], [-.24, HA + .24], [-.5, HA + .08], [-.5, HA - .6]], PALE, hi ? 8 : 4));
    if (hi) for (let j = 0; j < 9; j++) p.push(box(.2, .26, .2, WARM2, (j - 4) * BW / 9, HA - 1.02, .08));
    W.push(...bend(p, RA, a)); G.push(...bend(g, RA, a));
  };
  for (const i of [1, 0, -1, -2, -4, -5, -6]) aisle(i, 'win'); aisle(-3, 'door'); aisle(-7, 'blank');
  for (const s of [1, -1]) { const a = s > 0 ? 50.5 : 129.5; W.push(...bend([quad([-1, 0, 0], [1, 0, 0], [1, HA, 0], [-1, HA, 0], WARM, 3), mould(2, [[0, HA - .06], [.1, HA - .02], [.1, HA + .08], [-.24, HA + .24], [-.5, HA + .08]], PALE, 3)], RA, a * RAD)); }
  for (const a of [45, 15, -15, -45, -75, -105, -135, -165, 165]) W.push(...to(buttress(1.25, [[.95, 3.35], [.72, 6.5], [.45, 8.4]], a % 4 ? WARM2 : WARM), Math.sin(a * RAD) * (RA - .06), Math.cos(a * RAD) * (RA - .06), a * RAD));
  // lead roof of the aisle, with rolls
  const coneRoof = (r0, y0, r1, y1, hex, seg) => skin([Array.from({ length: seg }, (_, i) => [Math.sin(i / seg * 2 * PI) * r0, y0, Math.cos(i / seg * 2 * PI) * r0]), Array.from({ length: seg }, (_, i) => [Math.sin(i / seg * 2 * PI) * r1, y1, Math.cos(i / seg * 2 * PI) * r1])], hex, { closeU: true });
  lead.push(coneRoof(9.95, HA - .35, 5.6, 11.35, LEAD, hi ? 48 : 20)); if (hi) for (let i = 0; i < 48; i++) { const a = i / 48 * 2 * PI, s = Math.sin(a), c = Math.cos(a); if (s * 9.9 < 8.7) lead.push(rod([s * 9.9, HA - .33, c * 9.9], [s * 5.7, 11.36, c * 5.7], .045, 0x9da6a6, .045, 4)); }

  // ---------- the drum: eight clerestory windows, corbel table, battlements, cone of lead
  const RD = 5.7, Y0 = 10.9, HD = 15.9, DW = 2 * PI * RD / 8;
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4, o = { w: 1.05, h: 2.55, y: 12.05, o: .3, d: .5 }, g = [], p = [holed(DW, Y0, HD, o, i % 2 ? WARM : WARM2), mv(norman(o.w, o.h, o), 0, o.y), mould(DW, [[.16, Y0], [.16, 11.55], [0, 11.75]], WARM2, hi ? 6 : 2), mould(DW, [[0, 14.95], [.2, 15.06], [.24, 15.3], [.1, 15.42], [.1, HD]], PALE, hi ? 8 : 3)]; mv(pane(o.w, o.h, 'round', -.46, g), 0, o.y);
    if (hi) for (let j = 0; j < 9; j++) p.push(box(.2, .26, .2, WARM2, (j - 4) * DW / 9, 14.88, .1));
    W.push(...bend(p, RD, a)); G.push(...bend(g, RD, a)); const b = a + PI / 8; W.push(...to(buttress(.72, [[.34, 15.05]], WARM), Math.sin(b) * (RD - .05), Math.cos(b) * (RD - .05), b));
  }
  const NM = 20; for (let i = 0; i < NM; i++) { const a = (i + .5) / NM * 2 * PI, w = 2 * PI * RD / NM, m = w * .6; W.push(...bend([box(w, .5, .42, WARM, 0, HD + .15, -.11), box(w - m + .02, .1, .54, PALE, w / 2, HD + .42, -.11), box(m, .8, .42, i % 3 ? WARM : WARM2, 0, HD + .78, -.11), skin([[[-m / 2 - .06, HD + 1.16, .17], [m / 2 + .06, HD + 1.16, .17]], [[-m / 2 - .06, HD + 1.26, .17], [m / 2 + .06, HD + 1.26, .17]], [[-m / 2 - .06, HD + 1.42, -.11], [m / 2 + .06, HD + 1.42, -.11]], [[-m / 2 - .06, HD + 1.26, -.39], [m / 2 + .06, HD + 1.26, -.39]], [[-m / 2 - .06, HD + 1.16, -.39], [m / 2 + .06, HD + 1.16, -.39]]], PALE, { smooth: false }), ...[-1, 1].map(s => box(.02, .2, .5, PALE, s * (m / 2 + .05), HD + 1.24, -.11))], RD, a)); }
  const cone = [[5.35, HD - .1], [5.1, HD + .3], [2.7, 18.6], [.42, 21.2]]; lead.push(lathe(cone, LEAD, hi ? 40 : 16)); if (hi) for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, s = Math.sin(a), c = Math.cos(a), P = ([r, y]) => [s * r, y + .02, c * r]; lead.push(rod(P(cone[1]), P(cone[2]), .05, 0xa3acac, .045, 5), rod(P(cone[2]), P(cone[3]), .045, 0xa3acac, .02, 5)); }
  lead.push(lathe([[.5, 21.1], [.56, 21.2], [.4, 21.34], [.2, 21.7], [.12, 22.2], [.2, 22.3], [.0, 22.42]], LEAD, hi ? 12 : 6)); gold.push(ball(.19, 0xe0ad3c, 0, 22.5, 0), rod([0, 22.3, 0], [0, 24, 0], .03, 0xc99a35, .015, 5), put(plate([[.06, 0], [.95, 0], [1.2, .22], [.95, .45], [.06, .45]], .03, 0xe0ad3c, hi ? [[[.42, .06], [.54, .06], [.54, .18], [.68, .18], [.68, .28], [.54, .28], [.54, .39], [.42, .39], [.42, .28], [.28, .28], [.28, .18], [.42, .18]]] : []), { at: [0, 23.25, 0], rot: [0, .5, 0] }), rod([0, 23.5, 0], [-.55, 23.5, -.0], .02, 0xe0ad3c, .02, 4));

  // ---------- the great west door inside its porch
  { const w = 2.1, h = 3.5, pr = [[1.0, .02]]; for (let i = 0; i < 4; i++) { const o = 1 - i * .23, d = -.16 * i; pr.push([o - .03, d + .07], [o - .13, d + .08], [o - .17, d - .02], [o - .23, d - .04], [o - .23, d - .16]); } pr.push([0, -.75]);
    const p = [surround(w, h, 'round', hi ? pr : [[1, 0], [0, -.75]], PALE, hi ? 16 : 4)]; if (hi) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.push(mv(shaft(h - w / 2 + .05, .08, i % 2 ? WARM : PALE), s * (w / 2 + .94 - i * .23), .0, -.1 - i * .16)); // four shafts a side
    if (hi) for (let i = 0; i < 17; i++) { const a = i / 16 * PI, r = w / 2 + .8; p.push(put(box(.15, .15, .1, WARM), { at: [Math.cos(a) * r, h - w / 2 + Math.sin(a) * r, .04], rot: [0, 0, a + PI / 4] })); }
    W.push(...bend(p, RA, -PI / 2)); const D = [plate(archPts(w, h, 'round', hi ? 16 : 4), .1, OAK)]; if (hi) for (let i = -4; i < 5; i++) D.push(box(.02, 2.7, .03, 0x33251a, i * .23, 1.4, .05)); D.push(box(.05, h - .05, .06, 0x33251a, 0, h / 2, .05)); wood.push(...bend(mv(D, 0, 0, -.68), RA, -PI / 2));
    if (hi) iron.push(...bend(mv([...[.6, 1.5, 2.4].flatMap(y => [-1, 1].flatMap(s => [box(.86, .07, .03, IRON, s * .58, y, .07), ...[-1, 1].map(q => put(torus(.13, .02, IRON), { at: [s * .28, y + q * .14, .07], scale: [1, 1, .6] }))])), torus(.09, .016, 0x2c2c2c, .22, 1.25, .1)], 0, 0, -.68), RA, -PI / 2)); }
  { const c = [], y = 7.75; const ring = (r, pr) => skin(pr.map(([o, d]) => Array.from({ length: hi ? 24 : 12 }, (_, i) => { const a = i / (hi ? 24 : 12) * 2 * PI; return [Math.cos(a) * (r + o), y + Math.sin(a) * (r + o), d]; })), PALE, { closeU: true, smooth: false }); c.push(ring(.72, [[.26, 0], [.26, .12], [.1, .16], [.06, .06], [0, .05], [0, .01]])); // wheel window over the porch
    if (hi) for (let i = 0; i < 8; i++) { const a = i * PI / 4; c.push(rod([Math.cos(a) * .16, y + Math.sin(a) * .16, .05], [Math.cos(a) * .7, y + Math.sin(a) * .7, .05], .045, PALE, .045, 6)); } c.push(cyl(.17, .17, .1, PALE, 12, 0, y, .05, PI / 2)); const g = paint(new THREE.CircleGeometry(.74, 20), 0xffffff, 0, y, .02); W.push(...bend(c, RA, -PI / 2)); G.push(...bend([g], RA, -PI / 2)); }

  // ---------- west porch: open arches on three sides under a steep gable
  { const X0 = -16, X1 = -10.0, hz = 3.15, E = 3.9, R = 6.5, T = .55, arch = { w: 3.3, h: 4.35, o: .34 }, side = { w: 2.7, h: 3.35, o: .25 }, prof = o => hi ? [[o + .14, 0], [o + .14, .09], [o, .1], [o, -.05], [o - .08, -.1], [o - .08, -.2], [.06, -.22], [0, -.3], [0, -T]] : [[o, 0], [0, -T]];
    const hole = (a, x = 0) => archPts(a.w + a.o * 2, a.h + a.o, 'pointed', AN).map(([u, y]) => [u + x, Math.max(y, .001)]);
    const gab = [[-hz, 0], [hz, 0], [hz, E], [0, R + .25], [-hz, E]], f = [face(gab, WARM, [hole(arch)]), surround(arch.w, arch.h, 'pointed', prof(arch.o), PALE), put(face(gab, WARM2, [archPts(arch.w, arch.h, 'pointed', AN).map(([u, y]) => [u, Math.max(y, .001)])]), { at: [0, 0, -T], rot: [0, PI, 0] })];
    if (hi) for (const s of [-1, 1]) for (const q of [0, 1]) f.push(mv(shaft(1.75, .08), s * (arch.w / 2 + .26 - q * .16), 0, -.03 - q * .16));
    for (const s of [-1, 1]) { const a = Math.atan2(R - E + .25, hz), l = Math.hypot(hz, R - E + .25) + .3; f.push(put(box(l, .2, .75, PALE), { at: [s * hz / 2 * 1.02, (E + R + .25) / 2 + .1, -.27], rot: [0, 0, -s * a] })); f.push(mv(buttress(.7, [[.5, 1.7], [.3, 3.2]], WARM2), s * (hz - .36), 0)); }
    f.push(box(.14, .75, .14, PALE, 0, R + .95, -.27), box(.52, .14, .14, PALE, 0, R + 1.08, -.27)); W.push(...to(f, X0, 0, -PI / 2));
    const len = X1 - X0; for (const s of [1, -1]) { const q = [face([[-len / 2, 0], [len / 2, 0], [len / 2, E], [-len / 2, E]], WARM2, [hole(side, 0)]), surround(side.w, side.h, 'pointed', prof(side.o), PALE), mv(put(face([[-len / 2, 0], [len / 2, 0], [len / 2, E], [-len / 2, E]], WARM2, [archPts(side.w, side.h, 'pointed', AN).map(([u, y]) => [u, Math.max(y, .001)])]), { rot: [0, PI, 0] }), 0, 0, -T), mould(len, [[0, E - .2], [.14, E - .12], [.14, E + .02], [0, E + .1]], PALE), box(side.w, .5, .36, WARM2, 0, .25, -T / 2), box(side.w + .1, .1, .46, PALE, 0, .55, -T / 2)]; W.push(...to(q, (X0 + X1) / 2, s * hz, s > 0 ? 0 : PI)); }
    for (const s of [1, -1]) slate.push(s > 0 ? quad([X0 + .6, E, hz + .16], [X1 + .4, E, hz + .16], [X1 + .4, R, 0], [X0 + .6, R, 0], SLATE) : quad([X1 + .4, E, -hz - .16], [X0 + .6, E, -hz - .16], [X0 + .6, R, 0], [X1 + .4, R, 0], SLATE));
    W.push(quad([X0 + .5, 4.6, -hz], [X1, 4.6, -hz], [X1, 4.6, hz], [X0 + .5, 4.6, hz], WARM2), box(len + .3, .08, hz * 2, 0x8d8576, (X0 + X1) / 2 - .1, .04, 0)); // ceiling and floor
    W.push(rod([X0 + 1, 0, 0], [X0 + 1, .01, 0], .01, WARM)); glow.push(box(.16, .26, .16, 0xffcf86, (X0 + X1) / 2, 3.95, 0)); iron.push(rod([(X0 + X1) / 2, 4.6, 0], [(X0 + X1) / 2, 4.08, 0], .015, IRON, .015, 4), cyl(.05, .15, .1, IRON, 6, (X0 + X1) / 2, 4.12, 0)); }

  // ---------- THE CHANCEL: three aisles of one height, five bays of stepped triple lancets
  const X0 = 8.6, X1 = 37.45, ZS = 10.45, ZM = 3.9, BAY = (X1 - X0) / 5, HC = 11.4;
  const lancets = (c, s, dx, y) => [[0, ...c], [-dx, ...s], [dx, ...s]].map(([x, w, h]) => ({ x, y, w, h })), OF = .2;
  const holes = l => l.map(o => archPts(o.w + OF * 2, o.h + OF, 'pointed', AN).map(([x, y]) => [x + o.x, y + o.y]));
  const dress = (l, dx) => { // mouldings, shafts, glass
    const p = [], g = []; for (const o of l) { p.push(mv(surround(o.w, o.h, 'pointed', hi ? [[.27, 0], [.27, .1], [.2, .11], [.19, 0], [.15, -.06], [.15, -.16], [.07, -.2], [.05, -.28], [0, -.5]] : [[.2, 0], [0, -.5]], PALE), o.x, o.y)); mv(pane(o.w, o.h, 'pointed', -.46, g), o.x, o.y); if (hi) { for (const s of [-1, 1]) p.push(mv(shaft(o.h - o.w * .8, .06), o.x + s * (o.w / 2 + .13), o.y, -.03)); for (let j = 1; j < o.h - .8; j++) iron.push(null), dark.push({ x: o.x, y: o.y + j, w: o.w }); } }
    const e = Math.max(...l.map(o => o.x + o.w / 2)) + .3; p.push(skin([[.02, -.3], [.16, -.2], [.16, -.1], [0, .04]].map(([d, y]) => [[-e, l[0].y + y, d], [e, l[0].y + y, d]]), PALE, { smooth: false })); return [p, g];
  };
  const place = (p, g, x, z, ry) => { W.push(...to(p, x, z, ry)); G.push(...to(g, x, z, ry)); iron.push(...to(dark.splice(0).map(b => box(b.w, .03, .03, IRON, b.x, b.y, -.41)), x, z, ry)); };
  for (let i = 0; i < 5; i++) for (const s of [1, -1]) {
    const x = X0 + BAY * (i + .5), l = s < 0 && (i === 1 || i === 2) ? null : lancets([1.0, 5.7], [.85, 4.55], 1.5, 4.0), hex = (i + (s > 0)) % 2 ? GREY : GREY2, p = [face([[-BAY / 2, 0], [BAY / 2, 0], [BAY / 2, HC], [-BAY / 2, HC]], hex, l ? holes(l) : [])]; let g = [];
    if (l) { const [a, b] = dress(l); p.push(a); g = b; }
    p.push(mould(BAY, [[.28, 0], [.28, .6], [.14, .78], [.14, 1.0], [0, 1.12]], GREY2), mould(BAY, [[0, HC - 1.05], [.1, HC - 1], [.2, HC - .82], [.2, HC - .7], [0, HC - .6]], PALE), mould(BAY, [[0, HC - .05], [.1, HC], [.1, HC + .1], [-.2, HC + .24], [-.45, HC + .1], [-.45, HC - .8]], PALE));
    if (hi) for (let j = 0; j < 9; j++) p.push(box(.2, .24, .2, GREY2, (j - 4) * BAY / 9, HC - 1.1, .08)); place(p, g, x, s * ZS, s > 0 ? 0 : PI);
  }
  const BT = [[1.25, 3.7], [.95, 7.2], [.55, 10.1]];
  for (let i = 0; i <= 5; i++) for (const s of [1, -1]) { const x = i === 5 ? X1 - .5 : i === 0 ? X0 + .5 : X0 + BAY * i; if (s < 0 && (i === 0)) continue; W.push(...to(buttress(.95, BT, i % 2 ? GREY : GREY2, .7), x, s * (ZS - .05), s > 0 ? 0 : PI)); }
  if (hi) for (const i of [1, 3, 4]) { const x = X0 + BAY * i + .72; iron.push(rod([x, .1, ZS + .1], [x, HC - 1.35, ZS + .1], .055, 0x3b4043, .055, 6), box(.3, .3, .22, 0x3b4043, x, HC - 1.3, ZS + .12)); } // rainwater pipes
  // gable ends. The altar end has the big windows; the west ends rise behind the drum.
  const RISE = w => 1.28 * w; for (const [z, hw] of [[0, ZM], [-(ZM + ZS) / 2, (ZS - ZM) / 2], [(ZM + ZS) / 2, (ZS - ZM) / 2]]) {
    const big = z === 0, top = HC - .6 + RISE(hw), l = big ? lancets([1.3, 7.3], [1.05, 5.7], 1.86, 3.8) : lancets([1.05, 6.1], [.85, 4.8], 1.52, 3.8), gab = [[-hw, 0], [hw, 0], [hw, HC - .3], [0, top + .5], [-hw, HC - .3]], hex = big ? GREY : GREY2, y = big ? 13.1 : 12.4;
    const vent = [archPts(.5, 1.5, 'pointed', AN).map(([a, b]) => [a, b + y])];
    { const [a, g] = dress(l), p = [face(gab, hex, [...holes(l), ...vent]), a, mv(surround(.5, 1.5, 'pointed', [[.12, .0], [.12, .08], [0, .08], [0, -.3]], PALE), 0, y), mould(hw * 2, [[.28, 0], [.28, .6], [.14, .78], [.14, 1.0], [0, 1.12]], GREY2), mould(hw * 2, [[0, 11.55], [.12, 11.62], [.12, 11.72], [0, 11.85]], PALE)]; mv(pane(.5, 1.5, 'pointed', -.28, g), 0, y); place(p, g, X1, -z, PI / 2); }
    { const g = [], p = [face(gab.map(([a, b]) => [a, b < 1 ? (big ? 9 : 0) : b]), hex, vent), mv(surround(.5, 1.5, 'pointed', [[.12, .0], [.12, .08], [0, .08], [0, -.3]], PALE), 0, y)]; mv(pane(.5, 1.5, 'pointed', -.28, g), 0, y); place(p, g, X0, z, -PI / 2); }
    for (const [x, d] of [[X1, -1], [X0, 1]]) { const a = Math.atan2(top + .5 - HC + .3, hw), len = Math.hypot(hw, top + .5 - HC + .3); for (const s of [-1, 1]) W.push(put(box(.62, .2, len + .1, PALE), { at: [x + d * .24, (top + .5 + HC - .3) / 2 + .1, z + s * hw / 2], rot: [s * a, 0, 0] })); W.push(box(.3, .3, .3, PALE, x + d * .24, top + .72, z), box(.14, 1.0, .14, PALE, x + d * .24, top + 1.3, z), box(.14, .14, .62, PALE, x + d * .24, top + 1.45, z)); if (hi) W.push(put(torus(.2, .045, PALE), { at: [x + d * .24, top + 1.45, z], rot: [0, PI / 2, 0] })); }
    for (const s of [1, -1]) { const a = X0 + .4, b = X1 - .4, e = z + s * (hw - (Math.abs(z + s * hw) > ZS - .1 ? .3 : 0)), ye = HC - .6 + (Math.abs(e - z - s * hw) ? .3 * 1.28 : 0); slate.push(s > 0 ? quad([a, ye, e], [b, ye, e], [b, top, z], [a, top, z], SLATE) : quad([b, ye, e], [a, ye, e], [a, top, z], [b, top, z], SLATE)); } lead.push(box(X1 - X0 - .9, .12, .3, LEAD, (X0 + X1) / 2, top + .03, z));
  }
  for (const s of [-1, 1]) lead.push(box(X1 - X0 - .8, .1, .7, LEAD, (X0 + X1) / 2, HC - .42, s * ZM), box(X1 - X0 - .8, .1, .5, LEAD, (X0 + X1) / 2, HC - .3, s * (ZS - .42)));
  for (const z of [-ZS + .5, -ZM, ZM, ZS - .5]) W.push(...to(buttress(Math.abs(z) > 5 ? .95 : 1.15, [[1.35, 3.9], [1.0, 7.6], [.6, 10.7]], GREY, .7), X1 - .05, z, PI / 2));

  // ---------- stair turret in the angle on the north side
  { const x = 7.76, z = -9.6, r = 1.9; W.push(...put([lathe([[r + .3, 0], [r + .3, .6], [r + .12, .8], [r, 1.1], [r, 6], [r + .1, 6.1], [r + .1, 6.2], [r, 6.35], [r, 12.6], [r + .1, 12.7], [r + .1, 12.8], [r, 12.95], [r, 15.3], [r + .22, 15.55], [r + .28, 15.8], [r + .28, 16.05]], WARM2, hi ? 28 : 12), lathe([[r + .34, 16.02], [r + .3, 16.15], [r * .5, 18.4], [.1, 20.2], [0, 20.3]], GREY2, hi ? 24 : 10), lathe([[.1, 20.1], [.2, 20.3], [.16, 20.5], [.05, 20.6], [0, 20.95]], PALE, 8), ...(hi ? around(16, r + .1, () => box(.2, .3, .24, WARM, 0, 15.25, 0)) : [])], { at: [x, 0, z] }));
    for (const [a, y] of [[-150, 3.6], [-170, 7.8], [-130, 10], [150, 13.4], [-120, 13.4], [-30, 13.4]]) { const s = Math.sin(a * RAD), c = Math.cos(a * RAD); W.push(...to([surround(.22, 1.2, 'round', [[.14, -.02], [.14, .07], [0, .07], [0, .01]], PALE)], x + s * r, z + c * r, a * RAD, y)); G.push(...to([paint(shapeOf(archPts(.24, 1.2, 'round', 4)), 0xffffff, 0, 0, .02)], x + s * r, z + c * r, a * RAD, y)); } }

  // ---------- vestry on the north side and the little south porch
  { const x0 = 14.35, x1 = 25.9, z0 = -16.3, z1 = -10.4, E = 5.9, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, R = 9.6; const l = [-4, -1.35, 1.35, 4].map(x => ({ x, y: 1.6, w: .95, h: 2.9 })), [a, g] = dress(l);
    place([face([[-w / 2, 0], [w / 2, 0], [w / 2, E], [-w / 2, E]], GREY, holes(l)), a, mould(w, [[.18, 0], [.18, .6], [0, .8]], GREY2), mould(w, [[0, E - .3], [.16, E - .2], [.16, E], [0, E + .1]], PALE)], g, cx, z0, PI);
    for (const s of [-1, 1]) { const l2 = lancets([.85, 3.3], [.7, 2.6], 1.35, 1.7), [b, g2] = dress(l2), gb = [[-d / 2, 0], [d / 2, 0], [d / 2, E], [0, R + .3], [-d / 2, E]]; place([face(gb, GREY2, holes(l2)), b], g2, s > 0 ? x1 : x0, (z0 + z1) / 2, s * PI / 2); const q = Math.atan2(R + .3 - E, d / 2), len = Math.hypot(R + .3 - E, d / 2); for (const t of [-1, 1]) W.push(put(box(.4, .16, len + .2, PALE), { at: [(s > 0 ? x1 : x0) - s * .16, (R + .3 + E) / 2 + .08, (z0 + z1) / 2 + t * d / 4], rot: [t * q, 0, 0] })); }
    const zm = (z0 + z1) / 2; slate.push(quad([x1 - .3, E, z0 - .15], [x0 + .3, E, z0 - .15], [x0 + .3, R, zm], [x1 - .3, R, zm], SLATE), quad([x0 + .3, E, z1], [x1 - .3, E, z1], [x1 - .3, R, zm], [x0 + .3, R, zm], SLATE)); for (const x of [x0 + .4, cx, x1 - .4]) W.push(...to(buttress(.6, [[.6, 2.6], [.35, 4.9]], GREY2), x, z0 + .05, PI)); }
  { const x0 = 9.35, x1 = 13.6, z1 = 13.6, H = 3.55, w = x1 - x0, d = z1 - ZS, cx = (x0 + x1) / 2, o = archPts(1.2 + .5, 2.35 + .25, 'pointed', AN).map(([x, y]) => [x, Math.max(y, .001)]);
    W.push(...to([face([[-w / 2, 0], [w / 2, 0], [w / 2, H], [-w / 2, H]], WARM, [o]), surround(1.2, 2.35, 'pointed', [[.36, 0], [.36, .08], [.25, .1], [.25, -.06], [.14, -.1], [.14, -.2], [0, -.35]], PALE), mould(w, [[0, H - .5], [.12, H - .42], [.12, H - .32], [0, H - .24]], PALE), mould(w + .2, [[0, H - .05], [.1, H], [.1, H + .1], [-.2, H + .2], [-.4, H + .1], [-.4, H - .4]], PALE)], cx, z1));
    for (const s of [-1, 1]) W.push(...to([face([[-d / 2, 0], [d / 2, 0], [d / 2, H], [-d / 2, H]], WARM2), mould(d, [[0, H - .05], [.1, H], [.1, H + .1], [-.2, H + .2], [-.4, H + .1], [-.4, H - .4]], PALE)], cx + s * w / 2, ZS + d / 2, s * PI / 2)); lead.push(box(w - .5, .06, d - .3, LEAD, cx, H - .1, ZS + d / 2));
    const D = plate(archPts(1.2, 2.35, 'pointed', AN), .08, OAK); wood.push(...to([D, ...[-2, -1, 0, 1, 2].map(i => box(.02, 1.75, .02, 0x33251a, i * .22, .95, .045))], cx, z1 - .36)); if (hi) iron.push(...to([.5, 1.5].map(y => box(.95, .06, .02, IRON, -.1, y, .055)), cx, z1 - .36), ...to([torus(.07, .014, IRON, .42, 1.05, .07)], cx, z1 - .36)); W.push(box(1.9, .14, .8, PALE, cx, .07, z1 + .35)); }

  // ---------- gas lanterns: the Temple is still lit by gas
  const lantern = (x, y, z, ry) => { const f = [rod([0, .25, -.45], [0, .55, 0], .02, IRON, .02, 5), rod([0, -.1, -.45], [0, -.1, 0], .02, IRON, .02, 5), box(.12, .55, .05, IRON, 0, .1, -.47), cyl(.2, .13, .04, IRON, 4, 0, -.02, 0, 0, PI / 4), cyl(.05, .24, .16, IRON, 4, 0, .5, 0, 0, PI / 4), ball(.04, IRON, 0, .62, 0)]; for (const a of [1, 3, 5, 7]) f.push(rod([Math.sin(a * PI / 4) * .125, 0, Math.cos(a * PI / 4) * .125], [Math.sin(a * PI / 4) * .2, .43, Math.cos(a * PI / 4) * .2], .012, IRON, .012, 4)); iron.push(...to(f, x, z, ry, y)); glow.push(...to([cyl(.175, .115, .4, 0xffd08a, 4, 0, .21, 0, 0, PI / 4)], x, z, ry, y)); };
  if (hi) { lantern(-16.5, 2.75, -2.75, -PI / 2); lantern(-16.5, 2.75, 2.75, -PI / 2); lantern(14.4 + .95, 2.7, ZS + .5, 0); }

  // ---------- churchyard: worn tomb slabs north of the Round, Goldsmith's among them
  const tomb = (x, z, a, l = 2, h = .42) => { const c = l / 2, q = [prism([[-c, -.42], [c, -.34], [c, .34], [-c, .42]], 0, h, 0x9b9585), skin([[[-c - .06, h, .48], [c + .06, h, .4], [c + .06, h, -.4], [-c - .06, h, -.48]], [[-c - .06, h + .09, .48], [c + .06, h + .09, .4], [c + .06, h + .09, -.4], [-c - .06, h + .09, -.48]], [[-c + .1, h + .3, .05], [c - .1, h + .27, .04], [c - .1, h + .27, -.04], [-c + .1, h + .3, -.05]]], 0xa8a292, { closeU: true, smooth: false }), prism([[-c + .1, -.05], [c - .1, -.04], [c - .1, .04], [-c + .1, .05]], h + .2, h + .29, 0xa8a292)]; pale.push(...to(q, x, z, a)); };
  tomb(-3.4, -13.5, .08); tomb(-.4, -13.8, -.05, 2.1, .3); tomb(2.7, -13.6, .04, 1.9, .5); if (hi) { tomb(-2.1, -15.6, 0, 2, .22); tomb(1.2, -15.9, .1, 2.1, .36); }

  // ---------- THE COLUMN: two poor knights on one horse, the Templars' own seal, in bronze ten metres up
  const mem = []; { const oct = (r, y0, y1, hex) => { const c = r / Math.cos(PI / 8); return prism(Array.from({ length: 8 }, (_, i) => [Math.sin((i + .5) * PI / 4) * c, Math.cos((i + .5) * PI / 4) * c]), y0, y1, hex); }; const P = 0xcac3b2, P2 = 0xbdb5a3;
    mem.push(oct(1.3, 0, .2, P2), oct(1.02, .2, .4, P), oct(.76, .4, 1.25, P2), oct(.82, 1.25, 1.36, P), lathe([[.72, 1.36], [.74, 1.44], [.7, 1.54], [.56, 1.6], [.54, 1.68], [.6, 1.74], [.58, 1.84], [.47, 1.92], [.46, 4], [.42, 7.05], [.5, 7.12], [.5, 7.2], [.43, 7.26], [.45, 7.45], [.6, 7.72], [.74, 7.82]], P, hi ? 28 : 10), oct(.8, 7.8, 8.0, P2)); if (hi) for (const y of [3.2, 4.5, 5.8]) mem.push(cyl(.462 - (y - 2) * .006, .462 - (y - 2) * .006, .012, 0x9a9484, 24, 0, y, 0)); }
  const B = []; { const sg = hi ? 10 : 6, bd = (l, hex = BRONZE) => { let R = l.map(([x, y, z, a, b]) => [x, y, z, a, b ?? a]); // rings, smoothed with a spline between the ones given
      if (hi) { const n = R.length, C = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); R = R.flatMap((q, i) => i === n - 1 ? [q] : [q, q.map((_, j) => C(R[Math.max(0, i - 1)][j], q[j], R[i + 1][j], R[Math.min(n - 1, i + 2)][j], .5))]); } 
      const m = R.length, ring = ([x, y, z, a, b], i) => { const p = R[Math.max(0, i - 1)], q = R[Math.min(m - 1, i + 1)], t = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(), u = new THREE.Vector3(0, 0, -1).addScaledVector(t, t.z).normalize(), v = t.clone().cross(u); return Array.from({ length: sg }, (_, j) => { const w = j / sg * 2 * PI, c = Math.cos(w) * Math.max(.01, a), d = Math.sin(w) * Math.max(.01, b); return [x + u.x * c + v.x * d, y + u.y * c + v.y * d, z + u.z * c + v.z * d]; }); };
      const dot = q => Array.from({ length: sg }, () => q.slice(0, 3)); B.push(skin([dot(R[0]), ...R.map(ring), dot(R[m - 1])], hex, { closeU: true })); }, D2 = 0x43372a, L2 = 0x66543a; // life size, facing +x
    bd([[-.92, 1.2, 0, .1, .12], [-.84, 1.2, 0, .24, .25], [-.62, 1.2, 0, .31, .33], [-.3, 1.14, 0, .3, .32], [.05, 1.12, 0, .31, .33], [.4, 1.16, 0, .28, .34], [.62, 1.22, 0, .22, .27], [.74, 1.26, 0, .1, .14]]);
    bd([[.3, 1.22, 0, .22, .34], [.6, 1.46, 0, .175, .31], [.84, 1.7, 0, .125, .23], [1.0, 1.84, 0, .105, .16], [1.1, 1.87, 0, .06, .09]]); // neck, bowed a little
    bd([[.95, 1.9, 0, .07, .09], [1.05, 1.81, 0, .115, .165], [1.17, 1.66, 0, .1, .15], [1.31, 1.47, 0, .07, .1], [1.39, 1.36, 0, .07, .09], [1.44, 1.3, 0, .04, .05]]);
    for (const s of [-1, 1]) { B.push(rod([.98, 1.95, s * .06], [1.0, 2.1, s * .075], .035, BRONZE, .006, 5)); }
    const leg = (x, z, p) => bd([[x, 1.14, z * .8, .19], [x + p[0], .86, z, .125], [x + p[1], .58, z, .072], [x + p[2], .5, z, .072], [x + p[3], .2, z, .05], [x + p[4], .1, z, .055], [x + p[5], p[6] ?? .0, z, .078]]);
    leg(.44, .17, [.12, .3, .32, .2, .2, .22, .1]); leg(.42, -.17, [0, -.02, -.02, -.06, -.05, 0]); leg(-.66, .18, [-.06, -.16, -.2, -.26, -.24, -.18]); leg(-.64, -.18, [.08, .1, .04, .1, .13, .18]);
    bd([[-.9, 1.3, 0, .05], [-1.04, 1.24, 0, .07], [-1.1, .95, 0, .08], [-1.08, .6, 0, .05], [-1.06, .5, 0, .015]], D2);
    if (hi) { for (let i = 0; i < 9; i++) { const t = i / 8, x = .4 + t * .58, y = 1.6 + t * .36; B.push(put(ball(.07, D2), { at: [x - .05, y + .03, .05 * (i % 2 ? 1 : -1)], scale: [1.1, 2, .9], rot: [0, 0, -.6] })); } bd([[1.2, 1.56, .1, .012], [.8, 1.55, .17, .012], [.42, 1.68, .1, .012]], D2); bd([[1.2, 1.56, -.1, .012], [.8, 1.55, -.17, .012], [.42, 1.68, -.1, .012]], D2); B.push(put(torus(.105, .014, D2), { at: [1.27, 1.57, 0], rot: [0, PI / 2 + .1, 0] })); }
    const _eyes = hi && [-1, 1].forEach(q => B.push(ball(.022, 0x1d1811, 1.13, 1.79, q * .105), ball(.016, 0x1d1811, 1.42, 1.36, q * .055))), knight = (x, f) => { // surcoat, mail, great helm
      const n = hi ? 24 : 8; B.push(skin([[1.02, .33, .47, 0, .035], [1.2, .31, .44, 0, .025], [1.42, .25, .34, 0, .012], [1.58, .165, .22, 0, 0], [1.66, .16, .21, 0, 0], [1.84, .17, .24, .01, 0], [2.0, .15, .25, .02, 0], [2.08, .1, .17, .03, 0], [2.16, .07, .075, .03, 0]].map(([y, a, b, dx, w]) => Array.from({ length: n }, (_, i) => { const t = i / n * 2 * PI, q = 1 + Math.cos(t * 8) * w * 2; return [x + dx + Math.cos(t) * a * q, y + (y < 1.1 ? Math.abs(Math.cos(t)) * .28 : 0), -Math.sin(t) * b * q]; })), BRONZE, { closeU: true })); // the surcoat spreads over the saddle
      if (hi) B.push(put(torus(.17, .02, D2), { at: [x, 1.62, 0], rot: [PI / 2, 0, 0], scale: [1, 1.3, 1] }));
      const helm = [lathe([[.0, 2.12], [.12, 2.13], [.135, 2.22], [.13, 2.36], [.115, 2.44], [0, 2.47]], L2, hi ? 14 : 8)]; if (hi) helm.push(box(.02, .022, .2, 0x231d16, .126, 2.33, 0), box(.03, .27, .03, D2, .125, 2.27, 0)); B.push(...put(helm, { at: [x + .04, 0, 0], rot: [0, f ? -.12 : .5, 0] }));
      for (const s of [-1, 1]) { bd([[x + .0, 1.42, s * .14, .13], [x + .2, 1.26, s * .31, .1], [x + .24, 1.1, s * .35, .075], [x + .14, .82, s * .36, .055], [x + .12, .74, s * .36, .05]]); bd([[x + .08, .73, s * .36, .05], [x + .24, .7, s * .37, .045], [x + .34, .7, s * .37, .015]], D2); if (hi) B.push(cyl(.05, .05, .03, L2, 7, x + .24, 1.12, s * .43, PI / 2)); }
      if (f) { bd([[x, 1.98, -.22, .08], [x + .12, 1.76, -.34, .062], [x + .34, 1.72, -.3, .05], [x + .4, 1.73, -.29, .045]]); bd([[x, 1.98, .22, .08], [x + .08, 1.74, .33, .06], [x + .34, 1.66, .16, .045]]); B.push(rod([x + .33, .95, -.31], [x + .52, 3.15, -.3], .022, D2, .016, 6), rod([x + .52, 3.1, -.3], [x + .545, 3.36, -.3], .04, L2, .003, 4)); if (hi) B.push(skin([0, 1, 2, 3, 4].map(i => [[x + .5 - i * .13, 2.72 + (i % 2) * .03 + i * .02, -.3 + (i % 2) * .05], [x + .515 - i * .13, 3.02 - i * .012 + (i % 2) * .03, -.3 + (i % 2) * .05]]), L2), skin([4, 3, 2, 1, 0].map(i => [[x + .5 - i * .13, 2.72 + (i % 2) * .03 + i * .02, -.305 + (i % 2) * .05], [x + .515 - i * .13, 3.02 - i * .012 + (i % 2) * .03, -.305 + (i % 2) * .05]]), L2)); }
      else { bd([[x, 1.98, -.22, .08], [x + .16, 1.76, -.3, .06], [x + .4, 1.7, -.2, .045]]); bd([[x, 1.98, .22, .08], [x + .1, 1.74, .33, .06], [x + .34, 1.68, .2, .045]]); }
      const sh = [[-.24, .3], [.24, .3], [.25, .1], [.17, -.2], [0, -.46], [-.17, -.2], [-.25, .1]].reverse(); for (const s of f ? [1] : [1, -1]) B.push(put([plate(sh.map(q => [...q]).reverse().sort(() => 0), .035, BRONZE, [], hi ? .01 : 0), box(.07, .56, .05, L2, 0, -.02, .01), box(.38, .07, .05, L2, 0, .1, .01)], { at: [x + (f ? .14 : -.06), 1.62, s * .43], rot: [s > 0 ? -.1 : .1, s > 0 ? 0 : PI, 0] })); };
    knight(.12, 1); knight(-.38, 0);
    B.push(skin([[-.5, 2.04, .2], [-.58, 1.8, .26], [-.7, 1.56, .32], [-.86, 1.34, .34], [-.98, 1.12, .3]].map(([x, y, w]) => Array.from({ length: 7 }, (_, j) => { const t = j / 3 - 1; return [x + Math.abs(t) * .1 + (j % 2) * .025, y - Math.abs(t) * .06, -t * w]; })).reverse(), D2)); // the second man's cloak over the horse's rump
    B.push(box(2.2, .1, .78, D2, 0, -.05, 0)); }
  const bz = B.flat(9).map(g => shade(g, (x, y, z, c) => { const n = k.hash(Math.round(x * 7), Math.round((y + z) * 5)); c.lerp(new THREE.Color(0x6f8f80), .08 + n * .1 + Math.max(0, .9 - y) * .1); })); put(bz, { scale: .8 }); bronze.push(...put(bz, { at: [COL[0], 8.07, COL[1]], rot: [0, PI, 0] }));

  // ---------- on to the map
  const map = l => put(l.flat(9).filter(Boolean), { at: [CX, 0, CZ], rot: [0, TURN, 0] }), join = l => k.merge(map(l));
  return {
    parts: { roof: map([...lead, ...slate]), paint: map(iron), matte: map(wood), gold: map(gold), glow: map(glow), plain: map(pale) },
    extra: [{ geo: k.merge([join(W), ...put(mem, { at: [COL[0], 0, COL[1]] })]), mat: stoneMat(k) }, { geo: join(G), mat: glassMat(k) }, { geo: k.merge(bronze), mat: bronzeMat(k) }],
  };
}
