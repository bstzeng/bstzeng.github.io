// 追加法術：冰霜新星、火牆、火焰九頭蛇、骨矛
import * as THREE from 'three';
import { groundH, MATS } from './world.js';
import { TS } from './trees.js';

const _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const rnd = (a = 1) => (Math.random() - .5) * 2 * a;
const lm = (c, e) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...(e ? { emissive: e } : {}) });

// 點到線段（水平）的距離
function segDist(px, pz, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (pz - a.z) * dz) / L2));
  return Math.hypot(px - (a.x + dx * t), pz - (a.z + dz * t));
}

let spearGeo, spearMat, hydraParts;

export function installExtra(C) {
  const P = C.prototype;

  // ---------- 10 冰霜新星 ----------
  P.nova = function (c, full) {
    const p = this.player.pos.clone(), R = full ? 14 : 7 + c * 5;
    // 一圈往外長的冰刺
    const g = new THREE.Group(); g.position.copy(p);
    const n = Math.round(R * (full ? 4 : 3));
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + rnd(.1), rr = R * (.45 + Math.random() * .55);
      const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      const s = new THREE.Mesh(this.spikeGeo, this.spikeMat); s.castShadow = true;
      s.position.set(x, groundH(p.x + x, p.z + z) - p.y - .3, z);
      s.rotation.set(Math.sin(a) * .5, Math.random() * 6, -Math.cos(a) * .5);
      s.userData.s = .6 + Math.random() * .7 + (full ? .3 : 0); s.userData.d = rr / R * .3; s.scale.set(s.userData.s, .01, s.userData.s);
      g.add(s);
    }
    this.scene.add(g); this.spikes.push({ g, t: 0, p: p.clone() });
    if (this.spikes.length > 18) this.shatterSpike(this.spikes.shift());
    // 冰凍怪物、讓磚結霜變脆
    for (const m of this.mons.near(p.x, p.y + 1, p.z, R)) {
      this.mons.center(m, _v).sub(p).setY(0).normalize();
      this.mons.damage(m, full ? 30 : 20, { freeze: full ? 5 : 3.5, knock: _v2.set(_v.x * 7, 4, _v.z * 7), noFlee: true });
    }
    this.bricks.explode(p.x, p.y + 1, p.z, R, full ? R * .35 : 0, full ? 9 : 7, { frost: true, scorch: false, weak: true });
    for (const i of this.trees.near(p.x, p.z, R)) { const t = this.trees.t[i]; t.heat = 0; }
    // 特效
    const q = this.fx.q;
    for (let i = 0; i < 120 * q; i++) {
      const a = Math.random() * 6.283, sp = R * (2 + Math.random() * 1.2);
      this.fx.emitAdd(p.x, p.y + .4 + Math.random() * 1.2, p.z, Math.cos(a) * sp, rnd(1.5), Math.sin(a) * sp, .45 + Math.random() * .2, .45 + Math.random() * .4, .75, .92, 1, 1, 0, 2.5, .8);
    }
    for (let i = 0; i < 40 * q; i++) { const a = Math.random() * 6.283, sp = R * 1.5; this.fx.emitNorm(p.x, p.y + .2, p.z, Math.cos(a) * sp, .5, Math.sin(a) * sp, 1.2, 1.6, .86, .94, 1, .45, 0, 2, 1.5); }
    this.fx.ring(p.x, p.y, p.z, R * 1.1, 0xbff0ff, .55);
    this.fx.ring(p.x, p.y + .4, p.z, R * .8, 0xffffff, .4);
    this.fx.flash(p.x, p.y + 2, p.z, 0x9fe4ff, 30, R * 2.5, .5);
    this.flashScreen('#bfefff', .15); this.shake(.25);
    this.audio.ice(0); this.audio.whoosh(1);
  };

  // ---------- 11 火牆 ----------
  P.firewall = function (c, full) {
    const h = this.aimGround(42);
    const f = this.camera.getWorldDirection(_v).setY(0).normalize(), r = new THREE.Vector3(-f.z, 0, f.x);
    const L = full ? 20 : 10 + c * 6;
    const a = h.p.clone().addScaledVector(r, -L / 2), b = h.p.clone().addScaledVector(r, L / 2);
    const g = new THREE.Group(); g.position.copy(h.p); g.position.y = groundH(h.p.x, h.p.z) + 1; this.scene.add(g);
    this.zones.push({ kind: 'firewall', g, a, b, len: L, t: 0, dur: full ? 13 : 7 + c * 4, tick: 0, full, L: this.fx.follow(g, 0xff6a20, 30 + L, L * 1.6) });
    // 點燃的瞬間
    for (let i = 0; i < 40 * this.fx.q; i++) { const k = Math.random(); this.fx.fire(a.x + (b.x - a.x) * k, groundH(a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k), a.z + (b.z - a.z) * k, 2.4); }
    this.audio.boom(.4, this.dist(h.p)); this.audio.whoosh(.8);
  };
  P.updFirewall = function (Z, dt) {
    const fade = Math.min(1, Z.t / .3, (Z.dur - Z.t) / .8), q = this.fx.q, { a, b } = Z;
    const n = Math.round(Z.len * 1.3 * q * fade);
    for (let i = 0; i < n; i++) {
      const k = Math.random(), x = a.x + (b.x - a.x) * k + rnd(.3), z = a.z + (b.z - a.z) * k + rnd(.3);
      const y = groundH(x, z);
      this.fx.emitAdd(x, y + Math.random() * .4, z, rnd(.4), 3 + Math.random() * 3.5, rnd(.4), .5 + Math.random() * .4, (1.3 + Math.random()) * (Z.full ? 1.3 : 1), 1, .6, .2, .95, -1.5, 1, -.35, 1);
      if (Math.random() < .12) this.fx.smoke(x, y + 2.5, z, 1.5);
    }
    if (Math.random() < .3) this.fx.spark(a.x + (b.x - a.x) * Math.random(), groundH(a.x, a.z) + 1, a.z + (b.z - a.z) * Math.random(), 0xffb050, 1, 1);
    Z.tick -= dt; if (Z.tick > 0) return; Z.tick = .25;
    // 燒怪物、點燃附近的木頭與樹
    const cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, cy = groundH(cx, cz);
    for (const m of this.mons.near(cx, cy + 1, cz, Z.len / 2 + 2)) if (segDist(m.x, m.z, a, b) < 1.6 + m.T.r) this.mons.damage(m, 7, { fire: true });
    for (const i of this.bricks.queryStatic(cx, cy + 2, cz, Z.len / 2 + 3)) {
      const B = this.bricks;
      if (segDist(B.pos[i * 3], B.pos[i * 3 + 2], a, b) > 1.4 || B.pos[i * 3 + 1] - groundH(B.pos[i * 3], B.pos[i * 3 + 2]) > 4) continue;
      if (Math.random() < .35) B.ignite(i);
      if (B.scorch[i] < .6) { B.scorch[i] += .05; B.writeColor(i); }
    }
    for (const i of this.bricks.dyn) { const B = this.bricks; if (segDist(B.pos[i * 3], B.pos[i * 3 + 2], a, b) < 1.4 && Math.random() < .3) B.ignite(i); }
    for (const i of this.trees.near(cx, cz, Z.len / 2 + 3)) { const t = this.trees.t[i]; if (segDist(t.px, t.pz, a, b) < 2.5) this.trees.ignite(i); }
    const pp = this.player.pos; if (segDist(pp.x, pp.z, a, b) < .9 && Math.abs(pp.y - cy) < 2) this.player.push((pp.x - cx) * .3, 3, (pp.z - cz) * .3);
  };

  // ---------- 12 火焰九頭蛇 ----------
  P.hydra = function (c, full) {
    if (!hydraParts) {
      hydraParts = {
        rock: lm(0x3a2e2a), neck: lm(0xc8401c, 0x4a0c00), head: lm(0xe0522a, 0x5a1400), eye: lm(0xfff080, 0xffc020),
        neckG: new THREE.CylinderGeometry(.16, .24, 1.6, 6).translate(0, .8, 0), headG: new THREE.BoxGeometry(.42, .32, .62), jawG: new THREE.BoxGeometry(.34, .1, .5),
        baseG: new THREE.CylinderGeometry(.8, 1.05, .6, 7).translate(0, .3, 0), eyeG: new THREE.BoxGeometry(.08, .06, .04),
      };
    }
    const H = hydraParts, h = this.aimGround(60), n = full ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + Math.random() * .5, rr = n > 1 ? 2.2 + c : 0;
      const x = h.p.x + Math.cos(a) * rr, z = h.p.z + Math.sin(a) * rr, y = groundH(x, z);
      const g = new THREE.Group(); g.position.set(x, y, z);
      const base = new THREE.Mesh(H.baseG, H.rock); base.castShadow = true; g.add(base);
      const necks = [];
      for (let k = 0; k < 3; k++) {
        const pivot = new THREE.Group(); pivot.position.set((k - 1) * .35, .5, 0); pivot.rotation.z = (k - 1) * -.35;
        const neck = new THREE.Mesh(H.neckG, H.neck); neck.castShadow = true; pivot.add(neck);
        const head = new THREE.Group(); head.position.y = 1.65;
        head.add(new THREE.Mesh(H.headG, H.head));
        const jaw = new THREE.Mesh(H.jawG, H.neck); jaw.position.set(0, -.2, .05); head.add(jaw);
        for (const s of [-1, 1]) { const e = new THREE.Mesh(H.eyeG, H.eye); e.position.set(s * .13, .08, .3); head.add(e); }
        pivot.add(head); g.add(pivot); necks.push({ pivot, head, ph: Math.random() * 6 });
      }
      g.scale.setScalar(.01); this.scene.add(g);
      this.zones.push({ kind: 'hydra', g, p: new THREE.Vector3(x, y, z), necks, t: 0, dur: full ? 15 : 10 + c * 3, cd: .6 + i * .25, yaw: Math.random() * 6, full, nk: 0 });
      for (let k = 0; k < 20 * this.fx.q; k++) this.fx.fire(x + rnd(.8), y, z + rnd(.8), 1.6);
      this.fx.smoke(x, y + 1, z, 2);
    }
    this.fx.ring(h.p.x, h.p.y, h.p.z, 6, 0xff6a30, .5);
    this.audio.boom(.3, this.dist(h.p));
  };
  P.updHydra = function (Z, dt) {
    const grow = Math.min(1, Z.t / .5), end = Math.max(0, (Z.dur - Z.t) / .5);
    Z.g.scale.setScalar(Math.max(.01, Math.min(grow, end, 1)));
    if (Z.t > Z.dur - .5 && Math.random() < .4) this.fx.smoke(Z.p.x, Z.p.y + 1, Z.p.z, 1.5);
    for (const N of Z.necks) { N.ph += dt * 2.5; N.head.rotation.x = Math.sin(N.ph) * .12; N.pivot.rotation.x = Math.sin(N.ph * .7) * .08; }
    // 找目標：優先怪物，沒有就打附近的建築
    if (!Z.tgt || Z.retarget <= 0) {
      Z.retarget = .8; Z.tgt = null;
      let best = null, bd = 34;
      for (const m of this.mons.near(Z.p.x, Z.p.y + 1, Z.p.z, 34)) { const d = this.mons.center(m, _v).distanceTo(Z.p); if (d < bd) { bd = d; best = m; } }
      if (best) Z.tgt = { m: best };
      else {
        const L = this.bricks.queryStatic(Z.p.x, Z.p.y + 4, Z.p.z, 24);
        if (L.length) { const i = L[Math.floor(Math.random() * L.length)], B = this.bricks; Z.tgt = { p: new THREE.Vector3(B.pos[i * 3], B.pos[i * 3 + 1], B.pos[i * 3 + 2]) }; }
      }
    }
    Z.retarget -= dt;
    let tp = null;
    if (Z.tgt) tp = Z.tgt.m ? (Z.tgt.m.alive ? this.mons.center(Z.tgt.m, new THREE.Vector3()) : null) : Z.tgt.p;
    if (Z.tgt && !tp) Z.tgt = null;
    if (tp) {
      const want = Math.atan2(tp.x - Z.p.x, tp.z - Z.p.z); let d = want - Z.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); Z.yaw += d * Math.min(1, dt * 6);
    } else Z.yaw += dt * .4;
    Z.g.rotation.y = Z.yaw;
    Z.cd -= dt;
    if (tp && Z.cd <= 0 && Z.t > .5 && Z.t < Z.dur - .5) {
      Z.cd = Z.full ? .55 : .8;
      const N = Z.necks[Z.nk++ % 3]; N.head.updateMatrixWorld(true);
      const o = N.head.localToWorld(new THREE.Vector3(0, 0, .45));
      const dist = o.distanceTo(tp), dir = tp.clone().sub(o); dir.y += dist * .02; dir.normalize();
      const m = new THREE.Mesh(this.fireGeo, this.fireMat); m.scale.setScalar(.22);
      const gl = new THREE.Mesh(this.fireGeo, this.fireGlow); gl.scale.setScalar(1.8); m.add(gl);
      m.position.copy(o); this.scene.add(m);
      this.proj.push({ kind: 'fire', small: true, m, v: dir.multiplyScalar(30), g: 1, life: 2.5, c: 0, L: null, full: false });
      for (let k = 0; k < 6; k++) this.fx.fire(o.x, o.y, o.z, .8);
      N.ph += 1.2;
      this.audio.hiss?.(this.dist(o));
    }
  };
  P.boomSmall = function (p) {
    this.blast(p, 2.6, 1.7, 11, { fire: true, dmg: 24 });
    this.fx.explosion(p.x, p.y, p.z, 1.5);
    this.audio.boom(.35, this.dist(p));
    this.decalAt(p, 1);
  };

  // ---------- 13 骨矛 ----------
  P.spear = function (c, full) {
    if (!spearGeo) {
      const parts = [new THREE.CylinderGeometry(.05, .07, 2.2, 6).rotateX(Math.PI / 2), new THREE.ConeGeometry(.12, .55, 5).rotateX(Math.PI / 2).translate(0, 0, 1.35)];
      for (let i = 0; i < 4; i++) parts.push(new THREE.TorusGeometry(.09, .03, 4, 6).translate(0, 0, -.7 + i * .35));
      spearGeo = parts; spearMat = lm(0xf2ead6, 0x3a3428);
    }
    const o = this.tip(), a = this.aim(300), d = a.p.clone().sub(o).normalize();
    const m = new THREE.Group(); for (const g of spearGeo) { const k = new THREE.Mesh(g, spearMat); k.castShadow = true; m.add(k); }
    const s = full ? 1.7 : 1 + c * .4; m.scale.setScalar(s);
    m.position.copy(o); m.lookAt(_v.copy(o).add(d)); this.scene.add(m);
    this.proj.push({ kind: 'spear', m, v: d.multiplyScalar(full ? 95 : 80), life: 1.8, budget: full ? 30 : 8 + c * 10, full, s, hitB: new Set(), hitM: new Set(), hitT: new Set() });
    for (let i = 0; i < 12; i++) this.fx.magic(o.x, o.y, o.z, 0xe8dcc0, 1, 1.5, .3, .4);
  };
  // 回傳 true 表示移除
  P.updSpear = function (P, dt) {
    const m = P.m, step = P.v.clone().multiplyScalar(dt), dir = step.clone().normalize();
    let len = step.length(), o = m.position.clone(), stop = false, guard = 0;
    const skip = (col) => { const t = this.tags.get(col.handle); return !(t && ((t.k === 'brick' && P.hitB.has(t.i)) || (t.k === 'mon' && P.hitM.has(t.m)) || (t.k === 'tree' && P.hitT.has(t.i)))); };
    const B = this.bricks, sp = P.v.length();
    while (len > 0 && guard++ < 14) {
      const h = this.ray(o, dir, len, undefined, skip);
      if (!h) break;
      const t = h.tag;
      if (t && t.k === 'brick') {
        P.hitB.add(t.i);
        const M = MATS[B.mat[t.i]];
        B.detach(t.i, dir.x * sp * .3, dir.y * sp * .3 + 1.5, dir.z * sp * .3, 1.6);
        // 矛身粗細：把路徑周圍的磚一起打碎
        const r = P.full ? 1.5 : .9;
        for (const j of B.queryStatic(h.p.x, h.p.y, h.p.z, r)) { P.hitB.add(j); B.detach(j, dir.x * sp * .22 + rnd(2), dir.y * sp * .22 + 1 + Math.random() * 2, dir.z * sp * .22 + rnd(2), 1.6); P.budget -= MATS[B.mat[j]].tough * .35; }
        P.budget -= M.tough;
        for (let i = 0; i < 5; i++) this.fx.spark(h.p.x, h.p.y, h.p.z, 0xfff2d8, 1, 1.4);
        this.fx.dust(h.p.x, h.p.y, h.p.z, .5, 2);
        this.audio.crash(4, this.dist(h.p));
      } else if (t && t.k === 'mon') {
        P.hitM.add(t.m);
        this.mons.damage(t.m, P.full ? 80 : 50, { knock: _v.copy(dir).multiplyScalar(14).setY(4) });
        this.fx.spark(h.p.x, h.p.y, h.p.z, 0xff6050, 8, 1.5);
      } else if (t && t.k === 'tree') {
        P.hitT.add(t.i);
        this.trees.fell(t.i, dir.x * 22, 2, dir.z * 22);
        P.budget -= .5;
      } else { stop = true; o = h.p; break; }
      len -= h.d + .02; o = h.p.clone().addScaledVector(dir, .02);
      if (P.budget <= 0) { stop = true; break; }
    }
    if (stop || P.life <= 0) {
      const p = stop ? o : m.position;
      for (let i = 0; i < 18; i++) this.fx.spark(p.x, p.y, p.z, 0xf2ead6, 1, 2.2);
      this.fx.dust(p.x, p.y, p.z, .8, 4);
      this.scene.remove(m);
      return true;
    }
    m.position.add(step);
    P.v.multiplyScalar(Math.max(.9, 1 - dt * .3));
    for (let i = 0; i < 2 * this.fx.q; i++) this.fx.emitNorm(m.position.x + rnd(.1), m.position.y + rnd(.1), m.position.z + rnd(.1), rnd(.4), rnd(.4), rnd(.4), .5, .35 * P.s, .9, .88, .8, .5, 0, 1, 1.2);
    return false;
  };
}

// ---------- 14 暴風雪、15 雷暴 ----------
function cloud(scale, color, emissive) {
  const g = new THREE.Group(), geo = new THREE.IcosahedronGeometry(1, 0), mat = lm(color, emissive);
  mat.transparent = true; mat.opacity = .95;
  for (let i = 0; i < 9; i++) {
    const b = new THREE.Mesh(geo, mat), a = i / 9 * 6.283;
    b.position.set(Math.cos(a) * scale * (.4 + Math.random() * .5), rnd(scale * .12), Math.sin(a) * scale * (.4 + Math.random() * .5));
    b.scale.set(scale * (.35 + Math.random() * .25), scale * (.18 + Math.random() * .1), scale * (.35 + Math.random() * .25));
    g.add(b);
  }
  g.userData.mat = mat; return g;
}
export function installWeather(C) {
  const P = C.prototype;
  P.blizzard = function (c, full) {
    const h = this.aimGround(130), R = full ? 12 : 7 + c * 4;
    const g = cloud(R * 1.1, 0xc9d6e2, 0x2a3440); g.position.set(h.p.x, h.p.y + 24, h.p.z); g.scale.setScalar(.01); this.scene.add(g);
    this.zones.push({ kind: 'blizzard', g, p: h.p.clone(), R, t: 0, dur: full ? 11 : 6 + c * 3, rate: full ? 46 : 22 + c * 14, acc: 0, full });
  };
  P.updBlizzard = function (Z, dt) {
    const fade = Math.min(1, Z.t / .6, (Z.dur - Z.t) / .8), { p, R } = Z;
    Z.g.scale.setScalar(Math.max(.01, fade)); Z.g.rotation.y += dt * .15;
    if (Z.t > .6 && Z.t < Z.dur - .6) Z.acc += Z.rate * dt;
    while (Z.acc >= 1) {
      Z.acc--;
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * R;
      const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
      const m = new THREE.Mesh(this.iceGeo, this.iceMat); m.scale.setScalar(Z.full ? 1.6 : 1.3);
      m.position.set(x + 3, p.y + 22, z + 1.5);
      const v = new THREE.Vector3(-3 / .55, -22 / .55, -1.5 / .55);
      m.lookAt(_v.copy(m.position).add(v)); this.scene.add(m);
      this.proj.push({ kind: 'shard', m, v, g: 0, life: 1.6, c: 0, full: Z.full });
    }
    const q = this.fx.q;
    for (let i = 0; i < 14 * q * fade; i++) {
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * R * 1.2;
      this.fx.emitNorm(p.x + Math.cos(a) * r, p.y + Math.random() * 18, p.z + Math.sin(a) * r, -Math.sin(a) * 6 - 2, -4 - Math.random() * 3, Math.cos(a) * 6, 1.4, .3 + Math.random() * .25, .95, .97, 1, .85, 0, .3, 0);
    }
    if (Math.random() < .3 * fade) this.fx.emitNorm(p.x + rnd(R), p.y + .3, p.z + rnd(R), rnd(3), .5, rnd(3), 1.6, 2.4, .92, .95, 1, .3, 0, 1, 1.2);
    Z.snd = Math.max(0, 1 - this.dist(p) / 90) * fade * .8;
  };
  P.hitShard = function (h) {
    const p = h.p, t = h.tag, B = this.bricks;
    if (t && t.k === 'brick') {
      const i = t.i, M = MATS[B.mat[i]];
      B.frost[i] = 1; B.writeColor(i);
      if (M.tough < .9 || Math.random() < .35) B.detach(i, rnd(2), -4, rnd(2), 1.2);
    }
    B.explode(p.x, p.y, p.z, 1.6, 1, 7, { frost: true, scorch: false, weak: true });
    for (const m of this.mons.near(p.x, p.y, p.z, 1.8)) this.mons.damage(m, 7, { freeze: 1.6, noFlee: true });
    if (t && t.k === 'tree' && Math.random() < .15) this.trees.fell(t.i, rnd(6), 0, rnd(6));
    for (let i = 0; i < 4; i++) this.fx.spark(p.x, p.y + .2, p.z, 0xe0f6ff, 1, 1.2);
    if (Math.random() < .25) this.audio.ice(this.dist(p) + 10);
  };

  P.storm = function (c, full) {
    const g = cloud(full ? 9 : 7, 0x3c3a52, 0x0c0a1a); g.scale.setScalar(.01); this.scene.add(g);
    const pp = this.player.pos; g.position.set(pp.x, pp.y + 16, pp.z);
    this.zones.push({ kind: 'storm', g, t: 0, dur: full ? 20 : 11 + c * 5, cd: .8, every: full ? .55 : 1.2 - c * .4, range: full ? 34 : 26, full, glow: 0 });
    this.audio.thunder(30, .5);
  };
  P.updStorm = function (Z, dt) {
    const fade = Math.min(1, Z.t / .8, (Z.dur - Z.t) / .8), pp = this.player.pos;
    Z.g.scale.setScalar(Math.max(.01, fade));
    Z.g.position.lerp(_v.set(pp.x, pp.y + 16, pp.z), Math.min(1, dt * 1.5)); Z.g.rotation.y += dt * .1;
    Z.glow = Math.max(0, Z.glow - dt * 4);
    Z.g.userData.mat.emissive.setRGB(.05 + Z.glow * .7, .04 + Z.glow * .6, .1 + Z.glow);
    // 雨
    const cp = Z.g.position;
    for (let i = 0; i < 10 * this.fx.q * fade; i++) this.fx.emitNorm(cp.x + rnd(8), cp.y - 1 - Math.random() * 3, cp.z + rnd(8), 0, -26, 0, .7, .14, .65, .72, .9, .55, 0, 0, 0);
    Z.cd -= dt;
    if (Z.cd > 0 || Z.t < .8 || Z.t > Z.dur - .6) return;
    Z.cd = Z.every * (.7 + Math.random() * .6);
    // 目標：附近的怪物，否則建築或地面
    let tgt = null, bd = Z.range;
    for (const m of this.mons.near(pp.x, pp.y, pp.z, Z.range)) { const d = this.mons.center(m, _v).distanceTo(pp); if (d < bd && d > 2.5) { bd = d; tgt = m; } }
    let tp;
    if (tgt) tp = this.mons.center(tgt, new THREE.Vector3());
    else {
      const L = this.bricks.queryStatic(pp.x, pp.y + 4, pp.z, 22).filter(i => Math.hypot(this.bricks.pos[i * 3] - pp.x, this.bricks.pos[i * 3 + 2] - pp.z) > 4);
      if (L.length) { const i = L[Math.floor(Math.random() * L.length)]; tp = new THREE.Vector3(this.bricks.pos[i * 3], this.bricks.pos[i * 3 + 1], this.bricks.pos[i * 3 + 2]); }
      else { const a = Math.random() * 6.283, r = 6 + Math.random() * 14; tp = new THREE.Vector3(pp.x + Math.cos(a) * r, 0, pp.z + Math.sin(a) * r); tp.y = groundH(tp.x, tp.z); }
    }
    const top = cp.clone().add(_v.set(rnd(4), -1, rnd(4)));
    const dir = tp.clone().sub(top), dl = dir.length(); dir.divideScalar(dl);
    const h = this.ray(top, dir, dl + 1) || { p: tp, n: UP, tag: null };
    this.fx.bolt(this.fx.jag(top, h.p, 18, 1.3), 0xcdbcff, Z.full ? .3 : .24, .25);
    Z.glow = 1;
    if (tgt && tgt.alive) this.mons.damage(tgt, Z.full ? 60 : 42, { shock: 1.5, knock: _v2.set(0, 5, 0) });
    this.boltHit(h, Z.full ? 1 : .5, Z.full);
    this.fx.flash(h.p.x, h.p.y + 1, h.p.z, 0xb8a0ff, 45, 30, .3);
    this.flashScreen('#c9b8ff', .1);
    this.audio.thunder(this.dist(h.p), .6);
  };
}
