// 主機板（單位：mm）：USB → 晶片組 → CPU；CPU → 網路卡 / Wi‑Fi
import * as THREE from 'three';
import { V, routed, std, basic, box, tube, label, canvasTex, instBoxes, rng, popLabel } from '../common.js';

const BW = 300, BD = 240;
const TW = 2400, TH = 1920;
const cx = (x) => ((x + BW / 2) / BW) * TW;
const cz = (z) => ((z + BD / 2) / BD) * TH;

export function build() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070a);
  scene.fog = new THREE.Fog(0x05070a, 260, 620);
  scene.add(new THREE.HemisphereLight(0x9fb8ff, 0x0a0c10, 0.8));
  const sun = new THREE.DirectionalLight(0xffffff, 1.8); sun.position.set(-120, 260, 140); scene.add(sun);

  const R = { // 路徑（共用：畫在 PCB 上，也當軌道）
    toCpu: [[-185, 8, -90], [-150, 8, -90], [-130, 0.7, -90], [-100, 0.7, -90], [-100, 0.7, -5], [-10, 0.7, -5], [25, 0.7, 25], [45, 4, 55], [56, 0.7, 30], [35, 0.7, 0], [12, 0.7, 0], [0, 4, -12], [0, 8.5, -30], [0, 3, -40]],
    toNic: [[0, 3, -40], [0, 8.5, -30], [-10, 0.7, -14], [-70, 0.7, -14], [-70, 0.7, -50], [-102, 0.7, -50], [-110, 3.2, -50], [-122, 0.7, -50], [-140, 6, -50], [-162, 6, -50]],
    toWifi: [[0, 3, -40], [0, 8.5, -30], [10, 0.7, -14], [30, 0.7, 10], [45, 4, 55], [30, 0.7, 50], [-40, 0.7, 50], [-56, 5.6, 50], [-76, 5.6, 50], [-92, 7, 40], [-118, 10, 0], [-150, 10, 0], [-166, 10, 0]],
  };

  // PCB 貼圖
  const pcb = canvasTex(TW, TH, (g) => {
    g.fillStyle = '#071d17'; g.fillRect(0, 0, TW, TH);
    const r = rng(21);
    // 裝飾走線
    g.lineCap = 'round';
    for (let i = 0; i < 520; i++) {
      let x = r() * TW, y = r() * TH;
      g.strokeStyle = `rgba(${30 + r() * 20},${110 + r() * 50},${80 + r() * 30},${0.35 + r() * 0.35})`;
      g.lineWidth = 2 + r() * 4;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        const L = 40 + r() * 260, d = Math.floor(r() * 4);
        if (d === 0) x += L; else if (d === 1) y += L; else { x += L * 0.7; y += (d === 2 ? 1 : -1) * L * 0.7; }
        g.lineTo(x, y);
      }
      g.stroke();
    }
    // 過孔
    for (let i = 0; i < 1800; i++) { g.fillStyle = 'rgba(200,170,90,.7)'; g.beginPath(); g.arc(r() * TW, r() * TH, 2 + r() * 2.5, 0, 7); g.fill(); }
    // 主要路徑（亮銅）
    Object.values(R).forEach((pts) => {
      g.strokeStyle = 'rgba(70,230,200,.55)'; g.lineWidth = 9;
      g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(cx(p[0]), cz(p[2])) : g.moveTo(cx(p[0]), cz(p[2])))); g.stroke();
    });
    // 絲印
    g.fillStyle = 'rgba(235,240,245,.8)'; g.font = '700 46px "JetBrains Mono", monospace';
    [['CPU1', 0, -80], ['DIMM_A1', 66, -112], ['PCIEX16_1', -60, 12], ['M.2_WIFI', -60, 68], ['PCH', 45, 78], ['LAN', -110, -38], ['USB3_12', -128, -104], ['NEON//LAB  Z990', 60, 110]].forEach(([t, x, z]) => g.fillText(t, cx(x), cz(z)));
    g.strokeStyle = 'rgba(235,240,245,.6)'; g.lineWidth = 4; g.strokeRect(cx(-31), cz(-71), cx(31) - cx(-31), cz(-9) - cz(-71));
  });
  const board = new THREE.Mesh(new THREE.BoxGeometry(BW, 1.6, BD), [std(0x0a2a20), std(0x0a2a20), std(0xffffff, { map: pcb, r: 0.75, m: 0.05 }), std(0x0a2a20), std(0x0a2a20), std(0x0a2a20)]);
  board.position.y = -0.8; scene.add(board);

  // CPU 插槽＋上蓋
  box(60, 3, 60, std(0x1c1e24, { r: 0.4, m: 0.5 }), 0, 1.5, -40, scene);
  const ihsTex = canvasTex(512, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, '#b9bec6'); gr.addColorStop(1, '#8b9099'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.fillStyle = '#3a3f48'; g.font = '900 64px Orbitron, sans-serif'; g.fillText('NEON', 150, 220); g.font = '700 34px "JetBrains Mono", monospace'; g.fillText('CORE  X9  8C/16T', 96, 300);
  });
  box(45, 4, 45, [std(0x9aa0a8, { m: 0.9, r: 0.3 }), std(0x9aa0a8, { m: 0.9, r: 0.3 }), std(0xffffff, { map: ihsTex, m: 0.85, r: 0.35 }), std(0x9aa0a8), std(0x9aa0a8, { m: 0.9, r: 0.3 }), std(0x9aa0a8, { m: 0.9, r: 0.3 })], 0, 5, -40, scene);

  // 供電：電感＋電容
  const chokes = [], caps = [];
  for (let i = 0; i < 9; i++) { chokes.push({ x: -40 + i * 10, y: 3.5, z: -86, sx: 8, sy: 7, sz: 8 }); caps.push({ x: -40 + i * 10, y: 3.5, z: -98 }); }
  for (let i = 0; i < 6; i++) { chokes.push({ x: -48, y: 3.5, z: -70 + i * 10, sx: 8, sy: 7, sz: 8 }); caps.push({ x: -60, y: 3.5, z: -70 + i * 10 }); }
  instBoxes(chokes, std(0x2a2c33, { r: 0.5, m: 0.4 }), scene);
  const capG = new THREE.CylinderGeometry(2.4, 2.4, 7, 16);
  instBoxes(caps, std(0x5a5f6b, { m: 0.8, r: 0.3 }), scene, capG);
  box(100, 12, 14, std(0x30343c, { m: 0.7, r: 0.35 }), 0, 13, -86, scene); // VRM 散熱片

  // 記憶體
  const sticks = [];
  [64, 72, 80, 88].forEach((x) => {
    box(6, 7, 134, std(0x15161a), x, 3.5, -35, scene);
    box(1.3, 30, 133, std(0x0f4a2c, { r: 0.5 }), x, 22, -35, scene);
    for (let k = 0; k < 8; k++) sticks.push({ x: x + 1.2, y: 20, z: -92 + k * 16, sx: 0.9, sy: 9, sz: 11 }, { x: x - 1.2, y: 20, z: -92 + k * 16, sx: 0.9, sy: 9, sz: 11 });
    box(1.6, 3, 128, basic(0xff2bd6, { hdr: 1.6 }), x, 38, -35, scene);
  });
  instBoxes(sticks, std(0x111215, { r: 0.4 }), scene);

  // PCIe 插槽
  [20, 80].forEach((z) => {
    box(89, 10, 7.5, std(0x15161a, { r: 0.5 }), -60, 5, z, scene);
    box(89, 2, 8.2, std(0xaab0b8, { m: 0.9, r: 0.3 }), -60, 9, z, scene);
  });
  // 晶片組 PCH
  box(24, 2.2, 24, std(0x1a1b20, { r: 0.35, m: 0.4 }), 45, 1.1, 55, scene);
  box(16, 0.6, 16, std(0x3a3d45, { m: 0.9, r: 0.25 }), 45, 2.5, 55, scene);
  // M.2 Wi‑Fi 卡
  box(30, 1.2, 22, std(0x0f4a2c), -66, 1.6, 50, scene);
  box(14, 2.6, 14, std(0xb8bec6, { m: 0.9, r: 0.3 }), -62, 3.2, 50, scene);
  // 網路晶片
  box(10, 1.8, 10, std(0x1a1b20, { r: 0.35 }), -110, 0.9, -50, scene);
  // 背板 I/O
  box(14, 30, 14, std(0x8a8f99, { m: 0.9, r: 0.3 }), -152, 15, -90, scene); // USB 堆疊
  box(1, 3, 10, basic(0x2d6bff, { hdr: 1.4 }), -159.6, 8, -90, scene);
  box(1, 3, 10, basic(0x2d6bff, { hdr: 1.4 }), -159.6, 20, -90, scene);
  box(16, 13, 16, std(0x9aa0a8, { m: 0.85, r: 0.3 }), -153, 6.5, -50, scene); // RJ45
  box(0.6, 2, 3, basic(0x7cff6b, { hdr: 3 }), -161.2, 11, -55, scene);
  box(0.6, 2, 3, basic(0xfcee0a, { hdr: 3 }), -161.2, 11, -45, scene);
  [-6, 6].forEach((z) => { const a = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 10, 16), std(0xd4af37, { m: 1, r: 0.25 })); a.rotation.z = Math.PI / 2; a.position.set(-160, 10, z); scene.add(a); });

  // 路徑發光（細管）
  const tracks = {};
  for (const [k, pts] of Object.entries(R)) {
    tracks[k] = routed(pts, 6);
    tube(tracks[k], 0.35, basic(0x1fd6c8, { t: 0.45, hdr: 1.2 }), 400, 6, scene);
  }

  const L = (t, x, y, z, c) => { const s = label(t, { color: c }); s.position.set(x, y, z); s.material.opacity = 0; scene.add(s); return s; };
  const lbls = {
    toCpu: [[L('USB 連接埠', -168, 26, -90, '#8fd3ff'), 0, 0.25], [L('晶片組 PCH', 45, 16, 55, '#9fffcf'), 0.3, 0.62], [L('CPU', 0, 22, -40, '#22f3ff', 8), 0.55, 1]],
    toNic: [[L('PCIe 走線', -45, 12, -14, '#9fffcf'), 0, 0.5], [L('網路晶片（乙太網路）', -110, 16, -50, '#ffd27a'), 0.35, 0.8], [L('RJ45 網路孔', -165, 24, -50, '#ffd27a'), 0.65, 1]],
    toWifi: [[L('晶片組 PCH', 45, 16, 55, '#9fffcf'), 0.05, 0.4], [L('M.2 Wi‑Fi 網卡', -66, 18, 50, '#ffd27a'), 0.35, 0.7], [L('天線接頭', -165, 26, 0, '#ffd27a'), 0.65, 1]],
  };
  const dimmLbl = L('記憶體 DDR5', 76, 50, -35, '#ff9ae8');

  return {
    name: 'board', scene, sig: 1.6, lightK: 2.5, near: 0.2, far: 1500,
    bloom: { s: 0.55, r: 0.4, t: 0.85 }, env: 0.4,
    tracks,
    cams: { toCpu: { dist: 22, h: 9 }, toNic: { dist: 22, h: 9 }, toWifi: { dist: 22, h: 9 } },
    update(time, dt, S) {
      for (const [k, arr] of Object.entries(lbls)) arr.forEach(([s, a, b]) => popLabel(s, S.track === k && S.u >= a && S.u <= b, dt));
      popLabel(dimmLbl, S.track === 'toCpu' && S.u > 0.7, dt);
    },
  };
}
