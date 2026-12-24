# How to add a London building style

Every ordinary building in the game is dressed by a **style**: one file, `src/facade/styles/<id>.js`, that you own. Write only that file. There is no list to edit: `node tools/catalogue.mjs` finds it. You do not need to read any other code. A good style takes about half an hour, most of it spent looking at pictures.

A style does two things for each street wall (a **front**):

1. `layout(f, h)` says what the wall is: material, colours, storeys, bays, window sizes, doors, shops. The wall shader draws that at every distance: brick, holes, reveals, glass, curtains, rooms, shop interiors, dirt.
2. `dress(f, h)` lays real mouldings over it for riders who are near: sills, cornices, door cases, railings. They are placed by the same numbers, so they fit the picture exactly.

At a distance (over about 185 m) only the layout is seen. **It must look right alone.**

## Try it

```
node tools/catalogue.mjs                      after adding a file (again only if you add or rename files)
node tools/facade.mjs <id>                    five plots of your style on a sample street -> work/facade/<id>.png and work/facade/<id>/<view>.png
node tools/facade.mjs <id> --quick            three views only
node tools/facade.mjs <id> --w 5,6,7 --h 12 --use shop,house --mat red --seed 2 --gap 4
node tools/facade.mjs <id> --cam "2,1.6,-3 > 0,3,-6.6 @50"     your own camera; x along the street, z towards the viewer, walls at z = -6.6
node tools/facade.mjs --where <id>            ten real places that use the style, ready for the next line
node work/road.mjs try "51.51900,-.13850,340,morning"          the view from the saddle there -> work/v/try0.png (make the folder work/v first)
```

The sheet shows: `opposite` (from the pavement across the road), `close`, `oblique` (from the saddle), `row`, `up`, `roof`, `shader` (the mouldings switched off, to judge the layout alone), `night`. **Open the pictures at full size** and compare them with photographs of the real thing. `opposite` and `shader` should look like the same building. Try two or three `--seed` values: a style that looks the same each time is not finished.

The tool prints triangles per metre of wall, the heaviest parts, and warnings. Fix every warning.

## Coordinates

All in metres. For each front: **x** runs along the wall, 0 at the left end as seen from the street, `f.W` at the right end. **y** is up from the road; the pavement is at .12. **z** is out from the wall towards the street. Bends in the wall are handled for you.

Colours are sRGB numbers, `0xRRGGBB`. Real materials are dull: Portland stone 0xcbc5b6, sooty stone 0xaea899, stock brick 0x8f7b58, red brick 0x8a4637, cream stucco 0xe3ddcf, slate 0x565c62, white-painted timber 0xdedbd2.

## The file

```js
export const meta = {
  id: 'my_style',                    // same as the file name: small letters, digits, _
  name: 'What it is called', years: [1870, 1895],
  districts: ['soho', 'covent'],     // where it belongs (list below); for your own use in fits()
  terrace: true,                     // OPTIONAL a long footprint becomes a row of matching houses. Otherwise each plot chooses for itself
  chimneys: false,                   // OPTIONAL no chimney stacks (default: stacks on houses of brick, stucco and stone, except postwar and modern)
  whole: true,                       // OPTIONAL never cut a long front into several buildings (institutions, mansion blocks)
  tiles: true,                       // OPTIONAL clay tiles in place of slates
  sample: { w: [5.5, 6], h: [12, 13], d: 10, mat: 'red', use: ['shop', 'house'], district: 'soho' },   // the sample street; each value alone or a list for the five plots
};
export function fits(p) { return 0; }                   // 0 to 1: how well this plot suits the style. The best answer wins, with some luck mixed in
export function roof(p, h) { return 'parapet'; }        // OPTIONAL: 'parapet' | 'pitched' | 'mansard' | { kind: 'mansard', rise: 2.9 }
export function layout(f, h) { return { ... }; }        // see below
export function dress(f, h) { ... }                     // OPTIONAL, see below
export const parts = { my_part: { meta: { size: { w: 1 } }, build(k, detail, o) { ... } } };   // OPTIONAL shapes only this style needs
```

No imports are needed. No `Math.random`: use the helpers in `h`. `layout` and `dress` are called again whenever the rider comes back, and must give the same answer each time. They must be quick (well under 1 ms): `layout` runs about 60,000 times while the game loads.

### The plot `p` (also `f.plot`)

| field | meaning |
|---|---|
| `mat` | `'stock'` (yellow-brown brick) `'red'` `'stucco'` `'stone'` `'concrete'` `'glass'` |
| `use` | `'house'` (also offices), `'shop'`, `'pub'`, `'theatre'` |
| `H`, `W`, `D`, `area` | height, frontage and depth in metres, footprint in square metres |
| `era` | a guess: `'georgian' 'victorian' 'edwardian' 'interwar' 'postwar' 'modern'` |
| `district` | one of the names below |
| `street`, `rank`, `grand` | street name; 1 main road ... 4 ordinary street ... 6 lane; true on Regent Street, Kingsway, Piccadilly and the like |
| `corner` | it has two street sides |
| `color` | the wall colour, if the map states it (else `undefined`). Respect it: `p.color ?? h.pick(...)` |
| `seed`, `base` | the plot's own number; in a terrace, `base` is the number the whole row shares |
| `count`, `index` | how many plots the footprint was cut into, and which one this is |
| `roof` | what the roof became: `'parapet' 'pitched' 'mansard'` (known in `layout` and `dress`) |

Districts: mayfair stjames belgravia pimlico victoria westminster regent oxford marylebone fitzrovia bloomsbury soho covent strand holborn temple hatton clerkenwell fleet city barbican spitalfields towerhill southbank waterloo southwark borough bermondsey londonbridge butlerswharf lambeth.

**`fits`** must return 0 for anything the style cannot do (wrong material, too low, too high, too wide). Give 1 only to a plot that is exactly right. A plot that no style claims with more than .08 gets a plain front. Good shape:

```js
if (p.mat !== 'red' || p.H < 9 || p.H > 18 || p.W > 14) return 0;
return (meta.districts.includes(p.district) ? 1 : .55) * (p.era === 'victorian' ? 1 : .3);
```

### The front `f`

`f.W` width, `f.H` height of the wall (where the roof begins: for a mansard or pitched roof this is less than `p.H`), `f.main` true for the principal street side, `f.pave` pavement width in metres, `f.street`, `f.rank`, `f.plot`, `f.seed`, and in `dress` also `f.L`, the finished layout. A front may be narrower than 2 m or 60 m long: guard for both.

### The helpers `h`

`o` is `p` or `f`; `key` is any word: the same word always gives the same answer for the same plot.

`h.chance(o, key, .3)` true 30% of the time · `h.range(o, key, a, b)` · `h.pick(o, key, [list])` · `h.rnd(o, key)` 0 to 1 · `h.hash(i, j)` 0 to 1 · `h.clamp(v, a, b)` · `h.tone(color, 1.1)` lighter or darker · `h.mix(c1, c2, t)`
`h.storeys(height, { ground, first, upper, attic, min, max })` divides a height into storeys that add up exactly; `attic` is the height of a low top floor, `min` and `max` limit the number of storeys. Take the parapet off first: `h.storeys(f.H - .9, { ground: 3.4, first: 3.5, upper: 2.9 })`.
For things a whole terrace has in common use `{ seed: p.base ?? p.seed }` as `o`.

## `layout(f, h)`

```js
{ wall: 'stock',        // stock red stucco stone (ashlar with joints) smooth (stone or render without joints) concrete tile (or faience) granite metal timber
  color, trim, frame,   // the wall; stone or painted dressings; window frames
  dirt: .6,             // 0 clean to 1 sooty
  cornice: { top: .4, h: .35 },     // OPTIONAL painted cornice h high, its top edge .4 below the wall top
  floors: [ ... ] }     // from the ground up, at most 8 (more are folded into a repeating last floor). What is left above them is parapet
```

Each floor:

| field | default | |
|---|---|---|
| `h` | 3 | storey height |
| `n` | 1 | number of bays, spread evenly. 0 gives a blank wall |
| `x0`, `bw` | 0, even | first bay's left edge and the bay width, if the bays should not fill the wall |
| `win` | | `{ w, h, sill, arch, cols, rows, meet, lights, fw, depth }`: size; `sill` height above the floor; `arch` 0 flat, 1 round, .3 segmental, 2 pointed; `cols`, `rows` panes; `meet: 1` a sash with a meeting rail; `lights: 3` split by stone mullions; `fw` frame thickness; `depth` how far it is set back (.11 Georgian, .25 stone) |
| `head`, `headH` | none, .25 | flat band over each window: `'brick'` (gauged red or matching), `'stone'`, `'hood'` |
| `trimW` | 0 | width of a painted surround |
| `sills` | true | draw a sill |
| `band` | 0 | height of a string course at the foot of the floor |
| `wall`, `color` | the building's | another surface for this floor, such as a stucco ground floor |
| `rust` | 0 | banded rustication, course height in metres (.36 to .5) |
| `doors`, `door` | | bays with a door, such as `[0]`; `{ w, h, fan, sill, arch, color, kind, depth }`: `h` includes the fanlight `fan`; kind `'panel' 'glazed' 'boarded' 'flush'` |
| `blanks` | | bays bricked up, such as `[2]` (first 12 bays only, the same for `doors`) |
| `shops` | | makes it a shop floor: one entry per unit `{ paint, sign, door, sells, stall, fascia, top, recess }`: `sign: f.name(i)` or -1; door `'left' 'middle' 'right' 'none'`; sells `'shelves' 'cafe' 'clothes' 'office' 'shut'`; `stall` height of the stall riser; `top` top of the name board; `fascia` its height. `panes`: sheets of glass per unit |
| `kind: 'curtain'` | | a glass wall between thin posts: `win: { sill, h, cols, rows }`, `post` |

Only front doors where `f.main` is true. Windows are limited to the bay and storey for you.

## `dress(f, h)`

What you can call:

- `f.put(part, x, y, q)` places a part. `q`: `o` the part's own sizes; `z` out from the wall; `far: true` keep it, in its simple version, out to 180 m; `stay: true` never sink it into the wall (railings, dormers, anything standing free of the wall); `turn` radians about the vertical; `flip`; `scale`; `color` for a part's own paint; `wallColor`, `trimColor`, `frameColor` to override the building's colours.
- `f.band(profile, y, q)` runs a moulding along the whole wall, mitred at corners. Profiles: `string plat coping plinth cornice small great fillet blocking shop gutter`, or your own `[[out, up], ...]` from bottom to top. `q`: `size` scale, `far`, `x0`, `x1`, `slot` (`'trim'`), `color`.
- `f.each(fn, { from, to, doors, blanks })` calls `fn(o, floor)` for each window: `o.x` its middle, `o.y` the foot of the opening, `o.w`, `o.h`, `o.arch`, `o.i` the bay, `o.floor`. `floor.i`, `floor.y`, `floor.h`.
- `f.open(k)` the list of openings of floor k, doors included (`o.door`).
- `f.shopfront({ kind: 'old' | 'plain', blinds: .2, signs: .4 })` real joinery for every shop, with names, some blinds, hanging signs and alarms.
- `f.hangsign(x, y, f.name(0), paint)`, `f.sign(x, y, w, h, f.name(0), paint)`, `f.pit(x, w, d)` the dark area in front of a basement.

Use `far: true` for what shapes the silhouette or the big shadows (cornices, pilasters, balconies, door cases, shopfronts, dormers). Leave it off for sills, keystones, pipes and alarms: they sink into the wall beyond 55 to 75 m, where the shader has already drawn them. Only `far` things cast shadows.

### Shared parts

Sizes in brackets are the defaults and go in `q.o`. Most stand on the wall with y = 0 where the text says.

| part | y = 0 is | sizes |
|---|---|---|
| `sill` | foot of the opening | w, h .1, d .1 |
| `keystone` | top of the opening | w .24, h .42, d |
| `architrave` | foot of the opening | w, h, t .16, d .06, arch 0/1, ears 0/1 |
| `hood` | under the shelf | w, d .26, kind flat pediment segment, brackets 1 |
| `doorcase` | door sill | w, h, kind pilasters columns plain, arch 1 |
| `doorset` | door sill | brass for a panelled door |
| `steps` | .12 | w, n 1 |
| `railing` | .12 | len, h 1.1, gap, heads, posts. Runs along x; turn it for returns |
| `balcony` | top of the slab | w, d .5, h .85, kind cross spears |
| `pilaster` | its foot | w, h, d, order doric ionic corinthian, round, flutes |
| `quoins` | foot; x is the corner | h, side -1 left / 1 right, t, long, short, d |
| `blocks` | under a cornice | len, kind dentil modillion, gap, h, w, d |
| `parapet` | its foot | len, h 1, gap: a balustrade |
| `pier` | .12 | w, h, d, band: a banded stone pier |
| `dormer` | on the slope: y f.H + .1, z -.5, far, stay | w, h, kind flat gable round stone, cols |
| `cartouche` | its middle | w, h, swag |
| `shopfront`, `awning`, `hangsign` | placed by `f.shopfront()` | |
| `pipe` | .12 | h, r, hopper 1, waste 0 |
| `windowbox` | foot of the opening | w, kind 0 flowers 1 box 2 ivy |
| `lantern`, `alarm`, `vent` (kind brick flue unit), `flag`, `aerial` | the bracket or foot | |

### Your own parts

Put them in `parts` in your style file (or, if several styles need one, in `src/facade/parts/<id>.js` with `export const meta = { id, name, size }` and `export function build`). `build(k, detail, o)` returns geometry by material, as in docs/MODELS.md, but **facing +z**, with its back at z = 0:

```js
build: (k, detail, { w }) => ({ trim: [k.box(w, .1, .2, 0xffffff, 0, .05, .1)], iron: ... })
```

`k` has everything from `src/kit.js`, plus the light `k.ball(r, hex, x, y, z, seg, rings)`, `k.torus(R, r, hex, sides, seg, x, y, z)`, `k.bar(a, b, r, hex, sides)` and `k.bracket(w, h, d, hex, x, y, z)`. `detail` 0 is near, 1 is the far version (aim for a quarter of the triangles).

Materials: `wall trim frame tint` take the building's colours (draw them in 0xffffff, or greys for darker bits); `stock brick stucco stone ashlar concrete tile granite timber paint iron metal gold sheet slate lead cloth glass glow leaf matte` keep the colour you give.

A part is built once for each set of sizes and then copied, so **do not make up a new size for every window**: take sizes from the layout.

## Rules

- **Nothing may stick out more than 0.35 m from the wall below 2.4 m**, except railings, and railings only where `f.main && f.pave > 2.7` (put them at z = 1.02). Riders and walkers do not collide with mouldings. The tool checks this.
- Triangles per metre of wall: near, aim under 450, never over 700; far, aim under 150, never over 230. One part under 3 ms to build.
- No real brand names, no logos. Names come from `f.name(i)`.
- Vary things: colour, one storey more or less, sashes against plate glass, blind windows, balcony or none, shop or house, clean or sooty. Not everything at once: real terraces repeat, with exceptions.
- Test the shop and the house version, narrow (4 m) and wide (18 m), low and high.
- If something in your style throws an error, that front loses its mouldings and the console names the style.

## A complete example

`src/facade/styles/victorian_shop.js`, a shop with rooms over it, in one screen:

```js
// Late Victorian shop with rooms over it, about 1870 to 1895: red or yellow brick, stone lintels, a shaped gable on some.
export const meta = { id: 'victorian_shop', name: 'Victorian shop with rooms over', years: [1870, 1895], districts: ['soho', 'covent', 'fitzrovia', 'marylebone', 'borough', 'waterloo', 'hatton', 'clerkenwell', 'holborn'],
  sample: { w: [5.5, 6.5, 5, 7, 6], h: [11.5, 13, 12, 14.5, 11], mat: ['red', 'stock', 'red', 'red', 'stock'], use: 'shop', d: 10, district: 'soho' } };

export function fits(p) {
  if (p.use !== 'shop' || (p.mat !== 'red' && p.mat !== 'stock') || p.H < 8 || p.H > 18 || p.W > 15) return 0;
  return (meta.districts.includes(p.district) ? .9 : .6) * (p.era === 'victorian' ? 1 : p.era === 'edwardian' ? .6 : .2);
}
export function roof(p) { return p.H < 12 ? { kind: 'pitched', rise: 2.6 } : 'parapet'; }

export function layout(f, h) {
  const p = f.plot, red = p.mat === 'red', n = Math.max(1, Math.round(f.W / 2.6)), hs = h.storeys(f.H - .9, { ground: 3.9, first: 3.3, upper: 3, attic: 2.6 });
  const floors = hs.map((H, i) => ({ h: H, n, head: 'stone', headH: .3, band: i === 1 ? .2 : 0,
    win: { w: i === 1 && h.chance(p, 'wide', .5) ? 1.7 : 1.05, h: H - 1.35, sill: .72, cols: 2, rows: 2, meet: 1, lights: i === 1 && h.chance(p, 'wide', .5) ? 2 : 1 } }));
  floors[0] = { h: hs[0], shops: Array.from({ length: Math.max(1, Math.round(f.W / 6)) }, (_, i) => ({ paint: h.pick(p, 'paint' + i, [0x21392f, 0x4b1a1c, 0x1c2836, 0x2a2622, 0xb9b09c]), sign: f.name(i), door: h.pick(p, 'door' + i, ['left', 'right']), sells: h.pick(p, 'sells' + i, ['shelves', 'cafe', 'clothes']), stall: .55, fascia: .6, top: hs[0] - .3 })) };
  return { wall: p.mat, color: p.color ?? h.pick(p, 'brick', red ? [0x8a4637, 0x7c3d31, 0x934d3b] : [0x96866a, 0x857659, 0x776a53]), trim: h.pick(p, 'stone', [0xc3baa5, 0xb5a98f, 0xd2ccbe]), frame: 0xdcd9cf, dirt: h.range(p, 'dirt', .5, 1), cornice: { top: .4, h: .34 }, floors };
}

export function dress(f, h) {
  const p = f.plot, L = f.L, top = f.H - .74;
  f.shopfront({ kind: 'old' });                                                           // the ground floor, names and blinds
  f.band('string', L.floors[1]?.y ?? 3.9, { far: true });
  f.each(o => { f.put('sill', o.x, o.y, { o: { w: o.w + .25 } }); f.put('lintel', o.x, o.y + o.h, { o: { w: o.w + .36, point: h.chance(p, 'point', .5) ? 1 : 0 } }); }, { from: 1 });
  f.band('small', top, { far: true }); f.put('blocks', f.W / 2, top + .1, { far: true, o: { len: f.W - .1, gap: .3, h: .14, w: .13, d: .12 } }); f.band('coping', f.H - .12, { far: true });
  if (f.main && p.roof !== 'pitched' && f.W < 9 && h.chance(p, 'gable', .4)) f.put('gable', f.W / 2, f.H, { far: true, stay: true, z: -.06, o: { w: f.W * .62 } });
  if (h.chance(p, 'pipe', .5)) f.put('pipe', f.W - .1, 3.9, { color: 0x2c2d2c, o: { h: top - 4.2 } });
}

// two shapes only this style needs; f.put finds them before the shared ones
export const parts = {
  lintel: { meta: { size: { w: 1.4, point: 0 } }, build: (k, detail, { w, point }) => ({ trim: k.put(k.plate(point ? [[-w / 2, 0], [w / 2, 0], [w / 2, .2], [0, .36], [-w / 2, .2]] : [[-w / 2, 0], [w / 2, 0], [w / 2, .3], [-w / 2, .3]], .07, 0xffffff), { at: [0, 0, .035] }) }) },
  gable: { meta: { size: { w: 3.6 } }, build: (k, detail, { w }) => { const a = w / 2, H = w * .55; return { wall: k.put(k.plate([[-a, 0], [a, 0], [a, H * .35], [a * .55, H * .45], [a * .5, H * .8], [0, H], [-a * .5, H * .8], [-a * .55, H * .45], [-a, H * .35]], .3, 0xffffff), { at: [0, 0, -.1] }), trim: [k.box(w * 1.04, .1, .4, 0xffffff, 0, .05, -.1), k.box(a * 1.06, .1, .42, 0xffffff, 0, H * .8, -.1), ...(detail ? [] : [k.ball(w * .05, 0xffffff, 0, H + w * .04, -.1), k.cyl(w * .1, w * .1, .06, 0xffffff, 14, 0, H * .55, .06, Math.PI / 2)])] }; } },
};
```

The two others to learn from: `georgian_brick.js` (terrace, railings, door cases, mansard) and `portland_commercial.js` (giant order, piers between shops, great cornice).

## How it works, for the curious

Brick, stone and weather come from `src/facade/surface.js`: one array of pictures (brick, its relief, stone, its relief, wear) in one texture unit, drawn by `node tools/walls-bake.mjs` into `public/data/wall-*.webp` and unpacked in a worker while the streets are built. Nothing in them is photographed.

`src/facade/lived.js` adds a hundred years of owners to every style alike. `aged(L, f)` changes paint, brick, trim and dirt a little from house to house, and turns some small brick houses into painted ones (`wall: 'painted'`). `clutter(f)` runs after a style's own `dress` and hangs pipes, cables, vents, tie plates, alarms, plants and boards between the windows, and dishes at the sides and backs. A style need not add these, but if it puts up its own `pipe` or `alarm`, no second one comes.

Rules that keep the walls believable: painted stucco and Portland stone stay fairly clean (dirt sits under ledges and in a few rain runs, not everywhere); rooms by day are nearly black; `soaked()` in the shader darkens brick and stone in rain; blank side walls carry the ghost of a gone neighbour or a coat of render. `L.bare` keeps the brick colour of a painted house, for its stacks and sides. In `src/buildings.js`, large old blocks get chimney stacks behind their fronts, `relief.aerial()` straps a television aerial to some of them (near mesh only), and stone gables of churches get stepped lancets and buttresses.

Parts that lie across a bend in the wall follow the wall, so a cornice's blocks can be put up in one piece on a curved front (not if the part has a `turn`).

`src/buildings.js` cuts footprints into plots, asks the styles, builds the shells and roofs. `src/facade/survey.js` finds which walls face a street. `place.js` guesses district, material and age. `layout.js` turns a layout into a record in a data texture, read by `shader.js`. `relief.js` stamps the parts of each 32 m square into one mesh as the rider approaches, for at most 2 ms a frame, so more styles cost no more draw calls. Buildings replaced by landmark models, churches and other special stone buildings never reach a style. Collisions follow the map and are not changed by styles.

## Shops in the street

Everything at street level behind and on the glass is in `src/facade/shops.js`; a style only says `sells`, `paint`, `sign` and the sizes. From these `look()` picks a room, furniture with people, a window display and a kind of lettering, always the same for the same door, and matching the trade when the board names one (`TRADE`, in the order of `TRADES` in `textures.js`).

- The pictures are one sheet, `public/data/shops.webp` (4096 x 4608; `shops-s.webp` at half size for phones and for saved quality low or medium). Rooms 1024 x 512, four to a row: a box 6 x 3 x 5 m seen through the glass from 8 m in front of it, laid back on the walls of the box by `shopRoom()`. Then cut-outs with alpha: furniture 2 m in, displays .45 m in, shutters, bills; in the last 512 rows the street that the glass mirrors (left half) and four more displays. Colour is stored as c / (1 + .75 c), so that lamps can glow, and multiplied by alpha.
- Made in `work/bake`: `panos.py` (rooms from Poly Haven photographs, brands blurred in `pack.py`), `rooms.py`, `cards.py`, `more.py` (Blender, headless), `prints.mjs` (invented bills and menus), `pack.py` (the sheet; the places on it are repeated in `ROOM`, `MID`, `SHOW`). Credits: `src/facade/shopcredits.js`.
- By day the room is dim and the glass mirrors a real row of the game's own shops (`over()`): `work/strip.mjs` photographs it square on, 42 x 10 m, day in the colours and what is lit at night in the alpha, which is not multiplied in. Take it again if the shops change much. At night the room glows, two in five shops that are not cafes stand dark or lit only in the window, a few have the shutter down.
- The same picture serves many shops, so they are told apart in the shader: dummies wear other colours (`dyed()`), some pubs have etched glass, some cafes a net on a rod, some offices blinds, and about one shop in twenty stands empty behind whitewash with a To Let bill (`SHOW.vacant`).
- Lettering (`BOARD`): painted, cut letters with a thickness, gilded, lit from behind, a glowing box, a glass tube; two kinds come with a row of `fascialamp`s. The kind travels to the mouldings as `index + 1024 * kind`.
