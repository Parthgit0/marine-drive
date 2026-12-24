export const meta = {
  id: 'bowler_hat', name: 'Bowler hat and brolly',
  about: 'The bowler was made by a London firm in 1849 to protect gamekeepers\' heads from low branches, long before bankers wore it.',
  kind: 'treasure',
};

// a shared slot with a little warmth of its own after dark, so the treasure can be seen in the tray; rim adds a cool edge light for black things
const own = {}; const lit = (k, slot, warm, rim = 0) => own[slot] ??= (() => { const a = k.materials()[slot], m = a.clone(); m.name = slot + '-lit'; m.customProgramCacheKey = () => a.customProgramCacheKey() + 'lit' + warm + '/' + rim; m.onBeforeCompile = s => { a.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += uNight * (diffuseColor.rgb * vec3(1., .82, .6) * ${warm.toFixed(3)} + vec3(.55, .7, 1.) * ${rim.toFixed(3)} * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.5));`); }; return m; })();

export function build(k, detail) {
  const { THREE, clamp, lerp } = k, far = detail > 0, { PI, sin, cos, abs, max, min } = Math, C = h => new THREE.Color(h);
  // colour a skin() by its own grid: f(row, column) -> THREE.Color
  const ink = (g, m, f) => { const c = g.attributes.color, R = [0, 0, 1, 0, 1, 1], Q = [0, 1, 0, 1, 1, 0]; for (let v = 0; v < c.count; v++) { const q = Math.floor(v / 6), s = v % 6; f(Math.floor(q / m) + R[s], (q % m + Q[s]) % m).toArray(c.array, v * 3); } return g; };
  const ramp = (T, x) => { let i = 0; while (i < T.length - 2 && x > T[i + 1][0]) i++; const [a, p] = T[i], [b, q] = T[i + 1]; return lerp(p, q, clamp((x - a) / (b - a), 0, 1)); };

  // ---------- the hat: brim plane at y = 0, front faces -z
  const N = far ? 14 : 36, A = .083, B = .1, H = .124, W = .046, ang = j => j / N * PI * 2;
  const FELT = 0x36373d, SILK = 0x111116;
  const ring = (n, f) => Array.from({ length: n }, (_, j) => f(j / n * PI * 2));
  const crownR = [[0, 1.03], [.12, 1], [.3, 1.005], [.5, .995], [.64, .955], [.76, .87], [.86, .735], [.935, .55], [.975, .36], [.993, .19], [.9995, .07], [1, 0]];
  const crown = (t, q, o = 0) => { const s = ramp(crownR, q); return [(A * s + o) * cos(t), H * q, -(B * s + o) * sin(t)]; };
  // brim: u 0 at the crown, 1 at the edge; rolled up at the sides, dipping fore and aft
  const brim = (t, u, d = 0) => { const s = cos(t) ** 2, w = W * (u - .2 * s * u ** 4), y = .034 * s * u ** 2.3 - .009 * (1 - s) * u ** 1.6 + .004 * u ** 6; return [(A + w) * cos(t), y + d, -(B + w) * sin(t)]; };
  const us = far ? [1, .55, 0] : [1, .88, .72, .5, .25, .06], qs = far ? [.03, .5, .76, .93, 1] : [.035, .09, .3, .5, .62, .73, .82, .895, .95, .982, .9995, 1];
  const top = k.skin([...us.map(u => ring(N, t => brim(t, u, .0022))), ...qs.map(q => ring(N, t => crown(t, q)))], FELT, { closeU: true });
  k.shade(top, (x, y, z, c) => { const r = Math.hypot(x / A, z / B); c.multiplyScalar(r > 1.02 ? .82 + .3 * clamp((r - 1.02) / .4, 0, 1) : .86 + .34 * clamp(y / H, 0, 1)); });
  const under = k.skin((far ? [0, .55, 1] : [0, .5, .8, 1]).map(u => ring(N, t => brim(t, u, -.0012))), 0x1b1a1e, { closeU: true });
  const hat = { cloth: [top, under], satin: [], lining: [] };
  // silk binding round the brim edge
  const bn = far ? 3 : 4; hat.satin.push(k.skin(Array.from({ length: bn + 1 }, (_, i) => ring(N, t => { const p = brim(t, 1), a = -PI / 2 - .9 + i / bn * (PI + 1.8), r = .0036, h = cos(a) * r; return [p[0] + cos(t) * h, p[1] + .0005 + sin(a) * r, p[2] - sin(t) * h]; })), SILK, { closeU: true }));
  // ribbon with a raised edge top and bottom
  const band = [[.02, .0004], [.03, .0034], [.05, .0026], [.262, .0034], [.272, .0002]];
  hat.satin.push(k.skin((far ? [band[0], band[1], band[3], band[4]] : band).map(([q, o]) => ring(N, t => crown(t, q, o))), SILK, { closeU: true }));
  if (!far) { // flat bow on the wearer's left
    const T0 = PI, bow = (a0, a1, n, hh, th) => k.skin(Array.from({ length: 5 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const s = j / n, v = i / 4 * 2 - 1, e = (i === 0 || i === 4 || j === 0 || j === n); return crown(T0 + lerp(a0, a1, s), .148 + v * hh(s), e ? .0034 : th(s)); })), 0x2a2a33);
    hat.satin.push(bow(-.4, .4, 12, s => .06 + .07 * abs(s * 2 - 1) ** .7, s => 1.4 * .0055 + .006 * sin(PI * min(1, abs(s * 2 - 1) * 1.05))), bow(-.075, .075, 3, () => .095, () => .0155));
  }
  // inside: leather sweatband, then crimson silk
  const inn = (t, q, s) => { const p = crown(t, q); return [p[0] * s, p[1] - .002, p[2] * s]; };
  hat.lining.push(k.skin((far ? [.98, .8, .4] : [.965, .88, .7, .34]).map((q, i) => ring(N, t => i ? inn(t, q, .95) : [0, H * .96, 0])), 0x8c1524, { closeU: true }));
  hat.cloth.push(k.skin([.34, .02].map((q, i) => ring(N, t => inn(t, q, i ? .985 : .945))), 0x8a5a34, { closeU: true }));

  // ---------- the umbrella, lying along +x from its ferrule at x = 0; the crook hooks down in the xy plane
  const L = .565, R = .046, F = 8, m = far ? 8 : F * 4, wrap = far ? 0 : 1.15;
  const girth = [[.045, .0075], [.075, .0125], [.16, .019], [.3, .0255], [.4, .0285], [.45, .0235], [.475, .0215]];
  const n = far ? 4 : 11, x0 = .045, x1 = .478, rows = [];
  for (let i = 0; i <= n; i++) { const f = i / n, x = lerp(x0, x1, f), row = []; for (let j = 0; j < m; j++) { const a = j / m * PI * 2, w = (((j / m * F) % 1) + 1) % 1; // saw-tooth pleats wound round the stick
    const am = far ? 0 : .26 * clamp((x - .05) / .09, 0, 1), r = ramp(girth, x) * (1 + am * (w < .74 ? w / .74 - .5 : (1 - w) / .26 - .5)), b = a - f * wrap * PI * 2, hem = f === 1 && !far ? (w - .4) * .014 : 0; row.push([x + hem, r * cos(b), r * sin(b)]); } rows.push(row); }
  const NAVY = C(0x1d2436), DEEP = C(0x07090f), canopy = k.skin(rows, 0x1d2436, { closeU: true });
  if (!far) ink(canopy, m, (i, j) => { const w = (j / m * F) % 1; return DEEP.clone().lerp(NAVY, w === 0 ? .1 : w < .3 ? .5 : w < .6 ? .9 : 1.25); });
  const turn = (prof, seg = 10) => k.put(k.lathe(prof.map(([x, r]) => [r, x]), 0xffffff, seg), { rot: [0, 0, -PI / 2] }); // lathe about +x
  const hue = (g, h) => k.paint(g, h);
  const um = { silk: [canopy], wood: [], gold: [] };
  // hem closes on the stick, with the eight rib tips showing
  um.silk.push(k.skin([rows[n], ring(m, t => [.466, .007 * cos(t - wrap * PI * 2), .007 * sin(t - wrap * PI * 2)])], 0x0b0e18, { closeU: true }));
  if (!far) for (let i = 0; i < F; i++) { const a = (i + .75) / F * PI * 2 - wrap * PI * 2; um.gold.push(k.paint(new THREE.IcosahedronGeometry(.0036, 0), 0xd8b566, .482, .0232 * cos(a), .0232 * sin(a))); }
  // strap round the middle and its button
  const strapX = .375, sr = ramp(girth, strapX) * 1.13; um.silk.push(hue(turn([[strapX - .009, sr * .74], [strapX - .008, sr + .0012], [strapX + .008, sr + .0012], [strapX + .009, sr * .74]], far ? 8 : 20), 0x2c3650));
  // stick, ferrule, gilt collar
  um.wood.push(hue(turn([[.455, .0072], [L - .03, .0072]], far ? 5 : 10), 0x4a2a16));
  um.gold.push(hue(turn([[0, 0], [.001, .0045], [.01, .0052], [.04, .0062], [.044, .0096], [.05, .0096], [.056, .008]], far ? 5 : 10), 0xd2ab58));
  um.gold.push(hue(turn([[L - .036, .0072], [L - .035, .0125], [L - .028, .0135], [L - .024, .0118], [L - .006, .0118], [L - .002, .0135], [L + .004, .0125], [L + .005, .009]], far ? 6 : 14), 0xe0b95e));
  // whangee bamboo crook: straight, half turn, short tail; a ridge at every joint
  const S1 = .032, S2 = PI * R, S3 = .02, SL = S1 + S2 + S3, J = 8, per = far ? 2 : 4, bn2 = J * per, seg = far ? 5 : 8, Rb = .0108;
  const at = s => s < S1 ? [L + s, 0, 0] : s < S1 + S2 ? (a => [L + S1 + R * sin(a), -R + R * cos(a), a])((s - S1) / R) : [L + S1 - (s - S1 - S2), -2 * R, PI];
  const bm = []; for (let i = 0; i <= bn2; i++) { const s = i / bn2 * SL, [x, y, a] = at(s), r = Rb * (i % per === 0 ? 1.2 : i % per === 1 ? 1.0 : .95); bm.push(ring(seg, t => [x + sin(a) * r * cos(t), y + cos(a) * r * cos(t), -r * sin(t)].map((v, q) => q === 2 ? -v : v))); }
  const end = at(SL); for (const [d, r] of [[.004, .8], [.0055, 0]]) bm.push(ring(seg, t => [end[0] - d, end[1] - Rb * r * cos(t), Rb * r * sin(t)]));
  const HONEY = C(0xd79a48), PALE = C(0xe8b868), NODE = C(0x6b3a14); um.wood.push(ink(k.skin(bm, 0xd79a48, { closeU: true }), seg, i => i % per === 0 ? NODE : i % per === 1 ? PALE : HONEY));

  // ---------- pose: the crook and the ferrule touch the ground, the hat leans back on the furled silk
  const lean = .32, hUp = 2 * R * cos(lean) + Rb * 1.1, slope = Math.asin((hUp - .005) / (L + S1)), yaw = .3, X0 = -.3, Z0 = .14;
  const M = new THREE.Matrix4().makeTranslation(X0, .0052, Z0).multiply(new THREE.Matrix4().makeRotationY(yaw)).multiply(new THREE.Matrix4().makeRotationZ(slope)).multiply(new THREE.Matrix4().makeRotationX(lean));
  const hatYaw = -.95, hatD = .2, hatO = .05, hatAt = [X0 + hatD * cos(yaw) - hatO * sin(yaw), 0, Z0 - hatD * sin(yaw) - hatO * cos(yaw)], roll = .07, v = new THREE.Vector3();
  const hatM = (tilt, y) => new THREE.Matrix4().makeTranslation(hatAt[0], y, hatAt[2]).multiply(new THREE.Matrix4().makeRotationY(yaw)).multiply(new THREE.Matrix4().makeRotationZ(roll)).multiply(new THREE.Matrix4().makeRotationX(-tilt)).multiply(new THREE.Matrix4().makeRotationY(hatYaw));
  const edge = ring(24, t => brim(t, 1, -.0035)), strap = [-.008, 0, .008].flatMap(d => ring(24, t => [strapX + d, (sr + .002) * cos(t), (sr + .002) * sin(t)])), cl = [...rows.flat(), ...strap].map(p => new THREE.Vector3(...p).applyMatrix4(M));
  let lo = 0, hi = .9, mat, best; // smallest tilt at which the brim just clears the umbrella
  for (let i = 0; i < 12; i++) { const t = (lo + hi) / 2, m0 = hatM(t, 0), y = -min(...edge.map(p => v.set(...p).applyMatrix4(m0).y)); mat = hatM(t, y); const inv = mat.clone().invert(); let hit = false; for (const p of cl) { v.copy(p).applyMatrix4(inv); const e = Math.hypot(v.x / A, v.z / B); if (e > .97 && e < 1.56 && v.y > -.0012 + brim(Math.atan2(-v.z / B, v.x / A), clamp((e - 1) / .5, 0, 1))[1]) { hit = true; break; } } if (hit) lo = t; else { hi = t; best = mat; } }
  mat = best || mat;
  const go = (a, m4) => a.map(g => g.applyMatrix4(m4));
  const as = (slot, warm, rim, ...g) => ({ geo: k.merge(g.flat(2)), mat: lit(k, slot, warm, rim) });
  return { extra: [
    as('cloth', .5, .16, go(hat.cloth, mat)),
    as('matte', .5, .1, go(um.silk, M), go(hat.lining, mat)),
    as('paint', .3, .08, go(hat.satin, mat), go(um.wood, M)),
    as('gold', .3, 0, go(um.gold, M)),
  ] };
}
