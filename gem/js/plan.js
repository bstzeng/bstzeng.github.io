import { Cells } from '../../lib/tour/cells.js'; import { STY, KINDS, furnish } from './rooms.js'; import { fi, Y, RZ, RH, ST, BT, SX, FP, PO } from './dim.js';
// 平面：依建築師公開的主展廳平面圖、量體模型與完工照片推定（館方沒有公開完整平面）
export const C = new Cells({ styles: STY, kinds: KINDS, furnish, th: .2 });
const mk = (y, h, lv, z) => (id, p, st, kind, o = {}) => C.room(id, { ...(Array.isArray(p[0]) ? { P: p } : { r: p }), y, h, lv, z, st, kind, ...o }), F = (z0, z1, x) => [[fi(z0), z0], [x, z0], [x, z1], [fi(z1), z1]];
const H = mk(0, 26.4, 0, 'H'), N = mk(0, 6, 0, 'N'), G = mk(0, 7, 0, 'G0'), M = mk(20, 10, 2, 'M'), Q = mk(20, 8, 2, 'T'), U = mk(7, 8, 1, 'N'), B = mk(20, 6, 2, 'B');
// ---------- 大廳與大階梯 ----------
H('hall', F(-22, 40, SX), 'hall', 'hall', { ceil: 0, t: .4, lvs: [0, 1], amb: 0xb0aaa0, none: [3] }); H('st', [-16, -118, 16, -22], 'stair', 'stair', { h: 33, ceil: 0, t: .3, lvs: [0, 1, 2], amb: 0xaca296 });
M('win', [-16, -140, 16, -118], 'stair', 'win', { h: 13, ceil: 0, t: .3, amb: 0xb4b0a8 });
// ---------- 主展廳 1–12：三條主題帶 × 四個時代 ----------
const bx = (z, i) => -25 + (fi(z) + 25) * i / 3; for (let r = 0; r < 4; r++) for (let b = 0; b < 3; b++) { const z0 = RZ[r], z1 = RZ[r + 1]; M('g' + (r * 3 + b + 1), [[bx(z0, b + 1), z0], [bx(z0, b), z0], [bx(z1, b), z1], [bx(z1, b + 1), z1]], 'gal', 'gal', { h: RH[r], ceil: 0, i: r * 3 + b + 1, row: r, band: b }); }
M('gl0', [-25, -140, -16, -117], 'gal', 'gl0', { h: 6 }); [[-117, -96], [-96, -75], [-75, -54], [-54, -33]].forEach(([a, b], i) => M('c' + (i + 1), [-25, a, -16, b], 'cave', 'cave', { h: 5, i: i + 1 }));
M('gx', [-25, -33, -16, -28], 'gal', 'gx', { h: 5, quiet: 1 }); M('bal', F(-28, -22, -16), 'gal', 'bal', { h: 6 }); M('brg', [-16, -28, 16, -22], 'whi', 'brg', { h: 4, none: [0, 2] }); Q('tbal', [16, -28, SX, -22], 'tut', 'tbal', { h: 4.6 });
// ---------- 圖坦卡門展廳 ----------
for (let i = 0; i < 4; i++) { Q('ta' + (i + 1), [16, RZ[i], 39, RZ[i + 1]], 'tut', 'tut', { i: i + 1 }); Q('tb' + (i + 1), [39, RZ[i], SX, RZ[i + 1]], 'tut', 'tut', { i: 8 - i }); }
// ---------- 地面層：兒童博物館、特展廳 ----------
G('ka', [-48, -50, -16, -22], 'kid', 'kid', { i: 0 }); G('kb', F(-50, -22, -48), 'kid', 'kid', { i: 1 }); G('kc', [-48, -78, -16, -50], 'kid', 'kid', { i: 2 }); G('kd', F(-78, -50, -48), 'kid', 'kid', { i: 3 }); G('art', [-48, -98, -16, -78], 'whi', 'art');
[[16, -50, 39, -22], [39, -50, SX, -22], [16, -78, 39, -50], [39, -78, SX, -50]].forEach((r, i) => G('te' + (i + 1), r, 'tmp', 'tmp', { i })); G('lab', [16, -98, 48, -78], 'whi', 'lab'); G('wc0', [48, -98, SX, -78], 'wc', 'wc', { h: 3.4, quiet: 1 });
// ---------- 西北側：商店、餐飲、會議中心 ----------
N('shA', F(40, 54, -30), 'shop', 'shop', { i: 0 }); N('caf', [-30, 40, -8, 54], 'shop', 'cafe'); N('pas', [-8, 40, 4, 54], 'dark', 'pas', { quiet: 1 }); N('shB', [4, 40, 30, 54], 'shop', 'shop', { i: 1 }); N('foo', [30, 40, SX, 54], 'shop', 'food');
N('cor', F(54, 62, 50), 'dark', 'cor'); N('sN0', [50, 54, SX, 62], 'whi', 'stl', { h: 6.8, quiet: 1 }); U('sN1', [50, 54, SX, 62], 'whi', 'stl', { quiet: 1 }); U('rsA', [[fi(40), 40], [-8, 40], [-8, 62], [fi(62), 62]], 'shop', 'rest'); U('rsB', [[-8, 40], [SX, 40], [SX, 54], [50, 54], [50, 62], [-8, 62]], 'shop', 'lounge');
N('aud', [-24, 62, 24, 100], 'aud', 'aud', { h: 13, lvs: [0, 1] }); N('se1', [24, 62, 43, 80], 'conf', 'sem', { i: 0 }); N('se2', [43, 62, SX, 80], 'conf', 'sem', { i: 1 }); N('mt1', [24, 80, 43, 100], 'conf', 'meet', { i: 0 }); N('mt2', [43, 80, SX, 100], 'conf', 'meet', { i: 1 }); N('t3d', F(62, 84, -24), 'aud', 't3d', { h: 7 }); N('prs', F(84, 100, -24), 'conf', 'press'); N('clo', F(100, 112, SX), 'whi', 'clo', { h: 13, ceil: 0, t: .3 });
// ---------- 古夫太陽船博物館 ----------
B('bl', [BT.x0 - 14, -110, BT.x0, -86], 'whi', 'bl'); B('b1', [BT.x0, BT.zm, BT.x1, BT.z1], 'boat', 'b1', { h: 15, ceil: 0, lvs: [2] }); B('b2', [BT.x0, BT.z0, BT.x1, BT.zm], 'boat', 'b2', { h: 13, ceil: 0, lvs: [2] });
// ---------- 門 ----------
const O = (a, b, o) => C.door(a, b, { k: 'open', w: 4, h: 4.6, ...o }), D = (a, b, o) => C.door(a, b, { k: 'mod', w: 2.6, h: 3, ...o });
C.door('hall', 'st', { k: 'huge', w: 31.4, h: 26 }); C.door('st', 'win', { k: 'huge', w: 31.4, h: 12.4, y: 20 }); O('win', 'gl0', { at: -129, w: 7, h: 5 }); O('win', 'ta1', { at: -129, w: 7, h: 5 }); O('gl0', 'g1', { at: -128, w: 8, h: 5 });
for (let r = 0; r < 4; r++) for (let b = 0; b < 2; b++) O('g' + (r * 3 + b + 1), 'g' + (r * 3 + b + 2), { u: r % 2 ? .3 : .68, w: 6, h: 5.4 }); for (let r = 0; r < 3; r++) for (let b = 0; b < 3; b++) O('g' + (r * 3 + b + 1), 'g' + (r * 3 + b + 4), { u: .5, w: 7, h: 5.4 });
[['c1', 'g4'], ['c2', 'g4'], ['c3', 'g7'], ['c4', 'g10']].forEach(([c, g], i) => D(c, g, { at: [-106, -90, -64, -44][i], w: 2.4 })); D('gx', 'g10', { w: 2.6 }); D('gx', 'bal', { w: 5 }); for (const g of ['g10', 'g11', 'g12']) O(g, 'bal', { w: 5, h: 4.4 }); D('bal', 'brg', { w: 3.4 }); D('brg', 'tbal', { w: 3.4 });
for (let i = 1; i < 4; i++) for (const s of 'ab') O('t' + s + i, 't' + s + (i + 1), { u: s == 'a' ? .35 : .65, w: 4.4, h: 4 }); for (const i of [1, 4]) O('ta' + i, 'tb' + i, { at: i == 1 ? -129 : -40, w: 4.4, h: 4 }); O('ta4', 'tbal', { w: 3.6, h: 3.6 }); O('tb4', 'tbal', { w: 3.6, h: 3.6 });
C.door('hall', 'bal', { k: 'glaz', w: 44, h: 4.6, y: 20.4, nw: 1 }); C.door('hall', 'tbal', { k: 'glaz', w: 40, h: 3.4, y: 20.4, nw: 1 });
O('hall', 'ka', { at: -38, w: 7, h: 5 }); O('ka', 'kb', { at: -36, w: 5 }); O('ka', 'kc', { at: -32, w: 5 }); O('kb', 'kd', { at: -62, w: 5 }); O('kc', 'kd', { at: -64, w: 5 }); D('kc', 'art', { at: -32, w: 3 }); O('hall', 'te1', { at: 28, w: 6, h: 5 }); O('te1', 'te2', { at: -36, w: 5 }); O('te1', 'te3', { at: 28, w: 5 }); O('te2', 'te4', { at: 50, w: 5 }); O('te3', 'te4', { at: -64, w: 5 }); D('te3', 'lab', { at: 28, w: 3 }); D('te4', 'wc0', { at: 55, w: 1.6, h: 2.4 });
for (const [a, w, u] of [['shA', 12, .5], ['caf', 12, .5], ['shB', 14, .5], ['foo', 16, .5]]) C.door('hall', a, { k: 'shopF', w, h: 4.4, u }); C.door('hall', 'pas', { k: 'open', w: 9, h: 4.8 }); O('pas', 'cor', { w: 9 }); D('shA', 'cor', { w: 2.4 }); D('caf', 'cor', { w: 2.4 }); D('shB', 'cor', { w: 2.4 }); D('foo', 'cor', { w: 2.4, at: 38 }); D('cor', 'sN0', { w: 3, at: 60.4 }); D('sN1', 'rsB', { at: 51.2, w: 1.8 }); O('rsA', 'rsB', { w: 6 });
C.door('hall', 'rsA', { k: 'glaz', w: 40, h: 6, y: 7.6, nw: 1 }); C.door('hall', 'rsB', { k: 'glaz', w: 60, h: 6, y: 7.6, nw: 1 }); D('cor', 'aud', { at: -20.6, w: 3 }); D('cor', 'aud', { at: 20.6, w: 3 }); D('cor', 't3d', { at: -34, w: 3 }); D('cor', 'se1', { at: 34, w: 2.4 }); D('se1', 'se2', { at: 77, w: 2 }); D('se1', 'mt1', { at: 28, w: 2 }); D('se2', 'mt2', { at: 58, w: 2 }); D('mt1', 'clo', { at: 34, w: 2.2 }); D('mt2', 'clo', { at: 52, w: 2.2 }); D('prs', 'clo', { w: 2.2 }); D('t3d', 'prs', { w: 2 }); for (const x of [-20.6, 20.6]) D('aud', 'clo', { at: x, w: 3 });
O('bl', 'b1', { at: -90, w: 5 }); O('bl', 'b2', { at: -104, w: 5 }); O('b1', 'b2', { at: 152, w: 6, h: 5 });
// ---------- 樓梯 ----------
{ const fl = [], ld = [], w = ST.x1 - ST.x0, x = (ST.x0 + ST.x1) / 2; let z = ST.z0; for (let i = 0; i < ST.n; i++) { fl.push({ x, z, d: 3, w, run: ST.run, y0: i * 2.5, y1: (i + 1) * 2.5 }); z -= ST.run; if (i < ST.n - 1) { ld.push([ST.x0, z - ST.ld, ST.x1, z, (i + 1) * 2.5]); z -= ST.ld; } } ld.push([-16, -118, 16, z, 20]); C.R.st.F.push({ fl, ld, r: .156, solid: 1 }); }
C.uturn('sN0', 'sN1', [50, 54, SX, 62], 'x0', 1, { aw: 2, ld: 2.2 });
// 會堂：階梯座位往下
C.R.aud.F.push({ fl: [-20.6, 0, 20.6].map(x => ({ x, z: 72, d: 3, w: 2.6, run: 8, y0: 0, y1: 0.001 })).slice(0, 0) });
// 太陽船館：環繞船身的高架步道
{ const y = 23.4, z = BT.z1 - 2.6; C.R.b1.F.push({ fl: [{ x: BT.x0 + 3, z, d: 0, w: 2.2, run: 8, y0: 20, y1: y }, { x: BT.x1 - 3, z, d: 2, w: 2.2, run: 8, y0: 20, y1: y }], ld: [[BT.x0 + 11, z - 1.1, BT.x1 - 11, z + 1.1, y]] }); }
// ---------- 對外 ----------
{ const p = FP(PO, -3.4); C.exit('hall', p[0], p[1], { site: 'site', k: 'none', w: 27, h: 9, y: 0 }); } C.exit('hall', SX, 26, { site: 'site', k: 'big', w: 14, h: 14, y: 0 }); C.exit('clo', 11, 112, { site: 'site', k: 'mod', w: 6, h: 4, y: 0 }); C.exit('win', -10.5, -140, { site: 'site', k: 'mod', w: 3, h: 3, y: 20 }); C.exit('bl', BT.x0 - 14, -98, { site: 'site', k: 'mod', w: 5, h: 3.4, y: 20 });
for (const b of [0, 1, 2]) { const a = bx(-140, b), c = bx(-140, b + 1); C.win((a + c) / 2, -140, 20.3, a - c - 2.4, 10.6, 'gwin', { dep: .5 }); } C.win(2.4, -140, 20.3, 24, 12, 'gwin', { dep: .5 }); C.win(-10.5, -140, 23.6, 4, 8.7, 'gwin', { dep: .5 });
for (const x of [-26, 36]) C.win(x, 112, .6, x < 0 ? 18 : 40, 11, 'gwin', { dep: .3 }); C.win(11, 112, 4.8, 8, 6.8, 'gwin', { dep: .3 });
C.link(); C.R.hall.w = C.R.st.w = 1; for (const [i, u] of [[3, 3], [1, 93]]) C.R.st.O[i].push({ u, a: [i == 3 ? -16 : 16, -25], w: 5.9, h: 4, y: 20, k: 'none', g: 0, o: {} }); export { bx };
