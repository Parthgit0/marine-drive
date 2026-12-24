// Counts visits to the game: daily totals and nothing else. No cookies, no addresses, nothing about a person is stored or logged.
//   POST /count   {"e":"visit"|"ride","d":"computer"|"phone","s":seconds from opening the page to riding}
//   GET  /        the figures, behind the password in STATS_PASSWORD (any user name)
//   GET  /healthz answers without touching the database
import http from 'node:http'; import { createHash, timingSafeEqual } from 'node:crypto'; import { sql } from './db.mjs'; import { page } from './page.mjs';
const { PORT = 8080 } = process.env, STATS_PASSWORD = process.env.STATS_PASSWORD || ''; // without a password it still counts, but shows the figures to nobody
const FROM = new Set((process.env.ORIGINS || 'https://borisbikes.terminum.ai').split(',').map(s => s.trim()));
/** Loading times are kept as a count for each of these steps (seconds, the lower end). */
export const STEPS = [0, 10, 15, 20, 30, 60, 120];

let made; const ready = () => made ??= sql`create table if not exists tally (day date not null, what text not null, device text not null, n bigint not null default 0, primary key (day, what, device))`.catch(e => { made = null; throw e; });

/** What a message adds to the day's totals, or null if it is not one of ours. */
export function read(text) {
  let m; try { m = JSON.parse(text); } catch { return null; }
  if (!m || !['visit', 'ride'].includes(m.e) || !['computer', 'phone'].includes(m.d)) return null;
  const L = [m.e]; if (m.e === 'ride' && Number.isFinite(m.s) && m.s > 0 && m.s < 3600) L.push('load:' + STEPS.findLast(s => m.s >= s)); return { L, d: m.d };
}
async function add({ L, d }) { await ready(); await sql`insert into tally ${sql(L.map(what => ({ day: today(), what, device: d, n: 1 })))} on conflict (day, what, device) do update set n = tally.n + 1`; }
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date());

let room = 300, at = Date.now(); const spare = () => { const t = Date.now(); room = Math.min(300, room + (t - at) * .05); at = t; return room >= 1 && (room--, true); }; // at most 50 a second for long, so that nobody can flood the database
const hash = s => createHash('sha256').update(s).digest(), may = h => { const [k, v] = (h || '').split(' '); if (!STATS_PASSWORD || k !== 'Basic' || !v) return false; const s = Buffer.from(v, 'base64').toString(); return timingSafeEqual(hash(s.slice(s.indexOf(':') + 1)), hash(STATS_PASSWORD)); };
const body = q => new Promise((ok, no) => { let s = ''; q.setEncoding('utf8'); q.on('data', c => { s += c; if (s.length > 200) { no(new Error('too long')); q.destroy(); } }); q.on('end', () => ok(s)); q.on('error', no); });

let said = 0; const grumble = (path, e) => { if (Date.now() - said > 60000) { said = Date.now(); console.error(path, e.code || e.message); } }; // once a minute is enough to see that something is wrong

export const server = http.createServer(async (q, r) => {
  const say = (code, text = '', head = {}) => { r.writeHead(code, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...head }); r.end(q.method === 'HEAD' ? '' : text); }, path = q.url.split('?')[0], get = q.method === 'GET' || q.method === 'HEAD';
  try {
    if (get && path === '/healthz') return say(200, 'ok');
    if (path === '/count') {
      if (q.method !== 'POST') return say(405, '', { allow: 'POST' }); if (!FROM.has(q.headers.origin)) return say(403);
      const m = read(await body(q)); if (!m) return say(400); if (!spare()) return say(429); if (!sql) return say(503); await add(m); return say(204);
    }
    if (get && path === '/') {
      if (!STATS_PASSWORD) return say(503, 'Set STATS_PASSWORD to see the figures.'); if (!may(q.headers.authorization)) return say(401, 'Password needed.', { 'www-authenticate': 'Basic realm="Boris Bikes visitors", charset="UTF-8"' });
      await ready(); const rows = await sql`select to_char(day, 'YYYY-MM-DD') as day, what, device, n::float8 as n from tally order by day`;
      return say(200, page(rows, today(), STEPS), { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" });
    }
    say(404, 'Not found');
  } catch (e) { grumble(path, e); if (!r.headersSent && !r.destroyed) say(500); }
});
server.requestTimeout = 10000; server.listen(+PORT, () => console.log('counting on ' + PORT + (sql ? '' : ', but DATABASE_URL is missing')));
process.on('SIGTERM', () => server.close(async () => { await sql?.end({ timeout: 3 }); process.exit(0); }));
