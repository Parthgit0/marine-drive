# Marine Drive

`marine.html` is a race against four rivals through Mumbai traffic, 3.27 km from Nariman Point to Chowpatty. The line of the road, the signals and the outlines of the landmarks are OpenStreetMap's (credited on the page, as its licence asks); widths and buildings are by eye.

    npm run marine          play it at http://localhost:5201/marine.html
    npm run marine:build    a finished site in dist-marine/, for any static host
    npm run marine:test     needs `npm run marine` in another window; add ride, lines, race, look or pace for one part; all but pace may run side by side. Pictures go to work/marine/

| File in `src/marine/` | What it does |
|---|---|
| `route.js` | The line of the road, its widths, lanes, signals and stops |
| `crossing.js` | Red lights: people on the zebra, cars turning in from the side street. No drawing |
| `traffic.js` | How everybody drives. No drawing, so it also runs in Node |
| `rules.js` | Speed, boost, slipstream, close passes, crashes (`CRUISE`, `PUSH`, `CLOSE`). The player and every rival use this one copy |
| `rivals.js` | The four rivals: how they choose a line, and what sets them apart (`RIDERS`). No drawing, so it runs in Node |
| `ride.js` | The rules applied to the player's bike |
| `racers.js` | The road bikes, the rivals and the player in race kit |
| `models.js` | Replaces `src/models/index.js`: London vehicles repainted for Mumbai, and the people on the wall |
| `storm.js` | Monsoon: where the puddles are, and when a wave crosses the road. No drawing |
| `rush.js`, `signs.js` | Streaks while boosting; made-up shop signs |
| `sea.js` | The bay: swell, foam, waves breaking on the wall, lights on the water, boats, gulls |
| `town.js`, `green.js` | Road, tetrapods, houses (`KINDS`), lamps, skyline; palms and hedge |
| `landmarks.js` | The tower at the start, stadium, gymkhanas, flyover, Chowpatty |
| `walkers.js` | Everybody on foot: the zebras, and the evening crowd on the promenade, under the houses and on the beach. Where somebody is follows from the time alone; the nearest 110 (40 on a phone) are drawn |
| `walls.js` | How walls look (windows with depth, curtains, rooms, stains) and the shapes of the far towers |
| `sound.js`, `hud.js`, `main.js`, `credits.js` | Sound, display, stages, credits |

Traffic runs in four streams on three painted lanes. With three, there was a safe corridor between the lanes, and holding one line beat weaving. `marine:test ride` checks that this stays fixed.

`src/marine/` borrows `net.js` and `style.css` from `src/alpine/`. Shared London files changed: `_car.js` (`TOWN`), `modern_bus.js` (exports `ROUTES`).

Rivals never go faster than the player can and get no help for being behind. To make one harder or easier, change `legs`, `burst`, `look` or `miss` in `RIDERS`; `marine:test race` prints ten races.

From behind, the player is the model in `racers.js` on drop bars. Through the rider's eyes the bike has swept bars, because the hands borrowed from London were sculpted for those.

Two places are moved so that a rider can see them: the tower stands about 100 m up the road from its real spot, and there is a gap in the houses in front of the stadium.

Nobody has to stop at a red light. Going through while people or a turning car are in the way, and touching nobody, pays boost and points (`dare` in `rules.js`); the rivals run the same risk.

Three rides share the road: `MODES` in `main.js` sets the light, how many cars there are, how fast they go and how hard the rivals ride. Best results are kept for each.

A pass is judged by the real width of the bike: any gap scores, brushing a side costs 7% of the speed, riding into the back of something is a crash. `marine:test race` checks this.

Shared London file changed for the blur at the edges: `src/light/finish.js` (`rush`, 0 unless set).

The menu offers a race or a free ride (`compete` in `main.js`): the same road and traffic, without rivals, clock or records.

P or Esc pauses, and so does leaving the window (`pause` in `main.js`).

On a phone the bike pedals by itself, any finger on the picture steers wherever it lands, and Boost and Brake are buttons. `node tools/marine-touch.mjs` plays it with fingers.
