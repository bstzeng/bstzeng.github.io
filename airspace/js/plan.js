import { Cells } from '../../lib/tour/cells.js'; import { ST, KINDS, furnish } from './rooms.js'; import { A, N, GN, SN, OV, SS, GS, S, Y, RB, PL, SK, ngon } from './dim.js';
// 三層樓：一樓、二樓、地下層。牆的位置照館方樓層圖；沒有標出的小隔間是推定
export const C = new Cells({ styles: ST, kinds: KINDS, furnish, th: .16 });
const mk = (y, h, lv, z) => (id, p, st, kind, o = {}) => C.room(id, { ...(Array.isArray(p[0]) ? { P: p } : { r: p }), y, h, lv, z, st, kind, ...o });
const G = mk(Y.g, 7.8, 1, '1'), F = mk(Y.f2, 7.6, 2, '2'), L = mk(Y.l, 4, 0, 'L'), M = (A[3] + A[4]) / 2; void M;
const at3 = { h: Y.at, ceil: 0, lvs: [1, 2] };
// ---------- 一樓北排 ----------
G('g103', [A[0], N, A[1], SN], 'fly', 'g103'); G('g102', [A[1], GN, A[2], OV], 'atr', 'g102', at3); G('shp', [A[2], N, A[3], SN], 'shop', 'shp', { h: 6 });
G('g100', [A[3], GN, A[4], OV], 'atr', 'g100', at3); G('imx', [A[4], N, A[5], SN], 'cine', 'imx', { h: 16.4, lvs: [1, 2] }); G('g114', [A[5], GN, A[6], OV], 'atr', 'g114', at3); G('g113', [A[6], N, A[7], SN], 'cosm', 'g113');
// ---------- 脊廊 ----------
G('w1', [A[0] + 3.3, SN, -80, SS], 'atr', 'wend', at3); G('w2', [-80, SN, A[1], SS], 'hall', 'cor', { h: 7.9 });
G('spA', [A[1], OV, A[2], SS], 'hall', 'cor', { h: 7.9 }); G('spB', [A[2], SN, A[3], SS], 'hall', 'esc', { h: 7.9, s: -1 }); G('spC', [A[3], OV, A[4], SS], 'hall', 'wel', { h: 7.9 }); G('spD', [A[4], SN, A[5], SS], 'hall', 'esc', { h: 7.9, s: 1 }); G('spE', [A[5], OV, A[6], SS], 'hall', 'cor', { h: 7.9 });
G('e2', [A[6], SN, 80, SS], 'hall', 'cor', { h: 7.9 }); G('e1', [80, SN, A[7] - 3.3, SS], 'atr', 'eend', at3);
// ---------- 一樓南排 ----------
const uP = (a, b, [p, q], z, bay) => [[a, SS], [p, SS], [p, z], [q, z], [q, SS], [b, SS], [b, GS], ...(bay ? [[(a + b) / 2 + 11, GS], [(a + b) / 2 + 11, S], [(a + b) / 2 - 11, S], [(a + b) / 2 - 11, GS]] : []), [a, GS]];
G('g105', [A[0], SS, A[1], S], 'lab', 'g105'); G('g106', uP(A[1], A[2], RB.w, RB.z), 'wall', 'g106'); G('rA', [RB.w[0], SS, RB.w[1], RB.z], 'wc', 'wc', { h: 3.4, quiet: 1 });
G('g107', [A[2], SS, A[3], S], 'wri', 'g107'); G('mS', [A[3], SS, A[4], GS], 'hall', 'mS', { h: 7.9 }); G('g109', [A[4], SS, A[5], S], 'fut', 'g109');
G('g110', uP(A[5], A[6], RB.e, RB.z), 'how', 'g110'); G('rB', [RB.e[0], SS, RB.e[1], RB.z], 'wc', 'wc', { h: 3.4, quiet: 1 }); G('g111', [A[6], SS, A[7], S], 'home', 'g111');
G('ves', [[-12.4, GN], [-12.4, -35], [-10.4, -39.4], [-6.2, -42.6], [6.2, -42.6], [10.4, -39.4], [12.4, -35], [12.4, GN]], 'ves', 'ves', { h: 7, ceil: 0 }); G('veS', [-10, GS, 9.8, 33.4], 'ves', 'veS', { h: 5 });
// ---------- 二樓 ----------
F('g203', [A[0], N, A[1], SN], 'spd', 'g203'); F('j747', [-50.2, -6.6, A[2], -1.6], 'jet', 'j747', { h: 3.4, t: .1 });
C.room('plan', { P: ngon(PL[0], PL[1], PL[2], 24), y: Y.f2, h: 11.4, lv: 2, z: '2', st: 'cine', kind: 'plan', ceil: 0 }); F('plL', [A[2], PL[1] + PL[2] + .02, A[3], SN], 'dark', 'plL', { h: 5 });
F('g213', [A[6], N, A[7], SN], 'mil', 'g213');
F('u2', [-80, SN, A[1], SS], 'hall', 'ov', { h: 9.4, s: 'w' }); F('ovA', [A[1], OV, A[2], SS], 'hall', 'ov', { h: 9.4, s: 'n' }); F('upB', [A[2], SN, A[3], SS], 'hall', 'ov', { h: 9.4 }); F('ovC', [A[3], OV, A[4], SS], 'hall', 'ov', { h: 9.4, s: 'n' }); F('upD', [A[4], SN, A[5], SS], 'hall', 'ov', { h: 9.4 }); F('ovE', [A[5], OV, A[6], SS], 'hall', 'ov', { h: 9.4, s: 'n' }); F('v2', [A[6], SN, 80, SS], 'hall', 'ov', { h: 9.4, s: 'e' });
F('skb', [[A[5], -6.2], [44.7, -6.2], [44.7, SK[1] + SK[2] + .02], [48.3, SK[1] + SK[2] + .02], [48.3, -2.8], [A[5], -2.8]], 'jet', 'skb', { h: 8, ceil: 0, quiet: 1 }); C.room('sky', { P: ngon(SK[0], SK[1], SK[2], 16), y: Y.f2, h: 5.6, t: .08, lv: 2, z: '2', st: 'skyl', kind: 'sky' });
F('g205', [A[0], SS, A[1], S], 'plnt', 'g205'); F('g206', uP(A[1], A[2], [-67, -45.6], RB.z, 1), 'moon', 'g206', { h: 9 }); F('rC', [-67, SS, -45.6, RB.z], 'wc', 'wc', { h: 3.4, quiet: 1 });
F('g207', [A[2], SS, A[3], S], 'conn', 'g207'); F('g208', [[A[3], SS], [A[4], SS], [A[4], GS], [11, GS], [11, S], [-11, S], [-11, GS], [A[3], GS]], 'pion', 'g208', { h: 9 }); F('g209', [A[4], SS, A[5], S], 'ww1', 'g209');
F('g210', uP(A[5], A[6], [45.6, 67], RB.z, 1), 'ww2', 'g210', { h: 9 }); F('rD', [45.6, SS, 67, RB.z], 'wc', 'wc', { h: 3.4, quiet: 1 }); F('g211', [A[6], SS, A[7], S], 'art', 'g211', { h: 9 });
// ---------- 地下層 ----------
L('lst', [-58.4, -11.1, A[2], 6], 'shop', 'lst'); L('caf', [[-36.9, -11.1], [9, -11.1], [12.7, -7.4], [12.7, 6], [-36.9, 6]], 'cafe', 'caf', { h: 4.4 }); L('fam', [14.7, -11.1, 31.4, 6], 'care', 'fam'); L('lco', [-58.4, 6, 31.4, 13.8], 'hall', 'lco'); L('lwc', [-20, 13.8, -2, 21], 'wc', 'wc', { quiet: 1 }); L('sch', [4, 13.8, 26, 23], 'lab', 'sch');
{ const r = C.R.skb; r.none = r.E.map((e, i) => { const m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]; return Math.abs(m[0] - A[5]) < .1 || m[1] < -10 ? -1 : i; }).filter(i => i >= 0); }
// ---------- 門 ----------
const O = (a, b, o) => C.door(a, b, { k: 'open', w: 5, h: 4.6, ...o }), D = (a, b, o) => C.door(a, b, { k: 'mod', w: 1.8, h: 2.6, ...o }), J = (a, b, o) => C.door(a, b, { k: 'bare', full: 1, h: 20, ...o }), RL = (a, b, o) => C.door(a, b, { k: 'rail', full: 1, h: 20, y: Y.f2, nw: 1, ...o });
for (const [a, b] of [['w1', 'w2'], ['w2', 'spA'], ['spA', 'spB'], ['spB', 'spC'], ['spC', 'spD'], ['spD', 'spE'], ['spE', 'e2'], ['e2', 'e1'], ['g102', 'spA'], ['g100', 'spC'], ['g114', 'spE'], ['spC', 'mS']]) J(a, b); for (const [a, b] of [['w2', 'g102'], ['g102', 'spB'], ['spB', 'g100'], ['g100', 'spD'], ['spD', 'g114'], ['g114', 'e2']]) J(a, b, { h: 7.7 });
O('w2', 'g103', { at: -76.4, sg: 'A0' }); O('g102', 'g103', { at: -18, w: 3.4, sg: 'A0' }); O('spB', 'shp', { at: -28, w: 9, h: 4, sg: 'A2' }); O('g102', 'shp', { at: -14, w: 3, h: 3.6, sg: 'A2' }); O('spD', 'imx', { at: 18.3, w: 3.4, h: 3.4, sg: 'A4' }); O('e2', 'g113', { at: 76.4, sg: 'A6' }); O('g114', 'g113', { at: -12, w: 3.4, sg: 'A6' });
O('w2', 'g105', { at: -76.4, sg: 'A7' }); O('spA', 'g106', { at: -69.5, w: 4.2, sg: 'A8' }); O('spA', 'g106', { at: -43, w: 4.4, sg: 'A8' }); D('spA', 'rA', { at: -61 }); D('spA', 'rA', { at: -51.6 }); O('spB', 'g107', { at: -28, w: 6, sg: 'A9' }); O('spD', 'g109', { at: 28, w: 6, sg: 'A10' }); O('spE', 'g110', { at: 43, w: 4.4, sg: 'A11' }); O('spE', 'g110', { at: 69.5, w: 4.2, sg: 'A11' }); D('spE', 'rB', { at: 51.6 }); D('spE', 'rB', { at: 61 }); O('e2', 'g111', { at: 76.4, sg: 'A12' });
O('g105', 'g106', { at: 22, w: 3, h: 3.4 }); O('g110', 'g111', { at: 22, w: 3, h: 3.4 }); O('g106', 'g107', { at: 24, w: 3, h: 3.4 }); O('g109', 'g110', { at: 24, w: 3, h: 3.4 });
for (const x of [-5.6, 5.6]) C.door('g100', 'ves', { k: 'gls', w: 5, h: 3.2, at: x, sg: 'A13' }); for (const x of [-5, 5]) C.door('mS', 'veS', { k: 'gls', w: 4.6, h: 3, at: x, sg: 'A14' });
// 二樓
for (const [a, b] of [['u2', 'ovA'], ['ovA', 'upB'], ['upB', 'ovC'], ['ovC', 'upD'], ['upD', 'ovE'], ['ovE', 'v2']]) J(a, b); for (const [a, b] of [['w1', 'u2'], ['g100', 'ovC'], ['g114', 'ovE'], ['e1', 'v2']]) RL(a, b); C.door('g102', 'ovA', { k: 'bare', w: 2.3, h: 9, at: -70.7, y: Y.f2 }); C.door('g102', 'ovA', { k: 'rail', w: 28.8, h: 20, at: -54.9, y: Y.f2, nw: 1 });
for (const [a, b, z] of [['u2', 'g102', -3.6], ['g100', 'upB', -3.4], ['g100', 'upD', -3.4], ['v2', 'g114', -3.6]]) C.door(a, b, { k: 'rail', w: 7.6, h: 20, at: z, y: Y.f2, nw: 1 });
D('j747', 'upB', { at: -4.1, w: 1.9, h: 2.4 }); C.door('upD', 'skb', { k: 'bare', w: 3.1, h: 6, at: -4.5 }); C.door('skb', 'sky', { k: 'mod', w: 1.1, h: 2.2, gap: 1 }); 
O('u2', 'g203', { at: -76.4, sg: 'B0' }); O('upB', 'plL', { at: -28, w: 6, h: 3.6, sg: 'B1' }); C.door('plL', 'plan', { k: 'bare', w: 2.6, h: 2.6, gap: 1.6 }); D('upD', 'imx', { at: 30, w: 3, h: 2.8, sg: 'A4' }); O('v2', 'g213', { at: 76.4, sg: 'B2' });
O('u2', 'g205', { at: -76.4, sg: 'B3' }); O('ovA', 'g206', { at: -69.5, w: 4.2, sg: 'B4' }); O('ovA', 'g206', { at: -43, w: 4.4, sg: 'B4' }); D('ovA', 'rC', { at: -61 }); D('ovA', 'rC', { at: -51.6 }); O('upB', 'g207', { at: -28, w: 7, sg: 'B5' }); C.door('ovC', 'g208', { k: 'pil3', w: 30.4, h: 7, sg: 'B6' }); O('upD', 'g209', { at: 28, w: 7, sg: 'B7' }); O('ovE', 'g210', { at: 43, w: 4.4, sg: 'B8' }); O('ovE', 'g210', { at: 69.5, w: 4.2, sg: 'B8' }); D('ovE', 'rD', { at: 51.6 }); D('ovE', 'rD', { at: 61 }); O('v2', 'g211', { at: 76.4, sg: 'B9' });
O('g205', 'g206', { at: 24, w: 3, h: 3.4 }); O('g210', 'g211', { at: 24, w: 3, h: 3.4 }); O('g207', 'g208', { at: 22, w: 3, h: 3.4 }); O('g208', 'g209', { at: 22, w: 3, h: 3.4 });
// 地下層
O('lco', 'lst', { at: -49, w: 6, h: 3, sg: 'A2' }); O('lco', 'caf', { at: -24, w: 8, h: 3.2, sg: 'B10' }); O('lco', 'caf', { at: 4, w: 8, h: 3.2, sg: 'B10' }); D('lst', 'caf', { gap: 4, at: 0, w: 3 }); D('lco', 'fam', { at: 22, w: 2.4, sg: 'B12' }); D('lco', 'lwc', { at: -16 }); D('lco', 'lwc', { at: -6 }); O('lco', 'sch', { at: 20, w: 3.4, h: 3 });
// ---------- 樓梯與手扶梯 ----------
for (const s of [-1, 1]) { const x0 = s * 19.4, x1 = s * 34.4, a = Math.min(x0, x1) - .1, b = Math.max(x0, x1) + .1; C.steps(s < 0 ? 'spB' : 'spD', s < 0 ? 'upB' : 'upD', { fl: [-1.95, .15].map(z => ({ x: x0, z: z - .15, d: s < 0 ? 2 : 0, w: 1.5, run: 15, y0: 0, y1: Y.f2 })), hole: [a, -3.1, b, 1], rl: [[[a, -3.1], [b, -3.1]], [[a, 1], [b, 1]], [[s < 0 ? b : a, -3.1], [s < 0 ? b : a, 1]]], mid: [s * 27, -1, 4.2], es: 1 }); }
C.steps('lco', 'mS', { fl: [{ x: 5.6, z: 9.45, d: 2, w: 1.5, run: 11, y0: Y.l, y1: 0 }, { x: 5.6, z: 11.35, d: 2, w: 1.5, run: 11, y0: Y.l, y1: 0 }], hole: [-5.5, 8.5, 5.6, 12.3], rl: [[[-5.5, 8.5], [5.6, 8.5]], [[-5.5, 12.3], [5.6, 12.3]], [[5.6, 8.5], [5.6, 12.3]]], mid: [0, 10.4, -3], es: 1 });
C.R.g102.F.push({ fl: [{ x: -70.7, z: -9.9, d: 1, w: 2, run: 10.9, y0: 0, y1: Y.f2 }] });
// 巨幕影院：座位斜坡兩側走道，上端接二樓
export const IM = { x0: 19.7, z0: -25.4, z1: -10.2 }; C.R.imx.F.push({ fl: [{ x: 21.2, z: IM.z0, d: 1, w: 1.5, run: IM.z1 - IM.z0, y0: 0, y1: Y.f2 }, { x: 39, z: IM.z0, d: 1, w: 1.5, run: IM.z1 - IM.z0, y0: 0, y1: Y.f2 }], ld: [[IM.x0, IM.z1, A[5] - .16, SN + .16, Y.f2]] });
// 前進月球、飛行原理、藝術中心的夾層
const mz = (id, k, fl, r) => C.R[id].F.push({ fl: fl.map(f => ({ w: 1.7, y0: C.R[id].y, y1: C.R[id].y + k, ...f })), ld: r.map(q => [...q, C.R[id].y + k]), mz: 1 });
mz('g206', 4, [{ x: -41.4, z: 26.8, d: 2, run: 7.4 }, { x: -67.4, z: 26.8, d: 0, run: 7.4 }], [[-60, 25.4, -48.8, 28.2], [-60, 20, -56.6, 25.4], [-52.2, 20, -48.8, 25.4]]); mz('g110', 3.8, [{ x: 41.6, z: 21, d: 0, run: 7 }, { x: 69.6, z: 25, d: 2, run: 7 }], [[48.6, 19.6, 62.6, 26.4]]); mz('g211', 4.4, [{ x: 82.6, z: 9.4, d: 1, run: 8.4 }], [[81.4, 17.8, 96.5, 34]]);
// ---------- 對外出入口與大片玻璃 ----------
for (const x of [-3.1, 3.1]) C.exit('ves', x, -42.6, { site: 'site', k: 'gls', w: 4.4, h: 3 }); for (const x of [-5, 5]) C.exit('veS', x, 33.4, { site: 'site', k: 'gls', w: 4, h: 3 });
for (const [a, b] of [[A[1], A[2]], [A[3], A[4]], [A[5], A[6]]]) C.win((a + b) / 2, GN, a == A[3] ? 7.2 : .15, 30.8, a == A[3] ? 10.6 : 17.7, 'curt', { not: ['ves'] }); for (const x of [A[0] + 3.3, A[7] - 3.3]) C.win(x, 0, .15, 14.4, 17.7, 'curt'); for (const x of [-56.2, 56.2]) C.win(x, S, Y.f2 + .6, 20.6, 7.6, 'curt'); C.win(0, S, Y.f2 + .6, 20.6, 7.6, 'curt'); C.win(-56.2, GS, .6, 27, 6.4, 'curt', { not: ['g206'] }); C.win(56.2, GS, .6, 27, 6.4, 'curt', { not: ['g210'] });
{ const r = C.R.ves; r.E.forEach((e, i) => { if (Math.abs(e.a[1] - GN) < .1 && Math.abs(e.b[1] - GN) < .1) return; const ex = r.O[i].length; void ex; C.win((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, r.O[i].length ? 3.4 : .1, e.l - .2, r.O[i].length ? 3.5 : 6.8, 'curt', { not: ['g100'] }); }); C.win(-10, 31, .1, 4.4, 4.8, 'curt'); C.win(9.8, 31, .1, 4.4, 4.8, 'curt'); }
C.link(); for (const r of C.L) r.xw = r.O.some(o => o.some(q => q.k == 'curt' || q.k == 'gls' && !q.to)) ? 1 : 0;
