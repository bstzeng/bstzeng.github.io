import { AB, S as S0, RD as R0, PK, RL, WT } from './osm.js';
// 座標：原點是塔中心，x 往東、z 往南（整體轉正約 6.85 度，讓北十間川與街屋對齊座標軸）；y＝0 是一樓，單位公尺
export const PI = Math.PI, P2 = PI * 2, Y = { b3: -17.5, b2: -11, b1: -5.5, 1: 0, 2: 6, 3: 11.5, 4: 17, 5: 22.5, 6: 28, 7: 33.5, 8: 39 };
export const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, inR = (r, x, z, m = 0) => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m;
export const pip = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > z != e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
// ---------- 塔身斷面：地面是每邊 68 公尺的正三角形，320 公尺以上是圓形（中間的曲線依照片比例推定） ----------
const wrap = a => { a = (a - PI / 2) % (P2 / 3); if (a < -PI / 3) a += P2 / 3; if (a > PI / 3) a -= P2 / 3; return a; };
export const rT = (a, h) => { if (h >= 375) return 13; const t = cl(h / 320), d = wrap(a), am = 19.65 - 2.15 * t * t, rc = 17.5 + 21.75 * Math.pow(1 - t, 1.65), g0 = 1 / Math.cos(d) - 1, g1 = Math.sin(1.5 * d) ** 2, k = cl(t * 1.6); return am + (rc - am) * (g0 + (g1 - g0) * k); };
export const pT = (a, h, d = 0) => { const r = rT(a, h) + d; return [Math.cos(a) * r, h, Math.sin(a) * r]; };
export const NC = 24, LV = Array.from({ length: 28 }, (_, i) => i * 12.5); // 每 12.5 公尺一道水平環
// 心柱：直徑 8 公尺、高 375 公尺；電梯井在四周
export const SB = 4, CAR = [-3.54, -1.18, 1.18, 3.54].map(x => [x - 1.18, -11.5, x + 1.18, -8.5]), SHT = [[-4.6, 8.5, -.1, 11.5], [.1, 8.5, 4.6, 11.5]], SVC = [8.4, 4.4, 11.4, 7.4];
// 展望台外殼半徑
export const DK = { 340: 19.5, 345: 21.2, 350: 23, 360: 24.4, 366: 25.6, 375: 27.4 }, RA = [14.4, 18.4], RN = 14, RD0 = 25 * PI / 180;
export const rampA = i => -i * RD0 - .02, rampY = i => 445 + 5 * cl((i - 1) / 12);
// ---------- 街區 ----------
export const TOWN = [['wy', [-176, -24, -34, 28], 28], ['wy6', [-150, -20, -60, 24], 33.4], ['ty', [-34, -26, 34, 34], 27.6], ['ey', [86, -31, 164, 29], 39], ['et', [164, -18, 213, 27], 151]];
export const RIV = WT, PARK = PK, RAIL = RL.map(a => a.reduce((o, v, i) => (i % 2 || o.push([v, a[i + 1]]), o), [])), ROAD = R0.map(r => ({ w: r[0] % 100, up: Math.floor(r[0] / 100), P: r.slice(1).reduce((a, v, i, L) => (i % 2 || a.push([v, L[i + 1]]), a), []) }));
export const CITY = (() => { const n = AB.length, D = {}, o = []; for (let i = 0; i < n; i++) D[AB[i]] = i; const H = Math.floor(n / 2); for (let i = 0; i < S0.length;) { const g = () => D[S0[i++]]; let x = g() * n; x += g(); let z = g() * n; z += g(); const h = g() * 2, k = g(), P = [[x / 2 - 1150, z / 2 - 620]]; for (let j = 1; j < k; j++) { x += g() - H; z += g() - H; P.push([x / 2 - 1150, z / 2 - 620]); } const X = P.map(p => p[0]), Z = P.map(p => p[1]), b = [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)]; o.push({ P, h, b }); } return o; })().filter(b => !TOWN.some(([, r]) => b.b[0] < r[2] && b.b[2] > r[0] && b.b[1] < r[3] && b.b[3] > r[1]));
// 隅田川（中線，寬約 150 公尺）、荒川、東京灣；區域外是示意
export const SUM = [[1500, -4300], [726, -3199], [542, -2709], [157, -1991], [-112, -1097], [-569, -561], [-896, -291], [-1306, 170], [-1768, 957], [-2130, 1383], [-2350, 2400], [-2600, 3600], [-3300, 5200]], ARA = [[-2500, -6200], [300, -4700], [2100, -3300], [3500, -1600], [4100, 900], [4000, 3400], [3700, 6200], [3600, 9000]], BAY = [[-3300, 4900], [-2300, 5700], [-900, 6600], [900, 6900], [3300, 7100], [5200, 7700], [9000, 8200], [15000, 9000], [15000, 15000], [-5200, 15000], [-5600, 9400], [-4600, 6600]];
export const PLN_ = [104.5, 1, 12.26];
// 八樓空中花園的花台：x, z, 寬, 深, 有沒有樹
export const GARD = [[94, -22, 10, 4, 1], [112, -26, 12, 3, 1], [112, -16, 8, 3, 0], [132, -24, 12, 4, 1], [152, -24, 12, 5, 1], [126, 18, 6, 10, 1], [142, 22, 10, 5, 1], [98, 22, 12, 4, 0], [158, 16, 5, 10, 1]];
