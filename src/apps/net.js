/**
 * A knowledge graph you can pull around, with a clock on it.
 * Two graphs use it: the ChampOracle network map and the Lake Tide voyage graph.
 * Every fact has a week it became true, and some have a week it stopped.
 */
import { esc, icon, glyph, badge, win, $, $$, demo } from './kit.js';

const G = { sales: '#3b78de', money: '#4fae5b', tech: '#7a5be0', law: '#f07a16', buy: '#dc3f2c' };
export const MAP = {
  id: 'map', title: 'Network map', colour: '#7a5be0', weeks: 6, own: 'par', unit: 'Week',
  nodes: [
    ['par', 'Parcelight', 'org', 0.5, 0.5, 1, 'Your product'], ['har', 'Harbour Clinics', 'org', 0.25, 0.36, 1, 'A buyer'], ['jun', 'Juniper Labs', 'org', 0.76, 0.33, 1, 'A buyer'], ['ket', 'Kettle & Co', 'org', 0.73, 0.76, 1, 'A competitor'],
    ['min', 'Mina', 'person', 0.08, 0.2, 1, 'Finance head', G.money, 0.35], ['ine', 'Ines', 'person', 0.09, 0.53, 1, 'Compliance', G.law, -0.6], ['tob', 'Tobi', 'person', 0.31, 0.1, 1, 'IT lead', G.tech, 0.2], ['luc', 'Luca', 'person', 0.28, 0.67, 1, 'Procurement', G.buy, -0.2],
    ['ash', 'Asha', 'person', 0.92, 0.16, 1, 'Marketing head', G.sales, 0.8], ['rav', 'Ravi', 'person', 0.93, 0.52, 2, 'Lab manager', G.sales, 0.7], ['noo', 'Noor', 'person', 0.62, 0.11, 2, 'IT lead', G.tech, 0.5], ['ott', 'Otto', 'person', 0.92, 0.84, 1, 'Sells for Kettle', G.buy, -0.9],
    ['pri', 'Data privacy', 'topic', 0.4, 0.86, 2, 'A worry'], ['fre', 'Budget freeze', 'topic', 0.09, 0.84, 2, 'An event'], ['lau', 'Launch week', 'topic', 0.5, 0.25, 3, 'An event'], ['for', 'Buyer forum', 'topic', 0.57, 0.92, 1, 'A channel'],
  ],
  links: [
    ['min', 'har', 'works at', 1], ['ine', 'har', 'works at', 1], ['tob', 'har', 'works at', 1], ['luc', 'har', 'works at', 1], ['ash', 'jun', 'works at', 1], ['rav', 'jun', 'works at', 2], ['noo', 'jun', 'works at', 2], ['ott', 'ket', 'works at', 1],
    ['har', 'ket', 'buys from', 1, 4], ['ott', 'for', 'posts in', 1], ['jun', 'par', 'is a customer of', 2], ['ine', 'pri', 'asks about', 2], ['min', 'fre', 'called a', 2, 5], ['tob', 'noo', 'trusts', 2],
    ['par', 'pri', 'answers', 3], ['par', 'lau', 'ran', 3], ['ash', 'lau', 'came to', 3], ['ash', 'for', 'posts in', 3], ['luc', 'ket', 'has a contract with', 3, 5], ['har', 'par', 'is trying out', 4], ['rav', 'par', 'recommends', 5],
  ],
  land: [['har', 'min', 'ine', 'tob', 'luc'], ['jun', 'ash', 'rav', 'noo'], ['ket', 'ott']], tools: ['focus', 'key', 'path', 'mood'], path: ['ine', 'ash'],
};
export const VOYAGE = {
  id: 'voyage', title: 'Voyage graph', colour: '#f07a16', weeks: 6, own: 'shp', unit: 'Week',
  nodes: [
    ['shp', 'Paper Lantern', 'ship', 0.5, 0.48, 1, 'Tanker, 50k t'], ['fjr', 'Fujairah', 'port', 0.18, 0.2, 1, 'Port, UAE'], ['rta', 'Ras Tanura', 'port', 0.12, 0.62, 1, 'Port, Saudi Arabia'], ['mun', 'Mundra', 'port', 0.84, 0.2, 1, 'Port, India'], ['sik', 'Sikka', 'port', 0.89, 0.62, 1, 'Port, India'],
    ['nap', 'Naphtha', 'cargo', 0.34, 0.86, 1, 'HS 2710'], ['cru', 'Crude oil', 'cargo', 0.5, 0.94, 3, 'HS 2709'], ['die', 'Diesel', 'cargo', 0.67, 0.86, 5, 'HS 2710'], ['exp', 'Exporter A', 'org', 0.36, 0.1, 1, 'Shipper'], ['imb', 'Importer B', 'org', 0.65, 0.1, 1, 'Consignee'], ['imc', 'Importer C', 'org', 0.94, 0.41, 3, 'Consignee'],
  ],
  links: [
    ['shp', 'fjr', 'loaded at', 1, 3], ['shp', 'mun', 'sailed to', 2, 3], ['shp', 'nap', 'carried', 1, 3], ['exp', 'nap', 'shipped', 1, 3], ['imb', 'nap', 'bought', 1, 3], ['exp', 'fjr', 'ships from', 1], ['imb', 'mun', 'receives at', 1],
    ['shp', 'rta', 'loaded at', 3, 5], ['shp', 'sik', 'sailed to', 4, 5], ['shp', 'cru', 'carried', 3, 5], ['imc', 'cru', 'bought', 3, 5], ['imc', 'sik', 'receives at', 3],
    ['shp', 'fjr', 'loaded at', 5], ['shp', 'die', 'carries', 5], ['exp', 'die', 'shipped', 5], ['imb', 'die', 'bought', 5], ['shp', 'mun', 'is sailing to', 6],
  ],
  land: [], tools: ['focus'], asks: [['What was she carrying in week 2?', 2, 'nap', 'Naphtha, loaded at Fujairah for Importer B.'], ['Who bought the week 4 cargo?', 4, 'imc', 'Importer C bought the crude oil, delivered to Sikka.'], ['Where is she going now?', 6, 'mun', 'Mundra, with diesel from Fujairah.']],
};

const TOOL = { focus: ['Focus', 'focus'], key: ['Key players', 'crown'], path: ['Find a path', 'route'], mood: ['Opinion', 'pulse'] }, KIND = { org: 'building', topic: 'chat', ship: 'ship', port: 'flag', cargo: 'coin' };
const W0 = 900, H0 = 560;
const node = (d) => ({ id: d[0], name: d[1], kind: d[2], u: d[3], v: d[4], from: d[5], what: d[6], c: d[7], mood: d[8] });
const link = (l, i) => ({ i, a: l[0], b: l[1], say: l[2], from: l[3], to: l[4] || 99 });
const heat = (m) => (m < -0.3 ? '#dc3f2c' : m < 0.3 ? '#f7d417' : '#4fae5b');

const shape = (n, own) => (n.kind === 'person' ? badge(n.name, 24, n.c) : n.kind === 'org' || n.kind === 'ship'
  ? `<rect class="tile${own ? ' own' : ''}" x="-24" y="-24" width="48" height="48"/><g class="tg">${glyph(KIND[n.kind], 30)}</g>${own ? '<circle class="beacon" cx="23" cy="-23" r="7"/>' : ''}`
  : `<rect class="pebble k-${n.kind}" x="-19" y="-19" width="38" height="38"/><g class="tg">${glyph(KIND[n.kind], 22)}</g>`);

function scene(d, w = W0, h = H0) {
  const N = d.nodes.map(node), pos = Object.fromEntries(N.map((n) => [n.id, [48 + n.u * (w - 96), 62 + n.v * (h - 124)]]));
  return `<svg class="net-svg" viewBox="0 0 ${w} ${h}" role="group" aria-label="${esc(d.title)}. The facts in it are listed under the map.">
  <g class="land">${d.land.map((l) => `<polygon data-land="${l.join(' ')}" points="${l.map((k) => pos[k].join()).join(' ')}"/>`).join('')}</g>
  <g class="ties">${d.links.map(link).map((l) => `<g data-tie="${l.i}"><line x1="${pos[l.a][0]}" y1="${pos[l.a][1]}" x2="${pos[l.b][0]}" y2="${pos[l.b][1]}"/><text x="${(pos[l.a][0] + pos[l.b][0]) / 2}" y="${(pos[l.a][1] + pos[l.b][1]) / 2 - 5}">${l.say}</text></g>`).join('')}</g>
  <g class="dots">${N.map((n) => `<g class="dot" data-node="${n.id}" transform="translate(${pos[n.id].map((x) => x.toFixed(1)).join()})" tabindex="0" role="button" aria-label="${esc(n.name)}, ${esc(n.what)}"><g class="grow">${n.mood !== undefined ? `<circle class="mood" r="31" stroke="${heat(n.mood)}"/>` : ''}<g class="halo"><circle r="34"/></g>${shape(n, n.id === d.own)}<g class="crown" transform="translate(0 -40)"><path d="M-11 6V-6L-5 -1L0 -8L5 -1L11 -6V6z"/><text y="5"></text></g><text class="nm" y="41">${esc(n.name)}</text></g></g>`).join('')}</g></svg>`;
}
const facts = (d, id, t) => { const N = Object.fromEntries(d.nodes.map((x) => [x[0], x])), n = N[id]; return `<p class="nc-h"><b>${esc(n[1])}</b><span>${esc(n[6])}</span></p><ul>${d.links.map(link).filter((l) => (l.a === id || l.b === id) && l.from <= t).map((l) => { const over = t >= l.to; return `<li${over ? ' class="was"' : ''}>${l.a === id ? '' : `${esc(N[l.a][1])} `}${l.say} ${l.b === id ? '<span class="sr">this</span>' : esc(N[l.b][1])}<small>${over ? `week ${l.from} to ${l.to}` : `since week ${l.from}`}</small></li>`; }).join('')}</ul>`; };

export function html(d) {
  const N = Object.fromEntries(d.nodes.map((x) => [x[0], x[1]]));
  return win(d.title, d.colour, `<div class="net net-${d.id}">
  <div class="net-top"><div class="net-tools" role="group" aria-label="Map tools">${d.tools.map((k) => `<button type="button" data-tool="${k}" aria-pressed="false">${icon(TOOL[k][1])}<span>${TOOL[k][0]}</span></button>`).join('')}</div>${d.asks ? `<div class="chips">${d.asks.map((a, i) => `<button type="button" class="chip" data-ask="${i}">${esc(a[0])}</button>`).join('')}</div>` : ''}</div>
  <div class="net-stage">${scene(d)}<aside class="net-card" aria-live="off">${facts(d, d.own, d.weeks)}</aside><p class="net-say" role="status"></p></div>
  <div class="net-time"><button type="button" class="net-play" aria-label="Play the weeks">${icon('play')}</button><label><span>${d.unit} <b>${d.weeks}</b></span><input type="range" min="1" max="${d.weeks}" step="1" value="${d.weeks}" aria-label="${d.unit}"></label><p class="net-key"><i></i>true now <i class="gone"></i>was true</p></div>
  <details class="net-words"><summary>The map in words</summary><ul>${d.links.map(link).map((l) => `<li>${esc(N[l.a])} ${l.say} ${esc(N[l.b])}, ${l.to < 99 ? `week ${l.from} to week ${l.to}` : `since week ${l.from}`}</li>`).join('')}</ul></details></div>`, `win-net win-${d.id}`, 'Demo, invented names');
}

/** How many shortest routes run through each node (Brandes). */
function between(ids, near) {
  const B = Object.fromEntries(ids.map((i) => [i, 0]));
  for (const s of ids) {
    const S = [], P = {}, c = {}, d = {}, e = {}; for (const i of ids) { P[i] = []; c[i] = 0; d[i] = -1; e[i] = 0; } c[s] = 1; d[s] = 0; const Q = [s];
    while (Q.length) { const v = Q.shift(); S.push(v); for (const w of near[v]) { if (d[w] < 0) { d[w] = d[v] + 1; Q.push(w); } if (d[w] === d[v] + 1) { c[w] += c[v]; P[w].push(v); } } }
    while (S.length) { const w = S.pop(); for (const v of P[w]) e[v] += (c[v] / c[w]) * (1 + e[w]); if (w !== s) B[w] += e[w]; }
  }
  return B;
}
function route(a, b, near) { const was = { [a]: null }, Q = [a]; while (Q.length) { const v = Q.shift(); if (v === b) break; for (const w of near[v]) if (!(w in was)) { was[w] = v; Q.push(w); } } if (!(b in was)) return []; const p = []; for (let v = b; v !== null; v = was[v]) p.unshift(v); return p; }

export function start(el, env, d) {
  const stage = $(el, '.net-stage'), say = $(el, '.net-say'), range = $(el, 'input[type=range]'), card = $(el, '.net-card'), N = d.nodes.map(node), by = Object.fromEntries(N.map((n) => [n.id, n])), L = d.links.map(link);
  let w = 0, h = 0, now = d.weeks, pick = '', mode = '', focus = false, chain = [], drag = null, moving = 0, dom = {}, wires = [], lands = [];
  const alive = (l) => l.from <= now && now < l.to, here = (n) => n.from <= now;
  const near = () => { const m = Object.fromEntries(N.map((n) => [n.id, []])); for (const l of L) if (alive(l) && here(by[l.a]) && here(by[l.b])) { m[l.a].push(l.b); m[l.b].push(l.a); } return m; };
  const place = () => { for (const n of N) { n.hx = Math.min(48, w * 0.1) + n.u * (w - 2 * Math.min(48, w * 0.1)); n.hy = 62 + n.v * (h - 124); if (n.x === undefined) { n.x = n.hx; n.y = n.hy; n.vx = n.vy = 0; } } };
  const build = () => {
    const a = stage.clientWidth, b = stage.clientHeight; if (!a || !b || (a === w && b === h)) return; w = a; h = b; for (const n of N) n.x = undefined; place();
    $(stage, 'svg').outerHTML = scene(d, w, h); for (const g of $$(stage, '[data-node]')) dom[g.dataset.node] = g; wires = $$(stage, '[data-tie]').map((g) => [L[+g.dataset.tie], g, g.firstChild, g.lastChild]); lands = $$(stage, '[data-land]').map((g) => [g, g.dataset.land.split(' ')]); draw(); mark();
  };
  const draw = () => {
    for (const n of N) dom[n.id]?.setAttribute('transform', `translate(${n.x.toFixed(1)},${n.y.toFixed(1)})`);
    for (const [l, , ln, tx] of wires) { const a = by[l.a], b = by[l.b]; ln.setAttribute('x1', a.x); ln.setAttribute('y1', a.y); ln.setAttribute('x2', b.x); ln.setAttribute('y2', b.y); tx.setAttribute('x', (a.x + b.x) / 2); tx.setAttribute('y', (a.y + b.y) / 2 - 5); }
    for (const [g, ids] of lands) g.setAttribute('points', ids.filter((i) => here(by[i])).map((i) => `${by[i].x},${by[i].y}`).join(' '));
  };
  const mark = () => {
    const nb = near(), ring = pick ? new Set([pick, ...nb[pick]]) : null, B = mode === 'key' ? between(N.filter(here).map((n) => n.id), nb) : null, top = B ? Object.entries(B).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]) : [];
    for (const n of N) { const g = dom[n.id]; if (!g) continue; const c = g.classList; c.toggle('off', !here(n)); c.toggle('pick', n.id === pick); c.toggle('dim', (focus && ring && !ring.has(n.id)) || (chain.length > 1 && !chain.includes(n.id))); c.toggle('key', top.includes(n.id)); if (top.includes(n.id)) $(g, '.crown text').textContent = top.indexOf(n.id) + 1; c.toggle('hot', mode === 'mood'); g.tabIndex = here(n) ? 0 : -1; }
    for (const [l, g] of wires) { const on = l.from <= now && here(by[l.a]) && here(by[l.b]), i = chain.indexOf(l.a), step = chain.length > 1 && i >= 0 && (chain[i + 1] === l.b || chain[i - 1] === l.b) && alive(l); g.setAttribute('class', `${on ? '' : 'off '}${on && !alive(l) ? 'gone ' : ''}${pick && (l.a === pick || l.b === pick) ? 'lit ' : ''}${step ? 'step ' : ''}${(focus && ring && !(l.a === pick || l.b === pick)) || (chain.length > 1 && !step) ? 'dim' : ''}`); }
    card.innerHTML = pick ? facts(d, pick, now) : ''; card.hidden = !pick; range.value = now; $(el, '.net-time b').textContent = now;
    for (const b of $$(el, '[data-tool]')) b.setAttribute('aria-pressed', b.dataset.tool === 'focus' ? focus : b.dataset.tool === mode);
    if (mode === 'key') say.textContent = `Most routes between people run through ${top.map((i) => by[i].name).join(', then ')}.`; else if (mode === 'mood') say.textContent = 'The ring is how each person feels: red against, yellow unsure, green for.'; else if (chain.length > 1) say.textContent = chain.map((i) => by[i].name).join(' > '); else if (mode === 'path') say.textContent = `No route between ${by[d.path[0]].name} and ${by[d.path[1]].name} yet in week ${now}. Move the clock.`;
    draw();
  };
  const jump = (t) => { now = Math.max(1, Math.min(d.weeks, t)); if (pick && !here(by[pick])) pick = ''; if (mode === 'path') chain = route(...d.path, near()); mark(); kick(); };
  const tool = (k) => { say.textContent = ''; if (k === 'focus') { if (!pick) pick = d.own; focus = !focus; chain = []; mode = ''; } else { mode = mode === k ? '' : k; focus = false; chain = mode === 'path' ? route(...d.path, near()) : []; if (mode === 'path') pick = ''; } mark(); };
  const sel = (id) => { pick = pick === id ? '' : id; chain = []; if (mode === 'path') mode = ''; mark(); };
  const kick = () => { moving = 40; if (env.still) { loop.poke(); } };
  const step = () => {
    let e = 0; const nb = near();
    for (const n of N) { if (drag && drag.n === n) { n.x = drag.x; n.y = drag.y; continue; } let fx = (n.hx - n.x) * 0.05, fy = (n.hy - n.y) * 0.05; for (const k of nb[n.id]) { const o = by[k], dx = (o.x - o.hx) - (n.x - n.hx), dy = (o.y - o.hy) - (n.y - n.hy); fx += dx * 0.035; fy += dy * 0.035; } n.vx = (n.vx + fx) * 0.82; n.vy = (n.vy + fy) * 0.82; n.x += n.vx; n.y += n.vy; e += Math.abs(n.vx) + Math.abs(n.vy); }
    return e;
  };
  let tide = 0;
  const loop = env.loop(stage, (t) => {
    build(); if (env.still) { if (drag) { for (let i = 0; i < 6; i++) step(); draw(); } return; }
    // a slow drift, so the map feels alive at rest
    if (!drag && t - tide > 1.6) { tide = t; const n = N[Math.floor(t * 7.3) % N.length]; n.vx += Math.sin(t * 5) * 1.6; n.vy += Math.cos(t * 3) * 1.6; moving = Math.max(moving, 30); }
    if (drag || moving > 0) { const e = step(); moving = e > 0.05 ? Math.max(moving - 1, 1) : 0; draw(); }
  }, 30);
  new ResizeObserver(() => { build(); }).observe(stage); build();
  const pt = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  stage.addEventListener('pointerdown', (e) => { const g = e.target.closest('[data-node]'); if (!g) return; const n = by[g.dataset.node], [x, y] = pt(e); drag = { n, x: n.x, y: n.y, dx: n.x - x, dy: n.y - y, far: 0, sx: x, sy: y }; e.preventDefault(); try { stage.setPointerCapture(e.pointerId); } catch { /* fine without */ } });
  stage.addEventListener('pointermove', (e) => { if (!drag) return; const [x, y] = pt(e); drag.far = Math.max(drag.far, Math.hypot(x - drag.sx, y - drag.sy)); if (drag.far > 5) { drag.x = Math.max(20, Math.min(w - 20, x + drag.dx)); drag.y = Math.max(30, Math.min(h - 30, y + drag.dy)); kick(); } });
  const drop = () => { if (!drag) return; const f = drag; drag = null; if (f.far <= 5) sel(f.n.id); kick(); };
  stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', () => { drag = null; });
  stage.addEventListener('keydown', (e) => { const g = e.target.closest('[data-node]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); sel(g.dataset.node); dom[g.dataset.node].focus(); } if (e.key === 'Escape' && pick) sel(pick); });
  let play = 0; const stop = () => { clearInterval(play); play = 0; };
  range.addEventListener('input', () => { stop(); jump(+range.value); });
  const ask = (i) => { const [, t, id, a] = d.asks[i]; mode = ''; chain = []; focus = false; pick = id; jump(t); pick = id; focus = true; mark(); say.textContent = a; };
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.tool) tool(b.dataset.tool); else if (b.dataset.ask) ask(+b.dataset.ask); else if (b.classList.contains('net-play')) { if (play) return stop(); let t = 1; jump(1); play = setInterval(() => { if (++t > d.weeks) return stop(); jump(t); }, 1100); } });
  demo(el, env, async (wait) => {
    mode = ''; chain = []; pick = ''; focus = false; say.textContent = ''; mark();
    for (let t = 1; t <= d.weeks; t++) { jump(t); await wait(1.15); }
    if (d.asks) { for (let i = 0; i < d.asks.length; i++) { ask(i); await wait(3.6); } } else { tool('key'); await wait(4); tool('path'); await wait(4.2); tool('mood'); await wait(4); mode = ''; say.textContent = ''; sel('har'); await wait(4); }
  });
  if (env.still) { pick = ''; mark(); }
}
