// Cleopatra's Needle. Everything stands in one turned joint ("base"): there x runs along the river wall (north-east), z points at the river and -z at the road.
// The two sphinxes are one shape, grown from a distance field, lying along the wall and looking at the Needle.
const YAW = .918, SX = 10.2, c = Math.cos(YAW), s = Math.sin(YAW);
const turn = ([x, z]) => [+(x * c + z * s).toFixed(2), +(-x * s + z * c).toFixed(2)], rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(turn);
export const meta = {
  id: 'cleopatras_needle', name: 'Cleopatra’s Needle',
  about: 'Cut some 1,400 years before Cleopatra was born. On its way here in 1877 it was cast adrift in a storm in the Bay of Biscay.',
  kind: 'landmark', at: [51.508515, -0.120318],
  replaces: [34061, 34062, 34063, 34064],
  solid: [rect(-2.7, -2.7, 2.7, 2.7), rect(6.85, -1.4, 13.6, 1.4), rect(-13.6, -1.4, -6.85, 1.4), rect(13.5, -.45, 16.5, .05), rect(-17.4, -.45, -13.5, .05)],
};
const PINK = 0xcab4a3, GREY = 0x9b9891, BRONZE = 0x4f4738, FOOT = 5.75, SHAFT = 18.6, H0 = 1.18, H1 = .775, TIP = 2.3;

// ---------------------------------------------------------------- hieroglyphs, drawn on a 100 x 100 square: [path, width, height] in column units
const SIGN = {
  falcon: ['M17 26C20 8 42 5 50 18C58 32 82 56 97 90L80 84L63 73L61 90L72 90L72 96L44 96L44 90L52 90L49 74C33 69 23 55 25 40L12 35Z', 1, 1],
  owl: ['M27 8L36 13L58 13L67 8C73 20 71 34 71 42C84 57 92 76 95 91L76 85L65 89L74 96L38 96L46 89C27 77 25 56 31 42C24 30 23 18 27 8Z', .9, 1],
  chick: ['M22 30C22 14 44 12 48 28C52 42 74 42 82 32C88 56 78 76 60 78L60 90L70 95L42 95L50 90L49 78C32 74 26 58 32 42L12 38Z', .85, .85],
  vulture: ['M14 18C22 6 36 10 36 22C38 38 58 40 72 52C84 64 92 80 98 94L80 86L62 82L62 92L72 97L40 97L50 91L48 80C30 74 24 56 28 34L12 28Z', 1, 1],
  sun: ['M50 8A42 42 0 1 0 50 92A42 42 0 1 0 50 8ZM50 38A12 12 0 1 1 50 62A12 12 0 1 1 50 38Z', .5, .5],
  water: ['M0 60L12 25L25 60L37 25L50 60L62 25L75 60L87 25L100 60L100 88L87 53L75 88L62 53L50 88L37 53L25 88L12 53L0 88Z', 1, .26],
  reed: ['M40 98L44 60C24 44 32 12 60 2C74 30 72 54 54 62L52 98Z', .32, 1],
  ankh: ['M50 2C18 2 22 36 42 50L10 50L10 64L42 64L38 98L62 98L58 64L90 64L90 50L58 50C78 36 82 2 50 2ZM50 14C62 14 62 32 50 44C38 32 38 14 50 14Z', .5, 1],
  was: ['M8 10L44 2L60 14L56 22L50 22L52 86L66 98L56 98L47 90L38 98L30 98L42 86L40 20L14 22Z', .4, 1],
  djed: ['M34 98L38 46L20 46L20 38L38 38L38 34L20 34L20 26L38 26L38 22L20 22L20 14L38 14L38 4L62 4L62 14L80 14L80 22L62 22L62 26L80 26L80 34L62 34L62 38L80 38L80 46L62 46L66 98Z', .5, 1],
  mouth: ['M0 50C24 10 76 10 100 50C76 90 24 90 0 50ZM16 50C34 70 66 70 84 50C66 30 34 30 16 50Z', .95, .3],
  basket: ['M0 10L100 10C94 70 72 92 50 92C28 92 6 70 0 10Z', .95, .32],
  loaf: ['M4 86C4 20 96 20 96 86Z', .42, .3],
  stool: ['M6 6L94 6L94 94L6 94Z', .36, .36],
  leg: ['M30 2L56 2C60 40 54 62 56 78L96 82L96 97L30 97C34 70 26 40 30 2Z', .5, .8],
  arm: ['M0 40L64 40L74 22L98 20L98 32L84 36L100 46L98 60L70 62L20 62L18 92L0 92Z', 1, .36],
  hand: ['M0 36C30 20 60 20 98 40L98 56L62 58L74 78L58 82L40 64L0 64Z', .8, .36],
  viper: ['M2 40L10 14L16 34L24 12L28 42C50 90 60 30 98 70L96 82C62 56 52 104 20 62Z', 1, .4],
  cobra: ['M22 4C50 0 58 30 46 48C42 62 60 62 74 72C88 82 98 90 98 97L40 97C18 84 16 60 26 42C30 30 26 22 12 20Z', .7, 1],
  scarab: ['M50 4C64 4 68 14 66 22L88 6L94 14L74 34C82 44 82 54 80 62L96 72L92 82L76 74C70 92 60 97 50 97C40 97 30 92 24 74L8 82L4 72L20 62C18 54 18 44 26 34L6 14L12 6L34 22C32 14 36 4 50 4Z', .8, .9],
  bull: ['M4 30L2 10L10 20L20 20L28 8L28 28C44 34 76 28 92 34C98 44 95 60 97 80L93 80L90 58L86 96L76 96L76 70L42 70L40 96L30 96L28 62L20 48L8 46Z', 1.05, .72],
  bee: ['M4 40L22 28L34 32L44 4L62 8L56 34L92 52L98 66L62 60L48 58L42 72L36 58L24 70L24 54L8 54Z', .9, .7],
  sedge: ['M44 98L46 40L22 30L6 10L30 18L46 28L46 2L56 2L56 28L74 18L96 10L78 32L56 40L58 98Z', .55, 1],
  king: ['M44 3C62 0 66 14 58 24L70 38L88 46L86 54L64 50L62 62L88 66L90 96L14 96L14 88L34 84C26 66 30 44 40 30C36 20 36 8 44 3Z', .75, 1],
  feather: ['M30 98L34 30C34 4 70 -2 72 14C74 26 62 26 60 20C54 22 56 60 52 98Z', .32, 1],
  crook: ['M46 98L46 28C46 10 72 8 72 26L62 26C62 20 56 20 56 28L56 98Z', .35, 1],
  twist: ['M50 0C84 14 84 24 58 34C84 44 84 56 58 66C78 76 80 84 86 98L70 98C64 86 56 78 50 72C44 78 36 86 30 98L14 98C20 84 22 76 42 66C16 56 16 44 42 34C16 24 16 14 50 0Z', .34, 1],
  board: ['M2 40L10 40L10 14L20 14L20 40L28 40L28 14L38 14L38 40L45 40L45 14L55 14L55 40L62 40L62 14L72 14L72 40L80 40L80 14L90 14L90 40L98 40L98 86L2 86Z', .95, .34],
  jackal: ['M34 98L38 44L22 34L10 36L8 28L22 16L24 2L34 14C48 16 54 30 50 44L48 98Z', .45, 1],
  eye: ['M0 42C26 4 74 4 100 42C76 70 50 74 30 66L24 98L14 98L20 58ZM50 22A15 15 0 1 0 50 54A15 15 0 1 0 50 22Z', 1, .5],
  house: ['M2 10L98 10L98 92L66 92L66 74L82 74L82 30L18 30L18 74L34 74L34 92L2 92Z', .8, .4],
};
/** One column of writing from y down to end, col px wide. */
function column(k, g, x, y, end, col, seed) {
  let n = 0; const r = () => k.hash(seed, ++n), P = column.p ??= Object.fromEntries(Object.entries(SIGN).map(([a, v]) => [a, new Path2D(v[0])]));
  const put = (name, px, py, w, h) => { g.save(); g.translate(px, py); g.scale(w / 100, h / 100); g.fillStyle = '#75706c'; g.fill(P[name], 'evenodd'); g.restore(); g.save(); g.beginPath(); g.translate(px, py); g.scale(w / 100, h / 100); g.lineWidth = 300 / (w + h); g.strokeStyle = '#48423f'; g.lineJoin = 'round'; g.stroke(P[name]); g.restore(); };
  const mid = (name, py, f = 1) => { const [, w, h] = SIGN[name]; put(name, x + (col - col * w * f) / 2, py, col * w * f, col * h * f); return col * h * f; };
  const frame = (x0, y0, w, h, rad, t) => { g.lineWidth = t; g.strokeStyle = '#524c48'; g.beginPath(); g.roundRect(x0, y0, w, h, rad); g.stroke(); };
  // the Horus name: falcon on a palace front with the strong bull inside
  y += mid('falcon', y, .98) + 2; { const h = col * 2.05; frame(x + 5, y, col - 10, h, 2, 5); let q = y + 12; q += mid('bull', q, .78) + 8; q += mid('arm', q, .74) + 8; mid('was', q, .55); g.fillStyle = '#5d5753'; for (let i = 0; i < 6; i++) g.fillRect(x + 13 + i * (col - 26) / 5.6, y + h - col * .42, 6, col * .38); y += h + 14; }
  const wide = ['water', 'mouth', 'basket', 'arm', 'hand', 'viper', 'board', 'house', 'eye'], tall = ['reed', 'ankh', 'was', 'djed', 'feather', 'crook', 'twist', 'jackal', 'sedge', 'leg'], big = ['falcon', 'owl', 'vulture', 'chick', 'cobra', 'bull', 'bee', 'scarab', 'king'], small = ['loaf', 'stool', 'sun'], of = a => a[Math.floor(r() * a.length)];
  let cart = 2;
  while (y < end - col) {
    const t = r(); if (cart-- <= 0 && y < end - col * 2.8) { // a royal name in its ring
      cart = 5 + Math.floor(r() * 3); const u = r() < .5; y += mid(u ? 'sedge' : 'sun', y, u ? .62 : .8) + 7; const h = col * 2.05; frame(x + 9, y, col - 18, h, col * .36, 6); g.fillStyle = '#524c48'; g.fillRect(x + 8, y + h + 2, col - 16, 7); let q = y + col * .16; q += mid('sun', q, .78) + 7;
      if (seed % 3 === 1) { q += mid('board', q, .7) + 8; mid('scarab', q, .82); } else { put('jackal', x + col * .16, q, col * .32, col * .82); put('king', x + col * .46, q, col * .38, col * .82); q += col * .9; mid('water', q, .62); } y += h + 18; continue;
    }
    if (t < .3) y += mid(of(wide), y, .94) + 9;
    else if (t < .6) { const a = of(tall), b = of(tall), d = r() < .4 ? of(tall) : 0, h = col * (.72 + r() * .2), L = [a, b, d].filter(Boolean), w = L.length > 2 ? .29 : .36; L.forEach((q, i) => put(q, x + col * (.5 + (i - (L.length - 1) / 2) * (w + .02)) - col * w / 2, y, col * w, h)); y += h + 9; }
    else if (t < .84) { const a = of(big), h = SIGN[a][2] * col * .84; if (SIGN[a][1] > .95) y += mid(a, y, .9) + 9; else { const w = col * .62; put(a, x + 3, y, w, h); put(of(small), x + col * .68, y + 3, col * .28, col * .26); put(of(small), x + col * .68, y + h * .56, col * .28, col * .26); y += h + 9; } }
    else { for (let i = 0; i < 3; i++) put(of(small), x + col * (.05 + i * .32), y, col * .26, col * .26); y += col * .26 + 9; }
  }
}
function glyphs(k) { // two faces side by side; opposite faces share one
  const W = 1024, H = 4096, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = '#e2dedb'; g.fillRect(0, 0, W, H);
  for (let f = 0; f < 2; f++) { const X = f * 512; for (let i = 0; i < 3; i++) column(k, g, X + 44 + i * 148, 34, H - 330 - (i === 1 ? 0 : 60), 128, 1 + f * 7 + i * (i === 1 ? 1 : 3)); g.strokeStyle = '#6a6460'; g.lineWidth = 5; for (const x of [32, 182, 330, 480]) { g.beginPath(); g.moveTo(X + x, 16); g.lineTo(X + x, H - 250); g.stroke(); } g.beginPath(); g.moveTo(X + 30, 16); g.lineTo(X + 482, 16); g.stroke(); }
  // thirty-five centuries of weather: patches worn smooth, worse near the foot, and small chips
  const h = k.hash; for (let i = 0; i < 260; i++) { const y = H * (1 - h(i, 11) ** 1.7), x = h(i, 12) * W, r = 14 + h(i, 13) ** 3 * 90, q = g.createRadialGradient(x, y, 0, x, y, r), v = 200 + h(i, 14) * 34 | 0; q.addColorStop(0, `rgba(${v},${v - 4},${v - 7},${.55 + h(i, 15) * .4})`); q.addColorStop(1, `rgba(${v},${v - 4},${v - 7},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 700; i++) { const y = H * (1 - h(i, 21) ** 1.4), x = h(i, 22) * W, r = 1.5 + h(i, 23) ** 4 * 9; g.fillStyle = `rgba(110,100,95,${.3 + h(i, 24) * .4})`; g.beginPath(); g.ellipse(x, y, r, r * (.6 + h(i, 25)), h(i, 26) * 3, 0, 7); g.fill(); }
  return cv;
}

// ---------------------------------------------------------------- materials
const LIB = `varying vec3 gP, gN; varying float gK; uniform float uNight;
float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
function material(k, name, o, { lib = '', colour = '', rough = '', light = '', bump = false }) {
  const m = new k.THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  m.onBeforeCompile = q => {
    q.uniforms.uNight = k.U.uNight;
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK; varying vec3 gP, gN; varying float gK;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = position; gN = normal; gK = aK;');
    let f = q.fragmentShader.replace('#include <common>', '#include <common>\n' + LIB + lib).replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 N = normalize(gN); float px = length(fwidth(gP));\n${colour}\n}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + rough).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .01) { vec3 N = normalize(gN); ${light} }`);
    if (bump) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    { vec3 N = normalize(gN), ax = dFdx(gP), ay = dFdy(gP); float h0 = relief(gP, N), hx = relief(gP + ax, N) - h0, hy = relief(gP + ay, N) - h0; vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), R1 = cross(sy, normal), R2 = cross(normal, sx); float det = dot(sx, R1); normal = normalize(abs(det) * normal - sign(det) * (hx * R1 + hy * R2)); }`);
    q.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'needle-' + name; m.name = 'needle-' + name; return m;
}
const SPECK = 'float fl = clamp(1. - px * 24., 0., 1.); if (fl > 0.) { float a = gn(gP * 55.), b = smoothstep(.56, .86, gn(gP * 125. + 7.)), w = smoothstep(.56, .88, gn(gP * 105. + 31.)); diffuseColor.rgb *= 1. + ((a - .5) * .3 - b * .34 + w * .2) * fl; }';
// where bomb splinters struck on 4 September 1917: on the road side, thickest at the south-west sphinx
const SCARS = [[-8.8, .92, .11], [-8.3, 1.18, .07], [-10.4, .7, .09], [-11.2, 1.05, .13], [-7.7, .66, .08], [-12.1, .82, .06], [-9.7, 1.24, .05], [-10.9, .58, .05], [-12.6, 1.15, .08], [-1.75, 1.2, .09], [-1.5, 2.3, .07], [1.7, 1.6, .06], [-1.85, 1.75, .05], [8.2, .8, .05]];
let mats, sph = {};
function materials(k) {
  if (mats) return mats; const T = k.THREE, tex = new T.CanvasTexture(glyphs(k)); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 16; tex.wrapS = T.RepeatWrapping;
  const scar = `float scars(vec3 p, vec3 N) { if (N.z > -.8 || p.y > 2.6) return 0.; float d = 0.; ${SCARS.map(([x, y, r]) => `d = max(d, 1. - length(p.xy - vec2(${x.toFixed(2)}, ${y.toFixed(2)})) / ${r.toFixed(3)} * (.8 + .5 * gn(p * 22.)));`).join(' ')} return smoothstep(0., .55, d); }
  float gorge(vec3 p, vec3 N) { bool n = abs(p.x) < 4. && p.y > 2.86 && p.y < 3.26, s = abs(p.x) > 4. && p.y > 1.3 && p.y < 1.47; if (!n && !s) return 0.; float q = abs(N.x) > abs(N.z) ? p.z : p.x, w = n ? .16 : .12; return smoothstep(.06, .2, abs(fract(q / w) - .5)); }
  float relief(vec3 p, vec3 N) { return -scars(p, N) * .035 + gorge(p, N) * .016; }`;
  mats = {
    needle: material(k, 'shaft', { map: tex, bumpMap: tex, bumpScale: 3, roughness: .86 }, { colour: `
      float big = gn(gP * .5) * .6 + gn(gP * 2.1) * .4, run = gn(vec3(gP.x * 4., gP.y * .16, gP.z * 4.)); diffuseColor.rgb *= .8 + big * .4; diffuseColor.rgb *= mix(vec3(.86, .87, .88), vec3(1.08, 1.05, 1.02), run); ${SPECK}
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.7, .7, .7), smoothstep(.55, .85, gn(gP * .9 + 4.)) * .45);`,
      light: 'float up = clamp((gP.y - 5.) / 20., 0., 1.); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .6) * uNight * mix(.82, .26, sqrt(up)) * (1. - .35 * smoothstep(.45, .0, abs(N.x) - .6));' }),
    granite: material(k, 'granite', { roughness: .8 }, { bump: true, lib: scar, colour: `
      float big = gn(gP * .7) * .6 + gn(gP * 2.6) * .4, run = gn(vec3(gP.x * 3.5, gP.y * .3, gP.z * 3.5)); diffuseColor.rgb *= .8 + big * .38; if (abs(N.y) < .6) diffuseColor.rgb *= .84 + run * .28; ${SPECK}
      if (abs(N.y) < .5) { float u = abs(N.x) > abs(N.z) ? gP.z : gP.x, co = gP.y > 3.7 ? floor((gP.y - 3.95) / .72) : gP.y > .78 ? floor((gP.y - .78) / .655) : 0., v = clamp(1. - px * 14., 0., 1.), f = fract(u / 1.45 + mod(co, 2.) * .5), j = min(f, 1. - f) * 1.45, y0 = gP.y > 3.7 ? fract((gP.y - 3.95) / .72) * .72 : fract((gP.y - .78) / .655) * .655; bool body = abs(gP.x) < 4. && ((gP.y > .8 && gP.y < 2.7) || (gP.y > 4. && gP.y < 5.4)); if (body) j = min(j, min(y0, .655 - y0)); diffuseColor.rgb *= 1. - (1. - smoothstep(.004, .016, j)) * .45 * v; diffuseColor.rgb *= 1. + (gh(vec3(floor(u / 1.45 + mod(co, 2.) * .5), co, 3.)) - .5) * .14; }
      diffuseColor.rgb *= 1. - scars(gP, N) * .5; diffuseColor.rgb *= 1. - (1. - gorge(gP, N)) * .22 * step(.001, gorge(gP, N)); diffuseColor.rgb *= mix(.72, 1., smoothstep(.1, .8, gP.y));`,
      light: 'if (abs(gP.x) < 4.) totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .6) * uNight * smoothstep(3.2, 4.2, gP.y) * (.45 + .2 * N.y); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .6) * uNight * .1;' }),
    bronze: material(k, 'bronze', { roughness: .42, metalness: .62 }, { bump: true, lib: `
      float ln(float d, float w) { return 1. - smoothstep(0., w, abs(d)); }
      float relief(vec3 p, vec3 N) { if (gK < .5) return 0.; float x = abs(p.x), h = 0.;
        if (gK > 1.5 && gK < 2.5) { float q = p.y > 2.42 ? length(vec2((p.z + .2) * .8, p.y - 1.75)) * 1.1 : p.y + x * .22; h = smoothstep(.2, .5, abs(fract(q / .085) - .5)) * .012; } // striped linen
        else if (gK > 2.5) { if (N.z < -.2) { vec2 e = vec2((x - .128) / .078, (p.y - 2.222 - (x - .128) * .1) / .034); float r = length(e); h += ln(r - 1., .5) * .007; h -= smoothstep(.42, .3, length(e * vec2(.8, .36))) * .004; h += ln(p.y - 2.222 - .012, .012) * smoothstep(.2, .215, x) * smoothstep(.29, .27, x) * .004; h -= ln(p.y - 1.966 - x * x * .9, .009) * smoothstep(.1, .08, x) * .005; } }
        else { if (p.y < .34 && p.z > .45 && p.z < .95 && x > .6) h -= ln(fract((x - .77) / .1) - .5, .42) * .016 * smoothstep(.95, .75, p.z);
          if (p.z < -.1 && p.z > -1.15 && x > .4 && p.y > .55) { float r = length(vec2(p.z + .62, p.y - .72)); h -= ln(fract(r / .13) - .5, .12) * .008 * smoothstep(.66, .5, r) * smoothstep(.18, .3, r); }
          if (p.z > .1 && p.z < 1.05 && p.y > .55) h -= smoothstep(.3, .0, abs(fract((p.z + p.y * .18) / .2) - .5)) * .010 * smoothstep(.1, .3, p.z) * smoothstep(1.05, .8, p.z) * smoothstep(.55, .8, p.y) * smoothstep(1.3, 1.1, p.y); }
        return h; }`, colour: `
      float v = gn(gP * 1.7) * .6 + gn(gP * 6.) * .4, run = gn(vec3(gP.x * 7., gP.y * .6, gP.z * 7.)); diffuseColor.rgb *= .72 + v * .6; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .2, .155), smoothstep(.52, .8, run * .6 + v * .4) * .55 * (1. - max(N.y, 0.) * .3)); if (gK > 2.5 && N.z < -.1) { vec2 e = vec2((abs(gP.x) - .128) / .078, (gP.y - 2.222 - (abs(gP.x) - .128) * .1) / .034); diffuseColor.rgb *= 1. + smoothstep(1., .8, length(e)) * 1.3 - smoothstep(.95, .75, length(e * vec2(2.1, .92))) * 1.9; diffuseColor.rgb = max(diffuseColor.rgb, vec3(.006)); } diffuseColor.rgb *= 1. + smoothstep(.0, .012, relief(gP, N)) * .22 + min(0., relief(gP, N)) * 22.;`, rough: 'roughnessFactor *= .8 + gn(gP * 4.) * .5; if (gK > 2.5) roughnessFactor = max(roughnessFactor, .56);',
      light: 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .55) * uNight * (.5 - .4 * N.y) * mix(.62, 1., smoothstep(5., 6., gP.y));' }),
  };
  return mats;
}

// ---------------------------------------------------------------- the sphinx, as a distance field: faces -z, lies on y = 0, 5.6 m long
const len = (x, y, z) => Math.sqrt(x * x + y * y + z * z), mn = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, mx = (a, b, k) => -mn(-a, -b, k);
const ell = (x, y, z, a, b, c) => { const p = len(x / a, y / b, z / c), q = len(x / a / a, y / b / b, z / c / c); return q < 1e-6 ? -Math.min(a, b, c) : p * (p - 1) / q; };
const cap = (x, y, z, ax, ay, az, bx, by, bz, r, R = r) => { const ux = bx - ax, uy = by - ay, uz = bz - az, px = x - ax, py = y - ay, pz = z - az, t = Math.max(0, Math.min(1, (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz))); return len(px - ux * t, py - uy * t, pz - uz * t) - r - (R - r) * t; };
const rb = (x, y, z, a, b, c, r) => { const X = Math.abs(x) - a + r, Y = Math.abs(y) - b + r, Z = Math.abs(z) - c + r; return len(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - r; };
function bodyD(x, y, z) {
  x = Math.abs(x);
  let d = ell(x, y - .74, z - .55, .6, .6, 2.0);                                             // barrel
  d = mn(d, rb(x, y - .4, z - .6, .56, .42, 1.95, .2), .12);
  d = mn(d, ell(x, y - .78, z - 1.95, .6, .7, .72), .15);                                     // rump
  d = mn(d, ell(x, y - .92, z + .72, .56, .84, .54), .16);                                    // chest
  d = mn(d, ell(x, y - 1.3, z + .45, .42, .5, .55), .2);                                      // withers, under the headcloth
  d = mn(d, ell(x - .56, y - .7, z + .55, .24, .6, .55), .06);                                // shoulder
  d = mn(d, ell(x - .55, y - .62, z - 1.72, .3, .62, .78), .05);                              // haunch
  d = mn(d, cap(x, y, z, .74, .17, 1.9, .77, .15, .72, .17, .15), .05);                       // hind foot
  d = mn(d, ell(x - .77, y - .15, z - .66, .18, .16, .25), .05);
  d = mn(d, rb(x - .5, y - .22, z + 1.55, .19, .23, 1.15, .15), .06);                         // foreleg
  d = mn(d, ell(x - .5, y - .2, z + 2.42, .225, .2, .36), .06);                             // paw
  if (z < -2.2) for (let i = -1; i < 2; i++) d = mn(d, ell(x - .5 - i * .145, y - .14, z + 2.7 - i * i * .05, .082, .135, .19), .018); // toes
  return Math.max(d, -y);
}
function clothD(x, y, z) {
  x = Math.abs(x);
  const t = Math.min(1, Math.max(0, (2.55 - y) / .85)), w = .37 + .33 * t ** 1.25, e = Math.min(1, x / w);
  let q = rb(x * .42 / w, y - 2.14, z + .6 - .05 * t, .42, .46, .27 - .1 * e * e, .07);                      // the flaring sides of the nemes
  q = mn(q, ell(x, y - 2.44, z + .6, .405, .38, .5), .1);
  if (y < 2) { const L = y - 1.52; q = mn(q, rb(x - .33, L, z + .985 - L * .4, .15, .42, .085, .04), .05); q = mn(q, cap(x, y, z, 0, 1.8, -.3, 0, 1.38, .22, .2, .1), .15); } // lappets, and the tied tail behind
  return q;
}
function faceD(x, y, z) {
  x = Math.abs(x); let f; {
    f = ell(x, y - 2.16, z + .9, .285 - Math.max(0, 2.1 - y) * .2, .42, .33);
    f = mn(f, cap(x, y, z, 0, 1.65, -.86, 0, 1.95, -.88, .2, .19), .05);
    if (z < -.75) {
      f = mn(f, ell(x - .155, y - 2.13, z + 1.07, .1, .09, .085), .06); f = mn(f, ell(x, y - 1.85, z + 1.12, .09, .07, .085), .07);
      f = mx(f, -ell(x - .128, y - 2.23, z + 1.25, .098, .05, .085), .05); f = mn(f, ell(x - .125, y - 2.222, z + 1.122, .075, .042, .062), .008);
      f = mn(f, cap(x, y, z, .045, 2.29, -1.205, .205, 2.3, -1.1, .022, .014), .025);
      f = mn(f, cap(x, y, z, 0, 2.3, -1.2, 0, 2.1, -1.275, .026, .04), .03); f = mn(f, ell(x - .036, y - 2.085, z + 1.235, .032, .026, .045), .015);
      f = mn(f, ell(x, y - 1.99, z + 1.192, .098, .026, .055), .018); f = mn(f, ell(x, y - 1.944, z + 1.186, .08, .025, .054), .018);
    }
    f = Math.min(f, mx(ell(x - .325, y - 2.19, z + .93, .05, .12, .07), -ell(x - .345, y - 2.2, z + .97, .025, .07, .04), .02));
    let u = ell(x, y - 2.6, z + 1.13, .062, .11, .036); u = mn(u, ell(x, y - 2.71, z + 1.175, .036, .034, .062), .03); u = mn(u, cap(x, y, z, 0, 2.52, -1.12, 0, 2.82, -.7, .03, .024), .02); f = Math.min(f, u); // the cobra on the brow
    f = mn(f, rb(x, y - 2.475 + x * x * .5, z + .87, .36, .035, .235 - x * x * .9, .02), .01);                                                                                                                 // the band
  }
  return f;
}
/** Surface nets over a mirror-symmetric field. */
function nets(k, F, [X, Y0, Y1, Z0, Z1], h, kind, hex) {
  const hx = Math.ceil(X / h), nx = hx * 2 + 1, ny = Math.ceil((Y1 - Y0) / h) + 1, nz = Math.ceil((Z1 - Z0) / h) + 1, D = new Float32Array(nx * ny * nz), I = (i, j, l) => i + nx * (j + ny * l);
  // skip empty stretches: a value v means nothing changes sign within v
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i <= hx; i++) { const v = F(i * h, Y0 + j * h, Z0 + l * h); D[I(hx + i, j, l)] = D[I(hx - i, j, l)] = v; const sk = Math.floor(Math.abs(v) * .55 / h) - 1; for (let q = 0; q < sk && i < hx; q++) { i++; D[I(hx + i, j, l)] = D[I(hx - i, j, l)] = v; } }
  const id = new Int32Array(D.length).fill(-1), P = [], ix = [], co = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1], ed = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = I(i, j, l); let m = 0; for (let q = 0; q < 8; q++) if (D[a + co[q]] < 0) m |= 1 << q; if (!m || m === 255) continue; let x = 0, y = 0, z = 0, n = 0; for (const [p, q] of ed) { if ((m >> p & 1) === (m >> q & 1)) continue; const A = D[a + co[p]], t = A / (A - D[a + co[q]]); x += (p & 1) + ((q & 1) - (p & 1)) * t; y += (p >> 1 & 1) + ((q >> 1 & 1) - (p >> 1 & 1)) * t; z += (p >> 2) + ((q >> 2) - (p >> 2)) * t; n++; } id[a] = P.length / 3; P.push((i + x / n - hx) * h, Y0 + (j + y / n) * h, Z0 + (l + z / n) * h); }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c); };
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = I(i, j, l), v = D[a] < 0, y = nx, z = nx * ny; if (v !== D[a + 1] < 0) quad(id[a - y - z], id[a - z], id[a], id[a - y], v); if (v !== D[a + y] < 0) quad(id[a - 1 - z], id[a - 1], id[a], id[a - z], v); if (v !== D[a + z] < 0) quad(id[a - 1 - y], id[a - y], id[a], id[a - 1], v); }
  const n = P.length / 3, N = new Float32Array(n * 3), C = new Float32Array(n * 3), K = new Float32Array(n), sink = h > .12 ? .07 : 0, e = h * .35, base = new k.THREE.Color(hex), all = (x, y, z) => Math.min(bodyD(x, y, z), y > .9 && z < .4 ? clothD(x, y, z) : 9, y > 1.6 && z < -.5 ? faceD(x, y, z) : 9);
  for (let i = 0; i < n; i++) { let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; const g = () => { const a = F(x + e, y, z) - F(x - e, y, z), b = F(x, y + e, z) - F(x, y - e, z), c = F(x, y, z + e) - F(x, y, z - e), l = len(a, b, c) || 1; return [a / l, b / l, c / l]; }; let q = g(); const d = F(x, y, z); if (Math.abs(d) < h) { x -= q[0] * d; y -= q[1] * d; z -= q[2] * d; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; } P[i * 3 + 1] -= sink;
    K[i] = kind; N.set(q, i * 3); let o = 0; for (const [r, w] of [[.05, 1.1], [.14, .8], [.34, .45]]) o += Math.max(0, r - all(x + q[0] * r, y + q[1] * r, z + q[2] * r)) / r * w; const ao = Math.max(.25, 1 - o * .62); C[i * 3] = base.r * ao; C[i * 3 + 1] = base.g * (ao * .94 + .06); C[i * 3 + 2] = base.b * (ao * .92 + .08); }
  const g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new k.THREE.BufferAttribute(N, 3)); g.setAttribute('color', new k.THREE.BufferAttribute(C, 3)); g.setAttribute('aK', new k.THREE.BufferAttribute(K, 1)); g.setIndex(ix); return g;
}
const sphinx = (k, far) => sph[far] ??= [nets(k, bodyD, [1.05, -.06, 1.95, -3.05, 2.8], far ? .15 : .078, 1, BRONZE), nets(k, clothD, [.8, .98, 2.96, -1.44, .42], far ? .1 : .05, 2, BRONZE), nets(k, faceD, [.46, 1.38, 2.92, -1.44, -.5], far ? .07 : .0265, 3, BRONZE)];

// ---------------------------------------------------------------- the plaques, in the words of 1878
const WORDS = [
  ['THIS OBELISK', 'PROSTRATE FOR CENTURIES', 'ON THE SANDS OF ALEXANDRIA', 'WAS PRESENTED TO THE', 'BRITISH NATION A.D. 1819 BY', 'MAHOMMED ALI VICEROY OF EGYPT', 'A WORTHY MEMORIAL OF', 'OUR DISTINGUISHED COUNTRYMEN', 'NELSON AND ABERCROMBY'],
  ['THROUGH THE PATRIOTIC ZEAL OF', 'ERASMUS WILSON F.R.S.', 'THIS OBELISK', 'WAS BROUGHT FROM ALEXANDRIA', 'ENCASED IN AN IRON CYLINDER', 'IT WAS ABANDONED DURING A STORM', 'IN THE BAY OF BISCAY', 'RECOVERED AND ERECTED', 'ON THIS SPOT BY', 'JOHN DIXON C.E. 1878'],
  ['WILLIAM ASKIN   MICHAEL BURNS', 'JAMES GARDINER   WILLIAM DONALD', 'JOSEPH BENTON   WILLIAM PATAN', '', 'PERISHED IN A BOLD ATTEMPT', 'TO SUCCOUR THE CREW OF THE', 'OBELISK SHIP “CLEOPATRA”', 'DURING THE STORM', 'OCTOBER 14TH 1877'],
  ['THIS OBELISK', 'QUARRIED AT SYENE', 'WAS ERECTED AT ON (HELIOPOLIS)', 'BY THE PHARAOH THOTHMES III', 'ABOUT 1500 B.C.', 'LATERAL INSCRIPTIONS WERE ADDED', 'NEARLY TWO CENTURIES LATER', 'BY RAMESES THE GREAT'],
];
function plaques(g, W, H) {
  g.fillStyle = '#3b3425'; g.fillRect(0, 1240, W, 296); g.textAlign = 'center'; g.textBaseline = 'middle'; ['THE SCARS ON THIS STONE', 'WERE MADE BY A BOMB', 'DROPPED NEAR THIS SPOT BY', 'GERMAN AEROPLANES AT NIGHT', '4TH SEPTEMBER 1917'].forEach((q, i) => { g.font = "600 38px Cabin, 'Gill Sans', serif"; g.fillStyle = '#b39d68'; g.fillText(q, 335, 1240 + 48 + i * 50, 620); });
  const w = W / 2, h = 620; WORDS.forEach((L, i) => { const x = (i % 2) * w, y = (i >> 1) * h; g.fillStyle = '#3b3425'; g.fillRect(x, y, w, h); for (let q = 0; q < 60; q++) { g.fillStyle = q % 2 ? 'rgba(90,110,85,.05)' : 'rgba(15,12,8,.07)'; g.beginPath(); g.ellipse(x + (q * 137 % 100) / 100 * w, y + (q * 71 % 97) / 97 * h, 60, 34, q, 0, 7); g.fill(); }
    g.strokeStyle = '#7c6b45'; g.lineWidth = 6; g.strokeRect(x + 22, y + 22, w - 44, h - 44); g.lineWidth = 2; g.strokeRect(x + 34, y + 34, w - 68, h - 68); g.textAlign = 'center'; g.textBaseline = 'middle'; const st = (h - 120) / L.length, fs = Math.min(54, st * .74); L.forEach((t, j) => { g.font = `600 ${fs}px Cabin, 'Gill Sans', serif`; const Y = y + 60 + (j + .5) * st, m = Math.min(w - 110, g.measureText(t).width); g.fillStyle = '#17130c'; g.fillText(t, x + w / 2 + 2, Y + 3, m); g.fillStyle = '#b39d68'; g.fillText(t, x + w / 2, Y, m); }); });
}

export function build(k, detail) {
  const far = !!detail, { THREE: T, box, cyl, plate, put, merge, hash, paint } = k, M = materials(k), G = [], B = [], tone = (h, f) => new T.Color(h).multiplyScalar(f).getHex();
  /** Mitred moulding round a rectangle: half sizes a (x) and b (z); profile of [outset, y]; closed on top. */
  const sq = (pr, a, b, hex, x = 0) => { const p = [], q = (A, B, C, D) => p.push(...A, ...B, ...C, ...A, ...C, ...D), R = ([o, y]) => [[-a - o, y, b + o], [a + o, y, b + o], [a + o, y, -b - o], [-a - o, y, -b - o]]; for (let i = 0; i < pr.length - 1; i++) { const u = R(pr[i]), v = R(pr[i + 1]); for (let j = 0; j < 4; j++) q(u[j], u[(j + 1) % 4], v[(j + 1) % 4], v[j]); } q(...R(pr[pr.length - 1])); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); return paint(g, hex, x); };
  const roll = (r, x, y, n = far ? 3 : 7) => Array.from({ length: n + 1 }, (_, i) => { const t = -Math.PI / 2 + i / n * Math.PI; return [x + Math.cos(t) * r, y + r + Math.sin(t) * r]; });
  const gorge = (x0, y0, x1, y1, n = far ? 3 : 8) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI / 2; return [x0 + (x1 - x0) * (1 - Math.cos(t)), y0 + (y1 - y0) * Math.sin(t)]; });

  /** a feather: outline in xy with a raised quill down the middle */
  const feather = (o, hex) => { const L = Math.max(...o.map(q => q[0])), p = [], n = o.length, Q = [[0, 0, .045], [L * .86, 0, .04]], v = i => [...o[i], 0]; for (let i = 0; i < n; i++) { const a = v(i), b = v((i + 1) % n), top = Math.min(a[0], b[0]) > L * .7 ? Q[1] : Q[0]; p.push(...a, ...b, ...top); if (a[0] < L * .7 !== b[0] < L * .7) { if (a[0] < b[0]) p.push(...b, ...Q[1], ...Q[0]); else p.push(...a, ...Q[0], ...Q[1]); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); return paint(g, hex); };

  // ---- pedestal: two steps, battered die, Egyptian cornice, upper block
  G.push(sq([[2.68, -.1], [2.68, .4], [2.64, .44]], 0, 0, tone(GREY, .86)), sq([[2.44, .44], [2.44, .74], [2.4, .78]], 0, 0, tone(GREY, .95)));
  G.push(sq([[2.2, .78], [2.06, 2.72], ...roll(.055, 2.06, 2.72), ...gorge(2.05, 2.84, 2.36, 3.26), [2.38, 3.27], [2.38, 3.48], [2.36, 3.5]], 0, 0, GREY));
  G.push(sq([[1.98, 3.5], [1.98, 3.68], [1.95, 3.7]], 0, 0, tone(GREY, .96)), sq([[1.8, 3.7], [1.8, 3.92], [1.77, 3.95]], 0, 0, tone(GREY, 1.03)), sq([[1.62, 3.95], [1.56, 5.42], [1.62, 5.46], [1.62, FOOT - .03], [1.59, FOOT]], 0, 0, tone(GREY, 1.02)));
  // sun discs with wings in the cornice, one to a side
  if (!far) for (let i = 0; i < 4; i++) { const w = [put(k.ball(.16, tone(BRONZE, 1.9)), { scale: [1, 1, .5] })]; for (const q of [-1, 1]) { for (let r = 0; r < 3; r++) for (let j = 0; j < 7 - r; j++) w.push(put(box(.14, .21 - r * .03, .02, tone(BRONZE, 1.25 + r * .25 + (j % 2) * .2)), { at: [q * (.22 + j * .145), .03 - j * .004 - r * .06 + .03, -.01 + r * .016], rot: [0, 0, q * .2] })); w.push(k.capsule([q * .1, -.12, .02], [q * .17, .04, .05], .022, tone(BRONZE, 1.3))); } B.push(put(w, { rot: [.62, 0, 0] }).map(g => put(g, { at: [0, 3.06, 2.2] })).map(g => put(g, { rot: [0, i * Math.PI / 2, 0] }))); }
  // bronze plaques, tilted with the die
  const tilt = -Math.atan(.14 / 1.94), text = []; for (let i = 0; i < 4; i++) { const at = [0, 1.76, 2.135], rot = [tilt, 0, 0], side = { rot: [0, [Math.PI, Math.PI / 2, 0, -Math.PI / 2][i], 0] }; B.push(put(put(far ? box(2.5, 1.5, .08, BRONZE) : plate([[-1.25, -.75], [1.25, -.75], [1.25, .75], [-1.25, .75]], .09, tone(BRONZE, 1.05), [], .02), { at, rot }), side)); const cd = k.card(2.34, 1.36, 0, 0, .05), uv = cd.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, (uv.getX(j) + i % 2) / 2, 1 - (1 - (uv.getY(j) + 1 - (i >> 1)) / 2) * 1240 / 1536); text.push(put(put(cd, { at, rot }), side)); if (!far) for (const x of [-1.18, 1.18]) for (const y of [-.68, .68]) B.push(put(put(k.ball(.028, tone(BRONZE, 1.6), x, y, .045), { at, rot }), side)); }

  // ---- the obelisk: four separate faces, with arrises nibbled by time
  const rows = far ? 14 : 84, cols = far ? 2 : 8, nz = (a, b) => { const i = Math.floor(b), f = b - i, u = f * f * (3 - 2 * f); return hash(a, i) * (1 - u) + hash(a, i + 1) * u; };
  const chip = (q, t) => { const y = t * SHAFT; return .012 + Math.max(0, nz(q + 40, y * 2.6) - .58) * .16 + Math.max(0, nz(q + 50, y * .55) - .62) * .2 + (t < .09 ? (.09 - t) * 1.3 * (.7 + nz(q + 60, y * 3) * .6) : 0); };
  const shaft = []; for (let f = 0; f < 4; f++) { const R = [], uv = []; for (let i = 0; i <= rows; i++) { const t = i / rows, w = H0 + (H1 - H0) * t, a = chip(f, t), b = chip((f + 1) % 4, t); for (let j = 0; j <= cols; j++) { const u = j / cols; let x = -w + a + (2 * w - a - b) * u, z = w; const el = Math.max(0, 1 - (x + w) / (a + .1)), er = Math.max(0, 1 - (w - x) / (b + .1)); z -= (j === 0 ? a : j === cols ? b : (el * a + er * b) * .25); R.push(x, FOOT + t * SHAFT, z); uv.push((f % 2) * .5 + (x + w) / (2 * w) * .5, t); } }
    const ix = []; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = i * (cols + 1) + j, d = a + cols + 1; ix.push(a, a + 1, d, a + 1, d + 1, d); } let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(R, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); shaft.push(put(paint(g, PINK), { rot: [0, f * Math.PI / 2, 0] })); }
  // chamfer strips closing the worn corners
  for (let f = 0; f < 4; f++) { const L = [], w0 = i => { const t = i / rows, w = H0 + (H1 - H0) * t, a = chip(f, t); return [w, a, FOOT + t * SHAFT]; }; for (let i = 0; i < rows; i++) { const [w, a, y] = w0(i), [W, A, Y] = w0(i + 1), p = [-w, y, w - a], q = [-w + a, y, w - a], P = [-W, Y, W - A], Q = [-W + A, Y, W - A], c0 = [-w + a * .4, y, w - a * .4]; L.push(...p, ...q, ...Q, ...p, ...Q, ...P); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(L, 3)); g.computeVertexNormals(); g.setAttribute('uv', new T.Float32BufferAttribute(Array.from({ length: L.length / 3 }, () => [.01, .02]).flat(), 2)); shaft.push(put(paint(g, tone(PINK, .92)), { rot: [0, f * Math.PI / 2, 0] })); }
  { const y = FOOT + SHAFT, g = k.spire(H1, y, y + TIP, tone(PINK, 1.08), 4, .03), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, .012, .02); shaft.push(g); }

  // ---- bronze wings gripping the broken foot
  { const y = FOOT; B.push(sq([[1.4, y], [1.4, y + .1], [1.36, y + .14], ...roll(.05, 1.33, y + .14), [1.28, y + .26]], 0, 0, tone(BRONZE, .95)));
    for (let i = 0; i < 4; i++) { const w = []; {
        const n = far ? 4 : 10; for (let l = 0; l < (far ? 1 : 2); l++) for (let j = 0; j < n - l * 2; j++) { const t = j / (n - 1), L = (.62 + 1.02 * t ** .8) * (l ? .58 : 1), a = (.16 + 1.36 * t ** .9), b = .085 + (far ? .08 : 0), pts = [[0, -b * .6], [L * .8, -b], [L * .95, -b * .65], [L, 0], [L * .95, b * .65], [L * .8, b], [0, b * .6]]; w.push(put(put(feather(pts, tone(BRONZE, (l ? 1.6 : 1.1) + (j % 2) * .2)), { rot: [0, 0, a] }), { at: [-1.17, .24 + t * .1, 1.215 + l * .035 + (j % 2) * .012 - t * .012], rot: [-.022, 0, 0] })); }
      }
      const one = w, two = put(k.copy(one), { scale: [-1, 1, 1] }), mid = far ? [] : [put(k.rbox(.36, .62, .06, .17, tone(BRONZE, 1.2)), { at: [0, .56, 1.24] }), put(k.rbox(.26, .52, .06, .12, tone(BRONZE, .6)), { at: [0, .56, 1.252] }), put(k.ball(.07, tone(BRONZE, 1.6)), { at: [0, .7, 1.28], scale: [1, 1, .5] }), put(k.ball(.075, tone(BRONZE, 1.4)), { at: [0, .5, 1.28], scale: [.9, 1.3, .4] }), put(k.ball(.13, tone(BRONZE, 1.7)), { at: [0, 1.02, 1.23], scale: [1, 1, .45] })];
      B.push(put([...one, ...two, ...mid, k.rod([-1.2, .2, 1.2], [-1.15, 1.78, 1.15], .15, tone(BRONZE, 1.05), .05, far ? 5 : 10), k.ball(.075, tone(BRONZE, 1.3), -1.15, 1.8, 1.15)], { at: [0, y, 0], rot: [0, i * Math.PI / 2, 0] })); } }

  // ---- sphinx plinths, and the river wall that ties them in
  for (const q of [-1, 1]) { const x = q * SX; G.push(sq([[.02, -.1], [.02, .34], [-.02, .38]], 3.35, 1.36, tone(GREY, .88), x), sq([[-.1, .38], [-.14, 1.17], ...roll(.03, -.14, 1.17), ...gorge(-.145, 1.23, .02, 1.42), [.03, 1.43], [.03, 1.56], [.01, 1.58]], 3.3, 1.3, GREY, x), sq([[0, 1.58], [0, 1.69], [-.03, 1.72]], 2.98, 1.02, tone(GREY, .8), x));
    B.push(sq([[0, 1.72], [0, 1.8], [-.02, 1.82]], 2.9, .97, tone(BRONZE, .8), x));
    const a = 13.4, b = q > 0 ? 16.5 : 17.5, m = q * (a + b) / 2; G.push(sq([[0, -.1], [0, .22], [-.05, .27], [-.05, .84], [.03, .9], [.03, 1.03], [0, 1.08]], (b - a) / 2, .27, tone(GREY, 1.02), m)); G.forEach((g, i) => i === G.length - 1 && g.translate(0, 0, -.2)); }
  // the plaque that explains the scars, on the south-west plinth
  B.push(box(.95, .42, .05, tone(BRONZE, 1.1), -9.7, .84, -1.19)); { const cd = put(k.card(.9, .38), { at: [-9.7, .84, -1.217], rot: [0, Math.PI, 0] }), uv = cd.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 670 / 2048, uv.getY(j) * 296 / 1536); text.push(cd); }

  const flat = a => merge(a.flat(9).map(g => g.index ? g.toNonIndexed() : g)), [body, cloth, face] = sphinx(k, +far);
  const tail = k.tube([[0, .5, 2.6], [.2, .2, 2.72], [.62, .1, 2.62], [.93, .1, 2.2], [.99, .12, 1.7], [.96, .3, 1.32], [.9, .62, 1.3], [.86, .78, 1.55], [.85, .68, 1.78]], .055, BRONZE, far ? 12 : 40, far ? 5 : 9), tuft = put(k.ball(.085, tone(BRONZE, 1.2)), { at: [.85, .64, 1.82], scale: [.7, 1.5, 1] });
  const hit = (o, d) => { let q = 0; for (let i = 0; i < 40; i++) { const v = bodyD(o[0] + d[0] * q, o[1] + d[1] * q, o[2] + d[2] * q); if (v < .001) break; q += v * .7; } return o.map((v, i) => v + d[i] * q); };
  const breast = put(k.paint(new T.PlaneGeometry(.34, .66, 6, 10), 0xffffff), { at: [0, 1.0, -2], rot: [0, Math.PI, 0] }); { const p = breast.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, hit([p.getX(i), p.getY(i), -1.8], [0, 0, 1])[2] - .012); breast.computeVertexNormals(); }
  // splinter holes in the road side of the south-west sphinx
  const holes = far ? [] : [[.2, .95, .05], [1.55, .85, .07], [1.95, .5, .045], [-.5, .8, .055], [-1.5, .3, .04], [1.2, .55, .035], [.7, .7, .03]].map(([z, y, r]) => { const p = hit([-1.6, y, z], [1, 0, 0]), e = .02, n = new T.Vector3(bodyD(p[0] + e, y, z) - bodyD(p[0] - e, y, z), bodyD(p[0], y + e, z) - bodyD(p[0], y - e, z), bodyD(p[0], y, z + e) - bodyD(p[0], y, z - e)).normalize(), g = merge([k.torus(r, r * .22, tone(BRONZE, 1.5)), put(k.ball(r, 0x070706), { scale: [1, 1, .16] })]); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), n)); return g.translate(...p); });
  // the king's name on the breast, between the lappets
  const chest = k.decal(breast, 128, 264, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#8f7e55'; g.lineWidth = 7; g.beginPath(); g.roundRect(10, 8, w - 20, h - 30, 46); g.stroke(); g.fillStyle = '#8f7e55'; g.fillRect(12, h - 14, w - 24, 8); [['sun', 44, 30, 40, 40], ['board', 28, 84, 72, 30], ['scarab', 30, 126, 68, 84]].forEach(([n, x, y, a, b]) => { g.save(); g.translate(x, y); g.scale(a / 100, b / 100); g.fill(new Path2D(SIGN[n][0]), 'evenodd'); g.restore(); }); }, { clear: 1, key: 'needle-chest', rough: .5 });
  const beast = [{ geo: body, mat: M.bronze }, { geo: cloth, mat: M.bronze }, { geo: face, mat: M.bronze }, { geo: flat([tail, tuft]), mat: M.bronze }, ...(far ? [] : [chest])], scarred = beast.map((q, i) => i === 3 ? { geo: flat([tail, tuft, holes]), mat: M.bronze } : q);
  return {
    joints: {
      base: { at: [0, 0, 0], rot: [0, YAW, 0], extra: [{ geo: flat(shaft), mat: M.needle }, { geo: flat(G), mat: M.granite }, { geo: flat(B), mat: M.bronze }, k.decal(flat(text), 2048, 1536, plaques, { key: 'needle-plaques', rough: .45 })] },
      east: { at: [SX, 1.82, 0], rot: [0, Math.PI / 2, 0], parent: 'base', extra: beast }, west: { at: [-SX, 1.82, 0], rot: [0, -Math.PI / 2, 0], parent: 'base', extra: scarred },
    },
  };
}
