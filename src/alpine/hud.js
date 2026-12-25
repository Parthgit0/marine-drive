// What is written over the picture.
import * as R from './route.js';
export const clock = t => t == null ? '–' : `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
export class Hud {
  constructor(root, on) {
    this.root = root; const touch = matchMedia('(pointer: coarse)').matches; if (touch) root.classList.add('touch');
    this.menu = el('div', 'menu off', `<h1>Col du Faucon</h1><p>One kilometre up, 7.7% on average, two hairpins. Then turn round and let go of the brakes.</p><div class="best"></div><button class="go" type="button">Start riding</button>
      <div class="keys">${touch ? 'Hold the right side to pedal, push up to sprint. Slide on the left to steer.' : '<span><kbd>W</kbd> pedal</span><span><kbd>Shift</kbd> sprint</span><span><kbd>A</kbd> <kbd>D</kbd> steer</span><span><kbd>S</kbd> brake</span><span><kbd>V</kbd> view</span><span><kbd>E</kbd> turn round</span><span><kbd>T</kbd> time of day</span><span><kbd>R</kbd> restart</span>'}</div><button class="credits" type="button">Credits</button>`);
    this.dash = el('div', 'dash off', `<div class="speed"><b>0</b><span>km/h</span></div><div class="grade"><b>0</b><span>%</span></div><div class="tank" role="meter" aria-label="Energy"><i></i><span>Energy</span></div>`);
    this.top = el('div', 'top off', `<div class="time" role="timer">0:00.0</div><div class="leg"></div><canvas width="640" height="150" aria-hidden="true"></canvas>`);
    this.note = el('div', 'note off', '<b></b><span></span>'); this.note.setAttribute('role', 'status');
    this.pads = el('div', 'pads off', '<button type="button" data-k="brake">Brake</button><button type="button" data-k="view">View</button><button type="button" data-k="turn">Turn</button><button type="button" data-k="restart">Restart</button>');
    this.about = el('div', 'about off', `<h2>Credits</h2><p>Built on <a href="https://github.com/terminum-labs/boris-bikes" target="_blank" rel="noopener">Boris Bikes</a> by its authors, MIT licence. Surface and sky photographs: Poly Haven and ambientCG, CC0. The place is invented.</p><button type="button">Close</button>`);
    root.append(this.menu, this.dash, this.top, this.note, this.pads, this.about); this.q = s => root.querySelector(s); this.q('.go').onclick = () => on.start(); this.q('.credits').onclick = () => this.about.classList.remove('off'); this.about.querySelector('button').onclick = () => this.about.classList.add('off');
    for (const b of this.pads.children) { const k = b.dataset.k; b.onpointerdown = e => { e.preventDefault(); k === 'brake' ? on.hold('brake', true) : on.act(k); }; if (k === 'brake') b.onpointerup = b.onpointercancel = b.onpointerleave = () => on.hold('brake', false); }
    this.touch = touch; this.last = {}; this.g = this.top.querySelector('canvas').getContext('2d'); this.shape();
  }
  shape() { // the climb seen from the side, coloured by steepness
    const c = this.base = document.createElement('canvas'); c.width = 640; c.height = 150; const g = c.getContext('2d'), X = this.X = s => 14 + s / R.FINISH * 612, Y = this.Y = y => 128 - y / R.TOP * 98, col = p => p < .055 ? '#5fae74' : p < .08 ? '#e0b43a' : p < .1 ? '#e07b34' : '#c93a30';
    for (let s = 0; s < R.FINISH; s += 5) { const a = R.at(s), y = Y(a.y); g.fillStyle = col(a.grade); g.fillRect(X(s), y, 612 / R.FINISH * 5 + .6, 140 - y); } g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); for (let s = 0; s <= R.FINISH; s += 5) g.lineTo(X(s), Y(R.at(s).y)); g.stroke();
  }
  set(k, sel, v) { if (this.last[k] === v) return; this.last[k] = v; this.q(sel).textContent = v; }
  tick(b, s, t, leg) {
    this.set('v', '.speed b', String(Math.round(Math.abs(b.v) * 3.6))); const p = Math.round(b.slope * 100); this.set('g', '.grade b', (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p)); this.set('t', '.time', clock(t)); this.set('leg', '.leg', leg);
    const w = Math.round(b.tank * 100); if (this.last.w !== w) { this.last.w = w; const i = this.q('.tank i'); i.style.transform = `scaleX(${w / 100})`; i.className = b.blown || w < 20 ? 'low' : ''; this.q('.tank').setAttribute('aria-valuenow', w); }
    const x = Math.round(this.X(Math.max(0, Math.min(R.FINISH, s)))); if (this.last.x !== x) { this.last.x = x; const g = this.g, y = this.Y(R.at(Math.max(0, Math.min(R.FINISH, s))).y); g.clearRect(0, 0, 640, 150); g.drawImage(this.base, 0, 0); g.fillStyle = '#fff'; g.strokeStyle = '#14202a'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 10, 0, 7); g.stroke(); g.fill(); }
  }
  say(title, text = '', ms = 5000) { this.note.querySelector('b').textContent = title; this.note.querySelector('span').textContent = text; this.note.classList.remove('off'); clearTimeout(this.tm); if (ms) this.tm = setTimeout(() => this.note.classList.add('off'), ms); }
  best(b) { this.q('.best').textContent = b.up || b.down ? `Your best: up ${clock(b.up)}, down ${clock(b.down)}` : ''; }
  riding(on) { for (const e of [this.dash, this.top]) e.classList.toggle('off', !on); this.pads.classList.toggle('off', !on || !this.touch); this.menu.classList.toggle('off', on); }
  progress(f, text) { const l = this.root.querySelector('.load'); if (!l) return; l.querySelector('i').style.width = f * 100 + '%'; l.querySelector('p').textContent = text; if (f >= 1) { l.classList.add('off'); setTimeout(() => l.remove(), 700); } }
}
