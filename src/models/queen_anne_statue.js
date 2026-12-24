// Queen Anne before the west front of St Paul's (1886, after Francis Bird's marble of 1712). The marble and the pedestal are a cleaned scan;
// the steps, kerb, cast-iron railings and all the gilding are modelled to measurements taken from the same scan.
// The Queen faces west down Ludgate Hill (about 5 degrees south of west), so -x is her front.
// Everything below is drawn at the size the scan was first packed (8.5 m tall) and brought down to the true size at the very end.
const SIZE = .762; // Art UK gives about 6.5 m high; the map outline is 7 m across
const TAU = Math.PI * 2, { sin, cos, hypot, max, min, exp } = Math;
export const meta = {
  id: 'queen_anne_statue', name: "Queen Anne at St Paul's",
  about: 'This Queen Anne is a Victorian copy, unveiled in 1886. At her feet sit Britannia, France, Ireland and North America.',
  kind: 'landmark',
  at: [51.51368, -0.099936],
  replaces: [],
  solid: [Array.from({ length: 16 }, (_, i) => [+(sin(i / 16 * TAU) * 4.95 * SIZE).toFixed(2), +(cos(i / 16 * TAU) * 4.95 * SIZE).toFixed(2)])],
};

const mats = new Map();
/** The scan's photographs, lifted out of the shade and soot, and floodlit after dark. */
function finish(k, m) {
  const key = m.uuid; if (mats.has(key)) return mats.get(key); const q = m.clone(); mats.set(key, q); q.roughness = .74; q.metalness = 0;
  q.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN0;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvP = position / ${SIZE}; vN0 = normal;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN0; uniform float uNight;')
      .replace('#include <map_fragment>', `#include <map_fragment>
{ vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.3, .59, .11)), t = pow(max(l, .0005), .74) * .98, gilt = step(6.8, vP.y) * step(vP.y, 7.2) * smoothstep(.45, .62, 1. - c.b / max(c.r, .001));
c *= t / max(l, .0005); c = mix(vec3(t) * vec3(1.015, 1., .965), c, .6); diffuseColor.rgb = mix(c, vec3(.9, .6, .16) * (.45 + t), gilt); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float up = clamp(.66 - .45 * vN0.y, .1, 1.); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .84, .62) * uNight * up * (.24 + .3 * smoothstep(4.6, 6., vP.y)); }`);
  };
  q.customProgramCacheKey = () => 'queen-anne'; return q;
}

/** A kit material with the same floodlight added, for the steps and the gilding. */
function lit(k, slot, gain) {
  if (mats.has(slot)) return mats.get(slot); const b = k.materials()[slot], q = b.clone(); mats.set(slot, q); q.name = 'queen-anne-' + slot;
  q.onBeforeCompile = s => { b.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .84, .62) * uNight * ${gain.toFixed(2)} * clamp(.7 - .4 * kN.y, .2, 1.);`); };
  q.customProgramCacheKey = () => 'queen-anne-' + slot; return q;
}

const segDist = (p, a, b) => { const d = b.map((v, i) => v - a[i]), t = max(0, min(1, d.reduce((s, v, i) => s + v * (p[i] - a[i]), 0) / d.reduce((s, v) => s + v * v, 0))); return hypot(...p.map((v, i) => v - a[i] - d[i] * t)); };
const TRI = [[-.99, 4, -1.806], [-1.4, 1.78, -1.577]], SCEPTRE = [[-.51, 6.96, -.545], [-.905, 6.13, -.76]], CROWN = [-.085, 8.165, .035];
const BOW = [[1.15, 3.42, -1.862], [1.14, 3.3, -1.838], [1.128, 3.2, -1.822], [1.144, 3.06, -1.855], [1.156, 2.94, -1.888], [1.14, 2.82, -1.866], [1.105, 2.72, -1.81], [1.115, 2.62, -1.866], [1.125, 2.5, -1.888], [1.115, 2.38, -1.855], [1.1, 2.24, -1.822], [1.11, 2.14, -1.838], [1.12, 2.03, -1.862]];
/** Which scan points go: the old step surface, stubs of the thin gilded things, the melted crown. */
const gone = (x, y, z) => y < 1.575 || (y > 3.6 && y < 4.5 && segDist([x, y, z], TRI[0], TRI[1]) < .3 && z < -1.6 && x > -1.2) || (y < 6.62 && y > 5.9 && segDist([x, y, z], ...SCEPTRE) < .09) || (y > 2.8 && y < 3.6 && z < -1.78 && Math.abs(x - 1.14) < .07) || y > 8.21;
function clean(geo) {
  geo = geo.clone(); const p = geo.attributes.position = geo.attributes.position.clone(), ix = geo.index.array, o = [], P = i => [p.getX(i), p.getY(i), p.getZ(i)];
  for (let i = 0; i < p.count; i++) if (hypot(p.getX(i) - .54, p.getY(i) - 3.6, p.getZ(i) - .99) < .03) p.setXYZ(i, 1.89, 3.1, -1.22); // thinning pulled one fingertip into the pedestal
  for (let i = 0; i < ix.length; i += 3) {
    const a = P(ix[i]), b = P(ix[i + 1]), c = P(ix[i + 2]), l = [[a, b], [b, c], [c, a]].map(([u, v]) => hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2])).sort((u, v) => v - u);
    if (max(a[1], b[1], c[1]) < 1.6 || [a, b, c].some(q => gone(...q) && q[1] > 1.575)) continue;
    const s = (l[0] + l[1] + l[2]) / 2, area = Math.sqrt(max(0, s * (s - l[0]) * (s - l[1]) * (s - l[2]))); if (l[0] > .45 && area / (l[0] * l[0]) < .012) continue; // photo-scan cobwebs
    o.push(ix[i], ix[i + 1], ix[i + 2]);
  }
  geo.setIndex(o); return geo;
}

export async function build(k, detail) {
  const far = detail > 0, { THREE, hash, put, rod, ball, lathe, merge, shade } = k, plain = [], paint = [], gold = [];
  const names = far ? ['queen_anne_statue_far'] : ['queen_anne_statue', 'queen_anne_statue_queen'];
  const extra = (await Promise.all(names.map(n => k.scan(n)))).flat().map(p => ({ geo: clean(p.geo), mat: finish(k, p.mat), tag: p.tag }));

  // ---------- kerb and three round steps, laid as separate curved blocks with open joints
  const arc = (pts, a0, a1, seg, hex) => k.paint(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), seg, a0, a1 - a0).toNonIndexed(), hex);
  const crisp = (pts, ...r) => merge(pts.slice(1).map((q, i) => arc([pts[i], q], ...r)));            // sharp edges between mouldings
  const MOSS = new THREE.Color(0x5f6638), SOOT = new THREE.Color(0x4c4840), nz = (x, y, z) => .5 + .5 * sin(x * 2.3 + 1.7 * sin(z * 1.9) + y) * sin(z * 2.7 + 1.3 * sin(x * 2.1 + 4));
  const weather = (g, yTop, rIn, rOut) => shade(g, (x, y, z, c) => { const r = hypot(x, z), top = y > yTop - .02, m = nz(x, y, z), n2 = nz(x * 3 + 5, y, z * 3); const e = 1 - (r - rIn) / (rOut - rIn); let w = top ? .05 + .5 * m * n2 * (.4 + .6 * e) + .3 * max(0, e - .7) : .03 + .4 * m * n2 * n2; c.lerp(MOSS, max(0, min(.72, w))); const n3 = nz(x * 6 + 2, y * 4, z * 6 + 7); c.lerp(SOOT, top ? .06 + .3 * n3 * m + .22 * max(0, e - .6) : .14 + .4 * n2 * n3 + (y < yTop - .12 && y > yTop - .2 ? .16 : 0)); });
  const course = (prof, n, off, hex, yTop, rIn, rOut) => { const g = far ? 0 : .0028; for (let i = 0; i < n; i++) { const a0 = (i + off) / n * TAU, a1 = (i + 1 + off) / n * TAU, mid = prof[2][0], c = new THREE.Color(hex).multiplyScalar(.93 + hash(i, n) * .14).getHex(); plain.push(weather(crisp(prof, a0 + g / mid, a1 - g / mid, far ? 4 : max(5, Math.round(100 / n)), c), yTop, rIn, rOut)); } if (!far) plain.push(crisp(prof.map(([r, y]) => [r - .03, y - .004]), 0, TAU, 72, 0x3c3a34)); };
  const S = 0xb6b2a8;
  course([[4.93, -.05], [4.93, .09], [4.89, .11], [4.89, .235], [4.87, .275], [4.8, .33], [4.72, .35], [4.3, .37]], 18, .3, 0xaba79d, .37, 4.3, 5.2);
  const step = (y0, y1, r, rIn, n, off) => course([[r - .07, y0 - .03], [r - .07, y1 - .15], [r - .05, y1 - .125], [r - .012, y1 - .1], [r, y1 - .06], [r - .006, y1 - .02], [r - .03, y1], ...(far ? [] : [[r - .22, y1 + .002], [(r + rIn) / 2 - .06, y1 + .004]]), [rIn, y1 + .006]], n, off, S, y1, rIn, r);
  step(.36, .885, 4.47, 3.68, 16, 0); step(.885, 1.205, 3.79, 3.12, 14, .4); step(1.205, 1.52, 3.23, 2.78, 12, .15);
  course([[2.8, 1.5], [2.8, 1.572], [2.79, 1.582], [.4, 1.584]], 12, .5, S, 1.58, .4, 3.4);                                        // the paving the pedestal stands on

  // ---------- cast-iron railings: 8 gate posts, turned bars between them, small spikes at foot and head
  const D = Math.PI / 180, R = 4.69, IRON = 0x17191a, y0 = .36, posts = [-140.4, -129.9, -39.2, -28.8, 40, 50.4, 140.5, 151.2].map(a => a * D), on = (a, g, dy = 0) => put(g, { at: [sin(a) * R, dy, cos(a) * R], rot: [0, a, 0] });
  const T = (pts, seg) => lathe(pts, IRON, seg).toNonIndexed?.() ?? lathe(pts, IRON, seg);
  const bar = far ? T([[.03, .4], [.024, 2.05], [.035, 2.12], [0, 2.44]], 3) : T([[.052, .4], [.052, .47], [.036, .5], [.05, .57], [.03, .68], [.034, .86], [.046, .9], [.03, .94], [.024, 1.42], [.038, 1.46], [.024, 1.5], [.021, 1.8], [.042, 1.87], [.024, 1.92]], 6);
  const tip = T([[.026, 2.01], [.042, 2.05], [.022, 2.09], [.04, 2.16], [.03, 2.24], [.011, 2.36], [0, 2.44]], 5), small = T([[.018, 2.01], [.026, 2.07], [.01, 2.18], [0, 2.24]], 4), dog = T([[.018, .44], [.03, .55], [.017, .66], [.028, .74], [.01, .85], [0, .9]], 4);
  const post = far ? T([[.075, .36], [.05, 2], [.07, 2.1], [0, 2.74]], 5) : T([[.1, .36], [.1, .5], [.075, .54], [.092, .62], [.092, .72], [.055, .77], [.06, .98], [.08, 1.03], [.055, 1.08], [.045, 1.5], [.068, 1.55], [.045, 1.6], [.042, 1.8], [.08, 1.9], [.08, 2.06], [.05, 2.1], [.07, 2.17], [.078, 2.24], [.05, 2.32], [.03, 2.36], [.056, 2.43], [.045, 2.5], [.014, 2.68], [0, 2.76]], 9);
  const gate = []; for (let i = 0; i < 8; i++) { const a = posts[i], b = i < 7 ? posts[i + 1] : posts[0] + TAU, n = Math.round((b - a) / (3.34 * D)), isGate = b - a < .3; paint.push(on(a, post.clone()));
    for (let j = 0; j < n; j++) { const q = a + (b - a) * j / n, h = a + (b - a) * (j + .5) / n; if (j) { if (far && j % 2) continue; paint.push(on(q, bar.clone())); if (!far) paint.push(on(q, tip.clone())); } if (!far) paint.push(on(h, dog.clone()), on(h, small.clone())); }
    if (isGate) gate.push((a + b) / 2, a); }
  const hoop = (r0, r1, a, b, seg) => crisp([[r0, a], [r1, a], [r1, b], [r0, b], [r0, a]], 0, TAU, seg, IRON), ns = far ? 32 : 108;
  paint.push(hoop(R - .03, R + .03, 1.93, 1.975, ns), hoop(R - .045, R + .045, 1.965, 2.015, ns), hoop(R - .04, R + .04, .4, .445, ns)); if (!far) paint.push(on(gate[2] - .03, k.rbox(.2, .19, .1, .012, 0x1d1f20, 0, 1.5, 0)), on(gate[2] - .03, k.cyl(.022, .022, .012, 0x4a4438, 10, 0, 1.52, .054, Math.PI / 2)));
  // iron is dull and a little dusty low down
  const iron = shade(merge(paint.map(g => g.index ? g.toNonIndexed() : g)), (x, y, z, c) => { c.lerp(SOOT, .3 * exp(-(y - .36) * 3.2)); });

  // ---------- the gilding: crown, orb cross, sceptre, Britannia's trident, America's bow
  const G = 0xf0cb62, G2 = 0xd9ae4c, V = p => new THREE.Vector3(...p), at = ([a, b], t) => a.map((v, i) => v + (b[i] - v) * t), seg = far ? 4 : 7;
  gold.push(rod(...[at(TRI, -.02), TRI[1]], .017, G)); for (const [t, r] of [[.02, .034], [.09, .028]]) gold.push(ball(r, G, ...at(TRI, t)));
  { const u = [-.41, 0, .912], ax = at(TRI, 0).map((v, i) => v - TRI[1][i]), L = hypot(...ax), w = ax.map(v => v / L), q = (s, h) => TRI[0].map((v, i) => v + u[i] * s + w[i] * (h - .12)), pr = (a, b, r = .013) => gold.push(rod(a, b, r, G));
    const U = [[-.135, .17], [-.142, .1], [-.115, .045], [-.06, .012], [0, 0], [.06, .012], [.115, .045], [.142, .1], [.135, .17]]; for (let i = 0; i < U.length - 1; i++) pr(q(...U[i]), q(...U[i + 1]), .014); pr(q(0, 0), q(0, .25)); 
    for (const s of [-1, 0, 1]) { const b = q(s * .135, s ? .16 : .24), t = q(s * .135, s ? .29 : .37), c = V(b).lerp(V(t), .5), g = new THREE.ConeGeometry(.034, .13, 4).toNonIndexed(); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V([0, 1, 0]), V(w))); g.computeVertexNormals(); gold.push(k.paint(g, G, c.x, c.y, c.z)); } }
  { gold.push(rod(...SCEPTRE, .017, G)); for (const [t, r] of [[1, .045], [.93, .026], [.55, .025], [1.05, .026], [.3, .024]]) gold.push(ball(r, G, ...at(SCEPTRE, t))); }
  if (!far) gold.push(k.paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(BOW.map(V)), 30, .013, 5), G2)); else gold.push(rod(BOW[0], BOW[6], .012, G2));
  { const [cx, cy, cz] = CROWN, c = []; c.push(lathe([[.158, -.03], [.19, -.03], [.196, -.005], [.186, .01], [.19, .05], [.202, .062], [.196, .08], [.165, .08]], G, far ? 10 : 24));
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = sin(a), z = cos(a); if (i % 2) c.push(ball(.026, G, x * .198, .115, z * .198)); else { c.push(put([k.box(.03, .1, .018, G, 0, .12, 0), k.box(.085, .032, .018, G, 0, .125, 0)], { at: [x * .198, 0, z * .198], rot: [0, a, 0] })); if (!far) { const q = [[.19, .09], [.205, .17], [.175, .235], [.1, .262], [0, .245]]; for (let j = 0; j < 4; j++) c.push(rod([x * q[j][0], q[j][1], z * q[j][0]], [x * q[j + 1][0], q[j + 1][1], z * q[j + 1][0]], .015, G)); } } }
    c.push(ball(.036, G, 0, .285, 0), k.box(.02, .1, .02, G, 0, .36, 0), k.box(.02, .022, .075, G, 0, .365, 0)); gold.push(...put(c.flat().map(g => g.index ? g.toNonIndexed() : g), { at: [cx, cy, cz], rot: [0, -Math.PI / 2, 0], scale: .88 }));
    plain.push(lathe([[.16, .02], [.15, .12], [.1, .19], [0, .22]], 0x8d8a80, far ? 8 : 16, cx, cy, cz)); }
  const one = l => merge(l.flat(3).map(g => g.index ? g.toNonIndexed() : g));
  const fit = g => g.scale(SIZE, SIZE, SIZE);
  return { parts: { paint: fit(iron) }, extra: [...extra.map(p => ({ ...p, geo: fit(p.geo) })), { geo: fit(one(plain)), mat: lit(k, 'plain', .3) }, { geo: fit(one(gold)), mat: lit(k, 'gold', .5) }] };
}
