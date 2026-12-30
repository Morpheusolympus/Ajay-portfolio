import { World, Pic, clamp, lerp, ease, fract, noise, bayer, mix, C, box, cyl, ball, turn, show } from '../pix/pix.js';
import { K, computer, keyboard, floppy, mug, face } from './parts.js';
const TAU = Math.PI * 2;

/* The computer on the first screen: boots, takes a disk, then watches your finger. */
export function boot() {
  const W = new World(216, 184, { yaw: 0.5, pitch: 0.47, ox: 104, oy: 134, zoom: 1.15 });
  const scr = new Pic(58, 42), pc = computer(-42, -26, 0, scr);
  W.add(pc.base, keyboard(-46, -68, 0), mug(62, -44, 0), floppy(-66, 4, 0, K.blue, turn(0.3)), floppy(-65, 5, 2.4, K.yellow, turn(-0.1)), floppy(-66, 3, 4.8, K.pink, turn(0.2)));
  return { world: W, draw(t, s) {
    const lines = ['> HELLO', '> LOAD', '  9 JOBS'], T = t - 0.6;
    scr.clear(K.night);
    if (T < 3.4) {
      let left = Math.floor(Math.max(0, T) * 13);
      lines.forEach((l, i) => { scr.text(l.slice(0, Math.max(0, left)), 3, 3 + i * 9, i === 2 ? K.mint : K.glow); left -= l.length; });
      scr.frame(3, 32, 52, 7, K.glow); scr.rect(5, 34, 48 * clamp((T - 1.7) / 1.5), 3, K.orange);
    } else {
      const lx = clamp((s.px ?? 0.5) - 0.5, -0.5, 0.5) * 12, ly = clamp((s.py ?? 0.5) - 0.5, -0.5, 0.5) * 8, blink = t % 3.4 < 0.13, happy = s.tap && t - s.tap < 1.4;
      for (const x of [15, 35]) { scr.rect(x, 9, 9, blink ? 2 : 13, K.glow); if (!blink) scr.rect(x + 3 + lx * 0.5, 13 + ly * 0.7, 4, 5, K.ink); }
      if (happy) scr.disc(29, 30, 6, K.orange).rect(20, 23, 20, 6, K.night); else scr.rect(22, 31, 15, 2, K.glow).rect(20, 29, 2, 2, K.glow).rect(37, 29, 2, 2, K.glow);
    }
    W.begin().move(pc.glass);
    const m = ease((t % 9 - 0.2) / 1); // a disk slides into the drive
    if (m < 0.97) W.move(floppy(8, lerp(-86, -30, m), 6.5, K.orange));
    for (let i = 0; i < 3; i++) { const u = fract(t * 0.35 + i / 3), [x, y] = W.at(62 + Math.sin(u * 7 + i) * 2.4, -44, 15 + u * 20); W.pic.rect(x - 1, y, 2, 2, mix('#fff8ec', '#d9b400', u)); }
    return W.pic;
  } };
}

/* Behind the portrait: a dithered evening with a few data shapes floating in it. */
export function aura() {
  const p = new Pic(120, 132), sky = ['#ff9d2e', '#ff7a3d', '#f4568f', '#b54fd8', '#5a43c9'];
  const drum = (x, y, r, h, c, t) => { for (let j = -r; j < h + r; j++) for (let i = -r; i <= r; i++) { const e = Math.sqrt(Math.max(0, 1 - (i / r) ** 2)) * r * 0.42, top = j <= e && j >= -e, side = j > -e && j < h + e; if (top || side) p.set(x + i, y + j, top ? '#fff3dc' : (Math.floor((j - e) / 5 + t) & 1 ? K.ink : i > r * 0.3 ? c[1] : c[0])); } };
  return { draw(t) {
    p.dither(0, 0, 120, 132, sky, (x, y) => 0.12 + y * 0.8 + 0.09 * Math.sin(x * 4 + t * 0.6) + 0.05 * Math.sin(y * 9 - t));
    for (let i = 0; i < 9; i++) { const y = 96 + (((i / 9 + t * 0.05) % 1) ** 1.8) * 36; p.rect(0, y, 120, 1, '#2d1f6e'); }
    for (let i = -7; i < 8; i++) p.line(60 + i * 7, 96, 60 + i * 26, 132, '#2d1f6e');
    p.disc(92, 30, 12, '#ffe9a8', '#ffd24a');
    drum(18, 34 + Math.sin(t * 1.1) * 4, 11, 20, ['#ece3d6', '#cbbfae'], 0);
    drum(104, 74 + Math.sin(t * 0.9 + 2) * 5, 9, 16, [K.yellow, '#d9a800'], 0);
    for (let i = 0; i < 5; i++) p.rect(8 + i * 6, 12 + ((i * 7 + t * 3) % 9), 3, 3, i % 2 ? '#fff3dc' : '#ffd24a');
    return p;
  } };
}

/* A tube of colour that bends towards the finger. */
export function tube() {
  const p = new Pic(110, 120), cols = ['#1f7a4d', '#7fc241', '#ffe14a', '#ff8a1f', '#e2362c', '#c42fa0', '#4a35c4', '#2aa0d8', '#1f7a4d'];
  return { draw(t, s) {
    const mx = s.px ?? 0.5, my = s.py ?? 0.5, pull = s.near ?? 0;
    return p.dither(0, 0, 110, 120, cols, (x, y) => fract(x * 0.86 + 0.03 + t * 0.04 + 0.05 * Math.sin(y * 5 + t) + pull * 0.16 * Math.exp(-((x - mx) ** 2 + (y - my) ** 2) * 14)));
  } };
}

/* Three small objects for the three results. */
export function alarm() {
  const W = new World(120, 118, { yaw: 0.5, pitch: 0.4, ox: 52, oy: 100, zoom: 1.4 }), dial = new Pic(44, 44);
  W.add(cyl(0, -9, 27, 25, 18, K.red, { along: 'y' }), box(-20, -6, 0, 6, 10, 9, K.coal), box(14, -6, 0, 6, 10, 9, K.coal), box(-4, -4, 57, 8, 6, 5, K.coal));
  return { world: W, draw(t) {
    dial.clear(); dial.disc(22, 22, 20.5, '#fff6e6');
    for (let i = 0; i < 12; i++) dial.rect(21.5 + Math.sin(i / 12 * TAU) * 17, 21.5 - Math.cos(i / 12 * TAU) * 17, i % 3 ? 1 : 2, i % 3 ? 1 : 2, K.ink);
    const h = -t * 0.25, m = -t * 3; // running backwards: hours handed back
    dial.line(22, 22, 22 + Math.sin(h) * 9, 22 - Math.cos(h) * 9, K.ink, 2); dial.line(22, 22, 22 + Math.sin(m) * 14, 22 - Math.cos(m) * 14, K.red, 1);
    const shake = t % 5 < 0.9 ? Math.sin(t * 60) * 0.8 : 0;
    W.begin().move(cyl(-15 + shake, -5, 54, 8, 7, K.yellow, { m: turn(0, 0, -0.5) }), cyl(15 + shake, -5, 54, 8, 7, K.yellow, { m: turn(0, 0, 0.5) }));
    W.move(box(-22, -10.4, 5, 44, 0.8, 44, '#fff6e6', { front: (u, v) => { const c = dial.get(u, v); return c ? { glow: c } : null; }, right: () => null, left: () => null, top: () => null, soft: 1 }));
    return W.pic;
  } };
}
export function packs() {
  const W = new World(120, 118, { yaw: 0.7, ox: 60, oy: 82, zoom: 1.15 }); W.floor = null;
  return { world: W, draw(t) {
    const c = t % 6, m = ease((c - 1.4) / 0.9) * (1 - ease((c - 5) / 0.7)), ps = [];
    for (let i = 0; i < 36; i++) {
      const col = i % 6, row = Math.floor(i / 6), g = i % 3, q = Math.floor(i / 3), hop = Math.sin(clamp(m * 1.4 - (i % 7) * 0.05) * Math.PI) * 10;
      const x = lerp(-40 + col * 14, -36 + g * 27 + (q % 3) * 7, m), y = lerp(-40 + row * 14, -14 + Math.floor((q % 12) / 3) * 7, m), z = hop;
      ps.push(box(x, y, z, lerp(9, 7, m), lerp(9, 7, m), lerp(6, 22, m), m > 0.6 ? K.green : i % 5 ? K.cream : K.orange));
    }
    return W.begin().move(ps).pic;
  } };
}
export function watch() {
  const W = new World(120, 118, { yaw: 0.45, pitch: 0.4, ox: 52, oy: 104, zoom: 1.4 }), d = new Pic(44, 44);
  W.add(cyl(0, -6, 26, 25, 12, K.blue, { along: 'y' }), cyl(0, 0, 50, 4.5, 8, K.cream), box(-6, -5, 57, 12, 10, 5, K.cream), box(14, -4, 44, 7, 8, 7, K.cream, { m: turn(0, 0, 0.7) }));
  return { world: W, draw(t) {
    const c = (t % 9), v = Math.min(c, 6.4) / 12;
    d.clear(); d.disc(22, 22, 20.5, '#fff6e6');
    for (let y = 0; y < 44; y++) for (let x = 0; x < 44; x++) { const r = Math.hypot(x - 22, y - 22), a = fract(Math.atan2(x - 22, 22 - y) / TAU + 1); if (r < 16 && r > 8) { if (a < v) d.set(x, y, K.green); else if (a < 11.2 / 12 && bayer(x, y) > 0.6) d.set(x, y, '#e9a08f'); } }
    d.line(22, 22, 22 + Math.sin(v * TAU) * 17, 22 - Math.cos(v * TAU) * 17, K.ink, 2).disc(22, 22, 2.5, K.red);
    return W.begin().move(box(-22, -7.4, 4, 44, 0.8, 44, '#fff6e6', { front: (u, w) => { const q = d.get(u, w); return q ? { glow: q } : null; }, right: () => null, left: () => null, top: () => null, soft: 1 })).pic;
  } };
}

/* ChampOracle: a buying committee with televisions for heads. */
const AGREES = [2, 0, 3, 1, 4], ROUND = 2.1;
const loop = (t, s) => { const q = Math.max(0, t - (s.since || 0) - 0.5), c = q % (ROUND * 7.2), r = Math.min(5, Math.floor(c / ROUND)); return { r, f: r < 5 ? c / ROUND - r : 1 }; };
export function committee() {
  const W = new World(236, 190, { yaw: 0.6, pitch: 0.46, ox: 118, oy: 134, zoom: 1.12 });
  const seats = [K.pink, K.blue, K.yellow, K.violet, K.teal].map((c, i) => { const a = 0.6 + Math.PI / 2 - (i - 2) * 0.86, r = i % 4 ? 68 : 74; return { x: Math.cos(a) * r, y: Math.sin(a) * r, c, p: new Pic(18, 14), th: 0.6 + (i - 2) * 0.17 }; });
  W.add(cyl(0, 0, 0, 12, 22, K.coal), cyl(0, 0, 22, 50, 5, K.wood, { top: (u, v) => (Math.hypot(u, v) > 46 ? C('#8f4f22') : (Math.floor(v * 0.5 + Math.sin(u * 0.14) * 2) % 7 === 0 ? C('#a9612c') : 0)) }), cyl(0, 0, 0, 24, 3, K.coal));
  for (const q of seats) W.add(cyl(q.x, q.y, 0, 11, 9, K.coal), cyl(q.x, q.y, 9, 10.5, 27, q.c), cyl(q.x, q.y, 36, 4, 5, K.coal));
  W.add(box(-15, -10, 27, 30, 22, 13, K.putty, { front: (u, v) => (u > 4 && u < 26 && v > 3 && v < 5 ? C(K.ink) : u > 5 && u < 8 && v > 8 && v < 11 ? { glow: C('#58e07a') } : 0), top: (u, v) => (u > 5 && u < 25 && v > 9 && v < 11 ? C(K.ink) : 0) }));
  for (const [x, y] of [[-34, -8], [-22, 26], [22, 26], [35, -10]]) W.add(cyl(x, y, 27, 3.4, 6, K.cream, { top: (u, v) => (u * u + v * v < 6 ? C('#5a3320') : 0) }));
  return { world: W,
    say: (t, s) => { const { r } = loop(t, s); return r >= 5 ? 'Everyone agrees, so it stops' : `Round ${r + 1}: ${AGREES.filter((a) => a >= r).length} objections left`; },
    draw(t, s) {
      const { r, f } = loop(t, s); W.begin();
      seats.forEach((q, i) => {
        const mood = r > AGREES[i] || r >= 5 ? 1 : r === AGREES[i] ? (f < 0.45 ? -1 : f < 0.7 ? 0 : 1) : f < 0.18 ? 0 : -1;
        const nod = mood > 0.3 && f < 0.95 ? Math.max(0, Math.sin(t * 9 + i)) * 1.6 : Math.sin(t * 1.6 + i * 2) * 0.5, m = turn(q.th + (mood < 0 ? Math.sin(t * 8 + i) * 0.07 : 0));
        face(q.p, mood, t, i); const g = show(q.p, 3, 3, 1, true);
        W.move(box(q.x - 12, q.y - 9, 41 + nod, 24, 18, 20, i % 2 ? K.putty : K.coal, { m, front: (u, v) => g(u, v) || (u > 1.6 && u < 22.4 && v > 1.6 && v < 18.4 ? C(K.ink) : 0) }));
        const [ax, ay] = W.at(q.x, q.y, 61 + nod); W.pic.line(ax, ay, ax - 5, ay - 9, K.ink).line(ax, ay, ax + 5, ay - 9, K.ink).rect(ax - 6, ay - 10, 2, 2, K.red).rect(ax + 5, ay - 10, 2, 2, K.red);
      });
      // the email goes out to everyone, objections come back
      if (r < 5) seats.forEach((q, i) => {
        const goes = f < 0.34, u = goes ? f / 0.34 : (f - 0.42 - i * 0.02) / 0.3; if (u < 0 || u > 1 || (!goes && AGREES[i] < r)) return;
        const e = ease(goes ? u : 1 - u), x = lerp(0, q.x, e), y = lerp(0, q.y, e), z = lerp(46, 52, e) + Math.sin(e * Math.PI) * 26, [a, b] = W.at(x, y, z), P = W.pic;
        if (goes) { P.rect(a - 5, b - 3, 10, 7, '#fffaf0').frame(a - 5, b - 3, 10, 7, K.ink).line(a - 5, b - 3, a, b + 1, K.ink).line(a, b + 1, a + 4, b - 3, K.ink); } else P.rect(a - 3, b - 3, 6, 6, K.red).frame(a - 3, b - 3, 6, 6, K.ink).rect(a - 0.6, b - 2, 1, 2, '#fff').rect(a - 0.6, b + 1, 1, 1, '#fff');
      });
      return W.pic;
    } };
}

/* 36 single calls against 3 batches, on the same clock, in real time. */
const SLOW = 12.5, FAST = 1.3;
const raceT = (t) => clamp((t - 0.8) % (SLOW + 4), 0, SLOW);
export function race() {
  const p = new Pic(216, 104);
  const lamp = (x, y, r, on, c) => { p.disc(x, y, r + 1, '#1a1518'); p.disc(x, y, r, on ? c : '#5d5357', on ? mix(c, '#7a2408', 0.35) : '#463d41'); p.rect(x - r * 0.5, y - r * 0.6, Math.max(1, r * 0.4), Math.max(1, r * 0.3), on ? '#fffbe6' : '#857a7c'); };
  p.clear(); 
  return { say: (t) => `${raceT(t).toFixed(1)} s`, say2: (t) => `${Math.min(FAST, raceT(t)).toFixed(1)} s`,
    draw(t) {
      const c = raceT(t); p.clear(); p.bevel(0, 0, 216, 104, K.coal);
      for (const [x, y] of [[5, 5], [210, 5], [5, 98], [210, 98]]) p.disc(x, y, 2, '#a59a94', '#6d6260');
      for (let i = 0; i < 36; i++) lamp(17 + (i % 12) * 16.5, 14 + Math.floor(i / 12) * 15, 5, c >= ((i + 1) * SLOW) / 36, K.orange);
      p.rect(10, 55, 196, 1, '#2a2427').rect(10, 56, 196, 1, '#6d6260');
      for (let i = 0; i < 3; i++) { const on = c >= ((i + 1) * FAST) / 3; p.bevel(13 + i * 65, 62, 60, 34, on ? '#5cc46a' : '#544a4e', !on); for (let k = 0; k < 12; k++) p.rect(20 + i * 65 + (k % 6) * 8, 70 + Math.floor(k / 6) * 10, 5, 6, on ? '#eaffdf' : '#74686b'); }
      return p;
    } };
}

/* Lake Tide: a block of sea on the table. */
const LANES = [[[10, 26], [52, 62], [104, 88]], [[10, 26], [80, 14], [104, 88]], [[10, 26], [-10, 118], [104, 88]]];
const curve = (L, m) => { const k = 1 - m; return [k * k * L[0][0] + 2 * k * m * L[1][0] + m * m * L[2][0], k * k * L[0][1] + 2 * k * m * L[1][1] + m * m * L[2][1]]; };
export function sea() {
  const N = 114, H = 30, W = new World(214, 168, { yaw: 0.785, ox: 105, oy: 118, zoom: 1.2 }), o = -N / 2;
  const lane = LANES.map((L) => { const a = new Uint8Array(N * N); for (let i = 0; i < 260; i++) { const [x, y] = curve(L, i / 260); if (i % 12 < 8) for (const [a1, b1] of [[0, 0], [1, 0], [0, 1], [1, 1]]) a[(y + b1 | 0) * N + (x + a1 | 0)] = 1; } return a; });
  const blues = ['#1b3f9e', '#2658bd', '#3b78de', '#5f9bf0', '#a9d2ff', '#f2fbff'].map(C);
  const land = (x, y, r, h) => [cyl(o + x, o + y, H - 3, r, 4, '#f0d39a'), cyl(o + x + 1, o + y + 1, H, r * 0.74, h, K.green, { top: (u, v) => (noise(u + 40 | 0, v + 40 | 0) > 0.8 ? C('#2f8a42') : 0) })];
  W.add(land(49, 77, 12, 5), land(98, 18, 12, 4), land(104, 99, 9, 4));
  W.add(cyl(o + 104, o + 99, H + 4, 5, 26, K.cream, { side: (u, v) => ((v | 0) % 12 < 6 ? C(K.red) : 0) }), cyl(o + 104, o + 99, H + 30, 6, 2, K.coal), cyl(o + 104, o + 99, H + 32, 3.4, 6, K.yellow, { glow: 1 }), cyl(o + 104, o + 99, H + 38, 5, 3, K.red));
  for (const [x, y] of [[45, 74], [53, 82], [52, 71]]) W.add(cyl(o + x, o + y, H + 5, 1.2, 9, '#7a4a28'), ball(o + x, o + y, H + 16, 5.5, '#2f9a48'));
  W.add(box(o + 94, o + 14, H + 4, 9, 8, 8, K.cream), box(o + 93, o + 13, H + 12, 11, 10, 3, K.red));
  W.add(box(o, o, 0, N, N, H - 1, K.blue));
  return { world: W, draw(t, s) {
    const pick = s.n || 0, L = LANES[pick], La = lane[pick];
    W.begin();
    const side = (u, v) => { const w = v + Math.sin(u * 0.2 + t * 1.3) * 1.2; if (v > 26) return C(noise(u | 0, v | 0) > 0.7 ? '#c9a15c' : '#e2bd76'); const f = (u + t * 6) % 38, on = f > 10 && f < 17 && v > 13 && v < 17 && Math.abs(v - 15) < (f - 9) * 0.5; if (on) return C(K.orange); return blues[clamp(3.4 - w * 0.13 + (noise(u | 0, v | 0) - 0.5) * 0.9, 0, 4) | 0]; };
    W.cast(box(o, o, 0, N, N, H, K.blue, { front: side, right: side, top: (u, v) => {
      const x = clamp(u, 0, N - 1) | 0, y = clamp(N - v, 0, N - 1) | 0, k = y * N + x;
      if (La[k]) return C('#fff3dc'); for (let i = 0; i < 3; i++) if (i !== pick && lane[i][k] && (x + y) % 3 === 0) return blues[4];
      const w = Math.sin(x * 0.17 + t * 1.2 + Math.sin(y * 0.11) * 2) + Math.sin(y * 0.23 - t * 0.9 + x * 0.05); return blues[clamp(2.3 + w * 0.85 + (noise(x, y) - 0.5) * 0.9, 1, 5) | 0];
    } }), true);
    const c = ((t - (s.since || 0)) * 0.085 + 0.04) % 1.16, m = clamp(c), [x, y] = curve(L, m), [x2, y2] = curve(L, Math.min(1, m + 0.02)), [x1, y1] = curve(L, Math.max(0, m - 0.02));
    const a = Math.atan2(y2 - y1, x2 - x1), M = turn(a, Math.sin(t * 1.7) * 0.05), z = H + Math.sin(t * 1.5) * 0.8;
    const at = (f, g) => [o + x + Math.cos(a) * f - Math.sin(a) * g, o + y + Math.sin(a) * f + Math.cos(a) * g];
    const put = (f, g, zz, w, d, h, col) => { const [X, Y] = at(f, g); return box(X - w / 2, Y - d / 2, z + zz, w, d, h, col, { m: M }); };
    W.move(put(0, 0, -2, 34, 11, 7, K.ink), put(0, 0, 3.6, 33, 10, 1.4, K.red), put(-12, 0, 5, 7, 9, 13, K.cream), put(-12, 0, 18, 4, 4, 5, K.orange), put(-3, 0, 5, 7, 9, 7, K.yellow), put(4.6, 0, 5, 7, 9, 10, K.green), put(12, 0, 5, 6, 9, 5, K.pink));
    for (let i = 0; i < 9; i++) { const q = i / 9, [wx, wy] = at(-18 - q * 16, (i % 2 ? 1 : -1) * (2 + q * 6)), [px, py] = W.at(wx, wy, H); W.pic.rect(px, py, 2, 1, '#f2fbff'); }
    return W.pic;
  } };
}
export function radar() {
  const p = new Pic(116, 116), R = 47, c = 58, blips = [[0.6, 28], [1.9, 38], [2.8, 17], [3.9, 35], [5.1, 25], [5.9, 41]];
  return { draw(t) {
    p.clear(); p.disc(c, c, 57, '#3a3437', '#2a2427').ring(c, c, 57, 2, '#6d6260').disc(c, c, R + 2, '#0f1f17');
    const sw = fract(t * 0.2) * TAU;
    for (let y = c - R; y <= c + R; y++) for (let x = c - R; x <= c + R; x++) { const d = Math.hypot(x - c, y - c); if (d > R) continue; const a = fract((sw - Math.atan2(y - c, x - c)) / TAU + 1); const v = Math.max(0, 1 - a * 2.4) ** 1.5; p.set(x, y, v > bayer(x, y) ? '#5be07f' : v * 1.8 > bayer(x, y) ? '#2b8a4a' : '#123524'); }
    for (const r of [16, 31, 46]) p.ring(c, c, r, 1, '#3aa35c'); p.line(c - R, c, c + R, c, '#2b8a4a').line(c, c - R, c, c + R, '#2b8a4a');
    for (const [a, r] of blips) { const age = fract((sw - a) / TAU + 1), x = c + Math.cos(a + t * 0.02) * r, y = c + Math.sin(a + t * 0.02) * r; if (age < 0.8) { p.disc(x, y, age < 0.08 ? 3.4 : 2.2, age < 0.4 ? '#fff6c9' : '#7fe39a'); } }
    p.line(c, c, c + Math.cos(sw) * R, c + Math.sin(sw) * R, '#d9ffe0'); for (let i = 0; i < 4; i++) p.disc(c + Math.cos(i * TAU / 4 + 0.785) * 53, c + Math.sin(i * TAU / 4 + 0.785) * 53, 2, '#a59a94', '#6d6260');
    return p;
  } };
}
