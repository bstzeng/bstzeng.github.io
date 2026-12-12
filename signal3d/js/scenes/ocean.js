// 海底電纜（示意比例）：海床、鎧裝電纜、中繼器、海雪
import * as THREE from 'three';
import { V, curve, std, basic, tube, label, rng, glowSprite, points, Q, popLabel } from '../common.js';

const X0 = 560, X1 = -560;
const ground = (x, z) => -6 + Math.sin(x * 0.012) * 5 + Math.sin(x * 0.031 + z * 0.02) * 2.5 + Math.cos(z * 0.03 + x * 0.007) * 4 + Math.sin(x * 0.09 + z * 0.11) * 0.8;
const cableZ = (x) => Math.sin(x * 0.006) * 14;

export function build() {
  const scene = new THREE.Scene();
  const fogC = new THREE.Color(0x02121c);
  scene.background = fogC;
  scene.fog = new THREE.FogExp2(fogC, 0.0105);
  scene.add(new THREE.HemisphereLight(0x3a7a9a, 0x050a08, 0.55));
  const sun = new THREE.DirectionalLight(0x5fb0d0, 0.8); sun.position.set(0, 200, 40); scene.add(sun);

  // 海床
  const geo = new THREE.PlaneGeometry(1300, 420, 260, 84);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, col = [];
  const r = rng(77);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = ground(x, z) + (r() - 0.5) * 0.5;
    pos.setY(i, y);
    const k = 0.5 + 0.5 * Math.sin(x * 0.05 + z * 0.07) * 0.3 + r() * 0.15;
    col.push(0.1 * k + 0.03, 0.1 * k + 0.035, 0.08 * k + 0.03);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 })));
  // 岩石
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), std(0x2a2a26, { r: 1, flat: true }), 260);
  const o = new THREE.Object3D();
  for (let i = 0; i < 260; i++) {
    const x = (r() - 0.5) * 1200, z = (r() - 0.5) * 300;
    if (Math.abs(z - cableZ(x)) < 6) { o.scale.setScalar(0.001); } else { o.scale.set(1 + r() * 4, 0.6 + r() * 2.5, 1 + r() * 4); }
    o.position.set(x, ground(x, z), z); o.rotation.set(r() * 3, r() * 3, r() * 3); o.updateMatrix(); rocks.setMatrixAt(i, o.matrix);
  }
  scene.add(rocks);

  // 電纜
  const cp = [];
  for (let x = X0 + 40; x >= X1 - 40; x -= 20) cp.push(V(x, ground(x, cableZ(x)) + 1.0, cableZ(x)));
  const cable = curve(cp);
  tube(cable, 0.9, std(0x1a1c1e, { r: 0.55, m: 0.4, t: 0.82 }), 900, 12, scene);
  // 鎧裝螺旋紋
  const armor = [];
  for (let i = 0; i < 1400; i++) {
    const t = i / 1400, p = cable.getPointAt(t), a = i * 1.3;
    armor.push(p.x, p.y + Math.sin(a) * 0.92, p.z + Math.cos(a) * 0.92);
  }
  scene.add(points(armor, 0x55606a, 0.25, { opacity: 0.6 }));
  // 中繼器
  const reps = [];
  for (let t = 0.07; t < 1; t += 0.14) {
    const p = cable.getPointAt(t), T = cable.getTangentAt(t);
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(2.2, 9, 6, 16), std(0x6a6f76, { m: 0.8, r: 0.4 }));
    m.position.copy(p); m.quaternion.setFromUnitVectors(V(0, 1, 0), T); scene.add(m);
    const led = glowSprite(0x22f3ff, 3, 1, 2); led.position.copy(p).add(V(0, 2.6, 0)); scene.add(led);
    reps.push(led);
  }
  // 海雪
  const NS = Math.floor(5000 * Q);
  const snow = [];
  for (let i = 0; i < NS; i++) snow.push((r() - 0.5) * 1200, -6 + r() * 60, (r() - 0.5) * 160);
  const snowP = points(snow, 0x9fc8d8, 0.35, { opacity: 0.7 });
  scene.add(snowP);
  // 光柱
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(14 + r() * 20, 120), basic(0x3aa0c0, { add: true, t: 0.05 + r() * 0.04, side: THREE.DoubleSide }));
    m.position.set((r() - 0.5) * 1000, 50, (r() - 0.5) * 100 - 30); m.rotation.set(0, r() * 3, 0.25); scene.add(m);
  }

  const out = curve(cp.map((p) => p.clone().add(V(0, 0, 0))).slice(2, -2));
  const back = curve([...cp].reverse().slice(2, -2));

  const lb = (t, x, c) => { const z = cableZ(x); const s = label(t, { color: c }); s.position.set(x, ground(x, z) + 9, z); s.material.opacity = 0; scene.add(s); return s; };
  const lbls = [
    [lb('跨太平洋海底電纜：約 11,000 km', 470, '#9ff'), 0.0, 0.16],
    [lb('中繼器：每 50～80 km 把光重新放大', cable.getPointAt(0.21).x, '#ffe680', 4), 0.12, 0.3],
    [lb('電纜只比水管粗一點\n裡面是幾對頭髮細的光纖', 40, '#cfe8ff', 4), 0.4, 0.62],
  ];
  return {
    name: 'ocean', scene, sig: 1.3, lightK: 3, near: 0.2, far: 900,
    bloom: { s: 0.6, r: 0.45, t: 0.82 }, env: 0.25,
    tracks: { out, back },
    cams: { out: { dist: 15, h: 4.5, side: 2.5 }, back: { dist: 15, h: 4.5, side: -2.5 } },
    update(time, dt, S) {
      reps.forEach((l, i) => { l.material.opacity = 0.4 + 0.6 * (Math.sin(time * 3 + i) > 0.6 ? 1 : 0.2); });
      snowP.position.y = -((time * 0.6) % 6);
      lbls.forEach(([s, a, b]) => popLabel(s, S.track === 'out' && S.u >= a && S.u <= b, dt));
    },
  };
}
