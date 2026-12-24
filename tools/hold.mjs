// For now, phones get this page in place of the game, which needs more memory than they have. It runs before anything heavy is fetched.
// Add ?ride to the address to load the game on a phone anyway. To take it down, remove HOLD from vite.config.js.
import { HOST } from '../src/host.js';
const CSS = `.hold { position: fixed; inset: 0; overflow: auto; display: flex; flex-direction: column; background: var(--red); pointer-events: auto; -webkit-text-size-adjust: 100% }
.hold > img { width: 100%; flex: 1 1 40%; min-height: 160px; object-fit: cover; object-position: 36% 50%; display: block }
.hold > div { flex: none; box-sizing: border-box; padding: 26px 24px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: flex-start }
.hold h1 { font: 700 34px/1 'Archivo Narrow', 'Arial Narrow', sans-serif; margin: 0; background: var(--paper); color: #101010; border: 3px solid #101010; outline: 4px solid var(--paper); margin: 4px; padding: .24em .4em .2em; text-transform: uppercase }
.hold h2 { font-size: 22px; line-height: 1.25; font-weight: 700; margin: 20px 0 0 } .hold p { margin: 6px 0 0; font-size: 17px; line-height: 1.4 }
.hold button { font: 600 17px/1 Cabin, sans-serif; width: 100%; min-height: 52px; margin: 20px 0 0; border: 0; border-radius: 26px; background: var(--paper); color: #101010 } .hold button:active { background: #fff }
.hold output { font-size: 17px; font-weight: 600; margin-top: 12px; word-break: break-all; -webkit-user-select: text; user-select: text } .hold output:empty { display: none }
.hold .host { position: static; transform: none; align-self: center; margin-top: 20px }
#ui:not(:has(.load:not(.off))) .hold .host span { display: block } #ui:not(:has(.load:not(.off))) .hold .host i { display: block } #ui:not(:has(.load:not(.off))) .hold .host b { display: inline; width: auto; font-size: 14px; white-space: nowrap }
@media (orientation: landscape) { .hold { flex-direction: row } .hold > img { width: auto; height: 100%; min-height: 0; flex: 1 1 45% ; min-width: 0 } .hold > div { flex: 1 1 55%; min-height: 100%; height: max-content; justify-content: center; padding: 16px calc(24px + env(safe-area-inset-right)) 16px 24px } .hold h1 { font-size: 26px } .hold h2 { font-size: 19px; margin-top: 12px } .hold p { font-size: 15px } .hold button { min-height: 46px; margin-top: 12px } .hold .host { margin-top: 12px } }`;
const HTML = `<img src="./share.jpg" alt="A cyclist in a yellow jacket and a black cab on Tower Bridge at sunset"><div><h1>Boris Bikes</h1><h2>Best on a laptop for now</h2><p>The phone version is coming soon. Copy the link and open it on a computer to ride.</p><button type="button">Copy the link</button><output></output><a class="host" href="${HOST.url.replaceAll('&', '&amp;')}" target="_blank" rel="noopener">${HOST.html}</a></div>`;
/** Shows the page on a phone (a touch screen with a short side under 600 px), then stops the start-up it sits in. */
export const HOLD = `if (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600 && !/[?&]ride\\b/.test(location.search)) {
    document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(CSS)} }));
    const m = Object.assign(document.createElement('main'), { className: 'hold', innerHTML: ${JSON.stringify(HTML)} }), b = m.querySelector('button'), link = location.origin + location.pathname;
    b.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(link); } catch { const t = Object.assign(document.createElement('textarea'), { value: link, readOnly: true }); m.append(t); t.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove(); }
      b.textContent = ok ? 'Copied' : 'Copy the link'; m.querySelector('output').textContent = ok ? '' : link; if (ok) setTimeout(() => { b.textContent = 'Copy the link'; }, 2500); };
    document.querySelector('#ui').replaceChildren(m); return; }`;
