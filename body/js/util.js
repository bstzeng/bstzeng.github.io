// 共用工具：材質、幾何、粒子流
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export { THREE };

// 解剖圖譜式配色（寫實但乾淨）
export const C = {
  artery: 0xc23a3f, vein: 0x3e5fae, heart: 0xa8403f, muscle: 0xb8504a, nerve: 0xe8c45a, fat: 0xebd08c,
  bone: 0xece2cc, lung: 0xe2a29c, liver: 0x7e3326, gall: 0x5d8c3c, pancreas: 0xe4b07c, stomach: 0xd88c7f,
  gut: 0xe0a28e, colon: 0xc78f72, kidney: 0x8f3c34, brain: 0xe2b1a8, skin: 0xf0c6a6, sclera: 0xf2efe8,
  oxy: 0xd8332f, deoxy: 0x5a2a5e, membrane: 0xe9c79a, cyto: 0x9fc8e8,
};

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const pulse = (x, a, b) => (x < a || x > b) ? 0 : Math.sin(Math.PI * (x - a) / (b - a));
export const gauss = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const curve = (pts, closed = false) => new THREE.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? V(...p) : p), closed, 'centripetal');

export function rng(seed = 1) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

function hash(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967295;
}
export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const c = (a, b, d) => hash(xi + a, yi + b, zi + d);
  const x00 = lerp(c(0, 0, 0), c(1, 0, 0), u), x10 = lerp(c(0, 1, 0), c(1, 1, 0), u);
  const x01 = lerp(c(0, 0, 1), c(1, 0, 1), u), x11 = lerp(c(0, 1, 1), c(1, 1, 1), u);
  return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w);
}
export function fbm(x, y, z, o = 4) { let a = 0.5, f = 1, s = 0; for (let i = 0; i < o; i++) { s += a * noise3(x * f, y * f, z * f); a *= 0.5; f *= 2.03; } return s; }

// 組織材質
export function tissue(color, o = {}) {
  const translucent = o.opacity != null && o.opacity < 1;
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: o.rough ?? 0.55, metalness: 0, clearcoat: o.coat ?? 0.3, clearcoatRoughness: 0.4,
    sheen: o.sheen ?? 0.25, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.7,
    transparent: translucent, opacity: o.opacity ?? 1, depthWrite: o.depthWrite ?? !translucent,
    side: o.side ?? THREE.FrontSide, emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1,
    clippingPlanes: o.clip || null, clipShadows: false, vertexColors: !!o.vc, flatShading: !!o.flat,
  });
  if (o.order != null) m.userData.order = o.order;
  return m;
}
// 自發光（訊號、離子）
export function glow(color, intensity = 1.6, opacity = 1) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), toneMapped: false,
    transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
  return m;
}
// 邊緣發光的透明外殼（X 光感）
export function rimShell(color = 0xf0c6a6, power = 2.2, strength = 0.85, base = 0.04) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uP: { value: power }, uS: { value: strength }, uB: { value: base }, uHi: { value: 0 } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uP, uS, uB, uHi; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uP); gl_FragColor = vec4(uColor*(1.0+uHi), uB + f*uS); }`,
    transparent: true, depthWrite: false, side: THREE.FrontSide,
  });
}

// 有機形狀：把幾何體每個頂點交給 fn 變形，並重新計算平滑法線
export function organic(geo, fn) {
  let g = geo.clone(); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v, i); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
export function blob(rx, ry, rz, amp = 0.05, freq = 2, seed = 0, seg = 48) {
  return organic(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), (v) => {
    const n = fbm(v.x * freq + seed, v.y * freq + seed * 1.7, v.z * freq - seed, 3) - 0.5;
    v.multiplyScalar(1 + n * amp * 2); v.set(v.x * rx, v.y * ry, v.z * rz);
  });
}

// 半徑可變的管子（血管、腸道）；附帶 aAlong 屬性（0..1 沿長度）
export function varTube(crv, rFn = 0.1, segs = 80, radial = 16) {
  const frames = crv.computeFrenetFrames(segs, false);
  const pos = [], along = [], idx = [], P = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const u = i / segs; crv.getPointAt(u, P); const N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * Math.PI * 2; const r = typeof rFn === 'number' ? rFn : rFn(u, a);
      const c = Math.cos(a), s = Math.sin(a);
      pos.push(P.x + (N.x * c + B.x * s) * r, P.y + (N.y * c + B.y * s) * r, P.z + (N.z * c + B.z * s) * r); along.push(u);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = (i + 1) * (radial + 1) + j; idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function tubeMesh(pts, r, mat, segs = 64, radial = 12) {
  const c = Array.isArray(pts) ? curve(pts) : pts; const m = new THREE.Mesh(varTube(c, r, segs, radial), mat); m.userData.curve = c; return m;
}

// 蠕動材質：沿 aAlong 方向傳遞的收縮波
export function peristaltic(mat, { amp = 0.03, freq = 20, speed = 3, sharp = 3 } = {}) {
  const u = { uT: { value: 0 }, uAmp: { value: amp }, uFreq: { value: freq }, uSpd: { value: speed }, uSharp: { value: sharp } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute float aAlong; uniform float uT, uAmp, uFreq, uSpd, uSharp;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      `vec3 transformed = vec3(position);
       float wv = pow(0.5 + 0.5*sin(aAlong*uFreq - uT*uSpd), uSharp);
       transformed -= objectNormal * uAmp * wv;`);
  };
  mat.customProgramCacheKey = () => 'peri';
  mat.userData.peri = u; return mat;
}

// 粒子流：沿曲線移動的 InstancedMesh。update(p) 中 p 是累積的流動量
export function flow(crv, o = {}) {
  const count = o.count ?? 30;
  const g = o.geo || new THREE.SphereGeometry(o.size ?? 0.05, 10, 8);
  const m = o.mat || new THREE.MeshStandardMaterial({ color: o.color ?? 0xffffff, roughness: 0.4 });
  const mesh = new THREE.InstancedMesh(g, m, count);
  const R = rng(o.seed ?? count * 7 + 1);
  const data = Array.from({ length: count }, (_, i) => ({ o: (i + R() * 0.8) / count, j: V(R() - .5, R() - .5, R() - .5).multiplyScalar((o.spread ?? 0) * 2), r: R() * 6.28 }));
  const d = new THREE.Object3D(), P = new THREE.Vector3(), col = new THREE.Color();
  mesh.frustumCulled = false;
  mesh.update = (p, extra) => {
    for (let i = 0; i < count; i++) {
      const it = data[i]; let u = (it.o + p) % 1; if (u < 0) u += 1;
      crv.getPointAt(u, P); d.position.copy(P).add(it.j); d.rotation.set(it.r + p * 3, it.r, 0);
      const s = o.scaleFn ? o.scaleFn(u, i) : 1; d.scale.setScalar(s); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix);
      if (o.colorFn) { o.colorFn(u, col, i, extra); mesh.setColorAt(i, col); }
    }
    mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };
  if (o.colorFn) { mesh.setColorAt(0, col.set(0xffffff)); }
  mesh.update(0); return mesh;
}

// 簡易 InstancedMesh 包裝：每幀 begin() → add(pos, quat, scale, color) → end()
export function batch(geo, mat, max) {
  const mesh = new THREE.InstancedMesh(geo, mat, max); mesh.frustumCulled = false;
  const M = new THREE.Matrix4(), S = new THREE.Vector3(), Q = new THREE.Quaternion(); let n = 0;
  mesh.setColorAt(0, new THREE.Color(1, 1, 1));
  mesh.begin = () => { n = 0; };
  mesh.add = (p, q = null, s = 1, color = null) => {
    if (n >= max) return; if (typeof s === 'number') S.setScalar(s); else S.copy(s);
    M.compose(p, q || Q.identity(), S); mesh.setMatrixAt(n, M); if (color != null) mesh.setColorAt(n, color); n++;
  };
  mesh.end = () => { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; };
  return mesh;
}
const UP = new THREE.Vector3(0, 1, 0);
const _q = new THREE.Quaternion(), _d = new THREE.Vector3(), _m = new THREE.Vector3(), _s = new THREE.Vector3();
// 在 batch(圓柱 高 1) 中加一根從 a 到 b 的棒子
export function addRod(b, a, c, r = 1, color = null) {
  _d.subVectors(c, a); const len = _d.length(); if (len < 1e-5) return;
  _q.setFromUnitVectors(UP, _d.multiplyScalar(1 / len)); _m.addVectors(a, c).multiplyScalar(0.5); _s.set(r, len, r);
  b.add(_m, _q, _s, color);
}

// 遞迴分枝（支氣管、樹突、血管樹）
export function branches(start, dir, len, r, depth, R, o = {}) {
  const out = [];
  const grow = (p, d, L, rad, k) => {
    const bend = V(R() - .5, R() - .5, R() - .5).multiplyScalar(o.wiggle ?? 0.5);
    const mid = p.clone().addScaledVector(d, L * 0.5).addScaledVector(bend, L * 0.3);
    const end = p.clone().addScaledVector(d, L).addScaledVector(bend, L * 0.15);
    out.push({ pts: [p, mid, end], r: rad, depth: depth - k });
    if (k >= depth) return;
    const n = o.fork ?? 2;
    for (let i = 0; i < n; i++) {
      const axis = V(R() - .5, R() - .5, R() - .5).normalize();
      const nd = d.clone().applyAxisAngle(axis, (o.spreadA ?? 0.6) * (0.6 + R() * 0.8)).normalize();
      if (o.bias) nd.add(o.bias).normalize();
      grow(end, nd, L * (o.shrink ?? 0.72), rad * (o.thin ?? 0.7), k + 1);
    }
  };
  grow(start, dir.clone().normalize(), len, r, 0); return out;
}

// 文字貼圖（極少用）
export function stripeTexture(colors, w = 256) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = 4; const g = cv.getContext('2d');
  let x = 0; for (const [c, f] of colors) { g.fillStyle = c; g.fillRect(x, 0, Math.ceil(f * w), 4); x += f * w; }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}
