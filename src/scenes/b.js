import { World, Pic, clamp, lerp, ease, out, fract, noise, bayer, mix, C, box, cyl, ball, turn, show } from '../pix/pix.js';
import { K, computer, keyboard, floppy } from './parts.js';
const TAU = Math.PI * 2;
export const TYPES = [K.red, K.blue, K.yellow, K.violet];

/* Knowledge graph: a card catalogue that files what it reads. */
export function cabinet() {
  const W = new World(190, 214, { yaw: 0.62, pitch: 0.45, ox: 92, oy: 176, zoom: 1.1 }), DW = 24, DH = 15;
  const front = (u, v) => {
    const a = (u - 5) % (DW + 1), b = (v - 6) % (DH + 2); if (u < 5 || u > 79 || v < 6 || v > 107) return 0;
    if (a < 1 || b < 1 || a > DW - 1 || b > DH) return C('#5c3115');
    if (a > 5 && a < 18 && b > 3 && b < 7.4) return C('#f4e6c8'); if (Math.hypot(a - 11.5, b - 11) < 1.7) return C('#f0c34a'); return 0;
  };
  W.add(box(-42, -20, 4, 84, 44, 112, K.wood, { front, right: (u, v) => ((u | 0) % 11 === 0 ? C('#a8602e') : 0) }), box(-45, -23, 0, 90, 50, 4, '#8a4a20'), box(-45, -23, 116, 90, 50, 4, '#8a4a20'));
  for (let i = 0; i < 9; i++) W.add(box(-32 + (i % 3), -10 + (i % 2), 120 + i * 1.6, 34, 26, 1.4, i % 3 ? '#fbf3e2' : '#e6d8bf', { m: turn((i % 5 - 2) * 0.05) }));
  W.add(cyl(26, 6, 120, 8, 2.5, K.coal), cyl(26, 6, 122, 1.3, 17, K.coal), cyl(26, 0, 138, 11, 6, K.green, { side: (u, v) => (v > 4.6 ? { glow: C('#fff1a8') } : 0) }));
  const slots = [[0, 4], [2, 2], [1, 1], [0, 2], [2, 4], [1, 3]];
  return { world: W, draw(t) {
    W.begin(); const c = t / 2.1, n = Math.floor(c), f = c - n;
    for (const [q, k] of [[slots[n % 6], f], [slots[(n + 5) % 6], f + 1]]) {
      const e = k < 1 ? out(k / 0.35) : 1 - ease((k - 1) / 0.35); if (e <= 0.01) continue;
      const x = -37 + q[0] * (DW + 1), z = 4 + 112 - 6 - (q[1] + 1) * (DH + 2) + 1, L = 30 * e, col = TYPES[(q[0] + q[1]) % 4];
      W.move(box(x + 0.5, -20 - L, z + 1, DW - 2, L, DH - 3, '#d98a48', { front: (u, v) => front(u + 6, v + 6.4) || 0, top: (u, v) => (u < 1.4 || u > DW - 3.4 || v < 1.4 ? 0 : C((v | 0) % 3 === 0 ? '#cbb893' : '#fbf3e2')) }));
      for (let i = 0; i < 3; i++) if (L > 8 + i * 8) W.move(box(x + 3 + i * 2, -20 - L + 5 + i * 7, z + 6, DW - 9, 1.2, 14 + i * 1.5, i === 1 ? col : '#fbf3e2'));
    }
    for (let i = 0; i < 4; i++) { // cards leave the pile and drop into the open drawer
      const u = fract(t / 2.1 + i * 0.03) * 1.5 - i * 0.1; if (u < 0 || u > 1) continue; const q = slots[n % 6], e = ease(u);
      W.move(box(lerp(-20, -30 + q[0] * (DW + 1), e), lerp(0, -44, e), lerp(134, 116 - q[1] * 17, e * e) + Math.sin(u * Math.PI) * 22, 13, 9, 1.2, TYPES[(q[0] + q[1] + i) % 4], { m: turn(u * 5, u * 4) }));
    }
    return W.pic;
  } };
}

/* The cork board: notes pinned up and joined by string, in the order things happened. */
const NOTES = [[14, 18, 0], [66, 10, 1], [122, 20, 2], [176, 12, 0], [32, 64, 3], [88, 56, 1], [146, 66, 3], [188, 58, 2], [12, 108, 2], [64, 106, 0], [118, 110, 1], [172, 108, 3]];
const STRINGS = [[0, 1, 0.06], [1, 5, 0.14], [0, 4, 0.2], [5, 2, 0.28], [2, 3, 0.34], [4, 9, 0.42], [5, 6, 0.5], [6, 7, 0.56], [8, 9, 0.64], [9, 10, 0.7], [6, 10, 0.78], [10, 11, 0.85], [7, 11, 0.92], [3, 7, 0.97]];
const ICON = [['  xx  ', ' xxxx ', ' xxxx ', '  xx  ', ' xxxx ', 'xxxxxx', 'xxxxxx'], ['xxxx  ', 'x xx  ', 'xxxxxx', 'x xx x', 'xxxxxx', 'x xx x', 'xxxxxx'], ['   xx ', '  xx  ', ' xxxx ', '  xx  ', '  xx  ', ' xx   ', ' x    '], ['xxxxxx', 'x    x', 'x xx x', 'x    x', 'x xx x', 'x    x', 'xxxxxx']];
export function board() {
  const w = 228, h = 156, bg = new Pic(w, h), p = new Pic(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = noise(x, y) * 0.6 + noise(x >> 1, y >> 1) * 0.4; bg.set(x, y, v > 0.76 ? '#a4683a' : v > 0.5 ? '#d39a62' : v > 0.22 ? '#c78a52' : '#e3b27c'); }
  bg.rect(0, 0, w, 5, '#7a4222').rect(0, h - 5, w, 5, '#5c3115').rect(0, 0, 5, h, '#7a4222').rect(w - 5, 0, 5, h, '#5c3115').frame(4, 4, w - 8, h - 8, '#4a2610');
  const pin = NOTES.map(([x, y]) => [x + 16, y + 3]);
  return { draw(t, s) {
    const v = s.v ?? 1; p.px.set(bg.px);
    NOTES.forEach(([x, y, k], i) => {
      const born = Math.min(...STRINGS.filter((q) => q[0] === i || q[1] === i).map((q) => q[2])) - 0.05, e = out((v - born) / 0.05); if (e <= 0) return;
      const dy = (1 - e) * -14; p.rect(x + 2, y + 3 + dy, 32, 32, '#8a5228'); p.rect(x, y + dy, 32, 32, i % 3 ? '#fbf3e2' : '#efe2c6'); p.rect(x, y + 28 + dy, 32, 4, TYPES[k]);
      p.sprite(ICON[k], x + 4, y + 9 + dy, { x: TYPES[k] }, 2); for (let j = 0; j < 4; j++) p.rect(x + 19, y + 10 + j * 4 + dy, j % 2 ? 7 : 10, 1, '#8d8073');
    });
    STRINGS.forEach(([a, b, at], i) => {
      const e = clamp((v - at) / 0.05); if (e <= 0) return; const A = pin[a], B = pin[b], n = Math.ceil(Math.hypot(A[0] - B[0], A[1] - B[1])), sag = 5 + Math.sin(t * 1.3 + i) * 1.1, fresh = clamp(1 - (v - at) / 0.12);
      for (let q = 0; q <= n * e; q++) { const u = q / n, x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u) + Math.sin(u * Math.PI) * sag; p.set(x, y + 2, '#8a5228'); p.set(x, y, fresh > 0.05 ? '#ff6a4d' : '#c42a1c'); p.set(x, y + 1, '#8f1a12'); }
      const u = fract(t * 0.3 + i * 0.37); if (e >= 1) { const x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u) + Math.sin(u * Math.PI) * sag; p.rect(x - 1, y - 1, 3, 3, '#fff3b0'); }
    });
    pin.forEach(([x, y], i) => { const born = Math.min(...STRINGS.filter((q) => q[0] === i || q[1] === i).map((q) => q[2])); if (v >= born) { p.disc(x, y, 2.6, K.red, '#8f1a12'); p.set(x - 1, y - 1, '#fff'); } });
    return p;
  } };
}

/* RAG assistant: the computer pulls the closest disks off the shelf. */
const DISKS = [K.yellow, K.green, K.violet];
const PULL = [[2, 4, 7], [12, 15, 18], [22, 25, 27]];
export function library() {
  const W = new World(250, 206, { yaw: 0.52, pitch: 0.44, ox: 116, oy: 150, zoom: 1.08 }), scr = new Pic(58, 42), pc = computer(-6, -44, 0, scr, { body: K.putty });
  const X = -88, Y = 22, CW = 82;
  W.add(box(X - 4, Y + 20, 0, CW, 4, 92, '#8a4a20'), box(X - 4, Y, 0, 4, 22, 92, K.wood), box(X + CW - 8, Y, 0, 4, 22, 92, K.wood), box(X - 6, Y - 1, 88, CW + 4, 26, 5, '#8a4a20'));
  for (let i = 0; i < 3; i++) W.add(box(X, Y, 2 + i * 29, CW - 8, 20, 4, K.wood));
  W.add(pc.base, keyboard(-10, -84, 0, 84, 28));
  W.add(cyl(X + 16, Y + 12, 93, 8, 9, K.red), ball(X + 16, Y + 12, 110, 11, K.green, { side: (u, v) => (Math.abs(((u + 180) % 40) - 20) < 3 ? C('#2f7d3c') : 0) }), box(X + 40, Y + 4, 93, 22, 14, 10, K.blue), box(X + 43, Y + 5, 103, 18, 12, 6, K.cream));
  return { world: W, draw(t, s) {
    const q = s.n || 0, T = t - (s.since || 0), pull = PULL[q];
    W.begin();
    for (let i = 0; i < 30; i++) {
      const r = Math.floor(i / 10), c = i % 10, k = pull.indexOf(i), x = X + 3 + c * 7, z = 6 + (2 - r) * 29, col = i % 3 === 1 ? mix(DISKS[r], '#ffffff', 0.25) : DISKS[r];
      const e = k < 0 ? 0 : out((T - 0.5 - k * 0.28) / 0.6), g = k < 0 ? 0 : ease((T - 1.3 - k * 0.3) / 0.7), h = Math.sin(t * 2 + k) * 1.5 * e;
      const lab = { left: 0, front: (u, v) => (v > 4 && v < 13 ? C('#f4ecdf') : 0), right: (u, v) => (v < 6 && u > 4 && u < 13 ? C('#cfc6bd') : v > 8 && u > 3 && u < 15 ? C((v | 0) % 3 ? '#f4ecdf' : '#cdbfae') : 0) };
      W.move(box(lerp(x, -2 + k * 24, g), Y + 1 - e * 22 + g * 6, lerp(z, 92, g) + h, 4.4, 18, 19, col, k < 0 ? lab : { ...lab, m: turn(g * 1.2) }));
    }
    scr.clear(K.night);
    if (T < 1.9) { scr.text('?', 24, 9, K.yellow, 3); } else { const n = clamp((T - 1.9) / 0.9); for (let i = 0; i < 3; i++) { scr.rect(5, 6 + i * 11, 8, 7, DISKS[q]); scr.rect(17, 7 + i * 11, 34 * clamp(n * 3 - i), 2, K.glow); scr.rect(17, 11 + i * 11, 24 * clamp(n * 3 - i - 0.3), 1, K.mint); } if (t % 1 < 0.5) scr.rect(5, 38, 4, 1, K.mint); }
    return W.move(pc.glass).pic;
  } };
}

/* Scraping: a claw machine. Pull the plug and it waits, then goes on. */
const ROWS = 24, PER = 2.6;
export function plug(s, t) { if (s.stop !== undefined && t - s.stop < 2.6) return; s.lost = (s.lost || 0) + (s.stop !== undefined ? 2.6 : 0); s.stop = t; }
const run = (t, s) => { const since = s.stop === undefined ? 99 : t - s.stop, held = (s.lost || 0) + (s.stop === undefined ? 0 : clamp(since, 0, 2.6)); return { c: Math.max(0, t - held) / PER + 8, dead: since < 2.6, back: since >= 2.6 && since < 5 }; };
export function claw() {
  const W = new World(176, 236, { yaw: 0.6, pitch: 0.42, ox: 84, oy: 204, zoom: 1.12 }), B = 66, D = 58, x0 = -B / 2, y0 = -D / 2, z0 = 48, zt = 126;
  const sign = new Pic(58, 16);
  W.add(box(x0, y0, 0, B, D, z0, K.red, { front: (u, v) => (u > 38 && u < 58 && v > 18 && v < 40 ? C(K.ink) : u > 36 && u < 60 && v > 16 && v < 42 ? C(K.cream) : v > 6 && v < 10 ? C(K.yellow) : 0), right: (u, v) => (v > 6 && v < 10 ? C(K.yellow) : 0) }));
  W.add(box(x0 + 5, y0 - 10, z0 - 14, 26, 10, 5, K.cream), cyl(x0 + 12, y0 - 5, z0 - 9, 1.2, 9, K.coal), ball(x0 + 12, y0 - 5, z0 + 2, 3.4, K.yellow), cyl(x0 + 24, y0 - 5, z0 - 9, 3, 2.2, K.green));
  W.add(box(x0, y0 + D - 3, z0, B, 3, zt - z0, '#8fd0ea', { front: (u, v) => (((u + v) | 0) % 26 < 5 ? C('#c9ecf8') : C('#7fc3e2')) }), box(x0, y0, z0, 3, D, zt - z0, '#8fd0ea', { right: (u, v) => (((u + v) | 0) % 26 < 5 ? C('#c9ecf8') : C('#7fc3e2')) }));
  for (const [x, y] of [[x0, y0], [x0 + B - 3, y0], [x0 + B - 3, y0 + D - 3]]) W.add(box(x, y, z0, 3, 3, zt - z0, K.cream));
  W.add(box(x0 - 2, y0 - 2, zt, B + 4, D + 4, 22, K.red, { right: (u, v) => (v > 3 && v < 19 && ((u + 2) | 0) % 8 < 4 && Math.abs(v - 11) < 2 ? C(K.yellow) : 0) }));
  // what is in the tank
  const cols = [K.yellow, K.blue, K.green, K.pink, K.violet, K.cream, K.orange];
  for (let i = 0; i < 46; i++) { const a = noise(i * 7, 3), b = noise(i * 5, 11), x = x0 + 9 + a * (B - 34), y = y0 + 9 + b * (D - 20), z = z0 + 3 + noise(i, 40) * 12; W.add(i % 3 ? ball(x, y, z + 2, 5.4, cols[i % 7]) : box(x - 5, y - 4, z, 11, 8, 6, cols[i % 7], { m: turn(a * 3, b * 0.6) })); }
  return { world: W,
    say: (t, s) => { const { c, dead, back } = run(t, s), row = Math.floor(c) % (ROWS + 1); return dead ? `Unplugged at row ${row}` : back ? `Carrying on from row ${Math.min(ROWS, row + 1)}` : row >= ROWS ? 'Dataset ready' : `Row ${row} of ${ROWS} saved`; },
    draw(t, s) {
      const { c, dead } = run(t, s), f = fract(c), n = Math.floor(c), tx = x0 + 14 + noise(n, 77) * (B - 40), chute = x0 + B - 14, wob = Math.sin(t * (dead ? 2.2 : 5)) * 1.1;
      const x = f < 0.2 ? lerp(chute, tx, ease(f / 0.2)) : f < 0.62 ? tx : f < 0.84 ? lerp(tx, chute, ease((f - 0.62) / 0.2)) : chute, dn = f < 0.2 ? 0 : f < 0.4 ? ease((f - 0.2) / 0.2) : f < 0.62 ? 1 - ease((f - 0.42) / 0.2) : 0, z = lerp(104, 70, dn), got = f > 0.4, open = f < 0.38 || f > 0.86 ? 1 : 0.35;
      W.begin();
      sign.clear(dead ? '#3a2226' : K.ink); sign.text('SCRAPER', 9, 5, dead ? '#6b4a48' : Math.floor(t * 3) % 6 === 0 ? K.cream : K.yellow);
      for (let i = 0; i < 15; i++) for (const y of [0, 15]) sign.rect(i * 4 + 1, y, 2, 1, dead ? '#5a3a38' : (i + Math.floor(t * 5)) % 3 ? '#7a5a20' : '#fff3b0');
      W.move(box(x0 + 2, y0 - 2.8, zt + 3, 58, 0.8, 16, K.ink, { front: show(sign, 0, 0, 1, true), soft: 1 }));
      W.move(box(x0 + 4, -2, zt - 5, B - 8, 4, 3, K.coal), box(x - 5, -5, zt - 8, 10, 10, 4, K.cream), box(x - 0.7 + wob * 0.3, -0.7, z + 9, 1.4, 1.4, zt - 8 - z - 9, K.ink), cyl(x + wob, 0, z + 3, 5, 7, K.coal));
      for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.4, r = 4 + open * 5; W.move(box(x + wob + Math.cos(a) * r - 1, Math.sin(a) * r - 1, z - 6, 2.2, 2.2, 10, K.cream)); }
      if (got && f < 0.86) W.move(ball(x + wob, 0, z - 4, 5.2, cols[n % 7]));
      if (f >= 0.86) { const e = (f - 0.86) / 0.14; W.move(ball(chute, 0, lerp(z - 4, z0 + 4, e * e), 5.2, cols[n % 7])); }
      if (f < 0.3 && n > 8) { const e = f / 0.3; W.move(box(x0 + 40, y0 - 2 - out(e) * 24, lerp(20, 0, e * e), 16, 11, 2, cols[(n - 1) % 7], { m: turn(e * 0.7) })); }
      const P = W.pic, [a, b] = W.at(x0 + 8, y0, zt - 6); // light on the glass
      for (let i = 0; i < 34; i++) { P.set(a + i * 0.35 + 6, b + 44 - i * 1.3, '#eafaff'); P.set(a + i * 0.35 + 8, b + 44 - i * 1.3, '#eafaff'); }
      if (dead) for (let y = 0; y < W.h; y++) for (let q = y & 1; q < W.w; q += 2) { const k = y * W.w + q; if (P.px[k] >>> 24 === 255) P.px[k] = mix(P.px[k], '#1b1220', 0.62); }
      return P;
    } };
}

/* Two old browser windows load the same page in real time. */
const LONG = 11.2, SHORT = 6.4, loadT = (t) => clamp((t - 0.8) % (LONG + 4), 0, LONG);
export function windows() {
  const p = new Pic(236, 134);
  const photo = (x, y, w, h, k, seen) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (j / h > seen) { p.set(x + i, y + j, bayer(x + i, y + j) > 0.8 ? '#b9ada0' : '#d9cebf'); continue; } const u = i / w, v = j / h, hill = 0.62 + 0.14 * Math.sin(u * 5 + k * 2), hill2 = 0.78 + 0.08 * Math.sin(u * 9 + k); const sky = [['#ffb347', '#f4568f'], ['#7fd0f2', '#3b78de'], ['#c9a5ff', '#5a43c9']][k]; p.set(x + i, y + j, v > hill2 ? '#246b3a' : v > hill ? K.green : Math.hypot((u - 0.7) * w, (v - 0.3) * h) < h * 0.14 ? '#fff3b0' : v * 1.5 > bayer(x + i, y + j) ? sky[0] : sky[1]); } };
  return { say: (t) => `${loadT(t).toFixed(1)} s`, say2: (t) => `${Math.min(SHORT, loadT(t)).toFixed(1)} s`,
    draw(t) {
      const c = loadT(t); p.clear();
      for (let k = 0; k < 2; k++) {
        const x = k * 121, w = 114, lim = k ? SHORT : LONG, m = clamp(c / lim), done = m >= 1; p.rect(x + 3, 3, w, 131, '#1d161a'); p.bevel(x, 0, w, 131, K.cream);
        p.rect(x + 3, 3, w - 6, 11, k ? K.green : K.orange); p.text(k ? 'BLOCKED' : 'FULL PAGE', x + 6, 5, '#fff8ea'); for (let i = 0; i < 3; i++) p.bevel(x + w - 13 - i * 9, 5, 7, 7, K.cream);
        p.rect(x + 5, 18, w - 10, 8, '#fffaf0').frame(x + 5, 18, w - 10, 8, '#8d8073'); p.rect(x + 7, 20, (w - 14) * m, 4, done ? K.green : K.blue);
        const text = (y, n, from, to) => { for (let i = 0; i < n; i++) { const e = clamp((m - from - (i / n) * (to - from)) * 20); p.rect(x + 7, y + i * 5, w - 14, 2, '#ddd2c2'); p.rect(x + 7, y + i * 5, (w - 14) * [1, 0.86, 0.94, 0.6][i % 4] * e, 2, K.ink); } };
        if (!k) { photo(x + 7, 31, 100, 36, 0, clamp(m / 0.4)); text(72, 4, 0.4, 0.55); photo(x + 7, 95, 48, 30, 1, clamp((m - 0.55) / 0.22)); photo(x + 60, 95, 47, 30, 2, clamp((m - 0.77) / 0.22)); } else { for (const [a, b, d, h] of [[7, 31, 100, 36], [7, 95, 48, 30], [60, 95, 47, 30]]) { p.rect(x + a, b, d, h, '#e8d9cf').frame(x + a, b, d, h, K.red); p.line(x + a, b, x + a + d - 1, b + h - 1, K.red).line(x + a + d - 1, b, x + a, b + h - 1, K.red); } text(72, 4, 0.05, 0.95); }
        if (done) { p.disc(x + w - 14, 118, 9, K.green, '#2f8a42'); p.line(x + w - 18, 118, x + w - 15, 121, '#fffbe9', 2).line(x + w - 15, 121, x + w - 10, 114, '#fffbe9', 2); }
      }
      return p;
    } };
}
