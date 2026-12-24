# London to the horizon

Everything outside the ride area: Greater London to about 16 km, then open country and low hills to 60 km. Seen from the air, from the map view (M), and at the ends of streets near the rim.

**Files.** `src/horizon.js` draws. `src/horizon-worker.js` lays everything out beside the game. `src/horizon-marks.js` holds landmarks that boxes cannot say (Battersea, the dome, Wembley, stadiums, masts, suspension bridges) and the red lights on towers. Data: `public/data/hz-near.json` (buildings and trees to 3 km, and east to Greenwich), `hz-far.json` (buildings beyond), `hz-map.json` (roads, railways, parks, water, hills).

**Make the data again** (needs an OpenStreetMap extract of London; the second step takes 5 minutes, more on a busy machine):

    python -I tools/horizon_extract.py london.osm.pbf cache.pkl
    python -I tools/horizon.py cache.pkl public/data        # add: map | boxes | trees, for one part only

Buildings become turned boxes with a height and a kind; rows of like houses join. Missing heights are guessed from neighbours and kind. Hill heights are set by hand (SPOTS in horizon.py) on a 400 m grid. Side streets in suburbs with no mapped houses get invented rows in the worker.

**Look at it.** `node tools/aerial.mjs <tag> [view ...] [--time day|golden|night] [--cam "lat,lon,height,bearing,pitch,fov"]` takes 8 fixed views at 3 hours into `work/aerial/<tag>/`.

**Using it in a film.** `const H = LDN.scene.userData.horizon`

- `H.hurry = true; await H.loaded` before the first frame: loads at once instead of in 4 ms slices.
- `H.clouds` 0 to 1: strength of cloud shadows by day (.62). `H.spill`: lamplight on the fronts of streets at night from the air (.25).
- `H.lift`: exposure factor for the air, already used by `src/main.js`.
- `H.update(camera)` runs once a frame after `sky.follow`. All is driven by the camera's height: under 20 m only tall towers and landmarks, plus nearby pieces within 700 m of the rim; from 25 to 140 m the haze, sun balance and lamps blend in.

**Things on the roofs of the ride area.** `furnish()` in `src/buildings.js` sets out parapet copings, chimney pots, plant screens, air handlers, stair heads, tanks, rooflights, terraces, panels, green roofs, set-back storeys and dormers as plain numbers (`scene.userData.roofs`, 512 m tiles, biggest first). Here they become instanced boxes, kinds 9 to 20 of the roof material, uploaded with the other tiles and drawn only above 20 m: they cost nothing on the street. What a flat roof is covered with is drawn by the roof part of `src/facade/shader.js`.

**How it stays cheap.** One worker builds; the game only uploads, 4 ms a frame, and shows each piece once with nothing in it so that it is on the graphics card before it is needed. Roofs are instanced boxes in tiles, biggest first, so far tiles draw only the start of their list. Ground colour comes from two maps: 3 m a dot near by, 9 m beyond. One 4096 shadow picture serves the whole ring and is taken again only when the sun moves.

**Shared parts it touches.** Three's shader pieces for fog and lights get cloud shadows, blue haze and night spill (all off at street level). Changing that text makes every shader in the game compile afresh: about a minute, once. Above 60 m `reach()` widens the game's directional sun shadow; it leaves any other kind of sun alone. `balance()` moves some light from sky to sun by day, `dusk()` tints the haze at night; both start from whatever the sky last set.

**When a landmark moves or grows,** change its place in `horizon-marks.js` and the list of cut boxes near the top of `run()` in the worker.
