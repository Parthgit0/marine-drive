// The three-armed lamp standards of Trafalgar Square: sea creatures at the foot, children round the column, and a little figure holding up each lantern.
// The column up to the capital is a cleaned-up scan. Everything above it (scrolls, arms, bearers, lanterns) is modelled on the measurements of the same scan.
export const meta = {
  id: 'trafalgar_lamp', name: 'Trafalgar Square lamp',
  about: 'Look closely: on each arm of this lamp a small figure holds a lantern above its head.',
  kind: 'street',
};
const BLACK = 0x201f1f, WORN = 0x2b2926, EDGE = 0x35322d, CREAM = 0xffd89a, HOT = 0xffc878;
const DY = -.05, ARM = .925, LOBE = [.25, .483, -.043]; // lobe distance, lobe radius, offset of the foot in z
const lobes = [0, 1, 2].map(i => [Math.sin(i * Math.PI * 2 / 3) * LOBE[0], Math.cos(i * Math.PI * 2 / 3) * LOBE[0] + LOBE[2]]);

const mats = new Map();
/** The photo finish calmed into black gloss paint: sky reflections toned down, relief kept, worn edges a little warmer. */
function finish(m, U) { // both sides drawn, always lit by the photographed relief, so thinned-out folds never show as holes
  if (mats.has(m)) return mats.get(m); const q = m.clone(); mats.set(m, q); q.roughness = .54; q.metalness = .15; q.side = 2;
  q.onBeforeCompile = s => {
    s.uniforms.uNight = U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uNight;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ vec3 wn = normalize(vec3(dot(normal, viewMatrix[0].xyz), dot(normal, viewMatrix[1].xyz), dot(normal, viewMatrix[2].xyz))); totalEmissiveRadiance += uNight * vec3(1., .76, .5) * diffuseColor.rgb * (.2 + .8 * smoothstep(.2, 3.8, vP.y)) * (.5 + .6 * wn.y); }`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n#if defined(DOUBLE_SIDED) && defined(USE_NORMALMAP_OBJECTSPACE)\nnormal *= faceDirection;\n#endif').replace('#include <map_fragment>', `#include <map_fragment>
{ float l = dot(diffuseColor.rgb, vec3(.3, .59, .11)); float t = .0065 + .055 * (1. - exp(-l * 20.)); diffuseColor.rgb = t * mix(vec3(1.02, 1., .99), vec3(1.16, 1., .8), smoothstep(.02, .05, t)); }`); };
  q.customProgramCacheKey = () => 'trafalgar-lamp'; return q;
}
/** Drops the scraps of paving and the stray flap that came along with the scan. */
function clean(geo) {
  const p = geo.attributes.position, ix = geo.index.array, o = [], ok = i => { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); return y < 4.5 && Math.min(...lobes.map(([a, b]) => Math.hypot(x - a, z - b))) < LOBE[1] + (y < .14 ? .012 : .05); };
  for (let i = 0; i < ix.length; i += 3) if (ok(ix[i]) && ok(ix[i + 1]) && ok(ix[i + 2])) o.push(ix[i], ix[i + 1], ix[i + 2]);
  const g = geo.clone(); g.setIndex(o); return g;
}

/** Leaves out the triangles that have no area (poles of turned shapes, closed ends of swept bars). */
function trim(k, g) {
  if (g.index) g = g.toNonIndexed(); const P = g.attributes.position, A = new k.THREE.Vector3(), B = A.clone(), C = A.clone(), keep = [];
  for (let i = 0; i < P.count; i += 3) { A.fromBufferAttribute(P, i); B.fromBufferAttribute(P, i + 1).sub(A); C.fromBufferAttribute(P, i + 2).sub(A); if (B.cross(C).length() > 4e-6) keep.push(i, i + 1, i + 2); }
  const o = new k.THREE.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) { const s = a.itemSize, d = new Float32Array(keep.length * s); keep.forEach((v, j) => { for (let c = 0; c < s; c++) d[j * s + c] = a.array[v * s + c]; }); o.setAttribute(n, new k.THREE.BufferAttribute(d, s)); }
  return o;
}

export async function build(k, detail) {
  const far = detail > 0, S = (a, b) => far ? b : a, { put, copy, body, skin, cyl, prism, plate, THREE } = k, PI = Math.PI, T = PI * 2;
  const extra = (await k.scan(far ? 'trafalgar_lamp_far' : 'trafalgar_lamp')).map(p => ({ geo: clean(p.geo), mat: finish(p.mat, k.U) }));
  const paint = [], glow = [], clear = [];
  const lathe = (pts, hex, seg, ...p) => k.lathe(far && pts.length > 4 ? pts.filter((_, i) => i % 2 === 0 || i === pts.length - 1) : pts, hex, seg, ...p); // the far version skips every other ring
  const gem = (r, hex, x = 0, y = 0, z = 0, sy = 1) => put(k.paint(new THREE.OctahedronGeometry(r, 0), hex), { at: [x, y, z], scale: [1, sy, 1] }); // eight-faced bead
  const stick = (a, b, r, hex, n = 3) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); A.addScaledVector(d, .5); return k.paint(g, hex, A.x, A.y, A.z); }; // open-ended rod
  const orb = (r, hex, x, y, z, sy = 1, n = 8) => put(lathe(Array.from({ length: S(n > 5 ? 6 : 4, 4) }, (_, i, m = S(n > 5 ? 5 : 3, 3)) => [Math.sin(i / m * PI) * r + 1e-4, -Math.cos(i / m * PI) * r * sy]), hex, S(n, 5)), { at: [x, y, z] });

  // ---- foot: a clean trefoil plinth course hiding the cut edge of the scan
  { const n = S(8, 5);
    const ring3 = (R, y) => { const q = [], open = PI / 6 + Math.acos(LOBE[0] * Math.sqrt(3) / 2 / R); for (let i = 0; i < 3; i++) for (let j = 0; j <= n; j++) { const a = i * T / 3 - open + j / n * open * 2; q.push([lobes[i][0] + Math.sin(a) * R, y, lobes[i][1] + Math.cos(a) * R]); } return q; };
    paint.push(skin([ring3(LOBE[1] + .014, -.06), ring3(LOBE[1] + .014, .075), ring3(LOBE[1] + .002, .094), ring3(LOBE[1] - .02, .098), ring3(LOBE[1], 0).map(() => [0, .1, LOBE[2]])], 0x121111, { closeU: true })); }

  if (!far) paint.push(skin([[.274, .605], [.277, .65], [.285, .705]].map(([r, y]) => Array.from({ length: 7 }, (_, j) => { const a = -1.75 + j * .16; return [lobes[2][0] + Math.sin(a) * r, y, lobes[2][1] + Math.cos(a) * r]; })), 0x2a2724)); // mends the tear where a stray flap was cut off

  // ---- capital, hub and the urn on top (heights as measured on the scan, shifted by DY at the end)
  const line = (pts, n) => new THREE.CatmullRomCurve3(pts.map(([z, y]) => new THREE.Vector3(0, y, z))).getPoints(n);
  /** A flat-sided cast bar swept along a curve in the plane of the arm: w(t) across, h(t) deep, with a raised spine. */
  const bar = (pts, n, w, h, hex) => {
    const P = line(pts, n), rows = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], d = Math.hypot(b.z - a.z, b.y - a.y) || 1, nz = -(b.y - a.y) / d, ny = (b.z - a.z) / d, t = i / n, W = w(t) / 2, H = h(t) / 2;
      return (far ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : [[0, -1.05], [1, -.45], [.72, .8], [-.72, .8], [-1, -.45]]).map(([u, v]) => [u * W, p.y + ny * v * H, p.z + nz * v * H]); });
    const e = q => { const c = [0, 1, 2].map(j => q.reduce((s, r) => s + r[j], 0) / q.length); return q.map(() => c); };
    return skin([e(rows[0]), ...rows, e(rows[n])], hex, { closeU: true });
  };
  const top = [];
  top.push(lathe([[.088, 4.46], [.118, 4.5], [.118, 4.525], [.1, 4.54], [.112, 4.58], [.17, 4.635], [.165, 4.665], [.1, 4.7], [.105, 5.02], [.145, 5.07], [.085, 5.15], [.06, 5.19], [.087, 5.235], [.053, 5.27], [.05, 5.35], [.11, 5.41]], BLACK, S(8, 5)));
  top.push(lathe([[.11, 5.41], [.19, 5.455], [.225, 5.5], [.23, 5.53], [.21, 5.56], [.09, 5.622], [.05, 5.68], [.085, 5.715], [.05, 5.735]], WORN, S(8, 5)));
  if (!far) {
    top.push(...k.around(9, .1, () => put(gem(.036, WORN, 0, 0, 0, 1.9), { at: [0, 4.6, .03], rot: [-.55, 0, 0] })));            // leaves of the capital
    top.push(...k.around(3, 0, () => bar([[.13, 4.64], [.165, 4.74], [.165, 4.88], [.15, 5.0], [.19, 5.1], [.235, 5.115]], 4, t => .05 + .13 * Math.sin(PI * (.15 + t * .8)), t => .05 - t * .02, WORN), PI / 3)); // tall leaves between the arms
    top.push(...k.around(3, 0, () => orb(.032, EDGE, 0, 4.9, .185, 1.5, 6), PI / 3));
    top.push(...k.around(8, .165, () => gem(.03, WORN, 0, 5.462, .012, 1.5)));                                       // gadroons under the urn
    top.push(...k.around(3, .2, () => [k.box(.035, .13, .03, WORN, 0, 5.565, .03), put(cyl(.022, .022, .045, EDGE, 6), { at: [0, 5.635, .035], rot: [0, 0, PI / 2] })], PI / 3));
  }
  top.push(lathe([[.03, 5.72], [.075, 5.765], [.082, 5.81], [.055, 5.875], [.018, 5.925], [1e-4, 5.945]], EDGE, S(8, 5)));       // the bud
  if (!far) for (let j = 0; j < 2; j++) top.push(...k.around(5, .066 - j * .014, () => put(gem(.03, EDGE, 0, 0, 0, 1.4), { at: [0, 5.79 + j * .055, .008], rot: [-.25, 0, 0] }), j * PI / 6));

  // ---- one arm, built towards +z in the plane x = 0, then turned three ways
  const arm = [];
  const spiral = (cz, cy, r0, r1, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = a0 + (a1 - a0) * t, r = r0 + (r1 - r0) * t; return [cz + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  // great volute against the hub, running over the top and out along the arm
  arm.push(bar([...(far ? [[.12, 4.97], [.25, 5.045]] : spiral(.27, 4.895, .05, .145, PI * 3, PI * .55, 13)), [.375, 5.005], [.45, 4.87], [.52, 4.7], [.6, 4.615], [.69, 4.592], [.79, 4.615], [.875, 4.69], [ARM - .005, 4.79]], S(15, 8), t => .1 - t * .035, t => .045 + .04 * Math.sin(Math.min(1, t * 1.15) * PI), BLACK));
  arm.push(put(cyl(S(.05, .15), S(.05, .15), S(.115, .07), EDGE, S(6, 7)), { at: [0, 4.895, .27], rot: [0, 0, PI / 2] }));
  if (!far) {
    arm.push(bar([[.84, 4.66], [.79, 4.7], [.74, 4.765], [.685, 4.775], [.655, 4.735], [.675, 4.695], [.71, 4.7], [.712, 4.725]], 11, t => .055 - t * .01, t => .04 - t * .012, BLACK));                  // small curl inside the crook
    arm.push(put(orb(.024, EDGE, 0, 0, 0), { at: [0, 4.727, .7] }));
    arm.push(bar([[.12, 4.6], [.2, 4.63], [.29, 4.71], [.38, 4.755], [.475, 4.745]], 6, t => .06, t => .055 - t * .02, BLACK));                                                                        // strut under the volute
    arm.push(plate([[-.37, 4.8], [-.09, 4.68], [-.09, 5.03], [-.25, 5.03], [-.37, 4.97]], .035, 0x171616).rotateY(PI / 2));                                                                                       // web behind the scroll
  }
  if (!far) { // acanthus leaves lying along the arm, curling up at the tip
    arm.push(bar([[.27, 5.055], [.37, 5.035], [.44, 4.95], [.5, 4.83], [.565, 4.79]], 6, t => .13 * Math.sin(PI * (.2 + t * .78)) + .01, t => .03 - t * .012, WORN));
    arm.push(bar([[.55, 4.68], [.64, 4.636], [.73, 4.634], [.8, 4.675], [.83, 4.735]], 6, t => .09 * Math.sin(PI * (.2 + t * .78)) + .008, t => .026 - t * .01, WORN));
  }
  // cup, and the figure standing in it
  arm.push(lathe([[1e-4, 4.74], [.04, 4.755], [.045, 4.785], [.062, 4.81], [.1, 4.86], [.122, 4.88], [.122, 4.9], [.095, 4.912], [.08, 4.935], [.05, 4.945]], BLACK, S(8, 5), 0, 0, ARM));
  if (!far) arm.push(...k.around(9, .117, () => gem(.017, EDGE, 0, 4.89, -.003, .8)).map(g => put(g, { at: [0, 0, ARM] })));
  const Y = 4.94;
  if (far) arm.push(gem(.06, WORN, 0, Y + .09, ARM, 1.7)); else arm.push(body([{ at: [0, Y - .01, ARM], r: [.062, .055] }, { at: [0, Y + .03, ARM], r: [.056, .05] }, { at: [0, Y + .075, ARM + .004], r: [.043, .036] }, { at: [0, Y + .125, ARM + .008], r: [.058, .042] }, { at: [0, Y + .16, ARM + .002], r: [.062, .036] }, { at: [0, Y + .185, ARM], r: [.026, .024] }, { at: [0, Y + .2, ARM], r: [.02, .02] }].map(q => ({ ...q, r: [q.r[0], q.r[1]] })), WORN, S(8, 5)));
  if (!far) arm.push(orb(.036, WORN, 0, Y + .232, ARM + .006, 1.18, 8));
  if (!far) { arm.push(orb(.039, BLACK, 0, Y + .243, ARM - .006, 1.02, 7), gem(.009, WORN, 0, Y + .228, ARM + .042)); arm.push(...k.around(6, .05, () => put(gem(.022, BLACK, 0, 0, 0, 2.1), { at: [0, Y + .015, .006], rot: [.2, 0, 0] })).map(g => put(g, { at: [0, 0, ARM] }))); }
  for (const s of [-1, 1]) {
    if (far) { arm.push(stick([s * .03, Y + .14, ARM], [s * .213, Y + .2, ARM], .022, WORN), stick([s * .213, Y + .19, ARM], [s * .213, 5.6, ARM], .013, BLACK)); continue; }
    arm.push(body([{ at: [s * .045, Y + .15, ARM], r: .025 }, { at: [s * .1, Y + .135, ARM + .008], r: .023 }, { at: [s * .165, Y + .13, ARM + .01], r: .021 }, { at: [s * .195, Y + .175, ARM + .006], r: .021 }, { at: [s * .21, Y + .235, ARM], r: .015 }, { at: [s * .213, Y + .265, ARM], r: .021 }, { at: [s * .213, Y + .285, ARM], r: .012 }], WORN, 5));
    arm.push(lathe([[.011, 5.17], [.011, 5.26], [.021, 5.28], [.01, 5.305], [.01, 5.6]], BLACK, S(5, 4), s * .213, 0, ARM));
  }

  // ---- lantern: eight-sided shade, waisted chimney, opal panes underneath, glass bowl
  const lan = [], E = S(8, 8), oct = (pts, hex) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), E).toNonIndexed(); g.rotateY(PI / 8); g.computeVertexNormals(); return k.paint(g, hex); };
  lan.push(oct([[.44, 5.598], [.47, 5.608], [.47, 5.638], [.445, 5.648]], EDGE), oct([[.445, 5.648], [.36, 5.668], [.285, 5.702], [.225, 5.75]], BLACK));
  lan.push(lathe([[.232, 5.745], [.236, 5.76], [.195, 5.78], [.155, 5.83], [.124, 5.9], [.135, 5.94], [.186, 5.968], [.194, 5.992], [.15, 6.035], [.055, 6.09], [.028, 6.13], [.044, 6.175], [.014, 6.22], [1e-4, 6.29]], BLACK, S(10, 8)));
  if (!far) {
    for (let i = 0; i < 8; i++) { const a = (i + .5) * PI / 4; lan.push(...put([stick([0, 5.652, .455], [0, 5.674, .36], .009, EDGE), stick([0, 5.674, .36], [0, 5.755, .225], .009, EDGE), gem(.023, EDGE, 0, 5.658, .466, 1.5), stick([0, 5.603, .245], [0, 5.603, .452], .0095, BLACK)], { rot: [0, a, 0] })); }
  }
  lan.push(lathe([[.44, 5.6], [.405, 5.606]].reverse(), BLACK, 8).rotateY(PI / 8));
  lan.push(lathe([[.176, 5.535], [.2, 5.525], [.228, 5.54], [.224, 5.58], [.256, 5.628]], BLACK, S(8, 5)));
  const down = (r0, r1, y0, y1, hex, n) => { const g = new THREE.LatheGeometry([new THREE.Vector2(r0, y0), new THREE.Vector2(r1, y1)], n).toNonIndexed(); g.computeVertexNormals(); return k.paint(g, hex); };
  glow.push(down(.25, .43, 5.622, 5.609, 0xad8a5a, 8).rotateY(PI / 8));                                          // opal panes under the shade
  glow.push(lathe([[1e-4, 5.555], [.17, 5.555]], 0xc89a5c, S(8, 5)));                         // lit reflector
  if (far) glow.push(orb(.15, HOT, 0, 5.42, 0, 1.15)); else {
    lan.push(lathe([[.05, 5.555], [.05, 5.52], [.03, 5.505], [1e-4, 5.485]].reverse(), WORN, 8));
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, x = Math.sin(a) * .066, z = Math.cos(a) * .066; lan.push(stick([x, 5.51, z], [x, 5.555, z], .018, WORN, 5)); glow.push(orb(.03, CREAM, x, 5.455, z, 1.9, 5)); }
    clear.push(lathe([[1e-4, 5.245], [.05, 5.251], [.1, 5.275], [.145, 5.32], [.17, 5.385], [.176, 5.535]], 0xfff2d8, 12));
    lan.push(gem(.018, BLACK, 0, 5.24, 0), lathe([[.175, 5.425], [.183, 5.434], [.175, 5.443]], BLACK, 14));
  }

  const place = (g, at) => [0, 1, 2].flatMap(i => copy(g).map(q => put(put(q, { at }), { rot: [0, i * T / 3, 0] })));
  for (const l of [top, arm, lan, glow]) l.forEach((g, i) => { l[i] = trim(k, g); });
  paint.push(...put(top, { at: [0, DY, 0] }), ...place(arm, [0, DY, 0]), ...place(lan, [0, DY, ARM]));
  return { parts: { paint, glow: place(glow, [0, DY, ARM]), clear: place(clear, [0, DY, ARM]) }, extra };
}
