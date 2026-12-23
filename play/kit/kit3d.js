// 3D 小遊戲共用：渲染器、燈光、常用形狀
import * as THREE from "three";
export { THREE };
export function stage(cv, { bg = 0x88bbee, fog, sun = 0xfff1d6, sunI = 2.4, hemi = [0xdff1ff, 0x6b5a48, 1.3], fov = 55, shadow = 14, sunPos = [6, 12, 5], far = 400 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = !!shadow; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = new THREE.Scene(); s.background = new THREE.Color(bg); if (fog) s.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  const cam = new THREE.PerspectiveCamera(fov, 1, .1, far);
  const h = new THREE.HemisphereLight(...hemi); s.add(h);
  const d = new THREE.DirectionalLight(sun, sunI); d.position.set(...sunPos);
  if (shadow) { d.castShadow = true; d.shadow.mapSize.set(1024, 1024); Object.assign(d.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: .5, far: 70 }); d.shadow.bias = -.0008; d.shadow.normalBias = .03; }
  s.add(d, d.target);
  /** 直向時拉大垂直視角，保住水平範圍 */
  const resize = (w, hh, g, hfov) => { r.setPixelRatio(g.dpr); r.setSize(w, hh, false); cam.aspect = w / hh; const base = fov * Math.PI / 180; if (hfov) { const need = 2 * Math.atan(Math.tan(hfov * Math.PI / 360) / cam.aspect); cam.fov = Math.min(100, Math.max(base, need) * 180 / Math.PI); } cam.updateProjectionMatrix(); };
  return { r, s, cam, sun: d, hemi: h, resize, render: () => r.render(s, cam) };
}
const mats = new Map();
export function mat(color, o = {}) { const k = color + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: .7, ...o })); return mats.get(k); }
export function mesh(geo, m, x = 0, y = 0, z = 0, sh = true) { const e = new THREE.Mesh(geo, typeof m === "object" ? m : mat(m)); e.position.set(x, y, z); e.castShadow = sh; e.receiveShadow = sh; return e; }
export const box = (w, h, d, m, x, y, z, sh) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
export const ball = (r, m, x, y, z, sh) => mesh(new THREE.SphereGeometry(r, 24, 16), m, x, y, z, sh);
export const cyl = (a, b, h, m, x, y, z, seg = 20) => mesh(new THREE.CylinderGeometry(a, b, h, seg), m, x, y, z);
export function canvasTex(w, h, fn, rep) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
export function skyDome(topC, midC, botC, R = 300) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(topC) }, b: { value: new THREE.Color(midC) }, c: { value: new THREE.Color(botC) } }, vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 p;uniform vec3 a,b,c;void main(){float h=p.y;vec3 k=h>0.?mix(b,a,pow(clamp(h*1.6,0.,1.),.7)):mix(b,c,clamp(-h*6.,0.,1.));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}" });
  return new THREE.Mesh(new THREE.SphereGeometry(R, 32, 16), m);
}
/** 3D 粒子（共用一個 Points） */
export class Sparks {
  constructor(scene, n = 300, size = .25) { this.n = n; this.i = 0; this.d = Array.from({ length: n }, () => ({ l: 0 })); this.pos = new Float32Array(n * 3).fill(-999); this.col = new Float32Array(n * 3); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(this.col, 3)); this.o = new THREE.Points(g, new THREE.PointsMaterial({ size, vertexColors: true, transparent: true, depthWrite: false, map: canvasTex(32, 32, (c) => { const q = c.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, "#fff"); q.addColorStop(.5, "rgba(255,255,255,.8)"); q.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = q; c.fillRect(0, 0, 32, 32); }) })); this.o.frustumCulled = false; scene.add(this.o); this.c = new THREE.Color(); }
  add(x, y, z, vx, vy, vz, color, life = .6, g = 6) { const i = this.i = (this.i + 1) % this.n; Object.assign(this.d[i], { x, y, z, vx, vy, vz, l: life, g }); this.c.set(color).toArray(this.col, i * 3); this.o.geometry.attributes.color.needsUpdate = true; }
  burst(x, y, z, color, n = 20, sp = 4, life = .7, g = 6) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, b = Math.random() * 2 - 1, s = sp * (.3 + Math.random() * .7), q = Math.sqrt(1 - b * b); this.add(x, y, z, Math.cos(a) * q * s, b * s + sp * .4, Math.sin(a) * q * s, Array.isArray(color) ? color[Math.floor(Math.random() * color.length)] : color, life * (.6 + Math.random() * .4), g); } }
  update(dt) { for (let i = 0; i < this.n; i++) { const p = this.d[i]; if (p.l <= 0) continue; p.l -= dt; if (p.l <= 0) { this.pos[i * 3 + 1] = -999; continue; } p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; this.pos[i * 3] = p.x; this.pos[i * 3 + 1] = p.y; this.pos[i * 3 + 2] = p.z; } this.o.geometry.attributes.position.needsUpdate = true; }
}
/** 螢幕座標 → 射線 */
const rc = new THREE.Raycaster(), v2 = new THREE.Vector2();
export function ray(cam, x, y) { v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); rc.setFromCamera(v2, cam); return rc; }
export function dispose(o) { o.traverse((m) => { m.geometry?.dispose(); }); o.removeFromParent(); }
/** 疊在 3D 畫面上的 2D 畫布（不吃觸控）。每格呼叫一次，拿到清空過的 ctx */
export function overlay(g) { const c = document.createElement("canvas"); c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none"; g.cv.after(c); const x = c.getContext("2d"); return () => { const W = Math.round(g.w * g.dpr), H = Math.round(g.h * g.dpr); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } x.setTransform(g.dpr, 0, 0, g.dpr, 0, 0); x.clearRect(0, 0, g.w, g.h); return x; }; }
/** 世界座標 → 螢幕座標 */
export const toScreen = (cam, g, p) => { const v = p.clone().project(cam); return [(v.x + 1) / 2 * g.w, (1 - v.y) / 2 * g.h, v.z]; };
