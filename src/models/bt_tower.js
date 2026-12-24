// BT Tower, Fitzrovia: concrete core, glass drum, open aerial galleries, the restaurant ring, the wrap-round screen and the mast.
// The screen is one sheet of words and sprites drawn once; a shader moves it, so nothing is uploaded while riding.
export const meta = {
  id: 'bt_tower', name: 'BT Tower',
  about: 'Opened in 1965 as the Post Office Tower; its restaurant near the top slowly turned while people ate.',
  kind: 'landmark',
  at: [51.5215, -0.1389],
  replaces: [27534, 27967, 27968, 27969, 27970, 27971, 27972, 27973],
  demo: {},
};

const TAU = Math.PI * 2, CX = 6.64, CZ = 6.4;          // tower axis, relative to meta.at
const FL = 3.9, G0 = FL * 6, G1 = FL * 26;             // glass drum: 20 floors, lined up with the floor lines of the curtain material
const R = 9.45, RL = 10.2, L0 = 159.3, L1 = 166.5;     // drum radius; screen radius, bottom, top
const PODIUM = [[-17.3, -1.2], [1.2, -14.1], [4.9, -8.9], [7.5, -10.8], [22.9, 11], [1.6, 25.9]];
const BRIDGE = [[-11.5, 7], [10.9, -6], [11.8, -2.4], [12.7, -.5], [16.6, 4.3], [19.9, 6.7], [-.2, 23.3]];

// ---------- the screen
const SW = 2048, SH = 1250, uT = { value: 0 }; let ledMat, washMat;
const WORDS = ['HELLO LONDON \u2665 ', 'NICE BIKE! \u2022 RING RING \u2022 ', 'MIND THE PIGEONS \u2022 ', 'KETTLE ON? \u2022 TEA TIME \u2022 '];
function sheet(k) {
  const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; const c = cv.getContext('2d'); c.lineCap = c.lineJoin = 'round';
  WORDS.forEach((s, i) => { c.save(); c.translate(0, i * 200); c.font = `bold 214px ${k.FONT}`; c.textBaseline = 'alphabetic'; const w = c.measureText(s).width; c.scale(SW / w, 1); c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = 7; c.fillText(s, 0, 174); c.strokeText(s, 0, 174); c.restore(); });
  // skyline, joining up with itself
  c.save(); c.translate(0, 800); c.beginPath(); c.rect(0, 0, SW, 200); c.clip(); const h = 200; c.fillStyle = c.strokeStyle = '#fff';
  const b = (x, W, H) => c.fillRect(x, h - H, W, H), poly = (...p) => { c.beginPath(); p.forEach(q => c.lineTo(q[0], h - q[1])); c.closePath(); c.fill(); }, arc = (x, y, r, a = 0, e = TAU, fill = true) => { c.beginPath(); c.arc(x, h - y, r, a, e); fill ? c.fill() : c.stroke(); };
  for (let i = 0; i < 64; i++) { const H = 26 + k.hash(i, 3) * 34; b(i * 32, 33, H); if (k.hash(i, 5) > .5) b(i * 32 + 8, 8, H + 10); }
  b(110, 34, 130); b(105, 44, 112); poly([106, 130], [127, 188], [148, 130]); c.clearRect(117, h - 126, 20, 20); arc(127, 116, 7);
  c.lineWidth = 6; arc(330, 96, 80, 0, TAU, false); c.lineWidth = 2; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, X = Math.cos(a), Y = Math.sin(a); c.beginPath(); c.moveTo(330, h - 96); c.lineTo(330 + X * 80, h - 96 - Y * 80); c.stroke(); arc(330 + X * 86, 96 + Y * 86, 5); } c.lineWidth = 7; c.beginPath(); c.moveTo(294, h); c.lineTo(330, h - 96); c.lineTo(366, h); c.stroke();
  b(480, 170, 74); arc(565, 106, 42, Math.PI, TAU); b(523, 84, 108); b(560, 10, 170); arc(565, 172, 6); for (const x of [474, 634]) { b(x, 22, 104); poly([x - 2, 104], [x + 11, 130], [x + 24, 104]); }
  for (const o of [820, 1840]) { b(o + 14, 12, 150); b(o + 4, 32, 88); b(o + 8, 24, 112); b(o + 2, 36, 126); b(o + 2, 36, 140); b(o + 18, 4, 184); } // this tower, of course
  poly([960, 0], [996, 194], [1004, 182], [1010, 196], [1052, 0]); c.beginPath(); c.moveTo(1120, h); c.bezierCurveTo(1096, h - 90, 1126, h - 150, 1154, h - 166); c.bezierCurveTo(1182, h - 150, 1212, h - 90, 1188, h); c.fill();
  for (const x of [1390, 1560]) { b(x, 40, 118); for (const q of [0, 28]) poly([x + q - 2, 118], [x + q + 6, 140], [x + q + 14, 118]); poly([x + 5, 118], [x + 20, 162], [x + 35, 118]); } b(1290, 410, 26); b(1420, 150, 92); c.clearRect(1430, h - 84, 130, 58); c.lineWidth = 6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(1495 + s * 100, h - 112); c.quadraticCurveTo(1495 + s * 130, h - 46, 1495 + s * 200, h - 32); c.stroke(); }
  c.restore();
  // sprites, 240 px tall row at y = 1005: bus, rider, umbrella, heart
  c.save(); c.translate(0, 1005);
  c.fillStyle = '#e0131f'; c.beginPath(); c.roundRect(10, 14, 420, 196, [26, 30, 12, 12]); c.fill(); c.fillStyle = '#ffe9b0'; for (let i = 0; i < 6; i++) { c.beginPath(); c.roundRect(28 + i * 64, 36, 54, 46, 8); c.fill(); if (i < 5) { c.beginPath(); c.roundRect(28 + i * 64, 114, 54, 50, 8); c.fill(); } } c.beginPath(); c.roundRect(352, 114, 66, 62, 8); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(10, 94, 420, 8);
  for (const x of [96, 344]) { c.fillStyle = '#10131c'; c.beginPath(); c.arc(x, 206, 30, 0, TAU); c.fill(); c.fillStyle = '#cfd6e0'; c.beginPath(); c.arc(x, 206, 13, 0, TAU); c.fill(); }
  const ln = (col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); p.forEach(q => c.lineTo(...q)); c.stroke(); }; for (const x of [530, 712]) { c.strokeStyle = '#ffffff'; c.lineWidth = 11; c.beginPath(); c.arc(x, 180, 48, 0, TAU); c.stroke(); }
  ln('#ff2b3a', 14, [612, 184], [530, 180], [588, 118], [612, 184], [692, 112], [588, 118]); ln('#ff2b3a', 12, [712, 180], [686, 92], [712, 84]); ln('#ffffff', 12, [566, 100], [606, 100]); ln('#3fd0ff', 24, [590, 92], [630, 130], [616, 184]); ln('#ffd21f', 36, [592, 84], [632, 38]); ln('#ffd21f', 16, [634, 46], [662, 82], [704, 84]); c.fillStyle = '#ffd9b8'; c.beginPath(); c.arc(652, 18, 17, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(650, 14, 20, Math.PI, 0); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(920, 118, 100, Math.PI, 0); for (let i = 0; i < 4; i++) c.arc(995 - i * 50, 118, 25, 0, Math.PI, true); c.fill(); ln('#ffffff', 10, [920, 112], [920, 200]); c.beginPath(); c.arc(904, 200, 16, 0, Math.PI); c.stroke();
  c.restore(); return cv;
}
const GL = `varying vec2 kL; uniform sampler2D tS; uniform float uT;
vec4 word(float row, vec2 q) { float y = clamp((1. - q.y) * 1.1 - .05, .012, .988); return texture2D(tS, vec2(q.x, 1. - (row * 200. + y * 200.) / ${SH}.)); }
vec4 sprite(float x0, float w, vec2 p, vec2 at, float s) { vec2 g = (p - at) / s; vec2 uv = vec2((x0 + g.x) / ${SW}., 1. - (1005. + 240. - g.y) / ${SH}.); vec2 dx = dFdx(p) / s, dy = dFdy(p) / s; vec4 c = textureGrad(tS, uv, dx / vec2(${SW}., ${SH}.), dy / vec2(${SW}., ${SH}.)); return c * step(0., g.x) * step(g.x, w) * step(2., g.y) * step(g.y, 238.); }
vec3 hue(float h) { return clamp(abs(fract(h + vec3(0., .667, .333)) * 6. - 3.) - 1., 0., 1.); }
float rnd(float n) { return fract(sin(n * 91.345) * 47453.5); }
vec3 show(float n, float t, vec2 q) { float a = q.x * 6.28318;
  if (n < .5) { float w = sin(a * 3. + t * .7) + sin(a * 2. - t * .5 + q.y * 3.) ; vec3 g = mix(vec3(.02, .05, .55), vec3(.75, .02, .5), .5 + .25 * w); vec4 s = word(0., vec2(q.x + t * .018, q.y)); return mix(g * .8, vec3(1.), s.a); }
  if (n < 1.5) { float d = q.x * 16. + q.y * 1.1 - t * .55, f = fract(d); return hue(floor(d) / 8.) * (.35 + .65 * smoothstep(0., .1, f) * smoothstep(1., .8, f)); }
  if (n < 2.5) { vec3 g = mix(vec3(1., .42, .08), vec3(.28, .04, .5), smoothstep(.05, 1., q.y)); vec4 s = word(4., vec2(q.x + t * .004, q.y)); vec3 c = mix(g, vec3(.02, .02, .12), s.a); c = mix(c, vec3(.015, .015, .05), step(q.y, .07));
    vec2 p = vec2(0., q.y * 229.); for (int i = 0; i < 3; i++) { float o = float(i); p.x = fract(q.x - t * .02 + o * .33333) * 2048.; vec4 b = sprite(0., 440., p, vec2(60., 6.), .6); c = c * (1. - b.a) + b.rgb; b = sprite(476., 290., p, vec2(420., 6.), .56); c = c * (1. - b.a) + b.rgb; } return c; }
  if (n < 3.5) { vec4 s = word(1., vec2(q.x + t * .02, q.y)); float r = fract(q.x * 20. + abs(q.y - .5) * .9 - t * .5); vec3 g = mix(vec3(.0, .30, .22), vec3(.0, .52, .36), smoothstep(.45, .5, r) * smoothstep(1., .95, r)); return mix(g, vec3(1., .96, .55), s.a); }
  if (n < 4.5) { float i = floor(q.x * 72.), f = fract(q.x * 72.), H = .18 + .74 * abs(sin(t * (1. + rnd(i) * 1.6) + rnd(i + 9.) * 6.) * sin(i * .35 + t * .8)); float on = step(q.y, H) * step(.14, f) * step(.22, fract(q.y * 12.)); return mix(vec3(.01, .015, .05), mix(vec3(0., .9, .75), vec3(1., .05, .55), q.y), on); }
  if (n < 5.5) { vec4 s = word(2., vec2(q.x + t * .018, q.y)); return mix(vec3(1., .72, .02), vec3(.03, .03, .05), s.a); }
  if (n < 6.5) { float i = floor(q.x * 260.), y = fract(q.y * .8 + t * (.5 + rnd(i) * .6) + rnd(i + 3.)); vec3 c = vec3(.01, .06, .22) + vec3(.25, .6, 1.) * step(.55, rnd(i + 7.)) * smoothstep(.3, .0, y) * .7; vec2 p = vec2(0., q.y * 229.); float X = q.x * 12. - t * .06, I = mod(floor(X), 12.); p.x = fract(X) * 170.67; vec4 b = sprite(810., 220., p, vec2(18., 18. + 14. * sin(t * 1.3 + I)), .62); return mix(c, hue(I / 6. + .02) * .95 + .05, b.a); }
  vec4 s = word(3., vec2(q.x + t * .02, q.y)); vec3 g = mix(vec3(.75, .01, .04), vec3(.95, .12, .02), .5 + .5 * sin(a * 4. + t + q.y * 4.)); return mix(g, vec3(1., .97, .9), s.a); }
vec3 screen(vec2 q) { float T = uT / 9., n = mod(floor(T), 8.), f = fract(T) * 9.; vec3 c = show(n, uT, q); float w = smoothstep(8.2, 9., f); if (w > 0.) { vec3 d = show(mod(n + 1., 8.), uT, q); c = mix(c, d, step(fract(q.x * 24. + q.y * .4), w)); }
  vec2 g = q * vec2(640., 72.), fw = fwidth(g), e = abs(fract(g) - .5); float v = clamp(1.2 - max(fw.x, fw.y) * 2.5, 0., 1.); c *= mix(1., smoothstep(.5, .28, max(e.x, e.y)) * 1.45, v); vec2 m = q * vec2(48., 6.), mf = fwidth(m), me = min(fract(m), 1. - fract(m)); c *= 1. - .3 * clamp(1. - mf.x * 6., 0., 1.) * (1. - smoothstep(.0, .02, min(me.x, me.y))); return c; }`;
function led(k) {
  if (ledMat) return ledMat; const T = k.THREE, t = new T.CanvasTexture(sheet(k)); t.colorSpace = T.SRGBColorSpace; t.premultiplyAlpha = true; t.wrapS = T.RepeatWrapping; t.anisotropy = 8;
  const m = ledMat = new T.MeshStandardMaterial({ color: 0x08090b, roughness: .45 });
  m.onBeforeCompile = s => { s.uniforms.tS = { value: t }; s.uniforms.uT = uT; s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 kL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nkL = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;\n' + GL).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = screen(kL) * mix(.9, .56, uNight);'); };
  m.customProgramCacheKey = () => 'bt_led'; m.userData.noShadow = true; return m;
}
/** Concrete in the galleries, washed with slow colour after dark. */
function wash(k) {
  if (washMat) return washMat; const T = k.THREE, m = washMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .88 });
  m.onBeforeCompile = s => { s.uniforms.uT = uT; s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 kP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nkP = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 kP; uniform float uNight, uT;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    { float f = clamp(fract((kP.y - ${G1.toFixed(1)}) / ${GAL.toFixed(3)}), 0., 1.), w = .5 + .5 * sin(uT * .15 + kP.y * .05); totalEmissiveRadiance += diffuseColor.rgb * mix(vec3(.12, .3, 1.9), vec3(1.5, .08, 1.3), w) * (.22 + 1.5 * pow(1. - f, 2.2)) * uNight; }`); };
  m.customProgramCacheKey = () => 'bt_wash'; return m;
}

/** The shared brick, but its joints melt away sooner with distance, so a wall seen across the street does not shimmer. */
let brickMat;
function calmBrick(k) {
  if (brickMat) return brickMat; const b = k.materials().brick, m = brickMat = b.clone(); m.name = 'bt_brick'; m.customProgramCacheKey = () => 'bt_brick' + b.customProgramCacheKey();
  m.onBeforeCompile = s => { b.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('clamp(1. - fwidth(q.y) / .075 * 1.4, 0., 1.)', 'clamp(1.35 - max(fwidth(q.y) * 3.6, fwidth(q.x) * 1.5) / .075, 0., 1.)'); }; return m;
}

const H0 = 144.3, GN = 7, GAL = (H0 - G1) / GN; // the head starts here; galleries between it and the drum

export function build(k, detail) {
  const { THREE, box, cyl, lathe, rod, put, around, prism, card, hash, paint, ball } = k, far = detail > 0, N = far ? 24 : 48;
  const P = { plain: [], brick: [], matte: [], metal: [], curtain: [], glass: [], window: [], glow: [], signal: [] }, W = [], extra = [];
  /** crisp ring: profile [[r,y],...] turned about the axis, each stretch with its own flat normal. Going up faces outward, going inward faces up. */
  const ring = (pts, hex, seg = N) => pts.slice(1).map((p, i) => lathe([pts[i], p], hex, seg));
  const hoop = (r0, r1, y0, y1, hex, seg = N) => ring([[r0, y0], [r1, y0], [r1, y1], [r0, y1]], hex, seg);
  /** ring of flat panes, each tilted a hair and tinted a little differently, as real glazing is */
  const col = new THREE.Color(), panes = (r, y0, y1, n, hex, wob = .012, r1 = r, seed = 0, keep = null) => {
    const p = [], nn = [], cc = []; for (let i = 0; i < n; i++) { if (keep && !keep(i)) continue; const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2 + (hash(i, seed + y0) - .5) * wob * 2, up = (hash(i + 77, seed + y0) - .5) * wob + (r - r1) / (y1 - y0), q = (ang, R_, y) => [Math.sin(ang) * R_, y, Math.cos(ang) * R_];
      for (const v of [q(a, r, y0), q(b, r, y0), q(b, r1, y1), q(a, r, y0), q(b, r1, y1), q(a, r1, y1)]) p.push(...v); const l = Math.hypot(1, up); col.set(hex).multiplyScalar(.84 + hash(i, seed * 3 + y0 + 5) * .32); if (hash(i + 9, y0 + seed) > .9) col.lerp(new THREE.Color(0xc9cdc6), .35); for (let j = 0; j < 6; j++) { nn.push(Math.sin(m) / l, up / l, Math.cos(m) / l); cc.push(col.r, col.g, col.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); return g; };
  const railing = (r, y, n, h = 1.1) => far ? [] : [...[1, .52].map(f => ring([[r - .03, y + h * f - .03], [r + .03, y + h * f - .03], [r + .03, y + h * f + .03], [r - .03, y + h * f + .03]], 0xaeb4b5, 32)).flat(), ...around(n, r, () => box(.05, h, .05, 0xa4abad, 0, y + h / 2))];
  const CONC = 0xaaa79d, PALE = 0xc3c8c5, DARK = 0x2b3033;

  // ---------- concrete stem
  P.plain.push(...ring([[6.55, 0], [6.55, G0 - 1.6], [7.6, G0 - .5]], CONC), ...ring([[7.6, G0 - .5], [R + .05, G0 - .5], [R + .05, G0]], 0x9c9a92));
  if (!far) { P.plain.push(...around(24, 6.55, () => box(.34, G0 - 7.6, .3, 0xb4b1a7, 0, 6 + (G0 - 7.6) / 2))); P.metal.push(...around(24, 8.5, () => box(.16, .5, 1.8, 0x7d8486, 0, G0 - .75))); }

  // ---------- glass drum: twenty floors, four of them louvred for equipment
  const LOUV = [3, 4, 11, 18];
  for (let f = 0; f < 20; f++) { const y = G0 + f * FL, lv = LOUV.includes(f);
    if (lv) { P.matte.push(...ring([[R - .22, y], [R - .22, y + FL]], far ? 0x7c8684 : 0x4a5254)); if (!far) for (let j = 0; j < 7; j++) P.matte.push(...ring([[R - .2, y + 1.02 + j * .4], [R - .02, y + 1.02 + j * .4], [R - .2, y + 1.28 + j * .4]], j % 2 ? 0x8d9694 : 0x879090)); }
    else { const busy = hash(f, 41) > .72 ? .75 : .24, lit = i => hash(Math.floor(i * 16 / N) + 3, f + 60) < busy; for (const [s, q] of [['curtain', lit], ['glass', i => !lit(i)]]) P[s].push(panes(R - .16, y + .9, y + FL, N, s === 'glass' ? (far ? 0x5d7b7f : 0x47666b) : far ? 0x75979b : 0x5f8287, .02, R - .16, f, q)); }
    P.matte.push(...(far ? ring([[R, y - .1], [R, y + .95]], PALE) : ring([[R - .16, y - .12], [R + .06, y - .12], [R + .06, y + .02], [R, y + .02], [R, y + .86], [R + .06, y + .86], [R + .06, y + .98], [R - .16, y + .98]], f % 5 === 2 ? 0xb4bbb9 : PALE))); }
  if (!far) P.metal.push(...around(48, R - .02, i => box(i % 4 ? .07 : .12, G1 - G0, i % 4 ? .16 : .26, 0xb3babb, 0, (G0 + G1) / 2), 0));
  P.matte.push(...ring([[R - .1, G1], [R + .12, G1], [R + .12, G1 + .7], [R - .15, G1 + .7]], 0xb7bdbb)); P.plain.push(...ring([[R - .1, G1 + .5], [4, G1 + .5]], 0x7c7c76));

  if (far) P.plain.push(cyl(R - .35, R - .35, G1 - G0, 0x6d7472, 16, 0, (G0 + G1) / 2, 0)); // stops light leaking through the bands

  // ---------- open aerial galleries round the bare core
  const rc = y => 4.95 - (y - G1) / (H0 - G1) * .55; W.push(...ring([[rc(G1), G1], [rc(H0), H0]], 0xafafa9));
  if (!far) W.push(...around(12, 4.72, () => box(.4, H0 - G1, .3, 0xb9b9b3, 0, (G1 + H0) / 2)));
  for (let g = 1; g < GN; g++) { const y = G1 + g * GAL, r = g % 2 ? R - .15 : R - .15;
    W.push(...(far ? ring([[4.6, y - .5], [r, y - .28], [r, y + .12], [4.4, y + .12]], 0xb6b4ab) : ring([[4.6, y - .85], [6.2, y - .4], [r - .1, y - .3], [r, y - .3], [r, y + .12], [r - .14, y + .12], [r - .14, y], [4.4, y]], 0xb8b8b2)));
    if (!far) W.push(...around(16, 6.7, () => put(box(.16, .34, 5, 0xa3a39d), { at: [0, y - .45, 0], rot: [-.045, 0, 0] })));
    P.metal.push(...railing(r - .08, y + .1, 32)); }
  P.metal.push(...railing(R - .1, G1 + .6, 32));
  if (!far) for (let g = 0; g < GN; g++) { const y = G1 + g * GAL + (g ? 0 : .5); // doors, cabinets, small drum aerials, panels, lamps
    P.matte.push(...around(2, rc(y) + .03, () => box(1, 2.1, .12, 0x59646a, 0, y + 1.05), g * .9 + .2));
    for (let j = 0; j < 7; j++) { const a = hash(g, j) * TAU, u = hash(g + 20, j), H = 1 + u * 1.3; P.matte.push(...put([box(.9 + u, H, .8, [0xc6cac6, 0x8f999b, 0xaab0ac][j % 3], 0, H / 2), box(.7 + u, H * .7, .04, 0x6e787a, 0, H * .52, .42)], { at: [Math.sin(a) * 6, y, Math.cos(a) * 6], rot: [0, a, 0] })); }
    for (let j = 0; j < 4; j++) { const a = hash(g + 5, j + 3) * TAU + j * 1.57, r = .38 + hash(g, j + 30) * .42, yy = y + 1.9 + hash(g + 3, j) * 1.2; P.matte.push(...put([cyl(r, r, .5, 0xe3e4df, 18, 0, yy, .1, Math.PI / 2), cyl(r * .94, r * .94, .05, 0xf2f1ea, 18, 0, yy, .37, Math.PI / 2)], { at: [Math.sin(a) * 8.75, 0, Math.cos(a) * 8.75], rot: [0, a, 0] })); P.metal.push(put(rod([0, y, 0], [0, yy + .7, 0], .06, 0x8a9294), { at: [Math.sin(a) * 8.6, 0, Math.cos(a) * 8.6] })); }
    for (let j = 0; j < 3; j++) { const a = hash(g + 8, j) * TAU; P.matte.push(put(box(.3, 1.9, .16, 0xe6e6e0, 0, y + 2, 0), { at: [Math.sin(a) * 9.42, 0, Math.cos(a) * 9.42], rot: [0, a, 0] })); }
    P.glow.push(...around(12, 5.5, () => box(.5, .12, .16, 0x7e9cff, 0, y + .1))); }
  P.signal.push(...[G1 + GAL * 2, G1 + GAL * 5].flatMap(y => around(4, R - .02, () => ball(.17, 0xff1a10, 0, y + 1.35), .4)));

  // ---------- the head: offices, the turning restaurant, the screen
  const H1 = 151.9; P.plain.push(...ring([[4.4, H0 - .7], [6.4, H0 - .25], [R + .1, H0 - .05]], 0x9d9b93));
  for (const y of [H0 - .05, H0 + 3.95]) { P.matte.push(...ring([[R - .16, y], [R + .1, y], [R + .1, y + 1.05], [R - .16, y + 1.05]], PALE)); const lit = i => hash(Math.floor(i * 16 / N), Math.round(y)) < .5; for (const [s, q] of [['curtain', lit], ['glass', i => !lit(i)]]) P[s].push(panes(R - .16, y + 1.05, y + 4, N, 0x4d6a70, .02, R - .16, 3, q)); }
  if (!far) P.metal.push(...around(48, R - .02, () => box(.08, 7.8, .18, 0xb3babb, 0, H0 + 4)));
  P.matte.push(...ring([[R - .16, H1], [R + .1, H1], [RL + .28, H1 + 1.05], [RL + .28, H1 + 1.75], [RL - .1, H1 + 1.75]], 0xd2d5d1));
  P.window.push(panes(RL + .02, H1 + 1.75, H1 + 4.75, N, 0x3d565e, .015, RL + .02, 8)); P.matte.push(...ring([[RL - .1, H1 + 4.75], [RL + .28, H1 + 4.75], [RL + .28, H1 + 5.6], [RL, H1 + 5.9], [RL, L0 - .75], [RL + .24, L0 - .55], [RL + .24, L0 - .06], [RL, L0]], 0xcdd1cd));
  if (!far) { P.metal.push(...around(24, RL + .06, () => box(.1, 3, .2, 0xc4cacb, 0, H1 + 3.25))); P.glow.push(...ring([[RL - .5, H1 + 4.6], [RL - .02, H1 + 4.62]].reverse(), 0xffc27a)); }
  P.window.push(panes(RL + .015, H1 + 5.95, L0 - .8, N, 0x44606a, .015, RL + .015, 2));
  { const g = new THREE.CylinderGeometry(RL, RL, L1 - L0, far ? 32 : 96, 1, true).toNonIndexed(); g.translate(0, (L0 + L1) / 2, 0); extra.push({ geo: put(g, { at: [CX, 0, CZ] }), mat: led(k) }); }
  P.matte.push(...ring([[RL, L1], [RL + .24, L1 + .05], [RL + .24, L1 + .75], [RL - .1, L1 + .75], [RL - .1, L1 + .2], [5.9, L1 + .2]], 0xb9bfbd));
  P.metal.push(...railing(RL - .3, L1 + .3, 40, 1.6));

  // ---------- crown: louvred neck, cap ring, plant drum, mast
  const C0 = L1 + .2, C1 = 170.7; P.matte.push(...ring([[6.5, C0], [6.5, C1]], far ? 0x7d8685 : 0x596163), ...ring([[6.5, C1 - .5], [8.05, C1], [8.05, C1 + .45], [7.85, C1 + .45], [7.85, C1 + 2.55], [8.1, C1 + 2.55], [8.1, C1 + 3.15], [7.7, C1 + 3.15], [7.7, C1 + 2.8], [4, C1 + 2.8]], 0xbfc5c3), ...ring([[5, C1 + 2.8], [5, 176.6], [5.2, 176.6], [5.2, 177], [0, 177.05]], 0xa8afad));
  if (!far) { P.matte.push(...around(36, 6.62, () => box(.16, C1 - C0 - .2, .34, 0x9aa3a2, 0, (C0 + C1) / 2)), ...around(40, 7.9, () => box(.12, 2.1, .16, 0x97a09f, 0, C1 + 1.5)), ...around(28, 5.05, () => box(.12, 2.6, .16, 0x8b9493, 0, C1 + 4.4))); P.metal.push(...railing(7.6, C1 + 2.8, 28, 1.5), ...railing(4.9, 177, 20)); P.glow.push(...around(18, 6.9, () => box(.7, .12, .14, 0x9db4ff, 0, C0 + .12)));
    for (let j = 0; j < 9; j++) { const a = j * .7 + .2; P.metal.push(put(rod([0, 173.4, 0], [0, 176.5 + hash(j, 4) * 2.6, 0], .05, 0x9aa1a3), { at: [Math.sin(a) * 7.4, 0, Math.cos(a) * 7.4] })); }
    P.matte.push(...put([box(1, 1.1, 2.4, 0xb9beb9, 0, .55), box(.36, .5, 4.6, 0xc9ccc6, 0, 1.3, 1.6), box(.1, 1.6, .1, 0x7a8284, 0, .6, 3.8)], { at: [Math.sin(2.3) * 6.3, 173.5, Math.cos(2.3) * 6.3], rot: [0, 2.3, 0] })); } // window-cleaning crane
  { const y0 = 177, y1 = 186.5, w = y => 1.35 - (y - y0) / (y1 - y0) * .75, S = [[1, 1], [1, -1], [-1, -1], [-1, 1]], hx = 0x9ea6a8; for (const [a, b] of S) P.metal.push(rod([a * w(y0), y0, b * w(y0)], [a * w(y1), y1, b * w(y1)], .09, hx, .07, 6)); const n = far ? 3 : 7;
    for (let i = 0; i < n; i++) { const ya = y0 + (y1 - y0) * i / n, yb = y0 + (y1 - y0) * (i + 1) / n; for (let j = 0; j < 4; j++) { const p = S[j], q = S[(j + 1) % 4]; P.metal.push(rod([p[0] * w(ya), ya, p[1] * w(ya)], [q[0] * w(yb), yb, q[1] * w(yb)], .045, hx, .045, 4), rod([p[0] * w(yb), yb, p[1] * w(yb)], [q[0] * w(yb), yb, q[1] * w(yb)], .045, hx, .045, 4)); if (!far) P.metal.push(rod([q[0] * w(ya), ya, q[1] * w(ya)], [p[0] * w(yb), yb, p[1] * w(yb)], .045, hx, .045, 4)); } }
    P.metal.push(cyl(1, 1, .12, 0x8d9597, 16, 0, y1), rod([0, y1, 0], [0, 191, 0], .09, 0xb9bfc0, .035)); P.matte.push(ball(.85, 0xeeeee8, 0, y1 + .95), cyl(1.6, 1.6, .16, 0xa1a9aa, 20, 0, 180.4)); P.signal.push(ball(.22, 0xff1a10, 0, 191), ...S.map(([a, b]) => ball(.15, 0xff1a10, a * 1.15, 180.65, b * 1.15))); }
  for (const s in P) put(P[s].flat(3), { at: [CX, 0, CZ] }); put(W.flat(3), { at: [CX, 0, CZ] }); extra.push({ geo: k.merge(W.flat(3)), mat: wash(k) });

  // ---------- low buildings at the foot, true map orientation
  const mid = r => [r.reduce((t, p) => t + p[0], 0) / r.length, r.reduce((t, p) => t + p[1], 0) / r.length];
  const wall = (r, i, f) => { const a = r[i], b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = mid(r); let nx = -dz / L, nz = dx / L; if ((m[0] - c[0]) * nx + (m[1] - c[1]) * nz < 0) { nx = -nx; nz = -nz; } return put([f(L)].flat(4), { at: [m[0], 0, m[1]], rot: [0, Math.atan2(nx, nz), 0] }); };
  const BR = 0x6d5347, FR = 0xaeaba0; P.brick.push(prism(PODIUM, 0, 5.4, BR)); P.plain.push(prism(PODIUM, 5.4, 6, 0x8f8d86));
  for (let i = 0; i < 6; i++) P.plain.push(wall(PODIUM, i, L => [box(L + .3, .7, .34, FR, 0, 6.15, .02), ...(far ? [] : [box(L + .2, .5, .2, 0x8a877e, 0, .25, .06)])]));
  if (!far) for (const i of [3, 4]) { // the two sides you can ride past: Cleveland Mews and the yard
    const n = 5, B = L => L / n; P.plain.push(wall(PODIUM, i, L => Array.from({ length: n + 1 }, (_, j) => box(.5, 5.8, .4, j % 2 ? FR : 0xb5b2a7, -L / 2 + .25 + (L - .5) * j / n, 2.9, .06))));
    const kinds = i === 3 ? 'WLSDW' : 'LWSLW', at = (L, j) => -L / 2 + .25 + (L - .5) * (j + .5) / n; [...kinds].forEach((q, j) => { const add = (s, f) => P[s].push(wall(PODIUM, i, L => put([f(B(L) - .9)].flat(3), { at: [at(L, j), 0, 0] })));
      if (q === 'W') { add('window', w => [paint(card(w, 1.6), 0x34474c, 0, 4.18, .04)]); add('matte', w => [box(w + .16, .1, .2, PALE, 0, 3.34, .08), box(w + .16, .1, .16, 0x59646a, 0, 5.02, .06), ...[-.5, -.25, 0, .25, .5].map(t => box(.08, 1.6, .12, 0x59646a, t * w, 4.18, .06))]); }
      if (q === 'L') { add('matte', w => [paint(card(w, 3.4), 0x2e3538, 0, 2.7, .03), ...Array.from({ length: 15 }, (_, y) => put(box(w, .16, .05, y % 2 ? 0x7f898a : 0x778182), { at: [0, 1.15 + y * .22, .08], rot: [.7, 0, 0] })), box(.1, 3.5, .16, 0x59646a, -w / 2, 2.7, .08), box(.1, 3.5, .16, 0x59646a, w / 2, 2.7, .08), box(w + .1, .1, .18, 0x59646a, 0, 4.45, .08), box(w + .1, .1, .18, 0x59646a, 0, .98, .08)]); }
      if (q === 'S') { add('metal', w => Array.from({ length: 19 }, (_, y) => put(box(w, .2, .05, y % 2 ? 0x8d9596 : 0x858e90), { at: [0, .1 + y * .2, .05], rot: [-.16, 0, 0] }))); add('matte', w => [box(w + .2, .5, .36, 0x434b4f, 0, 4.05, .14), ...[-1, 1].flatMap(s => [box(.14, 4, .2, 0x434b4f, s * (w / 2 + .04), 2, .08), ...[0, 1, 2].map(t => box(.2, .34, .1, t % 2 ? DARK : 0xe0b21c, s * (w / 2 + .06), .2 + t * .34, .2))])]); add('glow', w => box(.5, .14, .16, 0xffe2b0, 0, 4.42, .3)); }
      if (q === 'D') { add('window', w => [paint(card(w, 3), 0x3a4d50, 0, 1.55, .04)]); add('metal', w => [...[-.5, -.17, .17, .5].map(t => box(.09, 3, .14, 0xc0c6c7, t * w, 1.55, .06)), box(w, .1, .14, 0xc0c6c7, 0, 2.45, .06), box(w + .7, .16, 1.15, 0xc8cdcd, 0, 3.2, .55), ...[-.05, .05].map(t => box(.04, .9, .06, 0xe6e8e8, t * 2, 1.2, .16))]); add('glow', w => [-.3, 0, .3].map(t => box(.3, .04, .3, 0xffe2b0, t * w, 3.1, .55))); }
    }); }
  if (!far) { // lettering
    const sg = (i, j, w, h, y, z, v) => { const g = wall(PODIUM, i, L => card(w, h, -L / 2 + .25 + (L - .5) * (j + .5) / 5, y, z))[0], u = g.attributes.uv; for (let q = 0; q < u.count; q++) u.setY(q, (u.getY(q) + v) / 2); return g; };
    extra.push(k.decal(k.merge([sg(3, 3, 3.6, .42, 3.56, .3, 1), sg(3, 2, 3, .36, 4.06, .335, 0), sg(4, 2, 3, .36, 4.06, .335, 0)]), 768, 184, (c, w, h) => { [['TOWER ENTRANCE', '#1d2b3a', '#ffffff'], ['LOADING BAY  \u2022  KEEP CLEAR', '#e0b21c', '#15181a']].forEach(([s, bg, fg], i) => { c.fillStyle = bg; c.fillRect(0, i * h / 2, w, h / 2); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold 54px ${k.FONT}`; c.fillText(s, w / 2, (i + .54) * h / 2, w * .92); }); }, { key: 'bt-signs', glow: 1 })); }
  // raised storey on legs
  P.plain.push(prism(BRIDGE, 13.8, 14.6, FR), prism(BRIDGE, 17.4, 18.3, FR)); P.matte.push(prism(BRIDGE.map(p => { const c = mid(BRIDGE), d = Math.hypot(p[0] - c[0], p[1] - c[1]); return [c[0] + (p[0] - c[0]) * (1 - .3 / d), c[1] + (p[1] - c[1]) * (1 - .3 / d)]; }), 14.6, 17.4, 0x555e60));
  for (let i = 0; i < BRIDGE.length; i++) { P.window.push(wall(BRIDGE, i, L => paint(card(L - .5, 1.9), 0x3f585e, 0, 15.68, -.15))); if (!far) P.matte.push(wall(BRIDGE, i, L => { const n = Math.max(1, Math.round(L / 1.5)); return Array.from({ length: n + 1 }, (_, j) => box(.1, 2.8, .2, PALE, -L / 2 + .2 + (L - .4) * j / n, 16, -.1)); })); }
  for (const [x, z] of [[-9.6, 8.2], [-4, 5], [1.4, 1.6], [9.4, -3.6], [-1, 20.4], [5.2, 17], [11.6, 11.8], [17.6, 6.9]]) P.plain.push(box(.75, 7.9, .75, 0xa19e94, x, 9.9, z));
  if (!far) { P.matte.push(...[[-7, 0, 3, 1.6, 2], [-1.6, -7, 4.2, 2.1, 2.4], [2.4, -9.6, 2, 1.5, 2], [15.5, 11, 2.6, 1.7, 2]].map(([x, z, w, h, d]) => box(w, h, d, 0x9aa2a1, x, 6 + h / 2, z, 0, .6)), ...[[-1.6, -7], [15.5, 11]].map(([x, z]) => cyl(.7, .7, .3, 0x4b5355, 16, x, 8, z))); P.metal.push(rod([-6, 6.4, 1.5], [1, 6.4, -4.2], .3, 0xb4bbbc, .3, 10)); }

  extra.push({ geo: k.merge(P.brick.flat(3).map(g => g.index ? g.toNonIndexed() : g)), mat: calmBrick(k) }); delete P.brick;
  return { parts: P, extra, animate(J, t) { uT.value = t % 7200; } };
}
