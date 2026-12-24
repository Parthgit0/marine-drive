// Peter Jones, Sloane Square: the glass front of 1936 that bends out of King's Road, round the corner and along the square.
// The front is laid out along a path on the plan. Walls are drawn in "wall frames": x to the viewer's right along the wall, y up, z out towards the viewer.
export const meta = {
  id: 'peter_jones', name: 'Peter Jones',
  about: 'Built in the 1930s with one of the first glass curtain walls in Britain. The front bends to follow King\'s Road.',
  kind: 'landmark', at: [51.4923, -0.1587], replaces: [223, 29009, 29010, 29012],
};
const Y0 = 5, FH = 3.72, YT = Y0 + 4 * FH, YP = YT + .72, Y5 = 23.9, Y6 = 27.3, CAN = 3.95; // first floor, storey, top of the glass wall, parapet, fifth and sixth floor roofs, canopy
const WHITE = 0xd9d6cb, PALE = 0xcac7bc, BRONZE = 0x786b58, DARK = 0x2e2a26, GLASS = 0x46555c, SLAB = 0xb9b5aa, ROOF = 0x7d7f7e;

const mats = {};
/** One of the kit's materials with light added after dark. code: GLSL that adds to totalEmissiveRadiance; vUv2 carries the uv of each corner. */
function night(k, slot, name, code) {
  if (mats[name]) return mats[name]; const base = k.materials()[slot], m = mats[name] = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: base.roughness, metalness: base.metalness });
  m.onBeforeCompile = s => { base.onBeforeCompile(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vUv2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUv2 = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vUv2;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${code}`); };
  m.customProgramCacheKey = () => 'nt' + name; m.name = name; return m;
}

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

  // ---------- the plan: sides of the building as chains of points about 1.25 m apart, each with its outward direction
  const bez = (a, c, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(j => u * u * a[j] + 2 * u * t * c[j] + t * t * b[j]); });
  const M = far ? 3.75 : 1.25;
  function chain(line) { // even steps along a line, then the directions
    const L = [0]; for (let i = 1; i < line.length; i++) L.push(L[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); const T = L.at(-1), n = Math.max(1, Math.round(T / 3.75)) * (far ? 1 : 3), P = []; let j = 1;
    for (let i = 0; i <= n; i++) { const s = T * i / n; while (j < L.length - 1 && L[j] < s) j++; const t = (s - L[j - 1]) / (L[j] - L[j - 1]); P.push([0, 1].map(c => line[j - 1][c] + (line[j][c] - line[j - 1][c]) * t)); }
    const N = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return [-dz / l, dx / l]; }); return { P, N, n, T };
  }
  const front = chain([[-47.9, 44.4], ...bez([9, 3.87], [17.63, -2.27], [25.5, -5.04], 16), ...bez([25.5, -5.04], [31.7, -7.2], [30.2, -14.1], 18).slice(1), [25.75, -34.6]]);
  const north = chain([[25.75, -34.6], [-14, -27.8], [-24, -25.6], [-31, -23.7], [-36, -21.8], [-44.7, -16.1], [-62.6, -3.1]]);
  const west = chain([[-63.5, 14.7], [-50.7, 43]]), nose = chain([[-50.7, 43], [-47.9, 44.4]]);
  const off = (c, i, d) => [c.P[i][0] - c.N[i][0] * d, c.P[i][1] - c.N[i][1] * d];
  /** f(width, number) for each step of a side, set back by d, in the frame of that wall. */
  const along = (c, d, f, i0 = 0, i1 = c.n) => { for (let i = i0; i < i1; i++) wall(off(c, i, d), off(c, i + 1, d), w => f(w, i)); };

  // ---------- floors one to four: thin upright fins, white panels, wide glass
  /** Departments are lit in long runs, a little uneven; a few are dark. */
  const lampUv = (u, id) => { const r = hash(Math.floor(u / 4), id + 60), l = r < .24 ? .04 : .45 + hash(u, id + 61) * .4; return [l, 0, l, 1]; };
  function storey(w, i, y, h, id) {
    const g = -.12, y1 = y + .98, y2 = y + h, sp = far ? 1 : .94 + hash(i, id) * .1; face('paint', 0, w, y, y1, 0, WHITE, [sp * .96, sp * .96, sp, sp]);
    const b = hash(Math.floor(i / 2), id + 9), t = .75 + hash(i, id + 5) * .5, blind = !far && b > .72 ? .12 + hash(Math.floor(i / 2), id + 21) * .62 : 0;
    if (far) { face('panes', 0, w, y1, y2, .01, GLASS, [.8, .8, 1.2, 1.2], lampUv(i, id)); for (const q of [w / 3, w * 2 / 3]) face('metal', q - .045, q + .045, y, y2, .05, BRONZE); return; }
    face('panes', 0, w, y1, y2, g, GLASS, [t * .8, t * .8, t * 1.25, t * 1.25], lampUv(i / 3 | 0, id));
    quad('metal', [0, y1, 0], [w, y1, 0], [w, y1, g], [0, y1, g], BRONZE); blk('metal', 0, w, y1 - .04, y1 + .03, 0, .05, BRONZE, 1, 'lr'); blk('metal', 0, w, y2 - .82, y2 - .77, g, g + .06, BRONZE, 1, 'lr'); quad('metal', [0, y2, g], [w, y2, g], [w, y2, 0], [0, y2, 0], BRONZE, .6);
    if (blind) face('matte', .04, w - .04, y2 - (h - .98) * blind, y2, g + .012, 0xaaa598, .72);
    if (hash(i, id + 40) > .8) { blk('metal', .05, .1, y1 + .03, y2 - .82, g, g + .05, BRONZE, 1, 'tb'); blk('metal', w - .1, w - .05, y1 + .03, y2 - .82, g, g + .05, BRONZE, 1, 'tb'); } // opening lights
  }
  function curtain(c, floors = 4, i0 = 0, i1 = c.n, base = Y0) {
    along(c, 0, (w, i) => {
      for (let j = 0; j < floors; j++) storey(w, i, base + j * FH, FH, j * 50 + 3); const top = base + floors * FH;
      face('paint', 0, w, top, top + .72, 0, WHITE); if (near) blk('metal', 0, w, top + .02, top + .07, 0, .05, BRONZE, 1, 'lr'); course('paint', 0, w, [[.0, top + .72], [.09, top + .72], [.09, top + .8], [-.35, top + .8]], PALE);
      if (near || i % 1 === 0) blk('metal', -.032, .032, base, top + .1, 0, .17, BRONZE, 1, near ? 'tb' : 'lrtb');
      if (near) blk('metal', -.075, .075, base - .02, base + .12, 0, .19, BRONZE, 1, 'b');
    }, i0, i1);
  }

  // ---------- the street: plate glass, displays, doors, canopy
  const spot = (r, n, x, y, z) => k.paint(new THREE.CircleGeometry(r, n), 0xffe2b4, x, y, z, Math.PI / 2);
  const TONES = [0xb8a58a, 0x9fb0a6, 0xc4a79a, 0xa9adb8, 0xb9b08c, 0xad9fae], CLOTHS = [0x7c2e38, 0x2c4c66, 0x3f6350, 0xb58a3c, 0x5d4060, 0xc7b89c, 0x26303c, 0xa8523a];
  function show(x0, x1, n) { // things in one window, floor at .5, back wall at -1.5
    const c = i => CLOTHS[Math.floor(hash(n + i, 3) * 8)], w = x1 - x0, m = (x0 + x1) / 2, y = .5, wood = pick([0x8a6440, 0x5c4230, 0xb08a5c]);
    const lady = (x, z, a) => { add('things', [lathe([[.27, .02], [.23, .4], [.15, .8], [.12, .95], [.17, 1.13], [.19, 1.27], [.07, 1.39], [.045, 1.47]], a, 8, x, y + .08, z), k.paint(new THREE.SphereGeometry(.095, 8, 6), 0xd8cbb6, x, y + 1.63, z), rod([x - .18, y + 1.32, z], [x - .25, y + .85, z + .12], .034, a, .028, 5), rod([x + .18, y + 1.32, z], [x + .32, y + .98, z + .04], .034, a, .028, 5), cyl(.25, .26, .08, 0x35302b, 8, x, y + .04, z)]); };
    const sofa = (x, z, a) => add('things', [box(1.9, .34, .8, a, x, y + .3, z), box(1.9, .55, .2, a, x, y + .62, z - .32), box(.2, .56, .8, a, x - .95, y + .33, z), box(.2, .56, .8, a, x + .95, y + .33, z), box(.45, .4, .14, c(7), x - .55, y + .66, z - .14, -.2, 0, .1), box(.45, .4, .14, c(8), x + .5, y + .66, z - .14, -.2, 0, -.15)]);
    const lamp = (x, z) => { add('things', [cyl(.02, .02, 1.3, 0x9a8a62, 5, x, y + .65, z), cyl(.16, .18, .03, 0x9a8a62, 10, x, y + .02, z)]); add('glow', cyl(.14, .24, .3, 0xf0dcb0, 10, x, y + 1.42, z)); };
    const table = (x, z) => add('things', [cyl(.5, .5, .05, wood, 14, x, y + .72, z), cyl(.05, .2, .7, wood, 8, x, y + .36, z)]), pots = (x, z, s = 1) => add('things', [lathe([[.05, 0], [.17, .12], [.2, .27], [.08, .45], [.12, .52]], c(3), 9, x, y + .75, z), lathe([[.07, 0], [.14, .1], [.12, .22], [.06, .26]], c(4), 9, x + .28 * s, y + .75, z + .12)]);
    const print = (x, h, ww, hh, a) => { add('things', box(ww + .1, hh + .1, .05, wood, x, h, -1.44)); face('things', x - ww / 2, x + ww / 2, h - hh / 2, h + hh / 2, -1.41, a); face('things', x - ww * .3, x + ww * .1, h - hh * .3, h + hh * .2, -1.405, c(5)); };
    const kind = n % 5; if (kind === 0) { lady(m - w * .27, -.75, c(1)); lady(m - .05, -1, c(2)); lady(m + w * .28, -.65, c(1)); } else if (kind === 1) { sofa(m - .25, -.95, c(1)); lamp(m + w * .37, -1.05); print(m - .3, 2.35, 1.3, .8, 0xcfc6b2); } else if (kind === 2) { table(m, -.85); pots(m - .12, -.85); print(m - w * .3, 2.2, .7, .95, 0xbfc7c2); print(m + w * .3, 2.2, .7, .95, 0xd2bfa8); add('things', [box(.42, .05, .42, c(6), m - 1, y + .45, -.8), box(.4, .5, .05, c(6), m - 1, y + .75, -1), box(.42, .05, .42, c(6), m + 1, y + .45, -.8), box(.4, .5, .05, c(6), m + 1, y + .75, -1)]); } else if (kind === 3) { for (let i = 0; i < 9; i++) add('things', cyl(.1, .1, 1.1, CLOTHS[(n + i) % 8], 7, m - 1 + (i % 3) * .24 + (i > 5 ? .1 : 0), y + .1 + Math.floor(i / 3) * .19, -.9, Math.PI / 2)); lady(m + w * .24, -.8, c(2)); } else { for (const [x, h] of [[-.3, .9], [0, .55], [.3, 1.2]]) { add('things', box(.6, h, .6, 0xe0dccf, m + x * w, y + h / 2, -.85)); add('things', lathe([[.06, 0], [.2, .14], [.17, .34], [.07, .44], [.1, .5]], c(Math.round(x * 10) + 4), 10, m + x * w, y + h, -.85)); } }
  }
  const DOORS = new Set([5, 13, 19, 23]); // units along the front that are ways in
  function shopUnit(P, N, i, u) { // three steps of the front make one window
    const a = P(i), b = P(i + (far ? 1 : 3)); wall(a, b, w => {
      const y0 = .5, y1 = 3.35, z = -.1, d = -1.5, tone = TONES[Math.floor(hash(u, 1) * 6)];
      blk('stone', -.02, w + .02, 0, .1, -.4, .06, 0x6c6a66, 1, 'lr');
      if (far) { face('stone', 0, w, 0, y0, .02, 0x2b2b2c); face('things', 0, w, DOORS.has(u) ? .1 : y0, y1, -.05, DOORS.has(u) ? 0x4d463b : tone, .5); blk('metal', -.08, .08, 0, y1, 0, .06, BRONZE); face('paint', 0, w, y1, Y0, .02, DARK); return; }
      blk('metal', 0, w, y1, CAN + .05, d, z + .08, BRONZE, .8, 'lrb'); quad('metal', [0, y1, d], [w, y1, d], [w, y1, z + .08], [0, y1, z + .08], 0x8d877a, .8); for (const f of [.2, .5, .8]) add('glow', spot(.07, 6, w * f, y1 - .01, -.55));
      for (const x of [0, w]) blk('metal', x - .07, x + .07, .1, y1, -.25, .05, BRONZE, 1, 'tb');
      if (DOORS.has(u)) { // lobby with two pairs of glass doors
        const D = -1.9; quad('stone', [0, .1, .06], [w, .1, .06], [w, .1, D], [0, .1, D], 0x77736a); quad('paint', [0, .1, z], [0, .1, D], [0, y1, D], [0, y1, z], 0xa79f8c); quad('paint', [w, .1, D], [w, .1, z], [w, y1, z], [w, y1, D], 0xa79f8c); quad('metal', [0, y1, D], [w, y1, D], [w, y1, d], [0, y1, d], 0x8d877a, .7);
        face('glow', 0, w, .1, y1, D - .02, 0x4a3f2e); const s = (w - .2) / 4; for (let q = 0; q < 4; q++) { const x = .1 + q * s; face('clear', x + .06, x + s - .06, .3, 2.45, D + .06, 0xa8b8ba); for (const [p, r, e, f] of [[x, x + .07, .1, 2.5], [x + s - .07, x + s, .1, 2.5], [x, x + s, 2.42, 2.55], [x, x + s, .1, .36]]) blk('metal', p, r, e, f, D, D + .07, BRONZE, 1, 'tb'); blk('gold', q % 2 ? x + .1 : x + s - .13, q % 2 ? x + .13 : x + s - .1, .95, 1.6, D + .07, D + .14, 0xb79a5c); }
        blk('metal', 0, w, 2.55, 2.62, D, D + .1, BRONZE); face('clear', 0, w, 2.62, y1, D + .05, 0xa8b8ba); return;
      }
      blk('stone', 0, w, .1, y0, -.4, .0, 0x232324, 1, 'lr'); quad('things', [0, y0, z], [w, y0, z], [w, y0, d], [0, y0, d], 0x9a7c58); face('things', 0, w, y0, y1, d, tone, .8); quad('things', [.02, y0, z], [.02, y0, d], [.02, y1, d], [.02, y1, z], tone, .62); quad('things', [w - .02, y0, d], [w - .02, y0, z], [w - .02, y1, z], [w - .02, y1, d], tone, .62);
      if (hash(u, 6) > .4) face('things', w * .12, w * .88, y0, y1 - .5, d + .03, tone, 1.05);
      face('clear', .07, w - .07, y0 + .05, y1 - .05, z, 0x9fb0b4); blk('metal', 0, w, y0, y0 + .06, z, .05, BRONZE, 1, 'lr'); show(.15, w - .15, u + 2);
    });
  }
  function canopy(c, i0, i1, out) { // thin slab, lit from below, white light band over it
    along(c, 0, (w, i) => {
      const a = off(c, i, 0), O = [off(c, i, -out), off(c, i + 1, -out)]; // the outer edge in map metres, brought into this frame
      const inv = mx.clone().invert(), q = O.map(p => { const r = new THREE.Vector3(p[0], 0, p[1]).applyMatrix4(inv); return [r.x, r.z]; }), y = CAN, h = .17;
      quad('paint', [0, y, -.12], [w, y, -.12], [q[1][0], y, q[1][1]], [q[0][0], y, q[0][1]], 0xd2cec2, .85); quad('paint', [0, y + h + .06, -1.7], [w, y + h + .06, -1.7], [w, y + h + .06, .04], [0, y + h + .06, .04], DARK); quad('paint', [q[0][0], y + h, q[0][1]], [q[1][0], y + h, q[1][1]], [w, y + h + .06, 0], [0, y + h + .06, 0], 0x8d8e8b); quad('metal', [q[0][0], y, q[0][1]], [q[1][0], y, q[1][1]], [q[1][0], y + h, q[1][1]], [q[0][0], y + h, q[0][1]], BRONZE, 1.15);
      face('paint', 0, w, y + h, Y0 - .3, .03, DARK); face('glow', 0, w, y + h + .12, Y0 - .38, .035, 0xb9b4a4); blk('paint', 0, w, Y0 - .3, Y0, 0, .07, PALE, 1, 'lr');
      if (near && i % 3 === 1) add('glow', spot(.09, 9, w / 2, y - .012, out * .55));
      if (i === i0) quad('metal', [0, y, 0], [q[0][0], y, q[0][1]], [q[0][0], y + h, q[0][1]], [0, y + h, 0], BRONZE); if (i === i1 - 1) quad('metal', [q[1][0], y, q[1][1]], [w, y, 0], [w, y + h, 0], [q[1][0], y + h, q[1][1]], BRONZE);
    }, i0, i1);
  }
  const st = far ? 1 : 3; for (let i = 0, u = 0; i < front.n; i += st, u++) shopUnit(j => front.P[j], 0, i, u); canopy(front, 0, front.n, 1.7);
  for (let i = 0, u = 30; i < nose.n; i += st, u++) shopUnit(j => nose.P[j], 0, i, u === 30 ? 31 : u); canopy(nose, 0, nose.n, .5);

  // side streets: tiled base, windows, loading doors
  function plainBase(c, wide = 0) {
    for (let i = 0, u = 0; i < c.n; i += st, u++) { if (u < wide) { shopUnit(j => c.P[j], 0, i, u + 40); continue; }
      wall(c.P[i], c.P[i + st], w => {
        const dock = u % 7 === 5, y1 = 3.6; face('paint', 0, w, y1, Y0, 0, PALE); if (far) { face('paint', 0, w, 0, y1, 0, dock ? 0x4c524f : 0x6a655c); return; }
        blk('stone', 0, w, 0, .35, 0, .05, 0x55534f, 1, 'lrb'); blk('paint', 0, .45, .35, y1, -.25, 0, 0xa9a397, 1, 'tb'); blk('paint', w - .45, w, .35, y1, -.25, 0, 0xa9a397, 1, 'tb');
        if (dock) { for (let q = 0; q < 14; q++) { const y = .1 + q * .25; face('metal', .45, w - .45, y, y + .25, -.22, 0x7d827f, [.7, .7, 1, 1]); } } else { face('window', .45, w - .45, 1.2, y1, -.2, GLASS); blk('paint', .45, w - .45, .35, 1.2, -.25, -.02, 0xb4aea1, 1, 'lrb'); for (const f of [1 / 3, 2 / 3]) blk('metal', w * f - .03, w * f + .03, 1.2, y1, -.2, -.12, BRONZE, 1, 'tb'); blk('metal', .45, w - .45, 2.75, 2.82, -.2, -.12, BRONZE, 1, 'lr'); }
        quad('paint', [.45, y1, -.25], [w - .45, y1, -.25], [w - .45, y1, 0], [.45, y1, 0], PALE, .7);
      }); }
  }
  plainBase(north, 5); plainBase(west); canopy(north, 0, 5 * st, 1.2);

  // ---------- upper walls
  curtain(front); curtain(north); curtain(west); curtain(nose);
  // party wall to the older houses in Cadogan Gardens
  for (const [a, b] of [[[-62.6, -3.1], [-61.8, -1.4]], [[-61.8, -1.4], [-53.7, 10.3]], [[-53.7, 10.3], [-63.5, 14.7]]]) wall(a, b, w => { face('brick', 0, w, 0, YP + .1, 0, 0x9c8c70); });

  // ---------- roofs and the floors that stand back
  const D5 = 2.1, ringAt = (d, y0, y1, slot, hex, extra) => { const pts = []; for (const c of [front, north]) for (let i = 0; i <= c.n; i += 1) pts.push(off(c, i, d)); pts.push(...extra); return k.prism(pts, y0, y1, hex); };
  const partyIn = d => [[-61, -2.6 + d * .4], [-52.4, 10.2], [-62.2 + d * .6, 15.3 + d * .3], [-49.9 + d, 42.6 - d]];
  add('roof', ringAt(.3, YP - .5, YP - .12, 'roof', ROOF, partyIn(.3)));
  // sharp corners of the set-back plan: walk each side a little short so neighbours meet
  const cut = Math.round(D5 / (front.T / front.n));
  function band(c, d, y0, y1, i0, i1, brim) { // narrow windows between white bands, wide flat brim
    along(c, d, (w, i) => {
      const a = y0 + .75, b = y1 - .75; face('paint', 0, w, y0, a, 0, WHITE); face('paint', 0, w, b, y1, 0, WHITE); face('panes', 0, w, a, b, near ? -.1 : 0, GLASS, .7 + hash(i, 71) * .6, lampUv(near ? i / 3 | 0 : i, 90));
      if (near) { quad('metal', [0, a, 0], [w, a, 0], [w, a, -.1], [0, a, -.1], BRONZE); blk('metal', -.03, .03, a, b, -.1, .04, BRONZE, 1, 'tb'); }
    }, i0, i1);
    if (brim) along(c, d - brim, (w, i) => { face('paint', 0, w, y1, y1 + .2, 0, PALE); quad('paint', [0, y1, -brim - .3], [w, y1, -brim - .3], [w, y1, 0], [0, y1, 0], WHITE, .75); }, i0, i1);
  }
  const fN = front.n, nN = north.n; band(front, D5, YP - .1, Y5, 0, fN - cut, 1.1); band(north, D5, YP - .1, Y5, cut, nN, 1.1); band(west, D5, YP - .1, Y5, 0, west.n, 1.1);
  wall(off(front, fN - cut, D5), off(north, cut, D5), w => { face('paint', 0, w, YP - .1, Y5, 0, WHITE); });
  add('roof', ringAt(1, Y5, Y5 + .2, 'roof', ROOF, partyIn(1)));
  // sixth floor over Sloane Square only
  const i6 = Math.round(fN * .6), D6 = 4.6, c6 = Math.round(D6 / (front.T / front.n)), n6 = Math.round(nN * .3); band(front, D6, Y5 + .15, Y6, i6, fN - c6, .8); band(north, D6, Y5 + .15, Y6, c6, n6, .8);
  { const p0 = off(front, i6, D6), p1 = off(front, i6, 15), p2 = off(north, n6, D6); wall(p1, p0, w => face('paint', 0, w, Y5 + .1, Y6 + .2, 0, PALE)); wall(p2, p1, w => face('paint', 0, w, Y5 + .1, Y6 + .2, 0, PALE));
    const pts = []; for (let i = i6; i <= fN - c6; i++) pts.push(off(front, i, D6 - .8)); for (let i = c6; i <= n6; i++) pts.push(off(north, i, D6 - .8)); pts.push(p1); add('roof', k.prism(pts, Y6, Y6 + .2, ROOF)); wall(off(front, fN - c6, D6), off(north, c6, D6), w => face('paint', 0, w, Y5 + .1, Y6, 0, WHITE)); }
  // the taller block that closes the King's Road end
  const tw = far ? 2 : 6, th = Y0 + 6 * FH; along(front, 0, (w, i) => { for (let j = 4; j < 6; j++) { storey(w, i, Y0 + j * FH + .0, FH, j * 50 + 3); } face('paint', 0, w, th, th + .8, 0, WHITE); blk('metal', -.032, .032, YT, th + .1, 0, .17, BRONZE, 1, near ? 'tb' : 'lrtb'); }, 0, tw);
  along(nose, 0, (w, i) => { face('paint', 0, w, th, th + .8, 0, WHITE); for (let j = 4; j < 6; j++) storey(w, i, Y0 + j * FH, FH, j * 50 + 6); }); along(west, 0, (w, i) => { face('paint', 0, w, th, th + .8, 0, WHITE); for (let j = 4; j < 6; j++) storey(w, i, Y0 + j * FH, FH, j * 50 + 9); if (near) blk('metal', -.032, .032, YT, th + .1, 0, .17, BRONZE, 1, 'tb'); }, west.n - tw, west.n);
  { const a = off(front, tw, 0), b = off(front, tw, 9), c = off(west, west.n - tw, 0), h = th + .8; wall(a, b, w => face('paint', 0, w, YT, h, 0, PALE)); wall(b, c, w => face('paint', 0, w, YT, h, 0, PALE)); add('roof', k.prism([...[0, tw].map(i => off(front, i, .05)), b, off(west, west.n - tw, .05), off(west, west.n, .05)], th + .3, th + .45, ROOF)); }
  // lift housings
  for (const [x, z, a, b, h, r] of [[-22, 6, 9, 6, 3.4, .62], [-2, -15, 7, 5, 3, .17]]) at(x, Y5, z, r, () => add('plain', box(a, h, b, 0xb5b0a4, 0, h / 2)));

  // ---------- rails: bronze balustrade on the parapet, slim rails higher up
  function rails(c, d, y, h, n, r, i0, i1) { along(c, d, (w, i) => { for (let j = 1; j <= n; j++) blk('metal', 0, w, y + h * j / n - r, y + h * j / n + r, -r, r, BRONZE, 1, near ? 'lr' : 'lrtb'); if (near) blk('metal', -r * 1.3, r * 1.3, y, y + h, -r, r, BRONZE, 1, 'tb'); }, i0, i1); }
  if (near) { rails(front, .2, YP + .08, .62, 3, .02, tw, fN); rails(north, .2, YP + .08, .62, 3, .02, 0, Math.round(nN * .4)); rails(front, 1.25, Y5 + .2, .95, 2, .015, i6 - 20, fN); }

  // ---------- the name, on the white panels
  const extra = [], name = (c, i, y, h) => { const w = h * 6.2, n = Math.round(w / 1.25 / 2), a = off(c, i - n, -.21), b = off(c, i + n, -.21); wall(a, b, L => { blk('paint', L / 2 - w * .54, L / 2 + w * .54, Y0 - .02, Y0 + 1, -.3, 0, WHITE); face('name', L / 2 - w / 2, L / 2 + w / 2, y, y + h, .01, 0xffffff); }); };
  if (near) { name(front, Math.round(fN * .33), Y0 + .02, .92); name(front, fN - 8, Y0 + .02, .92); }
  else { const c = front, w = 5.7; wall(off(c, 7, -.18), off(c, 9, -.18), L => face('name', L / 2 - w / 2, L / 2 + w / 2, Y0 + .02, Y0 + .94, 0, 0xffffff)); }
  extra.push(k.decal(geo('name'), 1024, 165, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#2b2622'; c.font = `500 ${h * .86}px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Peter Jones', w / 2, h * .53, w * .96); }, { clear: 1, key: 'pj-name' }));
  extra.push({ geo: geo('panes'), mat: night(k, 'glass', 'pjpanes', 'totalEmissiveRadiance += vec3(1., .76, .46) * uNight * vUv2.x * (.3 + .55 * vUv2.y);') }, { geo: geo('things'), mat: night(k, 'matte', 'pjthings', 'totalEmissiveRadiance += diffuseColor.rgb * uNight * vec3(.95, .76, .52);') });
  return { parts: parts('paint', 'metal', 'window', 'stone', 'brick', 'roof', 'plain', 'glow', 'matte', 'gold', 'clear'), extra };
}
