// The small British car of the sixties, from a CC BY 4.0 model by Daniel Zhabotinsky. The mesh is sorted into the game's
// own paints; lamps, number plates, bonnet stripes, trim and the driver are made here. No maker's badge.
export const meta = {
  id: 'mini', name: 'Classic Mini', kind: 'vehicle',
  about: 'Launched in 1959 at just over three metres long: turning the engine sideways left most of the car for people and luggage.',
  demo: { speed: 5, brake: 0 },
};
const CREAM = 0xe9e5d8, CHROME = 0xc6cbcf, ALLOY = 0xb4b8bc, RUBBER = 0x17181a, HIDE = 0x7d4a2c, BODY = 0xffffff;
const AXLE = [-1.0325, 1.0325], HUB = .2495;

export async function build(k, detail) {
  const { THREE } = k, far = !!detail, src = await k.scan(far ? 'mini_far' : 'mini');
  // loose triangles of one material, kept where keep(x, y, z of the middle, normal) says so, in one colour
  const pick = (tag, hex, keep = () => true, shift = 0) => {
    const p = src.find(q => q.tag.endsWith(tag)); if (!p) return null; const P = p.geo.attributes.position, N = p.geo.attributes.normal, I = p.geo.index.array, o = [], n = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), e = new THREE.Vector3();
    for (let i = 0; i < I.length; i += 3) { a.fromBufferAttribute(P, I[i]); b.fromBufferAttribute(P, I[i + 1]); c.fromBufferAttribute(P, I[i + 2]); e.fromBufferAttribute(N, I[i]); if (!keep((a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3, (a.z + b.z + c.z) / 3, e)) continue; for (let j = 0; j < 3; j++) { a.fromBufferAttribute(P, I[i + j]); e.fromBufferAttribute(N, I[i + j]).normalize(); o.push(a.x + e.x * shift, a.y + e.y * shift, a.z + e.z * shift); n.push(e.x, e.y, e.z); } }
    if (!o.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(o.length / 3 * 2), 2)); return k.paint(g, hex);
  };
  // cut a soup of triangles down to the side of each plane [nx, ny, nz, d] where n.p > d
  const cut = (g, planes, hex) => {
    const P = g.attributes.position.array, N = g.attributes.normal.array, o = [], n = [];
    for (let i = 0; i < P.length; i += 9) {
      let L = [0, 3, 6].map(j => [P[i + j], P[i + j + 1], P[i + j + 2], N[i + j], N[i + j + 1], N[i + j + 2]]);
      for (const [a, b, c, d] of planes) { const r = [], f = v => v[0] * a + v[1] * b + v[2] * c - d; L.forEach((u, m) => { const v = L[(m + 1) % L.length], p = f(u), q = f(v); if (p >= 0) r.push(u); if ((p >= 0) !== (q >= 0)) { const t = p / (p - q); r.push(u.map((e, j) => e + (v[j] - e) * t)); } }); L = r; if (L.length < 3) break; }
      for (let j = 1; j < L.length - 1; j++) for (const v of [L[0], L[j], L[j + 1]]) { o.push(v[0], v[1], v[2]); n.push(v[3], v[4], v[5]); }
    }
    if (!o.length) return null; const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); r.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(o.length / 3 * 2), 2)); return k.paint(r, hex);
  };
  // a line drawn over the bodywork, w wide: from p to q in the plane of two axes (0 = x, 1 = y, 2 = z)
  const seam = (skin, A, B, p, q, w, hex) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l], v = [-u[1], u[0]], pl = (a, b, d) => { const r = [0, 0, 0, d]; r[A] = a; r[B] = b; return r; }, c = v[0] * p[0] + v[1] * p[1], e = u[0] * p[0] + u[1] * p[1]; return cut(skin, [pl(v[0], v[1], c - w / 2), pl(-v[0], -v[1], -c - w / 2), pl(u[0], u[1], e - w / 2), pl(-u[0], -u[1], -e - l - w / 2)], hex); };
  const outline = (skin, A, B, pts, w, hex, closed) => pts.slice(closed ? 0 : 1).map((p, i) => seam(skin, A, B, closed ? p : pts[i], closed ? pts[(i + 1) % pts.length] : p, w, hex));
  const grime = (g, lo = .55) => k.shade(g, (x, y, z, c) => { const d = k.clamp((y - .19) / .22, 0, 1); c.multiplyScalar(lo + (1 - lo) * d); }); // road dirt along the sills

  const orb = (R, hex, at, scale = 1, rot = [0, 0, 0]) => k.put(k.paint(new THREE.SphereGeometry(R, 10, 7), hex), { at, scale, rot });
  // `gold` is the shared slot for polished metal; with neutral colours it is chrome
  const tint = [grime(pick('_BODY', BODY))], paint = [pick('ROOFCOLOUR', CREAM)], matte = [], chrome = [], glow = [], clear = [], extra = [], glass = [];
  const bonnet = pick('_BODY', CREAM, (x, y, z, n) => z < -.6 && y > .58 && n.y > .3 && Math.abs(x) < .5, .003); // Cooper stripes
  for (const s of [-1, 1]) paint.push(cut(bonnet, [[1, 0, 0, s * .25 - .05], [-1, 0, 0, -s * .25 - .05], [0, 0, -1, .805]], CREAM));
  if (!far) { // shut lines: doors, bonnet, boot lid, and the welded wing seams
    const GAP = 0x0d0d0e, W = .007;
    for (const s of [-1, 1]) {
      const side = pick('_BODY', GAP, (x, y, z, n) => x * s > .5 && n.x * s > .4 && y < .95, .0016);
      matte.push(outline(side, 2, 1, [[-.565, .845], [-.55, .6], [-.52, .36], [-.49, .315], [.24, .315], [.283, .36], [.288, .6], [.283, .845]], W, GAP));
    }
    matte.push(outline(pick('_BODY', GAP, (x, y, z, n) => z < -.6 && y > .55 && n.y > .2, .0034), 0, 2, [[-.352, -1.43], [-.372, -1.2], [-.43, -.86], [-.41, -.815], [.41, -.815], [.43, -.86], [.372, -1.2], [.352, -1.43]], W, GAP));
    matte.push(outline(pick('_BODY', GAP, (x, y, z, n) => z > 1.2 && n.z > .3 && y < .9, .0016), 0, 1, [[-.36, .45], [-.38, .52], [-.35, .80], [-.31, .835], [.31, .835], [.35, .80], [.38, .52], [.36, .45]], W, GAP, true));
  }

  // number plates: black with silver letters, as cars wore until 1973
  const face = (w, h, u0, v0, u1, v1) => { const g = k.card(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u0 + u.getX(i) * (u1 - u0), v0 + u.getY(i) * (v1 - v0)); return g; };
  const plates = [k.put(face(.31, .165, 0, .25, 1, 1), { at: [0, .2235, -1.531], rot: [0, Math.PI, 0] }), k.put(face(.31, .165, 0, .25, 1, 1), { at: [0, .507, 1.523], rot: [-.2, 0, 0] })];
  // two stickers that follow the surface: a GB oval on the boot, a tax disc in the windscreen
  const sticker = (skin, x, y, rx, ry, u, v, ru, rv, flip = 1) => { const g = skin && cut(skin, Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, c = Math.cos(a) / rx, s = Math.sin(a) / ry; return [-c, -s, 0, -(1 + c * x + s * y)]; }), 0xffffff); if (!g) return; const p = g.attributes.position, t = g.attributes.uv; for (let i = 0; i < p.count; i++) t.setXY(i, u + (p.getX(i) - x) / rx * ru * flip, v + (p.getY(i) - y) / ry * rv); plates.push(g); };
  if (!far) { sticker(pick('_BODY', 0, (x, y, z, n) => z > 1.2 && n.z > .3, .003), .235, .735, .062, .042, .18, .115, .17, .11); sticker(pick('_GLASS', 0, (x, y, z, n) => z < -.4 && z > -.8 && n.z < 0, .002), -.42, .945, .034, .034, .65, .125, .08, .11, -1); }
  extra.push(k.decal(k.merge(plates), 256, 192, (c, w) => {
    c.fillStyle = '#0c0d0e'; c.fillRect(0, 0, w, 192); c.strokeStyle = '#b9bdbf'; c.lineWidth = 3; c.strokeRect(6, 6, w - 12, 132); c.fillStyle = '#d5d8d9'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 68px ${k.FONT}`; c.fillText('BYK', w / 2, 43); c.fillText('166 D', w / 2, 105);
    c.fillStyle = '#f1f0ea'; c.fillRect(0, 144, 128, 48); c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.ellipse(46, 170, 40, 19, 0, 0, 7); c.stroke(); c.fillStyle = '#111'; c.font = `700 32px ${k.FONT}`; c.fillText('GB', 46, 172);
    c.fillStyle = '#1d1d1d'; c.fillRect(128, 144, 128, 48); c.fillStyle = '#e9d9a8'; c.beginPath(); c.arc(166, 168, 19, 0, 7); c.fill(); c.fillStyle = '#9b2f3a'; c.fillRect(150, 162, 32, 11); c.fillStyle = '#444'; c.fillRect(154, 155, 24, 2); c.fillRect(154, 178, 24, 2);
  }, { key: 'mini-plates', rough: .35 }));

  const parts = { tint, paint, matte, gold: chrome, glow, clear, glass }, joints = {};
  if (far) {
    chrome.push(pick('CHROME', CHROME)); matte.push(pick('VOID', 0x0b0b0c), k.put(k.spire(.5, 0, .37, 0x1c1b19, 4, .37), { at: [0, .845, .29], scale: [1.04, 1, 1.42] })); glass.push(pick('GLASS', 0x38413e));
    for (const s of [-1, 1]) { glow.push(k.cyl(.084, .084, .03, 0xc4c1b2, 10, s * .493, .624, -1.468, Math.PI / 2), k.box(.055, .09, .03, 0xa80d0d, s * .545, .49, 1.47)); paint.push(k.box(.055, .06, .03, 0xd9730f, s * .545, .565, 1.462)); chrome.push(k.cyl(.108, .112, .07, CHROME, 10, s * .493, .624, -1.44, Math.PI / 2)); for (const z of AXLE) { matte.push(k.cyl(.25, .25, .16, RUBBER, 12, s * .62, HUB, z, 0, 0, Math.PI / 2)); chrome.push(k.cyl(.16, .16, .165, 0x8b8f93, 10, s * .621, HUB, z, 0, 0, Math.PI / 2)); } }
    return { parts, extra };
  }

  const wheel = (x, y, z) => Math.abs(x) > .53 && AXLE.some(a => Math.hypot(z - a, y - HUB) < .19);
  chrome.push(pick('CHROME', CHROME, (x, y, z) => !(Math.abs(x) < .06 && y > .7 && Math.abs(z) > 1.2) && !(wheel(x, y, z) && y < .29 && Math.abs(x) > .63)));
  // cabin: lining, hide seats, black wheel and floor
  const cabin = pick('VOID', 0x1a1816, (x, y, z) => y > .7); matte.push(cabin, pick('VOID', 0x0b0b0c, (x, y, z) => y <= .7 && !(Math.abs(x) < .53 && y < .4 && AXLE.some(a => Math.abs(z - a) < .065))));
  k.shade(cabin, (x, y, z, c) => { if ((y < .97 && z > .02 && z < .15 && Math.abs(x) > .1 && Math.abs(x) < .42) || (z > .86 && z < .98 && Math.abs(x) < .48)) c.set(HIDE); else if (y > 1.2) c.set(0x9d9684); });
  clear.push(pick('_GLASS', 0x1a2b1a, (x, y, z) => z > -1.4), pick('_GLASS', 0xe8eeee, (x, y, z) => z < -1.4));
  matte.push(pick('PLASTIC', 0x0c0d0e));

  // lamps
  for (const s of [-1, 1]) {
    const bowl = k.lathe([[.0001, -.03], [.03, -.027], [.06, -.014], [.09, .008]].reverse(), 0xffffff, 18); // silvered bowl and bulb behind the scan's own lens
    k.shade(bowl, (x, y, z, c) => { const r = Math.hypot(x, z); c.set(r < .01 ? 0xfff0cf : r < .04 ? 0xa3a29a : r < .07 ? 0x6f7372 : 0xc9cac4); });
    glow.push(k.put(bowl, { at: [s * .493, .624, -1.462], rot: [-Math.PI / 2, 0, 0] }), orb(.022, 0xfff3d8, [s * .493, .624, -1.448]));
    paint.push(k.cyl(.026, .028, .02, 0xe07a10, 12, s * .498, .4115, -1.455, Math.PI / 2));
  }
  glow.push(pick('ucb', 0xa80d0d, (x, y, z) => z > 1 && y < .54)); paint.push(pick('ucb', 0xd9730f, (x, y, z) => z > 1 && y >= .54));

  // wheels turn; both ends share one shape
  AXLE.forEach((a, i) => {
    const on = (x, y, z) => wheel(x, y, z) && Math.sign(z) === Math.sign(a), tyre = pick('tier_1t', RUBBER, (x, y, z) => Math.sign(z) === Math.sign(a));
    const g = { gold: [pick('RIMCOLOUR', ALLOY, (x, y, z, n) => on(x, y, z) && n.x * Math.sign(x) > -.55), pick('CHROME', CHROME, (x, y, z) => on(x, y, z) && Math.hypot(y - HUB, z - a) < .033 && Math.abs(x) > .63)], matte: [tyre] };
    for (const l of Object.values(g)) for (const q of l) q?.translate(0, -HUB, -a);
    joints[i ? 'back' : 'front'] = { at: [0, HUB, a], parts: g };
  });
  joints.brake = { at: [0, .5, 1.2], parts: { signal: [-1, 1].map(s => k.cyl(.02, .024, .014, 0xff1a10, 10, s * .545, -.012, .286, Math.PI / 2)) } };

  // the driver: flat cap, tweed jacket, both hands on the wheel
  { const him = k.crew(k, { head: [.262, 1.045, -.04], low: .7, wheel: [.262, .872, -.36, .115], coat: 0x4d4a3a, skin: 0xc08c6c, hair: 0x8f8a80, hat: 'flat', hatHex: 0x6b6250, wide: .165 }); for (const n in him) (parts[n] ||= []).push(...him[n]); }

  // small fittings: wipers, mirror, boot handle and lamp, exhaust, fog lamps
  for (const x of [-.1, .36]) { matte.push(k.rod([x, .885, -.735], [x - .3, .955, -.688], .005, 0x101112, .004, 6)); chrome.push(k.cyl(.012, .014, .02, CHROME, 8, x, .882, -.735)); }
  matte.push(k.box(.12, .032, .012, 0x111213, -.03, 1.183, -.462));
  chrome.push(k.box(.12, .022, .03, CHROME, 0, .625, 1.512), k.box(.09, .016, .022, CHROME, 0, .775, 1.452), k.cyl(.022, .022, .12, 0x8d8f90, 12, .3, .2, 1.47, Math.PI / 2)); matte.push(k.cyl(.017, .017, .124, 0x050505, 10, .3, .2, 1.47, Math.PI / 2));
  return { parts, extra, joints, animate(J, t, s) { const r = -(s.roll !== undefined ? s.roll * 1.28 : t * (s.speed || 0) / .25); J.front.rotation.x = r; J.back.rotation.x = r; J.brake.scale.setScalar((s.brake || 0) > .4 ? 1 : .01); } };
}
