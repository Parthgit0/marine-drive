// A guardsman of the Coldstream Guards in full dress: red plume on the right, buttons in pairs. Front faces -z, so his right is +x.
// The legs are solved as two-bone chains from t and s.speed: a planted foot stays planted, and the hips ride on the straighter leg.
export const meta = {
  id: 'kings_guard', name: "King's Guard",
  about: 'Read the buttons: Grenadiers wear them singly, Coldstreams in twos, Scots in threes, Irish in fours and Welsh in fives.',
  kind: 'person', demo: { speed: 1.1 },
};
const RED = 0xa8101a, NAVY = 0x141a30, WHITE = 0xebe8df, TROU = 0x12141c, STRIPE = 0xb0141c, FUR = 0x100e0e, SKIN = 0xd09a7c, BRASS = 0xd9ac4e;
const GUN = 0x1d1f21, GREEN = 0x3b4231, STEEL = 0xc9ced2;
const HIP = [.086, .955], T = .43, S = .43, ANK = .095, BALL = .2, SH = [.194, 1.42, .004];

export function build(k, detail) {
  const { THREE, rod, paint, clamp, hash, mirror, put, shade, plate } = k, far = detail > 0, q = (a, b) => far ? b : a, V = (...a) => new THREE.Vector3(...a);
  const lean = g => { const p = g.attributes.position.array, keep = [], a = V(), b = V(), c = V(); for (let i = 0; i < p.length; i += 9) { a.fromArray(p, i); b.fromArray(p, i + 3); c.fromArray(p, i + 6); if (b.sub(a).cross(c.sub(a)).lengthSq() > 1e-16) keep.push(i / 9); } const o = new THREE.BufferGeometry(); for (const [n, t] of Object.entries(g.attributes)) { const z = t.itemSize * 3, A = new Float32Array(keep.length * z); keep.forEach((k, j) => A.set(t.array.subarray(k * z, k * z + z), j * z)); o.setAttribute(n, new THREE.BufferAttribute(A, t.itemSize)); } return o; };
  const skin = (...a) => lean(k.skin(...a)), lathe = (...a) => lean(k.lathe(...a));
  const cr = (a, b, c, d, f) => b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  const pw = (v, e) => Math.sign(v) * Math.abs(v) ** (2 / e);
  // ---- upright form: table of [y, half width, depth to the front, depth to the back, centre x, centre z]. w = angle from the front, growing towards his left
  const form = (tab, e = 2) => {
    const n = tab.length - 1, get = (i, c) => tab[clamp(i, 0, n)][c] ?? 0;
    const val = y => { let i = 0; const up = tab[n][0] > tab[0][0]; while (i < n - 1 && (up ? y > tab[i + 1][0] : y < tab[i + 1][0])) i++; const f = clamp((y - tab[i][0]) / (tab[i + 1][0] - tab[i][0]), 0, 1); return [1, 2, 3, 4, 5].map(c => cr(get(i - 1, c), get(i, c), get(i + 1, c), get(i + 2, c), f)); };
    const at = (y, w, off = 0) => { const [rx, f, b, cx, cz] = val(y), s = Math.sin(w), c = Math.cos(w); return [cx - pw(s, e) * (rx + off), y, cz - pw(c, e) * ((c > 0 ? f : b) + off)]; };
    const mesh = (ys, seg, hex, { cap = 3, warp, a0 = 0 } = {}) => { const W = Array.isArray(seg) ? seg : Array.from({ length: seg }, (_, j) => a0 + j / seg * Math.PI * 2), R = [...ys].sort((a, b) => a - b).map(y => W.map(w => { const p = at(y, w); return warp ? warp(p, w, y) : p; })), mid = r => { const m = r.reduce((a, p) => a.map((v, i) => v + p[i] / r.length), [0, 0, 0]); return r.map(() => m); }; if (cap & 1) R.unshift(mid(R[0])); if (cap & 2) R.push(mid(R[R.length - 1])); return skin(R, hex, { closeU: true }); };
    return { at, mesh, val };
  };
  // ribbon lying on a surface: L = centre points and N = sideways half-width vectors given by f(u) -> [left, right] seen from outside with u running up
  const ribbon = (f, n, hex) => skin(Array.from({ length: n + 1 }, (_, i) => f(i / n).reverse()), hex);
  const orb = (r, hex, a, b, at, rot = [0, 0, 0]) => put(paint(new THREE.SphereGeometry(1, a, b), hex), { at, rot, scale: r });
  const dome = (r, at, dir) => { const g = lathe([[r, 0], [r * .8, r * .42], [0, r * .62]], BRASS, 7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...dir).normalize())); g.translate(...at); return g; };
  const limb = (list, hex, seg, ref = [1, 0, 0]) => { // tube through [x,y,z,rx,ry]; ref keeps the section from twisting
    const P = list.map(p => V(...p)), F = V(...ref), rows = P.map((p, i) => { const t = P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), sx = F.clone().addScaledVector(t, -F.dot(t)).normalize(), sy = t.clone().cross(sx), [, , , rx, ry = rx] = list[i]; return Array.from({ length: seg }, (_, j) => { const a = (j + .5) / seg * Math.PI * 2; return p.clone().addScaledVector(sx, Math.cos(a) * rx).addScaledVector(sy, Math.sin(a) * ry).toArray(); }); });
    return skin([rows[0].map(() => P[0].toArray()), ...rows, rows[0].map(() => P[P.length - 1].toArray())], hex, { closeU: true });
  };
  const B = { cloth: [], matte: [], gold: [], metal: [] }, A = { cloth: [], matte: [], gold: [] };

  // ================================================================ tunic
  const tun = form([[.82, .201, .192, .186], [.87, .196, .181, .177], [.95, .184, .155, .158], [1.03, .164, .123, .128], [1.085, .151, .114, .108], [1.13, .152, .118, .104], [1.22, .16, .139, .113], [1.31, .17, .155, .124], [1.385, .178, .148, .127], [1.445, .182, .114, .112], [1.49, .162, .083, .09], [1.525, .078, .066, .074]], 2.12);
  B.cloth.push(shade(tun.mesh(q([.82, .87, .95, 1.03, 1.085, 1.13, 1.22, 1.31, 1.385, 1.445, 1.49, 1.525], [.82, 1.085, 1.33, 1.455, 1.525]), q(18, 7), RED, { a0: q(0, .39), warp: (p, w, y) => { if (!far && y < 1.03) { const f = (1.03 - y) / .21, d = 1 + .035 * f * Math.cos(w * 6); return [p[0] * d, y, p[2] * d]; } return p; } }), (x, y, z, c) => { if (y < .825) c.multiplyScalar(.7); else if (Math.abs(y - 1.085) < .08) c.multiplyScalar(.86); }));
  // white belt, brass clasp
  { const R = [[1.058, .004], [1.06, .009], [1.108, .009], [1.11, .003]].filter((_, i) => !far || i === 0 || i === 3).map(([y, o]) => Array.from({ length: q(18, 7) }, (_, j) => tun.at(y, j / q(18, 7) * Math.PI * 2 + q(0, .39), o + q(0, .006)))); B.matte.push(skin(R, WHITE, { closeU: true })); }
  // collar, blue with white piping and a gap at the front
  const col = form([[1.508, .078, .072, .076], [1.54, .064, .066, .066], [1.578, .062, .067, .062]]);
  B.cloth.push(col.mesh([1.508, 1.54, 1.578], q(16, 6), NAVY, { cap: 2 }));
  if (!far) {
    const bz = tun.at(1.084, 0, .013); B.gold.push(put(plate([[-.034, -.024], [.034, -.024], [.034, .024], [-.034, .024]], .006, BRASS), { at: bz }), put(lathe([[.021, 0], [.017, .005], [0, .008]], 0xf0dba0, 10), { at: [0, bz[1], bz[2] - .002], rot: [-Math.PI / 2, 0, 0] }));
    B.matte.push(skin([Array.from({ length: 16 }, (_, j) => col.at(1.573, j / 16 * Math.PI * 2, .003)), Array.from({ length: 16 }, (_, j) => col.at(1.5805, j / 16 * Math.PI * 2, .0025))], WHITE, { closeU: true }));
    const onT = (y, x0, off) => { const [rx] = tun.val(y); return tun.at(y, -Math.asin(clamp(x0 / rx, -1, 1) ** 1 * Math.abs(x0 / rx) ** .125), off); };
    // front edge, piped white: left side buttons over the right
    B.matte.push(ribbon(u => { const y = .822 + u * .237; return [onT(y, .014, .0045), onT(y, .022, .0045)]; }, 4, WHITE).clone(), ribbon(u => { const y = 1.112 + u * .4; return [onT(y, .014, .004), onT(y, .021, .004)]; }, 6, WHITE), ribbon(u => { const y = 1.512 + u * .066; return [col.at(y, -.03, .003), col.at(y, -.12, .003)]; }, 1, WHITE));
    // ten buttons in five pairs
    for (const y of [1.47, 1.44, 1.375, 1.345, 1.28, 1.25, 1.185, 1.155, 1.0, .97]) { const p = onT(y, -.004, .001), a = onT(y - .01, -.004, 0), b = onT(y + .01, -.004, 0); B.gold.push(dome(.0105, p, [0, b[2] - a[2], -(b[1] - a[1])])); }
    // back: vent, slashed skirt flaps, two buttons at the waist
    const bk = (y, x, off = .0045) => { const p = tun.at(y, Math.PI - Math.asin(clamp(-x / tun.val(y)[0], -1, 1)) , off); return p; };
    for (const s of [-1, 1]) { B.matte.push(ribbon(u => { const y = .823 + u * .217, x = s * (.05 + .012 * Math.sin(u * Math.PI * 2)); return [bk(y, x + .004), bk(y, x - .004)]; }, 6, WHITE)); for (const y of [1.036, .86]) B.gold.push(dome(.0095, bk(y, s * .034, .002), [0, 0, 1])); }
    B.cloth.push(ribbon(u => { const y = .822 + u * .22; return [bk(y, .004, .003), bk(y, -.004, .003)]; }, 2, 0x5c080c));
    // collar badges and shoulder straps
    for (const s of [-1, 1]) B.gold.push(dome(.011, col.at(1.545, s * .62, .001), [-s * .58, 0, -.8]));
  }
  // shoulder straps: blue, piped, running from collar to sleeve head
  if (!far) for (const s of [-1, 1]) {
    const st = (u, v, o) => { const x = .073 + u * .122, y = 1.533 - u * .028 - .03 * u * u + o; return [s * x, y - Math.abs(v) * .008, .006 + v * (.026 + .004 * u)]; }, strip = (v0, v1, o, hex, u0 = 0, u1 = 1) => skin([0, .5, 1].map(i => { const u = u0 + (u1 - u0) * i, r = [st(u, v0, o), st(u, (v0 + v1) / 2, o), st(u, v1, o)]; return s < 0 ? r.reverse() : r; }), hex);
    B.matte.push(strip(-1.2, 1.2, .004, WHITE, 0, 1.03)); B.cloth.push(strip(-.92, .92, .0065, NAVY, 0, .99)); B.gold.push(dome(.0095, st(.1, 0, .007), [s * .3, 1, 0]), dome(.013, st(.84, 0, .006), [s * .45, 1, 0]));
  }

  // ================================================================ head
  const hd = form([[1.572, .036, .06, .04, 0, -.012], [1.585, .05, .083, .056, 0, -.012], [1.602, .06, .092, .07, 0, -.012], [1.63, .067, .09, .08, 0, -.012], [1.665, .072, .09, .088, 0, -.012], [1.7, .0755, .09, .094, 0, -.012], [1.73, .077, .094, .096, 0, -.012], [1.77, .078, .094, .096, 0, -.012]], 2.15);
  const bump = (v, c, w) => Math.exp(-(((v - c) / w) ** 2));
  const face = (p, w, y) => { let [x, , z] = p; if (Math.cos(w) < 0) return p; const ax = Math.abs(x), nose = [[1.65, 0], [1.657, .010], [1.667, .0265], [1.684, .0185], [1.7, .011], [1.716, .006], [1.735, .003]]; let h = 0; for (let i = 0; i < nose.length - 1; i++) if (y >= nose[i][0] && y <= nose[i + 1][0]) h = nose[i][1] + (nose[i + 1][1] - nose[i][1]) * (y - nose[i][0]) / (nose[i + 1][0] - nose[i][0]);
    z -= h * bump(ax, 0, y < 1.68 ? .0145 : .0105); z -= .0055 * (bump(y, 1.6305, .005) + bump(y, 1.6435, .005)) * bump(ax, 0, .022); z += .002 * bump(y, 1.637, .003) * bump(ax, 0, .024); z += .0095 * bump(y, 1.703, .012) * bump(ax, .031, .015); z -= .004 * bump(y, 1.728, .008) * bump(ax, .03, .025); z -= .006 * bump(y, 1.601, .012) * bump(ax, 0, .022); z += .003 * bump(y, 1.617, .006) * bump(ax, 0, .03); z -= .003 * bump(y, 1.678, .012) * bump(ax, .045, .015); return [x, y, z]; };
  const W0 = [0, .09, .19, .32, .46, .68, 1, 1.45, 2.1], WS = [...W0, Math.PI, ...W0.slice(1).reverse().map(w => Math.PI * 2 - w)];
  B.matte.push(shade(hd.mesh(q([1.572, 1.585, 1.601, 1.617, 1.629, 1.637, 1.6445, 1.657, 1.667, 1.684, 1.701, 1.716, 1.735], [1.572, 1.63, 1.74]), q(WS, 6), SKIN, { cap: 1, warp: far ? undefined : face }), (x, y, z, c) => {
    if (far) return; const ax = Math.abs(x), f = z < -.07 ? 1 : 0, L = (ax < .016 ? 1 : ax < .026 ? .4 : 0) * f; c.lerp(new THREE.Color(0xa85f50), .5 * L * Math.max(bump(y, 1.6305, .0045), bump(y, 1.6435, .004))); if (f && ax < .016 && y > 1.655 && y < 1.66) c.multiplyScalar(.8); if (f && y > 1.655 && y < 1.71 && ax > .008 && ax < .02) c.multiplyScalar(.94); c.lerp(new THREE.Color(0xc4705a), .3 * bump(y, 1.672, .014) * bump(ax, .045, .018) * f); c.multiplyScalar(1 - .22 * bump(y, 1.704, .012) * bump(ax, .031, .02) * f); if (y < 1.59) c.multiplyScalar(.75); if (z > -.02 && y < 1.7 && y > 1.6 && ax > .05) c.lerp(new THREE.Color(0x4a3527), .35); }));
  if (!far) B.matte.push(ribbon(u => { const x = .023 - u * .046, y = 1.637 - .0022 * (2 * u - 1) ** 2, z = face(hd.at(y, -Math.asin(clamp(x / .067, -1, 1))), 0, y)[2] - .0035; return [[x, y - .0014, z], [x, y + .0014, z]]; }, 4, 0x4d251f));
  if (!far) for (const s of [-1, 1]) {
    B.matte.push(orb([.0125, .0056, .007], 0xe9e4dc, 6, 4, [s * .031, 1.7025, -.0905]), orb([.0058, .0054, .0025], 0x2a2a2c, 7, 3, [s * .0305, 1.7022, -.0967]), limb([[s * .0165, 1.7045, -.0945, .003, .003], [s * .031, 1.7085, -.0988, .0035, .0042], [s * .046, 1.7035, -.09, .0025, .003]], 0xa87660, 4, [0, 1, 0]));
    B.matte.push(orb([.008, .029, .017], 0xbd7f63, 6, 5, [s * .079, 1.672, .0], [-.12, s * .25, 0]));
  }
  // brass curb chain, worn on the chin
  if (!far) { const n = 22, L = []; for (let i = 0; i <= n; i++) { const a = -1 + 2 * i / n, w = Math.sin(a * Math.PI / 2) * 1.5, y = 1.612 + .085 * Math.abs(a) ** 2.1, p = face(hd.at(y, w, .0025), w, y), r = i % 2 ? .0032 : .0062; L.push([...p, r, r * .75]); } B.gold.push(limb(L, BRASS, 4, [0, 1, 0])); }

  // ================================================================ bearskin
  const fur = form([[1.69, .092, .108, .106, 0, -.008], [1.73, .115, .124, .127, 0, -.006], [1.8, .136, .135, .148, 0, -.004], [1.88, .15, .144, .163, 0, -.002], [1.96, .154, .148, .168, 0, 0], [2.04, .143, .138, .156, 0, .002], [2.1, .112, .107, .122, 0, .004], [2.135, .07, .066, .074, 0, .004], [2.15, .03, .03, .034, 0, .004]], 2.1);
  const hem = (p, w, y) => { const t = clamp((1.86 - y) / .17, 0, 1), c = Math.cos(w); return [p[0], y + t * (.026 * Math.max(0, c) ** 1.5 - .035 * Math.max(0, -c)), p[2]]; };
  const fy = q([1.69, 1.76, 1.88, 1.98, 2.06, 2.11, 2.137, 2.15], [1.69, 1.8, 1.96, 2.08, 2.135]);
  B.cloth.push(shade(fur.mesh(fy, q(13, 6), FUR, { warp: (p, w, y) => { const h = far ? .5 : hash(Math.round(w * 40), Math.round(y * 100)); const o = hem(p, w, y), g = 1 + (h - .5) * .07; return [o[0] * g, o[1], o[2] * g]; } }), (x, y, z, c) => c.multiplyScalar(.7 + 1.1 * hash(Math.round(x * 90), Math.round(y * 90 + z * 50)))));
  if (!far) { // locks of hair, combed down and out
    const P = [], N = [], C = [], c = new THREE.Color(), rowsN = 11;
    for (let i = 0; i < rowsN; i++) { const y = 1.715 + i / (rowsN - 1) * .415, m = Math.round(25 * Math.min(1, fur.val(y)[0] / .135)); for (let j = 0; j < m; j++) {
      const h = hash(i * 7 + 3, j * 13 + 1), h2 = hash(j * 5 + 2, i * 11 + 7), w = (j + (i % 2) * .5 + (h - .5) * .7) / m * Math.PI * 2, len = .05 + .035 * h2, yy = y + (h - .5) * .02, wd = (.0145 + .008 * h) / .14, y2 = yy - len, lo = Math.max(1.685, y2);
      const a = hem(fur.at(yy, w - wd, -.004), w, yy), b = hem(fur.at(yy, w + wd, -.004), w, yy), tip = hem(fur.at(lo, w + (h2 - .5) * .22, .012 + .012 * h), w, lo); tip[1] += y2 - lo; if (Math.cos(w) > .55 && tip[1] < 1.707) tip[1] = 1.707 + h * .008;
      const mid = hem(fur.at((yy + lo) / 2 + .008, w, .011 + .006 * h), w, (yy + lo) / 2); const n = V(-Math.sin(w), .15 + 2 * Math.max(0, y - 2.0), -Math.cos(w)).normalize(), nl = n.clone().add(V(Math.cos(w) * .5, 0, -Math.sin(w) * .5)).normalize(), nr = n.clone().add(V(-Math.cos(w) * .5, 0, Math.sin(w) * .5)).normalize();
      // seen from outside, growing w runs to his left: a is on the viewer's left at the back... keep the winding outward by test
      const tri = (p, r, s, np, nq, ns, k1) => { const e = V(...r).sub(V(...p)).cross(V(...s).sub(V(...p))); if (e.dot(n) < 0) { [r, s] = [s, r]; [nq, ns] = [ns, nq]; } P.push(...p, ...r, ...s); N.push(...np.toArray(), ...nq.toArray(), ...ns.toArray()); c.set(h > .86 ? 0x2c231f : 0x171414).multiplyScalar(.55 + h2 * .9); for (let z = 0; z < 3; z++) C.push(c.r * k1, c.g * k1, c.b * k1); };
      tri(a, mid, tip, nl, n, n, .9); tri(mid, b, tip, n, nr, n, 1.15);
    } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); B.cloth.push(g);
  }
  // the red plume, on his right
  B.cloth.push(shade(limb(q([[.128, 1.745, -.014, .006, .01], [.15, 1.775, -.014, .014, .02], [.166, 1.83, -.013, .018, .026], [.172, 1.885, -.012, .017, .025], [.17, 1.925, -.012, .012, .016], [.166, 1.95, -.012, .004, .006]], [[.108, 1.75, -.014, .012, .02], [.134, 1.84, -.013, .022, .028], [.136, 1.925, -.012, .016, .014]]), 0xc4101a, q(8, 4)), (x, y, z, c) => c.multiplyScalar(.65 + .6 * hash(Math.round(y * 200), Math.round(z * 300)))));
  if (!far) for (let i = 0; i < 24; i++) { // its hair, standing up and a little out
    const r = Math.floor(i / 6), u = (i % 6 + .5 * (r % 2) + .25) / 6 * 2 - 1, y = 1.77 + r * .042, a = u * 1.5, wx = .0165 - Math.max(0, r - 2) * .003, wz = .0235 - Math.max(0, r - 2) * .005, cx = .146 + Math.min(2, r) * .012, pt = (b, up, o) => [cx + up * .12 + Math.cos(b) * (wx + o), y + up, -.013 + Math.sin(b) * (wz + o)];
    const A0 = pt(a - .34, 0, 0), B0 = pt(a + .34, 0, 0), T0 = pt(a, .058 + .012 * hash(i, 9), .008 + .006 * hash(i, 4)); if (r > 2) T0[0] -= .006; const n = V(...B0).sub(V(...A0)).cross(V(...T0).sub(V(...A0))), out = n.x * Math.cos(a) + n.z * Math.sin(a) > 0 ? [A0, B0] : [B0, A0], g = new THREE.BufferGeometry(), v = .7 + .6 * hash(i, 17), cc = new THREE.Color(0xc4101a).multiplyScalar(v), nn = V(Math.cos(a), .2, Math.sin(a)).normalize();
    g.setAttribute('position', new THREE.Float32BufferAttribute([...out[0], ...out[1], ...T0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 2].flatMap(() => nn.toArray()), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(6), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute([.6, .6, 1.15].flatMap(m => [cc.r * m, cc.g * m, cc.b * m]), 3)); B.cloth.push(g);
  }

  // ================================================================ sleeves. Right arm hangs from its joint, closed fist, thumb to the front
  A.cloth.push(shade(limb(q([[-.052, .042, 0, .03, .04], [-.028, .042, 0, .039, .049], [-.008, .033, 0, .048, .058], [.004, .014, 0, .0535, .0635], [.012, -.03, 0, .056, .066], [.018, -.1, .001, .053, .061], [.022, -.2, .003, .048, .055], [.026, -.29, .003, .045, .052], [.027, -.38, -.006, .044, .05], [.026, -.47, -.018, .038, .044]], [[-.03, .045, 0, .035, .045], [.01, -.01, 0, .057, .067], [.026, -.29, .003, .045, .052], [.026, -.47, -.018, .038, .044]]), RED, q(9, 4)), (x, y, z, c) => { if (Math.abs(y + .29) < .02 && z < 0) c.multiplyScalar(.8); }));
  A.cloth.push(limb([[.026, -.455, -.0155, .0435, .05], [.0255, -.56, -.03, .038, .045]], NAVY, q(9, 4)));
  A.matte.push(limb(q([[.0255, -.55, -.029, .026, .033], [.025, -.58, -.034, .024, .036], [.021, -.615, -.038, .027, .044], [.018, -.65, -.04, .027, .043], [.016, -.676, -.04, .018, .032]], [[.0255, -.55, -.029, .027, .036], [.018, -.62, -.038, .03, .046], [.016, -.68, -.04, .018, .03]]), WHITE, q(8, 4)));
  if (!far) {
    for (let i = 0; i < 4; i++) A.matte.push(limb([[.036, -.612 - .002 * i, -.066 + i * .019, .009, .0095], [.041, -.645, -.068 + i * .019, .0105, .0098], [.022, -.678 + i * .001, -.066 + i * .018, .01, .009], [.002, -.655, -.064 + i * .018, .008, .0085]], i % 2 ? 0xe2dfd5 : WHITE, 4, [0, 0, 1]));
    A.matte.push(limb([[.01, -.592, -.066, .009, .01], [.012, -.625, -.083, .0105, .0105], [.016, -.668, -.084, .0085, .009]], WHITE, 5));
    A.matte.push(limb([[.026, -.449, -.0145, .0445, .051], [.026, -.457, -.0155, .0448, .0515]], WHITE, 9));
    for (const [y, r] of [[-.43, 0], [-.448, 0], [-.505, .001], [-.525, .001]]) A.gold.push(dome(.0085, [.068 - (y < -.5 ? .0035 : 0), y, -.012 + (y + .43) * .16], [1, 0, 0]));
    A.matte.push(ribbon(u => { const x = .0715 - u * .004, y = -.535 + u * .125; return [[x - .001, y, -.012 + (1 - u) * -.018 + .02], [x - .001, y, -.012 + (1 - u) * -.018 - .02]].reverse(); }, 1, WHITE).translate(.0, 0, 0)); A.cloth.push(ribbon(u => { const x = .0732 - u * .004, y = -.53 + u * .115; return [[x, y, -.012 + (1 - u) * -.018 - .0155], [x, y, -.012 + (1 - u) * -.018 + .0155]]; }, 1, NAVY));
    for (const g of A.gold) g.translate(.004, 0, -.006);
  }
  // left arm: elbow at the side, forearm level, butt of the rifle in the palm
  const E = [-.247, 1.165, .035], W = [-.212, 1.128, -.205];
  B.cloth.push(limb(q([[-.142, 1.462, .004, .03, .04], [-.172, 1.465, .004, .042, .054], [-.188, 1.456, .004, .05, .061], [-.2, 1.434, .004, .0555, .0655], [-.208, 1.39, .006, .056, .065], [-.226, 1.35, .014, .054, .061], [-.24, 1.25, .026, .05, .054], [-.247, 1.185, .03, .05, .053], [-.246, 1.148, .004, .046, .052], [-.236, 1.138, -.05, .045, .05], [-.224, 1.132, -.125, .042, .045]], [[-.16, 1.465, .004, .035, .045], [-.202, 1.41, .005, .057, .067], [-.247, 1.18, .03, .05, .055], [-.224, 1.132, -.125, .042, .045]]), RED, q(9, 4)));
  B.cloth.push(limb([[-.2255, 1.1325, -.115, .046, .049], [-.212, 1.127, -.205, .038, .041]], NAVY, q(9, 4)));
  if (!far) B.matte.push(limb([[-.2262, 1.1328, -.109, .0465, .0495], [-.225, 1.1322, -.117, .047, .05]], WHITE, 9));

  // ================================================================ the rifle, drawn lying down: x to the muzzle, y up, then laid on the shoulder
  {
    const R = [], G = [], M = [], Wt = [], pl = (pts, d, hex, b = .004) => plate(pts, d, hex, [], far ? 0 : b), bx = (x0, x1, y0, y1, d, hex) => k.box(x1 - x0, y1 - y0, d, hex, (x0 + x1) / 2, (y0 + y1) / 2, 0);
    R.push(pl([[0, -.112], [.03, -.115], [.075, -.045], [.3, -.036], [.3, .034], [.02, .034], [0, .024]], .044, GREEN), pl([[.17, -.036], [.235, -.036], [.252, -.12], [.27, -.172], [.21, -.182], [.187, -.12]], .026, GUN, 0));
    R.push(bx(.29, .5, -.03, .03, .036, GUN), pl([[.47, -.036], [.66, -.03], [.66, .026], [.47, .034]], .048, GREEN));
    if (!far) { R.push(pl([[.31, -.03], [.352, -.03], [.342, -.125], [.3, -.12]], .03, GREEN, 0), bx(.35, .41, -.062, -.057, .012, GUN), bx(.405, .411, -.06, -.03, .012, GUN), pl([[.27, .03], [.47, .03], [.45, .062], [.43, .078], [.31, .078], [.29, .06]], .022, GUN, 0), bx(.105, .155, -.018, .018, .049, 0x2a2d2f)); for (let i = 0; i < 3; i++) R.push(bx(.505 + i * .046, .53 + i * .046, -.006, .014, .0495, 0x23281e)); }
    R.push(rod([.65, 0, 0], [.785, 0, 0], .0105, GUN, .0105, q(8, 4)));
    if (!far) R.push(rod([.7, 0, 0], [.782, 0, 0], .0145, 0x17181a, .0145, 8), bx(.655, .675, 0, .05, .012, GUN));
    M.push(far ? pl([[.76, -.012], [.93, -.012], [.97, .008], [.76, .012]], .006, STEEL) : pl([[.775, -.016], [.92, -.016], [.972, .006], [.93, .012], [.775, .012]], .0045, STEEL, 0)); if (!far) M.push(rod([.735, 0, 0], [.795, 0, 0], .0165, 0x9a9fa3, .0165, 8));
    // white sling drawn tight down the outer side
    if (!far) for (const s of [-1, 1]) if (s < 0) Wt.push(put(k.box(.6, .024, .003, WHITE), { at: [.33, -.034, -.0265], rot: [0, 0, .055] }), bx(.615, .64, -.036, .03, .055, WHITE));
    const d = V(.02, .8, .6).normalize(), dn = V(-.62, .47, -.62); dn.addScaledVector(d, -dn.dot(d)).normalize(); const up = dn.clone().negate(), z = d.clone().cross(up), m = new THREE.Matrix4().makeBasis(d, up, z).setPosition(-.176, 1.145, -.262);
    for (const g of [...R, ...G, ...M, ...Wt]) g.applyMatrix4(m); B.matte.push(R, Wt); B.metal.push(M);
    // gloved hand under the butt
    B.matte.push(limb(q([[-.213, 1.127, -.195, .029, .031], [-.208, 1.122, -.225, .034, .025], [-.2, 1.118, -.262, .042, .019], [-.196, 1.122, -.295, .036, .015]], [[-.213, 1.127, -.195, .03, .031], [-.198, 1.12, -.29, .04, .02]]), WHITE, q(8, 4)));
    if (!far) { for (let i = 0; i < 4; i++) B.matte.push(limb([[-.235 + i * .02, 1.118, -.285, .0098, .0095], [-.236 + i * .021, 1.124, -.323, .0098, .0095], [-.232 + i * .02, 1.153, -.334, .009, .009], [-.226 + i * .018, 1.176, -.326, .007, .007]], i % 2 ? 0xe2dfd5 : WHITE, 5)); B.matte.push(limb([[-.24, 1.13, -.225, .012, .012], [-.254, 1.155, -.25, .0105, .0105], [-.25, 1.185, -.272, .008, .008]], WHITE, 5)); }
  }
  // empty scabbard on the left hip in its white frog
  if (!far) { B.matte.push(rod([-.176, 1.06, .055], [-.2, .82, .1], .013, 0x101113, .0165, 6), put(k.box(.012, .085, .05, WHITE), { at: [-.183, 1.03, .062], rot: [-.17, 0, -.1] })); B.gold.push(orb([.011, .014, .011], BRASS, 6, 4, [-.2, .815, .101])); }

  // ================================================================ legs, trousers cut to break on the boot
  const leg = s => {
    const th = form([[.04, .055, .05, .07, 0, 0], [0, .07, .062, .085, 0, 0], [-.1, .08, .078, .088], [-.25, .074, .08, .078], [-.4, .063, .069, .066], [-.45, .06, .064, .062]].reverse(), 2.1), sh = form([[-.375, .055, .064, .066, 0, .004], [-.3, .059, .069, .074, 0, .004], [-.2, .06, .071, .076, 0, .002], [-.08, .061, .068, .068], [0, .0615, .067, .064], [.045, .05, .052, .05]], 2.1);
    const crease = (p, w) => [p[0], p[1], p[2] - .007 * Math.max(0, Math.cos(w)) ** 14 + .005 * Math.max(0, -Math.cos(w)) ** 14], brk = (p, w, y) => { const c = crease(p, w); if (y < -.36) c[1] += .02 * Math.cos(w) - .006; return c; };
    const band = (f, y0, y1, n) => ribbon(u => { const y = y0 + (y1 - y0) * u, a = -s * Math.PI / 2, e = .13; return [f.at(y, a + e, .003), f.at(y, a - e, .003)]; }, n, STRIPE);
    const thigh = [th.mesh(q([-.45, -.4, -.22, -.06, .03], [-.45, -.07]), q(12, 5), TROU, { warp: crease, cap: q(2, 0) }), band(th, -.45, q(0, -.07), q(4, 1))], shin = [sh.mesh(q([-.375, -.3, -.16, 0, .045], [-.395, .03]), q(12, 5), TROU, { warp: brk, cap: q(3, 1) }), band(sh, -.375, .02, q(4, 1))];
    const bt = form([[-.095, .043, .2, .07], [-.072, .0445, .203, .074], [-.068, .0475, .208, .076], [-.045, .046, .196, .074], [-.022, .043, .155, .07], [0, .041, .1, .066], [.045, .044, .06, .058]], 2.35);
    const boot = shade(bt.mesh(q([-.095, -.071, -.067, -.043, -.018, .045], [-.095, -.04, .06]), q(12, 5), 0x121315, { cap: q(3, 1), warp: (p, w, y) => [p[0] * (p[2] < -.02 ? 1.06 : .9) - s * .006 * clamp(-p[2] / .2, 0, 1), y, p[2]] }), (x, y, z, c) => { if (y < -.07) c.multiplyScalar(.6); });
    return { thigh, shin, boot };
  };
  const J = { body: { at: [0, 0, 0], parts: B }, armR: { at: SH, parent: 'body', parts: A } };
  for (const [n, s] of [['L', -1], ['R', 1]]) {
    const l = leg(s); J['hip' + n] = { at: [s * HIP[0], HIP[1], 0], parts: far ? { matte: l.thigh } : { cloth: l.thigh } };
    J['knee' + n] = { at: [0, -T, 0], parent: 'hip' + n, parts: far ? { matte: [...l.shin, put(l.boot, { at: [0, -S, 0] })] } : { cloth: l.shin } };
    if (!far) J['foot' + n] = { at: [0, -S, 0], parent: 'knee' + n, parts: { paint: l.boot } };
  }
  if (far) for (const j of Object.values(J)) j.parts = { matte: Object.values(j.parts) };

  // ================================================================ drill
  const DUTY = .58,  STEP = .68, RISE = .56, ss = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lift = (f, g) => [f + BALL - BALL * Math.cos(g) - ANK * Math.sin(g), -BALL * Math.sin(g) + ANK * Math.cos(g)]; // foot pitched g about the ball
  const foot = (p, w) => { // ankle [forward, up, pitch] in the hips' frame
    const C = 2 * STEP * w, F = .30 * w;
    if (p < DUTY) { const g = -RISE * w * ss((p - .34) / (DUTY - .34)); return [...lift(F - C * p, g), g]; }
    const u = (p - DUTY) / (1 - DUTY), [f0, y0] = lift(F - C * DUTY, -RISE * w), v = -C * (1 - DUTY), a = u * u * (3 - 2 * u), h1 = u * (1 - u) ** 2, h2 = u * u * (u - 1);
    return [f0 + (F - f0) * a + v * (h1 + h2), y0 + (ANK - y0) * a + .03 * w * Math.sin(Math.PI * u) ** 1.5, -RISE * w * (1 - ss(u * 1.02)) - .1 * w * Math.sin(Math.PI * u)];
  };
  return {
    joints: J,
    animate(J, t, s) {
      const sp = s?.speed ?? 0, w = ss(sp / .7), ph = sp * t / (2 * STEP) * (w > 0 ? 1 / Math.max(w, .25) : 0), pL = ((ph % 1) + 1) % 1, pR = (pL + .5) % 1, L = foot(pL, w), R = foot(pR, w), full = T + S - .0012;
      const top = f => f[1] + Math.sqrt(Math.max(.01, full * full - f[0] * f[0])), K = .003 * w + 1e-5, tops = [top(L), top(R), HIP[1] + .008], lo = Math.min(...tops), hy = Math.min(HIP[1] - .0012, lo - K * Math.log(tops.reduce((a, v) => a + Math.exp((lo - v) / K), 0) / (1 + 2 * (1 - w))));
      for (const [n, f, sd] of [['L', L, -1], ['R', R, 1]]) {
        const D = hy - f[1], r = Math.min(full, Math.hypot(D, f[0])), a = Math.atan2(f[0], D) + Math.acos(clamp((T * T + r * r - S * S) / (2 * T * r), -1, 1)), b = Math.acos(clamp((T * T + S * S - r * r) / (2 * T * S), -1, 1)) - Math.PI;
        const h = J['hip' + n]; h.position.y = hy; h.rotation.set(a, -sd * (.24 - .17 * w), -sd * (.04 - .012 * w)); J['knee' + n].rotation.x = b; if (J['foot' + n]) J['foot' + n].rotation.set(f[2] - a - b, 0, sd * .03);
      }
      const c = Math.cos(pL * Math.PI * 2 + .15), br = Math.sin(t * 1.5) * (1 - w);
      J.body.position.set(0, hy - HIP[1] + .001 * br, 0); J.body.rotation.set(.004 * br, .035 * w * c, .008 * w * Math.sin(pL * Math.PI * 2));
      J.armR.rotation.set((c > 0 ? .8 : .52) * w * c, 0, .015);
    },
  };
}
