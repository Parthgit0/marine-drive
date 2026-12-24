// The Tudor building on Great Marlborough Street: oak and render, three great gables, twisted chimneys, the gilt ship and the clock bridge over Kingly Street.
// Walls are drawn in "wall frames": x runs to the viewer's right along the wall, y up, z out towards the viewer.
export const meta = {
  id: 'liberty_store', name: 'Liberty',
  about: 'Built in 1924 with timbers from two old warships, HMS Impregnable and HMS Hindustan. A gilded Mayflower sails above the gable.',
  kind: 'landmark', at: [51.5139, -0.1402], replaces: [1003],
  // the flower stall either side of the main door
  solid: [[[9.5, -9.7], [7.4, -8.7], [6.8, -10.2], [8.9, -11.1]], [[2.3, -6.4], [0.2, -5.5], [-0.5, -7.0], [1.6, -7.9]]],
  demo: {},
};
const E = [40.4, -23], W = [-29.3, 8.1], L = Math.hypot(69.7, 31.1);
const Y1 = 4.4, Y2 = 7.8, Y3 = 11, Y4 = 14.2, RIDGE = 19.9;
const OAK = [0x3b3632, 0x443d37, 0x35322f, 0x4a4139, 0x3e3b39], STONE = 0xc3bcab, BRICK = 0x7a4536, WHITE = 0xcfcabc, GOLD = 0xd7a233;

export function build(k, detail) {
  const far = !!detail, { THREE, box, cyl, ball, lathe, rod, plate, prism, skin, hash } = k, near = !far;
  const S = {}, G = {}, UV = {}, C = new Map(), v = new THREE.Vector3(); let mx = new THREE.Matrix4(), seed = 1;
  const rnd = () => hash(seed++, 17), pick = a => a[Math.floor(rnd() * a.length)], lin = h => { let c = C.get(h); if (!c) C.set(h, c = new THREE.Color(h)); return c; };
  // --- raw quads, given anticlockwise as seen from outside. f: brightness, or one per corner
  function quad(slot, a, b, c, d, hex, f = 1, uv) {
    const o = S[slot] ||= { p: [], c: [], u: [] }, q = lin(hex), P = [a, b, c, d].map(p => v.set(p[0], p[1], p[2]).applyMatrix4(mx).toArray()), T = uv || [0, 0, 1, 1];
    const t = [[T[0], T[1]], [T[2], T[1]], [T[2], T[3]], [T[0], T[3]]];
    for (const i of d === c ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) { const m = Array.isArray(f) ? f[i] : f; o.p.push(...P[i]); o.c.push(q.r * m, q.g * m, q.b * m); o.u.push(...t[i]); }
  }
  const add = (slot, g) => { for (const q of [g].flat(3)) { const n = q.index ? q.toNonIndexed() : q; n.applyMatrix4(mx); (G[slot] ||= []).push(n); } };
  const within = (m, f) => { const old = mx; mx = old.clone().multiply(m); f(); mx = old; };
  const at = (x, y, z, ry, f) => within(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z), f);
  /** Work on the wall standing on the line a -> b (a on the viewer's left). */
  const wall = (a, b, f) => { const dx = b[0] - a[0], dz = b[1] - a[1]; at(a[0], 0, a[1], Math.atan2(-dz, dx), () => f(Math.hypot(dx, dz))); };
  // --- one timber lying in the wall plane from a to b, w wide, standing d proud of z
  function bar(ax, ay, bx, by, w, z = 0, d = .09, hex, ends = true, slot = 'matte') {
    hex ??= pick(OAK); const l = Math.hypot(bx - ax, by - ay) || 1, j = near ? 1 + (rnd() - .5) * .16 : 1, nx = -(by - ay) / l * w / 2, ny = (bx - ax) / l * w / 2, y = z + d + (near ? (rnd() - .5) * .016 : 0);
    const p = [[ax - nx, ay - ny], [bx - nx * j, by - ny * j], [bx + nx * j, by + ny * j], [ax + nx, ay + ny]], q = (i, h) => [p[i][0], p[i][1], h];
    quad(slot, q(0, y), q(1, y), q(2, y), q(3, y), hex); if (far && d < .3) return;
    quad(slot, q(0, z), q(1, z), q(1, y), q(0, y), hex, .8); if (ay !== by || ay < 5 || d > .2) quad(slot, q(3, y), q(2, y), q(2, z), q(3, z), hex, 1.1); // tops of high rails are never seen from the street
    if (ends) { quad(slot, q(1, y), q(1, z), q(2, z), q(2, y), hex); quad(slot, q(0, z), q(0, y), q(3, y), q(3, z), hex); }
  }
  const bx = (slot, x0, x1, y0, y1, z0, z1, hex) => add(slot, box(x1 - x0, y1 - y0, z1 - z0, hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const render = (x0, x1, y0, y1, z) => { const t = .8 + rnd() * .2; quad('plain', [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], 0xe9e4d8, [t * .93, t * .93, t * .78, t * .78]); };
  // --- leaded window: frame, mullions, transoms, each light its own slightly crooked glass
  function win(x, y, w, h, z, nx, ny, frame, slot = 'matte') {
    const g = z - .1, gx = w / nx, gy = h / ny;
    if (far) quad('window', [x, y, g], [x + w, y, g], [x + w, y + h, g], [x, y + h, g], 0x333d42);
    else for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const a = x + i * gx, b = a + gx, c = y + j * gy, d = c + gy, t = () => g + (rnd() - .5) * .024, q = [[a, c, t()], [b, c, t()], [b, d, t()], [a, d, t()]], n = Math.floor(rnd() * 3.08);
      quad('window', ...q, pick([0x4a5a62, 0x5f7078, 0x52636f, 0x66716f])); q.forEach(p => { p[2] += .012; }); quad('cames', ...q, 0xffffff, 1, [n % 2 / 2 + .002, n > 1 ? .002 : .502, n % 2 / 2 + .498, n > 1 ? .498 : .998]);
    }
    for (let i = 1; i < nx; i++) if (near || i % 2 === 0) bar(x + i * gx, y, x + i * gx, y + h, .07, g, .15, frame, false, slot);
    for (let j = 1; j < ny; j++) bar(x, y + j * gy, x + w, y + j * gy, .085, g, .165, frame, false, slot);
    for (const q of [x, x + w]) bar(q, y - .06, q, y + h + .06, .14, g, .23, frame, false, slot); bar(x - .1, y + h, x + w + .1, y + h, .15, g, .25, frame, false, slot); bar(x - .16, y - .04, x + w + .16, y - .04, .17, g, .33, frame, true, slot);
  }
  // --- one floor of close studding. wins: [centre, width, lights across, rows, sill height, head height]
  function floor(x0, x1, y0, y1, z, wins = [], pitch = .7, mid = .98) {
    const ym = y0 + mid; let c = x0;
    const studs = (a, b, lo, hi, m) => { const n = Math.max(1, Math.round((b - a) / pitch)), s = (b - a) / n; for (let i = 0; i < n; i++) { const p = a + i * s, q = p + s; if (m) { render(p, q, lo, m, z); render(p, q, m, hi, z); } else render(p, q, lo, hi, z); if (i) bar(p, lo, p, hi, .165, z, .075, undefined, false); } if (m) bar(a, m, b, m, .16, z, .085, undefined, false); };
    for (const [cx, w, nx, ny, s = mid, hh = y1 - y0 - .3] of wins) {
      const a = cx - w / 2, b = cx + w / 2; if (a - c > .2) studs(c, a, y0, y1, ym);
      for (const q of [a - .1, b + .1]) bar(q, y0, q, y1, .2, z, .1, undefined, false);
      if (s > .4) studs(a, b, y0, y0 + s, 0); else render(a, b, y0, y0 + s, z); if (y1 - y0 - hh > .4) render(a, b, y0 + hh, y1, z); win(a, y0 + s, w, hh - s, z, nx, ny); c = b;
    }
    if (x1 - c > .2) studs(c, x1, y0, y1, ym);
    bar(x0, y0 + .15, x1, y0 + .13, .26, z, .12); bar(x0, y1 - .16, x1, y1 - .115, .25, z, .115); for (const q of [x0 + .15, x1 - .15]) bar(q, y0, q, y1, .29, z, .14, undefined, false);
  }
  /** A floor stepping out over the one below: soffit, joist ends and a moulded beam. */
  function jetty(x0, x1, y, zb, zf) {
    quad('matte', [x0, y, zb], [x1, y, zb], [x1, y, zf], [x0, y, zf], 0x1f1c1a); if (far) return;
    const n = Math.round((x1 - x0) / .62); for (let i = 0; i <= n; i++) { const x = x0 + .1 + i / n * (x1 - x0 - .2); at(x, y, zf - .02, 0, () => bar(-.08, -.09, .08, -.09, .18, zb - zf, zf - zb + .06)); }
  }
  // --- clay tiles in real courses: eave left, eave right, ridge right, ridge left as seen from outside
  function tiles(a, b, c, d, hex = 0x6a4a3b, len = .4) {
    const V3 = p => new THREE.Vector3(...p), A = V3(a), B = V3(b), CC = V3(c), D = V3(d), sl = D.clone().sub(A).length(), wd = Math.max(A.distanceTo(B), CC.distanceTo(D)), n = Math.max(2, Math.round(sl / (far ? 2.4 : len))), m = Math.max(1, Math.round(wd / (far ? 14 : 2.3))), nn = B.clone().sub(A).cross(D.clone().sub(A)).normalize();
    const P = (u, t, h) => { const q = A.clone().lerp(B, u).lerp(D.clone().lerp(CC, u), t).addScaledVector(nn, h); return q.toArray(); };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const o = i % 2 && near ? .5 / m : 0, u0 = Math.max(0, j / m - o), u1 = j === m - 1 ? 1 : (j + 1) / m - o, t0 = i / n, t1 = (i + 1) / n, f = .72 + rnd() * .42, h = near ? .055 + rnd() * .012 : .04; quad('plain', P(u0, t0, h), P(u1, t0, h), P(u1, t1, .004), P(u0, t1, .004), hex, f); if (near) quad('plain', P(u0, t0, -.01), P(u1, t0, -.01), P(u1, t0, h), P(u0, t0, h), hex, f * .55); }
  }
  /** Gable: decorated frame, bargeboards, overhanging tiled roof running back to zb. zw is the wall below. */
  function gable(xc, w, y, rise, z, zw, zb, o = {}) {
    const r = w / 2, top = x => rise * Math.max(0, 1 - Math.abs(x - xc) / r), ov = o.ov ?? .75, n = Math.round(w / .62 / 2) * 2, s = w / n, hw = o.win ?? w * .27, band = rise * .27;
    if (z > zw) { jetty(xc - r, xc + r, y, zw, z); if (near) for (const sx of [-1, 1]) for (const q of w > 8 ? [r - .2, r * .42] : [r - .2]) { const x = xc + sx * q; at(x, 0, zw, -Math.PI / 2, () => { bar(0, y - 1.05, z - zw, y - .12, .2, -.1, .2); }); } }
    for (let i = 0; i < n; i++) { const a = xc - r + i * s, b = a + s, t = .82 + rnd() * .16; quad('plain', [a, y, z], [b, y, z], [b, y + top(b), z], [a, y + top(a), z], 0xe9e4d8, [t, t, t * .8, t * .8]); }
    const y1 = y + band, y2 = y + rise * .62, W0 = q => r * (1 - (q - y) / rise);
    bar(xc - r, y + .17, xc + r, y + .17, .36, z, .16); bar(xc - W0(y1), y1, xc + W0(y1), y1, .24, z, .12); bar(xc - W0(y2), y2, xc + W0(y2), y2, .24, z, .12);
    const m = Math.round(w / 1.15), q = w * .94 / m; for (let i = 0; i < m; i++) { const a = xc - w * .47 + i * q, c = a + q / 2; if (top(a + q * .2) > band * .9 && top(a + q * .8) > band * .9 || near) { const h = Math.min(band, top(c)); if (h > .7) { bar(a + .06, y + .3, c, y + h, .15, z, .07); bar(a + q - .06, y + .3, c, y + h, .15, z, .07); if (near) bar(c, y + .3, c, y + h * .6, .12, z, .06); } } }
    if (y2 - y1 > 1.3) { const wy = y1 + .22, wh = y2 - y1 - .42; win(xc - hw / 2, wy, hw, wh, z + .14, Math.round(hw / .5), 1); }
    for (let i = 1; i < n; i++) { const x = xc - r + i * s, t = y + top(x) - .15; if (t > y1 && Math.abs(x - xc) > hw / 2 + .14) bar(x, y1, x, Math.min(t, y2), .17, z, .075, undefined, false); if (t > y2 + .2) { bar(x, y2, x, t, .16, z, .07, undefined, false); } }
    // bargeboards with cusps, soffit, and the roof itself
    const f = z + ov, e = .62, ex = e * r / rise; for (const sx of [-1, 1]) {
      const p0 = [xc + sx * (r + ex), y - e], p1 = [xc, y + rise], pt = t => [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t], ln = Math.hypot(r + ex, rise + e), nx = -sx * (rise + e) / ln, ny = -(r + ex) / ln;
      const brd = (off, wd, d) => { const a = [p0[0] + nx * off, p0[1] + ny * off], b = [p1[0], p1[1] - off * ln / (r + ex)]; sx < 0 ? bar(...a, ...b, wd, f - .1, d) : bar(...b, ...a, wd, f - .1, d); }; brd(.2, .44, .12); brd(.03, .13, .2);
      if (near) { const c = Math.round(ln / .72); for (let i = 1; i < c; i++) { const [a, b] = pt(i / c), h = .5; add('matte', cyl(.19, .19, .09, OAK[i % 3], 5, a + nx * h, b + ny * h, f - .04, Math.PI / 2)); } }
      const E0 = [p0[0], p0[1], f + .02], R0 = [xc, p1[1], f + .02], E1 = [p0[0], p0[1], zb], R1 = [xc, p1[1], zb]; if (sx < 0) tiles(E1, E0, R0, R1); else tiles(E0, E1, R1, R0);
      const d = .06, q0 = zb, a = [p0[0], p0[1] - d, f], b = [xc, p1[1] - d, f], c = [xc, p1[1] - d, q0], g = [p0[0], p0[1] - d, q0]; sx < 0 ? quad('matte', a, g, c, b, 0x25211f) : quad('matte', g, a, b, c, 0x25211f);
    }
    if (near) add('matte', [lathe([[0, -.9], [.09, -.75], [.05, -.6], [.12, -.45], [.12, .25], [.06, .4], [.13, .55], [.05, .75], [0, 1.15]], OAK[0], 8, xc, y + rise, f + .02)]);
    bx('plain', xc - .13, xc + .13, y + rise - .06, y + rise + .1, zb, f + .02, 0x5f4034);
  }
  /** Canted oriel: a coved foot, carved panels, leaded lights on three sides. */
  function oriel(xc, w, y0, y1, z, nx) {
    const D = .85, K = .6, ring = (g, y) => [[xc - w / 2 + g, y, z], [xc - w / 2 + K + g * .6, y, z + D - g], [xc + w / 2 - K - g * .6, y, z + D - g], [xc + w / 2 - g, y, z]], stack = [ring(.8, y0 - .75), ring(.5, y0 - .55), ring(.4, y0 - .3), ring(.08, y0 - .1), ring(-.06, y0 - .06), ring(-.06, y0 + .12)];
    for (let i = 0; i < stack.length - 1; i++) for (let j = 0; j < 3; j++) quad('matte', stack[i][j], stack[i][j + 1], stack[i + 1][j + 1], stack[i + 1][j], OAK[(i + j) % 5], i < 3 ? .8 : 1.1);
    const s = stack[0]; quad('matte', s[0], s[3], s[2], s[1], 0x1a1817); const R = ring(0, 0);
    for (let j = 0; j < 3; j++) wall([R[j][0], R[j][2]], [R[j + 1][0], R[j + 1][2]], l => { const n = j === 1 ? nx : 2, y = y0 + .72, h = y1 - y; for (let i = 0; i < n; i++) render(i * l / n, (i + 1) * l / n, y0 + .1, y, 0); for (let i = 0; i <= n; i++) bar(i * l / n, y0 + .1, i * l / n, y, .13, 0, .07, undefined, false); win(.12, y + .06, l - .24, h - .3, .06, n, 2); bar(-.05, y1 - .12, l + .05, y1 - .12, .26, 0, .16); });
  }
  // --- shop windows
  let shop = 0; const DRESS = [0x8c2f39, 0x24506b, 0x3d6b4f, 0xb98a35, 0x6a3d6e, 0xc9b79a, 0x1f3a4a];
  function display(x0, x1) { // one bay between posts, opening y .55 to 3.0, leaded lights over
    shop++; const w = x1 - x0, y0 = .58, y1 = 2.95, d = -1.35, n = shop % 4; bx('matte', x0, x1, 0, y0, -.3, .02, 0x1d1b1b); for (let i = 0, m = Math.round(w / .9); near && i < m; i++) { const a = x0 + (i + .5) * w / m; bx('matte', a - w / m * .4, a + w / m * .4, .12, .46, .02, .05, 0x2a2725); }
    if (far) quad('back', [x0, y0, -.2], [x1, y0, -.2], [x1, y1, -.2], [x0, y1, -.2], 0xffffff, 1, [n % 2 / 2, n > 1 ? .5 : 0, n % 2 / 2 + .4, n > 1 ? .8 : .3]); else {
      quad('back', [x0, y0, d], [x1, y0, d], [x1, y1 + .1, d], [x0, y1 + .1, d], 0xffffff, 1, [n % 2 / 2, n > 1 ? .5 : 0, n % 2 / 2 + Math.min(.5, w / 8), (n > 1 ? .5 : 0) + .33]);
      quad('matte', [x0, y0, 0], [x1, y0, 0], [x1, y0, d], [x0, y0, d], 0x8a6f52); quad('matte', [x0, y1 + .1, d], [x1, y1 + .1, d], [x1, y1 + .1, 0], [x0, y1 + .1, 0], 0x3a322c); quad('matte', [x0, y0, 0], [x0, y0, d], [x0, y1 + .1, d], [x0, y1 + .1, 0], 0x5b4a3c); quad('matte', [x1, y0, d], [x1, y0, 0], [x1, y1 + .1, 0], [x1, y1 + .1, d], 0x5b4a3c);
      quad('clear', [x0, y0, -.05], [x1, y0, -.05], [x1, y1, -.05], [x0, y1, -.05], 0x9fb0b4); for (let i = 0; i < 2; i++) add('glow', cyl(.06, .08, .08, 0xffdca8, 5, x0 + w * (i + .5) / 2, y1 + .06, -.45));
      const kind = [0, 2, 1, 0, 1, 2, 1, 0][shop % 8], c = i => DRESS[Math.floor(hash(seed + i, 5) * 7)]; at((x0 + x1) / 2, y0, -.7, 0, () => {
        const lady = (x, a, b) => { add('matte', [lathe([[.3, 0.02], [.24, .35], [.15, .75], [.12, .92], [.17, 1.12], [.19, 1.26], [.07, 1.38], [.045, 1.46]], a, 9, x, .12), ball(.095, 0xd9c7ae, x, 1.68, 0), rod([x - .18, 1.35, 0], [x - .26, .92, .12], .035, b, .03, 5), rod([x + .18, 1.35, 0], [x + .3, 1.02, .02], .035, b, .03, 5), cyl(.26, .28, .12, 0x2b2522, 10, x, .06)]); add('gold', cyl(.12, .14, .05, GOLD, 8, x, 1.5)); };
        const bolts = (x, m) => { for (let i = 0; i < m; i++) add('matte', cyl(.085, .085, .95, DRESS[(i * 3 + m + seed) % 7], 7, x + (i % 3 - 1) * .19 + (i > 2 ? .1 : 0), .09 + Math.floor(i / 3) * .17, 0, Math.PI / 2 - .12)); };
        const frame = x => { for (const [a, b, p, q] of [[-.45, 0, .1, 1.3], [.45, 0, .1, 1.3], [0, -.6, 1, .1], [0, .6, 1, .1]]) add('gold', box(p, q, .08, GOLD, x + a, 1.05 + b, -.35)); const m = (shop + 1) % 4; quad('back', [x - .4, .5, -.36], [x + .4, .5, -.36], [x + .4, 1.6, -.36], [x - .4, 1.6, -.36], 0xffffff, 1, [m % 2 / 2 + .05, m > 1 ? .55 : .05, m % 2 / 2 + .2, m > 1 ? .75 : .25]); };
        if (kind === 0) { lady(-w * .22, c(1), c(2)); lady(w * .24, c(3), c(3)); bolts(0, 5); } else if (kind === 1) { frame(-w * .25); lady(w * .2, c(4), c(4)); bolts(-w * .25, 6); } else { frame(0); add('matte', [cyl(.2, .24, .8, 0xd8cfbd, 10, -w * .32, .4), cyl(.2, .24, .55, 0xd8cfbd, 10, w * .32, .28)]); add('paint', [lathe([[.05, 0], [.16, .1], [.19, .25], [.08, .42], [.12, .5]], 0x2f6a7a, 10, -w * .32, .8), lathe([[.07, 0], [.2, .16], [.16, .32], [.06, .38]], 0xa33c2e, 10, w * .32, .55)]); bolts(0, 3); }
      });
    }
    win(x0 + .06, y1 + .12, w - .12, .58, 0, Math.max(3, Math.round(w / .62)), 1);
  }
  function shops(x0, x1, n) {
    const s = (x1 - x0) / n; for (let i = 0; i < n; i++) display(x0 + i * s + .16, x0 + (i + 1) * s - .16);
    for (let i = 0; i <= n; i++) { const x = x0 + i * s; bx('matte', x - .17, x + .17, 0, 3.75, -.3, .16, OAK[i % 4]); if (near) { bx('matte', x - .23, x + .23, 0, .5, -.2, .22, 0x211f1f); bx('matte', x - .24, x + .24, 3.5, 3.72, -.2, .27, OAK[2]); add('matte', cyl(.045, .045, 2.6, 0x3a332e, 6, x, 2.1, .17)); } }
  }
  function fascia(x0, x1, z = 0) { bx('matte', x0, x1, 3.7, 4.28, -.3, z + .16, 0x24211f); bar(x0, 3.76, x1, 3.76, .11, z + .1, .16); bar(x0, 4.32, x1, 4.32, .17, z, .34); if (near) for (let i = 0, n = Math.round((x1 - x0) / .62); i < n; i++) { const x = x0 + (i + .5) * (x1 - x0) / n; add('matte', cyl(.0, .1, .035, 0x4a3f35, 4, x, 4.04, z + .175, Math.PI / 2)); } }
  function balcony(x0, x1, z, posts, py) {
    const n = Math.round((x1 - x0) / .36); bar(x0, 4.62, x1, 4.62, .16, z - .22, .26); bar(x0, 5.46, x1, 5.46, .15, z - .24, .3); if (far) quad('matte', [x0, 4.7, z - .1], [x1, 4.7, z - .1], [x1, 5.4, z - .1], [x0, 5.4, z - .1], 0x35302c, .8);
    else for (let i = 0; i < n; i++) add('matte', lathe([[.05, 0], [.1, .22], [.045, .46], [.07, .72]], OAK[i % 5], 6, x0 + (i + .5) * (x1 - x0) / n, 4.68, z - .1));
    for (let i = 0; i <= posts; i++) { const x = x0 + .13 + i / posts * (x1 - x0 - .26); bx('matte', x - .13, x + .13, 4.4, py, z - .24, z + .04, OAK[i % 5]); if (near && py > 6) for (const s of [-1, 1]) if (i + s >= 0 && i + s <= posts) bar(...(s < 0 ? [x - .75, py - .05, x - .1, py - .75] : [x + .1, py - .75, x + .75, py - .05]), .14, z - .18, .13); }
  }
  function basket(x, y, z) { if (far) return; add('matte', [rod([x, y + .75, z - .55], [x, y + .75, z + .05], .018, 0x161616, .018, 5), rod([x, y + .75, z], [x, y + .2, z], .01, 0x161616, .01, 4), cyl(.24, .1, .26, 0x3a2f24, 8, x, y, z)]); blooms(x, y + .12, z, .34, 20, [0xd9476a, 0xe8e2d6, 0x9b3fa0, 0x3f6b34, 0x4c7a3a, 0x385f2e, 0xe0748c]); }
  // open five-petalled flowers and folded leaves, each facing out from the heart of the bunch
  function blooms(x, y, z, r, n, cols) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, q = Math.sqrt((i + .5) / n), h = Math.sqrt(1 - q * q * .8), hex = cols[Math.floor(rnd() * cols.length)], c = lin(hex), green = c.g > c.r * 1.25 && c.g > c.b, R = r * (green ? .5 : .26 + rnd() * .1), P = [], K = [];
      const N = new THREE.Vector3(Math.cos(a) * q * 1.1 + rnd() * .3 - .15, h * .8, Math.sin(a) * q * 1.1 + rnd() * .3 - .15).normalize(), U = new THREE.Vector3(N.z, 0, -N.x + .001).normalize(), V = N.clone().cross(U), o = new THREE.Vector3(x + Math.cos(a) * q * r, y + h * r * .75 - q * r * .35, z + Math.sin(a) * q * r), spin = rnd() * 6;
      const at = (t, d, f) => o.clone().addScaledVector(U, Math.cos(t) * d * R).addScaledVector(V, Math.sin(t) * d * R).addScaledVector(N, f * R), put3 = (pts, ms) => pts.forEach((p, m) => { P.push(p.x, p.y, p.z); K.push(c.r * ms[m], c.g * ms[m], c.b * ms[m]); });
      for (let e = 0; e < (green ? 2 : 5); e++) { const t = spin + e / (green ? 2 : 5) * 6.283, w = green ? .32 : .57, l = at(t - w, green ? .55 : .8, .3), m = at(t, green ? 1.25 : 1.02, green ? -.1 : .5), b = at(t + w, green ? .55 : .8, .3), g0 = at(0, 0, 0); put3([g0, l, m], [.42, 1.02, 1.12]); put3([g0, m, b], [.42, 1, .88]); }
      const g = new THREE.BufferGeometry(), nn = []; for (let e = 0; e < P.length / 3; e++) nn.push(N.x, N.y, N.z); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); add('leaf', g);
    }
  }

  const cheeks = (a, b, zb, z, y0, y1, left = true, right = true) => { if (left) at(a, 0, zb, -Math.PI / 2, () => floor(0, z - zb, y0, y1, 0, [], .55)); if (right) at(b, 0, z, Math.PI / 2, () => floor(0, z - zb, y0, y1, 0, [], .55)); };
  // ================= Great Marlborough Street front (viewer's left is the east end)
  const A = [0, 11.5], B = [31.5, 46], Cc = [59, 70.4], T0 = 70.4;
  function bay([a, b], rise, big) {
    const c = (a + b) / 2, w = b - a, zb = -1.9, left = a > 0, s = w / 2 - 2.1;
    if (big) floor(a, b, Y1, Y2, 0, [[c - w * .3, 3.5, 5, 2, .85], [c + w * .3, 3.5, 5, 2, .85]]); else floor(a, b, Y1, Y2, 0, [[c, 4.2, 6, 2, .85]]);
    jetty(a, b, Y2, 0, .16); floor(a, b, Y2, Y3, .16, [[c - s, big ? 1.5 : 1.15, 2, 2], [c, big ? 2.6 : 2.2, 4, 2], [c + s, big ? 1.5 : 1.15, 2, 2]]);
    jetty(a, b, Y3, .16, .32); floor(a, b, Y3, Y4, .32, big ? [[c - w * .37, 1.1, 2, 2], [c + w * .37, 1.1, 2, 2]] : []); oriel(c, big ? 4.7 : 3.6, Y3 + .55, Y4, .32, big ? 6 : 4);
    [[0, Y1, Y2], [.16, Y2, Y3], [.32, Y3, Y4]].forEach(([z, p, q]) => cheeks(a, b, left ? zb : -.02, z + (left ? 0 : .02), p, q, true, b < T0 - 1)); if (b > T0 - 1) cheeks(a, b, -.3, .32, Y2, Y4, false, true);
    gable(c, w, Y4, rise, 1.3, .32, -7.5); for (const x of big ? [a + .2, c - 2.9, c + 2.9, b - .2] : [a + .3, b - .3]) basket(x, 3.25, .72);
  }
  wall(E, W, () => {
    bay(A, 6.3); bay(B, 7.7, true); bay(Cc, 6.3);
    // left recess: tiled loggia over the shops
    let [a, b] = [A[1], B[0]], m = (a + b) / 2; quad('matte', [a, Y1 + .1, .1], [b, Y1 + .1, .1], [b, Y1 + .1, -1.9], [a, Y1 + .1, -1.9], 0x4a4038); balcony(a, b, 0, 5, 7.0); bar(a, 7.02, b, 7.02, .24, -.22, .26); tiles([a, 6.98, .42], [b, 6.98, .42], [b, 8.5, -1.9], [a, 8.5, -1.9]); quad('matte', [a, 6.96, -1.9], [b, 6.96, -1.9], [b, 6.96, .4], [a, 6.96, .4], 0x2a2522);
    const g3 = [-1, 0, 1].map(i => m + i * 6.4); floor(a, b, Y1, 7.2, -1.9, g3.map(x => [x, 3.6, 6, 2, .7, 2.5])); floor(a, b, Y2 + .5, Y3, -1.9, [-1.5, -.5, .5, 1.5].map(i => [m + i * 4.7, 2.1, 4, 1, .7]), .62, .6); jetty(a, b, Y3, -1.9, -1.25); floor(a, b, Y3, Y4, -1.25, g3.map((x, i) => [x, i === 1 ? 3.6 : 2.5, i === 1 ? 6 : 4, 2]));
    // right recess: open balcony, each floor stepping out
    [a, b] = [B[1], Cc[0]]; m = (a + b) / 2; quad('matte', [a, Y1 + .1, .1], [b, Y1 + .1, .1], [b, Y1 + .1, -1.9], [a, Y1 + .1, -1.9], 0x4a4038); balcony(a, b, 0, 3, 5.6); floor(a, b, Y1, Y2, -1.5, [[m - 4, 3, 5, 2, .8], [m, 2.2, 4, 2, .8], [m + 4, 3, 5, 2, .8]]); jetty(a, b, Y2, -1.5, -1); floor(a, b, Y2, Y3, -1, [[m - 4, 2, 3, 2], [m, 2.6, 4, 2], [m + 4, 2, 3, 2]]); jetty(a, b, Y3, -1, -.6); floor(a, b, Y3, Y4, -.6, [[m - 3.2, 3.2, 5, 2], [m + 3.2, 3.2, 5, 2]]);
    // shops and the main door
    shops(...A, 3); shops(A[1], B[0], 5); shops(B[1], Cc[0], 3); shops(Cc[0], T0, 3); fascia(0, B[0]); fascia(B[1], T0); const c = (B[0] + B[1]) / 2, dw = 2.75; shops(B[0], c - dw, 1); shops(c + dw, B[1], 1); fascia(B[0], c - dw); fascia(c + dw, B[1]);
    at(c, 0, 0, 0, () => {
      const arch = (w, s, h, n = 7) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n; p.push([w * (1 - t) ** .5 * (1 - t * .0) * (i === n ? 0 : 1), s + (h - s) * (.62 * Math.sin(t * Math.PI / 2) + .38 * t)]); } return p; }, half = arch(1.75, 2.15, 3.35), hole = [[-1.75, .001], [1.75, .001], ...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
      add('stone', plate([[-dw, 0], [dw, 0], [dw, 4.4], [-dw, 4.4]], .7, STONE, [hole]).translate(0, 0, -.02)); for (const s of [-1, 1]) { bx('stone', s * 2.4 - .28, s * 2.4 + .28, 0, 4.1, .3, .52, 0xcbc4b3); bx('stone', s * 2.4 - .36, s * 2.4 + .36, 0, .5, .3, .62, 0xb0a998); add('stone', k.spire(.3, 4.1, 4.75, 0xcbc4b3).translate(s * 2.4, 0, .4)); }
      bx('stone', -dw, dw, 3.6, 3.74, .3, .47, 0xcbc4b3); bx('stone', -dw, dw, 4.26, 4.42, .3, .5, 0xcbc4b3);
      quad('matte', [-1.8, 0.03, .3], [1.8, .03, .3], [1.8, .03, -1.7], [-1.8, .03, -1.7], 0x8d8474); for (const s of [-1, 1]) { const x = s * 1.8, p = [[x, 0, .2], [x, 0, -1.7], [x, 3.5, -1.7], [x, 3.5, .2]]; quad('matte', ...(s < 0 ? p : p.reverse()), 0x4a3b30); } quad('matte', [-1.8, 3.5, -1.7], [1.8, 3.5, -1.7], [1.8, 3.5, .2], [-1.8, 3.5, .2], 0x3a2f27);
      quad('matte', [-1.8, 0, -1.7], [1.8, 0, -1.7], [1.8, 3.5, -1.7], [-1.8, 3.5, -1.7], 0x2d2622); for (const x of [-.86, .86]) { win(x - .66, 1.0, 1.32, 1.35, -1.5, 3, 3, 0x5a4230); bx('matte', x - .8, x + .8, .05, 2.6, -1.72, -1.63, 0x5a4230); if (near) { for (const q of [-.35, .35]) bx('matte', x + q - .27, x + q + .27, .22, .78, -1.63, -1.57, 0x6b4f3a); add('gold', cyl(.02, .02, .5, GOLD, 6, x * .22, 1.2, -1.28)); } } win(-1.6, 2.66, 3.2, .6, -1.55, 7, 1, 0x5a4230);
      if (near) { add('matte', [cyl(.02, .02, .5, 0x151515, 5, 0, 3.2, -.6), cyl(.02, .22, .16, 0x1a1a1a, 6, 0, 2.94, -.6)]); add('glow', cyl(.17, .12, .36, 0xffd79a, 6, 0, 2.68, -.6)); }
      for (const s of [-1, 1]) { at(s * 2.4, 2.75, .8, 0, () => { add('glow', cyl(.15, .1, .36, 0xffd79a, 6)); if (near) add('matte', [cyl(.03, .2, .16, 0x161616, 6, 0, .26, 0), cyl(.1, .04, .08, 0x161616, 6, 0, -.22, 0), rod([0, .34, 0], [0, .3, -.35], .025, 0x161616, .025, 5)]); }); }
      if (near) for (const s of [-1, 1]) for (let r = 0; r < 3; r++) { const y = .1 + r * .3, z = 1.75 - r * .42; bx('matte', s * 3.95 - 1.1, s * 3.95 + 1.1, 0, y, z - .21, z + .21, 0x4e4034); for (let i = 0; i < 5; i++) { const x = s * 3.95 + (i - 2) * .43; add('metal', cyl(.15, .11, .3, pick([0x9aa0a0, 0x7f8a86, 0x5f6b62]), 8, x, y + .15, z)); const q = pick([[0xe8b93a, 0xf0d060], [0xd4496a, 0xe88fa4], [0xf0ece2, 0xd9e0c8], [0x7d4fa0, 0xa57cc0], [0xd8652f, 0xe89a4a], [0xb0202c, 0xc8434a]]); blooms(x, y + .42, z, .25, 10, [...q, ...q, 0x44702f, 0x375c28]); } }
    });
    // roofs of the street range, ridge along the street
    const zr = -6.2, mid = (B[0] + B[1]) / 2; tiles([-.1, Y4 - .25, -.75], [mid, Y4 - .25, -.75], [mid, RIDGE, zr], [-.1, RIDGE, zr]); tiles([mid, Y4 - .25, -.1], [L, Y4 - .25, -.1], [L - 1.2, RIDGE, zr], [mid, RIDGE, zr]); tiles([L - 2.3, Y4, -12], [0, Y4, -12], [0, RIDGE, zr], [L - 1.2, RIDGE, zr], 0x634539, 1.3);
    bx('plain', 0, L - 1.2, RIDGE - .06, RIDGE + .12, zr - .14, zr + .14, 0x5f4034); for (const [p, q, z] of [[A[1], B[0], -.8], [B[1], Cc[0], -.15]]) { bar(p, Y4 - .3, q, Y4 - .3, .16, z - .12, .14, 0x3f4245); quad('matte', [p, Y4 - .2, z - .7], [q, Y4 - .2, z - .7], [q, Y4 - .2, z + .1], [p, Y4 - .2, z + .1], 0x25211f); }
    for (const [x, z] of [[A[1] + 6.2, -1.6], [B[0] - 5, -1.6], [B[1] + 6.5, -.9]]) { // dormers
      const y = Y4 + .55, w = 2.6; floor(x - w / 2, x + w / 2, y - .3, y + 1.55, z, [[x, 1.9, 4, 1, .45, 1.6]], .5, .4); cheeks(x - w / 2, x + w / 2, z - 2, z, y - .3, y + 1.55); gable(x, w, y + 1.5, 1.35, z + .02, z + .02, z - 4.4, { ov: .35, win: .1 });
    }
    if (near) for (const x of [A[1] + .22, B[0] - .22, B[1] + .22, Cc[0] - .22]) { const z = x < B[0] ? -1.05 : -.42; add('roof', [box(.34, .4, .3, 0x6d7276, x, Y4 - .75, z)]); }
    // chimneys: clusters of moulded brick shafts
    const stack = (x, z, y, n, m) => at(x, 0, z, 0, () => {
      const w = n * .74 + .3, d = m * .74 + .3; bx('brick', -w / 2, w / 2, 14.5, y, -d / 2, d / 2, BRICK); bx('brick', -w / 2 - .1, w / 2 + .1, y - .32, y - .14, -d / 2 - .1, d / 2 + .1, 0x7c3f30); bx('stone', -w / 2 - .06, w / 2 + .06, y - .02, y + .12, -d / 2 - .06, d / 2 + .06, 0xb5ad9c);
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const X = (i - (n - 1) / 2) * .74, Z = (j - (m - 1) / 2) * .74, h = 3.3, kind = (i + j) % 2, hue = [0x7d4838, 0x8a5342, 0x723f32][Math.floor(rnd() * 3)];
        if (far) add('brick', cyl(.28, .28, h, hue, 5, X, y + h / 2, Z)); else { const rows = [], N = 12, R = kind ? 9 : 1; for (let r = 0; r <= R; r++) { const t = r / R, q = []; for (let s = 0; s < N; s++) { const a = -s / N * Math.PI * 2, rad = .255 + (s % 2 ? .055 : -.02), b = a + (kind ? t * 3.6 : 0); q.push([X + Math.cos(b) * rad, y + .3 + t * (h - .7), Z + Math.sin(b) * rad]); } rows.push(q); } add('brick', skin(rows, hue, { closeU: true, smooth: false })); add('brick', [cyl(.36, .36, .22, hue, 8, X, y + .22, Z), cyl(.36, .3, .16, hue, 8, X, y + h - .36, Z), cyl(.43, .37, .15, 0x8f5d49, 8, X, y + h - .2, Z), cyl(.35, .42, .14, hue, 8, X, y + h - .06, Z)]); add('plain', cyl(.13, .17, .42, 0xa4684a, 8, X, y + h + .2, Z)); } }
    });
    stack(13.2, -7.2, 20.6, 3, 2); stack(29.6, -7.4, 20.6, 2, 2); stack(47.8, -7.4, 20.8, 3, 2); stack(57.4, -7.2, 20.4, 2, 2); stack(71.6, -8.6, 20.2, 3, 2); stack(3.2, -10.6, 18.4, 2, 2);
    // the three light wells, glazed over
    for (const [x, z, w] of [[16, -17.8, 8], [38.7, -19.5, 10], [60, -21, 8]]) { bx('plain', x - w / 2, x + w / 2, Y4, Y4 + 1, z - 4, z + 4, 0x9a958a); add('window', k.roof(w, 8, 2.6, 0x4a5a62, 'hip', Y4 + 1).translate(x, 0, z)); if (near) for (let i = 0; i <= w; i++) for (const s of [-1, 1]) { const X = i - w / 2, r = w / 2 - 4, e = Math.max(0, (Math.abs(X) - r) / 4); add('matte', rod([x + X, Y4 + 1.02, z + s * 4], [x + X, Y4 + 1.02 + 2.6 * (1 - e), z + s * 4 * e], .04, 0xd8d4c8, .04, 4)); } }
  });

  // ================= east return, facing Carnaby Street
  wall([47.4, -7.5], E, l => {
    const g = l - 6.2; const f = (y0, y1, wins) => floor(0, l, y0, y1, 0, wins); shops(0, l, 4); fascia(0, l); f(Y1, Y2, [[2.6, 2.6, 4, 2], [7.4, 2.6, 4, 2], [13, 3.4, 5, 2]]); f(Y2, Y3, [[2.6, 2, 3, 2], [7.4, 2, 3, 2], [11.2, 1.5, 2, 2], [14.6, 1.5, 2, 2]]); f(Y3, Y4, [[2.6, 2, 3, 2], [6.2, 1.2, 2, 2], [15.6, 1.2, 2, 2]]); oriel(g, 3.6, Y3 + .55, Y4, 0, 4); gable(g, 11.6, Y4, 5.75, .95, 0, -3); tiles([-.1, Y4 - .2, .5], [5.4, Y4 - .2, .5], [5.4, Y4 + 2.6, -2.6], [-.1, Y4 + 2.6, -2.6]);
  });
  // ================= the plain white brick walls behind
  function plainWall(P, Q, y0 = 0, from = 0) {
    wall(P, Q, l => { const H = Y4 + .9, n = l - from < 3 ? 0 : Math.max(1, Math.round((l - from) / 3.3)), s = (l - from) / (n || 1), q = (a, b, c, d) => quad('brick', [a, c, 0], [b, c, 0], [b, d, 0], [a, d, 0], WHITE); if (!n) q(from, l, 0, H); else for (let i = 0; i < n; i++) { const a = from + i * s, b = a + s, c = (a + b) / 2, r = .75; q(a, c - r, 0, H); q(c + r, b, 0, H); let y = 0; for (const [t, u] of [[1.1, 3.4], [5.2, 7.2], [8.6, 10.4], [11.8, 13.4]]) { q(c - r, c + r, y, t); y = u; const z = -.2; quad('window', [c - r, t, z], [c + r, t, z], [c + r, u, z], [c - r, u, z], 0x343f45); if (far) continue; quad('brick', [c - r, t, 0], [c - r, t, z], [c - r, u, z], [c - r, u, 0], WHITE, .8); quad('brick', [c + r, t, z], [c + r, t, 0], [c + r, u, 0], [c + r, u, z], WHITE, .8); quad('brick', [c - r, u, z], [c + r, u, z], [c + r, u, 0], [c - r, u, 0], WHITE, .6); bx('stone', c - r - .1, c + r + .1, t - .12, t, z, .08, 0xb8b2a4); for (const x of [c - r + .04, c, c + r - .04]) bar(x, t, x, u, .07, z, .06, 0x2c2a29, false); for (const h of [t + .04, (t + u) / 2, u - .04]) bar(c - r, h, c + r, h, .07, z, .07, 0x2c2a29, false); } q(c - r, c + r, y, H); } bx('stone', from, l, H, H + .14, -.35, .08, 0xb0a998); });
  }
  const ring = [[47.4, -7.5], [47, -5.2], [45.5, -3.7], [47.9, .8], [37.6, 6.5], [36.9, 5.1], [8.5, 21.8], [9.2, 22.8], [-13.2, 37.5]]; for (let i = 0; i < ring.length - 1; i++) plainWall(ring[i + 1], ring[i]);
  add('roof', prism([[-29, 14], [-28.6, 8.4], [40, -22.4], [47, -7.4], [46.6, -5.2], [45.2, -3.7], [47.6, .7], [37.7, 6.2], [36.8, 4.9], [8.3, 21.6], [9, 22.6], [-13.1, 37.2]], Y4 - .3, Y4, 0x7d8387));

  // ================= Kingly Street side: oak bays, then white brick
  const KN = [-30.2, 13.1], KS = [-13.2, 37.5];
  wall(KN, KS, () => { const a = 7.2, b = 19.6; shops(a, b, 3); fascia(a, b); floor(a, b, Y1, Y2, 0, [[a + 3.1, 3, 5, 2], [b - 3.1, 3, 5, 2]]); jetty(a, b, Y2, 0, .2); floor(a, b, Y2, Y3, .2, [[a + 3.1, 3, 5, 2], [b - 3.1, 3, 5, 2]]); jetty(a, b, Y3, .2, .4); floor(a, b, Y3, Y4, .4, [[a + 3.1, 2.4, 4, 2], [b - 3.1, 2.4, 4, 2]]); cheeks(a, b, -.02, .4, Y2, Y4); for (const x of [a + 3.1, b - 3.1]) gable(x, 6.1, Y4, 3.9, .8, .4, -5, { ov: .5, win: 1.4 }); quad('stone', [0, 0, 0], [a, 0, 0], [a, Y4 + .9, 0], [0, Y4 + .9, 0], STONE); });
  plainWall(KN, KS, 0, 19.6);

  // ================= stone stair tower at the corner
  const fr = (x, z) => { const ux = (W[0] - E[0]) / L, uz = (W[1] - E[1]) / L; return [E[0] + ux * x - uz * z, E[1] + uz * x + ux * z]; }, H = 15.6;
  const tower = [fr(T0, -.02), fr(T0, -7), [-28.6, 15.3], [-30.2, 13.1], [-30.6, 10.9], W]; add('stone', prism(tower, 0, H, STONE)); const grow = f => { const c = tower.reduce((a, p) => [a[0] + p[0] / 6, a[1] + p[1] / 6], [0, 0]); return tower.map(p => [c[0] + (p[0] - c[0]) * f, c[1] + (p[1] - c[1]) * f]); }; for (const [y, h, f] of [[0, .7, 1.03], [Y1 - .25, .28, 1.035], [Y3, .2, 1.03], [H - .5, .3, 1.05]]) add('stone', prism(grow(f), y, y + h, 0xcbc4b3));
  function stoneWin(x, y, w, h, z, nx, ny) { win(x - w / 2, y, w, h, z + .14, nx, ny, 0xb9b2a1, 'stone'); bx('stone', x - w / 2 - .25, x + w / 2 + .25, y + h + .08, y + h + .24, z, z + .34, 0xcbc4b3); for (const s of [-1, 1]) bx('stone', x + s * (w / 2 + .19) - .06, x + s * (w / 2 + .19) + .06, y + h - .25, y + h + .1, z, z + .3, 0xcbc4b3); }
  const door = (x, w, h, z) => at(x, 0, z, 0, () => { const p = k.archPts(w, h, 'segment', 8); add('matte', plate(p, .1, 0x4a372a).translate(0, 0, .3)); const o = k.archPts(w + .55, h + .3, 'segment', 8); add('stone', plate(o, .36, 0xcbc4b3, [p.map(([a, b]) => [a, Math.max(b, .001)])]).translate(0, 0, .26)); if (near) { for (let i = -2; i <= 2; i++) bx('matte', i * w / 5.4 - .02, i * w / 5.4 + .02, .1, h * .82, .33, .37, 0x2f241c); add('gold', cyl(.05, .05, .06, GOLD, 8, w * .3, 1.1, .38, Math.PI / 2)); } });
  const merlons = l => { for (let i = 0, n = Math.max(2, Math.round(l / 1.15)); i < n; i++) { const c = (i + .5) * l / n; bx('stone', c - l / n * .29, c + l / n * .29, H, H + .75, -.32, .06, STONE); bx('stone', c - l / n * .34, c + l / n * .34, H + .75, H + .87, -.38, .12, 0xcbc4b3); } };
  wall(tower[0], W, l => { door(l / 2, 1.5, 2.7, 0); if (near) { bx('stone', l / 2 - 1.5, l / 2 + 1.5, 3.05, 3.95, .02, .16, 0xb9b2a1); for (let i = 0; i < 7; i++) { const x = l / 2 - 1.2 + i * .4; add('stone', [rod([x - .05, 3.1, .17], [x + (i % 2 ? .05 : -.05), 3.62, .2], .11, 0xd0c9b8, .07, 6), k.paint(new THREE.IcosahedronGeometry(.075), 0xd0c9b8, x + (i % 2 ? .07 : -.07), 3.75, .22), rod([x, 3.56, .24], [x + .2 * (i % 2 ? 1 : -1), 3.42, .3], .04, 0xd0c9b8, .035, 5), rod([x + .2 * (i % 2 ? 1 : -1), 3.2, .28], [x + .2 * (i % 2 ? 1 : -1), 3.72, .28], .02, 0xd0c9b8, .035, 4)]); } } stoneWin(l / 2, 5.5, 1.9, 1.9, 0, 3, 2); stoneWin(l / 2, 8.3, 1.9, 1.9, 0, 3, 2); stoneWin(l / 2, 11.8, 2.8, 2.4, 0, 5, 2); merlons(l); });
  wall(W, [-30.6, 10.9], l => { stoneWin(l / 2, 6.4, 1, 1.9, 0, 2, 2); stoneWin(l / 2, 11.9, 1, 1.9, 0, 2, 2); merlons(l); }); wall([-30.6, 10.9], [-30.2, 13.1], merlons);

  // ================= the bridge over Kingly Street
  const d0 = -1.3, u = [.572, .821], P = [KN[0] + u[0] * d0, KN[1] + u[1] * d0], c = [P[0] - .821 * 3.5, P[1] + .572 * 3.5], D = 5.6, ry = Math.atan2(-u[0], -u[1]), YB = 10.1, half = 3.75;
  at(c[0], 0, c[1], ry, () => {
    const el = (r, h, s = 2.3, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * r, s + Math.sin(a) * h]; }), a0 = el(3.05, 2.9);
    add('stone', plate([[-half - .9, 0], [-3.05, 0], ...a0, [3.05, 0], [half, 0], [half, YB], [-half - .9, YB]], D, STONE).translate(0, 0, -D / 2));
    const face = front => {
      add('stone', plate([[-3.45, 0], [-3.05, 0], ...a0, [3.05, 0], [3.45, 0], ...el(3.45, 3.3).reverse()], .3, 0xcbc4b3).translate(0, 0, .08)); bx('stone', -half, half, 5.75, 5.98, 0, .24, 0xcbc4b3); bx('stone', -half, half, YB - .2, YB, 0, .26, 0xcbc4b3);
      if (front) clock(); else stoneWin(0, 6.7, 3.4, 2.2, 0, 6, 2); for (const s of [-1, 1]) stoneWin(s * 2.72, 6.75, 1.0, 2.1, 0, 2, 2);
      jetty(-half, half, YB, 0, .3); floor(-half, half, YB, YB + 2.9, .3, [[0, 4.6, 9, 2]]); gable(0, half * 2 - .2, YB + 2.9, 4.1, .75, .3, -D / 2, { ov: .5, win: 1.9 });
    };
    face(true); at(0, 0, -D, Math.PI, () => face(false)); if (near) { add('matte', rod([0, 5.2, -D / 2], [0, 4.3, -D / 2], .02, 0x151515, .02, 5)); add('glow', cyl(.2, .13, .42, 0xffd79a, 6, 0, 4.1, -D / 2)); add('matte', cyl(.03, .25, .18, 0x161616, 6, 0, 4.4, -D / 2)); }
  });
  function clock() {
    bx('stone', -1.62, 1.62, 6.0, 9.3, 0, .3, 0xb9b2a1); bx('stone', -1.8, 1.8, 9.3, 9.5, 0, .5, 0xcbc4b3); for (const s of [-1, 1]) bx('stone', s * 1.62 - .14, s * 1.62 + .14, 6, 9.3, 0, .42, 0xcbc4b3);
    quad('dial', [-1.4, 6.05, .31], [1.4, 6.05, .31], [1.4, 8.85, .31], [-1.4, 8.85, .31], 0xffffff); add('gold', k.paint(new THREE.TorusGeometry(1.03, .06, 6, near ? 28 : 12), GOLD, 0, 7.45, .34)); for (const [a, l, w] of [[-.96, .55, .1], [1.05, .82, .07]]) add('gold', k.put(box(w, l, .03, 0xf0c050, 0, l / 2 - .08, .4), { rot: [0, 0, -a] }).translate(0, 7.45, 0));
    if (near) { // St George and the dragon ride out on the hour
      at(0, 8.92, .42, 0, () => { bx('stone', -1.4, 1.4, -.04, .02, -.12, .14, 0x9a9486); add('gold', [rod([.05, .2, 0], [.42, .22, 0], .07, GOLD, .07, 6), rod([.42, .22, 0], [.56, .36, 0], .04, GOLD, .035, 5), ...[.08, .18, .34, .42].map(x => rod([x, .2, 0], [x + .02, 0, 0], .02, GOLD, .015, 4)), rod([.22, .24, 0], [.22, .44, 0], .045, 0xe6e0d0, .04, 6), ball(.035, GOLD, .22, .49, 0), rod([.4, .5, .03], [-.42, .12, .03], .012, 0xe6e0d0, .012, 4), rod([-.4, .1, 0], [-.75, .13, 0], .06, 0x3f7a4c, .03, 6), rod([-.4, .1, 0], [-.3, .26, 0], .035, 0x3f7a4c, .02, 5), rod([-.55, .12, 0], [-.68, .36, 0], .02, 0x3f7a4c, .06, 4)]); });
    }
  }

  // ================= decals
  const tex = (slot, w, h, draw, o) => { const q = S[slot]; delete S[slot]; if (!q) return []; return [k.decal(geom(q), w, h, draw, { key: 'liberty-' + slot, ...o })]; };
  const geom = q => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(q.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q.u, 2)); g.computeVertexNormals(); return g; };
  const extra = [
    ...tex('cames', 512, 1024, drawCames(k), { clear: true, rough: .35 }), ...tex('back', 1024, 1024, drawPrints(k), { glow: .75, rough: .9 }), ...tex('dial', 512, 512, drawDial(k), { glow: .8, rough: .4 }),
  ];
  if (near) wall(E, W, () => { const b = (x, w, t) => { const g = k.card(w, .4, x, 4.03, .2); g.applyMatrix4(mx); extra.push(k.decal(g, 1024, Math.round(1024 * .4 / w), (q, W1, H1) => { q.fillStyle = '#201d1b'; q.fillRect(0, 0, W1, H1); q.fillStyle = '#d8ab4a'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `600 ${H1 * .72}px ${k.FONT}`; q.fillText(t, W1 / 2, H1 * .54, W1 * .94); }, { key: 'liberty-' + t, glow: .5 })); }; b((A[1] + B[0]) / 2, 8, 'SILKS  ·  PRINTS  ·  SCARVES'); b((B[1] + Cc[0]) / 2, 8, 'CARPETS  ·  CHINA  ·  GIFTS'); });

  for (const n in S) (G[n] ||= []).push(geom(S[n]));
  const apex = fr((B[0] + B[1]) / 2, .6), sy = Y4 + 7.7;
  add('matte', [cyl(.035, .06, 3.7, 0x23211f, 6, apex[0], sy + 1.05, apex[1])]); add('gold', [ball(.15, GOLD, apex[0], sy + 1.25, apex[1]), cyl(.16, .05, .16, GOLD, 8, apex[0], sy + 2.8, apex[1])]);
  return { parts: G, extra, joints: { ship: { at: [apex[0], sy + 3.0, apex[1]], parts: { gold: ship(k, far) } } }, animate(J, t) { J.ship.rotation.y = 2 + Math.sin(t * .13) * .55 + Math.sin(t * .41) * .16; } };
}

/** The gilt Mayflower, about two metres long, sailing towards -z. */
function ship(k, far) {
  const { skin, rod, box } = k, g = [], n = far ? 5 : 11, c = 0xe2ae3c, rows = [];
  for (let i = 0; i < n; i++) { const t = i / (n - 1), z = -.95 + t * 1.8, w = .27 * Math.pow(Math.sin(Math.PI * Math.min(1, .06 + t * .72)), .6), top = .34 + .34 * Math.pow(Math.abs(t - .42) * 1.7, 2), keel = .02 + .2 * Math.pow(Math.max(0, .3 - t) / .3, 2); rows.push([[-w, top, z], [-w * 1.05, top * .6 + keel * .4, z], [-w * .6, keel + .06, z], [0, keel, z], [w * .6, keel + .06, z], [w * 1.05, top * .6 + keel * .4, z], [w, top, z], [0, top - .03, z]]); }
  g.push(skin(rows, c, { closeU: true, smooth: false })); const cap = (r, f) => { for (let i = 1; i < 7; i++) { const t = [r[0], r[i], r[i + 1]]; if (f) t.reverse(); const q = new k.THREE.BufferGeometry(); q.setAttribute('position', new k.THREE.Float32BufferAttribute(t.flat(), 3)); q.computeVertexNormals(); g.push(k.paint(q, c)); } }; cap(rows[0], true); cap(rows[n - 1], false);
  g.push(rod([0, .55, -.85], [0, .95, -1.5], .022, c, .012, 5)); for (const [z, h] of [[-.55, 1.75], [.02, 2.05], [.58, 1.5]]) g.push(rod([0, .3, z], [0, h, z], .024, c, .012, 5), box(.012, .1, .26, c, 0, h - .04, z + .13));
  const sail = (z, y, w, h, b) => { const f = [], r = far ? 2 : 5; for (let i = 0; i <= r; i++) f.push(Array.from({ length: r + 1 }, (_, j) => { const u = j / r * 2 - 1, v = i / r; return [u * w * (1 - v * .22), y + v * h, z - .05 - b * (1 - u * u * .7) * Math.sin(Math.PI * (.15 + v * .75))]; })); g.push(skin(f, 0xeec05a), skin(f.map(q => q.slice().reverse().map(([a, e, d]) => [a, e, d + .012])), 0xd9a63a)); g.push(rod([-w * 1.05, y, z - .04], [w * 1.05, y, z - .04], .014, c, .014, 4), rod([-w * .84, y + h, z - .04], [w * .84, y + h, z - .04], .014, c, .014, 4)); };
  sail(-.55, .62, .42, .55, .17); sail(-.55, 1.2, .32, .36, .13); sail(.02, .66, .5, .62, .19); sail(.02, 1.32, .37, .44, .14); sail(.58, .82, .3, .45, .12); return k.put(g, { scale: 1.35 });
}

/** Four casements: lead cames over nothing, with a few quarries of odd old glass, and one with a painted badge. */
const drawCames = k => (c, W, H) => {
  c.clearRect(0, 0, W, H); const w = W / 2, h = H / 2; for (let a = 0; a < 4; a++) {
    c.save(); c.translate(a % 2 * w, (a >> 1) * h); const nx = 3, ny = 6, q = w / nx, r = h / ny;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const z = k.hash(i + a * 9, j + 40); if (z < .2) { c.fillStyle = ['#46565c', '#2a3942', '#55605a', '#5b6a72'][Math.floor(z * 20)]; c.fillRect(i * q, j * r, q, r); } }
    if (a === 3) { const y = h * .5; c.fillStyle = '#a98a45'; c.beginPath(); c.arc(w / 2, y, 74, 0, 7); c.fill(); c.fillStyle = '#35566a'; c.beginPath(); c.arc(w / 2, y, 62, 0, 7); c.fill(); c.fillStyle = '#6d3a2c'; c.beginPath(); c.moveTo(w / 2 - 44, y + 14); c.lineTo(w / 2 + 44, y + 10); c.lineTo(w / 2 + 28, y + 36); c.lineTo(w / 2 - 28, y + 36); c.fill(); c.fillStyle = '#d9cfae'; c.fillRect(w / 2 - 30, y - 38, 26, 46); c.fillRect(w / 2 + 4, y - 30, 24, 38); }
    c.strokeStyle = '#17191a'; c.lineWidth = 7; for (let i = 0; i <= nx; i++) { c.beginPath(); c.moveTo(i * q, 0); c.lineTo(i * q, h); c.stroke(); } for (let j = 0; j <= ny; j++) { c.beginPath(); c.moveTo(0, j * r); c.lineTo(w, j * r); c.stroke(); } c.restore();
  }
};
/** Window backdrops: peacock feathers, trailing flowers, paisley and a small sprig, in the shop's old taste. */
const drawPrints = k => (c, W, H) => {
  const S = W / 2, h = k.hash, dot = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, oval = (x, y, a, b, r, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); }, flower = (x, y, r, f, m, n = 6) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; oval(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .5, r * .32, a, f); } dot(x, y, r * .28, m); };
  const cell = (i, bg, f) => { c.save(); c.beginPath(); c.rect(i % 2 * S, (i >> 1) * S, S, S); c.clip(); c.translate(i % 2 * S, (i >> 1) * S); c.fillStyle = bg; c.fillRect(0, 0, S, S); c.save(); for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { c.save(); c.translate(x * S / 2, y * S / 2); c.beginPath(); c.rect(0, 0, S / 2, S / 2); c.clip(); c.scale(.5, .5); f(); c.restore(); } c.restore(); c.fillStyle = 'rgba(38,30,26,.34)'; c.fillRect(0, 0, S, S); const g = c.createLinearGradient(0, S * .3, 0, S); g.addColorStop(0, 'rgba(20,14,10,.38)'); g.addColorStop(.6, 'rgba(255,220,160,.06)'); g.addColorStop(1, 'rgba(20,14,10,.3)'); c.fillStyle = g; c.fillRect(0, 0, S, S); c.restore(); };
  cell(0, '#12323a', () => { for (let j = 9; j >= -1; j--) for (let i = -1; i < 8; i++) { const x = i * 74 + (j & 1 ? 37 : 0), y = j * 58; oval(x, y + 26, 27, 52, 0, '#2c6b5a'); c.strokeStyle = '#8fae5a'; c.lineWidth = 2; for (let q = -4; q <= 4; q++) { c.beginPath(); c.moveTo(x, y + 80); c.quadraticCurveTo(x + q * 4, y + 30, x + q * 7, y - 18 + Math.abs(q) * 5); c.stroke(); } oval(x, y, 19, 23, 0, '#c08a35'); oval(x, y + 3, 14, 16, 0, '#1f7d8c'); oval(x, y + 6, 8, 9, 0, '#141f4a'); } });
  cell(1, '#23283f', () => { for (let j = -1; j < 5; j++) { c.strokeStyle = '#6f8a4c'; c.lineWidth = 6; c.beginPath(); for (let x = -20; x <= S + 20; x += 8) c.lineTo(x, j * 118 + 40 + Math.sin(x / 41) * 32); c.stroke(); } for (let i = 0; i < 90; i++) { const x = h(i, 1) * S, y = h(i, 2) * S; oval(x, y, 17, 7, h(i, 3) * 6, ['#5f7f45', '#86a25a', '#3f6545'][i % 3]); } for (let i = 0; i < 34; i++) flower((i % 6) * 90 + 20 + h(i, 4) * 34, Math.floor(i / 6) * 90 + 20 + h(i, 5) * 34, 22 + h(i, 6) * 15, ['#c2445a', '#e2a0a0', '#d98a3c', '#e8dcc0'][i % 4], '#f0c860', 7); });
  cell(2, '#7c2230', () => { for (let j = -1; j < 7; j++) for (let i = -1; i < 7; i++) { const x = i * 88 + (j & 1 ? 44 : 0), y = j * 80, s = j & 1 ? -1 : 1; for (const [r, f] of [[34, '#d9a441'], [27, '#234a5c'], [19, '#e7d9b8'], [10, '#a5303c']]) { dot(x, y, r, f); c.beginPath(); c.moveTo(x - r * s, y); c.quadraticCurveTo(x - r * s, y - r * 1.5, x + r * .7 * s, y - r * 1.7); c.quadraticCurveTo(x + r * .1 * s, y - r, x + r * s, y); c.fill(); } flower(x + 44, y + 6, 12, '#e7d9b8', '#d9a441', 5); } });
  cell(3, '#e3d8bf', () => { for (let i = 0; i < 260; i++) { const x = (i % 17) * 31 + (Math.floor(i / 17) & 1) * 15, y = Math.floor(i / 17) * 33 + h(i, 8) * 9; oval(x + 10, y + 8, 9, 4, h(i, 9) * 6, '#5d7f56'); flower(x, y, 8 + h(i, 7) * 5, ['#b83b4c', '#2f5d86', '#cf8436', '#7a4a86'][Math.floor(h(i, 6) * 4)], '#f2dc8a', 5); } });
};
const drawDial = k => (c, W) => {
  c.fillStyle = '#8a7f6a'; c.fillRect(0, 0, W, W); const r = W * .365, m = W / 2; // carved corners: sun, moon and two winds
  for (const [x, y, f] of [[.12, .12, '#e0b040'], [.88, .12, '#c9d0d4'], [.12, .88, '#d8ceb8'], [.88, .88, '#d8ceb8']]) { c.strokeStyle = '#d2a84a'; c.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(x * W, y * W); c.lineTo(x * W + Math.cos(a) * 50, y * W + Math.sin(a) * 50); c.stroke(); } c.fillStyle = f; c.beginPath(); c.arc(x * W, y * W, 30, 0, 7); c.fill(); }
  c.fillStyle = '#1b2c52'; c.beginPath(); c.arc(m, m, r, 0, 7); c.fill(); c.strokeStyle = '#e0b448'; c.lineWidth = 6; c.beginPath(); c.arc(m, m, r * .62, 0, 7); c.stroke(); c.fillStyle = '#ecc560'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${W * .082}px Georgia, serif`;
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { c.save(); c.translate(m, m); c.rotate(i / 12 * 6.283); c.fillText(t, 0, -r * .8); c.restore(); }); for (let i = 0; i < 16; i++) { c.save(); c.translate(m, m); c.rotate(i / 16 * 6.283); c.beginPath(); c.moveTo(0, -r * (i % 2 ? .34 : .54)); c.lineTo(9, 0); c.lineTo(-9, 0); c.fill(); c.restore(); }
};
