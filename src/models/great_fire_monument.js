// The Monument to the Great Fire of London (Wren and Hooke, 1671-77). Everything stands in one turned joint ("base"),
// so inside it the pedestal's own axes are x and z: -x is the west side (Cibber's relief, Fish Street Hill), +x the east side with the door.
export const meta = {
  id: 'great_fire_monument', name: 'The Monument',
  about: 'It is 202 feet tall: exactly the distance to the spot in Pudding Lane where the Great Fire of 1666 began.',
  kind: 'landmark', at: [51.51013, -0.08595],
  replaces: [27434, 27565, 27593, 27594, 27729, 27730, 27731, 27732, 27733, 27734, 27735, 27736, 27737],
};
const ST = 0xd3cdbd, ST2 = 0xc9c2b1, ST3 = 0xdad5c7, GOLD = 0xe9c06a, IRON = 0x596064, TAU = Math.PI * 2;

// ---- Portland stone, cleaned in 2009: pale, grey on the ledges, streaked under them, big ashlar joints, floodlit after dark
const mats = {};
function stoneMat(k, name, o = {}) {
  if (mats[name]) return mats[name];
  const m = mats[name] = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, ...o });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP, gN;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = position; gN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 gP, gN; uniform float uNight;
float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 N = normalize(gN); float px = length(fwidth(gP)), big = gn(gP * .5) * .6 + gn(gP * 1.9) * .4, run = gn(vec3(gP.x * 3.4, gP.y * .2, gP.z * 3.4));
  diffuseColor.rgb *= .87 + big * .24; if (abs(N.y) < .6) diffuseColor.rgb *= .88 + run * .22; else diffuseColor.rgb *= N.y > 0. ? vec3(.8, .81, .79) : vec3(.86);
  float fl = clamp(1. - px * 26., 0., 1.); if (fl > 0.) diffuseColor.rgb *= 1. + (gn(gP * 48.) - .5) * .16 * fl - step(.78, gn(gP * 22. + 5.)) * .07 * fl;
  float R = length(gP.xz);
  ${o.normalMap || o.map ? '' : `if (abs(N.y) < .3 && (gP.y < 9.6 || gP.y > 11.9)) { bool sh = gP.y > 11.9; float H = sh ? .92 : .74, c = floor(gP.y / H), fy = fract(gP.y / H), u = sh ? atan(gP.x, gP.z) / 6.2832 * 6. : dot(gP, vec3(N.z, 0., -N.x)) / 1.45; u += c * .5; float fx = fract(u), v = clamp(1. - px * 9., 0., 1.), j = min(min(fy, 1. - fy) * H, min(fx, 1. - fx) * (sh ? 2.2 : 1.45));
    diffuseColor.rgb *= 1. - (1. - smoothstep(.004, .018, j)) * .3 * v; diffuseColor.rgb *= 1. + (gh(vec3(floor(u), c, 3.)) - .5) * .1; }`}
  diffuseColor.rgb *= mix(vec3(.74, .73, .69), vec3(1.), smoothstep(-.1, 1.5, gP.y + big * .7)); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { vec3 N = normalize(${o.normalMap ? 'vec3(-normalize(vNormal * 0. + normal).z * .0 - 1., normal.y * .7, normal.x * .5)' : 'gN'}); float e = .1; for (int i = 0; i < 4; i++) { vec3 l = vec3(i < 2 ? -11. : 11., gP.y > 12. ? gP.y - 16. : .5, (i == 0 || i == 2) ? -8. : 8.) - gP; e += max(0., dot(N, normalize(l)) + .08) * (i < 2 ? .34 : .28); }
  float up = gP.y < 12. ? mix(1.05, .6, smoothstep(0., 9., gP.y)) : gP.y < 48.7 ? mix(.72, .34, smoothstep(12., 44., gP.y)) + .3 * smoothstep(44., 47., gP.y) : .95; totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .58) * e * up * uNight; }`);
  };
  m.customProgramCacheKey = () => 'gfm-' + name; return m;
}
function goldMat(k) {
  if (mats.gold) return mats.gold; const m = mats.gold = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .85 });
  m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (.08 + uNight * .8 * (.12 + .88 * pow(clamp(.45 - .65 * normal.y + .4 * normal.x, 0., 1.), 1.6)));'); };
  m.customProgramCacheKey = () => 'gfm-gold'; return m;
}

// ---- square mouldings: profile [[half width, y], ...] going up, mitred at the corners
function sq(k, pts, hex) {
  const T = [], q = (a, b, c, d) => T.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < pts.length - 1; i++) { const [r, y] = pts[i], [s, u] = pts[i + 1]; for (let f = 0; f < 4; f++) { const c = [1, 0, -1, 0][f], n = [0, 1, 0, -1][f], t = (x, yy, z) => [x * c + z * n, yy, -x * n + z * c]; q(t(-r, y, r), t(r, y, r), t(s, u, s), t(-s, u, s)); } }
  const g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals(); return k.paint(g, hex);
}
// ---- mitred frame facing +z: profile [[inset, z], ...] from the outside in, about a w by h opening centred on 0,0
function frame(k, w, h, pts, hex) {
  const T = [], q = (a, b, c, d) => T.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < pts.length - 1; i++) { const R = ([o, z]) => { const a = w / 2 - o, b = h / 2 - o; return [[-a, -b, z], [a, -b, z], [a, b, z], [-a, b, z]]; }, A = R(pts[i]), B = R(pts[i + 1]); for (let j = 0; j < 4; j++) { const n = (j + 1) % 4; q(A[j], A[n], B[n], B[j]); } }
  const g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals(); return k.paint(g, hex);
}
const arc = (r0, y0, r1, y1, n, convex = true) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI / 2; return convex ? [r0 + (r1 - r0) * Math.sin(a), y0 + (y1 - y0) * (1 - Math.cos(a))] : [r0 + (r1 - r0) * (1 - Math.cos(a)), y0 + (y1 - y0) * Math.sin(a)]; });
const bulge = (r, y0, y1, d, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return [r + Math.sin(a) * d, y0 + (y1 - y0) * (1 - Math.cos(a)) / 2]; });

// ---- Cibber's relief as a height field: the City in ruins on the left, the King and his builders on the right
const PW = 5.0, PH = 4.7; let reliefCache;
function relief(k) {
  if (reliefCache) return reliefCache;
  const N = 480, H = new Float32Array(N * N), sx = N / PW, sy = N / PH;
  const cap = (x1, y1, r1, x2, y2, r2, z = 0, f = .6) => {
    const R = Math.max(r1, r2), a = Math.max(0, Math.floor((Math.min(x1, x2) - R + PW / 2) * sx)), b = Math.min(N - 1, Math.ceil((Math.max(x1, x2) + R + PW / 2) * sx)), c = Math.max(0, Math.floor((Math.min(y1, y2) - R) * sy)), d = Math.min(N - 1, Math.ceil((Math.max(y1, y2) + R) * sy)), dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1e-6;
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const x = i / sx - PW / 2 - x1, y = j / sy - y1, t = Math.max(0, Math.min(1, (x * dx + y * dy) / L)), r = r1 + (r2 - r1) * t, e = (x - dx * t) ** 2 + (y - dy * t) ** 2; if (e < r * r) { const h = z + Math.sqrt(r * r - e) * f, o = j * N + i; if (h > H[o]) H[o] = h; } }
  };
  const slab = (x0, y0, x1, y1, z) => { for (let j = Math.max(0, y0 * sy | 0); j < Math.min(N, y1 * sy); j++) for (let i = Math.max(0, (x0 + PW / 2) * sx | 0); i < Math.min(N, (x1 + PW / 2) * sx); i++) if (z > H[j * N + i]) H[j * N + i] = z; };
  const hole = (x0, y0, x1, y1, z) => { for (let j = y0 * sy | 0; j < y1 * sy; j++) for (let i = (x0 + PW / 2) * sx | 0; i < (x1 + PW / 2) * sx; i++) if (H[j * N + i] > z) H[j * N + i] = z; };
  const line = (P, r, z, f) => { for (let i = 0; i < P.length - 1; i++) cap(...P[i], r, ...P[i + 1], r, z, f); };
  // a person: feet at x,y; s tall; d faces +1 right or -1 left; hands [[elbow],[hand]] in units of s from the shoulder; robe or bare legs
  const man = ({ x, y, s = 1.75, d = 1, z = .12, lean = 0, robe = true, arms = [], legs = [[.09, 0], [-.07, 0]], cloak = 0, hair = 1, nod = 0 }) => {
    const hip = [x, y + s * .5], sh = [x + lean * s, y + s * .81], hd = [sh[0] + d * (.02 + nod) * s, sh[1] + s * (.115 - Math.abs(nod) * .6)];
    if (cloak) for (let i = 0; i < 6; i++) cap(sh[0] - d * .05 * s, sh[1], .05 * s, x - d * (.08 + i * .035) * s, y + s * (.1 + i * .03), .045 * s, z - .05);
    if (robe) for (let i = 0; i < 9; i++) { const t = i / 8 - .5; cap(hip[0] + t * .12 * s, hip[1] + s * .06, .055 * s, x + t * .25 * s + d * (.02 + (i % 3) * .012) * s, y + s * (.015 + (i * 7 % 5) * .006), (.026 + (i % 2) * .012) * s, z + .05 * (i % 2) - Math.abs(t) * .08, 1); }
    else legs.forEach(([lx, ly], i) => { const kx = x + (lx * .6 + d * .02) * s, ky = y + s * .27 + ly * .5 * s; cap(hip[0] + (i ? -.03 : .03) * s, hip[1], .07 * s, kx, ky, .048 * s, z + .03); cap(kx, ky, .046 * s, x + lx * s, y + ly * s + .03 * s, .03 * s, z + .03); cap(x + lx * s, y + ly * s + .02 * s, .028 * s, x + (lx + d * .06) * s, y + ly * s + .015 * s, .022 * s, z + .04); });
    if (!robe) for (let i = 0; i < 7; i++) cap(hip[0] + (i / 6 - .5) * .15 * s, hip[1] + .03 * s, .03 * s, hip[0] + (i / 6 - .5) * .23 * s, hip[1] - .12 * s, .024 * s, z + .07, .9);
    cap(hip[0], hip[1], .085 * s, (hip[0] + sh[0]) / 2, (hip[1] + sh[1]) / 2, .078 * s, z + .05); cap((hip[0] + sh[0]) / 2, (hip[1] + sh[1]) / 2, .08 * s, sh[0], sh[1] - .05 * s, .1 * s, z + .05); cap(sh[0] - .09 * s, sh[1] - .015 * s, .042 * s, sh[0] + .09 * s, sh[1] - .015 * s, .042 * s, z + .07);
    if (robe) for (let i = 0; i < 3; i++) cap(sh[0] - .07 * s + i * .05 * s, sh[1] - .02 * s, .016 * s, hip[0] + (.06 - i * .02) * s, hip[1] + (.05 + i * .02) * s, .016 * s, z + .115, .9);
    cap(sh[0], sh[1], .032 * s, ...hd, .032 * s, z + .08); cap(hd[0], hd[1] - .012 * s, .044 * s, hd[0], hd[1] + .02 * s, .054 * s, z + .11, .9); cap(hd[0] + d * .045 * s, hd[1], .012 * s, hd[0] + d * .052 * s, hd[1] - .012 * s, .012 * s, z + .11); if (hair) { cap(hd[0] - d * .012 * s, hd[1] + .03 * s, .046 * s, hd[0] - d * .036 * s, hd[1] - .02 * s, .036 * s, z + .09, .8); cap(hd[0] - d * .05 * s, hd[1] + .005 * s, .024 * s, hd[0] - d * .055 * s, hd[1] - .06 * s, .014 * s, z + .1, .9); }
    arms.forEach(([e, h], i) => { const a = [sh[0] + (i ? -.085 : .085) * s, sh[1] - .015 * s], E = [a[0] + e[0] * s, a[1] + e[1] * s], W = [a[0] + h[0] * s, a[1] + h[1] * s]; cap(...a, .038 * s, ...E, .031 * s, z + .12); cap(...E, .031 * s, ...W, .021 * s, z + .13); cap(...W, .025 * s, W[0], W[1] - .01 * s, .025 * s, z + .14); });
  };
  // background, left: burning houses
  for (const [a, b, t] of [[-2.45, -2.02, 3.25], [-2.0, -1.55, 2.9], [-1.52, -1.1, 3.15], [-1.08, -.7, 2.8]]) { slab(a, 0, b, t, .07); const m = (a + b) / 2; for (let i = 0; i < 24; i++) slab(a + (m - a) * i / 24, t, b - (b - m) * i / 24, t + .35 * (i + 1) / 24, .075); for (let r = 0; r < 4; r++) for (const q of [a + .08, m + .05]) { const y = t - .42 - r * .45; hole(q, y, q + .12, y + .26, .015); } slab(a - .02, t - .05, b + .02, t, .1); }
  for (let i = 0; i < 26; i++) { const x = -2.42 + (i % 13) * .145 + k.hash(i, 3) * .08, y = 2.75 + k.hash(i, 5) * .7, h = .35 + k.hash(i, 7) * .55, w = .06 + k.hash(i, 9) * .035; cap(x, y, w, x + .09, y + h * .5, w * .75, .06, .9); cap(x + .09, y + h * .5, w * .75, x + .02, y + h, .012, .07, .9); }
  // right: new City rising in scaffolding
  slab(.75, 2.0, 2.42, 3.45, .06); slab(.7, 3.4, 2.46, 3.5, .11); slab(.72, 2.75, 2.45, 2.82, .1); for (let i = 0; i < 4; i++) for (const y of [2.95, 2.25]) { hole(.88 + i * .4, y, 1.08 + i * .4, y + .34, .01); slab(.84 + i * .4, y + .36, 1.12 + i * .4, y + .4, .1); }
  for (const x of [.8, 1.32, 1.84, 2.38]) line([[x, 1.9], [x, 3.95]], .028, .1); for (const y of [2.55, 3.15, 3.78]) line([[.7, y], [2.46, y]], .024, .12); line([[.8, 3.15], [1.32, 3.78]], .018, .12); line([[1.84, 3.15], [2.38, 3.78]], .018, .12);
  man({ x: 1.08, y: 3.18, s: .56, d: 1, z: .08, robe: false, arms: [[[.12, .02], [.2, .15]], [[-.02, -.15], [.12, -.18]]] }); man({ x: 2.08, y: 3.18, s: .56, d: -1, z: .08, robe: false, arms: [[[.05, .14], [-.04, .28]], [[-.12, .04], [-.2, .16]]] }); man({ x: 1.6, y: 3.8, s: .5, d: -1, z: .08, robe: false, arms: [[[.1, -.1], [.18, 0]], [[-.12, -.06], [-.22, -.12]]] });
  // clouds with Plenty and Peace
  for (let i = 0; i < 30; i++) { const t = i / 29, x = -1.35 + t * 2.2, r = .13 + k.hash(i, 2) * .12; cap(x, 3.72 + Math.sin(t * 9) * .06 + k.hash(i, 4) * .12, r, x + .06, 3.74 + k.hash(i, 6) * .1, r, .05, .75); }
  const sit = (x, y, d, z = .14, s = 1.05) => { for (let i = 0; i < 6; i++) cap(x, y + s * (.1 + i * .012), .06 * s, x + d * (.28 + i * .015) * s, y + s * (.12 - i * .035), .04 * s, z + (i % 2) * .03, .9); for (let i = 0; i < 6; i++) cap(x + d * .3 * s, y + (.12 - i * .02) * s, .045 * s, x + d * (.3 + i * .035) * s, y - .22 * s, .03 * s, z + (i % 2) * .03, .9); };
  sit(-.72, 3.95, 1); man({ x: -.72, y: 3.55, s: 1.02, d: 1, z: .12, robe: false, legs: [[0, .3], [0, .3]], arms: [[[.12, -.08], [.22, .04]], [[-.08, -.14], [-.18, -.22]]] }); sit(.42, 3.95, -1); man({ x: .42, y: 3.55, s: 1.02, d: -1, z: .12, robe: false, legs: [[0, .3], [0, .3]], arms: [[[.1, -.12], [.16, -.2]], [[-.12, 0], [-.18, .16]]] });
  for (let i = 0; i < 6; i++) cap(-.42 + i * .035, 4.18 + i * .035, .025 + i * .012, -.4 + i * .035, 4.2 + i * .035, .025 + i * .012, .2, .9); for (let i = 0; i < 7; i++) cap(.14, 4.25 + i * .05, .012, .14 - .13 + i * .012, 4.36 + i * .05, .02, .16, .9);
  // the ruins the City sits upon
  for (let i = 0; i < 16; i++) { const x = -2.45 + (i % 8) * .24, y = (i / 8 | 0) * .24, w = .2 + k.hash(i, 1) * .1; slab(x, y, x + w, y + .22, .16 + k.hash(i, 8) * .12); } slab(-.6, 0, -.2, .22, .25); cap(-2.35, .62, .13, -1.75, .52, .13, .16); cap(-.95, .1, .13, -.55, .32, .11, .18);
  // the City: sunk down, head bowed, hair loose, one hand on her sword; Time (winged) lifts her, Providence points at the clouds
  for (let i = 0; i < 9; i++) cap(-1.72 + i * .012, .98 - i * .02, .1, -1.2 + i * .02, .88 - i * .05, .075, .2 + (i % 2) * .035, .9); for (let i = 0; i < 9; i++) cap(-1.18 + i * .01, .86 - i * .03, .075, -1.25 + i * .07, .12, .055, .19 + (i % 2) * .04, .9);
  man({ x: -1.72, y: .1, s: 1.72, d: 1, z: .2, lean: -.05, nod: .06, robe: false, legs: [[0, .42], [0, .42]], arms: [[[.06, -.17], [.2, -.24]], [[-.09, -.15], [-.03, -.31]]] }); cap(-1.86, 1.62, .06, -2.0, 1.2, .035, .3, .9); line([[-1.35, 1.2], [-1.1, .45]], .025, .32);
  for (let i = 0; i < 8; i++) { const a = 2.55 - i * .17; cap(-2.02, 1.9, .06, -2.02 + Math.cos(a) * (.72 - i * .03), 1.95 + Math.sin(a) * (.95 - i * .03), .045, .13 + (i % 2) * .025, .9); }
  man({ x: -2.12, y: .7, s: 1.75, d: 1, z: .14, lean: .02, robe: true, arms: [[[.06, -.17], [.12, -.3]], [[.02, -.18], [.1, -.32]]] }); cap(-1.93, 2.18, .05, -1.88, 2.06, .025, .26, .9);
  man({ x: -.95, y: .52, s: 1.8, d: -1, z: .16, robe: true, arms: [[[.07, .12], [.1, .32]], [[-.13, -.09], [-.25, -.14]]] }); line([[-.7, 2.45], [-.42, 3.3]], .022, .24);
  man({ x: -1.42, y: 1.35, s: 1.35, d: 1, z: .08, robe: true, arms: [[[.1, -.1], [.2, 0]]] });
  // the steps and Envy in her vault beneath them
  for (let i = 0; i < 4; i++) slab(-.2 + i * .16, 0, 2.5, .24 + i * .22, .34 - i * .055); { const X = 1.45; for (let j = 0; j < 30; j++) { const y = j / 30 * .62, w = y < .3 ? .55 : Math.sqrt(Math.max(0, .55 ** 2 - ((y - .3) * 1.7) ** 2)); hole(X - w, y, X + w, y + .03, .03); } cap(1.2, .14, .11, 1.55, .25, .12, .05); cap(1.55, .25, .1, 1.72, .36, .085, .08, .9); cap(1.1, .1, .07, .98, .2, .05, .05); cap(1.6, .22, .045, 1.8, .16, .035, .12); }
  // the King in Roman armour with baton and cloak, his brother behind, and three ladies: Science, Architecture, Liberty
  man({ x: 1.32, y: .9, s: 1.95, d: -1, z: .2, robe: false, cloak: 1, legs: [[-.11, 0], [.08, 0]], arms: [[[.09, -.13], [.05, -.27]], [[-.14, -.05], [-.28, .02]]] }); line([[.6, 2.5], [.36, 2.62]], .025, .34); for (let i = 0; i < 5; i++) cap(1.2 + i * .045, 2.72 + Math.sin(i * .8) * .03, .02, 1.22 + i * .045, 2.76 + Math.sin(i * .8) * .03, .02, .42);
  man({ x: 1.92, y: .9, s: 1.85, d: -1, z: .15, robe: false, cloak: 1, arms: [[[.06, -.17], [-.02, -.28]], [[-.09, -.12], [-.17, -.02]]] }); man({ x: 2.28, y: .9, s: 1.72, d: -1, z: .09, robe: true, arms: [[[-.08, -.15], [-.16, -.05]]] });
  man({ x: .02, y: .46, s: 1.72, d: 1, z: .2, robe: true, arms: [[[.1, -.12], [.2, -.03]], [[-.05, -.17], [.05, -.27]]] }); slab(.3, 1.62, .62, 1.98, .36); man({ x: .5, y: .66, s: 1.68, d: 1, z: .13, robe: true, arms: [[[.09, .02], [.16, .16]]] }); man({ x: -.38, y: .24, s: 1.7, d: 1, z: .15, robe: true, arms: [[[.06, -.16], [-.02, -.27]], [[-.08, .1], [-.1, .27]]] }); cap(-.76, 2.12, .035, -.56, 2.13, .035, .26, .7); cap(-.67, 2.18, .075, -.65, 2.2, .06, .26, .8);
  // cloth, chisel marks, then the pictures: normals and soft shadow in the hollows
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] += (k.hash(i >> 2, j >> 2) - .5) * .003;
  const blur = (S, r) => { const T = new Float32Array(N * N), O = new Float32Array(N * N); for (let j = 0; j < N; j++) { let a = 0; for (let i = -r; i <= r; i++) a += S[j * N + Math.max(0, i)]; for (let i = 0; i < N; i++) { T[j * N + i] = a / (2 * r + 1); a += S[j * N + Math.min(N - 1, i + r + 1)] - S[j * N + Math.max(0, i - r)]; } } for (let i = 0; i < N; i++) { let a = 0; for (let j = -r; j <= r; j++) a += T[Math.max(0, j) * N + i]; for (let j = 0; j < N; j++) { O[j * N + i] = a / (2 * r + 1); a += T[Math.min(N - 1, j + r + 1) * N + i] - T[Math.max(0, j - r) * N + i]; } } return O; };
  const h1 = blur(H, 1), hm = blur(H, 9), b1 = blur(H, 6), b2 = blur(H, 22), cv = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; }, c1 = cv(), c2 = cv(), x1 = c1.getContext('2d'), x2 = c2.getContext('2d'), I = x1.createImageData(N, N), J = x2.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = j * N + i, p = ((N - 1 - j) * N + i) * 4, gx = (h1[j * N + Math.min(N - 1, i + 1)] - h1[j * N + Math.max(0, i - 1)]) * sx / 2, gy = (h1[Math.min(N - 1, j + 1) * N + i] - h1[Math.max(0, j - 1) * N + i]) * sy / 2, l = Math.hypot(gx, gy, 1), ao = Math.max(.3, Math.min(1.13, 1 - Math.max(0, b1[o] - H[o]) * 5 - Math.max(0, b2[o] - H[o]) * 2.6 + Math.max(0, H[o] - b1[o]) * 2)); I.data[p] = 127.5 - gx / l * 127; I.data[p + 1] = 127.5 - gy / l * 127; I.data[p + 2] = 127.5 + 127 / l; I.data[p + 3] = 255; const v = 222 * ao * Math.max(.62, Math.min(1.14, 1 - (gy * .3 - gx * .14) / Math.hypot(gx, gy, 1))); J.data[p] = v; J.data[p + 1] = v * .985; J.data[p + 2] = v * .955; J.data[p + 3] = 255; }
  x1.putImageData(I, 0, 0); x2.putImageData(J, 0, 0); const nt = new k.THREE.CanvasTexture(c1), ct = new k.THREE.CanvasTexture(c2); ct.colorSpace = k.THREE.SRGBColorSpace; nt.anisotropy = ct.anisotropy = 8;
  return reliefCache = { h: (u, v) => .62 * hm[Math.min(N - 1, Math.round(v * (N - 1))) * N + Math.min(N - 1, Math.round(u * (N - 1)))], nt, ct };
}
function reliefMesh(k, n) {
  const R = relief(k), g = new k.THREE.PlaneGeometry(PW, PH, n, n), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) p.setZ(i, R.h(u.getX(i), u.getY(i)));
  return { geo: k.paint(g, 0xe9e5da), mat: stoneMat(k, 'relief', { map: R.ct, normalMap: R.nt }) };   // normals stay flat: the normal map carries them all
}

// ---- the Latin of 1677, as cut on the north, south and east sides
const NORTH = 'ANNO CHRISTI MDCLXVI DIE IV NONAS SEPTEMBRES HINC IN ORIENTEM PEDVM CCII INTERVALLO QVAE EST HVIVSCE COLVMNAE ALTITVDO ERVPIT DE MEDIA NOCTE INCENDIVM QVOD VENTO SPIRANTE HAVSIT ETIAM LONGINQVA ET PARTES PER OMNES POPVLABVNDVM FEREBATVR CVM IMPETV ET FRAGORE INCREDIBILI XXCIX TEMPLA PORTAS PRAETORIVM AEDES PVBLICAS PTOCHOTROPHIA SCHOLAS BIBLIOTHECAS INSVLARVM MAGNVM NVMERVM DOMVVM VICOS CD ABSVMPSIT DE XXVI REGIONIBVS XV FVNDITVS DELEVIT ALIAS VIII LACERAS ET SEMIVSTAS RELIQVIT VRBIS CADAVER AD CDXXXVI IVGERA HINC AB ARCE PER TAMISIS RIPAM AD TEMPLARIORVM FANVM ILLINC AB EVRO AQVILONALI PORTA SECVNDVM MVROS AD FOSSAE FLETANAE CAPVT PORREXIT ADVERSVS OPES CIVIVM ET FORTVNAS INFESTVM ERGA VITAS INNOCVVM VT PER OMNIA REFERRET SVPREMAM ILLAM MVNDI EXVSTIONEM VELOX CLADES FVIT EXIGVVM TEMPVS EANDEM VIDIT CIVITATEM FLORENTISSIMAM ET NVLLAM TERTIO DIE CVM IAM PLANE EVICERAT HVMANA CONSILIA ET SVBSIDIA OMNIA CAELITVS VT PAR EST CREDERE IVSSVS STETIT FATALIS IGNIS ET QVAQVAVERSVM ELANGVIT';
const SOUTH = 'CAROLVS II C MART F MAG BRIT FRAN ET HIB REX FID D PRINCEPS CLEMENTISSIMVS MISERATVS LVCTVOSAM RERVM FACIEM PLVRIMA FVMANTIBVS IAM TVM RVINIS IN SOLATIVM CIVIVM ET VRBIS SVAE ORNAMENTVM PROVIDIT TRIBVTVM REMISIT PRECES ORDINIS ET POPVLI LONDINENSIS RETVLIT AD REGNI SENATVM QVI CONTINVO DECREVIT VTI PVBLICA OPERA PECVNIA PVBLICA EX VECTIGALI CARBONIS FOSSILIS ORIVNDA IN MELIOREM FORMAM RESTITVERENTVR VTIQVE AEDES SACRAE ET D PAVLI TEMPLVM A FVNDAMENTIS OMNI MAGNIFICENTIA EXSTRVERENTVR PONTES PORTAE CARCERES NOVI FIERENT EMVNDARENTVR ALVEI VICI AD REGVLAM RESPONDERENT CLIVI COMPLANARENTVR APERIRENTVR ANGIPORTVS FORA ET MACELLA IN AREAS SEPOSITAS ELIMINARENTVR';
const EAST = ['INCEPTA', 'RICHARDO FORD EQ · PRAETORE LOND ·', 'A · D · MDCLXXI', 'PERDVCTA ALTIVS', 'GEORG WATERMAN EQ · PV', 'ROBERTO HANSON EQ · PV', 'GVLIELMO HOOKER EQ · PV', 'ROBERTO VINER EQ · PV', 'IOSEPHO SHELDON EQ · PV', 'PERFECTA', 'THOMA DAVIES EQ · PRAE · VRB ·', 'ANNO DNI', 'MDCLXXVII'];
function textMat(k, name, lines, w, h) {
  if (mats[name]) return mats[name]; const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#5d574c'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const F = s => `600 ${s}px 'Times New Roman', Times, serif`, M = c.width - 90; let L = lines, s; if (typeof lines === 'string') { const wrap = z => { x.font = F(z); const o = []; let q = ''; for (const t of lines.split(' ')) { const n = q ? q + ' ' + t : t; if (x.measureText(n).width > M) { o.push(q); q = t; } else q = n; } o.push(q); return o; }; for (s = 60; s > 16; s--) { L = wrap(s); if (L.length * s * 1.24 < c.height - 70) break; } } else s = Math.min(46, (c.height - 80) / L.length / 1.3);
  const st = (c.height - 70) / L.length; L.forEach((t, i) => { x.font = F(s); x.fillText(t, c.width / 2, 35 + st * (i + .5), M); });
  const t = new k.THREE.CanvasTexture(c); t.colorSpace = k.THREE.SRGBColorSpace; t.anisotropy = 8; return stoneMat(k, name, { map: t, bumpMap: t, bumpScale: 1.5 });
}

// ---- one of the four City dragons, sitting at a corner and looking out along +z; feet at y=0
function dragon(k, far) {
  const s = far ? 5 : 10, h = ST2, p = [];
  p.push(k.body([{ at: [0, .4, -1.0], r: [.1, .1] }, { at: [0, .44, -.78], r: [.32, .32] }, { at: [0, .56, -.4], r: [.38, .35] }, { at: [0, .74, 0], r: [.37, .37] }, { at: [0, .98, .28], r: [.31, .32] }, { at: [0, 1.28, .36], r: [.2, .23] }, { at: [0, 1.54, .32], r: [.15, .18] }, { at: [0, 1.76, .42], r: [.14, .16] }, { at: [0, 1.82, .6], r: [.15, .15] }], h, s));
  p.push(k.body([{ at: [0, 1.86, .4], r: [.09, .09] }, { at: [0, 1.88, .58], r: [.19, .16] }, { at: [0, 1.8, .78], r: [.145, .11] }, { at: [0, 1.7, 1.0], r: [.1, .07] }, { at: [0, 1.67, 1.14], r: [.105, .075] }, { at: [0, 1.62, 1.22], r: [.05, .05] }], ST3, s), k.body([{ at: [0, 1.7, .56], r: [.12, .06] }, { at: [0, 1.56, .8], r: [.09, .045] }, { at: [0, 1.46, 1.02], r: [.06, .035] }, { at: [0, 1.47, 1.08], r: [.02, .02] }], h, far ? 4 : 7));
  for (const q of [-1, 1]) {
    p.push(k.body([{ at: [q * .24, .84, .12], r: [.15, .17] }, { at: [q * .34, .46, .2], r: [.11, .12] }, { at: [q * .3, .14, .42], r: [.075, .08] }, { at: [q * .31, .06, .64], r: [.13, .06] }], h, far ? 4 : 7), k.body([{ at: [q * .26, .62, -.5], r: [.16, .2] }, { at: [q * .4, .5, -.22], r: [.17, .24] }, { at: [q * .42, .2, -.12], r: [.1, .13] }, { at: [q * .4, .07, .16], r: [.13, .07] }], h, far ? 4 : 7));
    // wing: scalloped sail with finger bones, swept up and back
    const w = [[0, 0], [.12, .55], [.42, 1.08], [.7, 1.12], [.74, .78], [.92, .66], [.84, .4], [.96, .2], [.78, 0], [.7, -.28], [.4, -.22]], W = [k.plate(w, .05, ST2, [], far ? 0 : .012)]; if (!far) for (const e of [[.7, 1.12], [.92, .66], [.96, .2], [.7, -.28]]) W.push(k.rod([.06, .1, .03], [e[0], e[1], .03], .045, ST3, .018, 6), k.rod([.06, .1, -.03], [e[0], e[1], -.03], .045, ST3, .018, 6));
    p.push(...k.put(W, { at: [q * .2, .84, -.1], rot: [0, q > 0 ? .72 : Math.PI - .72, 0], scale: [1.12, 1.12, 1] }));
    if (!far) { p.push(k.cyl(.0, .05, .32, ST3, 6, q * .12, 2.02, .4, -1.0, 0, q * -.3), k.cyl(0, .07, .3, ST2, 4, q * .22, 1.84, .4, -1.5, 0, q * -.8), k.paint(new k.THREE.SphereGeometry(.034, 6, 4), 0xa39d8d, q * .135, 1.87, .7), k.cyl(0, .02, .1, ST3, 4, q * .07, 1.6, 1.1, Math.PI, 0, 0), ...[-.1, 0, .1].map(e => k.cyl(0, .03, .14, ST3, 4, q * .31 + e, .05, .75, 1.4, 0, 0))); }
  }
  if (!far) { for (let i = 0; i < 7; i++) p.push(k.cyl(0, .06, .18, ST3, 4, 0, [1.86, 1.62, 1.36, 1.14, 1.0, .9, .8][i], [.26, .16, .1, -.02, -.24, -.46, -.68][i], -.6)); for (let i = 0; i < 6; i++) p.push(k.put(k.paint(new k.THREE.SphereGeometry(.15 - i * .012, 7, 5), ST3), { at: [0, .8 + i * .14, [.47, .53, .55, .53, .49, .45][i]], scale: [1.25, .42, .5] })); }
  p.push(k.tube([[0, .36, -.85], [.35, .22, -1.05], [.72, .14, -.8], [.78, .16, -.4], [.6, .3, -.18], [.72, .52, -.1]], .075, h, far ? 6 : 18, far ? 4 : 6)); return p;
}
// ---- City arms with sword, mace and swags, facing +z, centred on x=0, base at y=0
function trophy(k, far) {
  const sh = [[-.42, 1.1], [-.46, .62], [-.34, .26], [0, 0], [.34, .26], [.46, .62], [.42, 1.1], [.2, 1.16], [0, 1.1], [-.2, 1.16]], p = [k.put(k.plate(sh, .16, ST3, [], far ? 0 : .03), { at: [0, .1, .1] }), k.box(.11, .98, .05, ST3, 0, .72, .19), k.box(.84, .11, .05, ST3, 0, .84, .19)];
  p.push(k.rod([-1.0, .1, .02], [.95, 1.42, .02], .05, ST2, .05, 6), k.rod([1.0, .1, .02], [-.95, 1.42, .02], .05, ST2, .05, 6));
  if (!far) { p.push(k.box(.04, .3, .04, ST2, -.24, 1.05, .19), k.box(.14, .035, .04, ST2, -.24, .97, .19)); p.push(k.ball(.14, ST3, -.98, 1.45, .02), k.rod([.6, 1.36, .04], [.86, 1.12, .04], .035, ST2, .035, 6)); for (const q of [-1, 1]) p.push(k.torus(.12, .035, ST3, q * .42, 1.2, .14)); for (let i = 0; i < 5; i++) p.push(k.cyl(.03, .045, .2, ST3, 5, (i - 2) * .1, 1.4 - Math.abs(i - 2) * .02, .1)); p.push(k.box(.55, .1, .16, ST3, 0, 1.28, .1)); }
  for (const q of [-1, 1]) { p.push(k.tube([[q * .45, 1.12, .05], [q * .85, .62, .12], [q * 1.3, .58, .12], [q * 1.7, 1.05, .04]], .085, ST2, far ? 6 : 16, far ? 4 : 7)); if (!far) for (let i = 0; i < 11; i++) { const t = (i + .5) / 11, x = .45 + t * 1.25, y = 1.12 - Math.sin(t * Math.PI) * .58; p.push(k.paint(new k.THREE.IcosahedronGeometry(.075 + k.hash(i, 4) * .05, 1), i % 2 ? ST3 : ST2, q * x, y + (k.hash(i, 2) - .5) * .09, .15)); } }
  return p;
}

export function build(k, detail) {
  const far = !!detail, S = [], G = [], iron = [], dark = [], door = [], up = (g, s) => k.put(g, { rot: [0, s * Math.PI / 2, 0] });   // side 0 south, 1 east, 2 north, 3 west
  // ---- pedestal
  S.push(sq(k, [[4.12, 0], [4.12, .22], [3.98, .22], [3.98, 1.62], [3.93, 1.68], ...bulge(3.8, 1.68, 1.98, .13, far ? 3 : 7), [3.76, 2.02], ...arc(3.74, 2.02, 3.44, 2.4, far ? 2 : 6, false).map(([a, b]) => [a, b]), [3.44, 2.46], [3.4, 2.46]], ST));
  const y0 = 2.46, y1 = 8.34, mid = (y0 + y1) / 2, Wd = 6.8;
  S.push(sq(k, [[3.02, y0], [3.02, y1]], ST2));
  for (let s = 0; s < 4; s++) { const f = [frame(k, Wd, y1 - y0, [[0, .38], [.62, .38], [.64, .45], [.7, .48], [.78, .47], [.84, .4], [.9, .36], [.9, s === 3 ? 0 : .28]].map(([o, z]) => [o, z]), ST3)]; S.push(up(k.put(f, { at: [0, mid, 3.02] }), s)); }
  // the entablature, with eggs under the corona
  S.push(sq(k, [[3.4, y1], [3.5, y1], [3.5, 8.44], [3.44, 8.46], [3.44, 8.78], ...arc(3.46, 8.78, 3.7, 8.98, far ? 2 : 5), [3.74, 9.0], [3.98, 9.02], [3.98, 9.24], ...arc(4.0, 9.26, 4.14, 9.5, far ? 2 : 5, false), [4.14, 9.56], [3.4, 9.68], [3.1, 9.68]], ST));
  if (!far) for (let s = 0; s < 4; s++) S.push(up(k.row(25, [.285, 0, 0], () => k.paint(new k.THREE.SphereGeometry(.1, 7, 5), ST3, 0, 8.88, 3.62)), s), up(k.row(36, [.21, 0, 0], () => k.box(.12, .12, .16, ST3, 0, 9.07, 3.86)), s));
  S.push(sq(k, [[3.12, 9.66], [3.12, 9.98], [2.95, 10.05], [2.95, 10.72], [2.86, 10.78], [.5, 10.8]], ST2));
  for (let s = 0; s < 4; s++) { S.push(up(k.put(trophy(k, far), { at: [0, 9.72, 3.14], scale: [1.05, 1.12, 1] }), s)); S.push(k.put(dragon(k, far), { at: [Math.sin(s * Math.PI / 2 + Math.PI / 4) * 4.0, 9.62, Math.cos(s * Math.PI / 2 + Math.PI / 4) * 4.0], rot: [0, s * Math.PI / 2 + Math.PI / 4, 0], scale: 1.1 })); }
  // the inscriptions (south, east, north), the relief (west) and the way in (east)
  const iw = Wd - 1.8, ih = y1 - y0 - 1.8, X = [], card = (s, name, txt) => { const g = new k.THREE.PlaneGeometry(iw, ih); X.push({ geo: up(k.paint(g, ST3, 0, mid, 3.31), s), mat: textMat(k, name, txt, iw, ih) }); };
  card(0, 'south', SOUTH); card(1, 'east', EAST); card(2, 'north', NORTH);
  const rel = reliefMesh(k, far ? 20 : 84); k.put(rel.geo, { at: [0, mid, 3.03], scale: [iw / PW, ih / PH, 1], rot: [0, 0, 0] }); up(rel.geo, 3); X.push(rel);
  const dz = 4.0, D = [k.box(.34, 2.36, .8, ST3, -.76, 1.18, dz - .33), k.box(.34, 2.36, .8, ST3, .76, 1.18, dz - .33), k.box(1.86, .3, .8, ST3, 0, 2.5, dz - .33), k.box(2.06, .1, .96, ST3, 0, 2.7, dz - .32), k.box(1.2, .12, .5, ST2, 0, .06, dz - .2)]; S.push(up(D, 1));
  door.push(up([k.box(1.18, 2.3, .06, 0x1d2b27, 0, 1.2, dz - .06), ...(far ? [] : [-1, 1].flatMap(q => [.55, 1.2, 1.88].map((y, i) => k.box(.42, i === 1 ? .62 : .5, .03, 0x263a34, q * .28, y, dz - .02)))), k.box(.02, 2.2, .04, 0x0c1210, 0, 1.2, dz - .02)], 1)); if (!far) G.push(up([k.ball(.035, GOLD, .08, 1.15, dz + .02), k.ball(.035, GOLD, -.08, 1.15, dz + .02)], 1));
  // ---- column base
  const seg = far ? 32 : 72, lat = (pts, hex, n = seg) => S.push(k.lathe(pts, hex, n));
  lat([[2.84, 10.74], ...bulge(2.5, 10.78, 11.38, .33, far ? 4 : 10), [2.52, 11.4], [2.52, 11.47], ...arc(2.5, 11.47, 2.4, 11.6, 3, false), ...bulge(2.38, 11.62, 11.86, .12, far ? 3 : 6), [2.4, 11.9], [2.4, 11.96], [2.3, 12.06]], ST);
  // ---- shaft: 24 flutes with rounded ends, a little entasis
  const A0 = 12.0, A1 = 45.9, NF = 24, rad = y => { const t = (y - A0) / (A1 - A0); return 2.29 - .33 * t ** 1.7; }, U = far ? [0, .2, .42, .8] : [0, .09, .17, .19, .25, .36, .48, .595, .71, .83, .94, .999], ys = far ? [A0, 13, 30, 45, A1] : [A0, 12.24, 12.26, 12.29, 12.35, 12.44, 12.55, 13, 16, 20, 24, 28, 32, 36, 40, 43, 45.2, 45.35, 45.46, 45.55, 45.61, 45.64, 45.66, A1], rows = [];
  const depth = (u, y) => { if (u < .18 || u > .9999) return 0; const t = (u - .18) / .82 * 2 - 1, hw = rad(y) * TAU / NF * .41, e = Math.max(0, 12.25 + hw - y, y - (45.65 - hw)) / hw, q = 1 - t * t - e * e; return q > 0 ? Math.sqrt(q) * .13 : 0; };
  for (const y of ys) rows.push(Array.from({ length: NF * U.length }, (_, i) => { const f = Math.floor(i / U.length), u = U[i % U.length], a = (f + u - .59) / NF * TAU, r = rad(y) - (far && (y === A0 || y === A1) ? 0 : depth(u, y)); return [Math.sin(a) * r, y, Math.cos(a) * r]; }));
  S.push(k.shade(k.skin(rows, ST, { closeU: true }), (x, y, z, c) => { const d = (rad(y) - Math.hypot(x, z)) / .13; c.multiplyScalar(1.04 - .34 * Math.max(0, Math.min(1, d))); }));
  if (!far) for (let i = 0; i < 14; i++) { const f = [3, 9, 15, 21][i % 4], y = 14.6 + i * 2.2, a = f / NF * TAU, r = rad(y) - .1; dark.push(k.put([k.box(.17, .8, .1, 0x14171a, 0, y, r - .02)], { rot: [0, a, 0] })); S.push(k.put([k.box(.04, .9, .1, ST3, -.105, y, r), k.box(.04, .9, .1, ST3, .105, y, r), k.box(.25, .05, .1, ST3, 0, y - .45, r), k.box(.25, .05, .1, ST3, 0, y + .45, r)], { rot: [0, a, 0] })); }
  // ---- capital and platform
  lat([[1.96, 45.9], ...bulge(1.96, 45.92, 46.1, .11, far ? 3 : 6), [1.96, 46.14], [1.96, 46.78], [2.06, 46.8], [2.06, 46.88], [2.14, 46.9], [2.14, 46.98], ...arc(2.2, 47.0, 2.78, 47.72, far ? 3 : 8, true), [2.72, 47.8]], ST);
  if (!far) S.push(...k.around(36, 0, () => k.put(k.paint(new k.THREE.SphereGeometry(.17, 7, 6), ST3), { at: [0, 47.4, 2.55], rot: [.7, 0, 0], scale: [.9, 1.7, .7] })), ...k.around(12, 0, () => [k.put(k.paint(new k.THREE.SphereGeometry(.17, 8, 5), ST3), { at: [0, 46.46, 1.97], scale: [1, 1, .4] })], .13));
  S.push(sq(k, [[2.0, 47.76], [2.95, 47.78], [2.95, 48.2], ...arc(2.97, 48.22, 3.26, 48.5, far ? 2 : 6, false), [3.32, 48.52], [3.32, 48.78], [3.28, 48.8], [1.2, 48.82]], ST));
  // ---- lantern drum with its doorway, little dome, and the gilded urn
  lat([[1.92, 48.8], [1.92, 49.05], [1.82, 49.12], [1.74, 49.15], [1.74, 52.3], [1.82, 52.34], [1.82, 52.44], ...arc(1.84, 52.46, 2.04, 52.62, 4), [2.08, 52.66], [2.08, 52.84], [1.72, 52.92], [1.66, 52.92], [1.66, 53.35], [1.72, 53.38], [1.72, 53.48], [1.58, 53.52], ...Array.from({ length: far ? 5 : 11 }, (_, i, n = far ? 4 : 10) => { const a = i / n * 1.12; return [1.56 * Math.cos(a), 53.52 + Math.sin(a) * 1.32]; }), [.7, 54.74], [.74, 54.8], [.74, 54.94], [.6, 55.0], [.1, 55.02]], ST3, far ? 24 : 48);
  if (!far) { S.push(...k.around(8, 0, () => k.box(.34, 3.1, .12, ST, 0, 50.72, 1.75), .3927), ...k.around(4, 0, () => [k.box(.98, 2.3, .1, ST3, 0, 50.0, 1.73)], 0)); dark.push(...k.around(4, 0, () => k.box(.74, 2.08, .12, 0x16191b, 0, 49.95, 1.75))); S.push(...k.around(8, 0, () => k.tube(Array.from({ length: 5 }, (_, i) => { const a = i / 4 * 1.08; return [0, 53.52 + Math.sin(a) * 1.32, 1.57 * Math.cos(a)]; }), .05, ST, 8, 5), .3927)); }
  G.push(k.lathe([[.62, 55.0], [.64, 55.12], [.52, 55.2], [.34, 55.34], [.27, 55.55], [.34, 55.72], [.44, 55.78], [.36, 55.86], [.5, 55.94], [.84, 56.2], [1.06, 56.6], [1.12, 57.0], [1.05, 57.32], [.88, 57.55], [.8, 57.7], [.86, 57.82], [1.04, 57.9], [1.08, 58.0], [1.0, 58.08], [.7, 58.08]], GOLD, far ? 16 : 40));
  if (!far) { G.push(...k.around(20, 0, () => k.put(k.paint(new k.THREE.SphereGeometry(.1, 6, 6), GOLD), { at: [0, 56.28, .82], rot: [-.75, 0, 0], scale: [1, 3.2, .7] })), ...k.around(8, 0, () => k.tube([[-.4, 57.3, 1.0], [-.2, 57.02, 1.14], [0, 56.93, 1.18], [.2, 57.02, 1.14], [.4, 57.3, 1.0]], .05, 0xd89c30, 8, 5)), ...k.around(8, 0, () => k.ball(.09, GOLD, 0, 57.32, 1.08), .3927)); }
  if (far) S.push(...k.around(4, 0, () => k.box(.74, 2.08, .06, 0x2a2d2f, 0, 49.95, 1.75)));
  // flames: a ball of curling tongues that ends in one tall one, 61.57 m up
  G.push(k.lathe([[.72, 58.0], [.98, 58.5], [1.02, 59.0], [.84, 59.6], [.5, 60.2], [.12, 60.8]], 0xb5701f, far ? 8 : 18));
  const nT = far ? 15 : 54; for (let i = 0; i < nT; i++) { const t = (i + .5) / nT, a = i * 2.39996, y = 58.15 + t * 1.95, r = .98 * Math.sqrt(Math.max(.02, 1 - (Math.max(0, y - 58.6) / 1.75) ** 2)), L = (.75 + k.hash(i, 1) * .4) * (far ? 1.2 : 1), o = .52 * (1 - t * .72), tw = (k.hash(i, 6) - .5) * .5, P = (rr, yy, da) => [Math.sin(a + da) * rr, yy, Math.cos(a + da) * rr]; G.push(k.body([{ at: P(r * .72, y - .12, 0), r: .17 }, { at: P(r + o * .42, y + L * .1, tw * .3), r: [.2, .16] }, { at: P(r + o * .8, y + L * .36, tw), r: [.16, .12] }, { at: P(r + o * .72, y + L * .64, tw * 1.5), r: [.1, .08] }, { at: P(r + o * .98, y + L, tw * 1.2), r: .012 }], i % 3 ? GOLD : 0xf0c050, far ? 4 : 7)); }
  G.push(k.body([{ at: [0, 60.0, 0], r: .3 }, { at: [.08, 60.45, .04], r: .27 }, { at: [-.05, 60.9, -.04], r: .16 }, { at: [.07, 61.25, .03], r: .08 }, { at: [.02, 61.57, 0], r: .01 }], GOLD, 8));
  // ---- iron railings and the mesh cage
  const e = 3.14, top = 51.0; for (let s = 0; s < 4; s++) { const I = []; for (const y of far ? [49.95, top] : [48.92, 49.95, 50.5, top]) I.push(k.box(e * 2 + .06, y === 49.95 ? .08 : .05, .06, IRON, 0, y, e)); const n = far ? 3 : 7; for (let i = 0; i < n; i++) { const x = -e + i / n * e * 2, c = [x * .55, 51.95, 1.8]; I.push(k.box(.045, top - 48.8, .045, IRON, x, (top + 48.8) / 2, e), k.rod([x, top, e], c, .025, IRON, .025, 5)); } if (!far) for (let i = 0; i < 42; i++) I.push(k.box(.018, 1.1, .018, IRON, -e + (i + .5) / 42 * e * 2, 49.4, e)); iron.push(up(I, s)); }
  if (!mats.mesh) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.clearRect(0, 0, 128, 128); x.strokeStyle = '#7d8588'; x.lineWidth = 9; x.strokeRect(0, 0, 128, 128); x.beginPath(); x.moveTo(64, 0); x.lineTo(64, 128); x.moveTo(0, 64); x.lineTo(128, 64); x.stroke(); const t = new k.THREE.CanvasTexture(c); t.wrapS = t.wrapT = k.THREE.RepeatWrapping; t.colorSpace = k.THREE.SRGBColorSpace; t.anisotropy = 8; mats.mesh = new k.THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, side: k.THREE.DoubleSide, roughness: .5, metalness: .4 }); mats.mesh.userData.noShadow = true; }
  const cage = []; for (let s = 0; s < 4; s++) { const v = new k.THREE.PlaneGeometry(e * 2, top - 48.8), q = k.skin([[[-e, top, e], [e, top, e]], [[-e * .55, 51.95, 1.8], [e * .55, 51.95, 1.8]]], 0xffffff); v.attributes.uv.array.forEach((_, i, a) => { a[i] *= i % 2 ? 11 : 31; }); const P = q.attributes.position, w = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { w[i * 2] = P.getX(i) * 5; w[i * 2 + 1] = P.getZ(i) * 5; } q.setAttribute('uv', new k.THREE.BufferAttribute(w, 2)); cage.push(up(k.paint(v, 0xffffff, 0, (top + 48.8) / 2, e), s), up(q.index ? q.toNonIndexed() : q, s)); }
  // soot and rain: darker in the hollows under ledges, on the plinth and the backs of the carvings
  const flat = a => a.flat(4), stone = k.shade(k.merge(flat(S)), (x, y, z, c) => { if (y > 8.3 && y < 9.0) c.multiplyScalar(.88); if (y > 9.6 && y < 12) { const r = Math.max(Math.abs(x), Math.abs(z)); c.multiplyScalar(.8 + .2 * Math.min(1, Math.max(0, (r - 2.9) / .5) + Math.max(0, (y - 10.2) / 1.8))); } if (y > 47.0 && y < 47.85) c.multiplyScalar(.82); });
  return { joints: { base: { at: [.1, 0, -1.3], rot: [0, -.41, 0], parts: { paint: [door, iron], ...(dark.length ? { glass: dark } : {}) }, extra: [{ geo: stone, mat: stoneMat(k, 'stone') }, { geo: k.shade(k.merge(flat(G)), (x, y, z, c) => { if (y > 58 && y < 60.6) c.multiplyScalar(.62 + .43 * Math.min(1, Math.max(0, (Math.hypot(x, z) - .75 + Math.max(0, y - 59) * .4) / .6))); }), mat: goldMat(k) }, { geo: k.merge(cage), mat: mats.mesh }, X] } } };
}
