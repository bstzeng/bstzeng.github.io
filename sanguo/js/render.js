// 棋盤三國：3D 立體棋盤（three.js）
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { figureCanvas, portraitURL } from './sprites.js';
import { DIRS } from './logic.js';

export const STEP = 0.45;
const BASE = -1.35;

const PAL = {
  grass:  { top: '#8fc46c', road: '#cdb98c', deep: '#7d6c48', forest: '#78ad58', side: '#8d6b48', sideTop: '#6f9a4f', stair: '#b9ab8a' },
  castle: { top: '#93bf6d', road: '#c2baa9', deep: '#7d6c48', forest: '#7aac58', side: '#9b9184', sideTop: '#8a8172', stair: '#b0a796', wall: true },
  desert: { top: '#ebcf96', road: '#dcb97c', deep: '#dfb36e', forest: '#c9b77a', side: '#c49364', sideTop: '#d8b07a', stair: '#d2b382' },
  river:  { top: '#9fce7c', road: '#cdb68c', deep: '#8c7a58', forest: '#86b864', side: '#8a6c4c', sideTop: '#7ca55c', stair: '#bba886' },
  snow:   { top: '#f3f6fa', road: '#dde5ee', deep: '#d9e4f2', forest: '#e8eef5', side: '#a6cde8', sideTop: '#f6f9fc', stair: '#e2e9f0', ice: true },
};

function rand(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }

const texCache = new Map();
function topTexture(color, kind) {
  const k = color + kind;
  if (texCache.has(k)) return texCache.get(k);
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, 64, 64);
  const r = rand(color.length * 7 + kind.length);
  for (let i = 0; i < 140; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.08)';
    const s = 1 + r() * 3; g.fillRect(r() * 64, r() * 64, s, s);
  }
  if (kind === 'road' || kind === 'stair') {
    g.strokeStyle = 'rgba(60,50,40,.25)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, 32); g.lineTo(64, 32); g.moveTo(32, 0); g.lineTo(32, 32); g.moveTo(16, 32); g.lineTo(16, 64); g.moveTo(48, 32); g.lineTo(48, 64); g.stroke();
  }
  if (kind === 'deep') {
    for (let i = 0; i < 10; i++) { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(r() * 64, r() * 64, 6 + r() * 6, 3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(0,0,0,.06)'; g.beginPath(); g.ellipse(r() * 64, r() * 64, 6, 2, 0, 0, Math.PI * 2); g.fill(); }
  }
  if (kind === 'wood') {
    g.strokeStyle = 'rgba(50,30,15,.45)'; g.lineWidth = 2;
    for (let y = 0; y <= 64; y += 13) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y); g.stroke(); }
  }
  // 格線
  g.strokeStyle = 'rgba(40,40,30,.22)'; g.lineWidth = 2; g.strokeRect(1, 1, 62, 62);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  texCache.set(k, t);
  return t;
}
function sideTexture(pal) {
  const k = 'side' + pal.side;
  if (texCache.has(k)) return texCache.get(k);
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, pal.side); gr.addColorStop(1, shadeHex(pal.side, -0.35));
  g.fillStyle = gr; g.fillRect(0, 0, 64, 128);
  const r = rand(5);
  if (pal.ice) {
    for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(30,80,130,.18)'; g.fillRect(r() * 64, r() * 128, 2 + r() * 4, 20 + r() * 60); }
  } else if (pal.wall) {
    g.strokeStyle = 'rgba(40,35,30,.35)'; g.lineWidth = 2;
    for (let y = 0; y < 128; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y); g.stroke(); for (let x = (y / 16) % 2 ? 0 : 16; x < 64; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 16); g.stroke(); } }
  } else {
    for (let i = 0; i < 18; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.1)'; g.fillRect(0, r() * 128, 64, 1 + r() * 3); }
    for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.ellipse(r() * 64, r() * 128, 3 + r() * 5, 2 + r() * 3, 0, 0, 7); g.fill(); }
  }
  // 頂部草皮/雪帽
  g.fillStyle = pal.sideTop; g.fillRect(0, 0, 64, 10);
  for (let x = 0; x < 64; x += 6) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x + 3, 14 + r() * 6); g.lineTo(x + 6, 10); g.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(k, t);
  return t;
}
function shadeHex(hex, f) {
  const c = new THREE.Color(hex);
  if (f < 0) c.multiplyScalar(1 + f); else c.lerp(new THREE.Color('#fff'), f);
  return '#' + c.getHexString();
}

function hlTexture(color) {
  const k = 'hl' + color;
  if (texCache.has(k)) return texCache.get(k);
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = color; g.globalAlpha = 0.45; g.fillRect(4, 4, 56, 56);
  g.globalAlpha = 1; g.strokeStyle = color; g.lineWidth = 5; g.strokeRect(5, 5, 54, 54);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; g.strokeRect(9, 9, 46, 46);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(k, t); return t;
}

const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export class Board {
  constructor(canvas, overlay) {
    this.canvas = canvas; this.overlay = overlay;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.12, screenSpacePanning: false, minDistance: 6, maxDistance: 34, minPolarAngle: 0.3, maxPolarAngle: 1.15, rotateSpeed: 0.6 });
    this.controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    this.raycaster = new THREE.Raycaster();
    this.anims = [];
    this.bursts = [];
    this.root = null;
    this.units = new Map();
    this.labels = new Map();
    this.pops = [];
    this.closeUpOn = true;
    const hemi = new THREE.HemisphereLight('#ffffff', '#8a8070', 1.6);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight('#fff6e8', 2.2);
    sun.position.set(-8, 14, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.02;
    this.sun = sun;
    this.scene.add(sun, sun.target);
    this.clock = new THREE.Clock();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.renderer.setAnimationLoop(() => this.frame());
  }

  resize() {
    const r = this.canvas.parentElement.getBoundingClientRect();
    this.renderer.setSize(r.width, r.height, false);
    this.camera.aspect = r.width / Math.max(1, r.height);
    this.camera.updateProjectionMatrix();
  }

  // ---------- 地圖 ----------
  wpos(x, y, e = 0) { return new THREE.Vector3(x - this.W / 2 + 0.5, e * STEP, y - this.H / 2 + 0.5); }

  build(st) {
    this.clear();
    this.st = st;
    const L = st.level;
    this.W = st.W; this.H = st.H; this.theme = L.theme;
    const pal = PAL[L.theme];
    this.pal = pal;
    const root = new THREE.Group();
    this.root = root; this.scene.add(root);
    this.tileMeshes = [];
    const sideMat = new THREE.MeshStandardMaterial({ map: sideTexture(pal), roughness: 0.95 });
    const bottomMat = new THREE.MeshStandardMaterial({ color: shadeHex(pal.side, -0.5) });
    const topMats = {};
    const topMat = (kind, color) => topMats[kind] || (topMats[kind] = new THREE.MeshStandardMaterial({ map: topTexture(color, kind), roughness: 0.9 }));
    this.waterTiles = [];
    for (let y = 0; y < st.H; y++) for (let x = 0; x < st.W; x++) {
      const t = st.tiles[y][x];
      const water = t.t === 'w' || (t.t === 'b');
      const topY = water ? -0.42 : t.h * STEP;
      const h = topY - BASE;
      let kind = 'top', col = pal.top;
      if (t.t === 'r' || t.t === 'h' || t.t === 'x') { kind = 'road'; col = pal.road; }
      if (t.t === 's') { kind = 'deep'; col = pal.deep; }
      if (t.t === 't') { kind = 'forest'; col = pal.forest; }
      if (t.t === '^') { kind = 'stair'; col = pal.stair; }
      if (water) { kind = 'bed'; col = '#5d7f86'; }
      const geo = new THREE.BoxGeometry(1, h, 1);
      const mats = [sideMat, sideMat, topMat(kind, col), bottomMat, sideMat, sideMat];
      const m = new THREE.Mesh(geo, mats);
      m.position.copy(this.wpos(x, y)); m.position.y = BASE + h / 2;
      m.receiveShadow = true; m.castShadow = !water;
      m.userData = { x, y };
      root.add(m); this.tileMeshes.push(m);
      if (water) this.waterTiles.push([x, y]);
      if (t.t === '^') this.addStairs(t, pal);
      if (t.t === 'b') this.addDeck(st, t);
      if (t.t === 't') this.addTree(x, y, t.h, 2);
      if (t.t === 'h') this.addTent(x, y, t.h);
      if (t.t === 'x') this.addMerlon(x, y, t.h, true);
      if (pal.wall && t.h === 2 && t.t === 'r') this.addMerlon(x, y, t.h, false);
      if (t.t === 'E') this.addMarker(x, y, t.h, '#4fd1ff', '撤');
      if (t.t === 'F') this.addMarker(x, y, t.h, '#ffd24a', '據');
    }
    // 水面
    if (this.waterTiles.length) {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#4d9ccc'; g.fillRect(0, 0, 128, 128);
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2;
      for (let i = 0; i < 14; i++) { const y = (i * 37) % 128, x = (i * 53) % 128; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 20, y); g.stroke(); }
      const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace;
      this.waterTex = tex;
      const wm = new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity: 0.82, roughness: 0.2, metalness: 0.1 });
      for (const [x, y] of this.waterTiles) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(1, 0.32, 1), wm);
        p.position.copy(this.wpos(x, y)); p.position.y = -0.26;
        p.userData = { x, y };
        root.add(p); this.tileMeshes.push(p);
      }
    }
    for (const d of L.decor || []) {
      const h = st.tiles[d.y][d.x].h;
      if (d.type === 'flag') this.addFlag(d.x, d.y, h);
      if (d.type === 'rock') this.addRock(d.x, d.y, h);
    }
    // 裝飾：地圖邊緣外的小樹
    this.objMeshes = new Map();
    for (const o of st.objects) this.addObject(o);
    this.chestMeshes = [];
    st.chests.forEach((c, i) => this.addChest(c, i));
    // 陰影範圍
    const R = Math.max(this.W, this.H) * 0.75;
    Object.assign(this.sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 50 });
    this.sun.shadow.camera.updateProjectionMatrix();
    // 地面陰影盤
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(this.W + 8, this.H + 8), new THREE.ShadowMaterial({ opacity: 0.18 }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = BASE - 0.01; sh.receiveShadow = true; root.add(sh);
    // 高亮與游標
    this.hlGroup = new THREE.Group(); root.add(this.hlGroup);
    this.cursor = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.98), new THREE.MeshBasicMaterial({ map: hlTexture('#ffe14a'), transparent: true, depthWrite: false }));
    this.cursor.rotation.x = -Math.PI / 2; this.cursor.visible = false; root.add(this.cursor);
    this.setupWeather(L.theme);
    this.resetCamera();
  }

  clear() {
    if (this.root) { this.scene.remove(this.root); this.root.traverse(o => { o.geometry?.dispose?.(); }); }
    for (const l of this.labels.values()) l.el.remove();
    for (const p of this.pops) p.el.remove();
    this.labels.clear(); this.units.clear(); this.pops = []; this.anims = []; this.bursts = [];
    if (this.weather) { this.scene.remove(this.weather.pts); this.weather = null; }
    this.root = null;
  }

  resetCamera() {
    this.controls.target.set(0, 0.3, 0.3);
    const r = 0.5 * Math.hypot(this.W, this.H) + 0.6;
    const vf = THREE.MathUtils.degToRad(this.camera.fov);
    const hf = 2 * Math.atan(Math.tan(vf / 2) * this.camera.aspect);
    const dist = THREE.MathUtils.clamp(r / Math.tan(Math.min(vf, hf) / 2) * 0.82, 8, 34);
    const az = -Math.PI / 4 * 0.6, pol = 0.92;
    this.camera.position.set(Math.sin(az) * Math.sin(pol) * dist, Math.cos(pol) * dist, Math.cos(az) * Math.sin(pol) * dist);
    this.controls.update();
  }

  addStairs(t, pal) {
    const [dx, dy] = t.stairDir || [0, -1];
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ map: topTexture(pal.stair, 'stair'), roughness: 0.9 });
    const n = 4;
    for (let i = 0; i < n; i++) {
      const h = STEP * (i + 1) / n;
      const depth = 1 / n;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, h, depth), mat);
      b.position.set(0, h / 2, -0.5 + depth * (i + 0.5));
      b.castShadow = b.receiveShadow = true;
      g.add(b);
    }
    // 讓階梯朝向高處（本地 -z → +z 上升，最高階在 +z）
    g.rotation.y = Math.atan2(dx, dy);
    g.position.copy(this.wpos(t.x, t.y, t.h));
    this.root.add(g);
  }

  addDeck(st, t) {
    const river = st.level.theme === 'river';
    const g = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ map: topTexture('#a8794a', 'wood'), roughness: 0.85 });
    const dark = new THREE.MeshStandardMaterial({ color: '#5b3a22', roughness: 0.9 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1, 0.14, 1), [dark, dark, wood, dark, dark, dark]);
    deck.position.y = -0.07; deck.castShadow = deck.receiveShadow = true; g.add(deck);
    if (river) {
      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.36, 1.02), dark);
      hull.position.y = -0.3; g.add(hull);
      const w = (x, y) => st.tiles[y]?.[x]?.t === 'b';
      // 船舷
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (w(t.x + dx, t.y + dy)) continue;
        const rail = new THREE.Mesh(new THREE.BoxGeometry(dx ? 0.08 : 1, 0.18, dy ? 0.08 : 1), dark);
        rail.position.set(dx * 0.47, 0.06, dy * 0.47); rail.castShadow = true; g.add(rail);
      }
      // 鐵索
      if (w(t.x + 1, t.y) && ((t.x * 3 + t.y) % 2 === 0)) {
        const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4), new THREE.MeshStandardMaterial({ color: '#333', metalness: 0.6 }));
        ch.rotation.z = Math.PI / 2; ch.position.set(0.5, 0.02, 0.25); g.add(ch);
      }
      if ((t.x + t.y) % 3 === 0) { // 帆
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.6), dark);
        mast.position.set(-0.32, 0.8, -0.32); mast.castShadow = true; g.add(mast);
        const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshStandardMaterial({ color: '#e8dcc0', side: THREE.DoubleSide }));
        sail.position.set(-0.32, 1.05, -0.32); sail.rotation.y = Math.PI / 4; sail.castShadow = true; g.add(sail);
      }
    } else {
      for (const s of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(1, 0.08, 0.06), dark);
        rail.position.set(0, 0.28, s * 0.46); g.add(rail);
        for (const px of [-0.45, 0.45]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.07), dark); p.position.set(px, 0.12, s * 0.46); p.castShadow = true; g.add(p); }
      }
    }
    g.position.copy(this.wpos(t.x, t.y, 0));
    this.root.add(g);
  }

  addTree(x, y, h, n = 1) {
    const snow = this.theme === 'snow', desert = this.theme === 'desert';
    const r = rand(x * 31 + y * 17);
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group();
      const s = 0.65 + r() * 0.35;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.3), new THREE.MeshStandardMaterial({ color: '#6b4a2e' }));
      trunk.position.y = 0.15; g.add(trunk);
      if (desert) {
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: '#8a9a5a', flatShading: true }));
        b.position.y = 0.38; b.scale.y = 0.8; g.add(b);
      } else {
        const green = new THREE.MeshStandardMaterial({ color: snow ? '#3f6b55' : (this.theme === 'river' ? '#4f9a58' : '#3f8a4a'), flatShading: true });
        const white = new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true });
        for (let k = 0; k < 3; k++) {
          const c = new THREE.Mesh(new THREE.ConeGeometry(0.34 - k * 0.08, 0.42, 7), green);
          c.position.y = 0.38 + k * 0.24; g.add(c);
          if (snow) { const w = new THREE.Mesh(new THREE.ConeGeometry(0.22 - k * 0.06, 0.18, 7), white); w.position.y = 0.52 + k * 0.24; g.add(w); }
        }
      }
      g.traverse(o => { if (o.isMesh) o.castShadow = true; });
      g.scale.setScalar(s);
      const p = this.wpos(x, y, h);
      g.position.set(p.x + (n > 1 ? (i ? 0.2 : -0.22) : 0) + (r() - 0.5) * 0.1, p.y, p.z + (n > 1 ? (i ? -0.22 : 0.18) : 0));
      this.root.add(g);
    }
  }

  addTent(x, y, h) {
    const g = new THREE.Group();
    const col = this.st.level.faction === 'yellow' ? '#e8c84a' : (this.theme === 'river' && y < 3 ? '#3b5c94' : '#e9e2d0');
    const tent = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.8, 4), new THREE.MeshStandardMaterial({ color: col, flatShading: true }));
    tent.rotation.y = Math.PI / 4; tent.position.y = 0.4; tent.castShadow = true; g.add(tent);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.3), new THREE.MeshBasicMaterial({ color: '#3a2a1a' }));
    door.position.set(0, 0.15, 0.39); g.add(door);
    g.position.copy(this.wpos(x, y, h)); this.root.add(g);
  }

  addMerlon(x, y, h, big) {
    const mat = new THREE.MeshStandardMaterial({ map: sideTexture(this.pal), roughness: 0.95 });
    if (big) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.6, 0.96), mat);
      b.position.copy(this.wpos(x, y, h)); b.position.y += 0.3; b.castShadow = true; this.root.add(b);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.4, 4), new THREE.MeshStandardMaterial({ color: '#5a4a3a', flatShading: true }));
      roof.rotation.y = Math.PI / 4; roof.position.copy(b.position); roof.position.y += 0.5; roof.castShadow = true; this.root.add(roof);
      return;
    }
    for (const dx of [-0.3, 0.3]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.14), mat);
      const p = this.wpos(x, y, h); b.position.set(p.x + dx, p.y + 0.11, p.z + 0.42); b.castShadow = true; this.root.add(b);
    }
  }

  addMarker(x, y, h, color, txt) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.44, 32), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.copy(this.wpos(x, y, h)); ring.position.y += 0.02;
    ring.userData.pulse = true; this.root.add(ring);
    if (txt === '據') { this.addFlag(x, y, h, '#e8c033', 1.4); }
    else {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'); g.fillStyle = color; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = 'bold 36px "Noto Sans TC", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 32, 34);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
      s.scale.set(0.4, 0.4, 1); s.position.copy(this.wpos(x, y, h)); s.position.y += 1.4; s.userData.bob = true; this.root.add(s);
    }
  }

  addFlag(x, y, h, color = '#c8362e', tall = 1) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.1 * tall), new THREE.MeshStandardMaterial({ color: '#4a3020' }));
    pole.position.y = 0.55 * tall; pole.castShadow = true; g.add(pole);
    const geo = new THREE.PlaneGeometry(0.4 * tall, 0.3 * tall, 6, 1);
    const flag = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide }));
    flag.position.set(0.2 * tall, 0.92 * tall, 0); flag.castShadow = true; flag.userData.wave = geo.attributes.position.array.slice();
    g.add(flag);
    const p = this.wpos(x, y, h); g.position.set(p.x - 0.32, p.y, p.z - 0.32);
    this.root.add(g);
    (this.flags ||= []).push(flag);
  }

  addRock(x, y, h) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), new THREE.MeshStandardMaterial({ color: this.theme === 'snow' ? '#9aa8b8' : '#8a8478', flatShading: true }));
    const p = this.wpos(x, y, h); m.position.set(p.x + 0.25, p.y + 0.1, p.z + 0.2); m.castShadow = true; this.root.add(m);
  }

  addObject(o) {
    const g = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: '#7a5232', roughness: 0.9 });
    if (o.type === 'fence') {
      for (const s of [-0.28, 0.28]) {
        for (const r of [0.7, -0.7]) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9), wood);
          st.position.set(s, 0.28, 0); st.rotation.set(0, 0, r); g.add(st);
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12), new THREE.MeshStandardMaterial({ color: '#ddd' }));
          tip.position.set(s + Math.sin(-r) * 0.45, 0.28 + Math.cos(r) * 0.45, 0); tip.rotation.z = r; g.add(tip);
        }
      }
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9), wood); bar.rotation.z = Math.PI / 2; bar.position.y = 0.28; g.add(bar);
    } else if (o.type === 'crate') {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.5), new THREE.MeshStandardMaterial({ map: topTexture('#a87a48', 'wood') }));
      b.position.y = 0.21; g.add(b);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.34), new THREE.MeshStandardMaterial({ map: topTexture('#a87a48', 'wood') }));
      b2.position.set(0.2, 0.15, 0.25); g.add(b2);
    } else if (o.type === 'jar') {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshStandardMaterial({ color: '#8a5a3a' }));
      m.scale.y = 1.2; m.position.y = 0.26; g.add(m);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.1), new THREE.MeshStandardMaterial({ color: '#c8362e' })); lid.position.y = 0.52; g.add(lid);
    } else if (o.type === 'gate') {
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.95, 0.3), new THREE.MeshStandardMaterial({ map: topTexture('#7a4a2a', 'wood') }));
      door.position.set(0, 0.48, 0.3); g.add(door);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.04), new THREE.MeshStandardMaterial({ color: '#d8b040', metalness: 0.6 })); n.position.set(-0.3 + i * 0.3, 0.2 + j * 0.3, 0.46); g.add(n); }
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 0.9), new THREE.MeshStandardMaterial({ map: sideTexture(this.pal) }));
      lintel.position.set(0, 1.2, 0); g.add(lintel);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.45, 4), new THREE.MeshStandardMaterial({ color: '#4a3a2e', flatShading: true }));
      roof.rotation.y = Math.PI / 4; roof.position.y = 1.65; g.add(roof);
    }
    g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    g.position.copy(this.wpos(o.x, o.y, this.st.tiles[o.y][o.x].h));
    g.userData = { x: o.x, y: o.y, obj: o };
    this.root.add(g); this.objMeshes.set(o.oid, g);
    this.addLabel('o' + o.oid, { name: o.name, team: 'object', hp: o.hp, maxHp: o.maxHp }, g, o.type === 'gate' ? 1.0 : 0.85);
  }

  async destroyObject(o) {
    const g = this.objMeshes.get(o.oid);
    this.removeLabel('o' + o.oid);
    if (!g) return;
    this.burst(g.position.clone().add(new THREE.Vector3(0, 0.3, 0)), { n: 40, color: '#8a6a4a', speed: 2.2, life: 0.8, size: 0.12, gravity: -5 });
    await this.anim(350, t => { g.scale.setScalar(1 - t); g.rotation.y = t * 2; });
    this.root.remove(g); this.objMeshes.delete(o.oid);
  }

  addChest(c, i) {
    if (c.taken) return;
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.26, 0.3), new THREE.MeshStandardMaterial({ color: '#b8312f' }));
    b.position.y = 0.13; g.add(b);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.4, 12, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#d84a3a' }));
    lid.rotation.z = Math.PI / 2; lid.position.y = 0.26; g.add(lid);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.32), new THREE.MeshStandardMaterial({ color: '#e8c35a', metalness: 0.5 })); band.position.y = 0.2; g.add(band);
    g.traverse(m => { if (m.isMesh) m.castShadow = true; });
    g.position.copy(this.wpos(c.x, c.y, this.st.tiles[c.y][c.x].h));
    g.userData.bobSmall = true;
    this.root.add(g); this.chestMeshes[i] = g;
  }
  async openChest(i) {
    const g = this.chestMeshes[i]; if (!g) return;
    this.burst(g.position.clone().add(new THREE.Vector3(0, 0.4, 0)), { n: 30, color: '#ffe27a', speed: 1.6, life: 0.9, size: 0.1, gravity: 1, additive: true });
    await this.anim(400, t => { g.position.y += 0.01; g.scale.setScalar(1 - t * 0.9); });
    this.root.remove(g);
  }

  // ---------- 單位 ----------
  addUnit(u) {
    const g = new THREE.Group();
    const texR = new THREE.CanvasTexture(figureCanvas({ ...u.look, cls: u.cls }));
    const texL = new THREE.CanvasTexture(figureCanvas({ ...u.look, cls: u.cls }, true));
    for (const t of [texR, texL]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; }
    const mat = new THREE.SpriteMaterial({ map: texR, transparent: true, alphaTest: 0.1 });
    const sp = new THREE.Sprite(mat);
    const sc = u.look.horse ? 1.32 : 1.2;
    sp.scale.set(sc * 0.8, sc, 1); sp.center.set(0.5, 0.02);
    sp.userData.uid = u.uid;
    g.add(sp);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.25, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.015; g.add(shadow);
    const teamCol = u.team === 'enemy' ? '#e0483a' : (u.isEscort ? '#e889b8' : '#3fbf5f');
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.33, 0.4, 28), new THREE.MeshBasicMaterial({ color: teamCol, transparent: true, opacity: 0.9, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; g.add(ring);
    const arrowShape = new THREE.Shape(); arrowShape.moveTo(0, 0.56); arrowShape.lineTo(0.14, 0.38); arrowShape.lineTo(-0.14, 0.38); arrowShape.closePath();
    const arrow = new THREE.Mesh(new THREE.ShapeGeometry(arrowShape), new THREE.MeshBasicMaterial({ color: teamCol, depthWrite: false, transparent: true }));
    arrow.rotation.x = -Math.PI / 2; const ag = new THREE.Group(); ag.add(arrow); ag.position.y = 0.025; g.add(ag);
    this.root.add(g);
    const rec = { u, g, sp, mat, texR, texL, ag, ring, mirror: false, flash: 0 };
    this.units.set(u.uid, rec);
    this.placeUnit(u);
    this.addLabel(u.uid, u, g, u.look.horse ? 1.4 : 1.3);
  }

  unitY(x, y) {
    const t = this.st.tiles[y]?.[x];
    if (!t || t.t === 'b' || t.t === 'w') return 0;
    return (t.h + (t.t === '^' ? 0.5 : 0)) * STEP;
  }

  placeUnit(u) {
    const r = this.units.get(u.uid); if (!r) return;
    const p = this.wpos(u.x, u.y); p.y = this.unitY(u.x, u.y);
    r.g.position.copy(p);
    this.setFacing(u);
  }

  setFacing(u) {
    const r = this.units.get(u.uid); if (!r) return;
    const [dx, dy] = DIRS[u.facing];
    r.ag.rotation.y = Math.atan2(-dx, -dy);
  }

  setActed(u, acted) {
    const r = this.units.get(u.uid); if (!r) return;
    r.mat.color.set(acted ? '#8a8a8a' : '#ffffff');
  }

  async moveAlong(u, path) {
    const r = this.units.get(u.uid); if (!r || path.length < 2) return;
    for (let i = 1; i < path.length; i++) {
      const [x0, y0] = path[i - 1], [x1, y1] = path[i];
      const a = this.wpos(x0, y0); a.y = this.unitY(x0, y0);
      const b = this.wpos(x1, y1); b.y = this.unitY(x1, y1);
      u.facing = x1 > x0 ? 'E' : x1 < x0 ? 'W' : y1 > y0 ? 'S' : 'N';
      this.setFacing(u);
      await this.anim(150, t => {
        r.g.position.lerpVectors(a, b, t);
        r.g.position.y = a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * 0.12;
      }, true);
    }
  }

  async lunge(u, tx, ty, dist = 0.35) {
    const r = this.units.get(u.uid); if (!r) return;
    const a = r.g.position.clone();
    const b = this.wpos(tx, ty); b.y = this.unitY(tx, ty);
    const d = b.sub(a).setY(0).normalize().multiplyScalar(dist);
    await this.anim(130, t => r.g.position.copy(a).addScaledVector(d, t));
    await this.anim(170, t => r.g.position.copy(a).addScaledVector(d, 1 - t));
  }

  hurt(u) {
    const r = this.units.get(u.uid) ; if (!r) return;
    r.flash = 1;
    const base = r.g.position.clone();
    return this.anim(260, t => { r.g.position.x = base.x + Math.sin(t * 40) * 0.05 * (1 - t); });
  }

  async kill(u) {
    const r = this.units.get(u.uid); if (!r) return;
    this.removeLabel(u.uid);
    this.burst(r.g.position.clone().add(new THREE.Vector3(0, 0.5, 0)), { n: 30, color: '#ffffff', speed: 1.2, life: 0.8, size: 0.1, gravity: 1.5 });
    await this.anim(500, t => { r.mat.opacity = 1 - t; r.g.position.y += 0.004; r.ring.material.opacity = 1 - t; });
    this.root.remove(r.g); this.units.delete(u.uid);
  }

  // ---------- 標籤（頭像 + 血條） ----------
  addLabel(id, u, obj, hgt) {
    const el = document.createElement('div');
    el.className = 'ulabel ' + (u.team === 'enemy' ? 'enemy' : u.team === 'object' ? 'object' : 'player') + (u.boss ? ' boss' : '');
    if (u.team !== 'object') {
      const dia = document.createElement('span'); dia.className = 'dia';
      const img = document.createElement('img'); img.src = portraitURL(u.look, u.team === 'enemy' ? 'enemy' : 'player', 64); img.alt = '';
      dia.appendChild(img); el.appendChild(dia);
    }
    const bar = document.createElement('div'); bar.className = 'bar'; const fill = document.createElement('i'); bar.appendChild(fill); el.appendChild(bar);
    this.overlay.appendChild(el);
    const rec = { el, fill, obj, hgt, u };
    this.labels.set(id, rec);
    this.updateLabel(id);
  }
  updateLabel(id) {
    const l = this.labels.get(id); if (!l) return;
    const u = l.u.isObject ? l.u : l.u;
    l.fill.style.width = Math.max(0, 100 * u.hp / u.maxHp) + '%';
  }
  updateAllLabels(st) {
    for (const u of st.units) if (this.labels.has(u.uid)) { this.labels.get(u.uid).u = u; this.updateLabel(u.uid); }
    for (const o of st.objects) if (this.labels.has('o' + o.oid)) { const l = this.labels.get('o' + o.oid); l.u = o; this.updateLabel('o' + o.oid); }
  }
  removeLabel(id) { const l = this.labels.get(id); if (l) { l.el.remove(); this.labels.delete(id); } }

  // 浮動文字
  pop(x, y, text, cls = 'dmg', h = 1.2) {
    const el = document.createElement('div'); el.className = 'pop ' + cls; el.textContent = text;
    this.overlay.appendChild(el);
    const p = this.wpos(x, y); p.y = this.unitY(x, y) + h;
    this.pops.push({ el, p, t0: performance.now() });
  }

  // ---------- 高亮 ----------
  setHighlights(list) {
    if (!this.hlGroup) return;
    for (const c of [...this.hlGroup.children]) this.hlGroup.remove(c);
    const mats = {};
    const geo = this.hlGeo || (this.hlGeo = new THREE.PlaneGeometry(0.96, 0.96));
    for (const h of list) {
      const m = mats[h.color] || (mats[h.color] = new THREE.MeshBasicMaterial({ map: hlTexture(h.color), transparent: true, depthWrite: false, opacity: h.alpha ?? 1 }));
      const mesh = new THREE.Mesh(geo, m);
      mesh.rotation.x = -Math.PI / 2;
      const t = this.st.tiles[h.y][h.x];
      const p = this.wpos(h.x, h.y);
      p.y = (t.t === 'w' || t.t === 'b' ? 0 : t.h * STEP + (t.t === '^' ? STEP * 0.55 : 0)) + 0.03;
      mesh.position.copy(p);
      mesh.renderOrder = 2;
      this.hlGroup.add(mesh);
    }
  }
  setCursor(x, y) {
    if (!this.cursor) return;
    if (x == null) { this.cursor.visible = false; return; }
    const t = this.st.tiles[y][x];
    const p = this.wpos(x, y); p.y = (t.t === 'w' || t.t === 'b' ? 0 : t.h * STEP + (t.t === '^' ? STEP * 0.55 : 0)) + 0.04;
    this.cursor.position.copy(p); this.cursor.visible = true;
  }

  // ---------- 點選 ----------
  pick(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    const v = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(v, this.camera);
    const sprites = [...this.units.values()].map(r => r.sp);
    const hs = this.raycaster.intersectObjects(sprites, false);
    for (const h of hs) {
      // 排除透明像素：以 uv 取樣
      const rec = [...this.units.values()].find(r => r.sp === h.object);
      if (rec && this.alphaAt(rec, h.uv)) return { x: rec.u.x, y: rec.u.y };
    }
    const objs = [...(this.objMeshes?.values() || [])];
    const ho = this.raycaster.intersectObjects(objs, true)[0];
    const ht = this.raycaster.intersectObjects(this.tileMeshes || [], false)[0];
    if (ho && (!ht || ho.distance < ht.distance)) { let o = ho.object; while (o && !o.userData.obj) o = o.parent; if (o) return { x: o.userData.x, y: o.userData.y }; }
    if (ht) return { x: ht.object.userData.x, y: ht.object.userData.y };
    return null;
  }
  alphaAt(rec, uv) {
    if (!uv) return true;
    const c = (rec.mirror ? rec.texL : rec.texR).image;
    const ctx = c.getContext('2d');
    const px = Math.floor(uv.x * c.width), py = Math.floor((1 - uv.y) * c.height);
    try { return ctx.getImageData(px, py, 1, 1).data[3] > 30; } catch { return true; }
  }

  // ---------- 鏡頭 ----------
  rotate(dir) {
    const c = this.controls, off = this.camera.position.clone().sub(c.target);
    const from = Math.atan2(off.x, off.z);
    const to = Math.round((from + dir * Math.PI / 2) / (Math.PI / 4)) * (Math.PI / 4);
    const r = Math.hypot(off.x, off.z), y = off.y;
    return this.anim(380, t => {
      const a = from + (to - from) * t;
      this.camera.position.set(c.target.x + Math.sin(a) * r, c.target.y + y, c.target.z + Math.cos(a) * r);
    });
  }
  zoom(f) {
    const c = this.controls, off = this.camera.position.clone().sub(c.target);
    const len = THREE.MathUtils.clamp(off.length() * f, c.minDistance, c.maxDistance);
    const start = off.clone(), end = off.clone().setLength(len);
    return this.anim(220, t => this.camera.position.copy(c.target).add(start.clone().lerp(end, t)));
  }
  focus(x, y, dur = 350) {
    const c = this.controls;
    const to = this.wpos(x, y); to.y = this.unitY(x, y) + 0.4;
    const from = c.target.clone(), off = this.camera.position.clone().sub(from);
    if (from.distanceTo(to) < 0.6) return Promise.resolve();
    return this.anim(dur, t => { c.target.lerpVectors(from, to, t); this.camera.position.copy(c.target).add(off); });
  }
  async closeUp(a, b, fn) {
    if (!this.closeUpOn) { await fn(); return; }
    const c = this.controls;
    const t0 = c.target.clone(), p0 = this.camera.position.clone();
    const pa = this.wpos(a.x, a.y); pa.y = this.unitY(a.x, a.y);
    const pb = this.wpos(b.x, b.y); pb.y = this.unitY(b.x, b.y);
    const mid = pa.clone().add(pb).multiplyScalar(0.5); mid.y += 0.55;
    const dir = p0.clone().sub(t0).normalize();
    const d = Math.max(4.2, pa.distanceTo(pb) * 1.6 + 3);
    const p1 = mid.clone().addScaledVector(dir, d);
    document.body.classList.add('cinema');
    await this.anim(380, t => { c.target.lerpVectors(t0, mid, t); this.camera.position.lerpVectors(p0, p1, t); });
    await fn();
    await this.wait(250);
    document.body.classList.remove('cinema');
    await this.anim(380, t => { c.target.lerpVectors(mid, t0, t); this.camera.position.lerpVectors(p1, p0, t); });
  }

  // ---------- 特效 ----------
  burst(pos, o) {
    const n = o.n || 30;
    const geo = new THREE.BufferGeometry();
    const P = new Float32Array(n * 3), V = [];
    for (let i = 0; i < n; i++) {
      P[i * 3] = pos.x + (Math.random() - 0.5) * (o.spread || 0.2);
      P[i * 3 + 1] = pos.y + (Math.random() - 0.5) * (o.spread || 0.2);
      P[i * 3 + 2] = pos.z + (Math.random() - 0.5) * (o.spread || 0.2);
      const a = Math.random() * Math.PI * 2, e = Math.random() * (o.up ?? 1);
      const s = (o.speed || 1) * (0.4 + Math.random() * 0.6);
      V.push(Math.cos(a) * s * (o.flat ?? 1), e * s + (o.rise || 0), Math.sin(a) * s * (o.flat ?? 1));
    }
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
    const mat = new THREE.PointsMaterial({ color: o.color, size: o.size || 0.1, transparent: true, depthWrite: false, blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending, map: this.dotTex() });
    const pts = new THREE.Points(geo, mat);
    this.scene.add(pts);
    this.bursts.push({ pts, V, life: o.life || 1, t: 0, g: o.gravity ?? -3, colors: o.colors });
  }
  dotTex() {
    if (this._dot) return this._dot;
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return (this._dot = new THREE.CanvasTexture(c));
  }
  tilePos(x, y, h = 0.4) { const p = this.wpos(x, y); p.y = this.unitY(x, y) + h; return p; }
  fx(kind, x, y) {
    const p = this.tilePos(x, y);
    if (kind === 'slash') this.burst(p, { n: 26, color: '#fff7d6', speed: 2.4, life: 0.4, size: 0.09, gravity: 0, additive: true });
    if (kind === 'crit') this.burst(p, { n: 60, color: '#ffd23a', speed: 3.2, life: 0.6, size: 0.12, gravity: 0, additive: true });
    if (kind === 'fire') {
      for (let i = 0; i < 3; i++) setTimeout(() => this.burst(this.tilePos(x, y, 0.15), { n: 45, color: i % 2 ? '#ff7a1a' : '#ffcc33', speed: 0.6, life: 1.1, size: 0.22, gravity: 2.5, rise: 0.8, spread: 0.7, additive: true }), i * 140);
      this.light(p, '#ff8a2a', 900);
    }
    if (kind === 'heal') this.burst(this.tilePos(x, y, 0.1), { n: 36, color: '#7dff9a', speed: 0.3, life: 1.1, size: 0.12, gravity: 1.8, spread: 0.7, additive: true });
    if (kind === 'buff') this.burst(this.tilePos(x, y, 0.1), { n: 36, color: '#ffd24a', speed: 0.3, life: 1.1, size: 0.12, gravity: 1.8, spread: 0.7, additive: true });
    if (kind === 'debuff') this.burst(this.tilePos(x, y, 0.6), { n: 30, color: '#a050ff', speed: 0.5, life: 1.0, size: 0.12, gravity: -1.2, spread: 0.5, additive: true });
    if (kind === 'shield') this.burst(this.tilePos(x, y, 0.1), { n: 36, color: '#6cc8ff', speed: 0.3, life: 1.1, size: 0.12, gravity: 1.8, spread: 0.7, additive: true });
    if (kind === 'dust') this.burst(this.tilePos(x, y, 0.1), { n: 40, color: '#b8a888', speed: 1.4, life: 0.8, size: 0.16, gravity: -0.5, flat: 1, up: 0.3 });
    if (kind === 'shock') this.burst(this.tilePos(x, y, 0.2), { n: 50, color: '#ff6a5a', speed: 3, life: 0.5, size: 0.1, gravity: 0, up: 0.1, additive: true });
  }
  light(p, color, ms) {
    const l = new THREE.PointLight(color, 6, 4); l.position.copy(p); this.scene.add(l);
    this.anim(ms, t => { l.intensity = 6 * (1 - t) * (0.7 + Math.random() * 0.3); }).then(() => this.scene.remove(l));
  }
  async projectile(from, to, kind = 'arrow') {
    const a = this.tilePos(from[0], from[1], 0.7), b = this.tilePos(to[0], to[1], 0.5);
    const m = kind === 'arrow'
      ? new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45), new THREE.MeshBasicMaterial({ color: '#3a2a1a' }))
      : new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: '#8a8478', flatShading: true }));
    this.scene.add(m);
    const d = a.distanceTo(b);
    const prev = a.clone();
    await this.anim(120 + d * 70, t => {
      const p = a.clone().lerp(b, t); p.y += Math.sin(t * Math.PI) * d * 0.25;
      m.position.copy(p);
      if (kind === 'arrow') { const dir = p.clone().sub(prev); if (dir.lengthSq() > 1e-6) m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); }
      prev.copy(p);
    });
    this.scene.remove(m);
  }
  async rockfall(x, y) {
    const b = this.tilePos(x, y, 0.2);
    const rocks = [];
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 + Math.random() * 0.08, 0), new THREE.MeshStandardMaterial({ color: '#7a746a', flatShading: true }));
      m.castShadow = true; this.scene.add(m); rocks.push([m, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, i * 0.15]);
    }
    await this.anim(520, t => {
      for (const [m, ox, oz, d] of rocks) { const k = Math.min(1, Math.max(0, (t - d) / (1 - d))); m.position.set(b.x + ox, b.y + 3 * (1 - k * k), b.z + oz); m.rotation.x += 0.2; }
    });
    for (const [m] of rocks) this.scene.remove(m);
    this.fx('dust', x, y);
    this.shake(260);
  }
  shake(ms) {
    const c = this.camera, p0 = c.position.clone();
    return this.anim(ms, t => { c.position.set(p0.x + (Math.random() - 0.5) * 0.12 * (1 - t), p0.y + (Math.random() - 0.5) * 0.12 * (1 - t), p0.z); });
  }

  // ---------- 天氣 ----------
  setupWeather(theme) {
    const conf = {
      snow:   { n: 700, color: '#ffffff', size: 0.07, vy: -0.5, sway: 0.25, additive: false },
      leaves: { n: 90,  color: '#b8d860', size: 0.08, vy: -0.25, sway: 0.6 },
      embers: { n: 140, color: '#ffa040', size: 0.06, vy: 0.3, sway: 0.3, additive: true },
      dust:   { n: 260, color: '#e8c890', size: 0.06, vy: -0.05, sway: 0.2, wind: 0.8 },
      mist:   { n: 160, color: '#ffffff', size: 0.5, vy: 0, sway: 0.1, wind: 0.15, opacity: 0.18 },
    }[({ grass: 'leaves', castle: 'embers', desert: 'dust', river: 'mist', snow: 'snow' })[theme]];
    if (!conf) return;
    const n = conf.n, P = new Float32Array(n * 3), S = new Float32Array(n);
    const W = this.W + 4, H = this.H + 4;
    for (let i = 0; i < n; i++) { P[i * 3] = (Math.random() - 0.5) * W; P[i * 3 + 1] = Math.random() * 7 - 0.5; P[i * 3 + 2] = (Math.random() - 0.5) * H; S[i] = Math.random() * 10; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
    const mat = new THREE.PointsMaterial({ color: conf.color, size: conf.size, transparent: true, opacity: conf.opacity ?? 0.9, depthWrite: false, map: this.dotTex(), blending: conf.additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const pts = new THREE.Points(geo, mat);
    this.scene.add(pts);
    this.weather = { pts, conf, S, W, H };
  }
  setWeatherOn(on) { if (this.weather) this.weather.pts.visible = on; }

  // ---------- 動畫 ----------
  anim(ms, fn, linear = false) {
    return new Promise(res => this.anims.push({ ms, fn, t0: performance.now(), res, linear }));
  }
  wait(ms) { return this.anim(ms, () => {}); }

  frame() {
    const dt = Math.min(0.05, this.clock.getDelta());
    const now = performance.now();
    const T = now / 1000;
    for (const a of [...this.anims]) {
      const t = Math.min(1, (now - a.t0) / a.ms);
      a.fn(a.linear ? t : ease(t));
      if (t >= 1) { this.anims.splice(this.anims.indexOf(a), 1); a.res(); }
    }
    this.controls.update();
    // 粒子
    for (const b of [...this.bursts]) {
      b.t += dt;
      const P = b.pts.geometry.attributes.position.array;
      for (let i = 0; i < b.V.length / 3; i++) {
        b.V[i * 3 + 1] += b.g * dt;
        P[i * 3] += b.V[i * 3] * dt; P[i * 3 + 1] += b.V[i * 3 + 1] * dt; P[i * 3 + 2] += b.V[i * 3 + 2] * dt;
      }
      b.pts.geometry.attributes.position.needsUpdate = true;
      b.pts.material.opacity = Math.max(0, 1 - b.t / b.life);
      if (b.t >= b.life) { this.scene.remove(b.pts); b.pts.geometry.dispose(); this.bursts.splice(this.bursts.indexOf(b), 1); }
    }
    if (this.weather) {
      const { pts, conf, S, W, H } = this.weather;
      const P = pts.geometry.attributes.position.array;
      for (let i = 0; i < S.length; i++) {
        P[i * 3 + 1] += conf.vy * dt;
        P[i * 3] += (Math.sin(T + S[i]) * conf.sway + (conf.wind || 0)) * dt;
        P[i * 3 + 2] += Math.cos(T * 0.7 + S[i]) * conf.sway * 0.5 * dt;
        if (P[i * 3 + 1] < -0.6) P[i * 3 + 1] = 6.5;
        if (P[i * 3 + 1] > 6.5) P[i * 3 + 1] = -0.5;
        if (P[i * 3] > W / 2) P[i * 3] = -W / 2;
      }
      pts.geometry.attributes.position.needsUpdate = true;
    }
    if (this.waterTex) { this.waterTex.offset.x = T * 0.03; this.waterTex.offset.y = Math.sin(T * 0.5) * 0.02; }
    if (this.root) this.root.traverse(o => {
      if (o.userData.pulse) { const s = 1 + Math.sin(T * 3) * 0.08; o.scale.set(s, s, s); }
      if (o.userData.bob) o.position.y += Math.sin(T * 3) * 0.002;
    });
    for (const f of this.flags || []) {
      const P = f.geometry.attributes.position.array, base = f.userData.wave;
      for (let i = 0; i < P.length; i += 3) P[i + 2] = base[i + 2] + Math.sin(T * 4 + base[i] * 10) * 0.04 * (base[i] + 0.2) * 2;
      f.geometry.attributes.position.needsUpdate = true;
    }
    if (this.cursor?.visible) this.cursor.material.opacity = 0.7 + Math.sin(T * 6) * 0.3;
    // 單位：鏡像、受擊閃爍
    const v = new THREE.Vector3(), w = new THREE.Vector3();
    for (const r of this.units.values()) {
      const [dx, dy] = DIRS[r.u.facing];
      v.copy(r.g.position).project(this.camera);
      w.copy(r.g.position).add(new THREE.Vector3(dx, 0, dy)).project(this.camera);
      const sx = w.x - v.x;
      if (Math.abs(sx) > 0.002) { const m = sx < 0; if (m !== r.mirror) { r.mirror = m; r.mat.map = m ? r.texL : r.texR; r.mat.needsUpdate = true; } }
      if (r.flash > 0) { r.flash = Math.max(0, r.flash - dt * 3); r.mat.color.setRGB(1, 1 - r.flash * 0.8, 1 - r.flash * 0.8); if (r.flash === 0) r.mat.color.set(r.u.acted && r.u.team === 'player' ? '#8a8a8a' : '#ffffff'); }
      r.ring.material.opacity = r.u.team === 'player' && !r.u.acted ? 0.65 + Math.sin(T * 4) * 0.3 : 0.6;
    }
    this.renderer.render(this.scene, this.camera);
    // DOM 標籤
    const rect = this.canvas.getBoundingClientRect();
    const toScreen = (p) => { v.copy(p).project(this.camera); return [(v.x + 1) / 2 * rect.width, (1 - v.y) / 2 * rect.height, v.z]; };
    for (const l of this.labels.values()) {
      const p = l.obj.position.clone(); p.y += l.hgt;
      const [x, y, z] = toScreen(p);
      l.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
      l.el.style.display = z > 1 ? 'none' : '';
    }
    for (const p of [...this.pops]) {
      const k = (now - p.t0) / 1100;
      if (k >= 1) { p.el.remove(); this.pops.splice(this.pops.indexOf(p), 1); continue; }
      const [x, y] = toScreen(p.p);
      p.el.style.transform = `translate(${x}px, ${y - k * 40}px) translate(-50%, -50%) scale(${k < 0.15 ? 0.6 + k / 0.15 * 0.6 : 1.2 - Math.min(0.2, k)})`;
      p.el.style.opacity = k > 0.75 ? (1 - k) / 0.25 : 1;
    }
    this.onFrame?.();
  }

  screenOf(x, y, h = 0.35) {
    const r = this.canvas.getBoundingClientRect();
    const v = this.wpos(x, y); v.y = this.unitY(x, y) + h;
    v.project(this.camera);
    return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height];
  }
}
