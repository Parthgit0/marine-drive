// The hero's bones, in the pose she is modelled in. Used by the baker (tools/hero-bake.mjs) and by the game (src/hero.js).
// Here: centimetres, x to HER left, y up from the soles of her shoes, z the way she faces. The game turns this round: metres, facing -z.
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, sub = (a, b) => add(a, b, -1);
export const V3 = { add, sub, dot, cross, norm };
export const HEAD = [0, 166.4, 1.5]; // the point between her eyes' line and the middle of the skull: origin of the head's own drawing
const L = {}, j = L; // left side joints
j.clav = [2.5, 144.5, 0]; j.arm = [16.2, 143.6, -2.5]; j.fore = add(j.arm, norm([.62, -.78, .06]), 29); j.elbow = j.fore; const fd = norm([.58, -.72, .36]); j.hand = add(j.fore, fd, 25); j.twist = add(j.fore, fd, 13);
// the hand's own axes: d along the fingers, t towards the thumb, n out of the palm
const d = norm([.58, -.745, .33]), n0 = [-.77, -.64, 0], n = norm(add(n0, d, -dot(n0, d))), t = cross(n, d); export const HAND = { o: j.hand, d, t, n };
/** from the hand's own numbers (along the fingers, towards the thumb, up from the back of the hand) to the body's */
export const handPt = (a, b, c) => add(add(add(j.hand, d, a), t, b), n, -c);
const deg = Math.PI / 180, fingers = [['index', [8.7, 2.45, .1], [4.0, 2.3, 2.1], 5], ['middle', [8.95, .55, .3], [4.4, 2.7, 2.2], .5], ['ring', [8.45, -1.35, .15], [4.1, 2.5, 2.2], -4], ['little', [7.6, -3.0, -.2], [3.2, 1.8, 1.9], -9]]; export const FINGERS = {};
for (const [name, at, len, splay] of fingers) { let p = at, bend = 6; const P = [p]; for (let i = 0; i < 3; i++) { bend += [6, 12, 9][i]; const b = bend * deg, s = splay * deg; p = add(p, [Math.cos(b) * Math.cos(s), Math.sin(s), -Math.sin(b)], len[i]); P.push(p); } FINGERS[name] = P; P.slice(0, 3).forEach((q, i) => j[name + (i + 1)] = handPt(...q)); }
{ const P = [[2.0, 2.0, -.9]]; for (const [l, q] of [[4.5, [.70, .58, -.42]], [3.2, [.80, .40, -.45]], [2.7, [.88, .26, -.40]]]) P.push(add(P.at(-1), norm(q), l)); FINGERS.thumb = P; P.slice(0, 3).forEach((q, i) => j['thumb' + (i + 1)] = handPt(...q)); }
j.thigh = [8.8, 95.5, 0]; j.hip = j.thigh; j.shin = [9.6, 52.5, .9]; j.knee = j.shin; j.foot = [10.2, 9.6, -.9]; j.toe = [11.0, 3.4, 12.2]; const face = (x, y, z) => [HEAD[0] + x, HEAD[1] + y, HEAD[2] + z]; j.eye = j.lid = j.low = face(3.12, 0, 6.72); j.brow = face(3, 2.3, 7.8); j.cheek = face(4, -3, 6.6); j.corn = face(2.5, -6.9, 8);
export const LEFT = L;
/** [name, parent, where] */
export const BONES = [['hips', null, [0, 98, -1]], ['spine', 'hips', [0, 108, -1.5]], ['chest', 'spine', [0, 122, -2.5]], ['neck', 'chest', [0, 149.5, -3]], ['head', 'neck', [0, 159.6, -.4]], ['bag', 'chest', [0, 143, -11]], ['lipU', 'head', face(0, -6.4, 9.3)], ['lipD', 'head', face(0, -7.7, 9)]];
for (const s of ['L', 'R']) { const m = p => s === 'L' ? p : [-p[0], p[1], p[2]], b = (nm, par) => BONES.push([nm + s, /^(chest|hips|head)$/.test(par) ? par : par + s, m(L[nm])]); for (const q of ['eye', 'lid', 'low', 'brow', 'cheek', 'corn']) b(q, 'head'); b('clav', 'chest'); b('arm', 'clav'); b('elbow', 'arm'); b('fore', 'arm'); b('twist', 'fore'); b('hand', 'fore'); for (const f of ['thumb', 'index', 'middle', 'ring', 'little']) { b(f + 1, 'hand'); b(f + 2, f + 1); b(f + 3, f + 2); } b('hip', 'hips'); b('thigh', 'hips'); b('knee', 'thigh'); b('shin', 'thigh'); b('foot', 'shin'); b('toe', 'foot'); }
export const INDEX = Object.fromEntries(BONES.map((b, i) => [b[0], i]));
