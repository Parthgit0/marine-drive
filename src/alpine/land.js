// The mountain: how high the ground is everywhere, the hillside round the road, the peaks behind it, and the road itself.
import * as THREE from 'three';
import { clamp, hash, lerp } from '../data.js';
import * as R from './route.js';
const { smooth } = R;

// ---------- noise
const vn = (x, z, k) => { const i = Math.floor(x), j = Math.floor(z), a = smooth(x - i), b = smooth(z - j); return lerp(lerp(hash(i + 9000, j * 7 + k), hash(i + 9001, j * 7 + k), a), lerp(hash(i + 9000, j * 7 + 7 + k), hash(i + 9001, j * 7 + 7 + k), a), b); };
export const fbm = (x, z, oct = 4, k = 0) => { let s = 0, a = .5, t = 0; for (let i = 0; i < oct; i++) { s += a * vn(x, z, k + i * 131); t += a; a *= .5; const q = x * 1.62 - z * 1.18; z = x * 1.18 + z * 1.62; x = q; } return s / t; };
/** Sharp crests, soft hollows. */
const ridges = (x, z, oct) => { let s = 0, a = .55, t = 0, w = 1; for (let i = 0; i < oct; i++) { let v = 1 - Math.abs(vn(x, z, 700 + i * 131) * 2 - 1); v *= v; s += a * v * w; t += a; w = clamp(v * 1.7, 0, 1); a *= .5; const q = x * 1.62 - z * 1.18; z = x * 1.18 + z * 1.62; x = q; } return s / t; };
const smax = (a, b, k) => { const h = clamp(.5 + (a - b) / (2 * k), 0, 1); return lerp(b, a, h) + k * h * (1 - h); }, smin = (a, b, k) => -smax(-a, -b, k);

// ---------- height
export const FLOOR = -230; // the valley, below the start line
/** The great shapes: our slope, the valley south of it, the range beyond. */
function shape(x, z) {
  const bendy = 260 * Math.sin(x / 1500 + .4), ours = smin(30 - .38 * z, 1050 + 160 * Math.sin(x / 900), 260), beyond = smin((z - 1500 - bendy) * .62, 1500, 400), ends = (Math.abs(x + 300) - 4300) * .42;
  const y = smax(smax(ours, FLOOR + beyond, 70), smax(FLOOR + ends, FLOOR, 60), 60);
  const far = smooth((Math.hypot(x, z + 30) - 230) / 900), tall = clamp((y - FLOOR) / 850, 0, 1);
  return y + (ridges(x / 1650 + 3.7, z / 1650 + 1.3, 7) - .38) * 900 * tall * far;
}
const K = []; for (let i = 0; i < R.N; i += 4) K.push([R.X[i], R.Z[i], R.Y[i] - shape(R.X[i], R.Z[i])]);
/** The hillside before anybody built a road, bent so that the road lies on it. */
function wild(x, z, d) {
  let y = shape(x, z); if (d < 900) { let s = 0, w = 2.5e-4; for (const k of K) { const a = (k[0] - x) ** 2 + (k[1] - z) ** 2 + 4, q = 1 / (a * Math.sqrt(a)); s += q * k[2]; w += q; } y += s / w; }
  const near = smooth((d - 6) / 26), out = smooth((d - 22) / 80); return y + near * ((fbm(x / 26, z / 26, 3, 11) - .5) * 3.2 + (fbm(x / 6, z / 6, 2, 23) - .5) * .7) + out * (fbm(x / 95, z / 95, 3, 37) - .5) * 17;
}
const q = {};
/** The true height of the ground, worked out from scratch. dig: lowered under the road, which is a shape of its own. */
export function ground(x, z, dig = false) {
  R.locate(x, z, q); let d = Math.max(0, q.d - 3.7), y0 = q.y; const g = wild(x, z, q.d);
  for (const p of R.PADS) { const e = Math.max(0, Math.hypot(x - p.x, z - p.z) - p.r); if (e < d || e === 0) { d = e; y0 = p.y; } }
  let y = lerp(y0, g, smooth(d / Math.max(7.5, Math.abs(g - y0) * 1.9))); // cuttings and banks no steeper than earth will lie
  if (dig) y -= .42 * (1 - smooth((q.d - 3.7) / 1)); return y;
}

// ---------- the part one can ride on, as a grid
const BOX = [-330, -290, 330, 270], STEP = 2.2, W = Math.round((BOX[2] - BOX[0]) / STEP) + 1, H = Math.round((BOX[3] - BOX[1]) / STEP) + 1;
let grid;
/** Height of the drawn hillside. */
export function height(x, z) { if (!grid || x <= BOX[0] || z <= BOX[1] || x >= BOX[2] - STEP || z >= BOX[3] - STEP) return ground(x, z); const u = (x - BOX[0]) / STEP, v = (z - BOX[1]) / STEP, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * W + i; return a + b < 1 ? grid[k] + (grid[k + 1] - grid[k]) * a + (grid[k + W] - grid[k]) * b : grid[k + W + 1] + (grid[k + W] - grid[k + W + 1]) * (1 - a) + (grid[k + 1] - grid[k + W + 1]) * (1 - b); }
export function slope(x, z) { return Math.hypot(height(x + 2, z) - height(x - 2, z), height(x, z + 2) - height(x, z - 2)) / 4; }
/** 0..1: how much of a wood stands here. The painted hills and the real trees both ask this. */
export function wood(x, z, y) { const a = fbm(x / 210 + 5, z / 210, 4, 51); return smooth((a - .46) / .09) * (1 - smooth((y - 330 - (a - .5) * 500) / 90)) * smooth((y - FLOOR - 6) / 30); }

const geo = (P, F, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aW', new THREE.BufferAttribute(F, 1)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeVertexNormals(); return g; };
function hillside() {
  const P = new Float32Array(W * H * 3), F = new Float32Array(W * H), I = new Uint32Array((W - 1) * (H - 1) * 6); grid = new Float32Array(W * H); let o = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = BOX[0] + i * STEP, z = BOX[1] + j * STEP, k = j * W + i, y = ground(x, z, true); grid[k] = y; P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; F[k] = wood(x, z, y) * smooth((q.d - 9) / 20); if (i < W - 1 && j < H - 1) { I.set([k, k + W, k + 1, k + 1, k + W, k + W + 1], o); o += 6; } }
  return geo(P, F, I);
}
function peaks() { // rings round the road, wider apart the further out
  const A = 900, N = 170, r0 = 215, r1 = 8300, P = new Float32Array((A + 1) * N * 3), F = new Float32Array((A + 1) * N), I = new Uint32Array(A * (N - 1) * 6); let o = 0;
  for (let j = 0; j < N; j++) { const r = r0 * (r1 / r0) ** (j / (N - 1)); for (let i = 0; i <= A; i++) { const a = (i % A) / A * Math.PI * 2, x = Math.sin(a) * r, z = -Math.cos(a) * r - 10, k = j * (A + 1) + i; let y = ground(x, z); F[k] = wood(x, z, y); const inn = Math.min(x - BOX[0], BOX[2] - x, z - BOX[1], BOX[3] - z); y -= clamp(inn, 0, 30) * .5; P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; if (i < A && j < N - 1) { I.set([k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1], o); o += 6; } } }
  return geo(P, F, I);
}

// ---------- what they are painted with
const photo = (name, srgb) => { const t = new THREE.TextureLoader().load(`./data/${name}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
let T; const pics = noise => T ??= { tG: { value: photo('tx-grass', 1) }, tR: { value: photo('tx-gravel', 1) }, tRh: { value: photo('tx-gravel-h') }, tA: { value: photo('tx-asphalt', 1) }, tAh: { value: photo('tx-asphalt-h') }, tN: { value: noise } };
const VARY = 'varying vec3 vW, vWn;', PLACE = '#include <begin_vertex>\nvW = position; vWn = normal;';
const BUMP = `vec3 bump(vec3 n, float h, float k) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a = cross(sy, n), b = cross(n, sx); float det = dot(sx, a); return normalize(abs(det) * n - sign(det) * (dFdx(h) * a + dFdy(h) * b) * k); }`;
const shared = (m, key, vert, fragHead, colour, normal) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, T, { pads: { value: R.PADS.map(p => new THREE.Vector3(p.x, p.z, p.r)) } });
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VARY} ${vert[0]}`).replace('#include <begin_vertex>', `${PLACE} ${vert[1]}`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${VARY} uniform sampler2D tG, tR, tRh, tA, tAh, tN; uniform vec3 pads[2]; ${fragHead}`).replace('#include <map_fragment>', colour).replace('#include <normal_fragment_maps>', normal); }; m.customProgramCacheKey = () => key; m.name = key; return m; };

function landMat() {
  return shared(new THREE.MeshStandardMaterial({ roughness: 1 }), 'alpine-land', ['attribute float aW; varying float vWood;', 'vWood = aW;'], `varying float vWood; float gH = 0., gRock = 0.; vec3 gN; ${BUMP}
    vec3 tri(sampler2D t, vec3 p, vec3 n) { vec3 w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z; return texture2D(t, p.zy).rgb * w.x + texture2D(t, p.xz).rgb * w.y + texture2D(t, p.xy).rgb * w.z; }`, `
    { vec3 p = vW, n = normalize(vWn); float d = length(vViewPosition), close = 1. - smoothstep(60., 220., d), a = texture2D(tN, p.xz * .00037).r, b = texture2D(tN, p.xz * .0031 + .3).r, c = texture2D(tN, p.zx * .021).r, e = texture2D(tN, p.xz * .13).r;
      vec3 far = vec3(texture2D(tN, p.xz * .0017).r, 0., texture2D(tN, p.zx * .0019 + .5).r) - .5; far += (vec3(b, 0., texture2D(tN, p.zx * .006 + .2).r) - .5) * .8; gN = normalize(n + far * vec3(1., 0., 1.) * .9 * smoothstep(250., 1500., d) * (1. - smoothstep(.9, .985, n.y) * .7));
      // meadow: a photograph of grass at two sizes, greener in the hollows, straw-coloured on the dry backs
      vec3 g1 = texture2D(tG, p.xz * .37).rgb, g2 = texture2D(tG, mat2(.8, -.6, .6, .8) * p.xz * .083).rgb; vec3 grass = mix(g2, g1, .6 * close) * mix(vec3(1.6, 1.55, 1.3), vec3(2.4, 1.98, 1.75), smoothstep(.36, .66, b * .6 + c * .4)) * (.78 + .5 * e * close + .22 * (1. - close));
      grass = mix(grass, vec3(.16, .15, .07), smoothstep(230., 620., p.y + (b - .5) * 260.) * .55);
      // the floor of a wood; from far off, the wood itself
      vec3 floor_ = mix(vec3(.052, .040, .022), vec3(.045, .062, .018), smoothstep(.4, .6, e)) * 1.5, crowns = mix(vec3(.012, .024, .012), vec3(.034, .058, .022), smoothstep(.3, .7, texture2D(tN, p.xz * .045).r) * .8 + .2 * e);
      float w = smoothstep(.25, .75, vWood + (c - .5) * .5 * step(.02, vWood)); vec3 col = mix(grass, mix(crowns, floor_, 1. - smoothstep(330., 700., d)), w);
      // rock where it is too steep for soil, scree under it
      float up = 1. - gN.y, steep = up + (c - .5) * .16 + (b - .5) * .2 + (e - .5) * .1 * close, high = smoothstep(300., 760., p.y); float soft = smoothstep(300., 1800., d); steep += (texture2D(tN, p.xz * .0073 + .6).r - .5) * .3 * soft; gRock = smoothstep(.235 - high * .13 - .05 * soft, .33 - high * .12 + .07 * soft, steep);
      vec3 r1 = tri(tR, p * .19, n), r2 = tri(tR, p * vec3(.021, .05, .021), n); float bands = texture2D(tN, vec2((p.x + p.z) * .0016, p.y * .016 + b * .4)).r; vec3 rock = vec3(.29, .275, .25) * mix(vec3(.6), r2 / vec3(.21, .17, .11), .5) * mix(vec3(1.), r1 / vec3(.21, .17, .11), .55 * close) * (.58 + .85 * bands);
      vec3 scree = vec3(.24, .225, .20) * (.75 + .5 * e); col = mix(col, scree, smoothstep(420., 800., p.y + (a + c - 1.) * 420.) * (1. - w)); col = mix(col, rock, gRock);
      // snow on what lies flat enough to hold it
      float sn = smoothstep(560., 830., p.y + (b - .5) * 420. + (c - .5) * 160.) * (1. - smoothstep(.36, .56, up + (c - .5) * .2)); col = mix(col, vec3(.80, .84, .90), sn);
      // the turning places at both ends are rolled gravel
      float pad = 0.; for (int i = 0; i < 2; i++) pad = max(pad, 1. - smoothstep(-2., .6, distance(p.xz, pads[i].xy) - pads[i].z + (e - .5) * 3. + (c - .5) * 2.)); vec3 grit = texture2D(tR, p.xz * .33).rgb; col = mix(col, grit * 1.12 * (.8 + .4 * c), pad); gRock *= 1. - pad;
      gH = mix(dot(g1, vec3(.4)) * .16, tri(tRh, p * .19, n).r * .3, max(gRock, 0.)) ; gH = mix(gH, texture2D(tRh, p.xz * .33).r * .06, pad) * close; diffuseColor.rgb = col; }`,
    'normal = normalize((viewMatrix * vec4(gN, 0.)).xyz); normal = bump(normal, gH, 1.);');
}

function roadMat() {
  return shared(new THREE.MeshStandardMaterial({ roughness: .93 }), 'alpine-road', ['attribute vec2 aR; varying vec2 vR;', 'vR = aR;'], `varying vec2 vR; float gH = 0.; ${BUMP}`, `
    { vec3 p = vW; float d = length(vViewPosition), a = texture2D(tN, p.xz * .008).r, b = texture2D(tN, p.xz * .06).r, c = texture2D(tN, p.xz * .41).r, o = vR.x, m = abs(o), close = 1. - smoothstep(25., 90., d);
      vec3 tar = texture2D(tA, p.xz * .27).rgb; float th = texture2D(tAh, p.xz * .27).r; tar = mix(vec3(.112, .11, .106), tar, .35 + .65 * close) * (.92 + .5 * (a - .5) + .35 * (b - .5));
      float worn = exp(-pow((m - 1.35) / .55, 2.)); tar *= 1. + worn * .13 - (1. - smoothstep(0., .5, abs(m - 2.75))) * .07; // wheels polish two paths
      // squares of newer tarmac, and cracks run full of pitch
      vec2 cell = vec2(floor(vR.y / 13.), step(0., o)); float h = fract(sin(dot(cell, vec2(12.98, 78.23))) * 43758.5), at_ = fract(vR.y / 13.) * 13., len = 2. + h * 21.; float mend = step(h, .3) * step(1.5, at_) * step(at_, 1.5 + len) * step(.25, m) * step(m, 2.5); tar *= mix(1., .7, mend);
      float cr = abs(texture2D(tN, vec2(vR.y * .012, o * .055 + .2)).a - .5), crack = (1. - smoothstep(.0, .012 + fwidth(cr), cr)) * smoothstep(.45, .6, texture2D(tN, p.zx * .013).r); tar *= 1. - .55 * crack * close;
      float fw = fwidth(o), edge = 1. - smoothstep(.055, .055 + max(fw, .008), abs(m - 2.86)); edge *= smoothstep(.25, .42, c + .22 * b + (1. - close) * .1); tar = mix(tar, vec3(.56, .555, .53), edge * .86);
      vec3 grit = texture2D(tR, p.xz * .33).rgb * (.75 + .5 * b), turf = texture2D(tG, p.xz * .37).rgb * vec3(1.9, 1.85, 1.3); float side = smoothstep(-.09, .09, m - 3.1 + (c - .5) * .3 + (b - .5) * .2), green = smoothstep(-.2, .25, m - 3.95 + (b - .5) * 1.7 + (c - .5) * .6);
      vec3 col = mix(tar, mix(grit, turf, green), side); diffuseColor.rgb = col; gH = mix(th * .012, texture2D(tRh, p.xz * .33).r * .05, side) * close; }`,
    'normal = bump(normal, gH, 1.);');
}

function ribbon() {
  const cut = [[-5.3, -.75], [-4.5, -.05], [-3.1, -.012], [-1.5, .012], [0, .03], [1.5, .012], [3.1, -.012], [4.5, -.05], [5.3, -.75]], w = cut.length, n = R.N, P = new Float32Array(n * w * 3), A = new Float32Array(n * w * 2), I = [], p = {};
  for (let i = 0; i < n; i++) { R.at(i - 43, p); cut.forEach(([o, y], k) => { const j = i * w + k; P[j * 3] = p.x - p.dz * o; P[j * 3 + 1] = p.y + y; P[j * 3 + 2] = p.z + p.dx * o; A[j * 2] = o; A[j * 2 + 1] = i; if (i < n - 1 && k < w - 1) I.push(j, j + 1, j + w, j + 1, j + w + 1, j + w); }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aR', new THREE.BufferAttribute(A, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}

export function build(scene, noise) {
  pics(noise); const m = landMat(), near = new THREE.Mesh(hillside(), m), far = new THREE.Mesh(peaks(), m), road = new THREE.Mesh(ribbon(), roadMat());
  near.receiveShadow = near.castShadow = true; far.receiveShadow = false; road.receiveShadow = true; far.frustumCulled = false; near.name = 'hillside'; far.name = 'peaks'; road.name = 'road'; scene.add(near, far, road); return { near, far, road, box: BOX };
}
