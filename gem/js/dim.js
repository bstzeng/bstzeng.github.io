// 座標：−z 朝向吉薩金字塔（實際約東南南），−x 為正面石牆與前庭，原點在大廳與大階梯之間的中軸
const D = [-.2843, -.9587], N = [-.9587, .2843], A = [-40, 112]; export const FL = 302;
export const Fs = z => (112 - z) / .9587, fac = z => -40 - .2966 * (112 - z), fi = z => fac(z) + 3.4;
// 正面石牆的局部座標：s 由西北端往金字塔方向，d 向外
export const FP = (s, d = 0) => [A[0] + D[0] * s + N[0] * d, A[1] + D[1] * s + N[1] * d], FA = Math.atan2(-D[1], D[0]), Ht = s => 24 + 14 * s / FL, FN = N;
export const Y = { g: 0, up: 7, m: 20 }, RZ = [-140, -112, -84, -56, -28], RH = [12.6, 11.6, 10.6, 9.6], PO = Fs(4), GAP = 172, PY2 = 214, PY1 = 56, OB = FP(150, 118), HR = z => 24 + 14 * (112 - z) / 290;
// 大階梯：八段，每段升 2.5 公尺
export const ST = { z0: -28, run: 7.2, ld: 4, rise: 2.5, n: 8, x0: -15.4, x1: 6.2 }; ST.z1 = ST.z0 - ST.n * ST.run - (ST.n - 1) * ST.ld;
export const sy = z => { let y = 0, q = ST.z0; for (let i = 0; i < ST.n; i++) { if (z >= q) return y; if (z > q - ST.run) return y + Math.ceil((q - z) / ST.run * 16 - .001) / 16 * ST.rise; y += ST.rise; q -= ST.run + ST.ld; } return 20; };
export const BT = { x0: 106, x1: 162, z0: -122, zm: -98, z1: -76 }, SX = 62;
