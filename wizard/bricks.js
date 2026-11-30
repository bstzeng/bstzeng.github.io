// 磚塊系統：所有建築由磚塊組成。靜態磚只有固定碰撞體；被打中才變成物理剛體。
// 狀態：0 原位靜止 1 物理中 2 碎石（靜止在別處） 3 消失 4 修復飛行中 5 土牆池（未使用）
import * as THREE from 'three';
import { MATS, MAT, SHAPE, groundH } from './world.js';

export const ST = { STATIC: 0, DYN: 1, RUBBLE: 2, GONE: 3, RET: 4, POOL: 5 };
const POOL_N = 420;
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();
const _q2 = new THREE.Quaternion(), _v = new THREE.Vector3();
const CHAR = new THREE.Color(0x2a221d), FIRE = new THREE.Color(0xff6a1a), FROST = new THREE.Color(0xcfeaff);

export class Bricks {
  constructor(RAPIER, world, scene, specs, tags, hooks = {}) {
    this.R = RAPIER; this.world = world; this.tags = tags; this.hooks = hooks;
    const n0 = specs.length, N = n0 + POOL_N;
    this.N = N; this.nTown = n0;
    this.pos = new Float32Array(N * 3); this.quat = new Float32Array(N * 4);
    this.opos = new Float32Array(N * 3); this.oquat = new Float32Array(N * 4);
    this.size = new Float32Array(N * 3);
    this.mat = new Uint8Array(N); this.shape = new Uint8Array(N);
    this.state = new Uint8Array(N); this.pend = new Uint8Array(N);
    this.scorch = new Float32Array(N); this.heat = new Float32Array(N); this.frost = new Float32Array(N);
    this.base = new Float32Array(N * 3);
    this.anchor = new Uint8Array(N);
    this.age = new Float32Array(N); this.slow = new Float32Array(N);
    this.meshOf = new Uint8Array(N); this.inst = new Uint32Array(N);
    this.ret = new Float32Array(N * 9);   // 修復動畫：起點 pos(3) quat(4) t, dur
    this.retArc = new Float32Array(N);
    this.body = new Array(N).fill(null); this.col = new Array(N).fill(null);
    this.nb = new Array(N);
    this.spin = new Array(N).fill(null);
    this.hubOf = new Map();   // bld -> hub 磚
    this.dyn = []; this.burning = []; this.returning = []; this.rubble = new Set();
    this.collapse = [];
    this.broken = 0; this.spinA = 0;
    this.cap = 400; this.hardCap = 620;
    this.fixed = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
    const R = mulberry(9);

    for (let i = 0; i < N; i++) {
      const s = i < n0 ? specs[i] : { x: 0, y: -50, z: 0, sx: 1, sy: .6, sz: .8, mat: MAT.EARTH, yaw: 0, pitch: 0, shape: 0 };
      this.mat[i] = s.mat; this.shape[i] = s.shape || 0;
      this.size.set([s.sx, s.sy, s.sz], i * 3);
      if (s.spin && !s.spin.hub) {
        this.spin[i] = s.spin;
        this.spinPose(i, 0, _p, _q);
        this.opos.set([_p.x, _p.y, _p.z], i * 3);
        this.oquat.set([_q.x, _q.y, _q.z, _q.w], i * 4);
      } else {
        this.opos.set([s.x, s.y, s.z], i * 3);
        _e.set(s.pitch || 0, s.yaw || 0, 0, 'YXZ'); _q.setFromEuler(_e);
        this.oquat.set([_q.x, _q.y, _q.z, _q.w], i * 4);
        if (s.spin && s.spin.hub) this.hubOf.set(s.bld, i);
      }
      this.pos.set(this.opos.subarray(i * 3, i * 3 + 3), i * 3);
      this.quat.set(this.oquat.subarray(i * 4, i * 4 + 4), i * 4);
      const M = MATS[s.mat];
      _c.set(s.tint ?? M.col);
      if (M.vary) { const k = 1 + (R() - .5) * 2 * M.vary; _c.multiplyScalar(k); }
      this.base.set([_c.r, _c.g, _c.b], i * 3);
      this.state[i] = i < n0 ? ST.STATIC : ST.POOL;
    }
    // 風車葉片屬於哪個軸心
    for (let i = 0; i < n0; i++) if (this.spin[i]) this.spin[i].hubI = this.hubOf.get(specs[i].bld);
    this.spinList = []; for (let i = 0; i < n0; i++) if (this.spin[i]) this.spinList.push(i);

    // ---------- 繪製：每種 材質×形狀 一個 InstancedMesh ----------
    const geos = [new THREE.BoxGeometry(1, 1, 1), new THREE.ConeGeometry(.5, 1, 8), new THREE.ConeGeometry(.7071, 1, 4)];
    this.mats = MATS.map((M, k) => new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, ...(k === MAT.WINDOW ? { emissive: 0x000000 } : {}) }));
    this.windowMat = this.mats[MAT.WINDOW];
    const groups = new Map();
    for (let i = 0; i < N; i++) { const key = this.mat[i] * 4 + this.shape[i]; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(i); }
    this.meshes = [];
    for (const [key, list] of groups) {
      const mesh = new THREE.InstancedMesh(geos[key % 4], this.mats[(key / 4) | 0], list.length);
      mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
      const mi = this.meshes.length;
      list.forEach((i, k) => { this.meshOf[i] = mi; this.inst[i] = k; });
      this.meshes.push({ mesh, dirty: true, cdirty: true });
      scene.add(mesh);
    }
    for (let i = 0; i < N; i++) { this.writeMatrix(i); this.writeColor(i); }

    // ---------- 碰撞體與相鄰關係 ----------
    for (let i = 0; i < n0; i++) if (!this.spin[i]) this.addStatic(i);
    this.buildAdjacency(0, n0);
  }

  spinPose(i, ang, outP, outQ) {
    const s = this.spin[i], th = s.a + ang;
    const c = Math.cos(th), sn = Math.sin(th);
    // 風車本地：x 右、y 上、z 前（軸向）
    const lx = c * s.r - sn * s.off, ly = sn * s.r + c * s.off, lz = s.zo;
    const ch = Math.cos(s.H), sh = Math.sin(s.H);
    outP.set(s.hx + lx * ch + lz * sh, s.hy + ly, s.hz - lx * sh + lz * ch);
    _q2.setFromAxisAngle(_v.set(0, 1, 0), s.H);
    outQ.setFromAxisAngle(_v.set(0, 0, 1), th).premultiply(_q2);
  }

  writeMatrix(i) {
    const st = this.state[i];
    if (st === ST.GONE || st === ST.POOL) _s.set(0, 0, 0);
    else _s.set(this.size[i * 3], this.size[i * 3 + 1], this.size[i * 3 + 2]);
    _p.fromArray(this.pos, i * 3); _q.fromArray(this.quat, i * 4);
    _m.compose(_p, _q, _s);
    const M = this.meshes[this.meshOf[i]];
    M.mesh.setMatrixAt(this.inst[i], _m); M.dirty = true;
  }
  writeColor(i, flick = 0) {
    _c.fromArray(this.base, i * 3);
    const sc = this.scorch[i]; if (sc > 0) _c.lerp(CHAR, Math.min(.85, sc));
    if (this.frost[i] > 0) _c.lerp(FROST, Math.min(.7, this.frost[i]));
    if (this.heat[i] > 0) _c.lerp(FIRE, .35 + flick * .35);
    const M = this.meshes[this.meshOf[i]];
    M.mesh.setColorAt(this.inst[i], _c); M.cdirty = true;
  }

  colliderDesc(i, shrink = .98) {
    const R = this.R, sx = this.size[i * 3] / 2 * shrink, sy = this.size[i * 3 + 1] / 2 * shrink, sz = this.size[i * 3 + 2] / 2 * shrink;
    const sh = this.shape[i];
    if (sh === SHAPE.CONE) return R.ColliderDesc.cone(sy, sx);
    if (sh === SHAPE.PYRAMID) return R.ColliderDesc.cone(sy, sx * 1.1);
    return R.ColliderDesc.cuboid(Math.max(.03, sx), Math.max(.03, sy), Math.max(.03, sz));
  }
  addStatic(i) {
    const d = this.colliderDesc(i).setTranslation(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2])
      .setRotation({ x: this.quat[i * 4], y: this.quat[i * 4 + 1], z: this.quat[i * 4 + 2], w: this.quat[i * 4 + 3] }).setFriction(.8);
    const c = this.world.createCollider(d, this.fixed);
    this.col[i] = c; this.tags.set(c.handle, { k: 'brick', i });
  }
  dropCollider(i) {
    if (this.col[i]) { this.tags.delete(this.col[i].handle); this.world.removeCollider(this.col[i], false); this.col[i] = null; }
    if (this.body[i]) { const c = this.body[i].collider(0); if (c) this.tags.delete(c.handle); this.world.removeRigidBody(this.body[i]); this.body[i] = null; }
  }

  aabb(i, out) {
    _q.fromArray(this.oquat, i * 4); _m.makeRotationFromQuaternion(_q);
    const e = _m.elements, hx = this.size[i * 3] / 2, hy = this.size[i * 3 + 1] / 2, hz = this.size[i * 3 + 2] / 2;
    const ex = Math.abs(e[0]) * hx + Math.abs(e[4]) * hy + Math.abs(e[8]) * hz;
    const ey = Math.abs(e[1]) * hx + Math.abs(e[5]) * hy + Math.abs(e[9]) * hz;
    const ez = Math.abs(e[2]) * hx + Math.abs(e[6]) * hy + Math.abs(e[10]) * hz;
    const x = this.opos[i * 3], y = this.opos[i * 3 + 1], z = this.opos[i * 3 + 2];
    out[0] = x - ex; out[1] = y - ey; out[2] = z - ez; out[3] = x + ex; out[4] = y + ey; out[5] = z + ez;
    return out;
  }
  buildAdjacency(a, b) {
    const box = new Float32Array((b - a) * 6), t = new Float32Array(6), CS = 3, grid = new Map();
    for (let i = a; i < b; i++) {
      this.nb[i] = [];
      if (this.spin[i]) continue;
      this.aabb(i, t); box.set(t, (i - a) * 6);
      this.anchor[i] = t[1] <= groundH(this.opos[i * 3], this.opos[i * 3 + 2]) + .25 ? 1 : 0;
      for (let gx = Math.floor(t[0] / CS); gx <= Math.floor(t[3] / CS); gx++)
        for (let gy = Math.floor(t[1] / CS); gy <= Math.floor(t[4] / CS); gy++)
          for (let gz = Math.floor(t[2] / CS); gz <= Math.floor(t[5] / CS); gz++) {
            const k = gx * 73856093 ^ gy * 19349663 ^ gz * 83492791;
            let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(i);
          }
    }
    const E = .07, seen = new Set();
    for (const l of grid.values()) for (let p = 0; p < l.length; p++) for (let q = p + 1; q < l.length; q++) {
      const i = l[p], j = l[q], key = i * 131072 + j;
      if (seen.has(key)) continue; seen.add(key);
      const A = (i - a) * 6, B = (j - a) * 6;
      if (box[A] - E > box[B + 3] || box[B] - E > box[A + 3] || box[A + 1] - E > box[B + 4] || box[B + 1] - E > box[A + 4] || box[A + 2] - E > box[B + 5] || box[B + 2] - E > box[A + 5]) continue;
      this.nb[i].push(j); this.nb[j].push(i);
    }
    if (a === 0) {
      // 空間格（原位，用於爆炸查詢）
      this.cell = new Map(); this.CS = 4;
      for (let i = 0; i < b; i++) {
        const k = this.ckey(this.opos[i * 3], this.opos[i * 3 + 1], this.opos[i * 3 + 2]);
        let l = this.cell.get(k); if (!l) this.cell.set(k, l = []); l.push(i);
      }
    }
  }
  ckey(x, y, z) { const C = this.CS; return ((Math.floor(x / C) + 512) * 1024 + (Math.floor(z / C) + 512)) * 64 + Math.max(0, Math.min(63, Math.floor(y / C) + 8)); }
  // 找出原位在球內的磚（含土牆）
  queryOrig(x, y, z, r, out = []) {
    const C = this.CS;
    for (let gx = Math.floor((x - r) / C); gx <= Math.floor((x + r) / C); gx++)
      for (let gz = Math.floor((z - r) / C); gz <= Math.floor((z + r) / C); gz++)
        for (let gy = Math.floor((y - r) / C); gy <= Math.floor((y + r) / C); gy++) {
          const l = this.cell.get(((gx + 512) * 1024 + (gz + 512)) * 64 + Math.max(0, Math.min(63, gy + 8)));
          if (l) for (const i of l) out.push(i);
        }
    for (let i = this.nTown; i < this.N; i++) if (this.state[i] !== ST.POOL) out.push(i);
    for (const i of this.spinList) out.push(i);
    const r2 = r * r, res = [];
    for (const i of out) { const dx = this.pos[i * 3] - x, dy = this.pos[i * 3 + 1] - y, dz = this.pos[i * 3 + 2] - z; if (dx * dx + dy * dy + dz * dz < r2) res.push(i); }
    return res;
  }
  // 目前位置在球內、且狀態為靜止(原位或碎石)的磚
  queryStatic(x, y, z, r) {
    const res = this.queryOrig(x, y, z, r).filter(i => this.state[i] === ST.STATIC);
    const r2 = r * r;
    for (const i of this.rubble) { const dx = this.pos[i * 3] - x, dy = this.pos[i * 3 + 1] - y, dz = this.pos[i * 3 + 2] - z; if (dx * dx + dy * dy + dz * dz < r2) res.push(i); }
    return res;
  }

  mass(i) { return this.size[i * 3] * this.size[i * 3 + 1] * this.size[i * 3 + 2] * MATS[this.mat[i]].dens; }

  // 讓磚塊變成物理剛體
  detach(i, vx = 0, vy = 0, vz = 0, spin = 1) {
    const st = this.state[i];
    if (st !== ST.STATIC && st !== ST.RUBBLE) return false;
    if (this.dyn.length > this.hardCap + 200) return false;
    this.dropCollider(i);
    if (st === ST.RUBBLE) this.rubble.delete(i);
    const R = this.R;
    const bd = R.RigidBodyDesc.dynamic().setTranslation(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2])
      .setRotation({ x: this.quat[i * 4], y: this.quat[i * 4 + 1], z: this.quat[i * 4 + 2], w: this.quat[i * 4 + 3] })
      .setLinvel(vx, vy, vz).setAngvel({ x: (Math.random() - .5) * 6 * spin, y: (Math.random() - .5) * 6 * spin, z: (Math.random() - .5) * 6 * spin })
      .setLinearDamping(.08).setAngularDamping(.3);
    const body = this.world.createRigidBody(bd);
    const c = this.world.createCollider(this.colliderDesc(i, .94).setDensity(MATS[this.mat[i]].dens).setFriction(.75).setRestitution(.08), body);
    this.tags.set(c.handle, { k: 'brick', i });
    this.body[i] = body; this.state[i] = ST.DYN; this.age[i] = 0; this.slow[i] = 0; this.pend[i] = 0;
    this.dyn.push(i);
    if (st === ST.STATIC) {
      if (i < this.nTown) this.broken++;
      for (const j of this.nb[i]) if (this.state[j] === ST.STATIC) this.checkQ.push(j);
      const hb = this.hubOf; if (this.spin[i] === null && [...hb.values()].includes(i)) this.hubBroken = true;
    }
    return true;
  }
  get checkQ() { return this._cq || (this._cq = []); }

  hide(i) {
    const st = this.state[i];
    if (st === ST.GONE || st === ST.POOL) return;
    this.dropCollider(i);
    if (st === ST.RUBBLE) this.rubble.delete(i);
    if (st === ST.DYN) { const k = this.dyn.indexOf(i); if (k >= 0) this.dyn.splice(k, 1); }
    if (st === ST.RET) { const k = this.returning.indexOf(i); if (k >= 0) this.returning.splice(k, 1); }
    if (st === ST.STATIC) {
      if (i < this.nTown) this.broken++;
      for (const j of this.nb[i]) if (this.state[j] === ST.STATIC) this.checkQ.push(j);
      if ([...this.hubOf.values()].includes(i)) this.hubBroken = true;
    }
    this.state[i] = ST.GONE; this.heat[i] = 0;
    this.writeMatrix(i);
  }

  // 支撐檢查：從受影響的磚出發 BFS，到不了地面的整群會倒塌
  supportCheck() {
    const q = this.checkQ;
    if (!q.length && !this.hubBroken) return;
    if (!this.mark) { this.mark = new Uint32Array(this.N); this.gen = 1; }
    const mark = this.mark, okGen = ++this.gen; // okGen: 已確認有支撐
    const falls = [];
    while (q.length) {
      const s = q.pop();
      if (this.state[s] !== ST.STATIC || mark[s] === okGen || this.pend[s]) continue;
      const g = ++this.gen; const vis = [s]; mark[s] = g; let ok = false;
      for (let h = 0; h < vis.length && !ok; h++) {
        const i = vis[h];
        if (this.anchor[i]) { ok = true; break; }
        for (const j of this.nb[i]) {
          if (this.state[j] !== ST.STATIC || this.pend[j]) continue;
          if (mark[j] === okGen) { ok = true; break; }
          if (mark[j] !== g) { mark[j] = g; vis.push(j); }
        }
        if (vis.length > 6000) { ok = true; break; }
      }
      if (ok) for (const i of vis) mark[i] = okGen;
      else for (const i of vis) { this.pend[i] = 1; falls.push(i); }
      this.gen = Math.max(this.gen, g);
    }
    if (falls.length) {
      falls.sort((a, b) => this.pos[a * 3 + 1] - this.pos[b * 3 + 1]);
      for (const i of falls) this.collapse.push(i);
      this.hooks.onCollapse?.(falls.length, falls[0]);
    }
    if (this.hubBroken) {
      this.hubBroken = false;
      for (const i of this.spinList) if (this.state[i] === ST.STATIC && this.state[this.spin[i].hubI] !== ST.STATIC) {
        const s = this.spin[i];
        this.detach(i, -Math.sin(s.a + this.spinA) * s.r * .5, Math.cos(s.a + this.spinA) * s.r * .5, 0);
      }
    }
  }

  ignite(i, t = 1) {
    const M = MATS[this.mat[i]];
    if (!M.burn || this.heat[i] > 0 || this.state[i] === ST.GONE || this.state[i] === ST.POOL || this.state[i] === ST.RET) return false;
    if (this.burning.length > 90) return false;
    this.heat[i] = (this.mat[i] === MAT.CLOTH ? 2.5 : 5 + Math.random() * 4) * t;
    this.burning.push(i);
    return true;
  }

  // 爆炸：c 中心，r 影響半徑，br 打碎半徑，f 力道（速度 m/s）
  explode(cx, cy, cz, r, br, f, o = {}) {
    let n = 0;
    const lst = this.queryStatic(cx, cy, cz, Math.max(r, br) + 1);
    for (const i of lst) {
      const dx = this.pos[i * 3] - cx, dy = this.pos[i * 3 + 1] - cy, dz = this.pos[i * 3 + 2] - cz;
      const d = Math.hypot(dx, dy, dz) + 1e-4;
      const M = MATS[this.mat[i]];
      if (d < br) {
        const k = 1 - d / br, s = f * Math.pow(k, .6);
        if (s > M.tough * 5 * (o.weak ? 1.6 : 1) * (this.frost[i] > 0 ? .45 : 1) || d < br * .35) {
          const v = s / Math.sqrt(M.dens) * (.6 + Math.random() * .5);
          this.detach(i, dx / d * v, dy / d * v + v * .45 + 1, dz / d * v, 1.4); n++;
        }
      }
      if (d < r) {
        if (o.fire && M.burn && Math.random() < .75 * (1 - d / r) + .2) this.ignite(i);
        if (o.scorch !== false) { this.scorch[i] = Math.min(1, this.scorch[i] + (1 - d / r) * (o.fire ? .9 : .4)); this.writeColor(i); }
        if (o.frost) { this.frost[i] = 1; this.writeColor(i); }
      }
    }
    const r2 = r * r;
    for (const i of this.dyn) {
      const dx = this.pos[i * 3] - cx, dy = this.pos[i * 3 + 1] - cy, dz = this.pos[i * 3 + 2] - cz, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > r2) continue;
      const d = Math.sqrt(d2) + 1e-3, k = (1 - d / r) * f * .6, b = this.body[i];
      const v = b.linvel();
      b.setLinvel({ x: v.x + dx / d * k, y: v.y + dy / d * k + k * .3, z: v.z + dz / d * k }, true);
      if (o.fire && MATS[this.mat[i]].burn && Math.random() < .5) this.ignite(i);
    }
    return n;
  }

  // 修復：原位在球內的磚飛回原位
  repair(cx, cy, cz, r, o = {}) {
    let n = 0;
    const lst = r > 1e5 ? null : this.queryOrigAll(cx, cy, cz, r);
    const it = lst || Array.from({ length: this.N }, (_, i) => i);
    for (const i of it) {
      const st = this.state[i];
      if (st === ST.POOL) continue;
      if (st === ST.STATIC) {
        if (this.scorch[i] > 0 || this.heat[i] > 0 || this.frost[i] > 0) {
          this.scorch[i] = 0; this.frost[i] = 0;
          if (this.heat[i] > 0) this.heat[i] = 0;
          this.writeColor(i);
        }
        continue;
      }
      if (st === ST.RET) continue;
      if (o.sinkEarth && i >= this.nTown) { this.toPool(i); continue; }
      const d = lst ? Math.hypot(this.opos[i * 3] - cx, this.opos[i * 3 + 1] - cy, this.opos[i * 3 + 2] - cz) : this.opos[i * 3 + 1] * 2 + Math.random() * 8;
      this.startReturn(i, (lst ? d / r * .5 : d * .03) + Math.random() * .25, .9 + Math.random() * .4, 1);
      n++;
    }
    return n;
  }
  queryOrigAll(x, y, z, r) {
    const res = [], r2 = r * r;
    for (let i = 0; i < this.N; i++) {
      const dx = this.opos[i * 3] - x, dy = this.opos[i * 3 + 1] - y, dz = this.opos[i * 3 + 2] - z;
      if (dx * dx + dy * dy + dz * dz < r2) res.push(i);
    }
    return res;
  }
  startReturn(i, delay, dur, arc) {
    const st = this.state[i];
    this.dropCollider(i);
    if (st === ST.RUBBLE) this.rubble.delete(i);
    if (st === ST.DYN) { const k = this.dyn.indexOf(i); if (k >= 0) this.dyn.splice(k, 1); }
    if (st === ST.GONE) {
      // 從地底冒出
      this.pos[i * 3] = this.opos[i * 3] + (Math.random() - .5) * 3; this.pos[i * 3 + 1] = Math.min(this.opos[i * 3 + 1], groundH(this.opos[i * 3], this.opos[i * 3 + 2])) - 1.5; this.pos[i * 3 + 2] = this.opos[i * 3 + 2] + (Math.random() - .5) * 3;
    }
    const b = i * 9;
    this.ret.set(this.pos.subarray(i * 3, i * 3 + 3), b); this.ret.set(this.quat.subarray(i * 4, i * 4 + 4), b + 3);
    this.ret[b + 7] = -delay; this.ret[b + 8] = dur; this.retArc[i] = arc;
    this.state[i] = ST.RET; this.heat[i] = 0; this.pend[i] = 0;
    this.writeMatrix(i);
    this.returning.push(i);
  }
  finishReturn(i) {
    if (this.spin[i]) { this.spinPose(i, this.spinA, _p, _q); this.pos.set([_p.x, _p.y, _p.z], i * 3); this.quat.set([_q.x, _q.y, _q.z, _q.w], i * 4); }
    else { this.pos.set(this.opos.subarray(i * 3, i * 3 + 3), i * 3); this.quat.set(this.oquat.subarray(i * 4, i * 4 + 4), i * 4); }
    this.state[i] = ST.STATIC; this.scorch[i] = 0; this.frost[i] = 0;
    if (!this.spin[i]) this.addStatic(i);
    if (i < this.nTown) this.broken--;
    this.writeMatrix(i); this.writeColor(i);
  }

  toPool(i) {
    this.dropCollider(i);
    if (this.state[i] === ST.RUBBLE) this.rubble.delete(i);
    if (this.state[i] === ST.DYN) { const k = this.dyn.indexOf(i); if (k >= 0) this.dyn.splice(k, 1); }
    if (this.state[i] === ST.RET) { const k = this.returning.indexOf(i); if (k >= 0) this.returning.splice(k, 1); }
    this.state[i] = ST.POOL; this.heat[i] = 0;
    for (const j of this.nb[i] || []) { const l = this.nb[j]; const k = l.indexOf(i); if (k >= 0) l.splice(k, 1); }
    this.nb[i] = [];
    this.writeMatrix(i);
  }

  // 土牆：從地底升起
  spawnEarth(list) {
    if (this.poolPtr === undefined) this.poolPtr = 0;
    const start = this.nTown, ids = [];
    for (const s of list) {
      const i = start + this.poolPtr; this.poolPtr = (this.poolPtr + 1) % POOL_N;
      this.toPool(i);
      this.size.set([s.sx, s.sy, s.sz], i * 3);
      _e.set(0, s.yaw, 0, 'YXZ'); _q.setFromEuler(_e);
      this.opos.set([s.x, s.y, s.z], i * 3); this.oquat.set([_q.x, _q.y, _q.z, _q.w], i * 4);
      this.pos.set([s.x, s.y - s.h - .4, s.z], i * 3); this.quat.set([_q.x, _q.y, _q.z, _q.w], i * 4);
      _c.set(MATS[MAT.EARTH].col).multiplyScalar(.88 + Math.random() * .24); this.base.set([_c.r, _c.g, _c.b], i * 3);
      this.scorch[i] = 0; this.frost[i] = 0;
      this.state[i] = ST.GONE; // 讓 startReturn 從目前位置出發
      ids.push(i);
    }
    // 土牆內部相鄰
    const t = new Float32Array(6), u = new Float32Array(6);
    for (const i of ids) {
      this.nb[i] = [];
      this.aabb(i, t);
      this.anchor[i] = t[1] <= groundH(this.opos[i * 3], this.opos[i * 3 + 2]) + .3 ? 1 : 0;
    }
    for (let p = 0; p < ids.length; p++) for (let q = p + 1; q < ids.length; q++) {
      const i = ids[p], j = ids[q]; this.aabb(i, t); this.aabb(j, u); const E = .07;
      if (t[0] - E > u[3] || u[0] - E > t[3] || t[1] - E > u[4] || u[1] - E > t[4] || t[2] - E > u[5] || u[2] - E > t[5]) continue;
      this.nb[i].push(j); this.nb[j].push(i);
    }
    ids.forEach((i, k) => {
      const b = i * 9;
      this.ret.set(this.pos.subarray(i * 3, i * 3 + 3), b); this.ret.set(this.quat.subarray(i * 4, i * 4 + 4), b + 3);
      this.ret[b + 7] = -list[k].delay; this.ret[b + 8] = .55; this.retArc[i] = 0;
      this.state[i] = ST.RET; this.writeMatrix(i); this.writeColor(i);
      this.returning.push(i);
    });
    return ids;
  }

  update(dt, fx) {
    // 風車
    this.spinA += dt * .45;
    for (const i of this.spinList) if (this.state[i] === ST.STATIC) {
      if (this.state[this.spin[i].hubI] !== ST.STATIC) { this.hubBroken = true; continue; }
      this.spinPose(i, this.spinA, _p, _q);
      this.pos.set([_p.x, _p.y, _p.z], i * 3); this.quat.set([_q.x, _q.y, _q.z, _q.w], i * 4);
      this.writeMatrix(i);
    }
    // 倒塌佇列：由下往上逐步落下
    let k = 0;
    while (this.collapse.length && k < 45) {
      const i = this.collapse.shift();
      if (this.state[i] !== ST.STATIC) continue;
      this.pend[i] = 0;
      this.detach(i, (Math.random() - .5) * .6, -.5, (Math.random() - .5) * .6, .3); k++;
    }
    this.supportCheck();
    // 物理中的磚
    const dyn = this.dyn;
    for (let n = dyn.length - 1; n >= 0; n--) {
      const i = dyn[n], b = this.body[i];
      const t = b.translation(), r = b.rotation();
      this.pos[i * 3] = t.x; this.pos[i * 3 + 1] = t.y; this.pos[i * 3 + 2] = t.z;
      this.quat[i * 4] = r.x; this.quat[i * 4 + 1] = r.y; this.quat[i * 4 + 2] = r.z; this.quat[i * 4 + 3] = r.w;
      this.age[i] += dt;
      const v = b.linvel(), sp = v.x * v.x + v.y * v.y + v.z * v.z;
      if (sp < .25 || b.isSleeping()) this.slow[i] += dt; else this.slow[i] = 0;
      this.writeMatrix(i);
      if (t.y < -40) { dyn.splice(n, 1); this.body[i] = b; this.hideDyn(i); continue; }
      if (this.slow[i] > 1.2 && this.age[i] > 1.5) { dyn.splice(n, 1); this.toRubble(i); }
    }
    // 上限
    if (dyn.length > this.cap) {
      dyn.sort((a, b) => this.age[b] - this.age[a] || this.slow[b] - this.slow[a]);
      while (dyn.length > this.cap) {
        const i = dyn[0];
        if (this.slow[i] > .3 || dyn.length > this.hardCap) { dyn.shift(); if (this.slow[i] > .3) this.toRubble(i); else { fx?.dust(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2], 1); this.hideDyn(i); } }
        else break;
      }
    }
    // 修復飛行
    const ret = this.returning;
    for (let n = ret.length - 1; n >= 0; n--) {
      const i = ret[n], b = i * 9;
      this.ret[b + 7] += dt;
      const tt = this.ret[b + 7] / this.ret[b + 8];
      if (tt <= 0) continue;
      if (tt >= 1) { ret[n] = ret[ret.length - 1]; ret.pop(); this.finishReturn(i); continue; }
      const e = tt < .5 ? 2 * tt * tt : 1 - (-2 * tt + 2) ** 2 / 2;
      let tx, ty, tz;
      if (this.spin[i]) { this.spinPose(i, this.spinA, _p, _q); tx = _p.x; ty = _p.y; tz = _p.z; }
      else { tx = this.opos[i * 3]; ty = this.opos[i * 3 + 1]; tz = this.opos[i * 3 + 2]; _q.fromArray(this.oquat, i * 4); }
      this.pos[i * 3] = this.ret[b] + (tx - this.ret[b]) * e;
      this.pos[i * 3 + 1] = this.ret[b + 1] + (ty - this.ret[b + 1]) * e + Math.sin(tt * Math.PI) * 1.6 * this.retArc[i];
      this.pos[i * 3 + 2] = this.ret[b + 2] + (tz - this.ret[b + 2]) * e;
      _q2.fromArray(this.ret, b + 3).slerp(_q, e);
      this.quat.set([_q2.x, _q2.y, _q2.z, _q2.w], i * 4);
      this.writeMatrix(i);
      if (this.retArc[i] > 0 && Math.random() < .08) fx?.spark(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2], 0xffe08a);
    }
    // 燃燒
    const bur = this.burning;
    this.fireT = (this.fireT || 0) + dt;
    const spread = this.fireT > .5; if (spread) this.fireT = 0;
    let sx = 0, sy = 0, sz = 0, nb = 0;
    for (let n = bur.length - 1; n >= 0; n--) {
      const i = bur[n];
      if (this.heat[i] <= 0 || this.state[i] === ST.GONE || this.state[i] === ST.RET) { bur[n] = bur[bur.length - 1]; bur.pop(); this.heat[i] = 0; this.writeColor(i); continue; }
      this.heat[i] -= dt;
      this.scorch[i] = Math.min(1, this.scorch[i] + dt * .12);
      const x = this.pos[i * 3], y = this.pos[i * 3 + 1], z = this.pos[i * 3 + 2];
      sx += x; sy += y; sz += z; nb++;
      if (Math.random() < dt * 9) fx?.fire(x, y + this.size[i * 3 + 1] * .4, z, 1);
      if (Math.random() < dt * 2) fx?.smoke(x, y + .5, z, 1);
      if (Math.random() < .3) this.writeColor(i, Math.random());
      if (spread && this.state[i] === ST.STATIC) for (const j of this.nb[i]) if (Math.random() < .14) this.ignite(j);
      if (this.heat[i] <= 0) {
        bur[n] = bur[bur.length - 1]; bur.pop();
        this.heat[i] = 0; this.scorch[i] = 1;
        if (Math.random() < .75) { fx?.ash(x, y, z); this.hide(i); } else this.writeColor(i);
      }
    }
    this.fireCenter = nb ? [sx / nb, sy / nb, sz / nb, nb] : null;
    this.flush();
  }
  // 從消失狀態以物理剛體重新出現（黑洞噴出）
  eject(i, x, y, z, vx, vy, vz) {
    if (this.state[i] !== ST.GONE) return false;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.state[i] = ST.RUBBLE; this.rubble.add(i);
    return this.detach(i, vx, vy, vz, 2);
  }
  hideDyn(i) {
    const b = this.body[i];
    if (b) { const c = b.collider(0); if (c) this.tags.delete(c.handle); this.world.removeRigidBody(b); this.body[i] = null; }
    this.state[i] = ST.GONE; this.heat[i] = 0; this.writeMatrix(i);
  }
  toRubble(i) {
    const b = this.body[i];
    if (b) { const c = b.collider(0); if (c) this.tags.delete(c.handle); this.world.removeRigidBody(b); this.body[i] = null; }
    this.state[i] = ST.RUBBLE; this.rubble.add(i);
    const d = this.colliderDesc(i, .94).setTranslation(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2])
      .setRotation({ x: this.quat[i * 4], y: this.quat[i * 4 + 1], z: this.quat[i * 4 + 2], w: this.quat[i * 4 + 3] }).setFriction(.8);
    const c = this.world.createCollider(d, this.fixed);
    this.col[i] = c; this.tags.set(c.handle, { k: 'brick', i });
  }
  flush() {
    this.cf = (this.cf || 0) + 1;
    for (const M of this.meshes) {
      if (M.dirty) { M.mesh.instanceMatrix.needsUpdate = true; M.dirty = false; }
      if (M.cdirty && M.mesh.instanceColor && this.cf % 2 === 0) { M.mesh.instanceColor.needsUpdate = true; M.cdirty = false; }
    }
  }
  setNight(k) { this.windowMat.emissive.setRGB(1 * k, .72 * k, .35 * k); }
}

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
