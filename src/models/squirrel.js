export const meta = {
  id: 'squirrel', name: 'Grey squirrel',
  about: 'Grey squirrels are Americans: Victorian landowners began releasing them here in the 1870s, and they never went home.',
  kind: 'animal',
  demo: { alert: 0 },
};

// One shared fur material. The texture is only light and dark; colour comes from the vertices.
// v 0-.5: solid coat, hairs run along u. v .5-1: a fringe of hairs from root to tip, cut out, for the bush of the tail and the fuzz round the body.
let FUR = null;
function fur({ THREE, hash }) {
  if (FUR) return FUR;
  const W = 512, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), Y = v => (1 - v) * H, g = (l, a = 1) => `rgba(${l * 255 | 0},${l * 250 | 0},${l * 243 | 0},${a})`;
  x.fillStyle = g(.8, .05); x.fillRect(0, 0, W, H); x.fillStyle = g(.8); x.fillRect(0, Y(.53), W, H);
  const hair = (u, v, du, dv, w, l0, l1, l2) => { // a tapered stroke, wrapped round the u edge
    for (const o of [-W, 0, W]) { const X = u * W + o, X2 = X + du * W, y = Y(v), y2 = Y(v + dv); if (Math.max(X, X2) < 0 || Math.min(X, X2) > W) continue; const L = Math.hypot(X2 - X, y2 - y), nx = -(y2 - y) / L * w, ny = (X2 - X) / L * w, G = x.createLinearGradient(X, y, X2, y2); G.addColorStop(0, g(l0)); G.addColorStop(.55, g(l1)); G.addColorStop(1, g(l2)); x.fillStyle = G; x.beginPath(); x.moveTo(X - nx, y - ny); x.quadraticCurveTo(X + (X2 - X) * .5 - nx, y + (y2 - y) * .42 - ny, X2, y2); x.quadraticCurveTo(X + (X2 - X) * .5 + nx, y + (y2 - y) * .42 + ny, X + nx, y + ny); x.fill(); }
  };
  x.save(); x.beginPath(); x.rect(0, Y(.52), W, H); x.clip();
  for (let i = 0; i < 4200; i++) { const l = .74 + hash(i, 3) * .3; hair(hash(i, 1), hash(i, 2) * .54 - .01, .07 + hash(i, 4) * .08, (hash(i, 5) - .5) * .026, 1 + hash(i, 6) * .9, l * .8, l * .9, l * 1.05 > 1 ? 1 : l * 1.05); } x.restore();
  for (let i = 0; i < 1500; i++) { const q = hash(i, 11), n = i / 1500, len = .47 - n * .3 + (q - .5) * .06; hair(hash(i, 12), .5 + n * .06, .07 + hash(i, 13) * .1, len, 3.2 - n, .72 + q * .1, n < .6 ? .42 + q * .2 : .6 + q * .3, .97); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  FUR = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .95, alphaTest: .4, side: THREE.DoubleSide }); FUR.name = 'squirrel-fur';
  // fins are single sheets lit by the coat they grow from, so both faces keep the same normal; a sheet seen edge-on melts away instead of drawing a line
  FUR.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')).replace('#include <alphatest_fragment>', 'if (vMapUv.y > .505) { vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); diffuseColor.a *= smoothstep(.05, .32, abs(dot(fn, normalize(vViewPosition)))); }\n#include <alphatest_fragment>'); }; FUR.customProgramCacheKey = () => 'squirrel-fur'; return FUR;
}

// Everything below is laid out in centimetres, then shrunk.
export function build(k, detail) {
  const { THREE, lerp, clamp, paint, shade } = k, far = detail > 0, V = (...p) => new THREE.Vector3(...p), CM = .01, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const col = h => new THREE.Color(h), GREY = col(0xb4b1ac), BACK = col(0xa89d8d), RUST = col(0xb08d6b), WHITE = col(0xfffcf4).multiplyScalar(1.3), DARK = col(0x6c645c), SILVER = col(0xebe7e0), mix = (a, b, t) => a.clone().lerp(b, clamp(t, 0, 1));
  const spline = (P, t) => { const n = P.length - 1, q = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)); };

  // A furry solid: rows [x, y, z, half width, half depth] splined into rings, plus fins of fringe standing out from it.
  // Angle 0 is the side, a quarter turn is the front (or underside), so white bellies line up from part to part.
  const coat = () => { const P = [], N = [], C = [], T = []; const push = (p, n, c, u, v) => { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); C.push(c.r, c.g, c.b); T.push(u, v); };
    return {
      loft(rows, n, seg, color, { fins = 0, h = .8, tip = null, uu = 7, a0 = 0, flow = .35, lean = 0 } = {}) {
        const R = Array.from({ length: n }, (_, i) => spline(rows, i / (n - 1))), at = R.map(r => V(r[0], r[1], r[2])), X = V(1, 0, 0), F = R.map((r, i) => { const t = at[Math.min(n - 1, i + 1)].clone().sub(at[Math.max(0, i - 1)]).normalize(), sx = X.clone().addScaledVector(t, -t.x).normalize(); return { t, sx, sy: t.clone().cross(sx) }; });
        let s = 0; const U = at.map((p, i) => (s += i ? p.distanceTo(at[i - 1]) : 0) / uu), pt = (i, a) => at[i].clone().addScaledVector(F[i].sx, Math.cos(a) * Math.max(.001, R[i][3])).addScaledVector(F[i].sy, Math.sin(a) * Math.max(.001, R[i][4]));
        const nor = (i, a) => { const q = pt(i, a + .05).sub(pt(i, a - .05)), l = pt(Math.min(n - 1, i + 1), a).sub(pt(Math.max(0, i - 1), a)); const m = q.normalize().cross(l.normalize()); if (i === 0) m.addScaledVector(F[0].t, -1.5); if (i === n - 1) m.addScaledVector(F[i].t, 1.5); return m.normalize(); };
        const vert = (i, j) => { const a = j / seg * Math.PI * 2, p = pt(i, a), q = Math.abs(((j / seg * 2 + 1.5) % 2) - 1); return [p, nor(i, a), color(p, a, i / (n - 1)), U[i], .03 + q * .43]; };
        for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = vert(i, j), b = vert(i, j + 1), c = vert(i + 1, j), d = vert(i + 1, j + 1); if (i > 0 || R[0][3] > .1) { push(...a); push(...b); push(...c); } if (i < n - 2 || R[n - 1][3] > .1) { push(...b); push(...d); push(...c); } }
        for (let f = 0; f < fins; f++) { const a = a0 + f / fins * Math.PI * 2; const e = i => { const nn = nor(i, a), p = pt(i, a), c = color(p, a, i / (n - 1)), t = i / (n - 1), hh = typeof h === 'function' ? h(t) : h * Math.min(1, 2.2 * Math.sin(Math.PI * t)), r = p.clone().addScaledVector(nn, -.12), o = p.clone().addScaledVector(nn, hh * (1 - lean * .35 * Math.abs(Math.sin(a)))).addScaledVector(F[i].sx, lean * hh * Math.sin(a) ** 2 * Math.sign(Math.cos(a))).addScaledVector(F[i].t, hh * flow); if (o.y < .12) o.lerp(r, clamp((.12 - o.y) / Math.max(.01, r.y - o.y), 0, 1)); return [[r, nn, c, U[i] + f * .37, .515], [o, nn, tip ? tip(p, a, t, c) : c, U[i] + f * .37, .985]]; };
          for (let i = 0; i < n - 1; i++) { const [a1, b1] = e(i), [a2, b2] = e(i + 1); for (const q of [a1, b1, a2, b1, b2, a2]) push(...q); } }
        return this;
      },
      done(o = [0, 0, 0]) { const g = new THREE.BufferGeometry(); for (const [n, a, z] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', T, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, z)); g.translate(-o[0], -o[1], -o[2]); g.scale(CM, CM, CM); return { geo: g, mat: fur(k) }; },
    }; };
  const small = (g, o = [0, 0, 0]) => { const a = [g].flat(3); for (const q of a) { q.translate(-o[0], -o[1], -o[2]); q.scale(CM, CM, CM); } return a; };
  const ball = (r, hex, a, b, ...p) => paint(new THREE.SphereGeometry(r, a, b), hex, ...p), SIDES = [-1, 1];

  // ---- trunk: pear shaped, hunched. White shirt front, a rusty seam, brown-grey back
  const SH = [0, 12.6, -.6], NK = [0, 16, -2.1], TB = [0, 2.2, 5.2], root = coat();
  const pelt = (p, a) => { const f = Math.sin(a), w = ss(.5, .8, f), r = ss(.1, .5, f) * (1 - w); return mix(mix(mix(GREY, BACK, ss(.1, 1, -f)), RUST, r * .5), WHITE, w).multiplyScalar(.62 + .38 * ss(0, 5, p.y)); };
  root.loft([[0, .3, 2.2, 0, 0], [0, .6, 2.2, 3.9, 4], [0, 3.2, 2.1, 5.4, 5.3], [0, 6.8, 1.6, 5.2, 5.1], [0, 10, .4, 4.4, 4.4], [0, 12.8, -.9, 3.8, 3.7], [0, 15.2, -2, 3.1, 3.1], [0, 17.4, -2.7, 2.4, 2.4], [0, 18.2, -3, 0, 0]], far ? 7 : 11, far ? 8 : 12, pelt, { fins: far ? 0 : 10, h: .9, flow: -.7, a0: Math.PI / 10 });
  // haunches and long hind feet
  for (const s of SIDES) {
    root.loft([[s * 3.2, 3.2, 5.6, 0, 0], [s * 3.7, 3.7, 4.6, 1.9, 2.7], [s * 4.3, 4.5, 1.6, 2.5, 4.2], [s * 4.5, 5.1, -1.6, 2.1, 3.6], [s * 4.2, 5, -3.9, 1.3, 2], [s * 4, 4.8, -4.7, 0, 0]], far ? 5 : 8, far ? 4 : 8, (p, a) => mix(mix(GREY, BACK, .35), RUST, ss(-.4, -3.4, p.z) * .5 + ss(3.4, 1, p.y) * .3), { fins: far ? 0 : 4, h: .6, a0: Math.PI / 4 * .6 });
    root.loft([[s * 3.8, .9, 1.6, 0, 0], [s * 3.9, .9, 1, 1.1, .9], [s * 4, .85, -2, 1.1, .85], [s * 4.2, .68, -4.6, 1.2, .66], [s * 4.3, .5, -5.9, .95, .45], [s * 4.3, .45, -6.3, 0, 0]], far ? 4 : 6, far ? 4 : 8, (p, a) => mix(RUST, GREY, .55));
  }
  const toes = far ? [] : SIDES.flatMap(s => [-1.5, -.5, .5, 1.5].flatMap(i => { const x = s * 4.3 + i * .5, b = [x + i * .2, .4, -7 + Math.abs(i) * .3]; return [k.rod([x, .5, -5.5], b, .32, 0xa08a76, .26, 4), k.rod(b, [b[0] + i * .06, .08, b[2] - .55], .15, 0x2a2320, .03, 4)]; }));

  // ---- arms and the chip, one joint at the shoulders
  const arms = coat(), HAND = s => [s * 1.05, 13.1, -7.1];
  for (const s of SIDES) { const H = HAND(s); arms.loft([[s * 1.6, 14.2, .2, 0, 0], [s * 2.2, 13.4, -.4, 1.7, 1.8], [s * 3.5, 10.9, -1.9, 1.6, 1.6], [s * 3.8, 9.7, -3.5, 1.2, 1.2], [s * 2.6, 11.2, -5.5, .85, .85], [H[0] + s * .3, H[1] - .15, H[2] + .3, .62, .66], [H[0], H[1] + .3, H[2], 0, 0]], far ? 5 : 9, far ? 4 : 8, (p, a) => mix(mix(GREY, RUST, .3), RUST, ss(-3, -6, p.z) * .4), { fins: far ? 0 : 4, h: t => .45 * ss(.2, .4, t) * ss(1, .8, t), a0: Math.PI / 4 }); }
  const chipAt = V(.1, 13.2, -7.55), tilt = -.2, chip = [paint(new THREE.BoxGeometry(1.25, 6.4, 1.2, far ? 1 : 2, far ? 2 : 7, far ? 1 : 2), 0xf6d27c)];
  shade(chip[0], (x, y, z, c) => { const edge = Math.max(Math.abs(x), Math.abs(z)) > .55 && Math.abs(x * z) > .3, t = k.hash(Math.round(x * 7) + 9, Math.round(y * 5 + z * 9) + 40); c.multiplyScalar(.9 + t * .2); if (edge) c.lerp(col(0xc98a35), .15 + t * .5); if (y < -3) c.lerp(col(0xb0702a), .5); if (y > 3) c.set(0xfff0b8); });
  { const q = chip[0].attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), t = k.hash(Math.round(q.getX(i) * 9) + 20, Math.round(y * 6) + 50); q.setX(i, q.getX(i) * (.94 + t * .1) - .035 * (y * y - 4)); if (y > 3) q.setY(i, y - .1 - t * .9); } if (!far) chip[0].computeVertexNormals(); }
  if (!far) chip.push(ball(.42, 0xfff3c4, 6, 4, -.2, 2.75, 0));
  for (const g of chip) { g.rotateZ(tilt); g.translate(chipAt.x, chipAt.y, chipAt.z); }
  const fingers = far ? [] : SIDES.flatMap(s => { const H = HAND(s); return [0, 1, 2, 3].flatMap(i => { const y = H[1] + .75 - i * .5, a = [H[0] + s * .05, y, H[2] - .1], b = [chipAt.x + s * .72, y + .1, chipAt.z - .55], c = [chipAt.x + s * .2, y - .02, chipAt.z - .78]; return [k.rod(a, b, .27, 0xa89080, .23, 4), k.rod(b, c, .23, 0x94796a, .11, 4)]; }); });

  // ---- head, looking down at supper. Short muzzle, full cheeks, eyes high on the sides
  const head = coat(), C = [0, 18.8, -4.1], h = (x, y, z, ...r) => [x + C[0], y + C[1], z + C[2], ...r];
  const face = (p) => { const x = Math.abs(p.x), y = p.y - C[1], z = p.z - C[2], low = ss(-.35, -1.25, y + (z < -2 ? -.1 : 0)); return mix(mix(mix(GREY, BACK, ss(.4, 2, y) * .8), RUST, ss(-1.2, -3.4, z) * .5 + ss(.6, -.7, y) * .3), WHITE, low); };
  head.loft([h(0, .2, 2.9, 0, 0), h(0, .2, 2.5, 1.5, 1.5), h(0, .3, 1.1, 2.65, 2.55), h(0, .2, -.6, 2.9, 2.7), h(0, -.15, -2.1, 2.45, 2.25), h(0, -.65, -3.3, 1.6, 1.55), h(0, -.95, -4.15, 1.05, 1), h(0, -1, -4.65, 0, 0)], far ? 6 : 11, far ? 8 : 16, face, { fins: far ? 0 : 6, h: t => .55 * Math.sin(Math.PI * clamp(1.15 - t, 0, 1)), a0: 0 });
  for (const s of SIDES) {
    if (!far) head.loft([h(s * 1.6, -.9, -.2, 0, 0), h(s * 1.7, -1, -.8, 1.1, 1), h(s * 1.4, -1.2, -2, 1.15, 1), h(s * .8, -1.35, -3.5, .8, .68), h(s * .5, -1.25, -4.35, 0, 0)], 6, 8, p => mix(face(p), WHITE, .35));
    head.loft([h(s * 1.6, 1.7, .5, .9, .7), h(s * 1.9, 2.7, .5, 1.12, .45), h(s * 2.1, 3.6, .55, 1, .32), h(s * 2.25, 4.25, .65, .6, .22), h(s * 2.3, 4.5, .7, 0, 0)], far ? 3 : 7, far ? 4 : 8, (p, a) => mix(mix(GREY, RUST, .4), DARK, Math.sin(a) > .8 && p.y - C[1] > 2 && p.y - C[1] < 4 ? .7 : 0), { fins: far ? 0 : 2, h: t => .35 * Math.sin(Math.PI * Math.min(1, t * 1.15)), flow: .2 });
  }
  const eyes = SIDES.map(s => ball(.84, 0x080504, far ? 6 : 10, far ? 4 : 7, C[0] + s * 2, C[1] + .55, C[2] - 1.8)), bits = [];
  if (!far) {
    for (const s of SIDES) { const d = V(s * .9, .18, -.42).normalize(), r = paint(new THREE.TorusGeometry(.75, .12, 4, 12), 0xb8aa92); r.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d)); r.translate(s * 2 + d.x * .42, C[1] + .55 + d.y * .42, C[2] - 1.8 + d.z * .42); bits.push(r); bits.push(ball(.14, 0xffffff, 5, 4, s * 2.5, C[1] + .95, C[2] - 2.35));
      for (let i = 0; i < 4; i++) bits.push(k.rod([s * .75, C[1] - 1 - i * .12, C[2] - 3.9], [s * (3.2 + i * .25), C[1] - .3 - i * .55, C[2] - 3.5 - (i % 2) * .7], .035, 0x1d1815, .012, 3)); }
    const n = ball(.48, 0x4a3531, 8, 6); n.scale(1.1, .8, .8); n.translate(0, C[1] - .68, C[2] - 4.6); bits.push(n, k.rod([0, C[1] - .9, C[2] - 4.72], [0, C[1] - 1.55, C[2] - 4.6], .07, 0x3a2824, .07, 4));
  }

  // ---- tail: an S up the back and a curl over at the top, in two joints. Brown core, dark band, silver fringe
  const S = [[0, 1.9, 4.2, 1, 1], [0, 2.1, 7, 1.5, 1.4], [0, 4.6, 9.4, 1.75, 1.6], [0, 8.4, 9.8, 1.9, 1.7], [0, 12.4, 8.9, 1.95, 1.75], [0, 16.4, 8.5, 1.9, 1.7], [0, 19.6, 9.6, 1.8, 1.6], [0, 21.4, 12, 1.55, 1.35], [0, 21.1, 14.7, 1.1, .95], [0, 19.4, 16.2, 0, 0]], cut = .56, TT = spline(S, cut).slice(0, 3);
  const part = (a, b, n) => Array.from({ length: n }, (_, i) => spline(S, lerp(a, b, i / (n - 1)))), tc = (p, a) => mix(mix(BACK, GREY, .35), DARK, .4), bush = t => 1.1 + 2 * Math.sin(Math.PI * Math.pow(clamp(t * .86 + .08, 0, 1), .8));
  const plump = R => R.map(q => [q[0], q[1], q[2], q[3] * 1.4, q[4] * 1.25]), tail = coat().loft(plump(part(0, cut + .12, 9).map((q, i) => i > 6 ? [q[0], q[1], q[2], i > 7 ? 0 : q[3] * .75, i > 7 ? 0 : q[4] * .75] : q)), far ? 5 : 9, far ? 4 : 8, tc, { fins: far ? 4 : 10, h: t => bush(t * (cut + .12)) * ss(1, .72, t) * ss(-.15, .3, t), tip: () => SILVER, uu: 10, flow: .55, lean: .9 });
  const tip = coat().loft(plump(part(cut - .12, 1, 9)).map((q, i) => i > 1 ? q : [q[0], q[1], q[2], i ? q[3] * .85 : 0, i ? q[4] * .85 : 0]), far ? 5 : 10, far ? 4 : 8, tc, { fins: far ? 4 : 10, h: t => bush(lerp(cut - .12, 1, t)) * ss(0, .2, t), tip: () => SILVER, uu: 10, flow: .55, lean: .9 });

  const m = p => p.map(v => v * CM), sub = (a, b) => a.map((v, i) => (v - b[i]) * CM), P = (t, c, w) => { const x = ((t % c) + c) % c; return x < w ? x / w : 0; };
  return {
    parts: { matte: small(toes) }, extra: [root.done()],
    joints: {
      arms: { at: m(SH), parts: { matte: [...small(chip, SH), ...small(fingers, SH)] }, extra: [arms.done(SH)] },
      head: { at: m(NK), parts: { paint: small(eyes, NK), matte: small(bits, NK) }, extra: [head.done(NK)] },
      tail: { at: m(TB), extra: [tail.done(TB)] },
      tip: { at: sub(TT, TB), parent: 'tail', extra: [tip.done(TT)] },
    },
    // nibble, nibble, stop, stare. s.alert 1 = frozen and watching the bike
    animate(J, t, s) {
      const c = ((t % 7.4) + 7.4) % 7.4, up = Math.max(ss(4.4, 4.6, c) * (1 - ss(6.7, 7, c)), clamp(s.alert ?? 0, 0, 1)), eat = 1 - up, n = Math.sin(t * 52) * eat, look = ss(4.75, 4.87, c) * (1 - ss(5.6, 5.72, c)) - ss(5.6, 5.72, c) * (1 - ss(6.5, 6.7, c)) * .7;
      J.head.rotation.set(-.05 * eat + n * .022 + up * .1, look * .5, look * .08); J.arms.rotation.set(n * -.012 - up * .13, 0, 0);
      const f = P(t, 3.7, .75), g = P(t + 1.2, 3.7, .5), k1 = f ? Math.sin(f * Math.PI * 6) * (1 - f) : 0, k2 = g ? Math.sin(g * Math.PI * 4) * (1 - g) : 0;
      J.tail.rotation.set(k1 * .07 + Math.sin(t * 1.3) * .015, 0, Math.sin(t * .9) * .04 + k2 * .07); J.tip.rotation.set(-k1 * .22 + Math.sin(t * 1.3 - .8) * .05, 0, Math.sin(t * .9 - .7) * .08 + k2 * .22);
    },
  };
}
