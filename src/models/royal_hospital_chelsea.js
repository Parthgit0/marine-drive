// The Royal Hospital Chelsea, Wren 1682-92: Figure Court open to the river, College Court to the west, Light Horse Court to the east.
// Built in its own frame: x along Royal Hospital Road (north-east is +x), z towards the river, 0,0 on the centre line. Everything but the
// centre is drawn for x > 0 and mirrored. The frame is then turned 46 degrees onto the map: near as a joint, so that the brick courses run
// true, far as plain geometry, so that the skyline batch and its measurements see it.
// Bays, orders, lantern and pediment clock follow the description in the Survey of London, volume 11.
const A = 46 * Math.PI / 180, CA = Math.cos(A), SA = Math.sin(A), OX = 26.6, OZ = -24.8;
const toMap = ([x, z]) => [+(x * CA + z * SA + OX).toFixed(2), +(-x * SA + z * CA + OZ).toFixed(2)];

export const meta = {
  id: 'royal_hospital_chelsea', name: 'The Royal Hospital Chelsea',
  about: 'Founded by Charles II and designed by Christopher Wren, it has been home to the Chelsea Pensioners since 1692.',
  kind: 'landmark',
  at: [51.4870, -0.1583],
  replaces: [35488],
  solid: [[[-1.5, 15.5], [1.5, 15.5], [1.5, 18.5], [-1.5, 18.5]].map(toMap)],
};

/** A shared material with warm floodlights that come up after dark; glsl sets float f from kP (place) and kN (facing). */
const floodMats = {}; function flood(src, key, glsl) {
  if (floodMats[key]) return floodMats[key]; const m = src.clone(); m.name = key; m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => { src.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .02) { float f = 0.; ${glsl} totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .58) * f * uNight; }`); };
  return floodMats[key] = m;
}

export function build(k, detail) {
  const { THREE, box, cyl, lathe, plate, wallWith, put, mirror, hash, card, spire, column, rod, archPts, pediment } = k;
  const far = detail > 0, PI = Math.PI, q = (a, b) => far ? b : a;
  const STONE = 0xcbc5b6, PALE = 0xd6d1c4, GREY = 0xb5afa1, DARKST = 0x9d978a, BRICK = 0x7d5a48, DARK = 0x6b5042, RUB = 0x865241, WHITE = 0xdcd8cd, SLATE = 0x5b6067, LEAD = 0x868c90, GLASS = far ? 0x4b535a : 0x20272c, DOOR = 0x2b2a27;

  // ================================================================ a quick way to lay many flat faces
  const cols = new Map(), rgb = h => { let c = cols.get(h); if (!c) { const t = new THREE.Color(h); cols.set(h, c = [t.r, t.g, t.b]); } return c; };
  const mk = () => ({ buf: {}, geo: {} }), H = mk(), C = mk(); let T = H;                  // H is mirrored, C stands once
  const bufOf = s => T.buf[s] ??= { p: [], n: [], c: [] };
  const tri = (s, a, b, c, h, m = [1, 1, 1]) => { const B = bufOf(s), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, t = rgb(h); [a, b, c].forEach((p, i) => { B.p.push(p[0], p[1], p[2]); B.n.push(n[0] / l, n[1] / l, n[2] / l); B.c.push(t[0] * m[i], t[1] * m[i], t[2] * m[i]); }); };
  const quad = (s, a, b, c, d, h, lo = 1, hi = lo) => { tri(s, a, b, c, h, [lo, lo, hi]); tri(s, a, c, d, h, [lo, hi, hi]); };
  const ring3 = (R, r, h) => k.paint(new THREE.TorusGeometry(R, r, 5, 18), h);
  const add = (s, ...g) => (T.geo[s] ??= []).push(...g.flat(4));
  // a frame on a wall: s metres to the right as you face it, y up, o out of the wall
  const S = (z, x0) => ({ x: x0, z, dx: 1, dz: 0 }), N = (z, x1) => ({ x: x1, z, dx: -1, dz: 0 }), E = (x, z1) => ({ x, z: z1, dx: 0, dz: -1 }), W = (x, z0) => ({ x, z: z0, dx: 0, dz: 1 });
  const P = (F, s, y, o) => [F.x + F.dx * s - F.dz * o, y, F.z + F.dz * s + F.dx * o], ang = F => Math.atan2(-F.dz, F.dx);
  const face = (sl, F, s0, s1, y0, y1, o, h, lo, hi) => quad(sl, P(F, s0, y0, o), P(F, s1, y0, o), P(F, s1, y1, o), P(F, s0, y1, o), h, lo, hi);
  /** A box standing out of the wall from o0 to o1, no back. Letters in `no` leave faces out: l r t b f. */
  const bx = (sl, F, s0, s1, y0, y1, o0, o1, h, no = '') => {
    const p = (s, y, o) => P(F, s, y, o); if (!no.includes('f')) quad(sl, p(s0, y0, o1), p(s1, y0, o1), p(s1, y1, o1), p(s0, y1, o1), h); if (!no.includes('l')) quad(sl, p(s0, y0, o0), p(s0, y0, o1), p(s0, y1, o1), p(s0, y1, o0), h);
    if (!no.includes('r')) quad(sl, p(s1, y0, o1), p(s1, y0, o0), p(s1, y1, o0), p(s1, y1, o1), h); if (!no.includes('t')) quad(sl, p(s0, y1, o1), p(s1, y1, o1), p(s1, y1, o0), p(s0, y1, o0), h); if (!no.includes('b')) quad(sl, p(s0, y0, o0), p(s1, y0, o0), p(s1, y0, o1), p(s0, y0, o1), h);
  };
  /** A moulding: profile [[out, y], ...] going up the wall, mitred: e = 1 round an outer corner, -1 into an inner one, 0 square. */
  const sweep = (sl, F, len, prof, h, e0 = 0, e1 = 0) => { for (let i = 0; i < prof.length - 1; i++) { const [a, y] = prof[i], [b, z] = prof[i + 1]; quad(sl, P(F, -a * e0, y, a), P(F, len + a * e1, y, a), P(F, len + b * e1, z, b), P(F, -b * e0, z, b), Array.isArray(h) ? h[i % h.length] : h); } };
  const at = (F, s, o, g, y = 0) => put(g, { at: P(F, s, y, o), rot: [0, ang(F), 0] });

  // ================================================================ windows and walls
  const sash = (F, s, y, w, h, cx = 3, cy = 6, tall = 0) => {                              // white box sash, nearly flush as in 1690
    const a = s - w / 2, b = s + w / 2, f = .1, o = -.1, g = -.15;
    if (far) { face('window', F, a - .1, b + .1, y - .1, y + h + .1, -.12, GLASS); return; }
    face('window', F, a, b, y, y + h, g, GLASS); const R = (s0, s1, y0, y1, oo = o) => face('paint', F, s0, s1, y0, y1, oo, WHITE);
    R(a, a + f, y, y + h); R(b - f, b, y, y + h); R(a + f, b - f, y, y + f * 1.1); R(a + f, b - f, y + h - f, y + h); R(a + f, b - f, y + h * .5 - .03, y + h * .5 + .03, o - .005);
    for (let i = 1; i < cx; i++) { const c = a + f + (w - 2 * f) * i / cx; R(c - .016, c + .016, y + f, y + h - f, o - .02); } for (let i = 1; i < cy; i++) if (i * 2 !== cy) { const c = y + h * i / cy; R(a + f, b - f, c - .016, c + .016, o - .02); }
  };
  const dress = (F, s, y, w, h, st) => {                                                   // rubbed red brick beside and over, stone sill
    if (far) return; const a = s - w / 2, b = s + w / 2; for (const [u, v, o] of [[a, a, -.16], [b, b, -.16]]) quad('brick', ...(u === a ? [P(F, a, y, o), P(F, a, y + h, o), P(F, a, y + h, 0), P(F, a, y, 0)].reverse() : [P(F, b, y, 0), P(F, b, y, o), P(F, b, y + h, o), P(F, b, y + h, 0)].reverse()), RUB, .8);
    quad('brick', P(F, a, y + h, 0), P(F, b, y + h, 0), P(F, b, y + h, -.16), P(F, a, y + h, -.16), RUB, .6);
    face('brick', F, a - .14, a, y, y + h, .012, RUB); face('brick', F, b, b + .14, y, y + h, .012, RUB); quad('brick', P(F, a - .02, y + h, .014), P(F, b + .02, y + h, .014), P(F, b + .2, y + h + .4, .014), P(F, a - .2, y + h + .4, .014), RUB);
    if (st) { bx('plain', F, s - .09, s + .09, y + h, y + h + .42, 0, .035, PALE, 'b'); } bx('plain', F, a - .1, b + .1, y - .1, y, -.12, .07, STONE);
  };
  /** Brick wall with rows of windows. cs [s], rows [{y, w, h}], skip(col, row). No seams: every line runs right across. */
  const wall = (F, len, top, cs, rows, { skip = () => false, h = BRICK, sl = 'brick', st = false, cy = 6, dr = true } = {}) => {
    const ws = Math.max(...rows.map(r => r.w), 0), xs = [0, ...cs.flatMap(c => [c - ws / 2, c + ws / 2]), len], ys = [0, .9, ...rows.flatMap(r => [r.y, r.y + r.h]), top], tone = y => y < .3 ? .72 : y > top - .2 ? .8 : 1;
    for (let j = 0; j < ys.length - 1; j++) { if (ys[j + 1] - ys[j] < .01) continue; const r = j >= 2 && j % 2 === 0 ? (j - 2) / 2 : -1; for (let i = 0; i < xs.length - 1; i++) { const c = i % 2 ? (i - 1) / 2 : -1; if (r >= 0 && r < rows.length && c >= 0 && !skip(c, r)) continue; face(sl, F, xs[i], xs[i + 1], ys[j], ys[j + 1], 0, h, tone(ys[j]), tone(ys[j + 1])); } }
    rows.forEach((r, j) => cs.forEach((s, i) => { if (skip(i, j)) return; sash(F, s, r.y, ws, r.h, 3, r.cy ?? cy); if (dr) dress(F, s, r.y, ws, r.h, st); else if (!far) { const a = s - ws / 2, b = s + ws / 2, y = r.y, Y = y + r.h; quad(sl, P(F, a, y, 0), P(F, a, y, -.16), P(F, a, Y, -.16), P(F, a, Y, 0), GREY); quad(sl, P(F, b, y, -.16), P(F, b, y, 0), P(F, b, Y, 0), P(F, b, Y, -.16), GREY); quad(sl, P(F, a, Y, 0), P(F, b, Y, 0), P(F, b, Y, -.16), P(F, a, Y, -.16), GREY, .7); bx(sl, F, a - .12, b + .12, y - .12, y, -.14, .1, PALE); } }));
  };
  const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + .5) / n);
  const plinth = (F, len, e0 = 0, e1 = 0) => sweep('plain', F, len, [[.1, 0], [.1, .72], [0, .82]], [GREY, STONE], e0, e1);
  const band = (F, len, y, e0 = 0, e1 = 0) => { if (!far) sweep('brick', F, len, [[0, y], [.06, y + .01], [.06, y + .27], [0, y + .3]], RUB, e0, e1); };
  /** The eaves: painted timber cornice on carved blocks. y is the top. */
  const cornice = (F, len, y, e0 = 0, e1 = 0, big = 1, sl = 'plain', h = PALE) => {
    if (far) { sweep(sl, F, len, [[0, y - .62 * big], [.2, y - .3], [.72 * big, y - .2], [.76 * big, y], [0, y + .02]], [STONE, GREY, h, h], e0, e1); return; }
    sweep(sl, F, len, [[0, y - .72 * big], [.09, y - .7 * big], [.09, y - .5 * big], [.2, y - .42 * big], [.2, y - .24 * big], [.6 * big, y - .24 * big], [.6 * big, y - .13 * big], [.76 * big, y - .02], [.76 * big, y], [0, y + .02]], [h, STONE, h, 0xa39d90, 0x9b9588, h, h, h, h], e0, e1);
    const n = Math.round(len / 1.02); for (let i = 0; i < n; i++) { const s = (i + .5) / n * len; bx(sl, F, s - .1, s + .1, y - .4 * big, y - .24 * big, .2, .54 * big, h, 't'); }
  };
  /** Long-and-short stones up one side of a corner: side 0 = left end of the wall, 1 = right end. */
  const quoin = (F, len, side, y0, y1, d = .05) => {
    if (far) { side ? bx('plain', F, len - .62, len + d, y0, y1, 0, d + .05, STONE, 'tb') : bx('plain', F, -d, .62, y0, y1, 0, d + .05, STONE, 'tb'); return; }
    const n = Math.round((y1 - y0) / .44), g = (y1 - y0) / n; for (let i = 0; i < n; i++) { const w = i % 2 ? .82 : .5, a = side ? len - w : -d, b = side ? len + d : w, h = [STONE, PALE, 0xc3bdae, 0xd0cabc][Math.floor(hash(i, len | 0) * 4)]; bx('plain', F, a, b, y0 + i * g + .012, y0 + (i + 1) * g - .012, 0, d, h, side ? 'rb' : 'lb'); }
  };

  // ================================================================ roofs, dormers, chimneys
  /** Hipped slate roof on [x0,x1,z0,z1]; hips = which ends slope; cut off flat with lead at maxH. */
  const hip = (x0, x1, z0, z1, y, t, { ov = .7, maxH = 99, w = 1, e = 1 } = {}) => {
    x0 -= ov * w; x1 += ov * e; z0 -= ov; z1 += ov; const lx = x1 - x0, lz = z1 - z0, r = Math.min(Math.min(lx, lz) / 2, maxH / t), Y = y + r * t, a = [x0 + r * (w ? 1 : 0), z0 + r], b = [x1 - r * (e ? 1 : 0), z1 - r], c = (x, z) => [x, Y, z], g = (x, z) => [x, y, z];
    const h = SLATE; quad('plain', g(x0, z1), g(x1, z1), c(b[0], b[1]), c(a[0], b[1]), h, .92, 1.04); quad('plain', g(x1, z0), g(x0, z0), c(a[0], a[1]), c(b[0], a[1]), h, .92, 1.04); if (e) quad('plain', g(x1, z1), g(x1, z0), c(b[0], a[1]), c(b[0], b[1]), h, .92, 1.04); if (w) quad('plain', g(x0, z0), g(x0, z1), c(a[0], b[1]), c(a[0], a[1]), h, .92, 1.04);
    quad('roof', c(a[0], b[1]), c(b[0], b[1]), c(b[0], a[1]), c(a[0], a[1]), LEAD); if (far) return Y;
    const roll = (p, s) => add('roof', rod(p, s, .11, LEAD, .11, 5)); if (w) { roll(g(x0, z0), c(...a)); roll(g(x0, z1), c(a[0], b[1])); } if (e) { roll(g(x1, z0), c(b[0], a[1])); roll(g(x1, z1), c(...b)); } roll(c(a[0], a[1]), c(b[0], a[1])); if (b[1] - a[1] > .3) roll(c(a[0], b[1]), c(b[0], b[1])); if (b[1] - a[1] > .3) { roll(c(...a), c(a[0], b[1])); roll(c(b[0], a[1]), c(...b)); } return Y;
  };
  /** Dormer over the wall frame F: its face stands o metres in from the wall. */
  const dormer = (F, s, y, t, i = 0, w = 1.25, h = 1.6, ins = .75, ov = .7) => {
    const y0 = y + (ins + ov) * t - .05, y1 = y0 + h, a = s - w / 2, b = s + w / 2, d = -ins, back = -ins - h / t, p = (u, v, o) => P(F, u, v, o);
    tri('roof', p(a, y0, d), p(a, y1, d), p(a, y1, back), LEAD); tri('roof', p(b, y0, d), p(b, y1, back), p(b, y1, d), LEAD);
    if (far) { face('window', F, a, b, y0, y1, d, 0x7d8285); quad('roof', p(a - .1, y1, d + .1), p(b + .1, y1, d + .1), p(b + .1, y1 + .1, back), p(a - .1, y1 + .1, back), LEAD); return; }
    const R = (u0, u1, v0, v1, o = 0, c = WHITE) => face('paint', F, u0, u1, v0, v1, d + o, c); R(a, a + .16, y0, y1); R(b - .16, b, y0, y1); R(a + .16, b - .16, y0, y0 + .16); R(a + .16, b - .16, y1 - .1, y1); face('window', F, a + .16, b - .16, y0 + .16, y1 - .1, d - .05, GLASS); R(s - .02, s + .02, y0 + .16, y1 - .1, -.02); R(a + .16, b - .16, (y0 + y1) / 2 - .02, (y0 + y1) / 2 + .04, -.02);
    if (i % 2) { bx('paint', F, a - .12, b + .12, y1, y1 + .14, back, d + .16, WHITE, 't'); const m = y1 + .52; tri('paint', p(a - .12, y1 + .14, d + .14), p(b + .12, y1 + .14, d + .14), p(s, m, d + .14), WHITE); for (const [u, v] of [[a - .14, s], [b + .14, s]]) { const g = [p(u, y1 + .14, d + .18), p(v, m + .03, d + .18), p(v, m + .03, back - .4), p(u, y1 + .14, back)]; quad('roof', ...(u < s ? g : g.reverse()), LEAD); } }
    else { bx('paint', F, a - .12, b + .12, y1, y1 + .14, back, d + .16, WHITE, 't'); quad('roof', p(a - .14, y1 + .14, d + .18), p(b + .14, y1 + .14, d + .18), p(b + .14, y1 + .2, back), p(a - .14, y1 + .2, back), LEAD); }
  };
  /** Tall brick stack with stone bands and pots. l along x or z. */
  const stack = (x, z, y0, y1, l, w, alongZ, n = 4) => {
    const g = (a, b, c, h, y, sl) => add(sl, box(alongZ ? b : a, h, alongZ ? a : b, c, x, y, z)); if (far) { g(l, w, BRICK, y1 - y0, (y0 + y1) / 2, 'brick'); return; }
    g(l, w, 0x7f5c49, y1 - y0, (y0 + y1) / 2, 'brick'); for (const s of [-1, 1]) { const o = [s * l * .27, w + .14, 0x75523f]; add('brick', alongZ ? box(o[1], y1 - y0 - 1.2, l * .2, o[2], x, (y0 + y1) / 2, z + o[0]) : box(l * .2, y1 - y0 - 1.2, o[1], o[2], x + o[0], (y0 + y1) / 2, z)); }
    g(l + .3, w + .3, STONE, .16, y1 - .62, 'plain'); g(l + .18, w + .18, 0x7f5c49, .3, y1 - .3, 'brick'); g(l + .42, w + .42, PALE, .16, y1 - .07, 'plain'); for (let i = 0; i < n; i++) { const o = ((i + .5) / n - .5) * (l - .1); add('plain', cyl(.12, .15, .55, 0x9c6b52, 5, x + (alongZ ? 0 : o), y1 + .28, z + (alongZ ? o : 0))); }
  };
  const door = (F, s, y, w, h, hood = true, sl = 'plain') => {                             // panelled door in a stone case
    bx(sl, F, s - w / 2 - .32, s - w / 2, y, y + h + .3, 0, .16, PALE, 'b'); bx(sl, F, s + w / 2, s + w / 2 + .32, y, y + h + .3, 0, .16, PALE, 'b'); bx(sl, F, s - w / 2, s + w / 2, y + h, y + h + .3, 0, .16, PALE); face('paint', F, s - w / 2, s + w / 2, y, y + h, .03, DOOR);
    if (far) return; for (const c of [-1, 1]) for (const [a, b] of [[.08, .3], [.36, .74]]) bx('paint', F, s + c * w * .24 - w * .17, s + c * w * .24 + w * .17, y + h * a, y + h * b, .03, .06, 0x34332f); bx('paint', F, s - .02, s + .02, y, y + h * .78, .03, .055, 0x1b1a18); face('window', F, s - w / 2 + .08, s + w / 2 - .08, y + h * .8, y + h - .06, .05, GLASS);
    if (hood) { bx(sl, F, s - w / 2 - .6, s + w / 2 + .6, y + h + .5, y + h + .64, 0, .62, PALE); bx(sl, F, s - w / 2 - .5, s + w / 2 + .5, y + h + .36, y + h + .5, 0, .46, STONE); for (const c of [-1, 1]) bx(sl, F, s + c * (w / 2 + .3) - .12, s + c * (w / 2 + .3) + .12, y + h - .15, y + h + .36, .1, .4, STONE); for (const [a, u] of [[0, .7], [.02, .62]]) { const m = w / 2 + .6 - a * 3, Y = y + h + .64; tri(sl, P(F, s - m, Y, u - .08), P(F, s + m, Y, u - .08), P(F, s, Y + .62, u - .08), a ? STONE : PALE); } const Y = y + h + .64, m = w / 2 + .62; quad(sl, P(F, s - m, Y, .62), P(F, s, Y + .64, .62), P(F, s, Y + .64, 0), P(F, s - m, Y, 0), GREY); quad(sl, P(F, s, Y + .64, .62), P(F, s + m, Y, .62), P(F, s + m, Y, 0), P(F, s, Y + .64, 0), GREY); }
    bx('plain', F, s - w / 2 - .5, s + w / 2 + .5, 0, .15, 0, 1.1, GREY, 'b'); if (y > .3) bx('plain', F, s - w / 2 - .3, s + w / 2 + .3, .15, y, 0, .6, STONE, 'b');
    for (const c of [-1, 1]) lamp(F, s + c * (w / 2 + .85), y + h - .45);
  };
  const lamp = (F, s, y) => { if (far) return; add('metal', at(F, s, 0, [box(.05, .05, .34, 0x1a1b1c, 0, .3, .17), cyl(.03, .15, .12, 0x1a1b1c, 6, 0, .24, .34), cyl(.09, .05, .06, 0x1a1b1c, 6, 0, -.2, .34)], y)); add('glow', at(F, s, 0, [cyl(.13, .085, .34, 0xffd79a, 6, 0, 0, .34)], y)); };
  /** Stone centrepiece on a wall: four giant pilasters, entablature and pediment, three bays between. c = centre, w = width. */
  const frontis = (F, c, w, y1, eave, { d = .28, pw = .95, door: dw = true, rows } = {}) => {
    const xs = [-w / 2 + pw / 2 + .1, -w * .19, w * .19, w / 2 - pw / 2 - .1]; for (const x of xs) { const a = c + x - pw / 2, b = c + x + pw / 2; bx('plain', F, a - .1, b + .1, 0, .95, 0, d + .1, GREY, 'b'); if (!far) { bx('plain', F, a - .07, b + .07, .95, 1.15, 0, d + .08, PALE, 'b'); bx('plain', F, a - .05, b + .05, y1 - .68, y1 - .58, 0, d + .05, PALE); bx('plain', F, a - .07, b + .07, y1 - .34, y1 - .17, 0, d + .08, PALE); } bx('plain', F, a, b, q(1.15, .95), y1 - .17, 0, d, STONE, 'tb'); bx('plain', F, a - .12, b + .12, y1 - .17, y1, 0, d + .13, PALE, q('t', '')); }
    const G = { ...F, x: P(F, c - w / 2, 0, 0)[0], z: P(F, c - w / 2, 0, 0)[2] }; sweep('plain', G, w, [[0, y1], [d + .02, y1], [d + .02, y1 + .3], [d + .08, y1 + .34], [d + .02, y1 + .4], [d + .02, eave - .7]], [GREY, STONE, PALE, PALE, 0xc4beaf], 1, 1); const G2 = { ...G, x: P(G, 0, 0, d)[0], z: P(G, 0, 0, d)[2] }; cornice(G2, w, eave, 1, 1, 1); for (const s of [0, w]) { bx('plain', G, s ? w - .02 : -.76, s ? w + .76 : .02, eave - .24, eave, -.5, d + .02, PALE, 'f'); }
    const ph = w * .2, z = d + .02; for (const [hh, ex, o0, o1, col] of [[0, 0, .0, .1, 0xc4beaf]]) tri('plain', P(G, .3, eave, z + o1), P(G, w - .3, eave, z + o1), P(G, w / 2, eave + ph - .1, z + o1), col);
    const rake = (s0, y0, s1, yy1) => { const up = [[.1, 0], [.5, .06], [.62, .2], [.76, .42], [-3, .42]]; for (let i = 0; i < up.length - 1; i++) { const [a, u] = up[i], [b, v] = up[i + 1]; const Q = [P(G, s0, y0 + u, z + a), P(G, s1, yy1 + u, z + a), P(G, s1, yy1 + v, z + b), P(G, s0, y0 + v, z + b)]; quad(i === 3 ? 'roof' : 'plain', ...Q, i === 3 ? LEAD : [GREY, PALE, PALE][i]); } }; rake(-.8, eave - .16, w / 2, eave + ph); rake(w / 2, eave + ph, w + .8, eave - .16);
    if (!far) add('plain', at(F, c, d + .12, [put(lathe([[0, .12], [.5, .1], [.62, .16], [.72, .1], [.74, 0]], PALE, 18), { rot: [PI / 2, 0, 0], scale: [1.15, 1, .85] }), ...[-1, 1].flatMap(s => [put(ring3(.42, .09, PALE), { at: [s * 1.35, -.12, .04], scale: [1.5, .7, .6] }), put(ring3(.24, .07, PALE), { at: [s * 2.35, -.3, .04], scale: [1.5, .7, .6] })])], eave + ph * .42)); return xs;
  };

  // ================================================================ heights
  const EV = 12.25, RT = .72, LO = 7.9, LT = .74, FL = .6;                                 // eaves and pitch of the great ranges, then of the side courts; floor of the colonnade
  const R3 = [{ y: 1.5, w: 1.2, h: 2.35 }, { y: 5.2, w: 1.2, h: 2.35 }, { y: 8.75, w: 1.2, h: 2.0, cy: 4 }], R2 = [{ y: 1.45, w: 1.15, h: 2.15 }, { y: 4.8, w: 1.15, h: 1.95, cy: 4 }];

  // ================================================================ the long wards: x 34.7 to 50.3, z -43.6 to 73.6
  { const Zc = 14.75, cw = 14.9;
    // court side
    { const z0 = -25.2, len = 73.6 - z0, F = W(34.7, z0), c = Zc - z0, L = spread(.5, c - cw / 2 - .2, 11), M = [-4.75, 0, 4.75].map(s => c + s), R = [...spread(c + cw / 2 + .2, len - 19.8, 11), ...spread(len - 19.2, len - .9, 5)], cs = [...L, ...M, ...R];
      wall(F, len, EV - .6, cs, R3, { skip: (i, j) => i === 12 && j === 0 }); plinth(F, len, 0, 1); band(F, len, 4.35); band(F, len, 7.95); cornice(F, c - cw / 2, EV, 0, 0); { const G = W(34.7, Zc + cw / 2); cornice(G, 73.6 - Zc - cw / 2, EV, 0, 1); quoin(F, len, 1, .82, EV - .72); }
      frontis(F, c, cw, 10.2, EV); door(F, c, .45, 1.7, 2.9); for (const i of [...L, ...M, ...R].keys()) if (Math.abs(cs[i] - c) > cw / 2 + .9) dormer(F, cs[i], EV, RT, i); if (!far) for (const s of [14.95, 59.02, 79.3]) lamp(F, s, 3.4); }
    // river end
    { const F = S(73.6, 34.7), len = 19.1; wall(F, len, EV - .6, spread(1, len - 1, 5), R3, { st: true, skip: (i, j) => i === 2 && j === 0 }); plinth(F, len, 1, 1); band(F, len, 4.35, 1, 1); band(F, len, 7.95, 1, 1); cornice(F, len, EV, 1, 1); quoin(F, len, 0, .82, EV - .72); quoin(F, len, 1, .82, EV - .72); door(F, len / 2, .45, 1.6, 2.8); for (const s of [5.2, 9.55, 13.9]) dormer(F, s, EV, RT, s === 9.55 ? 1 : 0); }
    { const F = E(53.8, 73.6); wall(F, 19.6, EV - .6, spread(1, 18.7, 5), R3, { skip: (i, j) => j < 2 && i < 4 }); cornice(F, 19.6, EV, 1, 1); quoin(F, 19.6, 0, .82, EV - .72); quoin(F, 19.6, 1, .82, EV - .72); plinth(F, 19.6, 1, 1); for (const s of [5.2, 9.8, 14.4]) dormer(F, s, EV, RT, 0); }
    { const F = N(54, 53.8); wall(F, 3.5, EV - .6, [], []); cornice(F, 3.5, EV, 1, -1); }
    // outer side, over the side courts
    { const F = E(50.3, 54), len = 79, c = 54 - Zc, w = 14.9, L = spread(.8, c - w / 2 - .2, 11), R = spread(c + w / 2 + .2, len - .6, 11), cs = [...L, ...R]; wall(F, len, EV - .6, cs, R3); plinth(F, len); band(F, len, 4.35); band(F, len, 7.95); cornice(F, c - w / 2, EV, -1, 0); { const G = E(50.3, Zc - w / 2); cornice(G, len - c - w / 2, EV, 0, -1); }
      for (let i = 0; i < cs.length; i++) dormer(F, cs[i], EV, RT, i);
      const G = E(54.8, Zc + w / 2); wall(G, w, EV - .6, [-4.75, 0, 4.75].map(s => w / 2 + s), R3, { skip: (i, j) => i === 1 && j === 0 }); frontis(G, w / 2, w, 10.2, EV); door(G, w / 2, .45, 1.7, 2.9);
      for (const [B, z] of [[S(Zc + w / 2, 50.3), 1], [N(Zc - w / 2, 54.8), 0]]) { wall(B, 4.5, EV - .6, [], []); plinth(B, 4.5, z ? 0 : 1, z ? 1 : 0); cornice(B, 4.5, EV, z ? 0 : 1, z ? 1 : 0); }
      const y = EV + .42, a = Zc - w / 2 - .7, b = Zc + w / 2 + .7, p = w * .2; quad('roof', [55.4, y - .16, b], [55.4, y + p, Zc], [44, y + p, Zc], [44, y - .16, b], LEAD); quad('roof', [55.4, y + p, Zc], [55.4, y - .16, a], [44, y - .16, a], [44, y + p, Zc], LEAD); }
    // towards the road
    { const F = N(-43.6, 53.2), len = 18.6; wall(F, len, EV - .6, spread(1, len - 1, 5), R3, { st: true }); plinth(F, len, 1, 1); band(F, len, 4.35, 1, 1); band(F, len, 7.95, 1, 1); cornice(F, len, EV, 1, 1); quoin(F, len, 0, .82, EV - .72); quoin(F, len, 1, .82, EV - .72); for (const s of [4.9, 9.3, 13.7]) dormer(F, s, EV, RT, s === 9.3 ? 1 : 0); }
    { const F = W(34.6, -43.6); wall(F, 3.7, EV - .6, [], []); plinth(F, 3.7, 1); cornice(F, 3.7, EV, 1, -1); quoin(F, 3.7, 0, .82, EV - .72); const G = E(53.2, -25); wall(G, 18.6, EV - .6, spread(1, 17.7, 5), R3, { skip: (i, j) => j < 2 && i > 0 }); cornice(G, 18.6, EV, 1, 1); quoin(G, 18.6, 1, LO, EV - .72); quoin(G, 18.6, 0, .82, EV - .72); for (const s of [4.9, 9.3, 13.7]) dormer(G, s, EV, RT, 0); const I = S(-25, 50.3); wall(I, 2.9, EV - .6, [], []); cornice(I, 2.9, EV, -1, 1); }
    // roofs: the ward, and a hipped pavilion at each end
    { const e = .7, x0 = 34.7 - e, x1 = 50.3 + e, h = (x1 - x0) / 2 * RT, X = (x0 + x1) / 2, a = -30, b = 60; quad('plain', [x0, EV, a], [x0, EV, b], [X, EV + h, b], [X, EV + h, a], SLATE, .92, 1.04); quad('plain', [x1, EV, b], [x1, EV, a], [X, EV + h, a], [X, EV + h, b], SLATE, .92, 1.04); if (!far) add('roof', rod([X, EV + h, a], [X, EV + h, b], .14, LEAD, .14, 5));
      hip(34.7, 53.8, 54, 73.6, EV, RT, { maxH: 6.3 }); hip(34.6, 53.2, -43.6, -25, EV, RT, { maxH: 6.3 });
      for (const z of [-19.5, -9.8, 0, 29.5, 39.3, 49]) stack(X, z, EV + 4, 22.3, 3.1, 1.15, true, 5); for (const [x, z] of [[38.6, 66], [49.6, 62], [38.6, -32.5], [49.2, -36]]) stack(x, z, EV + 2, 21.6, 2.4, 1.1, true, 4); }
  }

  // ================================================================ the side courts, two storeys and dormers
  const range = (F, len, cs, e0, e1, { d = [], qs = '', dm = true, st = false } = {}) => { wall(F, len, LO - .55, cs, R2, { st, skip: (i, j) => j === 0 && d.includes(i) }); plinth(F, len, e0, e1); band(F, len, 4.0, e0, e1); cornice(F, len, LO, e0, e1, .85); for (const i of d) door(F, cs[i], .4, 1.35, 2.5); if (qs.includes('0')) quoin(F, len, 0, .82, LO - .62); if (qs.includes('1')) quoin(F, len, 1, .82, LO - .62); if (dm) cs.forEach((s, i) => { if (i % 2 === 0 && s > 2 && s < len - 2) dormer(F, s, LO, LT, i / 2, 1.15, 1.4, .7, .6); }); };
  const gable = (F, w, y, h = w * .2, dp = 7) => {                                         // brick break with a pediment, on frame F of width w
    tri('brick', P(F, 0, y, -.02), P(F, w, y, -.02), P(F, w / 2, y + h, -.02), BRICK); if (!far) add('plain', at(F, w / 2, 0, put(lathe([[0, .05], [.42, .05], [.46, .12], [.6, .1], [.62, 0]], PALE, 16), { rot: [PI / 2, 0, 0] }), y + h * .42));
    const up = [[0, 0], [.5, .05], [.64, .3], [-dp, .3]], go = (s0, y0, s1, y1) => { for (let i = 0; i < 3; i++) quad(i === 2 ? 'roof' : 'plain', P(F, s0, y0 + up[i][1], up[i][0]), P(F, s1, y1 + up[i][1], up[i][0]), P(F, s1, y1 + up[i + 1][1], up[i + 1][0]), P(F, s0, y0 + up[i + 1][1], up[i + 1][0]), i === 2 ? LEAD : PALE); }; go(-.7, y - .14, w / 2, y + h); go(w / 2, y + h, w + .7, y - .14);
  };
  { // north range, along the road
    const F1 = N(-42.2, 122.6), a = 122.6 - 92.2, b = 122.6 - 81.9; range(F1, a, spread(1, a - .6, 8), 1, 0, { qs: '0', st: true }); range(N(-42.2, 81.9), 28.7, spread(.6, 28, 8), 0, 0, { st: true });
    const Fm = N(-43.6, 92.2); range(Fm, 10.3, [1.9, 5.15, 8.4], 1, 1, { qs: '01', dm: false, d: [1], st: true }); gable(Fm, 10.3, LO); for (const [B, w] of [[E(92.2, -42.2), 1.4], [W(81.9, -43.6), 1.4]]) { wall(B, w, LO - .55, [], []); cornice(B, w, LO, B.dz < 0 ? 0 : 1, B.dz < 0 ? 1 : 0, .85); }
    range(S(-30.3, 63), 48.3, spread(1, 47.3, 13), -1, -1, { d: [6] }); range(S(-25.0, 53.2), 9.8, [2.4, 5.2, 8], 0, 1, { qs: '1', dm: false }); range(E(63, -25.0), 5.3, [2.6], 1, -1, { dm: false }); range(W(111.3, -30.3), 3.8, [1.9], -1, 1, { dm: false }); range(S(-26.5, 111.3), 11.3, [2.2, 5.65, 9.1], 1, 1, { qs: '01', dm: false });
    range(E(122.6, -26.5), 15.7, spread(1, 14.7, 5), 1, 1, { qs: '01', d: [2], st: true });
    hip(50, 122.6, -42.2, -30.3, LO, LT, { w: 0, ov: .6 }); hip(111.3, 122.6, -42.2, -26.5, LO, LT, { ov: .6 }); hip(50, 63, -40, -25, LO, LT, { ov: .6, w: 0 });
    // south range, towards the river
    range(S(71.5, 53.8), 28.5, spread(.8, 28, 8), -1, 0, { st: true }); range(S(71.5, 92.4), 30, spread(.5, 29.2, 8), 0, 1, { qs: '1', st: true }); const Fs = S(72.3, 82.3); range(Fs, 10.1, [1.85, 5.05, 8.25], 1, 1, { qs: '01', dm: false, d: [1], st: true }); gable(Fs, 10.1, LO); for (const [B, e] of [[W(82.3, 71.5), 1], [E(92.4, 72.3), 0]]) { wall(B, .8, LO - .55, [], []); cornice(B, .8, LO, e ? 0 : 1, e ? 1 : 0, .85); }
    range(N(59.4, 111.5), 48.5, spread(1, 47.5, 13), -1, -1, { d: [6] }); range(N(55.3, 63), 9.2, [2, 4.6, 7.2], 1, -1, { qs: '0', dm: false }); range(E(63, 59.4), 4.1, [2], -1, 1, { dm: false }); range(W(111.5, 55.3), 4.1, [2], 1, -1, { dm: false }); range(N(55.3, 122.4), 10.9, [2.1, 5.45, 8.8], 1, 1, { qs: '01', dm: false }); range(E(122.4, 71.5), 16.2, spread(1, 15.2, 5), 1, 1, { qs: '01', d: [2], st: true });
    hip(50, 122.4, 59.4, 71.5, LO, LT, { w: 0, ov: .6 }); hip(111.5, 122.4, 55.3, 71.5, LO, LT, { ov: .6 }); hip(50, 63, 55.3, 69, LO, LT, { ov: .6, w: 0 });
    for (const z of [-36.2, 65.4]) for (const x of [66.5, 75.5, 98.5, 107.5]) stack(x, z, LO + 3, 16.6, 2.6, 1.05, false, 4); for (const z of [-34.5, 63.4]) stack(117, z, LO + 3, 16.4, 2.3, 1.05, true, 3);
  }

  // ================================================================ the great hall and the chapel: tall round-headed windows, half mirrored
  const arched = (F, len, top, cs, y, w, h, y0 = 0) => {
    const g = wallWith(len, top - y0, .3, BRICK, cs.map(c => ({ x: c - len / 2, y: y - y0, w, h }))); add('brick', at(F, len / 2, -.15, F.dx < 0 ? k.shade(g, (x, y, z, c) => c.set(DARK)) : g, y0)); const ring = (r0, r1, o, hh, sl, n = q(12, 6)) => (c) => { const yc = y + h - w / 2; for (let i = 0; i < n; i++) { const a = i / n * PI, b = (i + 1) / n * PI, p = (r, t) => P(F, c + Math.cos(t) * r, yc + Math.sin(t) * r, o); quad(sl, p(r0, a), p(r1, a), p(r1, b), p(r0, b), hh); } };
    for (const c of cs) { face('window', F, c - w / 2 - .05, c + w / 2 + .05, y - .05, y + h + .05, -.2, GLASS); if (far) { for (const d of [-.3, .3]) face('paint', F, c + d - .05, c + d + .05, y, y + h - .15, -.12, 0x9a9b98); for (const e of [.33, .7]) face('paint', F, c - w / 2, c + w / 2, y + h * e, y + h * e + .1, -.12, 0x9a9b98); continue; } const o = -.14, R = (s0, s1, a, b, u = o) => face('paint', F, s0, s1, a, b, u, WHITE), yc = y + h - w / 2;
      R(c - w / 2, c - w / 2 + .11, y, yc); R(c + w / 2 - .11, c + w / 2, y, yc); R(c - w / 2, c + w / 2, y, y + .13); R(c - w / 2, c + w / 2, yc - .06, yc + .06, o + .01); ring(w / 2 - .11, w / 2, o, WHITE, 'paint')(c); ring(w * .22, w * .22 + .035, o - .01, WHITE, 'paint', 8)(c); for (let i = 1; i < 4; i++) R(c - w / 2 + w * i / 4 - .02, c - w / 2 + w * i / 4 + .02, y, yc, o - .01); const n = Math.round((yc - y) / .62); for (let i = 1; i < n; i++) R(c - w / 2, c + w / 2, y + (yc - y) * i / n - .02, y + (yc - y) * i / n + .02, o - .01); for (const a of [PI / 4, PI / 2, PI * 3 / 4]) { const s = Math.sin(a), e = Math.cos(a), t = .018, p = (r, z) => P(F, c + e * r - s * z, yc + s * r + e * z, o - .01); quad('paint', p(w * .22, -t), p(w / 2 - .05, -t), p(w / 2 - .05, t), p(w * .22, t), WHITE); }
      ring(w / 2, w / 2 + .42, .02, RUB, 'brick')(c); face('brick', F, c - w / 2 - .26, c - w / 2, y, yc, .02, RUB); face('brick', F, c + w / 2, c + w / 2 + .26, y, yc, .02, RUB); bx('plain', F, c - .15, c + .15, y + h - .02, y + h + .5, 0, .1, PALE); for (const s of [-1, 1]) bx('plain', F, c + s * (w / 2 + .16) - .19, c + s * (w / 2 + .16) + .19, yc - .1, yc + .08, 0, .07, PALE); bx('plain', F, c - w / 2 - .22, c + w / 2 + .22, y - .16, y, -.12, .12, STONE); }
  };
  { const x0 = 7.1, x1 = 34.7, len = x1 - x0, cs = spread(.35, len - .3, 7);
    const Fs = S(-25.2, x0); arched(Fs, len, EV - .6, cs, 6.2, 1.95, 4.6); cornice(Fs, len, EV, 0, -1); const Fn = N(-39.9, x1); arched(Fn, len, EV - .6, spread(.3, len - .35, 7), 3.5, 1.95, 6.9); plinth(Fn, len); cornice(Fn, len, EV, -1, 0); if (!far) for (const c of spread(.3, len - .35, 7)) { bx('brick', Fn, c - .98, c + .98, 1.15, 3.1, 0, .05, 0x7a5946); bx('brick', Fn, c - .98, c + .98, 10.95, 11.5, 0, .05, 0x7a5946); }
    { const y = EV, e = .7, a = -39.9 - e, b = -25.2 + e, h = (b - a) / 2 * .66, m = (a + b) / 2, l = 36; quad('plain', [0, y, b], [l, y, b], [l, y + h, m], [0, y + h, m], SLATE, .92, 1.04); quad('plain', [l, y, a], [0, y, a], [0, y + h, m], [l, y + h, m], SLATE, .92, 1.04); if (!far) add('roof', rod([4, y + h, m], [l + 2, y + h, m], .13, LEAD, .13, 5)); }
    // the colonnade: coupled Doric columns under an inscribed frieze, a lead roof, benches against the wall
    const z = -21.35, bays = 6, X = i => 8.15 + i * 4.32; for (let i = 0; i <= bays; i++) { const c = Math.min(X(i), 34), pr = i === bays ? [0] : [-.42, .42]; for (const d of pr) add('plain', put(far ? cyl(.2, .26, 3.85, STONE, 6, 0, 1.92) : column(3.85, .255, [STONE, PALE, 0xd0cabc][(i * 2 + (d > 0 ? 1 : 0)) % 3], 'doric', 10), { at: [c + d, FL, z] })); }
    const F = S(z, 6.6), L = 28.1, y = FL + 3.85; bx('plain', F, 0, L, y, y + .34, -.3, .3, STONE, 'r'); sweep('plain', F, L, [[.3, y + .34], [.36, y + .36], [.36, y + .44], [.29, y + .46], [.29, y + .98], [.42, y + 1.04], [.62, y + 1.12], [.68, y + 1.28], [.3, y + 1.32]], [PALE, PALE, PALE, 0xc4beaf, PALE, GREY, PALE, PALE]); face('plain', { ...F, dx: -1, x: 6.6 + L }, 0, L, y, y + 1.2, .3, GREY);
    quad('roof', [6.6, y + 1.3, z + .35], [34.7, y + 1.3, z + .35], [34.7, 5.92, -25.2], [6.6, 5.92, -25.2], LEAD); quad('plain', [6.6, y + .3, -25.2], [34.7, y + .3, -25.2], [34.7, y + .3, z], [6.6, y + .3, z], 0xd2cdbf, .85);
    for (let i = 0; i < 4; i++) add('plain', box(28.4, FL - i * .15, .36, [0xb9b3a5, 0xb1ab9d][i % 2], 20.8, (FL - i * .15) / 2, -20.75 + i * .36)); add('plain', box(28.4, FL, 4.5, 0xaaa497, 20.8, FL / 2, -23.15));
    if (!far) { const c = spread(.55, len - .35, 6); c.forEach((s, i) => { if (i === 2 || i === 5) door(Fs, s, FL, 1.5, 2.6, false); else { bx('timber', Fs, s - 1.3, s + 1.3, FL + 1.45, FL + 3.3, 0, .09, 0x4a3524); bx('gold', Fs, s - 1.2, s + 1.2, FL + 1.55, FL + 3.2, .09, .1, 0x5a4326, 'lrtb'); bx('timber', Fs, s - 1.5, s + 1.5, FL + .42, FL + .5, 0, .48, 0x5b4029); for (const e of [-1.35, 1.35]) bx('timber', Fs, s + e - .06, s + e + .06, FL, FL + .42, .06, .42, 0x4d3623); } }); for (let i = 0; i < 3; i++) { const x = X(i * 2) + 2.16; add('metal', cyl(.015, .015, .75, 0x1a1b1c, 5, x, 4.35, -23.2), cyl(.04, .2, .14, 0x1a1b1c, 6, x, 4, -23.2)); add('glow', cyl(.17, .11, .42, 0xffd79a, 6, x, 3.72, -23.2)); } }
  }

  // ================================================================ the middle: giant portico to the court, engaged columns to the road, lantern above
  T = C; const HW = 7.4, CH = 9.7, Y0 = FL, YT = Y0 + CH, cx = [-6.1, -2.3, 2.3, 6.1], ZC = -32.55;
  { // ---- court side
    const z = -20.15, F = S(-25.2, -HW), len = HW * 2; wall(F, len, YT + .6, [], [], { sl: q('stone', 'plain'), h: STONE });
    for (const x of cx) { add('plain', put(far ? merge2(cyl(.46, .56, CH, STONE, 9, 0, CH / 2), box(1.5, .3, 1.5, PALE, 0, CH - .15), box(1.45, .3, 1.45, GREY, 0, .15)) : column(CH, .56, STONE, 'doric', 24), { at: [x, Y0, z] })); bx('plain', F, HW + x - .5, HW + x + .5, Y0, YT, 0, .22, PALE, 'tb'); }
    // great door, windows beside and a round-headed light above
    door(F, HW, Y0, 2.5, 4.3); for (const x of [-4.2, 4.2]) { const c = HW + x, w = 1.7, y = Y0 + 3.3, h = 3.9; bx('plain', F, c - .75, c + .75, Y0, Y0 + 2.45, 0, .12, PALE, 'b'); face('paint', F, c - .52, c + .52, Y0, Y0 + 2.15, .13, DOOR);
      if (far) { face('plain', F, c - w / 2, c + w / 2, y, y + h, .06, 0x8b8578); continue; } bx('plain', F, c - .9, c + .9, Y0 + 2.45, Y0 + 2.58, 0, .24, PALE); add('plain', at(F, c, .07, [plate(archPts(w + .5, h + .25), .14, PALE, [archPts(w, h).map(([u, v]) => [u, v + .01])]), box(w + .8, .16, .4, PALE, 0, -.08, .08)], y));
      const n = 8, back = Array.from({ length: n + 1 }, (_, i) => { const t = i / n * PI; return [Math.cos(t), Math.sin(t)]; }), R = w / 2, yc = h - R; add('plain', at(F, c, .09, k.shade(k.skin([[0, 1], [yc, 1], ...[.35, .7, 1.05, 1.35, 1.57].map(e => [yc + Math.sin(e) * R, Math.cos(e)])].map(([v, m]) => back.map(([u, d]) => [-u * R * m, v, -d * .0 - .075 * d * m])), STONE), (u, v, d, col) => col.multiplyScalar(.62 + .3 * v / h - .12 * u)), y)); }
    { const c = HW, w = 1.7, h = 3.0, y = Y0 + 6.1; bx('plain', F, c - w / 2 - .26, c + w / 2 + .26, y - .1, y + h + .28, 0, .12, PALE); face('window', F, c - w / 2, c + w / 2, y, y + h, .13, GLASS); if (!far) { bx('plain', F, c - w / 2 - .4, c + w / 2 + .4, y - .28, y - .1, 0, .28, STONE); bx('plain', F, c - w / 2 - .42, c + w / 2 + .42, y + h + .28, y + h + .42, 0, .34, PALE); for (let i = 0; i <= 4; i++) bx('paint', F, c - w / 2 + i * w / 4 - .025, c - w / 2 + i * w / 4 + .025, y, y + h, .13, .17, WHITE, 'tb'); for (let i = 0; i <= 5; i++) bx('paint', F, c - w / 2, c + w / 2, y + i * h / 5 - .025, y + i * h / 5 + .025, .13, .165, WHITE, 'lr'); } }
    // floor, steps
    for (let i = 0; i < 4; i++) add('plain', box(HW * 2 + .9 + i * .7, FL - i * .15, 5.9 + i * .36, [0xb9b3a5, 0xb1ab9d][i % 2], 0, (FL - i * .15) / 2, -22.3 + i * .18));
    // entablature
    const ent = (G, w, d0, e, y1 = YT, y2 = 12.25) => { sweep('plain', G, w, [[d0 - 1.1, y1], [d0, y1], [d0, y1 + .3], [d0 + .05, y1 + .32], [d0 + .05, y1 + .55], [d0 + .12, y1 + .58], [d0 + .12, y1 + .66], [d0 + .01, y1 + .68], [d0 + .01, y2 - .7]], [GREY, STONE, PALE, STONE, PALE, PALE, PALE, 0xc6c0b1], e, e); const H2 = { ...G, x: P(G, 0, 0, d0)[0], z: P(G, 0, 0, d0)[2] }; };
    const G = S(z, -6.75), GW = 13.5; ent(G, GW, .5, 1); const G2 = S(z + .5, -6.75 - .5); cornice(G2, GW + 1, EV, 1, 1); for (const [B, e] of [[W(-7.25, -25.2), 0], [E(7.25, z + .5), 1]]) { const L = 5.55; bx('plain', B, 0, L, YT, YT + .3, -.9, 0, STONE, 'lr'); face('plain', B, 0, L, YT + .3, EV - .65, 0, 0xc6c0b1); if (!far) sweep('plain', B, L, [[0, YT + .55], [.07, YT + .58], [.07, YT + .66], [0, YT + .68]], PALE); cornice(B, L, EV, e ? 1 : 0, e ? 0 : 1); }
    quad('plain', [-7.25, YT + .28, -25.2], [7.25, YT + .28, -25.2], [7.25, YT + .28, z], [-7.25, YT + .28, z], 0xcfcabc, .85);
    // ---- road side: four engaged columns on a stone front
    const Fn = N(-41, HW); wall(Fn, len, YT + .6, [], [], { sl: q('stone', 'plain'), h: STONE }); for (const [B] of [[W(-HW, -41)], [E(HW, -39.9)]]) wall(B, 1.1, EV - .6, [], [], { sl: q('stone', 'plain'), h: STONE }); plinth(Fn, len, 1, 1);
    for (const x of cx) { add('plain', put(far ? cyl(.46, .56, CH, STONE, 9, 0, CH / 2) : column(CH, .56, STONE, 'doric', 20), { at: [x, Y0, -41.25] }), box(1.75, FL, 1.5, GREY, x, FL / 2, -41.45)); }
    door(Fn, HW, .45, 2.3, 4.0); for (const x of [-4.2, 0, 4.2]) { const s = HW + x, w = 1.5, rows = x ? [[1.6, 2.9], [6.3, 2.9]] : [[6.6, 2.7]]; for (const [y, h] of rows) { bx('plain', Fn, s - w / 2 - .24, s + w / 2 + .24, y - .1, y + h + .26, 0, .12, PALE); face('window', Fn, s - w / 2, s + w / 2, y, y + h, .13, GLASS); if (far) continue; bx('plain', Fn, s - w / 2 - .36, s + w / 2 + .36, y - .26, y - .1, 0, .26, STONE); bx('plain', Fn, s - w / 2 - .4, s + w / 2 + .4, y + h + .26, y + h + .4, 0, .34, PALE); for (let i = 0; i <= 3; i++) bx('paint', Fn, s - w / 2 + i * w / 3 - .025, s - w / 2 + i * w / 3 + .025, y, y + h, .13, .17, WHITE, 'tb'); for (let i = 0; i <= 5; i++) bx('paint', Fn, s - w / 2, s + w / 2, y + i * h / 5 - .025, y + i * h / 5 + .025, .13, .165, WHITE, 'lr'); } }
    if (!far) { add('metal', cyl(.02, .02, 1.6, 0x1a1b1c, 5, 0, 7.6, -42.2), cyl(.06, .3, .22, 0x1a1b1c, 6, 0, 6.86, -42.2), box(.05, .05, 1.3, 0x1a1b1c, 0, 8.4, -41.7)); add('glow', cyl(.27, .17, .7, 0xffd79a, 6, 0, 6.4, -42.2)); }
    const Gn = N(-41.25, 6.75); ent(Gn, GW, .5, 1); cornice(N(-41.75, 7.25), GW + 1, EV, 1, 1); for (const [B, e] of [[E(7.25, -39.9), 0], [W(-7.25, -41.75), 1]]) { face('plain', B, 0, 1.85, YT, EV - .65, 0, 0xc6c0b1); cornice(B, 1.85, EV, e ? 1 : 0, e ? 0 : 1); }
    if (!far) for (const [B, d] of [[Gn, .51]]) for (let i = 0; i < 11; i++) { const s = .35 + i * (GW - .7) / 10; for (const o of [-.17, 0, .17]) bx('plain', B, s + o - .065, s + o + .065, YT + .68, EV - .74, d, d + .07, PALE, 'tb'); }
    // pediments and the lead roof between them
    const ph = 2.95, y = EV; for (const [B, z1] of [[S(z + .5, -7.25), 1], [N(-41.75, 7.25), -1]]) { const w = 14.5; tri('plain', P(B, 0, y, .04), P(B, w, y, .04), P(B, w / 2, y + ph, .04), 0xc4beaf); const up = [[.04, -.05], [.5, 0], [.62, .16], [.78, .42], [-.4, .42]], go = (s0, y0, s1, y1) => { for (let i = 0; i < 4; i++) quad('plain', P(B, s0, y0 + up[i][1], up[i][0]), P(B, s1, y1 + up[i][1], up[i][0]), P(B, s1, y1 + up[i + 1][1], up[i + 1][0]), P(B, s0, y0 + up[i + 1][1], up[i + 1][0]), [GREY, PALE, PALE, STONE][i]); }; go(-.8, y - .17, w / 2, y + ph); go(w / 2, y + ph, w + .8, y - .17);
      if (!far && z1 > 0) add('plain', at(B, w / 2, .04, [put(lathe([[0, .1], [.55, .08], [.7, .16], [.84, .1], [.86, 0]], PALE, 20), { rot: [PI / 2, 0, 0] }), box(.12, .8, .16, STONE, 0, 0, .04), ...[-1, 1].flatMap(s => [put(ring3(.5, .1, PALE), { at: [s * 1.6, -.2, .03], scale: [1.5, .8, .6] }), put(ring3(.3, .08, PALE), { at: [s * 2.95, -.45, .03], scale: [1.6, .7, .6] })])], y + 1.25)); }
    { const B = N(-41.75, 7.25), y1 = y + 1.15; add('plain', at(B, 7.25, .05, put(cyl(.92, .98, .2, PALE, q(28, 10)), { rot: [PI / 2, 0, 0] }), y1)); if (far) add('paint', at(B, 7.25, .17, put(cyl(.8, .8, .02, 0x20242c, 10), { rot: [PI / 2, 0, 0] }), y1)); }
    const a = -41.4, b = z + .2; for (const s of [-1, 1]) { const Q = [[s * 8.05, y + .25, b], [0, y + ph + .42, b], [0, y + ph + .42, a], [s * 8.05, y + .25, a]]; quad('roof', ...(s < 0 ? Q : Q.reverse()), LEAD); }
  }
  // ---- the lantern: a square stone stage, an open eight-sided cupola with columns at the angles, a lead dome
  const L = { stone: [], roof: [], gold: [], window: [] };
  { const y0 = 13.2, y1 = 18.3, w = 4.55; L.stone.push(box(w * 2, y1 - y0, w * 2, STONE, 0, (y0 + y1) / 2), box(w * 2 + .3, .5, w * 2 + .3, GREY, 0, 15.9)); for (const [e, h, y] of [[.12, .16, y1 - .5], [.42, .16, y1 - .16], [.55, .16, y1]]) L.stone.push(box(w * 2 + e * 2, h, w * 2 + e * 2, PALE, 0, y));
    for (let i = 0; i < 4; i++) { const g = [box(2.3, 1.5, .12, PALE, 0, 17, w + .02)]; const gl = put(cyl(.52, .52, .06, GLASS, q(18, 8), 0, 0, 0, PI / 2), { at: [0, 17, w + .1] }); if (!far) { g.push(put(ring3(.6, .09, PALE), { at: [0, 17, w + .1] })); for (const s of [-1, 1]) g.push(box(.9, y1 - 16.7, .14, 0xd0cabc, s * (w - .55), (y1 + 16.1) / 2 - .15, w)); } L.stone.push(...put(g, { rot: [0, i * PI / 2, 0] })); L.window.push(put(gl, { rot: [0, i * PI / 2, 0] })); }
    L.stone.push(spire(4.3, y1, y1 + .5, GREY, 8, 4.3 * 1), spire(3.95, y1 + .5, y1 + 1.5, STONE, 8, 3.95), spire(4.15, y1 + 1.5, y1 + 1.72, PALE, 8, 4.15));
    // the cupola proper: four broad faces with pedimented windows, four short ones masked by free Corinthian columns on buttresses
    const b = y1 + 1.72, h = 5.9, ap = 2.75, fw = 3.3, dg = ap * Math.SQRT2 - (ap - fw / 2) / Math.SQRT2, oct = (e, y0, y2, col) => k.prism([[-1, 1], [1, 1]].flatMap(() => []).concat([0, 1, 2, 3].flatMap(i => { const a = i * PI / 2, f = fw / 2 + e * .41, d = ap + e, C1 = Math.cos(a), S1 = Math.sin(a), m = (u, v) => [u * C1 + v * S1, -u * S1 + v * C1]; return [m(-f, d), m(f, d)]; })), y0, y2, col);
    L.stone.push(oct(-.34, b, b + h, 0xbdb7a9));
    for (let i = 0; i < 4; i++) { const g = [put(wallWith(fw, h, .34, STONE, [{ x: 0, y: .7, w: 1.5, h: 4.0 }]), { at: [0, b, ap - .17] })]; const gl = [card(1.6, 4.1, 0, b + 2.75, ap - .3)];
      if (!far) { g.push(put(plate(archPts(2.0, 4.3), .14, PALE, [archPts(1.5, 4.0).map(([x, y]) => [x, y + .01])]), { at: [0, b + .68, ap + .06] }), box(2.4, .16, .4, PALE, 0, b + .62, ap + .12), put(pediment(2.3, .62, .34, PALE, STONE), { at: [0, b + 5.02, ap + .14] }), box(2.5, .12, .38, PALE, 0, b + 4.98, ap + .14)); for (const s of [-1, 1]) g.push(box(.2, .34, .26, STONE, s * 1.05, b + 4.78, ap + .1)); for (const d of [-.38, 0, .38]) g.push(box(.05, 3.9, .07, WHITE, d, b + 2.7, ap - .24)); for (const y of [1.4, 2.2, 3, 3.8]) g.push(box(1.5, .05, .07, WHITE, 0, b + y, ap - .24)); }
      L.stone.push(...put(g, { rot: [0, i * PI / 2, 0] })); L.window.push(...put(gl.map(g => k.shade(g, (x, y, z, c) => c.set(GLASS))), { rot: [0, i * PI / 2, 0] }));
      const c = (i + .5) * PI / 2, R = 3.95, X = Math.sin(c), Z = Math.cos(c), on = (g, r, y) => L.stone.push(put(g, { at: [X * r, y, Z * r], rot: [0, c, 0] }));
      on(box(1.25, 1.5, 1.35, STONE), R - .1, b - .45); on(box(1.4, .16, 1.5, PALE), R - .1, b + .38); on(far ? cyl(.33, .4, h - .45, PALE, 7, 0, (h - .45) / 2) : column(h - .45, .4, PALE, 'corinthian', 16), R, b + .45);
      on(box(1.15, .75, 1.9, STONE), R - .4, b + h + .38); if (!far) { on(box(.8, .35, .8, STONE), R - .05, b + h + 1.08); } on(lathe([[.2, 0], [.22, .1], [.12, .2], [.34, .42], [.4, .62], [.34, .84], [.12, 1.0], [0, 1.03]], PALE, q(14, 6)), R - .05, b + h + q(1.24, .9)); }
    const c = b + h; L.stone.push(oct(.08, c, c + .75, 0xc6c0b1), oct(.42, c + .75, c + .84, PALE), oct(.58, c + .84, c + .95, PALE), spire(2.75, c + .95, c + 2.1, STONE, 8, 2.72), spire(2.95, c + 2.1, c + 2.28, PALE, 8, 3.02));
    for (let i = 0; i < 4; i++) L.window.push(put(cyl(.36, .36, .05, GLASS, q(14, 6), 0, 0, 0, PI / 2), { at: [Math.sin(i * PI / 2) * 2.76, c + 1.52, Math.cos(i * PI / 2) * 2.76], rot: [0, i * PI / 2, 0] }));
    const D = c + 2.28, prof = [[2.95, 0], [2.86, .5], [2.62, 1.15], [2.2, 1.8], [1.62, 2.35], [1, 2.75], [.62, 3.05], [.5, 3.4], [.62, 3.5], [.62, 3.62], [.34, 3.75], [.28, 4.3], [.4, 4.38], [.1, 4.6]]; L.roof.push(...prof.filter((_, i) => !far || [0, 2, 4, 6, 9, 13].includes(i)).slice(0, -1).map(([a, y], i, A) => { const n = i + 1 < A.length ? A[i + 1] : prof.at(-1), f = 1; return spire(a * f, D + y, D + n[1], LEAD, 8, n[0] * f); })); if (!far) for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, e = 1 / Math.cos(PI / 8), pt = prof.slice(0, 7).map(([r0, y]) => [r0 * e, y]).map(([r, y]) => [Math.sin(a) * (r + .02), D + y, Math.cos(a) * (r + .02)]); L.roof.push(k.tube(pt, .09, 0x7a8084, 8, 5)); }
    L.gold.push(k.ball(.36, 0xd8a94a, 0, D + 4.92), cyl(.03, .05, 2.1, 0xd8a94a, 6, 0, D + 6.1)); L.gold.push(plate([[-.85, 0], [-.5, .12], [.2, .06], [.62, .3], [.55, .02], [.62, -.24], [.2, -.05], [-.5, -.1]], .05, 0xd8a94a).translate(0, D + 6.5, 0)); if (!far) for (const r of [0, PI / 2]) L.gold.push(put(box(1.1, .035, .035, 0xd8a94a), { at: [0, D + 5.75, 0], rot: [0, r, 0] }));
    for (const s in L) add(s === 'stone' ? 'plain' : s, L[s].map(g => put(g, { at: [0, 0, ZC] })));
  }
  function paint2(g) { return k.paint(g, 0xffffff); }
  function merge2(...g) { return k.merge(g); }

  // ================================================================ Charles II as a Roman, gilded, in the middle of the court
  { const Z = 17, G = 0xcf9c3c, g = []; add('plain', box(2.9, .22, 2.9, GREY, 0, .11, Z), box(2.3, .22, 2.3, STONE, 0, .33, Z), box(1.55, 1.75, 1.55, STONE, 0, 1.3, Z), box(1.8, .2, 1.8, PALE, 0, .56, Z), box(1.85, .2, 1.85, PALE, 0, 2.25, Z));
    if (far) g.push(cyl(.22, .4, 1.9, G, 7, 0, .95), k.ball(.17, G, 0, 2.05));
    else { // 1.95 m to the crown; weight on his right leg, baton in the right hand, cloak behind. He looks to the portico's visitors, down the court
      const B = (l, s = 10) => k.body(l.map(([x, y, z, a, b = a]) => ({ at: [x, y, z], r: [a, b] })), G, s), D = 0xa87a2c;
      g.push(box(.8, .08, .7, G, 0, .04)); for (const [s, f] of [[-1, 0], [1, .14]]) g.push(B([[s * .13, .09, f - .02, .05, .06], [s * .13, .16, f - .02, .052, .06], [s * .135, .36, f * .9 - .03, .075, .085], [s * .13, .54, f * .8, .066, .07], [s * .12, .74, f * .5, .098, .1], [s * .1, .98, 0, .12, .13]]), B([[s * .13, .11, f - .08, .045, .04], [s * .135, .115, f + .03, .055, .04], [s * .15, .1, f + .16, .052, .028], [s * .155, .095, f + .2, .02, .015]], 8));
      const pl = []; for (const [y, r, o] of [[.66, .285, .035], [.8, .262, .022], [.95, .205, .004]]) pl.push(Array.from({ length: 40 }, (_, i) => { const a = -i / 40 * PI * 2, R = r + (i % 2 ? o : -o * .4); return [Math.cos(a) * R, y, Math.sin(a) * R * .86 + .02]; })); g.push(k.skin(pl, G, { closeU: true, smooth: false }));
      g.push(B([[0, .9, 0, .2, .165], [0, 1.0, .005, .185, .15], [0, 1.1, .012, .175, .14], [0, 1.25, .02, .205, .16], [0, 1.4, .012, .225, .15], [0, 1.48, 0, .2, .12], [0, 1.54, -.005, .1, .085], [0, 1.58, 0, .062, .066], [0, 1.65, .01, .06, .064]], 16), lathe([[.19, 0], [.2, .02], [.19, .045]], D, 16).scale(1, 1, .84).translate(0, .955, 0));
      g.push(put(k.ball(.1, G), { at: [0, 1.765, .02], scale: [.8, 1.18, .98] }), B([[0, 1.7, .1, .03, .035], [0, 1.745, .128, .014, .02], [0, 1.79, .112, .01, .012]], 6)); for (let i = 0; i < 11; i++) { const a = PI * (.62 + .76 * i / 10), x = Math.sin(a), z = Math.cos(a); g.push(B([[x * .06, 1.87, z * .05 - .01, .035], [x * .1, 1.78, z * .1 - .01, .042], [x * .115, 1.66, z * .115 - .01, .045], [x * .12, 1.54, z * .12 - .02, .035]], 5)); }
      g.push(B([[0, 1.865, .01, .06, .05], [0, 1.885, .005, .03, .025]], 8), lathe([[.088, 0], [.1, .015], [.088, .03]], D, 14, 0, 1.815, .012));
      for (const [s, l, r] of [[-1, [[-.21, 1.43, 0, .085], [-.285, 1.32, .01, .07], [-.34, 1.17, .02, .056], [-.33, 1.1, .1, .052], [-.3, 1.07, .27, .04], [-.29, 1.07, .34, .045]]], [1, [[.21, 1.43, 0, .085], [.3, 1.32, -.02, .07], [.36, 1.18, -.03, .056], [.31, 1.08, .03, .05], [.23, 1.02, .09, .04], [.2, 1.0, .1, .04]]]]) { g.push(B(l)); for (let i = 0; i < 6; i++) g.push(put(box(.055, .13, .02, D), { at: [s * (.225 + Math.cos(i * 1.05) * .085), 1.34, Math.sin(i * 1.05) * .085], rot: [0, -i * 1.05 + PI / 2, s * .2] })); }
      g.push(rod([-.29, .8, .37], [-.29, 1.34, .33], .022, G, .026, 8), k.skin([[.0, .1, 1], [.45, .5, 1], [.8, .85, 1], [1, 1, .6]].map(([v, , w]) => Array.from({ length: 9 }, (_, i) => { const u = i / 8 * 2 - 1; return [-u * (.36 - v * .16) , .12 + v * 1.36, -.2 - .1 * w * (1 - u * u) - (i % 2) * .035 * w - (1 - v) * .06]; }).reverse()).map(r => r.reverse()), G), k.skin([[0], [.5], [1]].map(([v]) => Array.from({ length: 5 }, (_, i) => { const u = i / 4 * 2 - 1; return [u * (.36 - v * .16), .12 + v * 1.36, -.2 - (1 - v) * .06]; })), G)); }
    add('gold', g.map(m => put(m, { at: [0, 2.35, Z], scale: 1.12 }))); }

  // ================================================================ gather: bake the flat faces, mirror the halves
  const bake = b => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(b.p.length / 3 * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); return g; };
  const parts = {}, collect = (t, m) => { for (const s of new Set([...Object.keys(t.buf), ...Object.keys(t.geo)])) { const a = [...(t.buf[s] ? [bake(t.buf[s])] : []), ...(t.geo[s] || [])]; const g = k.merge(a.map(x => x.index ? x.toNonIndexed() : x)); (parts[s] ??= []).push(...(m ? mirror(g) : [g])); } };
  collect(H, true); const mid = {}; { const keep = C.buf.plain, kg = C.geo.plain; mid.g = k.merge([...(keep ? [bake(keep)] : []), ...kg.map(x => x.index ? x.toNonIndexed() : x)]); delete C.buf.plain; delete C.geo.plain; } collect(C, false);
  // floodlights on the portico and the lantern
  const lit = flood(k.materials().plain, 'rhc-stone', 'float up = smoothstep(17.8, 19.5, kP.y) * (1. - smoothstep(22., 31., kP.y) * .5); f = up * .72 * smoothstep(-.6, .2, -abs(kN.y) + .5) + (1. - smoothstep(9., 17., kP.y)) * .34 * step(kP.y, 16.) * step(abs(kP.z + 32.), 14.);');
  const extra = [{ geo: mid.g, mat: lit }]; if (parts.stone) { extra.push({ geo: k.merge(parts.stone), mat: flood(k.materials().stone, 'rhc-ashlar', 'f = (1. - smoothstep(9., 17., kP.y)) * .3;') }); delete parts.stone; }
  // the founders' inscription, cut in the frieze of the colonnade
  if (!far) { const txt = (t, w, key) => k.decal(card(w, .44), 2048, Math.round(2048 * .44 / w), (c, a, b) => { c.fillStyle = '#4a463e'; c.font = `600 ${Math.round(b * .74)}px Georgia, 'Times New Roman', serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const m = c.measureText(t).width; c.save(); c.translate(a / 2, b * .54); if (m > a * .97) c.scale(a * .97 / m, 1); c.fillText(t, 0, 0); c.restore(); }, { key, rough: .9, clear: true });
    const y = FL + 3.85 + .72, z = -21.35 + .3; for (const [t, w, x, h, zz, n] of [['IN SVBSIDIVM ET LEVAMEN EMERITORVM SENIO', 25.5, -20.8, y, z, 'a'], ['AVXIT IACOBVS SECVNDVS PERFECERE GVLIELMVS ET MARIA REX ET REGINA', 25.5, 20.8, y, z, 'c'], ['BELLOQVE FRACTORVM CONDIDIT CAROLVS SECVNDVS', 12.6, 0, YT + .94, -20.15 + .525, 'b']]) { const d = txt(t, w, 'rhc-' + n); put(d.geo, { at: [x, h, zz] }); extra.push(d); } }

  if (!far) { const d = k.decal(paint2(new THREE.CircleGeometry(.84, 40)), 256, 256, (c, w) => { c.fillStyle = '#1c2029'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.strokeStyle = c.fillStyle = '#d9b560'; c.lineWidth = 4; for (const r of [122, 84]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } c.font = '600 27px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { c.save(); c.rotate(i * Math.PI / 6); c.fillText(t, 0, -102); c.restore(); }); for (const [a, l, w2] of [[10.2 / 12 * 2 * Math.PI, 56, 9], [10 / 60 * 2 * Math.PI, 88, 6]]) { c.save(); c.rotate(a); c.fillRect(-w2 / 2, -l, w2, l + 14); c.restore(); } }, { key: 'rhc-clock', rough: .5, glow: .35 }); put(d.geo, { at: [0, EV + 1.15, -41.75 - .17], rot: [0, PI, 0] }); extra.push(d); }

  const where = { at: [OX, 0, OZ], rot: [0, A, 0] }; if (!far) return { joints: { house: { ...where, parts, extra } } };
  for (const s in parts) put(parts[s], where); for (const e of extra) put(e.geo, where); return { parts, extra };
}
