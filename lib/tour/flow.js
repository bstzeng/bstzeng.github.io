// 通行檢查：在艙室裡擺東西或架梯子之前，先確定所有門與梯口仍然互通
import { inside } from './bld.js';
const S = .14, edgeD = (P, x, z) => { let m = 1e9; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); m = Math.min(m, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z)); } return m; };
const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1];
// 梯子在這一層佔掉的範圍與踏上去的位置
const boxOf = (x0, z0, x1, z1) => [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)];
export const ladBox = (s, up) => { const dx = DX[s.d], dz = DZ[s.d], w = s.w / 2 + .1, X1 = s.x + dx * s.run, Z1 = s.z + dz * s.run, k = up ? .1 : 0, a = [s.x + dx * s.run * k, s.z + dz * s.run * k], p = up ? [X1 + dx * .5, Z1 + dz * .5] : [s.x - dx * .5, s.z - dz * .5]; return { b: boxOf(a[0] - Math.abs(dz) * w, a[1] - Math.abs(dx) * w, X1 + Math.abs(dz) * w, Z1 + Math.abs(dx) * w), p }; };
export class Flow {
  constructor(r) { const [x0, z0, x1, z1] = r.b; this.r = r; this.x0 = x0; this.z0 = z0; const nx = this.nx = Math.max(1, Math.ceil((x1 - x0) / S)), nz = this.nz = Math.max(1, Math.ceil((z1 - z0) / S)), t = (r.t ?? .05) + .01; this.E = new Float32Array(nx * nz); const rc = r.P.length == 4 && r.P.every((p, i) => { const q = r.P[(i + 1) % 4]; return Math.abs((p[0] - q[0]) * (p[1] - q[1])) < 1e-6; }); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + .5) * S, z = z0 + (j + .5) * S; this.E[j * nx + i] = (rc ? Math.min(x - x0, x1 - x, z - z0, z1 - z) : inside(r.P, x, z) ? edgeD(r.P, x, z) : -1) - t; } this.T = []; this.L = []; this.n = new Uint8Array(nx * nz); this.q = new Int32Array(nx * nz); this.v = new Int32Array(nx * nz); this.g = 0;
    for (const d of r.D) { if (d.y > r.y + .8 || d.win || d.o?.nw || d.k == 'win' || d.k == 'elv') continue; const e = r.E[d.e].d; this.T.push([d.a[0] - e[1] * .5, d.a[1] + e[0] * .5]); }
    for (const f of r.F) for (const s of f.fl) this.lad(ladBox(s, 0)); for (const f of r.UF || []) this.lad(ladBox(f, 1)); if (!r.UF) for (const h of r.FH) this.hole(h);
    if (r.at?.auto) this.T.push([r.at[0], r.at[1]]); this.C = .36; this.base = this.count(); if (this.base > 1) { const b = this.base; this.C = .27; this.base = this.count(); if (this.base >= b) { this.C = .36; this.base = b; } } this.count(); this.lost0 = this.lost; }
  hole(h) { const b = [h[0] - .06, h[1] - .06, h[2] + .06, h[3] + .06]; this.put(b); }
  lad(l) { this.put(l.b); this.T.push(l.p); }
  each(b, m, f) { const { nx, nz, x0, z0 } = this; for (let j = Math.max(0, Math.floor((b[1] - m - z0) / S)); j <= Math.min(nz - 1, (b[3] + m - z0) / S); j++) for (let i = Math.max(0, Math.floor((b[0] - m - x0) / S)); i <= Math.min(nx - 1, (b[2] + m - x0) / S); i++) { const x = x0 + (i + .5) * S, z = z0 + (j + .5) * S; if (x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m) f(j * nx + i); } }
  put(b) { this.L.push(b); }
  // 終點之間分成幾塊（到不了的終點各算一塊）
  count(add) { const { nx, nz, E, n, q, v, C, T } = this; n.fill(0); for (let i = 0; i < n.length; i++) if (E[i] < C - .1) n[i] = 1; for (const b of this.L) this.each(b, C, i => n[i] = 1); if (add) this.each(add, C, i => n[i] = 1); const g0 = this.gs = this.g; let k = 0, vis = 0, fr = 0; for (const [x, z] of T) { const ci = Math.floor((x - this.x0) / S), cj = Math.floor((z - this.z0) / S); let s = -1; for (let r = 0; r <= 1 && s < 0; r++) for (let j = cj - r; j <= cj + r && s < 0; j++) for (let i = ci - r; i <= ci + r; i++) if (i >= 0 && j >= 0 && i < nx && j < nz && !n[j * nx + i]) { s = j * nx + i; break; } k++; if (s < 0) continue; if (v[s] > g0) { k--; continue; } const id = ++this.g; let h = 0, t = 0; q[t++] = s; v[s] = id; while (h < t) { const c = q[h++], x = c % nx; for (const [ok, w] of [[x > 0, c - 1], [x < nx - 1, c + 1], [c >= nx, c - nx], [c < nx * (nz - 1), c + nx]]) if (ok && !n[w] && v[w] <= g0) { v[w] = id; q[t++] = w; } } vis += t; } for (let i = 0; i < n.length; i++) if (!n[i]) fr++; this.lost = fr - vis; this.fr = fr; return k; }
  // 這一點站得住、也走得到
  free(x, z) { if (this.fv !== this.g) { this.count(); this.fv = this.g; } const i = Math.floor((x - this.x0) / S), j = Math.floor((z - this.z0) / S); if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) return false; const c = j * this.nx + i; return !this.n[c] && this.v[c] > this.gs; }
  ok(b) { return this.T.length < 1 || this.count(b) <= this.base && this.lost <= Math.max(this.lost0 + 6, this.fr * .06); }
  okLad(l) { this.T.push(l.p); const t = this.count(l.b); this.T.pop(); return t <= this.base && this.lost <= Math.max(this.lost0 + 20, this.fr * .12); }
}
export const flow = r => r.flow_ ||= new Flow(r);
