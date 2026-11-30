// 法術：投射物、範圍效果、持續力場
import * as THREE from 'three';
import { groundH, MAT, MATS } from './world.js';
import { ST } from './bricks.js';
import { TS } from './trees.js';
import { installExtra, installWeather } from './spells2.js';

export const SPELLS = [
  { id: 'fire',    name: '火球',   color: 0xff7a2a, css: '#ff8a3a' },
  { id: 'ice',     name: '冰錐',   color: 0x8fe0ff, css: '#8fe0ff' },
  { id: 'bolt',    name: '閃電鏈', color: 0xc38bff, css: '#c38bff' },
  { id: 'meteor',  name: '隕石',   color: 0xff9a3a, css: '#ffb050', ground: true },
  { id: 'tornado', name: '龍捲風', color: 0xbfe3ff, css: '#cfe9ff', ground: true },
  { id: 'void',    name: '黑洞',   color: 0xa25cff, css: '#b678ff', ground: true },
  { id: 'wall',    name: '土牆',   color: 0xc49a6c, css: '#d6a874', ground: true },
  { id: 'blink',   name: '閃現',   color: 0xe0b0ff, css: '#e6bcff', ground: true },
  { id: 'repair',  name: '修復',   color: 0xffd76a, css: '#ffd76a', ground: true },
  { id: 'nova',     name: '冰霜新星', color: 0x9feaff, css: '#9feaff' },
  { id: 'firewall', name: '火牆',     color: 0xff5a20, css: '#ff6a30', ground: true },
  { id: 'hydra',    name: '火焰九頭蛇', color: 0xff4a2a, css: '#ff5a3a', ground: true },
  { id: 'spear',    name: '骨矛',     color: 0xf0e6cf, css: '#efe3c8' },
  { id: 'blizzard', name: '暴風雪',   color: 0xbfe8ff, css: '#bfe8ff', ground: true },
  { id: 'storm',    name: '雷暴',     color: 0x9f8cff, css: '#a894ff' },
];

const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const rnd = (a = 1) => (Math.random() - .5) * 2 * a;

function runeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); g.translate(128, 128); g.strokeStyle = '#fff'; g.fillStyle = '#fff';
  g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 120, 0, 6.283); g.stroke();
  g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 104, 0, 6.283); g.stroke();
  g.beginPath(); g.arc(0, 0, 62, 0, 6.283); g.stroke();
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, b = a + 6.283 / 3 * 2; g.beginPath(); g.moveTo(Math.cos(a) * 104, Math.sin(a) * 104); g.lineTo(Math.cos(a + 2.094) * 104, Math.sin(a + 2.094) * 104); g.stroke(); }
  g.font = 'bold 15px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const glyph = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; g.save(); g.rotate(a); g.fillText(glyph[i % glyph.length], 0, -112); g.restore(); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.arc(Math.cos(a) * 83, Math.sin(a) * 83, 4, 0, 6.283); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function swirlTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256;
  const g = c.getContext('2d');
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * 128, w = 4 + Math.random() * 16, a = .12 + Math.random() * .4;
    const gr = g.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.save(); g.transform(1, 0, -.6, 1, 0, 0); g.fillRect(x - w, 0, w * 2 + 160, 256); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export class Caster {
  constructor(ctx) {
    Object.assign(this, ctx);
    this.proj = []; this.zones = []; this.spikes = []; this.meteors = [];
    this.rune = runeTexture(); this.swirl = swirlTexture();
    this.marker = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: this.rune, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.marker.visible = false; this.marker.renderOrder = 5; this.scene.add(this.marker);
    this.fireGeo = new THREE.IcosahedronGeometry(1, 1);
    this.fireMat = new THREE.MeshBasicMaterial({ color: 0xffb347, fog: false });
    this.fireGlow = new THREE.MeshBasicMaterial({ color: 0xff5a1a, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    this.iceGeo = new THREE.OctahedronGeometry(1, 0); this.iceGeo.scale(.16, .16, .9);
    this.iceMat = new THREE.MeshLambertMaterial({ color: 0xbfeeff, emissive: 0x3a8ac0, flatShading: true });
    this.spikeGeo = new THREE.ConeGeometry(.45, 2.4, 5); this.spikeGeo.translate(0, 1.0, 0);
    this.spikeMat = new THREE.MeshLambertMaterial({ color: 0xcdeeff, emissive: 0x1d4f70, flatShading: true, transparent: true, opacity: .9 });
    this.rockGeo = new THREE.IcosahedronGeometry(1, 0);
    this.rockMat = new THREE.MeshLambertMaterial({ color: 0x4a3a33, emissive: 0x7a2a08, flatShading: true });
  }

  // ---- 瞄準 ----
  ray(origin, dir, max, excl, pred) {
    const R = this.RAPIER;
    const hit = this.world.castRayAndGetNormal(new R.Ray(origin, dir), max, true, undefined, undefined, excl ?? this.player.col, undefined, pred);
    if (!hit) return null;
    const t = hit.timeOfImpact ?? hit.toi;
    return { p: new THREE.Vector3(origin.x + dir.x * t, origin.y + dir.y * t, origin.z + dir.z * t), n: new THREE.Vector3(hit.normal.x, hit.normal.y, hit.normal.z), d: t, tag: this.tags.get(hit.collider.handle), col: hit.collider };
  }
  aim(max = 220) {
    const o = this.camera.position, d = this.camera.getWorldDirection(new THREE.Vector3());
    const h = this.ray(o, d, max);
    if (h) return h;
    const p = o.clone().addScaledVector(d, max);
    return { p, n: UP.clone(), d: max, tag: null, miss: true };
  }
  aimGround(max) {
    const h = this.aim(max);
    if (h.miss) { h.p.y = groundH(h.p.x, h.p.z); }
    return h;
  }
  tip(out = new THREE.Vector3()) {
    const c = this.camera; c.updateMatrixWorld();
    return out.set(.3, -.2, -.75).applyMatrix4(c.matrixWorld);
  }
  // 蓄力中：顯示地面魔法陣
  preview(spell, c) {
    const S = SPELLS[spell];
    const id = S.id;
    if (id === 'nova') {
      this.marker.visible = true; this.marker.position.copy(this.player.pos).y += .15; this.marker.scale.setScalar(7 + c * 6);
      this.marker.material.color.set(S.color); this.marker.rotation.y += .04 + c * .06; this.marker.material.opacity = .6 + .4 * Math.sin(performance.now() / 120); return;
    }
    if (!S.ground) { this.marker.visible = false; return; }
    const max = id === 'blink' ? (40 + c * 50) : id === 'wall' ? 38 : 160;
    const h = this.aimGround(max);
    let r = { meteor: 3.5 + c * 3.5, tornado: 2.5 + c * 2, void: 3 + c * 3, wall: 1.5, blink: 1.1, repair: 6 + c * 16, firewall: 1.5, hydra: 3 + c, blizzard: 7 + c * 4 }[id];
    this.marker.visible = true; this.marker.position.copy(h.p).addScaledVector(h.n.y > .4 ? h.n : UP, .12);
    this.marker.scale.setScalar(r); this.marker.material.color.set(S.color);
    this.marker.rotation.y += .03 + c * .06;
    if (id === 'wall' || id === 'firewall') { const f = this.camera.getWorldDirection(_v); this.marker.scale.set(id === 'wall' ? 4 + c * 4 : 5 + c * 4, 1, 1.5); this.marker.rotation.y = Math.atan2(f.x, f.z); }
    this.marker.material.opacity = .6 + .4 * Math.sin(performance.now() / 120);
  }
  hidePreview() { this.marker.visible = false; }

  cast(spell, c) {
    const id = SPELLS[spell].id, full = c >= .999;
    this.hidePreview();
    this.audio.cast(id, c);
    this[id](c, full);
  }

  // ---------- 1 火球 ----------
  fire(c, full) {
    const o = this.tip(), a = this.aim(300), d = a.p.clone().sub(o).normalize();
    const s = .35 + c * .55;
    const m = new THREE.Mesh(this.fireGeo, this.fireMat); m.scale.setScalar(s);
    const g = new THREE.Mesh(this.fireGeo, this.fireGlow); g.scale.setScalar(1.8); m.add(g);
    m.position.copy(o); this.scene.add(m);
    const L = this.fx.follow(m, 0xff7a2a, 12 + c * 20, 14 + c * 10);
    this.proj.push({ kind: 'fire', m, v: d.multiplyScalar(36 - c * 10), g: 2.5, life: 4, c, L, full });
  }
  boomFire(p, c, full) {
    const r = 3.2 + c * 3.2, br = 2.4 + c * 2.4, f = 15 + c * 15;
    this.blast(p, r, br, f, { fire: true, dmg: 45 + c * 70 });
    this.fx.explosion(p.x, p.y, p.z, r * .8);
    if (full) for (let i = 0; i < 10; i++) this.fx.fire(p.x + rnd(r * .6), p.y + Math.random() * 2, p.z + rnd(r * .6), 2.5);
    this.audio.boom(r / 3, this.dist(p));
    this.decalAt(p, r * .55);
  }
  // 通用爆炸：磚、樹、怪物、玩家
  blast(p, r, br, f, o = {}) {
    this.bricks.explode(p.x, p.y, p.z, r, br, f, o);
    this.trees.explode(p.x, p.y, p.z, r, f, o);
    for (const m of this.mons.near(p.x, p.y, p.z, r + 1)) {
      this.mons.center(m, _v); _v.sub(p); const d = _v.length() + .01, k = Math.max(0, 1 - d / (r + 1));
      _v.normalize();
      this.mons.damage(m, (o.dmg || 40) * (.35 + .65 * k), { fire: o.fire, freeze: o.freeze, knock: _v2.set(_v.x * f * k, f * k * .55 + 3, _v.z * f * k) });
    }
    const pp = this.player.eye(_v3).sub(p), pd = pp.length();
    if (pd < r * 1.7) { pp.normalize(); const k = (1 - pd / (r * 1.7)) * f * .55; this.player.push(pp.x * k, Math.max(2, pp.y * k + k * .4), pp.z * k); }
    this.shake(Math.min(1, (f / 30) * Math.max(0, 1 - pd / (r * 6))));
    const nd = this.bricks.dyn.length; if (nd) this.audio.crash(Math.min(20, nd), this.dist(p));
  }
  decalAt(p, r) { const gy = groundH(p.x, p.z); if (Math.abs(p.y - gy) < 1.5) this.fx.decal(p.x, gy, p.z, r); }
  dist(p) { return p.distanceTo(this.camera.position); }

  // ---------- 2 冰錐 ----------
  ice(c, full) {
    const o = this.tip(), a = this.aim(300), d = a.p.clone().sub(o).normalize();
    const n = full ? 7 : c > .5 ? 3 : 1;
    const right = _v3.crossVectors(d, UP).normalize().clone();
    for (let i = 0; i < n; i++) {
      const off = n === 1 ? 0 : (i / (n - 1) - .5) * (full ? .42 : .2);
      const dd = d.clone().applyAxisAngle(UP, off).addScaledVector(UP, rnd(.015)).normalize();
      const m = new THREE.Mesh(this.iceGeo, this.iceMat); m.position.copy(o).addScaledVector(right, off * .5);
      m.scale.setScalar(full ? 1.3 : 1); m.lookAt(_v.copy(m.position).add(dd)); this.scene.add(m);
      this.proj.push({ kind: 'ice', m, v: dd.multiplyScalar(64), g: 1, life: 2.5, c, pierce: 0, hit: new Set(), full });
    }
  }
  hitIce(P, h) {
    const t = h.tag;
    this.fx.magic(h.p.x, h.p.y, h.p.z, 0xdff6ff, 10, 3, .3, .5, 6);
    this.audio.ice(this.dist(h.p));
    if (t && t.k === 'brick') {
      const i = t.i, M = MATS[this.bricks.mat[i]];
      this.bricks.frost[i] = 1; this.bricks.writeColor(i);
      if (M.tough < .9 || P.full) { const v = P.v.clone().normalize().multiplyScalar(10 / Math.sqrt(M.dens)); this.bricks.detach(i, v.x, v.y + 1, v.z, 1); }
      else this.fx.spark(h.p.x, h.p.y, h.p.z, 0xffffff, 6, 1.2);
    } else if (t && t.k === 'tree') {
      const tr = this.trees.t[t.i]; tr.heat = 0;
    } else {
      this.spikeField(h.p, h.n, P.full ? 9 : 3, P.full ? 2.6 : 1.4);
    }
    if (P.full) this.bricks.explode(h.p.x, h.p.y, h.p.z, 2.5, 0, 0, { frost: true, scorch: false });
    for (const m of this.mons.near(h.p.x, h.p.y, h.p.z, P.full ? 3 : 1.5)) this.mons.damage(m, 8, { freeze: 2 });
  }
  spikeField(p, n, cnt, r) {
    const g = new THREE.Group(); g.position.copy(p);
    if (n.y < .6) g.quaternion.setFromUnitVectors(UP, n);
    for (let i = 0; i < cnt; i++) {
      const s = new THREE.Mesh(this.spikeGeo, this.spikeMat); s.castShadow = true;
      const a = Math.random() * 6.28, rr = i ? Math.random() * r : 0;
      s.position.set(Math.cos(a) * rr, -.3, Math.sin(a) * rr); s.rotation.set(rnd(.45), Math.random() * 6, rnd(.45));
      s.scale.setScalar((i ? .6 + Math.random() * .6 : 1.2) * (r > 2 ? 1.3 : 1)); s.userData.s = s.scale.x; s.scale.y = .01;
      g.add(s);
    }
    this.scene.add(g); this.spikes.push({ g, t: 0, p: p.clone() });
    for (const m of this.mons.near(p.x, p.y, p.z, r + 1)) this.mons.damage(m, 15, { freeze: 2.5, knock: _v.set(0, 6, 0) });
    if (this.spikes.length > 18) this.shatterSpike(this.spikes.shift());
  }
  shatterSpike(s) {
    this.scene.remove(s.g);
    for (let i = 0; i < 10; i++) this.fx.spark(s.p.x + rnd(1), s.p.y + Math.random() * 2, s.p.z + rnd(1), 0xe0f6ff, 1, 1.5);
  }

  // ---------- 3 閃電鏈 ----------
  bolt(c, full) {
    const o = this.tip(), h = this.aim(140);
    const hits = new Set(), chain = [o.clone()];
    let cur = null;
    if (h.tag && h.tag.k === 'mon' && h.tag.m.alive) cur = h.tag.m;
    else { let best = null, bd = 3.5; for (const m of this.mons.near(h.p.x, h.p.y, h.p.z, 3.5)) { const d = this.mons.center(m, _v).distanceTo(h.p); if (d < bd) { bd = d; best = m; } } cur = best; }
    const jumps = full ? 9 : 3 + Math.round(c * 3), range = full ? 17 : 12, dmg = 30 + c * 20;
    if (!cur) {
      chain.push(h.p.clone());
      this.boltHit(h, c, full);
    }
    while (cur && hits.size < jumps + 1) {
      hits.add(cur);
      const p = this.mons.center(cur, new THREE.Vector3()); chain.push(p);
      const dir = p.clone().sub(chain[chain.length - 2]).normalize();
      this.mons.damage(cur, dmg, { shock: 1.4, knock: dir.multiplyScalar(4).setY(2) });
      this.fx.spark(p.x, p.y, p.z, 0xe8d0ff, 8, 2);
      let nx = null, nd = range;
      for (const m of this.mons.near(p.x, p.y, p.z, range)) if (!hits.has(m) && m.alive) { const d = this.mons.center(m, _v).distanceTo(p); if (d < nd) { nd = d; nx = m; } }
      cur = nx;
    }
    for (let i = 0; i < chain.length - 1; i++) this.fx.bolt(this.fx.jag(chain[i], chain[i + 1], 14, i ? .9 : .5), 0xc9a6ff, i ? .16 : .2, .22);
    const end = chain[chain.length - 1];
    this.fx.flash(end.x, end.y + 1, end.z, 0xb88aff, 40, 30, .25);
    this.flashScreen('#c9a6ff', .18);
    this.audio.thunder(this.dist(end), c);
    if (full && hits.size === 0) {
      // 蓄滿：天降雷擊
      for (let i = 0; i < 4; i++) setTimeout(() => {
        const p = h.p.clone().add(_v.set(rnd(6), 0, rnd(6))); const top = p.clone().add(_v2.set(rnd(3), 40, rnd(3)));
        const g = this.ray(top, _v3.subVectors(p, top).normalize(), 80) || { p, n: UP, tag: null };
        this.fx.bolt(this.fx.jag(top, g.p, 20, 1.4), 0xd6bcff, .3, .3);
        this.boltHit(g, 1, true); this.audio.thunder(this.dist(g.p), 1); this.flashScreen('#d6bcff', .12);
      }, 120 + i * 140);
    }
  }
  boltHit(h, c, full) {
    const p = h.p, t = h.tag;
    this.bricks.explode(p.x, p.y, p.z, 2 + c, 1.3 + c * .6, 9 + c * 6, { fire: Math.random() < .5 });
    if (t && t.k === 'brick') this.bricks.ignite(t.i);
    if (t && t.k === 'tree') this.trees.ignite(t.i);
    for (let i = 0; i < 14; i++) this.fx.spark(p.x, p.y, p.z, 0xe4ccff, 1, 2.5);
    this.decalAt(p, .9);
    for (const m of this.mons.near(p.x, p.y, p.z, 2.5)) this.mons.damage(m, 25, { shock: 1.2 });
  }

  // ---------- 4 隕石 ----------
  meteor(c, full) {
    const h = this.aimGround(170), f = this.camera.getWorldDirection(_v).setY(0).normalize();
    const n = full ? 5 : 1;
    for (let i = 0; i < n; i++) {
      const tgt = h.p.clone(); if (i) { const a = i / (n - 1) * 6.283; tgt.x += Math.cos(a) * 9; tgt.z += Math.sin(a) * 9; tgt.y = groundH(tgt.x, tgt.z); }
      const start = tgt.clone().add(_v2.set(f.x * 40 + rnd(10), 95, f.z * 40 + rnd(10)));
      const s = (full ? 1.6 : 1.3 + c * .7) * (i ? .75 : 1);
      const m = new THREE.Mesh(this.rockGeo, this.rockMat); m.scale.setScalar(s); m.position.copy(start); m.castShadow = true;
      const g = new THREE.Mesh(this.fireGeo, this.fireGlow); g.scale.setScalar(1.7); m.add(g);
      this.scene.add(m);
      const ring = new THREE.Mesh(this.marker.geometry, new THREE.MeshBasicMaterial({ map: this.rune, color: 0xff5030, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      ring.position.copy(tgt).y += .15; ring.scale.setScalar(4 + c * 3); ring.renderOrder = 5; this.scene.add(ring);
      const dur = 1.25 + i * .22;
      this.meteors.push({ m, start, tgt, t: -i * .25, dur, c: full ? 1 : c, ring, s, L: i === 0 ? this.fx.follow(m, 0xff7030, 30, 40) : null });
    }
    this.audio.meteorFall();
  }
  impactMeteor(M, p) {
    const k = M.s / 1.6, r = 7 * k + 1, br = 5.6 * k + .6, f = 34 * k + 4;
    this.blast(p, r, br, f, { fire: true, dmg: 170 * k });
    this.fx.explosion(p.x, p.y, p.z, r * .9, { light: 0xff7a30 });
    this.fx.dust(p.x, p.y, p.z, r * .6, 30);
    for (let i = 0; i < 24 * this.fx.q; i++) { const a = Math.random() * 6.283; this.fx.emitNorm(p.x, p.y + .3, p.z, Math.cos(a) * r * 2.4, .6, Math.sin(a) * r * 2.4, 1.4, 2.2, .55, .5, .44, .6, 0, 2.2, 1.5); }
    this.fx.ring(p.x, p.y, p.z, r * 2.2, 0xffc070, .7);
    for (let i = 0; i < 6; i++) this.fx.fire(p.x + rnd(r * .4), p.y, p.z + rnd(r * .4), 3);
    this.decalAt(p, r * .7);
    this.audio.boom(r / 2.4, this.dist(p));
    this.flashScreen('#ffb070', .2 * k);
  }

  // ---------- 5 龍捲風 ----------
  tornado(c, full) {
    const h = this.aimGround(120), f = this.camera.getWorldDirection(_v).setY(0).normalize();
    const R = 2.6 + c * 2.2, H = 15 + c * 8;
    const g = new THREE.Group();
    const mk = (rt, rb, op, sp) => {
      const t = this.swirl.clone(); t.needsUpdate = true; t.repeat.set(2, 1);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, H, 24, 6, true).translate(0, H / 2, 0), new THREE.MeshBasicMaterial({ map: t, color: 0xc9cfd2, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false }));
      m.userData.sp = sp; m.userData.t = t; g.add(m); return m;
    };
    mk(R * 1.9, R * .35, .72, 3.2); mk(R * 1.5, R * .25, .6, -2.1); mk(R * 2.2, R * .55, .4, 1.6); mk(R * 1.1, R * .2, .5, 4.4);
    g.position.copy(h.p); this.scene.add(g);
    this.zones.push({ kind: 'tornado', g, p: h.p.clone(), dir: f.clone(), t: 0, dur: full ? 15 : 8 + c * 5, R, H, budget: 0, rate: full ? 34 : 14 + c * 12, c, full, wob: Math.random() * 6 });
  }
  updTornado(Z, dt) {
    const gy = groundH(Z.p.x, Z.p.z);
    Z.wob += dt;
    Z.p.addScaledVector(Z.dir, 3.2 * dt); Z.p.x += Math.sin(Z.wob * .9) * dt * 2.2; Z.p.z += Math.cos(Z.wob * .7) * dt * 2.2;
    Z.p.y = gy;
    const fade = Math.min(1, Z.t / .6, (Z.dur - Z.t) / .8);
    Z.g.position.copy(Z.p); Z.g.scale.set(fade, Math.max(.05, fade), fade);
    for (const m of Z.g.children) { m.rotation.y += m.userData.sp * dt; m.userData.t.offset.y -= dt * .6; }
    const R = Z.R * fade, H = Z.H, cx = Z.p.x, cz = Z.p.z;
    // 拔起靜止的磚
    Z.budget += Z.rate * dt * fade;
    if (Z.budget >= 1) {
      const cand = this.bricks.queryStatic(cx, gy + H * .45, cz, H * .6).filter(i => {
        const y = this.bricks.pos[i * 3 + 1] - gy; if (y > H) return false;
        const rr = R * (.55 + .7 * y / H), dx = this.bricks.pos[i * 3] - cx, dz = this.bricks.pos[i * 3 + 2] - cz;
        return dx * dx + dz * dz < rr * rr;
      });
      cand.sort(() => Math.random() - .5);
      while (Z.budget >= 1 && cand.length) {
        const i = cand.pop(); Z.budget -= MATS[this.bricks.mat[i]].tough;
        const dx = this.bricks.pos[i * 3] - cx, dz = this.bricks.pos[i * 3 + 2] - cz, d = Math.hypot(dx, dz) + .1;
        this.bricks.detach(i, -dz / d * 8, 5, dx / d * 8, 2);
      }
      Z.budget = Math.min(Z.budget, 3);
    }
    // 力場
    const field = (x, y, z, out, kk = 1) => {
      const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz) + .05, hy = y - gy;
      const reach = R * 2.4 + 2; if (d > reach || hy > H + 8 || hy < -3) return false;
      const near = 1 - d / reach;
      const tx = -dz / d, tz = dx / d, inw = (d - R * .8) * 1.8;
      let up = d < R * 1.6 ? 13 : 4 * near;
      let out_ = 0;
      if (hy > H * .85) { up = -1; out_ = 14; }
      out.set(tx * 15 * near - dx / d * inw * near + dx / d * out_, up * near * kk + (hy > H * .85 ? 0 : 0), tz * 15 * near - dz / d * inw * near + dz / d * out_);
      return true;
    };
    const B = this.bricks;
    for (const i of B.dyn) {
      if (!field(B.pos[i * 3], B.pos[i * 3 + 1], B.pos[i * 3 + 2], _v)) continue;
      const b = B.body[i], v = b.linvel(), k = Math.min(1, dt * 2.5);
      b.setLinvel({ x: v.x + (_v.x - v.x) * k, y: v.y + (_v.y - v.y) * k + 9.8 * dt * .6, z: v.z + (_v.z - v.z) * k }, true);
    }
    for (const i of this.trees.near(cx, cz, R * 1.1)) if (this.trees.t[i].state === TS.STAND) this.trees.fell(i, rnd(5), 9, rnd(5), true);
    for (const i of this.trees.dyn) {
      const t = this.trees.t[i]; if (!field(t.px, t.py + 2, t.pz, _v)) continue;
      const b = t.body, v = b.linvel(), k = Math.min(1, dt * 1.5);
      b.setLinvel({ x: v.x + (_v.x - v.x) * k, y: v.y + (_v.y - v.y) * k + 9.8 * dt * .5, z: v.z + (_v.z - v.z) * k }, true);
    }
    for (const m of this.mons.list) {
      const y = m.alive ? m.y + 1 : m.rag.translation().y;
      const x = m.alive ? m.x : m.rag.translation().x, z = m.alive ? m.z : m.rag.translation().z;
      if (!field(x, y, z, _v)) continue;
      if (m.alive) { m.ext.lerp(_v2.set(_v.x, 0, _v.z), Math.min(1, dt * 2)); m.vy += (_v.y * 1.4 - m.vy) * Math.min(1, dt * 2); m.air = .3; m.dmgAcc += dt; if (m.dmgAcc > .5) { m.dmgAcc = 0; this.mons.damage(m, 5, { noFlee: true }); } }
      else this.mons.push(m, _v.x, _v.y + 4, _v.z, dt * 2);
    }
    const pe = this.player.pos;
    if (field(pe.x, pe.y + 1, pe.z, _v, .9)) this.player.wind(_v.x * .8, _v.y, _v.z * .8, dt);
    // 粒子
    const q = this.fx.q;
    for (let i = 0; i < 10 * q; i++) {
      const a = Math.random() * 6.283, hy = Math.random() * H * fade, rr = R * (.4 + .9 * hy / H);
      const x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
      this.fx.emitNorm(x, gy + hy, z, -Math.sin(a) * 12, 2, Math.cos(a) * 12, .6, 1 + hy / H * 2, .72, .7, .66, .35, 0, .8, 1);
    }
    for (let i = 0; i < 3 * q; i++) { const a = Math.random() * 6.283; this.fx.emitNorm(cx + Math.cos(a) * R * 1.2, gy + .2, cz + Math.sin(a) * R * 1.2, -Math.sin(a) * 8, 1, Math.cos(a) * 8, 1, 1.6, .62, .55, .45, .5, 0, 1, 1.5); }
    Z.snd = Math.max(0, 1 - this.dist(Z.p) / 80) * fade;
  }

  // ---------- 6 黑洞 ----------
  void(c, full) {
    const h = this.aimGround(120);
    const p = h.p.clone().addScaledVector(h.n.y > .3 ? h.n : UP, 3);
    const R = full ? 19 : 11 + c * 5;
    const g = new THREE.Group(); g.position.copy(p);
    const core = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
    const disk = new THREE.Mesh(new THREE.RingGeometry(1.2, 3.6, 64, 1), new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform float t; varying vec2 vU; void main(){ float r = length(vU); float a = atan(vU.y, vU.x);
        float s = 0.5 + 0.5 * sin(a * 3.0 - r * 3.5 + t * 6.0); float k = smoothstep(3.6, 1.3, r) * smoothstep(1.15, 1.5, r);
        vec3 c = mix(vec3(0.55, 0.2, 1.0), vec3(1.0, 0.75, 0.45), smoothstep(2.6, 1.3, r)); gl_FragColor = vec4(c * (0.5 + s), k * (0.55 + 0.45 * s)); }`,
    }));
    disk.rotation.x = -Math.PI / 2 + .35;
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0x8a40ff, transparent: true, opacity: .18, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    halo.scale.setScalar(2.2);
    g.add(core, disk, halo); g.scale.setScalar(.01); this.scene.add(g);
    this.zones.push({ kind: 'void', g, core, disk, halo, p, t: 0, dur: full ? 8.5 : 5 + c * 2, R, budget: 0, rate: full ? 45 : 18 + c * 16, eaten: [], c, full, L: this.fx.follow(g, 0x9a50ff, 25, R * 2) });
  }
  updVoid(Z, dt) {
    const life = Z.t / Z.dur, end = Z.t > Z.dur - .4;
    const s = end ? Math.max(.05, (Z.dur - Z.t) / .4) : Math.min(1, Z.t / .5) * (1 + life * .5);
    Z.g.scale.setScalar(s * (Z.full ? 1.5 : 1)); Z.disk.material.uniforms.t.value = Z.t; Z.disk.rotation.z += dt * 2;
    Z.halo.material.opacity = .14 + Math.sin(Z.t * 8) * .05;
    const { p, R } = Z, B = this.bricks;
    if (!end) {
      Z.budget += Z.rate * dt;
      if (Z.budget >= 1) {
        const cand = B.queryStatic(p.x, p.y, p.z, R * .55);
        cand.sort((a, b) => (B.pos[a * 3] - p.x) ** 2 + (B.pos[a * 3 + 1] - p.y) ** 2 + (B.pos[a * 3 + 2] - p.z) ** 2 - ((B.pos[b * 3] - p.x) ** 2 + (B.pos[b * 3 + 1] - p.y) ** 2 + (B.pos[b * 3 + 2] - p.z) ** 2));
        let k = 0;
        while (Z.budget >= 1 && k < cand.length) { const i = cand[k++]; Z.budget -= MATS[B.mat[i]].tough; B.detach(i, 0, 0, 0, 2); }
        Z.budget = Math.min(Z.budget, 3);
      }
    }
    const pull = (x, y, z, out, str) => {
      const dx = p.x - x, dy = p.y - y, dz = p.z - z, d = Math.hypot(dx, dy, dz) + .05;
      if (d > R) return -1;
      const k = str * (1 - d / R) * 30 / (d + 2) + 6;
      out.set(dx / d * k + -dz / d * 5, dy / d * k, dz / d * k + dx / d * 5);
      return d;
    };
    const eatR = 1.3 * s * (Z.full ? 1.5 : 1);
    for (let n = B.dyn.length - 1; n >= 0; n--) {
      const i = B.dyn[n];
      const d = pull(B.pos[i * 3], B.pos[i * 3 + 1], B.pos[i * 3 + 2], _v, 1);
      if (d < 0) continue;
      if (d < eatR && !end) { B.dyn.splice(n, 1); B.hideDyn(i); Z.eaten.push(i); continue; }
      const b = B.body[i], v = b.linvel(), k = Math.min(1, dt * 1.2);
      b.setLinvel({ x: v.x * (1 - k * .5) + _v.x * dt * 3, y: v.y * (1 - k * .5) + _v.y * dt * 3 + 9.8 * dt, z: v.z * (1 - k * .5) + _v.z * dt * 3 }, true);
    }
    for (const i of this.trees.near(p.x, p.z, R * .45)) if (this.trees.t[i].state === TS.STAND && Math.abs(this.trees.t[i].py - p.y) < R * .5) this.trees.fell(i, (p.x - this.trees.t[i].px) * 2, 8, (p.z - this.trees.t[i].pz) * 2, true);
    for (const i of this.trees.dyn) { const t = this.trees.t[i]; if (pull(t.px, t.py + 2, t.pz, _v, .7) < 0) continue; const b = t.body, v = b.linvel(); b.setLinvel({ x: v.x * .97 + _v.x * dt * 2, y: v.y * .97 + _v.y * dt * 2 + 9.8 * dt, z: v.z * .97 + _v.z * dt * 2 }, true); }
    for (const m of this.mons.list) {
      const c = m.alive ? this.mons.center(m, _v2) : _v2.copy(m.rag.translation());
      const d = pull(c.x, c.y, c.z, _v, .9); if (d < 0) continue;
      if (m.alive) { m.ext.lerp(_v3.set(_v.x, 0, _v.z), Math.min(1, dt * 2)); m.vy += (_v.y - m.vy) * Math.min(1, dt * 2) + 20 * dt * .9; m.air = .3; if (d < 3.5) { m.dmgAcc += dt; if (m.dmgAcc > .25) { m.dmgAcc = 0; this.mons.damage(m, 18, { noFlee: true }); } } }
      else this.mons.push(m, _v.x * 2, _v.y * 2 + 12, _v.z * 2, dt);
    }
    const pd = pull(this.player.pos.x, this.player.pos.y + 1, this.player.pos.z, _v, .45);
    if (pd > 0) this.player.wind(_v.x, _v.y, _v.z, dt * .6);
    for (let i = 0; i < 8 * this.fx.q; i++) {
      const a = Math.random() * 6.283, e = rnd(.6), r = R * (.4 + Math.random() * .5);
      const x = p.x + Math.cos(a) * Math.cos(e) * r, y = p.y + Math.sin(e) * r, z = p.z + Math.sin(a) * Math.cos(e) * r;
      const life = .9;
      this.fx.emitAdd(x, y, z, (p.x - x) / life + -Math.sin(a) * 3, (p.y - y) / life, (p.z - z) / life + Math.cos(a) * 3, life, .35, .7, .45, 1, .9, 0, 0, -.6);
    }
    Z.snd = Math.max(0, 1 - this.dist(p) / 90) * Math.min(1, s);
  }
  endVoid(Z) {
    const p = Z.p, B = this.bricks;
    this.fx.unfollow(Z.L);
    // 噴出吃進去的磚
    let k = 0;
    for (const i of Z.eaten) {
      if (k++ > 160) break;
      const a = Math.random() * 6.283, e = rnd(1.2), sp = 14 + Math.random() * 16;
      B.eject(i, p.x + rnd(1), p.y + rnd(1), p.z + rnd(1), Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp + 4, Math.sin(a) * Math.cos(e) * sp);
    }
    this.blast(p, Z.R * .8, Z.R * .35, 22 + Z.c * 10, { dmg: 60 });
    this.fx.explosion(p.x, p.y, p.z, 5, { color: 0xb070ff, light: 0xa060ff, ring: 0xc090ff });
    this.flashScreen('#b080ff', .25);
    this.audio.boom(1.6, this.dist(p)); this.audio.whoosh(.8);
  }

  // ---------- 7 土牆 ----------
  wall(c, full) {
    const h = this.aimGround(38);
    const f = this.camera.getWorldDirection(_v).setY(0).normalize(), r = new THREE.Vector3(-f.z, 0, f.x);
    const L = full ? 18 : 8 + c * 6, H = full ? 6.6 : 3.6 + c * 2, bl = 1.05, bh = .62, t = .85;
    const n = Math.round(L / bl), rows = Math.round(H / bh);
    const list = [];
    const arc = full ? .045 : 0;
    for (let k = 0; k < rows; k++) {
      const off = k % 2 ? .5 : 0;
      for (let i = 0; i < n - (off ? 1 : 0); i++) {
        const u = (i + .5 + off) * bl - L / 2;
        // 蓄滿時微彎成弧形
        const bend = arc * u * u;
        const x = h.p.x + r.x * u + f.x * bend, z = h.p.z + r.z * u + f.z * bend;
        const gy = groundH(x, z) - .3;
        const yaw = Math.atan2(-r.z, r.x) + Math.atan(2 * arc * u);
        list.push({ x, y: gy + (k + .5) * bh, z, sx: bl * .97, sy: bh * .96, sz: t, yaw, h: H, delay: Math.abs(u) / L * .35 + k * .035 });
      }
    }
    if (full) for (let i = 0; i < n; i += 2) {
      const u = (i + .5) * bl - L / 2, bend = arc * u * u, x = h.p.x + r.x * u + f.x * bend, z = h.p.z + r.z * u + f.z * bend;
      list.push({ x, y: groundH(x, z) - .3 + rows * bh + .3, z, sx: bl * .9, sy: .6, sz: t, yaw: Math.atan2(-r.z, r.x) + Math.atan(2 * arc * u), h: H, delay: .5 });
    }
    this.bricks.spawnEarth(list);
    for (const b of list) if (Math.random() < .5) this.fx.dust(b.x, b.y - b.h * .3, b.z, .8, 2);
    this.shake(.35); this.audio.rumble(this.dist(h.p));
    // 把站在牆上的怪物推開
    for (const m of this.mons.near(h.p.x, h.p.y, h.p.z, L / 2 + 1)) { const s = Math.sign((m.x - h.p.x) * f.x + (m.z - h.p.z) * f.z) || 1; this.mons.damage(m, 5, { knock: _v2.set(f.x * s * 8, 8, f.z * s * 8), noFlee: true }); }
  }

  // ---------- 8 閃現 ----------
  blink(c) {
    const max = 40 + c * 50;
    const o = this.camera.position.clone(), d = this.camera.getWorldDirection(new THREE.Vector3());
    const h = this.ray(o, d, max);
    let dest;
    if (h) dest = h.n.y > .55 ? h.p.clone().add(_v.set(0, .05, 0)) : h.p.clone().addScaledVector(h.n, .9).add(_v.set(0, -1.1, 0));
    else dest = o.clone().addScaledVector(d, max).add(_v.set(0, -1.6, 0));
    dest.y = Math.max(dest.y, groundH(dest.x, dest.z) + .05);
    const from = this.player.pos.clone();
    for (let i = 0; i < 30; i++) { this.fx.magic(from.x, from.y + Math.random() * 1.8, from.z, 0xd9a6ff, 1, 2.5, .4, .8); }
    this.player.teleport(dest);
    for (let i = 0; i < 40; i++) { this.fx.magic(dest.x, dest.y + Math.random() * 2, dest.z, 0xe8c8ff, 1, 3.2, .45, .7); }
    this.fx.ring(dest.x, dest.y, dest.z, 3, 0xd0a0ff, .4);
    this.fx.flash(dest.x, dest.y + 1, dest.z, 0xc080ff, 18, 14, .3);
    this.fovKick?.(); this.audio.blink();
  }

  // ---------- 9 修復 ----------
  repair(c) {
    const h = this.aimGround(170), r = 6 + c * 16, p = h.p;
    const n = this.bricks.repair(p.x, p.y, p.z, r) + this.trees.repair(p.x, p.y, p.z, r);
    this.fx.ring(p.x, p.y, p.z, r * 1.05, 0xffe08a, .9);
    for (let i = 0; i < 60 * this.fx.q; i++) { const a = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * r; this.fx.magic(p.x + Math.cos(a) * rr, groundH(p.x + Math.cos(a) * rr, p.z + Math.sin(a) * rr) + .2, p.z + Math.sin(a) * rr, 0xffe08a, 1, .4, .45, 1.6, -2.5); }
    this.fx.flash(p.x, p.y + 2, p.z, 0xffd070, 20, r * 2, .8);
    for (let k = this.spikes.length - 1; k >= 0; k--) if (this.spikes[k].p.distanceTo(p) < r) { this.shatterSpike(this.spikes[k]); this.spikes.splice(k, 1); }
    for (let k = this.fx.decals.length - 1; k >= 0; k--) { const d = this.fx.decals[k]; if (d.m.position.distanceTo(p) < r) { this.scene.remove(d.m); this.fx.decals.splice(k, 1); } }
    this.audio.repair(n);
    return n;
  }
  restoreAll() {
    this.bricks.repair(0, 0, 0, 1e9, { sinkEarth: true });
    this.trees.repair(0, 0, 0, 1e9);
    for (const s of this.spikes) this.shatterSpike(s); this.spikes = [];
    for (const Z of this.zones) if (Z.kind === 'hydra' || Z.kind === 'firewall' || Z.kind === 'blizzard' || Z.kind === 'storm') Z.t = Math.max(Z.t, Z.dur - .5);
    this.fx.clearDecals();
    this.audio.repair(999);
  }

  update(dt) {
    // 投射物
    for (let n = this.proj.length - 1; n >= 0; n--) {
      const P = this.proj[n], m = P.m;
      P.life -= dt;
      if (P.kind === 'spear') { if (this.updSpear(P, dt)) this.proj.splice(n, 1); continue; }
      const from = m.position.clone();
      P.v.y -= P.g * dt;
      const step = P.v.clone().multiplyScalar(dt), len = step.length(), dir = step.clone().divideScalar(len);
      let h = this.ray(from, dir, len);
      if (P.kind === 'ice') {
        // 冰錐可穿透怪物
        let guard = 0;
        while (h && h.tag && h.tag.k === 'mon' && guard++ < 4) {
          const M = h.tag.m;
          if (!P.hit.has(M)) { P.hit.add(M); this.mons.damage(M, P.full ? 26 : 20, { freeze: 2.6, knock: _v.copy(dir).multiplyScalar(5).setY(1.5), shatter: true }); this.fx.magic(h.p.x, h.p.y, h.p.z, 0xdff6ff, 8, 3, .3, .5, 5); this.audio.ice(this.dist(h.p)); P.pierce++; }
          if (P.pierce >= 3) break;
          const o2 = h.p.clone().addScaledVector(dir, .05);
          h = this.ray(o2, dir, len - h.d - .05, h.col);
        }
        if (P.pierce >= 3) h = h || { p: m.position.clone(), n: UP, tag: null };
      }
      if (h || P.life <= 0) {
        const p = h ? h.p : m.position;
        if (P.kind === 'fire') { const q = p.clone().addScaledVector(h ? h.n : UP, .3); if (P.small) this.boomSmall(q); else this.boomFire(q, P.c, P.full); this.fx.unfollow(P.L); }
        if (P.kind === 'ice') { if (h && !(h.tag && h.tag.k === 'mon')) this.hitIce(P, h); }
        if (P.kind === 'shard') this.hitShard(h || { p: m.position.clone(), n: UP, tag: null });
        this.scene.remove(m); this.proj.splice(n, 1); continue;
      }
      m.position.add(step);
      if (P.kind === 'fire') {
        m.rotation.x += dt * 9; m.rotation.y += dt * 7;
        const s = m.scale.x;
        for (let i = 0; i < (P.small ? 1 : 3) * this.fx.q; i++) this.fx.fire(m.position.x + rnd(s * .5), m.position.y + rnd(s * .5), m.position.z + rnd(s * .5), s * 1.6);
        if (Math.random() < .5) this.fx.smoke(m.position.x, m.position.y, m.position.z, s);
      } else {
        m.lookAt(_v.copy(m.position).add(P.v));
        if (Math.random() < .5) this.fx.magic(m.position.x, m.position.y, m.position.z, 0xcff2ff, 1, .3, .22, .35);
      }
    }
    // 隕石
    for (let n = this.meteors.length - 1; n >= 0; n--) {
      const M = this.meteors[n];
      M.t += dt;
      if (M.t < 0) { M.m.visible = false; continue; }
      M.m.visible = true;
      const k = Math.min(1, M.t / M.dur), e = k * k;
      const prev = M.m.position.clone();
      M.m.position.lerpVectors(M.start, M.tgt, e);
      M.m.rotation.x += dt * 3; M.m.rotation.z += dt * 2;
      M.ring.rotation.y += dt * 2; M.ring.material.opacity = .5 + .5 * Math.sin(M.t * 20);
      const s = M.s;
      for (let i = 0; i < 6 * this.fx.q; i++) this.fx.fire(M.m.position.x + rnd(s), M.m.position.y + rnd(s), M.m.position.z + rnd(s), s * 2.2);
      for (let i = 0; i < 2; i++) this.fx.smoke(M.m.position.x + rnd(s), M.m.position.y, M.m.position.z + rnd(s), s * 2);
      const seg = M.m.position.clone().sub(prev), L = seg.length();
      const h = L > .01 && k > .5 ? this.ray(prev, seg.divideScalar(L), L + s * .5) : null;
      if (h || k >= 1) {
        const p = h ? h.p : M.tgt;
        this.impactMeteor(M, p);
        this.scene.remove(M.m); this.scene.remove(M.ring); M.ring.material.dispose(); this.fx.unfollow(M.L);
        this.meteors.splice(n, 1);
      }
    }
    // 冰刺
    for (let n = this.spikes.length - 1; n >= 0; n--) {
      const S = this.spikes[n]; S.t += dt;
      for (const c of S.g.children) c.scale.y = Math.max(.01, Math.min(c.userData.s, c.userData.s * (S.t - (c.userData.d || 0)) * 6));
      if (S.t > 7) { this.shatterSpike(S); this.spikes.splice(n, 1); }
    }
    // 持續區域
    let wind = 0, drone = 0;
    for (let n = this.zones.length - 1; n >= 0; n--) {
      const Z = this.zones[n]; Z.t += dt;
      if (Z.kind === 'tornado') { this.updTornado(Z, dt); wind = Math.max(wind, Z.snd || 0); }
      else if (Z.kind === 'void') { this.updVoid(Z, dt); drone = Math.max(drone, Z.snd || 0); }
      else if (Z.kind === 'firewall') this.updFirewall(Z, dt);
      else if (Z.kind === 'hydra') this.updHydra(Z, dt);
      else if (Z.kind === 'blizzard') { this.updBlizzard(Z, dt); wind = Math.max(wind, Z.snd || 0); }
      else if (Z.kind === 'storm') this.updStorm(Z, dt);
      if (Z.t >= Z.dur) {
        if (Z.kind === 'void') this.endVoid(Z);
        if (Z.L) this.fx.unfollow(Z.L);
        this.scene.remove(Z.g); Z.g.traverse(o => { if (o.geometry && o.geometry !== this.marker.geometry) o.geometry.dispose(); });
        this.zones.splice(n, 1);
      }
    }
    this.audio.wind(wind); this.audio.drone(drone);
  }
}
installExtra(Caster); installWeather(Caster);
