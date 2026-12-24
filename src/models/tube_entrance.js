// Stairway down to the Underground: Portland stone parapet, cast iron railings, an iron arch with a lit blue sign between two globe lamps.
// Steps lead down from -z towards +z. The ground cannot be cut open, so the stairwell is one flat card just above the pavement whose
// shader follows each line of sight down to the steps, tiled walls and lit passage below: true parallax for two triangles.
export const meta = {
  id: 'tube_entrance', name: 'Underground stairway', kind: 'street',
  about: 'The first underground passenger railway in the world opened in London in 1863, with steam engines pulling the trains.',
};
const IRON = 0x15181a, STONE = 0xc6c0b1, BLUE = '#14358c';
const X = 1.22, IN = .96, PZ = 1.83, PX = 1.05;              // outer and inner half-width; pier centres
const W = { z0: -1.66, z1: 1.74, g: .3, r: .15, n: 20 };     // the flight: first edge, back wall, going, rise, steps. A real 27 degree stair, so treads show from the pavement
const ATLAS = [1536, 1024], CELL = { sign: [0, 0, 1536, 280], map: [0, 290, 800, 734], poster: [812, 290, 724, 560], left: [812, 862, 460, 162] };

let well;                                                   // one shared material for every copy
function wellMaterial(k) {
  if (well) return well; const f = v => v.toFixed(4);
  well = new k.THREE.MeshStandardMaterial({ roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); well.userData.noShadow = true; well.name = 'stairwell';
  well.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ, vEye;').replace('#include <begin_vertex>', `#include <begin_vertex>
      mat4 mm = modelMatrix;
      #ifdef USE_INSTANCING
      mm = mm * instanceMatrix;
      #endif
      vQ = position; vEye = (inverse(mm) * vec4(cameraPosition, 1.)).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vQ, vEye; uniform float uNight; vec3 lampLit;
      const float HW = ${f(IN)}, Z0 = ${f(W.z0)}, Z1 = ${f(W.z1)}, G = ${f(W.g)}, R = ${f(W.r)}, DEEP = ${f(W.r * W.n)}, LINT = .36, END = 6.4;
      float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      vec3 tiles(vec2 q, vec3 c, float v) { float row = floor(q.y / .076); vec2 u = vec2(q.x / .152 + mod(row, 2.) * .5, q.y / .076), e = fract(u); float j = min(min(e.x, 1. - e.x) * 2., min(e.y, 1. - e.y)); c *= 1. + (h2(floor(u)) - .5) * .22 * v; return mix(c, c * .45 + .02, (1. - smoothstep(.03, .09, j)) * .5 * v); }
      vec3 look(vec3 P, vec3 D, float away) {
        float t = 1e4, kind = 0., id = 0.; D.y = min(D.y, -1e-4); if (abs(D.x) < 1e-5) D.x = 1e-5; if (abs(D.z) < 1e-5) D.z = 1e-5;
        t = ((D.x > 0. ? HW : -HW) - P.x) / D.x; kind = 1.;                                              // side wall
        float a = -DEEP / D.y; if (a < t) { t = a; kind = 2.; id = 99.; }                                // passage floor
        if (D.z > 0.) { a = (Z1 - P.z) / D.z; if (P.y + D.y * a > -LINT) { if (a < t) { t = a; kind = 4.; } } else { a = (END - P.z) / D.z; if (a < t) { t = a; kind = 5.; } } }
        for (float i = 0.; i < ${W.n}.; i++) {
          a = -(i + 1.) * R / D.y; float z = P.z + D.z * a - Z0; if (a < t && z >= i * G && z <= (i + 1.) * G) { t = a; kind = 2.; id = i; }
          if (D.z < 0.) { a = (Z0 + i * G - P.z) / D.z; float y = D.y * a; if (a < t && a > 0. && y <= -i * R && y >= -(i + 1.) * R) { t = a; kind = 3.; id = i; } }
        }
        vec3 rn = vec3(0.); float bend = Z0 + G * ${W.n}.;                                              // handrails, carried on from the real ones
        for (float i = 0.; i < 4.; i++) { float s = mod(i, 2.) * 2. - 1.; bool flat_ = i > 1.; vec3 ax = flat_ ? vec3(0., 0., 1.) : normalize(vec3(0., -R, G)), o = P - (flat_ ? vec3(s * .85, .9 - DEEP, bend) : vec3(s * .85, .9, Z0)); vec3 d = D - ax * dot(D, ax), m = o - ax * dot(o, ax); float A = dot(d, d), B = dot(d, m), C = dot(m, m) - .024 * .024, q = B * B - A * C; if (q > 0.) { a = (-B - sqrt(q)) / A; float z = P.z + D.z * a; if (a > 0. && a < t && (flat_ ? z >= bend && z < bend + 3. : z < bend)) { t = a; kind = 6.; rn = normalize(m + d * a); } } }
        vec3 H = P + D * t, c, n; float line = H.y + max(0., min(H.z, Z0 + G * ${W.n}.) - Z0) * R / G, v = 1. - smoothstep(7., 20., away + t), inside = smoothstep(Z1 - .3, Z1 + .5, H.z);
        if (kind == 1.) { n = vec3(-sign(D.x), 0., 0.); vec3 g = vec3(.018, .115, .07); c = line < .2 ? vec3(.035) : line > .84 && line < 1.06 ? g : vec3(.72, .68, .56); c = tiles(H.zy, c, v); }
        else if (kind == 2.) { n = vec3(0., 1., 0.); c = vec3(.17, .165, .155) * (.8 + .4 * h2(floor(H.xz * 60.)) * v); if (id > 90.) { vec2 u = H.xz / .3, w = abs(fract(u) - .5); c = (mod(floor(u.x) + floor(u.y), 2.) < .5 ? vec3(.36, .34, .29) : vec3(.2, .19, .17)) * (1. - .4 * smoothstep(.47, .5, max(w.x, w.y)) * v); } else { float e = (id + 1.) * G - (H.z - Z0); c = mix(c, vec3(.43, .37, .2), smoothstep(.05, .04, e)); c *= .55 + .45 * smoothstep(0., .1, H.z - Z0 - id * G); } c *= .6 + .4 * smoothstep(0., .22, HW - abs(H.x)); }
        else if (kind == 3.) { n = vec3(0., 0., 1.); c = vec3(.1, .098, .092) * (.7 + .3 * smoothstep(0., .1, H.y + (id + 1.) * R)); }
        else if (kind == 6.) { n = rn; c = vec3(.62, .4, .12); }
        else { n = vec3(0., 0., -1.); c = tiles(H.xy, kind == 5. && abs(H.y + DEEP - .95) < .11 ? vec3(.018, .115, .07) : vec3(.72, .68, .56), v); if (kind == 4. && H.y < -LINT + .05) c = vec3(.05); }
        float open = exp(H.y * .62) * (1. - inside) * (kind == 2. ? 1. : .72); open *= .72 + .28 * smoothstep(0., .5, HW + .12 - abs(H.x)) ;
        vec3 l = vec3(0.); for (float i = 0.; i < 3.; i++) { vec3 q = vec3(0., -LINT - .12, 2.35 + i * 1.5) - H; float d = dot(q, q); l += max(dot(n, q) / sqrt(d), .12) / (d + .35); }
        if (kind == 4.) l *= .15;
        lampLit = c * l * vec3(1., .74, .42) * mix(1.5, .5, uNight) + c * vec3(1., .72, .42) * .16 * uNight * exp(H.y * .2);
        return c * open;
      }`).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = look(vec3(vQ.x, 0., vQ.z), normalize(vQ - vEye), distance(vQ, vEye));')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = lampLit;')
      .replace('#include <opaque_fragment>', 'outgoingLight = reflectedLight.indirectDiffuse * 1.5 + totalEmissiveRadiance;\n#include <opaque_fragment>');  // no sun or railing shadows on the card: they would give it away
  };
  well.customProgramCacheKey = () => 'tube-stairwell'; return well;
}

function atlas(c, k) {
  const F = k.FONT, H = k.hash; c.textAlign = 'center'; c.textBaseline = 'middle';
  const text = (s, x, y, px, wide, w = 700) => { c.font = `${w} ${px}px ${F}`; const L = [...s], ws = L.map(q => c.measureText(q).width), sum = ws.reduce((a, b) => a + b, 0), gap = L.length > 1 ? (wide - sum) / (L.length - 1) : 0; let p = x - wide / 2; L.forEach((q, i) => { c.fillText(q, p + ws[i] / 2, y); p += ws[i] + gap; }); };
  // the lit sign
  { const [x, y, w, h] = CELL.sign; c.save(); c.translate(x, y); c.fillStyle = BLUE; c.fillRect(0, 0, w, h); c.strokeStyle = '#f6f4ea'; c.lineWidth = 9; c.strokeRect(24, 24, w - 48, h - 48); c.fillStyle = '#fbf9f0'; text('UNDERGROUND', w / 2, h / 2 + 8, 168, w - 150, 600); c.restore(); }
  // an imaginary neighbourhood
  { const [x, y, w, h] = CELL.map; c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = '#e9e1cd'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d9cdb4'; for (let i = 0; i < 17; i++) for (let j = 0; j < 14; j++) if (H(i, j + 40) > .25) c.fillRect(i * 50 + H(i, j) * 14, 90 + j * 48 + H(j, i) * 12, 26 + H(i + 3, j) * 16, 22 + H(i, j + 9) * 18);
    c.fillStyle = '#a9c48c'; for (const p of [[60, 130, 190, 130], [560, 150, 150, 100], [330, 300, 84, 70]]) { c.beginPath(); c.roundRect(...p, 16); c.fill(); } c.fillStyle = '#7fa766'; for (let i = 0; i < 34; i++) { c.beginPath(); c.arc(74 + H(i, 1) * 160, 144 + H(i, 2) * 100, 6, 0, 7); c.fill(); }
    const road = (w1, col, P) => { c.lineWidth = w1; c.strokeStyle = col; c.beginPath(); c.moveTo(...P[0]); for (let i = 1; i < P.length; i++) c.lineTo(...P[i]); c.stroke(); }; c.lineJoin = c.lineCap = 'round';
    const R = [[[0, 280], [300, 270], [480, 400], [800, 380]], [[290, 90], [300, 270], [250, 480], [270, 734]], [[480, 90], [480, 400], [560, 640]], [[0, 430], [250, 480], [560, 500], [800, 470]], [[700, 90], [690, 390], [800, 640]]], r = [[[0, 200], [290, 190]], [[120, 280], [110, 470]], [[300, 190], [800, 200]], [[380, 90], [390, 330]], [[600, 90], [600, 390]], [[380, 330], [370, 500]], [[620, 390], [630, 490]], [[190, 275], [180, 460]], [[480, 300], [800, 290]]];
    for (const p of r) road(15, '#b9ad95', p); for (const p of r) road(10, '#fffdf4', p); for (const p of R) road(27, '#a8895a', p); for (const p of R) road(20, '#f7d98a', p);
    c.lineWidth = 92; c.strokeStyle = '#7fb4d4'; c.beginPath(); c.moveTo(-40, 690); c.bezierCurveTo(200, 520, 330, 720, 520, 640); c.bezierCurveTo(660, 580, 700, 560, 860, 600); c.stroke(); for (const p of [[[258, 540], [272, 734]], [[545, 560], [580, 734]]]) { road(27, '#a8895a', p); road(20, '#f7d98a', p); }
    c.fillStyle = '#2d6186'; c.font = `italic 600 30px ${F}`; c.fillText('River Thames', 420, 668); c.strokeStyle = '#c4231f'; c.lineWidth = 5; c.beginPath(); c.arc(480, 400, 118, 0, 7); c.stroke(); c.fillStyle = '#c4231f'; c.beginPath(); c.arc(480, 400, 17, 0, 7); c.fill(); c.beginPath(); c.roundRect(505, 336, 208, 46, 8); c.fill(); c.fillStyle = '#fff'; c.font = `700 30px ${F}`; c.fillText('You are here', 609, 361);
    c.fillStyle = BLUE; c.fillRect(0, 0, w, 88); c.fillStyle = '#fbf9f0'; text('LOCAL AREA MAP', w / 2, 47, 58, 620); c.restore(); }
  // a poster in the manner of the 1930s
  { const [x, y, w, h] = CELL.poster; c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = '#f3e7c8'; c.fillRect(0, 0, w, h); c.beginPath(); c.rect(22, 22, w - 44, h - 142); c.clip(); c.fillStyle = '#f2b950'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f7d58a'; for (let i = 0; i < 9; i++) { const a = Math.PI + (i + .2) / 9 * Math.PI, b = a + .19; c.beginPath(); c.moveTo(500, 250); c.lineTo(500 + Math.cos(a) * 900, 250 + Math.sin(a) * 900); c.lineTo(500 + Math.cos(b) * 900, 250 + Math.sin(b) * 900); c.fill(); } c.fillStyle = '#e4572e'; c.beginPath(); c.arc(500, 235, 72, 0, 7); c.fill();
    const hill = (col, y0, a, f, p) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= w; i += 12) c.lineTo(i, y0 + Math.sin(i * f + p) * a); c.lineTo(w, h); c.fill(); }; hill('#7d9c86', 250, 34, .009, 1); hill('#3f7565', 292, 26, .012, 3.4); hill('#1f4d58', 332, 7, .02, 1); c.fillStyle = '#2f7c94'; c.fillRect(0, 338, w, 200); c.fillStyle = '#f2b950'; for (let i = 0; i < 8; i++) c.fillRect(452 - i * 3 + H(i, 5) * 20, 348 + i * 10, 84 - H(i, 6) * 44, 4);
    c.fillStyle = '#fbf3de'; c.beginPath(); c.moveTo(214, 366); c.lineTo(214, 150); c.quadraticCurveTo(320, 270, 312, 366); c.fill(); c.fillStyle = '#c4392b'; c.beginPath(); c.moveTo(202, 366); c.lineTo(202, 186); c.quadraticCurveTo(140, 290, 130, 366); c.fill(); c.fillStyle = '#17323b'; c.beginPath(); c.moveTo(112, 374); c.lineTo(336, 374); c.quadraticCurveTo(310, 408, 280, 408); c.lineTo(150, 408); c.fill(); c.restore(); c.save(); c.translate(x, y); c.fillStyle = '#17323b'; text('UP THE RIVER', w / 2, h - 62, 88, w - 90); c.restore(); }
  { const [x, y, w, h] = CELL.left; c.save(); c.translate(x, y); c.fillStyle = '#f7f4e8'; c.fillRect(0, 0, w, h); c.strokeStyle = BLUE; c.lineWidth = 9; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = BLUE; text('KEEP LEFT', w / 2, h / 2 + 4, 76, w - 80); c.restore(); }
}

export function build(k, detail) {
  const far = !!detail, PI = Math.PI, h = k.hash, stone = [], iron = [], glow = [], gold = [], matte = [], pics = [];
  const tone = i => { const v = 1 + (h(i, 7) - .5) * .13, q = new k.THREE.Color(STONE); q.r *= v * (1 + (h(i, 3) - .5) * .03); q.g *= v; q.b *= v; return q; };
  let nb = 0; const blk = (x0, x1, y0, y1, z0, z1, bev = .01) => { const c = tone(nb++), w = x1 - x0, t = y1 - y0, d = z1 - z0; stone.push(far ? k.box(w, t, d, c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2) : k.put(k.plate([[-w / 2, -t / 2], [w / 2, -t / 2], [w / 2, t / 2], [-w / 2, t / 2]], d, c, [], bev), { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] })); };
  const bar = (w, t, d, x, y, z, hex = IRON) => iron.push(k.box(w, t, d, hex, x, y, z));
  const turn = (pts, x, y, z, to = iron, hex = IRON, seg = 11) => to.push(k.lathe(pts, hex, far ? 6 : seg, x, y, z));
  const pic = (cell, w, t, x, y, z, ry = 0) => { const g = k.card(w, t), [cx, cy, cw, ch] = CELL[cell], u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (cx + 2 + u.getX(i) * (cw - 4)) / ATLAS[0], 1 - (cy + 2 + (1 - u.getY(i)) * (ch - 4)) / ATLAS[1]); pics.push(k.put(g, { at: [x, y, z], rot: [0, ry, 0] })); };

  // ---- stone parapet: plinth, blocks and coping, open at the front
  const L = PZ - .17, joints = n => far ? [-L, L] : Array.from({ length: n + 1 }, (_, i) => -L + i / n * 2 * L), run = (n, f) => { const j = joints(n); for (let i = 0; i < j.length - 1; i++) f(j[i], j[i + 1]); };
  for (const s of [-1, 1]) {
    const S = (a, b) => s > 0 ? [a, b] : [-b, -a];
    run(3, (a, b) => blk(...S(IN, X + .03), 0, .13, a, b, .008)); run(4, (a, b) => blk(...S(IN, X), .13, .5, a, b, .009)); run(3, (a, b) => blk(...S(IN - .035, X + .045), .5, .59, a, b, .016));
  }
  const bz = 2 - .26; blk(-.88, .88, 0, .13, bz, 2.03, .008); for (const [a, b] of far ? [[-.88, .88]] : [[-.88, -.3], [-.3, .3], [.3, .88]]) blk(a, b, .13, .5, bz, 2, .009); for (const [a, b] of far ? [[-.88, .88]] : [[-.88, 0], [0, .88]]) blk(a, b, .5, .59, bz - .035, 2.045, .016);
  const pier = (x, z, top) => { const b = (r, a, c, bev) => blk(x - r, x + r, a, c, z - r, z + r, bev); b(.2, 0, .16, .012); b(.17, .16, top, .012); if (!far) b(.187, top - .07, top - .035, .008); b(.215, top, top + .075, .018); stone.push(k.put(k.spire(.18, 0, .06, tone(nb++), 4, .085), { at: [x, top + .075, z] })); };
  for (const s of [-1, 1]) { pier(s * PX, -PZ, 1.28); pier(s * PX, PZ, 1.1); }
  if (!far) for (const s of [-1, 1]) stone.push(k.put(k.plate([[-.12, .24], [.12, .24], [.12, 1.13], [-.12, 1.13]], .02, tone(nb++), [[[-.095, .265], [.095, .265], [.095, 1.105], [-.095, 1.105]]], .005), { at: [s * PX, 0, -PZ - .176] }));   // raised fillet on the front piers
  for (const g of stone) k.shade(g, (x, y, z, c) => c.multiplyScalar(.7 + .3 * k.clamp(y / .4 + .1, 0, 1)));
  stone.push(k.box(1.76, .034, .36, 0xa7a194, 0, .017, -1.84));                         // worn threshold and the ribbed warning paving before it
  stone.push(k.box(1.96, .012, .44, 0xb3a78c, 0, .006, -2.26)); if (!far) for (let i = 0; i < 6; i++) stone.push(k.plate([[-.96, .01], [.96, .01], [.96, .02], [.955, .024], [-.955, .024], [-.96, .02]], .032, 0xbdb196).translate(0, 0, -2.44 + i * .072));

  // ---- railings
  const fence = (len, at, ry, skip = 0) => {
    const g = [], n = Math.round(len / (far ? .3 : .118)), p = len / n, t = far ? .03 : .018, B = (w, q, d, x, y) => g.push(k.box(w, q, d, IRON, x, y, 0));
    B(len, .022, .04, 0, .67); B(len, .02, .036, 0, 1.0); B(len, .024, .044, 0, 1.115);
    for (let i = 0; i < n; i++) { const x = (i + .5) * p - len / 2; if (Math.abs(x) < skip) continue; B(t, .64, t, x, .87); if (far) continue; g.push(k.paint(new k.THREE.ConeGeometry(.021, .1, 4), IRON, x, 1.232, 0), k.box(.03, .014, .03, IRON, x, 1.178, 0)); if (i < n - 1 && i % 2 === 0) g.push(k.paint(new k.THREE.TorusGeometry(.044, .0085, 3, 10), IRON, x + p / 2, 1.057, 0)); }
    iron.push(...k.put(g, { at, rot: [0, ry, 0] }));
  };
  const rx = (IN + X) / 2; for (const s of [-1, 1]) fence(2 * L, [s * rx, 0, 0], PI / 2); fence(1.76, [0, 0, 1.87], 0, .5);
  for (const s of [-1, 1]) { bar(.06, .26, 1.32, s * rx, .835, 0); for (const q of [-1, 1]) pic('sign', 1.28, .222, s * rx + q * .031, .835, 0, q * PI / 2); }    // enamel name on both sides

  // ---- lamp standards and the arch between them
  const z = -PZ, sy = 2.6;
  for (const s of [-1, 1]) {
    const x = s * PX; turn([[.1, 0], [.1, .035], [.075, .06], [.078, .11], [.05, .15], [.042, .2], [.04, .62], [.056, .64], [.056, .67], [.036, .69], [.032, 1.27], [.05, 1.29], [.055, 1.33], [.034, 1.36], [.03, 1.5], [.07, 1.55], [.1, 1.6], [.085, 1.625], [0, 1.63]], x, 1.41, z);
    glow.push(k.paint(new k.THREE.SphereGeometry(.185, far ? 8 : 18, far ? 6 : 11), 0xfff0d2, x, 3.2, z)); turn([[.075, 0], [.06, .03], [.025, .05], [.02, .08], [.03, .1], [0, .15]], x, 3.37, z, iron, IRON, 10);
  }
  bar(1.94, .4, .13, 0, sy, z); for (const s of [-1, 1]) for (const q of [-1, 1]) bar(1.94, .028, .17, 0, sy + q * .2, z); // sign box with a lip above and below
  pic('sign', 1.88, .343, 0, sy, z - .0665, PI); pic('sign', 1.88, .343, 0, sy, z + .0665);
  const arc = (r, x, y, a0, a1, t, n = 20, rs = 4, turnIn = 0) => k.tube(Array.from({ length: 14 }, (_, i) => { const u = i / 13, a = k.lerp(a0, a1, u), q = r * (1 - turnIn * u); return [x + Math.cos(a) * q, y + Math.sin(a) * q, z]; }), t, IRON, far ? 8 : n, far ? 3 : rs);
  const top = x => 2.86 + .42 * (1 - (x / 1.02) ** 2), bow = d => k.tube(Array.from({ length: 13 }, (_, i) => { const x = -1.02 + i / 12 * 2.04; return [x, top(x) - d, z]; }), d ? .011 : .02, IRON, far ? 8 : 20, far ? 3 : 5); iron.push(bow(0));
  if (!far) {
    iron.push(bow(.06)); for (let i = -6; i <= 6; i++) { const x = i * .15; bar(.012, .06, .012, x, top(x) - .03, z); }
    iron.push(k.paint(new k.THREE.TorusGeometry(.13, .013, 5, 24), IRON, 0, 2.99, z)); turn([[0, -.05], [.035, -.03], [.05, 0], [.035, .03], [0, .05]], 0, 2.99, z, gold, 0xc79a45, 10);
    for (let i = 0; i < 8; i++) { const a = i * PI / 4; iron.push(k.rod([Math.cos(a) * .045, 2.99 + Math.sin(a) * .045, z], [Math.cos(a) * .125, 2.99 + Math.sin(a) * .125, z], .006, IRON, .006, 4)); }
    iron.push(...k.mirror([arc(.115, .29, 2.935, PI * 1.05, -PI * 1.35, .011, 20, 4, .72), arc(.09, .55, 2.915, -PI * .05, PI * 2.35, .011, 20, 4, .72), arc(.06, .765, 2.885, PI * 1.05, -PI * 1.2, .009, 16, 4, .7)]));
    iron.push(...k.mirror([arc(.15, .82, 2.24, PI * .5, PI * 2.3, .011, 20, 4, .74), k.tube([[.82, 2.39, z], [.95, 2.33, z], [1.015, 2.18, z]], .012, IRON, 10, 5)]));                        // brackets under the sign
    turn([[.045, 0], [.03, .03], [.018, .06], [.034, .09], [.034, .11], [.014, .14], [0, .23]], 0, 3.27, z, gold, 0xc79a45, 10);
  }

  // ---- brass handrails: these run into the card and the shader carries them on down
  const sl = W.r / W.g, hy = .9; for (const s of [-1, 1]) { const x = s * .85, zz = W.z0 + (hy - .02) / sl; gold.push(k.rod([x, hy, W.z0], [x, .02, zz], .024, 0xb98d45, .024, far ? 4 : 8), k.rod([x, hy, -PZ - .02], [x, hy, W.z0 + .01], .024, 0xb98d45, .024, far ? 4 : 8)); if (!far) gold.push(k.ball(.034, 0xb98d45, x, hy, -PZ - .03), k.rod([x, .5, W.z0 + .4 / sl], [s * IN, .47, W.z0 + .4 / sl], .01, 0xb98d45, .01, 5)); }

  // ---- map case at the back, with a poster towards the stairs
  for (const s of [-1, 1]) { bar(.05, 1.16, .05, s * .5, 1.17, 1.87); if (!far) turn([[.034, 0], [.034, .02], [.016, .035], [.03, .065], [0, .1]], s * .5, 1.75, 1.87, iron, IRON, 8); }
  bar(.96, .9, .07, 0, 1.24, 1.87); if (!far) for (const q of [-1, 1]) { const fz = 1.87 + q * .043; bar(.96, .045, .03, 0, 1.667, fz); bar(.96, .045, .03, 0, .813, fz); for (const s of [-1, 1]) bar(.045, .81, .03, s * .4575, 1.24, fz); }
  bar(1.02, .03, .15, 0, 1.705, 1.87);
  pic('map', .87, .81, 0, 1.24, 1.9065); pic('poster', .87, .81, 0, 1.24, 1.8335, PI);
  if (!far) { bar(.265, .105, .012, PX, .72, -2.016, 0x10286c); pic('left', .25, .09, PX, .72, -2.0235, PI); }

  // ---- a pigeon on the back pier
  if (!far) {
    const g = [k.body([{ at: [0, .1, .13], r: [.018, .006] }, { at: [0, .105, .07], r: [.03, .018] }, { at: [0, .115, .02], r: [.046, .04] }, { at: [0, .125, -.035], r: [.047, .05] }, { at: [0, .15, -.07], r: [.034, .036] }, { at: [0, .19, -.082], r: [.02, .02] }, { at: [0, .215, -.09], r: [.021, .021] }, { at: [0, .222, -.112], r: [.012, .012] }], 0x7b828c, 9), k.rod([0, .216, -.115], [0, .21, -.14], .006, 0x2b2a2c, .002, 4)];
    k.shade(g[0], (x, y, q, c) => { if (y > .15 && y < .197 && q < -.04) c.set(x > 0 ? 0x3f6a5c : 0x5e4a6c); else if (y >= .197) c.set(0x565d68); else if (q > .1) c.set(0x33373d); });
    for (const s of [-1, 1]) g.push(k.rod([s * .018, .08, -.01], [s * .02, 0, -.012], .004, 0xb5524c, .004, 4), k.box(.026, .005, .034, 0xb5524c, s * .02, .003, -.02), k.box(.006, .012, .05, 0x2f3338, s * .046, .118, .03, .2), k.ball(.0045, 0xe07a2c, s * .02, .22, -.095)); g[g.length - 1] = k.box(.003, .005, .005, 0xd9782c, -.0205, .22, -.095); g[5] = k.box(.003, .005, .005, 0xd9782c, .0205, .22, -.095);
    matte.push(...k.put(g, { at: [PX, 1.235, PZ], rot: [0, .9, 0] }));
  }
  const pit = new k.THREE.PlaneGeometry(IN * 2, W.z1 - W.z0); pit.rotateX(-PI / 2); pit.translate(0, .03, (W.z0 + W.z1) / 2);
  return { parts: { plain: stone, paint: iron, glow, gold, matte }, extra: [{ geo: pit, mat: wellMaterial(k) }, k.decal(k.merge(pics), ...ATLAS, c => atlas(c, k), { glow: .95, key: 'tube-entrance', rough: .3 })] };
}
