// 天體的 3D 呈現：星球、恆星、大氣、雲、行星環、人造天體、遠距光點、軌道線
import * as THREE from 'three';
import { AU, LY, PC, v3, vsub, vlen, vnorm, vcross, vdot, vscale } from './astro.js';
import { LOGV, LOGF, smooth } from './sky.js';
import { makeProcTexture, makeGlowTexture } from './textures.js';
import { makeCraftModel } from './models.js';

const SPHERE_HI = new THREE.SphereGeometry(1, 96, 48);
const SPHERE_LO = new THREE.SphereGeometry(1, 40, 20);

const PLANET_VS = LOGV + `
  varying vec3 vN; varying vec2 vUv; varying vec3 vP;
  void main(){
    vUv = uv;
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vP = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }`;

const PLANET_FS = LOGF + `
  uniform sampler2D map; uniform sampler2D nightMap; uniform float uNight;
  uniform vec3 uL; uniform float uAmb; uniform vec3 uTint; uniform vec3 uAtmo; uniform float uAtmoK;
  uniform float uHasMap;
  varying vec3 vN; varying vec2 vUv; varying vec3 vP;
  void main(){
    #include <logdepthbuf_fragment>
    vec3 n = normalize(vN);
    vec3 V = normalize(-vP);
    float ndl = dot(n, uL);
    float lit = clamp(ndl * 1.05, 0.0, 1.0) * smoothstep(-0.12, 0.08, ndl);
    vec3 base = (uHasMap > 0.5 ? texture2D(map, vUv).rgb : vec3(1.0)) * uTint;
    vec3 col = base * (uAmb + (1.0 - uAmb) * lit);
    if (uNight > 0.5) {
      vec3 nl = texture2D(nightMap, vUv).rgb;
      col += nl * nl * vec3(1.0, 0.85, 0.6) * 2.2 * (1.0 - smoothstep(-0.18, 0.06, ndl));
    }
    float fr = pow(1.0 - max(dot(n, V), 0.0), 2.2);
    col += uAtmo * fr * uAtmoK * smoothstep(-0.35, 0.5, ndl) * 0.9;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }`;

const ATMO_FS = LOGF + `
  uniform vec3 uC; uniform vec3 uL; uniform vec3 uAtmo; uniform float uK; uniform float uShell; uniform float uR;
  varying vec3 vN; varying vec2 vUv; varying vec3 vP;
  void main(){
    #include <logdepthbuf_fragment>
    vec3 V = normalize(vP);
    vec3 rc = vP - uC;
    vec3 cp = rc - V * dot(rc, V);
    float b = length(cp) / uR;
    float g = 1.0 - smoothstep(1.0, uShell, b);
    g = g * g;
    float sunf = smoothstep(-0.35, 0.45, dot(normalize(cp), uL));
    gl_FragColor = vec4(uAtmo * g * sunf * uK, 1.0);
  }`;

const CLOUD_FS = LOGF + `
  uniform sampler2D map; uniform vec3 uL; uniform float uOff; uniform float uAmb;
  varying vec3 vN; varying vec2 vUv; varying vec3 vP;
  void main(){
    #include <logdepthbuf_fragment>
    vec3 n = normalize(vN);
    float a = texture2D(map, vec2(vUv.x + uOff, vUv.y)).r;
    float ndl = dot(n, uL);
    float lit = clamp(ndl * 1.1, 0.0, 1.0) * smoothstep(-0.12, 0.08, ndl);
    gl_FragColor = vec4(vec3(uAmb * 0.5 + lit), a * 0.9);
    #include <colorspace_fragment>
  }`;

const RING_VS = LOGV + `
  varying vec3 vLocal; varying vec3 vP;
  void main(){
    vLocal = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vP = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }`;
const RING_FS = LOGF + `
  uniform sampler2D map; uniform float uHasMap; uniform float uIn; uniform float uOut; uniform vec3 uLl; uniform float uAmb;
  varying vec3 vLocal; varying vec3 vP;
  void main(){
    #include <logdepthbuf_fragment>
    float r = length(vLocal.xz);
    float t = (r - uIn) / (uOut - uIn);
    if (t < 0.0 || t > 1.0) discard;
    vec4 c;
    if (uHasMap > 0.5) c = texture2D(map, vec2(t, 0.5));
    else {
      float ringA = 0.0;
      ringA += smoothstep(0.012, 0.0, abs(t - 0.05)) + smoothstep(0.01, 0.0, abs(t - 0.22)) + smoothstep(0.012, 0.0, abs(t - 0.36));
      ringA += 1.6 * smoothstep(0.02, 0.0, abs(t - 0.97));
      c = vec4(vec3(0.75, 0.8, 0.85), clamp(ringA, 0.0, 1.0) * 0.5);
    }
    // 行星的影子落在環上
    vec3 p = vLocal;
    float b = dot(p, uLl);
    float cc = dot(p, p) - 1.0;
    float disc = b * b - cc;
    float sh = 1.0;
    if (disc > 0.0 && (-b - sqrt(disc)) > 0.0) sh = 0.08;
    float lit = (0.35 + 0.65 * abs(uLl.y)) * sh;
    gl_FragColor = vec4(c.rgb * max(lit, uAmb * 0.6), c.a);
    #include <colorspace_fragment>
  }`;

const STAR_FS = LOGF + `
  uniform sampler2D map; uniform vec3 uTint; uniform float uTime;
  varying vec3 vN; varying vec2 vUv; varying vec3 vP;
  void main(){
    #include <logdepthbuf_fragment>
    vec3 n = normalize(vN);
    vec3 V = normalize(-vP);
    float mu = max(dot(n, V), 0.0);
    float limb = 0.35 + 0.65 * pow(mu, 0.5);
    vec3 tex = texture2D(map, vUv).rgb;
    float l = dot(tex, vec3(0.3, 0.5, 0.2));
    vec3 col = mix(vec3(1.0), uTint, 0.75) * (0.8 + 0.45 * l) * (0.5 + 0.5 * limb) * 1.35;
    gl_FragColor = vec4(col, 1.0);
  }`;

const DOT_VS = LOGV + `
  attribute vec3 color; attribute float size; attribute float alpha;
  varying vec3 vColor; varying float vAlpha;
  uniform float uPx;
  void main(){
    vColor = color; vAlpha = alpha;
    gl_PointSize = size * uPx;
    gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }`;
const DOT_FS = LOGF + `
  varying vec3 vColor; varying float vAlpha;
  void main(){
    #include <logdepthbuf_fragment>
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float a = exp(-r * r * 4.5) + 0.3 * exp(-r * r * 1.2);
    gl_FragColor = vec4(vColor * a * vAlpha, 1.0);
  }`;

export class Space3D {
  constructor(scene, world, quality, texBase) {
    this.scene = scene;
    this.world = world;
    this.quality = quality;
    this.texBase = texBase;
    this.loader = new THREE.TextureLoader();
    this.texCache = {};
    this.glowTex = makeGlowTexture();
    this.time = 0;
    this.vis = new Map();
    this.orbits = new Map();
    this.showOrbits = true;
    this.buildDots();
  }

  tex(name, mode = 'color') {
    const key = name + mode;
    if (this.texCache[key]) return this.texCache[key];
    const small = `${this.texBase}${name}_1k.jpg`;
    const big = `${this.texBase}${name}_2k.jpg`;
    const t = this.loader.load(name === 'saturn_ring' ? `${this.texBase}saturn_ring.png` : small);
    if (mode === 'color') t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    this.texCache[key] = t;
    if (this.quality !== 'low' && name !== 'saturn_ring') {
      // 先用小圖，背景再換成 2K
      this.loader.load(big, (bt) => {
        if (mode === 'color') bt.colorSpace = THREE.SRGBColorSpace;
        bt.anisotropy = 8;
        t.image = bt.image;
        t.needsUpdate = true;
      });
    }
    return t;
  }

  // 給降落畫面等地方使用的貼圖
  textureFor(b) {
    if (b.tex) return this.tex(b.tex);
    const key = 'proc_' + b.id;
    if (!this.texCache[key]) this.texCache[key] = makeProcTexture(b.proc || 'rock', (b.seed || hashNum(b.id)) / 36, 512);
    return this.texCache[key];
  }

  // ---------- 遠距光點 ----------
  buildDots() {
    const n = this.world.bodies.length;
    const g = new THREE.BufferGeometry();
    this.dotPos = new Float32Array(n * 3);
    this.dotCol = new Float32Array(n * 3);
    this.dotSize = new Float32Array(n);
    this.dotAlpha = new Float32Array(n);
    g.setAttribute('position', new THREE.BufferAttribute(this.dotPos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.dotCol, 3));
    g.setAttribute('size', new THREE.BufferAttribute(this.dotSize, 1));
    g.setAttribute('alpha', new THREE.BufferAttribute(this.dotAlpha, 1));
    this.world.bodies.forEach((b, i) => {
      const c = new THREE.Color(b.isStar ? new THREE.Color(...b.rgb) : b.color);
      this.dotCol[i * 3] = c.r; this.dotCol[i * 3 + 1] = c.g; this.dotCol[i * 3 + 2] = c.b;
      b.index = i;
    });
    this.dotMat = new THREE.ShaderMaterial({
      uniforms: { uPx: { value: 1 } }, vertexShader: DOT_VS, fragmentShader: DOT_FS,
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
    });
    this.dots = new THREE.Points(g, this.dotMat);
    this.dots.frustumCulled = false;
    this.dots.renderOrder = 5;
    this.scene.add(this.dots);
  }

  // ---------- 建立單一天體的網格 ----------
  makeVisual(b) {
    const group = new THREE.Group();
    group.matrixAutoUpdate = false;
    const vis = { group, b, parts: {} };
    if (b.type === 'craft') {
      const m = makeCraftModel(b.model);
      group.add(m);
      vis.model = m;
    } else if (b.isStar) {
      const mat = new THREE.ShaderMaterial({
        uniforms: { map: { value: this.tex('sun') }, uTint: { value: new THREE.Color(...b.rgb) }, uTime: { value: 0 } },
        vertexShader: PLANET_VS, fragmentShader: STAR_FS,
      });
      const mesh = new THREE.Mesh(SPHERE_HI, mat);
      group.add(mesh);
      vis.mesh = mesh;
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this.glowTex, color: new THREE.Color(...b.rgb).lerp(new THREE.Color(1, 1, 1), 0.3), blending: THREE.AdditiveBlending,
        depthWrite: false, transparent: true, opacity: 0.85,
      }));
      glow.scale.setScalar(9);
      group.add(glow);
      vis.glow = glow;
    } else {
      let map = null;
      if (b.tex) map = this.tex(b.tex);
      else if (b.proc) map = makeProcTexture(b.proc, (b.seed || hashNum(b.id)) / 36, this.quality === 'low' ? 256 : 512);
      const atmo = b.atmo;
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          map: { value: map }, uHasMap: { value: map ? 1 : 0 },
          nightMap: { value: b.night ? this.tex('earth_night') : null }, uNight: { value: b.night ? 1 : 0 },
          uL: { value: new THREE.Vector3(1, 0, 0) }, uAmb: { value: 0.16 },
          uTint: { value: new THREE.Color(1, 1, 1) },
          uAtmo: { value: new THREE.Vector3(...(atmo ? atmo.color : [0, 0, 0])) }, uAtmoK: { value: atmo ? atmo.k : 0 },
        },
        vertexShader: PLANET_VS, fragmentShader: PLANET_FS,
      });
      const big = b.R > 1000 || b.type === 'planet';
      const mesh = new THREE.Mesh(big ? SPHERE_HI : SPHERE_LO, mat);
      group.add(mesh);
      vis.mesh = mesh;
      if (b.shape) mesh.scale.set(...b.shape);
      if (b.oblate) mesh.scale.set(1, 1 - b.oblate, 1);
      if (atmo) {
        const shell = atmo.k > 1.2 ? 1.06 : 1.035;
        const am = new THREE.ShaderMaterial({
          uniforms: {
            uC: { value: new THREE.Vector3() }, uL: { value: new THREE.Vector3() }, uAtmo: { value: new THREE.Vector3(...atmo.color) },
            uK: { value: 0.9 * Math.min(atmo.k, 1.4) }, uShell: { value: shell }, uR: { value: b.R },
          },
          vertexShader: PLANET_VS, fragmentShader: ATMO_FS,
          side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
        });
        const a = new THREE.Mesh(SPHERE_LO, am);
        a.scale.setScalar(shell);
        group.add(a);
        vis.atmo = a;
      }
      if (b.clouds) {
        const cm = new THREE.ShaderMaterial({
          uniforms: { map: { value: this.tex('earth_clouds', 'data') }, uL: { value: new THREE.Vector3() }, uOff: { value: 0 }, uAmb: { value: 0.1 } },
          vertexShader: PLANET_VS, fragmentShader: CLOUD_FS, transparent: true, depthWrite: false,
        });
        const c = new THREE.Mesh(SPHERE_HI, cm);
        c.scale.setScalar(1.006);
        group.add(c);
        vis.clouds = c;
      }
      if (b.rings) {
        const rIn = b.rings.inner / b.R, rOut = b.rings.outer / b.R;
        const g = new THREE.RingGeometry(rIn, rOut, 160, 1);
        g.rotateX(-Math.PI / 2);
        const rm = new THREE.ShaderMaterial({
          uniforms: {
            map: { value: b.rings.tex ? this.tex(b.rings.tex) : null }, uHasMap: { value: b.rings.tex ? 1 : 0 },
            uIn: { value: rIn }, uOut: { value: rOut }, uLl: { value: new THREE.Vector3(0, 1, 0) }, uAmb: { value: 0.16 },
          },
          vertexShader: RING_VS, fragmentShader: RING_FS, side: THREE.DoubleSide, transparent: true, depthWrite: false,
        });
        const ring = new THREE.Mesh(g, rm);
        ring.renderOrder = 2;
        group.add(ring);
        vis.ring = ring;
      }
    }
    this.scene.add(group);
    this.vis.set(b, vis);
    return vis;
  }

  // ---------- 軌道線 ----------
  makeOrbit(b) {
    const path = this.world.orbitPath(b);
    if (!path) return null;
    const g = new THREE.BufferGeometry();
    const arr = new Float32Array(path.pts.length * 3);
    path.pts.forEach((p, i) => { arr[i * 3] = p.x; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z; });
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const col = new THREE.Color(b.color).lerp(new THREE.Color('#4fd8ff'), 0.45);
    const m = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false });
    const line = new THREE.Line(g, m);
    line.frustumCulled = false;
    line.renderOrder = 1;
    this.scene.add(line);
    let a = 0;
    for (const p of path.pts) a = Math.max(a, vlen(p));
    const q = Math.floor(path.pts.length / 4);
    const n = vnorm(vcross(path.pts[0], path.pts[q]));
    const o = { line, center: path.center, dynamic: path.dynamic, size: a, builtD: this.world.d, normal: n };
    this.orbits.set(b, o);
    return o;
  }

  refreshOrbit(b, o) {
    const path = this.world.orbitPath(b);
    const arr = o.line.geometry.attributes.position.array;
    path.pts.forEach((p, i) => { arr[i * 3] = p.x; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z; });
    o.line.geometry.attributes.position.needsUpdate = true;
    o.builtD = this.world.d;
    const q = Math.floor(path.pts.length / 4);
    o.normal = vnorm(vcross(path.pts[0], path.pts[q]));
  }

  // ---------- 每格更新 ----------
  // cam: {pos, camera(THREE), pxPerRad}；opts: {target, showOrbits, mapMode, frame, dtReal}
  update(cam, opts) {
    const world = this.world;
    const camPos = cam.pos;
    const pxPerRad = cam.pxPerRad;
    const camera = cam.camera;
    const screen = new THREE.Vector3();
    this.time += opts.dtReal;
    const out = [];
    const bodies = world.bodies;
    const tmpM = new THREE.Matrix4();
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const rel = vsub(b.pos, camPos);
      const dist = vlen(rel);
      const rpx = (b.R / Math.max(dist, 1e-9)) * pxPerRad;
      b.camDist = dist;
      b.rpx = rpx;
      // 光源（所屬星系的主星）
      const light = b.isStar ? null : this.lightFor(b);
      // 投影到螢幕
      screen.set(rel.x, rel.y, rel.z).project(camera);
      const front = vdot(rel, cam.fwd) > 1e-6 * dist;
      const sx = (screen.x * 0.5 + 0.5) * cam.w, sy = (-screen.y * 0.5 + 0.5) * cam.h;
      const info = { b, sx, sy, front, rpx, dist, rel };
      out.push(info);

      // 網格：夠大才建立／顯示
      let vis = this.vis.get(b);
      const needMesh = rpx > 0.4 || (!!b.isStar && rpx * 9 > 1.5);
      if (needMesh && !vis) vis = this.makeVisual(b);
      if (vis) {
        vis.group.visible = needMesh;
        if (needMesh) this.updateVisual(vis, b, rel, light, rpx, tmpM);
      }

      // 光點
      let size = 0, alpha = 0;
      if (b.isStar) {
        const dpc = Math.max(dist, 1) / PC;
        const m = b.absmag + 5 * Math.log10(dpc / 10);
        const mr = 6.8 - m;
        size = Math.min(34, Math.max(2.2, 1.8 + 0.95 * mr));
        alpha = Math.max(0.28, Math.min(1, 0.25 + 0.16 * mr));
        if (opts.mapMode) { alpha = Math.max(alpha, 0.6); size = Math.max(size, 4); }
        alpha *= 1 - smooth(3, 10, rpx);
      } else {
        size = b.type === 'planet' ? 4.2 : b.type === 'craft' ? 3.2 : b.type === 'exoplanet' ? 3.2 : 3;
        alpha = b.type === 'planet' ? 0.95 : 0.8;
        alpha *= 1 - smooth(1.2, 3.5, rpx);
      }
      info.dotAlpha = alpha;
      info.dotSize = size;
      this.dotPos[i * 3] = rel.x; this.dotPos[i * 3 + 1] = rel.y; this.dotPos[i * 3 + 2] = rel.z;
      this.dotSize[i] = size;
      this.dotAlpha[i] = alpha;
    }
    // 和母天體擠在一起的光點隱藏起來（遠看時只剩一個點）
    for (const info of out) {
      const b = info.b;
      const host = b.parentBody || (b.isStar && b.sysRef && b.compIndex > 0 ? b.sysRef.stars[0] : null);
      info.merged = false;
      if (host && info.front) {
        const h = out[host.index];
        const sep = Math.hypot(info.sx - h.sx, info.sy - h.sy);
        const lim = b.type === 'craft' ? 14 : 7;
        if (sep < lim) {
          const f = smooth(lim * 0.5, lim, sep);
          this.dotAlpha[b.index] *= f;
          info.dotAlpha *= f;
          info.merged = f < 0.5;
        }
      }
      if (info.b === opts.target && !info.merged) this.dotAlpha[b.index] = Math.max(this.dotAlpha[b.index], 0.8 * (1 - smooth(1.2, 3.5, info.rpx)));
    }
    const ga = this.dots.geometry.attributes;
    ga.position.needsUpdate = ga.size.needsUpdate = ga.alpha.needsUpdate = true;
    this.dotMat.uniforms.uPx.value = cam.pxRatio;

    this.updateOrbits(camPos, pxPerRad, opts);
    return out;
  }

  lightFor(b) {
    if (b.system === 'sol') return this.world.sun;
    return b.sysRef.stars[0];
  }

  updateVisual(vis, b, rel, light, rpx, M) {
    const f = b.frame || { pole: v3(0, 1, 0), m: v3(1, 0, 0), e: v3(0, 0, -1) };
    const z = vcross(f.m, f.pole);
    const R = b.R;
    M.makeBasis(new THREE.Vector3(f.m.x, f.m.y, f.m.z), new THREE.Vector3(f.pole.x, f.pole.y, f.pole.z), new THREE.Vector3(z.x, z.y, z.z));
    if (b.type === 'craft') {
      // 人造天體用真實大小（模型以公里為單位），方向對著母星
      M.setPosition(rel.x, rel.y, rel.z);
      vis.group.matrix.copy(M);
      vis.group.matrixWorldNeedsUpdate = true;
      return;
    }
    M.scale(new THREE.Vector3(R, R, R));
    M.setPosition(rel.x, rel.y, rel.z);
    vis.group.matrix.copy(M);
    vis.group.matrixWorldNeedsUpdate = true;
    if (b.isStar) {
      vis.glow.material.opacity = 0.6;
      if (b.oblate) vis.mesh.scale.set(1, 1 - b.oblate, 1);
      return;
    }
    const Lw = light ? vnorm(vsub(light.pos, b.pos)) : v3(1, 0, 0);
    const u = vis.mesh.material.uniforms;
    u.uL.value.set(Lw.x, Lw.y, Lw.z);
    if (vis.atmo) {
      const au = vis.atmo.material.uniforms;
      au.uC.value.set(rel.x, rel.y, rel.z);
      au.uL.value.set(Lw.x, Lw.y, Lw.z);
      vis.atmo.visible = rpx > 2;
    }
    if (vis.clouds) {
      const cu = vis.clouds.material.uniforms;
      cu.uL.value.set(Lw.x, Lw.y, Lw.z);
      cu.uOff.value = (this.world.d * 0.012) % 1;
      vis.clouds.visible = rpx > 3;
    }
    if (vis.ring) {
      // 光源方向轉換到行星的本地座標
      const ll = new THREE.Vector3(vdot(Lw, f.m), vdot(Lw, f.pole), vdot(Lw, z)).normalize();
      vis.ring.material.uniforms.uLl.value.copy(ll);
    }
  }

  updateOrbits(camPos, pxPerRad, opts) {
    const types = { planet: 1, dwarf: 1, moon: 1, exoplanet: 1, comet: 1, asteroid: 1, craft: 0 };
    for (const b of this.world.bodies) {
      let o = this.orbits.get(b);
      const wanted = opts.showOrbits && (types[b.type] || (b.id === 'iss'));
      if (!wanted) { if (o) o.line.visible = false; continue; }
      // 只在中心天體附近時建立
      const center = b.parentBody || this.world.sun;
      const dc = vlen(vsub(center.pos, camPos));
      const approxA = b.orbit && b.orbit.a ? (b.orbit.kind === 'small' ? b.orbit.a * AU : b.orbit.a) : (b.aAU ? b.aAU * AU : 5 * AU);
      const px = approxA / Math.max(dc, 1) * pxPerRad;
      if (px < 6) { if (o) o.line.visible = false; continue; }
      if (!o) o = this.makeOrbit(b);
      if (!o) continue;
      if ((o.dynamic && Math.abs(this.world.d - o.builtD) > 0.02) || Math.abs(this.world.d - o.builtD) > 2000) this.refreshOrbit(b, o);
      const rc = vsub(o.center.pos, camPos);
      o.line.position.set(rc.x, rc.y, rc.z);
      o.line.updateMatrix();
      const pxs = o.size / Math.max(vlen(rc), 1) * pxPerRad;
      // 靠近天體本身時淡出，避免浮點誤差讓線看起來偏離星球
      const near = smooth(b.R * 20, b.R * 200 + 1000, b.camDist);
      // 在軌道附近、而且幾乎和軌道面同高時，橢圓會變成一條劃過天空的直線：淡出
      const dcen = vlen(rc);
      const elev = Math.abs(vdot(vscale(rc, -1 / Math.max(dcen, 1e-9)), o.normal));
      const edge = dcen < o.size * 2.5 ? smooth(0.04, 0.2, elev) : 1;
      let a = smooth(6, 40, pxs) * near * edge * (b.type === 'moon' || b.type === 'craft' ? 0.28 : 0.38);
      if (b === opts.target) a = Math.min(0.9, a * 2.2 + 0.1 * near);
      if (opts.mapMode) a = Math.min(1, a * 1.6);
      o.line.material.opacity = a;
      o.line.visible = a > 0.01;
    }
  }
}

function hashNum(s) { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 3600; return h / 10; }
