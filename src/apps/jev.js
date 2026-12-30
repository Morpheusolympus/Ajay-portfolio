/** How Jev answers: something to judge, a typed question, and odds. The numbers here are made up. */
import { esc, $, $$, demo } from './kit.js';

const ASK = [
  { kind: 'Pick one', q: 'What would the finance head do with this email?', a: [['Reply', 0.24], ['Ask for proof first', 0.58], ['Ignore it', 0.18]] },
  { kind: 'Score it', q: 'How strong is the opening line?', a: [['Weak', 0.12], ['Fair', 0.31], ['Strong', 0.57]] },
  { kind: 'True or false', q: 'Does it say what happens next?', a: [['True', 0.83], ['False', 0.17]] },
];
export const bars = (i) => ASK[i].a.map((x) => x[1]);
const body = (i) => { const x = ASK[i], top = Math.max(...x.a.map((r) => r[1])); return `<p class="jq">${esc(x.q)}</p><ul>${x.a.map(([l, v]) => `<li${v === top ? ' class="top"' : ''}><span>${esc(l)}</span><i style="--v:${v * 100}%"></i><b>${Math.round(v * 100)}%</b></li>`).join('')}</ul>`; };
export function html() {
  return `<div class="jev"><div class="slip"><small>What it reads</small><p>Close the month four days sooner. Your data stays in your region. Would a 15 minute call help?</p></div><div class="chips" role="group" aria-label="Kinds of question">${ASK.map((x, i) => `<button type="button" class="chip" data-ask="${i}" aria-pressed="${!i}">${x.kind}</button>`).join('')}</div><div class="odds" aria-live="off">${body(0)}</div><p class="made">Made-up numbers, to show the shape of an answer.</p></div>`;
}
export function start(el, env, machine) {
  const go = (i) => { $(el, '.odds').innerHTML = body(i); for (const b of $$(el, '[data-ask]')) b.setAttribute('aria-pressed', +b.dataset.ask === i); if (machine) machine({ bars: bars(i) }); };
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-ask]'); if (b) go(+b.dataset.ask); }); if (machine) machine({ bars: bars(0) });
  demo(el, env, async (wait) => { for (let i = 0; i < 3; i++) { go(i); await wait(4.4); } });
}
