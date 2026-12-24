// A Tower raven on a low oak perch. Every wing, tail and throat feather is its own small blade, laid like roof slates.
// state: ground (true = no perch, stands on the floor), caw (true = calling now), speed (> 0 = keeps hopping), hop (false = stays put)
export const meta = {
  id: 'raven', name: 'Tower raven',
  about: 'Legend says that if the ravens ever leave the Tower of London, the kingdom will fall. At least six are always kept, just in case.',
  kind: 'animal',
  demo: {},
};
const PERCH = .135; // height of the perch's flat top
let plume = null;
// left quarter of the picture: one feather, root at the top. The rest: small overlapping body feathers.
function feathers(k) {
  if (plume) return plume;
  const T = k.THREE, c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
  x.fillStyle = '#a4a4a4'; x.fillRect(0, 0, 256, 1024);
  for (let y = -160; y < 1200; y += 5) { const g = 150 + k.hash(y, 3) * 62 | 0; x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = 2.6; x.beginPath(); x.moveTo(0, y + 120); x.quadraticCurveTo(80, y + 60, 128, y); x.quadraticCurveTo(176, y + 60, 256, y + 120); x.stroke(); }
  let g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.1, 'rgba(255,255,255,.12)'); g.addColorStop(.42, 'rgba(0,0,0,.12)'); g.addColorStop(.6, 'rgba(0,0,0,.05)'); g.addColorStop(.88, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); x.fillStyle = g; x.fillRect(0, 0, 256, 1024);
  x.fillStyle = '#3c3c3c'; x.fillRect(122, 0, 12, 1024); x.fillStyle = '#e6e6e6'; x.fillRect(125, 0, 4, 1024);
  x.fillStyle = '#4c4c4c'; x.fillRect(256, 0, 768, 1024); const C = 24, R = 34, w = 768 / C, h = 1024 / R;
  x.save(); x.beginPath(); x.rect(256, 0, 768, 1024); x.clip();
  for (let r = R; r >= -2; r--) for (let i = -1; i <= C; i++) {
    const X = 256 + (i + (r & 1 ? .5 : 0) + .5) * w, Y = r * h, b = 135 + k.hash((i + C) % C, r) * 70 | 0, G = x.createLinearGradient(0, Y, 0, Y + h * 2); G.addColorStop(0, '#444'); G.addColorStop(.55, `rgb(${b * .75 | 0},${b * .75 | 0},${b * .75 | 0})`); G.addColorStop(1, `rgb(${b + 14},${b + 14},${b + 14})`);
    x.fillStyle = G; x.strokeStyle = 'rgba(24,24,24,.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X - w * .55, Y); x.bezierCurveTo(X - w * .66, Y + h * 1.2, X - w * .3, Y + h * 1.7, X, Y + h * 2); x.bezierCurveTo(X + w * .3, Y + h * 1.7, X + w * .66, Y + h * 1.2, X + w * .55, Y); x.closePath(); x.stroke(); x.fill();
    x.strokeStyle = 'rgba(20,20,20,.3)'; x.lineWidth = 1.2; for (let q = -3; q <= 3; q++) { x.beginPath(); x.moveTo(X, Y + h * .7); x.lineTo(X + q * w * .13, Y + h * (1.8 - Math.abs(q) * .13)); x.stroke(); }
  }
  x.restore();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  plume = new T.MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: .8, vertexColors: true, roughness: .5, specularIntensity: .5, specularColor: new T.Color(.72, .82, 1), sheen: .25, sheenRoughness: .4, sheenColor: new T.Color(.12, .16, .42), side: T.DoubleSide }); plume.name = 'plume'; return plume;
}

export function build(k, detail) {
  const { THREE, lerp, hash, rbox, merge } = k, far = detail > 0, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const INK = 0x2a2c32, BLUE = 0x292e3b, PLUM = 0x2f2c38, MOSS = 0x293134, HORN = 0x18191c;
  // indexed grid of points with uv -> geometry; flip decides which way it faces
  const grid = (P, UV, hex, flip, wrap) => {
    const n = P.length, m = P[0].length, ix = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + 1, c = a + m, d = c + 1, tri = (p, q, r) => { const A = P[p / m | 0][p % m], B = P[q / m | 0][q % m], C = P[r / m | 0][r % m]; if (B.clone().sub(A).cross(C.clone().sub(A)).lengthSq() > 1e-16) flip ? ix.push(p, r, q) : ix.push(p, q, r); }; tri(a, b, c); tri(b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat().flatMap(v => v.toArray()), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV.flat(2), 2)); g.setIndex(ix); g.computeVertexNormals();
    if (wrap) { const N = g.attributes.normal; for (let i = 0; i < n; i++) { const a = V(0, 0, 0).fromBufferAttribute(N, i * m), b = V(0, 0, 0).fromBufferAttribute(N, i * m + m - 1); a.add(b).normalize(); N.setXYZ(i * m, a.x, a.y, a.z); N.setXYZ(i * m + m - 1, a.x, a.y, a.z); } }
    return k.paint(g, hex);
  };
  // smooth tube through rings [x, y, z, rx, ry]; seam runs along the belly. uv: [u0, u1, v0, v1] of the picture
  const loft = (L, hex, seg, uv = [.25, 1, 0, 1]) => {
    const c = L.map(q => V(q[0], q[1], q[2])), P = [], W = [], n = L.length;
    L.forEach((q, i) => { const t = c[Math.min(n - 1, i + 1)].clone().sub(c[Math.max(0, i - 1)]).normalize(), up = t.clone().cross(V(1, 0, 0)).normalize(), sd = up.clone().cross(t).normalize(), r = [], w = []; for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2; r.push(c[i].clone().addScaledVector(sd, Math.sin(a) * q[3]).addScaledVector(up, -Math.cos(a) * q[4])); w.push([lerp(uv[0], uv[1], j / seg), 1 - lerp(uv[2], uv[3], i / (n - 1))]); } P.push(r); W.push(w); });
    let vol = 0; for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) vol += P[i][j].clone().sub(c[i]).dot(P[i][j + 1].clone().sub(P[i][j]).cross(P[i + 1][j].clone().sub(P[i][j])));
    return grid(P, W, hex, vol < 0, true);
  };
  // one free feather: root, direction, outward normal, length, half width, curl of the tip along the normal
  const blade = (root, dir, out, len, w, hex, { curl = 0, prof = [[0, .55], [.5, 1], [1, 0]], cup = .25 } = {}) => {
    const r = V(...root), d = V(...dir).normalize(), o = V(...out); o.addScaledVector(d, -o.dot(d)).normalize(); const s = d.clone().cross(o), P = [], W = [];
    for (const [t, q] of prof) { const c = r.clone().addScaledVector(d, t * len).addScaledVector(o, curl * t * t * len); P.push([-1, 0, 1].map(j => c.clone().addScaledVector(s, j * q * w).addScaledVector(o, j ? -cup * w * q : 0))); W.push([-1, 0, 1].map(j => [.125 + j * .115 * Math.max(q, .15), 1 - (.02 + t * .96)])); }
    return grid(P, W, hex, false);
  };
  const seg = far ? 8 : 14, HIP = [0, .17, .01], NECK = [0, .358, -.118], at = (g, p) => { for (const q of [g].flat()) q.translate(-p[0], -p[1], -p[2]); return g; };

  // ---- body and tail
  const spine = [[0, .372, -.128, .038, .040], [0, .345, -.114, .050, .054], [0, .306, -.090, .064, .070], [0, .264, -.056, .071, .083], [0, .226, -.012, .071, .086], [0, .196, .038, .064, .073], [0, .173, .088, .047, .050], [0, .156, .132, .031, .030], [0, .144, .172, .018, .013]];
  const trunk = loft(far ? spine.filter((_, i) => i !== 1 && i !== 3 && i !== 7) : spine, INK, seg), bodyF = [trunk];
  k.shade(trunk, (x, y, z, c) => { const b = Math.max(0, Math.min(1, (y - .1) / .16)); c.multiplyScalar(.62 + b * .45); });
  const nT = far ? 3 : 7; for (let i = 0; i < nT; i++) { const u = (i / (nT - 1) - .5) * 2, au = Math.abs(u), a = u * .2; bodyF.push(blade([u * .012, .157 - au * .006, .135], [Math.sin(a), -.36, Math.cos(a)], [u * .75, 1, .3], .205 - au * au * .05, far ? .026 : .017, i % 2 ? BLUE : INK, { curl: -.06, prof: far ? [[0, .5], [.85, 1], [1, .3]] : [[0, .5], [.6, .95], [.88, 1], [1, .25]], cup: .16 })); }
  for (const s of [-1, 1]) bodyF.push(loft([[s * .034, .178, .006, .030, .040], [s * .038, .145, .010, .027, .033], [s * .040, .112, .013, .018, .021], [s * .041, .084, .014, .009, .010]].slice(far ? 1 : 0), INK, far ? 5 : 8, [.25, .62, 0, .35]));
  // the shaggy throat: rings of pointed hackles hanging down the front of the neck
  const ax = V(0, -.90, .43).normalize(), fr = V(0, -.43, -.90).normalize();
  const hackles = (cy, cz, rx, ry, spread, n, len, w, curl, row) => Array.from({ length: n }, (_, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, a = u * spread + (hash(i, row) - .5) * .1, o = V(Math.sin(a), 0, 0).addScaledVector(fr, Math.cos(a)), r = V(Math.sin(a) * rx, cy, cz).addScaledVector(fr, Math.cos(a) * ry), L = len * (.82 + hash(i, row + 7) * .36) * (1 - Math.abs(u) * .18); return blade(r.toArray(), ax.clone().addScaledVector(o, .10).toArray(), o.toArray(), L, w, (i + row) % 3 ? 0x32353e : 0x383c4a, { curl: curl * (.7 + hash(i, row + 3) * .7), prof: [[0, .7], [.45, 1], [1, 0]], cup: .35 }); });
  if (!far) bodyF.push(...hackles(.337, -.111, .055, .060, 1.75, 11, .068, .0125, .20, 1), ...hackles(.312, -.095, .062, .068, 1.5, 9, .062, .013, .10, 2));

  // ---- head
  const skull = [[0, .325, -.104, .047, .051], [0, .358, -.119, .044, .047], [0, .382, -.138, .0385, .041], [0, .395, -.160, .033, .034], [0, .394, -.181, .0255, .026], [0, .390, -.200, .015, .017]];
  const headF = [loft(skull, INK, far ? 7 : seg, [.25, 1, 0, .5])];
  if (!far) {
    headF.push(...hackles(.379, -.150, .033, .034, 1.25, 7, .052, .0095, .3, 4), ...hackles(.360, -.130, .043, .046, 1.6, 9, .062, .0115, .34, 5));
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) headF.push(blade([s * (.004 + i * .0065), .413 - i * .0075, -.180], [-s * i * .04, -.14 + i * .02, -1], [s * (.3 + i * .55), 1, 0], .040 - i * .004, .0052, INK, { curl: .02 }));
  }
  // bill: [z, top, bottom, half width]; flat where the halves meet
  const bill = (S, down) => { const n = far ? 4 : 6, P = [], W = []; for (const [z, top, bot, w] of S) { const r = []; for (let j = 0; j <= n; j++) { const a = j / n * Math.PI; r.push(V(-Math.cos(a) * w, down ? top + (bot - top) * Math.sin(a) ** .8 : bot + (top - bot) * Math.sin(a) ** .8, z)); } r.push(r[n].clone(), r[0].clone()); P.push(r); W.push(r.map(() => [0, 0])); } const g = grid(P, W, HORN, down); return g; };
  const upper = bill([[-.186, .410, .3855, .0135], [-.208, .410, .3850, .0125], [-.232, .406, .3845, .0105], [-.254, .398, .3825, .0078], [-.270, .3865, .3770, .0045], [-.279, .3745, .3710, .0008]].filter((_, i) => !far || i % 2 < 1 || i === 5));
  const lower = bill([[-.180, .3848, .368, .0125], [-.208, .3846, .3695, .0115], [-.236, .3841, .3725, .0090], [-.258, .3815, .3755, .0060], [-.270, .3795, .3785, .0010]], true);
  const face = [upper]; if (!far) for (const s of [-1, 1]) { const e = (r, hex, x, y, z, a = 8, b = 6) => k.paint(new THREE.SphereGeometry(r, a, b), hex, s * x, y, z); face.push(e(.0074, 0x15161a, .0222, .4035, -.1705, 8, 5), e(.0066, 0x1d0f08, .0238, .4037, -.1709), e(.0009, 0xe4ebf2, .0288, .4064, -.1730, 4, 3)); }

  // ---- folded wing: feathers laid on a curved shell. a runs from the shoulder to the wing tip, b up across it
  const TILT = .44, ct = Math.cos(TILT), st = Math.sin(TILT), SH = [.0, .283, -.076], HA = [[-.035, .040], [0, .064], [.05, .077], [.12, .078], [.2, .064], [.28, .043], [.36, .028], [.44, .017]], TOP = [[-.035, .026], [.02, .056], [.06, .063], [.11, .046], [.18, .026], [.23, .012], [.30, .003], [.44, -.003]], LOW = [[-.035, -.02], [.06, -.062], [.15, -.060], [.25, -.044], [.44, -.026]];
  const along = (T, a) => { if (a <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (a <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (a - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T.at(-1)[1]; }, hi = a => along(TOP, a), lo = a => along(LOW, a);
  const wing = s => {
    const S = (a, b, o) => { const h = along(HA, a), m = lerp(lo(a), hi(a), .4), q = b > m ? (b - m) / (hi(a) + .006 - m) : (m - b) / (m - lo(a)) * .62; return V(s * (h * Math.sqrt(Math.max(.05, 1 - q * q)) + o), -a * st + b * ct, a * ct + b * st); }, out = [];
    const A = far ? [-.03, .05, .14, .26, .42] : [-.032, .01, .06, .12, .19, .27, .35, .41], B = far ? 3 : 4;
    const P = A.map(a => Array.from({ length: B + 1 }, (_, j) => S(a, lerp(lo(a), hi(a), j / B), j === 0 || j === B ? -.010 : 0))); out.push(grid(P, A.map((a, i) => P[0].map((_, j) => [.125 + (j / B - .5) * .22, 1 - i / A.length])), far ? BLUE : 0x1c1f28, s > 0));
    if (far) return out;
    const f = (r, t, w, lay, hex, prof, lift = .004) => { r = [r[0], lerp(lo(r[0]), hi(r[0]), r[1])]; t = [t[0], lerp(lo(t[0]), hi(t[0]), t[1])]; // (along, share of the way up)
      const dx = t[0] - r[0], dy = t[1] - r[1], L = Math.hypot(dx, dy), px = -dy / L, py = dx / L, P = [], W = []; for (const [q, h] of prof) { P.push([-1, 0, 1].map(j => { const a = r[0] + dx * q + px * j * h * w, b = r[1] + dy * q + py * j * h * w; return S(a, b, .001 + lay * .0021 + lift * q + (j ? 0 : .0022) - (j < 0 ? .0008 : 0)); })); W.push([1, 0, -1].map(j => [.125 + j * .115 * Math.max(h, .2), 1 - (.02 + q * .96)])); } out.push(grid(P, W, hex, s > 0)); };
    const LONG = [[0, .7], [.5, 1], [.88, .9], [1, .15]], SMALL = [[0, .6], [.6, 1], [1, .12]];
    for (let i = 0; i < 6; i++) f([.12, .12 + i * .06], [.425 - i * .026, .75 - i * .13], .0125, i * .35, i % 2 ? MOSS : 0x272a30, LONG, .001); // primaries, crossing over the tail
    for (let i = 0; i < 7; i++) f([.075, .10 + i * .135], [.262 + i * .010 - (i > 4 ? (i - 4) * .022 : 0), .06 + i * .145], .0135, 2 + i * .5, i % 2 ? BLUE : PLUM, LONG, .002); // secondaries
    for (let i = 0; i < 8; i++) f([.045, .08 + i * .125], [.142 + Math.sin(i / 7 * 3.1) * .012, .06 + i * .128], .0115, 4.6 + (i % 2) * .5, i % 2 ? PLUM : BLUE, SMALL); // greater coverts
    for (let i = 0; i < 8; i++) f([.015, .06 + i * .125], [.093 + Math.sin(i / 7 * 3.1) * .008, .05 + i * .128], .0112, 6 + (i % 2) * .5, i % 2 ? 0x2c2f39 : BLUE, SMALL);
    for (let i = 0; i < 7; i++) f([-.022, .08 + i * .14], [.052 + Math.sin(i / 6 * 3.1) * .008, .08 + i * .142], .0115, 7 + (i % 2) * .5, i % 2 ? INK : 0x2c2f39, SMALL);
    for (let i = 0; i < 4; i++) f([-.01 + i * .035, .74], [.082 + i * .05, .93], .0125, 7.6 - i * .8, i % 2 ? BLUE : INK, SMALL, .001); // scapulars along the back
    return out;
  };

  // ---- legs, toes, ring
  const legs = [], ring = [], limb = (L, n = 5) => loft(L, 0x1d1e21, n, [.3, .3, .3, .3]);
  for (const s of [-1, 1]) { const x = s * .041, X = s * .045; legs.push(limb([[x, .100, .014, .0062, .0062], [x, .060, .010, .0048, .0052], [X, .018, -.001, .0052, .0056], [X, .004, -.002, .0075, .006]], far ? 4 : 6));
    if (!far) { for (const [a, L] of [[-.42, .046], [.02, .056], [.46, .046], [Math.PI + .06, .040]]) { const dx = Math.sin(a * s) , dz = -Math.cos(a), p = (t, y, r) => [X + dx * L * t, y, -.002 + dz * L * t, r, r]; legs.push(limb([p(.05, .010, .0046), p(.45, .0085, .0042), p(.82, .0058, .0046), p(1.0, .0080, .0026), p(1.26, .0012, .0004)])); }
      ring.push(k.cyl(.0082, .0082, .017, s > 0 ? 0xd21f2a : 0x8d9399, 10, s * .0425, .046, .0065, .24)); if (s > 0) for (const y of [.0385, .0535]) ring.push(k.cyl(.0088, .0088, .0022, 0xf0ece0, 10, s * .0425, y, .0065 + (y - .046) * .24, .24)); }
    else legs.push(k.box(.03, .008, .08, 0x1d1e21, X, .005, -.012)); }

  // ---- perch: an oak limb, adzed flat on top, resting in two notched blocks
  const wood = []; { const n = far ? 6 : 12, H = .19, R = .046, cy = PERCH - .036, ringAt = (x, m, y = 0) => Array.from({ length: n + 1 }, (_, j) => { const a = j / n * Math.PI * 2 + .26, q = R * m * (1 + (hash(j % n, 5) - .5) * .09); return V(x, Math.min(PERCH, cy + y + Math.sin(a) * q), Math.cos(a) * q * 1.12); }), xs = far ? [-H, H] : [-H, -H + .006, -.11, -.02, .08, H - .006, H];
    const rows = xs.map((x, i) => ringAt(x, i === 0 || i === xs.length - 1 ? .95 : 1 + (hash(i, 8) - .5) * .06)), log = grid(rows, rows.map(r => r.map(() => [0, 0])), 0x574c40, true, true); log.computeVertexNormals(); // flat facets, as an axe leaves them
    { const p = log.attributes.position, N = log.attributes.normal, C = log.attributes.color, q = new THREE.Color(); for (let i = 0; i < p.count; i += 3) { const top = N.getY(i) > .97, mx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, f = hash(Math.round(Math.atan2(N.getZ(i), N.getY(i)) * 20), Math.round(mx * 14)); q.set(top ? 0x9a8a72 : 0x54493d).multiplyScalar(top ? .95 + f * .08 : .92 + f * .16); for (let j = 0; j < 3; j++) q.toArray(C.array, (i + j) * 3); } }
    wood.push(log);
    for (const s of [-1, 1]) for (const [m, hex, o] of far ? [[.95, 0xb39a75, 0]] : [[.95, 0x9a8768, 0], [.62, 0x7d6b50, .0008], [.54, 0xa38f70, .0012], [.24, 0x7a684c, .0016], [.17, 0x9d8968, .002]]) { const sh = ringAt(s * (H + o), m), g = grid([sh.map(() => V(s * (H + o), cy, 0)), sh], [sh.map(() => [0, 0]), sh.map(() => [0, 0])], hex, s < 0); wood.push(g); }
    for (const s of [-1, 1]) { const b = k.plate([[-.085, 0], [.085, 0], [.075, .085], [.040, .085], [.028, .066], [-.028, .066], [-.040, .085], [-.075, .085]], .05, s > 0 ? 0x665c4f : 0x6d6254, [], 0); k.put(b, { at: [s * .115, 0, 0], rot: [0, Math.PI / 2, 0] }); k.shade(b, (x, y, z, c) => c.multiplyScalar(.6 + Math.min(1, y / .07) * .45)); wood.push(b); }
    if (!far) for (const [x, z, r] of [[.108, .012, .009], [.122, .021, .005], [-.095, .02, .006]]) wood.push(k.put(k.cyl(r, r * 1.15, .0016, 0xdedbd0, 8), { at: [x, PERCH + .0006, z], scale: [1, 1, 1.5] })); } // birds will be birds

  const m = feathers(k), fl = (g, p) => [{ geo: merge(at(g, p)), mat: m }], rel = (a, b) => a.map((v, i) => v - b[i]);
  const bird = { at: [0, PERCH, 0], parts: { matte: legs, paint: ring } };
  return {
    joints: {
      perch: { at: [0, 0, 0], parts: { matte: wood } },
      bird,
      body: { parent: 'bird', at: HIP, extra: fl(bodyF, HIP) },
      head: { parent: 'body', at: rel(NECK, HIP), extra: fl(headF, NECK), parts: { paint: at(face, NECK) } },
      jaw: { parent: 'head', at: rel([0, .383, -.182], NECK), parts: { paint: at(lower, [0, .383, -.182]) } },
      wingL: { parent: 'body', at: rel(SH, HIP), extra: fl(wing(-1), [0, 0, 0]) },
      wingR: { parent: 'body', at: rel(SH, HIP), extra: fl(wing(1), [0, 0, 0]) },
    },
    animate(J, t, s) {
      const sm = q => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); }, go = (s.speed || 0) > .05, base = s.ground ? 0 : PERCH; t += 40;
      // looking about: a new pose every 1.3 s, reached with a bird's quick snap
      const D = 1.3, i = Math.floor(t / D), u = sm((t / D - i) / .14), look = (n, c, amp) => { const f = q => (hash(q, c) - .5) * 2 * amp; return lerp(f(n - 1), f(n), u); };
      let yaw = look(i, 3, .85), roll = look(i, 5, .5), nod = look(i, 9, .16), bow = Math.sin(t * 2.1) * .008, jaw = 0, flick = 0, up = 0, squat = 0;
      // hops: two quick ones every seven seconds, turning a little each time; without a rest when on the move
      const H = go ? .5 : 7, n = Math.floor(t / H), v = t - n * H, turnOf = q => go ? 0 : (hash(q, 21) - .5) * .9; let turn = turnOf(n - 1);
      if (s.hop !== false) { for (const b of go ? [0] : [0, .55]) { const q = (v - b) / .42; if (q > 0 && q < 1) { const e = (q - .2) / .6; if (e > 0 && e < 1) up = 4 * e * (1 - e) * (go || s.ground ? .085 : .05); squat = q < .2 ? Math.sin(q / .2 * Math.PI) : q > .8 ? Math.sin((q - .8) / .2 * Math.PI) : 0; flick = Math.sin(q * Math.PI); } turn = lerp(turn, turnOf(n), go ? 1 : sm((v - b - .08) / .26) * (b ? 1 : .5)); } } else turn = 0;
      // cronk, cronk, cronk
      const C = 11.3, cv = t % C - 4, call = s.caw ? t % 1.9 : cv; if (call > 0 && call < 1.5) { const q = call / .5 % 1, a = Math.sin(Math.min(1, q * 1.25) * Math.PI) ** .7 || 0, env = sm(call / .15) * sm((1.5 - call) / .2); jaw = a * .42 * env; nod = lerp(nod, .16 - a * .2, env); yaw *= 1 - env * .7; roll *= 1 - env; bow -= .13 * env; flick = Math.max(flick, .25 * a * env); }
      J.perch.scale.setScalar(s.ground ? .0001 : 1);
      J.bird.position.set(0, base + up, 0); J.bird.rotation.set(0, turn, 0);
      J.body.position.set(HIP[0], HIP[1] - squat * .018, HIP[2]); J.body.rotation.set(bow - squat * .16 + up * 1.4, 0, 0);
      J.head.rotation.set(nod + squat * .1, yaw, roll, 'YXZ'); J.jaw.rotation.set(-jaw, 0, 0);
      J.wingL.rotation.set(0, -flick * .20, -flick * .12); J.wingR.rotation.set(0, flick * .20, flick * .12);
    },
  };
}
