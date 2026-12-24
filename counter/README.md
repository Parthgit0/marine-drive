# Visitor counter

A small service that counts visits to the game. It keeps one number for each day, event and kind of device, and nothing about anybody: no cookies, no addresses, no log of visits.

- `server.mjs` takes the counts (`POST /count`) and shows the figures (`GET /`, any user name, the password in `STATS_PASSWORD`)
- `page.mjs` draws the figures
- `tools/count.mjs` in the main folder is the part that runs in the game's page. It is only built in when `COUNT_URL` is set to the full address of `/count`

It needs `DATABASE_URL` (Postgres) and `STATS_PASSWORD`. `ORIGINS` lists the addresses it accepts counts from, separated by commas; set it to your own. The table makes itself. Health path: `/healthz`.

Test it with an empty test database: `DATABASE_URL=postgres://... node test.mjs`.

Counts can be faked by somebody who sets out to do it, so read them as a good estimate.
