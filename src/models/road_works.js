// London road works: Chapter 8 barriers round a saw-cut hole, cones, signs, flashing lamps, sand, a shovel and a robin. 5 x 2.6 m, signs face -z.
export const meta = {
  id: 'road_works', name: 'Road works',
  about: "Britain's road works sign is meant to show a man digging. Everyone else sees a man fighting an umbrella.",
  kind: 'street', demo: { on: 1 },
};
const RED = 0xc3201b, WHITE = 0xe8e6de, BODY = 0xe4531a, ORANGE = 0xe84a17, RUBBER = 0x1d1e20, YELLOW = 0xf0b90f, STEEL = 0x7d8387, WOOD = 0xb98d56;
const HOLE = { x: .34, z: .02, a: .8, b: .52, d: .95, y: .022 };    // centre, half sizes, depth, height of the see-through lid

/** Leaves out triangles nobody can see: hide(normal, centre) -> true. */
const trim = (list, hide) => [list].flat(9).filter(Boolean).map(g0 => { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position.array, keep = []; for (let t = 0; t < p.length; t += 9) { const u = [p[t + 3] - p[t], p[t + 4] - p[t + 1], p[t + 5] - p[t + 2]], v = [p[t + 6] - p[t], p[t + 7] - p[t + 1], p[t + 8] - p[t + 2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); if (l > 1e-10 && !hide(n.map(q => q / l), [0, 1, 2].map(i => (p[t + i] + p[t + 3 + i] + p[t + 6 + i]) / 3))) keep.push(t / 9); } if (!keep.length) return null; const o = g.clone(); for (const [k, a] of Object.entries(g.attributes)) { const w = a.itemSize * 3, A = new a.array.constructor(keep.length * w); keep.forEach((t, i) => A.set(a.array.subarray(t * w, t * w + w), i * w)); const b = a.clone(); b.array = A; b.count = keep.length * 3; o.setAttribute(k, b); } return o; }).filter(Boolean);

// The road cannot be cut, so the hole is a flat lid whose shader looks down into a pit: each pixel follows the eye's ray to walls, floor and pipes.
let pitMat;
function pit(k) {
  const T = k.THREE, { a, b, d, x, y, z } = HOLE, g = new T.PlaneGeometry(a * 2, b * 2); g.rotateX(-Math.PI / 2); g.translate(x, y, z);
  if (!pitMat) {
    pitMat = new T.MeshStandardMaterial({ roughness: 1 }); pitMat.userData.noShadow = true;
    pitMat.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 qP, qC;').replace('#include <begin_vertex>', `#include <begin_vertex>
        mat4 qM = modelMatrix;
        #ifdef USE_INSTANCING
        qM = modelMatrix * instanceMatrix;
        #endif
        vec3 qo = vec3(${x.toFixed(3)}, ${y.toFixed(3)}, ${z.toFixed(3)}); qP = position - qo; qC = (inverse(qM) * vec4(cameraPosition, 1.)).xyz - qo;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 qP, qC; const vec3 PB = vec3(${a.toFixed(3)}, ${d.toFixed(3)}, ${b.toFixed(3)});
        float ph(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
        float pn(vec3 x) { x = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6) * x + 40.; vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(ph(i), ph(i + vec3(1,0,0)), f.x), mix(ph(i + vec3(0,1,0)), ph(i + vec3(1,1,0)), f.x), f.y), mix(mix(ph(i + vec3(0,0,1)), ph(i + vec3(1,0,1)), f.x), mix(ph(i + vec3(0,1,1)), ph(i + vec3(1,1,1)), f.x), f.y), f.z); }
        // endless pipe through c along unit axis u; distance along the ray or 1e3
        float pipe(vec3 o, vec3 d, vec3 c, vec3 u, float r) { vec3 q = o - c, e = d - u * dot(d, u), f = q - u * dot(q, u); float A = dot(e, e), B = dot(e, f), C = dot(f, f) - r * r, h = B * B - A * C; if (h < 0.) return 1e3; float t = (-B - sqrt(h)) / A; return t > .001 ? t : 1e3; }
        const vec3 U1 = vec3(.997, 0., .077), C1 = vec3(0., -.56, .17), U2 = vec3(.24, .03, .97), C2 = vec3(-.3, -.33, 0.), U3 = vec3(.995, .02, -.1), C3 = vec3(0., -.42, -.27), U4 = vec3(-.16, 0., .987), C4 = vec3(.42, -.7, 0.);
        float pipes(vec3 o, vec3 d) { return min(min(pipe(o, d, C1, U1, .105), pipe(o, d, C2, U2, .05)), min(pipe(o, d, C3, U3, .034), pipe(o, d, C4, U4, .08))); }
        vec3 pitLook(vec3 o, vec3 d) {
          vec3 e = (sign(d) * vec3(PB.x, PB.y, PB.z) - o) / d; float t = min(min(e.x, e.y), e.z); vec3 n = t == e.y ? vec3(0., 1., 0.) : t == e.x ? vec3(-sign(d.x), 0., 0.) : vec3(0., 0., -sign(d.z)), h = o + d * t, c; float wet = 0.;
          float n1 = pn(h * 9.), n2 = pn(h * 34.), n3 = pn(h * 90.);
          if (n.y > .5) { c = mix(vec3(.19, .125, .07), vec3(.36, .25, .14), n1 * .6 + n2 * .4) * (.75 + n3 * .5); wet = smoothstep(.5, .62, pn(vec3(h.xz * 2.6, 4.)) + .12 * n1); c = mix(c, vec3(.1, .085, .07), wet); }
          else { float y = -h.y + (n1 - .5) * .05; vec3 clay = mix(vec3(.40, .26, .13), vec3(.27, .18, .10), n1) * (.7 + n2 * .6), hog = mix(vec3(.46, .42, .35), vec3(.30, .27, .22), n2) * (.6 + n3 * .8), conc = vec3(.36, .35, .33) * (.82 + n2 * .22 + n3 * .12), tar = vec3(.075) + .1 * step(.66, n3) * n2;
            c = y < .1 ? tar : y < .22 ? conc : y < .42 ? hog : clay; c *= 1. - .5 * smoothstep(.02, 0., min(abs(y - .1), min(abs(y - .22), abs(y - .42)))); n = normalize(n + (vec3(n1, n2, pn(h * 21. + 7.)) - .5) * .7); }
          float p; vec3 q;
          p = pipe(o, d, C1, U1, .105); if (p < t) { t = p; h = o + d * t; q = h - C1; float s = dot(q, U1); n = normalize(q - U1 * s); c = mix(vec3(.16, .12, .10), vec3(.27, .15, .085), smoothstep(.3, .8, pn(h * 13.) * .6 + pn(h * 47.) * .4)); }
          for (int i = 0; i < 2; i++) { float s0 = i == 0 ? .22 : .31; p = pipe(o, d, C1, U1, .14); if (p < t) { vec3 hh = o + d * p; float s = dot(hh - C1, U1); if (abs(s - s0) < .028) { t = p; h = hh; n = normalize(h - C1 - U1 * s); c = vec3(.20, .13, .10) * (.8 + .5 * pn(h * 30.)); } } }
          p = pipe(o, d, C4, U4, .08); if (p < t) { t = p; h = o + d * t; q = h - C4; n = normalize(q - U4 * dot(q, U4)); c = vec3(.62, .25, .12) * (.8 + .35 * pn(h * 14.)); }
          p = pipe(o, d, C2, U2, .05); if (p < t) { t = p; h = o + d * t; q = h - C2; n = normalize(q - U2 * dot(q, U2)); c = vec3(.86, .60, .04); }
          p = pipe(o, d, C3, U3, .034); if (p < t) { t = p; h = o + d * t; q = h - C3; n = normalize(q - U3 * dot(q, U3)); c = vec3(.03, .24, .62); }
          p = pipe(o, d, C3, U3, .05); if (p < t) { vec3 hh = o + d * p; float s = dot(hh - C3, U3); if (abs(s - .1) < .06) { t = p; h = hh; n = normalize(h - C3 - U3 * s); c = vec3(.05, .055, .06); } }
          c = pow(c, vec3(1.45)) * (.85 + .3 * n1); vec3 L = normalize(vec3(.32, .86, -.3)); float df = max(dot(n, L), 0.), up = -h.y / L.y; vec2 x = abs(h.xz + L.xz * up); float sh = smoothstep(.05, -.03, max(x.x - PB.x, x.y - PB.z)); if (pipes(h + n * .004, L) < up) sh *= .12;
          float sky = (.55 + .45 * n.y) * mix(1., .34, clamp(-h.y / PB.y, 0., 1.)); c *= sky * .62 + df * sh * 1.05;
          if (wet > 0. && h.y < -PB.y + .01) c += vec3(.20, .24, .28) * wet * (.25 + .75 * pow(1. - abs(d.y), 2.));
          return c; }`).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = pitLook(qP, normalize(qP - qC)) * 1.25;');
    };
    pitMat.customProgramCacheKey = () => 'road-works-pit';
  }
  return { geo: g, mat: pitMat };
}

// soft dust, spilt sand and drips on the road round it all
function dirt(k) {
  const W = 5.1, D = 2.9, g = k.card(W, D); k.put(g, { rot: [-Math.PI / 2, 0, 0], at: [0, .008, 0] });
  const d = k.decal(g, 768, 440, (c, w, h) => { const u = w / W, X = x => (x + W / 2) * u, Z = z => (z + D / 2) * u, blob = (x, z, r, col, a) => { const q = c.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), r * u); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(.55, `rgba(${col},${a * .6})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(0, 0, w, h); }, H = k.hash;
    for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283, q = .1 + H(i, 51) * .2, x = HOLE.x + Math.cos(a) * (HOLE.a + q), z = HOLE.z + Math.sin(a) * (HOLE.b + q); blob(x, Math.max(-1.1, Math.min(1.1, z)), .12 + H(i, 52) * .2, i % 3 ? '112,94,68' : '84,74,60', .3); }
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; blob(Math.min(2.25, 1.96 + Math.cos(a) * .52), .1 + Math.sin(a) * .6, .16 + H(i, 53) * .12, '196,160,100', .38); }
    for (let i = 0; i < 700; i++) { const s = i % 2, a = H(i, 54) * 6.283, q = 1 + H(i, 55) ** 2 * .6, x = s ? 1.98 + Math.cos(a) * .5 * q : HOLE.x + Math.cos(a) * 1.05 * q, z = s ? .1 + Math.sin(a) * .58 * q : HOLE.z + Math.sin(a) * .78 * q; c.fillStyle = s ? `rgba(205,170,108,${.35 + H(i, 56) * .5})` : `rgba(${H(i, 57) > .5 ? '58,50,40' : '140,120,90'},${.3 + H(i, 56) * .5})`; const r = 1 + H(i, 58) * 1.6; c.fillRect(X(x), Z(z), r, r); }
  }, { key: 'road-works-dirt', rough: .95 }); d.mat.transparent = true; d.mat.depthWrite = false; return d;
}

// One sheet of lettering for every sign: region = [x, y, w, h] in a 1024 square
const TRI = [0, 0, 640, 556], DIV = [0, 580, 640, 420], INFO = [660, 0, 360, 470];
function sheet(c, w) {
  const S = w / 1024, F = "Cabin, 'Gill Sans', 'Helvetica Neue', Arial, sans-serif"; c.scale(S, S); c.lineCap = c.lineJoin = 'round';
  // men at work
  c.save(); c.beginPath(); c.rect(...TRI); c.clip(); c.fillStyle = '#c4161c'; c.fillRect(...TRI);
  c.fillStyle = '#f1efe8'; c.strokeStyle = '#f1efe8'; c.lineWidth = 26; c.beginPath(); c.moveTo(320, 122); c.lineTo(534, 490); c.lineTo(106, 490); c.closePath(); c.fill(); c.stroke();
  const line = (lw, ...p) => { c.lineWidth = lw; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); };
  c.strokeStyle = c.fillStyle = '#111'; c.beginPath(); c.arc(326, 212, 25, 0, 7); c.fill();
  c.beginPath(); c.moveTo(300, 250); c.lineTo(338, 252); c.lineTo(322, 318); c.lineTo(290, 366); c.lineTo(244, 348); c.lineTo(262, 292); c.closePath(); c.lineWidth = 14; c.fill(); c.stroke();
  line(30, [282, 358], [322, 406], [310, 474]); line(30, [258, 352], [240, 416], [196, 474]); line(16, [310, 480], [332, 480]); line(16, [196, 480], [216, 480]);
  line(20, [322, 262], [372, 306], [350, 350]); line(18, [296, 270], [292, 318], [306, 336]);
  line(11, [276, 306], [420, 420]); c.beginPath(); c.moveTo(404, 398); c.lineTo(452, 424); c.lineTo(446, 452); c.lineTo(408, 432); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(372, 488); c.quadraticCurveTo(404, 452, 432, 436); c.quadraticCurveTo(462, 424, 484, 456); c.lineTo(504, 488); c.closePath(); c.fill(); c.restore();
  // diversion
  const [, dy, dw, dh] = DIV; c.fillStyle = '#f5b800'; c.fillRect(0, dy, dw, dh); c.strokeStyle = '#111'; c.lineWidth = 12; c.beginPath(); c.roundRect(20, dy + 20, dw - 40, dh - 40, 26); c.stroke();
  c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 126px ${F}`; c.fillText('Diversion', 320, dy + 128, 560);
  c.beginPath(); c.moveTo(120, dy + 262); c.lineTo(400, dy + 262); c.lineTo(346, dy + 208); c.lineTo(424, dy + 208); c.lineTo(516, dy + 290); c.lineTo(424, dy + 372); c.lineTo(346, dy + 372); c.lineTo(400, dy + 318); c.lineTo(120, dy + 318); c.closePath(); c.fill();
  // the board of broken promises
  const [ix, iy, iw, ih] = INFO, m = ix + iw / 2; c.fillStyle = '#f0eee6'; c.fillRect(ix, iy, iw, ih); c.fillStyle = '#c4161c'; c.fillRect(ix, iy, iw, 104); c.fillStyle = '#fff'; c.font = `700 62px ${F}`; c.fillText('Road works', m, iy + 55, 320);
  c.fillStyle = '#16181a'; c.font = `600 40px ${F}`; c.fillText('Sorry for any delay', m, iy + 140, 320); c.font = `600 50px ${F}`; c.fillText('Works end', m, iy + 200, 320);
  c.font = `700 56px ${F}`; c.fillText('March', m - 80, iy + 268, 140); c.fillText('June', m + 88, iy + 268, 130); c.strokeStyle = '#1b3f9c'; line(7, [m - 158, iy + 284], [m - 6, iy + 254]); line(7, [m + 24, iy + 256], [m + 156, iy + 282]);
  c.save(); c.translate(m, iy + 380); c.rotate(-.07); c.fillStyle = '#1b3f9c'; c.font = "italic 700 124px 'Marker Felt', 'Bradley Hand', 'Comic Sans MS', cursive"; c.fillText('soon', 0, 0, 320); c.restore();
  // road grime
  for (let i = 0; i < 260; i++) { const h = q => { const v = Math.sin(i * 12.9898 + q * 78.233) * 43758.5453; return v - Math.floor(v); }; c.fillStyle = `rgba(60,50,38,${.03 + h(3) * .09})`; c.beginPath(); c.arc(h(1) * 1024, h(2) * 1024, 1 + h(4) * 5, 0, 7); c.fill(); }
}

export function build(k, detail) {
  const far = !!detail, T = k.THREE, { put, box, cyl, rod, lathe, shade, hash } = k, matte = [], paint = [], plain = [], metal = [], signs = [], lampA = [], lampB = [];
  // box with chamfered edges, 60 triangles
  const rbox = (w, h, d, r, hex, ...p) => { const a = w / 2, b = h / 2, v = Math.min(r * .7, d * .25), S = new T.Shape([[-a + r, -b], [a - r, -b], [a, -b + r], [a, b - r], [a - r, b], [-a + r, b], [-a, b - r], [-a, -b + r]].map(q => new T.Vector2(...q))), g = new T.ExtrudeGeometry(S, { depth: d - v * 2, bevelEnabled: true, bevelThickness: v, bevelSize: v, bevelOffset: -v, bevelSegments: 1 }); g.translate(0, 0, -d / 2 + v); return k.paint(g, hex, ...p); };
  const C = h => new T.Color(h), DIRT = C(0x6d6354), dirty = (g, top = .3, amt = .45) => [g].flat(9).map(q => shade(q, (x, y, z, c) => { const f = Math.max(0, 1 - y / top); if (f > 0) c.lerp(DIRT, f * amt * (.6 + .4 * hash(Math.round(x * 30), Math.round(z * 30)))); }));
  const facing = (g, [rx, ry, rw, rh]) => { const b = k.bounds(g), p = g.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = (rx + (p.getX(i) - b.min.x) / (b.max.x - b.min.x) * rw) / 1024; u[i * 2 + 1] = 1 - (ry + (b.max.y - p.getY(i)) / (b.max.y - b.min.y) * rh) / 1024; } g.setAttribute('uv', new T.BufferAttribute(u, 2)); return g; };
  const flat = pts => k.paint(new T.ShapeGeometry(new T.Shape(pts.map(q => new T.Vector2(...q)))), 0xffffff);

  // ---- barriers, along x, both faces striped
  const barrier = (L, at, ry, seed, ft = .33) => {
    const tone = C(BODY).multiplyScalar(.9 + hash(seed, 1) * .14).getHex(), m = [], p = [], n = 8, w = (L - .1) / n, B = far ? (a, b, c, r, ...q) => box(a, b, c, ...q) : rbox;
    m.push(B(L, .21, .046, .03, tone, 0, .885, 0), B(L - .04, .16, .046, .025, tone, 0, .23, 0));
    for (let i = 0; i < n; i++) p.push(box(w, .15, .054, (i + seed) % 2 ? WHITE : RED, (i - (n - 1) / 2) * w, .885, 0)); 
    if (far) for (const s of [-1, 1]) m.push(box(.05, .6, .04, tone, s * (L / 2 - .035), .5)); else {
      for (const s of [-1, 1]) m.push(rbox(.055, .74, .044, .015, tone, s * (L / 2 - .0285), .52, 0), cyl(.017, .017, .16, tone, 5, s * (L / 2 + .008), .72, 0), cyl(.017, .017, .16, tone, 5, s * (L / 2 + .008), .36, 0));
      m.push(box(L - .08, .035, .032, tone, 0, .55, 0)); const v = 6; for (let i = 0; i < v; i++) m.push(box(.03, .49, .028, tone, (i - (v - 1) / 2) * (L - .1) / (v + 1), .545, 0));
    }
    for (const s of [-1, 1]) m.push(far ? box(.11, .07, .56, RUBBER, s * L * ft, .035) : put(k.plate([[-.29, 0], [.29, 0], [.27, .045], [.1, .075], [.07, .16], [-.07, .16], [-.1, .075], [-.27, .045]], .1, RUBBER), { rot: [0, Math.PI / 2, 0], at: [s * L * ft, 0, 0] }));
    matte.push(...put(dirty(m, .55, .4), { at, rot: [0, ry, 0] })); paint.push(...put(p, { at, rot: [0, ry, 0] }));
  };
  barrier(1.6, [-1.38, 0, -.86], .02, 1, .2);
  barrier(1.72, [-2.2, 0, .06], Math.PI / 2 + .02, 2);
  barrier(1.64, [-1.35, 0, .97], -.015, 3); barrier(1.64, [.34, 0, .96], .02, 4);
  barrier(1.2, [1.36, 0, .3], Math.PI / 2 - .1, 5);

  // ---- cones: 750 mm, black foot, two white sleeves
  const cone = (at, rot = [0, 0, 0], seed = 0) => {
    const s = far ? 7 : 16, r = y => .142 - (y - .05) / .7 * .112, col = C(ORANGE).lerp(C(0xc24a26), hash(seed, 7) * .35).getHex(), m = [], p = [];
    m.push(far ? box(.42, .05, .42, RUBBER, 0, .025) : put(rbox(.43, .43, .045, .05, RUBBER), { rot: [Math.PI / 2, 0, 0], at: [0, .0225, 0] }));
    if (!far) m.push(lathe([[.185, .044], [.168, .062], [.142, .066]], RUBBER, s));
    m.push(lathe([[r(.05), .05], [r(.74), .74], [.02, .75], [.014, .75], [.012, .7]], col, s));
    for (const [a, b] of [[.24, .38], [.5, .6]]) p.push(shade(lathe([[r(a) + .003, a], [r(b) + .003, b]], WHITE, s), (x, y, z, c) => c.multiplyScalar(.86 + .12 * hash(Math.round(x * 40), seed))));
    matte.push(...put(dirty(m, .35, .35), { at, rot })); paint.push(...put(p, { at, rot }));
  };
  const cones = [[-.36, -1.1], [.42, -1.16], [1.2, -1.02]]; cones.forEach(([x, z], i) => cone([x, 0, z], [0, .2 + i * .5, 0], i));
  const tip = .16; { const y = .215 * Math.cos(tip); const n0 = matte.length, p0 = paint.length; cone([0, y, 0], [0, 0, -Math.PI / 2 - tip], 5); for (const g of [...matte.slice(n0), ...paint.slice(p0)]) put(g, { at: [1.72, 0, .98], rot: [0, -.25, 0] }); }

  // ---- red and white tape sagging between the cone tops
  { const a = []; for (let j = 0; j < 2; j++) { const [x0, z0] = cones[j], [x1, z1] = cones[j + 1], n = far ? 4 : 12, P = t => [k.lerp(x0, x1, t), .67 - Math.sin(t * Math.PI) * (.13 + j * .05), k.lerp(z0, z1, t) + Math.sin(t * Math.PI) * .03];
      for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n), tw = t => Math.sin(t * 5 + j) * .012, up = (v, t, h) => [v[0], v[1] + h, v[2] + tw(t)], A = up(p, i / n, .032), B = up(q, (i + 1) / n, .032), g = k.skin([[p, q], [A, B]], i % 2 ? WHITE : RED); a.push(g, put(k.copy(g).index ? g.clone() : g.clone(), { scale: 1 })); const b = a[a.length - 1], pa = b.attributes.position.array; for (let v = 0; v < pa.length; v += 9) for (let c = 0; c < 3; c++) { const s = pa[v + 3 + c]; pa[v + 3 + c] = pa[v + 6 + c]; pa[v + 6 + c] = s; } b.computeVertexNormals(); } }
    paint.push(...a); }

  // ---- flashing lamps
  const lamp = (at, ry, list, base = true) => {
    const s = far ? 6 : 14, b = [], o = { at, rot: [0, ry, 0] };
    b.push(far ? box(.15, .15, .09, YELLOW, 0, .085) : rbox(.155, .15, .095, .02, YELLOW, 0, .085, 0)); b.push(put(cyl(.094, .094, .062, YELLOW, s), { rot: [Math.PI / 2, 0, 0], at: [0, .245, 0] }));
    if (!far) b.push(box(.05, .05, .05, 0x26282a, 0, .0, 0), box(.1, .05, .1, 0x2a2c2e, 0, .085, 0), k.tube([[-.05, .325, 0], [-.045, .362, 0], [0, .372, 0], [.045, .362, 0], [.05, .325, 0]], .009, 0x26282a, 10, 5));
    paint.push(...put(b, o));
    for (const f of [0, Math.PI]) { const dome = (r, d, hex, e) => put(lathe([[r, e], [r * .86, e + d * .6], [r * .5, e + d * .92], [.0005, e + d]], hex, s), { rot: [Math.PI / 2, 0, 0] }); const rings = q => put(put(q, { at: [0, .245, 0], rot: [0, f, 0] }), o);
      paint.push(rings(dome(.08, .026, 0xc96a08, .031))); list.push(rings(shade(dome(.083, .03, 0xff7a08, .031), (x, y, z, c) => { const q = Math.hypot(x, y); c.lerp(C(0xffc050), Math.max(0, 1 - q / .06) * .8); }))); }
  };
  lamp([-2.02, .99, -.85], .1, lampA); lamp([-2.2, .99, .78], .8, lampB); lamp([.98, .99, .95], -.15, lampA); lamp([1.3, .99, -.2], -.7, lampB);

  // ---- the hole: lid, broken tarmac lip, saw cuts, spoil
  const { x: hx, z: hz, a: ha, b: hb } = HOLE, ring = (p, q, j) => { const o = []; const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let s = 0; s < 4; s++) for (let i = 0; i < j; i++) { const [ax, az] = e[s], [bx, bz] = e[(s + 1) % 4], t = i / j, w = j > 1 ? (hash(s * 20 + i, 3) - .5) * .07 : 0; o.push([hx + k.lerp(ax, bx, t) * (ha + p + w), hz + k.lerp(az, bz, t) * (hb + q + w)]); } return o; };
  plain.push(shade(k.prism(ring(.1, .1, far ? 1 : 7).reverse(), 0, .032, 0x4b4a48, [ring(0, 0, 1)]), (x, y, z, c) => c.multiplyScalar(.8 + hash(Math.round(x * 25), Math.round(z * 25)) * .4)));
  if (!far) {
    const rock = (x, z, r, hex, i, y = 0) => { const g = k.paint(new T.IcosahedronGeometry(r, 0), hex), p = g.attributes.position; for (let v = 0; v < p.count; v++) { const q = 1 + (hash(Math.round((p.getX(v) + p.getZ(v) * 3 + p.getY(v) * 7) * 1e3), i) - .5) * .5; p.setXYZ(v, p.getX(v) * q, p.getY(v) * q * .75, p.getZ(v) * q); } g.computeVertexNormals(); return put(g, { at: [x, y + r * .45, z], rot: [0, i, 0] }); };
    for (let i = 0; i < 40; i++) { const s = i % 4, t = hash(i, 21) * 2 - 1, o = .07 + hash(i, 22) * .16, x = s < 2 ? hx + t * (ha + .15) : hx + (s === 2 ? -1 : 1) * (ha + o), z = s < 2 ? hz + (s ? 1 : -1) * (hb + o * .8) : hz + t * (hb + .1), r = .018 + hash(i, 23) ** 3 * .06; plain.push(rock(x, z, r, [0x3c3c3d, 0x6e5a3e, 0x7d7a73, 0x55483a, 0x2f3032][i % 5], i, .015)); }
    // a heap of broken-out tarmac at the back
    for (let i = 0; i < 16; i++) plain.push(rock(-1.05 + (hash(i, 31) - .5) * .7, .42 + (hash(i, 32) - .5) * .42, .07 + hash(i, 33) * .06, i % 3 ? 0x353638 : 0x6f6c66, i + 60, i > 9 ? .08 : 0));
  }
  // spare pipes on two battens
  { const pipe = (y, z, r, hex, x0, x1) => { const m = [put(cyl(r, r, x1 - x0, hex, far ? 7 : 14, 0, 0, 0), { rot: [0, 0, Math.PI / 2], at: [(x0 + x1) / 2, y, z] })]; if (!far) for (const s of [0, 1]) m.push(put(cyl(r * .8, r * .8, .004, 0x111213, 14), { rot: [0, 0, Math.PI / 2], at: [s ? x1 + .0005 : x0 - .0005, y, z] })); matte.push(...m); };
    matte.push(box(.06, .05, .5, WOOD, -1.85, .025, -.2), box(.06, .05, .5, WOOD, -.85, .025, -.22));
    pipe(.105, -.36, .055, 0x1259ad, -2.05, -.62); pipe(.105, -.24, .055, 0x1259ad, -2.0, -.66); pipe(.1, -.115, .05, 0xe2aa12, -2.08, -.6); pipe(.2, -.3, .055, 0x1259ad, -2.04, -.68); }

  // ---- sand, with a shovel stood in it
  const sx = 1.98, sz = .1, R = .56, H = .47;
  { const rings = far ? 4 : 11, m = far ? 9 : 28, h = (r, a) => { const e = 1 - r; return H * (e < .12 ? e : e) * (1 + .1 * Math.sin(a * 3 + 1) * r) * (1 - Math.max(0, r - .85) * 1.5) + (r < .97 && r > .02 ? (hash(Math.round(r * 40), Math.round(a * 9)) - .5) * .022 : 0) - (Math.abs(a - 4.4) < .7 ? .07 * Math.sin(Math.min(1, r * 1.4) * Math.PI) * Math.cos((a - 4.4) / .7 * 1.57) : 0) - .05 * Math.exp(-r * r * 30); }, rows = [];
    for (let i = 0; i <= rings; i++) { const r = 1 - i / rings, row = []; for (let j = 0; j < m; j++) { const a = j / m * Math.PI * 2, w = 1 + (Math.sin(a * 2 + .6) * .07 + (hash(j, 41) - .5) * .06) * r; row.push([sx + Math.cos(a) * r * R * w, i ? Math.max(.004, h(r, a)) : 0, sz + Math.sin(a) * r * R * w * 1.12]); } rows.push(row.reverse()); }
    plain.push(shade(k.skin(rows, 0xd2ac6a, { closeU: true }), (x, y, z, c) => { c.multiplyScalar(.86 + hash(Math.round(x * 60), Math.round(z * 60)) * .16); if (y < .07) c.lerp(C(0x8d7448), .5); })); }
  const top = [1.86, 1.2, .3];
  { const a = [1.98, .24, .06], d = new T.Vector3(...top).sub(new T.Vector3(...a)).normalize(), Q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d), e = new T.Euler().setFromQuaternion(Q), o = { at: a, rot: [e.x, e.y, e.z] }, L = new T.Vector3(...top).distanceTo(new T.Vector3(...a));
    const sh = [cyl(.017, .019, L - .12, WOOD, far ? 5 : 10, 0, (L - .12) / 2 + .03, 0)], bl = [];
    if (!far) { sh.push(rod([0, L - .1, 0], [-.055, L, 0], .012, 0x1a1b1d), rod([0, L - .1, 0], [.055, L, 0], .012, 0x1a1b1d), rod([-.066, L, 0], [.066, L, 0], .016, 0x1a1b1d, .016, 10)); bl.push(cyl(.024, .03, .2, STEEL, 10, 0, .1, 0)); }
    const rows = [], n = far ? 1 : 4, w = far ? 1 : 8; for (let i = 0; i <= n; i++) rows.push(Array.from({ length: w + 1 }, (_, j) => { const u = j / w * 2 - 1, v = i / n; return [u * (.125 - .012 * v), .03 - (1 - v) * .28 - Math.abs(u) ** 3 * .01, Math.abs(u) ** 2.4 * .045 - .012]; }));
    const f = k.skin(rows, 0x90979b), bk = k.skin(rows.map(r => [...r].reverse()), 0x90979b); bl.push(f, bk); matte.push(...put(sh, o)); metal.push(...put(bl, o)); }

  // ---- signs on folding steel stands
  const stand = (pts, d, face, reg, y0, h, half, at, ry) => { const o = { at, rot: [0, Math.PI + ry, 0] }, lean = -.13, up = { at: [0, y0, .06], rot: [lean, 0, 0] }, m = [], pl = [];
    signs.push(put(put(facing(flat(face), reg), { at: [0, 0, d / 2 + .0015] }), up)); pl.push(put(k.plate(pts, d, 0x6d7276, [], 0), up));
    const z = y => .045 + (y - y0) * Math.tan(lean); for (const s of [-1, 1]) { m.push(rod([s * half, 0, z(0)], [s * half * .8, y0 + h * .5, z(y0 + h * .5)], .013, 0x33373a, .013, far ? 4 : 7), rod([s * half * .8, y0 + h * .55, z(y0 + h * .55) - .01], [s * half, .0, -.34], .012, 0x33373a, .012, far ? 4 : 7)); }
    m.push(rod([-half, .1, z(.1)], [half, .1, z(.1)], .011, 0x33373a, .011, 5), rod([-half, .03, -.32], [half, .03, -.32], .011, 0x33373a, .011, 5));
    if (!far) { const bag = [[-.2, .02], [-.17, .05], [-.08, .062], [0, .055], [.09, .064], [.17, .05], [.205, .02]].map(([x, r]) => ({ at: [x, .055 + Math.abs(x) * .04, -.31], r: [r * 1.5, r] })); matte.push(...put([shade(k.body(bag, 0xb7a684, 10), (x, y, z, c) => c.multiplyScalar(.75 + y * 2.2))], o)); }
    signs.slice(-1).forEach(g => put(g, o)); paint.push(...put(pl, o)); metal.push(...put(m, o)); };
  // rounded triangle, 0.8 m sides
  { const s = .8, hh = s * .866, r = .045, P = []; const cs = [[-s / 2 + r * 1.732, r, 210], [s / 2 - r * 1.732, r, 330], [0, hh - 2 * r, 90]], n = far ? 1 : 5; cs.forEach(([x, y, a], q) => { for (let i = 0; i <= n; i++) { const t = (a - 60 + i / n * 120) * Math.PI / 180; P.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); } });
    stand(P, .014, P.map(q => [...q]), TRI, .3, hh, .27, [-2.08, 0, -1.2], .16); }
  { const w = .82, h = .54, r = .04, P = [], n = far ? 1 : 4; [[w / 2 - r, h - r, 0], [-w / 2 + r, h - r, 90], [-w / 2 + r, r, 180], [w / 2 - r, r, 270]].forEach(([x, y, a]) => { for (let i = 0; i <= n; i++) { const t = (a + i / n * 90) * Math.PI / 180; P.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); } });
    stand(P, .014, P, DIV, .34, h, .3, [2.02, 0, -.9], -.14); }
  // notice cable-tied to the front barrier
  { const w = .4, h = .52, o = { at: [-1.02, .42, -.9], rot: [0, Math.PI + .02, .035] }; signs.push(put(put(facing(k.card(w, h), INFO), { at: [0, h / 2, .0065] }), o)); paint.push(put(box(w, h, .01, 0xd8d6cf, 0, h / 2, 0), o)); }

  const extra = [k.decal(k.merge(signs), 1024, 1024, sheet, { key: 'road-works-signs', glow: .3, rough: .42 })]; if (!far) extra.push(pit(k), dirt(k)); else plain.push(box(ha * 2, .004, hb * 2, 0x2a2118, hx, .02, hz));

  if (!far) {
    // hard hat on the middle cone, builder's tea on a stack of bricks
    const [cx, cz] = cones[1], hat = [lathe([[.142, 0], [.136, .012], [.124, .02], [.12, .06], [.1, .108], [.06, .138], [.0005, .15]], 0xf0eee6, 20), lathe([[.118, .02], [.14, -.002], [.142, 0]], 0xcfccc2, 20), put(k.plate([[-.1, -.03], [.1, -.03], [.085, .012], [.045, .036], [-.045, .036], [-.085, .012]], .008, 0xf0eee6), { rot: [-Math.PI / 2 - .2, 0, 0], at: [0, .004, -.128] })];
    for (const s of [-.035, 0, .035]) hat.push(k.tube([[s, .078, -.108], [s, .122, -.066], [s, .143, 0], [s, .122, .066], [s, .078, .108]], .007, 0xf0eee6, 6, 4)); paint.push(...put(hat, { at: [cx, .665, cz], rot: [.1, .5, -.14] }));
    for (let i = 0; i < 6; i++) matte.push(rbox(.215, .065, .1, .006, [0x9a4b36, 0xa85a3e, 0x8b4331][i % 3], (i % 2 - .5) * (i < 4 ? .02 : .01) + 1.5, .035 + (i >> 1) * .068, -.62 + (i % 2 - .5) * .108));
    const mug = [lathe([[.0005, .004], [.034, .004], [.04, .012], [.041, .095], [.037, .095], [.036, .08]], 0xe9e6dc, 16), k.tube([[.04, .075, 0], [.066, .072, 0], [.07, .045, 0], [.04, .025, 0]], .006, 0xe9e6dc, 8, 6), cyl(.0365, .0365, .002, 0x9a5b2c, 16, 0, .08, 0)]; paint.push(...put(mug, { at: [1.5, .205, -.62], rot: [0, 2.6, 0] }));
  }
  const joints = { a: { at: [sx, .1, sz], parts: { signal: put(lampA, { at: [-sx, -.1, -sz] }) } }, b: { at: [sx, .1, sz], parts: { signal: put(lampB, { at: [-sx, -.1, -sz] }) } } };
  if (!far) {
    // robin, facing -z
    const bl = (rx, ry, rz, hex, x, y, z, tilt = 0) => put(k.paint(new T.SphereGeometry(1, 10, 6), hex), { scale: [rx, ry, rz], rot: [tilt, 0, 0], at: [x, y, z] }), q = [];
    q.push(shade(bl(.034, .034, .05, 0x6b5338, 0, .055, .005, .5), (x, y, z, c) => { if (z < -.008 && y > .045) c.set(0xd2541a); else if (y < .045) c.set(0xd9d2c2); }), shade(bl(.025, .025, .026, 0x6b5338, 0, .099, -.022), (x, y, z, c) => { if (z < -.024 && y < .112) c.set(0xd2541a); }));
    q.push(put(k.paint(new T.ConeGeometry(.0055, .018, 6), 0x2a2420), { rot: [-Math.PI / 2, 0, 0], at: [0, .099, -.054] }), put(box(.02, .006, .055, 0x54412c), { rot: [.35, 0, 0], at: [0, .036, .062] })); for (const s of [-1, 1]) q.push(bl(.004, .0045, .004, 0x0b0b0c, s * .0205, .105, -.034), rod([s * .012, .032, 0], [s * .013, 0, -.004], .0022, 0x3a2a1e, .0022, 5), put(bl(.009, .021, .038, 0x584530, 0, 0, 0), { rot: [.45, 0, 0], at: [s * .028, .057, .012] }));
    joints.robin = { at: [top[0], top[1] + .012, top[2]], rot: [0, .5, 0], parts: { matte: q } };
  }
  const under = (n, c) => n[1] < -.95 && c[1] < 1.1, cut = l => far ? trim(l, under) : l; // the far version has no undersides
  return { parts: { matte: cut(matte), paint: cut(paint), plain: cut(plain), metal: cut(metal) }, extra, joints,
    // s.on 0..1 forces every lamp; left out, the two pairs blink out of step. Dark lenses hide inside the sand heap.
    animate(J, t, s) { const f = p => ((t * 1.05 + p) % 1 + 1) % 1 < .45; J.a.scale.setScalar(s.on > .5 || (s.on === undefined && f(0)) ? 1 : .001); J.b.scale.setScalar(s.on > .5 || (s.on === undefined && f(.55)) ? 1 : .001);
      if (J.robin) { const u = t * .7, i = Math.floor(u), v = Math.min(1, (u - i) * 9), h = q => k.hash(q, 5) * 1.8 - .5; J.robin.rotation.y = h(i - 1) + (h(i) - h(i - 1)) * v; J.robin.position.y = top[1] + .012 + (k.hash(i, 6) > .5 ? Math.sin(v * Math.PI) * .03 : 0); } },
  };
}
