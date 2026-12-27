import { Cells } from '../../lib/tour/cells.js'; import { ST, KINDS, furnish } from './rooms.js';
// 座標：+x 東、−z 北，原點在正門中軸與正面牆線的交點。平面依館方 2026 年 10 月版樓層圖量測（圖上 1 像素約 0.144 公尺）
import { X, Z, RP, Y, BY, HZ, CY, CO, COZ, COR, WK, MB, ES } from './dim.js'; export { X, Z, Y, HZ, CY, CO, WK, MB, ES };
// 樓層：地面層、一樓、二樓、地下層、繭的三層（高度依立面與「中央大廳高約 22 公尺」推定）
export const C = new Cells({ styles: ST, kinds: KINDS, furnish, th: .16 });
const mk = (y, h, lv, z) => (id, p, st, kind, o = {}) => C.room(id, { ...(Array.isArray(p[0]) ? { P: p.map(([a, b]) => [X(a), Z(b)]) } : { r: RP(p) }), y, h, lv, z, st, kind, ...o });
const G = mk(Y.g, 6.6, 1, 'G'), A = mk(Y.f1, 6.2, 2, 'F1'), B = mk(Y.f2, 5.6, 3, 'F2'), L = mk(Y.lg, 4, 0, 'LG');
// ---------- 地面層 ----------
G('hz', [1128, 736, 1308, 1063], 'rom', 'hz', { h: 21, t: .45, ceil: 0, lvs: [1, 2, 3], amb: 0xb4b0a8 });
for (const k in BY) for (const [s, a, b] of [['W', 1094, 1128], ['E', 1308, 1342]]) G('b' + s + k, [a, BY[k][0], b, BY[k][1]], 'rom', k == 1 ? 'pass' : 'bay', { i: +k - 2 + (s == 'E' ? 5 : 0), side: s, t: .3, h: 6.8, quiet: k == 1 ? 1 : 0 });
G('xW', [1094, 859, 1128, 940], 'rom', 'cross', { t: .3, h: 6.8, quiet: 1 }); G('xE', [1308, 859, 1342, 940], 'rom', 'cross', { t: .3, h: 6.8, quiet: 1 });
G('hzS', [1094, 1063, 1342, 1131], 'rom', 'hzS', { h: 6.8, t: .3 }); G('ves', [1172, 1131, 1264, 1165], 'rom', 'ves', { h: 6.8, t: .3 }); G('vl', [1094, 1131, 1172, 1184], 'rom', 'cloak', { side: 'W' }); G('vr', [1264, 1131, 1342, 1184], 'rom', 'cloak', { side: 'E' });
G('caf', [1094, 547, 1342, 687], 'rom', 'cafe', { h: 9, ceil: 0, t: .3 }); G('caS', [1094, 687, 1342, 736], 'rom', 'cafeS', { h: 6.8, t: .3 });
// 西側：恐龍、走廊、影像、傑伍德、哺乳動物、破碎星球
G('dino', [596, 982, 1094, 1131], 'dark', 'dino', { h: 7.4 }); G('trex', [504, 1010, 596, 1143], 'dark', 'trex', { h: 7.4 });
G('wcor', [653, 859, 1094, 940], 'str', 'wcor', { h: 7.4, ceil: 0 }); const top = { h: 7, ceil: 0 };
G('ion', [653, 547, 722, 859], 'pic', 'ion', top); G('jer', [722, 547, 809, 859], 'wht', 'jer', { h: 7 }); G('mam', [809, 547, 877, 859], 'blu', 'mam', top); G('dst', [877, 792, 960, 859], 'mod', 'shop', { i: 1, h: 5 }); G('fob', [960, 547, 1094, 859], 'oak', 'fob', top);
// 達爾文中心、動物學浸液標本館、北側
G('dar', [480, 430, 653, 906], 'glz', 'dar', { h: 27, ceil: 0, lvs: [1], amb: 0xc4ccd0 }); G('uk', [504, 906, 642, 980], 'mod', 'uk', { h: 5.4 });
G('dn', [393, 373, 640, 430], 'mod', 'lobby', { h: 5 }); G('spr', [[172, 268], [457, 268], [457, 373], [393, 373], [393, 430], [172, 430]], 'lab', 'spr', { h: 5 }); G('att', [457, 268, 640, 373], 'thr', 'att', { h: 6.4 }); G('von', [231, 430, 393, 495], 'thr', 'von', { h: 5 });
G('mha', [640, 268, 951, 455], 'hall', 'mha', { h: 14, ceil: 0, lvs: [1, 2], amb: 0xb4b2ac }); G('lnk', [830, 455, 877, 547], 'wht', 'link', { h: 5, quiet: 1 });
G('ncor', [951, 365, 1275, 420], 'str', 'ncor', { h: 6 }); G('mar', [995, 268, 1183, 365], 'aqua', 'mar', { h: 6 }); G('faN', [1183, 268, 1275, 365], 'aqua', 'faN', { h: 6 }); G('faS', [1183, 420, 1252, 547], 'aqua', 'faS', { h: 6 });
// 東側
G('con', [1342, 547, 1389, 687], 'wht', 'con', { h: 5 }); G('acc', [1342, 687, 1389, 736], 'wc', 'wcA', { h: 4, quiet: 1 }); G('toi', [1342, 736, 1389, 859], 'wc', 'wc', { h: 4, quiet: 1 });
G('fmr', [1342, 859, 1840, 940], 'str', 'fmr', { h: 7.4, ceil: 0 }); G('sl1', [1342, 940, 1440, 982], 'stw', 'stl', { h: 7.2, quiet: 1 });
G('shp', [1342, 982, 1572, 1131], 'oak', 'shop', { i: 0, h: 6.8 }); G('wpy', [1572, 982, 1840, 1131], 'thr', 'wpy', { h: 6.8 }); G('epv', [1840, 1010, 1932, 1143], 'rom', 'epv', { h: 7 });
G('trx', [1477, 547, 1606, 859], 'mod', 'trx', { h: 6 }); G('wat', [1606, 547, 1736, 787], 'thr', 'wat', { h: 6.4 }); G('wsh', [1606, 787, 1736, 859], 'mod', 'shop', { i: 2, h: 5 }); G('bir', [1736, 547, 1804, 859], 'grn', 'bir', top);
// 東翼（原地質博物館）
G('las', [1804, 547, 2009, 680], 'navy', 'las', { h: 6 }); G('els', [1804, 680, 1959, 766], 'mod', 'els', { h: 5 }); G('ehc', [1911, 467, 2200, 547], 'wht', 'ehc', { h: 6 }); G('eha', [2009, 547, 2200, 680], 'cele', 'eha', { h: 21.6, lvs: [1, 2, 3], amb: 0xb0acb4 }); G('esh', [1959, 680, 2045, 766], 'mod', 'shop', { i: 3, h: 5 }); G('hev', [2045, 680, 2200, 766], 'grey', 'hev', { h: 6 });
G('een', [2200, 547, 2290, 766], 'mar2', 'een', { h: 6.8 }); G('epo', [2290, 660, 2340, 766], 'mar2', 'epo', { h: 6.8 }); G('xs1', [2290, 547, 2340, 660], 'stw', 'stl', { h: 7.2, quiet: 1 }); G('ewc', [2200, 467, 2340, 547], 'wc', 'wc', { h: 5, quiet: 1 });
// 庭園裡的小屋
C.room('gk', { r: RP([1999, 940, 2140, 1060]), y: .2, h: 4, lv: 1, z: 'GK', st: 'mod', kind: 'gk' }); C.room('grm', { P: Array.from({ length: 8 }, (_, i) => [X(2250) - Math.cos(i * Math.PI / 4 + Math.PI / 8) * 5, Z(1055) - Math.sin(i * Math.PI / 4 + Math.PI / 8) * 5]), y: .2, h: 4.4, lv: 1, z: 'GK', st: 'wht', kind: 'grm' }); C.room('nac', { r: RP([245, 737, 393, 829]), y: .2, h: 4, lv: 1, z: 'NA', st: 'wht', kind: 'nac' });
// ---------- 地下層 ----------
L('sl0', [1342, 940, 1440, 982], 'stw', 'stl', { h: 4.8, quiet: 1 }); L('lgc', [1342, 637, 1389, 940], 'wht', 'lgc', { quiet: 1 }); L('sch', [1389, 637, 1606, 777], 'mod', 'sch'); L('lgt', [1389, 777, 1517, 859], 'wc', 'wc', { quiet: 1 }); L('inv', [1389, 859, 1645, 940], 'mod', 'inv', { h: 4.6 }); L('tun', [1561, 448, 1606, 637], 'wht', 'tun', { quiet: 1, h: 2.7 });
// ---------- 一樓 ----------
const gl = { t: .3, h: 6.8 }; A('gW', [1094, 736, 1128, 1063], 'rom', 'gal1', { ...gl, side: 'W' }); A('gE', [1308, 736, 1342, 1063], 'rom', 'gal1', { ...gl, side: 'E' }); A('tre', [1094, 687, 1342, 736], 'cad', 'tre', { h: 7, ceil: 0 }); A('bnt', [1094, 1063, 1342, 1131], 'rom', 'bnt', gl);
A('sl2', [1342, 940, 1440, 982], 'stw', 'stl', { h: 6.8, quiet: 1 }); A('min', [1342, 982, 1833, 1131], 'mnr', 'min', { h: 6.4 });
C.room('vau', { P: Array.from({ length: 16 }, (_, i) => [X(1833) + 6.36 - Math.cos(i * Math.PI / 8 + Math.PI / 16) * 6.38, Z(1057) - Math.sin(i * Math.PI / 8 + Math.PI / 16) * 6.38]), y: Y.f1, h: 4.6, lv: 2, z: 'F1', st: 'blk', kind: 'vau' });
A('etr', [1959, 467, 2340, 547], 'blk', 'etr', { h: 5 }); A('ftb', [1959, 680, 2235, 766], 'blk', 'ftb', { h: 5 }); A('lan', [2200, 547, 2290, 680], 'mar2', 'land', { h: 6 }); A('foy', [2235, 680, 2340, 766], 'mar2', 'foy', { h: 5 }); A('fle', [2205, 766, 2340, 888], 'thr', 'fle', { h: 6 }); A('xs2', [2290, 547, 2340, 660], 'stw', 'stl', { h: 6.8, quiet: 1 });
// ---------- 二樓 ----------
B('seq', [1094, 1063, 1342, 1131], 'rom', 'seq', { t: .3, h: 6.4 }); B('sW', [1094, 982, 1128, 1063], 'rom', 'gal2', { t: .3, h: 5.6, side: 'W' }); B('sE', [1308, 982, 1342, 1063], 'rom', 'gal2', { t: .3, h: 5.6, side: 'E' }); B('anr', [1094, 1131, 1342, 1184], 'club', 'anr', { h: 5 }); B('nus', [787, 982, 1094, 1131], 'oak', 'nus', { h: 5, ceil: 0 }); B('sl3', [1342, 940, 1440, 1023], 'stw', 'stl', { quiet: 1 });
B('elt', [1959, 547, 2009, 680], 'blk', 'elt', { h: 5.4 }); B('rsf', [1959, 680, 2340, 766], 'blk', 'rsf', { h: 5 }); B('vol', [1959, 467, 2340, 547], 'blk', 'vol', { h: 5 }); B('lan2', [2200, 547, 2290, 680], 'mar2', 'land', { h: 5.4 }); B('xs3', [2290, 547, 2340, 660], 'stw', 'stl', { quiet: 1 });
// ---------- 繭：5、6、7 樓 ----------
const coP = Array.from({ length: 15 }, (_, i) => { const a = (i - 7) / 7 * Math.PI * .84; return [CO.x + Math.sin(a) * CO.rx, COZ - Math.cos(a) * COR]; });
export const COP = [...coP, [CO.x + 2.1, Z(906)], [CO.x - 2.1, Z(906)]].filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > .3);
for (const k of [5, 6, 7]) { C.room('co' + k, { P: COP, y: CY[k], h: 4.5, lv: k - 1, z: 'CO', st: 'coc', kind: 'coc', i: k }); C.room('tw' + k, { r: RP([504, 906, 642, 980]), y: CY[k], h: 4.5, lv: k - 1, z: 'CO', st: 'wht', kind: 'tw', i: k, quiet: 1 }); }
// ---------- 門 ----------
const D = (a, b, o) => C.door(a, b, { k: 'arch', w: 2.4, h: 3.6, ...o }), M = (a, b, o) => C.door(a, b, { k: 'mod', w: 2.2, h: 2.7, ...o }), O = (a, b, o) => C.door(a, b, { k: 'open', w: 3, h: 3.4, ...o });
for (const k in BY) for (const s of 'WE') C.door('hz', 'b' + s + k, { k: 'bigA', w: 4.7, h: 6.1 }); for (const s of 'WE') for (const p of [879.5, 920]) C.door('hz', 'x' + s, { k: 'bigA', w: 4.7, h: 6.1, at: Z(p) });
C.door('hz', 'hzS', { k: 'bigB', w: 7.2, h: 6.1 }); for (const s of [-1, 1]) C.door('hz', 'hzS', { k: 'bigB', w: 7.2, h: 6.1, at: s * 8.3 }); C.door('hzS', 'ves', { k: 'bigB', w: 7, h: 6 }); D('hzS', 'vl', { at: X(1130) }); D('hzS', 'vr', { at: X(1306) });
for (const s of [-1, 1]) { C.door('hz', 'caS', { k: 'arch', w: 4, h: 4.6, at: s * 9.4 }); C.door('caS', 'caf', { k: 'bigB', w: 6.4, h: 6, at: s * 8.6 }); } C.door('caS', 'caf', { k: 'bigB', w: 7.4, h: 6 }); D('bW1', 'caS', { w: 2 }); D('bE1', 'caS', { w: 2 }); D('caf', 'faS', { w: 4.4, h: 4.6, at: 0 }); D('caf', 'con', { at: Z(650), w: 1.6, h: 2.8 }); D('caS', 'acc', { w: 1.4, h: 2.6 }); D('bE1', 'toi', { w: 1.6, h: 2.8, at: Z(757) });
for (const s of 'WE') { for (const k of [1, 2]) O('b' + s + k, 'b' + s + (k + 1), { w: 1.6, h: 2.8, k: 'arch', at: X(s == 'W' ? 1101 : 1335) }); D('b' + s + 3, 'x' + s, { w: 1.6, h: 2.8, at: X(s == 'W' ? 1101 : 1335) }); D('b' + s + 4, 'x' + s, { w: 1.6, h: 2.8, at: X(s == 'W' ? 1101 : 1335) }); }
C.door('xW', 'wcor', { k: 'arch', w: 5, h: 5.6 }); C.door('xE', 'fmr', { k: 'arch', w: 5, h: 5.6 }); D('hzS', 'dino', { at: Z(1085), w: 3.2, h: 4 }); D('hzS', 'shp', { at: Z(1085), w: 3.2, h: 4 });
C.door('dino', 'trex', { k: 'open', w: 6.4, h: 5.6, at: Z(1070) }); D('wcor', 'dar', { w: 4.6, h: 4.8, at: Z(883) }); for (const [a, x] of [['ion', 687], ['mam', 843], ['fob', 1027]]) D('wcor', a, { w: 3.2, h: 4.4, at: X(x) }); D('wcor', 'jer', { w: 2.2, h: 3.2, at: X(765) }); M('wcor', 'dst', { w: 3 }); D('jer', 'mam', { w: 1.8, h: 2.8, at: Z(600) }); D('ion', 'jer', { w: 1.8, h: 2.8, at: Z(600) });
M('dar', 'uk', { at: X(612), w: 3 }); M('dar', 'dn', { w: 5, h: 4, at: X(560) }); M('dn', 'spr', { at: X(425) }); M('dn', 'att', { at: X(560) }); M('spr', 'von', { at: X(320) }); M('dn', 'mha', { w: 3, h: 3.2 }); M('mha', 'lnk', { w: 3, h: 3.2 }); M('lnk', 'mam', { w: 3, h: 3, at: X(844) }); M('mha', 'ncor', { w: 3.6, h: 3.4 }); O('ncor', 'mar', { w: 4 }); O('ncor', 'faN', { w: 4, at: X(1229) }); O('ncor', 'faS', { w: 4 }); M('mar', 'faN', { w: 2 });
D('fmr', 'sl1', { at: X(1351), w: 1.7, h: 2.8 }); D('fmr', 'sl1', { at: X(1420), w: 1.8, h: 2.8 }); D('sl1', 'shp', { at: X(1351), w: 1.7, h: 2.8 }); D('shp', 'wpy', { at: Z(1085), w: 3 }); D('wpy', 'epv', { at: Z(1070), w: 3 }); D('fmr', 'trx', { at: X(1541), w: 3 }); D('fmr', 'wsh', { at: X(1671), w: 3 }); D('fmr', 'bir', { at: X(1770), w: 3.2, h: 4.4 }); M('wsh', 'wat', { w: 2.6 });
D('bir', 'las', { at: Z(613), w: 3, h: 3.8 }); D('bir', 'els', { at: Z(723), w: 1.8, h: 2.8 }); O('las', 'eha', { at: Z(600), w: 4, h: 4 }); M('las', 'els', { at: X(1880) }); M('las', 'ehc', { at: X(1960), w: 3 }); M('els', 'esh', { w: 2 }); M('las', 'esh', { at: X(1985) }); M('esh', 'hev', { w: 2 }); O('eha', 'hev', { at: X(2110), w: 4, h: 3.6 }); O('eha', 'ehc', { at: X(2100), w: 5, h: 3.8 }); O('eha', 'een', { at: Z(580), w: 5, h: 5 }); M('een', 'ewc', { at: X(2245), w: 1.6 }); M('een', 'epo', { w: 5, h: 4.6 }); M('een', 'xs1', { at: Z(650), w: 1.6 }); M('hev', 'een', { w: 2.4 });
M('sl0', 'lgc', { at: X(1354), w: 1.6 }); M('lgc', 'sch', { w: 2.4, at: Z(710) }); M('lgc', 'lgt', { w: 1.6 }); M('lgc', 'inv', { w: 2, at: Z(900) }); M('sch', 'tun', { w: 2.4 });
// 一樓
for (const k in BY) for (const s of 'WE') { const w = s == 'W' ? 'gW' : 'gE', at = Z((BY[k][0] + BY[k][1]) / 2); if (k == 1 || k == 5) C.door('hz', w, { k: 'archN', w: 4.4, h: 5.6, at, y: Y.f1 }); else C.door('hz', w, { k: 'twin', w: 4.4, h: 5.4, at, y: Y.f1, nw: 1 }); } for (const s of 'WE') for (const p of [879.5, 920]) C.door('hz', 'g' + s, { k: 'twin', w: 4.4, h: 5.4, at: Z(p), y: Y.f1, nw: 1 });
for (const x of [-8.3, 0, 8.3]) C.door('hz', 'bnt', { k: 'twin', w: 7, h: 5.2, at: x, y: Y.f1, nw: 1 }); D('gW', 'tre', { w: 2.4 }); D('gE', 'tre', { w: 2.4 }); D('gW', 'bnt', { w: 3 }); D('gE', 'bnt', { w: 3 }); D('gE', 'sl2', { w: 2 }); D('sl2', 'min', { at: X(1351), w: 1.7, h: 2.8 }); D('bnt', 'min', { at: Z(1097), w: 3 }); C.door('min', 'vau', { k: 'mod', w: 2, h: 2.7, at: Z(1057), gap: 2.4 });
M('lan', 'etr', { w: 3 }); M('lan', 'ftb', { w: 3, at: X(2218) }); M('lan', 'foy', { w: 3 }); M('lan', 'xs2', { at: Z(650), w: 1.6 }); M('foy', 'fle', { w: 2.4 }); C.door('eha', 'lan', { k: 'glaz', w: 8, h: 4.6, y: Y.f1, nw: 1 }); C.door('eha', 'lan2', { k: 'glaz', w: 8, h: 4.2, y: Y.f2, nw: 1 });
// 二樓
C.door('hz', 'seq', { k: 'archN', w: 6.2, h: 5.4, y: Y.f2 }); for (const s of [-1, 1]) C.door('hz', 'seq', { k: 'twin', w: 6, h: 4.8, at: s * 8.4, y: Y.f2, nw: 1 }); for (const s of 'WE') { for (const k of [5, 6]) C.door('hz', 's' + s, { k: 'twin', w: 4.4, h: 4.4, at: Z((BY[k][0] + BY[k][1]) / 2), y: Y.f2, nw: 1 }); D('s' + s, 'seq', { w: 3 }); } D('sW', 'nus', { at: Z(1043), w: 2.4 }); D('sE', 'sl3', { at: Z(1002), w: 2 }); D('seq', 'anr', { at: X(1140), w: 2.2 }); D('seq', 'anr', { at: X(1296), w: 2.2 });
O('eha', 'elt', { at: Z(640), y: Y.f2, w: 4, h: 4 }); M('elt', 'vol', { w: 3 }); M('elt', 'rsf', { w: 3 }); M('vol', 'lan2', { w: 3 }); M('rsf', 'lan2', { w: 3 }); M('lan2', 'xs3', { at: Z(650), w: 1.6 });
for (const k of [5, 6, 7]) C.door('tw' + k, 'co' + k, { k: 'mod', w: 2.4, h: 2.6 });
// ---------- 樓梯 ----------
const sr = RP([1342, 940, 1440, 982]); C.uturn('sl0', 'sl1', sr, 'x0', 0, { aw: 1.7, ld: 2.2 }); C.uturn('sl1', 'sl2', sr, 'x0', 0, { aw: 1.7, ld: 2.2 }); C.uturn('sl2', 'sl3', sr, 'x0', 0, { aw: 1.7, ld: 2.2 });
const xr = RP([2290, 547, 2340, 660]); C.uturn('xs1', 'xs2', xr, 'z1', 0, { aw: 1.7, ld: 2.6 }); C.uturn('xs2', 'xs3', xr, 'z1', 0, { aw: 1.7, ld: 2.6 });
C.uturn('uk', 'tw5', RP([504, 936, 604, 979]), 'x1', 0, { aw: 1.5, ld: 1.7 }); C.uturn('tw5', 'tw6', RP([504, 936, 604, 979]), 'x1', 0, { aw: 1.5, ld: 1.7 }); C.uturn('tw6', 'tw7', RP([504, 936, 604, 979]), 'x1', 0, { aw: 1.5, ld: 1.7 });
for (const [a, b] of [[7, 6], [6, 5]]) C.uturn('co' + b, 'co' + a, [CO.x - 2.4, Z(a == 7 ? 560 : 690), CO.x + 3.4, Z(a == 7 ? 625 : 755)], 'z1', 0, { aw: 1.2, ld: 1.5 });
// 中央大廳：主梯、左右梯、跨廳的橋梯
const bc = (HZ.bz[0] + HZ.bz[1]) / 2, lc = (HZ.zl[0] + HZ.zl[1]) / 2, HF = [{ x: 0, z: HZ.z0, d: 3, w: 6.2, run: HZ.z0 - HZ.z1, y0: Y.g, y1: HZ.ym }]; for (const [s, d, e] of [[-1, 2, 0], [1, 0, 2]]) HF.push({ x: s * 4, z: lc, d, w: 5, run: 8.55, y0: HZ.ym, y1: Y.f1 }, { x: s * 12.55, z: bc, d: e, w: 5, run: 7.4, y0: Y.f1, y1: HZ.by }); HF.push({ x: 0, z: HZ.bz[1] - .2, d: 1, w: 6, run: 5.6, y0: HZ.by, y1: Y.f2 });
C.R.hz.F.push({ fl: HF, ld: [[-4, HZ.zl[0], 4, HZ.z1, HZ.ym], [-5.15, HZ.bz[0] + .2, 5.15, HZ.bz[1] - .2, HZ.by], [-3, HZ.bz[1] + 5.4, 3, Z(1063) + .2, Y.f2]] });
// 恐龍廳的高架步道
C.R.dino.F.push({ fl: [{ x: WK.x0, z: WK.z, d: 2, w: 2.6, run: 6, y0: Y.g, y1: WK.y }, { x: WK.x1 - 6, z: WK.z, d: 0, w: 2.6, run: 6, y0: Y.g, y1: WK.y }], ld: [[WK.x1, WK.z - 1.3, WK.x0 - 6, WK.z + 1.3, WK.y]] });
// 哺乳動物大廳的環形迴廊
{ const [a, b, c, d] = MB.r, w = MB.w; C.R.mha.F.push({ fl: [{ x: c - 13.5, z: d - 5, d: 0, w: 2.2, run: 8.6, y0: Y.g, y1: MB.y }], ld: [[a, b, c, b + w, MB.y], [a, b + w, a + w, d - w, MB.y], [c - w - 1.7, b + w, c, d, MB.y]] }); }
// 地球大廳的長手扶梯
C.R.eha.F.push({ fl: [{ x: ES.x0, z: ES.z, d: 2, w: 2.4, run: ES.x0 - ES.x1, y0: Y.g, y1: Y.f2 }], ld: [[X(2009), ES.z - 2, ES.x1, ES.z + 2, Y.f2]] });
// ---------- 對外出入口 ----------
for (const s of [-1, 1]) C.exit('ves', s * 2.1, Z(1165), { site: 'site', k: 'dxB', w: 2.7, h: 4.3, y: Y.g }); C.exit('dar', X(480), Z(885), { site: 'site', k: 'mod', w: 3.4, h: 3, y: Y.g }); C.exit('epo', X(2340), Z(713), { site: 'site', k: 'dx', w: 4, h: 4.4, y: Y.g }); C.exit('epv', X(1886), Z(1143), { site: 'site', k: 'dx', w: 2.6, h: 3.6, y: Y.g });
C.exit('gk', X(2070), Z(1060), { site: 'site', k: 'mod', w: 3, h: 2.8, y: .2 }); C.exit('grm', X(2250), C.R.grm.b[3], { site: 'site', k: 'mod', w: 2, h: 2.6, y: .2 }); C.exit('nac', X(320), Z(829), { site: 'site', k: 'mod', w: 2.6, h: 2.6, y: .2 });
for (const x of [2015, 2035, 2105, 2125]) C.win(X(x), Z(1060), 1, 2, 2.6, 'wing'); for (const z of [960, 990, 1020]) C.win(X(2140), Z(z), 1, 2.6, 2.6, 'wing'); for (const x of [262, 285, 355, 378]) C.win(X(x), Z(829), 1.1, 2, 2, 'wing'); { const r = C.R.grm; r.E.forEach((e, i) => { if (Math.abs(e.d[1]) > .3 || e.d[0] > 0) C.win((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, .8, 2.6, 2.8, 'wing'); }); }
// ---------- 正面窗 ----------
export const BAYW = []; for (let p = 617; p < 1090; p += 41.5) BAYW.push(X(p)); for (let p = 1363; p < 1835; p += 41.5) BAYW.push(X(p));
for (const x of BAYW) for (const s of [-1, 1]) { C.win(x + s * 1.15, 0, 3.8, 1.7, 3.9, 'win'); C.win(x + s * 1.15, 0, 11, 1.7, 3.6, 'win'); C.win(x + s * 1.15, 0, 17.6, 1.4, 2.6, 'win'); }
for (const x of [-10.5, -4, 4, 10.5]) C.win(x, Z(1184), 18, 2, 2.8, 'win'); for (const p of [540, 1886]) for (const s of [-1, 1]) if (p < 600) C.win(X(p) + s * 1.6, Z(1143), 3.8, 1.7, 3.9, 'win');
C.link();
