// Hungerford railway bridge between the two Golden Jubilee footbridges.
// Built in its own frame: u (x) along the bridge towards the South Bank, v (z) across it towards Westminster; turned onto the map at the end.
// Footways y = 0, river -5.2. The game's own map already draws plain footway slabs with walls 1.08 m high, and a ballast bed from 5.4 to 7.9 m: this dresses both.
const YAW = -0.46199, CS = Math.cos(YAW), SN = Math.sin(YAW);
const map = (u, v) => [u * CS + v * SN, -u * SN + v * CS];
const ring = (u, v, a, b) => [[u - a, v - b], [u + a, v - b], [u + a, v + b], [u - a, v + b]].map(p => map(...p));
// each footbridge: centre line, which side is away from the trains, where its walls run, where the north A-frame stands
const DOWN = { v: -14.42, s: -1, u0: -111.9, u1: 151.9, a: -117.6 }, UP = { v: 35.12, s: 1, u0: -118.2, u1: 150.5, a: -122.6 };
const PIERS = [-65.9, -14.4, 37.1, 88.6], VEE = 88.6, SOUTH = 137;
export const meta = {
  id: 'hungerford_bridge', name: 'Hungerford and Golden Jubilee Bridges',
  about: "The railway still uses brick piers from Brunel's 1845 footbridge, whose chains now hold up the Clifton Suspension Bridge.",
  kind: 'landmark',
  at: [51.5063, -0.1203],
  replaces: [],
  solid: [DOWN, UP].flatMap(B => [-2.7, 2.7].map(d => ring(B.a + d, B.v + B.s * 3.75, .6, .6))),
};
const WH = 0xe9ebe8, WH2 = 0xd5d9d8, STEEL = 0xa9afb1, CONC = 0xb4b0a6, CONC2 = 0x8d8a7f, IRON = 0x7d706a, IRON2 = 0x6a5e59, BRICK = 0x7e5444, STONE = 0xa9a292, GL = 0x1b2228;

export function build(k, detail) {
  const { THREE, box, cyl, prism, paint, put, lathe, shade, skin, hash } = k, far = detail > 0, P = {}, flood = []; // flood: masts and rods, white by day and floodlit after dark
  const add = (s, ...g) => { (P[s] ??= []).push(...g.flat(5).filter(Boolean)); }, V = p => new THREE.Vector3(...p), mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
  const beam = (a, b, w, h, hex) => { const A = V(a), B = V(b), d = B.clone().sub(A), L = d.length(); d.normalize(); let sx = new THREE.Vector3(0, 1, 0).cross(d); if (sx.lengthSq() < 1e-3) sx.set(1, 0, 0); sx.normalize(); const sy = d.clone().cross(sx), g = new THREE.BoxGeometry(w, h, L); g.applyMatrix4(new THREE.Matrix4().makeBasis(sx, sy, d).setPosition(A.add(B).multiplyScalar(.5))); return paint(g, hex); };
  // round bar without end caps
  const bar = (a, b, r, hex, n = 5, r2 = r) => { const A = V(a), B = V(b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r2, r, d.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const m = A.add(B).multiplyScalar(.5); return paint(g, hex, m.x, m.y, m.z); };
  // cigar-shaped strut
  const cigar = (a, b, r, hex) => { const A = V(a), B = V(b), d = B.clone().sub(A), L = d.length(), prof = far ? [[.4, 0], [1, .5], [.36, 1]] : [[.36, 0], [.62, .12], [.86, .28], [1, .47], [.92, .65], [.72, .82], [.4, 1]], g = lathe(prof.map(([q, t]) => [q * r, t * L]), hex, far ? 6 : 16); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...a); return g; };
  const stadium = (u, a, v0, v1, n = far ? 3 : 8) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI; p.push([u + Math.cos(t) * a, v1 + Math.sin(t) * a]); } for (let i = 0; i <= n; i++) { const t = Math.PI + i / n * Math.PI; p.push([u + Math.cos(t) * a, v0 + Math.sin(t) * a]); } return p; };
  const tide = g => shade(g, (x, y, z, c) => { if (y < -4) c.multiplyScalar(.52); });

  // ---------- footbridges
  const HY = 21.5, HO = 9.3, FO = 3.75, DIST = [6.6, 10.4, 13.4, 15.8, 17.8, 19.5, 20.9];
  // head of a pylon: a pin, a cap, and a pair of wing plates below it that gather the rods. Returns where rod i leaves on side d
  function head(B, u, y, o, vee) {
    const v = B.v + B.s * o, wing = i => [.42 + i * .2, -.55 - i * .27];
    if (!far) {
      add('paint', cyl(.1, .3, .5, WH, 12, u, y + .22, v), cyl(.31, .31, .22, WH2, 12, u, y - .12, v));
      for (const d of [-1, 1]) for (const e of [-.17, .17]) { const s = [[0, .05], [.3, 0], [2.02, -2.42], [1.72, -2.62], [.14, -1.25], [0, -1.3]].map(([a, b]) => [a * d, b]); add('paint', put(k.plate(d < 0 ? s.reverse() : s, .05, WH), { at: [u, y - .1, v + e] })); }
      for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const [a, b] = wing(i); add('metal', put(cyl(.075, .075, .5, STEEL, 6, 0, 0, 0, Math.PI / 2), { at: [u + d * a, y + b, v] })); }
    } else add('paint', beam([u - 1.6, y - 2.2, v], [u, y, v], .3, .4, WH), beam([u + 1.6, y - 2.2, v], [u, y, v], .3, .4, WH));
    return (d, i) => { const [a, b] = wing(i); return [u + d * a, y + b, v]; };
  }
  // fan of rods from a head down to both edges of the deck
  function fan(B, u, at, d, reach = 1) {
    for (let i = 0; i < 7; i++) { if (far && i % 3) continue; for (const e of [-1, 1]) {
      const a = at(d, i), x = u + d * DIST[i] * reach; if (x < B.u0 + .4 && d < 0) continue; const wide = e === B.s ? 2.88 : 3.62, b = [x, wide > 3 ? .02 : -.12, B.v + e * wide]; // the inner rods stand off on brackets so that they clear riders' heads
      const c = [a[0], a[1], a[2] + e * .17]; flood.push(bar(c, b, far ? .085 : .042, WH, far ? 3 : 5)); if (far) continue;
      add('paint', bar(mix(b, c, .012), mix(b, c, .055), .064, WH2, 6)); // turnbuckle
      add('paint', box(.3, .26, .22, WH2, x, b[1] - .1, b[2])); if (wide > 3) add('paint', beam([x, -.2, B.v + e * 2.8], [x, -.08, B.v + e * 3.66], .14, .2, WH));
    } }
  }
  function backstays(B, u, at, y) { // pair of rods over to the railway side, a strut to the deck, and tie-downs to the pier
    const n = [u, -.55, B.v - B.s * 4.3]; for (const d of [-1, 1]) flood.push(bar([u + d * .3, y - .5, at[2]], [u + d * .3, n[1], n[2]], far ? .09 : .055, WH, far ? 3 : 6)); if (far) return;
    add('paint', box(1, .36, .36, WH2, ...n), beam([u - .3, -.6, n[2]], [u - 1.6, -.7, B.v - B.s * 2.7], .16, .2, WH), beam([u + .3, -.6, n[2]], [u + 1.6, -.7, B.v - B.s * 2.7], .16, .2, WH), bar([u - .3, -.6, n[2]], [u - .3, -3.6, n[2]], .07, WH, 6), bar([u + .3, -.6, n[2]], [u + .3, -3.6, n[2]], .07, WH, 6));
  }
  for (const B of [DOWN, UP]) {
    const v = B.v, L = B.u1 - B.u0, m = (B.u0 + B.u1) / 2, out = B.s;
    // deck: thin concrete slab with a chamfered edge
    add('plain', box(L, .1, 4.4, 0x9c9a94, m, -.13, v));
    for (const e of [-1, 1]) {
      const sec = [[2.62, .1], [2.98, .02], [2.98, -.34], [2.5, -.95], [1.7, -1.84], [0, -1.9]], rows = sec.map(([a, y]) => [[B.u0, y, v + e * a], [B.u1, y, v + e * a]]); let g = skin(e > 0 ? rows.map(r => [r[1], r[0]]) : rows, CONC, { smooth: false }); add('plain', g);
      // walls faced in pale steel, with posts, a cap and a lit tubular handrail
      add('metal', box(L, 1, .05, 0x868e92, m, .52, v + e * 2.15)); if (!far) for (let i = 0; i < 7; i++) add('metal', box(L, .026, .03, 0xd3d8da, m, .2 + i * .125, v + e * 2.105)); add('paint', box(L, .78, .06, 0xc9cecf, m, .64, v + e * 2.66), box(L, .07, .62, WH2, m, 1.125, v + e * 2.4), box(L, .16, .07, 0x6f7577, m, .06, v + e * 2.11));
      add('glow', box(L, .035, .05, 0x8c8470, m, 1.075, v + e * 2.075)); if (far) continue;
      add('metal', bar([B.u0, 1.24, v + e * 2.14], [B.u1, 1.24, v + e * 2.14], .032, 0xc5cacc, 8)); const n = Math.round(L / 2.06);
      for (let i = 0; i <= n; i++) { const u = B.u0 + i / n * L; add('paint', box(.07, .98, .05, WH, u, .58, v + e * 2.095), box(.07, .8, .09, WH, u, .62, v + e * 2.7)); if (i % 2 === 0) add('metal', box(.04, .1, .04, STEEL, u, 1.19, v + e * 2.14)); }
      for (let i = 0; i < L / 6.18; i++) add('plain', box(.05, .4, .05, CONC2, B.u0 + (i + .5) * 6.18, -.16, v + e * 2.975));
    }
    // ordinary pylons lean out over the river
    for (const u of [...PIERS.filter(p => p !== VEE), SOUTH]) {
      const foot = [u, -3.1, v + out * FO], tip = [u, HY, v + out * HO], at = head(B, u, HY, HO); flood.push(cigar(foot, tip, .56, WH));
      if (!far) add('metal', cyl(.42, .6, .5, STEEL, 16, u, -3.2, v + out * FO)); add('plain', cyl(1, 1.3, .8, CONC, far ? 6 : 16, u, -3.7, v + out * FO));
      fan(B, u, at, -1); fan(B, u, at, 1, u === SOUTH ? .66 : 1); backstays(B, u, tip, HY);
    }
    // the great V at Brunel's pier leans the other way, in towards the trains
    { const f = v + out * 12.2, fan2 = 5.2; add('stone', prism(stadium(VEE, 4.1, f - 1.6, f + 1.6), .05, 1.3, STONE)); add('plain', cyl(1.5, 2, 1, CONC, far ? 6 : 20, VEE, 1.7, f));
      for (const d of [-1, 1]) { const foot = [VEE + d * .55, 2.1, f], tip = [VEE + d * fan2, HY + .6, v + out * 6.6], at = head(B, tip[0], tip[1], 6.6); flood.push(cigar(foot, tip, .62, WH)); fan(B, VEE, at, d); for (const e of [-.3, .3]) flood.push(bar([tip[0] + e, tip[1] - .5, tip[2]], [VEE + d * 1.6 + e, 1.2, f + out * 4.2], far ? .09 : .055, WH, far ? 3 : 6)); }
      add('paint', bar([VEE - fan2, HY + .3, v + out * 6.6], [VEE + fan2, HY + .3, v + out * 6.6], .12, WH, far ? 3 : 8)); }
    // A-frame on the Embankment
    { const tip = [B.a, HY + 2, v + out * HO], at = head(B, B.a, HY + 2, HO); for (const d of [-1, 1]) { const foot = [B.a + d * 2.7, .55, v + out * FO]; flood.push(cigar(foot, tip, .46, WH)); add('plain', cyl(.5, .58, .55, CONC, far ? 6 : 16, foot[0], .27, foot[2])); }
      const t = .45, p = d => mix([B.a + d * 2.7, .55, v + out * FO], tip, t); add('paint', bar(p(-1), p(1), .13, WH, far ? 3 : 10));
      fan(B, B.a, at, 1); for (const e of [-.35, .35]) flood.push(bar([B.a + e, HY + 1.4, tip[2]], [B.a + e, .3, v + out * (FO + 13)], far ? .09 : .055, WH, far ? 3 : 6)); }
  }

  // ---------- the railway: wrought-iron lattice girders on iron cylinders, and Brunel's brick piers
  const N0 = -110.6, S1 = 194.2, stops = [N0, ...PIERS, 121, 149.5, S1], VS = [-5.45, 9.3, 26.45], Y0 = 4.35, Y1 = 9.05, RM = (N0 + S1) / 2, RL = S1 - N0;
  VS.forEach((v, gi) => { const outer = gi !== 1;
    for (const y of [Y0, Y1]) { add('matte', box(RL, .07, .78, IRON2, RM, y + (y === Y0 ? -.2 : .2), v)); for (const e of [-.27, .27]) add('matte', box(RL, .42, .07, IRON, RM, y, v + e)); }
    for (let s = 0; s < stops.length - 1; s++) { const a = stops[s], b = stops[s + 1], n = Math.max(6, Math.round((b - a) / (far ? 8.6 : 4.3))), w = (b - a) / n, X = i => a + i * w;
      for (let i = 0; i <= n; i++) { const end = i === 0 || i === n; if (!end || s === 0 || i === n) add('matte', box(end ? .7 : .24, Y1 - Y0, end ? .62 : .4, end ? IRON2 : IRON, X(i), (Y0 + Y1) / 2, v)); }
      for (let i = 0; i < n; i++) { if (far && !outer) break; for (const e of far ? [0] : [-.2, .2]) { const up = [X(i), Y0, v + e], hi = [X(i + 1), Y1, v + e]; add('matte', beam(up, hi, .06, .3, IRON), beam([X(i), Y1, v + e * .7], [X(i + 1), Y0, v + e * .7], .06, .24, IRON2)); }
        if (!far && outer) { const e = Math.sign(gi - 1) * .33; add('matte', put(cyl(.27, .27, .1, IRON2, 8, 0, 0, 0, Math.PI / 2), { at: [X(i) + w / 2, (Y0 + Y1) / 2, v + e * .8] }), put(cyl(.16, .16, .12, 0x8a7a70, 6, 0, 0, 0, Math.PI / 2), { at: [X(i), Y0, v + e] }), put(cyl(.16, .16, .12, 0x8a7a70, 6, 0, 0, 0, Math.PI / 2), { at: [X(i), Y1, v + e] })); } } } });
  // floor: cross girders, ballast, five tracks
  add('matte', box(RL, .26, 31.2, IRON2, RM, 5.24, 10.5)); add('cloth', box(RL, .1, 30.4, 0x857d72, RM, 6.93, 10.5)); for (const v of [-5, 26]) add('matte', box(RL, 1.62, .1, IRON2, RM, 6.18, v));
  const nc = far ? 34 : 116; for (let i = 0; i <= nc; i++) add('matte', box(.3, .72, 31.4, i % 2 ? IRON : IRON2, N0 + .4 + i / nc * (RL - .8), 4.78, 10.5)); if (!far) for (const v of [1.2, 4.7, 14, 18.4, 22.3]) add('matte', box(RL, .4, .3, IRON, RM, 5, v));
  for (const v of [1.2, 4.7, 14, 18.4, 22.3]) { for (const e of far ? [0] : [-.75, .75]) add('metal', box(RL, .15, far ? 1.3 : .08, 0x6d655c, RM, 7.1, v + e)); if (!far) for (let i = 0; i < RL / 1.5; i++) add('cloth', paint(new THREE.PlaneGeometry(.26, 2.4), 0x5f554b, N0 + .6 + i * 1.5, 7.02, v, -Math.PI / 2)); }
  // piers
  for (const u of [...PIERS, 121, 149.5]) { if (u === VEE) continue;
    const foot = u < 100; add('plain', tide(prism(foot || u > 140 ? stadium(u + (u > 140 ? -1 : 0), 1.7, -19.4, 40.2) : stadium(u, 1.9, -6, 27), -6.4, -4, CONC2)), prism(foot || u > 140 ? stadium(u + (u > 140 ? -1 : 0), 1.85, -19.4, 40.2) : stadium(u, 2.05, -6, 27), -4, -3.55, CONC));
    for (const v of [-4.6, 3.2, 17.8, 25.6]) add('matte', lathe([[1.75, -3.6], [1.75, -3.1], [1.45, -2.7], [1.42, -.2], [1.55, -.1], [1.55, .15], [1.42, .25], [1.4, 3], [1.72, 3.5], [1.72, 3.95], [0, 3.95]], IRON, far ? 8 : 20, u, 0, v)); add('matte', box(1.5, .5, 31.8, IRON2, u, 4, 10.5)); }
  add('plain', prism(stadium(SOUTH, 1.7, -19.4, -17), -6.4, -3.6, CONC2), prism(stadium(SOUTH, 1.7, 38.4, 40.2), -6.4, -3.6, CONC2));
  const brick = (u, a, v0, v1) => { add('plain', tide(prism(stadium(u, a + .5, v0, v1), -6.4, -3.4, CONC2))); add('brick', box(a * 2, 6.4, v1 - v0, BRICK, u, -.2, (v0 + v1) / 2)); add('stone', box(a * 2 + .5, .6, v1 - v0 + .5, STONE, u, 3.25, (v0 + v1) / 2), box(a * 2 + 1, .5, v1 - v0 + .9, STONE, u, 3.78, (v0 + v1) / 2), box(a * 2 + .4, .4, v1 - v0 + .4, STONE, u, .2, (v0 + v1) / 2)); if (!far) for (const x of [-a, a]) for (const z of [v0, v1]) for (let i = 0; i < 9; i++) add('stone', box(i % 2 ? .9 : 1.3, .62, i % 2 ? 1.3 : .9, STONE, u + x * .965, -3 + i * .68, z + (z === v0 ? .4 : -.4))); };
  brick(VEE, 3.6, -7, 28); brick(N0 + 1.6, 1.7, -7, 28);

  // ---------- a train held outside Charing Cross, as ever
  { const v = 1.2, n = 6, len = 19.9, y = 7.18; for (let c = 0; c < n; c++) { const u = -62 + c * 20.4, end = c === 0 ? -1 : c === n - 1 ? 1 : 0;
    const sec = [[1.28, .55], [1.4, 1.1], [1.4, 2.5], [1.3, 3.15], [1, 3.55], [.5, 3.72], [0, 3.76]], pr = [...sec, ...sec.slice(0, -1).reverse().map(([a, b]) => [-a, b])], face = x => pr.map(([a, b]) => [u + x, y + b, v + a]);
    const A = face(-len / 2), Bk = face(len / 2), g = skin([Bk, A], 0xdcdedb, { smooth: false }); shade(g, (x, yy, z, col) => { if (yy > y + 3.4) col.set(0x7d8385); else if (yy < y + 1.15) col.set(0xb9bdbc); }); add('paint', g, box(len, .5, 2.5, 0x33373a, u, y + .4, v));
    for (const s of [-1, 1]) { const o = [...pr].map(([a, b]) => [a, b]); add('paint', put(k.plate(o, .08, end === s ? 0xd9b417 : 0x34383b), { at: [u + s * len / 2, y, v], rot: [0, Math.PI / 2, 0] })); add('window', box(len - 1, .86, .04, GL, u, y + 2, v + s * 1.4)); if (far) continue;
      for (const d of [-5.4, 5.4]) add('paint', box(1.35, 2.15, .05, 0x24407a, u + d, y + 1.72, v + s * 1.415)), add('window', box(.45, .8, .04, GL, u + d - .33, y + 2.05, v + s * 1.43), box(.45, .8, .04, GL, u + d + .33, y + 2.05, v + s * 1.43)); for (let w = 0; w < 9; w++) if (w % 4 !== 0 || true) add('paint', box(.16, .9, .05, 0xdcdedb, u - 9 + w * 2.25 + (w % 2 ? .12 : -.12), y + 2, v + s * 1.405));
      for (const d of [-7, 7]) for (const q of [-1.2, 1.2]) add('matte', put(cyl(.42, .42, .12, 0x2a2826, 12, 0, 0, 0, Math.PI / 2), { at: [u + d + q, y + .42, v + s * .76] }));
      if (end === s) add('glass', box(.06, 1, 1, GL, u + s * (len / 2 + .05), y + 2.5, v - .72), box(.06, 1, 1, GL, u + s * (len / 2 + .05), y + 2.5, v + .72)), add('glow', box(.08, .2, .28, end < 0 ? 0xfff4d8 : 0xff2a18, u + s * (len / 2 + .06), y + 1.35, v - 1), box(.08, .2, .28, end < 0 ? 0xfff4d8 : 0xff2a18, u + s * (len / 2 + .06), y + 1.35, v + 1)); }
  } }

  for (const s in P) P[s] = put(P[s], { rot: [0, YAW, 0] });
  const lit = k.decal(put(k.merge(flood), { rot: [0, YAW, 0] }), 8, 128, (c, w, h) => { const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, '#f1f3f1'); g.addColorStop(.5, '#e6e9e8'); g.addColorStop(1, '#d9dddd'); c.fillStyle = g; c.fillRect(0, 0, w, h); }, { glow: .13, key: 'hungerford-white', rough: .38 }); lit.mat.userData.noShadow = false;
  return { parts: P, extra: [lit] };
}
