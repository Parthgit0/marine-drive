// Type B pillar box. Flat things (letters, frames, plates) are drawn in a plane facing +z, then wrapped round the drum so they face -z.
export const meta = {
  id: 'pillar_box', name: 'Pillar box', kind: 'street',
  about: 'Victorian pillar boxes used to be green. Red took over from 1874, because people kept failing to spot the green ones.',
};
const RED = 0xb0121b, BLACK = 0x15171a, R = .225, BOT = .262, TOP = 1.392;
const DOOR = { u: .236, y0: .335, y1: 1.168 }, SLOT = { u: .122, y0: 1.232, y1: 1.286 };
export function build(k, detail) {
  const { THREE } = k, far = !!detail, step = far ? .07 : .04;
  // cut triangles along vertical lines, so that wide flat pieces can follow the curve
  const slice = g => {
    if (g.index) g = g.toNonIndexed(); const X = g.attributes.position; let wide = 0; for (let i = 0; i < X.count; i += 3) { const a = X.getX(i), b = X.getX(i + 1), c = X.getX(i + 2); wide = Math.max(wide, Math.max(a, b, c) - Math.min(a, b, c)); } if (wide < step * 1.25) return g; g.computeBoundingBox(); const names = ['position', 'normal', 'uv', 'color'].filter(n => g.attributes[n]), size = names.map(n => g.attributes[n].itemSize), n = g.attributes.position.count; let T = [];
    for (let i = 0; i < n; i += 3) T.push([0, 1, 2].map(j => names.flatMap((m, q) => Array.from(g.attributes[m].array.slice((i + j) * size[q], (i + j + 1) * size[q])))));
    for (let c = Math.ceil(g.boundingBox.min.x / step) * step; c < g.boundingBox.max.x; c += step) {
      const o = []; for (const t of T) {
        const d = t.map(v => v[0] - c); if (d.every(x => x > -1e-5) || d.every(x => x < 1e-5)) { o.push(t); continue; }
        const side = [[], []]; for (let i = 0; i < 3; i++) { const p = t[i], q = t[(i + 1) % 3], a = d[i], b = d[(i + 1) % 3]; if (a >= 0) side[0].push(p); if (a <= 0) side[1].push(p); if (a * b < 0) { const s = a / (a - b), m = p.map((x, e) => x + (q[e] - x) * s); side[0].push(m); side[1].push(m); } }
        for (const s of side) for (let i = 1; i < s.length - 1; i++) o.push([s[0], s[i], s[i + 1]]);
      } T = o;
    }
    const h = new THREE.BufferGeometry(); let at = 0; names.forEach((m, q) => { const a = [], b = at; for (const t of T) for (const v of t) for (let e = 0; e < size[q]; e++) a.push(v[b + e]); at += size[q]; h.setAttribute(m, new THREE.Float32BufferAttribute(a, size[q])); }); return h;
  };
  const wrap = (g, r = R) => { g = slice(g); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / r, s = Math.sin(a), c = Math.cos(a), w = r + p.getZ(i), nu = n.getX(i), nw = n.getZ(i); p.setXYZ(i, -s * w, p.getY(i), -c * w); n.setXYZ(i, -c * nu - s * nw, n.getY(i), s * nu - c * nw); } return g; };
  const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
  // raised shape from depth `back` to `out`: no hidden rear face, sides darkened as if dirt sat round the edge
  const raise = (pts, back, out, hex, holes = [], bevel = 0, lift = 1) => {
    const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(...p))));
    const g = k.paint(new THREE.ExtrudeGeometry(s, { depth: out - back - bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1 }), hex); g.translate(0, 0, back);
    const A = g.attributes, n = A.position.count, keep = []; for (let i = 0; i < n; i += 3) if (Math.max(A.position.getZ(i), A.position.getZ(i + 1), A.position.getZ(i + 2)) > back + 1e-5) keep.push(i, i + 1, i + 2);
    const h = new THREE.BufferGeometry(); for (const m of ['position', 'normal', 'uv', 'color']) { const z = A[m].itemSize, f = new Float32Array(keep.length * z); keep.forEach((v, i) => { for (let e = 0; e < z; e++) f[i * z + e] = A[m].array[v * z + e]; }); h.setAttribute(m, new THREE.BufferAttribute(f, z)); }
    for (let i = 0; i < keep.length; i++) { const q = h.attributes.normal.getZ(i), m = q > .9 ? lift : q > .2 ? 1 : .5, c = h.attributes.color; c.setXYZ(i, c.getX(i) * m, c.getY(i) * m, c.getZ(i) * m); if (q < .95) { const N = h.attributes.normal, a = N.getX(i) * .32, b = N.getY(i) * .32, l = Math.hypot(a, b, q + .5); N.setXYZ(i, a / l, b / l, (q + .5) / l); } } return wrap(h); // tiny edges lean towards the face: true normals flash white under lamps
  };
  const slab = (a, b, c, d, back, out, hex, holes, bevel) => raise(rect(a, b, c, d), back, out, hex, holes, bevel);
  // picture-frame moulding round an opening a..b, c..d: w wide, standing `out` proud, with softened edges
  const frame = (a, b, c, d, w, out, b2 = .0025) => {
    const n = Math.max(2, Math.ceil((b - a) / .045)), path = []; for (let i = 0; i <= n; i++) path.push([i / n, 0]); for (let i = n; i >= 0; i--) path.push([i / n, 1]);
    const rows = [[w, -.003], [w, out - b2], [w - b2, out], [b2, out], [0, out - b2], [0, -.004]].map(([g, z]) => path.map(([s, t]) => [a - g + (b - a + 2 * g) * s, t ? d + g : c - g, z]));
    return wrap(k.shade(k.skin(rows, RED, { closeU: true, smooth: false }), (x, y, z, c) => { if (z < out - b2 * 1.5) c.multiplyScalar(.55); }));
  };
  // seen from above, a full turn of a wavy or plain ring
  const turn = (prof, n, wave) => prof.map(([r, y, f = 0]) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, q = r - (wave ? f * wave(i) : 0); return [-Math.sin(a) * q, y, -Math.cos(a) * q]; }));
  const paint = [], matte = [], metal = [], seg = far ? 16 : 36, turned = -Math.PI / 2;

  // ---- black foot
  const foot = far ? [[.258, 0], [.258, .05], [.243, .07], [.24, .225], [.25, .245], [R, .268]] : [[.264, 0], [.264, .043], [.258, .055], [.245, .066], [.241, .088], [.241, .213], [.253, .228], [.252, .246], [R - .002, .264]];
  paint.push(k.shade(k.lathe(foot, BLACK, seg, 0, 0, 0, 0, turned), (x, y, z, c) => { const m = k.clamp(1 - y / .09, 0, 1); c.lerp(new THREE.Color(0x4a443c), m * m * .55); }));

  // ---- drum: one surface with the door seam and the posting slot pressed into it
  if (far) paint.push(k.lathe([[R, BOT], [R, TOP]], RED, seg));
  else {
    const seam = [[-.0052, 0], [-.0026, -.012], [.0026, -.012], [.0052, 0]], us = [], ys = [BOT, .30, TOP - .035, TOP];
    const FR = 1.72 * R, N = 20; for (let i = 0; i <= N; i++) us.push(-FR + 2 * FR * i / N);
    const clear = (list, v, m) => { for (let i = list.length - 1; i >= 0; i--) if (Math.abs(list[i] - v) < m && Math.abs(list[i]) < FR - 1e-6) list.splice(i, 1); };
    for (const s of [-1, 1]) { clear(us, s * DOOR.u, .011); clear(us, s * SLOT.u, .008); }
    for (const s of [-1, 1]) { us.push(...seam.map(q => s * DOOR.u + q[0]), ...[0, -.001].map(q => s * (SLOT.u + q))); }
    for (const v of [DOOR.y0, DOOR.y1]) ys.push(...seam.map(q => v + q[0])); ys.push(SLOT.y0, SLOT.y0 + .001, SLOT.y1 - .001, SLOT.y1);
    us.sort((a, b) => a - b); ys.sort((a, b) => a - b);
    const cut = v => { for (const [o, h] of seam) if (Math.abs(v - o) < 1e-6) return h; return 0; };
    const depth = (u, y) => {
      const U = Math.abs(u); if (U < SLOT.u - .0005 && y > SLOT.y0 + .0005 && y < SLOT.y1 - .0005) return -.09;
      const du = U - DOOR.u, inY = y > DOOR.y0 - .003 && y < DOOR.y1 + .003, inU = U < DOOR.u + .003; return Math.min(inY ? cut(du) : 0, inU ? Math.min(cut(y - DOOR.y0), cut(y - DOOR.y1)) : 0);
    };
    const at = (u, y, h) => [-Math.sin(u / R) * (R + h), y, -Math.cos(u / R) * (R + h)], back = Array.from({ length: 17 }, (_, i) => FR + (2 * Math.PI * R - 2 * FR) * i / 16);
    const front = k.skin(ys.map(y => us.map(u => at(u, y, depth(u, y)))), RED), rear = k.skin([BOT, .30, TOP - .035, TOP].map(y => back.map(u => at(u, y, 0))), RED);
    for (const g of [front, rear]) {
      const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color; for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r > R - 1e-4) n.setXYZ(i, x / r, 0, z / r); const m = r > R - .001 ? 1 : r > R - .006 ? .55 : r > R - .05 ? .13 : .02; if (m < 1) c.setXYZ(i, c.getX(i) * m, c.getY(i) * m, c.getZ(i) * m);
      }
      paint.push(k.shade(g, (x, y, z, c) => { c.multiplyScalar(1 - .22 * k.clamp((.36 - y) / .1, 0, 1) - .2 * k.clamp((y - 1.35) / .04, 0, 1)); }));
    }
  }

  // ---- cap: neck moulding, fluted rim, shallow stepped dome
  if (far) { // rim, shallow step and dome as separate pieces, so that their edges stay crisp; the flutes are only dark strokes
    paint.push(k.shade(k.lathe([[R, 1.378], [.236, 1.4], [.262, 1.418]], RED, seg), (x, y, z, c) => c.multiplyScalar(.7)), k.shade(k.skin(turn([[.262, 1.418], [.262, 1.47]], 34), RED, { closeU: true }), (x, y, z, c) => c.multiplyScalar(Math.round((Math.atan2(x, z) / Math.PI * 17 + 34)) % 2 ? .62 : 1.04)), k.lathe([[.268, 1.468], [.268, 1.474], [.212, 1.49]], RED, seg), k.lathe([[.21, 1.489], [.204, 1.503], [.13, 1.5295], [.04, 1.548], [0, 1.55]], RED, seg));
    for (const [a, b, c, d] of [[-DOOR.u - .004, -DOOR.u + .004, DOOR.y0, DOOR.y1], [DOOR.u - .004, DOOR.u + .004, DOOR.y0, DOOR.y1], [-DOOR.u, DOOR.u, DOOR.y0 - .004, DOOR.y0 + .004], [-DOOR.u, DOOR.u, DOOR.y1 - .004, DOOR.y1 + .004]]) matte.push(wrap(k.paint(new THREE.PlaneGeometry(b - a, d - c), 0x4a080c, (a + b) / 2, (c + d) / 2, .005)));
  }
  else {
    paint.push(k.shade(k.lathe([[R - .002, 1.377], [.2335, 1.383], [.2345, 1.392], [.231, 1.399], [.2365, 1.409], [.258, 1.416]], RED, seg), (x, y, z, c) => c.multiplyScalar(.82)));
    const F = 34, W = [0, .95, .95], ring = [[.258, 1.416], [.2695, 1.4215], [.2695, 1.432, 1], [.2695, 1.462, 1], [.267, 1.472]].map(([r, y, f]) => [r, y, (f || 0) * .0095]);
    paint.push(k.shade(k.skin(turn(ring, F * 3, i => W[i % 3]), RED, { closeU: true }), (x, y, z, c) => { const r = Math.hypot(x, z), g = y > 1.424 && y < 1.466 ? k.clamp((.2695 - r) / .0095, 0, 1) : 0; c.multiplyScalar(1 - g * .38); }));
    paint.push(k.lathe([[.267, 1.472], [.213, 1.4885], [.2085, 1.493], [.206, 1.502], [.199, 1.5065], [.13, 1.5295], [.04, 1.5482], [.0001, 1.55]], RED, seg));
  }

  // ---- posting slot: cast surround, sloping weather hood
  const { u: su, y0: s0, y1: s1 } = SLOT;
  if (far) { matte.push(slab(-su, su, s0, s1, -.01, .004, 0x060505)); paint.push(slab(-.146, .146, 1.3, 1.322, -.01, .028, RED)); }
  else {
    matte.push(wrap(k.paint(new THREE.PlaneGeometry(su * 2 - .001, s1 - s0 - .0005), 0x050404, 0, (s0 + s1) / 2, -.05)));
    paint.push(frame(-su, su, s0, s1, .02, .0065));
    const prof = [[-.004, 1.345], [.01, 1.337], [1, 1.317], [1.03, 1.31], [.92, 1.306], [.004, 1.3], [-.004, 1.3]], hu = .152, n = 12;
    const rows = Array.from({ length: n + 1 }, (_, i) => { const t = -1 + 2 * i / n, u = Math.sin(t * Math.PI / 2) * hu, e = Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 7)), P = .012 + .032 * e; return prof.map(([o, y]) => { const w = o > .5 ? o * P : Math.min(o, P), Y = 1.3 + (y - 1.3) * (.6 + .4 * e); return [-Math.sin(u / R) * (R + w), Y, -Math.cos(u / R) * (R + w)]; }); });
    paint.push(k.shade(k.skin(rows, RED), (x, y, z, c) => { if (y < 1.3066) c.multiplyScalar(.45); })); 
    for (const s of [-1, 1]) paint.push(slab(s < 0 ? -hu - .002 : hu - .004, s < 0 ? -hu + .004 : hu + .002, 1.3, 1.327, -.004, .0118, RED));
  }

  // ---- collection plate and day tablet, in raised frames
  const PL = [-.098, .098, .868, 1.122], TB = [.166, .208, 1.236, 1.282], prints = [];
  const face = (a, b, c, d, out, px) => { const g = new THREE.PlaneGeometry(b - a, d - c); g.translate((a + b) / 2, (c + d) / 2, out); const q = g.attributes.uv; for (let i = 0; i < 4; i++) q.setXY(i, (px[0] + q.getX(i) * px[2]) / 512, 1 - (px[1] + (1 - q.getY(i)) * px[3]) / 768); return wrap(k.paint(g, 0xffffff)); };
  prints.push(face(...PL, .0025, [0, 0, 512, 664]));
  if (!far) {
    const [a, b, c, d] = PL; paint.push(frame(a, b, c, d, .015, .0095, .003));
    const [e, f, g, h] = TB; paint.push(frame(e, f, g, h, .008, .0065, .002)); prints.push(face(...TB, .002, [0, 672, 96, 96]));
    for (const x of [a + .009, b - .009]) for (const y of [c + .009, d - .009]) metal.push(wrap(k.cyl(.0034, .004, .003, 0xb9b4a8, 5, x, y, .0035, Math.PI / 2)));
  }

  // ---- royal cypher: crown over E R, cast proud of the door
  const relief = (pts, dx, y0, w, h, holes = []) => { const f = q => q.map(([x, y]) => [dx + x * w, y0 + y * h]); return raise(f(pts), -.002, far ? .006 : .0078, RED, holes.map(f), far ? 0 : .0022, 1.26); };
  const E = [[0, 0], [.86, 0], [.92, .25], [.85, .25], [.72, .1], [.4, .1], [.4, .47], [.56, .47], [.62, .38], [.68, .38], [.68, .66], [.62, .66], [.56, .57], [.4, .57], [.4, .9], [.68, .9], [.8, .77], [.87, .77], [.82, 1], [0, 1], [0, .95], [.13, .92], [.13, .08], [0, .05]];
  const bowl = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }), H = Math.PI / 2;
  const Rr = [[0, 0], [.53, 0], [.53, .05], [.4, .08], [.4, .45], [.48, .45], [.74, .06], [.84, 0], [1.04, 0], [1.04, .05], [.95, .09], [.7, .48], ...bowl(.56, .735, .36, .265, -.9, H, far ? 3 : 8), [0, 1], [0, .95], [.13, .92], [.13, .08], [0, .05]];
  const Rh = [[.4, .55], ...bowl(.5, .725, .155, .175, -H, H, far ? 2 : 6), [.4, .9]];
  const CY = .545, CH = .125; paint.push(relief(E, -.108, CY, .1, CH), relief(Rr, .012, CY, .1, CH, [Rh]));
  if (far) paint.push(relief([[.1, 0], [.9, 0], [1, .55], [.8, .8], [.56, .7], [.54, 1], [.46, 1], [.44, .7], [.2, .8], [0, .55]], -.055, .692, .11, .08));
  else {
    // a half-round cast stroke along a path, w half wide and w * tall high
    const cast = (pts, w, n = 8, tall = 1) => {
      const cv = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))), rows = [];
      for (let i = -1; i <= n + 1; i++) { const t = k.clamp(i / n, 0, 1), p = cv.getPoint(t), d = cv.getTangent(t), e = i < 0 ? -1 : i > n ? 1 : 0, q = e ? 0 : 1; rows.push([[-1, -.3], [-.62, .8], [.62, .8], [1, -.3]].map(([a, z]) => [p.x + d.y * a * w + d.x * e * w * .5, p.y - d.x * a * w + d.y * e * w * .5, (q ? z : -.3) * w * tall])); }
      return wrap(k.shade(k.skin(rows, RED), (x, y, z, c) => c.multiplyScalar(z > 0 ? 1.26 : .5)));
    }, bead = (x, y, r) => wrap(k.put(k.shade(k.paint(new THREE.SphereGeometry(r, 7, 3, 0, Math.PI * 2, 0, H), RED), (a, y, b, c) => c.multiplyScalar(y > r * .3 ? 1.26 : .6)), { at: [x, y, 0], rot: [H, 0, 0] }));
    const cy = .695; paint.push(cast([[-.043, cy + .004], [0, cy - .002], [.043, cy + .004]], .0052, 6), cast([[-.045, cy + .015], [0, cy + .009], [.045, cy + .015]], .003, 6));
    for (const s of [-1, 1]) paint.push(cast([[s * .044, cy + .014], [s * .055, cy + .035], [s * .043, cy + .053], [s * .02, cy + .054], [0, cy + .046]], .0038, 10), cast([[s * .02, cy + .013], [s * .025, cy + .032], [s * .013, cy + .046]], .0026, 4), bead(s * .032, cy + .026, .0055), bead(s * .0535, cy + .036, .005));
    paint.push(cast([[0, cy + .012], [0, cy + .03]], .0045, 1), cast([[-.009, cy + .024], [.009, cy + .024]], .0038, 1), bead(0, cy + .055, .0078), cast([[0, cy + .058], [0, cy + .079]], .0033, 1), cast([[-.0085, cy + .07], [.0085, cy + .07]], .0033, 1));
    // ---- POST, in plain cast capitals
    const L = .05, y = .414, w = (x, pts, n = 1) => cast(pts.map(([a, b]) => [x + a * L, y + b * L]), .0058, n, .95), arc = (cx, cy, rx, ry, a, b, n = 9) => bowl(cx, cy, rx, ry, a, b, n);
    paint.push(w(-.109, [[0, 0], [0, 1]]), w(-.109, [[0, 1], [.25, 1], ...arc(.3, .74, .26, .26, H * .8, -H * .8, 5), [.25, .48], [0, .48]], 11), w(-.051, arc(.35, .5, .46, .5, 0, Math.PI * 2, 14), 16), w(.023, [...arc(.27, .75, .24, .25, .5, Math.PI * 1.25, 6), [.27, .5], ...arc(.27, .25, .27, .25, H * .7, -Math.PI * .85, 6)], 15), w(.079, [[0, 1], [.7, 1]]), w(.079, [[.35, 1], [.35, 0]]));
  }

  // ---- hinges on the left, lock on the right
  if (!far) {
    for (const y of [.47, 1.03]) {
      const h = -DOOR.u; paint.push(slab(h - .034, h - .006, y - .036, y + .036, -.003, .005, RED, [], .0018), slab(h + .006, h + .034, y - .036, y + .036, -.003, .005, RED, [], .0018));
      const b = [[.003, -.05], [.0066, -.044], [.0088, -.041], [.0088, -.0155], [.0066, -.0145], [.0088, -.0135], [.0088, .0135], [.0066, .0145], [.0088, .0155], [.0088, .041], [.0066, .044], [.003, .05]];
      paint.push(wrap(k.shade(k.lathe(b, RED, 7, h, y, .0055), (x, y, z, c) => { if (Math.hypot(x - h, z - .0055) < .007) c.multiplyScalar(.5); })));
    }
    const u = .19, y = .79; paint.push(wrap(k.cyl(.0215, .024, .008, RED, 14, u, y, .003, H))); metal.push(wrap(k.cyl(.0135, .0145, .006, 0x9a8452, 12, u, y, .009, H))); matte.push(wrap(k.cyl(.0032, .0032, .001, 0x050505, 8, u, y + .003, .0126, H)), wrap(k.box(.003, .01, .001, 0x050505, u, y - .003, .0126)));
  }

  const sheet = k.decal(k.merge(prints), 512, 768, c => {
    c.fillStyle = '#e9e7df'; c.fillRect(0, 0, 512, 768); c.textBaseline = 'middle';
    const t = (s, x, y, px, w = 500, col = '#1d1e20', al = 'left') => { c.textAlign = al; c.fillStyle = col; c.font = `${w} ${px}px ${k.FONT}`; c.fillText(s, x, y); };
    c.fillStyle = '#a8141b'; c.fillRect(0, 0, 512, 112); t('POST', 256, 60, 78, 700, '#f4f1e8', 'center');
    t('Last collection from this box', 256, 150, 32, 600, '#1d1e20', 'center'); c.fillStyle = '#1d1e20'; c.fillRect(36, 178, 440, 3);
    [['Monday to Friday', '5.30 pm'], ['Saturday', '12.00 noon'], ['Sunday', 'none']].forEach(([a, b], i) => { t(a, 40, 218 + i * 58, 33); t(b, 472, 218 + i * 58, 38, 700, '#1d1e20', 'right'); c.fillStyle = '#b9b6ac'; c.fillRect(36, 246 + i * 58, 440, 2); });
    t('A later collection is made at 7.00 pm', 40, 398, 25); t('from the box at the main office.', 40, 430, 25);
    c.fillStyle = '#77756f'; for (let j = 0; j < 5; j++) c.fillRect(40, 468 + j * 17, 420 - k.hash(j, 3) * 130, 5);
    c.fillStyle = '#d8b023'; c.fillRect(0, 580, 512, 84); t('Box WC2 14', 40, 624, 34, 700); t('Please post early', 472, 624, 28, 500, '#1d1e20', 'right');
    c.strokeStyle = 'rgba(40,30,25,.55)'; c.lineWidth = 8; c.strokeRect(0, 0, 512, 664);
    for (let i = 0; i < 26; i++) { c.globalAlpha = .12 + k.hash(i, 5) * .25; c.fillStyle = '#6a3a20'; const e = k.hash(i, 6) < .5; c.beginPath(); c.ellipse(e ? k.hash(i, 7) * 512 : Math.round(k.hash(i, 7)) * 512, e ? Math.round(k.hash(i, 8)) * 660 : k.hash(i, 8) * 660, 2 + k.hash(i, 9) * 9, 2 + k.hash(i, 10) * 5, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = '#efede5'; c.fillRect(0, 668, 100, 100); t('MON', 48, 722, 31, 700, '#1d1e20', 'center');
  }, { key: 'pillar-box', rough: .28 });
  return { parts: { paint, matte, metal }, extra: [sheet] };
}
