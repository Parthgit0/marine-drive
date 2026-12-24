// Nelson's Column. Everything stands in one turned joint ("base"), so inside it the square's own axes are x and z, and Nelson faces +z (down Whitehall).
export const meta = {
  id: 'nelsons_column', name: "Nelson's Column",
  about: 'The four bronze lions by Sir Edwin Landseer were only added in 1867, more than twenty years after Nelson went up.',
  kind: 'landmark', at: [51.50774, -0.12796],
  replaces: [27477, 27478, 27479, 27480, 29383, 32478, 33505, 33506],
};
const GRANITE = 0xa19d94, GR2 = 0xaaa69b, BRONZE = 0x5a4e3c, SAND = 0xa3998a, TAU = Math.PI * 2;

// ---- granite: speckle, big block joints near the ground, rain streaks, verdigris run-off under the bronzes, floodlights after dark
let granite;
function graniteMat(k) {
  if (granite) return granite;
  const m = granite = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .84 });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP, gN;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = position; gN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 gP, gN; uniform float uNight;
float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 N = normalize(gN); float px = length(fwidth(gP));
  float big = gn(gP * .55) * .6 + gn(gP * 2.1) * .4, run = gn(vec3(gP.x * 3.2, gP.y * .22, gP.z * 3.2));
  diffuseColor.rgb *= .84 + big * .3; if (abs(N.y) < .6) diffuseColor.rgb *= .86 + run * .26;
  float fl = clamp(1. - px * 26., 0., 1.) * (gP.y > 40. ? .25 : 1.); if (fl > 0.) { float g = gn(gP * 55.); diffuseColor.rgb *= 1. + ((g - .5) * .5 - step(.74, gn(gP * 90. + 7.)) * .3) * fl; }
  if (gP.y < 4.72 && abs(N.y) < .5) { bool dia = min(abs(N.x), abs(N.z)) > .3; float ty = dia || gP.y < 1.7 ? (gP.y - .5) : 10. + (gP.y - 1.7) / .5, tier = floor(ty), u = dot(gP, normalize(vec3(N.z, 0., -N.x))) / 1.9 + tier * .5 + (dia ? .25 : 0.), f = fract(u), v = clamp(1. - px * 14., 0., 1.), j = min(f, 1. - f) * 1.9; if (dia && gP.y < 2.4) j = min(j, abs(gP.y - 1.5)); diffuseColor.rgb *= 1. - (1. - smoothstep(.005, .02, j)) * .45 * v; diffuseColor.rgb *= 1. + (gh(vec3(floor(u), tier, 3.)) - .5) * .14; }
  if (gP.y < 6.05 && gP.y > 3.6) { float a = min(abs(gP.x), abs(gP.z)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.74, .85, .79), .75 * smoothstep(.25, .85, gn(vec3(gP.x * 3., gP.y * .25, gP.z * 3.))) * (1. - smoothstep(2., 2.5, a)) * smoothstep(3.6, 5.6, gP.y)); }
}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { vec3 N = normalize(gN), e = vec3(.13); for (int i = 0; i < 4; i++) { vec3 l = vec3(i < 2 ? -10. : 10., 2.4, (i == 0 || i == 2) ? -10. : 10.) - gP; float d = length(l); e += max(0., dot(N, l / d) + .1) * 34. / (d * 6. + 24.); } totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .56) * e * .62 * uNight * (.3 + .7 * smoothstep(1., 9., gP.y)); }`);
  };
  m.customProgramCacheKey = () => 'nelson-granite'; m.name = 'granite'; return m;
}

// ---- the four battle reliefs, modelled as a height picture: brighter = nearer. One 1024 atlas, 2 x 2.
const Q = 512; let relief;
function reliefMap(k) {
  if (relief) return relief;
  const c = document.createElement('canvas'); c.width = c.height = Q * 2; const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, Q * 2, Q * 2); g.lineCap = g.lineJoin = 'round'; const grey = v => { v = Math.max(0, Math.min(255, Math.round(v))); return `rgb(${v},${v},${v})`; };
  // rounded stroke: nested lines, each narrower and nearer
  const limb = (p, r, h, up = r * 2.4) => { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI / 2; g.strokeStyle = grey(h + Math.sin(a) * up); g.lineWidth = 2 * r * Math.cos(a); g.beginPath(); p.forEach((q, j) => j ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); } };
  const flat = (p, h) => { g.fillStyle = grey(h); g.beginPath(); p.forEach((q, j) => j ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); };
  // tapered limb between two circles
  const taper = (a, b, ra, rb, h, up = (ra + rb) * 1.15) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i < 6; i++) { const q = i / 6 * Math.PI / 2, f = Math.cos(q); g.fillStyle = grey(h + Math.sin(q) * up); g.beginPath(); g.arc(a[0], a[1], ra * f, an + Math.PI / 2, an + Math.PI * 1.5); g.arc(b[0], b[1], rb * f, an - Math.PI / 2, an + Math.PI / 2); g.fill(); } };
  // a man eight heads tall: feet at x,y, height s, depth h. o: lean, arm angles l and r (0 = hanging, + = raised outwards), bend, hat, kneel, coat, face (which way he looks)
  const man = (x, y, s, h, o = {}) => {
    const L = o.lean ?? 0, u = s / 8, dn = o.kneel ? 2 : 0, at = (a, b) => [x + a * u + L * Math.max(0, b) / 8 * u * 2.2, y - (b - (b > 3 ? dn : 0)) * u], w = o.step ?? .62, fc = o.face ?? (L >= 0 ? 1 : -1), T = (a, b, ra, rb, d) => taper(at(...a), at(...b), ra * u, rb * u, h + d);
    if (o.kneel) { T([-.35, 4], [-.7, .4], .56, .42, -4); T([-.7, .4], [-2.3, .25], .36, .2, -6); T([.35, 4], [1.55, 1.9], .54, .36, 6); T([1.55, 1.9], [1.45, .3], .36, .2, 4); T([1.4, .15], [2.05, .1], .2, .15, 4); }
    else for (const [q, d] of [[-1, 0], [1, 4]]) { T([q * .36, 4], [q * w * .85, 2.15], .54, .33, d); T([q * w * .85, 2.15], [q * w * 1.02, .35], .36, .19, d); T([q * w * 1.02, .14], [q * w * 1.02 + fc * .55, .1], .2, .14, d); }
    if (o.coat) for (let i = 0; i < 7; i++) { const a = i / 3 - 1; if (Math.abs(a) < .2) continue; T([a * .55, 4.5], [a * 1.12, 2.35 + (i % 2) * .12], .3, .24, 12 + (i % 2) * 7); }
    T([0, 4.25], [0, 5.7], .66, .86, 8); T([-.62, 6], [.62, 6], .44, .44, 12); T([-.62, 4.35], [.62, 4.35], .16, .16, 22);
    if (o.coat) { T([-.1, 4.5], [-.4, 6.1], .1, .16, 38); T([.1, 4.5], [.4, 6.1], .1, .16, 38); } else { T([-.7, 5.9], [.5, 4.5], .1, .1, 34); T([.15, 4.6], [.35, 5.6], .12, .1, 30); }
    for (const [q, a] of [[-1, o.l ?? 15], [1, o.r ?? 20]]) { const t = a * Math.PI / 180, e = [q * (1.02 + Math.sin(t) * 1.45), 6 - Math.cos(t) * 1.45], t2 = t + (o.bend ?? .5), f = [e[0] + q * Math.sin(t2) * 1.25, e[1] - Math.cos(t2) * 1.25]; T([q * .98, 6.05], e, .38, .28, 24); T(e, f, .28, .19, 28); T(f, [f[0] + q * Math.sin(t2) * .2, f[1] - Math.cos(t2) * .2], .19, .14, 34); if (o.coat) T([q * .8, 6.32], [q * 1.2, 6.2], .2, .24, 46); }
    T([0, 6.4], [fc * .05, 6.95], .26, .26, 18); T([fc * .06, 7.22], [0, 7.52], .3, .42, 26); T([fc * .3, 7.32], [fc * .36, 7.24], .1, .1, 44); T([-fc * .22, 7.6], [-fc * .28, 7.2], .26, .16, 30);
    if (o.hat === 2) { T([-.95, 7.62], [0, 7.98], .14, .36, 44); T([.95, 7.62], [0, 7.98], .14, .36, 46); } else if (o.hat) { T([-.5, 7.78], [.5, 7.78], .1, .1, 48); T([-.2, 7.98], [.2, 7.98], .22, .22, 38); }
  };
  const ship = (x, y, s, h) => { flat([[x - s, y - s * .1], [x + s, y - s * .2], [x + s * .8, y + s * .28], [x - s * .85, y + s * .28]], h + 16); for (let i = -4; i < 5; i++) flat([[x + i * s * .18, y], [x + i * s * .18 + s * .07, y], [x + i * s * .18 + s * .07, y + s * .07], [x + i * s * .18, y + s * .07]], h + 2); for (const m of [-.55, 0, .5]) { limb([[x + m * s, y], [x + m * s, y - s * 1.6]], 3, h + 4); for (const t of [.35, .8, 1.2]) { const b = s * (.27 - t * .08), Y = y - s * t; for (let i = 0; i < 4; i++) flat([[x + m * s - b + i * 2, Y - s * .16 + i * 2], [x + m * s + b - i * 2, Y - s * .16 + i * 2], [x + m * s + b * 1.15 - i * 2, Y + s * .14 - i * 2], [x + m * s - b * 1.15 + i * 2, Y + s * .14 - i * 2]], h + 8 + i * 7); } } };
  const mast = (x, h) => { limb([[x, 470], [x, 0]], 13, h, 26); limb([[x - 200, 96], [x + 200, 74]], 7, h); for (let i = 0; i < 6; i++) limb([[x - 16 - i * 24, 330], [x - 4 - i * 4, 40]], 1.6, h - 2, 9); for (let j = 0; j < 9; j++) limb([[x - 26 - j * 1, 300 - j * 27], [x - 134 + j * 11.5, 304 - j * 27]], 1.3, h - 2, 9); };
  const gun = (x, y, s, h, d = 1) => { limb([[x, y], [x + d * s, y - s * .1]], s * .15, h); limb([[x + d * s * .9, y - s * .1], [x + d * s, y - s * .1]], s * .18, h + 6); limb([[x - d * s * .1, y + s * .24], [x + d * s * .5, y + s * .2]], s * .13, h - 6); for (const q of [0, .42]) limb([[x + d * s * q, y + s * .36], [x + d * s * q + .1, y + s * .36]], s * .13, h + 10); };
  const flag = (x, y, w, t, h) => { for (let i = 0; i < 9; i++) { const a = i * w / 9; limb([[x + a, y + Math.sin(i * .9) * 7], [x + a + 3, y + t + Math.sin(i * .9 + .5) * 9]], w / 15, h + Math.sin(i * 1.5) * 9, 14); } };
  const deck = (cap, size) => { flat([[0, 440], [Q, 440], [Q, Q], [0, Q]], 34); for (let i = 0; i < 5; i++) limb([[0, 446 + i * 5], [Q, 446 + i * 5]], 1, 30, 6); flat([[14, 474], [498, 474], [498, 504], [14, 504]], 62); g.fillStyle = grey(120); g.font = `600 ${size}px Georgia, 'Times New Roman', serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(cap, 256, 490, 470); };
  const crowd = (n, y, s, h, sd) => { for (let i = 0; i < n; i++) { const a = k.hash(i, sd), b = k.hash(i, sd + 9); man(24 + (i + .2 + a * .5) * 470 / n, y + b * 8, s * (.94 + b * .1), h, { l: 10 + a * 70, r: 10 + b * 80, lean: (a - .5) * .9, hat: b > .45 ? 1 : 0, bend: a }); } };
  const S = [
    () => { // south: the fall of Nelson, carried from the deck
      mast(330, 22); mast(96, 16); flag(356, 110, 120, 70, 24); crowd(9, 404, 196, 34, 3); deck('ENGLAND EXPECTS EVERY MAN WILL DO HIS DUTY', 19);
      man(70, 452, 238, 84, { coat: 1, hat: 2, r: 60, l: 20, lean: .5 }); man(446, 454, 236, 84, { l: 95, r: 25, lean: -.4, hat: 1 }); man(170, 450, 214, 88, { r: 62, lean: .9, step: 1 }); man(356, 452, 214, 88, { l: 62, lean: -.9, step: 1 });
      limb([[196, 336], [262, 350], [306, 344]], 22, 122); limb([[306, 344], [348, 372], [366, 410]], 13, 118); limb([[300, 352], [330, 388], [340, 424]], 13, 126); limb([[176, 318], [180, 318]], 15, 140, 40); limb([[226, 346], [236, 392]], 9, 140); man(262, 460, 170, 120, { kneel: 1, l: 70, r: 60 }); gun(398, 424, 84, 120); },
    () => { // east: Copenhagen, the letter to the Danes
      ship(110, 190, 86, 14); ship(300, 150, 66, 10); ship(436, 200, 78, 14); flag(196, 30, 90, 54, 16); crowd(8, 412, 192, 34, 21); deck('COPENHAGEN', 22);
      man(74, 454, 242, 86, { coat: 1, hat: 2, r: 30 }); man(168, 452, 230, 84, { l: 25, r: 58, lean: .3, hat: 1 }); man(262, 450, 236, 96, { coat: 1, hat: 2, l: 12, r: 48, lean: .6 }); flat([[286, 352], [410, 346], [418, 362], [282, 368]], 148); limb([[300, 366], [294, 452]], 7, 128); limb([[402, 362], [412, 450]], 7, 128); limb([[318, 346], [350, 344]], 7, 150); man(446, 454, 236, 86, { l: 72, r: 15, lean: -.4, coat: 1 }); man(362, 462, 170, 92, { kneel: 1, l: 60, r: 40 }); },
    () => { // north: the Nile, Nelson wounded in the head
      mast(180, 18); ship(420, 186, 88, 12); flag(204, 104, 110, 66, 22); crowd(9, 404, 194, 34, 41); deck('THE NILE', 22);
      man(256, 448, 248, 104, { coat: 1, l: 66, r: 66, lean: -.2, bend: .1 }); man(168, 452, 226, 90, { r: 70, lean: .7 }); man(346, 452, 226, 90, { l: 74, lean: -.7, hat: 1 }); man(72, 456, 200, 92, { kneel: 1, r: 100, l: 30 }); gun(420, 416, 92, 104, -1); man(462, 454, 232, 82, { coat: 1, hat: 2, l: 40 }); limb([[96, 462], [160, 456], [210, 464]], 17, 100); },
    () => { // west: Cape St Vincent, the surrendered swords
      ship(92, 170, 80, 12); mast(392, 20); flag(270, 60, 104, 60, 18); crowd(9, 406, 194, 34, 61); deck('CAPE ST VINCENT', 22);
      man(276, 448, 248, 106, { coat: 1, hat: 2, l: 52, r: 18 }); man(176, 454, 214, 98, { kneel: 1, r: 64, lean: .5, hat: 2 }); limb([[206, 340], [262, 316]], 4, 150, 26); man(82, 452, 236, 86, { coat: 1, hat: 2, r: 48, lean: .5 }); man(370, 452, 236, 86, { coat: 1, l: 24, r: 36, hat: 1 }); man(456, 454, 228, 84, { l: 34, lean: -.4 }); for (let i = 0; i < 5; i++) limb([[330 + i * 9, 456], [344 + i * 12, 372]], 3, 140, 20); },
  ];
  S.forEach((f, i) => { g.save(); g.beginPath(); g.rect(i % 2 * Q, (i >> 1) * Q, Q, Q); g.clip(); g.translate(i % 2 * Q, (i >> 1) * Q); f(); g.restore(); });
  const W = Q * 2, src = g.getImageData(0, 0, W, W).data, H = new Float32Array(W * W), out = g.createImageData(W, W), nm = g.createImageData(W, W), P = out.data, N = nm.data;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = y * W + x, a = x > 0 ? i - 1 : i, b = y > 0 ? i - W : i; H[i] = (src[i * 4] * 2 + src[a * 4] + src[b * 4]) / 4; }
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, h = H[i] + (k.hash(x & 63, y & 63) - .5) * 1.6, l = H[x > 0 ? i - 1 : i], r = H[x < W - 1 ? i + 1 : i], u = H[y > 0 ? i - W : i], d = H[y < W - 1 ? i + W : i], nx = (l - r) * .085, ny = (d - u) * .085, q = 1 / Math.sqrt(nx * nx + ny * ny + 1), j = i * 4;
    N[j] = (nx * q * .5 + .5) * 255; N[j + 1] = (ny * q * .5 + .5) * 255; N[j + 2] = (q * .5 + .5) * 255; N[j + 3] = 255;
    const f = x > 5 && y > 5 && x < W - 6 && y < W - 6 ? H[i - 6] + H[i + 6] + H[i - 6 * W] + H[i + 6 * W] - 4 * h : 0, t = Math.max(0, Math.min(1, .55 + h / 300 - f / 170)), v = Math.max(0, Math.min(1, .45 + f / 200 - h / 420)) * .6;
    P[j] = (44 + 60 * t) * (1 - v) + 60 * v; P[j + 1] = (37 + 50 * t) * (1 - v) + 70 * v; P[j + 2] = (28 + 38 * t) * (1 - v) + 59 * v; P[j + 3] = 255;
  }
  const tex = (d, srgb) => { const q = document.createElement('canvas'); q.width = q.height = W; q.getContext('2d').putImageData(d, 0, 0); const t = new k.THREE.CanvasTexture(q); if (srgb) t.colorSpace = k.THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const mat = new k.THREE.MeshStandardMaterial({ map: tex(out, true), normalMap: tex(nm), roughness: .5, metalness: .35 });
  mat.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .56) * uNight * .7 * clamp(.35 - dot(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz) * .9, 0., 1.);'); };
  mat.customProgramCacheKey = () => 'nelson-relief'; return relief = { mat, H, W };
}

export async function build(k, detail) {
  const far = detail > 0, { box, put, skin, shade, body, tube, torus, lathe, cyl, capsule, plate } = k, G = [], R = [];
  const tone = (h, f) => new k.THREE.Color(h).multiplyScalar(f).getHex();
  /** square moulding: profile [[half width, y], ...] going up; ends with a lid */
  const lb = (r, hex, ...p) => k.paint(new k.THREE.SphereGeometry(r, 8, 6), hex, ...p);
  const sq = (p, hex) => skin([...p, [0, p[p.length - 1][1]]].map(([w, y]) => [[-w, y, w], [w, y, w], [w, y, -w], [-w, y, -w]]), hex, { closeU: true, smooth: false });

  // ---- podium, steps and pedestal
  G.push(sq([[8.4, 0], [8.4, .3], [8.36, .34], [8.12, .34], [8.12, .42], [8.04, .5], [8.04, 1.38], [8.08, 1.42], [8.2, 1.5], [8.2, 1.66], [8.16, 1.7]], GRANITE));
  [[5.15, 1.7, .5], [4.78, 2.2, .5], [4.4, 2.7, .5], [4.02, 3.2, .5]].forEach(([w, y, h], i) => G.push(sq([[w - .05, y], [w - .05, y + h - .12], [w, y + h - .09], [w, y + h - .025], [w - .025, y + h]], tone(GR2, .97 + i % 2 * .05))));
  G.push(sq([[3.6, 3.7], [3.6, 4.42], [3.55, 4.5], [3.36, 4.6], [3.3, 4.7], [3.3, 4.86], [3.22, 5.0], [3.05, 5.1], [3.02, 5.24], [2.9, 5.32], [2.9, 11.5], [2.96, 11.56], [2.96, 11.68], [2.9, 11.74], [2.9, 12.1], [2.98, 12.16], [3.06, 12.32], [3.14, 12.36], [3.14, 12.5], [3.42, 12.66], [3.46, 12.7], [3.46, 12.96], [3.56, 13.08], [3.56, 13.16], [3.1, 13.28], [2.6, 13.34], [2.6, 13.9], [2.54, 14]], GR2));
  if (!far) for (let s = 0; s < 4; s++) for (let i = 0; i < 15; i++) G.push(put(box(.2, .15, .16, GR2, (i - 7) * .425, 12.43, 3.2), { rot: [0, s * Math.PI / 2, 0] })); // dentils under the cornice

  // ---- reliefs, each in a moulded granite frame with a bronze lip
  const PW = 4.7, PH = 5.3, Y0 = 5.75, rm = reliefMap(k), order = [0, 1, 2, 3]; // turning about y: +z south, +x east, -z north, -x west
  for (const s of order) {
    const turn = { rot: [0, s * Math.PI / 2, 0] }, n = far ? 1 : 34, g = new k.THREE.PlaneGeometry(PW, PH, n, n), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const u = uv.getX(i), v = uv.getY(i), X = Math.min(rm.W - 1, Math.round((u * .998 + .001 + s % 2) * Q)), Y = Math.min(rm.W - 1, Math.round(((1 - v) * .998 + .001 + (s >> 1)) * Q)); p.setXYZ(i, p.getX(i), p.getY(i) + Y0 + PH / 2, 2.93 + (far ? .05 : rm.H[Y * rm.W + X] / 255 * .26)); uv.setXY(i, (u * .996 + .002 + s % 2) / 2, 1 - ((1 - v) * .996 + .002 + (s >> 1)) / 2); }
    g.computeVertexNormals(); const q = g.toNonIndexed(); R.push(put(q, turn));
    const fr = (w, h, t, d, hex) => { const a = w / 2, y = Y0 + PH / 2, o = [[-a - t, -h / 2 - t], [a + t, -h / 2 - t], [a + t, h / 2 + t], [-a - t, h / 2 + t]], i = [[-a, -h / 2], [a, -h / 2], [a, h / 2], [-a, h / 2]]; return put(put(plate(o, d, hex, [i], .02), { at: [0, y, 2.9 + d / 2 - .02] }), turn); };
    if (!far) G.push(fr(PW, PH, .1, .24, tone(BRONZE, .8)), fr(PW + .2, PH + .2, .13, .15, GRANITE));
  }

  // ---- column: plinth, attic base, fluted shaft of granite drums
  G.push(sq([[2.12, 14], [2.12, 14.5], [2.08, 14.55]], GR2));
  const seg = far ? 20 : 56, tor = (r, R0, y, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + i / n * Math.PI; return [R0 + Math.cos(a) * r, y + r + Math.sin(a) * r]; });
  G.push(lathe([...tor(.2, 1.86, 14.55), [1.8, 14.96], [1.7, 15.04], [1.68, 15.14], [1.76, 15.22], ...tor(.13, 1.7, 15.24), [1.66, 15.52], [1.58, 15.58], [1.55, 15.7]], GR2, seg));
  const y0 = 15.7, y1 = 40.35, nd = far ? 2 : 17, F = far ? 24 : 24, prof = far ? [[0, 0], [.55, 1]] : [[0, 0], [.17, 0], [.24, .52], [.38, .9], [.585, 1], [.79, .9], [.93, .52]];
  const rad = y => { const t = (y - y0) / (y1 - y0); return 1.53 - .06 * t - .19 * t * t; }, ring = y => { const e = Math.min(y - y0, y1 - y), d = e < .02 ? 0 : e < .32 ? Math.sqrt(1 - (1 - e / .32) ** 2) : 1, r = rad(y) + (e < .1 ? .04 * (1 - e / .1) : 0); return Array.from({ length: F * prof.length }, (_, i) => { const [u, q] = prof[i % prof.length], a = (Math.floor(i / prof.length) + u) / F * TAU, s = r - q * .125 * d; return [Math.sin(a) * s, y, Math.cos(a) * s]; }); };
  const ys = [y0, y0 + .1, y0 + .2, y0 + .32]; for (let i = 1; i < nd; i++) { const y = y0 + (y1 - y0) * i / nd; ys.push(y - .02, y + .02); } ys.push(y1 - .32, y1 - .2, y1 - .1, y1);
  const shaft = skin(ys.map(ring), GR2, { closeU: true }), sp = shaft.attributes.position, sc = shaft.attributes.color;
  for (let i = 0; i < sp.count; i += 3) { const m = (sp.getY(i) + sp.getY(i + 1) + sp.getY(i + 2)) / 3, d = (m - y0) / (y1 - y0) * nd, joint = !far && Math.abs(d - Math.round(d)) < .012 && d > .5 && d < nd - .5, f = joint ? .62 : .95 + k.hash(Math.floor(d), 5) * .11; for (let j = 0; j < 3; j++) { const v = i + j, r = Math.hypot(sp.getX(v), sp.getZ(v)), g = f * (r < rad(sp.getY(v)) - .08 ? .8 : 1); sc.setXYZ(v, sc.getX(v) * g, sc.getY(v) * g, sc.getZ(v) * g); } } G.push(shaft);
  G.push(lathe([...tor(.09, 1.33, 40.35, 5), [1.3, 40.56]], BRONZE, seg));

  // ---- the bronze Corinthian capital, cast from old guns
  const cy = 40.5, BR = tone(BRONZE, .92), bell = y => 1.24 + .06 * y + .42 * Math.max(0, (y - 1.6) / 1.3) ** 2;
  G.push(lathe([[1.24, cy], [1.28, cy + .8], [1.34, cy + 1.6], [1.46, cy + 2.3], [1.7, cy + 2.82], [1.78, cy + 2.88], [1.7, cy + 2.94]], tone(BRONZE, .38), seg));
  const leaf = (h, w, out, hex) => { const nr = far ? 4 : 11, nc = far ? 2 : 8, rows = [], back = []; for (let i = 0; i <= nr; i++) { const t = i / nr, v = Math.max(0, (t - .72) / .28), y = t < .72 ? t / .72 * h : h + Math.sin(v * 2.5) * .17 - v * v * .16, z = bell(Math.min(y, h)) + .05 + out * (.32 * t * t + .68 * (t < .5 ? 0 : (t - .5) / .5) ** 1.6), lobe = far ? 1 : .8 + .2 * Math.abs(Math.cos(t * Math.PI * 4)), W = w * lobe * (t < .5 ? .62 + t * .76 : Math.sqrt(Math.max(.04, 1 - ((t - .5) / .53) ** 2))), r = [], b = []; for (let j = 0; j <= nc; j++) { const u = j / nc * 2 - 1, q = z + (1 - Math.abs(u)) * .13 * (1 - v * .5) + (j % 2 ? -.03 : .025), x = u * W / 2, dy = cy + y - Math.abs(u) * .1 * v; r.push([x, dy, q]); b.push([x, dy - .05 * v, q - .06]); } rows.push(r); back.push(b.reverse()); } const g = [skin(rows, hex)]; if (!far) g.push(skin(back, tone(hex, .6))); return shade(k.merge(g), (x, y, z, c) => c.multiplyScalar(.5 + .75 * Math.min(1, Math.max(0, (z - bell(y - cy)) * 2)))); };
  G.push(k.around(8, 0, () => leaf(1.8, .98, .5, BR), Math.PI / 8), k.around(8, 0, () => leaf(1.0, 1.0, .5, tone(BRONZE, 1.06))));
  if (!far) {
    const spiral = (cx, cyy, r, dir, n = 22) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = Math.PI * (1 - t * 3.6), q = r * (1 - t * .82); return [cx + dir * Math.cos(a) * q, cyy + Math.sin(a) * q]; });
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { // corner volutes in pairs, meeting under the horns of the abacus, and small ones at the middle of each side
      const stalk = [[1.0, 1.5], [1.2, 2.1]], P = [...stalk.map(([x, y]) => [x + .32, y]), ...spiral(2.06, 2.42, .34, 1)]; G.push(put(tube(P.map(([x, y], j) => [s * (.42 * (1 - Math.min(1, j / 7)) + .1), cy + y, x]), .085, BR, 34, 5), { rot: [0, Math.PI / 4 + i * Math.PI / 2, 0] }));
      G.push(put(tube([[.62, 1.6], [.56, 2.15], ...spiral(.24, 2.36, .22, 1, 14).map(([x, y]) => [x, y])].map(([x, y]) => [s * x, cy + y, 1.52 + Math.max(0, y - 1.9) * .32]), .055, BR, 24, 5), { rot: [0, i * Math.PI / 2, 0] }));
    }
    for (let i = 0; i < 4; i++) G.push(put([lb(.13, tone(BRONZE, 1.1), 0, cy + 3.18, 1.8), ...Array.from({ length: 6 }, (_, j) => put(lb(.13, BRONZE).scale(.75, 1.3, .5).translate(0, .19, 0), { rot: [0, 0, j * TAU / 6], at: [0, cy + 3.18, 1.7] }))], { rot: [0, i * Math.PI / 2, 0] }));
  }
  const ab = o => { const p = []; for (let s = 0; s < 4; s++) { const a = s * Math.PI / 2, c = Math.cos(a), S = Math.sin(a), n = far ? 3 : 10, w = 2.0 + o; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, x = u * (w - .16), z = w - (1 - u * u) * .42; p.push([x * c + z * S, z * c - x * S]); } } return p; };
  const abac = []; [[-.12, 2.94], [-.08, 3.1], [.02, 3.16], [.02, 3.24], [.12, 3.34], [.12, 3.46]].forEach(([o, y]) => abac.push(ab(o).map(([x, z]) => [x, cy + y, z]))); abac.unshift(ab(0).map(() => [0, cy + 2.94, 0])); abac.push(ab(0).map(() => [0, cy + 3.46, 0])); G.push(skin(abac, tone(BRONZE, 1.02), { closeU: true, smooth: false }));

  // ---- drum and domed block that carry the statue
  G.push(lathe([[1.62, 43.96], [1.62, 44.2], [1.5, 44.3], [1.36, 44.36], [1.34, 45.3], [1.42, 45.36], [1.48, 45.5], [1.48, 45.58], [1.3, 45.7], [1.06, 45.8], [1.06, 46.1], [0, 46.1]], tone(SAND, .9), far ? 16 : 40));

  // ---- Nelson, modelled as a man 1.75 m tall facing +z, then scaled up to 5.5 m with his hat
  const N = [], n8 = far ? 6 : 12, C1 = SAND, C2 = tone(SAND, .9), rings = (l, h = C1, s = n8) => N.push(body(l.map(([x, y, z, a, b]) => ({ at: [x, y, z], r: [a, b ?? a] })), h, s));
  for (const [s, f] of [[-1, 0], [1, .08]]) { rings([[s * .1, .05, f - .02, .044, .05], [s * .1, .13, f - .02, .044, .05], [s * .102, .24, f - .024, .056, .064], [s * .103, .34, f - .022, .066, .074], [s * .1, .43, f * .9 - .008, .064, .071], [s * .098, .5, f * .82 + .004, .068, .074], [s * .096, .58, f * .7 + .006, .073, .08], [s * .092, .72, f * .45, .083, .095], [s * .085, .94, 0, .1, .118]]); rings([[s * .1, .05, f - .085, .03, .036], [s * .1, .05, f - .05, .05, .05], [s * .108, .055, f + .03, .05, .05], [s * .116, .04, f + .1, .052, .036], [s * .122, .03, f + .165, .028, .022]], C2, far ? 5 : 9); }
  rings([[0, .84, 0, .165, .13], [0, .98, 0, .168, .128], [0, 1.1, .01, .165, .13], [0, 1.24, .02, .195, .145], [0, 1.36, .01, .205, .135], [0, 1.44, -.005, .165, .1], [0, 1.48, -.01, .08, .075]]); // body and waistcoat
  // coat: open at the front, cut away to long tails behind
  { const cols = far ? 8 : 26, mk = o => { const L = [[1.45, .2, .115, .2], [1.36, .218, .16, .3], [1.22, .212, .172, .34], [1.06, .2, .162, .42], [.94, .214, .172, .55], [.78, .236, .195, .8], [.6, .256, .215, 1.05], [.4, .272, .232, 1.2]].reverse(); return L.map(([y, rx, rz, gap]) => Array.from({ length: cols + 1 }, (_, j) => { const a = gap + (TAU - gap * 2) * j / cols, w = y < 1 ? Math.sin(a * 9) * .012 * (1 - y) * 2 : 0; return [Math.sin(a) * (rx + w - o), y, Math.cos(a) * (rz + w - o)]; })); }; N.push(skin(mk(0), C1), skin(mk(.022).map(r => r.reverse()), tone(SAND, .7))); }
  // left arm (his) down to the sword; empty right sleeve pinned across the breast
  rings([[.17, 1.42, -.01, .06], [.225, 1.375, -.01, .073], [.268, 1.25, -.03, .066], [.302, 1.12, -.035, .06], [.296, 1.03, .04, .058], [.272, .965, .12, .066], [.268, .955, .137, .058]]); rings([[.268, .955, .13, .042], [.256, .93, .175, .05, .038], [.245, .905, .2, .034]], C2, 8);
  rings([[-.17, 1.42, -.01, .06], [-.225, 1.375, -.01, .073], [-.272, 1.25, 0, .066], [-.288, 1.13, .05, .062], [-.2, 1.105, .14, .062], [-.09, 1.16, .185, .056], [.01, 1.215, .195, .046]]);
  N.push(k.rod([.25, .9, .2], [.285, .03, .27], .014, C2, .02, 6), k.rod([.19, .885, .19], [.31, .885, .22], .012, C2), lb(.028, C2, .25, .955, .2));
  if (!far) { // epaulettes, lapels, collar, orders and buttons
    for (const s of [-1, 1]) { N.push(put(lathe([[.082, -.06], [.088, -.01], [.07, .022], [0, .034]], tone(SAND, 1.06), 12), { at: [s * .205, 1.445, -.01], rot: [0, 0, -s * .3], scale: [1, .75, .95] })); N.push(put(plate([[0, 0], [.075, .04], [.085, .2], [.03, .3], [0, .27]], .03, tone(SAND, 1.05), [], .006), { at: [s * .055, 1.13, .158], rot: [-.12, s * .4, 0], scale: [s, 1, 1] })); for (let i = 0; i < 5; i++) N.push(lb(.011, C2).translate(s * .1, 1.17 + i * .05, .178 - i * .006)); }
    for (const [x, y] of [[.115, 1.29], [.12, 1.2], [.075, 1.24]]) N.push(put(cyl(.032, .032, .02, tone(SAND, 1.12), 8), { at: [x, y, .182], rot: [Math.PI / 2, 0, 0] }));
    N.push(put(k.torus(.17, .02, C2), { at: [-.02, 1.2, .02], rot: [1.25, .62, 0], scale: [1.18, 1.35, 1] }));
  }
  rings([[0, 1.38, -.01, .13, .105], [0, 1.45, -.012, .098, .096], [0, 1.52, -.015, .09, .092]], tone(SAND, 1.03)); // high collar
  const h0 = N.length;
  rings([[0, 1.45, 0, .06], [0, 1.5, .02, .056, .078], [0, 1.535, .02, .075, .092], [0, 1.6, .014, .087, .102], [0, 1.67, .004, .088, .106], [0, 1.74, -.004, .078, .094], [0, 1.79, -.006, .04, .05]], C1, far ? 6 : 14);
  if (!far) { N.push(k.rod([0, 1.655, .1], [0, 1.6, .13], .01, C1, .018, 6), box(.1, .014, .02, C1, 0, 1.664, .098, .2), box(.044, .008, .012, tone(SAND, .84), 0, 1.574, .103), lb(.022, C1, 0, 1.53, .068), box(.03, .01, .014, C1, 0, 1.585, .104)); for (const s of [-1, 1]) N.push(lb(.012, tone(SAND, .74), s * .034, 1.643, .094), lb(.04, C2, s * .08, 1.65, -.01), lb(.03, C2, s * .086, 1.61, .0)); N.push(k.capsule([0, 1.6, -.1], [0, 1.44, -.13], .024, C2)); }
  // cocked hat, worn athwart
  const hat0 = N.length; { const up = [[-.27, -.05], [-.2, -.045], [-.1, -.005], [0, .008], [.1, -.005], [.2, -.045], [.27, -.05], [.245, .02], [.16, .09], [.07, .14], [0, .152], [-.07, .14], [-.16, .09], [-.245, .02]]; N.push(put(plate(up, .035, C2, [], .008), { at: [0, 1.69, .085], rot: [-.13, 0, 0] }), put(plate(up.map(([x, y]) => [x, y * 1.15]), .035, C2, [], .008), { at: [0, 1.69, -.09], rot: [.15, 0, 0] })); rings([[-.262, 1.66, 0, .02, .07], [-.24, 1.665, 0, .032, .09], [-.13, 1.715, 0, .062, .1], [0, 1.755, 0, .078, .1], [.13, 1.715, 0, .062, .1], [.24, 1.665, 0, .032, .09], [.262, 1.66, 0, .02, .07]], C2, 8); if (!far) N.push(put(cyl(.034, .034, .02, C1, 10), { at: [-.075, 1.76, .096], rot: [Math.PI / 2 - .13, 0, 0] })); }
  for (const q of N.slice(hat0).flat()) put(q, { scale: [.86, 1, 1] });
  for (const q of N.slice(h0).flat()) put(q, { at: [0, -1.5 * .14, -.004], scale: 1.14 });
  // coil of ship's rope behind him
  if (!far) for (let i = 0; i < 5; i++) N.push(put(new k.THREE.TorusGeometry(1, .2, 6, 18), { at: [.02, .045 + i * .075, -.24], rot: [Math.PI / 2, 0, i], scale: [.19 - i * .006, .19 - i * .006, .2] })); 
  const fix = N.map(q => { if (!q.attributes.color) q = k.paint ? k.paint(q, C2) : q; return q; });
  const lift = put(fix, { at: [0, 46.08, 0], scale: 2.92 }); G.push(sq([[.86, 46.08], [.86, 46.16]], C2)); for (const q of lift) shade(q, (x, y, z, c) => c.multiplyScalar(.86 + .2 * Math.min(1, (y - 46) / 4))); G.push(lift);

  // ---- lions on their plinths, looking out from the four corners
  const joints = { base: { at: [2.1, 0, -1.8], rot: [0, .269, 0], extra: [] } }, LY = 2.95;
  const lion = await k.scan(far ? 'nelson_lion_far' : 'nelson_lion', { rough: .5, metal: .4, color: (x, y, z, c) => { const l = Math.min(1, (c.r + c.g + c.b) / 3 * 1.5), e = Math.max(0, 1 - y * 1.2) * .25; c.setRGB(.05 + l * .2, .044 + l * .182, .036 + l * .15).multiplyScalar(1 - e); } });
  for (const p of lion) { p.mat.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .6) * uNight * .22 * clamp(.3 + dot(normal, normalize(vec3(-.5, .7, .5))) * .8, 0., 1.);'); }; p.mat.customProgramCacheKey = () => 'nelson-lion'; }
  for (let i = 0; i < 4; i++) {
    const f = Math.PI / 4 + i * Math.PI / 2, bar = (pr, w, z1, hex) => put(skin([...pr, [-w, pr[pr.length - 1][1]]].map(([o, y]) => { const e = Math.max(w + o, 0), z = o === -w ? z1 : z1 + o, b = 7; return [[-e, y, z], [e, y, z], [e, y, b], [-e, y, b]]; }), hex, { closeU: true, smooth: false }), { rot: [0, f, 0] });
    G.push(bar([[.2, 0], [.2, .3], [.16, .34], [.1, .34], [.1, .42], [.02, .5], [0, .52], [0, 2.42], [.04, 2.48], [.07, 2.56], [.15, 2.62], [.16, 2.66], [.16, 2.82], [.13, 2.86], [.02, 2.9]], 1.4, 16.3, GRANITE));
    G.push(put(k.rbox(2.36, .12, 6.25, .02, tone(BRONZE, .55), 0, 2.94, 13.08), { rot: [0, f, 0] }));
    joints['lion' + i] = { at: [Math.sin(f) * 13.08, LY - .03, Math.cos(f) * 13.08], rot: [0, f, 0], parent: 'base', extra: lion };
  }
  const flatG = G.flat(4).map(g => g.index ? g.toNonIndexed() : g), dirt = g => shade(g, (x, y, z, c) => { if (y < 1.2) c.multiplyScalar(.8 + y / 1.2 * .2); });
  joints.base.extra.push({ geo: dirt(k.merge(flatG)), mat: graniteMat(k) }, { geo: k.merge(R), mat: rm.mat });
  return { parts: {}, joints };
}
