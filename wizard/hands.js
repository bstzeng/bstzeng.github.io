// 第一人稱視角：雙手、法杖、施法魔法陣（獨立場景，避免穿牆）
import * as THREE from 'three';

const lm = (c, e) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...(e ? { emissive: e } : {}) });
function mk(geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; }

export class Hands {
  constructor(rune) {
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(58, 1, .01, 10);
    this.scene.add(new THREE.HemisphereLight(0xfff4e0, 0x4a3a5a, 1.6));
    const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(-1, 2, 1); this.scene.add(dl);
    this.glowL = new THREE.PointLight(0xff8a3a, 0, 2, 1.5); this.scene.add(this.glowL);
    const robe = lm(0x3a3f8f), trim = lm(0xe2b43c), skin = lm(0xf0c29a), wood = lm(0x6b4226), woodD = lm(0x4a2d18);
    this.orbMat = new THREE.MeshBasicMaterial({ color: 0xffa040 });
    this.orbGlow = new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false });
    // 右手 + 法杖
    const R = new THREE.Group();
    const sleeveR = mk(new THREE.CylinderGeometry(.075, .095, .42, 7), robe, 0, -.2, 0); sleeveR.rotation.x = .2;
    R.add(sleeveR, mk(new THREE.CylinderGeometry(.098, .098, .05, 7), trim, 0, -.02, .01));
    const handR = mk(new THREE.BoxGeometry(.1, .1, .12), skin, 0, .05, .02); R.add(handR);
    const staff = new THREE.Group();
    staff.add(mk(new THREE.CylinderGeometry(.016, .022, 1.1, 6), wood, 0, .14, 0));
    staff.add(mk(new THREE.TorusGeometry(.055, .014, 5, 10), woodD, 0, .72, 0));
    for (let i = 0; i < 3; i++) { const p = mk(new THREE.ConeGeometry(.014, .14, 4), woodD, Math.cos(i * 2.1) * .045, .76, Math.sin(i * 2.1) * .045); p.rotation.z = Math.cos(i * 2.1) * -.5; p.rotation.x = Math.sin(i * 2.1) * .5; staff.add(p); }
    this.orb = mk(new THREE.IcosahedronGeometry(.05, 1), this.orbMat, 0, .79, 0); staff.add(this.orb);
    this.orbG = mk(new THREE.IcosahedronGeometry(.1, 1), this.orbGlow, 0, .79, 0); staff.add(this.orbG);
    staff.position.set(0, .05, .03); staff.rotation.set(-.55, 0, .22); R.add(staff);
    R.position.set(.32, -.38, -.62); R.rotation.set(-.2, -.15, -.12);
    this.R = R; this.staff = staff; this.scene.add(R);
    // 左手（施法手）
    const L = new THREE.Group();
    const sleeveL = mk(new THREE.CylinderGeometry(.075, .095, .42, 7), robe, 0, -.2, 0); sleeveL.rotation.x = .2;
    L.add(sleeveL, mk(new THREE.CylinderGeometry(.098, .098, .05, 7), trim, 0, -.02, .01));
    const palm = mk(new THREE.BoxGeometry(.11, .12, .04), skin, 0, .07, 0); L.add(palm);
    for (let i = 0; i < 4; i++) { const f = mk(new THREE.BoxGeometry(.022, .07, .025), skin, -.04 + i * .027, .16, 0); f.rotation.x = -.15; L.add(f); }
    const th = mk(new THREE.BoxGeometry(.025, .06, .025), skin, .065, .09, .01); th.rotation.z = -.7; L.add(th);
    L.position.set(-.3, -.42, -.6); L.rotation.set(.1, .25, .15);
    this.L = L; this.scene.add(L);
    // 魔法陣
    this.circMat = new THREE.MeshBasicMaterial({ map: rune, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
    this.circle = new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), this.circMat);
    this.circle.position.set(-.14, -.18, -.72); this.scene.add(this.circle);
    this.circle2 = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), this.circMat); this.circle2.position.copy(this.circle.position).z += .01; this.scene.add(this.circle2);
    // 掌心粒子
    this.motes = [];
    const mg = new THREE.SphereGeometry(.008, 5, 4);
    this.moteMat = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(mg, this.moteMat); m.userData = { a: Math.random() * 6, r: .03 + Math.random() * .07, s: 1 + Math.random() * 2, y: Math.random() }; this.scene.add(m); this.motes.push(m); }
    this.t = 0; this.kick = 0; this.charge = 0; this.bob = 0; this.col = new THREE.Color(0xff8a3a);
  }
  setColor(c) { this.col.set(c); this.orbMat.color.set(c).lerp(new THREE.Color(0xffffff), .35); this.orbGlow.color.set(c); this.moteMat.color.set(c); this.circMat.color.set(c); this.glowL.color.set(c); this.swap = 1; }
  resize(a) { this.cam.aspect = a; this.cam.fov = a > 1.9 ? 64 : a > 1.6 ? 60 : 58; this.cam.updateProjectionMatrix(); }
  cast() { this.kick = 1; }
  update(dt, moveSpeed, charging, charge, flying) {
    this.t += dt;
    this.bob += dt * (moveSpeed > .5 ? 6 + moveSpeed * .8 : 1.5);
    const bA = moveSpeed > .5 && !flying ? Math.min(1, moveSpeed / 6) : .15;
    const bx = Math.sin(this.bob) * .012 * bA, by = -Math.abs(Math.cos(this.bob)) * .016 * bA;
    this.kick = Math.max(0, this.kick - dt * 3.2);
    this.charge += ((charging ? 1 : 0) - this.charge) * Math.min(1, dt * 10);
    this.swap = Math.max(0, (this.swap || 0) - dt * 3);
    const k = this.kick, ease = Math.sin(Math.min(1, k) * Math.PI) * k;
    const ch = this.charge;
    // 左手：蓄力時舉到正前方，施放時往前推
    this.L.position.set(-.32 + ch * .07 + bx, -.34 + ch * .07 + by + ease * .08, -.6 - ch * .06 - ease * .2);
    this.L.rotation.set(.1 - ch * .85 - ease * .6, .25 - ch * .1, .15 - ch * .1);
    // 右手：法杖晃動、換法術時轉一下
    this.R.position.set(.3 + bx * .7, -.3 + by - this.swap * .1, -.6 + ease * .04);
    this.R.rotation.set(-.2 - ease * .35 + ch * .1, -.15, -.12 + Math.sin(this.swap * Math.PI) * .4);
    const pulse = .8 + Math.sin(this.t * 6) * .15 + ch * charge * .8;
    this.orb.scale.setScalar(pulse); this.orbG.scale.setScalar(pulse * (1 + Math.sin(this.t * 10) * .1));
    this.orbGlow.opacity = .3 + ch * charge * .4;
    // 魔法陣
    const cs = ch * (.45 + charge * .75);
    this.circMat.opacity = ch * (.55 + charge * .45) + k * .6;
    this.circle.scale.setScalar(Math.max(.01, cs + k * .6)); this.circle2.scale.setScalar(Math.max(.01, cs * .8 + k * .3));
    this.circle.rotation.z += dt * (1 + charge * 7); this.circle2.rotation.z -= dt * (1.5 + charge * 9);
    this.circle.position.set(-.16 + bx, -.1 + by, -.8);
    this.circle2.position.set(-.16 + bx, -.1 + by, -.79);
    // 掌心光點
    const pw = this.L.localToWorld(new THREE.Vector3(0, .12, .05));
    this.glowL.position.copy(pw).z += .08; this.glowL.intensity = .05 + ch * (.3 + charge * 1.2) + k * 1.2;
    for (const m of this.motes) {
      const u = m.userData; u.a += dt * u.s * (2 + charge * 6); u.y = (u.y + dt * (.6 + ch * charge * 1.5)) % 1;
      const r = u.r * (1 + ch * charge * 1.6);
      m.position.set(pw.x + Math.cos(u.a) * r, pw.y + u.y * .14 - .02, pw.z + Math.sin(u.a) * r);
      m.scale.setScalar(1 - u.y * .7 + ch * charge);
    }
    this.moteMat.opacity = .5 + ch * .5;
  }
}
