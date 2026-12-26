import './layers.js'; import { T } from '../../lib/tour/kx.js'; import { Terra, cl, sm, mix, noise } from '../../lib/tour/cn/terra.js'; import { segD } from '../../lib/tour/cn/park.js'; import { BL } from './bld.js';
// 座標：大雄寶殿中心為原點，x 向東、z 向南（沿寺院中軸），公尺；高度以海拔 560 公尺為 0。地形取自公開高程資料，道路、溪流取自開放地圖
export const J = await (await fetch(new URL('../data/park.json', import.meta.url))).json();
const BK = T.brickBig, ST = T.paveStone, t = (zone, x0, z0, x1, z1, y, o = {}) => ({ zone, r: [x0, z0, x1, z1], y, top: [T.paveBrick, 0xe0d8c8], wall: [BK, 0xe8e0d8], cc: 0xd8d0c0, ...o });
export const LV = { gate: 26.4, main: 35.6, fa: 37.4, fz: 40.2, xue: 42.8, qf: 47 };
export const TERR = [t('ct', -62, 112, 50, 168, LV.gate, { top: [ST, 0xe4dccc], dp: 7 }), t('ct', -40, -38, 51, 44.5, LV.main, { dp: 6 }), t('ct', -17, 44.5, 17, 62, LV.main, { dp: 4 }), t('ct', -38, -71, 38, -38, LV.fa, { dp: 5 }), t('ct', -38, -110, 38, -71, LV.fz, { dp: 5 }), t('ct', -37, -134, 37, -110, LV.xue, { dp: 6 }), t('ct', -37, -180, 37, -134, LV.qf, { dp: 8 })];
// 少溪河（地圖中心線），河道往下挖
export const RIV = [[-639.8, 396.5], [-589.6, 364.3], [-549, 361.8], [-483.2, 375.4], [-422.5, 377.7], [-363.4, 363], [-305.2, 325.5], [-262.6, 260.8], [-188.7, 206.8], [-44, 198.2], [35.2, 188], [70.8, 166], [115.1, 136.2], [255, 88.2], [385, 51.6], [436.8, 41.7], [507.8, -2.8], [565.1, -40.2], [654.4, -58.7], [712.4, -60.1], [773.7, -83.5]];
export const dR = (x, z) => { let d = 1e9; for (let i = 1; i < RIV.length; i++) { const a = RIV[i - 1], b = RIV[i]; if (x < Math.min(a[0], b[0]) - 14 || x > Math.max(a[0], b[0]) + 14 || z < Math.min(a[1], b[1]) - 14 || z > Math.max(a[1], b[1]) + 14) continue; d = Math.min(d, segD(x, z, ...a, ...b)); } return d; };
export const CP = [['cp', '錘譜堂', -52, 57, -19, 112], ['cy', '慈雲堂', 19, 57, 50, 111]].map(([id, n, ...r]) => ({ id, n, r, y: 30.4 })); export const cpOf = (x, z) => CP.find(c => x > c.r[0] && x < c.r[2] && z > c.r[1] && z < c.r[3]);
export const DM = [-996, -1004, .74]; // 達摩洞：位置沿地圖步道往上推定
const L0 = new Terra(J, { r: [-1280, -1180, 740, 500], k: .02 });
const PADS = CP.map(c => ({ x: (c.r[0] + c.r[2]) / 2, z: (c.r[1] + c.r[3]) / 2, w: c.r[2] - c.r[0], d: c.r[3] - c.r[1], y: c.y, k: 6 })); const box = (x, z, w, d, k = 9, a = 0, y) => { let s = 0; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) s += L0.dem(x + i * w / 2.4, z + j * d / 2.4); PADS.push({ x, z, w, d, a, k, y: y ?? Math.round(s / .9) / 10 }); };
box(10, 266, 58, 56, 12); box(-714, -462, 34, 62, 14, .5); box(DM[0] + 1.4, DM[1] + 1.5, 13, 21, 7, DM[2], L0.dem(DM[0] + 5, DM[1] + 5) - .12); box(46.8, -54, 19, 32, 5, 0, 35.2); box(700, -262, 70, 84, 12, .57); export const DY = PADS.at(-3).y + .12;
const inT = (x, z) => TERR.some(q => x > q.r[0] - 4 && x < q.r[2] + 4 && z > q.r[1] - 4 && z < q.r[3] + 4);
BL.forEach(([x, z, w, d, a]) => { if (inT(x, z) || cpOf(x, z) || z > 215 && z < 320 && x > -60 && x < 60 || x < -690 && z < -400 || z < -1100 || w * d > 1500 || x > 660 && x < 745 && z > -312 && z < -200) return; let y = 0; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) y += L0.dem(x + i * w / 2, z + j * d / 2); PADS.push({ x, z, w: w + 5, d: d + 5, a, y: Math.round(y / .9) / 10, k: 6 }); });
const ramp = z => mix(LV.gate, 32.6, cl((112 - z) / 44.6));
const mod = (x, z, h) => { if (z > 60 && z < 118 && x > -26 && x < 26) h = mix(ramp(z), h, sm(16, 25, Math.abs(x))); const d = dR(x, z); return d < 9 ? h - 2.3 * (1 - sm(2.4, 8.6, d)) : h; };
export const L = new Terra(J, { r: [-1280, -1180, 740, 500], k: .02, mod, terr: TERR, pads: PADS, hilly: 1, dryT: -90,
  mat: (x, z, h, s) => cpOf(x, z) || z > 60 && z < 116 && Math.abs(x) < 17 || Math.abs(x) < 62 && z > -205 && z < 0 && s < .16 ? T.paveBrick : Math.hypot(x - DM[0], z - DM[1]) < 34 || s > .78 && dR(x, z) > 16 ? T.rockG : T.hillG,
  tone: (x, z, h, s, n) => cpOf(x, z) || Math.abs(x) < 62 && z > -205 && z < 116 && s < .2 ? [.8, .77, .7] : [.78 + n * .2, .8 + n * .18, .66 + n * .2], farTone: (x, z, y, s) => { const n = noise(x * .006, z * .006) * .5 + noise(x * .02 + 4, z * .02) * .5; return s > .75 ? [1.05, 1, .92] : [.92 + n * .5, 1 + n * .5, .74 + n * .4].map(v => Math.min(1, v * .86)); } });
export const GY = L.H;
