// The Piccadilly front of the grocer's at number 181: eau-de-nil shopfront with six bow windows, red brick and white sashes above,
// and high over the door the 1964 clock, whose two gentlemen, one in green and one in red, turn to each other and bow.
// Everything is drawn in a "wall frame": x runs to the viewer's right along the wall, y up, z out towards the street.
export const meta = {
  id: 'fortnum_clock', name: 'The bowing clock, Piccadilly',
  about: 'Made in 1964. On the hour the two founders of the shop, each four feet tall, come out and bow to one another.',
  kind: 'landmark', at: [51.5083, -0.1385],
  solid: [[[27.2, -23.6], [26.78, -24.46], [-3.7, -9.4], [-5.2, -5.2], [-4.4, -5], [-3.2, -8.6]]],
  demo: {},
};
const A = [27.2, -23.6], B = [-3.2, -8.6], C = [-4.4, -5]; // east end, corner, end of the splayed corner
const EAU = 0x9fb59f, PALE = 0xbccdbb, DEEP = 0x7d9784, DARK = 0x2f5049, STONE = 0xcfc8b6, STONE2 = 0xc3bcaa, BRICK = 0x8f6150, WHITE = 0xe6e3d8, GOLD = 0xe0ac45, IRON = 0x17191a;

export function build(k, detail) {
  const far = !!detail, near = !far, { THREE, box, cyl, lathe, rod, tube, capsule, plate, prism, skin, put, archPts, card, merge, hash, mirror } = k;
  // coarser than the kit's own: there are hundreds of small gilt balls and rings here
  const ball = (r, hex, ...p) => k.paint(new THREE.SphereGeometry(r, r > .06 ? 14 : 7, r > .06 ? 10 : 5), hex, ...p), torus = (R, r, hex, ...p) => k.paint(new THREE.TorusGeometry(R, r, 4, R > .1 ? 28 : 12), hex, ...p);
  const parts = {}, glowCards = [];
  const frame = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx); return { L, ry, a, m: new THREE.Matrix4().makeRotationY(ry).setPosition(a[0], 0, a[1]) }; };
  const F1 = frame(A, B), F2 = frame(B, C), L = F1.L, N = 7, BAY = L / N, MID = L / 2; let fr = F1;
  const add = (slot, ...g) => { for (const q of g.flat(4)) { const n = q.index ? q.toNonIndexed() : q; n.applyMatrix4(fr.m); (parts[slot] ||= []).push(n); } };
  const bx = (slot, x0, x1, y0, y1, z0, z1, hex) => add(slot, box(x1 - x0, y1 - y0, z1 - z0, hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const at = (x, y, z, g, ry = 0, s = 1) => put([g].flat(4), { at: [x, y, z], rot: [0, ry, 0], scale: s });
  // --- a moulding that runs along the whole front and round the splayed corner, properly mitred
  const nrm = f => [Math.sin(f.ry), Math.cos(f.ry)], n1 = nrm(F1), n2 = nrm(F2), mit = [(n1[0] + n2[0]) / (1 + n1[0] * n2[0] + n1[1] * n2[1]), (n1[1] + n2[1]) / (1 + n1[0] * n2[0] + n1[1] * n2[1])];
  const line = d => [[A[0] + n1[0] * d, A[1] + n1[1] * d], [B[0] + mit[0] * d, B[1] + mit[1] * d], [C[0] + n2[0] * d, C[1] + n2[1] * d]];
  const band = (slot, y0, y1, d, hex, d0 = 0) => (parts[slot] ||= []).push(prism([...line(d), ...line(d0).reverse()], y0, y1, hex));
  const TAN = Math.tan((F2.ry - F1.ry + Math.PI * 4) % (Math.PI * 2) > Math.PI ? .4 : .4); // half the turn at the corner, about 22 degrees
  const both = f => { fr = F1; f(F1.L, 0); fr = F2; f(F2.L, 1); fr = F1; };
  const poly = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const T = .34; // how far the new masonry stands in front of the building behind
  // --- canvases: 0 dial, 1 shop interior, 2 number
  const uv = (g, u0, v0, u1, v1) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, u0 + a.getX(i) * (u1 - u0), v0 + a.getY(i) * (v1 - v0)); return g; };
  const paste = (list, g) => { g.applyMatrix4(fr.m); list.push(g); };

  // ================= upper floors: red brick, white sashes, one window to a bay, as on the real front
  const cx = i => (i + .5) * BAY;
  function sash(x, y, w, h, z = .2, nx = 3, ny = 4) { // painted sash window, nearly flush with the brick
    bx('window', x - w / 2, x + w / 2, y, y + h, z - .06, z - .03, 0x39464a); const F = .1;
    for (const s of [-1, 1]) bx('paint', x + s * (w / 2 - F / 2) - F / 2, x + s * (w / 2 - F / 2) + F / 2, y, y + h, z - .03, z + .08, WHITE);
    bx('paint', x - w / 2, x + w / 2, y, y + .11, z - .03, z + .07, WHITE); bx('paint', x - w / 2, x + w / 2, y + h - .1, y + h, z - .03, z + .08, WHITE); bx('paint', x - w / 2, x + w / 2, y + h / 2 - .035, y + h / 2 + .035, z - .03, z + .06, WHITE); if (far) return;
    for (let i = 1; i < nx; i++) bx('paint', x - w / 2 + w * i / nx - .017, x - w / 2 + w * i / nx + .017, y, y + h, z - .03, z + .02, WHITE);
    for (let j = 1; j < ny; j++) if (j * 2 !== ny) bx('paint', x - w / 2, x + w / 2, y + h * j / ny - .017, y + h * j / ny + .017, z - .03, z + .02, WHITE);
  }
  function dress(x, y, w, h) { // stone sill, gauged brick arch, stone keystone
    const S = hash(Math.round(x * 7), y) > .5 ? STONE : STONE2; bx('plain', x - w / 2 - .16, x + w / 2 + .16, y - .17, y, .1, T + .13, S); if (far) return;
    add('brick', at(x, y + h, T, plate([[-w / 2, 0], [w / 2, 0], [w / 2 + .2, .42], [-w / 2 - .2, .42]], .03, 0xa0644e))); add('plain', at(x, y + h, T + .03, plate([[-.13, -.02], [.13, -.02], [.2, .56], [-.2, .56]], .14, STONE)));
  }
  const WW = 1.56, rows = [[5.6, 2.1], [8.95, 2.85], [13.3, 2.25], [16.6, 2.0]], AED = [1, 5];
  both((W, side) => {
    const xs = side ? [W / 2] : Array.from({ length: N }, (_, i) => cx(i)), e0 = side ? -T * TAN : 0, e1 = side ? W : W + T * TAN;
    const holes = xs.flatMap((x, i) => rows.map(([y, h], r) => !side && i === 3 && r === 1 ? null : [x, y, h, !side && r === 1 && AED.includes(i)]).filter(Boolean)); // the clock takes the place of the middle window
    add('brick', at(0, 0, T / 2, plate(poly(e0, e1, 4.9, 20.1), T, BRICK, holes.map(([x, y, h]) => poly(x - WW / 2, x + WW / 2, y, y + h))))); for (const [x, y, h, a] of holes) { sash(x, y, WW, h); if (!a) dress(x, y, WW, h); }
    // attic
    add('brick', at(0, 0, T / 2 - .04, plate(poly(e0, e1, 20.7, 23.7), T - .08, 0x8c5f4f, xs.map(x => poly(x - WW / 2, x + WW / 2, 21.35, 22.95))))); for (const x of xs) { sash(x, 21.35, WW, 1.6, .16); bx('plain', x - WW / 2 - .14, x + WW / 2 + .14, 21.2, 21.35, .1, T + .1, STONE2); bx('plain', x - WW / 2 - .14, x + WW / 2 + .14, 22.95, 23.12, .1, T + .02, STONE2); }
    // stone quoins at the ends only
    for (const [x, d] of side ? [[e0, 1], [W, -1]] : [[0, 1], [e1, -1]]) { const n = far ? 1 : 30, h = 15 / n; for (let i = 0; i < n; i++) { const q = far ? .5 : i % 2 ? .62 : .4; bx('plain', Math.min(x, x + d * q), Math.max(x, x + d * q), 5 + i * h + (far ? 0 : .012), 5 + (i + 1) * h - (far ? 0 : .012), .1, T + .06, i % 3 ? STONE : STONE2); } bx('plain', Math.min(x, x + d * .5), Math.max(x, x + d * .5), 20.7, 23.6, .1, T + .05, STONE2); }
    // slate mansard, close against the building, with dormers
    add('roof', skin([[[e0, 23.95, .5], [e1, 23.95, .5]], [[e0, 27.15, .12], [e1, 27.15, .12]]], 0x5a6168, { smooth: false }));
    for (const x of xs) { bx('roof', x - .78, x + .78, 24.1, 26.15, .05, .62, 0x7d8489); bx('window', x - .55, x + .55, 24.35, 25.95, .62, .63, 0x39464a); add('plain', at(x, 26.15, .5, plate([[-.95, 0], [.95, 0], [0, .5]], .5, STONE))); if (near) { for (const s of [-1, 1]) bx('paint', x + s * .62 - .09, x + s * .62 + .09, 24.2, 26.1, .6, .7, WHITE); for (const y of [24.3, 25.14, 26]) bx('paint', x - .58, x + .58, y - .05, y + .05, .6, .69, WHITE); bx('paint', x - .02, x + .02, 24.3, 26, .62, .66, WHITE); } }
    // teeth under the cornices
    if (near) { const run = (y0, y1, z0, z1, wd, gap, hex, slot = 'plain') => { const n = Math.floor(W / gap); for (let i = 0; i < n; i++) { const x = (i + .5) * W / n; bx(slot, x - wd / 2, x + wd / 2, y0, y1, z0, z1, hex); } }; run(20.16, 20.38, .3, .82, .2, .62, STONE2); run(4.62, 4.72, .4, .58, .11, .26, PALE, 'paint'); }
  });
  band('plain', 8.22, 8.36, T + .1, STONE2); band('plain', 8.36, 8.52, T + .2, STONE); band('plain', 8.52, 8.6, T + .28, STONE2); band('roof', 8.6, 8.63, T + .27, 0x7d8489);
  band('plain', 19.95, 20.16, T + .12, STONE); band('plain', 20.38, 20.52, .92, STONE); band('plain', 20.52, 20.72, 1.02, STONE2); band('plain', 23.55, 23.7, .44, STONE); band('plain', 23.7, 23.95, .62, STONE2); band('roof', 27.1, 27.28, .24, 0x8a9094, -.25);
  for (const i of AED) { // two windows framed by Corinthian columns, a pediment and a balcony
    const x = cx(i), y = 8.95; bx('plain', x - 1.5, x + 1.5, 8.6, 8.95, .1, T + .62, STONE); bx('plain', x - 1.56, x + 1.56, 8.87, 8.95, .1, T + .68, STONE2);
    for (const s of [-1, 1]) { bx('plain', x + s * 1.1 - .3, x + s * 1.1 + .3, y, 12.0, .1, T + .06, STONE2); add('plain', at(x + s * 1.1, y, T + .27, far ? [cyl(.15, .17, 3.05, STONE, 6, 0, 1.52, 0)] : [k.column(3.05, .17, STONE, 'corinthian', 12)])); }
    bx('plain', x - 1.42, x + 1.42, 12.0, 12.16, .1, T + .46, STONE); bx('plain', x - 1.38, x + 1.38, 12.16, 12.34, .1, T + .42, STONE2); bx('plain', x - 1.52, x + 1.52, 12.34, 12.44, .1, T + .6, STONE); bx('plain', x - .82, x + .82, 11.8, 12.0, .1, T + .05, STONE); add('plain', at(x, 12.44, T + .22, k.pediment(2.9, .5, .7, STONE, STONE2)));
    if (near) { const zz = T + .6; for (let j = 0; j <= 14; j++) { const q = x - 1.45 + 2.9 * j / 14; bx('paint', q - .014, q + .014, y, y + .7, zz - .014, zz + .014, IRON); if (j % 2 === 0) add('gold', ball(.035, GOLD, q, y + .76, zz)); } for (const v of [.06, .67]) bx('paint', x - 1.46, x + 1.46, y + v, y + v + .035, zz - .02, zz + .02, IRON); for (const s of [-1, 1]) bx('paint', x + s * 1.45 - .02, x + s * 1.45 + .02, y + .67, y + .705, T, zz, IRON); }
  }

  // ================= the shopfront
  band('paint', 4.05, 4.62, .42, EAU); band('paint', 4.62, 4.74, .4, EAU); band('paint', 4.74, 4.84, .66, PALE); band('paint', 4.84, 4.93, .74, EAU); band('roof', 4.93, 4.98, .76, 0x8a9094); band('gold', 4.12, 4.145, .435, GOLD, .3); band('gold', 4.53, 4.555, .435, GOLD, .3); band('gold', 4.825, 4.85, .7, GOLD, .5);
  band('paint', 0, .3, .2, 0x1d2523); // black granite kerb
  const SB = 11; // glazing divisions of a bow
  function bow(x, W, s, theme) { // chord half-width W at z0, standing out by s
    const z0 = .16, R = (W * W + s * s) / (2 * s), am = Math.asin(W / R), n = far ? 5 : SB, P = (u, o = 0) => { const a = u * am; return [x + (R + o) * Math.sin(a), z0 + s - R + (R + o) * Math.cos(a)]; }, us = Array.from({ length: n + 1 }, (_, i) => i / n * 2 - 1);
    const slab = (slot, y0, y1, o, hex) => { const q = us.map(u => P(u, o)); q[0][1] = Math.max(.02, q[0][1]); add(slot, prism([...q, [x + W + o * .6, .02], [x - W - o * .6, .02]], y0, y1, hex)); };
    slab('paint', 0, .12, .05, 0x1d2523); slab('paint', .12, .6, 0, EAU); slab('paint', .6, .7, .07, PALE); slab('paint', 3.5, 3.62, .05, PALE); slab('paint', 3.62, 3.82, .02, EAU); slab('paint', 3.82, 3.94, .13, PALE); if (near) slab('gold', 3.625, 3.65, .045, GOLD);
    // leaded hood, dying back into the fascia
    const top = us.map(u => [...P(u, .12)]); add('roof', skin([top.map(([a, b]) => [a, 3.94, b]), top.map(([a, b]) => [x + (a - x) * .97, 4.03, .3 + (b - .3) * .72]), top.map(([a]) => [x + (a - x) * .92, 4.09, .4])], 0x86a79b, { smooth: false }));
    add('clear', skin([us.map(u => { const p = P(u, -.03); return [p[0], .7, p[1]]; }), us.map(u => { const p = P(u, -.03); return [p[0], 3.5, p[1]]; })], 0xb8cfcc));
    const seg = (u0, u1, y, h, d, hex, o = 0) => { const a = P(u0, o), b = P(u1, o); add('paint', put(box(Math.hypot(b[0] - a[0], b[1] - a[1]) + .01, h, d, hex), { at: [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], rot: [0, (u0 + u1) / 2 * am, 0] })); };
    us.forEach((u, i) => { const p = P(u), big = i === 0 || i === n, wd = big ? .12 : .034; add('paint', put(box(wd, 2.8, big ? .12 : .055, PALE), { at: [p[0], 2.1, p[1]], rot: [0, u * am, 0] })); });
    for (let i = 0; i < n; i++) { const u0 = us[i], u1 = us[i + 1]; for (const y of far ? [2.78] : [1.22, 1.74, 2.26, 2.78]) seg(u0, u1, y, y === 2.78 ? .08 : .03, y === 2.78 ? .08 : .05, PALE); if (far) continue;
      const a = P(u0), b = P(u1), w = Math.hypot(b[0] - a[0], b[1] - a[1]); add('paint', put(plate([[-w / 2, 0], [w / 2, 0], [w / 2, .7], [-w / 2, .7]], .045, PALE, [archPts(w - .035, .62, 'round', 5).map(([p, q]) => [p, q + .01])]), { at: [(a[0] + b[0]) / 2, 2.81, (a[1] + b[1]) / 2], rot: [0, (u0 + u1) / 2 * am, 0] })); // round-headed top lights
      add('paint', put(box(w - .09, .31, .02, DEEP), { at: [(a[0] + b[0]) / 2, .36, (a[1] + b[1]) / 2 + .002], rot: [0, (u0 + u1) / 2 * am, 0] }), put(box(w - .15, .25, .03, EAU), { at: [(a[0] + b[0]) / 2, .36, (a[1] + b[1]) / 2 + .004], rot: [0, (u0 + u1) / 2 * am, 0] })); }
    paste(glowCards, uv(card(W * 2 - .1, 2.8, x, 2.1, .108), .5, 0, 1, .5)); bx('matte', x - W + .05, x + W - .05, .68, .72, .03, .3, 0xb9a27a);
    if (near) { for (const u of [-.6, -.2, .2, .6]) { const p = P(u, -.25); add('glow', cyl(.05, .07, .06, 0xffe0a8, 8, p[0], 3.46, p[1])); } display(x, W, theme); }
  }
  // --- what is in the windows: hampers, tea, cakes, sweets
  const TINS = [0x8fc3b4, 0xc9a24a, 0x7a2f45, 0x2e4d6b, 0xd98a76, 0xe9dcc0, 0x5c7f4f];
  const drum = (a, b, h, c, ...p) => k.paint(new THREE.CylinderGeometry(a, b, h, 9, 1, true), c, ...p);
  const caddy = (x, y, z, c, h = .26, r = .085) => [drum(r, r, h, c, x, y + h / 2, z), cyl(r * .5, r * 1.04, .035, GOLD, 9, x, y + h + .015, z), drum(r * 1.03, r * 1.03, h * .4, 0xf0e8d2, x, y + h * .5, z)];
  const hamper = (x, y, z, s = 1) => { const W = 0xa87a42, D = 0x7a5327, g = [box(.72, .4, .4, W, 0, .2, 0), box(.76, .05, .44, D, 0, .4, 0), box(.76, .04, .44, D, 0, .02, 0), put(box(.74, .05, .42, W), { at: [0, .6, -.2], rot: [-1.15, 0, 0] })]; for (let i = 0; i < 9; i++) g.push(box(.012, .36, .41, D, -.32 + i * .08, .2, 0)); for (let j = 1; j < 5; j++) g.push(box(.725, .01, .405, 0xc09a60, 0, j * .078, 0)); for (const q of [-.2, .2]) g.push(box(.05, .44, .43, 0x5a2f1c, q, .2, 0)); g.push(cyl(.02, .045, .42, 0x23402c, 8, -.2, .56, .02), cyl(.02, .045, .4, 0x5a1524, 8, -.08, .55, -.03), ...caddy(.08, .34, .04, TINS[0]), ...caddy(.26, .34, 0, TINS[4], .2), cyl(.026, .026, .09, GOLD, 8, -.2, .76, .02)); return put(g, { at: [x, y, z], scale: s }); };
  const cake = (x, y, z, c) => [cyl(.05, .15, .05, 0xf2efe6, 12, x, y + .02, z), cyl(.02, .02, .2, 0xf2efe6, 6, x, y + .12, z), cyl(.24, .24, .02, 0xf2efe6, 16, x, y + .23, z), cyl(.2, .2, .15, c, 16, x, y + .315, z), cyl(.13, .13, .13, 0xf6ece0, 14, x, y + .455, z), cyl(.07, .07, .11, c, 12, x, y + .57, z), ...Array.from({ length: 7 }, (_, i) => ball(.022, 0xa01c2c, x + Math.sin(i * .9) * .165, y + .405, z + Math.cos(i * .9) * .165)), ball(.035, 0xa01c2c, x, y + .65, z)];
  function display(x, W, theme) {
    const g = [], y = .72, z = .42; for (const s of [-1, 1]) { g.push(box(.8, .3, .3, 0xe8e0cc, x + s * 1.2, y + .15, .28), box(.5, .62, .2, 0xded5be, x + s * 1.42, y + .31, .2)); for (let i = 0; i < 4; i++) g.push(...caddy(x + s * (.9 + i * .2), y + .3, .32, TINS[(i + theme * 2 + (s > 0 ? 3 : 0)) % 7], .24)); for (let i = 0; i < 2; i++) g.push(...caddy(x + s * (1.3 + i * .22), y + .62, .2, TINS[(i + theme) % 7], .3)); }
    g.push(box(1.3, .24, .5, 0xe8e0cc, x, y + .12, .36));
    if (theme % 3 === 0) g.push(...hamper(x, y + .24, z, 1.25), ...caddy(x + .62, y, .66, TINS[1]), ...caddy(x - .62, y, .66, TINS[2]));
    else if (theme % 3 === 1) { let n = 0; for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - r; i++) g.push(...caddy(x + (i - (4 - r) / 2) * .23, y + .24 + r * .3, .4, TINS[(r * 2 + (n++ % 2)) % 7], .27, .1)); g.push(...hamper(x - .72, y, .5, .7)); }
    else { g.push(...cake(x, y + .3, .42, 0xe3a5a5), ...cake(x - .5, y + .1, .5, 0xa9cdb8), ...cake(x + .5, y + .1, .5, 0xe6d08a)); }
    add('matte', g);
  }
  const pil = (x, w = .52, z = .34) => { // panelled pilaster with a gilt capital
    bx('paint', x - w / 2, x + w / 2, .3, 4.05, .02, z, EAU); bx('paint', x - w / 2 - .05, x + w / 2 + .05, 0, .3, .02, z + .07, 0x1d2523); bx('paint', x - w / 2 - .04, x + w / 2 + .04, .3, .42, .02, z + .05, PALE); bx('paint', x - w / 2 - .06, x + w / 2 + .06, 3.93, 4.06, .02, z + .1, PALE); bx('gold', x - w / 2 - .02, x + w / 2 + .02, 3.72, 3.75, .1, z + .025, GOLD); if (far) return;
    add('paint', at(x, .6, z, plate(poly(-w / 2 + .07, w / 2 - .07, 0, 2.95), .03, PALE, [poly(-w / 2 + .1, w / 2 - .1, .03, 2.92)]))); bx('paint', x - w / 2 + .1, x + w / 2 - .1, .63, 3.52, z, z + .006, DEEP);
    add('gold', at(x, 3.84, z + .02, [torus(.05, .012, GOLD), ball(.026, GOLD), torus(.028, .01, GOLD, -.12), torus(.028, .01, GOLD, .12)]));
    // lantern on a bracket
    const lz = z + .3, ly = 3.02; add('gold', tube([[x, ly - .1, z], [x, ly + .3, z + .06], [x, ly + .42, z + .2], [x, ly + .3, lz]], .014, GOLD, 10, 5), cyl(.05, .05, .02, GOLD, 8, x, ly, z + .01, Math.PI / 2)); add('paint', cyl(.03, .12, .09, IRON, 6, x, ly + .22, lz), cyl(.07, .05, .03, IRON, 6, x, ly - .17, lz)); add('glow', cyl(.095, .062, .33, 0xffe2ac, 6, x, ly + .01, lz)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; add('paint', rod([x + Math.sin(a) * .066, ly - .16, lz + Math.cos(a) * .066], [x + Math.sin(a) * .1, ly + .18, lz + Math.cos(a) * .1], .008, IRON, .008, 4)); }
  };
  function door(x, w, n) { // polished doors under a fanlight
    const h = 2.5, o = w / 2 + .16; add('paint', at(x, 0, .2, plate(poly(-o - .5, o + .5, 0, 4.05), .32, EAU, [archPts(w, h + w / 2 + .12, 'round', 14).map(([a, b]) => [a, b + .001])])));
    add('paint', at(x, .001, .39, plate(archPts(w + .3, h + w / 2 + .27, 'round', 14), .07, PALE, [archPts(w, h + w / 2 + .12, 'round', 14).map(([a, b]) => [a, b + .001])]))); add('gold', at(x, .3, .43, plate(archPts(w + .1, h + w / 2 - .13, 'round', 14), .015, GOLD, [archPts(w + .04, h + w / 2 - .16, 'round', 14).map(([a, b]) => [a, b + .001])])));
    paste(glowCards, uv(card(w, h + w / 2, x, (h + w / 2) / 2 + .1, .108), .5, 0, 1, .5)); bx('plain', x - w / 2 - .2, x + w / 2 + .2, 0, .06, .05, .72, 0xb9b3a4);
    bx('paint', x - w / 2, x + w / 2, h, h + .12, .06, .26, PALE); bx('gold', x - w / 2, x + w / 2, h + .045, h + .075, .2, .27, GOLD);
    for (let i = 0; i < n; i++) { const lw = w / n, q = x - w / 2 + lw * (i + .5), M = 0x5b2a18; add('paint', at(q, .06, .13, plate(poly(-lw / 2 + .01, lw / 2 - .01, 0, h - .06), .07, M, [poly(-lw / 2 + .12, lw / 2 - .12, .75, h - .2)]))); add('clear', card(lw - .24, h - .95, q, .06 + .75 + (h - .95) / 2, .12)); bx('gold', q - lw / 2 + .05, q + lw / 2 - .05, .08, .3, .16, .175, GOLD); if (near) { bx('paint', q - lw / 2 + .12, q + lw / 2 - .12, .42, .68, .16, .185, 0x6d3520); const hx = q + (i % 2 ? -1 : 1) * (lw / 2 - .06); add('gold', rod([hx, .95, .23], [hx, 1.45, .23], .016, GOLD)); for (const y of [.97, 1.43]) add('gold', rod([hx, y, .15], [hx, y, .23], .012, GOLD)); for (const y of [1.35, 1.85]) bx('paint', q - lw / 2 + .12, q + lw / 2 - .12, y - .012, y + .012, .11, .15, M); } }
    if (near) { for (let i = 1; i < 8; i++) { const a = i / 8 * Math.PI, r = w / 2; add('paint', rod([x + Math.cos(a) * .25, h + .12 + Math.sin(a) * .25, .16], [x + Math.cos(a) * r, h + .12 + Math.sin(a) * r, .16], .017, PALE, .017, 4)); } add('gold', k.paint(new THREE.TorusGeometry(.25, .025, 5, 16, Math.PI), GOLD, x, h + .12, .17), k.paint(new THREE.TorusGeometry(w * .36, .018, 5, 20, Math.PI), GOLD, x, h + .12, .17)); }
  }
  for (let i = 0; i < N; i++) if (i !== 3) bow(cx(i), 1.98, .74, i > 3 ? i - 1 : i);
  bx('paint', 0, L, .3, 4.05, .0, .1, DEEP); door(cx(3), 2.1, 2); for (let i = 0; i <= N; i++) pil(i === 0 ? .27 : i === N ? L - .2 : i * BAY);
  if (near) for (const s of [-1, 1]) { const x = MID + s * 1.68; add('paint', at(x, 0, .72, [box(.42, .44, .42, EAU, 0, .24, 0), box(.47, .05, .47, PALE, 0, .46, 0), box(.46, .06, .46, DARK, 0, .03, 0)])); add('gold', at(x, 0, .72, [-1, 1].flatMap(a => [-1, 1].map(b => ball(.035, GOLD, a * .21, .52, b * .21))))); add('matte', cyl(.025, .03, .8, 0x5a4632, 7, x, .85, .72)); add('matte', k.shade(lathe([[0, -.33], [.2, -.27], [.32, -.1], [.34, .06], [.26, .24], [.12, .33], [0, .35]], 0x3f6a34, 14, x, 1.45, .72), (a, b, c, q) => q.multiplyScalar(.75 + hash(Math.round(a * 30), Math.round(b * 30 + c * 17)) * .5))); }
  fr = F2; bx('paint', -.05, F2.L, .3, 4.05, 0, .1, DEEP); door(F2.L / 2, 1.7, 2); pil(.2, .4); pil(F2.L - .22, .4); fr = F1;

  // ================= the clock, after photographs: two deep pavilions on gilded acanthus brackets, each with its own side dial, and the great dial slung between them
  const X = MID, FY = 10.1, PX = 1.46, HW = .52, ZF = 1.5, DY = FY + 1.42, DR = .56, ZD = 1.06, SY = FY + .98, SZ = .96, SR = .35, WH = 0xe9e7de;
  const oval = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * Math.PI * 2));
  // an acanthus leaf: a ribbon with lobed edges and a raised midrib along a curve; side = the direction of its width
  function leaf(slot, pts, w, hex, side = [1, 0, 0], lobes = 5, th = .16) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n = far ? 4 : lobes * 3, S = new THREE.Vector3(...side), out = [];
    for (let i = 0; i <= n; i++) { const t = i / n, P = c.getPoint(t), Tn = c.getTangent(t), s = S.clone().addScaledVector(Tn, -S.dot(Tn)).normalize(), nn = Tn.clone().cross(s), env = Math.sin(Math.PI * Math.min(1, .16 + t * .84)) ** .7, q = w * Math.max(.04, env * (far ? .85 : [.62, 1.05, .9][i % 3])), h = w * th * Math.max(.15, env); out.push([[s, q], [nn, h], [s, -q], [nn, -h * .5]].map(([v, m]) => P.clone().addScaledVector(v, m).toArray())); }
    add(slot, skin(out, hex, { closeU: true, smooth: near }));
  }
  const curl = (x, y, z, r, turns, dir, a0, hex = GOLD, slot = 'gold', th = .018, axis = 'z') => add(slot, tube(Array.from({ length: 11 }, (_, i) => { const t = i / 10, a = a0 + dir * t * turns * Math.PI * 2, q = r * (1 - t * .8); return axis === 'z' ? [x + Math.cos(a) * q, y + Math.sin(a) * q, z] : [x, y + Math.sin(a) * q, z + Math.cos(a) * q]; }), th, hex, 16, 4));
  if (near) { bx('paint', X - PX + HW, X + PX - HW, FY - .1, FY + .75, T, T + .03, IRON); for (let i = 0; i < 9; i++) bx('paint', X - .8 + i * .2 - .012, X - .8 + i * .2 + .012, FY - .1, FY + .75, T + .03, T + .06, 0x3a403e); }
  for (const s of [-1, 1]) {
    const x = X + s * PX, front = (g, z1 = 1.66, z2 = .4) => [[x - HW - g, T - .1], ...Array.from({ length: far ? 7 : 17 }, (_, i, n = far ? 6 : 16) => { const u = i / n * 2 - 1; return [x + u * (HW + g), z1 + g + z2 * (.5 + .5 * Math.cos(Math.PI * u)) ** .8]; }), [x + HW + g, T - .1]];
    const slab = (slot, g, y0, y1, hex) => add(slot, prism(front(g), y0, y1, hex)); // floor with a swelling front edge
    slab('paint', .1, FY - .24, FY - .17, WH); slab('paint', .14, FY - .17, FY - .06, EAU); slab('gold', .19, FY - .06, FY - .035, GOLD); slab('paint', .17, FY - .035, FY, EAU);
    // bracket: a volute against the wall, leaves sweeping up and out and curling over under the floor
    const B0 = FY - 1.42, z0 = T + .1; // a solid swelling core, then three tiers of leaves over it, their tips turning outwards
    add('paint', skin([[B0 + .02, .05, .1], [B0 + .25, .1, .26], [B0 + .6, .17, .5], [B0 + .95, .3, .86], [FY - .24, .5, 1.3]].map(([y, w, d]) => oval(far ? 6 : 12, a => [x + Math.sin(a) * w, y, z0 + d * .42 + Math.cos(a) * d * .58])), DEEP, { closeU: true }));
    for (const [a, reach, w, y0, y1, big] of [[-.3, 1.36, .2, .5, 1.14, 1], [.3, 1.36, .2, .5, 1.14, 1], [-.6, .95, .19, .45, 1.12, 1], [.6, .95, .19, .45, 1.12, 1], [0, 1.52, .23, .42, 1.12, 1], [-.64, .5, .17, .35, 1.05, 0], [.64, .5, .17, .35, 1.05, 0], [-.3, .85, .17, .12, .78, 0], [.3, .85, .17, .12, .78, 0], [0, .92, .19, .06, .7, 0]]) {
      if (far && !big) continue; const h = y1 - y0, P = [[x + a * .22, B0 + y0, z0 + .12 + y0 * .5], [x + a * .45, B0 + y0 + h * .42, z0 + reach * .5], [x + a * .8, B0 + y0 + h * .82, z0 + reach * .82], [x + a, B0 + y1, z0 + reach], [x + a * 1.1, B0 + y1 - .07, z0 + reach + .12], [x + a * 1.12, B0 + y1 - .17, z0 + reach + .13]], sd = [1, 0, -a * 1.1], up = [0, -.045, .05];
      leaf('paint', P, w, DEEP, sd, 7, .3); for (const q of near ? [-.5, 0, .5] : [0]) leaf('gold', P.map((p, i) => [p[0] + q * w * (i > 3 ? .5 : 1) * .9, p[1] + up[1], p[2] + up[2] - Math.abs(q) * .03]), q ? .022 : .04, GOLD, sd, 3, .5); }
    if (near) { for (const q of [-.09, 0, .09]) curl(x + q, B0 + .13, z0 + .02, .17, 1.2, -1, -.4, q ? DEEP : GOLD, q ? 'paint' : 'gold', .045, 'x'); }
    // body with a recessed, arched doorway
    bx('paint', x - HW + .04, x + HW - .04, FY, FY + 1.45, T - .1, 1.2, EAU); add('paint', at(x, FY, ZF - .17, plate(poly(-HW + .04, HW - .04, 0, 1.45), .3, EAU, [archPts(.6, 1.32, 'round', far ? 6 : 14).map(([a, b]) => [a, b + .001])]))); add('glow', at(x, FY, 1.21, plate(archPts(.6, 1.32, 'round', 10), .02, 0x5c3d1c)));
    add('paint', at(x, FY, ZF, plate(archPts(.74, 1.4, 'round', far ? 6 : 16), .05, WH, [archPts(.6, 1.32, 'round', far ? 6 : 16).map(([a, b]) => [a, b + .001])]))); if (near) add('gold', at(x, FY, ZF + .02, plate(archPts(.65, 1.355, 'round', 16), .03, GOLD, [archPts(.61, 1.33, 'round', 16).map(([a, b]) => [a, b + .001])])));
    // white columns with gilt capitals on panelled plinths
    for (const a of [-1, 1]) for (const z of [ZF, .46]) { const px = x + a * (HW - .02); bx('paint', px - .11, px + .11, FY, FY + .34, z - .11, z + .11, WH); bx('paint', px - .125, px + .125, FY + .32, FY + .36, z - .125, z + .125, WH); add('paint', cyl(.052, .062, .98, WH, far ? 6 : 12, px, FY + .85, z)); add('gold', cyl(.085, .055, .13, GOLD, far ? 5 : 10, px, FY + 1.375, z)); if (near) { add('gold', cyl(.075, .08, .035, GOLD, 10, px, FY + .378, z), torus(.055, .012, GOLD, px, FY + 1.3, z, Math.PI / 2)); if (z === ZF) add('gold', box(.13, .2, .012, GOLD, px, FY + .17, z + .111)); add('gold', box(.012, .2, .13, GOLD, px + a * .111, FY + .17, z)); if (z === ZF) add('paint', box(.09, .16, .016, DEEP, px, FY + .17, z + .113)); add('paint', box(.016, .16, .09, DEEP, px + a * .113, FY + .17, z)); } }
    // entablature, breaking forward over the columns, then the swept cap, ball and pineapple
    for (const [y0, y1, g, slot, hex] of [[1.44, 1.52, .02, 'paint', WH], [1.52, 1.545, .05, 'gold', GOLD], [1.545, 1.63, .03, 'paint', EAU], [1.63, 1.7, .1, 'paint', WH], [1.7, 1.73, .13, 'gold', GOLD]]) { bx(slot, x - HW - g, x + HW + g, FY + y0, FY + y1, T - .1, ZF + g, hex); for (const a of [-1, 1]) bx(slot, x + a * (HW - .02) - .11 - g * .6, x + a * (HW - .02) + .11 + g * .6, FY + y0 + .001, FY + y1 - .001, ZF - .1, ZF + .11 + g, hex); }
    const zc = .94, ring = (q, y) => [[x + HW * q, y, zc + .5 * q], [x + HW * q, y, zc - .5 * q], [x - HW * q, y, zc - .5 * q], [x - HW * q, y, zc + .5 * q]]; add('paint', skin([[.98, 1.73], [.7, 1.8], [.5, 1.92], [.4, 2.06]].map(([q, y]) => ring(q, FY + y)), EAU, { closeU: true, smooth: false }));
    bx('gold', x - .25, x + .25, FY + 2.06, FY + 2.09, zc - .25, zc + .25, GOLD); bx('paint', x - .22, x + .22, FY + 2.09, FY + 2.13, zc - .22, zc + .22, WH); add('paint', lathe([[.12, 0], [.19, .05], [.215, .13], [.19, .22], [.11, .29], [.03, .31], [0, .312]], EAU, far ? 7 : 18, x, FY + 2.12, zc));
    add('gold', lathe([[.05, 0], [.025, .05], [.03, .09], [.065, .13], [.075, .19], [.05, .27], [.015, .3]], GOLD, far ? 5 : 10, x, FY + 2.41, zc)); if (near) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; add('gold', rod([x, FY + 2.68, zc], [x + Math.sin(a) * .075, FY + 2.82, zc + Math.cos(a) * .075], .014, GOLD, .003, 4)); } add('gold', cyl(0, .02, .18, GOLD, 5, x, FY + 2.77, zc));
    // little cartouche over the door
    if (near) { add('paint', at(x, FY + 1.86, ZF + .1, plate(oval(20, a => [Math.cos(a) * .12, Math.sin(a) * .17]), .05, WH))); add('gold', at(x, FY + 1.86, ZF + .13, put(torus(.14, .02, GOLD), { scale: [.86, 1.22, 1] }))); for (const a of [-1, 1]) { curl(x + a * .15, FY + 2.02, ZF + .11, .06, 1, a, Math.PI / 2); curl(x + a * .14, FY + 1.7, ZF + .11, .055, 1, -a, -Math.PI / 2); } leaf('gold', [[x, FY + 2.0, ZF + .12], [x, FY + 2.1, ZF + .13], [x, FY + 2.19, ZF + .17]], .06, GOLD, [1, 0, 0], 2); }
    // side dial, with a gilt spray under it
    const fx = x + s * (HW - .035), sd = g => put([g].flat(), { at: [fx, 0, SZ], rot: [0, s * Math.PI / 2, 0] }); paste(glowCards, uv(put(k.paint(new THREE.CircleGeometry(SR, far ? 14 : 36), 0xffffff), { at: [fx + s * .025, SY, SZ], rot: [0, s * Math.PI / 2, 0] }), .5, .5, 1, 1)); add('gold', sd(k.paint(new THREE.TorusGeometry(SR + .015, .025, far ? 3 : 5, far ? 14 : 40), GOLD, 0, SY, .02)));
    if (near) { const zz = u => SZ - s * u, fxx = fx + s * .03; for (const [u, v, w] of [[0, .3, .055], [-.12, .24, .045], [.12, .24, .045], [-.22, .13, .04], [.22, .13, .04]]) leaf('gold', [[fxx, FY + .1, zz(u * .15)], [fxx + s * .02, FY + .12 + v * .55, zz(u * .75)], [fxx, FY + .12 + v, zz(u * 1.15)]], w, GOLD, [0, 0, 1], 3); for (const a of [-1, 1]) { curl(fxx, FY + .2, zz(a * .28), .075, 1.1, a * s, -Math.PI / 2, GOLD, 'gold', .012, 'x'); for (const v of [-1, 1]) add('gold', ball(.035, GOLD, fxx, SY + v * .33, zz(a * .33))); } }
  }
  // the great dial in its white and gold rococo frame
  add('paint', cyl(.5, .5, ZD - T, DEEP, far ? 8 : 24, X, DY, (ZD + T) / 2 - .06, Math.PI / 2)); add('paint', at(X, DY, ZD - .04, plate(oval(far ? 16 : 64, a => { const r = .73 + .045 * Math.cos(a * 8) + .1 * Math.max(0, Math.sin(a)) ** 6; return [Math.cos(a) * r, Math.sin(a) * r]; }), .1, WH, [], near ? .015 : 0)));
  paste(glowCards, uv(k.paint(new THREE.CircleGeometry(DR, far ? 20 : 48), 0xffffff, X, DY, ZD + .035), 0, .5, .5, 1)); add('gold', k.paint(new THREE.TorusGeometry(DR + .015, .03, far ? 3 : 6, far ? 20 : 56), GOLD, X, DY, ZD + .03));
  { const Zs = ZD + .05, P = (a, r, z = 0) => [X + Math.sin(a) * r, DY + Math.cos(a) * r, Zs + z], arc = (a0, a1, r0, r1, w) => { const am = (a0 + a1) / 2; leaf('gold', [P(a0, r0), P(a0 * .65 + a1 * .35, r0 * .5 + r1 * .5 + .04, .03), P(am * .4 + a1 * .6, r1, .03), P(a1, r1 + .07, .02)], w, GOLD, [Math.sin(am), Math.cos(am), 0], 5, .4); };
    for (const s of [-1, 1]) { arc(s * 2.75, s * 1.9, .68, .78, .075); arc(s * 1.95, s * 1.1, .68, .8, .08); arc(s * 1.15, s * .3, .68, .84, .085);
      // S-scrolls dropping away under the dial towards the pavilions
      leaf('gold', [[X + s * .06, DY - .74, Zs + .02], [X + s * .36, DY - .82, Zs + .05], [X + s * .62, DY - 1.02, Zs + .03], [X + s * .66, DY - 1.26, Zs], [X + s * .54, DY - 1.34, Zs]], .095, GOLD, [0, 1, 0], 6, .4);
      if (near) { curl(X + s * .62, DY - 1.24, Zs + .02, .1, 1.1, -s, s > 0 ? 0 : Math.PI); for (const a of [.62, 1.45, 2.25]) { const p = P(s * a, .83); curl(p[0], p[1], Zs + .03, .075, 1.1, s, Math.PI / 2 - s * a); } } }
    for (const [a, l, w] of [[0, .36, .075], [-.32, .3, .06], [.32, .3, .06], [-.62, .22, .05], [.62, .22, .05]]) leaf('gold', [[X + a * .1, DY + .74, Zs + .03], [X + a * l * .8, DY + .74 + l * .6, Zs + .06], [X + a * l * 1.6, DY + .74 + l * (1 - Math.abs(a) * .35), Zs + .13]], w, GOLD, [1, 0, 0], 4, .35); // palmette on top
    for (let i = 0; i < (far ? 2 : 6); i++) { const y = DY - .74 - i * .17, r = .1 - i * .011; for (const a of far ? [0] : [-1, 0, 1]) leaf('gold', [[X, y, Zs + .02], [X + a * r * .8, y - .08, Zs + .05], [X + a * r * 1.1, y - .17, Zs + .03]], r * .5, GOLD, [1, 0, 0], 2, .5); } } // drop of husks

  // --- the gentlemen, 1.25 m tall, facing +z, feet at the origin. Drawn at life size and scaled
  const SK = 0xd9a583, WIG = 0xeeeae0; const SC = 1.25 / 1.74;
  function legs(coat, vest) { const g = []; for (const s of [-1, 1]) g.push(cyl(.075, .05, .42, 0xf1eee4, 10, s * .1, .3, 0), cyl(.1, .08, .36, vest, 10, s * .1, .66, 0), k.rbox(.1, .09, .26, .035, 0x16161a, s * .1, .05, .04), box(.05, .035, .02, GOLD, s * .1, .085, .155));
    g.push(skin([[.38, .24, .5], [.33, .21, .75], [.25, .17, 1.0]].map(([a, b, y]) => Array.from({ length: 13 }, (_, i) => { const q = .45 + i / 12 * (Math.PI * 2 - .9); return [Math.sin(q) * a * (1 + (i % 2 ? .05 : 0)), y, Math.cos(q) * b - .02]; })), coat), skin([[.36, .22, .5], [.31, .19, .75], [.23, .15, 1.0]].map(([a, b, y]) => Array.from({ length: 13 }, (_, i) => { const q = Math.PI * 2 - .45 - i / 12 * (Math.PI * 2 - .9); return [Math.sin(q) * a, y, Math.cos(q) * b - .02]; })), 0x5b1f22)); return g; }
  function top(coat, vest, trim, item) { const g = [], au = [], up = k.body([{ at: [0, -.02, -.01], r: [.235, .16] }, { at: [0, .14, 0], r: [.225, .16] }, { at: [0, .32, .01], r: [.25, .165] }, { at: [0, .45, 0], r: [.235, .14] }, { at: [0, .52, 0], r: [.12, .1] }], coat, 14); g.push(up);
    g.push(k.body([{ at: [0, -.12, .085], r: [.12, .085] }, { at: [0, .14, .09], r: [.115, .085] }, { at: [0, .4, .08], r: [.08, .07] }], vest, 10)); for (let i = 0; i < 5; i++) au.push(ball(.013, GOLD, 0, -.06 + i * .085, .178 - (i === 4 ? .02 : 0))); for (const s of [-1, 1]) au.push(tube([[s * .13, -.05, .15], [s * .125, .18, .16], [s * .09, .42, .13]], .011, GOLD, 8, 4), ball(.045, GOLD, s * .22, .455, 0));
    g.push(ball(.05, 0xf4f1e8, 0, .47, .1), box(.09, .13, .04, 0xf4f1e8, 0, .4, .145, -.1)); // lace at the throat
    g.push(cyl(.05, .055, .1, SK, 10, 0, .55, .01), put(ball(.105, SK), { at: [0, .68, .015], scale: [.92, 1.15, 1] }), ball(.02, 0xcf9474, 0, .672, .125), box(.045, .012, .02, 0x9a4a40, 0, .625, .108)); for (const s of [-1, 1]) g.push(ball(.012, 0x1c1c20, s * .038, .7, .108), box(.036, .009, .015, 0x8a8478, s * .038, .727, .11), ball(.022, 0xdd9c80, s * .055, .655, .085));
    g.push(put(ball(.118, WIG), { at: [0, .725, -.03], scale: [1, 1.02, 1.05] })); for (const s of [-1, 1]) for (const y of [.62, .672]) g.push(cyl(.027, .027, .1, WIG, 8, s * .105, y, -.02, Math.PI / 2)); g.push(cyl(.022, .035, .2, WIG, 8, 0, .53, -.14, .2), box(.12, .05, .03, 0x151518, 0, .62, -.145));
    // arms, both forward to carry
    for (const s of [-1, 1]) { const e = [s * .29, .2, .02], h = item === 'tray' ? [s * .17, .2, .33] : s > 0 ? [.36, .34, .27] : [-.2, .05, .2]; g.push(capsule([s * .23, .42, 0], e, .062, coat), capsule(e, h, .05, coat), ball(.042, 0xf4f1e8, ...h)); const d = [h[0] - e[0], h[1] - e[1], h[2] - e[2]], q = [e[0] + d[0] * .78, e[1] + d[1] * .78, e[2] + d[2] * .78]; g.push(rod(q, [e[0] + d[0] * .9, e[1] + d[1] * .9, e[2] + d[2] * .9], .068, trim, .066, 10)); }
    if (item === 'tray') { au.push(put(cyl(.23, .2, .018, 0xe8c25c, 20), { at: [0, .235, .42], scale: [1.15, 1, .8] }), put(torus(.225, .012, GOLD), { at: [0, .248, .42], rot: [Math.PI / 2, 0, 0], scale: [1.15, .8, 1] })); g.push(put(ball(.07, 0xf3efe4), { at: [-.06, .31, .42], scale: [1, .9, 1] }), rod([-.12, .3, .42], [-.18, .36, .42], .013, 0xf3efe4, .009, 6), torus(.035, .008, 0xf3efe4, .025, .31, .42), cyl(.02, .04, .025, 0x8fc3b4, 8, -.06, .375, .42)); for (const s of [0, 1]) g.push(cyl(.038, .024, .045, 0xf3efe4, 10, .12, .275, .36 + s * .11), cyl(.05, .04, .01, 0x8fc3b4, 10, .12, .25, .36 + s * .11)); }
    else { const c = [.36, .34, .29]; au.push(lathe([[.05, -.13], [.055, -.11], [.018, -.08], [.02, .04], [.03, .08], [.016, .12], [.014, .3]], GOLD, 10, ...c)); for (const s of [-1, 1]) au.push(tube([[c[0], c[1] + .16, c[2]], [c[0] + s * .07, c[1] + .12, c[2]], [c[0] + s * .13, c[1] + .18, c[2]], [c[0] + s * .13, c[1] + .25, c[2]]], .01, GOLD, 10, 5)); for (const s of [-1, 0, 1]) { const y = c[1] + (s ? .25 : .3); au.push(cyl(.03, .02, .02, GOLD, 8, c[0] + s * .13, y, c[2])); g.push(cyl(.013, .013, .12, 0xf6f0dc, 6, c[0] + s * .13, y + .07, c[2])); au.push(cyl(0, .014, .05, 0xffd060, 6, c[0] + s * .13, y + .16, c[2])); } }
    return { matte: g, gold: au }; }
  const size = o => { for (const s in o) o[s] = put([o[s]].flat(4).map(q => q.index ? q.toNonIndexed() : q), { scale: SC }); return o; };
  const world = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(F1.m).toArray(), joints = {}, FZ = 1.78;
  const men = [[-1, legs(0x1c5236, 0x1c5236), top(0x1c5236, 0xe2c04e, 0xe2c04e, 'candles')], [1, legs(0xa3202b, 0xa3202b), top(0xa3202b, 0xe6c866, 0xe6c866, 'tray')]];
  // --- hands, drawn pointing up
  const hand = (l, w) => [plate([[-w, -l * .22], [w, -l * .22], [w * .55, 0], [w * .6, l * .55], [w * 1.9, l * .68], [0, l], [-w * 1.9, l * .68], [-w * .6, l * .55], [-w * .55, 0]], .014, 0x15202c)];
  const START = 10.15;
  if (near) {
    for (const [s, lo, hi] of men) { const n = s < 0 ? 'fortnum' : 'mason'; joints[n] = { at: world(X + s * PX, FY, FZ), rot: [0, F1.ry, 0], parts: size({ matte: lo }) }; joints[n + 'Bow'] = { at: [0, .97 * SC, 0], parent: n, parts: size(hi) }; }
for (const [n, x, y, z, ry, q] of [['', X, DY, ZD + .05, 0, 1], ['L', X - PX - HW - .02, SY, SZ, -Math.PI / 2, .64], ['R', X + PX + HW + .02, SY, SZ, Math.PI / 2, .64]]) { const e = [0, F1.ry + ry, 0], u = [Math.sin(ry) * .02, Math.cos(ry) * .02]; joints['hour' + n] = { at: world(x, y, z), rot: e, parts: { matte: hand(.3 * q, .026 * q) } }; joints['minute' + n] = { at: world(x + u[0], y, z + u[1]), rot: e, parts: { matte: [...hand(.47 * q, .018 * q), cyl(.03 * q, .03 * q, .03, GOLD, 12, 0, 0, .005, Math.PI / 2)] } }; }
  } else {
    for (const [s] of men) { add('matte', at(X + s * PX, FY, FZ, [cyl(.1, .22, .75, s < 0 ? 0x1c5236 : 0xa3202b, 7, 0, .5, 0), box(.38, .35, .24, s < 0 ? 0x1c5236 : 0xa3202b, 0, .85, 0), cyl(.09, .09, .22, 0xe6cdb8, 6, 0, 1.14, 0)])); }
    for (const [h, l, w] of [[START / 12, .33, .026], [START % 1, .49, .018]]) add('matte', put(hand(l, w), { at: [X, DY, ZD + .06], rot: [0, 0, -h * Math.PI * 2] }));
  }

  // ================= pictures: dial, shop interior, number tablet
  const glowTex = k.decal(merge([...glowCards, ...(near ? [(() => { const g = uv(card(1.05, .3, X, 4.34, .43), 0, .24, .5, .37); g.applyMatrix4(F1.m); return g; })()] : [])]), 1024, 1024, (c, w, h) => {
    c.fillStyle = '#8fbfae'; c.fillRect(0, 0, w, h);
    // dials: the great one top left (gold on eau-de-nil round a white centre), the side one top right (white)
    [[256, 1], [768, 0]].forEach(([X0, great]) => {
      c.save(); c.translate(X0, 256); c.fillStyle = great ? '#9dbba6' : '#f1efe6'; c.fillRect(-256, -256, 512, 512); if (great) { c.fillStyle = '#f1efe6'; c.beginPath(); c.arc(0, 0, 146, 0, 7); c.fill(); c.strokeStyle = '#b88a2e'; c.lineWidth = 6; c.stroke(); }
      const ink = great ? '#f0c650' : '#6d4c14'; c.fillStyle = great ? '#5a4310' : ink; for (let i = 0; i < 60; i++) { c.save(); c.rotate(i / 60 * Math.PI * 2); c.fillRect(i % 5 ? -1.5 : -4, -244, i % 5 ? 3 : 8, 13); c.restore(); }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 78px "Times New Roman", Times, serif'; c.lineJoin = 'round'; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { c.save(); c.rotate(i / 12 * Math.PI * 2); c.translate(0, -186); c.scale(t.length > 3 ? .68 : .86, 1.05); if (great) { c.strokeStyle = '#4a3a12'; c.lineWidth = 6; c.strokeText(t, 0, 0); } c.fillStyle = ink; c.fillText(t, 0, 0); c.restore(); });
      for (let i = 0; i < 24; i++) { const l = i % 2 ? 78 : 118; c.save(); c.rotate(i / 24 * Math.PI * 2); c.fillStyle = i % 2 ? '#d9b04a' : '#b88a2e'; c.beginPath(); c.moveTo(-11, 0); c.lineTo(0, -l); c.lineTo(11, 0); c.fill(); c.restore(); } c.restore();
    });
    // tablets, left
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#24443d'; c.fillStyle = '#24443d'; c.fillRect(0, 640, 512, 145); c.strokeStyle = '#e0b24c'; c.lineWidth = 9; c.strokeRect(14, 654, 484, 117); c.fillStyle = '#e8c25c'; c.font = '700 118px "Times New Roman", Times, serif'; c.fillText('181', 256, 716);
    // shop interior, bottom right: warm shelves
    c.save(); c.translate(512, 512); const g2 = c.createLinearGradient(0, 0, 0, 512); g2.addColorStop(0, '#fff0c8'); g2.addColorStop(.5, '#e6c58c'); g2.addColorStop(1, '#8a6238'); c.fillStyle = g2; c.fillRect(0, 0, 512, 512);
    const cols = ['#8fc3b4', '#c9a24a', '#7a2f45', '#2e4d6b', '#d98a76', '#efe3c6', '#5c7f4f']; for (let r = 0; r < 5; r++) { const y = 96 + r * 84; c.fillStyle = 'rgba(60,34,14,.28)'; c.fillRect(0, y - 70, 512, 12); for (let i = 0; i < 26; i++) { const x = 6 + i * 19.6, hh = 30 + hash(i, r) * 26; if (hash(i + 5, r) < .12) continue; c.fillStyle = cols[Math.floor(hash(i >> 1, r + 9) * 7)]; c.fillRect(x, y - hh, 15, hh); c.fillStyle = 'rgba(255,246,220,.75)'; c.fillRect(x, y - hh * .62, 15, hh * .28); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + 11, y - hh, 4, hh); } c.fillStyle = '#6b4322'; c.fillRect(0, y, 512, 8); } for (const x of [0, 168, 336, 502]) { c.fillStyle = '#7b5029'; c.fillRect(x, 0, 10, 512); } const g3 = c.createLinearGradient(0, 200, 0, 400); g3.addColorStop(0, 'rgba(38,58,50,0)'); g3.addColorStop(1, 'rgba(38,58,50,.86)'); c.fillStyle = g3; c.fillRect(0, 200, 512, 312); c.restore();
  }, { glow: 1, key: 'fortnum-atlas' });
  glowTex.mat.emissive.setScalar(.5); // so the numerals can still be read at night

  // ================= movement: face the street, turn to each other, bow twice, turn back
  const ease = (a, b, x) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
  return {
    parts, extra: [glowTex], joints: near ? joints : undefined,
    animate: near ? (J, t, s = {}) => {
      const h = (((s.hours ?? START + t / 3600) % 24) + 24) % 24; for (const [n, ry] of [['', 0], ['L', -Math.PI / 2], ['R', Math.PI / 2]]) { J['hour' + n].rotation.set(0, F1.ry + ry, -(h % 12) / 12 * Math.PI * 2); J['minute' + n].rotation.set(0, F1.ry + ry, -(h % 1) * Math.PI * 2); }
      const c = ((t % 18) + 18) % 18, turn = ease(1, 2.6, c) - ease(10.5, 12.2, c);
      [['fortnum', 1, 0], ['mason', -1, .25]].forEach(([n, dir, lag]) => { const q = c - lag, b = ease(3, 4.1, q) - ease(5, 6.1, q) + .6 * (ease(7, 7.8, q) - ease(8.4, 9.3, q)); J[n].rotation.y = F1.ry + dir * turn * 1.2; J[n + 'Bow'].rotation.x = b * .72 + Math.sin(t * 1.3 + lag * 9) * .012; });
    } : undefined,
  };
}
