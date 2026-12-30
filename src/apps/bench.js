/** The warehouse workbench: SQL with the rows it changes or returns. Finished HTML, the buttons are wired in main.js. */
import { esc } from './kit.js';

const WORDS = /('[^']*')|\b(SELECT|FROM|WHERE|AND|OR|CASE|WHEN|THEN|ELSE|END|AS|IS|NOT|NULL|LEFT|JOIN|ON|OVER|PARTITION|GROUP|ORDER|BY|DESC|WITH|IN|DISTINCT)\b|\b([A-Z][A-Z_]+(?=\())/g;
const paint = (sql) => esc(sql).replace(/&#39;/g, "'").replace(WORDS, (m, s, k) => (s ? `<i>${m}</i>` : k ? `<b>${m}</b>` : `<u>${m}</u>`));
const code = (sql, name) => `<figure class="wq-sql"><figcaption>${esc(name)}</figcaption><pre tabindex="0" aria-label="SQL"><code>${paint(sql)}</code></pre></figure>`;
const cell = (c) => (c[0] === '!' ? `<td class="wq-hit"><span>${esc(c.slice(1))}</span></td>` : `<td>${esc(c)}</td>`);
const grid = (cls, name, t) => `<div class="wq-r wq-${cls}"><table><caption>${name}</caption><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map(cell).join('')}</tr>`).join('')}</tbody></table></div>`;
const tabs = (key, items, label) => `<div class="chips" role="group" aria-label="${label}">${items.map((t, i) => `<button type="button" class="chip" data-for="${key}" data-n="${i}" aria-pressed="${!i}">${esc(t.tab)}</button>`).join('')}</div>`;
const panes = (key, items, draw) => `<div class="wq-p" aria-live="polite">${items.map((t, i) => `<div data-pane="${key}:${i}"${i ? '' : ' class="on"'}>${draw(t)}</div>`).join('')}</div>`;

export const repairs = (r) => `<p class="pl-k">Real SQL, real rows</p><h3 class="mid">${esc(r.title)}</h3><p class="pl-c">${esc(r.text)}</p>${tabs('repair', r.items, 'Which repair')}
${panes('repair', r.items, (t) => `<div class="wq-t"><div><h4>${esc(t.title)}</h4><p>${esc(t.text)}</p></div><p class="wq-n"><b>${t.count[0]}</b> ${esc(t.count[1])}</p></div><div class="wq-g"><div>${grid('was', 'Before', t.before)}${grid('now', 'After', t.after)}</div>${code(t.sql, `${t.file}, shortened`)}</div>`)}
<p class="fine">${esc(r.credit[0])}<a href="${r.credit[3]}" rel="noopener" target="_blank">${esc(r.credit[1])}</a>${esc(r.credit[2])}</p>`;

export const questions = (a) => `<p class="pl-k">Star schema</p><h3 class="mid">${esc(a.title)}</h3><p class="pl-c">${esc(a.text)}</p>${tabs('ask', a.items, 'Which question')}
${panes('ask', a.items, (t) => `<div class="wq-g"><div><p class="wq-a">${esc(t.answer)}</p><div class="wq-r wq-sums"><table><caption>Result</caption><thead><tr>${t.head.map((h) => (h ? `<th scope="col">${esc(h)}</th>` : '<th aria-hidden="true"></th>')).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c, i) => (i === r.length - 1 ? `<td class="wq-bar" aria-hidden="true"><i style="--v:${(c * 100).toFixed(1)}%"></i></td>` : `<td>${esc(c)}</td>`)).join('')}</tr>`).join('')}</tbody></table></div></div>${code(t.sql, 'T-SQL')}</div>`)}
<p class="fine">${esc(a.fine)}</p>`;
