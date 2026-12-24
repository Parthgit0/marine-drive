// Horse Guards, Whitehall. Built in the building's own frame (+x = towards Whitehall, +z = south wing), then turned 11.6 degrees onto the map.
// Nearly everything is symmetrical about the carriageway, so the south half is modelled and mirrored.
export const meta = {
  id: 'horse_guards', name: 'Horse Guards',
  about: 'A dark mark by the 2 on the turret clock recalls the hour Charles I was beheaded across the road, in 1649.',
  kind: 'landmark',
  at: [51.5047764, -0.1272318],
  replaces: [5885, 26420, 26421, 26422, 35277, 35278, 35279, 35280, 35281, 35282, 35283, 35284, 35285, 35286, 35287, 35288, 35289, 35290, 35291, 35292, 35293, 35294, 35295, 35296, 35297, 35298, 35299],
  solid: [[[13.02, 0.42], [13.57, 0.31], [13.68, 0.86], [13.13, 0.97]], [[11.7, -6.05], [12.24, -6.16], [12.36, -5.61], [11.81, -5.5]]],   // the two dismounted sentries beside the arch
};
const TURN = .2018, WALL = 0xc2bdb0, RUST = 0xb3ada0, TRIM = 0xcfcabd, DARK = 0x8d877a, JOINT = 0x7d776b, LEAD = 0x868d91, SLATE = 0x596067, PANE = 0x28313a, SASH = 0xe2e0d6, IRON = 0x15171a, GOLD = 0xc9a045;

export function build(k, detail) {
  const { cyl, ball, lathe, rod, prism, plate, archPts, wallWith, put, around, row, spire, roof, pediment, body, shade, card, hash } = k, far = detail > 0, PI = Math.PI;
  const bag = () => { const p = {}; return { p, add(slot, g, o) { const l = [g].flat(3).filter(Boolean); if (o) put(l, o); (p[slot] ||= []).push(...l); } }; };
  const S = bag(), C = bag(), N = bag();                         // S: south half, mirrored. C: on the axis, or not mirrored
  const tone = (hex, i, j = 0, a = .09) => { const m = 1 + (hash(i, j) - .5) * a, f = s => Math.min(255, Math.round((hex >> s & 255) * m)); return f(16) << 16 | f(8) << 8 | f(0); };
  // boxes are fixed to walls: leave out the hidden back (and, for small repeats, the top). Faces of BoxGeometry: +x -x +y -y +z -z
  const cut = (g, keep) => { const n = new k.THREE.BufferGeometry(); for (const [a, b] of Object.entries(g.attributes)) { const t = b.itemSize, o = new Float32Array(keep.length * 6 * t); keep.forEach((f, i) => o.set(b.array.subarray(f * 6 * t, (f + 1) * 6 * t), i * 6 * t)); n.setAttribute(a, new k.THREE.BufferAttribute(o, t)); } return n; };
  const box = k.box, slab = (...a) => cut(box(...a), [0, 1, 2, 3, 4]), cap = (...a) => cut(box(...a), [0, 1, 3, 4]), low = (...a) => cut(box(...a), [0, 1, 2, 4]), bar = (w, h, d, c, x, y, z) => k.paint(card(w, h), c, x, y, z + d / 2);
  const column = (h, r, c) => k.merge([slab(r * 2.6, r * .5, r * 2.6, c, 0, r * .25, 0), lathe([[r * 1.25, r * .5], [r, r * .9], [r * .86, h - r * 1.5], [r * 1.3, h - r * .5]], c, 8), slab(r * 2.9, r * .5, r * 2.6, c, 0, h - r * .25, 0), slab(r * 3.1, r * .55, r * 1.9, c, 0, h - r * .85, 0)]);
  const balustrade = (len, h, c, gap) => { const n = Math.floor(len / gap); return k.merge([box(len, h * .16, h * .3, c, 0, h * .08), box(len, h * .14, h * .34, c, 0, h * .93), ...Array.from({ length: n }, (_, i) => lathe([[h * .09, 0], [h * .11, h * .22], [h * .06, h * .7]], c, 5, (i - (n - 1) / 2) * len / n, h * .16))]); };
  const torus = (R, t, c, ...p) => k.paint(new k.THREE.TorusGeometry(R, t, 6, 20), c, ...p), hoop = (R, t, c, x, y, z, rx = 0) => k.paint(new k.THREE.TorusGeometry(R, t, 4, 12), c, x, y, z, rx);
  const ROT = { E: PI / 2, W: -PI / 2, N: PI, S: 0 };

  // ---- pieces of a facade, all in the xy plane facing +z with the wall face at z = 0
  const arc = (w, h) => archPts(w, h, 'round', far ? 6 : w > 2 ? 14 : 10).slice(2);            // right to left over the top
  const archRing = (w, h, t, d, hex) => plate([[w / 2 + t, 0], ...arc(w + 2 * t, h + t), [-w / 2 - t, 0], [-w / 2, 0], ...arc(w, h).reverse(), [w / 2, 0]], d, hex);
  const wedges = (w, h, t, d, n, hex) => { const r = w / 2, y = h - r, out = []; for (let i = 0; i < n; i++) { const a = (i + .045) / n * PI, b = (i + .955) / n * PI, mid = i === (n - 1) / 2, R = r + t * (mid ? 1.28 : i % 2 ? 1.12 : 1), q = (u, s) => [Math.cos(u) * s, y + Math.sin(u) * s]; out.push(front(plate([q(a, r), q(a, R), q(b, R), q(b, r)], d * (mid ? 1.7 : 1), tone(hex, i, 3)))); } return out; };
  const front = g => cut(g, [1, 2, 3, 4, 5]);
  const half = (o, y) => { if (y < o.y - .02 || y > o.y + o.h) return 0; if (o.rise === 'flat') return o.w / 2; const s = o.y + o.h - o.w / 2; return y < s ? o.w / 2 : Math.sqrt(Math.max(0, (o.w / 2) ** 2 - (y - s) ** 2)); };
  function rustic(W, y0, y1, ops, hex, d = .12) {                  // channelled masonry: one long stone per course, broken round the openings
    const n = Math.round((y1 - y0) / .42), c = (y1 - y0) / n, out = [];
    for (let i = 0; i < n; i++) { const y = y0 + (i + .5) * c; let cut = ops.map(o => { let u = Math.max(half(o, y - c * .3), half(o, y + c * .3)); if (o.rise !== 'flat' && y > o.y + o.h - o.w / 2 && y < o.y + o.h + o.t) u = Math.sqrt(Math.max(0, (o.w / 2 + o.t) ** 2 - (y - o.y - o.h + o.w / 2) ** 2)); return u ? [o.x - u, o.x + u] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0]); let x = -W / 2 - d;
      for (const [a, b] of [...cut, [W / 2 + d, 0]]) { if (a - x > .06) out.push((y > 2.2 ? cap : y < 1.4 ? low : slab)(a - x, c - .07, d, tone(i ? hex : 0xa39c8d, i, Math.round(a * 7)), (a + x) / 2, y, d / 2)); x = b; } }
    return out;
  }
  /** One wall. ops: {x, y, w, h, rise, kind: sash|door|open|blind, sur, hood, t}. rust = height of the channelled ground floor. */
  function facade(B, dir, px, pz, W, H, ops = [], { rust = 0, y0 = 0, hex = WALL } = {}) {
    const o3 = { at: [px, 0, pz], rot: [0, ROT[dir], 0] }, P = (s, g) => B.add(s, g, o3);
    ops = ops.map(o => ({ rise: 'flat', kind: 'sash', t: .34, ...o }));
    if (far) {
      const holes = ops.filter(o => o.kind === 'open'), n = holes[0];
      P('stone', n ? plate([[-W / 2, y0], [-n.w / 2, y0], ...arc(n.w, n.h).reverse(), [n.w / 2, y0], [W / 2, y0], [W / 2, H], [-W / 2, H]], .5, hex).translate(0, 0, -.25) : box(W, H - y0, .5, hex, 0, (H + y0) / 2, -.25));
      for (const o of ops) if (o.kind !== 'open') P(o.kind === 'door' ? 'paint' : o.kind === 'blind' ? 'plain' : 'window', o.kind === 'blind' ? card(o.w, o.h, o.x, o.y + o.h / 2, .02).translate(0, 0, 0) && k.paint(card(o.w, o.h), DARK, o.x, o.y + o.h / 2, .02) : k.paint(card(o.w, o.rise === 'flat' ? o.h : o.h - .2), o.kind === 'door' ? 0x1a2320 : PANE, o.x, o.y + o.h / 2, .02));
      return;
    }
    // the wall itself, openings cut through; those that reach the ground are notches in the outline
    const skinOf = (lo, hi, c) => {
      const L = ops.filter(o => o.y >= lo - .01 && o.y < hi), doors = L.filter(o => o.y <= lo + .01).sort((a, b) => a.x - b.x), wins = L.filter(o => o.y > lo + .01), out = [[-W / 2, lo]];
      for (const o of doors) { const a = o.rise === 'flat' ? [[o.w / 2, o.h], [-o.w / 2, o.h]] : arc(o.w, o.h); out.push([o.x - o.w / 2, lo], ...a.reverse().map(([x, y]) => [x + o.x, y + lo]), [o.x + o.w / 2, lo]); }
      out.push([W / 2, lo], [W / 2, hi], [-W / 2, hi]);
      const g = plate(out.filter((p, i) => !i || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 1e-4), .5, c, wins.map(o => (o.rise === 'flat' ? archPts(o.w, o.h, 'flat') : [[-o.w / 2, 0], [o.w / 2, 0], ...arc(o.w, o.h).slice(1, -1)]).map(([x, y]) => [x + o.x, y + o.y]))).translate(0, 0, -.25); if (ops.some(o => o.kind === 'open')) return g;
      const N = g.attributes.normal.array, keep = []; for (let i = 0; i < N.length / 9; i++) if (N[i * 9 + 2] > -.9) keep.push(i); const n = new k.THREE.BufferGeometry();   // nobody sees the back of the wall: one sheet instead, to stop the sun
      for (const [a, b] of Object.entries(g.attributes)) { const t = b.itemSize * 3, q = new Float32Array(keep.length * t); keep.forEach((f, i) => q.set(b.array.subarray(f * t, (f + 1) * t), i * t)); n.setAttribute(a, new k.THREE.BufferAttribute(q, b.itemSize)); }
      return [n, k.paint(card(W, hi - lo).rotateY(PI), c, 0, (lo + hi) / 2, -.5)];
    };
    P('stone', rust ? [skinOf(y0, rust + .1, JOINT), skinOf(rust + .1, H, hex)] : skinOf(y0, H, hex)); if (rust) { P('stone', rustic(W, y0, rust, ops, RUST)); P('plain', box(W + .3, .3, .2, TRIM, 0, rust + .15, .1)); { let x = -W / 2 - .16; for (const [a, b] of [...ops.filter(o => o.y < .01).sort((p, q) => p.x - q.x).map(o => [o.x - o.w / 2, o.x + o.w / 2]), [W / 2 + .16, 0]]) { P('plain', slab(a - x, .34, .17, 0xa39e91, (a + x) / 2, y0 + .17, .085)); x = b; } } }
    if (H - (rust || y0) > 3) P('plain', box(W - .02, .3, .02, 0xaba494, 0, H - .85, .005));   // soot under the cornice
    for (const o of ops) {
      const { x, y, w, h } = o, arched = o.rise !== 'flat', top = y + h, inRust = rust && y < rust;
      if (o.kind === 'open') { P('stone', put(wedges(w, h, o.t, .2, 15, RUST), { at: [x, y, .06] })); continue; }
      if (o.kind === 'door') { P('paint', [box(w + .1, h, .08, 0x18211e, x, y + h / 2, -.42), ...[-1, 1].flatMap(s => [.16, .5].map(f => box(w * .32, h * .27, .05, 0x222d29, x + s * w * .23, y + h * (f + .06), -.38))), box(.03, h * .72, .06, 0x0c100f, x, y + h * .36, -.38), box(w, .09, .1, 0x222d29, x, y + h * .73, -.38)]); }
      else if (o.kind === 'blind') P('plain', box(w + .1, h + .05, .08, 0xb2ab9b, x, y + h / 2, -.2));
      else {
        P('window', bar(w + .1, h + .1, .06, PANE, x, y + h / 2, -.36)); const nc = o.nc ?? Math.max(2, Math.round(w / .38)), nr = o.nr ?? Math.max(2, Math.round(h / .5)), b = [];
        for (let i = 1; i < nc; i++) { const u = (i / nc - .5) * w, hh = arched ? h - w / 2 + Math.sqrt((w / 2) ** 2 - u * u) : h; b.push(bar(.035, hh, .04, SASH, x + u, y + hh / 2, -.31)); }
        for (let i = 1; i < nr; i++) { const yy = i / nr * h, ww = 2 * half({ ...o, x: 0, y: 0 }, yy); b.push(bar(ww, i === Math.round(nr / 2) ? .07 : .035, .05, SASH, x, y + yy, -.31)); }
        b.push(bar(w, .09, .08, SASH, x, y + .045, -.3), ...[-1, 1].map(s => bar(.07, arched ? h - w / 2 : h, .08, SASH, x + s * (w / 2 - .035), y + (arched ? h - w / 2 : h) / 2, -.3))); if (!arched) b.push(bar(w, .07, .08, SASH, x, top - .035, -.3)); P('paint', b);
      }
      if (inRust) { if (arched) P('stone', put(wedges(w, h, o.t, .17, w > 2 ? 11 : 9, RUST), { at: [x, y, .055] })); else { for (let i = -2; i <= 2; i++) P('stone', front(plate([[(i - .47) * w / 5, 0], [(i + .47) * w / 5, 0], [(i + .47) * w / 5 * 1.45, i ? .46 : .58], [(i - .47) * w / 5 * 1.45, i ? .46 : .58]], i ? .16 : .26, tone(TRIM, i + 9, 4))).translate(x, top, .07)); } if (o.kind === 'sash') P('plain', slab(w + .3, .16, .26, TRIM, x, y - .08, .1)); }
      else if (o.sur !== 0) {
        const t = .17; if (arched) P('plain', [archRing(w, h, t, .1, TRIM).translate(x, y, .05), slab(.24, .42, .2, TRIM, x, top + .12, .1)]); else P('plain', [...[-1, 1].map(s => slab(t, h + t, .1, TRIM, x + s * (w + t) / 2, y + (h + t) / 2, .05)), slab(w + .02, t, .1, TRIM, x, top + t / 2, .05)]);
        P('plain', slab(w + .56, .15, .24, TRIM, x, y - .075, .12));
        if (o.hood) P('plain', [slab(w + .4, .2, .08, WALL, x, top + .27, .04), slab(w + .8, .12, .3, TRIM, x, top + .43, .15), ...[-1, 1].map(s => slab(.15, .42, .2, TRIM, x + s * (w / 2 + .27), top + .16, .1))]);
        if (o.hood === 'tri') { const a = w / 2 + .42; P('plain', [plate([[-a, 0], [a, 0], [0, .52]], .16, WALL).translate(x, top + .49, .08), ...[-1, 1].map(s => slab(Math.hypot(a, .54) + .06, .1, .32, TRIM, x + s * a / 2, top + .79, .16, 0, 0, -s * Math.atan2(.54, a)))]); }
      }
    }
  }
  /** Venetian window: arched centre light between two lower ones, columns, entablature, balustrade. Returns the openings; f places the trimmings. */
  const venet = (x, y, s = 1) => [{ x, y, w: 1.35 * s, h: 3.15 * s, rise: 'round', sur: 0, nc: 4, nr: 6 }, ...[-1, 1].map(e => ({ x: x + e * 1.36 * s, y, w: .72 * s, h: 2.25 * s, sur: 0, nc: 2, nr: 4 }))];
  function venetTrim(B, dir, px, pz, x, y, s = 1, blind = 0, bal = 1) {
    const o3 = { at: [px, 0, pz], rot: [0, ROT[dir], 0] }, P = (sl, g) => B.add(sl, g, o3); if (far) return;
    for (const e of [-1.86, -.84, .84, 1.86]) P('plain', put(column(2.25 * s, .125 * s, TRIM, 'ionic', 10), { at: [x + e * s, y, .1] }));
    for (const e of [-1, 1]) P('plain', [box(1.3 * s, .3 * s, .3, TRIM, x + e * 1.36 * s, y + 2.4 * s, .13), box(1.42 * s, .1 * s, .46, TRIM, x + e * 1.36 * s, y + 2.6 * s, .2)]);
    P('plain', [put(plate([[.9 * s, 0], ...arc(1.8 * s, .9 * s), [-.675 * s, 0], ...arc(1.35 * s, .675 * s).reverse()], .2, TRIM), { at: [x, y + 2.475 * s, .1] }), box(.28 * s, .5 * s, .3, TRIM, x, y + 3.32 * s, .15), box(4.15 * s, .16, .42, TRIM, x, y - .08, .18)]);
    if (bal) P('plain', put(balustrade(3.9 * s, .62, TRIM, .35), { at: [x, y - .16 - .62, .24] }));
    if (blind) P('plain', put(plate([[2.5 * s, 0], [2.5 * s, 2.45 * s], ...arc(5 * s, 4.95 * s), [-2.5 * s, 2.45 * s], [-2.5 * s, 0], [-2.2 * s, 0], [-2.2 * s, 2.45 * s], ...arc(4.4 * s, 4.65 * s).reverse(), [2.2 * s, 2.45 * s], [2.2 * s, 0]].filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4), .16, TRIM), { at: [x, y, .08] }));
  }
  const mass = (B, x0, x1, z0, z1, y0, y1, hex = WALL) => B.add('stone', box(x1 - x0, y1 - y0, z1 - z0, hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  /** Cornice round a rectangle, top at y, with optional modillions. */
  function cornice(B, x0, x1, z0, z1, y, o = .6, teeth = 1) {
    const X = (x0 + x1) / 2, Z = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, b = (e, h, yy, c) => box(w + e * 2, h, d + e * 2, c, X, yy, Z);
    if (far) return B.add('plain', b(o * .8, .5, y - .25, TRIM));
    B.add('plain', [b(o * .3, .2, y - .6, TRIM), b(o * .42, .2, y - .4, 0xaaa393), b(o * .86, .16, y - .23, TRIM), b(o, .16, y - .08, 0xb9b3a5)]);
    if (teeth) { const st = 1, nx = Math.floor(w / st), nz = Math.floor(d / st); for (const s of [-1, 1]) { for (let i = 0; i < nx; i++) B.add('plain', cut(box(.2, .17, o * .42, TRIM, X + (i - (nx - 1) / 2) * w / nx, y - .4, Z + s * (d / 2 + o * .6)), [0, 1, 3, s > 0 ? 4 : 5])); for (let i = 0; i < nz; i++) B.add('plain', cut(box(o * .42, .17, .2, TRIM, X + s * (w / 2 + o * .6), y - .4, Z + (i - (nz - 1) / 2) * d / nz), [s > 0 ? 0 : 1, 3, 4, 5])); } }
  }
  const hip = (B, x0, x1, z0, z1, y, h, hex = SLATE) => { const w = x1 - x0, d = z1 - z0, g = w >= d ? roof(w, d, h, hex, 'hip', y) : put(roof(d, w, h, hex, 'hip', y), { rot: [0, PI / 2, 0] }); B.add('roof', g, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] }); };
  function gable(B, dir, px, pz, W, y, h, arms) {                   // temple-front pediment with raking cornices and a roof running back
    const a = W / 2 + .5, L = Math.hypot(a, h), t = Math.atan2(h, a), g = [plate([[-W / 2, 0], [W / 2, 0], [0, h * W / 2 / a]], .3, WALL).translate(0, 0, -.2)];
    for (const s of [-1, 1]) { g.push(box(L + .1, .2, .75, TRIM, s * a / 2, h / 2 + .1, .15, 0, 0, -s * t), box(L - .2, .2, .4, 0xaaa393, s * a / 2, h / 2 - .1, .08, 0, 0, -s * t)); if (!far) for (let i = 1; i < 11; i++) g.push(cut(box(.18, .15, .3, TRIM, s * a * i / 11, h * (1 - i / 11) - .12, .3, 0, 0, -s * t), [0, 1, 3, 4])); }
    if (arms && !far) { const q = arms; g.push(...put([plate([[-.5, .35], [-.42, -.2], [0, -.6], [.42, -.2], [.5, .35], [0, .48]], .22, TRIM, [], .04), torus(.62, .07, TRIM, 0, -.04, .02), lathe([[.3, 0], [.34, .12], [.26, .2], [.3, .32], [.1, .42], [.02, .55]], TRIM, 10, 0, .52, .05), ...[-1, 1].flatMap(s => [body([{ at: [s * .72, -.6, 0], r: .1 }, { at: [s * .82, -.2, .02], r: .17 }, { at: [s * .78, .22, .03], r: .15 }, { at: [s * .74, .42, .05], r: .15 }, { at: [s * .68, .55, .08], r: .05 }], TRIM, 7), rod([s * .78, .1, .1], [s * .45, .22, .12], .055, TRIM, .045, 6), body([{ at: [s * .8, -.55, 0], r: .1 }, { at: [s * 1.2, -.62, 0], r: .13 }, { at: [s * 1.7, -.68, 0], r: .06 }], TRIM, 6)]), box(2.6, .1, .2, TRIM, 0, -.74, 0)], { at: [0, h * .4, .05], scale: q })); }
    B.add('plain', g, { at: [px, y, pz], rot: [0, ROT[dir], 0] });
  }
  const pyr = (B, x, z, w, d, y, h) => { B.add('roof', put(spire(1, 0, h, SLATE, 4), { at: [x, y, z], scale: [w / 2, 1, d / 2] })); if (!far) B.add('plain', [lathe([[.34, 0], [.3, .2], [.14, .3], [.12, .42], [.27, .62], [.26, .84], [.08, 1.02], [0, 1.1]], TRIM, 10, x, y + h - .3, z)]); };
  const chimney = (B, x, z, y, h, n = 4) => { B.add('stone', box(.9, h, n * .5, WALL, x, y + h / 2, z)); B.add('plain', [box(1.1, .18, n * .5 + .2, TRIM, x, y + h - .1, z)]); if (!far) for (let i = 0; i < n; i++) B.add('matte', cyl(.12, .15, .5, tone(0xa3644a, i, 8, .25), 5, x, y + h + .25, z + (i - (n - 1) / 2) * .44)); };
  const bays = (n, step, f) => Array.from({ length: n }, (_, i) => f((i - (n - 1) / 2) * step, i)).flat();

  // ---- the middle: carriageway, pediments
  const ARCH = { x: 0, y: 0, w: 4.9, h: 4.95, rise: 'round', kind: 'open', t: .42 }, GF = 5.46;
  for (const [dir, X, W] of [['E', 12.2, 12.2], ['W', -11.4, 10.4]]) {
    const u = W === 12.2 ? 4.45 : 3.95, ww = W === 12.2 ? 1.5 : 1.2; facade(C, dir, X, 0, W, 13, [ARCH, ...[-1, 1].map(s => ({ x: s * u, y: 0, w: ww, h: 3.1, rise: 'round', kind: 'door', t: .32 })), ...venet(0, 6.5), ...[-1, 1].map(s => ({ x: s * u, y: 6.5, w: 1.2, h: 2.4, hood: 'tri' })), ...[-1, 0, 1].map(s => ({ x: s * u, y: 10.65, w: 1.15, h: 1.15 }))], { rust: GF });
    venetTrim(C, dir, X, 0, 0, 6.5); gable(C, dir, X + (X > 0 ? .1 : -.1), 0, W, 13, 2.35, 1); 
    if (!far) for (const s of [-1, 1]) { const o3 = { at: [X, 0, 0], rot: [0, ROT[dir], 0] }, x = s * 3.1; C.add('paint', [rod([x, 4.0, .1], [x, 4.0, .55], .02, IRON), rod([x, 4.0, .5], [x, 3.8, .5], .015, IRON), spire(.2, 3.62, 3.82, IRON, 6, .05).translate(x, 0, .5), cyl(.1, .1, .04, IRON, 6, x, 3.18, .5)], o3); C.add('glow', cyl(.17, .1, .42, 0xffdf9e, 6, x, 3.41, .5), o3); }
  }
  // roofs behind the pediments run back to the turret
  C.add('roof', put(roof(8, 13.2, 2.35, LEAD, 'gable', 13), { at: [8.1, 0, 0] })); C.add('roof', put(roof(8, 11.4, 2.35, LEAD, 'gable', 13), { at: [-7.4, 0, 0] }));
  // vaulted passage, clean through
  const thru = plate([[-4, 0], [-2.45, 0], ...arc(4.9, 4.95).reverse(), [2.45, 0], [4, 0], [4, 5.6], [-4, 5.6]].filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4), 22.7, 0xb0a999);
  C.add('stone', thru, { at: [.4, 0, 0], rot: [0, PI / 2, 0] });
  if (!far) { for (const x of [-9, -5, -1, 3, 7, 10.6]) C.add('plain', plate([[2.449, 2.5], ...arc(4.898, 2.449).map(([a, b]) => [a, b + 2.5]), ...arc(4.6, 2.3).reverse().map(([a, b]) => [a, b + 2.5])].slice(1), .5, 0xc2bcad), { at: [x, 0, 0], rot: [0, PI / 2, 0] }); for (const s of [-1, 1]) C.add('plain', box(22.6, .16, .16, 0xc2bcad, .4, 2.44, s * 2.4)); C.add('paint', [rod([1, 4.9, 0], [1, 4.35, 0], .02, IRON), spire(.24, 4.2, 4.38, IRON, 6, .06).translate(1, 0, 0)]); C.add('glow', cyl(.2, .13, .45, 0xffdf9e, 6, 1, 3.98, 0)); }
  mass(C, -10, 9.1, -9.1, 9.1, 5.6, 12.9); mass(C, 9, 11.7, -5.6, 5.6, 5.6, 12.9); mass(C, -10.9, -9.9, -4.7, 4.7, 5.6, 12.9);
  cornice(C, 5, 12.2, -6.1, 6.1, 13.02, .6); cornice(C, -11.4, -5, -5.2, 5.2, 13.02, .6);

  // ---- south half
  const F = (...a) => facade(S, ...a);
  F('S', 10.9, 6.1, 2.6, 13, [], { rust: GF }); F('S', -10.7, 5.2, 1.4, 13, [], { rust: GF });
  F('E', 9.6, 7.85, 3.5, 13, [{ x: 0, y: 1.3, w: 1.2, h: 2.6, rise: 'round' }, { x: 0, y: 6.5, w: 1.2, h: 2.4, hood: 1 }, { x: 0, y: 10.65, w: 1.15, h: 1.15 }], { rust: GF });
  F('W', -10.5, 7.3, 4.2, 13, [{ x: 0, y: 1.3, w: 1.2, h: 2.6, rise: 'round' }, { x: 0, y: 6.5, w: 1.2, h: 2.4, hood: 1 }, { x: 0, y: 10.65, w: 1.15, h: 1.15 }], { rust: GF });
  cornice(S, -10.5, 9.6, 5, 14.9, 13, .5, 0); hip(S, -10.3, 9.4, 4, 14.7, 13, 1.7, LEAD);
  // four corner towers with pyramid roofs
  const tower = (x0, x1, z0, z1, fs) => {
    const X = (x0 + x1) / 2, Z = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0; mass(S, x0 + .5, x1 - .5, z0 + .5, z1 - .5, 5, 15.8);
    for (const [dir, full] of fs) { const ew = dir === 'E' || dir === 'W', L = ew ? d : w, px = dir === 'E' ? x1 : dir === 'W' ? x0 : X, pz = dir === 'S' ? z1 : dir === 'N' ? z0 : Z, top = [{ x: 0, y: 12.75, w: 1.7, h: 1.45, sur: 1, nc: 4, nr: 3 }];
      F(dir, px, pz, L, 16, full === 1 ? [{ x: 0, y: 1.25, w: 1.7, h: 3.1, rise: 'round', t: .45 }, ...venet(0, 6.5), ...top] : top, full ? { rust: GF } : { y0: 12 }); if (full === 1) venetTrim(S, dir, px, pz, 0, 6.5, 1, 1);
      S.add('plain', box(L + .2, .26, .16, TRIM, 0, 12.05, .08), { at: [px, 0, pz], rot: [0, ROT[dir], 0] }); }
    cornice(S, x0, x1, z0, z1, 16.02, .55); S.add('stone', box(w + .1, .5, d + .1, WALL, X, 16.2, Z)); pyr(S, X, Z, w + .3, d + .3, 16.45, 3.1);
  };
  tower(9.6, 16.6, 9.4, 15.3, [['E', 1], ['N', 1], ['S', 0], ['W', 0]]); tower(-12.6, -5.5, 9.4, 16.5, [['W', 1], ['S', 1], ['N', 2], ['E', 0]]);
  F('S', -1.9, 14.9, 7.2, 13, bays(2, 3, x => [{ x, y: 1.3, w: 1.2, h: 2.6 }, { x, y: 6.5, w: 1.2, h: 2.4, hood: 1 }, { x, y: 10.65, w: 1.15, h: 1.15 }]), { rust: GF });
  // links, seen from the parade ground
  F('W', 1.6, 24.2, 18.6, 12.2, bays(5, 3.55, (x, i) => [{ x, y: 1.1, w: 1.55, h: 3.1, rise: 'round', t: .4 }, { x, y: 6.5, w: 1.2, h: 2.4, hood: i % 2 ? 1 : 'tri' }, { x, y: 10.1, w: 1.15, h: 1.05 }]), { rust: GF });
  mass(S, 2.1, 16.4, 15.2, 33, 0, 12.1); F('S', 11, 33.5, 11, 12.2, bays(3, 3.2, x => [{ x, y: 1.3, w: 1.2, h: 2.4, sur: 0 }, { x, y: 6.5, w: 1.2, h: 2.4, sur: 0 }, { x, y: 10.1, w: 1.1, h: 1, sur: 0 }]));
  cornice(S, 1.6, 16.5, 15.3, 33.5, 12.22, .5, 0); if (!far) { S.add('plain', put(balustrade(17.4, .95, TRIM, .44), { at: [1.8, 12.2, 24.4], rot: [0, PI / 2, 0] })); for (let i = 0; i < 6; i++) S.add('plain', box(.4, 1.02, .5, TRIM, 1.8, 12.71, 16.2 + i * 3.35)); } hip(S, 2.4, 16.2, 15.4, 33.2, 12.2, 2.6); chimney(S, 9.3, 20, 13.8, 2.6, 5); chimney(S, 9.3, 29, 13.8, 2.6, 5);
  // forecourt side of the wings, all one wall
  const WG = 4.2, w3 = (x, i = 0, r = 'round') => [{ x, y: .95, w: 1.2, h: 2.4, rise: r }, { x, y: 5.15, w: 1.15, h: 2.05, hood: i }, { x, y: 8.35, w: 1.1, h: 1.15 }];
  F('N', 27.05, 15.1, 20.9, 11, bays(7, 2.9, (x, i) => i === 3 ? [{ x, y: 0, w: 1.4, h: 3.1, rise: 'round', kind: 'door' }, ...w3(x, 'tri').slice(1)] : w3(x, 1)), { rust: WG });
  mass(S, 16.6, 26.2, 15.6, 33, 0, 10.9); mass(S, 26.1, 37, 15.6, 40.7, 0, 10.9); mass(S, 36.5, 37.6, 23, 33.1, 0, 10.9);
  F('S', 21.2, 33.5, 9.4, 11, bays(3, 2.9, x => w3(x, 0, 'flat').map(o => ({ ...o, sur: 0 }))));
  cornice(S, 16.5, 26, 15.1, 33.5, 11, .5, 0); hip(S, 16.6, 27, 15.4, 33.3, 11, 2.7);
  // the Whitehall pavilion: 2 + 3 + 2 bays, pediment over the middle
  for (const z of [18.75, 37.4]) F('E', 37.5, z, z < 30 ? 7.3 : 7.6, 11, bays(2, 3.1, x => w3(x, 1)), { rust: WG });
  F('E', 38.1, 28.05, 11.3, 11, [{ x: 0, y: 0, w: 1.5, h: 3.2, rise: 'round', kind: 'door', t: .4 }, ...[-3.6, 3.6].flatMap(x => w3(x, 'tri')), ...venet(0, 5.25, .82), { x: 0, y: 8.75, w: 1.1, h: .95 }], { rust: WG }); venetTrim(S, 'E', 38.1, 28.05, 0, 5.25, .82);
  for (const z of [22.4, 33.7]) S.add('stone', box(.8, 11, .3, RUST, 37.68, 5.5, z + (z < 30 ? .16 : -.16)));
  gable(S, 'E', 38.2, 28.05, 11.3, 11, 2.2, .85); S.add('roof', roof(8, 12.3, 2.2, SLATE, 'gable', 11).translate(33.8, 0, 28.05));
  F('S', 31.75, 41.2, 11.5, 11, bays(3, 3.3, x => w3(x, 1)), { rust: WG }); F('W', 26, 37.35, 7.7, 11, bays(2, 3.3, x => w3(x, 0, 'flat').map(o => ({ ...o, sur: 0 }))));
  cornice(S, 26, 37.5, 15.1, 41.2, 11.01, .55); cornice(S, 34, 38.1, 22.4, 33.7, 11.04, .55); hip(S, 26.2, 37.3, 15.3, 41, 11, 2.9); chimney(S, 31.7, 20.5, 12.6, 2.7, 5); chimney(S, 31.7, 35.8, 12.6, 2.7, 5);
  // end pavilions on the parade ground
  F('W', -10.6, 39.95, 13.1, 11.6, [{ x: 0, y: 1.1, w: 1.7, h: 3.2, rise: 'round', t: .45 }, ...[-4.2, 4.2].flatMap(x => [{ x, y: 1.1, w: 1.3, h: 2.8, rise: 'round' }, { x, y: 6.5, w: 1.25, h: 2.5, hood: 'tri' }]), ...venet(0, 6.45)], { rust: GF }); venetTrim(S, 'W', -10.6, 39.95, 0, 6.45);
  gable(S, 'W', -10.7, 39.95, 13.1, 11.6, 2.6, 0); if (!far) S.add('plain', [torus(.62, .1, TRIM), cyl(.6, .6, .06, 0x3a3c3e, 18, 0, 0, -.03, PI / 2)], { at: [-10.72, 12.65, 39.95], rot: [0, -PI / 2, 0] });
  mass(S, -10.1, 5, 33.9, 46, 0, 11.5); F('N', -4.5, 33.4, 12.2, 11.6, bays(3, 3.6, x => [{ x, y: 1.1, w: 1.3, h: 2.8, rise: 'round' }, { x, y: 6.5, w: 1.25, h: 2.4, hood: 1 }]), { rust: GF });
  F('S', -2.55, 46.5, 16.1, 11.6, bays(4, 3.7, x => [{ x, y: 1.1, w: 1.3, h: 2.8, rise: 'round' }, { x, y: 6.5, w: 1.25, h: 2.4, hood: 1 }]), { rust: GF }); F('E', 5.5, 39.95, 13.1, 11.6, bays(3, 3.7, x => [{ x, y: 1.1, w: 1.3, h: 2.6, sur: 0 }, { x, y: 6.5, w: 1.25, h: 2.4, sur: 0 }]));
  cornice(S, -10.6, 5.5, 33.4, 46.5, 11.62, .55, 0); S.add('roof', put(roof(16.4, 14, 2.6, SLATE, 'gable', 11.6), { at: [-2.4, 0, 39.95] }));
  S.add('stone', plate([[-6.5, 0], [6.5, 0], [0, 2.4]], .3, WALL), { at: [5.3, 11.6, 39.95], rot: [0, PI / 2, 0] });
  // plain yard buildings that are not symmetrical
  for (const [x0, x1, z0, z1, h] of [[5.4, 9.1, 33.4, 38.4, 7.8], [12.8, 18.8, 33.4, 36.7, 4], [11.4, 37, 40.9, 46.6, 3], [5.6, 9.3, -38.6, -34.2, 3]]) { mass(C, x0, x1, z0, z1, 0, h, 0xb5ae9f); C.add('plain', box(x1 - x0 + .3, .2, z1 - z0 + .3, TRIM, (x0 + x1) / 2, h, (z0 + z1) / 2)); }

  // ---- clock turret
  const oct = (r, y0, y1, hex, r2 = r) => spire(r / Math.cos(PI / 8), y0, y1, hex, 8, r2 / Math.cos(PI / 8)), cham = (a, c, y0, y1, hex) => prism([[a, a - c], [a, c - a], [a - c, -a], [c - a, -a], [-a, c - a], [-a, a - c], [c - a, a], [a - c, a]], y0, y1, hex);
  C.add('stone', [oct(4.7, 12.5, 16.4, WALL)]); C.add('plain', [oct(4.9, 15.9, 16.15, 0xaaa393), oct(5.15, 16.15, 16.45, TRIM), oct(4.85, 14.2, 14.4, TRIM)]); C.add('roof', oct(5, 16.45, 17.1, LEAD, 3.5));
  C.add('stone', cham(2.75, .75, 16.9, 22.2, WALL)); C.add('plain', [cham(2.95, .8, 16.9, 17.5, TRIM), cham(2.88, .8, 21.55, 21.75, 0xaaa393), cham(3.2, .9, 21.75, 21.95, TRIM), cham(3.35, .95, 21.95, 22.2, TRIM)]);
  const DY = 19.6;
  for (const a of [0, 1, 2, 3]) {
    const o3 = { rot: [0, a * PI / 2, 0], at: [0, 0, 0] }, dial = a % 2 === 1; if (far) { C.add('plain', plate([[-2.1, 0], [2.1, 0], [0, 1.15]], .5, TRIM).translate(0, 22.2, 2.95), o3); continue; }
    C.add('plain', [torus(1.32, .13, TRIM, 0, DY, 2.77), ...[-1, 1].flatMap(s => [box(.42, 3.9, .22, TRIM, s * 1.72, 19.5, 2.82), box(.54, .22, .34, TRIM, s * 1.72, 21.42, 2.86), box(.5, .3, .3, TRIM, s * 1.72, 17.65, 2.86)]), plate([[-1.9, 0], [1.9, 0], [0, 1]], .4, WALL).translate(0, 22.2, 2.95), ...[-1, 1].map(s => box(2.42, .16, .62, TRIM, s * 1.04, 22.74, 3.0, 0, 0, -s * .484)), box(.3, .5, .3, TRIM, 0, DY + 1.5, 2.85), ...[-1, 1].flatMap(s => [-1, 1].map(t => box(.3, .3, .06, TRIM, s * 1.14, DY + t * 1.14, 2.77, 0, 0, PI / 4)))], o3);
    if (!dial) C.add('plain', [cyl(1.25, 1.25, .06, 0xb2ab9b, 24, 0, DY, 2.77, PI / 2), ...around(8, .55, () => box(.12, .02, .9, TRIM), 0).map(g => put(g, { rot: [PI / 2, 0, 0], at: [0, DY, 2.8] }))], o3);
    C.add('plain', [box(1.05, 5, .16, TRIM, 0, 19.3, 0)].map(g => put(g, { at: [2.44 * Math.SQRT2 * Math.SQRT1_2 * 1, 0, 2.44], rot: [0, PI / 4, 0], scale: [.6, .92, 1] })).map(g => g.translate(0, 1.5, 0)), o3);
    C.add('plain', lathe([[.24, 0], [.2, .2], [.1, .3], [.24, .6], [.2, .85], [.05, 1.1], [0, 1.3]], TRIM, 8, 2.72, 22.2, 2.72), o3);
  }
  // swept lead roof, open lantern, dome, vane
  for (const [r0, y0, r1, y1] of [[3.1, 22.2, 2.6, 22.75], [2.6, 22.75, 2.3, 23.4], [2.3, 23.4, 2.15, 24.1]]) C.add('roof', oct(r0, y0, y1, LEAD, r1));
  C.add('plain', [oct(2.1, 24.05, 24.45, TRIM), oct(1.95, 27.35, 27.6, 0xaaa393), oct(2.1, 27.6, 27.75, TRIM), oct(2.25, 27.75, 27.95, TRIM)]);
  if (far) C.add('stone', oct(1.7, 24.4, 27.4, 0x9d978a)); else {
    C.add('stone', around(8, 1.62, () => plate([[-.71, 0], [-.4, 0], ...arc(.8, 2.45).reverse(), [.4, 0], [.71, 0], [.71, 2.95], [-.71, 2.95]].filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4), .28, WALL).translate(0, 24.42, 0)));
    C.add('plain', around(8, 1.9, () => [column(2.95, .125, TRIM, 'ionic', 8).translate(0, 24.42, 0)], PI / 8)); C.add('metal', lathe([[.5, 0], [.46, .1], [.34, .4], [.28, .7], [.12, .82], [0, .85]], 0x5a4a36, 14, 0, 25.7, 0));
  }
  C.add('roof', lathe([[1.95, 27.9], [1.9, 28.1], [1.78, 28.6], [1.45, 29.15], [.95, 29.55], [.4, 29.75], [.3, 30]], LEAD, far ? 8 : 20)); if (!far) C.add('roof', around(8, 0, () => body([{ at: [0, 28.1, 1.88], r: .05 }, { at: [0, 28.65, 1.77], r: .05 }, { at: [0, 29.2, 1.42], r: .05 }, { at: [0, 29.6, .9], r: .05 }, { at: [0, 29.8, .35], r: .04 }], 0x969da0, 5), PI / 8));
  C.add('gold', [lathe([[.12, 29.95], [.1, 30.2], [.28, 30.42], [.28, 30.6], [.08, 30.8], [.05, 31.2], [0, 32.1]], GOLD, 10)]); if (!far) C.add('gold', [plate([[-.75, .12], [-.3, .05], [.45, .05], [.45, .2], [.85, 0], [.45, -.2], [.45, -.05], [-.3, -.05], [-.75, -.12], [-.6, 0]], .03, GOLD).translate(0, 31.5, 0)]);
  const dialDraw = (c, w) => {
    const r = w / 2, X = (a, q) => r + Math.sin(a) * q, Y = (a, q) => r - Math.cos(a) * q; c.fillStyle = '#c6c0b1'; c.fillRect(0, 0, w, w); c.fillStyle = '#ece8da'; c.beginPath(); c.arc(r, r, r * .985, 0, 7); c.fill(); c.strokeStyle = '#191a1c'; for (const [q, l] of [[.955, 5], [.86, 3], [.55, 3]]) { c.lineWidth = l; c.beginPath(); c.arc(r, r, r * q, 0, 7); c.stroke(); }
    for (let i = 0; i < 60; i++) { const a = i * PI / 30; c.lineWidth = i % 5 ? 3 : 8; c.beginPath(); c.moveTo(X(a, r * .87), Y(a, r * .87)); c.lineTo(X(a, r * .945), Y(a, r * .945)); c.stroke(); }
    c.fillStyle = '#2a2826'; c.beginPath(); c.arc(X(PI / 3, r * .908), Y(PI / 3, r * .908), r * .062, 0, 7); c.fill();     // the mark at two o'clock
    c.fillStyle = '#141517'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${w * .125}px Georgia, 'Times New Roman', serif`; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = i * PI / 6; c.save(); c.translate(X(a, r * .705), Y(a, r * .705)); c.rotate(a); c.scale(.8, 1.15); c.fillText(s, 0, 0); c.restore(); });
    const hand = (a, L, t) => { c.save(); c.translate(r, r); c.rotate(a); c.beginPath(); c.moveTo(-t * .6, r * .16); c.lineTo(-t, -L * .55); c.lineTo(0, -L); c.lineTo(t, -L * .55); c.lineTo(t * .6, r * .16); c.fill(); c.restore(); }; hand(PI * 2 * (3 + 58 / 60) / 12, r * .56, 13); hand(PI * 2 * 58 / 60, r * .86, 9); c.beginPath(); c.arc(r, r, 20, 0, 7); c.fill();
  };
  const dials = k.merge([1, -1].map(s => put(k.paint(new k.THREE.CircleGeometry(1.25, far ? 16 : 36), 0xffffff), { at: [s * 2.81, DY, 0], rot: [0, s * PI / 2, 0] })));

  // ---- horses, troopers, statues. Built facing -z.
  const HB = 0x241d19, sg = far ? 5 : 8;
  const limb = (list, c, n) => { const V3 = k.THREE.Vector3, Q = list.map(q => new V3(...q.at)), rows = Q.map((q, i) => { const t = Q[Math.min(Q.length - 1, i + 1)].clone().sub(Q[Math.max(0, i - 1)]).normalize(), sx = new V3(1, 0, 0).addScaledVector(t, -t.x).normalize(), sy = t.clone().cross(sx), [a, b] = [list[i].r, list[i].r].flat().length > 2 ? list[i].r : [list[i].r, list[i].r]; return Array.from({ length: n }, (_, j) => { const u = j / n * PI * 2; return q.clone().addScaledVector(sx, Math.cos(u) * a).addScaledVector(sy, Math.sin(u) * b).toArray(); }); }), cap = i => Array.from({ length: n }, () => Q[i].toArray()); return k.skin([cap(0), ...rows, cap(Q.length - 1)], c, { closeU: true }); };
  function horse(c) {
    const b = l => limb(l.map(([x, y, z, ...r]) => ({ at: [x, y, z], r: r.length > 1 ? r : r[0] })), c, sg), leg = l => limb(l.map(([x, y, z, r]) => ({ at: [x, y, z], r })), c, far ? 4 : 7);
    return [b([[0, 1.3, .9, .08], [0, 1.33, .8, .24, .27], [0, 1.31, .5, .32, .35], [0, 1.23, .1, .31, .33], [0, 1.24, -.35, .28, .35], [0, 1.28, -.66, .23, .31], [0, 1.3, -.8, .12, .16]]), b([[0, 1.3, -.52, .13, .3], [0, 1.62, -.78, .11, .22], [0, 1.88, -.95, .085, .16], [0, 2.02, -1.0, .07, .1]]), b([[0, 2.06, -.94, .06], [0, 2.0, -1.04, .1, .13], [0, 1.88, -1.2, .085, .11], [0, 1.73, -1.36, .06, .075], [0, 1.66, -1.43, .06, .06], [0, 1.63, -1.46, .03, .03]]),
      ...[-1, 1].flatMap(s => [leg([[s * .15, 1.15, -.55, .13], [s * .15, .85, -.56, .085], [s * .15, .58, -.57, .062], [s * .15, .5, -.57, .055], [s * .15, .2, -.56, .04], [s * .15, .1, -.58, .05], [s * .15, .01, -.62, .075]]), leg([[s * .17, 1.25, .58, .19], [s * .17, .9, .58, .12], [s * .17, .62, .72, .066], [s * .17, .52, .73, .055], [s * .17, .2, .66, .042], [s * .17, .1, .64, .05], [s * .17, .01, .6, .075]]), cyl(0, .035, .13, c, 5, s * .06, 2.13, -.98)]),
      b([[0, 1.45, .84, .05], [0, 1.3, .97, .075], [0, .95, 1.0, .08], [0, .6, .96, .02]]), b([[0, 2.1, -.93, .02, .02], [0, 1.95, -.82, .03, .06], [0, 1.68, -.62, .03, .07], [0, 1.52, -.42, .02, .03]])];
  }
  const B = (l, c, n = 9) => limb(l.map(([x, y, z, ...r]) => ({ at: [x, y, z], r: r.length > 1 ? r : r[0] })), c, n);
  /** Dismounted Life Guard on sentry: steel helmet with a falling white plume, cuirass over a red tunic, white breeches, jackboots, sword at the carry. */
  function trooper(P0, o3) {
    const P = (s, g) => P0.add(s, g, o3), RED = 0xa3161d, WH = 0xe4e0d6, ST = 0xb9bfc5, BK = 0x141416, SKIN = 0xc2937a, two = f => [-1, 1].flatMap(f);
    P('cloth', [B([[0, .8, .02, .19, .16], [0, .9, .015, .185, .15], [0, 1.0, .01, .165, .125], [0, 1.1, 0, .16, .12]], RED, 12), B([[0, 1.36, .01, .16, .1], [0, 1.45, .015, .19, .085], [0, 1.49, .015, .1, .075], [0, 1.5, .015, .066, .066]], RED, 12), B([[0, 1.475, .015, .07, .07], [0, 1.55, .008, .064, .066]], 0x1a2140, 10),
      ...two(s => B([[s * .16, 1.455, .015, .05], [s * .205, 1.43, .015, .064], [s * .232, 1.33, .02, .056], [s * .25, 1.2, .035, .049], [s * .25, 1.13, .03, .047], ...(s > 0 ? [[.235, 1.1, -.06, .043], [.215, 1.085, -.15, .04]] : [[-.252, 1.0, .01, .042], [-.25, .93, 0, .038]])], RED, 9)), B([-1, -.6, -.2, .2, .6, 1].map(u => { const x = u * .14, y = 1.27 - u * .17; return [x, y, .002 - (.14 + .01 * (1 - u * u)) * Math.sqrt(1 - (x / .178) ** 2), .024, .012]; }), WH, 5)]);
    P('metal', [B([[0, 1.045, .005, .15, .11], [0, 1.05, .005, .172, .133], [0, 1.09, .003, .163, .13], [0, 1.2, -.004, .175, .143], [0, 1.31, -.004, .186, .144], [0, 1.39, 0, .165, .125], [0, 1.44, .005, .11, .1]], ST, 18), lathe([[.106, 1.695], [.11, 1.72], [.107, 1.77], [.09, 1.825], [.055, 1.86], [.022, 1.875], [.014, 1.95], [0, 1.96]], ST, 16), k.skin([[-1, -.6, -.2, .2, .6, 1].map(u => [Math.sin(u) * .1, 1.712, -Math.cos(u) * .1]), [-1, -.6, -.2, .2, .6, 1].map(u => [Math.sin(u) * .118, 1.69 - .012 * Math.cos(u), -Math.cos(u) * .152])].reverse(), ST),
      plate([[-.012, 0], [.012, 0], [.009, .78], [0, .84]], .008, ST).translate(.2, 1.13, -.19), rod([-.262, .98, .02], [-.27, .16, .2], .015, ST, .012, 6), ...two(s => rod([s * .1, .085, .055], [s * .1, .085, .12], .006, ST, .006, 4))]);
    P('gold', [hoop(.111, .007, GOLD, 0, 1.712, 0, PI / 2), ...two(s => [rod([s * .15, 1.47, .015], [s * .225, 1.445, .015], .022, GOLD, .026, 5), rod([s * .1, 1.7, -.01], [s * .03, 1.575, -.085], .008, GOLD, .008, 4)]), plate(Array.from({ length: 16 }, (_, i) => [Math.sin(i * PI / 8) * (i % 2 ? .018 : .034), Math.cos(i * PI / 8) * (i % 2 ? .018 : .034)]), .012, GOLD).translate(0, 1.765, -.112), rod([.2, 1.02, -.185], [.2, 1.12, -.19], .013, GOLD, .013, 5), hoop(.05, .008, GOLD, .2, 1.1, -.2)]);
    P('matte', [B([[0, 1.53, .005, .05, .052], [0, 1.565, -.012, .054, .068], [0, 1.6, -.012, .07, .086], [0, 1.655, -.004, .077, .094], [0, 1.71, 0, .078, .095]], SKIN, 12), B([[0, 1.668, -.088, .009, .01], [0, 1.632, -.106, .013, .016], [0, 1.622, -.09, .012, .012]], 0xbb8970, 6), box(.042, .009, .012, 0x90564a, 0, 1.597, -.092), ...two(s => [ball(.0095, 0x231c19, s * .031, 1.658, -.09), box(.03, .007, .012, 0x3a2c24, s * .031, 1.677, -.092), ball(.016, SKIN, s * .078, 1.64, .005)]),
      ...two(s => { const [x, y, z] = s > 0 ? [.2, 1.075, -.19] : [-.25, .87, -.005], d = s > 0 ? [.004, .012, .06] : [0, .075, .004]; return [B([[x + d[0] * 2, y + d[1] * 2, z + d[2] * 2, .056], [x + d[0], y + d[1], z + d[2], .042], [x, y, z, .042], [x - d[0] * .8, y - d[1] * .8, z - d[2] * .8, .026]], WH, 8), B([[s * .085, .86, .02, .09, .1], [s * .092, .7, .012, .08, .088], [s * .095, .55, .008, .068, .074]], WH, 10), B([[s * .095, .66, .008, .088, .094], [s * .097, .52, .004, .078, .08], [s * .1, .46, .012, .062, .068], [s * .102, .34, .022, .063, .068], [s * .102, .14, .02, .044, .05], [s * .103, .07, .012, .044, .062], [s * .103, .012, .008, .045, .066]], BK, 10), B([[s * .104, .05, .03, .042, .042], [s * .107, .045, -.07, .045, .04], [s * .11, .035, -.15, .042, .03], [s * .111, .028, -.19, .022, .018]], BK, 8)]; })]);
    P('cloth', [B([[0, 2.0, 0, .012], [0, 1.99, .01, .038], [0, 1.95, .022, .052], [0, 1.89, .045, .06, .052], [0, 1.82, .083, .062, .045], [0, 1.74, .11, .058, .036], [0, 1.66, .122, .044, .026], [0, 1.6, .124, .02, .012]], 0xece9e0, 9)]);
  }
  // the mounted pair in the boxes on Whitehall are the game's own life_guard model
  if (!far) for (const z of [3.3, -3.3]) trooper(C, { at: [12.95, 0, z], rot: [0, -PI / 2, 0] });
  { // Field Marshals Roberts (south) and Wolseley (north), bronze on stone plinths, looking out over the parade
    const o3 = { at: [-13.8, 2.3, 24.35], rot: [0, PI / 2, 0], scale: 1.12 }, BZ = 0x4d4234, r = [...horse(BZ), B([[0, 1.5, .06, .17, .14], [0, 1.75, .05, .17, .13], [0, 2.05, .02, .22, .15], [0, 2.18, .02, .17, .11], [0, 2.28, 0, .06]], BZ, sg), ...[-1, 1].flatMap(s => [B([[s * .1, 1.6, .06, .13], [s * .3, 1.45, -.14, .1], [s * .36, 1.25, -.22, .09], [s * .37, .85, -.1, .06], [s * .37, .8, -.28, .035]], BZ, 7), B([[s * .2, 2.17, .02, .06], [s * .3, 1.88, .02, .065], [s * .14, 1.76, -.26, .05]], BZ, 6)]), ball(.11, BZ, 0, 2.38, -.01), lathe([[.21, 0], [.14, .03], [.12, .12], [.04, .19], [.02, .24]], BZ, 10, 0, 2.42, 0)];
    S.add('metal', r, o3); S.add('stone', [box(2.9, 1.9, 1.35, 0xb7b0a1, -13.8, 1.2, 24.35)]); S.add('plain', [box(3.2, .3, 1.75, 0xaaa394, -13.8, .15, 24.35), box(3.05, .18, 1.52, TRIM, -13.8, .4, 24.35), box(3.1, .2, 1.55, TRIM, -13.8, 2.16, 24.35), box(2.6, .06, 1.2, 0x5f574a, -13.8, 2.28, 24.35)]); if (!far) S.add('metal', [box(.03, .7, .8, BZ, -15.26, 1.25, 24.35), ...[-1, 1].map(s => box(1.9, .8, .03, BZ, -13.8, 1.25, 24.35 + s * .685))]);
  }

  // ---- sentry boxes for the mounted guard, railings and open gates
  { const zc = 7.75, q = o => ({ at: [35.8, 0, zc], rot: [0, PI / 2, 0], ...o }), op = [{ x: 0, y: 0, w: 2.1, h: 3.15, rise: 'round', t: .36 }];
    const shell = plate([[-2.15, 0], [-1.05, 0], ...arc(2.1, 3.15).reverse(), [1.05, 0], [2.15, 0], [2.15, 3.86], [-2.15, 3.86]].filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4), 3.3, 0xa49d8e);
    S.add('stone', shell, q()); S.add('plain', [box(3.9, .18, 4.9, 0xaaa393, 35.8, 3.86, zc), box(4.15, .16, 5.1, TRIM, 35.8, 4.0, zc), box(3.4, .1, 2.09, 0x8b857a, 35.8, .05, zc)]);
    S.add('roof', roof(3.2, 4.8, .92, 0x8f8b80, 'gable', 4.08).translate(35.8, 0, zc));
    for (const s of [1, -1]) { const o3 = { at: [35.8 + s * 1.65, 0, zc], rot: [0, s * PI / 2, 0] }; if (!far) { S.add('stone', [...rustic(4.3, .42, 3.78, op.map(o => ({ ...o })), RUST, .12), ...put(wedges(2.1, 3.15, .36, .22, 9, RUST), { at: [0, 0, .06] })], o3); S.add('plain', box(1.0, .3, .2, 0xa8a192, -1.6, .15, .08), o3); S.add('plain', box(1.0, .3, .2, 0xa8a192, 1.6, .15, .08), o3); }
      S.add('plain', [plate([[-2.3, 0], [2.3, 0], [0, .86]], .24, WALL).translate(0, 4.08, .1), ...[-1, 1].map(e => box(2.68, .15, .5, TRIM, e * 1.25, 4.54, .16, 0, 0, -e * .36))], o3); }
    if (!far) { S.add('stone', rustic(3.3, .42, 3.78, [], RUST, .12), { at: [35.8, 0, zc + 2.15] }); S.add('stone', rustic(3.3, .42, 3.78, [], RUST, .12), { at: [35.8, 0, zc - 2.15], rot: [0, PI, 0] }); S.add('plain', lathe([[.3, 0], [.26, .18], [.12, .26], [.27, .52], [.22, .72], [0, .86]], TRIM, 10, 35.8, 4.92, zc)); }
    const rail = (len, h, n) => [box(len, .05, .05, IRON, 0, h - .28, 0), box(len, .05, .05, IRON, 0, .42, 0), ...Array.from({ length: n }, (_, i) => { const x = (i - (n - 1) / 2) * len / n; return [cut(box(.026, h, .026, IRON, x, h / 2, 0), [0, 1, 4, 5]), spire(.036, h, h + .16, IRON, 4).translate(x, 0, 0)]; })].flat();
    if (far) S.add('paint', [.1, 1.05, 2.1].map((y, i) => box(.05, i ? .07 : .5, 5, i ? IRON : 0x8d877a, 36.6, y + (i ? .3 : .15), 12.6)).concat(Array.from({ length: 13 }, (_, i) => box(.05, 2.1, .05, IRON, 36.6, 1.45, 10.4 + i * .37)))); else {
      S.add('plain', [box(.5, .42, 5, 0xb0a999, 36.6, .21, 12.6), box(.56, .08, 5, TRIM, 36.6, .45, 12.6)]); S.add('paint', rail(4.9, 2.1, 30), { at: [36.6, .45, 12.55], rot: [0, PI / 2, 0] });
      const gate = [...rail(2.9, 2.2, 16), box(.09, 2.45, .09, IRON, -1.48, 1.22, 0), box(.07, 2.3, .07, IRON, 1.48, 1.15, 0), box(2.9, .05, .05, IRON, 0, 1.15, 0), ...Array.from({ length: 5 }, (_, i) => hoop(.17, .014, IRON, -1.13 + i * .56, .78, 0))]; S.add('paint', gate, { at: [32.55, .03, 5.25] });
    }
  }

  // ---- mirror the south half, turn everything onto the map
  const parts = {}; for (const [s, g] of Object.entries(S.p)) (parts[s] ||= []).push(...g, ...put(k.copy(g), { scale: [1, 1, -1] })); for (const [s, g] of Object.entries(C.p)) (parts[s] ||= []).push(...g);
  for (const s in parts) { parts[s] = k.merge(parts[s].map(g => g.index ? g.toNonIndexed() : g)); if (s === 'stone' || s === 'plain') shade(parts[s], (x, y, z, c) => { if (y < 1.2) c.multiplyScalar(.86 + .117 * y); }); put(parts[s], { rot: [0, TURN, 0] }); }
  return { parts, extra: [k.decal(put(dials, { rot: [0, TURN, 0] }), 512, 512, dialDraw, { glow: .62, key: 'horse-guards-dial' })] };
}
