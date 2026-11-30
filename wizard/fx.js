// 特效：粒子、閃電、衝擊波、焦痕、動態光源
import * as THREE from 'three';

const VS = `attribute float size; attribute vec4 col; varying vec4 vC; uniform float scale;
void main(){ vC = col; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = min(300.0, size * scale / max(0.1, -mv.z)); gl_Position = projectionMatrix * mv; }`;
const FS = `varying vec4 vC; uniform float soft;
void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d); if (r > 0.5) discard; float a = smoothstep(0.5, soft, r); gl_FragColor = vec4(vC.rgb, vC.a * a); }`;

class PSys {
  constructor(n, additive, scene) {
    this.n = n; this.i = 0; this.live = 0;
    this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.c = new Float32Array(n * 4);
    this.sz = new Float32Array(n); this.life = new Float32Array(n); this.max = new Float32Array(n);
    this.g = new Float32Array(n); this.drag = new Float32Array(n); this.grow = new Float32Array(n); this.a0 = new Float32Array(n); this.s0 = new Float32Array(n);
    this.ramp = new Uint8Array(n); this.rgb = new Float32Array(n * 3);
    const geo = new THREE.BufferGeometry();
    this.pa = new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage);
    this.ca = new THREE.BufferAttribute(this.c, 4).setUsage(THREE.DynamicDrawUsage);
    this.sa = new THREE.BufferAttribute(this.sz, 1).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.pa); geo.setAttribute('col', this.ca); geo.setAttribute('size', this.sa);
    this.uni = { scale: { value: 600 }, soft: { value: additive ? 0.0 : 0.15 } };
    const mat = new THREE.ShaderMaterial({ uniforms: this.uni, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    this.pts = new THREE.Points(geo, mat); this.pts.frustumCulled = false; this.pts.renderOrder = additive ? 3 : 2;
    scene.add(this.pts);
    for (let k = 0; k < n; k++) this.p[k * 3 + 1] = -9999;
  }
  emit(x, y, z, vx, vy, vz, life, size, r, g, b, a, grav = 0, drag = 0, grow = 0, ramp = 0) {
    const k = this.i; this.i = (this.i + 1) % this.n;
    this.p[k * 3] = x; this.p[k * 3 + 1] = y; this.p[k * 3 + 2] = z;
    this.v[k * 3] = vx; this.v[k * 3 + 1] = vy; this.v[k * 3 + 2] = vz;
    this.rgb[k * 3] = r; this.rgb[k * 3 + 1] = g; this.rgb[k * 3 + 2] = b;
    this.life[k] = life; this.max[k] = life; this.s0[k] = size; this.a0[k] = a; this.g[k] = grav; this.drag[k] = drag; this.grow[k] = grow; this.ramp[k] = ramp;
  }
  update(dt) {
    const { p, v, c, sz, life, max } = this;
    for (let k = 0; k < this.n; k++) {
      if (life[k] <= 0) { if (c[k * 4 + 3] !== 0) { c[k * 4 + 3] = 0; p[k * 3 + 1] = -9999; } continue; }
      life[k] -= dt;
      const t = 1 - life[k] / max[k], dr = Math.max(0, 1 - this.drag[k] * dt);
      v[k * 3] *= dr; v[k * 3 + 1] = v[k * 3 + 1] * dr - this.g[k] * dt; v[k * 3 + 2] *= dr;
      p[k * 3] += v[k * 3] * dt; p[k * 3 + 1] += v[k * 3 + 1] * dt; p[k * 3 + 2] += v[k * 3 + 2] * dt;
      sz[k] = this.s0[k] * (1 + this.grow[k] * t);
      let r = this.rgb[k * 3], g = this.rgb[k * 3 + 1], b = this.rgb[k * 3 + 2];
      if (this.ramp[k] === 1) { // 火焰：黃 → 橘 → 暗紅
        r = 1; g = Math.max(.05, .85 - t * 1.1); b = Math.max(0, .35 - t * .9);
      }
      const a = this.a0[k] * (t < .1 ? t / .1 : 1 - (t - .1) / .9);
      c[k * 4] = r; c[k * 4 + 1] = g; c[k * 4 + 2] = b; c[k * 4 + 3] = Math.max(0, a);
      if (life[k] <= 0) { c[k * 4 + 3] = 0; p[k * 3 + 1] = -9999; }
    }
    this.pa.needsUpdate = true; this.ca.needsUpdate = true; this.sa.needsUpdate = true;
  }
}

const rnd = (a = 1) => (Math.random() - .5) * 2 * a;
const col = new THREE.Color();

export class FX {
  constructor(scene, camera, q = 1) {
    this.scene = scene; this.camera = camera;
    this.add = new PSys(q < 1 ? 1400 : 2600, true, scene);
    this.norm = new PSys(q < 1 ? 1000 : 1800, false, scene);
    this.q = q;
    // 動態光源池（數量固定，避免重新編譯 shader）
    this.lights = [];
    for (let i = 0; i < 4; i++) { const L = new THREE.PointLight(0xffffff, 0, 20, 1.6); L.position.y = -999; scene.add(L); this.lights.push({ L, t: 0, dur: 0, i0: 0, follow: null }); }
    this.bolts = []; this.rings = []; this.decals = []; this.meshes = [];
    this.ringGeo = new THREE.RingGeometry(.85, 1, 48).rotateX(-Math.PI / 2);
    this.decalGeo = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
    this.decalMat = new THREE.MeshBasicMaterial({ color: 0x15100c, transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  }
  setScale(h) { this.add.uni.scale.value = this.norm.uni.scale.value = h * .55; }
  // ---- 粒子快捷 ----
  fire(x, y, z, s = 1) { this.add.emit(x + rnd(.25 * s), y, z + rnd(.25 * s), rnd(.3), 1.6 + Math.random() * 1.6, rnd(.3), .5 + Math.random() * .4, (.7 + Math.random() * .6) * s, 1, .6, .2, .9, -1, 1, -.4, 1); }
  smoke(x, y, z, s = 1) { const g = .25 + Math.random() * .2; this.norm.emit(x + rnd(.3), y, z + rnd(.3), rnd(.3), 1 + Math.random(), rnd(.3), 2 + Math.random() * 1.5, 1.2 * s, g, g, g * 1.05, .38, -.2, .6, 2.2); }
  dust(x, y, z, s = 1, n = 6) { for (let i = 0; i < n * this.q; i++) { const g = .6 + Math.random() * .15; this.norm.emit(x + rnd(s), y + Math.random() * s * .5, z + rnd(s), rnd(2.5 * s), Math.random() * 1.5 * s, rnd(2.5 * s), 1.2 + Math.random() * 1.2, 1.2 * s, g, g * .93, g * .82, .5, .4, 1.6, 1.8); } }
  ash(x, y, z) { for (let i = 0; i < 6; i++) this.norm.emit(x + rnd(.5), y + rnd(.5), z + rnd(.5), rnd(.6), Math.random() * .8, rnd(.6), 2 + Math.random(), .25, .15, .14, .13, .8, 1.2, .5, 0); }
  spark(x, y, z, c = 0xffd27a, n = 1, sp = 1) { col.set(c); for (let i = 0; i < n; i++) this.add.emit(x, y, z, rnd(3 * sp), rnd(3 * sp) + 1.5 * sp, rnd(3 * sp), .4 + Math.random() * .5, .22 + Math.random() * .2, col.r, col.g, col.b, 1, 6, .6, -.5); }
  magic(x, y, z, c, n = 1, sp = 1, s = .35, life = .7, g = 0) { col.set(c); for (let i = 0; i < n; i++) this.add.emit(x + rnd(.1), y + rnd(.1), z + rnd(.1), rnd(sp), rnd(sp), rnd(sp), life * (.6 + Math.random() * .6), s * (.6 + Math.random() * .8), col.r, col.g, col.b, 1, g, 1.2, -.6); }
  emitAdd(...a) { this.add.emit(...a); }
  emitNorm(...a) { this.norm.emit(...a); }
  explosion(x, y, z, r, o = {}) {
    const n = Math.min(160, r * 18) * this.q;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, e = Math.random() * 1.4 - .2, sp = r * (1.5 + Math.random() * 2.8);
      this.add.emit(x, y, z, Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp + 1, Math.sin(a) * Math.cos(e) * sp, .35 + Math.random() * .5, r * (.35 + Math.random() * .4), 1, .7, .3, 1, -1, 3.2, 1.2, o.color ? 0 : 1);
    }
    if (o.color) { col.set(o.color); for (let i = 0; i < n * .6; i++) this.add.emit(x, y, z, rnd(r * 3), rnd(r * 3), rnd(r * 3), .5, r * .3, col.r, col.g, col.b, 1, 0, 3, 1); }
    for (let i = 0; i < n * .5; i++) { const g = .22 + Math.random() * .25; this.norm.emit(x + rnd(r * .4), y + rnd(r * .3), z + rnd(r * .4), rnd(r * 1.2), Math.random() * r * .9, rnd(r * 1.2), 1.8 + Math.random() * 2.2, r * .55, g, g * .95, g * .9, .55, -.3, 1.4, 1.6); }
    for (let i = 0; i < n * .4; i++) this.spark(x, y, z, 0xffc060, 1, r * .7);
    this.flash(x, y + .5, z, o.light || 0xff9a40, 30 * r, r * 6, .45);
    this.ring(x, y, z, r * 1.6, o.ring || 0xffd9a0, .45);
  }
  // ---- 光 ----
  flash(x, y, z, c, inten, dist, dur) {
    let best = this.lights[0];
    for (const l of this.lights) if (!l.follow && (l.t >= l.dur || l.i0 * (1 - l.t / l.dur) < best.i0 * (1 - best.t / best.dur))) { best = l; if (l.t >= l.dur) break; }
    best.L.color.set(c); best.L.position.set(x, y, z); best.L.distance = dist; best.i0 = inten; best.t = 0; best.dur = dur; best.follow = null; best.L.intensity = inten;
    return best;
  }
  follow(obj, c, inten, dist) {
    const l = this.lights.find(l => !l.follow && l.t >= l.dur) || this.lights.find(l => !l.follow);
    if (!l) return null;
    l.follow = obj; l.L.color.set(c); l.L.intensity = inten; l.L.distance = dist; l.i0 = inten; l.t = 0; l.dur = 1e9;
    return l;
  }
  unfollow(l) { if (l) { l.follow = null; l.t = 0; l.dur = .2; } }
  // ---- 閃電（朝向鏡頭的帶狀） ----
  bolt(pts, c = 0xc9a6ff, w = .22, life = .18) {
    const cam = this.camera.position, pos = [], cl = [];
    col.set(c);
    const seg = (a, b, wd, br) => {
      const d = new THREE.Vector3().subVectors(b, a), m = new THREE.Vector3().addVectors(a, b).multiplyScalar(.5);
      wd *= Math.min(1, Math.max(.12, m.distanceTo(cam) / 10));
      const s = new THREE.Vector3().crossVectors(d, new THREE.Vector3().subVectors(cam, m)).normalize().multiplyScalar(wd);
      const v = [a.clone().add(s), a.clone().sub(s), b.clone().add(s), b.clone().sub(s)];
      for (const k of [0, 1, 2, 2, 1, 3]) { pos.push(v[k].x, v[k].y, v[k].z); cl.push(col.r * br, col.g * br, col.b * br); }
    };
    for (let i = 0; i < pts.length - 1; i++) { seg(pts[i], pts[i + 1], w * 2.6, .35); seg(pts[i], pts[i + 1], w, 1.6); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.frustumCulled = false; m.renderOrder = 4;
    this.scene.add(m); this.bolts.push({ m, t: 0, life });
  }
  jag(a, b, n = 10, amp = .6) {
    const out = [a.clone()], d = new THREE.Vector3().subVectors(b, a), L = d.length();
    const k = Math.max(3, Math.min(n, Math.round(L / 1.2)));
    for (let i = 1; i < k; i++) { const p = a.clone().addScaledVector(d, i / k); p.x += rnd(amp); p.y += rnd(amp); p.z += rnd(amp); out.push(p); }
    out.push(b.clone()); return out;
  }
  ring(x, y, z, r, c, dur = .5, flat = true) {
    const m = new THREE.Mesh(this.ringGeo, new THREE.MeshBasicMaterial({ color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.position.set(x, y + .15, z); m.renderOrder = 4; this.scene.add(m);
    this.rings.push({ m, t: 0, dur, r });
  }
  decal(x, y, z, r) {
    if (this.decals.length > 24) { const d = this.decals.shift(); this.scene.remove(d.m); }
    const m = new THREE.Mesh(this.decalGeo, this.decalMat.clone()); m.position.set(x, y + .06, z); m.scale.setScalar(r); m.rotation.y = Math.random() * 6;
    this.scene.add(m); this.decals.push({ m, t: 0 });
  }
  clearDecals() { for (const d of this.decals) this.scene.remove(d.m); this.decals = []; }
  update(dt) {
    this.add.update(dt); this.norm.update(dt);
    for (const l of this.lights) {
      if (l.follow) { l.L.position.copy(l.follow.position); l.L.intensity = l.i0 * (.85 + Math.random() * .3); continue; }
      if (l.t < l.dur) { l.t += dt; l.L.intensity = Math.max(0, l.i0 * (1 - l.t / l.dur)); if (l.t >= l.dur) { l.L.intensity = 0; l.L.position.y = -999; } }
    }
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i]; b.t += dt;
      b.m.material.opacity = 1 - b.t / b.life;
      if (b.t >= b.life) { this.scene.remove(b.m); b.m.geometry.dispose(); b.m.material.dispose(); this.bolts.splice(i, 1); }
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i]; r.t += dt; const k = r.t / r.dur;
      r.m.scale.setScalar(.2 + k * r.r); r.m.material.opacity = (1 - k) * .9;
      if (k >= 1) { this.scene.remove(r.m); r.m.material.dispose(); this.rings.splice(i, 1); }
    }
    for (const d of this.decals) { d.t += dt; if (d.t > 30) d.m.material.opacity = Math.max(0, .42 - (d.t - 30) * .04); }
  }
}
