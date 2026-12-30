/**
 * The system design sheet: a numbered drawing, then four tabs of reading.
 * The drawing is made twice at build time from the same boxes and lines, a wide
 * one for desks and a tall one for phones, so its words never get too small.
 * Words and grid positions are in design.js.
 */
import { esc, icon, glyph, $$ } from './kit.js';

const FILL = { cream: '#ece3d6', sky: '#8fc1f7', violet: '#9c84f0', orange: '#f07a16', green: '#4fae5b', yellow: '#f7d417', red: '#e8553f', wood: '#bd8449', silver: '#c5cad0' };
const INK = '#232022', PAPER = '#fff6e6';
const TABS = [['parts', 'What each part does'], ['why', 'Why these choices'], ['safe', 'When things go wrong'], ['fast', 'What makes it fast']];

export function makePlan(widths) {
  const size = (s, f, px) => [...s].reduce((n, c) => n + (widths[f][c] ?? 0.62), 0) * px;
  const wrap = (s, f, px, max) => s.split(' ').reduce((out, w) => { const t = out.length ? `${out.at(-1)} ${w}` : w; if (out.length && size(t, f, px) <= max) out[out.length - 1] = t; else out.push(w); return out; }, []);

  function draw(d, id, wide) {
    const [cols, rows] = wide ? d.wide : d.tall, W = wide ? 1176 : 340, side = wide ? 0 : 15;
    const gapX = wide ? (cols > 5 ? 46 : 62) : 34, gapY = wide ? 40 : 36, bw = (W - side * 2 - gapX * (cols - 1)) / cols, fn = wide ? 16 : 15, fs = wide ? 14.5 : 14, head = 27;
    const at = (n) => (wide ? n.w : n.t);
    const boxes = d.nodes.map((n, i) => { const name = wrap(n.name, 'b', fn, bw - 18), sub = wrap(n.sub, 'r', fs, bw - 18); return { ...n, i, name, sub, h: head + 11 + name.length * (fn + 2) + sub.length * (fs + 2.5) + 6 }; });
    const rowH = Array.from({ length: rows }, (_, r) => Math.max(0, ...boxes.filter((b) => at(b)[1] === r).map((b) => b.h)));
    const rowY = rowH.map((_, r) => rowH.slice(0, r).reduce((a, h) => a + h + gapY, 0));
    for (const b of boxes) { const [c, r] = at(b); b.h = rowH[r]; b.x = side + c * (bw + gapX); b.y = rowY[r]; }
    const by = Object.fromEntries(boxes.map((b) => [b.id, b]));
    const port = (b, s) => { const [e, f = 0.5] = s.split(':'), k = +f; return { e, x: e === 'l' ? b.x : e === 'r' ? b.x + bw : b.x + bw * k, y: e === 't' ? b.y : e === 'b' ? b.y + b.h : b.y + b.h * k }; };
    const flat = (e) => e === 'l' || e === 'r', far = 13, bounds = { l: 0, r: W, t: -3, b: rowY.at(-1) + rowH.at(-1) + 4 };
    const route = (e) => {
      const [s1, s2] = (wide ? e.w : e.t).split(' '), p = port(by[e.a], s1), q = port(by[e.b], s2); let pts;
      if (!wide && e.far) { const gx = p.x - far, gy = q.y + gapY / 2; pts = [[p.x, p.y], [gx, p.y], [gx, gy], [q.x, gy], [q.x, q.y]]; }
      else if (!wide && e.gutter) { const gx = q.x + far, gy = p.y + gapY / 2; pts = [[p.x, p.y], [p.x, gy], [gx, gy], [gx, q.y], [q.x, q.y]]; }
      else if (flat(p.e) && flat(q.e)) { const mx = p.e === q.e ? (p.e === 'l' ? Math.min(p.x, q.x) - far : Math.max(p.x, q.x) + far) : (p.x + q.x) / 2; pts = [[p.x, p.y], [mx, p.y], [mx, q.y], [q.x, q.y]]; }
      else if (!flat(p.e) && !flat(q.e)) { const my = p.e === q.e ? (p.e === 't' ? Math.min(p.y, q.y) - 22 : Math.max(p.y, q.y) + 22) : p.e === 'b' ? q.y - gapY / 2 : p.y - gapY / 2; pts = [[p.x, p.y], [p.x, my], [q.x, my], [q.x, q.y]]; }
      else pts = flat(p.e) ? [[p.x, p.y], [q.x, p.y], [q.x, q.y]] : [[p.x, p.y], [p.x, q.y], [q.x, q.y]];
      pts = pts.filter((v, i) => !i || Math.abs(v[0] - pts[i - 1][0]) + Math.abs(v[1] - pts[i - 1][1]) > 0.5);
      pts = pts.filter((v, i) => !i || i === pts.length - 1 || !((pts[i - 1][0] === v[0] && v[0] === pts[i + 1][0]) || (pts[i - 1][1] === v[1] && v[1] === pts[i + 1][1])));
      for (const [x, y] of pts) { bounds.l = Math.min(bounds.l, x - 4); bounds.r = Math.max(bounds.r, x + 4); bounds.t = Math.min(bounds.t, y - 4); }
      return pts;
    };
    const tip = ([ax, ay], [bx, by2], c) => { const a = (Math.atan2(by2 - ay, bx - ax) * 180) / Math.PI; return `<path d="M0 0L-11 -7V7z" fill="${c}" transform="translate(${bx.toFixed(1)} ${by2.toFixed(1)}) rotate(${a.toFixed(0)})"/>`; };
    const words = [];
    const lines = d.edges.filter((e) => !e.only || (e.only === 'w') === wide).map((e) => {
      const pts = route(e), kind = e.kind || 'data', c = kind === 'bad' ? '#b3301c' : INK, seg = pts.slice(1).map((q, i) => [pts[i], q]);
      const cut = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] - ((b[0] - a[0]) / l) * 8, b[1] - ((b[1] - a[1]) / l) * 8]; };
      const drawn = [...pts.slice(0, -1), cut(...seg.at(-1))]; if (e.both) drawn[0] = cut(pts[1], pts[0]);
      const path = `M${drawn.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}`;
      if (e.l) {
        const [a, b] = !wide && e.far ? seg[2] : seg.reduce((m, s) => (Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]) > Math.hypot(m[1][0] - m[0][0], m[1][1] - m[0][1]) + 1 ? s : m)), level = Math.abs(a[1] - b[1]) < 1;
        const tall = !wide && !level && e.l.length > 18;
        const fits = !level || size(e.l, 'b', 13) + 4 < Math.abs(a[0] - b[0]);
        if (fits) words.push(`<text class="pl-l" x="${((a[0] + b[0]) / 2 + (level ? 0 : tall ? 0 : 7)).toFixed(1)}" y="${((a[1] + b[1]) / 2 + (level ? (e.far && !wide ? 4.5 : -6) : 4.5)).toFixed(1)}" text-anchor="${level || tall ? 'middle' : 'start'}"${tall ? ` transform="rotate(90 ${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}) translate(0 -11)"` : ''}>${esc(e.l)}</text>`);
        if (tall) bounds.r = Math.max(bounds.r, a[0] + 20);
      }
      return `<g class="pl-e ${kind}"><path class="pl-w" d="${path}"/>${kind === 'sig' ? '' : `<path class="pl-p" d="${path}"/>`}${tip(...seg.at(-1), c)}${e.both ? tip(pts[1], pts[0], c) : ''}</g>`;
    }).join('');
    const cards = boxes.map((b) => {
      let y = head + fn + 7; const t = b.name.map((l) => { const s = `<text class="pl-n" x="9" y="${y}">${esc(l)}</text>`; y += fn + 2; return s; }).join('') + b.sub.map((l) => { const s = `<text class="pl-s" x="9" y="${y.toFixed(1)}">${esc(l)}</text>`; y += fs + 2.5; return s; }).join('');
      return `<g class="pl-b${b.note ? ' note' : ''}" data-part="${b.i}" transform="translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})"><rect class="pl-f" width="${bw.toFixed(1)}" height="${b.h.toFixed(1)}"/><rect width="${bw.toFixed(1)}" height="${head}" fill="${FILL[b.c]}"/><rect class="pl-o" width="${bw.toFixed(1)}" height="${b.h.toFixed(1)}"/><path class="pl-o" d="M0 ${head}H${bw.toFixed(1)}"/><rect width="26" height="${head}" fill="${INK}"/><text class="pl-i" x="13" y="19.5">${b.i + 1}</text><g transform="translate(${(bw - 17).toFixed(1)} ${head / 2})" fill="${INK}" shape-rendering="crispEdges">${glyph(b.icon, 17)}</g>${t}</g>`;
    }).join('');
    const lanes = (d.lanes || []).map((l, i) => { const b = boxes.filter((n) => (wide ? n.w[1] : n.t[0]) === i).sort((p, q) => p.y - q.y || p.x - q.x)[0]; bounds.t = Math.min(bounds.t, b.y - 28); return `<text class="pl-h" x="${b.x.toFixed(1)}" y="${(b.y - 10).toFixed(1)}">${esc(l)}</text>`; }).join('');
    const v = [bounds.l - 2, bounds.t, bounds.r - bounds.l + 4, bounds.b - bounds.t];
    return `<svg class="pl ${wide ? 'pl-wide' : 'pl-tall'}" viewBox="${v.map((n) => n.toFixed(1)).join(' ')}" ${wide ? '' : 'aria-hidden="true"'} ${wide ? `role="img" aria-label="Diagram of ${esc(d.title)}. Its numbered parts are described below it."` : ''}>${lines}${cards}${lanes}${words.join('')}</svg>`;
  }

  const table = (t) => `<div class="pl-more"><h4>${esc(t.title)}</h4><table><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c, i) => `<td data-h="${esc(t.head[i])}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const credit = (c) => {
    const w = c.touches.map(([, day]) => 0.5 ** (day / c.half)), sum = w.reduce((a, b) => a + b), col = ['#dc3f2c', '#f7d417', '#3b78de', '#f7d417'];
    const bar = (name, list) => `<div><b>${name}</b><ol>${list.map((v, i) => `<li><i style="--v:${(v * 100).toFixed(1)}%;--c:${col[i]}"></i><strong>${Math.round(v * 100)}%</strong><span>${esc(c.touches[i][0])}</span><small>${c.touches[i][1] ? `${c.touches[i][1]} days before` : 'the day of the sale'}</small></li>`).join('')}</ol></div>`;
    return `<div class="pl-more credit-b"><h4>${esc(c.title)}</h4><p>${esc(c.text)}</p><div class="credit-m">${bar('Linear', w.map(() => 1 / w.length))}${bar('Time decay', w.map((v) => v / sum))}</div></div>`;
  };

  return (d, id) => {
    const item = (s) => `<li${s.note ? ' class="note"' : ''}><h4>${esc(s.t)}</h4><p>${esc(s.x)}</p>${s.note ? '<em>Design note</em>' : ''}</li>`;
    const body = { parts: `<ol class="pl-parts">${d.parts.map(([t, x], i) => `<li data-item="${i}"${d.nodes[i].note ? ' class="note"' : ''}><b>${i + 1}</b><div><h4>${esc(t)}</h4><p>${esc(x)}</p>${d.nodes[i].note ? '<em>Design note</em>' : ''}</div></li>`).join('')}</ol>` };
    for (const k of ['why', 'safe', 'fast']) body[k] = `<ul class="pl-list">${d[k].map(item).join('')}</ul>`;
    return `<p class="pl-k">System design</p><h3 class="mid">${esc(d.title)}</h3><p class="pl-c">${esc(d.context)}</p>
<div class="pl-map">${draw(d, id, true)}${draw(d, id, false)}</div>
<ul class="pl-key"><li><i class="k-data"></i>data</li>${d.edges.some((e) => e.kind === 'sig') ? '<li><i class="k-sig"></i>a signal or a link</li>' : ''}${d.edges.some((e) => e.kind === 'bad') ? '<li><i class="k-bad"></i>sent aside</li>' : ''}<li><i class="k-note"></i>design note: reasoning, not a claim about the build</li></ul>
<div class="chips pl-tabs" role="group" aria-label="About this design">${TABS.map(([k, t], i) => `<button type="button" class="chip" data-tab="${k}" aria-pressed="${!i}" aria-controls="${id}-${k}">${t}</button>`).join('')}</div>
<div class="pl-panes" aria-live="polite">${TABS.map(([k, t], i) => `<div id="${id}-${k}" data-pane-k="${k}"${i ? '' : ' class="on"'}><p class="pl-only">${t}</p>${body[k]}</div>`).join('')}</div>${d.table ? table(d.table) : ''}${d.fixes ? table(d.fixes) : ''}${d.credit ? credit(d.credit) : ''}`;
  };
}

export function start(el, env) {
  const tabs = $$(el, '[data-tab]'), panes = $$(el, '[data-pane-k]'), items = $$(el, '[data-item]');
  const go = (k) => { tabs.forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === k)); panes.forEach((p) => p.classList.toggle('on', p.dataset.paneK === k)); };
  const light = (n) => { $$(el, '[data-part]').forEach((g) => g.classList.toggle('lit', g.dataset.part === n)); items.forEach((i) => i.classList.toggle('lit', i.dataset.item === n)); };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]'); if (b) { light(null); return go(b.dataset.tab); }
    const g = e.target.closest('[data-part]'), i = e.target.closest('[data-item]');
    if (g) { go('parts'); light(g.dataset.part); items[+g.dataset.part].scrollIntoView({ block: 'nearest', behavior: env.still ? 'auto' : 'smooth' }); } else if (i) light(i.dataset.item);
  });
  env.watch(el, (on) => el.classList.toggle('flow', on));
}
