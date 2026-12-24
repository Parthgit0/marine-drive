// London feral pigeon. One painted sheet (two coats: blue-bar and chequer) and one material for the whole bird.
// State: fly 0..1 (0 walks and pecks, 1 flaps). Optional: walk 0..1 (else worked out from how the bird really moves), morph 0..4 to choose the coat.
export const meta = {
  id: 'pigeon', name: 'Feral pigeon',
  about: 'Street pigeons descend from the wild rock dove, a bird of sea cliffs; to them a window ledge is just as good.',
  kind: 'animal',
  demo: { fly: 0, morph: 0 },
};

const W = 1024, H = 1024, css = h => '#' + h.toString(16).padStart(6, '0');
// where things are on the sheet, in pixels of one coat (1024 x 512)
const R = { wing: [0, 0, 560, 256], fold: [572, 4, 444, 196], body: [572, 212, 250, 292], tail: [836, 212, 180, 140], white: [840, 370, 40, 40], eye: [904, 366, 64, 64] };
const COAT = [
  { back: 0x818a96, pale: 0x8c95a1, bar: 0x1d1f24, prim: 0x565a61, tip: 0x2c2e33, chest: 0x555968, belly: 0x79818d, rump: 0xc2c7cc, check: 0 },
  { back: 0x6a717c, pale: 0x727a86, bar: 0x1b1d22, prim: 0x4b4f56, tip: 0x26282c, chest: 0x505464, belly: 0x666d79, rump: 0x7d848d, check: 1 },
];
let MAT = null;

/** A feather lying from its root (x,y) along angle a. */
function feather(c, x, y, len, w, a, fill, { tip, edge = .28, shaft = .25 } = {}) {
  c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -w * .3); c.quadraticCurveTo(len * .5, -w * .62, len * .86, -w * .42); c.quadraticCurveTo(len * 1.02, -w * .2, len, w * .06); c.quadraticCurveTo(len * .95, w * .46, len * .78, w * .5); c.quadraticCurveTo(len * .4, w * .6, 0, w * .3); c.closePath();
  if (tip) { const g = c.createLinearGradient(0, 0, len, 0); g.addColorStop(0, fill); g.addColorStop(.45, fill); g.addColorStop(.9, tip); fill = g; } c.fillStyle = fill; c.fill(); c.strokeStyle = `rgba(16,18,24,${edge})`; c.lineWidth = 1.6; c.stroke(); if (shaft) { c.strokeStyle = `rgba(20,22,28,${shaft})`; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(len * .95, 0); c.stroke(); } c.restore();
}
/** Overlapping rows of small feathers, back rows first, pointing along a. */
function scales(c, x0, y0, x1, y1, size, a, ink, k) {
  c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); c.lineWidth = 1.5; let r = 0;
  for (let y = y0 - size; y < y1 + size; y += size * .62, r++) for (let x = x0 - size; x < x1 + size; x += size) { const h = k.hash(Math.round(x), r); c.save(); c.translate(x + (r & 1) * size / 2, y); c.rotate(a); c.globalAlpha = .5 + h * .5; c.strokeStyle = ink; c.beginPath(); c.arc(0, 0, size * .55, -1.1, 1.1); c.stroke(); c.restore(); } c.restore();
}
function wing(c, k, P, under) {
  const main = under ? 0xc3c8cd : P.back, prim = css(under ? 0xa9aeb4 : P.prim), tip = css(under ? 0x63676c : P.tip), pale = css(under ? 0xd4d8db : P.pale), n = 10;
  for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), a = 1.42 - 1.29 * Math.pow(u, .8), len = 172 + 138 * Math.pow(u, .85) - (u > .95 ? 10 : 0); feather(c, 236 + u * 14, 72 - u * 28, len, 33 - u * 7, a, prim, { tip, edge: .4 }); }
  for (let i = 0; i < 11; i++) { const x = 252 - i * 25, len = 172 - i * 3.4; feather(c, x, 52, len, 35, 1.5 + i * .012, css(under ? 0xb4b9be : P.back), { edge: .3 }); if (!under) { c.save(); c.translate(x, 52); c.rotate(1.5 + i * .012); c.fillStyle = css(P.bar); c.globalAlpha = .93; c.beginPath(); c.roundRect(len * .72, -17, len * .19, 35, 5); c.fill(); c.restore(); } }
  // arm and hand: coverts over the roots of the flight feathers
  const arm = d => { c.beginPath(); c.moveTo(0, 46); c.quadraticCurveTo(130, 14, 236, 14); c.quadraticCurveTo(330, 18, 420, 52); c.quadraticCurveTo(340, 78 + d * .3, 262, 92 + d); c.quadraticCurveTo(120, 112 + d, 0, 108 + d); c.closePath(); };
  arm(24); c.fillStyle = under ? css(0xc0c5ca) : pale; c.fill(); c.save(); arm(24); c.clip(); scales(c, 0, 14, 420, 146, 21, 1.45, 'rgba(40,46,58,.34)', k);
  if (!under) { c.strokeStyle = css(P.bar); c.lineWidth = 19; c.globalAlpha = .92; c.beginPath(); c.moveTo(0, 122); c.quadraticCurveTo(110, 126, 214, 108); c.stroke(); c.globalAlpha = 1; if (P.check) checks(c, k, 0, 30, 250, 105, 1.45, css(P.bar)); } else { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 60, 240, 60); }
  const g = c.createLinearGradient(0, 14, 0, 60); g.addColorStop(0, 'rgba(50,56,68,.34)'); g.addColorStop(1, 'rgba(50,56,68,0)'); c.fillStyle = g; c.fillRect(0, 0, 420, 90); c.restore();
}
function checks(c, k, x0, y0, x1, y1, a, ink) { c.fillStyle = ink; let r = 0; for (let y = y0; y < y1; y += 17, r++) for (let x = x0; x < x1; x += 25) { const h = k.hash(Math.round(x) + 3, r + 7), s = 8 + h * 5; c.save(); c.translate(x + (r & 1) * 12.5, y); c.rotate(a); c.beginPath(); c.moveTo(-s, 0); c.lineTo(s * .4, -s * .85); c.lineTo(s * .9, 0); c.lineTo(s * .4, s * .85); c.closePath(); c.fill(); c.restore(); } }
/** Closed wing as it lies on the flank: x from shoulder to tip, y from the back down. */
function fold(c, k, P) {
  const [, , w, h] = R.fold; c.save(); c.beginPath(); c.rect(-4, -4, w + 8, h + 8); c.clip(); c.fillStyle = css(P.back); c.fillRect(-4, -4, w + 8, h + 8);
  // flight feathers, long and dark, run to the tip
  c.fillStyle = css(P.prim); c.beginPath(); c.moveTo(210, h + 8); c.lineTo(300, 60); c.lineTo(w + 8, -4); c.lineTo(w + 8, h + 8); c.fill();
  for (let i = 0; i < 8; i++) feather(c, 190 + i * 5, h - 4 - i * 15, 214 + i * 6, 25, -.05 - i * .012, css(P.prim), { tip: css(P.tip), edge: .6 });
  // tertials and secondaries over them
  for (let i = 0; i < 7; i++) feather(c, 140 + i * 9, h - 8 - i * 27, 116 + i * 12, 40, -.12 + i * .03, css(P.back), { edge: .4 });
  const bar = (x0, x1, x2, x3, wd) => { c.strokeStyle = css(P.bar); c.lineWidth = wd; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x0, h + 6); c.bezierCurveTo(x1, h * .7, x2, h * .4, x3, -6); c.stroke(); };
  // coverts
  c.fillStyle = css(P.pale); c.beginPath(); c.moveTo(-4, -4); c.lineTo(262, -4); c.bezierCurveTo(240, h * .4, 206, h * .7, 158, h + 6); c.lineTo(-4, h + 8); c.fill(); c.save(); c.clip(); scales(c, 0, 0, 270, h, 24, 0, 'rgba(38,44,56,.42)', k); if (P.check) checks(c, k, 34, 14, 236, h, 0, css(P.bar)); c.restore();
  bar(146, 192, 226, 248, 25); bar(208, 252, 288, 316, 27);
  c.strokeStyle = 'rgba(210,218,226,.4)'; c.lineWidth = 2; for (const d of [15, 78]) { c.beginPath(); c.moveTo(146 + d, h + 6); c.bezierCurveTo(192 + d, h * .7, 226 + d, h * .4, 248 + d, -6); c.stroke(); }
  // the breast feathers close over the shoulder, and shadow under the lower edge
  let g = c.createLinearGradient(0, 0, 70, 0); g.addColorStop(0, css(P.chest)); g.addColorStop(1, css(P.chest) + '00'); c.fillStyle = g; c.fillRect(-4, -4, 80, h + 8); g = c.createLinearGradient(0, h - 26, 0, h); g.addColorStop(0, 'rgba(20,22,30,0)'); g.addColorStop(1, 'rgba(20,22,30,.5)'); c.fillStyle = g; c.fillRect(-4, h - 26, w + 8, 34); c.restore();
}
/** Body: x from the spine (0) round to the belly, y from the breast back to the tail. */
function torso(c, k, P) {
  const [, , w, h] = R.body; c.save(); c.beginPath(); c.rect(-4, -4, w + 8, h + 8); c.clip(); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, css(P.chest)); g.addColorStop(.2, css(P.chest)); g.addColorStop(.42, css(P.belly)); g.addColorStop(1, css(P.belly)); c.fillStyle = g; c.fillRect(-4, -4, w + 8, h + 8);
  const b = c.createLinearGradient(0, 0, w * .5, 0); b.addColorStop(0, css(P.back)); b.addColorStop(.7, css(P.back)); b.addColorStop(1, css(P.back) + '00'); c.fillStyle = b; c.fillRect(-4, h * .26, w * .5 + 4, h);
  const r = c.createRadialGradient(0, h * .72, 10, 0, h * .72, 92); r.addColorStop(0, css(P.rump)); r.addColorStop(.6, css(P.rump)); r.addColorStop(1, css(P.rump) + '00'); c.fillStyle = r; c.fillRect(-4, h * .3, 110, h * .7);
  scales(c, 0, 0, w, h, 19, 1.57, 'rgba(34,38,50,.3)', k); const u = c.createLinearGradient(w * .6, 0, w, 0); u.addColorStop(0, 'rgba(30,32,42,0)'); u.addColorStop(1, 'rgba(30,32,42,.35)'); c.fillStyle = u; c.fillRect(w * .6, 0, w * .4 + 4, h + 4); c.restore();
}
/** Tail fan: x across, y from root to tip; a dark band before a thin pale edge. */
function tail(c, k, P) { const [, , w, h] = R.tail; for (let i = 0; i < 11; i++) { const o = [0, 10, 1, 9, 2, 8, 3, 7, 4, 6, 5][i], u = o / 10 * 2 - 1, a = Math.PI / 2 - u * .36, len = h * (1.0 - .07 * u * u); c.save(); c.translate(w / 2 + u * 30, -4); feather(c, 0, 0, len, 32, a, css(P.back), { edge: .4 }); c.rotate(a); c.fillStyle = css(P.bar); c.globalAlpha = .88; c.fillRect(len * .7, -14, len * .2, 28); c.restore(); } }

function material(k) {
  if (MAT) return MAT; const T = k.THREE, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  COAT.forEach((P, i) => {
    const on = ([x, y], f) => { c.save(); c.translate(x, y + i * 512); f(); c.restore(); };
    on([0, 0], () => { c.beginPath(); c.rect(0, 0, 560, 254); c.clip(); wing(c, k, P, false); }); on([0, 256], () => { c.beginPath(); c.rect(0, 0, 560, 254); c.clip(); wing(c, k, P, true); });
    on(R.fold, () => fold(c, k, P)); on(R.body, () => torso(c, k, P)); on(R.tail, () => tail(c, k, P)); on(R.white, () => { c.fillStyle = '#fff'; c.fillRect(-8, -8, 56, 56); });
    on(R.eye, () => { c.fillStyle = '#8d9096'; c.fillRect(-4, -4, 72, 72); for (const [r, f] of [[31, '#83878d'], [27, '#c2410f'], [22, '#ee7a1c'], [13, '#0a0a0c']]) { c.fillStyle = f; c.beginPath(); c.arc(32, 32, r, 0, 7); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(25, 23, 5, 0, 7); c.fill(); });
  });
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = MAT = new T.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .82, alphaTest: .42, side: T.DoubleSide }); m.name = 'pigeon';
  m.onBeforeCompile = s => {
    // a bird's size (in steps of 2%) tells the shader which coat it wears
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS; varying vec4 vS; varying float vC; varying vec3 vQ;').replace('#include <begin_vertex>', `#include <begin_vertex>
mat4 bm = modelMatrix;
#ifdef USE_INSTANCING
bm = instanceMatrix;
#endif
vS = aS; vQ = position; float cs = floor((length(aS.w > .5 ? bm[0].xyz : bm[1].xyz) - 1.) / .02 + .5); vC = abs(cs) < 2.5 ? cs : 0.; if (abs(vC) == 1.) vMapUv.y -= .5;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vS; varying float vC; varying vec3 vQ;').replace('#include <map_fragment>', `vec2 pu = vMapUv; if (!gl_FrontFacing && pu.x < .55) pu.y -= .25; vec4 px = texture2D(map, pu); diffuseColor.a = px.a; diffuseColor.rgb *= px.rgb / max(px.a, .3);`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (vS.y > .5) { float L = dot(diffuseColor.rgb, vec3(.3, .5, .2)); if (vC > .5 && vC < 1.5) diffuseColor.rgb *= .5; else if (vC < -1.5) diffuseColor.rgb = L * vec3(.86, .6, .5) + vec3(.012, .004, .002); else if (vC > 1.5) { float q = sin(vQ.z * 41. + sin(vQ.y * 60. + 1.) * 1.2 + vQ.x * 23.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .72, .7) * (.55 + min(L * 1.6, .45)), smoothstep(-.1, .12, q)); } }
if (vS.x > .01) { // neck feathers: green face on, purple at a glance
  vec3 vd = normalize(vViewPosition); float f = abs(dot(normal, vd)), w = smoothstep(.45, .95, f * .55 + (vS.z - .163) * 12.); vec3 gr = mix(vec3(.15, .08, .165), vec3(.05, .155, .115), w); diffuseColor.rgb = mix(diffuseColor.rgb, gr * (.75 + f * .7), vS.x * .72); roughnessFactor = mix(roughnessFactor, .36, vS.x); metalnessFactor = vS.x * .45; }`);
  }; m.customProgramCacheKey = () => 'pigeon'; return m;
}

// ---------- shapes
const mix = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** Smooth sheet through rows of points. uv(i, j) in sheet pixels, look(x, y, z) -> [hex or Color, sheen, coat]. */
function sheet(k, rows, uv, look, closed = false) {
  const T = k.THREE, n = rows.length, m = rows[0].length, g0 = new T.BufferGeometry(), ix = [], at = [], cols = closed ? m : m - 1; g0.setAttribute('position', new T.Float32BufferAttribute(rows.flat(2), 3));
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < cols; j++) { const J = (j + 1) % m, a = i * m + j, b = i * m + J, c = a + m, d = b + m; ix.push(a, b, c, b, d, c); at.push([i, j], [i, j + 1], [i + 1, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]); }
  g0.setIndex(ix); g0.computeVertexNormals(); const g = g0.toNonIndexed(), p = g.attributes.position, U = [], C = [], S = [], col = new T.Color();
  for (let i = 0; i < p.count; i++) { const [u, v] = uv(...at[i]); U.push(u / W, 1 - v / H); const [h, s = 0, f = 1] = look(p.getX(i), p.getY(i), p.getZ(i)); col.set(h); C.push(col.r, col.g, col.b); S.push(s, f, p.getY(i), 0); }
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(S, 4)); return g;
}
/** Rings [y, z, pitch, half width, up, down], first to last towards the bird's front. */
const loft = (k, rings, seg, uv, look) => sheet(k, rings.map(([y, z, a, w, u, d]) => Array.from({ length: seg }, (_, j) => { const f = j / seg * Math.PI * 2, v = Math.cos(f) * (Math.cos(f) > 0 ? u : d); return [Math.sin(f) * w, y + v * Math.cos(a), z + v * Math.sin(a)]; })), uv, look, true);
const inR = (r, u, v) => [r[0] + u * r[2], r[1] + v * r[3]], WHITE = () => inR(R.white, .5, .5);
const join = (k, list) => k.THREE && list.reduce((o, g) => { for (const n of ['position', 'normal', 'uv', 'color', 'aS']) (o[n] ||= []).push(g.attributes[n]); return o; }, {});
function one(k, ...list) { const a = join(k, list.flat()), g = new k.THREE.BufferGeometry(); for (const n in a) { const s = a[n][0].itemSize, f = new Float32Array(a[n].reduce((t, q) => t + q.array.length, 0)); let o = 0; for (const q of a[n]) { f.set(q.array, o); o += q.array.length; } g.setAttribute(n, new k.THREE.BufferAttribute(f, s)); } return g; }

const HIP = [0, .1, .01], NECK = [0, .15, -.045], SHO = [.03, .163, -.03], IN = .125, SPAN = .3;
const TORSO = [[.118, .106, 0, .008, .005, .006], [.119, .086, 0, .024, .014, .018], [.121, .06, 0, .036, .026, .031], [.124, .03, 0, .045, .034, .041], [.127, 0, 0, .05, .0375, .046], [.132, -.03, 0, .049, .0385, .047], [.138, -.052, 0, .043, .039, .043], [.143, -.069, 0, .031, .029, .032], [.147, -.079, 0, .016, .016, .017], [.148, -.0825, 0, .001, .001, .001]];
const THROAT = [[.138, -.032, .75, .041, .034, .037], [.163, -.053, .98, .034, .029, .034], [.186, -.065, 1.18, .0262, .0235, .0268], [.207, -.073, 1.3, .0202, .0185, .0205], [.23, -.0785, 1.4, .0152, .0165, .0145]];
const SKULL = [[.2345, -.0605, 0, .001, .001, .001], [.2345, -.063, 0, .0082, .0085, .011], [.235, -.07, 0, .0143, .0138, .015], [.2355, -.08, 0, .0165, .0162, .0155], [.235, -.0915, 0, .0146, .0142, .0135], [.233, -.1005, 0, .0103, .0098, .0098], [.231, -.1065, 0, .0062, .0056, .0062], [.231, -.1072, 0, .001, .001, .001]];
const CLOSED = [[.14, -.06, .036, .032, .8, 1.6], [.1335, -.036, .0518, .0445, .2, 1.95], [.128, -.004, .0548, .0466, 0, 2.08], [.1245, .028, .051, .0415, 0, 1.98], [.122, .058, .0438, .0335, 0, 1.8], [.1195, .09, .034, .0235, 0, 1.68], [.1165, .122, .0235, .0135, .22, 1.6], [.112, .158, .0135, .006, .9, 1.35]];
const PINK = 0xb86e6c;

export function build(k, detail) {
  const mat = material(k), far = detail > 0, E = g => ({ extra: [{ geo: g, mat }] }), rel = (g, p) => k.put(g, { at: p.map(v => -v) }), both = g => [g, k.put(g.clone(), { scale: [-1, 1, 1] })];
  const head = 0x5a616e, neck = 0x4d5362, neckLook = (x, y, z) => [y > .222 ? head : neck, .15 + .85 * (1 - sm(.2, .224, y)) * sm(.135, .155, y), 1];
  const pick = (a, i) => i.map(q => a[q]);
  // body: painted breast to tail, with the sheen running down on to the breast
  const TR = far ? pick(TORSO, [0, 3, 6, 9]).map(([y, z, a, w, u, d]) => [y, z, a, w * .92, u * .84, d]) : TORSO, seg = far ? 5 : 14, bodyUv = (i, j) => inR(R.body, 1 - Math.abs(1 - j / seg * 2), k.clamp((-TR[i][1] * -1 + .0825) / .19, 0, 1));
  const torsoG = loft(k, TR, seg, bodyUv, (x, y, z) => [0xffffff, .8 * (1 - sm(-.072, -.04, z)) * sm(.118, .152, y), 1]);
  const throat = loft(k, far ? pick(THROAT, [0, 4]) : THROAT, far ? 4 : 12, WHITE, neckLook), skull = loft(k, far ? [[.232, -.056, 0, .012, .014, .012], [.233, -.092, 0, .012, .013, .012], [.227, -.126, 0, .001, .001, .001]] : SKULL, far ? 4 : 12, WHITE, (x, y) => [head, .12, 1]);
  const flank = (rows, js) => { const n = CLOSED.length - 1; return sheet(k, rows.slice().reverse().map(i => { const [y, z, w, u, a, b] = CLOSED[i]; return js.map(q => { const lip = q > 1, f = mix(a, b, Math.min(q, 1)), r = (lip ? .84 : 1) * (i === 0 ? .86 : 1); return [Math.sin(f) * w * r, y + Math.cos(f) * u * r, z]; }); }), (i, j) => inR(R.fold, rows[rows.length - 1 - i] / n, Math.min(1, js[j])), () => [0xffffff, 0, 1]); };
  const vane = (x0, x1, nx, nz, px = 0) => sheet(k, Array.from({ length: nx + 1 }, (_, i) => Array.from({ length: nz + 1 }, (_, j) => { const x = mix(x0, x1, i / nx), c = j / nz; return [x - px, .013 * 4 * c * (1 - c) * (1 - x / SPAN * .6) - .004 * c, mix(-.045, .095, c)]; })), (i, j) => [(mix(x0, x1, i / nx) / SPAN) * 558 + 1, mix(1, 253, j / nz)], () => [0xffffff, 0, 1]);
  const fan = nx => sheet(k, [[.187, .037], [.135, .028], [.085, .016]].filter((_, i) => nx > 1 || i !== 1).map(([z, w], i) => Array.from({ length: nx + 1 }, (_, j) => { const u = j / nx * 2 - 1; return [u * w, mix(.119, .102, (z - .085) / .102) - Math.abs(u) ** 2 * .006, z]; })), (i, j) => inR(R.tail, j / nx, 1 - i / (nx > 1 ? 2 : 1)), () => [0xffffff, 0, 1]);
  const mark = g => { const a = g.attributes.aS.array; for (let i = 3; i < a.length; i += 4) a[i] = 1; return g; }, wings = f => { const [r, l] = both(f); return { r, l }; };

  if (far) {
    const legs = sheet(k, [[[-.02, .09, .012], [.02, .09, .012]], [[-.004, .018, 0], [.004, .018, 0]]], WHITE, () => [PINK, 0, 0]), w = wings(vane(0, SPAN, 1, 1)); k.put(w.r, { at: [.0, 0, 0] });
    return { joints: { body: { at: HIP, ...E(rel(one(k, torsoG, fan(1)), HIP)) }, head: { at: NECK.map((v, i) => v - HIP[i]), parent: 'body', ...E(mark(rel(one(k, throat, skull), NECK))) }, fold: { parent: 'body', ...E(rel(one(k, both(flank([0, 3, 7], [0, .5, 1])), legs), HIP)) }, wingR: { at: SHO.map((v, i) => v - HIP[i]), parent: 'body', ...E(w.r) }, wingL: { at: [-SHO[0], SHO[1] - HIP[1], SHO[2] - HIP[2]], parent: 'body', ...E(w.l) } }, animate };
  }
  // bill, white cere, orange eyes
  const bill = loft(k, [[.2305, -.103, -.12, .005, .004, .0048], [.2295, -.112, -.16, .0033, .003, .0031], [.228, -.121, -.3, .0026, .0026, .002], [.2245, -.1275, -.7, .0006, .0006, .0006]], 6, WHITE, () => [0x2e2d31, 0, 0]);
  const cere = both(k.put(loft(k, [[0, .0045, 0, .0004, .0004, .0004], [.0003, .001, 0, .0029, .0028, .0024], [0, -.0055, 0, .0007, .0007, .0007]], 5, WHITE, () => [0xd9d5cd, 0, 0]), { at: [.0022, .2338, -.1085], rot: [-.25, .12, 0] }));
  const eye = both((() => { const n = 10, r = .0047, rim = j => { const a = j / n * Math.PI * 2; return [0, Math.sin(a) * r, Math.cos(a) * r]; }; return k.put(sheet(k, [Array.from({ length: n }, (_, j) => rim(j)), Array.from({ length: n }, () => [.0021, 0, 0])], (i, j) => i ? inR(R.eye, .5, .5) : [R.eye[0] + 32 + Math.cos(j / n * Math.PI * 2) * 31, R.eye[1] + 32 - Math.sin(j / n * Math.PI * 2) * 31], () => [0xffffff, 0, 0], true), { at: [.0147, .2378, -.0875], rot: [0, .3, .1] }); })());
  // leg: feathered thigh, pink shank, three toes forward and one back
  const leg = () => { const thigh = loft(k, [[.041, -.002, Math.PI / 2, .0045, .0045, .0045], [.057, .001, Math.PI / 2, .013, .016, .016], [.088, .008, Math.PI / 2, .021, .032, .028]], 7, WHITE, () => [0x676e7a, 0, 1]), shank = loft(k, [[.004, -.004, Math.PI / 2, .0034, .0034, .0034], [.04, -.001, Math.PI / 2, .0032, .0034, .0034]], 5, WHITE, () => [PINK, 0, 0]);
    const toe = (a, len) => k.put(loft(k, [[.0036, .003, 0, .0034, .003, .0034], [.0034, -len * .55, 0, .0028, .003, .0032], [.0012, -len, 0, .0006, .0008, .001]], 3, WHITE, (x, y, z) => [z < -len * .9 ? 0x2a2426 : PINK, 0, 0]), { rot: [0, a, 0], at: [0, 0, -.004] }); return k.put(one(k, thigh, shank, toe(0, .031), toe(.62, .025), toe(-.62, .025), toe(Math.PI - .15, .015)), { scale: [1, .775, 1] }); };
  const inner = wings(vane(-.012, IN, 3, 3)), outer = wings(vane(IN - .02, SPAN, 3, 3, IN)), at = (s, y, z) => ({ at: [s * SHO[0], SHO[1] - HIP[1], SHO[2] - HIP[2]], parent: 'body' });
  return {
    joints: {
      body: { at: HIP, ...E(rel(torsoG, HIP)) }, tail: { at: [0, .119 - HIP[1], .085 - HIP[2]], parent: 'body', ...E(rel(fan(4), [0, .119, .085])) },
      head: { at: NECK.map((v, i) => v - HIP[i]), parent: 'body', ...E(mark(rel(one(k, throat, skull, bill, cere, eye), NECK))) },
      fold: { parent: 'body', ...E(rel(one(k, both(flank([0, 1, 2, 3, 4, 5, 6, 7], [0, .25, .5, .75, 1, 1.1]))), HIP)) },
      wingR: { ...at(1), ...E(inner.r) }, wingL: { ...at(-1), ...E(inner.l) }, tipR: { at: [IN, -.0012, 0], parent: 'wingR', ...E(outer.r) }, tipL: { at: [-IN, -.0012, 0], parent: 'wingL', ...E(outer.l) },
      legR: { at: [.021, .064, .008], ...E(rel(leg(), [0, .064, .004])) }, legL: { at: [-.021, .064, .008], ...E(rel(leg(), [0, .064, .004])) },
    }, animate,
  };
}

// ---------- movement
const birds = new WeakMap(); let born = 0; const SIZE = [1, .98, 1.02, .96, 1.04], TAU = Math.PI * 2, fr = x => x - Math.floor(x), rnd = (a, b) => fr(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453);
function animate(J, t, s) {
  // what we remember of each bird: its coat, and how far it has walked, so that feet and head keep step with the ground
  let b = birds.get(s); if (!b) { const r = rnd(born, 3); b = { m: born ? r < .42 ? 0 : r < .7 ? 1 : r < .86 ? 2 : r < .93 ? 3 : 4 : 0, t, x: NaN, z: 0, d: 0, w: 0, miss: 0 }; born++; birds.set(s, b); }
  const p = J.root.position, stand = !p.x && !p.z, f = Math.min(1, Math.max(0, s.fly ?? 0)), g = 1 - f; let walk, dist;
  if (stand) { walk = s.walk ?? sm(.0, .15, Math.sin(t * .8 + .4)); dist = t * .2; }
  else { const dt = t - b.t; if (dt > 0 && dt < .3) { const d = Math.hypot(p.x - b.x, p.z - b.z) || 0; if (d < .5) b.d += d; b.w += ((d / dt > .06 ? 1 : 0) - b.w) * Math.min(1, dt * 9); b.x = p.x; b.z = p.z; b.t = t; b.miss = 0; } else if (dt && ++b.miss > 4 || b.x !== b.x) { b.x = p.x; b.z = p.z; b.t = t; b.miss = 0; } walk = s.walk ?? b.w; dist = b.d; }
  walk *= g; const st = dist / .13 * TAU, step = fr(dist / .065), cyc = Math.floor(t / 4.2), u = fr(t / 4.2), kind = rnd(cyc, 1), still = g * (1 - walk);
  // pecking: down in a flick, up again, two or three times; otherwise it looks about in jerks
  let peck = 0; if (kind < .68) for (const c of [.22, .37, kind < .35 ? .52 : 9]) peck = Math.max(peck, sm(c - .06, c - .012, u) * (1 - sm(c + .012, c + .06, u))); if (s.peck !== undefined) peck = s.peck; else peck = (peck * .86 + (kind < .68 ? .14 * sm(.1, .18, u) * (1 - sm(.6, .7, u)) : 0)) * still;
  const gl = Math.floor(t / .7), look = (rnd(gl, 5) - .5) * 1.5, was = (rnd(gl - 1, 5) - .5) * 1.5, turn = mix(was, look, sm(0, .16, fr(t / .7))) * still * (1 - peck);
  // the head stays put over the ground while the body walks on, then darts forward
  const bob = step < .68 ? mix(-1, 1, step / .68) : mix(1, -1, sm(.68, 1, step));
  const ph = t * 36, glide = sm(.82, .95, Math.sin(t * 1.9)) * .8, amp = 1 - glide, up = Math.sin(ph), lag = Math.sin(ph - 1), open = sm(.12, .75, f), out = f > .14, size = SIZE[s.morph ?? (s.fly === undefined ? 0 : b.m)] ?? 1;
  J.body.scale.setScalar(size); J.body.position.set(0, .082 * size + .003 * Math.sin(st * 2) * walk - f * up * amp * .012, .01); J.body.rotation.set(-peck * .46 + f * .1, 0, Math.sin(st) * .05 * walk);
  J.head.position.set(0, .05 - f * .012 - peck * .012, -.055 + bob * .017 * walk - f * .012); J.head.rotation.set(-peck * 1.34 - f * .5, turn, 0); J.head.scale.set(1, 1 - f * .16, 1 + f * .04);
  J.fold.scale.setScalar(out ? 1e-4 : 1); J.fold.position.set(0, 0, 0);
  for (const [n, q] of [['R', 1], ['L', -1]]) {
    const w = J['wing' + n], e = J['tip' + n], l = J['leg' + n], sw = st + (q > 0 ? 0 : Math.PI);
    w.rotation.set(-f * .1 + amp * .22 * Math.cos(ph) * f, -q * (1 - open) * 1.1 + q * amp * .12 * up, q * (.22 + glide * .2 + .85 * up * amp) * open); w.scale.setScalar(out ? 1 : 1e-4);
    if (e) { e.rotation.set(0, -q * (.05 + .26 * Math.max(0, Math.cos(ph)) * amp + (1 - open) * .5), q * (.1 * glide + .55 * lag * amp - .1) * open); }
    if (l) { l.scale.set(size * (1 - f * .2), size * (1 - f * .15), size * (1 - f * .6)); l.position.set(q * .021 * size * (1 - f * .3), .064 * size + Math.max(0, Math.cos(sw)) * .012 * walk + f * .017, .008 + f * .016); l.rotation.set(Math.sin(sw) * .42 * walk - f * 1.35, 0, 0); }
  }
  if (J.tail) { J.tail.scale.set(1 + f * .75, 1, 1); J.tail.rotation.set(f * .08 + peck * .08, 0, 0); }
}
