// St John's Gate. The two fronts, the vaulted passage and the towers are a scan, levelled to the ground and freed of its neighbours and bollards.
// It comes in two packs: the fronts sharp, and the back wall and roofs coarser. What the scanner could not see is made good here from mirrored
// pieces of the scan and plain masonry. Own parts are placed in the gate's own frame (x along the gate, +z to St John's Lane) and laid on the map by `lay`.
const TURN = Math.PI / 9, C = Math.cos(TURN), S = Math.sin(TURN), FROM = [15.75, 1.66], TO = [-6.55, 3.3];
const toMap = ([x, z]) => [TO[0] + (x - FROM[0]) * C + (z - FROM[1]) * S, TO[1] - (x - FROM[0]) * S + (z - FROM[1]) * C];
const toGate = (x, z) => [FROM[0] + (x - TO[0]) * C - (z - TO[1]) * S, FROM[1] + (x - TO[0]) * S + (z - TO[1]) * C];
export const meta = {
  id: 'st_johns_gate', name: "St John's Gate",
  about: 'Built in 1504 as the way into a priory of crusading knights. The Order of St John, of ambulance fame, is still at home here.',
  kind: 'landmark', at: [51.5220, -0.1027],
  replaces: [988, 28848],
  solid: [ // the two piers; the way between them is open
    [[10.7, -4.4], [11, -6.3], [13.9, -6.3], [13.9, -4.6], [16.9, -4.6], [17.05, 2.6], [16.75, 5.1], [14.25, 5.2], [14.2, 6.6], [11.4, 6.7], [10.9, 5.5]],
    [[22, -4.7], [25, -4.8], [25, -6.8], [28.5, -6.8], [28.5, 4.7], [22.75, 4.8], [22.4, 2.4]]].map(r => r.map(toMap)),
};
const RAG = 0x74716a, LEAD = 0x767b7e;

/** the triangles of a scan part that pass keep(x, y, z, nx, ny, nz) in the gate's frame, reflected about x = axis / 2 and pushed dz along */
function reflect(k, part, keep, axis, dz) {
  const g = part.geo, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, K = g.attributes.color, I = g.index.array, p = [], n = [], u = [], c = [];
  for (let i = 0; i < I.length; i += 3) {
    let x = 0, y = 0, z = 0, a = 0, b = 0, d = 0; for (let j = 0; j < 3; j++) { const q = I[i + j]; x += P.getX(q) / 3; y += P.getY(q) / 3; z += P.getZ(q) / 3; a += N.getX(q) / 3; b += N.getY(q) / 3; d += N.getZ(q) / 3; }
    const [X, Z] = toGate(x, z); if (!keep(X, y, Z, a * C - d * S, b, a * S + d * C)) continue;
    for (const j of [0, 2, 1]) { const q = I[i + j], [gx, gz] = toGate(P.getX(q), P.getZ(q)), [mx, mz] = toMap([axis - gx, gz + dz]), nx = N.getX(q), nz = N.getZ(q), lx = -(nx * C - nz * S), lz = nx * S + nz * C; p.push(mx, P.getY(q), mz); n.push(lx * C + lz * S, N.getY(q), -lx * S + lz * C); u.push(U.getX(q), U.getY(q)); c.push(K.getX(q), K.getY(q), K.getZ(q)); }
  }
  const o = new k.THREE.BufferGeometry(), f = (w, s) => new k.THREE.Float32BufferAttribute(w, s); o.setAttribute('position', f(p, 3)); o.setAttribute('normal', f(n, 3)); o.setAttribute('uv', f(u, 2)); o.setAttribute('color', f(c, 3)); return { geo: o, mat: part.mat };
}

/** lamplight behind leaded panes: added on top of the photographed glass after dark, nothing at all by day */
let lit; function lamplight(k) {
  if (lit) return lit; const c = document.createElement('canvas'); c.width = 256; c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 256, 256);
  const light = (x, w, y, h) => { const g = q.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#8a5a22'); g.addColorStop(.45, '#d99a48'); g.addColorStop(1, '#a86a2a'); q.fillStyle = g; q.beginPath(); q.moveTo(x, y + h); q.lineTo(x, y + w * .7); q.quadraticCurveTo(x + w * .08, y + w * .18, x + w / 2, y); q.quadraticCurveTo(x + w * .92, y + w * .18, x + w, y + w * .7); q.lineTo(x + w, y + h); q.fill(); };
  light(6, 52, 6, 244); light(70, 52, 6, 244);                                                    // left half: two arched lights
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { q.fillStyle = ['#c98c40', '#b87a34', '#d79c50', '#a06828'][i * 2 + j]; q.fillRect(136 + i * 57, 6 + j * 124, 51, 118); } // right half: a sash
  q.strokeStyle = 'rgba(20,10,4,.7)'; q.lineWidth = 2; for (let y = 12; y < 256; y += 18) { q.beginPath(); q.moveTo(0, y); q.lineTo(256, y); q.stroke(); } for (let x = 6; x < 256; x += 13) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 256); q.stroke(); }
  const t = new k.THREE.CanvasTexture(c); t.colorSpace = k.THREE.SRGBColorSpace; t.anisotropy = 8;
  lit = new k.THREE.MeshBasicMaterial({ map: t, transparent: true, blending: k.THREE.AdditiveBlending, depthWrite: false, fog: false });
  lit.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <map_fragment>', '#include <map_fragment>\nif (uNight < .02) discard; diffuseColor.rgb *= uNight * 1.5;'); };
  lit.customProgramCacheKey = () => 'sjg-lit'; lit.userData.noShadow = true; return lit;
}

/** Close up the photograph is a mosaic of 5 cm squares: soften those, and lay the grain and pitting of ragstone over them. */
function weather(k, m) {
  if (m.userData.sjg) return; m.userData.sjg = true; m.side = k.THREE.DoubleSide;
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 gP; float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
#ifdef USE_MAP
{ float px = length(fwidth(gP)), a = clamp(1. - px * 24., 0., 1.), b = clamp(1. - px * 70., 0., 1.); vec3 q = gP + 40.;
  if (a > 0.) {
    vec2 e = 1. / vec2(textureSize(map, 0)), w = (vec2(gn(q * 31.), gn(q * 31. + 9.)) - .5) * e * 1.3; vec3 c = vec3(0.); for (int i = 0; i < 4; i++) c += texture2D(map, vMapUv + w + (vec2(i & 1, i >> 1) - .5) * e * 1.1).rgb * .25;
    float g = gn(q * vec3(17., 30., 17.)), h = gn(q * 74.), p = gn(q * 26. + 5.);
    diffuseColor.rgb = mix(diffuseColor.rgb, c, a) * (1. + (g - .5) * .34 * a + (h - .5) * .32 * b) * (1. - smoothstep(.7, .86, p) * .3 * a);
  } }
#endif`);
  }; m.customProgramCacheKey = () => 'sjg-stone'; m.needsUpdate = true;
}

export async function build(k, detail) {
  const { box, prism, put, cyl, rod, smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); } } = k;
  const lay = g => put(g, { at: [...toMap([0, 0]).slice(0, 1), 0, toMap([0, 0])[1]], rot: [0, TURN, 0] });
  // the camera saw bright battlements and a gloomy passage: even the light out
  const color = (x, y, z, c) => { const [X, Z] = toGate(x, z), t = smooth(8, 12, y), pass = smooth(-4.1, -3.2, Z) * (1 - smooth(1.4, 2.3, Z)) * smooth(16, 16.4, X) * (1 - smooth(22.9, 23.3, X)) * (1 - smooth(6, 6.4, y)), low = 1 - smooth(3, 7, y), north = 1 - smooth(-4.4, -3.6, Z), m = (1 - .2 * t + .16 * low + .12 * north) * (1 + .5 * pass); c.r *= m; c.g *= m * (1 - .015 * t); c.b *= m * (1 - .05 * t + .04 * low); };
  const tiles = (x, y, z, c, tag) => { color(x, y, z, c); const [X] = toGate(x, z); if (X > 11.6 && y > 11.4) { c.r *= 1.5; c.g *= 1.62; c.b *= 1.45; } }; // the roofs came out nearly black
  const scans = detail ? await k.scan('st_johns_gate_far', { color }) : [...await k.scan('st_johns_gate', { color }), ...await k.scan('st_johns_gate_rest', { color: tiles })], front = scans[0], extra = [...scans]; for (const p of scans) weather(k, p.mat);
  if (!detail) { // the scan's smudge of a lean-to against the south-west tower
    const P = front.geo.attributes.position, I = front.geo.index.array, o = [], bad = i => { const [X, Z] = toGate(P.getX(i), P.getZ(i)); return Z > 5.3 && X < 11.43 && P.getY(i) < 3.62; };
    for (let i = 0; i < I.length; i += 3) if (!(bad(I[i]) || bad(I[i + 1]) || bad(I[i + 2]))) o.push(I[i], I[i + 1], I[i + 2]); front.geo.setIndex(o);
  }
  if (!detail) {
    extra.push(reflect(k, front, (x, y, z, nx) => x > 11.3 && x < 14.4 && z > 5.15 && nx < .75, 39.25, -1.78)); // the east tower beside the lane, taken from the west one
    extra.push(reflect(k, front, (x, y, z, nx, ny, nz) => x > 11.35 && x < 14.05 && z < -5.55 && z > -6.4 && (nz < -.5 || nx > .5) && y < 11.9, 38.95, -.62)); // north face of the stair turret
  }
  // masonry the scanner never saw, mostly behind the neighbours
  const stone = [prism([[26.45, -6.5], [27.65, -6.5], [27.65, -5.6], [28.4, -5.6], [28.4, 4.55], [25.1, 4.55], [25.1, 3], [26.45, 3]], 0, 12.05, RAG), box(.55, 11.6, 1.35, RAG, 10.86, 5.8, -5.42), box(.3, 11.6, .6, RAG, 11.24, 5.8, 5.95)];
  const roof = [box(3.3, .12, 10.1, LEAD, 26.75, 12.08, -.52), box(1.2, .12, .95, LEAD, 27.05, 12.08, -6.03), box(2.2, .7, 2.2, LEAD, 19.35, 12.15, -.35), k.spire(1.1, 12.5, 12.95, 0x5f676c, 4, .15)].map((g, i) => i === 3 ? put(g, { at: [19.35, 0, -.35] }) : g);
  // the corners where the scan frays into its neighbours: courses of rubble, each block its own shade, just behind the photographed face
  const quoin = (x0, x1, z0, z1, top, dark = 1) => {
    const o = [box(x1 - x0 - .03, top + .1, z1 - z0 - .03, 0x4a4439, (x0 + x1) / 2, top / 2 - .05, (z0 + z1) / 2)], Z = (z0 + z1) / 2, D = z1 - z0; let y = -.1, i = 0;
    while (y < top) { const h = Math.min(top - y, .17 + k.hash(i, x0 * 7) * .12), cut = x0 + (x1 - x0) * (.25 + k.hash(i, 11) * .5); [[x0, cut], [cut, x1]].forEach(([a, b], j) => { const c = new k.THREE.Color(0x6f675a).multiplyScalar((.8 + k.hash(i * 2 + j, x0 + 3) * .34) * (y < 5 ? .78 : 1) * dark); o.push(box(b - a - .008, h - .008, D - k.hash(i * 2 + j, 5) * .016, c.getHex(), (a + b) / 2, y + h / 2, Z)); }); y += h; i++; }
    return o;
  };
  const parts = { stone: lay(stone), roof: lay(roof) };
  if (!detail) parts.plain = lay([...quoin(27.45, 28.42, -6.6, -5.5, 11.95), ...quoin(27.7, 28.42, 4.2, 4.76, 11.95), ...quoin(10.6, 12.5, 5.3, 6.56, 11.5), ...quoin(25.32, 26.5, -6.45, -4.75, 11.9, .8)]);
  // a lantern on a chain under the boss of the vault
  const LX = 19.55, LZ = -.95, LY = 4.05, iron = [rod([LX, LY + .62, LZ], [LX, 5.85, LZ], .014, 0x17181a), cyl(.05, .22, .2, 0x17181a, 6, LX, LY + .52, LZ), cyl(.17, .1, .06, 0x17181a, 6, LX, LY - .06, LZ), cyl(.23, .23, .03, 0x17181a, 6, LX, LY + .42, LZ)];
  for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI * 2; iron.push(rod([LX + Math.sin(a) * .15, LY - .03, LZ + Math.cos(a) * .15], [LX + Math.sin(a) * .21, LY + .42, LZ + Math.cos(a) * .21], .011, 0x17181a)); }
  if (!detail) parts.matte = lay(iron); parts.glow = lay([cyl(.19, .135, .43, 0xe2a55a, 6, LX, LY + .19, LZ)]);
  // windows lit after dark: [x, y, z of the glass, width, height, facing, 'arch' pair | 'sash']
  const W = [[19.84, 7.55, -4.41, .52, 1.55, -1, 'one'], [19.36, 7.68, -4.37, .5, 1.85, -1, 'one'], [18.84, 7.55, -4.34, .52, 1.55, -1, 'one'], [19.05, 7.68, 2.5, .5, 1.45, 1, 'one'], [19.65, 7.85, 2.5, .5, 1.8, 1, 'one'], [20.3, 7.68, 2.5, .5, 1.45, 1, 'one'],
    [14.72, 7.42, -4.36, .44, 1.0, -1, 'sash'], [24.07, 4.34, -4.61, .4, 1.0, -1, 'sash'], [15.03, 7.47, 5.12, .42, 1.0, 1, 'sash'], [24.21, 10.65, 4.73, .4, 1.0, 1, 'sash'], [15.06, 4.36, 5.14, .42, 1.2, 1, 'sash'], [23.95, 1.45, 4.74, .5, .95, 1, 'arch'], [24.6, 1.45, 4.72, .5, .95, 1, 'arch']];
  const panes = W.map(([x, y, z, w, h, f, kind]) => { const g = k.card(w, h), a = g.attributes.uv, [u0, u1] = { one: [.02, .235], arch: [.01, .49], sash: [.52, 1] }[kind]; for (let i = 0; i < a.count; i++) a.setX(i, u0 + a.getX(i) * (u1 - u0)); return put(g, { rot: [0, f < 0 ? Math.PI : 0, 0], at: [x, y, z] }); });
  extra.push({ geo: lay(k.merge(panes.map(g => g.index ? g.toNonIndexed() : g))), mat: lamplight(k) });
  return { parts, extra };
}
