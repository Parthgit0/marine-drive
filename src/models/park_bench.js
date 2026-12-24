export const meta = {
  id: 'park_bench', name: 'Park bench', kind: 'street',
  about: 'Many London park benches carry a small brass plaque, given in memory of someone who loved to sit there.',
};
// Profiles are drawn in the side view as [z, y]; the sitter faces -z.
const SEAT = [[-.285, .392], [-.235, .418], [-.12, .412], [.02, .398], [.14, .396], [.21, .402]];
const BACK = [[.2, .4], [.212, .5], [.244, .64], [.288, .78], [.332, .895]];
const END = .855, HALF = .9, STRIPS = 12, IRON = 0x1a1d1e;
// [curve, distance along it, width, thickness]
const SLATS = [
  ['s', .027, .05, .03], ['s', .09, .064, .026], ['s', .166, .064, .026], ['s', .242, .064, .026], ['s', .318, .064, .026], ['s', .394, .064, .026],
  ['b', .108, .066, .024], ['b', .192, .066, .024], ['b', .29, .066, .024], ['b', .374, .066, .024], ['b', .472, .096, .03],
];

let hash;
// Teak left out in the weather: honey brown underneath, silver on top, darker where the rain sits.
function teak(c, w, h) {
  const H = h / STRIPS, M = w / 1.8; // pixels per metre along the slat
  for (let s = 0; s < STRIPS; s++) {
    const r = i => hash(i, s * 11 + 5); c.save(); c.translate(0, s * H); c.beginPath(); c.rect(0, 0, w, H); c.clip();
    if (s === STRIPS - 1) { c.fillStyle = '#5d4a37'; c.fillRect(0, 0, w, H); for (let i = 0; i < 500; i++) { c.fillStyle = i % 2 ? 'rgba(30,20,12,.3)' : 'rgba(170,140,104,.25)'; c.fillRect(r(i) * w, r(i + 600) * H, 3, 2); } c.restore(); continue; }
    c.fillStyle = `hsl(${28 + r(1) * 6},${20 + r(2) * 13}%,${43 + r(3) * 11}%)`; c.fillRect(0, 0, w, H);
    for (let i = 0; i < 9; i++) { const x = r(i + 20) * w, l = 200 + r(i + 40) * 500, g = c.createLinearGradient(x - l, 0, x + l, 0), q = r(i + 60) > .45 ? '176,170,158' : '96,72,48'; g.addColorStop(0, `rgba(${q},0)`); g.addColorStop(.5, `rgba(${q},.3)`); g.addColorStop(1, `rgba(${q},0)`); c.fillStyle = g; c.fillRect(0, 0, w, H); }
    for (let i = 0; i < 520; i++) { const y = r(i + 100) * H, x = r(i + 600) * w * 1.1 - 100, l = 160 + r(i + 1100) * 800, a = .05 + r(i + 1600) * .13; c.strokeStyle = r(i + 2100) > .42 ? `rgba(58,36,20,${a})` : `rgba(226,204,170,${a})`; c.lineWidth = .6 + r(i + 2600) * 1.3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + (r(i + 3100) - .5) * 7, x + l, y + (r(i + 3600) - .5) * 4); c.stroke(); }
    for (let i = 0; i < 9; i++) { const x = r(i + 4000) * w, y = H * (.25 + r(i + 4100) * .5); c.strokeStyle = 'rgba(34,20,12,.38)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + r(i + 4200) * 120, y + (r(i + 4300) - .5) * 3); c.stroke(); }
    // the arrises are worn pale, the outer edges collect green and grime
    for (const e of [0, 1]) { const g = c.createLinearGradient(0, e ? H : 0, 0, e ? H * .72 : H * .28); g.addColorStop(0, 'rgba(38,34,22,.62)'); g.addColorStop(.62, 'rgba(38,34,22,.35)'); g.addColorStop(.78, 'rgba(214,196,164,.32)'); g.addColorStop(1, 'rgba(214,196,164,0)'); c.fillStyle = g; c.fillRect(0, 0, w, H); }
    for (const e of [0, 1]) { const g = c.createLinearGradient(e ? w : 0, 0, e ? w - .13 * M : .13 * M, 0); g.addColorStop(0, 'rgba(62,60,42,.5)'); g.addColorStop(1, 'rgba(62,60,42,0)'); c.fillStyle = g; c.fillRect(0, 0, w, H); }
    for (const x of [HALF - END, HALF + END]) { // coach bolts, with the stain the iron leaves
      const X = x * M, Y = H / 2, g = c.createLinearGradient(X - 50, 0, X + 50, 0); g.addColorStop(0, 'rgba(34,26,20,0)'); g.addColorStop(.5, 'rgba(34,26,20,.4)'); g.addColorStop(1, 'rgba(34,26,20,0)'); c.fillStyle = g; c.fillRect(X - 50, 0, 100, H);
      c.fillStyle = '#17181a'; c.beginPath(); c.ellipse(X, Y, 11, 7.5, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(190,192,196,.5)'; c.beginPath(); c.ellipse(X - 2, Y - 2.4, 5, 2, 0, 0, 7); c.fill();
    }
    c.restore();
  }
}
function plaque(c, w, h) {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#d9b45c'); g.addColorStop(.35, '#f0d489'); g.addColorStop(.6, '#cda24a'); g.addColorStop(1, '#a87f35'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? 'rgba(255,244,200,.12)' : 'rgba(90,60,20,.10)'; c.fillRect(hash(i, 71) * w - 60, hash(i, 72) * h, 60 + hash(i, 73) * 160, 1); }
  c.strokeStyle = 'rgba(70,46,14,.75)'; c.lineWidth = 3; c.strokeRect(13, 13, w - 26, h - 26);
  for (const x of [32, w - 32]) { c.fillStyle = '#7d5c22'; c.beginPath(); c.arc(x, h / 2, 9, 0, 7); c.fill(); c.strokeStyle = '#3d2a0c'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 6, h / 2 - 4); c.lineTo(x + 6, h / 2 + 4); c.stroke(); }
  c.fillStyle = '#2c1d08'; c.textAlign = 'center'; c.textBaseline = 'middle'; const F = "'Gill Sans', Cabin, sans-serif";
  c.font = `600 38px ${F}`; c.fillText('For DOT & ARTHUR', w / 2, h * .28); c.font = `italic 30px ${F}`; c.fillText('who loved this park, and each other,', w / 2, h * .54); c.fillText('and a nice sit down', w / 2, h * .77);
}

export function build(k, detail) {
  hash = k.hash; const { THREE } = k, far = !!detail;
  const curve = p => new THREE.CatmullRomCurve3(p.map(([z, y]) => new THREE.Vector3(0, y, z)), false, 'centripetal');
  const smooth = (p, n) => curve(p).getPoints(n).map(q => [q.z, q.y]);
  /** n steps along a dense line, short where it curls and long where it runs straight. */
  const fit = (p, n) => { const w = [0]; for (let i = 1; i < p.length; i++) { const a = p[Math.max(0, i - 2)], b = p[i - 1], c = p[i], l = Math.hypot(c[0] - b[0], c[1] - b[1]), d = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]))); w.push(w[i - 1] + Math.sqrt((d + .004) * l) + 1e-6); }
    return Array.from({ length: n + 1 }, (_, q) => { const t = q / n * w[w.length - 1]; let i = 1; while (i < w.length - 1 && w[i] < t) i++; const u = k.clamp((t - w[i - 1]) / (w[i] - w[i - 1]), 0, 1); return [0, 1].map(j => p[i - 1][j] + (p[i][j] - p[i - 1][j]) * u); }); };
  const spiral = (z, y, r0, r1, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = a0 + (a1 - a0) * u, r = r0 + (r1 - r0) * u ** .8; return [z + Math.cos(a) * r, y + Math.sin(a) * r]; });
  /** Cast bar following pts in the side view; t = half thickness along it, w = half width in x. Its cheeks are shaded as if gently rounded. */
  const bar = (pts, t, w, x = 0) => {
    const n = pts.length, P = [], N = [], R = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nz = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = typeof t === 'function' ? t(i / (n - 1)) : t; return { p, nz, ny, h }; });
    const at = (r, sx, sn) => [x + sx * w, r.p[1] + sn * r.ny * r.h, r.p[0] + sn * r.nz * r.h], cheek = (r, sx, sn) => { const l = Math.hypot(1, .75); return [sx / l, sn * r.ny * .75 / l, sn * r.nz * .75 / l]; }, flat = (r, sx, sn) => [0, sn * r.ny, sn * r.nz];
    const quad = (a, b, c, d, f) => { for (const v of [a, b, c, a, c, d]) { P.push(...at(...v)); N.push(...f(...v)); } };
    for (let i = 0; i < n - 1; i++) { const a = R[i], b = R[i + 1]; quad([a, 1, 1], [a, -1, 1], [b, -1, 1], [b, 1, 1], flat); quad([a, -1, -1], [a, 1, -1], [b, 1, -1], [b, -1, -1], flat); quad([a, 1, -1], [a, 1, 1], [b, 1, 1], [b, 1, -1], cheek); quad([a, -1, 1], [a, -1, -1], [b, -1, -1], [b, -1, 1], cheek); }
    if (!far) { const a = R[0], b = R[n - 1], end = (r, s) => () => [0, -s * r.nz, s * r.ny]; quad([a, 1, 1], [a, 1, -1], [a, -1, -1], [a, -1, 1], end(a, -1)); quad([b, 1, 1], [b, -1, 1], [b, -1, -1], [b, 1, -1], end(b, 1)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return k.paint(g, IRON);
  };

  // ---- the iron end: legs, seat rail, arm with its big scroll, and the small scrollwork
  const f = (a, b) => far ? b : a, PI = Math.PI, W = .021;
  const seatC = curve(SEAT), backC = curve(BACK);
  const arm = fit([...smooth([[.262, .682], [.17, .655], [.04, .648], [-.1, .668], [-.2, .684]], 40), ...spiral(-.262, .612, .072, .016, PI / 2, PI / 2 + PI * 2 * 1.45, 120)], f(20, 7));
  const front = fit(smooth([[-.352, .058], [-.366, .03], [-.34, .012], [-.306, .026], [-.27, .1], [-.244, .2], [-.262, .31], [-.306, .4], [-.318, .47], [-.302, .53], [-.262, .566]], 100), f(11, 4));
  const rear = fit(smooth([[.44, .05], [.45, .024], [.42, .011], [.386, .022], [.33, .1], [.25, .24], [.205, .36], ...BACK.slice(1), [.352, .93], [.384, .938], [.4, .912], [.38, .894]], 140), f(14, 5));
  const iron = [bar(arm, u => .0125 - .004 * u, W * 1.15), bar(front, u => .011 + .005 * Math.sin(u * PI), W), bar(rear, u => .011 + .005 * Math.sin(u * PI), W)];
  if (!far) iron.push(
    bar(smooth(SEAT, 3), .010, W),
    bar(smooth([[-.25, .17], [-.17, .29], [.0, .335], [.17, .3], [.285, .17]], 6), .009, W * .7),
    // the S-scroll that fills the space between seat and arm
    bar(fit([...spiral(-.1, .498, .014, .056, PI * 2.35, PI * .5, 60), ...smooth([[-.1, .554], [-.04, .546], [.03, .53], [.1, .527]], 20).slice(1, -1), ...spiral(.1, .585, .058, .014, PI * 1.5, PI * 3.3, 60)], 16), .0075, W * .7),
    ...[[-.262, .612, .02]].flatMap(([z, y, r]) => [-1, 1].map(s => k.paint(new THREE.ConeGeometry(r, .012, 7, 1, true), IRON, s * (W * 1.15 + .005), y, z, 0, 0, -s * PI / 2))),
  );
  const one = k.merge(iron);
  k.shade(one, (x, y, z, c) => { const d = k.clamp(1 - y / .13, 0, 1); c.lerp(new THREE.Color(0x3a2f28), d * .4); if (y > .69 && z < .15 && z > -.33) c.lerp(new THREE.Color(0x4a4c4c), .6); });
  const ends = [-END, END].map(x => k.put(one.clone(), { at: [x, 0, 0] }));
  if (!far) ends.push(k.cyl(.008, .008, END * 2, IRON, 5, 0, .335, .0, 0, 0, PI / 2), bar([[-.24, .423], [.02, .404], [.196, .408], [.237, .64], [.281, .78], [.322, .885]], .0045, .018)   // middle strap, seat and back in one piece
  );

  // ---- teak
  const frame = ([c, d, w, h]) => { const C = c === 's' ? seatC : backC, L = C.getLength(), u = k.clamp(d / L, 0, 1), p = C.getPointAt(u), t = C.getTangentAt(u), over = .013 + h / 2; return { p: new THREE.Vector3(0, p.y + t.z * over, p.z - t.y * over), t, n: new THREE.Vector3(0, t.z, -t.y), rot: Math.atan2(-t.y, t.z) }; };
  const slat = (q, i) => {
    const [, , w, h] = q, F = frame(q), a = w / 2, b = h / 2, e = .007, ring = far ? [[-a, -b], [-a, b], [a, b], [a, -b]] : [[-a, -b], [-a, b - e], [-a + e, b], [a - e, b], [a, b - e], [a, -b]], n = ring.length, L = [0]; for (let j = 1; j < n; j++) L.push(L[j - 1] + Math.hypot(ring[j][0] - ring[j - 1][0], ring[j][1] - ring[j - 1][1]));
    const P = [], T = [], N = [], X = HALF - (hash(i, 4) * .003), v = (s, u) => 1 - (s + .04 + u * .92) / STRIPS, put = (x, r, tu, tv, nn) => { P.push(x, r[1], r[0]); T.push(tu, tv); N.push(...nn); };
    for (let j = 0; j < n; j++) { const p = ring[j], r = ring[(j + 1) % n], l = Math.hypot(r[0] - p[0], r[1] - p[1]), nn = [0, (r[0] - p[0]) / l, -(r[1] - p[1]) / l], under = j === n - 1, va = v(i, under ? .85 : L[j] / L[n - 1]), vb = v(i, under ? .15 : L[j + 1] / L[n - 1]); for (const [x, m, tv] of [[-X, p, va], [X, r, vb], [X, p, va], [-X, p, va], [-X, r, vb], [X, r, vb]]) put(x, m, (x + HALF) / 1.8, tv, nn); }
    if (!far) for (const s of [-1, 1]) for (let j = 1; j < n - 1; j++) for (const m of s < 0 ? [0, j + 1, j] : [0, j, j + 1]) put(s * X, ring[m], .3 + ring[m][0], v(STRIPS - 1, .5 + ring[m][1] * 8), [s, 0, 0]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); return k.put(k.paint(g, 0xffffff), { at: F.p.toArray(), rot: [F.rot, 0, 0] });
  };
  const wood = k.decal(k.merge(SLATS.map(slat)), 2048, 1024, teak, { key: 'park-bench-teak', rough: .68 }); wood.mat.polygonOffset = false; wood.mat.userData.noShadow = false;

  // ---- brass plaque on the top rail
  const top = SLATS[SLATS.length - 1], F = frame(top), m = new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), F.t, F.n).setPosition(F.p.clone().addScaledVector(F.n, top[3] / 2 + .0015)), pw = .2, ph = .066;
  const edge = k.box(pw, ph, .004, 0xffffff), uv = edge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, .01, .03);
  const brass = k.decal((far ? k.card(pw, ph, 0, 0, .003) : k.merge([edge, k.card(pw, ph, 0, 0, .003)])).applyMatrix4(m), 640, 212, plaque, { key: 'park-bench-plaque', rough: .34 }); brass.mat.metalness = .45;
  return { parts: { paint: ends }, extra: [wood, brass] };
}
