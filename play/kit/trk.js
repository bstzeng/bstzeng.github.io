/** 3D 封閉賽道：控制點 → 等距取樣中心線（位置、切線、右向、上向、曲率），可建路面、路緣、置物 */
import { THREE } from "./kit3d.js";
export class Track {
  constructor(P, { w = 8, n = 600, bank = 0, twist } = {}) {
    const C = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)), true, "centripetal"); C.arcLengthDivisions = 1200; this.n = n; this.w = w; this.L = C.getLength(); this.p = C.getSpacedPoints(n).slice(0, n); this.t = []; this.r = []; this.u = []; this.k = []; const Y = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < n; i++) { const a = this.p[(i + n - 2) % n], b = this.p[(i + 2) % n]; this.t.push(b.clone().sub(a).normalize()); }
    for (let i = 0; i < n; i++) { const a = this.t[(i + n - 5) % n], b = this.t[(i + 5) % n]; this.k.push(-(a.z * b.x - a.x * b.z) / (10 * this.L / n)); }
    const S = this.k.map((_, i) => { let s = 0; for (let j = -10; j <= 10; j++) s += this.k[(i + j + n) % n]; return s / 21; }); this.k = S;
    for (let i = 0; i < n; i++) { const r = this.t[i].clone().cross(Y).normalize(); const A = S[i] * bank + (twist ? twist(i / n) : 0); r.applyAxisAngle(this.t[i], A); this.r.push(r); this.u.push(r.clone().cross(this.t[i]).normalize()); }
  }
  /** s 公尺、x 橫向 → 位置寫入 out；回傳索引小數 */
  at(s, x, h, out) { const f = ((s / this.L % 1) + 1) % 1 * this.n, i = Math.floor(f) % this.n, j = (i + 1) % this.n, k = f - Math.floor(f); out.copy(this.p[i]).lerp(this.p[j], k); const r = this.r[i], q = this.r[j], u = this.u[i], v = this.u[j]; out.x += (r.x + (q.x - r.x) * k) * x + (u.x + (v.x - u.x) * k) * h; out.y += (r.y + (q.y - r.y) * k) * x + (u.y + (v.y - u.y) * k) * h; out.z += (r.z + (q.z - r.z) * k) * x + (u.z + (v.z - u.z) * k) * h; return i; }
  i(s) { return Math.floor(((s / this.L % 1) + 1) % 1 * this.n) % this.n; }
  cur(s) { return this.k[this.i(s)]; }
  /** 物件朝向：前方＝切線 */
  face(o, s, yaw = 0, roll = 0) { const i = this.i(s), f = ((s / this.L % 1) + 1) % 1 * this.n - i, j = (i + 1) % this.n, z = this._z ||= new THREE.Vector3(), y = this._y ||= new THREE.Vector3(), x = this._x ||= new THREE.Vector3(), m = this._m ||= new THREE.Matrix4(); z.copy(this.t[i]).lerp(this.t[j], f).negate().normalize(); y.copy(this.u[i]).lerp(this.u[j], f).normalize(); x.crossVectors(y, z).normalize(); m.makeBasis(x, y, z); o.quaternion.setFromRotationMatrix(m); if (yaw) o.rotateY(yaw); if (roll) o.rotateZ(roll); }
  /** 兩側橫向位置 a..b、高度 h 的帶狀網格；rep=貼圖縱向重複；col(i) 可上頂點色 */
  strip(a, b, h, mat, { rep = 60, col, hb = h } = {}) { const n = this.n, P = [], U = [], I = [], C = [], v = new THREE.Vector3(); for (let i = 0; i <= n; i++) { const q = i % n; for (const [x, y, u] of [[a, h, 0], [b, hb, 1]]) { v.copy(this.p[q]).addScaledVector(this.r[q], x).addScaledVector(this.u[q], y); P.push(v.x, v.y, v.z); U.push(u, i / n * rep); if (col) { const k = col(i); C.push(k.r, k.g, k.b); } } if (i < n) { const o = i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); G.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); if (col) G.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); G.setIndex(I); G.computeVertexNormals(); const M = new THREE.Mesh(G, mat); M.receiveShadow = true; M.frustumCulled = false; return M; }
  /** 小地圖路徑 [[x,y]…]，縮放到 0..1 */
  map(m = 90) { const A = Array.from({ length: m }, (_, i) => this.p[Math.floor(i / m * this.n)]), xs = A.map((p) => p.x), zs = A.map((p) => p.z), x0 = Math.min(...xs), z0 = Math.min(...zs), s = Math.max(Math.max(...xs) - x0, Math.max(...zs) - z0); this.mo = [x0, z0, s, (Math.max(...xs) - x0) / s, (Math.max(...zs) - z0) / s]; return A.map((p) => [(p.x - x0) / s, (p.z - z0) / s]); }
}
