// 樹木：可燃燒、炸倒、連根拔起，也能被修復
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3();
export const TS = { STAND: 0, DYN: 1, DOWN: 2, RET: 3 };
const CROWN = [0x3f8f3a, 0x5aa83c];
const CHAR = new THREE.Color(0x1f1a17);

export class Trees {
  constructor(RAPIER, world, scene, list, tags) {
    this.R = RAPIER; this.world = world; this.tags = tags; this.t = list;
    this.fixed = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
    const trunkG = new THREE.CylinderGeometry(.16, .26, 1, 6); trunkG.translate(0, .5, 0);
    const pine = mergeGeometries([
      new THREE.ConeGeometry(1.7, 2.6, 7).translate(0, 1.3, 0),
      new THREE.ConeGeometry(1.35, 2.2, 7).translate(0, 2.6, 0),
      new THREE.ConeGeometry(.95, 1.9, 7).translate(0, 3.8, 0),
    ]);
    const oak = mergeGeometries([
      new THREE.IcosahedronGeometry(1.7, 0).translate(0, 1.6, 0),
      new THREE.IcosahedronGeometry(1.2, 0).translate(.9, 2.3, .3),
      new THREE.IcosahedronGeometry(1.15, 0).translate(-.8, 2.1, -.5),
    ]);
    const lm = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
    this.trunk = new THREE.InstancedMesh(trunkG, lm(0xffffff), list.length);
    this.crowns = [new THREE.InstancedMesh(pine, lm(0xffffff), list.length), new THREE.InstancedMesh(oak, lm(0xffffff), list.length)];
    for (const m of [this.trunk, ...this.crowns]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
    this.crowns.forEach(m => m.count = 0);
    this.ci = list.map(t => { const m = this.crowns[t.kind]; return m.count++; });
    list.forEach((t, i) => {
      t.th = (t.kind === 0 ? 2.0 : 2.5) * t.s; t.state = TS.STAND; t.heat = 0; t.burnt = 0; t.body = null; t.cols = [];
      t.px = t.x; t.py = t.y - .1; t.pz = t.z; t.q = new THREE.Quaternion().setFromAxisAngle(_v.set(0, 1, 0), t.rot); t.oq = t.q.clone();
      t.col = new THREE.Color(CROWN[t.kind]).multiplyScalar(.85 + Math.random() * .3);
      this.makeStatic(i);
      this.write(i);
    });
    this.burning = []; this.dyn = []; this.ret = []; this.down = 0;
  }
  colliderDescs(t) {
    const R = this.R, s = t.s, out = [];
    out.push(R.ColliderDesc.cylinder(t.th / 2, .3 * s).setTranslation(0, t.th / 2, 0));
    if (!t.burnt) out.push(t.kind === 0 ? R.ColliderDesc.cone(2.2 * s, 1.5 * s).setTranslation(0, t.th + 2.1 * s, 0) : R.ColliderDesc.ball(1.8 * s).setTranslation(0, t.th + 1.7 * s, 0));
    return out;
  }
  makeStatic(i) {
    const t = this.t[i];
    for (const d of this.colliderDescs(t)) {
      const tr = d.translation; _v.set(tr.x, tr.y, tr.z).applyQuaternion(t.q);
      d.setTranslation(t.px + _v.x, t.py + _v.y, t.pz + _v.z).setRotation(t.q).setFriction(.8);
      const c = this.world.createCollider(d, this.fixed); t.cols.push(c); this.tags.set(c.handle, { k: 'tree', i });
    }
  }
  drop(i) {
    const t = this.t[i];
    for (const c of t.cols) { this.tags.delete(c.handle); this.world.removeCollider(c, false); }
    t.cols = [];
    if (t.body) { for (let k = 0; k < t.body.numColliders(); k++) this.tags.delete(t.body.collider(k).handle); this.world.removeRigidBody(t.body); t.body = null; }
  }
  write(i) {
    const t = this.t[i], s = t.s;
    _p.set(t.px, t.py, t.pz);
    _m.compose(_p, t.q, _s.set(s * (t.burnt ? .8 : 1), t.th, s * (t.burnt ? .8 : 1)));
    this.trunk.setMatrixAt(i, _m);
    const cm = this.crowns[t.kind];
    _m2.makeTranslation(0, t.th - .3 * s, 0); _m.compose(_p, t.q, _s.set(1, 1, 1)).multiply(_m2);
    _m2.makeScale(t.burnt ? 0 : s, t.burnt ? 0 : s, t.burnt ? 0 : s); _m.multiply(_m2);
    cm.setMatrixAt(this.ci[i], _m);
    _c.set(0x7a5232); if (t.burnt || t.heat > 0) _c.lerp(CHAR, t.burnt ? .85 : .4);
    this.trunk.setColorAt(i, _c);
    _c.copy(t.col); if (t.heat > 0) _c.lerp(new THREE.Color(0xff7a20), .3 + Math.random() * .3);
    cm.setColorAt(this.ci[i], _c);
    this.dirty = true;
  }
  ignite(i) {
    const t = this.t[i];
    if (t.burnt || t.heat > 0 || t.state === TS.RET || this.burning.length > 28) return false;
    t.heat = 7 + Math.random() * 4; this.burning.push(i); return true;
  }
  // 推倒 / 拔起
  fell(i, vx, vy, vz, uproot = false) {
    const t = this.t[i];
    if (t.state === TS.DYN || t.state === TS.RET) { if (t.body) { const v = t.body.linvel(); t.body.setLinvel({ x: v.x + vx * .3, y: v.y + vy * .3, z: v.z + vz * .3 }, true); } return; }
    if (t.state === TS.STAND) this.down++;
    this.drop(i);
    const R = this.R;
    const b = this.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(t.px, t.py + (uproot ? .3 : .05), t.pz).setRotation(t.q)
      .setLinvel(vx * .35, vy * .35 + (uproot ? 3 : 0), vz * .35).setAngularDamping(.4).setLinearDamping(.05));
    // 傾倒的角速度：繞著垂直於推力方向的軸
    const h = Math.hypot(vx, vz) + 1e-3;
    b.setAngvel({ x: vz / h * Math.min(3, h * .25), y: (Math.random() - .5), z: -vx / h * Math.min(3, h * .25) }, true);
    for (const d of this.colliderDescs(t)) { const c = this.world.createCollider(d.setDensity(.6).setFriction(.8), b); this.tags.set(c.handle, { k: 'tree', i }); }
    t.body = b; t.state = TS.DYN; t.age = 0; t.slow = 0;
    this.dyn.push(i);
  }
  explode(cx, cy, cz, r, f, o = {}) {
    for (let i = 0; i < this.t.length; i++) {
      const t = this.t[i];
      const dx = t.px - cx, dz = t.pz - cz, dy = t.py + t.th - cy, d = Math.hypot(dx, dy, dz);
      if (d > r + 2) continue;
      const k = Math.max(0, 1 - d / (r + 2));
      if (o.fire && Math.random() < k + .2) this.ignite(i);
      if (f * k > 7 || (t.burnt && f * k > 3)) { const h = Math.hypot(dx, dz) + .01; this.fell(i, dx / h * f * k, f * k * .3, dz / h * f * k); }
    }
  }
  near(x, z, r) { const out = []; for (let i = 0; i < this.t.length; i++) { const t = this.t[i]; if ((t.px - x) ** 2 + (t.pz - z) ** 2 < r * r) out.push(i); } return out; }
  repair(cx, cy, cz, r) {
    let n = 0;
    for (let i = 0; i < this.t.length; i++) {
      const t = this.t[i];
      if (Math.hypot(t.x - cx, t.z - cz) > r) continue;
      if (t.state === TS.STAND && !t.burnt && t.heat <= 0) continue;
      if (t.state === TS.RET) continue;
      if (t.state !== TS.STAND) this.down--;
      this.drop(i);
      const k = this.dyn.indexOf(i); if (k >= 0) this.dyn.splice(k, 1);
      t.burnt = 0; t.heat = 0; t.state = TS.RET;
      t.r0 = [t.px, t.py, t.pz]; t.rq = t.q.clone(); t.rt = -Math.random() * .4; n++;
      this.ret.push(i);
    }
    return n;
  }
  update(dt, fx) {
    for (let n = this.dyn.length - 1; n >= 0; n--) {
      const i = this.dyn[n], t = this.t[i], b = t.body;
      const p = b.translation(), r = b.rotation();
      t.px = p.x; t.py = p.y; t.pz = p.z; t.q.set(r.x, r.y, r.z, r.w);
      t.age += dt; const v = b.linvel();
      if (v.x * v.x + v.y * v.y + v.z * v.z < .3 || b.isSleeping()) t.slow += dt; else t.slow = 0;
      this.write(i);
      if (p.y < -40 || (t.slow > 1.5 && t.age > 2)) {
        this.dyn.splice(n, 1); this.drop(i); t.state = TS.DOWN;
        if (p.y < -40) { t.py = -100; this.write(i); } else this.makeStatic(i);
      }
    }
    for (let n = this.ret.length - 1; n >= 0; n--) {
      const i = this.ret[n], t = this.t[i];
      t.rt += dt;
      const k = Math.max(0, Math.min(1, t.rt / 1.1)), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      t.px = t.r0[0] + (t.x - t.r0[0]) * e; t.py = t.r0[1] + (t.y - .1 - t.r0[1]) * e + Math.sin(k * Math.PI) * 1.5; t.pz = t.r0[2] + (t.z - t.r0[2]) * e;
      t.q.copy(t.rq).slerp(t.oq, e);
      this.write(i);
      if (k >= 1) { this.ret.splice(n, 1); t.state = TS.STAND; t.px = t.x; t.py = t.y - .1; t.pz = t.z; t.q.copy(t.oq); this.makeStatic(i); this.write(i); }
    }
    this.ft = (this.ft || 0) + dt; const spread = this.ft > .6; if (spread) this.ft = 0;
    for (let n = this.burning.length - 1; n >= 0; n--) {
      const i = this.burning[n], t = this.t[i];
      if (t.state === TS.RET) { this.burning.splice(n, 1); continue; }
      t.heat -= dt;
      const cy = t.py + t.th + 1.2 * t.s;
      if (Math.random() < dt * 14) {
        _v.set((Math.random() - .5) * 2 * t.s, Math.random() * 2 * t.s, (Math.random() - .5) * 2 * t.s);
        if (t.state !== TS.STAND) _v.applyQuaternion(t.q);
        fx?.fire(t.px + _v.x, cy + _v.y * .6, t.pz + _v.z, 1.6);
      }
      if (Math.random() < dt * 3) fx?.smoke(t.px, cy + 2, t.pz, 2);
      if (Math.random() < .2) this.write(i);
      if (spread) for (let j = 0; j < this.t.length; j++) { const u = this.t[j]; if (j !== i && !u.burnt && u.heat <= 0 && (u.px - t.px) ** 2 + (u.pz - t.pz) ** 2 < 42 && Math.random() < .09) this.ignite(j); }
      if (t.heat <= 0) {
        this.burning.splice(n, 1); t.heat = 0;
        if (!t.burnt) { t.burnt = 1; if (t.state === TS.STAND) { this.down++; this.drop(i); this.makeStatic(i); } fx?.ash(t.px, cy, t.pz); }
        this.write(i);
      }
    }
    if (this.dirty) {
      this.dirty = false;
      for (const m of [this.trunk, ...this.crowns]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    }
  }
}
