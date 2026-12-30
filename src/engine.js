/**
 * Runs everything that moves. One clock, one queue: only what is on screen is
 * drawn, about fifteen times a second, and never more than fits in a frame.
 */
import * as a from './scenes/a.js';
import * as b from './scenes/b.js';
import * as c from './scenes/c.js';
import * as d from './scenes/d.js';

const scenes = { ...a, ...b, ...c, ...d };
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const items = new Set(), watchers = new Map();
const io = new IntersectionObserver((list) => { for (const e of list) { const w = watchers.get(e.target); if (!w || w.on === e.isIntersecting) continue; w.on = e.isIntersecting; for (const f of w.fns) f(w.on); } wake(); }, { rootMargin: '60px 0px' });
function watch(el, fn) { let w = watchers.get(el); if (!w) { w = { on: false, fns: [] }; watchers.set(el, w); io.observe(el); } w.fns.push(fn); if (w.on) fn(true); }
const visible = (el) => !document.hidden && !!watchers.get(el)?.on;

let raf = 0, turn = 0;
function wake() { if (!raf) raf = requestAnimationFrame(tick); }
function tick(now) {
  raf = 0; let any = false; const due = [];
  for (const it of items) { if (!it.on || document.hidden) { it.last = 0; continue; } any = true; if (!it.last) it.last = now - it.gap; const dt = now - it.last; if (dt >= it.gap - 4) due.push([it, dt]); }
  // spread the drawing: whoever has waited longest goes first
  due.sort((x, y) => y[1] / y[0].gap - x[1] / x[0].gap); const t0 = performance.now(); turn++;
  for (const [it, dt] of due) { it.t += Math.min(dt, 200) / 1000; it.last = now; try { it.fn(it.t); } catch (e) { items.delete(it); console.error(e); } if (performance.now() - t0 > 9) break; }
  if (any) wake();
}
document.addEventListener('visibilitychange', wake);

export const env = {
  still, watch, visible,
  /** Call `fn(seconds)` while `el` is on screen. With reduced motion it runs only when poked. */
  loop(el, fn, fps = 15) {
    const it = { fn, gap: 1000 / fps, t: 0, last: 0, on: false };
    if (still) { let drawn = false; watch(el, (on) => { if (on && !drawn) { drawn = true; fn(4); } }); return { poke: () => { it.t += 0.4; fn(4 + it.t); } }; }
    items.add(it); watch(el, (on) => { it.on = on; }); return { poke: wake, get t() { return it.t; } };
  },
};

/** Every pixel machine on the page, and a way to reach the ones with a key. */
export const machines = {};
export function mount(el) {
  const s = scenes[el.dataset.scene](), cv = el.querySelector('canvas'), g = cv.getContext('2d'), st = { px: 0.5, py: 0.5, ...JSON.parse(el.dataset.set || '{}') };
  let img, yaw = 0, goal = 0, vel = 0, hold = null; const says = [...document.querySelectorAll(`[data-live="${el.dataset.scene}"]`)].map((n) => [n, n.dataset.k]);
  const draw = (t) => {
    if (s.world) { if (!hold) goal *= 0.93; yaw += (goal - yaw) * 0.35; s.world.spin(s.world.home + (Math.abs(yaw) < 0.006 ? 0 : yaw)); }
    const p = s.draw(t, st); if (!img || img.data.buffer !== p.px.buffer) img = new ImageData(new Uint8ClampedArray(p.px.buffer), p.w, p.h); g.putImageData(img, 0, 0);
    for (const [n, k] of says) { const v = s[k]?.(t, st); if (v !== undefined && v !== n.textContent) n.textContent = v; }
  };
  const loop = env.loop(el, still ? (t) => { for (let i = 14; i >= 0; i--) draw(t - i * 0.12); } : draw);
  const set = (o, again) => { Object.assign(st, o); if (again) st.since = still ? -9 : loop.t; loop.poke(); };
  if (el.dataset.key) machines[el.dataset.key] = { set, st, scene: s, time: () => loop.t || 4 };
  // eyes and gradients follow the pointer
  if (!still) addEventListener('pointermove', (e) => { if (!visible(el)) return; const r = el.getBoundingClientRect(); const at = (d) => Math.max(0, Math.min(1, 0.5 + d / 900)); st.px = at(e.clientX - r.left - r.width / 2); st.py = at(e.clientY - r.top - r.height / 2); st.near = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }, { passive: true });
  el.addEventListener('click', () => { st.tap = loop.t; });
  if (s.world) {
    el.addEventListener('pointerdown', (e) => { hold = { x: e.clientX, from: goal }; el.classList.add('held'); try { el.setPointerCapture(e.pointerId); } catch { /* fine without */ } });
    el.addEventListener('pointermove', (e) => { if (hold) { goal = hold.from + (e.clientX - hold.x) * -0.012; if (still) { yaw = goal; loop.poke(); } } });
    const drop = () => { hold = null; el.classList.remove('held'); }; el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
  }
  return { set };
}
