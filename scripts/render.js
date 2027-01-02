/** Turns src/content.js into finished HTML at build time, so the page reads without JavaScript. */
import fs from 'node:fs';
import * as c from '../src/content.js';
import * as d from '../src/detail.js';
import * as a from '../src/scenes/a.js';
import * as b from '../src/scenes/b.js';
import * as cc from '../src/scenes/c.js';
import * as dd from '../src/scenes/d.js';
import * as tide from '../src/apps/tide.js';
import * as net from '../src/apps/net.js';
import * as oracle from '../src/apps/oracle.js';
import * as rag from '../src/apps/rag.js';
import * as track from '../src/apps/track.js';
import * as jev from '../src/apps/jev.js';
import { makePlan } from '../src/apps/plan.js';
import { design } from '../src/design.js';
import * as bench from '../src/apps/bench.js';
import * as sql from '../src/sql.js';
import { icon } from '../src/apps/kit.js';

const widths = JSON.parse(fs.readFileSync(new URL('./widths.json', import.meta.url)));
const plan = makePlan(JSON.parse(fs.readFileSync(new URL('./plan-widths.json', import.meta.url))));
const scenes = { ...a, ...b, ...cc, ...dd };
const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Width of the longest line in ems, measured from the real font, so a title always fits its block. */
const ems = (lines) => Math.max(...lines.map((l) => [...l].reduce((n, ch) => n + (widths[ch] ?? 0.75) - 0.035, 0))).toFixed(2);
const big = (tag, lines, id = '', cls = '') => `<${tag}${id ? ` id="${id}"` : ''} class="big ${cls}" style="--ems:${ems(lines)}">${lines.map((l) => `<span>${esc(l)}</span>`).join(' ')}</${tag}>`;
const block = (colour, cls, inner, tag = 'div', attrs = '') => `<${tag} class="b ${colour} ${cls}"${attrs ? ` ${attrs}` : ''}>${inner}</${tag}>`;
/** A pixel machine. `key` lets buttons elsewhere reach it. */
const px = (name, alt, cls = '', o = {}) => {
  const s = scenes[name](), p = s.draw(3, {});
  const labels = (s.labels || []).map((l) => `<span style="left:${((l.x / p.w) * 100).toFixed(2)}%;top:${((l.y / p.h) * 100).toFixed(2)}%">${esc(l.text)}</span>`).join('');
  return `<div class="px ${cls}${s.world ? ' turns' : ''}" data-scene="${name}"${o.key ? ` data-key="${o.key}"` : ''}${o.set ? ` data-set='${JSON.stringify(o.set)}'` : ''} style="--r:${p.w}/${p.h}" ${alt ? `role="img" aria-label="${esc(alt)}"` : 'aria-hidden="true"'}><canvas width="${p.w}" height="${p.h}"></canvas>${labels ? `<div class="tags" aria-hidden="true">${labels}</div>` : ''}</div>`;
};
const pick = (key, list, label) => `<div class="chips pick" role="group" aria-label="${esc(label)}">${list.map((t, i) => `<button type="button" class="chip" data-for="${key}" data-n="${i}" aria-pressed="${!i}">${esc(t)}</button>`).join('')}</div>`;
const panes = (key, list) => `<div class="swap" aria-live="polite">${list.map((t, i) => `<div data-pane="${key}:${i}"${i ? '' : ' class="on"'}>${t}</div>`).join('')}</div>`;
const step = (s, i) => `<div class="step">${i === undefined ? '' : `<b class="num">${i + 1}</b>`}<h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>${s.more ? `<ul class="more">${s.more.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}</div>`;
const live = (scene, k, text) => `<b class="live" data-live="${scene}" data-k="${k}">${text}</b>`;
const app = (name, html) => `<div class="app" data-app="${name}">${html}</div>`;
const caption = (t, h) => `<p class="cap"><b>${esc(t)}</b><span>${esc(h)}</span></p>`;

const by = Object.fromEntries(c.projects.map((p) => [p.id, p]));
const no = (p) => String(c.projects.indexOf(p) + 1);
const head = (p, colour, cls = '', extra = '') => block(colour, `head ${cls}`, `<p class="where"><i>${no(p)}</i>${esc(p.where)}</p>${big('h2', p.title, `${p.id}-t`)}<p class="blurb">${esc(p.blurb)}</p><ul class="tools" aria-label="Built with">${p.tools.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>${extra}`);
const PLAN = { champoracle: 'sky', 'food-delivery': 'sky', 'gcp-architecture': 'yellow', attribution: 'green', warehouse: 'pink', scraping: 'sky', 'knowledge-graph': 'orange', 'rag-assistant': 'cream' };
const sheet = (p) => (design[p.id] ? block(PLAN[p.id], 's12 plan', plan(design[p.id], `${p.id}-d`), 'div', `data-plan id="${p.id}-design"`) : '');
const job = (p, inner, cls = '', after = '') => `<section class="job ${cls}" id="${p.id}" aria-labelledby="${p.id}-t"><div class="sheet">${inner}${sheet(p)}${after}</div></section>`;
const lead = (dir) => `<div class="lead-cable ${dir}" aria-hidden="true"></div>`;

const race = (cls) => block('coal', `race ${cls}`, `${px('race', 'Two machines in a race. The top one lights 36 lamps one by one in 12.5 seconds. The bottom one lights three panels in 1.3 seconds.')}<div class="score"><p><span>36 calls</span>${live('race', 'say', '12.5 s')}</p><p><span>3 batches</span>${live('race', 'say2', '1.3 s')}</p></div>`);

const P = {
  champoracle(p) {
    const x = d.oracle, top = head(p, 'orange', 's6') + block('green', 'pic s6', px('committee', 'Five buyers with televisions for heads sit round a table. Letters fly in and their faces turn from doubt to a smile.', 'big-px'));
    if (!c.detailed) return job(p, top + block('cream', 's4', step(p.steps[0], 0)) + block('yellow', 's4', step(p.steps[1], 1)) + block('pink', 's4', step(p.steps[2], 2)) + race('s12'));
    return job(p, `${top}
      <div class="wide">${caption(x.window, x.hint)}${app('oracle', oracle.html())}</div>
      ${block('yellow', 's8 track-b', `<h3 class="mid">${esc(x.back.title)}</h3>${track.html(x.back)}`)}
      ${block('pink', 's4 mine', `<h3 class="mid">${esc(x.mine[0])}</h3><ul class="ticks">${x.mine[1].map((t) => `<li>${icon('check')}${esc(t)}</li>`).join('')}</ul><p class="fine">${esc(x.mine[2])}</p>`)}
      ${block('cream', 's5 jev-pic', px('jev', 'An old arcade cabinet with the sign Jev. A small robot sits behind glass and a slip of odds comes out of the slot.', 'big-px', { key: 'jev' }))}
      ${block('violet', 's7 jev-b', `${big('h3', x.jev.title)}<p>${esc(x.jev.text)}</p>${app('jev', jev.html())}`)}
      ${block('green', 's7 track-b', `<h3 class="mid">${esc(x.gate.title)}</h3>${track.html(x.gate)}`)}${race('s5')}`, 'long');
  },
  'knowledge-graph'(p) {
    const x = d.graph, top = block('yellow', 'pic s5', px('cabinet', 'A wooden card catalogue. A page feeds in at the top and coloured cards drop into labelled drawers.', 'big-px')) + head(p, 'violet', 's7');
    if (!c.detailed) return job(p, top + p.steps.map((s, i) => block(['cream', 'orange', 'cream'][i], 's4', step(s, i))).join('') + block('wood', 's12 bare', px('board', 'A cork board of cards joined with red string. Older strings fade as time moves on.')), 'flip');
    return job(p, `${top}<div class="wide">${caption(x.window, x.hint)}${app('map', net.html(net.MAP))}</div>${block('cream', 's12 track-b', `<h3 class="mid">${esc(x.back.title)}</h3>${track.html(x.back)}`)}`, 'flip long');
  },
  'rag-assistant'(p) {
    const x = d.rag, top = head(p, 'green', 's7') + block('pink', 'pic s5', px('library', 'A computer beside a shelf of disks. It pulls the three closest disks off the shelf and lists them on its screen.', 'big-px'));
    if (!c.detailed) return job(p, top + p.steps.map((s, i) => block(['cream', 'yellow', 'blue'][i], 's4', step(s, i))).join(''));
    return job(p, `${top}<div class="wide">${caption(x.window, x.hint)}${app('rag', rag.html())}</div>
      ${block('coal', 's5 map-b', `<h3 class="mid">${esc(x.map.title)}</h3><p>${esc(x.map.text)}</p>${rag.space()}`)}
      ${block('yellow', 's7 track-b', `<h3 class="mid">${esc(x.back.title)}</h3>${track.html(x.back)}`)}`, 'long');
  },
  'lake-tide'(p) {
    const x = d.tide, top = block('pink', 'pic s7', px('sea', 'A block of sea cut out like cake. A cargo ship follows a lane between islands and a lighthouse.', 'big-px')) + head(p, 'blue', 's5');
    if (!c.detailed) return job(p, top + p.steps.map((s, i) => block(['cream', 'yellow', 'green'][i], 's4', step(s, i))).join(''), 'flip');
    return job(p, `${top}<div class="wide">${caption(x.window, x.hint)}${app('tide', tide.html())}</div>
      ${block('cream', 's5 load-b', `${big('h3', x.hull.title)}<p>${esc(x.hull.text)}</p><label class="slide">Cargo on board <output data-out="hull">82%</output><input type="range" min="0" max="100" value="82" data-for="hull" aria-label="Cargo on board"></label>`)}
      ${block('sky', 's7 bare', px('hull', 'A cargo ship from the side. The more boxes on her deck, the deeper she sits, and the numbers painted on her bow go under water.', '', { key: 'hull', set: { v: 0.82 } }))}
      ${block('green', 's12 track-b', `<h3 class="mid">${esc(x.back.title)}</h3>${track.html(x.back)}`)}
      ${block('orange', 's4 say-b', `${big('h3', x.voyage.title)}<p>${esc(x.voyage.text)}</p>${px('radar', '')}`)}<div class="s8 fill">${app('voyage', net.html(net.VOYAGE))}</div>
      ${block('violet', 's8 jev-n', `<div><h3 class="mid">${esc(x.jev.title)}</h3><p>${esc(x.jev.text)}</p></div>${px('jev', '')}`)}${block('yellow', 's4 credit', `${icon('globe')}<p>${esc(x.credit)}</p>`)}`, 'flip long');
  },
  scraping: (p) => job(p, `${block('cream', 'pic s5', `${px('claw', 'An arcade claw machine marked Scraper. The claw picks prizes off the pile and drops them in the tray.', 'big-px', { key: 'claw' })}`)}${head(p, 'red', 's7')}
    ${block('yellow', 's5 spread', `${step(p.steps[0], 0)}${px('saves', 'A strip of pages being read. A bookmark moves along with the last finished page.')}<p class="live line" data-live="claw" data-k="say">Running</p><button type="button" class="btn" data-pull="claw">Pull the plug</button>`)}
    ${block('pink', 's7 win-b', `${px('windows', 'Two browser windows load the same page. The left one loads everything in 11.2 seconds. The right one blocks heavy parts and finishes in 6.4.')}<div class="score ink"><p><span>Everything</span>${live('windows', 'say', '11.2 s')}</p><p><span>Heavy parts blocked</span>${live('windows', 'say2', '6.4 s')}</p></div>${step(p.steps[1], 1)}`)}`, 'flip'),
  'food-delivery': (p) => job(p, `${head(p, 'cream', 's5')}${block('yellow', 'pic s7', px('belt', 'A conveyor belt of takeaway meals runs through a scanner and splits into two lanes, one for delivered orders and one for the rest.', 'big-px', { key: 'belt' }))}
    ${block('orange', 's4', `${px('dag', 'Five round lamps joined by lines light up in order, like tasks in a workflow.')}${step(p.steps[0], 0)}`)}${block('blue', 's4', `${px('split', 'Orders drop onto a flap that tips them left or right into two bins.')}${step(p.steps[1], 1)}<button type="button" class="btn" data-again="belt">Drop a new file</button>`)}${block('green', 's4', `${px('days', 'Seven file boxes in a row, one for each day. Only one of them is lifted out.', '', { key: 'days' })}${step(p.steps[2], 2)}`)}`),
  'gcp-architecture': (p) => job(p, `${block('coal', 'pic s7 bare', px('patch', 'A switchboard of Google Cloud services. Cables plug into a different set of sockets for streaming, batch and lookup work.', '', { key: 'patch' }))}${head(p, 'green', 's5')}
    ${block('cream', 's12 row', `${pick('patch', ['Streaming', 'Batch', 'Lookup'], 'Kind of work')}${panes('patch', p.steps.map((s) => step(s)))}`)}`, 'flip'),
  attribution: (p) => job(p, `${head(p, 'violet', 's7')}${block('pink', 'pic s5', px('register', 'A purple cash register rings up a sale, opens its drawer and stacks coins for three channels.', 'big-px', { key: 'register', set: { n: 2 } }))}
    ${block('yellow', 's4', `${step(p.steps[0], 0)}<p class="ask">Who gets the credit for this sale?</p><div class="chips pick" role="group" aria-label="Way of sharing credit">${['First touch', 'Last touch', 'Even split'].map((t, i) => `<button type="button" class="chip" data-for="register" data-n="${i}" aria-pressed="${i === 2}">${t}</button>`).join('')}</div><p class="key"><i style="--c:#dc3f2c"></i>Ads <i style="--c:#f7d417"></i>Email <i style="--c:#3b78de"></i>Search</p><p class="fine">Made-up sale, three common ways to share it.</p>`)}
    ${block('sky', 's3 mid-px', px('sieve', 'Rows of data fall through three sieves. Bad rows are thrown out into a red bin.'))}${block('cream', 's5', `${step(p.steps[1], 1)}${px('gauges', 'Three dials for acquisition cost, lifetime value and return on ad spend.')}${step(p.steps[2], 2)}`)}`),
  warehouse: (p) => job(p, `${block('orange', 'pic tall s5', px('tower', 'A cut open warehouse with three floors: a brown jumble, silver boxes in rows, and gold boxes around one gold crate. A lift carries boxes up.', 'big-px', { key: 'tower' }))}
    <div class="s7 stackcol">${head(p, 'yellow', '')}${block('cream', '', `${pick('tower', ['Bronze', 'Silver', 'Gold'], 'Floor')}${panes('tower', p.steps.map((s) => step(s)))}`)}</div>`, 'flip', block('cream', 's12 plan wq', bench.repairs(sql.repair), 'div', 'id="warehouse-sql"') + block('yellow', 's12 plan wq', bench.questions(sql.ask))),
};

const usedAt = (skill) => c.projects.filter((p) => p.tools.includes(skill));
const places = (skill) => [...(c.corizoTools.includes(skill) ? [['#experience', 'Work at Corizo']] : []), ...usedAt(skill).map((p) => [`#${p.id}`, p.name])];
const lcd = (skill) => `<b>${esc(skill)}</b><span>${places(skill).map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('')}</span>`;
const TINT = { champoracle: 'orange', 'lake-tide': 'blue', 'knowledge-graph': 'violet', 'rag-assistant': 'green', scraping: 'red', 'food-delivery': 'yellow', 'gcp-architecture': 'green', attribution: 'pink', warehouse: 'orange' };

export function renderBody() {
  const { person } = c, count = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][c.projects.length];
  const out = (href, label, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${href}" rel="me noopener" target="_blank">${label}</a>`;
  const resume = (label, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="./${person.resume}" type="application/pdf" download>${label}</a>`;
  const first = c.skills[0].items[0];
  return `
<a class="skip" href="#main">Skip to the content</a>
<header class="bar"><a href="#top" class="me">Ajay<span> Karthik Pogula</span></a><nav aria-label="Main"><a href="#work">Work</a><a href="#experience">Jobs</a><a href="#skills">Skills</a><a href="#contact">Contact</a></nav></header>
<main id="main">
<section class="hero" id="top"><div class="sheet">
  ${block('cream', 'id s8', `<div class="face">${px('aura', '')}<img src="./src/ajay-karthik.webp" alt="Ajay Karthik Pogula in a navy blazer and white shirt" width="900" height="968" fetchpriority="high">
    <svg class="sticker db" viewBox="0 0 60 66" aria-hidden="true"><path class="o" d="M30 2c15 0 27 5 27 12v38c0 7-12 12-27 12S3 59 3 52V14C3 7 15 2 30 2z"/><path class="f" d="M30 5c13 0 24 4 24 9v38c0 5-11 9-24 9S6 57 6 52V14c0-5 11-9 24-9z"/><path class="l" d="M6 14c0 5 11 9 24 9s24-4 24-9M6 27c0 5 11 9 24 9s24-4 24-9"/><path class="k" d="M20 40h4v6h-4zM36 40h4v6h-4zM21 50q9 7 18 0"/></svg></div>
    <div class="card">${big('h1', person.nameLines)}<p class="role">${esc(person.role)}</p>
    <dl><div><dt>Based in</dt><dd>${esc(person.place)}</dd></div><div><dt>Working at</dt><dd>Champion Infometrics</dd></div><div><dt>Certified</dt><dd>Google Cloud</dd></div></dl>
    <ul class="links"><li>${out(person.github, `${icon('cut')}GitHub`)}</li><li>${out(person.linkedin, `${icon('people')}LinkedIn`)}</li><li><a href="#contact">${icon('mail')}Email</a></li><li>${resume(`${icon('down')}Resume`)}</li></ul></div>`)}
  <a class="b cream tube s4" href="#work" aria-label="See the work">${px('tube', '')}<span class="big" style="--ems:${ems(c.hero.hello)}">${c.hero.hello.map((l) => `<span>${esc(l)}</span>`).join(' ')}</span></a>
  ${block('yellow', 'about s12', `<div class="tell">${big('h2', c.hero.title)}<p>${esc(c.hero.lead)}</p><p>${esc(c.hero.now)}</p><p class="acts"><a class="btn" href="#work">See the work</a><a class="btn line" href="#contact">Get in touch</a>${resume('Download resume', 'btn line')}</p></div>${px('boot', 'An old desktop computer with a keyboard and a mug. It says hello and loads nine jobs. Its screen follows your pointer.', 'break')}`)}
</div></section>

<section class="numbers" aria-label="Three results"><div class="sheet">
  ${c.numbers.map((n, i) => block(['green', 'orange', 'pink'][i], `result s4`, `${px(['alarm', 'packs', 'watch'][i], ['A ringing alarm clock.', 'A tall stack of small parcels becomes three big ones.', 'A stopwatch.'][i])}<h2><b>${esc(n.big).replace('&gt;', '<i>to</i>')}</b> <small>${esc(n.unit)}</small><span>${esc(n.title)}</span></h2><p>${esc(n.text)}</p>`)).join('')}
</div></section>

<section class="index" id="work" aria-labelledby="work-t"><div class="sheet">${block('cream', 's12', `<header>${big('h2', [`${count} projects`], 'work-t')}<p>Each one has its own machine. Drag the solid ones to turn them, press the buttons, pull the ships and people around. The records inside are made up.</p>
  <p class="wq-short"><b>Short on time?</b> ${c.shortcuts.map(([t, h]) => `<a href="#${h}">${esc(t)}</a>`).join('')}</p></header>
  <ol class="disks">${c.projects.map((p) => `<li><a class="disk ${TINT[p.id]}" href="#${p.id}"><i></i><span><strong>${esc(p.name)}</strong>${esc(p.line)}</span></a></li>`).join('')}</ol>`)}</div></section>
${c.projects.map((p, i) => P[p.id](p) + (i < c.projects.length - 1 ? lead(i % 2 ? 'l' : 'r') : '')).join('')}

<section class="jobs" id="experience" aria-labelledby="exp-t"><div class="sheet">
  ${block('yellow', 's12 title', big('h2', ['Experience'], 'exp-t'))}
  ${c.experience.map((j, i) => block(['cream', 'sky'][i], `punch s${i ? 5 : 7}`, `<header>${big('h3', [j.company])}<p><b>${esc(j.title)}</b><span>${esc(j.dates)}</span></p></header><ul>${j.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`, 'article')).join('')}
</div></section>

<section class="skills" id="skills" aria-labelledby="skills-t"><div class="sheet">${block('green', 's12', `<header>${big('h2', ['Skills'], 'skills-t')}<p>Press a raised key to see where I used it.</p></header>
  <div class="board"><div class="lcd" aria-live="polite">${lcd(first)}</div>${c.skills.map((g, gi) => `<h3>${esc(g.group)}</h3><ul class="keys${gi ? ' small' : ''}">${g.items.map((s) => `<li>${places(s).length ? `<button type="button" data-skill="${slug(s)}" aria-pressed="${s === first}">${esc(s)}</button>` : `<span>${esc(s)}</span>`}</li>`).join('')}</ul>`).join('')}</div>
  ${c.skills.flatMap((g) => g.items).filter((s) => places(s).length).map((s) => `<template id="k-${slug(s)}">${lcd(s)}</template>`).join('')}`)}</div></section>

<section class="proof" aria-labelledby="cert-t"><div class="sheet">
  ${block('orange', 's7 certs', `${big('h2', ['Certified'], 'cert-t')}<ul>${c.certifications.map(([n, w], i) => `<li>${px('seal', '', '', { set: { c: ['#3b78de', '#4fae5b', '#f7d417', '#7a5be0'][i] } })}<p><strong>${esc(n)}</strong><span>${esc(w)}</span></p></li>`).join('')}</ul>`)}
  ${block('pink', 's5 edu', `${big('h2', ['Education'])}<h3>${esc(c.education.degree)}</h3><p>${esc(c.education.school)}</p><p>${esc(c.education.dates)}</p><p>${esc(c.education.grade)}</p>${px('books', 'Three thick books with a graduation cap hopping on top.', 'break')}`)}
</div></section>

<section class="contact" id="contact" aria-labelledby="contact-t"><div class="sheet">${block('blue', 's12', `<div class="tell">${big('h2', c.contact.title, 'contact-t')}<p>${esc(c.contact.text)}</p>
  <p class="mail"><a href="mailto:${person.email}">${person.email.replace('@', '<wbr>@')}</a></p>
  <p class="acts"><button type="button" class="btn" id="copy" data-email="${person.email}">Copy address</button>${out(person.github, 'GitHub', 'btn line')}${out(person.linkedin, 'LinkedIn', 'btn line')}${resume('Download resume', 'btn line')}</p></div>${px('mailbox', 'A blue mailbox. A letter slides in and the flag goes up.', 'break', { key: 'mail' })}`)}</div></section>
</main>
<footer><p>${esc(person.name)}, ${esc(person.role)}, ${esc(person.place)}</p><a href="#top">Back to the top</a></footer>`;
}

export function renderHead(site) {
  const { meta, person } = c;
  const url = site ? site.replace(/\/$/, '') : '';
  const ld = { '@context': 'https://schema.org', '@type': 'Person', name: person.name, jobTitle: person.role, email: `mailto:${person.email}`, address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' }, sameAs: [person.github, person.linkedin], ...(url ? { url } : {}) };
  return `<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="theme-color" content="#171a19">
<meta property="og:type" content="profile"><meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:image" content="${url}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Ajay Karthik Pogula on an ID card beside a pixel art desktop computer">
${url ? `<meta property="og:url" content="${url}/"><link rel="canonical" href="${url}/">` : ''}
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}
