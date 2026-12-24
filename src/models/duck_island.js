// Duck Island Cottage, St James's Park: a cottage orne of 1840-41 in two small pavilions, joined by a bridge on tree-trunk columns over the lake's inlet.
// Built in a local frame (x along the bridge towards Horse Guards Road, z towards the lake), then turned to the map.
const A = .632, C = Math.cos(A), S = Math.sin(A), M = (u, v) => [+(u * C - v * S).toFixed(2), +(u * S + v * C).toFixed(2)];
const GARDEN = [[1.9, -2.75], [6.7, -2.75], [6.7, 7.9], [.3, 7.9], [-.9, 4.7]];
export const meta = {
  id: 'duck_island', name: 'Duck Island Cottage',
  about: 'Built around 1840 for the Ornithological Society, as a home for the bird keeper who looked after the ducks of St James\'s Park.',
  kind: 'landmark', at: [51.50298, -0.13005], replaces: [27353, 27354, 32594],
  solid: [GARDEN.map(p => M(...p)), [[-11.75, -3.6], [-8.95, -3.6], [-8.95, -2.6], [-11.75, -2.6]].map(p => M(...p))],
};
const CREAM = 0xdcc79c, OAK = 0x4b3425, WHITE = 0xe9e2d0, LEAD = 0x9a9c98, BARK = 0x5f4a38, SOIL = 0x3d2d20, STONE = 0xa89f8c;

export function build(k, detail) {
  const { box, cyl, rod, plate, put, lathe, prism, THREE } = k, far = detail > 0, h = k.hash, PI = Math.PI;
  const bag = {}, extra = []; let cur = bag;
  const add = (slot, ...g) => { (cur[slot] ??= []).push(...g.flat(3).filter(Boolean)); };
  const group = (o, f) => { const was = cur, mine = cur = {}; f(); cur = was; for (const s in mine) add(s, put(mine[s], o)); };
  const orb = (r, hex, x = 0, y = 0, z = 0, a = 8, b = 6) => k.paint(new THREE.SphereGeometry(r, far ? 5 : a, far ? 4 : b), hex, x, y, z);
  // ---- loose triangles, for tiles, leaves and lattice
  const cols = new Map(), lin = x => { let c = cols.get(x); if (!c) cols.set(x, c = new THREE.Color(x)); return c; };
  class Tri {
    constructor() { this.p = []; this.n = []; this.c = []; }
    t(a, b, c, hex, m = 1, na, nb = na, nc = na) {
      if (!na) { const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2, l = Math.hypot(x, y, z) || 1; na = nb = nc = [x / l, y / l, z / l]; }
      this.p.push(...a, ...b, ...c); this.n.push(...na, ...nb, ...nc); const q = lin(hex); for (let i = 0; i < 3; i++) this.c.push(q.r * m, q.g * m, q.b * m);
    }
    q(a, b, c, d, hex, m = 1, n) { this.t(a, b, c, hex, m, n); this.t(a, c, d, hex, m, n); }
    geo() { if (!this.p.length) return null; const g = new THREE.BufferGeometry(), n = this.p.length / 3; for (const [s, v, w] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', new Float32Array(n * 2), 2], ['color', this.c, 3]]) g.setAttribute(s, new THREE.BufferAttribute(new Float32Array(v), w)); return g; }
  }

  // ---- roofs of patterned tiles. Ridge along local x; tf turns it into the cottage's frame
  const roofs = [];
  function makeRoof({ x0, x1, half, eave, rise, hip0 = 0, hip1 = 0, cx = 0, cz = 0, turn = 0 }) {
    const c = Math.round(Math.cos(turn)), s = Math.round(Math.sin(turn)), tf = (x, y, z) => [cx + x * c + z * s, y, cz - x * s + z * c];
    const height = (X, Z) => { const a = X - cx, b = Z - cz, x = a * c - b * s, z = a * s + b * c; if (x < x0 || x > x1 || Math.abs(z) > half) return -1; let y = eave + rise * (1 - Math.abs(z) / half); if (hip0 > 0) y = Math.min(y, eave + rise * (x - x0) / hip0); if (hip1) y = Math.min(y, eave + rise * (x1 - x) / hip1); return y; };
    const r = { x0, x1, half, eave, rise, hip0, hip1, tf, height, turn, cx, cz }; roofs.push(r); return r;
  }
  const RED = [0x7a5344, 0x6d4a3d, 0x855c49, 0x694a40], DARK = [0x4a4542, 0x524a45, 0x443f3e], BUFF = [0x9c8262, 0x90775a];
  function tileSlope(B, r, P, len, L, R, seed) { // P(s, t, lift) -> point; L(t), R(t): ends of the slope at distance t from the eave
    const e = far ? .55 : .195, w = .24, rows = Math.ceil(len / e);
    for (let j = 0; j < rows; j++) {
      const t0 = j * e, band = Math.floor(j / 5), jj = j % 5, scale = band % 2 === 1;
      if (far) { const t1 = Math.min(len, t0 + e), l = .03; B.q(P(L(t0), t0, l), P(R(t0), t0, l), P(R(t1), t1, l), P(L(t1), t1, l), j % 3 === 1 ? 0x66483c : RED[0]); continue; }
      const t1 = Math.min(len, t0 + e * 1.45), l0 = L(t0), r0 = R(t0), n0 = Math.floor(l0 / w) - 1, n1 = Math.ceil(r0 / w) + 1, off = (j & 1) * .5;
      for (let i = n0; i <= n1; i++) {
        const a = (i + off) * w, b = a + w * .955, m = (a + b) / 2, lo = Math.max(L(t0), a), hi = Math.min(R(t0), b); if (hi - lo < .02) continue;
        const pm = P(m, t0 + e * .5, .01); if (r && roofs.some(q => q !== r && q.height(pm[0], pm[2]) > pm[1] + .12)) continue;
        const h1 = h(i * 7 + seed, j * 3 + 1), u = (((i + off) % 8) + 8) % 8, d = Math.abs(u - 4) + Math.abs(jj - 2) * 1.0, dia = scale && d < 2.3;
        const hex = dia ? (d < 1.1 ? BUFF[h1 > .5 ? 1 : 0] : DARK[Math.floor(h1 * 2.99)]) : !scale && jj === 2 && band % 4 === 2 ? DARK[Math.floor(h1 * 2.99)] : RED[Math.floor(h1 * 3.99)], mm = .82 + h(i + 3, j + seed) * .34;
        const cl = x => Math.min(Math.max(x, L(t0 + e * .5)), R(t0 + e * .5)), up = .035 + h1 * .008, T1 = t1, A1 = P(Math.max(a, L(T1)), T1, .008), B1 = P(Math.min(b, R(T1)), T1, .008);
        const low = scale ? [[a, .42], [a + w * .24, .07], [b - w * .24, .07], [b, .42]] : [[a, 0], [b, 0]], q = low.map(([s, f]) => P(cl(s), t0 + e * f, up));
        if (scale) { B.t(q[0], q[1], q[2], hex, mm); B.t(q[0], q[2], q[3], hex, mm); B.q(q[0], q[3], B1, A1, hex, mm); } else B.q(q[0], q[1], B1, A1, hex, mm);
        for (let v = 0; v < q.length - 1; v++) { const s0 = low[v], s1 = low[v + 1]; B.q(P(cl(s0[0]), t0 + e * s0[1], .008), P(cl(s1[0]), t0 + e * s1[1], .008), q[v + 1], q[v], hex, mm * .5); }
      }
    }
  }
  function drawRoof(r, i) {
    const { x0, x1, half, eave, rise, hip0, hip1, tf } = r, B = new Tri(), U = new Tri(), len = Math.hypot(half, rise), cy = rise / len, cz = half / len, eL = x0 + hip0, eR = x1 - hip1;
    for (const sd of [1, -1]) { // the two long slopes
      const P = (s, t, l) => tf(s * sd, eave + t * cy + l * cz, sd * (half - t * cz + l * cy)), L = t => (sd > 0 ? x0 + hip0 * t / len : -(x1 - hip1 * t / len)), R = t => (sd > 0 ? x1 - hip1 * t / len : -(x0 + hip0 * t / len));
      tileSlope(B, r, P, len, L, R, i * 31 + sd); B.q(P(L(0), 0, 0), P(R(0), 0, 0), P(R(len), len, 0), P(L(len), len, 0), 0x33241d);
      U.q(P(L(0), 0, -.07), P(L(len), len, -.07), P(R(len), len, -.07), P(R(0), 0, -.07), 0x5a4231); U.q(P(L(0), 0, -.07), P(R(0), 0, -.07), P(R(0), 0, .01), P(L(0), 0, .01), WHITE, .8);
      if (!far) for (let x = L(0) + .2; x < R(0) - .1; x += .36) U.q(P(x, 0, -.14), P(x + .06, 0, -.14), P(x + .06, 0, -.06), P(x, 0, -.06), OAK), U.q(P(x, 0, -.14), P(x, .55, -.14), P(x + .06, .55, -.14), P(x + .06, 0, -.14), OAK);
    }
    for (const [hp, xe, sd] of [[hip0, x0, -1], [hip1, x1, 1]]) if (hp > 0) {
      const l2 = Math.hypot(hp, rise), c2 = rise / l2, s2 = hp / l2, P = (s, t, l) => tf(xe - sd * (t * s2 - l * c2), eave + t * c2 + l * s2, -s * sd), L = t => -half * (1 - t / l2), R = t => half * (1 - t / l2);
      tileSlope(B, r, P, l2, L, R, i * 17 + 5); B.t(P(L(0), 0, 0), P(R(0), 0, 0), P(0, l2, 0), 0x33241d); U.t(P(L(0), 0, -.07), P(0, l2, -.07), P(R(0), 0, -.07), 0x5a4231); U.q(P(L(0), 0, -.07), P(R(0), 0, -.07), P(R(0), 0, .01), P(L(0), 0, .01), WHITE, .8);
    }
    add('plain', B.geo()); add('matte', U.geo());
    // ridge and hip tiles, lapped like saddle stones
    const cap = (a, b) => { const l = Math.hypot(...a.map((v, q) => v - b[q])), n = far ? 1 : Math.max(1, Math.round(l / .34)); for (let q = 0; q < n; q++) { const p = f => a.map((v, z) => v + (b[z] - v) * f), m = p((q + .5) / n); if (roofs.some(o => o !== r && o.height(m[0], m[2]) > m[1] + .1)) continue; add('plain', rod(p(q / n), p(Math.min(1, (q + 1.12) / n)), .085, [0x60463b, 0x6d5042, 0x574036][q % 3], .1, far ? 5 : 7)); } };
    const top = eave + rise + .02; cap(tf(eL, top, 0), tf(eR, top, 0));
    if (hip0 > 0) for (const s of [1, -1]) cap(tf(x0, eave + .03, s * half), tf(eL, top, 0)); if (hip1) for (const s of [1, -1]) cap(tf(x1, eave + .03, s * half), tf(eR, top, 0));
  }
  // carved bargeboards with pierced trefoils, and a turned finial. Faces +z, apex at 0,0
  function barge(half, rise, wide = .26) {
    const len = Math.hypot(half, rise), a = Math.atan2(rise, half), n = Math.max(4, Math.round(len / .3)), st = len / n;
    for (const sd of [1, -1]) {
      const pts = [[0, .07], [0, -wide * .55]], holes = [];
      if (far) pts.push([len, -wide * .55], [len, .07]);
      else { for (let i = 0; i < n; i++) { for (let q = 1; q <= 4; q++) { const f = q / 5; pts.push([(i + f) * st, -wide * (.55 + .5 * Math.sin(f * PI))]); } pts.push([(i + 1) * st, -wide * .55]); const m = (i + .5) * st, o = [], rr = .042; for (let q = 0; q < 6; q++) { const b = q / 6 * PI * 2; o.push([m + Math.cos(b) * rr * (1 + .3 * Math.cos(3 * b + PI / 2)), -wide * .5 + Math.sin(b) * rr * (1 + .3 * Math.cos(3 * b + PI / 2))]); } holes.push(o); } pts.push([len, .07]); }
      const g = plate(pts.slice().reverse(), .055, WHITE, holes); put(g, { rot: [0, 0, -a] }); if (sd < 0) put(g, { scale: [-1, 1, 1] }); add('paint', g);
      add('paint', put(box(len + .06, .06, .1, 0xd8cfba, len / 2, .06, .01), { rot: [0, 0, -a], }).applyMatrix4(new THREE.Matrix4().makeScale(1, 1, 1)));
      if (sd < 0) { const l = cur.paint, b = l[l.length - 1]; put(b, { scale: [-1, 1, 1] }); }
    }
    add('paint', lathe([[0, -.62], [.045, -.56], [.02, -.5], [.05, -.42], [.05, -.1], [.05, .1], [.035, .16], [.075, .24], [.035, .32], [.05, .38], [.02, .5], [0, .72]], WHITE, far ? 5 : 8, 0, 0, .02));
  }

  // ---- plants, as loose leaves and open flowers
  let F = new Tri(); const N3 = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  const GREEN = [0x4f7a35, 0x3f6a2e, 0x5f8a3c, 0x466f3a], pick = (a, i, j = 0) => a[Math.floor(h(i, j) * a.length * .999)];
  const leaf = (p, d, w, l, hex, m = 1, c) => { // pointed leaf from p along d; c = heart of the plant, so that it is lit as a clump
    const sx = -d[2], sz = d[0], q = Math.hypot(sx, sz) || 1, X = sx / q * w, Z = sz / q * w, t = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l], a = [p[0] + d[0] * l * .45 + X, p[1] + d[1] * l * .45 + w * .25, p[2] + d[2] * l * .45 + Z], b = [p[0] + d[0] * l * .45 - X, p[1] + d[1] * l * .45 + w * .25, p[2] + d[2] * l * .45 - Z], n = c ? N3(p[0] - c[0], p[1] - c[1] + .25, p[2] - c[2]) : N3(d[0] * .3, 1, d[2] * .3); F.t(p, a, t, hex, m, n); F.t(p, t, b, hex, m * .92, n);
  };
  const bloom = (p, n, r, hex, eye = 0xe8c74a, sides = 5) => { // open flower facing n
    const u = N3(n[2] || .01, 0, -n[0]), v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], P = (a, q, f) => p.map((c, i) => c + (u[i] * Math.cos(a) + v[i] * Math.sin(a)) * q + n[i] * f), o = P(0, 0, 0); if (sides === 6) { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, w = PI / 5, m = .9 + .22 * ((i * 7) % 3) / 2, L = P(a - w * .92, r * .86, r * .34), T = P(a, r * 1.12, r * .46), R = P(a + w * .92, r * .86, r * .34); F.t(o, L, T, hex, m * .93, n); F.t(o, T, R, hex, m * 1.05, n); } } else for (let i = 0; i < sides; i++) { const a = i / sides * PI * 2, b = (i + 1) / sides * PI * 2; F.t(o, P(a, r, r * .4), P(b, r, r * .4), hex, .85 + .3 * ((i * 7) % 3) / 2, n); } if (eye) F.t(P(0, r * .3, r * .32), P(2.1, r * .3, r * .32), P(4.2, r * .3, r * .32), eye, 1.1, n);
  };
  const dir = (i, j, up = 0) => { const a = h(i, j) * PI * 2, y = up + h(i, j + 50) * (1 - up), r = Math.sqrt(Math.max(0, 1 - y * y)); return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  const G0 = .16; let id = 0;
  const mound = (x, z, r, H, hue, o = {}) => { const s = ++id, c = [x, o.y ?? G0, z], nl = Math.round((o.leaves ?? 33) * (far ? .2 : 1)), nb = Math.round((o.blooms ?? 12) * (far ? .4 : 1)), g = o.green || GREEN, big = far ? 2 : 1;
    for (let i = 0; i < nl; i++) { const d = dir(s, i), q = .55 + h(s + i, 7) * .4, p = [x + d[0] * r * q, (o.y ?? G0) + d[1] * H * q, z + d[2] * r * q]; leaf(p, N3(d[0], d[1] * .5 + .15, d[2]), r * .2 * big, r * .55 * big, pick(g, s, i), .55 + .5 * d[1] + .15 * q, c); }
    for (let i = 0; i < nb; i++) { const d = dir(s + 500, i, .15); bloom([x + d[0] * r * 1.02, (o.y ?? G0) + d[1] * H * 1.05, z + d[2] * r * 1.02], N3(d[0], d[1] + .5, d[2]), (o.size ?? .05) * (.8 + .4 * h(i, s)) * big, pick(hue, s, i + 90), o.eye ?? 0xe8c74a, far ? 3 : 5); } };
  const spike = (x, z, H, hue, o = {}) => { const s = ++id, lx = (h(s, 1) - .5) * .12, lz = (h(s, 2) - .5) * .12, at = f => [x + lx * f, G0 + H * f, z + lz * f]; const [a, b] = [at(0), at(1)]; F.q([a[0] - .012, a[1], a[2]], [a[0] + .012, a[1], a[2]], [b[0] + .006, b[1], b[2]], [b[0] - .006, b[1], b[2]], 0x5b7f3c); F.q([a[0], a[1], a[2] - .012], [a[0], a[1], a[2] + .012], [b[0], b[1], b[2] + .006], [b[0], b[1], b[2] - .006], 0x5b7f3c);
    const nl = far ? 3 : 9; for (let i = 0; i < nl; i++) { const t = i * 2.4 + s, f = .02 + i / nl * .42; leaf(at(f), N3(Math.cos(t), .45, Math.sin(t)), .06 * (o.fat ?? 1), .26 - f * .2, pick(GREEN, s, i), .8 + f, [x, G0, z]); }
    const hol = o.holly, nb = far ? 5 : hol ? 10 : 17, st = hol ? .38 : .42, sz = hol ? .075 : .036, c1 = pick(hue, s, 3); for (let i = 0; i < nb; i++) { const f = st + (1 - st) * i / nb, t = i * 2.4 + s, r = (hol ? .05 : .055) * (1.15 - f * .7), p = at(f), n = N3(Math.cos(t), .25, Math.sin(t)); bloom([p[0] + n[0] * r, p[1], p[2] + n[2] * r], n, sz * (1.5 - f) * (far ? 2 : 1), c1, hol ? 0xf2e6b0 : 0, hol && !far ? 6 : 3); } };
  const grass = (x, y, z, H, n, hex, spread = .16) => { const s = ++id; for (let i = 0; i < (far ? n / 4 : n); i++) { const a = h(s, i) * 6.3, r = h(s, i + 70) * spread, l = H * (.6 + .5 * h(i, s)), b = .25 + h(i, s + 3) * .3, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, m = N3(Math.cos(a), .8, Math.sin(a)), w = .014, X = -Math.sin(a) * w, Z = Math.cos(a) * w, md = [px + Math.cos(a) * l * b * .35, y + l * .6, pz + Math.sin(a) * l * b * .35]; F.q([px - X, y, pz - Z], [px + X, y, pz + Z], [md[0] + X, md[1], md[2] + Z], [md[0] - X, md[1], md[2] - Z], hex, .8, m); F.t([md[0] - X, md[1], md[2] - Z], [md[0] + X, md[1], md[2] + Z], [px + Math.cos(a) * l * b, y + l, pz + Math.sin(a) * l * b], hex, 1.05, m); } };
  const climb = (pts, r, n, hue, sz = .055) => { const s = ++id, m = pts.length - 1; for (let i = 0; i < (far ? n / 5 : n); i++) { const f = h(s, i) * m, q = Math.min(m - 1, Math.floor(f)), g = f - q, c = pts[q].map((v, w) => v + (pts[q + 1][w] - v) * g), d = dir(s + 1, i, -1), p = c.map((v, w) => v + d[w] * r * (.4 + .6 * h(i, s))); leaf(p, N3(d[0], d[1] * .4, d[2]), far ? .13 : .042, far ? .3 : .11, pick(GREEN, i, s), .5 + .32 * (d[1] + 1), c); if (i % 4 === 0) bloom(c.map((v, w) => v + d[w] * r * 1.1), N3(d[0], d[1] + .3, d[2]), sz * (far ? 1.7 : 1), pick(hue, i, s), 0xf3dd8a, far ? 3 : 5); } };
  const PINK = [0xe58bab, 0xf0b3c4, 0xd9587f], RED2 = [0xc92b2f, 0xd8453a], BLUE = [0x5463c4, 0x7a6bd0, 0x4a80cf], GOLD = [0xf0bd2f, 0xf29a2c, 0xf5d75a], WH2 = [0xf6f1e4, 0xfaf6ec], LAV = [0x8a78c4, 0x9c8ad2], MIX = [...PINK, ...GOLD, ...WH2, ...BLUE, ...RED2];

  // ---- walls: render between oak timbers, with real holes for the leaded casements. All face +z, base centre at 0,0
  const beam = (x0, y0, x1, y1, w = .13, z = .02, d = .09) => box(Math.hypot(x1 - x0, y1 - y0), w, d, OAK, (x0 + x1) / 2, (y0 + y1) / 2, z, 0, 0, Math.atan2(y1 - y0, x1 - x0));
  const curve = (x0, y0, x1, y1, bend, w = .1) => { const o = [], n = far ? 1 : 4; for (let i = 0; i < n; i++) { const p = f => [x0 + (x1 - x0) * f - (y1 - y0) * bend * Math.sin(f * PI), y0 + (y1 - y0) * f + (x1 - x0) * bend * Math.sin(f * PI)], a = p(i / n), b = p((i + 1.08) / n); o.push(beam(a[0], a[1], b[0], b[1], w, .015, .08 - i * .001)); } return o; };
  function lattice(x, y, w, hh, z) { // diamond leads over one light
    if (far) return; const B = new Tri(), px = .15, py = .2, t = .007;
    for (const sg of [1, -1]) for (let c = -12; c <= 24; c++) { // y = sg*(py/px)*x + c*py
      const m = sg * py / px, y0 = c * py, f = X => m * X + y0; let xs = [0, w].concat([(0 - y0) / m, (hh - y0) / m]).filter(X => X > -1e-6 && X < w + 1e-6 && f(X) > -1e-6 && f(X) < hh + 1e-6).sort((a, b) => a - b); if (xs.length < 2 || xs[xs.length - 1] - xs[0] < .01) continue; const a = xs[0], b = xs[xs.length - 1], l = Math.hypot(1, m), nx = -m / l * t, ny = 1 / l * t;
      B.q([x + a - nx, y + f(a) - ny, z], [x + b - nx, y + f(b) - ny, z], [x + b + nx, y + f(b) + ny, z], [x + a + nx, y + f(a) + ny, z], LEAD);
    } add('matte', B.geo());
  }
  function casement(x, y, w, hh, lights, o = {}) { // glass set back in the wall
    const z = o.z ?? -.09, lw = w / lights; add('window', box(w, hh, .02, 0x2b373b, x, y + hh / 2, z));
    for (let i = 0; i <= lights; i++) add('paint', box(i && i < lights ? .055 : .07, hh, .1, WHITE, x - w / 2 + i * lw + (i ? i < lights ? 0 : -.035 : .035), y + hh / 2, z + .04));
    for (const yy of [y + .03, y + hh - .03]) add('paint', box(w, .06, .1, WHITE, x, yy, z + .041));
    if (hh > 1.05) add('paint', box(w, .045, .08, WHITE, x, y + hh * .7, z + .04));
    for (let i = 0; i < lights; i++) lattice(x - w / 2 + i * lw, y, lw, hh, z + .018);
    if (!far && o.curtain !== 0) { const B = new Tri(), Z = z + .0135, cc = o.cur ?? 0xd9cbb4; for (const s of [-1, 1]) { const X = x + s * w / 2, a = [X, y, Z], b = [X, y + hh, Z], c = [x + s * w * .12, y + hh, Z], d = [x + s * w * .36, y + hh * .4, Z], e = [x + s * w * .33, y, Z]; const f = (p, q, r) => s < 0 ? B.t(p, r, q, cc, .95) : B.t(p, q, r, cc, .95); f(a, b, c); f(a, c, d); f(a, d, e); } add('cloth', B.geo()); }
    if (o.sill !== 0) add('stone', box(w + .24, .07, .24, 0xc4b99f, x, y - .035, .03));
    if (o.hood !== 0) { add('matte', beam(x - w / 2 - .14, y + hh + .07, x + w / 2 + .14, y + hh + .07, .14, .05, .16)); }
    if (o.box && !far) { add('matte', box(w + .06, .17, .19, 0x3f5a45, x, y + .04, .2)); const keep = F; F = new Tri(); for (let i = 0; i < w / .2; i++) mound(x - w / 2 + .1 + i * .2, .2, .13, .2, [RED2, WH2, PINK][i % 3], { y: y + .09, leaves: 18, blooms: 9, size: .042 }); add('leaf', F.geo()); F = keep; }
  }
  function wall(l, H, o = {}) {
    const g = o.gable, pts = [[-l / 2, 0], [l / 2, 0], [l / 2, H], ...(g ? [[0, H + g]] : []), [-l / 2, H]], hol = [...(o.win || []).map(([x, y, w, hh]) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + hh], [x - w / 2, y + hh]]), ...(o.door || []).map(([x, w, hh]) => k.archPts(w, hh, 'segment', 6).map(([a, b]) => [a + x, b + .3]))];
    const w = put(plate(pts, .2, CREAM, hol), { at: [0, 0, -.1] }); k.shade(w, (x, y, z, c) => { if (y < .2) c.multiplyScalar(.72); }); add('plain', w); const t = .13;
    add('stone', box(l + .1, .42, .1, STONE, 0, .21, .03)); add('matte', beam(-l / 2, .49, l / 2, .49, .15, .03, .11), beam(-l / 2, H - .07, l / 2, H - .07, .15, .025, .1));
    for (const x of o.posts || []) add('matte', beam(x, .5, x, H - .1, t)); for (const s of [-1, 1]) add('matte', beam(s * (l / 2 - .07), .45, s * (l / 2 - .07), H, .16, .025, .1));
    for (const [a, b, c, d, e] of o.braces || []) add('matte', e ? curve(a, b, c, d, e) : beam(a, b, c, d, .1, .015, .08)); for (const [a, b, y] of o.rails || []) add('matte', beam(a, y, b, y, .11, .017, .084));
    if (g) { const at = y => l / 2 * (1 - y / g); for (const y of o.collars || [g * .42]) add('matte', beam(-at(y) + .02, H + y, at(y) - .02, H + y, .13, .02)); for (const x of o.studs || []) add('matte', beam(x, H, x, H + g * (1 - Math.abs(x) / (l / 2)) - .05, .1, .012, .08)); for (const s of [-1, 1]) add('matte', curve(s * l * .1, H + g * .44, s * l * .37, H + .06, s * .18, .1), beam(s * (l / 2 - .02), H - .17, 0, H + g - .19, .13, .005, .08)); }
    for (const q of o.win || []) casement(...q); for (const q of o.door || []) door(...q);
  }
  function door(x, w, hh) { // rustic boarded door with strap hinges and a rough bough for a frame
    const pt = k.archPts(w, hh, 'segment', 6); add('paint', put(plate(pt, .06, 0x3e5b49), { at: [x, .3, -.1] })); if (far) return;
    for (let i = 1; i < 6; i++) add('matte', box(.012, hh * .93, .02, 0x22352a, x - w / 2 + i * w / 6, .3 + hh * .465, -.075)); for (const y of [.75, 1.75]) add('metal', box(w * .72, .045, .02, 0x24262a, x - w * .1, y, -.062)); add('gold', orb(.03, 0xb8923e, x + w * .36, 1.3, -.05));
    const e = [[-w / 2 - .05, .2], [-w / 2 - .06, 1.2], [-w / 2 - .03, hh + .12], [0, hh + .38], [w / 2 + .03, hh + .12], [w / 2 + .06, 1.2], [w / 2 + .05, .2]].map(([a, b]) => [x + a, b, .04]); add('matte', k.tube(e, .06, BARK, 24, 6));
    add('stone', box(w + .3, .12, .4, 0xb0a690, x, .26, .16));
  }

  // ---- the plan (from the map, in the local frame)
  const RA = makeRoof({ x0: -1.58, x1: 4.35, half: 2.76, eave: 2.2, rise: 3.35, hip0: 2.1, cz: 2.24 });
  const RL = makeRoof({ x0: -7.1, x1: 2.2, half: 1.72, eave: 2.42, rise: 1.62, cz: -1.42 });
  const RC = makeRoof({ x0: -13.4, x1: -6.45, half: 2.1, eave: 2.15, rise: 2.65, hip0: 1.7, cz: -1.2 });
  const RS = makeRoof({ x0: 1.45, x1: 4.2, half: 1.62, eave: 2.15, rise: 2.1, hip0: -1.15, turn: -PI / 2, cx: -8.25, cz: -1.2 });
  const RN = makeRoof({ x0: 0, x1: 2.62, half: 1.6, eave: 2.15, rise: 2.2, turn: PI / 2, cx: -10.35, cz: -1.2 });
  roofs.slice().forEach(drawRoof);
  const E = (x, y, z, ry, f) => group({ at: [x, y, z], rot: [0, ry, 0] }, f), east = PI / 2, north = PI, west = -PI / 2;
  E(4.37, 5.55, 2.24, east, () => barge(2.76, 3.35, .32)); E(2.22, 4.04, -1.42, east, () => barge(1.72, 1.62, .2)); E(-6.43, 4.8, -1.2, east, () => barge(2.1, 2.65, .22));
  E(-8.25, 4.25, 3.02, 0, () => barge(1.62, 2.1, .24)); E(-10.35, 4.35, -3.84, north, () => barge(1.6, 2.2, .24));

  // keeper's lodge, nearest the road
  const WH = 2.72;
  E(3.9, 0, 2.24, east, () => { // the show gable
    wall(4.62, WH, { gable: 2.76, win: [[0, 3.22, .72, .92, 2, { hood: 0, curtain: 0 }]], posts: [-1.18, 1.18], braces: [[-2.2, .6, -1.25, 1.5, .12], [2.2, .6, 1.25, 1.5, -.12], [-2.2, 2.55, -1.25, 1.6, -.12], [2.2, 2.55, 1.25, 1.6, .12]], collars: [.42, 1.5], studs: [-.47, .47, -1.3, 1.3] });
    // square bay window with a tiled lean-to
    add('stone', box(2.1, .8, .55, STONE, 0, .4, .27)); add('matte', box(2.2, .1, .66, OAK, 0, .83, .3)); group({ at: [0, 0, .56] }, () => casement(0, .9, 1.94, 1.32, 4, { z: 0, sill: 0, hood: 0, box: 1 })); for (const s of [-1, 1]) { group({ at: [s * .97, 0, .28], rot: [0, s * PI / 2, 0] }, () => casement(0, .9, .52, 1.32, 1, { z: 0, sill: 0, hood: 0, curtain: 0 })); add('matte', box(.13, 1.4, .13, OAK, s * .97, 1.55, .56)); }
    add('matte', box(2.2, .12, .68, OAK, 0, 2.28, .31)); const B = new Tri(), P = (s, t, l) => [s, 2.36 + t * .5 + l * .86, .78 - t * .86 + l * .5]; tileSlope(B, null, P, .9, () => -1.22, () => 1.22, 77); B.q(P(-1.22, 0, 0), P(1.22, 0, 0), P(1.22, .9, 0), P(-1.22, .9, 0), 0x33241d); add('plain', B.geo()); for (const s of [-1, 1]) add('paint', box(.045, .12, .98, WHITE, s * 1.235, 2.6, .41, .537));
  });
  E(1.385, 0, -.07, north, () => wall(5.03, WH, { win: [[-1.45, .98, 1.15, 1.25, 2, { box: 1 }], [2.02, 1.1, .5, 1.05, 1]], door: [[1.0, .95, 2.0]], posts: [-2.1, -.78, .35, 1.62], braces: [[-.7, .6, .28, 1.6, .1], [-.7, 2.55, .28, 1.7, -.1]] }));
  E(1.385, 0, 4.55, 0, () => wall(5.03, WH, { win: [[-1.3, .98, 1.2, 1.25, 2, { box: 1 }], [1.35, .98, 1.2, 1.25, 2, { box: 1 }]], posts: [-2, -.6, .65, 2.05], braces: [[-.52, .6, .02, 2.55, 0], [.57, .6, .03, 2.55, 0]] }));
  E(-1.13, 0, 2.24, west, () => wall(4.62, WH, { win: [[.3, 1.0, 1.3, 1.2, 2]], posts: [-.45, 1.05, -1.3], braces: [[-1.38, .6, -2.2, 1.6, .1], [1.13, .6, 2.2, 1.6, -.1]] }));
  // the Society's room, on the island
  const WC = 2.62;
  E(-9.95, 0, -2.9, north, () => wall(6.1, WC, { win: [[-2.15, 1, .95, 1.2, 2, { cur: 0xc9d2d0 }]], posts: [-2.72, -1.55, 1.75], braces: [[1.85, .6, 2.9, 2.4, .08]] }));
  E(-10.35, 0, -3.4, north, () => wall(2.5, WC, { gable: 1.72, win: [[0, .95, 1.35, 1.3, 3, { box: 1 }]], posts: [-.76, .76], braces: [[-.82, .6, -1.15, 1.4, 0], [.82, .6, 1.15, 1.4, 0]], collars: [.6], studs: [0] }));
  for (const s of [-1, 1]) add('plain', box(.18, WC, .55, CREAM, -10.35 + s * 1.15, WC / 2, -3.1));
  E(-13, 0, -1.2, west, () => wall(3.4, WC, { win: [[0, .98, 1.2, 1.25, 2]], posts: [-.68, .68], braces: [[-.75, .6, -1.6, 1.7, .1], [.75, .6, 1.6, 1.7, -.1]] }));
  E(-6.9, 0, -1.2, east, () => wall(3.4, WC, { gable: 2.13, door: [[.2, .95, 2.0]], posts: [-.5, .9], studs: [0] }));
  E(-11.25, 0, .5, 0, () => wall(3.5, WC, { win: [[-.6, 1, .95, 1.2, 2]], posts: [-1.2, 0, .9] }));
  E(-8.25, 0, 2.6, 0, () => wall(2.5, WC, { gable: 1.62, win: [[0, .95, 1.2, 1.3, 2, { box: 1 }]], posts: [-.7, .7], braces: [[-.76, .6, -1.15, 1.4, 0], [.76, .6, 1.15, 1.4, 0]], collars: [.6], studs: [0] }));
  E(-9.5, 0, 1.55, west, () => wall(2.1, WC, { posts: [0], braces: [[.08, .6, .9, 2.4, .08]] })); E(-7, 0, 1.55, east, () => wall(2.1, WC, { win: [[0, 1.05, .8, 1.1, 1]], posts: [-.5, .5] }));

  // chimneys: tall brick stacks with paired octagonal shafts
  const stack = (x, z, y0, y1, n, ry = 0) => E(x, 0, z, ry, () => {
    const w = n * .46 + .12, br = 0x8d6a54; add('brick', box(w, y1 - y0 - 1.1, .56, br, 0, (y0 + y1 - 1.1) / 2, 0)); const b = y1 - 1.1; add('plain', box(w + .12, .09, .68, 0xb9a88a, 0, b, 0));
    for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * .48; add('brick', cyl(.17, .19, .95, 0x937058, 8, X, b + .5, 0, 0, PI / 8), cyl(.24, .18, .14, br, 8, X, b + 1.0, 0, 0, PI / 8), cyl(.24, .24, .06, 0x7d5f4c, 8, X, b + 1.1, 0, 0, PI / 8)); add('plain', lathe([[.13, 0], [.12, .28], [.16, .32], [.15, .4], [.1, .4], [.1, .1]], 0xa06f54, far ? 6 : 10, X, b + 1.12, 0)); }
  });
  stack(.95, 2.24, 4.6, 7.0, 2); stack(-11.35, -1.2, 3.9, 5.9, 2, PI / 2); stack(-.35, 4.25, 2.2, 5.6, 1);

  // ---- the bridge: tree trunks, boughs and boards over the inlet
  const trunk = (x, z, y0, y1, i) => {
    const seg = far ? 5 : 9, n = far ? 3 : 8, L = []; for (let q = 0; q < n; q++) { const f = q / (n - 1), r = (.135 - f * .03) * (1 + (q === 0 ? .35 : 0) + (h(i, q) - .5) * .22); L.push({ at: [x + (h(i, q + 20) - .5) * .06, y0 + (y1 - y0) * f, z + (h(i, q + 40) - .5) * .06], r }); } add('matte', k.shade(k.body(L, BARK, seg), (X, y, Z, c) => c.multiplyScalar(.8 + .4 * h(Math.round(Math.atan2(Z - z, X - x) * 3), i)))); if (far) return;
    for (const [q, s, yy] of [[1, 1, 1.35], [2, -1, .8], [3, 1, 2.0]]) { const a = h(i, q + 60) * 6; add('matte', rod([x, yy, z], [x + Math.cos(a) * .2, yy + .09, z + Math.sin(a) * .2], .045, BARK, .034, 6)); add('matte', cyl(.034, .034, .012, 0xb79a6e, 6, x + Math.cos(a) * .2, yy + .095, z + Math.sin(a) * .2, 0, 0, 0)); }
  };
  const bough = (a, b, r, i, sag = .05) => far ? rod(a, b, r, BARK, r, 4) : k.tube([a, ...[.3, .65].map((f, q) => a.map((v, w) => v + (b[w] - v) * f + (h(i * 5 + q, w) - .5) * sag * 2)), b], r, [BARK, 0x6a543f, 0x574333][i % 3], 6, 5);
  const DY = .34, TX = [1.8, .33, -1.12, -2.55, -3.98, -5.41, -6.75];
  TX.forEach((x, i) => { trunk(x, -2.62, i > 1 && i < 6 ? -.95 : 0, 2.68, i); if (i > 2 && i < 6) trunk(x, -.2, -.95, 2.68, i + 10); for (const z of i > 2 && i < 6 ? [-2.62, -.2] : [-2.62]) for (const s of [-1, 1]) if ((i || s < 0) && (i < 6 || s > 0)) add('matte', bough([x, 1.85, z], [x + s * .62, 2.6, z], .05, i * 2 + s + 1, .08)); });
  for (const z of [-2.62, -.2]) add('matte', bough([2.1, 2.64, z], [-7, 2.64, z], .095, z < -1 ? 1 : 2, .02)); for (const z of [-2.75, -.1, -1.4]) add('matte', bough([1.9, DY - .13, z], [-6.9, DY - .13, z], .1, 3, .01));
  const D = new Tri(); if (far) add('matte', box(8.8, .06, 2.9, 0x7c6750, -2.5, DY, -1.42)); else for (let i = 0; i < 50; i++) { const c = [0x7f6a52, 0x8a745a, 0x73604b, 0x86705a][Math.floor(h(i, 2) * 3.99)]; add('matte', box(.165, .05, 2.86 + h(i, 5) * .08, c, 1.83 - i * .176, DY - .01 + h(i, 6) * .008, -1.42)); }
  for (const z of [-2.62, -.2]) for (let i = z < -1 ? 0 : 2; i < 6; i++) { const a = TX[i], b = i === 2 && z > -1 ? TX[3] : TX[i + 1]; if (z > -1 && i === 2) { add('matte', bough([-1.13, 1.2, z], [b, 1.2, z], .042, 7), bough([-1.13, .5, z], [b, 1.15, z], .03, 8)); continue; } add('matte', bough([a, 1.22, z], [b, 1.22, z], .045, i), bough([a, .52, z], [b, .52, z], .035, i + 3), bough([a, .56, z], [b, 1.18, z], .03, i + 5), bough([a, 1.18, z + .03], [b, .56, z + .03], .03, i + 8)); if (!far) add('matte', bough([(a + b) / 2, .5, z], [(a + b) / 2, 1.24, z], .028, i + 2)); }
  add('stone', box(.45, .2, 1.7, 0xb0a690, 2.16, .1, -1.42)); // step up from the path
  // lanterns under the bridge roof
  for (const x of [1.1, -3.3]) { add('metal', cyl(.006, .006, 1.0, 0x222222, 5, x, 3.35, -1.42)); if (!far) add('metal', cyl(.02, .13, .1, 0x23262a, 6, x, 2.86, -1.42), cyl(.1, .1, .02, 0x23262a, 6, x, 2.52, -1.42)); add('glow', cyl(.1, .08, .28, 0xffc877, 6, x, 2.67, -1.42)); }

  // ---- the garden
  // ground: lawn, beds and a brick path from the gate
  add('cloth', prism(GARDEN, 0, .15, 0x586b38)); const bed = (r, y = .2) => add('cloth', prism(r, .02, y, SOIL));
  bed([[4.0, -.75], [6.55, -.75], [6.55, .55], [5.3, .55], [5.3, 4.9], [4.0, 4.9]]); bed([[2.45, -2.62], [6.55, -2.62], [6.55, -2.05], [2.45, -2.05]]); bed([[5.85, 1.3], [6.55, 1.3], [6.55, 7.75], [.4, 7.75], [-.2, 6.6], [.35, 6.45], [.75, 7.05], [5.85, 7.05]]); bed([[-.75, 4.65], [3.9, 4.65], [3.9, 5.25], [-.45, 5.25]]);
  bed([[2.0, -.72], [3.9, -.72], [3.9, -.1], [2.0, -.1]]);
  add('matte', prism([[2.3, -2.0], [6.75, -2.0], [6.75, -.82], [2.3, -.82]], .02, .165, 0x5c4a3c)); if (!far) { const b = [0x9b5a43, 0x8b4e3b, 0xa8674c, 0x7f4738, 0x94614c]; for (let i = 0; i < 21; i++) for (let j = 0; j < 11; j++) { const o = (i & 1) * .053, z = -1.97 + j * .106 + o; if (z > -.92) continue; const x = 2.32 + i * .21; D.q([x, .178, z + .096], [x + .2, .178, z + .096], [x + .2, .178, z], [x, .178, z], pick(b, i, j), .85 + .3 * h(j, i)); } add('plain', D.geo()); }
  if (!far) for (const [x0, z0, x1, z1] of [[2.45, -2.03, 6.5, -2.03], [4.0, -.79, 6.5, -.79]]) for (let i = 0, n = Math.round((x1 - x0) / .26); i <= n; i++) mound(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, .13, .24, WH2, { leaves: 14, blooms: 0, green: [0x35592c, 0x3f6632] }); // box edging
  const step = far ? 1.7 : 1;
  // under the show gable: tall at the wall, low in front
  for (let z = .15; z < 4.8; z += .42 * step) { const i = Math.round(z * 10); if (z < 1.1 || z > 3.4) spike(4.22 + h(i, 1) * .15, z, 1.55 + h(i, 2) * .55, i % 2 ? PINK : [0xb0284a, 0xf0d9a0], { holly: 1, fat: 1.5 }); mound(4.82 + h(i, 3) * .1, z, .27, .4, [LAV, PINK, WH2, BLUE][i % 4], { blooms: 18 }); mound(5.15, z + .2, .19, .22, [GOLD, WH2, RED2][i % 3], { leaves: 26, blooms: 12, size: .045 }); }
  for (let z = -.4; z < .5; z += .4 * step) for (let x = 5.4; x < 6.5; x += .42 * step) mound(x, z, .24, .38, [RED2, GOLD, BLUE, WH2, PINK][Math.round(x * 7 + z * 9 + 40) % 5], { blooms: 16 }); for (const x of [4.3, 4.75, 5.15]) spike(x, -.3, 1.0 + h(x * 10, 1) * .4, BLUE);
  // behind the fence on the forecourt side
  for (let x = 2.65; x < 6.5; x += .36 * step) { const i = Math.round(x * 10); mound(x, -2.33, .23, .42, [PINK, LAV, GOLD, WH2, RED2][i % 5], { blooms: 16 }); if (i % 3 === 0) spike(x + .16, -2.45, .95 + h(i, 4) * .35, i % 2 ? BLUE : PINK); }
  // along the outer fence
  for (let z = 1.55; z < 7.6; z += .44 * step) { const i = Math.round(z * 10); mound(6.15, z, .27, .5, [GOLD, BLUE, PINK, WH2, RED2, LAV][i % 6], { blooms: 17, size: .055 }); if (i % 2) spike(6.38, z + .2, 1.1 + h(i, 5) * .5, [BLUE, PINK, WH2][i % 3]); }
  for (let x = .3; x < 5.8; x += .46 * step) { const i = Math.round(x * 10); mound(x, 7.42, .28, .55, [PINK, WH2, LAV, GOLD][i % 4], { blooms: 15 }); if (i % 2) spike(x + .2, 7.62, 1.2 + h(i, 6) * .7, PINK, { holly: 1 }); }
  for (let x = -.3; x < 3.8; x += .4 * step) { const i = Math.round(x * 10 + 9); mound(x, 4.95, .22, .36, [RED2, WH2, LAV, GOLD][i % 4], { blooms: 14 }); }
  for (let x = 2.25; x < 3.8; x += .4 * step) mound(x, -.42, .23, .42, [PINK, WH2, RED2][Math.round(x * 5) % 3], { blooms: 16 });
  // kitchen plot: cabbages and a wigwam of runner beans
  bed([[1.2, 5.7], [4.9, 5.7], [4.9, 6.65], [1.2, 6.65]], .19); for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) { const x = 1.5 + i * .37, z = 5.95 + j * .42, s = ++id; for (let q = 0; q < (far ? 4 : 13); q++) { const t = q * 2.4, u = .25 + q * .055; leaf([x, G0 + .05, z], N3(Math.cos(t), 1.5 - u * 1.5, Math.sin(t)), .1, .15 + (q % 3) * .015, i % 2 ? 0x7fa08a : 0x8a6f95, .75 + q * .02, [x, G0 - .1, z]); } }
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, p = [4.4 + Math.cos(a) * .36, .15, 6.18 + Math.sin(a) * .36], q = [4.4 - Math.cos(a) * .05, 2.0, 6.18 - Math.sin(a) * .05]; add('matte', rod(p, q, .014, 0x9a7d50, .01, 4)); climb([p, q.map((v, w) => p[w] + (v - p[w]) * .92)], .09, 34, RED2, .028); }
  // roses: over the porch end, up the show gable and round the gate
  climb([[1.86, .3, -2.62], [1.84, 1.4, -2.66], [1.95, 2.45, -2.75], [2.2, 2.75, -2.6], [2.25, 3.4, -1.95]], .17, 330, PINK, .05); climb([[4.02, .3, 4.35], [4.05, 1.5, 4.4], [4.08, 2.5, 4.3], [4.1, 2.95, 3.5]], .15, 230, [0xf3e3b2, 0xf6eed5], .06);
  climb([[-6.8, .3, 2.75], [-6.9, 1.5, 2.75], [-7.0, 2.4, 2.7]], .18, 100, PINK, .055);
  const GX = 6.7, arch = [[GX, .1, -.8], [GX, 1.6, -.82], [GX, 2.2, -1.02], [GX, 2.38, -1.41], [GX, 2.2, -1.8], [GX, 1.6, -2.0], [GX, .1, -2.02]]; for (const s of [-.17, .17]) add('matte', far ? rod([GX + s, .1, -.8], [GX + s, 2.2, -.9], .03, OAK, .03, 4) : k.tube(arch.map(p => [p[0] + s, p[1], p[2]]), .026, OAK, 26, 5)); if (!far) for (let i = 0; i < 5; i++) for (const z of [-.8, -2.02]) add('matte', box(.36, .025, .025, OAK, GX, .45 + i * .3, z)); climb(arch, .15, 480, [0xd23a55, 0xe0627c, 0xc22745], .047);
  // cleft pale fence, a little uneven
  const pointed = (w, H, c) => { const B = new Tri(), a = w / 2, d = .011, P = [[-a, 0], [a, 0], [a, H], [0, H + .06], [-a, H]], f = P.map(p => [...p, d]), g = P.map(p => [...p, -d]); B.q(f[0], f[1], f[2], f[4], c); B.t(f[4], f[2], f[3], c); B.q(g[1], g[0], g[4], g[2], c); B.t(g[2], g[4], g[3], c); for (let i = 1; i < 5; i++) { const n = (i + 1) % 5; B.q(f[i], g[i], g[n], f[n], c, .85); } return B.geo(); };
  const pale = (a, b, i0) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), an = -Math.atan2(b[1] - a[1], b[0] - a[0]), n = Math.round(l / (far ? .5 : .125)); add('matte', box(l + .04, .2, .06, 0x5c4c3b, (a[0] + b[0]) / 2, .1, (a[1] + b[1]) / 2, 0, an)); for (const y of [.35, .72]) add('matte', box(l, .05, .035, 0x7a6750, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, 0, an)); for (let i = 0; i <= n; i++) { const f = i / n, q = i0 + i, post = i % 14 === 0 || i === n, H = post ? 1.02 : .84 + h(q, 1) * .1, w = post ? .09 : far ? .2 : .06, c = pick([0x8f7b62, 0x9d886c, 0x827059, 0xa08d74], q, 2), x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; add('matte', post || far ? box(w, H, post ? .09 : .02, c, x, .04 + H / 2, z, 0, an, 0) : put(pointed(w, H, c), { at: [x, .04, z], rot: [(h(q, 3) - .5) * .05, an, (h(q, 4) - .5) * .05] }));  } };
  pale([1.95, -2.75], [6.7, -2.75], 0); pale([6.7, -2.72], [6.7, -2.08], 60); pale([6.7, -.74], [6.7, 7.85], 70); pale([6.7, 7.85], [.3, 7.85], 150); pale([.3, 7.85], [-.9, 4.75], 210);
  for (let i = 0; i < 9; i++) add('paint', box(.022, .78 + .12 * Math.sin(i / 8 * PI), .075, 0x3e5b49, 6.72, .55 + .06 * Math.sin(i / 8 * PI), -1.93 + i * .13)); for (const y of [.38, .8]) add('paint', box(.03, .06, 1.12, 0x3e5b49, 6.7, y, -1.41));
  // name board by the gate
  const sign = (x, z, ry, y, w, hh, key, lines, sizes, bg, fg) => E(x, 0, z, ry, () => { add('matte', box(w + .06, hh + .06, .035, OAK, 0, y, 0)); for (const s of [-1, 1]) add('matte', box(.06, y + hh / 2 + .1, .05, OAK, s * w * .42, (y + hh / 2 + .1) / 2, -.03)); const g = k.card(w, hh, 0, y, .021); put(g, { rot: [0, ry, 0], at: [x, 0, z] }); extra.push(k.decal(g, 512, Math.round(512 * hh / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 5; c.strokeRect(12, 12, W - 24, H - 24); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => { c.font = `600 ${sizes[i]}px ${k.FONT}`; c.fillText(l, W / 2, H * (i + 1) / (lines.length + 1)); }); }, { key })); });
  sign(6.95, .15, east, .98, .92, .4, 'duck-name', ['DUCK ISLAND', 'COTTAGE'], [66, 66], '#23422f', '#efe6cc');

  // ---- waterside: flags and reeds by the inlet, and the residents
  for (const [x, z, n] of [[-1.0, -3.2, 26], [-.6, -3.6, 22], [-6.2, -3.3, 26], [-6.6, -3.9, 22], [-.95, .45, 22], [-1.0, 1.2, 20], [-6.3, .5, 26], [-6.2, 1.3, 22], [-1.0, 5.3, 24]]) { grass(x, .1, z, .95, n, 0x5d7d3a, .22); if (!far) for (let i = 0; i < 4; i++) { const a = h(i, n + x * 9) * 6; bloom([x + Math.cos(a) * .16, .92 + h(i, 4) * .15, z + Math.sin(a) * .16], [Math.cos(a) * .5, .85, Math.sin(a) * .5], .06, 0xf0cc2c, 0xd89a1c); } }
  for (const [x, z, s] of [[-12.9, -3.4, .4], [-12.1, -3.35, .34], [-8.0, -3.35, .36], [-7.3, -3.4, .4], [-13.5, -.2, .42], [-13.45, -2.3, .38], [-10.4, 1.1, .4], [-11.6, 1.05, .36], [-12.5, .95, .4], [-8.9, 3.1, .34], [-7.6, 3.1, .34], [-9.7, -3.9, .28], [-10.9, -3.9, .28]]) mound(x, z, s, s * 1.7, x < -11 ? [...WH2, ...PINK] : [...PINK, ...LAV], { leaves: 64, blooms: 20, size: .055 });
  add('leaf', F.geo());
  const duck = (x, z, yaw, o) => group({ at: [x, o.y ?? .13, z], rot: [0, yaw, 0], scale: o.s ?? 1 }, () => {
    const sg = far ? 5 : 10, [bodyC, breast, head, bill] = o.c; add('cloth', k.shade(k.body([{ at: [0, .2, .3], r: .012 }, { at: [0, .19, .22], r: [.05, .035] }, { at: [0, .165, .1], r: [.1, .085] }, { at: [0, .155, -.04], r: [.115, .1] }, { at: [0, .165, -.15], r: [.085, .085] }, { at: [0, .19, -.21], r: [.04, .045] }], bodyC, sg), (a, b, c, q) => { if (c < -.09) q.set(breast); else if (c > .2) q.set(o.tail); else q.multiplyScalar(.7 + .7 * h(Math.round(c * 40), Math.round(b * 30))); }));
    if (!o.swim) for (const s of [-1, 1]) add('matte', rod([s * .04, .08, 0], [s * .045, .01, -.01], .009, 0xe07a24, .009, 4), box(.05, .01, .07, 0xe07a24, s * .045, .008, -.035)); const ny = .3;
    add('cloth', k.body([{ at: [0, .17, -.16], r: .05 }, { at: [0, .235, -.195], r: .034 }, { at: [0, ny, -.2], r: .032 }], o.ring ? head : breast, sg), put(orb(.047, head, 0, 0, 0, 10, 8), { scale: [.9, .95, 1.15], at: [0, ny + .015, -.215] })); if (o.ring) add('cloth', cyl(.036, .038, .014, 0xf2efe6, 9, 0, .243, -.196));
    add('matte', put(orb(.026, bill), { scale: [.85, .38, 1.5], at: [0, ny + .002, -.285] })); if (!far) for (const s of [-1, 1]) add('matte', orb(.007, 0x0c0c0c, s * .037, ny + .03, -.235, 4, 3), put(orb(.1, bodyC), { scale: [.2, .55, 1.35], at: [s * .098, .175, .04] }));
  });
  const DRAKE = { c: [0xa9a59b, 0x5a3322, 0x1c5a3e, 0xd8c23a], ring: 1, tail: 0x1d1d1f }, HEN = { c: [0x6e543a, 0x7b6044, 0x5f4a34, 0xb0763a], tail: 0x9a8058 }, CHICK = { c: [0xb99a45, 0xe2c65c, 0xcfae4a, 0x4a4038], tail: 0x8a7236, s: .42 };
  duck(4.6, -3.6, 1.1, HEN); [[4.0, -3.45], [3.72, -3.62], [3.45, -3.42], [3.15, -3.58], [2.85, -3.44]].forEach(([x, z], i) => duck(x, z, -PI / 2 + (h(i, 1) - .5) * .7, CHICK)); duck(5.5, -4.1, -.7, DRAKE); duck(-3.1, -4.6, 2.3, { ...DRAKE, y: -.53, swim: 1 }); duck(-3.6, -5.3, 2.0, { ...HEN, y: -.53, swim: 1 });

  for (const s in bag) put(bag[s], { rot: [0, -A, 0] }); for (const e of extra) put(e.geo, { rot: [0, -A, 0] });
  return { parts: bag, extra };
}
