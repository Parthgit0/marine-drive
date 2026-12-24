// Cooks the sounds away from the game, on a thread of its own, and hands them over one by one.
import { cook } from './cook.js';
const bank = new Proxy({}, { set(_, name, q) { postMessage([name, q], q.ch.map(d => d.buffer)); return true; }, get: () => undefined });
cook(bank, async () => { }, () => 1e9).then(() => postMessage(null));
