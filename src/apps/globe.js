/** A pixel globe: land and sea sampled per pixel, then ports, lanes and ships on top. */
import { Pic, C, mix, bayer, noise, clamp, lerp, ease } from '../pix/pix.js';
import { mask, LW, LH } from './land.js';

const D = Math.PI / 180;
const SEA = ['#120f3f', '#1c1766', '#2a1f9c', '#3a3cc4', '#4a63d6'].map(C);
const GREEN = ['#17452a', '#24693a', '#3b8f4a', '#5fb35c', '#93cf72'].map(C), SAND = ['#6b4a22', '#a37334', '#cf9c4b', '#e8c274', '#f6dfa4'].map(C), ICE = ['#8d93b8', '#b9c0dc', '#dfe4f2', '#f5f6fb', '#ffffff'].map(C);
/** Dry country, as soft ovals: lat, lon, half height, half width. */
const DRY = [[23, 8, 9, 27], [23, 45, 10, 14], [31, 60, 6, 11], [27, 71, 3.5, 3.5], [41, 92, 6, 20], [42, 62, 6, 9], [-25, 130, 8, 16], [33, -109, 7, 9], [-24, 20, 6, 6]];
const dry = (la, lo) => { let v = -9; for (const [a, b, h, w] of DRY) v = Math.max(v, 1 - ((la - a) / h) ** 2 - ((lo - b) / w) ** 2); return v; };

/** Distance in km between two [lat, lon] pairs. */
export function km(a, b) { const x = Math.sin((b[0] - a[0]) * D / 2) ** 2 + Math.cos(a[0] * D) * Math.cos(b[0] * D) * Math.sin((b[1] - a[1]) * D / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); }

export class Globe {
  constructor(w, h, cam) { this.size(w, h); this.cam = { ...cam }; this.goal = { ...cam }; }
  size(w, h) { if (this.pic && w === this.pic.w && h === this.pic.h) return; this.pic = new Pic(w, h); this.base = new Pic(w, h); this.key = ''; }
  fly(lat, lon, z, s = 1.8) { this.from = { ...this.cam }; this.goal = { lat, lon, z }; this.t0 = undefined; this.s = s; }
  /** Radius in pixels. z = 1 shows the whole ball. */
  get r() { return Math.min(this.pic.w, this.pic.h) * 0.46 * this.cam.z; }
  at(lat, lon) {
    const { cam, pic, r } = this, a = lat * D, b = (lon - cam.lon) * D, p = cam.lat * D;
    const x = Math.cos(a) * Math.sin(b), y = Math.cos(p) * Math.sin(a) - Math.sin(p) * Math.cos(a) * Math.cos(b), z = Math.sin(p) * Math.sin(a) + Math.cos(p) * Math.cos(a) * Math.cos(b);
    return [this.cx + x * r, this.cy - y * r, z > 0.02];
  }
  get cx() { return this.pic.w * (this.ox || 0.5); } get cy() { return this.pic.h * (this.oy || 0.5); }
  begin(t) {
    if (this.from) { if (this.t0 === undefined) this.t0 = t; const m = ease((t - this.t0) / this.s), f = this.from, g = this.goal, hop = Math.sin(m * Math.PI) * Math.min(0.35, km([f.lat, f.lon], [g.lat, g.lon]) / 9000); this.cam = { lat: lerp(f.lat, g.lat, m), lon: lerp(f.lon, g.lon, m), z: lerp(f.z, g.z, m) * (1 - hop) }; if (m >= 1) this.from = null; }
    const { cam, pic, base } = this, key = [cam.lat.toFixed(2), cam.lon.toFixed(2), cam.z.toFixed(3), pic.w].join();
    if (key !== this.key) { this.key = key; this.ball(); }
    pic.px.set(base.px); return pic;
  }
  ball() {
    const { base, cam, r, cx, cy } = this, M = mask(), w = base.w, h = base.h, sp = Math.sin(cam.lat * D), cp = Math.cos(cam.lat * D), px = base.px, bg = C('#14121f');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - cx) / r, dy = (cy - y - 0.5) / r, q = dx * dx + dy * dy, i = y * w + x;
      if (q > 1) { const g = (Math.sqrt(q) - 1) * r; px[i] = g < 7 && bayer(x, y) > g / 7 ? C(g < 3 ? '#5a63e8' : '#37308f') : noise(x, y * 3) > 0.994 ? C('#fff6d8') : bg; continue; }
      const z = Math.sqrt(1 - q), sy = dy * cp + z * sp, la = Math.asin(clamp(sy, -1, 1)) / D, lo = cam.lon + Math.atan2(dx, z * cp - dy * sp) / D;
      const my = clamp(((90 - la) / 180 * LH) | 0, 0, LH - 1), mx = ((((lo + 540) % 360) / 360 * LW) | 0) % LW, land = M[my * LW + mx];
      const light = z * 0.72 + (-dx + dy) * 0.24 + 0.16; let tone = light * 3.6 + (bayer(x, y) - 0.5) * 1.1;
      if (land) { const n = noise((lo * 3 + 900) | 0, (la * 3 + 300) | 0); tone += (n - 0.5) * 1.3; const set = la > 67 || la < -62 ? ICE : dry(la, lo) > (n - 0.5) * 0.7 ? SAND : GREEN; px[i] = set[clamp(Math.round(tone), 0, 4)]; }
      else {
        // a paler shelf along the coast, and a graticule every ten degrees
        const e = M[my * LW + (mx + 2) % LW] || M[my * LW + (mx + LW - 2) % LW] || M[Math.min(LH - 1, my + 2) * LW + mx] || M[Math.max(0, my - 2) * LW + mx];
        const step = 28 / r, ga = Math.abs(la / 10 - Math.round(la / 10)) * 10 < step, go = Math.abs(lo / 10 - Math.round(lo / 10)) * 10 * Math.cos(la * D) < step;
        px[i] = SEA[clamp(Math.round(tone * 0.8 + (e ? 1.1 : 0) - 0.3 + ((ga || go) && (x + y) % 2 ? 0.9 : 0)), 0, 4)];
      }
    }
  }
  /** Points along a lane, as [lat, lon] at 0..1 of its length. */
  static along(pts, u) {
    let L = pts._l; if (!L) { L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + km(pts[i - 1], pts[i])); pts._l = L; }
    const d = clamp(u) * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < d) i++;
    const m = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), a = pts[i - 1], b = pts[i]; return [lerp(a[0], b[0], m), lerp(a[1], b[1], m), a, b];
  }
  lane(pts, c, t, on) {
    const n = Math.ceil(this.r * 1.6);
    for (let i = 0; i <= n; i++) { const [la, lo] = Globe.along(pts, i / n), [x, y, v] = this.at(la, lo); if (!v) continue; const k = (i - Math.floor(t * 9)) % 8, d = (k + 8) % 8; if (on ? d < 5 : i % 4 === 0) this.pic.rect(x, y, on ? 2 : 1, on ? 2 : 1, c); }
  }
  port(p, t, on, label) {
    const [x, y, v] = this.at(p.lat, p.lon); if (!v) return; const P = this.pic;
    if (on) { const r = Math.max(5, this.r * p.km / 6371), k = (t * 0.7) % 1; ringed(P, x, y, r, '#8affc1', 2); ringed(P, x, y, r + k * 9, '#8affc1', 4); }
    P.rect(x - 2, y - 2, 5, 5, '#14121f').rect(x - 1, y - 1, 3, 3, on ? '#8affc1' : '#f7d417');
    if (label) { const name = p.name.toUpperCase(), tw = name.length * 6 + 3, left = x + 6 + tw > P.w; const lx = left ? x - 6 - tw : x + 6; P.rect(lx, y - 5, tw, 11, '#14121f'); P.text(name, lx + 2, y - 3, on ? '#8affc1' : '#fff6e4'); }
  }
  ship(la, lo, to, c, pick, t, name) {
    const [x, y, v] = this.at(la, lo); if (!v) return null; const [x2, y2] = this.at(to[0], to[1]), a = Math.atan2(y2 - y, x2 - x), P = this.pic, s = pick ? 1.5 : 1;
    for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const u = (i * Math.cos(a) + j * Math.sin(a)) / s, w = (-i * Math.sin(a) + j * Math.cos(a)) / s; const hull = (k) => u > -4.5 - k && u < 5.5 + k && Math.abs(w) < Math.min(1.7, (5.5 - u) * 0.62) + k; if (hull(0)) P.set(x + i, y + j, u < -2.4 ? '#fffaf0' : c); else if (hull(1)) P.set(x + i, y + j, '#14121f'); }
    if (pick) { const k = 11 + Math.round(Math.sin(t * 5)); for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { P.rect(x + sx * k - (sx < 0 ? 0 : 4), y + sy * k, 5, 1, '#f7d417'); P.rect(x + sx * k, y + sy * k - (sy < 0 ? 0 : 4), 1, 5, '#f7d417'); }
      if (name) { name = name.toUpperCase(); const tw = name.length * 6 + 5, lx = clamp(x - tw / 2, 1, P.w - tw - 1), ly = y > 40 ? y - 27 : y + 16; P.rect(lx, ly, tw, 11, '#f7d417'); P.text(name, lx + 3, ly + 2, '#14121f'); } }
    return [x, y];
  }
}
function ringed(P, x, y, r, c, gap) { const n = Math.ceil(r * 6.3); for (let i = 0; i < n; i++) if (i % gap === 0) { const a = (i / n) * Math.PI * 2; P.set(x + Math.cos(a) * r, y + Math.sin(a) * r, c); } }
export { C, mix };
