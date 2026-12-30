import { detailed } from './content.js';
import { env, machines, mount, still } from './engine.js';
import { plug } from './scenes/b.js';
import * as tide from './apps/tide.js';
import * as net from './apps/net.js';
import * as oracle from './apps/oracle.js';
import * as rag from './apps/rag.js';
import * as jev from './apps/jev.js';
import * as track from './apps/track.js';
import * as plan from './apps/plan.js';
import * as reveal from './reveal.js';

const $ = (q) => document.querySelector(q), $$ = (q) => document.querySelectorAll(q);
document.documentElement.classList.toggle('still', still);
$$('[data-scene]').forEach((el) => { try { mount(el); } catch (e) { console.error(el.dataset.scene, e); } });

if (detailed) {
  const run = { oracle: (el) => oracle.start(el, env), tide: (el) => tide.start(el, env), map: (el) => net.start(el, env, net.MAP), voyage: (el) => net.start(el, env, net.VOYAGE), rag: (el) => rag.start(el, env, $('.map-b')), jev: (el) => jev.start(el, env, (o) => machines.jev?.set(o, true)) };
  $$('[data-app]').forEach((el) => { try { run[el.dataset.app](el); } catch (e) { console.error(el.dataset.app, e); } });
  $$('[data-track]').forEach((el) => track.start(el, env));
}

$$('[data-plan]').forEach((el) => { try { plan.start(el, env); } catch (e) { console.error('plan', e); } });
try { reveal.start(still); } catch (e) { console.error(e); }

// buttons that work a machine
addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const { n, pull, again } = b.dataset, key = b.dataset.for;
  if (key) {
    machines[key]?.set({ n: +n }, true);
    for (const o of $$(`button[data-for="${key}"]`)) o.setAttribute('aria-pressed', o === b);
    for (const p of $$(`[data-pane^="${key}:"]`)) p.classList.toggle('on', p.dataset.pane === `${key}:${n}`);
  }
  if (pull) { const m = machines[pull]; plug(m.st, m.time()); m.set({}); }
  if (again) machines[again]?.set({}, true);
  if (b.dataset.skill) { $('.lcd').innerHTML = $(`#k-${b.dataset.skill}`).innerHTML; for (const o of $$('[data-skill]')) o.setAttribute('aria-pressed', o === b); }
});
for (const r of $$('input[data-for]')) r.addEventListener('input', () => { machines[r.dataset.for]?.set({ v: r.value / 100 }); const o = $(`[data-out="${r.dataset.for}"]`); if (o) o.textContent = `${r.value}%`; });

// copy the address
const copy = $('#copy');
copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(copy.dataset.email); copy.textContent = 'Copied'; machines.mail?.set({}, true); } catch { copy.textContent = 'Press and hold the address'; }
  setTimeout(() => { copy.textContent = 'Copy address'; }, 2400);
});
