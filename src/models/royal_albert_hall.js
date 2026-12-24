// The Royal Albert Hall, Fowke and Scott 1867-71. Built in its own frame (x across, z along the long axis, 0,0 in the middle), then turned 6.9 degrees onto the map.
// The wall is drawn flat, bay by bay (x = metres along the wall, z = out of it), and then bent round the ellipse.
const CX = -.1, CZ = -12.65, YAW = .12, CA = Math.cos(YAW), SA = Math.sin(YAW), AX = 36.75, BZ = 42.1;        // centre, bearing and half-axes fitted to the map footprint
const toMap = ([x, z]) => [+(CX + x * CA + z * SA).toFixed(2), +(CZ - x * SA + z * CA).toFixed(2)];

export const meta = {
  id: 'royal_albert_hall', name: 'Royal Albert Hall',
  about: 'Opened in 1871. A mosaic frieze about 800 feet long, The Triumph of Arts and Sciences, runs right round it.',
  kind: 'landmark', at: [51.5009, -0.1774],
  replaces: [46125, 46126, 46127, 46128, 46551, 46552, 46553, 46554, 46555, 46556, 46557],
};

/** A shared material with warm floodlights that come up after dark; glsl sets float f from kP (place) and kN (facing). */
const lit = {}; function flood(src, key, glsl) {
  if (lit[key]) return lit[key]; const m = src.clone(); m.name = key; m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => { src.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .02) { float f = 0.; ${glsl} totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .85, .64) * f * uNight; }`); };
  return lit[key] = m;
}

export function build(k, detail) {
  const { THREE, box, cyl, lathe, plate, archPts, prism, put, copy, hash, shade, rod } = k, far = detail > 0, PI = Math.PI, { sin, cos, abs, min, max, hypot, floor, round } = Math;
  const BRICK = 0x96533e, BRICK2 = 0x8a4b39, BUFF = 0xcdab88, BUFF2 = 0xbe9b79, BUFF3 = 0xd9bb9a, DEEP = 0x9e7d5e, FRAME = 0xcdc3ad, GLASS = 0x20272b, IRON = 0x2f3a37, LEAD = 0x878d8f;
  const tone = (i, j = 3) => [BUFF, 0xd1b08e, 0xc7a582, 0xd4b592][floor(hash(i, j) * 4)];
  const P = { brick: [], plain: [], window: [], paint: [], roof: [], glow: [], stone: [], clear: [], skin: [] }, extra = [];

  // ---------- the ellipse, measured in metres along the wall, starting east and running round by north
  const N = 1440, SS = new Float64Array(N + 1); for (let i = 1; i <= N; i++) { const t = (i - .5) / N * PI * 2; SS[i] = SS[i - 1] + hypot(AX * sin(t), BZ * cos(t)) * PI * 2 / N; } const L = SS[N], Q = L / 4;
  const phi = s => { s = ((s % L) + L) % L; let i = min(N - 1, floor(s / L * N)); while (i > 0 && SS[i] > s) i--; while (i < N - 1 && SS[i + 1] < s) i++; return (i + (s - SS[i]) / (SS[i + 1] - SS[i])) / N * PI * 2; };
  const at = (s, z, o) => { const p = phi(s), c = cos(p), n = sin(p); let nx = BZ * c, nz = -AX * n; const l = hypot(nx, nz); nx /= l; nz /= l; o[0] = AX * c + nx * z; o[1] = -BZ * n + nz * z; o[2] = nx; o[3] = nz; return o; };
  const q4 = [0, 0, 0, 0];
  const bend = (g, s0) => { if (Array.isArray(g)) return g.map(q => bend(q, s0)); const A = g.attributes.position.array, M = g.attributes.normal.array; for (let i = 0; i < A.length; i += 3) { at(s0 + A[i], A[i + 2], q4); A[i] = q4[0]; A[i + 2] = q4[1]; const u = M[i], w = M[i + 2]; M[i] = q4[3] * -u + q4[2] * w; M[i + 2] = q4[2] * u + q4[3] * w; } return g; };
  // a moulding: profile [[out, y], ...] run along the wall from s0 to s1 in n steps
  const run = (prof, hex, s0 = 0, s1 = L, n = far ? 56 : 96) => {
    const A = [], M = []; let a = at(s0, 0, []), b;
    for (let i = 0; i < n; i++, a = b) { b = at(s0 + (s1 - s0) * (i + 1) / n, 0, []); for (let j = 0; j < prof.length - 1; j++) { const [u, y] = prof[j], [v, z] = prof[j + 1], l = hypot(v - u, z - y) || 1, no = (z - y) / l, ny = -(v - u) / l, p = (q, o, h) => { A.push(q[0] + q[2] * o, h, q[1] + q[3] * o); M.push(q[2] * no, ny, q[3] * no); }; p(a, u, y); p(b, u, y); p(a, v, z); p(b, u, y); p(b, v, z); p(a, v, z); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(M, 3)); return k.paint(g, hex);
  };
  // the same with a picture on it, u running with the wall
  const ribbon = (z, y0, y1, s0, s1, n, v0 = 0, v1 = 1) => { const g = run([[z, y0], [z, y1]], 0xffffff, s0, s1, n), U = []; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; U.push(a, v0, b, v0, a, v1, b, v0, b, v1, a, v1); } g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; };
  /** Drop triangles nobody can see: those that face straight into the wall. */
  const strip = (g, tops) => { if (g.index) g = g.toNonIndexed(); const F = g.attributes.normal.array, keep = []; for (let i = 0; i < F.length / 9; i++) if (F[i * 9 + 2] + F[i * 9 + 5] + F[i * 9 + 8] > -2.9 && !(tops === 1 && F[i * 9 + 1] + F[i * 9 + 4] + F[i * 9 + 7] > 2.9)) keep.push(i); if (keep.length === F.length / 9) return g; for (const n of Object.keys(g.attributes)) { const a = g.attributes[n], s = a.itemSize * 3, o = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let q = 0; q < s; q++) o[j * s + q] = a.array[i * s + q]; }); g.setAttribute(n, new THREE.BufferAttribute(o, a.itemSize)); } return g; };
  const ring = (w, h, t, d, hex, rise = 'round', n = 8) => { const o = archPts(w + t * 2, h + t, rise, n), i = archPts(w, h, rise, n), pts = [[-w / 2, 0], [-w / 2 - t, 0], ...o.slice(2).reverse(), [w / 2 + t, 0], [w / 2, 0], ...i.slice(2)]; return put(plate(pts.reverse(), d, hex), { at: [0, 0, d / 2] }); };   // moulded band round an arch
  const pane = (w, h, rise, z, n = 9) => { const s = new THREE.ShapeGeometry(new THREE.Shape(archPts(w, h, rise, n).map(p => new THREE.Vector2(...p)))); return k.paint(s.toNonIndexed(), GLASS, 0, 0, z); };
  const flat = (w, h, hex, x, y, z) => k.paint(new THREE.PlaneGeometry(w, h).toNonIndexed(), hex, x, y, z);
  const move = (g, x, y, z = 0) => put([g].flat(3), { at: [x, y, z] });

  // ---------- heights
  const Y1 = 6.1, Y2 = 10.6, Y3 = 16.7, BAL = 17.5, F0 = 19.75, F1 = 21.75, TOP = 24.6, HP = 8.35, NB = 9, W = (Q - HP * 2) / NB;

  // ---------- one bay of the wall, 5 m wide, facing +z with the brick face at z = 0
  const pilaster = (y0, y1, w, hex, cap = .55) => {
    if (far) return [box(w, y1 - y0, .3, hex, 0, (y0 + y1) / 2, .1)];
    const g = [box(w + .16, .34, .42, BUFF2, 0, y0 + .17, .13), box(w, y1 - y0 - .3 - cap, .3, hex, 0, (y0 + .34 + y1 - cap) / 2, .1), flat(w * .56, y1 - y0 - 1.5 - cap, DEEP, 0, (y0 + .34 + y1 - cap) / 2, .256), box(w * .44, y1 - y0 - 1.7 - cap, .06, 0xd2b28f, 0, (y0 + .34 + y1 - cap) / 2, .28)];
    g.push(strip(box(w * .98, cap * .62, .34, BUFF2, 0, y1 - cap * .66, .13), 1), box(w + .2, cap * .16, .5, BUFF3, 0, y1 - cap * .08, .17), box(w + .08, cap * .14, .4, BUFF, 0, y1 - cap * .95, .14)); for (const s of [-1, 1]) g.push(strip(box(w * .24, cap * .5, .12, BUFF3, s * w * .3, y1 - cap * .52, .33, .22), 1)); return g;
  };
  function bay(i) {
    const o = { brick: [], plain: [], window: [], paint: [], glow: [] }, w1 = 2.3, h1 = 3.7, w2 = 1.95, h2 = 2.75, w3 = 2.5, h3 = 4.75, y2 = Y1 + .95, y3 = Y2 + .75, door = i % 2 === 0;
    if (far) { o.window.push(k.card(w1, h1, 0, h1 / 2, .02), k.card(w2, h2, 0, y2 + h2 / 2, .02), pane(w3, h3, 'round', .02, 4).translate(0, y3, 0)); o.window.forEach(g => shade(g, (x, y, z, c) => c.set(GLASS))); o.brick.push(box(W, Y3, .3, BRICK, 0, Y3 / 2, -.16)); o.plain.push(ring(w3, h3, .32, .1, BUFF, 'round', 4).translate(0, y3, 0), box(w2 + .8, .3, .3, BUFF, 0, y2 + h2 + .25, .1), box(w2 + .6, .2, .25, BUFF, 0, y2 - .1, .1), box(w1 + .8, .4, .2, BUFF, 0, h1 + .2, .1)); for (const y of [[0, Y1, .95], [Y1 + .3, Y2, .8], [Y2 + .3, Y3, .8]]) o.plain.push(box(y[2], y[1] - y[0], .3, BUFF, -W / 2, (y[0] + y[1]) / 2, .1)); return finish(o); }
    const wall = plate([[-W / 2, 0], [W / 2, 0], [W / 2, Y3], [-W / 2, Y3]], .5, i % 2 ? BRICK : 0x924f3b, [[w1, h1, .02, 'flat'], [w2, h2, y2, 'flat'], [w3, h3, y3, 'round']].map(([w, h, y, r]) => archPts(w, h, r, 9).map(([a, b]) => [a, b + y])));
    o.brick.push(shade(wall.translate(0, 0, -.25), (x, y, z, c) => c.multiplyScalar(y < .5 ? .72 : y > Y3 - .4 ? .8 : 1)));
    // ground stage: bands of terracotta, glazed doors and windows by turns
    for (let j = 0; j < 4; j++) for (const s of [-1, 1]) o.plain.push(box(.72, .24, .09, tone(i * 7 + j, 5), s * 1.68, .95 + j * .92, .03));
    o.plain.push(ring(w1, h1, .26, .14, BUFF, 'flat'), box(w1 + 1, .16, .42, BUFF3, 0, h1 + .5, .15), box(w1 + .7, .24, .2, BUFF2, 0, h1 + .34, .07));
    o.window.push(pane(w1, h1, 'flat', -.36)); const D = door ? 0x4a2a1d : FRAME; for (const x of [-w1 / 2 + .07, 0, w1 / 2 - .07]) o.paint.push(box(.13, h1, .1, D, x, h1 / 2, -.32)); for (const y of door ? [2.55, h1 - .06] : [.5, 2.3, h1 - .06]) o.paint.push(box(w1, .12, .1, D, 0, y, -.32)); if (door) for (const s of [-1, 1]) o.paint.push(box(.94, .95, .08, D, s * .56, .5, -.32), box(.03, .5, .05, 0xb89a5a, s * .13, 1.3, -.25)); else o.plain.push(box(w1, .5, .2, BUFF2, 0, .25, -.2));
    // square-headed windows
    const sq = [ring(w2, h2, .24, .16, BUFF, 'flat'), box(w2 + .95, .17, .5, BUFF3, 0, h2 + .72, .2), box(w2 + .7, .32, .22, BUFF2, 0, h2 + .47, .09), box(w2 + .8, .2, .4, BUFF3, 0, -.1, .14), box(w2 + .3, .52, .1, tone(i, 9), 0, -.45, .03), box(.3, .46, .3, BUFF3, 0, h2 + .26, .13)]; for (const s of [-1, 1]) sq.push(box(.2, .55, .3, BUFF2, s * (w2 / 2 + .33), h2 + .4, .13), box(.2, .3, .28, BUFF2, s * (w2 / 2 + .1), -.32, .1)); o.plain.push(...move(sq, 0, y2));
    o.window.push(pane(w2, h2, 'flat', -.34).translate(0, y2, 0)); for (const x of [-w2 / 2 + .05, 0, w2 / 2 - .05]) o.paint.push(flat(x ? .1 : .08, h2, FRAME, x, y2 + h2 / 2, -.28)); for (const y of [.05, h2 * .5, h2 - .05]) o.paint.push(flat(w2, .08, FRAME, 0, y2 + y, -.27));
    // round-headed windows
    const rh = [ring(w3, h3, .34, .16, BUFF), ring(w3 + .68, h3 + .34, .1, .26, BUFF3, 'round', 8), box(.44, .78, .46, BUFF3, 0, h3 + .2, .16), box(w3 + 1.1, .22, .42, BUFF3, 0, -.11, .15), box(w3 + .7, .3, .14, BUFF2, 0, -.36, .05)]; for (const s of [-1, 1]) rh.push(box(.52, .24, .32, BUFF3, s * (w3 / 2 + .24), h3 - w3 / 2, .12), put(lathe([[.3, 0], [.27, .1], [.16, .06], [.13, .14], [0, .16]], BUFF3, 9), { at: [s * 1.66, h3 + .08, 0], rot: [PI / 2, 0, 0] })); o.plain.push(...move(rh, 0, y3));
    o.window.push(pane(w3, h3, 'round', -.36).translate(0, y3, 0)); const sp = h3 - w3 / 2; for (const x of [-w3 / 2 + .06, w3 / 2 - .06]) o.paint.push(flat(.12, sp, FRAME, x, y3 + sp / 2, -.27)); for (const x of [-.42, .42]) o.paint.push(flat(.08, h3 - .22, FRAME, x, y3 + h3 / 2 - .11, -.28)); for (const y of [.05, sp * .36, sp * .72, sp]) o.paint.push(flat(w3, .09, FRAME, 0, y3 + y, -.27)); o.paint.push(ring(w3 - .24, h3 - .12, .12, .08, FRAME, 'round', 8).translate(0, y3, -.35));
    // pilasters on the left edge of the bay, one order over another
    for (let j = 0; j < 7; j++) o.plain.push(box(j % 2 ? 1.0 : 1.12, .8, j % 2 ? .3 : .4, j % 2 ? BUFF2 : tone(i + j, 2), -W / 2, .42 + j * .81, .1));
    o.plain.push(...move([...pilaster(Y1 + .45, Y2, .86, tone(i)), ...pilaster(Y2 + .45, Y3, .86, tone(i, 8), .8)], -W / 2, 0));
    o.plain.push(...move([box(.46, .95, 1.25, BUFF2, 0, BAL - .72, .5), box(.52, .4, .9, BUFF3, 0, BAL - .62, .75), box(.38, .5, .6, BUFF, 0, BAL - 1.2, .28)], -W / 2, 0));               // consoles under the balcony
    return finish(o);
  }
  function finish(o) { for (const s of ['brick', 'plain', 'paint']) o[s] = (o[s] || []).map(strip); return o; }
  const quad = { brick: [], plain: [], window: [], paint: [], glow: [], clear: [] };
  for (let i = 0; i < NB; i++) { const b = bay(i); for (const s in b) quad[s].push(...bend(b[s], HP + W * (i + .5))); }
  const S0 = HP - .5, S1 = Q - HP + .5, n1 = far ? 9 : 22;
  quad.plain.push(...bend(far ? [] : finish({ plain: pilaster(Y1 + .45, Y2, .86, BUFF).concat(pilaster(Y2 + .45, Y3, .86, BUFF, .8)) }).plain, Q - HP));
  const band = (prof, hex, s = 'plain') => quad[s].push(run(prof, hex, S0, S1, n1));
  band([[.36, 0], [.36, .5], [.28, .58], [0, .6]], 0x8c8374);
  band([[0, Y1 - .32], [.2, Y1 - .28], [.2, Y1 - .02], [.42, Y1 + .08], [.42, Y1 + .24], [.16, Y1 + .32], [.16, Y1 + .46], [0, Y1 + .5]], BUFF3); band([[0, Y2 - .06], [.36, Y2 + .06], [.4, Y2 + .24], [.16, Y2 + .3], [.16, Y2 + .44], [0, Y2 + .48]], BUFF3);
  if (!far) { for (let s = S0 + .6; s < S1; s += .8) quad.plain.push(bend(strip(box(.26, .26, .6, BUFF2, 0, BAL - .42, .62), 1), s)); }
  // glazed iron canopy over the pavement, with lamps
  { const z = 2.05, y = 4.55; quad.clear.push(run([[z, y - .35], [.1, y]], 0xbfd0cc, S0 + .6, S1 - .6, n1)); quad.paint.push(run([[z - .05, y - .55], [z + .08, y - .55], [z + .08, y - .3], [z - .05, y - .3], [z - .05, y - .55]], IRON, S0 + .6, S1 - .6, n1)); if (!far) for (let i = 0; i <= NB * 2; i++) { const s = HP + W * i / 2; if (s < S0 + .6 || s > S1 - .6) continue; quad.paint.push(...bend([box(.07, .14, z, IRON, 0, y - .25, z / 2, .17)], s)); if (i % 2 === 0) quad.paint.push(...bend([rod([0, y - 1.5, .3], [0, y - .5, z - .3], .035, IRON, .035, 5), box(.09, 1.3, .09, IRON, 0, y - 1.1, .3)], s)); else quad.glow.push(bend(lathe([[0, 0], [.13, .06], [.17, .2], [.1, .36], [0, .38]], 0xffe2b0, 5, 0, y - .98, z - .55), s)), quad.paint.push(bend(cyl(.02, .02, .4, IRON, 4, 0, y - .45, z - .55), s)); } }
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) for (const s in quad) P[s].push(...put(copy(quad[s]), { scale: [x, 1, z] }));

  // ---------- balcony, gallery wall, frieze and cornice, all the way round
  P.plain.push(run([[0, Y3 - .2], [.22, Y3 - .1], [.22, BAL - .5], [.4, BAL - .4], [.55, BAL - .32], [1.55, BAL - .28], [1.72, BAL - .2], [1.72, BAL], [.1, BAL + .01]], BUFF));
  P.plain.push(run([[1.62, BAL], [1.62, BAL + .16], [1.32, BAL + .16]], BUFF2), run([[1.34, BAL + .96], [1.68, BAL + .96], [1.68, BAL + 1.12], [1.28, BAL + 1.12], [1.28, BAL + .96]], BUFF3)); if (far) P.plain.push(run([[1.46, BAL + .16], [1.46, BAL + .96]], DEEP));
  P.brick.push(run([[.0, BAL], [.0, F0 - .3]], BRICK2)); P.plain.push(run([[0, F0 - .42], [.24, F0 - .36], [.24, F0 - .16], [.1, F0]], BUFF3), run([[.1, F1], [.24, F1 + .12], [.24, F1 + .26], [.08, F1 + .3], [.08, F1 + .92], [.2, F1 + .96], [.26, F1 + 1.1], [.7, F1 + 1.24], [1.02, F1 + 1.3], [1.02, F1 + 1.52], [1.2, F1 + 1.72], [1.2, F1 + 1.86], [.55, F1 + 2.0], [.5, TOP - .5], [0, TOP - .5]], BUFF));
  P.brick.push(run([[-.55, BAL + 1], [-.55, F1]], BRICK2, 0, 1, 1)); P.roof.push(run([[0, TOP - .5], [-1.2, TOP - .48], [-7.3, 25.7]], LEAD, 0, L, far ? 48 : 90));
  const nU = round(L / 5.06); for (let i = 0; i < nU; i++) { const s = L * i / nU; const g = [box(.8, F0 - .35 - BAL, .22, tone(i, 11), 0, (BAL + F0 - .35) / 2, .06)]; if (!far) { g.push(box(.62, 1.3, .52, BUFF2, 0, BAL + .62, 1.48), box(.78, .16, .64, BUFF3, 0, BAL + 1.2, 1.48), box(.5, .5, .06, BUFF3, 0, F0 - 1.1, .18, 0, 0, PI / 4)); for (const x of [-1, 1]) g.push(box(.14, 1.5, .1, BUFF2, x * 1.95, BAL + 1.0, .02)); g.push(box(4.0, .14, .1, BUFF2, 0, BAL + 1.72, .02).translate(L / nU / 2, 0, 0)); } P.plain.push(...bend(g.map(strip), s)); }
  if (!far) { const n = round(L / .6), per = nU; for (let i = 0; i < n; i++) { const s = L * (i + .5) / n, f = (s / L * per + .5) % 1; if (abs(f - .5) < .075) continue; const g = lathe([[.05, 0], [.095, .28], [.045, .8]], i % 2 ? BUFF : BUFF2, 4); P.plain.push(bend(put(g, { at: [0, BAL + .16, 1.48] }), s)); } }
  if (!far) { const n = round(L / .88); for (let i = 0; i < n; i++) P.plain.push(bend(strip(box(.28, .2, .5, BUFF2, 0, F1 + 1.13, .5), 1), L * i / n)); }                      // modillions
  { const n = round(L / (far ? 5 : 1.05)); for (let i = 0; i < n; i++) P.plain.push(bend(far ? box(1.2, .6, .2, BUFF2, 0, TOP - .2, .45) : plate([[-.24, 0], [.24, 0], [.27, .3], [.12, .5], [-.12, .5], [-.27, .3]], .14, i % 2 ? BUFF : BUFF2), L * i / n)); if (!far) { const T = P.plain; for (let i = T.length - n; i < T.length; i++) { const a = T[i].attributes.position.array, p = [0, 0, 0, 0]; at(L * (i - T.length + n) / n, .46, p); const z = at(L * (i - T.length + n) / n, 0, []); for (let j = 0; j < a.length; j += 3) { a[j] += p[0] - z[0]; a[j + 1] += TOP - .52; a[j + 2] += p[1] - z[1]; } } } }

  // ---------- the mosaic: buff figures outlined in black on a chocolate ground, sixteen scenes
  const S16 = L / 16, friezeN = far ? 12 : 30, BUFFS = ['#cfae80', '#c4a072', '#d8ba8e', '#b99468'];
  function mosaic(c, w, h) {
    const rh = h / 4, m = rh / 2; c.fillStyle = '#4a3022'; c.fillRect(0, 0, w, h); c.lineJoin = c.lineCap = 'round';
    for (let r = 0; r < 4; r++) {
      c.save(); c.beginPath(); c.rect(0, r * rh, w, rh); c.clip(); c.translate(0, (r + 1) * rh); const G = -m * .12, H = (a, b) => hash(r * 977 + a, b); c.fillStyle = '#b8936a'; c.fillRect(0, G, w, m * .06);
      const shape = (pts, f = BUFFS[0]) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = '#1c110d'; c.lineWidth = m * .035; c.stroke(); };
      const line = (pts, t = .05, col = '#cfae80') => { for (const [s, l] of [['#1c110d', t + .05], [col, t]]) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = s; c.lineWidth = m * l; c.stroke(); } };
      const disc = (x, y, a, b = a, f = BUFFS[0]) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fillStyle = f; c.fill(); c.strokeStyle = '#1c110d'; c.lineWidth = m * .03; c.stroke(); };
      const person = (x, i) => {
        const d = H(i, 1) < .5 ? -1 : 1, f = BUFFS[floor(H(i, 2) * 4)], t = m * (1.5 + H(i, 3) * .18), sit = H(i, 4) > .84, kind = H(i, 5), b = G, hd = m * .115, hip = sit ? b - t * .36 : b - t * .5, sh = hip - t * .32, u = m * .17;
        if (sit) { shape([[x - u * 1.5, b], [x - u * 1.5, b - t * .32], [x + u * 1.1, b - t * .32], [x + u * 1.1, b]], BUFFS[3]); shape([[x - u, hip], [x + d * u * 2.2, hip - m * .02], [x + d * u * 2.4, b], [x + d * u * 1.2, b], [x - d * u, b - t * .3]], f); }
        else if (kind < .6) shape([[x - u * .75, hip - m * .1], [x + u * .75, hip - m * .1], [x + u * 1.3, b], [x - u * 1.35, b]], f); else for (const q of [-1, 1]) line([[x + q * u * .35, hip], [x + q * u * (.6 + H(i, 6) * .5), b - t * .22], [x + q * u * (.8 + H(i, 7) * .6), b - m * .02]], .11, f);
        shape([[x - u, sh], [x + u, sh], [x + u * .75, hip + m * .06], [x - u * .75, hip + m * .06]], f); disc(x + d * m * .02, sh - hd * 1.1, hd * .82, hd, BUFFS[2]); c.fillStyle = '#5a3b2b'; c.beginPath(); c.arc(x - d * hd * .25, sh - hd * 1.35, hd * .72, PI, 0); c.fill();
        const e = H(i, 8), ay = e < .4 ? sh - m * .25 : e < .7 ? sh + m * .22 : sh + m * .05; line([[x + d * u, sh + m * .05], [x + d * u * 1.9, sh + m * .2], [x + d * u * 2.7, ay]], .07, f); line([[x - d * u, sh + m * .05], [x - d * u * 1.35, sh + m * .28], [x - d * u * .5, sh + m * .42]], .07, f);
        c.strokeStyle = 'rgba(40,24,18,.75)'; c.lineWidth = m * .022; for (let q = 0; q < 3; q++) { c.beginPath(); c.moveTo(x + (q - 1) * u * .45, sh + m * .15); c.lineTo(x + (q - 1) * u * .75, b - m * .06); c.stroke(); }
        const hx = x + d * u * 2.7, it = H(i, 9); if (it < .16) line([[hx, b], [hx, b - t * 1.12]], .04); else if (it < .28) disc(hx, ay - m * .05, m * .13); else if (it < .4) shape([[hx - m * .15, ay], [hx + m * .15, ay], [hx + m * .15, ay - m * .22], [hx - m * .15, ay - m * .22]], BUFFS[2]); else if (it < .48) { line([[hx, b - t * .2], [hx, b - t * 1.1]], .035); shape([[hx, b - t * 1.1], [hx + d * m * .5, b - t * 1.02], [hx, b - t * .8]], BUFFS[3]); }
      };
      const horse = (x, d, f) => { shape([[-.62, -.72], [-.3, -.92], [.2, -.86], [.42, -1.12], [.52, -1.36], [.68, -1.4], [.9, -1.12], [.82, -1.02], [.64, -1.08], [.56, -.8], [.5, -.56], [.2, -.46], [-.3, -.46], [-.6, -.5], [-.78, -.2], [-.8, -.62]].map(([a, b]) => [x + d * a * m, b * m + G]), f); for (const [a, b, e] of [[-.5, -.5, -.1], [-.32, -.48, .12], [.3, -.5, .16], [.44, -.56, .24]]) line([[x + d * a * m, b * m + G], [x + d * (a + e * .4) * m, -.25 * m + G], [x + d * (a + e) * m, G - m * .02]], .07, f); };
      const pillar = x => { shape([[x - m * .12, G], [x - m * .1, G - m * 1.5], [x + m * .1, G - m * 1.5], [x + m * .12, G]], BUFFS[2]); shape([[x - m * .2, G - m * 1.5], [x - m * .2, G - m * 1.64], [x + m * .2, G - m * 1.64], [x + m * .2, G - m * 1.5]], BUFFS[1]); };
      const wheel = x => { disc(x, G - m * .55, m * .52, m * .52, BUFFS[1]); disc(x, G - m * .55, m * .38, m * .38, '#4a3022'); for (let a = 0; a < 8; a++) line([[x, G - m * .55], [x + cos(a * PI / 4) * m * .4, G - m * .55 + sin(a * PI / 4) * m * .4]], .03); disc(x, G - m * .55, m * .09); };
      const ship = x => { shape([[x - m * .9, G - m * .5], [x - m * .65, G - m * .06], [x + m * .6, G - m * .06], [x + m * .95, G - m * .62], [x + m * .6, G - m * .42], [x - m * .6, G - m * .4]], BUFFS[1]); line([[x, G - m * .4], [x, G - m * 1.66]], .04); shape([[x + m * .04, G - m * 1.6], [x + m * .62, G - m * .95], [x + m * .04, G - m * .6]], BUFFS[2]); shape([[x - m * .04, G - m * 1.5], [x - m * .5, G - m * .9], [x - m * .04, G - m * .64]], BUFFS[2]); };
      for (let j = 0, x = 0; x < w; j++) { x += m * (.4 + H(j, 31) * .9); c.save(); c.translate(0, -m * .1); person(x, j + 600); c.restore(); } c.fillStyle = 'rgba(74,48,34,.8)'; c.fillRect(0, -rh, w, rh + G);
      let n = 0; for (let s = 0; s < 4; s++) { const x0 = s * w / 4, x1 = x0 + w / 4; for (let x = x0 + m * .7; x < x1 - m * .6;) { const g = H(n, 20); if (g < .07) { horse(x + m * .7, H(n, 21) < .5 ? -1 : 1, BUFFS[floor(H(n, 22) * 3)]); x += m * 1.75; } else if (g < .1) { wheel(x + m * .3); x += m * 1.2; } else if (g < .13) { pillar(x); x += m * .55; } else if (g < .15) { ship(x + m * .6); x += m * 1.9; } else { person(x, n + 100); x += m * (.52 + H(n, 23) * .3); } n++; }
        c.fillStyle = '#c4a072'; c.fillRect(x0 - m * .1, -rh, m * .2, rh); c.fillStyle = '#2a1a14'; c.fillRect(x0 - m * .02, -rh, m * .04, rh); }
      c.fillStyle = '#c4a072'; c.fillRect(0, -rh, w, m * .07); c.fillRect(0, -m * .06, w, m * .06); c.restore();
    }
    c.globalAlpha = .1; for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? '#000' : '#ffe9c8'; c.fillRect(hash(i, 41) * w, hash(i, 42) * h, 5 + hash(i, 43) * 26, 1.5); } c.globalAlpha = 1;                                          // the joints of the slabs, faintly
  }
  for (let r = 0; r < 4; r++) extra.push(k.decal(ribbon(.12, F0 - .02, F1 + .02, r * Q, (r + 1) * Q, friezeN, 1 - (r + 1) / 4 + .001, 1 - r / 4 - .001), 4096, 512, mosaic, { rough: .7, glow: .42, key: 'rah-frieze' }));
  // raised letters under the cornice, only hinted at
  if (!far) for (let r = 0; r < 8; r++) extra.push(k.decal(ribbon(.095, F1 + .36, F1 + .86, L * r / 8, L * (r + 1) / 8, 20), 2048, 32, (c, w, h) => { c.fillStyle = '#c6a378'; c.fillRect(0, 0, w, h); c.lineWidth = 3; for (let x = 6, i = 0; x < w - 14; i++) { if (hash(i, 51) < .17) { x += 15; continue; } const a = floor(hash(i, 52) * 6), v = 11 + hash(i, 53) * 3; for (const [o, col] of [[1.5, '#7d5f40'], [0, '#e0c39a']]) { c.strokeStyle = col; const X = x + o, y0 = 6 + o, y1 = 25 + o; c.beginPath(); if (a === 0) c.ellipse(X + v / 2, 15.5 + o, v / 2, 9.5, 0, 0, 7); else { c.moveTo(X, y0); c.lineTo(X, y1); if (a < 3) { c.moveTo(X + v, y0); c.lineTo(X + v, y1); } if (a === 1) { c.moveTo(X, y0); c.lineTo(X + v, y1); } if (a === 2) { c.moveTo(X, 15 + o); c.lineTo(X + v, 15 + o); } if (a > 2) { c.moveTo(X, y0); c.lineTo(X + v * .8, y0); if (a > 3) { c.moveTo(X, 15 + o); c.lineTo(X + v * .7, 15 + o); } if (a > 4) { c.moveTo(X, y1); c.lineTo(X + v * .8, y1); } } } c.stroke(); } x += v + 5; } }, { rough: .85, glow: .4, key: 'rah-words' }));

  // ---------- the dome
  const DA = 29.4, DB = 34.8, DY = 27, RISE = 14.6, R0 = 32, RR = (R0 * R0 + RISE * RISE) / (2 * RISE), dy = f => DY + Math.sqrt(max(0, RR * RR - R0 * R0 * f * f)) - (RR - RISE), F_ = .15;
  const oval = (f, y, n, off = 0) => Array.from({ length: n }, (_, j) => { const a = -(j + off) / n * PI * 2; return [cos(a) * DA * f, y, sin(a) * DB * f]; });
  const nd = far ? 40 : 108, prof = far ? [1, .8, .55, .3, F_] : [1, .94, .87, .79, .7, .6, .49, .37, .25, F_];
  P.roof.push(k.skin([oval(1.03, 25.2, nd), oval(1.03, 26.6, nd), oval(1.045, 26.75, nd), oval(1.045, 27.05, nd), oval(.995, 27.1, nd)], 0x9a9a92, { closeU: true, smooth: false }));
  const shell = k.skin(prof.map(f => oval(f, dy(f), nd)), 0xa3aeac, { closeU: true, smooth: true }); P.skin.push(shade(shell, (x, y, z, c) => { const i = floor(Math.atan2(z / DB, x / DA) / (PI * 2) * 120 + 240), j = floor(hypot(x / DA, z / DB) * 12); c.multiplyScalar(.9 + hash(i, j) * .16); }));
  const strut = (n, wd, h, hex, off = 0, from = 0, to = prof.length - 1) => { const T = [], quad4 = (a, b, c, d) => T.push(...a, ...b, ...c, ...b, ...d, ...c); for (let i = 0; i < n; i++) { const a = (i + off) / n * PI * 2, ca = cos(a), sa = sin(a), tl = hypot(DA * sa, DB * ca), tx = -DA * sa / tl, tz = DB * ca / tl, pt = (j, s, u) => { const f = prof[j]; return [DA * ca * f + tx * wd * s / 2, dy(f) + u, DB * sa * f + tz * wd * s / 2]; }; for (let j = from; j < to; j++) { quad4(pt(j, 1, h), pt(j, -1, h), pt(j + 1, 1, h), pt(j + 1, -1, h)); if (h > .15) { quad4(pt(j, -1, h), pt(j, -1, 0), pt(j + 1, -1, h), pt(j + 1, -1, 0)); quad4(pt(j, 1, 0), pt(j, 1, h), pt(j + 1, 1, 0), pt(j + 1, 1, h)); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.computeVertexNormals(); return k.paint(g, hex); };
  P.paint.push(strut(30, .5, .34, 0x7c8583)); if (!far) { P.paint.push(strut(30, .16, .1, 0x8a9391, .5), strut(60, .1, .08, 0x8a9391, .5, 0, 6)); for (let j = 1; j < prof.length - 1; j++) { const f = prof[j], w = j % 2 ? .13 : .22, d = w / 32; P.paint.push(k.skin([oval(f + d, dy(f + d) + .13, nd), oval(f - d, dy(f - d) + .13, nd)], 0x7f8987, { closeU: true, smooth: false })); } }
  { const y = dy(F_), n = far ? 14 : 30; P.roof.push(k.skin([oval(F_ + .012, y - .3, n), oval(F_ + .012, y + .35, n), oval(F_, y + .4, n), oval(F_, y + 1.5, n), oval(F_ + .02, y + 1.55, n), oval(F_ + .02, y + 1.8, n), oval(F_ * .6, y + 2.4, n), oval(.001, y + 2.7, n)], 0x8b9391, { closeU: true, smooth: false })); if (!far) for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2; P.paint.push(box(.14, 1.1, .16, 0x5e6765, cos(a) * DA * (F_ + .003), y + .95, sin(a) * DB * (F_ + .003), 0, -a)); } }

  // ---------- the four porches: two storeys, a great arch below, three windows above. Facing +z, z = 0 on the wall line
  function porch(D, i) {
    const o = { brick: [], plain: [], window: [], paint: [], stone: [], glow: [] }, H1 = 8.3, H2 = 9.7, H3 = 16.1, T = 17.5, HW = 8;
    const face = (w, bays, depth = .7, id = 0) => { // one side of the box: bays = [{x, w1, h1, y1, w2, h2, n}]
      const g = { brick: [], plain: [], window: [], paint: [] }, holes = [], add = (s, ...q) => g[s].push(...q);
      for (const b of bays) { holes.push(archPts(b.w1, b.h1, 'round', far ? 4 : 12).map(([x, y]) => [x + b.x, y + max(.02, b.y1)])); for (let j = 0; j < b.n; j++) holes.push(archPts(b.w2, b.h2, 'round', far ? 3 : 8).map(([x, y]) => [x + b.x + (j - (b.n - 1) / 2) * (b.w2 + b.gap), y + H2 + 1.1])); }
      add('plain', shade(plate([[-w / 2, 0], [w / 2, 0], [w / 2, T - .2], [-w / 2, T - .2]], depth, BUFF, holes).translate(0, 0, -depth / 2), (x, y, z, c) => c.multiplyScalar(y < .6 ? .75 : z < -depth + .05 ? .55 : 1)));
      for (const b of bays) {
        const big = b.w1 > 3; add('window', pane(b.w1, b.h1, 'round', -depth + .02, far ? 4 : 12).translate(b.x, max(.02, b.y1), 0)); for (let j = 0; j < b.n; j++) add('window', pane(b.w2, b.h2, 'round', -depth + .02, far ? 3 : 8).translate(b.x + (j - (b.n - 1) / 2) * (b.w2 + b.gap), H2 + 1.1, 0)); if (far) { add('plain', ring(b.w1, b.h1, .4, .15, BUFF3, 'round', 4).translate(b.x, max(.02, b.y1), 0)); continue; }
        const t = big ? .62 : .28; add('plain', ...move([ring(b.w1, b.h1, t * .55, .12, BUFF3, 'round', 10), ring(b.w1 + t * 1.1, b.h1 + t * .55, t * .45, .2, BUFF2, 'round', 10), box(big ? .7 : .34, big ? 1.15 : .6, .5, BUFF3, 0, b.h1 + t * .45, .16), ...[-1, 1].map(s => box(t + .16, .26, .34, BUFF3, s * (b.w1 / 2 + t / 2), b.h1 - b.w1 / 2, .1))], b.x, max(.02, b.y1)));
        if (big) { const x0 = b.x, sp = b.h1 - b.w1 / 2, z = -depth + .1, n = 4; for (let j = 0; j <= n; j++) add('paint', box(j % n ? .1 : .16, sp, .12, 0x43352a, x0 + (j / n - .5) * (b.w1 - .16), sp / 2, z)); for (const y of [.2, 2.7, sp]) add('paint', box(b.w1, .18, .16, 0x43352a, x0, y, z)); for (let j = 1; j < 6; j++) { const a = j / 6 * PI; add('paint', put(box(.08, b.w1 / 2, .1, 0x43352a, 0, b.w1 / 4, 0), { at: [x0, sp, z], rot: [0, 0, a - PI / 2] })); } add('paint', ring(b.w1 * .5, b.w1 * .25, .08, .1, 0x43352a, 'round', 10).translate(x0, sp, z)); for (let j = 0; j < 4; j++) add('paint', box((b.w1 - .3) / 4 - .16, .8, .08, 0x4a2a1d, x0 + ((j + .5) / 4 - .5) * (b.w1 - .16), .62, z));
          for (const s of [-1, 1]) add('plain', ...move([put(lathe([[.56, 0], [.52, .1], [.42, .09], [.36, .15], [.2, .14], [.14, .24], [0, .28]], BUFF3, 12), { rot: [PI / 2, 0, 0] })], x0 + s * b.w1 * .47, b.h1 - .25, .04)); }
        else { add('paint', box(.08, b.h1, .08, FRAME, b.x, max(0, b.y1) + b.h1 / 2, -depth + .06), box(b.w1, .08, .08, FRAME, b.x, b.y1 + b.h1 * .5, -depth + .06)); add('plain', box(b.w1 + .7, .2, .34, BUFF3, b.x, b.y1 - .1, .1), box(b.w1 + .1, .8, .1, BUFF2, b.x, b.y1 - .7, .03), box(b.w1 - .3, .5, .12, BUFF3, b.x, b.y1 - .7, .05)); }
        for (let j = 0; j < b.n; j++) { const x = b.x + (j - (b.n - 1) / 2) * (b.w2 + b.gap), y = H2 + 1.1; add('plain', ...move([ring(b.w2, b.h2, .2, .14, BUFF3, 'round', 8), box(.3, .5, .34, BUFF3, 0, b.h2 + .15, .12), box(b.w2 + .5, .18, .32, BUFF3, 0, -.09, .1), box(b.w2 * .9, .62, .08, BRICK2, 0, -.55, .02)], x, y)); add('paint', flat(.09, b.h2 - .1, FRAME, x, y + b.h2 / 2, -depth + .08), ...[.05, b.h2 * .36, b.h2 - b.w2 / 2].map(q => flat(b.w2, .08, FRAME, x, y + q, -depth + .09))); if (j) add('plain', ...move([lathe([[.25, 0], [.25, .14], [.17, .22], [.15, b.h2 - b.w2 / 2 - .4], [.26, b.h2 - b.w2 / 2 - .02]], BUFF3, 8, 0, 0, .2), strip(box(.54, .12, .5, BUFF3, 0, b.h2 - b.w2 / 2 + .04, .2))], x - (b.w2 + b.gap) / 2, y)); }
      }
      for (const s in g) g[s] = g[s].flat(2).map(q => s === 'window' ? q : strip(q)); return g;
    };
    const send = (g, t) => { for (const s in g) o[s].push(...put(g[s], t)); };
    const side = [{ x: 0, w1: 4.2, h1: 7, y1: 0, w2: 1.35, h2: 4.1, n: 3, gap: .5 }];
    send(face(8.4, [{ x: 0, w1: 6, h1: 7.3, y1: 0, w2: 1.75, h2: 4.5, n: 3, gap: .6 }], .9), { at: [0, 0, D] });
    for (const s of [-1, 1]) {
      send(face(4.3, [{ x: 0, w1: 1.35, h1: 4, y1: 2.1, w2: 1.35, h2: 4, n: 1, gap: 0 }], .7, 1), { at: [s * 6.35, 0, D + .55] }); send(face(D - 2.1 + 1.6, side, .8, 2), { at: [s * HW, 0, (D - 2.1 - 1.6) / 2], rot: [0, s * PI / 2, 0] });
      for (const [z0, z1] of [[D - 2.1, D + .55]]) { o.plain.push(box(.6, T - .3, z1 - z0, BUFF2, s * 8.2, T / 2, (z0 + z1) / 2)); o.plain.push(box(.3, T - .3, .8, BUFF2, s * 4.35, T / 2, D + .1)); }
      const pil = (y0, y1, w, x, z, ry) => put(pilaster(y0, y1, w, tone(x * 3 + y0, 4), .75).map(strip), { at: [x, 0, z], rot: [0, ry, 0] }); for (const [a, b] of [[.9, H1], [H2 + .1, H3]]) { for (const x of [4.75, 7.95]) o.plain.push(...pil(a, b, .8, s * x, D + .62, 0)); o.plain.push(...pil(a, b, .8, s * 8.56, D - 1.55, s * PI / 2), ...pil(a, b, .8, s * 8.56, D + .0, s * PI / 2)); if (!far) o.plain.push(...pil(a, b, .7, s * (HW + .06), .9, s * PI / 2)); }
      if (!far) o.plain.push(box(1.7, .9, .08, BUFF2, s * 6.35, 7.15, D + .57), box(1.4, .6, .1, BUFF, s * 6.35, 7.15, D + .59));
    }
    // plan of the outside, for mouldings run right round it
    const R = [[-HW, -2], [-HW, D - 2.1], [-8.55, D - 2.1], [-8.55, D + .6], [-4.2, D + .6], [-4.2, D], [4.2, D], [4.2, D + .6], [8.55, D + .6], [8.55, D - 2.1], [HW, D - 2.1], [HW, -2]];
    const mould = (pf, hex) => { const T2 = [], n = R.length, E = R.slice(1).map((q, j) => { const p = R[j], l = hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; }), M = R.map((_, j) => { const a = E[max(0, j - 1)], b = E[min(n - 2, j)], c = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / c, (a[1] + b[1]) / c]; }), v = (j, [u, y]) => [R[j][0] + M[j][0] * u, y, R[j][1] + M[j][1] * u]; for (let q = 0; q < pf.length - 1; q++) for (let j = 0; j < n - 1; j++) { const a = v(j, pf[q]), b = v(j + 1, pf[q]), c = v(j, pf[q + 1]), d = v(j + 1, pf[q + 1]); T2.push(...a, ...b, ...c, ...b, ...d, ...c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T2, 3)); g.computeVertexNormals(); return k.paint(g, hex); };
    o.plain.push(mould([[0, H1 - .1], [.3, H1], [.3, H1 + .3], [.2, H1 + .35], [.2, H1 + .85], [.34, H1 + .95], [.75, H1 + 1.05], [.8, H1 + 1.25], [.2, H2], [.2, H2 + .1], [0, H2 + .1]], BUFF3), mould([[0, H3 - .1], [.3, H3], [.3, H3 + .25], [.2, H3 + .3], [.2, H3 + .8], [.36, H3 + .9], [.85, H3 + 1.05], [.95, H3 + 1.3], [.4, T], [-.6, T]], BUFF3), mould([[.12, T], [.12, T + .2], [-.2, T + .2]], BUFF2), mould([[-.24, T + 1], [.18, T + 1], [.18, T + 1.16], [-.26, T + 1.16]], BUFF3)); if (far) o.plain.push(mould([[0, T + .2], [0, T + 1]], DEEP));
    const inner = R.map(([x, z]) => [x * .985, z - .1]); o.roof = [prism(inner.slice().reverse(), T - .1, T + .02, LEAD)];
    if (!far) { for (let j = 0; j < R.length - 1; j++) { const [a, b] = [R[j], R[j + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), n = floor(l / .56); if (l < 1) continue; for (let q = 0; q < n; q++) { const t = (q + .5) / n; o.plain.push(lathe([[.05, 0], [.1, .28], [.045, .8]], q % 2 ? BUFF : BUFF2, 4, a[0] + (b[0] - a[0]) * t, T + .2, a[1] + (b[1] - a[1]) * t)); } for (let q = 0; q < l / .75 - 1; q++) { const t = (q + .9) * .75 / l; o.plain.push(box(.24, .2, .24, BUFF2, a[0] + (b[0] - a[0]) * t + (abs(b[0] - a[0]) < .1 ? Math.sign(a[0]) * .45 : 0), H3 + .95, a[1] + (b[1] - a[1]) * t + (abs(b[1] - a[1]) < .1 ? .45 : 0))); } }
      for (const s of [-1, 1]) for (const x of [4.6, 8.3]) o.plain.push(box(.6, 1.45, .6, BUFF2, s * x, T + .72, D + .42), box(.74, .14, .74, BUFF3, s * x, T + 1.5, D + .42), lathe([[.1, 0], [.16, .08], [.08, .2], [.3, .5], [.32, .66], [.12, .8], [.06, 1.0], [0, 1.1]], BUFF, 8, s * x, T + 1.57, D + .42));
      // the arms over the great arch: shield, garter, crown and supporters, all in terracotta
      const arms = [plate([[-1.9, 0], [1.9, 0], [1.9, .5], [1.45, .62], [1.35, 1.6], ...Array.from({ length: 9 }, (_, j) => { const a = j / 8 * PI; return [cos(a) * 1.25, 1.75 + sin(a) * 1.0]; }), [-1.35, 1.6], [-1.45, .62], [-1.9, .5]], .5, BUFF2), plate([[-.5, 1.5], [0, .5].map((v, q) => q ? .55 : v), [.5, 1.5], [.5, 1.9], [-.5, 1.9]], .2, BUFF3).translate(0, .05, .35), k.paint(new THREE.TorusGeometry(.72, .09, 5, 18), BUFF3, 0, 1.42, .3), lathe([[.36, 0], [.4, .12], [.34, .3], [.2, .46], [0, .5]], BUFF3, 10, 0, 2.2, .3)]; for (const s of [-1, 1]) arms.push(k.body([{ at: [s * 1.45, .35, .3], r: .16 }, { at: [s * 1.3, .8, .32], r: .24 }, { at: [s * 1.12, 1.3, .32], r: .25 }, { at: [s * 1.08, 1.65, .34], r: .16 }, { at: [s * 1.02, 1.9, .38], r: .2 }, { at: [s * .84, 1.92, .46], r: .1 }], BUFF3, 7), rod([s * 1.05, 1.4, .4], [s * .72, 1.62, .42], .09, BUFF3, .06, 5)); o.plain.push(...put(arms, { at: [0, T + .1, D - .1], scale: 1.12 })); }
    // steps, and lamps on either side
    for (let j = 0; j < 3; j++) o.stone.push(box(7.6 - j * .5, .16, 2.4 - j * .4, j % 2 ? 0xa39c8e : 0xaea797, 0, .08 + j * .16, D + 1.2 - j * .2)); o.stone.push(box(4.7, .85, 3.0, 0x8c8374, -6.35, .42, D - .75), box(4.7, .85, 3.0, 0x8c8374, 6.35, .42, D - .75));
    for (const s of [-1, 1]) { o.paint.push(...(far ? [] : [box(.1, .1, .7, IRON, s * 3.72, 4.5, D + .85), rod([s * 3.72, 3.8, D + .55], [s * 3.72, 4.45, D + 1.1], .04, IRON, .04, 5), cyl(.05, .26, .22, IRON, 6, s * 3.72, 5.5, D + 1.15), cyl(.2, .13, .06, IRON, 6, s * 3.72, 4.6, D + 1.15)])); o.glow.push(cyl(.24, .16, .75, 0xffe2b0, 6, s * 3.72, 5.02, D + 1.15)); }
    return o;
  }
  for (const [x, z, r, D] of [[0, -BZ, PI, 8], [0, BZ, 0, 8], [AX, 0, PI / 2, 8.3], [-AX, 0, -PI / 2, 8.3]]) { const g = porch(D); for (const s in g) P[s].push(...put(g[s].flat(2), { at: [x, 0, z], rot: [0, r, 0] })); }

  // ---------- dirt, then onto the map
  const wash = g => { const A = g.attributes.position.array, M = g.attributes.normal.array, K = g.attributes.color.array; for (let i = 0; i < A.length; i += 3) { const y = A[i + 1], f = (M[i + 1] < -.5 ? .78 : 1) * (y < 1 ? .84 + y * .16 : 1) * (1 - .1 * max(0, sin(A[i] * .7) * sin(A[i + 2] * .9))); K[i] *= f; K[i + 1] *= f * .99; K[i + 2] *= f * .97; } return g; };
  P.plain.forEach(wash); P.brick.forEach(wash);
  const place = L => { for (const g of [L].flat(3)) put(g, { rot: [0, YAW, 0], at: [CX, 0, CZ] }); }; for (const s in P) place(P[s]); for (const e of extra) place(e.geo);
  const all = L => k.merge(L.flat(3).map(g => g.index ? g.toNonIndexed() : g)), M = k.materials(), up = 'f = (.62 - .42 * kN.y) * (.3 + .7 * smoothstep(17., 1., abs(kP.y - 5.))) * (1. + .7 * smoothstep(17.4, 18., kP.y) * smoothstep(25., 19., kP.y));';
  extra.push({ geo: all(P.plain), mat: flood(M.plain, 'rah-plain', up + ' f *= .46;') }, { geo: all(P.brick), mat: flood(M.brick, 'rah-brick', up + ' f *= .8;') }, { geo: all(P.skin), mat: dome(M.glass) });
  return { parts: { window: P.window, paint: P.paint, roof: P.roof, glow: P.glow, stone: P.stone, clear: P.clear }, extra };
}
/** Weathered patent glazing: pale, a little rough, with a faint light from the hall inside at night. */
function dome(src) { if (lit.dome) return lit.dome; const m = flood(src, 'dome', 'f = .16;'); m.roughness = .24; m.metalness = .2; return m; }
