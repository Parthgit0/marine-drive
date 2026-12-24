# Chelsea, Pimlico and South Kensington: landmark brief
The ride area now also covers 51.4795..51.5035 / -0.1850..-0.1555 and 51.4795..51.4935 / -0.1850..-0.1225. Streets, plain buildings, trees and docks are in. Each builder makes the landmarks named in their task.

1. Read `docs/MODELS.md`, then the top half of `src/kit.js`, then one finished landmark of the same sort: museum or church `src/models/national_gallery.js`, bridge `src/models/westminster_bridge.js`, big block `src/models/tate_modern.js`, shop `src/models/liberty_store.js`, monument `src/models/victoria_memorial.js`.
2. `node tools/find.mjs --site LAT,LON RADIUS` gives real footprints (ids for `replaces`), heights and roads, relative to that point. Use the footprint and true orientation. Building ids are fixed. Many big buildings are mapped in several parts: list every id your model covers, and none it does not. Heights in the map are often missing or wrong for these: use the real ones you are sure of.
3. Write ONLY `src/models/<id>.js` for your ids. Do not edit any other file, `src/models/index.js` included; do not run the catalogue, bake, map or test tools; start no server of your own; stop no process you did not start. Other builders work in this folder at the same time.
4. Look at your work with `node tools/shoot.mjs <id> --site`, plus `--cam` from the real street at rider's eye height (1.6 m), and `--far`, and `--night`. Read the pictures and be a harsh critic. Expect 3 to 5 rounds. Do not run more than one shoot at a time.
5. What a rider sees from the street matters most: the main front, the entrance, the silhouette. Backs may be simple.
6. No downloads. Web search only to check facts and dimensions. No logos; plain lettering of a building's own name is fine where it really is on the building.
7. The road surface of bridges, the river and the parapets of the map already exist (deck level with the streets at y = 0, water at y = -5.2). A bridge model adds towers, chains, arches below, railings and lamps, and must leave the carriageway and footways free. The bike must be able to ride across.
8. Budgets as in MODELS.md. detail 1 must be 10-20% of the triangles and look right from 150 m.

Report briefly: ids, triangles near and far, `replaces`, what you are unsure is true to life, remaining weaknesses.
