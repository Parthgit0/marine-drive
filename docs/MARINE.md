# Marine Drive

`marine.html` is a one-kilometre race against four rivals through Mumbai traffic. The road's curve and widths are estimates, the buildings are invented.

    npm run marine          play it at http://localhost:5201/marine.html
    npm run marine:build    a finished site in dist-marine/, for any static host
    npm run marine:test     needs `npm run marine` in another window; add ride, lines, race, look or pace for one part; all but pace may run side by side. Pictures go to work/marine/

| File in `src/marine/` | What it does |
|---|---|
| `route.js` | The line of the road, its widths, lanes, signals and stops |
| `traffic.js` | How everybody drives. No drawing, so it also runs in Node |
| `rules.js` | Speed, boost, slipstream, close passes, crashes (`CRUISE`, `PUSH`, `CLOSE`). The player and every rival use this one copy |
| `rivals.js` | The four rivals: how they choose a line, and what sets them apart (`RIDERS`). No drawing, so it runs in Node |
| `ride.js` | The rules applied to the player's bike |
| `racers.js` | The road bikes, the rivals and the player in race kit |
| `models.js` | Replaces `src/models/index.js`: London vehicles repainted for Mumbai, and the people on the wall |
| `town.js`, `green.js` | Road, sea, tetrapods, houses, lamps, skyline; palms and hedge |
| `sound.js`, `hud.js`, `main.js`, `credits.js` | Sound, display, stages, credits |

Traffic runs in four streams on three painted lanes. With three, there was a safe corridor between the lanes, and holding one line beat weaving. `marine:test ride` checks that this stays fixed.

`src/marine/` borrows `net.js` and `style.css` from `src/alpine/`. Shared London files changed: `_car.js` (`TOWN`), `modern_bus.js` (exports `ROUTES`).

Rivals never go faster than the player can and get no help for being behind. To make one harder or easier, change `legs`, `burst`, `look` or `miss` in `RIDERS`; `marine:test race` prints ten races.

From behind, the player is the model in `racers.js` on drop bars. Through the rider's eyes the bike has swept bars, because the hands borrowed from London were sculpted for those.
