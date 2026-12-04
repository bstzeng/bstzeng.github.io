// 飛船：手動飛行、自動駕駛、參考座標系
import * as THREE from 'three';
import { AU, LY, C, v3, vadd, vsub, vscale, vlen, vnorm, vdot, vcross, vcopy } from './astro.js';
import { smooth } from './sky.js';

const LOG_MIN = -3;   // 1 公尺/秒
const LOG_MAX = 13;   // 10^13 公里/秒 ≈ 光速 × 3,300 萬
export const throttleToSpeed = (t) => (t <= 0 ? 0 : Math.pow(10, LOG_MIN + (LOG_MAX - LOG_MIN) * t));
export const speedToThrottle = (s) => (s <= 0 ? 0 : Math.max(0, Math.min(1, (Math.log10(s) - LOG_MIN) / (LOG_MAX - LOG_MIN))));

// 自動駕駛的飛行時間（秒）：依距離的對數內插
const TT = [[1, 3], [3, 5], [4.5, 7], [5.6, 10], [7, 14], [8.8, 20], [9.8, 30], [11, 38], [12.5, 48], [13.6, 60], [14.3, 70], [15, 80]];
export function travelTime(km) {
  const L = Math.log10(Math.max(km, 1));
  if (L <= TT[0][0]) return TT[0][1];
  for (let i = 1; i < TT.length; i++) {
    if (L <= TT[i][0]) { const [a, ta] = TT[i - 1], [b, tb] = TT[i]; return ta + (tb - ta) * (L - a) / (b - a); }
  }
  return TT[TT.length - 1][1];
}

const ease = (s) => (s < 0.5 ? 4 * s * s * s : 1 - Math.pow(-2 * s + 2, 3) / 2);

function slerpV(a, b, t) {
  const d = Math.max(-1, Math.min(1, vdot(a, b)));
  const th = Math.acos(d);
  if (th < 1e-6) return a;
  if (Math.PI - th < 1e-3) {
    // 幾乎反向：繞一個垂直軸轉
    const ax = vnorm(Math.abs(a.y) < 0.9 ? vcross(a, v3(0, 1, 0)) : vcross(a, v3(1, 0, 0)));
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(ax.x, ax.y, ax.z), th * t);
    const r = new THREE.Vector3(a.x, a.y, a.z).applyQuaternion(q);
    return v3(r.x, r.y, r.z);
  }
  const s = Math.sin(th);
  const wa = Math.sin((1 - t) * th) / s, wb = Math.sin(t * th) / s;
  return vnorm(v3(a.x * wa + b.x * wb, a.y * wa + b.y * wb, a.z * wa + b.z * wb));
}

export function standoff(b) {
  if (b.type === 'craft') return b.landmark ? 25 : Math.max(b.R * 4.5, 0.03);
  if (b.isStar) return b.R * (b.R < 20000 ? 40 : 5);
  if (b.R < 50) return b.R * 6;
  return b.R * 3.2;
}

export class Ship {
  constructor(world) {
    this.world = world;
    this.pos = v3();
    this.q = new THREE.Quaternion();
    this.throttle = 0;
    this.speed = 0;            // 公里/秒（實際）
    this.dispSpeed = 0;        // 顯示用（含自動駕駛）
    this.vel = v3(0, 0, -1);   // 運動方向
    this.ref = null;
    this.rel = v3();
    this.mode = 'manual';
    this.auto = null;
    this.limited = false;
    this.safety = true;
    this.rot = { pitch: 0, yaw: 0, roll: 0 };
    this.orbitView = null;     // 停泊時環繞觀看的參數
    this.events = [];
  }

  fwd() { const f = new THREE.Vector3(0, 0, -1).applyQuaternion(this.q); return v3(f.x, f.y, f.z); }
  up() { const f = new THREE.Vector3(0, 1, 0).applyQuaternion(this.q); return v3(f.x, f.y, f.z); }

  setRef(b) {
    this.ref = b;
    this.rel = b ? vsub(this.pos, b.pos) : vcopy(v3(), this.pos);
  }

  placeNear(b, offset) {
    this.pos = vadd(b.pos, offset);
    this.setRef(b);
  }

  lookAt(targetPos, upHint) {
    const f = vnorm(vsub(targetPos, this.pos));
    const m = new THREE.Matrix4();
    const up = upHint || v3(0, 1, 0);
    m.lookAt(new THREE.Vector3(0, 0, 0), new THREE.Vector3(f.x, f.y, f.z), new THREE.Vector3(up.x, up.y, up.z));
    this.q.setFromRotationMatrix(m);
  }

  // 找出飛船所在的最小影響範圍
  findRef() {
    let best = null, bestSoi = Infinity;
    for (const b of this.world.bodies) {
      if (b.soi >= bestSoi) continue;
      const d = vlen(vsub(this.pos, b.pos));
      if (d < b.soi) { best = b; bestSoi = b.soi; }
    }
    return best;
  }

  nearestSurface() {
    let best = null, bestAlt = Infinity;
    for (const b of this.world.bodies) {
      if (b.type === 'craft') continue;
      const alt = vlen(vsub(this.pos, b.pos)) - b.R;
      if (alt < bestAlt) { bestAlt = alt; best = b; }
    }
    return { body: best, alt: bestAlt };
  }

  startAuto(target, opts = {}) {
    this.setRef(target);
    const r0 = Math.max(vlen(this.rel), 1e-6);
    const u0 = vnorm(this.rel);
    let rf = opts.rf || standoff(target);
    let uf = u0;
    if (target.surfaceNormal) uf = target.surfaceNormal;
    else if (!target.isStar && target.type !== 'craft') {
      // 從受光的那一側抵達，畫面比較好看
      const light = target.system === 'sol' ? this.world.sun : target.sysRef.stars[0];
      const toL = vnorm(vsub(light.pos, target.pos));
      uf = vnorm(vadd(vscale(toL, 0.55), vscale(u0, 0.45)));
      const side = vnorm(vcross(toL, v3(0, 1, 0)));
      uf = vnorm(vadd(uf, vscale(side, 0.35)));
    }
    if (opts.uf) uf = opts.uf;
    const T = opts.T || travelTime(Math.max(r0 - rf, 1));
    this.auto = { target, r0, rf, u0, uf, t: 0, T, turn: opts.noTurn ? 0 : 1.2, mul: 1, lastHelio: vlen(vsub(this.pos, this.world.sun.pos)), lastPos: this.pos, q0: this.q.clone(), onArrive: opts.onArrive };
    this.mode = 'auto';
    this.throttle = 0;
    this.speed = 0;
    this.orbitView = null;
  }

  cancelAuto() {
    if (this.mode === 'auto') { this.mode = 'manual'; this.auto = null; }
  }

  skipAuto() { if (this.auto) this.auto.t = this.auto.T; }

  update(dt, input) {
    this.events.length = 0;
    // 先讓飛船跟著參考天體移動
    if (this.ref) this.pos = vadd(this.ref.pos, this.rel);
    const prevPos = vcopy(v3(), this.pos);

    if (this.mode === 'auto') this.updateAuto(dt);
    else this.updateManual(dt, input);

    // 不准穿過星球表面
    const ns = this.nearestSurface();
    if (ns.body) {
      const minAlt = Math.max(ns.body.R * 0.012, 2);
      if (ns.alt < minAlt) {
        const n = vnorm(vsub(this.pos, ns.body.pos));
        this.pos = vadd(ns.body.pos, vscale(n, ns.body.R + minAlt));
        if (this.mode === 'manual' && this.speed > 0) { this.speed = Math.min(this.speed, 1); }
      }
    }
    this.alt = ns;

    // 參考座標
    const sticky = this.mode !== 'manual' || (this.ref && vlen(vsub(this.pos, this.ref.pos)) < Math.max(this.ref.soi, standoff(this.ref) * 3));
    if (!sticky || !this.ref) {
      const nr = this.findRef();
      if (nr !== this.ref) this.setRef(nr);
    }
    this.rel = this.ref ? vsub(this.pos, this.ref.pos) : vcopy(v3(), this.pos);

    // 顯示速度（相對於參考天體）
    const moved = vlen(vsub(this.pos, prevPos));
    if (dt > 0) this.dispSpeed = this.mode === 'auto' ? moved / dt : this.speed;
  }

  updateManual(dt, input) {
    // 轉向
    const r = this.rot;
    const k = 1 - Math.exp(-dt * 8);
    r.pitch += (input.pitch - r.pitch) * k;
    r.yaw += (input.yaw - r.yaw) * k;
    r.roll += (input.roll - r.roll) * k;
    const dq = new THREE.Quaternion().setFromEuler(new THREE.Euler(r.pitch * dt + input.dPitch, r.yaw * dt + input.dYaw, r.roll * dt, 'YXZ'));
    this.q.multiply(dq).normalize();
    input.dPitch = input.dYaw = 0;

    if (this.orbitView && (input.throttleDelta !== 0 || input.stop)) this.orbitView = null;
    // 油門
    if (input.stop) this.throttle = 0;
    this.throttle = Math.max(0, Math.min(1, this.throttle + input.throttleDelta * dt));
    if (input.setThrottle !== null && input.setThrottle !== undefined) { this.throttle = input.setThrottle; input.setThrottle = null; }
    let want = throttleToSpeed(this.throttle);
    // 安全限速：靠近星球時，速度不會超過「每秒前進剩餘高度的 1 倍」
    this.limited = false;
    const f = this.fwd();
    if (this.safety) {
      for (const b of this.world.bodies) {
        if (b.type === 'craft') continue;
        const to = vsub(b.pos, this.pos);
        const d = vlen(to);
        const alt = d - b.R;
        if (alt > want * 4 + b.R * 2) continue;
        const approach = vdot(to, f) / d;
        if (approach <= 0) continue;
        const cap = Math.max(alt * 1.2, 0.02) / Math.max(approach, 0.15);
        if (want > cap) { want = cap; this.limited = true; }
      }
    }
    // 速度往目標值以對數方式靠近（每秒最多 4 個數量級）
    if (want === 0) this.speed = this.speed < 1e-3 ? 0 : this.speed * Math.exp(-dt * 6);
    else if (this.speed <= 0) this.speed = Math.min(want, 0.01);
    else {
      const ls = Math.log10(this.speed), lw = Math.log10(want);
      const step = 4 * dt;
      this.speed = Math.pow(10, ls + Math.max(-step * 2, Math.min(step, lw - ls)));
    }
    this.vel = f;
    this.pos = vadd(this.pos, vscale(f, this.speed * dt));

    // 停泊時的環繞觀看
    if (this.orbitView && this.ref) {
      const ov = this.orbitView;
      ov.az += input.orbitDX; ov.el = Math.max(-1.45, Math.min(1.45, ov.el + input.orbitDY));
      ov.dist = Math.max(ov.min, Math.min(ov.max, ov.dist * Math.exp(input.zoom)));
      const b = this.ref;
      const basisUp = ov.up, basisX = ov.x, basisZ = vcross(ov.x, ov.up);
      const dir = vadd(vadd(vscale(basisX, Math.cos(ov.el) * Math.cos(ov.az)), vscale(basisZ, Math.cos(ov.el) * Math.sin(ov.az))), vscale(basisUp, Math.sin(ov.el)));
      this.pos = vadd(b.pos, vscale(dir, ov.dist));
      this.lookAt(b.pos, basisUp);
      this.speed = 0;
    }
    input.orbitDX = input.orbitDY = input.zoom = 0;
  }

  beginOrbitView(target) {
    const rel = vsub(this.pos, target.pos);
    const dist = vlen(rel);
    let up = target.frame && target.type !== 'craft' ? target.frame.pole : v3(0, 1, 0);
    if (target.type === 'craft' && target.parentBody && target.parentBody.id !== 'sun') up = target.surfaceNormal || vnorm(vsub(target.pos, target.parentBody.pos));
    let x = vsub(rel, vscale(up, vdot(rel, up)));
    if (vlen(x) < 1e-9) x = vcross(up, v3(1, 0, 0));
    x = vnorm(x);
    const el = Math.asin(Math.max(-1, Math.min(1, vdot(vnorm(rel), up))));
    const sf = standoff(target);
    this.orbitView = { az: 0, el, dist, min: Math.max(target.R * 1.02 + 0.01, sf * 0.25), max: sf * 80, up, x };
  }

  updateAuto(dt) {
    const a = this.auto;
    const target = a.target;
    if (a.turn > 0) {
      // 先轉向目標
      a.turn -= dt;
      const s = 1 - Math.max(0, a.turn) / 1.2;
      const look = new THREE.Quaternion();
      const tmp = this.q.clone();
      this.lookAt(target.pos, this.up());
      look.copy(this.q);
      this.q.copy(a.q0).slerp(look, ease(Math.min(1, s)));
      void tmp;
      this.pos = vadd(target.pos, this.rel);
      this.vel = this.fwd();
      return;
    }
    a.t += dt * a.mul;
    const s = Math.min(1, a.t / a.T);
    const e = ease(s);
    const lr = Math.log(a.r0) + (Math.log(a.rf) - Math.log(a.r0)) * e;
    const u = slerpV(a.u0, a.uf, e);
    const newPos = vadd(target.pos, vscale(u, Math.exp(lr)));
    const mv = vsub(newPos, this.pos);
    if (vlen(mv) > 0) this.vel = vnorm(mv);
    this.pos = newPos;
    this.lookAt(target.pos, this.up());
    // 經過的里程碑
    const sun = this.world.sun;
    const h = vlen(vsub(this.pos, sun.pos));
    for (const [r, label] of MILESTONES) {
      if ((a.lastHelio - r) * (h - r) < 0) this.events.push(label + (h > a.lastHelio ? '' : ''));
    }
    a.lastHelio = h;
    if (s >= 1) {
      this.mode = 'manual';
      this.speed = 0;
      this.throttle = 0;
      this.auto = null;
      this.setRef(target);
      this.beginOrbitView(target);
      this.events.push('arrive');
      if (a.onArrive) a.onArrive();
    }
  }
}

const MILESTONES = [
  [0.387 * AU, '經過水星軌道'], [0.723 * AU, '經過金星軌道'], [1.0 * AU, '經過地球軌道'], [1.524 * AU, '經過火星軌道'],
  [2.8 * AU, '穿越小行星帶'], [5.2 * AU, '經過木星軌道'], [9.54 * AU, '經過土星軌道'], [19.2 * AU, '經過天王星軌道'],
  [30.07 * AU, '經過海王星軌道'], [45 * AU, '穿越古柏帶'], [121 * AU, '穿過日球層頂，進入星際空間'],
  [2000 * AU, '進入歐特雲內緣'], [0.5 * LY, '太陽已經縮成一顆亮星'], [1 * LY, '離太陽 1 光年'], [2 * LY, '離太陽 2 光年：離開太陽的引力範圍'],
];
