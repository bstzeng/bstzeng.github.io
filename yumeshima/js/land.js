// 會場座標：原點＝大屋根環圓心，x 向東、z 向南，單位公尺。輪廓依官方會場圖（A3，比例尺 1.72 像素／公尺）量取
import { inside, polyD } from '../../lib/tour/kx.js';
export const KM = 1.72, OX = 1810, OZ = 1409, m = (x, y) => [(x - OX) / KM, (y - OZ) / KM], P = s => s.trim().split(/\s+/).map(q => m(...q.split(',').map(Number))), hy = Math.hypot;
export const RC = 322.3, R0 = 307.3, R1 = 337.3; // 環的中心線周長 2,025 m、寬 30 m
// 可走範圍
export const SITE_P = P('318,742 750,80 806,66 938,163 938,186 748,478 866,556 706,826 962,985 1010,1010 1132,1046 1168,1012 1206,1030 1300,905 1372,800 1492,630 1530,634 1800,706 2010,770 2230,846 2460,926 2610,976 2656,990 2700,1062 2872,1212 2925,1290 2780,1452 2660,1640 2608,1800 2616,1850 2730,1930 2728,1962 2600,2084 2420,1955 2190,1882 2110,1866 2000,1841 1840,1787 1720,1742 1635,1716 1405,1657 1345,1634 1320,1613 1258,1598 922,1504 902,1478 1100,1164 1090,1152 700,1046 600,1002');
// 水面廣場與南側水域（環的南段立在水裡）
export const WATER = P('1405,1657 1635,1716 1720,1742 1840,1787 2000,1841 2110,1866 2190,1882 2420,1955 2600,2084 2600,2900 -200,2900 -200,1000 318,742 600,1002 700,1046 1090,1152 1100,1164 902,1478 922,1504 1258,1598 1320,1613 1345,1634');
export const FOREST = P('1705,1108 1770,1112 1830,1100 1905,1140 1925,1175 1918,1260 1900,1300 1902,1330 1888,1440 1850,1450 1808,1440 1792,1370 1740,1330 1700,1290 1690,1230 1660,1180 1690,1150');
export const POND = [[...m(1790, 1300), 15, 9, .3], [...m(1836, 1206), 13, 8, -.3], [...m(1862, 1262), 7, 5, 0]];
const inPond = (x, z, k = 1) => POND.some(([a, b, r, s, q]) => { const c = Math.cos(q), t = Math.sin(q), u = (x - a) * c + (z - b) * t, v = -(x - a) * t + (z - b) * c; return (u / (r * k)) ** 2 + (v / (s * k)) ** 2 < 1; }); export { inPond };
export const wet = (x, z) => inside(WATER, x, z);
export const wetD = (x, z) => polyD(WATER, x, z);
// 屋頂高度：內緣 12 m、外緣 20 m
export const RA = 312.6, RB = 332, roofY = r => r <= RA ? 12 : r >= RB ? 20 : 12 + 8 * (r - RA) / (RB - RA);
export const NC = 16, CR = Array.from({ length: NC }, (_, i) => (i + .5) / NC * Math.PI * 2); // 內外步道之間的連通階梯
// 五座電扶梯＋四座樓梯（依會場圖標示的方位）；a＝atan2(x,z)
const dir = (x, y) => { const [a, b] = m(x, y); return Math.atan2(a, b); };
export const ESC = [dir(1925, 912), dir(1373, 1155), dir(2313, 1262), dir(1318, 1553), dir(2164, 1782)], STR = [dir(1352, 1078), dir(2304, 1140), dir(2360, 1452), dir(1262, 1487)], UP = [...ESC.map(a => [a, 0]), ...STR.map(a => [a, 1])];
export const angD = (a, b) => { let d = Math.abs(a - b) % (Math.PI * 2); return d > Math.PI ? Math.PI * 2 - d : d; };
export const inSite = (x, z) => inside(SITE_P, x, z);
export function floors(x, z) { const o = [], r = hy(x, z); if (inSite(x, z) && !wet(x, z) && !inPond(x, z)) o.push([0, 0, 9]); if (r > R0 + .15 && r < R1 - .15) { const a = Math.atan2(x, z); if (r <= RA) { if (r > R0 + .45 || UP.some(u => angD(u[0], a) * r < 1.7)) o.push([12]); } else if (r >= RB) { if (r < R1 - .45) o.push([20]); } else if (CR.some(c => angD(c, a) * r < 1.5)) o.push([roofY(r), 1]); } return o; }
export const GY = (x, z) => wet(x, z) || inPond(x, z) ? -1.1 : 0;
export const L = { r: [-890, -800, 660, 420], H: () => 0, floor: (x, z) => GY(x, z) };
