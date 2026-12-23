// Rapier 物理的薄包裝：固定步長、網格同步
import RAPIER from "../../lib/rapier.es.js";
await RAPIER.init();
export { RAPIER };
export class World {
  constructor(gy = -9.81, step = 1 / 60) { this.w = new RAPIER.World({ x: 0, y: gy, z: 0 }); this.w.timestep = step; this.step = step; this.L = []; this.ev = new RAPIER.EventQueue(true); this.acc = 0; }
  fixed(desc, x = 0, y = 0, z = 0) { const b = this.w.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, z)); const c = this.w.createCollider(desc, b); return { b, c }; }
  add(mesh, descs, o = {}) { const p = mesh.position, q = mesh.quaternion, D = o.kin ? RAPIER.RigidBodyDesc.kinematicPositionBased() : RAPIER.RigidBodyDesc.dynamic(); D.setTranslation(p.x, p.y, p.z).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }).setLinearDamping(o.ld ?? 0).setAngularDamping(o.ad ?? 0).setCcdEnabled(!!o.ccd); const b = this.w.createRigidBody(D); const cs = [descs].flat().map((d) => { if (o.density) d.setDensity(o.density); if (o.friction !== undefined) d.setFriction(o.friction); if (o.rest !== undefined) d.setRestitution(o.rest); return this.w.createCollider(d, b); }); const e = { mesh, b, cs }; this.L.push(e); return e; }
  remove(e) { this.w.removeRigidBody(e.b); this.L.splice(this.L.indexOf(e), 1); e.mesh.removeFromParent(); }
  update(dt, onHit, pre) { this.acc = Math.min(this.acc + dt, this.step * 4); while (this.acc >= this.step) { pre?.(this.step); this.w.step(this.ev); this.acc -= this.step; if (onHit) this.ev.drainContactForceEvents((e) => onHit(e)); this.ev.drainCollisionEvents(() => {}); } this.sync(); }
  sync() { for (const e of this.L) { const p = e.b.translation(), q = e.b.rotation(); e.mesh.position.set(p.x, p.y, p.z); e.mesh.quaternion.set(q.x, q.y, q.z, q.w); } }
  free() { this.w.free(); }
}
export const C = RAPIER.ColliderDesc;
export const V = (x, y, z) => ({ x, y, z });
