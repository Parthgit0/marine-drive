// Her smile as a shape of its own, laid over the bones: two morphs, one for each half of the face, worked out from the resting face when the meshes load.
// Everything here is in the head's centimetres, as in tools/hero/head.mjs: x to her left, y up from the line of the eyes, z forward.
import { INDEX } from './rig.js';
const sst = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, gau = (v, w) => Math.exp(-(v * v) / (w * w)), MOUTH = -6.98;
/** distance to the fold that runs from the wing of the nose round the corner of the mouth, + on the cheek's side */
const fold = (x, y) => { const t = Math.min(1, Math.max(0, (-3.9 - y) / 3.6)), fx = 1.75 + 1.9 * t ** .8; return [(x - fx) * .86, sst(-3.7, -4.6, y) * sst(-8.2, -6.9, y)]; };
/** how far a point of the left half (x > 0) moves at a full smile */
function half(x, y, z, o) {
  const front = sst(2.5, 5.5, z); o[0] = o[1] = o[2] = 0; if (!front) return o; const u = Math.min(1.25, x / 2.45), dy = y - MOUTH;
  // the lips: drawn out and back round the teeth, the corners up, the middle hardly at all
  const m = gau(Math.max(0, x - 2.35), 1.5) * gau(Math.max(0, Math.abs(dy) - .45), dy > 0 ? 1.5 : 1.25), c = u ** 1.45;
  o[0] += .5 * Math.min(1, u) * m; o[1] += (.98 * c - .16) * m; o[2] -= (.16 + .42 * c) * m;
  o[1] += .1 * m * gau(dy - .45, .5) * (1 - .5 * u); // the bow of the upper lip flattens
  // the cheek rises into an apple and pushes up under the eye
  const a = gau(x - 4.0, 1.75) * gau(y + 3.7, 1.75); o[0] -= .02 * a; o[1] += .56 * a; o[2] += .4 * a;
  // the fold between them, soft: she is young
  const [d, k] = fold(x, y); o[2] += (-.05 * gau(d + .05, .5) + .05 * gau(d - .62, .7)) * k; o[0] += .05 * gau(d - .5, .5) * k;
  o[2] -= .03 * gau(x - 3.1, .5) * gau(dy - .55, .45); // a dimple at the corner
  o[0] += .1 * gau(x - 1.25, .6) * gau(y + 3.8, .7) * front; o[1] += .05 * gau(x, 1.4) * gau(y + 3.6, 1); // the nose widens a little
  o[1] += .1 * gau(x, 1.8) * gau(y + 9.4, 1.2); o[2] -= .05 * gau(x, 1.8) * gau(y + 8.6, .7); // the chin tightens
  for (let i = 0; i < 3; i++) o[i] *= front; return o;
}
const A = [0, 0, 0]; /** side: 1 her left, -1 her right. The two halves melt into each other over the middle */
function move(x, y, z, side, o) { const w = sst(-.75, .75, x * side); if (!w) { o[0] = o[1] = o[2] = 0; return o; } half(Math.sqrt(x * x + .02) - .1, y, z, A); o[0] = A[0] * w * Math.sign(x) * sst(0, .5, Math.abs(x)); o[1] = A[1] * w; o[2] = A[2] * w; return o; }
/** Adds the two halves to a body geometry, in the game's metres. */
export function addSmile(g, THREE) {
  const P = g.attributes.position, N = g.attributes.normal, K = g.attributes.kind, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, n = P.count, pos = [0, 1].map(() => new Float32Array(n * 3)), nor = [0, 1].map(() => new Float32Array(n * 3)), o = [0, 0, 0], q = [0, 0, 0], e = .06;
  for (let i = 0; i < n; i++) { if (K.array[i] !== 1) continue; const x = -P.getX(i) * 100, y = P.getY(i) * 100 - 166.4, z = -P.getZ(i) * 100 - 1.5; if (y < -12 || y > 1 || z < 2.4 || Math.abs(x) > 7.5) continue;
    if (sw[i * 4] > 250 && si[i * 4] === INDEX.head && y < -5.8 && y > -7.8 && Math.hypot(x / 2.25, (z - 6.3) / 2.6) < 1.08) continue; // teeth stay where they are
    const nx = -N.getX(i), ny = N.getY(i), nz = -N.getZ(i);
    for (const s of [0, 1]) { const side = s ? -1 : 1; move(x, y, z, side, o); if (!o[0] && !o[1] && !o[2]) continue; const d = [0, 0, 0]; for (let a = 0; a < 3; a++) { move(x + (a === 0 ? e : 0), y + (a === 1 ? e : 0), z + (a === 2 ? e : 0), side, q); d[a] = -((q[0] - o[0]) * nx + (q[1] - o[1]) * ny + (q[2] - o[2]) * nz) / e; } pos[s].set([-o[0] / 100, o[1] / 100, -o[2] / 100], i * 3); nor[s].set([-d[0], d[1], -d[2]], i * 3); } }
  g.morphTargetsRelative = true; g.morphAttributes.position = pos.map(a => new THREE.BufferAttribute(a, 3)); g.morphAttributes.normal = nor.map(a => new THREE.BufferAttribute(a, 3)); return g;
}
