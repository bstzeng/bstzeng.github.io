// 2D 物理：Rapier 鎖住 Z 軸與傾斜，座標 y 向下、單位自訂（約 1 = 一格）
import { RAPIER as R } from "./phys.js";
const QZ = (a) => ({ x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) });
export class P2 {
  constructor(gy = 14, step = 1 / 60) { this.w = new R.World({ x: 0, y: gy, z: 0 }); this.w.timestep = step; this.st = step; this.acc = 0; this.B = []; }
  // s: [{b:[w,h,x,y,a]} 方塊 | {c:[r,x,y]} 圓 | {h:[[x,y]…]} 凸多邊形]
  add(s, x, y, a = 0, o = {}) {
    const D = o.fix ? R.RigidBodyDesc.fixed() : o.kin ? R.RigidBodyDesc.kinematicPositionBased() : R.RigidBodyDesc.dynamic();
    D.setTranslation(x, y, 0).setRotation(QZ(a)).setLinearDamping(o.ld ?? 0).setAngularDamping(o.ad ?? 0).setCcdEnabled(!!o.ccd).setGravityScale(o.gs ?? 1);
    if (!o.fix && !o.kin) { D.enabledTranslations(true, true, false); D.enabledRotations(false, false, !o.nr); }
    const b = this.w.createRigidBody(D);
    for (const q of s) {
      let d; if (q.b) d = R.ColliderDesc.cuboid(q.b[0] / 2, q.b[1] / 2, .5).setTranslation(q.b[2] || 0, q.b[3] || 0, 0).setRotation(QZ(q.b[4] || 0)); else if (q.c) d = R.ColliderDesc.ball(q.c[0]).setTranslation(q.c[1] || 0, q.c[2] || 0, 0); else d = R.ColliderDesc.convexHull(new Float32Array(q.h.flatMap(([X, Y]) => [X, Y, .5, X, Y, -.5])));
      d.setFriction(o.fr ?? .6).setRestitution(o.re ?? 0).setDensity(o.den ?? 1); if (o.grp) d.setCollisionGroups(o.grp); if (o.sen) d.setSensor(true); this.w.createCollider(d, b);
    }
    const e = { b, s, x, y, a, o }; this.B.push(e); return e;
  }
  del(e) { const i = this.B.indexOf(e); if (i < 0) return; this.w.removeRigidBody(e.b); this.B.splice(i, 1); e.dead = 1; }
  vel(e, x, y, w) { if (x !== undefined) e.b.setLinvel({ x, y, z: 0 }, true); if (w !== undefined) e.b.setAngvel({ x: 0, y: 0, z: w }, true); }
  imp(e, x, y) { e.b.applyImpulse({ x, y, z: 0 }, true); }
  move(e, x, y, a = 0) { e.b.setNextKinematicTranslation({ x, y, z: 0 }); e.b.setNextKinematicRotation(QZ(a)); }
  v(e) { const v = e.b.linvel(); return [v.x, v.y, e.b.angvel().z]; }
  update(dt, pre) { this.acc = Math.min(this.acc + dt, this.st * 4); while (this.acc >= this.st - 1e-6) { pre?.(this.st); this.w.step(); this.acc -= this.st; } for (const e of this.B) { const p = e.b.translation(), q = e.b.rotation(); e.x = p.x; e.y = p.y; e.a = 2 * Math.atan2(q.z, q.w); } }
  free() { this.w.free(); this.B = []; }
}
