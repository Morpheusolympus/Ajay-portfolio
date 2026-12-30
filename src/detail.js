/**
 * The long version of four projects: redrawn app screens and a look behind them.
 * Nothing here is used, or shipped, when `detailed` in content.js is false.
 *
 * All names, scores, ships and records are invented for the demo.
 */
const rows = (cls, list) => `<ul class="rows ${cls}">${list.map((r, i) => `<li style="--i:${i}">${r}</li>`).join('')}</ul>`;
const lines = (n, cls = '') => `<div class="page ${cls}">${Array.from({ length: n }, (_, i) => `<i style="--i:${i};width:${[92, 78, 96, 64, 88, 72, 94, 58][i % 8]}%"></i>`).join('')}</div>`;
const tag = (t, c) => `<mark style="--c:${c}">${t}</mark>`;
const C = { who: '#dc3f2c', org: '#3b78de', time: '#f7d417', topic: '#7a5be0' };

export const oracle = {
  window: 'The app, redrawn', hint: 'Pick a tool on the rail. It plays by itself until you do.',
  mine: ['What I built in it', ['The buying committee and its odds of signing', 'The autopilot that tests and fixes an email', 'Learning from real campaign results', 'Key players, paths and opinion on the network map', 'The checks on ads and creatives'], 'Teammates built the simulation runner, the persona generator and most of the town replay.'],
  back: { id: 'oracle', title: 'What happens after you press start', stops: [
    { icon: 'doc', name: 'Brief', title: 'A brief comes in', text: 'You upload what you know: the people, the market and the campaign. A Flask service takes it from there, with about 300 REST endpoints across 28 modules.', show: lines(8, 'scan') },
    { icon: 'link', name: 'Graph', title: 'It becomes a graph', text: 'A language model finds the people, companies and events in the text. They land in Neo4j with a time on every fact.', show: `<div class="mini-net">${['a', 'b', 'c', 'd', 'e'].map((k) => `<i class="n-${k}"></i>`).join('')}</div>` },
    { icon: 'people', name: 'People', title: 'People step out of it', text: 'Only the people in the graph become simulated buyers. Each one gets a role, a history and things they care about.', by: 'Persona generator by teammates', show: rows('ids', ['Mina, finance, careful with money', 'Tobi, IT, wants fewer tools', 'Asha, marketing, in a hurry']) },
    { icon: 'chat', name: 'Rounds', title: 'They react, round by round', text: 'The buyers read, reply and change each other’s minds on simulated channels. The engine builds on CAMEL-AI and OASIS.', by: 'Simulation runner by teammates', show: rows('talk', ['Does it fit our stack?', 'It passed our test.', 'Then I can sign.']) },
    { icon: 'stack', name: 'Replay', title: 'Every round is saved', text: 'State is kept after each round, so a long run can be picked up again and played back exactly as it happened.', show: `<div class="reel">${[1, 2, 3, 4, 5].map((n) => `<i style="--i:${n}">${n}</i>`).join('')}</div>` },
    { icon: 'target', name: 'Learn', title: 'Real results correct it', text: 'When the campaign has run, the real numbers go back in and the next forecast is adjusted.', show: `<div class="aim"><i class="guess">forecast</i><i class="real">real</i></div>` },
  ] },
  jev: { title: ['Jev gives', 'odds, not', 'essays'], text: 'Jev is TypeSafe’s decision model. It can’t chat. Give it something to judge and a typed question, and it returns a probability for every answer. ChampOracle uses it for the simulated buyers, the committee and the ad checks.' },
  gate: { id: 'gate', title: 'The controls I built around it', stops: [
    { icon: 'db', name: 'Cache', title: 'Asked before? It’s free', text: 'The same question about the same text is answered from the cache, so it costs nothing the second time.', show: rows('hit', ['same email, same question', 'answer found']) },
    { icon: 'coin', name: 'Budget', title: 'A cap on the month', text: 'Tokens and cost are counted per feature. When the monthly cap is reached, new requests stop with a clear message.', show: `<div class="tank"><i></i><b>cap</b></div>` },
    { icon: 'layers', name: 'Batch', title: 'One trip for many questions', text: 'Questions travel together. A test panel that took 36 calls now takes 3.', show: `<div class="flock">${Array.from({ length: 36 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>` },
    { icon: 'check', name: 'Shape', title: 'Answers are checked', text: 'Every answer is validated against a schema before anything uses it.', show: rows('schema', ['reply 0.24', 'ask for proof 0.58', 'ignore 0.18']) },
    { icon: 'retry', name: 'Retry', title: 'Busy isn’t broken', text: 'A busy reply is tried again after a pause. A wrong request isn’t, because it would fail the same way twice.', show: rows('retry', ['try 1, busy', 'wait', 'try 2, answered']) },
    { icon: 'doc', name: 'Log', title: 'Every call leaves a trace', text: 'Calls are logged with their cost, so a run can be explained afterwards. 12 of 12 live feature checks passed.', show: rows('logs', ['committee, 2 calls', 'email check, 1 call', 'ad check, 1 call']) },
  ] },
};

export const graph = {
  window: 'The network map, redrawn', hint: 'Pull anyone. Move the weeks. Find who holds it together.',
  back: { id: 'graph', title: 'From a page of text to a graph that knows time', stops: [
    { icon: 'doc', name: 'Read', title: 'It starts as plain text', text: 'Briefs and notes, with no structure a database could use.', show: lines(8) },
    { icon: 'cut', name: 'Chunk', title: 'Long text is cut up', text: 'Each piece is small enough for a language model to read in one go, and keeps its place in the order.', show: `<div class="chunks">${[1, 2, 3, 4].map((n) => `<div style="--i:${n}">${n}<i></i><i></i></div>`).join('')}</div>` },
    { icon: 'search', name: 'Extract', title: 'Names get a type', text: 'The model marks what it finds as a person, a company, a topic or an event, so the graph never mixes them up.', show: `<p class="marked">${tag('Mina', C.who)} at ${tag('Harbour Clinics', C.org)} called a ${tag('budget freeze', C.topic)} in ${tag('week 2', C.time)}.</p>` },
    { icon: 'retry', name: 'Repair', title: 'A broken answer is asked again', text: 'Models sometimes return half an answer. Those chunks are found and extracted once more, so no source text goes missing.', show: `<div class="chunks fix">${[1, 2, 3, 4].map((n) => `<div style="--i:${n}"${n === 3 ? ' class="bad"' : ''}>${n}<i></i><i></i></div>`).join('')}</div>` },
    { icon: 'clock', name: 'Date', title: 'Facts get a start and an end', text: 'A new fact doesn’t erase the old one. It closes it, so the graph can still say what was true in week 2.', show: `<div class="spans"><div style="--a:0;--b:50"><span>buys from Kettle</span></div><div style="--a:50;--b:100"><span>tries Parcelight</span></div><i></i></div>` },
    { icon: 'db', name: 'Store', title: 'Neo4j, through Graphiti', text: 'Things become nodes and facts become dated links. Each link points back to the passage it came from.', show: `<div class="mini-net lit">${['a', 'b', 'c', 'd', 'e'].map((k) => `<i class="n-${k}"></i>`).join('')}</div>` },
  ] },
};

export const rag = {
  window: 'The assistant, on a made-up site', hint: 'Ask something, then tap a number to see where the answer came from.',
  map: { title: 'The same question, as the database sees it', text: 'Every passage becomes a point. Passages that mean similar things sit close together, so finding an answer is finding the nearest points.' },
  back: { id: 'rag', title: 'From a website to a cited answer', stops: [
    { icon: 'globe', name: 'Crawl', title: 'It reads the site', text: 'The crawler follows the site’s own pages and keeps the text.', show: `<div class="crawl">${Array.from({ length: 6 }, (_, i) => `<div style="--i:${i}"><i></i><i></i><i></i></div>`).join('')}</div>` },
    { icon: 'cut', name: 'Split', title: 'Pages become passages', text: 'Short passages make it possible to point at the exact place an answer came from.', show: `<div class="chunks">${[1, 2, 3, 4].map((n) => `<div style="--i:${n}">${n}<i></i><i></i></div>`).join('')}</div>` },
    { icon: 'spark', name: 'Embed', title: 'Words become numbers', text: 'Each passage is turned into a long list of numbers that stands for its meaning.', show: `<div class="vec">${Array.from({ length: 24 }, (_, i) => `<i style="--v:${(Math.sin(i * 2.1) * 0.5 + 0.5).toFixed(2)};--i:${i}"></i>`).join('')}</div>` },
    { icon: 'db', name: 'Store', title: 'PostgreSQL keeps them', text: 'The pgvector extension stores the lists next to the text and compares them inside the database.', show: rows('table', ['passage 1, plans', 'passage 2, install', 'passage 3, security']) },
    { icon: 'target', name: 'Search', title: 'The nearest passages win', text: 'The question becomes numbers too. The database returns the passages closest to it.', show: rows('near', ['install', 'linux notes', 'plans']) },
    { icon: 'quote', name: 'Answer', title: 'It answers with sources', text: 'The model writes from those passages and cites them. It can also take a lead or hand the chat to a person.', show: `<p class="cited">Download the installer <b>1</b> and run it as a service <b>2</b></p>` },
  ] },
};

export const tide = {
  window: 'The app, redrawn', hint: 'Drag the globe, tap a ship, or ask in plain words.',
  hull: { title: ['The ship', 'tells on', 'herself'], text: 'Ships report how deep they sit in the water. Between the empty draft and the full draft, that depth says how much is on board. Load her yourself:' },
  back: { id: 'tide', title: 'From a radio signal to a ship on the globe', stops: [
    { icon: 'antenna', name: 'Listen', title: 'Ships call out', text: 'Vessels broadcast their position, heading and draft by radio. The platform keeps a live feed of those messages open.', show: `<div class="ping"><i></i><i></i><i></i></div>` },
    { icon: 'layers', name: 'Tidy', title: 'One shape for every message', text: 'Messages arrive in pieces and out of order. They’re merged into one current record for each ship.', show: rows('merge', ['position', 'draft', 'destination']) },
    { icon: 'link', name: 'Match', title: 'Joined to a register', text: 'The ship’s own numbers link the live record to her size, her past cargo and the companies behind it.', show: rows('join', ['signal: 50k t tanker', 'register: Paper Lantern']) },
    { icon: 'gauge', name: 'Weigh', title: 'Draft becomes load', text: 'Load factor and draft change are worked out for each ship. Deeper than last time means she took cargo on.', show: `<div class="weigh"><i></i><b>82%</b></div>` },
    { icon: 'flag', name: 'Fence', title: 'In port, or on the way?', text: 'Each port has two rings round it. Which ring a ship is in says whether she’s alongside, approaching or at sea.', show: `<div class="fence"><i></i><i></i><b></b></div>` },
    { icon: 'search', name: 'Ask', title: 'Plain words become filters', text: '“Heavily loaded bulk carriers” turns into a cargo type and a minimum load. The list and the globe follow at once.', show: rows('hit', ['cargo: dry bulk', 'load: 75% or more']) },
  ] },
  voyage: { title: ['One ship,', 'three', 'voyages'], text: 'The same idea of time, at sea. Every port, cargo and buyer is linked to the ship with a start and an end, so you can ask what was true in any week.' },
  jev: { title: 'Jev is here too', text: 'I integrated Jev, the decision model from ChampOracle, into Lake Tide. Its job is the same everywhere: a typed question goes in, and odds come back that code can compare.' },
  credit: 'Lake Tide’s globe is built on God’s Eye View, an open source project by Bilawal Sidhu.',
};
