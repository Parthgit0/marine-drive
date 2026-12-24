// St Bartholomew's Gatehouse. The street front, the arch and the churchyard side are a scan (cut at the first jetty, so that each half gets a sharp texture);
// party walls, the back slope of the roof and the dark inside, which no camera saw, are built here. All of it stands in one turned joint:
// inside it x runs along the front, left to right, and +z faces West Smithfield.
const TURN = -.8639, C = Math.cos(TURN), S = Math.sin(TURN), DX = -.25, turn = ([x, z]) => [(x + DX) * C + z * S, -(x + DX) * S + z * C];
export const meta = {
  id: 'barts_gatehouse', name: 'St Bartholomew’s Gatehouse',
  about: 'This Tudor house front lay hidden behind later work until a Zeppelin bomb shook it loose in the First World War.',
  kind: 'landmark', at: [51.518526, -0.100169],
  replaces: [6452],
  solid: [[[-.7, -7.5], [3.28, -7.5], [3.28, -2.2], [-.7, -2.2]].map(turn)],   // the back wing and the stepped passage under it
};
const DARK = 0x1d1916, BRICK = 0x7e4a31, STOCK = 0x5e5344, RENDER = 0xb9b6ac, STONE = 0x8d877b, PAVE = 0x9b9a96, SLATE = 0x4b4640, TILE = 0xc4c3b4, GREEN = 0x23382f;

// the photograph, helped along: grain when you stand close; at night, lamplit windows, the churchyard lantern and a lamp under the arch
function finish(k, m) {
  if (m.userData.barts) return; m.userData.barts = true; m.side = k.THREE.DoubleSide;
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP, gN;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = position; gN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 gP, gN; uniform float uNight;
float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }
float inb(vec3 p, vec3 a, vec3 b) { vec3 q = step(a, p) * step(p, b); return q.x * q.y * q.z; }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ float px = length(fwidth(gP)), a = clamp(1. - px * 22., 0., 1.), b = clamp(1. - px * 60., 0., 1.);
  if (a > 0.) { float g = gn(gP * vec3(24., 17., 24.)), h = gn(gP * 95.); diffuseColor.rgb *= 1. + (g - .5) * .2 * a + (h - .5) * .24 * b; } }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { vec3 G = normalize(cross(dFdx(gP), dFdy(gP))), N = normalize(gN); if (dot(N, G) < .1) N = G; vec3 l = vec3(.45, 3.7, 1.7) - gP, q = vec3(.95, 3.5, -6.12) - gP; float d = length(l), e = .05;
  if (gP.y < 4.6) e += (max(0., dot(N, l / d)) + .15) * 1.5 / (.6 + d * d * .3);
  float r = length(q); if (gP.z < -2.) e += (max(0., dot(N, q / r)) + .2) * 1.6 / (.6 + r * r * .5);
  if (gP.z > 1.) { vec3 f = vec3(.45, .3, 6.) - gP; float u = length(f); e += max(0., dot(N, f / u)) * 3.4 / (u + 2.); }
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .74, .44) * e * .6 * uNight;
  float lum = dot(diffuseColor.rgb, vec3(.33)), w = inb(gP, vec3(-.52, 5.36, 2.1), vec3(1.29, 6.82, 3.)) + inb(gP, vec3(-1.02, 7.94, 2.02), vec3(1.62, 9.36, 3.)) + inb(gP, vec3(-.25, 10.72, 1.7), vec3(.95, 11.5, 3.)) * .6 + inb(gP, vec3(-.4, 5.72, -3.), vec3(1.25, 6.95, -2.1));
  totalEmissiveRadiance += vec3(1., .6, .25) * w * smoothstep(.04, .3, lum) * (.34 + .3 * gn(gP * vec3(1.6, 1.1, .4) + 3.)) * uNight;
  totalEmissiveRadiance += vec3(1., .66, .3) * step(r, .24) * smoothstep(.02, .1, lum) * 2.6 * uNight; }`);
  };
  m.customProgramCacheKey = () => 'barts-gatehouse'; m.needsUpdate = true;
}

// throw away the scan's own black boxes, stretched sheets and floating scraps; keep(centre, normal, area) decides
function sift(k, list, keep) {
  return list.map(p => {
    const P = p.geo.attributes.position, ix = p.geo.index.array, o = [], V = () => new k.THREE.Vector3(), a = V(), b = V(), c = V(), n = V(), u = V();
    for (let i = 0; i < ix.length; i += 3) { a.fromBufferAttribute(P, ix[i]); b.fromBufferAttribute(P, ix[i + 1]); c.fromBufferAttribute(P, ix[i + 2]); n.subVectors(b, a).cross(u.subVectors(c, a)); const s = n.length() / 2; n.normalize(); if (keep(a.add(b).add(c).divideScalar(3), n, s)) o.push(ix[i], ix[i + 1], ix[i + 2]); }
    const g = p.geo.clone(); g.setIndex(o); if (keep === lower) { const q = g.attributes.position = P.clone(); for (let i = 0; i < q.count; i++) if (q.getX(i) > EDGE && q.getZ(i) > 1.5 && q.getY(i) > .2) q.setX(i, EDGE); } return { ...p, geo: g };
  });
}

const EDGE = 3.12; // the brick pier frays beyond this line: the scan is trimmed straight here and laid bricks carry on
const upper = (c, n, s) => !(c.x < -2.76 || (c.x < -2.38 && (c.z > 1.93 || c.y < 4.7) && c.y < 9.6) || (c.x < -2.5 && c.z > 1.98) || (c.x < -.56 && c.z < .15 && c.y < 12.2) || (c.x < -.56 && c.z < -.9) || (c.y > 12.2 && c.z < 0 && n.y > .6) || (s > .45 && c.z < .2));
const lower = (c, n, s) => !(s > .3 || (c.x < -.6 && c.z < .1 && c.y > .35) || (c.x < -1 && c.z < .4) || (c.x < -2.3 && c.y > 1.9 && c.z > 1.84) || (c.x < -2.5 && c.y > 3.4)); 

let masonry;
export async function build(k, detail) {
  const { box, put, plate, shade } = k, far = detail > 0;
  // a slab whose outline is given as [z, y], running from x0 to x1
  const slab = (pts, x0, x1, hex) => put(plate(pts.map(([z, y]) => [-z, y]), x1 - x0, hex), { at: [(x0 + x1) / 2, 0, 0], rot: [0, Math.PI / 2, 0] });
  const b6 = (x0, x1, y0, y1, z0, z1, hex) => box(x1 - x0, y1 - y0, z1 - z0, hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const soot = g => shade(g, (x, y, z, c) => c.multiplyScalar(y < .4 ? .6 : 1));
  const matte = [
    slab([[-1.95, 4.42], [1.8, 4.42], [1.8, 9.4], [2.3, 10.4], [.18, 13.1], [-1.65, 12.3], [-1.95, 11.6]], -2.2, 3.12, DARK),
    slab([[-5, .3], [-1.75, .3], [-1.75, 9.7], [-2.05, 9.7], [-4.0, 7.6], [-4.05, 6.5], [-5.55, 4.85], [-5.55, 3], [-5, 2.4]], 1.62, 3.08, DARK),
  ];
  const brick = [
    soot(b6(2.96, 3.38, 0, 4.24, .95, 1.81, BRICK)), b6(3.2, 3.4, 4.2, 9.6, .3, 1.76, BRICK),
    slab([[-5.82, .2], [-5.82, 8.9], [-4.95, 9.22], [-4.8, 10.4], [-3.2, 11.45], [-1.9, 11.45], [-1.9, .2]], 3.13, 3.32, STOCK),
    b6(-1.7, -.53, 4.5, 11.9, -2.62, -1.8, STOCK),
  ];
  const plain = [
    soot(b6(-2.8, -2.22, 0, 13.36, -1.5, 1.6, RENDER)), b6(-2.86, -2.16, 13.34, 13.46, -1.56, 2.0, 0x9d9a91),
    b6(-1.3, -.46, 1.25, 4.5, -6.42, -5.86, TILE), b6(-1.3, -.46, .1, 1.25, -6.42, -5.86, GREEN),
    slab([[-6.25, 0], [-6.25, .28], [-7.5, .01], [-7.5, 0]], -.72, 1.36, PAVE), b6(1.34, 3.28, 0, .52, -6.6, -6.28, STONE),
  ];
  const laid = []; if (!far) { // the rest of the brick pier, brick by brick, and a threshold of granite setts over the torn edge of the scanned paving
    const tone = (hex, f) => new k.THREE.Color(hex).multiplyScalar(f).getHex(); laid.push(b6(3.1, 3.394, .1, 4.24, 1.4, 1.842, 0x80604e));
    for (let i = 0; i < 55; i++) { const y = .13 + i * .075, w = i % 2 ? .1 : .17, f = i < 5 ? .7 + i * .05 : 1; [[3.116, 3.116 + w], [3.125 + w, 3.4]].forEach(([a, b], j) => laid.push(b6(a, b, y, y + .066, 1.42, 1.848 + k.hash(i, j) * .004, tone([0xa06a50, 0x96604a, 0xab755a, 0x8e5c48][Math.floor(k.hash(i, j + 2) * 4)], f * (.88 + k.hash(i, j + 5) * .2))))); }
    const top = x => .012 + .15 * Math.max(0, Math.min(1, (x + .6) / 3.1)) ** 1.6; for (let x = -2.78, i = 0; x < 3.38; i++) { const w = Math.min(.17 + k.hash(i, 31) * .1, 3.4 - x); for (const j of [0, 1]) laid.push(box(w - .012, top(x) + .06, .158, tone(0x85827c, .82 + k.hash(i, j + 40) * .3), x + w / 2, (top(x) - .06) / 2 + .008 + k.hash(i, j + 50) * .004, 2.03 + j * .17)); x += w; }
  }
  const roof = [
    slab([[.16, 13.34], [-1.74, 12.5], [-2.42, 11.88], [-2.36, 11.76], [-1.7, 12.3], [.16, 13.1]], -2.2, 3.22, SLATE),
    b6(-1.3, -.4, 4.5, 4.63, -6.45, -2.2, 0x71777b),
  ];
  const ridge = Array.from({ length: far ? 0 : 12 }, (_, i) => k.cyl(.1, .1, .44, k.hash(i, 3) > .5 ? 0x5b4a3e : 0x51453c, 8, -1.96 + i * .452, 13.3, .13, 0, 0, Math.PI / 2));
  const glass = [b6(-1, -.6, .1, 4.5, -5.87, -1.25, 0x1c2226)], bars = far ? [] : [0, 1, 2, 3].map(i => b6(-.64, -.55, .95, 3.05, -5.1 + i * .7 - .035, -5.1 + i * .7 + .035, 0x1a2723));
  const extra = far ? sift(k, await k.scan('barts_gatehouse_far'), (c, n, s) => (c.y > 4.4 ? upper(c, n, 0) : lower(c, n, 0))) : [...sift(k, await k.scan('barts_gatehouse'), lower), ...sift(k, await k.scan('barts_gatehouse_top'), upper)];
  if (!far) extra.push({ geo: k.merge(laid.map(g => g.index ? g.toNonIndexed() : g)), mat: masonry ??= new k.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88 }) });
  for (const p of extra) finish(k, p.mat);
  return { parts: {}, joints: { gate: { at: [DX * C, 0, -DX * S], rot: [0, TURN, 0], parts: { matte: [...matte, ...bars], brick, plain, roof: [...roof, ...ridge], glass }, extra } } };
}
