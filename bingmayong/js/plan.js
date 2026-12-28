import { Floors, tiles } from '../../lib/tour/open.js';
// 一號坑大廳中心＝(0,0)，x 東、z 南，公尺，地面高 0。各館位置取自開放地圖；坑內尺寸依公開的發掘資料
export const FL = -5, TOP = -1.8, AN = -7000, MA = { x: -1747, z: 407 };
export const H1 = [-106, -36, 106, 36], H2 = [28, -152, 157, -49], H3 = [-86, -89, -48, -50], H4 = [195, -155, 252, -97];
// ---------- 一號坑：九條過洞＋南北邊廊、東西長廊 ----------
export const X1 = 92, XG = 95.5, Z1 = 29.65, TZ = i => (i - 5) * 5.6, HW = 1.65; // i 0–10，由北到南
export const inTun = z => { const i = Math.round(z / 5.6); return Math.abs(z - i * 5.6) < HW; };
export const RUIN = 48, DUG = 20, REST = -66; // 東段復原軍陣、碎片區、未發掘區、西段修復區
const wave = (x, z) => Math.sin(x * .9 + Math.sin(z * .7) * 1.3) * .12 + Math.sin(x * 2.1 + z) * .06 + Math.sin(z * 1.7 + x * .13) * .1;
export const cover = (x, z) => { const i = Math.round(z / 5.6), d = Math.abs(z - i * 5.6) / 2.8; return TOP + .32 - .75 * Math.cos(d * Math.PI) * .6 - .35 + wave(x, z) + .07 * Math.sin(x * 17); }; // 塌下的棚木痕
export const wallTop = (x, z) => TOP + wave(x, z) * .9 + .16 * Math.sin(x * 3.1 + z * .2) * .5;
export const RE1 = [-16.8, 16.8]; // 現在可走的兩條斜坡（東端）
export const RAMP = 8.2;
export const h1 = (x, z) => { // 現在
  if (x > XG && x < XG + RAMP) for (const q of RE1) if (Math.abs(z - q) < 1.75) return FL * (1 - (x - XG) / RAMP);
  if (x < -XG && x > -XG - 8 && Math.abs(z - 11.2) < 1.2) return FL * (1 - (-XG - x) / 8);
  if (Math.abs(x) > XG || Math.abs(z) > Z1) { if (z > Z1 && z < Z1 + 4.2 && Math.abs(x + 20) < 1.1) return cover(x, Z1) * (1 - (z - Z1) / 4.2); return 0; }
  if (x > X1 || x < REST) return FL; if (x < DUG) return cover(x, z); if (inTun(z)) return FL; return wallTop(x, z); };
export const RA = [-16.8, -5.6, 5.6, 16.8, 0].map(z => z); export const RL = 17;
export const a1 = (x, z) => { // 剛完成時
  if (Math.abs(x) > XG && Math.abs(x) < XG + RL) for (const q of [-22.4, -11.2, 0, 11.2, 22.4]) if (Math.abs(z - q) < 1.9) return FL * (1 - (Math.abs(x) - XG) / RL);
  if (Math.abs(x) > XG || Math.abs(z) > Z1) return 0; if (Math.abs(x) > X1 || inTun(z)) return FL; return TOP; };
// ---------- 二號坑：曲尺形，四個單元 ----------
export const T2 = { u1: [-137.2, -130.9, -124.6, -118.3], u2: [0, 1, 2, 3, 4, 5, 6, 7].map(i => -103.6 + i * 5.6), u3: [-126, -120.4, -114.8], u4: [-142.8, -137.2, -131.6] };
export const O2 = [[36.6, -145.6, 109.4, -112.2], [36.6, -112.2, 96, -61.6], [109.4, -147.4, 139.4, -108.2]];
const w2 = [...T2.u2.map(z => [40, z - HW, 92.1, z + HW]), ...T2.u3.map(z => [40, z - HW, 106.1, z + HW]), ...T2.u4.map(z => [40, z - HW, 106.1, z + HW]), [36.6, -144.45, 40.1, -62.75], [92, -105.25, 95.4, -62.75], [106, -144.45, 109.4, -113.15],
  ...T2.u1.map(z => [115.1, z - HW, 136.3, z + HW]), [112, -147.2, 115.2, -108.4], [136.2, -147.2, 139.4, -108.4], [112, -147.2, 139.4, -144], [112, -111.6, 139.4, -108.4], [109.3, -129.2, 112.1, -126]];
export const TUN2 = w2; const inR = (R, x, z) => { for (const r of R) if (x > r[0] && x < r[2] && z > r[1] && z < r[3]) return r; return null; };
export const R2 = [[139.4, -142.8, 0], [139.4, -127.8, 0], [139.4, -113, 0], [95.4, -92.4, 0], [95.4, -75.6, 0], [36.6, -137.2, 2], [36.6, -120.4, 2], [36.6, -98, 2], [36.6, -75.6, 2]]; // 斜坡門道
export const a2 = (x, z) => { for (const [X, Z, d] of R2) { const u = d ? X - x : x - X; if (u > 0 && u < 12 && Math.abs(z - Z) < 1.9) return FL * (1 - u / 12); } if (!inR(O2, x, z)) return 0; return inR(w2, x, z) ? FL : TOP; };
// 現在的二號坑：大半未挖，看得到棚木痕；幾塊探方挖到底
export const DIG2 = [[113.5, -147.2, 139.4, -127], [70, -145.6, 84, -129.5], [58, -108.5, 78, -96], [44, -122.5, 56, -112.6], [84, -73.5, 95.4, -61.6]];
export const c2 = (x, z) => { let d = 1; for (const L of [T2.u2, T2.u3, T2.u4, T2.u1]) { if (L == T2.u1 != x > 109.4) continue; for (const q of L) { const e = Math.abs(z - q) / 2.8; if (e < d) d = e; } } return TOP + .12 - .45 * Math.cos(d * Math.PI) + wave(x, z) + .07 * Math.sin(x * 17); };
export const S2 = [[36.6, -100.8, 6, 2], [96, -75.6, 5.4, 0], [139.4, -112, 7, 0]];
export const h2 = (x, z) => { for (const [X, Z, L, d] of S2) { const u = d ? X - x : x - X; if (u > 0 && u < L && Math.abs(z - Z) < 1.1) { const b = d || X < 100 && X != 96 ? c2(X + 1, Z) : X == 96 ? c2(95, Z) : c2(138, Z); return b * (1 - u / L); } } if (!inR(O2, x, z)) return 0; const k = inR(DIG2, x, z); if (k) return inR(w2, x, z) ? FL : wallTop(x, z); return c2(x, z); };
// ---------- 三號坑：指揮部 ----------
export const T3 = { car: [-69.6, -72.6, -61.4, -66.4], cn: [-66, -75.3, -62.6, -72.5], north: [-73.5, -79.7, -61.8, -75.2], cs: [-66, -66.5, -62.6, -64.3], s1: [-69.6, -64.4, -61.8, -61.4], front: [-74.6, -65.8, -69.5, -59.3], back: [-78.7, -64.2, -74.5, -61] };
export const O3 = [-79.2, -80.2, -61.4, -58.8], R3 = [-61.4, -69.5, 11.2, 1.85];
export const h3 = (x, z) => { const u = x - R3[0]; if (u > -.1 && u < R3[2] && Math.abs(z - R3[1]) < R3[3]) return FL * (1 - Math.max(0, u) / R3[2]); if (x < O3[0] || x > O3[2] || z < O3[1] || z > O3[3]) return 0; return inR(Object.values(T3), x, z) ? FL : -1.2; };
// ---------- 陵園（以封土中心為原點） ----------
export const MU = [-436, 236, -350, 296], MF = -6, K6 = [-245, 228, -177, 251], K9 = [341, 345, 429, 412];
const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mound = (x, z) => { const d = Math.max(Math.abs(x) / 172, Math.abs(z) / 175), e = Math.hypot(x / 172, z / 175) * .82, k = Math.max(d, e); if (k > 1) return 0; const t = 1 - k; return 15 * sm(0, .3, t) + 11 * sm(.33, .6, t) + 20 * sm(.62, .93, t) + 5 * t; };
const P6 = [-238, 233.5, -184, 246], P9 = [356, 362, 398, 392]; export { P6, P9 };
export const T9 = [367.4, 376.6, 385.8], T6 = [[-238, 234, -224, 245.5], [-221, 236.6, -186, 243]];
export const hm = (x, z) => { // 陵園高度（原點在封土）
  if (x > MU[0] && x < MU[2] && z > MU[1] && z < MU[3]) return MF; if (Math.abs(x + 393) < 4 && z > 206 && z <= MU[1]) return MF * (z - 206) / (MU[1] - 206);
  if (x > -224.1 && x < -220.9 && z > 238 && z < 241.6) return -4; for (const r of T6) if (x > r[0] && x < r[2] && z > r[1] && z < r[3]) return -4; if (x > -186.1 && x < -178.6 && Math.abs(z - 239.8) < 1.4) return -4 * (1 - (x + 186) / 7.4);
  if (x > P9[0] && x < P9[2]) { for (const q of T9) if (Math.abs(z - q) < 2.2) return -4.6; } if (x >= P9[2] - .1 && x < P9[2] + 12 && Math.abs(z - T9[1]) < 1.9) return -4.6 * (1 - (x - P9[2]) / 12); if (x > P9[0] && x < P9[2] && z > P9[1] && z < P9[3]) return Math.abs(x - 377) < 1.5 ? -4.6 : -1.4;
  return mound(x, z); };
// ---------- 高度與可走範圍 ----------
const base = (x, z) => { if (z < -5000) { const w = z - AN; if (w > -100 && x > -60 && x < 24 && 0) return 0; return x > 24 && w < -45 ? a2(x, w) : x < -44 && w < -46 ? h3(x, w) : Math.abs(w) < 40 ? a1(x, w) : 0; } if (x < -900) return hm(x - MA.x, z - MA.z); if (Math.abs(z) < 37 && Math.abs(x) < 108) return h1(x, z); if (z < -45 && x > 24 && x < 164) return h2(x, z); if (z < -45 && x < -44 && x > -90) return h3(x, z); return 0; };
export const F = new Floors(base), GY = (x, z) => F.at(x, z), an = z => z + AN;
const R = [[-150, -157.325, -44, -37.975], [-44, -157.325, 24, -37.975], [24, -157.325, 94, -45.325], [94, -157.325, 164, -45.325], [24, -45.325, 164, -37.975], [-150, -37.975, -108.5, 37.975], [-108.5, -37.975, -38, 37.975], [-38, -37.975, 34, 37.975], [34, -37.975, 108.5, 37.975], [108.5, -37.975, 210, 37.975], [-150, 37.975, -20, 118], [-20, 37.975, 110, 118], [110, 37.975, 210, 118]];
export const Zn = tiles([...R.map((r, i) => ({ id: 'a' + i + '_', r, s: 400 })), ...[[164, -157.325, 270, -37.975], [210, -37.975, 310, 37.975], [210, 37.975, 310, 118]].map((r, i) => ({ id: 'e' + i + '_', r, s: 400 })), ...R.map((r, i) => ({ id: 'q' + i + '_', r: [r[0], r[1] + AN, r[2], r[3] + AN], s: 400 })), { id: 'm', r: [MA.x - 480, MA.z - 230, MA.x + 460, MA.z + 430], s: 118, R: .45, skip: r => { const x = (r[0] + r[2]) / 2 - MA.x, z = (r[1] + r[3]) / 2 - MA.z; return z < -115 && Math.abs(x) > 180 || z < 150 && x < -260 || z < 210 && x > 270; } }]);
export const zoneAt = Zn.zoneAt;
const EDGE = { x0: -146, z0: -155, x1: 300, z1: 112 };
export const walk = (x, z) => { if (z < -5000) { const w = z - AN; return x > -146 && x < 206 && w > -155 && w < 112; } if (x < -900) { const u = x - MA.x, w = z - MA.z; return u > -474 && u < 454 && w > -224 && w < 424; } return x > EDGE.x0 && x < EDGE.x1 && z > EDGE.z0 && z < EDGE.z1; };
