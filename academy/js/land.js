// 地形：湖面 y＝0，城堡台地 y≈39.7。高度先算成 4 公尺網格，畫面與走動用同一份資料
export const YG = 39.7, G = 4, NB = [-300, -300, 320, 320];
const S = Math.sin, hy = Math.hypot, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
const h2 = (i, j) => { const s = S(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(h2(i, j), h2(i + 1, j), a), mix(h2(i, j + 1), h2(i + 1, j + 1), a), b); };
const fb = (x, z) => noise(x, z) * .55 + noise(x * 2.1 + 7, z * 2.1) * .28 + noise(x * 4.3, z * 4.3 + 3) * .17;
// 平整地：中心、半寬、高度、邊緣緩坡寬度
export const PADS = [{ id: 'vil', x: 150, z: 185, w: 50, d: 44, y: 22, k: 44 }, { id: 'fld', x: 212, z: -42, w: 66, d: 46, y: 30, k: 30 }, { id: 'gh', x: 116, z: 20, w: 20, d: 30, y: 36.6, k: 22 }, { id: 'barn', x: 116, z: -108, w: 24, d: 16, y: 32, k: 24 }, { id: 'dock', x: 247, z: 150, w: 18, d: 18, y: 26, k: 30 }, { id: 'circ', x: -40, z: -200, w: 20, d: 20, y: 40, k: 24 }, { id: 'mush', x: 60, z: -190, w: 18, d: 18, y: 38, k: 20 }, { id: 'drg', x: 190, z: -205, w: 24, d: 20, y: 46, k: 22 }];
const rr = (x, z, X, Z, w, d) => { const a = Math.max(0, Math.abs(x - X) - w), b = Math.max(0, Math.abs(z - Z) - d); return hy(a, b); };
// 湖：西側大湖，伸到城堡崖下
const shore = z => -104 - 34 * sm(20, 130, z) - 46 * sm(-40, -190, z) + 9 * S(z * .045) + 5 * S(z * .11 + 2);
export const ISL = [{ x: -235, z: 95, r: 19, h: 5 }, { x: -196, z: 176, r: 12, h: 3 }, { x: -262, z: -40, r: 15, h: 6 }];
function raw(x, z) {
  let h = 20 + 26 * fb(x * .008 + 4, z * .008 + 9) + 5 * fb(x * .03, z * .03); h += 40 * sm(150, 420, -z) * fb(x * .006 + 1, z * .006); h += 26 * sm(230, 440, x) * fb(x * .007, z * .007 + 5);
  const L = shore(z), dl = L - x; h = mix(h, -9, sm(-34, 14, dl)); if (dl > 0) h = Math.min(h, -1.2 - Math.min(9, dl * .2));
  for (const p of PADS) { const d = rr(x, z, p.x, p.z, p.w, p.d); h = mix(p.y, h, sm(0, p.k, d)); }
  // 城堡台地：西、北、南是斷崖，東側緩坡
  const d = rr(x, z, 2, -5, 76, 66) + (fb(x * .05, z * .05) - .5) * 5, east = sm(60, 110, x), south = sm(50, 80, z), k = mix(mix(13, 30, south * .3), 60, east); const t = d <= 1.5 ? 0 : sm(0, 1, (d - 1.5) / k); const low = x < 40 && z > 40 ? mix(h, Math.min(h, 6), sm(66, 84, z) * (1 - sm(104, 126, z)) * (1 - sm(46, 84, x))) : h; h = mix(YG, low, t);
  // 石橋對岸
  const q = rr(x, z, 0, 142, 9, 10); h = mix(39.2, h, sm(0, 26, q));
  for (const i of ISL) { const r = hy(x - i.x, z - i.z) + (fb(x * .1, z * .1) - .5) * 6; if (r < i.r * 1.6) h = Math.max(h, i.h * (1 - sm(i.r * .55, i.r * 1.5, r)) * 1.25 - 1.6 + (r < i.r * .6 ? .35 : 0)); } if (hy(x + 235, z - 95) < 12) h = 5;
  // 遠山與船屋洞口上方的崖壁
  { const r = hy(x - 10, z - 10); if (r > 380) h = Math.max(h, sm(380, 720, r) * (60 + 190 * fb(x * .0045 + 3, z * .0045)) - 14 * (1 - sm(380, 560, r))); }
  if (x > -101 && x < -60 && z > 2 && z < 42) h = Math.max(h, 24 + 10 * sm(-100, -80, x) + 7 * fb(x * .13, z * .13)); if (x < -102 && x > -130 && z > 0 && z < 46) h = Math.min(h, -2.5);
  return h;
}
const [X0, Z0, X1, Z1] = NB, NX = (X1 - X0) / G + 1, NZ = (Z1 - Z0) / G + 1, D = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) D[j * NX + i] = raw(X0 + i * G, Z0 + j * G);
for (let i = 0; i < NX; i++) for (const j of [0, NZ - 1]) { const q = i % 5; if (q) D[j * NX + i] = mix(raw(X0 + (i - q) * G, Z0 + j * G), raw(X0 + (i - q + 5) * G, Z0 + j * G), q / 5); } for (let j = 0; j < NZ; j++) for (const i of [0, NX - 1]) { const q = j % 5; if (q) D[j * NX + i] = mix(raw(X0 + i * G, Z0 + (j - q) * G), raw(X0 + i * G, Z0 + (j - q + 5) * G), q / 5); }
// 道路：先把沿線削平再畫石板
export const ROADS = [{ id: 'main', w: 4.4, p: [[0, 140], [6, 150], [28, 158], [62, 166], [104, 178]] }, { id: 'east', w: 3, p: [[72, 44], [86, 40], [97, 30], [101, 4], [104, -30], [112, -60], [114, -88]] }, { id: 'fld', w: 3, p: [[104, -30], [122, -36], [146, -42]] }, { id: 'dock', w: 3, p: [[196, 180], [214, 168], [232, 154]] }, { id: 'for', w: 2.6, p: [[96, -106], [76, -128], [62, -160], [60, -186]] }, { id: 'circ', w: 2.4, p: [[62, -160], [30, -180], [-4, -192], [-26, -198]] }, { id: 'drg', w: 2.4, p: [[66, -150], [104, -170], [140, -190], [168, -202]] }, { id: 'gh2', w: 3, p: [[98, 60], [116, 100], [136, 140]] }, { id: 'gh3', w: 3, p: [[86, 40], [98, 60]] }];
const cat = P => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(2, Math.ceil(hy(c[0] - b[0], c[1] - b[1]) / 3)); for (let k = 0; k < n; k++) { const t = k / n, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); o.push([f(0), f(1)]); } } o.push(P.at(-1)); return o; };
const tri = (x, z) => { const u = cl((x - X0) / G, 0, NX - 1.001), v = cl((z - Z0) / G, 0, NZ - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * NX + i; const A = D[k], B = D[k + 1], C = D[k + NX], E = D[k + NX + 1]; return a + b <= 1 ? A + (B - A) * a + (C - A) * b : E + (C - E) * (1 - a) + (B - E) * (1 - b); };
for (const r of ROADS) { r.q = cat(r.p); r.y = r.q.map(p => tri(...p)); for (let k = 0; k < 14; k++) for (let i = 1; i < r.y.length - 1; i++) r.y[i] = (r.y[i - 1] + r.y[i] * 2 + r.y[i + 1]) / 4; }
{ const W = new Float32Array(D.length).fill(1), T = new Float32Array(D.length); for (const r of ROADS) r.q.forEach((p, n) => { const R = r.w / 2 + 9; for (let j = Math.ceil((p[1] - R - Z0) / G); j <= (p[1] + R - Z0) / G; j++) for (let i = Math.ceil((p[0] - R - X0) / G); i <= (p[0] + R - X0) / G; i++) { if (i < 0 || j < 0 || i >= NX || j >= NZ) continue; const x = X0 + i * G, z = Z0 + j * G, d = hy(x - p[0], z - p[1]), w = sm(r.w / 2 + 2.6, R, d), k = j * NX + i; if (w < W[k]) { W[k] = w; T[k] = r.y[n]; } } }); for (let k = 0; k < D.length; k++) if (W[k] < 1) { const x = X0 + k % NX * G, z = Z0 + (k / NX | 0) * G; if (rr(x, z, 2, -5, 76, 66) > 2) D[k] = mix(T[k], D[k], W[k]); } }
// 房子底下的地面壓到地板以下
for (const [a, b, c, d, y] of [[104, 0, 114, 20, 36.7], [119, 0, 129, 20, 36.7], [104, 28, 124, 38, 36.7], [127, 29, 134, 37, 36.7], [100, -120, 122, -108, 32.1], [126, -119, 137, -109, 32.1], [152, -2, 164, 6, 30.1], [168, -2, 182, 6, 30.1], [106, 146, 194, 222, 22.1], [240, 146, 246, 155, 26.1]]) for (let j = Math.ceil((b - 4 - Z0) / G); j <= (d + 4 - Z0) / G; j++) for (let i = Math.ceil((a - 4 - X0) / G); i <= (c + 4 - X0) / G; i++) { const k = j * NX + i; if (D[k] > y - .1) D[k] = y - .1; }
export const roadD = (x, z) => { let b = 99; for (const r of ROADS) for (let i = 0; i < r.q.length; i += 2) { const d = hy(x - r.q[i][0], z - r.q[i][1]) - r.w / 2; if (d < b) b = d; } return b; };
// 高度：近處查網格，遠處直接算
export const H = (x, z) => x > X0 && x < X1 && z > Z0 && z < Z1 ? tri(x, z) : raw(x, z);
export const slope = (x, z) => { const e = 1.5; return hy(H(x + e, z) - H(x - e, z), H(x, z + e) - H(x, z - e)) / (2 * e); };
export const FI = [{ id: 'fla', x: -178, z: -128, y: 92, r: 17 }, { id: 'flb', x: -146, z: -152, y: 99, r: 10 }, { id: 'flc', x: -205, z: -158, y: 106, r: 11 }], FH = (f, x, z) => { const a = Math.atan2(z - f.z, x - f.x), R = f.r * (.94 + .06 * S(a * 3 + f.x) + .05 * S(a * 5)), d = hy(x - f.x, z - f.z) / R; return d > .97 ? null : f.y; }, FR = (f, a) => f.r * (.94 + .06 * S(a * 3 + f.x) + .05 * S(a * 5));
export const grid = { X0, Z0, NX, NZ, G, D, raw }, U = { cl, sm, mix, hy, h2, fb, rr };
