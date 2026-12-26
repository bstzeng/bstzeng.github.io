import './layers.js'; import { T, inside, polyD } from '../../lib/tour/kx.js'; import { Terra, cl, sm, mix, noise } from '../../lib/tour/cn/terra.js'; import { BL } from './bld.js';
// 座標：x 向東、z 向南，公尺；高度以海拔 110 公尺為 0。地形取自公開高程資料，路、池、建物取自開放地圖；各殿臺地的高差依石階長度與照片推定
export const J = await (await fetch(new URL('../data/park.json', import.meta.url))).json(); const pr = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const RG = J.water[0].map(pr), near = (x, z) => RG.reduce((a, b) => { const d = P => Math.hypot(P.reduce((s, p) => s + p[0], 0) / P.length - x, P.reduce((s, p) => s + p[1], 0) / P.length - z); return d(b) < d(a) ? b : a; }); J.water = [[]];
export const RD = J.rd.map(r => [r[0], pr(r.slice(1))]); export const R0 = [-460, -240, 280, 340];
export const HA = .158, HO = [-.4, 8.2]; // 本堂的角度與中心
export const LV = { nio: -5.4, sai: 0, pag: 2.6, zui: 4.6, kai: 6.6, tod: 6.2, hon: 6.6, hall: 7.6, jis: 11.2, mid: 7.8, east: 9.2, oto: -4.6 };
// 池：[名稱, 岸線, 水面高]
export const PND = [['bt', near(-47, -32), 5.3], ['ns', near(-20, -63), 1.1], ['nan', near(-148, 38), -9.6], ['hoj', near(-153, 2), -9.3], ['tsu', near(-34, -140), .7]].map(([id, P, y]) => ({ id, P, y, b: [Math.min(...P.map(p => p[0])) - 11, Math.min(...P.map(p => p[1])) - 11, Math.max(...P.map(p => p[0])) + 11, Math.max(...P.map(p => p[1])) + 11] }));
export const pondAt = (x, z) => PND.find(q => x > q.b[0] && x < q.b[2] && z > q.b[1] && z < q.b[3] && inside(q.P, x, z));
// 石垣臺地（a 旋轉）
const ST = T.stone, t = (id, x, z, w, d, a, y, o = {}) => ({ id, r: [x - w / 2, z - d / 2, x + w / 2, z + d / 2], a, y, top: [T.grav, 0xe0d8c8], wall: [T.stone, 0xb8b0a0], cap: T.stoneC, cc: 0xc0b8a8, ...o });
export const A1 = -.335, TERR = [t('sai', -126, -26, 17, 23, A1, LV.sai), t('pag', -104.4, -17.4, 22, 27, A1, LV.pag), t('zui', -81.6, -34.4, 31, 22, -.172, LV.zui, { draw: 0 }), t('kyo', -85, -14.6, 26, 19, -.307, LV.zui), t('kai', -61.2, -5.6, 18, 18, -.29, LV.kai), t('tod', -38, 4.4, 33, 27, .08, LV.tod), t('hon', .4, -3.6, 58, 21.6, HA, LV.hon), t('jis', 2, -30.4, 46, 31, .18, LV.jis), t('mid', 36.4, -6.4, 7, 13, -.03, LV.mid), t('ea', 55.6, 3.4, 26, 45.6, -.04, LV.east), t('eb', 58, 36, 19.4, 20.4, -.04, LV.east), t('oto', 12.6, 46.6, 30, 13, -.2, LV.oto), t('ben', -45.2, -32.9, 5.8, 5.8, -.189, 5.9, { top: [T.mossG, 0xc8c8a0] }), t('sho', -122.6, -47.4, 12.4, 13, -.4, -1.4)];
export const TT = Object.fromEntries(TERR.map(q => [q.id, q]));
// 臺地局部座標 → 世界座標
export const tw = (id, u, v) => { const q = TT[id], c = Math.cos(q.a), s = Math.sin(q.a), x = (q.r[0] + q.r[2]) / 2, z = (q.r[1] + q.r[3]) / 2; return [x + c * u + s * v, z - s * u + c * v]; };
export const hw = (u, v) => [HO[0] + Math.cos(HA) * u + Math.sin(HA) * v, HO[1] - Math.sin(HA) * u + Math.cos(HA) * v];
// 路與坡：折線帶高度，w 半寬內完全照折線，k 公尺內漸變回自然地面
export const WAYS = [
  { P: [[-187, -68, -9], [-168, -65.6, -8.7]], w: 7, k: 9 }, { P: [[-165.4, -64.6, -8.9], [-157.4, -61.2, -5.7]], w: 5.5, k: 5 }, { P: [[-158, -61.4, -5.4], [-145, -55.6, -5.4]], w: 9, k: 6 }, { P: [[-146, -50, -5.3], [-129, -42, -1.8], [-117, -38, -1.4], [-103, -36, 2.4], [-98, -36, 3]], w: 4.5, k: 6 },
  { P: [[-146, -53, -5.3], [-150, -42, -5], [-143.4, -32.6, -4.6], [-134.4, -28.6, -.5]], w: 4, k: 6 }, { P: [[-152, -35, -5], [-156, -21, -6], [-147, -17, -5.4], [-131, -11, -1.8], [-98, 4, 1.2], [-95, 4.4, 1.6], [-84, 8, 4.9], [-79, 6, 5.1]], w: 3, k: 4 },
  { P: [[-94, -7.6, 2.8], [-90, -4.6, 3.6], [-79, -.6, 4.9], [-73, 1.6, 5.3], [-64, 7, 5.7], [-54, 13.4, 6]], w: 3.4, k: 5 }, { P: [[-99, -31, 3], [-99.6, -25, 2.6]], w: 3, k: 4 },
  { P: [[34.4, -.2, 7.1], [24.2, 40.6, -5.2]], w: 3.4, k: 7 }, { P: [[27, -8, 6.5], [33, -8, 7.75]], w: 5, k: 4 },
  { P: [[8, 42, -4.9], [-18, 40, -5], [-41, 34.4, -5.4], [-69, 39, -5.6], [-93, 27, -6.4], [-118, 15, -7.2], [-128, 15, -7.6], [-148, 9, -8.6], [-166, 7, -9.1], [-172, -4, -8.9]], w: 3.4, k: 9 }, { P: [[17, 57, -5.4], [9, 71, -6.4], [2, 92, -7]], w: 5, k: 9 },
  { P: [[50.4, 49.4, 8.2], [48, 60, 7.6], [44, 73, 6]], w: 3, k: 9 }, { P: [[-67, -19, 5.8], [-63, -31, 5.2], [-60.4, -40, 4.4], [-52, -46, 3.6], [-36, -48, 3]], w: 3, k: 6 }, { P: [[-49, -13, 5.9], [-46, -20, 5.7], [-37, -21, 5.7]], w: 5, k: 5 }];
const way = (x, z, h) => { let W = 0, S = 0, K = 0; for (const q of WAYS) { if (!q.b) q.b = [Math.min(...q.P.map(p => p[0])), Math.min(...q.P.map(p => p[1])), Math.max(...q.P.map(p => p[0])), Math.max(...q.P.map(p => p[1]))]; const m = q.w + q.k; if (x < q.b[0] - m || x > q.b[2] + m || z < q.b[1] - m || z > q.b[3] + m) continue; let d = 1e9, y = 0; for (let i = 1; i < q.P.length; i++) { const a = q.P[i - 1], b = q.P[i], dx = b[0] - a[0], dz = b[1] - a[1], tt = cl(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), e = Math.hypot(x - a[0] - dx * tt, z - a[1] - dz * tt); if (e < d) { d = e; y = mix(a[2], b[2], tt); } } const k = 1 - sm(q.w, m, d); if (k > 0) { const e = k * k; S += y * e; W += e; K = Math.max(K, k); } } return W ? mix(h, S / W, K) : h; };
const PADS = [], L0 = new Terra(J, { r: R0, k: .02 }); export const raw0 = (x, z) => L0.dem(x, z) + J.lo;
for (const [, x, z, w, d, a] of BL) { if (x > -172 && x < 72 && z > -66 && z < 62 && !(x < -160 && z < -62) || w * d > 1700) continue; let y = 0; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) y += raw0(x + i * w / 2, z + j * d / 2); PADS.push({ x, z, w: w + 3, d: d + 3, a, k: 6, y: Math.round(y / .9) / 10 }); }
const mod = (x, z, h) => { h += J.lo; // 懸造下方的山坡
  { const dx = x - HO[0], dz = z - HO[1], c = Math.cos(HA), s = Math.sin(HA), u = c * dx - s * dz, v = s * dx + c * dz; if (v > -4 && v < 40 && u > -34 && u < 34) { const q = mix(4.4, -5.2, sm(-2, 19, v)), k = sm(34, 21, Math.abs(u)) * sm(40, 26, v); h = mix(h, q, k); } }
  if (x > 36 && x < 60 && z > 22 && z < 52) h = mix(h, mix(-2, 8.2, sm(39, 50, x)), sm(22, 28, z) * sm(52, 47, z) * sm(36, 40, x));
  h = way(x, z, h); for (const q of PND) if (x > q.b[0] && x < q.b[2] && z > q.b[1] && z < q.b[3]) { const d = polyD(q.P, x, z), i = inside(q.P, x, z); if (i) h = q.y - .5 - Math.min(.8, d * .3); else if (d < 9) { h = mix(q.y + .3, h, sm(3, 9, d)); if (d < 5.2) h = Math.max(q.y + .24, h); } } return h; };
// 鋪碎石的院子（伽藍平坦的部分）
export const yard = (x, z) => x > -178 && x < -96 && z > -76 + (x + 178) * .22 && z < -24 + (x + 178) * .16 || x >= -96 && x < -20 && z > -47 && z < 18 && !(x > -68 && x < -26 && z < -20) || x > -50 && x < 26 && z > -108 && z < -82 || x > 28 && x < 44 && z > -20 && z < 26 || Math.hypot(x + 3.8, z - 217) < 9 || Math.hypot(x - 14, z - 60) < 14;
export const L = new Terra(J, { r: R0, k: .02, mod, terr: TERR, pads: PADS, hilly: 1, lowT: 1, farMin: -400,
  mat: (x, z, h, s) => yard(x, z) ? T.grav : s > .5 || x < -200 || x < -160 && z > 60 ? T.hillG : T.mossG, tone: (x, z, h, s, n) => yard(x, z) ? [.86, .82, .74] : x < -178 && z < 66 ? [.8, .78, .74] : [.62 + n * .24, .62 + n * .22, .5 + n * .2],
  farTone: (x, z, y, s) => { const n = noise(x * .006, z * .006) * .5 + noise(x * .02 + 4, z * .02) * .5; return x < -200 && s < .06 ? [.8 + n * .1, .78 + n * .1, .74 + n * .1] : [.56 + n * .34, .62 + n * .34, .46 + n * .26].map(v => Math.min(1, v)); } });
const fl0 = L.floor.bind(L); L.floor = (x, z) => { const q = pondAt(x, z); return q && polyD(q.P, x, z) > .25 && !L.terrAt(x, z) ? null : fl0(x, z); }; L.H = (x, z) => { const q = pondAt(x, z); return q ? Math.max(fl0(x, z), q.y) : fl0(x, z) ?? 0; }; export const GY = L.H; void ST;
