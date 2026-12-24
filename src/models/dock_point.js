// One hire-bike docking point: a steel wedge the front wheel slides into, with a triangular lock, lights and code buttons.
// Bikes come in from +z heading -z; docked front axle is near z .26, y .33.
export const meta = {
  id: 'dock_point', name: 'Cycle hire docking point',
  about: 'Push the bike in hard and wait for the green light: only then does the hire end and the clock stop.',
  kind: 'street',
  demo: { light: 3 },
};
const STEEL = 0xa9aeb0, DARK = 0x23272b, BLUE = 0x1d3f86, RUB = 0x17191a;
const LIGHTS = [['red', -.056, 0xff0c02, 0x4a1512], ['amber', 0, 0xff6a00, 0x4d3510], ['green', .056, 0x00c81e, 0x12401f]];
// the sloping top panel runs from its front edge P0 to its back edge P1 (z, y)
const P0 = [.024, .696], P1 = [-.15, .755], TILT = Math.atan2(P1[1] - P0[1], P0[0] - P1[0]), LEN = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]);
const on = (x, v, up = 0) => ({ at: [x, P0[1] + (P1[1] - P0[1]) * v + Math.cos(TILT) * up, P0[0] + (P1[0] - P0[0]) * v + Math.sin(TILT) * up], rot: [TILT, 0, 0] }); // v 0 front .. 1 back
const round = (pts, n) => pts.flatMap((p, i) => { // rounds the corners given as [z, y, radius, steps]
  const r = p[2]; if (!r) return [[p[0], p[1]]]; const A = pts[(i + pts.length - 1) % pts.length], B = pts[(i + 1) % pts.length], u = q => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) / l * r, p[1] + (q[1] - p[1]) / l * r]; }, a = u(A), b = u(B);
  const m1 = Math.min(n, p[3] ?? n); return Array.from({ length: m1 + 1 }, (_, j) => { const t = j / m1, s = 1 - t; return [0, 1].map(m => s * s * a[m] + 2 * s * t * p[m] + t * t * b[m]); });
});

function art(c) { // 512 x 768: top panel, three buttons, cycle sign, side notice
  c.fillStyle = '#1d2125'; c.fillRect(0, 0, 512, 768); c.textAlign = 'center'; c.textBaseline = 'middle'; const F = "Cabin, 'Gill Sans', 'Gill Sans MT', sans-serif";
  // panel, 512 x 416, back edge at the top
  c.strokeStyle = '#59626a'; c.lineWidth = 4; c.beginPath(); c.roundRect(14, 14, 484, 388, 26); c.stroke();
  c.fillStyle = '#0d0f11'; c.beginPath(); c.roundRect(44, 40, 424, 120, 60); c.fill();
  c.fillStyle = '#eef1f2'; c.font = `600 33px ${F}`; c.fillText('WAIT FOR GREEN LIGHT', 256, 196);
  c.font = `500 25px ${F}`; c.fillStyle = '#c3cace'; c.fillText('CODE', 158, 372); c.fillText('KEY', 418, 372);
  // buttons
  for (let i = 0; i < 3; i++) { c.fillStyle = '#d5d9da'; c.fillRect(i * 96, 416, 96, 96); c.fillStyle = '#15181a'; c.font = `700 72px ${F}`; c.fillText(String(i + 1), i * 96 + 48, 468); }
  // cycle sign
  c.fillStyle = '#eef1f2'; c.fillRect(0, 512, 256, 256); c.fillStyle = '#17357a'; c.beginPath(); c.roundRect(13, 525, 230, 230, 16); c.fill(); c.save(); c.translate(24, 536); c.scale(.81, .81); c.strokeStyle = c.fillStyle = '#f4f6f7'; c.lineWidth = 11; c.lineCap = c.lineJoin = 'round';
  for (const x of [66, 190]) { c.beginPath(); c.arc(x, 160, 45, 0, 7); c.stroke(); } const L = (...p) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); };
  L([66, 160], [98, 92], [168, 92], [122, 160], [66, 160]); L([122, 160], [90, 72]); L([72, 70], [108, 70]); L([190, 160], [160, 64], [184, 58]); c.restore();
  // side notice: three steps
  c.fillStyle = '#e9ecec'; c.fillRect(256, 512, 256, 256); c.fillStyle = '#1d3f86'; c.fillRect(256, 512, 256, 62); c.fillStyle = '#fff'; c.font = `700 34px ${F}`; c.fillText('TO RETURN', 384, 545);
  c.textAlign = 'left'; [['1', 'Push in firmly'], ['2', 'Wait for the'], ['', 'green light']].forEach(([n, t], i) => { const y = 612 + i * 50; if (n) { c.fillStyle = '#1d3f86'; c.beginPath(); c.arc(284, y, 18, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `700 26px ${F}`; c.fillText(n, 277.5, y + 1); } c.fillStyle = i === 2 ? '#117a35' : '#1b1f22'; c.font = `600 27px ${F}`; c.fillText(t, 312, y); });
}

export function build(k, detail) {
  const { box, cyl, lathe, plate, put, shade, merge, card } = k, far = detail > 0, seg = far ? 1 : 5, side = [0, -Math.PI / 2, 0];
  // plates are flat shaded; blend the normals where the outline bends gently, so that curved edges do not look faceted
  const soft = g => { const p = g.attributes.position, N = g.attributes.normal, S = N.array.slice(), m = new Map(); for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2e4)).join(); m.has(q) ? m.get(q).push(i) : m.set(q, [i]); } for (const l of m.values()) for (const i of l) { const o = [0, 0, 0]; for (const j of l) if (S[i * 3] * S[j * 3] + S[i * 3 + 1] * S[j * 3 + 1] + S[i * 3 + 2] * S[j * 3 + 2] > .8) for (let e = 0; e < 3; e++) o[e] += S[j * 3 + e]; const h = Math.hypot(...o); N.setXYZ(i, ...o.map(v => v / h)); } return g; };
  const slab = (pts, w, hex, x = 0, b = far ? 0 : .005) => put(soft(plate(pts, w, hex, [], b)), { at: [x, 0, 0], rot: side });
  const dirt = g => shade(g, (x, y, z, c) => c.multiplyScalar(.66 + .34 * Math.min(1, y / .3)));
  // the hollow for the wheel, concentric with the docked wheel
  const C = [.26, .33], R = .372, nA = far ? 3 : 7, a0 = 2.29, a1 = 3.92, arc = Array.from({ length: nA + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / nA; return [C[0] + Math.cos(a) * R, C[1] + Math.sin(a) * R]; });
  const cheek = round([[.105, .012], [.02, .33, .16, 5], [.012, .69], [-.15, .74], [-.235, .6, .12, 3], [-.56, .012, .02, 1]], seg);
  const spine = [...round([[.004, .69], [-.15, .735], [-.226, .594, .12, 3], [-.545, .012]], seg), [-.02, .012], ...arc.slice().reverse()];
  const head = round([[.024, .606, .01], [.024, P0[1], .008], [P1[0], P1[1], .016], [-.19, .69, .02], [-.13, .66], [-.07, .612]], far ? 1 : 2);
  const metal = [], matte = [], paint = [], extra = [];
  for (const s of [-1, 1]) metal.push(dirt(slab(cheek, .05, STEEL, s * .073)));
  paint.push(dirt(slab(spine, .098, BLUE, 0, 0)));
  matte.push(slab(head, .222, DARK));
  // smooth dark liner of the wheel hollow, and a service hatch low on each cheek
  matte.push(put(k.skin([[-.02, .012], ...arc.slice().reverse()].map(([z, y]) => [[-.049, y, z + .002], [.049, y, z + .002]]), 0x1b1e21), {}));
  if (!far) for (const s of [-1, 1]) { metal.push(dirt(slab([[-.03, .1], [-.03, .3], [-.285, .3], [-.385, .1]], .004, 0x969c9f, s * .099, 0)), cyl(.009, .009, .005, 0x3a3f43, 6, s * .102, .265, -.055, 0, 0, Math.PI / 2)); }
  // floor plate and the strip the wheel rolls along
  metal.push(far ? box(.4, .012, 1.3, 0x7f8587, 0, .006, 0) : put(plate(round([[-.2, -.65, .03], [.2, -.65, .03], [.2, .65, .03], [-.2, .65, .03]], 1), .012, 0x7f8587, [], .003), { at: [0, .006, 0], rot: [-Math.PI / 2, 0, 0] }));
  matte.push(box(.085, .006, .6, RUB, 0, .014, .33));
  if (!far) {
    for (let i = 0; i < 5; i++) matte.push(box(.085, .005, .02, 0x2f3335, 0, .018, .13 + i * .11));
    for (const s of [-1, 1]) { metal.push(box(.012, .022, .5, 0x969c9e, s * .055, .022, .36, 0, 0, s * -.35)); for (const z of [-.6, .6]) metal.push(cyl(.011, .014, .012, 0x6d7274, 6, s * .165, .017, z)); }
  }
  // triangular lock: a steel mouth on a short nose above the mudguard, tipped up towards the triangle under the bike's basket
  const tri = (w, h, r) => round([[-w / 2, h, r], [0, 0, r], [w / 2, h, r]], far ? 1 : 2);
  const hole = tri(.098, .052, .008).map(([x, y]) => [x, y + .02]);
  const arm = g => put(g, { at: [0, .612, .012], rot: [-.16, 0, 0] });
  metal.push(arm(shade(put(plate(tri(.17, .094, .02), .11, 0xb4babd, [hole.map(([x, y]) => [x, y + .002])], far ? 0 : .003), { at: [0, 0, .055] }), (x, y, z, c) => c.multiplyScalar(.6 + .4 * Math.min(1, z / .08)))));
  matte.push(arm(put(plate(tri(.12, .068, .008), .004, 0x050607), { at: [0, .012, .06] })));
  if (!far) metal.push(arm(cyl(.0065, .0065, .05, 0xd8dcde, 6, 0, .062, .092, 0, 0, Math.PI / 2)));
  // lights: dull lenses always there, bright ones in the joints
  const lens = (r, h, hex) => lathe([[r, 0], [r * .86, h * .6], [0, h]], hex, far ? 5 : 8), joints = {};
  for (const [n, x, lit, off] of LIGHTS) { if (!far) matte.push(put(lens(.018, .012, off), on(x, .76, .001))); joints[n] = { ...on(x, .76, .001), parts: { signal: lens(far ? .026 : .0205, far ? .022 : .017, lit) } }; }
  if (!far) {
    // all the printing shares one picture: u0,v0 .. u1,v1 in pixels of 512 x 768, v down
    const print = (w, h, [a, b, c, d], place) => { const g = card(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (a + (c - a) * u.getX(i)) / 512, 1 - (d + (b - d) * u.getY(i)) / 768); return put(g, place); };
    const flat = (x, v, up) => { const o = on(x, v, up); return { at: o.at, rot: [TILT - Math.PI / 2, 0, 0] }; }, P = [print(.198, LEN * .86, [3, 3, 509, 411], flat(0, .53, .0012))];
    for (let i = 0; i < 3; i++) { const x = -.066 + i * .029; metal.push(put(box(.023, .008, .023, 0xc9cdcf), on(x, .34, .004))); P.push(print(.019, .019, [i * 96 + 6, 422, i * 96 + 90, 506], flat(x, .34, .0085))); }
    metal.push(put(box(.034, .006, .036, 0xb9bec0), on(.064, .34, .003))); matte.push(put(box(.005, .002, .026, 0x050607), on(.064, .34, .0068)));
    const back = Math.atan2(.594 - .012, .545 - .226); 
    { const m = print(.084, .084, [3, 515, 253, 765], {}); put(m, { rot: [-(Math.PI / 2 - back), 0, 0] }); put(m, { rot: [0, Math.PI, 0] }); const y = .42, z = -.226 - (.594 - y) / Math.tan(back); put(m, { at: [0, y + .002, z - .002] }); P.push(m); }
    for (const s of [-1, 1]) P.push(print(.105, .105, [258, 514, 510, 766], { at: [s * .0987, .47, -.155], rot: [0, s * Math.PI / 2, 0] }));
    extra.push(k.decal(merge(P), 512, 768, art, { key: 'dock-point', rough: .45 }));
  }
  return { parts: { metal, matte, paint }, extra, joints, animate(J, t, s) { const l = s.light | 0; LIGHTS.forEach(([n], i) => J[n].scale.setScalar(l === i + 1 ? 1 : .001)); } };
}
