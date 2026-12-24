// Former City Hall. Eleven round floors, each a circle whose centre slides south as it climbs; the river side is one
// great curved window with the ramp winding up behind it. Angles are clockwise from north. The Scoop lies to the west.
const RINGS = [ // height, centre x, centre z, radius: measured from the map's floor by floor outlines
  [0, -3.9, -5, 20], [4, -3.5, -5, 23], [8, -3.7, -2.6, 24.2], [12, -3.7, -1.3, 24.4], [16, -3.7, 0, 24.2], [20, -3.8, 1.9, 23.7],
  [24, -3.9, 3.8, 22.7], [28, -3.9, 5.9, 21], [32, -3.9, 8.2, 18.8], [36, -3.9, 10.1, 16.5], [40, -4, 10.8, 15], [44.2, -4.1, 11.3, 13.5]];
const PI = Math.PI, TAU = PI * 2, A0 = 8, A1 = 36; // the great window runs from A0 to A1
const SC = { x: -49.6, z: -25, a: 17.6, b: 13.4, open: 22 * PI / 180, gap: 40 * PI / 180, tiers: 6, rise: .34, tread: .95 }; // the Scoop: `open` is where it opens, towards the river
const bank = h => { const e = Math.min(1, Math.max(0, (SC.open - SC.gap + PI * 2 - h) / .55)); return 2.9 * Math.min(1, Math.max(0, .5 - 1.6 * Math.sin(h - .1))) * e * (2 - e); }; // grass bank outside the Scoop, none on the City Hall side
const oval = (h, inset = 0) => [SC.x + Math.sin(h) * (SC.a - inset), SC.z - Math.cos(h) * (SC.b - inset)];
const arcs = (n, h0, h1) => Array.from({ length: n + 1 }, (_, i) => h0 + (h1 - h0) * i / n), S0 = SC.open + SC.gap, S1 = SC.open - SC.gap + TAU, DEEP = SC.tiers * SC.tread + .5;
const SIGN = { pos: [-25.6, -31.2], yaw: .5 }; // low stone with the name, facing the river walk

export const meta = {
  id: 'city_hall', name: 'City Hall (former)',
  about: 'Its floors step out to the south so that each one shades the one below; a ramp winds up behind the river window.',
  kind: 'landmark',
  at: [51.5048, -0.0786],
  replaces: [27408, 27409, 27410, 27411, 27412, 27413, 27414, 27415, 31225, 31226, 31227, ...Array.from({ length: 83 }, (_, i) => 34224 + i)],
  solid: [
    ...Array.from({ length: 10 }, (_, i) => { const h = arcs(10, S0, S1), m = (h[i] + h[i + 1]) / 2; return [oval(h[i], -bank(h[i])), oval(m, -bank(m)), oval(h[i + 1], -bank(h[i + 1])), oval(h[i + 1], DEEP), oval(h[i], DEEP)].map(p => p.map(v => +v.toFixed(2))); }),
    [[-1.7, -.3], [1.7, -.3], [1.7, .3], [-1.7, .3]].map(([x, z]) => [+(SIGN.pos[0] + x * Math.cos(SIGN.yaw) - z * Math.sin(SIGN.yaw)).toFixed(2), +(SIGN.pos[1] + x * Math.sin(SIGN.yaw) + z * Math.cos(SIGN.yaw)).toFixed(2)]),
  ],
};

export function build(k, detail) {
  const { THREE, hash, lerp, clamp } = k, V = (x, y, z) => new THREE.Vector3(x, y, z), far = detail > 0, col = new THREE.Color(), UP = V(0, 1, 0), DN = V(0, -1, 0);
  const sheet = () => ({ p: [], n: [], c: [], u: [] });
  // a flat four-sided (or three-sided) panel; the winding is put right from the outward direction
  const quad = (S, pts, hex, dir, { uv = [0, 0], use } = {}) => {
    const n = pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])).normalize(); let q = pts; if (n.dot(dir) < 0) { q = [...pts].reverse(); n.negate(); }
    const m = use || n; col.set(hex); for (const i of q.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) { const v = q[i]; S.p.push(v.x, v.y, v.z); S.n.push(m.x, m.y, m.z); S.c.push(col.r, col.g, col.b); S.u.push(...uv); }
  };
  const done = S => { const g = new THREE.BufferGeometry(); for (const [n, d, i] of [['position', S.p, 3], ['normal', S.n, 3], ['color', S.c, 3], ['uv', S.u, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(d, i)); return g; };
  const wob = (n, i, j, g) => n.clone().add(V(hash(i, j) - .5, hash(j, i + 7) - .5, hash(i + 3, j + 5) - .5).multiplyScalar(g)).normalize();

  // ---------- the shape
  const ring = y => { let i = 0; while (i < RINGS.length - 2 && y > RINGS[i + 1][0]) i++; const a = RINGS[i], b = RINGS[i + 1], f = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], f), lerp(a[2], b[2], f), lerp(a[3], b[3], f)]; };
  const dirOf = h => V(Math.sin(h), 0, -Math.cos(h)), P = (h, y, o = 0) => { const [x, z, r] = ring(y); return V(x + Math.sin(h) * (r + o), y, z - Math.cos(h) * (r + o)); };
  const half = y => { const t = clamp((y - A0) / (A1 - A0), 0, 1); return (54 - 15 * Math.pow(t, 1.7)) * PI / 180; }; // half-width of the great window
  const NB = far ? 32 : 66, NW = far ? 12 : 26; // bays round the back, and across the window sector where there is no window
  const angle = (i, y) => { const w = half(y); return i <= NB ? lerp(w, TAU - w, i / NB) : lerp(-w, w, (i - NB) / NW); };
  // floor k: walls lean from q0 (foot) to q1 (head). Where the floor above is bigger, the foot steps out too and leaves a soffit
  const wall = (kf, i, f, o = 0) => {
    const y0 = RINGS[kf][0], y1 = RINGS[kf + 1][0], y = lerp(y0, y1, f), h = angle(i, y), n = dirOf(h); if (!kf) { const p = P(h, 0, o); p.y = y; return p; }
    const a = P(h, y0), b = P(h, y1), grow = (b.x - a.x) * n.x + (b.z - a.z) * n.z, s = .62 * clamp(grow / .35, 0, 1), p = a.clone().lerp(b, s + (1 - s) * f); p.y = y; return p.addScaledVector(n, o);
  };

  const room = sheet(), skin = sheet(), trim = sheet(), pale = sheet(), dark = sheet(), clear = sheet(), glow = sheet(), stone = sheet(), panel = sheet(), turf = sheet(), blades = sheet();
  const SIL = [0xa9b3b9, 0xb3bcc0, 0xa1acb3, 0xaeb8bd], GL = [0x6c7d88, 0x758792, 0x657681, 0x7e909b];
  for (let kf = 0; kf <= 10; kf++) {
    const win = kf >= 2 && kf <= 8, bays = win ? NB : NB + NW, deck = kf === 9 ? 1.15 : kf === 10 ? .3 : .42, top = kf === 10;
    for (let i = 0; i < bays; i++) {
      const j = i + 1, hm = (angle(i, RINGS[kf][0] + 2) + (i === NB + NW - 1 ? angle(j, RINGS[kf][0] + 2) : angle(j, RINGS[kf][0] + 2))) / 2, wrap = i === NB; // bay NB starts the window sector at -w
      const W = (q, f, o) => wall(kf, wrap && q === i ? NB : q, f, o), h = wrap ? angle(NB, RINGS[kf][0] + 2) + (half(RINGS[kf][0] + 2) * 2 / NW) / 2 : hm, n = dirOf(h), h1 = hash(i, kf), h2 = hash(i + 50, kf);
      const band = (S, f0, f1, o, hex, opt) => quad(S, [W(i, f0, o), W(j, f0, o), W(j, f1, o), W(i, f1, o)], hex, n, opt);
      const zone = hash(Math.floor(i / 5) + 9, kf * 3 + 1), lit = zone > .4 ? .45 + .4 * zone + .15 * h1 : zone < .1 ? .3 : .04;
      // the projecting floor edge, and the underside out to it from the floor below
      const lip = kf ? .1 : .03;
      if (kf) { band(trim, 0, lip, deck, [0xb2babd, 0xb7bfc1, 0xadb5b9][Math.floor(h1 * 3)]); quad(trim, [W(i, lip, deck), W(j, lip, deck), W(j, lip, 0), W(i, lip, 0)], 0x9aa3a7, UP); quad(pale, [wall(kf - 1, i, 1, -.15), wall(kf - 1, j, 1, -.15), W(j, 0, deck), W(i, 0, deck)], 0xd3d5d1, DN); }
      if (top) { // plant floor under the roof: fine silver louvres
        const m = far ? 2 : 6; for (let q = 0; q < m; q++) { const f0 = lip + (1 - lip) * q / m, f1 = lip + (1 - lip) * (q + .72) / m; if (far) band(trim, f0, f1, .04, 0x5f696e); else { quad(trim, [W(i, f0, .16), W(j, f0, .16), W(j, f1, .02), W(i, f1, .02)], [0x8a9499, 0x939da1, 0x818b91][Math.floor(h1 * 3)], n); quad(dark, [W(i, f1, .02), W(j, f1, .02), W(j, lip + (1 - lip) * (q + 1) / m, .02), W(i, lip + (1 - lip) * (q + 1) / m, .02)], 0x2b3236, n); } } continue;
      }
      if (!kf) band(dark, 0, .04, .05, 0x3b4043); else band(skin, lip, .31, .05, SIL[Math.floor(h1 * 4)], { use: far ? undefined : wob(n, i, kf, .03) });
      // glass, tilted a hair differently in every bay so that it glitters
      const g0 = kf ? .31 : .04, nn = V(0, 0, 0).copy(W(j, g0, 0)).sub(W(i, g0, 0)).cross(W(i, .94, 0).sub(W(i, g0, 0))).normalize(); if (nn.dot(n) < 0) nn.negate();
      band(room, g0, .94, -.05, GL[Math.floor(h2 * 4)], { uv: [kf ? lit : .5 + .15 * h1, 1], use: wob(nn, i, kf + 20, .022) }); band(dark, .94, 1, .03, 0x4a5358);
      if (!far) { // mullions and the rail between panel and glass
        const t = V(-n.z, 0, n.x), w = .045, o = .17, A = f => W(i, f, 0), c = (f, s, oo) => A(f).addScaledVector(t, s * w).addScaledVector(n, oo);
        quad(trim, [c(lip, -1, o), c(lip, 1, o), c(1, 1, o), c(1, -1, o)], 0xb4bcbf, n); for (const s of [-1, 1]) quad(trim, [c(lip, s, o), c(lip, s, -.05), c(1, s, -.05), c(1, s, o)], 0x8f989c, t.clone().multiplyScalar(s));
        if (kf) { band(trim, .3, .33, .1, 0xc0c7ca); quad(trim, [W(i, .33, .1), W(j, .33, .1), W(j, .33, -.05), W(i, .33, -.05)], 0xaab2b5, UP); }
        if (h2 > .55 && kf) { const f0 = .8; band(trim, f0, f0 + .022, .02, 0x9aa3a7); }
        if (kf && kf < 9 && i % 2 === 0) { const a = wall(kf - 1, i, 1, .1), b = W(i, 0, deck - .1); if (a.distanceTo(b) > .75) { const m = a.clone().lerp(b, .5); m.y -= .02; const e = .11; quad(glow, [[-e, -e], [e, -e], [e, e], [-e, e]].map(([x, z]) => m.clone().addScaledVector(t, x).addScaledVector(n, z)), 0xffe2b8, DN); } }
      }
      if (kf === 9) { band(clear, lip, .36, deck - .1, 0xbcd0d2); if (!far) { band(trim, .355, .375, deck - .08, 0xd0d5d6); quad(trim, [W(i, .375, deck - .08), W(j, .375, deck - .08), W(j, .375, deck - .16), W(i, .375, deck - .16)], 0xd0d5d6, UP); } }
    }
  }

  // ---------- roof: a shallow cap of solar panels in rings round the plant
  { const [cx, cz, R] = ring(44.2), at = (h, r) => V(cx + Math.sin(h) * r, 44.35 + 1.5 * (1 - (r / R) ** 2), cz - Math.cos(h) * r), n = far ? 24 : 48;
    for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, m = dirOf((a + b) / 2); quad(trim, [at(a, R + .25), at(b, R + .25), at(b, R + .25).setY(43.9), at(a, R + .25).setY(43.9)], 0xb9c0c3, m); quad(skin, [at(a, R + .25), at(b, R + .25), at(b, 3), at(a, 3)], 0x7b8488, UP); quad(trim, [at(a, R + .25).setY(43.9), at(b, R + .25).setY(43.9), wall(10, 0, 1).setX(cx + Math.sin(b) * R).setZ(cz - Math.cos(b) * R).setY(43.9), V(cx + Math.sin(a) * R, 43.9, cz - Math.cos(a) * R)], 0x8f989c, DN); }
    for (const [r0, r1, c] of [[10.2, 13, 36], [6.9, 9.7, 26], [4, 6.4, 16]]) for (let i = 0; i < c; i++) { const a = (i + .06) / c * TAU, b = (i + .94) / c * TAU, up = v => { v.y += .22; return v; }; quad(panel, [up(at(a, r0)), up(at(b, r0)), up(at(b, r1)), up(at(a, r1))], [0x18243c, 0x1c2a45, 0x162036][i % 3], UP); if (!far) quad(trim, [up(at(a, r1)), up(at(b, r1)), at(b, r1), at(a, r1)], 0xa8afb2, dirOf((a + b) / 2)); }
  }

  // ---------- the great window: triangles of clear glass on a net of white tubes
  const rods = [], ROWS = far ? 7 : 14, M = far ? 6 : 12, tube = (a, b, r, hex, s = 5) => rods.push(k.rod(a.toArray(), b.toArray(), r, hex, r, s));
  const node = (j, v) => { const y = lerp(A0, A1, j / ROWS) + (j === 0 ? .4 : 0), w = half(y); return P(lerp(-w, w, v), y); }, line = j => j % 2 ? [0, ...Array.from({ length: M }, (_, i) => (i + .5) / M), 1] : Array.from({ length: M + 1 }, (_, i) => i / M);
  const CG = [0xa8c0c4, 0xb4cacc, 0x9fb8be], inward = p => p.clone().add(V(0, 0, .16));
  for (let j = 0; j < ROWS; j++) {
    const a = line(j), b = line(j + 1); let p = 0, q = 0;
    while (p < a.length - 1 || q < b.length - 1) { // zip the two rows together
      const adv = q === b.length - 1 || (p < a.length - 1 && a[p + 1] <= b[q + 1] + 1e-6 && !(a[p + 1] === b[q + 1] && j % 2)), A = node(j, a[p]), B = node(j + 1, b[q]), C = adv ? node(j, a[p + 1]) : node(j + 1, b[q + 1]), n = dirOf(lerp(-half(20), half(20), a[p])).add(V(0, .4, 0));
      quad(clear, [A, B, C], CG[Math.floor(hash(j, p * 2 + q) * 3)], n); if (p || q) tube(inward(A), inward(B), far ? .11 : .085, 0xe3e7e6);
      if (!far && adv && j) tube(inward(A), inward(C), .05, 0xccd3d3, 4); if (adv) p++; else q++;
    }
  }
  // its frame: a deep silver rib up each side
  for (const s of [0, 1]) { const N = far ? 7 : 28; for (let i = 0; i < N; i++) { const f = q => { const y = lerp(A0, A1, q / N), h = (s ? 1 : -1) * half(y), n = dirOf(h), t = V(-n.z, 0, n.x).multiplyScalar(s ? 1 : -1), p = P(h, y); return (a, o) => p.clone().addScaledVector(t, a).addScaledVector(n, o); }, a = f(i), b = f(i + 1), n = dirOf((s ? 1 : -1) * half(20)), t = V(-n.z, 0, n.x).multiplyScalar(s ? 1 : -1);
    quad(trim, [a(-.42, .5), a(.42, .5), b(.42, .5), b(-.42, .5)], 0xc9cfd1, n); quad(trim, [a(.42, .5), a(.42, -.3), b(.42, -.3), b(.42, .5)], 0xa5adb0, t); quad(trim, [a(-.42, .5), a(-.42, -.6), b(-.42, -.6), b(-.42, .5)], 0xa5adb0, t.clone().negate()); } }
  // sill along its foot
  for (let i = NB; i < NB + NW; i++) { const h0 = lerp(-half(8), half(8), (i - NB) / NW), h1 = lerp(-half(8), half(8), (i + 1 - NB) / NW), n = dirOf((h0 + h1) / 2), q = (h, y, o) => { const p = P(h, 8, o); p.y = y; return p; }; quad(trim, [q(h0, 8, .42), q(h1, 8, .42), q(h1, 8.4, .42), q(h0, 8.4, .42)], 0xc3cacc, n); quad(trim, [q(h0, 8.4, .42), q(h1, 8.4, .42), q(h1, 8.4, -.4), q(h0, 8.4, -.4)], 0x9aa3a7, UP); quad(pale, [q(h0, 8, .42), q(h1, 8, .42), q(h1, 8, -.4), q(h0, 8, -.4)], 0xd3d5d1, DN); }

  // ---------- inside: galleries round the back of the void, the chamber floor, and the ramp
  const deep = y => lerp(10.5, 5.2, clamp((y - 8) / 28, 0, 1)), back = (v, y, o = 0) => { const w = half(y), L = P(-w, y, -.5), R = P(w, y, -.5), p = L.lerp(R, v); p.z += Math.sin(PI * v) * deep(y) - o; p.y = y; return p; }, NI = far ? 6 : 16, NO = V(0, 0, -1);
  for (let i = 0; i < NI; i++) {
    const a = i / NI, b = (i + 1) / NI, w = half(8);
    quad(stone, [P(lerp(-w, w, a), 8.42, -.2), P(lerp(-w, w, b), 8.42, -.2), back(b, 8.42), back(a, 8.42)], 0x8b83a0, UP); // purple carpet of the debating chamber
    const w2 = half(36); quad(pale, [P(lerp(-w2, w2, a), 35.95), P(lerp(-w2, w2, b), 35.95), back(b, 35.95), back(a, 35.95)], 0xe4e4df, DN);
    for (let kf = 2; kf <= 8; kf++) { const y = kf * 4, G = .9, q = (v, yy, o) => { const p = back(v, y, o); p.y = yy; return p; }, h = hash(i + 80, kf);
      quad(room, [back(a, y + .1), back(b, y + .1), back(b, y + 3.95), back(a, y + 3.95)], 0x8a9a9d, NO, { uv: [.16 + .22 * h, 1] });
      if (kf > 2) { quad(pale, [q(a, y - .35, G), q(b, y - .35, G), q(b, y + .15, G), q(a, y + .15, G)], 0xeeeeea, NO); quad(pale, [q(a, y - .35, G), q(b, y - .35, G), q(b, y - .35, -2.2), q(a, y - .35, -2.2)], 0xdcdcd7, DN); quad(glow, [q(a, y - .37, G - .1), q(b, y - .37, G - .1), q(b, y - .37, G - .28), q(a, y - .37, G - .28)], 0xffe6c2, DN); if (!far) { quad(clear, [q(a, y + .15, G), q(b, y + .15, G), q(b, y + 1.15, G), q(a, y + 1.15, G)], 0xb8cfd0, NO); tube(q(a, y + 1.15, G), q(b, y + 1.15, G), .035, 0xd8dcdc, 4); } }
    }
  }
  { const TURNS = 2.6, N = far ? 40 : 150, Y0 = 9, Y1 = 34.2, at = q => { const t = q / N, y = lerp(Y0, Y1, t), h = t * TURNS * TAU + .4, w = half(y), [cx, cz, r] = ring(y), zf = cz - r, zb = cz - r * Math.cos(w) + deep(y), dz = (zb - zf) / 2, ex = r * Math.sin(w) * .62, ez = dz - 1.55; return (wd, up) => V(cx + Math.sin(h) * (ex + wd), y + up, (zf + zb) / 2 + .25 - Math.cos(h) * (ez + wd)); };
    for (let i = 0; i < N; i++) { const a = at(i), b = at(i + 1), O = a(1, 0).sub(a(0, 0)).normalize(), I = O.clone().negate(), wd = .95, sec = (w0, u0, w1, u1, hex, d, S = pale) => quad(S, [a(w0, u0), b(w0, u0), b(w1, u1), a(w1, u1)], hex, d);
      sec(wd, -.3, wd, .55, 0xf4f4f0, O); sec(wd, .55, wd - .09, .55, 0xf4f4f0, UP); sec(wd - .09, 0, wd - .09, .55, 0xe8e8e4, I); sec(-wd, 0, wd, 0, 0xb9b9b6, UP); sec(-wd, -.3, wd, -.3, 0xe6e6e1, DN); sec(-wd, -.3, -wd, .55, 0xf0f0ec, I); sec(-wd, .55, -wd + .09, .55, 0xf4f4f0, UP); sec(-wd + .09, 0, -wd + .09, .55, 0xe8e8e4, O); sec(wd - .3, -.32, wd - .12, -.32, 0xfff0d6, DN, glow);
      if (!far) { tube(a(wd - .04, 1.05), b(wd - .04, 1.05), .035, 0xc9cfd0, 4); if (i % 3 === 0) tube(a(wd - .04, .5), a(wd - .04, 1.05), .022, 0xc9cfd0, 4); } }
  }

  // ---------- on the ground: ringed paving, doors, the name, the Scoop
  const parts = {}, extra = [], add = (s, ...g) => (parts[s] ||= []).push(...g.flat(3)), [gx, gz, gr] = ring(0);
  { const [x, , z] = [-4.1, 0, 11.3]; add('matte', k.cyl(3.1, 3.1, 1.1, 0x747d82, far ? 12 : 32, x, 46.2, z), k.cyl(3.3, 3.3, .12, 0xa3abae, far ? 12 : 32, x, 46.8, z)); // plant drum, and the arm that lowers the window cleaners
    if (!far) { for (let q = 0; q < 4; q++) add('matte', k.cyl(3.17, 3.17, .07, 0x3a4246, 32, x, 45.85 + q * .22, z)); add('matte', k.box(1.3, .7, .9, 0x8c9599, x + .5, 47.2, z, 0, .7), k.rod([x + .5, 47.4, z], [x - 6.4, 47.15, z + 6.9], .13, 0xa3abae, .09, 6), k.rod([x + .5, 47.4, z], [x + 2.6, 47.5, z - 2.1], .17, 0x8c9599, .17, 6)); } }
  { const greys = [0x8f908d, 0x999a96, 0x868885, 0xa09f9a], rings = [[gr - .4, 23.6], [23.6, 23.85], [23.85, 26.6], [26.6, 26.85], [26.85, 30]], n = far ? 24 : 40;
    rings.forEach(([r0, r1], q) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, e = (h, r, y = .05) => V(gx + Math.sin(h) * r, y, gz - Math.cos(h) * r); quad(stone, [e(a, r0), e(b, r0), e(b, r1), e(a, r1)], q % 2 ? 0x4c4f50 : greys[Math.floor(hash(i, q) * 4)], UP); if (q === 4) quad(stone, [e(a, r1), e(b, r1), e(b, r1, -.02), e(a, r1, -.02)], 0x777977, dirOf((a + b) / 2)); } }); }
  if (!far) for (const d of [212, 318]) { // glass drums with a steel lid, to the park and to the river walk
    const h = d * PI / 180, seat = g => k.put(g, { at: [gx + Math.sin(h) * (gr + .3), 0, gz - Math.cos(h) * (gr + .3)], rot: [0, PI - h, 0] }), m = [k.cyl(1.75, 1.75, .3, 0xc4cacb, 32, 0, 2.75, 0), k.cyl(1.8, 1.8, .05, 0x54595a, 32, 0, .08, 0), k.box(2.9, .07, .05, 0xaab1b3, 0, 1.1, 0, 0, .6), k.box(2.9, .07, .05, 0xaab1b3, 0, 1.1, 0, 0, .6 + PI / 2)];
    for (let q = 0; q < 10; q++) { const e = q / 10 * TAU; m.push(k.box(.06, 2.5, .06, 0xaab1b3, Math.cos(e) * 1.66, 1.35, Math.sin(e) * 1.66)); } add('metal', seat(m)); add('clear', seat([k.paint(new THREE.CylinderGeometry(1.64, 1.64, 2.5, 28, 1, true), 0xa9bcc0, 0, 1.35, 0)])); add('glow', seat([k.cyl(.9, .9, .02, 0xffe6c2, 20, 0, 2.585, 0)]));
  }
  { const g = [k.rbox(3.3, 1.05, .5, .04, 0x5d6265, 0, .57, 0), k.box(3.5, .08, .7, 0x4a4e50, 0, .08, 0)], pl = { at: [SIGN.pos[0], 0, SIGN.pos[1]], rot: [0, -SIGN.yaw + PI, 0] }; add('plain', k.put(g, pl));
    if (!far) extra.push(k.decal(k.put(k.card(2.9, .72, 0, .58, .262), pl), 1024, 254, (c, w, h) => { c.fillStyle = '#585d60'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '14px'; c.font = `600 138px ${k.FONT}`; c.fillStyle = '#2c2f31'; c.fillText('CITY HALL', w / 2 + 9, h / 2 + 11); c.fillStyle = '#eceeea'; c.fillText('CITY HALL', w / 2 + 6, h / 2 + 6); }, { key: 'city-hall-name', rough: .6, glow: .7 })); }

  { const hs = arcs(far ? 20 : 60, S0, S1), O = (h, inset, y) => { const [x, z] = oval(h, inset); return V(x, y, z); }, T = SC.tiers, top = T * SC.rise, grey = [0x8f9395, 0x979b9c, 0x898e90, 0x9da0a0], cap = .5;
    const stair = i => !far && [6, 18, 30, 42, 54].some(c => i === c - 1 || i === c);
    for (let i = 0; i < hs.length - 1; i++) { const a = hs[i], b = hs[i + 1], n = dirOf((a + b) / 2), inn = n.clone().negate();
      quad(stone, [O(a, 0, -.02), O(b, 0, -.02), O(b, 0, top + .45), O(a, 0, top + .45)], grey[Math.floor(hash(i >> 1, 3) * 4)], n); quad(stone, [O(a, -.06, top + .45), O(b, -.06, top + .45), O(b, cap, top + .45), O(a, cap, top + .45)], 0x9a9d9d, UP); quad(stone, [O(a, cap, top + .45), O(b, cap, top + .45), O(b, cap, top), O(a, cap, top)], 0x7f8487, inn);
      const ba = bank(a), bb = bank(b), hi = w => (top + .1) * Math.min(1, w / 2.9), mid = (h, w, f) => O(h, -w * f, hi(w) * (1 - f * f * (1.6 - .6 * f)) - .02 * f); if (ba + bb > .02) for (let q = 0; q < 4; q++) quad(turf, [mid(a, ba, q / 4), mid(b, bb, q / 4), mid(b, bb, (q + 1) / 4), mid(a, ba, (q + 1) / 4)], [0x5c6640, 0x5a643e, 0x5e6842, 0x58623d][Math.floor(hash(i, q + 60) * 4)], n.clone().add(UP));
      if (!far && ba > .3 && bb > .3) for (let q = 0; q < 90; q++) { // long grass, so the bank is not a bare slope beside the path
        const f = hash(i * 97 + q, 71), v = .06 + hash(i * 97 + q, 72) * .92, p = mid(a, ba, v).lerp(mid(b, bb, v), f), w = hash(i * 97 + q, 73) * 6.28, l = .07 + hash(i * 97 + q, 74) * .1, c = [0x69744a, 0x616c43, 0x737b50, 0x59643c][q & 3];
        for (let j = 0; j < 3; j++) { const e = w + j * 2.1, x = Math.cos(e), z = Math.sin(e); quad(blades, [V(p.x - z * .016 + x * .03, p.y - .02, p.z + x * .016 + z * .03), V(p.x + z * .016 + x * .03, p.y - .02, p.z - x * .016 + z * .03), V(p.x + x * (.05 + l * .4), p.y + l, p.z + z * (.05 + l * .4))], c, n.clone().add(UP)); } }
      for (let t = 0; t < T; t++) { const y = top - t * SC.rise, i0 = cap + t * SC.tread, i1 = i0 + SC.tread, hx = grey[Math.floor(hash(i >> 2, t + 7) * 4)];
        quad(stone, [O(a, i0, y), O(b, i0, y), O(b, i1, y), O(a, i1, y)], 0x969a9b, UP); quad(stone, [O(a, i1, y), O(b, i1, y), O(b, i1, y - .09), O(a, i1, y - .09)], 0xa5a8a7, inn); quad(stone, [O(a, i1 - .05, y - .09), O(b, i1 - .05, y - .09), O(b, i1 - .05, y - SC.rise), O(a, i1 - .05, y - SC.rise)], hx, inn);
        if (!far) quad(stone, [O(a, i1, y - .09), O(b, i1, y - .09), O(b, i1 - .05, y - .09), O(a, i1 - .05, y - .09)], 0x55595c, DN);
        if (stair(i)) { const m = i1 + .42, z = y - SC.rise / 2; quad(stone, [O(a, i1 - .01, z), O(b, i1 - .01, z), O(b, m, z), O(a, m, z)], 0xb4b6b4, UP); quad(stone, [O(a, m, z), O(b, m, z), O(b, m, y - SC.rise), O(a, m, y - SC.rise)], 0x8e9293, inn); for (const [e, s] of [[a, -1], [b, 1]]) quad(stone, [O(e, i1 - .01, z), O(e, m, z), O(e, m, y - SC.rise), O(e, i1 - .01, y - SC.rise)], 0x8e9293, V(Math.cos(e) * s, 0, Math.sin(e) * s)); } }
      if (!far) { quad(clear, [O(a, .22, top + .45), O(b, .22, top + .45), O(b, .22, top + 1.2), O(a, .22, top + 1.2)], 0xb4cacc, n); tube(O(a, .22, top + 1.22), O(b, .22, top + 1.22), .03, 0xc9cfd0, 5); if (i % 3 === 0) tube(O(a, .22, top + .4), O(a, .22, top + 1.22), .025, 0xc9cfd0, 5); }
      if (!far && i % 4 === 2) quad(glow, [O(a, DEEP + .152 - .2, .2), O(b, DEEP + .152 - .2, .2), O(b, DEEP + .152 - .2, .26), O(a, DEEP + .152 - .2, .26)], 0xffdcae, inn);
    }
    // the cut ends, stepped like the seats
    for (const [h, s] of [[S0, -1], [S1, 1]]) { const d = V(Math.cos(h) * s, 0, Math.sin(h) * s); quad(stone, [O(h, 0, -.02), O(h, 0, top + .45), O(h, cap, top + .45), O(h, cap, -.02)], 0x868b8e, d); for (let t = 0; t < T; t++) { const y = top - t * SC.rise, i0 = cap + t * SC.tread; quad(stone, [O(h, i0, -.02), O(h, i0, y), O(h, i0 + SC.tread, y), O(h, i0 + SC.tread, -.02)], 0x868b8e, d); } }
    // stage floor: pale stone oval with dark rings, running out through the opening
    const n = far ? 24 : 60; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; [[0, 3], [3, 3.2], [3.2, 5.6], [5.6, 5.8], [5.8, 13.3]].forEach(([w0, w1], q) => { const f = (h, w) => { const e = w / 13.4; return V(SC.x + Math.sin(h) * SC.a * e, .06, SC.z - Math.cos(h) * SC.b * e); }; const pts = w0 ? [f(a, w0), f(b, w0), f(b, w1), f(a, w1)] : [f(a, w1), f(b, w1), f(a, 0)]; quad(stone, pts, q % 2 ? 0x5a5e60 : [0xa3a29c, 0x9b9b97, 0xaaa8a1][Math.floor(hash(i >> 1, q + 40) * 3)], UP); }); }
  }

  // ---------- office glass: behind it a room is found by following the eye's ray inside (ceiling lights, floor, back wall)
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .07, metalness: .72 }); mat.name = 'city-hall-glass';
  mat.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vL; varying vec3 vP, vD, vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = uv.x; vP = position; vM = normal; vD = position - (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying float vL; varying vec3 vP, vD, vM; uniform float uNight; float ch(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float room() {
          vec3 d = normalize(vD); vec2 m = normalize(vM.xz); float fl = floor(vP.y / 4.), y0 = fl * 4., up = step(0., d.y);
          float ty = (mix(y0 + .3, y0 + 3.7, up) - vP.y) / (abs(d.y) < .001 ? .001 : d.y), tw = 7. / max(.03, -dot(d.xz, m)), t = max(0., min(ty, tw)); vec3 q = vP + d * t; vec2 c0 = vec2(-3.9, mix(-5., 11., clamp((y0 - 4.) / 36., 0., 1.))), g = q.xz - c0; float r = length(g), an = atan(g.x, -g.y);
          float near = clamp(1.3 - fwidth(vP.y) * 2.4, 0., 1.), strip = smoothstep(.36, .4, abs(fract(r / 2.2) - .5)) * step(.16, fract(an * 11.14));
          float c = ty < tw ? mix(.16 + .1 * ch(vec2(floor(r * .7), floor(an * 18.))), mix(.62, .42 + 2. * strip, near), up) : .34 + .24 * ch(vec2(floor(an * 9.), fl));
          return mix(.55, c, near * .85 + .15) * mix(1., exp(-t * .06), .8);
        }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += room() * mix(vec3(.08, .092, .1), vec3(1., .85, .62) * vL * 1.15, uNight);');
  };
  mat.customProgramCacheKey = () => 'city-hall-glass';
  const lime = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }); lime.name = 'city-hall-white';
  lime.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * mix(vec3(.05), vec3(.64, .48, .3), uNight);'); }; lime.customProgramCacheKey = () => 'city-hall-white';
  extra.push({ geo: done(room), mat }, { geo: done(pale), mat: lime });
  add('matte', done(trim), done(dark), rods); add('paint', done(skin)); add('plain', done(stone)); add('cloth', done(turf)); if (!far) add('leaf', done(blades)); add('clear', done(clear)); add('glow', done(glow)); add('glass', done(panel));
  return { parts, extra };
}
