// What years of weather do to things that never move: dirt from the road, runs of rain, faded paint, rust. The same recipe as uber() in kit.js
// with one more layer, and different on every copy, because it is worked out from where the copy stands.
import * as THREE from 'three';
import { uber } from '../kit.js';
const AGE = `{ kRust = 0.; float kk = vM.w * 25.5, iron = step(kk, 2.4) * step(.5, kk), a = vAge, nn = 1. - smoothstep(.004, .02, px); vec4 u = texture2D(tNz, q * .43), v = texture2D(tNz, q * 1.9); float lo = 1. - smoothstep(.0, .95, kw.y - .1), wall = 1. - abs(kN.y);
  c = mix(c, vec3(dot(c, vec3(.3, .59, .11))) * 1.08 + .012, (iron * .6 + .4) * (.08 + a * (.16 + .3 * u.g))); c *= .86 + .3 * u.r;
  float run = smoothstep(.5, .78, texture2D(tNz, vec2(q.x * 3.1, q.y * .16 + .4)).a) * wall, d = clamp(lo * lo * (.25 + v.g * .9) + run * .34 + up * .34 * v.a, 0., 1.) * (.42 + .68 * a); c = mix(c, vec3(.135, .12, .1), d * .85); ro = mix(ro, .62, d); co *= 1. - d * .8;
  if (iron > .5) { float r = v.a * .5 + u.a * .5 + lo * .17 + a * .15, k = smoothstep(.735, .8, r) * max(nn, .35), h = smoothstep(.68, .735, r) * (1. - k) * nn; c = mix(c, c * .5 + .02, h * .6); c = mix(c, mix(vec3(.06, .032, .018), vec3(.16, .082, .038), v.g), k * .88); ro = mix(ro, .85, k); co *= 1. - k; kRust = k; } }
`;
let one;
/** For anything drawn with uber() that stands still: InstancedMesh or BatchedMesh. */
export function aged() {
  if (one) return one; const u = uber(), m = one = u.clone(); m.name = 'aged';
  m.onBeforeCompile = (s, r) => { u.onBeforeCompile(s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAge;').replace('#include <color_vertex>', `#include <color_vertex>
#ifdef USE_BATCHING_COLOR
  { vec4 bc = getBatchingColor(getIndirectIndex(gl_DrawID)); vColor.rgb = color.rgb * mix(bc.rgb, vec3(1.), color.a); vColor.a = 1.; } // only the parts marked with alpha 0 take the colour of the copy
#endif`).replace('kP = position;', `{ vec3 o = vec3(0.);
#ifdef USE_BATCHING
  o = batchingMatrix[3].xyz;
#elif defined(USE_INSTANCING)
  o = instanceMatrix[3].xyz;
#endif
  o = floor(o * 4.); vec3 h = fract(sin(vec3(dot(o, vec3(12.9898, 7.7, 78.233)), dot(o, vec3(39.346, 3.1, 11.135)), dot(o, vec3(73.156, 5.3, 52.235)))) * 4375.8545); vAge = h.x; kP = position + floor(h * 40.) * vec3(.37, 0., .53); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAge; float kRust;').replace('diffuseColor.rgb = max(c, vec3(0.)); kG = g;', AGE + 'diffuseColor.rgb = max(c, vec3(0.)); kG = g;').replace('float metalnessFactor = vM.y;', 'float metalnessFactor = vM.y * (1. - kRust);').replace('vec2 kG; vec2 kQ;', 'vec2 kG; vec2 kQ;'); };
  m.customProgramCacheKey = () => 'aged3'; return m;
}
/** Swaps the new-looking finish of a crowd for the weathered one. */
const worn = []; let on = true;
export function weather(f) { const u = uber(), m = aged(); for (const c of [f?.a, f?.b]) for (const q of c?.meshes || []) if (q.material === u) { worn.push(q); if (on) q.material = m; } }
/** Low quality goes without. */
export function wear(yes) { if (yes !== on) { on = yes; for (const q of worn) q.material = on ? aged() : uber(); } }
