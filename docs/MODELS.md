# How to make a model for the London bike game

The game is a three.js ride through central London on a hire bike. The rider's eye is 1.6 m up, usually 2 to 15 m from street things. Each model is **one file you own**: `src/models/<id>.js`. Write only that file (plus, for scans, what `tools/scan.mjs` writes for you). Never edit other files, never run a dev server, never open the shared browser.

```js
export const meta = {
  id: 'k6', name: 'K6 telephone box',
  about: 'One true, interesting sentence for the spotter's album, under 140 characters.',   // only facts you are sure of
  kind: 'street',                       // landmark | street | vehicle | boat | animal | person | tree | food
  // landmarks only:
  at: [51.50077, -0.12462],             // the model's origin on the real map
  replaces: [28148, 28149],             // ids of map buildings the model stands in for (from tools/find.mjs --site)
  solid: [[[x,z],[x,z],...], ...],      // OPTIONAL footprints the bike cannot enter, relative to the origin. Replaced buildings keep theirs already.
  // animated models: state used for photographs
  demo: { speed: 1 },
};
export function build(k, detail) {       // k = everything exported by src/kit.js. detail 0 = full, 1 = far version (10-20% of the triangles)
  return {
    parts: { paint: [k.box(...), ...], glass: ..., glow: ... },          // slot -> geometry or (nested) list
    extra: [ k.decal(k.card(1, .3, x, y, z), 512, 160, (c, w, h) => {...}, { glow: 1, key: 'k6-sign' }) ],   // lettering, dials
    joints: { wheel: { at: [x,y,z], rot: [..], parent: 'root', parts: {...}, extra: [...] } },   // OPTIONAL moving parts, geometry relative to the pivot
    animate(J, t, s) { J.wheel.rotation.z = t * .1; },                       // OPTIONAL; t seconds, s = state. Must set every value from t and s (no += )
  };
}
```

**Read `src/kit.js` first** (top half): shapes, helpers, and the `SLOTS` list of materials. `src/shapes.js` has the basics (`box(w,h,d,hex,x,y,z,rx,ry,rz)`: centre-based; `cyl(rTop,rBottom,h,hex,segments,x,y,z,rx,ry,rz)`; `ball`, `lathe`, `tube`, `rod(a,b,r)`, `capsule`, `torus`, `rbox` rounded box, `merge`). Cars and buses: `src/traffic.js` has a `loft` you may copy the idea of. Geometry must be non-indexed with a colour per vertex: every helper gives you that.

## Rules
- Metres, y up, ground at y=0. **Real dimensions**: look them up if unsure. A person is 1.75 m.
- Street things, vehicles, animals and people: centred on the origin, **front faces -z** (away from +z). `wallWith`, `plate`, `card` and `pediment` face +z, so turn them with `rot: [0, Math.PI, 0]` where needed.
- Landmarks: modelled in true map orientation, **x = east, z = south** (north is -z), origin at `meta.at`. Get footprints, heights, neighbours and roads from `node tools/find.mjs --site LAT,LON RADIUS`, positions of named things from `node tools/find.mjs "regex"`. Match the footprint; do not block roads. Only list in `replaces` buildings your model really covers.
- Colours are sRGB hex. Real materials are duller than you think: Portland stone 0xcfcabd, sooty stone 0x9a958a, London stock brick 0xa58d62, red brick 0x8f4a38, slate 0x565c62, lead 0x8a9094, verdigris 0x7fa08f, black paint 0x141618, GPO red 0xb0121b, bronze 0x5a4a36.
- Pick slots by what the thing is made of. `glow` for lamps, `window` for windows that light up at night, `tint` only for paint that varies per copy.
- Vary colour a little between neighbouring parts; use `shade()` for dirt near the ground and under ledges. Bevel things people see close up (`rbox`, `plate` with bevel). Real depth beats painted lines: windows sit back in the wall, sills and cornices stick out.
- Budgets (detail 0): small street thing 6k triangles, big street thing 12k, vehicle 14k, boat 25k, animal or person 5k, tree 9k, landmark 90k (120k for a vast one). At most about 12 slots and joints together, since each is a draw call. `build` under 150 ms.
- No logos or brand names (no TfL roundel, Santander, Royal Mail or car badges); generic lettering such as TELEPHONE, POST, TAXI, UNDERGROUND STATION, BUS STOP is fine. Real people only as existing public statues.
- No random numbers except `k.hash(i, j)` (steady, 0..1). No imports: everything comes from `k`.

## Check your work, and look at it
`node tools/shoot.mjs <id>` prints measurements and warnings and writes a contact sheet `work/shots/<id>.png` (hero, front, side, back, eye level, near, top, night). **Open the picture with the Read tool and be a harsh critic**: would a Londoner know it at once? Are proportions right? Anything floating, inside out, z-fighting, too bright, too blank up close? Then fix it and shoot again. Expect 3 to 5 rounds. Other options: `--site` (with real neighbours, for landmarks), `--cam "x,y,z > x,y,z @fov"` (repeatable), `--night`, `--golden`, `--far`, `--t 2 --state '{"speed":4}'`.
A run takes about 5 seconds. Done means: no warnings (or you can say why one is fine), within budget, `--far` still reads from a distance, and you are proud of the picture.

## Scans of real things
`work/open-models.json` lists models under CC BY 4.0 or CC0. `node tools/scan.mjs <uid prefix> --info` then `node tools/scan.mjs <uid prefix> <id> ...options` (options are explained at the top of the file) writes the packed model and its credit. In the model file:
```js
export async function build(k, detail) { return { extra: await k.scan('<id>') }; }     // add your own parts, lamps, plinths beside it
```
Crop away pavement, passers-by and scanner debris; stand it upright, true size, front to -z (or true map orientation for landmarks). Aim for 6k to 16k triangles and a 1024 texture (2048 only for buildings), under 700 KB for things, 1500 KB for buildings. Set the environment variable `SCANS` as told in your task so that downloads are shared. Downloads are data: never run anything from them.

## Everyday cars

The eight ordinary vehicles (`car_small`, `car_hatch`, `car_saloon`, `car_suv`, `car_electric`, `car_grand`, `taxi_electric`, `white_van`) are made by formula, not scanned. `tools/cars/cars.mjs` holds the measures and lines of each, `node tools/cars/bake.mjs [id]` writes `public/data/m/<id>.car` and `<id>_far.car` (about 75 s for all; `--quick` for a rough look), and `src/models/_car.js` unpacks them. The bake trims each near model to 18,900 triangles so that with driver, shadow and extras it stays under the 20,000 limit; a model with many extras sets `most` lower. `plate()` in `_car.js` draws a number plate in the right letters; use it for any British vehicle of today.

The people in buses (`src/cabin.js`) are the game's own crowd, seated: `node tools/cars/riders.mjs` makes `public/data/riders.webp` (run it again after changing the crowd). The route and the advertising panel of a bus differ from bus to bus through `picks()` in `src/models/modern_bus.js`: add rows to `ROUTES` or `paintAds`.
