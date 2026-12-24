// Green telecoms cabinet with a pair of doors, 1.25 m wide, .45 deep, 1.3 tall on its plinth, and what two years of a London street do to it. Doors face -z.
export const meta = {
  id: 'cabinet', name: 'Telecoms cabinet', kind: 'street',
  about: 'Inside, hundreds of thin copper pairs meet glass fibre. Outside, it is a shelf for coffee cups and a gallery for stickers.',
  place: { order: 22, at: 'kerb', every: 95, chance: .34, streets: ['main', 'high', 'side'], size: [1.28, .48], tall: 1.32, out: .62, walk: 1.5, turn: .02, apart: 45, near: 16, far: 110, maxNear: 5, maxFar: 26 },
};
export function build(k, detail) {
  const far = !!detail, { box, rbox, cyl } = k, G = 0x2f4a3a, D = 0x24392d, W = 1.22, H = 1.14, Z = .42, paint = [], matte = [], metal = [];
  matte.push(box(1.28, .16, .48, 0x8b867b, 0, .08)); paint.push(far ? box(W, H, Z, G, 0, .16 + H / 2) : rbox(W, H, Z, .02, G, 0, .16 + H / 2), box(W + .05, .045, Z + .06, 0x35523f, 0, H + .185)); if (!far) paint.push(box(W - .06, .03, Z - .02, 0x3a5845, 0, H + .215));
  if (!far) {
    for (const s of [-1, 1]) { paint.push(k.put(k.plate([[-.29, 0], [.29, 0], [.29, 1.02], [-.29, 1.02]], .014, s > 0 ? 0x314d3c : 0x2d4738, [], .004), { at: [s * .3, .22, -.212], rot: [0, Math.PI, 0] })); for (const y of [.36, 1.08]) metal.push(cyl(.011, .011, .07, 0x56635b, 7, s * .592, y, -.22)); for (let i = 0; i < 7; i++) paint.push(box(.3, .011, .012, 0x1a2a21, s * .3, .32 + i * .026, -.229, .5)); for (let i = 0; i < 5; i++) paint.push(box(.3, .011, .012, 0x1a2a21, s * .3, 1.08 + i * .026, -.229, .5)); }
    matte.push(box(.008, 1.02, .012, 0x101813, 0, .73, -.224)); metal.push(box(.05, .13, .014, 0x8c9490, .06, .74, -.232), cyl(.013, .013, .03, 0xa9aeab, 10, .06, .765, -.242, Math.PI / 2)); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) paint.push(box(.012, .012, .24, 0x1a2a21, s * .613, .95 + i * .028, 0, 0, 0, s * .5));
    matte.push(k.lathe([[.026, 0], [.036, .105], [.038, .107], [.034, .11], [0, .1]], 0xe9e5da, 12, .37, H + .23, .02), k.lathe([[.039, .105], [.039, .118], [0, .121]], 0x2b2522, 12, .37, H + .23, .02)); // somebody's coffee
  }
  const grime = (x, y, z, c) => { if (y < .5 && y > .15) c.lerp(new k.THREE.Color(0x5d5a49), .34 * (1 - (y - .15) / .35)); }; for (const g of paint) k.shade(g, grime);
  const face = k.decal(k.card(1.16, 1.0, 0, .73, -.2265, 0, Math.PI, 0), 512, 440, (c, w, h) => { // stickers, a torn poster and a scribble
    c.clearRect(0, 0, w, h); const st = (x, y, a, bw, bh, col, t, tc = '#fff') => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.fillRect(-bw / 2, -bh / 2, bw, bh); c.fillStyle = tc; c.font = `700 ${bh * .52}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, 2, bw * .86); c.restore(); };
    c.globalAlpha = .92; c.fillStyle = '#cfcabb'; c.beginPath(); c.moveTo(52, 118); c.lineTo(196, 112); c.lineTo(200, 260); c.lineTo(168, 284); c.lineTo(150, 266); c.lineTo(96, 306); c.lineTo(56, 290); c.fill(); c.fillStyle = '#7c2b2a'; c.font = '700 44px sans-serif'; c.fillText('LOST', 70, 166); c.fillStyle = '#4a4742'; c.fillRect(74, 180, 104, 66); c.font = '15px sans-serif'; c.fillText('ginger cat, Ruskin', 68, 266, 118);
    st(300, 150, -.12, 78, 34, '#d9b32c', 'HELLO', '#1b1b1b'); st(352, 214, .2, 58, 50, '#c9473a', 'NO'); st(430, 130, .05, 50, 50, '#e7e4da', ':)', '#222'); st(312, 300, -.3, 86, 28, '#2f5f8f', 'SOUTH OF THE RIVER'); c.globalAlpha = .75; c.strokeStyle = '#d7d9d6'; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(276, 370); c.bezierCurveTo(300, 300, 322, 420, 344, 352); c.bezierCurveTo(360, 310, 372, 400, 398, 346); c.bezierCurveTo(420, 310, 412, 420, 470, 352); c.stroke();
    c.globalAlpha = 1; c.fillStyle = '#e9c22a'; c.beginPath(); c.moveTo(236, 52); c.lineTo(262, 98); c.lineTo(210, 98); c.fill(); c.fillStyle = '#111'; c.fillRect(233, 68, 6, 16); c.fillRect(233, 88, 6, 5);
  }, { key: 'cabinet-face', clear: 1, rough: .7 });
  return { parts: { paint, matte, ...(far ? {} : { metal }) }, extra: far ? [] : [face] };
}
