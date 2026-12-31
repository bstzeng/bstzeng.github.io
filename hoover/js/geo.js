// 平面的基本尺寸：圖紙座標與換算（房間與室內共用）
const PI = Math.PI, RAD = PI / 180;
export const CR = 180, CZ = 152.4, LAKE = [128, 177.4], pol = (d, r) => [r * Math.sin(d * RAD), CZ - r * Math.cos(d * RAD)];
export const sq = (d, r0, r1, h) => { const a = d * RAD, t = [Math.cos(a), Math.sin(a)], p = (r, s) => { const q = pol(d, r); return [q[0] + t[0] * s, q[1] + t[1] * s]; }; return [p(r1, -h), p(r1, h), p(r0, h), p(r0, -h)]; };
export const PHT = { evN: -28.2, evA: 9.3, wcN: -54, wcA: 36.7 };
export const LW = 195, QN = (u, v) => [-28 - v, 150 + u], AO = [27, 148], AD = [.18914, .98195], QA = (u, v) => [AO[0] + AD[0] * u + AD[1] * v, AO[1] + AD[1] * u - AD[0] * v], UN = Array.from({ length: 8 }, (_, i) => 22 + 19.5 * i), UA = [...Array.from({ length: 7 }, (_, i) => 22 + 18.5 * i), 149.5, 164.5];
export const WG = { N: { q: QN, U: UN, n: '內華達州', a: PI / 2, L: [[-143.4, 146], [-124.6, 345], [-122.6, 361], [-111, 394], [44, 642]], near: 1 }, A: { q: QA, U: UA, n: '亞利桑那州', a: 0, L: [[146.4, 140], [160, 345], [161, 361], [168, 430], [192, 604]], near: -1 } };
export const TWR = [['t1', -118, -63, 'N'], ['t2', -115.6, -7.6, 'N'], ['t3', 85, -71, 'A'], ['t4', 86, -15, 'A']];
export const VH = { N: [[-58, 386], [-46, 383.1], [-32, 440.1], [-44, 443]], A: [[100.4, 359], [113, 358.2], [117, 420.2], [104.4, 421]] };
export const SPC = { N: [-290, -250, -243, -36], A: [276, -80, 318, 100] }, SPY = 130;
export const PWR = { N: [VH.N[1], VH.N[2]], A: [VH.A[3], VH.A[0]] };
