// 降落過場：站在星球表面看天空（預先設計的視角，用真實的角大小）
import * as THREE from 'three';
import { vsub, vlen, vdot, vnorm } from './astro.js';
import { makeCraftModel } from './models.js';
import { makeGlowTexture } from './textures.js';

function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) { let t = 0, a = 0.5, f = 1; for (let i = 0; i < 6; i++) { t += a * noise(x * f, y * f); a *= 0.5; f *= 2.1; } return t; }

export class Landing {
  constructor(renderer) {
    this.renderer = renderer;
    this.active = false;
    this.yaw = 0; this.pitch = 0.12;
  }

  // body：降落的星球；world：所有天體；texFor：取得天體貼圖的函式
  open(body, world, texFor) {
    const cfg = body.land;
    const base = body.type === 'craft' ? body.parentBody : body;
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 1e7);
    cam.position.set(0, 1.7, 0);
    this.scene = scene; this.cam = cam;
    const ground = new THREE.Color(cfg.ground);
    const hazy = cfg.sky !== 'space';
    const skyCol = hazy ? new THREE.Color(cfg.sky) : new THREE.Color(0, 0, 0);
    scene.background = skyCol.clone().multiplyScalar(hazy ? 0.85 : 1);
    if (hazy) scene.fog = new THREE.FogExp2(skyCol, 0.0006 + cfg.haze * 0.0025);

    // 太陽的真實角大小與方向
    const sun = base.system === 'sol' ? world.sun : base.sysRef.stars[0];
    const toSun = vsub(sun.pos, base.pos);
    const dSun = vlen(toSun);
    const sunAng = 2 * Math.atan(sun.R / dSun);
    const sunEl = 22 * Math.PI / 180, sunAz = 0.4;
    const sunDir = new THREE.Vector3(Math.cos(sunEl) * Math.sin(sunAz), Math.sin(sunEl), -Math.cos(sunEl) * Math.cos(sunAz));
    const light = new THREE.DirectionalLight(0xffffff, hazy ? 1.2 * (1 - cfg.haze * 0.6) : 2.6);
    light.position.copy(sunDir);
    scene.add(light);
    scene.add(new THREE.AmbientLight(hazy ? skyCol : 0x223344, hazy ? 0.9 : 0.12));
    if (hazy) scene.add(new THREE.HemisphereLight(skyCol, ground, 0.6));

    // 地形
    const size = 6000, seg = 220;
    const g = new THREE.PlaneGeometry(size, size, seg, seg);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const seed = (body.id.length * 13.7) % 50;
    const craters = [];
    if (!hazy) for (let k = 0; k < 70; k++) craters.push([(hash(k, seed) - 0.5) * size, (hash(seed, k) - 0.5) * size, 8 + Math.pow(hash(k, k + seed), 3) * 260]);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const r = Math.hypot(x, z);
      let h = (fbm(x / 900 + seed, z / 900) - 0.5) * 140 + (fbm(x / 60, z / 60 + seed) - 0.5) * 6;
      h *= Math.min(1, r / 400); // 站的地方比較平
      for (const [cx, cz, cr] of craters) {
        const d = Math.hypot(x - cx, z - cz) / cr;
        if (d < 1.3) h += d < 1 ? -cr * 0.18 * (1 - d * d) : cr * 0.12 * (1.3 - d) / 0.3;
      }
      pos.setY(i, h);
      const n = fbm(x / 40, z / 40);
      const c = ground.clone().multiplyScalar(0.7 + n * 0.6);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    const terrain = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }));
    scene.add(terrain);
    // 散落的石塊
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: ground.clone().multiplyScalar(0.8), roughness: 1, flatShading: true });
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, 260);
    const m4 = new THREE.Matrix4();
    for (let k = 0; k < 260; k++) {
      const a = hash(k, 3) * Math.PI * 2, r = 4 + Math.pow(hash(k, 7), 2) * 250;
      const s = 0.1 + Math.pow(hash(k, 9), 4) * 1.6;
      m4.compose(new THREE.Vector3(Math.cos(a) * r, -s * 0.3, Math.sin(a) * r), new THREE.Quaternion().setFromEuler(new THREE.Euler(hash(k, 1) * 3, hash(k, 2) * 3, 0)), new THREE.Vector3(s, s * 0.7, s));
      rocks.setMatrixAt(k, m4);
    }
    scene.add(rocks);

    // 天空：星星
    if (!hazy) {
      const n = 3000, sp = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) {
        const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        sp[k * 3] = s * Math.cos(t) * 5e6; sp[k * 3 + 1] = Math.abs(u) * 5e6; sp[k * 3 + 2] = s * Math.sin(t) * 5e6;
      }
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
      scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, color: 0xbfd4ff, transparent: true, opacity: 0.8 })));
    }

    // 太陽
    const glowTex = makeGlowTexture();
    const D = 4e6;
    const sunSize = Math.max(sunAng, 0.0015) * D;
    const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(sunSize / 2, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(...sun.rgb).lerp(new THREE.Color(1, 1, 1), 0.5), fog: false }));
    sunMesh.position.copy(sunDir).multiplyScalar(D);
    scene.add(sunMesh);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: hazy ? skyCol.clone().lerp(new THREE.Color(1, 1, 0.9), 0.5) : 0xfff4d6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: hazy ? 0.7 : 1 }));
    glow.scale.setScalar(Math.max(sunSize * (hazy ? 40 : 14), D * 0.08));
    glow.position.copy(sunMesh.position);
    scene.add(glow);
    if (hazy && cfg.haze > 0.8) sunMesh.visible = false;

    // 天空中的另一個天體（地球、木星、卡戎…）
    this.caption = cfg.note;
    const showId = cfg.show;
    if (showId && world.byId[showId]) {
      const sb = world.byId[showId];
      const toB = vsub(sb.pos, base.pos);
      const dB = vlen(toB);
      const ang = 2 * Math.atan(sb.R / dB);
      // 保留真實的「太陽—天體」夾角
      const theta = Math.acos(Math.max(-1, Math.min(1, vdot(vnorm(toB), vnorm(toSun)))));
      let el2 = 34 * Math.PI / 180;
      let cosDaz = (Math.cos(theta) - Math.sin(sunEl) * Math.sin(el2)) / (Math.cos(sunEl) * Math.cos(el2));
      if (cosDaz < -1) { el2 = 12 * Math.PI / 180; cosDaz = (Math.cos(theta) - Math.sin(sunEl) * Math.sin(el2)) / (Math.cos(sunEl) * Math.cos(el2)); }
      const daz = Math.acos(Math.max(-1, Math.min(1, cosDaz)));
      const az2 = sunAz + daz;
      const dir = new THREE.Vector3(Math.cos(el2) * Math.sin(az2), Math.sin(el2), -Math.cos(el2) * Math.cos(az2));
      const map = texFor(sb);
      const mat = new THREE.MeshStandardMaterial({ map, roughness: 1, metalness: 0, fog: false });
      if (sb.night) { mat.emissiveMap = texFor({ tex: 'earth_night' }); mat.emissive = new THREE.Color(0.25, 0.2, 0.12); }
      const R = Math.tan(ang / 2) * D;
      const m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 32), mat);
      m.position.copy(dir).multiplyScalar(D);
      m.rotation.set(0.4, 2.2, 0.1);
      scene.add(m);
      // 給天體一點自己的光（讓背光面不會全黑：好看優先）
      const fill = new THREE.PointLight(0xffffff, 0, 0);
      scene.add(fill);
      if (sb.rings) {
        const rg = new THREE.RingGeometry(R * sb.rings.inner / sb.R, R * sb.rings.outer / sb.R, 96);
        const rm = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0xd8c9a8, side: THREE.DoubleSide, transparent: true, opacity: 0.55, fog: false }));
        rm.position.copy(m.position); rm.rotation.x = 1.2; scene.add(rm);
      }
      this.yaw = -az2 + 0.25; this.pitch = el2 * 0.7;
      this.showName = sb.name;
      this.showAngDeg = ang * 180 / Math.PI;
    } else {
      this.yaw = -sunAz + 0.5; this.pitch = 0.15;
      this.showName = null;
    }
    this.sunAngDeg = sunAng * 180 / Math.PI;

    if (cfg.lander) {
      const lm = makeCraftModel('lander');
      lm.scale.setScalar(1);
      lm.position.set(4, 0, -16);
      scene.add(lm);
    }
    this.active = true;
    this.t = 0;
  }

  close() {
    this.active = false;
    if (this.scene) this.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    this.scene = null;
  }

  look(dx, dy) {
    this.yaw -= dx; this.pitch = Math.max(-0.4, Math.min(1.45, this.pitch - dy));
  }

  render(dt, w, h) {
    this.t += dt;
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    this.cam.rotation.set(0, 0, 0);
    this.cam.rotation.order = 'YXZ';
    this.cam.rotation.y = this.yaw + Math.sin(this.t * 0.05) * 0.05;
    this.cam.rotation.x = this.pitch;
    this.renderer.render(this.scene, this.cam);
  }
}
