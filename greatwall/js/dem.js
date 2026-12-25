// 地形：公開衛星高程烘成 10 公尺網格（近）與 150 公尺網格（遠），沿牆與房屋再修平
export const hy = Math.hypot, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
export const rnd = (i, j = 0, k = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(rnd(i, j), rnd(i + 1, j), a), mix(rnd(i, j + 1), rnd(i + 1, j + 1), a), b); };
export const G = 5; // 修平後的網格
export class Dem {
  constructor(J, buf) { const v = new DataView(buf), [x0, z0, nx, nz, g] = J.near; this.J = J; this.x0 = x0; this.z0 = z0; this.nx = nx; this.nz = nz; this.g = g; this.x1 = x0 + (nx - 1) * g; this.z1 = z0 + (nz - 1) * g; const D = this.D = new Float32Array(nx * nz), I = new Int32Array(nx * nz); let o = 2; const b0 = v.getInt16(0, true); for (let r = 0; r < nz; r++) for (let c = 0; c < nx; c++) { const k = r * nx + c, p = c ? I[k - 1] : r ? I[k - nx] : b0; I[k] = p + v.getInt8(o++); D[k] = I[k] * .1; } o += o % 2; const [fx, fz, mx, mz, fg] = J.far; this.f = { x0: fx, z0: fz, nx: mx, nz: mz, g: fg }; const E = this.E = new Float32Array(mx * mz); for (let i = 0; i < E.length; i++, o += 2) E[i] = v.getInt16(o, true); this.y0 = J.y0; this.mods = []; this.walls = []; this.NX = Math.round((this.x1 - x0) / G) + 1; this.NZ = Math.round((this.z1 - z0) / G) + 1; this.F = null; this.edge = 160; this.lift = 0; }
  // 遠景：雙線性
  far(x, z) { const f = this.f, u = cl((x - f.x0) / f.g, 0, f.nx - 1.001), v = cl((z - f.z0) / f.g, 0, f.nz - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * f.nx + i, E = this.E; return mix(mix(E[k], E[k + 1], a), mix(E[k + f.nx], E[k + f.nx + 1], a), b); }
  // 近景：二次 B 樣條，表面平順
  raw(x, z) { const { nx, nz, g, D } = this, u = cl((x - this.x0) / g, .5, nx - 1.5), v = cl((z - this.z0) / g, .5, nz - 1.5), i = Math.round(u), j = Math.round(v), a = u - i, b = v - j, A = [.5 * (.5 - a) * (.5 - a), .75 - a * a, .5 * (.5 + a) * (.5 + a)], B = [.5 * (.5 - b) * (.5 - b), .75 - b * b, .5 * (.5 + b) * (.5 + b)]; let h = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) h += D[cl(j + q, 0, nz - 1) * nx + cl(i + p, 0, nx - 1)] * A[p + 1] * B[q + 1]; const e = Math.min(x - this.x0, this.x1 - x, z - this.z0, this.z1 - z); return e < this.edge ? mix(this.far(x, z), h, sm(0, this.edge, e)) : h; }
  inN(x, z) { return x > this.x0 && x < this.x1 && z > this.z0 && z < this.z1; }
  // 修平：mods 是 f(x,z,h)→h
  calc(x, z) { let h = this.raw(x, z); for (const m of this.mods) h = m(x, z, h); return h; }
  node(i, j) { const k = j * this.NX + i, F = this.F ||= new Float32Array(this.NX * this.NZ).fill(NaN); let v = F[k]; if (v !== v) v = F[k] = this.calc(this.x0 + i * G, this.z0 + j * G); return v; }
  // 腳下高度，與畫面的三角網一致
  H(x, z) { if (!this.inN(x, z)) return this.far(x, z); const u = cl((x - this.x0) / G, 0, this.NX - 1.001), v = cl((z - this.z0) / G, 0, this.NZ - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, A = this.node(i, j), B = this.node(i + 1, j), C = this.node(i, j + 1), D = this.node(i + 1, j + 1); return a + b <= 1 ? A + (B - A) * a + (C - A) * b : D + (C - D) * (1 - a) + (B - D) * (1 - b); }
  slope(x, z, e = 6) { return hy(this.H(x + e, z) - this.H(x - e, z), this.H(x, z + e) - this.H(x, z - e)) / (2 * e); }
}
export const RU = { k: 1 }; // 殘損程度：現在 1、明代 0
