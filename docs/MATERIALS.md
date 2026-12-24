# Materials

Every model hands back `parts: { slot: [shapes] }`. The slot decides how a shape is drawn; the colour comes from the shape itself (vertex colours). All slots are built once in `src/kit.js` (`materials()`), so a model never makes its own material unless it needs a picture.

## Slots

| slot | use it for | what it does by itself |
|---|---|---|
| `stone` | Portland and Bath stone | courses, a tone per block, rain streaks, soot under ledges |
| `plain` | render, concrete, plaster, smooth stone | stains and streaks, no joints |
| `brick` | brickwork | each brick its own shade, worn pointing |
| `roof` | slate, lead, copper | seams, patina |
| `paint`, `tint` | painted metal or wood; `tint` is multiplied by the colour of each copy | clear coat, slight orange peel, dust near the ground, beads of rain, small chips |
| `metal`, `gold` | bare metal; polished brass, gilding | wear, soft street reflection |
| `matte`, `cloth` | plastic and anything dull; cloth, fur, moss | fine grain; weave |
| `glass`, `window`, `curtain`, `clear` | dark glass; windows lit at night; office towers; see-through glass | street reflection, stronger at a glancing angle |
| `glow`, `signal` | lamps lit at night; lamps lit always | pale lamps become ribbed glass by day |
| `chrome`, `rubber`, `leather`, `flesh`, `timber` | new, optional | mirror finish; dull black with dust; creases and sheen; soft warm shading; grain and chipped edges |

`matte` still works for tyres, skin and wood in the older models. Use the new slots in new ones. In crowds and traffic all of them except `clear`, `tint` and pictures are merged into one material (`uber()`), so a new slot costs no draw call. `FINISH` holds roughness, metalness, glow and the surface class for each slot; the class travels in the fourth number of the vertex attribute `aM`.

Black (`0x000000`) in the `clear` slot does not mean black glass. It means soft shadow, see `contact`.

## Tools in the kit

- `k.reflective(material)` gives any standard or physical material of your own the street reflections (used by the scanned cars). Call it after setting `onBeforeCompile` and `customProgramCacheKey`.
- `k.decal(geo, w, h, draw, { shiny: true })` puts the picture under glass, with street reflections.
- `k.cabin(material, { half, decks, split, full, driver })` turns the clear parts (alpha 0) of a picture on a window into a view into a bus, with seats, passengers, poles and ceiling lights at the right depth. No shapes, one texture for all buses.
- `k.crew(k, { head, low, wheel, coat, hair, hat, lite })` makes a driver or passenger, about 1,800 triangles, about 500 with `lite`. It returns lists for the slots `flesh`, `cloth` and `matte`.
- `k.contact(a, b, edge, strength, y, z)` makes a soft shadow for the ground. Vehicles get one by themselves; a model can set `contact: [a, b, edge, strength]` or `contact: false` in what it returns.
- `streetAt(dt, x, z, S)` runs once a frame (from `bike.js`) and tells the reflections which street we are in: direction, width and height of the houses.
- Far versions of vehicles over about 1,500 triangles are thinned when they are built.

## Example

```js
export function build(k, detail) {
  const parts = { tint: [k.rbox(1.6, .7, 3.8, .12, 0xffffff, 0, .7, 0)], rubber: [], chrome: [], flesh: [], cloth: [], matte: [] };
  for (const s of [-1, 1]) for (const z of [-1.2, 1.2]) parts.rubber.push(k.cyl(.31, .31, .2, 0x1a1a1b, 24, s * .75, .31, z, 0, 0, Math.PI / 2));
  parts.chrome.push(k.box(1.5, .1, .08, 0xd8dcdf, 0, .45, -1.95));
  if (!detail) { const him = k.crew(k, { head: [.36, 1.35, 0], low: .8, wheel: [.36, 1.05, -.42, .15] }); for (const n in him) parts[n].push(...him[n]); }
  return { parts, contact: [.75, 1.8, .4, .9] };
}
```

## How reflections work

There are no cube cameras. A strip picture of London house fronts, drawn at load, is placed on both sides of the current street. For each pixel the shader finds where the reflected ray meets the houses, the sky above the roofs or the road, with the sun and lit windows taken into account. This works for materials with a roughness under about .6.

## Vehicles

- Slot `car` is clear-coat paint for the baked cars. Each item gets its own dust, metal flake and plate number from `coat()` in `src/kit.js`, carried in the last digits of its colour. `aGap` marks the panel gaps.
- Window glass goes into `clear` with the colour `[.0104, op / 20, .0104]`, which means tinted glass of that density. Pure black in `clear` is the soft shadow on the ground.
- Slot `paint` gets a film of road dirt below about 2.6 m on upright sides. Pale lamps below 1.5 m are dimmed by day so that they read as glass, and lit at night.
- Lamps in the small-parts material: a bluish pale colour (blue over red by 12%) is a projector lens, dark and glossy by day; a warm pale colour is ribbed glass. Tinted glass as a hex colour is `0x1a2f1a` (0x2b is clearer, 0x31 darker).
- Black plastic and tyres take much less dust than paint, so that they stay black.
