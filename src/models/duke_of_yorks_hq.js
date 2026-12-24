// The Duke of York's Headquarters off King's Road, now the Saatchi Gallery: John Sanders' long yellow-brick front of 1801 with a great white Doric portico, looking over its green.
// Everything is laid out in the building's own frame: x runs along the main front to the viewer's right, z out towards the green, 0,0 at the left corner of the main block.
export const meta = {
  id: 'duke_of_yorks_hq', name: 'Duke of York\'s Headquarters',
  about: 'Built in 1801 as a school for soldiers\' children, many of them orphans. The Saatchi Gallery moved in in 2008.',
  kind: 'landmark', at: [51.4907, -0.1587], replaces: [35486, 37166, 37167, 37168, 37171, 37173, 46102],
  // the four columns and the steps of the portico
  solid: [[[-26.7, 8.1], [-20.3, 3.1], [-7.9, 19.1], [-14.3, 24.1]]],
};
const BRICK = 0x978870, ARCH = 0x9c7a5c, STONE = 0xc8c2b2, WHITE = 0xd9d5c9, SASH = 0xe6e2d8, SLATE = 0x5a6066, LEAD = 0x848a8d, DOOR = 0x23302c;
const Y1 = 5.1, Y2 = 9.9, YC = 13.35, YP = 14.85;               // first floor, second floor, cornice, top of the blocking course
const W = 65.6, D = 22.2, PX = 32.7, PW = 17.6, PD = 6.0;        // main block, middle and size of the portico

const mats = {};
/** One of the kit's materials with light added after dark. code: GLSL that adds to totalEmissiveRadiance; vUv2 carries the uv of each corner, kP the place in the model. */
function night(k, slot, name, code) {
  if (mats[name]) return mats[name]; const base = k.materials()[slot], m = mats[name] = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: base.roughness, metalness: base.metalness });
  m.onBeforeCompile = s => { base.onBeforeCompile(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vUv2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUv2 = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vUv2;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${code}`); };
  m.customProgramCacheKey = () => 'nt' + name; m.name = name; return m;
}
const PANES = 'totalEmissiveRadiance += vec3(1., .66, .33) * uNight * vUv2.x * (.3 + .55 * vUv2.y);', FLOOD = w => `totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .76, .47) * uNight * (${w});`;

export function build(k, detail) {
  const far = !!detail, near = !far, { THREE, box, cyl, lathe, rod, hash } = k;
  const S = {}, G = {}, C = new Map(), v = new THREE.Vector3(); let mx = new THREE.Matrix4(), seed = 1;
  const rnd = () => hash(seed++, 31), pick = a => a[Math.floor(rnd() * a.length)], lin = h => { let c = C.get(h); if (!c) C.set(h, c = new THREE.Color(h)); return c; };
  /** Raw quad, anticlockwise from outside. f: brightness, or one per corner. */
  function quad(slot, a, b, c, d, hex, f = 1, uv) {
    const o = S[slot] ||= { p: [], c: [], u: [] }, q = lin(hex), P = [a, b, c, d].map(p => v.set(p[0], p[1], p[2]).applyMatrix4(mx).toArray()), T = uv || [0, 0, 1, 1], t = [[T[0], T[1]], [T[2], T[1]], [T[2], T[3]], [T[0], T[3]]];
    for (const i of c === d ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) { const m = Array.isArray(f) ? f[i] : f; o.p.push(...P[i]); o.c.push(q.r * m, q.g * m, q.b * m); o.u.push(...t[i]); }
  }
  const add = (slot, g) => { for (const q of [g].flat(4)) { const n = q.index ? q.toNonIndexed() : q; n.applyMatrix4(mx); (G[slot] ||= []).push(n); } };
  const at = (x, y, z, ry, f) => { const old = mx; mx = old.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); f(); mx = old; };
  /** Work on the wall standing on the line a -> b (a on the viewer's left): x along it, y up, z out towards the viewer. */
  const wall = (a, b, f) => { const dx = b[0] - a[0], dz = b[1] - a[1]; at(a[0], 0, a[1], Math.atan2(-dz, dx), () => f(Math.hypot(dx, dz))); };
  const face = (slot, x0, x1, y0, y1, z, hex, f = 1, uv) => quad(slot, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], hex, f, uv);
  /** Block standing proud of a wall: no back. skip: sides never seen, any of 'l r t b'. */
  function blk(slot, x0, x1, y0, y1, z0, z1, hex, f = 1, skip = '') {
    face(slot, x0, x1, y0, y1, z1, hex, f); if (far && z1 - z0 < .3) return;
    if (!skip.includes('l')) quad(slot, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], hex, f); if (!skip.includes('r')) quad(slot, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], hex, f);
    if (!skip.includes('t')) quad(slot, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], hex, f); if (!skip.includes('b')) quad(slot, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], hex, f * .8);
  }
  /** Moulding: profile [[z,y],...] from below upwards, run along x0..x1, mitred by e0, e1 metres per metre of projection. */
  const course = (slot, x0, x1, prof, hex, e0 = 0, e1 = 0, f = 1) => { for (let i = 0; i < prof.length - 1; i++) { const [a, c] = prof[i], [b, d] = prof[i + 1]; quad(slot, [x0 - a * e0, c, a], [x1 + a * e1, c, a], [x1 + b * e1, d, b], [x0 - b * e0, d, b], hex, (d === c && b > a ? .8 : 1) * f); } };
  /** Drops triangles without area, joins everything in one slot. */
  const tidy = g => { const p = g.attributes.position.array, keep = []; for (let i = 0; i < p.length; i += 9) { const a = p[i + 3] - p[i], b = p[i + 4] - p[i + 1], c = p[i + 5] - p[i + 2], d = p[i + 6] - p[i], e = p[i + 7] - p[i + 1], f = p[i + 8] - p[i + 2]; if ((b * f - c * e) ** 2 + (c * d - a * f) ** 2 + (a * e - b * d) ** 2 > 1e-11) keep.push(i / 9); } if (keep.length * 9 === p.length) return g; for (const [n, q] of Object.entries(g.attributes)) { const w = q.itemSize * 3, o = new Float32Array(keep.length * w); keep.forEach((t, i) => o.set(q.array.subarray(t * w, t * w + w), i * w)); g.setAttribute(n, new THREE.BufferAttribute(o, q.itemSize)); } return g; };
  const geo = slot => { const o = S[slot], L = [...(G[slot] || [])]; if (o) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); g.computeVertexNormals(); L.push(g); } return L.length ? tidy(k.merge(L)) : null; };
  const parts = (...names) => Object.fromEntries(names.map(n => [n, geo(n)]).filter(a => a[1]));
  // --- openings
  const arc = (w, h, kind, n) => { const r = w / 2, rise = kind === 'round' ? r : kind === 'seg' ? w * .17 : 0; if (!rise) return [[-r, h], [r, h]]; return Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n), x = kind === 'round' ? Math.cos(a) * r : -r + i / n * w; return [x, h - rise + (kind === 'round' ? Math.sin(a) * r : rise * (1 - (x / r) ** 2))]; }); };
  const curve = o => arc(o.w, o.h, o.kind, far ? 6 : o.w > 2.6 ? 14 : 10).map(([x, y]) => [x + o.x, y + o.y]);
  /** Piece of wall x0..x1, y0..y1 with openings {x (centre), y, w, h, kind, d (depth)} side by side. */
  function panel(slot, x0, x1, y0, y1, z, hex, ops = [], g = [.95, .95, 1, 1]) {
    let c = x0; for (const o of ops) {
      const a = o.x - o.w / 2, b = o.x + o.w / 2, d = o.d ?? .25, P = curve(o), ys = P[0][1], h2 = o.rev ?? hex, s2 = o.rslot ?? slot; if (a - c > .005) face(slot, c, a, y0, y1, z, hex, g); if (o.y > y0 + .005) face(slot, a, b, y0, o.y, z, hex, g);
      for (let i = 0; i < P.length - 1; i++) { const [p, q] = [P[i], P[i + 1]]; if (y1 - Math.min(p[1], q[1]) > .005) quad(slot, [...p, z], [...q, z], [q[0], y1, z], [p[0], y1, z], hex); quad(s2, [...p, z - d], [...q, z - d], [...q, z], [...p, z], h2, .72); }
      quad(s2, [a, o.y, z], [a, o.y, z - d], [a, ys, z - d], [a, ys, z], h2, .9); quad(s2, [b, o.y, z - d], [b, o.y, z], [b, ys, z], [b, ys, z - d], h2, .9); if (o.y > y0 + .005) quad(s2, [a, o.y, z], [b, o.y, z], [b, o.y, z - d], [a, o.y, z - d], h2); c = b;
    } if (x1 - c > .005) face(slot, c, x1, y0, y1, z, hex, g);
  }
  /** Window in an opening: glass that is lit in some rooms, frame, bars nx by ny. meet: the thick rail of a sash, as a share of the height. */
  function sash(o, z, { nx = 2, ny = 4, hex = 0xe3dfd3, meet = .5, on = -1, blind = true, glass = 0x3b464b, thin = .028 } = {}) {
    const a = o.x - o.w / 2, b = o.x + o.w / 2, g = z - (o.d ?? .25), t = .75 + rnd() * .5, P = curve(o), ys = P[0][1], r = rnd(), l = on >= 0 ? on : r < .5 ? .02 : .35 + rnd() * .5, H = o.h, uv = (p, q) => [l, (p - o.y) / H, l, (q - o.y) / H];
    face('panes', a, b, o.y, ys, g, glass, [t * .8, t * .8, t * 1.2, t * 1.2], uv(o.y, ys)); if (o.kind) for (let i = 0; i < P.length - 1; i++) quad('panes', [P[i][0], ys, g], [P[i + 1][0], ys, g], [...P[i + 1], g], [...P[i], g], glass, t * 1.2, uv(ys, ys + 1));
    if (far) { if (!o.plain) { face('white', o.x - .04, o.x + .04, o.y, ys, g + .03, hex); face('white', a, b, o.y + H * meet - .04, o.y + H * meet + .04, g + .03, hex); } return; }
    if (blind && !o.kind && rnd() > .62) { const h = (ys - o.y) * (.15 + rnd() * .4); face('white', a, b, ys - h, ys, g + .008, 0xbcb4a0, .8); }
    const F = (x0, x1, y0, y1, q = .05) => blk('white', x0, x1, y0, y1, g, g + q, hex, 1, x1 - x0 < y1 - y0 ? 'tb' : 'lr'), m = .06; F(a, a + m, o.y, ys, .07); F(b - m, b, o.y, ys, .07); F(a, b, o.y, o.y + .09, .07); if (!o.kind) F(a, b, ys - m, ys, .07);
    for (let i = 1; i < nx; i++) { const x = a + o.w * i / nx, top = o.kind ? curveY(P, x) : ys; F(x - thin / 2, x + thin / 2, o.y, top, .035); } for (let j = 1; j < ny; j++) { const y = o.y + H * j / ny; if (y < ys - .05) F(a, b, y - thin / 2, y + thin / 2, .035); } if (meet) F(a, b, o.y + H * meet - .035, o.y + H * meet + .035, .08);
    if (o.kind) { if (H * meet < ys - o.y - .3 || !meet) F(a, b, ys - .035, ys + .035, .06); for (let i = 0; i < P.length - 1; i++) { const [p, q] = [P[i], P[i + 1]], sh = ([x, y]) => [o.x + (x - o.x) * .93, ys + (y - ys) * .93 - .005]; quad('white', [...sh(p), g + .07], [...sh(q), g + .07], [...q, g + .07], [...p, g + .07], hex); } }
  }
  const curveY = (P, x) => { for (let i = 0; i < P.length - 1; i++) if (x <= P[i + 1][0]) return P[i][1] + (P[i + 1][1] - P[i][1]) * (x - P[i][0]) / (P[i + 1][0] - P[i][0]); return P[0][1]; };
  /** Raised band following the head of an arched opening, from r0 to r1 outside its edge, standing p proud. */
  function hood(slot, o, r0, r1, z, p, hex, n = 0, key = 0) {
    const r = o.w / 2, cy = o.y + o.h - r, m = n || (far ? 6 : 12), pt = (a, q) => [o.x + Math.cos(a) * (r + q), cy + Math.sin(a) * (r + q)];
    for (let i = 0; i < m; i++) { const A = Math.PI * (1 - i / m), B = Math.PI * (1 - (i + 1) / m), gap = n ? .012 : 0, q = [pt(A - gap, r0), pt(B + gap, r0), pt(B + gap, r1), pt(A - gap, r1)], f = n ? .92 + rnd() * .14 : 1; quad(slot, ...q.map(c => [...c, z + p]), hex, f); if (far) continue; quad(slot, [...q[0], z], [...q[1], z], [...q[1], z + p], [...q[0], z + p], hex, .75 * f); quad(slot, [...q[3], z + p], [...q[2], z + p], [...q[2], z], [...q[3], z], hex, f); }
    if (key && !far) keystone(slot, o.x, cy + r, key, z, p, hex);
  }
  function keystone(slot, x, y, s, z, p, hex) { const c = .13 * s, y0 = y - .05, y1 = y + .42 * s, f = z + p + .08; quad(slot, [x - c, y0, f], [x + c, y0, f], [x + c * 1.5, y1, f + .04], [x - c * 1.5, y1, f + .04], hex, 1.04); quad(slot, [x - c, y0, z], [x - c, y0, f], [x - c * 1.5, y1, f + .04], [x - c * 1.5, y1, z], hex, .85); quad(slot, [x + c, y0, f], [x + c, y0, z], [x + c * 1.5, y1, z], [x + c * 1.5, y1, f + .04], hex, .85); quad(slot, [x - c, y0, z], [x + c, y0, z], [x + c, y0, f], [x - c, y0, f], hex, .7); quad(slot, [x - c * 1.5, y1, f + .04], [x + c * 1.5, y1, f + .04], [x + c * 1.5, y1, z], [x - c * 1.5, y1, z], hex); }
  // --- carving
  function swag(slot, x, y, w, z, r, hex) { if (far) return; const m = 9, b = Array.from({ length: m }, (_, i) => { const t = i / (m - 1) * 2 - 1; return { at: [x + t * w / 2, y - w * .24 * (1 - t * t), z + r * .3], r: r * (.5 + .8 * (1 - t * t)) * (i % 2 ? 1.2 : .85) }; }); add(slot, k.body(b, hex, 6)); for (const s of [-1, 1]) add(slot, k.body([{ at: [x + s * w / 2, y + .1, z + .04], r: r * .8 }, { at: [x + s * w / 2, y - .02, z + .05], r }, { at: [x + s * w / 2, y - w * .36, z + .03], r: r * .3 }], hex, 5)); }
  function shield(slot, x, y, z, s, hex) { if (far) return; const g = [k.put(lathe([[0, .17], [.2, .13], [.3, .05], [.34, .07], [.4, .06], [.42, 0]], hex, 12), { rot: [Math.PI / 2, 0, 0], scale: [1, 1.25, 1] })]; for (const q of [-1, 1]) g.push(k.body([{ at: [q * .12, .62, .06], r: .05 }, { at: [q * .38, .5, .1], r: .09 }, { at: [q * .52, .2, .09], r: .08 }, { at: [q * .44, -.15, .08], r: .06 }, { at: [q * .5, -.42, .08], r: .09 }, { at: [q * .2, -.6, .06], r: .05 }], hex, 5)); add(slot, k.put(g, { at: [x, y, z], scale: s })); }
  /** Leaf scrolls running out both ways from the middle, to fill a panel or a pediment. */
  function scrolls(slot, x, y, z, w, h, hex, n = 3) { if (far) return; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const c = x + s * w / 2 * (i + .75) / (n + .3), r = h * .42 * (1 - i / n * .45), P = []; for (let j = 0; j <= 9; j++) { const a = j / 9 * 5.2 + (i % 2 ? Math.PI : 0), q = r * (1 - j / 9 * .78); P.push({ at: [c + s * Math.cos(a) * q * 1.15, y + Math.sin(a) * q * (i % 2 ? 1 : -1), z + .03], r: r * .17 * (1.15 - j / 12) }); } add(slot, k.body(P, hex, 4)); add(slot, k.put(lathe([[0, .06], [r * .24, .03], [r * .28, 0]], hex, 7), { at: [c, y, z + .02], rot: [Math.PI / 2, 0, 0] })); } }
  /** Three-quarter column with a leafy capital, axis on the wall face. */
  function corinthian(slot, x, y, h, r, z, hex) {
    const n = far ? 8 : 18, ch = r * 2.3, g = [box(r * 2.7, r * .4, r * 2.7, hex, 0, r * .2), lathe([[r * 1.32, r * .4], [r * 1.35, r * .55], [r * 1.12, r * .8], [r * 1.2, r * .95], [r, r * 1.1], [r * .99, h * .35], [r * .86, h - ch], [r * .95, h - ch + .03], [r * .8, h - ch + .08], [r * .85, h - ch * .5], [r * 1.2, h - r * .35]], hex, n), box(r * 2.5, r * .35, r * 2.5, hex, 0, h - r * .17)];
    if (near) { for (let q = 0; q < 2; q++) for (let i = 0; i < 8; i++) { const a = (i + q * .5) / 8 * 6.283, y0 = h - ch + .06 + q * ch * .3, R = r * (.86 + q * .06); if (Math.cos(a) < -.4) continue; g.push(k.put(k.body([{ at: [0, 0, 0], r: [r * .24, r * .06] }, { at: [0, ch * .28, r * .06], r: [r * .27, r * .06] }, { at: [0, ch * .42, r * .24], r: [r * .15, r * .07] }, { at: [0, ch * .36, r * .36], r: .008 }], hex, 4), { at: [Math.sin(a) * R, y0, Math.cos(a) * R], rot: [0, a, 0] })); } for (const s of [-1, 1]) g.push(k.put(cyl(r * .3, r * .3, r * .22, hex, 9), { at: [s * r * 1.05, h - r * .62, r * 1.05], rot: [Math.PI / 2, 0, -s * .78] })); }
    add(slot, k.put(g, { at: [x, y, z] }));
  }
  /** Row of turned balusters between rails, along x. */
  function rail(slot, x0, x1, y, h, z, hex, gap = .3) { blk(slot, x0, x1, y, y + h * .16, z - .28, z, hex, 1, 'b'); blk(slot, x0, x1, y + h * .84, y + h, z - .32, z + .03, hex); if (far) { face(slot, x0, x1, y + h * .16, y + h * .84, z - .15, hex, .62); return; } const n = Math.max(1, Math.floor((x1 - x0) / gap)); for (let i = 0; i < n; i++) add(slot, lathe([[.055, 0], [.1, h * .2], [.045, h * .48], [.065, h * .68]], hex, 6, x0 + (i + .5) * (x1 - x0) / n, y + h * .16, z - .14)); }
  /** Blocks under a cornice. */
  const dentils = (slot, x0, x1, y0, y1, z, p, w, pitch, hex) => { if (far) return; const n = Math.round((x1 - x0) / pitch); for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * (x1 - x0) / n; blk(slot, x - w / 2, x + w / 2, y0, y1, z, z + p, hex, 1, 't'); } };
  const A0 = [-34.8, -13.9], RY = Math.atan2(-52.1, 39.9), inFrame = f => at(A0[0], 0, A0[1], RY, f);

  /** One stretch of brick wall. n bays; lv: which floors have windows; simple: flat windows only, for walls nobody comes near. */
  function front(a, b, n, { h = 0, simple = false, skip = [], ends = [0, 0], low = false } = {}) {
    wall(a, b, L => {
      const s = L / n, xs = Array.from({ length: n }, (_, i) => (i + .5) * s), op = (y, w, hh, o = {}) => xs.filter((_, i) => !skip.includes(i)).map(x => ({ x, y, w, h: hh, d: .16, ...o })), yc = YC + h, yp = YP + h, y2 = Y2 + h * .8;
      // ground floor: windows inside round-headed recesses
      const rec = far ? op(1.5, 1.4, 2.55, { kind: 'round', d: .16 }) : op(.75, 2.35, 3.65, { kind: 'round', d: .3 }), g = [.86, .86, 1, 1]; panel('brick', 0, L, 0, Y1, 0, BRICK, simple ? [] : rec, g);
      if (simple) op(1.55, 1.35, 2.5).forEach(o => { face('panes', o.x - .68, o.x + .68, o.y, o.y + o.h, .02, 0x3b464b, .9, [rnd() > .5 ? .5 : 0, 0, .5, 1]); if (near) { face('white', o.x - .03, o.x + .03, o.y, o.y + o.h, .035, SASH); face('white', o.x - .68, o.x + .68, o.y + 1.2, o.y + 1.28, .035, SASH); } });
      else if (far) rec.forEach(o => sash(o, 0, { hex: SASH })); else rec.forEach(o => { const wo = { x: o.x, y: 1.5, w: 1.4, h: 2.55, kind: 'round', d: .16 }; at(0, 0, -.3, 0, () => { panel('brick', o.x - 1.18, o.x + 1.18, .75, 4.45, 0, BRICK, [wo], .97); sash(wo, 0, { nx: 3, ny: 5, hex: SASH }); if (near) blk('stone', o.x - .85, o.x + .85, 1.36, 1.5, 0, .12, STONE); }); if (near) { hood('brick', o, .0, .26, 0, .012, ARCH, 15); } });
      blk('stone', 0, L, 0, .42, 0, .1, 0x9d988b, 1, 'b');
      // stone band, tall first-floor windows, smaller ones above
      const f1 = op(Y1 + .75, 1.42, 2.95), f2 = op(y2 + .55, 1.42, 1.85); panel('brick', 0, L, Y1, y2, 0, BRICK, simple ? [] : f1); panel('brick', 0, L, y2, yp - .2, 0, BRICK, simple ? [] : f2);
      for (const [F, ny, meet] of [[f1, 6, .5], [f2, 4, .5]]) F.forEach(o => { if (simple) { face('panes', o.x - .7, o.x + .7, o.y, o.y + o.h, .02, 0x3b464b, .8 + rnd() * .5, [rnd() > .5 ? .5 : 0, 0, .5, 1]); if (near) { face('white', o.x - .03, o.x + .03, o.y, o.y + o.h, .035, SASH); face('white', o.x - .7, o.x + .7, o.y + o.h / 2 - .04, o.y + o.h / 2 + .04, .035, SASH); } return; }
        sash(o, 0, { nx: 3, ny, meet, hex: SASH }); if (near) { const c = 9, t = o.y + o.h; for (let i = 0; i < c; i++) { const p = -.5 + i / c, q = -.5 + (i + 1) / c, w0 = 1.42, w1 = 1.95; quad('brick', [o.x + p * w0, t, .012], [o.x + q * w0 - .012, t, .012], [o.x + q * w1 - .012, t + .36, .012], [o.x + p * w1, t + .36, .012], ARCH, .88 + rnd() * .2); } blk('stone', o.x - .84, o.x + .84, o.y - .13, o.y, 0, .12, STONE); } });
      course('stone', 0, L, [[0, Y1 + .02], [.1, Y1 + .05], [.1, Y1 + .4], [0, Y1 + .46]], STONE, ...ends);
      course('stone', 0, L, [[0, yc - .1], [.08, yc - .06], [.12, yc + .08], [.4, yc + .2], [.46, yc + .24], [.46, yc + .42], [.52, yc + .5], [0, yc + .58]], STONE, ...ends); blk('stone', 0, L, yc + .55, yp, -.35, .04, STONE, 1, 'b');
    });
  }
  const rect = (x0, z0, x1, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]; // front left, front right, back right, back left
  /** Roof behind the parapet, with chimney stacks. */
  function lid(x0, z0, x1, z1, y, stacks = []) { const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; add('roof', k.prism([[x0 + .1, z0 + .1], [x0 + .1, z1 - .1], [x1 - .1, z1 - .1], [x1 - .1, z0 + .1]], y - .3, y - .1, LEAD)); if (w > d) at(cx, 0, cz, 0, () => add('roof', k.roof(w - 2, d - 2, 3.1, SLATE, 'hip', y - .2))); else at(cx, 0, cz, Math.PI / 2, () => add('roof', k.roof(d - 2, w - 2, 2.9, SLATE, 'hip', y - .2)));
    for (const [x, z, r] of stacks) at(x, y - .3, z, r || 0, () => { add('brick', box(2.6, 4.6, .95, BRICK, 0, 2.3)); add('stone', box(2.8, .2, 1.15, STONE, 0, 4.55)); if (near) for (let i = 0; i < 5; i++) add('plain', cyl(.12, .16, .62, 0xa8693f, 8, -1.05 + i * .52, 4.95)); }); }

  inFrame(() => {
    // ---------- main block, thirteen windows wide
    const [a, b, c, d] = rect(0, -D, W, 0); const pl = PX - PW / 2, pr = PX + PW / 2; front(a, [pl, 0], 5, { ends: [1, 0] }); front([pr, 0], b, 5, { ends: [0, 1] });
    wall([pl, 0], [pr, 0], L => { face('brick', 0, L, 11.2, YP - .2, 0, BRICK); blk('stone', 0, L, YC + .55, YP, -.35, .04, STONE, 1, 'b'); }); front(d, a, 4, { ends: [1, 1], skip: [0, 1] }); front(b, c, 4, { ends: [1, 1], skip: [2, 3] }); front(c, d, 13, { simple: true, ends: [1, 1] });
    lid(0, -D, W, 0, YP - .35, [[8, -7], [22, -15], [43.5, -15], [57.6, -7]]);

    // ---------- behind the portico: white wall, three doors, windows over
    at(PX - PW / 2, 0, 0, 0, () => {
      const xs = [PW / 2 - 5.05, PW / 2, PW / 2 + 5.05], dr = xs.map((x, i) => ({ x, y: .75, w: i === 1 ? 2.5 : 1.9, h: i === 1 ? 4.5 : 3.7, kind: 'round', d: .45 })), up = xs.map(x => ({ x, y: 6.8, w: 1.5, h: 3, d: .25 }));
      panel('plain', 0, PW, 0, 5.9, .1, WHITE, dr, [.85, .85, .97, .97]); panel('plain', 0, PW, 5.9, 11.4, .1, WHITE, up); blk('plain', 0, PW, 5.75, 6.05, .1, .24, WHITE);
      up.forEach(o => { sash(o, .1, { nx: 3, ny: 6, hex: SASH, blind: false }); if (near) { for (const s of [-1, 1]) blk('plain', o.x + s * .85 - .1, o.x + s * .85 + .1, o.y, o.y + o.h + .2, .1, .2, WHITE); blk('plain', o.x - .95, o.x + .95, o.y + o.h, o.y + o.h + .2, .1, .2, WHITE); blk('plain', o.x - 1.05, o.x + 1.05, o.y - .15, o.y, .1, .28, WHITE); } });
      dr.forEach((o, i) => { const z = -.35, r = o.w / 2, t = o.y + o.h - r, x0 = o.x - r, x1 = o.x + r; hood('plain', o, .0, .22, .1, .1, WHITE, 0, near ? 1.3 : 0); if (near) for (const s of [-1, 1]) blk('plain', o.x + s * (r + .11) - .11, o.x + s * (r + .11) + .11, .75, t, .1, .2, WHITE);
        face('inside', x0 - .2, x1 + .2, .75, t + r, z - 1.6, 0xb9ad96, .8); quad('inside', [x0, .75, z], [x1, .75, z], [x1, .75, z - 1.6], [x0, .75, z - 1.6], 0x8a7a62); if (far) { face('paint', x0, x1, .75, t, z, DOOR); return; }
        const F = (p, q, y0, y1, hx = DOOR) => blk('paint', p, q, y0, y1, z - .03, z + .06, hx); F(x0, x0 + .1, .75, t); F(x1 - .1, x1, .75, t); F(x0, x1, t - .06, t + .12, 0xd9d5c9); F(o.x - .07, o.x + .07, .75, t); F(x0, x1, .75, 1.05); F(x0, x1, 1.75, 1.85); F(x0, x1, t - .2, t - .06); face('clear', x0, x1, .75, t, z, 0x9fb0b2);
        const n = 7; for (let j = 0; j <= n; j++) { const a = Math.PI * j / n; if (j && j < n) add('white', rod([o.x + Math.cos(a) * r * .28, t + .1 + Math.sin(a) * r * .28, z], [o.x + Math.cos(a) * r * .98, t + .1 + Math.sin(a) * r * .9, z], .022, SASH, .022, 4)); } const P = curve(o); for (let j = 0; j < P.length - 1; j++) quad('clear', [P[j][0], t, z], [P[j + 1][0], t, z], [...P[j + 1], z], [...P[j], z], 0x9fb0b2);
        for (const s of [-1, 1]) blk('gold', o.x + s * .16 - .02, o.x + s * .16 + .02, 1.95, 2.5, z + .06, z + .13, 0xb79a5c); });
      // ---------- the portico: steps, four great columns, entablature, pediment
      const cz = PD - 1.25, r = .8, y0 = .75, H = 10.35, yE = y0 + H, cx = [1.35, 6.3, 11.3, 16.25]; // yE = underside of the entablature
      quad('stone', [0, y0, .1], [PW, y0, .1], [PW, y0, PD], [0, y0, PD], 0x9b968a); // (seen from above only)
      add('stone', k.prism([[0, 0], [0, PD], [PW, PD], [PW, 0]], 0, y0, 0xb3ada0)); for (let i = 0; i < 4; i++) add('stone', k.prism([[-.38 * (4 - i) + .02, 0], [-.38 * (4 - i) + .02, PD + .38 * (4 - i)], [PW + .38 * (4 - i) - .02, PD + .38 * (4 - i)], [PW + .38 * (4 - i) - .02, 0]], 0, .15 * (i + 1), i % 2 ? 0xb1ab9e : 0xaba598));
      const col = (x, z) => add('plain', lathe(far ? [[r * 1.36, .3], [r * 1.3, .6], [r, .72], [r * .97, H * .55], [r * .85, H - .86], [r * .9, H - .55], [r * 1.2, H - .27]] : [[r * 1.28, .32], [r * 1.36, .4], [r * 1.36, .5], [r * 1.24, .58], [r * 1.05, .64], [r, .72], [r * .995, H * .32], [r * .96, H * .6], [r * .86, H - 1.0], [r * .85, H - .86], [r * .93, H - .84], [r * .93, H - .78], [r * .86, H - .76], [r * .86, H - .56], [r * .95, H - .53], [r * .97, H - .47], [r * 1.18, H - .32], [r * 1.2, H - .27]], WHITE, far ? 12 : 36, x, y0, z));
      for (const x of cx) { col(x, cz); blk('plain', x - r * 1.4, x + r * 1.4, y0, y0 + .33, cz - r * 1.4, cz + r * 1.4, WHITE, .95, 'b'); quad('plain', [x + r * 1.4, y0, cz - r * 1.4], [x - r * 1.4, y0, cz - r * 1.4], [x - r * 1.4, y0 + .33, cz - r * 1.4], [x + r * 1.4, y0 + .33, cz - r * 1.4], WHITE); add('plain', box(r * 2.62, .28, r * 2.62, WHITE, x, yE - .14, cz)); }
      for (const x of [cx[0], cx[3]]) { blk('plain', x - .72, x + .72, y0, yE, .1, .42, WHITE, 1, 'tb'); blk('plain', x - .84, x + .84, y0, y0 + .5, .1, .54, WHITE, 1, 'b'); blk('plain', x - .86, x + .86, yE - .36, yE, .1, .56, WHITE, 1, 't'); }
      const e = .82, zf = cz + e, zb = cz - e, xl = cx[0] - e, xr = cx[3] + e, yF = yE + .75, yG = yF + .95; // architrave, frieze, cornice
      const wallOf = (p, q, inn) => wall(p, q, L => { face('plain', 0, L, yE, yF, 0, WHITE); if (inn) return; blk('plain', 0, L, yF - .1, yF, 0, .08, WHITE, 1, 'lr'); face('plain', 0, L, yF, yG, 0, WHITE); course('plain', 0, L, [[0, yG - .08], [.12, yG], [.12, yG + .12], [.62, yG + .2], [.62, yG + .42], [.72, yG + .52], [0, yG + .6]], WHITE, 1, 1);
        if (near) { const n = Math.round(L / 1.25), s = (L - .62) / n; for (let i = 0; i <= n; i++) { const x = .31 + i * s; for (const t of [-.2, 0, .2]) blk('plain', x + t - .075, x + t + .075, yF, yG - .1, 0, .07, WHITE, .98, 'tb'); blk('plain', x - .3, x + .3, yG - .1, yG - .02, 0, .1, WHITE); blk('plain', x - .29, x + .29, yF - .17, yF - .1, 0, .06, WHITE); blk('plain', x - .28, x + .28, yG + .1, yG + .2, .12, .56, WHITE, .95, 't'); } } });
      wallOf([xl, zf], [xr, zf]); wallOf([xl, 0], [xl, zf]); wallOf([xr, zf], [xr, 0]); wallOf([xr - 2 * e, zb], [xl + 2 * e, zb], 1); wallOf([xl + 2 * e, zb], [xl + 2 * e, 0], 1); wallOf([xr - 2 * e, 0], [xr - 2 * e, zb], 1); // outer faces, then the inner side
      quad('plain', [xl, yE, zb], [xr, yE, zb], [xr, yE, zf], [xl, yE, zf], WHITE, .85); for (const x of [xl, xr - 2 * e]) quad('plain', [x, yE, 0], [x + 2 * e, yE, 0], [x + 2 * e, yE, zb], [x, yE, zb], WHITE, .85); quad('plain', [xl, yF, 0], [xr, yF, 0], [xr, yF, zb], [xl, yF, zb], WHITE, .8); // soffits and ceiling
      if (near) for (let i = 1; i < 7; i++) { const x = xl + 1.6 + i * (xr - xl - 3.2) / 7; blk('plain', x - .12, x + .12, yF - .28, yF, .1, zb, WHITE, .85, 'tr'); }
      const yT = yG + .58, hw = (xr - xl) / 2 + .72, rise = 3.35, m = PW / 2, tr = (s, z0, z1, y, t) => { const o = [m + s * hw, y], p = [m, y + rise]; const F = (...v) => quad('plain', ...(s < 0 ? v : [v[1], v[0], v[3], v[2]]), WHITE); F([...o, z1], [...p, z1], [p[0], p[1] + t, z1 + .12], [o[0], o[1] + t, z1 + .12]); F([...o, z0], [...p, z0], [...p, z1], [...o, z1]); };
      quad('plain', [m - hw, yT, zf + .02], [m + hw, yT, zf + .02], [m, yT + rise, zf + .02], [m, yT + rise, zf + .02], WHITE, .93); for (const s of [-1, 1]) { tr(s, zf, zf + .5, yT - .02, .42); if (near) { tr(s, zf, zf + .16, yT - .32, .2); for (let i = 1; i < 11; i++) { const t = i / 11.4, x = m + s * hw * (1 - t), y = yT + rise * t; blk('plain', x - .2, x + .2, y - .2, y - .02, zf, zf + .4, WHITE, .92, 't'); } } }
      for (const s of [-1, 1]) { const o = [m + s * (hw + .06), yT + .4], p = [m, yT + rise + .4], v = [[...o, zf + .62], [...p, zf + .62], [...p, -5], [...o, -5]]; quad('roof', ...(s < 0 ? v : [v[1], v[0], v[3], v[2]]), LEAD); }
      if (near) for (const x of [(cx[0] + cx[1]) / 2, PW / 2, (cx[2] + cx[3]) / 2]) { add('metal', rod([x, yF, 2.4], [x, 5.7, 2.4], .02, 0x222426, .02, 5)); for (const s of [0, 1, 2, 3]) add('metal', rod([x + [-.2, .2, .2, -.2][s], 5.65, 2.4 + [-.2, -.2, .2, .2][s]], [x + [-.14, .14, .14, -.14][s], 4.85, 2.4 + [-.14, -.14, .14, .14][s]], .018, 0x222426, .018, 4)); add('metal', [box(.5, .05, .5, 0x222426, x, 5.67, 2.4), k.spire(.24, 5.69, 6.0, 0x222426, 4, .04).translate(x, 0, 2.4), box(.32, .05, .32, 0x222426, x, 4.84, 2.4)]); add('glow', cyl(.1, .08, .4, 0xffe3b0, 8, x, 5.2, 2.4)); }
    });

    // ---------- low arcaded links and the two wings
    const link = (x0, x1) => { const z = -8.5; wall([x0, z], [x1, z], L => { const n = 3, s = L / n, ar = Array.from({ length: n }, (_, i) => ({ x: (i + .5) * s, y: .3, w: 2.45, h: 4.35, kind: 'round', d: .6 })), up = ar.map(o => ({ x: o.x, y: 5.75, w: 1.3, h: 1.35, d: .16 })); panel('brick', 0, L, 0, Y1, 0, BRICK, ar, [.86, .86, 1, 1]); panel('brick', 0, L, Y1, 8, 0, BRICK, up); up.forEach(o => { sash(o, 0, { nx: 3, ny: 2, hex: SASH }); blk('stone', o.x - .78, o.x + .78, o.y - .13, o.y, 0, .1, STONE); });
        ar.forEach(o => { if (near) hood('brick', o, 0, .26, 0, .012, ARCH, 15); face('plain', o.x - 1.4, o.x + 1.4, .3, 4.65, -2.6, WHITE, .75); blk('paint', o.x - .6, o.x + .6, .3, 2.7, -2.6, -2.5, DOOR); quad('stone', [o.x - 1.3, .3, -.0], [o.x + 1.3, .3, 0], [o.x + 1.3, .3, -2.6], [o.x - 1.3, .3, -2.6], 0x9b968a); quad('plain', [o.x - 1.4, 4.65, -2.6], [o.x + 1.4, 4.65, -2.6], [o.x + 1.4, 4.65, -.6], [o.x - 1.4, 4.65, -.6], WHITE, .7); }); for (let i = 0; i <= n; i++) if (near) { const p = Math.min(L - .02, Math.max(.02, i * s)); quad('brick', [p, .3, -2.6], [p, .3, -.55], [p, 4.65, -.55], [p, 4.65, -2.6], BRICK, .7); quad('brick', [p, .3, -.55], [p, .3, -2.6], [p, 4.65, -2.6], [p, 4.65, -.55], BRICK, .7); }
        blk('stone', 0, L, 0, .3, 0, .1, 0x9d988b); course('stone', 0, L, [[0, Y1 + .02], [.1, Y1 + .05], [.1, Y1 + .4], [0, Y1 + .46]], STONE); course('stone', 0, L, [[0, 7.55], [.3, 7.75], [.36, 7.95], [0, 8.05]], STONE); blk('stone', 0, L, 8, 8.45, -.3, .04, STONE); });
      wall([x1, -21], [x0, -21], L => { face('brick', 0, L, 0, 8.2, 0, BRICK); }); add('roof', k.prism([[x0, -21], [x0, -8.6], [x1, -8.6], [x1, -21]], 7.7, 7.9, LEAD)); };
    link(-11.9, 0); link(W, 78.9);
    const wing = (x0, x1, z1, street, sd) => { const z = -8.6, [a, b, c, d] = rect(x0, z1, x1, z), h = -.9, nb = Math.round((z - z1) / 4.3); front(a, b, 3, { h, ends: [1, 1] }); front(d, a, nb, { h, ends: [1, 1], simple: sd > 0 }); front(b, c, nb, { h, ends: [1, 1], simple: sd < 0 }); front(c, d, 3, { h, ends: [1, 1], simple: true }); lid(x0, z1, x1, z, YP + h - .35, [[(x0 + x1) / 2 + 4.5 * sd, z - 9, Math.PI / 2], [(x0 + x1) / 2 + 4.5 * sd, z1 + 10, Math.PI / 2]]); };
    wing(-29.8, -11.9, -53.3, true, -1); wing(78.9, 96.8, -54.5, true, 1);
    // ranges behind the main block
    const back = (x0, z0, x1, z1, h) => { const R = rect(x0, z0, x1, z1); for (let i = 0; i < 4; i++) wall(R[i], R[(i + 1) % 4], L => { face('brick', 0, L, 0, h, 0, BRICK, .95); blk('stone', 0, L, h, h + .15, -.3, .06, STONE); if (near && i !== 2) { const n = Math.round(L / 4.2); for (let j = 0; j < n; j++) for (const y of [1.4, 5.4]) face('panes', (j + .5) * L / n - .65, (j + .5) * L / n + .65, y, y + 2.2, .02, 0x3b464b, .9, [rnd() > .6 ? .5 : 0, 0, .5, 1]); } }); add('roof', k.prism(R.map(([x, z]) => [x, z]).reverse(), h - .2, h, LEAD)); };
    back(3.4, -44.5, 12.9, -22.2, 9.6); back(53, -46, 62, -22.2, 9.6); back(23, -46.5, 43, -22.2, 9.6);
  });

  // ---------- gather
  const extra = [
    { geo: geo('panes'), mat: night(k, 'glass', 'dypanes', PANES) }, { geo: geo('inside'), mat: night(k, 'matte', 'dyinside', 'totalEmissiveRadiance += diffuseColor.rgb * uNight * vec3(1.1, .82, .52);') },
    { geo: geo('plain'), mat: night(k, 'plain', 'dyplain', FLOOD('(.05 + .5 * exp(-max(kP.y - .8, 0.) / 8.)) * (.3 + .8 * max(0., dot(normalize(kN), vec3(-.48, -.3, .82))))')) }, { geo: geo('brick'), mat: night(k, 'brick', 'dybrick', FLOOD('.03 + .2 * exp(-kP.y / 4.)')) }, { geo: geo('stone'), mat: night(k, 'stone', 'dystone', FLOOD('.03 + .16 * exp(-kP.y / 4.)')) }];
  const paint = [geo('paint'), geo('white')].filter(Boolean); return { parts: { ...parts('roof', 'metal', 'glow', 'gold', 'clear', 'matte'), paint: k.merge(paint) }, extra };
}
