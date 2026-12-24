// Tells our own counter (counter/) that somebody opened the page, and later that they are riding. No cookies, nothing about the person: only "visit" or "ride", computer or phone, and the seconds it took.
// It is left out unless COUNT_URL is set when building (such as https://counter.example.com/count). It runs in the built copy only, never on localhost, and never for robot browsers. If the counter is down, the game does not notice.
export const AT = (process.env.COUNT_URL || '').trim();
if (AT && !/^https:\/\/[\w.:-]+\/[\w./-]*$/.test(AT)) throw new Error('COUNT_URL is not a full https address ending in a path: ' + AT);
/** Defines COUNT('visit' | 'ride') and counts the visit. A reload is not a new visit. A ride opened in a background tab is counted without its time, which would only say how long the tab was left. */
export const COUNT = !AT ? '' : `const phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600, again = performance.getEntriesByType('navigation')[0]?.type !== 'navigate';
  let seen = !document.hidden; document.addEventListener('visibilitychange', () => { seen = false; });
  self.COUNT = e => { try { if (again || navigator.webdriver || /^(localhost|127\\.|\\[::1])/.test(location.hostname)) return;
    fetch('${AT}', { method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true, body: JSON.stringify({ e, d: phone ? 'phone' : 'computer', s: e === 'ride' && seen ? +(performance.now() / 1000).toFixed(1) : undefined }) }).catch(() => {}); } catch {} };
  self.COUNT('visit');`;
