export const meta = {
  id: 'gull', name: 'Herring gull',
  about: 'A young herring gull is streaky brown: it takes about four years to earn the clean white and silver of an adult.',
  kind: 'animal',
  demo: { fly: 1, chip: 1 },
};

const WHITE = 0xf2f1ec, GREY = 0x96a0a9, BLACK = 0x1b1c1f, YELLOW = 0xe9b02c, RED = 0xc8321c, PINK = 0xd8a69e;
const LEG = .15, HIP = [0, -.03, .012], NECK = [0, .015, -.106], SHOULDER = [.04, .034, -.05], WRIST = .215;

// Everything hangs from 'body', built level as in flight and tipped up to stand.
export function build(k, detail) {
  const { THREE, lerp, clamp, mirror, box, hash } = k, far = detail > 0, V = (x, y, z) => new THREE.Vector3(x, y, z), C = new THREE.Color();
  // Surface through rows of points: smooth normals, one flat colour per cell (crisp plumage edges). out: direction (or centre function) it must face
  const surf = (rows, col, out, closed = false) => {
    const m = rows[0].length, T = [], key = p => p.map(v => Math.round(v * 2e5)).join(), N = new Map(); let side = 0;
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < (closed ? m : m - 1); j++) {
      const a = rows[i][j], b = rows[i][(j + 1) % m], c = rows[i + 1][j], d = rows[i + 1][(j + 1) % m];
      for (const t of [[a, b, c], [b, d, c]]) { const [p, q, r] = t.map(v => V(...v)), n = q.clone().sub(p).cross(r.clone().sub(p)); if (n.length() < 1e-9) continue; const mid = p.add(q).add(r).divideScalar(3), o = typeof out === 'function' ? V(...out(mid)) : V(...out); side += n.dot(o); T.push({ t, n, i, j, mid }); }
    }
    if (side < 0) for (const f of T) { f.t.reverse(); f.n.negate(); }
    for (const f of T) for (const p of f.t) { const q = key(p); N.has(q) ? N.get(q).add(f.n) : N.set(q, f.n.clone()); }
    const P = [], Q = [], K = []; for (const f of T) { const c = col(f.i, f.j, f.mid), [hex, v = 1] = Array.isArray(c) ? c : [c]; C.set(hex).multiplyScalar(v); for (const p of f.t) { P.push(...p); Q.push(...N.get(key(p)).clone().normalize().toArray()); K.push(C.r, C.g, C.b); } }
    const g = new THREE.BufferGeometry(); for (const [n, a] of [['position', P], ['normal', Q], ['color', K]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return g;
  };
  // rings [y, z, rx, ry] strung along z, both ends closed
  const loft = (R, seg, col) => { const cap = q => Array.from({ length: seg }, () => [0, q[0], q[1]]), y = z => { let i = 0; while (i < R.length - 2 && (R[i + 1][1] - z) * Math.sign(R[1][1] - R[0][1]) < 0) i++; const a = R[i], b = R[i + 1]; return lerp(a[0], b[0], clamp((z - a[1]) / (b[1] - a[1]), 0, 1)); };
    return surf([cap(R[0]), ...R.map(([y, z, a, b]) => Array.from({ length: seg }, (_, j) => { const t = (j + .5) / seg * Math.PI * 2; return [Math.cos(t) * a, y + Math.sin(t) * b, z]; })), cap(R[R.length - 1])], col, p => [p.x, p.y - y(p.z), 0], true); };
  const ao = n => .87 + .13 * clamp(n, 0, 1); // plumage a touch darker underneath

  // ---- body and tail
  const B = [[.004, -.169, .013, .014], [.003, -.16, .037, .039], [-.001, -.13, .058, .061], [-.008, -.07, .07, .072], [-.008, 0, .07, .071], [0, .07, .056, .054], [.012, .125, .037, .033], [.02, .17, .02, .016]];
  const body = [loft(far ? B.filter((_, i) => i % 2 || i === 4) : B, far ? 6 : 12, (i, j, p) => (far ? (i === 2 || i === 3) && j < 2 : i > 2 && i < 6 && j > 0 && j < 4) ? GREY : [WHITE, ao((p.y + .08) / .08)])];
  { const n = far ? 2 : 6, half = u => Math.cos(u * 1.2), top = [.115, .21, .272, .288].map((z, r) => Array.from({ length: n + 1 }, (_, j) => { const u = j / n * 2 - 1, w = [.024, .046, .062, .055][r]; return [u * w, .03 - Math.abs(u) * .007 - r * .001 - (j % 2 ? 0 : .0015), z - Math.abs(u) * [0, .006, .014, .02][r]]; }));
    const c = (i, j) => [WHITE, .95 + (j % 2) * .05]; body.push(surf(top, c, [0, 1, 0]), surf(top.map((r, i) => r.map(([x, y, z]) => [x, y - (i === 3 ? .0004 : .005), z])), () => [WHITE, .86], [0, -1, 0])); }

  // ---- neck and head. The neck is a stub that the pose stretches
  // its root is shaded as if part of the breast (in the standing pose), so that no collar shows
  const seam = z => { const q = clamp((z + .06) / .05, 0, 1); return q * q * (3 - 2 * q); }, stood = p => V(p.x, p.y, p.z * 1.12).applyAxisAngle(V(1, 0, 0), 1.02).add(V(...NECK));
  const neck = loft([[-.012, .07, .024, .02], [-.013, .035, .046, .038], [-.009, .006, .05, .046], [-.002, -.022, .044, .0445], [0, -.058, .033, .037], [.001, -.085, .027, .031], [.001, -.102, .018, .02]], far ? 5 : 12, (i, j, p) => { const w = seam(p.z); return [WHITE, ao(lerp((p.y + .05) / .05, (stood(p).y + .08) / .08, w))]; });
  { const p = neck.attributes.position, n = neck.attributes.normal, a = V(0, 0, 0), b = V(0, 0, 0); for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); const w = seam(a.z); if (!w) continue; const q = stood(a); b.set(q.x / .0049, (q.y + .008) / .0052, (q.z + .03) / .0196).normalize().applyAxisAngle(V(1, 0, 0), -1.02); a.fromBufferAttribute(n, i).lerp(b, w).normalize(); n.setXYZ(i, a.x, a.y, a.z); } }
  const H = [[-.006, .031, .01, .011], [-.003, .024, .0195, .0215], [.0005, .006, .0268, .0285], [.001, -.014, .0255, .0275], [-.003, -.034, .0175, .02], [-.0055, -.047, .0105, .0135]];
  const skull = loft(far ? H.filter((_, i) => i !== 1 && i !== 4) : H, far ? 5 : 12, (i, j, p) => [WHITE, .93 + .07 * clamp((p.y + .03) / .03, 0, 1)]);
  const upper = loft(far ? [[-.009, -.041, .008, .013], [-.0095, -.079, .0055, .012], [-.0155, -.099, .002, .004]] : [[-.0055, -.041, .0085, .0105], [-.0055, -.06, .0066, .0088], [-.0052, -.079, .0056, .0078], [-.0085, -.092, .0046, .0068], [-.0165, -.0995, .0016, .0035]], far ? 4 : 8, (i, j, p) => far ? (i === 2 && p.y < -.014 ? RED : YELLOW) : i > 3 ? 0xeed69a : [YELLOW, p.y < -.01 ? .72 : 1]);
  const JAW = [0, -.0135, -.036], jaw = loft([[0, -.002, .0078, .0045], [-.001, -.034, .0058, .0048], [-.0028, -.0445, .0052, .0058], [-.0005, -.0565, .002, .002]], far ? 4 : 7, (i, j, p) => i === 2 && (far || p.y < .0005) ? RED : YELLOW);
  const eye = []; if (!far) { // domed disc: pupil, pale iris, orange lid, with a flat slanting brow for that look
    const at = V(.0236, .0075, -.0165), nx = V(.93, .22, -.3).normalize(), ax = V(0, 0, -1).addScaledVector(nx, nx.z).normalize(), ay = nx.clone().cross(ax).normalize(); if (ay.y < 0) ay.negate();
    const ring = (r, l) => Array.from({ length: 9 }, (_, j) => { const a = j / 9 * Math.PI * 2, x = Math.cos(a) * r, y = Math.min(Math.sin(a) * r, .0031 - x * .3); return at.clone().addScaledVector(ax, x).addScaledVector(ay, y).addScaledVector(nx, l).toArray(); });
    eye.push(...mirror(surf([ring(0, .0014), ring(.0028, .0012), ring(.005, .0004), ring(.0064, -.0022)], i => [0x090909, 0xf3dd8a, 0xd9781f][i], nx.toArray(), true)));
  }

  // ---- open wing, right side. Arm runs from the shoulder out along x; the hand from the wrist
  const foil = (S, top, bot, colT, colB) => { const P = (s, c, y) => [s[0], y * s[3] + (s[4] || 0), lerp(s[1], s[2], c)]; return [surf(S.map(s => top.map(([c, y]) => P(s, c, y))), colT, [0, 1, 0]), surf(S.map(s => bot.map(([c, y]) => P(s, c, y))), colB, [0, -1, 0])]; };
  // flat feather in plan from a to b ([x, z]), half width w, coloured in bands [[s, colour from there on], ...]
  const blade = (a, b, w, y0, y1, bands, tip = .3, seg) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], S = seg || [...bands.map(q => q[0]), 1], wd = s => w * (s > .985 ? tip : s > .9 ? lerp(tip, 1, .62) : 1 - .1 * s);
    const rows = l => S.map(s => [-1, 1].map(o => [lerp(a[0], b[0], s) - d[1] * wd(s) * o, lerp(y0, y1, s * s) + o * (s > .98 ? .0002 : .0016) - l, lerp(a[1], b[1], s) + d[0] * wd(s) * o])), c = v => i => { let q = bands[0][1]; for (const [s, h] of bands) if (s <= S[i] + 1e-6) q = h; return [v < 1 && q === GREY ? WHITE : q, v]; };
    return [surf(rows(0), c(1), [0, 1, 0]), surf(rows(.0012), c(.9), [0, -1, 0])]; };
  const TOP = far ? [[0, 0], [.3, .02], [.86, .003]] : [[0, 0], [.07, .011], [.3, .019], [.58, .014], [.86, .003]], BOT = far ? [[0, 0], [.86, .003]] : [[0, 0], [.12, -.005], [.5, .002], [.86, .003]];
  const under = () => [WHITE, .9], cover = (i, j) => [GREY, far ? 1 : [1.06, 1, .96, 1.02][j] * (i % 2 ? 1 : .985)];
  const SA = [[-.035, -.05, .108, 1], [.04, -.056, .11, 1], [.12, -.078, .1, .95], [WRIST, -.092, .088, .8], [WRIST + .02, -.082, .082, .03]];
  const arm = foil(far ? [SA[0], SA[3]] : SA, TOP, BOT, cover, under), sa = x => { let i = 0; while (i < 2 && x > SA[i + 1][0]) i++; const f = (x - SA[i][0]) / (SA[i + 1][0] - SA[i][0]); return [lerp(SA[i][1], SA[i + 1][1], f), lerp(SA[i][2], SA[i + 1][2], f)]; };
  { const n = far ? 1 : 9; for (let i = 0; i < n; i++) { const x = lerp(-.02, WRIST - .004, (i + .5) / n), [a, b] = sa(x), w = (WRIST + .03) / n * .64; arm.push(...blade([x, lerp(a, b, .7)], [x + .004, b + .004 + hash(i, 3) * .004], w, .006 - (i % 2) * .001, .0015, [[0, GREY], [.52, WHITE]], far ? .9 : .5, far ? [0, .52, 1] : [0, .52, .92, 1])); } }
  const Z0 = -.02, SH = [[-.032, -.066, .1, .03], [-.012, -.072, .108, .8], [.075, -.056, .092, .62], [.15, -.03, .062, .4], [.215, .0, .034, .16]], hand = foil(far ? [SH[1], SH[4]] : SH, TOP, BOT, cover, under);
  const TIPS = far ? [[.43, .098], [.35, .135], [.2, .134]] : [[.432, .096], [.412, .118], [.372, .133], [.32, .14], [.26, .139], [.195, .133], [.125, .124], [.055, .116]], n = TIPS.length;
  TIPS.forEach((tip, i) => { const u = i / (n - 1), base = [lerp(.17, .0, u), lerp(-.018, .02, u)], b = lerp(.3, .86, Math.min(1, u * 1.25));
    const bands = far ? [[0, GREY], [.42 + u * .4, u < 1 ? BLACK : WHITE]] : u < .2 ? [[0, GREY], [b, BLACK], [.79, WHITE], [.89, BLACK], [.965, WHITE]] : u < .8 ? [[0, GREY], [b, BLACK], [.94, WHITE]] : [[0, GREY], [.84, WHITE], [.94, WHITE]];
    hand.push(...blade(base, tip, far ? [.03, .042, .062][i] : lerp(.0135, .026, u), .004 - i * .0004, .012 - i * .0012, bands, far ? .35 : lerp(.25, .5, u))); });

  // ---- folded wing: a silver shell on the flank, white tertial crescent, black wingtips crossed over the tail
  const fold = []; { const ring = (z, yc, rx, ry, a0, a1, l, m = far ? 3 : 6) => Array.from({ length: m + 1 }, (_, j) => { const a = lerp(a0, a1, j / m), q = j === m ? (far ? .004 : -.004) : (far ? l + .006 : l) * Math.min(1, .35 + j / m * 1.6); return [Math.cos(a) * (rx + q), yc + Math.sin(a) * (ry + q), z]; });
    const R = [[-.128, -.002, .055, .057, .8, .1, -.003], [-.108, -.004, .062, .064, 1.25, -.25, .006], [-.06, -.008, .071, .073, 1.62, -.45, .009], [.01, -.006, .069, .07, 1.62, -.42, .012], [.075, .002, .054, .054, 1.62, -.3, .013], [.125, .012, .037, .035, 1.62, -.2, .013], [.15, .018, .029, .026, 1.62, 0, .011], [.178, .024, .016, .014, 1.4, .2, -.007]];
    const list = far ? R.filter((_, i) => i !== 1 && i !== 3 && i !== 6) : R; fold.push(surf(list.map(r => ring(...r)), (i, j, p) => (far ? p.z > .137 : i > 4) ? WHITE : [GREY, far ? 1 : j === 5 ? .9 : [1.03, .985][(i + j) % 2]], p => [p.x, p.y, 0]));
    // primaries stand on edge along the rump and cross at the tips
    const tips = far ? [[.31, .05]] : [[.225, .034], [.258, .04], [.288, .046], [.315, .052]]; tips.forEach(([z, y], i) => { const o = (tips.length - 1 - i) * .0022, S = [0, .55, .88, .95, 1], hw = [.017, .014, .0095, .0065, .001], pt = (s, r, d, l) => [lerp(.03, -.012, s) + o + l - Math.abs(d) * .003 + (d < 0 ? .008 : 0) * (1 - s), lerp(.024, y, s) + d * hw[r], lerp(.1, z, s)];
      const c = v => r => [r === 2 ? (far ? BLACK : BLACK) : r === 3 ? WHITE : BLACK, v]; for (const [l, dir] of [[0, 1], [-.0012, -1]]) fold.push(surf(S.map((s, r) => [-1, 1].map(d => pt(s, r, d, l))), c(1), [dir, .3, 0])); }); }

  // ---- legs and webbed feet, hanging from the hip
  const legs = []; { const x = .03, L = -LEG; legs.push(k.rod([x, 0, .004], [x, L + .062, .016], .0052, PINK, .0045, far ? 3 : 5), k.rod([x, L + .062, .016], [x, L + .006, .002], .0046, PINK, .0042, far ? 3 : 5));
    if (!far) legs.push(k.put(loft([[0, -.05, .012, .014], [0, -.03, .022, .03], [0, .012, .0165, .02], [0, .034, .008, .009]], 7, () => [WHITE, .93]), { at: [x, -.03, .005], rot: [Math.PI / 2 + .1, 0, 0] }));
    const y = L + .001, heel = [x, L + .01, .006], toes = [[-.024, -.05], [-.011, -.05], [.003, -.063], [.016, -.049], [.03, -.045]].map(([a, z], i) => [x + a, y + (i % 2 ? 0 : .003), z]);
    legs.push(surf([toes.map(() => heel), toes], (i, j) => [PINK, j % 2 ? .93 : 1], [0, 1, 0])); if (!far) for (const i of [0, 2, 4]) legs.push(k.rod([heel[0], heel[1] - .004, heel[2]], [toes[i][0], y + .002, toes[i][2] - .004], .0038, PINK, .0022, 3)); }

  // ---- somebody's lunch
  const chip = [box(.074, .0115, .012, 0xe8b856, .012, -.002, -.002, .1, .5, -.14)]; if (!far) chip.push(box(.006, .0119, .0124, 0xb9772a, .0415, -.0062, -.018, .1, .5, -.14));

  const both = (n, o) => Object.fromEntries([[n + 'R', 1], [n + 'L', -1]].map(([id, s]) => [id, o(s)])), flipped = (g, s) => s > 0 ? g : k.put(k.copy(g), { scale: [-1, 1, 1] });
  return {
    joints: {
      body: { parts: { cloth: body } },
      neck: { at: NECK, parent: 'body', parts: { cloth: neck } },
      head: { at: [0, .03, -.19], parent: 'body', parts: { cloth: skull, paint: [upper, eye] } },
      jaw: { at: JAW, parent: 'head', parts: { paint: far ? [] : jaw } },
      chip: { at: [0, -.0125, -.081], parent: 'head', parts: { matte: chip } },
      legs: { at: HIP, parent: 'body', parts: { matte: mirror(legs) } },
      fold: { parent: 'body', parts: { cloth: mirror(fold) } },
      ...both('arm', s => ({ at: [SHOULDER[0] * s, SHOULDER[1], SHOULDER[2]], parent: 'body', parts: { cloth: flipped(arm, s) } })),
      ...both('hand', s => ({ at: [WRIST * s, 0, Z0], parent: 'arm' + (s > 0 ? 'R' : 'L'), parts: { cloth: flipped(hand, s) } })),
    },
    // state: fly 0 standing .. 1 on the wing (between = landing), chip 1 = has stolen a chip
    animate(J, t, s) {
      const f = clamp(+(s.fly ?? 0), 0, 1), e = f * f * (3 - 2 * f), sm = (a, b, x) => { const q = clamp((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, open = sm(.12, .7, f), chipOn = s.chip ? 1 : 0;
      // flight: a few slow beats, then a long glide, over and over; landing beats all the time
      const cyc = (t % 7 + 7) % 7, beat = Math.max(sm(0, .7, cyc) * (1 - sm(3, 4.1, cyc)), Math.min(1, (1 - f) * 3)), w = t * 2 * Math.PI * 9 / 7 + .9, sway = Math.sin(t * .8976) ;
      const a = lerp(.17, .1, beat) + Math.sin(w) * .44 * beat + sway * .02 + (1 - e) * .6, h = -.3 + beat * .1 + Math.sin(w - 1.15) * .36 * beat, sweep = lerp(.0, .06 * Math.cos(w), beat);
      // standing: quick glances, and now and then the head goes back for the long call
      const n = Math.floor(t / 1.7), q = sm(0, .16, t / 1.7 - n), g = i => (hash(((i % 97) + 97) % 97, 5) - .5) * 2.1, yaw = lerp(g(n - 1), g(n), q) * (1 - e), tilt = lerp(g(n + 30), g(n + 31), q) * .12 * (1 - e);
      const u = (t % 19 + 19) % 19 - 11, call = (chipOn ? 0 : 1) * (1 - e) * sm(0, .6, u) * (1 - sm(3.6, 4.2, u)), cry = call * (.55 + .45 * Math.sin(t * 15));
      const pitch = lerp(.2, .02, e) + call * -.1, breathe = Math.sin(t * 1.9) * .0015 * (1 - e);
      J.body.rotation.set(pitch + e * (Math.sin(w + 2) * .02 * beat), 0, e * sway * .06); J.body.position.set(0, lerp(LEG - HIP[1] * Math.cos(pitch) + HIP[2] * Math.sin(pitch) , .2 - Math.sin(w - .3) * .018 * beat, e), 0);
      const up = lerp(1.02, .16, e) - call * .1, len = lerp(.112, .078, e) + call * .02 + breathe; J.neck.rotation.set(up, 0, 0); J.neck.scale.set(1, 1, len / .1);
      J.head.position.set(0, NECK[1] + Math.sin(up) * len + (1 - e) * .002, NECK[2] - Math.cos(up) * len - (1 - e) * .006); J.head.rotation.set(-pitch - .05 + call * .75 + tilt * .5 - e * .06, yaw * (1 - call) + e * Math.sin(t * .6) * .16, tilt - e * sway * .05, 'YXZ');
      J.jaw.rotation.set(-chipOn * .2 - cry * .5, 0, 0); J.chip.scale.setScalar(chipOn || .0001);
      J.legs.rotation.set(lerp(-pitch, -1.62, e), 0, 0); J.legs.position.set(0, lerp(HIP[1], -.042, e), HIP[2] + e * .03); J.legs.scale.set(lerp(1, .6, e), lerp(1, .9, e), lerp(1, .14, e));
      J.fold.scale.setScalar(open > .35 ? .0001 : 1);
      for (const [id, m] of [['R', 1], ['L', -1]]) { const A = J['arm' + id], H = J['hand' + id], z = Math.max(.0001, sm(.1, .5, open)); A.scale.set(z, z, z); A.rotation.set(-.03 - Math.cos(w) * .1 * beat, (sweep + (1 - open) * .7) * m, a * m, 'YZX'); H.rotation.set(-Math.cos(w - 1) * .12 * beat, -(1 - open) * 1.9 * m, h * m, 'YZX'); }
    },
  };
}
