// Britain's smallest police station: the hollow granite lamp plinth at the south-east corner of Trafalgar Square.
// The drum is a cleaned-up scan; the bronze lamp, the length of parapet wall, the notice board and the flags are modelled.
// Everything stands in one turned joint, so inside it -z runs up the east side of the square and the door looks north-west at Nelson.
const TURN = Math.PI / 12;
const spin = ([x, z]) => [+(x * Math.cos(TURN) + z * Math.sin(TURN)).toFixed(2), +(-x * Math.sin(TURN) + z * Math.cos(TURN)).toFixed(2)];
const WALL = [-1.0, -5.0]; // the parapet, from the drum to its end pier
export const meta = {
  id: 'smallest_police_station', name: "Britain's smallest police station",
  about: 'This hollow lamp plinth became a one-man police lookout in the 1920s, with a phone line straight to Scotland Yard.',
  kind: 'landmark',
  at: [51.507943, -0.127406],
  replaces: [27475, 32479],
  solid: [
    Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4; return spin([Math.sin(a) * 1.28, Math.cos(a) * 1.28]); }),
    [[-.32, -.9], [.32, -.9], [.32, WALL[1] - .3], [-.32, WALL[1] - .3]].map(spin),
  ],
};

const mats = new Map();
/** The scan's photo finish: blue shade warmed back to grey granite, the sunny side calmed, and the panes of the door lit after dark. */
function finish(k, m) {
  if (mats.has(m)) return mats.get(m); const q = m.clone(); mats.set(m, q); q.roughness = .9; q.metalness = 0;
  q.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vN0 = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN0; uniform float uNight; float sbPane;')
      .replace('#include <map_fragment>', `#include <map_fragment>
{ vec3 c = diffuseColor.rgb; float l = max(dot(c, vec3(.3, .59, .11)), .0005), sun = smoothstep(-.15, .75, dot(normalize(vN0), normalize(vec3(-.75, .25, .6))));
  vec2 d = normalize(vec2(-.6, -.8)); float side = dot(vP.xz, vec2(-d.y, d.x)), door = step(.0, dot(vP.xz, d)) * (1. - smoothstep(.37, .39, abs(side + .08))) * step(.35, vP.y) * step(vP.y, 2.95);
  float back = (1. - door) * smoothstep(.1, .35, -dot(normalize(vP.xz), d)) * smoothstep(.25, .45, vP.y) * (1. - smoothstep(2.0, 2.06, vP.y)), l0 = l; l = mix(l, max(l, .1 + .62 * l), back); c *= l / l0; // fill the dark scars left by the scan below the slits
  float t = pow(l, .8) * mix(1.55, .82, sun); t = mix(t, l * 1.25, door);
  c = mix(vec3(t) * vec3(1.02, 1., .955), c * vec3(1.16, 1., .8) * (t / l), mix(.18, .6, door)); float led = smoothstep(.55, .85, vN0.y) * step(1.7, vP.y); c = mix(c, vec3(.2, .2, .185) * (.75 + .5 * smoothstep(.1, .8, l)), led * .8); c *= .8 + .2 * smoothstep(0., .5, vP.y);
  sbPane = door * smoothstep(1.62, 1.68, vP.y) * step(vP.y, 2.8) * smoothstep(.035, .085, l); diffuseColor.rgb = c; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += uNight * (vec3(1., .66, .3) * sbPane * .85 + diffuseColor.rgb * vec3(1., .78, .5) * (.1 + .5 * smoothstep(1.5, 3.7, vP.y)) * (.55 + .45 * vN0.y));`);
  };
  q.customProgramCacheKey = () => 'smallest-police'; return q;
}
let granite;
/** The workshop's plain stone, with the speckle, rain marks and soot of the scanned granite beside it. */
function graniteMat(k) {
  if (granite) return granite; const base = k.materials().plain, m = granite = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88 });
  m.onBeforeCompile = (s, r) => { base.onBeforeCompile(s, r); s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `{ float a = tri(4.3).a, b = tri(1.9).g, c = tri(.7).r, st = texture2D(tNz, vec2((kP.x + kP.z) * 1.7, kP.y * .16)).g; diffuseColor.rgb *= .42 + a * .34 + b * .34 + c * .4; diffuseColor.rgb *= 1. - .3 * smoothstep(.5, .75, st) * (1. - abs(kN.y)); }
#include <roughnessmap_fragment>`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .78, .5) * uNight * smoothstep(3.3, 3.6, kP.y) * .3;'); };
  m.customProgramCacheKey = () => 'sps-granite'; m.name = 'plain'; return m;
}
let globe;
/** Opal glass round the burner: creamy by day, and a warm flame-coloured heart at night rather than a flat white. */
function globeMat(k) {
  if (globe) return globe; const m = globe = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .22 });
  m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uNight;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ vec3 V = normalize(vViewPosition); float f = clamp(abs(dot(normalize(vNormal), V)), 0., 1.), h = exp(-pow((vP.y - 5.62) * 3.4, 2.)); totalEmissiveRadiance += mix(vec3(.1, .09, .07), vec3(1., .62, .27) * (.55 + 1.5 * h * f), uNight); }`); };
  m.customProgramCacheKey = () => 'sps-globe'; m.userData.noShadow = true; m.name = 'glow'; return m;
}
/** Drops scraps of pavement that came along with the scan. */
function clean(geo, ok) {
  const p = geo.attributes.position, ix = geo.index.array, o = []; for (let i = 0; i < ix.length; i += 3) if ([0, 1, 2].every(j => ok(p.getX(ix[i + j]), p.getY(ix[i + j]), p.getZ(ix[i + j])))) o.push(ix[i], ix[i + 1], ix[i + 2]);
  const g = geo.clone(); g.setIndex(o); return g;
}

export async function build(k, detail) {
  const far = detail > 0, { hash, put, skin, lathe, rod, around, prism, plate, ball, THREE } = k, PI = Math.PI, C8 = Math.cos(PI / 8), S = (n, m) => far ? m : n;
  const tone = (hex, v) => new THREE.Color(hex).multiplyScalar(v).getHex();
  const extra = (await k.scan(far ? 'smallest_police_station_far' : 'smallest_police_station')).map(p => ({ geo: clean(p.geo, (x, y, z) => Math.hypot(x, z) < 1.265 && y < 3.75), mat: finish(k, p.mat) }));
  const plain = [], granite = [], metal = [], clear = [], glow = [];
  const GR = 0x92928f, FLAG = 0x918d84, BR = 0x35302a, BR2 = 0x4a4132, BR3 = 0x26231f;

  // ---- York stone flags at its feet, hiding the cut edge of the scan
  if (far) plain.push(prism(Array.from({ length: 8 }, (_, i) => { const a = -(i + .5) * PI / 4; return [Math.sin(a) * 1.5, Math.cos(a) * 1.5]; }), -.05, .03, FLAG));
  else for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2 + .008, b = (i + 1) / 16 * PI * 2 - .008, R = 1.62, p = (r, t) => [Math.sin(t) * r, Math.cos(t) * r]; plain.push(prism([p(R, b), p(R, (a + b) / 2), p(R, a), p(1.02, a), p(1.02, b)], -.05, .035 + hash(i, 3) * .004, tone(FLAG, .88 + hash(i, 1) * .22))); }

  const RC = S(.84, .87);
  // ---- granite blocking course on top of the drum, closing the scan
  granite.push(lathe([[RC, 3.4], [RC, 3.44], [RC - .008, 3.455], [RC - .005, 3.8], [.815, 3.825], [.55, 3.835]], GR, S(48, 12)));

  // ---- the parapet of the square, block by block, with a rounded coping
  granite.push(k.box(.6, .88, .4, tone(GR, .85), .15, .43, -.945)); // the scan is torn where the wall met it
  const half = [[.235, 0], [.235, .16], [.205, .2], [.185, .24], [.185, .68], [.2, .71], [.235, .735], [.248, .77]], n = S(14, 3), prof = [...half, ...Array.from({ length: n }, (_, i) => { const t = (i + 1) / (n + 1) * PI; return [Math.cos(t) * .248, .77 + Math.sin(t) * .17]; }), ...half.map(([x, y]) => [-x, y]).reverse()];
  const blocks = S(3, 1), L = (WALL[0] - WALL[1] - .28) / blocks;
  for (let i = 0; i < blocks; i++) { const z = WALL[0] - (i + .5) * L; granite.push(put(plate(prof, L - .008, tone(GR, .9 + hash(i, 7) * .16), [], 0), { at: [0, 0, z] })); }
  if (!far) granite.push(k.box(.35, .72, 3.9, tone(GR, .5), 0, .37, -2.9), k.box(.42, .1, 3.9, tone(GR, .5), 0, .8, -2.9));
  { const z = WALL[1], v = far ? (w, h, d, r, c, x, y, q) => k.box(w, h, d, c, x, y, q) : k.rbox; granite.push(v(.66, .22, .66, .02, tone(GR, .9), 0, .11, z), v(.54, .78, .54, .015, GR, 0, .6, z), v(.68, .1, .68, .025, tone(GR, 1.05), 0, 1.03, z), k.spire(.31, 1.08, 1.19, tone(GR, .97), 4, .12)); put(granite.at(-1), { at: [0, 0, z] }); }
  for (const g of [...granite, ...plain].flat()) k.shade(g, (x, y, z, c) => { if (y < 1.3 && y > .06) c.multiplyScalar(.72 + .28 * Math.min(1, y / .5)); }); // splash and soot near the ground

  // ---- bronze: moulded foot, slender eight-sided stem, leafy collar
  metal.push(lathe([[.66, 3.82], [.66, 3.88], [.63, 3.92], [.6, 3.925], [.6, 3.99], [.575, 4.04], [.52, 4.07], [.5, 4.075], [.5, 4.11], [.47, 4.15], [.455, 4.16], [.3, 4.17]], BR, S(48, 12)));
  const oct = (p, hex, dish = 0, rot = 0) => Array.from({ length: 8 }, (_, i) => put(skin(p.map(([a, y]) => { const w = a * Math.tan(PI / 8), m = dish && !far ? 4 : 1; return Array.from({ length: m + 1 }, (_, j) => { const s = j / m * 2 - 1; return [s * w, y, a - dish * a * (1 - s * s)]; }); }), hex), { rot: [0, rot + i * PI / 4, 0] }));
  const STEM = [[.455, 4.15], [.44, 4.21], [.38, 4.26], [.32, 4.33], [.275, 4.43], [.245, 4.55], [.232, 4.68], [.228, 4.76]];
  metal.push(oct(STEM, BR2, .07));
  metal.push(lathe([[.2, 4.74], [.285, 4.76], [.3, 4.79], [.285, 4.82], [.23, 4.84], [.2, 4.88], [.19, 4.94], [.21, 5.0], [.25, 5.05], [.27, 5.06], [.27, 5.09], [.1, 5.1]], BR, S(32, 10)));
  if (!far) {
    const leaf = (h, w, out, hex) => skin([0, .2, .45, .7, .88, 1].map((t, i) => { const q = w * [.55, .85, 1, .8, .45, .04][i], z = out * t * t * t; return [[-q, h * t, z - .012], [-q * .45, h * t, z + .008], [0, h * t, z + .02], [q * .45, h * t, z + .008], [q, h * t, z - .012]]; }), hex);
    for (let i = 0; i < 8; i++) { const t = (i + .5) * PI / 4; metal.push(k.tube(STEM.map(([a, y]) => [Math.sin(t) * (a / C8 + .002), y, Math.cos(t) * (a / C8 + .002)]), .013, BR, 16, 6), ball(.026, BR, Math.sin(t) * .49, 4.165, Math.cos(t) * .49)); } // rolls down the arrises, each on its own bead
    metal.push(around(12, .195, i => put(leaf(.21, .05, .075, i % 2 ? BR : BR2), { at: [0, 4.85, 0], rot: [.1, 0, 0] })));
    metal.push(around(24, .592, () => put(ball(.018, BR2), { at: [0, 3.957, 0] })).map(g => g)); // beading
  }

  // ---- the lantern. rings: [apothem, height]
  const A = [.2, 5.1], B = [.5, 5.42], D = [.515, 5.86], E = [.2, 6.14], P = ([a, y], i, g = 0) => { const t = i * PI / 4, r = (a + g) / C8; return [Math.sin(t) * r, y, Math.cos(t) * r]; };
  const pane = (p, q, i, hex, g = 0) => skin([[P(p, i, g), P(p, i + 1, g)], [P(q, i, g), P(q, i + 1, g)]], hex, { smooth: false });
  const IN = .1, G0 = 0xf0dcb0;
  for (let i = 0; i < 8; i++) {
    glow.push(pane([A[0] - .05, A[1] + .03], [B[0] - IN, B[1] + .02], i, tone(G0, .8)), pane([B[0] - IN, B[1] + .02], [D[0] - IN, D[1] - .02], i, G0), pane([D[0] - IN, D[1] - .02], [E[0] - .06, E[1] - .03], i, tone(G0, .72)));
    if (!far) clear.push(pane(A, B, i, 0xdfe9ee), pane(B, D, i, 0xdfe9ee), pane(D, E, i, 0xbfd0da));
    const bar = (p, q, r, hex) => metal.push(rod(p, q, r, hex, r, S(6, 4)));
    bar(P(A, i), P(B, i), .017, BR3); bar(P(B, i), P(D, i), .02, BR3); bar(P(D, i), P(E, i), .017, BR3);
    bar(P(B, i), P(B, i + 1), .024, BR); bar(P(D, i), P(D, i + 1), .03, BR);
    if (far) continue;
    metal.push(ball(.034, BR2, ...P(B, i, .006)));
    const mid = (p, q, t) => p.map((v, j) => v + (q[j] - v) * t), a0 = P(A, i), a1 = P(A, i + 1), b0 = P(B, i), b1 = P(B, i + 1); bar(mid(a0, b0, .3), mid(b0, b1, .5), .008, BR3); bar(mid(a1, b1, .3), mid(b0, b1, .5), .008, BR3); // tracery in the lower panes
    // cresting: a palmette on every corner and a smaller one between
    const crest = (p, h, w, t) => put(plate([[-w, 0], [w, 0], [w * 1.25, h * .3], [w * .7, h * .55], [w * .55, h * .8], [0, h], [-w * .55, h * .8], [-w * .7, h * .55], [-w * 1.25, h * .3]], .016, BR2), { at: [p[0], p[1] + .02, p[2]], rot: [0, t, 0] });
    metal.push(crest(P(D, i), .13, .034, i * PI / 4), crest(mid(P(D, i), P(D, i + 1), .5), .085, .026, (i + .5) * PI / 4));
  }
  // chimney, crown and ball
  metal.push(lathe([[.21, 6.11], [.235, 6.13], [.235, 6.16], [.17, 6.19], [.15, 6.22], [.15, 6.3], [.2, 6.33], [.205, 6.35], [.16, 6.38], [.1, 6.42], [.05, 6.45], [.035, 6.49], [.06, 6.53], [.07, 6.56], [.055, 6.6], [.02, 6.63], [.012, 6.7], [.001, 6.72]], BR, S(20, 8)));
  if (!far) metal.push(around(8, .2, () => put(plate([[-.03, 0], [.03, 0], [.042, .05], [0, .1], [-.042, .05]], .014, BR2), { at: [0, 6.34, 0], rot: [.2, 0, 0] })));

  // ---- notice board over the scan's ragged one
  const nb = -.755; // its bearing in the scan (radians from +z)
  if (far) metal.push(put(k.box(.6, .74, .2, BR3, 0, 1.995, .895), { rot: [0, nb, 0] })), extra.push(k.decal(put(k.card(.5, .64, 0, 1.995, 1), { rot: [0, nb, 0] }), 4, 4, (c, w, h) => { c.fillStyle = '#d5d2c6'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c2c4c'; c.fillRect(0, 0, w, 1); }, { key: 'sps-board-far' }));
  if (!far) {
    const turn = g => put(g, { rot: [0, nb, 0] }), FR = .945;
    metal.push(turn(k.box(.6, .74, .2, BR3, 0, 1.995, FR - .05)), turn(k.box(.66, .05, .27, BR, 0, 2.385, FR - .03)), ...[-1, 1].map(s => turn(k.box(.045, .74, .03, BR, s * .278, 1.995, FR + .06))), ...[-1, 1].map(s => turn(k.box(.6, .045, .03, BR, 0, 1.995 + s * .348, FR + .06))));
    extra.push(k.decal(turn(k.card(.512, .652, 0, 1.995, FR + .0515)), 408, 520, (c, w, h) => {
      c.fillStyle = '#e4e0d2'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c2c4c'; c.fillRect(18, 18, w - 36, 92); c.fillStyle = '#f2efe4'; c.textAlign = 'center'; c.font = `600 34px ${k.FONT}`; c.fillText('TRAFALGAR', w / 2, 58); c.fillText('SQUARE', w / 2, 96);
      c.fillStyle = '#22252a'; c.font = `600 30px ${k.FONT}`; c.fillText('BYELAWS', w / 2, 150); for (let i = 0; i < 19; i++) { c.fillStyle = i % 5 === 4 ? '#e4e0d2' : '#6c6a63'; c.fillRect(34, 172 + i * 13.5, (w - 68) * (i % 5 === 3 ? .55 : .9 + hash(i, 2) * .1), 5); } c.fillStyle = '#22252a'; c.font = `600 24px ${k.FONT}`; c.fillText('Please do not feed', w / 2, 460); c.fillText('the pigeons', w / 2, 490);
    }, { key: 'sps-board' }));
  }
  extra.push({ geo: k.merge(granite.flat().map(g => g.index ? g.toNonIndexed() : g)), mat: graniteMat(k) });
  extra.push({ geo: k.merge(glow), mat: globeMat(k) });
  return { joints: { all: { at: [0, 0, 0], rot: [0, TURN, 0], parts: { plain, metal, clear }, extra } } };
}
