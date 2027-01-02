/**
 * Shared parts of the redrawn app windows: icons, pixel portraits, the window
 * frame, and the demo that plays until a visitor takes over.
 * Everything here returns plain HTML, so it also runs at build time.
 */
export const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);

/** Icons on a 12 x 12 grid, as "x y w h" rectangles. */
const I = {
  mail: '0 2 12 1,0 9 12 1,0 2 1 8,11 2 1 8,1 3 1 1,2 4 1 1,3 5 1 1,4 6 4 1,8 5 1 1,9 4 1 1,10 3 1 1',
  person: '4 1 4 4,2 7 8 4,3 6 6 1',
  people: '1 2 3 3,8 2 3 3,0 6 5 4,7 6 5 4,5 4 2 2',
  building: '2 1 7 10,9 5 2 6',
  doc: '2 0 6 1,2 0 1 12,2 11 8 1,9 3 1 9,8 1 1 2,6 1 1 3,6 3 3 1,4 5 4 1,4 7 4 1,4 9 3 1',
  bolt: '6 0 2 3,5 2 2 3,3 4 6 2,5 6 3 2,4 8 2 2,3 10 2 2',
  chat: '1 1 10 1,0 2 1 6,11 2 1 6,1 8 3 1,7 8 4 1,3 9 1 2,4 10 1 1,5 9 2 1,3 4 6 1,3 6 4 1',
  gear: '5 0 2 12,0 5 12 2,2 2 8 8',
  db: '2 0 8 1,1 1 10 2,2 3 8 1,1 4 1 1,10 4 1 1,1 5 10 2,2 7 8 1,1 8 1 1,10 8 1 1,1 9 10 2,2 11 8 1',
  clock: '3 0 6 1,1 1 2 2,9 1 2 2,0 3 1 6,11 3 1 6,1 9 2 2,9 9 2 2,3 11 6 1,5 3 1 4,5 6 4 1',
  check: '10 2 2 2,8 4 2 2,6 6 2 2,4 8 2 2,2 6 2 2,0 4 2 2',
  cross: '1 1 2 2,3 3 2 2,5 5 2 2,7 7 2 2,9 9 2 2,9 1 2 2,7 3 2 2,3 7 2 2,1 9 2 2',
  search: '3 0 4 1,1 1 2 2,7 1 2 2,0 3 1 4,9 3 1 4,1 7 2 2,7 7 2 2,3 9 4 1,9 9 1 1,10 10 2 2',
  route: '0 8 4 4,8 0 4 4,3 6 2 2,5 5 2 2,7 3 1 2',
  star: '5 0 2 3,0 3 12 2,2 5 8 2,3 7 6 1,2 8 3 2,7 8 3 2,1 10 2 2,9 10 2 2',
  pulse: '0 6 3 1,3 4 1 3,4 1 1 4,5 1 1 6,6 7 1 4,7 5 1 4,8 5 1 1,9 6 3 1',
  plus: '5 1 2 10,1 5 10 2', minus: '1 5 10 2',
  focus: '0 0 4 1,0 0 1 4,8 0 4 1,11 0 1 4,0 11 4 1,0 8 1 4,8 11 4 1,11 8 1 4,4 4 4 4',
  retry: '3 0 6 2,1 2 2 7,3 9 6 2,9 7 2 2,9 0 2 5,7 3 4 2',
  stack: '1 1 10 2,1 5 10 2,1 9 10 2',
  coin: '3 0 6 1,1 1 10 1,0 3 12 6,1 2 10 8,3 11 6 1,2 10 8 1',
  shield: '1 0 10 6,2 6 8 2,3 8 6 2,5 10 2 2',
  ship: '5 0 2 4,3 3 6 2,2 5 8 2,0 7 12 2,1 9 10 1,2 10 8 1',
  antenna: '5 4 2 8,3 11 6 1,3 1 1 5,8 1 1 5,1 0 1 7,10 0 1 7',
  down: '5 0 2 4,2 4 8 1,3 5 6 1,4 6 4 1,5 7 2 1,0 10 12 2',
  cut: '0 0 5 5,7 0 5 5,0 7 5 5,7 7 5 5',
  link: '0 4 5 1,0 7 5 1,0 4 1 4,7 4 5 1,7 7 5 1,11 4 1 4,3 5 6 2',
  lock: '3 0 6 1,2 1 2 4,8 1 2 4,1 5 10 7',
  quote: '0 1 5 5,3 6 2 2,1 8 3 2,7 1 5 5,10 6 2 2,8 8 3 2',
  play: '2 0 2 12,4 1 2 10,6 3 2 6,8 5 2 2', pause: '1 0 4 12,7 0 4 12',
  swap: '1 3 9 1,8 1 1 5,9 2 1 3,2 8 9 1,3 6 1 5,2 7 1 3',
  globe: '3 0 6 1,1 1 2 2,9 1 2 2,0 3 1 6,11 3 1 6,1 9 2 2,9 9 2 2,3 11 6 1,1 4 10 1,1 7 10 1,5 1 2 10',
  target: '5 0 2 3,5 9 2 3,0 5 3 2,9 5 3 2,4 4 4 4', flag: '1 0 2 12,3 1 8 6',
  gauge: '3 1 6 1,1 2 2 2,9 2 2 2,0 4 1 5,11 4 1 5,1 9 10 1,5 6 2 2,7 4 1 2,8 3 1 1',
  spark: '5 0 2 12,0 5 12 2,3 3 6 6', layers: '1 0 10 3,0 4 12 3,1 8 10 3', cap: '5 0 2 1,3 1 6 1,0 2 12 3,2 5 8 3,10 5 1 5',
  crown: '0 2 2 8,10 2 2 8,5 1 2 9,2 5 3 5,7 5 3 5,0 10 12 1', hand: '4 0 2 6,2 5 9 3,3 8 7 4',
};
const path = (list) => list.split(',').map((r) => { const [x, y, w, h] = r.split(' '); return `M${x} ${y}h${w}v${h}h-${w}z`; }).join('');
export const icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 12 12" aria-hidden="true"><path d="${path(I[name])}"/></svg>`;
/** The same icon as a group inside a larger drawing, centred on 0, 0. */
export const glyph = (name, size) => `<path d="${path(I[name])}" transform="translate(${-size / 2} ${-size / 2}) scale(${size / 12})"/>`;

/** A pixel portrait on a 14 x 14 grid. The seed picks hair, skin and shirt. */
const SKIN = ['#f3c9a2', '#d99c6c', '#a86b42', '#7b4a2d', '#e8b48a'], HAIR = ['#2a2024', '#5b3423', '#c4763a', '#8d8a90', '#3b2a5e', '#e0a93c'];
const CUT = [
  '3 1 8 3,3 3 1 3,10 3 1 2', '3 0 8 3,2 1 1 8,11 1 1 8,3 3 1 6,10 3 1 6', '4 1 6 1,3 2 8 2', '3 0 8 2,2 1 10 2,2 3 2 2,10 3 2 2',
  '3 1 8 2,9 3 2 2,3 3 1 1', '4 -1 5 2,3 1 8 2,3 3 1 2,10 3 1 2', '2 1 10 3,2 4 2 5,10 4 2 5,1 3 1 4,12 3 1 4',
];
const LOOK = { Asha: 'Asha a', Ines: 'Ines f', Mina: 'Mina j', Luca: 'Luca b' };
export function portrait(seed, shirt = '#3b78de') {
  seed = LOOK[seed] || seed;
  const n = [...String(seed)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), skin = SKIN[n % 5], hair = HAIR[(n >>> 3) % 6], cut = CUT[(n >>> 6) % 7], extra = (n >>> 9) % 4;
  const p = (c, d) => `<path fill="${c}" d="${path(d)}"/>`;
  return p(shirt, '2 11 10 3,1 12 12 2') + p(skin, '6 9 2 3,4 2 6 8,3 5 8 2') + p(hair, cut) + p('#232022', '5 5 1 2,8 5 1 2') + p('#b0503c', '6 8 2 1')
    + (extra === 1 ? p('#fff6e4', '4 5 2 2,8 5 2 2') + p('#232022', '3 4 8 1,5 5 1 2,8 5 1 2') : extra === 2 ? p(hair, '4 8 6 2,6 8 2 1') + p('#b0503c', '6 8 2 1') : '');
}
/** A round portrait badge, centred on 0, 0. */
export const badge = (seed, r, ring) => `<circle r="${r}" fill="${ring}"/><circle r="${r - 3}" fill="#fff6e4"/><g transform="translate(${-r * 0.78} ${-r * 0.86}) scale(${(r * 1.56) / 14})" shape-rendering="crispEdges">${portrait(seed, ring)}</g>`;

/** An old desktop window around an app. */
export const win = (title, colour, inner, cls = '', tag = '') => `<div class="win ${cls}" style="--w:${colour}"><div class="win-bar"><span class="win-t">${title}</span>${tag ? `<span class="win-tag">${tag}</span>` : ''}<i></i><i></i><i></i></div>${inner}</div>`;

/** Select from a parent, with a clear error when the markup changed. */
export const $ = (el, q) => el.querySelector(q);
export const $$ = (el, q) => [...el.querySelectorAll(q)];

/**
 * A demo that plays by itself. `script` is an async function that gets `wait`.
 * It stops as soon as someone touches the app, and starts again only after the
 * app has left the screen and come back.
 */
export function demo(el, env, script) {
  if (env.still) return { stop() {} };
  let run = 0, busy = false, taken = false;
  const wait = (id) => (s) => new Promise((ok, no) => {
    let left = s * 1000, last = performance.now();
    (function tick() { if (id !== run) return no(STOP); const now = performance.now(); if (env.visible(el)) left -= Math.min(200, now - last); last = now; if (left <= 0) ok(); else setTimeout(tick, Math.min(120, Math.max(16, left))); })();
  });
  const start = async () => {
    if (busy || taken) return; busy = true; const id = ++run;
    el.classList.add('is-demo');
    try { for (;;) { await wait(id)(0.2); await script(wait(id)); } } catch (e) { if (e !== STOP) throw e; } finally { busy = false; el.classList.remove('is-demo'); }
  };
  const stop = () => { run++; taken = true; };
  el.addEventListener('pointerdown', stop); el.addEventListener('keydown', stop); el.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) stop(); });
  env.watch(el, (on) => { if (on) { if (!busy) start(); } else taken = false; });
  return { stop };
}
const STOP = Symbol('stop');
/** Type into a field, one letter at a time. */
export async function type(field, text, wait) { field.value = ''; for (const ch of text) { field.value += ch; await wait(0.035); } }
