// The town's greenery, started by props.js: loads the leaf pictures, grows every kind of tree and plant, and puts them where place.js decided.
import { hash } from '../data.js';
import { KERB } from '../ground.js';
import { Grid } from '../streets.js';
import { CAT } from '../models/index.js';
import { Forest, Copies } from './forest.js';
import { Lawn } from './lawn.js';
import { load } from './mat.js';
import * as P from './place.js';

export class Greenery {
  constructor(props) { this.p = props; this.scene = props.scene; this.s = props.s; this.forest = new Forest(this.scene); }
  /** Everything place.js works out. tools/green-place.mjs saves it. */
  layout() { const { p, s } = this; s.rasters = Object.assign(new Map(), { delete: () => false }); const pond = new Grid(20); for (const q of p.ponds || []) pond.add(q, q[0], q[1], q[0], q[1]); const wet = (x, z) => { for (const q of pond.near(x, z, 8)) if (Math.hypot(q[0] - x, q[1] - z) < 8) return true; return false; }; return { trees: P.packTrees(P.trees(p.K.tree, s, wet)), plants: P.packPlants(P.plants(s, p.K.tree, p.L, wet)) }; }
  async build(say) {
    const file = fetch('./data/green.json').then(r => r.ok && !/[?&]bake/.test(location.search) ? r.json() : null).catch(() => null), pics = load(); let L = await file; if (!L) L = this.L = this.layout(); await pics; const F = this.forest, kinds = [];
    for (const k of P.KINDS) { const [id, v] = k.split('/'); if (!CAT[id]) { kinds.push(null); continue; } kinds.push(F.add(id, CAT[id])[+v]); if (kinds.length % 3 === 0) { say?.(); await new Promise(r => setTimeout(r)); } }
    const T = P.unpackTrees(L.trees), all = []; this.p.K.tree.forEach((o, i) => { const [k, sx, sy, pit, tint] = T[i] || (o.grow ? [P.KINDS.indexOf(o.grow[0]), o.grow[1], o.grow[1], o.grow[2], o.grow[3]] : [1, 1, 1, 0, .5]), K = kinds[k]; if (!K) return; Object.assign(o, { kind: K, sx, sy, scale: sy, tint, phase: hash(o.id, 12), yaw: hash(o.id, 7) * 6.283, y: KERB, tall: P.SIZE[P.KINDS[k]][0] * sy, pit }); all.push(o); this.s.post(o.x, o.z, Math.max(.1, (K.geo.userData.girth || .1) * sx * 1.15)); });
    const pot = F.add('tree_pit', CAT.tree_pit), more = P.PLANTS.map(k => { const [id, v] = k.split('/'); return F.add(id, CAT[id])[+v]; }), wide = o => (o.kind.geo.userData.girth || .1) * o.sx; say?.(); // every kind is grown now, never while riding
    this.p.K.tree.forEach(o => { if (!o.pit) return; const w = wide(o), k = o.pit === 3 ? Math.max(.7, w / .3) : Math.min(1.5, Math.max(.8, w / .36)), q = o.pit === 3 ? 0 : (this.s.nearest(o.x, o.z, 20, 7)?.dx ?? 1); all.push({ x: o.x, y: o.pit === 3 ? KERB + .012 : KERB, z: o.z, yaw: o.pit === 3 ? o.yaw : Math.acos(Math.max(-1, Math.min(1, q))) * Math.sign(this.s.nearest(o.x, o.z, 20, 7)?.dz || 1), sx: k, sy: 1, tint: o.tint, phase: 0, kind: pot[o.pit - 1] }); });
    for (const [k, x, z, y, yaw, s, tint] of [...(L.plants ? P.unpackPlants(L.plants) : []), ...(this.p.greenExtra || []).map(q => [P.PLANTS.indexOf(q[0]), ...q.slice(1)])]) { const K = more[k], hedge = K.id === 'hedge'; all.push({ x, y: KERB + y + (/hedge|shrub|bed/.test(K.id) ? .01 : 0), z, yaw: hedge && tint > .5 ? yaw + Math.PI : yaw, sx: s, sy: hedge ? .95 + tint * .1 : s, tint: hedge ? .4 + tint * .2 : tint, phase: tint, kind: K }); if (/box_ball|planter/.test(K.id)) this.s.post(x, z, .3); else if (hedge && K.v) this.s.post(x, z, .75); }
    F.plant(all); this.lawn = new Lawn(this.s, (geo, max, name) => { const c = new Copies(this.scene, geo, geo.userData.a, max, name); c.m.castShadow = false; return c; }); this.show(); return this;
  }
  /** The camera, the album and the tests look through world.fleets: give them something that looks like one. */
  show() { for (const [id, L] of this.forest.by) { const list = this.forest.items.filter(o => o.kind.id === id); if (!list.length) continue; const items = c => L.flatMap(k => k[c].items || []); this.p.w.fleets.push({ id, list, green: true, o: { live: true, near: 36, far: 84 }, size: L[0].geo.userData.h, a: { get items() { return items('near'); }, meshes: L.map(k => k.near.m) }, b: { get items() { return items('mid'); }, meshes: L.map(k => k.mid.m) } }); } }
  bake(renderer) { this.forest.bake(renderer); }
  update(x, z, t, high) { this.forest.update(x, z, high); this.lawn.update(x, z, high); }
}
