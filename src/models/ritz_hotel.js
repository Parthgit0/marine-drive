// The Ritz, Piccadilly: a Paris block of 1906 on a London corner. Granite arcade over the pavement, Portland stone above, copper mansards, copper lions.
// Everything stands in one turned joint ("house"): there x runs west along Piccadilly from the Arlington Street corner, z points out to the street.
// Walls are drawn in "wall frames": x to the viewer's right along the wall, y up, z out towards the viewer.
export const meta = {
  id: 'ritz_hotel', name: 'The Ritz',
  about: 'Opened in 1906, it was one of the first big steel-framed buildings in London. The arcade was borrowed from the rue de Rivoli in Paris.',
  kind: 'landmark', at: [51.5071, -0.1415], replaces: [166],
};
const FP = { B: [12.6, -30.3], A: [-44.8, 12.7], F: [-30.2, 38], E: [8.6, 13.4], D: [12.7, 19.9], C: [34.8, 6.7] };
const SET = 1.15, IN = .5;                                     // how far the walls stand back from the map outline: Piccadilly, elsewhere
const Y1 = 6.9, Y2 = 11.3, Y3 = 15, Y4 = 18.3, Y5 = 21.2, YE = 22.5, YR = 29, YP = 31.2; // floors, eaves, main and pavilion roof tops
const STONE = 0xd2ccbc, TRIM = 0xdcd6c7, GRAN = 0xb3aea3, COPPER = 0x84998e, COP2 = 0x95aca0, LEAD = 0x7f878a, WHITE = 0xe9e6dc, GOLD = 0xc99a3c, BLACK = 0x16191a, GLASS = 0x35424a;

const mats = {};
/** One of the kit's stones with warm floodlight after dark: `where` is GLSL for its strength at kP. */
function lit(k, slot, name, where) {
  if (mats[name]) return mats[name];
  const base = k.materials()[slot], m = mats[name] = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: base.roughness });
  m.onBeforeCompile = s => { base.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .74, .43) * uNight * (${where});`); };
  m.customProgramCacheKey = () => 'ritz' + name; m.name = name; return m;
}

/** Window glass and the silk behind it. uv.x says what is lit after dark: under 1.5 nothing, 2 to 3 a lamplit pane, 4 to 5 a curtain in a lit room. */
function panes(k) {
  if (mats.panes) return mats.panes; const base = k.materials().glass, m = mats.panes = new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .1, metalness: .15 });
  m.onBeforeCompile = s => { base.onBeforeCompile(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLit;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    if (vLit.x > 1.5 && uNight > .01) { float a = .75 + .5 * fract(vLit.x); totalEmissiveRadiance += (vLit.x > 3.5 ? vColor.rgb * vec3(1., .66, .34) * 1.15 : vec3(1., .6, .25) * mix(.16, .5, vLit.y)) * a * uNight; }`); };
  m.customProgramCacheKey = () => 'ritzpanes'; m.name = 'ritzpanes'; return m;
}

export function build(k, detail) {
  const far = !!detail, near = !far, { THREE, box, cyl, lathe, rod, tube, body, hash } = k;
  const S = {}, G = {}, C = new Map(), v = new THREE.Vector3(); let mx = new THREE.Matrix4(), seed = 1;
  const rnd = () => hash(seed++, 23), lin = h => { let c = C.get(h); if (!c) C.set(h, c = new THREE.Color(h)); return c; };
  /** Raw quad, anticlockwise from outside. f: brightness, or one per corner. */
  function quad(slot, a, b, c, d, hex, f = 1, uv) {
    const o = S[slot] ||= { p: [], c: [], u: [] }, q = lin(hex), P = [a, b, c, d].map(p => v.set(p[0], p[1], p[2]).applyMatrix4(mx).toArray()), T = uv || [0, 0, 1, 1], t = [[T[0], T[1]], [T[2], T[1]], [T[2], T[3]], [T[0], T[3]]];
    for (const i of [0, 1, 2, 0, 2, 3]) { const m = Array.isArray(f) ? f[i] : f; o.p.push(...P[i]); o.c.push(q.r * m, q.g * m, q.b * m); o.u.push(...t[i]); }
  }
  const add = (slot, g) => { for (const q of [g].flat(4)) { const n = q.index ? q.toNonIndexed() : q; n.applyMatrix4(mx); (G[slot] ||= []).push(n); } };
  const at = (x, y, z, ry, f) => { const old = mx; mx = old.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); f(); mx = old; };
  const wall = (a, b, f) => { const dx = b[0] - a[0], dz = b[1] - a[1]; at(a[0], 0, a[1], Math.atan2(-dz, dx), () => f(Math.hypot(dx, dz))); };
  const face = (slot, x0, x1, y0, y1, z, hex, f = 1, uv) => quad(slot, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], hex, f, uv);
  /** Block standing proud of a wall: no back. skip: sides never seen, any of 'l r t b'. */
  function blk(slot, x0, x1, y0, y1, z0, z1, hex, f = 1, skip = '') {
    face(slot, x0, x1, y0, y1, z1, hex, f); if (far && z1 - z0 < .3) return;
    if (!skip.includes('l')) quad(slot, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], hex, f); if (!skip.includes('r')) quad(slot, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], hex, f);
    if (!skip.includes('t')) quad(slot, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], hex, f); if (!skip.includes('b')) quad(slot, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], hex, f * .8);
  }
  /** Moulding: profile [[z,y],...] from below upwards, run along x0..x1, mitred by e0, e1 metres per metre of projection. */
  const course = (slot, x0, x1, prof, hex, e0 = 0, e1 = 0) => { for (let i = 0; i < prof.length - 1; i++) { const [a, c] = prof[i], [b, d] = prof[i + 1]; quad(slot, [x0 - a * e0, c, a], [x1 + a * e1, c, a], [x1 + b * e1, d, b], [x0 - b * e0, d, b], hex, i ? 1 : .86); } };

  // --- openings
  const arc = (w, h, kind, n) => { const r = w / 2, rise = kind === 'round' ? r : kind === 'seg' ? w * .17 : 0; if (!rise) return [[-r, h], [r, h]]; return Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n), x = kind === 'round' ? Math.cos(a) * r : -r + i / n * w; return [x, h - rise + (kind === 'round' ? Math.sin(a) * r : rise * (1 - (x / r) ** 2))]; }); };
  /** Piece of wall x0..x1, y0..y1 with openings {x (centre), y, w, h, kind, d (depth)} side by side. */
  function panel(slot, x0, x1, y0, y1, z, hex, ops = [], back = false) {
    let c = x0, dp = 0; const g = [.93, .93, 1, 1], rear = (p, q, d) => { if (back && q > p) quad(slot, [q, y0, z - d], [p, y0, z - d], [p, y1, z - d], [q, y1, z - d], hex, .9); }; // inner side of the piers
    for (const o of ops) {
      const a = o.x - o.w / 2, b = o.x + o.w / 2, d = o.d ?? .34, P = arc(o.w, o.h, o.kind, far ? 6 : o.w > 3 ? 14 : 8).map(([x, y]) => [x + o.x, y + o.y]), ys = P[0][1], n = P.length - 1;
      face(slot, c, a, y0, y1, z, hex, g); rear(c, a, Math.max(dp, d)); dp = d; if (o.y > y0) face(slot, a, b, y0, o.y, z, hex, g);
      for (let i = 0; i < n; i++) { const [p, q] = [P[i], P[i + 1]]; quad(slot, [...p, z], [...q, z], [q[0], y1, z], [p[0], y1, z], hex); quad(slot, [...p, z - d], [...q, z - d], [...q, z], [...p, z], hex, .82); if (back) quad(slot, [...q, z - d], [...p, z - d], [p[0], y1, z - d], [q[0], y1, z - d], hex); }
      quad(slot, [a, o.y, z], [a, o.y, z - d], [a, ys, z - d], [a, ys, z], hex, .9); quad(slot, [b, o.y, z - d], [b, o.y, z], [b, ys, z], [b, ys, z - d], hex, .9); if (o.y > y0) quad(slot, [a, o.y, z], [b, o.y, z], [b, o.y, z - d], [a, o.y, z - d], hex);
      c = b;
    }
    face(slot, c, x1, y0, y1, z, hex, g); rear(c, x1, dp);
  }
  /** Tall French casement in an opening: glass, silk curtains, white frame and glazing bars. */
  function casement(o, z, rows = 4, bright = false) {
    const a = o.x - o.w / 2, b = o.x + o.w / 2, d = o.d ?? .34, g = z - d, t = .8 + rnd() * .5, P = arc(o.w, o.h, o.kind, far ? 6 : 10).map(([x, y]) => [x + o.x, y + o.y]), ys = P[0][1], sl = bright ? 'shop' : 'window', gh = bright ? 0x6d5230 : GLASS, on = !bright && hash(seed, 77) > .42 ? 2 + hash(seed, 78) * .9 : 0, U0 = [on, 0, on, .8], U1 = [on, .8, on, 1];
    face(sl, a, b, o.y, ys, g, gh, [t * .85, t * .85, t * 1.15, t * 1.15], U0); if (o.kind) for (let i = 0; i < P.length - 1; i++) quad(sl, [P[i][0], ys, g], [P[i + 1][0], ys, g], [...P[i + 1], g], [...P[i], g], gh, t * 1.15, U1);
    if (far) { face('white', o.x - .05, o.x + .05, o.y, ys, g + .04, WHITE); return; }
    const e = g + .015, open = o.w * (.1 + rnd() * .12), silk = [0xd8c7a4, 0xcdb894, 0xd9cdb6][Math.floor(rnd() * 3)]; // curtains tied back
    if (!bright) for (const s of [-1, 1]) { const X = f => o.x + s * f, p = [[X(o.w / 2), o.y, e], [X(o.w / 2 - open), o.y, e], [X(o.w / 2 - open * .55), o.y + (ys - o.y) * .42, e], [X(o.w / 2), o.y + (ys - o.y) * .42, e]], q = [p[3], p[2], [X(o.w * .12), ys, e], [X(o.w / 2), ys, e]]; for (const r of [p, q]) quad('window', ...(s > 0 ? [r[1], r[0], r[3], r[2]] : r), silk, s > 0 ? [.5, .75, .75, .5] : [.75, .5, .5, .75], on ? [on + 2, 0, on + 2, 1] : [0, 0, 0, 0]); }
    const F = (x0, x1, y0, y1, q = .07) => blk('white', x0, x1, y0, y1, g, g + q, WHITE, 1, x1 - x0 < y1 - y0 ? (x1 - o.x < -.1 ? 'tbl' : x0 - o.x > .1 ? 'tbr' : 'tb') : q < .05 ? 'lrt' : 'lr'), m = .075;
    F(a, a + m, o.y, ys); F(b - m, b, o.y, ys); F(o.x - .055, o.x + .055, o.y, ys + (o.kind === 'round' ? o.w * .1 : 0), .1); F(a, b, o.y, o.y + .16); if (!o.kind) F(a, b, ys - m, ys);
    for (let i = 1; i < rows; i++) { const y = o.y + .1 + (ys - o.y - .1) * i / rows, top = i === rows - 1; F(a, b, y - (top ? .05 : .017), y + (top ? .05 : .017), top ? .1 : .045); }
    if (o.w > 2) for (const s of [-1, 1]) F(o.x + s * o.w * .25 - .03, o.x + s * o.w * .25 + .03, o.y, ys + (o.kind === 'round' ? o.w * .3 : o.kind ? o.w * .1 : 0), .06);
    if (o.kind) { F(a, b, ys - .06, ys + .06, .1); for (let i = 0; i < P.length - 1; i++) { const [p, q] = [P[i], P[i + 1]], sh = ([x, y]) => [o.x + (x - o.x) * .92, ys + (y - ys) * .92 - .01]; quad('white', [...sh(p), g + .07], [...sh(q), g + .07], [...q, g + .07], [...p, g + .07], WHITE); } }
  }
  /** Festoon of fruit and leaves hanging between two ribbons. */
  function swag(x, y, w, z, r = .1, slot = 'trim') {
    if (far) return; const m = w > .8 ? 7 : 3, pts = Array.from({ length: m }, (_, i) => { const t = i / (m - 1) * 2 - 1; return { at: [x + t * w / 2, y - w * .24 * (1 - t * t), z + r * .3], r: r * (.55 + .75 * (1 - t * t)) * (i % 2 ? 1.15 : .9) }; });
    add(slot, body(pts, TRIM, 4)); for (const s of [-1, 1]) add(slot, body([{ at: [x + s * w / 2, y + .08, z + .04], r: r * .85 }, { at: [x + s * w / 2, y - w * .36, z + .03], r: r * .35 }], TRIM, 4));
  }
  /** Oval shield with scrolls: over arches and in pediments. */
  function cartouche(x, y, z, s = 1, slot = 'trim', hex = TRIM) {
    if (far) return; const sm = s < .7, g = [k.put(lathe(sm ? [[0, .16], [.3, .06], [.42, 0]] : [[0, .16], [.2, .13], [.3, .05], [.34, .07], [.4, .06], [.42, 0]], hex, sm ? 8 : 10), { rot: [Math.PI / 2, 0, 0], scale: [1, 1.25, 1] })];
    for (const q of [-1, 1]) g.push(sm ? body([{ at: [q * .1, .62, .06], r: .07 }, { at: [q * .5, .35, .1], r: .1 }, { at: [q * .44, -.2, .08], r: .06 }, { at: [q * .25, -.6, .06], r: .08 }], hex, 3) : body([{ at: [q * .12, .62, .06], r: .05 }, { at: [q * .38, .5, .1], r: .09 }, { at: [q * .52, .2, .09], r: .08 }, { at: [q * .44, -.15, .08], r: .06 }, { at: [q * .5, -.42, .08], r: .09 }, { at: [q * .2, -.6, .06], r: .05 }], hex, 5));
    add(slot, k.put(g, { at: [x, y, z], scale: s }));
  }
  // --- ironwork: drawn once on a canvas, laid on as cards
  const iron = (x0, x1, y0, h, z, sides = 0) => {
    const u = Math.max(1, Math.round((x1 - x0) / 1.1)), q = Math.round(sides / 1.1) || 1; if (far) return;
    face('iron', x0, x1, y0, y0 + h, z, 0xffffff, 1, [0, 0, u, 1]); if (sides) { quad('iron', [x0, y0, z - sides], [x0, y0, z], [x0, y0 + h, z], [x0, y0 + h, z - sides], 0xffffff, 1, [0, 0, q, 1]); quad('iron', [x1, y0, z], [x1, y0, z - sides], [x1, y0 + h, z - sides], [x1, y0 + h, z], 0xffffff, 1, [0, 0, q, 1]); }
    blk('paint', x0 - .02, x1 + .02, y0 + h - .02, y0 + h + .035, z - .035, z + .035, BLACK);
  };
  /** A bedroom window with its stone dress. hood: 'seg' | 'ped' | 'flat' | 0 */
  function dressed(o, z, { hood = 0, bal = 0, rows = 4, key = true } = {}) {
    casement(o, z, rows); const a = o.x - o.w / 2, b = o.x + o.w / 2, t = o.y + o.h, w = .19, e = .07;
    if (far) { if (hood) blk('trim', a - .25, b + .25, t + .3, t + .5, z, z + .32, TRIM); return; }
    if (!o.kind) { blk('trim', a - w, a, o.y, t + w, z, z + e, TRIM, 1, 'rtb'); blk('trim', b, b + w, o.y, t + w, z, z + e, TRIM, 1, 'ltb'); blk('trim', a, b, t, t + w, z, z + e, TRIM, 1, 'lrb'); }
    if (key) { const c = .15; quad('trim', [o.x - c, t - .04, z + .16], [o.x + c, t - .04, z + .16], [o.x + c * 1.5, t + .4, z + .2], [o.x - c * 1.5, t + .4, z + .2], TRIM); quad('trim', [o.x - c, t - .04, z], [o.x - c, t - .04, z + .16], [o.x - c * 1.5, t + .4, z + .2], [o.x - c * 1.5, t + .4, z], TRIM, .85); quad('trim', [o.x + c, t - .04, z + .16], [o.x + c, t - .04, z], [o.x + c * 1.5, t + .4, z], [o.x + c * 1.5, t + .4, z + .2], TRIM, .85); quad('trim', [o.x - c, t - .04, z], [o.x + c, t - .04, z], [o.x + c, t - .04, z + .16], [o.x - c, t - .04, z + .16], TRIM, .7); }
    if (hood) { const y = t + .38, r = o.w / 2 + .3; blk('trim', o.x - r, o.x + r, y, y + .1, z, z + .26, TRIM, 1, 't'); blk('trim', o.x - r - .07, o.x + r + .07, y + .1, y + .19, z, z + .34, TRIM); for (const s of [-1, 1]) blk('trim', o.x + s * (r - .1) - .08, o.x + s * (r - .1) + .08, y - .4, y, z, z + .19, TRIM, 1, 't'); }
    if (hood === 'seg') { const P = arc(o.w + .7, .5, 'seg', 6); P.forEach(p => { p[0] += o.x; p[1] += t + .57 - .38 + .02; }); for (let i = 0; i < 6; i++) { const [p, q] = [P[i], P[i + 1]], y = t + .57; quad('trim', [p[0], y, z + .1], [q[0], y, z + .1], [...q, z + .1], [...p, z + .1], TRIM, .9); quad('trim', [...p, z + .32], [...q, z + .32], [q[0], q[1] + .1, z + .32], [p[0], p[1] + .1, z + .32], TRIM); quad('trim', [p[0], p[1] + .1, z + .32], [q[0], q[1] + .1, z + .32], [q[0], q[1] + .1, z], [p[0], p[1] + .1, z], TRIM); quad('trim', [...q, z + .32], [...p, z + .32], [...p, z + .1], [...q, z + .1], TRIM, .7); } }
    blk('trim', a - .26, b + .26, o.y - .17, o.y - .02, z, z + (bal ? .42 : .2), TRIM, 1, bal ? '' : 't'); if (bal) { iron(a - .2, b + .2, o.y - .02, .92, z + .36, .36); for (const x of [a - .08, b + .08]) blk('trim', x - .08, x + .08, o.y - .5, o.y - .17, z, z + .3, TRIM, 1, 't'); }
  }

  // --- granite ground floor: banded piers and big arch stones
  const GR = [0xb3aea3, 0xaba69b, 0xbab5aa, 0xaeaaa1];
  function banded(x0, x1, y0, y1, z, slot = 'stone', set = GR, h = .55, d = .07) { if (x1 - x0 < .1) return; if (far) return; const n = Math.round((y1 - y0) / h), s = (y1 - y0) / n; for (let i = 0; i < n; i++) blk(slot, x0, x1, y0 + i * s + .025, y0 + (i + 1) * s - .025, z, z + d, set[Math.floor(rnd() * set.length)], 1, y0 + i * s > 6 ? 'tb' : y0 + i * s > 3 ? 't' : 'b'); }
  function voussoirs(o, R, z) {
    if (far) return; const r = o.w / 2, cy = o.y + o.h - r, n = o.w > 4 ? 13 : 11;
    for (let i = 0; i < n; i++) {
      const key = i === (n - 1) / 2, a0 = Math.PI * (1 - i / n) - .008, a1 = Math.PI * (1 - (i + 1) / n) + .008, Q = key ? R + .28 : R + (i % 2 ? 0 : .14), d = key ? .3 : .08, p = (a, q) => [o.x + Math.cos(a) * q, cy + Math.sin(a) * q], q = [p(a0, r - (key ? .1 : 0)), p(a1, r - (key ? .1 : 0)), p(a1, Q), p(a0, Q)], h = GR[Math.floor(rnd() * 4)];
      quad('stone', ...q.map(c => [...c, z + d]), key ? 0xc2bdb1 : h); for (let j = 0; j < 4; j++) { const A = q[j], B = q[(j + 1) % 4]; quad('stone', [...A, z], [...B, z], [...B, z + d], [...A, z + d], h, .8); }
    }
    cartouche(o.x, o.y + o.h + .3, z + .3, .55, 'stone', 0xc2bdb1);
  }
  const plinth = (x0, x1, z, e0, e1) => course('stone', x0, x1, [[.13, 0], [.13, .5], [.05, .62]], 0x9c988f, e0, e1);
  const STRING = [[0, 6.28], [.14, 6.34], [.14, 6.46], [.55, 6.6], [.62, 6.6], [.62, 6.9], [0, 6.9]];
  const CORNICE = [[0, 21.2], [.1, 21.25], [.1, 21.62], [.2, 21.7], [.55, 21.86], [.95, 21.95], [.95, 22.2], [1.05, 22.35], [1.05, 22.45], [0, 22.55]];
  function mouldings(x0, x1, e0 = 0, e1 = 0, seen = true) {
    course('stone', x0, x1, STRING, 0xc4bfb3, e0, e1); course('trim', x0, x1, [[0, Y2 - .3], [.1, Y2 - .26], [.22, Y2 - .08], [.22, Y2 + .02], [0, Y2 + .08]], TRIM, e0, e1); course('trim', x0, x1, [[0, Y4 - .22], [.16, Y4 - .1], [.16, Y4], [0, Y4 + .05]], TRIM, e0, e1); course('trim', x0, x1, CORNICE, TRIM, e0, e1);
    if (far || !seen) return; const n = Math.round((x1 - x0) / 1.12); for (let i = 0; i < n; i++) { const x = x0 + (i + .5) / n * (x1 - x0); quad('trim', [x - .14, 21.5, .1], [x + .14, 21.5, .1], [x + .14, 21.72, .72], [x - .14, 21.72, .72], TRIM, .82); face('trim', x - .14, x + .14, 21.72, 21.92, .72, TRIM); quad('trim', [x - .14, 21.5, .1], [x - .14, 21.72, .72], [x - .14, 21.92, .72], [x - .14, 21.92, .1], TRIM, .8); quad('trim', [x + .14, 21.72, .72], [x + .14, 21.5, .1], [x + .14, 21.92, .1], [x + .14, 21.92, .72], TRIM, .8); }
  }
  /** Parapet balustrade with solid dies. */
  function parapet(x0, x1, z) {
    const y = YE; blk('trim', x0, x1, y, y + .18, z - .3, z, TRIM); blk('trim', x0, x1, y + .82, y + 1, z - .32, z + .03, TRIM); if (far) { face('trim', x0, x1, y + .18, y + .82, z - .15, TRIM, .6); return; }
    for (const s of [x0, x1 - .32]) blk('trim', s, s + .32, y + .18, y + .82, z - .28, z - .01, TRIM); const n = Math.floor((x1 - x0 - .7) / .36); for (let i = 0; i < n; i++) add('trim', lathe([[.055, 0], [.11, .17], [.05, .64]], TRIM, 5, x0 + .35 + (i + .5) * (x1 - x0 - .7) / n, y + .18, z - .15));
  }

  // --- lamps
  const lantern = (x, y, z, s = 1, hang = 0) => { // four-sided, gilt cage, crown on top
    const g = near ? [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => rod([a * .15, -.28, b * .15], [a * .21, .28, b * .21], .018, GOLD, .018, 3)) : []; if (near) g.push(box(.36, .035, .36, GOLD, 0, -.29), box(.48, .05, .48, GOLD, 0, .3), k.spire(.21, .32, .52, GOLD, 4, .08), k.spire(.05, -.45, -.3, GOLD, 4, .1), cyl(.05, .03, .16, GOLD, 6, 0, .6)); if (hang && near) g.push(rod([0, .6, 0], [0, .6 + hang / s, 0], .014, BLACK, .014, 4));
    if (near) add('gold', k.put(g, { at: [x, y, z], scale: s })); add('glow', k.put(k.spire(.14, -.27, .27, 0xf2dcae, 4, .2), { at: [x, y, z], scale: s }));
  };
  const bracket = (x, y, z) => { if (near) { add('paint', [tube([[x, y - .55, z], [x, y - .62, z + .28], [x, y - .3, z + .45], [x, y - .12, z + .46]], .025, BLACK, 8, 5), box(.16, .5, .05, BLACK, x, y - .5, z + .02)]); } lantern(x, y + .28, z + .46, .85); };
  const bay = (x, z, s = 1) => { if (far) return; add('trim', [box(.62, .5, .62, 0xbdb7a8, x, .39, z), box(.7, .08, .7, TRIM, x, .66, z)]); add('matte', cyl(.035, .045, .8 * s, 0x4a3b2c, 5, x, 1.05, z)); add('leaf', [new THREE.IcosahedronGeometry(.42 * s, 2), new THREE.IcosahedronGeometry(.3 * s, 1)].map((g, i) => k.shade(k.paint(g, 0x33502a, x, i ? 2.02 * s + .1 : 1.5 * s + .06, z), (X, Y, Z, c) => c.multiplyScalar(.75 + hash(Math.round(X * 9), Math.round((Y + Z) * 9)) * .5)))); };

  // --- shops and doors deep in the arcade
  function shop(x0, x1, z, i) {
    const w = x1 - x0, c = (x0 + x1) / 2, op = { x: c, y: .7, w: w - 1.7, h: 3.7, d: .3 }, door = i % 3 === 1; if (door) { op.y = .16; op.h = 4.24; }
    panel('arcade', x0, x1, .12, 6.1, z, 0xd6ccb6, [op]); const a = op.x - op.w / 2, b = op.x + op.w / 2, t = op.y + op.h, g = z - .28;
    face('shop', a, b, op.y, t, g, 0x5a4124, [.5, .5, 1.2, 1.2]); if (far) return;
    for (let j = 0; j < 7; j++) add('glow', k.paint(new THREE.OctahedronGeometry(j ? .055 : .09, 0), 0xffe2a6, c + Math.sin(j * 1.047) * (j ? .34 : 0), t - .62 - (j ? 0 : .16) + Math.cos(j * 1.047) * .05, g + .05));
    const F = (p, q, r, s, d = .1) => blk('gold', p, q, r, s, g, g + d, GOLD); F(a, a + .09, op.y, t); F(b - .09, b, op.y, t); F(a, b, t - .09, t); F(a, b, op.y, op.y + .14); F(a, b, 3.18, 3.26);
    if (door) for (const q of [-1, 0, 1]) { F(c + q * op.w / 3.2 - .04, c + q * op.w / 3.2 + .04, op.y, 3.2, .12); if (q) blk('gold', c + q * .16 - .015, c + q * .16 + .015, 1, 1.7, g + .1, g + .16, GOLD); }
    else { F(c - .03, c + .03, 3.2, t); for (let j = 0; j < 3; j++) { const X = a + op.w * (j + .5) / 3, h = .35 + rnd() * .55, r = .13 + rnd() * .08; add('white', [box(.5, .5, .1, 0x5a1d22, X, op.y + .36, g + .06), lathe([[r * .6, 0], [r, h * .3], [r * .5, h * .7], [r * .75, h], [0, h]], [0xd8b25c, 0x8fb0b5, 0xc98a92, 0xe6dfcf][Math.floor(rnd() * 4)], 6, X, op.y + .61, g + .12)]); } }
    blk('arcade', a - .2, a - .02, op.y, t + .2, z, z + .07, TRIM); blk('arcade', b + .02, b + .2, op.y, t + .2, z, z + .07, TRIM); blk('arcade', a - .2, b + .2, t + .02, t + .22, z, z + .09, TRIM); blk('arcade', a - .3, b + .3, t + .22, t + .36, z, z + .2, TRIM);
    blk('arcade', x0 - .3, x0 + .3, .12, 5.6, z, z + .16, 0xdcd3bf); blk('arcade', x0 - .4, x0 + .4, 5.35, 5.62, z, z + .26, 0xdcd3bf);
  }

  // --- plan, turned so that Piccadilly runs along x
  const B0 = FP.B, ax = [FP.A[0] - B0[0], FP.A[1] - B0[1]], L0 = Math.hypot(...ax), X = [ax[0] / L0, ax[1] / L0], Z = [-X[1], X[0]], loc = p => { const d = [p[0] - B0[0], p[1] - B0[1]]; return [d[0] * X[0] + d[1] * X[1], d[0] * Z[0] + d[1] * Z[1]]; };
  const ring0 = ['B', 'A', 'F', 'E', 'D', 'C'].map(n => loc(FP[n]));
  /** Moves every edge of a ring inwards by d (a number, or one per edge). */
  function inset(R, d) { const n = R.length, E = R.map((p, i) => { const q = R[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], o = Array.isArray(d) ? d[i] : d; return { p: [p[0] + u[1] * o, p[1] - u[0] * o], u }; }); return R.map((_, i) => { const a = E[(i + n - 1) % n], b = E[i], c = a.u[0] * b.u[1] - a.u[1] * b.u[0], t = ((b.p[0] - a.p[0]) * b.u[1] - (b.p[1] - a.p[1]) * b.u[0]) / c; return [a.p[0] + a.u[0] * t, a.p[1] + a.u[1] * t]; }); }
  const P0 = inset(ring0, [SET, IN, IN, IN, IN, IN]), M0 = inset(P0, .55), [B, A, F, E, D, CC] = P0, toward = (p, q, l) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) / d * l, p[1] + (q[1] - p[1]) / d * l]; };
  const mitre = R => R.map((p, i) => { const a = R[(i + R.length - 1) % R.length], b = R[(i + 1) % R.length], u = [p[0] - a[0], p[1] - a[1]], w = [b[0] - p[0], b[1] - p[1]]; return Math.tan(Math.atan2(u[1] * w[0] - u[0] * w[1], u[0] * w[0] + u[1] * w[1]) / 2); });
  const PW = 11, corner = (p, a, b, l = PW) => { const q = toward(p, a, l), r = toward(p, b, l); return [q, p, r, [q[0] + r[0] - p[0], q[1] + r[1] - p[1]]]; };
  // rings start with the wall whose left end comes first
  const pavB = (() => { const [q, p, r, s] = corner(B, CC, A); return [p, r, s, q]; })(), pavA = (() => { const [q, p, r, s] = corner(A, B, F); return [q, p, r, s]; })(), pavC = (() => { const [q, p, r, s] = corner(CC, D, B, 9.5); return [q, p, r, s]; })();
  const PASS = 5.15; // inner side of the arcade, measured from the front wall

  // --- the walls
  const pair = (c, p, w, y, h, kind) => [-1, 1].map(s => ({ x: c + s * p, y, w, h, kind }));
  /** Upper floors of a run of ordinary bays. */
  function upper(x0, x1, n) {
    const s = (x1 - x0) / n, p = s / 4, w = Math.min(1.42, s * .27), fl = [[Y1, Y2, .05, 3.15, 'seg', 0, 5], [Y2, Y3, .42, 2.5, 0, 1, 4], [Y3, Y4, .55, 2.1, 0, 0, 4], [Y4, Y5, .5, 1.85, 0, 1, 3]];
    for (const [a, b, sill, h, hood, bal, rows] of fl) for (let i = 0; i < n; i++) { const c = x0 + (i + .5) * s, O = pair(c, p, w, a + sill, h); panel('wall', x0 + i * s, x0 + (i + 1) * s, a, b, 0, STONE, O); for (const o of O) dressed(o, 0, { hood: hood && (i % 2 ? 'seg' : 'flat'), bal, rows }); if (near && a === Y2) blk('trim', c - .28, c + .28, a + .6, b - .55, 0, .05, 0xc9c2b1); if (near && a === Y3) cartouche(c, a + 1.7, .02, .62); }
    if (near) for (let i = 0; i <= n; i++) { const x = x0 + i * s; if (i && i < n) { blk('trim', x - .3, x + .3, Y1 + .1, Y2 - .32, 0, .06, 0xcbc5b5); swag(x, Y2 - .75, .62, .07, .07); } }
  }
  /** Corner pavilion wall, eleven metres: banded edges, one grand window a floor between two slim ones. */
  function pavilionWall(L) {
    const c = L / 2, sd = L * .29;
    for (const [a, b, y, h, w, kind, w2, h2, rows] of [[Y1, Y2, .05, 3.55, 2.7, 'round', 1.15, 3, 5], [Y2, Y3, .42, 2.65, 2.7, 'seg', 1.15, 2.4, 4], [Y3, Y4, .5, 2.15, 2.7, 0, 1.15, 2.1, 4], [Y4, Y5, .5, 1.95, 2.7, 'seg', 1.15, 1.8, 3]]) {
      const O = [{ x: c - sd, y: a + y, w: w2, h: h2 }, { x: c, y: a + y, w, h, kind, d: .45 }, { x: c + sd, y: a + y, w: w2, h: h2 }]; panel('wall', 0, L, a, b, 0, STONE, O); dressed(O[0], 0, { rows, bal: a > Y1 && a !== Y3 }); dressed(O[2], 0, { rows, bal: a > Y1 && a !== Y3 }); dressed(O[1], 0, { rows, bal: a > Y1, hood: a === Y3 ? 'seg' : 0 });
      if (near && a === Y1) { for (const s of [-1, 1]) swag(c + s * sd, Y2 - .62, 1.1, .04, .1); cartouche(c, Y2 - .55, .1, .8); }
      if (near && a === Y2) for (const s of [-1, 1]) swag(c + s * .8, b - .33, 1.1, .05, .09);
    }
    for (const x of [0, L - 1.05]) banded(x, x + 1.05, Y1 + .02, Y2 - .32, 0, 'wall', [0xd2ccbc, 0xcbc5b4, 0xd6d0c1], .5), banded(x, x + 1.05, Y2 + .1, Y4 - .24, 0, 'wall', [0xd2ccbc, 0xcbc5b4, 0xd6d0c1], .5), banded(x, x + 1.05, Y4 + .07, Y5 - .02, 0, 'wall', [0xd2ccbc, 0xcbc5b4, 0xd6d0c1], .5);
  }
  /** Ground-floor piers between openings, with bands up to the springing. */
  function granite(x0, x1, ops, R, back) { panel('stone', x0, x1, 0, 6.3, 0, GRAN, ops, back); let c = x0; for (const o of [...ops, null]) { const e = o ? o.x - o.w / 2 : x1; banded(c, e, .64, (ops[0].y + ops[0].h - ops[0].w / 2) + .02, 0); c = o ? o.x + o.w / 2 : 0; } ops.forEach((o, i) => voussoirs(o, R[i] ?? R[0], 0)); let q = x0; for (const o of [...ops, null]) { const e = o ? o.x - o.w / 2 : x1; blk('stone', q, e, 0, .6, 0, .12, 0x9a968d); q = o ? o.x + o.w / 2 : 0; } }
  const archWin = o => casement({ ...o, d: o.d }, 0, 4);

  // Piccadilly front
  const xa = PW, xb = A[0] - B[0] - PW, n = 9, wallsOf = (R, faces, extra) => { const m = mitre(R), N = R.length; R.forEach((p, i) => wall(p, R[(i + 1) % N], L => { mouldings(0, L, m[i], m[(i + 1) % N], faces.includes(i)); if (faces.includes(i)) { pavilionWall(L); extra?.(i, L); } else { face('wall', 0, L, 6.3, YE, 0, STONE); for (const x of [0, L - 1.2]) face('stone', x, x + 1.2, 0, 6.3, 0, GRAN); } })); };
  const openSide = L => [{ x: 3.15, y: 0, w: 3.5, h: 5.35, d: 1 }, { x: L - 3.15, y: .7, w: 3.1, h: 4.65, d: .5 }].map(o => ({ ...o, kind: 'round' })), flipOps = (o, L) => o.map(q => ({ ...q, x: L - q.x })).reverse();
  const front = L => { const o = { x: L / 2, y: 0, w: 5.2, h: 5.75, kind: 'round', d: 1.2 }; granite(0, L, [o], [2.95], true); };
  const winIn = o => { archWin(o); };
  wallsOf(pavB, [0, 3], (i, L) => { if (!i) front(L); else { const O = flipOps(openSide(L), L); granite(0, L, O, [2.15, 2.3], true); winIn(O[0]); } });
  wallsOf(pavA, [0, 1], (i, L) => { if (!i) front(L); else { const O = openSide(L); granite(0, L, O, [2.3, 2.15], true); winIn(O[1]); } });
  const cPav = L => { const O = [{ x: L / 2, y: .7, w: 3.4, h: 4.8, d: .5, kind: 'round' }]; granite(0, L, O, [2.3]); winIn(O[0]); };
  wallsOf(pavC, [0, 1], (i, L) => cPav(L));
  wall(M0[0], M0[1], L => {
    const x0 = PW - .6, x1 = L - PW + .6, s = (x1 - x0) / n; mouldings(x0, x1); upper(x0, x1, n);
    granite(x0, x1, Array.from({ length: n }, (_, i) => ({ x: x0 + (i + .5) * s, y: 0, w: s - 1.55, h: 5.55, kind: 'round', d: 1.2 })), [2.5], true);
    // continuous first-floor balcony: iron between stone dies over every pier
    for (let i = 0; i < n; i++) { const a = x0 + i * s; if (near) { blk('trim', a - .22, a + .22, Y1, Y1 + 1.02, .22, .62, TRIM); blk('trim', a - .28, a + .28, Y1 + 1.02, Y1 + 1.12, .16, .68, TRIM); } iron(a + .22, a + s - .22, Y1, .95, .5); }
    // arcade inside
    const zb = -PASS + .55; for (let i = 0; i < n; i++) shop(x0 + i * s, x0 + (i + 1) * s, zb, i); shop(1.2, x0, zb, 0); shop(x1, L - 1.2, zb, 2);
    quad('arcade', [0, 6.1, zb], [L, 6.1, zb], [L, 6.1, -.62], [0, 6.1, -.62], 0xe2dac6); quad('arcade', [0, .13, .2], [L, .13, .2], [L, .13, zb], [0, .13, zb], 0xb9b1a2);
    if (near) for (let i = 0; i <= n; i++) { const a = x0 + i * s; blk('arcade', a - .3, a + .3, .12, 6.1, -1.32, -1.2, 0xcfc6b2); add('arcade', box(.55, .38, -zb - 1, 0xdcd3bf, a, 5.92, (zb - 1) / 2)); }
    if (near) for (let i = 0; i < 40; i++) { const a = .4 + i * (L - .8) / 40, w = (L - .8) / 40; for (let j = 0; j < 2; j++) if ((i + j) % 2) quad('arcade', [a, .135, -1.6 - j * 1.5], [a + w, .135, -1.6 - j * 1.5], [a + w, .135, -3.1 - j * 1.5], [a, .135, -3.1 - j * 1.5], 0x7d776c); }
    for (let i = 0; i < n; i++) lantern(x0 + (i + .5) * s, 4.05, -2.4, 1.35, 1.4); for (const x of [PW / 2 - .5, L - PW / 2 + .5]) lantern(x, 4.05, -2.2, 1.5, 1.4);
    if (near) for (let i = 0; i <= n; i += 1) if (i && i < n) bracket(x0 + i * s, 3.3, .07);
  });
  // Piccadilly pavilions: sign over the corner arch, lamps, balcony
  const deck = (L, sign) => { if (near) for (const x of [.55, L - .55]) bracket(x + (x < 2 ? .25 : -.25), 3.3, .07); const c = L / 2; if (near) for (const [a, b] of [[.5, L - .5]]) { iron(a, b, Y1, .95, .52, .4); } if (sign) hotel(c, Y1 + .5); };
  function hotel(c, y) {
    const w = 3.3, h = .84, z = .78; blk('paint', c - w / 2 - .06, c + w / 2 + .06, y - h / 2 - .06, y + h / 2 + .06, z - .16, z, 0x12211c); quad('paint', [c + w / 2 + .06, y - h / 2, z - .16], [c - w / 2 - .06, y - h / 2, z - .16], [c - w / 2 - .06, y + h / 2, z - .16], [c + w / 2 + .06, y + h / 2, z - .16], BLACK); face('sign', c - w / 2, c + w / 2, y - h / 2, y + h / 2, z + .006, 0xffffff);
    if (far) return; const m = 16, q = 4; for (let i = 0; i <= m; i++) for (const s of [-1, 1]) add('glow', k.paint(new THREE.OctahedronGeometry(.04, 0), 0xffdf9e, c - w / 2 + i * w / m, y + s * h / 2, z + .025)); for (let j = 1; j < q; j++) for (const s of [-1, 1]) add('glow', k.paint(new THREE.OctahedronGeometry(.04, 0), 0xffdf9e, c + s * w / 2, y - h / 2 + j * h / q, z + .025));
  }
  wall(pavB[0], pavB[1], L => deck(L, 1)); wall(pavA[0], pavA[1], L => deck(L, 1)); wall(pavB[3], pavB[0], L => deck(L)); wall(pavA[1], pavA[2], L => deck(L));

  // Arlington Street and Green Park sides
  function side(a, b, l0, l1, n, door) {
    wall(a, b, L => {
      const x0 = l0 - .6, x1 = L - l1 + .6, s = (x1 - x0) / n, O = Array.from({ length: n }, (_, i) => ({ x: x0 + (i + .5) * s, y: door && i === n >> 1 ? .3 : .7, w: Math.min(3.1, s - 1.4), h: door && i === n >> 1 ? 5.05 : 4.65, d: .5, kind: 'round' }));
      mouldings(x0, x1); upper(x0, x1, n); granite(x0, x1, O, [door ? 1.95 : 2.1]); O.forEach((o, i) => { if (door && i === n >> 1) entrance(o); else winIn(o); }); if (near) for (let i = 0; i < n; i++) { const p = x0 + i * s; blk('trim', p - .2, p + .2, Y1, Y1 + 1.02, .22, .62, TRIM); iron(p + .2, p + s - .2, Y1, .95, .5); }
    });
  }
  function entrance(o) {
    casement({ ...o, d: .5 }, 0, 3, true); const c = o.x, a = c - o.w / 2, b = c + o.w / 2; if (near) for (const q of [-.5, 0, .5]) blk('gold', c + q * o.w / 1.6 - .05, c + q * o.w / 1.6 + .05, .3, 3.5, -.5, -.34, GOLD);
    blk('trim', a - .5, b + .5, 0, .15, 0, 1.3, 0xb7b1a4); blk('trim', a - .1, b + .1, .15, .3, 0, .8, 0xb7b1a4); blk('white', c - .8, c + .8, .14, .165, 0, 2.6, 0x6d1a20); 
    // glass and iron marquise hung on two rods
    const w = o.w + 2.2, y = 3.75, z = 2.7; blk('paint', c - w / 2, c + w / 2, y, y + .28, z - .08, z, 0x1b2b26); for (const s of [-1, 1]) blk('paint', c + s * (w / 2 - .04) - .04, c + s * (w / 2 - .04) + .04, y, y + .28, 0, z, 0x1b2b26); quad('shop', [c - w / 2, y + .1, 0], [c + w / 2, y + .1, 0], [c + w / 2, y + .1, z], [c - w / 2, y + .1, z], 0xa98a5c); quad('paint', [c - w / 2, y + .22, z], [c + w / 2, y + .22, z], [c + w / 2, y + .5, 0], [c - w / 2, y + .5, 0], 0x5c7470);
    if (near) { blk('gold', c - w / 2 - .02, c + w / 2 + .02, y + .26, y + .31, z - .1, z + .03, GOLD); for (const s of [-1, 1]) add('paint', rod([c + s * (w / 2 - .4), y + .3, z - .2], [c + s * (w / 2 - .4), 6.2, .1], .025, BLACK, .025, 5)); for (let i = 0; i < 15; i++) add('glow', k.paint(new THREE.OctahedronGeometry(.045, 0), 0xffdf9e, c - w / 2 + .15 + i * (w - .3) / 14, y - .02, z - .04)); for (const s of [-1, 1]) { bracket(c + s * (w / 2 + .1), 2.75, .07); bay(c + s * (w / 2 - .35), .75, 1); } }
  }
  side(M0[5], M0[0], 9.5 - .1, PW, 5, true); side(M0[1], M0[2], PW, .65, 3);
  // the plain back: light court brick, a few windows
  for (const i of [2, 3, 4]) wall(M0[i], M0[i + 1], L => { const n = Math.max(1, Math.round(L / 3.4)), s = L / n; for (const [a, b] of [[0, Y1], [Y1, Y2], [Y2, Y3], [Y3, Y4], [Y4, YE]]) { const O = a ? Array.from({ length: n }, (_, j) => ({ x: (j + .5) * s, y: a + .9, w: 1.15, h: 1.95, d: .2 })) : []; panel('back', 0, L, a, b, 0, 0xbdb6a5, O); for (const o of O) { face('window', o.x - .58, o.x + .58, o.y, o.y + o.h, -.2, GLASS, .8 + rnd() * .5, hash(seed, 77) > .6 ? [2.4, 0, 2.4, .8] : [0, 0, 0, 0]); if (near) { blk('white', o.x - .03, o.x + .03, o.y, o.y + o.h, -.2, -.14, WHITE); blk('white', o.x - .58, o.x + .58, o.y + 1, o.y + 1.07, -.2, -.14, WHITE); blk('back', o.x - .7, o.x + .7, o.y - .14, o.y, 0, .1, TRIM); } } } course('trim', 0, L, [[0, YE - .5], [.3, YE - .3], [.3, YE], [0, YE + .05]], TRIM, .5, .5); });

  // --- copper roofs
  const seam = 0x5f8377;
  /** Mansard round a ring: steps [[inset, y],...]. skip: edges without battens. */
  function mansard(R, steps, bright = 1, skip = []) {
    const rs = steps.map(([d]) => inset(R, d)), N = R.length;
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < steps.length - 1; j++) { const a = rs[j][i], b = rs[j][(i + 1) % N], c = rs[j + 1][(i + 1) % N], d = rs[j + 1][i], y0 = steps[j][1], y1 = steps[j + 1][1], m = far || skip.includes(i) ? 1 : Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.4)); // sheets of slightly different age
        for (let q = 0; q < m; q++) { const P = (u, v, t, y) => [u[0] + (v[0] - u[0]) * t, y, u[1] + (v[1] - u[1]) * t], f = bright * (.86 + hash(i * 40 + q, 5) * .24); quad('roof', P(a, b, q / m, y0), P(a, b, (q + 1) / m, y0), P(d, c, (q + 1) / m, y1), P(d, c, q / m, y1), COPPER, [f * .88, f * .88, f * 1.05, f * 1.05]); } }
      if (near) { const pts = steps.map(([, y], j) => [rs[j][i][0], y + .03, rs[j][i][1]]); for (let j = 0; j < pts.length - 1; j++) add('roof', rod(pts[j], pts[j + 1], .13, COP2, .13, 6)); } // hip rolls
      const j = steps.length - 1, a = rs[j][i], b = rs[j][(i + 1) % N], y = steps[j][1]; wall(a, b, L => { course('roof', 0, L, [[-.1, y - .28], [.14, y - .2], [.2, y - .05], [.26, y + .1], [-.05, y + .16]], COP2, 1, 1); });
    }
    return rs[rs.length - 1];
  }
  const topM = mansard(M0, [[.55, YE], [.8, YE + .8], [2.7, YR]]); add('back', k.prism(topM.map(p => p), YR - .1, YR + .08, LEAD));
  const slopeZ = y => -(.8 + 1.9 * (y - YE - .8) / (YR - YE - .8));
  /** Stone dormer with a curved pediment, standing on the cornice. */
  function dormer(x, w, h, z = -.42, y = YE + .3, grand = false) {
    const r = w / 2 + .38, o = { x, y: y + .5, w, h, d: .25, kind: grand ? 'round' : 0 }, t = y + .5 + h + .22, D = -3.4; panel('trim', x - r, x + r, YE, t, z, TRIM, [o]); casement(o, z, 4);
    quad('roof', [x - r, YE, D], [x - r, YE, z], [x - r, t, z], [x - r, t, D], COPPER, .9); quad('roof', [x + r, YE, z], [x + r, YE, D], [x + r, t, D], [x + r, t, z], COPPER, .9); blk('trim', x - r - .1, x + r + .1, t, t + .17, z - .3, z + .22, TRIM);
    const m = far ? 4 : 8, q = r + .1, rise = q * .5, P = Array.from({ length: m + 1 }, (_, i) => { const u = i / m * 2 - 1; return [x + u * q, t + .17 + rise * (1 - u * u)]; }); for (let i = 0; i < m; i++) { const [a, b] = [P[i], P[i + 1]]; quad('trim', [a[0], t + .17, z + .04], [b[0], t + .17, z + .04], [...b, z + .04], [...a, z + .04], TRIM, .92); quad('trim', [...a, z + .22], [...b, z + .22], [b[0], b[1] + .15, z + .22], [a[0], a[1] + .15, z + .22], TRIM); if (near) quad('trim', [...b, z + .22], [...a, z + .22], [...a, z + .04], [...b, z + .04], TRIM, .7); quad('roof', [a[0], a[1] + .15, z + .24], [b[0], b[1] + .15, z + .24], [b[0], b[1] + .15, D], [a[0], a[1] + .15, D], COP2); }
    if (near) { cartouche(x, t + .17 + rise * .42, z + .02, rise * .62); for (const s of [-1, 1]) add('trim', [body([{ at: [x + s * (r + .5), YE + .2, z - .1], r: .16 }, { at: [x + s * (r + .42), YE + .55, z - .1], r: .2 }, { at: [x + s * (r + .12), YE + 1, z - .1], r: .12 }, { at: [x + s * (r + .06), YE + 1.9, z - .1], r: .07 }], TRIM, 5)]); }
  }
  /** Little round copper window high in the roof. */
  function bullseye(x, y, z, r = .5) {
    add('roof', far ? k.put(cyl(r * 1.35, r * 1.35, 1.6, COP2, 7), { at: [x, y, z - .6], rot: [Math.PI / 2, 0, 0] }) : [k.put(lathe([[r * 1.2, -1.7], [r * 1.25, -.05], [r * 1.42, .02], [r * 1.42, .14], [r * 1.15, .2], [r, .1], [r, -.05]], COP2, 14), { at: [x, y, z], rot: [Math.PI / 2, 0, 0] }), body([{ at: [x - r * 1.5, y - r, z + .05], r: .06 }, { at: [x - r * 1.75, y - r * 1.5, z + .1], r: .13 }, { at: [x, y - r * 1.65, z + .12], r: .1 }, { at: [x + r * 1.75, y - r * 1.5, z + .1], r: .13 }, { at: [x + r * 1.5, y - r, z + .05], r: .06 }], COP2, 5), body([{ at: [x, y + r * 1.3, z + .1], r: .14 }, { at: [x, y + r * 1.75, z + .08], r: .1 }, { at: [x, y + r * 2.2, z + .06], r: .03 }], COP2, 6)]);
    add('window', k.put(cyl(r, r, .02, GLASS, 12), { at: [x, y, z + (far ? .22 : .02)], rot: [Math.PI / 2, 0, 0] })); if (near) add('white', [box(r * 2, .05, .05, WHITE, x, y, z + .05), box(.05, r * 2, .05, WHITE, x, y, z + .05)]);
  }
  function roofRow(a, b, l0, l1, n) { wall(a, b, L => { const x0 = l0 - .4, x1 = L - l1 + .4, s = (x1 - x0) / n; for (let i = 0; i < n; i++) { const c = x0 + (i + .5) * s; dormer(c, 1.75, 2.45); if (i) bullseye(x0 + i * s, 27, slopeZ(26.6) + .25); if (i < n - 1 && s > 4.8) parapet(c + 1.75, c + s - 1.75, .3); if (!i) parapet(x0 + .4, c - 1.75, .3); if (i === n - 1) parapet(c + 1.75, x1 - .4, .3); } }); }
  roofRow(M0[0], M0[1], PW, PW, 9); roofRow(M0[5], M0[0], 9.2, PW, 4); roofRow(M0[1], M0[2], PW, .45, 3);

  // pavilion roofs: taller, sweeping out at the foot, iron cresting round a small deck
  for (const [R, y, faces] of [[pavB, YP, [0, 3]], [pavA, YP, [0, 1]], [pavC, YP - .9, [0, 1]]]) {
    const top = mansard(R, [[.35, YE], [.55, YE + .5], [.95, YE + 1.6], [2.75, y - .1], [2.85, y]], 1.02); add('back', k.prism(top, y - .1, y + .12, LEAD));
    for (const i of faces) wall(R[i], R[(i + 1) % 4], L => { dormer(L / 2, 2.15, 3, -.25, YE + .2, true); bullseye(L / 2, 28.75, -2.1, .52); parapet(.35, L / 2 - 2.2, .35); parapet(L / 2 + 2.2, L - .35, .35); });
    if (near) top.forEach((p, i) => wall(p, top[(i + 1) % 4], L => iron(.2, L - .2, y + .1, .75, .05)));
  }
  // chimney stacks
  const stack = (x, z, w, d, y) => { add('back', [box(w, y - 27, d, 0xc7c0af, x, (y + 27) / 2, z), box(w + .3, .25, d + .3, TRIM, x, y - .5, z), box(w + .16, .2, d + .16, TRIM, x, y, z)]); const n = Math.round(w / .6); for (let i = 0; i < n; i++) add('matte', cyl(.13, .17, .75, 0x9a5b41, far ? 5 : 8, x - w / 2 + (i + .5) * w / n, y + .45, z)); };
  stack(PW + 2.6, -6.2, 3, 1, 32.6); stack(B[0] + (A[0] - B[0]) * .36, -6.6, 2.6, 1, 31.8); stack(B[0] + (A[0] - B[0]) * .64, -6.6, 2.6, 1, 31.8); stack(A[0] - PW - 2.6, -6.2, 3, 1, 32.6); stack(9, -22, 2.2, 1, 32); stack(66, -21, 2.2, 1, 32);
  add('back', [box(9, 2.2, 6, 0xaaa79e, 36, YR + 1, -17), box(5, 1.8, 5, 0xaaa79e, 20, YR + .8, -26)]);

  // --- the copper lions, on the front corners of the pavilion roofs. Built facing +z, standing, one paw lifted
  const nub = (r, hex, ...p) => k.paint(new THREE.IcosahedronGeometry(r, r > .09 ? 1 : 0), hex, ...p);
  /** Limb in the plane x = const through [y, z, r] points; its rings never twist. */
  const limb = (x, a, hex, n) => { const m = a.length, rows = a.map(([y, z, r], i) => { const p = a[Math.max(0, i - 1)], q = a[Math.min(m - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ty = (q[0] - p[0]) / l, tz = (q[1] - p[1]) / l; return Array.from({ length: n }, (_, j) => { const t = j / n * Math.PI * 2, c = Math.cos(t) * r, s = Math.sin(t) * r; return [x + c, y + s * tz, z - s * ty]; }); }), cap = i => Array.from({ length: n }, () => [x, a[i][0], a[i][1]]); return k.skin([cap(0), ...rows, cap(m - 1)], hex, { closeU: true }); };
  function lion(s) {
    const c = COP2, d = 0x79a192, q = far ? 6 : 10, g = [
      body([{ at: [0, 1.3, -1.22], r: [.2, .26] }, { at: [0, 1.32, -1.05], r: [.36, .42] }, { at: [0, 1.34, -.65], r: [.37, .43] }, { at: [0, 1.33, -.1], r: [.33, .37] }, { at: [0, 1.4, .4], r: [.42, .52] }, { at: [0, 1.52, .85], r: [.42, .54] }, { at: [0, 1.62, 1.15], r: [.26, .34] }], c, q),
      body([{ at: [0, 1.62, .45], r: [.34, .4] }, { at: [0, 1.75, .72], r: [.55, .66] }, { at: [0, 1.9, 1.02], r: [.6, .7] }, { at: [0, 2, 1.24], r: [.48, .55] }, { at: [0, 2.02, 1.36], r: [.34, .38] }], d, q),
      body([{ at: [0, 2.06, 1.2], r: [.32, .35] }, { at: [0, 2.08, 1.48], r: [.29, .3] }, { at: [0, 2.02, 1.64], r: [.2, .2] }, { at: [0, 1.97, 1.82], r: [.17, .14] }, { at: [0, 1.96, 1.9], r: [.1, .08] }], c, far ? 6 : 10)];
    const leg = (x, a) => g.push(limb(x, a, c, far ? 5 : 8));
    leg(.27, [[1.35, .72, .26], [.88, .7, .17], [.4, .74, .115], [.16, .78, .13], [.09, .98, .13], [.08, 1.08, .06]]); leg(-.29, [[1.35, .78, .26], [1, 1.02, .17], [.86, 1.3, .12], [.66, 1.45, .13], [.58, 1.6, .12], [.56, 1.68, .05]]);
    leg(.27, [[1.25, -.92, .32], [.82, -.78, .22], [.5, -1.06, .12], [.18, -1.08, .1], [.09, -.88, .12], [.08, -.76, .06]]); leg(-.27, [[1.25, -.95, .32], [.8, -.98, .22], [.48, -1.3, .12], [.18, -1.36, .1], [.09, -1.16, .12], [.08, -1.04, .06]]);
    g.push(limb(0, [[1.42, -1.16, .08], [1.4, -1.36, .065], [1.22, -1.54, .055], [.95, -1.62, .05], [.7, -1.6, .055], [.55, -1.6, .11], [.4, -1.66, .1], [.22, -1.74, .02]], c, 6));
    if (near) { for (const [R, z, n, l, w] of [[.36, 1.36, 9, .42, .18], [.5, 1.16, 10, .55, .23], [.52, .86, 9, .6, .26]]) for (let i = 0; i < n; i++) { const a = (i + z) / n * Math.PI * 2, x = Math.cos(a) * R, y = 1.98 + Math.sin(a) * R * 1.1 - (1.3 - z) * .3; g.push(body([{ at: [x * .8, y + .02, z + .04], r: w * .5 }, { at: [x * 1.08, y - .02, z - l * .35], r: w * .8 }, { at: [x * 1.12, y - .22, z - l], r: .03 }], i % 2 ? c : d, 5)); } for (const s of [-1, 1]) g.push(nub(.1, c, s * .27, 2.38, 1.28), nub(.08, d, s * .1, 1.99, 1.8), rod([s * .05, 2.2, 1.58], [s * .2, 2.24, 1.5], .05, d, .04, 5), nub(.04, 0x2c3f38, s * .13, 2.13, 1.65)); g.push(box(.13, .07, .06, 0x43584f, 0, 2.05, 1.88), body([{ at: [0, 1.84, 1.55], r: .13 }, { at: [0, 1.83, 1.76], r: .1 }, { at: [0, 1.85, 1.84], r: .04 }], c, 6)); }
    return k.put(g, { scale: [s, 1, 1] });
  }
  const outTo = (R, i) => { const c = [(R[0][0] + R[2][0]) / 2, (R[0][1] + R[2][1]) / 2], p = R[i], dx = p[0] - c[0], dz = p[1] - c[1]; return [c[0] + dx * .43, c[1] + dz * .43, Math.atan2(dx, dz)]; };
  for (const [R, i, s, t] of [[pavB, 0, 1, .32], [pavB, 1, -1, -.3], [pavA, 0, 1, .3], [pavA, 1, -1, -.32]]) { const [x, z, ry] = outTo(R, i), H = 1.22; at(x, YP + .1, z, ry - t, () => { add('trim', [box(1.3 * H, .25, 3.5 * H, TRIM, 0, .12, -.1), box(1.1 * H, .55, 3.2 * H, STONE, 0, .5, -.1), box(1.25 * H, .14, 3.4 * H, TRIM, 0, .84, -.1)]); add('lion', k.put(lion(s), { at: [0, .9, 0], scale: H })); }); }

  // --- flag over the middle of the front
  const fx = (B[0] + A[0]) / 2, fz = -5.4; add('white', [cyl(.05, .09, 9, WHITE, 6, fx, YR + 4.5, fz)]); add('gold', k.put(k.spire(.1, 0, .22, GOLD, 4, .02), { at: [fx, YR + 9, fz] }));
  for (let i = 0, m = far ? 3 : 14; i < m; i++) { const f = t => [fx + .06 + t * 3.5, fz + Math.sin(t * 8.5) * .2 * t], [a, b] = [f(i / m), f((i + 1) / m)], y0 = YR + 7, d0 = i / m * .3, d1 = (i + 1) / m * .3; quad('flag', [a[0], y0 - d0, a[1]], [b[0], y0 - d1, b[1]], [b[0], y0 + 1.8 - d1, b[1]], [a[0], y0 + 1.8 - d0, a[1]], 0xffffff, 1, [i / m, 0, (i + 1) / m, 1]); }

  // --- gather
  /** Drops triangles without area (the closed ends of bodies and lathes). */
  const tidy = g => { const p = g.attributes.position.array, keep = []; for (let i = 0; i < p.length; i += 9) { const a = p[i + 3] - p[i], b = p[i + 4] - p[i + 1], c = p[i + 5] - p[i + 2], d = p[i + 6] - p[i], e = p[i + 7] - p[i + 1], f = p[i + 8] - p[i + 2]; if ((b * f - c * e) ** 2 + (c * d - a * f) ** 2 + (a * e - b * d) ** 2 > 1e-11) keep.push(i / 9); } if (keep.length * 9 === p.length) return g; for (const [n, q] of Object.entries(g.attributes)) { const w = q.itemSize * 3, o = new Float32Array(keep.length * w); keep.forEach((t, i) => o.set(q.array.subarray(t * w, t * w + w), i * w)); g.setAttribute(n, new THREE.BufferAttribute(o, q.itemSize)); } return g; };
  const geo = slot => { const o = S[slot], L = [...(G[slot] || [])]; if (o) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); g.computeVertexNormals(); L.push(g); } return L.length ? tidy(k.merge(L)) : null; };
  const all = a => k.merge(a.map(geo).filter(Boolean)), extra = [];
  extra.push({ geo: geo('stone'), mat: lit(k, 'stone', 'granite', '.05 + .34 * exp(-abs(kP.y - 3.7) / 1.5)') });
  extra.push({ geo: all(['wall']), mat: lit(k, 'stone', 'wall', 'kP.y > 22.6 ? .12 : .62 * exp(-(kP.y - 6.9) / 7.) + .1') });
  extra.push({ geo: all(['trim', 'back', 'arcade', 'lion']), mat: lit(k, 'plain', 'trim', 'kP.y < 6.2 ? .75 : .12 + .5 * exp(-(kP.y - 6.9) / 7.) + (kP.y > 22.4 ? .5 * exp(-(kP.y - 22.4) / 3.) : 0.) + (kP.y > 31.2 ? .6 : 0.)') });
  extra.push({ geo: all(['roof']), mat: lit(k, 'roof', 'copper', '.1 + .4 * exp(-(kP.y - 22.4) / 2.5)') });
  if (near) {
    const ir = k.decal(all(['iron']), 256, 220, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#14181a'; c.lineCap = 'round'; const L = (t, f) => { c.lineWidth = t; c.beginPath(); f(); c.stroke(); }; L(12, () => { c.moveTo(0, 8); c.lineTo(w, 8); c.moveTo(0, h - 9); c.lineTo(w, h - 9); }); L(6, () => { c.moveTo(0, 38); c.lineTo(w, 38); }); L(11, () => { c.moveTo(0, 0); c.lineTo(0, h); c.moveTo(w, 0); c.lineTo(w, h); }); for (let i = 0; i < 6; i++) L(4, () => c.arc((i + .5) * w / 6, 23, 11, 0, 7)); const mid = (h + 28) / 2; for (const p of [0, 1]) L(8, () => { for (let i = 0; i <= 48; i++) { const x = i / 48 * w, y = mid + Math.cos(i / 48 * Math.PI * 4 + p * Math.PI) * 72; i ? c.lineTo(x, y) : c.moveTo(x, y); } }); for (let i = 0; i < 4; i++) L(6, () => { c.moveTo(i * w / 4, 38); c.lineTo(i * w / 4, h - 10); }); c.fillStyle = '#b98f3a'; for (const q of [.125, .375, .625, .875]) { c.beginPath(); c.arc(q * w, mid, 12, 0, 7); c.fill(); } }, { clear: 1, double: 1, key: 'ritz-iron', rough: .4 }); ir.mat.map.wrapS = THREE.RepeatWrapping; extra.push(ir);
  }
  extra.push(k.decal(all(['sign']), 1024, 256, (c, w, h) => { c.fillStyle = '#10201b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c79b45'; c.lineWidth = 6; c.strokeRect(22, 22, w - 44, h - 44); c.font = `600 178px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const T = 'HOTEL', st = 176; [...T].forEach((t, i) => { const x = w / 2 + (i - 2) * st; c.fillStyle = '#d8a849'; c.fillText(t, x, h / 2 + 8); }); // bulbs along the strokes
    const B = { H: [[-46, -58, -46, 58], [46, -58, 46, 58], [-46, 0, 46, 0]], T: [[-48, -56, 48, -56], [0, -56, 0, 58]], E: [[-34, -58, -34, 58], [-34, -56, 36, -56], [-34, 0, 30, 0], [-34, 57, 36, 57]], L: [[-32, -58, -32, 58], [-32, 57, 38, 57]] }; const dot = (x, y) => { const g = c.createRadialGradient(x, y, 1, x, y, 10); g.addColorStop(0, '#fffdf0'); g.addColorStop(.5, '#ffe9ae'); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.fillRect(x - 10, y - 10, 20, 20); };
    [...T].forEach((t, i) => { const x = w / 2 + (i - 2) * st, y = h / 2 + 2; if (t === 'O') { for (let j = 0; j < 18; j++) dot(x + Math.cos(j / 18 * 6.2832) * 60, y + Math.sin(j / 18 * 6.2832) * 58); return; } for (const [a, b, e, f] of B[t]) { const m = Math.round(Math.hypot(e - a, f - b) / 19); for (let j = 0; j <= m; j++) dot(x + a + (e - a) * j / m, y + b + (f - b) * j / m); } }); }, { glow: 1.6, key: 'ritz-hotel' }));
  extra.push(k.decal(all(['flag']), 512, 256, (c, w, h) => { c.fillStyle = '#1b2f63'; c.fillRect(0, 0, w, h); const L = (col, t, a) => { c.strokeStyle = col; c.lineWidth = t; for (const [p, q, r, s] of a) { c.beginPath(); c.moveTo(p, q); c.lineTo(r, s); c.stroke(); } }; L('#e8e6df', 51, [[0, 0, w, h], [w, 0, 0, h]]); L('#a81f2d', 17, [[-9, 8, w / 2 - 9, h / 2 + 8], [w / 2 + 9, h / 2 - 8, w + 9, h - 8], [w + 9, 8 - 16, w / 2 + 9, h / 2 - 8 + 0], [w / 2 - 9, h / 2 + 8, -9, h + 8]]); L('#e8e6df', 85, [[w / 2, 0, w / 2, h], [0, h / 2, w, h / 2]]); L('#a81f2d', 51, [[w / 2, 0, w / 2, h], [0, h / 2, w, h / 2]]); }, { double: 1, key: 'ritz-flag', rough: .9 }));
  extra.push({ geo: geo('window'), mat: panes(k) });
  const white = all(['white', 'matte']);
  return { joints: { house: { at: [B0[0], 0, B0[1]], rot: [0, Math.atan2(-X[1], X[0]), 0], parts: { matte: white, glow: all(['glow', 'shop']), gold: geo('gold'), paint: geo('paint'), leaf: geo('leaf') }, extra } } };
}
