// Treasure: battered cod and chips in newspaper, with mushy peas, lemon and a wooden chip fork.
// Modelled facing +z, then turned to face -z. Two materials only: printed paper and one painted "food" atlas.
export const meta = {
  id: 'fish_and_chips', name: 'Fish and chips',
  about: 'Chip shops wrapped suppers in old newspaper for generations, and fish and chips stayed off the ration in the Second World War.',
  kind: 'treasure',
};

const TAU = Math.PI * 2, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
// atlas tiles in pixels on a 1024 square: x, y, w, h
const T = { batter: [0, 0, 1024, 512], chip: [0, 512, 512, 256], flesh: [512, 512, 256, 256], lemon: [768, 512, 256, 256], wood: [0, 768, 512, 128], white: [0, 896, 512, 128], pea: [512, 768, 256, 256], peel: [768, 768, 256, 256] };
const uvIn = ([x, y, w, h], u, v) => [(x + 5 + u * (w - 10)) / 1024, 1 - (y + 5 + (1 - v) * (h - 10)) / 1024];

function foodArt(k) {
  return c => {
    const H = k.hash, blob = (x, y, r, col, a, sq = 1) => { c.save(); c.translate(x, y); c.scale(1, sq); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.6, `rgba(${col},${a * .6})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); };
    const tile = (t, fill, f) => { c.save(); c.beginPath(); c.rect(...T[t]); c.clip(); c.fillStyle = fill; c.fillRect(...T[t]); c.translate(T[t][0], T[t][1]); f(T[t][2], T[t][3]); c.restore(); };
    tile('batter', '#dc9330', (w, h) => {
      for (let i = 0; i < 110; i++) blob(H(i, 1) * w, H(i, 2) * h, 30 + H(i, 3) * 70, i % 3 ? '244,184,74' : '176,92,18', .5, .7);
      for (let i = 0; i < 150; i++) blob(H(i, 4) * w, H(i, 5) * h, 6 + H(i, 6) * 20, i % 2 ? '150,70,12' : '255,214,120', .55, .8);
      for (let i = 0; i < 420; i++) { const x = H(i, 7) * w, y = H(i, 8) * h, r = 2 + H(i, 9) ** 2 * 9; c.fillStyle = 'rgba(128,58,8,.5)'; c.beginPath(); c.arc(x + r * .25, y + r * .3, r * 1.12, 0, TAU); c.fill(); c.fillStyle = `rgba(${H(i, 10) > .4 ? '246,186,78' : '226,150,50'},.95)`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); blob(x - r * .3, y - r * .3, r * .6, '255,238,176', .8); }
    });
    tile('chip', '#ffffff', (w, h) => { for (let i = 0; i < 90; i++) blob(H(i, 11) * w, H(i, 12) * h, 10 + H(i, 13) * 34, i % 3 ? '255,232,170' : '226,160,72', .4, .5); for (let i = 0; i < 160; i++) { c.fillStyle = i % 3 ? 'rgba(176,104,30,.4)' : 'rgba(255,255,255,.95)'; c.fillRect(H(i, 14) * w, H(i, 15) * h, 2 + H(i, 16) * 5, 2 + H(i, 17) * 2); } });
    tile('flesh', '#fdf5e2', (w, h) => { c.lineCap = 'round'; for (let i = 0; i < 11; i++) for (const [o, s, l] of [[0, 'rgba(222,203,168,.8)', 4], [5, 'rgba(255,255,255,.95)', 6]]) { c.strokeStyle = s; c.lineWidth = l; c.beginPath(); const x = 8 + i * 24 + o + H(i, 18) * 8; c.moveTo(x - 16, -4); c.quadraticCurveTo(x + 24, h * .5, x - 14, h + 4); c.stroke(); } });
    tile('lemon', '#f2c81c', (w, h) => { const r = w / 2; c.translate(r, r); c.fillStyle = '#fffbe2'; c.beginPath(); c.arc(0, 0, r * .92, 0, TAU); c.fill(); for (let i = 0; i < 10; i++) { c.save(); c.rotate(i / 10 * TAU); const g = c.createRadialGradient(0, 0, 8, 0, 0, r * .85); g.addColorStop(0, '#fff3a0'); g.addColorStop(.5, '#ffe348'); g.addColorStop(1, '#fbd021'); c.fillStyle = g; c.beginPath(); c.moveTo(r * .1, 0); c.lineTo(r * .76, -r * .205); c.quadraticCurveTo(r * .88, 0, r * .76, r * .205); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,250,205,.8)'; c.lineWidth = 2; for (let j = 0; j < 7; j++) { const a = (H(i, j + 30) - .5) * .4, q = r * (.3 + H(i, j + 40) * .3); c.beginPath(); c.moveTo(q * Math.cos(a), q * Math.sin(a)); c.lineTo((q + 24) * Math.cos(a), (q + 24) * Math.sin(a)); c.stroke(); } c.restore(); } });
    tile('wood', '#ffffff', (w, h) => { for (let i = 0; i < 34; i++) { c.strokeStyle = `rgba(190,136,76,${.08 + H(i, 19) * .16})`; c.lineWidth = 1 + H(i, 20) * 3; c.beginPath(); const y = H(i, 21) * h; c.moveTo(0, y); c.bezierCurveTo(w * .3, y + 8, w * .6, y - 8, w, y + 3); c.stroke(); } });
    tile('white', '#ffffff', () => {});
    tile('pea', '#8fb62e', (w, h) => { for (let i = 0; i < 90; i++) blob(H(i, 22) * w, H(i, 23) * h, 8 + H(i, 24) * 22, i % 2 ? '176,206,74' : '86,124,18', .6); for (let i = 0; i < 60; i++) blob(H(i, 25) * w, H(i, 26) * h, 4 + H(i, 27) * 5, '226,240,140', .7); });
    tile('peel', '#f4c51a', (w, h) => { for (let i = 0; i < 260; i++) { const x = H(i, 28) * w, y = H(i, 29) * h; blob(x, y, 5, '196,140,6', .55); blob(x - 2, y - 2, 3, '255,240,130', .6); } });
  };
}

function paperArt(k) { // newsprint fills the top 1024 x 832, greaseproof the strip below
  return (c, W) => {
    const H = k.hash, h = 832, ink = '#24211d', serif = "'Times New Roman', Times, Georgia, serif"; c.fillStyle = '#e9dfc6'; c.fillRect(0, 0, W, h);
    const fit = (s, x, y, w, size, f = 'bold', col = ink) => { c.font = `${f} ${size}px ${serif}`; const m = c.measureText(s).width; c.save(); c.translate(x + w / 2, y); c.scale(Math.min(1.5, w / m), 1); c.fillStyle = col; c.textAlign = 'center'; c.fillText(s, 0, 0); c.restore(); };
    const text = (x, y, w, n) => { for (let i = 0; i < n; i++) { let q = x; const end = x + w * (i % 7 === 6 ? .55 : 1); let j = 0; while (q < end - 4) { const l = Math.min(end - q, 6 + H(i + x, j + y) * 20); c.fillStyle = 'rgba(40,36,30,.72)'; c.fillRect(q, y + i * 9, l, 4); q += l + 4; j++; } } };
    const photo = (x, y, w, hh, f) => { c.fillStyle = '#b9b09a'; c.fillRect(x, y, w, hh); c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip(); c.translate(x, y); f(w, hh); c.restore(); c.strokeStyle = ink; c.lineWidth = 2; c.strokeRect(x, y, w, hh); };
    // masthead (top edge, read inside the back rim) and a banner along the front rim
    c.fillStyle = ink; c.fillRect(24, 12, W - 48, 3); fit('THE DAILY BATTER', 40, 92, W - 80, 92, '900'); c.fillRect(24, 106, W - 48, 3); fit('LONDON  *  LATE EDITION  *  SALT AND VINEGAR EXTRA', 60, 126, W - 120, 18, 'bold'); c.fillRect(24, 134, W - 48, 2);
    fit('COD ALMIGHTY!', 40, h - 78, W - 80, 104, '900'); c.fillRect(24, h - 62, W - 48, 3); fit('Hungry cyclist finds best chips in town', 60, h - 24, W - 120, 38, 'italic bold');
    for (const [x, t1, t2] of [[24, 'GULL STEALS', 'SUPPER'], [W - 224, 'PEAS IN', 'OUR TIME']]) { fit(t1, x, 178, 200, 38, '900'); fit(t2, x, 214, 200, 38, '900'); text(x, 230, 94, 15); text(x + 106, 230, 94, 15); text(x, 520, 94, 13); text(x + 106, 520, 94, 13); }
    photo(24, 374, 200, 132, (w, q) => { c.fillStyle = '#6d675a'; c.fillRect(0, q * .7, w, q); c.fillStyle = '#f4eedc'; c.beginPath(); c.ellipse(w * .5, q * .55, 50, 22, -.2, 0, TAU); c.fill(); c.beginPath(); c.arc(w * .76, q * .34, 16, 0, TAU); c.fill(); c.fillStyle = ink; c.beginPath(); c.arc(w * .78, q * .31, 3, 0, TAU); c.fill(); c.beginPath(); c.moveTo(w * .83, q * .3); c.lineTo(w * .95, q * .38); c.lineTo(w * .83, q * .4); c.fill(); });
    photo(W - 224, 374, 200, 132, (w, q) => { c.fillStyle = '#4b463d'; c.fillRect(w * .42, 14, w * .16, q); c.beginPath(); c.moveTo(w * .4, 30); c.lineTo(w * .5, 0); c.lineTo(w * .6, 30); c.fill(); c.fillRect(0, q * .72, w, q); c.fillStyle = '#efe8d4'; c.beginPath(); c.arc(w * .5, 46, 12, 0, TAU); c.fill(); });
    text(250, 160, 160, 6); text(430, 160, 160, 6); text(612, 160, 160, 6); text(250, 590, 160, 6); text(430, 590, 160, 6); text(612, 590, 160, 6);
    c.fillStyle = '#f6f1e4'; c.fillRect(0, h, W, 1024 - h);
    for (let i = 0; i < 26; i++) { const x = H(i, 51) * W, y = h + H(i, 52) * 192, r = 14 + H(i, 53) * 40, g = c.createRadialGradient(x, y, r * .3, x, y, r); g.addColorStop(0, 'rgba(214,186,122,.34)'); g.addColorStop(.85, 'rgba(214,186,122,.22)'); g.addColorStop(1, 'rgba(214,186,122,0)'); c.fillStyle = g; c.save(); c.beginPath(); c.rect(0, h, W, 200); c.clip(); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
    for (let i = 0; i < 46; i++) { c.save(); c.translate(H(i, 54) * W, H(i, 55) * 1024); c.rotate(H(i, 56) * TAU); const l = 90 + H(i, 57) * 240, g = c.createLinearGradient(0, -16, 0, 16); g.addColorStop(0, 'rgba(90,70,40,0)'); g.addColorStop(.48, 'rgba(90,70,40,.2)'); g.addColorStop(.52, 'rgba(255,255,250,.35)'); g.addColorStop(1, 'rgba(255,255,250,0)'); c.fillStyle = g; c.fillRect(-l / 2, -16, l, 32); c.restore(); }
  };
}

export function build(k, detail) {
  const { THREE } = k, far = detail > 0, H = k.hash, V = (x, y, z) => new THREE.Vector3(x, y, z), C = h => new THREE.Color(h), food = [], paper = [];
  const h3 = (i, j, l) => H(i + l * 57 + 900, j + l * 131 + 700), n3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), l = Math.floor(z), f = sm(0, 1, x - i), g = sm(0, 1, y - j), h = sm(0, 1, z - l), q = (a, b) => mix(mix(h3(i, j + a, l + b), h3(i + 1, j + a, l + b), f), mix(h3(i, j + a, l + b), h3(i + 1, j + a, l + b), f), 0); return mix(mix(q(0, 0), q(1, 0), g), mix(q(0, 1), q(1, 1), g), h); };
  // a grid of {p:[x,y,z], uv:[u,v], c:Color}; the winding faces (column step) x (row step)
  const grid = (rows, { loop = false, flip = false, hard = false } = {}) => {
    const n = rows.length, m = rows[0].length, all = rows.flat(), ix = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + 1, c = a + m, d = c + 1; for (const t of [[a, b, c], [b, d, c]]) { const [x, y, z] = t.map(q => all[q].p); if (Math.hypot(...x.map((v, q) => v - y[q])) < 1e-7 || Math.hypot(...y.map((v, q) => v - z[q])) < 1e-7 || Math.hypot(...x.map((v, q) => v - z[q])) < 1e-7) continue; ix.push(...(flip ? [t[0], t[2], t[1]] : t)); } }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(all.flatMap(q => q.p), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(all.flatMap(q => q.uv), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(all.flatMap(q => [q.c.r, q.c.g, q.c.b]), 3)); g.setIndex(ix);
    if (hard) { g = g.toNonIndexed(); g.computeVertexNormals(); return g; }
    g.computeVertexNormals(); const N = g.attributes.normal; if (loop) for (let i = 0; i < n; i++) { const a = i * m, b = a + m - 1, v = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
    return g.toNonIndexed();
  };
  // give a kit shape an atlas tile, uv taken from two of its axes
  const tiled = (g, t, f) => { const P = g.attributes.position, u = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { const [a, b] = f(P.getX(i), P.getY(i), P.getZ(i)); u.set(uvIn(T[t], k.clamp(a, 0, 1), k.clamp(b, 0, 1)), i * 2); } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; };

  // ---- the wrap: flat sheets pushed into a shallow bowl
  const BA = .198, BB = .145, base = a => 1 / Math.pow(Math.abs(Math.cos(a) / BA) ** 2.6 + Math.abs(Math.sin(a) / BB) ** 2.6, 1 / 2.6);
  const prof = [[0, 0]]; for (let i = 1; i <= 60; i++) { const d = i * .005, s = (d < .035 ? sm(-.012, .02, d) * 1.12 : mix(1.12, .1, sm(.035, .1, d))) - sm(.1, .2, d) * .32, q = prof[i - 1]; prof.push([q[0] + Math.cos(s) * .005, q[1] + Math.sin(s) * .005]); }
  const along = d => { const i = Math.min(59, Math.max(0, d / .005)), a = Math.floor(i), f = i - a; return [mix(prof[a][0], prof[a + 1][0], f), mix(prof[a][1], prof[a + 1][1], f)]; };
  const surf = (a, r, lift, seed) => { const B = base(a), d = r - B; if (d <= 0) return [Math.cos(a) * r, lift, Math.sin(a) * r]; const [g, y] = along(d), q = a * 3.2 + seed, w = (Math.abs(n3(Math.cos(a) * 5 + seed, Math.sin(a) * 5, 2) * 2 - 1) - .35) * .034 + (n3(Math.cos(a) * 11, Math.sin(a) * 11 + seed, d * 22) - .5) * .02, e = sm(.02, .13, d), R = B + g - w * e * .5; return [Math.cos(a) * R, lift + y + w * e + Math.sin(q) * .004 * e, Math.sin(a) * R]; };
  const sheet = (hx, hz, turn, lift, seed, t0, news, segs, rings, out) => {
    const co = Math.atan2(hz, hx), corners = [co, Math.PI - co, Math.PI + co, TAU - co], th = Array.from({ length: segs + 1 }, (_, j) => j / segs * TAU); for (const c of corners) { let b = 1; for (let j = 1; j < segs; j++) if (Math.abs(th[j] - c) < Math.abs(th[b] - c)) b = j; th[b] = c; }
    const rows = []; for (let i = 0; i <= rings; i++) rows.push(th.map((a, j) => { const w = a + turn, jj = j % segs, edge = Math.min(hx / Math.max(1e-6, Math.abs(Math.cos(a))), hz / Math.max(1e-6, Math.abs(Math.sin(a)))) * (1 - H(jj, seed * 7 + 3) * .03), s0 = base(w) * t0, r = mix(s0, edge, (i / rings) ** .9), p = surf(w, r, lift + (news ? 0 : .009 * sm(0, .04, r - base(w))), 3.1), fx = Math.cos(a) * r, fz = Math.sin(a) * r, u = .5 + fx / (2 * hx), v = .5 + fz / (2 * hz) * (out ? 1 : -1);
      const dk = 1 - .34 * (1 - sm(-.005, .05, r - base(w))) - (n3(p[0] * 40, p[2] * 40, 1) - .5) * .12; return { p, uv: news ? [k.clamp(u, .004, .996), 1 - (1 - k.clamp(v, .004, .996)) * 830 / 1024] : [u, 1 - (842 + (1 - v) * 174) / 1024], c: C(0xffffff).multiplyScalar(out ? dk * .9 : dk) }; }));
    return grid(rows, { loop: true, flip: out });
  };
  if (far) paper.push(sheet(.318, .252, 0, .004, 1, .7, true, 20, 3, false), sheet(.318, .252, 0, .001, 1, .7, true, 20, 3, true), sheet(.226, .18, .3, .009, 2, .8, false, 20, 2, false));
  else paper.push(sheet(.318, .252, 0, .0045, 1, .85, true, 56, 5, false), sheet(.318, .252, 0, .001, 1, .85, true, 56, 5, true), sheet(.226, .18, .3, .0085, 2, .4, false, 42, 5, false));

  // ---- fish: a fat battered fillet lying across the pile, broken open at the near end, tail in the air
  const path = new THREE.CatmullRomCurve3([V(-.185, .098, .052), V(-.09, .118, .022), V(.02, .127, -.012), V(.115, .137, -.046), V(.178, .165, -.074), V(.212, .206, -.094)]), nS = far ? 10 : 25, nA = far ? 8 : 16, UP = V(0, 1, 0);
  const wide = s => (s < .3 ? mix(.056, .07, sm(0, .3, s)) : mix(.07, .021, sm(.3, .84, s))) + sm(.83, 1, s) * .042, tall = s => (s < .3 ? mix(.034, .042, sm(0, .3, s)) : mix(.042, .013, sm(.3, .84, s))) - sm(.86, 1, s) * .006;
  const ring = (s, shrink = 1, push = 0) => { const p = path.getPointAt(Math.min(1, s)), t = path.getTangentAt(Math.min(1, s)), sx = UP.clone().cross(t).normalize(), sy = t.clone().cross(sx).normalize(), w = wide(s), h = tall(s); return Array.from({ length: nA + 1 }, (_, j) => { const a = (j % nA) / nA * TAU, ca = Math.cos(a), sa = Math.sin(a), sq = Math.pow(Math.abs(sa), .8) * Math.sign(sa), X = s * 9, lump = (n3(X, ca * 2.2 + 5, sa * 2 + 9) - .5) * .02 + (n3(X * 2.7, ca * 5 + 5, sa * 5 + 9) - .5) * .013, body = 1 - sm(.8, .95, s) * .55, l = lump * body * (shrink < 1 ? .4 : 1), frill = Math.abs(ca) ** 5 * (H(Math.round(s * 30), j < nA / 2 ? 4 : 5) - .3) * .012 * body, q = p.clone().addScaledVector(sx, ca * (w * shrink + l * .8 + frill)).addScaledVector(sy, sq * (sa < 0 ? .72 : 1) * h * shrink + l * Math.sign(sa || 1) * (Math.abs(sa) > .15 ? 1 : 0)).addScaledVector(t, push + sm(.84, 1, s) * (Math.abs(ca) - .35) * .05 + (s === 0 ? (n3(ca * 3 + 3, sa * 3 + 3, 4) - .5) * .022 : 0)); return { q, a, l, ca, sa }; }); };
  const rows = []; for (let i = 0; i <= nS; i++) { const s = i / nS; rows.push(ring(s).map(({ q, l, ca, sa }, j) => { const c = C(0xffffff), br = k.clamp(.22 + Math.abs(ca) ** 4 * .4 + l * 26 + sm(.8, 1, s) * .35, 0, 1); c.lerp(C(0xcf8a48), br * .7); if (sa < 0) c.multiplyScalar(1 + sa * .42); return { p: q.toArray(), uv: uvIn(T.batter, s, j / nA), c }; })); }
  const tip = rows[nS].map(q => V(...q.p)), mid = tip.slice(0, nA).reduce((a, b) => a.add(b), V(0, 0, 0)).multiplyScalar(1 / nA); rows.push(rows[nS].map(q => ({ ...q, p: mid.toArray(), c: C(0xc98444) }))); food.push(grid(rows, { loop: true }));
  { // broken end: ragged batter lip, then bulging white flakes
    const lip = ring(0), R = [1, .86, .8, .5, .22, 0].filter((_, i) => !far || i % 2 === 0 || i === 5), t0 = path.getTangentAt(0), c0 = path.getPointAt(0), cr = R.slice().reverse().map(f => lip.map(({ q, ca, sa }, j) => { const v = q.clone().sub(c0), al = f > .83 ? 0 : 1, o = v.multiplyScalar(f).add(c0).addScaledVector(t0, al ? -.016 * (1 - f * f) - .009 * Math.sin(ca * f * 13 + sa * f * 3) : f === 1 ? 0 : .006); return { p: o.toArray(), uv: al ? uvIn(T.flesh, .5 + ca * f * .55, .5 + sa * f * .55) : uvIn(T.batter, .02, j / nA), c: al ? C(0xfff6e2).multiplyScalar(f > .7 ? .8 : 1) : C(0xe0a860) }; })); food.push(grid(cr, { loop: true }));
  }

  // ---- chips: chunky, hand cut, browned along the edges
  const pot = [.148, .078], CP = [[1, .62], [.62, 1], [-.62, 1], [-1, .62], [-1, -.62], [-.62, -1], [.62, -1], [1, -.62]], CF = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  const chip = (x, y, z, yaw, tilt, len, th, i) => {
    const pts = far ? CF : CP, m = pts.length, gold = C([0xf6c65a, 0xf9d273, 0xf0b647, 0xfbda86, 0xeeae3e][Math.floor(H(i, 60) * 5)]), brown = C(0xcc8430), segs = far || i < 500 ? 1 : 2, R = [], bend = (H(i, 61) - .5) * .02, sk = (H(i, 62) - .5) * .5, tw = (H(i, 63) - .5) * .5, u0 = H(i, 64) * .7, v0 = H(i, 65) * .7; const M = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(H(i, 66) * 1.5, -yaw, tilt, 'YZX')), V(1, 1, 1));
    const at = (e, j, f = 1) => { const t = e / segs - .5, [a, b] = pts[j % m], s = th * .5 * f * (1 - Math.abs(t) * .16) * (1 + (H(i * 9 + e, 67) - .5) * .16), an = tw * t, c = Math.cos(an), d = Math.sin(an), Y = (a * c - b * d) * s, Z = (a * d + b * c) * s * .92; return V(t * len + Y * sk * Math.abs(t) * 2, Y + bend * (1 - 4 * t * t), Z).applyMatrix4(M).toArray(); };
    for (let j = 0; j < m; j++) { const cham = !far && j % 2 === 0, col = e => { const c = gold.clone(); c.lerp(brown, (cham ? .42 : .04) + (e !== 1 || segs === 1 ? .22 : 0) * H(i, 68 + e)); return c; }, strip = []; for (let e = 0; e <= segs; e++) strip.push([j, j + 1].map((q, w) => ({ p: at(e, q), uv: uvIn(T.chip, u0 + e / segs * .28, v0 + (j + w) / m * .28), c: col(e) }))); R.push(grid(strip, { hard: true })); }
    for (const e of [0, segs]) { const c = gold.clone().lerp(brown, .3), P = [], U = [], K = []; for (let j = 1; j < m - 1; j++) for (const q of e ? [0, j, j + 1] : [0, j + 1, j]) { P.push(...at(e, q)); U.push(...uvIn(T.chip, u0 + pts[q][0] * .05 + .05, v0 + pts[q][1] * .05 + .05)); K.push(c.r, c.g, c.b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.computeVertexNormals(); R.push(g); }
    food.push(...R);
  };
  const mound = (x, z) => .012 + .062 * Math.sqrt(Math.max(0, 1 - (x / .2) ** 2 - (z / .15) ** 2));
  { const R = []; for (let i = 0; i <= (far ? 2 : 3); i++) { const f = i / (far ? 2 : 3); R.push(Array.from({ length: (far ? 12 : 18) + 1 }, (_, j) => { const a = j / (far ? 12 : 18) * TAU, r = base(a) * f * (far ? .85 : .55), x = Math.cos(a) * r, z = Math.sin(a) * r; return { p: [x, i === (far ? 2 : 3) ? .006 : mound(x, z) - (far ? .014 : .024), z], uv: uvIn(T.chip, .5 + x * 2, .5 + z * 2), c: C(far ? 0xa86e2a : 0x6e4315) }; })); } food.push(grid(R, { loop: true })); }
  const N = far ? 20 : 51, lem = [.05, .098], put2 = []; // each new chip takes the emptiest of a few random spots
  for (let i = 0; i < N; i++) {
    let best = null, bd = -1; for (let c = 0; c < 16; c++) { const a = H(i * 16 + c, 71) * TAU, r = Math.sqrt(H(i * 16 + c, 72)), x = Math.cos(a) * r * .18, z = Math.sin(a) * r * .132, dz = z - (.008 - (x + .02) * .31); if (Math.hypot(x - pot[0], z - pot[1]) < .064 || (Math.abs(dz) < .04 && x > -.15 && x < .16)) continue; const d = Math.min(1, ...put2.map((q, j) => Math.hypot(x - q[0], z - q[1]) + (i - j) * .0007)); if (d > bd) { bd = d; best = [x, z]; } }
    if (!best) continue; const [x, z] = best, near = put2.filter(q => Math.hypot(x - q[0], z - q[1]) < .035).length, low = Math.hypot(x - lem[0], z - lem[1]) < .06; put2.push(best);
    chip(x, mound(x, z) + .003 + (low ? 0 : Math.min(3, near) * .013) + H(i, 70) * .008, z, H(i, 73) * Math.PI, (H(i, 74) - .5) * (low ? .2 : .6), .086 + H(i, 75) * .036, .0215 + H(i, 76) * .005, i);
  }
  // a few posed ones: over the rim, propped on the fish, standing up at the back
  for (const [i, q] of [[-.055, .078, .125, 1.25, -.42, .115], [-.125, .07, .105, 2.3, -.35, .115], [-.13, .1, -.07, .7, .75, .125], [-.075, .118, -.09, 1.9, 1.0, .12], [.02, .12, -.105, 2.6, .6, .115], [-.2, .078, -.02, .2, -.35, .11], [.205, .09, -.03, 2.7, -.3, .11], [-.012, .05, -.104, .35, .1, .115], [.05, .046, -.112, 2.75, -.12, .11], [-.02, .034, -.122, 3.05, .05, .12]].entries()) if (!far || i % 2) chip(...q, .0245, 500 + i);

  // ---- mushy peas in a white tub
  { const y0 = .03, tilt = { at: [pot[0], y0, pot[1]], rot: [.2, 0, -.1] }, sg = far ? 10 : 24, W = C(0xf7f5ee), g = [];
    g.push(tiled(k.lathe(far ? [[.042, 0], [.056, .074], [.05, .07]] : [[.04, 0], [.043, .003], [.053, .068], [.058, .069], [.0585, .074], [.0535, .0755], [.051, .07], [.05, .06]], 0xf4f2ea, sg), 'white', () => [.5, .5]));
    const R = [], nr = far ? 2 : 7; for (let i = 0; i <= nr; i++) { const f = i / nr; R.push(Array.from({ length: sg + 1 }, (_, j) => { const a = (j % sg) / sg * TAU, r = f * .051, x = Math.cos(a) * r, z = Math.sin(a) * r, l = n3(x * 75 + 9, z * 75 + 9, 3), y = .066 + .02 * (1 - f * f) + (l - .5) * .018 * (1 - f ** 4); return { p: [x, y, z], uv: uvIn(T.pea, .5 + x * 9, .5 + z * 9), c: C(0xffffff).multiplyScalar(.72 + l * .5) }; })); } g.push(grid(R, { loop: true }));
    if (!far) for (let i = 0; i < 11; i++) { const a = i * 2.4 + .4, r = .008 + Math.sqrt(i / 11) * .034, s = .0085 + H(i, 80) * .002, b = tiled(k.paint(new THREE.IcosahedronGeometry(s, i % 3 ? 0 : 1), 0xffffff), 'pea', (x, y, z) => [.5 + x * 20, .5 + z * 20]); b.computeVertexNormals(); const nn = b.attributes.normal, pp = b.attributes.position; for (let q = 0; q < pp.count; q++) { const v = V(pp.getX(q), pp.getY(q), pp.getZ(q)).normalize(); nn.setXYZ(q, v.x, v.y, v.z); } g.push(k.put(b, { at: [Math.cos(a) * r, .0705 + .02 * (1 - (r / .051) ** 2), Math.sin(a) * r], scale: [1, .8, 1] })); }
    food.push(...k.put(g, tilt)); }

  // ---- half a lemon leaning on the fish
  { const sg = far ? 10 : 20, r = .045, pts = [[0, -.054], [.006, -.0525], [.0095, -.045], [.027, -.035], [.04, -.018], [r, 0]].filter((_, i) => !far || i % 2), g = [tiled(k.lathe(pts, 0xffffff, sg), 'peel', (x, y, z) => [.5 + Math.atan2(z, x) / 6.4, .5 + y * 9]), tiled(k.paint(new THREE.CircleGeometry(r, sg).rotateX(-Math.PI / 2), 0xffffff), 'lemon', (x, y, z) => [.5 + x / r / 2, .5 - z / r / 2])]; food.push(...k.put(g, { at: [lem[0], .117, lem[1]], rot: [.86, 0, .1] })); }

  // ---- wooden chip fork, stabbed into the fish
  { const L = .172, half = [[.0038, .056], [.0075, 0], [.0125, .008], [.0165, .055], [.0145, .078], [.0085, .098], [.0085, .115], [.0125, .15], [.0105, .165], [.005, L]], o = [...half, ...half.slice().reverse().map(([x, y]) => [-x, y])], g = tiled(k.plate(o, .006, 0xe9c78e, [], far ? 0 : .0013), 'wood', (x, y) => [y / L, .5 + x * 20]); food.push(k.put(g, { at: [-.052, .136, .01], rot: [-.26, .2, .34], scale: [1.35, 1.05, 1.2] })); }

  // ---- crisp bits of batter that fell off
  if (!far) for (let i = 0; i < 9; i++) { const a = i * 2.1 + .5, x = Math.cos(a) * .185, z = Math.sin(a) * .137; if (Math.hypot(x - pot[0], z - pot[1]) < .07) continue; const b = tiled(k.paint(new THREE.IcosahedronGeometry(.007 + H(i, 90) * .005, 0), 0xffffff), 'batter', (p, q, r) => [.3 + H(i, 91) * .4 + p * 8, .5 + r * 8]); food.push(k.put(b, { at: [x, .026 + H(i, 92) * .01, z], rot: [i, i * 2, 0], scale: [1.4, .7, 1] })); }

  // the food gives off a little light of its own, so it stays appetising in shadow
  const finish = (list, art, key, o) => { const d = k.decal(k.put(k.merge(list), { rot: [0, Math.PI, 0] }), 1024, 1024, art, { key, rough: o.rough }), m = d.mat; if (!m.vertexColors) { m.vertexColors = true; m.polygonOffset = false; m.bumpMap = m.map; m.bumpScale = o.bump; m.userData.noShadow = false; if (o.double) m.side = THREE.DoubleSide; m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += diffuseColor.rgb * ${o.lift};`); }; m.customProgramCacheKey = () => 'fc' + o.lift; m.needsUpdate = true; } return d; };
  return { extra: [finish(paper, paperArt(k), 'fish-chips-paper', { rough: .85, bump: .6, double: true, lift: '.05' }), finish(food, foodArt(k), 'fish-chips-food', { rough: .46, bump: 2, lift: '.16' })] };
}
