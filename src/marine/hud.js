// What is written over the picture.
import * as R from './route.js';
export const clock = t => t == null ? '–' : `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
const el = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
export class Hud {
  constructor(root, on) {
    this.root = root; const touch = this.touch = matchMedia('(pointer: coarse)').matches; if (touch) root.classList.add('touch');
    this.menu = el('menu off', `<h1>Marine Drive</h1><p>One kilometre of Mumbai traffic. Pass close to fill your boost, use it, and don’t touch anything.</p><div class="best"></div><button class="go" type="button">Start riding</button>
      <div class="keys">${touch ? 'Hold the right side to pedal, push up to boost. Slide on the left to steer.' : '<span><kbd>W</kbd> pedal</span><span><kbd>Shift</kbd> boost</span><span><kbd>A</kbd> <kbd>D</kbd> steer</span><span><kbd>S</kbd> brake</span><span><kbd>R</kbd> restart</span><span><kbd>V</kbd> view</span><span><kbd>T</kbd> time of day</span>'}</div><button class="credits" type="button">Credits</button>`);
    this.dash = el('dash off', '<div class="speed"><b>0</b><span>km/h</span></div><div class="grade tow"><b></b></div><div class="tank" role="meter" aria-label="Boost"><i></i><span>Boost</span></div>');
    this.top = el('top off', '<div class="time" role="timer">0:00.0</div><div class="leg"></div><div class="way"><i></i></div><div class="pts"><b>0</b> <span>points</span></div>');
    this.note = el('note off', '<b></b><span></span>'); this.note.setAttribute('role', 'status'); this.pop = el('pop off', '<b></b><span></span>'); this.pop.setAttribute('aria-hidden', 'true');
    this.end = el('end off', '<h2></h2><dl></dl><button class="go" type="button">Ride again</button>');
    this.pads = el('pads off', '<button type="button" data-k="brake">Brake</button><button type="button" data-k="view">View</button><button type="button" data-k="restart">Restart</button>');
    this.about = el('about off', '<h2>Credits</h2><p>Built on <a href="https://github.com/terminum-labs/boris-bikes" target="_blank" rel="noopener">Boris Bikes</a> by its authors, MIT licence.</p><div class="list"></div><button type="button">Close</button>');
    root.append(this.menu, this.dash, this.top, this.note, this.pop, this.end, this.pads, this.about); this.last = {}; this.q = s => root.querySelector(s); this.q('.menu .go').onclick = this.q('.end .go').onclick = () => on.start(); this.q('.credits').onclick = () => this.about.classList.remove('off'); this.about.querySelector('button').onclick = () => this.about.classList.add('off');
    for (const b of this.pads.children) { const k = b.dataset.k; b.onpointerdown = e => { e.preventDefault(); k === 'brake' ? on.hold('brake', true) : on.act(k); }; if (k === 'brake') b.onpointerup = b.onpointercancel = b.onpointerleave = () => on.hold('brake', false); }
  }
  set(k, sel, v) { if (this.last[k] === v) return; this.last[k] = v; this.q(sel).textContent = v; }
  tick(b, g, t) { this.set('v', '.speed b', String(Math.round(Math.abs(b.v) * 3.6))); this.set('t', '.time', clock(t)); this.set('s', '.leg', `${Math.max(0, Math.round(R.FINISH - Math.max(0, g.s)))} m to go`); this.set('p', '.pts b', g.points.toLocaleString('en')); this.set('d', '.tow b', g.draft > .3 ? 'Slipstream' : '');
    const w = Math.round(g.boost * 100); if (this.last.w !== w) { this.last.w = w; const i = this.q('.tank i'); i.style.transform = `scaleX(${w / 100})`; this.q('.tank').setAttribute('aria-valuenow', w); } if (this.last.on !== g.on) { this.last.on = g.on; this.dash.classList.toggle('hot', g.on); } this.q('.way i').style.transform = `scaleX(${Math.max(0, Math.min(1, g.s / R.FINISH))})`; }
  shout(kind, text, sub) { const e = this.pop; e.className = 'pop ' + kind; e.querySelector('b').textContent = text; e.querySelector('span').textContent = sub || ''; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(this.tp); this.tp = setTimeout(() => e.classList.add('off'), 850); }
  say(title, text = '', ms = 4000) { this.note.querySelector('b').textContent = title; this.note.querySelector('span').textContent = text; this.note.classList.remove('off'); clearTimeout(this.tm); if (ms) this.tm = setTimeout(() => this.note.classList.add('off'), ms); }
  best(b) { this.q('.best').textContent = b.time ? `Your best: ${clock(b.time)} and ${b.points.toLocaleString('en')} points` : ''; }
  result(title, rows) { this.end.querySelector('h2').textContent = title; const d = this.end.querySelector('dl'); d.replaceChildren(...rows.flatMap(([k, v]) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; return [a, b]; })); this.note.classList.add('off'); this.end.classList.remove('off'); this.end.querySelector('button').focus(); }
  riding(on) { for (const e of [this.dash, this.top]) e.classList.toggle('off', !on); this.pads.classList.toggle('off', !on || !this.touch); this.menu.classList.toggle('off', on); if (on) this.end.classList.add('off'); }
  progress(f, text) { const l = this.root.querySelector('.load'); if (!l) return; l.querySelector('i').style.width = f * 100 + '%'; l.querySelector('p').textContent = text; if (f >= 1) { l.classList.add('off'); setTimeout(() => l.remove(), 700); } }
}
