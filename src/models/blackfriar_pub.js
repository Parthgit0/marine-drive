// The two street fronts and the rounded corner are a photographed scan; everything the scanner could not see (roof, chimneys, party walls, yard) is built here.
export const meta = {
  id: 'blackfriar_pub', name: 'The Blackfriar', kind: 'landmark',
  about: 'It stands on the site of a Dominican friary, whose black-robed friars gave Blackfriars its name and this pub its jolly statue.',
  at: [51.512152, -0.103665], replaces: [8936],
};

// the three fronts as planes seen from above: compass-like angle of the outward normal, and distance from the origin
const D = Math.PI / 180, front = (deg, off) => ({ n: [Math.sin(deg * D), Math.cos(deg * D)], r: [Math.cos(deg * D), -Math.sin(deg * D)], off });
const WEST = front(-111.6, 4.41), SOUTH = front(26.4, 5.15), NOSE = front(-45, 11.05), EAST = front(90, .12), NORTH = front(180, 8.36);
const meet = (a, da, b, db) => { const [p, q] = a.n, [r, s] = b.n, e = a.off + da, f = b.off + db, t = p * s - q * r; return [(e * s - q * f) / t, (p * f - e * r) / t]; };
/** The wedge, pushed out (or in, when negative) from the street fronts by d. */
const wedge = (d, back = 0, nose = d) => [meet(NORTH, back, WEST, d), meet(WEST, d, NOSE, nose), meet(NOSE, nose, SOUTH, d), meet(SOUTH, d, EAST, back), meet(EAST, back, NORTH, back)];

// glass, as [left, right, bottom, top, how brightly lit] along each front: used to polish the panes and light them at night
const W = [[-3.45, .6, 1.2, 3.7, 1], [2.63, 3.84, 1.2, 3.7, 1], [5.13, 6.34, 1.2, 3.7, 1], [7.59, 8.76, 1.2, 3.7, 1], [1.25, 1.95, 2.7, 3.6, 1],
  [-2.36, -1.34, 6.05, 7.65, .55], [1.95, 3.14, 5.6, 7.6, .75], [7.46, 8.68, 5.6, 7.6, .75], [-5.26, -3.76, 10.1, 11.35, .5], [.94, 2.54, 10.1, 11.35, 0], [7.28, 8.96, 10, 11.35, .6], [-1.05, -.32, 10.6, 11.4, .3], [-5.26, -3.76, 13.4, 14.8, 0], [-1.5, 2.6, 13.4, 14.8, .5], [7.28, 8.96, 13.4, 14.8, .4]];
const S = [[-8.4, -5.1, 1.08, 3.6, 1], [-3.85, -3.05, 1.2, 2.7, .8], [-8.6, -7.1, 5.6, 7.65, .75], [-6.45, -5.05, 5.6, 7.65, .75], [-8.7, -7.05, 10, 11.4, .5], [-6.65, -5, 10, 11.4, .5], [-4.62, -2.95, 10, 11.4, 0], [-8.7, -7.05, 13.35, 14.5, 0], [-6.65, -5, 13.35, 14.5, .4], [-4.62, -2.95, 13.35, 14.5, .4]];
const N = [[.3, 1.1, 10, 11.6, .6], [.3, 1.1, 13.5, 15, .4], [.3, 1.1, 3.2, 3.8, 1]];

/** Gives the scan real glass, and at night lit rooms and a warm wash over the mosaics. */
function live(k, p) {
  const list = [...W.map(r => [WEST, r]), ...S.map(r => [SOUTH, r]), ...N.map(r => [NOSE, r])], V3 = k.THREE.Vector3, V4 = k.THREE.Vector4, n = list.length;
  const rect = { value: list.map(([, r]) => new V4(...r.slice(0, 4))) }, pla = { value: list.map(([f, r]) => new V4(f.n[0], f.n[1], f.off, r[4])) };
  p.mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uNight: k.U.uNight, bRect: rect, bPlane: pla });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 bP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nbP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 bP; uniform float uNight; uniform vec4 bRect[${n}]; uniform vec4 bPlane[${n}]; float bLit = 0., bGlass = 0.; vec3 bN = vec3(0.);`)
      .replace('#include <color_fragment>', `for (int i = 0; i < ${n}; i++) { vec4 q = bPlane[i], r = bRect[i]; float u = bP.x * q.y - bP.z * q.x; if (abs(dot(bP.xz, q.xy) - q.z + .25) < .55 && u > r.x && u < r.y && bP.y > r.z && bP.y < r.w) { bGlass = 1.; bLit = q.w; bN = vec3(q.x, 0., q.y); } }
        { float l = dot(diffuseColor.rgb * vColor.rgb, vec3(.3, .6, .1)); bGlass *= 1. - smoothstep(.035, .085, l); bLit *= bP.y > 5. ? 1. - smoothstep(.1, .24, l) : bGlass; }
        #include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .5 + vec3(.004, .006, .008), bGlass);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .1, bGlass);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (bGlass > .5) normal = normalize(mix(normal, normalize((viewMatrix * vec4(bN, 0.)).xyz), .9));')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1., .66, .32) * bLit * uNight * (.75 + .35 * sin(bP.y * 1.7 + bP.x * 2.1)) + diffuseColor.rgb * vec3(1., .74, .45) * uNight * (1. - bGlass) * (.75 * smoothstep(3., 4.2, bP.y) * (1. - smoothstep(4.6, 9.5, bP.y)) + .16);`);
  };
  p.mat.customProgramCacheKey = () => 'blackfriar'; return p;
}

const CLOCK = [.63, 8.9, .56]; // across, up, radius
function dial(c, w) {
  const r = w / 2; c.fillStyle = '#c9bc98'; c.fillRect(0, 0, w, w); c.translate(r, r); const ring = (q, l, s) => { c.beginPath(); c.arc(0, 0, r * q, 0, 7); c.lineWidth = l; c.strokeStyle = s; c.stroke(); };
  ring(.95, 20, '#8f6f2c'); ring(.86, 5, '#4a3517'); ring(.52, 5, '#4a3517'); c.fillStyle = '#b0965a'; c.beginPath(); c.arc(0, 0, r * .5, 0, 7); c.fill();
  for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.fillStyle = '#7d5f26'; c.beginPath(); c.moveTo(0, -r * .46); c.lineTo(9, -r * .1); c.lineTo(-9, -r * .1); c.fill(); c.fillStyle = '#2a1d10'; c.font = `bold ${r * .25}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i], 0, -r * .69, r * .34); c.restore(); }
  c.strokeStyle = c.fillStyle = '#17110b'; c.lineCap = 'round'; for (const [a, l, t] of [[5.5 / 6 * Math.PI * 2 - .02, .45, 17], [.1 * Math.PI, .76, 11]]) { c.lineWidth = t; c.beginPath(); c.moveTo(-Math.sin(a) * r * .12, Math.cos(a) * r * .12); c.lineTo(Math.sin(a) * r * l, -Math.cos(a) * r * l); c.stroke(); } c.beginPath(); c.arc(0, 0, 15, 0, 7); c.fill();
}

/** gold letters on green, in small uneven tesserae */
function mosaic(k, c, w, h, text) {
  c.fillStyle = '#4d6a58'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a98f4e'; c.lineWidth = 7; c.strokeRect(12, 12, w - 24, h - 24);
  c.fillStyle = '#c9a850'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; let s = 210; c.font = `500 ${s}px ${k.FONT}`; const m = c.measureText(text).width, sx = Math.min(1.1, (w - 80) / m); c.save(); c.translate(w / 2, h / 2 + s * .345); c.scale(sx, 1); c.fillText(text, 0, 0); c.restore();
  for (let y = 0, j = 0; y < h; y += 8, j++) for (let x = 0, i = 0; x < w; x += 8, i++) { const v = k.hash(i, j); c.fillStyle = v > .5 ? `rgba(255,240,200,${(v - .5) * .3})` : `rgba(0,10,5,${(.5 - v) * .5})`; c.fillRect(x, y, 7, 7); }
  c.fillStyle = 'rgba(20,24,18,.28)'; for (let x = 0; x < w; x += 8) c.fillRect(x + 7, 0, 1, h); for (let y = 0; y < h; y += 8) c.fillRect(0, y + 7, w, 1);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(10,12,10,.45)'); g.addColorStop(.25, 'rgba(10,12,10,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
}

export async function build(k, detail) {
  const far = detail > 0, { box, prism, cyl } = k;
  // The west front was scanned in shade, so lift it; and warm the sky-blue rim that the scanner left along the cornice.
  const look = { rough: .86, color: (x, y, z, c) => {
    const w = x * WEST.n[0] + z * WEST.n[1] - WEST.off, s = x * SOUTH.n[0] + z * SOUTH.n[1] - SOUTH.off; let g = 1.12;
    if (w > s && w > -3.2 && (x + z) < 1.6) g = 1.75; if (s > -.4 && x > .4 && y < 5.6) g = 1.5;
    c.setRGB(g, g, g); if (y > 15.95) c.setRGB(g * 1.25, g * .92, g * .62);
  } };
  const sc = (await Promise.all((far ? ['blackfriar_pub_far'] : ['blackfriar_pub', 'blackfriar_pub_art']).map(id => k.scan(id, look)))).flat(), extra = sc.map(p => live(k, p)); if (far) for (const p of extra) p.mat.side = k.THREE.DoubleSide;
  if (!far) { // thinning left a few long splinters among the small sculpture: leave them out
    const g = sc[1].geo, P = g.attributes.position, I = g.index.array, keep = [], len = (a, b) => Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b), P.getZ(a) - P.getZ(b));
    const friar = i => { const x = P.getX(i), z = P.getZ(i), y = P.getY(i); return y > 4.9 && y < 8.4 && x * NOSE.n[0] + z * NOSE.n[1] > 10.6 && Math.abs(x * NOSE.r[0] + z * NOSE.r[1] - .2) < 1.5; };
    for (let i = 0; i < I.length; i += 3) if ((friar(I[i]) && friar(I[i + 1]) && friar(I[i + 2])) || Math.max(len(I[i], I[i + 1]), len(I[i + 1], I[i + 2]), len(I[i + 2], I[i])) < .6) keep.push(I[i], I[i + 1], I[i + 2]);
    g.setIndex(keep);
  }
  for (const { geo: g } of sc) { // the scanner saw only torn, sky-coloured scraps of the main cornice: cut them off, a clean one is built below
    const P = g.attributes.position, I = g.index.array, keep = []; for (let i = 0; i < I.length; i += 3) if (Math.max(P.getY(I[i]), P.getY(I[i + 1]), P.getY(I[i + 2])) < 15.62) keep.push(I[i], I[i + 1], I[i + 2]); g.setIndex(keep);
  }
  const BR = 0x86796a, BR2 = 0x8d7f6b, ST = 0xb9b2a0, LEAD = 0x7c8287, POT = 0x86583f;
  const brick = [], plain = [], roof = [], matte = [], win = [], paint = [];
  // solid behind the fronts
  brick.push(prism(wedge(-.62, 0), 4.7, 16.4, BR));
  matte.push(prism([meet(NORTH, -4.4, WEST, -1), meet(WEST, -1, NOSE, -1.2), meet(NOSE, -1.2, SOUTH, -1.25), meet(SOUTH, -1.25, EAST, 0), meet(EAST, 0, NORTH, -4.4)], 0, 4.7, 0x14110f));
  { const a = meet(NORTH, 0, WEST, -.05), w = .12 - a[0]; brick.push(box(w, 16.4, .3, BR, a[0] + w / 2, 8.2, -8.24)); }
  plain.push(prism(wedge(.03, 0, -.3), 0, .13, 0x8b867b, [wedge(-.6, -.6, -1).reverse()])); // granite kerb that hides the ragged foot of the scan
  // cornice capping, parapet and flat lead roof
  const ring = (o, i, y0, y1, hex, back = 0) => prism(wedge(o, back, Math.min(o, .2 + o * .4)), y0, y1, hex, [wedge(i, -.32).reverse()]);
  const CO = 0xb4ad9d; plain.push(prism(wedge(-.5, 0), 4.7, 5.6, 0x5d5a53)); // dark stone behind the ledge, where the scan has chinks
 
  plain.push(ring(.17, -.6, 15.3, 15.42, CO, .02), ring(.3, -.6, 15.42, 15.5, CO, .02), ring(.52, -.6, 15.5, 15.66, CO, .04), ring(.58, -.6, 15.66, 15.73, CO, .04), ring(.1, -.6, 15.73, 16.4, CO, .02));
  if (!far) { const al = (f, p) => p[0] * f.r[0] + p[1] * f.r[1], a = meet(NORTH, 0, WEST, .24), b = meet(WEST, .24, NOSE, .2), c = meet(NOSE, .2, SOUTH, .24), d = meet(SOUTH, .24, EAST, 0);
    for (const [f, p, q] of [[WEST, a, b], [NOSE, b, c], [SOUTH, c, d]]) { const lo = Math.min(al(f, p), al(f, q)) + .1, hi = Math.max(al(f, p), al(f, q)) - .1, n = Math.round((hi - lo) / .3); for (let i = 0; i <= n; i++) { const t = lo + (hi - lo) * i / n; plain.push(k.put(box(.13, .11, .2, CO), { at: [f.n[0] * (f.off + .22) + f.r[0] * t, 15.36, f.n[1] * (f.off + .22) + f.r[1] * t], rot: [0, Math.atan2(f.n[0], f.n[1]), 0] })); } } } // dentils
  plain.push(ring(.16, -.6, 16.38, 16.52, ST, .1)); brick.push(ring(-.12, -.42, 16.5, 17.0, BR2)); plain.push(ring(-.04, -.5, 17.0, 17.1, ST, .06));
  roof.push(prism(wedge(-.4, -.05), 16.4, 16.62, LEAD));
  const stack = (x, z, w, d, h, pots) => { const g = [box(w, h, d, BR2, 0, h / 2, 0)], c = [box(w + .16, .12, d + .16, ST, 0, h - .22, 0), box(w + .08, .1, d + .08, ST, 0, h + .05, 0)]; for (let i = 0; i < pots; i++) c.push(cyl(.11, .14, .5, POT, far ? 6 : 10, 0, h + .33, (i - (pots - 1) / 2) * d / pots)); const at = { at: [x, 16.3, z] }; brick.push(...k.put(g, at)); plain.push(...k.put(c, at)); };
  stack(-.75, -7.3, .8, 1.5, 2.2, 3); stack(-.32, .4, .75, 2.1, 2.3, 4);
  if (!far) { roof.push(box(1.1, .9, 1.5, LEAD, -2.6, 17, 2.4), box(1.25, .08, 1.65, 0x6c7276, -2.6, 17.48, 2.4)); }
  // party wall over the yard: a few plain sashes, and a rainwater pipe
  for (const [z, y] of [[-5.6, 10], [-5.6, 13.3], [-1.9, 10], [-1.9, 13.3], [3.2, 10], [3.2, 13.3]]) { win.push(box(.04, 1.5, .95, 0x20272b, .13, y + .75, z)); plain.push(box(.22, .1, 1.2, ST, .18, y - .05, z), box(.14, .2, 1.2, ST, .15, y + 1.6, z)); if (!far) paint.push(box(.07, 1.5, .06, 0xd8d3c6, .15, y + .75, z), box(.08, .06, .95, 0xd8d3c6, .15, y + .75, z), box(.07, 1.5, .06, 0xd8d3c6, .15, y + .75, z - .46), box(.07, 1.5, .06, 0xd8d3c6, .15, y + .75, z + .46)); }
  if (!far) paint.push(cyl(.05, .05, 8, 0x1d2022, 8, .2, 12.4, .8), cyl(.05, .05, 8, 0x1d2022, 8, .2, 12.4, -3.9));
  plain.push(...k.put([box(.34, 3.9, .5, 0xaaa08c, 0, 6.6, 0)], { at: [SOUTH.n[0] * 4.86 + SOUTH.r[0] * -2.5, 0, SOUTH.n[1] * 4.86 + SOUTH.r[1] * -2.5], rot: [0, 26.4 * D, 0] })); // quoin where the fronts meet the blank wall
  // low yard building behind the blank wall, on to the railway
  const yard = [[.12, 5.4], [5.4, 3.12], [9.1, 1.6], [8.6, -.5], [8.7, -8.5], [.12, -8.2]];
  brick.push(prism(yard, 0, 8.3, 0x988b79)); plain.push(prism([[.12, 5.72], [5.5, 3.4], [9.25, 1.8], [8.78, -.5], [8.85, -8.6], [.12, -8.3]], 8.36, 8.5, 0x9b9585)); roof.push(prism([[.12, 5], [5.3, 2.7], [8.7, 1.3], [8.3, -.5], [8.4, -8.2], [.12, -7.9]], 8.45, 8.54, 0x5c6165));
  { const a = Math.atan2(-(1.6 - 3.12), 3.7), at = t => [5.4 + 3.7 * t, 0, 3.12 - 1.52 * t]; for (const t of [.04, .5, .95]) brick.push(...k.put([box(.42, 8.34, .24, 0x8d816f, 0, 4.17, .1)], { at: at(t), rot: [0, a, 0] })); plain.push(...k.put([box(3.9, .18, .2, 0x8f8878, 0, .8, .1)], { at: at(.5), rot: [0, a, 0] })); }
  // the clock and the corner mosaic, laid crisply over the scan
  if (!far) {
    const V = k.THREE.Vector3, near = new k.THREE.BufferGeometry(), P0 = sc[0].geo.attributes.position, I0 = sc[0].geo.index.array, some = []; // only the bits of wall behind the clock and signs, to keep the ray casts quick
    for (let i = 0; i < I0.length; i += 3) { const y = P0.getY(I0[i]); if ((y > 3.4 && y < 5.4) || (y > 7.9 && y < 9.9)) some.push(I0[i], I0[i + 1], I0[i + 2]); } near.setAttribute('position', P0); near.setIndex(some);
    const m = new k.THREE.Mesh(near, new k.THREE.MeshBasicMaterial({ side: 2 })), ray = new k.THREE.Raycaster(), [nx, nz] = NOSE.n, [rx, rz] = NOSE.r;
    const hit = (t, y, d) => { ray.set(new V(nx * 16 + rx * t, y, nz * 16 + rz * t), new V(-nx, 0, -nz)); const h = ray.intersectObject(m)[0]; return h && Math.abs(16 - h.distance - d) < .9 ? 16 - h.distance : d; };
    // two sign mosaics that the photographs left washed out, relaid over the same panels in the green and gold of the west front
    const cast = (f, t, y, d) => { ray.set(new V(f.n[0] * (d + 5) + f.r[0] * t, y, f.n[1] * (d + 5) + f.r[1] * t), new V(-f.n[0], 0, -f.n[1])); const h = ray.intersectObject(m)[0]; return h && Math.abs(5 - h.distance) < .8 ? d + 5 - h.distance : NaN; };
    const sign = (f, t0, t1, y0, y1, text, W, key, bend) => {
      const n = bend ? 9 : 5, off = Array.from({ length: n }, (_, i) => { const v = [.25, .5, .75].map(q => cast(f, t0 + (t1 - t0) * (.02 + .96 * i / (n - 1)), y0 + (y1 - y0) * q, f.off)).filter(q => q === q).sort((a, b) => a - b); return v.length ? v[v.length - 1] : NaN; });
      const good = off.filter(q => q === q).sort((a, b) => a - b), mid = good[good.length >> 1] ?? f.off; const o = off.map(q => bend ? (q === q ? q : mid) : mid), at = u => { const x = u * (n - 1), i = Math.min(n - 2, Math.floor(x)); return o[i] + (o[i + 1] - o[i]) * (x - i); };
      const g = new k.THREE.PlaneGeometry(1, 1, bend ? 16 : 1, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) + .5, t = t0 + (t1 - t0) * u, e = at(u) + .035; q.setXYZ(i, f.n[0] * e + f.r[0] * t, y0 + (y1 - y0) * (q.getY(i) + .5), f.n[1] * e + f.r[1] * t); } g.computeVertexNormals();
      extra.push(k.decal(k.paint(g, 0xffffff), W, 256, (c, w, h) => mosaic(k, c, w, h, text), { key, glow: .35, rough: .5 }));
    };
    sign(NOSE, .03, 1.69, 3.98, 4.72, '174', 576, 'blackfriar-174', true); sign(SOUTH, -8.45, -5.12, 3.95, 4.8, 'BRANDIES', 1024, 'blackfriar-brandies', false);
    const cy = CLOCK[1]; let o = 0; for (const [a, b] of [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]]) o = Math.max(o, hit(CLOCK[0] + a, cy + b, 11.2));
    const g = new k.THREE.CircleGeometry(CLOCK[2], 40); k.paint(g, 0xffffff); k.put(g, { at: [nx * (o + .05) + rx * CLOCK[0], cy, nz * (o + .05) + rz * CLOCK[0]], rot: [0, -45 * D, 0] });
    plain.push(k.put(k.torus(CLOCK[2], .055, 0xb39a62), { at: [nx * (o + .04) + rx * CLOCK[0], cy, nz * (o + .04) + rz * CLOCK[0]], rot: [0, -45 * D, 0] }));
    extra.push(k.decal(g, 512, 512, dial, { key: 'blackfriar-clock', glow: .7, rough: .45 }));
  }
  const dirt = g => k.shade(g, (x, y, z, c) => { c.multiplyScalar(.72 + .28 * Math.min(1, y / 3)); }); brick.forEach(dirt); plain.flat(3).forEach(g => k.shade(g, (x, y, z, c) => { if (y > 15.2 && y < 16.6) c.multiplyScalar(.8 + .2 * Math.min(1, Math.abs(y - 15.74) * 3) + (k.hash(Math.round(x * 3), Math.round(z * 3)) - .5) * .1); }));
  return { parts: { brick, plain, roof, matte, window: win, paint }, extra };
}
