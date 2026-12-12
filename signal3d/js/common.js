import * as THREE from 'three';

export const UP_COL = new THREE.Color('#22f3ff');
export const DN_COL = new THREE.Color('#ffb23d');
export const MOBILE = matchMedia('(max-width: 900px)').matches || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
export const Q = MOBILE ? 0.55 : 1; // 粒子數量縮放

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const toV = (p) => (p.isVector3 ? p.clone() : V(...p));

// 平滑曲線軌道
export function curve(pts, closed = false, tension = 0.5) {
  const c = new THREE.CatmullRomCurve3(pts.map(toV), closed, 'centripetal', tension);
  c.arcLengthDivisions = 1500;
  return c;
}
// 直角走線（轉角圓滑），適合電路
export function routed(pts, r = 1) {
  const P = pts.map(toV);
  const path = new THREE.CurvePath();
  let prev = P[0].clone();
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1];
    const d1 = b.clone().sub(a), d2 = c.clone().sub(b);
    const rr = Math.min(r, d1.length() * 0.45, d2.length() * 0.45);
    const p1 = b.clone().addScaledVector(d1.normalize(), -rr);
    const p2 = b.clone().addScaledVector(d2.normalize(), rr);
    if (prev.distanceTo(p1) > 1e-6) path.add(new THREE.LineCurve3(prev, p1));
    path.add(new THREE.QuadraticBezierCurve3(p1, b.clone(), p2));
    prev = p2;
  }
  path.add(new THREE.LineCurve3(prev, P[P.length - 1].clone()));
  path.arcLengthDivisions = 1500;
  return path;
}

export function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = opts.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...opts.repeat); }
  t.userData.canvas = c;
  t.userData.g = g;
  return t;
}

let _glow;
export function glowTex() {
  if (_glow) return _glow;
  _glow = canvasTex(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.12, 'rgba(255,255,255,.8)');
    r.addColorStop(0.35, 'rgba(255,255,255,.22)');
    r.addColorStop(0.7, 'rgba(255,255,255,.04)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
  return _glow;
}
export function glowSprite(color, size, opacity = 1, hdr = 1) {
  const m = new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(color).multiplyScalar(hdr), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  const s = new THREE.Sprite(m);
  s.scale.setScalar(size);
  return s;
}

// 場景中的文字標籤（永遠面向鏡頭）
export function label(text, opts = {}) {
  const fs = 56, pad = 24;
  const lines = String(text).split('\n');
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const font = `900 ${fs}px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif`;
  g.font = font;
  const tw = Math.max(...lines.map((l) => g.measureText(l).width));
  c.width = Math.ceil(tw + pad * 2);
  c.height = Math.ceil(lines.length * fs * 1.25 + pad * 1.2);
  g.font = font;
  const col = opts.color || '#e8f4ff';
  if (opts.box !== false) {
    g.fillStyle = opts.bg || 'rgba(4,8,20,.72)';
    g.strokeStyle = opts.border || col;
    g.lineWidth = 4;
    g.beginPath(); g.roundRect(3, 3, c.width - 6, c.height - 6, 22); g.fill(); g.stroke();
  }
  g.fillStyle = col;
  g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, pad, pad * 0.6 + fs * 0.66 + i * fs * 1.25));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const world = !!opts.world;
  const m = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: opts.depthTest ?? false, opacity: opts.opacity ?? 1, sizeAttenuation: world });
  m.color.setScalar(opts.bright ?? 1);
  const s = new THREE.Sprite(m);
  const per = world ? (opts.size || 1) : 0.056 * (opts.px || 1);
  const h = per * (lines.length > 1 ? 0.62 * lines.length + 0.2 : 1);
  s.scale.set((h * c.width) / c.height, h, 1);
  if (opts.anchorBottom) s.center.set(0.5, 0);
  s.renderOrder = 10;
  s.userData.baseScale = s.scale.clone();
  return s;
}

export function std(color, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.6, metalness: o.m ?? 0.1, transparent: o.t != null, opacity: o.t ?? 1, side: o.side ?? THREE.FrontSide, flatShading: !!o.flat, depthWrite: o.dw ?? true });
  if (o.e != null) { m.emissive = new THREE.Color(o.e); m.emissiveIntensity = o.ei ?? 1; }
  if (o.map) m.map = o.map;
  if (o.emap) m.emissiveMap = o.emap;
  return m;
}
export function basic(color, o = {}) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: o.t != null, opacity: o.t ?? 1, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: o.dw ?? !o.add, side: o.side ?? THREE.FrontSide, wireframe: !!o.wire });
  if (o.hdr) m.color.multiplyScalar(o.hdr);
  if (o.map) m.map = o.map;
  return m;
}
export function box(w, h, d, mat, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (parent) parent.add(m);
  return m;
}
export function tube(c, r, mat, seg = 200, radial = 10, parent) {
  const m = new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, radial, false), mat);
  if (parent) parent.add(m);
  return m;
}

// 實例化方塊 list: {x,y,z,sx,sy,sz,ry,c}
export function instBoxes(list, mat, parent, geo) {
  const m = new THREE.InstancedMesh(geo || new THREE.BoxGeometry(1, 1, 1), mat, list.length);
  const o = new THREE.Object3D();
  list.forEach((b, i) => {
    o.position.set(b.x, b.y, b.z);
    o.rotation.set(b.rx || 0, b.ry || 0, b.rz || 0);
    o.scale.set(b.sx ?? 1, b.sy ?? 1, b.sz ?? 1);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    if (b.c) m.setColorAt(i, b.c instanceof THREE.Color ? b.c : new THREE.Color(b.c));
  });
  m.instanceMatrix.needsUpdate = true;
  if (m.instanceColor) m.instanceColor.needsUpdate = true;
  if (parent) parent.add(m);
  return m;
}

// 發光點雲
export function points(positions, color, size, o = {}) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  if (o.colors) g.setAttribute('color', new THREE.Float32BufferAttribute(o.colors, 3));
  const m = new THREE.PointsMaterial({ color, size, map: glowTex(), transparent: true, opacity: o.opacity ?? 1, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: o.atten ?? true, vertexColors: !!o.colors });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  return p;
}
export function dust(n, spread, color, size, center = [0, 0, 0], seed = 3, opacity = 0.7) {
  const r = rng(seed), pos = [];
  for (let i = 0; i < n; i++) pos.push(center[0] + (r() - 0.5) * spread[0], center[1] + (r() - 0.5) * spread[1], center[2] + (r() - 0.5) * spread[2]);
  return points(pos, color, size, { opacity });
}

// 邊緣發光（菲涅耳）外殼
export function fresnelMat(color, power = 2.5, k = 1, side = THREE.FrontSide) {
  return new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color) }, p: { value: power }, k: { value: k } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 c; uniform float p,k; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),p); gl_FragColor = vec4(c*f*k, 1.); }',
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side,
  });
}

// ======================= 訊號本體 =======================
export class Signal {
  constructor() {
    this.group = new THREE.Group();
    this.color = UP_COL.clone();
    this.core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), basic(0xffffff, { hdr: 4 }));
    this.halo = glowSprite(this.color, 2.4, 1, 1.7);
    this.halo2 = glowSprite(this.color, 6, 0.22, 1);
    this.light = new THREE.PointLight(this.color, 0, 0, 2);
    this.group.add(this.core, this.halo, this.halo2, this.light);
    this.N = 56;
    this.trailPos = new Float32Array(this.N * 3);
    this.trailCol = new Float32Array(this.N * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.trailPos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.trailCol, 3));
    this.trail = new THREE.Points(g, new THREE.PointsMaterial({ size: 1, map: glowTex(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.trail.frustumCulled = false;
    this.hist = [];
    this.size = 1;
    this.fade = 1;
  }
  attach(scene, size, lightK = 1) {
    scene.add(this.group);
    scene.add(this.trail);
    this.size = size;
    this.group.scale.setScalar(size);
    this.trail.material.size = size * 1.5;
    this.light.intensity = 14 * size * size * lightK;
    this.hist = [];
  }
  setColor(c) {
    this.color.copy(c);
    this.halo.material.color.copy(c).multiplyScalar(1.7);
    this.halo2.material.color.copy(c).multiplyScalar(1);
    this.light.color.copy(c);
  }
  update(pos, time) {
    this.group.position.copy(pos);
    const pul = 1 + 0.14 * Math.sin(time * 11);
    this.halo.scale.setScalar(2.4 * pul);
    this.group.visible = this.fade > 0.01;
    this.halo.material.opacity = this.fade;
    this.halo2.material.opacity = 0.22 * this.fade;
    this.core.visible = this.fade > 0.3;
    const last = this.hist[0];
    if (!last || last.distanceToSquared(pos) > this.size * this.size * 0.0025) this.hist.unshift(pos.clone());
    if (this.hist.length > this.N) this.hist.length = this.N;
    for (let i = 0; i < this.N; i++) {
      const p = this.hist[Math.min(i, this.hist.length - 1)] || pos;
      this.trailPos[i * 3] = p.x; this.trailPos[i * 3 + 1] = p.y; this.trailPos[i * 3 + 2] = p.z;
      const f = Math.pow(1 - i / this.N, 1.5) * 1.1 * this.fade;
      this.trailCol[i * 3] = this.color.r * f; this.trailCol[i * 3 + 1] = this.color.g * f; this.trailCol[i * 3 + 2] = this.color.b * f;
    }
    this.trail.geometry.attributes.position.needsUpdate = true;
    this.trail.geometry.attributes.color.needsUpdate = true;
  }
}

// 讓標籤依條件淡入淡出
export function popLabel(s, show, dt, rate = 5) {
  const m = s.material;
  m.opacity += ((show ? 1 : 0) - m.opacity) * (1 - Math.exp(-dt * rate));
  s.visible = m.opacity > 0.02;
  const k = 0.7 + 0.3 * m.opacity;
  s.scale.copy(s.userData.baseScale).multiplyScalar(k);
}
