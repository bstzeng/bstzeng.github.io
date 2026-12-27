// 座標：官方平面圖 3.24 像素＝1 公尺；原點在閱覽室圓心，+z 朝南（大羅素街），+x 朝東
export const X = p => (p - 738.3) / 3.24, Z = p => (p - 630) / 3.24, Rg = (a, b, c, d) => [X(a), Z(b), X(c), Z(d)], Pg = (...L) => L.map(([a, b]) => [X(a), Z(b)]);
// 樓層高度：-1 蒙塔古街入口、0 地面層、1 北館一樓、3 上層、4、5
export const Y = { b: -6.6, m: -4.6, g: 0, n1: 4.8, u: 10.6, n4: 15.6, n5: 20.6 };
// 大中庭
export const CT = { x0: X(621.6), x1: X(855.3), z0: Z(482.8), z1: Z(783.2), h: 18.4 }, RR = 21.2, RO = 22.7;
// 鼓座外的橢圓（樓梯外緣）：phi=0 朝南，逆時針往東
export const EA = 26.7, EB = 35, EC = -6, ell = p => [EA * Math.sin(p), EC + EB * Math.cos(p)], inn = (p, r = RO) => { const [x, z] = ell(p), l = Math.hypot(x, z); return [x / l * r, z / l * r]; };
export const DG = Math.PI / 180, P0 = 9 * DG, P1 = 23 * DG, PT = 112 * DG;
// 環形階梯：四段、每段 16 階，中間三個平台。回傳 [phi0, phi1, y]
export const SECT = (() => { const L = [], n = 64, N = 200, arc = [0]; const a = P1 - 6 * DG, b = PT; let p = ell(a); for (let i = 1; i <= N; i++) { const q = ell(a + (b - a) * i / N); arc.push(arc[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; } const len = arc[N], ld = 1.8, tr = (len - ld * 3) / n; const at = s => { let i = 0; while (i < N && arc[i + 1] < s) i++; return a + (b - a) * (i + (s - arc[i]) / ((arc[i + 1] - arc[i]) || 1)) / N; }; let s = 0; for (let k = 0; k < n; k++) { const e = tr + (k % 16 == 15 && k < n - 1 ? ld : 0); L.push([at(s), at(s + e), 10.6 * (k + 1) / n]); s += e; } return L; })();
export const ph = (x, z) => Math.atan2(x / EA, (z - EC) / EB), stY = (x, z) => { const p = Math.abs(ph(x, z)); if (p < SECT[0][0]) return 0; for (const [a, b, y] of SECT) if (p < b) return y; return 10.6; };
// 中庭屋頂：由鼓座圓環到矩形四邊
export const roofY = t => 19.6 + 5.2 * (1 - t) + 3.2 * Math.sin(Math.PI * Math.min(1, t * 1.02));
export const roofP = (a, t) => { const c = Math.cos(a), s = Math.sin(a), R = Math.min((s > 0 ? CT.x1 : -CT.x0) / Math.max(1e-6, Math.abs(s)), (c > 0 ? CT.z1 : -CT.z0) / Math.max(1e-6, Math.abs(c))), r0 = 22.4, r = r0 + (R - r0) * t; return [s * r, roofY(t) - (R - 36 > 0 ? 0 : 0), c * r]; };
export const FZ = Z(861), CZ = Z(873.5), FG = -1.65;
