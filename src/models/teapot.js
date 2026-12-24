// Treasure: a Brown Betty on a silver tray, with a blue and white cup of builder's tea and a couple of custard creams.
export const meta = {
  id: 'teapot', name: 'Brown Betty teapot',
  about: 'The Brown Betty is made of red Staffordshire clay, which keeps tea hot; its round belly lets the leaves swirl.',
  kind: 'treasure',
  demo: {},
};

const POT = [0, .007, .082], PS = 1.06, CUP = [.052, .007, -.152];
// a shared slot with a little warmth of its own after dark, so the treasure can be seen in the tray; rim adds a cool edge light for black things
const own = {}; const lit = (k, slot, warm, rim = 0) => own[slot] ??= (() => { const a = k.materials()[slot], m = a.clone(); m.name = slot + '-lit'; m.customProgramCacheKey = () => a.customProgramCacheKey() + 'lit' + warm + '/' + rim; m.onBeforeCompile = s => { a.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += uNight * (diffuseColor.rgb * vec3(1., .82, .6) * ${warm.toFixed(3)} + vec3(.55, .7, 1.) * ${rim.toFixed(3)} * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.5));`); }; return m; })();
let mats = null; const T = { value: 0 };

// ---------- materials of its own: treacle glaze, printed china, silver, steam
function materials(k) {
  if (mats) return mats;
  const { THREE, U } = k, phys = o => new THREE.MeshPhysicalMaterial({ vertexColors: true, ...o });
  // Rockingham glaze: runs dark and thick down the belly, breaks to amber where it is thin
  // both glazes mirror a tall sash window over the viewer's shoulder, so they read as wet and glassy wherever they turn
  const PANES = (g, warm) => `#include <emissivemap_fragment>
{ vec3 V = normalize(vViewPosition), R = reflect(-V, normal), D = normalize(vec3(-.5, .62, .6)), X = normalize(cross(vec3(0., 1., 0.), D)), Y = cross(D, X); float f = dot(R, D);
  vec2 q = vec2(dot(R, X), dot(R, Y)) / max(f, .2) / vec2(.4, .56), e = clamp(fwidth(q), vec2(.02), vec2(.6)), a = abs(q); if (f > .2) { vec2 o = 1. - smoothstep(1. - e, 1. + e, a), b = smoothstep(vec2(.07, .05) - e * .5, vec2(.07, .05) + e, a);
    totalEmissiveRadiance += mix(vec3(.95, .98, 1.), vec3(1., .72, .4) * .55, uNight) * o.x * o.y * b.x * b.y * (.72 + .28 * clamp(q.y, -1., 1.)) * ${g}; }
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .82, .6) * ${warm} * uNight; }`;
  const glaze = phys({ roughness: .24, clearcoat: 1, clearcoatRoughness: .035 });
  glaze.onBeforeCompile = s => { s.uniforms.uNight = U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 gP; uniform float uNight; float gh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(gh(i), gh(i + vec2(1., 0.)), f.x), mix(gh(i + vec2(0., 1.)), gh(i + 1.), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ float a = atan(gP.z, gP.x), pool = gn(gP.xy * 26. + gP.z * 21.) * .6 + gn(gP.zy * 60. + gP.x * 47.) * .4, run = gn(vec2(a * 11., gP.y * 9. + pool * 1.5)), fleck = gn(gP.xy * 520. + gP.z * 490.);
  diffuseColor.rgb *= mix(vec3(.78, .7, .64), vec3(1.2, 1.18, 1.1), smoothstep(.2, .8, pool)); diffuseColor.rgb *= 1. + (run - .5) * .5 * smoothstep(.1, .19, gP.y); diffuseColor.rgb *= .96 + fleck * .08;
}`).replace('#include <emissivemap_fragment>', PANES('.8', '.22'));
  };
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; drawChina(c.getContext('2d'));
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const china = phys({ map, roughness: .28, clearcoat: 1, clearcoatRoughness: .04 });
  china.onBeforeCompile = s => { s.uniforms.uNight = U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', PANES('.5', '.16')); };
  const e = document.createElement('canvas'); e.width = e.height = 1024; engrave(e.getContext('2d')); const cut = new THREE.CanvasTexture(e); cut.colorSpace = THREE.SRGBColorSpace; cut.anisotropy = 8;
  const silver = new THREE.MeshStandardMaterial({ vertexColors: true, map: cut, metalness: 1, roughness: .2 });
  silver.onBeforeCompile = s => { s.uniforms.uNight = U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .88, .72) * .13 * uNight;'); // turned metal: the bow-tie of light that swings round a spun tray
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 rT, rV;').replace('#include <project_vertex>', `#include <project_vertex>
vec4 rt = vec4(-position.z, 0., position.x, 0.);
#ifdef USE_INSTANCING
rt = instanceMatrix * rt;
#endif
rT = (modelViewMatrix * rt).xyz; rV = -mvPosition.xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 rT, rV;').replace('#include <color_fragment>', `#include <color_fragment>
{ float h = dot(normalize(rT + vec3(1e-5)), normalize(normalize(rV) + normalize(vec3(-.55, .7, -.45)))), g = 1. - h * h; diffuseColor.rgb *= .6 + .3 * pow(g, 5.) + .75 * pow(g, 60.); }`);
  };
  const tea = phys({ roughness: .12, clearcoat: 1, clearcoatRoughness: .02 }); tea.onBeforeCompile = china.onBeforeCompile;
  const steam = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide }); steam.userData.noShadow = true;
  steam.onBeforeCompile = s => { // cards that turn to the eye about their upright axis; wisps drawn by formula
    s.uniforms.uT = T; s.uniforms.uNight = U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 sU; varying float sK;').replace('#include <project_vertex>', `
sU = uv; sK = normal.x; vec4 ax = vec4(position.x - (uv.x - .5) * normal.y, position.y, position.z, 1.); float wide = (uv.x - .5) * normal.y;
#ifdef USE_INSTANCING
ax = instanceMatrix * ax; wide *= length(instanceMatrix[1].xyz);
#endif
vec4 mvPosition = modelViewMatrix * ax; mvPosition.x += wide * length(modelMatrix[1].xyz); gl_Position = projectionMatrix * mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 sU; varying float sK; uniform float uT, uNight;').replace('#include <color_fragment>', `#include <color_fragment>
{ float y = sU.y, x = (sU.x - .5) * 2., a = 0., t = uT; for (int i = 0; i < 3; i++) { float f = float(i), q = f * 2.1 + sK * 5.;
  float cx = y * (.34 * sin(y * 5.2 - t * 1.5 + q) + .2 * sin(y * 9.7 - t * 2.3 + q * 1.7)) + (f - 1.) * (.16 * y + .3 * step(.5, sK));
  float w = .05 + .2 * y * (.6 + .4 * sin(y * 7. - t * 1.9 + q * 2.3)), d = (x - cx) / w;
  a += exp(-d * d * (d > 0. ? 1. : 3.5)) * (.55 + .45 * sin(y * 6.5 - t * 2.6 + q * 1.3)); }
  a *= smoothstep(0., .08, y) * pow(1. - y, 1.15) * (1. - smoothstep(.75, 1., abs(x))); diffuseColor.rgb = vec3(mix(1., .5, uNight)); diffuseColor.a = clamp(a * .62, 0., .8); }`);
  };
  return mats = { glaze, china, silver, tea, steam };
}

// ---------- the print: top 40% of the canvas wraps the cup (London in cobalt), the round below is the saucer
const W0 = '#f6f5ef', B0 = '#1c3f9c', B1 = '#5d7fc9', B2 = '#a9bde6';
function drawChina(c) {
  c.fillStyle = W0; c.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 3; i++) { c.save(); c.scale(4 / 3, 1); c.translate(i * 512, 0); london(c); c.restore(); }
  // borders of the cup: lattice under the rim, waves at the foot
  c.fillStyle = B0; c.fillRect(0, 0, 2048, 14); c.fillRect(0, 54, 2048, 4);
  for (let i = 0; i < 48; i++) { const x = (i + .5) * 2048 / 48; c.fillStyle = B0; c.beginPath(); c.moveTo(x - 15, 34); c.lineTo(x, 19); c.lineTo(x + 15, 34); c.lineTo(x, 49); c.fill(); c.fillStyle = W0; c.beginPath(); c.ellipse(x, 34, 5, 5, 0, 0, 7); c.fill(); c.fillStyle = B1; for (const y of [22, 46]) { c.beginPath(); c.arc(x + 21, y, 4, 0, 7); c.fill(); } }
  // saucer
  c.save(); c.translate(300, 720); const ring = (r, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); };
  c.fillStyle = W0; c.beginPath(); c.arc(0, 0, 299, 0, 7); c.fill(); ring(284, 16, B0); ring(268, 4, B1); ring(204, 5, B0); ring(192, 2.5, B1);
  for (let i = 0; i < 24; i++) { c.save(); c.rotate(i / 24 * Math.PI * 2); c.translate(0, -236); c.fillStyle = i % 2 ? B0 : B1;
    if (i % 2) { for (let j = 0; j < 5; j++) { c.save(); c.rotate(j / 5 * Math.PI * 2); c.beginPath(); c.ellipse(0, -11, 7, 10, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = W0; c.beginPath(); c.arc(0, 0, 4.5, 0, 7); c.fill(); }
    else { for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 10, -6, 5, 14, s * .7, 0, 7); c.fill(); c.beginPath(); c.ellipse(s * 9, 14, 4, 10, s * -.7, 0, 7); c.fill(); } } c.restore(); }
  c.restore();
}
function engrave(c) { // tray seen from above: fine turned lines, a guilloche band, leaves on the rim
  c.fillStyle = '#f2f1ee'; c.fillRect(0, 0, 1024, 1024); c.translate(512, 512); const ring = (r, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); };
  for (let r = 6; r < 430; r += 5) ring(r, 2, `rgba(60,66,78,${.05 + (r * 7 % 11) * .008})`);
  const I = 'rgba(44,48,60,.42)'; for (const r of [352, 358, 412, 418]) ring(r, 2.5, I);
  for (let q = 0; q < 4; q++) { c.strokeStyle = I; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 720; i++) { const a = i / 360 * Math.PI, R = 385 + Math.sin(a * 24 + q * Math.PI / 2) * 22; i ? c.lineTo(Math.cos(a) * R, Math.sin(a) * R) : c.moveTo(Math.cos(a) * R, Math.sin(a) * R); } c.stroke(); }
  for (let i = 0; i < 48; i++) { c.save(); c.rotate(i / 48 * Math.PI * 2); c.fillStyle = 'rgba(44,48,60,.3)'; c.beginPath(); c.ellipse(0, -462, 4, 17, .35, 0, 7); c.fill(); c.restore(); }
  for (let i = 0; i < 160; i++) { c.save(); c.rotate(i / 160 * Math.PI * 2); c.fillStyle = 'rgba(44,48,60,.45)'; c.fillRect(-3, -512, 6, 15); c.restore(); }
  for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * Math.PI * 2); c.strokeStyle = I; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -60); c.quadraticCurveTo(46, -150, 0, -250); c.quadraticCurveTo(-46, -150, 0, -60); c.moveTo(0, -80); c.lineTo(0, -225); c.stroke(); c.beginPath(); c.arc(0, -268, 7, 0, 7); c.stroke(); c.restore(); } ring(300, 2.5, I); ring(294, 2, I);
}
function london(c) { // 512 wide, ground line at y=322, foot of the cup at y=410
  const G = 322, r = (x, y, w, h, s = B0) => { c.fillStyle = s; c.fillRect(x, y, w, h); }, p = (a, s = B0) => { c.fillStyle = s; c.beginPath(); a.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.fill(); }, o = (x, y, R, s = B0) => { c.fillStyle = s; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); };
  c.translate(0, -32);
  // pale distance and clouds
  for (let i = 0; i < 26; i++) r(i * 20, G - 26 - (i * 37 % 29), 19, 60, B2);
  c.strokeStyle = B1; c.lineWidth = 3; for (const [x, y] of [[92, 128], [336, 122], [432, 140]]) { c.beginPath(); c.arc(x, y, 11, Math.PI, 0); c.arc(x + 19, y - 2, 9, Math.PI * 1.1, 0); c.arc(x + 35, y, 8, Math.PI, 0); c.stroke(); }
  // Elizabeth Tower and Parliament
  r(28, 158, 26, G - 158); p([[24, 158], [58, 158], [49, 136], [33, 136]]); p([[34, 136], [48, 136], [41, 100]]); o(41, 174, 9.5, W0); c.strokeStyle = B0; c.lineWidth = 2; c.beginPath(); c.moveTo(41, 167); c.lineTo(41, 174); c.lineTo(46, 176); c.stroke(); for (const x of [35, 41, 47]) r(x - 1, 192, 2, 100, B2);
  r(54, 270, 72, G - 270); for (let i = 0; i < 7; i++) { r(57 + i * 10, 260, 4, 12); r(58 + i * 10, 280, 4, 26, B2); }
  // the Eye
  c.strokeStyle = B0; c.lineWidth = 4; c.beginPath(); c.arc(182, 236, 58, 0, 7); c.stroke(); c.lineWidth = 1.4; c.strokeStyle = B1; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; c.beginPath(); c.moveTo(182, 236); c.lineTo(182 + Math.cos(a) * 57, 236 + Math.sin(a) * 57); c.stroke(); } for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * Math.PI * 2; o(182 + Math.cos(a) * 64, 236 + Math.sin(a) * 64, 4.5); } p([[178, 236], [186, 236], [208, G], [199, G]]); p([[178, 236], [186, 236], [165, G], [156, G]]); o(182, 236, 7);
  // St Paul's
  r(262, 278, 92, G - 278); r(284, 236, 48, 44); for (let i = 0; i < 6; i++) r(287 + i * 8, 242, 3, 32, B2); c.fillStyle = B0; c.beginPath(); c.ellipse(308, 236, 27, 36, 0, Math.PI, 0); c.fill(); r(302, 186, 12, 16); p([[302, 186], [314, 186], [308, 170]]); r(307, 156, 2.5, 18); r(303, 161, 10, 2.5); for (const x of [262, 340]) { r(x, 250, 14, 30); p([[x, 250], [x + 14, 250], [x + 7, 232]]); } for (let i = 0; i < 9; i++) r(267 + i * 10, 288, 4, 28, B2);
  // Tower Bridge
  for (const x of [396, 456]) { r(x, 198, 24, G - 198); p([[x + 1, 198], [x + 23, 198], [x + 12, 162]]); for (const q of [x - 2, x + 22]) { r(q, 188, 4, 24); p([[q - 1, 188], [q + 5, 188], [q + 2, 174]]); } for (const y of [212, 236, 260]) { r(x + 6, y, 4, 13, W0); r(x + 14, y, 4, 13, W0); } } r(418, 214, 40, 5); r(418, 224, 40, 4); r(376, 292, 136, 7); c.strokeStyle = B0; c.lineWidth = 4; c.beginPath(); c.moveTo(370, 288); c.quadraticCurveTo(384, 268, 397, 214); c.moveTo(479, 214); c.quadraticCurveTo(492, 268, 510, 288); c.stroke();
  // the river
  r(0, G, 512, 7); c.lineWidth = 4; for (let j = 0; j < 4; j++) { c.strokeStyle = [B0, B1, B1, B2][j]; c.beginPath(); for (let x = 0; x <= 512; x += 4) { const y = G + 20 + j * 15 + Math.sin(x / 512 * Math.PI * 2 * (16 - j * 3)) * 4; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } r(0, 398, 512, 50);
}

export function build(k, detail) {
  const { THREE } = k, far = detail > 0, m = materials(k), hexa = h => new THREE.Color(h);
  const DARK = hexa(0x34130a), MID = hexa(0x76300f), AMBER = hexa(0xb4621f), CLAY = hexa(0xa8573a);
  const curve = (pts, n) => new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getSpacedPoints(n).map(p => [Math.max(p.x, 0), p.y]);
  // tapered tube along a path in the xy plane: pts [x, y, in-plane radius, z radius]
  const sweep = (pts, n, seg, hex, caps = true, end = null) => {
    const C = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0))), rows = [], at = (t, i) => { const f = t * (pts.length - 1), a = Math.min(pts.length - 2, Math.floor(f)); return k.lerp(pts[a][i], pts[a + 1][i], f - a); };
    for (let i = 0; i <= n; i++) { const t = i / n, P = C.getPoint(t), d = i === n && end ? { x: end[0], y: end[1] } : C.getTangent(t), r = at(t, 2), rz = at(t, 3); rows.push(Array.from({ length: seg }, (_, j) => { const a = j / seg * Math.PI * 2; return [P.x - d.y * Math.cos(a) * r, P.y + d.x * Math.cos(a) * r, Math.sin(a) * rz]; })); }
    const mid = r => { const c = [0, 0, 0]; for (const q of r) for (let i = 0; i < 3; i++) c[i] += q[i] / seg; return r.map(() => c); }; if (caps) { rows.unshift(mid(rows[0])); rows.push(mid(rows[rows.length - 1])); }
    return k.skin(rows, hex, { closeU: true });
  };
  const S = far ? 12 : 32;

  // ----- the pot, modelled about its own axis (joint keeps the glaze's runs centred)
  const body = k.lathe([[0, .003], [.062, .002], [.068, 0], [.072, .004], ...curve([[.073, .011], [.098, .03], [.121, .066], [.126, .1], [.117, .14], [.093, .172], [.071, .187]], far ? 5 : 10), [.069, .1925], [.0635, .1925], [.062, .186]], 0xffffff, S);
  k.shade(body, (x, y, z, c) => { if (y < .0095) c.copy(CLAY); else { c.copy(DARK).lerp(MID, k.clamp((y - .01) / .09, 0, 1)).lerp(AMBER, k.clamp((y - .14) / .055, 0, 1) ** 1.6 * .75); if (y > .188) c.copy(AMBER); } });
  const sp = [[.088, .058, .046, .042], [.128, .074, .036, .034], [.156, .106, .0262, .0255], [.171, .143, .0208, .0205], [.186, .176, .0185, .018], [.2, .1945, .0195, .019]], tint = (x, y, z, c) => c.copy(DARK).lerp(MID, k.clamp((y - .05) / .07, 0, 1)).lerp(AMBER, k.clamp((y - .165) / .035, 0, 1) * .6), tip = { d: [.605, .796], rings: (l, n) => l.map(([q, o]) => Array.from({ length: n }, (_, j) => { const a = j / n * Math.PI * 2, u = Math.cos(a) * .0195 * q; return [.2 + .605 * o - .796 * u, .1945 + .796 * o + .605 * u, Math.sin(a) * .019 * q]; })) };
  const sn = far ? 6 : 12, spout = k.shade(sweep(sp, far ? 5 : 10, sn, 0xffffff, false, tip.d), tint), hole = [k.skin(tip.rings([[1, 0], [.97, .0022], [.88, .0028], [.8, .0005]], sn), 0xa9561c, { closeU: true }), k.skin(tip.rings([[.8, .0005], [.7, -.012], [0, -.013]], sn), 0x1c0a05, { closeU: true })];
  const handle = k.shade(sweep([[-.062, .142, .021, .023], [-.1, .1655, .0175, .0205], [-.13, .1795, .0125, .0155], [-.172, .181, .0105, .0145], [-.203, .152, .0105, .0145], [-.203, .11, .0105, .0145], [-.178, .073, .011, .0145], [-.142, .053, .0125, .0155], [-.112, .049, .0165, .0195], [-.07, .052, .02, .023]], far ? 7 : 18, far ? 4 : 8, 0xffffff), (x, y, z, c) => { c.copy(MID); const edge = k.clamp((Math.abs(z) - .008) / .007, 0, 1); c.lerp(DARK, k.clamp((.09 - y) / .05, 0, 1) * .6).lerp(AMBER, edge * .4 + k.clamp((y - .17) / .02, 0, 1) * .4); });
  const lid = k.lathe([[.0615, -.003], [.0625, 0], [.0615, .003], ...curve([[.058, .005], [.045, .0135], [.026, .0195], [.0125, .0225]], far ? 2 : 4), [.0095, .0265], ...curve([[.0105, .0315], [.0172, .038], [.0165, .0465], [.009, .0515], [0, .0525]], far ? 3 : 5)], 0xffffff, far ? 9 : 24);
  k.shade(lid, (x, y, z, c) => { const r = Math.hypot(x, z); c.copy(MID).lerp(DARK, k.clamp(1 - Math.abs(y - .025) / .006, 0, 1) * .8).lerp(AMBER, y < .004 ? .5 : k.clamp((y - .036) / .012, 0, 1) * .5 + (r > .05 ? .4 : 0)); });

  // ----- cup and saucer, one printed sheet
  const uv = (g, f) => { if (!g.attributes.uv) k.merge([g]); const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, ...f(u.getX(i), u.getY(i), p.getX(i), p.getZ(i))); return g; }, blank = g => uv(g, () => [.9, .3]), cobalt = g => uv(g, () => [.7, 1 - 397 / 1024]);
  const by = .0085, cs = far ? 10 : 30;
  const wall = uv(k.lathe(curve([[.031, by + .006], [.049, by + .0145], [.0595, by + .034], [.0625, by + .058], [.067, by + .082]], far ? 4 : 6), 0xffffff, cs), (u, v) => [u, 1 - (1 - v) * 410 / 1024]);
  const inner = blank(k.lathe([[.067, by + .082], [.066, by + .0833], [.0648, by + .082], [.0605, by + .06], [.0595, by + .052]], 0xffffff, cs)), foot = cobalt(k.lathe([[.0285, by - .002], [.0295, by + .003], [.031, by + .006]], 0xffffff, far ? 10 : 20));
  const saucer = uv(k.lathe([[.045, 0], [.05, .003], [.1, .0155], [.1025, .0175], [.1005, .0185], [.075, .0125], [.054, .0075], [.036, .0065], [0, .0065]], 0xffffff, cs), (u, v, x, z) => [(300 + x / .1025 * 292) / 2048, 1 - (720 + z / .1025 * 292) / 1024]);
  const ear = cobalt(sweep([[.0668, .0815, .0042, .006], [.081, .087, .0042, .0062], [.097, .074, .004, .006], [.092, .052, .004, .006], [.075, .037, .0042, .006], [.054, .034, .005, .006]], far ? 6 : 12, far ? 4 : 7, 0xffffff));
  const cup = k.put([wall, inner, foot, ear], { rot: [0, .75, 0] });
  const china = k.put(k.merge([...cup, saucer]), { at: CUP });
  const tea = k.shade(k.put(new THREE.CircleGeometry(.0605, far ? 14 : 30).toNonIndexed(), { rot: [-Math.PI / 2, 0, 0], at: [CUP[0], CUP[1] + by + .057, CUP[2]] }).setAttribute('color', new THREE.BufferAttribute(new Float32Array((far ? 14 : 30) * 9).fill(1), 3)), (x, y, z, c) => c.set(Math.hypot(x - CUP[0], z - CUP[2]) > .052 ? 0x7d4a22 : 0xa9713f));

  // ----- tray, spoon, custard creams
  const flat = (g, f) => uv(g, f || ((u, v, x, z) => [.5 + x / .6, .5 - z / .6]));
  const tray = flat(k.lathe([[0, 0], [.255, 0], [.283, .013], [.3, .018], [.297, .0225], [.29, .02], [.281, .0175], [.258, .0068], [.247, .006], [0, .006]], 0xdedfe0, far ? 18 : 40));
  { const p = tray.attributes.position, n = tray.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < .25 && p.getY(i) > .005) { const h = Math.hypot(x * .8, 1, z * .8); n.setXYZ(i, -x * .8 / h, 1 / h, -z * .8 / h); } } } // spun very slightly hollow, so it catches a gradient of sky
  const silver = [tray], bake = [];
  if (!far) {
    const bowl = k.put(k.lathe([[0, -.004], [.0105, .001], [.0095, .0014], [.006, -.001], [0, -.0022]], 0xe2ad3f, 10), { scale: [1.5, 1, 1], at: [-.03, .004, 0] }), stem = sweep([[-.017, .0045, .0012, .0026], [.004, .0085, .0014, .002], [.028, .008, .0013, .0024], [.044, .006, .0013, .0052], [.052, .0055, .001, .0035]], 8, 6, 0xe2ad3f);
    silver.push(...k.put([bowl, stem], { rot: [0, .12, 0], at: [CUP[0] - .004, CUP[1] + .0125, CUP[2] - .0715] }).map(g => flat(g, () => [.5, .5])));
    const slab = (y, hex) => { const o = q => { const w = .031 * q, h = .023 * q, c = .005, l = []; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i < 3; i++) { const a = (a0 + i / 2) * Math.PI / 2; l.push([sx * (w - c) + Math.cos(a) * c, sz * (h - c) + Math.sin(a) * c]); } return l.reverse(); }, R = [[1, 0], [1, .0055], [.94, .0075], [0, .0078]]; return k.skin(R.map(([q, h]) => o(q).map(([x, z]) => q ? [x, y + h, z] : [0, y + h, 0])), hex, { closeU: true }); };
    const bis = (at, ry) => { const L = [slab(0, 0xd09a52), k.box(.055, .006, .039, 0xf6e6b4, 0, .0105, 0), slab(.0135, 0xdba75f), k.put(k.spire(.0085, 0, .002, 0xb87d38), { at: [0, .0205, 0], scale: [1.7, 1, 1] })]; for (const s of [-1, 1]) for (const q of [-1, 1]) L.push(k.box(.017, .002, .0026, 0xb87d38, s * .018, .021, q * .0125, 0, s * q * .6)); return k.put(L, { at, rot: [0, ry, 0] }); };
    bake.push(bis([-.142, .0065, -.158], .5), bis([-.152, .0275, -.15], 1.1));
  }

  // ----- steam: x of the normal is a seed, y the width of the card
  const wisp = (x, y, z, w, h, seed) => { const g = k.card(w, h, x, y + h / 2, z), n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, seed, w, 0); return g; };
  const steam = k.merge([wisp(POT[0] + .2 * PS, POT[1] + .194 * PS, POT[2], .13, .2, .2), wisp(CUP[0], CUP[1] + .069, CUP[2], .15, .17, .75)]);
  return {
    extra: [bake.length && { geo: k.merge(bake.flat()), mat: lit(k, 'matte', .25) }, { geo: china, mat: m.china }, { geo: tea, mat: m.tea }, { geo: k.merge(silver), mat: m.silver }, { geo: steam, mat: m.steam }],
    joints: {
      pot: { at: POT, extra: [{ geo: k.put(k.merge([body, spout, ...hole, handle]), { scale: PS }), mat: m.glaze }] },
      lid: { at: [POT[0], POT[1] + .1925 * PS, POT[2]], extra: [{ geo: k.put(lid, { scale: PS }), mat: m.glaze }] },
    },
    animate(J, t) { // the kettle was properly hot: now and then the lid rattles
      T.value = t; const b = Math.max(0, Math.sin(t * 1.3)) ** 6; J.lid.position.y = POT[1] + (.1925 + .0035 * b * Math.abs(Math.sin(t * 17))) * PS; J.lid.rotation.set(Math.sin(t * 19) * .035 * b, 0, Math.cos(t * 23) * .035 * b);
    },
  };
}
