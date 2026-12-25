// The one material that draws everything green: leaves, flowers, bark, pots and soil, so a whole tree or a whole shrub is a single draw call.
// Vertices carry: uv (place on the leaf sheet), aC (middle of the leaf card, or bark u, v), aT (tint, and how much sky it sees), aG (kind, rank, sway, flutter).
// kind 0 is a leaf card, 1 to 6 a bark, 7 plain painted stuff (pots, soil, iron), 8 the solid heart of a clipped hedge, painted with leaves so that no gap shows a bare box. Leaf cards are ranked: far away the lower ranks stay and grow, so a crown thins without a jump.
import * as THREE from 'three';
import { drop } from '../lean.js';
import { U } from '../data.js';

export const TILE = Object.fromEntries(['planeA', 'planeB', 'planeC', 'lime', 'chestnut', 'cherry', 'birch', 'holly', 'box', 'willow', 'ivy', 'laurel', 'flowerA', 'flowerB', 'tall', 'lawn'].map((n, i) => [n, i]));
export const BARK = { plane: 1, ridged: 2, cherry: 3, birch: 4, scaly: 5, smooth: 6, plain: 7, leafy: 8 }, SOLID = [.96875, .96875]; // SOLID: a white spot on the sheet
export const FAR = { a: 36, b: 84, band: 8, keep: .74, less: .36, shade: .3 }; // full tree up to a, thinned tree up to b, then a picture; share of cards kept by the thinned tree at high quality, and below
export const G = { uEye: { value: new THREE.Vector4(0, 0, 0, 0) }, tLeaf: { value: null }, tTilt: { value: null }, tBark: { value: null }, uFull: { value: 1 } }; // uEye: rider x, z; w: 1 = seen from high above. uFull: 1 at high quality, 0 below

// ---------- pictures. A plain colour stands in until they have loaded
const blank = (rgba, w = 1) => { const t = new THREE.DataTexture(new Uint8Array(w * w * 4).map((_, i) => rgba[i % 4]), w, w); t.needsUpdate = true; return t; };
async function pixels(name) { const r = await fetch(`./data/${name}.webp`); if (!r.ok) throw new Error(`${name}: ${r.status}`); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }
const read = b => { const c = new OffscreenCanvas(b.width, b.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0); return g.getImageData(0, 0, b.width, b.height).data; };
/** The leaf sheet with its smaller copies made by hand. The graphics card would average them into flat green paper: here every copy keeps the light and dark of the leaves, and as much sky between them as the full picture. */
export function leafSheet(im) {
  const W = im.width, N = 4, t = new THREE.DataTexture(new Uint8Array(read(im).buffer), W, W), L = [{ data: t.image.data, width: W, height: W }]; for (let w = W; w > N * 2; w >>= 1) { const a = L.at(-1).data, h = w >> 1, b = new Uint8Array(h * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < h; x++) { const p = (y * 2 * w + x * 2) * 4, q = p + 4, r = p + w * 4, u = r + 4, A = a[p + 3], B = a[q + 3], C = a[r + 3], D = a[u + 3], n = A + B + C + D, o = (y * h + x) * 4; if (n) { b[o] = (a[p] * A + a[q] * B + a[r] * C + a[u] * D) / n; b[o + 1] = (a[p + 1] * A + a[q + 1] * B + a[r + 1] * C + a[u + 1] * D) / n; b[o + 2] = (a[p + 2] * A + a[q + 2] * B + a[r + 2] * C + a[u + 2] * D) / n; b[o + 3] = (n + 2) >> 2; } } L.push({ data: b, width: h, height: h }); }
  // clear spots take the colour of the leaves around them, from the small copies down to the large
  for (let i = L.length - 2; i >= 0; i--) { const { data: a, width: w } = L[i], b = L[i + 1].data, h = w >> 1; for (let y = 0; y < w; y++) for (let x = 0, k = y * w * 4; x < w; x++, k += 4) if (a[k + 3] < 8) { const o = ((y >> 1) * h + (x >> 1)) * 4; a[k] = b[o]; a[k + 1] = b[o + 1]; a[k + 2] = b[o + 2]; } }
  const cover = []; for (let i = 0; i < L.length; i++) { const { data: a, width: w } = L[i], T = w / N; if (T < 4) continue; for (let n = 0; n < 12; n++) { const x0 = n % N * T, y0 = (n >> 2) * T, H = new Uint32Array(256), m = [0, 0, 0]; let c = 0; for (let y = y0; y < y0 + T; y++) for (let x = x0; x < x0 + T; x++) { const k = (y * w + x) * 4, A = a[k + 3]; H[A]++; if (A > 60) { m[0] += a[k]; m[1] += a[k + 1]; m[2] += a[k + 2]; c++; } } if (!i) { let q = 0; for (let v = 107; v < 256; v++) q += H[v]; cover[n] = q / (T * T); continue; }
    let v = 255, q = 0; const want = cover[n] * T * T * (1 + .035 * i); while (v > 1 && q < want) q += H[v--]; const g = Math.min(1.6, Math.max(.6, 107 / (v + 1))), k1 = 1 + .15 * i; if (!c) continue; for (let e = 0; e < 3; e++) m[e] /= c; for (let y = y0; y < y0 + T; y++) for (let x = x0; x < x0 + T; x++) { const k = (y * w + x) * 4; for (let e = 0; e < 3; e++) a[k + e] = Math.max(6, Math.min(235, m[e] + (a[k + e] - m[e]) * k1)); a[k + 3] = Math.min(255, a[k + 3] * g); } } }
  t.mipmaps = L; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return drop(t);
}
/** Another place may paint its own plants over the sheet before it is used: src/alpine/trees.js draws needles. */
export const PAINT = { leaf: im => im, tilt: im => im };
let loading; export function load() {
  return loading ??= (async () => {
    const [leaf, tilt, bark, high] = await Promise.all(['green-leaf', 'green-tilt', 'green-bark', 'green-bark-h'].map(pixels)), put = im => { const t = new THREE.Texture(im); t.flipY = false; t.anisotropy = 8; t.needsUpdate = true; return t; };
    G.tLeaf.value = leafSheet(PAINT.leaf(leaf)); G.tTilt.value = put(PAINT.tilt(tilt)); const W = bark.width, n = bark.height / W, a = read(bark), b = read(high); for (let i = 3; i < a.length; i += 4) a[i] = b[i - 3];
    const t = new THREE.DataArrayTexture(new Uint8Array(a.buffer), W, W, n); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; G.tBark.value = drop(t); mat.map = G.tLeaf.value; mat.needsUpdate = true; return G;
  })().catch(e => { console.error('greenery pictures: ' + e.message); return G; });
}
G.tLeaf.value = blank([90, 110, 60, 255]); G.tTilt.value = blank([128, 128, 100, 255]); { const t = new THREE.DataArrayTexture(new Uint8Array(24).fill(120), 1, 1, 6); t.needsUpdate = true; G.tBark.value = t; }

// ---------- light. Leaves wrap light round the crown, glow when the sun is behind them, and shine a little; the same sums light the far pictures
export const LIGHT = `
  vec3 greenLight(vec3 alb, vec3 N, vec3 V, float thin, float sky, float gloss, vec3 P, vec3 F) { // F: the way the card really faces, towards the viewer
    vec3 o = vec3(0.); IncidentLight dl; float sh = 1.; bool lit = false;
    #if NUM_DIR_LIGHTS > 0
      getDirectionalLightInfo(directionalLights[0], dl); lit = true;
      #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
        DirectionalLightShadow ds = directionalLightShadows[0]; if (receiveShadow) sh = getShadow(directionalShadowMap[0], ds.shadowMapSize, ds.shadowIntensity, ds.shadowBias, ds.shadowRadius, vDirectionalShadowCoord[0]);
        #if defined(SHADOWMAP_TYPE_PCF) && defined(LIGHT_PARS)
          { vec2 e = abs(vDirectionalShadowCoord[0].xy / vDirectionalShadowCoord[0].w - .5); float k = smoothstep(.86, .98, max(e.x, e.y) * 2.); if (k > 0. && lQ.y > .5) sh = mix(sh, farShade(cameraPosition + P * mat3(viewMatrix), vec3(0., 1., 0.), 1.3), k); } // beyond the near map: the long shade of the houses
        #endif
      #endif
    #elif NUM_SUN_LIGHTS > 0
      getSunLightInfo(sunLights[0], dl); lit = true;
      #if defined(USE_SHADOWMAP) && NUM_SUN_LIGHT_SHADOWS > 0
        if (receiveShadow) sh = getSunShadow(sunShadowMap[0], sunLightShadows[0], 0);
      #endif
    #endif
    if (lit) { float nl = dot(N, dl.direction), leafy = step(.001, thin), fl = dot(F, dl.direction), front = mix(max(nl, 0.), max(nl * .7 + .3, 0.) * mix(1., clamp(fl * 1.6 + .75, 0., 1.35), .75), leafy), back = max(-fl, 0.) * (.75 + .6 * pow(max(dot(-V, dl.direction), 0.), 4.)); sh = mix(sh, 1., leafy * (.02 + .06 * sky));
      vec3 H = normalize(dl.direction + V); o += dl.color * sh * (alb * front + alb * vec3(1.2, 1.36, .42) * back * thin * 1.3 + vec3(gloss) * (pow(max(dot(N, H), 0.), 22.) + .5 * pow(max(abs(dot(F, H)), 0.), 40.)) * step(-.2, nl)); }
    vec3 ir = vec3(0.);
    #if NUM_HEMI_LIGHTS > 0
      ir += getHemisphereLightIrradiance(hemisphereLights[0], N);
    #endif
    #if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_PMREM)
      ir += getIBLIrradiance(N);
    #endif
    #ifdef LIGHT_PARS
      { vec3 w = cameraPosition + P * mat3(viewMatrix); vec2 q = lUv(w.xz, 0.).xy; float v = mix(texture(lTown, vec3(q, 0.)).r, texture(lTown, vec3(q, 1.)).r, clamp((w.y - 1.5) / 12.5, 0., 1.)); ir = ir * mix(.34, 1., v) + lSky * (1. - v) * .22; } // roofs hide the sky from street trees too
      ir += lSunC * max(lSun.y, 0.) * vec3(.85, 1., .62) * (.085 + .075 * step(.001, thin) - .055 * (N * mat3(viewMatrix)).y); // sunlit ground and neighbouring leaves throw light back into the shade
    #endif
    o += ir * alb * (.24 + .76 * sky) * (1. + thin * .7) + ir * gloss * .42 * sky; // the skin of a leaf mirrors a little sky, which takes the paint-box green out of it
    #if NUM_POINT_LIGHTS > 0
      if (uNight > .3) { PointLight pl; IncidentLight il;
        #pragma unroll_loop_start
        for (int i = 0; i < NUM_POINT_LIGHTS; i ++) { pl = pointLights[i]; getPointLightInfo(pl, P, il); o += il.color * alb * (max(dot(N, il.direction), 0.) * .7 + .3); }
        #pragma unroll_loop_end
      }
    #endif
    #ifdef LIGHT_PARS
      if (uNight > .3) { vec3 w = cameraPosition + P * mat3(viewMatrix), g = texture(lTown, lUv(w.xz, 3.)).rgb; float y = max(w.y - 4., 0.) / 5.; o += g * g * 5. * alb * (.7 - .3 * (N * mat3(viewMatrix)).y) * (.35 + .65 * sky) / (1. + y * y); } // street lamps light a crown from below
    #endif
    return o * RECIPROCAL_PI; }`;
/** Every tree its own green: warmer or cooler, lighter or darker, and one in fifteen a little yellow with drought. t: the tint of the copy, 0..1. */
export const TINT = `vec3 treeTint(float t) { return mix(vec3(.86, .94, 1.), vec3(1.08, 1.03, .86), t) * (.8 + .34 * fract(t * 157.6)) * mix(vec3(1.24, 1.08, .76), vec3(1.), step(.065, fract(t * 97.3))); }`;
export const NOISE = `float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }`;
const VERT = `
  attribute vec3 aC; attribute vec4 aT, aG; varying vec4 vT; varying vec2 vB; varying float vFade; flat varying float vKind; varying vec3 vL; uniform vec4 uEye; uniform float uTime, uWind, uFull;
  #ifdef USE_INSTANCING
    attribute vec4 aI;
  #endif
  ${NOISE} ${TINT}`;
// Moves one vertex: cards shrink away or grow with distance, crowns lean in the wind, leaves tremble. Everything is a sine of the time, so nothing drifts.
const MOVE = shadow => `
  { float f = 1., ph = 0., d = 0., keep = 1.; vec2 o = vec2(0.); vFade = 1.;
    #ifdef USE_INSTANCING
      o = instanceMatrix[3].xz; d = distance(o, uEye.xy); f = mix(mix(.56, 1., uFull), mix(${FAR.less.toFixed(2)}, ${FAR.keep.toFixed(2)}, uFull), smoothstep(16., ${FAR.a.toFixed(1)}, d)); ph = aI.w * 6.283; if (aI.z > .5) keep = mix(.7, 1., smoothstep(0., .4, fract(aI.x * 61.7))); // some crowns are thinner than others
       ${shadow ? `f = min(f, d > ${FAR.b.toFixed(1)} ? .1 : ${FAR.shade.toFixed(2)});` : `if (aI.z > .5) vFade = 1. - smoothstep(${(FAR.b).toFixed(1)}, ${(FAR.b + FAR.band).toFixed(1)}, d); else { vFade = 1. - smoothstep(aI.y * .8, aI.y, d); if (aI.y < 45.) transformed.y *= 1. - .85 * smoothstep(aI.y * .35, aI.y, d); }`} // grass sinks into the painted lawn long before it ends
    #endif
    vec2 at = o + position.xz; float gust = .3 + .95 * smoothstep(-.7, 1.5, sin(dot(at, vec2(.043, .027)) - uTime * .62) + .6 * sin(dot(at, vec2(-.037, .081)) - uTime * .97 + 1.7)); // gusts cross the town, so that trees stir one after another
    if (aG.x < .5) { float s = clamp((f * keep - aG.y * .94) / .06, 0., 1.) * min(2.4, 1. / sqrt(f)); s = f * keep > .98 ? 1. : s; transformed = mix(aC, transformed, s); float q = dot(aC, vec3(1.7, .9, 2.3)) + ph; vec3 w = vec3(sin(uTime * 1.3 + q), sin(uTime * 1.9 + q * 1.7) * .5, cos(uTime * 1.1 + q * 1.3)) * .035 + vec3(sin(uTime * 4.7 + q * 9.), sin(uTime * 5.9 + q * 7.), cos(uTime * 5.3 + q * 8.)) * .02 * aG.w * gust; transformed += w * uWind * gust * min(1., aG.z * 3.); }
    transformed.xz += vec2(sin(uTime * .7 + ph), cos(uTime * .53 + ph * 1.7)) * aG.z * aG.z * .085 * uWind * gust; ${shadow ? '' : 'vB.x = aG.w * gust * uWind * sin(uTime * 6.1 + dot(aC, vec3(31., 17., 23.)));'} }`;

export const mat = new THREE.MeshStandardMaterial({ roughness: .8, side: THREE.DoubleSide, alphaToCoverage: true }); mat.name = 'green'; mat.map = G.tLeaf.value;
mat.onBeforeCompile = s => {
  Object.assign(s.uniforms, G, { uTime: U.uTime, uWind: U.uWind, uNight: U.uNight, uWet: U.uWet });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <begin_vertex>', `#include <begin_vertex>\n vL = position; vB = aC.xy; ${MOVE(false)} if (aG.x > .5) vB = aC.xy;
    vKind = aG.x; vT = vec4(aT.rgb * aT.rgb * 2., aT.a);
    #ifdef USE_INSTANCING
      if (aG.x < .5 && aI.z > .5) vT.rgb *= treeTint(aI.x); else if (aG.x < .5) vT.rgb *= mix(vec3(.86, .93, .95), vec3(1.16, 1.06, .92), aI.x) * (.93 + .14 * fract(aI.x * 7.3));
    #endif`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n uniform sampler2D tTilt; uniform highp sampler2DArray tBark; uniform float uNight, uWet; varying vec4 vT; varying vec2 vB; varying vec3 vL; varying float vFade; flat varying float vKind; ${NOISE}`)
    .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + LIGHT)
    .replace('#include <map_fragment>', `
      if (vFade < 1. && gh(vec3(gl_FragCoord.xy, 7.)) > vFade) discard; float gGloss = 0., gThin = 0.; vec3 gTilt = vec3(0.), gFace = vec3(0., 0., 1.);
      if (vKind < .5) { vec4 t = texture2D(map, vMapUv, -.25); vec2 px = dFdx(vMapUv) * 2048., py = dFdy(vMapUv) * 2048.; float lod = max(0., .5 * log2(max(dot(px, px), dot(py, py))) - .25);
        vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); float edge = abs(dot(fn, normalize(vViewPosition))), a = t.a * smoothstep(.12, .5, edge);
        a = clamp((a - .42) / max(fwidth(t.a), .08) + .5, 0., 1.); if (a < .03) discard; vec3 k = texture2D(tTilt, vMapUv, -.25).rgb; gTilt = vec3(k.xy * 2. - 1. + vec2(vB.x * .3, vB.x * .2), 0.) * (1.25 + lod * .06); gThin = k.z; vec3 tint = vT.rgb;
        if (k.z > .84) { gThin = .45; } else { gGloss = .06; tint *= mix(1., .82, uWet); } diffuseColor = vec4(t.rgb * tint, a); gFace = fn; }
      else if (vKind < 6.5) { vec4 t = texture(tBark, vec3(vB, vKind - 1.)); diffuseColor = vec4(t.rgb * vT.rgb * mix(1., .6, uWet), 1.); gTilt = vec3(dFdx(t.a), dFdy(t.a), 1.); }
      else if (vKind < 7.5) { if (vB.x > .01 && texture(tBark, vec3(vL.xz * .55, 0.)).a * .55 + texture(tBark, vec3(vL.zx * 1.7, 5.)).a * .45 < vB.x * 1.1) discard; float n = gh(floor(vL * 90.)); diffuseColor = vec4(vT.rgb * (.92 + n * .16), 1.); gGloss = .02; }
      else { vec2 q = vec2(vL.x + vL.z, vL.y - vL.z) * 3.1, gx = dFdx(q) * .24, gy = dFdy(q) * .24; vec3 c = vT.rgb; for (int i = 0; i < 2; i++) { vec2 f = fract(q); vec4 t = textureGrad(map, vec2(.005 + f.x * .24, .505 + f.y * .24), gx, gy); c = mix(c, t.rgb * (i == 0 ? .55 : .8), t.a); q = q.yx * 1.13 + .37; } diffuseColor = vec4(c, 1.); }`)
    .replace('#include <alphatest_fragment>', '').replace('#include <normal_fragment_begin>', `
      vec3 normal = normalize(vNormal), nonPerturbedNormal = normal; float faceDirection = 1.;
      if (vKind < .5) normal = normalize(normal + (viewMatrix * vec4(gTilt.x, gTilt.y * .35, gTilt.y, 0.)).xyz * .8);
      else if (gTilt.z > .5) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1); vec3 gr = sign(det) * (gTilt.x * r1 + gTilt.y * r2) * .03; normal = normalize(abs(det) * normal - gr); }`)
    .replace('#include <lights_physical_fragment>', '').replace('#include <lights_fragment_begin>', 'reflectedLight.directDiffuse = greenLight(diffuseColor.rgb, normal, normalize(vViewPosition), gThin, vT.a, gGloss * vT.a, -vViewPosition, normalize(gFace + gTilt * .5));').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '').replace('#include <aomap_fragment>', '');
}; mat.customProgramCacheKey = () => 'green';

/** The shadow a tree throws: a tenth to a third of the cards, each grown to make up for the rest. */
export const depthMat = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
depthMat.onBeforeCompile = s => { Object.assign(s.uniforms, G, { uTime: U.uTime, uWind: U.uWind });
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec2 vS;\n${VERT}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${MOVE(true)} vKind = aG.x; vS = uv; vT = aT; vB = aC.xy; vL = position;`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS; flat varying float vKind; uniform sampler2D tLeaf;').replace('#include <map_fragment>', 'if (vKind < .5 && texture2D(tLeaf, vS).a < .38) discard;').replace('#include <alphatest_fragment>', '').replace('#include <alphamap_fragment>', '');
}; depthMat.customProgramCacheKey = () => 'green-depth';
