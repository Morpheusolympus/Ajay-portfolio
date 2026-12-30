/**
 * A small software renderer for pixel art.
 *
 * `Pic` is a picture you draw on in 2D. `World` holds solid shapes (boxes,
 * cylinders, balls) and casts one ray per pixel, so a machine can be lit, throw
 * a shadow and be turned round by hand. Both write plain bytes: no WebGL.
 */
import { glyph } from './font.js';

/** '#rrggbb' to a packed 0xAABBGGRR, the byte order ImageData wants. */
const memo = new Map();
export function C(hex) {
  if (typeof hex === 'number') return hex;
  let v = memo.get(hex);
  if (v === undefined) {
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    memo.set(hex, v);
  }
  return v;
}
export function mix(a, b, m) {
  a = C(a); b = C(b);
  const f = (s) => { const x = (a >> s) & 255, y = (b >> s) & 255; return (x + (y - x) * m) & 255; };
  return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
}
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, m) => a + (b - a) * m;
export const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
export const out = (v) => 1 - (1 - clamp(v)) ** 3;
export const fract = (v) => v - Math.floor(v);

/** Fixed noise, so grain never crawls. */
const NOISE = new Float32Array(4096);
{ let s = 7; for (let i = 0; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; NOISE[i] = (s >> 8 & 0xffff) / 65535; } }
export const noise = (x, y) => NOISE[(x * 73 + y * 151 + ((x * y) >> 3)) & 4095];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

export class Pic {
  constructor(w, h) { this.w = w; this.h = h; this.px = new Uint32Array(w * h); }
  clear(c = 0) { this.px.fill(c ? C(c) : 0); return this; }
  set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = C(c); }
  get(x, y) { x |= 0; y |= 0; return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.px[y * this.w + x] : 0; }
  rect(x, y, w, h, c) {
    c = C(c); x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const x0 = Math.max(0, x), x1 = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h);
    for (let j = Math.max(0, y); j < y1; j++) if (x1 > x0) this.px.fill(c, j * this.w + x0, j * this.w + x1);
    return this;
  }
  frame(x, y, w, h, c) { this.rect(x, y, w, 1, c); this.rect(x, y + h - 1, w, 1, c); this.rect(x, y, 1, h, c); this.rect(x + w - 1, y, 1, h, c); return this; }
  /** Raised panel: light on the top left, dark on the bottom right. */
  bevel(x, y, w, h, c, up = 1) {
    const hi = mix(c, '#ffffff', 0.45), lo = mix(c, '#1c1420', 0.45);
    this.rect(x, y, w, h, c); this.rect(x, y, w, 1, up ? hi : lo); this.rect(x, y, 1, h, up ? hi : lo);
    this.rect(x, y + h - 1, w, 1, up ? lo : hi); this.rect(x + w - 1, y, 1, h, up ? lo : hi); return this;
  }
  disc(cx, cy, r, c, c2) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = (x - cx) ** 2 + (y - cy) ** 2;
      if (d <= r * r) this.set(x, y, c2 && (x - cx) + (y - cy) > (bayer(x, y) - 0.3) * r ? c2 : c);
    }
    return this;
  }
  ring(cx, cy, r, w, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.hypot(x - cx, y - cy); if (d <= r && d > r - w) this.set(x, y, c);
    }
    return this;
  }
  line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); if (w === 1) this.set(Math.round(x), Math.round(y), c); else this.rect(Math.round(x - o), Math.round(y - o), w, w, c); }
    return this;
  }
  text(s, x, y, c, k = 1) {
    x |= 0; y |= 0; const x0 = x;
    for (const ch of s) {
      if (ch === '\n') { x = x0; y += 9 * k; continue; }
      const g = glyph(ch);
      for (let r = 0; r < 7; r++) for (let b = 0; b < 5; b++) if (g[r] & (16 >> b)) { if (k === 1) this.set(x + b, y + r, c); else this.rect(x + b * k, y + r * k, k, k, c); }
      x += 6 * k;
    }
    return this;
  }
  /** Rows of characters looked up in a palette. A space is see-through. */
  sprite(rows, x, y, pal, k = 1) {
    x = Math.round(x); y = Math.round(y);
    for (let r = 0; r < rows.length; r++) for (let i = 0; i < rows[r].length; i++) {
      const c = pal[rows[r][i]]; if (c) { if (k === 1) this.set(x + i, y + r, c); else this.rect(x + i * k, y + r * k, k, k, c); }
    }
    return this;
  }
  /** Fill with a gradient, dithered between its colours. */
  dither(x, y, w, h, cols, f) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = clamp(f(i / w, j / h)) * (cols.length - 1), a = Math.floor(v);
      this.set(x + i, y + j, v - a > bayer(x + i, y + j) ? cols[Math.min(a + 1, cols.length - 1)] : cols[a]);
    }
    return this;
  }
  blit(p, x, y) { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const c = p.px[j * p.w + i]; if (c) this.set(x + i, y + j, c); } return this; }
}

/** Five tones of one colour, from shade to light. */
const ramps = new Map();
export function ramp(hex) {
  let r = ramps.get(hex);
  if (!r) { r = [mix(hex, '#1d1428', 0.72), mix(hex, '#2a1a35', 0.48), mix(hex, '#3a2440', 0.22), C(hex), mix(hex, '#fff6e0', 0.42), mix(hex, '#fffaf0', 0.72)]; ramps.set(hex, r); }
  return r;
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Turn about the upright axis, then about the side axis. */
export function turn(z = 0, x = 0, y = 0) {
  const cz = Math.cos(z), sz = Math.sin(z), cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y);
  // columns are where the shape's own x, y and z axes point
  const X = [cy, 0, -sy], Y = [sx * sy, cx, sx * cy], Z = [cx * sy, -sx, cx * cy];
  const t = (v) => [cz * v[0] - sz * v[1], sz * v[0] + cz * v[1], v[2]];
  return [t(X), t(Y), t(Z)];
}
const LEVEL = turn();
const ALONG_X = [[0, 1, 0], [0, 0, 1], [1, 0, 0]], ALONG_Y = [[0, 0, 1], [1, 0, 0], [0, 1, 0]];

export class World {
  /** ox, oy: where the world's origin lands in the picture. zoom: pixels per unit. */
  constructor(w, h, { yaw = -0.785, pitch = 0.5236, ox = w / 2, oy = h * 0.7, zoom = 1 } = {}) {
    this.pic = new Pic(w, h); this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.zoom = zoom;
    this.depth = new Float32Array(w * h); this.solid = []; this.floor = 0;
    this.base = new Uint32Array(w * h); this.baseDepth = new Float32Array(w * h);
    this.yaw = yaw; this.pitch = pitch; this.home = yaw; this.stale = true; this.aim();
  }
  aim() {
    const { yaw: a, pitch: p } = this, ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(p), sp = Math.sin(p);
    this.R = [ca, sa, 0]; this.D = [sa * cp, -ca * cp, sp]; this.U = [-sa * sp, ca * sp, cp];
    const l = [-0.5 * ca + 0.42 * sa, -0.5 * sa - 0.42 * ca, 0.78], n = Math.hypot(...l); this.L = l.map((v) => v / n);
  }
  spin(yaw) { if (Math.abs(yaw - this.yaw) > 0.004) { this.yaw = yaw; this.aim(); this.stale = true; } }
  /** Where a point in the world lands in the picture. */
  at(x, y, z) { const p = [x, y, z]; return [this.ox + dot(p, this.R) * this.zoom, this.oy - dot(p, this.U) * this.zoom]; }

  /** Shapes. `o` can hold: top, front, back, left, right (painters), m (turn), glow, flat. */
  static box(x, y, z, w, d, h, color, o = {}) { return { k: 0, c: [x + w / 2, y + d / 2, z + h / 2], s: [w / 2, d / 2, h / 2], color, m: o.m || LEVEL, ...o }; }
  static cyl(x, y, z, r, h, color, o = {}) { // x, y, z is the middle of the base
    const ax = o.along === 'x' ? ALONG_X : o.along === 'y' ? ALONG_Y : o.m || LEVEL;
    const c = [x + ax[2][0] * h / 2, y + ax[2][1] * h / 2, z + ax[2][2] * h / 2];
    return { k: 1, c, s: [r, r, h / 2], color, ...o, m: ax };
  }
  static ball(x, y, z, r, color, o = {}) { return { k: 2, c: [x, y, z], s: [r, r, r], color, m: LEVEL, ...o }; }
  add(...p) { this.solid.push(...p.flat()); this.stale = true; return this; }

  prep(p) {
    const { R, U, D, zoom } = this, m = p.m, s = p.s;
    p.d = [dot(m[0], D), dot(m[1], D), dot(m[2], D)];
    p.r = [dot(m[0], R) / zoom, dot(m[1], R) / zoom, dot(m[2], R) / zoom];
    p.u = [dot(m[0], U) / zoom, dot(m[1], U) / zoom, dot(m[2], U) / zoom];
    const e = (q) => (Math.abs(q[0]) * s[0] + Math.abs(q[1]) * s[1] + Math.abs(q[2]) * s[2]) * zoom * zoom;
    const cx = this.ox + dot(p.c, R) * zoom, cy = this.oy - dot(p.c, U) * zoom, ex = e(p.r), ey = e(p.u);
    p.x0 = Math.max(0, Math.floor(cx - ex)); p.x1 = Math.min(this.w - 1, Math.ceil(cx + ex));
    p.y0 = Math.max(0, Math.floor(cy - ey)); p.y1 = Math.min(this.h - 1, Math.ceil(cy + ey));
    p.cx = cx; p.cy = cy; p.cd = dot(p.c, D);
    p.dl = [dot(m[0], this.L), dot(m[1], this.L), dot(m[2], this.L)];
  }

  /** Does anything stand between this point and the light? */
  shaded(x, y, z, skip) {
    for (const p of this.solid) {
      if (p === skip || p.noShade) continue;
      const m = p.m, s = p.s, X = x - p.c[0], Y = y - p.c[1], Z = z - p.c[2], d = p.dl;
      const o0 = X * m[0][0] + Y * m[0][1] + Z * m[0][2], o1 = X * m[1][0] + Y * m[1][1] + Z * m[1][2], o2 = X * m[2][0] + Y * m[2][1] + Z * m[2][2];
      let a = 0.6, b = 1e9;
      if (p.k === 0 || p.k === 1) {
        const i0 = p.k === 0 ? 0 : 2;
        for (let i = i0; i < 3; i++) {
          const o = i === 0 ? o0 : i === 1 ? o1 : o2, v = d[i];
          if (Math.abs(v) < 1e-6) { if (Math.abs(o) > s[i]) { b = -1; break; } continue; }
          const q0 = (-s[i] - o) / v, q1 = (s[i] - o) / v; a = Math.max(a, Math.min(q0, q1)); b = Math.min(b, Math.max(q0, q1));
        }
      }
      if (b > a && p.k > 0) {
        const three = p.k === 2 ? 1 : 0, A = d[0] * d[0] + d[1] * d[1] + three * d[2] * d[2], B = o0 * d[0] + o1 * d[1] + three * o2 * d[2], Q = B * B - A * (o0 * o0 + o1 * o1 + three * o2 * o2 - s[0] * s[0]);
        if (Q < 0 || A < 1e-9) continue;
        const q = Math.sqrt(Q); a = Math.max(a, (-B - q) / A); b = Math.min(b, (-B + q) / A);
      }
      if (b > a) return true;
    }
    return false;
  }

  /** Cast one shape into the picture. */
  cast(p, shadows) {
    this.prep(p);
    const { w, depth, zoom, R, U, D } = this, px = this.pic.px, d = p.d, s = p.s, tone = ramp(p.color), L = this.L, m = p.m;
    const g = p.see; // see-through: draw only some pixels
    for (let j = p.y0; j <= p.y1; j++) for (let i = p.x0; i <= p.x1; i++) {
      if (g && ((i + j * 2) % g)) continue;
      const a = i + 0.5 - p.cx, b = p.cy - j - 0.5;
      const o0 = a * p.r[0] + b * p.u[0], o1 = a * p.r[1] + b * p.u[1], o2 = a * p.r[2] + b * p.u[2];
      let far = 1e9, near = -1e9, face = 2;
      if (p.k === 0) {
        let miss = false;
        for (let q = 0; q < 3; q++) {
          const o = q === 0 ? o0 : q === 1 ? o1 : o2, v = d[q];
          if (Math.abs(v) < 1e-6) { if (Math.abs(o) > s[q]) { miss = true; break; } continue; }
          const t0 = (-s[q] - o) / v, t1 = (s[q] - o) / v, hi = Math.max(t0, t1), lo = Math.min(t0, t1);
          if (hi < far) { far = hi; face = q; } if (lo > near) near = lo;
        }
        if (miss || near > far) continue;
      } else {
        const three = p.k === 2 ? 1 : 0;
        const A = d[0] * d[0] + d[1] * d[1] + three * d[2] * d[2], B = o0 * d[0] + o1 * d[1] + three * o2 * d[2];
        const Q = B * B - A * (o0 * o0 + o1 * o1 + three * o2 * o2 - s[0] * s[0]);
        if (Q < 0) continue;
        if (A < 1e-9) { far = 1e9; } else { const q = Math.sqrt(Q); far = (-B + q) / A; near = (-B - q) / A; }
        face = 3;
        if (!three) {
          const v = d[2];
          if (Math.abs(v) < 1e-6) { if (Math.abs(o2) > s[2]) continue; }
          else { const t0 = (-s[2] - o2) / v, t1 = (s[2] - o2) / v, hi = Math.max(t0, t1), lo = Math.min(t0, t1); if (hi < far) { far = hi; face = 2; } if (lo > near) near = lo; }
          if (near > far) continue;
        }
      }
      const at = j * w + i, z = p.cd + far;
      if (z < depth[at]) continue;
      const l0 = o0 + far * d[0], l1 = o1 + far * d[1], l2 = o2 + far * d[2];
      let n0 = 0, n1 = 0, n2 = 0, u = 0, v = 0, paint = null, edge = 0;
      if (p.k === 0) {
        const sg = d[face] > 0 ? 1 : -1;
        if (face === 2) { n2 = sg; u = l0 + s[0]; v = s[1] - l1; paint = p.top; edge = Math.min(u, v); }
        else if (face === 1) { n1 = sg; u = sg < 0 ? l0 + s[0] : s[0] - l0; v = s[2] - l2; paint = sg < 0 ? p.front : p.back; edge = Math.min(u, v); }
        else { n0 = sg; u = sg > 0 ? l1 + s[1] : s[1] - l1; v = s[2] - l2; paint = sg > 0 ? p.right : p.left; edge = Math.min(u, v); }
      } else if (p.k === 1) {
        if (face === 2) { n2 = d[2] > 0 ? 1 : -1; u = l0; v = -l1; paint = p.top; edge = s[0] - Math.hypot(l0, l1); }
        else { n0 = l0 / s[0]; n1 = l1 / s[0]; u = (Math.atan2(l0, -l1) / Math.PI) * 180; v = s[2] - l2; paint = p.side; edge = v; }
      } else { n0 = l0 / s[0]; n1 = l1 / s[0]; n2 = l2 / s[0]; edge = 9; paint = p.side; u = (Math.atan2(l0, -l1) / Math.PI) * 180; v = (Math.asin(clamp(n2, -1, 1)) / Math.PI) * 180; }
      let c = paint ? paint(u, v, i, j) : 0;
      if (c === null) continue; // a hole
      const lx = n0 * p.dl[0] + n1 * p.dl[1] + n2 * p.dl[2];
      let light = 0.3 + 0.62 * Math.max(0, lx);
      if (shadows && lx > 0 && !p.glow) {
        const X = p.c[0] + l0 * m[0][0] + l1 * m[1][0] + l2 * m[2][0], Y = p.c[1] + l0 * m[0][1] + l1 * m[1][1] + l2 * m[2][1], Z = p.c[2] + l0 * m[0][2] + l1 * m[1][2] + l2 * m[2][2];
        if (this.shaded(X, Y, Z, p)) light *= 0.55;
      }
      if (c && (p.glow || c.glow)) c = C(c.glow || c);
      else if (c) { const lum = clamp(light * 1.25 + (noise(i, j) - 0.5) * 0.2, 0.25, 1.15); c = lum < 1 ? mix(c, '#24152c', (1 - lum) * 0.8) : mix(c, '#fff8e8', (lum - 1) * 0.9); }
      else if (p.glow) c = tone[3];
      else {
        if (edge < 1.1 / zoom + 0.35 && !p.soft) light += 0.2;
        const q = light * 5.1 + (noise(i, j) - 0.5) * 1.5 + (bayer(i, j) - 0.5) * 0.55;
        c = tone[q < 0 ? 0 : q > 5 ? 5 : q | 0];
      }
      px[at] = c; depth[at] = z;
    }
    void R; void U; void D; void L;
  }

  /** Draw everything that stands still once, then keep it. */
  bake() {
    const { w, h, pic, depth } = this;
    this.aim(); pic.clear(); depth.fill(-1e6);
    for (const p of this.solid) this.prep(p);
    for (const p of this.solid) this.cast(p, true);
    if (this.floor !== null) { // the shadow on the paper
      const { R, U, D } = this, k = 1 / D[2];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const at = j * w + i; if (pic.px[at]) continue;
        const a = (i + 0.5 - this.ox) / this.zoom, b = (this.oy - j - 0.5) / this.zoom;
        const Z = b * U[2], t = (this.floor - Z) * k, X = a * R[0] + b * U[0] + t * D[0], Y = a * R[1] + b * U[1] + t * D[1];
        if (this.shaded(X, Y, this.floor, null) && noise(i, j) < 0.86) pic.px[at] = 0x8a1c1218;
      }
    }
    // a thin dark line where near things stand in front of far ones
    const src = pic.px.slice();
    for (let j = 1; j < h; j++) for (let i = 1; i < w; i++) {
      const at = j * w + i, z = depth[at]; if (z < -1e5) continue;
      for (const o of [at - 1, at + 1, at - w, at + w]) if (z - depth[o] > 9) { pic.px[at] = mix(src[at], '#1b1220', depth[o] < -1e5 ? 0.5 : 0.35); break; }
    }
    this.base.set(pic.px); this.baseDepth.set(depth); this.stale = false;
  }
  /** Start a frame: the still part, ready for moving shapes. */
  begin() { if (this.stale) this.bake(); this.pic.px.set(this.base); this.depth.set(this.baseDepth); return this; }
  move(...ps) { for (const p of ps.flat()) this.cast(p, false); return this; }
}
export const { box, cyl, ball } = World;

/** Use a picture as a painter for one face, `k` picture pixels per unit. */
export const show = (pic, x = 0, y = 0, k = 1, glow = false) => (u, v) => {
  const i = (u - x) * k, j = (v - y) * k;
  if (i < 0 || j < 0 || i >= pic.w || j >= pic.h) return 0;
  const c = pic.px[(j | 0) * pic.w + (i | 0)];
  return c ? (glow ? { glow: c } : c) : 0;
};
