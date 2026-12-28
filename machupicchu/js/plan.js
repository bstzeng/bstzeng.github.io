import { Floors, tiles } from '../../lib/tour/open.js'; import { G as RAW, TB, PW, TR, BL } from './data.js';
// 座標：x 向東、z 向南、y 以大廣場（約海拔 2,437 公尺）為 0；單位公尺
const bin = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), dec = (s, k) => { const b = bin(s), o = []; let v = 0; for (let i = 0; i < b.length;) { let z = 0, m = 1, q; do { q = b[i++]; z += (q & 127) * m; m *= 128; } while (q > 127); v += z & 1 ? -(z + 1) / 2 : z / 2; o.push(v / k); } return Float32Array.from(o); };
export const H2 = 2; const grid = (s, k, x0, z0, d, n) => { const v = dec(s, k); return { v, x0, z0, d, n, m: v.length / n }; };
export const CO = grid(RAW.core, 20, -180, -300, 20 / 12, 277), FA = grid(RAW.far, 2, -1500, -1900, 20, 171), SB = grid(RAW.B, 10, -260, -900, 5, 69), SC = grid(RAW.C, 10, -180, 360, 5, 93), SD = grid(RAW.D, 10, 280, 280, 20 / 3, 148);
for (const g of [CO, FA, SB, SC, SD]) g.r = [g.x0, g.z0, g.x0 + (g.n - 1) * g.d, g.z0 + (g.m - 1) * g.d];
export const BM = 99, BN = 69, tb = (() => { const b = bin(TB), o = new Uint8Array(BM * BN); for (let i = 0; i < o.length; i++) o[i] = b[i >> 3] >> (7 - (i & 7)) & 1; return o; })(), isT = (i, j) => i >= 0 && j >= 0 && i < BN && j < BM && tb[j * BN + i] == 1;
// 三角內插（與網格的切法一致）；st：每幾格取一點
export const gi = (g, x, z, st = 1) => { const d = g.d * st, n = (g.n - 1) / st, m = (g.m - 1) / st; let u = (x - g.x0) / d, w = (z - g.z0) / d; u = Math.max(0, Math.min(n - 1e-4, u)); w = Math.max(0, Math.min(m - 1e-4, w)); const i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, q = (p, r) => g.v[(j + r) * st * g.n + (i + p) * st], B = q(1, 0), C = q(0, 1); if (a + b < 1) { const A = q(0, 0); return A + (B - A) * a + (C - A) * b; } const D = q(1, 1); return D + (C - D) * (1 - a) + (B - D) * (1 - b); };
const inR = (r, x, z) => x >= r[0] && x < r[2] && z >= r[1] && z < r[3];
export const ter = (x, z) => inR(CO.r, x, z) && isT(Math.floor((x + 180) / (20 / 3)), Math.floor((z + 300) / (20 / 3)));
export const base = (x, z) => { if (inR(CO.r, x, z)) return ter(x, z) ? Math.floor(gi(CO, x, z) / H2) * H2 : gi(CO, x, z, 4); if (inR(SB.r, x, z)) return gi(SB, x, z); if (inR(SC.r, x, z)) return gi(SC, x, z); if (inR(SD.r, x, z)) return gi(SD, x, z); return gi(FA, x, z); };
export const F = new Floors(base);
// 步道：沿線高度，寬 w；k 種類
export const PATHS = []; const un = a => { const o = []; for (let i = 0; i < a.length; i += 3) o.push([a[i] / 10, a[i + 1] / 10, a[i + 2] / 10]); return o; };
for (const [k, w, a] of PW) PATHS.push({ k, w, P: un(a) }); for (const k in TR) PATHS.push({ k, w: k == 'inti' ? 2 : 1.7, P: un(TR[k]), tr: 1 });
// 每一段：中間的坡面優先，兩端的圓頭只補轉角，不蓋到隔壁那一段
for (const p of PATHS) { const h = p.w / 2, seg = []; for (let i = 0; i < p.P.length - 1; i++) { const a = p.P[i], b = p.P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1e-6; seg.push({ a, b, dx, dz, T: (x, z) => ((x - a[0]) * dx + (z - a[1]) * dz) / L }); } const body = (s, x, z) => { if (!s) return false; const t = s.T(x, z); return t >= 0 && t <= 1 && (x - s.a[0] - s.dx * t) ** 2 + (z - s.a[1] - s.dz * t) ** 2 <= h * h; };
  seg.forEach((s, i) => { const { a, b } = s; F.put({ r: [Math.min(a[0], b[0]) - h, Math.min(a[1], b[1]) - h, Math.max(a[0], b[0]) + h, Math.max(a[1], b[1]) + h], path: 1, in: (x, z) => { const t = s.T(x, z), c = Math.max(0, Math.min(1, t)); if ((x - a[0] - s.dx * c) ** 2 + (z - a[1] - s.dz * c) ** 2 > h * h) return false; return t >= 0 && t <= 1 || !(t < 0 ? body(seg[i - 1], x, z) : body(seg[i + 1], x, z)); }, f: (x, z) => a[2] + (b[2] - a[2]) * Math.max(0, Math.min(1, s.T(x, z))) }); }); }
export const GY = (x, z) => F.at(x, z);
export const onPath = (x, z, m = 0) => { const s = F.s; for (const q of F.m.get(Math.floor(x / s) * 100003 + Math.floor(z / s)) || []) if (q.path && x > q.r[0] - m && x < q.r[2] + m && z > q.r[1] - m && z < q.r[3] + m && q.in(x, z)) return true; return false; };
export const slope = (x, z) => Math.hypot(base(x + 1.5, z) - base(x - 1.5, z), base(x, z + 1.5) - base(x, z - 1.5)) / 3;
// 草坡（瞭望屋一帶）；其餘是叢林陡坡
export const MEAD = [[-5, 122], [50, 100], [135, 130], [150, 160], [100, 165], [70, 160], [100, 262], [130, 250], [135, 300], [190, 350], [165, 385], [80, 305], [0, 256], [-60, 230], [-130, 200], [-130, 184], [-60, 200], [-15, 222], [2, 195], [22, 170]];
const inP = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > z != b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
export const mead = (x, z) => inP(MEAD, x, z);
export const FREE = [[1192, 640, 1216, 672], [-122, -802, -80, -731], [160, 215, 245, 245]]; // 山頂、太陽門、入口廣場
export const walk = (x, z) => { if (ter(x, z)) return true; if (onPath(x, z)) return true; if (x < -180 || x > 1260 || z < -900 || z > 820) return false; if (FREE.some(r => inR(r, x, z))) return slope(x, z) < 1.1; return inR(CO.r, x, z) && mead(x, z) && slope(x, z) < .8; };
const has = r => { for (let x = r[0]; x < r[2]; x += 6) for (let z = r[1]; z < r[3]; z += 6) if (walk(x, z)) return true; return PATHS.some(p => p.P.some(q => q[0] > r[0] && q[0] < r[2] && q[1] > r[1] && q[1] < r[3])); }, skip = r => !has(r);
export const Zn = tiles([{ id: 'c', r: [-140, -240, 200, 200], s: 62, R: .35, skip }, { id: 'h', r: [-230, -840, 0, -240], s: 95, R: .4, skip }, { id: 's', r: [-140, 200, 280, 380], s: 85, R: .4, skip }, { id: 'k', r: [-140, 380, 280, 820], s: 105, R: .4, skip }, { id: 'i', r: [280, 300, 1250, 820], s: 120, R: .4, skip }]);
export const zoneAt = Zn.zoneAt;
export const BLD = BL.map(b => ({ id: String(b[0]).padStart(4, '0'), x: b[1], z: b[2], t: b[3], w: b[4], d: b[5], k: b[6], y: b[6] * H2, door: b[7] })), by = Object.fromEntries(BLD.map(b => [b.id, b]));
// 建物局部座標 → 世界
export const loc = (b, u, v) => [b.x + Math.cos(b.t) * u - Math.sin(b.t) * v, b.z + Math.sin(b.t) * u + Math.cos(b.t) * v];
