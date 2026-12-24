// Temple Bar. The two carved fronts and the passages are a scan (cut in two, so that each half gets a sharp texture); the roof, the ends and the wing tops,
// which no camera on the ground could see, are built here. Everything stands in one turned joint: inside it x runs along the gate and +z faces St Paul's.
const TURN = .105, C = Math.cos(TURN), S = Math.sin(TURN), OX = .65, OZ = .28, turn = ([x, z]) => [OX + x * C + z * S, OZ - x * S + z * C];
const pier = s => [[3.06, -2.55], [4.15, -2.55], [4.15, 2.55], [3.06, 2.55]].map(([x, z]) => turn([x * s, z]));
export const meta = {
  id: 'temple_bar', name: 'Temple Bar',
  about: "Wren's City gateway left Fleet Street in 1878, spent over a century in a Hertfordshire park, and came home in 2004.",
  kind: 'landmark', at: [51.51426, -0.09952],
  replaces: [32836, 32837, 32838],
  solid: [pier(1), pier(-1)],          // the piers beside the great arch; the wings keep the map's own walls
};
const STONE = 0xa29d95, STONE2 = 0x99948c, LEAD = 0x7c8286, SOOT = 0x6b655b;

// the photograph, helped along: grain and weathering when you stand close; at night, floodlights at the foot of both fronts and a lamp in the room over the arch
function finish(k, m) {
  if (m.userData.templeBar) return; m.userData.templeBar = true; m.side = k.THREE.DoubleSide; // the backs of the beasts and scrolls were never photographed
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP, gN;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = position; gN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 gP, gN; uniform float uNight;
float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ vec3 d = diffuseColor.rgb; float hi = max(d.r, max(d.g, d.b)), sat = (hi - min(d.r, min(d.g, d.b))) / max(hi, .001);   // brick red caught from next door goes back to stone
  if (gP.y > 5.) diffuseColor.rgb = mix(d, dot(d, vec3(.4, .45, .15)) * vec3(1.06, 1., .9), smoothstep(gP.y > 6.4 ? .36 : .5, gP.y > 6.4 ? .52 : .7, sat) * step(.02, hi));
  vec2 q = vec2(abs(gP.x) - 2.42, gP.y - 9.52); diffuseColor.rgb *= 1. - .5 * smoothstep(.13, .24, q.y) * (1. - smoothstep(.4, .47, length(q))) * step(abs(gP.z), 2.34); }   // the shadowed crown of each niche, above the statue's head
{ float px = length(fwidth(gP)), a = clamp(1. - px * 22., 0., 1.), b = clamp(1. - px * 60., 0., 1.);
  if (a > 0.) { float g = gn(gP * vec3(24., 17., 24.)), h = gn(gP * 95.); diffuseColor.rgb *= 1. + (g - .5) * .22 * a + (h - .5) * .26 * b - step(.8, gn(gP * 60. + 9.)) * .16 * b; } }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > .01) { vec3 N = normalize(gN); float e = .1, side = gP.z > 0. ? 1. : -1.;
  for (int i = 0; i < 4; i++) { vec3 l = vec3(i == 0 ? -5.4 : i == 1 ? -3.5 : i == 2 ? 3.5 : 5.4, .2, side * 5.2) - gP; float d = length(l); e += max(0., dot(N, l / d) + .12) * 5.2 / (d + 3.5); }
  if (abs(gP.z) < 2.2 && gP.y < 6.3) { vec3 l = vec3(0., 4.9, 0.) - gP; e += .5 / (1. + dot(l, l) * .16); }
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .8, .55) * e * .52 * uNight;
  float lum = dot(diffuseColor.rgb, vec3(.33)), pane = step(abs(gP.x), .57) * step(7.75, gP.y) * step(gP.y, 9.92) * (1. - smoothstep(.05, .13, lum)) * smoothstep(.006, .02, lum);
  float bars = smoothstep(.012, .022, abs(fract(gP.x / .285 + .5) - .5) * .285) * smoothstep(.012, .022, abs(fract(gP.y / .4) - .5) * .4);
  totalEmissiveRadiance += vec3(1., .6, .25) * pane * bars * (.3 + .25 * smoothstep(7.7, 9.6, gP.y)) * uNight; }`);
  };
  m.customProgramCacheKey = () => 'temple-bar'; m.needsUpdate = true;
}

function roofs(k, far) {
  const stone = [], lead = [], glass = [], { box, plate, shade, put } = k;
  // barrel roof of lead between the two curved pediments
  const w = 4.32, h = 1.72, R = (w * w + h * h) / (2 * h), y0 = 11.47, a0 = Math.asin(w / R), n = far ? 8 : 20, arc = (r, a) => [Math.sin(a) * r, y0 + h - R + Math.cos(a) * r];
  const ring = (r, z0, z1) => k.skin([z0, z1].map(z => Array.from({ length: n + 1 }, (_, i) => { const [x, y] = arc(r, -a0 + i / n * 2 * a0); return [x, y, z]; })).reverse(), LEAD);
  lead.push(ring(R, -2.55, 2.55));
  if (!far) for (let i = 1; i < 7; i++) { const z = -2.4 + i * .686; for (let j = 0; j < n; j++) { const a = -a0 + (j + .5) / n * 2 * a0, [x, y] = arc(R + .015, a); lead.push(box(2 * a0 * R / n + .01, .05, .06, 0x868c90, x, y, z, 0, 0, -a)); } }
  for (const s of [-1, 1]) {
    // end wall of the upper room, with its round window
    const o = Array.from({ length: far ? 10 : 22 }, (_, i) => { const a = i / (far ? 10 : 22) * Math.PI * 2; return [Math.cos(a) * .36, 9.7 + Math.sin(a) * .36]; });
    const wall = put(plate([[-2.2, 6.3], [2.2, 6.3], [2.2, 11.3], [-2.2, 11.3]], .3, STONE, [o]), { at: [s * 3.84, 0, 0], rot: [0, s * Math.PI / 2, 0] });
    stone.push(shade(wall, (x, y, z, c) => c.multiplyScalar(y < 6.6 ? .72 : 1)));
    glass.push(box(.04, .8, .8, 0x1b2024, s * 3.8, 9.7, 0));
    if (!far) stone.push(k.torus(.4, .06, STONE2, s * 4, 9.7, 0, 0, Math.PI / 2, 0));
    // entablature carried round the end, stepping out to the pediment's corner
    for (const [y, t, x, c] of [[10.42, .1, 4.06, STONE2], [10.95, .12, 4.1, STONE2], [11.16, .14, 4.2, STONE], [11.32, .16, 4.36, STONE2], [11.45, .1, 4.42, SOOT]]) stone.push(box(x - 3.7, t, 4.5, c, s * (x + 3.7) / 2, y, 0));
    for (const z of [-1.85, 1.85]) stone.push(box(.14, 3.95, .55, STONE, s * 3.99, 8.4, z));
    stone.push(box(7.6, 4.9, .1, 0x6f6a61, 0, 8.85, s * 1.5));   // dark backing behind the niches
    // wings: the solid outer pier, and the flat lead behind the parapet with a stone kerb
    stone.push(shade(box(.92, 6.42, 4.4, STONE2, s * 6.2, 3.2, 0), (x, y, z, c) => { c.multiplyScalar(y < 1 ? .52 : y > 6.2 ? .5 : .74); c.g *= .955; c.b *= .88; }));
    lead.push(box(2.8, .12, 4.5, 0x6f7578, s * 5.3, 6.38, 0));
    stone.push(box(.24, .26, 4.3, SOOT, s * 6.54, 6.45, 0));
  }
  return { stone, roof: lead, glass };
}
export async function build(k, detail) {
  const far = !!detail, list = (await Promise.all((far ? ['temple_bar_far'] : ['temple_bar', 'temple_bar_top']).map(i => k.scan(i)))).flat(); for (const p of list) finish(k, p.mat);
  return { joints: { gate: { at: [OX, 0, OZ], rot: [0, TURN, 0], parts: roofs(k, far), extra: list } } };
}
