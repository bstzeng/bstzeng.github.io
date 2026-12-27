import { Cells } from '../../lib/tour/cells.js'; import { STY, KINDS, furnish } from './rooms.js'; import { Y, HX, HN, HS, CX, GN, GS, LX, WX, WN, WS, T0, T1, TS, FR, LS, W2, W3, OV } from './dim.js';
// 平面：依建築師整建圖面換算；同一位置各樓層重複
export const C = new Cells({ styles: STY, kinds: KINDS, furnish, th: .2 });
const mk = (y, h, lv, z) => (id, r, st, kind, n, o = {}) => C.room(id, { r, y, h, lv, z, st, kind, n0: n, ...o }), F = { 1: mk(0, 4.2, 1, 'A'), 2: mk(Y.f2, 4.5, 2, 'B'), 3: mk(Y.f3, 4.6, 3, 'C') }, B = mk(Y.b, 5.3, 0, 'D'), U = mk(Y.f4, 4.1, 4, 'E');
const m = (s, [a, b, c, d]) => s < 0 ? [-c, b, -a, d] : [a, b, c, d]; // 東西對稱
for (const f of [1, 2, 3]) { const R = F[f], k = f, D = (a, b, x, z, o = {}) => C.door(a + k, b + k, { at: x ?? z, k: 'open', w: 2.4, h: 3, ...o });
  R('h' + k, [-HX, HN, HX, HS], 'hall', 'hall', 0, f > 1 ? { ceil: f == 3 ? 0 : undefined } : {}); R('c' + k, [-6, -19.4, CX, HN], 'core', 'core'); R('wc' + k, [-CX, -19.4, -6, HN], 'wc', 'wc');
  R('v' + k, [-CX, HS, CX, f == 1 ? GS : FR], f == 3 ? 'gal' : 'hall', 'v' + k);
  for (const s of [-1, 1]) { const e = s < 0 ? 'w' : 'e'; R('n' + e + k, m(s, [CX, GN, HX, HN]), 'gal', 'g'); R('m' + e + k, m(s, [HX, -21.8, LX, -4.4]), 'gal', 'g'); R('l' + e + k, m(s, [HX, -4.4, LX, WS]), 'lnk', 'lnk'); R('s' + e + k, m(s, [CX, HS, HX, GS]), 'gal', 'g'); R('i' + e + k, m(s, [LX, WN, 52, WS]), 'gal', 'g'); R('o' + e + k, m(s, [52, WN, WX, WS]), 'gal', 'g');
    D('h', 'n' + e, s * 20, null); D('h', 's' + e, s * 16.6, null); D('h', 'l' + e, null, 10, { w: 2.8 }); D('n' + e, 'm' + e, null, -17); D('m' + e, 'l' + e, s * 29.6, null); D('l' + e, 's' + e, null, 18); D('l' + e, 'i' + e, null, 14); D('i' + e, 'o' + e, null, 13); }
  D('h', 'v', 0, null, { w: f == 1 ? 12 : 8, h: 3.6, k: 'wide' }); D('h', 'c', -2, null, { w: 3 }); D('wc', 'c', null, -13.6, { w: 1.4, h: 2.4 }); }
// ---------- 一樓 ----------
F[1]('lob', [-HX, GS, HX, LS], 'lob', 'lob'); C.door('v1', 'lob', { at: 0, w: 18, h: 3.7, k: 'wide' }); C.door('v1', 'sw1', { at: 20, w: 2.4, h: 3, k: 'open' }); C.door('v1', 'se1', { at: 20, w: 2.4, h: 3, k: 'open' });
F[1]('sky', [-6.9, LS, 6.9, 57], 'lob', 'sky', 0, { ceil: 0, h: 4.3 }); C.door('lob', 'sky', { at: 0, w: 12.6, h: 3.7, k: 'wide' });
for (const s of [-1, 1]) { const e = s < 0 ? 'w' : 'e'; F[1]('q' + e, m(s, [HX, WS, T0, LS]), 'srv', 'q' + e); F[1]('t' + e + 1, m(s, [T0, WS, T1, 50]), s < 0 ? 'thr' : 'gal', s < 0 ? 'thr' : 'g'); C.door('q' + e, 'lob', { at: 36, w: 4, h: 3, k: 'open' }); C.door('q' + e, 'l' + e + 1, { at: s * 31, w: 2.4, h: 3, k: 'open' }); C.door('q' + e, 't' + e + 1, { at: 40, w: 2.4, h: 3, k: 'open' });
  C.exit('lob', s * 15, LS, { site: 'site', w: 4, h: 3, k: 'glzD' }); for (const x of [9.6, 20.6, 24.4]) C.win(s * x, LS, .3, 3.2, 3.2, 'glz', { dep: .3 }); for (let i = 0; i < 4; i++) C.win(s * (30 + i * 3.9), LS, .3, 3.2, 3.2, 'glz', { dep: .3 }); for (const z of [47.8, 51.4, 55]) C.win(s * 6.9, z, .5, 3, 2.6, 'glz', { dep: .2 }); C.win(s * 3.4, 57, .5, 5.6, 2.6, 'glz', { dep: .2 }); }
// ---------- 二、三樓的塔樓 ----------
for (const s of [-1, 1]) { const e = s < 0 ? 'w' : 'e'; F[2]('a' + e + 2, m(s, [T0, WS, T1, 38]), 'gal', 'g'); F[2]('t' + e + 2, m(s, [T0, 38, T1, TS]), s < 0 ? 'thr' : 'gal', s < 0 ? 'thr' : 'g'); C.door('o' + e + 2, 'a' + e + 2, { at: s * 57, w: 2.4, h: 3, k: 'open' }); C.door('a' + e + 2, 't' + e + 2, { at: s * 57, w: 2.4, h: 3, k: 'open' }); if (s > 0) C.win(s * 54, TS, 4.9, 1.8, 2.9, 'lat', { dep: .3 });
  F[3]('a' + e + 3, m(s, [50, WS, 58.5, 33.3]), 'lnk', 'cor'); F[3]('t' + e + 3, m(s, [48, 33.3, 60, 44.8]), 'tea', 'rest', 0, { h: 5.2 }); C.door('o' + e + 3, 'a' + e + 3, { at: s * 55.4, w: 2.2, h: 3, k: 'open' }); C.door('a' + e + 3, 't' + e + 3, { at: s * 54.2, w: 3, h: 3, k: 'open' }); for (const q of [-4, 0, 4]) C.win(s * 54 + q * .92, 44.8, 9.9, 3.1, 3, 'lat', { dep: .2 }); for (const x of [48, 60]) for (const z of [36.6, 41.4]) C.win(s * x, z, 9.9, 3.4, 3, 'lat', { dep: .2 }); for (const z of [26, 30]) C.win(s * 50, z, 9.9, 2.6, 2.8, 'lat', { dep: .2 });
  C.win(s * 19.6, GS, 9.4, 1.9, 3.1, 'lat', { dep: .3 }); C.door('o' + e + 1, 't' + e + 1, { at: s * 57, w: 2.4, h: 3, k: 'open' }); }
C.exit('v2', 0, FR, { site: 'site', w: 3.2, h: 3.5, k: 'arch' });
// ---------- 四樓三希堂 ----------
U('p4', [-10.6, -9.5, 10.6, 11.3], 'sxt', 'sxt'); U('c4', [-6, -19.4, CX, -9.5], 'core', 'core'); C.door('p4', 'c4', { at: -3, w: 2, h: 2.6, k: 'open' }); C.exit('p4', 0, 11.3, { site: 'site', w: 2.8, h: 2.8, k: 'lats' }); for (const x of [4.7, 8.2]) for (const s of [-1, 1]) C.win(s * x, 11.3, 16.7, 2.6, 2.6, 'lat', { dep: .2 }); for (const s of [-1, 1]) for (const z of [-6.8, -2.6, 1.6, 5.8]) C.win(s * 10.6, z + 1.6, 16.7, 3, 2.6, 'lat', { dep: .2 });
// ---------- 地下一樓 ----------
B('b0', [-21, 38.3, 21, 62.7], 'b1', 'b0'); B('bwc', [-12, 31, 12, 38.3], 'wc', 'wc'); B('bcf', [21, 38.8, 41.7, 62.7], 'caf', 'bcf'); B('bsh', [41.7, 50, 68, 62.7], 'shp', 'bsh'); B('bcr', [-41.7, 44.9, -21, 52.7], 'b1', 'bcr'); B('aud', [-41.7, 22, -28.3, 44.9], 'aud', 'aud'); B('bw1', [-41.7, 52.7, -21, 62.7], 'shp', 'bw1'); B('bw2', [-63, 50, -41.7, 62.7], 'srv', 'bw2');
C.door('b0', 'bwc', { at: 0, w: 2.4, h: 2.6, k: 'open' }); C.door('b0', 'bcf', { at: 50, w: 6, h: 3.4, k: 'wide' }); C.door('bcf', 'bsh', { at: 56, w: 4, h: 3, k: 'open' }); C.door('b0', 'bcr', { at: 48.8, w: 5, h: 3.4, k: 'wide' }); C.door('bcr', 'aud', { at: -35, w: 2.4, h: 2.8, k: 'wdr' }); C.door('bcr', 'bw1', { at: -31, w: 4, h: 3, k: 'open' }); C.door('bw1', 'bw2', { at: 57.6, w: 2, h: 2.6, k: 'wdr' });
for (const s of [-1, 1]) { C.exit('b0', s * 7, 62.7, { site: 'site', w: 4, h: 3, k: 'glzD' }); for (const x of [1, 12.6, 17.2]) if (x > 1 || s > 0) C.win(x > 1 ? s * x : 0, 62.7, -5.6, 4, 3.2, 'glz', { dep: .3 }); } for (const x of [26, 31.6, 37.2, 46, 52, 58, 64, -26, -32, -37.6, -47, -53, -59]) C.win(x, 62.7, -4.8, 2.6, 2.2, 'glz', { dep: .3 });
// ---------- 樓梯 ----------
C.steps('h1', 'h2', { fl: [{ x: 0, z: 7, d: 3, w: 9, run: 9.6, y0: 0, y1: Y.f2 }], hole: W2, rl: [[[-12.4, -2.6], [-12.4, 7]], [[12.4, -2.6], [12.4, 7]], [[-12.4, 7], [12.4, 7]], [[-9.0, -2.6], [-4.55, -2.6]], [[4.55, -2.6], [9.0, -2.6]]], mid: [0, 2.2, 2.2], r: .165 });
C.steps('h2', 'h3', { fl: [-1, 1].map(s => ({ x: s * 10.75, z: -2.5, d: 1, w: 3, run: 9.3, y0: Y.f2, y1: Y.f3 })), hole: W3, rl: [[[-12.8, -7.9], [12.8, -7.9]], [[-12.8, -7.9], [-12.8, 6.8]], [[12.8, -7.9], [12.8, 6.8]], [[-9.1, 6.8], [9.1, 6.8]]], mid: [10.75, 2, 6.8], r: .165 });
for (const [a, b] of [['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4']]) C.uturn(a, b, [2.6, -19.4, CX, HN], 'x0', 0, { aw: 3.7, ld: 1.5 });
for (const f of [1, 2]) for (const s of [-1, 1]) { const e = s < 0 ? 'w' : 'e'; C.uturn('l' + e + f, 'l' + e + (f + 1), m(s, [HX, -4.4, LX, 6]), 'z1', s < 0 ? 0 : 1, { aw: 5.6, ld: 1.5 }); }
C.steps('b0', 'sky', { fl: [-1, 1].map(s => ({ x: s * 4.9, z: 56.4, d: 3, w: 2, run: 9.4, y0: Y.b, y1: 0 })), hole: [-6.1, 47, 6.1, 56.6], rl: [[[-3.7, 47], [-3.7, 47.02]]], mid: [4.9, 51.6, -3], r: .17 });
{ const R = C.R.sky, H = R.FH.pop(), Q = C.R.b0.CH.pop(); void H; void Q; for (const s of [-1, 1]) { const h = s < 0 ? [-6.1, 47, -3.7, 56.6] : [3.7, 47, 6.1, 56.6]; R.FH.push(h); C.R.b0.CH.push({ h, y: 0 }); (R.RL ||= []).push({ rl: [[[s * 3.7, 47], [s * 3.7, 56.6]]] }); } }
// 兩側採光天井：二、三樓開口
for (const f of [2, 3]) for (const s of [-1, 1]) { const h = OV(s); C.R['h' + f].FH.push(h); C.R['h' + (f - 1)].CH.push({ h, y: C.R['h' + f].y }); }
C.link();
for (const f of [2, 3]) C.R['h' + f].OV = 1;
