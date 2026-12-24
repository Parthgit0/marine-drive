// Westminster Cathedral. Everything stands in one turned joint ("base"): inside it the nave runs along z, the west front faces +z and x=0 is the axis.
const TURN = Math.PI + .5633, OX = 6.26, OZ = -3.95, W = ([x, z]) => [OX + x * Math.cos(TURN) + z * Math.sin(TURN), OZ - x * Math.sin(TURN) + z * Math.cos(TURN)];
export const meta = {
  id: 'westminster_cathedral', name: 'Westminster Cathedral',
  about: 'Built from about twelve million bricks. High up inside, the domes are still bare, waiting for mosaics that were never made.',
  kind: 'landmark', at: [51.4959, -0.1396],
  replaces: [27891, 28663, 28673, 28660, 28669, 28670, 28672, 28661, 34547, 34548, 28662, 28665, 28666],
  solid: [[[-7.8, 37.1], [7.8, 37.1], [7.8, 34.7], [13.2, 34.7], [13.2, 31.2], [22.7, 31.2], [22.7, -43], [12.4, -50], [-12.4, -50], [-13.4, 34.7], [-7.8, 34.7]].map(W), [[-22.5, 16.6], [-22.5, 22], [-24.3, 22], [-24.3, 16.6]].map(W)],
};
const BR = 0x9d6249, BR2 = 0x8d553f, ST = 0xc6bca6, ST2 = 0xb0a792, GRAN = 0x85817d, LEAD = 0x87928e, SLATE = 0x59606a, DARK = 0x1c1e20, GLASS = 0x2c363c, OAK = 0x4a2f20, PI = Math.PI;

// ---- walls: brick laced with Portland stone. The stripes run level round the whole church, so the shader draws them from the height; uv.x says which pattern a wall wears:
// 0 as painted (voussoirs, dressings), 1 body of the church, 2 close stripes (front, turrets), 3 campanile shaft, 4 brick only, 5 leaded glass
let wallMat;
function bands(k) {
  if (wallMat) return wallMat;
  const m = wallMat = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wP, wN; varying float wS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwP = position; wN = normal; wS = uv.x;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 wP, wN; varying float wS; uniform float uNight;
float wh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float wn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(wh(i), wh(i + vec3(1,0,0)), f.x), mix(wh(i + vec3(0,1,0)), wh(i + vec3(1,1,0)), f.x), f.y), mix(mix(wh(i + vec3(0,0,1)), wh(i + vec3(1,0,1)), f.x), mix(wh(i + vec3(0,1,1)), wh(i + vec3(1,1,1)), f.x), f.y), f.z); }
float area(float y, float P, float b) { return floor(y / P) * b + min(fract(y / P) * P, b); }
float stripe(float y, float P, float b, float w) { return clamp((area(y + w * .5, P, b) - area(y - w * .5, P, b)) / w, 0., 1.); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 N = normalize(wN); float y = wP.y, w = max(fwidth(y), .004), u = abs(N.x) > abs(N.z) ? wP.z : wP.x, st = 0.; bool wall = abs(N.y) < .6 && wS < 4.5;
  if (wall) { if (wS > .5 && wS < 1.5) st = stripe(y - 1.7, 1.5, .3, w); else if (wS > 1.5 && wS < 2.5) st = stripe(y - .55, .9, .36, w); else if (wS > 2.5 && wS < 3.5) st = max(stripe(y - 1.7, 3., .3, w), stripe(y - 2.45, 3., .3, w)); }
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.545, .49, .375), st);
  if (wall && wS > .5) {
    float c = floor(y / .075), v = clamp(1. - w / .075 * 1.4, 0., 1.); vec2 q = vec2(u / .225 + mod(c, 2.) * .5, y / .075), f = fract(q); float j = min(min(f.x, 1. - f.x) * .225, min(f.y, 1. - f.y) * .075);
    float b = (1. - st); diffuseColor.rgb *= 1. + (wh(vec3(floor(q), 1.)) - .5) * .4 * v * b; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .38, .32), (1. - smoothstep(.003, .008, j)) * .55 * v * b);
    diffuseColor.rgb *= 1. + (wh(vec3(floor(u / .9 + floor(y / 1.5) * .37), floor(y / .3), 5.)) - .5) * .12;
    float sj = fract(u / .95 + floor(y / .9) * .5); diffuseColor.rgb *= 1. - st * (1. - smoothstep(.004, .012, min(sj, 1. - sj))) * .35 * clamp(1. - fwidth(u) * 30., 0., 1.);
  }
  float big = wn(wP * .35) * .6 + wn(wP * 1.7) * .4, run = wn(vec3(wP.x * 2.6, y * .16, wP.z * 2.6)); diffuseColor.rgb *= .8 + big * .36; if (wall) diffuseColor.rgb *= .86 + run * .26;
  if (wS > 4.5) { vec2 g = floor(vec2(u / .24, y / .3)); diffuseColor.rgb = vColor.rgb * (.55 + .9 * wh(vec3(g, 2.))); }
  if (N.y > .7) diffuseColor.rgb *= .72; diffuseColor.rgb *= .82 + .18 * smoothstep(0., 2.2, y); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (wS > 4.5) roughnessFactor = .16;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { vec3 N = normalize(wN); float front = max(0., N.z) * smoothstep(14., 34., wP.z), up = max(abs(N.x), abs(N.z)), tw = step(wP.x, -13.) * step(21., wP.z);
  float door = step(abs(wP.x), 5.1) * step(wP.y, 12.4) * step(33.6, wP.z) * step(wP.z, 36.9), e = front * (.34 * exp(-wP.y * .05) + .05) + door * (.1 + .16 * max(0., -N.y) + .1 * abs(N.x)) + tw * up * (.1 + .3 * smoothstep(54., 66., wP.y)) + .025 * up; if (wS > 4.5) totalEmissiveRadiance += vec3(1., .66, .32) * uNight * .34 * (.55 + .45 * wn(vec3(wP.x * .7, wP.y * .5, wP.z * .7))) * (.8 + .4 * wh(floor(wP * 3.3))); else totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .78, .52) * e * uNight * 1.1; }`);
  };
  m.customProgramCacheKey = () => 'westcath-bands'; m.name = 'bands'; return m;
}

// ---- the mosaic over the great door (Robert Anning Bell, 1916): Christ enthroned, Mary and Joseph beside him, St Peter and St Edward kneeling, on a white ground
function mosaic(g, w, h) {
  const S = w / 2048, L = Math.PI * 2; g.save(); g.scale(S, S); g.fillStyle = '#d9d4c3'; g.fillRect(0, 0, 2048, 1024); g.lineJoin = g.lineCap = 'round';
  const path = (p, f, s, lw = 5) => { g.beginPath(); p.forEach((q, i) => i ? (q.length > 2 ? g.quadraticCurveTo(...q) : g.lineTo(...q)) : g.moveTo(...q)); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
  const line = (p, s, lw) => { g.beginPath(); p.forEach((q, i) => i ? (q.length > 2 ? g.quadraticCurveTo(...q) : g.lineTo(...q)) : g.moveTo(...q)); g.strokeStyle = s; g.lineWidth = lw; g.stroke(); };
  const disc = (x, y, r, f, s, lw = 5) => { g.beginPath(); g.arc(x, y, r, 0, L); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
  // borders following the arch, and the green ground the saints stand on
  for (const [r, c, lw] of [[1006, '#b08a34', 30], [972, '#7c2a22', 22], [944, '#2f5266', 16]]) { g.beginPath(); g.arc(1024, 1024, r, Math.PI, L); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }
  for (let i = 1; i < 44; i++) { const a = Math.PI + i / 44 * Math.PI; disc(1024 + Math.cos(a) * 972, 1024 + Math.sin(a) * 972, 7, '#d8b45a'); }
  path([[60, 1024], [60, 930], [1024, 900, 1988, 930], [1988, 1024]], '#71835c'); g.fillStyle = '#b08a34'; g.fillRect(0, 988, 2048, 36);
  const halo = (x, y, r, cross) => { disc(x, y, r, '#cfa445', '#8a5f20', 7); disc(x, y, r * .82, '#dcb95c'); if (cross) { g.fillStyle = '#9c2f25'; g.fillRect(x - 11, y - r + 6, 22, r); g.fillRect(x - r + 6, y - 11, r * 2 - 12, 22); } };
  const head = (x, y, r, hair, beard, turn = 0) => { g.save(); g.translate(x, y); path([[-r * .95, r * .9], [-r * 1.2, -r * 1.3, 0, -r * 1.25], [r * 1.2, -r * 1.3, r * .95, r * .9]], hair); g.beginPath(); g.ellipse(turn * r * .15, 0, r * .68, r * .92, 0, 0, L); g.fillStyle = '#d2a582'; g.fill(); if (beard) path([[-r * .66 + turn * 5, r * .2], [-r * .5, r * 1.45, turn * 8, r * 1.5], [r * .5, r * 1.45, r * .66 + turn * 5, r * .2], [r * .2, r * .55, turn * 6, r * .42], [-r * .2, r * .55, -r * .66 + turn * 5, r * .2]], beard);
    g.fillStyle = '#3a2418'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * r * .27 + turn * r * .2, -r * .08, r * .1, r * .07, 0, 0, L); g.fill(); g.fillRect(s * r * .27 + turn * r * .2 - r * .15, -r * .27, r * .3, r * .06); } g.fillRect(turn * r * .24 - r * .04, -r * .05, r * .08, r * .3); g.fillStyle = '#9b4a3a'; g.fillRect(turn * r * .22 - r * .14, r * .42, r * .28, r * .07); g.restore(); };
  // throne
  path([[800, 960], [800, 470], [1024, 380, 1248, 470], [1248, 960]], '#c79a3e', '#7a4e1c', 8); path([[836, 960], [836, 500], [1024, 425, 1212, 500], [1212, 960]], '#8d2f28'); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { disc(1024 + s * 206, 540 + i * 74, 12, i % 2 ? '#2f6a5a' : '#2f4f86', '#7a4e1c', 3); } path([[760, 960], [780, 900], [1268, 900], [1288, 960]], '#b98c36', '#7a4e1c', 6);
  // Christ
  halo(1024, 300, 104, true); path([[930, 420], [1024, 380, 1118, 420], [1170, 640, 1176, 700], [1160, 900, 1130, 930], [918, 930], [888, 900, 872, 700], [878, 640, 930, 420]], '#ece6d6', '#8b8573', 6);
  path([[1118, 420], [1190, 560, 1182, 720], [1120, 800, 1010, 760], [900, 730, 884, 800], [880, 880, 940, 926], [1120, 926], [1178, 860, 1184, 700], [1190, 520, 1118, 420]], '#b23a2c', '#6d1c17', 6); path([[1040, 392], [1118, 420], [1120, 600, 1050, 740], [990, 740], [1080, 560, 1040, 392]], '#a43327');
  for (const p of [[[930, 800], [990, 840, 1000, 920]], [[990, 780], [1060, 830, 1064, 922]], [[1070, 770], [1130, 820, 1118, 922]], [[1130, 520], [1150, 640, 1120, 740]]]) line(p, '#6d1c17', 6); for (const p of [[[960, 440], [950, 580, 960, 720]], [[1000, 430], [1004, 560, 990, 720]]]) line(p, '#a8a08a', 5); line([[930, 926], [1130, 926]], '#d2a94a', 10); disc(985, 944, 20, '#d2a582'); disc(1062, 944, 20, '#d2a582');
  head(1024, 306, 56, '#5a341f', '#6a3e24'); path([[914, 470], [850, 520, 838, 430], [826, 400], [862, 396], [900, 440, 950, 440]], '#ece6d6', '#8b8573', 5); disc(842, 384, 24, '#d2a582'); g.fillStyle = '#d2a582'; g.fillRect(836, 336, 10, 40); g.fillRect(850, 338, 10, 40);
  g.fillStyle = '#7a4e1c'; g.fillRect(1078, 556, 156, 124); g.fillStyle = '#efe9d8'; g.fillRect(1086, 562, 68, 112); g.fillRect(1158, 562, 68, 112); g.fillStyle = '#4a2a1a'; g.font = 'bold 21px Georgia, serif'; g.textAlign = 'center'; ['EGO', 'SVM', 'OSTI', 'VM'].forEach((t, i) => g.fillText(t, 1120, 586 + i * 26)); ['PER', 'ME', 'SALV', 'ABIT'].forEach((t, i) => g.fillText(t, 1192, 586 + i * 26));
  // standing saints: Mary in blue, Joseph in brown with the lily
  const stand = (x, s, robe, dark, under, hair, beard, veil) => { halo(x, 424, 84); path([[x - 74, 520], [x, 480, x + 74, 520], [x + 108, 720, x + 96, 944], [x - 96, 944], [x - 108, 720, x - 74, 520]], under, dark, 5); path([[x - 74, 520], [x, 480, x + 74, 520], [x + 118, 740, x + 100, 930], [x + 44, 936], [x + 40, 720, x, 640], [x - 40, 720, x - 44, 936], [x - 100, 930], [x - 118, 740, x - 74, 520]], robe, dark, 6); for (const d of [-78, -58, 58, 78]) line([[x + d * .7, 560], [x + d * 1.1, 740, x + d, 920]], dark, 5); for (const d of [-20, 0, 20]) line([[x + d * .3, 700], [x + d, 820, x + d, 930]], dark, 4); head(x, 428, 44, hair, beard, s); if (veil) { line([[x - 46, 500], [x - 66, 380, x, 372], [x + 66, 380, x + 46, 500]], veil, 24); } path([[x - 20, 600], [x + s * 10, 540, x + s * 26, 596], [x + s * 12, 640]], '#d2a582'); };
  stand(660, 1, '#2c4f8c', '#182f5c', '#b9c4cf', '#2c4f8c', null, '#2c4f8c'); stand(1388, -1, '#8b5a34', '#4f2f1a', '#5f7a52', '#6b5a48', '#8b7a66'); line([[1300, 900], [1310, 640, 1296, 470]], '#4d6b3c', 8); for (const [x, y] of [[1296, 460], [1274, 492], [1318, 500], [1286, 530]]) { disc(x, y, 17, '#f5f1e6', '#a9a28c', 4); disc(x, y, 5, '#d8b45a'); }
  // kneeling: Peter with the keys on the left, Edward crowned on the right
  const kneel = (x, s, robe, dark, trim, hair, beard) => { const X = d => x + d * s; halo(X(30), 600, 76); path([[X(-40), 690], [X(40), 640, X(86), 700], [X(110), 800, X(96), 850], [X(170), 900, X(160), 952], [X(-190), 952], [X(-150), 860, X(-90), 830], [X(-70), 740, X(-40), 690]], robe, dark, 6); line([[X(-178), 940], [X(150), 940]], trim, 14); for (const p of [[[X(-30), 720], [X(-40), 840, X(-120), 930]], [[X(10), 720], [X(10), 860, X(-40), 930]], [[X(50), 720], [X(70), 860, X(40), 930]]]) line(p, dark, 5); line([[X(20), 740], [X(90), 790, X(140), 730]], dark, 40); line([[X(20), 738], [X(90), 786, X(140), 728]], robe, 30); disc(X(148), 716, 18, '#d2a582'); head(X(30), 604, 40, hair, beard, s); };
  kneel(400, 1, '#c99a3a', '#7a4e1c', '#8d2f28', '#c9c4b8', '#d8d4c9'); g.strokeStyle = '#8a5f20'; for (const [a, c] of [[-.35, '#cfa445'], [.25, '#b9bcc0']]) { g.save(); g.translate(556, 700); g.rotate(a); g.strokeStyle = c; g.lineWidth = 11; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -110); g.stroke(); g.beginPath(); g.arc(0, 16, 17, 0, L); g.stroke(); g.fillStyle = c; g.fillRect(0, -112, 34, 12); g.fillRect(0, -88, 28, 12); g.restore(); }
  kneel(1648, -1, '#7c2f58', '#43152f', '#d8b45a', '#a88a5a', '#b99a68'); path([[1580, 570], [1572, 520], [1596, 544], [1618, 508], [1640, 544], [1664, 520], [1656, 570]], '#d8b45a', '#7a4e1c', 5); disc(1500, 690, 15, '#d8b45a', '#7a4e1c', 4);
  // tesserae: a small tile of speckle and grout laid over everything
  g.restore(); const t = document.createElement('canvas'), n = 32, q = Math.max(4, Math.round(w / 256)); t.width = t.height = n * q; const c = t.getContext('2d'); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const r = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1; c.fillStyle = r > .5 ? `rgba(255,250,235,${(r - .5) * .3})` : `rgba(20,14,8,${(.5 - r) * .42})`; c.fillRect(i * q, j * q, q, q); c.fillStyle = 'rgba(40,32,24,.2)'; c.fillRect(i * q, j * q, q, 1); c.fillRect(i * q, j * q, 1, q); } g.fillStyle = g.createPattern(t, 'repeat'); g.fillRect(0, 0, w, h);
}

export function build(k, detail) {
  const hi = !detail, T3 = k.THREE, P = { B: [], plain: [], roof: [], metal: [], gold: [], paint: [], glow: [] }, all = [], extra = [], stack = [new T3.Matrix4()], N = (a, b) => hi ? a : b;
  const add = (slot, g, style = 1) => { for (const q of [g].flat(3)) { q.applyMatrix4(stack.at(-1)); if (slot === 'B') { const n = q.attributes.position.count, u = new Float32Array(n * 2); for (let i = 0; i < n; i++) u[i * 2] = style; q.setAttribute('uv', new T3.BufferAttribute(u, 2)); } P[slot].push(q); all.push([slot, q]); } };
  const at = (x, y, z, ry, f) => { stack.push(stack.at(-1).clone().multiply(new T3.Matrix4().makeRotationY(ry).setPosition(x, y, z))); f(); stack.pop(); };
  const both = f => { const a = all.length; f(); for (const [s, g] of all.slice(a)) { const c = k.put(g.clone(), { scale: [-1, 1, 1] }); P[s].push(c); all.push([s, c]); } };
  // drop the faces that look back into the wall
  const front = g => { const p = g.attributes.position, m = g.attributes.normal, keep = []; for (let i = 0; i < p.count; i += 3) if (m.getZ(i) > -.9) keep.push(i, i + 1, i + 2); const o = new T3.BufferGeometry(); for (const n of ['position', 'normal', 'color']) { const a = g.attributes[n].array, b = new Float32Array(keep.length * 3); keep.forEach((v, i) => { b[i * 3] = a[v * 3]; b[i * 3 + 1] = a[v * 3 + 1]; b[i * 3 + 2] = a[v * 3 + 2]; }); o.setAttribute(n, new T3.BufferAttribute(b, 3)); } return o; };
  const pane = (w, h, x, y, z, hex = GLASS) => add('B', k.paint(new T3.PlaneGeometry(w, h), hex, x, y, z), hex === GLASS ? 5 : 0);
  const box = k.box, dress = (w, h, d, x, y, z, c = ST) => add('B', box(w, h, d, c, x, y, z), 0);
  // ring of alternating brick and stone voussoirs, front at z, going back d
  const arch = (r0, r1, cx, cy, z, d, n, c1 = ST, c2 = BR, a0 = 0, a1 = PI) => {
    const p = [], c = [], A = new T3.Color(c1), Bc = new T3.Color(c2); const quad = (q, C) => { for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...q[i]); c.push(C.r, C.g, C.b); } };
    for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, v = (r, t, zz) => [cx + Math.cos(t) * r, cy + Math.sin(t) * r, zz], C = i % 2 ? Bc : A; quad([v(r0, a, z), v(r1, a, z), v(r1, b, z), v(r0, b, z)], C); quad([v(r1, a, z), v(r1, a, z - d), v(r1, b, z - d), v(r1, b, z)], C); if (hi) quad([v(r0, a, z), v(r0, b, z), v(r0, b, z - d), v(r0, a, z - d)], C); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); add('B', g, 0);
  };
  // wall facing +z with its outer skin at z=0 and arched windows sunk into it. pts: own outline instead of a w by h rectangle. op: {x,y,w,h, r: voussoir depth, bars, open, sill}
  const wall = (w, h, d, ops = [], style = 1, pts = null, hex = BR) => {
    const O = ops.map(o => k.archPts(o.w, o.h, 'round', N(o.w > 3 ? 20 : 8, o.w > 3 ? 8 : 4)).map(([x, y]) => [x + o.x, y + Math.max(o.y, .002)])), out = pts || [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
    if (hi) { const g = k.plate(out, d, hex, O); g.translate(0, 0, -d / 2); add('B', front(g), style); } else { const g = k.plate(out, d, hex); g.translate(0, 0, -d / 2); add('B', g, style); }
    ops.forEach((o, i) => {
      if (!hi) { if (!o.recess) { const s = new T3.ShapeGeometry(new T3.Shape(O[i].map(p => new T3.Vector2(...p)))); add('B', S(s, o.open || o.dark ? DARK : GLASS, 0, 0, .04), o.open || o.dark ? 0 : 5); } if (o.r && o.w > 3) arch(o.w / 2, o.w / 2 + o.r, o.x, o.y + o.h - o.w / 2, .08, .08, 13); return; }
      const cy = o.y + o.h - o.w / 2; if (!o.open && !o.recess) pane(o.w + .1, o.h + .1, o.x, o.y + o.h / 2, -d + .06, o.dark ? DARK : GLASS);
      if (o.r) arch(o.w / 2, o.w / 2 + o.r, o.x, cy, .07, .12, (o.n ?? Math.max(7, Math.round((o.w / 2 + o.r) * PI / .42))) | 1, ST, BR);
      if (o.r && o.h > o.w * .8 && o.sill !== 0) dress(o.w + o.r * 1.4, .2, d * .5 + .14, o.x, o.y - .1, .14 - d * .25);
      if (o.imp) for (const s of [-1, 1]) dress(o.r * 1.1 + .06, .2, .3, o.x + s * (o.w / 2 + o.r / 2), cy - .08, 0);
      if (o.bars) { const [nx, dy] = o.bars, t = o.w > 6 ? .1 : .05; for (let j = 1; j < nx; j++) { const x = (j / nx - .5) * o.w, H = o.h - o.w / 2 + Math.sqrt(Math.max(0, o.w * o.w / 4 - x * x)); add('metal', box(t, H, .07, 0x55585a, o.x + x, o.y + H / 2, -d + .12)); } for (let y = dy; y < o.h - .3; y += dy) { const b = y - (o.h - o.w / 2), X = b > 0 ? Math.sqrt(Math.max(0, o.w * o.w / 4 - b * b)) * 2 : o.w; add('metal', box(X, t, .07, 0x55585a, o.x, o.y + y, -d + .12)); } }
    });
  };
  const S = (g, hex, x, y, z) => { const q = g.index ? g.toNonIndexed() : g; q.translate(x, y, z); const c = new T3.Color(hex), n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); q.setAttribute('color', new T3.BufferAttribute(a, 3)); return q; };
  // pieces of stone trim, along x, front at z=0
  const cornice = (w, y, o = .35, h = .5) => { dress(w + o * 2, h * .45, o + .2, 0, y + h * .775, o / 2 - .1); dress(w + o, h * .55, o * .5 + .2, 0, y + h * .275, o * .25 - .1, ST2); };
  const teeth = (w, y, gap = .62) => { if (hi) { const n = Math.round(w / gap); for (let i = 0; i < n; i++) add('B', front(box(gap * .46, .34, .24, ST, (i + .5 - n / 2) * w / n, y, .1)), 0); } };
  // blind arcade of little round arches on colonnettes
  const arcade = (w, y, h, n, deep = .3) => { const s = w / n, r = s * .36; if (hi) wall(w, h, deep, Array.from({ length: n }, (_, i) => ({ x: (i + .5 - n / 2) * s, y: .15, w: r * 2, h: h - .35, dark: 1 })), 0, null, ST); else { dress(w, h, .1, 0, h / 2, 0); add('plain', box(w * .9, h * .5, .1, 0x4a4038, 0, h * .45, .03)); } };
  const arcadeAt = (w, x, y, z, h, n, deep) => at(x, y, z, 0, () => arcade(w, 0, h, n, deep));
  const rail = (w, y, z, h = 1.1) => { dress(w, .16, .34, 0, y + h - .08, z); dress(w, .14, .3, 0, y + .07, z); if (hi) { const n = Math.round(w / .56); for (let i = 0; i < n; i++) add('B', k.cyl(.09, .11, h - .3, ST, 6, (i + .5 - n / 2) * w / n, y + h / 2, z), 0); for (const s of [-1, 1]) dress(.4, h + .14, .42, s * (w / 2 - .2), y + h / 2 + .07, z); } else dress(w, h - .3, .1, 0, y + h / 2, z, ST2); };
  const cross = (y, h, c = 'gold') => { add(c, [box(h * .09, h, h * .09, 0xc9a24a, 0, y + h / 2), box(h * .56, h * .09, h * .09, 0xc9a24a, 0, y + h * .66)]); add(c, k.lathe([[0, 0], [h * .13, h * .08], [h * .13, h * .16], [0, h * .24]], 0xc9a24a, 8, 0, y - h * .14)); };
  const flat = (a, r, y0, y1, hex, style, n = 8, r2 = r) => { const f = Math.cos(PI / n); add('B', k.spire(r / f, y0, y1, hex, n, r2 / f), style); }; // n sided drum, r to the flats
  // stone cupola on an octagon: r to the flats, from y up; returns the top
  const cupola = (y, r, h) => {
    flat(0, r + .16, y, y + .3, ST, 0); if (hi) { for (let i = 0; i < 8; i++) at(0, y + .3, 0, i * PI / 4, () => { at(0, 0, r - .02, 0, () => { const s = 2 * r * Math.tan(PI / 8); wall(s, h, .22, [{ x: 0, y: .35, w: s * .56, h: h - .8, open: 1 }], 2); }); }); for (let i = 0; i < 8; i++) { const a = (i + .5) * PI / 4, R = r / Math.cos(PI / 8) + .03; add('B', k.cyl(.11, .13, h, ST, 6, Math.sin(a) * R, y + .3 + h / 2, Math.cos(a) * R), 0); } add('plain', k.cyl(r * .55, r * .55, h, DARK, 8, 0, y + .3 + h / 2)); } else flat(0, r, y + .3, y + .3 + h, 0xb09a88, 0);
    const t = y + .3 + h; flat(0, r + .22, t, t + .3, ST, 0); const D = [[r + .02, t + .3], [r * .98, t + .3 + r * .3], [r * .82, t + .3 + r * .68], [r * .52, t + .3 + r * .98], [r * .16, t + .3 + r * 1.14], [r * .1, t + .3 + r * 1.4], [r * .2, t + .3 + r * 1.52], [0, t + .3 + r * 1.75]]; add('B', k.lathe(D, ST2, N(13, 7)), 0); return t + .3 + r * 1.7;
  };

  // ======== campanile: 9.1 m square, 86.6 m to the top of the cross
  at(-18.2, 0, 27.35, 0, () => {
    const a = 4.57, r = .62, y1 = 55.5, y2 = 67.2; add('plain', box(9.9, 1.5, 9.9, GRAN, 0, .75)); add('B', box((a - r) * 2, y1 + 1, (a - r) * 2, BR2, 0, (y1 + 1) / 2), 3); dress(9.6, .3, 9.6, 0, 1.6, 0);
    for (let s = 0; s < 4; s++) at(0, 0, 0, s * PI / 2, () => {
      at(0, 1.5, a, 0, () => wall(a * 2 - (s % 2 ? r * 2 : 0), y1 - 1.5, r, [-1, 1].map(q => ({ x: q * 1.72, y: 11, w: 2.5, h: 41.4, r: .42, recess: 1, imp: 1, n: 9 })), 3));
      at(0, 0, a, 0, () => {
        for (const y of [10.6, 11.4]) dress(a * 2 + .16, .26, .2, 0, y, 0); teeth(a * 2, 11.05, .7);
        if (hi) for (const q of [-1, 1]) { for (let j = 0; j < 6; j++) { const y = 15.5 + j * 6.2 + (q > 0 ? 0 : 1.5); dress(1, 2.3, .12, q * 1.72, y, -r + .06); pane(.46, 1.75, q * 1.72, y, -r + .13, DARK); } dress(2.5, .3, .5, q * 1.72, 12.4, -.3); }
        if (!hi) for (const q of [-1, 1]) add('B', k.paint(new T3.PlaneGeometry(2.5, 41), 0x6f4030, q * 1.72, 32.4, .03), 3);
        for (const q of [-1, 0, 1]) { dress(.95, 2.5, .14, q * 2.5, 6, .03); pane(.5, 1.9, q * 2.5, 6, .11, DARK); }
        if (s === 0) { dress(2, 3.5, .3, 0, 1.75, .1); add('paint', box(1.2, 2.6, .1, OAK, 0, 1.4, .24)); }
        at(0, 0, 0, 0, () => { teeth(a * 2, y1 - .28, .68); cornice(a * 2, y1, .45, .8); });
      });
      // the viewing gallery, 64 m up: three arches and a stone balcony on each side
      at(0, y1 + .8, a - .12, 0, () => wall(a * 2 - .24 - (s % 2 ? 1.2 : 0), y2 - y1 - .8, .6, [-1, 0, 1].map(q => ({ x: q * 2.15, y: 3.7, w: 1.5, h: 5.4, r: .36, open: 1, imp: 1, n: 9 })), 2));
      at(0, 0, a - .12, 0, () => {
        dress(6.9, .3, 1.3, 0, 59.9, .6); for (let i = 0; i < N(6, 0); i++) { dress(.34, .5, 1, (i - 2.5) * 1.2, 59.5, .45, ST2); dress(.34, .5, .55, (i - 2.5) * 1.2, 59, .22, ST2); } rail(6.8, 60.05, 1.05, 1.15); if (hi) for (const q of [-1, 1]) { dress(.2, 1.15, 1.1, q * 3.3, 60.6, .55); }
        if (hi) for (const q of [-1.075, 1.075]) { add('B', k.cyl(.17, .19, 3.9, ST, 10, q, 62, .1), 0); dress(.5, .3, .5, q, 64.05, .1); }
        dress(a * 2 + .1, .3, .2, 0, 57.6, 0); teeth(a * 2 - .3, y2 - .25, .64); cornice(a * 2 - .24, y2, .55, .9);
      });
      // corner tourelles
      at(3.55, 0, 3.55, 0, () => { flat(0, .95, y2 + .9, y2 + 4, BR, 2); flat(0, 1.12, y2 + 4, y2 + 4.3, ST, 0); add('B', k.lathe([[1, y2 + 4.3], [.98, y2 + 4.7], [.78, y2 + 5.3], [.4, y2 + 5.8], [.12, y2 + 6], [.22, y2 + 6.35], [0, y2 + 6.8]], ST, N(12, 6)), 0); });
      at(0, 0, a - .35, 0, () => rail(5.1, y2 + .9, 0, 1.1));
    });
    add('plain', box(6.6, y2 - y1 - 1, 6.6, DARK, 0, (y1 + y2) / 2 + .4)); dress(9.2, .3, 9.2, 0, y2 + .8, 0, ST2);
    // octagonal lantern, lead dome, cross
    const o = 3.05, y3 = y2 + .9, y4 = 76.8, s = 2 * o * Math.tan(PI / 8); for (let i = 0; i < 8; i++) at(0, 0, 0, i * PI / 4, () => { at(0, y3, o, 0, () => wall(s, y4 - y3, .4, [{ x: 0, y: 2.4, w: 1.25, h: 5, r: .28, open: 1, n: 9, imp: 1 }], 2)); const b = PI / 8, R = o / Math.cos(b) + .1; add('B', k.cyl(.27, .3, y4 - y3, ST, N(8, 5), Math.sin(b) * R, (y3 + y4) / 2, Math.cos(b) * R), 0); if (hi) add('B', k.lathe([[.36, 0], [.36, .2], [.14, .5], [.2, .75], [0, 1.15]], ST, 8, Math.sin(b) * R, y4 + .7, Math.cos(b) * R), 0); });
    add('plain', k.cyl(2.2, 2.2, y4 - y3 - .2, DARK, 8, 0, (y3 + y4) / 2)); flat(0, o + .3, y4, y4 + .35, ST2, 0); flat(0, o + .55, y4 + .35, y4 + .7, ST, 0); flat(0, 2.5, y4 + .7, y4 + 1.9, BR, 2); flat(0, 2.68, y4 + 1.9, y4 + 2.15, ST, 0);
    const d = y4 + 2.15; add('roof', k.lathe([[2.6, d], [2.58, d + .5], [2.35, d + 1.3], [1.9, d + 2.05], [1.25, d + 2.65], [.55, d + 3], [.32, d + 3.15], [.3, d + 3.8], [.42, d + 3.95], [0, d + 4.4]], LEAD, N(24, 10))); if (hi) for (let i = 0; i < 8; i++) at(0, 0, 0, i * PI / 4, () => add('roof', k.tube([[0, d + .4, 2.62], [0, d + 1.3, 2.38], [0, d + 2.05, 1.93], [0, d + 2.65, 1.28], [0, d + 3.02, .55]], .07, 0x76827e, 8, 5))); cross(d + 4.4, 86.6 - d - 4.4);
  });

  // ======== the great door
  const PZ = 37, cy = 7.3;
  at(0, 0, PZ, 0, () => {
    const g = (() => { const q = k.archPts(10, 12.3, 'round', N(28, 12)).map(([x, y]) => [x, Math.max(y, .002)]); const w = k.plate([[-7.6, 0], [7.6, 0], [7.6, 14.2], [-7.6, 14.2]], .6, BR, [q]); w.translate(0, 0, -.3); return w; })(); add('B', g, 2);
    arch(5, 5.75, 0, cy, .1, .2, 33); arch(5.75, 5.95, 0, cy, .16, .26, 33, ST, ST2);
    for (let i = 0; i < 3; i++) { const R = 5 - i * .36, z = -.55 - i * .55; arch(R - .36, R + .02, 0, cy, z, .56, 27 - i * 2, i % 2 ? BR : ST, i % 2 ? ST : BR); for (const s of [-1, 1]) { add('B', box(.4, cy, .56, BR, s * (R - .17), cy / 2, z - .28), 2); if (hi) { const X = s * (R - .02), Z = z + .17; add('paint', k.cyl(.13, .13, cy - 2.3, i % 2 ? 0x52665a : 0x7a4a42, 10, X, 1.3 + (cy - 2.3) / 2, Z)); dress(.4, .5, .4, X, 1.05, Z); add('B', k.lathe([[.14, 0], [.17, .1], [.3, .5], [.3, .62]], ST, 8, X, cy - 1, Z), 0); dress(.5, .38, .5, X, cy - .19, Z); } } }
    // mosaic, lintel with the dedication, three doors
    const z = -2.2, r = 3.94; extra.push([k.card(r * 2, r, 0, cy + r / 2, z + .02), 2048, 1024, mosaic, { key: 'westcath-mosaic', rough: .55, glow: .45 }]);
    dress(r * 2, .95, .3, 0, cy - .45, z); extra.push([k.card(r * 1.92, .5, 0, cy - .45, z + .17), 2048, 134, (c, w, h) => { c.fillStyle = '#cbbd98'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8d2f28'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#5c1f1a'; c.font = 'bold 62px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DOMINE JESVS REX ET REDEMPTOR PER SANGVINEM TVVM SALVA NOS', w / 2, h / 2 + 3, w - 70); }, { key: 'westcath-lintel', rough: .7, glow: .35 }]);
    add('B', box(r * 2, cy - .9, .3, ST2, 0, (cy - .9) / 2, z - .35), 2); for (const [x, w, h] of [[-2.75, 1.5, 3.9], [0, 2.5, 4.6], [2.75, 1.5, 3.9]]) { dress(w + .5, h + .3, .16, x, .5 + (h + .3) / 2, z - .18); add('paint', box(w, h, .12, OAK, x, .5 + h / 2, z - .1)); if (hi) { for (const s of w > 2 ? [-1, 1] : [0]) for (let j = 0; j < 4; j++) { const Y = .5 + (j + .5) * h / 4, W = w > 2 ? .98 : 1.2; add('paint', [box(W, h / 4 - .22, .05, 0x5a3a26, x + s * .6, Y, z - .03), box(W - .26, h / 4 - .48, .05, 0x6a4830, x + s * .6, Y, z)]); add('gold', box(.1, .1, .05, 0x8a6c36, x + s * .6, Y, z + .03)); }; if (w > 2) add('paint', box(.05, h, .1, 0x2a1a12, x, .5 + h / 2, z - .02)); add('gold', k.ball(.06, 0xb08d45, x + (w > 2 ? .16 : .5), 1.6, z + .06)); arcadeAt(w, x, h + .85, z - .1, 5.6 - h > .6 ? 5.6 - h : .7, w > 2 ? 5 : 3, .1); } }
    for (const s of [-1, 1]) { add('B', box(.75, cy + .2, .8, BR, s * 4.29, cy / 2 + .1, z - .3), 2); add('paint', k.cyl(.2, .22, 4.4, 0x52665a, 14, s * 1.62, 3.1, z + .1)); dress(.6, .5, .6, s * 1.62, .7, z + .1); add('B', k.lathe([[.2, 0], [.24, .12], [.4, .62], [.42, .75]], ST, 10, s * 1.62, 5.25, z + .1), 0); dress(.8, .42, .75, s * 1.62, 6.2, z); }
    add('plain', [box(12.4, .17, 2.4, GRAN, 0, .085, .9), box(11.6, .17, 2, 0x8d8985, 0, .25, .6), box(10.8, .17, 1.6, GRAN, 0, .42, .3), box(9.4, .5, 2.6, 0x8d8985, 0, .25, -1.4)]);
    for (const s of [-1, 1]) add('plain', box(.24, 1.7, 2.66, GRAN, s * 7.6, .85, -1.3)); // the granite footing carried round the corner
    // piers either side: stone base, portrait roundels of the first archbishops, panels
    for (const s of [-1, 1]) at(s * 6.68, 0, 0, 0, () => { add('plain', box(1.95, 1.3, .5, GRAN, 0, .65, 0)); dress(1.95, .2, .6, 0, 1.4, 0); dress(1.86, .3, .4, 0, cy, 0); for (let i = 0; i < 3; i++) { const y = 2.75 + i * 1.72; dress(1.6, 1.55, .14, 0, y, .04); if (hi) { add('B', k.paint(new T3.TorusGeometry(.6, .08, 6, 24), ST, 0, y, .12), 0); add('B', k.cyl(.56, .56, .06, 0xa9a08c, 20, 0, y, .1, PI / 2), 0); const B0 = (p, d, c) => add('B', front(k.plate(p, d, c, [], .035).translate(s * .02, y, .13 + d / 2)), 0), el = (cx, cy, rx, ry, a0 = 0, a1 = 2 * PI, n = 10) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (n - (a1 - a0 < 6 ? 1 : 0)); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }); B0([[-.4, -.36], [-.15, -.5], [.15, -.5], [.4, -.36], [.36, -.2], [.12, -.08], [-.12, -.08], [-.36, -.2]], .1, ST); B0([[-.05, -.5], [.05, -.5], [.09, -.1], [-.09, -.1]], .15, ST2); B0(el(0, .06, .13, .18), .16, ST); B0([[-.15, .14], [.15, .14], [.18, .32], [0, .5], [-.18, .32]], .2, ST2); B0(el(0, -.04, .11, .13), .19, ST2); } } });
    if (hi) for (const s of [-1, 1]) { add('B', k.torus(.62, .1, ST, s * 5.95, 12.3, .08), 0); add('B', k.cyl(.6, .6, .1, ST2, 20, s * 5.95, 12.3, .04, PI / 2), 0); add('B', [box(.16, .9, .08, 0x8d3b2c, s * 5.95, 12.3, .12), box(.9, .16, .08, 0x8d3b2c, s * 5.95, 12.3, .12)], 0); }
    dress(15.3, .3, .24, 0, 13.45, 0); teeth(15.2, 13.8, .5); cornice(15.2, 14.1, .4, .6); rail(12.4, 14.7, -.1, 1.15);
    // lanterns
    for (const s of [-1, 1]) { add('metal', k.rod([s * 5.45, 6.2, .1], [s * 5.45, 6.2, .8], .035, 0x2a2624)); add('glow', k.cyl(.17, .13, .5, 0xffd9a0, 6, s * 5.45, 5.75, .8)); add('metal', [k.cyl(.02, .24, .2, 0x2a2624, 6, s * 5.45, 6.1, .8), k.cyl(.15, .1, .1, 0x2a2624, 6, s * 5.45, 5.45, .8)]); }
  });
  for (const s of [-1, 1]) { at(s * 7.6, 0, 32.3, s * PI / 2, () => wall(9.4, 14.2, .5, [], 2)); at(s * 7.6, 14.1, 32.3, s * PI / 2, () => cornice(9.2, 0, .3, .6)); }
  add('plain', box(15, .3, 9.4, 0x77756f, 0, 14.3, 32.2));
  // little domed turrets on the shoulders of the door
  both(() => at(6.9, 14.7, 36.3, 0, () => { const t = (() => { flat(0, .85, 0, 1.6, BR, 2); return cupola(1.6, .8, 1.5); })(); if (hi) add('gold', k.ball(.1, 0xc9a24a, 0, t + .05)); }));
  // set back above it: arcaded loggia, then the end wall of the nave with its great lunette
  at(0, 14.4, 32.6, 0, () => { wall(12.6, 3.1, .5, Array.from({ length: 9 }, (_, i) => ({ x: (i - 4) * 1.35, y: .9, w: .8, h: 1.75, r: .2, n: 7 })), 2); cornice(12.6, 3.1, .3, .45); }); add('B', box(12.6, 3.1, 4.6, BR, 0, 15.9, 29.8), 2); dress(12.8, .3, 5, 0, 17.8, 30.1, ST2);
  const lunette = (r, y, x = 0) => ({ x, y, w: r * 2, h: r + .3, r: .85, bars: [N(12, 0), 1.15], sill: 0 });
  const lun = r => { if (!hi) return; for (const s of [-1, 1]) { const x = s * r * .36, H = Math.sqrt(r * r - x * x) + .2; add('B', box(.62, H, .55, BR, x, H / 2, -.35), 2); dress(.8, .25, .7, x, H * .62, -.3); } };
  at(0, 14, 27.5, 0, () => { wall(24.4, 14.2, .8, [lunette(6.3, 4.3)], 2); at(0, 4.3, 0, 0, () => lun(6.3)); arch(7.15, 7.45, 0, 4.6, .16, .3, 41, ST, ST2); dress(15.6, .35, .5, 0, 4.1, .1); arcadeAt(15.2, 0, 12.35, .06, 1.35, N(17, 8), .2); teeth(24, 13.95, .6); cornice(24.4, 14.2, .5, .7); });
  // the stairway turrets
  both(() => at(10.3, 0, 30.2, 0, () => {
    const h = 23.4, a = 2.35; for (let s = 0; s < 4; s++) at(0, 0, 0, s * PI / 2, () => { at(0, 12, a, 0, () => { wall(a * 2 - (s % 2 ? .7 : 0), h - 12, .35, [{ x: 0, y: 2.4, w: .8, h: 2.6, r: .25, n: 7 }, ...[-1, 1].map(q => ({ x: q * 1.05, y: 7.3, w: 1.05, h: 2.7, r: .24, n: 7, imp: 1 }))], 2); dress(a * 2 + .1, .24, .2, 0, 6.6, 0); teeth(a * 2, h - 12 - .2, .5); cornice(a * 2, h - 12, .35, .6); }); });
    add('plain', box(3.6, h - 12.2, 3.6, DARK, 0, 12 + (h - 12.2) / 2)); dress(4.7, .3, 4.7, 0, h + .5, 0, ST2); for (const x of [-1, 1]) for (const z of [-1, 1]) { add('B', k.lathe([[.34, 0], [.34, .7], [.44, .75], [.44, .9], [.3, 1.2], [.1, 1.45], [0, 1.8]], ST, N(8, 5), x * 2, h + .6, z * 2), 0); }
    const t = cupola(h + .6, 1.75, 3.1); cross(t, 1.7);
  }));
  // tribunes between door and towers
  both(() => {
    at(10.4, 0, 34.6, 0, () => { wall(5.6, 12, .5, [...[-1, 1].map(q => ({ x: q * 1.25, y: 2.4, w: 1.3, h: 3.4, r: .3, imp: 1, bars: [3, .55] })), ...[-1, 0, 1].map(q => ({ x: q * 1.45, y: 7.7, w: .95, h: 2.7, r: .25, imp: 1, n: 7, bars: [2, .55] }))], 2); add('plain', box(5.7, 1.4, .3, GRAN, 0, .7, 0)); dress(5.7, .3, .24, 0, 6.8, 0); teeth(5.6, 11.75, .5); cornice(5.6, 12, .35, .6); rail(5.4, 12.6, 0, 1.1); });
    at(13.2, 0, 31, PI / 2, () => wall(7.2, 12, .5, [], 2)); at(13.2, 12, 31, PI / 2, () => { cornice(7.2, 0, .3, .6); rail(7, .6, 0, 1.1); }); add('plain', box(5.6, .3, 7, 0x77756f, 10.4, 12.3, 31));
  });
  // baptistery end, right of the front
  at(17.85, 0, 31, 0, () => { wall(9.5, 11.1, .5, [{ x: 0, y: 3, w: 4.6, h: 6, r: .55, bars: [6, .8] }, ...[-1, 1].map(q => ({ x: q * 3.6, y: 4, w: .9, h: 3, r: .25, n: 7 }))], 1); if (hi) for (const s of [-1, 1]) { add('B', k.cyl(.14, .15, 4.4, ST, 8, s * .8, 5.2, -.3), 0); dress(.4, .3, .4, s * .8, 7.4, -.3); } add('plain', box(9.7, 1.6, .3, GRAN, 0, .8, 0)); teeth(9.5, 10.8, .55); cornice(9.5, 11.1, .35, .6); }); at(22.6, 0, 26.7, PI / 2, () => { wall(8.6, 11.1, .5, [-1, 1].map(q => ({ x: q * 2, y: 4, w: 1.5, h: 4, r: .35 })), 1); cornice(8.6, 11.1, .35, .6); });
  add('plain', box(9.4, .3, 8.8, 0x77756f, 17.8, 11.35, 26.6));

  // ======== nave, transepts and chapels, the same on both sides
  const BAY = [18.2, -.1, -18.9, -38.7];
  add('plain', box(24, .3, 74.6, 0x77756f, 0, 28.3, -10)); 
  both(() => {
    // upper wall: one giant Diocletian window to each bay, between buttress piers
    BAY.forEach((zc, i) => at(12.2, 11, zc, PI / 2, () => { const w = [18.6, 18, 19.6, 20][i], tr = i === 2; wall(w, 17.2, .8, [tr ? lunette(4.2, 11.4) : lunette(5.9, 8.7), ...(tr ? [] : [-1, 0, 1].map(q => ({ x: q * 3.6, y: 2.6, w: 1.5, h: 4.2, r: .32, n: 9, imp: 1 })))], 1); at(0, tr ? 11.4 : 8.7, 0, 0, () => lun(tr ? 4.2 : 5.9)); if (!tr) dress(13.8, .3, .4, 0, 8.5, .1); teeth(w, 16.95, .7); cornice(w, 17.2, .45, .7); }));
    for (const z of [27, 9.1, -8.6]) { add('B', box(3, 13.5, 2.4, BR, 13.7, 17.7, z), 1); dress(3.2, .3, 2.7, 13.7, 24.5, z); add('B', k.put(k.roof(3, 2.5, 1, ST), { at: [13.6, 24.6, z] }), 0); }
    // side chapels: flat roofed, on a granite basement
    at(22.55, 0, 7.3, PI / 2, () => { const w = 30, n = 5, s = w / n; wall(w, 11.1, .7, Array.from({ length: n }, (_, i) => ({ x: (i + .5 - n / 2) * s, y: 4.4, w: 3.1, h: 4.6, r: .45, bars: [4, .75], imp: 1 })), 1); add('plain', box(w + .2, 1.7, .4, GRAN, 0, .85, 0)); dress(w + .1, .22, .3, 0, 1.8, 0); for (let i = 0; i <= n; i++) { const x = (i - n / 2) * s; add('B', box(.95, 8.9, .5, BR, x, 6.3, .2), 1); add('plain', box(1.1, 1.85, .6, GRAN, x, .925, .22)); dress(1.1, .3, .66, x, 10.6, .22); } if (hi) for (let i = 0; i < n; i++) { const x = (i + .5 - n / 2) * s; add('B', k.cyl(.13, .14, 3.1, ST, 8, x, 5.9, -.35), 0); dress(.4, .28, .4, x, 7.5, -.35); add('B', [-1, 1].map(q => k.paint(new T3.TorusGeometry(.62, .09, 6, 22), ST).translate(x + q * .75, 7.65, -.45)), 0); for (const q of [-1, 0, 1]) { dress(.62, 1.15, .1, x + q * 1.05, 2.95, .02); pane(.36, .85, x + q * 1.05, 2.95, .08, DARK); } } teeth(w, 10.85, .7); cornice(w, 11.1, .4, .6); });
    add('plain', box(10.4, .3, 30, 0x77756f, 17.3, 11.4, 7.3));
    // transept: twin gables, slate roofs, square turrets with pyramid caps
    const zt = -18.9; at(22.6, 0, zt, PI / 2, () => { const w = 22.3, q = w / 2; wall(w, 0, .7, [-1, 1].flatMap(s => [...[-1, 1].map(t => ({ x: s * 4.4 + t * 1.5, y: 6.6, w: 1.7, h: 6.2, r: .38, bars: [3, .8], imp: 1 })), ...[-1, 0, 1].map(t => ({ x: s * 4.4 + t * 1.15, y: 15.3, w: .75, h: t ? 1.9 : 2.7, r: .2, n: 7 }))]), 1, [[-q, 0], [q, 0], [q, 16.4], [q - 2.3, 16.4], [4.4, 21.6], [0, 17], [-4.4, 21.6], [2.3 - q, 16.4], [-q, 16.4]]);
      add('plain', box(w + .2, 1.7, .4, GRAN, 0, .85, 0)); dress(w + .1, .25, .3, 0, 1.85, 0); dress(w - 6, .3, .3, 0, 14.4, .05); add('B', box(.9, 15, .4, BR, 0, 9.3, .1), 1); teeth(w - 6, 14, .6);
      for (const s of [-1, 1]) for (const t of [-1, 1]) { const A = [s * 4.4, 21.75, .05], B = [s * 4.4 + t * 4.5, 16.95, .05], L = Math.hypot(4.5, 4.8), g = box(L, .32, .5, ST); g.rotateZ(Math.atan2(B[1] - A[1], (B[0] - A[0]))); g.translate((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, .02); add('B', g, 0); } if (hi) for (const s of [-1, 1]) at(s * 4.4, 21.7, 0, 0, () => cross(.1, 1.3)); });
    for (const s of [-1, 1]) add('plain', k.put(k.roof(10.6, 9.2, 4.6, SLATE), { at: [17.2, 16.8, zt + s * 4.4] })); add('plain', box(9.8, .3, 22, 0x77756f, 17.3, 16.6, zt));
    for (const s of [-1, 1]) { at(17.4, 0, zt + s * 11.15, s > 0 ? 0 : PI, () => { wall(10.3, 16.4, .5, hi ? [-1, 1].map(q => ({ x: q * 1.7, y: 12, w: 1, h: 2.6, r: .25, n: 7 })) : [], 1); cornice(10.3, 16.4, .3, .5); });
      at(21, 0, zt + s * 9.6, 0, () => { add('B', box(3.3, 21.1, 3.3, BR, 0, 10.55), 1); for (let f = 0; f < 4; f++) at(0, 0, 0, f * PI / 2, () => at(0, 17.4, 1.72, 0, () => { wall(3.4 - (f % 2 ? .1 : 0), 3.4, .12, [-.72, .72].map(x => ({ x, y: .5, w: .8, h: 2.3, r: .2, n: 7, dark: 1 })), 2); cornice(3.4, 3.4, .3, .5); })); add('B', k.spire(1.95, 21.3, 24.9, ST, 4), 0); add('B', k.ball(.24, ST, 0, 25, 0), 0); }); }
    // chapels beside the sanctuary, with a rounded end
    at(19.1, 0, -39.2, PI / 2, () => { wall(18.4, 11.1, .5, [-1, 0, 1].map(q => ({ x: q * 5.6, y: 8.2, w: 2.2, h: 1.9, r: .3 })), 1); cornice(18.4, 11.1, .35, .6); }); add('B', k.cyl(3.45, 3.45, 11.1, BR, N(20, 10), 15.7, 5.55, -47), 1); add('B', k.cyl(3.75, 3.75, .5, ST, N(20, 10), 15.7, 11.3, -47), 0); add('roof', k.cyl(.3, 3.5, 1.6, SLATE, N(20, 10), 15.7, 12.3, -47)); add('plain', box(7, .3, 18, 0x77756f, 15.7, 11.35, -39));
    at(22.2, 0, -36.6, PI / 2, () => { wall(13.2, 7.7, .5, [-2, -1, 0, 1, 2].map(q => ({ x: q * 2.5, y: 3.2, w: 1.1, h: 2.7, r: .28 })), 1); add('plain', box(13.3, 1.7, .3, GRAN, 0, .85, 0)); cornice(13.2, 7.7, .3, .5); }); add('B', box(3, 7.7, .5, BR, 20.7, 3.85, -43), 1); add('plain', box(3.2, .3, 13, 0x77756f, 20.6, 7.8, -36.6));
    // round-topped turrets flanking the apse
    at(10.25, 0, -50, 0, () => { flat(0, 2.05, 0, 27, BR, 1); for (let i = 0; i < 8; i++) if (hi) at(0, 0, 0, i * PI / 4, () => { dress(.5, 1.6, .1, 0, 20, 2.05); pane(.28, 1.3, 0, 20, 2.12, DARK); }); const t = cupola(27, 1.85, 3); cross(t, 1.5); });
  });
  // north porch beside the campanile
  at(-22.6, 0, 19.3, -PI / 2, () => {
    const g = k.plate([[-2.6, 0], [2.6, 0], [2.6, 7.9], [0, 10.3], [-2.6, 7.9]], 1.3, BR, [k.archPts(2.9, 5.6, 'round', N(16, 8)).map(([x, y]) => [x, Math.max(y, .002)])]); g.translate(0, 0, .75); add('B', g, 2); arch(1.45, 2.05, 0, 4.15, 1.46, .1, 17); arch(2.05, 2.2, 0, 4.15, 1.5, .14, 17, ST, ST2);
    add('paint', box(3, 5.6, .1, OAK, 0, 2.8, .3)); dress(3, .3, .3, 0, 4.15, .4); if (hi) { add('paint', box(.06, 4.1, .08, 0x2a1a12, 0, 2.05, .36)); for (const x of [-.72, .72]) for (let i = 0; i < 3; i++) add('paint', [box(1.12, 1.1, .05, 0x5a3a26, x, .72 + i * 1.28, .37), box(.8, .8, .05, 0x6a4830, x, .72 + i * 1.28, .4)]);
      for (const s of [-1, 1]) { add('paint', k.cyl(.15, .16, 2.9, 0x52665a, 10, s * 1.8, 2.35, 1.62)); dress(.46, .9, .46, s * 1.8, .45, 1.6); dress(.5, .44, .5, s * 1.8, 4, 1.6); } add('B', k.torus(.5, .09, ST, 0, 8.05, 1.42), 0); add('B', [box(.13, .75, .08, 0x8d3b2c, 0, 8.05, 1.42), box(.75, .13, .08, 0x8d3b2c, 0, 8.05, 1.42)], 0); add('plain', box(5.4, .12, 1, GRAN, 0, .06, 1.7)); }
    for (const s of [-1, 1]) { const q = box(3.95, .3, 1.7, ST); q.rotateZ(-s * Math.atan2(2.4, 2.6)); q.translate(s * 1.38, 9.2, .8); add('B', q, 0); } dress(.5, .5, 1.7, 0, 10.4, .8);
  });

  // ======== domes: three plain saucers over the nave, a windowed drum over the sanctuary
  const cap = (z, r, y, h, c) => { const p = [[r + .5, y], [r + .5, y + .5], [r, y + .55]]; for (let i = 1; i <= N(9, 5); i++) { const a = i / N(9, 5) * PI / 2; p.push([Math.max(0, Math.cos(a) * r), y + .55 + Math.sin(a) * h]); } add('plain', k.lathe(p, c, N(36, 16), 0, 0, z)); };
  for (let i = 0; i < 3; i++) { cap(BAY[i], 8.6, 28.4, 3.9, 0xa3a59c); add('B', k.cyl(.35, .5, .7, ST, 8, 0, 33.1, BAY[i]), 0); }
  add('B', k.cyl(8.7, 8.7, 3.8, BR, N(40, 16), 0, 30.2, BAY[3]), 2); for (let i = 0; i < N(20, 0); i++) at(0, 28.6, BAY[3], i * PI / 10, () => { at(0, 0, 8.72, 0, () => { dress(1.5, 2.7, .12, 0, 1.6, 0); pane(1, 2.2, 0, 1.6, .08); }); at(Math.sin(PI / 20) * 9, 0, Math.cos(PI / 20) * 9, PI / 20, () => { add('B', box(.55, 2.9, .9, BR, 0, 1.45, 0), 2); dress(.7, .25, 1.1, 0, 3, 0); }); }); cap(BAY[3], 8.5, 32, 4.7, 0xa3a59c); at(0, 0, BAY[3], 0, () => cross(37.3, 2));

  // ======== east end: gable wall, apse with an open colonnade under the eaves
  at(0, 11, -48.2, PI, () => { wall(24.4, 17.2, .8, [lunette(5.6, 9.2)], 1); at(0, 9.2, 0, 0, () => lun(5.6)); teeth(24, 16.95, .7); cornice(24.4, 17.2, .45, .7); });
  const half = (r, y0, y1, hex, r2 = r) => { const g = new T3.CylinderGeometry(r2, r, y1 - y0, N(28, 12), 1, false, PI / 2, PI); return S(g, hex, 0, (y0 + y1) / 2, -54.6); };
  add('B', half(8.75, 0, 14.2, BR), 1); add('B', half(8, 14.2, 17, BR2), 4); add('B', half(8.95, 13.9, 14.3, ST), 0); add('B', half(9.1, 17, 17.7, ST), 0); add('roof', half(9.2, 17.7, 21.8, SLATE, .4)); add('plain', half(8.95, 0, 1.7, GRAN)); both(() => { add('B', box(.7, 17.6, 6.6, BR, 8.4, 8.8, -51.4), 1); }); add('roof', k.put(k.roof(6.8, 18.2, 4.1, SLATE), { at: [0, 17.7, -51.3], rot: [0, 0, 0] }));
  for (let i = 0; i <= N(18, 0); i++) { const a = PI / 2 + i / 18 * PI; add('B', k.cyl(.14, .16, 2.3, ST, 8, Math.sin(a) * 8.6, 15.5, -54.6 + Math.cos(a) * 8.6), 0); at(Math.sin(a) * 8.6, 16.75, -54.6 + Math.cos(a) * 8.6, a, () => dress(.7, .5, .6, 0, 0, 0)); }
  for (const i of [1, 2, 3, 4]) { const a = PI / 2 + i / 5 * PI; at(Math.sin(a) * 9.2, 0, -54.6 + Math.cos(a) * 9.2, a, () => { add('B', box(1.1, 11, 1.5, BR, 0, 5.5, 0), 1); add('plain', box(1.26, 1.72, 1.66, GRAN, 0, .86, 0)); add('B', k.put(k.spire(.78, 11, 12.6, ST), { scale: [1, 1, 1.1] }), 0); }); }

  const { B, ...rest } = P, parts = {}; for (const s in rest) if (rest[s].length) parts[s] = rest[s]; const none = !hi;
  const ex = [{ geo: k.merge(B.map(g => g.index ? g.toNonIndexed() : g)), mat: bands(k) }];
  for (const [g, w, h, f, o] of extra) { if (none && o.key !== 'westcath-mosaic') continue; g.translate(0, 0, PZ); ex.push(k.decal(g, w, h, f, o)); }
  return { parts: {}, joints: { base: { at: [OX, 0, OZ], rot: [0, TURN, 0], parts, extra: ex } } };
}
