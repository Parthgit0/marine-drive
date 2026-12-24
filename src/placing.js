// Works out where the stuff of a street stands: parked cars first, then every model file that carries meta.place.
// Slow and thorough, so tools/bake.mjs runs it once and the game only loads the answer. The rules are explained in docs/STREETS.md.
import { hash, project, loadPack, clamp } from './data.js';
import { KERB } from './ground.js';
import { Grid } from './streets.js';
import { SIGHTS, STARTS } from './places.js';
import { JOBS } from './jobs.js';
import { Game } from './game.js';
import { POSTS } from './life.js';
import { replaced } from './world.js';
const look = (fx, fz) => Math.atan2(fx, -fz), seedOf = id => { let h = 7; for (const c of id) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return Math.abs(h) % 100003; }, at = P => P.at || 'kerb';
// parts of town, so that a rule can say "city" and not list ten names
export const TOWN = {
  west: ['Mayfair', 'Belgravia', 'Marylebone', 'East Marylebone', 'Fitzrovia', "St. James's", 'Bloomsbury', 'Victoria'], soho: ['Soho', 'Covent Garden', 'Seven Dials', 'St Giles'], legal: ['Holborn', "Gray's Inn", 'Temple', 'St Clement Danes', 'Hatton Garden'],
  city: ['Bank', "St Paul's", 'Moorgate', 'Monument', 'Bishopsgate', 'Leadenhall Market', 'Blackfriars', 'Tower Hill', 'Aldgate', 'Barbican', 'West Smithfield', 'Farringdon'], east: ['Spitalfields', 'Bishopsgate Without', 'East Smithfield', 'Finsbury', 'Clerkenwell', 'Clerkenwell Green'],
  south: ['The Borough', 'Lambeth', 'South Bank', 'Bankside', 'Waterloo', 'Southwark', 'Borough Market', 'Elephant and Castle', 'Bermondsey Village', 'Bermondsey Spa', "Butler's Wharf", "St Olave's Estate", 'Purbrook Estate', "St John's Estate"], westminster: ['Westminster'],
};
const PART = {}; for (const k in TOWN) for (const h of TOWN[k]) PART[h] = k;
// how much of the kerb that could be parked on really is, and how many ordinary two-way streets have cars down both sides
const PARKED = { west: .88, soho: .42, legal: .66, city: .3, east: .74, south: .8, westminster: .6 }, BOTH = { west: .62, south: .5, east: .45, legal: .35 };
const NOPARK = /Bridge|Embankment|The Mall|Whitehall|Parliament|Horse Guards|Birdcage|Constitution|Piccadilly|Regent Street|Oxford Street|Strand|Trafalgar|Tower Hill|Leicester Square|Carnaby|Market|Neal Street|Inner Temple|Middle Temple|Approach|Tunnel|Underpass|Queen's Walk/;
// how much room the things that were here before take, in metres round their middle
const ROOM = { k2: .75, k6: .7, pillar_box: .4, edward_post_box: .4, street_lamp: .28, dolphin_lamp: .4, trafalgar_lamp: .5, park_bench: 1, camel_bench: 1.1, bollard: .22, litter_bin: .4, belisha_beacon: .3, traffic_light: .35, bus_stop: 2.7, tube_entrance: 4, cafe_set: 1.35, flower_stall: 1.5, fruit_stall: 1.6, news_stand: 1.5, road_works: 2.9 };

export class Placer {
  constructor(props) { this.p = props; this.s = props.s; this.busy = new Grid(8); this.tall = new Grid(32); this.zones = new Grid(32); this.own = new Map(); this.hoods = new Map(); }
  async ready(L) {
    this.L = L; const S = this.s, P = this.p; S.rasters.delete = () => false; // keep every raster while we work; done() puts that back
    const [bp, gp] = await Promise.all(['buildings', 'ground'].map(n => loadPack(`./data/${n}.json`))); this.gp = gp; for (const k in ROOM) for (const o of L[k] || []) if (!o.gone) this.block(o.x, o.z, ROOM[k]); for (const l of Object.values(POSTS)) for (const q of l) this.block(...project(q[0], q[1]), 1.5); /* guards, buskers and the rest keep their pitch */
    for (const o of P.K.tree) this.block(o.x, o.z, .55); for (const d of L.docks) { for (const [x, z] of d.slots) { this.block(x, z, 1.1); this.block(x - Math.sin(d.yaw) * 1.6, z + Math.cos(d.yaw) * 1.6, 1); this.zone(x, z, 8.5); } if (d.sign) this.block(...d.sign, .6); const [mx, mz] = d.slots[d.slots.length >> 1] || [], g = mx !== undefined && S.nearest(mx, mz, 90, 6); if (g) { const n = Math.ceil(Math.hypot(g.x - mx, g.z - mz)); for (let i = 1; i < n; i++) this.block(mx + (g.x - mx) * i / n, mz + (g.z - mz) * i / n, 2.6); } } // the way in from the street stays open
    // where nothing may be parked: crossings, lights, bus stops, stations, stalls, starting places, job ends, sights and landmarks, junctions
    const X = gp.get('cross'); this.cross = []; for (let i = 0; i < X.length; i += 5) { this.zone(X[i], X[i + 1], X[i + 4] === 1 ? 15 : 9); this.cross.push({ x: X[i], z: X[i + 1] }); this.block(X[i], X[i + 1], X[i + 3] / 2 + 1.6); }
    for (const [k, r] of [['traffic_light', 11], ['bus_stop', 17], ['tube_entrance', 10], ['fruit_stall', 7], ['flower_stall', 7], ['road_works', 7]]) for (const o of L[k]) this.zone(o.x, o.z, r); for (const s of SIGHTS) { const [x, z] = project(s[1], s[2]); this.zone(x, z, 42); this.tall.add([x, z], x - 95, z - 95, x + 95, z + 95); } for (const s of STARTS) this.zone(...project(s[1], s[2]), 13); for (const j of JOBS) for (const e of [j.a, j.b]) this.zone(...project(e[1], e[2]), 14); for (const m of P.w.marks) this.zone(m.x, m.z, Math.min(60, (m.r || 12) * .6 + 8));
    for (let v = 0; v < S.adj.length; v++) { if (S.adj[v].length < 3) continue; const n = S.adj[v].filter(e => S.rank[e] <= 6 || S.w[e] > 5), r = Math.max(...S.adj[v].map(e => S.w[e])) / 2; this.zone(S.nodes[v * 2], S.nodes[v * 2 + 1], n.length > 2 ? r + 6.5 : r + 2.6); }
    this.fronts(bp); return this;
  }
  /** Starts from a layout that is already furnished, so that one new model can be tried without working out the rest again. */
  keep(L, CAT) { this.R = L.rows; this.standOff(); for (const id in L.things) { const P = CAT[id]?.meta.place, [w, d] = P?.size || [.6, .6]; this.own.set(id, L.things[id]); if (P && !P.flat && !P.up && P.at !== 'bay') for (const q of L.things[id]) this.block(q.x, q.z, Math.max(w, d) / 2); } }
  standOff() { const S = this.s; for (const q of this.R) for (let s = q[2]; s <= q[3]; s += 1.8) { const o = S.at(q[0], s), k = S.w[q[0]] / 2 - 1; this.block(o.x - o.dz * q[1] * k, o.z + o.dx * q[1] * k, 1.05); } }
  done() { delete this.s.rasters.delete; const R = this.s.rasters; for (const k of [...R.keys()].slice(0, Math.max(0, R.size - 14))) R.delete(k); }
  zone(x, z, r) { this.zones.add([x, z, r], x - r, z - r, x + r, z + r); }
  zoned(x, z) { for (const q of this.zones.near(x, z, 1)) if (Math.hypot(q[0] - x, q[1] - z) < q[2]) return true; return false; }
  block(x, z, r) { this.busy.add([x, z, r], x - r, z - r, x + r, z + r); }
  free(x, z, r) { for (const q of this.busy.near(x, z, r + .1)) if (Math.hypot(q[0] - x, q[1] - z) < q[2] + r) return false; return true; }
  hood(x, z) { const k = Math.floor(x / 40) + ',' + Math.floor(z / 40); if (this.hoods.has(k)) return this.hoods.get(k); let h = '', hd = 1e9; for (const q of this.s.hoods) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < hd) { hd = d; h = q[2]; } } this.hoods.set(k, h); return h; }
  part(x, z) { return PART[this.hood(x, z)] || 'west'; }
  /** main: A and B roads. high: busy through streets. side: everything ordinary. mews: yards and mews. lane: back lanes and service roads. */
  kind(e) { const S = this.s, n = S.name[e] ? S.names[S.name[e] - 1] : ''; return /\b(Mews|Yard)\b/.test(n) ? 'mews' : S.rank[e] <= 2 ? 'main' : S.rank[e] === 3 ? 'high' : S.rank[e] <= 5 ? 'side' : 'lane'; }

  // ---- house fronts: every outside wall that looks at a street, with its bays and railings (the same sums as src/buildings.js)
  fronts(bp) {
    const S = this.s, ring = bp.lines('ring'), rings = bp.get('rings'), G = Object.fromEntries(['h', 'mh', 'mat', 'use', 'lm'].map(k => [k, bp.get(k)])), skip = replaced(), F = this.F = []; this.fg = new Grid(16); this.rails = new Grid(12);
    for (let i = 0; i < G.h.length; i++) {
      if (G.mh[i] >= 1 || G.h[i] < 5 || skip.has(i)) continue; const P = ring.of(rings[i]), n = P.length / 2, m = G.mat[i], h = G.h[i], use = G.use[i]; let A = 0; for (let j = 0; j < n; j++) { const q = (j + 1) % n; A += P[j * 2] * P[q * 2 + 1] - P[q * 2] * P[j * 2 + 1]; } const railed = use === 0 && (m === 0 || m === 2) && !G.lm[i] && h > 8.5 && h < 21 && Math.abs(A) / 2 < 420;
      for (let j = 0; j < n; j++) {
        const q = (j + 1) % n, x1 = P[j * 2], z1 = P[j * 2 + 1], x2 = P[q * 2], z2 = P[q * 2 + 1], L = Math.hypot(x2 - x1, z2 - z1); if (L < 3) continue; const nx = (z2 - z1) / L, nz = -(x2 - x1) / L, rail = railed && L >= 4; if (rail) this.rails.add([x1 + nx * 1.05, z1 + nz * 1.05, x2 + nx * 1.05, z2 + nz * 1.05], x1 + nx, z1 + nz, x2 + nx, z2 + nz);
        const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2, g = S.nearest(mx + nx * 5, mz + nz * 5, 13, 7); if (!g || (g.x - mx) * nx + (g.z - mz) * nz < 1.5 || S.surface(mx + nx * 1.4, mz + nz * 1.4) < 0) continue;
        const kind = use >= 2 && use < 9 ? 'pub' : use === 1 ? 'shop' : m >= 4 || h > 27 ? 'office' : 'home', bay = m === 2 ? 2.9 : m === 3 ? 3.1 : m === 5 ? 2.4 : 2.65, nb = Math.max(1, Math.floor(kind === 'home' ? L / bay + .25 : L / 5.4 + .3)), f = { id: F.length, x1, z1, x2, z2, L, nx, nz, kind, h, nb, bw: L / nb, rail, e: g.e }; F.push(f); this.fg.add(f, x1, z1, x2, z2);
      }
    }
  }
  /** Would something this wide be in the way of a bicycle keeping to its lane? In an alley the pavement is hardly there. */
  inLane(x, z, r) { const S = this.s, g = S.nearest(x, z, 7, 5); return !!g && Math.hypot(x - g.x, z - g.z) - (S.one[g.e] ? 0 : S.w[g.e] / 4 + .6) < r + .62; }
  /** Distance to the first wall or railing along a direction. */
  ray(x, z, dx, dz, max) { let b = max; const cut = g => { const wx = g[2] - g[0], wz = g[3] - g[1], D = dx * wz - dz * wx; if (Math.abs(D) < 1e-6) return; const t = ((g[0] - x) * wz - (g[1] - z) * wx) / D, u = ((g[0] - x) * dz - (g[1] - z) * dx) / D; if (t > .01 && t < b && u >= 0 && u <= 1) b = t; }, mx = x + dx * max / 2, mz = z + dz * max / 2, r = max / 2 + .5; for (const i of this.s.solid.near(mx, mz, r)) cut(this.s.side(i)); for (const g of this.rails.near(mx, mz, r)) cut(g); return b; }
  /** The pavement beside street e, s metres along, on its right (sd 1) or left (-1): where the kerb is and how deep the footway. null where there is no proper kerb. */
  foot(e, sd, s) {
    const S = this.s, o = S.at(e, s), nx = -o.dz * sd, nz = o.dx * sd, w = S.w[e] / 2; let k = -1; for (const d of [0, .5, -.5, 1]) { const a = w + d; if (S.surface(o.x + nx * (a - .55), o.z + nz * (a - .55)) === 0 && S.surface(o.x + nx * (a + .55), o.z + nz * (a + .55)) === 1) { k = a; break; } } if (k < 0) return null;
    const x = o.x + nx * k, z = o.z + nz * k, hit = this.ray(x, z, nx, nz, 7); let deep = .5; while (deep < hit && S.surface(x + nx * (deep + .3), z + nz * (deep + .3)) >= 1) deep += .4; return { x, z, nx, nz, dx: o.dx, dz: o.dz, deep: Math.min(deep, hit), k };
  }
  front(x, z, nx, nz, r = 9) { let b = null, bd = r; for (const f of this.fg.near(x, z, r)) { if (f.nx * nx + f.nz * nz > -.5) continue; const dx = f.x2 - f.x1, dz = f.z2 - f.z1, t = clamp(((x - f.x1) * dx + (z - f.z1) * dz) / (f.L * f.L), 0, 1), d = Math.hypot(f.x1 + dx * t - x, f.z1 + dz * t - z); if (d < bd) { bd = d; b = f; } } return b; }

  // ---- parked cars: rows of [street, side, from, to, kind], metres along the street.
  // p residents' bay, t taxi rank, m motorcycle bay, v van on double yellows, y a car in a mews; after that, stretches [from, to] kept for something else
  rows() {
    const S = this.s, R = this.R = [], on = new Map(), add = (e, sd, a, b, kind) => { const k = e * 2 + (sd > 0); if (!on.has(k)) on.set(k, []); on.get(k).push([a, b]); R.push([e, sd, a, b, kind]); }, taken = (e, sd, a, b) => (on.get(e * 2 + (sd > 0)) || []).some(q => a < q[1] + 2 && b > q[0] - 2);
    const other = (e, x, z) => { for (const i of S.grid.near(x, z, 8)) { const g = S.segs[i]; if (g[0] === e) continue; const dx = g[3] - g[1], dz = g[4] - g[2], t = clamp(((x - g[1]) * dx + (z - g[2]) * dz) / (g[5] * g[5]), 0, 1); if (Math.hypot(g[1] + dx * t - x, g[2] + dz * t - z) < S.w[g[0]] / 2 + 1.1) return true; } return false; }; // never on somebody else's road
    const ok = (e, sd, s) => { const f = this.foot(e, sd, s); return !!f && Math.abs(f.k - S.w[e] / 2) <= .6 && !this.zoned(f.x - f.nx, f.z - f.nz) && S.surface(f.x - f.nx * 1.9, f.z - f.nz * 1.9) === 0 && !other(e, f.x - f.nx, f.z - f.nz); };
    const runs = (e, sd, least, most) => { const L = S.len[e], out = []; let a = -1; for (let s = 1; s <= L; s++) { const good = s <= L - 1 && ok(e, sd, s); if (good && a < 0) a = s; if (a >= 0 && (!good || s - a >= most)) { if (s - 1 - a >= least) out.push([a, s - 1]); a = -1; if (good) s += 5; } } return out; };
    // an errand that leads the wrong way up a narrow one-way street needs its whole width: rider and oncoming car would meet nose to nose beside the parked cars
    const free = new Set(); for (const j of JOBS) { const a = project(j.a[1], j.a[2]), b = project(j.b[1], j.b[2]), P = Game.prototype.path.call({ streets: S }, ...a, ...b)?.pts || []; for (let i = 1; i < P.length; i++) { const dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1], g = S.nearest(P[i - 1][0] + dx / 2, P[i - 1][1] + dz / 2, 3, 6); if (g && S.one[g.e] && S.w[g.e] < 6.4 && dx * g.dx + dz * g.dz < 0) free.add(g.e); } }
    // taxi ranks, where they really are
    for (const [i, q] of this.p.X.rank.entries()) { const [x, z] = project(q[0], q[1]), g = S.nearest(x, z, 45, 5); if (!g || S.w[g.e] < 6.4) continue; const near = (x - g.x) * -g.dz + (z - g.z) * g.dx > 0 ? 1 : -1; for (const sd of S.one[g.e] ? [near, -near] : [near]) { const L = runs(g.e, sd, 10, 40).map(r => [Math.abs((r[0] + r[1]) / 2 - g.s), r]).sort((a, b) => a[0] - b[0]); if (!L.length) continue; const [a, b] = L[0][1], h = Math.min((b - a) / 2, 9 + hash(i, 4) * 9), c = clamp(g.s, a + h, b - h); if (!taken(g.e, sd, c - h, c + h)) add(g.e, sd, c - h, c + h, 't'); break; } }
    for (let e = 0; e < S.n; e++) {
      const kd = this.kind(e), rk = S.rank[e], w = S.w[e], one = S.one[e], L = S.len[e], nm = S.name[e] ? S.names[S.name[e] - 1] : ''; if (L < 20 || rk < 3 || (rk > 6 && kd !== 'mews') || free.has(e) || NOPARK.test(nm)) continue; const m = S.at(e, L / 2), pt = this.part(m.x, m.z), want = PARKED[pt] * (rk === 3 ? .35 : rk === 4 ? .75 : 1), h0 = hash(S.name[e] || e, Math.floor((m.x + m.z) / 150));
      if (kd === 'mews') { if (w < 3.9 || (rk <= 6 && w < 4.9)) continue; const sd = h0 < .5 ? 1 : -1; for (let s = 9; s < L - 8; s += 8 + hash(e, s | 0) * 12) { const o = S.at(e, s), k = w / 2 - .95, x = o.x - o.dz * sd * k, z = o.z + o.dx * sd * k; if (hash(e, (s | 0) + 9) > .7 || S.surface(x, z) !== 0 || this.zoned(x, z) || S.resolve({ x, z }, .85) || other(e, x, z)) continue; add(e, sd, s - 2.4, s + 2.4, 'y'); } continue; }
      // which sides can take cars and still leave a lane: docs/STREETS.md has the sums
      if (w < (one ? 4.9 : 6.4)) continue; const both = w >= (one ? 7.4 : 8.8) || (rk === 5 && L > 45 && w >= 6.9 && hash(S.name[e] || e, 5) < (BOTH[pt] || 0)), first = h0 < (one ? .78 : .5) ? 1 : -1;
      for (const sd of both ? [first, -first] : [first]) for (const [a, b] of runs(e, sd, 6.5, 44)) { if (taken(e, sd, a, b)) continue; const h = hash(e * 2 + (sd > 0), a); if (h > want) { if (h > .97) add(e, sd, a, Math.min(b, a + 7), 'v'); continue; } const k = h / want; if (b - a < 9 && k < .5) add(e, sd, a, b, 'm'); else if (k < .06 && b - a > 20) { add(e, sd, a, a + 8, 'm'); add(e, sd, a + 11, b, 'p'); } else add(e, sd, a, b, 'p'); }
    }
    this.standOff(); return R;
  }

  // ---- everything else, by its own rule. A site: where, which way the kerb runs (tx, tz), which way the road is (rx, rz), and how much footway is left over
  *sites(P, id) {
    const S = this.s, sd0 = seedOf(id), [W, D] = P.size || [.6, .6], every = P.every || 40, streets = P.streets || ['main', 'high', 'side'], out = P.out ?? D / 2 + .35, r = (a, b) => hash(a + sd0 * 7, b + sd0), how = at(P);
    const onKerb = (f, key, e) => ({ x: f.x + f.nx * out, z: f.z + f.nz * out, tx: f.dx, tz: f.dz, rx: -f.nx, rz: -f.nz, left: f.deep - out - D / 2, y: KERB, key, e });
    if (how === 'kerb') for (let e = 0; e < S.n; e++) { const L = S.len[e]; if (L < 9 || !streets.includes(this.kind(e))) continue; for (const sd of [1, -1]) for (let k = 0; k < L / every; k++) { const s = (k + .5 + (r(e * 2 + sd, k) - .5) * .8) * every, f = s > 4.5 && s < L - 4.5 && this.foot(e, sd, s); if (f) yield onKerb(f, [e * 2 + (sd > 0), k], e); } }
    else if (how === 'junction') for (let e = 0; e < S.n; e++) { const L = S.len[e]; if (L < 9 || !streets.includes(this.kind(e))) continue; for (const sd of [1, -1]) for (const [end, v] of [[0, S.a[e]], [1, S.b[e]]]) { if (S.adj[v].filter(q => S.rank[q] <= 5).length < 3) continue; const back = Math.max(...S.adj[v].map(q => S.w[q])) / 2 + 3 + r(e, sd + end * 3) * 3, f = back < L / 2 && this.foot(e, sd, end ? L - back : back); if (f) yield onKerb(f, [e * 2 + (sd > 0), end], e); } }
    else if (['wall', 'home', 'shop', 'pub', 'office', 'front'].includes(how)) for (const f of this.F) {
      if ((how !== 'wall' && how !== 'front' && how !== f.kind) || (P.rail && !f.rail) || !streets.includes(this.kind(f.e))) continue; const ux = (f.x1 - f.x2) / f.L, uz = (f.z1 - f.z2) / f.L, y = P.up ? KERB + (Array.isArray(P.up) ? P.up[0] + r(f.id, 77) * (P.up[1] - P.up[0]) : P.up) : KERB;
      const site = (u, o, key) => { const X = d => f.x2 + ux * u + f.nx * d, Z = d => f.z2 + uz * u + f.nz * d; return { x: X(o), z: Z(o), tx: ux, tz: uz, rx: f.nx, rz: f.nz, front: f, y, key, e: f.e, get left() { const far = o + D / 2; let d = far; while (d < far + 5 && S.surface(X(d + .3), Z(d + .3)) >= 1) d += .4; return d - far; } }; };
      if (how === 'front') { if (f.L < W + .4 || f.h < (P.high ? P.high[0] : (P.tall || 0) + .5) || f.h > (P.high?.[1] ?? 999) || (P.by && !P.by.includes(f.kind))) continue; const q = site(f.L / 2, P.out ?? D / 2 + .03, [f.id, 0]); yield { x: q.x, z: q.z, tx: ux, tz: uz, rx: f.nx, rz: f.nz, front: f, y: P.fit ? f.h + 1.1 : y, key: q.key, e: f.e, left: q.left, fill: P.up ? 0 : Math.max(1, Math.floor((f.L - .3) / W)) }; continue; }
      const o = P.out ?? (f.rail && !P.up ? 1.12 : 0) + D / 2 + .04; if (how === 'shop' || how === 'pub' || P.middle) { if (f.bw > W + .4) for (let i = 0; i < f.nb; i++) yield site((i + .5) * f.bw + (r(f.id, i + 20) - .5) * Math.max(0, f.bw - W - 1) * (P.middle ? 0 : 1), o, [f.id, i]); }
      else if (f.L > W + .3) for (let i = 0; i <= f.nb; i += P.ends ? f.nb : 1) yield site(clamp(i * f.bw, W / 2 + .12, f.L - W / 2 - .12), o, [f.id, i]); // between the bays: never in front of a door or a window
    }
    else if (how === 'beside') for (const [i, o] of [P.of].flat().flatMap(k => this.things(k)).entries()) { const g = S.nearest(o.x, o.z, 22, 6); if (!g) continue; const sd = (o.x - g.x) * -g.dz + (o.z - g.z) * g.dx > 0 ? 1 : -1; for (const m of r(i, 3) < .5 ? [1, -1] : [-1, 1]) { const s = g.s + m * ((P.off ?? 1) + r(i, 5) * (P.within || 0)), f = s > 3 && s < S.len[g.e] - 3 && this.foot(g.e, sd, s); if (f) { yield onKerb(f, [i, m > 0 ? 1 : 0], g.e); if (!P.both) break; } } }
    else if (how === 'park') for (const [i, g] of S.wsegs.entries()) { const L = Math.hypot(g[3] - g[1], g[4] - g[2]), dx = (g[3] - g[1]) / L, dz = (g[4] - g[2]) / L; if (L < 4) continue; for (let k = 0; k < L / every; k++) { const s = (k + r(i, k)) * every, sd = r(i, k + 50) < .5 ? 1 : -1, x = g[1] + dx * s - dz * sd * (P.out ?? 2.2), z = g[2] + dz * s + dx * sd * (P.out ?? 2.2); if (s < L && S.surface(x, z) === 2) yield { x, z, tx: dx, tz: dz, rx: dz * sd, rz: -dx * sd, left: 9, y: KERB, key: [i, k] }; } }
    else if (how === 'river') { const B = this.gp.lines('bank'), o = P.out ?? D / 2 + .4; for (let i = 0; i < B.n; i++) { const p = B.of(i); let q = r(i, 1) * every, n = 0; for (let k = 0; k < p.length / 2 - 1; k++) { const x1 = p[k * 2], z1 = p[k * 2 + 1], L = Math.hypot(p[k * 2 + 2] - x1, p[k * 2 + 3] - z1); if (L < .1) continue; const dx = (p[k * 2 + 2] - x1) / L, dz = (p[k * 2 + 3] - z1) / L; for (; q < L; q += every) { n++; for (const sd of [1, -1]) { const x = x1 + dx * q - dz * sd * o, z = z1 + dz * q + dx * sd * o; if (S.surface(x, z) >= 1 && S.surface(x - dz * sd * 1.5, z + dx * sd * 1.5) >= 1) yield { x, z, tx: dx, tz: dz, rx: -dz * sd, rz: dx * sd, left: 3, y: KERB, key: [i, n] }; } } q -= L; } } }
    else if (how === 'road') for (let e = 0; e < S.n; e++) { if (!streets.includes(this.kind(e))) continue; const L = S.len[e], a = P.across || [-.35, .35]; for (let k = 0; k < L / every; k++) { const s = (k + r(e, k)) * every, o = S.at(e, s), c = (a[0] + (a[1] - a[0]) * r(e, k + 90)) * S.w[e], x = o.x - o.dz * c, z = o.z + o.dx * c; if (s < L && S.surface(x, z) === 0) yield { x, z, tx: o.dx, tz: o.dz, rx: o.dx, rz: o.dz, left: 9, y: 0, key: [e, k], e }; } }
    else if (how === 'bay') for (const [i, q] of this.R.entries()) { const L = q[3] - q[2]; if (q[4] !== 'p' || L < W + 6 || q.length > 5) continue; const s = q[2] + .3 + W / 2 + Math.floor(r(i, 2) * (L - W - .6)), o = S.at(q[0], s), k = S.w[q[0]] / 2 - .15 - D / 2; yield { x: o.x - o.dz * q[1] * k, z: o.z + o.dx * q[1] * k, tx: o.dx, tz: o.dz, rx: o.dz * q[1], rz: -o.dx * q[1], left: 9, y: 0, key: [i, 1], e: q[0], row: q, s }; }
    else throw new Error(`${id}: meta.place.at is "${how}", which is no place`);
  }
  /** Things that something can stand beside. */
  things(k) {
    const P = this.p, L = this.L, X = P.X, pt = (q, i) => { const [x, z] = project(q[0], q[1]); return { x, z, i }; }, of = { station: () => L.tube_entrance, busstop: () => L.bus_stop, lamp: () => L.street_lamp, bin: () => L.litter_bin, phone: () => [...L.k6, ...L.k2], signal: () => L.traffic_light, post: () => L.pillar_box, bench: () => L.park_bench, tree: () => P.K.tree, dock: () => P.K.dock, crossing: () => this.cross, rank: () => X.rank.map(pt), cafe: () => L.cafe_set, pub: () => this.F.filter(f => f.kind === 'pub').map(f => ({ x: (f.x1 + f.x2) / 2, z: (f.z1 + f.z2) / 2 })), market: () => X.market.flatMap((q, i) => { const o = pt(q); return Array.from({ length: 9 }, (_, j) => ({ x: o.x + (hash(i, j) - .5) * 70, z: o.z + (hash(j, i + 40) - .5) * 70 })); }) };
    const r = of[k]?.() || this.own.get(k) || L[k]; if (!r) throw new Error('nothing to stand beside is called ' + k); return r;
  }
  /** All the places for one model, as {x, y, z, yaw}. */
  place(id, P) {
    const S = this.s, out = [], sd0 = seedOf(id), r = (a, b) => hash(a + sd0 * 13, b + sd0 * 3 + 1), [W, D] = P.size || [.6, .6], apart = new Grid(32), max = Math.round((P.max || 1600) * 1.32) /* the limits were set for the first ride area, before the south and west were added */, pad = P.clear ?? .12, flat = P.flat, how = at(P), cand = []; if (how === 'bay' && !this.R) throw new Error('rows() first');
    for (const q of this.sites(P, id)) { let c = P.chance ?? 1; const d = P.districts; if (d) c *= d[this.hood(q.x, q.z)] ?? d[this.part(q.x, q.z)] ?? d['*'] ?? 0; if (c && P.by) { const f = q.front || this.front(q.x, q.z, -q.rx, -q.rz); if (!f || !P.by.includes(f.kind)) c = 0; } const h = r(q.key[0], q.key[1]); if (h < c) cand.push([h / c, q]); }
    if (cand.length > max) cand.sort((a, b) => a[0] - b[0]); // too many: the luckiest first, all over town
    for (const [, q] of cand) {
      if (out.length >= max) break; if (P.apart && [...apart.near(q.x, q.z, P.apart)].some(o => Math.hypot(o.x - q.x, o.z - q.z) < P.apart)) continue; if ((P.tall || 1) > 1.9 && !P.up && [...this.tall.near(q.x, q.z, 1)].some(o => Math.hypot(o[0] - q.x, o[1] - q.z) < 95)) continue; if (!flat && !P.up && q.left < (P.walk ?? 1.5)) continue;
      const [g0, g1] = P.group || [1, 1], step = q.fill ? W : W + (P.gap ?? .1), room = q.front?.kind === 'home' && !P.up ? Math.max(1, Math.floor((q.front.bw - 1.2 + step - W) / step)) : 99, n = q.fill || Math.min(room, g0 + Math.min(g1 - g0, Math.floor(r(q.key[0], q.key[1] + 31) * (g1 - g0 + 1)))), put = []; // no more than fit between two doors
      for (let i = 0; i < n; i++) {
        const a = (i - (n - 1) / 2) * step, j = (r(q.key[0], q.key[1] * 9 + i + 60) - .5) * (P.jitter || 0), x = q.x + q.tx * a + q.rx * j, z = q.z + q.tz * a + q.rz * j, R = Math.min(W, D) / 2, big = Math.max(W, D), m = Math.ceil(big / (R * 2)), wide = W >= D, spots = []; let good = true;
        const face = P.face ?? 'road', f = face === 'road' ? [q.rx, q.rz] : face === 'wall' ? [-q.rx, -q.rz] : face === 'along' ? [q.tx, q.tz] : face === 'traffic' ? (S.one[q.e] ? [-q.tx, -q.tz] : [-q.rz, q.rx]) : null, yaw = (f ? look(...f) : r(q.key[0], q.key[1] + i * 7 + 5) * 6.283) + (P.turn ? (r(q.key[1] + i, q.key[0]) - .5) * 2 * P.turn : 0); for (let k = 0; k < m; k++) { const b = m === 1 ? 0 : (k / (m - 1) - .5) * (big - R * 2); spots.push([x + (wide ? q.tx : q.rx) * b, z + (wide ? q.tz : q.rz) * b, R]); } // the footprint, as a row of circles
        if (!P.up && how !== 'bay') for (const [sx, sz, sr] of spots) { const g = S.surface(sx, sz); if (!flat && how !== 'road' && this.inLane(sx, sz, sr)) good = false; if (how === 'road' ? g !== 0 : g < 1) good = false; else if (!flat && (!this.free(sx, sz, sr + pad) || (how !== 'front' && S.resolve({ x: sx, z: sz }, Math.max(.05, sr - .12))))) good = false; }
        if (good) put.push([{ x, y: q.y, z, yaw }, spots]); else if (q.fill) { put.length = 0; break; }
      }
      if (put.length < (q.fill ? 1 : g0)) continue; if (q.row) { if (q.row.length > 5) continue; q.row.push(q.s - W / 2 - .3, q.s + W / 2 + .3); }
      for (const [o, spots] of put) { out.push(o); apart.add(o, o.x, o.z, o.x, o.z); if (!flat && !P.up) for (const s of spots) this.block(...s); }
    }
    this.own.set(id, out); return out;
  }
}
