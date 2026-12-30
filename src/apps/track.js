/** A backend shown as a line of stations. The parcel moves on, and each stop shows what it did to the data. */
import { esc, icon, $, $$, demo } from './kit.js';

export function html(d) {
  return `<div class="track" data-track="${d.id}"><ol class="stops">${d.stops.map((s, i) => `<li><button type="button" data-stop="${i}" aria-pressed="${!i}" aria-label="${esc(s.name)}">${icon(s.icon)}<b>${esc(s.name)}</b></button></li>`).join('')}</ol><i class="parcel" aria-hidden="true"></i>
<div class="panes">${d.stops.map((s, i) => `<section class="pane${i ? '' : ' on'}" data-pane="${i}"><div class="words"><h4>${esc(s.title)}</h4><p>${esc(s.text)}</p>${s.by ? `<p class="by">${esc(s.by)}</p>` : ''}</div><div class="bay" aria-hidden="true">${s.show}</div></section>`).join('')}</div></div>`;
}
export function start(el, env) {
  const stops = $$(el, '[data-stop]'), panes = $$(el, '[data-pane]'), parcel = $(el, '.parcel'); let at = 0;
  const go = (i) => { at = i; stops.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.classList.toggle('done', k < i); }); panes.forEach((p, k) => p.classList.toggle('on', k === i)); const b = stops[i]; parcel.style.transform = `translate(${b.offsetLeft + b.offsetWidth / 2}px, ${b.offsetTop}px)`; };
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-stop]'); if (b) go(+b.dataset.stop); });
  new ResizeObserver(() => go(at)).observe(el);
  demo(el, env, async (wait) => { for (let i = 0; i < stops.length; i++) { go(i); await wait(4.2); } });
}
