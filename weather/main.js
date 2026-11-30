// 天氣實驗室：3D 天氣與氣候模擬器
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { weather, describe, beaufort, typhoonClass, PRESETS } from './sim.js';
import { WAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const isTouch = matchMedia('(pointer: coarse)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rnd = (a = 1) => (Math.random() - .5) * 2 * a;
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const R = rng(42);

// ---------- 渲染器 ----------
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isTouch ? 1.5 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xbcd6ea, .0016);
const camera = new THREE.PerspectiveCamera(55, 1, .5, 4000);
camera.position.set(250, 150, 260);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 10, 10); controls.enableDamping = true; controls.dampingFactor = .08;
controls.minDistance = 40; controls.maxDistance = 640; controls.maxPolarAngle = 1.48; controls.enablePan = false;
controls.rotateSpeed = isTouch ? .6 : .8;

const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x5a6a48, 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dc, 2.4); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -230, right: 230, top: 230, bottom: -230, near: 10, far: 1200 });
sun.shadow.bias = -.0006; sun.shadow.normalBias = .4;
const boltLight = new THREE.PointLight(0xd8ccff, 0, 900, 1.2); scene.add(boltLight);

// 共用 uniform：積雪、濕度、時間、風
const U = { uSnow: { value: 0 }, uSnowY: { value: 999 }, uWet: { value: 0 }, uTime: { value: 0 }, uWind: { value: new THREE.Vector2() } };
function patch(mat, sway = false) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'uniform float uTime; uniform vec2 uWind; varying float vWY; varying vec3 vWN;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      ${sway ? `float hh = max(0.0, transformed.y);
      float ph = 0.0;
      #ifdef USE_INSTANCING
        ph = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;
      #endif
      float gust = 0.75 + 0.25 * sin(uTime * 1.7 + ph) + 0.15 * sin(uTime * 4.3 + ph * 2.0);
      transformed.xz += uWind * hh * hh * 0.012 * gust;` : ''}
      mat4 mw = modelMatrix;
      #ifdef USE_INSTANCING
        mw = modelMatrix * instanceMatrix;
      #endif
      vWY = (mw * vec4(transformed, 1.0)).y;
      vWN = normalize(mat3(mw) * objectNormal);`);
    sh.fragmentShader = 'uniform float uSnow; uniform float uSnowY; uniform float uWet; varying float vWY; varying vec3 vWN;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float snowM = uSnow * smoothstep(uSnowY - 4.0, uSnowY + 3.0, vWY) * smoothstep(0.3, 0.7, vWN.y);
      diffuseColor.rgb *= 1.0 - uWet * 0.38 * smoothstep(0.2, 0.6, vWN.y);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.97, 1.0), clamp(snowM, 0.0, 1.0));`);
  };
  return mat;
}

// ---------- 地形 ----------
function hash(x, z) { let h = (x * 374761393 + z * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vn(x, z) { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf); const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1); return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1; }
const fbm = (x, z) => vn(x, z) * .55 + vn(x * 2.1 + 3, z * 2.1) * .28 + vn(x * 4.3, z * 4.3 - 5) * .17;
const VIL = { x: 55, z: 45 };
function H(x, z) {
  const r = Math.hypot(x * .95, z * 1.1) + fbm(x * .012, z * .012) * 40;
  const land = 1 - sstep(140, 205, r);
  let h = 7 + fbm(x * .02, z * .02) * 9;
  h += 82 * Math.exp(-(((x + 60) / 62) ** 2 + ((z + 55) / 55) ** 2)) * (1 + fbm(x * .05, z * .05) * .25);  // 主峰
  h += 34 * Math.exp(-(((x - 90) / 45) ** 2 + ((z + 80) / 40) ** 2));
  const dv = Math.hypot(x - VIL.x, z - VIL.z); h = lerp(6, h, sstep(30, 55, dv));          // 村莊平地
  return h * land - (1 - land) * 18;
}
const MAXH = 95;
{
  const N = 170, S = 560, g = new THREE.PlaneGeometry(S, S, N, N).rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i)));
  const ng = g.toNonIndexed(), pp = ng.attributes.position, col = new Float32Array(pp.count * 3), c = new THREE.Color();
  for (let t = 0; t < pp.count; t += 3) {
    const y = (pp.getY(t) + pp.getY(t + 1) + pp.getY(t + 2)) / 3, x = pp.getX(t), z = pp.getZ(t);
    const n = hash(Math.round(x), Math.round(z));
    if (y < 1.2) c.set(0xd9c89a); else if (y < 3) c.set(0xcdbb85);
    else if (y > 62) c.set(n > .5 ? 0x8c877e : 0x7d786f); else if (y > 42) c.set(n > .5 ? 0x7d8a5e : 0x8a8a6c);
    else c.set(n > .5 ? 0x6fae4e : 0x63a345);
    if (Math.hypot(x - VIL.x, z - VIL.z) < 30 && y > 3) c.lerp(new THREE.Color(0x9fae6a), .3);
    for (let v = 0; v < 3; v++) col.set([c.r, c.g, c.b], (t + v) * 3);
  }
  ng.setAttribute('color', new THREE.BufferAttribute(col, 3)); ng.computeVertexNormals();
  const terrain = new THREE.Mesh(ng, patch(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));
  terrain.receiveShadow = true; terrain.castShadow = true; scene.add(terrain);
}
// 海
const waveU = { uAmp: { value: .3 } };
const sea = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400, 150, 150).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x2f7fb8, flatShading: true, shininess: 60, transparent: true, opacity: .9 }));
sea.material.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, U, waveU);
  sh.vertexShader = 'uniform float uTime; uniform vec2 uWind; uniform float uAmp;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    vec2 wd = length(uWind) > 0.01 ? normalize(uWind) : vec2(1.0, 0.0);
    float k = dot(transformed.xz, wd);
    transformed.y += uAmp * (sin(k * 0.06 - uTime * 1.6) + 0.5 * sin(k * 0.13 + transformed.x * 0.03 - uTime * 2.3) + 0.3 * sin(transformed.z * 0.09 + uTime * 1.1));`);
};
sea.position.y = .3; sea.receiveShadow = true; scene.add(sea);

// ---------- 樹 ----------
const trees = [];
for (let k = 0; k < 6000 && trees.length < 650; k++) {
  const x = rnd(240), z = rnd(240), y = H(x, z);
  if (y < 4 || y > 58) continue;
  if (Math.hypot(x - VIL.x, z - VIL.z) < 34) continue;
  if (fbm(x * .03 + 7, z * .03) < -.05) continue;
  trees.push({ x, y, z, s: .8 + R() * .7, pine: y > 26 || R() < .4 });
}
{
  const trunk = new THREE.CylinderGeometry(.35, .5, 3, 5).translate(0, 1.5, 0);
  const pineG = mergeGeometries([trunk, new THREE.ConeGeometry(2.6, 5, 6).translate(0, 4.8, 0), new THREE.ConeGeometry(1.9, 4, 6).translate(0, 7.3, 0)].map(g => g.toNonIndexed()));
  const oakG = mergeGeometries([trunk, new THREE.IcosahedronGeometry(2.9, 0).translate(0, 5.2, 0), new THREE.IcosahedronGeometry(1.9, 0).translate(1.2, 6.6, .4)].map(g => g.toNonIndexed()));
  const paint = (g, top) => { const c = new Float32Array(g.attributes.position.count * 3); const tc = new THREE.Color(0x7a5232), lc = new THREE.Color(top); for (let i = 0; i < g.attributes.position.count; i++) { const cc = g.attributes.position.getY(i) > 2.9 ? lc : tc; c.set([cc.r, cc.g, cc.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); };
  paint(pineG, 0x2f7a3c); paint(oakG, 0x4d9a3a);
  for (const [geo, pine] of [[pineG, true], [oakG, false]]) {
    const list = trees.filter(t => t.pine === pine);
    const m = new THREE.InstancedMesh(geo, patch(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), true), list.length);
    const mx = new THREE.Matrix4(), q = new THREE.Quaternion();
    list.forEach((t, i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * 6.28); mx.compose(new THREE.Vector3(t.x, t.y - .3, t.z), q, new THREE.Vector3(t.s, t.s, t.s)); m.setMatrixAt(i, mx); const cc = new THREE.Color().setHSL(0, 0, .85 + R() * .3); m.setColorAt(i, cc); });
    m.castShadow = true; m.receiveShadow = true; scene.add(m);
  }
}
// ---------- 村莊 ----------
const winMat = new THREE.MeshLambertMaterial({ color: 0x2a3a55, emissive: 0x000000 });
{
  const walls = [], roofs = [], wins = [];
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * 6.283 * 2.3 + R(), r = 6 + Math.sqrt(R()) * 22;
    const x = VIL.x + Math.cos(a) * r, z = VIL.z + Math.sin(a) * r, y = H(x, z) - .2;
    if (i && Math.hypot(x - VIL.x, z - VIL.z) < 5) continue;
    const w = 5 + R() * 3, d = 4 + R() * 2, h = 3 + R() * 2.5, yaw = R() * 3.14;
    const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
    walls.push(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0).applyMatrix4(m).toNonIndexed());
    const rr = d / Math.sqrt(3) * 1.15;
    const roof = new THREE.CylinderGeometry(rr, rr, w + .8, 3, 1).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2);
    roof.scale(1, .75, 1); roof.translate(0, h + rr * .5 * .75, 0); roofs.push(roof.applyMatrix4(m).toNonIndexed());
    for (const s of [-1, 1]) wins.push(new THREE.BoxGeometry(.9, .9, .1).translate(s * w * .25, h * .55, d / 2 + .02).applyMatrix4(m).toNonIndexed());
  }
  const mk = (gs, mat) => { const g = mergeGeometries(gs); g.computeVertexNormals(); const mesh = new THREE.Mesh(g, mat); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); };
  mk(walls, patch(new THREE.MeshLambertMaterial({ color: 0xf1e4c8, flatShading: true })));
  mk(roofs, patch(new THREE.MeshLambertMaterial({ color: 0xc8503a, flatShading: true })));
  mk(wins, winMat);
  // 燈塔
  const lh = new THREE.Group(); const lx = 150, lz = 78; lh.position.set(lx, H(lx, lz), lz);
  lh.add(new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.2, 16, 8).translate(0, 8, 0), patch(new THREE.MeshLambertMaterial({ color: 0xf4f0e8, flatShading: true }))));
  lh.add(new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 2, 8).translate(0, 7, 0), new THREE.MeshLambertMaterial({ color: 0xd2402c })));
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.2, 8).translate(0, 17, 0), new THREE.MeshLambertMaterial({ color: 0xfff2c0, emissive: 0x000000 }));
  lh.add(lamp, new THREE.Mesh(new THREE.ConeGeometry(2.4, 2.4, 8).translate(0, 19.3, 0), new THREE.MeshLambertMaterial({ color: 0x333a44 })));
  lh.traverse(o => { o.castShadow = true; }); scene.add(lh); window.__lamp = lamp;
}

// ---------- 天空 ----------
const skyU = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunK: { value: 1 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 top; uniform vec3 bot; uniform vec3 sunDir; uniform float sunK; varying vec3 vD;
  void main(){ float h = clamp(vD.y * 1.3 + .05, 0., 1.); vec3 c = mix(bot, top, pow(h, .6));
    float s = max(0., dot(vD, normalize(sunDir))); c += vec3(1., .92, .75) * (pow(s, 1200.) * 4. + pow(s, 10.) * .25) * sunK;
    gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
  }`,
}));
sky.renderOrder = -10; scene.add(sky);
const stars = (() => { const p = []; for (let i = 0; i < 1200; i++) { const a = Math.random() * 6.283, y = Math.random() * .95 + .05, r = Math.sqrt(1 - y * y); p.push(Math.cos(a) * r * 2800, y * 2800, Math.sin(a) * r * 2800); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const s = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(s); return s; })();
const moon = new THREE.Mesh(new THREE.SphereGeometry(40, 20, 12), new THREE.MeshBasicMaterial({ color: 0xf2f0e0, fog: false, transparent: true }));
scene.add(moon);
// 彩虹
const rainbow = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 96, 1, 0, Math.PI), new THREE.ShaderMaterial({
  uniforms: { a: { value: 0 } }, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float a; varying vec2 vP; vec3 hue(float h){ return clamp(abs(mod(h * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); }
    void main(){ float r = (length(vP) - .9) / .1; vec3 c = hue(r * .8); float e = smoothstep(0., .15, r) * smoothstep(1., .85, r);
    gl_FragColor = vec4(c * e * a * .55, 1.); }`,
}));
rainbow.renderOrder = 1; scene.add(rainbow);

// ---------- 雲 ----------
const NC = 84, BL = 8, DOM = 300;
const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .97, depthWrite: true });
cloudMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a *= smoothstep(30.0, 120.0, length(vViewPosition));\n#include <opaque_fragment>'); };
const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), cloudMat, NC * BL);
clouds.castShadow = true; clouds.frustumCulled = false; scene.add(clouds);
for (let i = 0; i < NC * BL; i++) clouds.setColorAt(i, new THREE.Color(1, 1, 1));
const CL = [];
for (let i = 0; i < NC; i++) {
  const blobs = [];
  for (let j = 0; j < BL; j++) blobs.push({ x: rnd(.9), y: j / (BL - 1) * .9 + R() * .1, z: rnd(.65), s: .5 + R() * .4 });
  CL.push({ x: rnd(DOM), z: rnd(DOM), k: R(), k2: R(), s: 14 + R() * 18, blobs, px: 0, pz: 0, arm: i % 3, sp: i / NC });
  blobs.forEach((b, j) => { const g = .72 + b.y * .3; clouds.setColorAt(i * BL + j, new THREE.Color(g, g, g * 1.03)); });
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3();
const eye = { x: 260, z: -60 };

// ---------- 霧層 ----------
const fogLayers = [];
for (let i = 0; i < 14; i++) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
  m.position.y = 1.5 + i * 2.3; m.renderOrder = 2; scene.add(m); fogLayers.push(m);
}

// ---------- 降水（GPU 粒子） ----------
const BOX = 170, HT = 140;
function precipGeo(n, line) {
  const g = new THREE.BufferGeometry(), seed = new Float32Array(n * (line ? 2 : 1) * 4), pos = new Float32Array(n * (line ? 2 : 1) * 3);
  for (let i = 0; i < n; i++) {
    const s = [Math.random() * BOX, Math.random() * HT, Math.random() * BOX, i / n];
    if (line) { seed.set([...s], i * 8); seed.set([...s], i * 8 + 4); pos.set([0, 0, 0, 0, 1, 0], i * 6); }
    else seed.set(s, i * 4);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  return g;
}
const pU = { t: { value: 0 }, wind: { value: new THREE.Vector2() }, ctr: { value: new THREE.Vector3() }, amt: { value: 0 }, top: { value: 120 }, ground: { value: 0 }, col: { value: new THREE.Color() } };
const PRE = `uniform float t; uniform vec2 wind; uniform vec3 ctr; uniform float amt; uniform float top; uniform float ground; attribute vec4 seed;`;
const place = (spd) => `float span = max(10.0, top - ground);
  float y = ground + mod(seed.y / ${HT.toFixed(1)} * span - t * ${spd}, span);
  float fall = (top - y) / ${spd};
  vec2 xz = mod(seed.xz + wind * (t + fall * 0.0) - ctr.xz + ${(BOX / 2).toFixed(1)} + 1000.0 * ${BOX.toFixed(1)}, ${BOX.toFixed(1)}) - ${(BOX / 2).toFixed(1)} + ctr.xz;`;
const rain = new THREE.LineSegments(precipGeo(9000, true), new THREE.ShaderMaterial({
  uniforms: pU, transparent: true, depthWrite: false,
  vertexShader: `${PRE} varying float vA;
  void main(){ ${place('55.0')}
    vec3 vel = normalize(vec3(wind.x, -55.0, wind.y));
    vec3 p = vec3(xz.x, y, xz.y) - vel * position.y * 2.6;
    vA = seed.w < amt ? 1.0 : 0.0;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
  fragmentShader: 'uniform vec3 col; varying float vA; void main(){ if (vA < 0.5) discard; gl_FragColor = vec4(col, 0.42); }',
}));
rain.frustumCulled = false; scene.add(rain);
const snow = new THREE.Points(precipGeo(6000, false), new THREE.ShaderMaterial({
  uniforms: pU, transparent: true, depthWrite: false,
  vertexShader: `${PRE} varying float vA;
  void main(){ ${place('4.5')}
    xz += vec2(sin(t * 1.3 + seed.x), cos(t * 1.1 + seed.z)) * 0.8;
    vA = seed.w < amt ? 1.0 : 0.0;
    vec4 mv = viewMatrix * vec4(xz.x, y, xz.y, 1.0);
    gl_PointSize = max(1.6, 700.0 / -mv.z); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: 'varying float vA; void main(){ if (vA < 0.5) discard; float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(1., 1., 1., .9 * smoothstep(.5, .2, d)); }',
}));
snow.frustumCulled = false; scene.add(snow);

// ---------- 閃電 ----------
const bolts = [];
function boltMesh(a, b) {
  const pts = [a.clone()], n = 16, d = b.clone().sub(a);
  for (let i = 1; i < n; i++) { const p = a.clone().addScaledVector(d, i / n); p.x += rnd(9); p.z += rnd(9); pts.push(p); }
  pts.push(b.clone());
  const segs = [pts];
  for (let k = 0; k < 3; k++) { const s = 3 + Math.floor(R() * 8), br = [pts[s].clone()]; let p = pts[s].clone(); for (let j = 0; j < 5; j++) { p = p.clone().add(new THREE.Vector3(rnd(10), -8 - R() * 6, rnd(10))); br.push(p); } segs.push(br); }
  const pos = [], cam = camera.position;
  for (const [si, s] of segs.entries()) for (let i = 0; i < s.length - 1; i++) {
    const p0 = s[i], p1 = s[i + 1], m = p0.clone().add(p1).multiplyScalar(.5);
    const side = new THREE.Vector3().crossVectors(p1.clone().sub(p0), cam.clone().sub(m)).normalize().multiplyScalar((si ? .6 : 1.3) * Math.max(1, m.distanceTo(cam) / 250));
    const v = [p0.clone().add(side), p0.clone().sub(side), p1.clone().add(side), p1.clone().sub(side)];
    for (const k of [0, 1, 2, 2, 1, 3]) pos.push(v[k].x, v[k].y, v[k].z);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xf0eaff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  m.frustumCulled = false; scene.add(m); return m;
}
let nextBolt = 3, thunderT = 0;
function strike() {
  // 在積雨雲下方找落點
  const cands = CL.filter(c => c.vis > .5 && c.tower > .3);
  const c = cands.length ? cands[Math.floor(R() * cands.length)] : CL[Math.floor(R() * NC)];
  const x = c.px + rnd(c.s * .5), z = c.pz + rnd(c.s * .5), gy = Math.max(.5, H(x, z));
  const top = new THREE.Vector3(x + rnd(10), vis.baseY + 4, z + rnd(10)), bot = new THREE.Vector3(x, gy, z);
  const m = boltMesh(top, bot); bolts.push({ m, t: 0 });
  boltLight.position.set(x, gy + 30, z); boltLight.intensity = 900;
  const dist = camera.position.distanceTo(bot) * 10;         // 公尺
  const fl = clamp(1.2 - dist / 5000, .15, .8);
  const f = $('flash'); f.style.transition = 'none'; f.style.opacity = fl; requestAnimationFrame(() => { f.style.transition = 'opacity .5s'; f.style.opacity = 0; });
  flashK = 1;
  audio.thunder(dist);
  thunderT = dist / 343;
  $('thunder').textContent = `⚡ 閃電距離 ${(dist / 1000).toFixed(1)} 公里 → ${thunderT.toFixed(1)} 秒後聽到雷聲`;
  $('thunder').classList.add('show'); thunderShow = thunderT + 2.5;
}
let flashK = 0, thunderShow = 0;

// ---------- 狀態 ----------
const S = { ...PRESETS['晴朗'], D: 225, hour: 10 };
const tgt = { ...S };
let play = true, presetName = '晴朗';
const vis = { cover: 0, thick: 0, rate: 0, storm: 0, fog: 0, typhoon: 0, wind: 0, baseY: 60, snowAcc: 0, wet: 0, snowY: 999, rb: 0 };
let W = weather(S);

// ---------- 介面 ----------
const SL = [
  ['T', '氣溫', -15, 40, .5, v => v.toFixed(1) + '°C'],
  ['RH', '相對濕度', 10, 100, 1, v => v.toFixed(0) + '%'],
  ['W', '風速', 0, 40, .5, v => v.toFixed(1) + ' m/s'],
  ['D', '風向（風從哪裡來）', 0, 355, 5, v => ['北', '東北', '東', '東南', '南', '西南', '西', '西北'][Math.round(v / 45) % 8] + '風'],
  ['P', '氣壓', 940, 1040, 1, v => v.toFixed(0) + ' hPa'],
  ['I', '大氣不穩定度', 0, 1, .01, v => (v * 100).toFixed(0) + '%'],
  ['hour', '時間', 0, 24, .1, v => `${String(Math.floor(v) % 24).padStart(2, '0')}:${String(Math.floor(v % 1 * 60)).padStart(2, '0')}`],
];
const slEls = {};
for (const [k, name, mn, mx, st, fmt] of SL) {
  const d = document.createElement('div'); d.className = 'sl';
  d.innerHTML = `<label>${name}<span></span></label><input type="range" min="${mn}" max="${mx}" step="${st}">`;
  const inp = d.querySelector('input'), out = d.querySelector('span');
  inp.addEventListener('input', () => { S[k] = tgt[k] = +inp.value; if (k === 'hour') play = false, syncPlay(); presetName = ''; syncPresets(); });
  slEls[k] = { inp, out, fmt };
  $('sliders').appendChild(d);
}
function syncSliders() { for (const k in slEls) { const e = slEls[k]; if (document.activeElement !== e.inp) e.inp.value = S[k]; e.out.textContent = e.fmt(S[k]); } }
for (const name of Object.keys(PRESETS)) {
  const b = document.createElement('button'); b.textContent = name;
  b.onclick = () => { Object.assign(tgt, PRESETS[name]); presetName = name; syncPresets(); };
  $('presets').appendChild(b);
}
function syncPresets() { [...$('presets').children].forEach(b => b.classList.toggle('on', b.textContent === presetName)); }
syncPresets();
const RD = [['td', '露點'], ['base', '雲底高度'], ['cover', '雲量'], ['rate', '降水'], ['wind', '風力', true], ['frz', '0°C 高度（雪線）'], ['ty', '颱風 / 雷擊']];
for (const [k, n, wide] of RD) { const d = document.createElement('div'); d.className = 'rd' + (wide ? ' wide' : ''); d.innerHTML = `<small>${n}</small><b id="r_${k}"></b>`; $('reads').appendChild(d); }
function syncReads() {
  const w = W;
  $('r_td').textContent = w.Td.toFixed(1) + '°C';
  $('r_base').textContent = w.cover > .05 ? Math.round(w.base) + ' m' : '—';
  $('r_cover').textContent = Math.round(w.cover * 100) + '%';
  $('r_rate').textContent = w.rate > .05 ? `${w.rate.toFixed(1)} mm/h ${w.kind}` : '0';
  const [bf, bn] = beaufort(w.wind);
  $('r_wind').textContent = `${w.wind.toFixed(1)} m/s · 蒲福 ${bf} 級（${bn}）`;
  $('r_frz').textContent = S.T <= 0 ? '地面已低於 0°C' : Math.round(w.freeze) + ' m';
  $('r_ty').textContent = w.typhoon > .05 ? typhoonClass(w.wind) : w.thunder > .1 ? `雷擊 ${Math.round(w.thunder * 100)}%` : '—';
}
const syncPlay = () => { $('bPlay').textContent = play ? '⏸' : '▶'; $('bPlay').classList.toggle('on', play); };
$('bPlay').onclick = () => { play = !play; syncPlay(); };
syncPlay();
$('bPanel').onclick = () => { $('panel').classList.toggle('hide'); $('bPanel').classList.toggle('on', !$('panel').classList.contains('hide')); };
$('bPanel').classList.add('on');
if (innerWidth < innerHeight && innerWidth < 600) { $('panel').classList.add('hide'); $('bPanel').classList.remove('on'); }
const audio = new WAudio();
let sndOn = false;
$('bSnd').onclick = () => { audio.init(); sndOn = !sndOn; audio.setOn(sndOn); $('bSnd').textContent = sndOn ? '🔊' : '🔇'; };
// 全螢幕
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
if (standalone) $('bFull').hidden = true;
$('bFull').onclick = async () => {
  if (fsEl()) { try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { } return; }
  const de = document.documentElement;
  try { if (de.requestFullscreen) await de.requestFullscreen({ navigationUI: 'hide' }); else if (de.webkitRequestFullscreen) de.webkitRequestFullscreen(); else alert('iPhone 請用「分享 → 加入主畫面」開啟全螢幕'); } catch { }
};
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 68 : 55; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
$('loading').hidden = true; $('bStart').hidden = false;
$('bStart').onclick = () => { $('ovStart').hidden = true; audio.init(); sndOn = true; audio.setOn(true); $('bSnd').textContent = '🔊'; };

// ---------- 主迴圈 ----------
const clock = new THREE.Clock();
let t = 0, uiT = 0;
const C = (h) => new THREE.Color(h);
const SKY = { dayT: C(0x4c97df), dayB: C(0xcfe7f7), ovT: C(0x7d8794), ovB: C(0xaeb5bd), stT: C(0x3a414d), stB: C(0x5d6570), nightT: C(0x040915), nightB: C(0x162544), duskT: C(0x34508f), duskB: C(0xffa46a) };
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, clock.getDelta()); t += dt;
  // 預設值平滑過渡
  for (const k of ['T', 'RH', 'W', 'D', 'P', 'I']) S[k] = lerp(S[k], tgt[k], Math.min(1, dt * 1.6));
  if (play) S.hour = (S.hour + dt / 5) % 24;
  W = weather(S);
  const k = Math.min(1, dt * .6);
  for (const key of ['cover', 'thick', 'rate', 'storm', 'fog', 'typhoon', 'wind']) vis[key] = lerp(vis[key], W[key], key === 'wind' ? Math.min(1, dt * 1.5) : k);
  vis.baseY = lerp(vis.baseY, clamp(W.base / 10, 14, 170), k);
  // 太陽
  const ang = (S.hour - 6) / 12 * Math.PI;
  const sd = new THREE.Vector3(Math.cos(ang), Math.sin(ang) * .9, Math.sin(ang) * .45 + .15).normalize();
  const day = sstep(-.08, .2, sd.y), dusk = sstep(.35, 0, Math.abs(sd.y)) * sstep(-.15, .05, sd.y);
  const ov = clamp(vis.cover * .8 + vis.thick * .3), dark = clamp(vis.storm * .6 + vis.typhoon * .5 + vis.rate / 60);
  // 天空顏色
  const top = SKY.dayT.clone().lerp(SKY.ovT, ov).lerp(SKY.stT, dark), bot = SKY.dayB.clone().lerp(SKY.ovB, ov).lerp(SKY.stB, dark);
  top.lerp(SKY.duskT, dusk * (1 - ov)); bot.lerp(SKY.duskB, dusk * (1 - ov) * .8);
  top.lerp(SKY.nightT, 1 - day); bot.lerp(SKY.nightB, 1 - day);
  flashK = Math.max(0, flashK - dt * 5);
  top.lerp(C(0xc8c0ff), flashK * .6); bot.lerp(C(0xe0d8ff), flashK * .6);
  skyU.top.value.copy(top); skyU.bot.value.copy(bot); skyU.sunDir.value.copy(sd); skyU.sunK.value = day * (1 - ov * .9);
  sky.position.copy(camera.position); stars.position.copy(camera.position);
  stars.material.opacity = (1 - day) * (1 - ov);
  moon.position.copy(camera.position).addScaledVector(sd, -2400); moon.material.opacity = (1 - day) * (1 - ov * .9);
  // 光
  sun.position.copy(controls.target).addScaledVector(sd.y > 0 ? sd : sd.clone().negate(), 600); sun.target.position.copy(controls.target);
  sun.color.set(sd.y > 0 ? 0xfff2dc : 0xa8b8ff).lerp(C(0xffa060), dusk);
  sun.intensity = (sd.y > 0 ? 2.6 * day : .35) * (1 - ov * .78);
  hemi.intensity = (.25 + .95 * day) * (1 - dark * .4) + flashK * 2.5;
  hemi.color.copy(bot).lerp(C(0xffffff), .3);
  boltLight.intensity = Math.max(0, boltLight.intensity - dt * 5000);
  winMat.emissive.setRGB(1, .75, .4).multiplyScalar(clamp(1 - day * 1.2 + dark * .5));
  window.__lamp.material.emissive.setRGB(1, .9, .6).multiplyScalar(clamp(1 - day + dark));
  // 霧
  const fogC = bot.clone().lerp(C(0xdfe6ec).multiplyScalar(.3 + .7 * day), clamp(vis.fog));
  scene.fog.color.copy(fogC);
  scene.fog.density = .0009 + vis.fog * .0018 + Math.min(vis.rate, 40) * .000012 + vis.cover * .0002;
  // 貼地的霧層：從空中看，山頂會露出霧面
  fogLayers.forEach((L, i) => { L.material.opacity = vis.fog * (.26 - i * .015); L.material.color.copy(fogC); L.visible = vis.fog > .02; });
  // 風
  const toA = (S.D + 180) * Math.PI / 180, wv = new THREE.Vector2(Math.sin(toA), -Math.cos(toA));
  let windV = wv.clone().multiplyScalar(vis.wind);
  // 颱風眼移動與環流
  eye.x -= dt * 2.2; if (eye.x < -300) eye.x = 300;
  if (vis.typhoon > .05) {
    const dx = controls.target.x - eye.x, dz = controls.target.z - eye.z, dd = Math.hypot(dx, dz) + 1;
    const circ = new THREE.Vector2(dz / dd, -dx / dd);   // 北半球逆時針
    windV = windV.lerp(circ.multiplyScalar(vis.wind), vis.typhoon);
  }
  U.uTime.value = t; if (windV.lengthSq() > 1e-6) U.uWind.value.copy(windV).normalize().multiplyScalar(Math.min(vis.wind, 45) / 45 * 1.3); else U.uWind.value.set(0, 0);
  waveU.uAmp.value = .25 + vis.wind * .06 + vis.typhoon * 1.2;
  // 雲
  const drift = new THREE.Vector2(windV.x, windV.y).multiplyScalar(.35 + .02 * vis.wind);
  const cloudCol = C(0xffffff).lerp(C(0xb4bcc6), clamp(vis.thick - .3)).lerp(C(0x8c949e), clamp(vis.storm + vis.typhoon * .7));
  cloudMat.color.copy(cloudCol); cloudMat.emissive.copy(bot).multiplyScalar(.45 * (.3 + .7 * day)).add(new THREE.Color(flashK * .7, flashK * .65, flashK * .9));
  let n = 0;
  const ty = vis.typhoon, spin = t * .12;
  for (const c of CL) {
    c.x += drift.x * dt; c.z += drift.y * dt;
    if (c.x > DOM) c.x -= DOM * 2; if (c.x < -DOM) c.x += DOM * 2; if (c.z > DOM) c.z -= DOM * 2; if (c.z < -DOM) c.z += DOM * 2;
    let px = c.x, pz = c.z;
    if (ty > .02) {
      const r = 22 + c.sp * 230, a = c.arm * 2.094 + c.sp * 5.2 + spin;
      px = lerp(px, eye.x + Math.cos(a) * r, ty); pz = lerp(pz, eye.z + Math.sin(a) * r, ty);
    }
    c.px = px; c.pz = pz;
    const want = clamp((vis.cover - c.k) * 5 + (ty > .02 ? ty : 0));
    c.vis = lerp(c.vis ?? 0, want, Math.min(1, dt * .8));
    const tower = clamp((vis.storm - c.k2 * .8) * 3); c.tower = tower;
    const thick = (6 + vis.thick * 20) + tower * 70;
    for (const b of c.blobs) {
      const sc = c.s * b.s * c.vis * (1 + tower * .7);
      const anvil = tower * sstep(.65, 1, b.y) * 1.6;
      _p.set(px + b.x * c.s * (1 + anvil), vis.baseY + 3 + b.y * thick, pz + b.z * c.s * (1 + anvil));
      _s.set(sc * 1.25 * (1 + anvil), sc * (.5 + vis.thick * .22 + tower * .25) * (1 - anvil * .45), sc * 1.1 * (1 + anvil));
      _m.compose(_p, _q.identity(), _s.lengthSq() < 1e-4 ? _s.set(0, 0, 0) : _s);
      clouds.setMatrixAt(n++, _m);
    }
  }
  clouds.instanceMatrix.needsUpdate = true;
  // 降水
  const camT = controls.target;
  pU.t.value = t; pU.wind.value.copy(windV); pU.ctr.value.set(camT.x, 0, camT.z);
  const gH = Math.max(0, H(camT.x, camT.z));
  pU.ground.value = gH - 5; pU.top.value = Math.max(gH + 20, vis.baseY);
  const amt = clamp(vis.rate / 30);
  // 雪線（場景單位）：氣溫每升高 100 單位（1 公里）下降 6.5°C
  vis.snowY = S.T <= 0 ? -20 : S.T / 6.5 * 100;
  const snowHere = gH + 10 > vis.snowY, sleet = !snowHere && gH + 10 > vis.snowY - 15;
  rain.material.uniforms.amt.value = snowHere ? 0 : amt * (sleet ? .5 : 1);
  pU.col.value.set(0xb9c8d8).multiplyScalar(.4 + .6 * day);
  snow.visible = snowHere || sleet; rain.visible = !snowHere;
  // 雪與雨共用 uniforms，雪量透過 amt 控制
  if (snowHere) pU.amt.value = amt; else if (sleet) pU.amt.value = amt * .5; else pU.amt.value = amt;
  // 積雪與地面濕度
  const precip = vis.rate > .3;
  if (precip && vis.snowY < MAXH) vis.snowAcc = Math.min(1, vis.snowAcc + dt * (.03 + vis.rate * .004));
  else if (!precip) vis.snowAcc = Math.max(0, vis.snowAcc - dt * .004 * Math.max(.2, S.T));
  if (S.T > 8 && precip) vis.snowAcc = Math.max(0, vis.snowAcc - dt * .02);
  if (precip && !snowHere) vis.wet = Math.min(1, vis.wet + dt * .15 * Math.min(1, vis.rate / 5));
  else vis.wet = Math.max(0, vis.wet - dt * .012 * (1 + vis.wind / 10) * (.4 + day));
  U.uSnow.value = vis.snowAcc; U.uSnowY.value = vis.snowY; U.uWet.value = vis.wet;
  // 閃電
  const th = vis.storm > .1 ? vis.storm : (vis.typhoon > .3 ? .3 : 0);
  if (th > .1) { nextBolt -= dt; if (nextBolt <= 0) { strike(); nextBolt = (2 + R() * 6) / (.3 + th); } } else nextBolt = 1.5;
  for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i]; b.t += dt; b.m.material.opacity = (b.t < .08 || (b.t > .12 && b.t < .18) ? 1 : .2) * Math.max(0, 1 - b.t / .35); if (b.t > .35) { scene.remove(b.m); b.m.geometry.dispose(); b.m.material.dispose(); bolts.splice(i, 1); } }
  if (thunderShow > 0) { thunderShow -= dt; if (thunderShow <= 0) $('thunder').classList.remove('show'); }
  // 彩虹：太陽在背後、仰角低於 42°、正在下小雨
  const rbWant = day > .5 && sd.y < Math.sin(42 * Math.PI / 180) && vis.rate > .2 && vis.rate < 14 && vis.cover < .93 && vis.storm < .3 && vis.typhoon < .05 && !snowHere ? 1 : 0;
  vis.rb = lerp(vis.rb, rbWant, Math.min(1, dt * .4));
  rainbow.visible = vis.rb > .02;
  if (rainbow.visible) {
    const anti = sd.clone().negate(), D = 1600;
    rainbow.position.copy(camera.position).addScaledVector(anti, D);
    rainbow.scale.setScalar(D * Math.tan(42 * Math.PI / 180) / .95);
    rainbow.lookAt(camera.position); rainbow.material.uniforms.a.value = vis.rb;
  }
  // 音效與介面
  audio.set(snowHere ? 0 : vis.rate, snowHere, vis.wind, day > .5, vis.cover < .5 && vis.rate < .1);
  controls.update();
  uiT -= dt;
  if (uiT <= 0) {
    uiT = .3; syncSliders(); syncReads();
    const [ico, name, why] = describe(S, W, day < .5);
    $('stIco').textContent = ico; $('stName').textContent = name; $('stWhy').textContent = why;
  }
  renderer.render(scene, camera);
}
frame();
window.__wx = { S, tgt, vis, W: () => W, camera, controls, strike };
