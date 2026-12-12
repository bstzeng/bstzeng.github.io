// CPU 晶片內部（單位：0.1 mm）：I/O → 環形匯流排 → L3 → 記憶體控制器 → 核心 L2/L1/ALU
import * as THREE from 'three';
import { V, routed, std, basic, box, tube, label, canvasTex, instBoxes, rng, points, Q, popLabel } from '../common.js';

export function build() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030308);
  scene.fog = new THREE.Fog(0x030308, 200, 520);
  scene.add(new THREE.HemisphereLight(0xa0b4ff, 0x080810, 0.7));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(-80, 200, 120); scene.add(sun);

  // 封裝基板
  box(330, 4, 250, std(0x16392a, { r: 0.6 }), 0, -3, 0, scene);
  const r = rng(31);
  const balls = [];
  for (let i = 0; i < 260; i++) balls.push({ x: (r() - 0.5) * 320, y: -0.7, z: (r() - 0.5) * 240, sx: 2.4, sy: 0.6, sz: 2.4, ...(Math.abs(r()) > 0 ? {} : {}) });
  instBoxes(balls.filter((b) => Math.abs(b.x) > 118 || Math.abs(b.z) > 76), std(0xc8a040, { m: 1, r: 0.3 }), scene);

  // 晶粒（平面配置貼圖）
  const die = canvasTex(2048, 1304, (g, w, h) => {
    g.fillStyle = '#121427'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${80 + r() * 80},${90 + r() * 90},${160 + r() * 90},${0.05 + r() * 0.12})`; g.fillRect(r() * w, r() * h, 2 + r() * 10, 1 + r() * 3); }
    g.strokeStyle = 'rgba(160,190,255,.15)'; g.lineWidth = 2;
    for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  });
  box(222, 2, 142, [std(0x222438), std(0x222438), std(0xffffff, { map: die, r: 0.35, m: 0.5 }), std(0x222438), std(0x222438), std(0x222438)], 0, -1, 0, scene);

  // I/O 區、記憶體控制器
  box(22, 2.4, 136, std(0x3b2a6b, { e: 0x5b30c0, ei: 0.35, r: 0.4 }), -97, 1.2, 0, scene);
  box(22, 2.4, 136, std(0x6b3a14, { e: 0xff7a1a, ei: 0.3, r: 0.4 }), 97, 1.2, 0, scene);
  const phys = [];
  for (let i = 0; i < 24; i++) phys.push({ x: 108, y: 2.6, z: -62 + i * 5.4, sx: 3, sy: 0.6, sz: 3.2 });
  instBoxes(phys, std(0xffc070, { m: 1, r: 0.25, e: 0x442200, ei: 0.4 }), scene);

  // L3 快取切片（SRAM 格紋）
  const sram = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#1b2f5a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(140,190,255,.5)'; g.lineWidth = 1;
    for (let x = 0; x < w; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  });
  const l3m = std(0xffffff, { map: sram, emap: sram, e: 0xffffff, ei: 0.35, r: 0.35, m: 0.3 });
  [-60, -20, 20, 60].forEach((x) => [-6, 6].forEach((z) => box(34, 1.6, 9, l3m, x, 0.8, z, scene)));

  // 環形匯流排
  const ringPts = [[-80, 1.2, 14], [80, 1.2, 14], [80, 1.2, -14], [-80, 1.2, -14], [-80, 1.2, 14]];
  const ring = routed(ringPts, 6);
  tube(ring, 1.1, basic(0x22f3ff, { hdr: 1.3, t: 0.85 }), 300, 8, scene);
  const NR = Math.floor(70 * Q);
  const rT = Array.from({ length: NR }, () => r());
  const rPos = new Float32Array(NR * 3), rCol = [];
  for (let i = 0; i < NR; i++) { const c = new THREE.Color().setHSL([0.5, 0.85, 0.12][i % 3], 1, 0.6).multiplyScalar(2.5); rCol.push(c.r, c.g, c.b); }
  const ringPts3 = points(Array.from(rPos), 0xffffff, 2.6, { colors: rCol });
  scene.add(ringPts3);

  // 核心（8 個）
  const coreTpl = () => {
    const g = new THREE.Group();
    box(36, 1, 50, std(0x1d2240, { r: 0.4, m: 0.4 }), 0, 0.5, 0, g);
    box(34, 1.8, 13, std(0x2b4a8a, { map: sram, r: 0.35 }), 0, 1.4, 17, g); // L2（靠環）
    box(8, 2.2, 8, std(0x2f6aa8, { e: 0x2266ff, ei: 0.3 }), -6, 1.6, 5, g); // L1D
    box(8, 2.2, 8, std(0x2f6aa8, { e: 0x2266ff, ei: 0.3 }), 6, 1.6, 5, g); // L1I
    box(30, 1.6, 8, std(0x37415a), 0, 1.3, -5, g); // 前端/解碼
    const alu = std(0x0f5a3c, { e: 0x1aff8c, ei: 0.5 });
    for (let k = 0; k < 4; k++) box(5.5, 2.4, 6, alu, -10.5 + k * 7, 1.6, -15, g);
    box(30, 1.8, 5, std(0x5a2a6a, { e: 0xa040ff, ei: 0.25 }), 0, 1.4, -21.5, g); // 向量單元
    return g;
  };
  const cores = [];
  [-60, -20, 20, 60].forEach((x) => [-1, 1].forEach((s) => {
    const c = coreTpl(); c.position.set(x, 0, s * 45); if (s > 0) c.rotation.y = Math.PI; scene.add(c); cores.push(c);
  }));

  // DDR 通道（往外）
  const ddr = [];
  for (let i = 0; i < 16; i++) ddr.push({ x: 140, y: -0.6, z: -40 + i * 5.3, sx: 50, sy: 0.4, sz: 1.6 });
  instBoxes(ddr, std(0xd4a040, { m: 1, r: 0.3, e: 0x331a00, ei: 0.6 }), scene);

  const run = routed([[-160, 40, 0], [-125, 12, 0], [-97, 4.5, 0], [-80, 3.2, 14], [-20, 3.2, 14], [0, 3.4, 6], [20, 3.2, 14], [80, 3.2, 14], [97, 4.5, 0], [125, 3, 0], [125, 3, -12], [80, 3.2, -14], [0, 3.2, -14], [-20, 4.2, -22], [-20, 5, -28], [-22, 5.4, -40], [-20, 5, -54], [-20, -4, -56]], 8);

  const L = (t, x, y, z, c) => { const s = label(t, { color: c }); s.position.set(x, y, z); s.material.opacity = 0; scene.add(s); return s; };
  const lbls = [
    [L('I/O（PCIe / DMI）', -97, 14, 0, '#c9a7ff'), 0, 0.15],
    [L('環形匯流排', -50, 12, 14, '#22f3ff'), 0.1, 0.3],
    [L('L3 快取（共享）\n找不到 → 去記憶體拿', 0, 14, 6, '#8fc4ff'), 0.18, 0.38],
    [L('記憶體控制器', 97, 14, 0, '#ffb070'), 0.35, 0.55],
    [L('DDR5 → 記憶體條', 135, 10, -6, '#ffd27a', 4.5), 0.42, 0.6],
    [L('核心', -20, 14, -30, '#9fffcf', 6.5), 0.62, 0.82],
    [L('L2', -20, 8, -28, '#8fc4ff', 3.5), 0.7, 0.86],
    [L('L1', -26, 9, -40, '#8fc4ff', 3.5), 0.76, 0.92],
    [L('ALU 運算單元', -20, 10, -60, '#7cff6b', 4.5), 0.82, 1],
  ];
  const tmp = new THREE.Vector3();
  const pa = ringPts3.geometry.attributes.position;
  return {
    name: 'cpu', scene, sig: 1.7, lightK: 2.2, near: 0.2, far: 1200,
    bloom: { s: 0.55, r: 0.4, t: 0.84 }, env: 0.7,
    tracks: { run },
    cams: { run: { dist: 20, h: 9 } },
    update(time, dt, S) {
      for (let i = 0; i < NR; i++) { rT[i] = (rT[i] + dt * 0.08 * (i % 2 ? 1 : -1) + 1) % 1; ring.getPointAt(rT[i], tmp); pa.setXYZ(i, tmp.x, tmp.y + 0.6, tmp.z); }
      pa.needsUpdate = true;
      lbls.forEach(([s, a, b]) => popLabel(s, S.u >= a && S.u <= b, dt));
    },
  };
}
