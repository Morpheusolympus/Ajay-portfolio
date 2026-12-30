/**
 * Lake Tide, redrawn: a globe of ships with an import and export finder beside it.
 * The ships, cargo and companies are invented. The ports are real places.
 */
import { Globe, km } from './globe.js';
import { esc, icon, win, $, $$, demo, type } from './kit.js';

export const PORTS = {
  FJR: { name: 'Fujairah', land: 'UAE', lat: 25.16, lon: 56.37, km: 28 }, RTA: { name: 'Ras Tanura', land: 'Saudi Arabia', lat: 26.64, lon: 50.16, km: 30 },
  MUN: { name: 'Mundra', land: 'India', lat: 22.74, lon: 69.7, km: 26 }, SIK: { name: 'Sikka', land: 'India', lat: 22.46, lon: 69.81, km: 24 }, NSA: { name: 'Mumbai', land: 'India', lat: 18.95, lon: 72.85, km: 28 },
  MAA: { name: 'Chennai', land: 'India', lat: 13.08, lon: 80.3, km: 24 }, RTM: { name: 'Rotterdam', land: 'Netherlands', lat: 51.95, lon: 4.13, km: 32 }, SUZ: { name: 'Suez', land: 'Egypt', lat: 29.93, lon: 32.55, km: 30 }, SIN: { name: 'Singapore', land: 'Singapore', lat: 1.26, lon: 103.82, km: 30 },
};
const P = (k) => [PORTS[k].lat, PORTS[k].lon];
const HORMUZ = [[25.9, 52.5], [25.6, 54.6], [26.5, 56.4], [25.4, 57], [24.4, 59.2]], RED = [[29.9, 32.55], [27.5, 34.2], [20, 38.6], [13.6, 42.7], [12.3, 44.2], [13.2, 51.5]];
const EUROPE = [[51.3, 2.2], [49.8, -2.5], [48.6, -6], [43.4, -10], [36.6, -9.4], [35.9, -5.6], [37.3, 6], [37.4, 11], [35, 18], [32.6, 28], [31.4, 32.4]];
export const LANES = {
  gulf: { from: 'FJR', to: 'MUN', pts: [P('FJR'), [24.6, 58.6], [22.9, 62], [22.2, 67], P('MUN')] },
  crude: { from: 'RTA', to: 'SIK', pts: [P('RTA'), ...HORMUZ, [22.7, 62], [22.1, 67.4], P('SIK')] },
  suez: { from: 'RTM', to: 'NSA', pts: [P('RTM'), ...EUROPE, ...RED, [16.5, 62], P('NSA')] },
  bay: { from: 'SIN', to: 'MAA', pts: [P('SIN'), [2.6, 101.4], [5.8, 97.6], [6.2, 94], [9.5, 87], P('MAA')] },
};
const CARGO = { all: 'All cargo', fuel: 'Crude and fuels', bulk: 'Dry bulk', box: 'Containers', chem: 'Chemicals', food: 'Food and grain' };
const HUE = { fuel: '#f07a16', bulk: '#c9b79c', box: '#4fae5b', chem: '#f291b8', food: '#f7d417' };
const SIZE = { any: ['Any size', 0, 1e9], mid: ['25k to 65k t', 25e3, 65e3], large: ['65k to 125k t', 65e3, 125e3], heavy: ['125k t and up', 125e3, 1e9] };
/** name, class, deadweight, draft now, before, empty and full, cargo, what it holds, lane, where on it, knots */
export const SHIPS = [
  ['Paper Lantern', 'Tanker', 50e3, 11.6, 7.2, 6.2, 12.8, 'fuel', 'Diesel', 'gulf', 0.42, 13.4], ['Quiet Otter', 'Suezmax', 158e3, 16.1, 9.4, 8.6, 17.1, 'fuel', 'Crude oil', 'crude', 0.66, 12.1],
  ['Marmalade', 'Capesize', 176e3, 17.4, 9.9, 9.1, 18.2, 'bulk', 'Iron ore', 'gulf', 0.74, 11.2], ['Blue Teapot', 'Panamax', 78e3, 12.9, 13.1, 7.0, 14.3, 'bulk', 'Coal', 'bay', 0.55, 12.6],
  ['Mango Express', 'Container', 112e3, 13.1, 11.2, 8.4, 15.2, 'box', 'Machinery', 'suez', 0.83, 17.8], ['Night Heron', 'Container', 64e3, 9.2, 12.0, 6.8, 13.4, 'box', 'Electronics', 'suez', 0.62, 16.4],
  ['Copper Kettle', 'Tanker', 46e3, 7.0, 11.8, 6.0, 12.6, 'chem', 'Solvents', 'crude', 0.32, 12.9], ['Small Thunder', 'Panamax', 82e3, 13.6, 7.7, 7.1, 14.5, 'food', 'Wheat', 'suez', 0.7, 12.2],
  ['Lucky Button', 'Tanker', 52e3, 12.4, 6.9, 6.4, 13.1, 'chem', 'Fertiliser', 'gulf', 0.965, 6.1], ['Tangerine Sky', 'Capesize', 181e3, 9.6, 17.9, 9.2, 18.3, 'bulk', 'Bauxite', 'bay', 0.3, 14.0],
  ['Velvet Anchor', 'Container', 98e3, 12.7, 10.8, 8.0, 14.8, 'box', 'Textiles', 'bay', 0.78, 18.1], ['Honest Biscuit', 'Panamax', 74e3, 12.2, 8.1, 6.9, 13.9, 'food', 'Rice', 'suez', 0.93, 12.0],
].map(([name, cls, dwt, draft, prev, empty, full, cargo, item, lane, u, kn]) => ({ name, cls, dwt, draft, prev, empty, full, cargo, item, lane, u, kn, load: load(draft, empty, full) }));

/** How full a ship is, read from how deep she sits. */
export function load(draft, empty, full) { return Math.round(Math.max(0, Math.min(1, (draft - empty) / (full - empty))) * 100); }
/** Is she in a port, on the way in, or out at sea? */
export function zone(la, lo) { let best = null, d = 1e9; for (const k in PORTS) { const x = km([la, lo], P(k)); if (x < d) { d = x; best = k; } } return d < PORTS[best].km ? `In port at ${PORTS[best].name}` : d < PORTS[best].km * 5 ? `Approaching ${PORTS[best].name}` : 'Open sea'; }

const START = () => ({ from: '', to: '', cargo: 'all', size: 'any', min: 0, pick: 'Paper Lantern' });
const match = (s) => SHIPS.filter((v) => (!s.from || LANES[v.lane].from === s.from) && (!s.to || LANES[v.lane].to === s.to) && (s.cargo === 'all' || v.cargo === s.cargo) && v.dwt >= SIZE[s.size][1] && v.dwt < SIZE[s.size][2] && v.load >= s.min);
/** Plain words to filters. */
export function parse(q) {
  const s = { ...START(), pick: '' }, w = q.toLowerCase(), said = [];
  for (const [k, re] of [['bulk', /bulk|ore|coal/], ['fuel', /tanker|crude|fuel|oil/], ['box', /container|box/], ['chem', /chemical|fertili/], ['food', /grain|food|wheat|rice/]]) if (re.test(w)) { s.cargo = k; said.push(CARGO[k].toLowerCase()); break; }
  if (/heav|loaded|full|laden/.test(w)) { s.min = 75; said.push('load 75% or more'); }
  if (/large|big|cape|suezmax/.test(w)) { s.size = 'heavy'; said.push('125k tonnes and up'); }
  for (const k in PORTS) { const i = w.indexOf(PORTS[k].name.toLowerCase()); if (i >= 0) { const to = /to\s+$/.test(w.slice(0, i)) || (Object.values(LANES).some((l) => l.to === k)); s[to ? 'to' : 'from'] = k; said.push(`${to ? 'to' : 'from'} ${PORTS[k].name}`); } }
  if (/europe/.test(w)) { s.from = 'RTM'; said.push('from Rotterdam'); }
  if (/gulf/.test(w)) { s.from = 'FJR'; said.push('from Fujairah'); }
  return { s, said };
}

const opts = (side, v) => `<option value="">Any port</option>${[...new Set(Object.values(LANES).map((l) => l[side]))].map((k) => `<option value="${k}"${v === k ? ' selected' : ''}>${PORTS[k].name}, ${PORTS[k].land}</option>`).join('')}`;
const chip = (g, k, label, on) => `<button type="button" class="chip" data-${g}="${k}" aria-pressed="${!!on}">${esc(label)}</button>`;
const rows = (list, pick) => list.map((v) => { const l = LANES[v.lane]; return `<li><button type="button" class="ship" data-ship="${v.name}" aria-pressed="${v.name === pick}" style="--c:${HUE[v.cargo]}">${icon('ship')}<b>${v.name}</b><span>${v.cls}, ${Math.round(v.dwt / 1000)}k t</span><span>${PORTS[l.from].name} to ${PORTS[l.to].name}</span><em>${v.load}%</em></button></li>`; }).join('') || '<li class="none">No ship matches all of that. Try a wider size.</li>';
const facts = (v) => { const l = LANES[v.lane], [la, lo] = Globe.along(l.pts, v.u), d = v.draft - v.prev; return `<div class="dos-h"><b>${v.name}</b><span>${v.cls}</span></div>
<div class="bar-load"><i style="width:${v.load}%"></i><span>Load ${v.load}%</span></div>
<dl><div><dt>Draft</dt><dd>${v.draft} m of ${v.full} m</dd></div><div><dt>Since last call</dt><dd>${d > 0 ? `${d.toFixed(1)} m deeper, so she took cargo on` : `${(-d).toFixed(1)} m higher, so she unloaded`}</dd></div><div><dt>Where</dt><dd>${zone(la, lo)}</dd></div><div><dt>Cargo</dt><dd>${v.item}</dd></div><div><dt>Buyer</dt><dd class="mask" aria-label="hidden until unlocked">${icon('lock')}<i></i><i></i><i></i></dd></div></dl>`; };

export function html() {
  const s = START(), list = match(s);
  return win('Lake Tide', '#3b78de', `<div class="tide">
  <div class="tide-map"><canvas aria-hidden="true"></canvas>
    <p class="tide-hud"><b data-n>${list.length}</b> of ${SHIPS.length} ships <span>average load <b data-avg>${avg(list)}%</b></span></p>
    <div class="tide-zoom"><button type="button" data-zoom="1.35" aria-label="Zoom in">${icon('plus')}</button><button type="button" data-zoom="0.74" aria-label="Zoom out">${icon('minus')}</button><button type="button" data-zoom="0" aria-label="Show the whole globe">${icon('globe')}</button></div>
    <form class="tide-cmd"><label class="sr" for="tide-q">Ask for ships in plain words</label><input id="tide-q" autocomplete="off" placeholder="Show heavily loaded bulk carriers"><button>Run</button></form>
    <p class="tide-said" role="status"></p></div>
  <div class="tide-find">
    <fieldset><legend>1. Route</legend><div class="route"><label>From<select data-side="from">${opts('from')}</select></label><button type="button" class="unroute" aria-label="Clear the route">${icon('retry')}</button><label>To<select data-side="to">${opts('to')}</select></label></div>
      <div class="chips">${Object.entries(LANES).map(([k, l]) => chip('lane', k, `${PORTS[l.from].name} to ${PORTS[l.to].name}`)).join('')}</div></fieldset>
    <fieldset><legend>2. Cargo and size</legend><div class="chips">${Object.entries(CARGO).map(([k, l]) => chip('cargo', k, l, k === 'all')).join('')}</div><div class="chips">${Object.entries(SIZE).map(([k, l]) => chip('size', k, l[0], k === 'any')).join('')}</div></fieldset>
    <fieldset class="found"><legend>3. Matching ships</legend><ul class="ships" tabindex="-1">${rows(list, s.pick)}</ul></fieldset>
    <div class="dossier">${facts(SHIPS[0])}</div>
  </div></div>`, 'win-tide', 'Demo, invented ships');
}
const avg = (l) => (l.length ? Math.round(l.reduce((a, v) => a + v.load, 0) / l.length) : 0);

export function start(el, env) {
  const cv = $(el, 'canvas'), g2 = cv.getContext('2d'), box = $(el, '.tide-map'), field = $(el, 'input'), said = $(el, '.tide-said');
  let s = START(), list = match(s), img, k = 2; const G = new Globe(160, 120, { lat: 19, lon: 62, z: 2.5 });
  const fit = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; k = w > 1100 ? 3 : 2; const a = Math.ceil(w / k), b = Math.ceil(h / k); if (cv.width === a && cv.height === b && img) return; G.size(a, b); cv.width = a; cv.height = b; cv.style.width = `${a * k}px`; cv.style.height = `${b * k}px`; img = new ImageData(new Uint8ClampedArray(G.pic.px.buffer), a, b); };
  const spot = (v, t) => Globe.along(LANES[v.lane].pts, (v.u + t * v.kn * 0.000035) % 1);
  let now = 0;
  const loop = env.loop(box, (t) => {
    now = t; fit(); if (!img) return; const p = G.begin(t), on = SHIPS.find((v) => v.name === s.pick), shown = new Set(list);
    for (const q in LANES) { const l = LANES[q], lit = on && on.lane === q; if (lit || list.some((v) => v.lane === q)) G.lane(l.pts, lit ? '#f7d417' : '#8f9cf5', t, lit); }
    const L = on && LANES[on.lane];
    for (const q in PORTS) { const lit = L && (L.from === q || L.to === q); if (!lit) G.port(PORTS[q], t, false, false); } if (L) { G.port(PORTS[L.from], t, true, G.cam.z > 1.6); G.port(PORTS[L.to], t, true, G.cam.z > 1.6); }
    for (const v of SHIPS) { if (!shown.has(v)) continue; const [la, lo, , b] = spot(v, t); v.xy = G.at(la, lo); if (v !== on) G.ship(la, lo, b, HUE[v.cargo], false, t); }
    if (on) { const [la, lo, , b] = spot(on, t); on.xy = G.ship(la, lo, b, HUE[on.cargo], true, t, on.name); }
    if (p) g2.putImageData(img, 0, 0);
  }, 15);
  const go = (la, lo, z, dt) => { G.fly(la, lo, z, env.still ? 0.001 : dt); if (env.still) { loop.poke(); loop.poke(); } };
  const look = (v, z = 5) => { const [la, lo] = spot(v, now); go(la, lo, z); };
  const paint = () => {
    list = match(s); if (!list.some((v) => v.name === s.pick)) s.pick = '';
    $(el, '.ships').innerHTML = rows(list, s.pick); $(el, '[data-n]').textContent = list.length; $(el, '[data-avg]').textContent = `${avg(list)}%`;
    for (const sel of $$(el, 'select')) sel.value = s[sel.dataset.side];
    for (const b of $$(el, '[data-cargo]')) b.setAttribute('aria-pressed', b.dataset.cargo === s.cargo); for (const b of $$(el, '[data-size]')) b.setAttribute('aria-pressed', b.dataset.size === s.size);
    for (const b of $$(el, '[data-lane]')) { const l = LANES[b.dataset.lane]; b.setAttribute('aria-pressed', l.from === s.from && l.to === s.to); }
    const on = SHIPS.find((v) => v.name === s.pick); $(el, '.dossier').innerHTML = on ? facts(on) : `<p class="hint">${icon('hand')} Pick a ship to fly to her.</p>`; loop.poke();
  };
  const pick = (n) => { s.pick = n; paint(); look(SHIPS.find((v) => v.name === n)); };
  const frame = () => { const ks = [...new Set(list.map((v) => v.lane))]; if (ks.length === 1) { const l = LANES[ks[0]].pts, a = Globe.along(l, 0.5), len = km(l[0], l[l.length - 1]); go(a[0], a[1], len > 5000 ? 1.15 : len > 2500 ? 2.2 : 3.4); } else go(19, 58, 1.6); };
  const ask = (q) => { const r = parse(q); said.setAttribute('aria-live', el.classList.contains('is-demo') ? 'off' : 'polite'); s = r.s; paint(); said.textContent = r.said.length ? `Understood: ${r.said.join(', ')}` : 'No filter in that. Try a cargo, a port or “heavily loaded”.'; frame(); };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.ship) pick(d.ship); else if (d.zoom) { const z = +d.zoom; if (z) go(G.cam.lat, G.cam.lon, Math.max(0.9, Math.min(9, G.cam.z * z)), 0.5); else go(18, 60, 1); }
    else if (d.cargo) { s.cargo = d.cargo; s.min = 0; paint(); frame(); } else if (d.size) { s.size = d.size; paint(); frame(); }
    else if (d.lane) { const l = LANES[d.lane], off = s.from === l.from && s.to === l.to; s.from = off ? '' : l.from; s.to = off ? '' : l.to; paint(); frame(); } else if (b.classList.contains('unroute')) { s = START(); s.pick = ''; said.textContent = ''; paint(); frame(); }
  });
  el.addEventListener('change', (e) => { if (e.target.dataset.side) { s[e.target.dataset.side] = e.target.value; paint(); frame(); } });
  $(el, 'form').addEventListener('submit', (e) => { e.preventDefault(); ask(field.value || field.placeholder); });
  // drag to turn the globe, tap a ship to open her
  let hold = null;
  cv.addEventListener('pointerdown', (e) => { hold = { x: e.clientX, y: e.clientY, lat: G.cam.lat, lon: G.cam.lon, far: 0 }; try { cv.setPointerCapture(e.pointerId); } catch { /* no capture */ } });
  cv.addEventListener('pointermove', (e) => { if (!hold) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y, q = 57.3 / (G.r * k); hold.far = Math.max(hold.far, Math.abs(dx) + Math.abs(dy)); if (hold.far > 5) { G.from = null; G.cam.lon = hold.lon - dx * q; if (e.pointerType === 'mouse') G.cam.lat = Math.max(-70, Math.min(70, hold.lat + dy * q)); loop.poke(); } });
  const drop = (e) => { if (hold && hold.far <= 5 && e.type === 'pointerup') { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k; let best = null, d = 15; for (const v of list) if (v.xy && v.xy[2] !== false) { const q = Math.hypot(v.xy[0] - x, v.xy[1] - y); if (q < d) { d = q; best = v; } } if (best) pick(best.name); } hold = null; };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
  demo(el, env, async (wait) => {
    s = START(); paint(); go(19, 62, 2.5); await wait(2.4); look(SHIPS[0]); await wait(4.5);
    await type(field, 'Show heavily loaded bulk carriers', wait); await wait(0.5); ask(field.value); await wait(3.4); s.pick = 'Marmalade'; paint(); look(SHIPS[2]); await wait(4.5);
    await type(field, 'Containers from Europe', wait); await wait(0.5); ask(field.value); await wait(3.4); s.pick = 'Mango Express'; paint(); look(SHIPS[4], 4); await wait(4.5);
    field.value = ''; said.textContent = ''; s = START(); s.pick = ''; paint(); go(16, 66, 1); await wait(3.2);
  });
}
