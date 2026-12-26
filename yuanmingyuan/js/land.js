import './layers.js'; import { T } from '../../lib/tour/kx.js'; import { Terra } from '../../lib/tour/cn/terra.js'; import { JING } from './jing.js';
// 座標：經緯 116.3005, 40.0085 為原點並轉 7.5 度，讓園子的軸線對齊格線；x 向東、z 向南，公尺。湖、島、河道、路取自開放地圖；山丘高低為示意
export const J = await (await fetch(new URL('../data/park.json', import.meta.url))).json();
const ST = T.paveStone, MB = [T.marble, 0xd8d2c4], t = (x0, z0, x1, z1, y, o = {}) => ({ zone: 'a', r: [x0, z0, x1, z1], y, top: [ST, 0xe4ded0], wall: MB, cc: 0xe4dccc, ...o }), c = (x, z, R, y, o = {}) => ({ zone: 'a', x, z, R, y, top: [ST, 0xe4ded0], wall: MB, ...o });
export const XF = [690, -320]; // 線法山
export const TERR = [
  t(549, -397, 587, -366, 2.4), t(555, -300, 581, -286, .6),
  c(...XF, 22, 2.4, { top: [T.lawn, 0xb8c08c], wall: [T.brickBig, 0xd0c8b8] }), c(...XF, 14.5, 4.8, { top: [T.lawn, 0xb8c08c], wall: [T.brickBig, 0xd0c8b8] }), c(...XF, 7.6, 7.2, { wall: [T.brickBig, 0xd0c8b8] }),
  c(323, -15, 25, 1.2), c(323, -15, 15.5, 2.4),
  t(-3.5, -360, 9.5, -344, .3), t(72.5, -361, 85.5, -344, .3),
  t(41, 334.5, 59, 340.5, .5), t(48.4, 319, 51.6, 334.6, .3)];
const PADS = JING.map(j => ({ x: (j.r[0] + j.r[2]) / 2, z: (j.r[1] + j.r[3]) / 2, w: j.r[2] - j.r[0] + 8, d: j.r[3] - j.r[1] + 8, y: j.y || 0, k: 14 }));
// 西洋樓整塊是平地；黃花陣、正殿軸線也一樣
for (const [a, b, d, e] of [[150, -450, 620, -274], [620, -352, 790, -288], [936, -345, 975, -280]]) PADS.push({ x: (a + d) / 2, z: (b + e) / 2, w: d - a, d: e - b, y: 0, k: 14 });
export const jOf = (x, z) => JING.find(j => x > j.r[0] && x < j.r[2] && z > j.r[1] && z < j.r[3]);
const wild = (x, z) => x < -540 && x > -1400 && z < 100 || x > 140 && z > -230;
export const L = new Terra(J, { r: [-1420, -560, 1080, 1080], k: .05, wy: -1.2, terr: TERR, pads: PADS, wc: 0xffffff,
  mat: (x, z, h, s) => s > 1.3 ? T.rockG : h > 1.6 || s > .16 ? T.hillG : T.lawn,
  tone: (x, z, h, s, n) => [.78 + n * .2, .8 + n * .18, .66 + n * .2], farTone: (x, z, y, s) => y > 30 ? [.5, .58, .46] : [.68, .72, .54],
  // 駁岸：重要的湖用石砌，其餘是山石岸
  shoreMat: (x, z) => x > 290 && x < 358 && z > -50 && z < 22 || x > -36 && x < 104 && z > -364 && z < -312 || x > -1172 && x < -1030 && z > 304 && z < 372 || x > -1236 && x < -1186 && z > 144 && z < 194 || x > 786 && x < 940 && z < -280 || x > -272 && x < -124 && z > -50 && z < 42 ? { top: [ST, 0xdcd4c4], wall: MB, cc: 0xe0dacc } : wild(x, z) ? { wall: [T.rock], cap: T.rock, cc: 0xc8c0b0 } : {} });
export const GY = L.H;
