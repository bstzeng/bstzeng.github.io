// 家中（單位：公尺）：電腦 → 網路線 / Wi‑Fi → 路由器 → 光纖數據機 → 牆內光纖
import * as THREE from 'three';
import { V, curve, std, basic, box, tube, label, canvasTex, rng, glowSprite, fresnelMat, popLabel } from '../common.js';

export function build() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05060c);
  scene.add(new THREE.HemisphereLight(0x7088c0, 0x120c08, 0.9));
  const lamp = new THREE.PointLight(0xffc890, 6, 0, 2); lamp.position.set(-2.3, 1.7, -1.2); scene.add(lamp);
  const moon = new THREE.DirectionalLight(0x9fb8ff, 0.6); moon.position.set(-1, 3, 4); scene.add(moon);

  // 房間
  const floorTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#2a1d14'; g.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${60 + r() * 30},${40 + r() * 20},${25 + r() * 10},.6)`; g.fillRect(0, i * 64 + 1, w, 62); }
    for (let i = 0; i < 300; i++) { g.strokeStyle = 'rgba(0,0,0,.15)'; g.beginPath(); const y = r() * h; g.moveTo(0, y); g.lineTo(w, y + r() * 4); g.stroke(); }
  }, { repeat: [3, 3] });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 8), std(0xffffff, { map: floorTex, r: 0.6 }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const wallM = std(0x1a1d28, { r: 0.95 });
  box(9, 3, 0.1, wallM, 0, 1.5, -3.55, scene);
  box(0.1, 3, 8, wallM, -4.5, 1.5, 0, scene);
  box(0.1, 3, 8, wallM, 4.5, 1.5, 0, scene);
  // 窗外夜景
  const city = canvasTex(512, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#2a1a40'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(9);
    for (let i = 0; i < 26; i++) {
      const bw = 14 + r() * 30, bh = 60 + r() * 200, x = r() * w;
      g.fillStyle = '#05060c'; g.fillRect(x, h - bh, bw, bh);
      for (let y = h - bh + 6; y < h; y += 9) for (let xx = x + 3; xx < x + bw - 3; xx += 7) if (r() > 0.6) { g.fillStyle = r() > 0.5 ? '#ffd27a' : '#9fd8ff'; g.fillRect(xx, y, 3, 4); }
    }
  });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1), basic(0xffffff, { map: city, hdr: 1.1 }));
  win.position.set(-0.6, 1.7, -3.49); scene.add(win);
  box(1.9, 0.05, 0.08, std(0x222), -0.6, 2.27, -3.47, scene);
  box(1.9, 0.05, 0.08, std(0x222), -0.6, 1.13, -3.47, scene);

  // 書桌與電腦
  const wood = std(0x4a3222, { r: 0.6 });
  box(1.6, 0.05, 0.8, wood, -2.4, 0.75, -1.8, scene);
  [[-3.15, -2.15], [-1.65, -2.15], [-3.15, -1.45], [-1.65, -1.45]].forEach(([x, z]) => box(0.05, 0.75, 0.05, wood, x, 0.375, z, scene));
  box(0.6, 0.36, 0.03, std(0x0b0c10), -2.4, 1.05, -2.05, scene);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.32), basic(0x2a4a80, { hdr: 1.4 }));
  scr.position.set(-2.4, 1.05, -2.03); scene.add(scr);
  box(0.22, 0.46, 0.45, std(0x111318, { m: 0.6, r: 0.35 }), -1.3, 0.23, -1.6, scene);
  [0.1, 0.22, 0.34].forEach((y) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.006, 8, 24), basic(0x00f0ff, { hdr: 2 })); t.position.set(-1.3, y, -1.37); scene.add(t); });
  const pcAnt = box(0.012, 0.16, 0.012, std(0x111), -1.25, 0.54, -1.8, scene);

  // 路由器
  box(0.5, 0.6, 0.4, wood, 1.6, 0.3, -3.1, scene);
  box(0.32, 0.05, 0.2, std(0x15161a, { r: 0.4 }), 1.6, 0.625, -3.05, scene);
  [-0.12, 0, 0.12].forEach((dx) => box(0.012, 0.22, 0.012, std(0x15161a), 1.6 + dx, 0.76, -3.13, scene));
  for (let i = 0; i < 5; i++) box(0.012, 0.006, 0.004, basic(i % 2 ? 0x7cff6b : 0x22f3ff, { hdr: 3 }), 1.5 + i * 0.04, 0.64, -2.948, scene);
  // 光纖數據機 ONT
  box(0.18, 0.22, 0.06, std(0xe8e8ea, { r: 0.5 }), 2.6, 0.38, -3.47, scene);
  ['#7cff6b', '#7cff6b', '#22f3ff'].forEach((c, i) => box(0.012, 0.012, 0.004, basic(c, { hdr: 3 }), 2.56 + i * 0.04, 0.44, -3.438, scene));
  box(0.08, 0.08, 0.02, std(0xf0f0f0), 3.0, 0.3, -3.49, scene);

  // 線材
  const eth = curve([[-1.3, 0.2, -1.83], [-1.25, 0.02, -2.0], [-0.6, 0.015, -3.2], [1.3, 0.015, -3.35], [1.52, 0.4, -3.3], [1.62, 0.63, -3.16]]);
  tube(eth, 0.008, std(0x2d6bff, { r: 0.5 }), 200, 6, scene);
  const patch = curve([[1.7, 0.63, -3.16], [2.1, 0.35, -3.4], [2.6, 0.32, -3.44]]);
  tube(patch, 0.007, std(0x2d6bff, { r: 0.5 }), 80, 6, scene);
  const fib = curve([[2.66, 0.3, -3.45], [2.85, 0.22, -3.44], [3.0, 0.3, -3.48]]);
  tube(fib, 0.005, basic(0xffe14a, { hdr: 1.3 }), 60, 6, scene);

  // 軌道
  const tail = [[1.6, 0.64, -3.05], [1.7, 0.63, -3.16], [2.1, 0.35, -3.4], [2.6, 0.36, -3.44], [2.85, 0.22, -3.44], [3.0, 0.3, -3.48], [3.0, 0.3, -3.8]];
  const wiredOutP = [[-1.3, 0.3, -1.6], [-1.3, 0.2, -1.83], [-1.25, 0.03, -2.0], [-0.6, 0.03, -3.2], [1.3, 0.03, -3.35], [1.52, 0.4, -3.3], [1.62, 0.64, -3.16], ...tail.slice(1)];
  const wifiOutP = [[-1.3, 0.3, -1.6], [-1.25, 0.56, -1.8], [-0.6, 1.3, -2.2], [0.6, 1.4, -2.7], [1.4, 0.9, -3.05], [1.6, 0.8, -3.13], ...tail];
  const tracks = {
    wiredOut: curve(wiredOutP), wifiOut: curve(wifiOutP),
    wiredIn: curve([...wiredOutP].reverse()), wifiIn: curve([...wifiOutP].reverse()),
  };

  // Wi‑Fi 波前
  const waves = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), fresnelMat(0x22f3ff, 2.2, 1.4, THREE.DoubleSide));
    m.visible = false; scene.add(m); waves.push(m);
  }
  const pcAntPos = V(-1.25, 0.6, -1.8), rtAntPos = V(1.6, 0.85, -3.13);

  const L = (t, x, y, z, c) => { const s = label(t, { color: c }); s.position.set(x, y, z); s.material.opacity = 0; scene.add(s); return s; };
  const lbls = [
    [L('網路線（乙太網路）', -0.4, 0.25, -2.9, '#8fb8ff'), 'wired', 0.05, 0.5],
    [L('Wi‑Fi：5 GHz 電磁波\n波長約 6 cm', -0.2, 1.75, -2.3, '#22f3ff'), 'wifi', 0.05, 0.55],
    [L('路由器', 1.6, 1.05, -3.05, '#9fffcf'), 'all', 0.4, 0.72],
    [L('光纖數據機（ONT）\n電 ⇄ 光', 2.6, 0.75, -3.4, '#ffe14a'), 'all', 0.62, 1],
  ];
  return {
    name: 'room', scene, sig: 0.035, lightK: 4, near: 0.005, far: 40,
    bloom: { s: 0.6, r: 0.4, t: 0.84 }, env: 0.35,
    tracks,
    cams: { wiredOut: { dist: 0.55, h: 0.2 }, wiredIn: { dist: 0.55, h: 0.2 }, wifiOut: { dist: 0.7, h: 0.25 }, wifiIn: { dist: 0.7, h: 0.25 } },
    update(time, dt, S) {
      const wifi = S.track.startsWith('wifi');
      const inb = S.track.endsWith('In');
      const src = inb ? rtAntPos : pcAntPos;
      const active = wifi && (inb ? S.u > 0.4 && S.u < 0.95 : S.u < 0.55);
      waves.forEach((m, i) => {
        const ph = (time * 0.9 + i / waves.length) % 1;
        m.visible = active;
        m.position.copy(src);
        m.scale.setScalar(0.05 + ph * 3.2);
        m.material.uniforms.k.value = (1 - ph) * 1.1;
        m.material.uniforms.c.value.copy(S.dn ? new THREE.Color(0xffb23d) : new THREE.Color(0x22f3ff));
      });
      lbls.forEach(([s, mode, a, b]) => {
        const uu = inb ? 1 - S.u : S.u;
        const ok = mode === 'all' || (mode === 'wifi') === wifi;
        popLabel(s, ok && uu >= a && uu <= b, dt);
      });
    },
  };
}
