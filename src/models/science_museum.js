// The Science Museum, the east block on Exhibition Road: Sir Richard Allison, 1914-28. The front is built in its own frame (x along the
// front from south to north, +z out towards the road, 0,0 at the middle of the wall line), then turned onto the map. The rest is plain.
const A = Math.PI / 2 + .1198, CA = Math.cos(A), SA = Math.sin(A), OX = 21.55, OZ = -4.05;

export const meta = {
  id: 'science_museum', name: 'The Science Museum',
  about: 'Built between 1914 and 1928. Behind the grand Portland stone front is a frame of reinforced concrete.',
  kind: 'landmark',
  at: [51.4975, -0.1745],
  replaces: [35537],
};

const mats = {}; function flood(src, key, glsl) {
  if (mats[key]) return mats[key]; const m = src.clone(); m.name = key; m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => { src.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif (uNight > .02) { float f = 0.; ${glsl} totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .84, .62) * f * uNight; }`); };
  return mats[key] = m;
}

export function build(k, detail) {
  const { THREE, box, cyl, lathe, plate, wallWith, prism, put, merge, mirror, shade, hash, card } = k, far = detail > 0, PI = Math.PI;
  const P = { stone: [], plain: [], roof: [], window: [], paint: [], glow: [], metal: [], curtain: [] }, W = { stone: [], plain: [], roof: [], window: [], curtain: [], paint: [] };   // W is already in map directions
  const S0 = 0xc9c4b6, S1 = 0xd2cdc0, S2 = 0xbdb8aa, S3 = 0xa8a294, GL = 0x232b30, BRZ = 0x3d423c, tone = i => [S0, 0xccc7ba, 0xc4bfb1, 0xcfcabd][Math.floor(hash(i, 5) * 4)];
  const pane = (w, h, x, y, z) => shade(card(w, h, x, y + h / 2, z), (a, b, c, q) => q.set(GL)), flat = (w, h, x, y, z, c = BRZ) => k.paint(new THREE.PlaneGeometry(w, h), c, x, y, z);
  const LEN = 67.8, HL = LEN / 2, END = 8.6, BAY = (LEN - END * 2) / 9, Y1 = 6.3, YC = 18.9, YE = 21.3, YA = 25.2, YP = 26.4;
  const xs = Array.from({ length: 9 }, (_, i) => (i - 4) * BAY), door = i => i === 3 || i === 4 || i === 5;

  // ---------- ground floor: channelled stone, wide windows, three doorways in the middle
  { const holes = [...xs.map((x, i) => door(i) ? { x, y: .02, w: 3, h: 4.7, rise: 'flat' } : { x, y: 1.35, w: 3.2, h: 3.35, rise: 'flat' }), ...[-1, 1].map(s => ({ x: s * (HL - END / 2), y: 1.35, w: 2.6, h: 3.35, rise: 'flat' }))];
    P.stone.push(put(wallWith(LEN, Y1, .8, S0, holes), { at: [0, 0, .1] }));
    if (!far) for (let c = 0; c < 9; c++) { const a = 1 + c * .57, b = a + .515; if (b > Y1 - .3) break; let runs = [[-HL, HL]]; for (const q of holes) if (q.y < b - .05 && q.y + q.h > a + .05) runs = runs.flatMap(r => q.x + q.w / 2 <= r[0] || q.x - q.w / 2 >= r[1] ? [r] : [[r[0], q.x - q.w / 2], [q.x + q.w / 2, r[1]]]).filter(r => r[1] - r[0] > .05); for (const r of runs) P.stone.push(box(r[1] - r[0], b - a, .16, tone(c * 7 + Math.round(r[0])), (r[0] + r[1]) / 2, (a + b) / 2, .5)); }
    let runs = [[-HL - .1, HL + .1]]; for (const i of [3, 4, 5]) runs = runs.flatMap(r => xs[i] < r[0] || xs[i] > r[1] ? [r] : [[r[0], xs[i] - 1.5], [xs[i] + 1.5, r[1]]]); for (const r of runs) P.plain.push(box(r[1] - r[0], .95, .5, S3, (r[0] + r[1]) / 2, .475, .45));
    P.plain.push(box(LEN + .3, .3, .75, S1, 0, Y1 - .1, .42), box(LEN + .1, .5, .5, S2, 0, Y1 + .3, .35));
    for (const q of holes) { P.window.push(pane(q.w, q.h, q.x, q.y, -.1)); const isDoor = q.y < .1; if (!isDoor) P.plain.push(box(q.w + .5, .2, .5, S1, q.x, q.y - .1, .5)); if (far) continue;
      for (const s of [-1, 1]) P.paint.push(box(.14, q.h, .14, BRZ, q.x + s * (q.w / 2 - .07), q.y + q.h / 2, 0)); P.paint.push(box(q.w, .14, .14, BRZ, q.x, q.y + q.h - .07, 0), box(q.w, .1, .12, BRZ, q.x, q.y + q.h * .7, 0)); const n = isDoor ? 4 : 3; for (let i = 1; i < n; i++) P.paint.push(box(.09, q.h, .1, BRZ, q.x + (i / n - .5) * q.w, q.y + q.h / 2, 0)); if (isDoor) P.paint.push(box(q.w, .35, .1, BRZ, q.x, .2, 0), ...[-.2, .2].map(d => box(.04, .7, .06, 0xb08d4a, q.x + d, 1.2, .1))); P.plain.push(box(.5, .7, .3, S1, q.x, q.y + q.h + .32, .55)); }
    // porch: a shallow stone hood on brackets, with the name
    P.plain.push(box(BAY * 3 - .6, .4, 1.7, S1, 0, 5.75, 1.1), box(BAY * 3 - .9, .55, 1.4, S0, 0, 5.3, .95), box(BAY * 3 - .2, .14, 1.9, S2, 0, 6.02, 1.15)); if (!far) for (const x of [-1.5, -.5, .5, 1.5]) P.plain.push(box(.5, .8, .9, S1, x * BAY, 4.65, .85), box(.4, .4, .6, S2, x * BAY, 4.15, .75));
    for (const x of [-1.5, -.5, .5, 1.5]) { P.metal.push(box(.08, .08, .5, 0x3a342a, x * BAY, 3.35, .75)); P.glow.push(cyl(.17, .12, .5, 0xffdfae, 8, x * BAY, 3.1, 1)); P.metal.push(cyl(.04, .2, .16, 0x3a342a, 8, x * BAY, 3.43, 1)); }
    P.plain.push(box(BAY * 3, .16, 1.5, 0xb9b4a7, 0, .08, 1.1)); }

  // ---------- the order: ten giant Ionic columns, bronze windows of two floors between them, solid ends
  { const r = .82, h = YC - Y1 - .75, y0 = Y1 + .55, zc = -.05; P.plain.push(box(LEN - END * 2 + 2.4, .2, 2.4, S1, 0, Y1 + .45, -.3));
    for (let i = 0; i <= 9; i++) { const x = (i - 4.5) * BAY; if (far) P.plain.push(cyl(r * .9, r, h - .9, S0, 7, x, y0 + h / 2, zc), box(r * 2.8, .7, r * 2.2, S1, x, y0 + h - .4, zc), box(r * 2.7, .5, r * 2.7, S2, x, y0 + .25, zc)); else P.plain.push(put(k.column(h, r, S0, 'ionic', 18), { at: [x, y0, zc] })); P.stone.push(box(1.3, h, .5, S2, x, y0 + h / 2, -1)); }
    for (const x of xs) { const w = BAY - 1.3, z = -1.05; for (const [y, hh] of [[y0 + .1, 5.35], [y0 + 7, 4.6]]) { P.window.push(pane(w, hh, x, y, z)); if (far) { P.paint.push(flat(.16, hh, x - w / 6, y + hh / 2, z + .05), flat(.16, hh, x + w / 6, y + hh / 2, z + .05)); continue; } for (const u of [-.5, -1 / 6, 1 / 6, .5]) P.paint.push(box(.16, hh, .2, BRZ, x + u * (w - .16), y + hh / 2, z + .08)); for (const u of [-1 / 3, 0, 1 / 3]) P.paint.push(flat(.05, hh, x + u * w, y + hh / 2, z + .04)); for (let j = 1; j < 5; j++) P.paint.push(flat(w, j === 3 ? .13 : .05, x, y + j / 5 * hh, z + .05)); }
      P.paint.push(box(w, 1.45, .24, 0x454a43, x, y0 + 6.2, z + .08)); if (!far) for (const u of [-1, 0, 1]) P.paint.push(box(w / 3 - .35, .95, .06, 0x545a51, x + u * w / 3, y0 + 6.2, z + .23)); P.stone.push(box(w, .3, .6, S2, x, YC - .1, -1)); }
    for (const s of [-1, 1]) { const x = s * (HL - END / 2), o = [{ x: 0, y: y0 + .6, w: 2.4, h: 4.3, rise: 'flat' }, { x: 0, y: y0 + 7.3, w: 2.4, h: 3.4, rise: 'flat' }]; P.stone.push(put(wallWith(END, YA, .8, S0, [...o.map(q => ({ ...q })), { x: 0, y: 1.35, w: 2.6, h: 3.35, rise: 'flat' }, { x: 0, y: YE + .9, w: 2.4, h: 2, rise: 'flat' }]), { at: [x, 0, .1] }));
      for (const q of o) { P.window.push(pane(q.w, q.h, x, q.y, -.1)); P.plain.push(box(q.w + .8, .22, .5, S1, x, q.y - .1, .6), box(q.w + 1.1, .24, .6, S1, x, q.y + q.h + .5, .65)); if (!far) { P.plain.push(...[-1, 1].map(u => box(.34, q.h + .4, .18, S1, x + u * (q.w / 2 + .17), q.y + q.h / 2 + .2, .55)), box(q.w, .4, .18, S1, x, q.y + q.h + .2, .55)); for (const u of [-1 / 6, 1 / 6, -.47, .47]) P.paint.push(box(.09, q.h, .1, BRZ, x + u * q.w, q.y + q.h / 2, -.03)); for (let j = 1; j < 4; j++) P.paint.push(flat(q.w, .06, x, q.y + j / 4 * q.h, 0)); } }
      for (const u of [-1, 1]) P.plain.push(box(1.35, h - 1, .3, S1, x + u * 3.3, y0 + h / 2, .6), box(1.65, .5, .45, S2, x + u * 3.3, y0 + .25, .65), box(1.7, .55, .5, S1, x + u * 3.3, y0 + h - .28, .65)); } }

  for (const s of [-1, 1]) P.stone.push(box(.6, YA, 3.4, S0, s * (HL - .31), YA / 2, -1.4)); P.stone.push(box(LEN - 1.4, 1, 3, S3, 0, Y1 - .1, -1.7), box(LEN - 1.4, YA - YC, 1.6, S3, 0, (YA + YC) / 2, -2.2));
  // ---------- entablature, attic storey, parapet
  { const band = (y, h, z, hex, d = 2) => P.plain.push(box(LEN + z * 1.2, h, z + d, hex, 0, y + h / 2, (z - d) / 2)); band(YC, .55, .85, S0); band(YC + .55, .1, 1, S1); band(YC + .65, .8, .8, 0xc3bdaf); band(YC + 1.45, .3, 1, S2); band(YC + 1.75, .35, 1.75, S1); band(YC + 2.1, .3, 1.95, S2);
    if (!far) for (let i = 0; i < 90; i++) P.plain.push(box(.38, .24, .6, S1, ((i + .5) / 90 - .5) * LEN, YC + 1.6, 1.25));
    const lo = xs.flatMap(x => [-1.35, 0, 1.35].map(d => ({ x: x + d, y: YE + .9, w: .95, h: 2, rise: 'flat' }))); P.stone.push(put(wallWith(LEN - END * 2, YA - YE, .6, S0, far ? [] : lo.map(q => ({ ...q, y: q.y - YE }))), { at: [0, YE, -.35] })); for (const q of [...lo, ...[-1, 1].map(s => ({ x: s * (HL - END / 2), y: YE + .9, w: 2.4, h: 2 }))]) { P.window.push(pane(q.w, q.h, q.x, q.y, far && q.w < 1 ? -.03 : -.45)); if (!far) P.paint.push(flat(.06, q.h, q.x, q.y + 1, -.4), flat(q.w, .06, q.x, q.y + 1.1, -.4)); }
    if (!far) for (let i = 0; i <= 9; i++) P.plain.push(box(1.1, YA - YE, .3, S1, (i - 4.5) * BAY, (YA + YE) / 2, .05)); band(YA, .3, .75, S1); band(YA + .3, .85, .3, S0, .5); band(YP - .2, .22, .5, S1, .8); }

  // ---------- the rest of the building, in map directions
  { const EAST = [[-47.2, 11.6], [-48.2, 3.6], [-41, 2.7], [-43.9, -21.5], [4.9, -27.4], [3.8, -36.1], [14.5, -37.34], [22.6, 29.96], [-17, 34.7], [-16.9, 36.3], [-45.5, 39.8], [-45.7, 38]];
    const MID = [[-202.2, 25], [-195.2, 24.1], [-193.9, 20.7], [-191.2, 19.7], [-189.5, 20.1], [-187.8, 21.4], [-186.6, 22.9], [-112.8, 14], [-111.9, 11], [-110.5, 10.1], [-108.9, 9.9], [-107.4, 10.5], [-105.2, 12.9], [-104.8, 16], [-91.9, 14.5], [-91.6, 17], [-47.2, 11.6], [-45.7, 38], [-81.4, 42.3], [-81.8, 38.8], [-102.5, 41.3], [-102.1, 44], [-103.5, 45.2], [-106.7, 45.6], [-109, 45.2], [-108.2, 51], [-113, 51.5], [-113.8, 45.7], [-188.4, 55.2], [-190.2, 54.7], [-191.1, 52.9], [-198.4, 53.9]], WEST = [[-265.4, 18.1], [-204.1, 10.1], [-198.2, 55.3], [-224.9, 58.7], [-225.2, 56.1], [-259.9, 60.6]];
    const lift = (R, f) => { const n = R.length, cx = R.reduce((a, p) => a + p[0], 0) / n, cz = R.reduce((a, p) => a + p[1], 0) / n; return R.map(([x, z]) => [cx + (x - cx) * f, cz + (z - cz) * f]); };
    W.stone.push(prism(EAST, 0, YA, 0xb3ada0)); W.plain.push(prism(lift(EAST, 1.003), YA, YP - .3, S2)); W.roof.push(prism(lift(EAST, .97), YP - .3, YP - .2, 0x767c80)); W.stone.push(prism(MID, 0, 17.5, 0xa9a294)); W.plain.push(prism(lift(MID, 1.002), 17.5, 18.4, S3)); W.curtain.push(prism(WEST, 0, 25, 0x2f5f8c)); W.plain.push(prism(lift(WEST, 1.01), 25, 25.8, 0x8e9599), prism(lift(WEST, 1.004), 0, 1.2, 0x85888a));
    for (const [x, z, w, d] of [[-10, 0, 46, 14], [-72, 27, 40, 12], [-150, 33, 62, 14]]) W.roof.push(put(k.roof(w, d, 3.4, 0x656d73, 'hip'), { at: [x, x > -40 ? YP - .2 : 18.3, z], rot: [0, .12, 0] }));
    // plain windows down both sides of the east block and along the lane behind
    const side = (p, q, n, floors, H) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), rot = [0, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), 0], g = [], w = [], b = []; for (let i = 0; i < n; i++) for (let f = 0; f < floors; f++) { const x = ((i + .5) / n - .5) * L, y = 1.6 + f * (H - 1.5) / floors; w.push(pane(2.3, 3, x, y, .04)); if (!far) b.push(flat(.09, 3, x, y + 1.5, .07), flat(2.3, .09, x, y + 2, .07)); if (!far) g.push(box(2.8, .18, .35, S1, x, y - .1, .12), box(2.8, .3, .2, S1, x, y + 3.15, .08)); } for (const [a, h, d] of [[0, 1, .16], [Y1 - .2, .4, .25], [H - 1.4, .5, .35]]) g.push(box(L, h, d, S2, 0, a + h / 2, d / 2)); const t = { at: [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], rot }; W.window.push(...put(w, t)); W.plain.push(...put(g, t)); if (b.length) W.paint.push(...put(b, t)); };
    side([-17, 34.7], [22.6, 29.96], 7, 4, YA); side([14.5, -37.34], [3.8, -36.1], 2, 4, YA); side([4.9, -27.4], [-43.9, -21.5], 9, 4, YA); side([-81.4, 42.3], [-45.7, 38], 6, 3, 17.5); side([-188.4, 55.2], [-113.8, 45.7], 12, 3, 17.5); side([-112.8, 14], [-186.6, 22.9], 12, 3, 17.5); }

  // ---------- turn onto the map, with soft lights washing the front at night
  const T = { at: [OX, 0, OZ], rot: [0, A, 0] }, parts = {}, dirt = g => { const N = g.attributes.normal; let i = 0; return shade(g, (x, y, z, c) => { const n = N.getY(i++); c.multiplyScalar((n < -.5 ? .72 : 1) * (y < 1 ? .84 + y * .16 : 1)); }); };
  for (const s of new Set([...Object.keys(P), ...Object.keys(W)])) { const a = [...put((P[s] ?? []).flat(3), T), ...(W[s] ?? []).flat(3)]; if (a.length) { const g = merge(a); parts[s] = s === 'stone' || s === 'plain' ? dirt(g) : g; } }
  const name = k.decal(put(card(9.6, .5, 0, 5.3, 1.66), T), 1536, 80, (c, w, h) => { c.fillStyle = '#c9c4b6'; c.fillRect(0, 0, w, h); c.fillStyle = '#4b473e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${h * .82}px ${k.FONT}`; if ('letterSpacing' in c) c.letterSpacing = '26px'; c.fillText('SCIENCE MUSEUM', w / 2, h * .54); }, { key: 'scm-name', rough: .85 });
  const L = k.materials(), glsl = `vec2 q = kP.xz - vec2(${OX.toFixed(3)}, ${OZ.toFixed(3)}); float zf = q.x * ${SA.toFixed(5)} + q.y * ${CA.toFixed(5)}, face = kN.x * ${SA.toFixed(5)} + kN.z * ${CA.toFixed(5)}, y = kP.y; f = smoothstep(-2., -.6, zf) * (.35 + .65 * max(face, 0.)) * (.05 + .3 * smoothstep(6.4, 8., y) * exp(-max(y - 8., 0.) * .11) + .14 * exp(-abs(y - 3.) * .6)) * (1. - smoothstep(.5, 1., kN.y) * .7);`;
  const lit = ['stone', 'plain'].map(s => { const geo = parts[s]; delete parts[s]; return { geo, mat: flood(L[s], 'scm-' + s, glsl) }; });
  return { parts, extra: [...lit, ...(far ? [] : [name])] };
}
