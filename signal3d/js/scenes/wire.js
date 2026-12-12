// USB 線內部：D+/D− 雙絞線、電源線、編織屏蔽；電子慢慢漂、電磁波飛快（單位：0.1 mm）
import * as THREE from 'three';
import { V, curve, std, basic, label, canvasTex, rng, glowTex, Q, popLabel } from '../common.js';

const L = 640, PITCH = 70, HR = 2.7;
class Helix extends THREE.Curve {
  constructor(phase, r = HR) { super(); this.phase = phase; this.r = r; }
  getPoint(t, out = new THREE.Vector3()) {
    const z = -t * L, a = (z / PITCH) * Math.PI * 2 + this.phase;
    return out.set(this.r * Math.cos(a), this.r * Math.sin(a), z + 40);
  }
}

export function build() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020306);
  scene.fog = new THREE.FogExp2(0x020306, 0.006);
  scene.add(new THREE.HemisphereLight(0x5070a0, 0x050508, 0.6));

  // 編織屏蔽（從內側看）
  const braid = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#2a2d33'; g.fillRect(0, 0, w, h);
    for (let i = -8; i < 16; i++) {
      for (const dir of [1, -1]) {
        g.strokeStyle = 'rgba(200,205,215,.55)'; g.lineWidth = 7;
        g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + dir * h, h); g.stroke();
        g.strokeStyle = 'rgba(40,40,46,.8)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(i * 32 + 5, 0); g.lineTo(i * 32 + 5 + dir * h, h); g.stroke();
      }
    }
  }, { repeat: [10, 60] });
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(19, 19, L + 200, 48, 1, true), std(0xffffff, { map: braid, m: 0.85, r: 0.35, side: THREE.BackSide }));
  shield.rotation.x = Math.PI / 2; shield.position.z = 40 - L / 2; scene.add(shield);
  const foil = new THREE.Mesh(new THREE.CylinderGeometry(17.5, 17.5, L + 200, 48, 1, true), std(0xb8c4d0, { m: 0.9, r: 0.2, t: 0.25, side: THREE.BackSide }));
  foil.rotation.x = Math.PI / 2; foil.position.z = 40 - L / 2; scene.add(foil);

  // 雙絞線 D+（綠）D−（白）
  const conductors = [];
  [[0, 0x2fbf5a, 'D+'], [Math.PI, 0xe8e8e8, 'D−']].forEach(([ph, col]) => {
    const h = new Helix(ph);
    const ins = new THREE.Mesh(new THREE.TubeGeometry(h, 600, 2.2, 14, false), std(col, { r: 0.4, t: 0.55, dw: false }));
    const cu = new THREE.Mesh(new THREE.TubeGeometry(h, 600, 1.0, 10, false), std(0xd08850, { m: 1, r: 0.28, e: 0x401808, ei: 0.4 }));
    scene.add(ins, cu);
    conductors.push(h);
  });
  // VBUS（紅）GND（黑）直線
  [[10.5, 0xc8302a], [-10.5, 0x1b1b1f]].forEach(([x, col]) => {
    const c = curve([[x, 0, 60], [x, 0, -L - 20]]);
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(c, 2, 3.2, 20, false), std(col, { r: 0.45, t: 0.7 })));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(c, 2, 1.6, 12, false), std(0xd08850, { m: 1, r: 0.3 })));
  });

  // 電子：在銅芯裡幾乎不動（漂移速度極慢），只有熱擾動
  const r = rng(5);
  const NE = Math.floor(900 * Q);
  const eT = new Float32Array(NE), eJ = new Float32Array(NE * 3), eC = new Float32Array(NE);
  const ePos = new Float32Array(NE * 3);
  for (let i = 0; i < NE; i++) { eT[i] = r(); eC[i] = i % 2; for (let k = 0; k < 3; k++) eJ[i * 3 + k] = (r() - 0.5) * 1.4; }
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
  const electrons = new THREE.Points(eg, new THREE.PointsMaterial({ color: new THREE.Color(0.6, 0.85, 3), size: 0.55, map: glowTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  electrons.frustumCulled = false; scene.add(electrons);

  // 電磁波環
  const rings = [];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(5.4 + i * 0.12, 0.06, 6, 64), basic(0x22f3ff, { add: true, t: 0.5, hdr: 1.2 }));
    scene.add(m); rings.push(m);
  }
  // 速度刻度環
  for (let z = 40; z > -L; z -= 40) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(16.8, 0.08, 6, 64), basic(0x335577, { t: 0.5 }));
    m.position.z = z; scene.add(m);
  }

  const lbls = [
    [label('D+', { color: '#5dff8a' }), V(-5, 6, -40), [0, 0.35]],
    [label('D−', { color: '#ffffff' }), V(5, -6, -46), [0, 0.35]],
    [label('VBUS 5V', { color: '#ff7a6b' }), V(10.5, 5.5, -70), [0, 0.45]],
    [label('GND', { color: '#b8c0cc' }), V(-10.5, 5.5, -70), [0, 0.45]],
    [label('編織屏蔽層', { color: '#cfd8e3' }), V(0, 14, -120), [0.05, 0.55]],
    [label('電子本身只漂移 ≈ 0.1 mm/s\n跑得快的是「電磁波」≈ 2×10⁸ m/s', { color: '#ffe680' }), V(0, 10.5, -260), [0.25, 0.8]],
    [label('D+ 與 D− 電壓相反 → 差分訊號抗干擾', { color: '#9ff' }), V(0, -10.5, -420), [0.5, 0.95]],
  ];
  lbls.forEach(([s, p]) => { s.position.copy(p); scene.add(s); s.material.opacity = 0; });

  const run = curve([[0, 0.3, 50], [0.3, 0, -100], [-0.3, 0.2, -300], [0.2, -0.2, -500], [0, 0, -L + 20]]);
  const tmp = new THREE.Vector3();
  return {
    name: 'wire', scene, sig: 1.1, lightK: 2.2, near: 0.1, far: 1200,
    bloom: { s: 0.6, r: 0.45, t: 0.82 }, env: 0.4,
    tracks: { run },
    cams: { run: { dist: 16, h: 7.4, side: 0 } },
    update(time, dt, S) {
      for (let i = 0; i < NE; i++) {
        const h = conductors[eC[i]];
        h.getPoint(eT[i], tmp);
        eT[i] += (eC[i] ? -1 : 1) * 0.0000006 * dt * 60; // 漂移極慢
        const j = i * 3, w = 0.35;
        ePos[j] = tmp.x + eJ[j] * 0.6 + Math.sin(time * 9 + i) * w;
        ePos[j + 1] = tmp.y + eJ[j + 1] * 0.6 + Math.cos(time * 8 + i * 1.3) * w;
        ePos[j + 2] = tmp.z + eJ[j + 2] * 3;
      }
      eg.attributes.position.needsUpdate = true;
      const p = S.sigPos;
      rings.forEach((m, i) => {
        m.position.set(0, 0, p.z + i * 3.2 + ((time * 40) % 3.2));
        m.material.opacity = (1 - i / rings.length) * 0.45;
      });
      lbls.forEach(([s, , [a, b]]) => popLabel(s, S.u > a && S.u < b, dt));
    },
  };
}
