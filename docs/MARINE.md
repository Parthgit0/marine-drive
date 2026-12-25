# Marine Drive

`marine.html` is a one-kilometre test of a game about threading Mumbai traffic. The road's curve and widths are estimates, the buildings are invented.

    npm run marine          play it at http://localhost:5201/marine.html
    npm run marine:build    a finished site in dist-marine/, for any static host
    npm run marine:test     needs `npm run marine` in another window; add ride, look or pace for one part. Pictures go to work/marine/

| File in `src/marine/` | What it does |
|---|---|
| `route.js` | The line of the road, its widths, lanes, signals and stops |
| `traffic.js` | How everybody drives. No drawing, so it also runs in Node |
| `ride.js` | The game: close passes, slipstream, boost, crashes (`CRUISE`, `PUSH`, `CLOSE`) |
| `models.js` | Replaces `src/models/index.js`: London vehicles repainted for Mumbai, and the people on the wall |
| `town.js`, `green.js` | Road, sea, tetrapods, houses, lamps, skyline; palms and hedge |
| `sound.js`, `hud.js`, `main.js`, `credits.js` | Sound, display, stages, credits |

Traffic runs in four streams on three painted lanes. With three, there was a safe corridor between the lanes, and holding one line beat weaving. `marine:test ride` checks that this stays fixed.

`src/marine/` borrows `net.js` and `style.css` from `src/alpine/`. Shared London files changed: `_car.js` (`TOWN`), `modern_bus.js` (exports `ROUTES`).
