// 共用小工具：亂數、雜訊、畫布貼圖、發光點材質
import * as THREE from 'three';

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function gauss(r) {
  let u = 0;
  while (u === 0) u = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

// ---- 3D 值雜訊（給畫布貼圖與幾何用）----
function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => hash3(xi + dx, yi + dy, zi + dz);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v),
           l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1;
}
export function fbm3(x, y, z, oct = 4) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { s += a * noise3(x * f, y * f, z * f); f *= 2.03; a *= 0.5; }
  return s;
}

// ---- 畫布貼圖 ----
export function canvasTex(w, h, draw, { srgb = true, repeat = false, aniso = 8 } = {}) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  return t;
}
// 逐像素產生貼圖：fn(u, v) 回傳 [r,g,b,a]（0–255）
export function pixelTex(w, h, fn, opts = {}) {
  return canvasTex(w, h, (g) => {
    const im = g.createImageData(w, h);
    const d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = fn(x / w, y / h, x, y);
      const i = (y * w + x) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c.length > 3 ? c[3] : 255;
    }
    g.putImageData(im, 0, 0);
  }, opts);
}

let _glow;
export function glowTexture() {
  if (_glow) return _glow;
  _glow = canvasTex(256, 256, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.08, 'rgba(255,255,255,0.75)');
    gr.addColorStop(0.25, 'rgba(255,255,255,0.22)');
    gr.addColorStop(0.55, 'rgba(255,255,255,0.05)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  }, { srgb: false });
  return _glow;
}
export function glowSprite(color, size, intensity = 1) {
  const m = new THREE.SpriteMaterial({ map: glowTexture(), color: new THREE.Color(color).multiplyScalar(intensity),
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  const s = new THREE.Sprite(m);
  s.scale.setScalar(size);
  return s;
}

// ---- 發光點材質：大小可用「世界單位」或「像素」，太小時改為變暗而不是消失 ----
export const POINT_MATS = [];
export function pointsMaterial({ world = true, additive = true, minPx = 1.2, maxPx = 48, twinkle = 0, opacity = 1, sharp = 4 } = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      uPx: { value: 600 }, uDpr: { value: 1 }, uMin: { value: minPx }, uMax: { value: maxPx },
      uOpacity: { value: opacity }, uTime: { value: 0 }, uTwinkle: { value: twinkle }, uSharp: { value: sharp },
    },
    vertexShader: /* glsl */`
      attribute float psize; attribute vec3 pcolor;
      uniform float uPx, uDpr, uMin, uMax, uTime, uTwinkle;
      varying vec3 vColor; varying float vAlpha;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float px = ${world ? 'psize * uPx / max(-mv.z, 1e-9)' : 'psize'};
        float a = 1.0;
        if (px < uMin) { a = (px / uMin) * (px / uMin); px = uMin; }
        if (px > uMax) { a *= uMax / px; px = uMax; }
        float h = fract(sin(dot(position.xy * 1.7 + position.z, vec2(12.9898, 78.233))) * 43758.5453);
        a *= 1.0 - uTwinkle * 0.5 * (1.0 + sin(uTime * (1.3 + 3.0 * h) + h * 40.0));
        if (mv.z > 0.0) a = 0.0;
        vAlpha = a; vColor = pcolor;
        gl_PointSize = px * uDpr;
      }`,
    fragmentShader: /* glsl */`
      uniform float uOpacity, uSharp;
      varying vec3 vColor; varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(c, c);
        if (r2 > 1.0) discard;
        float f = exp(-r2 * uSharp) * (1.0 - r2);
        ${additive ? 'gl_FragColor = vec4(vColor * f * vAlpha * uOpacity, 1.0);'
                   : 'gl_FragColor = vec4(vColor, f * vAlpha * uOpacity);'}
      }`,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    depthWrite: false, transparent: true,
  });
  POINT_MATS.push(m);
  return m;
}
// 用陣列建立點雲：pos [x,y,z...]、col [r,g,b...]（線性 0–n）、size [s...]
export function makePoints(pos, col, size, mat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('pcolor', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('psize', new THREE.Float32BufferAttribute(size, 1));
  const p = new THREE.Points(g, mat);
  p.frustumCulled = false;
  return p;
}

// 色溫（K）→ 線性 RGB（近似）
export function tempColor(T) {
  const t = T / 100;
  let r, g, b;
  if (t <= 66) { r = 255; g = 99.47 * Math.log(t) - 161.12; b = t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04; }
  else { r = 329.7 * Math.pow(t - 60, -0.1332); g = 288.12 * Math.pow(t - 60, -0.0755); b = 255; }
  const c = new THREE.Color(clamp(r, 0, 255) / 255, clamp(g, 0, 255) / 255, clamp(b, 0, 255) / 255);
  return c.convertSRGBToLinear();
}

// 凹凸不平的「蛋白質團塊」幾何
export function lumpyGeometry(radius, detail, amp, freq, seed = 0) {
  const g = new THREE.IcosahedronGeometry(radius, detail);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    const d = fbm3(n.x * freq + seed, n.y * freq, n.z * freq - seed, 3);
    v.copy(n).multiplyScalar(radius * (1 + amp * d));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// 「離畫面中心點」的 DOM 標籤
export function makeLabel(text, cls = '') {
  const el = document.createElement('div');
  el.className = 'lbl ' + cls;
  el.innerHTML = `<span>${text}</span>`;
  return el;
}
