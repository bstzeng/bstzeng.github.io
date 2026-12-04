// 程序生成的星球貼圖（等距圓柱投影），給沒有真實照片貼圖的衛星、矮行星與系外行星使用
import * as THREE from 'three';

function hash3(x, y, z, s) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + s * 1013904223) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}
function vnoise(x, y, z, s) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => hash3(xi + dx, yi + dy, zi + dz, s);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v),
    l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w);
}
function fbm(x, y, z, s, oct = 5) {
  let a = 0.5, f = 1, t = 0, n = 0;
  for (let i = 0; i < oct; i++) { t += a * vnoise(x * f, y * f, z * f, s + i * 17); n += a; a *= 0.5; f *= 2.03; }
  return t / n;
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const clamp01 = (v) => Math.max(0, Math.min(1, v));

const STYLES = {
  rock: { a: '#5e574f', b: '#9b9184', scale: 3, craters: 40 },
  cratered: { a: '#7d7872', b: '#cfcac2', scale: 3, craters: 90 },
  icy: { a: '#a9a7a2', b: '#efede8', scale: 2.5, craters: 50 },
  ceres: { a: '#6f6c68', b: '#a29e98', scale: 3, craters: 70, spots: '#f6f4ee' },
  vesta: { a: '#6e655a', b: '#b8ab98', scale: 3, craters: 60 },
  mimas: { a: '#9e9b96', b: '#d8d5d0', scale: 3, craters: 80, big: true },
  enceladus: { a: '#d9e2ea', b: '#ffffff', scale: 2, craters: 25, cracks: '#a9cbe0' },
  io: { a: '#c9a53a', b: '#f2e48a', scale: 3, spots: '#3a2a10', spots2: '#e06a2a' },
  europa: { a: '#cdbfa6', b: '#f2ece0', scale: 2, cracks: '#8a5a3a' },
  ganymede: { a: '#5f5649', b: '#b9ad9c', scale: 2, craters: 50 },
  callisto: { a: '#3e372f', b: '#7d7062', scale: 3, craters: 120, bright: true },
  titan: { a: '#c27f2e', b: '#e2ad5a', scale: 1.2, bands: 0.15 },
  iapetus: { a: '#2b241c', b: '#e8e4dc', scale: 3, craters: 50, twoTone: true },
  miranda: { a: '#8f8a83', b: '#d2cdc6', scale: 4, craters: 30, patch: true },
  triton: { a: '#c9aaa0', b: '#f1e3dc', scale: 3, craters: 10 },
  pluto: { a: '#8a6a4a', b: '#e9dcc8', scale: 2.5, craters: 30, heart: true },
  charon: { a: '#7b7772', b: '#bdb8b2', scale: 3, craters: 50, redPole: true },
  makemake: { a: '#a8684a', b: '#e6c2a6', scale: 2.5, craters: 15 },
  eris: { a: '#d8d6d2', b: '#ffffff', scale: 2.5, craters: 10 },
  sedna: { a: '#7d2e18', b: '#c9633f', scale: 2.5, craters: 15 },
  comet: { a: '#2c2a28', b: '#5c5853', scale: 4, craters: 10 },
};

function exoStyle(kind, seed) {
  const r = (k) => hash3(Math.floor(seed * 100), k, 7, 3);
  if (kind === 'gas') {
    const pal = [['#b07a48', '#f0d9b0'], ['#6f86b8', '#d8e4f5'], ['#9c6b8a', '#efd5e0'], ['#a39a6a', '#efe9c8']][Math.floor(r(1) * 4)];
    return { a: pal[0], b: pal[1], bands: 1, scale: 1.5 };
  }
  if (kind === 'neptune') return { a: r(2) > 0.5 ? '#3a64b8' : '#4a8a9a', b: '#a9d6f0', bands: 0.4, scale: 1.5 };
  const pal = [['#4a2a1a', '#d08a5a'], ['#3a3a40', '#a0a0a8'], ['#5a3020', '#f0a050'], ['#2a4a6a', '#c8d8e0'], ['#6a5a3a', '#d8c8a0']][Math.floor(r(3) * 5)];
  return { a: pal[0], b: pal[1], scale: 2.5, craters: 20, lava: r(4) > 0.7 };
}

export function makeProcTexture(style, seed = 1, W = 512) {
  const st = style.startsWith('exo-') ? exoStyle(style.slice(4), seed) : (STYLES[style] || STYLES.rock);
  const H = W / 2;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(W, H);
  const A = hex(st.a), B = hex(st.b);
  const s = Math.floor(seed * 7) + 3;
  for (let y = 0; y < H; y++) {
    const lat = (0.5 - (y + 0.5) / H) * Math.PI;
    const cl = Math.cos(lat), sl = Math.sin(lat);
    for (let x = 0; x < W; x++) {
      const lon = ((x + 0.5) / W) * 2 * Math.PI - Math.PI;
      const px = cl * Math.cos(lon), py = sl, pz = cl * Math.sin(lon);
      let t;
      if (st.bands !== undefined) {
        const turb = fbm(px * 3, py * 3, pz * 3, s, 4);
        const band = Math.sin((py + turb * 0.12 * st.bands) * (10 + seed % 7) * st.bands * 3 + seed);
        t = clamp01(0.5 + 0.35 * band * st.bands + (turb - 0.5) * 0.5);
      } else {
        t = fbm(px * st.scale, py * st.scale, pz * st.scale, s, 6);
        t = clamp01((t - 0.3) * 1.8);
      }
      if (st.twoTone) t = clamp01(t * 0.3 + (px > -0.2 + 0.3 * fbm(px * 4, py * 4, pz * 4, s + 5, 3) ? 0.05 : 0.85));
      if (st.heart) {
        // 冥王星的心形平原（湯博區）大致在經度 180°、北緯 20° 附近
        const hx = Math.cos(0.35) * Math.cos(Math.PI), hz = Math.cos(0.35) * Math.sin(Math.PI), hy = Math.sin(0.35);
        const dd = Math.hypot(px - hx, py - hy, pz - hz);
        if (dd < 0.55 + 0.08 * fbm(px * 6, py * 6, pz * 6, s, 3)) t = 0.95;
        if (Math.abs(py) < 0.3 && dd > 0.9) t *= 0.45; // 赤道附近的暗紅色地帶
      }
      if (st.redPole && py > 0.75) t *= 0.6;
      if (st.patch) t = clamp01(t + (fbm(px * 1.5, py * 1.5, pz * 1.5, s + 9, 2) > 0.55 ? 0.25 : -0.1));
      let c = mix(A, B, t);
      if (st.redPole && py > 0.75) c = mix(c, [120, 60, 40], 0.6);
      if (st.lava) { const l = fbm(px * 8, py * 8, pz * 8, s + 3, 3); if (l > 0.62) c = mix(c, [255, 120, 40], clamp01((l - 0.62) * 6)); }
      const i = (y * W + x) * 4;
      img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  let rnd = (s * 9301 + 49297) % 233280;
  const rand = () => (rnd = (rnd * 9301 + 49297) % 233280) / 233280;
  if (st.craters) {
    for (let k = 0; k < st.craters; k++) {
      const x = rand() * W, y = H * (0.1 + 0.8 * rand());
      const r = Math.pow(rand(), 3) * W * 0.03 + 1.5;
      const stretch = 1 / Math.max(0.25, Math.cos((0.5 - y / H) * Math.PI));
      ctx.save();
      ctx.translate(x, y); ctx.scale(stretch, 1);
      const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
      const bright = st.bright && rand() > 0.6;
      g.addColorStop(0, bright ? 'rgba(255,255,250,0.55)' : 'rgba(0,0,0,0.28)');
      g.addColorStop(0.8, 'rgba(0,0,0,0.12)');
      g.addColorStop(0.92, 'rgba(255,255,255,0.22)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (st.big) {
      const x = W * 0.3, y = H * 0.48, r = W * 0.06;
      const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,0.25)'); g.addColorStop(0.15, 'rgba(0,0,0,0.35)');
      g.addColorStop(0.85, 'rgba(0,0,0,0.25)'); g.addColorStop(0.95, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (st.spots) {
    ctx.fillStyle = st.spots;
    const n = st.spots2 ? 60 : 6;
    for (let k = 0; k < n; k++) {
      ctx.globalAlpha = st.spots2 ? 0.5 + rand() * 0.4 : 0.8;
      ctx.fillStyle = st.spots2 && rand() > 0.6 ? st.spots2 : st.spots;
      const r = (st.spots2 ? 2 + rand() * 6 : 1.5 + rand() * 2) * W / 512;
      ctx.beginPath(); ctx.arc(rand() * W, H * (0.15 + 0.7 * rand()), r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (st.cracks) {
    ctx.strokeStyle = st.cracks;
    ctx.lineWidth = Math.max(1, W / 500);
    for (let k = 0; k < (style === 'europa' ? 90 : 14); k++) {
      ctx.globalAlpha = 0.25 + rand() * 0.4;
      ctx.beginPath();
      let x = rand() * W, y = rand() * H;
      ctx.moveTo(x, y);
      const ang = rand() * Math.PI * 2;
      for (let j = 0; j < 8; j++) { x += Math.cos(ang + (rand() - 0.5) * 0.6) * W * 0.04; y += Math.sin(ang + (rand() - 0.5) * 0.6) * W * 0.02; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 柔和的圓形光暈（太陽、恆星的光芒）
export function makeGlowTexture() {
  const S = 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.08, 'rgba(255,255,255,0.75)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.22)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.05)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(cv);
  return t;
}
