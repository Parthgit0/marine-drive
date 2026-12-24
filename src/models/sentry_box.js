export const meta = {
  id: 'sentry_box', name: 'Sentry box',
  about: "The King's Guard may shelter in here when it rains; in fair weather the sentry stands outside in front of it.",
  kind: 'street',
};
// Built facing +z, then turned round at the end so that the open front looks to -z.
export function build(k, detail) {
  const { box, rbox, cyl, ball, rod, plate, put, shade, hash, clamp, lerp } = k, far = detail > 0;
  const W = 1.12, D = 1.0, EAVE = 2.0, APEX = 2.53, FL = .09, R = .36, TOP = 2.14, zF = D / 2, sl = Math.atan2(APEX - EAVE, W / 2), n = far ? 6 : 16;
  const INK = [0x141b29, 0x121825, 0x161e2d, 0x131a27], TRIM = 0x182133, ROOF = [0x1f242c, 0x252a33, 0x1b1f27];
  const ink = (i, j = 0) => INK[Math.floor(hash(i, j) * 4)];
  const paint = [], matte = [], gold = [], clear = [], glow = [], extra = [], lining = [];
  // chamfered board: an extrusion with a single bevel step, about half the triangles of plate()
  const board = (pts, d, c, b = .004) => { const g = new k.THREE.ExtrudeGeometry(new k.THREE.Shape(pts.map(p => new k.THREE.Vector2(...p))), { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1 }); g.translate(0, 0, b - d / 2); return k.paint(g, c); };
  const plank = (w, h, d, c, b = .004) => far ? box(w, h, d, c) : board([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, c, b);
  // the n-shaped outline of an arched opening of half-width r, from the floor up; one walk from left foot to right foot
  const arch = (r, top, y0 = FL) => [[-r, y0], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * r, top - r + Math.sin(a) * r]; }), [r, y0]];

  // ---- foot: two bearers, a chamfered plinth and a scrubbed board floor
  for (const s of [-1, 1]) matte.push(box(.1, .05, D + .06, 0x1c1b1a, s * .4, .025));
  const pl = .1;
  paint.push(put(plank(W + .07, pl, .05, TRIM, .008), { at: [0, .045 + pl / 2, -zF] }));
  for (const s of [-1, 1]) paint.push(put(plank(D + .07, pl, .05, TRIM, .008), { at: [s * W / 2, .045 + pl / 2, 0], rot: [0, s * Math.PI / 2, 0] }));
  for (const s of [-1, 1]) paint.push(put(plank((W + .07) / 2 - R, pl, .05, TRIM, .008), { at: [s * ((W + .07) / 2 + R) / 2, .045 + pl / 2, zF], }));
  const nf = far ? 1 : 7; for (let i = 0; i < nf; i++) { const w = (W - .06) / nf; matte.push(put(plank(w - (far ? 0 : .006), .04, D + .04, [0x6d6152, 0x776a58, 0x655a4d][i % 3]), { at: [(i - (nf - 1) / 2) * w, FL - .02, .01] })); }
  if (!far) matte.push(box(W - .06, .008, D, 0x1c1916, 0, .046, 0));
  if (!far) gold.push(box(R * 2, .008, .035, 0xa88a4e, 0, FL + .004, zF + .008)); // brass nosing on the threshold

  // ---- front: one house-shaped board with the arch cut through it
  const wall = plate([[-W / 2, .05], ...arch(R, TOP, .05), [W / 2, .05], [W / 2, EAVE], [0, APEX], [-W / 2, EAVE]], .04, INK[0]);
  paint.push(put(wall, { at: [0, 0, zF - .02] }));
  const ring = (a, b, d, z, c, bev, y0) => { const q = [...arch(b, TOP + b - R, y0), ...arch(a, TOP + a - R, y0).reverse()]; paint.push(put(far ? plate(q, d, c) : board(q, d, c, bev), { at: [0, 0, z] })); };
  ring(R, R + .05, .03, zF + .012, TRIM, .008, .14);
  if (!far) ring(R + .036, R + .058, .044, zF + .014, 0x1b2537, .008, .14);
  // plinth blocks and capitals at the springing
  if (!far) for (const s of [-1, 1]) { paint.push(rbox ? put(plank(.075, .16, .056, TRIM, .008), { at: [s * (R + .028), .2, zF + .02] }) : null); paint.push(put(plank(.08, .035, .062, 0x1b2537, .008), { at: [s * (R + .028), TOP - R, zF + .022] })); }
  // corner posts
  for (const s of [-1, 1]) for (const z of [-1, 1]) paint.push(put(plank(.08, EAVE - .12, .08, TRIM, .01), { at: [s * (W / 2 - .03), (EAVE + .14) / 2, z * (zF - .03)] }));

  // ---- sides: tongue-and-groove boards in a frame, with a little lookout window each
  const wy0 = 1.42, wy1 = 1.8, ww = .22, nb = far ? 1 : 8, bw = (D - .1) / nb;
  const sideWall = s => {
    const g = [], add = (u, y0, y1, w, d, z, c, b) => g.push(put(plank(w, y1 - y0, d, c, b), { at: [u, (y0 + y1) / 2, z] }));
    for (let i = 0; i < nb; i++) {
      const u = (i - (nb - 1) / 2) * bw, l = u - bw / 2, r = u + bw / 2, hit = l < ww / 2 - .01 && r > -ww / 2 + .01, c = ink(i, s + 5), w = bw;
      if (!hit || far) add(u, .1, EAVE, w, .026, 0, c); else { add(u, .1, wy0, w, .026, 0, c); add(u, wy1, EAVE, w, .026, 0, c); }
    }
    add(0, 1.02, 1.1, D - .1, .03, .012, TRIM, .008); add(0, EAVE - .1, EAVE, D - .1, .03, .012, TRIM, .008); add(0, .14, .22, D - .1, .03, .012, TRIM, .008);
    if (far) add(0, wy0, wy1, ww, .01, .014, 0x6b7a86);
    else {
      // painted backing inside, so that no daylight shows between the boards
      for (const [u, a, b, w] of [...Array.from({ length: 16 }, (_, i) => [((i >> 1) - 3.5) * bw, i % 2 ? wy1 : FL, i % 2 ? EAVE : wy0, bw]), [-(D - .1 + ww) / 4, wy0, wy1, (D - .1 - ww) / 2], [(D - .1 + ww) / 4, wy0, wy1, (D - .1 - ww) / 2]]) lining.push(put(box(w, b - a, .006, [0x262b34, 0x2a303b, 0x21262f][Math.abs(Math.round(u / bw - .5)) % 3], u, (a + b) / 2, -.014), { at: [s * (W / 2 - .02), 0, 0], rot: [0, s * Math.PI / 2, 0] }));
      const o = .035, fr = plate([[-ww / 2 - o, wy0 - o], [ww / 2 + o, wy0 - o], [ww / 2 + o, wy1 + o], [-ww / 2 - o, wy1 + o]], .06, 0x1b2537, [[[-ww / 2, wy0], [ww / 2, wy0], [ww / 2, wy1], [-ww / 2, wy1]]], .008);
      g.push(put(fr, { at: [0, 0, .008] })); add(0, wy0 - .055, wy0 - .03, ww + .12, .06, .03, TRIM, .006); add(0, (wy0 + wy1) / 2 - .008, (wy0 + wy1) / 2 + .008, ww, .02, 0, TRIM, .003);
      clear.push(put(box(ww, wy1 - wy0, .006, 0xc4d4dc, 0, (wy0 + wy1) / 2, 0), { at: [s * (W / 2 - .02), 0, 0], rot: [0, s * Math.PI / 2, 0] }));
      // iron lifting handles, for the men who shift the box
      for (const e of [-1, 1]) g.push(box(.045, .06, .01, 0x0c0e12, e * .09, .8, .02), rod([e * .09, .8, .02], [e * .09, .79, .06], .008, 0x0c0e12));
      g.push(rod([-.09, .79, .06], [.09, .79, .06], .01, 0x0c0e12));
    }
    return put(g, { at: [s * (W / 2 - .02), 0, 0], rot: [0, s * Math.PI / 2, 0] });
  };
  paint.push(sideWall(1), sideWall(-1)); matte.push(lining);

  // ---- back: boards up into the gable
  const nk = far ? 2 : 10, kw = (W - .04) / nk, hAt = x => APEX - Math.abs(x) * (APEX - EAVE) / (W / 2);
  for (let i = 0; i < nk; i++) { const l = -(W - .04) / 2 + i * kw, r = l + kw, q = [[l, .1], [r, .1], [r, hAt(r)], [l, hAt(l)]]; paint.push(put(far ? plate(q, .026, ink(i, 31)) : board(q, .026, ink(i, 31)), { at: [0, 0, -zF + .015], })); }
  for (const y of [.18, 1.06, EAVE - .05]) paint.push(put(plank(W - .1, .08, .03, TRIM, .008), { at: [0, y, -zF - .004] }));

  // ---- roof: lapped boards, a lead ridge, barge boards and a boarded ceiling
  const ov = .085, L = Math.hypot(W / 2, APEX - EAVE) + ov, zr = D + .2, m = far ? 1 : 5;
  for (const s of [-1, 1]) {
    for (let i = 0; i < m; i++) { const w = L / m + (far ? 0 : .025), t = (i + .5) * L / m, off = .022; const b = put(plank(w, zr, .024, ROOF[(i + (s > 0 ? 1 : 0)) % 3], .005), { rot: [-Math.PI / 2, 0, 0] }); if (!far) put(b, { rot: [0, 0, .045] }); put(b, { at: [t, off, 0] }); put(b, { rot: [0, 0, -sl] }); put(b, { at: [0, APEX, 0] }); if (s < 0) put(b, { rot: [0, Math.PI, 0] }); matte.push(b); }
    for (const z of [zF + .075, -zF - .075]) { const e = L - .012, h = .07, c = Math.cos(sl), q = Math.sin(sl); // barge board: plumb-cut at the ridge, a small ogee at the foot
      const P = (t, d) => [s * (t * c - d * q), APEX + .012 - t * q - d * c], pts = [[0, APEX + .012], P(e, 0), P(e, h * .55), P(e - .025, h * .72), P(e - .03, h), P(e - .06, h * .9), P(e - .085, h), [0, APEX + .012 - h / c]];
      paint.push(put(plate(s > 0 ? pts.reverse() : pts, .026, TRIM, [], far ? 0 : .005), { at: [0, 0, z] })); }
    if (!far) paint.push(put(plank(.045, D, .04, TRIM, .008), { rot: [Math.PI / 2, 0, 0], at: [s * (W / 2 + .02), EAVE - .06, 0] }), box(.05, .08, D - .04, TRIM, s * .495, EAVE - .012)); // eaves fillets, outside and in
  }
  paint.push(cyl(.032, .032, zr + .02, 0x2b323b, far ? 6 : 12, 0, APEX + .035, 0, Math.PI / 2));
  if (!far) for (const s of [-1, 1]) paint.push(put(box(.1, .006, zr + .015, 0x272d36, .05, 0, 0), { rot: [0, 0, -sl], at: [0, APEX + .042, 0] })), s < 0 && put(paint.at(-1), { rot: [0, Math.PI, 0] });
  matte.push(box(.64, .02, D - .06, 0x2a3039, 0, 2.17, 0));

  // ---- inside: a lining a shade lighter than the outside, coat pegs, a shelf, bell push and a small lamp
  const iz = -zF + .04; const ni = far ? 1 : 8;
  for (let i = 0; i < ni; i++) { const w = (W - .1) / ni, u = (i - (ni - 1) / 2) * w, top = far ? 1.98 : Math.min(2.17, hAt(Math.abs(u) + w / 2) - .02); matte.push(put(plank(w, top - FL, .014, [0x262b34, 0x292f39, 0x232831][(i * 2) % 3]), { at: [u, (FL + top) / 2, iz] })); }
  if (!far) {
    matte.push(put(plank(W - .1, .075, .022, 0x2e343f, .006), { at: [0, 1.72, iz + .016] }));
    for (const x of [-.22, .22]) { gold.push(rod([x, 1.72, iz + .02], [x, 1.735, iz + .085], .007, 0xb08d4c), put(k.lathe([[0, -.013], [.011, -.007], [.013, 0], [.011, .007], [0, .013]], 0xb08d4c, 8), { at: [x, 1.737, iz + .088] }), cyl(.02, .02, .008, 0xb08d4c, 12, x, 1.72, iz + .03, Math.PI / 2)); }
    matte.push(put(plank(.1, .16, .02, 0x2e343f, .006), { at: [.36, 1.3, iz + .016] })); gold.push(cyl(.03, .034, .01, 0xb08d4c, 16, .36, 1.325, iz + .03, Math.PI / 2)); matte.push(cyl(.013, .013, .012, 0xd8d2c0, 12, .36, 1.325, iz + .038, Math.PI / 2));
  }
  { // bulkhead lamp over the peg rail; its light on the lining is an additive skin that only shows after dark
    glow.push(put(k.lathe([[0, -.05], [.035, -.035], [.05, 0], [.035, .035], [0, .05]], 0xffd9a0, far ? 5 : 12), { scale: [1.25, .8, .6], at: [0, 1.93, iz + .025] })); if (!far) gold.push(k.paint(new k.THREE.TorusGeometry(.055, .008, 5, 20).toNonIndexed(), 0x8c7444)), put(gold.at(-1), { scale: [1.22, .8, 1], at: [0, 1.93, iz + .02] });
    const lamp = new k.THREE.Vector3(0, 1.9, iz + .2), lit = (w, h, nx, ny, o) => { const g = put(k.paint(new k.THREE.PlaneGeometry(w, h, far ? Math.ceil(nx / 3) : nx, far ? Math.ceil(ny / 3) : ny).toNonIndexed(), 0xffffff), o), P = g.attributes.position, N = g.attributes.normal, v = new k.THREE.Vector3(), m = new k.THREE.Vector3(); let i = 0; return shade(g, (x, y, z, c) => { v.set(x, y, z); m.fromBufferAttribute(N, i++); v.subVectors(lamp, v); const d = v.length(); c.setRGB(1, .62, .27).multiplyScalar(Math.max(0, m.dot(v) / d * .75 + .25) / (.35 + d * d * 2.2)); }); };
    extra.push({ geo: k.merge([lit(W - .1, EAVE - FL, 6, 9, { at: [0, (FL + EAVE) / 2, iz + .009] }), lit(.66, .14, 3, 1, { at: [0, EAVE + .07, iz + .009] }), lit(W - .1, D - .1, 5, 5, { rot: [-Math.PI / 2, 0, 0], at: [0, FL + .003, 0] }), ...[-1, 1].flatMap(s => [[0, FL, wy0, D - .1, 6, 7], [0, wy1, EAVE, D - .1, 6, 2], [-(D - .1 + ww) / 4, wy0, wy1, (D - .1 - ww) / 2, 2, 3], [(D - .1 + ww) / 4, wy0, wy1, (D - .1 - ww) / 2, 2, 3]].map(([u, a, b, w, nx, ny]) => lit(w, b - a, nx, ny, { rot: [0, -s * Math.PI / 2, 0], at: [s * (W / 2 - .041), (a + b) / 2, u] })))]), mat: lampLight(k) });
  }

  // ---- royal cypher on an oval plate in the gable
  const cy = 2.34, ew = .118, eh = .142, zc = zF + .1, oval = (a, b, q = far ? 12 : 28) => Array.from({ length: q }, (_, i) => { const t = i / q * Math.PI * 2; return [Math.cos(t) * a, cy + Math.sin(t) * b]; });
  paint.push(put(plate(oval(ew, eh), .1, 0x0b1020), { at: [0, 0, zc - .05] }));
  gold.push(far ? put(plate(oval(ew + .009, eh + .009), .02, 0xc79a45), { at: [0, 0, zc - .016] }) : put(k.paint(new k.THREE.TorusGeometry(1, .07, 5, 26).toNonIndexed(), 0xd2a24a), { scale: [ew, eh, .11], at: [0, cy, zc] }));
  extra.push(k.decal(k.card(.2, .25, 0, cy + .002, zc + .002), 512, 640, cypher, { clear: 1, key: 'sentry-cypher', rough: .35 }));

  // weather: pavement dust climbs the foot, and the sun greys the roof edge
  const flat = a => a.flat(9).filter(Boolean), P = flat(paint), dust = new k.THREE.Color(0x4a4740);
  for (const g of P) shade(g, (x, y, z, c) => { if (y < .5) c.lerp(dust, (1 - y / .5) ** 2 * .3); });
  for (const g of flat(matte)) shade(g, (x, y, z, c) => { if (y < .12 && z < 0) c.multiplyScalar(lerp(1, .45, clamp(-z / .45, 0, 1))); });
  const turn = { rot: [0, Math.PI, 0] };
  for (const l of [P, flat(matte), flat(gold), flat(clear), flat(glow)]) put(l, turn);
  for (const e of extra) put(e.geo, turn);
  return { parts: { matte: flat(matte), gold: flat(gold), clear, glow }, extra: [{ geo: k.merge(P.map(g => g.index ? g.toNonIndexed() : g)), mat: satin(k) }, ...extra] };
}

let coat; // old coach paint, brushed on: the same as 'paint' but satin, so thin edges do not flash white in the sun
function satin(k) { if (!coat) { const b = k.materials().paint; coat = b.clone(); coat.roughness = .56; coat.clearcoat = .16; coat.clearcoatRoughness = .5; coat.name = 'sentry-satin'; coat.onBeforeCompile = b.onBeforeCompile; coat.customProgramCacheKey = b.customProgramCacheKey; } return coat; }

let light; // warm light added to the lining at night
function lampLight(k) {
  if (light) return light; light = new k.THREE.MeshBasicMaterial({ vertexColors: true, blending: k.THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  light.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= uNight * .1;'); };
  light.customProgramCacheKey = () => 'sentry-lamp'; light.userData.noShadow = true; return light;
}

// The King's cypher: C and R interlaced with III between them, under a Tudor crown.
function cypher(c, w, h) {
  const G = c.createLinearGradient(0, 0, 0, h); G.addColorStop(0, '#ffdc82'); G.addColorStop(.5, '#efb745'); G.addColorStop(1, '#d2942c');
  c.fillStyle = c.strokeStyle = G; c.lineJoin = c.lineCap = 'round';
  // crown
  const x = w / 2, dot = (a, b, r) => { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); }, cross = (a, b, s) => { for (let i = 0; i < 4; i++) { c.save(); c.translate(a, b); c.rotate(i * Math.PI / 2); c.beginPath(); c.moveTo(-s * .16, 0); c.lineTo(-s * .5, -s); c.lineTo(s * .5, -s); c.lineTo(s * .16, 0); c.fill(); c.restore(); } };
  c.lineWidth = 17; c.beginPath(); c.moveTo(x - 92, 208); c.quadraticCurveTo(x, 188, x + 92, 208); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(x - 90, 229); c.quadraticCurveTo(x, 209, x + 90, 229); c.stroke();
  c.lineWidth = 12; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 90, 196); c.bezierCurveTo(x + s * 150, 110, x + s * 70, 78, x, 92); c.stroke(); c.beginPath(); c.moveTo(x + s * 38, 190); c.bezierCurveTo(x + s * 62, 130, x + s * 40, 100, x, 92); c.lineWidth = 8; c.stroke(); c.lineWidth = 12; cross(x + s * 84, 172, 15); }
  cross(x, 168, 19); dot(x, 78, 15); cross(x, 46, 17);
  // letters
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = "bold 330px 'Times New Roman', Georgia, serif"; c.lineWidth = 5;
  const T = (s, a, b, sx = 1) => { c.save(); c.translate(a, b); c.scale(sx, 1); c.fillText(s, 0, 0); c.strokeText(s, 0, 0); c.restore(); };
  T('C', x - 62, 500, .98); c.save(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 26; c.translate(x + 78, 500); c.scale(.86, 1); c.strokeText('R', 0, 0); c.restore(); T('R', x + 78, 500, .86);
  c.font = "bold 92px 'Times New Roman', Georgia, serif"; T('III', x, 606, 1.25);
}
