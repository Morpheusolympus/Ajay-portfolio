import { World, Pic, clamp, lerp, ease, out, fract, noise, bayer, mix, C, box, cyl, ball, turn, show } from '../pix/pix.js';
import { K, face } from './parts.js';

/* Jev as a fortune machine: ask a typed question, get odds back on the screen. */
export function jev() {
  const W = new World(210, 286, { yaw: 0.5, pitch: 0.4, ox: 98, oy: 252, zoom: 1.12 }), sign = new Pic(70, 18), scr = new Pic(58, 30), H = [0.2, 0.5, 0.3];
  const lamp = (u, v, w, h) => (u < 4 || u > w - 4 || v < 4 || v > h - 4) && ((u / 6) | 0) % 2 === ((v / 6) | 0) % 2;
  W.add(box(-40, -26, 0, 80, 54, 8, K.coal), box(-37, -24, 8, 74, 50, 62, K.violet, { front: (u, v) => (u > 6 && u < 68 && v > 7 && v < 42 ? C(K.ink) : u > 50 && u < 62 && v > 46 && v < 56 ? C(u > 55 && u < 57 ? K.yellow : K.ink) : u > 10 && u < 34 && v > 49 && v < 53 ? C(K.ink) : u < 2 || u > 72 ? C(K.yellow) : 0), right: (u, v) => (u > 8 && u < 42 && v > 10 && v < 52 && ((u + v) | 0) % 9 < 2 ? C('#5a3fc0') : 0) }), box(-40, -27, 70, 80, 56, 5, K.yellow));
  W.add(box(-37, 20, 75, 74, 5, 70, '#c42f48', { front: (u, v) => ((u | 0) % 8 < 2 ? C('#8f1d33') : 0) }), box(-37, -24, 75, 4, 4, 70, K.yellow), box(33, -24, 75, 4, 4, 70, K.yellow), box(33, 20, 75, 4, 5, 70, K.yellow));
  W.add(box(-41, -28, 145, 82, 58, 7, K.yellow), box(-38, -25, 152, 76, 52, 24, K.violet));
  W.add(cyl(0, 0, 75, 17, 26, K.teal, { side: (u, v) => (v > 20 ? C(K.yellow) : 0) }), box(-3, -3, 101, 6, 6, 5, K.coal), box(-15, -11, 105, 30, 22, 24, K.putty, { front: (u, v) => (u > 3 && u < 27 && v > 3 && v < 20 ? C(K.ink) : 0) }), box(-9, -1, 129, 1.6, 1.6, 9, K.coal), box(8, -1, 129, 1.6, 1.6, 9, K.coal), ball(-8, 0, 139, 2.6, K.red), ball(9, 0, 139, 2.6, K.red));
  const mug = new Pic(24, 17);
  return { world: W, draw(t, s) {
    const b = s.bars || [0.18, 0.55, 0.27], T = t - (s.since || 0), busy = T < 0.9; for (let i = 0; i < 3; i++) H[i] += ((busy ? 0.3 + Math.abs(Math.sin(t * 9 + i * 2)) * 0.6 : b[i] || 0) - H[i]) * (busy ? 0.5 : 0.25);
    W.begin(); sign.clear(K.ink); sign.text('JEV', 12, 5, Math.floor(t * 2) % 5 ? K.yellow : K.orange).text('ODDS', 36, 5, K.glow); for (let i = 0; i < 70; i += 5) { sign.rect(i + 1, 1, 2, 2, (i / 5 + Math.floor(t * 4)) % 3 ? K.orange : K.glow); sign.rect(i + 1, 15, 2, 2, (i / 5 + Math.floor(t * 4) + 1) % 3 ? K.orange : K.glow); }
    W.cast(box(-35, -25.4, 155, 70, 0.8, 18, K.ink, { front: show(sign, 0, 0, 1, true), soft: 1 }));
    scr.clear(K.night); const best = H.indexOf(Math.max(...H)); H.forEach((v, i) => { scr.rect(3, 4 + i * 9, 52, 5, '#1b1370'); scr.rect(3, 4 + i * 9, Math.max(1, v * 52), 5, i === best && !busy ? K.mint : K.pink); });
    W.cast(box(-30, -24.6, 31, 58, 0.8, 30, K.night, { front: show(scr, 0, 0, 1, true), soft: 1 }));
    // eyes, hands and the crystal ball
    face(mug, busy ? 0 : 0.6, t); W.cast(box(-12, -11.6, 109, 24, 0.8, 17, K.ink, { front: show(mug, 0, 0, 1, true), soft: 1 })); const p = Math.sin(t * 2.4) * 2;
    W.move(ball(0, -15, 86 + 0, 7, busy ? K.mint : '#9fd8f5', { glow: busy ? 1 : 0 }), ball(-13, -13, 85 + p, 4.4, K.putty), ball(13, -13, 85 - p, 4.4, K.putty));
    const k = busy ? 0 : ease((T - 0.9) / 0.6), L = 2 + k * 15; W.move(box(-26, -24 - L, 18.4, 21, L, 0.9, '#fffaf0', { top: (u, v) => (v < L - 2 && u > 3 && u < 18 && (v | 0) % 4 === 1 ? C(K.coal) : 0) }));
    return W.pic;
  } };
}

/* How deep she sits says how full she is. */
export function hull() {
  const w = 268, h = 176, p = new Pic(w, h), WL = 118, COL = [K.red, K.yellow, K.green, K.blue, K.pink, K.orange];
  return { draw(t, s) {
    const goal = s.v ?? 0.82; s.k = s.k === undefined ? goal : s.k + (goal - s.k) * 0.12; const k = s.k, bob = Math.sin(t * 1.6) * 1.2, deep = 16 + k * 27, y0 = Math.round(WL + deep + bob); // keel
    p.clear(); const top = y0 - 58;
    // sun and gulls
    p.disc(226, 32, 15, K.yellow, K.orange); for (let i = 0; i < 3; i++) { const x = (t * 9 + i * 90) % 300 - 16, f = Math.floor(t * 5 + i) % 2, y = 26 + i * 13; p.rect(x, y, 3, 1, K.ink).rect(x + 5, y, 3, 1, K.ink).rect(x + 3, y + (f ? 1 : -1), 2, 1, K.ink); }
    for (let y = top; y <= y0; y++) { const u = (y - top) / 58, x0 = 26 + (u > 0.8 ? (u - 0.8) * 40 : 0), x1 = 244 - u * 20 - (u > 0.86 ? (u - 0.86) * 70 : 0); for (let x = Math.round(x0); x < x1; x++) { const edge = x < x0 + 1.5 || x > x1 - 2.5 || y === top || y >= y0 - 1; p.set(x, y, edge ? '#14121f' : u < 0.42 ? (bayer(x, y) > 0.86 ? '#574f5e' : '#3d3745') : (noise(x, y) > 0.86 ? '#a82a1c' : K.red)); } }
    p.rect(26, top + 24, 204, 2, '#fffaf0');
    // the house, the funnel, the rail
    p.rect(34, top - 38, 34, 38, '#14121f').rect(35, top - 37, 32, 37, '#fffaf0').rect(36, top - 46, 24, 9, '#14121f').rect(37, top - 45, 22, 8, '#fffaf0'); for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) p.rect(38 + c * 6, top - 32 + r * 10, 4, 5, '#3b78de'); p.rect(39, top - 43, 18, 4, '#2a1f9c'); p.rect(70, top - 30, 11, 30, '#14121f').rect(71, top - 29, 9, 29, K.orange).rect(71, top - 24, 9, 5, '#fffaf0');
    for (let i = 0; i < 5; i++) { const q = fract(t * 0.24 + i / 5); p.disc(75 - q * 26, top - 34 - q * 26, 2 + q * 4, q > 0.6 ? '#b9ada0' : '#857a7c'); }
    // the boxes on deck
    const n = Math.round(k * 30); for (let i = 0; i < n; i++) { const c = i % 10, r = Math.floor(i / 10), x = 90 + c * 13, y = top - 11 - r * 10, col = COL[(i * 7 + r * 2) % 6]; p.rect(x, y, 13, 11, '#14121f').rect(x + 1, y + 1, 11, 9, col); for (let q = 3; q < 11; q += 3) p.rect(x + q, y + 2, 1, 7, mix(col, '#14121f', 0.35)); }
    if (Math.abs(goal - k) > 0.02) { const c = n % 10, r = Math.floor(n / 10), x = 90 + c * 13, y = top - 34 - r * 10 + Math.sin(t * 9) * 3; p.rect(x + 6, 0, 1, Math.max(0, y), '#14121f').rect(x, y, 13, 11, '#14121f').rect(x + 1, y + 1, 11, 9, COL[(n * 7 + r * 2) % 6]); }
    // draft marks, in metres from the keel
    for (let m = 6; m <= 13; m++) { const y = y0 - Math.round((m - 6) * 6.2) - 15; if (y > top + 6) { p.rect(204, y, 8, 1, '#fffaf0'); if (m % 2 === 0) p.text(String(m), 190 - (m > 9 ? 6 : 0) + 0, y - 3, '#fffaf0'); } }
    // the sea, in front of what is under water
    for (let y = WL - 3; y < h; y++) for (let x = 0; x < w; x++) { const wave = WL + Math.sin(x * 0.09 + t * 2) * 1.6 + Math.sin(x * 0.031 - t * 1.3) * 1.4; if (y < wave) continue; const d = (y - wave) / (h - WL), i = y * w + x, base = y < wave + 1.6 ? '#dff2ff' : d * 2.4 + bayer(x, y) * 0.8 < 0.9 ? '#3b78de' : d * 2.2 + bayer(x, y) * 0.7 < 1.7 ? '#2f55c4' : '#2a1f9c'; p.px[i] = p.px[i] && y > wave + 1.6 ? mix(p.px[i], base, 0.52) : C(base); }
    return p;
  } };
}

/* Orders fall on a flap and go left or right, by status. */
export function split() {
  const p = new Pic(168, 112), Q = [1, 1, 0, 1, 0, 1, 1, 0]; let tip = 0;
  return { draw(t) {
    p.clear(); const S = 1.15, n = Math.floor(t / S), u = fract(t / S), good = Q[n % 8]; tip += ((good ? -1 : 1) - tip) * 0.4;
    for (const [x, c] of [[14, K.green], [104, K.pink]]) { p.rect(x + 3, 75, 50, 36, '#244a86').bevel(x, 72, 50, 36, c).rect(x + 3, 74, 44, 5, K.ink).rect(x + 9, 88, 32, 11, '#fffaf0').rect(x + 13, 91, 24, 2, '#a59a8c').rect(x + 13, 95, 16, 2, '#a59a8c'); }
    p.bevel(68, 0, 32, 15, K.coal).rect(72, 12, 24, 4, K.ink);
    const ticket = (x, y, c) => p.rect(x - 7, y - 5, 15, 11, K.ink).rect(x - 6, y - 4, 13, 9, '#fffaf0').rect(x - 6, y - 4, 4, 9, c).rect(x, y - 2, 5, 1, '#857a7c').rect(x, y + 1, 4, 1, '#857a7c');
    const c = good ? K.green : K.red, side = good ? -1 : 1; if (u < 0.36) ticket(84, lerp(12, 40, (u / 0.36) ** 2), c); else { const k = (u - 0.36) / 0.64, e = Math.min(1, k * 1.25); if (e < 1) ticket(84 + side * e * 45, 40 - Math.sin(e * Math.PI) * 9 + e * e * 36, c); }
    for (const [x, col] of [[14, K.green], [104, K.pink]]) p.rect(x + 3, 79, 44, 6, col);
    const l = 53 - tip * 9, r = 53 + tip * 9;
    p.rect(82, 56, 5, 18, K.ink).line(63, l, 105, r, K.ink, 7).line(64, l, 104, r, K.yellow, 3).disc(84, 54, 5, K.ink).disc(84, 54, 3, K.red);
    return p;
  } };
}

/* Pages get read in order, and a bookmark remembers how far. */
export function saves() {
  const p = new Pic(200, 92);
  return { draw(t) {
    p.clear(); const c = t * 1.3, n = Math.floor(c), u = c - n, off = u * 34;
    p.rect(0, 62, 200, 5, K.ink); for (let i = 0; i < 12; i++) p.rect(((i * 18 - Math.floor(off)) % 216 + 216) % 216 - 8, 63, 9, 3, '#857a7c');
    for (let i = -3; i < 4; i++) { const x = Math.round(84 + i * 34 + 34 - off), done = i < 0, now = i === 0; p.rect(x + 2, 25, 26, 36, '#9d8509').rect(x, 22, 26, 38, K.ink).rect(x + 1, 23, 24, 36, done ? '#c9e8cb' : '#fffaf0'); for (let r = 0; r < 5; r++) p.rect(x + 4, 28 + r * 6, now && r / 5 < u ? 18 : 18 - (r % 3) * 4, 2, done || (now && r / 5 < u) ? K.green : '#b9ada0'); if (done) p.line(x + 8, 45, x + 12, 49, K.ink, 3).line(x + 12, 49, x + 19, 40, K.ink, 3); }
    const b = 96 + Math.round(Math.sin(t * 4)); p.rect(b, 2, 14, 24, K.ink).rect(b + 1, 3, 12, 21, K.red).rect(b + 5, 20, 4, 5, K.ink).rect(b + 6, 21, 2, 5, K.yellow).rect(b + 4, 7, 6, 2, '#fffaf0');
    p.rect(0, 74, 200, 12, K.ink).rect(2, 76, 196, 8, '#fffaf0').rect(2, 76, 196 * ((n % 20 + u) / 20), 8, K.blue); return p;
  } };
}
