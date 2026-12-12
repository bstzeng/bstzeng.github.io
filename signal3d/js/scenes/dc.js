// 資料中心（單位：公尺）：機房 → 核心路由器 → 推論伺服器 → 切成 token
import * as THREE from 'three';
import { V, curve, std, basic, box, label, canvasTex, rng, points, Q, popLabel } from '../common.js';

export const TOKENS = [['天空', 48291], ['為什麼', 21877], ['是', 3221], ['藍色', 30914], ['的', 1416], ['？', 30]];

export function build() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04060a);
  scene.fog = new THREE.Fog(0x04060a, 18, 60);
  scene.add(new THREE.HemisphereLight(0x9fc0ff, 0x0a0c12, 0.9));
  const r = rng(13);

  // 高架地板
  const tiles = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#1a1e26'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#0b0d12'; g.lineWidth = 6; g.strokeRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 40; i++) g.fillRect(r() * w, r() * h, 3, 3);
  }, { repeat: [40, 60] });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 36), std(0xffffff, { map: tiles, r: 0.4, m: 0.3 }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  tiles.repeat.set(40, 60);
  box(24, 0.1, 36, std(0x0c0e14), 0, 5.5, 0, scene);
  // 天花板燈條
  for (let x = -8; x <= 8; x += 4) box(0.25, 0.05, 34, basic(0xdde8ff, { hdr: 1.6 }), x, 5.4, 0, scene);

  // 機櫃前板貼圖
  const front = canvasTex(128, 512, (g, w, h) => {
    g.fillStyle = '#0b0d12'; g.fillRect(0, 0, w, h);
    for (let y = 8; y < h - 8; y += 12) {
      g.fillStyle = r() > 0.15 ? '#1a1e27' : '#0f1117'; g.fillRect(8, y, w - 16, 10);
      for (let k = 0; k < 3; k++) if (r() > 0.3) { g.fillStyle = ['#36ff8a', '#2d9bff', '#22f3ff', '#ffb23d'][Math.floor(r() * 4)]; g.fillRect(14 + k * 7, y + 3, 4, 4); }
      g.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 60; x < w - 12; x += 6) g.fillRect(x, y + 2, 3, 6);
    }
  });
  const sideM = std(0x15171d, { r: 0.5, m: 0.5 });
  const frontM = std(0xffffff, { map: front, emap: front, e: 0xffffff, ei: 1.2, r: 0.4, m: 0.4 });
  const racks = [];
  const rows = [[-2, 1], [2, -1], [-6, -1], [6, 1], [-10, 1], [10, -1]]; // [x, 面向]
  rows.forEach(([x, f]) => { for (let i = 0; i < 46; i++) racks.push({ x, z: 13 - i * 0.62, f }); });
  const geo = new THREE.BoxGeometry(1.1, 2.2, 0.6);
  // 前面朝 +x 的材質陣列：[+x, -x, +y, -y, +z, -z]
  const mR = new THREE.InstancedMesh(geo, [frontM, sideM, sideM, sideM, sideM, sideM], racks.length);
  const o = new THREE.Object3D();
  racks.forEach((k, i) => { o.position.set(k.x, 1.1, k.z); o.rotation.y = k.f > 0 ? 0 : Math.PI; o.updateMatrix(); mR.setMatrixAt(i, o.matrix); });
  scene.add(mR);
  // 核心路由器櫃（亮青色）
  const rtFront = canvasTex(128, 512, (g, w, h) => {
    g.fillStyle = '#071a20'; g.fillRect(0, 0, w, h);
    for (let y = 10; y < h; y += 16) { g.fillStyle = '#0c2a33'; g.fillRect(6, y, w - 12, 12); for (let x = 12; x < w - 10; x += 8) { g.fillStyle = r() > 0.4 ? '#22f3ff' : '#0a4a55'; g.fillRect(x, y + 4, 4, 4); } }
  });
  const rt = box(1.12, 2.22, 0.62, [std(0xffffff, { map: rtFront, emap: rtFront, e: 0xffffff, ei: 1.6 }), sideM, sideM, sideM, sideM, sideM], -2, 1.11, 11.14, scene);
  // 推論伺服器（GPU 節點，琥珀色）
  const gpuFront = canvasTex(128, 512, (g, w, h) => {
    g.fillStyle = '#140d05'; g.fillRect(0, 0, w, h);
    for (let y = 10; y < h; y += 40) { g.fillStyle = '#2a1a08'; g.fillRect(6, y, w - 12, 34); for (let x = 14; x < w - 10; x += 14) { g.fillStyle = '#ffb23d'; g.fillRect(x, y + 14, 6, 6); } }
  });
  box(1.12, 2.22, 0.62, [sideM, std(0xffffff, { map: gpuFront, emap: gpuFront, e: 0xffffff, ei: 1.5 }), sideM, sideM, sideM, sideM], 2, 1.11, -5.6, scene);

  // 線槽
  [-2, 2, -6, 6, -10, 10].forEach((x) => {
    box(0.5, 0.08, 34, std(0x4a4f58, { m: 0.8, r: 0.4 }), x, 2.75, -1, scene);
    box(0.3, 0.06, 34, std(0xffd21a, { r: 0.5, e: 0x553800, ei: 0.5 }), x, 2.82, -1, scene);
  });
  box(0.6, 0.08, 34, std(0x4a4f58, { m: 0.8, r: 0.4 }), 0, 3.25, -1, scene);
  box(0.35, 0.06, 34, std(0xffd21a, { r: 0.5, e: 0x553800, ei: 0.5 }), 0, 3.32, -1, scene);

  // 閃爍 LED
  const NL = Math.floor(1600 * Q);
  const lp = [], lc = [];
  for (let i = 0; i < NL; i++) {
    const k = racks[Math.floor(r() * racks.length)];
    lp.push(k.x + k.f * 0.56, 0.15 + r() * 1.9, k.z + (r() - 0.5) * 0.5);
    const c = new THREE.Color([0x36ff8a, 0x2d9bff, 0x22f3ff][i % 3]).multiplyScalar(2); lc.push(c.r, c.g, c.b);
  }
  const leds = points(lp, 0xffffff, 0.05, { colors: lc });
  scene.add(leds);
  const base = Float32Array.from(lc);

  // 軌道
  const tr = curve([[0, 3.4, 22], [0, 3.4, 15], [-1.1, 2.0, 11.6], [-1.25, 1.5, 11.1], [-0.6, 2.3, 9], [0, 2.8, 4], [0, 2.5, -2], [0.9, 1.6, -5], [1.25, 1.3, -5.6], [1.9, 1.3, -5.6]]);

  // token 標籤
  const toks = TOKENS.map(([t, id], i) => {
    const s = label(`${t}\n#${id}`, { size: 0.16, world: true, color: i === 0 ? '#22f3ff' : '#e8f4ff' });
    s.position.set(1.22, 1.8, -4.7 - i * 0.36); s.material.opacity = 0; scene.add(s); return s;
  });
  const lb = (t, x, y, z, c) => { const s = label(t, { color: c }); s.position.set(x, y, z); s.material.opacity = 0; scene.add(s); return s; };
  const lbls = [
    [lb('資料中心：上萬台伺服器', 0, 4.1, 16, '#cfe8ff', 0.3), 0, 0.18],
    [lb('核心路由器：查表決定往哪走', -0.9, 2.6, 11.1, '#22f3ff'), 0.12, 0.38],
    [lb('負載平衡 → 找一台有空的 GPU 伺服器', 0, 3.2, 1.5, '#ffe680'), 0.38, 0.6],
    [lb('切成 token（文字 → 數字）', 1.22, 2.15, -5.6, '#9fffcf'), 0.66, 1],
  ];
  let ledT = 0;
  return {
    name: 'dc', scene, sig: 0.07, lightK: 5, near: 0.01, far: 120,
    bloom: { s: 0.55, r: 0.4, t: 0.86 }, env: 0.5,
    tracks: { in: tr },
    cams: { in: { dist: 1.6, h: 0.45 } },
    update(time, dt, S) {
      ledT += dt;
      if (ledT > 0.12) {
        ledT = 0;
        const ca = leds.geometry.attributes.color;
        for (let i = 0; i < NL; i++) { const on = Math.random() > 0.25 ? 1 : 0.05; ca.setXYZ(i, base[i * 3] * on, base[i * 3 + 1] * on, base[i * 3 + 2] * on); }
        ca.needsUpdate = true;
      }
      rt.material[0].emissiveIntensity = 1.4 + 0.4 * Math.sin(time * 9);
      toks.forEach((s, i) => popLabel(s, S.u > 0.7 + i * 0.035, dt, 7));
      lbls.forEach(([s, a, b]) => popLabel(s, S.u >= a && S.u <= b, dt));
    },
  };
}
