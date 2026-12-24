// A small British family saloon of the late 1960s: three boxes, four doors, an upright chrome grille and a driver in a flat cap.
// The shell comes from a scan of a two-box compact, lengthened, given a boot and turned to right-hand drive by work/british_saloon/make.mjs.
export const meta = {
  id: 'british_saloon', name: 'Sixties family saloon',
  about: "In the 1960s Britain's favourite family car was a small saloon sold under six different badges, from plain to posh.",
  kind: 'vehicle', demo: { roll: .3, brake: 0 },
};
const FRONT = -1.353, REAR = 1.008, R = .262, CHROME = 0xb9bec2, BLACK = 0x151618, WHITE = 0xf4f4f2;

const limb = (k, a, b, r, hex) => { const A = new k.THREE.Vector3(...a), d = new k.THREE.Vector3(...b).sub(A), g = new k.THREE.CapsuleGeometry(r, d.length(), 3, 8); g.applyQuaternion(new k.THREE.Quaternion().setFromUnitVectors(new k.THREE.Vector3(0, 1, 0), d.clone().normalize())); const c = A.addScaledVector(d, .5); return k.paint(g, hex, c.x, c.y, c.z); };

/** Upright grille outline: narrow foot, square shoulders, a shallow arch on top. s shrinks it, w and top reshape it. */
const shield = (w, y0, y1, n = 7) => { const p = [[-w * .8, y0], [w * .8, y0], [w * .97, y1 - .085]]; for (let i = 1; i < n; i++) { const a = i / n * Math.PI; p.push([Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .55 * w, y1 - .06 + Math.sin(a) ** .7 * .06]); } p.push([-w * .97, y1 - .085]); return p; };

function wheel(k, far) { // one road wheel lying along x, outer face towards +x
  const { lathe, put } = k, seg = far ? 10 : 28, lay = g => put(g, { rot: [0, 0, -Math.PI / 2] });
  const tyre = lay(lathe(far ? [[.15, -.07], [R, -.05], [R, .05], [.16, .07]] : [[.225, -.075], [.257, -.058], [R, -.02], [R, .035], [.254, .062], [.232, .076], [.168, .068]], 0x1b1b1c, seg));
  const rim = lay(lathe(far ? [[.168, .068], [.09, .05], [.07, .075], [.001, .085]] : [[.171, .066], [.17, .076], [.16, .072], [.148, .036], [.122, .034], [.088, .052]], 0xc9c8c0, seg));
  if (far) return { matte: [tyre], metal: [rim] };
  const cap = lay(lathe([[.09, .05], [.086, .066], [.058, .079], [.046, .078], [.034, .089], [.0005, .095]], CHROME, 20)), holes = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return put(k.paint(new k.THREE.CircleGeometry(.012, 7), 0x0c0c0d), { rot: [0, Math.PI / 2, 0], at: [.0385, Math.cos(a) * .119, Math.sin(a) * .119] }); });
  return { matte: [tyre, ...holes], metal: [rim, cap] };
}
function axle(k, far) { const out = {}; for (const [s, g] of Object.entries(wheel(k, far))) out[s] = k.mirror(g.map(q => k.put(q, { at: [.668, 0, 0] }))); return out; }

function grille(k, far) { // chrome shell, dark mouth, upright slats; behind it a cowl that fades into the bonnet
  const { plate, box, put, skin } = k, Z = -1.845, o = shield(.178, .385, .725), i = shield(.152, .41, .7), tint = [], metal = [], matte = [];
  const rows = [[Z + .02, .176, .722], [-1.77, .176, .772], [-1.68, .165, .803], [-1.55, .14, .815], [-1.4, .1, .826], [-1.22, .05, .836]].map(([z, w, top], j) => { const s = shield(w, .385 + j * .06, top), a = s.slice(2); return [[s[1][0], s[1][1]], ...a, [s[0][0], s[0][1]]].map(([x, y]) => [x, y, z]); });
  tint.push(skin(rows, WHITE));
  matte.push(put(plate(i, .02, 0x08090a), { at: [0, 0, Z + .035] }));
  metal.push(far ? put(plate(o, .03, CHROME, [i]), { at: [0, 0, Z] }) : put(plate(o, .045, CHROME, [i], .01), { at: [0, 0, Z] }));
  const n = far ? 0 : 6; for (let j = -n; j <= n; j++) { const x = j * .0225, top = .69 - Math.abs(j) ** 3 * .00012; metal.push(box(j ? .0065 : .02, top - .415, j ? .008 : .03, CHROME, x, (top + .415) / 2, Z + (j ? .004 : -.004))); }
  return { tint, metal, matte };
}

const driver = k => k.crew(k, { head: [.31, 1.035, -.13], low: .52, wheel: [.31, .75, -.535, .145], coat: 0x4b5140, skin: 0xc4957a, hair: 0x7d766a, hat: 'flat', hatHex: 0x6f6552, wide: .185 }); // sits on the right, both hands on the wheel, tweed cap

const PLATE = 'LDN 167F';
const plates = (k, back) => k.decal(k.merge([k.put(k.card(.5, .105), { rot: [0, Math.PI, 0], at: [0, .222, -1.8815] }), k.put(k.card(.5, .105), { rot: [-.06, 0, 0], at: [0, .53, 1.8795] })]), 512, 108, (c, w, h) => { c.fillStyle = '#0b0b0c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8d9092'; c.lineWidth = 5; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#e4e4df'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 84px ${k.FONT}`; c.fillText(PLATE, w / 2, h / 2 + 5, w - 50); }, { key: 'saloon-plate', rough: .4 });

/** Averages the normals of neighbouring faces behind the rear axle line, where the stretched scan is dented; true edges stay. */
function iron(g) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, at = new Map(), key = i => [0, 1, 2].map(c => Math.round(P[i * 3 + c] * 500)).join(), n = P.length / 3, O = N.slice();
  for (let i = 0; i < n; i++) { const q = key(i); (at.get(q) || at.set(q, []).get(q)).push(i); }
  for (let pass = 0; pass < 2; pass++) { const F = N.slice(); for (let i = 0; i < n; i += 3) { if (P[i * 3 + 2] < .95 || P[i * 3 + 1] > 1) continue; const m = [0, 1, 2].map(c => (F[i * 3 + c] + F[i * 3 + 3 + c] + F[i * 3 + 6 + c]) / 3); for (let j = i; j < i + 3; j++) for (const h of at.get(key(j))) { const d = m[0] * O[h * 3] + m[1] * O[h * 3 + 1] + m[2] * O[h * 3 + 2]; if (d > .72) for (let c = 0; c < 3; c++) N[h * 3 + c] += m[c]; } } for (let i = 0; i < n; i++) { const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; for (let c = 0; c < 3; c++) N[i * 3 + c] /= l; } }
}

export async function build(k, detail) {
  const { THREE, box, lathe, put, mirror, cyl } = k, far = !!detail, parts = {}, add = (s, ...g) => (parts[s] ??= []).push(...g);
  const SLOT = { door: 'tint', shell: 'tint', belt: 'metal', under: 'matte', cabin: 'matte', card: 'matte', wheelrim: 'matte', line: 'matte', jamb: 'tint', grille: 'metal', bar: 'metal', amber: 'matte', clear: far ? 'glass' : 'clear' };
  for (const p of await k.scan('british_saloon' + (far ? '_far' : ''))) {
    const g = p.geo.toNonIndexed(), n = g.attributes.position.count, o = new THREE.BufferGeometry();
    for (const a of ['position', 'normal', 'color']) { const A = g.attributes[a], F = new Float32Array(n * 3); for (let i = 0; i < n; i++) { F[i * 3] = A.getX(i); F[i * 3 + 1] = A.getY(i); F[i * 3 + 2] = A.getZ(i); } o.setAttribute(a, new THREE.BufferAttribute(F, 3)); }
    if (SLOT[p.tag] === 'tint' || p.tag === 'tint') k.shade(o, (x, y, z, c) => c.set(WHITE).multiplyScalar(1 - .3 * k.clamp((.42 - y) / .25, 0, 1))); // road dirt along the sills
    if (p.tag === 'clear') k.shade(o, (x, y, z, c) => c.set(far ? 0x1d2628 : 0x1a2b1a));
    if (!far && p.tag === 'tint') iron(o);
    add(SLOT[p.tag] || p.tag, o);
  }
  const g = grille(k, far); for (const s in g) add(s, ...g[s]);
  // headlamps: fluted lens in three rings behind the scan's chrome rims
  const lens = (a, b, y0, y1, hex) => lathe([[b, y0], [a, y1]], hex, far ? 10 : 18);
  add('glow', ...mirror([lens(.056, .083, 0, .014, 0xd9dcd6), lens(.03, .056, .014, .022, 0xcdd2ce), lens(.0005, .03, .022, .025, 0xe9e6d6)].map(q => put(q, { rot: [-Math.PI / 2 + .06, 0, 0], at: [.5345, .614, -1.785] }))));
  const joints = { front: { at: [0, R, FRONT], parts: axle(k, far) }, rear: { at: [0, R, REAR], parts: axle(k, far) } };
  if (far) return { parts, joints, animate };
  // chrome: overriders, rear door handles, boot handle, plate lamp, exhaust, wireless aerial
  add('metal', ...mirror([limb(k, [.33, .285, -1.875], [.33, .39, -1.868], .029, CHROME), limb(k, [.33, .3, 1.865], [.33, .395, 1.86], .028, CHROME), box(.014, .018, .12, CHROME, .727, .665, .6), cyl(.012, .012, .03, CHROME, 8, .717, .665, .55, 0, 0, Math.PI / 2)]));
  add('metal', box(.15, .02, .035, CHROME, 0, .648, 1.838), cyl(.018, .018, .22, 0x8d8f90, 10, -.36, .225, 1.76, Math.PI / 2), k.rod([-.52, .8, -1.05], [-.53, 1.5, -.86], .003, CHROME, .002, 5));
  add('matte', box(.52, .12, .012, BLACK, 0, .222, -1.874), put(box(.52, .12, .02, BLACK), { rot: [-.06, 0, 0], at: [0, .53, 1.868] }), box(.07, .06, .06, BLACK, 0, .25, -1.84), box(1.06, .16, .42, 0x5e2a24, 0, .58, .62), put(box(1.06, .34, .12, 0x672e27), { rot: [.2, 0, 0], at: [0, .74, .88] })); { const him = driver(k); for (const n in him) add(n, ...him[n]); } // rear bench
  joints.brake = { at: [0, .571, 1.832], parts: { signal: mirror([put(lathe([[.03, 0], [.024, .01], [.0005, .014]], 0xff1a10, 14), { rot: [Math.PI / 2, 0, 0], at: [.492, 0, 0] })]) } };
  return { parts, joints, extra: [plates(k)], animate };
}
function animate(J, t, s) { J.front.rotation.x = J.rear.rotation.x = -(s.roll || 0) * .32 / R; if (J.brake) J.brake.scale.setScalar(s.brake > .5 ? 1 : .001); }
