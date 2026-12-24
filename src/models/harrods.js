// The terracotta store on Brompton Road (C. W. Stephens, 1901-05) with its later sides on Hans Road, Hans Crescent and Basil Street.
// Walls are drawn in "wall frames": x runs to the viewer's right along the wall, y up, z out towards the viewer.
export const meta = {
  id: 'harrods', name: 'Harrods',
  about: 'Harrods tried out one of England’s first moving staircases in 1898. About 12,000 light bulbs trace the front each night.',
  kind: 'landmark', at: [51.4994, -0.1633], replaces: [35525, 46604],
  demo: {},
};
const TC = 0xbb9071, TL = 0xc8a284, TD = 0x9c7354, BR = 0x8c674c, BL = 0x9b765a, GRAN = 0x23211f, WOOD = 0x3a2519, BRONZE = 0x4a3a28, COPPER = 0x7a705f, GREEN = 0x1d3a2a, GLASS = 0x37434a, BULB = 0xe8b070;
// corners of the block, walked so that the outside is always on the viewer's side: Brompton Road, Hans Road, Basil Street, Hans Crescent
const P = [[26.8, -62.4], [-69.8, 26.8], [-35.1, 54.3], [-5.2, 78.1], [8.9, 88.2], [21.6, 93.6], [35, 96.5], [72.5, 93.4], [97.1, 45.4], [109.9, 16.5], [107.2, 8.1]];
const Y1 = 5.9, Y2 = 11, Y3 = 21.8, Y4 = 23.7, Y5 = 27.7, Y6 = 29.7, RT = 33.4;

export function build(k, detail) {
  const far = !!detail, near = !far, { THREE, hash, decal } = k, PI = Math.PI;
  const S = {}, G = {}, C = new Map(), v = new THREE.Vector3(); let mx = new THREE.Matrix4(), seed = 1;
  const rnd = () => hash(seed++, 23), lin = h => { let c = C.get(h); if (!c) C.set(h, c = new THREE.Color(h)); return c; };
  // --- raw quads, anticlockwise as seen from outside. f: brightness, one or one per corner
  function quad(slot, a, b, c, d, hex, f = 1, uv) {
    const o = S[slot] ||= { p: [], c: [], u: [] }, q = lin(hex), Q = [a, b, c, d].map(p => v.set(p[0], p[1], p[2]).applyMatrix4(mx).toArray()), T = uv || [0, 0, 1, 1], t = [[T[0], T[1]], [T[2], T[1]], [T[2], T[3]], [T[0], T[3]]];
    for (const i of d === c ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) { const m = Array.isArray(f) ? f[i] : f; o.p.push(Q[i][0], Q[i][1], Q[i][2]); o.c.push(q.r * m, q.g * m, q.b * m); o.u.push(t[i][0], t[i][1]); }
  }
  const rect = (slot, x0, x1, y0, y1, z, hex, f, uv) => quad(slot, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], hex, f, uv);
  const add = (slot, g) => { for (const q of [g].flat(3)) { const n = q.index ? q.toNonIndexed() : q; n.applyMatrix4(mx); (G[slot] ||= []).push(n); } };
  const within = (m, f) => { const old = mx; mx = old.clone().multiply(m); f(); mx = old; };
  const at = (x, y, z, ry, f) => within(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z), f);
  const wall = (a, b, f) => { const dx = b[0] - a[0], dz = b[1] - a[1]; at(a[0], 0, a[1], Math.atan2(-dz, dx), () => f(Math.hypot(dx, dz))); };
  /** Box without a back. F: which faces to draw (f l r t b). */
  function bx(slot, x0, x1, y0, y1, z0, z1, hex, F = 'flrt', f = 1) {
    for (const s of F) s === 'f' ? rect(slot, x0, x1, y0, y1, z1, hex, f)
      : s === 'l' ? quad(slot, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], hex, f * .94) : s === 'r' ? quad(slot, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], hex, f * .94)
        : s === 't' ? quad(slot, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], hex, f) : quad(slot, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], hex, f * .7);
  }
  /** Moulding along the wall: pts [[z, y], ...] from the bottom up. m0, m1: how far each end grows per metre of z (mitres). */
  function prof(slot, x0, x1, pts, hex, { m0 = 0, m1 = 0, caps = false, z = 0 } = {}) {
    for (let i = 0; i < pts.length - 1; i++) { const [a, y] = pts[i], [b, t] = pts[i + 1]; if (y === t && a < b && far) continue; quad(slot, [x0 - m0 * a, y, z + a], [x1 + m1 * a, y, z + a], [x1 + m1 * b, t, z + b], [x0 - m0 * b, t, z + b], hex, y === t ? (b > a ? .66 : 1.05) : 1);
      if (caps && y !== t) { quad(slot, [x1, y, z + a], [x1, y, z], [x1, t, z], [x1, t, z + b], hex, .94); quad(slot, [x0, y, z], [x0, y, z + a], [x0, t, z + b], [x0, t, z], hex, .94); } }
  }
  const N = far ? 6 : 12, arc = (cx, w, ys, rise, n = N) => Array.from({ length: n + 1 }, (_, i) => { const a = PI - i / n * PI; return [cx + Math.cos(a) * w / 2, ys + Math.sin(a) * rise]; });
  /** Wall panel with one arch-topped opening from yb up to spring ys and rise above it. d: depth of the reveal. */
  function arched(slot, x0, x1, y0, y1, z, cx, w, yb, ys, rise, hex, d = .4) {
    const l = cx - w / 2, r = cx + w / 2, A = arc(cx, w, ys, rise); if (l > x0) rect(slot, x0, l, y0, y1, z, hex); if (x1 > r) rect(slot, r, x1, y0, y1, z, hex); if (yb > y0) rect(slot, l, r, y0, yb, z, hex);
    for (let i = 0; i < A.length - 1; i++) { const [a, p] = A[i], [b, q] = A[i + 1]; quad(slot, [a, p, z], [b, q, z], [b, y1, z], [a, y1, z], hex); if (near) quad(slot, [a, p, z - d], [b, q, z - d], [b, q, z], [a, p, z], hex, .72); }
    if (far) return; quad(slot, [l, yb, z], [l, yb, z - d], [l, ys, z - d], [l, ys, z], hex, .86); quad(slot, [r, yb, z - d], [r, yb, z], [r, ys, z], [r, ys, z - d], hex, .86); if (yb > y0) quad(slot, [l, yb, z], [r, yb, z], [r, yb, z - d], [l, yb, z - d], hex, 1.05);
  }
  /** Glass filling the same opening. */
  function archPane(slot, cx, w, yb, ys, rise, z, hex, flush = z) { if (far) z = flush; rect(slot, cx - w / 2, cx + w / 2, yb, ys, z, hex); const A = arc(cx, w, ys, rise); for (let i = 0; i < A.length - 1; i++) quad(slot, [cx, ys, z], [A[i + 1][0], A[i + 1][1], z], [A[i][0], A[i][1], z], [A[i][0], A[i][1], z], hex); }
  /** Flat ring of moulding round an arch. */
  function hood(slot, cx, w, ys, rise, t, z, d, hex) { const A = arc(cx, w, ys, rise), B = arc(cx, w + t * 2, ys, rise + t); for (let i = 0; i < A.length - 1; i++) { quad(slot, [A[i][0], A[i][1], z + d], [A[i + 1][0], A[i + 1][1], z + d], [B[i + 1][0], B[i + 1][1], z + d], [B[i][0], B[i][1], z + d], hex); if (near) quad(slot, [B[i][0], B[i][1], z + d], [B[i + 1][0], B[i + 1][1], z + d], [B[i + 1][0], B[i + 1][1], z], [B[i][0], B[i][1], z], hex, 1.05); } }
  /** Opening in a flat wall: reveal faces only; the caller draws the wall round it. */
  const reveal = (slot, x0, x1, y0, y1, z, d, hex) => { quad(slot, [x0, y0, z], [x0, y0, z - d], [x0, y1, z - d], [x0, y1, z], hex, .84); quad(slot, [x1, y0, z - d], [x1, y0, z], [x1, y1, z], [x1, y1, z - d], hex, .84); quad(slot, [x0, y1, z - d], [x1, y1, z - d], [x1, y1, z], [x0, y1, z], hex, .62); quad(slot, [x0, y0, z], [x1, y0, z], [x1, y0, z - d], [x0, y0, z - d], hex, 1.05); };
  /** Sash or casement: glass, frame and bars. */
  function win(x0, x1, y0, y1, z, nx, ny, hex = 0xd6cfbf, t = .07, slot = 'paint') {
    rect('window', x0, x1, y0, y1, z, GLASS); if (far) return; const e = z + .05; rect(slot, x0, x0 + t, y0, y1, e, hex); rect(slot, x1 - t, x1, y0, y1, e, hex); rect(slot, x0 + t, x1 - t, y0, y0 + t * 1.3, e, hex); rect(slot, x0 + t, x1 - t, y1 - t, y1, e, hex);
    for (let i = 1; i < nx; i++) { const x = x0 + (x1 - x0) * i / nx; rect(slot, x - t * .4, x + t * .4, y0, y1, e - .01, hex); } for (let i = 1; i < ny; i++) { const y = y0 + (y1 - y0) * i / ny; bx(slot, x0 + t, x1 - t, y - t * .5, y + t * .5, z, e + .02, hex, 'ft'); }
  }
  // --- the bulbs: little pyramids, so they show from every side; far away a thin line
  function bulbs(a, b, step = .62, s = .066) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), l = A.distanceTo(B); if (l < .1) return;
    if (far) { const flat = Math.abs(a[1] - b[1]) < Math.abs(a[0] - b[0]), w = .055; flat ? quad('glow', [a[0], a[1] - w, a[2]], [b[0], b[1] - w, b[2]], [b[0], b[1] + w, b[2]], [a[0], a[1] + w, a[2]], 0x6e4826) : quad('glow', [a[0] - w, a[1], a[2]], [a[0] + w, a[1], a[2]], [b[0] + w, b[1], b[2]], [b[0] - w, b[1], b[2]], 0x6e4826); return; }
    const n = Math.max(1, Math.round(l / step)); for (let i = 0; i < n; i++) { const [x, y, z] = A.clone().lerp(B, (i + .5) / n).toArray(), q = [[x - s, y, z], [x, y - s, z], [x + s, y, z], [x, y + s, z]], t = [x, y, z + s * 1.2]; for (let j = 0; j < 4; j++) quad('glow', q[j], q[(j + 1) % 4], t, t, BULB); }
  }
  const blob = (slot, x, y, z, a, b, c, hex, rz = 0) => { const m = Math.max(a, b) < .36, g = new THREE.SphereGeometry(1, m ? 6 : 8, m ? 4 : 6); g.scale(a, b, c); g.rotateZ(rz); add(slot, k.paint(g, hex, x, y, z)); };
  // --- giant Ionic pilaster
  function pilaster(cx, w, y0, y1, z, d, q, hex, ionic = true) {
    const a = cx - w / 2, b = cx + w / 2, ch = .95; if (q < 2) { bx('stone', a, b, y0, y1, z, z + d, hex, 'flr'); if (q) { bx('stone', a - .1, b + .1, y0 - .2, y0 + .7, z, z + d + .1, hex); bx('stone', a - .16, b + .16, y1 - .85, y1, z, z + d + .14, TL, 'flrb'); } return; }
    bx('stone', a - .14, b + .14, y0 - .2, y0 + .55, z, z + d + .14, hex); bx('stone', a - .07, b + .07, y0 + .55, y0 + .85, z, z + d + .07, TL);
    bx('stone', a, b, y0 + .85, y1 - ch, z, z + d, hex, 'flr'); const n = 5, s = (w - .16) / n; for (let i = 0; i < n; i++) { const x = a + .08 + (i + .5) * s; rect('stone', x - s * .28, x + s * .28, y0 + 1.5, y1 - ch - .3, z + d + .006, hex, .66); }
    bx('stone', a - .05, b + .05, y1 - ch, y1 - ch + .12, z, z + d + .06, TL, 'flrb'); bx('stone', a, b, y1 - ch + .12, y1 - .18, z, z + d + .05, TL, 'flr'); bx('stone', a - .2, b + .2, y1 - .18, y1, z, z + d + .22, TL, 'flrb');
    if (ionic) for (const s of [-1, 1]) add('stone', k.cyl(.27, .27, d + .2, TL, 9, cx + s * (w / 2 + .0), y1 - .46, z + (d + .2) / 2, PI / 2)); else for (const s of [-1, 0, 1]) blob('stone', cx + s * w * .36, y1 - .5, z + d + .05, .2, .32, .14, TL);
    if (ionic && q > 1) blob('stone', cx, y1 - .4, z + d + .06, w * .3, .13, .1, TL);
  }
  const balu = (x0, x1, y, z, q, hex = TL, h = 1.15) => {     // open parapet of turned balusters
    if (q < 1) { bx('stone', x0, x1, y, y + h, z - .3, z, hex, 'ft', .9); return; } bx('stone', x0, x1, y, y + .22, z - .34, z + .04, hex, 'ft'); bx('stone', x0, x1, y + h - .2, y + h, z - .36, z + .06, hex, 'ftb'); rect('stone', x0, x1, y + .2, y + h - .2, z - .3, hex, .42);
    const n = Math.max(2, Math.round((x1 - x0) / (q > 1 ? .42 : .7))); for (let i = 0; i < n; i++) { const x = x0 + (i + .5) / n * (x1 - x0); if (q > 1) { quad('stone', [x - .11, y + .22, z - .08], [x, y + .22, z], [x + .02, y + h - .2, z - .06], [x - .06, y + h - .2, z - .1], hex); quad('stone', [x, y + .22, z], [x + .11, y + .22, z - .08], [x + .06, y + h - .2, z - .1], [x + .02, y + h - .2, z - .06], hex, .9); } else rect('stone', x - .11, x + .11, y + .2, y + h - .2, z - .06, hex); }
  };
  // --- shop windows: a painted set in each, lit at night, and the green awnings
  const shop = [], awn = []; const into = (list, slot, f) => { const s = S[slot]; S[slot] = list; f(); S[slot] = s; }; shop.p = []; shop.c = []; shop.u = []; awn.p = []; awn.c = []; awn.u = [];
  const display = (x0, x1, y0, y1, z, lobby) => into(shop, 'shop', () => { const n = lobby ? 6 + Math.floor(rnd() * 2) : Math.floor(rnd() * 6), c = n % 4, w = n > 3 ? .5 : 0; rect('shop', x0, x1, y0, y1, z, 0xffffff, 1, [(c + .01) / 4, w + .005, (c + .99) / 4, w + .495]); });
  function awning(x0, x1, y, z, h, d, q) {                  // quarter-round blind with a flat valance
    const n = far ? 2 : 6, e = i => { const a = i / n * PI / 2; return [y + h * Math.cos(a), z + d * Math.sin(a)]; };
    into(awn, 'awn', () => { for (let i = 0; i < n; i++) { const [y0, z0] = e(i), [y1, z1] = e(i + 1); quad('awn', [x0, y1, z1], [x1, y1, z1], [x1, y0, z0], [x0, y0, z0], 0xffffff, 1, [0, .5 + .5 * (1 - (i + 1) / n), 1, .5 + .5 * (1 - i / n)]); } rect('awn', x0, x1, y - .34, y, z + d, 0xffffff, 1, [0, 0, 1, .48]);
      if (near) quad('awn', [x1, y - .34, z + d - .02], [x0, y - .34, z + d - .02], [x0, y, z + d - .02], [x1, y, z + d - .02], 0xffffff, .5, [0, .55, 1, .6]); });
    if (near) for (let i = 0; i < n; i++) { const [y0, z0] = e(i), [y1, z1] = e(i + 1); quad('cloth', [x0, y, z], [x0, y1, z1], [x0, y0, z0], [x0, y0, z0], GREEN, .8); quad('cloth', [x1, y, z], [x1, y0, z0], [x1, y1, z1], [x1, y1, z1], GREEN, .8); quad('cloth', [x0, y0, z0 - .03], [x1, y0, z0 - .03], [x1, y1, z1 - .03], [x0, y1, z1 - .03], GREEN, .45); }
  }
  // --- ground floor of one bay
  function ground(x0, x1, z, q, door, dark) {
    const pw = .5, a = x0 + pw, b = x1 - pw, sl = dark ? GRAN : TC, fr = dark ? BRONZE : WOOD, top = 4.75;
    for (const [p, r] of [[x0, a], [b, x1]]) { bx('plain', p, r, 0, .75, z - .5, z + .1, GRAN, near ? 'flrt' : 'f'); bx(dark ? 'plain' : 'stone', p, r, .75, top, z - .5, z + .05, sl, 'flr'); if (q > 1) { bx('stone', p + (p === x0 ? 0 : .08), r - (p === x0 ? .08 : 0), 1.15, 3.9, z, z + .1, TL, 'flrtb'); } }
    rect(dark ? 'plain' : 'stone', x0, x1, top, 5.35, z, sl);
    if (!q) { display(a, b, .5, top, z - .25); if (!dark) awning(a, b, 3.6, z, 1.05, 1.15, q); return; }
    quad('plain', [a, top, z - .5], [b, top, z - .5], [b, top, z], [a, top, z], sl, .5);
    if (door) {                                              // swing doors between brass-lined glass, a lobby glowing behind
      display(a, b, .06, top, z - .95, true); quad('plain', [a, 0, z - .5], [a, 0, z - .95], [a, top, z - .95], [a, top, z - .5], GRAN); quad('plain', [b, 0, z - .95], [b, 0, z - .5], [b, top, z - .5], [b, top, z - .95], GRAN); quad('plain', [a, .05, z + .1], [b, .05, z + .1], [b, .05, z - .95], [a, .05, z - .95], 0x8f8574);
      const n = 4, s = (b - a) / n; for (let i = 0; i <= n; i++) bx('gold', a + i * s - .05, a + i * s + .05, .05, 2.75, z - .95, z - .82, 0x9c7a3c, 'flr'); bx('gold', a, b, 2.65, 2.85, z - .95, z - .78, 0x9c7a3c, 'ftb'); bx('gold', a, b, .05, .32, z - .95, z - .86, 0x8a6c36, 'ft');
      for (let i = 0; i < n; i++) bx('gold', a + (i + (i % 2 ? .12 : .8)) * s, a + (i + (i % 2 ? .2 : .88)) * s, 1, 1.6, z - .9, z - .74, 0xc49a4c, 'flr'); for (let i = 1; i < 8; i++) rect('matte', a + (b - a) * i / 8 - .03, a + (b - a) * i / 8 + .03, 2.85, top, z - .9, fr);
      awning(a - .25, b + .25, 3.45, z + .06, 1.2, 1.9, q); return;
    }
    bx('plain', a, b, 0, .5, z - .5, z - .12, GRAN, 'ft'); display(a + .08, b - .08, .56, top - .02, z - .3);
    bx('matte', a, b, .5, .6, z - .3, z - .08, fr, 'ft'); for (const x of [a, b - .1]) bx('matte', x, x + .1, .6, top, z - .3, z - .14, fr, 'flr'); const n = b - a > 5.4 ? 3 : 2; for (let i = 1; i < n; i++) bx('matte', a + (b - a) * i / n - .035, a + (b - a) * i / n + .035, .6, top, z - .3, z - .18, fr, 'flr'); bx('matte', a, b, 3.86, 3.96, z - .3, z - .16, fr, 'ftb');
    if (!dark) awning(a - .02, b + .02, 3.62, z + .02, 1.05, 1.2, q);
  }
  // --- first floor: one wide shallow arch filled with hardwood lights and curly tracery
  function first(x0, x1, z, q) {
    const cx = (x0 + x1) / 2, w = x1 - x0 - 1.15, yb = Y1 + .45, ys = 8.95, r = .72; arched('stone', x0, x1, Y1 - .1, Y2 - .85, z, cx, w, yb, ys, r, TC, .42); archPane('window', cx, w, yb, ys, r, z - .4, GLASS, z - .04); if (!q) return;
    hood('stone', cx, w, ys, r, .2, z, .1, TL); const fz = z - .4; for (const f of [-.5, -.25, 0, .25, .5]) { const x = cx + f * w, t = f % .5 ? .05 : .075, h = f === .5 || f === -.5 ? ys : ys + r * Math.sqrt(1 - 4 * f * f); bx('matte', x - t, x + t, yb, h, fz, fz + .14, WOOD, 'flr'); } bx('matte', cx - w / 2, cx + w / 2, 7.95, 8.08, fz, fz + .16, WOOD, 'ftb'); bx('matte', cx - w / 2, cx + w / 2, yb, yb + .1, fz, fz + .16, WOOD, 'ft');
    if (q < 2) return; hood('stone', cx, .5, ys + r - .1, .34, .12, z + .02, .22, TL); // keystone boss
    for (let i = 0; i < 4; i++) { const x = cx + (i - 1.5) * w / 4, s = w / 4 * .42; let p = null; for (let j = 0; j <= 8; j++) { const a = PI * j / 8, c = [x + Math.cos(a) * s, 8.1 + Math.sin(a) * (i % 3 ? .82 : .55)]; if (p) quad('matte', [c[0], c[1] - .03, fz + .08], [p[0], p[1] - .03, fz + .08], [p[0], p[1] + .03, fz + .08], [c[0], c[1] + .03, fz + .08], WOOD); p = c; } }
    for (const s of [-1, 1]) blob('stone', cx + s * (w / 2 - .05), ys + r - .12, z + .02, .34, .2, .09, TL, s * .5);
  }
  // --- the three storeys inside the giant order, plain or with a bow standing out
  function middle(x0, x1, z, q, bow) {
    const a = x0 + .5, b = x1 - .5, cx = (a + b) / 2, w = b - a, F = [[Y2 + .75, 2.5], [Y2 + 4.35, 2.35], [Y2 + 7.85, 2.2]];
    if (!q) { rect('stone', a, b, Y2, Y3, z, TC); for (const [y, h] of F) rect('window', a + .55, b - .55, y, y + h, z + .03 + (bow ? .3 : 0), GLASS); return; }
    if (bow) {                                               // canted oriel through the lower two of the three storeys
      const bw = Math.min(w - .3, 4.3), d = .95, sx = bw * .27, yb = Y2 - .1, yt = Y2 + 7.2, pl = [[cx - bw / 2, z], [cx - bw / 2 + sx, z + d], [cx + bw / 2 - sx, z + d], [cx + bw / 2, z]];
      rect('stone', a, cx - bw / 2, Y2, Y3, z, TC); rect('stone', cx + bw / 2, b, Y2, Y3, z, TC); rect('stone', cx - bw / 2, cx + bw / 2, yt, Y3, z, TC);
      for (let i = 0; i < 3; i++) { const p = pl[i], r = pl[i + 1], L = Math.hypot(r[0] - p[0], r[1] - p[1]); at(p[0], 0, p[1], Math.atan2(-(r[1] - p[1]), r[0] - p[0]), () => {
        const zz = [[yb, F[0][0] - .05], [F[0][0] + 2.5, F[1][0] - .1], [F[1][0] + 2.35, yt]]; for (const [u, t] of zz) rect('stone', 0, L, u, t, 0, TC); for (const [y, h] of F.slice(0, 2)) { for (const [m, n] of [[0, .16], [L - .16, L]]) rect('stone', m, n, y - .1, y + h, 0, TL); win(.16, L - .16, y - .1, y + h, -.1, i === 1 ? 3 : 1, 2); }
        for (const [u, t] of zz.slice(1)) { bx('stone', -.02, L + .02, u - .02, u + .14, 0, .1, TL, 'ftb'); bx('stone', -.02, L + .02, t - .14, t, 0, .12, TL, 'ftb'); if (q > 1 && i === 1) { rect('stone', .35, L - .35, u + .3, t - .3, .02, TD); for (const s of [-1, 1]) blob('stone', L / 2 + s * .42, (u + t) / 2, .04, .38, .17, .08, TL, s * .3); } } bx('stone', -.02, L + .02, yb, yb + .16, 0, .1, TL, 'ftb'); }); }
      quad('stone', [pl[0][0], yt, z], [pl[1][0], yt, pl[1][1]], [pl[2][0], yt, pl[2][1]], [pl[3][0], yt, z], TL); quad('stone', [pl[0][0], yb, z], [pl[3][0], yb, z], [pl[2][0], yb, pl[2][1]], [pl[1][0], yb, pl[1][1]], TC, .6);
      F.splice(0, 2);
    } else { let y = Y2; for (const [u, h] of F) { rect('stone', a, b, y, u, z, TC); y = u + h; } rect('stone', a, b, y, Y3, z, TC); }
    for (const [y, h] of F) {                                // triple light with terracotta mullions
      const W = w - .7, l = cx - W / 2, s = W * .26; if (!bow) for (const [m, n] of [[a, l], [cx + W / 2, b]]) rect('stone', m, n, y, y + h, z, TC);
      if (bow) { const zf = z + .12; bx('stone', l - .16, cx + W / 2 + .16, y - .2, y, z, zf + .1, TL, 'flrtb'); }
      const zz = bow ? z + .1 : z; if (!bow) reveal('stone', l, l + W, y, y + h, z, .34, TC); const g = bow ? z + .03 : z - .3; win(l, l + s, y, y + h, g, 1, 2); win(l + s, l + W - s, y, y + h, g, 2, 2); win(l + W - s, l + W, y, y + h, g, 1, 2); for (const x of [l + s, l + W - s]) bx('stone', x - .13, x + .13, y, y + h, g, zz - (bow ? 0 : .06), TL, 'flr');
      bx('stone', l - .15, l + W + .15, y - .2, y, z - .1, z + .16, TL, 'flrtb'); if (q > 1) { bx('stone', l - .1, l + W + .1, y + h, y + h + .3, z, z + .12, TL, 'flrtb'); if (!bow && y < Y2 + 7) { rect('stone', l + .3, l + W - .3, y + h + .42, y + h + .92, z + .02, TD); blob('stone', cx, y + h + .67, z + .03, .5, .18, .09, TL); } }
    }
  }
  // --- arched attic storey between short pilasters
  function attic(x0, x1, z, q, grand) {
    const cx = (x0 + x1) / 2, w = x1 - x0 - (grand ? 1.5 : 1.9), yb = Y4 + .35, ys = grand ? Y5 - 1.35 : Y5 - 1.75, r = grand ? 1.1 : 1.05; arched('stone', x0, x1, Y4, Y5, z, cx, w, yb, ys, r, TC, .55); archPane('window', cx, w, yb, ys, r, z - .52, GLASS, z - .04); if (!q) return; hood('stone', cx, w, ys, r, .17, z, .09, TL);
    for (const s of [-1, 1]) { const x = cx + s * w * .19; bx('stone', x - .11, x + .11, yb, ys + .1, z - .52, z - .3, TL, 'flr'); } bx('stone', cx - w / 2, cx + w / 2, ys - .02, ys + .13, z - .52, z - .28, TL, 'ftb'); for (const s of [-1, 1]) rect('paint', cx + s * w * .345 - .03, cx + s * w * .345 + .03, yb, ys, z - .49, 0xd6cfbf); rect('paint', cx - .03, cx + .03, yb, ys + r, z - .49, 0xd6cfbf); rect('paint', cx - w / 2, cx + w / 2, yb + 1, yb + 1.06, z - .48, 0xd6cfbf);
    if (q > 1) { blob('stone', cx, ys + r + .1, z + .1, .2, .28, .14, TL); }
  }
  /** Entablatures, cornices, parapet and lights that run along a whole stretch. */
  function bands(x0, x1, z, q, o = {}) {
    const m = { m0: o.m0 || 0, m1: o.m1 || 0, caps: !!o.caps, z }, hx = o.hex || TC, hl = o.hl || TL;
    prof('stone', x0, x1, [[.02, 5.3], [.1, 5.35], [.14, 5.55], [.42, 5.6], [.46, 5.82], [0, 5.92]], hl, m); prof('stone', x0, x1, [[.02, 10.1], [.1, 10.15], [.12, 10.45], [.5, 10.52], [.56, 10.82], [0, 11]], hl, m);
    prof('stone', x0, x1, [[0, Y3], [.38, Y3], [.44, Y3 + .35], [.4, Y3 + .36], [.4, Y3 + 1], [.62, Y3 + 1.1], [1.02, Y3 + 1.18], [1.1, Y3 + 1.55], [0, Y4]], hl, m); prof('stone', x0, x1, [[.02, Y5 - .1], [.12, Y5], [.12, Y5 + .32], [.55, Y5 + .4], [.62, Y5 + .66], [-.1, Y5 + .8]], hl, m);
    const e = o.bulb === false ? 0 : 1; if (e) for (const [y, d] of [[5.71, .47], [10.67, .55], [Y3 + 1.4, 1.1], [Y5 + .55, .61]]) bulbs([x0 - m.m0 * d, y, z + d], [x1 + m.m1 * d, y, z + d], q > 1 ? .62 : 1.15);
    if (q > 1) for (const [y, h, d, s] of [[Y3 + .92, .2, .62, .5], [10.36, .13, .28, .42]]) { const n = Math.round((x1 - x0) / s); for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * (x1 - x0) / n; bx('stone', x - s * .27, x + s * .27, y, y + h, z + .1, z + d, hl, 'flrb'); } }
  }
  const scale = (a, b, c, d, n, m) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const L = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), Q = (u, t) => L(L(a, b, u), L(d, c, u), t), f = .8 + rnd() * .34, h = near ? .05 : 0, o = i % 2 && near ? .5 : 0, u0 = Math.max(0, (j - o) / m), u1 = j === m - 1 ? 1 : (j + 1 - o) / m, l = Q(u0, i / n), r = Q(u1, i / n); l[2] += h; r[2] += h; quad('roof', l, r, Q(u1, (i + 1) / n), Q(u0, (i + 1) / n), COPPER, [f * .8, f * .8, f * 1.06, f * 1.06]); } };
  function mansard(x0, x1, z, q, dorm, m0 = 0, m1 = 0) {       // copper-scaled slope behind the parapet, with pedimented dormers
    const za = z - 1.3, zb = z - 3.2, L = x1 - x0; scale([x0 + m0 * 1.3, Y5 + .8, za], [x1 - m1 * 1.3, Y5 + .8, za], [x1 - m1 * 3.2, RT, zb], [x0 + m0 * 3.2, RT, zb], q > 1 ? 9 : q ? 5 : 1, q > 1 ? Math.round(L / 1) : q ? Math.round(L / 2.4) : 1); bx('roof', x0 + m0 * 3.1, x1 - m1 * 3.1, RT - .1, RT + .16, zb - .3, zb + .14, 0x5c5f58, 'ft');
    if (near) quad('roof', [x0, Y5 + .78, z - .3], [x1, Y5 + .78, z - .3], [x1, Y5 + .78, za], [x0, Y5 + .78, za], 0x55564f);
    for (const cx of dorm) { const d = z - .95, w = 1.05, y0 = Y5 + .8, y1 = 31.6; rect('stone', cx - w, cx + w, y0, y1, d, TL); rect('window', cx - .62, cx + .62, y0 + .75, y1 - .3, d + .02, GLASS); quad('stone', [cx + w + .15, y1, d + .15], [cx, y1 + .85, d + .15], [cx - w - .15, y1, d + .15], [cx - w - .15, y1, d + .15], TL); if (!q) continue;
      bx('stone', cx - w, cx - .66, y0, y1 - .2, d, d + .1, TL, 'flr'); bx('stone', cx + .66, cx + w, y0, y1 - .2, d, d + .1, TL, 'flr'); bx('stone', cx - w - .12, cx + w + .12, y1 - .2, y1, d, d + .2, TL, 'flrb'); rect('paint', cx - .035, cx + .035, y0 + .75, y1 - .3, d + .05, 0xd6cfbf); rect('paint', cx - .62, cx + .62, y0 + 1.65, y0 + 1.72, d + .05, 0xd6cfbf);
      for (const s of [-1, 1]) { const x = cx + s * w, t = z - 1.3 - (y1 - y0) / (RT - y0) * 1.9; s > 0 ? quad('stone', [x, y0, d], [x, y0, za], [x, y1, t], [x, y1, d], TD) : quad('stone', [x, y0, za], [x, y0, d], [x, y1, d], [x, y1, t], TD); } const p = z - 2.9; quad('roof', [cx - w - .15, y1, d + .15], [cx, y1 + .85, d + .15], [cx, y1 + .85, p], [cx - w - .15, y1, p], COPPER); quad('roof', [cx, y1 + .85, d + .15], [cx + w + .15, y1, d + .15], [cx + w + .15, y1, p], [cx, y1 + .85, p], COPPER); }
  }
  /** n bays of width w from x0. o: bow(i), door(i), z, q, m0, m1, caps, dorm */
  function stretch(x0, n, w, o = {}) {
    const z = o.z || 0, q = far ? 0 : o.q ?? 2, x1 = x0 + n * w; for (let i = 0; i < n; i++) { const a = x0 + i * w, b = a + w; ground(a, b, z, q, o.door?.(i)); first(a, b, z, q); middle(a, b, z, q, o.bow?.(i)); attic(a, b, z, q, o.grand); if (!o.grand) balu(a + .5, b - .5, Y5 + .8, z + .08, q); }
    for (let i = 0; i <= n; i++) { const x = x0 + i * w, pw = 1, c = x + (i ? i === n ? -.5 : 0 : .5); pilaster(c, pw, Y2, Y3, z, .38, q, TC); if (!far || i % 2 === 0) bulbs([c, Y2 + 1, z + .4], [c, Y3 - 1.1, z + .4], q > 1 ? .8 : 1.6); bx('stone', c - .34, c + .34, Y4 - .1, Y5 - .1, z, z + .2, TL, q ? 'flr' : 'f'); if (q > 1) { bx('stone', c - .42, c + .42, Y5 - .6, Y5 - .1, z, z + .28, TL, 'flrb'); bx('stone', c - .42, c + .42, Y4 - .1, Y4 + .4, z, z + .28, TL); } if (!o.grand) { bx('stone', c - .5, c + .5, Y5 + .6, Y6 + .02, z - .4, z + .14, TL); if (q > 1) { add('stone', k.lathe([[.0, 0], [.22, 0], [.14, .16], [.3, .42], [.24, .66], [.08, .8], [.1, .92], [0, 1.02]], TL, 8, c, Y6, z - .13)); } } }
    bands(x0, x1, z, q, o); if (o.roof !== false) mansard(x0, x1, z, q, o.dorm || Array.from({ length: Math.floor(n / 2) }, (_, i) => x0 + w * (n % 2 ? 1.5 + i * 2 : 1 + i * 2)).filter(x => x < x1 - 1), o.m0 || 0, o.m1 || 0);
    if (o.caps) for (const [x, s] of [[x0, -1], [x1, 1]]) { const F = s > 0 ? 'r' : 'l'; bx('stone', x, x, 0, Y5 + .8, z - 1.2, z, TC, F); } // the step in plan
  }
  const oct = (r, a0 = PI / 8) => Array.from({ length: 9 }, (_, i) => { const a = a0 + i * PI / 4; return [Math.sin(a) * r, Math.cos(a) * r]; });
  /** Eight-sided shell: rows [[r, y], ...]; f draws extra things on each face in its own wall frame. */
  const shell = (slot, rows, hex, tone) => { for (let i = 0; i < rows.length - 1; i++) { const [r, y] = rows[i], [s, t] = rows[i + 1], A = oct(r), B = oct(s); for (let j = 0; j < 8; j++) quad(slot, [A[j][0], y, A[j][1]], [A[j + 1][0], y, A[j + 1][1]], [B[j + 1][0], t, B[j + 1][1]], [B[j][0], t, B[j][1]], hex, tone ? tone(i, j) : y === t && s > r ? .7 : 1); } };
  const faces = (r, f) => { const A = oct(r); for (let j = 0; j < 8; j++) wall([A[j][0], A[j][1]], [A[j + 1][0], A[j + 1][1]], L => f(L, j)); };
  const ribs = (rows, w, d, hex, slot = 'stone') => { for (let j = 0; j < 8; j++) { const a = PI / 8 + j * PI / 4, sx = Math.sin(a), cz = Math.cos(a), q = (r, o, y) => [sx * r + cz * o, y, cz * r - sx * o]; for (let i = 0; i < rows.length - 1; i++) { const [r, y] = rows[i], [s, t] = rows[i + 1]; quad(slot, q(r + d, -w, y), q(r + d, w, y), q(s + d, w, t), q(s + d, -w, t), hex); if (near) { quad(slot, q(r + d, w, y), q(r - .2, w, y), q(s - .2, w, t), q(s + d, w, t), hex, .85); quad(slot, q(r - .2, -w, y), q(r + d, -w, y), q(s + d, -w, t), q(s - .2, -w, t), hex, .85); } } } };
  function dome() {                                          // origin at its centre, ground level
    const R = 6.7, y0 = 27, y1 = 34.2; shell('stone', [[R, y0], [R, y1 - .5]], TC); if (near) shell('stone', [[R + .1, 30.0], [R + .25, 30.15], [R + .25, 30.45], [R, 30.55]], TL); shell('stone', [[R, y1 - .5], [R + .15, y1 - .4], [R + .55, y1 - .25], [R + .6, y1 + .05], [R - .3, y1 + .25]], TL);
    faces(R, (L, j) => { arched('stone', .5, L - .5, 30.6, 33.6, .12, L / 2, 2.4, 31.05, 31.9, 1.15, TL, .3); archPane('window', L / 2, 2.4, 31.05, 31.9, 1.15, -.0 + .03, GLASS); if (far) return; hood('stone', L / 2, 2.4, 31.9, 1.15, .22, .12, .1, TL); for (const s of [-.4, .4]) bx('stone', L / 2 + s - .08, L / 2 + s + .08, 31.05, 32.9, .03, .1, TL, 'flr'); bulbs([.3, 33.98, .56], [L - .3, 33.98, .56], .6); blob('stone', L / 2, 33.2, .2, .22, .3, .12, TL); });
    const n = far ? 4 : 11, D = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * PI * .43; return [1.55 + (R - 1.95) * Math.cos(a) ** .9 - .18 * Math.sin(a * 2), y1 + .2 + 8.2 * Math.sin(a) ** 1.02]; });
    for (let i = 0; i < n; i++) { const [r, y] = D[i], [s, t] = D[i + 1], A = oct(r), B = oct(s); for (let j = 0; j < 8; j++) { const m = far ? 1 : Math.max(2, Math.round(r * .9)); for (let e = 0; e < m; e++) { const l = (Q, f) => [Q[j][0] + (Q[j + 1][0] - Q[j][0]) * f, Q[j][1] + (Q[j + 1][1] - Q[j][1]) * f], a = l(A, e / m), b = l(A, (e + 1) / m), c = l(B, (e + 1) / m), d = l(B, e / m), f = .82 + rnd() * .3; quad('roof', [a[0] * 1.008, y, a[1] * 1.008], [b[0] * 1.008, y, b[1] * 1.008], [c[0], t, c[1]], [d[0], t, d[1]], COPPER, [f * .82, f * .82, f * 1.08, f * 1.08]); } } }
    ribs(D, .3, .2, TL); if (far) ribs(D, .05, .3, 0x6e4826, 'glow'); if (near) for (let j = 0; j < 8; j++) { const a = PI / 8 + j * PI / 4; for (let i = 0; i < n; i++) for (const h of [.25, .75]) { const r = D[i][0] + (D[i + 1][0] - D[i][0]) * h + .2, y = D[i][1] + (D[i + 1][1] - D[i][1]) * h; at(Math.sin(a) * r, 0, Math.cos(a) * r, a, () => bulbs([0, y - .1, .02], [0, y + .1, .02], 1, .08)); } }
    // dormers with pediments, one on each face near the foot of the dome
    faces(R - .62, (L, j) => { const c = L / 2, w = .82, b = y1 + .3, t = y1 + 2.4; bx('stone', c - w, c + w, b, t, -2.2, .1, TL, 'flr'); rect('window', c - .45, c + .45, b + .4, t - .3, .13, GLASS); quad('stone', [c + w + .15, t, .22], [c, t + .7, .22], [c - w - .15, t, .22], [c - w - .15, t, .22], TL); quad('roof', [c - w - .15, t, .22], [c, t + .7, .22], [c, t + .7, -2.6], [c - w - .15, t, -2.6], COPPER); quad('roof', [c, t + .7, .22], [c + w + .15, t, .22], [c + w + .15, t, -2.6], [c, t + .7, -2.6], COPPER); if (near) bx('stone', c - w - .12, c + w + .12, t - .16, t, .1, .24, TL, 'flrb'); });
    const T = D[n][1]; shell('stone', [[1.75, T - .3], [2.1, T], [2.15, T + .3], [1.6, T + .45], [1.25, T + .5], [1.25, T + 2.9], [1.7, T + 3], [1.75, T + 3.2], [1.3, T + 3.3]], TL); faces(1.26, L => { archPane('window', L / 2, .56, T + .9, T + 2.1, .3, .02, 0x2a3236); if (near) hood('stone', L / 2, .56, T + 2.1, .3, .09, .02, .05, TL); }); if (near) { faces(2.15, L => bulbs([.1, T + .15, .04], [L - .1, T + .15, .04], .5)); faces(1.75, L => bulbs([.1, T + 3.1, .04], [L - .1, T + 3.1, .04], .45)); }
    shell('roof', [[1.32, T + 3.3], [1.28, T + 3.8], [1, T + 4.4], [.5, T + 4.85], [.16, T + 5.2], [.12, T + 5.7]], COPPER); add('gold', k.lathe([[0, 0], [.14, 0], [.1, .2], [.26, .5], [.1, .8], [.05, 1], [.04, 4.2], [0, 4.25]], 0xb48a3c, far ? 5 : 10, 0, T + 5.6, 0));
  }
  function cupola(r, y0, h, q = 1) {                          // octagonal corner turret with a copper cap
    const y1 = y0 + h; shell('stone', [[r + .12, y0 - 1], [r + .12, y0 + .2], [r, y0 + .3], [r, y1 - .3], [r + .16, y1 - .2], [r + .42, y1 - .08], [r + .46, y1 + .16], [r - .1, y1 + .3]], TL); faces(r, (L, j) => { archPane('window', L / 2, L * .46, y0 + .75, y1 - 1.05, L * .23, .03, GLASS); if (far) return; hood('stone', L / 2, L * .46, y1 - 1.05, L * .23, .13, .02, .08, TL); bulbs([.1, y1 + .05, .44], [L - .1, y1 + .05, .44], .5); });
    if (near) ribs([[r, y0 + .3], [r, y1 - .3]], .16, .1, TC); const D = [[r + .1, y1 + .3], [r + .02, y1 + .9], [r * .82, y1 + 1.6], [r * .52, y1 + 2.2], [r * .24, y1 + 2.65], [.2, y1 + 3.1], [.16, y1 + 3.5]]; shell('roof', D, COPPER, () => .86 + rnd() * .25); if (near) { ribs(D, .09, .07, TL); ribs(D.slice(0, 5).map(([a, y]) => [a + .1, y]), .03, .02, BULB, 'glow'); }
    add('gold', k.lathe([[0, 0], [.1, 0], [.2, .28], [.07, .55], [.035, .7], [.03, 1.9], [0, 1.95]], 0xb48a3c, far ? 5 : 9, 0, y1 + 3.4, 0));
  }
  // ---------- Brompton Road: two bays, four, nine standing forward, four, two
  wall(P[0], P[1], L => {
    const c0 = 35.1, cw = 6.2, c1 = c0 + 9 * cw, e = L - c1 - 25.6;
    stretch(0, 2, 5.85, { z: .45, m0: 1, door: i => i === 0, caps: true, roof: false }); stretch(11.7, 4, 5.85, { bow: () => true, dorm: [17.55, 23.4, 29.25] });
    stretch(c0, 3, cw, { z: 1, caps: true, bow: i => i === 1, door: i => i === 1, dorm: [c0 + 3.1, c0 + 9.3, c0 + 15.5] }); stretch(c0 + 3 * cw, 3, cw, { z: 1.25, caps: true, grand: true, door: () => true, dorm: [] }); stretch(c0 + 6 * cw, 3, cw, { z: 1, caps: true, bow: i => i === 1, door: i => i === 1, dorm: [c0 + 40.3, c0 + 46.5, c0 + 52.7] });
    stretch(c1, 4, 6.4, { bow: () => true, dorm: [c1 + 6.4, c1 + 12.8, c1 + 19.2] }); stretch(L - e, 2, e / 2, { z: .45, m1: 1, door: i => i === 1, caps: true, roof: false });
    // the great pediment: raking cornice, Britannia and her company in relief
    const mid = c0 + 4.5 * cw, w = cw * 1.5 + .55, z = 1.3, y = Y5 + .8, h = 4.3; bx('stone', mid - w, mid + w, y - .02, y + .25, z - 4, z + .3, TL, near ? 'flrt' : 'f'); quad('stone', [mid + w - .1, y + .2, z - .15], [mid, y + h + .15, z - .15], [mid - w + .1, y + .2, z - .15], [mid - w + .1, y + .2, z - .15], TC, .92);
    for (const s of [-1, 1]) { const p = [mid + s * w, y + .25], t = [mid, y + h], u = [0, .62], q = (o, zz, r) => [o[0], o[1] + (r ? u[1] : 0), zz]; const [l, r] = s < 0 ? [p, t] : [t, p]; quad('stone', q(l, z + .5), q(r, z + .5), q(r, z + .5, 1), q(l, z + .5, 1), TL); quad('stone', q(l, z + .5, 1), q(r, z + .5, 1), q(r, z - 4, 1), q(l, z - 4, 1), TL, 1.05); if (far) quad('glow', q(l, z + .52), q(r, z + .52), [r[0], r[1] + .11, z + .52], [l[0], l[1] + .11, z + .52], 0x6e4826); if (near) { quad('stone', q(l, z - .2), q(r, z - .2), q(r, z + .5), q(l, z + .5), TL, .66); bulbs([l[0], l[1] + .34, z + .5], [r[0], r[1] + .34, z + .5], .55); const n = 20; for (let i = 0; i < n; i++) { const f = (i + .5) / n, x = l[0] + (r[0] - l[0]) * f, yy = l[1] + (r[1] - l[1]) * f; bx('stone', x - .12, x + .12, yy - .3, yy + .1, z - .15, z + .3, TL, 'flrb'); } } }
    if (near) { const zz = z - .1, SK = 0xd0ab8d, limb = (a, b, t) => add('stone', k.rod(a, b, t, SK, t * .75, 5));
      const fig = (x, b, s, lean, arm) => at(x, b, zz, 0, () => within(new THREE.Matrix4().makeRotationZ(lean), () => { const g = k.lathe([[0, 0], [.52, 0], [.44, .35], [.27, .95], [.2, 1.18], [.29, 1.5], [.26, 1.66], [.09, 1.8], [0, 1.82]].map(p => [p[0] * s, p[1] * s]), SK, 9); g.scale(1, 1, .55); add('stone', g); blob('stone', 0, 1.98 * s, .08, .125 * s, .165 * s, .13 * s, SK); for (const [d, u, o] of arm) { limb([d * .24 * s, 1.56 * s, .1], [d * (.24 + u * .5) * s, (1.56 + o * .5 - .1) * s, .22], .075 * s); limb([d * (.24 + u * .5) * s, (1.56 + o * .5 - .1) * s, .22], [d * (.24 + u) * s, (1.56 + o) * s, .2], .062 * s); } }));
      const recline = (x, s, d) => { const b = y + .28; limb([x, b + .34 * s, zz + .1], [x - d * .62 * s, b + 1.0 * s, zz + .12], .24 * s); blob('stone', x - d * .74 * s, b + 1.3 * s, zz + .14, .14 * s, .18 * s, .14 * s, SK); limb([x, b + .3 * s, zz + .14], [x + d * .85 * s, b + .52 * s, zz + .22], .19 * s); limb([x + d * .85 * s, b + .52 * s, zz + .22], [x + d * 1.5 * s, b + .1, zz + .16], .13 * s); limb([x - d * .5 * s, b + .85 * s, zz + .2], [x - d * 1.05 * s, b + .5 * s, zz + .2], .075 * s); };
      fig(mid, y + .5, 1.34, 0, [[-1, .55, -.35], [1, .6, .15]]); blob('stone', mid, y + 3.45, zz + .06, .1, .2, .24, SK); add('stone', k.rod([mid + 1.12, y + .4, zz + .2], [mid + 1.12, y + 2.95, zz + .2], .045, SK)); bx('stone', mid - 1.3, mid + 1.3, y + .2, y + .55, z - .2, z + .25, TL); blob('stone', mid - .85, y + 1.2, zz + .16, .44, .56, .1, SK);
      for (const s of [-1, 1]) { fig(mid + s * 2.15, y + .25, 1.12, s * .1, [[-s, .55, .1], [s, .3, -.6]]); fig(mid + s * 3.45, y + .25, .88, s * .16, [[-s, .55, .2], [s, .35, -.5]]); recline(mid + s * 4.85, .9, s); for (let i = 0; i < 6; i++) blob('stone', mid + s * (6.5 + i * .3), y + .52 - i * .035, zz + .1 + i % 2 * .06, .2, .19 - i * .015, .16, SK); } }
    bx('stone', mid - w + .3, mid - w + 1.5, y, y + 1.6, z - .6, z + .2, TL); bx('stone', mid + w - 1.5, mid + w - .3, y, y + 1.6, z - .6, z + .2, TL);
    // the copper roof behind the pediment, then the dome on its drum
    for (const s of [-1, 1]) bx('stone', mid + s * w - .02, mid + s * w + .02, Y5, RT, -4, .5, TC, s < 0 ? 'l' : 'r'); at(mid, 0, -6.2, 0, dome);
    // corner pavilions: a square attic carrying the turret
for (const [x, w, d] of [[5.3, 10, -1], [L - 5.5, 10.4, 1]]) { const a = x - w / 2, b = x + w / 2, T = 32.6; bx('stone', a, b, Y5 + .8, T - .4, -w + .1, -.3, TC, 'f'); prof('stone', a, b, [[0, T - .7], [.12, T - .6], [.4, T - .5], [.44, T - .15], [0, T]], TL, { z: -.3, m0: 1, m1: 1 }); const t = w - .4; at(d < 0 ? a - .106 * t : b, 0, d < 0 ? -.3 - .994 * t : -.3, d < 0 ? -1.4646 : 1.7264, () => { rect('stone', 0, t, Y5 + .7, T - .4, 0, TC); prof('stone', 0, w - .4, [[0, T - .7], [.12, T - .6], [.4, T - .5], [.44, T - .15], [0, T]], TL, { m0: 1, m1: 1 }); if (near) bulbs([-.4, T - .32, .45], [w, T - .32, .45]); lights(w / 2 - .2, 0); }); if (near) bulbs([a - .4, T - .32, .16], [b + .4, T - .32, .16]); lights(x, -.3); quad('plain', [a, T, -.3], [b, T, -.3], [b - (d > 0 ? .155 * t : 0), T, -w], [a - (d < 0 ? .106 * t : 0), T, -w], 0x7d7a73); at(x, 0, -w / 2 - .1, 0, () => cupola(3.1, T + .7, 4.4)); }
    function lights(x, z) { for (const f of [-3.1, 0, 3.1]) { win(x + f - .75, x + f + .75, 29.5, 31.3, z + .04, 2, 2); if (near) hood('stone', x + f, 1.6, 31.25, .25, .17, z, .12, TL); } }
  });
  // ---------- the sides: the same order, drawn more simply
  const turn = i => { const a = P[(i + P.length - 1) % P.length], b = P[i], c = P[(i + 1) % P.length], t = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); return Math.tan(-Math.atan2(Math.sin(t), Math.cos(t)) / 2); };
  const side = (i, n, o = {}) => wall(P[i], P[(i + 1) % P.length], L => stretch(0, n, L / n, { q: 1, m0: turn(i), m1: turn((i + 1) % P.length), ...o }));
  side(1, 8, { bow: i => i % 2 === 1, door: i => i === 5 }); side(2, 7, { bow: i => i % 2 === 1 }); side(3, 3); side(4, 2, { door: i => i === 0 }); side(5, 2); side(6, 6, { bow: i => i % 2 === 1 }); side(10, 18, { bow: i => i % 3 === 1, door: i => i === 4 || i === 12 });
  // ---------- Basil Street, 1930: brown terracotta over black granite, tall bronze windows in threes
  function basil(i, n) { wall(P[i], P[i + 1], L => { const w = L / n, q = far ? 0 : 1, H = 26.4; for (let b = 0; b < n; b++) { const a = b * w, e = a + w; ground(a, e, 0, q, b === (n >> 1), true); const l = a + .85, r = e - .85; rect('stone', a, l, 5.3, H, 0, BR); rect('stone', r, e, 5.3, H, 0, BR); rect('stone', l, r, 5.3, 6.6, 0, BR); rect('stone', l, r, 22.6, H, 0, BR); rect(near ? 'metal' : 'window', l, r, 6.6, 22.6, -.45, near ? BRONZE : GLASS); if (near) { reveal('stone', l, r, 6.6, 22.6, 0, .45, BR);
        for (let f = 0; f < 4; f++) { const y = 6.8 + f * 4; for (let j = 0; j < 3; j++) { const s = (r - l) / 3; win(l + j * s + .08, l + (j + 1) * s - .08, y, y + 2.75, -.41, 1, 3, BRONZE, .06, 'metal'); } if (f < 3) { rect('stone', l + .1, r - .1, y + 2.95, y + 3.7, -.38, BL); for (const s of [-1, 1]) blob('stone', (l + r) / 2 + s * w * .17, y + 3.3, -.36, .55, .2, .08, BR); } } } }
      for (let b = 0; b <= n; b++) { const c = b * w + (b ? b === n ? -.6 : 0 : .6); bx('stone', c - .55, c + .55, 6, 23, 0, .4, BL, 'flr'); if (near) { if (b % 3 !== 1) for (let j = 0; j < 4; j++) rect('stone', c - .42 + j * .23, c - .29 + j * .23, 7, 21.6, .406, BL, .62); bx('stone', c - .68, c + .68, 22, 23, 0, .56, BL, 'flrb'); bx('stone', c - .65, c + .65, 5.8, 6.4, 0, .5, BL); } }
      const m = { m0: turn(i), m1: turn(i + 1) }; prof('stone', 0, L, [[.02, 5.2], [.3, 5.3], [.32, 5.7], [0, 5.8]], BL, m); prof('stone', 0, L, [[.42, 23], [.46, 24.4], [.95, 24.6], [1, 25.1], [.1, 25.3], [.06, 27.4], [.2, 27.5], [.2, 27.8], [-.4, 27.9]], BL, m); quad('stone', [0, 27.88, -.4], [L, 27.88, -.4], [L, 27.88, -4], [0, 27.88, -4], BR); bx('plain', 2, L - 2, 27.8, RT, -8, -3.6, BL, 'flrt'); if (near) bulbs([0, 24.85, 1], [L, 24.85, 1], 1); }); }
  basil(7, 9); basil(8, 5);
  wall(P[9], P[10], L => stretch(0, 1, L, { q: 1, m0: turn(9), m1: turn(10), door: () => true, dorm: [] }));
  for (const [x, z, a] of [[70.6, 90.4, .5], [106, 13.6, 1.4]]) at(x, 0, z, a, () => cupola(2.6, 30.4, 3.8, 1));
  // ---------- roof: a flat deck inside the slopes, with the plant and skylights of a big shop
  const inset = d => P.map((b, i) => { const a = P[(i + P.length - 1) % P.length], c = P[(i + 1) % P.length], n = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; }, [e, f] = [n(a, b), n(b, c)], m = 1 + e[0] * f[0] + e[1] * f[1]; return [b[0] - (e[0] + f[0]) / m * d, b[1] - (e[1] + f[1]) / m * d]; });
  add('plain', k.prism(inset(1.5), .02, Y5 + .7, 0x2a2622));
  const deck = new THREE.ShapeGeometry(new THREE.Shape(inset(3.1).map(p => new THREE.Vector2(p[0], -p[1])))); deck.rotateX(-PI / 2); add('plain', k.paint(deck, 0x7d7a73, 0, RT, 0));
  at(26, 0, 22, .745, () => { for (const [x, z, w, d, h] of [[0, 0, 34, 14, 3.4], [-30, 6, 14, 18, 2.4], [28, -14, 16, 10, 2.8], [30, 14, 12, 12, 4], [-6, 28, 26, 8, 2.2], [-4, -24, 22, 7, 2]]) add('plain', k.box(w, h, d, 0x98938a, x, RT + h / 2, z)); if (near) for (let i = 0; i < 9; i++) add('metal', k.box(1.8, 1.2, 1.4, 0x7d8285, -14 + i * 3.4, RT + 4, 1 + i % 2 * 3)); });
  // ---------- finish
  const parts = {}, geo = o => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); g.computeVertexNormals(); return g; };
  delete S.shop; delete S.awn; for (const s of new Set([...Object.keys(S), ...Object.keys(G)])) parts[s] = [S[s] ? geo(S[s]) : [], G[s] || []].flat();
  // six window sets, painted once: a lit back wall, plinths, figures and parcels
  const sets = decal(geo(shop), 2048, 1024, (c, W, H) => { for (let n = 0; n < 8; n++) { const w = W / 4, h = H / 2, y = h * .88; c.save(); c.translate(n % 4 * w, n > 3 ? 0 : h); c.beginPath(); c.rect(0, 0, w, h); c.clip(); const lobby = n > 5, hue = ['#4a2220', '#6b5532', '#23392f', '#4a3a3c', '#5e4a40', '#3a4040', '#7a6240', '#6d5638'][n], g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a1410'); g.addColorStop(.3, hue); g.addColorStop(.85, hue); g.addColorStop(1, '#0d0a08'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (lobby) { for (let i = 0; i < 6; i++) { const s = .16 * i; c.strokeStyle = `rgba(255,214,150,${.12 + i * .05})`; c.lineWidth = 5; c.strokeRect(w * (.06 + s * .42), h * (.05 + s * .32), w * (.88 - s * .84), h * (.83 - s * .4)); } for (const [x, u, r] of [[.5, .3, 30], [.3, .2, 20], [.7, .2, 20]]) { const l = c.createRadialGradient(w * x, h * u, 2, w * x, h * u, r * 3); l.addColorStop(0, '#fff0cc'); l.addColorStop(.25, 'rgba(255,214,140,.7)'); l.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = l; c.fillRect(0, 0, w, h * .7); } c.fillStyle = '#1c1511'; for (let i = 0; i < 5; i++) { const x = w * (.18 + hash(n, i) * .64), s = .7 + hash(i, n) * .35, t = h * .84; c.beginPath(); c.ellipse(x, t - 128 * s, 9 * s, 12 * s, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 19 * s, t - 108 * s); c.quadraticCurveTo(x, t - 122 * s, x + 19 * s, t - 108 * s); c.lineTo(x + 13 * s, t); c.lineTo(x - 13 * s, t); c.fill(); } c.restore(); continue; }
      const glow = c.createRadialGradient(w / 2, h * .5, 10, w / 2, h * .5, w * .55); glow.addColorStop(0, 'rgba(255,222,165,.55)'); glow.addColorStop(1, 'rgba(255,210,150,0)'); c.fillStyle = glow; c.fillRect(0, 0, w, h);
      c.globalAlpha = .28; for (let i = 0; i < 9; i++) { const x = i * w / 8; c.fillStyle = i % 2 ? '#000' : '#e8c890'; c.fillRect(x - (n % 2 ? 2 : 14), h * .1, n % 2 ? 4 : 28, y - h * .1); } c.globalAlpha = 1;       // folds or panelling behind
      if (n % 3 === 1) { c.strokeStyle = 'rgba(226,190,120,.7)'; c.lineWidth = 7; for (const x of [.27, .73]) { c.beginPath(); c.arc(w * x, h * .42, 62, 0, 7); c.stroke(); } }
      for (let i = 0; i < 7; i++) { const x = w * (.08 + i * .14); c.fillStyle = '#ffeccb'; c.beginPath(); c.arc(x, 16, 5, 0, 7); c.fill(); }
      c.fillStyle = '#1b1410'; c.fillRect(0, y, w, h - y); c.fillStyle = 'rgba(255,220,160,.35)'; c.fillRect(0, y, w, 3);
      const cast = [['f', 'p', 'f', 'b'], ['b', 'f', 'f', 'p'], ['p', 'f', 'b', 'f'], ['f', 'f', 'p', 'b'], ['b', 'p', 'f', 'p'], ['f', 'b', 'p', 'f']][n]; cast.forEach((kind, i) => { const x = w * (.15 + i * .235 + (hash(n, i) - .5) * .05);
        if (kind === 'p') { let t = y; for (let j = 0; j < 3; j++) { const s = 64 - j * 17, q = 34 - j * 5, o = (hash(i, j) - .5) * 12; t -= q; c.fillStyle = ['#7c2a28', '#234434', '#b59d6c', '#cfc4ae'][(j + n + i) % 4]; c.fillRect(x - s / 2 + o, t, s, q); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + s / 4 + o, t, s / 4, q); c.fillStyle = '#c09a4e'; c.fillRect(x - 3 + o, t, 6, q); } }
        else if (kind === 'b') { c.fillStyle = '#2b211a'; c.fillRect(x - 24, y - 92, 48, 92); c.fillStyle = 'rgba(255,225,170,.4)'; c.fillRect(x - 28, y - 96, 56, 5); c.fillStyle = ['#5a3420', '#1f1b1c', '#7c2a28'][(n + i) % 3]; c.beginPath(); c.roundRect(x - 21, y - 128, 42, 31, 6); c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = 4; c.beginPath(); c.arc(x, y - 128, 12, PI, 0); c.stroke(); c.fillStyle = '#c9a55a'; c.fillRect(x - 4, y - 118, 8, 5); }
        else { const d = ['#c9bfae', '#201d20', '#6d2427', '#8f7440', '#2c4438', '#a58c84'][(n * 2 + i) % 6], l = c.createLinearGradient(x - 24, 0, x + 24, 0); l.addColorStop(0, d); l.addColorStop(.45, d); l.addColorStop(1, '#0c0a0a'); c.fillStyle = l; c.beginPath(); c.moveTo(x - 17, y - 196); c.quadraticCurveTo(x, y - 206, x + 17, y - 196); c.quadraticCurveTo(x + 9, y - 160, x + 11, y - 146); c.quadraticCurveTo(x + 26, y - 90, x + 24, y - 44); c.lineTo(x - 24, y - 44); c.quadraticCurveTo(x - 25, y - 95, x - 11, y - 146); c.quadraticCurveTo(x - 9, y - 160, x - 17, y - 196); c.fill(); c.strokeStyle = '#a8927c'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 18, y - 192); c.lineTo(x - 26, y - 150); c.lineTo(x - 13, y - 122); c.moveTo(x + 18, y - 192); c.lineTo(x + 25, y - 146); c.lineTo(x + 27, y - 112); c.moveTo(x - 7, y - 44); c.lineTo(x - 7, y - 4); c.moveTo(x + 7, y - 44); c.lineTo(x + 8, y - 4); c.stroke(); c.fillStyle = '#b09a84'; c.beginPath(); c.ellipse(x, y - 219, 9, 13, 0, 0, 7); c.fill(); c.fillRect(x - 3, y - 210, 6, 14); } });
      c.restore(); } }, { glow: 2.2, shiny: true, rough: .1, key: 'harrods-sets' });
  const blinds = decal(geo(awn), 512, 256, (c, W, H) => { c.fillStyle = '#1d3a2a'; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(0, 0, 0, H / 2); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); c.fillStyle = g; c.fillRect(0, 0, W, H / 2); c.strokeStyle = 'rgba(0,0,0,.16)'; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(i * W / 6, 0); c.lineTo(i * W / 6, H / 2); c.stroke(); } c.fillStyle = '#c9a55a'; c.fillRect(0, H * .535, W, 4); c.fillRect(0, H - 9, W, 4); c.font = `600 74px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(W / 2, H * .77); c.scale(.62, 1); c.letterSpacing = '14px'; c.fillText('HARRODS', 0, 3); c.restore(); }, { rough: .9, key: 'harrods-blinds' });
  return { parts, extra: [sets, blinds] };
}
