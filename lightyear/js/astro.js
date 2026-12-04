// 天文計算：時間、座標系、克卜勒軌道、自轉方向。
// 世界座標系 = J2000 黃道座標，但轉成 Three.js 的 Y 軸朝上：
//   world.x = 黃道 x（春分點方向），world.y = 黃道 z（黃道北極），world.z = −黃道 y
// 單位：公里。所有位置都用 JS 的 double 計算，渲染前才減去攝影機位置。

export const AU = 149597870.7;
export const LY = 9460730472580.8;
export const PC = 3.0856775814913673e13;
export const C = 299792.458; // km/s
export const DAY = 86400;
export const R_SUN = 695700;
export const R_EARTH = 6371;
export const R_JUP = 69911;
export const OBLIQ = 23.4392911 * Math.PI / 180;
const D2R = Math.PI / 180;

export const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);
export const daysSinceJ2000 = (ms) => (ms - J2000_MS) / 86400000;

// ---- 向量小工具（plain object，避免和 THREE 的 float 混淆） ----
export const v3 = (x = 0, y = 0, z = 0) => ({ x, y, z });
export const vadd = (a, b) => v3(a.x + b.x, a.y + b.y, a.z + b.z);
export const vsub = (a, b) => v3(a.x - b.x, a.y - b.y, a.z - b.z);
export const vscale = (a, s) => v3(a.x * s, a.y * s, a.z * s);
export const vlen = (a) => Math.hypot(a.x, a.y, a.z);
export const vdot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
export const vcross = (a, b) => v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
export const vnorm = (a) => { const l = vlen(a) || 1; return v3(a.x / l, a.y / l, a.z / l); };
export const vcopy = (o, a) => { o.x = a.x; o.y = a.y; o.z = a.z; return o; };

// 黃道直角座標 → 世界座標
export const eclToWorld = (x, y, z) => v3(x, z, -y);
// 赤道直角座標（ICRF）→ 世界座標
export function equToWorld(x, y, z) {
  const ce = Math.cos(OBLIQ), se = Math.sin(OBLIQ);
  const ye = y * ce + z * se;
  const ze = -y * se + z * ce;
  return eclToWorld(x, ye, ze);
}
// 赤經赤緯（度）→ 世界座標的單位向量
export function radecToWorld(raDeg, decDeg) {
  const ra = raDeg * D2R, dec = decDeg * D2R;
  return equToWorld(Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec));
}
export function parseRA(s) { const p = s.split(/\s+/).map(Number); return (p[0] + p[1] / 60 + p[2] / 3600) * 15; }
export function parseDec(s) {
  const neg = s.trim().startsWith('-');
  const p = s.replace(/[+-]/, '').split(/\s+/).map(Number);
  const v = p[0] + p[1] / 60 + p[2] / 3600;
  return neg ? -v : v;
}

// ---- 克卜勒方程 ----
export function solveKepler(M, e) {
  M = ((M + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  let E = e < 0.8 ? M : Math.PI * Math.sign(M || 1);
  for (let i = 0; i < 30; i++) {
    const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= d;
    if (Math.abs(d) < 1e-12) break;
  }
  return E;
}

// 由軌道要素算位置。a（任意長度單位）、e、i、node、argp（度）、M（弧度）
// 回傳在「參考平面」座標的 {x,y,z}（參考平面 = 黃道，或是母星的赤道）
export function orbitPos(a, e, iDeg, nodeDeg, argpDeg, M) {
  const E = solveKepler(M, e);
  const xv = a * (Math.cos(E) - e);
  const yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const i = iDeg * D2R, O = nodeDeg * D2R, w = argpDeg * D2R;
  const cO = Math.cos(O), sO = Math.sin(O), ci = Math.cos(i), si = Math.sin(i), cw = Math.cos(w), sw = Math.sin(w);
  const x = (cO * cw - sO * sw * ci) * xv + (-cO * sw - sO * cw * ci) * yv;
  const y = (sO * cw + cO * sw * ci) * xv + (-sO * sw + cO * cw * ci) * yv;
  const z = (sw * si) * xv + (cw * si) * yv;
  return { x, y, z };
}

// 沿著軌道取樣（畫軌道線用），回傳 n 個點（同一參考平面）
export function orbitSamples(a, e, iDeg, nodeDeg, argpDeg, n = 256) {
  const pts = [];
  for (let k = 0; k <= n; k++) {
    // 用偏近點角均勻取樣，橢圓在近日點附近才不會太稀疏
    const E = (k / n) * 2 * Math.PI;
    const M = E - e * Math.sin(E);
    pts.push(orbitPos(a, e, iDeg, nodeDeg, argpDeg, M));
  }
  return pts;
}

// JPL「行星近似位置」軌道要素（1800–2050 年適用），每個值為 [J2000 值, 每世紀變化]
// a(AU) e i L 近日點經度ϖ 升交點Ω
export const JPL = {
  mercury: [[0.38709927, 0.00000037], [0.20563593, 0.00001906], [7.00497902, -0.00594749], [252.25032350, 149472.67411175], [77.45779628, 0.16047689], [48.33076593, -0.12534081]],
  venus: [[0.72333566, 0.00000390], [0.00677672, -0.00004107], [3.39467605, -0.00078890], [181.97909950, 58517.81538729], [131.60246718, 0.00268329], [76.67984255, -0.27769418]],
  emb: [[1.00000261, 0.00000562], [0.01671123, -0.00004392], [-0.00001531, -0.01294668], [100.46457166, 35999.37244981], [102.93768193, 0.32327364], [0.0, 0.0]],
  mars: [[1.52371034, 0.00001847], [0.09339410, 0.00007882], [1.84969142, -0.00813131], [-4.55343205, 19140.30268499], [-23.94362959, 0.44441088], [49.55953891, -0.29257343]],
  jupiter: [[5.20288700, -0.00011607], [0.04838624, -0.00013253], [1.30439695, -0.00183714], [34.39644051, 3034.74612775], [14.72847983, 0.21252668], [100.47390909, 0.20469106]],
  saturn: [[9.53667594, -0.00125060], [0.05386179, -0.00050991], [2.48599187, 0.00193609], [49.95424423, 1222.49362201], [92.59887831, -0.41897216], [113.66242448, -0.28867794]],
  uranus: [[19.18916464, -0.00196176], [0.04725744, -0.00004397], [0.77263783, -0.00242939], [313.23810451, 428.48202785], [170.95427630, 0.40805281], [74.01692503, 0.04240589]],
  neptune: [[30.06992276, 0.00026291], [0.00859048, 0.00005105], [1.77004347, 0.00035372], [-55.12002969, 218.45945325], [44.96476227, -0.32241464], [131.78422574, -0.00508664]],
  pluto: [[39.48211675, -0.00031596], [0.24882730, 0.00005170], [17.14001206, 0.00004818], [238.92903833, 145.20780515], [224.06891629, -0.04062942], [110.30393684, -0.01183482]],
};

export function jplElements(key, d) {
  const T = d / 36525;
  const el = JPL[key].map(([v, r]) => v + r * T);
  const [a, e, i, L, varpi, node] = el;
  return { a, e, i, node, argp: varpi - node, M: (L - varpi) * D2R };
}

// 行星日心黃道位置（世界座標，km）
export function planetHelio(key, d) {
  const el = jplElements(key, d);
  const p = orbitPos(el.a * AU, el.e, el.i, el.node, el.argp, el.M);
  return eclToWorld(p.x, p.y, p.z);
}

// 以「近日點時刻」定義的小天體軌道（彗星、矮行星）
// el = { a(AU), e, i, node, argp, tp: 近日點的 JD 或年份, P: 週期（年，可省略，由 a 算） }
export function smallBodyHelio(el, d) {
  const P = el.P || Math.pow(el.a, 1.5);
  const tpDays = (el.tpYear - 2000.0) * 365.25 - 0.5;
  const M = 2 * Math.PI * ((d - tpDays) / (P * 365.25));
  const p = orbitPos(el.a * AU, el.e, el.i, el.node, el.argp, M);
  return eclToWorld(p.x, p.y, p.z);
}

// ---- 月球（Meeus 低精度公式，誤差約 0.3° 以內） ----
export function moonGeo(d) {
  const T = d / 36525;
  const Lp = (218.3164477 + 481267.88123421 * T) * D2R;
  const D = (297.8501921 + 445267.1114034 * T) * D2R;
  const M = (357.5291092 + 35999.0502909 * T) * D2R;
  const Mp = (134.9633964 + 477198.8675055 * T) * D2R;
  const F = (93.2720950 + 483202.0175233 * T) * D2R;
  const lon = Lp + D2R * (6.289 * Math.sin(Mp) + 1.274 * Math.sin(2 * D - Mp) + 0.658 * Math.sin(2 * D)
    + 0.214 * Math.sin(2 * Mp) - 0.186 * Math.sin(M) - 0.114 * Math.sin(2 * F));
  const lat = D2R * (5.128 * Math.sin(F) + 0.280 * Math.sin(Mp + F) + 0.277 * Math.sin(Mp - F) + 0.173 * Math.sin(2 * D - F));
  const dist = 385000.56 - 20905.355 * Math.cos(Mp) - 3699.111 * Math.cos(2 * D - Mp) - 2955.968 * Math.cos(2 * D) - 569.925 * Math.cos(2 * Mp);
  const x = dist * Math.cos(lat) * Math.cos(lon), y = dist * Math.cos(lat) * Math.sin(lon), z = dist * Math.sin(lat);
  return eclToWorld(x, y, z);
}

// ---- 自轉方向（IAU 自轉要素） ----
// 回傳 { pole, m, e }：北極方向、本初子午線方向、東經 90° 方向（皆為世界座標單位向量）
export function bodyFrame(poleRA, poleDec, W0, Wdot, d) {
  const p = radecToWorld(poleRA, poleDec);
  // 天球赤道的北極（ICRF z 軸）
  const zq = equToWorld(0, 0, 1);
  let Q = vcross(zq, p); // 自轉赤道在 ICRF 赤道上的升交點方向
  if (vlen(Q) < 1e-9) Q = equToWorld(1, 0, 0);
  Q = vnorm(Q);
  const W = ((W0 + Wdot * d) % 360) * D2R;
  const PQ = vcross(p, Q);
  const m = vnorm(vadd(vscale(Q, Math.cos(W)), vscale(PQ, Math.sin(W))));
  const e = vcross(p, m);
  return { pole: p, m, e };
}

// 以母星的赤道為參考平面的軌道 → 世界座標
export function fromEquatorFrame(frame, p) {
  // 參考平面座標 x → 升交點 Q，y → 赤道內 90°，z → 北極。這裡用本初子午線不轉動的版本
  const { pole, node, node90 } = frame;
  return vadd(vadd(vscale(node, p.x), vscale(node90, p.y)), vscale(pole, p.z));
}
export function equatorBasis(poleRA, poleDec) {
  const pole = radecToWorld(poleRA, poleDec);
  const zq = equToWorld(0, 0, 1);
  let node = vcross(zq, pole);
  if (vlen(node) < 1e-9) node = equToWorld(1, 0, 0);
  node = vnorm(node);
  return { pole, node, node90: vcross(pole, node) };
}

// 地球上某經緯度的方向（世界座標），用地球的自轉框架
export function latLonDir(frame, latDeg, lonDeg) {
  const la = latDeg * D2R, lo = lonDeg * D2R;
  const eq = vadd(vscale(frame.m, Math.cos(lo)), vscale(frame.e, Math.sin(lo)));
  return vnorm(vadd(vscale(eq, Math.cos(la)), vscale(frame.pole, Math.sin(la))));
}

// ---- 恆星：色指數 / 溫度 → RGB ----
export function tempToRGB(T) {
  // 近似黑體顏色（Tanner Helland 公式），回傳 0–1
  const t = Math.max(1000, Math.min(40000, T)) / 100;
  let r, g, b;
  if (t <= 66) { r = 255; g = 99.4708025861 * Math.log(t) - 161.1195681661; }
  else { r = 329.698727446 * Math.pow(t - 60, -0.1332047592); g = 288.1221695283 * Math.pow(t - 60, -0.0755148492); }
  if (t >= 66) b = 255; else if (t <= 19) b = 0; else b = 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const cl = (v) => Math.max(0, Math.min(255, v)) / 255;
  return [cl(r), cl(g), cl(b)];
}
export const ciToTemp = (ci) => 4600 * (1 / (0.92 * ci + 1.7) + 1 / (0.92 * ci + 0.62));

// ---- 格式化 ----
export function fmtDist(km) {
  const a = Math.abs(km);
  if (a < 1) return `${(km * 1000).toFixed(0)} 公尺`;
  if (a < 1e5) return `${fmtNum(km, a < 10 ? 2 : a < 100 ? 1 : 0)} 公里`;
  if (a < 1e8) return `${fmtNum(km / 1e4, a < 1e6 ? 2 : 1)} 萬公里`;
  if (a < 0.05 * LY) return `${fmtNum(km / AU, a < 10 * AU ? 3 : a < 1000 * AU ? 2 : 0)} AU`;
  return `${fmtNum(km / LY, a < 10 * LY ? 3 : 2)} 光年`;
}
export function fmtNum(v, dp = 0) {
  return v.toLocaleString('zh-TW', { minimumFractionDigits: dp, maximumFractionDigits: dp });
}
export function fmtDuration(sec) {
  const s = Math.abs(sec);
  if (s < 1) return `${(sec * 1000).toFixed(0)} 毫秒`;
  if (s < 60) return `${sec.toFixed(1)} 秒`;
  if (s < 3600) return `${Math.floor(s / 60)} 分 ${Math.round(s % 60)} 秒`;
  if (s < 86400) return `${Math.floor(s / 3600)} 小時 ${Math.round((s % 3600) / 60)} 分`;
  if (s < 86400 * 365.25) { const dd = s / 86400; return dd < 10 ? `${dd.toFixed(1)} 天` : `${Math.round(dd)} 天`; }
  const y = s / (86400 * 365.25);
  return y < 100 ? `${y.toFixed(y < 10 ? 2 : 1)} 年` : `${fmtNum(y, 0)} 年`;
}
export function fmtSpeed(kms) {
  const a = Math.abs(kms);
  if (a < 1) return `${(kms * 1000).toFixed(0)} 公尺/秒`;
  if (a < 1e4) return `${fmtNum(kms, a < 10 ? 2 : a < 100 ? 1 : 0)} 公里/秒`;
  if (a < 0.5 * C) return `${fmtNum(kms / 1e4, 1)} 萬公里/秒`;
  return `光速 × ${fmtC(kms / C)}`;
}
export function fmtC(x) {
  if (x < 10) return x.toFixed(2);
  if (x < 1e4) return fmtNum(x, 0);
  if (x < 1e8) return `${fmtNum(x / 1e4, 1)} 萬`;
  return `${fmtNum(x / 1e8, 2)} 億`;
}
