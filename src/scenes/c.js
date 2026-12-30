import { World, Pic, clamp, lerp, ease, out, fract, noise, bayer, mix, C, box, cyl, ball, turn, show } from '../pix/pix.js';
import { K } from './parts.js';
const TAU = Math.PI * 2;

/* Food delivery: orders ride a belt, get read, and split by status. */
const meal = (k, x, y, z, col, m) => {
  if (k === 0) return [box(x - 8, y - 8, z, 16, 16, 4, K.cream, { m, top: (u, v) => (Math.hypot(u - 8, v - 8) < 5 ? C(col) : 0) })];
  if (k === 1) return [box(x - 5, y - 5, z, 10, 10, 12, '#fffaf0', { m, front: (u, v) => (Math.hypot(u - 5, v - 6) < 2.6 ? C(col) : 0), right: (u, v) => (Math.hypot(u - 5, v - 6) < 2.6 ? C(col) : 0) }), box(x - 2, y - 0.8, z + 12, 4, 1.4, 3, K.coal, { m })];
  if (k === 2) return [cyl(x, y, z, 5, 11, col), cyl(x, y, z + 11, 5.6, 1.6, '#fffaf0'), box(x, y, z + 12, 1.2, 1.2, 6, K.red)];
  return [cyl(x, y, z, 7, 3, '#e8b768'), cyl(x, y, z + 3, 7.4, 1.6, K.green), cyl(x, y, z + 4.6, 7, 2, '#8a4a20'), ball(x, y, z + 6, 6.4, '#e0a04c')];
};
export function belt() {
  const W = new World(284, 214, { yaw: 0.72, pitch: 0.47, ox: 138, oy: 132, zoom: 1.04 }), Z = 22;
  const legs = (x0, x1, y, w) => { for (let x = x0 + 5; x < x1; x += 28) W.add(box(x, y - w / 2 + 2, 0, 4, 4, Z - 6, K.coal), box(x, y + w / 2 - 6, 0, 4, 4, Z - 6, K.coal)); };
  legs(-128, -10, 0, 26); legs(14, 104, 34, 24); legs(14, 104, -34, 24);
  W.add(box(-130, -13, Z - 6, 122, 26, 4, K.putty), box(16, 22, Z - 6, 90, 24, 4, K.putty), box(16, -46, Z - 6, 90, 24, 4, K.putty));
  // the reader
  W.add(box(-14, -46, 0, 32, 92, Z - 3, K.coal), box(-12, -24, Z - 3, 26, 8, 36, K.orange), box(-12, 16, Z - 3, 26, 8, 36, K.orange), box(-14, -26, Z + 33, 30, 52, 14, K.orange, { front: (u, v) => (v > 4 && v < 10 && u > 5 && u < 25 ? C(K.ink) : 0) }));
  // where the two lanes end
  for (const [y, c] of [[34, K.yellow], [-34, K.pink]]) W.add(box(108, y - 15, 0, 30, 30, 20, c, { front: (u, v) => (v > 7 && v < 12 && u > 4 && u < 26 ? C('#fffaf0') : 0), top: (u, v) => (u > 3 && u < 27 && v > 3 && v < 27 ? C(K.ink) : 0) }));
  return { world: W, draw(t, s) {
    W.begin(); const run = t * 17;
    const strip = (len) => (u) => C(((u - run) % 9 + 9) % 9 < 1.6 ? '#1b171a' : u < 1 || u > len - 1 ? '#6d6260' : '#3c3539');
    W.cast(box(-130, -11, Z - 2, 118, 22, 2.4, K.coal, { top: strip(118) }), true); W.cast(box(16, 24, Z - 2, 90, 20, 2.4, K.coal, { top: strip(90) }), true); W.cast(box(16, -44, Z - 2, 90, 20, 2.4, K.coal, { top: strip(90) }), true);
    const face = Math.floor(t * 4) % 2, top = Z + 0.4;
    for (let i = 0; i < 10; i++) {
      const n = Math.floor((run + i * 25) / 250), u = (run + i * 25) - n * 250, good = (i * 7 + n * 3) % 10 < 7, kind = (i + n) % 4, x = -132 + u; if (x > 132) continue;
      const e = ease((x + 2) / 16), side = good ? 34 : -34, y = side * (x > -2 ? e : 0), drop = x > 112 ? -(((x - 112) / 20) ** 2) * 16 : 0;
      if (x > -12 && x < 14) { if (x > -8 && x < 10) continue; }
      W.move(meal(kind, x, y, top + drop, x > 14 ? (good ? K.yellow : K.red) : '#b9ada0', LEVEL));
    }
    W.move(box(-14.6, -14, Z + 14, 1, 28, 3, K.mint, { left: () => ({ glow: C(face ? '#ff6a4d' : '#ffd24a') }), glow: 1 }));
    for (let i = 0; i < 4; i++) W.move(box(-9 + i * 6, -26.6, Z + 37.5, 3.4, 0.8, 5, K.mint, { glow: 1, front: () => ({ glow: C((Math.floor(t * 6) + i) % 4 ? '#5a3a20' : '#8affc1') }) }));
    const f = t - (s.since || 0); // a new file drops in and becomes orders
    if (f < 1.1) { const e = clamp(f / 1); W.move(box(-128, -8, lerp(120, top, e * e), 18, 15, 3, '#fffaf0', { top: (u, v) => (u > 3 && u < 15 && (v | 0) % 4 === 2 ? C(K.blue) : 0), m: turn(0.1, (1 - e) * 0.8) })); }
    return W.pic;
  } };
}
const LEVEL = turn();

/* The DAG as a wall of lamps that light in order. */
export function dag() {
  const p = new Pic(168, 112), N = [[18, 56], [58, 28], [58, 84], [100, 56], [146, 56]], E = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]], AT = [0.5, 1.5, 1.9, 3.2, 4.4];
  return { draw(t, s) {
    const T = (t - (s.since || 0)) % 7.4; p.clear();
    E.forEach(([a, b]) => { const A = N[a], B = N[b], m = clamp((T - AT[a] - 0.4) / 0.6); p.line(A[0], A[1], B[0], B[1], '#1f4a2a', 5); p.line(A[0], A[1], B[0], B[1], '#2f6d3c', 3); if (m > 0) p.line(A[0], A[1], lerp(A[0], B[0], m), lerp(A[1], B[1], m), K.yellow, 3); });
    N.forEach(([x, y], i) => { const on = T > AT[i], busy = on && T < AT[i] + 0.7, r = 14 + (busy ? Math.sin(T * 12) * 0.8 : 0); p.disc(x + 2, y + 3, r, '#1f4a2a'); p.disc(x, y, r, K.ink); p.disc(x, y, r - 2, on ? (busy ? K.yellow : '#fffaf0') : '#4a4448', on ? mix(busy ? K.yellow : '#fffaf0', '#a05a10', 0.25) : '#3a3437');
      if (busy) { const a = Math.floor(T * 8) / 8 * TAU; p.rect(x + Math.cos(a) * 6 - 1, y + Math.sin(a) * 6 - 1, 3, 3, K.ink); } else if (on) p.line(x - 5, y, x - 1, y + 4, K.green, 3).line(x - 1, y + 4, x + 6, y - 4, K.green, 3); else p.rect(x - 1, y - 6, 2, 7, '#857a7c').rect(x - 1, y - 1, 6, 2, '#857a7c'); });
    return p;
  } };
}
/* Seven drawers, one for each day. Only one gets opened. */
export function days() {
  const W = new World(196, 116, { yaw: 0.5, pitch: 0.5, ox: 92, oy: 82 });
  return { world: W, draw(t, s) {
    const pick = s.n ?? Math.floor(t / 1.8) % 7; s.lift = s.lift || new Float32Array(7); const ps = [];
    for (let i = 0; i < 7; i++) { s.lift[i] += ((i === pick ? 1 : 0) - s.lift[i]) * 0.3; const e = s.lift[i], h = 20 + noise(i, 5) * 14, x = -84 + i * 24, c = i === pick ? K.yellow : K.cream;
      ps.push(box(x, -18, e * 15, 20, 36, h, c, { front: (u, v) => (v > 4 && v < 11 && u > 3 && u < 17 ? C(i === pick ? K.ink : '#b9ada0') : v > 13 && (v | 0) % 4 === 0 && u > 3 && u < 17 ? C('#cdbfae') : 0) })); }
    W.solid = ps; W.stale = true; return W.begin().pic;
  } };
}

/* The switchboard: each workload is patched to the service that suits it. */
const JACK = { events: [28, 34], files: [28, 116], pubsub: [84, 34], storage: [84, 116], dataflow: [142, 34], dataproc: [142, 116], bigquery: [204, 54], bigtable: [204, 122] };
const PATCH = [[['events', 'pubsub'], ['pubsub', 'dataflow'], ['dataflow', 'bigquery']], [['files', 'storage'], ['storage', 'dataproc'], ['dataproc', 'bigquery']], [['events', 'pubsub'], ['pubsub', 'dataflow'], ['dataflow', 'bigtable']]];
export const NAMES = { events: 'Events', files: 'Files', pubsub: 'Pub/Sub', storage: 'Storage', dataflow: 'Dataflow', dataproc: 'Dataproc', bigquery: 'BigQuery', bigtable: 'Bigtable' };
export function patch() {
  const w = 232, h = 160, bg = new Pic(w, h), p = new Pic(w, h), cols = [K.red, K.blue, K.green], pos = [[28, 34, 84, 34], [84, 34, 142, 34], [142, 34, 204, 54]];
  bg.bevel(0, 0, w, h, K.putty); for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) if (noise(x, y) > 0.8) bg.set(x, y, noise(y, x) > 0.5 ? '#f2eadd' : '#cfc3b2');
  for (const [x, y] of [[7, 7], [w - 8, 7], [7, h - 8], [w - 8, h - 8]]) bg.disc(x, y, 3.4, '#b9ada0', '#8d8073').line(x - 2, y - 1, x + 2, y + 1, '#5c5256');
  for (const [x, y] of Object.values(JACK)) { bg.disc(x + 1, y + 2, 14, '#b3a694'); bg.disc(x, y, 14, '#6d6260', '#4a4448'); bg.disc(x, y, 11, '#d8ccbb', '#b9ada0'); bg.disc(x, y, 6, K.ink); }
  return { labels: Object.entries(JACK).map(([k, [x, y]]) => ({ x, y: y + 23, text: NAMES[k] })),
    draw(t, s) {
      const n = s.n || 0, T = t - (s.since || 0), used = new Set(PATCH[n].flat()); p.px.set(bg.px);
      for (const [k, [x, y]] of Object.entries(JACK)) p.disc(x + 14, y - 14, 3, used.has(k) && Math.sin(t * 7 + x) > -0.6 ? cols[n] : '#5c5256', used.has(k) ? null : '#3a3437');
      PATCH[n].forEach(([a, b], i) => {
        const q = pos[i], g = [...JACK[a], ...JACK[b]], k = T < 0.12 + i * 0.12 ? 0 : 0.24; for (let j = 0; j < 4; j++) q[j] += (g[j] - q[j]) * k;
        const far = Math.abs(q[0] - g[0]) + Math.abs(q[1] - g[1]) + Math.abs(q[2] - g[2]) + Math.abs(q[3] - g[3]), lift = Math.min(18, far * 0.4), sag = 22 + Math.sin(t * 1.5 + i) * 1.4;
        const c = cols[n], hi = mix(c, '#ffffff', 0.4), lo = mix(c, '#1b1220', 0.5), len = Math.ceil(Math.hypot(q[2] - q[0], q[3] - q[1]) * 1.5);
        const pt = (u) => [lerp(q[0], q[2], u), lerp(q[1], q[3], u) + Math.sin(u * Math.PI) * sag - lift];
        for (let j = 0; j <= len; j++) { const [x, y] = pt(j / len); p.rect(x + 1, y + 6, 4, 3, '#a3957f'); }
        for (let j = 0; j <= len; j++) { const [x, y] = pt(j / len); p.rect(x - 2, y - 2, 5, 5, lo); } for (let j = 0; j <= len; j++) { const [x, y] = pt(j / len); p.rect(x - 1, y - 2, 3, 4, c); p.set(x - 1, y - 2, hi); }
        if (far < 4) for (let j = 0; j < (n === 1 ? 2 : 4); j++) { const [x, y] = pt(fract(t * (n === 2 ? 1.1 : 0.5) + j / (n === 1 ? 14 : 4))); p.rect(x - 2, y - 2, n === 1 ? 6 : 4, 4, '#fffbe6'); }
        for (const [x, y] of [pt(0), pt(1)]) { p.disc(x, y, 7, lo); p.disc(x, y, 6, c, mix(c, '#1b1220', 0.3)); p.rect(x - 3, y - 4, 3, 2, hi); }
      });
      return p;
    } };
}

/* Attribution: the till rings, then shares the credit out. */
const SHARE = [[1, 0, 0], [0, 0, 1], [0.34, 0.33, 0.33]], CH = [K.red, K.yellow, K.blue];
export function register() {
  const W = new World(214, 206, { yaw: 0.6, pitch: 0.5, ox: 104, oy: 136, zoom: 1.14 }), flag = new Pic(44, 20);
  const pad = (u, v) => { const a = (u - 6) % 11, b = (v - 5) % 9; if (u < 6 || u > 72 || v < 5 || v > 32) return 0; const col = Math.floor((u - 6) / 11); return a > 8.4 || b > 6.4 ? 0 : a > 6.6 || b > 5 ? C('#6d5a58') : C(col === 5 ? K.green : col === 4 ? K.orange : '#fffaf0'); };
  W.add(box(-42, -28, 0, 84, 64, 22, K.violet, { front: (u, v) => (u > 3 && u < 81 && v > 3 && v < 19 ? C(K.ink) : 0) }), box(-39, -20, 22, 78, 38, 10, K.violet, { m: turn(0, 0.34), top: pad }), box(-39, 10, 22, 78, 24, 34, K.violet, { front: (u, v) => (v > 4 && v < 9 && u > 6 && u < 72 && (u | 0) % 3 ? C('#4a3796') : 0) }), box(-6, 18, 56, 12, 6, 14, K.coal), box(20, 14, 56, 16, 14, 5, K.cream));

  return { world: W, draw(t, s) {
    const n = s.n ?? 2, T = t - (s.since || 0), open = out((T - 0.2) / 0.5); s.h = s.h || [0.34, 0.33, 0.33];
    W.begin(); const L = 40 * open;
    W.move(box(-38, -28 - L, 3, 76, L + 6, 15, K.cream, { front: (u, v) => (v > 5 && v < 9 && u > 30 && u < 46 ? C(K.coal) : 0), top: (u, v) => (u < 2 || u > 74 || v > L + 4 || Math.abs(u - 26) < 1 || Math.abs(u - 51) < 1 ? 0 : C('#3a3437')) }));
    for (let i = 0; i < 3; i++) { s.h[i] += (SHARE[n][i] - s.h[i]) * (T > 0.5 ? 0.16 : 0); const k = Math.round(s.h[i] * 12), x = -25.5 + i * 25; if (open > 0.8) for (let j = 0; j < k; j++) W.move(cyl(x, -48, 18.2 + j * 4, 9, 3.6, CH[i], { top: (u, v) => (Math.hypot(u, v) > 6.6 ? C('#fff3dc') : 0), side: (u, v) => (v > 2.7 ? C('#3a2a30') : 0) })); }
    const up = ease((T - 0.1) / 0.3), ring = T < 1.4 && Math.floor(T * 10) % 2; flag.clear(ring ? '#fffbe6' : K.ink); flag.text('SALE!', 7, 6, ring ? K.red : K.yellow).frame(1, 1, 42, 18, K.orange);
    W.move(box(-22, 15, 58 + up * 10, 44, 5, 20, K.ink, { front: show(flag, 0, 0, 1, true) }));
    const r = fract(t * 0.18) * 16; W.move(box(22, 20, 61, 12, 1.4, 6 + r, '#fffaf0', { front: (u, v) => (u > 2 && u < 10 && (v | 0) % 3 === 1 ? C('#8d8073') : 0) }));
    return W.pic;
  } };
}

/* dbt: rows fall through three tested layers, bad ones are kicked out. */
export function sieve() {
  const p = new Pic(140, 186), Y = [40, 92, 144];
  return { draw(t) {
    p.clear();
    for (let i = 0; i < 3; i++) { const w = 100 - i * 18, x = 58 - w / 2; p.rect(x + 3, Y[i] + 4, w, 8, '#7a2f55'); p.bevel(x, Y[i], w, 8, [K.cream, K.putty, K.yellow][i]); for (let k = 0; k < w / 9 - 1; k++) p.rect(x + 6 + k * 9, Y[i] + 2, 4, 4, K.ink); const lit = Math.floor(t * 3 + i) % 3 === 0; p.disc(x + w + 5, Y[i] + 4, 4, lit ? '#8affc1' : '#5c5256', lit ? K.green : '#3a3437'); }
    p.bevel(112, 158, 26, 26, K.coal); p.rect(115, 161, 20, 20, K.ink); for (let i = 0; i < 9; i++) p.rect(117 + (i % 3) * 6, 175 - Math.floor(i / 3) * 5, 5, 4, i % 2 ? K.red : '#a82a1c');
    p.bevel(30, 172, 56, 12, K.yellow); for (let i = 0; i < 5; i++) p.rect(35 + i * 10, 166, 8, 6, K.ink);
    for (let i = 0; i < 13; i++) {
      const u = fract(t * 0.16 + i / 13), n = Math.floor(t * 0.16 + i / 13) + i, bad = n % 4 === 1, out1 = 1 + (n % 2), x0 = 58 + (noise(n, 3) - 0.5) * (72 - 30 * u), y = u * 182 - 14, gate = (Y[out1 - 1] - 6 + 14) / 182;
      if (bad && u > gate) { const k = (u - gate) / (1 - gate), x = lerp(x0, 125, Math.min(1, k * 1.5)), yy = Y[out1 - 1] - 8 - Math.sin(Math.min(1, k * 1.5) * Math.PI) * 26 + Math.min(1, k * 1.5) ** 2 * (166 - Y[out1 - 1]); if (k < 0.67) { p.rect(x - 4, yy - 3, 9, 7, K.ink).rect(x - 3, yy - 2, 7, 5, K.red); } } else if (y < 164) { const tidy = u > 0.62 ? '#fffbe6' : u > 0.3 ? '#fbe3ee' : bad ? '#ff9a86' : [K.blue, K.green, K.orange][n % 3]; p.rect(x0 - 4, y - 3, 9, 7, K.ink).rect(x0 - 3, y - 2, 7, 5, tidy); }
    }
    return p;
  } };
}
export function gauges() {
  const p = new Pic(216, 88), col = [[K.green, K.yellow, K.red], [K.red, K.yellow, K.green], [K.red, K.yellow, K.green]], go = [0.24, 0.78, 0.68];
  return { labels: ['CAC', 'LTV', 'ROAS'].map((x, i) => ({ x: 36 + i * 72, y: 73, text: x })), draw(t) {
    p.clear(); const e = out((t - 0.3) / 1.4);
    for (let i = 0; i < 3; i++) { const cx = 36 + i * 72, cy = 50, a = Math.PI * (1 - (lerp(0.5, go[i], e) + Math.sin(t * 1.7 + i * 2) * 0.035)); p.disc(cx + 2, cy + 2, 33, '#5a2140'); 
      for (let y = cy - 33; y <= cy + 33; y++) for (let x = cx - 33; x <= cx + 33; x++) { const d = Math.hypot(x - cx, y - cy); if (d > 33) continue; const an = 1 - Math.atan2(cy - y, x - cx) / Math.PI; p.set(x, y, d > 30 ? (x - cx + y - cy < 0 ? '#a59a94' : '#4a4448') : y > cy + 10 ? '#fffaf0' : d > 19 && d < 26 && y <= cy ? col[i][clamp(Math.floor(an * 3), 0, 2)] : '#fffaf0'); }
      p.line(cx, cy, cx + Math.cos(a) * 24, cy - Math.sin(a) * 24, K.ink, 2).disc(cx, cy, 4, K.ink); }
    return p;
  } };
}

/* The warehouse: three floors, one lift. */
export function tower() {
  const W = new World(226, 342, { yaw: 0.72, pitch: 0.46, ox: 108, oy: 296, zoom: 1.1 }), FL = [6, 90, 174], w = 104, d = 78, X = -56, Y = -34;
  FL.forEach((z, i) => { const c = [K.wood, '#aab4c4', '#efc02f'][i];
    W.add(box(X, Y, z - 6, w, d, 6, K.coal), box(X, Y + d - 4, z, w, 4, 72, mix2(c), { front: (u, v) => ((v | 0) % 9 === 0 || ((u + (Math.floor(v / 9) % 2) * 9) | 0) % 18 === 0 ? C(mixd(c)) : 0) }), box(X, Y, z, 4, d - 4, 72, mix2(c), { right: (u, v) => (u > 22 && u < 52 && v > 16 && v < 42 ? (Math.abs(u - 37) < 1 || Math.abs(v - 29) < 1 ? C(K.coal) : { glow: C('#bfe6f5') }) : (v | 0) % 9 === 0 ? C(mixd(c)) : 0) })); });
  W.add(box(X, Y, 252, w + 28, d, 6, K.coal), box(X + 30, Y + 30, 258, 26, 24, 12, K.putty), cyl(X + 86, Y + 40, 258, 9, 16, K.cream), cyl(X + 86, Y + 40, 274, 10, 3, K.red));
  W.add(box(X, Y, 0, w + 28, d, 1.5, K.coal));
  for (const y of [Y + 18, Y + 56]) W.add(box(X + w + 24, y, 0, 3, 3, 252, K.cream));
  // bronze: a jumble. silver: rows. gold: a star.
  for (let i = 0; i < 15; i++) { const s = 9 + noise(i, 21) * 7; W.add(box(X + 14 + noise(i, 8) * 62, Y + 12 + noise(i, 15) * 46, FL[0] + (i > 9 ? 12 : 0), s, s, s, ['#b8652e', '#d98a48', '#8f4f22'][i % 3], { m: turn(noise(i, 2) * 3, i > 9 ? 0.3 : 0), front: (u, v) => (Math.abs(u - s / 2) < 1 ? C('#6b3714') : 0) })); }
  W.add(cyl(X + 18, Y + 12, FL[0], 7, 16, '#d98a48', { side: (u, v) => ((v | 0) % 6 === 2 ? C('#6b3714') : 0) }));
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) for (let z = 0; z < 3 - r; z++) W.add(box(X + 12 + c * 17, Y + 46 - r * 26, FL[1] + z * 13, 14, 16, 12, (c + z) % 2 ? '#dfe5ee' : '#c3ccd9', { front: (u, v) => (v > 3 && v < 6 && u > 3 && u < 11 ? C('#5f6d85') : 0) }));
  const gc = [X + 52, Y + 34]; W.add(box(gc[0] - 13, gc[1] - 13, FL[2], 26, 26, 26, '#f3c52f', { front: (u, v) => (u > 5 && u < 21 && v > 6 && (v | 0) % 5 < 2 && v < 21 ? C('#8f6a08') : 0) }));
  for (const [a, b] of [[-34, 0], [34, 0], [0, 24], [0, -23]]) W.add(box(gc[0] + a - 8, gc[1] + b - 7, FL[2], 16, 14, 13, '#ffdf6b', { front: (u, v) => (u > 4 && u < 12 && v > 4 && v < 7 ? C('#8f6a08') : 0) }), box(gc[0] + (a ? Math.sign(a) * 13 + (a < 0 ? -13 : 0) : -2), gc[1] + (b ? Math.sign(b) * 13 + (b < 0 ? -4 : 0) : -2), FL[2], a ? 13 : 4, b ? 4 : 4, 3, '#fff3b0'));
  return { world: W, draw(t, s) {
    const auto = s.n === undefined, k = auto ? (t * 0.16) % 3 : 0, i = auto ? Math.floor(k) : s.n, goal = FL[i]; s.z = s.z === undefined ? FL[0] : s.z + clamp(goal - s.z, -5, 5); const there = Math.abs(goal - s.z) < 1; if (!there) s.at = t;
    W.begin(); const col = ['#c4763a', '#c3ccd9', '#f3c52f'][s.z < 50 ? 0 : s.z < 134 ? 1 : 2], x = X + w + 2, z = s.z;
    W.move(box(x, Y + 16, z - 3, 24, 42, 3, K.red), box(x + 11, Y + 36, z, 1.4, 1.4, 252 - z, K.ink));
    const m = there ? ease((t - (s.at || 0) - 0.2) / 0.8) : 0; W.move(box(x + 5, Y + 28 - m * 18, z, 15, 15, 13, col, { front: (u, v) => (Math.abs(u - 7) < 1 || Math.abs(v - 6) < 0.8 ? C(mixd(col)) : 0), right: (u, v) => (Math.abs(u - 7) < 1 ? C(mixd(col)) : 0) }));
    FL.forEach((f, j) => W.move(box(X + 40, Y + d - 8, f + 62, 18, 4, 3, '#fffbe6', { glow: 1, front: () => ({ glow: C(j === i ? '#fffbe6' : '#6d6260') }) })));
    if (i === 2) for (let j = 0; j < 6; j++) { const a = j * 1.9 + t * 0.9, [px, py] = W.at(gc[0] + Math.cos(a) * 32, gc[1] + Math.sin(a) * 22, FL[2] + 24 + Math.sin(t * 3 + j) * 8), P = W.pic, b = Math.sin(t * 5 + j * 2); if (b > 0) P.rect(px - 2, py, 5, 1, '#fffbe6').rect(px, py - 2, 1, 5, '#fffbe6'); }
    return W.pic;
  } };
}
function mix2(c) { const k = mix(c, '#fff3dc', 0.35); return '#' + [k & 255, (k >> 8) & 255, (k >> 16) & 255].map((v) => v.toString(16).padStart(2, '0')).join(''); }
function mixd(c) { return mix(c, '#3a2440', 0.4); }

/* Contact: a letter goes in, the flag goes up. */
export function mailbox() {
  const W = new World(196, 200, { yaw: 0.62, pitch: 0.42, ox: 92, oy: 170, zoom: 1.2 });
  W.add(box(-6, -4, 0, 10, 10, 56, K.wood), box(-26, -20, 0, 50, 42, 4, K.green, { top: (u, v) => (noise(u | 0, v | 0) > 0.7 ? C('#2f7d3c') : 0) }), box(-22, -34.6, 56, 42, 70.6, 24, K.blue, { front: (u, v) => (u > 3 && u < 39 && v > 2 ? C(K.ink) : 0) }), cyl(-1, -34, 80, 21, 70, K.blue, { along: 'y', top: (u, v) => (Math.hypot(u, v) < 18 ? C(K.ink) : 0) }), box(20, -4, 70, 3, 6, 6, K.coal));
  for (const [x, y, c] of [[-20, -14, K.yellow], [17, -15, K.pink], [-17, 12, K.orange]]) W.add(cyl(x, y, 4, 0.9, 8, '#2f7d3c'), ball(x, y, 14, 3.4, c));
  return { world: W, draw(t, s) {
    const T = ((t - (s.since || 0)) % 6.5), m = ease((T - 0.4) / 1.3), up = ease((T - 1.8) / 0.4) * (1 - ease((T - 5.8) / 0.4)); W.begin();
    if (m < 1) W.move(box(-15, lerp(-96, -30, m), 74 + Math.sin((1 - m) * 5) * 8, 28, 20, 2, '#fffaf0', { m: turn(0, (1 - m) * 0.4), top: (u, v) => (Math.abs(v - 20 + Math.min(u, 28 - u) * 0.8) < 1 ? C('#8d8073') : u > 21 && v > 13 && v < 18 ? C(K.red) : 0) }));
    const a = up * Math.PI / 2; W.move(box(23 - 1, 0 - Math.cos(a) * 11 - 1.5, 73 + Math.sin(a) * 11 - 11, 2.4, 3, 22, K.red, { m: turn(0, Math.PI / 2 - a) }), box(22, -Math.cos(a) * 24 - 5, 73 + Math.sin(a) * 24 - 5, 2.4, 10, 9, K.yellow));
    return W.pic;
  } };
}
export function books() {
  const W = new World(190, 150, { yaw: 0.6, pitch: 0.45, ox: 88, oy: 118, zoom: 1.2 });
  const book = (z, w, d, h, c, r) => { const m = turn(r); return [box(-w / 2, -d / 2, z, w, d, h, c, { m, front: (u, v) => (v > 2 && v < h - 2 && u > 6 && u < w - 1 ? C((v | 0) % 2 ? '#fffaf0' : '#d9ccb8') : 0), right: (u, v) => (v > 2 && v < h - 2 ? C((v | 0) % 2 ? '#fffaf0' : '#d9ccb8') : 0) })]; };
  W.add(book(0, 84, 58, 13, K.blue, 0.08), book(13, 76, 54, 11, K.orange, -0.12), book(24, 70, 52, 12, K.green, 0.16));
  return { world: W, draw(t) { const y = Math.max(0, Math.sin(t * 1.6)) * 7, m = turn(0.5 + Math.sin(t * 0.8) * 0.15), z = 37 + y; W.begin().move(cyl(0, 0, z, 17, 11, '#4a34a8'), box(-27, -27, z + 11, 54, 54, 3, K.violet, { m }), cyl(0, 0, z + 14, 3, 1.6, K.yellow)); const [a, b] = W.at(0, 0, z + 15), [c, d] = W.at(27, -14, z + 14); W.pic.line(a, b, c, d, K.yellow, 2).line(c, d, c + Math.sin(t * 2) * 2, d + 16, K.yellow, 2).rect(c - 2 + Math.sin(t * 2) * 2, d + 14, 5, 8, K.orange); return W.pic; } };
}
export function seal() {
  const p = new Pic(56, 64);
  return { draw(t, s) { const c = s.c || K.orange; p.clear(); p.sprite(['aa     bb', 'aa     bb', 'aaa   bbb', 'aaa   bbb', 'aaa   bbb', 'aaa   bbb', 'aa     bb', 'a       b'], 14, 44, { a: K.red, b: '#a82a1c' }, 3); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + t * 0.3; p.disc(28 + Math.cos(a) * 21, 26 + Math.sin(a) * 21, 5, c, mix(c, '#7a2408', 0.3)); } p.disc(28, 26, 20, c, mix(c, '#7a2408', 0.25)).ring(28, 26, 16, 1, '#fffaf0'); p.line(20, 26, 26, 32, '#fffaf0', 4).line(26, 32, 37, 19, '#fffaf0', 4); const x = fract(t * 0.35) * 110 - 25; for (let y = 6; y < 47; y++) for (let k = 0; k < 4; k++) if (p.get(x + k - y * 0.5, y)) p.set(x + k - y * 0.5, y, '#fffaf0'); return p; } };
}
/* The lead between two boards: data on its way to the next machine. */
export function cable() {
  const p = new Pic(240, 46);
  return { draw(t, s) { const c = s.c || K.yellow, lo = mix(c, '#1b1220', 0.55), hi = mix(c, '#ffffff', 0.45), pt = (u) => [lerp(s.flip ? 204 : 36, s.flip ? 60 : 180, ease(u)), u * 50 - 2]; p.clear(); for (const [o, w, q] of [[-3, 7, lo], [-2, 5, C(c)]]) for (let i = 0; i <= 260; i++) { const [x, y] = pt(i / 260); p.rect(x + o, y + o, w, w, q); } for (let i = 0; i <= 260; i++) { const [x, y] = pt(i / 260); p.set(x - 2, y - 2, hi); } for (let k = 0; k < 3; k++) { const [x, y] = pt(fract(t * 0.5 + k / 3)); p.rect(x - 4, y - 4, 9, 9, K.ink).rect(x - 3, y - 3, 7, 7, '#fffbe6'); } return p; } };
}
