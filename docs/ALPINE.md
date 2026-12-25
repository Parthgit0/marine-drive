# The mountain

`alpine.html` is a second game in this folder: one kilometre of invented alpine road with two hairpins, ridden with London's bike, rider, sky, light and sound.

    npm run alpine          play it at http://localhost:5200/alpine.html
    npm run alpine:build    a finished site in dist-alpine/, for any static host
    npm run alpine:test     needs `npm run alpine` in another window; add ride, look or pace for one part. Pictures go to work/alpine/

| File in `src/alpine/` | What it does |
|---|---|
| `route.js` | The line of the road (`LINE`) and how steep it is (`STEEP`). Everything else follows from these two lists |
| `land.js` | Heights, hillside, peaks, and the materials of ground and road |
| `trees.js` | Spruce, larch, meadow, and where they stand |
| `things.js` | Barriers, signs, arches, hut, rocks, writing on the road |
| `ride.js` | The ground as the bike sees it, slope, and the rider's strength (`STEADY`, `HARD`, `TANK`) |
| `sound.js`, `hud.js`, `main.js` | Sound, display, stages and the clock |
| `net.js` | Asks again when a data file does not arrive |
| `catalogue.js` | Replaces `src/models/index.js`, so that London's models are not loaded |

Shared files changed for it, all without effect in London: `bike.js` (`drive`, `rise`), `feel.js` (`hill`, `spin`), `sky.js` (`y0`), `green/mat.js` (`PAINT`).

Not there yet: a road bike, rain, spectators, other riders.
