// Temporary road sign on a folding steel frame held down by a sandbag: red triangle over a plate. .8 wide, 1.15 m tall, faces -z.
export const meta = {
  id: 'temp_sign', name: 'Temporary road sign', kind: 'street',
  about: 'Signs like this may stand for one day. Everybody in London knows one that has been there since before they moved in.',
  place: { at: 'kerb', every: 130, chance: .22, size: [.8, .5], tall: 1.2, out: .45, walk: 1.3, face: 'traffic', turn: .12, apart: 40, near: 16, far: 100, maxNear: 5, maxFar: 20 },
};
export function build(k, detail) {
  const far = !!detail, { box, rod } = k, S = 0x6a6e70, metal = [], matte = [], tilt = -.16;
  const fr = [rod([-.3, .04, 0], [-.3, 1.0, 0], .013, S, .013, far ? 3 : 6), rod([.3, .04, 0], [.3, 1.0, 0], .013, S, .013, far ? 3 : 6), rod([-.3, .3, 0], [.3, .3, 0], .013, S, .013, far ? 3 : 6), rod([-.38, .04, 0], [.38, .04, 0], .015, S, .015, far ? 3 : 6)]; metal.push(...k.put(fr, { at: [0, 0, -.2], rot: [tilt * -1, 0, 0] }));
  metal.push(rod([-.3, .04, .22], [-.3, .92, -.05], .012, S, .012, far ? 3 : 6), rod([.3, .04, .22], [.3, .92, -.05], .012, S, .012, far ? 3 : 6), rod([-.36, .04, .22], [.36, .04, .22], .014, S, .014, far ? 3 : 6));
  const tri = [[-.375, 0], [.375, 0], [.035, .625], [-.035, .625]], back = [k.plate(tri, .012, 0x8b9092), k.plate([[-.34, 0], [.34, 0], [.34, .2], [-.34, .2]], .012, 0x8b9092)]; // seen from behind
  metal.push(k.put(back[0], { at: [0, .5, -.12], rot: [tilt * -1, Math.PI, 0] }), k.put(back[1], { at: [0, .285, -.157], rot: [tilt * -1, Math.PI, 0] }));
  // sandbags over the feet
  const bag = (x, z, a, w) => matte.push(k.put(far ? box(w, .09, .2, 0xb5632a, 0, .06) : k.body([{ at: [-w / 2, .055, 0], r: [.07, .03] }, { at: [-w * .4, .06, 0], r: [.115, .052] }, { at: [-w * .1, .062, .01], r: [.12, .06] }, { at: [w * .22, .06, 0], r: [.118, .054] }, { at: [w / 2, .05, 0], r: [.085, .03] }], 0xb5632a, 12), { at: [x, 0, z], rot: [0, a, 0] })); bag(0, -.19, .1, .52); bag(.04, .23, -.14, .5);
  const art = (g, u0, v0, u1, v1) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u0 + u.getX(i) * (u1 - u0), v0 + u.getY(i) * (v1 - v0)); return g; };
  const s = k.decal(k.merge([k.put(art(k.card(.75, .625), 0, .25, 1, 1), { at: [0, .5 + .3085, -.0785], rot: [-tilt, Math.PI, 0] }), k.put(art(k.card(.67, .19), 0, 0, 1, .24), { at: [0, .384, -.15], rot: [-tilt, Math.PI, 0] })]), 384, 420, (c, w, h) => {
    c.clearRect(0, 0, w, h); const H = 315, P = [[4, H - 2], [w - 4, H - 2], [w / 2 + 18, 2], [w / 2 - 18, 2]]; c.fillStyle = '#c4201d'; c.beginPath(); P.forEach(([x, y]) => c.lineTo(x, y)); c.fill(); c.fillStyle = '#efeee8'; c.beginPath(); [[56, H - 32], [w - 56, H - 32], [w / 2 + 4, 58], [w / 2 - 4, 58]].forEach(([x, y]) => c.lineTo(x, y)); c.fill();
    c.fillStyle = '#141414'; c.save(); c.translate(w / 2, 0); c.beginPath(); c.arc(-14, 140, 15, 0, 7); c.fill(); c.lineWidth = 19; c.strokeStyle = '#141414'; c.lineCap = 'round'; c.beginPath(); c.moveTo(-16, 162); c.lineTo(-30, 205); c.moveTo(-30, 205); c.lineTo(-12, 230); c.lineTo(-18, 268); c.moveTo(-30, 205); c.lineTo(-50, 236); c.lineTo(-62, 266); c.stroke(); c.lineWidth = 11; c.beginPath(); c.moveTo(-14, 170); c.lineTo(14, 192); c.lineTo(28, 180); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(4, 166); c.lineTo(52, 246); c.stroke(); c.beginPath(); c.moveTo(22, 270); c.quadraticCurveTo(56, 216, 92, 270); c.fill(); c.restore();
    c.fillStyle = '#efeee8'; c.fillRect(0, 320, w, 100); c.strokeStyle = '#141414'; c.lineWidth = 5; c.strokeRect(6, 326, w - 12, 88); c.fillStyle = '#141414'; c.font = '700 44px sans-serif'; c.textAlign = 'center'; c.fillText('GAS WORKS', w / 2, 386, 340); c.globalAlpha = .16; c.fillStyle = '#4a3c28'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(k.hash(i, 1) * w, 120 + k.hash(i, 2) * 300, 1 + k.hash(i, 3) * 5, 0, 7); c.fill(); }
  }, { key: 'temp-sign', clear: 1, rough: .5 });
  return { parts: { metal, matte }, extra: [s] };
}
