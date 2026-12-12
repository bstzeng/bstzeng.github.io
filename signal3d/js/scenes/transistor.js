// 金屬導線層 M6→M1 → 接點 → GAA 奈米片電晶體（單位：約 1 nm）
import * as THREE from 'three';
import { V, routed, std, basic, box, label, instBoxes, rng, points, glowTex, Q, popLabel, smooth } from '../common.js';

const LAYERS = [
  { n: 'M6', y: 100, w: 8, h: 6, pitch: 22, dir: 'x' },
  { n: 'M5', y: 82, w: 6, h: 5, pitch: 16, dir: 'z' },
  { n: 'M4', y: 66, w: 4.5, h: 4, pitch: 12, dir: 'x' },
  { n: 'M3', y: 52, w: 3.5, h: 3, pitch: 9, dir: 'z' },
  { n: 'M2', y: 40, w: 2.6, h: 2.6, pitch: 7, dir: 'x' },
  { n: 'M1', y: 30, w: 2, h: 2, pitch: 5, dir: 'z' },
];
const HALF = 36;

export function build() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05040a);
  scene.fog = new THREE.Fog(0x05040a, 90, 260);
  scene.add(new THREE.HemisphereLight(0xb0c0ff, 0x281810, 1.4));
  const sun = new THREE.DirectionalLight(0xfff0e0, 1.6); sun.position.set(80, 160, 60); scene.add(sun);

  const r = rng(41);
  const copper = std(0xc87533, { m: 1, r: 0.32 });
  // 背景導線
  const wires = [];
  LAYERS.forEach((L) => {
    for (let o = -HALF + L.pitch / 2; o < HALF; o += L.pitch) {
      let s = -HALF;
      while (s < HALF) {
        const len = 10 + r() * 40, e = Math.min(HALF, s + len);
        if (r() > 0.2) {
          const c = (s + e) / 2, l = e - s;
          wires.push(L.dir === 'x' ? { x: c, y: L.y, z: o, sx: l, sy: L.h, sz: L.w } : { x: o, y: L.y, z: c, sx: L.w, sy: L.h, sz: l });
        }
        s = e + 2 + r() * 6;
      }
    }
  });
  instBoxes(wires, copper, scene);
  // 隨機通孔
  const vias = [];
  for (let i = 1; i < LAYERS.length; i++) {
    const a = LAYERS[i - 1], b = LAYERS[i];
    for (let k = 0; k < 9; k++) vias.push({ x: (r() - 0.5) * 2 * HALF, y: (a.y + b.y) / 2, z: (r() - 0.5) * 2 * HALF, sx: b.w, sy: a.y - b.y - (a.h + b.h) / 2, sz: b.w });
  }
  instBoxes(vias, std(0x9aa3b5, { m: 1, r: 0.3 }), scene);

  // 主路徑（訊號走的導線，較亮）
  const route = [[-40, 100, 0], [-8, 100, 0], [-8, 82, 0], [-8, 82, 16], [-8, 66, 16], [8, 66, 16], [8, 52, 16], [8, 52, 4], [8, 40, 4], [0, 40, 4], [0, 30, 4], [0, 30, 0], [0, 12.5, 0], [0, 7, 0], [6, 5, 0], [12, 6, 0], [12, 22, 0], [12, 30, 0]];
  const hot = std(0xffa060, { m: 1, r: 0.25, e: 0xff6a20, ei: 0.25 });
  for (let i = 0; i < 12; i++) {
    const a = V(...route[i]), b = V(...route[i + 1]);
    const L = LAYERS.find((l) => Math.abs(l.y - a.y) < 0.1 && Math.abs(l.y - b.y) < 0.1);
    const w = L ? L.w + 0.4 : 2.6, h = L ? L.h + 0.4 : 2.6;
    const c = a.clone().add(b).multiplyScalar(0.5), d = b.clone().sub(a);
    box(Math.abs(d.x) + w, Math.abs(d.y) + h, Math.abs(d.z) + w, hot, c.x, c.y, c.z, scene);
  }

  // 基板
  box(2 * HALF + 20, 14, 2 * HALF + 20, std(0x3a4660, { r: 0.7, m: 0.2 }), 0, -7, 0, scene);
  // 電晶體陣列
  const gates = [];
  const sd = std(0x6f86b8, { r: 0.5, m: 0.3 });
  const sheetM = std(0xa0b8d8, { r: 0.35, m: 0.5, e: 0x203060, ei: 0.3 });
  const contactM = std(0x9aa3b5, { m: 1, r: 0.3 });
  const T = [];
  for (const x of [-24, 0, 24]) for (const z of [-24, 0, 24]) T.push([x, z]);
  T.forEach(([x, z], i) => {
    box(7, 10, 10, sd, x - 11.5, 5, z, scene);
    box(7, 10, 10, sd, x + 11.5, 5, z, scene);
    for (const y of [2.5, 5, 7.5]) box(16, 1.1, 8, sheetM, x, y, z, scene);
    const gm = std(0xd8b040, { m: 0.8, r: 0.3, t: 0.55, e: 0x22f3ff, ei: 0, dw: false });
    const g = box(5, 11, 12, gm, x, 5.5, z, scene);
    gates.push({ m: g, ph: r() * 6, sp: 2 + r() * 4, center: x === 0 && z === 0 });
    box(2, 18, 2, contactM, x, 20, z, scene);
    box(2, 14, 2, contactM, x + 11.5, 17, z, scene);
    box(2, 14, 2, contactM, x - 11.5, 17, z, scene);
  });
  // 通道中的電子（中央電晶體）
  const NE = Math.floor(120 * Q);
  const eX = new Float32Array(NE), eY = new Float32Array(NE), eZ = new Float32Array(NE);
  for (let i = 0; i < NE; i++) { eX[i] = -14 + r() * 28; eY[i] = [2.5, 5, 7.5][i % 3]; eZ[i] = (r() - 0.5) * 7; }
  const ePts = points(new Array(NE * 3).fill(0), new THREE.Color(0.5, 0.8, 3), 1.1, {});
  scene.add(ePts);
  const ea = ePts.geometry.attributes.position;

  const lb = (t, x, y, z, c) => { const s = label(t, { color: c }); s.position.set(x, y, z); s.material.opacity = 0; scene.add(s); return s; };
  const lbls = [
    [lb('M6 金屬層（最粗）', -30, 110, 0, '#ffb070'), 0, 0.2],
    [lb('通孔 Via：層與層之間的電梯', -16, 90, 8, '#cfd8e3', 3.5), 0.08, 0.3],
    [lb('越往下導線越細、越密', 20, 70, 20, '#ffb070', 3.5), 0.25, 0.5],
    [lb('M1（最細）', -14, 34, 4, '#ffb070', 3.5), 0.48, 0.66],
    [lb('閘極 Gate', -8, 18, 6, '#ffe27a', 3.6), 0.62, 0.82],
    [lb('奈米片通道', 0, -3, 10, '#a0d0ff', 3.2), 0.68, 0.9],
    [lb('源極', -12, 14, 0, '#a0b4ff', 3), 0.7, 0.92],
    [lb('汲極', 12, 14, -6, '#a0b4ff', 3), 0.75, 1],
    [lb('閘極通電 → 通道打開 → 電子流過\n這就是一個「1」', 0, 34, -14, '#7cff6b', 3.4), 0.78, 1],
  ];
  const run = routed(route, 2.5);
  return {
    name: 'transistor', scene, sig: 1.6, lightK: 1.6, near: 0.2, far: 700,
    bloom: { s: 0.6, r: 0.45, t: 0.82 }, env: 0.9,
    tracks: { run },
    cams: { run: { mode: 'orbit', r0: 66, r1: 46, h0: 22, h1: 12, yaw0: 0.9, yaw1: 2.4 } },
    update(time, dt, S) {
      const on = smooth(0.62, 0.7, S.u);
      gates.forEach((g) => {
        const v = g.center ? on : (Math.sin(time * g.sp + g.ph) > 0.3 ? 1 : 0);
        g.m.material.emissiveIntensity += (v * 1.6 - g.m.material.emissiveIntensity) * (1 - Math.exp(-dt * 12));
      });
      for (let i = 0; i < NE; i++) {
        eX[i] += dt * 9 * on;
        if (eX[i] > 14) eX[i] = -14;
        const jit = 0.3 * Math.sin(time * 13 + i);
        const inCh = Math.abs(eX[i]) < 8;
        ea.setXYZ(i, eX[i], eY[i] + (inCh ? jit * 0.4 : jit), inCh ? eZ[i] * 0.9 : eZ[i] * 1.2);
      }
      ea.needsUpdate = true;
      ePts.material.opacity = 0.25 + 0.75 * on;
      lbls.forEach(([s, a, b]) => popLabel(s, S.u >= a && S.u <= b, dt));
    },
  };
}
