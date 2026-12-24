// National Theatre (Sir Denys Lasdun, 1976). Everything sits in one turned joint ("nt"): there -z looks at the river, +x is downstream, -x is Waterloo Bridge.
export const meta = {
  id: 'national_theatre', name: 'National Theatre',
  about: 'Denys Lasdun cast it in concrete against sawn timber boards, so the walls still carry the grain of the wood.',
  kind: 'landmark', at: [51.5071, -0.1142],
  replaces: [27455, 27456, 27457, 27458, 27459, 27460, 27892, 27893, 27894, 27895, 27896, 27897, 27898, 27899, 27900, 27901, 27902, 27903, 27904, 27905],
  // the stair down to the river walk, the bar tables, and Hamlet on his plinth
  solid: [[[-61.0, -36.0], [-51.2, -41.4], [-49.4, -38.3], [-59.3, -32.9]], [[11.6, -60.8], [33.2, -72.7], [36.2, -67.1], [14.6, -55.3]], [[-73.4, -24.3], [-72.0, -25.0], [-71.2, -23.6], [-72.6, -22.9]]],
};
const TURN = Math.atan2(.48, .877), CON = 0xb4aea1, CON2 = 0xa9a396, DARK = 0x2b2926, STEEL = 0xa9adad;

// ---- materials: board-marked concrete with coffered undersides and coloured floodlight, and foyer glass with a room behind it
const mats = {};
const NOISE = `float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
function hook(k, m, key, head, color, glow) {
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight; s.uniforms.uClock = k.U.uTime;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP, gN, gV;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = position; gN = normal; gV = position - (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 gP, gN, gV; uniform float uNight, uClock;\n${NOISE}\n${head}`).replace('#include <color_fragment>', '#include <color_fragment>\n' + color).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + glow);
  };
  m.customProgramCacheKey = () => 'nt-' + key; m.name = 'nt-' + key; return m;
}
function make(k) {
  if (mats.wall) return mats; const T = k.THREE;
  const con = tall => hook(k, new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), tall ? 'wall' : 'band', `
vec3 hue(float t) { t = fract(t) * 5.; vec3 a = vec3(1., .07, .42), b = vec3(.45, .1, 1.), c = vec3(.04, .26, 1.), d = vec3(0., .8, .62), e = vec3(1., .3, .04); return t < 1. ? mix(a, b, smoothstep(.55, 1., t)) : t < 2. ? mix(b, c, smoothstep(.55, 1., t - 1.)) : t < 3. ? mix(c, d, smoothstep(.55, 1., t - 2.)) : t < 4. ? mix(d, e, smoothstep(.55, 1., t - 3.)) : mix(e, a, smoothstep(.55, 1., t - 4.)); }
float lampS = 0., inS = 0.;`, `
{ vec3 N = normalize(gN), A = abs(N); diffuseColor.rgb *= .84 + gn(gP * .23) * .2 + gn(gP * 2.1) * .1;
  if (A.y < .5) { // the grain of the boards: each one its own shade, a fin of cement between, and a pour line at every lift
    float u = dot(gP.xz, normalize(vec2(-N.z, N.x))), y = gP.y; vec2 q = ${tall ? 'vec2(u, y)' : 'vec2(y, u)'}, sz = ${tall ? 'vec2(.17, 2.7)' : 'vec2(.17, 3.4)'};
    float w = fwidth(q.x), w2 = fwidth(q.y), b = floor(q.x / sz.x), lift = floor(q.y / sz.y${tall ? '' : ' + gh(vec3(b, 2., 7.))'}), f = fract(q.x / sz.x), v = clamp(1.2 - w * 9., 0., 1.), v2 = clamp(1.3 - w * 1.6, 0., 1.);
    diffuseColor.rgb *= 1. + (gh(vec3(b, lift, 3.)) - .5) * .2 * v + (gn(vec3(q.x * .9, lift * 5., 1.)) - .5) * .13 * v2;
    diffuseColor.rgb *= 1. - (1. - smoothstep(.0, .016, min(f, 1. - f) * sz.x)) * .38 * v;
    diffuseColor.rgb *= 1. + (gn(vec3(q.x * 55., q.y * 1.7, b)) - .5) * .2 * clamp(1.2 - w * 40., 0., 1.);
    ${tall ? `float g = fract(y / 2.7), e = min(g, 1. - g) * 2.7; diffuseColor.rgb *= 1. - (1. - smoothstep(.02, .06, e)) * .34 * clamp(1.3 - w2 * 2.2, 0., 1.); diffuseColor.rgb *= 1. + (gh(vec3(floor(y / 2.7), floor(u / 6.5), 9.)) - .5) * .13;
    vec2 th = (fract(vec2(u / 1.36, g * 2.)) - .5) * vec2(1.36, 1.35); diffuseColor.rgb *= 1. - (1. - smoothstep(.025, .04, length(th))) * .5 * clamp(1.2 - w * 22., 0., 1.);` : ''}
    float run = gn(vec3(u * 3.1, y * .1, 2.)) * .6 + gn(vec3(u * 9., y * .2, 5.)) * .4; diffuseColor.rgb *= 1. - smoothstep(.5, .82, run) * ${tall ? '.26' : '.2'}; // rain
  } else if (N.y > 0.) { vec2 q = gP.xz / .9, f = fract(q); float v = clamp(1.2 - fwidth(q.x) * 4. - fwidth(q.y) * 4., 0., 1.), j = min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)); diffuseColor.rgb *= 1. - (1. - smoothstep(.01, .03, j)) * .3 * v; diffuseColor.rgb *= 1. + (gh(vec3(floor(q), 1.)) - .5) * .12 * v; }
  else { // coffers on the diagonal, looked into along the line of sight
    const float C = 1.9; vec2 q = vec2(gP.x + gP.z, gP.x - gP.z) * .7071, d = vec2(gV.x + gV.z, gV.x - gV.z) * .7071; float far = clamp(length(fwidth(q)) * 1.3 - .25, 0., 1.); vec2 p = mod(q, C) - C * .5; float h = C * .5 - .15, s = .62;
    if (max(abs(p.x), abs(p.y)) < h && gV.y > .001) { d /= gV.y; vec2 tt = (h * sign(d) - p) / d; float t = min(tt.x, tt.y); if (t < .62) s = mix(.74, .5, t / .62) * (tt.x < tt.y ? 1. : .86); else { s = .46; vec2 z = p + d * .62; lampS = (1. - smoothstep(.1, .13, length(z))) * (1. - far); } inS = 1.; }
    diffuseColor.rgb *= mix(s, .5, far); }
}`, `
if (uNight > .01) { vec3 N = normalize(gN), P = gP, L = vec3(0.); float side = 1. - smoothstep(.4, .6, abs(N.y)), u = dot(P.xz, normalize(vec2(-N.z, N.x) + 1e-5));
  if (N.y < -.5) L = vec3(1., .66, .36) * (P.y < 7. ? 1. : .6) * (mix(.34, .8, inS) + lampS * 9.);
  else if (P.y < .2) L = vec3(1., .7, .42) * .3;
  else { float face = N.x * .11 + N.z * .05, b = 0., t = uClock * .012;
    if (P.y > 23.9 && P.x > 18. && P.x < 55. && P.z < 16.) { b = 23.5; t += .1 + face; } else if (P.y > 13.9 && P.x < -8. && P.z > 8.) { b = 13.; t += .5 + face; } else if (P.y > 20.5 && P.x < 9. && P.z < -26.) { b = 20.; t += .2 + face; }
    if (b > 0.) { float h = P.y - b, fan = .5 + .5 * cos(u * 1.35); L = hue(t) * (.75 * exp(-h * .05) + (.35 + fan) * 1.5 * exp(-h * .2)) * side; }
    else L = vec3(1., .74, .48) * (P.y < 24. ? .11 : .05) * side; }
  totalEmissiveRadiance += diffuseColor.rgb * L * uNight; }`);
  mats.wall = con(true); mats.band = con(false);
  // vertex colour carries the storey: floor height, storey height, kind (0 foyer, 1 office)
  mats.room = hook(k, new T.MeshStandardMaterial({ vertexColors: true, roughness: .06, metalness: .3 }), 'room', 'vec3 roomC;', `
{ vec3 N = normalize(gN), t = normalize(vec3(N.z, 0., -N.x)); float y0 = vColor.r, H = vColor.g, kind = vColor.b, u = dot(gP, t), y = gP.y - y0, D = mix(7., 4., kind); vec3 d = vec3(dot(gV, t), gV.y, max(-dot(gV, N), .001)); d /= d.z;
  float bay = 7.2, cx = floor(u / bay), rnd = gh(vec3(cx, y0, kind + 3.)), ty = d.y > 0. ? (H - y) / d.y : -y / d.y, w = fwidth(u); vec3 c;
  if (ty < D) { vec2 q = vec2(u + d.x * ty, ty); if (d.y > 0.) { vec2 g = fract(q / 1.5) - .5; float a = max(fwidth(q.x), fwidth(q.y)); c = vec3(.34, .29, .23) + vec3(1., .78, .5) * mix((1. - smoothstep(.07, .13, length(g))) * 3.2, .1, clamp(a * 1.5, 0., 1.)); } else c = mix(vec3(.17, .07, .13), vec3(.3, .24, .17), kind) * (1. - .4 * ty / D); }
  else { float x = u + d.x * D, h = y + d.y * D, bx = fract(x / bay); float pool = .5 + .5 * cos(x * 4.19); c = vec3(.5, .37, .25) * (.34 + .75 * pool * pool * smoothstep(-.2, 1., h / H)); c *= .93 + .14 * step(.5, fract(x / .34)); float r2 = gh(vec3(floor(x / bay), y0, 5.));
    if (kind < .5) { if (bx > .22 && bx < .78 && h < 2.35) c = r2 > .66 ? vec3(.55, .09, .1) : r2 > .4 ? vec3(1.15, .74, .34) * (.55 + .5 * step(.35, fract(h * 2.2))) : r2 > .2 ? vec3(.12, .09, .1) : c; } else c = mix(c, vec3(.7, .64, .5), .6) * (.6 + .5 * step(.5, r2)); }
  if (kind < .5) { float z = 1.9; vec2 q = vec2(u + d.x * z, y + d.y * z); float id = floor(q.x / 1.15), s = gh(vec3(id, y0, 11.)); if (s > .62) { float ph = 1.62 + s * .16, x = q.x - (id + .5) * 1.15 - (s - .8) * .5, b = min(length(vec2(x, q.y - ph)) - .11, max(max(abs(x) - .165 - .05 * smoothstep(1., 1.3, q.y) + .05 * (1. - smoothstep(.1, .8, q.y)) + .15 * smoothstep(ph - .31, ph - .17, q.y), q.y > .78 ? -1. : .022 - abs(x)), max(q.y - ph + .15, -q.y))); vec3 cl = mix(vec3(.022, .02, .026), vec3(.09, .025, .022), step(.88, s)); c = mix(c, cl, 1. - smoothstep(0., .02 + w, b)); } }
  float on = kind < .5 ? .75 + .4 * rnd : step(.45, gh(vec3(floor(u / 3.6), y0, 8.))) * .8 + .04; roomC = c * on; diffuseColor.rgb = vec3(.05, .055, .055); }`, 'totalEmissiveRadiance += roomC * mix(vec3(.15), vec3(1., .8, .56) * .95, uNight);');
  mats.room.userData.noShadow = true; return mats;
}

// ---- plan helpers. Rings are [x, z], turned so that the outside is on the left of travel seen from above
const orient = r => { let a = 0; r.forEach((p, i) => { const q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a > 0 ? r : [...r].reverse(); };
const edges = r => r.map((a, i) => { const b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a, b, l, d, n: [d[1], -d[0]], ry: -Math.atan2(d[1], d[0]) }; });
const inset = (r, m) => { const E = edges(r); return E.map((e, i) => { const p = E[(i + r.length - 1) % r.length], c = 1 + p.n[0] * e.n[0] + p.n[1] * e.n[1]; return [e.a[0] - (p.n[0] + e.n[0]) / c * m, e.a[1] - (p.n[1] + e.n[1]) / c * m]; }); };
const at = (e, s, out = 0) => [e.a[0] + e.d[0] * s + e.n[0] * out, e.a[1] + e.d[1] * s + e.n[1] * out];

const A = orient([[-53.3, -34.3], [-18.4, -34.3], [-18.4, -51.6], [-20.9, -51.5], [-25.6, -55.9], [-25.6, -62.2], [-18.8, -62.3], [-13.9, -57.4], [-13.9, -55.2], [6.8, -55.2], [6.8, -51.4], [2.9, -47.5], [37.5, -47.5], [37.5, -41.7], [65.2, -41.7], [65.2, 41.6], [-42.1, 41.6], [-42.1, 6], [-53.3, 6]]);
const B = orient([[-48, -28.5], [-14.7, -28.5], [-10, -33.2], [-10, -41], [-5, -46], [36, -46], [36, -40.2], [63.6, -40.2], [63.6, 40], [-41, 40], [-41, -3.4], [-48, -3.4]]);
const C = orient([[-46, -26.2], [-11.2, -26.2], [-11.2, -40.6], [-4.2, -47.6], [37.5, -47.5], [37.5, -41.7], [65.2, -41.7], [65.2, 41.6], [-42.1, 41.6], [-42.1, -2.4], [-46, -2.4]]);
const D = orient([[-9.7, -18.2], [-6, -18.2], [-6, -33.5], [3.4, -42.9], [16.7, -42.9], [16.7, -46], [37.5, -46], [37.5, -40.1], [64, -40.1], [63.6, 39.8], [-3.7, 39.8], [-3.7, -1], [-9.7, -1]]);
const Eo = orient([[-7.6, -34.5], [2.6, -44.6], [37.5, -44.6], [37.5, -38.5], [62.6, -38.5], [62.3, 38.1], [-2.1, 38.1], [-2.1, -1], [-7.6, -1]]);
const F = orient([[-1.8, -28.1], [8.6, -38.5], [41.1, -38.5], [41.1, -20.1], [53, -20.1], [53, 15.4], [17, 15.4], [17, 4.6], [-1.8, 4.6]]);
const G = orient([[.6, -20.6], [15.9, -35.9], [34.3, -36.4], [37.6, -33], [37.6, -13.9], [23.4, 1.4], [4.2, 1.4], [.6, -2.1]]);
const O = orient([[23.3, -8.7], [27.6, -13], [37.6, -13], [37.6, -17.4], [43.4, -17.4], [43.4, .6], [37.4, 6.6], [19.6, 6.6], [19.6, 1.4], [23.3, 1.4]]);
const L = orient([[-32.5, 8.8], [-8.7, 8.8], [-8.7, 32], [-32.5, 32]]);
const BK = orient([[-46.8, 7.7], [-42.1, 7.7], [-42.1, 41], [55.6, 41], [55.4, 72.4], [10.6, 72.4], [10.6, 76], [2.4, 76], [-.5, 73.4], [-19.2, 73.4], [-21.8, 70.6], [-46.6, 70.5]]);
const MR = orient([[10.6, 72.4], [55.2, 72.4], [54.8, 87.4], [10.6, 85.4]]);

// ---- all the lettering on one sheet: name -> [x, y, w, h] in pixels
const SHEET = { name: [0, 0, 1400, 120], box: [0, 130, 700, 90], bar: [710, 130, 300, 90], books: [1020, 130, 400, 90], led: [0, 230, 2048, 170], doors: [1430, 0, 600, 90], dock: [1430, 130, 500, 90], p0: [0, 420, 380, 590], p1: [400, 420, 380, 590], p2: [800, 420, 380, 590], p3: [1200, 420, 380, 590], p4: [1600, 420, 380, 590] };
function sheet(c, W, H, FONT) {
  c.clearRect(0, 0, W, H); c.textBaseline = 'middle'; const word = (n, t, col, size) => { const [x, y, w, h] = SHEET[n]; c.fillStyle = col; c.font = `700 ${size}px ${FONT}`; c.textAlign = 'center'; c.fillText(t, x + w / 2, y + h / 2 + 4, w - 8); };
  word('name', 'NATIONAL THEATRE', '#f3efe6', 128); word('box', 'BOX OFFICE', '#ffe9c4', 92); word('bar', 'BAR', '#ffcf7a', 92); word('books', 'BOOKSHOP', '#ffe9c4', 82); word('doors', 'STAGE DOOR', '#f3efe6', 84); word('dock', 'CAR PARK', '#f3efe6', 84);
  { const [x, y, w, h] = SHEET.led, t = document.createElement('canvas'); t.width = 256; t.height = 21; const q = t.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 256, 21); q.fillStyle = '#fff'; q.font = `700 17px ${FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('TONIGHT 7.30   KING LEAR', 128, 11.5, 250); const d = q.getImageData(0, 0, 256, 21).data; c.fillStyle = '#0d0b0a'; c.fillRect(x, y, w, h);
    for (let j = 0; j < 21; j++) for (let i = 0; i < 256; i++) { const v = d[(j * 256 + i) * 4]; c.fillStyle = v > 90 ? '#ff8a1c' : '#241510'; c.beginPath(); c.arc(x + i * 8 + 4, y + j * 8 + 5, 3.3, 0, 7); c.fill(); } }
  const P = [['HAMLET', '#101114', '#e9e4d8', 0], ['THE SEAGULL', '#2f6f9f', '#f6f2e6', 1], ['MACBETH', '#b51e1e', '#f8ecd6', 2], ['TWELFTH NIGHT', '#e7b52c', '#24201c', 3], ['AS YOU LIKE IT', '#3b7a57', '#f4efe0', 4]];
  P.forEach(([t, bg, fg, s], i) => { const [x, y, w, h] = SHEET['p' + i]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = bg; c.fillRect(x, y, w, h); c.fillStyle = fg; c.translate(x + w / 2, y + 230); c.beginPath();
    if (s === 0) { c.ellipse(0, -10, 92, 105, 0, 0, 7); c.rect(-52, 60, 104, 82); c.fill(); c.fillStyle = bg; for (const [a, b, r] of [[-38, 0, 27], [38, 0, 27]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); } c.beginPath(); c.moveTo(0, 32); c.lineTo(14, 62); c.lineTo(-14, 62); c.fill(); for (let q = -36; q <= 36; q += 18) c.fillRect(q - 2, 96, 4, 46); }
    if (s === 1) { c.moveTo(-160, -30); c.quadraticCurveTo(-70, -110, 0, 0); c.quadraticCurveTo(70, -110, 160, -30); c.quadraticCurveTo(70, -60, 0, 50); c.quadraticCurveTo(-70, -60, -160, -30); c.fill(); }
    if (s === 2) { c.moveTo(-120, 90); c.lineTo(-140, -70); c.lineTo(-60, 10); c.lineTo(0, -110); c.lineTo(60, 10); c.lineTo(140, -70); c.lineTo(120, 90); c.fill(); }
    if (s === 3) { c.arc(0, 0, 120, 0, 7); c.fill(); c.fillStyle = bg; c.beginPath(); c.arc(48, -28, 104, 0, 7); c.fill(); }
    if (s === 4) { c.fillRect(-10, 20, 20, 130); for (const [a, b, r] of [[0, -50, 80], [-62, 0, 58], [62, 0, 58]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); } }
    c.restore(); c.fillStyle = fg; c.textAlign = 'center'; c.font = `700 62px ${FONT}`; c.fillText(t, x + w / 2, y + 455, w - 40); c.font = `400 26px ${FONT}`; c.fillText('OLIVIER · LYTTELTON · DORFMAN', x + w / 2, y + 530, w - 50); });
}

export function build(k, detail) {
  const M = make(k), far = detail > 0, { box, prism, cyl, rod, ball, put, card, hash } = k, W = [], N = [], R = [], P = {}, S = [];
  const add = (s, ...g) => (P[s] ??= []).push(...g.flat(4));
  const slab = (r, y0, y1, hex, holes) => prism(r, y0, y1, hex, holes);
  /** A stratum: parapet and deck edge in one deep band, its paved floor 1.1 m below the top. gap: [edge, from, to] leaves the parapet open for a stair. */
  const band = (ring, top, { deep = 1.95, gap, hex = CON, floor = true } = {}) => {
    const I = inset(ring, .32), y0 = top - deep, y1 = top - 1.1;
    if (gap) { const E = edges(ring), e = E[gap[0]], n = ring.length, o = [at(e, gap[2])], q = [at(e, gap[2], -.32)]; for (let i = 1; i <= n; i++) { o.push(ring[(gap[0] + i) % n]); q.push(I[(gap[0] + i) % n]); } o.push(at(e, gap[1])); q.push(at(e, gap[1], -.32)); N.push(slab([...o, ...q.reverse()], y1, top, hex), slab(ring, y0, y1, hex)); }
    else { N.push(slab(ring, y0, top, hex, [I])); if (floor) N.push(slab(I, y0, y1, CON2)); }
  };
  /** Room-behind-glass, one sheet per edge. */
  const V = []; const pane = (e, s0, s1, y0, y1, out, f0, h, kind) => { const a = at(e, s0, out), b = at(e, s1, out), q = [[a, y0], [a, y1], [b, y1], [a, y0], [b, y1], [b, y0]]; for (const [p, y] of q) V.push(p[0], y, p[1], e.n[0], 0, e.n[1], f0, h, kind); };
  const M1 = (e, s, w, h, d, y, hex, out = 0) => { const p = at(e, s, out); return box(w, h, d, hex, p[0], y, p[1], 0, e.ry); };
  /** One storey of walls. kinds: a letter for each edge: g foyer glass, r ribbon windows in concrete, s solid */
  const storey = (ring, y0, y1, kinds, pier = 7.2) => edges(ring).forEach((e, i) => {
    const K = kinds[i % kinds.length], h = y1 - y0, m = (y0 + y1) / 2; if (K === '.') return;
    if (K === 's') { W.push(M1(e, e.l / 2, e.l, h, .5, m, CON2, -.25)); return; }
    if (K === 'g') {
      pane(e, 0, e.l, y0, y1, 0, y0, h, 0); if (far) return; const n = Math.max(1, Math.round(e.l / 1.5));
      for (let j = 0; j <= n; j++) add('matte', M1(e, e.l * j / n, .07, h, .16, m, DARK, .03)); add('matte', M1(e, e.l / 2, e.l, .1, .2, y0 + .05, DARK, .04), M1(e, e.l / 2, e.l, .08, .18, y0 + 2.35, DARK, .03));
      const c = Math.floor(e.l / pier); for (let j = 0; j <= c; j++) W.push(M1(e, e.l / 2 + (j - c / 2) * pier, .5, h, 1, m, CON, .45)); return;
    }
    W.push(M1(e, e.l / 2, e.l, h, .5, m, CON2, -.27)); const c = Math.max(1, Math.round(e.l / 5.4)), w = e.l / c, sill = Math.min(1.1, h * .36); if (e.l < 2.5) return;
    for (let j = 0; j < c; j++) { pane(e, w * j + .45, w * (j + 1) - .45, y0 + sill, y1 - .12, .01, y0, h, 1); if (far) continue; W.push(M1(e, w * j, .55, h, .5, m, CON, .2)); add('matte', M1(e, w * (j + .5), w - .9, .1, .16, y0 + sill, DARK, .05), ...[.25, .5, .75].map(t => M1(e, w * j + .45 + (w - .9) * t, .06, h - sill - .12, .1, (y0 + sill + y1 - .12) / 2, DARK, .04))); }
  });

  // ---- the strata, from the river walk up
  const S0 = orient([[-46, -27.3], [-13.4, -27.3], [-13.4, -40], [-9.9, -43.5], [35.6, -43.5], [35.6, -38.9], [62, -38.9], [62, 41], [-41.4, 41], [-41.4, 5], [-46, 5]]);
  const seen = r => edges(r).map(e => { const [x, z] = at(e, e.l / 2); return e.n[1] > .7 ? (z > 39 ? '.' : 's') : e.n[0] > .7 && x > 50 ? 'r' : 'g'; });
  storey(S0, 0, 4.55, seen(S0).map((c, i) => c === 'r' ? 'r' : c));
  band(A, 6.5, { gap: [edges(A).findIndex(e => e.n[0] < -.9 && e.a[0] < -25 && e.a[1] < -50), 1.4, 5] });
  const S1 = inset(B, 2.1); storey(S1, 5.4, 8.55, seen(S1)); band(B, 10.5);
  const S2 = inset(C, 3.2); storey(S2, 9.4, 12.05, seen(S2)); band(C, 14);
  const S3 = inset(D, 2.6), back = r => edges(r).map(e => e.n[1] > .7 || e.n[0] > .7 ? 'r' : 'g'); storey(S3, 12.9, 16.05, back(S3)); band(D, 18);
  const S4 = inset(Eo, 2.2); storey(S4, 16.9, 19.55, back(S4)); band(Eo, 21.5);
  // the Olivier: blank walls, a chamfered auditorium roof, and the big tower with its shafts
  W.push(slab(F, 20.3, 23.2, CON2)); band(F, 24.4, { deep: 1.3 });
  { const g = inset(G, 1.4), T = []; W.push(slab(G, 23, 25.4, CON)); G.forEach((p, i) => { const j = (i + 1) % G.length, q = G[j], a = [p[0], 25.4, p[1]], b = [q[0], 25.4, q[1]], c = [g[j][0], 26.5, g[j][1]], d = [g[i][0], 26.5, g[i][1]]; T.push(...a, ...d, ...c, ...a, ...c, ...b); }); const s = new k.THREE.BufferGeometry(); s.setAttribute('position', new k.THREE.Float32BufferAttribute(T, 3)); s.computeVertexNormals(); N.push(k.paint(s, CON2)); N.push(slab(g, 26.3, 26.5, CON2)); }
  const tower = (r, y0, y1, hex = CON) => { W.push(slab(r, y0, y1 - .95, hex), slab(r, y1 - .95, y1, hex, [inset(r, .45)])); };
  tower(O, 23, 40.8);
  const sq = (x0, z0, x1, z1) => orient([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
  tower(sq(38.7, 8.1, 45.2, 14.8), 23, 32, CON2); tower(sq(45.9, .5, 52.4, 7.3), 23, 32, CON2); tower(sq(43.8, -37, 54.2, -26.7), 20.3, 27, CON2);
  for (const [x, z] of [[.9, -41.7], [5.9, -42], [-4.8, -30.5], [-4.8, -35.4]]) tower(orient([[x - 2.65, z], [x, z - 2.65], [x + 2.65, z], [x, z + 2.65]]), 12.9, 28.4);
  // the Lyttelton: lower roof in front of a square tower
  W.push(slab(orient([[-34.8, -10.7], [-9.5, -10.7], [-9.5, 13.4], [-34.8, 13.4]]), 12.9, 14.9, CON2)); band(orient([[-34.8, -10.7], [-9.5, -10.7], [-9.5, 13.4], [-34.8, 13.4]]), 16, { deep: 1.3 }); tower(L, 12.9, 32);
  if (!far) { // deep slots, doors and hoods that give the towers their scale
    for (const [r, y0, y1] of [[O, 24.4, 39], [L, 14, 30.4]]) for (const e of edges(r)) if (e.l > 9) for (const s of [.9, e.l - .9]) W.push(M1(e, s, 1.1, y1 - y0, .5, (y0 + y1) / 2, CON, .2));
    for (const e of edges(L)) add('matte', M1(e, e.l * .3, 1, 2.1, .08, 13.95, 0x3a3c3b, .03)); for (const e of edges(O)) if (e.l > 9) add('matte', M1(e, e.l * .4, 1, 2.1, .08, 24.5, 0x3a3c3b, .03));
    for (const [r, y] of [[inset(O, .8), 39.85], [inset(L, .8), 31.05]]) for (const e of edges(r)) { add('metal', M1(e, e.l / 2, e.l, .05, .05, y + 1.9, STEEL)); for (let s = 0; s < e.l; s += 2.4) add('metal', M1(e, s, .05, 1.9, .05, y + .95, STEEL)); }
    for (const [x, z, h] of [[27, 1, 6], [40, -13, 5], [-12, 28, 5.5]]) add('metal', rod([x, x < 0 ? 31 : 39.8, z], [x, (x < 0 ? 31 : 39.8) + h, z], .06, STEEL, .02));
    for (const [x, y, z, w, h, d] of [[30, 39.8, -4, 6, 1.6, 4], [-22, 31, 20, 7, 1.5, 5], [57.5, 20.4, 28, 5, 2.6, 9], [20, 20.4, 28, 12, 2.2, 6], [38, 20.4, 28, 9, 2.8, 7], [6, 20.4, 22, 6, 2, 8], [-24, 12.9, 37, 14, 2, 3], [48, 23.3, -12, 5, 2.4, 6], [22, 12.9, 57, .1, .1, .1]]) if (w > 1) { add('metal', box(w, h, d, 0x8d9290, x, y + h / 2, z)); for (let i = 0; i < w - 1; i += .5) add('matte', box(.12, h * .6, d + .06, 0x55595a, x - w / 2 + .7 + i, y + h * .5, z)); }
    // floodlights along the foot of each tower
    for (const [r, y] of [[O, 24.4], [L, 14]]) for (const e of edges(r)) if (e.l > 5) for (let s = 2.2; s < e.l - 1; s += 4.65) { const p = at(e, s, 1.7); add('matte', box(.7, .4, .4, 0x222426, p[0], y + .15, p[1], 0, e.ry)); add('glow', box(.6, .03, .3, 0xfff1dc, p[0], y + .37, p[1], 0, e.ry)); }
  }

  // ---- workshops and stage door on Upper Ground
  storey(inset(BK, .7), 0, 4.4, 'r'); N.push(slab(BK, 4.4, 6.1, CON)); storey(inset(BK, .7), 6.1, 10.1, 'r'); W.push(slab(inset(BK, 1), 0, 10.1, CON2)); band(BK, 12); tower(orient([[4, 44], [17, 44], [17, 57], [4, 57]]), 10.8, 15.5, CON2); W.push(slab(orient([[-34, 46], [-12, 46], [-12, 64], [-34, 64]]), 10.8, 13.6, CON2));
  add('metal', slab(MR, 0, .8, 0x6d7274), slab(inset(MR, .35), .8, 11.4, 0x3a3f41), slab(MR, 11.4, 12.4, 0x8f9596));
  edges(MR).forEach((e, i) => { if (e.n[1] < -.9) return; const n = Math.round(e.l / 1.2); pane(e, .3, e.l - .3, .8, 5.6, -.3, .8, 4.8, 1); if (far) { add('metal', M1(e, e.l / 2, e.l, 5.2, .1, 8.8, 0x8d9394, -.08)); return; } for (let j = 0; j <= n; j++) add('metal', M1(e, e.l * j / n, .1, 10.6, .4, 6.1, 0x9aa0a1, -.14)); for (let j = 0; j < n; j++) add('metal', M1(e, e.l * (j + .5) / n, e.l / n - .16, 5.5, .06, 8.6, [0x8d9394, 0x858c8d, 0x969c9d][Math.floor(hash(j, i) * 3)], -.24)); add('metal', M1(e, e.l / 2, e.l, .3, .3, 5.7, 0x7b8183, -.12)); });

  // ---- under the lowest terrace: paving, columns, the pier and stair of the river landing
  N.push(slab(A, 0, .05, 0x8a8478));
  const post = (x, z, w = .8, d = .8, h = 4.6, a = 0) => W.push(box(w, h, d, CON, x, h / 2, z, 0, a));
  for (const x of [-51.6, -44.6, -37.4, -30.2, -23]) post(x, -32.6); for (const z of [-25.4, -18.2, -11, -3.8, 4.2]) post(-51.6, z); for (const x of [-12.2, -4.8, 2.6]) post(x, -53.3); for (const x of [11, 18.4, 25.8, 33.2]) post(x, -46); for (const x of [44, 51.4, 58.8]) post(x, -40.6, .6, .6); post(-16, -44, .8, 3.4);
  W.push(slab(orient([[-23.4, -57], [-23.4, -60.6], [-19.6, -60.6], [-16.6, -57.6], [-18.6, -55]]), 0, 4.6, CON));
  { const x0 = -25.6, z = -59.1, n = 32, rise = 5.4 / n, run = .29, g = 1.2; let x = x0, i = 0; const st = far ? 4 : 1; // flight, landing, flight
    for (; i < n; i += st) { const top = 5.4 - rise * (i + st - 1), w = run * st; if (i === 16) { N.push(box(g, .3, 3.2, CON2, x - g / 2, top + rise - .15 + .001, z)); x -= g; } N.push(box(w, .42, 3.2, CON2, x - w / 2, top - .21, z)); x -= w; }
    const m = x0 - 16 * run, lo = 2.7, end = x; for (const s of [-1, 1]) W.push(put(k.plate([[x0, 4.55], [x0, 6.5], [x0 - .3, 6.5], [m, lo + 1.1], [m - g, lo + 1.1], [end, 1.1], [end, 0], [end + .4, 0], [m - g, lo - .75], [m, lo - .75]].map(([a, b]) => [a, b]), .3, CON), { at: [0, 0, z + s * 1.72] })); post(m - g / 2, z, .5, 2.6, lo - .3); }

  // ---- street life of the building: posters, lit words, the bar, planting, and Hamlet
  const sign = (n, h, x, y, z, ry) => { const [a, b, w, H] = SHEET[n], q = card(h * w / H, h), u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (a + u.getX(i) * w) / 2048, 1 - (b + (1 - u.getY(i)) * H) / 1024); S.push(put(q, { at: [x, y, z], rot: [0, ry, 0] })); };
  const RIV = Math.PI, WEST = -Math.PI / 2, SOU = 0, EAST = Math.PI / 2;
  sign('name', 1.15, -53.34, 5.5, -22, WEST); sign('name', 1.05, 20, 13.05, -47.6, RIV); sign('led', 1.35, -31, 15.35, -25.26, RIV);
  add('matte', box(16.7, 1.65, .3, 0x1b1c1d, -31, 15.35, -25.06)); for (const x of [-38, -31, -24]) add('metal', box(.15, 2, .15, 0x33373a, x, 13.8, -24.85));
  sign('bar', .75, 45.4, 3.85, -41.28, RIV); sign('box', .55, -46.6, 3.7, -18, WEST); sign('books', .5, -46.6, 3.7, -8, WEST); sign('doors', .55, -26.5, 3.75, 70.62, SOU); sign('dock', .6, -34, 3.75, 70.62, SOU);
  if (!far) {
    add('matte', box(4.6, .8, .12, DARK, 45.4, 3.85, -41.2), box(5, 3.3, .3, 0x1d1f20, -34, 1.65, 70.05));
    [[-34, -26.3, RIV], [-26.8, -26.3, RIV], [-20, -26.3, RIV]].forEach(([x, z, r], i) => { for (const s of [-1, 1]) { const px = x + s * 1.05; add('matte', box(1.6, 2.5, .12, 0x202224, px, 1.75, z - .12)); sign('p' + (i * 2 + (s > 0 ? 1 : 0)) % 5, 2.25, px, 1.77, z - .2, r); } });
    for (const [i, z] of [[0, -31.3], [3, 1.5]]) { add('matte', box(.14, 2.6, 1.7, 0x202224, -53.6, 1.7, z)); sign('p' + i, 2.3, -53.69, 1.75, z, WEST); sign('p' + (i + 1), 2.3, -53.51, 1.75, z, EAST); for (const s of [-.6, .6]) add('metal', box(.08, .5, .08, STEEL, -53.6, .25, z + s)); }
    // glazed entrance doors with steel pulls
    for (const z of [-24.6, -22.8, -14.4, -12.6]) for (const s of [-.35, .35]) add('metal', rod([-46.18, .8, z + s], [-46.18, 1.9, z + s], .025, 0xc9cccb));
    // bar terrace: tables, stools and strings of lamps between the parapet and slim poles
    for (let i = 0; i < 7; i++) { const x = 41.4 + i * 3.5, z = -45.3 - (i % 2) * 1; add('matte', cyl(.42, .42, .05, 0x7a5a3c, 14, x, .76, z), cyl(.03, .03, .74, 0x26282a, 6, x, .38, z), cyl(.24, .24, .03, 0x26282a, 10, x, .02, z)); for (const a of [.5, 2.6, 4.6]) { const q = x + Math.cos(a) * .85, w = z + Math.sin(a) * .85; add('matte', cyl(.18, .16, .05, [0xb4452f, 0xd19a2f, 0x2f6b73][i % 3], 10, q, .47, w)); for (const b of [0, 2.1, 4.2]) add('matte', rod([q + Math.cos(b) * .1, .46, w + Math.sin(b) * .1], [q + Math.cos(b) * .19, 0, w + Math.sin(b) * .19], .013, 0x26282a, .013, 5)); } }
    for (let i = 0; i < 5; i++) { const x = 39.6 + i * 6, z = -47.6; add('matte', rod([x, 0, z], [x, 3.6, z], .045, 0x26282a)); const line = (a, b) => { let p = a; for (let j = 1; j <= 8; j++) { const t = j / 8, q = a.map((v, c) => v + (b[c] - v) * t - (c === 1 ? Math.sin(t * Math.PI) * .45 : 0)); add('matte', rod(p, q, .01, 0x1c1c1c, .01, 3)); if (j < 8) add('glow', k.paint(new k.THREE.IcosahedronGeometry(.06, 1), 0xffc979, q[0], q[1] - .08, q[2])); p = q; } }; line([x, 3.55, z], [x, 4.7, -41.75]); if (i < 4) line([x, 3.55, z], [x + 6, 3.55, z]); }
    // planters: long concrete troughs on the terraces and by the doors
    const trough = (x, y, z, l, a, n) => { N.push(box(l, .55, .8, CON, x, y + .275, z, 0, a)); for (let i = 0; i < l * 3; i++) { const t = (i + .5) / (l * 3) - .5, h = hash(i, n), r = .22 + h * .2, g = new k.THREE.IcosahedronGeometry(r, 1); g.scale(1, .8 + h * .7, 1); add('leaf', k.paint(g, [0x4f6b38, 0x5f7a3f, 0x6d7f45, 0x7c8a55][Math.floor(hash(n, i) * 4)], x + Math.cos(a) * t * l, y + .6 + h * .15, z - Math.sin(a) * t * l + (hash(i, 7) - .5) * .4)); } };
    trough(-34, 5.4, -33.2, 9, 0, 1); trough(-46, 5.4, -33.2, 6, 0, 2); trough(-52.2, 5.4, -14, 8, Math.PI / 2, 3); trough(-4, 5.4, -54, 9, 0, 4); trough(24, 9.4, -45, 10, 0, 5); trough(-36, 9.4, -27.6, 8, 0, 6); trough(52, 5.4, -40.7, 10, 0, 7); trough(26, 12.9, -46.4, 9, 0, 8); trough(5, 5.4, -46.6, 0.01, 0, 9);
    // Hamlet, sword held up before him
    const hx = -51.9, hz = -55.7, H = (x, y, z) => [hx + x, 1.25 + y, hz + z], BR = 0x6b5a42; add('stone', k.rbox(.98, 1.25, .98, .03, 0xb9b3a6, hx, .625, hz), box(1.25, .16, 1.25, 0xa9a395, hx, .08, hz));
    const limb = (L, n = 10) => k.body(L.map(([x, y, z, r]) => ({ at: H(x, y, z), r })), BR, n), lump = (r, x, y, z, sx = 1, sy = 1, sz = 1) => ball(r, BR).scale(sx, sy, sz).translate(...H(x, y, z));
    const turnRing = (y, rx, rz, z = 0, wave = 0, n = 24) => Array.from({ length: n }, (_, i) => { const a = -i / n * Math.PI * 2, f = 1 + wave * Math.cos(i * Math.PI * 2 / 3); return H(Math.cos(a) * rx * f, y, z + Math.sin(a) * rz * f); });
    const cape = (o, flip) => k.skin([[.42, .33, .3], [.75, .33, .27], [1.1, .3, .22], [1.36, .27, .17], [1.53, .2, .1], [1.6, .12, .06]].map(([y, w, z], r) => { const row = Array.from({ length: 21 }, (_, i) => { const t = i / 10 - 1; return H(t * w, y, z - t * t * (r < 3 ? .12 : .1) - o + Math.cos(t * 15) * .028 * (1 - r / 5)); }); return flip ? row.reverse() : row; }), BR);
    add('metal',
      limb([[.2, .02, .17, .062], [.2, .1, .16, .056], [.195, .3, .12, .078], [.185, .42, .08, .07], [.18, .5, .05, .066], [.15, .7, .02, .088], [.11, .95, 0, .11]]), limb([[-.22, .02, -.25, .062], [-.22, .1, -.25, .056], [-.21, .3, -.23, .078], [-.2, .42, -.23, .07], [-.19, .5, -.22, .068], [-.15, .7, -.13, .09], [-.11, .95, -.01, .11]]),
      ...[[.2, .16], [-.22, -.26]].flatMap(([x, z]) => [limb([[x, .045, z + .05, .05], [x, .05, z - .02, .056], [x + Math.sign(x) * .015, .04, z - .13, .05], [x + Math.sign(x) * .025, .03, z - .2, .028]]), limb([[x, .4, z - (z < 0 ? -.03 : .08), .083], [x, .45, z - (z < 0 ? -.035 : .095), .09]])]), // shoes and the turned tops of the boots
      k.skin([turnRing(.74, .275, .245, -.01, .04), turnRing(.86, .24, .205, -.005, .03), turnRing(.98, .165, .135, 0, .01), turnRing(1.03, .16, .125), turnRing(1.08, .165, .13), turnRing(1.22, .195, .15, -.005), turnRing(1.36, .215, .155, -.005), turnRing(1.46, .2, .13), turnRing(1.52, .13, .095), turnRing(1.56, .075, .07)], BR, { closeU: true }), k.skin([turnRing(.86, .22, .185), turnRing(.74, .26, .23, -.01, .04)], BR, { closeU: true }), // doublet and its skirt
      k.put(k.torus(.165, .016, BR, 24, 6), { at: H(0, 1.02, 0), rot: [Math.PI / 2, 0, 0], scale: [1, .8, 1.4] }), k.box(.05, .05, .02, BR, ...H(0, 1.02, -.142)), ...[1.12, 1.19, 1.26, 1.33, 1.4].map(y => lump(.011, 0, y, y > 1.38 ? -.147 : -.15 - (y - 1.12) * .05)),
      k.put(k.torus(.078, .026, BR, 20, 6), { at: H(0, 1.565, 0), rot: [Math.PI / 2, 0, 0] }), limb([[0, 1.5, .01, .06], [0, 1.6, 0, .054], [0, 1.68, -.005, .054]]),
      limb([[0, 1.625, -.055, .03], [0, 1.65, -.045, .058], [0, 1.69, -.03, .076], [0, 1.74, -.015, .087], [0, 1.79, -.005, .092], [0, 1.84, .005, .084], [0, 1.875, .01, .05]], 14), // head
      lump(.1, 0, 1.79, .03, .98, 1.02, 1.0), ...[-1, 1].flatMap(q => [lump(.05, q * .075, 1.72, .03, .7, 1.4, 1), lump(.017, q * .032, 1.76, -.083, 1.2, .5, .6), lump(.02, q * .085, 1.735, -.005, .5, 1, .8)]), rod(H(0, 1.765, -.09), H(0, 1.715, -.118), .01, BR, .017, 6), lump(.022, 0, 1.688, -.096, 1.1, .4, .6), lump(.02, 0, 1.655, -.09, 1.2, .8, .8), lump(.05, 0, 1.825, -.045, 1.5, .5, .9),
      lump(.1, .205, 1.43, 0, 1.05, 1, 1), lump(.1, -.205, 1.43, 0, 1.05, 1, 1), // puffed shoulders
      limb([[.23, 1.44, 0, .078], [.29, 1.32, -.03, .072], [.335, 1.2, -.08, .058], [.335, 1.17, -.13, .055], [.3, 1.22, -.24, .05], [.255, 1.29, -.34, .04], [.24, 1.315, -.38, .036]]), lump(.043, .23, 1.335, -.41, .9, 1.1, 1), // sword arm
      limb([[-.23, 1.44, 0, .078], [-.31, 1.31, .02, .072], [-.375, 1.17, .02, .056], [-.39, 1.12, -.01, .053], [-.4, 1.01, -.1, .048], [-.4, .93, -.17, .034]]), limb([[-.4, .93, -.17, .032], [-.4, .88, -.2, .042], [-.39, .82, -.22, .036], [-.38, .77, -.225, .016]], 8),
      rod(H(.232, 1.27, -.4), H(.226, 1.41, -.418), .013, BR), lump(.024, .233, 1.255, -.398), rod(H(.13, 1.413, -.41), H(.325, 1.417, -.426), .011, BR), k.put(k.box(.034, .92, .009, BR, 0, .46, 0), { at: H(.226, 1.41, -.418), rot: [-.12, 0, .05] }), k.put(k.spire(.017, .92, 1.0, BR), { at: H(.226, 1.41, -.418), rot: [-.12, 0, .05], scale: [1, 1, .27] }),
      cape(0, false), cape(.02, true), rod(H(-.19, 1.02, .06), H(-.33, .55, .2), .013, BR, .008)); // cloak, and the empty scabbard
  }
  const g = new k.THREE.BufferGeometry(), n = V.length / 9, p = new Float32Array(n * 3), q = new Float32Array(n * 3), c = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { p[i * 3 + j] = V[i * 9 + j]; q[i * 3 + j] = V[i * 9 + 3 + j]; c[i * 3 + j] = V[i * 9 + 6 + j]; }
  for (const [s, a] of [['position', p], ['normal', q], ['color', c]]) g.setAttribute(s, new k.THREE.BufferAttribute(a, 3));
  const flat = a => k.merge(a.map(x => x.index ? x.toNonIndexed() : x));
  return { parts: {}, joints: { nt: { at: [0, 0, 0], rot: [0, TURN, 0], parts: P, extra: [{ geo: flat(W), mat: M.wall }, { geo: flat(N), mat: M.band }, { geo: g, mat: M.room }, k.decal(k.merge(S), 2048, 1024, (x, w, h) => sheet(x, w, h, k.FONT), { glow: 1, clear: true, key: 'nt-sheet' })] } } };
}
