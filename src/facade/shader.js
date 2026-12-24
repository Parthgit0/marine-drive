// Draws every ordinary wall. Street fronts are drawn from a record in a data texture (written by layout.js), so that the
// picture here and the real mouldings laid over it (relief.js) agree to the centimetre. Yards, roofs and old stone need no record.
import * as THREE from 'three';
import { WORN, ROOMS, SHOP, rooms } from './shops.js';
import { U } from '../data.js';
import { wallSurface } from './surface.js';

/** Surfaces shared by the walls and by the mouldings: brick, painted stucco, Portland stone and the rest, with their weather. */
export const SKIN = /* glsl */`
uniform highp sampler2DArray tWall; uniform sampler2D tNoise; uniform float uNight, uWet, uDay; vec4 sWear = vec4(0., .5, 0., .5);
float h1(float a, float b) { return fract(sin(a * 12.9898 + b * 78.233) * 43758.5453); }
float ln(float d, float w, float a) { return smoothstep(w + a, w - a, abs(d)) * min(1., w / a * 1.2); }
vec3 srgb(vec3 c) { return pow(c, vec3(2.2)); }
vec4 wl(float layer, vec2 uv, vec4 g) { return textureGrad(tWall, vec3(uv, layer), g.xy, g.zw); } // surface.js: 0 brick, 1 its relief, 2 stone, 3 its relief, 4 wear
/** Brickwork in Flemish bond: every brick its own shade, some burnt, some pink; the joints pale lime or black with soot. What a house is like follows from its colour, so that mouldings of the same brick agree. */
vec3 bricks(vec3 base, vec2 p, vec4 g, float red, float dirt, float far, out vec3 n, out float mask) {
  vec2 u = p / vec2(5.4, 2.4); g /= vec4(5.4, 2.4, 5.4, 2.4); u.x += floor(h1(floor(u.y), 7.3) * 4.) * .25; vec4 b = wl(0., u, g * 1.4), r = wl(1., u, g * 1.8); float q = dot(base, vec3(31., 17., 53.)), k1 = .5 + .5 * sin(q * 2.1), k2 = .5 + .5 * sin(q * 3.7 + 1.); mask = b.a;
  base = mix(vec3(dot(base, vec3(.3, .6, .1))), base, red > .5 ? .84 : .68); float v = mix(.7, 1.28, b.g) * mix(1., .42, smoothstep(.09, .03, b.g) * (.4 + .6 * k2)); vec3 c = base * v * mix(vec3(1.13, .95, .78), vec3(.9, 1.01, 1.1), b.b); if (red < .5) c = mix(c, c * vec3(1.2, .84, .72), smoothstep(.76, .92, b.b) * k1); c *= .42 + 1.16 * b.r;
  vec3 lime = mix(vec3(.4, .36, .29), base * 1.15 + .06, .35) * (.45 + 1.1 * b.r) * mix(1.05, .3, clamp(dirt * (.45 + .75 * k2), 0., 1.)); c = mix(lime, c, b.a); n = vec3((r.xy * 2. - 1.) * 1.15 * (1. - far), 1.); return c * mix(.86 + .2 * r.z, 1., far);
}
// kind: 0 stock brick, 1 red brick, 2 stucco or paint, 3 ashlar, 4 -, 5 concrete, 6 smooth stone, 7 metal sheet, 8 glazed tile or faience, 9 polished granite, 10 timber, 11 painted brick
vec3 skin(float kind, vec3 base, vec2 p, vec4 nA, vec4 nB, float dirt, float far, out vec3 n, out float rough) {
  n = vec3(0., 0., 1.); rough = .9; vec3 c; vec4 g = vec4(dFdx(p), dFdy(p)), W = wl(4., p / vec2(3.7, 4.3), g / vec4(3.7, 4.3, 3.7, 4.3)); W.r *= smoothstep(.42, .66, nA.g); /* rain finds the same few places again and again */ sWear = W; float blot = smoothstep(.35, .8, W.g * .62 + nA.r * .38), m;
  if (kind < 1.5) { c = bricks(base, p + (nB.rg - .5) * vec2(.02, .045), g, kind, dirt, far, n, m); c *= mix(1.08, .6 + .72 * nA.r, dirt) * (1. - .34 * dirt * blot) * (1. - .16 * dirt * W.r); c = mix(c, c + vec3(.1, .095, .085), smoothstep(.6, .85, nB.g * .5 + W.g * .5) * .3 * (1. - dirt)); }
  else if (kind < 2.5) { c = base * (.96 + .08 * nA.r) * (.985 + .03 * W.a); c *= 1. - dirt * (.05 * smoothstep(.45, .75, nB.g) + .1 * smoothstep(.45, .7, nA.r) + .16 * W.r); c = mix(c, c * vec3(.93, .93, .87), dirt * smoothstep(.5, .7, nA.g)); c *= 1. - .3 * W.b * (1. - far) * smoothstep(.45, .9, dirt) * step(.5, nA.r); rough = .72; n.xy = ((nB.rg - .5) * .11 + (W.aa - .5) * vec2(.06, -.04)) * (1. - far); }
  else if (kind < 3.5 || (kind > 5.5 && kind < 6.5)) { bool block = kind < 5.; vec2 u = p / vec2(7.2, 3.6); vec4 q = g / vec4(7.2, 3.6, 7.2, 3.6), b = wl(2., u, q); c = base * (.74 + .52 * b.r) * (.985 + .03 * W.a); if (block) { c *= mix(.94, 1.05, b.g) * mix(vec3(1.025, 1., .96), vec3(.985, 1., 1.02), b.b); c = mix(c * .66, c, b.a); n = vec3((wl(3., u, q).xy * 2. - 1.) * .9 * (1. - far), 1.); } else n.xy = ((nB.rg - .5) * .06 + (W.aa - .5) * vec2(.07, -.05)) * (1. - far);
    float crust = smoothstep(.55, .85, W.g * .3 + nA.r * .5 + W.r * .22 + (dirt - .5) * .2); c *= mix(vec3(1.), vec3(.52, .5, .47), crust * dirt * .6); c *= mix(1., .8 + .4 * nA.r, dirt) * (1. - .16 * dirt * W.r); rough = .88; }
  else if (kind < 5.5) { c = base * (.8 + .35 * nA.r) * (.94 + .12 * nB.r) * (.95 + .1 * W.a) * (1. - .2 * W.r * dirt); n.xy = (W.aa - .5) * .14 * (1. - far); }
  else if (kind < 7.5) { c = base * (.9 + .2 * nA.r); rough = .42; }
  else if (kind < 8.5) { vec2 t = p / vec2(.3, .15), f = fract(vec2(t.x + mod(floor(t.y), 2.) * .5, t.y)); float j = max(step(f.x, .025), step(f.y, .05)) * (1. - far); c = base * (.88 + .22 * h1(floor(t.x + mod(floor(t.y), 2.) * .5), floor(t.y))) * (1. - .4 * j) * (1. - .3 * blot * dirt); rough = .16 + .5 * j; n.xy = (vec2(h1(floor(t.x), t.y - f.y), h1(floor(t.y), 3.)) - .5) * .05 * (1. - far); }
  else if (kind < 9.5) { c = base * (.65 + .7 * texture2D(tNoise, p * 2.3).a); rough = .12; }
  else if (kind < 10.5) { float b = fract(p.x / .14); c = base * (.75 + .5 * texture2D(tNoise, vec2(p.x * 3., p.y * .25)).r) * (1. - .5 * step(b, .05) * (1. - far)); rough = .7; }
  else { vec3 raw = bricks(vec3(.27, .17, .1), p, g, 0., .6, far, n, m); c = base * (.94 + .1 * nA.r) * mix(.8, 1., m) * (1. - dirt * (.22 * blot + .22 * W.r)); float bare = smoothstep(.7, .78, W.g * .7 + W.a * .22 + dirt * .1) * .85; c = mix(c, raw, bare); n.xy *= .75; rough = mix(.6, .9, bare); }
  return c;
}`;

/** How dark rain has made a wall: k 0 dry to 1 soaked. Brick and stone drink more than paint. */
export const SOAK = /* glsl */`
vec3 soaked(vec3 c, float kind, float k) { float t = kind < 1.5 || (kind > 2.5 && kind < 6.5) ? .5 : kind < 2.5 || kind > 9.5 ? .26 : .12; float l = dot(c, vec3(.3, .6, .1)); return mix(c, mix(vec3(l), c, 1.18) * (1. - t), k * uWet); }`;
const LOOK = /* glsl */`
float bxm(vec2 q, vec2 h, float a) { vec2 d = smoothstep(h + a, h - a, abs(q)); return d.x * d.y; }
/** Someone standing in the shop, feet at y = 0: 0 nobody, 1 legs, 2 coat, 3 head. */
float body(vec2 p) { float x = abs(p.x); return length((p - vec2(0., 1.6)) / vec2(.095, .125)) < 1. ? 3. : p.y > .8 && p.y < 1.45 && x < mix(.17, .225, smoothstep(.95, 1.38, p.y)) - .5 * max(0., p.y - 1.4) ? 2. : p.y > 0. && p.y <= .8 && x < .15 && x > .012 ? 1. : 0.; }
vec3 shopRoom(); // in shops.js
/** A box room behind the glass. shop: 0 a room upstairs, 4 an office; the shops in the street are in shops.js. */
vec3 roomLook(vec2 q, vec2 hs, vec3 rd, float id, float depth, float shop) {
  if (shop > .5 && depth != 6.) return shopRoom(); // everything at street level; only offices upstairs are drawn here
  vec3 o = vec3(q, 0.), d = rd; d.z = min(d.z, -.05); vec3 lo = vec3(-hs.x, -hs.y, -depth), hi = vec3(hs.x, hs.y, 0.), t = (mix(lo, hi, step(0., d)) - o) / d; float k = min(min(t.x, t.y), t.z); vec3 p = o + d * k; vec3 c; float glow = 0.;
  float fine = 1. - smoothstep(9., 26., length(vWp - cameraPosition) + k), hu = h1(id, 3.); vec3 wallc = shop > 2.5 ? mix(vec3(.8, .78, .74), vec3(.6, .55, .5), hu) : shop < .5 ? mix(vec3(.6, .55, .46), vec3(.44, .46, .46), hu) : hu < .5 ? vec3(.76, .73, .66) : hu < .64 ? vec3(.42, .3, .2) : hu < .78 ? vec3(.36, .42, .36) : hu < .88 ? vec3(.27, .32, .4) : vec3(.6, .3, .22); wallc *= .72 + .35 * h1(id, 4.); float fy = p.y + hs.y;
  if (k == t.y) { if (d.y > 0.) { vec2 g = vec2(p.x, p.z) / vec2(shop > 3.5 ? 1.2 : 1.7, 1.5); vec2 f = fract(g) - .5; float L = shop > 3.5 ? bxm(f, vec2(.4, .08), .02) : smoothstep(.09, .05, length(f)); c = vec3(.6, .58, .54) * .7; if (shop > .5) glow = L * 1.9; else c += .5 * uNight * L; } else { c = shop > 1.5 ? mix(vec3(.34, .24, .15), vec3(.42, .4, .37), step(.5, h1(id, 6.))) : vec3(.3, .24, .18); c *= .8 + .25 * step(.5, fract(p.x * 4.)) * fine; } }
  else { bool back = k == t.z; float u = back ? p.x : p.z; c = wallc * (back ? 1. : .8);
    if (shop < .5 && back) { float pic = bxm(p.xy - vec2(h1(id, 5.) - .5, .15), vec2(.32, .24), .01); c = mix(c * (1. - .25 * step(fy, .9)), vec3(.24, .27, .26), pic); } }
  if (shop > .5) {
    { float cell = 1.5, z = -2.1 - .9 * h1(id, 31.), kz = z / d.z; if (kz < k && depth > 3.) { vec3 e = o + d * kz; float cx = e.x / cell + h1(id, 30.), i = floor(cx); if (h1(i, id + 32.) > .6) { float w = body(vec2((fract(cx) - .5) * cell + (h1(i, id) - .5) * .7, e.y + hs.y + (shop > 1.5 && shop < 2.5 ? .42 : 0.))), a = h1(i, id + 33.); if (w > .5) { k = kz; glow = 0.; c = w > 2.5 ? mix(vec3(.62, .42, .32), vec3(.2, .13, .1), a) * (e.y + hs.y > 1.64 ? .4 : 1.) : w > 1.5 ? (a < .3 ? vec3(.12, .15, .22) : a < .55 ? vec3(.55, .5, .42) : a < .75 ? vec3(.38, .12, .11) : vec3(.2, .27, .22)) : vec3(.1, .11, .14); } } } }
    // something standing in the room: a counter, a desk
    float z1 = -1.25 / d.z; if (z1 < k) { vec3 e = o + d * z1; float y = e.y + hs.y;
      { float cx = (h1(id, 11.) - .5) * hs.x; if (abs(e.x - cx) < hs.x * .36 && y < 1.) { c = mix(vec3(.3, .22, .15), vec3(.55, .46, .35), step(.93, y)); k = z1; glow = 0.; } } }
    float dz = -d.z * k, top = smoothstep(.2, 2.6, o.y + d.y * k + hs.y); c *= mix(.3 + 1.05 * exp(-dz * .75), .6 + .5 * top, uNight * .8 + .1); // daylight fades inwards; lamps light from above
    return c + vec3(1., .9, .74) * glow;
  }
  return c * exp(p.z * .17);
}`;

const FACADE = /* glsl */`
varying vec2 vP; flat varying vec3 vW; flat varying vec4 vS; flat varying vec2 vId; flat varying vec4 vC; varying vec3 vWp; flat varying vec3 vWn;
uniform highp sampler2D tFront; uniform sampler2D tSign; vec3 fCol, fEmis, fN; float fRough, fMetal, fGlass, fStreet, fSunny; vec3 fHouse;
${SKIN}
${SOAK}
${LOOK}
vec4 fr(int i) { return texelFetch(tFront, ivec2(i & 2047, i >> 11), 0); }
vec3 hexc(float c) { return srgb(vec3(floor(c / 65536.), mod(floor(c / 256.), 256.), mod(c, 256.)) / 255.); }
float bit(float m, float i) { return mod(floor(m / exp2(i)), 2.); }
vec3 sunW() { // where the sun is, seen from this wall: x along, y up, z out
#if NUM_DIR_LIGHTS > 0
  vec3 s = (vec4(directionalLights[0].direction, 0.) * viewMatrix).xyz, wn = normalize(vWn), tg = normalize(cross(vec3(0., 1., 0.), wn)); return vec3(dot(s, tg), s.y, dot(s, wn));
#else
  return vec3(0., 1., .5);
#endif
}
/** Glass: dark, but it mirrors. vP and rd tell what the pane sees: the sky, or the houses across the road. */
float gK, aM; vec2 gP; vec3 gD; void glass(float k, vec2 pane, vec3 rd, float y) { gK = k; gP = pane; gD = rd; } // asked for here, worked out once in finish()
void mirror() { // gP: a number for each sheet, since no two hang quite true
  float k = gK, y = vP.y; vec2 pane = gP; vec3 rd = gD; fGlass = k; vec2 t = (vec2(h1(pane.x, pane.y), h1(pane.y, pane.x + 3.)) - .5) * .026; float old = aM > 2.5 ? 0. : h1(vId.y, 8.); t += (textureLod(tNoise, vP * vec2(.52, .33) + pane * .137, 2.6).rg - .5) * mix(.01, .042, old * old) + (textureLod(tNoise, vP * vec2(1.7, .8) + pane.yx * .31, 3.5).rg - .5) * .02 * old; fN = normalize(vec3(mix(fN.xy, t, k), 1.)); vec3 r = vec3(rd.x + 2. * t.x, rd.y + 2. * t.y, -rd.z); float d = 15. / max(.06, r.z), hy = y + r.y * d, top = 13. + 5. * h1(floor((vP.x + r.x * d) / 9.), vId.y); { float cx = (vP.x + r.x * d) / 4.6 + vId.y * .1; top += 1.7 * smoothstep(.15, .13, abs(fract(cx) - .5)) * step(.45, h1(floor(cx), 2.)); } fStreet = k * (1. - smoothstep(top - 1.2, top + 1.2, hy));
  // the houses over the road, roughly: their colour, windows, shops, the road, and whether the sun is on them
  float hx = vP.x + r.x * d, nr = floor(hx / 9.), c1 = h1(nr, 4.), fuzz = clamp(fwidth(hx) + fwidth(hy), 0., 1.); vec2 g = abs(fract(vec2(hx / 2.6, hy / 3.3)) - .5); float w = (1. - smoothstep(.2, .2 + .08 + fuzz * .3, g.x)) * (1. - smoothstep(.29, .37 + fuzz * .3, g.y)); fHouse = c1 < .4 ? vec3(.32, .25, .17) : c1 < .6 ? vec3(.3, .15, .11) : vec3(.56, .53, .47); { float fr = (1. - smoothstep(.24, .27 + fuzz * .3, g.x)) * (1. - smoothstep(.33, .37 + fuzz * .3, g.y)); fHouse = mix(fHouse * (.8 + .4 * texture2D(tNoise, vec2(hx, hy) / 7.).r), vec3(.62, .6, .55), (fr - fr * w) * .5); fHouse = mix(fHouse, vec3(.62, .6, .54), (1. - smoothstep(.02, .05 + fuzz * .2, abs(fract(hy / 3.3 + .07) - .5))) * .5 * step(.4, c1)); fHouse = mix(fHouse, h1(floor(hx / 2.6), floor(hy / 3.3)) < .35 ? vec3(.3, .29, .26) : vec3(.035, .04, .05), w * (1. - .5 * fuzz)); }
  fHouse = mix(fHouse, vec3(.16, .15, .14) * (.6 + .9 * h1(floor(hx / 4.3), 7.)), smoothstep(4., 3.7, hy)); fHouse = mix(fHouse, vec3(.13, .13, .135), smoothstep(.3, -.1, hy)); vec3 s = sunW(); fSunny = smoothstep(.05, .3, -s.z) * -s.z * smoothstep(-1., 1., hy - vW.y + 15. * s.y / max(.05, -s.z)) * .8;
}
/** Curtains, blinds and the room behind one window. r: place on the glass, hs: half size */
float aId, aDeep, aShop, aK, aLamp; vec2 aQ, aH; vec3 aT; // one request for a room: every window, shop and glazed door ends up here once, which keeps the shader quick to compile
void behind(vec2 r, vec2 hs, float id, float lamp, bool office, float k) { aM = office ? 2. : 1.; aQ = r; aH = hs; aId = id; aLamp = lamp; aK = k; }
void inside(vec2 q, vec2 hs, float id, float depth, float kind, vec3 tint) { aM = 3.; aQ = q; aH = hs; aId = id; aDeep = depth; aShop = kind; aT = tint; }
float aHouse = 0.; vec3 aCloth; // which house, since one household buys its blinds together; and what hangs behind the glass, lit by the same daylight as the wall
vec3 room() {
  aCloth = vec3(0.); if (aM > 2.5) return roomLook(aQ, aH, gD, aId, aDeep, aShop) * aT; bool office = aM > 1.5; vec2 r = aQ, hs = aH; vec3 rd = gD; float id = aId, lamp = aLamp, iz = 1. / max(.08, -rd.z), b = h1(id, 5.7), a = h1(id, 3.3), cur = 0., fold = 1., thin = .3; if (h1(id, 7.7) < .6) b = h1(aHouse, 5.7); vec2 r2 = r + rd.xy * iz * .1, px = fwidth(r2), sm = smoothstep(vec2(.18, .2), vec2(.45, .55), px / vec2(.12, .045)); /* folds and slats too fine for the picture turn into their average, or they shimmer */ float up = hs.y - r2.y, tall = hs.y * 2.; float w = texture2D(tNoise, vec2(r2.x * .9 + id * 7., r2.y * .06 + id)).r - .5;
  vec3 cc = srgb(vec3(.86, .84, .78)); if (h1(aHouse, 2.2) > .45) { float t = h1(aHouse, 2.9); cc = srgb(t < .2 ? vec3(.62, .6, .56) : t < .36 ? vec3(.68, .56, .38) : t < .5 ? vec3(.46, .2, .17) : t < .64 ? vec3(.3, .38, .33) : t < .78 ? vec3(.27, .32, .42) : t < .9 ? vec3(.8, .74, .62) : vec3(.38, .34, .33)); }
  if (office) { if (b < .55) { cur = step(up, tall * (a < .3 ? 1. : a)); fold = mix(.7 + .3 * step(.3, fract(r2.y / .05)), .91, sm.y); cc = srgb(vec3(.74, .74, .72)); thin = .45; } }
  else if (b < .2) { float e = tall * (a < .16 ? .97 : .08 + .75 * a * a); cur = step(up, e); fold = (1. - .3 * smoothstep(.03, .0, e - up)) * (1. + .1 * w); thin = .6; cc = mix(cc, srgb(vec3(.86, .84, .78)), step(.3, h1(aHouse, 6.1))); } // a roller blind, at any height
  else if (b < .29) { float e = tall * (a < .5 ? .98 : a * .8), t = r2.y / .042; cur = step(up, e) * mix(mix(1., .72, smoothstep(.55, .75, fract(t))), .9, sm.y); fold = mix(.72 + .45 * fract(t), .94, sm.y); thin = .4; cc = srgb(vec3(.84, .83, .79)); } // slats
  else if (b < .57) { float tie = h1(id, 9.) < .22 && tall > hs.x * 3. ? .2 * smoothstep(.0, .34, r2.y / tall + .5) * smoothstep(1., .42, r2.y / tall + .5) : 0., wd = min(hs.x, .75), L = wd * (.14 + .6 * a) * (1. - tie), R = wd * (.14 + .6 * h1(id, 3.9)) * (1. - tie); if (h1(id, 4.7) < .09) L = R = hs.x * 1.02; float e = r2.x < 0. ? r2.x + hs.x - L : hs.x - R - r2.x; cur = step(e + w * .07, 0.); fold = .66 + .4 * (1. - sm.x) * sin((r2.x * 52. + 9. * w) + 2.2 * sin(r2.x * 19. + id * 9.)) * (.6 + .4 * h1(id, 1.)); thin = .3; } // curtains, seldom drawn alike
  else if (b < .7) { cur = (a < .45 ? step(tall * .52, up) : 1.) * (.5 + .16 * (1. - sm.x) * sin(r2.x * 70. + 14. * w)); fold = .9 + .2 * w; cc = srgb(vec3(.9, .89, .86)); thin = .7; } // net, whole or half height
  else if (b < .77) { float e = hs.x - abs(r2.x); cur = step(e, hs.x * .36); vec2 q = vec2(e / (hs.x * .36) - .5, fract(r2.y / (tall * .5) + .5) - .5); fold = .8 + .2 * step(max(abs(q.x), abs(q.y)), .36) - .35 * step(abs(e - hs.x * .36), .012); cc = srgb(vec3(.86, .84, .78)); thin = .1; } // folding shutters
  float lit = step(.52, h1(id, 9.1)) * lamp, glow = 0.; vec3 lc = mix(vec3(1., .62, .32), office ? vec3(.92, .96, 1.) : vec3(1., .8, .56), h1(id, 4.4));
  if (!office && h1(id, 21.) > .74) { float ox = (h1(id, 22.) - .5) * hs.x * 1.3, k = h1(id, 23.); vec2 q = vec2(r2.x - ox, r2.y + hs.y); vec3 oc = vec3(0.); float m = 0.; // something stands on the sill: a plant, a lamp, a vase, a row of books
    if (k < .45) { float lf = texture2D(tNoise, q * 3.7 + id).a, lg = texture2D(tNoise, q * 1.3 + id * 3.).r; m = step(length((q - vec2(.06 * lg, .3)) * vec2(1.1, .75)), .3 * lf + .2 * lg) * step(.36, lf + .3 * lg); oc = mix(vec3(.03, .06, .02), vec3(.13, .19, .07), lf * lf); if (q.y < .14 && abs(q.x) < .06 + .15 * q.y) { m = 1.; oc = k < .2 ? vec3(.4, .17, .09) : vec3(.55, .53, .49); } }
    else if (k < .62) { m = step(abs(q.x), .02) * step(q.y, .3) + step(abs(q.x), .17 - .3 * (q.y - .28)) * step(.28, q.y) * step(q.y, .5); oc = vec3(.6, .52, .38); glow = step(.28, q.y) * lit; } else if (k < .8) { m = step(abs(q.x), .05 + .04 * sin(q.y * 17.)) * step(q.y, .3); oc = mix(vec3(.6, .58, .52), vec3(.12, .2, .32), step(.7, k)); }
    else { float i = floor(q.x / .035); m = step(abs(q.x), .22) * step(q.y, .16 + .07 * h1(i, id)); oc = mix(vec3(.35, .12, .08), vec3(.12, .17, .2), h1(i, id + 1.)) + .2 * h1(i, 5.); } m = min(m, 1.); cc = mix(cc, oc, m); fold = mix(fold, 1., m); cur = max(cur, m); glow *= m; }
  vec3 rm = roomLook(r, vec2(office ? 2.6 : 1.7, max(office ? 1.6 : 1.5, hs.y + .1)), rd, id * 57., office ? 6. : 3.6, office ? 4. : 0.) * aK; cc *= fold * aK; float day = .042 * uDay + .09 * uDay * step(.86, h1(id, 8.3)); aCloth = cc * cur * .36 * (.72 + .28 * smoothstep(0., .5, up));
  float dim = .25 + .75 * h1(id, 6.1); return mix(rm * day, cc * .05 * uDay, cur) + mix(rm * lc * .95, cc * lc * lc * mix(.12, .75, thin) * (.75 + .5 * smoothstep(-hs.y, hs.y, r2.y)) + glow * vec3(2.2, 1.5, .8) * aK, cur) * lit * dim * uNight * .8;
}
${WORN}
${ROOMS}
${SHOP}
void front() {
  int R = int(vId.x) * 65536 + int(vId.y); vec2 p = vP; float H = vW.y, top = H - p.y, aa = max(fwidth(p.x), fwidth(p.y)) * .7 + 1e-4, far = smoothstep(.04, .22, aa); vec4 r0 = fr(R), r1 = fr(R + 1), b0 = fr(R + 2), b1 = fr(R + 3); float seed = r0.y, dirt = r1.z; vec3 base = srgb(vC.rgb), trim = hexc(r1.x), fc = hexc(r1.y);
  vec3 V = vWp - cameraPosition, wn = normalize(vWn), tg = normalize(cross(vec3(0., 1., 0.), wn)); vec3 rd = normalize(vec3(dot(V, tg), V.y, dot(V, wn))); float iz = 1. / max(.08, -rd.z);
  vec4 nA = texture2D(tNoise, p / 17. + seed * .37), nB = texture2D(tNoise, p / 3.1 + seed * .71); int nf = int(r0.z), k = int(dot(step(b0, vec4(p.y)), vec4(1.)) + dot(step(b1, vec4(p.y)), vec4(1.))); bool over = k >= nf; if (over) k = nf - 1; float yb = k < 1 ? vW.z : k < 5 ? b0[k - 1] : b1[k - 5], fl = float(k); if (r0.w > 0. && k == nf - 1 && !over) { float s = floor((p.y - yb) / r0.w); yb += s * r0.w; fl += s; }
  int F = R + 4 + k * 4; vec4 f0 = fr(F), f1 = fr(F + 1), f2 = fr(F + 2), f3 = fr(F + 3); float y = p.y - yb, kind = f0.w, mat = over ? r0.x : mod(f3.y, 16.), rust = over ? 0. : floor(f3.y / 16.) / 100.;
  vec3 own = over || f3.x < 0. ? base : hexc(f3.x); if (mat < 1.5) { // brickwork mended at different times, the new bricks toothed into the old; the parapet is often a later rebuild
    vec2 z = (floor(p / vec2(.3375, .15)) + .5) * vec2(.3375, .15), cl = z / vec2(4.9, 4.1) + seed * .37, id = floor(cl), q = abs(fract(cl) - vec2(.3) - .4 * vec2(h1(id.x, id.y + 4.), h1(id.y, id.x + 5.))); float o = h1(id.x + 7., id.y + seed), s = step(.74, o) * step(q.x, .1 + .16 * h1(id.x, seed)) * step(q.y, .05 + .16 * h1(id.y, seed + 1.)); own *= mix(vec3(1.), mix(vec3(.72, .74, .78), vec3(1.28, 1.17, 1.), h1(o, 3.)), s);
    float reb = h1(seed, 51.); if (reb < .45 && H - z.y < .75 + 1.1 * h1(seed, 52.)) own *= reb < .2 ? vec3(1.22, 1.14, 1.04) : reb < .32 ? vec3(1.12, .92, .82) : vec3(.74, .75, .78); }
  vec3 n; float rough; vec3 surf = skin(mat, own, p, nA, nB, dirt, far, n, rough); vec4 wear = sWear;
  // soot settles where rain does not reach, and runs down in streaks
  float cy = floor(r1.w / 256.) * .01, ch = mod(r1.w, 256.) * .01, under = r1.w > 0. ? top - cy - ch : top - .15, run = wear.r, pale = mat > 1.5 ? 1. : .62; float st = texture2D(tNoise, vec2(p.x / 1.9 + seed * .37, p.y / 21.)).r;
  float soot = smoothstep(.42, .72, st) * (mat > 1.5 ? .07 : .2) + smoothstep(1.9, .0, under) * step(0., under) * (.36 + .7 * run) + smoothstep(1., .1, top) * (.15 + .7 * run) * step(under, 0.); if (!over && k + 1 < nf) { float ny = (k < 4 ? b0[k] : b1[k - 4]) - p.y, nb = fr(F + 6).w; if (nb > 0. && ny > 0.) soot += smoothstep(1.1, .0, ny) * (.26 + .6 * run); } surf *= mix(vec3(1.), vec3(.32, .315, .3), clamp(soot * dirt * pale, 0., .92)); { float damp = 1. - smoothstep(0., 1.1, p.y - vW.z + (nB.r - .5) * .9 - .25 * wear.g); surf *= mix(vec3(1.), vec3(.5, .52, .45), damp * (.35 + .6 * dirt)); }
  if (rust > 0.) { float g = abs(fract(y / rust) - .5) * rust, w = .02; float e = smoothstep(w + aa, w - aa, rust * .5 - g); surf *= 1. - .42 * e * (1. - far * .6); n.y += e * (fract(y / rust) > .5 ? -.35 : .35) * (1. - far); }
  if (r1.w > 0. && top > cy && under < 0.) { surf = trim * (.82 + .25 * nA.r) * (.62 + .5 * smoothstep(0., ch, -under)); n = vec3(0., 0., 1.); }
  if (r1.w > 0. && under >= 0.) surf *= mix(.5, 1., smoothstep(0., .42, under)); if (top < .14 && mat < 4.) surf = trim * (.72 + .35 * nB.r);
  if (uWet > .01) surf = soaked(surf, mat, clamp(.5 + 1.1 * (st - .4) + .5 * run, .25, 1.) * smoothstep(.1, 1.3, under + (nB.g - .5) * .6 + step(under, 0.) * 9.));
  float band = f2.w; if (!over && band > 0. && y < band) { surf = trim * (.8 + .22 * nB.r); n = vec3(0., 0., 1.); }
  fCol = surf; fN = normalize(n); fRough = rough; if (over || kind > 3.5) return;
  float x = p.x - f0.x, bw = f0.y, i = floor(x / bw), lx = x - (i + .5) * bw; if (x < 0. || i >= f0.z) return;
  if (kind > .5 && kind < 1.5) { shop(int(f3.w) + R + int(i) * 2, lx, y, bw, f1.y, i, rd, iz, aa, nB, seed, f1.x); return; }
  float glz = f2.x, sur = f2.y, cols = mod(glz, 16.), rows = mod(floor(glz / 16.), 16.), meet = mod(floor(glz / 256.), 2.), fw = mod(floor(glz / 512.), 32.) * .01, lights = max(1., floor(glz / 16384.));
  if (kind > 2.5) { // curtain wall: glass between thin posts, with a solid strip at each floor
    float mw = f1.x, sp = smoothstep(f1.z + aa, f1.z - aa, y), id = h1(i + seed, fl); float gx = (fract((lx + bw * .5) / bw * cols) - .5) * bw / cols, e = bw / cols * .5 - abs(gx); float mu = max(smoothstep(mw + aa, mw - aa, e), ln(y - f1.z, .025, aa)); if (rows > 1.) mu = max(mu, ln(y - f1.z - (f1.y) * .72, .02, aa)); behind(vec2(gx, y - f1.z - f1.y * .5), vec2(bw / cols * .5, f1.y * .5), h1(floor(x / bw * cols / 2.) + seed, fl), 1., true, (1. - mu) * (1. - sp));
    fCol = mix(vec3(.012), mix(trim * .7, trim, h1(seed, 5.)), sp); fCol = mix(fCol, fc, mu); fRough = mix(.05, .35, max(mu, sp * .6)); glass((1. - mu) * mix(1., .45, sp), vec2(floor(x / bw * cols) + seed, fl * 2. + sp), rd, p.y); fCol = mix(fCol, base * .35, gK * .35); return; }
  bool isDoor = kind > 1.5 && i < 12. && bit(f2.z, i) > .5, blank = i < 12. && bit(f2.z, i + 12.) > .5; float hw = f1.x, wh = f1.y, sy = f1.z, arch = f1.w, dep = f3.z; vec4 d1; if (isDoor) { vec4 d0 = fr(R + int(f3.w)); d1 = fr(R + int(f3.w) + 1); hw = d0.x; wh = d0.y; sy = d0.z; arch = d0.w; dep = d1.w; }
  vec2 hs = vec2(hw, wh * .5), q = vec2(lx, y - sy - hs.y); float hwy = hw, rise = arch > 1.5 ? hw * 1.73 : arch * hw, ty = hs.y; if (rise > 0.) { float u = min(1., abs(q.x) / hw); ty = arch > 1.5 ? hs.y - rise + sqrt(max(0., 4. * hw * hw - (abs(q.x) + hw) * (abs(q.x) + hw))) : hs.y - rise + rise * sqrt(max(0., 1. - u * u)); }
  // head, jambs and sill, as flat paint; the mouldings nearby cover them exactly
  float hk = mod(sur, 8.), hh = mod(floor(sur / 8.), 32.) * .05, tw = mod(floor(sur / 256.), 64.) * .01, sill = floor(sur / 16384.); float e = q.y - ty;
  if (tw > 0.) { float s = step(abs(q.x), hw + tw) * step(-hs.y, q.y) * step(q.y, ty + tw); fCol = mix(fCol, trim * (.84 + .2 * nB.r), s); if (s > .5) fN = vec3(0., 0., 1.); fCol *= 1. - .3 * smoothstep(tw + .05 + aa, tw + .0, max(abs(q.x) - hw, e)) * (1. - s) * step(-hs.y, q.y); }
  if (hk > .5) { float s = step(abs(q.x), hw + .11 + max(0., e) * .22) * step(0., e) * step(e, hh); if (s > .5) { fN = vec3(0., 0., 1.); if (hk < 1.5) { float bx = (q.x - q.x * e * .4) / .075, bi = floor(bx), jt = max(ln(fract(bx) - .5, .055, aa / .075), ln(e - hh * (mod(bi, 2.) < .5 ? .34 : .67), .004, aa)) * (1. - far); fCol = mix(mix(srgb(vec3(.47, .33, .26)), base * 1.02, .25 + .6 * h1(seed, 41.)) * (.78 + .36 * nB.r) * (.84 + .3 * h1(bi, seed + i + step(hh * .5, e))), srgb(vec3(.6, .56, .49)) * (.5 + .5 * nB.g), jt * .6); } /* rubbed bricks on end, the joints fine and pale */ else { fCol = trim * (.84 + .2 * nB.r); if (hk > 2.5) fCol *= e > hh * .55 ? 1.06 : .72; } } }
  if (sill > .5 && !isDoor) { float s = step(abs(q.x), hw + .09) * step(-hs.y - .1, q.y) * step(q.y, -hs.y); fCol = mix(fCol, trim * .92, s); fCol *= 1. - .32 * step(abs(q.x), hw + .08) * smoothstep(-hs.y - .3, -hs.y - .1, q.y) * step(q.y, -hs.y - .1); float dr = smoothstep(.1, .0, abs(abs(q.x) - hw - .04)) * smoothstep(-hs.y - 1.3, -hs.y - .1, q.y) * step(q.y, -hs.y - .1); fCol *= 1. - .28 * dirt * dr * nB.g * 1.6; }
  float win = smoothstep(aa, -aa, abs(q.x) - hwy) * smoothstep(-aa, aa, q.y + hs.y) * smoothstep(aa, -aa, q.y - ty); if (win < .01) return; if (blank) { fCol *= mix(1., .86 - .45 * smoothstep(.13, .0, ty - q.y) - .3 * smoothstep(.07, .0, hw - abs(q.x)), win); return; } // bricked up
  // step back into the wall
  vec3 wallCol = fCol, wallN = fN, inN = vec3(0., 0., 1.), c; float wallR = fRough, rg = .5, g = 0.; vec2 r = q + rd.xy * iz * dep; float rty = ty; if (rise > 0.) { float u = min(1., abs(r.x) / hw); rty = arch > 1.5 ? hs.y - rise + sqrt(max(0., 4. * hw * hw - (abs(r.x) + hw) * (abs(r.x) + hw))) : hs.y - rise + rise * sqrt(max(0., 1. - u * u)); } bool rev = abs(r.x) > hw || r.y < -hs.y || r.y > rty; vec3 s = sunW(); vec2 sh = r + s.xy / max(.05, s.z) * dep; float shut = 1. - .5 * max(step(hw, abs(sh.x)), step(rty, sh.y)); float lid = float(int(vId.y) & 1023) + i * 7.31 + fl * 13.7; vec2 pane = vec2(lid, 0.);
  if (rev) { c = (mat < 1.5 ? (h1(seed, 43.) < .4 ? srgb(vec3(.8, .78, .73)) * (.8 + .2 * nB.r) : surf * .95) : wallCol) * (r.y > rty ? .6 : r.y < -hs.y ? 1. : .82); rg = wallR; inN = normalize(r.y > rty ? vec3(0., -.75, .66) : r.y < -hs.y ? vec3(0., .8, .6) : vec3(-sign(r.x) * .75, 0., .66)); }
  else if (isDoor && r.y < hs.y - d1.z) { // front door: d1 colour, kind, fanlight height, depth. kinds: 0 six panels, 1 glazed pair, 2 boarded, 3 flush
    c = hexc(d1.x); float dh = wh - d1.z, dy = r.y + hs.y; rg = .24; if (d1.y < .5) { vec2 dq = vec2(abs(r.x) - hw * .48, dy / dh); float a = max(bxm(dq - vec2(0., .24), vec2(hw * .3, .13), .008), max(bxm(dq - vec2(0., .62), vec2(hw * .3, .17), .008), bxm(dq - vec2(0., .885), vec2(hw * .3, .055), .008))), b2 = max(bxm(dq - vec2(0., .24), vec2(hw * .3 - .025, .118), .008), max(bxm(dq - vec2(0., .62), vec2(hw * .3 - .025, .158), .008), bxm(dq - vec2(0., .885), vec2(hw * .3 - .025, .043), .008))); c *= 1. - .5 * (a - b2) * (1. - far); }
    else if (d1.y < 1.5) { float f = max(smoothstep(hw * .5 - .07 - aa, hw * .5 - .07 + aa, abs(abs(r.x) - hw * .5)), max(step(dy, .28), step(dh - .1, dy))); inside(r, vec2(1.8, 1.6), seed * 3.1 + i, 7., 4., vec3((.1 * uDay + .8 * uNight) * (1. - f) * win)); c = mix(vec3(.012), c, f); g = 1. - f; } else if (d1.y < 2.5) { c *= .8 + .3 * h1(floor(r.x / .15), seed); c *= 1. - .5 * step(abs(fract(r.x / .15) - .5), .04); c *= 1. - .6 * step(abs(r.x), .012); rg = .7; }
    c *= .75 + .25 * smoothstep(0., .4, dy); c *= mix(.8, 1., smoothstep(0., .25, hw - abs(r.x))); }
  else { // the window itself, or the fanlight over a door
    vec2 u = r, us = hs; if (isDoor) { us.y = d1.z * .5; u.y = r.y - hs.y + us.y; cols = 0.; rows = 0.; meet = 0.; lights = 1.; fw = .05; } float edge = min(hw - abs(r.x), min(rty - r.y, u.y + us.y)), fr1 = smoothstep(fw + aa, fw - aa, edge); vec3 bc = fc;
    float lw = hw * 2. / lights, li = floor((r.x + hw) / lw), ox = r.x + hw - (li + .5) * lw, mull = lights > 1.5 ? smoothstep(.07 + aa, .07 - aa, lw * .5 - abs(ox)) : 0.; if (lights > 1.5) fr1 = max(fr1, smoothstep(.07 + fw + aa, .07 + fw - aa, lw * .5 - abs(ox))); float pw = lw * .5 - (lights > 1.5 ? .07 : 0.);
    float open = 0., gap = 0.; vec2 v = u; if (meet > .5) { float o = h1(lid, 77.); open = o < .13 ? .05 + .36 * h1(lid, 78.) * us.y : 0.; if (r.y < 0.) { v.y = u.y - open; gap = smoothstep(open - aa, open - 2. * aa, r.y + hs.y) * step(.001, open); fr1 = max(step(edge, fw) * step(hw - abs(r.x), fw), smoothstep(fw + aa, fw - aa, r.y + hs.y - open)) * (1. - gap); } else if (o > .95) v.y = u.y + .1; fr1 = max(fr1, ln(r.y, .024, aa)); if (open > 0.) fr1 = max(fr1, .55 * ln(r.y - open, .022, aa)); } float bw2 = fc.r < .1 ? .011 : .012; if (cols > 1.5) fr1 = max(fr1, ln((fract((ox + pw) / (2. * pw) * cols + .5) - .5) * 2. * pw / cols, bw2, aa)); if (rows > 1.5) fr1 = max(fr1, ln((fract((v.y + us.y) / (2. * us.y) * rows + .5) - .5) * 2. * us.y / rows, bw2, aa)); if (isDoor && arch > .6) { vec2 f = vec2(r.x, r.y - hs.y + rise); float an = atan(f.x, max(f.y, .001)); fr1 = max(fr1, max(ln((fract(an / .52 + .5) - .5) * .52 * length(f), .011, aa) * step(hw * .3, length(f)), ln(length(f) - hw * .3, .011, aa))); }
    pane = vec2(lid + li * 3.1 + floor((ox + pw) / (2. * pw) * max(1., cols)), floor((u.y + us.y) / (2. * us.y) * max(1., rows)) + fl); behind(vec2(ox, u.y), vec2(pw, us.y), h1(lid, 1.) + (lights > 1.5 ? .013 * li : 0.), 1., mat > 1.5 && mat < 6. && wh > 2. && lights > 1.5, (1. - fr1) * win * (1. - gap)); c = mix(vec3(.012), bc * (.85 + .15 * nB.r), fr1); c = mix(c, trim * (.8 + .14 * nB.r), mull); rg = mix(.05, .4, fr1); g = 1. - max(fr1, mull); if (meet > .5) { c *= 1. - .45 * step(r.y, open) * smoothstep(open - .12, open, r.y); c = mix(c, vec3(.006), gap); g *= 1. - gap; rg = mix(rg, .9, gap); fr1 = max(fr1, 0.); } c += .014 * (1. - fr1) * (.4 + wear.a) * (smoothstep(.16, .0, edge) + smoothstep(.55, .8, wear.g)); // dust in the corners
  }
  c *= shut; float sd = smoothstep(0., .22, rty - r.y); c *= .6 + .4 * sd; fCol = mix(wallCol, c, win); fRough = mix(wallR, rg, win); fN = normalize(mix(wallN, inN, win)); glass(g * win, pane, rd, p.y);
}
void walls() {
  begin();
  fEmis = vec3(0.); fN = vec3(0., 0., 1.); fMetal = 0.; fRough = .9; fGlass = 0.; fStreet = 0.; if (!gl_FrontFacing) { fCol = srgb(vC.rgb) * .5; fCol = mix(vec3(dot(fCol, vec3(.3, .6, .1))), fCol, .5); return; } if (vS.x > 39.5) { front(); return; }
  float mt = vS.x, use = vS.y, lm = vS.z, seed = vId.y, W = vW.x, H = vW.y, y0 = vW.z; vec2 p = vP; vec3 base = srgb(vC.rgb); float aa = max(fwidth(p.x), fwidth(p.y)) * .7 + 1e-4, far = smoothstep(.04, .22, aa); vec4 nA = texture2D(tNoise, p / 17. + seed * .013), nB = texture2D(tNoise, p / 3.1 + seed * .007);
  if (mt >= 19.5) { // roofs
    if (mt < 20.5) { // flat: felt in sheets, asphalt, gravel, pale membrane or lead rolls, with patches, puddle marks and a gutter behind the parapet (vW.xy half sizes, vW.z 1 when the roof is a plain rectangle)
      bool lie = vW.x > .5 && vW.z > .5; vec2 e2 = vW.xy - abs(p); float k = h1(seed, 17.), big = step(260., vW.x * vW.y * 4.), e = lie ? min(e2.x, e2.y) : 4., lum = dot(base, vec3(.3, .6, .1)), wide = 1., line = .012; vec3 c = base;
      if (k < .3) c = srgb(vec3(.33, .335, .34)); else if (k < .46) c = srgb(vec3(.45, .43, .4)); else if (k < .62) { c = srgb(vec3(.55, .52, .46)) * (1. + .5 * (texture2D(tNoise, p * 1.7).r - .5) * (1. - far)); line = 0.; } else if (k < .78) { c = mix(srgb(vec3(.47, .51, .55)), srgb(vec3(.7, .7, .68)), big); wide = mix(.65, 1.6, big); line = .03; } else if (k < .9) c = srgb(vec3(.42, .44, .38)); else c = base * 1.15;
      c *= .82 + .36 * lum / .2 * .5; float sh = floor(p.x / wide), sr = floor(p.y / 7. + h1(sh, seed)); c *= 1. + (h1(sh + seed, sr) - .5) * .16 * step(.001, line); c *= 1. - .4 * ln((fract(p.x / wide) - .5) * wide, line, aa) * step(.001, line);
      c *= (.7 + .44 * nA.r) * (.88 + .24 * nB.r); float pd = texture2D(tNoise, p / 23. + seed * .031).g; c *= 1. - .26 * smoothstep(.52, .6, pd) + .16 * smoothstep(.035, .0, abs(pd - .52)); // where water stands, and the pale rim it leaves
      vec2 pc = floor(p / vec2(5.3, 4.1) + seed * .37); if (h1(pc.x + seed, pc.y) > .8) { vec2 q = abs(fract(p / vec2(5.3, 4.1) + seed * .37) - .5); c *= mix(1., .62 + .8 * h1(pc.y, pc.x + seed), step(q.x, .15 + .2 * h1(pc.x, 3.)) * step(q.y, .14 + .24 * h1(pc.y, 5.))); }
      if (lie) { c *= 1. - .42 * smoothstep(1.3, .1, e) * (.6 + .8 * nB.g); c = mix(c, srgb(vec3(.62, .62, .6)) * (.7 + .4 * nA.r), smoothstep(aa, -aa, e - .3) * .55); if (big > .5) c *= 1. - .3 * smoothstep(.45, .0, abs(p.y + vW.y * .3 * (h1(seed, 4.) - .5))); }
      fCol = c; fRough = k > .62 && k < .78 ? .6 : .95; }
    else if (mt < 21.5 || mt > 22.5) { vec2 c = p / vec2(.28, .22); float row = floor(c.y), u = c.x + mod(row, 2.) * .5, id = h1(floor(u), row); vec2 f = fract(vec2(u, c.y)); fCol = base * mix(.72 + .5 * id, 1., far) * (1. - (1. - far) * .55 * max(step(f.y, .09), step(f.x, .05))) * (.75 + .5 * nA.r); fN.y = (1. - far) * .12; fRough = mt > 22.5 ? .85 : .62; float moss = smoothstep(.56, .7, nA.g); fCol = mix(fCol, srgb(vec3(.42, .43, .27)), moss * .35);
      if (vW.x > .5) { float hz = max(length(vWn.xz), .1), up = p.y - vW.z / hz, cx = p.x / 3.4 + seed * .11, id2 = h1(floor(cx), seed), x = (fract(cx) - .5) * 3.4, y = up - 1.15; fCol = mix(fCol, srgb(vec3(.42, .44, .46)), smoothstep(.22 + aa, .22 - aa, up)); if (id2 > .68) { float o = bxm(vec2(x, y), vec2(.48, .62), aa), g = bxm(vec2(x, y), vec2(.38, .52), aa); fCol = mix(fCol, srgb(vec3(.3, .31, .32)), o); fCol = mix(fCol, vec3(.05, .07, .09), g); fRough = mix(fRough, .08, g); fEmis = g * step(.86, id2) * uNight * vec3(1., .7, .4) * .4; } } }
    else { float seam = ln(fract(p.x / .7) - .5, .03, aa / .7); fCol = base * (.75 + .4 * nA.r) * (1. - seam * .3); fRough = .5; fMetal = .25; }
    return;
  }
  vec3 V = vWp - cameraPosition, wn = normalize(vWn), tg = normalize(cross(vec3(0., 1., 0.), wn)); vec3 rd = normalize(vec3(dot(V, tg), V.y, dot(V, wn))); float iz = 1. / max(.08, -rd.z), top = H - p.y; vec3 trim = srgb(vec3(.8, .78, .72)), stone = srgb(vec3(.79, .76, .69)), n; bool party = use > 8. && mt < 1.5 && W > 4.5 && H < 900.;
  if (mt > 3.5 && mt < 4.5) { // glass towers
    if (use > 8.) { fCol = base; return; } float pw = mix(1.35, 1.8, h1(seed, 2.)), fh = 3.8; vec2 c = vec2(p.x / pw, p.y / fh), id = floor(c), f = fract(c); vec2 a = aa / vec2(pw, fh); float sp = smoothstep(.24 + a.y, .24 - a.y, f.y), mu = max(ln(f.x, .03, a.x), ln(f.x - 1., .03, a.x)); mu = max(mu, ln(f.y - .245, .012, a.y)); float cell = h1(id.x + seed, id.y);
    vec3 tint = mix(srgb(vec3(.2, .28, .32)), base * .5, .55); fCol = mix(tint * (.75 + .5 * mix(cell, .5, far)), base * .8, sp * .65); fCol = mix(fCol, srgb(vec3(.33, .35, .36)) * mix(.6, 1.5, h1(seed, 5.)), mu * .85); fMetal = mix(.72, .3, max(mu, sp)); fRough = mix(.06, .4, max(mu, sp * .7)); fN = normalize(vec3((h1(id.x, id.y + seed) - .5) * .018, (h1(id.y, id.x) - .5) * .018, 1.));
    float lit = step(.62 - .1 * h1(id.y, seed), h1(floor(id.x / 3.) + seed, id.y + 3.)); fEmis = mix(vec3(1., .85, .6), vec3(.8, .92, 1.), h1(id.y, seed)) * lit * (1. - sp) * (1. - mu) * uNight * .5; return;
  }
  float kind = mt > 5.5 && mt < 6.5 ? 3. : mt, sd = h1(seed, 61.); if (party && sd < .34) { kind = sd < .24 ? 2. : 5.; base = srgb(sd < .1 ? vec3(.8, .78, .72) : sd < .24 ? vec3(.68, .66, .61) : vec3(.6, .59, .56)); } // some bare sides have been rendered over
  fCol = skin(kind, base, p, nA, nB, kind < 1.5 ? .85 : .6, far, n, fRough); if (party) { // what the house next door left behind: the line of its roof, the breasts of its chimneys, mended brick
    float xc = W * (.35 + .3 * h1(seed, 62.)), pit = .45 + .5 * h1(seed, 63.), sc = p.y - (H - .8 - 2.6 * h1(seed, 64.)) + abs(p.x - xc) * pit, wob = (nB.r - .5) * .22; if (sd > .5) { fCol = mix(fCol, srgb(vec3(.63, .6, .54)) * (.7 + .5 * nB.g), smoothstep(.11 + aa, .11 - aa, abs(sc + wob)) * .6); fCol *= mix(1., .8, smoothstep(.05, -.05, sc + wob)); }
    float fl = abs(p.x - xc) - .75 - .3 * h1(seed, 65.); fCol *= 1. - .3 * smoothstep(.3, -.2, fl + wob) * smoothstep(-3., 6., p.y - y0) * step(.4, h1(seed, 66.)); fCol *= mix(1.12, .8, smoothstep(.35, .65, texture2D(tNoise, p / 29. + seed * .017).b)); }
 if (mt > 6.5) { fMetal = mt < 7.5 ? .35 : 0.; fRough = .5; } if (mt == 5.) fCol *= 1. - .2 * ln(fract(p.y / 3.35) - .02, .008, aa / 3.35); fN = normalize(n);
  float soot = smoothstep(.45, .75, texture2D(tNoise, vec2(p.x / 2.3, p.y / 19.) + seed * .003).r); fCol *= 1. - (kind < 1.5 ? .22 : .1) * soot * step(mt, 6.5); if (uWet > .01) fCol = soaked(fCol, kind, clamp(.45 + soot * .5 + sWear.r * .3, 0., 1.)); if (mt < 6.5 && y0 < 1.) fCol *= mix(.62, 1., smoothstep(0., .9, p.y)); if (use > 8. || mt > 6.5) return;
  if (mt > 5.5) { // churches and other old stone: tall lancets
    if (lm < .5 || W < 3.4 || H - y0 < 5.2) return; float nb = floor(W / 4.2 + .3); if (nb < 1.) return; float bw = W / nb, i = floor(p.x / bw), x = p.x - (i + .5) * bw, hw = min(.85, bw * .22), b0 = y0 + (H - y0) * (y0 < 2. ? .28 : .16), b1 = H - (H - y0) * .16, y = p.y; float sp = b1 - hw * 1.5; float ww = y > sp ? hw * sqrt(max(0., 1. - pow((y - sp) / (hw * 1.5), 1.6))) : hw; float in1 = smoothstep(aa, -aa, abs(x) - ww) * step(b0, y) * step(y, b1), in2 = smoothstep(aa, -aa, abs(x) - ww - .28) * step(b0 - .2, y) * step(y, b1 + .35); fCol = mix(fCol, fCol * 1.18, in2 - in1);
    if (y0 < 2.) { // the street side of a big old stone building: a plinth, a blind arcade and a moulded string under the windows, instead of a bare wall
      float ah = bw * .33, sy = b0 - 1. - ah; if (sy > 1.9) { bool cv = y > sy; float d = max(cv ? length(vec2(x, y - sy)) - ah : abs(x) - ah, 1.05 - y), ins = smoothstep(aa, -aa, d), rim = smoothstep(aa, -aa, abs(d - .1) - .1); vec2 g = cv ? normalize(vec2(x, y - sy)) : vec2(sign(x), 0.); fCol *= mix(1., mix(.58, .86, smoothstep(0., .5, -d)), ins); fCol *= 1. + .14 * rim; fN = normalize(fN + vec3(g * .5 * rim * smoothstep(.0, .2, d) * (1. - far), 0.)); }
      float st = smoothstep(aa, -aa, abs(y - b0 + .42) - .13), sh = smoothstep(aa, -aa, abs(y - b0 + .68) - .13), pl = smoothstep(.92 + aa, .92 - aa, y); fCol *= (1. + .16 * st) * (1. - .34 * sh) * (1. - .16 * pl) * (1. + .2 * smoothstep(aa, -aa, abs(y - .95) - .05)); }
    float tr = max(ln(x, .05, aa), ln(fract(y / 1.1) - .5, .025, aa / 1.1)); vec3 gl = mix(vec3(.018, .022, .028), stone * .6, tr * .8 * (1. - far * .6)); fCol = mix(fCol, gl, in1); fN = normalize(mix(fN, vec3((vec2(h1(floor(p.x / .5), floor(y / .37)), h1(floor(y / .37), floor(p.x / .5))) - .5) * .05, 1.), in1)); fRough = mix(fRough, .26, in1); fEmis = in1 * (1. - tr) * uNight * vec3(1., .62, .25) * .35; return; }
  // ---- yards, alleys and raised parts: plain sashes, evenly spread
  bool ground = vS.w > .5; float gf = ground ? 3.3 : y0, fh = mt == 2. ? 3.4 : mt == 3. ? 3.6 : 3.1, bay = mt == 5. ? 2.4 : 3.1, room = H - gf - (H > 7. ? 1.15 : .4), nf = floor(room / fh + .4), nb = floor(W / bay + .25); if (nb < 1. || W < 1.7 || top < .16) { if (top < .16 && top > 0.) fCol = stone * .8; return; } fh = nf > 0. ? room / nf : 0.;
  float bw = W / nb, bi = floor(p.x / bw), x = p.x - (bi + .5) * bw, fl = p.y >= gf ? floor((p.y - gf) / fh) : -1.; if (p.y > gf + room || (nf < 1. && fl > -.5)) return; if (h1(bi * 3. + 7., fl + seed) < (fl < 0. ? .5 : .16)) return;
  vec2 hs = vec2(mt == 5. ? bw * .42 : .5, fl < 0. ? .8 : mt == 5. ? fh * .25 : (fh - 1.3) * .5), q = vec2(x, fl < 0. ? p.y - 1.9 : p.y - gf - fl * fh - .8 - hs.y); if (mt < 1.5) { float s = step(abs(q.x), hs.x + .1) * step(hs.y, q.y) * step(q.y, hs.y + .23); fCol = mix(fCol, base * .8 * (.8 + .4 * nB.r), s); } fCol = mix(fCol, trim * .7, step(abs(q.x), hs.x + .08) * step(-hs.y - .09, q.y) * step(q.y, -hs.y));
  float win = bxm(q, hs, aa); if (win < .01) return; vec2 r = q + rd.xy * iz * .12; bool rev = abs(r.x) > hs.x || abs(r.y) > hs.y; vec3 c; float g = 0.; if (rev) c = fCol * (r.y > hs.y ? .35 : .6); else { float f = max(smoothstep(hs.x - .05 - aa, hs.x - .05 + aa, abs(r.x)), smoothstep(hs.y - .05 - aa, hs.y - .05 + aa, abs(r.y))); f = max(f, max(ln(r.y, .025, aa), ln(r.x, .013, aa))); c = mix(vec3(.012), mt == 5. ? vec3(.08) : srgb(vec3(.8, .8, .76)), f); behind(r, hs, h1(bi + seed, fl), .8, false, (1. - f) * win); g = 1. - f; } vec3 kn = fN; fCol = mix(fCol, c * (.6 + .4 * smoothstep(0., .22, hs.y - r.y)), win); fRough = mix(fRough, mix(.4, .05, g), win); fN = normalize(mix(kn, vec3(0., 0., 1.), win)); glass(g * win, vec2(bi + seed, fl + step(0., r.y) * .5), rd, p.y);
}
void facade() { gK = 0.; aM = 0.; aHouse = vId.y; walls(); if (gK > .001) mirror(); if (aM > .5) { fEmis += room(); fCol += aCloth; } }`;

/** Windows shine more than bare glass in a lab, and at street level they mirror the houses opposite, not the sky. */
export const MIRROR = 'material.specularColor = mix(material.specularColor, vec3(.12), fGlass); material.specularColorBlended = mix(material.specularColorBlended, vec3(.12), fGlass);';
export const ACROSS = '#include <lights_fragment_maps>\n#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )\nif (fStreet > .01) { vec3 o = normalize((vec4(normal, 0.) * viewMatrix).xyz), up = getIBLIrradiance(normalize((viewMatrix * vec4(-o.x * .8, .6, -o.z * .8, 0.)).xyz)); vec3 e = up; \n#if NUM_DIR_LIGHTS > 0\n e += directionalLights[0].color * fSunny;\n#endif\n radiance = mix(radiance, e * fHouse * .3183, fStreet); }\n#endif';
export const surfaces = T => ({ tWall: { value: T.wall ??= wallSurface() }, tNoise: { value: T.noise }, uNight: U.uNight, uWet: U.uWet, uDay: U.uDay });

export function wallMat(T, signTex, frontTex) {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .9 }); m.shadowSide = THREE.DoubleSide; m.name = 'walls';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, surfaces(T), { tSign: { value: signTex }, tFront: frontTex, tRooms: { value: rooms() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aUv; attribute vec3 aW; attribute vec4 aS; attribute vec2 aId; attribute vec4 aC; varying vec2 vP; flat varying vec3 vW; flat varying vec4 vS; flat varying vec2 vId; flat varying vec4 vC; varying vec3 vWp; flat varying vec3 vWn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = aUv; vW = aW; vS = aS; vId = aId; vC = aC; vWp = position; vWn = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + FACADE)
      .replace('#include <color_fragment>', 'facade(); diffuseColor.rgb = fCol;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(fRough, fRough * .55, uWet * step(.3, fRough));')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = fMetal;')
      .replace('#include <normal_fragment_maps>', 'if (gl_FrontFacing) { vec3 wn = normalize(vWn), tg = abs(wn.y) > .99 ? vec3(1., 0., 0.) : normalize(cross(vec3(0., 1., 0.), wn)), bt = cross(wn, tg); normal = normalize((viewMatrix * vec4(tg * fN.x + bt * fN.y + wn * fN.z, 0.)).xyz); }')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += fEmis;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n' + MIRROR).replace('#include <lights_fragment_maps>', ACROSS);
  };
  return m;
}
