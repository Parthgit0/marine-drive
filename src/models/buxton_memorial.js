// Buxton Memorial Fountain, Victoria Tower Gardens (Charles Buxton with S. S. Teulon, 1865).
// A cleaned-up scan: the granite shafts, which the scan had melted, are modelled afresh, and so are the paving and the water.
const TURN = 8.2 * Math.PI / 180, A0 = Math.PI / 8; // the gardens run 8 degrees west of north; an octagon's corners sit 22.5 degrees off its faces
const corner = (r, i) => { const a = A0 + i * Math.PI / 4, c = r / Math.cos(A0); return [Math.sin(a) * c, -Math.cos(a) * c]; }; // r is measured to the middle of a side
const spin = ([x, z]) => [+(x * Math.cos(TURN) + z * Math.sin(TURN)).toFixed(2), +(-x * Math.sin(TURN) + z * Math.cos(TURN)).toFixed(2)];
export const meta = {
  id: 'buxton_memorial', name: 'Buxton Memorial Fountain',
  about: 'Built in 1865 to celebrate the end of slavery in the British Empire. It stood in Parliament Square until 1949.',
  kind: 'landmark', at: [51.49613, -0.12474], replaces: [],
  solid: [[0, 1, 2, 3, 4, 5, 6, 7].map(i => spin(corner(2.06, i)))],
};

// where the scan has its shafts: eight clusters of four at the corners, four single ones in the walled bays
const BIG = [[.607, -1.473], [1.483, -.628], [1.487, .614], [.609, 1.485], [-.618, 1.479], [-1.494, .613], [-1.495, -.621], [-.635, -1.482]];
const THIN = [[-.013, -1.399], [1.417, -.007], [-.008, 1.411], [-1.415, 0]];
const oct = (x, z) => { x = Math.abs(x); z = Math.abs(z); return Math.max(x, z, (x + z) * Math.SQRT1_2); };

const mats = new Map();
/** The photo finish: lifted out of the shade it was taken in, enamel made to shine, floodlit from the ground after dark. */
function finish(k, m) {
  if (mats.has(m.uuid)) return mats.get(m.uuid); const q = m.clone(); mats.set(m.uuid, q); q.roughness = .84; q.metalness = 0;
  q.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vN0 = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN0; uniform float uNight; float bxGloss;\nfloat bh(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }')
      .replace('#include <map_fragment>', `#include <map_fragment>
{ vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.3, .59, .11)), up = smoothstep(5.25, 5.7, vP.y) * (1. - smoothstep(10., 10.2, vP.y));
  float t = pow(max(l, .001), .74) * mix(.92, .8, up); c *= t / max(l, .001);
  c = max(mix(vec3(t), c, mix(.95, 1.5, up)), 0.);
  
  bxGloss = up * (1. - smoothstep(.06, .2, c.r - c.b)); diffuseColor.rgb = c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .3, bxGloss);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float d = clamp(.75 - .45 * vN0.y, 0., 1.), r = length(vP.xz), inside = 1. - smoothstep(1.1, 1.5, r), h = vP.y < 5.2 ? .34 + .5 * exp(-vP.y * .5) + inside * .35 : .62 * exp(-(vP.y - 5.2) * .13);
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .6) * uNight * h * d * .75; }`);
  };
  q.customProgramCacheKey = () => 'buxton-scan'; return q;
}
let polished;
/** Polished red granite: a speckle of crystals under a hard shine. */
function granite(k) {
  if (polished) return polished; const q = polished = new k.THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .34, clearcoat: .5, clearcoatRoughness: .2 });
  q.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP; uniform float uNight; float bh(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float bn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(bh(i), bh(i + vec3(1,0,0)), f.x), mix(bh(i + vec3(0,1,0)), bh(i + vec3(1,1,0)), f.x), f.y), mix(mix(bh(i + vec3(0,0,1)), bh(i + vec3(1,0,1)), f.x), mix(bh(i + vec3(0,1,1)), bh(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ float v = clamp(1.2 - fwidth(vP.y) * 90., 0., 1.), a = bn(vP * 150.), b = bn(vP * 95. + 7.), c = bn(vP * 6.); diffuseColor.rgb *= 1. + ((a - .5) * .7 - smoothstep(.6, .8, b) * .35 + smoothstep(.65, .9, a) * .3) * v; diffuseColor.rgb *= .86 + c * .28; diffuseColor.rgb *= .8 + .2 * smoothstep(.95, 1.35, vP.y); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .6) * uNight * .3;');
  };
  q.customProgramCacheKey = () => 'buxton-granite'; return q;
}
/** Drops every triangle that touches a point ok() refuses. Given a cut [low, high], triangles that straddle one of those heights are trimmed to it instead. */
function clean(geo, ok, cut) {
  const at = geo.attributes, p = at.position, ix = geo.index.array, n = p.count, good = new Uint8Array(n), o = [], more = []; for (let i = 0; i < n; i++) good[i] = ok(p.getX(i), p.getY(i), p.getZ(i)) ? 1 : 0;
  for (let i = 0; i < ix.length; i += 3) {
    const T = [ix[i], ix[i + 1], ix[i + 2]], G = T.filter(v => good[v]); if (G.length === 3) { o.push(...T); continue; } if (!cut || !G.length) continue;
    const gy = G.reduce((s, v) => s + p.getY(v), 0) / G.length, c = gy < cut[0] ? cut[0] : gy > cut[1] ? cut[1] : null; if (c === null) continue;
    const U = T.map(v => { if (good[v]) return v; const y = p.getY(v), t = (c - y) / (gy - y); if (!(t >= 0 && t <= 1)) return -1; more.push([v, G, t]); return n + more.length - 1; }); if (!U.includes(-1)) o.push(...U);
  }
  const g = geo.clone(); g.setIndex(o); if (!more.length) return g;
  for (const [name, a] of Object.entries(at)) { const w = a.itemSize, A = new a.array.constructor((n + more.length) * w); A.set(a.array); more.forEach(([v, G, t], m) => { for (let c = 0; c < w; c++) A[(n + m) * w + c] = a.array[v * w + c] * (1 - t) + G.reduce((s, q) => s + a.array[q * w + c], 0) / G.length * t; }); g.setAttribute(name, new a.constructor(A, w, a.normalized)); }
  return g;
}
export async function build(k, detail) {
  const far = detail > 0, { hash } = k, tone = (hex, f) => new k.THREE.Color(hex).multiplyScalar(f).getHex();
  const near = (x, z, list, r) => list.some(c => (x - c[0]) ** 2 + (z - c[1]) ** 2 < r * r);
  const yard = (x, y, z) => oct(x, z) < 2.07 || (x < -1.8 && Math.abs(z) < .24 && y > .03) || y > .5;
  const low = (x, y, z) => yard(x, y, z) && !(y > .95 && y < 2.18 && (near(x, z, BIG, .29) || (y > .98 && near(x, z, THIN, .16))));
  const load = async (id, ok, cut) => (await k.scan(id)).map(p => ({ geo: clean(p.geo, ok, cut), mat: finish(k, p.mat), tag: p.tag }));
  const extra = far ? await load('buxton_memorial_far', low, [.95, 2.18]) : [...await load('buxton_memorial', low, [.95, 2.18]), ...await load('buxton_memorial_spire', (x, y) => y > 5.15)];

  // ---- shafts
  if (!far) {
    const g = [], ROSE = 0x84635d, DEEP = 0x451d1e, BASE = 0x70463a;
    BIG.forEach(([x, z], i) => {
      const a = Math.atan2(x, z), f = .94 + hash(i, 1) * .12;
      g.push(k.cyl(.112, .112, 1.3, DEEP, 16, x, 1.68, z)); // dark heart, seen in the grooves
      for (let j = 0; j < 4; j++) { const b = a + j * Math.PI / 2, X = x + Math.sin(b) * .1, Z = z + Math.cos(b) * .1; g.push(k.cyl(.077, .079, 1.3, tone(ROSE, f * (.96 + hash(i, j + 3) * .08)), 18, X, 1.68, Z)); g.push(k.lathe([[.077, 2.14], [.09, 2.15], [.095, 2.165], [.09, 2.18], [.077, 2.19]], tone(BASE, f), 14, X, 0, Z), k.lathe([[.112, 1.13], [.115, 1.145], [.11, 1.16], [.095, 1.17], [.09, 1.185], [.097, 1.195], [.094, 1.21], [.078, 1.22]], tone(BASE, f), 14, X, 0, Z)); }
      g.push(k.lathe([[.246, .86], [.264, .885], [.268, .93], [.262, .96], [.252, .985], [.236, .995], [.232, 1.02], [.24, 1.035], [.24, 1.055], [.228, 1.07], [.212, 1.085], [.208, 1.115], [.2, 1.135], [.1, 1.14]], tone(BASE, f), 32, x, 0, z));
      g.push(k.lathe([[.1, 2.18], [.188, 2.185], [.206, 2.2], [.212, 2.22], [.208, 2.24], [.2, 2.25], [.19, 2.26]], tone(0x8f7f72, f), 28, x, 0, z));
    });
    for (const [x, z] of THIN) g.push(k.cyl(.058, .06, 1.25, 0x77787a, 18, x, 1.68, z), k.lathe([[.128, .88], [.136, .92], [.134, .95], [.128, .98], [.112, .995], [.114, 1.025], [.104, 1.045], [.088, 1.06], [.086, 1.085], [.078, 1.1], [.06, 1.11]], BASE, 22, x, 0, z), k.lathe([[.058, 2.15], [.078, 2.165], [.084, 2.185], [.078, 2.205], [.07, 2.215], [.06, 2.22]], 0x8f7f72, 18, x, 0, z));
    extra.push({ geo: k.merge(g), mat: granite(k) });
  } else extra.push({ geo: k.merge([...BIG.flatMap(([x, z]) => [k.cyl(.168, .168, 1.2, 0x744f4a, 10, x, 1.65, z), k.cyl(.2, .262, .28, 0x70463a, 10, x, 1.02, z)]), ...THIN.map(([x, z]) => k.cyl(.06, .062, 1.35, 0x77787a, 6, x, 1.6, z))]), mat: granite(k) });

  // ---- two courses of York stone flags round the step, inside a granite edging
  const FLAG = 0x9c9484, plain = [];
  plain.push(k.prism([0, 1, 2, 3, 4, 5, 6, 7].map(i => corner(far ? 3.6 : 3.58, i)), -.1, far ? .035 : .024, far ? FLAG : 0x5d594f, [[0, 1, 2, 3, 4, 5, 6, 7].map(i => corner(1.7, i))]));
  if (!far) for (let i = 0; i < 8; i++) [[1.98, 2.7, 3, FLAG, .034], [2.708, 3.4, 4, FLAG, .034], [3.408, 3.6, 3, 0x8b8883, .042]].forEach(([r0, r1, n, hex, top], c) => {
    const p = (r, t) => { const a = corner(r, i), b = corner(r, i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return u => [a[0] + (b[0] - a[0]) * (t + u / l), a[1] + (b[1] - a[1]) * (t + u / l)]; };
    for (let j = 0; j < n; j++) { const w = q => q === 0 || q === n ? q / n : (q + (hash(i * 7 + q, c) - .5) * .3) / n, a = w(j), b = w(j + 1), v = .88 + hash(i * 9 + j, c + 20) * .22, e = .004; plain.push(k.prism([p(r0, a)(e), p(r0, b)(-e), p(r1, b)(-e), p(r1, a)(e)], 0, top + hash(i + j * 5, c) * .003, tone(hex, v))); }
  });

  // ---- water standing in the four lobes of the basin
  const water = []; if (!far) { const o = .285, r = .255, D = o * Math.SQRT2, pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, d = ((a % (Math.PI / 2)) - Math.PI / 4); pts.push([Math.sin(a) * (D * Math.cos(d) + Math.sqrt(Math.max(0, r * r - (D * Math.sin(d)) ** 2))), Math.cos(a) * (D * Math.cos(d) + Math.sqrt(Math.max(0, r * r - (D * Math.sin(d)) ** 2)))]); } water.push(k.prism(pts.reverse(), .86, .885, 0x5d7270)); }
  return { joints: { all: { at: [0, 0, 0], rot: [0, TURN, 0], parts: { plain, water }, extra } } };
}
