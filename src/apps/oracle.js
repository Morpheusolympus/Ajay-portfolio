/**
 * ChampOracle, redrawn: a dark rail of tools and the screen of each one.
 * The people, the offer and every score are invented.
 */
import { esc, icon, glyph, badge, win, $, $$, demo } from './kit.js';

const TOOLS = [['Simulate', [['sim', 'Market simulation', 'people'], ['room', 'Buying committee', 'chat'], ['auto', 'Autopilot', 'retry'], ['talk', 'Interview room', 'star']]], ['Check', [['', 'Email check', 'mail'], ['', 'Ad check', 'spark']]], ['Plan', [['', 'Budget planner', 'coin']]], ['Learn', [['', 'Real results', 'pulse'], ['', 'Forecast accuracy', 'target']]]];
const WHO = [['Mina', 'Finance', '#4fae5b', 76, 84], ['Tobi', 'IT', '#7a5be0', 230, 56], ['Asha', 'Marketing', '#3b78de', 384, 84], ['Luca', 'Buying', '#dc3f2c', 384, 318], ['Ines', 'Compliance', '#f07a16', 230, 344], ['Ravi', 'Users', '#2aa198', 76, 318]];
const MOOD = { yes: ['#4fae5b', 'check'], maybe: ['#f7d417', 'minus'], no: ['#dc3f2c', 'cross'] };
/** The rounds: from (-1 is the email), to, mood, what they say. */
const ROUNDS = [
  [[-1, 2, 'yes', 'This saves my week'], [-1, 0, 'maybe', 'What does it cost?'], [-1, 4, 'no', 'Where is the data kept?'], [-1, 1, 'maybe', 'Does it fit our stack?']],
  [[2, 0, 'maybe', 'Look at the time saved'], [-1, 5, 'yes', 'I would use this daily'], [5, 1, 'yes', 'It passed our test'], [-1, 3, 'maybe', 'Send me two quotes']],
  [[1, 4, 'maybe', 'The data stays with us'], [2, 3, 'yes', 'Price is under budget'], [5, 0, 'yes', 'Fewer late nights'], [4, 1, 'yes', 'Then I can sign']],
];
const end = (() => { const m = {}; ROUNDS.flat().forEach((r) => { m[r[1]] = r[2]; }); return m; })();

const person = ([n, role, c, x, y], i, m) => `<g class="who ${m || ''}" data-who="${i}" transform="translate(${x} ${y})"><circle class="pulse" r="36"/>${badge(n, 32, c)}<g class="mood" transform="translate(25 -23)"><circle r="12" fill="${m ? MOOD[m][0] : '#c3b7a6'}"/><g>${glyph(m ? MOOD[m][1] : 'minus', 12)}</g></g><text class="nm" y="49">${n}, ${role}</text></g>`;
const sim = () => `<div class="view v-sim"><svg viewBox="0 0 460 420" role="img" aria-label="An email in the middle of six simulated buyers. Messages travel between them and each one leans yes, no or undecided.">
  <g class="trails"></g><g class="letter"><rect x="134" y="150" width="192" height="104"/><rect class="lt" x="134" y="150" width="192" height="24"/><text x="144" y="167">To: the buying group</text><text class="subj" x="146" y="196">Close the month</text><text class="subj" x="146" y="213">four days sooner</text><path d="M146 226h130v5h-130zM146 236h84v5h-84z"/></g>
  ${WHO.map((w, i) => person(w, i, end[i])).join('')}<g class="says"></g><g class="post" hidden><rect x="-13" y="-10" width="26" height="20"/><path d="M-13 -10L0 2L13 -10"/></g></svg>
  <p class="tally"><b class="round">Round 3</b><span class="t yes">${icon('check')}<i>${Object.values(end).filter((x) => x === 'yes').length}</i> yes</span><span class="t maybe">${icon('minus')}<i>${Object.values(end).filter((x) => x === 'maybe').length}</i> undecided</span><span class="t no">${icon('cross')}<i>0</i> no</span></p></div>`;

const SEAT = [['Mina', 'Finance', '#4fae5b', 230, 62, 1], ['Tobi', 'IT', '#7a5be0', 398, 132, 0], ['Asha', 'Marketing', '#3b78de', 344, 290, 0], ['Luca', 'Buying', '#dc3f2c', 116, 290, 0], ['Ines', 'Compliance', '#f07a16', 62, 132, 1]];
const LINES = [['proof', 'Proof it saves time', [0.9, 0, 0.2, 0.3, 0]], ['privacy', 'Where the data is kept', [0, 0.4, 0, 0, 1.7]], ['pilot', 'A small paid trial', [0.5, 0.5, 0.1, 0.8, 0]]], BASE = [-0.7, 0.1, 0.8, -0.2, -1];
const vote = (on) => { const v = BASE.map((b, i) => Math.max(-1, Math.min(1, b + LINES.reduce((a, l) => a + (on.has(l[0]) ? l[2][i] : 0), 0)))); const veto = SEAT.map((s, i) => (s[5] && v[i] < 0 ? s[0] : '')).filter(Boolean), avg = v.reduce((a, b) => a + b, 0) / 5; return { v, veto, win: Math.round(Math.max(4, Math.min(92, (avg + 1) * 46 * (veto.length ? 0.45 ** veto.length : 1)))) }; };
const WANTS = { 0: ['“Show me the saving.”', '“The numbers work.”'], 4: ['“Where is our data kept?”', '“That answers it.”'] };
const room = () => { const r = vote(new Set()); return `<div class="view v-room" hidden><div class="table"><svg viewBox="0 0 460 356" role="img" aria-label="Five buyers round a table. Finance and compliance can each stop the deal alone."><ellipse class="tb" cx="230" cy="176" rx="136" ry="72"/><ellipse class="tb2" cx="230" cy="170" rx="136" ry="72"/><g class="offer"><rect x="196" y="142" width="68" height="50"/><path d="M204 152h40v5h-40zM204 163h52v4h-52zM204 172h34v4h-34z"/></g>
  ${SEAT.map(([n, role, c, x, y, veto], i) => `<g class="who" data-seat="${i}" transform="translate(${x} ${y})">${badge(n, 34, c)}${veto ? `<g class="veto" transform="translate(-26 -24)"><circle r="13"/><g>${glyph('shield', 14)}</g></g>` : ''}<g class="mood" transform="translate(26 -24)"><circle r="12" fill="#c3b7a6"/><g>${glyph('minus', 12)}</g></g><text class="nm" y="51">${role}</text></g>`).join('')}</svg></div>
  <div class="verdict"><p class="big"><b>${r.win}</b>%<span>chance they sign</span></p><div class="gauge"><i style="width:${r.win}%"></i></div><p class="why"></p><p class="ask">Add an approved line to the offer:</p><div class="chips">${LINES.map((l) => `<button type="button" class="chip" data-line="${l[0]}" aria-pressed="false">${l[1]}</button>`).join('')}</div></div></div>`; };

const LOOP = [['Build', 'layers', 'From lines you approved'], ['Test', 'people', 'On a panel of buyers'], ['Committee', 'chat', 'Five people decide'], ['Fix', 'gear', 'Add what they asked for']];
const TRY = [[41, ['A better way to work', 'Can we talk?'], 'Compliance blocks it'], [58, ['A better way to work', 'Your data stays in your region.', 'Can we talk?'], 'Finance wants proof'], [73, ['Close the month sooner', 'Your data stays in your region.', 'Teams save two days a month.', 'Can we talk?'], 'Everyone is in favour'], [74, ['Close the month sooner', 'Your data stays in your region.', 'Teams save two days a month.', 'Would a 15 minute call help?'], 'Barely better, so it stops']];
const mail = (n) => `<p class="subj">${esc(TRY[n][1][0])}</p>${TRY[n][1].slice(1).map((l, i) => `<p${n && !TRY[n - 1][1].includes(l) ? ' class="new"' : ''} style="--i:${i}">${esc(l)}</p>`).join('')}`;
const auto = () => `<div class="view v-auto" hidden><ol class="loop">${LOOP.map((l, i) => `<li data-stage="${i}">${icon(l[1])}<b>${l[0]}</b><span>${l[2]}</span></li>`).join('')}</ol><div class="bench"><div class="note-p"><span class="note-t">Version <b>4</b></span><div class="note-b">${mail(3)}</div></div><div class="climb"><ol>${TRY.map((x, i) => `<li data-try="${i}" style="--h:${x[0]}%"><i></i><b>${x[0]}</b><span>v${i + 1}</span></li>`).join('')}</ol><p class="why">${TRY[3][2]}</p></div></div></div>`;

const IDEAS = ['A free trial with no card', 'A yearly plan, paid up front', 'A report that writes itself'], ROOM = ['Mina', 'Tobi', 'Asha', 'Luca', 'Ines', 'Ravi', 'Noor', 'Kofi', 'Lena'];
const rate = (p, i) => { const n = [...(ROOM[p] + IDEAS[i])].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5); return Math.round((2.6 + (n % 60) / 10 + (i === 0 ? 1.2 : i === 1 ? -1.2 : 0.2)) * 10) / 10; };
const ROLE = ['Finance', 'IT', 'Marketing', 'Buying', 'Compliance', 'Users', 'IT', 'Sales', 'Finance'], TINT = ['#4fae5b', '#7a5be0', '#3b78de', '#dc3f2c', '#f07a16', '#2aa198', '#7a5be0', '#c4763a', '#4fae5b'];
const talk = () => `<div class="view v-talk" hidden><p class="q">One idea, one room. Every score is worked out for that person.</p><div class="chips">${IDEAS.map((t, i) => `<button type="button" class="chip" data-idea="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</div><ul class="panel">${ROOM.map((n, p) => `<li data-p="${p}"><svg viewBox="-20 -20 40 40" aria-hidden="true">${badge(n, 20, TINT[p])}</svg><span>${n}<small>${ROLE[p]}</small></span><b>${rate(p, 0).toFixed(1)}</b><i style="--v:${rate(p, 0) * 10}%"></i></li>`).join('')}</ul><p class="mean">Room average <b>${(ROOM.reduce((a, _, p) => a + rate(p, 0), 0) / 9).toFixed(1)}</b> out of 10</p></div>`;

export function html() {
  return win('ChampOracle', '#f07a16', `<div class="orc"><nav class="rail" aria-label="ChampOracle demo screens">${TOOLS.map(([g, items]) => `<div><p>${g}</p>${items.map(([id, name, ic]) => (id ? `<button type="button" data-view="${id}" aria-pressed="${id === 'sim'}">${icon(ic)}<span>${name}</span></button>` : `<span class="idle">${icon(ic)}<span>${name}</span></span>`)).join('')}</div>`).join('')}</nav><div class="desk">${sim()}${room()}${auto()}${talk()}</div></div>`, 'win-orc', 'Demo, invented people and scores');
}

export function start(el, env) {
  const views = $$(el, '.view'), svg = $(el, '.v-sim svg'), says = $(svg, '.says'), post = $(svg, '.post'), trails = $(svg, '.trails'), moods = {}, on = new Set(); let live = 0;
  const show = (id) => { live++; for (const v of views) v.hidden = !v.classList.contains(`v-${id}`); for (const b of $$(el, '[data-view]')) b.setAttribute('aria-pressed', b.dataset.view === id); };
  const set = (g, m) => { const [c, ic] = m ? MOOD[m] : ['#c3b7a6', 'minus']; $(g, '.mood circle').setAttribute('fill', c); $(g, '.mood g').innerHTML = glyph(ic, 12); };
  const at = (i) => (i < 0 ? [230, 202] : [WHO[i][3], WHO[i][4]]);
  const count = () => { const c = { yes: 0, maybe: 0, no: 0 }; for (const k in moods) if (moods[k]) c[moods[k]]++; for (const k in c) $(el, `.t.${k} i`).textContent = c[k]; };
  const bubble = (i, m, text) => {
    const [x, y] = at(i), up = y > 200;
    says.innerHTML = `<g class="say"><rect y="-15" height="30" fill="${MOOD[m][0]}"/><text y="5"${m === 'maybe' ? '' : ' class="lt"'}>${esc(text)}</text></g>`;
    const g = $(says, 'g'), w = ($(g, 'text').getComputedTextLength?.() || text.length * 9) + 24, r = $(g, 'rect');
    r.setAttribute('x', -w / 2); r.setAttribute('width', w);
    g.setAttribute('transform', `translate(${Math.max(w / 2 + 4, Math.min(456 - w / 2, x + (x < 200 ? 24 : x > 260 ? -24 : 0)))} ${up ? y - 62 : y + 78})`);
  };
  const send = async ([a, b, m, text], wait) => {
    const [x0, y0] = at(a), [x1, y1] = at(b), cx = (x0 + x1) / 2 + (y1 - y0) * 0.16, cy = (y0 + y1) / 2 - (x1 - x0) * 0.16; trails.innerHTML = `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}"/>`; post.hidden = false; post.removeAttribute('hidden');
    for (let i = 0; i <= 14; i++) { const u = i / 14, v = 1 - u; post.setAttribute('transform', `translate(${v * v * x0 + 2 * v * u * cx + u * u * x1} ${v * v * y0 + 2 * v * u * cy + u * u * y1})`); await wait(0.045); }
    post.setAttribute('hidden', ''); trails.innerHTML = ''; moods[b] = m; const g = $(svg, `[data-who="${b}"]`); set(g, m); g.classList.remove('hit'); void g.getBoundingClientRect(); g.classList.add('hit'); bubble(b, m, text); count(); await wait(1.25);
  };
  const playSim = async (wait) => { says.innerHTML = ''; for (const g of $$(svg, '[data-who]')) set(g, ''); for (const k in moods) delete moods[k]; count(); for (let r = 0; r < 3; r++) { $(el, '.round').textContent = `Round ${r + 1}`; for (const m of ROUNDS[r]) await send(m, wait); } await wait(1.4); says.innerHTML = ''; };
  const tally = () => { const r = vote(on); $(el, '.verdict .big b').textContent = r.win; $(el, '.gauge i').style.width = `${r.win}%`; $(el, '.v-room .why').textContent = r.veto.length ? `Blocked. ${r.veto.map((n) => WANTS[SEAT.findIndex((s) => s[0] === n)][0]).join(' ')}` : 'Nobody stops it now.'; r.v.forEach((v, i) => set($(el, `[data-seat="${i}"]`), v < -0.25 ? 'no' : v < 0.3 ? 'maybe' : 'yes')); for (const b of $$(el, '[data-line]')) b.setAttribute('aria-pressed', on.has(b.dataset.line)); $(el, '.table').style.setProperty('--n', on.size); };
  const flip = (k) => { if (on.has(k)) on.delete(k); else on.add(k); tally(); };
  const stage = (i) => { for (const l of $$(el, '[data-stage]')) l.classList.toggle('on', +l.dataset.stage === i); };
  const version = (n) => { $(el, '.note-t b').textContent = n + 1; $(el, '.note-b').innerHTML = mail(n); };
  const scored = (n) => { for (const l of $$(el, '[data-try]')) l.classList.toggle('up', +l.dataset.try <= n); $(el, '.v-auto .why').textContent = n < 0 ? '' : TRY[n][2]; };
  const playAuto = async (wait) => { scored(-1); for (let n = 0; n < TRY.length; n++) { version(n); stage(0); await wait(1); stage(1); await wait(0.9); stage(2); await wait(0.6); scored(n); await wait(1.3); if (n < 3) { stage(3); await wait(0.9); } } stage(-1); await wait(1.6); };
  const idea = (i) => { ROOM.forEach((_, p) => { const v = rate(p, i), li = $(el, `[data-p="${p}"]`); $(li, 'b').textContent = v.toFixed(1); $(li, 'i').style.setProperty('--v', `${v * 10}%`); li.style.setProperty('--d', `${p * 40}ms`); }); $(el, '.mean b').textContent = (ROOM.reduce((a, _, p) => a + rate(p, i), 0) / 9).toFixed(1); for (const b of $$(el, '[data-idea]')) b.setAttribute('aria-pressed', +b.dataset.idea === i); };
  tally(); scored(3);
  // after a visitor takes over, the screen they picked still plays once
  const solo = (fn) => { if (env.still) return; const me = live; fn((s) => new Promise((ok, no) => setTimeout(() => (me === live ? ok() : no(0)), s * 1000))).catch(() => {}); };
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const x = b.dataset; if (x.view) { show(x.view); if (x.view === 'sim') solo(playSim); if (x.view === 'auto') solo(playAuto); } else if (x.line) flip(x.line); else if (x.idea) idea(+x.idea); });
  demo(el, env, async (wait) => {
    show('sim'); await playSim(wait);
    show('room'); on.clear(); tally(); await wait(2.4); for (const l of LINES) { flip(l[0]); await wait(2); } await wait(1);
    show('auto'); await playAuto(wait);
    show('talk'); for (let i = 0; i < 3; i++) { idea(i); await wait(2.4); }
  });
}
