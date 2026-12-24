// The startup tour: twenty-one real London offices, in riding order from Soho to Victoria. Buildings from londonstartupmap.com (public pages, December 2026); the lines are ours.
// Names are lettered plainly on a slate by the door. No logos: these are signposts, not adverts.
import * as THREE from 'three';
import { project, U } from './data.js';
export const STARTUPS = [ // name, lat, lon, address, line
  ['ElevenLabs', 51.51333, -.13616, '33 Broadwick Street', 'Voices made by computer that sound like people.'],
  ['Octopus Energy', 51.51578, -.13844, '164-182 Oxford Street', 'Green power for the home.'],
  ['Google', 51.515655, -.12775, 'Central Saint Giles', 'Search, maps and more, in the brightest offices in town.'],
  ['Nothing', 51.52276, -.1162, '21a John Street', 'Phones and earphones you can see inside.'],
  ['Depop', 51.52038, -.10554, '20 Farringdon Road', 'Where wardrobes go to be sold on.'],
  ['Papier', 51.51571, -.10241, 'Old Bailey, EC4', 'Notebooks and cards. Paper, on purpose.'],
  ['Stripe', 51.51418, -.09355, '107 Cheapside', 'Payments for shops on the internet.'],
  ['Anthropic', 51.51424, -.09401, '107 Cheapside', 'The makers of Claude, who built this London.'],
  ['Mistral AI', 51.51423, -.09072, '11 Old Jewry', 'AI from Paris, with a desk by the Bank.'],
  ['Tractable', 51.51492, -.08682, 'Warnford Court', 'Software that looks at a dented car and names the price.'],
  ['Plaid', 51.52232, -.08527, '25 Worship Street', 'The wiring between apps and bank accounts.'],
  ['Wise', 51.52233, -.08343, '65 Clifton Street', 'Money sent abroad without the sting.'],
  ['Monzo', 51.52104, -.08118, '5 Appold Street', 'The bank with the hot coral card.'],
  ['Isomorphic Labs', 51.51987, -.07838, '280 Bishopsgate', 'Looking for new medicines with AI.'],
  ['Improbable', 51.51967, -.07692, '10 Bishops Square', 'Builders of virtual worlds. This one is ours.'],
  ['Lovable', 51.52003, -.07043, '68 Hanbury Street', 'Say what you want and it writes the app.'],
  ['Deliveroo', 51.51011, -.09124, '1 Cousin Lane', 'Dinner by bike. You know the feeling.'],
  ['Laka', 51.50468, -.08855, '20 St Thomas Street', 'Bike insurance shared between riders.'],
  ['Forest', 51.49973, -.09943, '207 Southwark Bridge Road', 'The green electric hire bikes. A friendly rival.'],
  ['OpenAI', 51.4999, -.13348, '50 Broadway', 'The makers of ChatGPT.'],
  ['Cleo', 51.49406, -.15125, '54a Elizabeth Street', 'An assistant that tells you off about money.'],
];
const W = 2.6, H = .52, PX = 768, ROW = 150, FLAG = 214, FW = .92, FH = 3.3, FY = 3.75; // a slate by the door, and a tall flag over the pavement that can be read down the street
export class Startups {
  constructor(scene, props, streets) { // one board each on the front that faces the street, all in one mesh and one picture
    const c = document.createElement('canvas'); c.width = PX * 2; const rows = Math.ceil(STARTUPS.length / 2); c.height = (ROW + FLAG) * rows; const g = c.getContext('2d'), P = [], N = [], T = [], ix = []; g.fillStyle = '#20262b'; g.fillRect(0, 0, c.width, c.height); g.textBaseline = 'middle';
    this.list = STARTUPS.map(([name, lat, lon, address, line], i) => { const [x, z] = project(lat, lon), [f, r] = this.wall(props, streets, x, z), X = (i & 1) * PX, Y = (i >> 1) * ROW; g.strokeStyle = '#8d8f88'; g.lineWidth = 4; g.strokeRect(X + 11, Y + 11, PX - 22, ROW - 22); g.fillStyle = '#f1ede2'; g.textAlign = 'left'; let s = 76; do g.font = `700 ${s -= 4}px Cabin, Gill Sans, sans-serif`; while (g.measureText(name).width > PX - 100); g.fillText(name, X + 46, Y + ROW / 2 - 10); g.fillStyle = '#b9bbb2'; g.font = '500 25px Cabin, Gill Sans, sans-serif'; g.fillText(address, X + 48, Y + ROW - 34); { const y = ROW * rows + (i >> 1) * FLAG; g.fillStyle = '#0c5f43'; g.fillRect(X, y, PX, FLAG); g.fillStyle = '#e9b43c'; g.fillRect(X, y, 26, FLAG); g.fillRect(X + PX - 26, y, 26, FLAG); g.fillStyle = '#f6f1e3'; g.textAlign = 'center'; let k = 176; do g.font = `700 ${k -= 4}px Cabin, Gill Sans, sans-serif`; while (g.measureText(name).width > PX - 110); g.fillText(name, X + PX / 2, y + FLAG / 2 + k * .04); } return { i, name, address, line, f, x: f ? f.x : r.x, z: f ? f.z : r.z, stop: r, y: 3.05 }; });
    for (const o of this.list) for (const q of this.list) if (q.i < o.i && Math.hypot(q.x - o.x, q.z - o.z) < W && Math.abs(q.y - o.y) < H) o.y += H + .06; // two in one building: one board above the other
    const quad = (p, n, uv) => { const b = P.length / 3; for (let k = 0; k < 4; k++) { P.push(...p[k]); N.push(...n); T.push(...uv[k]); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    for (const o of this.list) { if (!o.f) continue; const { nx, nz } = o.f, rx = -nz, rz = nx, at = (a, b, d) => [o.x + rx * a + nx * d, o.y + b, o.z + rz * a + nz * d], h = H / 2, w = W / 2, D = .1, u0 = (o.i & 1) / 2, v1 = 1 - (o.i >> 1) * ROW / c.height, v0 = v1 - ROW / c.height, e = [[u0 + .002, v0 + .003], [u0 + .002, v0 + .003], [u0 + .002, v0 + .003], [u0 + .002, v0 + .003]];
      quad([at(w, -h, D), at(-w, -h, D), at(-w, h, D), at(w, h, D)], [nx, 0, nz], [[u0, v0], [u0 + .5, v0], [u0 + .5, v1], [u0, v1]]); quad([at(w, h, D), at(-w, h, D), at(-w, h, 0), at(w, h, 0)], [0, 1, 0], e); quad([at(w, -h, 0), at(-w, -h, 0), at(-w, -h, D), at(w, -h, D)], [0, -1, 0], e); quad([at(w, -h, 0), at(w, -h, D), at(w, h, D), at(w, h, 0)], [rx, 0, rz], e); quad([at(-w, -h, D), at(-w, -h, 0), at(-w, h, 0), at(-w, h, D)], [-rx, 0, -rz], e);
      { o.v = [P.length / 3]; const fv1 = 1 - (ROW * rows + (o.i >> 1) * FLAG) / c.height, fv0 = fv1 - FLAG / c.height, a0 = W / 2 + .3, F = (d, b, t) => [o.f.x + rx * (a0 + t) + nx * d, FY + b, o.f.z + rz * (a0 + t) + nz * d], n0 = .22, n1 = n0 + FW, uv = [[u0, fv1], [u0, fv0], [u0 + .5, fv0], [u0 + .5, fv1]]; // the name runs upwards on both faces
        quad([F(n0, 0, .02), F(n1, 0, .02), F(n1, FH, .02), F(n0, FH, .02)], [rx, 0, rz], uv); quad([F(n1, 0, -.02), F(n0, 0, -.02), F(n0, FH, -.02), F(n1, FH, -.02)], [-rx, 0, -rz], uv); for (const y of [-.03, FH]) { quad([F(0, y, .03), F(n1 + .05, y, .03), F(n1 + .05, y + .035, .03), F(0, y + .035, .03)], [rx, 0, rz], e); quad([F(0, y, -.03), F(n1 + .05, y, -.03), F(n1 + .05, y + .035, -.03), F(0, y + .035, -.03)], [-rx, 0, -rz], e); quad([F(0, y + .035, -.03), F(n1 + .05, y + .035, -.03), F(n1 + .05, y + .035, .03), F(0, y + .035, .03)], [0, 1, 0], e); } o.v[1] = P.length / 3; o.pole = [o.f.x + rx * a0, o.f.z + rz * a0]; } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); G.setIndex(ix); this.mat = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffe2b4, emissiveIntensity: 0, roughness: .5, side: THREE.DoubleSide }); this.mesh = new THREE.Mesh(G, this.mat); this.mesh.castShadow = this.mesh.receiveShadow = true; scene.add(this.mesh);
  }
  /** The house front for a sign: the nearest one that can be seen from a street a bike may use. */
  wall(props, S, x, z) { let best = null, bd = 1e9; for (const d of [0, 12, 24, 38, 54]) { for (let k = 0; k < (d ? 12 : 1); k++) { const a = k * Math.PI / 6, f = props.front(x + Math.cos(a) * d, z + Math.sin(a) * d); if (!f || f.l < 3.2) continue; const r = S.nearest(f.x, f.z, 60, 6); if (!r) continue; const g = Math.hypot(r.x - f.x, r.z - f.z), q = Math.hypot(f.x - x, f.z - z) + g; if (g > 22 || q > bd || (r.x - f.x) * f.nx + (r.z - f.z) * f.nz < 1 || !S.clear(r.x, r.z, f.x + f.nx * .6, f.z + f.nz * .6)) continue; bd = q; best = [f, r]; } if (best) return best; } return [null, S.nearest(x, z, 160, 6) || { x, z }]; }
  /** The office the rider has just reached, if any. */
  at(x, z) { this.mat.emissiveIntensity = .55 * U.uNight.value; for (const o of this.list) if (Math.hypot(o.stop.x - x, o.stop.z - z) < 14 || Math.hypot(o.x - x, o.z - z) < 14) if (!this.got(o)) return o; return null; }
  got(o) { return this.saved.includes(o.name); }
  next() { return this.list.find(o => !this.got(o)) || null; }
}
