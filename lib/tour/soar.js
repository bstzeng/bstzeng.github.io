// 戶外飛行區：高樓的空拍、魔法學院的掃帚共用。solid(x,y,z,r) 回傳是否撞到，H(x,z) 是地面高度。路徑座標沿用 [x, z, y]
export class Soar {
  constructor(id, big, solid, o = {}) { this.id = id; this.fly = this.air = true; this.big = big; this.solid = solid; this.H = o.H || (() => 0); this.R = o.R || 1; this.kv = o.kv || 1; this.reach = o.reach || 160; }
  build() { } *steps() { } get g() { return 1; }
  free(x, y, z, r = this.R) { const b = this.big; if (x < b[0] || x > b[3] || y > b[4] || z < b[2] || z > b[5]) return false; return y - r >= this.H(x, z) && !this.solid(x, y, z, r); }
  ray(x, y, z, dx, dy, dz, m = 60, st = .6) { let s = 0; while (s < m && this.free(x + dx * (s + st), y + dy * (s + st), z + dz * (s + st), Math.min(this.R, .8))) s += st; return s; }
  see(a, b) { const d = [0, 1, 2].map(i => b[i] - a[i]), l = Math.hypot(...d) || 1; return this.ray(...a, d[0] / l, d[1] / l, d[2] / l, l, 1) >= l - 1.05; }
  near() { return 1; }
  // 直飛；被擋住就先升高、平飛、再下降
  path(a, b) { const A = [a[0], a[2], a[1]], B = [b[0], b[2], b[1]], out = P => P.map(p => [p[0], p[2], p[1]]); if (this.see(A, B)) return out([A, B]); for (let h = Math.max(A[1], B[1]) + 4; h < this.big[4] - 1; h += 8) { const U = [A[0], h, A[2]], V = [B[0], h, B[2]]; if (!this.see(A, U)) return null; if (this.see(U, B)) return out([A, U, B]); if (this.see(U, V) && this.see(V, B)) return out([A, U, V, B]); } return null; }
}
// 方塊障礙物的格狀索引：add([x0,z0,x1,z1,y0,y1])
export class Boxes {
  constructor(s = 40) { this.s = s; this.m = new Map(); }
  add(b) { const s = this.s; for (let i = Math.floor(b[0] / s); i <= Math.floor(b[2] / s); i++) for (let j = Math.floor(b[1] / s); j <= Math.floor(b[3] / s); j++) { const k = i * 10007 + j; let a = this.m.get(k); if (!a) this.m.set(k, a = []); a.push(b); } }
  hit(x, y, z, r = 1) { const s = this.s; for (let i = Math.floor((x - r) / s); i <= Math.floor((x + r) / s); i++) for (let j = Math.floor((z - r) / s); j <= Math.floor((z + r) / s); j++) { const a = this.m.get(i * 10007 + j); if (a) for (const b of a) if (x + r > b[0] && x - r < b[2] && z + r > b[1] && z - r < b[3] && y + r > b[4] && y - r < b[5]) return true; } return false; }
}
