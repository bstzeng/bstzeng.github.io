import './layers.js'; import { T } from '../../lib/tour/kx.js'; import { Terra, cl, sm, mix, noise, hy } from '../../lib/tour/cn/terra.js';
// 座標：x 向東、z 向南，公尺。畫是由南往北看、右東左西，所以畫卷的右端在東、左端在西。
// 平面是依畫中前後左右的關係推定的示意；虹橋跨在 x=60，城門在 x=-100
const b64 = a => { let s = ''; for (const v of a) s += String.fromCharCode(v); return btoa(s); };
export const R0 = [-260, -200, 280, 140];
const spline = (P, n = 6) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const p = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]]; for (let j = 0; j < n; j++) { const t = j / n, f = k => .5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t); o.push([f(0), f(1)]); } } o.push(P.at(-1)); return o; };
// 汴河中心線 [x,z,寬]：由東南來，過虹橋後轉向北方
export const RC = [[276, 150], [250, 96], [226, 52], [196, 18], [160, -4], [120, -17], [84, -21.5], [60, -21.5], [34, -22.5], [10, -31], [-10, -52], [-24, -86], [-32, -128], [-36, -172], [-38, -212]]; const W0 = i => i < 4 ? 27 : i == 7 || i == 6 || i == 8 ? 21 : 24;
const cen = spline(RC.map((p, i) => [...p, W0(i)]).map(p => p), 6), wAt = i => { const k = i / 6, a = Math.floor(k); return mix(W0(a), W0(Math.min(RC.length - 1, a + 1)), k - a); };
export const RIV = cen; const bank = s => cen.map((p, i) => { const a = cen[Math.max(0, i - 1)], b = cen[Math.min(cen.length - 1, i + 1)], l = hy(b[0] - a[0], b[1] - a[1]), w = wAt(i) / 2; return [p[0] - (b[1] - a[1]) / l * w * s, p[1] + (b[0] - a[0]) / l * w * s]; });
export const RING = [...bank(1), ...bank(-1).reverse()];
export const MOAT = [[-84, -205], [-72, -205], [-72, 145], [-84, 145]];
// 卷首的小溪
export const CRK = [[257, -84], [262, -84], [262.6, -52], [266, -42], [279, -30], [272, -20], [252, -22], [249, -32], [257, -43], [258, -56]];
export const WY = -1.7;
const NZ = 41, zero = new Uint8Array(NZ * NZ), far = new Uint8Array(81 * 81).fill(10); for (let j = 0; j < 81; j++) for (let i = 0; i < 81; i++) { const x = (i - 40) * 110, z = (j - 40) * 110, d = Math.max(Math.abs(x) - 900, Math.abs(z) - 900, 0); far[j * 81 + i] = 10 + Math.min(20, Math.round(d / 900 * noise(i * .3, j * .3) * 8)); }
export const J = { dem: [-300, -240, NZ, NZ, 15], d: b64(zero), far: [-4400, -4400, 81, 81, 110], f: b64(far), water: [], rd: [] };
// 城牆：畫裡是長滿樹的土牆，城門才有磚臺
export const WX = -100, WLL = [[WX, -198, WX, -13], [WX, 13, WX, 138]];
// 街道（黃土）
export const RD = [[[60, 5], [58, 3], [52, 0], [40, 0], [0, 0], [-60, 0], [-92, 0]], [[-108, 0], [-168, 0], [-234, 0]], [[-168, 0], [-168, -50]], [[276, -52], [240, -48], [200, -46], [160, -44], [130, -47], [90, -48], [60, -47], [30, -47], [14, -52]], [[60, -47], [60, -36]], [[200, -46], [186, -32], [160, -26], [140, -30]], [[-14, 0], [-16, -24], [-13, -34]], [[-168, 0], [-168, 40]]]; export const dRd = (x, z) => { let d = 1e9; for (const P of RD) for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], dx = bx - ax, dz = bz - az, t = cl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); d = Math.min(d, hy(x - ax - dx * t, z - az - dz * t)); } return d; };
export const town = (x, z) => { const a = sm(42, 26, Math.abs(z + (x > 30 ? 48 : 0))) * (x > 30 && x < 176 ? 1 : 0), b = x > 24 && x < 104 ? sm(34, 22, Math.abs(z - 8)) : 0, c = x <= 30 && x > -96 ? sm(42, 28, Math.abs(z)) : 0, d = x <= -96 ? sm(74, 56, Math.abs(z)) : 0; return Math.max(a, b, c, d, sm(11, 5, dRd(x, z))); };
const mod = (x, z) => { let h = 0; const e = sm(196, 240, x) * sm(-60, -96, z) + sm(-96, -150, z) * sm(40, 90, x); h += e * (1.2 + noise(x * .02, z * .02) * 2.4); return h; };
export const farm = (x, z) => x > 90 && z < -84 || x > 190 && z < -70 || x < -90 && x > -98 ? 0 : 0;
export const L = new Terra(J, { r: R0, k: .25, wy: WY, mod, wc: 0xb4b490, water: [RING, MOAT, CRK], gates: [],
  mat: () => T.ground, tone: (x, z, h, s, n) => { const w = Math.abs(x - WX) < 12 && Math.abs(z) > 14 && h > .6, t = w ? .35 : town(x, z), g = [.5 + n * .16, .58 + n * .14, .3 + n * .12], d = [.86 + n * .1, .78 + n * .1, .64 + n * .08]; return g.map((v, i) => mix(v, d[i], t)); }, farTone: (x, z) => { const n = noise(x * .006, z * .006); return [.5 + n * .2, .56 + n * .2, .34 + n * .14]; },
  shoreMat: (x, z) => { const m = x < -66 && x > -90, n = noise(x * .07, z * .07 + 9) * .4 + .3, t = town(x, z), c = [mix(.56, .9, t), mix(.6, .82, t), mix(.38, .68, t)].map(v => Math.round(Math.min(1, v + n * .06) * 255)); const q = c[0] << 16 | c[1] << 8 | c[2]; return { top: [T.ground, q], cap: T.ground, cc: q, wall: m ? [T.brickBig, 0xb8ac98] : [T.ramm, 0xb89c74] }; } });
export const GY = L.H; export { cl, sm, mix, noise, hy };
