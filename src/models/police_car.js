import { plate as regPlate } from './_car.js';
// Metropolitan-style area car: an estate (openly licensed body, see credits) in Battenburg livery, with crew, light bar and strobes.
// The livery is projected on the bodywork by the paint shader, so it follows every curve and skips glass, trim and handles.
export const meta = {
  id: 'police_car', name: 'Police car',
  about: 'The blue and yellow squares are called Battenburg markings, after the chequered cake; they are made to be seen from 500 metres.',
  kind: 'vehicle', demo: { siren: 1, speed: 0, brake: 0, roll: .3 },
};
const YEL = '#dbe616', BLU = '#0a3aa6', RED = '#c9151b';
let liv, mats = {};

function livery(k) { // one 2048 sheet: left side, right side, plan view, tail
  if (liv) return liv;
  const c = document.createElement('canvas'); c.width = c.height = 2048; const x = c.getContext('2d'), S = 2048 / 4.7;
  x.fillStyle = '#fff'; x.fillRect(0, 0, 2048, 2048); x.textAlign = 'center'; x.textBaseline = 'middle';
  const word = (t, px, py, w, h, col) => { x.save(); x.translate(px, py); x.font = `700 200px ${k.FONT}`; const m = x.measureText(t), asc = m.actualBoundingBoxAscent, des = m.actualBoundingBoxDescent; x.scale(w / m.width, h / (asc + des)); x.fillStyle = col; x.fillText(t, 0, (asc - des) / 2); x.restore(); };
  for (const s of [0, 1]) { // x along the car
    const X = z => (s ? 2.35 - z : z + 2.35) * S, Y = y => s * 448 + (1.28 - y) / 1.03 * 448, W = .36, y0 = .455, ym = .655, y1 = .855;
    const rect = (za, zb, ya, yb, col) => { x.fillStyle = col; const a = X(za), b = X(zb); x.fillRect(Math.min(a, b), Y(yb), Math.abs(b - a), Y(ya) - Y(yb)); };
    for (let i = 0; i < 11; i++) { if (i > 2 && i < 6) continue; const z = -2.06 + i * W; rect(z, z + W, ym, y1, i % 2 ? YEL : BLU); rect(z, z + W, y0, ym, i % 2 ? BLU : YEL); }
    rect(-2.06 + 3 * W, -2.06 + 6 * W, y0, y1, BLU); word('POLICE', X(-2.06 + 4.5 * W), Y((y0 + y1) / 2 - .025), .9 * S, .21 * 435, '#ffffff');
  }
  const plan = (t, cx, cz, w, h, col, front) => { const q = 768 / 1.8, r = front ? -1 : 1; x.save(); x.setTransform(0, r * q / 100, r * S / 100, 0, (cz + 2.35) * S, 896 + (cx + .9) * q); word(t, 0, 0, w * 100, h * 100, col); x.restore(); };
  plan('POLICE', 0, -1.62, 1.0, .25, BLU, true); plan('E27', 0, .92, .92, .56, '#14161a', false);
  // tail: red and yellow chevrons
  x.save(); x.beginPath(); x.rect(0, 1664, 900, 384); x.clip(); const q = 900 / 1.9, P = (a, y) => [(a + .95) * q, 1664 + (1.1 - y) / .811 * 384];
  x.fillStyle = YEL; x.fillRect(0, 1664, 900, 384); x.fillStyle = RED; for (let i = -8; i < 12; i += 2) for (const s of [-1, 1]) { const y = i * .13, H = .13; x.beginPath(); [[0, y + .95], [0, y + H + .95], [s * 1, y + H - .05], [s * 1, y - .05]].forEach((p, j) => x[j ? 'lineTo' : 'moveTo'](...P(...p))); x.fill(); }
  x.restore(); x.fillStyle = '#fff'; x.fillRect(0, P(0, .5)[1], 900, 200); word('POLICE', ...P(0, .452), .62 * q, .085 / .811 * 384, BLU);
  const t = new k.THREE.CanvasTexture(c); t.colorSpace = k.THREE.SRGBColorSpace; t.anisotropy = 8; return liv = { value: t };
}
function paintMat(k, map) {
  const id = map ? 'near' : 'far'; if (mats[id]) return mats[id];
  const T = k.THREE, m = new T.MeshPhysicalMaterial({ map: map || null, roughness: .3, metalness: 0, clearcoat: .8, clearcoatRoughness: .07, side: map ? T.DoubleSide : T.FrontSide, vertexColors: !map }), L = livery(k);
  m.name = 'police paint ' + id;
  m.onBeforeCompile = s => {
    s.uniforms.tLiv = L; s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 qP, qN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nqP = position; qN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 qP, qN; uniform sampler2D tLiv; uniform float uNight; float qPaint; vec3 qLiv;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 c = diffuseColor.rgb, n = normalize(qN), g = vec3(1.); float lum = max(c.b, 1e-4);
        ${map ? 'qPaint = smoothstep(.22, .42, (c.b - c.r) / lum); float ao = clamp(lum / .36, 0., 1.);' : 'qPaint = step(.5, c.r); float ao = .88;'}
        float R = step(0., n.x);
        vec2 us = vec2((mix(qP.z, -qP.z, R) + 2.35) / 4.7, 1. - (R * 448. + clamp((1.28 - qP.y) / 1.03, .01, .99) * 448.) / 2048.);
        vec2 ut = vec2((qP.z + 2.35) / 4.7, 1. - (896. + clamp((qP.x + .9) / 1.8, .01, .99) * 768.) / 2048.);
        vec2 ur = vec2((qP.x + .95) / 1.9 * 900. / 2048., 1. - (1664. + clamp((1.1 - qP.y) / .811, .01, .99) * 384.) / 2048.);
        vec3 cs = texture2D(tLiv, us).rgb, ct = texture2D(tLiv, ut).rgb, cr = texture2D(tLiv, ur).rgb;
        if (abs(n.x) > .6) g = cs; else if (n.y > .6) g = ct; else if (n.z > .45 && qP.z > 1.9 && qP.y > .33) g = cr;
        qLiv = g; vec3 white = vec3(.80, .815, .83) * g;
        diffuseColor.rgb = mix(c * .8 + .004, white * mix(.16, 1., pow(ao, .8)), qPaint);
        ${map ? 'if (!gl_FrontFacing) { diffuseColor.rgb = vec3(.022, .023, .026); qPaint = 0.; }' : ''} }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(.62, .3, qPaint);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= qPaint;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float sat = max(qLiv.r, max(qLiv.g, qLiv.b)) - min(qLiv.r, min(qLiv.g, qLiv.b)); totalEmissiveRadiance += qLiv * qPaint * smoothstep(.2, .6, sat) * mix(.03, .06, uNight); }');
  };
  m.customProgramCacheKey = () => 'police-paint-' + id; return mats[id] = m;
}
function glassMat(k) { if (mats.glass) return mats.glass; const m = new k.THREE.MeshPhysicalMaterial({ color: 0x05080a, roughness: .04, metalness: 0, transparent: true, opacity: .74, depthWrite: false, clearcoat: 1, clearcoatRoughness: .03 }); m.name = 'police glass'; m.userData.noShadow = true; return mats.glass = k.reflective(m); }
function lampMat(k, src) { if (mats.lamp) return mats.lamp; const m = src.clone(); m.name = 'police lamps'; m.alphaTest = 0; m.roughness = .16; m.userData.noShadow = true; m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float qZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nqZ = position.z;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; varying float qZ;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 c = diffuseColor.rgb; float amber = step(c.r * .12, c.g) * step(c.b * 2.2, c.g); totalEmissiveRadiance += c * mix(vec3(.12), vec3(2.4, 2.3, 2.1), uNight) * (1. - amber * .9) * (1. - step(0., qZ) * step(c.r * .5, c.g) * .97); }'); }; m.customProgramCacheKey = () => 'police-lamp'; return mats.lamp = m; }
function haloMat(k) { // soft blue bloom round each flash, stronger after dark
  if (mats.halo) return mats.halo; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(120,160,255,1)'); g.addColorStop(.12, 'rgba(50,95,255,.6)'); g.addColorStop(.4, 'rgba(20,50,255,.17)'); g.addColorStop(1, 'rgba(0,20,255,0)'); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new k.THREE.CanvasTexture(c); t.colorSpace = k.THREE.SRGBColorSpace; const m = new k.THREE.MeshBasicMaterial({ map: t, transparent: true, blending: k.THREE.AdditiveBlending, depthWrite: false, vertexColors: true, fog: false }); m.name = 'police halo'; m.userData.noShadow = true;
  m.onBeforeCompile = s => { s.uniforms.uNight = k.U.uNight; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= mix(.45, 1.15, uNight);'); }; m.customProgramCacheKey = () => 'police-halo'; return mats.halo = m;
}
const plates = (k, geo) => k.decal(geo, 512, 256, (c, w, h) => { for (const b of [0, 1]) { c.save(); c.translate(0, b * 128); c.scale(1, 128 / 111); regPlate(c, 'LX25 PCB', 0, 0, w / 520, b); c.restore(); } }, { key: 'police-plates', rough: .35 });
const uvRow = (g, row) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, (1 - row + u.getY(i)) / 2); return g; };

// the flashing lamps: left and right half share the job. y = top of the roof bar
function flash(k, s, detail) {
  const B = 0x2f62ff, W = 0xa9c4ff, p = [], y = 1.505, cy = -.9, bz = .04, h = [];
  if (detail) p.push(k.box(.52, .078, .3, B, s * .31, y + cy, bz));
  else {
    for (let i = 0; i < 4; i++) for (const f of [-1, 1]) { p.push(k.box(.108, .046, .012, B, s * (.07 + i * .122), y + cy, bz + f * .151)); for (let j = 0; j < 3; j++) p.push(k.box(.018, .018, .004, 0xffffff, s * (.07 + i * .122) + (j - 1) * .034, y + cy, bz + f * .158)); }
    p.push(k.box(.012, .046, .2, B, s * .578, y + cy, bz), k.box(.46, .006, .16, B, s * .29, y + cy + .04, bz));
    for (const [x, yy, z] of [[.17, .60, -2.247], [.3, 1.0, 2.197]]) p.push(k.box(.13, .034, .02, B, s * x, yy + cy, z), k.box(.09, .012, .004, W, s * x, yy + cy, z + Math.sign(z) * .011));
  }
  const c = (w, hh, x, yy, z, ry, rx = 0) => h.push(k.paint(new k.THREE.PlaneGeometry(w, hh), 0xffffff, x, yy, z, rx, ry));
  c(1.5, .95, s * .3, y + cy, bz - .17, Math.PI); c(1.5, .95, s * .3, y + cy, bz + .17, 0); c(.9, .8, s * .62, y + cy, bz, s * Math.PI / 2);
  if (!detail) { c(.55, .4, s * .17, .60 + cy, -2.32, Math.PI); c(2.5, 5.6, s * 1.25, .035 + cy, 0, 0, -Math.PI / 2); const P = h.at(-1).attributes, n = P.position; for (let i = 0; i < n.count; i++) P.uv.setX(i, .5 + s * n.getX(i) / 5); }
  for (const g of h) if (g.attributes.position.getY(0) < -.8) { const a = g.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, .8, .8, .8); }
  return { at: [0, .9, 0], parts: { signal: p }, extra: [{ geo: k.merge(h), mat: haloMat(k) }] };
}
function animate(J, t, s) {
  const c = ((t % .84) + .84) % .84, on = (a) => c > a && c < a + .11 || c > a + .19 && c < a + .3; // a double pulse each side, in turn
  J.blueL.scale.setScalar(s.siren && on(0) ? 1 : 1e-4); J.blueR.scale.setScalar(s.siren && on(.42) ? 1 : 1e-4); J.brake.scale.setScalar((s.brake ?? 0) > .5 ? 1 : 1e-4);
  if (J.front) { J.front.rotation.x = -(s.roll ?? 0); J.rear.rotation.x = -(s.roll ?? 0); }
}

function far(k) {
  const { box } = k, W = 0xffffff, G = 0x0c1114;
  const sec = (z, w, lo, top) => [[-w * .92, lo, z], [-w, .45, z], [-w, .84, z], [-w * .9, top, z], [0, top + .02, z], [w * .9, top, z], [w, .84, z], [w, .45, z], [w * .92, lo, z]].reverse();
  const rows = [sec(-2.3, .5, .3, .7), sec(-2.12, .76, .24, .82), sec(-1.1, .88, .22, .98), sec(.4, .88, .22, .97), sec(1.6, .87, .24, .97), sec(2.27, .72, .32, .97)], cap = i => rows[i].map(() => [0, .6, rows[i][0][2]]);
  const body = k.skin([cap(0), ...rows, cap(5)], W, { closeU: true, smooth: false }), quad = (a, b, c, d, h) => k.skin([[a, b], [d, c]], h, { smooth: false });
  const lo = [[-.76, -1.08], [.76, -1.08], [.78, 2.24], [-.78, 2.24]].map(([x, z]) => [x, .95, z]), hi = [[-.6, -.34], [.6, -.34], [.62, 1.78], [-.62, 1.78]].map(([x, z]) => [x, 1.4, z]);
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), cab = [quad(hi[3], hi[2], hi[1], hi[0], W)], win = [];
  const pane = (a, b, u0, u1, n) => { const q = (u, v) => mix(mix(lo[a], lo[b], u), mix(hi[a], hi[b], u), v).map((c, i) => c + n[i]); win.push(quad(q(u0, .06), q(u1, .06), q(u1, .9), q(u0, .9), G)); };
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; cab.push(quad(lo[j], lo[i], hi[i], hi[j], W)); }
  pane(1, 0, .05, .95, [0, .01, -.012]); pane(3, 2, .06, .94, [0, .008, .014]); for (const [u0, u1] of [[.1, .4], [.43, .68], [.71, .95]]) { pane(2, 1, 1 - u1, 1 - u0, [.014, .004, 0]); pane(0, 3, u0, u1, [-.014, .004, 0]); }
  const dark = []; for (const x of [-.75, .75]) for (const z of [-1.41, 1.37]) dark.push(k.cyl(.37, .37, .262, 0x0b0c0d, 12, x, .34, z, 0, 0, Math.PI / 2), k.cyl(.32, .32, .27, 0x17181a, 12, x, .32, z, 0, 0, Math.PI / 2), k.cyl(.2, .2, .282, 0x6b6f72, 7, x, .32, z, 0, 0, Math.PI / 2));
  const S = [-1, 1], at = (w, h, d, hex, x, y, z) => S.map(s => box(w, h, d, hex, s * x, y, z));
  return {
    parts: { matte: [...dark, box(1.16, .04, .32, 0x10131a, 0, 1.46, .04), box(.62, .16, .04, 0x2c2f32, 0, .68, -2.3), box(1.24, .15, .12, 0x101214, 0, .46, -2.26), ...at(.05, .1, 2.0, 0x15171a, .885, .26, 0), ...at(.16, .11, .1, 0x101214, .95, 1.0, -.62)], paint: box(1.15, .07, .29, 0x0c2c8e, 0, 1.505, .04), glass: win,
      glow: [...at(.28, .13, .12, 0xf4f1e6, .53, .68, -2.25), ...at(.17, .2, .06, 0x9c0f12, .62, .7, 2.255)] },
    extra: [{ geo: k.merge([body, ...cab]), mat: paintMat(k, null) }],
    joints: { blueL: flash(k, -1, 1), blueR: flash(k, 1, 1), brake: { at: [0, .9, 2.0], parts: { signal: at(.17, .12, .02, 0xb80402, .62, -.24, .29) } } }, animate,
  };
}

export async function build(k, detail) {
  if (detail) return far(k);
  const { box, rbox, cyl, THREE: T } = k, scan = await k.scan('police_car'), part = r => scan.find(p => r.test(p.tag)), body = part(/^Body/), glass = part(/^Glass/), lamps = part(/^Optics/), wheel = part(/^Wheel/);
  // wheels: split the maker's four into two axles that turn
  const axle = (sg, z0) => { const g = wheel.geo.clone(), P = g.attributes.position, ix = g.index, o = []; for (let i = 0; i < ix.count; i += 3) if (P.getZ(ix.getX(i)) * sg > 0) o.push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)); g.setIndex(o); const f = g.toNonIndexed(); f.translate(0, -.321, -z0); return f; };
  const wm = mats.wheel ??= (() => { const m = wheel.mat.clone(); m.alphaTest = 0; m.color.set(0xffffff); m.roughness = .55; m.metalness = .25; m.name = 'police wheels'; return m; })();
  const blk = 0x111315, matte = [], paint = [], metal = [], cloth = [], crew = { flesh: [], cloth, matte };
  // roof bar: black tray, blue-tinted dome in segments, feet
  const y = 1.505, bz = .04;
  matte.push(box(1.18, .03, .33, 0x15171a, 0, y - .044, bz)); for (const s of [-1, 1]) matte.push(box(.07, .07, .2, 0x15171a, s * .5, y - .09, bz));
  paint.push(rbox(1.15, .062, .295, .022, 0x0c2c8e, 0, y, bz), box(1.1, .012, .24, 0x173ca8, 0, y + .034, bz)); for (const x of [-.44, -.32, -.2, 0, .2, .32, .44]) matte.push(box(.006, .064, .3, 0x0a1022, x, y, bz));
  // aerials, washer jets
  matte.push(cyl(.02, .03, .03, blk, 10, 0, 1.44, 1.5), k.rod([0, 1.44, 1.5], [0, 1.86, 1.72], .005, blk, .003, 5), cyl(.045, .05, .035, blk, 12, .32, 1.43, .6));
  // strobe housings in the grille and behind the rear glass
  for (const s of [-1, 1]) matte.push(box(.15, .05, .03, 0x0b1230, s * .17, .60, -2.232), box(.15, .05, .03, 0x0b1230, s * .3, 1.0, 2.182));
  // cabin
  const seat = 0x1c1e22; matte.push(box(1.42, .1, .5, 0x17191c, 0, .9, -.72), box(1.4, .06, 2.6, 0x15171a, 0, .58, .75), box(1.3, .5, .14, seat, 0, .92, 1.12));
  for (const s of [-1, 1]) { const x = s * .36; matte.push(box(.44, .62, .12, seat, x, .88, .26, -.16), box(.24, .15, .08, seat, x, 1.24, .32, -.1));
    const yel = 0xc9d71a, skin = s > 0 ? 0xc98f68 : 0x8d5a3b; // an officer each side: hi-vis body, dark shirt, flat cap with a chequered band
    const cop = k.crew(k, { head: [x, 1.18, .09], low: .62, wheel: s > 0 ? [x, 1.0, -.42, .15] : null, coat: yel, shirt: 0x1a1e26, skin, hair: 0x1d1713, hat: 'cap', hatHex: 0x10141c }); for (const n in cop) crew[n].push(...cop[n]); cloth.push(box(.39, .035, .275, 0xd8dbdc, x, .86, .145));
    matte.push(k.lathe([[.101, 0], [.102, .03]], 0xdfe3e6, 16).scale(.95, 1, 1.17).translate(x, 1.222, .09)); }
  matte.push(box(.5, .1, .05, blk, 0, .40, -2.287), box(.5, .1, .04, blk, 0, .78, 2.264));
  // the scanned estate was left-hand drive: carry its steering wheel and column over to the British side
  const rhd = () => { const g = body.geo.clone(), P = g.attributes.position, N = g.attributes.normal, ix = g.index, moved = new Set(), inside = i => { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); return x > -.6 && x < -.1 && y > .83 && y < 1.09 && z > -.84 && z < -.42; };
    for (let i = 0; i < ix.count; i += 3) { const v = [0, 1, 2].map(j => ix.getX(i + j)); if (!v.every(inside)) continue; v.forEach(a => moved.add(a)); ix.setX(i + 1, v[2]); ix.setX(i + 2, v[1]); }
    for (const a of moved) { P.setX(a, -P.getX(a)); N.setX(a, -N.getX(a)); } return g; };
  const redLens = () => { // the red part of the tail lamps again, a hair proud, to light under braking
    const P = lamps.geo.attributes.position, N = lamps.geo.attributes.normal, ix = lamps.geo.index, o = [], n = []; for (let i = 0; i < ix.count; i += 3) { const v = [0, 1, 2].map(j => ix.getX(i + j)); if (v.some(a => P.getZ(a) < 1.9) || v.reduce((t, a) => t + P.getY(a), 0) > .715 * 3) continue; for (const a of v) { o.push(P.getX(a) + N.getX(a) * .005, P.getY(a) - .9, P.getZ(a) + N.getZ(a) * .005 - 2); n.push(N.getX(a), N.getY(a), N.getZ(a)); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return k.paint(g, 0xb80402); };
  const pl = [uvRow(k.card(.52, .111, 0, .40, -2.313, 0, Math.PI), 0), uvRow(k.card(.52, .111, 0, .78, 2.285), 1)];
  return {
    parts: { matte, paint, cloth, flesh: crew.flesh }, extra: [{ geo: rhd(), mat: paintMat(k, body.mat.map) }, { geo: glass.geo, mat: glassMat(k) }, { geo: lamps.geo, mat: lampMat(k, lamps.mat) }, plates(k, k.merge(pl))],
    joints: {
      front: { at: [0, .321, -1.408], extra: [{ geo: axle(-1, -1.408), mat: wm }] }, rear: { at: [0, .321, 1.368], extra: [{ geo: axle(1, 1.368), mat: wm }] },
      blueL: flash(k, -1, 0), blueR: flash(k, 1, 0),
      brake: { at: [0, .9, 2.0], parts: { signal: [box(.36, .018, .012, 0xb80402, 0, .425, -.142), redLens()] } },
    }, animate,
  };
}
