// A pavement cafe: marble bistro table, three bentwood chairs, a striped parasol, tea for two, and a pigeon who has not paid.
export const meta = {
  id: 'cafe_set', name: 'Pavement cafe',
  about: 'The bentwood cafe chair dates from 1859: six pieces of steam-bent beech, held together with a handful of screws and nuts.',
  kind: 'street',
};

const TAU = Math.PI * 2, WOOD = 0x54301b, WOOD2 = 0x613a22, IRON = 0x1b2321, CHINA = 0xe6e2d6, BETTY = 0x43200f, PINE = 0xa87f50;
// ---- one shared picture: chalkboard, cane seat, marble, tartan. Rectangles are x, y, w, h in pixels of 1024
const A = { board: [0, 0, 512, 768], cane: [512, 0, 512, 512], marble: [512, 512, 512, 512], rug: [0, 768, 512, 256] };
const at = (g, [x, y, w, h]) => { const u = g.attributes.uv, m = 2; for (let i = 0; i < u.count; i++) u.setXY(i, (x + m + u.getX(i) * (w - m * 2)) / 1024, 1 - (y + m + (1 - u.getY(i)) * (h - m * 2)) / 1024); return g; };

function atlas(g, k) {
  const h = k.hash, clip = ([x, y, w, q], f) => { g.save(); g.beginPath(); g.rect(x, y, w, q); g.clip(); g.translate(x, y); f(w, q); g.restore(); };
  clip(A.board, (w, q) => {
    g.fillStyle = '#23282a'; g.fillRect(0, 0, w, q);
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(210,215,210,${.012 + h(i, 1) * .03})`; g.lineWidth = 12 + h(i, 2) * 40; g.beginPath(); const x = h(i, 3) * w, y = h(i, 4) * q; g.moveTo(x, y); g.quadraticCurveTo(x + 80, y - 30 + h(i, 5) * 60, x + 60 + h(i, 6) * 200, y + 20); g.stroke(); }
    const text = (s, x, y, size, c, o = {}) => { g.save(); g.translate(x, y); g.rotate(o.rot ?? 0); g.font = `${o.w ?? 700} ${size}px ${k.FONT}`; g.textAlign = o.align ?? 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.textAlign = 'left';
      const L = [...s], tw = g.measureText(s).width, f = Math.min(1, (o.max ?? w - 56) / tw); g.scale(f, 1); let p = o.align === 'right' ? -tw : o.align === 'left' ? 0 : -tw / 2; // a steady hand, not a printer
      L.forEach((q, i) => { const e = h(i + s.length, q.charCodeAt(0)); g.save(); g.translate(p, (e - .5) * size * .09); g.rotate((h(i, s.length + 7) - .5) * .12); g.fillText(q, 0, 0); g.restore(); p += g.measureText(q).width; }); g.restore(); };
    const W = '#f0eee4', Y = '#f3d27a', P = '#eda3a0', B = '#a8d3dd';
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = 'rgba(240,238,228,.75)'; g.lineWidth = 4; g.strokeRect(18, 18, w - 36, q - 36);
    // a steaming cup
    g.lineWidth = 7; g.strokeStyle = W; g.beginPath(); g.moveTo(196, 118); g.lineTo(316, 118); g.bezierCurveTo(314, 176, 292, 190, 256, 190); g.bezierCurveTo(220, 190, 198, 176, 196, 118); g.stroke(); g.beginPath(); g.arc(322, 142, 20, -1.4, 1.7); g.stroke(); g.beginPath(); g.moveTo(170, 202); g.quadraticCurveTo(256, 218, 342, 202); g.stroke();
    g.strokeStyle = B; g.lineWidth = 6; for (const x of [226, 256, 286]) { g.beginPath(); g.moveTo(x, 104); g.bezierCurveTo(x - 16, 84, x + 16, 70, x, 46); g.stroke(); }
    text('TEA & CAKE', 256, 290, 74, Y);
    [['Pot of tea', '2.80'], ['Scone & jam', '3.50'], ['Bacon roll', '5.00']].forEach(([a, b], i) => { const y = 362 + i * 60; text(a, 46, y, 47, W, { align: 'left' }); text(b, w - 46, y, 47, P, { align: 'right' }); });
    g.strokeStyle = B; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 40; i++) g[i ? 'lineTo' : 'moveTo'](60 + i * 9.8, 520 + Math.sin(i * .9) * 6); g.stroke();
    text('PLEASE DO NOT', 46, 588, 40, W, { align: 'left', max: 280 }); text('FEED KEVIN', 46, 646, 50, Y, { align: 'left', max: 280 }); text('he has had enough', 46, 700, 32, W, { align: 'left', w: 500, max: 280 });
    // Kevin
    g.strokeStyle = W; g.lineWidth = 6; g.beginPath(); g.moveTo(352, 592); g.bezierCurveTo(356, 556, 404, 554, 408, 590); g.bezierCurveTo(412, 616, 470, 640, 482, 672); g.lineTo(436, 672); g.bezierCurveTo(400, 694, 352, 676, 358, 628); g.closePath(); g.stroke(); g.fillStyle = Y; g.beginPath(); g.moveTo(350, 584); g.lineTo(326, 596); g.lineTo(352, 602); g.fill(); g.fillStyle = W; g.beginPath(); g.arc(376, 588, 6, 0, TAU); g.fill();
    g.strokeStyle = P; g.lineWidth = 5; g.beginPath(); g.moveTo(388, 684); g.lineTo(388, 712); g.moveTo(410, 682); g.lineTo(410, 712); g.moveTo(376, 712); g.lineTo(416, 712); g.stroke(); g.strokeStyle = B; g.beginPath(); g.moveTo(400, 630); g.quadraticCurveTo(414, 658, 452, 660); g.stroke();
    // chalk is patchy
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(35,40,42,${.25 + h(i, 11) * .5})`; g.fillRect(h(i, 12) * w, h(i, 13) * q, 1 + h(i, 14) * 3, 1 + h(i, 15) * 2); }
  });
  clip(A.cane, (w, q) => {
    g.fillStyle = '#4a3018'; g.fillRect(0, 0, w, q); const s = 32;
    for (let i = -1; i <= w / s; i++) for (const o of [9, 18]) { g.fillStyle = '#c39b5e'; g.fillRect(i * s + o, 0, 6, q); }
    for (let i = -1; i <= w / s; i++) for (const o of [9, 18]) { g.fillStyle = '#d3ae72'; g.fillRect(0, i * s + o, w, 6); }
    g.lineWidth = 5; for (const d of [1, -1]) { g.strokeStyle = d > 0 ? '#b98f53' : '#caa367'; for (let i = -w; i < w * 2; i += s) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + d * q, q); g.stroke(); } }
    const r = g.createRadialGradient(w / 2, q / 2, w * .2, w / 2, q / 2, w * .5); r.addColorStop(0, 'rgba(60,30,8,0)'); r.addColorStop(1, 'rgba(60,30,8,.4)'); g.fillStyle = r; g.fillRect(0, 0, w, q);
  });
  clip(A.marble, (w, q) => {
    g.fillStyle = '#c4c2bb'; g.fillRect(0, 0, w, q);
    for (let i = 0; i < 46; i++) { let x = h(i, 21) * w, y = h(i, 22) * q, a = .5 + h(i, 23) * .9; const big = i < 9; for (let j = 0; j < 14; j++) { g.strokeStyle = `rgba(70,76,84,${(big ? .34 : .13) * (.4 + h(i, j + 60) * .7)})`; g.lineWidth = (big ? 3.4 : 1.6) * (.3 + h(i, j + 80)); g.beginPath(); g.moveTo(x, y); a += (h(i, j + 24) - .5) * .9; x += Math.cos(a) * 26; y += Math.sin(a) * 26; g.lineTo(x, y); g.stroke(); } }
    g.strokeStyle = 'rgba(120,72,34,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(330, 392, 25, .3, 5.2); g.stroke(); // somebody's earlier cup
  });
  clip(A.rug, (w, q) => {
    g.fillStyle = '#8f1d22'; g.fillRect(0, 0, w, q); const t = 128;
    for (const [dir, n, L] of [[0, w / t, q], [1, q / t, w]]) for (let i = 0; i < n; i++) for (const [o, b, c] of [[14, 36, 'rgba(18,42,34,.62)'], [30, 4, 'rgba(236,208,120,.7)'], [84, 10, 'rgba(18,28,54,.6)'], [100, 10, 'rgba(18,28,54,.6)'], [96, 2, 'rgba(240,236,220,.8)']]) { g.fillStyle = c; dir ? g.fillRect(0, i * t + o, L, b) : g.fillRect(i * t + o, 0, b, L); }
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < w; i += 4) g.fillRect(i, 0, 1.5, q);
  });
}

/** One parasol panel: stripes run down the cloth, scalloped valance below. v 1 = peak, .16 = eaves, 0 = hem. */
function canvas(g, w, h, k) {
  const n = 9, s = w / n, y0 = h * .84; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#e9e2cf' : '#1f5a45'; g.fillRect(i * s, 0, s + 1, h); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${i % 2 ? '255,250,235' : '20,24,18'},${.02 + k.hash(i, 1) * .05})`; g.fillRect(k.hash(i, 2) * w, k.hash(i, 3) * h, 2 + k.hash(i, 4) * 3, 10 + k.hash(i, 5) * 60); }
  const d = g.createLinearGradient(0, 0, 0, y0); d.addColorStop(0, 'rgba(60,58,44,.22)'); d.addColorStop(.35, 'rgba(60,58,44,0)'); g.fillStyle = d; g.fillRect(0, 0, w, y0);
  g.fillStyle = 'rgba(20,24,18,.28)'; g.fillRect(0, y0 - 3, w, 4);
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); g.moveTo(0, h); const base = h - 34; g.lineTo(0, base); for (let i = 0; i < n; i++) g.quadraticCurveTo(i * s + s / 2, base + 60, (i + 1) * s, base); g.lineTo(w, h); g.fill(); g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#f1ebda'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, base - 3); for (let i = 0; i < n; i++) g.quadraticCurveTo(i * s + s / 2, base + 57, (i + 1) * s, base - 3); g.stroke();
}

/** A shared material that also catches the warm light of this model's own lamps after dark. glsl sets float w from P (place) and N (normal). */
const lampLit = {}; function underLamps(k, slot, glsl, o = {}, name = slot) {
  if (lampLit[name]) return lampLit[name]; const base = k.materials()[slot], m = lampLit[name] = Object.assign(base.clone(), o); m.name = 'cafe-' + name;
  m.onBeforeCompile = s => { base.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n{ vec3 P = kP, N = normalize(kN)${slot === 'leaf' ? ' * (gl_FrontFacing ? 1. : -1.)' : ''}; float w = 0.; ${glsl} totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .74, .46) * w * uNight; }`); };
  m.customProgramCacheKey = () => 'cafe-' + name; return m;
}
// eight little lamps under the ribs, taken as one soft light at 2 m
const RIBLAMPS = 'vec3 q = vec3(0., 2.02, 0.) - P; float d = length(q), f = dot(N, q / max(d, .01)); w = step(P.y, 1.95) * (max(0., f) * .62 + max(0., .5 + .5 * f) * .2) / (.55 + d * d * .5) * smoothstep(1.7, .9, length(P.xz));';

export function build(k, detail) {
  const far = detail > 0, { put, lathe, tube, rod, box, cyl, body, shade, decal, paint, THREE, hash } = k, paintP = [], gold = [], cloth = [], matte = [], glow = [], pic = [], sail = [];
  const c = new THREE.Color(), seg = (n, m) => far ? m : n;
  /** grid of points with uv; rows run downward, columns to the right as seen from outside */
  const sheet = (nu, nv, f) => { const P = [], T = [], N = []; for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const q = [[i, j], [i + 1, j], [i, j + 1], [i, j + 1], [i + 1, j], [i + 1, j + 1]]; for (const [a, b] of q) { const [x, y, z, u = b / nu, v = 1 - a / nv] = f(b / nu, a / nv); P.push(x, y, z); T.push(u, v); } } let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal, M = new Map(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e4)).join(); for (let i = 0; i < p.count; i++) { const q = key(i), s = M.get(q) ?? [0, 0, 0]; s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i); M.set(q, s); } for (let i = 0; i < p.count; i++) { const s = M.get(key(i)), l = Math.hypot(...s) || 1; n.setXYZ(i, s[0] / l, s[1] / l, s[2] / l); } return paint(g, 0xffffff); };
  const both = g => { const f = g.clone(), n = f.attributes.normal; for (const [q, a] of Object.entries(f.attributes)) { const m = a.itemSize, B = a.array; for (let i = 0; i < a.count; i += 3) for (let j = 0; j < m; j++) { const x = (i + 1) * m + j, y = (i + 2) * m + j, t = B[x]; B[x] = B[y]; B[y] = t; } } for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; for (const q of [g, f]) { const P = q.attributes.position.array, M = q.attributes.normal.array; for (let i = 0; i < P.length; i++) P[i] += M[i] * .002; } return [g, f]; };
  const disc = (r, rect, n, y) => put(at(paint(new THREE.CircleGeometry(r, n), 0xffffff), rect), { at: [0, y, 0], rot: [-Math.PI / 2, 0, 0] });

  // ---- chairs: seat centre at the origin, sitter looks to -z
  const chair = (i, pos, yaw, rug) => {
    const G = [], C = [], w = i % 2 ? WOOD : WOOD2, side = s => [[s * .185, 0, .245], [s * .162, .24, .186], [s * .163, .45, .172], [s * .182, .62, .212]];
    G.push(tube([...side(-1), [-.168, .77, .243], [-.1, .865, .262], [0, .89, .268], [.1, .865, .262], [.168, .77, .243], ...side(1).reverse()], .0145, w, seg(24, 11), seg(5, 3)));
    if (!far) G.push(tube([[-.1, .455, .172], [-.112, .6, .206], [-.092, .73, .236], [0, .79, .25], [.092, .73, .236], [.112, .6, .206], [.1, .455, .172]], .0112, w, 11, 3));
    for (const s of [-1, 1]) G.push(far ? rod([s * .185, 0, -.2], [s * .15, .45, -.14], .011, w, .016, 3) : tube([[s * .19, 0, -.21], [s * .163, .2, -.158], [s * .15, .45, -.138]], .015, w, 4, 4));
    if (!far) { G.push(paint(new THREE.TorusGeometry(.208, .0095, 3, 16), w, 0, .25, .015, Math.PI / 2)); }
    G.push(lathe(far ? [[.196, .435], [.212, .45], [.18, .472]] : [[.178, .438], [.203, .437], [.213, .452], [.203, .47], [.174, .466]], w, seg(16, 9)));
    C.push(disc(.18, A.cane, seg(16, 9), .4665));
    if (rug) C.push(...both(at(sheet(seg(6, 2), seg(9, 4), (u, v) => { const x = (u - .5) * .3, l = v * .74 - .33, top = .897 - (x * x) * 2.3, r = .026, f = Math.abs(l) < .04 ? l / .04 : Math.sign(l), d = Math.max(0, Math.abs(l) - .04), y = top - (1 - Math.cos(f * Math.PI / 2)) * r - d, lean = (y - top) * .24, wav = Math.sin(u * 9 + v * 3) * .006 * Math.min(1, d * 6); return [x * (1 + d * .12), y, .268 + lean + Math.sin(f * Math.PI / 2) * r + wav, u * .55, 1 - v]; }), A.rug)));
    for (const [a, b] of [[paintP, G], [pic, C]]) a.push(...put(b, { at: pos, rot: [0, yaw, 0] }));
  };
  chair(0, [-.71, 0, .1], -Math.PI / 2 - .1); chair(1, [.78, 0, .06], Math.PI / 2 - .42, true); chair(2, [.05, 0, .74], .14);

  // ---- table
  const T = .73, R = .38;
  paintP.push(lathe([[R - .03, T - .03], [R - .004, T - .026], [R, T - .02]], 0x8b8a84, seg(28, 12)), lathe(far ? [[.05, .1], [.03, .3], [.03, .6], [.1, T - .03]] : [[.075, .085], [.078, .11], [.046, .14], [.034, .2], [.05, .235], [.034, .27], [.029, .42], [.029, .56], [.045, .6], [.034, .63], [.06, .68], [.17, T - .028]], IRON, seg(11, 6)));
  gold.push(lathe(far ? [[R, T - .024], [R, T]] : [[R, T - .022], [R + .006, T - .016], [R + .005, T - .002], [R - .01, T + .001]], 0x9c7c4c, seg(28, 12)));
  pic.push(disc(R - .009, A.marble, seg(28, 12), T + .001));
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4, q = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]; paintP.push(far ? rod(q(.03, .12), q(.27, .02), .02, IRON, .014, 3) : tube([q(.045, .2), q(.1, .165), q(.15, .09), q(.215, .05), q(.285, .016)], .017, IRON, 6, 5)); }

  // ---- parasol: ash pole, eight ribs, canvas with a vent cap
  const top = 2.62, eave = 2.1, RR = 1.18, N = 8, rib = (i, r) => { const a = (i + .5) / N * TAU; return [Math.sin(a) * RR * r, top - (top - eave) * (r * .86 + r * r * .14), Math.cos(a) * RR * r]; }, ASH = 0xb08d62;
  matte.push(cyl(.019, .019, top - T + .1, ASH, seg(9, 4), 0, (top + T - .1) / 2 + .02, 0)); if (!far) gold.push(lathe([[.034, T], [.036, T + .012], [.024, T + .018], [.022, T + .05], [.019, T + .052]], 0x9c7c4c, 9), cyl(.024, .024, .05, 0x9c7c4c, 7, 0, 1.62));
  matte.push(lathe([[.03, top + .05], [.034, top + .075], [.014, top + .09], [.026, top + .115], [.02, top + .14], [0, top + .15]], ASH, seg(7, 5)));
  for (let i = 0; i < N; i++) {
    const pan = (r0, r1, lift, nu, nv) => sheet(nu, nv, (u, v) => { const r = r0 + (r1 - r0) * v, a = rib(i - 1, r), b = rib(i, r), e = 4 * u * (1 - u); return [a[0] + (b[0] - a[0]) * u, a[1] + lift - e * .022 * r, a[2] + (b[2] - a[2]) * u, .5 + (u - .5) * r, 1 - .84 * r]; });
    sail.push(pan(0, 1, 0, seg(4, 1), seg(4, 1)));
    if (!far) sail.push(pan(.0, .27, .05, 2, 1));
    sail.push(sheet(seg(4, 1), 1, (u, v) => { const a = rib(i - 1, 1), b = rib(i, 1), e = 4 * u * (1 - u), out = 1 + v * (.012 + Math.sin(u * TAU * 1.5 + i) * .012 * e); return [(a[0] + (b[0] - a[0]) * u) * out, a[1] - e * .022 - v * .17, (a[2] + (b[2] - a[2]) * u) * out, u, .16 * (1 - v)]; }));
    if (!far) { const q = (r, d) => { const p = rib(i, r); p[1] -= d; return p; }, hub = rib(i, .03); matte.push(rod(q(.03, .02), q(.99, .014), .009, ASH, .007, 4), rod([hub[0], 2.02, hub[2]], q(.52, .022), .008, ASH, .008, 3)); }
  }
  if (!far) { matte.push(cyl(.045, .045, .05, ASH, 8, 0, 2.02), cyl(.05, .04, .05, ASH, 8, 0, top - .05)); }

  // ---- menu board, chalked on both sides
  { const F = [], K = []; for (const s of [0, 1]) { const f = [box(.045, 1.02, .024, PINE, -.265, .51), box(.045, 1.02, .024, PINE, .265, .51), box(.486, .05, .022, 0x9d7446, 0, .985), box(.486, .05, .022, 0x9d7446, 0, .17), box(.486, .78, .01, 0x23282a, 0, .575, -.003)];
      const M = new THREE.Matrix4().makeTranslation(0, 0, .2).multiply(new THREE.Matrix4().makeRotationX(-.19)); if (s) M.premultiply(new THREE.Matrix4().makeRotationY(Math.PI)); const card = at(k.card(.486, .766, 0, .577, .004), A.board); for (const g of [...f, card]) g.applyMatrix4(M); F.push(...f); K.push(card); }
    if (!far) for (const s of [-1, 1]) F.push(rod([s * .24, .4, .12], [s * .24, .4, -.12], .003, 0x6d6a62, .003, 4));
    const m = { at: [-.74, 0, -.86], rot: [0, .2, 0] }; matte.push(...put(F, m)); pic.push(...put(K, m)); }

  // ---- tea
  if (!far) {
    const y = T + .001, cup = (x, z, a, full) => put([shade(lathe([[.03, .004], [.072, .012], [.074, .016], [.0655, .0147], [.03, .009]], CHINA, 11), (X, Y, Z, q) => { if (X * X + Z * Z > .066 ** 2) q.set(0x2f5f86); }), shade(lathe([[.02, .01], [.024, .014], [.038, .04], [.0403, .0565], [.042, .068], [.036, .058]], CHINA, 11), (X, Y, Z, q) => { if (Y > .0567 && X * X + Z * Z > .0016) q.set(0x2f5f86); }), put(paint(new THREE.CircleGeometry(.037, 11), 0x9a5526), { at: [0, .058, 0], rot: [-Math.PI / 2, 0, 0] }), tube([[.037, .058, 0], [.062, .056, 0], [.06, .034, 0], [.033, .028, 0]], .005, CHINA, 5, 3)], { at: [x, y, z], rot: [0, a, 0] });
    paintP.push(...cup(-.245, .06, 2.2, 1), ...cup(.06, .27, -.6, 1));
    const pot = [lathe([[.045, 0], [.05, .008], [.078, .038], [.086, .07], [.074, .104], [.046, .124], [.047, .132], [.014, .148], [.01, .154], [.017, .162], [.012, .172], [0, .175]], BETTY, 13), tube([[.07, .05, 0], [.105, .066, 0], [.122, .1, 0], [.142, .122, 0]], .0125, BETTY, 5, 6), tube([[-.062, .112, 0], [-.108, .118, 0], [-.126, .08, 0], [-.108, .044, 0], [-.076, .04, 0]], .008, BETTY, 7, 5)];
    paintP.push(...put(pot, { at: [.22, y, .04], rot: [0, 1.15, 0], scale: 1.08 }));
    paintP.push(lathe([[.022, 0], [.032, .012], [.034, .035], [.024, .06], [.03, .076], [.027, .076], [.02, .055]], CHINA, 9, .275, y, -.13));
    // scones, split, with jam (and cream)
    paintP.push(put(shade(lathe([[.05, .003], [.095, .013], [.098, .017], [.0885, .0154], [.05, .008], [0, .0081]], CHINA, 14), (X, Y, Z, q) => { if (X * X + Z * Z > .09 ** 2) q.set(0x2f5f86); }), { at: [.1, y, -.23] }));
    const CR = 0xdcb87e, BR = 0xa9682c; matte.push(shade(lathe([[.03, 0], [.034, .01], [.031, .02], [.034, .03], [.0345, .038], [.03, .046], [.016, .051], [0, .052]], CR, 9, .135, y + .009, -.2), (X, Y, Z, q) => { if (Y > y + .046) q.set(BR); }), shade(lathe([[.03, 0], [.034, .01], [.032, .022], [0, .023]], CR, 9, .075, y + .009, -.262), (X, Y, Z, q) => q.multiplyScalar(.95)));
    paintP.push(lathe([[.03, .021], [.028, .027], [0, .029]], 0xa01220, 9, .075, y + .009, -.262)); cloth.push(lathe([[.019, .027], [.021, .034], [.014, .042], [.007, .046], [0, .054]], 0xf6f0de, 8, .077, y + .009, -.26));
    glow.push(lathe([[.022, 0], [.026, .045], [0, .044]], 0xf0953a, 9, -.14, y, .22));

    for (let i = 0; i < N; i++) { const b = rib(i, .93); glow.push(put(paint(new THREE.IcosahedronGeometry(.022, 0), 0xe09a48), { at: [b[0], b[1] - .055, b[2]] })); } // small lamps for the evening
    // ---- Kevin, facing -z on his own origin
    const B = [], L = [], grey = 0x868d96;
    B.push(shade(body([{ at: [0, .083, .175], r: [.03, .004] }, { at: [0, .092, .11], r: [.034, .015] }, { at: [0, .104, .05], r: [.05, .042] }, { at: [0, .115, -.01], r: [.056, .055] }, { at: [0, .137, -.055], r: [.045, .046] }, { at: [0, .172, -.082], r: [.027, .027] }, { at: [0, .2, -.093], r: [.021, .022] }, { at: [0, .219, -.106], r: [.021, .02] }, { at: [0, .222, -.124], r: [.012, .011] }], grey, 10), (x, Y, z, q) => { if (z > .13) q.set(0x33373d); else if (Y > .185) q.set(0x5a636e); else if (z < -.05 && Y > .12) q.set(Y > .16 ? 0x2f6e58 : 0x6b4a72); else q.multiplyScalar(.9 + (Y - .06) * 1.6); }));
    for (const s of [-1, 1]) B.push(shade(body([{ at: [s * .036, .134, -.046], r: [.014, .02] }, { at: [s * .052, .124, 0], r: [.012, .038] }, { at: [s * .046, .11, .06], r: [.01, .03] }, { at: [s * .022, .1, .125], r: [.008, .012] }], 0xa3a9b0, 6), (x, Y, z, q) => { if (z > .1 || (z > .04 && Y < .1)) q.set(0x2c3036); }), ...[.03, .068].map((z, i) => rod([s * (.05 - i * .004), .143 - i * .012, z], [s * (.0585 - i * .006), .092 + i * .002, z + .022], .0055, 0x24272c, .005, 4)), k.paint(new THREE.IcosahedronGeometry(.0052, 0), 0xe07a1c, s * .0185, .223, -.113), rod([s * .02, 0, -.008], [s * .02, .07, .004], .0045, 0xb8564c, .006, 4), box(.024, .005, .035, 0xb8564c, s * .02, .003, -.018));
    B.push(rod([0, .22, -.13], [0, .212, -.158], .006, 0x2e2c2b, .001, 4), box(.012, .008, .008, 0xe6e4de, 0, .226, -.133), rod([-.026, .208, -.152], [.026, .212, -.156], .008, 0xd6a052, .008, 5));
    cloth.push(...put(B, { at: [-.115, y, -.2], rot: [0, -1.75, 0], scale: 1.0 }));
    for (let i = 0; i < 4; i++) cloth.push(put(k.paint(new THREE.TetrahedronGeometry(.004 + hash(i, 3) * .004), 0xc48f4e), { at: [-.02 + hash(i, 1) * .1 - .05, y + .004, -.3 + hash(i, 2) * .1] }));
  }  else { paintP.push(lathe([[.05, 0], [.088, .07], [.04, .13], [0, .17]], BETTY, 6, .22, T, .04)); cloth.push(put(cyl(.03, .05, .2, 0x7a828c, 5), { at: [-.12, T + .12, -.2], rot: [0, 0, -.95] }), cyl(.02, .03, .12, 0x4c5a62, 5, -.04, T + .19, -.215)); }

  const pics = decal(k.merge(pic), 1024, 1024, g => atlas(g, k), { key: 'cafe-atlas', rough: .5 }), top2 = decal(k.merge(sail), 512, 512, (g, w, h) => canvas(g, w, h, k), { key: 'cafe-sail', rough: .92, clear: true, double: true });
  // sunlight soaks through the canvas; at night the cafe's lamps warm it a little
  const m = top2.mat; if (!m.userData.sun) { m.userData.sun = true; m.transparent = false; m.alphaTest = .5; m.userData.noShadow = false; m.shadowSide = THREE.DoubleSide; m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (!gl_FrontFacing) totalEmissiveRadiance += diffuseColor.rgb * mix(vec3(.42, .4, .33), vec3(.34, .23, .11), uNight);'); }; m.customProgramCacheKey = () => 'cafe-sail'; }
  const p = pics.mat; if (!p.userData.warm) { p.userData.warm = true; p.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.42, .31, .19) * uNight;'); }; p.customProgramCacheKey = () => 'cafe-atlas'; }
  const lit = Object.entries({ paint: paintP, matte, cloth }).map(([s, l]) => [s, l.flat(9).filter(Boolean)]).filter(e => e[1].length).map(([s, l]) => ({ geo: k.merge(l.map(g => g.index ? g.toNonIndexed() : g)), mat: underLamps(k, s, RIBLAMPS) }));
  return { parts: { gold, glow }, extra: [...lit, pics, top2] };
}
