// Thames sailing barge under full sail, wind on the starboard side. y=0 is the waterline, bow to -z, port is -x.
export const meta = {
  id: 'sailing_barge', name: 'Thames sailing barge',
  about: 'With leeboards in place of a deep keel, a flat-bottomed Thames barge could be sailed by just a man and a boy.',
  kind: 'boat', demo: { speed: 1 },
};
const ZB = -12.8, ZS = 12.9, BOT = -.9, MZ = -6, MIZ = 8.9;
const { sin, cos, PI, max, min, abs, floor } = Math;
const mix = (a, b, t) => a + (b - a) * t, sat = t => max(0, min(1, t));

// ---------- hull lines
const T = z => (z - ZB) / (ZS - ZB);
const railY = t => 1.5 + (t < .5 ? 1.25 * (1 - t / .5) ** 2 : .8 * ((t - .5) / .5) ** 2);
const deckY = t => railY(t) - .5;
const beamTop = t => { const q = max(0, 1 - t / .27); return .09 + 2.81 * (1 - q ** 2.3) ** .62 - .7 * sat((t - .6) / .4) ** 2; };
const beamLow = t => { const q = max(0, 1 - t / .34); return .07 + 2.68 * (1 - q ** 1.9) ** .95 * (1 - .8 * sat((t - .72) / .28) ** 1.9); };
/** Point on the hull skin: t bow to stern, y height, side +1 starboard, out = push outward. */
const hull = (t, y, side = 1, out = 0) => { const s = sat((y - BOT) / (railY(t) - BOT)), a = beamLow(t) * (.9 + .1 * sat(s * 3)), x = mix(a, beamTop(t), s ** 1.25); return [side * (x + out), y, mix(ZB, ZS, t) + (1 - s) * .35 * max(0, 1 - t * 5) - (1 - s) * .75 * sat((t - .8) / .2) - out * max(0, 1 - t / .12) * .8]; };

// ---------- one painted sheet for sails, deck, lettering and flag: [x, y, w, h] in a 2048 square
const R = { main: [4, 4, 752, 1052], jib: [764, 4, 628, 1092], mizzen: [1400, 4, 252, 440], deck: [1660, 4, 384, 1532], top: [4, 1108, 752, 852], fore: [764, 1108, 480, 692], flag: [1256, 1108, 392, 196], stern: [1256, 1312, 392, 236], name: [1256, 1556, 392, 72], tarp: [1660, 1544, 384, 496], bob: [1256, 1636, 392, 90], wood: [1256, 1734, 392, 160] };
// Sails as flat patterns: s = metres aft of the origin z, y = height. Order: tack, clew, peak, throat.
const SAILS = {
  main: { z: MZ, p: [[.32, 2.95], [10, 3.55], [9.75, 16.95], [.32, 11.95]], foot: .35, leech: -.22, head: -.12, a: .17, tw: .1, belly: 1.35, step: .62, hue: '#a04c2e', n: [22, 24] },
  top: { z: MZ - .32, p: [[.24, 12.75], [9.95, 17.12], [.75, 23.9], [.2, 23.7]], foot: .05, leech: -.3, head: 0, a: .262, tw: .06, belly: .8, step: .62, hue: '#a8512f', n: [20, 20] },
  mizzen: { z: MIZ, p: [[.16, 3.75], [3.55, 3.9], [3.5, 9.3], [.16, 7.2]], foot: .1, leech: -.08, head: -.03, a: .2, tw: .08, belly: .42, step: .5, hue: '#99472b', n: [12, 14] },
  fore: { z: -12.45, p: [[.28, 3.35], [5.5, 3.45], [5.85, 11.5], [5.7, 11.55]], foot: .2, leech: -.18, head: 0, a: .2, tw: .06, belly: .5, step: .55, hue: '#a24e2e', n: [14, 18] },
  jib: { z: -17.45, p: [[.3, 4.75], [8.6, 5.3], [8.35, 18.75], [8.2, 18.8]], foot: .3, leech: -.45, head: 0, a: .24, tw: .08, belly: 1.1, step: .6, hue: '#ae6038', n: [16, 22] },
};
const flat = (S, u, v) => { const [t, c, p, h] = S.p, bu = 4 * u * (1 - u), bv = 4 * v * (1 - v); return [mix(mix(t[0], c[0], u), mix(h[0], p[0], u), v) + S.leech * bv * u * u, mix(mix(t[1], c[1], u), mix(h[1], p[1], u), v) + S.foot * bu * (1 - v) ** 2 + S.head * bu * v * v]; };
const box2 = S => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i <= 20; i++) for (const q of [[i / 20, 0], [i / 20, 1], [0, i / 20], [1, i / 20]]) { const [s, y] = flat(S, ...q); a = min(a, s); b = min(b, y); c = max(c, s); d = max(d, y); } return [a - .08, b - .08, c + .08, d + .08]; };
for (const S of Object.values(SAILS)) S.box = box2(S);
/** The sail in the air, sheeted out to port and full of wind. */
const aloft = (S, u, v) => {
  const [s, y] = flat(S, u, v), l = flat(S, 0, v)[0], d = s - l, a = S.a + S.tw * v, w = 1 - (1 - u) ** 1.5, full = S.belly * sin(PI * w) * (.35 + .65 * sin(PI * (.12 + .74 * v))) * min(1, d / 1.2 + .15);
  const rip = (.05 * sin(v * 34 + u * 4) * Math.exp(-u * 9) + .035 * sin(u * 26 + v * 3) * Math.exp(-(1 - v) * 7) + .03 * sin(u * 20) * Math.exp(-v * 7)) * min(1, S.belly * 1.4);
  const x = -sin(a) * d - full * cos(a) - rip; return [x, y, S.z + l + cos(a) * d - full * sin(a) * .5];
};

function paintSheet(k, c) {
  const H = k.hash; c.fillStyle = '#5b4a38'; c.fillRect(0, 0, 2048, 2048); let id = 0;
  for (const [n, S] of Object.entries(SAILS)) {
    id++; const [X, Y, W, h] = R[n], [a, b, e, f] = S.box, px = s => X + (s - a) / (e - a) * W, py = y => Y + (f - y) / (f - b) * h, m = W / (e - a);
    const edge = o => { c.beginPath(); for (let i = 0; i <= 80; i++) { const g = i / 20, q = g <= 1 ? [g, 0] : g <= 2 ? [1, g - 1] : g <= 3 ? [3 - g, 1] : [0, 4 - g], p = flat(S, ...q); c[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); } };
    c.save(); c.beginPath(); c.rect(X - 3, Y - 3, W + 6, h + 6); c.clip(); c.fillStyle = S.hue; c.fillRect(X - 3, Y - 3, W + 6, h + 6);
    // cloths run parallel to the leech, each dyed a little differently
    const N = Math.ceil((e - a) / S.step) + 2, lean = (S.p[1][0] - S.p[2][0]) * .8 * (h / (f - b)) / (h / (f - b)) * m;
    for (let i = 0; i < N; i++) { const x = px(a) + (i - 1) * S.step * m, r = H(i, id); c.fillStyle = r > .5 ? `rgba(255,170,105,${(r - .5) * .3})` : `rgba(30,6,0,${(.5 - r) * .42})`; c.fillRect(x, Y, S.step * m, h); }
    // tide marks, sun and the last coat of red ochre and oil
    for (let i = 0; i < 70; i++) { const x = X + H(i, id + 10) * W, y = Y + H(i, id + 20) * h, r = (.05 + H(i, id + 30) * .2) * W, g = c.createRadialGradient(0, 0, 0, 0, 0, r), q = H(i, id + 40) > .45; g.addColorStop(0, q ? 'rgba(40,10,2,.16)' : 'rgba(240,150,90,.13)'); g.addColorStop(1, 'rgba(120,50,20,0)'); c.save(); c.translate(x, y); c.scale(.55, 1.7); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); }
    for (let i = 0; i < 170; i++) { const x = X + H(i, id + 50) * W, y = Y + H(i, id + 60) * h; c.fillStyle = H(i, id + 70) > .5 ? 'rgba(35,8,0,.12)' : 'rgba(255,180,120,.09)'; c.fillRect(x, y, 1 + H(i, 3) * 3, 20 + H(i, 5) * 150); }
    for (let i = 0; i < N; i++) { const x = px(a) + (i - 1) * S.step * m; c.fillStyle = 'rgba(28,6,0,.5)'; c.fillRect(x - 2, Y, 2.4, h); c.fillStyle = 'rgba(255,190,140,.22)'; c.fillRect(x + .6, Y, 1.6, h); }
    // patches
    for (let i = 0; i < 3; i++) { const p = flat(S, .25 + H(i, id + 80) * .5, .15 + H(i, id + 90) * .55), w = (.35 + H(i, 8) * .4) * m; c.fillStyle = H(i, id) > .5 ? 'rgba(50,14,4,.16)' : 'rgba(230,130,80,.13)'; c.fillRect(px(p[0]), py(p[1]), w, w * 1.3); c.strokeStyle = 'rgba(25,5,0,.32)'; c.lineWidth = 1.3; c.strokeRect(px(p[0]), py(p[1]), w, w * 1.3); }
    // tabling, bolt rope, corner patches
    c.lineJoin = 'round'; edge(); c.strokeStyle = 'rgba(40,10,2,.42)'; c.lineWidth = .5 * m; c.stroke(); edge(); c.strokeStyle = 'rgba(20,5,0,.6)'; c.lineWidth = .52 * m; c.setLineDash([2, 5]); c.globalAlpha = .25; c.stroke(); c.setLineDash([]); c.globalAlpha = 1; edge(); c.strokeStyle = '#33170d'; c.lineWidth = .13 * m; c.stroke();
    for (const q of S.p) { c.fillStyle = 'rgba(38,10,2,.45)'; c.beginPath(); c.arc(px(q[0]), py(q[1]), .85 * m, 0, 7); c.fill(); }
    if (n === 'fore' || n === 'main') for (const v of n === 'fore' ? [.13, .24] : [.1]) { c.strokeStyle = 'rgba(30,8,0,.45)'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 20; i++) { const p = flat(S, i / 20, v); c[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1])); } c.stroke(); c.strokeStyle = '#c9ab82'; c.lineWidth = 2.6; const M = n === 'fore' ? 9 : 16; for (let i = 1; i < M; i++) { const p = flat(S, i / M, v); c.beginPath(); c.moveTo(px(p[0]), py(p[1])); c.lineTo(px(p[0]) + 2, py(p[1]) + .42 * m); c.stroke(); } }
    // her own badge on the topsail: a marigold
    if (n === 'top') { const x = px(3.05), y = py(17.35), r = 1.12 * m; c.save(); c.translate(x, y); c.globalAlpha = .88; c.fillStyle = '#eab04a'; for (let i = 0; i < 12; i++) { c.rotate(PI / 6); c.beginPath(); c.ellipse(0, -r * .66, r * .17, r * .36, 0, 0, 7); c.fill(); } c.fillStyle = '#7a3a12'; c.beginPath(); c.arc(0, 0, r * .28, 0, 7); c.fill(); c.globalAlpha = .28; c.fillStyle = '#5a2010'; for (let i = -3; i < 4; i++) c.fillRect(i * S.step * m * .5, -r, 1.6, r * 2); c.restore(); }
    c.restore();
  }
  const text = (s, x, y, size, fill, w) => { c.font = `700 ${size}px Georgia, 'Times New Roman', serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(60,34,4,.9)'; c.fillText(s, x + 2, y + 2.5, w); c.fillStyle = fill; c.fillText(s, x, y, w); };
  { const [X, Y, W, h] = R.deck, n = 30; for (let i = 0; i < n; i++) { const w = W / n; for (let j = 0; j < 7; j++) { const r = H(i, j + 200), y0 = Y + (j - H(i, 9)) * h / 6; c.fillStyle = `rgb(${150 + r * 34},${128 + r * 32},${96 + r * 28})`; c.fillRect(X + i * w, max(Y, y0), w + 1, min(h / 6 + 1, Y + h - max(Y, y0))); c.fillStyle = 'rgba(30,20,12,.7)'; if (y0 > Y) c.fillRect(X + i * w, y0, w, 2); } c.fillStyle = 'rgba(24,18,14,.75)'; c.fillRect(X + i * w, Y, 1.8, h); } for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(50,34,20,${.05 + H(i, 301) * .1})`; c.beginPath(); c.ellipse(X + 20 + H(i, 302) * (W - 40), Y + 60 + H(i, 303) * (h - 120), 6 + H(i, 304) * 16, 14 + H(i, 305) * 50, 0, 0, 7); c.fill(); } }
  { const [X, Y, W, h] = R.stern, G = '#e2b04a'; c.fillStyle = '#15181a'; c.fillRect(X, Y, W, h); c.fillStyle = '#17405a'; c.fillRect(X, Y + h * .1, W, h * .5); c.fillStyle = G; c.fillRect(X, Y + h * .1, W, 4); c.fillRect(X, Y + h * .59, W, 4); text('MARIGOLD', X + W / 2, Y + h * .27, 50, '#f3d68c', W * .74); text('LONDON', X + W / 2, Y + h * .475, 32, '#f3d68c', W * .32); c.strokeStyle = G; c.lineCap = 'round'; for (const s of [-1, 1]) { c.save(); c.translate(X + W / 2 + s * W * .235, Y + h * .475); c.scale(s * .8, .8); c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .28, r = 3 + i * .4; c[i ? 'lineTo' : 'moveTo'](cos(a) * r + 14, sin(a) * r); } c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(-2, 14); c.quadraticCurveTo(-26, 20, -34, 2); c.stroke(); c.restore(); } }
  { const [X, Y, W, h] = R.name; c.fillStyle = '#17405a'; c.fillRect(X, Y, W, h); c.strokeStyle = '#e2b04a'; c.lineWidth = 4; c.strokeRect(X + 5, Y + 5, W - 10, h - 10); text('MARIGOLD', X + W / 2, Y + h / 2 + 2, 52, '#f3d68c', W * .84); }
  { const [X, Y, W, h] = R.tarp; c.fillStyle = '#39443a'; c.fillRect(X, Y, W, h); for (let i = 0; i < 60; i++) { c.fillStyle = H(i, 400) > .5 ? 'rgba(160,170,140,.08)' : 'rgba(10,14,8,.14)'; c.beginPath(); c.ellipse(X + 30 + H(i, 401) * (W - 60), Y + 40 + H(i, 402) * (h - 80), 8 + H(i, 403) * 24, 14 + H(i, 404) * 34, 0, 0, 7); c.fill(); } c.fillStyle = 'rgba(8,12,8,.55)'; for (let i = 1; i < 7; i++) c.fillRect(X, Y + i * h / 7, W, 2.5); c.fillStyle = 'rgba(190,200,170,.16)'; for (let i = 1; i < 7; i++) c.fillRect(X, Y + i * h / 7 + 3, W, 3); }
  { const [X, Y, W, h] = R.flag; c.fillStyle = '#a81a24'; c.fillRect(X, Y, W, h); c.save(); c.beginPath(); c.rect(X, Y, W / 2, h / 2); c.clip(); c.translate(X, Y); const w = W / 2, v = h / 2; c.fillStyle = '#16264f'; c.fillRect(0, 0, w, v); const L = (x0, y0, x1, y1, t, q) => { c.strokeStyle = q; c.lineWidth = t; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }; L(0, 0, w, v, 20, '#ece7da'); L(w, 0, 0, v, 20, '#ece7da'); L(0, 0, w, v, 7, '#b5202a'); L(w, 0, 0, v, 7, '#b5202a'); L(w / 2, 0, w / 2, v, 33, '#ece7da'); L(0, v / 2, w, v / 2, 33, '#ece7da'); L(w / 2, 0, w / 2, v, 19, '#b5202a'); L(0, v / 2, w, v / 2, 19, '#b5202a'); c.restore(); }
  { const [X, Y, W, h] = R.bob; c.fillStyle = '#1b4a6b'; c.fillRect(X, Y, W, h); c.fillStyle = '#e8b53c'; c.fillRect(X, Y, W * .36, h); }
}

export function build(k, detail) {
  const far = detail > 0, q = (a, b) => far ? b : a, P = { paint: [], matte: [], metal: [], gold: [], glow: [], window: [], cloth: [] }, sheet = [];
  const WOOD = 0x86623e, PALE = 0xa98a5e, BLACK = 0x15171a, IRON = 0x34383b, TAR = 0x211c18, HEMP = 0x8a744f, CREAM = 0xc8c0a6;
  const rb = (w, h, d, e, ...p) => far || max(w, h, d) < .92 ? k.box(w, h, d, ...p) : k.rbox(w, h, d, e, ...p);
  const line = (a, b, r = .025, c = TAR, seg = q(4, 3)) => P.matte.push(k.rod(a, b, r, c, r, seg));
  const sk = (rows, hex, flip, o) => k.skin(flip ? rows.map(r => [...r].reverse()) : rows, hex, o);
  const grid = (n, m, f) => Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => f(j / m, i / n)));
  /** A skin that shows a piece of the painted sheet; uv(u, v) gives 0..1 inside the piece, y up. */
  const shown = (name, n, m, f, uv = (u, v) => [u, v]) => {
    const rows = grid(n, m, f), g = k.skin(rows, 0xffffff), [X, Y, W, H] = R[name], a = new Float32Array(g.attributes.position.count * 2); let o = 0;
    const put = (i, j) => { const [u, v] = uv(j / m, i / n); a[o++] = (X + u * W) / 2048; a[o++] = 1 - (Y + (1 - v) * H) / 2048; };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { put(i, j); put(i, j + 1); put(i + 1, j); put(i, j + 1); put(i + 1, j + 1); put(i + 1, j); }
    g.setAttribute('uv', new k.THREE.BufferAttribute(a, 2)); sheet.push(g); return g;
  };

  // ---------- hull
  const NT = q(42, 18), tt = u => u ** 1.45, both = f => { for (const s of [1, -1]) f(s); };
  const band = (y0, y1, hex, n, slot, o0 = 0, o1 = o0) => both(s => { const g = sk(grid(n, NT, (u, v) => { const t = tt(u), a = y0(t), b = y1(t); return hull(t, mix(a, b, v), s, mix(o0, o1, v)); }), hex, s > 0); slot.push(g); return g; });
  const stain = (g, f) => k.shade(g, f), n0 = P.matte.length + 2;
  band(() => BOT, () => .13, 0x5a2a22, q(3, 1), P.matte);
  band(() => .13, t => railY(t), BLACK, q(6, 2), P.matte);
  for (const g of P.matte.slice(n0)) stain(g, (x, y, z, c) => { const w = sat((.75 - y) / .62); if (w > 0) { c.r += .022 * w; c.g += .023 * w; c.b += .014 * w; } const r = k.hash(floor(z * 1.7), 7); if (r > .8) c.r += .006; });
  // rubbing strake, white line and rail cap
  const strip = (y0, y1, out, hex, slot) => both(s => { slot.push(sk(grid(1, NT, (u, v) => { const t = tt(u); return hull(t, mix(y0(t), y1(t), v), s, out); }), hex, s > 0)); if (!far) for (const [y, f] of [[y0, 0], [y1, 1]]) slot.push(sk(grid(1, NT, (u, v) => { const t = tt(u); return hull(t, y(t), s, (f ? 1 - v : v) * out); }), hex, s > 0)); });
  strip(t => deckY(t) - .14, t => deckY(t) + .08, .07, 0x1d2022, P.matte);
  strip(t => railY(t) - .2, t => railY(t) - .155, .012, 0xe0d8c0, P.paint);
  both(s => {
    const cap = (o0, o1, y0, y1) => sk(grid(1, NT, (u, v) => { const t = tt(u), p = hull(t, railY(t), 1, mix(o0, o1, v)); return [s * max(.0, p[0]), p[1] + mix(y0, y1, v), p[2]]; }), WOOD, s > 0);
    P.matte.push(cap(.07, .07, -.02, .06), cap(.07, -.16, .06, .06), cap(-.16, -.16, .06, -.02));
    P.paint.push(sk(grid(1, NT, (u, v) => { const t = tt(u), p = hull(t, mix(deckY(t), railY(t), v), 1, -.09); return [s * max(0, p[0]), p[1], p[2]]; }), CREAM, s < 0));
  });
  // deck
  const zAt = t => mix(ZB, ZS, t);
  shown('deck', q(26, 10), q(6, 2), (u, v) => { const t = v ** 1.3, p = hull(t, deckY(t), 1, -.08), w = max(0, p[0]); return [mix(-w, w, u), deckY(t) + .09 * (1 - (2 * u - 1) ** 2) * min(1, w), p[2]]; }, (u, v) => { const t = v ** 1.3, w = max(0, hull(t, deckY(t), 1, -.08)[0]); return [.5 + (u - .5) * w / 2.9, 1 - t]; }); { const g = sheet[sheet.length - 1], a = g.attributes; if (a.normal.getY(0) < 0) flipG(k, g); }
  P.matte.push(sk(grid(q(12, 6), 1, (u, v) => { const p = hull(v ** 1.3, deckY(v ** 1.3) - .04, 1, -.05), w = max(0, p[0]); return [mix(-w, w, u), p[1], p[2]]; }), 0x8d7a5e, 1));
  // stem, transom, sternpost, rudder
  P.matte.push(k.put(k.box(.2, 3.75, .3, BLACK, 0, 0, 0), { at: [0, .98, ZB + .13], rot: [-.095, 0, 0] })); P.metal.push(k.box(.215, 2.6, .05, IRON, 0, 1.35, ZB - .055, -.095));
  { const y0 = -.7, y1 = railY(1); shown('stern', q(8, 4), 2, (u, v) => { const p = hull(1, mix(.02, y1, v)); return [mix(-p[0], p[0], u), p[1], p[2] + .005]; }, (u, v) => { const p = hull(1, mix(.02, y1, v))[0] / 2.25; return [.5 + (u - .5) * p, v]; }); P.matte.push(sk(grid(2, 1, (u, v) => { const p = hull(1, mix(y0, .02, v)); return [mix(-p[0], p[0], u), p[1], p[2]]; }), 0x5a2a22)); }
  P.paint.push(k.put(sk(grid(1, 1, (u, v) => { const y = mix(deckY(1) - .06, railY(1), v), w = hull(1, y)[0] - .06; return [mix(w, -w, u), y, 0]; }), CREAM), { at: [0, 0, ZS - .14] }));
  P.matte.push(k.box(hull(1, railY(1))[0] * 2 + .14, .09, .26, WOOD, 0, railY(1) + .03, ZS - .05));
  P.matte.push(k.put(k.plate([[0, -.8], [1.35, -.8], [1.5, -.2], [1.32, .35], [.75, .62], [0, .72]], .13, BLACK, [], q(.02, 0)), { rot: [0, -PI / 2, 0], at: [0, 0, 12.45] })); P.matte.push(k.box(.2, 1.6, .22, 0x2b2420, 0, .1, 12.45));
  if (!far) for (const y of [-.05, .4]) P.metal.push(k.box(.17, .07, 1.1, IRON, 0, y, 13.0));
  // painted name on each bow
  both(s => shown('name', 1, q(12, 4), (u, v) => { const w = s > 0 ? 1 - u : u, t = mix(.075, .21, w); return hull(t, mix(deckY(t) + .1, railY(t) - .23, v), s, .016); }));

  // ---------- leeboards: the lee (port) one is down
  const lee = [[-.32, -.24], [.1, -.36], [2.2, -.72], [4.2, -1.18], [5.1, -1.2], [5.55, -.8], [5.72, -.1], [5.6, .5], [5.2, .78], [2.6, .52], [.1, .3], [-.3, .22]];
  both(s => {
    const g = [k.plate(lee, .11, 0x2a211b, [], q(.02, 0))], iron = [];
    if (!far) for (const f of [-1, 1]) { for (const [a, b] of [[[.2, -.22], [5.55, -.62]], [[.2, -.05], [5.65, -.18]], [[.2, .12], [5.6, .26]]]) g.push(k.rod([a[0], a[1], f * .055], [b[0], b[1], f * .055], .012, 0x0e0c0b, .012, 3)); }
    for (const [x, lo, hi] of [[.05, -.34, .28], [1.6, -.6, .41], [3.3, -.96, .58], [4.9, -1.18, .72]]) iron.push(k.box(.12, hi - lo, .14, 0x4b4a47, x, (lo + hi) / 2, 0)); iron.push(k.cyl(.13, .13, .2, 0x55544f, 10, 0, 0, 0, PI / 2));
    const pose = { at: [s * 3.1, 1.42, -2.7], rot: [0, 0, 0] }, down = s < 0 ? -.52 : -.02, turn = a => k.put(k.put(a, { rot: [0, 0, down] }), { rot: [0, -PI / 2, 0], at: pose.at }); P.matte.push(...turn(g)); P.metal.push(...turn(iron));
    const tip = [s * 3.1, 1.42 + sin(down) * 5.4 + .5 * cos(down), -2.7 + cos(down) * 5.4]; line(tip, [s * 2.86, railY(T(6.2)), 6.2], .03, IRON); P.matte.push(rb(.3, .28, 1.0, .05, 0x2a211b, s * 2.93, 1.47, -2.7));
  });

  // ---------- spars
  const dM = deckY(T(MZ)), dZ = deckY(T(MIZ)), sg = q(12, 6);
  P.matte.push(k.rod([0, dM, MZ], [0, 13.7, MZ], .21, PALE, .16, sg), k.rod([0, 11.7, MZ - .36], [0, 24.6, MZ - .36], .12, PALE, .065, sg)); P.paint.push(k.cyl(.172, .178, 1.5, 0xe4dfd0, sg, 0, 12.6, MZ), k.cyl(.075, .085, 1.1, 0xe4dfd0, sg, 0, 24.1, MZ - .36));
  P.metal.push(rb(.34, .16, .82, .04, IRON, 0, 11.85, MZ - .18), rb(.3, .14, .76, .04, IRON, 0, 13.45, MZ - .18), k.box(.62, dM + .1, .7, IRON, 0, dM + .4, MZ - .02)); P.gold.push(k.paint(new k.THREE.SphereGeometry(.11, 8, 6), 0xd6a53c, 0, 24.72, MZ - .36));
  const pk = aloft(SAILS.main, 1, 1), spritA = [.36, 3.0, MZ + .08], spritB = [pk[0] + .14, pk[1] + .42, pk[2] + .16]; const at = f => spritA.map((v, i) => mix(v, spritB[i], f));
  P.matte.push(k.rod(at(0), at(.45), .13, WOOD, .175, sg), k.rod(at(.45), at(1), .175, WOOD, .09, sg)); P.paint.push(k.rod(at(.955), at(1.004), .106, 0xe4dfd0, .098, sg), k.rod(at(0), at(.05), .15, BLACK, .15, sg)); if (!far) for (const f of [.2, .45, .7, .9]) P.metal.push(k.rod(at(f), at(f + .008), .185 - abs(f - .45) * .1, IRON, .185 - abs(f - .45) * .1, 10));
  // bowsprit
  const bs0 = [0, 3.0, -10.2], bs1 = [0, 4.2, -17.75]; P.matte.push(k.rod(bs0, bs1, .17, WOOD, .1, sg)); P.paint.push(k.rod([0, 4.02, -16.6], [0, 4.206, -17.78], .125, 0xe4dfd0, .11, sg)); P.metal.push(k.box(.5, .12, .3, IRON, 0, 3.17, ZB - .05), k.box(.5, .12, .3, IRON, 0, 3.55, ZB - .05), k.box(.06, .5, .3, IRON, .22, 3.36, ZB - .05), k.box(.06, .5, .3, IRON, -.22, 3.36, ZB - .05));
  // mizzen
  const mp = aloft(SAILS.mizzen, 1, 1), mb = aloft(SAILS.mizzen, 1, 0); P.matte.push(k.rod([0, dZ, MIZ], [0, 8.3, MIZ], .12, PALE, .07, sg), k.rod([.18, 3.7, MIZ + .05], [mp[0] + .08, mp[1] + .22, mp[2] + .1], .075, WOOD, .05, q(8, 5)), k.rod([0, 3.5, MIZ + .1], [mb[0] * 1.14, 3.62, MIZ + (mb[2] - MIZ) * 1.14], .075, WOOD, .055, q(8, 5))); P.paint.push(k.cyl(.075, .08, .5, 0xe4dfd0, sg, 0, 8.1, MIZ)); P.gold.push(k.paint(new k.THREE.SphereGeometry(.08, 8, 6), 0xd6a53c, 0, 8.4, MIZ));

  // ---------- sails
  for (const [n, S] of Object.entries(SAILS)) { const [a, b, e, f] = S.box, m = q(1, .45); shown(n, Math.round(S.n[1] * m), Math.round(S.n[0] * m), (u, v) => aloft(S, u, v), (u, v) => { const [s, y] = flat(S, u, v); return [(s - a) / (e - a), (y - b) / (f - b)]; }); }
  // hoops and lacings
  if (!far) { for (let i = 0; i < 12; i++) P.matte.push(k.put(k.paint(new k.THREE.TorusGeometry(.2 - i * .006, .02, 3, 7), PALE), { rot: [PI / 2, 0, 0], at: [0, 13.9 + i * .85, MZ - .3] })); for (let i = 0; i < 11; i++) P.matte.push(k.put(k.paint(new k.THREE.TorusGeometry(.26, .02, 3, 7), HEMP), { rot: [PI / 2, 0, 0], at: [0, 3.5 + i * .8, MZ + .04] })); }

  // ---------- rigging
  const hd = [0, 12.35, MZ], th = [0, 23.95, MZ - .36], rail = (z, s, o = .1) => { const t = T(z), p = hull(t, railY(t), s, o); return [p[0], p[1], z]; };
  both(s => {
    const S = [-5.5, -4.65, -3.8].map(z => rail(z, s)), pt = (b, y) => { const f = (y - b[1]) / (hd[1] - b[1]); return b.map((v, i) => mix(v, hd[i], f)); };
    for (const b of S) { if (!far || b !== S[1]) line([b[0], b[1] + .55, b[2]], hd, .03); P.metal.push(k.rod([b[0], b[1] - .7, b[2]], [b[0], b[1] + .1, b[2]], .03, IRON, .03, 4)); if (!far) { for (const h of [.12, .55]) P.matte.push(k.cyl(.1, .1, .07, 0x2a211b, 8, b[0], b[1] + h, b[2], 0, 0, PI / 2)); for (const d of [-.05, 0, .05]) P.matte.push(k.rod([b[0], b[1] + .12, b[2] + d], [b[0], b[1] + .55, b[2] + d], .011, HEMP, .011, 3)); } }
    if (!far) for (let i = 0; i < 17; i++) { const y = 2.75 + i * .47; P.matte.push(k.rod(pt(S[0], y), pt(S[1], y), .013, HEMP, .013, 3), k.rod(pt(S[1], y), pt(S[2], y), .013, HEMP, .013, 3)); }
    // crosstrees and topmast stays
    const ct = [s * 1.45, 12.5, MZ + .1]; P.matte.push(k.rod([0, 12.3, MZ], ct, .06, PALE, .04, 6)); line(ct, th, .02); line(ct, rail(-4.9, s, .1), .02); line(rail(-1.6, s, .05), th, .018);
    // vangs from the sprit end, steadying it to each quarter
    const vb = at(.985), v1 = rail(6.9, s, 0); line(vb, v1, .024, HEMP); const vm = vb.map((v, i) => mix(v, v1[i], .8)); P.matte.push(rb(.14, .24, .14, .04, 0x2a211b, ...vm));
    line([0, 8.0, MIZ], rail(9.7, s, 0), .022); line([0, 8.0, MIZ], rail(8.5, s, 0), .022);
    // sidelights on their boards in the rigging
    const l = pt(S[1], 3.45), hue = s < 0 ? 0x5e1414 : 0x123f2a; P.paint.push(k.box(.05, .3, .6, hue, l[0] - s * .02, l[1], l[2] + .1)); if (!far) P.metal.push(k.cyl(.09, .09, .05, IRON, 10, l[0] + s * .11, l[1] + .13, l[2] - .05), k.cyl(.09, .1, .05, IRON, 10, l[0] + s * .11, l[1] - .13, l[2] - .05)); P.glow.push(k.cyl(.075, .075, .22, s < 0 ? 0xff2a20 : 0x22e08a, 10, l[0] + s * .11, l[1], l[2] - .05));
  });
  line([0, railY(0) + .1, ZB + .1], [0, 12.2, MZ - .3], .032); line([0, 4.2, -17.7], th, .024); line([0, 4.15, -17.6], [0, .55, ZB - .2], .03, IRON); both(s => line([0, 4.1, -17.5], hull(.06, railY(.06) - .3, s, .02), .02, IRON));
  line([0, 13.4, MZ + .1], at(.62), .028); line([0, 13.4, MZ + .1], at(.97), .022); line([0, 11.9, MZ], [.36, 3.2, MZ + .1], .02, IRON); line(th, spritB, .016);
  const cl = n => aloft(SAILS[n], 1, 0), mc = cl('main'), hz = deckY(T(5)) + .55; both(s => P.metal.push(k.rod([s * 2.35, hz - .5, 5], [s * 2.3, hz, 5], .05, IRON, .05, 6))); P.matte.push(k.rod([-2.4, hz, 5], [2.4, hz, 5], .085, WOOD, .085, 8));
  { const a = [mc[0], hz + .16, 5]; line(mc, a, .03, HEMP); line([mc[0] + .1, mc[1], mc[2]], [a[0] + .14, a[1], a[2]], .03, HEMP); P.matte.push(rb(.22, .34, .2, .06, 0x3a2a1c, mc[0] + .05, mc[1] - .16, mc[2] + .02), rb(.22, .32, .2, .06, 0x3a2a1c, a[0] + .05, a[1] + .06, a[2])); }
  { const f = cl('fore'), j = cl('jib'), hy = deckY(T(-7.1)) + .5; P.matte.push(k.rod([-2.3, hy, -7.15], [2.3, hy, -7.15], .07, WOOD, .07, 8)); line(f, [f[0], hy, -7.15], .028, HEMP); line(j, rail(-3.2, -1, -.1), .024, HEMP); line(mb, [mb[0] * .5, railY(1), ZS - .1], .024, HEMP); }
  // brails: lines that gather the mainsail up to the mast, lying across the lee side
  if (!far) for (const [v, u1, h] of [[.12, .98, .86], [.42, .98, .93], [.72, .98, .98]]) { const pts = []; for (let i = 0; i <= 10; i++) { const u = mix(u1, .02, i / 10), p = aloft(SAILS.main, u, mix(v, h, i / 10)); pts.push([p[0] - .035, p[1], p[2]]); } P.matte.push(k.tube(pts, .018, 0x3b2416, 16, 4)); }

  // ---------- on deck
  const dk = (z, x = 0) => deckY(T(z)) + .07 * (1 - (x / 2.8) ** 2);
  { const z0 = -3.7, z1 = 4.1, w = 3.3, y0 = 1.0, yt = z => 1.5 + .0 * z; P.matte.push(k.box(w + .1, .7, z1 - z0, 0x4a3a2a, 0, 1.18, (z0 + z1) / 2)); const g = shown('tarp', q(8, 3), q(6, 2), (u, v) => { const a = (u - .5) * 2, e = max(abs(a) > .99 ? 1 : 0, v < .01 || v > .99 ? 1 : 0); return [a * (w / 2 + .1), 1.72 - .17 * a * a - e * .2 + .02 * sin(v * 24), mix(z1 + .08, z0 - .08, v)]; }); if (!far) { for (let i = 0; i < 6; i++) both(s => P.matte.push(k.box(.06, .1, .22, PALE, s * (w / 2 + .12), 1.32, z0 + .7 + i * 1.28))); both(s => P.metal.push(k.box(.035, .06, z1 - z0, IRON, s * (w / 2 + .09), 1.32, (z0 + z1) / 2))); } }
  { const y = dk(-8.4); P.matte.push(k.box(1.5, .42, 1.2, 0x4a3a2a, 0, y + .15, -8.4), rb(1.6, .07, 1.3, .02, 0x4c5a4c, 0, y + .39, -8.4)); }
  // windlass and bitts
  { const y = dk(-10.4); both(s => P.matte.push(k.box(.16, 1.05, .34, 0x4b3420, s * .78, y + .5, -10.4), k.cyl(.17, .2, .45, 0x6b4c2c, 8, s * 1.08, y + .55, -10.4, 0, 0, PI / 2))); P.matte.push(k.cyl(.23, .23, 1.44, 0x6b4c2c, 8, 0, y + .55, -10.4, 0, 0, PI / 2), k.box(.24, 1.35, .24, 0x4b3420, .0, y + .62, -9.95)); if (!far) { for (const x of [-.35, .35]) P.metal.push(k.cyl(.26, .26, .09, IRON, 12, x, y + .55, -10.4, 0, 0, PI / 2)); for (let i = 0; i < 7; i++) P.metal.push(k.put(k.paint(new k.THREE.TorusGeometry(.055, .018, 4, 8), IRON), { rot: [i % 2 ? PI / 2 : 0, PI / 2, 0], at: [-.35, y + .62 + i * .04, -10.65 - i * .1] })); } }
  // anchor at the port bow, catted ready
  { const p = hull(.045, railY(.045) - .2, 1, .16), A = [k.rod([0, 0, 0], [0, -1.35, 0], .045, IRON, .055, 6), k.rod([-.5, -.1, 0], [.5, -.1, 0], .035, IRON, .035, 6), k.put(k.tube([[0, -1.05, -.52], [0, -1.25, -.33], [0, -1.36, 0], [0, -1.25, .33], [0, -1.05, .52]], .05, IRON, 10, 5), {}), k.box(.2, .22, .04, IRON, 0, -1.07, .5, .6), k.box(.2, .22, .04, IRON, 0, -1.07, -.5, -.6)]; k.put(A, { rot: [0, -.95, .08], at: [p[0] + .12, p[1] + .05, p[2] + .05] }); P.metal.push(...A); P.matte.push(k.rod([p[0] * .55, railY(.045) + .12, p[2] + .2], [p[0] + .2, railY(.045) + .2, p[2] - .02], .065, WOOD, .06, 6)); line([p[0] + .12, p[1] + .05, p[2] + .05], [p[0] + .15, railY(.045) + .18, p[2]], .02, IRON); }
  // winches: mast case, leeboard crabs
  const crab = (x, z, r = 0) => { const y = dk(z, x), g = [k.cyl(.12, .12, .55, 0x5d6063, 8, 0, .45, 0, 0, 0, PI / 2), k.cyl(.27, .27, .05, IRON, 14, .3, .45, 0, 0, 0, PI / 2), k.box(.05, .7, .3, 0x3a3f42, -.36, .33, 0), k.box(.05, .7, .3, 0x3a3f42, .36, .33, 0), k.rod([.4, .45, 0], [.4, .8, .1], .02, IRON, .02, 5), k.rod([.4, .8, .1], [.62, .8, .1], .02, IRON, .02, 5)]; P.metal.push(...k.put(g, { rot: [0, r, 0], at: [x, y, z] })); };
  if (!far) { crab(0, MZ + .75); crab(1.75, 6.4, PI / 2); crab(-1.75, 6.4, -PI / 2); }
  // cabin top with skylight, companion
  { const z = 7.1, y = dk(z); P.paint.push(rb(2.3, .5, 1.7, .04, CREAM, 0, y + .22, z)); P.matte.push(rb(2.44, .07, 1.84, .03, 0x6f4a28, 0, y + .5, z)); P.matte.push(k.put(k.roof(1.0, .9, .3, 0x6f4a28), { at: [.35, y + .53, z] })); both(s => { P.window.push(k.box(.8, .02, .4, 0x9fb0b0, .35, y + .7, z + s * .235, s * .588)); }); P.paint.push(rb(.7, .95, .8, .04, 0x6f4a28, -.7, y + .7, z + .3)); P.metal.push(k.cyl(.07, .07, .8, IRON, 8, .95, y + .9, z - .55), k.cyl(.11, .11, .1, IRON, 8, .95, y + 1.32, z - .55)); both(s => P.window.push(k.box(.02, .2, .5, 0x9fb0b0, s * 1.155, y + .26, z))); }
  // steering wheel on its gearbox
  { const z = 11.15, y = dk(z), wy = y + .88; P.matte.push(rb(.5, .7, .9, .06, 0x6f4a28, 0, y + .32, z + .55)); P.metal.push(k.cyl(.05, .05, .6, 0xa8863c, 8, 0, wy, z + .15, PI / 2)); P.matte.push(k.paint(new k.THREE.TorusGeometry(.5, .04, 5, q(20, 10)), 0x7a4d26, 0, wy, z - .12)); for (let i = 0; i < 4; i++) P.matte.push(k.cyl(.022, .022, 1.34, 0x7a4d26, 6, 0, wy, z - .12, 0, 0, i * PI / 4 + .2)); P.gold.push(k.cyl(.09, .09, .12, 0xc8973a, 12, 0, wy, z - .12, PI / 2)); }
  // barge boat on the hatch
  { const L = 3.7, sec = (u, v, o) => { const e = 1 - (1 - min(1, u / .42)) ** 2, st = 1 - .32 * sat((u - .5) / .5) ** 2, w = (.72 * e * st + .02) * (v ** .45) - o, sh = .62 + .2 * (2 * u - 1) ** 2; return [max(0, w), mix(.12 * (1 - e), sh, v) + (v < .5 ? o * .6 : 0), (u - .5) * L]; }, B = [];
    both(s => { const f = o => (u, v) => { const p = sec(u, v, o); return [s * p[0], p[1], p[2]]; }; const m = q(12, 6), pt = (a, b, hex, o, fl) => sk(grid(q(3, 1), m, (u, v) => f(o)(u, mix(a, b, v))), hex, fl); B.push(pt(0, .8, 0xd8d3c4, 0, s > 0), pt(.8, 1, 0x1d4c66, 0, s > 0), pt(0, 1, 0x8a6238, .035, s < 0)); B.push(sk(grid(1, m, (u, v) => f(v * .035)(u, 1)), 0x6f4a28, s > 0)); });
    const w = sec(1, 1, 0); B.push(k.plate([[-w[0], w[1]], [-w[0] * .85, .35], [-.1, .12], [.1, .12], [w[0] * .85, .35], [w[0], w[1]]].reverse(), .04, 0x8a6238, []).translate(0, 0, L / 2)); if (!far) for (const u of [.33, .55, .8]) { const p = sec(u, .75, .03); B.push(k.box(p[0] * 1.72, .035, .22, 0xa57a48, 0, .46, p[2])); } B.push(k.rod([-.2, .52, -1.0], [-.25, .55, 1.5], .025, PALE, .025, 5), k.rod([.25, .52, -.9], [.2, .55, 1.6], .025, PALE, .025, 5)); P.paint.push(...k.put(B, { at: [.62, 1.64, .6], rot: [0, .05, 0] })); if (!far) for (const z of [-.6, 1.8]) P.matte.push(k.box(1.1, .14, .1, 0x5b4128, .62, 1.7, z)); }
  // coils, barrel, fenders
  if (!far) { const coil = (x, y, z) => { for (let i = 0; i < 3; i++) P.matte.push(k.put(k.paint(new k.THREE.TorusGeometry(.24 - i * .03, .035, 4, 11), HEMP), { rot: [PI / 2, 0, 0], at: [x, y + .04 + i * .055, z] })); }; coil(1.6, dk(-9, 1.6), -9); coil(-1.7, dk(9.6, 1.7), 9.6); coil(-1.1, 1.62, -2.6); P.matte.push(k.lathe([[.01, 0], [.24, 0], [.3, .38], [.24, .76], [.01, .76]], 0x6b4a2a, 12, -1.9, dk(-7.9, 1.9), -7.9)); for (const y of [.15, .58]) P.metal.push(k.cyl(.275, .275, .05, IRON, 12, -1.9, dk(-7.9, 1.9) + y, -7.9)); P.paint.push(k.put(k.paint(new k.THREE.TorusGeometry(.3, .075, 6, 16), 0xe6e0d2), { at: [1.21, dk(7.1) + .75, 7.9], rot: [0, 0, 0] })); }
  // riding light and cabin lantern
  P.metal.push(k.cyl(.1, .12, .06, IRON, 8, 0, 3.32, MIZ - .2), k.cyl(.02, .11, .08, IRON, 8, 0, 3.62, MIZ - .2)); P.glow.push(k.cyl(.085, .085, .25, 0xffc070, 8, 0, 3.46, MIZ - .2));

  // ---------- skipper, mate and the ship's dog
  if (!far) {
    const man = (x, y, z, yaw, o) => { const c = [], sh = 1.42, S = 0xc79a7c; for (const s of [-1, 1]) { c.push(k.rod([s * .1, .82, 0], [s * .12, .08, s * .05], .095, o.leg, .075, 8), rb(.11, .1, .27, .03, 0x1a1512, s * .12, .05, s * .05 - .05)); const e = o.hands[s < 0 ? 0 : 1], el = [s * .3, 1.12, mix(0, e[2], .35) + .04]; c.push(k.rod([s * .2, sh - .04, 0], el, .062, o.top, .055, 7), k.rod(el, e, .055, o.top, .042, 6), k.paint(new k.THREE.SphereGeometry(.062, 6, 4), o.top, ...el), k.paint(new k.THREE.SphereGeometry(.075, 6, 4), o.top, s * .2, sh - .045, 0), k.paint(new k.THREE.SphereGeometry(.05, 7, 5), S, ...e)); }
      c.push(k.body([{ at: [0, .78, 0], r: [.17, .12] }, { at: [0, 1.0, 0], r: [.18, .13] }, { at: [0, 1.28, 0], r: [.215, .135] }, { at: [0, sh, 0], r: [.19, .11] }, { at: [0, 1.5, 0], r: [.07, .07] }], o.top, 12), k.cyl(.055, .06, .1, S, 8, 0, 1.53, 0), k.cyl(.075, .11, .06, 0xa3262a, 9, 0, 1.485, -.01), k.paint(new k.THREE.SphereGeometry(.105, 10, 7), S, 0, 1.64, -.01), k.box(.03, .04, .03, S, 0, 1.63, -.12), k.cyl(.125, .112, .075, o.cap, 12, 0, 1.725, .005), k.box(.16, .015, .09, 0x14161a, 0, 1.69, -.12, .2)); if (o.beard) c.push(k.paint(new k.THREE.SphereGeometry(.085, 9, 7), 0xb9b4aa, 0, 1.585, -.045)); P.cloth.push(...k.put(c, { at: [x, y, z], rot: [0, yaw, 0] })); };
    man(.62, dk(11.05, .6), 11.0, 0, { leg: 0x3a3228, top: 0x4a6480, cap: 0x16181c, beard: 1, hands: [[-.36, 1.12, -.16], [.12, 1.02, -.3]] });
    man(-1.95, dk(-6.6, 1.9), -6.5, .5, { leg: 0x4a4334, top: 0x8c8672, cap: 0x5e2620, hands: [[-.16, 1.32, -.42], [.14, 1.12, -.4]] });
    const y = 1.7, W = 0xe2dccb, D = 0x6b4326, d = [k.body([{ at: [0, .27, .22], r: .06 }, { at: [0, .28, .16], r: .09 }, { at: [0, .3, -.06], r: .1 }, { at: [0, .38, -.17], r: .075 }, { at: [0, .45, -.21], r: .06 }], W, 9), k.paint(new k.THREE.SphereGeometry(.075, 9, 7), D, 0, .5, -.24), k.rod([0, .485, -.28], [0, .47, -.38], .042, W, .026, 7), k.box(.022, .02, .02, 0x111111, 0, .48, -.385), k.rod([0, .3, .24], [0, .44, .31], .02, W, .01, 5)]; for (const s of [-1, 1]) d.push(k.rod([s * .05, .24, -.13], [s * .05, 0, -.14], .026, W, .02, 6), k.rod([s * .055, .24, .17], [s * .055, 0, .19], .03, W, .02, 6), k.box(.03, .07, .04, D, s * .06, .56, -.22, 0, 0, -s * .5)); P.cloth.push(...k.put(d, { at: [-.75, y, -1.2], rot: [0, .5, 0], scale: 1.15 }));
  }

  // ensign on the mizzen sprit end, bob at the truck
  { const a = [mp[0] + .1, mp[1] + .3, mp[2] + .12]; line(a, [mb[0] * 1.13, 3.7, MIZ + (mb[2] - MIZ) * 1.13], .014, HEMP); shown('flag', q(5, 2), q(12, 4), (u, v) => { const l = u * 1.9; return [a[0] - .35 * l - .13 * sin(u * 8 + v) * u, a[1] - 1.25 + v * .95 - .12 * u * u, a[2] + .02 + l * .9]; }); }
  const flag = []; { const save = sheet.length; shown('bob', q(3, 1), q(12, 4), (u, v) => [.07 * sin(u * 9) * u, (v - .5) * .5 * (1 - u * .72) - .1 * u * u, .1 + u * 2.3]); flag.push(...sheet.splice(save)); }

  const o = { key: 'sailing-barge-sheet', rough: .9, double: 1 }, draw = c => paintSheet(k, c), d = k.decal(k.merge(sheet), 2048, 2048, draw, o), f = k.decal(flag[0], 2048, 2048, draw, o); d.mat.userData.noShadow = false; d.mat.polygonOffset = false; d.mat.shadowSide = k.THREE.DoubleSide;
  if (far) delete P.cloth;
  return { parts: P, extra: [d], joints: { bob: { at: [0, 24.45, MZ - .36], parts: { metal: k.rod([0, -.3, 0], [0, .3, 0], .012, IRON, .012, 4) }, extra: [f] } }, animate(J, t) { J.bob.rotation.y = -.45 + .16 * sin(t * 1.9) + .06 * sin(t * 5.3); J.bob.rotation.x = .05 * sin(t * 3.1); } };
}
function flipG(k, g) { for (const a of Object.values(g.attributes)) { const n = a.itemSize, A = a.array; for (let i = 0; i < a.count; i += 3) for (let j = 0; j < n; j++) { const p = (i + 1) * n + j, r = (i + 2) * n + j, t = A[p]; A[p] = A[r]; A[r] = t; } } g.computeVertexNormals(); }
