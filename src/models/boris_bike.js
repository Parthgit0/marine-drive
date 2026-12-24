// The London hire bike, 2010 pattern, in a livery of our own. Front faces -z. Steering, both wheels and the crank move.
export const meta = {
  id: 'boris_bike', name: 'Boris bike',
  about: 'Hired from docks since July 2010 and nicknamed after the mayor of the day, though the plan began under the one before him.',
  kind: 'street', demo: { steer: .12, roll: .4, crank: .5 },
};
const BLUE = 0x15418a, BLUE2 = 0x12387a, RED = 0xc01a24, BLK = 0x17191b, GRA = 0x2a2d30, SIL = 0xb4b9bc, STL = 0x8d9396, TYRE = 0x1a1b1c;
const FA = [.31, -.59], RA = [.31, .56], R = .31, BB = [.30, .04], TILT = .25, PIV = [0, .31, -.55]; // axles, crank and steering axis as [y, z]
const NUM = '17053';

export function build(k, detail) {
  const { THREE, skin, rod, cyl, lathe, box, paint, clamp, lerp, mirror } = k, far = detail > 0, fine = detail < 0 /* the one she rides, seen from half a metre */, X = Math.PI / 2;
  // light versions of the kit's bevelled plate and rounded box
  const slab = (pts, d, hex, holes = [], b = 0) => { const V2 = a => a.map(q => new THREE.Vector2(...q)), s = new THREE.Shape(V2(pts)); for (const h of holes) s.holes.push(new THREE.Path(V2(h))); const g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1 }); g.translate(0, 0, -d / 2 + b); return paint(g, hex); };
  const rbox = (w, h, d, q, hex, ...p) => { // corners and bevels only as fine as the size deserves
    const a = w / 2, b = h / 2, c = q * .4, m = Math.max(w, h, d), S = [w, h, d].sort((x, y) => y - x)[1], L = m > .1 && S > .045 ? [[a, -b + q], [a, b - q], [a - c, b - c], [a - q, b], [-a + q, b], [-a + c, b - c], [-a, b - q], [-a, -b + q], [-a + c, -b + c], [-a + q, -b], [a - q, -b], [a - c, -b + c]] : [[a, -b + q * .7], [a, b - q * .7], [a - q * .7, b], [-a + q * .7, b], [-a, b - q * .7], [-a, -b + q * .7], [-a + q * .7, -b], [a - q * .7, -b]];
    const g = slab(L, d, hex, [], S < .032 ? 0 : Math.min(q * .5, d * .2)); return p.length ? paint(g, hex, ...p) : g;
  };
  const ring = (R, r, hex, x, y, z, ry) => paint(new THREE.TorusGeometry(R, r, 3, 9), hex, x, y, z, 0, ry, 0);
  // a tube of changing section through control points [x, y, z, rx, ry]; e squares it off; ref is the direction rx is measured in
  const sweep = (c, hex, { seg = 10, n = 16, e = 2, ref = [1, 0, 0], cap = true } = {}) => {
    const cu = new THREE.CatmullRomCurve3(c.map(q => new THREE.Vector3(q[0], q[1], q[2])), false, 'centripetal'), rows = [], F = new THREE.Vector3(...ref), m = c.length - 1;
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = cu.getPoint(u), t = cu.getTangent(u), sx = F.clone().addScaledVector(t, -F.dot(t)).normalize(), sy = t.clone().cross(sx), a = Math.min(m - 1, Math.floor(u * m)), f = u * m - a, g = f * f * (3 - 2 * f), rx = lerp(c[a][3], c[a + 1][3], g), ry = lerp(c[a][4] ?? c[a][3], c[a + 1][4] ?? c[a + 1][3], g), r = [];
      for (let j = 0; j < seg; j++) { const w = (j + .5) / seg * Math.PI * 2, C = Math.cos(w), S = Math.sin(w), q = p.clone().addScaledVector(sx, Math.sign(C) * Math.abs(C) ** (2 / e) * rx).addScaledVector(sy, Math.sign(S) * Math.abs(S) ** (2 / e) * ry); r.push(q.toArray()); }
      rows.push(r);
      if (cap && (i === 0 || i === n)) { const z = Array.from({ length: seg }, () => p.toArray()); i ? rows.push(z) : rows.unshift(z); }
    }
    return skin(rows, hex, { closeU: true });
  };
  // a surface f(u, v): u along the reading direction, v up; it faces u x v. reg = [x, y, w, h] on the lettering sheet
  const sheet = (f, nu, nv, hex = 0xffffff, reg) => {
    const rows = []; for (let i = 0; i <= nv; i++) rows.push(Array.from({ length: nu + 1 }, (_, j) => f(j / nu, i / nv))); const g = skin(rows, hex); if (!reg) return g;
    const uv = new Float32Array(nu * nv * 12); let o = 0; for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) for (const [a, b] of [[j, i], [j + 1, i], [j, i + 1], [j + 1, i], [j + 1, i + 1], [j, i + 1]]) { uv[o++] = (reg[0] + a / nu * reg[2]) / 1024; uv[o++] = 1 - (reg[1] + (1 - b / nv) * reg[3]) / 1024; }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
  };
  const toFork = g => { for (const q of [g].flat(4)) if (q) { q.translate(-PIV[0], -PIV[1], -PIV[2]); q.rotateX(-TILT); } return g; };
  const fp = ([x, y, z]) => { const v = new THREE.Vector3(x, y, z).sub(new THREE.Vector3(...PIV)).applyAxisAngle(new THREE.Vector3(1, 0, 0), -TILT); return v.toArray(); };
  const pol = (A, r, a) => [A[0] + Math.sin(a) * r, A[1] - Math.cos(a) * r]; // angle from straight ahead, up and over

  // mudguard: rows round the wheel, columns from the right edge over the top to the left edge. rin(a) = how deep the sides hang
  const guard = (A, a0, a1, rin, hw, ro, hex, n, thick = .005) => {
    const prof = (a, d, lo) => { const ri = rin(a), r2 = ro - d, w = hw - d, s = .034, L = []; for (const q of (far || lo ? [0, 1] : [0, .5, 1])) L.push([w - (1 - q) * .002, lerp(ri, r2 - s, q)]); const m = far ? 1 : lo ? 1 : 3; for (let i = 1; i <= m; i++) { const t = i / m * X; L.push([w - s * 1.15 + Math.cos(t) * s * 1.15, r2 - s + Math.sin(t) * s]); } return [...L, ...L.map(([x, r]) => [-x, r]).reverse()]; };
    const surf = (d, back) => { const rows = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), e = i === 0 || i === n ? 0 : d, p = prof(a, e, back).map(([x, r]) => { const [y, z] = pol(A, r, a); return [x, y, z]; }); rows.push(back ? p.reverse() : p); } return skin(rows, back ? new THREE.Color(hex).multiplyScalar(.45).getHex() : hex); };
    return far ? [surf(0)] : [surf(0), surf(thick, true)];
  };
  const rinF = a => { const t = clamp((a - .1) / 3.1, 0, 1); return .285 - .03 * Math.sin(t * Math.PI); };
  const rinR = a => { const t = clamp((a - .2) / 2.95, 0, 1), b = Math.sin(t * Math.PI); return .312 - .2 * (1 - (1 - b * b) ** 2.2); };

  const rod3 = (a, b, r, hex) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 3, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return paint(g, hex, ...A.add(B).multiplyScalar(.5).toArray()); };
  const wheel = drum => {
    if (far) return { matte: [cyl(R, R, .05, TYRE, 14, 0, 0, 0, 0, 0, X), cyl(.262, .262, .053, 0x8b8c8a, 12, 0, 0, 0, 0, 0, X)] };
    const M = [], S = [], n = 30, prof = [[.0125, .262], [.0225, .271], [.0262, .285], [.0205, .3015], [0, .31]], sec = [...prof, ...prof.slice(0, -1).map(([x, r]) => [-x, r]).reverse()], rows = [];
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; rows.push(sec.map(([x, r]) => [x, Math.sin(a) * r, -Math.cos(a) * r])); }
    const col = new THREE.Color(0xb9b7ad); M.push(k.shade(skin(rows, TYRE), (x, y, z, c) => { const r = Math.hypot(y, z); if (r > .27 && r < .272) c.lerp(col, .6); if (r > .3) c.multiplyScalar((Math.round((Math.atan2(y, z) / 6.2832 + 1) * 30) & 1) !== (x > 0 ? 1 : 0) ? 1.7 : .7); }));
    const rs = [[.0125, .263], [.009, .244], [-.009, .244], [-.0125, .263]], rr = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; rr.push(rs.map(([x, r]) => [x, Math.sin(a) * r, -Math.cos(a) * r]).reverse()); } S.push(skin(rr, 0x9a9fa2));
    // spokes: three-sided, crossed
    for (let i = 0; i < 20; i++) { const s = i & 1 ? 1 : -1, a = i / 20 * Math.PI * 2, b = a + ((i >> 1) & 1 ? .5 : -.5), h = .046; S.push(rod3([s * .026, Math.sin(b) * h, Math.cos(b) * h], [s * .004, Math.sin(a) * .245, Math.cos(a) * .245], .0014, 0xc4c8ca)); }
    const hub = drum ? [[.012, -.06], [.03, -.055], [.052, -.05], [.056, -.044], [.056, -.018], [.042, -.012], [.036, .012], [.048, .016], [.048, .03], [.022, .036], [.014, .06]] : [[.012, -.06], [.024, -.045], [.05, -.04], [.05, -.03], [.042, -.026], [.042, .026], [.056, .03], [.056, .046], [.03, .052], [.012, .06]];
    S.push(lathe(hub, 0x9da2a5, 11, 0, 0, 0, 0, 0, -X));
    // reflectors clipped to the spokes
    for (const a of [.6, .6 + Math.PI]) { const b = rbox(.062, .024, .022, .008, 0xe58a12); b.rotateY(X); b.translate(0, .185, 0); b.rotateX(a); M.push(b); }
    return { matte: M, metal: S };
  };

  const P = { paint: [], matte: [], metal: [], glass: [], signal: [] }, F = { paint: [], matte: [], metal: [], gold: [], glow: [] }, DR = [], DF = [];

  // ---- frame
  const beam = [[0, .845, -.412, .034, .046], [0, .735, -.366, .04, .052], [0, .56, -.262, .043, .054], [0, .4, -.135, .046, .056], [0, .312, -.012, .05, .056], [0, .3, .075, .046, .048]];
  P.paint.push(sweep(beam, BLUE, far ? { seg: 5, n: 5 } : { seg: 12, n: 13, e: 2.7 }));
  P.paint.push(sweep([[0, .3, .052, .036, .038], [0, .5, .124, .031, .033], [0, .688, .191, .029, .031]], BLUE, far ? { seg: 5, n: 1 } : { seg: 12, n: 3, e: 2.3 }));
  const hA = a => [0, PIV[1] + Math.cos(TILT) * a, PIV[2] + Math.sin(TILT) * a];
  P.paint.push(rod(hA(.405), hA(.6), .037, BLUE, .037, far ? 6 : 14));
  if (!far) {
    P.metal.push(rod(hA(.398), hA(.41), .0405, STL, .0405, 14), rod(hA(.594), hA(.607), .0405, STL, .0405, 14));
    // weld fillets where the beam meets the head tube, seat clamp and gusset
    P.paint.push(sweep([[0, .43, .085, .03, .03], [0, .37, .02, .034, .04], [0, .345, -.05, .03, .03]], BLUE, { seg: 8, n: 4 }));
    P.paint.push(...mirror(sweep([[.03, .3, .08, .012, .02], [.058, .3, .2, .011, .016], [.066, .308, .4, .011, .015], [.066, .31, .56, .012, .02]], BLUE2, { seg: 6, n: 4 })), ...mirror(sweep([[.02, .655, .185, .011, .013], [.042, .59, .27, .0095, .013], [.042, .45, .43, .008, .012], [.05, .385, .495, .009, .012], [.067, .32, .553, .01, .013]], BLUE2, { seg: 6, n: 6 })));
    P.metal.push(rod([0, .674, .186], [0, .706, .1975], .0355, STL, .0355, 14), rod([-.047, .69, .216], [.04, .69, .216], .006, SIL, .006, 8));
    P.metal.push(sweep([[-.046, .69, .214, .007, .005], [-.058, .7, .19, .008, .005], [-.056, .712, .15, .009, .004], [-.05, .716, .115, .009, .004]], SIL, { seg: 8, n: 8 })); // quick-release lever
    for (const s of [-1, 1]) P.metal.push(cyl(.014, .014, .012, STL, 6, s * .078, RA[0], RA[1], 0, 0, X));
  }
  // ---- seat post with its numbers, saddle
  const sp = t => [0, .69 + t * .3, .192 + t * .107], top = 1.045;
  P.metal.push(rod(sp(0), sp(1.0), .0165, SIL, .0165, far ? 5 : 14));
  { const ax = new THREE.Vector3(0, .3, .107).normalize(), n = new THREE.Vector3(0, -ax.z, ax.y); if (!far) DR.push(sheet((u, v) => { const a = (u - .5) * 1.7, p = new THREE.Vector3(...sp(lerp(.09, .84, v))); p.addScaledVector(n, Math.cos(a) * .0169); p.x += Math.sin(a) * .0169; return p.toArray(); }, 6, 1, 0xffffff, [960, 300, 64, 420])); }
  { // saddle: ribs from nose to tail; each rib is a closed loop
    const st = far ? [[.165, .02, 0], [.3, .06, -.004], [.435, .09, .004]] : [[.158, .012, -.012], [.166, .021, -.004], [.2, .028, 0], [.25, .036, -.004], [.3, .058, -.007], [.345, .086, -.004], [.385, .1, .003], [.42, .096, .008], [.44, .076, .004], [.447, .05, -.006]], nn = far ? 6 : 12;
    const rows = st.map(([z, w, dy], i) => Array.from({ length: nn }, (_, j) => { const a = (j + .5) / nn * Math.PI * 2, C = Math.cos(a), S = Math.sin(a), dip = far ? 0 : .007 * Math.exp(-((C * w / .02) ** 2)) * (S > 0 ? 1 : 0); return [C * w, top + dy + (S > 0 ? S ** .75 * .02 - dip : -((-S) ** .6) * (.03 + w * .16)), z]; }));
    rows.unshift(rows[0].map(() => [0, top - .018, .157])); rows.push(rows.at(-1).map(() => [0, top - .02, .448])); P.matte.push(skin(rows, 0x1b1c1e, { closeU: true }));
    if (!far) {
      for (const s of [-1, 1]) { P.metal.push(sweep([[s * .014, .998, .19, .0035], [s * .02, .985, .26, .0035], [s * .024, .984, .33, .0035], [s * .055, .975, .4, .0035]], STL, { seg: 4, n: 6 })); const sp2 = []; for (let i = 0; i <= 16; i++) sp2.push([s * .058 + Math.cos(i * 1.5) * .0125, .966 + i / 16 * .05, .4 + Math.sin(i * 1.5) * .0125]); P.metal.push(k.tube(sp2, .0028, 0x9aa0a3, 18, 3)); }
      P.metal.push(cyl(.02, .02, .05, STL, 12, 0, .984, .298, 0, 0, X)); P.matte.push(rbox(.1, .016, .034, .006, BLK, 0, .96, .402));
      P.glass.push(rbox(.056, .03, .012, .008, 0xb80f16, 0, .948, .424)); P.matte.push(rbox(.064, .038, .012, .01, BLK, 0, .948, .418));
    }
  }
  // ---- rear mudguard and skirt
  const RO = .347, HW = .056; P.paint.push(guard(RA, .28, 3.42, rinR, HW, RO, BLUE, far ? 7 : 21));
  if (!far) {
    for (const s of [-1, 1]) { const L = []; for (let i = 0; i <= 14; i++) { const a = lerp(.36, 3.0, i / 14), [y, z] = pol(RA, rinR(a) + .002, a); L.push([s * HW * .985, y, z, .0042]); } P.paint.push(sweep(L, RED, { seg: 3, n: 21 })); } // red piping along the skirt
    for (const s of [1, -1]) DR.push(sheet((u, v) => [s * (HW + .0012), .448 + v * .108, RA[1] - s * (u - .5) * .37], 1, 1, 0xffffff, [4, 4, 1016, 284]));
    // rear lamp, plate, reflector on the tail
    const on = (a, g, out = 0) => { const [y, z] = pol(RA, RO + out, a); g.rotateX(a - Math.PI); g.translate(0, y, z); return g; };
    P.matte.push(on(2.42, rbox(.07, .06, .03, .014, BLK), .012), on(2.8, rbox(.142, .08, .006, .012, BLK), .02), on(2.8, rbox(.03, .05, .024, .006, BLK), .006));
    P.signal.push(on(2.42, rbox(.052, .042, .012, .01, 0xe0121a), .026)); P.glass.push(on(3.13, rbox(.05, .036, .008, .012, 0xc4141b), .005));
    DR.push(on(2.8, sheet((u, v) => [(u - .5) * .132, (v - .5) * .07, .0036], 1, 1, 0xffffff, [512, 300, 384, 200]), .02));
  } else { const [y, z] = pol(RA, RO + .005, 2.42); P.signal.push(box(.05, .04, .02, 0xe0121a, 0, y, z)); for (const s of [1, -1]) P.matte.push(sheet((u, v) => [s * (HW + .003), .49 + v * .035, RA[1] - s * (u - .5) * .27], 1, 1, 0xd9d7d0)); }
  // ---- chain case (right) and hub cover (left)
  { const cc = (ra, rb, x, d, hex, bev) => { const d0 = RA[1] - BB[1], al = Math.asin((ra - rb) / d0), L = [], m = far ? 3 : 5; for (let i = 0; i <= m; i++) { const t = lerp(X - al, Math.PI * 1.5 + al, i / m); L.push([Math.cos(t) * ra, Math.sin(t) * ra]); } for (let i = 0; i <= m; i++) { const t = lerp(-X - 0 + al, X - al, i / m); L.push([d0 + Math.cos(t) * rb, RA[0] - BB[0] + Math.sin(t) * rb]); } const g = slab(L.map(([a, b]) => [a, b]), d, hex, [], bev); g.rotateY(-X); g.translate(x, BB[0], BB[1]); return g; };
    P.matte.push(cc(.097, .062, .079, .028, 0x26292c, far ? 0 : .007));
    if (!far) { P.matte.push(cc(.074, .04, .094, .004, 0x33373a, .0015)); P.metal.push(cyl(.05, .05, .02, STL, 14, -.066, BB[0], BB[1], 0, 0, X)); for (const [z, y] of [[.2, .35], [.2, .255], [.41, .303]]) P.metal.push(cyl(.0045, .0045, .006, SIL, 6, .095, y, z, 0, 0, X));
      // folded stand along the left side, and the gear cable at the hub
      P.metal.push(sweep([[-.055, .245, .115, .009], [-.082, .232, .15, .0085], [-.09, .2, .3, .008], [-.092, .186, .39, .008], [-.108, .172, .425, .009, .005]], STL, { seg: 5, n: 6 })); P.matte.push(rbox(.045, .04, .05, .01, BLK, -.05, .25, .11));
      P.matte.push(k.tube([[.03, .38, -.09], [.05, .33, .02], [.05, .265, .12], [.06, .255, .3], [.076, .29, .5]], .003, BLK, 10, 4)); }
  }

  // ---- everything that steers
  F.paint.push(guard(FA, .22, 3.3, rinF, .048, .345, BLUE, far ? 6 : 17));
  for (const s of [-1, 1]) F.metal.push(sweep([[s * .03, .708, -.449, .02, .018], [s * .06, .69, -.456, .018, .021], [s * .067, .56, -.497, .0135, .022], [s * .067, .4, -.556, .012, .018], [s * .066, .305, -.592, .012, .018]], 0x9ea4a8, far ? { seg: 3, n: 2, cap: false } : { seg: 8, n: 6, e: 2.3 }));
  if (!far) {
    F.metal.push(rbox(.13, .036, .05, .014, 0x9ea4a8, 0, .704, -.45, TILT)); for (const s of [-1, 1]) F.metal.push(cyl(.013, .013, .012, STL, 6, s * .079, FA[0], FA[1], 0, 0, X));
    F.paint.push(...[-1, 1].map(s => { const L = []; for (let i = 0; i <= 12; i++) { const a = lerp(.3, 3.2, i / 12), [y, z] = pol(FA, rinF(a) + .001, a); L.push([s * .0475, y, z, .0032]); } return sweep(L, RED, { seg: 3, n: 17 }); }));
    // guard stays
    F.metal.push(...mirror(rod([.066, .315, -.6], [.05, .37, -.872], .0028, SIL, .0028, 5)), ...mirror(rod([.066, .315, -.585], [.05, .245, -.318], .0028, SIL, .0028, 5)));
    // rubber flap at the foot of the front guard
    F.matte.push(rbox(.082, .07, .004, .014, BLK, 0, .232, -.264, -.1));
  }
  // stem and moulded console
  F.matte.push(sweep([[0, .885, -.404, .038, .036], [0, .95, -.39, .036, .034], [0, 1.01, -.386, .04, .034], [0, 1.045, -.386, .05, .03]], BLK, far ? { seg: 4, n: 1 } : { seg: 12, n: 5, e: 2.6 }));
  const bar = [[.334, 1.0935, -.068], [.333, 1.1, -.19], [.329, 1.104, -.262], [.3, 1.108, -.322], [.235, 1.1, -.362], [.15, 1.078, -.38], [.075, 1.06, -.386], [0, 1.056, -.387]], full = [...bar, ...bar.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])];
  F.metal.push(sweep(full.map(q => [...q, .0125]), 0xb9bec1, far ? { seg: 4, n: 12, ref: [0, 1, 0], cap: false } : { seg: fine ? 20 : 11, n: fine ? 84 : 38, ref: [0, 1, 0] }));
  if (far) for (const s of [-1, 1]) F.matte.push(box(.036, .034, .16, BLK, s * .334, 1.097, -.14));
  if (!far) {
    // console: a soft-cornered pod over the clamp, with a sloping face towards the rider
    const pod = (u, v, o = 0) => { const a = (u - .5) * 2, b = v * 2 - 1, q = (1 - Math.abs(a) ** 5) ** .3, r = (1 - Math.abs(b) ** 5) ** .3; return [a * .076 * (.86 + .14 * r), 1.066 + (o + .024) * Math.min(q, 1) * Math.min(r, 1) - .012 * a * a - b * -.012, -.386 - b * .046 * (.85 + .15 * q)]; };
    F.matte.push(sheet((u, v) => pod(u, v), fine ? 30 : 10, fine ? 20 : 8, 0x1d2022), rbox(.15, .044, .076, .016, BLK, 0, 1.052, -.386, .26));
    DF.push(sheet((u, v) => pod(lerp(.13, .87, u), lerp(.14, .86, v), .0014), fine ? 22 : 6, fine ? 12 : 4, 0xffffff, [512, 512, 420, 208]));
    // grips
    for (const s of [-1, 1]) {
      const g = [[0, 0], [.018, .001], [.0205, .0045], [.02, .0095], [.0168, .012]]; for (let i = 0; i < 4; i++) { const y = .018 + i * .0235; g.push([.0165, y], [.0192, y + .012]); } g.push([.0165, .111], [.0225, .1155], [.0215, .121], [.0125, .122]);
      const q = lathe(g, 0x1c1d1f, fine ? 32 : 15), a = new THREE.Vector3(s * .334, 1.0935, -.062), b = new THREE.Vector3(s * .333, 1.1, -.19); q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); q.translate(...a.toArray()); F.matte.push(q);
    }
    // gear shifter: a twist collar inboard of the right grip, with a pointer window. Bar-aligned frame at z = -.225
    const onBar = (q, s, z) => { const m = q.clone(); m.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-.002 * s, .004, -.072).normalize())); const u = (z + .19) / -.072; m.translate(s * lerp(.333, .329, u), lerp(1.1, 1.104, u), z); return m; };
    const rib = []; for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; rib.push(box(.0044, .021, .0032, 0x3b3f42, Math.sin(a) * .0232, .0125, Math.cos(a) * .0232, 0, a, 0)); }
    F.matte.push(onBar(lathe([[.013, 0], [.0215, .001], [.023, .004], [.023, .022], [.0215, .024], [.026, .026], [.0275, .029], [.0275, .046], [.025, .05], [.013, .051]], 0x25282a, fine ? 30 : 12), 1, -.188), ...rib.map(q => onBar(q, 1, -.188)));
    DF.push(onBar(sheet((u, v) => { const a = (u - .5) * 2.1 + .1; return [Math.sin(a) * .0279, lerp(.0305, .0445, v), Math.cos(a) * .0279]; }, 7, 1, 0xffffff, [512, 720, 256, 64]), 1, -.188));
    F.matte.push(onBar(lathe([[.013, 0], [.021, .001], [.0225, .004], [.0225, .02], [.021, .023], [.013, .024]], 0x25282a, fine ? 26 : 10), -1, -.188));
    // brake levers: clamp, pivot housing, a long flat blade with a ball end
    for (const s of [-1, 1]) {
      F.matte.push(sweep([[s * .331, 1.1, -.246, .0185, .018], [s * .325, 1.105, -.275, .0195, .019], [s * .316, 1.107, -.297, .017, .017]], 0x222527, { seg: fine ? 20 : 9, n: fine ? 8 : 2, ref: [0, 1, 0] }));
      F.metal.push(sweep([[s * .331, 1.096, -.272, .011, .012], [s * .352, 1.087, -.282, .011, .012], [s * .366, 1.082, -.282, .009, .01]], 0x8f9598, { seg: 6, n: 2, ref: [0, 1, 0] }), cyl(.0062, .0062, .026, SIL, 7, s * .362, 1.083, -.281));
      F.metal.push(sweep([[s * .358, 1.082, -.288, .008, .005], [s * .374, 1.078, -.262, .0085, .0045], [s * .385, 1.071, -.215, .0085, .004], [s * .386, 1.064, -.16, .0085, .004], [s * .385, 1.061, -.115, .008, .004], [s * .389, 1.06, -.094, .0085, .0085], [s * .391, 1.06, -.084, .005, .005]], 0xb4b9bc, { seg: fine ? 12 : 6, n: fine ? 28 : 11, ref: [0, 1, 0] }));
      F.metal.push(rod([s * .352, 1.09, -.29], [s * .34, 1.093, -.318], .0052, SIL, .0045, 6));
      // brake and gear cables, sweeping forward and back into the console
      F.matte.push(k.tube([[s * .341, 1.093, -.316], [s * .3, 1.1, -.372], [s * .2, 1.09, -.418], [s * .11, 1.066, -.425], [s * .055, 1.05, -.408]], .0031, 0x0f1011, fine ? 40 : 11, fine ? 9 : 3));
      F.matte.push(...[ring(.0138, .0022, 0x0e0f10, s * .235, 1.1, -.362, s * 1.05)]);
    }
    F.matte.push(k.tube([[.322, 1.088, -.236], [.31, 1.078, -.31], [.24, 1.066, -.385], [.13, 1.05, -.418], [.05, 1.044, -.41]], .0028, 0x0f1011, fine ? 40 : 11, fine ? 9 : 3));
    // bell on the left: brass dome on a black foot, with a thumb striker
    const bx = -.158, by = 1.081, bz = -.379; F.matte.push(cyl(.0175, .0185, .024, 0x1b1d1f, 14, bx, by - .001, bz, 0, 0, X + .22)); const tilt = [.2, 0, -.2];
    const bl = q => { q.rotateX(tilt[0]); q.rotateZ(-.18); q.translate(bx, by + .014, bz); return q; };
    F.matte.push(bl(lathe([[.0, 0], [.026, 0], [.0275, .003], [.0275, .008], [.02, .01], [0, .01]], 0x1b1d1f, 11)));
    F.gold.push(bl(lathe([[.0275, .0102], [.0305, .0105], [.0303, .013], [.0285, .0205], [.0235, .028], [.0155, .0335], [.007, .0357], [0, .036]], 0xd6b06a, fine ? 48 : 22)), bl(lathe([[.0055, .0355], [.0055, .0385], [.0035, .0405], [0, .041]], 0xb98a35, fine ? 20 : 8)));
    F.metal.push(bl(sweep([[.0, .005, .026, .003, .002], [.004, .007, .038, .0045, .002], [.014, .012, .046, .0065, .0022], [.022, .0155, .046, .006, .002]], SIL, { seg: 6, n: 6 })));
  }

  // ---- the tray: a U of black moulding, open at the back, closed by the red panel in front
  let tw = (u, s) => { const wt = lerp(.17, .2, u), wf = lerp(.125, .145, u), ty = lerp(1.128, 1.118, u) - .012 * Math.sin(u * Math.PI), P5 = far ? [[wt - s, ty], [wf - s, .962 + s], [-wf + s, .962 + s], [-wt + s, ty]] : null; if (P5) return P5; const L = [[wt, ty], [lerp(wt, wf + .012, .33), lerp(ty, .985, .33)], [lerp(wt, wf + .012, .72), lerp(ty, .985, .72)], [wf + .01, .985], [wf + .002, .971], [wf - .013, .963], [wf - .04, .96], [wf * .35, .96]]; return [...L, ...L.map(([x, y]) => [-x, y]).reverse()].map(([x, y], i, A) => { if (!s) return [x, y]; const q = A[Math.max(0, i - 1)], r = A[Math.min(A.length - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy); return [x + dy / l * s, y - dx / l * s]; }); };
  if (fine) { const was = tw; tw = (u, s) => { const P = was(u, s), L = [], n = P.length, g = (i, k) => P[Math.max(0, Math.min(n - 1, i))][k]; for (let i = 0; i < n - 1; i++) for (let q = 0; q < 4; q++) { const t = q / 4, h = k => .5 * (2 * g(i, k) + (g(i + 1, k) - g(i - 1, k)) * t + (2 * g(i - 1, k) - 5 * g(i, k) + 4 * g(i + 1, k) - g(i + 2, k)) * t * t + (3 * g(i, k) - g(i - 1, k) - 3 * g(i + 1, k) + g(i + 2, k)) * t * t * t); L.push([h(0), h(1)]); } L.push(P[n - 1]); return L; }; }
  const zT = u => lerp(-.462, -.738, u), TN = far ? 1 : fine ? 10 : 4, rowsT = (s, back) => Array.from({ length: TN + 1 }, (_, i) => { const u = back ? 1 - i / TN : i / TN; return tw(u, s).map(([x, y]) => [x, y, zT(u)]); });
  // outside then inside
  F.matte.push(skin(rowsT(0), 0x212426), skin(far ? rowsT(.008, true) : rowsT(.007, true), 0x2b2f32));
  const pf = (u, v, o = 0) => { const a = u * 2 - 1, y0 = .83, yy = v, w = lerp(.105, .2, Math.min(1, yy / .5) ** .7) + .006 * yy, h = .307 - .04 * Math.abs(a) ** 5 + .012 * (1 - a * a), low = .03 * Math.abs(a) ** 4 * (1 - yy); return [-a * w, y0 + low + yy * (h - low), -.752 - .02 * (1 - a * a) - .022 * yy - o]; }; // u runs from +x, as seen from in front
  if (far) F.paint.push(sheet((u, v) => pf(u, v), 2, 2, RED), sheet((u, v) => pf(1 - u, v, -.012), 2, 2, RED)); else {
    F.paint.push(sheet((u, v) => pf(u, v), fine ? 28 : 10, fine ? 10 : 5, RED)); // the side the rider sees: a black ribbed liner, with the red shell showing above it as a rolled lip
    F.paint.push(k.shade(sheet((u, v) => pf(1 - u, lerp(.7, 1, v), -.0135), fine ? 28 : 10, fine ? 6 : 2, RED), (x, y, z, c) => c.multiplyScalar(.62 + .4 * clamp((y - 1.03) / .1, 0, 1) + (k.hash(Math.round(x * 300), Math.round(y * 300)) - .5) * .1)));
    F.matte.push(k.shade(sheet((u, v) => pf(1 - u, v * .7, -.0165), fine ? 28 : 10, fine ? 9 : 3, 0x26292b), (x, y, z, c) => c.multiplyScalar(.45 + .65 * clamp((y - .95) / .1, 0, 1)))); { const L = []; for (let i = 0; i <= 8; i++) { const [x, y, z] = pf(lerp(.02, .98, i / 8), .7, -.0165); L.push([x, y, z, .0034]); } F.matte.push(sweep(L, 0x2c3033, { seg: fine ? 8 : 3, n: fine ? 28 : 8, ref: [0, 0, 1], cap: false })); }
    for (let i = 0; i < 9; i++) { const u = lerp(.13, .87, i / 8); if (Math.abs(u - .5) < .15) continue; F.matte.push(sweep([.3, .5, .66].map(v => [...pf(u, v, -.0165), .0036, .0026]), 0x33373a, { seg: 3, n: 2, cap: false })); } for (const u of [.12, .88]) { const [x, y, z] = pf(u, .85, -.0135); F.metal.push(cyl(.0052, .0058, .003, 0x8f9598, 5, x, y, z + .001, X)); }
    DF.push(sheet((u, v) => pf(1 - lerp(.37, .63, u), lerp(.47, .65, v), -.0178), 4, 1, 0xffffff, [16, 544, 400, 176]));
    const edge = []; for (let i = 0; i <= 8; i++) edge.push(pf(i / 8, 1)); for (let i = 1; i <= 6; i++) edge.push(pf(1, 1 - i / 6)); for (let i = 1; i <= 6; i++) edge.push(pf(1 - i / 6, 0)); for (let i = 1; i <= 6; i++) edge.push(pf(0, i / 6)); F.matte.push(sweep(edge.map(([x, y, z]) => [x, y, z + .007, .0085]), BLK, { seg: fine ? 12 : 4, n: fine ? 90 : 28, ref: [0, 0, 1], cap: false }));
    DF.push(sheet((u, v) => pf(lerp(.1, .9, u), lerp(.44, .93, v), .0012), 10, 3, 0xffffff, [8, 304, 496, 222]));
    for (const s of [-1, 1]) F.matte.push(sweep([0, .25, .5, .75, 1].map(u => { const [x, y] = tw(u, 0)[0]; return [s * (x - .002), y + .001, zT(u) + (u ? 0 : -.004), .0085]; }), 0x1c1f21, { seg: fine ? 14 : 6, n: fine ? 14 : 5 }));
    { const L = tw(0, .0035); F.matte.push(sweep(L.map(([x, y]) => [x, y, zT(0), .0068]), 0x1c1f21, { seg: fine ? 12 : 4, n: fine ? 80 : 14, ref: [0, 0, 1] })); } // rolled back edge
    for (let i = 0; i < 7; i++) F.matte.push(box(.012, .009, .23, 0x3b4043, (i - 3) * .034, .9705, -.6)); // floor ribs
    F.matte.push(box(.225, .009, .03, 0x3b4043, 0, .9695, -.482));
    // bracket from the steering head to the tray
    F.metal.push(...mirror(sweep([[.026, .885, -.43, .012, .009], [.06, .925, -.47, .012, .008], [.075, .944, -.53, .012, .007], [.075, .945, -.7, .012, .006]], STL, { seg: 5, n: 4 })));
    // bungee: a doubled red-flecked cord crossing the tray, hooked over the rims
    const top0 = tw(.12, 0)[0], top1 = tw(.88, 0)[0]; if (fine) { // the one she rides has the real thing: a flat elastic webbing with two red threads, a steel hook at each end over the rim, and a slider where the two cross
      const web = [], Y = q => q * q * (3 - 2 * q); F.cloth = web; for (const s of [-1, 1]) { const x0 = s * (top0[0] + .006), x1 = -s * (top1[0] + .006), z0 = zT(.12), z1 = zT(.88), P = [], n = 11; for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(x0 * .93, x1 * .93, t), z = lerp(z0, z1, t) + s * .004 * Math.sin(t * 9), y = lerp(top0[1], top1[1], t) + .012 - .014 * Math.sin(t * Math.PI) + (s > 0 ? .0026 : 0) * Math.sin(t * Math.PI); P.push([x, y, z, .0105, .0013]); } const D = [x1 - x0, 0, z1 - z0], l = Math.hypot(D[0], D[2]), N = [-D[2] / l, 0, D[0] / l]; web.push(sweep(P, 0x1a1b1e, { seg: 12, n: 40, e: 4, ref: N }));
        for (const o of [-.0055, .0055]) web.push(sweep(P.map(([x, y, z]) => [x + N[0] * o, y + .0009, z + N[2] * o, .0007, .0006]), 0x8f1a20, { seg: 6, n: 40, ref: N, cap: false }));
        for (const [e, x, y, z] of [[0, x0, top0[1], z0], [1, x1, top1[1], z1]]) { const q = Math.sign(x), u = P[e ? n : 0]; F.metal.push(k.tube([[u[0] - q * .012, u[1] + .0005, u[2]], [u[0] + q * .004, u[1] + .002, u[2]], [x - q * .002, y + .0095, z], [x + q * .0055, y + .0035, z], [x + q * .0045, y - .009, z], [x - q * .001, y - .0135, z]], .0019, 0xb0b5b8, 22, 8)); web.push(rbox(.024, .0045, .0175, .002, 0x202225, u[0] - q * .008, u[1], u[2], 0, -Math.atan2(D[2], D[0]), 0)); } }
      F.matte.push(rbox(.03, .024, .0075, .004, 0x131415, 0, lerp(top0[1], top1[1], .5) + .0005, -.6, X, 0, 0)); for (const o of [-1, 1]) F.metal.push(cyl(.0024, .0026, .001, SIL, 10, o * .0105, lerp(top0[1], top1[1], .5) + .0048, -.6));
    } else for (const s of [-1, 1]) {
      const A = [s * (top0[0] + .004), top0[1] - .02, zT(.12)], B = [-s * (top1[0] + .004), top1[1] - .02, zT(.88)], L = [A, [A[0] - s * .003, A[1] + .031, A[2]], [s * .1, 1.121 + s * .0, lerp(A[2], B[2], .22)], [0, 1.108 + s * .0035, lerp(A[2], B[2], .5)], [-s * .1, 1.119, lerp(A[2], B[2], .76)], [B[0] + s * .003, B[1] + .031, B[2]], B];
      F.matte.push(sweep(L.map(q => [...q, .0052]), 0x15171a, { seg: 5, n: 14, ref: [0, .3, 1] }));
      for (const [q, d] of [[A, 1], [B, -1]]) F.matte.push(rbox(.009, .022, .012, .003, 0x74797c, q[0] + d * s * .001, q[1] - .012, q[2]));
    }
    if (!fine) F.matte.push(rbox(.026, .02, .012, .005, 0x0f1011, 0, 1.108, -.6, X, 0, 0));
    if (fine) { for (const s of [-1, 1]) { F.metal.push(cyl(.0034, .0036, .0014, 0x9aa0a3, 14, s * .058, 1.0855, -.352, .5)); for (const [t, y] of [[-.3, 1.0], [.3, 1.0]]) F.matte.push(cyl(.004, .0045, .003, 0x3a3e41, 10, s * lerp(.12, .15, t), y + .02, -.752 + .024, X)); } }
  }
  // ---- lamp, front reflector, docking triangle
  if (far) F.glow.push(box(.05, .05, .02, 0xfff1cf, 0, .86, -.785)); else {
    const L = q => { q.rotateX(-X); q.translate(0, .884, -.75); return q; }; F.matte.push(L(lathe([[0, 0], [.036, 0], [.041, .012], [.043, .034], [.0405, .043], [.036, .044], [.034, .036]], 0x1b1d1f, 14)));
    F.glow.push(L(lathe([[.0345, .035], [.03, .04], [.018, .045], [0, .047]], 0xfff1cf, 14)));
    F.matte.push(rbox(.04, .06, .27, .012, BLK, 0, .915, -.62)); // the lamp's cable duct under the floor
    // the triangle that the dock grips, with its lock hole and guide pins
    const tri = [[-.052, .1], [.052, .1], [.058, .092], [.014, .006], [0, 0], [-.014, .006], [-.058, .092]], hole = Array.from({ length: 9 }, (_, i) => [Math.cos(i / 9 * 6.283) * .014, .064 + Math.sin(i / 9 * 6.283) * .014]);
    F.metal.push(k.put(slab(tri, .016, 0xa9afb2, [hole], .003), { at: [0, .708, -.512], rot: [.1, Math.PI, 0] })); F.metal.push(...[-1, 1].map(s => cyl(.0065, .0065, .03, SIL, 7, s * .037, .793, -.522, X)));
    F.metal.push(rbox(.05, .05, .07, .01, STL, 0, .765, -.475));
  }
  toFork(Object.values(F)); toFork(DF);

  // ---- crank
  const C = { metal: [], matte: [] };
  for (const s of [-1, 1]) { // the right-hand pedal is forward at zero
    const d = -s; if (far) { C.metal.push(box(.012, .02, .17, STL, s * .108, 0, d * .085)); C.matte.push(box(.09, .022, .08, BLK, s * .16, 0, d * .17)); continue; }
    C.metal.push(sweep([[s * .1, 0, d * -.012, .008, .017], [s * .107, 0, d * .04, .008, .014], [s * .11, 0, d * .12, .007, .012], [s * .111, 0, d * .17, .008, .015], [s * .111, 0, d * .183, .006, .01]], 0xa6acaf, { seg: 8, n: 5, e: 2.6 }), cyl(.016, .016, .034, STL, 12, s * .1, 0, 0, 0, 0, X), cyl(.0055, .0055, .1, SIL, 8, s * .165, 0, d * .17, 0, 0, X));
    C.matte.push(rbox(.092, .026, .024, .008, BLK, s * .168, 0, d * .17 - .032), rbox(.092, .026, .024, .008, BLK, s * .168, 0, d * .17 + .032), rbox(.092, .018, .03, .006, 0x232629, s * .168, 0, d * .17), rbox(.012, .026, .08, .005, BLK, s * .126, 0, d * .17), rbox(.012, .026, .08, .005, BLK, s * .21, 0, d * .17));
    for (const e of [-1, 1]) { C.matte.push(box(.05, .013, .004, 0xe58a12, s * .168, 0, d * .17 + e * .0452)); for (let i = 0; i < 2; i++) C.matte.push(box(.006, .004, .02, 0x34383a, s * .168 + (i - .5) * .034, .0145, d * .17 + e * .032)); }
  }

  const art = D => D.length ? [k.decal(k.merge(D), 1024, 1024, lettering(k), { key: 'boris-bike', clear: 1, rough: .4 })] : [];
  return {
    parts: P, extra: art(DR),
    joints: {
      fork: { at: PIV, rot: [TILT, 0, 0], parts: F, extra: art(DF) },
      front: { at: fp([0, FA[0], FA[1]]), parent: 'fork', parts: wheel(true) },
      rear: { at: [0, RA[0], RA[1]], parts: wheel(false) },
      crank: { at: [0, BB[0], BB[1]], parts: C },
    },
    animate(J, t, s) { J.fork.rotation.y = -(s.steer || 0); J.front.rotation.x = J.rear.rotation.x = -(s.roll || 0); J.crank.rotation.x = -(s.crank || 0); },
  };
}

// one sheet for every sticker on the bike
const lettering = k => c => {
  const F = (w, s) => `${w} ${s}px ${k.FONT}`, T = (t, x, y, f, col, al = 'center') => { c.font = f; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); };
  const bike = (x, y, s, col) => { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round'; for (const q of [-30, 30]) { c.beginPath(); c.arc(q, 0, 18, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(-30, 0); c.lineTo(-20, -34); c.quadraticCurveTo(-12, 0, 2, 0); c.lineTo(12, -30); c.moveTo(2, 0); c.lineTo(30, 0); c.lineTo(9, -22); c.moveTo(4, -32); c.lineTo(20, -32); c.moveTo(-20, -34); c.lineTo(-22, -42); c.lineTo(-10, -44); c.stroke(); c.restore(); };
  c.clearRect(0, 0, 1024, 1024);
  // skirt
  T('CYCLE HIRE', 512, 128, F(700, 150), '#f4f1e8'); c.fillStyle = '#f4f1e8'; c.fillRect(70, 222, 884, 12); c.fillStyle = '#d8232c'; c.fillRect(70, 244, 884, 20);
  // front panel
  bike(256, 402, 1.55, '#f7f3ea'); T('CYCLE HIRE', 256, 482, F(700, 58), '#f7f3ea');
  // number plate
  c.fillStyle = '#f3c51d'; c.beginPath(); c.roundRect(512, 300, 384, 200, 26); c.fill(); c.strokeStyle = '#15171a'; c.lineWidth = 7; c.beginPath(); c.roundRect(523, 311, 362, 178, 18); c.stroke(); T(NUM, 704, 412, F(700, 132), '#15171a');
  // console sticker
  c.save(); c.translate(512, 512); c.fillStyle = '#eef0ee'; c.beginPath(); c.roundRect(4, 4, 412, 200, 26); c.fill(); c.fillStyle = '#17468c'; c.beginPath(); c.roundRect(4, 4, 412, 72, [26, 26, 0, 0]); c.fill(); T('BIKE ' + NUM, 210, 42, F(700, 50), '#ffffff'); T('KEEP LEFT', 210, 112, F(700, 46), '#15171a'); T('RING FOR DUCKS', 210, 164, F(700, 40), '#a8141d'); c.restore();
  // what the tray will carry, printed on its liner and rubbed by a few thousand shopping bags
  c.save(); c.translate(16, 544); c.fillStyle = '#d9d8d0'; c.beginPath(); c.roundRect(4, 4, 392, 168, 18); c.fill(); T('LIGHT LOADS ONLY', 200, 50, F(700, 40), '#1a1c1e'); T('No passengers, pets or pints', 200, 98, F(500, 28), '#1a1c1e'); T('Max 10 kg', 200, 140, F(700, 34), '#a8141d'); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 46; i++) { const h = q => k.hash(i, 480 + q); c.globalAlpha = .35 + h(4) * .65; c.lineWidth = 1 + h(1) * 3; c.beginPath(); const x = h(2) * 400, y = h(3) * 176; c.moveTo(x, y); c.lineTo(x + (h(5) - .3) * 60, y + (h(6) - .5) * 34); c.stroke(); } c.restore();
  // gear window
  c.fillStyle = '#e9ebe8'; c.fillRect(512, 720, 256, 64); ['1', '2', '3'].forEach((t, i) => T(t, 560 + i * 80, 754, F(700, 52), i === 1 ? '#c01a24' : '#15171a'));
  // seat post scale
  for (let i = 1; i <= 9; i++) { const y = 300 + 420 * (1 - (i - .5) / 9); T(String(i), 992, y, F(700, 44), '#15171a'); c.fillStyle = '#15171a'; c.fillRect(964, y - 2, 10, 4); c.fillRect(1010, y - 2, 10, 4); }
};
