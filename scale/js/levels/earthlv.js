// 人類尺度到地球：大樹、城市、台北盆地、台灣、地球、地球與月球
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, gauss, pointsMaterial, makePoints, glowSprite, lumpyGeometry, fbm3, noise3, canvasTex, clamp, smooth } from '../util.js';

const R_EARTH = 6371008.8;
const PARK = { lat: 25.0300, lon: 121.5357 };          // 大安森林公園（原點）
const TW = { lat: 23.75, lon: 120.95 };                // 台灣高度圖中心
const SUN = new THREE.Vector3(-0.45, 0.78, 0.43).normalize(); // 地表場景的太陽方向
// 經緯度 → 以某點為中心的當地平面（x 東、z 南，公尺）
function localXZ(lat, lon, c) {
  const y = (lat - c.lat) * Math.PI / 180 * R_EARTH;
  const x = (lon - c.lon) * Math.PI / 180 * R_EARTH * Math.cos(lat * Math.PI / 180);
  return [x, -y];
}

// ---------- 共用：天空、建築材質、高度圖 ----------
function makeSky() {
  const sky = new Sky();
  const u = sky.material.uniforms;
  u.turbidity.value = 4; u.rayleigh.value = 1.4; u.mieCoefficient.value = 0.004; u.mieDirectionalG.value = 0.8;
  u.sunPosition.value.copy(SUN);
  sky.material.depthTest = false;
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  return sky;
}
const HAZE = new THREE.Color(0xc4d6e6);
function hazeChunk(R0, R1) {
  return /* glsl */`
    #include <fog_fragment>
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, smoothstep(${R0.toFixed(1)}, ${R1.toFixed(1)}, length(vWP.xz)));`;
}
function buildingMaterial(R0, R1, tint = null) {
  const m = new THREE.MeshStandardMaterial({ color: tint || 0xffffff, roughness: 0.85 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uHaze = { value: HAZE };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying float vSeed;')
      .replace('#include <fog_vertex>', `#include <fog_vertex>
        vec4 wp4 = vec4(transformed, 1.0); vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wp4 = instanceMatrix * wp4; wn = mat3(instanceMatrix) * wn;
          vSeed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
        #else
          vSeed = 0.37;
        #endif
        vWP = (modelMatrix * wp4).xyz; vWN = normalize(mat3(modelMatrix) * wn);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying float vSeed; uniform vec3 uHaze; float gWin = 0.0;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (abs(vWN.y) < 0.5) {
          vec2 t = vec2(-vWN.z, vWN.x);
          float u = dot(vWP.xz, t) / 3.4, v = vWP.y / 3.3;
          vec2 cu = fract(vec2(u, v));
          float w = step(0.16, cu.x) * step(cu.x, 0.84) * step(0.3, cu.y) * step(cu.y, 0.88);
          float aa = smoothstep(0.3, 0.8, max(fwidth(u), fwidth(v)));
          gWin = mix(w, 0.45, aa);
          float h = fract(sin(dot(floor(vec2(u, v)) + vSeed * 91.0, vec2(12.9, 78.2))) * 43758.5);
          vec3 glass = mix(vec3(0.07, 0.10, 0.13), vec3(0.32, 0.38, 0.42), h * h) * (0.7 + vSeed * 0.6);
          diffuseColor.rgb = mix(diffuseColor.rgb, glass, gWin * 0.85);
        } else if (vWN.y > 0.5) {
          float n = fract(sin(dot(floor(vWP.xz * 0.5), vec2(12.9, 78.2))) * 43758.5);
          diffuseColor.rgb *= 0.62 + 0.12 * n;
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.18, gWin);')
      .replace('#include <fog_fragment>', hazeChunk(R0, R1));
  };
  return m;
}
function taipei101(mat, podiumMat) {
  const g = new THREE.Group();
  const box = (w0, w1, h, y, m = mat) => {
    const geo = new THREE.CylinderGeometry(w1 / Math.SQRT2, w0 / Math.SQRT2, h, 4, 1);
    geo.rotateY(Math.PI / 4);
    const mesh = new THREE.Mesh(geo, m); mesh.position.y = y + h / 2; g.add(mesh);
  };
  box(150, 150, 30, 0, podiumMat);
  box(64, 52, 100, 0);
  for (let k = 0; k < 8; k++) box(44, 55, 33, 100 + k * 33);
  box(40, 34, 30, 364); box(28, 22, 36, 394); box(18, 14, 26, 430);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 2.5, 52, 8), new THREE.MeshStandardMaterial({ color: 0xbfc7cc, metalness: 0.6, roughness: 0.4 }));
  sp.position.y = 456 + 26; g.add(sp);
  return g;
}
async function loadHeights(url) {
  const blob = await (await fetch(url)).blob();
  const bmp = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(bmp, 0, 0);
  const d = g.getImageData(0, 0, cv.width, cv.height).data;
  const n = cv.width, H = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) H[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 4 - 11000;
  const at = (u, v) => { // u,v ∈ [0,1]，v=0 為北邊
    const x = clamp(u, 0, 1) * (n - 1), y = clamp(v, 0, 1) * (n - 1);
    const ix = Math.min(n - 2, Math.floor(x)), iy = Math.min(n - 2, Math.floor(y)), fx = x - ix, fy = y - iy;
    const i = iy * n + ix;
    return H[i] * (1 - fx) * (1 - fy) + H[i + 1] * fx * (1 - fy) + H[i + n] * (1 - fx) * fy + H[i + n + 1] * fx * fy;
  };
  return { n, H, at };
}
function terrainGeometry(hm, size, seg, yOf) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setY(i, yOf(hm.at(x / size + 0.5, z / size + 0.5)));
  }
  geo.computeVertexNormals();
  return geo;
}
function clsTexture(cls, N) {
  const cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d'); const im = g.createImageData(N, N);
  for (let i = 0; i < N * N; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = cls[i]; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; return t;
}
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ============ 大樹（公園裡），單位：公尺 ============
function leafCardTex() {
  return canvasTex(128, 192, (g, w, h) => {
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(w / 2, h);
    g.bezierCurveTo(-w * 0.1, h * 0.6, w * 0.15, h * 0.15, w / 2, 0);
    g.bezierCurveTo(w * 0.85, h * 0.15, w * 1.1, h * 0.6, w / 2, h); g.fill();
    g.strokeStyle = 'rgba(200,220,170,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, h * 0.05); g.stroke();
  });
}
function leafClusterTex() {
  return canvasTex(256, 256, (g, w, h) => {
    const r = rng(19);
    g.strokeStyle = 'rgba(120,110,80,1)'; g.lineWidth = 3;
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI / 2 + (r() - 0.5) * 2.6, L = 70 + r() * 50;
      const bx = w / 2 + (r() - 0.5) * 30, by = h * 0.92;
      const tx = bx + Math.cos(a) * L * 1.4, ty = by + Math.sin(a) * L * 1.4;
      g.beginPath(); g.moveTo(w / 2, h); g.lineTo(bx + Math.cos(a) * 20, by + Math.sin(a) * 20); g.stroke();
      g.save(); g.translate(bx + Math.cos(a) * 20, by + Math.sin(a) * 20); g.rotate(a + Math.PI / 2);
      const v = 150 + r() * 105; g.fillStyle = `rgb(${v},${v},${v})`;
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-26, -L * 0.3, -18, -L * 0.85, 0, -L); g.bezierCurveTo(18, -L * 0.85, 26, -L * 0.3, 0, 0); g.fill();
      g.strokeStyle = `rgba(255,255,255,0.35)`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * 0.95); g.stroke();
      g.restore(); g.strokeStyle = 'rgba(120,110,80,1)'; g.lineWidth = 3;
      void tx; void ty;
    }
  });
}
function barkTex() {
  return canvasTex(256, 512, (g, w, h) => {
    const im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = fbm3(x / 9, y / 60, 0.5, 4) * 0.6 + fbm3(x / 3, y / 10, 2.5, 2) * 0.3;
      const v = 90 + n * 90;
      const i = (y * w + x) * 4; im.data[i] = v * 0.85; im.data[i + 1] = v * 0.72; im.data[i + 2] = v * 0.58; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }, { repeat: true });
}
function grassTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#4f7f2e'; g.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 26000; i++) {
      const c = 50 + r() * 70;
      g.fillStyle = `rgb(${c * 0.62 + r() * 30},${c + 30},${c * 0.35})`;
      const x = r() * w, y = r() * h;
      g.fillRect(x, y, 1.5, 4 + r() * 4);
    }
  }, { repeat: true });
}
export function buildTree(ctx) {
  const scene = new THREE.Scene();
  const labels = [];
  const r = rng(77);
  const sky = makeSky(); scene.add(sky);
  scene.fog = new THREE.FogExp2(HAZE, 0.004);
  // 樹枝
  const cyls = [], tips = [];
  const up = new THREE.Vector3(0, 1, 0);
  function grow(a, dir, len, rad, depth) {
    const b = a.clone().addScaledVector(dir, len);
    const geo = new THREE.CylinderGeometry(rad * 0.68, rad, len, depth > 3 ? 12 : 7, 1);
    geo.translate(0, len / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(up, dir);
    geo.applyQuaternion(q); geo.translate(a.x, a.y, a.z);
    cyls.push(geo);
    if (depth === 0) { tips.push({ p: b, d: dir }); return; }
    const n = depth >= 4 ? 3 : (r() < 0.6 ? 3 : 2);
    for (let i = 0; i < n; i++) {
      const d = dir.clone().add(new THREE.Vector3(gauss(r), gauss(r) * 0.4, gauss(r)).multiplyScalar(0.75)).add(new THREE.Vector3(0, 0.25, 0)).normalize();
      grow(b.clone().addScaledVector(dir, -len * 0.05 * i), d, len * (0.68 + r() * 0.12), rad * 0.64, depth - 1);
    }
  }
  grow(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.05, 1, 0.02).normalize(), 2.7, 0.3, 5);
  const bark = barkTex(); bark.repeat.set(2, 3);
  const wood = new THREE.Mesh(mergeGeometries(cyls), new THREE.MeshStandardMaterial({ map: bark, roughness: 0.95 }));
  wood.castShadow = true; wood.receiveShadow = true;
  // 葉子
  const leafGeo = new THREE.PlaneGeometry(0.5, 0.5); leafGeo.translate(0, 0.22, 0);
  const leafMat = new THREE.MeshStandardMaterial({ map: leafClusterTex(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 });
  const NL = tips.length * 40;
  const leaves = new THREE.InstancedMesh(leafGeo, leafMat, NL);
  leaves.castShadow = true; leaves.receiveShadow = true;
  const dm = new THREE.Object3D(), col = new THREE.Color();
  const lpos = [];
  let k = 0;
  for (const t of tips) for (let i = 0; i < 40; i++) {
    const off = new THREE.Vector3(gauss(r), gauss(r) * 0.8, gauss(r)).multiplyScalar(0.42).addScaledVector(t.d, 0.2);
    dm.position.copy(t.p).add(off);
    dm.lookAt(dm.position.clone().add(off.clone().normalize().add(new THREE.Vector3(0, 0.6, 0))));
    dm.rotateX(-Math.PI / 2 + gauss(r) * 0.5); dm.rotateZ(r() * 6.28);
    dm.scale.setScalar(0.75 + r() * 0.5);
    dm.updateMatrix(); leaves.setMatrixAt(k, dm.matrix);
    col.setHSL(0.22 + r() * 0.06, 0.5 + r() * 0.2, 0.2 + r() * 0.12); leaves.setColorAt(k, col);
    lpos.push(dm.position.clone());
    k++;
  }
  // 原點：樹冠頂端的一片葉子
  let top = lpos[0], tv = -1e9;
  for (const p of lpos) { const v = p.y - Math.hypot(p.x, p.z) * 0.25; if (v > tv) { tv = v; top = p; } }
  const tree = new THREE.Group(); tree.add(wood, leaves);
  tree.position.copy(top).multiplyScalar(-1);
  scene.add(tree);
  const G = -top.y; // 地面高度
  const bx = -top.x, bz = -top.z;
  // 地面
  const gt = grassTex(); gt.repeat.set(160, 160);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(bx, G, bz); ground.receiveShadow = true;
  scene.add(ground);
  // 步道
  const pathTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#b9a98c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { const c = 140 + Math.random() * 80; g.fillStyle = `rgb(${c},${c * 0.92},${c * 0.8})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  }, { repeat: true });
  pathTex.repeat.set(1, 60);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 200), new THREE.MeshStandardMaterial({ map: pathTex, roughness: 1 }));
  path.rotation.set(-Math.PI / 2, 0, 0.5); path.position.set(bx + 4.2, G + 0.01, bz); path.receiveShadow = true;
  scene.add(path);
  // 草叢
  const blade = new THREE.BufferGeometry();
  blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.012, 0, 0, 0.012, 0, 0, -0.006, 0.08, 0.01, 0.006, 0.08, 0.01, 0, 0.17, 0.035], 3));
  blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  blade.computeVertexNormals();
  const NB = 36000;
  const grass = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), NB);
  for (let i = 0; i < NB; i++) {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 11;
    dm.position.set(bx + Math.cos(a) * rr, G, bz + Math.sin(a) * rr);
    dm.rotation.set(gauss(r) * 0.2, r() * 6.28, gauss(r) * 0.2);
    dm.scale.setScalar(0.7 + r() * 0.8);
    dm.updateMatrix(); grass.setMatrixAt(i, dm.matrix);
    grass.setColorAt(i, col.setHSL(0.2 + r() * 0.06, 0.5, 0.2 + r() * 0.15));
  }
  grass.receiveShadow = true;
  scene.add(grass);
  // 長椅、路燈、球
  const woodM = new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.7 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x2b2f33, roughness: 0.5, metalness: 0.6 });
  const bench = new THREE.Group();
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.035, 0.09), woodM); s.position.set(0, 0.45, -0.18 + i * 0.12); bench.add(s); }
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.09, 0.035), woodM); s.position.set(0, 0.6 + i * 0.12, -0.24); bench.add(s); }
  for (const x of [-0.8, 0.8]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.5), iron); l.position.set(x, 0.45, -0.05); bench.add(l); }
  bench.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
  bench.position.set(bx + 3.2, G, bz + 1.6); bench.rotation.y = 0.5 + Math.PI;
  scene.add(bench);
  const lamp = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4, 10), iron); pole.position.y = 2; lamp.add(pole);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshStandardMaterial({ color: 0xfff6dd, emissive: 0xfff0c0, emissiveIntensity: 0.3 }));
  head.position.y = 4.1; lamp.add(head);
  lamp.traverse((o) => { o.castShadow = true; });
  lamp.position.set(bx + 5.6, G, bz - 2.4); scene.add(lamp);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xe03b2f, roughness: 0.35, clearcoat: 0.6 }));
  ball.position.set(bx + 1.6, G + 0.11, bz + 3.3); ball.castShadow = true; scene.add(ball);
  // 遠方的樹
  const crownGeo = lumpyGeometry(1, 5, 0.13, 2.6, 2);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0x3f6b2a, roughness: 0.9 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5a4330, roughness: 1 });
  for (let i = 0; i < 70; i++) {
    const a = r() * 6.28, rr = 14 + r() * 90;
    const t = new THREE.Group();
    const h = 4 + r() * 5;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, h * 0.5, 7), trunkMat); tr.position.y = h * 0.25; t.add(tr);
    for (let j = 0; j < 3; j++) {
      const c = new THREE.Mesh(crownGeo, crownMat.clone());
      c.material.color.setHSL(0.24 + r() * 0.06, 0.45, 0.2 + r() * 0.1);
      c.position.set(gauss(r) * 0.8, h * 0.6 + j * 0.6, gauss(r) * 0.8); c.scale.setScalar(h * (0.28 + r() * 0.1));
      c.castShadow = true; t.add(c);
    }
    t.position.set(bx + Math.cos(a) * rr, G, bz + Math.sin(a) * rr);
    scene.add(t);
  }
  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x4a5a33, 1.0));
  const sun = new THREE.DirectionalLight(0xfff2dc, 3.2);
  sun.position.copy(SUN).multiplyScalar(30).add(new THREE.Vector3(bx, G, bz));
  sun.target.position.set(bx, G, bz); scene.add(sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 80 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  scene.add(sun);
  labels.push({ text: '樹冠', at: new THREE.Vector3(0, 0.6, 0), sMin: 0.3, sMax: 1.6 });
  labels.push({ text: '長椅', at: new THREE.Vector3(bx + 3.2, G + 1.0, bz + 1.6), sMin: 0.5, sMax: 1.7, cls: 'sm' });
  function update({ d, cam, time }) {
    sky.position.copy(cam.position); sky.scale.setScalar(d * 20);
    leaves.rotation.z = Math.sin(time * 0.8) * 0.004;
  }
  return {
    id: 'tree', name: '公園裡的大樹', short: '大樹', icon: '🌳', k: 1.0, unit: 1, scene, labels, update,
    bloom: [0.12, 0.4, 1.4], exposure: 0.75, elMin: 0.18, farF: 400,
    sizeText: '大約 10 公尺',
    body: '那片葉子長在一棵大樹上。這棵樹大約有 8 公尺高，上面有好幾千片葉子。樹下有長椅、草地，還有一顆小朋友忘記帶走的紅色皮球！',
    fact: '一棵大樹一天可以吸收好幾百公升的水，一年製造的氧氣夠兩個人呼吸。',
  };
}

// ============ 城市（大安森林公園一帶），單位：公尺 ============
export function buildCity(ctx) {
  const scene = new THREE.Scene();
  const labels = [];
  const r = rng(5);
  const sky = makeSky(); scene.add(sky);
  scene.fog = new THREE.FogExp2(HAZE, 1 / 16000);
  const G = -7.6;
  const PX = 30, PZ = 25, PW = 265, PH = 255; // 公園中心與半寬
  const SX = 545, SZ = 525;                     // 大馬路間距
  const X0 = PX + PW + 15, Z0 = PZ + PH + 15;   // 大馬路位置
  const RAD = 4800;
  const roadD = (c, c0, S) => { const m = ((c - c0) % S + S * 1.5) % S - S / 2; return Math.abs(m); };
  const inPark = (x, z, pad = 0) => Math.abs(x - PX) < PW + pad && Math.abs(z - PZ) < PH + pad;
  // 地面：用著色器畫出道路、人行道、公園步道、生態池
  const groundMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  groundMat.onBeforeCompile = (sh) => {
    sh.uniforms.uHaze = { value: HAZE };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; uniform vec3 uHaze; float gWet = 0.0;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
      float rd(float c, float c0, float S){ return abs(mod(c - c0 + S * 0.5, S) - S * 0.5); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 p = vWP.xz;
        float nz = vn(p * 0.05) * 0.6 + vn(p * 0.6) * 0.4;
        vec3 c = mix(vec3(0.42, 0.41, 0.39), vec3(0.52, 0.5, 0.47), nz);           // 街廓地面
        if (vn(p * 0.012 + 3.0) > 0.72) c = mix(c, vec3(0.25, 0.38, 0.18), 0.7);   // 小綠地
        float dxM = rd(p.x, ${X0.toFixed(1)}, ${SX.toFixed(1)}), dzM = rd(p.y, ${Z0.toFixed(1)}, ${SZ.toFixed(1)});
        float dxm = rd(p.x, ${X0.toFixed(1)}, ${(SX / 5).toFixed(1)}), dzm = rd(p.y, ${Z0.toFixed(1)}, ${(SZ / 5).toFixed(1)});
        bool park = abs(p.x - ${PX.toFixed(1)}) < ${PW.toFixed(1)} && abs(p.y - ${PZ.toFixed(1)}) < ${PH.toFixed(1)};
        vec3 asph = mix(vec3(0.16, 0.165, 0.17), vec3(0.21, 0.21, 0.22), vn(p * 0.3));
        vec3 walk = mix(vec3(0.62, 0.56, 0.52), vec3(0.7, 0.66, 0.6), vn(p * 2.0));
        if (!park) {
          if (min(dxm, dzm) < 7.0) c = walk;
          if (min(dxm, dzm) < 5.0) { c = asph; }
          if (min(dxM, dzM) < 19.0) c = walk;
          if (min(dxM, dzM) < 15.0) {
            c = asph;
            float along = dxM < 15.0 ? p.y : p.x, acr = dxM < 15.0 ? dxM : dzM;
            if (dxM < 15.0 && dzM < 15.0) acr = 99.0;
            if (abs(acr - 0.0) < 0.25) c = vec3(0.85, 0.72, 0.2);
            if (abs(acr - 5.0) < 0.12 && fract(along / 10.0) < 0.5) c = vec3(0.8);
            if (abs(acr - 10.0) < 0.12 && fract(along / 10.0) < 0.5) c = vec3(0.8);
            float cross = dxM < 15.0 ? dzM : dxM;
            if (cross > 15.5 && cross < 21.0 && dxM < 15.0 != dzM < 15.0 && fract(acr / 1.2) < 0.5) c = vec3(0.82);
          }
        } else {
          vec2 q = p - vec2(${PX.toFixed(1)}, ${PZ.toFixed(1)});
          c = mix(vec3(0.24, 0.40, 0.15), vec3(0.33, 0.48, 0.2), vn(p * 0.08) * 0.7 + vn(p * 1.3) * 0.3);
          float ring = max(abs(q.x) - ${(PW - 28).toFixed(1)}, abs(q.y) - ${(PH - 28).toFixed(1)});
          if (abs(ring) < 3.0) c = vec3(0.64, 0.58, 0.5);
          if (abs(abs(q.x) - abs(q.y) * 1.04) < 2.2 && length(q) > 40.0) c = vec3(0.64, 0.58, 0.5);
          if (length(q) < 34.0 && length(q) > 28.0) c = vec3(0.7, 0.66, 0.6);
          vec2 pd = (q - vec2(110.0, 70.0)) / vec2(70.0, 38.0);
          if (dot(pd, pd) < 1.0) { c = mix(vec3(0.12, 0.2, 0.18), vec3(0.2, 0.3, 0.28), vn(p * 0.2)); gWet = 1.0; }
          if (q.x < -150.0 && q.y > 120.0 && q.x > -230.0) c = mix(c, vec3(0.55, 0.52, 0.48), 0.9);
        }
        float far = smoothstep(${(RAD * 0.82).toFixed(1)}, ${(RAD * 1.02).toFixed(1)}, length(p));
        vec3 outk = mix(vec3(0.42, 0.42, 0.41), vec3(0.3, 0.4, 0.24), smoothstep(0.35, 0.75, vn(p * 0.0015) * 0.7 + vn(p * 0.02) * 0.3));
        outk *= 0.85 + 0.3 * vn(p * 0.05);
        c = mix(c, outk, far);
        diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.08, gWet);')
      .replace('#include <fog_fragment>', hazeChunk(RAD * 6, RAD * 8));
  };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(RAD * 18, RAD * 18), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.y = G;
  scene.add(ground);
  // 大樓：沿著巷弄切成一塊塊街廓
  const bMat = buildingMaterial(RAD * 0.85, RAD * 1.05);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1); boxGeo.translate(0, 0.5, 0);
  const T101 = localXZ(25.0340, 121.5645, PARK);
  const mats = [];
  const sx = SX / 5, sz = SZ / 5;
  const col = new THREE.Color(), dm = new THREE.Object3D();
  const palette = [0xd9d4ca, 0xc9c2b6, 0xbfc3c7, 0xe0dcd2, 0xa9a49b, 0xd6cfc0, 0xc2b8a8, 0xe6e2da, 0x9fa6ad];
  for (let bxI = Math.floor(-RAD / sx); bxI < RAD / sx; bxI++) for (let bzI = Math.floor(-RAD / sz); bzI < RAD / sz; bzI++) {
    const x0 = X0 + bxI * sx, z0 = Z0 + bzI * sz;
    const isMajX = ((bxI % 5) + 5) % 5 === 0, isMajZ = ((bzI % 5) + 5) % 5 === 0;
    const xa = x0 + (isMajX ? 19 : 7), xb = x0 + sx - ((((bxI + 1) % 5) + 5) % 5 === 0 ? 19 : 7);
    const za = z0 + (isMajZ ? 19 : 7), zb = z0 + sz - ((((bzI + 1) % 5) + 5) % 5 === 0 ? 19 : 7);
    const cx = (xa + xb) / 2, cz = (za + zb) / 2;
    if (Math.hypot(cx, cz) > RAD) continue;
    if (inPark(cx, cz, 20)) continue;
    if (Math.hypot(cx - T101[0], cz - T101[1]) < 110) continue;
    const nx = 2 + (r() < 0.5), nz = 2 + (r() < 0.4);
    const lw = (xb - xa) / nx, lh = (zb - za) / nz;
    const xinyi = smooth(1600, 2300, cx) * (1 - smooth(4200, 4800, cx)) * (1 - smooth(300, 1200, Math.abs(cz + 300)));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      if (r() < 0.06) continue;
      const w = lw * (0.72 + r() * 0.22), d = lh * (0.72 + r() * 0.22);
      let h = 12 + 34 * r() * r() + (r() < 0.06 ? 40 + r() * 60 : 0);
      if (xinyi > 0 && r() < 0.45 * xinyi) h = 60 + r() * 150;
      dm.position.set(xa + lw * (i + 0.5), G, za + lh * (j + 0.5));
      dm.scale.set(w, h, d); dm.rotation.set(0, 0, 0); dm.updateMatrix();
      mats.push([dm.matrix.clone(), palette[Math.floor(r() * palette.length)]]);
    }
  }
  const bld = new THREE.InstancedMesh(boxGeo, bMat, mats.length);
  mats.forEach(([m, c], i) => { bld.setMatrixAt(i, m); bld.setColorAt(i, col.set(c)); });
  scene.add(bld);
  // 台北 101
  const glass = buildingMaterial(RAD * 0.85, RAD * 1.05, new THREE.Color(0x7fa89a));
  const t101 = taipei101(glass, bMat);
  t101.position.set(T101[0], G, T101[1]);
  scene.add(t101);
  labels.push({ text: '台北 101（508 公尺）', at: new THREE.Vector3(T101[0], G + 520, T101[1]), sMin: 2.4, sMax: 4.3 });
  // 樹：公園裡很多，路邊也有行道樹
  const crownGeo = lumpyGeometry(1, 2, 0.2, 2.0, 1);
  const trees = [];
  trees.push([0, -3.3, 0, 3.2]);
  for (let i = 0; i < 2600; i++) {
    const x = PX + (r() * 2 - 1) * (PW - 6), z = PZ + (r() * 2 - 1) * (PH - 6);
    const q = [x - PX, z - PZ];
    if (Math.hypot(x, z) < 8) continue;
    if (((q[0] - 110) / 75) ** 2 + ((q[1] - 70) / 43) ** 2 < 1) continue;
    if (Math.abs(Math.max(Math.abs(q[0]) - (PW - 28), Math.abs(q[1]) - (PH - 28))) < 5) continue;
    if (q[0] < -150 && q[1] > 120 && q[0] > -230) continue;
    const s = 2.2 + r() * 2.8;
    trees.push([x, G + s * 1.35, z, s]);
  }
  for (let k = -9; k <= 9; k++) for (let t = -RAD; t < RAD; t += 11) {
    for (const [x, z] of [[X0 + k * SX - 17, t], [X0 + k * SX + 17, t], [t, Z0 + k * SZ - 17], [t, Z0 + k * SZ + 17]]) {
      if (Math.hypot(x, z) > RAD * 0.8 || r() < 0.25) continue;
      const s = 1.8 + r() * 1.4; trees.push([x, G + s * 1.35, z, s]);
    }
  }
  const crowns = new THREE.InstancedMesh(crownGeo, new THREE.MeshStandardMaterial({ roughness: 0.9 }), trees.length);
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.18, 1, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0x4a3a2a }), trees.length);
  trees.forEach(([x, y, z, s], i) => {
    dm.position.set(x, y, z); dm.scale.set(s, s * 0.85, s); dm.rotation.set(0, r() * 6, 0); dm.updateMatrix(); crowns.setMatrixAt(i, dm.matrix);
    crowns.setColorAt(i, col.setHSL(0.23 + r() * 0.07, 0.45 + r() * 0.2, 0.17 + r() * 0.12));
    dm.position.set(x, G, z); dm.scale.set(s, y - G, s); dm.updateMatrix(); trunks.setMatrixAt(i, dm.matrix);
  });
  scene.add(crowns, trunks);
  // 路上的車
  const carGeo = new THREE.BoxGeometry(4.4, 1.5, 1.9); carGeo.translate(0, 0.75, 0);
  const cars = new THREE.InstancedMesh(carGeo, new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.4 }), 1400);
  const carData = [];
  const ccols = [0xffffff, 0x222222, 0xc0c0c0, 0xd02020, 0x204080, 0xf0c020, 0x6a6a6a, 0xf3f3f3];
  for (let i = 0; i < 1400; i++) {
    const k = Math.floor(r() * 9) - 4, alongX = r() < 0.5, lane = (r() < 0.5 ? -1 : 1) * (3 + Math.floor(r() * 3) * 3.4);
    carData.push({ alongX, k, lane, t: (r() * 2 - 1) * RAD * 0.75, v: (lane > 0 ? 1 : -1) * (8 + r() * 6) });
    cars.setColorAt(i, col.set(ccols[i % ccols.length]));
  }
  scene.add(cars);
  function placeCars(dt) {
    carData.forEach((c, i) => {
      c.t += c.v * dt; if (c.t > RAD * 0.75) c.t -= RAD * 1.5; if (c.t < -RAD * 0.75) c.t += RAD * 1.5;
      if (c.alongX) { dm.position.set(c.t, G, Z0 + c.k * SZ + c.lane); dm.rotation.set(0, 0, 0); }
      else { dm.position.set(X0 + c.k * SX + c.lane, G, c.t); dm.rotation.set(0, Math.PI / 2, 0); }
      dm.scale.setScalar(1); dm.updateMatrix(); cars.setMatrixAt(i, dm.matrix);
    });
    cars.instanceMatrix.needsUpdate = true;
  }
  placeCars(0);
  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x55553f, 1.1));
  const sun = new THREE.DirectionalLight(0xfff2dc, 3.0); sun.position.copy(SUN).multiplyScalar(1000); scene.add(sun);
  labels.push({ text: '大安森林公園', at: new THREE.Vector3(PX - 120, G + 30, PZ - 150), sMin: 2.1, sMax: 3.6 });
  labels.push({ text: '生態池', at: new THREE.Vector3(PX + 110, G + 5, PZ + 70), sMin: 2.0, sMax: 2.9, cls: 'sm' });
  labels.push({ text: '剛剛那棵樹', at: new THREE.Vector3(0, 3, 0), sMin: 1.9, sMax: 2.6, cls: 'sm' });
  function update({ d, cam, dt }) {
    sky.position.copy(cam.position); sky.scale.setScalar(d * 20);
    placeCars(dt);
  }
  return {
    id: 'city', name: '城市', short: '城市', icon: '🏙️', k: 3.0, unit: 1, scene, labels, update,
    bloom: [0.1, 0.4, 1.5], exposure: 0.75, elMin: 0.2, farF: 120,
    sizeText: '大約 1 公里',
    body: '大樹在台北市的大安森林公園裡。公園旁邊是一條條馬路和一棟棟大樓，路上有好多車子。往東邊看，那棟最高的就是台北 101！',
    fact: '大安森林公園有 26 公頃，大約是 37 個足球場那麼大，裡面種了好幾千棵樹，是台北的「都市之肺」。',
  };
}

// ============ 台北盆地（真實地形），單位：公尺 ============
export async function buildTaipei(ctx) {
  const scene = new THREE.Scene();
  const labels = [];
  const r = rng(6);
  const sky = makeSky(); scene.add(sky);
  scene.fog = new THREE.FogExp2(HAZE, 1 / 160000);
  const hm = await loadHeights('data/taipei.png');
  const SIZE = 64000, EX = 1.3;
  const h0 = hm.at(0.5, 0.5);
  const G = -7.6;
  const yOf = (h) => (Math.max(h, 0) - h0) * EX + G;
  const geo = terrainGeometry(hm, SIZE, 511, yOf);
  // 顏色貼圖：水、都市、森林、高山草原
  const N = 1024;
  const cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d');
  const im = g.createImageData(N, N);
  const CLS = new Uint8Array(N * N);
  const cell = SIZE / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x + 0.5) / N, v = (y + 0.5) / N;
    const h = hm.at(u, v);
    const sl = Math.hypot(hm.at(u + 1 / N, v) - hm.at(u - 1 / N, v), hm.at(u, v + 1 / N) - hm.at(u, v - 1 / N)) / (2 * cell);
    const n1 = fbm3(x / 40, y / 40, 1, 4), n2 = noise3(x / 6, y / 6, 4);
    let c, cls = 255;
    if (h <= 0.9) { c = h <= 0.05 && (u < 0.32 || v < 0.3 || u > 0.8) ? [24, 52, 70] : [52, 70, 58]; cls = 0; }
    else if (h < 45 && sl < 0.06) {
      const city = 1 - smooth(9000, 22000, Math.hypot((u - 0.5) * SIZE, (v - 0.5) * SIZE));
      const urb = clamp(0.35 + city * 0.8 + n1 * 0.5, 0, 1);
      c = mixc([96, 120, 70], [150, 146, 140], urb);
      c = mixc(c, [170, 165, 160], Math.max(0, n2) * 0.4 * urb);
      cls = urb > 0.5 ? 128 : 255;
    } else {
      const hi = smooth(700, 1100, h);
      c = mixc([46, 78, 36], [62, 96, 44], clamp(0.5 + n1, 0, 1));
      c = mixc(c, [120, 124, 78], hi * clamp(0.6 + n1, 0, 1));
      c = mixc(c, [80, 80, 60], smooth(0.6, 1.2, sl) * 0.4);
    }
    const i = (y * N + x) * 4;
    im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255; CLS[y * N + x] = cls;
  }
  g.putImageData(im, 0, 0);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const clsTex = clsTexture(CLS, N);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uHaze = { value: HAZE }; sh.uniforms.uCls = { value: clsTex };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; uniform vec3 uHaze; uniform sampler2D uCls; float gCls = 1.0;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        gCls = texture2D(uCls, vMapUv).r;
        if (gCls > 0.3 && gCls < 0.7) {
          vec2 q = vWP.xz / 110.0; vec2 f = fract(q);
          float st = step(0.08, f.x) * step(0.08, f.y);
          float aa = smoothstep(0.2, 0.6, fwidth(q.x));
          float b = h21(floor(vWP.xz / 30.0));
          vec3 urb = mix(vec3(0.25), mix(vec3(0.42, 0.41, 0.4), vec3(0.62, 0.6, 0.57), b), st);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(urb, diffuseColor.rgb, aa), 0.75);
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (gCls < 0.1) roughnessFactor = 0.12;')
      .replace('#include <fog_fragment>', '#include <fog_fragment>\ngl_FragColor.a = 1.0 - smoothstep(' + (SIZE * 0.38).toFixed(1) + ', ' + (SIZE * 0.44).toFixed(1) + ', max(abs(vWP.x), abs(vWP.z)));');
  };
  mat.transparent = true;
  const terrain = new THREE.Mesh(geo, mat);
  scene.add(terrain);
  // 盆地外面：用整個台灣的地形接起來
  const tw = await taiwanAssets();
  const [tx, tz] = localXZ(TW.lat, TW.lon, PARK);
  const twGeo = terrainGeometry(tw.hm, 800000, 383, (h) => (Math.max(h, 0) - h0) * EX + G - 25);
  const twMat = new THREE.MeshStandardMaterial({ map: tw.tex, roughness: 0.92 });
  twMat.onBeforeCompile = (sh) => {
    sh.uniforms.uHaze = { value: HAZE };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform vec3 uHaze;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (max(abs(vWP.x), abs(vWP.z)) < ' + (SIZE * 0.37).toFixed(1) + ') discard;')
      .replace('#include <fog_fragment>', hazeChunk(250000, 420000));
  };
  const twMesh = new THREE.Mesh(twGeo, twMat);
  twMesh.position.set(tx, 0, tz);
  scene.add(twMesh);
  // 都市裡的大樓
  const bMat = buildingMaterial(SIZE * 0.3, SIZE * 0.45);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1); boxGeo.translate(0, 0.5, 0);
  const list = [];
  const dm = new THREE.Object3D(), col = new THREE.Color();
  const pal = [0xd9d4ca, 0xc9c2b6, 0xbfc3c7, 0xe0dcd2, 0xa9a49b, 0xd6cfc0];
  for (let i = 0; i < 70000 && list.length < 26000; i++) {
    const x = (r() * 2 - 1) * 14000, z = (r() * 2 - 1) * 14000;
    if (Math.hypot(x - 30, z - 25) < 330) continue;
    const u = x / SIZE + 0.5, v = z / SIZE + 0.5;
    const px = Math.floor(u * N), py = Math.floor(v * N);
    if (CLS[py * N + px] !== 128) continue;
    const h = hm.at(u, v);
    const w = 18 + r() * 30, hh = 10 + 40 * r() * r() + (r() < 0.05 ? 60 : 0);
    dm.position.set(Math.round(x / 37) * 37, yOf(h) - 2, Math.round(z / 37) * 37);
    dm.scale.set(w, hh, w * (0.6 + r() * 0.6)); dm.updateMatrix();
    list.push([dm.matrix.clone(), pal[list.length % pal.length]]);
  }
  const bld = new THREE.InstancedMesh(boxGeo, bMat, list.length);
  list.forEach(([m, c], i) => { bld.setMatrixAt(i, m); bld.setColorAt(i, col.set(c)); });
  scene.add(bld);
  const T101 = localXZ(25.0340, 121.5645, PARK);
  const t101 = taipei101(buildingMaterial(SIZE * 0.3, SIZE * 0.45, new THREE.Color(0x7fa89a)), bMat);
  t101.position.set(T101[0], yOf(hm.at(T101[0] / SIZE + 0.5, T101[1] / SIZE + 0.5)), T101[1]);
  scene.add(t101);
  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x55553f, 1.0));
  const sun = new THREE.DirectionalLight(0xfff2dc, 3.2); sun.position.copy(SUN).multiplyScalar(10000); scene.add(sun);
  const P = (lat, lon, dy = 0) => { const [x, z] = localXZ(lat, lon, PARK); return new THREE.Vector3(x, yOf(hm.at(x / SIZE + 0.5, z / SIZE + 0.5)) + dy, z); };
  labels.push({ text: '台北 101', at: new THREE.Vector3(T101[0], t101.position.y + 520, T101[1]), sMin: 3.7, sMax: 4.9 });
  labels.push({ text: '陽明山', at: P(25.163, 121.545, 300), sMin: 3.9, sMax: 5.0 });
  labels.push({ text: '淡水河', at: P(25.105, 121.462, 30), sMin: 3.9, sMax: 5.0, cls: 'sm' });
  labels.push({ text: '基隆河', at: P(25.075, 121.575, 30), sMin: 3.9, sMax: 4.9, cls: 'sm' });
  labels.push({ text: '台北盆地', at: P(25.02, 121.47, 200), sMin: 4.0, sMax: 5.0 });
  function update({ d, cam }) { sky.position.copy(cam.position); sky.scale.setScalar(d * 20); }
  return {
    id: 'taipei', name: '台北盆地', short: '台北', icon: '🗺️', k: 4.5, unit: 1, scene, labels, update,
    bloom: [0.1, 0.4, 1.5], exposure: 0.75, elMin: 0.22, farF: 60,
    sizeText: '大約 30 公里',
    body: '飛高一點，就看到整個台北盆地：四周被山圍起來，中間平平的地方蓋滿了房子。淡水河和基隆河像兩條帶子，從盆地中間流向大海。這是真實的地形高度喔！',
    fact: '很久很久以前，台北盆地曾經是一個大湖，叫做「康熙台北湖」。',
  };
}

// ============ 台灣（真實地形），單位：公里 ============
export let TAIWAN_TEX = null;
const CITIES = [[25.04, 121.53, 14], [24.99, 121.3, 9], [24.8, 120.97, 7], [24.15, 120.67, 11], [24.08, 120.54, 6], [23.48, 120.45, 5],
  [23.0, 120.2, 9], [22.63, 120.3, 12], [24.75, 121.75, 5], [23.98, 121.6, 4], [22.75, 121.15, 4], [25.13, 121.74, 5], [24.56, 120.82, 4], [23.7, 120.53, 4]];
let TW_ASSETS = null;
async function taiwanAssets() {
  if (TW_ASSETS) return TW_ASSETS;
  const hm = await loadHeights('data/taiwan.png');
  const SIZE = 800;
  const N = 1024;
  const cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d');
  const im = g.createImageData(N, N);
  const CLS = new Uint8Array(N * N);
  const cell = SIZE * 1000 / N;
  const cityXY = CITIES.map(([la, lo, rad]) => { const [x, z] = localXZ(la, lo, TW); return [x / 1000, z / 1000, rad]; });
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x + 0.5) / N, v = (y + 0.5) / N;
    const h = hm.at(u, v);
    const n1 = fbm3(x / 30, y / 30, 7, 4), n2 = fbm3(x / 5, y / 5, 2, 2);
    let c, cls = 255;
    if (h <= 0) {
      const dpt = -h;
      c = mixc([62, 140, 150], [24, 72, 112], smooth(0, 90, dpt));
      c = mixc(c, [10, 34, 70], smooth(150, 3500, dpt));
      cls = 0;
    } else {
      const sl = Math.hypot(hm.at(u + 1 / N, v) - hm.at(u - 1 / N, v), hm.at(u, v + 1 / N) - hm.at(u, v - 1 / N)) / (2 * cell);
      const X = (u - 0.5) * SIZE, Z = (v - 0.5) * SIZE;
      let urb = 0;
      for (const [qx, qz, rad] of cityXY) urb = Math.max(urb, Math.exp(-((X - qx) ** 2 + (Z - qz) ** 2) / (rad * rad)));
      urb = clamp(urb * (0.8 + n1) + (h < 80 ? 0.1 + n2 * 0.3 : 0), 0, 1);
      const farm = mixc([104, 136, 62], [150, 150, 88], clamp(0.5 + n2 * 1.4, 0, 1));
      const forest = mixc([34, 66, 30], [52, 88, 40], clamp(0.5 + n1, 0, 1));
      c = mixc(farm, forest, smooth(60, 400, h) * 0.6 + smooth(0.05, 0.2, sl) * 0.6);
      c = mixc(c, [150, 146, 138], urb * (1 - smooth(100, 300, h)) * 0.9);
      c = mixc(c, [118, 112, 98], smooth(2900, 3600, h) * 0.8);
      if (h < 4) c = mixc(c, [180, 170, 140], 0.5);
    }
    const i = (y * N + x) * 4;
    im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255; CLS[y * N + x] = cls;
  }
  g.putImageData(im, 0, 0);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const clsTex = clsTexture(CLS, N);
  TAIWAN_TEX = tex;
  TW_ASSETS = { hm, tex, clsTex };
  return TW_ASSETS;
}
export async function buildTaiwan(ctx) {
  const scene = new THREE.Scene();
  const labels = [];
  const { hm, tex, clsTex } = await taiwanAssets();
  const SIZE = 800, EX = 3.0;
  const [cx, cz] = localXZ(TW.lat, TW.lon, PARK).map((v) => v / 1000);
  const yOf = (h) => Math.max(h, 0) / 1000 * EX;
  const geo = terrainGeometry(hm, SIZE, 511, yOf);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uCls = { value: clsTex };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform sampler2D uCls; float gCls = 1.0;')
      .replace('#include <map_fragment>', '#include <map_fragment>\ngCls = texture2D(uCls, vMapUv).r;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (gCls < 0.1) roughnessFactor = 0.32;')
      .replace('#include <fog_fragment>', `#include <fog_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.03, 0.1, 0.2), smoothstep(${(SIZE * 0.36).toFixed(1)}, ${(SIZE * 0.5).toFixed(1)}, length(vWP.xz - vec2(${cx.toFixed(2)}, ${cz.toFixed(2)}))));`);
  };
  const terrain = new THREE.Mesh(geo, mat);
  terrain.position.set(cx, 0, cz);
  scene.add(terrain);
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(30000, 30000), new THREE.MeshStandardMaterial({ color: 0x08203f, roughness: 0.35 }));
  ocean.rotation.x = -Math.PI / 2; ocean.position.y = -0.05;
  scene.add(ocean);
  // 雲
  const cloudTex = canvasTex(1024, 1024, (cg, w, h) => {
    const ci = cg.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = fbm3(x / 70, y / 70, 9, 5);
      const dx = x / w - 0.5, dy = y / h - 0.5;
      const edge = 1 - smooth(0.3, 0.5, Math.hypot(dx, dy));
      const a = clamp((n - 0.12) * 3.2, 0, 1) * edge * (1 - Math.exp(-((dx + 0.038) ** 2 + (dy + 0.09) ** 2) / 0.004)) * (1 - 0.85 * Math.exp(-((dx + 0.075) ** 2 + dy * dy * 0.35) / 0.004));
      const i = (y * w + x) * 4; ci.data[i] = ci.data[i + 1] = ci.data[i + 2] = 255; ci.data[i + 3] = a * 235;
    }
    cg.putImageData(ci, 0, 0);
  });
  const clouds = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, depthWrite: false, roughness: 1 }));
  clouds.rotation.x = -Math.PI / 2; clouds.position.set(cx + 120, 12, cz);
  scene.add(clouds);
  scene.background = new THREE.Color(0x020610);
  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x223344, 0.9));
  const sun = new THREE.DirectionalLight(0xfff4e4, 3.4); sun.position.copy(SUN).multiplyScalar(1000); scene.add(sun);
  const P = (lat, lon, dy = 0) => { const [x, z] = localXZ(lat, lon, PARK); return new THREE.Vector3(x / 1000, dy, z / 1000); };
  labels.push({ text: '台北', at: P(25.04, 121.53, 2), sMin: 4.9, sMax: 6.1 });
  labels.push({ text: '台中', at: P(24.15, 120.67, 2), sMin: 5.2, sMax: 6.1, cls: 'sm' });
  labels.push({ text: '高雄', at: P(22.63, 120.3, 2), sMin: 5.2, sMax: 6.1, cls: 'sm' });
  labels.push({ text: '玉山 3952 公尺', at: P(23.47, 120.957, 12.5), sMin: 5.3, sMax: 6.2 });
  labels.push({ text: '中央山脈', at: P(24.1, 121.25, 9), sMin: 5.3, sMax: 6.1, cls: 'sm' });
  labels.push({ text: '台灣海峽', at: P(24.2, 119.7, 0), sMin: 5.4, sMax: 6.3, cls: 'sea' });
  labels.push({ text: '太平洋', at: P(23.2, 122.5, 0), sMin: 5.4, sMax: 6.3, cls: 'sea' });
  const focus = new THREE.Vector3();
  return {
    id: 'taiwan', name: '台灣', short: '台灣', icon: '🏝️', k: 5.7, unit: 1000, scene, labels,
    focus: (s) => focus.set(cx, 0, cz).multiplyScalar(smooth(5.15, 5.9, s)),
    bloom: [0.1, 0.4, 1.5], exposure: 0.8, elMin: 0.3, farF: 60,
    sizeText: '南北大約 400 公里',
    body: '台北在台灣的北邊。台灣中間有高高的中央山脈，最高的玉山有 3952 公尺；西邊平原有很多城市和農田，四周都是大海。（山的高度放大了 3 倍，看得比較清楚。）',
    fact: '台灣是在幾百萬年前，因為兩塊地殼互相擠壓，才從海裡被推出來的，而且現在還在慢慢長高！',
  };
}

// ============ 地球，單位：1000 公里 ============
const loaderCache = {};
function tex(ctx, url, srgb = true) {
  if (!loaderCache[url]) {
    const t = ctx.loader.load(url);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    loaderCache[url] = t;
  }
  return loaderCache[url];
}
function geoVec(lat, lon) {
  const a = lat * Math.PI / 180, b = lon * Math.PI / 180;
  return new THREE.Vector3(Math.cos(b) * Math.cos(a), Math.sin(a), -Math.sin(b) * Math.cos(a));
}
export function earthFrame() {
  const U = geoVec(TW.lat, TW.lon);
  const a = TW.lat * Math.PI / 180, b = TW.lon * Math.PI / 180;
  const Nn = new THREE.Vector3(-Math.cos(b) * Math.sin(a), Math.cos(a), Math.sin(b) * Math.sin(a));
  const E = new THREE.Vector3().crossVectors(Nn, U).normalize();
  const S = Nn.clone().negate();
  const m = new THREE.Matrix4().makeBasis(E, U, S).transpose();
  return new THREE.Quaternion().setFromRotationMatrix(m);
}
const EARTH_SUN = new THREE.Vector3(-0.62, 0.55, 0.42).normalize();
function makeEarth(ctx, R, withPatch) {
  const g = new THREE.Group();
  const day = tex(ctx, '../lightyear/tex/earth_2k.jpg'), night = tex(ctx, '../lightyear/tex/earth_night_2k.jpg');
  const cl = tex(ctx, '../lightyear/tex/earth_clouds_2k.jpg', false);
  const sunU = { value: EARTH_SUN };
  const earth = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 120), new THREE.ShaderMaterial({
    uniforms: { day: { value: day }, night: { value: night }, sunDir: sunU },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vWP;
      void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D day, night; uniform vec3 sunDir; varying vec2 vUv; varying vec3 vN; varying vec3 vWP;
      void main(){
        vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vWP);
        float l = dot(N, sunDir);
        vec3 d = texture2D(day, vUv).rgb; vec3 n = texture2D(night, vUv).rgb;
        float ocean = smoothstep(0.0, 0.05, d.b - d.r * 0.9 - 0.01);
        vec3 H = normalize(sunDir + V);
        float spec = pow(max(dot(N, H), 0.0), 70.0) * ocean * 1.2;
        float dayF = smoothstep(-0.08, 0.25, l);
        vec3 col = d * (max(l, 0.0) * 2.2 + 0.015) + vec3(1.0, 0.92, 0.8) * spec * dayF;
        col += n * vec3(1.0, 0.75, 0.45) * (1.0 - dayF) * 1.6;
        float fr = pow(1.0 - max(dot(N, V), 0.0), 2.5);
        col = mix(col, vec3(0.32, 0.55, 1.0) * max(l + 0.25, 0.0) * 1.4, fr * 0.65);
        gl_FragColor = vec4(col, 1.0);
      }`,
  }));
  g.add(earth);
  if (withPatch && TAIWAN_TEX) {
    // 台灣高解析度貼片：和「台灣」那一層用同一張圖
    const n = 96, pos = [], uvs = [], idx = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const u = i / n, v = j / n;
      const X = (u - 0.5) * 800000, Z = (v - 0.5) * 800000;
      const lat = TW.lat - Z / R_EARTH * 180 / Math.PI;
      const lon = TW.lon + X / (R_EARTH * Math.cos(lat * Math.PI / 180)) * 180 / Math.PI;
      const p = geoVec(lat, lon).multiplyScalar(R * 1.0004);
      pos.push(p.x, p.y, p.z); uvs.push(u, 1 - v);
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2);
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    pg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    pg.setIndex(idx); pg.computeVertexNormals();
    const patch = new THREE.Mesh(pg, new THREE.ShaderMaterial({
      uniforms: { map: { value: TAIWAN_TEX }, sunDir: sunU }, transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 sunDir; varying vec2 vUv; varying vec3 vN;
        void main(){ vec3 c = texture2D(map, vUv).rgb; float l = max(dot(normalize(vN), sunDir), 0.0);
          vec2 e = min(vUv, 1.0 - vUv); float a = smoothstep(0.0, 0.18, min(e.x, e.y));
          gl_FragColor = vec4(c * (l * 2.0 + 0.015), a * 0.92); }`,
    }));
    g.add(patch);
  }
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(R * 1.006, 128, 96), new THREE.ShaderMaterial({
    uniforms: { map: { value: cl }, sunDir: sunU }, transparent: true, depthWrite: false,
    vertexShader: `varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 sunDir; varying vec2 vUv; varying vec3 vN;
      void main(){ float c = texture2D(map, vUv).r; float l = dot(normalize(vN), sunDir);
        gl_FragColor = vec4(vec3(1.0) * (max(l, 0.0) * 2.0 + 0.01), smoothstep(0.15, 0.9, c) * 0.92); }`,
  }));
  g.add(clouds);
  const atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.035, 96, 64), new THREE.ShaderMaterial({
    uniforms: { sunDir: sunU }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vNV; varying vec3 vN; void main(){ vNV = normalize(normalMatrix * normal); vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 sunDir; varying vec3 vNV; varying vec3 vN;
      void main(){ float k = clamp(-vNV.z / 0.27, 0.0, 1.0); float i = pow(k, 3.0) * (1.0 - pow(k, 12.0) * 0.6);
        float s = clamp(dot(normalize(vN), sunDir) + 0.35, 0.0, 1.0);
        gl_FragColor = vec4(vec3(0.3, 0.55, 1.0) * i * s * 1.8, 1.0); }`,
  }));
  g.add(atm);
  g.userData.clouds = clouds;
  return g;
}
function starBg(ctx, scene, intensity = 0.3) {
  const t = tex(ctx, '../lightyear/tex/milkyway_2k.jpg');
  t.mapping = THREE.EquirectangularReflectionMapping;
  scene.background = t;
  scene.backgroundIntensity = intensity;
}
export function buildEarth(ctx) {
  const scene = new THREE.Scene();
  starBg(ctx, scene, 0.25);
  const R = 6.371;
  const earth = makeEarth(ctx, R, true);
  earth.quaternion.copy(earthFrame());
  earth.position.set(0, -R, 0);
  scene.add(earth);
  const labels = [];
  const L = (lat, lon, text, sMin, sMax, cls) => labels.push({ text, at: geoVec(lat, lon).multiplyScalar(R * 1.01).applyQuaternion(earth.quaternion).add(earth.position), sMin, sMax, cls });
  L(23.7, 121.0, '台灣', 6.3, 7.6);
  L(35, 105, '亞洲', 6.9, 7.8, 'sm');
  L(-25, 134, '澳洲', 7.0, 8.0, 'sm');
  L(10, 150, '太平洋', 6.9, 8.0, 'sea');
  L(36, 138, '日本', 6.5, 7.4, 'sm');
  function update({ time }) { earth.userData.clouds.rotation.y = time * 0.004; }
  return {
    id: 'earth', name: '地球', short: '地球', icon: '🌏', k: 7.25, unit: 1e6, scene, labels, update,
    bloom: [0.35, 0.5, 0.9], exposure: 1.0,
    sizeText: '直徑大約 12,742 公里',
    body: '這就是我們的家：地球！藍色的是海洋，白色的是雲，綠色和咖啡色的是陸地。看看那邊，夜晚的城市還亮著燈呢。',
    fact: '地球表面大約 7 成是海洋。地球每天自轉一圈，所以才有白天和黑夜。',
  };
}

// ============ 地球與月球，單位：1000 公里 ============
export function buildEarthMoon(ctx) {
  const scene = new THREE.Scene();
  starBg(ctx, scene, 0.35);
  const R = 6.371;
  const earth = makeEarth(ctx, R, false);
  earth.quaternion.copy(earthFrame());
  earth.position.set(0, -R, 0);
  scene.add(earth);
  const md = new THREE.Vector3(0.75, -0.08, -0.66).normalize();
  const moonPos = md.clone().multiplyScalar(384.4).add(earth.position);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.737, 96, 64), new THREE.ShaderMaterial({
    uniforms: { map: { value: tex(ctx, '../lightyear/tex/moon_2k.jpg') }, sunDir: { value: EARTH_SUN } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 sunDir; varying vec2 vUv; varying vec3 vN;
      void main(){ vec3 c = texture2D(map, vUv).rgb; float l = max(dot(normalize(vN), sunDir), 0.0); gl_FragColor = vec4(c * (l * 2.2 + 0.01), 1.0); }`,
  }));
  moon.position.copy(moonPos);
  scene.add(moon);
  // 月球軌道
  const ax = new THREE.Vector3(0.08, 1, 0.1).normalize();
  const u = md.clone(), v = new THREE.Vector3().crossVectors(ax, u).normalize();
  const op = [];
  for (let i = 0; i <= 256; i++) { const a = i / 256 * Math.PI * 2; op.push(earth.position.clone().addScaledVector(u, Math.cos(a) * 384.4).addScaledVector(v, Math.sin(a) * 384.4)); }
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(op), new THREE.LineBasicMaterial({ color: 0x6f8fbf, transparent: true, opacity: 0.45 })));
  // 太小時仍看得到的亮點
  scene.add(makePoints([0, -R, 0, moonPos.x, moonPos.y, moonPos.z], [0.3, 0.5, 1.2, 0.6, 0.6, 0.6], [3, 3], pointsMaterial({ world: false, minPx: 1, maxPx: 8 })));
  const labels = [
    { text: '月球（38 萬公里外）', at: moonPos.clone().add(new THREE.Vector3(0, 6, 0)), sMin: 8.2, sMax: 10.1 },
    { text: '地球', at: new THREE.Vector3(0, 4, 0), sMin: 8.3, sMax: 10.1 },
  ];
  function update({ time }) { earth.userData.clouds.rotation.y = time * 0.004; moon.rotation.y = 2.2; }
  return {
    id: 'moon', name: '地球和月球', short: '月球', icon: '🌙', k: 9.0, unit: 1e6, scene, labels, update,
    bloom: [0.4, 0.5, 0.85], exposure: 1.0,
    sizeText: '月球離地球大約 38 萬公里',
    body: '月球是地球的好朋友，每個月繞地球轉一圈。從這裡看，地球和月球中間好空曠！月球和地球的距離，大約可以排進 30 個地球。',
    fact: '光從月球跑到地球只要 1.3 秒；太空人坐火箭飛到月球，要花大約 3 天。',
  };
}
