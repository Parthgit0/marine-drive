// Imperial War Museum: the centre of James Lewis's Bethlem Hospital (1812-15) with Sydney Smirke's octagonal copper dome (1846).
// Built in its own frame: x along the front, +z out towards Lambeth Road (north), then turned onto the map.
const TURN = Math.PI - .02, CT = Math.cos(TURN), ST = Math.sin(TURN);
const toMap = ([x, z]) => [+(x * CT + z * ST).toFixed(2), +(-x * ST + z * CT).toFixed(2)];
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(toMap);
const GUN = [.3, 80.5], WALL = [-18.2, 62.8];                                     // the guns and the piece of the Berlin Wall, both from the map

export const meta = {
  id: 'imperial_war_museum', name: 'Imperial War Museum',
  about: 'Built in 1815 as Bethlem Hospital, better known as Bedlam. Its two 15-inch guns come from Royal Navy battleships.',
  kind: 'landmark',
  at: [51.4958, -0.1086],
  replaces: [23],
  solid: [rect(-11.4, 57, 11.4, 61.4), rect(GUN[0] - 4.1, GUN[1] - 8, GUN[0] + 4.1, GUN[1] + 7), rect(WALL[0] - .7, WALL[1] - .5, WALL[0] + .7, WALL[1] + 1.1)],
};

// soft floodlights on the portico and dome after dark
const own = {};
function flood(k, slot) {
  if (own[slot]) return own[slot]; const base = k.materials()[slot], m = own[slot] = base.clone(), was = base.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { was?.call(base, s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { vec3 N = normalize(kN); float y = kP.y, e = y < 1.75 ? .03 : y < 14.5 ? .06 + .34 * exp(-(y - 1.7) * .16) : .05 + .2 * smoothstep(40., 17., y); e *= clamp(.6 - .5 * N.z - .3 * N.y, .1, 1.1) * smoothstep(-24., -34., kP.z) * smoothstep(-64., -62., kP.z);
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .55) * e * ${slot === 'brick' ? '1.15' : '.72'} * uNight; }`); };
  m.customProgramCacheKey = () => 'iwm-' + slot; m.name = 'iwm-' + slot; return m;
}

export function build(k, detail) {
  const { box, cyl, lathe, plate, wallWith, prism, put, copy, merge, shade, skin, hash, card, ball, archPts, body, torus, rbox, rod } = k;
  const far = detail > 0, PI = Math.PI;
  const P = { brick: [], plain: [], roof: [], window: [], paint: [], metal: [], glow: [], leaf: [] };
  const S0 = 0xcbc5b6, S1 = 0xd5cfc1, S2 = 0xbfb8a8, S3 = 0xa39c8d, BR = 0xa49476, BR2 = 0x9b8b6e, SASH = 0xdcd9d0, SLATE = 0x596067, LEAD = 0x858b8f;
  const Y1 = 1.7, YF = 6.75, YC = 12, YE = 14.2, YP = 15.5;                       // ground floor, first floor band, entablature, cornice top, parapet
  const FZ = 46.55, PZ = 52.6, BZ = 34.5;                                         // outer front, projecting front, back of the front block

  /** Drop triangles nobody can see: ax 2 = backs. */
  const strip = g => { if (g.index) g = g.toNonIndexed(); const N = g.attributes.normal.array, keep = []; for (let i = 0; i < N.length / 9; i++) if (N[i * 9 + 2] + N[i * 9 + 5] + N[i * 9 + 8] > -2.9) keep.push(i); if (keep.length === N.length / 9) return g; for (const n of Object.keys(g.attributes)) { const at = g.attributes[n], s = at.itemSize * 3, o = new Float32Array(keep.length * s); keep.forEach((i, j) => o.set(at.array.subarray(i * s, i * s + s), j * s)); g.setAttribute(n, new k.THREE.BufferAttribute(o, at.itemSize)); } return g; };
  /** Glazing bar: a front face, and two long sides when deep is true. */
  const bar = (w, h, d, hex, x, y, z, deep = true) => { const a = x - w / 2, b = x + w / 2, c = y - h / 2, e = y + h / 2, f = z + d / 2, q = z - d / 2, V = [], U = [], quad = (A, B, C, D, n) => { V.push(...A, ...B, ...C, ...A, ...C, ...D); for (let i = 0; i < 6; i++) U.push(...n); }; quad([a, c, f], [b, c, f], [b, e, f], [a, e, f], [0, 0, 1]); if (deep) { if (h > w) { quad([b, c, f], [b, c, q], [b, e, q], [b, e, f], [1, 0, 0]); quad([a, c, q], [a, c, f], [a, e, f], [a, e, q], [-1, 0, 0]); } else { quad([a, e, f], [b, e, f], [b, e, q], [a, e, q], [0, 1, 0]); quad([a, c, q], [b, c, q], [b, c, f], [a, c, f], [0, -1, 0]); } } const g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new k.THREE.Float32BufferAttribute(U, 3)); g.setAttribute('uv', new k.THREE.Float32BufferAttribute(new Float32Array(V.length / 3 * 2), 2)); return k.paint(g, hex); };
  const add = (slot, g, t) => P[slot].push(...(t ? put([g].flat(3), t) : [g].flat(3)));

  // ---------- windows. Wall face z=0, base centre of the opening at the origin
  const panes = (w, h, rise, c, r) => {
    const z = -.3, o = { window: [shade(card(w, h, 0, h / 2, z - .05), (x, y, q, col) => col.set(0x20282d))], paint: [] }; const p = o.paint;
    if (far) { p.push(card(w, .1, 0, h / 2, z), card(.09, h, 0, h / 2, z)); return o; }
    p.push(bar(w, .09, .1, SASH, 0, .045, z), bar(w, .07, .1, SASH, 0, h * .5, z)); if (rise === 'flat') p.push(bar(w, .08, .08, SASH, 0, h - .04, z));
    for (const s of [-1, 1]) p.push(bar(.08, h, .08, SASH, s * (w / 2 - .04), h / 2, z));
    for (let i = 1; i < c; i++) p.push(bar(.035, h, .05, SASH, (i / c - .5) * w, h / 2, z, false)); for (let i = 1; i < r; i++) if (i * 2 !== r) p.push(bar(w, .035, .05, SASH, 0, i / r * h, z, false)); return o;
  };
  const arch = (w, h, f, d, hex) => { const O = archPts(w + f * 2, h + f, 'round', 7), I = archPts(w, h, 'round', 7); return strip(put(plate([[-w / 2 - f, h - w / 2], ...O.slice(2).reverse().slice(0, 0), [w / 2 + f, h - w / 2], ...O.slice(3, -1), [-w / 2 - f, h - w / 2 + .01], [-w / 2, h - w / 2 + .01], ...I.slice(3, -1).reverse(), [w / 2, h - w / 2 + .01]].filter((q, i) => i), d, hex), { at: [0, 0, d / 2] })); };
  const trim = (w, h, kind) => {
    const g = [], b = (...a) => g.push(strip(box(...a))); if (far) { if (kind !== 'r') { b(w + .5, .24, .14, S1, 0, h + .12, .06); b(w + .5, .18, .24, S1, 0, -.09, .1); } return g; }
    b(w + (kind === 'r' ? .3 : .62), .16, .26, S1, 0, -.08, .1); if (kind === 'r') return g; const f = .23;
    for (const s of [-1, 1]) { b(f, h + f, .13, S1, s * (w / 2 + f / 2), (h + f) / 2, .06); g.push(bar(.07, h + f, .18, S0, s * (w / 2 + f - .035), (h + f) / 2, .08)); } b(w, f, .13, S1, 0, h + f / 2, .06); b(w + f * 2, .07, .18, S0, 0, h + f - .035, .08);
    if (kind === 'g') { b(w + .36, .72, .09, S0, 0, -.52, .04); b(w - .1, .42, .05, S2, 0, -.52, .09); }                                  // apron
    if (kind === 'f') { b(w + .5, .34, .1, S0, 0, h + f + .17, .05); b(w + .7, .1, .3, S2, 0, h + f + .39, .14); b(w + .95, .11, .46, S1, 0, h + f + .49, .22); }
    return g;
  };
  const T = 0x8f7a58;
  /** One stretch of brick wall w wide, h high, face at z=0. wins [{x,y,w,h,rise,kind,c,r}], doors are bare openings {x,w,h}. */
  const wall = (w, h, wins, t, { doors = [], hex = BR, i = 0, band = true } = {}) => {
    const cut = far ? [] : [...wins, ...doors], g = far ? box(w, h, .5, hex, 0, h / 2, -.25) : strip(put(wallWith(w, h, .5, hex, cut.map(q => ({ x: q.x, y: q.y, w: q.w, h: q.h, rise: q.rise ?? 'flat' }))), { at: [0, 0, -.25] }));
    add('brick', shade(g, (x, y, z, c) => c.multiplyScalar((y < 2 ? .86 : y > h - .3 ? .82 : 1) * (z < -.2 ? .8 : 1))), t); const o = { window: [], paint: [], plain: [], brick: [] };
    for (const q of wins) { const at = { at: [q.x, q.y, far ? .4 : 0] }, p = panes(q.w, q.h, q.rise ?? 'flat', q.c ?? 3, q.r ?? 4); o.window.push(...put(p.window, at)); o.paint.push(...put(p.paint, at)); o.plain.push(...put(trim(q.w, q.h, q.kind), { at: [q.x, q.y, 0] })); if (q.rise === 'round' && !far) o.brick.push(put(arch(q.w, q.h, .24, .035, T), { at: [q.x, q.y, 0] })); }
    if (band) { const B = (y, a, d, c) => { let r = [[-w / 2, w / 2]]; for (const q of doors) if (y - a / 2 < q.y + q.h) r = r.flatMap(s => [[s[0], q.x - q.w / 2], [q.x + q.w / 2, s[1]]]); for (const s of r) if (s[1] - s[0] > .02) o.plain.push(strip(box(s[1] - s[0], a, d, c, (s[0] + s[1]) / 2, y, d / 2 - .02))); }; B(Y1 / 2, Y1, .1, S3); B(Y1 + .02, .2, .2, S1); B(YF, .24, .15, S1); }
    for (const s in o) if (o[s].length) add(s, o[s], t);
  };
  const bay = (x, s = 1) => [{ x, y: 3.05, w: 1.32 * s, h: 2.6, kind: 'g', r: 6 }, { x, y: 7.0, w: 1.32 * s, h: 2.55, kind: 'f', r: 6 }, { x, y: 10.75, w: 1.2 * s, h: 1.05, kind: 's', r: 2 }];
  const low = x => ({ x, y: .45, w: 1.1, h: .85, kind: 's', r: 2 });

  // ---------- the front, seventeen bays: 3 + 3 + 5 + 3 + 3
  for (const s of [-1, 1]) {
    wall(9.5, YC, [-3.1, 0, 3.1].flatMap(x => bay(x, .95)), { at: [s * 25.25, 0, FZ] }, { hex: BR2 });
    wall(10, YC, [-3.35, .05, 3.45].flatMap(x => bay(x * s)), { at: [s * 15.5, 0, PZ] });
    wall(PZ - FZ, YC, [], { at: [s * 20.5, 0, (PZ + FZ) / 2], rot: [0, s * PI / 2, 0] });
    wall(FZ - BZ, YC, [-3.3, 0.2, 3.7].flatMap(x => bay(x, .95)), { at: [s * 30, 0, (BZ + FZ) / 2], rot: [0, s * PI / 2, 0] }, { hex: BR2 });
    add('brick', box(2.6, YC, .5, BR2, s * 28.7, YC / 2, BZ + .25));
  }
  const door = [{ x: 0, y: Y1, w: 2.3, h: 4.1 }, { x: -3.9, y: Y1, w: 1.35, h: 2.9 }, { x: 3.9, y: Y1, w: 1.35, h: 2.9 }];
  wall(21, YC, [...[-7.8, 7.8].flatMap(x => bay(x)), ...[-3.9, 0, 3.9].flatMap(x => bay(x).slice(1))], { at: [0, 0, PZ] }, { doors: door });
  for (const d of door) {                                                          // tall oak doors, panelled, with a lit fanlight
    const W = d.w, H = d.h, z = PZ - .3, O = 0x4a3422; add('paint', box(W, H * .76, .1, O, d.x, Y1 + H * .38, z)); add('window', shade(card(W, H * .22, d.x, Y1 + H * .88, z), (x, y, q, c) => c.set(0x2c3134))); if (far) continue;
    for (const s of [-1, 1]) for (const [a, b] of [[.06, .22], [.27, .46], [.51, .7]]) add('paint', [strip(box(W * .36, H * (b - a), .05, 0x5a4029, d.x + s * W * .24, Y1 + H * (a + b) / 2, z + .06)), strip(box(W * .26, H * (b - a) - W * .1, .05, 0x523a25, d.x + s * W * .24, Y1 + H * (a + b) / 2, z + .085))]); add('paint', [box(.05, H * .76, .13, 0x35251a, d.x, Y1 + H * .38, z + .01), box(W, .12, .2, SASH, d.x, Y1 + H * .77, z)]); for (const i of [-1, 0, 1]) add('paint', box(.05, H * .22, .08, SASH, d.x + i * W * .25, Y1 + H * .88, z + .02)); for (const s of [-1, 1]) add('metal', ball(.05, 0xb08d4a, d.x + s * .13, Y1 + 1.1, z + .1));
    if (W > 2) { for (const s of [-1, 1]) add('plain', [box(.62, H + .3, .3, S1, s * (W / 2 + .42), Y1 + (H + .3) / 2, PZ + .14), box(.4, H - .7, .04, S2, s * (W / 2 + .42), Y1 + H / 2 + .1, PZ + .3), box(.74, .3, .4, S2, s * (W / 2 + .42), Y1 + .15, PZ + .18), box(.76, .2, .42, S1, s * (W / 2 + .42), Y1 + H + .1, PZ + .19)]); add('plain', [box(W + 1.6, .5, .34, S0, 0, Y1 + H + .5, PZ + .16), box(W + 2, .16, .66, S1, 0, Y1 + H + .84, PZ + .3)]); }
    else add('plain', [...[-1, 1].map(s => box(.26, H + .26, .16, S1, d.x + s * (W / 2 + .13), Y1 + (H + .26) / 2, PZ + .07)), box(W, .26, .16, S1, d.x, Y1 + H + .13, PZ + .07), box(W + .95, .14, .4, S1, d.x, Y1 + H + .4, PZ + .17)]);
  }

  // ---------- entablature, parapet, roofs of the front block
  const OUT = [[-30, BZ], [-30, FZ], [-20.5, FZ], [-20.5, PZ], [20.5, PZ], [20.5, FZ], [30, FZ], [30, BZ]];
  const grow = d => [[-30 - d, BZ - d], [-30 - d, FZ + d], [-20.5 - d, FZ + d], [-20.5 - d, PZ + d], [20.5 + d, PZ + d], [20.5 + d, FZ + d], [30 + d, FZ + d], [30 + d, BZ - d]];
  const band = (d, a, b, h, slot = 'plain') => add(slot, prism(grow(d), a, b, h));
  add('brick', prism(grow(-.5), .1, YC, 0x5b5140)); band(.1, YC, 12.75, S0); band(.16, 12.75, 12.9, S1); band(.06, 12.9, 13.55, S0); band(.55, 13.75, 13.98, S1); band(.68, 13.98, YE, S2); band(.18, 13.55, 13.75, S3);
  const dent = (x0, x1, z, t) => { if (far) return; const n = Math.round((x1 - x0) / .62), g = []; for (let i = 0; i < n; i++) g.push(strip(box(.3, .18, .34, S1, x0 + (i + .5) / n * (x1 - x0), 13.65, z + .3))); add('plain', g, t); };
  dent(-20.7, -10.8, PZ); dent(10.8, 20.7, PZ); for (const s of [-1, 1]) { dent(-4.6, 4.8, 0, { at: [s * 25.4, 0, FZ] }); dent(-6, 6, 0, { at: [s * 30, 0, (BZ + FZ) / 2], rot: [0, s * PI / 2, 0] }); }
  const bal = far ? null : lathe([[.1, 0], [.12, .14], [.06, .4], [.09, .72]], S1, 5);
  const para = (len, n, t) => {                                                    // balustrade: dies between runs of balusters
    const g = [box(len, .2, .42, S2, 0, YE + .1, -.2), box(len, .18, .46, S1, 0, YP - .09, -.2)]; if (far) g.push(box(len, .92, .2, S3, 0, YE + .66, -.2)); const L = len / n;
    for (let i = 0; i <= n; i++) g.push(box(.8, 1.3, .5, S0, -len / 2 + i * L + (i === 0 ? .4 : i === n ? -.4 : 0), YE + .65, -.2)); if (!far) for (let i = 0; i < n; i++) { const m = Math.floor((L - .9) / .36); for (let j = 0; j < m; j++) g.push(bal.clone().translate(-len / 2 + i * L + L / 2 + (j - (m - 1) / 2) * .36, YE + .28, -.2)); } add('plain', g, t);
  };
  for (const s of [-1, 1]) { para(9.8, 3, { at: [s * 15.7, 0, PZ + .1] }); para(PZ - FZ, 1, { at: [s * 20.6, 0, (PZ + FZ) / 2 + .1], rot: [0, s * PI / 2, 0] }); }
  for (const s of [-1, 1]) { add('brick', [box(9.6, 1.1, .4, BR2, s * 25.3, YE + .55, FZ - .15), box(.4, 1.1, 12, BR2, s * 29.9, YE + .55, 40.5)]); add('plain', [box(9.8, .18, .56, S1, s * 25.3, YE + 1.16, FZ - .15), box(.56, .18, 12.2, S1, s * 29.9, YE + 1.16, 40.5)]); }
  add('roof', [prism(grow(-.3), YE, YE + .08, LEAD), put(k.roof(58.6, 11, 3, SLATE, 'hip'), { at: [0, YE + .1, 40.5] }), put(k.roof(12, 39.5, 2.6, SLATE, 'hip'), { at: [0, YE + .1, 46], rot: [0, PI / 2, 0], scale: [1, 1, 1] })].slice(0, 2)); add('roof', put(k.roof(39.4, 11, 2.5, SLATE, 'hip'), { at: [0, YE + .1, 46.6] }));
  const stack = (x, z, n = 4, w = 2.6) => { add('brick', box(w, 3.6, 1, BR2, x, YE + 2.8, z)); add('plain', [box(w + .3, .2, 1.3, S2, x, YE + 4.6, z), box(w + .14, .12, 1.14, S3, x, YE + 4.1, z)]); if (!far) for (let i = 0; i < n; i++) add('matte', cyl(.13, .17, .7, 0x9a5b3e, 8, x + (i - (n - 1) / 2) * w / n, YE + 5.05, z)); };
  P.matte = []; for (const s of [-1, 1]) { stack(s * 20.2, 41); stack(s * 28.2, 40.5, 3, 1.8); }

  // ---------- the portico: six Ionic columns, arms in the pediment, the hospital's old inscription
  const CZ = 56.7, CX = [-9.75, -5.95, -2.05, 2.05, 5.95, 9.75], CH = 10.3, R = .58;
  const ring = (R, r, hex, ...p) => k.paint(new k.THREE.TorusGeometry(R, r, 4, 14), hex, ...p);
  const colm = () => {
    const h = CH, s = far ? 9 : 20, g = [box(R * 2.7, .22, R * 2.7, S2, 0, .11), lathe(far ? [[R * 1.25, .22], [R, .6]] : [[R * 1.3, .22], [R * 1.37, .3], [R * 1.3, .38], [R * 1.12, .42], [R * 1.1, .48], [R * 1.22, .53], [R * 1.2, .6], [R * 1.02, .65]], S1, s), lathe([[R, .6], [R * .995, h * .35], [R * .94, h * .7], [R * .85, h - .7]], S0, s)], y = h - .52;
    if (far) return merge([...g, box(R * 2.5, .5, R * 2, S1, 0, h - .3)]);
    g.push(lathe([[R * .86, h - .82], [R * .92, h - .79], [R * .86, h - .76]], S1, s), lathe([[R * .85, h - .72], [R * .9, h - .6], [R * 1.12, h - .44], [R * 1.1, h - .36]], S2, s), box(R * 2.3, .17, R * 1.9, S1, 0, h - .3), box(R * 2.42, .12, R * 2.3, S1, 0, h - .06), box(R * 2.26, .1, R * 2.14, S2, 0, h - .16));
    for (const q of [-1, 1]) { g.push(lathe([[.27, -.52], [.16, 0], [.27, .52]], S2, 10, q * R * 1.1, y - .04, 0, PI / 2)); for (const z of [-1, 1]) { g.push(cyl(.27, .27, .1, S2, 16, q * R * 1.1, y - .04, z * .5, PI / 2), ring(.245, .045, S1, q * R * 1.1, y - .04, z * .56), ring(.13, .035, S1, q * R * 1.1 - q * .02, y - .05, z * .56), cyl(.05, .05, .12, S1, 6, q * R * 1.1, y - .05, z * .57, PI / 2)); } }
    return merge(g.map(q => q.attributes.uv ? q : q));
  };
  const C = shade(colm(), (x, y, z, c) => c.multiplyScalar(y > CH - .75 ? .93 : y < 1.4 ? .9 + y * .07 : 1)); for (const x of CX) add('plain', C.clone(), { at: [x, Y1, CZ] });
  for (const s of [-1, 1]) { add('plain', [box(1, CH - .7, .3, S0, s * 9.75, Y1 + (CH - .7) / 2, PZ + .13), box(1.25, .4, .42, S2, s * 9.75, Y1 + .2, PZ + .18), box(1.24, .55, .42, S1, s * 9.75, Y1 + CH - .42, PZ + .18), box(1.4, .16, .5, S2, s * 9.75, Y1 + CH - .08, PZ + .2)]); }
  const PW = 10.45, F = 57.35, bl = (d, a, b, c) => add('plain', box((PW + d) * 2, b - a, F + d - PZ, c, 0, (a + b) / 2, (F + d + PZ) / 2));                            // entablature carried round the portico
  bl(-.04, YC, 12.35, S0); bl(.02, 12.35, 12.72, S0); bl(.12, 12.72, 12.88, S1); bl(-.02, 12.88, 13.56, S1); bl(.14, 13.56, 13.76, S3); bl(.62, 13.76, 13.98, S1); bl(.74, 13.98, YE, S2);
  dent(-PW, PW, F - .12); if (!far) for (const s of [-1, 1]) dent(-2.1, 2.1, 0, { at: [s * (PW - .12), 0, 55], rot: [0, s * PI / 2, 0] });
  if (!far) for (let i = -2; i <= 2; i++) add('plain', [box(.5, .3, 3.6, S1, i * 3.9 + 1.95 * 0, YC - .12, 54.6)]);
  const ph = 3.7, W2 = PW + .74; add('plain', [plate([[-W2 + .3, YE], [W2 - .3, YE], [0, YE + ph - .1]], .3, S0)].map(g => put(g, { at: [0, 0, F - .28] })));
  add('plain', put(plate([[-W2, YE], [-W2 + 1.7, YE], [0, YE + ph - .56], [W2 - 1.7, YE], [W2, YE], [W2, YE + .1], [0, YE + ph + .1], [-W2, YE + .1]], .9, S1), { at: [0, 0, F + .24] }));    // raking cornice
  add('plain', put(plate([[-W2 + 1.5, YE], [-W2 + 2.35, YE], [0, YE + ph - .78], [W2 - 2.35, YE], [W2 - 1.5, YE], [0, YE + ph - .5]], .5, S3), { at: [0, 0, F + .06] }));
  add('roof', [-1, 1].map(s => { const a = Math.atan2(ph, W2), L = Math.hypot(ph, W2); return box(L, .12, F - 50, LEAD, s * W2 / 2, YE + ph / 2 + .08, (F + 50) / 2, 0, 0, -s * a); }));
  if (!far) {                                                                      // the royal arms in Coade stone: lion, shield, unicorn
    const z = F - .02, y = YE + .22, H = 0xdcd6c8, L = [];
    L.push(put(plate([[-.62, .55], [-.45, .16], [0, 0], [.45, .16], [.62, .55], [.62, 1.5], [-.62, 1.5]], .3, H, [], .05), { at: [0, y, z + .1] }), box(.05, 1.3, .1, S3, 0, y + .8, z + .26), box(1.1, .05, .1, S3, 0, y + .85, z + .26), torus(.74, .06, S1, 0, y + .8, z + .16));
    L.push(lathe([[.4, 0], [.44, .14], [.36, .2], [.42, .42], [.2, .6], [0, .64]], H, 10, 0, y + 1.58, z + .1), ball(.09, H, 0, y + 2.3, z + .1)); for (let i = -2; i <= 2; i++) L.push(box(.1, .2, .1, S1, i * .18, y + 1.84, z + .45 - Math.abs(i) * .06));
    for (const s of [-1, 1]) {                                                     // supporters rear up with forefeet on the shield
      const q = (x, yy, zz = .12) => [s * x, y + yy, z + zz], B = (l, n = 8) => L.push(body(l.map(([x, yy, r, zz]) => ({ at: q(x, yy, zz), r })), H, n));
      B([[2.05, .5, .1], [1.95, .62, .3], [1.75, .85, .32], [1.5, 1.2, .3], [1.32, 1.5, .27], [1.24, 1.72, .18]], 10); B([[1.95, .6, .2, .22], [1.6, .42, .16, .25], [1.85, .2, .1, .26], [1.5, .06, .1, .28]]); B([[2.1, .55, .18, 0], [2.3, .35, .13, .02], [2.45, .12, .09, .04], [2.15, .05, .09, .06]]);
      B([[1.4, 1.4, .15, .24], [1.05, 1.42, .1, .28], [.72, 1.3, .08, .28]]); B([[1.5, 1.2, .14, .2], [1.1, 1.05, .1, .28], [.74, .95, .08, .28]]); B([[2.1, .55, .06, 0], [2.6, .7, .05, 0], [2.65, 1.1, .05, 0], [2.4, 1.35, .09, 0], [2.45, 1.5, .03, 0]], 6);
      if (s < 0) { L.push(ball(.3, S1, ...q(1.24, 1.82))); L.push(ball(.2, H, ...q(1.08, 1.88, .28)), box(.2, .14, .2, H, ...q(.94, 1.82, .3))); for (let i = 0; i < 7; i++) L.push(ball(.1, S0, ...q(1.26 + Math.cos(i * .9) * .28, 1.82 + Math.sin(i * .9) * .28, .16))); }
      else { B([[1.3, 1.65, .18], [1.22, 1.9, .15], [1.05, 1.95, .13], [.82, 1.8, .08]]); L.push(rod(q(1.1, 2.04), q(.72, 2.62), .045, H, .008), cyl(.01, .05, .16, H, 5, ...q(1.24, 2.1))); }
    }
    L.push(put(plate([[-2.3, 0], [2.3, 0], [2.5, .22], [-2.5, .22]], .2, S1), { at: [0, y - .2, z + .12] })); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) L.push(k.paint(new k.THREE.SphereGeometry(.24, 7, 5).scale(1.35, .5, .5), i % 2 ? H : S1, s * (2.95 + i * .5), y + .24 - (i % 2) * .08, z + .12, 0, 0, s * (i % 2 ? .5 : -.5))); }
    add('plain', L);
  }
  add('plain', [prism([[-13, 57], [13, 57], [13, 64.5], [6.3, 66.5], [6.3, 89.6], [-5.7, 89.6], [-5.7, 66.5], [-13, 64.5]], .005, .045, 0xa8a294)]);
  // steps, landing, cheek walls with lamps
  add('plain', [box(21.4, Y1, 58 - PZ, S2, 0, Y1 / 2, (58 + PZ) / 2)]); const N = 10; for (let i = 0; i < N; i++) { const h = Y1 * (N - i) / (N + 1); if (far && i % 3) continue; add('plain', box(18.6, h, .36 * (far ? 3 : 1), [S1, S0, 0xc6c0b1][i % 3], 0, h / 2, 58.16 + i * .33 + (far ? .3 : 0))); if (!far) add('plain', box(18.6, .045, .05, S2, 0, h - .024, 58.35 + i * .33)); }
  for (const s of [-1, 1]) {
    add('plain', [box(1.7, 1.55, 3.7, S0, s * 10.2, .775, 59.6), box(1.9, .2, 3.95, S1, s * 10.2, 1.62, 59.65), box(1.86, .4, 3.9, S3, s * 10.2, .2, 59.65)]); if (far) continue;
    const at = [s * 10.2, 1.7, 60.7]; add('paint', [cyl(.2, .26, .3, 0x1c1f21, 8, 0, .15), lathe([[.13, .3], [.16, .5], [.08, .7], [.065, 1.7], [.1, 1.8], [.05, 1.9], [.045, 2.7], [.14, 2.8]], 0x1c1f21, 10), cyl(.05, .3, .18, 0x1c1f21, 8, 0, 3.42), ball(.06, 0x1c1f21, 0, 3.55), ...[0, 1, 2, 3].map(i => rod([Math.sin(i * PI / 2) * .15, 2.8, Math.cos(i * PI / 2) * .15], [Math.sin(i * PI / 2) * .27, 3.34, Math.cos(i * PI / 2) * .27], .015, 0x1c1f21, .015, 5))], { at }); add('glow', cyl(.24, .13, .52, 0xffdfae, 10, 0, 3.07), { at });
  }
  if (!far) for (const x of [-2.6, 2.6]) add('glow', box(.2, .42, .18, 0xffd9a0, x, 5.1 - .4, PZ + .22)), add('paint', [box(.28, .07, .26, 0x1c1f21, x, 4.95, PZ + .2), box(.24, .06, .22, 0x1c1f21, x, 4.46, PZ + .2)]);

  // ---------- Smirke's dome: brick base, octagonal drum, copper
  const DZ = 43.3, octo = (a, y0, y1, h) => prism(Array.from({ length: 8 }, (_, i) => { const q = PI / 8 + i * PI / 4, r = a / Math.cos(PI / 8); return [Math.sin(q) * r, Math.cos(q) * r + DZ]; }), y0, y1, h);
  const face = (a, f) => { for (let i = 0; i < 8; i++) { const q = i * PI / 4, o = f(i); for (const s in o) add(s, o[s], { at: [Math.sin(q) * a, 0, DZ + Math.cos(q) * a], rot: [0, q, 0] }); } };
  const D0 = 17.3, D1 = 24.6, DA = 6.7, DW = 2 * DA * Math.tan(PI / 8);
  add('brick', [box(15.4, D0 - YE, 15.4, BR2, 0, (D0 + YE) / 2, DZ)]); add('plain', [box(15.8, .22, 15.8, S1, 0, D0 - .1, DZ), box(15.6, .2, 15.6, S2, 0, D0 - .34, DZ), octo(DA + .5, D0, D0 + .55, S2), octo(DA + .36, D0 + .55, D0 + .75, S1)]);
  add('plain', octo(DA - .5, D0, D1, 0x6d685e));
  face(DA, i => {
    const w = 1.75, h = 4.7, y = D0 + 1.45, o = { plain: [], window: [], paint: [] }, sl = DA + .001, V = D0 + .7, H = D1 - V; const op = { x: 0, y: y - V, w, h, rise: 'round' };
    o.plain.push(far ? box(DW, H, .5, S0, 0, V + H / 2, -.25) : strip(put(wallWith(DW, H, .5, i % 2 ? S0 : 0xc7c1b2, [op]), { at: [0, V, -.25] }))); const p = panes(w, h, 'round', 3, 6), at = { at: [0, y, far ? .4 : 0] }; o.window.push(...put(p.window, at)); o.paint.push(...put(p.paint, at));
    for (const s of [-1, 1]) { const x = s * (DW / 2 - .42); o.plain.push(box(.62, H - .4, .22, S1, x, V + H / 2, .08)); if (!far) o.plain.push(box(.78, .34, .34, S2, x, V + .17, .1), box(.74, .12, .3, S2, x, D1 - .62, .1), box(.8, .22, .36, S1, x, D1 - .32, .1)); }
    if (!far) { o.plain.push(box(w + .7, .18, .3, S1, 0, y - .1, .1), box(.3, .46, .16, S1, 0, y + h + .12, .09)); for (const s of [-1, 1]) o.plain.push(box(.2, h - w / 2, .1, S1, s * (w / 2 + .1), y + (h - w / 2) / 2, .04), box(.34, .16, .16, S2, s * (w / 2 + .13), y + h - w / 2, .07)); o.plain.push(arch(w, h, .2, .1, S1).translate(0, y, 0)); }
    return o;
  });
  add('plain', [octo(DA + .12, D1 - .2, D1 + .35, S0), octo(DA + .05, D1 + .35, D1 + .8, S1), octo(DA + .3, D1 + .8, D1 + 1, S3), octo(DA + .72, D1 + 1, D1 + 1.2, S1), octo(DA + .85, D1 + 1.2, D1 + 1.36, S2), octo(DA + .1, D1 + 1.36, D1 + 2, S0), octo(DA + .22, D1 + 2, D1 + 2.14, S1)]);
  const G0 = 0x97ada3, Y0 = D1 + 2.1, DR = DA - .15, DH = 7.9, nV = far ? 6 : 14, nH = far ? 1 : 6, dome = t => { const a = t * PI / 2 * .93; return [DR * Math.cos(a) ** .92, Y0 + .5 + DH * Math.sin(a) / Math.sin(PI / 2 * .93)]; };
  add('roof', octo(DR + .12, Y0, Y0 + .5, 0x889e94)); face(0, i => {
    const rows = [], tn = Math.tan(PI / 8), o = { roof: [] }; for (let v = 0; v <= nV; v++) { const [a, y] = dome(v / nV), r = []; for (let j = 0; j <= nH; j++) r.push([(j / nH * 2 - 1) * a * tn, y, a]); rows.push(r); }
    o.roof.push(shade(skin(rows, G0), (x, y, z, c) => { const j = Math.round((x / (z * tn) + 1) * nH / 2), st = hash(i * 13 + j, 3); c.multiplyScalar(.86 + st * .2 - (y - Y0) * .004); if (st > .72) c.lerp(new k.THREE.Color(0x5e6f62), .3); }));
    return o;
  });
  for (let i = 0; i < 8; i++) { const q = PI / 8 + i * PI / 4, pts = Array.from({ length: far ? 4 : 11 }, (_, v) => { const [a, y] = dome(v / (far ? 3 : 10)), r = a / Math.cos(PI / 8); return [Math.sin(q) * r, y, DZ + Math.cos(q) * r]; }); add('roof', k.tube(pts, .15, 0xa3b7ad, far ? 4 : 14, far ? 3 : 6)); }
  const LY = Y0 + .5 + DH; add('roof', [octo(1.1, LY - .35, LY + .15, 0x889e94), octo(.62, LY + .15, LY + 1.35, 0x7c9288), octo(.92, LY + 1.35, LY + 1.52, 0xa3b7ad), lathe([[.8, LY + 1.52], [.66, LY + 1.85], [.3, LY + 2.2], [.1, LY + 2.4], [.08, LY + 2.9]], G0, 8, 0, 0, DZ)]); add('metal', ball(.24, 0xb79a55, 0, LY + 3, DZ)); add('metal', cyl(.02, .04, 1.1, 0xb79a55, 6, 0, LY + 3.7, DZ));
  if (!far) face(.62, () => ({ window: [shade(card(.3, .8, 0, LY + .75, .02), (x, y, z, c) => c.set(0x20282d))] }));

  // ---------- the long plain wings behind, with round-headed windows, and the glazed hall between
  const WH = 12.9; const wing = (s, z1, w) => {
    const L = BZ - z1, zc = (BZ + z1) / 2, n = Math.round(L / 4.1), X = i => (i - (n - 1) / 2) * L / n; const bays = m => m.flatMap(x => [{ x, y: 2.5, w: 1.25, h: 2.55, rise: 'round', kind: 'r', r: 4 }, { x, y: 6.35, w: 1.25, h: 2.4, rise: 'round', kind: 'r', r: 4 }, { x, y: 9.9, w: 1.25, h: 2, rise: 'round', kind: 'r', r: 4, c: 2 }]);
    wall(L, WH, bays(Array.from({ length: n }, (_, i) => X(i))), { at: [s * 27.4, 0, zc], rot: [0, s * PI / 2, 0] }, { hex: BR2, band: false });
    wall(w, WH, bays([-4, 0, 4].filter(x => Math.abs(x) < w / 2 - 1)), { at: [s * (27.4 - w / 2), 0, z1], rot: [0, PI, 0] }, { hex: BR2, band: false });
    const cx = s * (27.4 - w / 2); if (z1 < -50) wall(-46.4 - z1, WH, bays([-2.7, 1.9]), { at: [s * (27.4 - w), 0, (z1 - 46.4) / 2], rot: [0, -s * PI / 2, 0] }, { hex: BR2, band: false }); add('brick', box(w - 1, WH - .2, L - .5, 0x5b5140, cx, WH / 2, zc + .25)); add('brick', box(.4, 2, L - 1, BR2, s * (27.4 - w) + s * .25, WH - 1, zc));
    add('plain', [box(w + .1, .7, L, S3, cx, .35, zc - .06), box(w + .16, .2, L, S1, cx, 5.75, zc - .09), box(w + .5, .24, L + .1, S1, cx, WH + .1, zc - .2), box(w + .8, .2, L + .1, S2, cx, WH + .3, zc - .35)]);
    add('roof', put(k.roof(L + .4, w + .6, 3.1, SLATE, 'hip'), { at: [cx, WH + .4, zc - .2], rot: [0, PI / 2, 0] })); const m = far ? 2 : 4; for (let i = 0; i < m; i++) { const z = z1 + 9 + i * (L - 16) / (m - 1); add('brick', box(1, 3, 2.4, BR2, cx, WH + 3, z)); add('plain', box(1.3, .2, 2.7, S2, cx, WH + 4.5, z)); if (!far) for (const q of [-.7, 0, .7]) add('matte', cyl(.13, .17, .6, 0x9a5b3e, 7, cx, WH + 4.9, z + q)); }
    if (!far) for (let i = 1; i < n; i += 4) add('paint', [cyl(.06, .06, WH, 0x23272a, 6, s * 27.52, WH / 2, zc + (X(i) + X(i - 1)) / 2), box(.2, .3, .3, 0x23272a, s * 27.54, WH - .3, zc + (X(i) + X(i - 1)) / 2)]);
  }; wing(-1, -57.7, 13); wing(1, -46.6, 13);
  const HL = BZ + 46.4, HC = (BZ - 46.4) / 2; add('plain', [box(29, 11.6, HL, 0x9c988d, 0, 5.8, HC), box(29.2, .5, .5, S2, 0, 11.6, -46.4)]); add('roof', box(29, .15, HL, LEAD, 0, 11.7, HC));
  { const r = [], q = 9, rr = (a, o) => [Math.sin(a) * (11.2 + o), 6.6 + Math.cos(a) * (11.2 + o)], A = 1.02, z0 = -45.8, z1 = 33.8, n = far ? 6 : 12; const v = [z1, z0].map(z => Array.from({ length: n + 1 }, (_, i) => { const [x, y] = rr(A * (i / n * 2 - 1), 0); return [x, y, z]; })); P.window.push(skin(v, 0x4d5f68)); 
    add('window', [z0, z1].map((z, e) => { const g = plate([...Array.from({ length: n + 1 }, (_, i) => rr(A * (1 - i / n * 2), -.05)), [-9.5, 11.6], [9.5, 11.6]], .1, 0x4d5f68); return put(g, { at: [0, 0, z] }); }));
    const m = far ? 7 : 21; for (let i = 0; i < m; i++) add('metal', skin([.09, -.09].map(d => Array.from({ length: n + 1 }, (_, j) => { const [x, y] = rr(A * (j / n * 2 - 1), .1); return [x, y, z0 + (z1 - z0) * i / (m - 1) + d]; })), 0xc3c7c8)); if (!far) for (let j = 0; j <= 8; j++) { const [x, y] = rr(A * (j / 4 - 1), .06); add('metal', box(.1, .1, z1 - z0, 0xc3c7c8, x, y, HC)); } }
  add('window', shade(card(20, 7.6, 0, 5.3, 0), (x, y, z, c) => c.set(0x2a343a)), { at: [0, 0, -46.68], rot: [0, PI, 0] }); if (!far) add('metal', [...Array.from({ length: 11 }, (_, i) => box(.12, 7.6, .2, 0x8b9193, (i - 5) * 2, 5.3, -46.72)), ...[1.5, 3.9, 6.5, 9.1].map(y => box(20.1, .14, .2, 0x8b9193, 0, y, -46.72))]);

  // ---------- the 15-inch guns, side by side on their mounting, aimed at Lambeth Road
  const GR = 0xa9afb0, GD = 0x8d9496, DK = 0x24282a, g15 = [], EL = .075, AX = 1.72, HY = 2.95;
  const turned = (pts, hex, seg) => { const o = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], a = pts[i - 1], b = pts[i + 1], e = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]), t = Math.min(.25, .025 / l); return [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; }; if (a && !far) o.push(e(p, a)); if (far || !a || !b) o.push(p); if (b && !far) o.push(e(p, b)); } return lathe(o, hex, seg); };
  const ring2 = (R, r, hex, ...p) => k.paint(new k.THREE.TorusGeometry(R, r, 5, 26), hex, ...p);
  const tubeG = () => {
    const s = far ? 10 : 28, g = [turned([[0, 0], [.72, 0], [.78, .06], [.78, 1.15], [.74, 1.22], [.74, 2.9], [.7, 2.98], [.7, 5.2], [.655, 5.28], [.63, 7.6], [.585, 7.68], [.5, 10.6], [.475, 10.68], [.37, 15.3], [.355, 15.9], [.4, 16.25], [.4, 16.5], [.37, 16.53], [.2, 16.53]], GR, s), lathe([[.2, 16.53], [.19, 16.3], [.19, 14.2], [0, 14.1]], DK, far ? 8 : 24)];
    if (!far) { g.push(ring2(.79, .03, GD, 0, .5, 0, PI / 2), ring2(.745, .025, GD, 0, 2.2, 0, PI / 2), cyl(.5, .5, .16, GD, 28, 0, -.06), cyl(.4, .43, .2, 0x7b8385, 24, 0, -.16), cyl(.12, .12, .3, 0x9a8250, 12, 0, -.3), ring2(.33, .035, 0x9a8250, 0, -.27, 0, PI / 2)); for (let i = 0; i < 12; i++) g.push(cyl(.035, .035, .06, 0x6d7577, 6, Math.sin(i * PI / 6) * .62, -.02, Math.cos(i * PI / 6) * .62)); g.push(box(.3, .5, .42, GD, .72, .4, 0), box(.12, 1, .12, 0x7b8385, .84, .45, .2)); }
    return merge(g);
  };
  const piv = 6.6, axY = z => HY + z * Math.tan(EL), base = tubeG();
  for (const s of [-1, 1]) g15.push(put(base.clone(), { rot: [PI / 2 - EL, 0, 0], at: [s * AX, HY - Math.sin(EL) * piv, -Math.cos(EL) * piv] }));
  const mount = (z, rad, w, th) => {                                               // steel trestle with a saddle for each gun
    const y = axY(z), out = [[-w, .4], [w, .4], [w - .35, y - .25], [AX + rad + .12, y]]; for (const c of [AX, -AX]) { for (let i = 0; i <= 10; i++) { const a = -i / 10 * PI; out.push([c + Math.cos(a) * rad, y + Math.sin(a) * rad]); } if (c > 0) out.push([AX - rad - .1, y], [AX - rad - .25, y - .22], [-AX + rad + .25, y - .22], [-AX + rad + .1, y]); } out.push([-AX - rad - .12, y], [-w + .35, y - .25]);
    const holes = far ? [] : [[-1.7, .72], [0, .6], [1.7, .72]].map(([x, r]) => Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * PI / 6) * r * .42, 1.12 + Math.sin(i * PI / 6) * r * .42])); g15.push(put(plate(out, th * .24, GD, holes, 0), { at: [0, 0, z - th / 2] }), put(plate(out, th * .24, GD, holes, 0), { at: [0, 0, z + th / 2] }));
    g15.push(box(w * 2 + .3, .14, th + .6, 0x7b8385, 0, .46, z)); for (const s of [-1, 1]) g15.push(put(box(.12, y - .7, th, GD, 0, 0, 0), { at: [s * (w - .17), .4 + (y - .65) / 2, z], rot: [0, 0, s * .35 / (y - .65)] })); if (!far) { g15.push(box(.12, 1.8, th, GD, -.68, 1.3, z), box(.12, 1.8, th, GD, .68, 1.3, z)); for (const c of [-AX, AX]) { g15.push(put(ring2(rad + .04, .06, 0x7b8385), { at: [c, y, z - th / 2] }), put(ring2(rad + .04, .06, 0x7b8385), { at: [c, y, z + th / 2] })); const st = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI; return [Math.cos(a) * (rad + .05), Math.sin(a) * (rad + .05)]; }); g15.push(put(skin([th / 2, -th / 2].map(q => st.map(([x, yy]) => [-x, yy, q])), GD), { at: [c, y, z] })); } for (let i = 0; i < 9; i++) for (const q of [-1, 1]) g15.push(cyl(.05, .05, .1, 0x6d7577, 6, (i - 4) * w / 4.3, .57, z + q * (th / 2 + .2))); }
  };
  mount(-4.7, .76, 3.1, 1.5); mount(1.9, .62, 3, 1.1);
  add('paint', g15.map(g => shade(g, (x, y, z, c) => c.multiplyScalar(y < .9 ? .84 : 1))), { at: [GUN[0], 0, GUN[1]] });
  // plinth, planting, shells, the plate that tells the story
  { const t = { at: [GUN[0], 0, GUN[1]] }, kerb = (x, z, w, d) => rbox(w, .42, d, .04, S2, x, .21, z); add('plain', [kerb(0, 6.75, 8.2, .4), kerb(0, -7.75, 8.2, .4), kerb(-3.9, -.5, .4, 14.1), kerb(3.9, -.5, .4, 14.1)], t); add('plain', [box(7.5, .32, 14.2, 0x8e897d, 0, .16, -.5), box(6.9, .1, 2.8, S3, 0, .36, -4.7), box(6.7, .1, 2.4, S3, 0, .36, 1.9)], t);
    add('matte', box(7.3, .1, 2.6, 0x3d3226, 0, .34, 5.1), t); if (!far) { const blade = hexes => { const V = [], C = []; for (let j = 0; j < 5; j++) { const a = j * 1.26, r = .1 + .05 * (j % 2), u = Math.cos(a), v = Math.sin(a); V.push(u * .03 - v * .045, 0, v * .03 + u * .045, u * .03 + v * .045, 0, v * .03 - u * .045, u * r, 1 - (j % 3) * .2, v * r); } const g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(V, 3)); g.computeVertexNormals(); return k.paint(g, hexes); };
      for (let i = 0; i < 230; i++) { const x = (hash(i, 1) - .5) * 6.9, z = 3.95 + hash(i, 2) * 2.35, h = .2 + hash(i, 3) * .24, a = hash(i, 4) * PI; if (Math.abs(Math.abs(x) - 3.15) < .3 && z < 4.1) continue; add('leaf', put(blade([0x55703a, 0x486333, 0x62803f][i % 3]), { at: [x, .38, z], rot: [0, a, 0], scale: [1.5, h, 1.5] }), t); if (i % 3 === 0) add('leaf', cyl(.085, .02, .05, i % 7 ? 0xb8261b : 0xcb4428, 6, x + .03, .4 + h, z), t); } }
    for (const s of [-1, 1]) { add('metal', far ? cyl(.05, .2, 1.6, 0x5d6468, 8, s * 3.1, 1.15, 3.4) : [cyl(.185, .175, .1, 0x5d6468, 24, 0, .05), cyl(.19, .19, .07, 0xb0703c, 24, 0, .16), lathe([[.185, .1], [.19, .12], [.19, .95], [.182, 1.1], [.15, 1.3], [.09, 1.5], [.03, 1.6], [0, 1.61]], 0x646b6e, 24)].map(g => g.translate(s * 3.15, .36, 3.35)), t); if (!far) add('paint', cyl(.1935, .1935, .05, 0xa8322a, 24, s * 3.15, .36 + .93, 3.35), t); }
    if (!far) add('paint', [box(1.3, .7, .05, 0x23282b, 0, .72, 7.02, -.35), box(.08, .5, .08, 0x23282b, -.5, .4, 6.95), box(.08, .5, .08, 0x23282b, .5, .4, 6.95)], t); }

  // ---------- extras: inscription, and the piece of the Berlin Wall beside the path
  const extra = [];
  if (!far) {
    const E = (g, ...a) => extra.push(k.decal(put(put(g, a[0]), { rot: [0, TURN, 0] }), ...a.slice(1)));
    E(card(19.6, .62), { at: [0, 13.22, F - .01] }, 2048, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#4b463c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 50px Cinzel, 'Times New Roman', Georgia, serif`; c.fillText('HEN · VIII · REGE · FVNDATVM · CIVIVM · LARGITAS · PERFECIT', w / 2, h / 2 + 3, w - 40); }, { clear: true, key: 'iwm-frieze', rough: .9 });
    E(card(1.24, .64), { at: [GUN[0], .725, GUN[1] + 7.05], rot: [-.35, 0, 0] }, 512, 264, (c, w, h) => { c.fillStyle = '#23282b'; c.fillRect(0, 0, w, h); c.fillStyle = '#e4e1d6'; c.textAlign = 'center'; c.font = `600 54px ${k.FONT}`; c.fillText('15-INCH NAVAL GUNS', w / 2, 80, w - 40); c.font = `400 33px ${k.FONT}`; c.fillText('Each weighs about 100 tons', w / 2, 150, w - 40); c.fillText('and is over 16 metres long', w / 2, 200, w - 40); }, { key: 'iwm-guns' });
    E(card(1.19, 3.5), { at: [WALL[0], 1.85, WALL[1] + .09] }, 256, 752, (c, w, h) => {
      c.fillStyle = '#3f8f9b'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = ['rgba(255,255,255,.07)', 'rgba(20,50,60,.1)', 'rgba(60,60,55,.09)'][i % 3]; c.fillRect(hash(i, 1) * w, hash(i, 2) * h, 4 + hash(i, 3) * 40, 2 + hash(i, 4) * 26); }
      const el = (x, y, a, b, f) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fillStyle = f; c.fill(); c.lineWidth = 7; c.strokeStyle = '#14181a'; c.stroke(); }; el(80, 130, 46, 62, '#eceae0'); el(176, 130, 46, 62, '#eceae0'); el(92, 148, 13, 20, '#14181a'); el(164, 148, 13, 20, '#14181a'); el(128, 430, 112, 205, '#c23a33'); el(128, 430, 88, 176, '#17191b');
      c.fillStyle = '#f1eee2'; c.textAlign = 'center'; c.font = `800 48px ${k.FONT}`; c.fillText('CHANGE', w / 2, 390, 150); c.fillText('YOUR', w / 2, 446, 150); c.fillText('LIFE', w / 2, 502, 150); c.fillStyle = 'rgba(90,86,78,.75)'; for (let i = 0; i < 40; i++) c.fillRect(hash(i, 6) * w, h - hash(i, 7) ** 2 * 90 - 6, 26, 14);
    }, { key: 'iwm-wall', rough: .85 });
  }
  add('plain', [rbox(1.2, 3.6, .17, .02, far ? 0x3f8f9b : 0xa9a69c, WALL[0], 1.8, WALL[1]), box(1.2, .22, 1.4, 0x9a978d, WALL[0], .11, WALL[1] - .2 + .4)]);

  const parts = {}; for (const s in P) if (P[s].length) parts[s] = put(merge(P[s].map(g => g.index ? g.toNonIndexed() : g)), { rot: [0, TURN, 0] });
  for (const s of ['plain', 'brick']) { extra.push({ geo: parts[s], mat: flood(k, s) }); delete parts[s]; }
  return { parts, extra };
}
