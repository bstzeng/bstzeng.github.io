// 微觀世界：夸克、原子核、原子、DNA、核小體
import * as THREE from 'three';
import { rng, gauss, pointsMaterial, makePoints, glowSprite, lumpyGeometry, fbm3, canvasTex } from '../util.js';

// ============ 夸克（質子內部），單位：飛米 fm ============
export function buildQuark(ctx) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040108);
  scene.environment = ctx.roomEnv;
  const r = rng(11);
  const labels = [];

  const qcols = [new THREE.Color(1.0, 0.16, 0.12), new THREE.Color(0.15, 1.0, 0.3), new THREE.Color(0.2, 0.45, 1.0)];
  const base = [];
  const tilt = new THREE.Euler(0.5, 0.3, 0.2);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    base.push(new THREE.Vector3(Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34).applyEuler(tilt));
  }
  const quarks = [];
  const qGeo = new THREE.SphereGeometry(0.075, 48, 32);
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(qGeo, new THREE.MeshStandardMaterial({
      color: qcols[i], emissive: qcols[i], emissiveIntensity: 1.1, roughness: 0.25 }));
    const halo = glowSprite(qcols[i], 0.3, 0.9);
    m.add(halo);
    const core = glowSprite(0xffffff, 0.08, 0.6);
    m.add(core);
    scene.add(m);
    quarks.push(m);
  }
  labels.push({ text: '上夸克 u', at: quarks[0], sMax: -14.6 });
  labels.push({ text: '上夸克 u', at: quarks[1], sMax: -14.6 });
  labels.push({ text: '下夸克 d', at: quarks[2], sMax: -14.6 });

  // 膠子弦：三條發光能量弦交會在中間（Y 字形）
  const NS = 520;
  const strPos = new Float32Array(NS * 3 * 3), strCol = [], strSize = [], jit = [];
  for (let q = 0; q < 3; q++) for (let j = 0; j < NS; j++) {
    const t = j / (NS - 1);
    const c = qcols[q].clone().lerp(new THREE.Color(1, 0.85, 0.6), t * 0.85);
    strCol.push(c.r * 0.9, c.g * 0.9, c.b * 0.9);
    strSize.push(0.006 + 0.01 * r());
    jit.push(gauss(r) * 0.012, gauss(r) * 0.012, gauss(r) * 0.012, r() * 6.28);
  }
  const strMat = pointsMaterial({ minPx: 1.5, maxPx: 14, twinkle: 0.4 });
  const strings = makePoints(strPos, strCol, strSize, strMat);
  scene.add(strings);
  const gluonLbl = new THREE.Object3D(); scene.add(gluonLbl);
  labels.push({ text: '膠子（把夸克黏在一起）', at: gluonLbl, sMax: -14.65, cls: 'sm' });

  // 膠子海：滿滿的能量雲
  const sea = [], seaC = [], seaS = [];
  for (let i = 0; i < 4200; i++) {
    const v = new THREE.Vector3(gauss(r), gauss(r), gauss(r)).multiplyScalar(0.33);
    if (v.length() > 0.9) v.setLength(0.9 * r());
    sea.push(v.x, v.y, v.z);
    const hot = r();
    const c = new THREE.Color().setHSL(0.06 + 0.08 * hot, 1, 0.5);
    seaC.push(c.r * 0.3, c.g * 0.3, c.b * 0.3);
    seaS.push(0.006 + 0.012 * r());
  }
  const seaMat = pointsMaterial({ minPx: 1, maxPx: 10, twinkle: 0.9 });
  const seaPts = makePoints(sea, seaC, seaS, seaMat);
  scene.add(seaPts);

  // 質子邊界：模糊的殼
  const sh = [], shC = [], shS = [];
  for (let i = 0; i < 5000; i++) {
    const v = new THREE.Vector3(gauss(r), gauss(r), gauss(r)).normalize().multiplyScalar(0.84 + gauss(r) * 0.06);
    sh.push(v.x, v.y, v.z);
    shC.push(0.22, 0.1, 0.28);
    shS.push(0.008 + 0.012 * r());
  }
  const shell = makePoints(sh, shC, shS, pointsMaterial({ minPx: 1, maxPx: 8, twinkle: 0.6, opacity: 0.8 }));
  scene.add(shell);
  const shellLbl = new THREE.Object3D(); shellLbl.position.set(-0.6, 0.62, 0); scene.add(shellLbl);
  labels.push({ text: '質子的邊界', at: shellLbl, sMin: -15.0, sMax: -14.6, cls: 'sm' });

  // 虛粒子對：一下出現、一下消失
  const NP = 36;
  const pairGeo = new THREE.SphereGeometry(0.016, 16, 12);
  const pairMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pairs = new THREE.InstancedMesh(pairGeo, pairMat, NP * 2);
  const pairData = [];
  for (let i = 0; i < NP; i++) {
    const c = qcols[i % 3].clone().lerp(new THREE.Color(1, 1, 1), 0.25).multiplyScalar(0.9);
    pairs.setColorAt(i * 2, c); pairs.setColorAt(i * 2 + 1, c.clone().multiplyScalar(0.6));
    pairData.push({ p: new THREE.Vector3(), d: new THREE.Vector3(), t0: r() * 3, life: 0.8 + r() * 1.4 });
  }
  scene.add(pairs);
  scene.add(new THREE.AmbientLight(0xffffff, 0.3));

  const dummy = new THREE.Object3D();
  const J = new THREE.Vector3(), Q = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const n1 = new THREE.Vector3(), n2 = new THREE.Vector3(), dir = new THREE.Vector3(), p = new THREE.Vector3();
  function update({ time }) {
    for (let i = 0; i < 3; i++) {
      Q[i].copy(base[i]).add(new THREE.Vector3(
        Math.sin(time * 1.7 + i * 2.1) * 0.06, Math.sin(time * 1.3 + i * 1.3) * 0.06, Math.cos(time * 1.9 + i) * 0.06));
      quarks[i].position.copy(Q[i]);
    }
    J.set(Math.sin(time * 0.9) * 0.04, Math.cos(time * 1.1) * 0.04, Math.sin(time * 0.7 + 1) * 0.04);
    gluonLbl.position.copy(J).lerp(Q[0], 0.5);
    const a = strings.geometry.attributes.position;
    for (let q = 0; q < 3; q++) {
      dir.subVectors(J, Q[q]);
      const len = dir.length(); dir.normalize();
      n1.set(0, 1, 0).cross(dir).normalize(); n2.crossVectors(dir, n1);
      for (let j = 0; j < NS; j++) {
        const k = q * NS + j, t = j / (NS - 1);
        const env = Math.sin(Math.PI * t);
        const w1 = Math.sin(t * 9 + time * 5 + q) * 0.035 * env, w2 = Math.cos(t * 7 - time * 4 + q * 2) * 0.035 * env;
        const ph = jit[k * 4 + 3];
        p.copy(Q[q]).addScaledVector(dir, len * t).addScaledVector(n1, w1 + jit[k * 4] * (1 + Math.sin(time * 3 + ph)))
          .addScaledVector(n2, w2 + jit[k * 4 + 1] * (1 + Math.cos(time * 2.5 + ph)));
        p.z += jit[k * 4 + 2];
        a.setXYZ(k, p.x, p.y, p.z);
      }
    }
    a.needsUpdate = true;
    seaPts.rotation.y = time * 0.15; seaPts.rotation.x = Math.sin(time * 0.2) * 0.3;
    for (let i = 0; i < NP; i++) {
      const P = pairData[i];
      let u = (time - P.t0) / P.life;
      if (u > 1 || u < 0) {
        P.t0 = time + r() * 0.6; P.life = 0.7 + r() * 1.3;
        P.p.set(gauss(r), gauss(r), gauss(r)).multiplyScalar(0.3);
        P.d.set(gauss(r), gauss(r), gauss(r)).normalize();
        u = 0;
      }
      const sc = Math.sin(Math.PI * Math.max(0, u)), sep = 0.02 + 0.09 * Math.sin(Math.PI * Math.max(0, u));
      dummy.scale.setScalar(Math.max(sc, 0.001));
      dummy.position.copy(P.p).addScaledVector(P.d, sep); dummy.updateMatrix(); pairs.setMatrixAt(i * 2, dummy.matrix);
      dummy.position.copy(P.p).addScaledVector(P.d, -sep); dummy.updateMatrix(); pairs.setMatrixAt(i * 2 + 1, dummy.matrix);
    }
    pairs.instanceMatrix.needsUpdate = true;
  }
  return {
    id: 'quark', name: '夸克', short: '夸克', icon: '🔴', k: -14.9, unit: 1e-15, scene, labels, update,
    bloom: [0.75, 0.5, 0.75], exposure: 1.0,
    sizeText: '小於 0.000000000000000001 公尺',
    body: '這是質子的裡面！三顆夸克被「膠子」像橡皮筋一樣緊緊綁在一起，永遠拉不開。紅、綠、藍不是真的顏色，是科學家給夸克的一種特性取的名字。',
    fact: '夸克小到現在的儀器還量不出它有多大。質子的質量大部分不是來自夸克，而是來自這些膠子的能量！',
  };
}

// ============ 原子核（碳 12：6 質子 + 6 中子），單位：飛米 ============
let NUCLEONS = null;
function nucleonLayout() {
  if (NUCLEONS) return NUCLEONS;
  const r = rng(7);
  const pts = [];
  for (let i = 0; i < 12; i++) pts.push(new THREE.Vector3(gauss(r), gauss(r), gauss(r)).multiplyScalar(1.2));
  for (let it = 0; it < 400; it++) {
    for (let i = 0; i < 12; i++) {
      pts[i].multiplyScalar(0.985);
      for (let j = 0; j < 12; j++) if (i !== j) {
        const d = pts[i].clone().sub(pts[j]);
        const L = d.length();
        if (L < 1.55) pts[i].addScaledVector(d.normalize(), (1.55 - L) * 0.5);
      }
    }
  }
  let top = 0;
  pts.forEach((p, i) => { if (p.y > pts[top].y) top = i; });
  const shift = pts[top].clone();
  const isP = pts.map(() => false);
  isP[top] = true;
  let n = 1;
  for (let i = 0; i < 12 && n < 6; i++) if (!isP[i] && (i * 7) % 3 !== 0) { isP[i] = true; n++; }
  for (let i = 0; i < 12 && n < 6; i++) if (!isP[i]) { isP[i] = true; n++; }
  NUCLEONS = { pts: pts.map((p) => p.clone().sub(shift)), isP, top };
  return NUCLEONS;
}
function nucleonMaterials() {
  const bump = canvasTex(256, 128, (g, w, h) => {
    const im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = 128 + 90 * fbm3(x / 22, y / 22, 0.5, 4);
      const i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }, { srgb: false });
  const P = new THREE.MeshPhysicalMaterial({ color: 0xc8231c, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25,
    sheen: 0.4, sheenColor: new THREE.Color(1, 0.35, 0.3), emissive: 0x2a0402, bumpMap: bump, bumpScale: 1.2 });
  const N = new THREE.MeshPhysicalMaterial({ color: 0x5f7896, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25,
    sheen: 0.4, sheenColor: new THREE.Color(0.6, 0.75, 1), emissive: 0x05080e, bumpMap: bump, bumpScale: 1.2 });
  return { P, N };
}
export function buildNucleus(ctx) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05030a);
  scene.environment = ctx.roomEnv;
  scene.environmentIntensity = 0.35;
  const { pts, isP, top } = nucleonLayout();
  const mats = nucleonMaterials();
  const geo = new THREE.SphereGeometry(0.84, 64, 48);
  const meshes = [];
  const labels = [];
  pts.forEach((p, i) => {
    const m = new THREE.Mesh(geo, isP[i] ? mats.P : mats.N);
    m.position.copy(p);
    m.rotation.set(i, i * 2, i * 3);
    scene.add(m); meshes.push(m);
  });
  const pi = top, ni = isP.findIndex((x) => !x);
  labels.push({ text: '質子（帶正電）', at: meshes[pi], sMin: -14.5, sMax: -13.5 });
  // 找一顆在外側的中子
  let best = ni, by = -99;
  pts.forEach((p, i) => { if (!isP[i] && p.y + p.x * 0.3 > by) { by = p.y + p.x * 0.3; best = i; } });
  labels.push({ text: '中子（不帶電）', at: meshes[best], sMin: -14.5, sMax: -13.5 });
  const ctr = new THREE.Object3D(); ctr.position.copy(pts.reduce((a, b) => a.add(b), new THREE.Vector3()).multiplyScalar(1 / 12));
  scene.add(ctr);
  const nucLbl = new THREE.Object3D(); nucLbl.position.copy(ctr.position).add(new THREE.Vector3(2.6, 1.2, 0)); scene.add(nucLbl);
  labels.push({ text: '碳原子的原子核', at: nucLbl, sMin: -14.0, sMax: -13.3 });

  // 強作用力的光暈
  const halo = glowSprite(0xff9a5a, 14, 0.12); halo.position.copy(ctr.position); scene.add(halo);
  const r = rng(3);
  const hz = [], hc = [], hs = [];
  for (let i = 0; i < 2600; i++) {
    const v = new THREE.Vector3(gauss(r), gauss(r), gauss(r)).multiplyScalar(1.6).add(ctr.position);
    hz.push(v.x, v.y, v.z); hc.push(0.4, 0.2, 0.1); hs.push(0.02 + 0.04 * r());
  }
  scene.add(makePoints(hz, hc, hs, pointsMaterial({ minPx: 1, maxPx: 8, twinkle: 0.8, opacity: 0.5 })));

  const key = new THREE.DirectionalLight(0xfff0e0, 1.6); key.position.set(3, 5, 2); scene.add(key);
  const rim = new THREE.DirectionalLight(0x88aaff, 1.0); rim.position.set(-4, -1, -3); scene.add(rim);
  function update({ time }) {
    meshes.forEach((m, i) => {
      if (i === top) return;
      m.position.set(pts[i].x + Math.sin(time * 2.3 + i) * 0.05, pts[i].y + Math.sin(time * 1.9 + i * 2) * 0.05, pts[i].z + Math.cos(time * 2.1 + i) * 0.05);
    });
  }
  return {
    id: 'nucleus', name: '原子核', short: '原子核', icon: '🟠', k: -14.2, unit: 1e-15, scene, labels, update,
    bloom: [0.35, 0.5, 0.95], exposure: 0.95,
    sizeText: '大約 0.000000000000005 公尺（5 飛米）',
    body: '剛剛那顆質子，和其他質子、中子擠在一起，就變成原子核。這是碳原子的原子核：6 顆質子（紅色）加 6 顆中子（藍灰色）。',
    fact: '原子核超級重：一湯匙原子核物質，重量比一座大山還重！',
  };
}

// ============ 原子（碳），單位：皮米 pm ============
export function buildAtom(ctx) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x01040c);
  scene.environment = ctx.roomEnv;
  const labels = [];
  const r = rng(5);

  // 原子核：真實大小（約 0.005 皮米），另外加一個「永遠看得到」的光點
  const { pts, isP } = nucleonLayout();
  const mats = nucleonMaterials();
  const nuc = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.84, 32, 24);
  pts.forEach((p, i) => { const m = new THREE.Mesh(geo, isP[i] ? mats.P : mats.N); m.position.copy(p); nuc.add(m); });
  nuc.scale.setScalar(0.001);
  scene.add(nuc);
  const key = new THREE.DirectionalLight(0xfff0e0, 2.2); key.position.set(3, 5, 2); scene.add(key);
  const ctr = pts.reduce((a, b) => a.clone().add(b), new THREE.Vector3()).multiplyScalar(0.001 / 12);
  const nucGlow = makePoints([ctr.x, ctr.y, ctr.z], [3.5, 2.2, 1.4], [0.02], pointsMaterial({ minPx: 7, maxPx: 400, sharp: 3 }));
  scene.add(nucGlow);
  const nucLbl = new THREE.Object3D(); nucLbl.position.copy(ctr); scene.add(nucLbl);
  labels.push({ text: '原子核在這裡（小到幾乎看不見）', at: nucLbl, sMin: -11.6, sMax: -9.3, cls: 'sm' });

  // 電子雲：依照量子力學的機率分佈取樣（1s、2s、2p）
  const P = [], C = [], S = [];
  const a1 = 52.9 / 5.67, a2 = 52.9 / 3.14;
  const push = (v, c, s) => { P.push(v.x + ctr.x, v.y + ctr.y, v.z + ctr.z); C.push(c[0], c[1], c[2]); S.push(s); };
  const randDir = () => new THREE.Vector3(gauss(r), gauss(r), gauss(r)).normalize();
  for (let i = 0; i < 16000; i++) { // 1s
    const rr = -(a1 / 2) * Math.log(r() * r() * r());
    push(randDir().multiplyScalar(rr), [0.2, 0.3, 0.42], 0.25 + r() * 0.3);
  }
  for (let i = 0; i < 16000;) { // 2s：(2 - r/a)^2 e^{-r/a} r^2
    const rr = r() * 12 * a2;
    const f = Math.pow(2 - rr / a2, 2) * Math.exp(-rr / a2) * rr * rr / (a2 * a2);
    if (r() * 4.5 < f) { push(randDir().multiplyScalar(rr), [0.1, 0.16, 0.42], 0.5 + r() * 0.7); i++; }
  }
  const axes = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1)];
  for (const ax of axes) for (let i = 0; i < 16000;) { // 2p：啞鈴形
    const rr = -a2 * Math.log(r() * r() * r() * r() * r());
    const d = randDir();
    if (r() < d.dot(ax) ** 2) { push(d.multiplyScalar(rr), ax.x ? [0.24, 0.14, 0.45] : [0.13, 0.25, 0.45], 0.5 + r() * 0.7); i++; }
  }
  const cloudMat = pointsMaterial({ minPx: 1.1, maxPx: 7, twinkle: 0.85, opacity: 1.0 });
  const cloud = makePoints(P, C, S, cloudMat);
  scene.add(cloud);
  // 柔和霧氣
  const H = [], HC = [], HS = [];
  for (let i = 0; i < 700; i++) {
    const v = randDir().multiplyScalar(Math.abs(gauss(r)) * 45);
    H.push(v.x, v.y, v.z); HC.push(0.012, 0.02, 0.06); HS.push(25 + r() * 30);
  }
  scene.add(makePoints(H, HC, HS, pointsMaterial({ minPx: 1, maxPx: 160, sharp: 2 })));
  const cl = new THREE.Object3D(); cl.position.set(70, 30, 0); scene.add(cl);
  labels.push({ text: '電子雲（電子到處亂跑的地方）', at: cl, sMin: -10.4 });
  const em = new THREE.Object3D(); em.position.set(-2, 1, 1); scene.add(em);
  labels.push({ text: '這裡幾乎是空的！', at: em, sMin: -13.0, sMax: -11.8 });

  function update({ time }) { cloud.rotation.y = time * 0.05; }
  return {
    id: 'atom', name: '原子', short: '原子', icon: '⚛️', k: -9.6, unit: 1e-12, scene, labels, update,
    bloom: [0.7, 0.55, 0.7], exposure: 1.0,
    sizeText: '大約 0.0000000003 公尺（0.3 奈米）',
    body: '原子核外面，有 6 顆電子跑得超快，快到只能看成一團「電子雲」。藍色越亮的地方，越常找到電子。',
    fact: '如果原子核有一顆彈珠那麼大，整個原子就會有一座棒球場那麼大！原子裡面幾乎全都是空的。',
  };
}

// ============ DNA，單位：奈米 nm ============
export function buildDNA(ctx) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x031020);
  scene.fog = new THREE.FogExp2(0x031020, 0.035);
  scene.environment = ctx.roomEnv;
  scene.environmentIntensity = 0.9;
  const labels = [];
  const r = rng(21);
  const EL = { C: [0x8f949c, 0.17], O: [0xe8402f, 0.152], N: [0x3d6cf0, 0.155], P: [0xf39c1f, 0.18], H: [0xf2f2f2, 0.11] };
  const atoms = []; // {p, e}
  const cyl = (x, rad, th) => new THREE.Vector3(x, rad * Math.cos(th), rad * Math.sin(th));
  const D2R = Math.PI / 180;
  const NB = 150;
  for (let i = -NB / 2; i < NB / 2; i++) {
    const x = i * 0.338, th = i * 36 * D2R;
    const ta = th, tb = th + 150 * D2R;
    for (const [tt, sg] of [[ta, 1], [tb, -1]]) {
      atoms.push({ p: cyl(x, 0.89, tt), e: 'P' });
      atoms.push({ p: cyl(x + 0.07 * sg, 0.99, tt - 9 * D2R), e: 'O' });
      atoms.push({ p: cyl(x - 0.07 * sg, 0.98, tt + 8 * D2R), e: 'O' });
      atoms.push({ p: cyl(x - 0.15 * sg, 0.83, tt - 15 * D2R), e: 'O' });
      atoms.push({ p: cyl(x + 0.14 * sg, 0.82, tt + 14 * D2R), e: 'O' });
      atoms.push({ p: cyl(x + 0.2 * sg, 0.85, tt + 22 * D2R), e: 'C' });
      // 糖環（五員環）
      const rc = cyl(x + 0.12 * sg, 0.66, tt + 20 * sg * D2R);
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * Math.PI * 2;
        const v = rc.clone().add(new THREE.Vector3(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12).applyAxisAngle(new THREE.Vector3(1, 0, 0), tt));
        atoms.push({ p: v, e: k === 2 ? 'O' : 'C' });
      }
    }
    // 鹼基對：沿著兩條骨架之間的弦排成環狀
    const ea = cyl(x, 0.5, ta + 20 * D2R), eb = cyl(x, 0.5, tb - 20 * D2R);
    const chord = eb.clone().sub(ea);
    const side = new THREE.Vector3(1, 0, 0).cross(chord).normalize();
    const purineFirst = r() < 0.5;
    const n = 11;
    for (let k = 0; k < n; k++) {
      const t = k / (n - 1);
      const off = ((k % 2) ? 1 : -1) * 0.11 + (purineFirst ? 0.02 : -0.02);
      const v = ea.clone().addScaledVector(chord, t).addScaledVector(side, off);
      atoms.push({ p: v, e: k % 3 === 1 ? 'N' : 'C' });
    }
    atoms.push({ p: ea.clone().addScaledVector(chord, 0.3).addScaledVector(side, 0.26), e: 'O' });
    atoms.push({ p: ea.clone().addScaledVector(chord, 0.7).addScaledVector(side, -0.26), e: 'N' });
    atoms.push({ p: ea.clone().addScaledVector(chord, 0.5).addScaledVector(side, 0.3), e: 'H' });
    atoms.push({ p: ea.clone().addScaledVector(chord, 0.15).addScaledVector(side, -0.28), e: 'H' });
    atoms.push({ p: ea.clone().addScaledVector(chord, 0.85).addScaledVector(side, 0.27), e: 'H' });
  }
  // 選一顆在最上面、靠近中間的碳原子當作原點
  let best = null, bv = -1e9;
  for (const a of atoms) if (a.e === 'C') { const v = a.p.y - Math.abs(a.p.x) * 0.6 - Math.abs(a.p.z) * 0.8; if (v > bv) { bv = v; best = a; } }
  const shift = best.p.clone();
  const geo = new THREE.SphereGeometry(1, 28, 20);
  const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.32, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  const im = new THREE.InstancedMesh(geo, mat, atoms.length);
  const dummy = new THREE.Object3D(), col = new THREE.Color();
  atoms.forEach((a, i) => {
    dummy.position.copy(a.p).sub(shift);
    dummy.scale.setScalar(EL[a.e][1] * 0.95);
    dummy.updateMatrix();
    im.setMatrixAt(i, dummy.matrix);
    im.setColorAt(i, col.set(EL[a.e][0]));
  });
  scene.add(im);
  const axisY = -shift.y, axisZ = -shift.z;

  // 水分子
  const NW = 170, water = [];
  const wO = new THREE.InstancedMesh(geo, mat, NW), wH = new THREE.InstancedMesh(geo, mat, NW * 2);
  for (let i = 0; i < NW; i++) {
    let p;
    do { p = new THREE.Vector3((r() - 0.5) * 50, (r() - 0.5) * 9, (r() - 0.5) * 9); } while (Math.hypot(p.y, p.z) < 2.0 || p.y > 0.6);
    p.y += axisY; p.z += axisZ;
    water.push({ p, q: new THREE.Quaternion().random(), v: new THREE.Vector3(), w: new THREE.Vector3(gauss(r), gauss(r), gauss(r)) });
    wO.setColorAt(i, col.set(EL.O[0])); wH.setColorAt(i * 2, col.set(EL.H[0])); wH.setColorAt(i * 2 + 1, col.set(EL.H[0]));
  }
  scene.add(wO, wH);
  const hA = new THREE.Vector3(0.0757, 0.0586, 0), hB = new THREE.Vector3(-0.0757, 0.0586, 0);
  const q = new THREE.Quaternion(), e = new THREE.Euler();
  function updWater(dt) {
    for (let i = 0; i < NW; i++) {
      const W = water[i];
      W.p.x += Math.sin(i + W.v.x) * dt * 0.05;
      W.v.x += dt * (0.7 + (i % 5) * 0.2);
      W.p.y += Math.sin(W.v.x * 0.9 + i) * dt * 0.06;
      e.set(W.w.x * dt, W.w.y * dt, W.w.z * dt); q.setFromEuler(e); W.q.multiply(q);
      dummy.position.copy(W.p); dummy.quaternion.copy(W.q); dummy.scale.setScalar(EL.O[1]); dummy.updateMatrix(); wO.setMatrixAt(i, dummy.matrix);
      for (const [j, h] of [[0, hA], [1, hB]]) {
        dummy.position.copy(h).applyQuaternion(W.q).add(W.p); dummy.scale.setScalar(EL.H[1]); dummy.updateMatrix(); wH.setMatrixAt(i * 2 + j, dummy.matrix);
      }
    }
    wO.instanceMatrix.needsUpdate = wH.instanceMatrix.needsUpdate = true;
  }
  updWater(0);

  scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x203040, 0.8));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(2, 6, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0x6fa8ff, 1.4); rim.position.set(-4, -2, -5); scene.add(rim);

  const L = (text, v, sMin, sMax, cls) => { const o = new THREE.Object3D(); o.position.copy(v); scene.add(o); labels.push({ text, at: o, sMin, sMax, cls }); };
  L('碳原子 C', new THREE.Vector3(0, 0.12, 0), -9.3, -8.7);
  const find = (el, x0) => atoms.filter((a) => a.e === el && Math.abs(a.p.x - shift.x - x0) < 0.6).sort((a, b) => b.p.y - a.p.y)[0].p.clone().sub(shift);
  L('磷 P', find('P', 1.2), -9.0, -8.3, 'sm');
  L('氧 O', find('O', -1.0), -9.0, -8.3, 'sm');
  L('氮 N', find('N', 2.2), -9.0, -8.3, 'sm');
  L('雙股螺旋', new THREE.Vector3(5, axisY + 1.3, axisZ), -8.6, -7.9);
  L('鹼基對（遺傳密碼的字母）', new THREE.Vector3(-3.4, axisY, axisZ + 0.3), -8.6, -8.0, 'sm');
  L('水分子', water[7].p, -8.7, -8.0, 'sm');

  function update({ dt, time }) { updWater(dt); }
  return {
    id: 'dna', name: 'DNA', short: 'DNA', icon: '🧬', k: -8.4, unit: 1e-9, scene, labels, update,
    bloom: [0.25, 0.4, 0.95], exposure: 1.05,
    sizeText: '寬度大約 2 奈米（0.000000002 公尺）',
    body: '很多原子手牽手，組成了 DNA：一條像扭轉梯子的雙股螺旋。梯子的每一階是一對「鹼基」，它們排列的順序，就是生物的設計圖。',
    fact: '你身體裡每個細胞的 DNA 拉直的話大約有 2 公尺長！全部接起來可以往返太陽好幾十次。',
  };
}

// ============ 核小體（DNA 纏在組蛋白上），單位：奈米 ============
export function buildNucleosome(ctx) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1a22);
  scene.fog = new THREE.FogExp2(0x0a1a22, 0.012);
  scene.environment = ctx.roomEnv;
  scene.environmentIntensity = 0.7;
  const labels = [];
  const r = rng(9);
  const R = 4.3, PITCH = 2.6, TURNS = 1.65;

  // 產生 DNA 路徑：中間一段直線，兩側輪流纏上組蛋白
  const nucs = [];
  function grow(start, dir0, count) {
    const pts = [];
    let E = start.clone(), D = dir0.clone();
    for (let n = 0; n < count; n++) {
      const L = 7 + r() * 10;
      const bend = new THREE.Vector3(gauss(r), gauss(r), gauss(r)).multiplyScalar(0.35);
      const D2 = D.clone().add(bend).normalize();
      for (let t = 1; t <= 6; t++) pts.push(E.clone().addScaledVector(D, (L * t) / 12).addScaledVector(D2, (L * t) / 12));
      E = pts[pts.length - 1].clone(); D = D2;
      const A = new THREE.Vector3().crossVectors(D, new THREE.Vector3(gauss(r), gauss(r), gauss(r))).normalize();
      const out = new THREE.Vector3().crossVectors(A, D).normalize();
      const c = E.clone().addScaledVector(out, -R).addScaledVector(A, PITCH * TURNS / 2);
      const u = out.clone(), v = D.clone();
      const steps = 70;
      let last, lastT;
      for (let k = 1; k <= steps; k++) {
        const ph = (k / steps) * TURNS * Math.PI * 2;
        const p = c.clone().addScaledVector(u, R * Math.cos(ph)).addScaledVector(v, R * Math.sin(ph)).addScaledVector(A, -PITCH * TURNS / 2 + PITCH * ph / (Math.PI * 2));
        pts.push(p);
        last = p; lastT = u.clone().multiplyScalar(-Math.sin(ph)).addScaledVector(v, Math.cos(ph)).addScaledVector(A, PITCH / (2 * Math.PI * R)).normalize();
      }
      nucs.push({ c, A, u });
      E = last.clone(); D = lastT;
    }
    return pts;
  }
  const right = grow(new THREE.Vector3(6, -1, 0), new THREE.Vector3(1, 0, 0), 7);
  const left = grow(new THREE.Vector3(-6, -1, 0), new THREE.Vector3(-1, 0, 0), 7);
  const path = [...left.reverse(), new THREE.Vector3(-6, -1, 0), new THREE.Vector3(-3, -1, 0), new THREE.Vector3(0, -1, 0), new THREE.Vector3(3, -1, 0), new THREE.Vector3(6, -1, 0), ...right];
  const curve = new THREE.CatmullRomCurve3(path, false, 'centripetal');
  const len = curve.getLength();
  const tube = new THREE.TubeGeometry(curve, Math.floor(len / 0.25), 1.0, 14, false);
  const stripe = canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = '#2b3f8c'; g.fillRect(0, 0, w, h);
    for (const [off, col] of [[0, '#f0a33a'], [0.38, '#e8c25a']]) {
      g.fillStyle = col;
      for (let k = -2; k < 3; k++) {
        g.beginPath();
        const x0 = (off + k) * w;
        g.moveTo(x0, 0); g.lineTo(x0 + w * 0.22, 0); g.lineTo(x0 + w * 0.22 + w, h); g.lineTo(x0 + w, h); g.closePath(); g.fill();
      }
    }
    g.globalAlpha = 0.25;
    for (let i = 0; i < 400; i++) { g.fillStyle = Math.random() < 0.5 ? '#fff' : '#000'; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
  }, { repeat: true });
  stripe.repeat.set(len / 3.4, 1);
  const dna = new THREE.Mesh(tube, new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.45, metalness: 0.05 }));
  scene.add(dna);

  // 組蛋白八聚體：八顆凹凸的蛋白質團塊
  const hcol = [0xf2c14e, 0xe8743b, 0x5aa9e6, 0x7fc97f];
  const blobGeo = [0, 1, 2, 3].map((k) => lumpyGeometry(1.7, 4, 0.16, 1.8, k * 3.1));
  const blobMat = hcol.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 }));
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xd9d1b8, roughness: 0.8 });
  nucs.forEach((N, j) => {
    const g = new THREE.Group();
    const v = new THREE.Vector3().crossVectors(N.A, N.u);
    for (let k = 0; k < 8; k++) {
      const layer = k < 4 ? 1 : -1, a = (k % 4) / 4 * Math.PI * 2 + (layer > 0 ? 0 : 0.6);
      const m = new THREE.Mesh(blobGeo[k % 4], blobMat[k % 4]);
      m.position.copy(N.c).addScaledVector(N.A, layer * 0.95).addScaledVector(N.u, Math.cos(a) * 1.45).addScaledVector(v, Math.sin(a) * 1.45);
      m.rotation.set(r() * 6, r() * 6, r() * 6);
      g.add(m);
    }
    for (let t = 0; t < 6; t++) {
      const pts = [N.c.clone().addScaledVector(N.A, (t % 2 ? 1 : -1) * 2.2)];
      const d = N.A.clone().multiplyScalar(t % 2 ? 1 : -1).add(new THREE.Vector3(gauss(r), gauss(r), gauss(r)).multiplyScalar(0.7)).normalize();
      for (let s = 1; s < 6; s++) pts.push(pts[s - 1].clone().addScaledVector(d, 0.8).add(new THREE.Vector3(gauss(r), gauss(r), gauss(r)).multiplyScalar(0.35)));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.22, 6), tailMat));
    }
    scene.add(g);
    if (j === 0) {
      const o = new THREE.Object3D(); o.position.copy(N.c); scene.add(o);
      labels.push({ text: '組蛋白（DNA 的線軸）', at: o, sMin: -7.7, sMax: -6.5 });
    }
    if (j === 8) {
      const o = new THREE.Object3D(); o.position.copy(N.c).addScaledVector(N.A, 3); scene.add(o);
      labels.push({ text: '核小體：像一串珠子', at: o, sMin: -7.5, sMax: -6.5 });
    }
  });
  labels.push({ text: 'DNA', at: new THREE.Vector3(-3, 0.6, 0), sMin: -8.0, sMax: -7.2 });

  // 周圍擠滿其他蛋白質
  const crowdGeo = [lumpyGeometry(1.6, 3, 0.25, 1.5, 1), lumpyGeometry(2.4, 3, 0.2, 1.2, 4), lumpyGeometry(1.1, 3, 0.3, 2.0, 7)];
  const crowdCols = [0x9a7fc9, 0x6fb8a8, 0xc9907f, 0x8fa3c9, 0xb8b06f];
  for (let i = 0; i < 150; i++) {
    const p = new THREE.Vector3((r() - 0.5) * 170, (r() - 0.5) * 90 - 10, (r() - 0.5) * 170);
    let near = false;
    for (let k = 0; k < path.length; k += 4) if (path[k].distanceToSquared(p) < 49) { near = true; break; }
    for (const N of nucs) if (N.c.distanceToSquared(p) < 64) near = true;
    if (near) continue;
    const m = new THREE.Mesh(crowdGeo[i % 3], new THREE.MeshStandardMaterial({ color: crowdCols[i % 5], roughness: 0.8 }));
    m.position.copy(p); m.rotation.set(r() * 6, r() * 6, r() * 6); m.scale.setScalar(0.7 + r());
    scene.add(m);
  }
  scene.add(new THREE.HemisphereLight(0xdff0ff, 0x1a2a30, 1.0));
  const key = new THREE.DirectionalLight(0xfff4e6, 2.3); key.position.set(10, 25, 12); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fb8ff, 1.2); rim.position.set(-20, -5, -15); scene.add(rim);
  return {
    id: 'nucleosome', name: '核小體', short: '核小體', icon: '🧵', k: -7.2, unit: 1e-9, scene, labels,
    bloom: [0.2, 0.4, 0.95], exposure: 1.05,
    sizeText: '每顆「珠子」大約 10 奈米',
    body: 'DNA 太長了，所以它會一圈圈纏在叫做「組蛋白」的線軸上，看起來像一串珠子。這樣才能把 2 公尺長的 DNA 收進小小的細胞核裡。',
    fact: '這些「珠子」還會再捲成更粗的繩子，再繞成一大團，就像把很長的耳機線收得整整齊齊。',
  };
}
