// 怪物：哥布林、狼、石巨人。只在樹林遊蕩，不會攻擊；被打倒時身體飛出、癱軟後化成煙
import * as THREE from 'three';
import { groundH, inForest } from './world.js';

const TYPES = {
  goblin: { hp: 40, speed: 2.4, r: .38, hh: .2, h: 1.15, mass: 1, count: 10 },
  wolf:   { hp: 55, speed: 3.8, r: .42, hh: .1, h: .95, mass: 1.3, count: 6 },
  golem:  { hp: 320, speed: 1.1, r: 1.05, hh: .55, h: 3.3, mass: 6, count: 3 },
};
const lm = (c, e) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...(e ? { emissive: e } : {}) });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.position.set(x, y, z); g.castShadow = true; return g; };
const pivot = (x, y, z, child) => { const p = new THREE.Group(); p.position.set(x, y, z); if (child) p.add(child); return p; };

function makeGoblin() {
  const skin = lm(0x6fae3b), cloth = lm(0x7b4b2a), eye = lm(0xfff27a, 0x6a5a00), dark = lm(0x2c2c2c);
  const g = new THREE.Group(), P = { mats: [skin, cloth] };
  const body = box(.52, .5, .34, cloth, 0, .72, 0); g.add(body);
  const head = pivot(0, 1.0, 0); head.add(box(.44, .38, .4, skin, 0, .17, 0));
  head.add(box(.09, .08, .02, eye, -.1, .21, .21), box(.09, .08, .02, eye, .1, .21, .21));
  head.add(box(.12, .1, .14, skin, 0, .1, .25));
  for (const s of [-1, 1]) { const e = box(.34, .1, .16, skin, s * .33, .24, 0); e.rotation.z = s * .5; head.add(e); }
  g.add(head);
  const legs = [-1, 1].map(s => { const p = pivot(s * .13, .47, 0, box(.16, .45, .18, dark, 0, -.22, 0)); g.add(p); return p; });
  const arms = [-1, 1].map(s => { const p = pivot(s * .34, .92, 0, box(.13, .44, .14, skin, 0, -.2, 0)); g.add(p); return p; });
  const club = box(.1, .6, .1, lm(0x5a3a1e), 0, -.5, .14); club.rotation.x = 1.2; arms[1].add(club);
  Object.assign(P, { body, head, legs, arms });
  return { g, P };
}
function makeWolf() {
  const fur = lm(0x7d7f88), furD = lm(0x55565e), eye = lm(0xffd84a, 0x704a00);
  const g = new THREE.Group(), P = { mats: [fur, furD] };
  const body = box(.5, .48, 1.15, fur, 0, .7, 0); g.add(body);
  const head = pivot(0, .86, .6); head.add(box(.4, .38, .42, fur, 0, .05, .16), box(.24, .2, .32, furD, 0, -.04, .48));
  head.add(box(.07, .07, .02, eye, -.11, .12, .38), box(.07, .07, .02, eye, .11, .12, .38));
  for (const s of [-1, 1]) head.add(box(.1, .2, .08, furD, s * .13, .32, .06));
  g.add(head);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const p = pivot(sx * .17, .5, sz * .42, box(.13, .5, .14, furD, 0, -.24, 0)); g.add(p); return p; });
  const tail = pivot(0, .82, -.58, box(.12, .12, .5, fur, 0, 0, -.24)); tail.rotation.x = .6; g.add(tail);
  Object.assign(P, { body, head, legs, arms: [], tail });
  return { g, P };
}
function makeGolem() {
  const rock = lm(0x8c8a85), rockD = lm(0x6e6c68), moss = lm(0x5d8a3a), glow = lm(0x9ff6ff, 0x3fd6ff);
  const g = new THREE.Group(), P = { mats: [rock, rockD, moss] };
  const body = box(1.7, 1.4, 1.1, rock, 0, 2.05, 0); g.add(body);
  body.add(box(1.75, .25, 1.15, moss, 0, .65, 0), box(.35, .35, .05, glow, 0, .1, .56));
  const head = pivot(0, 2.8, .1); head.add(box(.8, .7, .75, rockD, 0, .3, 0), box(.16, .1, .03, glow, -.18, .36, .38), box(.16, .1, .03, glow, .18, .36, .38));
  g.add(head);
  const legs = [-1, 1].map(s => { const p = pivot(s * .45, 1.35, 0, box(.62, 1.35, .7, rockD, 0, -.67, 0)); g.add(p); return p; });
  const arms = [-1, 1].map(s => { const p = pivot(s * 1.1, 2.55, 0, box(.6, 1.7, .64, rock, 0, -.8, 0)); p.children[0].add(box(.7, .5, .7, rockD, 0, -.95, 0)); g.add(p); return p; });
  Object.assign(P, { body, head, legs, arms });
  return { g, P };
}
const MAKERS = { goblin: makeGoblin, wolf: makeWolf, golem: makeGolem };

const _v = new THREE.Vector3(), _q = new THREE.Quaternion();
const COL_FROZEN = new THREE.Color(0xbfe6ff), COL_BURN = new THREE.Color(0xff5a1a), COL_SHOCK = new THREE.Color(0xd9b8ff), COL_HIT = new THREE.Color(0xffffff);

export class Monsters {
  constructor(RAPIER, world, scene, tags, kcc, fx) {
    this.R = RAPIER; this.world = world; this.scene = scene; this.tags = tags; this.kcc = kcc; this.fx = fx;
    this.list = []; this.kills = 0; this.respawn = [];
    this.iceGeo = new THREE.BoxGeometry(1, 1, 1);
    this.iceMat = new THREE.MeshLambertMaterial({ color: 0xd8f2ff, transparent: true, opacity: .55, emissive: 0x2a5a80 });
    this.barBg = new THREE.MeshBasicMaterial({ color: 0x1a1a1a, depthTest: false, transparent: true, opacity: .7 });
    this.barFg = new THREE.MeshBasicMaterial({ color: 0xff4a3a, depthTest: false });
    this.barGeo = new THREE.PlaneGeometry(1, 1);
    for (const [t, d] of Object.entries(TYPES)) for (let i = 0; i < d.count; i++) this.spawn(t);
  }
  randomForest() {
    for (let k = 0; k < 200; k++) {
      const a = Math.random() * 6.283, r = 80 + Math.random() * 62;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (inForest(x, z)) return [x, z];
    }
    return [100, 0];
  }
  spawn(type, x, z) {
    if (x === undefined) [x, z] = this.randomForest();
    const T = TYPES[type], { g, P } = MAKERS[type]();
    const y = groundH(x, z) + .1;
    g.position.set(x, y, z); this.scene.add(g);
    const body = this.world.createRigidBody(this.R.RigidBodyDesc.kinematicPositionBased().setTranslation(x, y + T.hh + T.r, z));
    const col = this.world.createCollider(this.R.ColliderDesc.capsule(T.hh, T.r).setFriction(.5), body);
    const m = { type, T, g, P, body, col, hp: T.hp, x, y, z, yaw: Math.random() * 6.28, ext: new THREE.Vector3(), vy: 0,
      alive: true, tx: x, tz: z, idle: Math.random() * 3, burn: 0, freeze: 0, shock: 0, flee: 0, hitT: 0, phase: Math.random() * 6, barT: 0, air: 0, dmgAcc: 0 };
    m.baseCols = P.mats.map(mt => mt.color.clone());
    this.tags.set(col.handle, { k: 'mon', m });
    // 血條
    const bar = new THREE.Group(), bg = new THREE.Mesh(this.barGeo, this.barBg), fg = new THREE.Mesh(this.barGeo, this.barFg);
    bg.scale.set(1, .13, 1); fg.scale.set(.96, .09, 1); fg.position.z = .001; bar.add(bg, fg); bar.renderOrder = 6; bg.renderOrder = 6; fg.renderOrder = 7;
    bar.visible = false; this.scene.add(bar); m.bar = bar; m.barFg = fg;
    this.list.push(m);
    this.fx.smoke(x, y + 1, z, 1.5);
    return m;
  }
  summon(x, z, n = 6) {
    const kinds = ['goblin', 'goblin', 'goblin', 'wolf', 'wolf', 'golem'];
    let made = 0;
    for (let i = 0; i < n && this.list.filter(m => m.alive).length < 45; i++) {
      const a = i / n * 6.283 + Math.random(), r = 3 + Math.random() * 4;
      const m = this.spawn(kinds[Math.floor(Math.random() * kinds.length)], x + Math.cos(a) * r, z + Math.sin(a) * r);
      m.summoned = true; made++;
      for (let k = 0; k < 10; k++) this.fx.magic(m.x, m.y + 1, m.z, 0xb36bff, 1, 3);
    }
    return made;
  }
  center(m, out = _v) { return out.set(m.x, m.y + m.T.h * .55, m.z); }
  near(x, y, z, r) {
    const out = [];
    for (const m of this.list) if (m.alive) { const dx = m.x - x, dy = m.y + m.T.h * .5 - y, dz = m.z - z; if (dx * dx + dy * dy + dz * dz < (r + m.T.r) ** 2) out.push(m); }
    return out;
  }
  // 傷害與狀態
  damage(m, amt, o = {}) {
    if (!m.alive) { if (o.knock && m.rag) { const v = m.rag.linvel(); m.rag.setLinvel({ x: v.x + o.knock.x, y: v.y + o.knock.y, z: v.z + o.knock.z }, true); } return; }
    if (m.freeze > 0 && o.shatter) amt *= 1.5;
    m.hp -= amt; m.hitT = .12; m.barT = 3.5;
    if (o.fire) m.burn = Math.max(m.burn, 4);
    if (o.freeze) { m.freeze = Math.max(m.freeze, o.freeze); m.burn = 0; }
    if (o.shock) m.shock = Math.max(m.shock, o.shock);
    if (o.knock) { const k = 1 / Math.sqrt(m.T.mass); m.ext.x += o.knock.x * k; m.ext.z += o.knock.z * k; m.vy = Math.max(m.vy, o.knock.y * k); if (o.knock.y * k > 1) m.air = .2; }
    if (m.type !== 'golem' && !o.noFlee) m.flee = 3.5;
    if (m.hp <= 0) this.kill(m, o);
  }
  push(m, ax, ay, az, dt) { // 持續力場（龍捲風、黑洞）
    const k = 1 / Math.sqrt(m.T.mass);
    if (!m.alive) { if (m.rag) { const v = m.rag.linvel(); m.rag.setLinvel({ x: v.x + ax * dt, y: v.y + ay * dt, z: v.z + az * dt }, true); } return; }
    m.ext.x += ax * dt * k; m.ext.z += az * dt * k; m.vy += ay * dt * k; if (ay > 0) m.air = .2;
  }
  kill(m, o = {}) {
    m.alive = false; this.kills++; m.bar.visible = false;
    this.tags.delete(m.col.handle); this.world.removeRigidBody(m.body); m.body = null;
    const T = m.T, R = this.R;
    // 布娃娃：身體成為剛體翻滾，四肢癱軟
    const rb = this.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(m.x, m.y + T.h * .5, m.z)
      .setRotation(_q.setFromAxisAngle(_v.set(0, 1, 0), m.yaw)).setLinvel(m.ext.x, Math.max(m.vy, 0) + 2, m.ext.z)
      .setAngvel({ x: (Math.random() - .5) * 8, y: (Math.random() - .5) * 4, z: (Math.random() - .5) * 8 }).setAngularDamping(.6));
    const w = m.type === 'golem' ? [.9, 1.4, .6] : m.type === 'wolf' ? [.28, .3, .65] : [.28, .5, .2];
    const c = this.world.createCollider(R.ColliderDesc.cuboid(...w).setDensity(m.type === 'golem' ? 2 : .8).setFriction(.9).setRestitution(.15), rb);
    this.tags.set(c.handle, { k: 'mon', m });
    m.rag = rb; m.deadT = 0; m.limp = 0;
    if (o.knock) rb.setLinvel({ x: m.ext.x + o.knock.x * .8, y: Math.max(2, o.knock.y * .8 + 2), z: m.ext.z + o.knock.z * .8 }, true);
    if (m.freeze > 0) { m.freeze = .01; }
  }
  remove(m) {
    if (m.ice) { this.scene.remove(m.ice); m.ice = null; }
    if (m.rag) { const c = m.rag.collider(0); if (c) this.tags.delete(c.handle); this.world.removeRigidBody(m.rag); m.rag = null; }
    if (m.body) { this.tags.delete(m.col.handle); this.world.removeRigidBody(m.body); m.body = null; }
    this.scene.remove(m.g); this.scene.remove(m.bar);
    m.g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    const k = this.list.indexOf(m); if (k >= 0) this.list.splice(k, 1);
    if (!m.summoned) this.respawn.push({ type: m.type, t: 9 + Math.random() * 6 });
  }
  tint(m) {
    const P = m.P;
    P.mats.forEach((mt, k) => {
      mt.color.copy(m.baseCols[k]);
      if (m.freeze > 0) mt.color.lerp(COL_FROZEN, .65);
      else if (m.burn > 0) mt.color.lerp(COL_BURN, .25 + Math.random() * .25);
      if (m.shock > 0) mt.color.lerp(COL_SHOCK, .5 + Math.random() * .3);
      if (m.hitT > 0) mt.color.lerp(COL_HIT, .6);
    });
  }
  update(dt, cam, player) {
    for (let n = this.respawn.length - 1; n >= 0; n--) { const r = this.respawn[n]; r.t -= dt; if (r.t <= 0) { this.respawn.splice(n, 1); this.spawn(r.type); } }
    const G = 20;
    for (let n = this.list.length - 1; n >= 0; n--) {
      const m = this.list[n], T = m.T, P = m.P;
      m.hitT -= dt;
      if (!m.alive) {
        const t = m.rag.translation(), r = m.rag.rotation();
        m.g.position.set(t.x, t.y - T.h * .5, t.z); m.g.quaternion.set(r.x, r.y, r.z, r.w);
        // 以質心為軸：把模型往下平移半個身高
        _v.set(0, -T.h * .5, 0).applyQuaternion(m.g.quaternion); m.g.position.set(t.x + _v.x, t.y + _v.y, t.z + _v.z);
        m.deadT += dt; m.limp = Math.min(1, m.limp + dt * 3);
        const av = m.rag.angvel(), wob = Math.sin(m.deadT * 9) * Math.min(1, Math.hypot(av.x, av.z) * .2);
        P.legs.forEach((l, k) => { l.rotation.x = (k % 2 ? 1 : -1) * (.5 * m.limp + wob); l.rotation.z = (k % 2 ? .3 : -.3) * m.limp; });
        P.arms.forEach((a, k) => { a.rotation.z = (k ? -1 : 1) * (1.3 * m.limp + wob * .5); a.rotation.x = -.4 * m.limp; });
        P.head.rotation.x = .5 * m.limp + wob * .3;
        if (m.burn > 0) { m.burn -= dt; if (Math.random() < dt * 12) this.fx.fire(t.x, t.y, t.z, 1); }
        if (m.ice && m.deadT > .05) { this.scene.remove(m.ice); m.ice = null; for (let k = 0; k < 14; k++) this.fx.spark(t.x, t.y, t.z, 0xd8f4ff, 1, 2); }
        this.tint(m);
        if (m.deadT > 4.5) {
          const k = Math.max(0, 1 - (m.deadT - 4.5) / .6); m.g.scale.setScalar(Math.max(.01, k));
          if (Math.random() < .5) this.fx.smoke(t.x, t.y, t.z, T.h * .6);
          if (k <= 0) { for (let i = 0; i < 6; i++) this.fx.smoke(t.x, t.y, t.z, T.h); this.remove(m); }
        }
        continue;
      }
      // 狀態
      if (m.burn > 0) { m.burn -= dt; m.hp -= 9 * dt; m.barT = 2; if (Math.random() < dt * 14) this.fx.fire(m.x + (Math.random() - .5) * T.r * 2, m.y + Math.random() * T.h, m.z + (Math.random() - .5) * T.r * 2, T.h * .6); if (m.hp <= 0) { this.kill(m); continue; } }
      if (m.freeze > 0) {
        m.freeze -= dt;
        if (!m.ice) { m.ice = new THREE.Mesh(this.iceGeo, this.iceMat); m.ice.scale.set(T.r * 3, T.h * 1.15, T.r * 3); this.scene.add(m.ice); }
        m.ice.position.set(m.x, m.y + T.h * .55, m.z);
        if (m.freeze <= 0) { this.scene.remove(m.ice); m.ice = null; for (let k = 0; k < 12; k++) this.fx.spark(m.x, m.y + T.h * .5, m.z, 0xd8f4ff, 1, 1.5); }
      }
      if (m.shock > 0) m.shock -= dt;
      this.tint(m);
      const stunned = m.freeze > 0 || m.shock > 0;
      // AI：在樹林中遊蕩；被打時逃離玩家
      let wx = 0, wz = 0, sp = T.speed;
      if (!stunned) {
        if (m.flee > 0) {
          m.flee -= dt;
          const dx = m.x - player.x, dz = m.z - player.z, d = Math.hypot(dx, dz) + .01;
          wx = dx / d; wz = dz / d; sp *= 1.8;
        } else if (m.idle > 0) { m.idle -= dt; }
        else {
          const dx = m.tx - m.x, dz = m.tz - m.z, d = Math.hypot(dx, dz);
          if (d < 1.2 || (m.stuck || 0) > 2) {
            m.stuck = 0; m.idle = 1 + Math.random() * 4;
            for (let k = 0; k < 10; k++) { const a = Math.random() * 6.28, r = 6 + Math.random() * 14, x = m.x + Math.cos(a) * r, z = m.z + Math.sin(a) * r; if (inForest(x, z) || (m.summoned && k > 6)) { m.tx = x; m.tz = z; break; } }
          } else { wx = dx / d; wz = dz / d; }
        }
      }
      const moving = wx || wz;
      if (moving) { const ty = Math.atan2(wx, wz); let dy = ty - m.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); m.yaw += dy * Math.min(1, dt * 6); }
      // 移動（角色控制器）
      m.vy -= G * dt;
      const fr = m.air > 0 ? .3 : 4; m.ext.multiplyScalar(Math.max(0, 1 - fr * dt));
      const mvx = (wx * sp + m.ext.x) * dt, mvz = (wz * sp + m.ext.z) * dt, mvy = m.vy * dt;
      this.kcc.computeColliderMovement(m.col, { x: mvx, y: mvy, z: mvz });
      const mv = this.kcc.computedMovement(), tr = m.body.translation();
      const nx = tr.x + mv.x, ny = tr.y + mv.y, nz = tr.z + mv.z;
      m.body.setNextKinematicTranslation({ x: nx, y: ny, z: nz });
      if (moving && Math.hypot(mv.x, mv.z) < Math.hypot(mvx, mvz) * .3) m.stuck = (m.stuck || 0) + dt;
      const grounded = this.kcc.computedGrounded();
      m.air -= dt;
      if (grounded && m.vy < 0 && m.air <= 0) m.vy = 0;
      if (mv.y > mvy + .001 && m.vy > 0 && Math.abs(mvy) > .05 && grounded) m.vy = 0;
      if (ny < -25) { m.hp = 0; this.kill(m); continue; }
      m.x = nx; m.y = ny - T.hh - T.r; m.z = nz;
      // 動畫
      const spd = moving && !stunned ? sp : 0;
      if (!stunned) m.phase += dt * (spd * 2.4 + .6);
      const sw = Math.sin(m.phase) * Math.min(1, spd * .4);
      if (m.type === 'wolf') { P.legs.forEach((l, k) => l.rotation.x = (k === 0 || k === 3 ? sw : -sw) * .8); P.tail.rotation.y = Math.sin(m.phase * 1.3) * .4; }
      else { P.legs.forEach((l, k) => l.rotation.x = (k ? sw : -sw) * .7); P.arms.forEach((a, k) => { a.rotation.x = (k ? -sw : sw) * .6; a.rotation.z = 0; }); }
      P.head.rotation.y = !moving ? Math.sin(m.phase * .4) * .5 : 0;
      P.body.position.y = (m.type === 'golem' ? 2.05 : m.type === 'wolf' ? .7 : .72) + Math.abs(Math.sin(m.phase)) * .04 * (spd ? 1 : 0);
      const jit = m.shock > 0 ? (Math.random() - .5) * .08 : 0;
      m.g.position.set(m.x + jit, m.y, m.z + jit);
      m.g.rotation.set(0, m.yaw, 0);
      // 血條
      if (m.barT > 0) {
        m.barT -= dt; m.bar.visible = true;
        m.bar.position.set(m.x, m.y + T.h + .45, m.z); m.bar.quaternion.copy(cam.quaternion);
        const k = Math.max(0, m.hp / T.hp);
        m.bar.scale.setScalar(m.type === 'golem' ? 1.6 : 1);
        m.barFg.scale.x = .96 * k; m.barFg.position.x = -.48 * (1 - k);
      } else m.bar.visible = false;
    }
  }
}
