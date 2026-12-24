// Western Pumping Station, Grosvenor Road, 1875: engine house of channelled stone below and yellow stock brick above, under a round-shouldered roof of copper scales,
// with the 172 ft square chimney standing free behind it, the boiler house at the back and the old coal yard to the west.
export const meta = {
  id: 'western_pumping_station', name: 'Western Pumping Station',
  about: 'Since 1875 this palace has lifted Chelsea\'s sewage 18 feet, so that it can run downhill all the way to east London.',
  kind: 'landmark',
  at: [51.4860, -0.1482],
  replaces: [46736, 35593],
  solid: [[[-3.4, -3.4], [20.4, -3.4], [20.4, -15.4], [-3.4, -15.4]], [[-25.6, -1.9], [-9, -1.9], [-9, 11.6], [-25.6, 11.6]], [[-9.4, 16], [7.4, 16], [7.4, 16.5], [-9.4, 16.5]], [[11.5, 16], [28.4, 16], [28.4, 16.5], [11.5, 16.5]]],
};
const STONE = 0xada594, STONE2 = 0x9f9785, BRICK = 0x95886c, BRICK2 = 0x897d63, LEAD = 0x7d858a, PALE = 0xcdd0cc, IRON = 0x1a1d1e, FRAME = 0x191a18, SLATE = 0x5d6266, LAMP = 0xffe0ac;

export function build(k, detail) {
  const { THREE, box, plate, wallWith, archPts, prism, put, hash, decal, paint, lathe, skin, shade, cyl } = k, far = detail > 0, PI = Math.PI;
  const P = { brick: [], plain: [], roof: [], metal: [], matte: [], window: [], glow: [], paint: [] }, extra = [];
  const add = (slot, ...g) => { P[slot].push(...g.flat(5)); }, tone = (hex, i, j = 0, a = .08) => { const m = 1 + (hash(i, j) - .5) * a, f = s => Math.min(255, Math.round((hex >> s & 255) * m)); return f(16) << 16 | f(8) << 8 | f(0); };
  const W = 36.9, D = 15, X = 9.45, Z = 4.1, SP = 4.35;                       // engine house: size, middle, step between windows
  const YG = 5.05, YS = 6.8, YB = 12.6, YE = 14, RISE = 4.5, IN = 3.1;            // top of ground floor, sill line, top of brick, eaves, roof
  const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

  // ---------- one side of the engine house, drawn facing +z with its outer face at z = 0
  const side = (w, xs, { door = [], ry = 0, at, seed = 1, ground = true, blank = [] }) => {
    const out = (slot, ...g) => add(slot, put(g.flat(5), { rot: [0, ry, 0], at })), up = xs.map(x => ({ x, y: .02, w: 1.45, h: 3.55, rise: 'segment' }));
    if (far) out('brick', plate(rect(-w / 2, w / 2, YS, YB), .1, BRICK).translate(0, 0, -.05)); else out('brick', put(wallWith(w, YB - YS, .5, BRICK, up), { at: [0, YS, -.25] }));
    xs.forEach((x, i) => {
      const gz = far ? .03 : -.34; out('window', box(1.5, 3.5, .05, 0x2c3436, x, YS + 1.72, gz));
      if (far) { out('plain', plate(archPts(2.3, 4.05, 'segment', 4), .12, STONE, [archPts(1.45, 3.5, 'segment', 4).map(([a, b]) => [a, b + .02])]).translate(x, YS, .06)); return; }
      out('matte', box(1.5, .1, .1, FRAME, x, YS + 1.8, -.27), box(.09, 3.5, .12, FRAME, x - .69, YS + 1.75, -.27), box(.09, 3.5, .12, FRAME, x + .69, YS + 1.75, -.27), box(.035, 3.5, .06, FRAME, x, YS + 1.75, -.29), box(1.5, .12, .12, FRAME, x, YS + .07, -.27));
      out('plain', put(plate(archPts(2.2, 3.98, 'segment'), .26, tone(STONE, i, seed), [archPts(1.45, 3.55, 'segment').map(([a, b]) => [a, b + .02])]), { at: [x, YS, .05] }), put(plate(archPts(1.95, 3.86, 'segment'), .34, tone(STONE, i, seed + 1), [archPts(1.62, 3.66, 'segment').map(([a, b]) => [a, b + .02])]), { at: [x, YS, .05] }));
      const arc = archPts(2.62, 4.3, 'segment', 12).slice(2), hood = [...arc, ...arc.slice().reverse().map(([a, b]) => [a * .97, b - .2])]; out('plain', put(plate(hood, .5, STONE), { at: [x, YS, .1] }), box(.3, .34, .3, STONE2, x - 1.2, YS + 3.62, .1), box(.3, .34, .3, STONE2, x + 1.2, YS + 3.62, .1));
      out('plain', put(plate(rect(-.95, .95, 0, .42), .07, STONE2, [rect(-.86, .86, .08, .34)]), { at: [x, 6.05, .1] }));
    });
    if (!ground) { out('brick', plate(rect(-w / 2, w / 2, 0, YS), .1, BRICK2).translate(0, 0, -.05)); return; }
    // channelled ground floor
    const holes = [...xs.filter(x => !door.some(d => Math.abs(d.x - x) < d.w / 2 + .9) && !blank.some(b => x > b[0] && x < b[1])).map(x => ({ x, w: 1.5, y0: .9, y1: 4.55 })), ...door.map(d => ({ ...d, y0: .02, y1: 4.55, door: 1 }))].sort((a, b) => a.x - b.x);
    out('plain', put(plate(rect(-w / 2, w / 2, 0, YG), .5, 0xa9a394, far ? [] : holes.map(h => rect(h.x - h.w / 2, h.x + h.w / 2, h.y0, h.y1))), { at: [0, 0, -.3] }));
    if (far) out('plain', box(w, YG - .8, .06, STONE, 0, (YG + .8) / 2, -.02)); else for (let c = 0; c < 7; c++) { const y0 = .86 + c * .6, y1 = Math.min(YG, y0 + .555); let x = -w / 2; for (const h of [...holes, { x: w / 2 + 1, w: 2, y0: 0, y1: 99 }]) { const hit = y1 > h.y0 && y0 < h.y1; if (!hit) continue; const a = x, b = h.x - h.w / 2; if (b - a > .05) out('plain', box(b - a, y1 - y0, .12, tone(STONE, c, Math.round(a), .09), (a + b) / 2, (y0 + y1) / 2, -.03)); x = h.x + h.w / 2; } }
    holes.forEach((h, i) => { const gz = far ? .04 : -.42, m = (h.y0 + h.y1) / 2, hh = h.y1 - h.y0; if (h.door) { out('window', box(h.w, 1.1, .05, 0x2c3436, h.x, 3.95, gz)); out('paint', box(h.w, 3.3, .08, 0x2b1a1a, h.x, 1.7, gz)); if (!far) { for (const s of [-1, 1]) for (const [y, q] of [[.75, .9], [2.3, 1.7]]) out('paint', k.rbox(h.w / 2 - .3, q, .05, .02, 0x352020, h.x + s * h.w / 4, y, gz + .06)); out('matte', box(.04, 3.3, .1, 0x120c0c, h.x, 1.7, gz + .04), box(h.w, .16, .16, FRAME, h.x, 3.4, gz + .06)); out('metal', k.ball(.05, 0xb09a5a, h.x + .16, 1.6, gz + .12)); } return; }
      out('window', box(h.w, hh, .05, 0x2c3436, h.x, m, gz)); if (!far) out('matte', box(h.w, .1, .1, FRAME, h.x, m + .1, gz + .07), box(.09, hh, .12, FRAME, h.x - h.w / 2 + .05, m, gz + .07), box(.09, hh, .12, FRAME, h.x + h.w / 2 - .05, m, gz + .07), box(.035, hh, .06, FRAME, h.x, m, gz + .05)), out('plain', box(h.w + .2, .14, .4, STONE2, h.x, .83, -.05)); });
    let x = -w / 2; for (const d of [...door, { x: w / 2 + 1, w: 2 }]) { const a = x, b = d.x - d.w / 2; out('plain', box(b - a, .8, .3, 0x938c7c, (a + b) / 2, .4, .02)); x = d.x + d.w / 2; }
  };
  const xs = Array.from({ length: 8 }, (_, i) => (i - 3.5) * SP), es = [-4.5, 0, 4.5];
  side(W, xs, { at: [X, 0, Z + D / 2], blank: [[-4, 4]], seed: 1 });
  side(D, es, { ry: -PI / 2, at: [X - W / 2, 0, Z], door: [{ x: 0, w: 1.9 }], seed: 2 });
  side(D, es, { ry: PI / 2, at: [X + W / 2, 0, Z], seed: 3 });
  side(W, xs, { ry: PI, at: [X, 0, Z - D / 2], ground: false, seed: 4 });

  // the stone entrance bay, two windows wide, that stands forward in the middle of the front
  { const z = Z + D / 2, w = 7.7, d = 1.15, out = (slot, ...g) => add(slot, put(g.flat(4), { at: [X, 0, z + d] }));
    out('plain', put(plate(rect(-w / 2, w / 2, 0, YG), d, 0xa9a394, [rect(-1.2, 1.2, .02, 4.55)]), { at: [0, 0, -d / 2 - .07] }));
    if (far) out('plain', box(w / 2 - 1.2, YG, .1, STONE, -(w / 4 + .6), YG / 2, 0), box(w / 2 - 1.2, YG, .1, STONE, w / 4 + .6, YG / 2, 0)); else for (let c = 0; c < 7; c++) { const y0 = .86 + c * .6, y1 = Math.min(YG, y0 + .555), m = (y0 + y1) / 2, h = y1 - y0, t = tone(STONE, c, 50, .09); if (y0 < 4.4) for (const s of [-1, 1]) out('plain', box(w / 2 - 1.2, h, .12, t, s * (w / 4 + .6), m, 0)); else out('plain', box(w, h, .12, t, 0, m, 0)); for (const s of [-1, 1]) out('plain', box(.12, h, d, t, s * w / 2, m, -d / 2)); }
    out('window', box(2.4, 1.05, .05, 0x2c3436, 0, 3.98, -.62)); out('paint', box(2.4, 3.4, .1, 0x2c1a1a, 0, 1.72, -.62)); if (!far) { for (const s of [-1, 1]) { for (const [y, q] of [[.8, 1], [2.35, 1.7]]) out('paint', k.rbox(.86, q, .06, .02, 0x372020, s * .58, y, -.55)); out('matte', box(.12, 4.5, .2, FRAME, s * 1.15, 2.27, -.52)); out('metal', k.ball(.055, 0xb09a5a, s * .13, 1.55, -.5)); } out('matte', box(.04, 3.4, .12, 0x120c0c, 0, 1.72, -.56), box(2.4, .16, .2, FRAME, 0, 3.44, -.54)); out('plain', box(3.4, .16, 1.3, 0xb3ac9c, 0, .08, .4), box(.5, .7, .06, 0xe4e2da, 2.3, 2.1, .08)); }
    for (const s of [-1, 1]) out('plain', box(w / 2 - 1.2 + .1, .8, .3, 0x938c7c, s * (w / 4 + .65), .4, .05));
    out('plain', box(w + .2, .4, d + .3, STONE, 0, 5.25, -d / 2), box(w + .5, .2, d + .5, STONE2, 0, 5.52, -d / 2), box(w + .9, .24, d + .85, STONE, 0, 5.74, -d / 2), box(w + .3, .62, d + .2, STONE, 0, 6.17, -d / 2), box(w + .6, .14, d + .4, STONE2, 0, 6.5, -d / 2)); }

  // ---------- courses that run right round
  const belt = (slot, y0, y1, p, hex) => add(slot, box(W + p * 2, y1 - y0, D + p * 2, hex, X, (y0 + y1) / 2, Z));
  belt('plain', YG, 5.42, .05, STONE); belt('plain', 5.42, 5.6, .16, STONE2); belt('plain', 5.6, 5.84, .42, STONE); belt('plain', 5.84, 6.6, .08, STONE); belt('plain', 6.6, YS, .2, STONE2);
  belt('plain', YB - .85, YB - .65, .06, STONE); belt('plain', YB, YB + .34, .1, STONE); belt('plain', YB + .34, YB + .5, .2, STONE2); belt('plain', YB + .86, YE - .2, .92, STONE); belt('roof', YE - .2, YE + .06, 1, LEAD);
  if (far) belt('plain', YB + .5, YB + .86, .5, 0x77705f); else { belt('plain', YB + .5, YB + .86, .24, 0x99917f); for (const [n, l, ax] of [[62, W, 1], [26, D, 0]]) for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const e = (i + .5 - n / 2) * (l + .7) / n; add('plain', ax ? box(.24, .34, .66, STONE2, X + e, YB + .69, Z + s * (D / 2 + .42)) : box(.66, .34, .24, STONE2, X + s * (W / 2 + .42), YB + .69, Z + e)); }
    for (const [n, l, ax] of [[150, W, 1], [60, D, 0]]) for (let i = 0; i < n; i++) for (const s of [-1, 1]) { if (!ax && s > 9) continue; const e = (i + .5 - n / 2) * l / n; if (ax && s < 0) continue; add('plain', ax ? box(.13, .13, .12, STONE, X + e, 5.49, Z + s * (D / 2 + .2)) : box(.12, .13, .13, STONE, X + s * (W / 2 + .2), 5.49, Z + e)); } }

  // ---------- the round-shouldered copper roof
  const n = far ? 5 : 12, TOP = PI * .4, prof = i => { const a = i / n * TOP; return [IN * (1 - Math.cos(a)) / (1 - Math.cos(TOP)), YE + RISE * Math.sin(a) / Math.sin(TOP)]; }, scales = [];
  { let run = 0; const rows = []; for (let i = 0; i <= n; i++) { const [e, y] = prof(i); if (i) { const [f, z] = prof(i - 1); run += Math.hypot(e - f, y - z); } rows.push([e, y, run]); }
    for (const [w, d, ry] of [[W, D, 0], [W, D, PI], [D, W, PI / 2], [D, W, -PI / 2]]) { const m = far ? 6 : Math.round(w / 1.5), g = skin(rows.map(([e, y]) => Array.from({ length: m + 1 }, (_, j) => [(j / m - .5) * (w + .5 - e * 2), y, d / 2 + .25 - e])), 0xffffff), p = g.attributes.position, uv = new Float32Array(p.count * 2), at = new Map(rows.map(r => [Math.round(r[1] * 100), r[2]])); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / 1.6; uv[i * 2 + 1] = at.get(Math.round(p.getY(i) * 100)) / 1.2; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      shade(g, (x, y, z, c) => { const t = (y - YE) / RISE, h = hash(Math.round(x * 1.4) + ry * 3, Math.round(y * 2)), q = hash(Math.round(x * .5), 7 + ry); c.setRGB(.8 + t * .2 + h * .12, .9 - t * .1 + h * .08, .8 - t * .16 + q * .14); }); scales.push(put(g, { rot: [0, ry, 0], at: [X, 0, Z] })); }
    const c = rows.map(([e, y]) => [W / 2 + .27 - e, y + .03, D / 2 + .27 - e]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add('roof', skin(c.map(([x, y, z], i) => { const m = far ? 4 : 8; return Array.from({ length: m }, (_, j) => { const a = j / m * PI * 2; return [X + sx * x + Math.cos(a) * .17, y + Math.sin(a) * .1, Z + sz * z + Math.sin(a) * .17]; }); }), PALE, { closeU: true }));
    const [e, y] = prof(n), w = W + .5 - e * 2, d = D + .5 - e * 2; add('roof', box(w + .35, .26, d + .35, LEAD, X, y + .08, Z), box(w - .2, .3, d - .2, LEAD, X, y + .2, Z)); for (const s of [-1, 1]) { add('metal', box(w, .06, .06, 0x6f776f, X, y + .52, Z + s * d / 2), box(.06, .06, d, 0x6f776f, X + s * w / 2, y + .52, Z)); if (!far) { for (let i = 0; i <= 64; i++) add('metal', k.spire(.075, y + .2, y + .78, 0x6f776f, 4).translate(X + (i / 64 - .5) * w, 0, Z + s * d / 2)); for (let i = 1; i < 18; i++) add('metal', k.spire(.075, y + .2, y + .78, 0x6f776f, 4).translate(X + s * w / 2, 0, Z + (i / 18 - .5) * d)); } } }
  extra.push((() => { const d = decal(k.merge(scales), 512, 512, (c, w, h) => { c.fillStyle = '#4c4a35'; c.fillRect(0, 0, w, h); const R = 6, C = 6, a = w / C, b = h / R; for (let r = -1; r <= R; r++) for (let i = -1; i <= C; i++) { const x = (i + (r & 1) * .5) * a, y = r * b, t = hash((i + C) % C + 1, (r + R) % R + 5), m = .86 + t * .26; const g = c.createLinearGradient(0, y - b * .3, 0, y + b * 1.15); g.addColorStop(0, `rgb(${108 * m | 0},${104 * m | 0},${84 * m | 0})`); g.addColorStop(1, `rgb(${144 * m | 0},${137 * m | 0},${112 * m | 0})`); c.fillStyle = g; c.strokeStyle = 'rgba(40,40,26,.75)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 2, y - b * .3); c.lineTo(x + 2, y + b * .5); c.quadraticCurveTo(x + 4, y + b * 1.02, x + a / 2, y + b * 1.12); c.quadraticCurveTo(x + a - 4, y + b * 1.02, x + a - 2, y + b * .5); c.lineTo(x + a - 2, y - b * .3); c.closePath(); c.fill(); c.stroke(); } }, { key: 'wps-scales', rough: .6 }), m = d.mat;
    if (!m.userData.wps) { m.userData.wps = true; m.vertexColors = true; m.polygonOffset = false; m.userData.noShadow = false; m.metalness = .25; m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.anisotropy = 16; m.map.needsUpdate = true; } return d; })());
  // oval louvres in white frames
  const oval = (a, b, m = far ? 10 : 24) => Array.from({ length: m }, (_, i) => { const t = i / m * PI * 2; return [Math.cos(t) * a, Math.sin(t) * b]; });
  const eye = (x, ry) => { const [e, y] = [IN * .16, YE + 1.95], z = (Math.abs(Math.sin(ry)) > .5 ? W : D) / 2 + .25 - e, out = (slot, ...g) => add(slot, put(g.flat(4), { rot: [0, ry, 0], at: [X + x + Math.sin(ry) * z, y, Z + Math.cos(ry) * z] }));
    out('plain', plate(oval(.78, .98), .3, PALE, [oval(.46, .64)], far ? 0 : .05).translate(0, 0, .36), plate(rect(-.95, .95, -1.28, -.86), .42, PALE).translate(0, 0, .3)); out('matte', plate(oval(.5, .68), .05, 0x17191a).translate(0, 0, .3)); { const q = plate(oval(.76, .96), 1.5, PALE).translate(0, 0, -.5); out('plain', q); } if (far) return;
    for (let i = 0; i < 8; i++) out('matte', box(.86 * Math.sqrt(Math.max(.06, 1 - ((i - 3.5) / 4.3) ** 2)), .05, .1, 0x33383a, 0, (i - 3.5) * .145, .36, .5)); for (const s of [-1, 1]) out('plain', k.ball(.17, PALE, s * .82, -.72, .38), k.ball(.12, PALE, s * .74, .5, .4), plate([[s * .78, -.9], [s * 1.02, -.9], [s * .84, -.3]], .26, PALE).translate(0, 0, .34)); out('plain', plate([[-.42, .86], [.42, .86], [0, 1.32]], .3, PALE).translate(0, 0, .38), k.ball(.1, PALE, 0, 1.38, .38)); };
  for (const i of [-3, -1, 1, 3]) { eye(i * SP, 0); eye(-i * SP, PI); } for (const s of [-1, 1]) eye(0, s * PI / 2);
  return finish();

  function finish() {
    // ---------- the chimney: battered shaft with pilaster strips, stone-headed panels, two round openings a side, heavy cornice and iron cresting
    const CU = -15.25, CV = -25.65, sh = (w, y, e) => { const c = w * .3, i = w * .36, pr = e ? .16 : 0, st = w * .1, f = [[-w * .68, w], [-w * .68, w - pr], [-c, w - pr], [-c, w], [-c + st * 2, w], [-c + st * 2, w - pr], [c - st * 2, w - pr], [c - st * 2, w], [c, w], [c, w - pr], [w * .68, w - pr], [w * .68, w], [w, w]]; return [0, 1, 2, 3].flatMap(s => f.map(([t, d]) => { const a = s * PI / 2, C = Math.cos(a), S = Math.sin(a); return [CU + t * C + d * S, y, CV - t * S + d * C]; })); };
    const hw = y => 3 - (y - 6) / 39 * .55, rows = [sh(hw(6), 6, 0), sh(hw(7), 7, 0), sh(hw(7), 7, 1), sh(hw(18), 18, 1), sh(hw(31), 31, 1), sh(hw(43.6), 43.6, 1), sh(hw(43.6), 43.6, 0), sh(hw(45), 45, 0)];
    const g = skin(rows, BRICK, { closeU: true, smooth: false }); shade(g, (x, y, z, c) => c.multiplyScalar(1 - .16 * Math.max(0, 1 - (y - 6) / 22) + (y > 40 ? .05 : 0))); add('brick', g);
    const sq = (slot, w, y0, y1, hex) => add(slot, box(w * 2, y1 - y0, w * 2, hex, CU, (y0 + y1) / 2, CV)), w = hw(45);
    sq('plain', 3.55, 0, 1, STONE2); sq('brick', 3.4, 1, 5.2, BRICK2); if (!far) for (let i = 0; i < 5; i++) for (const a of [-1, 1]) for (const b of [-1, 1]) add('plain', box(.9, .5, .9, tone(STONE, i, 3), CU + a * 3.02, 1.45 + i * .84, CV + b * 3.02)); sq('plain', 3.6, 5.2, 5.6, STONE); sq('plain', 3.25, 5.6, 6, STONE2);
    sq('plain', w + .1, 45, 45.25, STONE); sq('brick', w, 45.25, 48.7, BRICK); sq('plain', w + .14, 46.1, 46.35, STONE); sq('plain', w + .16, 48.55, 48.8, STONE); sq('plain', w + .55, 49.35, 49.6, STONE2); sq('plain', w + 1.15, 49.6, 50, STONE); { const s = k.spire(w + 1.25, 50, 50.75, LEAD, 4, w + .55); s.translate(CU, 0, CV); add('roof', s); } sq('brick', w + .12, 48.8, 49.35, BRICK2);
    for (let s = 0; s < 4; s++) { const o = (slot, ...q) => add(slot, put(q.flat(4), { rot: [0, s * PI / 2, 0], at: [CU, 0, CV] })), t = hw(43.6);
      for (const x of [-.98, 0, .98]) { const hx = x * t * .5; o('plain', put(far ? plate(rect(-.42, .42, 0, .5), .14, STONE) : plate([[-.46, 0], [.46, 0], [.46, 1.05], [-.46, 1.05]], .2, STONE, [archPts(.66, .82, 'round', 8).map(([a, b]) => [a, b + .001])]), { at: [hx, 42.75, t - .02] })); }
      for (const x of [-.95, .95]) { o('plain', far ? cyl(.5, .5, .12, STONE, 10, x, 47.45, w + .04, PI / 2) : put(plate(oval(.52, .52, 20), .18, STONE, [oval(.27, .27, 20)], .02), { at: [x, 47.45, w + .06] })); o('matte', cyl(.27, .27, .06, 0x0c0d0d, far ? 8 : 18, x, 47.45, w + (far ? .1 : .03), PI / 2)); }
      const m = far ? 5 : 9; for (let i = 0; i < m; i++) { const x = (i + .5 - m / 2) * (w * 2 + .7) / m; o('plain', box(.3, .5, .72, STONE, x, 49.1, w + .36)); }
      if (far) { o('metal', box(w * 2 + 1.2, .08, .08, IRON, 0, 51.9, w + .55), box(w * 2 + 1.2, .5, .05, 0x3a4044, 0, 51.2, w + .55)); continue; }
      o('metal', box(w * 2 + 1.2, .08, .08, IRON, 0, 50.85, w + .55), box(w * 2 + 1.2, .07, .07, IRON, 0, 51.75, w + .55)); for (let i = 0; i <= 14; i++) { const x = (i / 14 - .5) * (w * 2 + 1.1); o('metal', box(.05, 1.1, .05, IRON, x, 51.25, w + .55), k.spire(.07, 51.75, i % 7 ? 52.1 : 52.42, IRON, 4).translate(x, 0, w + .55)); if (i < 14) o('metal', paint(new THREE.TorusGeometry(.16, .025, 4, 10), IRON).translate(x + .21, 51.3, w + .55)); } }
    add('matte', box(3.6, .1, 3.6, 0x101010, CU, 50.8, CV));

    // ---------- boiler house behind, coal yard beside
    { const bw = 23.8, bd = 12, bx = 8.5, bz = -9.5, y = 6.2; add('brick', box(bw, y, bd, BRICK2, bx, y / 2, bz)); add('plain', box(bw + .3, .3, bd + .3, STONE2, bx, y, bz), box(bw + .2, .7, bd + .2, 0x938c7c, bx, .35, bz)); add('roof', put(k.roof(bw + .5, bd + .5, 3.1, SLATE, 'hip'), { at: [bx, y + .15, bz] })); add('metal', box(12, .7, 1.3, 0x7b8486, bx, y + 3.2, bz));
      for (let i = 0; i < 6; i++) { const x = bx + (i - 2.5) * 3.7; add('window', box(1.5, 2.8, .1, 0x2c3436, x, 3, bz - bd / 2 - .01)); if (!far) add('plain', put(plate(archPts(1.9, 3.3, 'segment'), .16, STONE, [archPts(1.5, 2.8, 'segment').map(([a, b]) => [a, b + .1])]), { rot: [0, PI, 0], at: [x, 1.5, bz - bd / 2 - .06] })); } for (const s of [-1, 1]) for (const z of [-3, .5]) add('window', box(.1, 2.6, 1.4, 0x2c3436, bx + s * (bw / 2 + .01), 3, bz + z)); }
    for (const [x, z, a, b] of [[-17.3, 11.4, 16.4, .4], [-17.3, -1.7, 16.4, .4], [-25.4, 4.85, .4, 13.1]]) { add('brick', box(a, 3, b, BRICK2, x, 1.5, z)); add('plain', box(a + .16, .18, b + .16, STONE2, x, 3.08, z)); } if (!far) for (let i = 0; i <= 4; i++) add('brick', box(.7, 3.2, .7, BRICK, -25.3 + i * 4, 1.6, 11.4)), add('plain', box(.86, .2, .86, STONE2, -25.3 + i * 4, 3.3, 11.4));

    // ---------- forecourt wall on the pavement, railings, gate, and the lamps on their piers
    const FZ = 16.25, gate = [7.55, 11.35], runs = [[-9.2, gate[0]], [gate[1], 28.2]];
    for (const [a, b] of runs) { const l = b - a, m = (a + b) / 2; add('plain', box(l, .95, .42, tone(STONE2, l), m, .475, FZ), box(l, .16, .56, STONE, m, 1.02, FZ), box(l + .02, .22, .5, 0xa29b8b, m, .11, FZ)); add('metal', box(l, .05, .05, IRON, m, 1.25, FZ), box(l, .05, .05, IRON, m, 2.12, FZ)); if (far) { const c = Math.round(l / .8); for (let i = 1; i < c; i++) add('metal', box(.05, 1.2, .05, IRON, a + l * i / c, 1.7, FZ)); continue; } const c = Math.round(l / .15); for (let i = 1; i < c; i++) { const x = a + l * i / c; add('metal', box(.024, 1.2, .024, IRON, x, 1.68, FZ), k.spire(.026, 2.28, 2.42, IRON, 4).translate(x, 0, FZ)); } for (let i = 1; i < l / 2.4; i++) add('metal', k.rod([a + i * 2.4, 2.08, FZ], [a + i * 2.4, 1.12, FZ - .5], .02, IRON, .02, 5)); }
    for (const [x, l] of [[-9.2, 1], [gate[0], 1], [gate[1], 1], [28.2, 1]]) { add('plain', box(.8, 1.3, .8, STONE, x, .65, FZ), box(.98, .16, .98, STONE2, x, 1.36, FZ), box(.94, .25, .94, 0xa29b8b, x, .125, FZ)); lampAt(x, 1.44, FZ); }
    for (const [z, d] of [[(FZ + Z + D / 2) / 2, FZ - Z - D / 2]]) for (const x of [-9.2, 28.2]) { add('plain', box(.36, .95, d, STONE2, x, .475, z)); add('metal', box(.05, .05, d, IRON, x, 2.1, z), box(.05, .05, d, IRON, x, 1.2, z)); if (!far) for (let i = 1; i < d / .15; i++) add('metal', box(.024, 1.4, .024, IRON, x, 1.6, FZ - i * .15)); }
    if (!far) for (const s of [-1, 1]) { const x = (gate[0] + gate[1]) / 2 + s * .84; add('metal', box(1.56, .06, .05, IRON, x, .25, FZ), box(1.56, .06, .05, IRON, x, 1.1, FZ), box(1.56, .06, .05, IRON, x, 2.05, FZ)); for (let i = 0; i <= 11; i++) add('metal', box(.026, 2.1, .026, IRON, x + (i / 11 - .5) * 1.52, 1.2, FZ)); }
    add('plain', box(3.5, .05, 3.3, 0xa8a397, X, .03, 14.4));
    return { parts: P, extra };
  }
  function lampAt(x, y, z) { const seg = far ? 6 : 12, B = 0x4b463c; add('metal', lathe([[.36, 0], [.38, .1], [.24, .2], [.3, .38], [.16, .62], [.09, .74], [.075, 1.7], [.12, 1.76], [.06, 1.84], [.13, 1.98], [.2, 2.06]], B, seg, x, y, z)); if (!far) for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, c = Math.cos(a), s = Math.sin(a); add('metal', k.tube([[x + c * .4, y + .08, z + s * .4], [x + c * .34, y + .34, z + s * .34], [x + c * .16, y + .56, z + s * .16], [x + c * .15, y + .8, z + s * .15]], .06, B, 8, 6)); } add('glow', lathe([[.15, 2.06], [.25, 2.3], [.25, 2.46], [.17, 2.62]], 0xf6e8c8, seg, x, y, z)); add('metal', lathe([[.27, 2.44], [.2, 2.64], [.1, 2.74], [.05, 2.8], [.06, 2.88], [.01, 3]], B, seg, x, y, z)); }
}
