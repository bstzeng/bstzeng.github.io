import { BLDO as B0, RD as R0, WOOD as W0, LAKE as L0, SEA as S0, SPL as P0, ISL as I0 } from './osm.js';
// 座標：x 沿船閘往太平洋（東南）、z 往西南（科科利新船閘那一側）；y＝0 是米拉弗洛雷斯上閘室的牆頂。單位公尺
// 水位：加通湖 +8、米拉弗洛雷斯湖 −1.5、中間水位 −9.75、平均海面 −18（漲潮退潮會變）
export const PI = Math.PI, LV = { g: 8, m: -1.5, k: -9.75, s: -18 }, CW = 9.15, LW = 42.7, LC = 25.925, YL = -8.2, WE = 62;
// 閘門：鉸鏈的 x，尖端在上游側（−x）8.7 公尺
export const HX = [-372.5, -344, -37, -10.5, 317.5, 391.5], AP = 8.7, FL1 = -23.2, FL2 = -33;
export const PM = { x: -3230, z: 93, H: [-3400, -3374, -3065, -3041, -3019], top: 9.6, fl: -15.5 }, KC = { x: 1470, z: 956, w: 27.5, G: [766, 797, 1239, 1268, 1710, 1740, 2176, 2202], top: [10, 1.4, -7.3], lv: [8, -.67, -9.33, -18] };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = t => t * t * (3 - 2 * t); export { cl, sm };
// 佩德羅米格爾斜 4 度、科科利斜 6 度，這裡都轉正，方便走路
const rot = (p, c, a) => { const X = p[0] - c.x, Z = p[1] - c.z, C = Math.cos(a), S = Math.sin(a); return [c.x + X * C - Z * S, c.z + X * S + Z * C]; }, mix = (a, b, w) => [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w];
export const fixP = p => { let q = p; if (p[0] < -2500) { const w = sm(cl((-2500 - p[0]) / 450)) * sm(cl((p[0] + 4600) / 1000)); q = mix(q, rot(p, PM, .0715), w); } if (p[0] > 450 && p[1] > 440) { const w = sm(cl((p[0] - 450) / 220)) * sm(cl((p[1] - 440) / 120)) * sm(cl((3200 - p[0]) / 700)); q = mix(q, rot(p, KC, -.1050), w); } return q; };
const F = P => P.map(fixP); export const BLDO = B0.map(b => ({ h: b.h, P: F(b.P) })), RD = R0.map(r => ({ w: r.h, P: F(r.P) })), WOOD = W0.map(r => F(r.P));
// 岸線：船閘中央長牆另外畫，所以先把它從水面多邊形裡填平
const noW = P => P.filter(([x, z]) => !(Math.abs(z) < 13 && (x < -380 && x > -960 || x > 396 && x < 800))); export const LAKE = F(noW(L0)), SEA = F(noW(S0)), SPL = F(P0), ISL = I0.map(F);
export const CUT = F([[-3030, 93], [-3415, 93], [-3700, 105], [-4206, 175], [-5541, 617], [-6170, 734], [-6930, 822], [-7618, 860], [-8356, 726], [-9600, 300]]), NEW = F([[-5541, 617], [-4556, 603], [-2832, 480], [-1500, 610], [-704, 720], [200, 822], [790, 884]]);
export const pip = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > z != e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
export const sgD = (x, z, a, b) => { const u = b[0] - a[0], v = b[1] - a[1], t = cl(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1)); return Math.hypot(x - a[0] - u * t, z - a[1] - v * t); };
const box = P => { const X = P.map(p => p[0]), Z = P.map(p => p[1]); return [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)]; }; export const inR = (r, x, z, m = 0) => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m, rD = (r, x, z) => Math.hypot(Math.max(0, r[0] - x, x - r[2]), Math.max(0, r[1] - z, z - r[3]));
// 有號距離：水裡是負的；太遠就不細算
const poly = P => { const b = box(P); return (x, z, m) => { if (rD(b, x, z) > m) return m; let d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], c = P[j]; if (Math.min(a[0], c[0]) - x > d || x - Math.max(a[0], c[0]) > d || Math.min(a[1], c[1]) - z > d || z - Math.max(a[1], c[1]) > d) continue; const q = sgD(x, z, a, c); if (q < d) d = q; } return pip(P, x, z) ? -d : Math.min(d, m); }; };
const line = (P, w) => { const b = box(P); return (x, z, m) => { if (rD(b, x, z) > m + 130) return m; let d = 1e9; for (let i = 1; i < P.length; i++) d = Math.min(d, sgD(x, z, P[i - 1], P[i])); return Math.min(m, d - (typeof w == 'function' ? w(x) : w)); }; };
const rc = r => (x, z, m) => { const dx = Math.max(r[0] - x, x - r[2]), dz = Math.max(r[1] - z, z - r[3]); return Math.min(m, dx < 0 && dz < 0 ? Math.max(dx, dz) : Math.hypot(Math.max(0, dx), Math.max(0, dz))); };
export const nw = x => 105 - 76 * sm(cl((x - 60) / 480));
export const WB = [{ y: LV.m, d: poly(LAKE) }, { y: LV.s, d: poly(SEA) }, { y: LV.s + .6, d: poly(SPL) }, { y: LV.g, d: line(CUT, x => x > -3420 ? 42 : x > -3900 ? 42 + (-3420 - x) * .11 : 95) }, { y: LV.g, d: line(NEW, nw) }];
// 遠海：往太平洋出海口
WB.push({ y: LV.s, d: line([[3300, 1150], [6500, 2100], [9800, 2600]], x => 330 + Math.max(0, x - 4000) * .12) });
const ns = (x, z) => Math.sin(x * .0031 + 1.3) * Math.cos(z * .0037 + .4) + .5 * Math.sin(x * .0083 + z * .006) + .3 * Math.cos(x * .017 - z * .0143 + 2) + .14 * Math.sin(x * .041 + 1) * Math.cos(z * .037);
export const yM = x => x < 20 ? 0 : x > 60 ? YL : YL * sm((x - 20) / 40), yK = x => x < 1225 ? 10 : x < 1285 ? 10 - 8.6 * (x - 1225) / 60 : x < 1695 ? 1.4 : x < 1755 ? 1.4 - 8.7 * (x - 1695) / 60 : x < 2210 ? -7.3 : -7.3 - 5 * cl((x - 2210) / 80);
const HL = [[-7050, 560, 300, 168], [-7250, 1290, 330, 118], [-6500, 260, 300, 86], [-1500, 1500, 520, 92], [250, 1700, 560, 104], [-3300, 1300, 600, 120], [-3600, -900, 600, 86], [900, -1500, 700, 70], [-1700, -1200, 620, 96], [3600, -700, 420, 150], [2300, 2500, 700, 110], [-5000, -700, 700, 130], [-4700, 1500, 600, 125]];
export const CORE = [HX[0] - 9, -WE, HX[5] + 4, WE], PCORE = [PM.H[0] - 12, PM.z - 58, PM.H[4] + 6, PM.z + 58], KCORE = [742, KC.z - 48, 2225, KC.z + 48];
const flat = [[[-420, -340, 420, 330], (x) => yM(x), 150], [[-3460, -130, -2960, 300], x => PM.top - .1 - 6.6 * sm(cl((x + 3060) / 60)), 150], [[690, 560, 2260, 1090], x => yK(x), 170], [[2300, 800, 3400, 900], () => -12, 200]];
export const base = (x, z) => { let s = 0, w = 0, m = 1; for (const [r, f, k] of flat) { const d = rD(r, x, z); if (d == 0) return f(x); const q = 1 / (1 + (d / k) ** 3) ; s += f(x) * q; w += q; m = Math.min(m, cl(d / 520)); } let h = 13 + ns(x, z) * 9 * m; for (const [a, b, r, H] of HL) { const d = Math.hypot(x - a, z - b); if (d < r * 2) h += H * Math.exp(-1.6 * d * d / r / r) * (1 + .2 * ns(x * 3, z * 3)); } const far = Math.max(0, Math.abs(z - 300) - 1500) / 2600; h += cl(far) * (70 + 60 * ns(x * .6, z * .6)); const g = .06; return (s + h * g + h * m * 1.2) / (w + g + m * 1.2); };
export const inCore = (x, z) => inR(CORE, x, z) || inR(PCORE, x, z) || inR(KCORE, x, z);
// 地面高度（不含船閘本體）
export const H = (x, z) => { let h = base(x, z); for (const w of WB) { const d = w.d(x, z, 260); if (d >= 260) continue; if (d <= 0) { h = Math.min(h, w.y + Math.max(-9, d * .5) - .2); continue; } const stp = w.y > 5 && x < -3900 ? .62 : .5; h = Math.max(w.y + Math.min(2, .25 * d), Math.min(h, w.y + 1.2 + d * stp)); } return h; };
const cg = new Map(), HC = (x, z) => { const k = Math.round(x * 2) * 65537 + Math.round(z * 2); let v = cg.get(k); if (v == null) cg.set(k, v = H(x, z)); return v; }; export { HC };
// 樹林多寡 0–1
export const forest = (x, z) => { let d = 1e9; for (const [r] of flat.slice(0, 3)) d = Math.min(d, rD(r, x, z)); return cl((d - 20) / 90) * (z < -430 && x > -900 && x < 2600 && z > -1000 ? .35 : 1); };
// 米拉弗洛雷斯牆頂高度：上閘 0、下閘 −8.2，中間是火車頭爬的陡坡
export const yT = x => x < 16 ? 0 : x > 33 ? YL : YL * (x - 16) / 17;
