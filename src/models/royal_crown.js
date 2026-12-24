// Treasure: a royal crown. Gold arches over a purple velvet cap, ermine trim, cut stones, orb and cross. 0.5 m wide.
export const meta = {
  id: 'royal_crown', name: 'Royal crown',
  about: 'The black spots on a crown\'s ermine trim are the tail tips of stoats in their white winter coats.',
  kind: 'treasure',
  demo: {},
};

const GOLD = 0xffc64a, GOLD_HI = 0xffd878, GOLD_LO = 0xe0a030, PEARL = 0xf6efe2;
const RUBY = 0xb00018, SAPPHIRE = 0x0a22b8, EMERALD = 0x007e38, DIAMOND = 0xe4f1ff;
// a shared slot with a little warmth of its own after dark, so the treasure can be seen in the tray; rim adds a cool edge light for black things
const own = {}; const lit = (k, slot, warm, rim = 0) => own[slot] ??= (() => { const a = k.materials()[slot], m = a.clone(); m.name = slot + '-lit'; m.customProgramCacheKey = () => a.customProgramCacheKey() + 'lit' + warm + '/' + rim; m.onBeforeCompile = s => { a.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += uNight * (diffuseColor.rgb * vec3(1., .82, .6) * ${warm.toFixed(3)} + vec3(.55, .7, 1.) * ${rim.toFixed(3)} * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.5));`); }; return m; })();
let gemMat, velvetMat, pearlMat, glintMat;

export function build(k, detail) {
  const { THREE, lathe, skin, plate, put, copy, around, hash, shade, paint, decal, U } = k, far = detail > 0, PI = Math.PI;
  const gold = [], pearls = [], gems = [], velvet = [];

  // ---------- small pieces, all built facing +z at the origin
  const tris = (list, cols) => { // flat facets, one colour each
    const p = [], c = [], q = new THREE.Color(); list.forEach((t, i) => { p.push(...t.flat()); q.set(cols[i][0]).multiplyScalar(cols[i][1]); if (cols[i][2]) q.lerp(new THREE.Color(0xffffff), cols[i][2]); for (let j = 0; j < 3; j++) c.push(q.r, q.g, q.b); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); return g;
  };
  /** Cut stone: girdle, star facets and a flat table. */
  const gem = (rx, ry, h, hex, n = 8) => {
    const G = [], T = [], L = [], C = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + .5) / n * 2 * PI; G.push([Math.cos(a) * rx, Math.sin(a) * ry, 0]); T.push([Math.cos(b) * rx * .64, Math.sin(b) * ry * .64, h]); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, v = .5 + hash(i * 3.1 + n, rx * 911) * .75; L.push([G[i], G[j], T[i]]); C.push([hex, v, 0]); L.push([T[i], G[j], T[j]]); C.push([hex, 1.5 - v * .6, v < .62 ? .16 : 0]); }
    for (let i = 1; i < n - 1; i++) { L.push([T[0], T[i], T[i + 1]]); C.push([hex, 1.1, .02]); } return tris(L, C);
  };
  const collet = (rx, ry, w, h, n = 8) => { const g = lathe([[1, 0], [.97, h], [.8, h * .9]], GOLD_HI, n); g.rotateX(PI / 2); g.scale(rx + w, ry + w, 1); g.computeVertexNormals(); return g; };
  /** Half pearl: an eight-sided rim, four shoulders and a flat top, smoothed by its normals. 14 triangles. */
  const pearl = (r, x = 0, y = 0, z = 0, whole = false) => {
    const O = Array.from({ length: 8 }, (_, i) => [Math.cos(i * PI / 4), Math.sin(i * PI / 4), 0]), I = [0, 1, 2, 3].map(i => [Math.cos(i * PI / 2) * .74, Math.sin(i * PI / 2) * .74, .67]), p = [];
    for (let i = 0; i < 4; i++) { const a = O[i * 2], b = O[i * 2 + 1], c = O[(i * 2 + 2) % 8], u = I[i], v = I[(i + 1) % 4]; p.push(...a, ...b, ...u, ...b, ...v, ...u, ...b, ...c, ...v); } p.push(...I[0], ...I[1], ...I[2], ...I[0], ...I[2], ...I[3]);
    const g = new THREE.BufferGeometry(); g.setAttribute('normal', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('position', new THREE.Float32BufferAttribute(p.map(v => v * r), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2));
    return whole ? [paint(g.clone(), PEARL, x, y, z), paint(g, PEARL, x, y, z, 0, PI)] : paint(g, PEARL, x, y, z);
  };
  /** Drops triangles that face away from the viewer's side (they sit against the gold). */
  const front = (g, lim = -.35) => { const P = g.attributes.position, keep = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); c.fromBufferAttribute(P, i + 2).sub(a); if (b.cross(c).normalize().z > lim) keep.push(i, i + 1, i + 2); } const o = new THREE.BufferGeometry(); for (const [n, t] of Object.entries(g.attributes)) o.setAttribute(n, new THREE.Float32BufferAttribute(keep.flatMap(i => Array.from({ length: t.itemSize }, (_, j) => t.array[i * t.itemSize + j])), t.itemSize)); return o; };
  /** Bends a flat thing facing +z round a drum of radius R, turned to angle a, leaning out by lean. */
  const wrap = (g, R, a, y, lean = 0) => { for (const q of [g].flat()) { const P = q.attributes.position, N = q.attributes.normal; for (let i = 0; i < P.count; i++) { const h = P.getY(i), r = R + P.getZ(i) + h * lean, t = a + P.getX(i) / R, s = Math.sin(t), c = Math.cos(t), nx = N.getX(i), nz = N.getZ(i); P.setXYZ(i, s * r, y + h, c * r); N.setXYZ(i, c * nx + s * nz, N.getY(i), -s * nx + c * nz); } } return g; };
  const stamp = (pts, d, b) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: !far, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1 }); g.translate(0, 0, -d / 2 + b); return paint(g, GOLD); };

  // ---------- circlet
  const R = .203, SEG = far ? 16 : 32;
  gold.push(shade(lathe([[R - .006, .07], [R + .008, .072], [R + .011, .079], [R + .008, .086], [R, .088], [R, .149], [R + .008, .151], [R + .011, .158], [R + .008, .165], [R - .014, .166]].filter((_, i) => !far || i % 2 === 0), GOLD, SEG), (x, y, z, c) => { if (y > .087 && y < .15) c.multiplyScalar(.8); }));
  const big = [RUBY, EMERALD, SAPPHIRE, EMERALD];
  for (let i = 0; i < 8; i++) { // big stones under each cross and fleur
    const a = i / 8 * 2 * PI, h = big[i % 4], sq = i % 2; gems.push(wrap(put(gem(sq ? .02 : .027, .0215, .013, h, far ? 5 : 9), { at: [0, 0, .006] }), R, a, .1185));
    if (!far) { gold.push(wrap(collet(sq ? .02 : .027, .0215, .0045, .009, 8), R, a, .1185)); }
    const m = a + PI / 8; gems.push(wrap(put(gem(.0145, .0145, .009, DIAMOND, 6), { at: [0, 0, .004] }), R, m, .1185));
    if (!far) for (const s of [-1, 1]) for (const t of [-1, 1]) pearls.push(wrap(pearl(.0072, s * .0172, t * .0165, .002), R, m, .1185));
  }
  if (!far) for (let i = 0; i < 24; i++) pearls.push(wrap(pearl(.0076), R + .003, (i + .5) / 24 * 2 * PI, .1665));

  // ---------- crosses and fleurs-de-lis
  const cross = (L, e, n, cy) => { const o = []; for (let i = 0; i < 4; i++) { const a = i * PI / 2, c = Math.cos(a), s = Math.sin(a); for (const [x, y] of far ? [[n, -n], [L, -e], [L, e]] : [[n, -n], [L * .62, -e * .52], [L, -e], [L, e], [L * .62, e * .52]]) o.push([c * x - s * y, cy + s * x + c * y]); } return o; };
  const half = [[.017, -.004], [.009, .018], [.02, .02], [.02, .031], [.013, .034], [.024, .048], [.035, .046], [.038, .034], [.047, .044], [.045, .063], [.031, .071], [.018, .061], [.021, .078], [.014, .096]];
  const H = far ? [[.012, -.004], [.013, .034], [.046, .044], [.018, .061]] : half, fleur = [...H, [0, .114], ...H.slice().reverse().map(([x, y]) => [-x, y])];
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2, b = a + PI / 4, y = .168, z = .004, tip = .19; // the cross leans out so that all of it stands in front of the arch
    gold.push(wrap(front(stamp(cross(.05, .029, .0105, .049), .013, .003)), R + z, a, y, tip));
    gems.push(wrap(put(gem(.0135, .0135, .01, i % 2 ? SAPPHIRE : RUBY, far ? 6 : 8), { at: [0, .049, .0075] }), R + z, a, y, tip));
    if (!far) { gold.push(wrap(put(collet(.0135, .0135, .0035, .005), { at: [0, .049, .005] }), R + z, a, y, tip)); for (const [x, h] of [[.034, .049], [-.034, .049], [0, .083]]) gems.push(wrap(put(gem(.0085, .0085, .006, DIAMOND, 6), { at: [x, h, .006] }), R + z, a, y, tip)); }
    gold.push(wrap(front(stamp(fleur, .012, .003)), R + z, b, y, .1));
    gems.push(wrap(put(gem(.0085, .017, .008, i % 2 ? RUBY : EMERALD, far ? 6 : 8), { at: [0, .078, .0055] }), R + z, b, y, .1));
    if (!far) { pearls.push(wrap(pearl(.008, 0, .0255, .008), R + z, b, y, .1), wrap(pearl(.0075, .0365, .058, .006), R + z, b, y, .1), wrap(pearl(.0075, -.0365, .058, .006), R + z, b, y, .1)); }
  }

  // ---------- four half arches, dipping in the middle
  const path = new THREE.CatmullRomCurve3([[.198, .17], [.214, .24], [.226, .31], [.212, .376], [.168, .424], [.11, .438], [.052, .424], [.0, .408]].map(([r, y]) => new THREE.Vector3(0, y, r)));
  const at = u => { const P = path.getPointAt(u), T = path.getTangentAt(u); return { y: P.y, z: P.z, ny: -T.z, nz: T.y, w: .021 - u * .007 }; };
  const steps = far ? 5 : 10, strip = (f, hex) => skin(Array.from({ length: steps + 1 }, (_, i) => f(at(i / steps))), hex), pt = (q, s, o) => [s * q.w, q.y + q.ny * o, q.z + q.nz * o], arch = [], archP = [], archG = [];
  arch.push(strip(q => [pt(q, -.72, .0035), pt(q, .72, .0035)], GOLD_LO), strip(q => [pt(q, -1, .007), pt(q, -.72, .0035)], GOLD_HI), strip(q => [pt(q, .72, .0035), pt(q, 1, .007)], GOLD_HI), strip(q => [pt(q, -1, -.005), pt(q, -1, .007)], GOLD), strip(q => [pt(q, 1, .007), pt(q, 1, -.005)], GOLD));
  if (!far) arch.push(strip(q => [pt(q, 1, -.005), pt(q, -1, -.005)], GOLD_LO));
  const on = (g, u, x, o) => { const q = at(u); return put(g, { at: [x * q.w, q.y + q.ny * o, q.z + q.nz * o], rot: [Math.atan2(-q.ny, q.nz), 0, 0] }); };
  for (let i = 0; i < 6; i++) { const u = .33 + i * .104, e = i % 2; if (far && e) continue; archG.push(on(gem(e ? .0085 : .0095, e ? .0085 : .0135, .008, e ? DIAMOND : i % 4 ? RUBY : SAPPHIRE, far ? 5 : e ? 6 : 8), u, 0, .005)); }
  if (!far) for (let i = 0; i < 6; i++) for (const s of [-1, 1]) archP.push(on(pearl(.0068), .33 + i * .104, s * .9, .005));
  for (let i = 0; i < 4; i++) for (const [from, to] of [[arch, gold], [archP, pearls], [archG, gems]]) to.push(...put(copy(from), { rot: [0, i * PI / 2, 0] }));

  // ---------- orb and cross
  const oy = .456, or = .038; gold.push(paint(new THREE.SphereGeometry(or, far ? 8 : 16, far ? 4 : 7), GOLD_HI, 0, oy), lathe([[.034, .402], [.036, .411], [.022, .42]], GOLD, far ? 6 : 10));
  if (!far) { gold.push(lathe([[or - .001, -.006], [or + .004, -.004], [or + .004, .004], [or - .001, .006]], GOLD_LO, 14, 0, oy)); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; gems.push(wrap(gem(.0062, .0062, .005, i % 2 ? RUBY : DIAMOND, 6), or + .0035, a, oy)); } }
  gold.push(lathe([[.012, oy + or - .003], [.007, oy + or + .008]], GOLD, 8));
  const cy = oy + or + .044, top = stamp(cross(.038, .021, .0075, cy), .014, .003); gold.push(top);
  for (const s of [0, PI]) { gems.push(put(gem(.0115, .0115, .01, RUBY, far ? 5 : 8), { at: [0, cy, Math.cos(s) * .0065], rot: [0, s, 0] })); if (!far) for (const [x, y] of [[.026, 0], [-.026, 0], [0, .026]]) gems.push(put(gem(.0062, .0062, .005, DIAMOND, 6), { at: [x, cy + y, Math.cos(s) * .0065], rot: [0, s, 0] })); }
  if (!far) for (const [x, y] of [[.043, 0], [-.043, 0], [0, .043]]) pearls.push(...pearl(.0075, x, cy + y, 0, true));

  // ---------- velvet cap: puffs out between the arches, gathered at the circlet
  const prof = [[.19, .15], [.199, .2], [.212, .255], [.216, .3], [.21, .34], [.193, .374], [.165, .4], [.125, .417], [.07, .418], [.001, .4]], nv = far ? 12 : 32;
  const cap = skin(prof.map(([r, y], i) => Array.from({ length: nv }, (_, j) => { const a = j / nv * 2 * PI, puff = -Math.cos(a * 4), e = Math.sin(Math.min(1, i / 6) * PI), fold = far ? 0 : Math.cos(a * 16) * .004 * Math.max(0, 1 - i / 5); const q = r * (1 + puff * .035 * e) + fold; return [Math.sin(a) * q, y + puff * .012 * e * (i > 3 ? 1 : 0), Math.cos(a) * q]; })), 0x64169e, { closeU: true });
  velvet.push(shade(cap, (x, y, z, c) => { const a = Math.atan2(x, z), p = -Math.cos(a * 4); c.multiplyScalar(.72 + .34 * p * .5 + .3 * Math.min(1, Math.max(0, (y - .17) / .15))); }));
  velvet.push(paint(new THREE.CircleGeometry(.2, 20), 0x2c0a48, 0, .03, 0, PI / 2, 0, 0));

  // ---------- ermine: a fat soft roll, fur drawn hair by hair
  const nr = far ? 16 : 36, ring = [], uv = [], sec = far ? 4 : 6; const E = i => { const t = i / sec * 1.52 * PI - .62 * PI; return [.212 + Math.cos(t) * .036, .043 + Math.sin(t) * .043]; };
  for (let i = 0; i <= sec; i++) ring.push(Array.from({ length: nr + 1 }, (_, j) => { const jj = j % nr, a = j / nr * 2 * PI, [r, y] = E(i), f = 1 + (hash(jj, i) - .5) * .016; return [Math.sin(a) * r * f, Math.max(0, y + (hash(i, jj + 7) - .5) * .003), Math.cos(a) * r * f]; }));
  const fur = skin(ring, 0xffffff); { const id = []; for (let i = 0; i < sec; i++) for (let j = 0; j < nr; j++) for (const [p, q] of [[0, 0], [0, 1], [1, 0], [0, 1], [1, 1], [1, 0]]) id.push((j + q) / nr, (i + p) / sec); fur.setAttribute('uv', new THREE.Float32BufferAttribute(id, 2)); }
  const drawFur = (c, w, h) => {
    c.fillStyle = '#ece6da'; c.fillRect(0, 0, w, h); c.lineCap = 'round';
    for (let i = 0; i < 9000; i++) { const x = hash(i, 1) * w, y = hash(i, 2) * h, l = 10 + hash(i, 3) * 20, s = hash(i, 4), b = (hash(i, 5) - .5) * 12; c.strokeStyle = s < .3 ? 'rgba(168,156,140,.42)' : s < .55 ? 'rgba(208,199,186,.6)' : 'rgba(255,254,250,.75)'; c.lineWidth = 1 + hash(i, 6) * 1.4; for (const o of x < 30 ? [0, w] : x > w - 30 ? [0, -w] : [0]) { c.beginPath(); c.moveTo(x + o, y); c.quadraticCurveTo(x + o + b * .2, y + l * .5, x + o + b, y + l); c.stroke(); } }
    const n = 22; for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const x = (i + (r ? .5 : 0) + .25) / n * w, y = h * (r ? .17 : .43); for (let j = 0; j < 34; j++) { const u = hash(j, i + r * 40), v = hash(i + r * 40, j + 9), L = h * .17; c.strokeStyle = `rgba(${18 + v * 26 | 0},${14 + v * 20 | 0},${14 + v * 16 | 0},.92)`; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + (u - .5) * 7, y + v * 6); c.quadraticCurveTo(x + (u - .5) * 26, y + L * .55, x + (u - .5) * 13, y + L * (.8 + v * .35)); c.stroke(); } }
  };
  const ermine = decal(fur, 2048, 256, drawFur, { key: 'royal-crown-ermine', rough: 1 }); ermine.mat.userData.noShadow = false;
  ermine.mat.onBeforeCompile = s => { s.uniforms.uNight = U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .86, .68) * .14 * uNight;'); }; ermine.mat.customProgramCacheKey = () => 'crown-ermine';

  // ---------- finishes the shared slots do not have
  gemMat ??= Object.assign(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .06, metalness: .12, clearcoat: 1, clearcoatRoughness: .02, flatShading: true }), { name: 'crown-gem', customProgramCacheKey: () => 'crown-gem', onBeforeCompile: s => { s.uniforms.uNight = U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 v = normalize(vViewPosition); float f = max(dot(normal, v), 0.); float g = pow(max(sin(dot(normal, vec3(31., 47., 23.))), 0.), 14.); totalEmissiveRadiance += vColor.rgb * (.2 + .3 * f * f) + (vColor.rgb * 1.2 + .12) * g * .7; totalEmissiveRadiance *= 1. + uNight * 1.5; }'); } });
  velvetMat ??= Object.assign(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .85, sheen: 1, sheenRoughness: .38, sheenColor: new THREE.Color(0xd27cff) }), { name: 'crown-velvet', customProgramCacheKey: () => 'crown-velvet', onBeforeCompile: s => { s.uniforms.uNight = U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .2 * uNight;'); } });

  pearlMat ??= Object.assign(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .28, clearcoat: 1, clearcoatRoughness: .1, emissive: 0x4a4238 }), { name: 'crown-pearl' });
  if (!glintMat) { glintMat = new THREE.MeshBasicMaterial({ toneMapped: false }); glintMat.color.setRGB(4, 3.8, 3.4); glintMat.name = 'crown-glint'; glintMat.userData.noShadow = true; }

  // ---------- twinkles that hop from stone to stone
  const glint = s => { const L = [], C = [], w = s * .05, D = [[1, 0, 0, 1.0], [-1, 0, 0, 1.0], [0, 1, 0, 1.35], [0, -1, 0, 1.35], [0, 0, 1, 1.0], [0, 0, -1, 1.0]], core = [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]]; for (const [x, y, z, l] of D) { const d = new THREE.Vector3(x, y, z), c = core.map(q => new THREE.Vector3(...q)).filter(q => q.dot(d) > 0), e1 = Math.abs(y) ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), e2 = d.clone().cross(e1); c.sort((p, q) => Math.atan2(p.dot(e2), p.dot(e1)) - Math.atan2(q.dot(e2), q.dot(e1))); for (let i = 0; i < 4; i++) { L.push([c[i].clone().multiplyScalar(w).toArray(), c[(i + 1) % 4].clone().multiplyScalar(w).toArray(), d.clone().multiplyScalar(s * l).toArray()]); C.push([0xfff6dc, 1, 0]); } } return tris(L, C); };
  const spot = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r], SPOTS = [spot(0, .224, .125), spot(PI * .75, .224, .125), spot(PI * 1.5, .23, .222), spot(PI, .225, .222), spot(PI * .5, .236, .315), spot(PI * 1.25, .23, .25), spot(PI, .176, .43), spot(PI * .25, .222, .13), [.02, .53, 0], spot(0, .226, .225), spot(PI * 1.75, .23, .25), spot(PI * 1.5, .15, .443), spot(PI * 1.12, .22, .12), spot(PI * .5, .12, .448), [-.036, .455, -.02]];
  const joints = {}; for (let i = 0; i < 3; i++) joints['twinkle' + i] = { at: SPOTS[[3, 12, 14][i]], extra: [{ geo: glint([.075, .055, .045][i]), mat: glintMat }] };
  return {
    extra: [{ geo: k.merge(gold), mat: lit(k, 'gold', .17) }, pearls.length && { geo: k.merge(pearls), mat: pearlMat }, { geo: k.merge(gems), mat: gemMat }, { geo: k.merge(velvet), mat: velvetMat }, ermine], joints: far ? {} : joints,
    animate(J, t) { if (!J.twinkle0) return; for (let i = 0; i < 3; i++) { const u = t / (1.1 + i * .23) + i * .37 + .5, n = Math.floor(u), f = u - n, o = J['twinkle' + i]; o.position.set(...SPOTS[Math.floor(hash(n + 3, i + 1) * SPOTS.length) % SPOTS.length]); o.scale.setScalar(Math.max(.001, Math.sin(f * PI) ** 3)); o.rotation.set(0, f * 1.2, 0); } },
  };
}
