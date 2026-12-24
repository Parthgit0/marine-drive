// Treasure: a golden bicycle bell on a stub of handlebar, held in a walnut stand. The thumb lever ends in a royal crown, and it goes ding ding.
export const meta = {
  id: 'golden_bell', name: 'Golden bicycle bell',
  about: 'Ding ding! On London buses, two rings of the bell were the conductor\'s signal to the driver to set off.',
  kind: 'treasure',
  demo: {},
};

const BAR = .178, TILT = -.44, RIM = .07, REST = .3; // bar height, lean of the bell towards the reader, dome rim above the bar, lever angle at rest
let mats = null; const T = { value: 0 }, D = { value: 0 };

// ---------- one engraved sheet: top half wraps the dome (rim at the bottom), below it the plaque; the rest stays blank
const CUT = '#4a2708', SOFT = '#c99a58';
function engrave(c, F) {
  c.fillStyle = '#fff'; c.fillRect(0, 0, 2048, 1024); c.textAlign = 'center'; c.textBaseline = 'middle';
  const words = (s, x, y, size, sp, st = 1.25, sx = 1) => { c.save(); c.translate(x, y); c.scale(sx, st); c.font = `700 ${size}px ${F}`; c.letterSpacing = sp + 'px'; c.fillStyle = CUT; c.fillText(s, sp / 2, 0); c.restore(); };
  const line = (y, w, s = CUT) => { c.fillStyle = s; c.fillRect(0, y, 2048, w); };
  // rim: two lines with a rope between them
  line(446, 6); line(404, 6); c.strokeStyle = CUT; c.lineWidth = 6; for (let i = 0; i < 96; i++) { const x = (i + .5) * 2048 / 96; c.beginPath(); c.moveTo(x - 9, 440); c.bezierCurveTo(x + 5, 436, x - 5, 418, x + 9, 414); c.stroke(); }
  words('LONDON', 1024, 324, 104, 12, 1.32);
  for (const x of [0, 2048]) words('MIND THE BIKE', x, 326, 72, 16);
  for (const x of [512, 1536]) { c.save(); c.translate(x, 322); c.scale(1, 1.25); // Tudor rose
    for (const [R, r, a0, s] of [[34, 21, 0, CUT], [17, 11, Math.PI / 5, '#fff']]) for (let i = 0; i < 5; i++) { const a = a0 + i / 5 * Math.PI * 2 - Math.PI / 2; c.fillStyle = s; c.beginPath(); c.arc(Math.cos(a) * R, Math.sin(a) * R, r, 0, 7); c.fill(); }
    c.fillStyle = CUT; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 72, -13); c.lineTo(q * 85, 0); c.lineTo(q * 72, 13); c.lineTo(q * 59, 0); c.fill(); } c.restore(); }
  // shoulder: a scalloped border, then plain polish up to the nut
  line(246, 5, SOFT); line(74, 4, SOFT); c.lineWidth = 7; for (let i = 0; i < 40; i++) { const x = (i + .5) * 2048 / 40; c.strokeStyle = '#9a6a2c'; c.beginPath(); c.ellipse(x, 236, 21, 34, 0, Math.PI, 0); c.stroke(); c.fillStyle = '#9a6a2c'; c.beginPath(); c.ellipse(x, 226, 6, 9, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 25.6, 192, 5, 8, 0, 0, 7); c.fill(); }
  // plaque, 1024 x 224 at 0,560
  c.save(); c.translate(0, 560); c.strokeStyle = CUT; c.lineWidth = 7; c.strokeRect(20, 20, 984, 184); words('DING DING', 512, 119, 150, 22, 1, .69); for (const x of [92, 932]) { c.beginPath(); c.ellipse(x, 112, 17, 25, 0, 0, 7); c.fillStyle = SOFT; c.fill(); c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(x - 13, 125); c.lineTo(x + 13, 99); c.stroke(); } c.restore();
}

function materials(k) {
  if (mats) return mats;
  const { THREE, U } = k, c = document.createElement('canvas'); c.width = 2048; c.height = 1024; engrave(c.getContext('2d'), k.FONT);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const gold = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: .15, map, bumpMap: map, bumpScale: 1.2 });
  gold.onBeforeCompile = s => { s.uniforms.uNight = U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ vec3 w = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix); float e = w.y + sin(atan(w.x, w.z) * 3.) * .05, az = atan(w.x, -w.z);
  float street = smoothstep(-.42, -.02, e) * (1. - smoothstep(.06, .2, e)), tall = smoothstep(.2, .26, e) * (1. - smoothstep(.72, .8, e)), pane = 0.; // a dark street line and tall bright windows, as if polished gold mirrored the terrace opposite
  for (int i = 0; i < 4; i++) { float c = -2.3 + float(i) * 1.55, d = abs(mod(az - c + 3.14159, 6.28318) - 3.14159); pane += (1. - smoothstep(.2, .26, d)) * smoothstep(.012, .03, d); }
  vec3 body = diffuseColor.rgb; diffuseColor.rgb *= mix(vec3(1.), vec3(.5, .34, .2), street * .85) * mix(vec3(.72, .62, .5), vec3(1.), smoothstep(-.95, -.35, e));
  totalEmissiveRadiance += body * mix(.03, .1, uNight) + mix(body, vec3(1., .86, .55), .45) * pane * tall * smoothstep(.08, .5, body.r) * mix(.55, .16, uNight); }`); }; // never quite goes out
  // French-polished walnut. uv.x says which way the grain runs: 0 along x, 1 upright
  const wood = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .62, specularIntensity: .45, clearcoat: .12, clearcoatRoughness: .4 });
  wood.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwP = uv.x > .5 ? position.yxz : position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 wP; float wh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(wh(i), wh(i + vec2(1., 0.)), f.x), mix(wh(i + vec2(0., 1.)), wh(i + 1.), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ float w = wn(wP.xz * vec2(9., 22.)) * 1.6, d = length(vec2(wP.y + .06, wP.z * .8 + .03)) * 95. + w * 2.4, ring = .5 + .5 * sin(d * 1.9), pore = wn(vec2(wP.x * 45., (wP.y + wP.z) * 900.));
  diffuseColor.rgb *= mix(vec3(.5, .42, .36), vec3(1.3, 1.22, 1.1), smoothstep(.1, .95, ring * .75 + wn(wP.xz * vec2(16., 160.)) * .35)); diffuseColor.rgb *= .8 + .3 * pore; }`);
  };
  // glints: four-pointed stars that always face the eye; normal.x = seed, normal.y = size
  const glint = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); glint.userData.noShadow = true;
  glint.onBeforeCompile = s => {
    s.uniforms.uT = T; s.uniforms.uD = D;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 sU; varying float sK;').replace('#include <project_vertex>', `
sU = (uv - .5) * 2.; sK = normal.x; vec4 ax = vec4(position, 1.); float big = normal.y * .5 * length(modelMatrix[1].xyz);
#ifdef USE_INSTANCING
ax = instanceMatrix * ax; big *= length(instanceMatrix[1].xyz);
#endif
vec4 mvPosition = modelViewMatrix * ax; mvPosition.xyz *= 1. - min(.5, .05 / max(.05, -mvPosition.z)); mvPosition.xy += sU * big; gl_Position = projectionMatrix * mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 sU; varying float sK; uniform float uT, uD;').replace('#include <color_fragment>', `#include <color_fragment>
{ float on = max(pow(max(0., sin(uT * 1.5 + sK)), 5.), uD * .9), a = sK * .1 + .12, r = length(sU) / (.45 + .55 * on); vec2 q = abs(mat2(cos(a), -sin(a), sin(a), cos(a)) * sU);
  float star = exp(-q.x * 34.) * exp(-q.y * 4.) + exp(-q.y * 34.) * exp(-q.x * 4.) + exp(-r * r * 60.) * .8; star *= 1. - smoothstep(.55, 1., r);
  diffuseColor.rgb = mix(vec3(1., .78, .36), vec3(1., .97, .86), clamp(star, 0., 1.)); diffuseColor.a = clamp(star, 0., 1.) * on; }`);
  };
  return mats = { gold, wood, glint };
}

export function build(k, detail) {
  const { THREE } = k, far = detail > 0, m = materials(k), PI = Math.PI, n = (a, b) => far ? b : a;
  const GOLD = 0xffb938, DEEP = 0xd98f22, PALE = 0xffc650;
  const uv = (g, f) => { if (!g.attributes.uv) k.merge([g]); const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, ...f(u.getX(i), u.getY(i), p.getY(i))); return g; };
  const blank = l => [l].flat(4).map(g => uv(g, () => [.9, .1])), grain = (g, up) => uv(g, () => [up, 0]);
  const curve = (pts, c) => new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getSpacedPoints(c).map(p => [Math.max(p.x, 0), p.y]);

  // ----- walnut stand: moulded plinth and two turned posts
  const ring = (w, d, r, y) => { const s = n(3, 1), o = []; for (let q = 0; q < 4; q++) for (let i = 0; i <= s; i++) { const a = (q + i / s) * PI / 2, sx = q < 2 ? 1 : -1, sz = q % 3 ? -1 : 1; o.push([sx * (w / 2 - r) + Math.sin(a) * r, y, sz * (d / 2 - r) + Math.cos(a) * r]); } return o; };
  const W = .41, Z = .262, prof = [[0, 0], [0, .014], [.005, .0178], [.005, .0178], [.016, .023], [.018, .05], [.018, .05], [.0095, .0565], [.013, .063], [.021, .0645]];
  const pr = far ? [[0, 0], [0, .016], [.018, .022], [.018, .05], [.01, .055], [.02, .0645]] : prof, plinth = k.skin(pr.map(([i, y]) => ring(W - i * 2, Z - i * 2, .034 - i * .6, y)), 0x8a5430, { closeU: true });
  const top = k.prism(ring(W - .038, Z - .038, .024, 0).map(p => [p[0], p[2]]), .06, .0645, 0x8a5430), felt = k.prism(ring(W - .062, Z - .062, .014, 0).map(p => [p[0], p[2]]), .06, .0662, 0x1d4a33);
  const post = x => k.lathe(far ? [[.03, .06], [.03, .074], [.015, .1], [.02, .13], [.018, .16]] : [[.031, .06], [.032, .071], [.026, .076], [.0165, .082], ...curve([[.0165, .088], [.0235, .104], [.0215, .119], [.0145, .136]], 4), [.021, .1405], [.021, .147], [.0165, .152]], 0x8a5430, n(9, 7), x, 0, 0);
  const wood = [grain(plinth, 0), grain(top, 0), grain(post(-.128), 1), grain(post(.128), 1)];

  // ----- handlebar: polished tube, ribbed navy grips, gold cradles and end caps
  const alongX = g => k.put(g, { rot: [0, 0, -PI / 2], at: [0, BAR, 0] }), R = .0225;
  const bar = k.cyl(R, R, .33, 0xd9dde0, n(12, 8), 0, BAR, 0, 0, 0, PI / 2);
  const grip = far ? [[R, .15], [.029, .154], [.029, .243]] : [[R, .151], [.03, .152], [.0315, .157], ...[0, 1, 2].flatMap(i => [[.0265, .167 + i * .025], [.0315, .179 + i * .025]]), [.0275, .242]];
  const end = [[.0275, .241], [.033, .2425], [.031, .2475], [.018, .2505], [0, .2525]];
  const both = (p, hex, s) => [alongX(k.lathe(p, hex, s)), k.put(alongX(k.lathe(p, hex, s)), { rot: [0, PI, 0] })];
  const cradle = x => k.lathe([[.0232, -.0085], [.0275, -.0075], [.0275, .0075], [.0232, .0085]], DEEP, n(10, 8));
  const still = [both(end, GOLD, n(12, 8)), [-1, 1].map(s => k.put(cradle(), { rot: [0, 0, PI / 2], at: [s * .128, BAR, 0] })), k.put(k.box(.19, .031, .005, GOLD), { at: [0, .0365, -Z / 2 + .0165] })];
  const plaque = uv(k.paint(k.card(.178, .0264), PALE), (u, v) => [u * .5, (1024 - 560 - 224 + v * 224) / 1024]); k.put(plaque, { rot: [0, PI, 0], at: [0, .0365, -Z / 2 + .0136] });

  // ----- the bell. Everything from here leans forward with the clamp
  const cup = [k.lathe([[0, .0235], [.06, .0245], [.102, .031], [.121, .043], [.1265, .058], [.1235, .0615]].slice(far ? 1 : 0), DEEP, n(22, 12)), k.lathe([[.1235, .0615], [.09, .06]], 0x7a4a14, n(12, 8))];
  uv(cup[0], (u, v, y) => [u, 1 - (y < .0246 ? 110 : y < .032 ? 172 : 251) / 1024]); // the scalloped border again, for whoever looks from behind
  const clamp = far ? [] : [k.put(k.lathe([[R + .0005, -.024], [.03, -.0225], [.03, .0225], [R + .0005, .024]], GOLD, 12), { rot: [0, 0, PI / 2] }), k.box(.036, .02, .03, DEEP, 0, .021, 0), k.box(.03, .017, .022, GOLD, 0, -.034, 0), k.cyl(.0085, .0085, .034, PALE, 6, 0, -.035, 0, PI / 2)];
  const out = far ? [[.156, 0], [.156, .008], ...curve([[.148, .018], [.128, .058], [.085, .1], [.03, .116]], 4)] : [[.1515, -.001], [.1575, .0005], [.159, .005], [.1555, .0095], [.15, .0125], ...curve([[.1485, .017], [.1435, .042], [.127, .0745], [.096, .1], [.06, .1125], [.03, .116]], 6)];
  const arc = [0]; for (let i = 1; i < out.length; i++) arc.push(arc[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  const dome = uv(k.lathe(out, GOLD, n(34, 16)), (u, v) => [u, .5 + .5 * arc[Math.round(v * (out.length - 1))] / arc[arc.length - 1]]);
  const inner = k.lathe([[0, .085], [.105, .066], [.1515, -.001]], 0x6b3f10, n(14, 10));
  const nut = k.lathe(far ? [[.03, .115], [.028, .123], [.014, .128], [0, .138]] : [[.0345, .1135], [.0345, .118], [.031, .1205], [.0175, .1215], [.0175, .1215], [.019, .129], [.013, .1375], [0, .141]], GOLD, n(14, 8));
  const beads = far ? [] : k.around(8, .0255, () => k.put(new THREE.OctahedronGeometry(.0042, 0).toNonIndexed(), {})).map(g => k.paint(g, PALE, 0, .1213, 0));

  // ----- lever: a tapering tongue out of the gap, and a crown for the thumb. Built along +x
  const L = .218, tongue = k.put(k.plate([[.07, -.017], [.15, -.015], [.185, -.0105], [L - .02, -.012], [L, -.012], [L, .012], [L - .02, .012], [.185, .0105], [.15, .015], [.07, .017]], .007, GOLD), { rot: [-PI / 2, 0, 0] });
  const G = [tongue], C = [], c = g => k.put(g, { at: [L, .002, 0], scale: 1.18 }), CR = .037;
  G.push(c(k.lathe([[0, -.004], [CR + .0015, -.003], [CR + .002, .003], [CR - .001, .005], [CR - .001, .014], [CR + .002, .0165], [CR - .003, .0185]].filter((_, i) => !far || i % 2 === 0), GOLD, n(16, 10))));
  C.push(c(k.lathe([[CR - .003, .013], [CR - .0025, .027], [CR - .009, .041], [CR - .024, .048], [0, .046]].filter((_, i) => !far || i !== 1), 0x8c1534, n(14, 8))));
  const top4 = [[CR + .0005, .018], [CR + .003, .034], [CR - .003, .05], [.02, .0585], [.007, .0545], [0, .052]];
  C.push(c(k.lathe([[CR - .002, -.0065], [CR + .0035, -.0045], [CR + .0035, -.0005], [CR, .0015]], 0xf1ece0, n(14, 8))));
  G.push(...k.around(4, 0, () => c0(far ? null : 1), PI / 4)); // arches
  function c0() { return k.put(k.tube(top4.map(([r, y]) => [0, y, r]), .0034, PALE, n(5, 4), n(4, 3)), {}); }
  for (const g of G.slice(2)) c(g);
  if (!far) {
    const cross = s => k.plate([[-.0024, 0], [.0024, 0], [.0018, .0055], [.0075, .0032], [.0075, .0122], [.0018, .0098], [.004, .016], [-.004, .016], [-.0018, .0098], [-.0075, .0122], [-.0075, .0032], [-.0018, .0055]].map(p => [p[0] * s, p[1] * s]), .0028, PALE);
    const lily = () => k.plate([[-.0035, 0], [.0035, 0], [.008, .0055], [.0068, .0105], [.0035, .008], [0, .0145], [-.0035, .008], [-.0068, .0105], [-.008, .0055]], .0028, PALE);
    G.push(...k.around(4, CR + .001, () => k.put(cross(1), { at: [0, .0175, .002] }), PI / 4).map(g => c(g)), ...k.around(4, CR - .0005, () => k.put(lily(), { at: [0, .0175, 0] })).map(g => c(g)));
    const gem = (r, hex) => k.paint(new THREE.OctahedronGeometry(r, 0), hex);
    G.push(...k.around(8, CR, i => k.put(gem(.0058, [0xd0102c, 0x1a49c4, 0x0f8a4c, 0x1a49c4][i % 4]), { at: [0, .0098, 0], scale: [1, .9, .75] })).map(g => c(g)));
    G.push(c(k.put(cross(.92), { at: [0, .0585, 0], rot: [0, PI / 2, 0] })));
  }
  G.push(c(k.paint(new THREE.SphereGeometry(.0078, n(7, 6), n(4, 4)), PALE, 0, .0555, 0)));

  // ----- glints
  const star = (x, y, z, size, seed) => { const g = k.card(size, size), p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i < p.count; i++) { p.setXYZ(i, x, y, z); q.setXYZ(i, seed, size, 0); } return g; };
  const glints = k.merge([star(-.075, BAR + .18, -.11, .15, .4), star(.2, BAR + .14, -.12, .11, 2.6), star(-.148, BAR + .07, -.06, .09, 4.6)]);

  return {
    parts: { metal: bar, paint: both(grip, 0x1d3f82, n(10, 7)).map(g => k.shade(g, (x, y, z, c) => c.multiplyScalar(k.lerp(.3, 1, k.clamp((Math.hypot(y - BAR, z) - .0268) / .0035, 0, 1))))), cloth: felt },
    extra: [{ geo: k.merge(wood), mat: m.wood }, { geo: k.merge([...blank(still), plaque]), mat: m.gold }, { geo: glints, mat: m.glint }],
    joints: {
      bell: { at: [0, BAR, 0], rot: [TILT, 0, 0], extra: [{ geo: k.merge([cup[0], ...blank([cup[1], clamp])]), mat: m.gold }] },
      dome: { at: [0, RIM, 0], parent: 'bell', extra: [{ geo: k.merge([dome, ...blank([inner, nut, beads])]), mat: m.gold }] },
      lever: { at: [0, RIM - .0035, 0], rot: [0, REST, 0], parent: 'bell', parts: { cloth: C }, extra: [{ geo: k.merge(blank(G)), mat: m.gold }] },
    },
    // ding ding: the thumb pushes, the spring throws the lever back, the dome sings. Twice, then a rest
    animate(J, t) {
      const u = ((t % 4.4) + 4.4) % 4.4 - .9, push = v => v < 0 ? 0 : v < .24 ? (1 - Math.cos(v / .24 * PI)) / 2 : Math.exp(-(v - .24) * 11) * Math.cos((v - .24) * 34), sing = v => v < .28 ? 0 : Math.exp(-(v - .28) * 3.2);
      const a = push(u) + push(u - .62), h = Math.max(sing(u), sing(u - .62));
      T.value = t; D.value = h * h; J.lever.rotation.set(0, REST + a * .52, 0);
      J.dome.rotation.set(Math.sin(t * 71) * .014 * h, 0, Math.cos(t * 83) * .014 * h); J.dome.position.y = RIM + Math.sin(t * 97) * .0012 * h;
    },
  };
}
