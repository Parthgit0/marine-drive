// Temple Bar Memorial, Fleet Street (Horace Jones, 1880; dragon by C. B. Birch). A cleaned-up scan on a modelled traffic island.
// Queen Victoria stands on the south face, the Prince of Wales on the north, and the dragon looks west down the Strand.
const TURN = 17 * Math.PI / 180, C = [.28, -.2]; // the street runs 17 degrees north of east here; C is the middle of the plinth on the map
const spin = ([u, v]) => [+(C[0] + u * Math.cos(TURN) + v * Math.sin(TURN)).toFixed(2), +(C[1] - u * Math.sin(TURN) + v * Math.cos(TURN)).toFixed(2)];
export const meta = {
  id: 'temple_bar_memorial', name: 'Temple Bar Memorial',
  about: 'Everyone calls it the Griffin, but it is a dragon: it marks the spot where Westminster ends and the City of London begins.',
  kind: 'landmark',
  at: [51.513693, -0.11192],
  replaces: [21802],
  solid: [[[-2.35, -.6], [-1.75, -1.15], [1.75, -1.15], [2.35, -.6], [2.35, .6], [1.75, 1.15], [-1.75, 1.15], [-2.35, .6]].map(spin)],
};

const mats = new Map(), WHERE = { stone: '0.', dragon: '1.', far: 'smoothstep(7., 7.05, vP.y)' }; // which part of each scan is bronze
/** The scan's photo finish, lifted out of the shade it was photographed in, with floodlights after dark. */
function finish(k, m, kind) {
  const dragon = kind === 'dragon';
  const key = m.uuid; if (mats.has(key)) return mats.get(key); const q = m.clone(); mats.set(key, q);
  q.roughness = dragon ? .42 : .82; q.metalness = dragon ? .5 : 0; if (dragon) q.side = k.THREE.DoubleSide; // the wings are thin sheets
  q.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vN0 = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN0; uniform float uNight;')
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 c = diffuseColor.rgb; float l = clamp(dot(c, vec3(.3, .59, .11)), .0005, 1.), bronze = ${WHERE[kind]};
float t = pow(l, .72) * mix(1.05, .84, smoothstep(5.6, 6.4, vP.y)); vec3 stone = mix(vec3(t), c * t / l, .86);
t = pow(l, .72) * .62 + .03; vec3 metal = mix(vec3(t) * vec3(1., .97, .9), c * (t / max(l, .02)), .25) * (1. - .6 * smoothstep(.5, .9, vN0.y) * (1. - smoothstep(7.3, 7.42, vP.y)));
diffuseColor.rgb = mix(stone, metal, bronze); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float up = clamp(.62 - .5 * vN0.y, 0., 1.), h = mix(.2 + .75 * exp(-vP.y * .28), .3, ${WHERE[kind]}); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .56) * uNight * h * up; }`);
    if (dragon) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .85, smoothstep(.5, .9, vN0.y) * (1. - smoothstep(7.3, 7.42, vP.y)));');
  };
  q.customProgramCacheKey = () => 'temple-bar-' + kind; return q;
}
/** Drops the scan's stray slivers: any triangle that touches a point ok() refuses. */
function clean(geo, ok) {
  const p = geo.attributes.position, ix = geo.index.array, o = []; for (let i = 0; i < ix.length; i += 3) if ([0, 1, 2].every(j => ok(p.getX(ix[i + j]), p.getY(ix[i + j]), p.getZ(ix[i + j])))) o.push(ix[i], ix[i + 1], ix[i + 2]);
  const g = geo.clone(); g.setIndex(o); return g;
}

/** The wings are so thin that front and back cut through each other once simplified: swell them by a centimetre. */
function swell(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = Math.abs(p.getZ(i)); if (y < 7.9 || z < .22) continue; const f = .013 * Math.min(1, (z - .22) / .1); p.setXYZ(i, p.getX(i) + n.getX(i) * f, y + n.getY(i) * f, p.getZ(i) + n.getZ(i) * f); } return geo;
}
/** One of the four corner spur stones came out broken in the scan: swap it for the mirror image of its neighbour across the street axis. */
function mendStone(k, geo) {
  const p = geo.attributes.position, ix = geo.index.array, keep = [], good = [], mid = (t, f) => (p[f](t[0]) + p[f](t[1]) + p[f](t[2])) / 3, zone = (t, s) => { const x = mid(t, 'getX'), y = mid(t, 'getY'), z = mid(t, 'getZ') * s; return y < 1.13 && x < -.8 && z > .45 && (x < -1.047 || z > .708); };
  for (let i = 0; i < ix.length; i += 3) { const t = [ix[i], ix[i + 1], ix[i + 2]]; if (zone(t, -1)) continue; keep.push(...t); if (zone(t, 1)) good.push(t[0], t[2], t[1]); }
  const rest = geo.clone(), twin = geo.clone(); rest.setIndex(keep); twin.setIndex(good); for (const n of ['position', 'normal']) { const a = twin.attributes[n]; for (let i = 0; i < a.count; i++) a.setZ(i, -a.getZ(i)); } return [rest, twin];
}

export async function build(k, detail) {
  const far = detail > 0, { hash, shade } = k;
  const stray = [-.485, .1, 1.36], real = (x, y, z) => Math.hypot(x - stray[0], y - stray[1], z - stray[2]) > .03;
  const load = async (id, kind) => (await k.scan(id)).map(p => ({ geo: clean(p.geo, kind === 'dragon' ? (x, y) => y > 6.5 : (x, y, z) => real(x, y, z) && y > .16 && (y > .3 || (Math.abs(x) < 1.29 && Math.abs(z) < .95))), mat: finish(k, p.mat, kind), tag: p.tag }));
  const extra = far ? await load('temple_bar_memorial_far', 'far') : [...(await load('temple_bar_memorial', 'stone')).flatMap(p => mendStone(k, p.geo).map(geo => ({ ...p, geo }))), ...(await load('temple_bar_memorial_dragon', 'dragon')).map(p => ({ ...p, geo: swell(p.geo) }))];

  // ---- traffic island: granite kerb, York stone flags, one granite step
  const capsule = (a, b, n) => { const r = b * .98, o = []; for (const [cx, cz, a0] of [[a - r, b - r, 0], [-(a - r), b - r, 1], [-(a - r), -(b - r), 2], [a - r, -(b - r), 3]]) for (let i = 0; i <= n; i++) { const t = (a0 + i / n) * Math.PI / 2; o.push([cx + Math.cos(t) * r, cz + Math.sin(t) * r]); } return o; };
  const n = far ? 3 : 9, KERB = 0x8f8d88, FLAG = 0x999284, plain = [], paint = [];
  const A = 2.75, B = 1.42, outer = capsule(A, B, n), inner = capsule(A - .2, B - .2, n), lip = capsule(A - .02, B - .02, n);
  plain.push(k.prism(outer, -.1, .1, KERB, far ? [] : [inner]), k.prism(lip, .1, .12, 0x9b9993, far ? [] : [inner]));
  plain.push(k.prism(inner, 0, .105, 0x837d71));
  if (!far) {
    const R = B - .2, L = A - .2, half = z => L - R + Math.sqrt(Math.max(0, R * R - z * z)); // flags cut to the curve of the kerb
    for (let j = 0; j < 4; j++) { const z0 = -R + j * R / 2, z1 = z0 + R / 2, e = Math.min(half(z0 + .01), half(z1 - .01)), E = Math.max(half(z0), half(z1)); let x = -E + hash(j, 5) * .2; const cuts = [-E]; while ((x += .55 + hash(j, cuts.length) * .3) < E - .3) cuts.push(x); cuts.push(E);
      for (let i = 0; i < cuts.length - 1; i++) { const a = cuts[i] + .005, b = cuts[i + 1] - .005, g = .005, cl = (px, pz) => [Math.max(-half(pz) + .008, Math.min(half(pz) - .008, px)), pz], zs = [0, .25, .5, .75, 1].map(t => z0 + g + (z1 - z0 - 2 * g) * t), ring = [...zs.map(z => cl(b, z)), ...zs.slice().reverse().map(z => cl(a, z))]; const v = .9 + hash(i, j + 9) * .2; plain.push(k.prism(ring, .09, .118 + hash(i, j) * .003, new k.THREE.Color(FLAG).multiplyScalar(v).getHex())); } }
  }
  for (const s of far ? [0] : [-1, 0, 1]) plain.push(far ? k.box(2.94, .15, 2.24, 0x86817a, 0, .16, 0) : k.rbox(.974, .15, 2.24, .012, new k.THREE.Color(0x86817a).multiplyScalar(1 + s * .05).getHex(), s * .98, .16, 0)); // the granite step

  plain.push(k.box(2.02, .53, 1.33, 0x2b2b2d, 0, .455, 0), k.box(2, .22, 1.31, 0x4a4339, 0, .82, 0)); // backs up small holes in the scanned plinth

  // ---- the City's bollards at each end
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const x = s * 2.02, z = t * .62, BL = 0x15171a, put = g => paint.push(g);
    put(k.lathe([[.115, 0], [.115, .1], [.085, .14], [.078, .74], [.1, .77], [.1, .8], [.072, .83], [.066, .89], [.082, .915], [.09, .945], [.088, .98], [.075, 1.015], [.052, 1.04], [.026, 1.052], [.001, 1.055]], BL, far ? 6 : 24, x, .11, z));
    if (!far) { put(k.cyl(.0825, .0835, .09, 0xe6e4dc, 24, x, .11 + .62, z)); put(k.cyl(.1035, .1035, .022, 0xa81c22, 24, x, .11 + .785, z)); }
  }
  return { joints: { all: { at: [C[0], 0, C[1]], rot: [0, TURN, 0], parts: { plain, paint }, extra } } };
}
