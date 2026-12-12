// 光纖內部（單位：µm，示意比例）：光脈衝在纖芯內全反射；多種波長共用
import * as THREE from 'three';
import { V, curve, basic, label, rng, glowSprite, fresnelMat, points, Q, popLabel, std } from '../common.js';

const L = 620, RC = 4.5;
function zig(phase, step, sign, z0, z1) {
  const pts = [];
  const n = Math.ceil(Math.abs(z1 - z0) / step);
  for (let i = 0; i <= n; i++) {
    const a = phase + i * 2.5 * sign;
    const rr = i === 0 || i === n ? 0 : RC * 0.86;
    pts.push(V(rr * Math.cos(a), rr * Math.sin(a), z0 + (z1 - z0) * (i / n)));
  }
  const c = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05);
  c.arcLengthDivisions = 3000;
  return c;
}

export function build() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x010208);
  scene.fog = new THREE.FogExp2(0x010208, 0.012);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(RC, RC, L + 200, 48, 1, true), basic(0x163a8a, { add: true, t: 0.18, side: THREE.BackSide }));
  core.rotation.x = Math.PI / 2; core.position.z = -L / 2; scene.add(core);
  const clad = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, L + 200, 48, 1, true), std(0x050a18, { r: 0.3, m: 0.1, side: THREE.BackSide, e: 0x020610, ei: 0.5 }));
  clad.rotation.x = Math.PI / 2; clad.position.z = -L / 2; scene.add(clad);
  for (let z = 60; z > -L - 60; z -= 18) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(RC, 0.05, 6, 48), basic(0x3a7cff, { add: true, t: 0.35, hdr: 1 }));
    m.position.z = z; scene.add(m);
  }
  scene.add(points((() => { const r = rng(4), a = []; for (let i = 0; i < 2500 * Q; i++) { const ang = r() * 6.28, rr = 6 + r() * 15; a.push(rr * Math.cos(ang), rr * Math.sin(ang), 60 - r() * (L + 120)); } return a; })(), 0x3355aa, 0.35, { opacity: 0.6 }));
  scene.add(points((() => { const r = rng(5), a = []; for (let i = 0; i < 900 * Q; i++) { const ang = r() * 6.28, rr = r() * RC; a.push(rr * Math.cos(ang), rr * Math.sin(ang), 60 - r() * (L + 120)); } return a; })(), 0x88aaff, 0.12, { opacity: 0.8 }));

  // 其他波長的光脈衝（DWDM）
  const others = [];
  const cols = [0xff3b5c, 0x7cff6b, 0xb26bff, 0xfcee0a, 0xff2bd6];
  cols.forEach((c, i) => {
    const s = glowSprite(c, 2.2, 1, 2.2), s2 = glowSprite(c, 6, 0.35, 1.2);
    const g = new THREE.Group(); g.add(s, s2); scene.add(g);
    others.push({ g, c: zig(i * 1.3, 9 + i * 1.7, i % 2 ? 1 : -1, 80 - i * 25, -L - 40), sp: 0.04 + i * 0.006, t: i * 0.17 });
  });
  // 反射閃光
  const flash = glowSprite(0xffffff, 3, 0, 1.6); scene.add(flash);

  const out = zig(0.3, 12, 1, 40, -L + 20);
  const back = zig(2.1, 12, -1, -L + 20, 40);
  const outCam = curve([[0, 0, 60], [0, 0, -L]]);
  const backCam = curve([[0, 0, -L - 20], [0, 0, 60]]);

  const lb = (t, x, y, z, c) => { const s = label(t, { color: c }); s.position.set(x, y, z); s.material.opacity = 0; scene.add(s); return s; };
  const lbls = [
    [lb('纖芯：直徑約 9 µm', 0, 3, -60, '#8fb8ff'), 0.02, 0.25],
    [lb('撞到纖芯邊界 → 全反射，光被「關」在裡面', 0, -2.8, -190, '#ffffff', 1.1), 0.18, 0.5],
    [lb('不同顏色 = 不同波長\n一根光纖同時跑很多路訊號', 0, 2.6, -360, '#ffe680', 1.05), 0.45, 0.78],
    [lb('光速在玻璃中 ≈ 20 萬 km/s', 0, -2.6, -520, '#9ff', 1.1), 0.7, 1],
  ];
  const tmp = new THREE.Vector3();
  return {
    name: 'fiber', scene, sig: 0.8, lightK: 0, near: 0.05, far: 900,
    bloom: { s: 0.7, r: 0.5, t: 0.8 }, env: 0,
    tracks: { out, back, outCam, backCam },
    cams: { out: { dist: 14, h: 0 }, back: { dist: 14, h: 0 } },
    update(time, dt, S) {
      others.forEach((o) => { o.t = (o.t + dt * o.sp) % 1; o.c.getPointAt(o.t, tmp); o.g.position.copy(tmp); });
      const p = S.sigPos, rr = Math.hypot(p.x, p.y);
      const f = Math.max(0, (rr - RC * 0.7) / (RC * 0.16));
      flash.position.copy(p); flash.material.opacity = Math.min(1, f) * 0.9;
      flash.material.color.copy(S.dn ? new THREE.Color(2, 1.3, 0.4) : new THREE.Color(0.6, 1.6, 2));
      const uu = S.u;
      lbls.forEach(([s, a, b]) => {
        popLabel(s, S.track === 'out' ? uu >= a && uu <= b : false, dt);
      });
    },
  };
}
