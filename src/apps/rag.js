/**
 * The website assistant, drawn as a visitor meets it: a chat open on a page.
 * Beside it, the same question as a point among the passages.
 */
import { esc, icon, win, $, $$, demo, type } from './kit.js';
import { noise } from '../pix/pix.js';

const PAGE = [['Plans', 'One flat price per office, billed monthly. The first 14 days are free.'], ['Install', 'Download the installer for Windows or Linux and run it. Setup asks for one folder.'], ['Linux notes', 'On a server, run the installer as a service so backups carry on after a restart.'], ['Security', 'Files are encrypted before they leave your office.'], ['Talk to us', 'Our team answers on weekdays. Leave your email and we write back.']];
const ASK = [
  { q: 'What does it cost?', near: [0, 4, 3], use: [0], a: [['It’s one flat price per office, billed monthly, and the first 14 days are free.', 0]] },
  { q: 'How do I install it?', near: [1, 2, 0], use: [1, 2], a: [['Download the installer for Windows or Linux and pick a folder.', 1], ['On a server, run it as a service so it survives a restart.', 2]] },
  { q: 'Can I talk to someone?', near: [4, 0, 1], use: [4], a: [['Yes. Leave your email and a person takes over this chat.', 4]], person: true },
];
const HUE = ['#f7d417', '#4fae5b', '#2aa198', '#3b78de', '#f07a16'], AT = [[0.22, 0.3], [0.68, 0.25], [0.82, 0.47], [0.44, 0.68], [0.18, 0.78]], STAR = [[0.3, 0.38], [0.72, 0.36], [0.27, 0.7]];
const dots = PAGE.flatMap((_, k) => Array.from({ length: 13 }, (_, i) => { const a = i * 2.4 + k, r = Math.sqrt((i + 0.4) / 13) * 0.105; return { k, x: AT[k][0] + Math.cos(a) * r * 0.86 + (noise(i, k + 3) - 0.5) * 0.02, y: AT[k][1] + Math.sin(a) * r * 1.2, main: i === 0 }; }));
const answer = (n) => { const x = ASK[n]; return `<p class="me">${x.q}</p><div class="bot">${x.a.map(([t, s]) => `<p>${esc(t)} <button type="button" class="cite" data-src="${s}" aria-label="Show the source, ${PAGE[s][0]}">${x.use.indexOf(s) + 1}</button></p>`).join('')}${x.person ? `<p class="hand">${icon('person')} Handing over to a person</p>` : ''}</div>`; };

export function html() {
  return win('tinpot.example', '#4fae5b', `<div class="rag"><div class="site"><header><b>Tinpot</b><span>Backups for small offices</span></header>${PAGE.map(([h, t], i) => `<section data-sec="${i}" style="--c:${HUE[i]}"><i></i><h4>${h}</h4><p>${esc(t)}</p></section>`).join('')}</div>
  <div class="chat"><p class="chat-h">${icon('chat')} Ask Tinpot</p><div class="log">${answer(1)}</div><div class="chips">${ASK.map((a, i) => `<button type="button" class="chip" data-q="${i}" aria-pressed="${i === 1}">${a.q}</button>`).join('')}</div><div class="field"><input aria-label="Your question" readonly tabindex="-1" placeholder="Pick a question above">${icon('play')}</div></div></div>`, 'win-rag', 'Demo, invented company');
}
export function space() {
  const s = STAR[1], near = ASK[1].near;
  return `<svg class="space" viewBox="0 0 400 300" role="img" aria-label="Passages drawn as dots. Passages about the same thing sit together. The question lands among them and lines run to its three nearest passages.">
  <g class="rays">${near.map((k, i) => `<line x1="${s[0] * 400}" y1="${s[1] * 300}" x2="${AT[k][0] * 400}" y2="${AT[k][1] * 300}" style="--i:${i}"/>`).join('')}</g>
  ${dots.map((d) => `<rect x="${(d.x * 400 - 4).toFixed(1)}" y="${(d.y * 300 - 4).toFixed(1)}" width="8" height="8" fill="${HUE[d.k]}" data-dot="${d.k}"/>`).join('')}
  ${PAGE.map((p, k) => `<text x="${AT[k][0] * 400}" y="${AT[k][1] * 300 + 56}" data-tag="${k}">${p[0]}</text>`).join('')}
  <g class="star" transform="translate(${s[0] * 400} ${s[1] * 300})"><path d="M-4 -14h8v10h10v8h-10v10h-8v-10h-10v-8h10z"/></g></svg>`;
}

export function start(el, env, extra) {
  const log = $(el, '.log'), field = $(el, 'input'), map = extra && $(extra, '.space'); let run = 0;
  const light = (list) => { for (const s of $$(el, '[data-sec]')) { const i = list.indexOf(+s.dataset.sec); s.classList.toggle('on', i >= 0); $(s, 'i').textContent = i >= 0 ? i + 1 : ''; } };
  const aim = (n) => { for (const b of $$(el, '[data-q]')) b.setAttribute('aria-pressed', +b.dataset.q === n); if (!map) return; const s = STAR[n]; $(map, '.star').setAttribute('transform', `translate(${s[0] * 400} ${s[1] * 300})`); $$(map, '.rays line').forEach((l, i) => { const k = ASK[n].near[i]; l.setAttribute('x1', s[0] * 400); l.setAttribute('y1', s[1] * 300); l.setAttribute('x2', AT[k][0] * 400); l.setAttribute('y2', AT[k][1] * 300); }); for (const d of $$(map, '[data-dot]')) d.classList.toggle('on', ASK[n].near.includes(+d.dataset.dot)); };
  const ask = async (n, wait) => {
    const x = ASK[n]; field.value = ''; light([]); log.innerHTML = `<p class="me">${x.q}</p><div class="bot"><p class="look">Reading the closest passages</p></div>`; aim(n);
    for (const k of x.near) { for (const s of $$(el, '[data-sec]')) s.classList.toggle('scan', +s.dataset.sec === k); await wait(0.42); } for (const s of $$(el, '[data-sec]')) s.classList.remove('scan');
    const bot = $(log, '.bot'); bot.innerHTML = '';
    for (const [t, s] of x.a) { const p = document.createElement('p'); bot.append(p); for (const word of t.split(' ')) { p.append(`${word} `); await wait(0.055); } p.insertAdjacentHTML('beforeend', `<button type="button" class="cite" data-src="${s}" aria-label="Show the source, ${PAGE[s][0]}">${x.use.indexOf(s) + 1}</button>`); light(x.use.slice(0, x.use.indexOf(s) + 1)); }
    if (x.person) { await wait(0.5); bot.insertAdjacentHTML('beforeend', `<p class="hand">${icon('person')} Handing over to a person</p>`); }
  };
  aim(1); light(ASK[1].use);
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const id = ++run;
    if (b.dataset.q) { if (env.still) { log.innerHTML = answer(+b.dataset.q); aim(+b.dataset.q); light(ASK[+b.dataset.q].use); } else ask(+b.dataset.q, (s) => new Promise((ok, no) => setTimeout(() => (id === run ? ok() : no(0)), s * 1000))).catch(() => {}); }
    if (b.dataset.src) { const s = $(el, `[data-sec="${b.dataset.src}"]`); s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash'); const box = s.parentElement; box.scrollTo?.({ top: s.offsetTop - 60, behavior: env.still ? 'auto' : 'smooth' }); } });
  demo(el, env, async (wait) => { for (let n = 0; n < 3; n++) { await type(field, ASK[n].q, wait); await wait(0.4); run++; await ask(n, wait); await wait(3.4); } });
}
