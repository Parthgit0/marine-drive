# How to put one more thing on every London street

One object is **one file**: `src/models/<id>.js`. It holds the model (see `docs/MODELS.md`) and, in `meta.place`, the rule that says where it belongs. The game does the rest: `tools/bake.mjs` works out every place once, `src/props.js` loads the answer, `src/still.js` draws the copies near you.

```js
// src/models/cone.js : a traffic cone somebody forgot
export const meta = {
  id: 'cone', name: 'Traffic cone', kind: 'street',
  about: 'Under 180 characters, true, and the sort of thing a dry Londoner would say.',
  place: { at: 'kerb', every: 80, chance: .2, districts: { city: 1.4, west: .5, '*': 1 }, size: [.4, .4], tall: .75,
           out: .3, walk: 1.2, group: [1, 3], gap: .5, face: 'other', apart: 25, solid: .18, near: 16, far: 80, maxNear: 8, maxFar: 30 },
};
export function build(k, detail) { return { parts: { matte: [k.cyl(.03, .15, .7, 0xe5501c, detail ? 6 : 16, 0, .38), k.box(.4, .04, .4, 0x1b1c1e, 0, .02)] } }; }
```

```
node tools/shoot.mjs cone        the model by itself
node tools/placed.mjs cone       four pictures of it in the town: work/placed/cone.png. Works straight away, no baking.
node tools/placed.mjs cone --fresh     the same after you changed meta.place. Also --time golden|night, --rain, --away 9 --up 1 for tall things
```

**Do not run the catalogue or the bake when many people work at once.** Both write shared files. Whoever joins the work runs, once: `node tools/catalogue.mjs && node tools/bake.mjs`. Until then your model simply does not appear outside `placed.mjs`.

## The rule: every field of meta.place

| field | meaning | if left out |
|---|---|---|
| `at` | what kind of spot (table below) | `'kerb'` |
| `size` | `[along the kerb, away from the kerb]` in metres: the ground it covers. A model that faces along the street (`face: 'along'` or `'traffic'`) is turned, so give the size **as it stands**, not as modelled | `[.6, .6]` |
| `tall` | height in metres. Anything over 1.9 stays 95 m away from the 40 sights, so that it is never in a famous view | 1 |
| `every` | metres between tries (kerb, park, river, road) | 40 |
| `chance` | 0 to 1: how many of the tries succeed | 1 |
| `districts` | multiplies `chance`. Keys: a part of town (`west soho legal city east south westminster`), a district by name (`'Mayfair'`), or `'*'` for the rest. If you give `districts` without `'*'`, places not listed get none | everywhere the same |
| `streets` | any of `main` (A and B roads), `high` (busy through streets), `side` (ordinary), `mews`, `lane` (service roads) | main, high, side |
| `by` | only in front of these buildings: `home shop pub office` | any |
| `out` | metres from the kerb (or the wall) to the middle of the object | just clear of the edge |
| `walk` | metres of pavement that must stay free beside it | 1.5 |
| `clear` | extra gap to other things | .12 |
| `apart` | least distance to the next one of its own kind | none |
| `group`, `gap` | `[least, most]` in a row, and the gap between | one |
| `jitter`, `turn` | untidiness: metres in and out, radians of twist | 0 |
| `face` | where the front (-z) looks: `road`, `wall`, `along`, `traffic` (towards oncoming drivers), `other` (anywhere) | `road` |
| `solid` | the bike bumps into it: `true`, a radius, or `0` for soft things. Long things get a row of posts; things over .9 m deep also turn walkers aside | true |
| `flat` | lies on the ground: needs no free space, may lie under other things | |
| `up` | mounted on a wall: height in metres or `[low, high]`. The origin of the model is where it is fixed | |
| `rail` | only at houses with railings (they stand 1.05 m out from the wall) | |
| `middle` | wall, home, office: at the middle of a bay instead of between the windows | |
| `high`, `fit` | `at: 'front'`: only on buildings `[low, high]` metres tall; stretch a model `fit` metres tall to the roof | |
| `max` | most copies in the whole town (then the luckiest, evenly spread) | 1600 |
| `order` | who chooses first: low numbers get the good spots. Big things 10 to 30, small 60 to 90 | 50 |
| `near`, `far` | metres at which the full model turns into the `detail 1` version, and at which that disappears | 18, 90 |
| `maxNear`, `maxFar` | most copies drawn of each. `maxFar: 0` means there is no far version | 14, 90 |
| `shadow`, `farShadow` | `false`: throws no shadow close by; `true`: also far off | yes, no |
| `colors` | a list; each copy gets one for its `tint` parts | |
| `dull` | the `tint` parts look like plastic or wood, not car paint | |
| `scale` | `[least, most]` | |
| `moves` | the model has `animate`: it uses the slower, moving kind of crowd. Prefer movement in a shader (see `wall_flag.js`) | |

| `at` | where |
|---|---|
| `kerb` | on the pavement along the kerb, both sides |
| `junction` | on the pavement, 3 to 6 m back from a junction |
| `wall`, `home`, `shop`, `pub`, `office` | against a wall. `wall`, `home`, `office` stand between two windows or doors; `shop`, `pub` before the shop window |
| `front` | against a whole house front, in as many modules side by side as fit (scaffolding, hoardings); one only, if `up` is set |
| `beside` | next to something: `of: 'station' busstop lamp bin phone signal post bench tree dock crossing rank cafe pub market`, or the id of another placed model with a lower `order`; a list is fine. `off`: metres along the kerb, `within`: up to so many more, `both`: both sides |
| `park` | on the grass beside a path |
| `river` | along the river wall |
| `road` | on the road itself: `across: [from, to]` as shares of the width (-.5 left kerb, .5 right kerb). Only `flat` things: nothing solid may stand in the lane |
| `bay` | instead of a car in a residents' bay |

What you need not think about: nothing is ever put on a road (except `road`, `bay`), in a doorway, on a crossing (or its dropped kerb), at a dock, in a wall, in a railing or on top of another object. If you get few places, `placed.mjs` prints how many: relax `walk`, `chance` or `apart` first.

## What a good object costs
Up to 6,000 triangles near and a tenth of that far; two or three draws (slots `stone plain brick roof paint metal gold matte cloth` are joined into one; `tint`, `glass`, `glow` and each decal are one more each). Copies behind the rider are not drawn. Thirty kinds of object at three draws each, near and far, is about 180 draws in all, so spend them well: lettering on something seen at 15 m is worth a draw, a badge is not. Textures of 512 or less. Everything is made while the game loads: keep `build` under 20 ms.

## Clutter
`src/clutter/` holds some thirty kinds of small untidy thing, each in two to nine versions: racks of unlike bicycles, hire bikes (some fallen over), sacks and cardboard, trade bins, cafe and pub tables, kegs, crates, roll cages, works barriers, cones, bent bollards, guard rail, sign posts, pay machines, agents' boards, alarm boxes, cables, notices on lamp posts. A kind is `{ id, n, place, build(k, far, version) }`: `place` is the same as `meta.place` above, plus `maxLean`, `same` (neighbours share a version), `rare` ({ version: how often it may appear }), `ends` (walls: only at the two ends of a front, away from the windows) and `posts` (solid only at these distances along the object: `row`, five bollards in one copy). Not in the album.
All versions of all kinds share three batches (near, far, lettering on one 2048 sheet), so a new kind costs no more draws; use only slots known to `uber()` plus `tint`. `index.js` picks the nearest copies when the rider has gone 5 m or turned. Low quality draws the simple shapes only. The simple shape must keep every big part (basket, panniers, mudguards), or things change as you ride up; lettering stays on out to 2.6 times `near`. Look with `C.level = 0` against `C.level = 2` from one spot. `max` in `place` is multiplied by 1.32 and is what limits most kinds: each copy costs about 9 bytes in `layout.json`.
`age.js` is `uber()` with dirt, rain runs, faded paint and rust, different on every copy; `weather(fleet)` gives it to anything that stands still. Old posts and boxes lean a little: `LEAN` in `props.js`.
Nothing solid is placed where it would catch a bicycle in its lane (`inLane`) or on the way from the street to a dock. After changes: `node tools/bake.mjs`, then the `docks`, `lanes` and `starts` tests.

## Parked cars
Rows live in `layout.json` as `[street, side, from, to, kind]` in metres along the street (`p` bay, `t` taxi rank, `m` motorcycles, `v` van on double yellows with its hazard lights going, `y` in a mews). `src/parking.js` fills them, always the same way, takes the double yellow lines out from under them and paints the bays.
A row takes 2.1 m of road. A narrow one-way street that an errand in src/jobs.js leads the wrong way up stays free of cars, so rider and oncoming traffic can pass. One-way streets under 4.9 m wide and two-way streets under 6.4 m have none; up to 7.4 m (one-way) and 8.8 m (two-way) they have one side only, except quiet residential streets of 6.9 m and more, some of which have both, as in life. Those have a 2.7 m lane down the middle, so through traffic keeps away from them. None on A and B roads, near crossings (9 m; 15 m at zebras), signals (11), bus stops (17), docks (8.5), junctions, sights, and where a job starts or ends.
`streets.parking.lane(e, s, dir)` is where to ride; `.drive(...)` is where cars go; `.room(e, s)` is the free road left and right of the centre line; `.bump(p, r)` keeps a wheel out of a wing.

## What is still missing, most important first
Sizes are width x depth x height in metres. The things already made are `bike_stand railing_bike wheelie_bin bin_bags cabinet feeder_pillar temp_sign a_board scaffold skip wall_flag gutter_litter fallen_leaves steam_vent parked_scooter parked_motorbike`.

1. (made, src/clutter) **Parking sign on a post**: grey post .076 thick, 2.4 to the plate; plate .33 x .45, blue P, "Permit holders only". Kerb, every 25 m beside bays, 45 cm in. Faces the kerb line.
2. (made, src/clutter) **Pay-and-display machine**: .3 x .3 x 1.7, dark blue or black, small solar panel, green P. Kerb by bays, one in 80 m.
3. **Street name plate**: .9 x .02 x .25, white, black capitals, red postcode. On the wall at 2.6 m near corners (it needs the name of the street, so ask for a hook in `props.js`).
4. (made, src/clutter) **Commercial waste bin**, 1100 litres: 1.37 x 1.1 x 1.4, steel or plastic, four castors, sloping lid. Behind shops and pubs, in lanes and mews, against the wall.
5. **Shop awning**: 3 to 5 wide, 1.2 out, 2.5 clear height, striped canvas. On shop fronts, `up`.
6. (made, src/clutter) **Window air-conditioner and flue pipes**: .8 x .3 x .55. Side and back walls, `up: [3, 9]`.
7. (made, src/clutter) **Estate agent's board**: .65 x .05 x .9 on a 3 m post fixed to railings at 45 degrees, TO LET. Homes, one in thirty.
8. **Basement railings with a gate and steps down**: 1 x 1.1. Georgian houses.
9. (made, src/clutter) **Boiler-suited burglar alarm box**: .25 x .08 x .3, white or yellow, `up: [3.2, 4.5]`, shops and homes.
10. **Drainpipe and hopper head**: .11 pipe the height of the house, hopper .3 x .25 x .3. Between houses, `front` with `fit`.
11. (made, src/clutter) **Bollard, plain steel or cast iron, in rows of four to eight**: .15 x 1.0. Corners and narrow pavements.
12. (made, src/clutter) **Guard rail** at junctions: 2.0 x .05 x 1.0 panels, grey steel. Along the kerb at signals.
13. **Traffic island beacon and keep-left bollard**: .3 x .3 x 1.1, lit, white with a blue arrow. Middle of wide roads (needs a new `at`).
14. **Street tree guard and planted pit**: 1.2 x 1.2 x 1.5 steel hoops. `beside` tree.
15. **Planter, wood or black steel**: 1.2 x .5 x .6 with box or lavender. Outside pubs, cafes and offices.
16. **Hanging basket on a bracket**: .45 across, `up: 2.7`. Pubs, thick in summer.
17. **Pub table with two benches**: 1.8 x 1.5 x .75; or a barrel with two stools. Outside pubs.
18. **Dockless hire bikes, badly parked**: 1.75 x .6 x 1.1, two or three, one fallen over. Corners and stations. No brand.
19. **Electric scooters in a painted bay**: 1.2 x .5 x 1.2. City and Westminster corners.
20. **Electric car charger**: .35 x .25 x 1.4 post or a lamp post with a socket, cable to the car. Beside bays.
21. **Free newspaper rack**: .4 x .4 x 1.1 in white or purple steel. Stations.
22. **Market stall frame**, folded and open: 3 x 1.5 x 2.6, green striped cover. `beside` market.
23. **Fruit crates and pallets**: 1.2 x .8 x .15 pallet; crates .6 x .4 x .2. Outside shops, lanes.
24. **Kegs waiting for the dray**: .41 across, .6 tall, steel, six in a stack. Pubs, beside the cellar flap.
25. **Pub cellar flap**: 1.5 x 1.2 flat wooden doors in the pavement. Pubs, `flat`.
26. **Coal-hole covers**: .33 round cast iron, each pattern different. Pavement before Georgian houses, `flat`.
27. **Manhole and utility covers** in the pavement: .6 x .45 to 1.2 x .7. Every 15 m, `flat`.
28. **Pavement lights**: 1.5 x .6 glass blocks in an iron frame, lit at night. Shops and offices, `flat`.
29. **Hoarding round a site**: 2.4 x .1 x 2.4 plywood panels, painted, with a viewing window and permits. `front`.
30. **Pile of paving slabs with orange mesh fence**: 1.2 x .9 x .6; fence 2 x 1. Kerb.
31. **Traffic cones, a stack and strays**: .4 x .4 x .75. Kerb, always one on something it should not be on.
32. **Water-filled barrier**, red and white: 1.0 x .5 x 1.0. Road works.
33. **Portable toilet**: 1.1 x 1.1 x 2.3, blue. Building sites.
34. **Builder's bags of sand and a mixer**: .9 cube white sack; mixer 1.2 x .7 x 1.4. Beside scaffolding or skip.
35. **CCTV camera on a wall or a tall post**: .3 x .4 arm at 4 to 6 m. Junctions in Westminster and the City.
36. **Speed camera, yellow**: .75 x .4 on a 2.5 m post. Main roads, one in a kilometre.
37. **Bus lane and congestion camera sign**: red C in a white ring, .6 across at 2.5 m. Main roads at the edge of the zone.
38. **Tourist map sign**: .7 x .15 x 2.2 slab, dark blue and yellow. Stations, squares, sights nearby (keep `tall` honest).
39. **Finger post**: 2.9 m black post with four arms of .8. Junctions in the West End.
40. **Drinking fountain, granite, Victorian**: 1.2 x .7 x 1.6; and the new blue bottle filler .4 x .4 x 1.5. Parks, squares.
41. **Horse trough**, granite, planted with geraniums: 2.4 x .7 x .8. A dozen in all.
42. **Parcel lockers**: 2.0 x .6 x 2.1, plain yellow or grey. Beside stations and shops.
43. **Defibrillator in an old phone box or on a wall**: .4 x .25 x .5, `up: 1.3`.
44. **Smokers' bin and a doorway mat**: .1 x .1 x .5 wall tube; mat 1.2 x .8. Pubs and offices.
45. **Milk crate and yesterday's papers** at a shop door before it opens: .4 x .35 x .3.
46. **Folded sleeping bag and a paper cup**: handle with respect; a few, in office doorways by the Strand.
47. **Window boxes**: 1.0 x .22 x .3, geraniums and ivy. Homes in Belgravia and Mayfair, `up: [1.2, 5]`, `middle`.
48. **Satellite dishes and aerials**: .6 across; aerial 1.2 tall. Upper walls and chimneys.
49. **Christmas or jubilee bunting** across a street: 8 to 12 m span at 6 m. Soho, Carnaby, three or four streets.
50. **Delivery trolley cage**: .7 x .8 x 1.7 wire, half full. Shops, mornings.
