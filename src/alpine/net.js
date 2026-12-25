// One lost request must not cost a player the whole mountain: data files are asked for up to four times. Imported before everything else.
const real = self.fetch.bind(self);
self.fetch = async (u, o) => { if (typeof u !== 'string' || !u.includes('/data/')) return real(u, o); for (let i = 0; ; i++) { try { const r = await real(u, o); if (r.status < 500 || i > 2) return r; } catch (e) { if (i > 2) throw e; } await new Promise(d => setTimeout(d, 250 * 2 ** i)); } };
