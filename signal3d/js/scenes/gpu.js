// GPU（示意比例）：HBM → TSV → 中介層 → SM → Tensor Core → NVLink → 第二顆 GPU → 選出第一個 token
import * as THREE from 'three';
import { V, curve, std, basic, box, tube, label, canvasTex, instBoxes, rng, popLabel, smooth } from '../common.js';

const SMN = 8, SMP = 4.2, SM0 = -((SMN - 1) * SMP) / 2;
const TC = V(SM0 + 4 * SMP, 4.9, SM0 + 3 * SMP);
const GPU1X = 130;

function nearestU(c, p, n = 1200) {
  let best = 0, bd = 1e9; const t = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, t); const d = t.distanceToSquared(p); if (d < bd) { bd = d; best = i / n; } }
  return best;
}

function pkg(scene, ox, r, withTC) {
  const g = new THREE.Group(); g.position.x = ox; scene.add(g);
  box(120, 4, 120, std(0x2a3a22, { r: 0.7 }), 0, -2, 0, g);
  const caps = [];
  for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = 48 + r() * 9; caps.push({ x: Math.cos(a) * d, y: 0.5, z: Math.sin(a) * d, sx: 2, sy: 1, sz: 1.2, ry: r() * 3 }); }
  instBoxes(caps, std(0x9a8a6a, { m: 0.6, r: 0.4 }), g);
  box(84, 1.5, 60, std(0x30364a, { m: 0.6, r: 0.3 }), 0, 0.75, 0, g);
  const dieTex = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#141a2c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(120,160,255,${r() * 0.15})`; c.fillRect(r() * w, r() * h, 2 + r() * 8, 1 + r() * 3); } });
  box(36, 2, 36, [std(0x1a1f30), std(0x1a1f30), std(0xffffff, { map: dieTex, m: 0.5, r: 0.35 }), std(0x1a1f30), std(0x1a1f30), std(0x1a1f30)], 0, 2.5, 0, g);
  // SM 陣列
  const sms = [];
  for (let i = 0; i < SMN; i++) for (let j = 0; j < SMN; j++) {
    const hide = withTC && i === 4 && j === 3;
    sms.push({ x: SM0 + i * SMP, y: 3.8, z: SM0 + j * SMP, sx: hide ? 0.001 : 3.5, sy: 0.6, sz: hide ? 0.001 : 3.5, c: new THREE.Color(0.03, 0.09, 0.07) });
  }
  const smMesh = instBoxes(sms, std(0xffffff, { r: 0.85, m: 0 }), g);
  // HBM 堆疊
  const layers = [], tsv = [];
  for (const x of [-26, 26]) for (const z of [-17, -5.7, 5.7, 17]) {
    layers.push({ x, y: 2, z, sx: 9, sy: 1, sz: 10, c: new THREE.Color(0.12, 0.13, 0.16) });
    for (let k = 0; k < 8; k++) layers.push({ x, y: 2.5 + k * 0.95 + 0.375 + 0.2, z, sx: 9, sy: 0.75, sz: 10, c: new THREE.Color(0.2, 0.21, 0.24).multiplyScalar(0.8 + k * 0.04) });
    for (let a = 0; a < 4; a++) for (let b = 0; b < 5; b++) tsv.push({ x: x - 3 + a * 2, y: 6.4, z: z - 4 + b * 2, sx: 0.14, sy: 8.2, sz: 0.14 });
  }
  instBoxes(layers, std(0xffffff, { m: 0.7, r: 0.35, t: withTC ? 0.78 : 1 }), g);
  instBoxes(tsv, basic(0xffc040, { hdr: 0.75 }), g);
  return { g, smMesh };
}

export function build() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040509);
  scene.fog = new THREE.Fog(0x040509, 140, 420);
  scene.add(new THREE.HemisphereLight(0xb0c4ff, 0x0a0a10, 0.8));
  const sun = new THREE.DirectionalLight(0xffffff, 1.0); sun.position.set(-60, 160, 80); scene.add(sun);
  const r = rng(91);
  const g0 = pkg(scene, 0, r, true);
  const g1 = pkg(scene, GPU1X, r, false);

  // Tensor Core（4×4×4 乘加立方）
  const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.5, 1.9, 3.5)), basic(0x7cff6b, { hdr: 2 }));
  frame.position.copy(TC); scene.add(frame);
  const cubes = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) cubes.push({ x: TC.x + (i - 1.5) * 0.62, y: TC.y + (j - 1.5) * 0.42, z: TC.z + (k - 1.5) * 0.62, sx: 0.24, sy: 0.18, sz: 0.24, c: new THREE.Color(0.05, 0.12, 0.08) });
  const lattice = instBoxes(cubes, basic(0xffffff), scene);
  const cubeIdx = cubes.map((_, n) => [Math.floor(n / 16), Math.floor(n / 4) % 4, n % 4]);

  // NVLink
  const nvPts = [[18, 3.2, 0], [45, 1.2, 0], [62, 8, 0], [68, 8, 0], [85, 1.2, 0], [GPU1X - 18, 3.2, 0]];
  const nv = curve(nvPts);
  tube(nv, 0.7, std(0x18e0a0, { e: 0x10ff9a, ei: 0.8, m: 0.5, r: 0.3, t: 0.9 }), 200, 10, scene);

  const run = curve([[-70, 45, 60], [-42, 20, 32], [-26, 13, 17], [-26, 10.6, 17], [-26, 3.2, 17], [-21, 2.0, 13], [-17, 3.4, 8], [-10, 4.7, 4], [-4, 4.8, 0.5], [TC.x - 1.8, TC.y, TC.z + 0.9], [TC.x, TC.y, TC.z], [TC.x + 1.8, TC.y, TC.z - 0.9], [9, 4.8, -4], [15, 4.6, -1.5], [18, 4.4, 0], ...nvPts.slice(1, -1).map((p) => [p[0], p[1] + 1.25, p[2]]), [GPU1X - 18, 4.4, 0], [GPU1X - 8, 4.8, 2], [GPU1X, 4.8, -2], [GPU1X + 6, 9, -8], [GPU1X + 12, 26, -26]]);

  const uTC = nearestU(run, TC), uNV = nearestU(run, V(45, 2.4, 0)), uG1 = nearestU(run, V(GPU1X - 8, 4.8, 2)), uOut = nearestU(run, V(GPU1X + 6, 9, -8));
  const uHBM = nearestU(run, V(-26, 3.2, 17)), uSM = nearestU(run, V(-10, 4.7, 4));
  const flipU = (uG1 + uOut) / 2 + 0.02;

  const lb = (t, x, y, z, c, px = 1) => { const s = label(t, { px, color: c }); s.position.set(x, y, z); s.material.opacity = 0; scene.add(s); return s; };
  const lbls = [
    [lb('HBM 高頻寬記憶體\n8 層晶片疊在一起，存著模型權重', -26, 19, 17, '#ffd27a'), 0, uHBM],
    [lb('TSV 矽穿孔：垂直的資料電梯', -36, 7, 24, '#ffc040'), uHBM - 0.06, uHBM + 0.05],
    [lb('矽中介層：HBM ⇄ GPU 的超寬高速公路', -16, 6, 22, '#c9d4ff'), uHBM, uSM + 0.02],
    [lb('Prefill：整句 6 個 token 一起算\n64 個 SM 同時開工', -2, 10, 10, '#7cff6b'), uSM - 0.03, uTC - 0.02],
    [lb('Tensor Core：一次做一整塊矩陣乘加\n2×1 + 3×2 + 1×3 + 4×1 = 15', TC.x, TC.y + 2.3, TC.z, '#7cff6b'), uTC - 0.05, uTC + 0.05],
    [lb('NVLink：GPU0 算出 8，GPU1 算出 7\n加起來 = 15', 65, 15, 0, '#22f3ff'), uNV - 0.04, uG1],
    [lb('GPU 1', GPU1X, 13, 22, '#cfe8ff'), uNV, uOut],
    [lb('Decode：算出下一個字的機率', GPU1X + 2, 16, 6, '#ffe680'), uG1 - 0.02, flipU + 0.04],
  ];
  const cands = [['天空 62%', '#ffb23d'], ['因為 21%', '#cfd8e3'], ['藍色 9%', '#cfd8e3'], ['陽光 4%', '#cfd8e3']].map(([t, c], i) => {
    const s = label(t, { px: 1.1, color: c }); s.position.set(GPU1X + 10 + i * 0.4, 11 - i * 2.2, -6 + i * 1.6); s.material.opacity = 0; scene.add(s); return s;
  });
  const chosen = lb('第一個 token：「天空」', GPU1X + 9, 19, -16, '#ffb23d', 1.3);

  const tmpC = new THREE.Color();
  return {
    name: 'gpu', scene, sig: 0.5, lightK: 0.25, near: 0.05, far: 900,
    bloom: { s: 0.5, r: 0.4, t: 0.88 }, env: 0.35,
    tracks: { run },
    flip: { run: flipU },
    slow: { run: [[0, 0.8], [uHBM - 0.05, 1.6], [uSM, 1.6], [uTC - 0.04, 4.5], [uTC + 0.04, 1.4], [uNV, 0.8], [uG1 - 0.03, 3.2], [uOut + 0.04, 1.2]] },
    cams: { run: { dist: 10, h: 4, zoom: [[0, 1.3], [uHBM - 0.03, 0.7], [uSM, 0.75], [uTC - 0.04, 0.6], [uTC + 0.03, 0.6], [uTC + 0.08, 0.8], [uNV, 1.6], [uG1, 1], [1, 1.4]] } },
    update(time, dt, S) {
      // SM 陣列在 prefill 時一波波亮起
      const act = smooth(uSM - 0.05, uSM, S.u) * (1 - smooth(uNV, uNV + 0.05, S.u));
      const act1 = smooth(uNV + 0.05, uG1, S.u) * (1 - smooth(uOut, uOut + 0.05, S.u));
      [[g0.smMesh, act], [g1.smMesh, act1]].forEach(([m, a]) => {
        for (let n = 0; n < SMN * SMN; n++) {
          const i = Math.floor(n / SMN), j = n % SMN;
          const w = 0.5 + 0.5 * Math.sin(time * 6 - (i + j) * 0.7);
          tmpC.setRGB(0.03 + a * w * 0.03, 0.09 + a * w * 0.22, 0.07 + a * w * 0.11);
          m.setColorAt(n, tmpC);
        }
        m.instanceColor.needsUpdate = true;
      });
      // Tensor Core 乘加
      const tc = smooth(uTC - 0.05, uTC, S.u);
      const ph = (time * 3) % 6;
      cubeIdx.forEach(([i, j, k], n) => {
        const on = tc * (Math.abs(i + j + k - ph * 1.6) < 1.2 ? 1 : 0.25);
        tmpC.setRGB(0.04 + on * (j === 3 ? 1.3 : 0.25), 0.1 + on * 1.1, 0.07 + on * (i === 0 ? 1.2 : 0.35));
        lattice.setColorAt(n, tmpC);
      });
      lattice.instanceColor.needsUpdate = true;
      lbls.forEach(([s, a, b]) => popLabel(s, S.u >= a && S.u <= b, dt));
      const showC = S.u > uG1 - 0.01;
      cands.forEach((s, i) => {
        popLabel(s, showC && (i === 0 || S.u < flipU), dt);
        if (i === 0 && S.u > flipU) s.scale.multiplyScalar(1.25);
      });
      popLabel(chosen, S.u > flipU, dt);
    },
  };
}
