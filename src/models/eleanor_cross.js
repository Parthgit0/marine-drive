// The Eleanor Cross on the Charing Cross station forecourt: a scan in two pieces (the lowest stage is one clean half, used twice), with modelled lamps, setts and finial.
const YAW = .853, COS = Math.cos(YAW), SIN = Math.sin(YAW), turn = ([x, z]) => [x * COS + z * SIN, z * COS - x * SIN]; // square to the station front
const LAMP = 2.24, PAVE = 2.72, corners = r => [[-r, -r], [r, -r], [r, r], [-r, r]];
export const meta = {
  id: 'eleanor_cross', name: 'Queen Eleanor Memorial Cross', kind: 'landmark',
  about: 'A Victorian replacement for the cross Edward I raised to Queen Eleanor nearby; distances from London are measured from the old site.',
  at: [51.50844, -0.12529], replaces: [],
  solid: [Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4; return turn([Math.cos(a) * 2.6, Math.sin(a) * 2.6]); }), ...corners(LAMP).map(c => corners(.2).map(d => turn([c[0] + d[0], c[1] + d[1]])))],
};

const skins = new Map(); // scanned stone, softly lit from the forecourt after dark
const lit = (k, list) => list.map(p => {
  let m = skins.get(p.mat); if (!m) {
    m = p.mat.clone(); m.side = k.THREE.DoubleSide; m.shadowSide = k.THREE.BackSide; m.roughness = .9; m.name = 'eleanor stone';
    m.onBeforeCompile = s => {
      s.uniforms.uNight = k.U.uNight;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 eY;').replace('#include <begin_vertex>', '#include <begin_vertex>\neY = vec2(position.y, normal.y);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 eY; uniform float uNight;').replace('#include <map_fragment>', `#include <map_fragment>
{ float l = max(dot(diffuseColor.rgb, vec3(.3, .59, .11)), .001), w = 1. - smoothstep(.86, 1.02, eY.x); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.07, .99, .86) * .2 * pow(l / .2, .55), w * .85); }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .76, .48) * uNight * (.07 + .34 * exp(-pow((eY.x - 3.2) * .24, 2.))) * (.7 - .4 * eY.y);');
    }; m.customProgramCacheKey = () => 'eleanor'; skins.set(p.mat, m);
  } return { ...p, mat: m };
});

function lamp(k) { // cast-iron post with a ribbed globe, 3.3 m
  const B = 0x15181a, ring = (R, r, ...at) => k.paint(new k.THREE.TorusGeometry(R, r, 5, 22), B, ...at), iron = [
    k.box(.34, .07, .34, B, 0, .035), k.lathe([[.15, .07], [.155, .2], [.12, .25], [.11, .5], [.13, .54], [.13, .6], [.075, .68], [.06, .74]], B, 8),
    k.lathe([[.052, .74], [.046, 1.5], [.062, 1.52], [.062, 1.57], [.042, 1.6], [.034, 2.3], [.055, 2.33], [.055, 2.37], [.03, 2.42], [.05, 2.48], [.13, 2.55], [.15, 2.6], [.13, 2.62]], B, 10),
    k.lathe([[.15, 3.05], [.165, 3.08], [.1, 3.14], [.06, 3.2], [.035, 3.23], [.05, 3.27], [.03, 3.31], [.012, 3.38], [0, 3.46]], B, 10),
    ring(.272, .011, 0, 2.83, 0, Math.PI / 2, 0, 0),
    ...k.around(8, .118, () => k.box(.014, .24, .018, 0x1c2022, 0, .38)),
  ];
  for (let i = 0; i < 4; i++) iron.push(ring(.268, .009, 0, 2.83, 0, 0, i * Math.PI / 4, 0));
  return { iron, globe: k.ball(.258, 0xffe2b0, 0, 2.83, 0) };
}

const setts = (c, w, h) => { // pinkish granite setts, worn and stained
  c.fillStyle = '#4b4744'; c.fillRect(0, 0, w, h); const H = i => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); }, n = 26, rh = h / n, bw = w / 18;
  for (let j = 0; j < n; j++) for (let i = -1; i < 19; i++) { const q = j * 57 + i, v = 104 + H(q) * 46, t = H(q + .37) * 12; c.fillStyle = `rgb(${v + 7 + t | 0},${v | 0},${v - 5 | 0})`; c.beginPath(); c.roundRect((i + (j % 2) * .5) * bw + 2.5 + H(q + .7) * 2, j * rh + 2.5, bw - 6, rh - 5, 5); c.fill(); }
  const g = c.createRadialGradient(w / 2, h / 2, w * .36, w / 2, h / 2, w * .56); g.addColorStop(0, 'rgba(28,24,20,.5)'); g.addColorStop(1, 'rgba(28,24,20,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
};

function finial(k) { // the stone cross at the tip
  const S = 0xaaa89c, y = 21.0;
  return [k.lathe([[.05, 0], [.1, .06], [.05, .12], [.04, .2]], S, 8, 0, y - .02), k.box(.075, .5, .075, S, 0, y + .36), k.box(.34, .075, .07, S, 0, y + .42), ...[[-.19, .42], [.19, .42], [0, .63]].map(([x, h]) => k.box(.095, .095, .09, S, x, y + h, 0, 0, 0, Math.PI / 4))];
}

const core = k => k.put(k.lathe([[2.18, 0], [2.08, .3], [1.89, .74], [1.8, .95], [1.74, 1.17], [1.46, 1.6], [1.38, 2.05], [1.19, 2.7], [1.15, 5.6], [0, 5.75]].map(([d, y]) => [d * 1.082, y]), 0x857d70, 8), { rot: [0, Math.PI / 8, 0] }); // stone behind the joints of the scan

export async function build(k, detail) {
  const spin = [0, YAW, 0], stone = finial(k), iron = [], glow = [], G = 0x8a837b;
  if (detail) {
    for (const [x, z] of corners(LAMP)) { iron.push(k.cyl(.04, .09, 2.6, 0x15181a, 5, x, 1.3, z), k.cyl(.02, .14, .3, 0x15181a, 5, x, 3.2, z)); glow.push(k.ball(.26, 0xffe2b0, x, 2.83, z)); }
    return { joints: { all: { at: [0, 0, 0], rot: spin, parts: { plain: [k.box(PAVE * 2, .08, PAVE * 2, G, 0, .04), ...stone], paint: iron, glow }, extra: lit(k, await k.scan('eleanor_cross_far')) } } };
  }
  const [low, high] = await Promise.all([k.scan('eleanor_cross_base'), k.scan('eleanor_cross')]);
  for (const [x, z] of corners(LAMP)) { const l = lamp(k); iron.push(k.put(l.iron, { at: [x, .08, z] })); glow.push(k.put(l.globe, { at: [x, .08, z] })); }
  const kerb = [0, 1, 2, 3].flatMap(s => Array.from({ length: 5 }, (_, i) => { const L = PAVE * 2 / 5; return k.put(k.box(L - .012, .14, .24, new k.THREE.Color(G).multiplyScalar(.92 + k.hash(s, i) * .2).getHex()), { at: [(i - 2) * L * Math.cos(s * Math.PI / 2) + (PAVE - .12) * Math.sin(s * Math.PI / 2), .025, -(i - 2) * L * Math.sin(s * Math.PI / 2) + (PAVE - .12) * Math.cos(s * Math.PI / 2)], rot: [0, s * Math.PI / 2, 0] }); }));
  const top = k.put(k.card(PAVE * 2 - .46, PAVE * 2 - .46), { at: [0, .085, 0], rot: [-Math.PI / 2, 0, 0] });
  return {
    joints: {
      all: { at: [0, 0, 0], rot: spin, parts: { plain: [...kerb, ...stone, core(k)], paint: iron, glow }, extra: [k.decal(top, 1024, 1024, setts, { key: 'eleanor-setts', rough: .85 }), ...lit(k, high), ...lit(k, low)] },
      half: { at: [0, 0, 0], rot: [0, YAW + Math.PI, 0], extra: lit(k, low) },
    },
  };
}
