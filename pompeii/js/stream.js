import { K, Geo } from '../../lib/tour/kx.js';
// 分塊串流：每塊一個工作 {k,x,z,R,e(0 現在/1 西元 79/無 共用),fn,sh,far}；離得近的先做，走遠就收起來
export class Lazy {
  constructor(o) { this.J = []; this.o = o; this.cur = null; this.last = [1e9, 0, 0, -1]; this.lamps = []; }
  add(j) { j.M = null; j.d = 1e9; this.J.push(j); }
  after(o) { Object.assign(this, { scene: o.scene, mesh: o.mesh, LOW: o.LOW, mats: o.mats }); }
  R(j) { return j.R * (this.LOW ? .72 : 1) * (this.air ? 1.7 : 1); }
  scan(P, S) { this.last = [P.x, P.z, P.y, S.era]; this.air = P.zone == 'air' && P.y > 45; const q = this.q = []; this.lamps = []; for (const j of this.J) { const on = j.e == null || j.e == S.era, d = j.d = Math.max(0, Math.hypot(j.x - P.x, j.z - P.z) - j.r); if (on && d < this.R(j)) { if (!j.M) q.push(j); else { if (j.L.length && d < 60) this.lamps.push(...j.L); } } else if (j.M && (d > this.R(j) + 90 || !on && d > 120)) { for (const m of j.M) { this.scene.remove(m); m.geometry.dispose(); } j.M = null; j.L = null; } if (j.M) { const v = on; for (const m of j.M) m.visible = v; } } q.sort((a, b) => a.d + (a.p || 0) - b.d - (b.p || 0)); this.redo = 0; }
  begin(j) { const K1 = { g: new Geo(1 << 15), d: new Geo(1 << 11), q: new Geo(1 << 10), L: [] }; this.cur = { j, K1, it: null }; }
  step(ms) { const t = performance.now(), sv = [K.g, K.d, K.q, K.z, K.lamps, K.nav, K.low]; let did = false; do { if (!this.cur) { let j; while ((j = this.q?.shift()) && (j.M || j.e != null && j.e != this.last[3])) ; if (!j) break; this.begin(j); } const { j, K1 } = this.cur; Object.assign(K, { g: K1.g, d: K1.d, q: K1.q, z: [], lamps: K1.L, nav: 0, low: this.LOW }); did = true; if (!this.cur.it) { const r = j.fn(j.e); if (r?.next) { this.cur.it = r; } else { this.fin(); continue; } } if (this.cur.it.next().done) this.fin(); } while (performance.now() - t < ms); [K.g, K.d, K.q, K.z, K.lamps, K.nav, K.low] = sv; return did || !!this.q?.length; }
  fin() { const { j, K1 } = this.cur; this.cur = null; j.M = []; j.L = K1.L; j.n = K1.g.i / 3 + K1.d.i / 3; for (const [k, m] of [['g', this.mats.mat], ['d', this.mats.matD], ['q', this.mats.matG]]) if (K1[k].i) { const o = this.mesh(K1[k], m, j.sh !== 0 && k != 'q'); if (k == 'q') o.renderOrder = 2; o.visible = j.e == null || j.e == this.last[3]; j.M.push(o); } if (j.L.length) this.redo = 1; this.dirty = 1; }
  stream(P, ms, S) { const l = this.last; if (this.redo || Math.hypot(P.x - l[0], P.z - l[1]) > 8 || Math.abs(P.y - l[2]) > 15 || S.era != l[3]) this.scan(P, S); if (!this.cur && !this.q.length) return false; return this.step(ms); }
}
