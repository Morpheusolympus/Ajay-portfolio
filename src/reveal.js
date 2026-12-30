/**
 * Old-machine transitions.
 *  - blocks of colour arrive as halftone dots that grow until they join up
 *  - app windows switch on like a tube television: a line, then the picture
 *  - big letters print slightly out of register, then line up
 *  - the photo develops from a black and white print into colour
 *  - a jump to another part fills the screen with that part's colour in dots
 * Everything is plainly there without this file, and with reduced motion it
 * does nothing at all.
 */
const LATE = 'late', done = new WeakSet();

const kind = (el) => (el.classList.contains('win') ? 'tube-on' : 'dots-in');
function show(el, plain) {
  if (done.has(el)) return; done.add(el); el.classList.remove(LATE);
  if (plain) return;
  const k = kind(el); el.classList.add(k);
  const end = (e) => { if (e && e.target !== el) return; el.classList.remove(k); el.removeEventListener('animationend', end); clearTimeout(t); };
  el.addEventListener('animationend', end); const t = setTimeout(end, 1800);
}

export function start(still) {
  if (still || !('IntersectionObserver' in window) || !CSS?.supports?.('mask-image', 'radial-gradient(#000, #000)')) return;
  const els = [...document.querySelectorAll('main .b, main .win')], h = innerHeight;
  const io = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { io.unobserve(e.target); show(e.target); } }, { rootMargin: '0px 0px -7% 0px' });
  for (const el of els) {
    // a window inside a block of colour arrives with its block
    if (el.classList.contains('win') && el.parentElement.closest('.b')) continue;
    const r = el.getBoundingClientRect(); if (r.top < h) { done.add(el); continue; }
    el.classList.add(LATE); io.observe(el);
  }
  // paper has no late parts
  addEventListener('beforeprint', () => els.forEach((el) => show(el, true)));

  const sheet = document.createElement('div'); sheet.className = 'cover'; sheet.setAttribute('aria-hidden', 'true'); sheet.hidden = true; document.body.append(sheet);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)); let busy = false;
  addEventListener('click', async (e) => {
    const a = e.target.closest?.('a[href^="#"]'); if (!a || a.classList.contains('skip') || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const to = document.getElementById(a.hash.slice(1)); if (!to) return; e.preventDefault(); if (busy) return; busy = true;
    // land on the block itself when the link names something inside one
    const block = to.querySelector('.b:not(.coal)') ?? to.closest('.b') ?? to;
    sheet.style.background = getComputedStyle(block).backgroundColor; sheet.hidden = false; sheet.className = 'cover fill-up';
    try {
      await wait(400); location.hash = a.hash; to.scrollIntoView({ block: 'start' });
      for (const el of els) { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) show(el, true); }
      await wait(90); sheet.className = 'cover drain'; await wait(400);
    } finally { sheet.hidden = true; sheet.className = 'cover'; busy = false; }
  });
}
