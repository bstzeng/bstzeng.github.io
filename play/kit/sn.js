// 會掉下去的蛇：格子規則（遊戲與關卡產生器共用）。s＝{b:[[x,y]…頭在前], a:蘋果陣列, z:0進行 1過關 -1死}
export const D4 = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
export function parse(rows) { const L = { w: rows[0].length, h: rows.length, W: rows, p: null }, s = { b: [], a: [], z: 0 }, B = {}; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === "o") s.a.push([x, y]); else if (c === "P") L.p = [x, y]; else if (/[1-9]/.test(c)) B[c] = [x, y]; })); for (let i = 1; B[i]; i++) s.b.push(B[i]); return [L, s]; }
const wl = (L, x, y) => L.W[y]?.[x] === "#", sp = (L, x, y) => L.W[y]?.[x] === "^";
export function step(L, s, d) {
  const [hx, hy] = s.b[0], [dx, dy] = D4[d], x = hx + dx, y = hy + dy; if (wl(L, x, y) || sp(L, x, y)) return null;
  const e = s.a.findIndex((a) => a[0] === x && a[1] === y), n = s.b.length; for (let i = 0; i < n - (e < 0 ? 1 : 0); i++) if (s.b[i][0] === x && s.b[i][1] === y) return null;
  const b = [[x, y], ...s.b.slice(0, e < 0 ? -1 : undefined).map((q) => [...q])], a = e < 0 ? s.a : s.a.filter((_, i) => i !== e), r = { b, a, z: 0, f: 0, eat: e >= 0 };
  const win = () => !a.length && b[0][0] === L.p[0] && b[0][1] === L.p[1];
  for (;;) { if (win()) { r.z = 1; return r; } if (b.some(([X, Y]) => wl(L, X, Y + 1) || a.some((q) => q[0] === X && q[1] === Y + 1))) return r; if (b.some(([X, Y]) => sp(L, X, Y + 1))) { r.z = -1; r.sp = 1; return r; } for (const q of b) q[1]++; r.f++; if (b.every((q) => q[1] > L.h + 1)) { r.z = -1; return r; } }
}
export const key = (s) => s.b.map((q) => q[0] + "," + q[1]).join(";") + "|" + s.a.map((q) => q[0] + "," + q[1]).join(";");
export function solve(L, s0, max = 60000) { const M = new Map([[key(s0), null]]), Q = [s0]; for (let i = 0; i < Q.length; i++) { const s = Q[i], ks = key(s); if (Q.length > max) return null; for (const d of "urld") { const n = step(L, s, d); if (!n || n.z < 0) continue; const k = key(n); if (M.has(k)) continue; M.set(k, [ks, d]); if (n.z === 1) { let o = "", c = k; while (M.get(c)) { o = M.get(c)[1] + o; c = M.get(c)[0]; } return { o, n: Q.length }; } Q.push(n); } } return { o: null, n: Q.length }; }
