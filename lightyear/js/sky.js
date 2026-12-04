// 天空：真實星表、銀河、星座連線、小行星帶、古柏帶、超光速拉線
import * as THREE from 'three';
import { AU, LY, radecToWorld, ciToTemp, vcross, vnorm } from './astro.js';

export const LOGV = '#include <common>\n#include <logdepthbuf_pars_vertex>\n';
export const LOGF = '#include <logdepthbuf_pars_fragment>\n';
export const BB_GLSL = `
vec3 blackbody(float t){
  t = clamp(t, 1000.0, 40000.0) / 100.0;
  float r, g, b;
  if (t <= 66.0) { r = 1.0; g = clamp((99.4708 * log(t) - 161.1196) / 255.0, 0.0, 1.0); }
  else { r = clamp(329.6987 * pow(t - 60.0, -0.1332) / 255.0, 0.0, 1.0); g = clamp(288.1222 * pow(t - 60.0, -0.0755) / 255.0, 0.0, 1.0); }
  if (t >= 66.0) b = 1.0; else if (t <= 19.0) b = 0.0; else b = clamp((138.5177 * log(t - 10.0) - 305.0448) / 255.0, 0.0, 1.0);
  return vec3(r, g, b);
}`;
// 相對論光行差：把方向 d 依速度方向 v、β 轉換到飛船座標系
export const ABERR_GLSL = `
vec3 aberrate(vec3 d, vec3 v, float beta, out float dop){
  if (beta < 1e-4) { dop = 1.0; return d; }
  float c = dot(d, v);
  float c2 = (c + beta) / (1.0 + beta * c);
  vec3 perp = d - v * c;
  float pl = length(perp);
  perp = pl > 1e-6 ? perp / pl : vec3(0.0);
  float s2 = sqrt(max(0.0, 1.0 - c2 * c2));
  float g = 1.0 / sqrt(1.0 - beta * beta);
  dop = 1.0 / (g * (1.0 - beta * c2));
  return v * c2 + perp * s2;
}`;

const FAR_R = 1e13;

export class Sky {
  constructor(scene, starBuf, starMeta, quality) {
    this.scene = scene;
    this.meta = starMeta;
    this.uniforms = {
      uCam: { value: new THREE.Vector3() },
      uVel: { value: new THREE.Vector3(0, 0, -1) },
      uBeta: { value: 0 },
      uMagLim: { value: 6.5 },
      uPx: { value: 1 },
      uBright: { value: 1 },
    };
    this.buildStars(starBuf, quality);
    this.buildConstellations();
    this.buildMilkyWay();
    this.buildStreaks();
  }

  buildStars(buf, quality) {
    const f = new Float32Array(buf);
    const nAll = f.length / 5;
    const n = Math.min(nAll, quality === 'low' ? this.meta.steps['6.5'] : quality === 'mid' ? this.meta.steps['7.0'] : nAll);
    this.starCount = n;
    const pos = new Float32Array(n * 3), absmag = new Float32Array(n), temp = new Float32Array(n);
    this.starPos = []; // 世界座標（光年）
    for (let i = 0; i < nAll; i++) {
      // 赤道座標 → 世界座標
      const x = f[i * 5], y = f[i * 5 + 1], z = f[i * 5 + 2];
      const ce = Math.cos(23.4392911 * Math.PI / 180), se = Math.sin(23.4392911 * Math.PI / 180);
      const ye = y * ce + z * se, ze = -y * se + z * ce;
      const w = [x, ze, -ye];
      this.starPos.push(w);
      if (i < n) {
        pos[i * 3] = w[0]; pos[i * 3 + 1] = w[1]; pos[i * 3 + 2] = w[2];
        absmag[i] = f[i * 5 + 3];
        temp[i] = ciToTemp(f[i * 5 + 4]);
      }
    }
    this.starAbs = Array.from({ length: nAll }, (_, i) => f[i * 5 + 3]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('absmag', new THREE.BufferAttribute(absmag, 1));
    g.setAttribute('temp', new THREE.BufferAttribute(temp, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: LOGV + BB_GLSL + ABERR_GLSL + `
        attribute float absmag; attribute float temp;
        uniform vec3 uCam; uniform vec3 uVel; uniform float uBeta; uniform float uMagLim; uniform float uPx; uniform float uBright;
        varying vec3 vColor; varying float vAlpha;
        void main(){
          vec3 rel = position - uCam;
          float d = max(length(rel), 1e-6);
          float m = absmag + 5.0 * log(d / 32.6156) / log(10.0);
          float dop;
          vec3 dir = aberrate(rel / d, uVel, uBeta, dop);
          float boost = clamp(2.5 * log(pow(dop, 2.0)) / log(10.0), -3.0, 1.5);
          float mr = uMagLim - m + boost;
          float s = clamp(1.6 + 0.85 * mr, 0.0, 9.0);
          vAlpha = clamp(0.12 + 0.16 * mr, 0.0, 1.0) * uBright;
          if (mr < 0.0) vAlpha = clamp(0.12 + 0.12 * mr, 0.0, 1.0) * uBright;
          vColor = mix(vec3(1.0), blackbody(temp * clamp(dop, 0.3, 3.0)), 0.75);
          gl_PointSize = max(s, 1.3) * uPx;
          gl_Position = projectionMatrix * viewMatrix * vec4(dir * ${FAR_R.toExponential()}, 1.0);
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: LOGF + `
        varying vec3 vColor; varying float vAlpha;
        void main(){
          #include <logdepthbuf_fragment>
          float r = length(gl_PointCoord - 0.5) * 2.0;
          float a = exp(-r * r * 5.0) + 0.25 * exp(-r * r * 1.5);
          gl_FragColor = vec4(vColor * a * vAlpha, 1.0);
        }`,
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
    });
    this.stars = new THREE.Points(g, m);
    this.stars.frustumCulled = false;
    this.stars.renderOrder = -50;
    this.scene.add(this.stars);
  }

  buildConstellations() {
    const pos = [];
    this.cons = [];
    for (const c of this.meta.cons) {
      const idx = c.segs;
      const used = new Set();
      for (let k = 0; k < idx.length; k++) {
        const p = this.starPos[idx[k]];
        pos.push(p[0], p[1], p[2]);
        used.add(idx[k]);
      }
      this.cons.push({ id: c.id, zh: c.zh, stars: [...used] });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    const m = new THREE.ShaderMaterial({
      uniforms: { ...this.uniforms, uAlpha: { value: 0 } },
      vertexShader: LOGV + `
        uniform vec3 uCam;
        void main(){
          vec3 rel = normalize(position - uCam);
          gl_Position = projectionMatrix * viewMatrix * vec4(rel * ${(FAR_R * 0.9).toExponential()}, 1.0);
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: LOGF + `
        uniform float uAlpha;
        void main(){
          #include <logdepthbuf_fragment>
          gl_FragColor = vec4(vec3(0.35, 0.7, 1.0) * uAlpha, 1.0);
        }`,
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
    });
    this.consLines = new THREE.LineSegments(g, m);
    this.consLines.frustumCulled = false;
    this.consLines.renderOrder = -49;
    this.consLines.visible = false;
    this.scene.add(this.consLines);
  }

  // 星座的 3D 中心（光年），用來放星座名稱
  consCenter(c) {
    let x = 0, y = 0, z = 0;
    for (const i of c.stars) { const p = this.starPos[i]; x += p[0]; y += p[1]; z += p[2]; }
    const n = c.stars.length || 1;
    return [x / n, y / n, z / n];
  }

  buildMilkyWay() {
    const gN = radecToWorld(192.85948, 27.12825);
    const gC = radecToWorld(266.40499, -28.93617);
    const gY = vcross(gN, gC);
    this.mwUniforms = {
      map: { value: null },
      uN: { value: new THREE.Vector3(gN.x, gN.y, gN.z) },
      uC: { value: new THREE.Vector3(gC.x, gC.y, gC.z) },
      uY: { value: new THREE.Vector3(gY.x, gY.y, gY.z) },
      uBright: { value: 0.55 },
    };
    const m = new THREE.ShaderMaterial({
      uniforms: this.mwUniforms,
      vertexShader: LOGV + `
        varying vec3 vDir;
        void main(){
          vDir = position;
          gl_Position = projectionMatrix * viewMatrix * vec4(position * ${(FAR_R * 1.5).toExponential()}, 1.0);
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: LOGF + `
        uniform sampler2D map; uniform vec3 uN; uniform vec3 uC; uniform vec3 uY; uniform float uBright;
        varying vec3 vDir;
        void main(){
          #include <logdepthbuf_fragment>
          vec3 d = normalize(vDir);
          float l = atan(dot(d, uY), dot(d, uC));
          float b = asin(clamp(dot(d, uN), -1.0, 1.0));
          vec2 uv = vec2(0.5 - l / 6.2831853, 0.5 - b / 3.1415927);
          vec3 c = texture2D(map, uv).rgb;
          // 壓掉貼圖裡原有的星點，只留下銀河的光帶
          c = max(c - 0.035, 0.0) * 1.4;
          gl_FragColor = vec4(c * uBright, 1.0);
        }`,
      side: THREE.BackSide, depthWrite: false, depthTest: false,
    });
    this.milky = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), m);
    this.milky.frustumCulled = false;
    this.milky.renderOrder = -100;
    this.scene.add(this.milky);
  }

  setMilkyWayTexture(t) { this.mwUniforms.map.value = t; }

  buildStreaks() {
    const N = 500;
    this.streakN = N;
    this.streakP = new Float32Array(N * 3);
    for (let i = 0; i < N * 3; i++) this.streakP[i] = (Math.random() * 2 - 1);
    const g = new THREE.BufferGeometry();
    this.streakPos = new Float32Array(N * 6);
    this.streakCol = new Float32Array(N * 6);
    g.setAttribute('position', new THREE.BufferAttribute(this.streakPos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.streakCol, 3));
    const m = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false });
    this.streaks = new THREE.LineSegments(g, m);
    this.streaks.frustumCulled = false;
    this.streaks.renderOrder = 50;
    this.streaks.visible = false;
    this.scene.add(this.streaks);
  }

  // warp：0–1 的效果強度；vel：飛行方向（世界座標單位向量）；dt：真實秒數
  updateStreaks(warp, vel, dt, rate) {
    if (warp <= 0.01) { this.streaks.visible = false; return; }
    this.streaks.visible = true;
    const S = 0.002; // 拉線所在的小空間（公里）
    const len = 0.0002 + warp * 0.0012;
    const P = this.streakP, pos = this.streakPos, col = this.streakCol;
    for (let i = 0; i < this.streakN; i++) {
      let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
      // 沿著反方向移動
      const sp = dt * rate * (0.8 + (i % 7) * 0.08);
      x -= vel.x * sp; y -= vel.y * sp; z -= vel.z * sp;
      if (x * x + y * y + z * z > 1) {
        // 重生在前方
        let a, b, c;
        do { a = Math.random() * 2 - 1; b = Math.random() * 2 - 1; c = Math.random() * 2 - 1; } while (a * a + b * b + c * c > 1);
        x = a * 0.9 + vel.x * 0.9; y = b * 0.9 + vel.y * 0.9; z = c * 0.9 + vel.z * 0.9;
        const l = Math.hypot(x, y, z);
        if (l > 1) { x /= l; y /= l; z /= l; }
      }
      P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
      // 靠近飛行軸線的點不畫，避免正前方一團亂
      const along = x * vel.x + y * vel.y + z * vel.z;
      const perp = Math.sqrt(Math.max(0, x * x + y * y + z * z - along * along));
      const a = Math.min(1, perp * 3) * warp * 0.55;
      pos[i * 6] = x * S; pos[i * 6 + 1] = y * S; pos[i * 6 + 2] = z * S;
      pos[i * 6 + 3] = (x + vel.x * len / S) * S; pos[i * 6 + 4] = (y + vel.y * len / S) * S; pos[i * 6 + 5] = (z + vel.z * len / S) * S;
      const tint = (i % 5) / 5;
      col[i * 6] = 0; col[i * 6 + 1] = 0; col[i * 6 + 2] = 0;
      col[i * 6 + 3] = a * (0.6 + 0.4 * tint); col[i * 6 + 4] = a * 0.85; col[i * 6 + 5] = a;
    }
    this.streaks.geometry.attributes.position.needsUpdate = true;
    this.streaks.geometry.attributes.color.needsUpdate = true;
  }

  update(camLy, velDir, beta, pxRatio, consAlpha) {
    this.uniforms.uCam.value.set(camLy.x, camLy.y, camLy.z);
    this.uniforms.uVel.value.set(velDir.x, velDir.y, velDir.z);
    this.uniforms.uBeta.value = beta;
    this.uniforms.uPx.value = pxRatio;
    this.consLines.material.uniforms.uAlpha.value = consAlpha;
    this.consLines.visible = consAlpha > 0.01;
  }
}

// ---- 小行星帶與古柏帶：在 shader 裡解克卜勒方程 ----
export class Belts {
  constructor(scene, quality) {
    this.uniforms = { uD: { value: 0 }, uSun: { value: new THREE.Vector3() }, uAlpha: { value: 1 }, uPx: { value: 1 } };
    const nA = quality === 'low' ? 1500 : quality === 'mid' ? 3000 : 5000;
    const nK = quality === 'low' ? 800 : quality === 'mid' ? 1500 : 2500;
    this.main = this.make(scene, nA, 'asteroid');
    this.kuiper = this.make(scene, nK, 'kuiper');
  }

  make(scene, n, kind) {
    const el = new Float32Array(n * 3), el2 = new Float32Array(n * 3), col = new Float32Array(n);
    let s = kind === 'asteroid' ? 12345 : 777;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      let a;
      if (kind === 'asteroid') {
        // 柯克伍德空隙：避開和木星共振的位置（2.50、2.82、2.95、3.27 AU）
        do { a = 2.1 + rnd() * 1.25; } while ([2.50, 2.82, 2.95, 3.27].some((g) => Math.abs(a - g) < 0.025) && rnd() < 0.9);
      } else {
        a = rnd() < 0.4 ? 39.2 + (rnd() - 0.5) * 0.6 : 42 + rnd() * 6; // 冥族小天體 + 古典古柏帶
      }
      const e = kind === 'asteroid' ? rnd() * rnd() * 0.3 : rnd() * 0.2;
      const inc = (kind === 'asteroid' ? Math.abs(gauss(rnd)) * 7 : Math.abs(gauss(rnd)) * 10) * Math.PI / 180;
      el[i * 3] = a; el[i * 3 + 1] = e; el[i * 3 + 2] = inc;
      el2[i * 3] = rnd() * Math.PI * 2; el2[i * 3 + 1] = rnd() * Math.PI * 2; el2[i * 3 + 2] = rnd() * Math.PI * 2;
      col[i] = 0.5 + rnd() * 0.5;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('el', new THREE.BufferAttribute(el, 3));
    g.setAttribute('el2', new THREE.BufferAttribute(el2, 3));
    g.setAttribute('shade', new THREE.BufferAttribute(col, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: { ...this.uniforms, uTint: { value: kind === 'asteroid' ? new THREE.Color(0.75, 0.7, 0.62) : new THREE.Color(0.6, 0.7, 0.85) } },
      vertexShader: LOGV + `
        attribute vec3 el; attribute vec3 el2; attribute float shade;
        uniform float uD; uniform vec3 uSun; uniform float uPx;
        varying float vShade;
        void main(){
          float a = el.x, e = el.y, inc = el.z, node = el2.x, argp = el2.y, M0 = el2.z;
          float n = 0.0172020989 / (a * sqrt(a));
          float M = mod(M0 + n * uD, 6.2831853);
          float E = M;
          for (int k = 0; k < 6; k++) E = E - (E - e * sin(E) - M) / (1.0 - e * cos(E));
          float xv = a * (cos(E) - e), yv = a * sqrt(1.0 - e * e) * sin(E);
          float cO = cos(node), sO = sin(node), ci = cos(inc), si = sin(inc), cw = cos(argp), sw = sin(argp);
          float x = (cO * cw - sO * sw * ci) * xv + (-cO * sw - sO * cw * ci) * yv;
          float y = (sO * cw + cO * sw * ci) * xv + (-sO * sw + cO * cw * ci) * yv;
          float z = (sw * si) * xv + (cw * si) * yv;
          vec3 w = vec3(x, z, -y) * ${AU.toFixed(1)};
          vec4 mv = viewMatrix * vec4(uSun + w, 1.0);
          vShade = shade;
          gl_PointSize = 1.6 * uPx;
          gl_Position = projectionMatrix * mv;
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: LOGF + `
        uniform vec3 uTint; uniform float uAlpha; varying float vShade;
        void main(){
          #include <logdepthbuf_fragment>
          gl_FragColor = vec4(uTint * vShade * uAlpha, 1.0);
        }`,
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
    });
    const p = new THREE.Points(g, m);
    p.frustumCulled = false;
    p.renderOrder = -10;
    scene.add(p);
    return p;
  }

  update(d, sunRel, camDistSunAU, pxRatio, show) {
    this.uniforms.uD.value = d;
    this.uniforms.uSun.value.set(sunRel.x, sunRel.y, sunRel.z);
    this.uniforms.uPx.value = pxRatio;
    // 太遠時淡出（從其他恆星看不到）
    const fade = 1 - smooth(300, 3000, camDistSunAU);
    this.uniforms.uAlpha.value = 0.55 * fade;
    this.main.visible = this.kuiper.visible = show && fade > 0.01;
  }
}

function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()); }
export function smooth(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
