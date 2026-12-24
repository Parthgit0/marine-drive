# Roads, pavements and water

`src/ground.js` cuts the map into road, paving, grass and river walls. `src/road/` makes them look like London. `main.js` calls `dressRoads()` once at load; it leaves everything on `ground.road`.

| File | What it does |
| --- | --- |
| `road/index.js` | `dressRoads(ground, ...)`: puts the parts together, returns `ground.road` |
| `road/map.js` | `styles()` picks paving, road and age for every street. `RoadMap` draws two pictures from above that follow the rider: which street this is (`tStreet`) and what wears it (`tWear`: kerbs, trees, crossings, drains) |
| `road/stone.js` | bare rock (york, slab, plank), blocks, setts, granite, two kinds of blacktop and dirt, drawn once by the graphics card at load |
| `road/open-plan.js` | decides what stands on open ground; run by `tools/open-bake.mjs` |
| `road/open.js` | turns `public/data/open.json` into lawns, raised beds, trees, seats and lamps while loading |
| `road/shade.js` | the shaders: asphalt, paving, kerbs, paint, decals, rain and its reflections |
| `road/kerb.js` | granite kerbs, and the dropped kerbs at crossings |
| `road/paint.js` | all line markings, worked out from the street graph |
| `road/decals.js` | small flat things: ironwork, words, stains, leaves |
| `road/water.js` | the Thames, lakes, river walls, foam |

`tools/kerb-ease.mjs` has been run over `public/data/ground.json`: where a street changes its width the map made the kerb jump sideways by half a metre to two metres in one step; about 4,800 such steps are now tapers of roughly 1 in 4, in road, paving, kerb and yellow lines alike. Some 1,000 steps are left where the triangles would have folded or something stands beside the kerb. Run it again after `tools/build_map.py`, before the bakes.

Heights are never changed for riding: road is y = 0, paving is y = .12. Camber is shading only.

Slabs are not in the pictures of `stone.js`: `flag()` in `shade.js` lays them one by one, and each takes its own piece of bare rock and its own shade (`shade1()`), so nothing repeats. Change course heights and stone lengths there.

## Open ground

Paving at least 4.4 m from a kerb and 2.4 m from a wall counts as open ground. `open-plan.js` joins it into places, lines each up with the walls round it, and by its size and the houses beside it makes it a green (lawns, paths, loose trees, hedges to the street), a plaza (raised beds, tree grid, benches, lamps, bike stands, tables at shops), a yard (tar), a nook (one tree or bed) or, where no street can see it, only paving. Sights and landmarks keep an empty square with patterned paving. Nothing solid is put near docks, starts, job ends, tube stairs, bus stops, crossings, bells, plaques or footpaths: those are the circles in `taken`.

- After changing the rules, the map, `layout.json` or `green.json`, run `node tools/open-bake.mjs` (2 to 4 minutes). It writes `open.json` (1.8 MB) and stops if packing moved anything by more than 10 cm.
- `index.html?noopen` loads the town without all this, to compare.
- `fields` in the file are areas of one paving with bands or chequers; `RoadMap` draws them into `tStreet` as streets of width 0, and the paving shader reads their pattern. Every texel of a field carries the size of its rectangle, and every texel of a street's round end carries where the street ends, so `street()` cuts them along a clean line and not along the texels. `RoadMap` and `street()` must rank the same way: change both or the borders turn into saw teeth. A place that fills less than a fifth of its rectangle, is under 10 m wide or over 240 m long gets no field.
- Lawns under 50 square metres or thinner than 4 m are left out. Tall trees stand at least 9.9 m apart.
- In `tN` (the noise picture) blue is white noise. Never put it under a narrow `smoothstep`: that gives worm-like specks. Use red or alpha

## Add one kind of decal

1. Make one file, `src/road/decals/<id>.js`, which exports `kind` (or `kinds`, a list).
2. Run `node tools/catalogue.mjs`. It writes `src/road/decals/index.js`; never edit that by hand. Files starting with `_` are helpers and are skipped. The tool also reports on models: lines saying MISSING scan file only mean the raw downloads are not on this machine. Success is the last line, `5 decal files` (one more than before).
3. Look, from the saddle: make the folder `work/v`, then `node work/look.mjs name "lat,lon,yaw,morning,0"` writes `work/v/name0.png`. `yaw` there is in degrees. For kinds you place yourself, `node work/kinds.mjs name "your_kind:3,morning,0"` finds the third one on the map and photographs it.

```js
import { grain } from './_draw.js';
export const kind = {
  id: 'paint_spill', size: [.9, .6],            // metres along, metres across
  rough: .7, metal: 0, order: 1, far: 60,       // order 0 lies lowest, 3 on top; far: metres at which it is dropped
  scatter: { on: 'lane', every: 160, chance: .3, turn: 'any', size: [.6, 1.4] },
  draw(c, w, h, rnd) { c.fillStyle = 'rgba(205,200,188,.8)'; c.beginPath(); c.ellipse(w / 2, h / 2, w * .4, h * .3, .3, 0, 6.3); c.fill(); grain(c, w, h, rnd, 300); },
};
```

`draw` gets a clear 256 x 256 canvas. The top of the picture points along the yaw. Use `rnd()`, never `Math.random`. Leave a clear edge of a few pixels. Its left to right is the width, so on a long thin decal text must be drawn squeezed; `words()` in `_draw.js` does that.

| Field | Meaning |
| --- | --- |
| `relief(c, w, h, rnd)` | optional height picture: black low, white high. `depth` is metres from black to white |
| `paint: true`, `tint` | road paint: only the alpha of the drawing counts, colour is `tint` (0 to 255), and it wears like the lines |
| `tile: [along, across]` | repeat the picture every so many metres, for things laid at different sizes (blistered paving) |
| `scatter.on` | `'lane'`, `'gutter'`, `'paving'` or `'tree'`. Leave `scatter` out if you place it yourself |
| `scatter.every`, `chance` | metres between tries, and how many tries succeed (0 to 1) |
| `scatter.off` | lane: metres from the middle, `[min, max]`. paving: metres in from the kerb line. gutter: metres out from it |
| `scatter.ranks` | lane only: `[low, high]` street rank, 0 trunk to 5 residential, 7 service |
| `scatter.turn: 'any'` | any direction. Otherwise in line with the street, either way round; `keepWay: true` stops the half turn |
| `scatter.size` | `[min, max]` scale |
| `scatter.keep` | metres to stay clear of crossings (default 7) |
| `scatter.count` | tree only: how many round each tree |

## Place one yourself

`ground.road.add(id, x, z, yaw, { y, length, width, tilt, wear, seed })`. `yaw` is a compass bearing in radians (0 north, clockwise). `length` is metres along the yaw and `width` across it; both default to the kind's `size`. `y` is 0 on the road (the default) and .12 on paving. `wear` is 0 fresh to .5 nearly gone. It can be called at any time after load, but each call sets out one 256 m square again (a few milliseconds), so add in one go, not every frame.

A brand new kind made at run time must be added before the pictures are drawn, so use a file instead.

## What it costs

All decals are one draw call, at most 7000 at once. All paint is one material, one mesh per 512 m block, hidden beyond 420 m. Each kind adds 512 KB of graphics memory, so prefer one kind with `size` variation to five near copies.

## For other systems

`ground.road.bays` lists the painted bays `{ e, line, side, width, length, loading }`: `line` runs along the kerb, and the bay is on the road side. `ground.road.crossings` lists the crossings with their street and the kerb point on both sides. Both help to park cars and stand people in the right place.

## Rules the markings follow

The words BUS STOP run along the cage with their tops to the kerb, LOADING ONLY lies outside its bay, and a 20 sits in the middle of a lane, never on a lane line. Streets of setts get no centre line. Dashed cycle lanes appear on some streets of rank 1 to 3 that are wide enough and have no bus lane; the map itself has no cycleway data. Reflections in rain and on the river come from the previous frame, so what is off screen is missing.
