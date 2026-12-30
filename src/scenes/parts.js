import { box, cyl, ball, turn, show, C, Pic, mix } from '../pix/pix.js';

export const K = {
  ink: '#232022', cream: '#ece3d6', putty: '#e4dacb', shade: '#c3b7a6', coal: '#4a4448', night: '#2a1f9c', glow: '#f4f0ff', mint: '#8affc1',
  yellow: '#f7d417', orange: '#f07a16', green: '#4fae5b', red: '#dc3f2c', pink: '#f291b8', blue: '#3b78de', violet: '#7a5be0', wood: '#c4763a', teal: '#2aa198',
};
const keys = (u, v) => (u % 5 > 0.9 && v % 5 > 0.9 ? C('#efe6d8') : C('#9a8e82'));

/** A desk computer. Its screen is `pic`, 58 x 42. Front corner at x, y, z. */
export function computer(x, y, z, pic, { body = K.putty, on = true } = {}) {
  const base = [
    box(x, y, z, 84, 62, 15, body, { front: (u, v) => (u > 50 && u < 78 && v > 5 && v < 7.4 ? C(K.ink) : u > 6 && u < 9.2 && v > 5 && v < 8.2 ? { glow: C('#58e07a') } : 0), right: (u, v) => (u > 10 && u < 50 && (v | 0) % 3 === 1 && v < 12 ? C('#6d6260') : 0) }),
    box(x + 10, y + 8, z + 15, 64, 46, 4, K.shade),
    box(x + 4, y + 4, z + 19, 76, 50, 58, body, { front: (u, v) => {
      const a = u - 9, b = v - 7;
      if (a >= 0 && a < 58 && b >= 0 && b < 42) return C(K.night);
      if (a >= -2.5 && a < 60.5 && b >= -2.5 && b < 44.5) return C(K.coal);
      return u > 60 && u < 66 && v > 52 && v < 54 ? C('#8a7d78') : 0;
    }, right: (u, v) => (v > 8 && v < 30 && u > 24 && u < 44 && (v | 0) % 4 === 0 ? C('#6d6260') : 0) }),
  ];
  // the lit glass is drawn every frame, just in front of the case
  const glass = box(x + 13, y + 3.4, z + 28, 58, 0.8, 42, K.night, { front: show(pic, 0, 0, 1, true), soft: 1 });
  return { base, glass: on ? [glass] : [] };
}
export const keyboard = (x, y, z, w = 86, d = 30, c = K.putty) => box(x, y, z, w, d, 6, c, { top: (u, v) => (u > 4 && u < w - 4 && v > 4 && v < d - 4 ? keys(u - 4, v - 4) : 0) });

/** A floppy disk standing on its edge or lying flat. */
export function floppy(x, y, z, c, m = turn()) {
  const face = (u, v) => (v < 6 && u > 4 && u < 13 ? C(u > 9 && u < 11 ? '#5a5256' : '#cfc6bd') : v > 9 && u > 3 && u < 15 ? C((v | 0) % 3 ? '#f4ecdf' : '#cdbfae') : 0);
  return box(x, y, z, 18, 18, 2.2, c, { top: face, m });
}
export const mug = (x, y, z, c = K.red) => [cyl(x, y, z, 7, 13, c, { top: (u, v) => (u * u + v * v < 30 ? C('#4a2a1c') : 0) }), box(x + 6, y - 1.5, z + 3, 5, 3, 7, c, { front: (u, v) => (u > 0 && u < 3 && v > 2 && v < 5 ? null : 0) })];

/** Face for a screen: mood -1 objects, 0 thinks, 1 agrees. */
export function face(p, mood, t, k = 0) {
  const bg = mood < -0.3 ? K.orange : mood > 0.3 ? K.green : K.night;
  const blink = (t * 0.7 + k * 0.37) % 3 < 0.12, c = '#fffbe9', cx = p.w >> 1, cy = p.h >> 1;
  p.clear(bg);
  for (const s of [-1, 1]) p.rect(cx + s * 4 - 1, cy - 4 + (blink ? 1 : 0), 2, blink ? 1 : 3, c);
  if (mood > 0.3) { p.rect(cx - 3, cy + 3, 6, 1, c); p.set(cx - 4, cy + 2, c); p.set(cx + 3, cy + 2, c); } else if (mood < -0.3) { p.rect(cx - 3, cy + 2, 6, 1, c); p.set(cx - 4, cy + 3, c); p.set(cx + 3, cy + 3, c); } else { const n = Math.floor(t * 3 + k) % 4; for (let i = 0; i < n; i++) p.set(cx - 3 + i * 3, cy + 3, c); }
  return p;
}
export { box, cyl, ball, turn, show, C, Pic, mix };
