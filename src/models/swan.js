export const meta = {
  id: 'swan', name: 'Mute swan',
  about: 'The Crown may claim any unmarked mute swan in open water, and swans on the Thames are counted each July at Swan Upping.',
  kind: 'animal',
  demo: { speed: 1 },
};

// y = 0 is the water line. Everything hangs from the joint 'hull', which bobs; 'neck' sways on it and 'head' nods on that.
export function build(k, detail) {
  const { THREE, lerp, clamp, hash, paint, skin, shade } = k, far = detail > 0;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), WHITE = 0xf3f1ea, tone = (c, f, r = 1, b = 1) => { c.r *= f * r; c.g *= f; c.b *= f * b; };
  const ball = (r, hex, a, b, ...p) => paint(new THREE.SphereGeometry(r, a, b), hex, ...p);
  // smooth curve through rows of numbers
  const curve = (P, t) => { const n = P.length - 1, q = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)); };
  // rings along a path in the x = 0 plane, closed at both ends. The side axis is always x, so an S bend never twists
  const loft = (P, n, seg, hex = WHITE) => {
    const C = Array.from({ length: n }, (_, i) => curve(P, i / (n - 1))), cap = c => Array.from({ length: seg }, () => [0, c[0], c[1]]);
    const rows = C.map(([y, z, rx, ry], i) => { const p = C[Math.max(0, i - 1)], q = C[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ty = (q[0] - p[0]) / l, tz = (q[1] - p[1]) / l; return Array.from({ length: seg }, (_, j) => { const a = j / seg * Math.PI * 2, u = Math.sin(a) * Math.max(ry, .001); return [Math.cos(a) * Math.max(rx, .001), y + tz * u, z - ty * u]; }); });
    return skin([cap(C[0]), ...rows, cap(C[n - 1])], hex, { closeU: true });
  };

  // ---- hull: full breast in front, wedge of tail behind. rows: y, z, half width, half height
  const HULL = [[.125, -.43, .015, .02], [.12, -.418, .07, .075], [.105, -.375, .13, .135], [.09, -.28, .18, .172], [.078, -.12, .21, .182], [.07, .07, .213, .18], [.08, .24, .178, .155], [.12, .4, .108, .1], [.17, .52, .058, .048], [.2, .6, .02, .014]], hull = loft(HULL, far ? 9 : 16, far ? 10 : 16);
  shade(hull, (x, y, z, c) => { const wet = clamp(1 - (y - .005) / .05, 0, 1); tone(c, 1 - wet * .3, 1, 1 - wet * .1); const under = .17 * clamp((y - .13) / .09, 0, 1) * clamp((z + .22) / .14, 0, 1) * clamp((.5 - z) / .12, 0, 1); tone(c, 1 - under, 1, 1.02); });

  // ---- wings, arched as sails. A fan of rays from the shoulder: a = 0 along the flank .. 1 the high front edge, r = 0 shoulder .. 1 feather tips
  const O = [.135, .17, -.265], MID = [[.285, .035, .13], [.295, .13, .12], [.29, .235, .05], [.265, .33, -.06], [.215, .37, -.19]], TIP = [[.03, .235, .555], [.055, .335, .5], [.075, .425, .385], [.09, .475, .235], [.1, .475, .075]];
  const S = (a, r) => { const m = curve(MID, a), e = curve(TIP, a), q = 1 - r; return V(...[0, 1, 2].map(j => q * q * (O[j] + (j === 1 ? a * .05 : 0)) + 2 * q * r * m[j] + r * r * e[j])); };
  const N = (a, r) => { const h = .01, R = Math.max(r, .06), da = S(a + (a > .5 ? 0 : h), R).sub(S(a - (a > .5 ? h : 0), R)), dr = S(a, Math.min(1, R + h)).sub(S(a, R - h)); return dr.cross(da).normalize(); };
  { var sign = N(.4, .5).x > 0 ? 1 : -1; }
  const at = (a, r, l) => { const p = S(clamp(a, 0, 1), r).addScaledVector(N(clamp(a, 0, 1), r), sign * l); return p; };
  const facing = (rows, want, hex = WHITE) => { // skin turned to face the wanted way
    const m = rows[0].length, i = rows.length >> 1, j = m >> 1, P = (a, b) => V(...rows[a][b]), n = P(i - 1, j).sub(P(i, j)).cross(P(i, j - 1).sub(P(i, j))); return skin(n.dot(want) < 0 ? rows : rows.map(r => r.slice().reverse()), hex); };
  const wing = [], NA = far ? 4 : 6, NR = far ? 4 : 7, end = far ? 1 : .9;
  const sheet = (l, out) => { const rows = Array.from({ length: NA + 1 }, (_, i) => Array.from({ length: NR + 1 }, (_, j) => at(i / NA, j / NR * end, l * Math.sin(j / NR * Math.PI) * Math.min(1, .1 + 3 * Math.min(i, NA - i) / NA)).toArray())); return facing(rows, N(.5, .5).multiplyScalar(sign * out)); };
  wing.push(sheet(0, 1), shade(sheet(-.014, -1), (x, y, z, c) => tone(c, .8, .98, 1.03)));
  // one feather lying on the fan: a cambered blade, with its underside when the tip stands free
  const feather = (a, r0, r1, w, lift, tipLift, i, free) => {
    const st = free ? [0, .55, .9, 1] : [0, .62, 1], wd = free ? [.85, 1, .84, .3] : [.8, 1, .3], L = (s, o) => { const r = lerp(r0, r1, s), h = .012, A = clamp(a, .01, .99), g = S(A + h, r).sub(S(A - h, r)).length() / (2 * h), v = Math.max(g, .12); return at(a + o / v, r, lift + tipLift * s * s - Math.abs(o) * .16).toArray(); };
    const top = st.map((s, j) => [-1, 0, 1].map(o => L(s + (j === st.length - 1 && !o ? (free ? .02 : .04) : 0), o * w * wd[j]))), n = N(clamp(a, 0, 1), (r0 + r1) / 2).multiplyScalar(sign), v = .965 + hash(i, 7) * .05;
    const paintIt = (g, dark) => { const base = V(...top[0][1]), len = V(...top[top.length - 1][1]).distanceTo(base); const mid = top.map(q => V(...q[1])); return shade(g, (x, y, z, c) => { const p = V(x, y, z), s = clamp(p.distanceTo(base) / len, 0, 1), e = Math.min(...mid.map(q => q.distanceTo(p))) > .004 ? 1 : 0; tone(c, dark * v * (.74 + .28 * Math.sqrt(s)) * (1 - e * .085), 1, 1 + (1 - s) * .03); }); };
    const g = [paintIt(facing(top, n), 1)]; if (free) g.push(paintIt(facing(top.map(q => q.map((p, j) => V(...p).addScaledVector(n, j === 1 ? -.004 : -.001).toArray())), n.clone().negate()), .86)); return g;
  };
  if (!far) {
    const fan = (n, r0, r1, w, lift, tl, seed, free = false, a0 = .02, a1 = .98) => { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / (n - 1)); wing.push(...feather(a, r0, r1 + (hash(i, seed) - .5) * .03, w, lift + (i % 2) * .0022, tl, i + seed * 20, free)); } };
    fan(13, .5, 1.02, .03, .001, .006, 1, true); fan(11, .36, .74, .032, .006, .009, 2); fan(9, .24, .54, .032, .009, .009, 3); fan(7, .13, .38, .034, .009, .006, 4); fan(5, -.02, .25, .036, .008, .004, 5, false, .1, .9);
  }
  // the wrist: a soft rounded front edge, so that the arched wing has thickness where it meets the air
  { const n = far ? 4 : 11, seg = far ? 4 : 7, rows = Array.from({ length: n + 1 }, (_, i) => { const r = lerp(.0, .84, i / n), p = S(.985, r), T = S(.985, r + .01).sub(S(.985, Math.max(0, r - .01))).normalize(), M = N(.985, Math.max(.08, r)), B = T.clone().cross(M).normalize(), w = i === n ? .0005 : .021 * (1 - .72 * i / n); return Array.from({ length: seg }, (_, j) => { const q = j / seg * Math.PI * 2; return p.clone().addScaledVector(M, Math.cos(q) * w * .62 - sign * .006).addScaledVector(B, Math.sin(q) * w).toArray(); }); });
    let g = skin(rows, WHITE, { closeU: true }); const P = g.attributes.position, Q = g.attributes.normal, c = V(...rows[1][0]).add(V(...rows[1][seg >> 1])).multiplyScalar(.5); let k0 = 0; for (let i = seg * 6; i < seg * 6 + 6; i++) k0 += (P.getX(i) - c.x) * Q.getX(i) + (P.getY(i) - c.y) * Q.getY(i) + (P.getZ(i) - c.z) * Q.getZ(i); if (k0 < 0) g = skin(rows.reverse(), WHITE, { closeU: true }); wing.push(shade(g, (x, y, z, q) => tone(q, .97))); }
  // ---- tail: a short pointed fan
  const tail = []; if (!far) for (let i = -2; i <= 2; i++) { const u = i / 2, y0 = .2 - Math.abs(u) * .012, rows = [[.44, .018], [.56, .022], [.63, .014], [.665 - Math.abs(u) * .035, .001]].map(([z, w], j) => [-1, 0, 1].map(o => [u * (.03 + (z - .44) * .16) + o * w, y0 + (z - .44) * .1 + (o ? -.004 : .004), z])); tail.push(shade(facing(rows, V(0, 1, 0)), (x, y, z, c) => tone(c, .84 + (z - .44) * .7)), shade(facing(rows.map(r => r.map(([x, y, z]) => [x, y - .005, z])), V(0, -1, 0)), (x, y, z, c) => tone(c, .8))); }

  // ---- neck: the S. rows: y, z, half width, half depth, relative to the pivot in the breast
  const PIV = [0, .15, -.27], TOP = [0, .755, -.375], rel = (y, z, a, b) => [y - PIV[1], z - PIV[2], a, b];
  const NECK = [rel(.05, -.2, .13, .13), rel(.13, -.295, .128, .12), rel(.215, -.345, .098, .087), rel(.3, -.375, .066, .063), rel(.395, -.38, .049, .051), rel(.49, -.345, .042, .044), rel(.585, -.298, .038, .04), rel(.675, -.283, .036, .037), rel(.736, -.304, .0355, .036), rel(.758, -.342, .0345, .035), rel(.754, -.378, .032, .032)], neck = loft(NECK, far ? 9 : 23, far ? 7 : 11);
  shade(neck, (x, y, z, c) => { const h = clamp((y - .15) / .4, 0, 1); tone(c, 1 - h * .02, 1, 1 - h * .07); });

  // the neck flows into the breast: near the join both surfaces take the normal of one smooth blended shape
  { const NC = Array.from({ length: 24 }, (_, i) => curve(NECK, i / 23)).map(([y, z, a, b]) => [y + PIV[1], z + PIV[2], (a + b) / 2]), HC = Array.from({ length: 40 }, (_, i) => curve(HULL, i / 39)).map(([y, z, a, b]) => [y, z, (a + b) / 2, a / b]);
    const dist = (L, x, y, z) => Math.min(...L.map(([cy, cz, r]) => Math.hypot(x, y - cy, z - cz) - r)), K = .09, f = (x, y, z) => { const a = dist(HC, x, y, z), b = dist(NC, x, y, z), h = clamp(.5 + .5 * (b - a) / K, 0, 1); return lerp(b, a, h) - K * h * (1 - h); };
    const soften = (g, o, w) => { const P = g.attributes.position, M = g.attributes.normal, e = .012; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i) + o[1], z = P.getZ(i) + o[2], q = w(x, y, z); if (q <= 0) continue; const n = V(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize(), m = V(M.getX(i), M.getY(i), M.getZ(i)).lerp(n, Math.min(1, q)).normalize(); M.setXYZ(i, m.x, m.y, m.z); } };
    soften(neck, PIV, (x, y) => (.42 - y) / .14); soften(hull, [0, 0, 0], (x, y, z) => clamp((-.08 - z) / .14, 0, 1) * clamp((y - .03) / .08, 0, 1)); }

  // ---- head and bill, built level and looking along -z about the pivot, then tipped down by the joint
  // the skull's grid follows the bare black skin that runs from the bill to the eye: [z, y, rx, ry, lower edge, upper edge of the black]
  const H = Math.PI / 2, HEAD = [[.04, -.012, .008, .008, -.3, .6], [.027, -.003, .0285, .029, -.3, .6], [.004, .0025, .035, .0362, -.25, .6], [-.02, .0035, .0365, .0378, -.05, .55], [-.044, .0015, .0345, .0362, .27, .42], [-.06, -.001, .0315, .0335, .0, .6], [-.074, -.003, .028, .0305, -.45, .95], [-.085, -.005, .0255, .028, -1.2, 1.4], [-.096, -.007, .0225, .0252, -1.5, 1.52]].filter((_, i) => !far || i % 2 === 0);
  const ang = (a, b) => { const h = [-H, (a - H) / 2, a, (a + b) / 2, b, (b + H) / 2]; return [...h, H, ...h.slice(1).reverse().map(v => Math.PI - v)]; };
  const rings = HEAD.map(([z, y, rx, ry, a, b]) => ang(a, b).map(q => [Math.cos(q) * rx, y + Math.sin(q) * ry, z])), m = rings[0].length, shut = (i) => rings[i].map(() => [0, HEAD[i][1], HEAD[i][0]]);
  const all = [shut(0), ...rings, shut(rings.length - 1)].map(q => q.slice().reverse()), skull = shade(skin(all, WHITE, { closeU: true }), (x, y, z, c) => tone(c, .98, 1, .925));
  { const c = skull.attributes.color, eye = far ? 2 : 4; for (let i = eye + 1; i < all.length - 1; i++) for (let j = 0; j < m; j++) { const col = m - 2 - j; if ([2, 3, 8, 9].includes((col + m) % m) || i > rings.length - 1) for (let v = 0; v < 6; v++) c.setXYZ((i * m + j) * 6 + v, .008, .007, .0065); } }
  // the crown: where neck and skull meet, both take the normal of one smooth shape, so no seam shows
  { const TILT = -.38, ct = Math.cos(TILT), st = Math.sin(TILT), NC = Array.from({ length: 30 }, (_, i) => curve(NECK, .6 + .4 * i / 29)).map(([y, z, a, b]) => [y, z, (a + b) / 2]), o = [TOP[1] - PIV[1], TOP[2] - PIV[2]], HC = Array.from({ length: 30 }, (_, i) => curve(HEAD.slice(1).map(r => r.slice(0, 4)), i / 29)).map(([z, y, a, b]) => [o[0] + y * ct - z * st, o[1] + y * st + z * ct, (a + b) / 2]);
    const dist = (L, x, y, z) => { let m = 9; for (const [cy, cz, r] of L) m = Math.min(m, Math.hypot(x, y - cy, z - cz) - r); return m; }, K = .05, f = (x, y, z) => { const a = dist(HC, x, y, z), b = dist(NC, x, y, z), h = clamp(.5 + .5 * (b - a) / K, 0, 1); return lerp(b, a, h) - K * h * (1 - h); }, e = .012;
    const blend = (g, head, w) => { const P = g.attributes.position, M = g.attributes.normal; for (let i = 0; i < P.count; i++) { const x = P.getX(i), v = P.getY(i), u = P.getZ(i), y = head ? o[0] + v * ct - u * st : v, z = head ? o[1] + v * st + u * ct : u, q = clamp(w(y, z, u), 0, 1); if (q <= 0) continue; const n = V(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)); if (head) n.set(n.x, n.y * ct + n.z * st, -n.y * st + n.z * ct); n.normalize(); const m = V(M.getX(i), M.getY(i), M.getZ(i)).lerp(n, q).normalize(); M.setXYZ(i, m.x, m.y, m.z); } };
    blend(skull, true, (y, z, u) => (u + .062) / .04); blend(neck, false, y => (y - .44) / .10); }
  const on = (z, a, l) => { let i = 0; while (i < HEAD.length - 2 && HEAD[i + 1][0] > z) i++; const f = (HEAD[i][0] - z) / (HEAD[i][0] - HEAD[i + 1][0]), h = q => lerp(HEAD[i][q], HEAD[i + 1][q], f); return [Math.cos(a) * (h(2) + l), h(1) + Math.sin(a) * (h(3) + l), z]; };
  const BILL = [[-.0065, -.0905, .0252, .0282], [-.0105, -.113, .0192, .0195], [-.0155, -.145, .0165, .0115], [-.019, -.172, .0165, .0085], [-.0225, -.19, .0125, .0065], [-.025, -.199, .004, .003]];
  const bill = shade(loft(BILL, far ? 5 : 10, far ? 6 : 12, 0xe2611a), (x, y, z, c) => { if (z < -.187) c.setHex(0x1b1715); else if (y < -.017 - (-.115 - z) * .12 && z < -.1) tone(c, .72); });
  const BLACK = 0x141211, dark = [];
  const knob = ball(1, BLACK, far ? 5 : 9, far ? 4 : 6); knob.scale(.0118, .0125, .0185); knob.rotateX(.3); knob.translate(0, .0115, -.1); dark.push(knob);
  const nostril = s => { const g = ball(1, BLACK, 5, 3); g.scale(.0016, .002, .0065); return g.translate(.0152 * s, -.0065, -.127); };
  for (const s of [1, -1]) { if (!far) { const e = on(-.044, .36, -.0046); dark.push(ball(.0062, 0x0c0a09, 7, 5, e[0] * s, e[1], e[2]), ball(.0010, 0xe8eef2, 4, 3, (e[0] + .0052) * s, e[1] + .0034, e[2] - .0010), nostril(s)); } }

  return {
    joints: {
      hull: { at: [0, 0, 0], parts: { cloth: [hull, k.mirror(wing), tail] } },
      neck: { at: PIV, parent: 'hull', parts: { cloth: neck } },
      head: { at: TOP.map((v, i) => v - PIV[i]), rot: [-.38, 0, 0], parent: 'neck', parts: { cloth: skull, paint: [bill, dark] } },
    },
    // state: speed (m/s, 0 resting .. 1 paddling)
    animate(J, t, s) {
      const v = clamp(s.speed ?? .5, 0, 1.5), p = t * (1.5 + v * 1.4);
      J.hull.position.set(0, Math.sin(t * 1.3) * .006, Math.sin(p) * .012 * v); J.hull.rotation.set(Math.sin(p + .8) * .012 * v, 0, Math.sin(t * .9) * .018);
      const look = Math.sin(t * .37) * Math.sin(t * .23 + 1);
      J.neck.rotation.set(-Math.sin(p + .3) * .035 * v + Math.sin(t * .6) * .02, look * .1, Math.sin(t * .5) * .02);
      J.head.rotation.set(-.38 + Math.sin(p + .3) * .035 * v + Math.sin(t * .43) * .05, look * .4, 0);
    },
  };
}
