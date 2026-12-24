// 競技場平面：80 個拱跨（u）× 自競技場邊緣向外的進深（s，公尺）× 高度（y）。同一份資料產生模型、走動範圍與地圖。
// u=0 東、20 南、40 西、60 北；+x 東、+z 南
export const AX = 41.5, AZ = 24.5, S_OUT = 53, NB = 80;
export const Y2 = 11.3, YM = 19.3, Y3 = 23.2, Y4 = 35, Y5 = 45.2, YT = 48.5, YH = -6.2;
const M = 7200, PH = new Float64Array(NB * 20 + 1); // φ(u)：外圈等弧長
const nrm = f => { const c = AZ * Math.cos(f), s = AX * Math.sin(f), l = Math.hypot(c, s); return [c / l, s / l]; };
{ const L = [0]; let p = null; for (let i = 0; i <= M; i++) { const f = i / M * 2 * Math.PI, n = nrm(f), q = [AX * Math.cos(f) + n[0] * S_OUT, AZ * Math.sin(f) + n[1] * S_OUT]; if (p) L.push(L[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; } let j = 0; for (let i = 0; i < PH.length; i++) { const t = L[M] * i / (PH.length - 1); while (j < M - 1 && L[j + 1] < t) j++; PH[i] = (j + (t - L[j]) / (L[j + 1] - L[j])) / M * 2 * Math.PI; } }
export const phi = u => { u = ((u % NB) + NB) % NB * 20; const i = Math.floor(u); return PH[i] + (PH[i + 1] - PH[i]) * (u - i); };
export const W = (u, s) => { const f = phi(u), n = nrm(f); return [AX * Math.cos(f) + n[0] * s, AZ * Math.sin(f) + n[1] * s]; };
// 拱跨的局部座標：E 起點、N 向外、T 沿 u 增加方向
export const BAY = Array.from({ length: NB }, (_, k) => { const f = phi(k), n = nrm(f); return { E: [AX * Math.cos(f), AZ * Math.sin(f)], N: n, T: [-n[1], n[0]] }; });
export const loc = (k, t, s) => { const b = BAY[(k + NB) % NB]; return [b.E[0] + b.N[0] * s + b.T[0] * t, b.E[1] + b.N[1] * s + b.T[1] * t]; };
const HB = BAY.map((b, k) => [0, S_OUT].map(s => { const p = W(k + .5, s), q = W(k - .5, s); return Math.hypot(p[0] - q[0], p[1] - q[1]) / 2; }));
export const bw = (k, s) => { const h = HB[(k + NB) % NB]; return h[0] + (h[1] - h[0]) * s / S_OUT; }; // 半跨寬
export function US(x, z) { const px = Math.abs(x), pz = Math.abs(z); let tx = .707, tz = .707; for (let i = 0; i < 4; i++) { const X = AX * tx, Z = AZ * tz, ex = (AX * AX - AZ * AZ) * tx ** 3 / AX, ez = (AZ * AZ - AX * AX) * tz ** 3 / AZ, rx = X - ex, rz = Z - ez, qx = px - ex, qz = pz - ez, r = Math.hypot(rx, rz), q = Math.hypot(qx, qz) || 1e-9; tx = Math.min(1, Math.max(0, (qx * r / q + ex) / AX)); tz = Math.min(1, Math.max(0, (qz * r / q + ez) / AZ)); const t = Math.hypot(tx, tz) || 1; tx /= t; tz /= t; }
  let f = Math.atan2(tz, tx); if (x < 0) f = Math.PI - f; if (z < 0) f = 2 * Math.PI - f; f = (f + 2 * Math.PI) % (2 * Math.PI); let a = 0, b = PH.length - 1; while (b - a > 1) { const m = (a + b) >> 1; PH[m] <= f ? a = m : b = m; } const u = (a + (f - PH[a]) / (PH[b] - PH[a])) / 20, d = Math.hypot(px - AX * tx, pz - AZ * tz), ins = (x / AX) ** 2 + (z / AZ) ** 2 < 1; return [u, ins ? -d : d]; }
// ---------- 每跨的用途 ----------
export const j20 = k => ((k % 20) + 20) % 20, m20 = k => { const j = j20(k); return Math.min(j, 20 - j); };
export const axis = k => j20(k) == 0, EW = k => { k = (k + NB) % NB; return k == 0 || k == 40; };
export const N_ = k => { k = (k + NB) % NB; return k >= 44 && k <= 76; }; // 外牆現存範圍：入口 XXIII–LIIII
export const num = k => { k = (k + NB) % NB; if (axis(k)) return 0; let n = 0; for (let i = 21; ; i++) { if (!axis(i % NB)) n++; if (i % NB == k) return n; } };
export const roman = n => { let s = ''; for (const [v, c] of [[50, 'L'], [10, 'X'], [5, 'V'], [1, 'I']]) while (n >= v) { s += c; n -= v; } return s; }; // 古羅馬人寫 IIII，不寫 IV
const kmd = k => (k + NB) % NB == 21; const Z1 = ['A', 'P', 'U', 'u', 'D', 'P', 'U', 'u', 'D', 'P', 'D'], Z2 = ['A', 'P', 'V', 'C', 'P', 'V', 'C', 'P', 'V', 'C', 'P'], L2 = ['G', 'G', 'V', 'e', 'S', 'G', 'V', 'e', 'S', 'G', 'X'], L3 = ['', 'T', 'M', '', 'W', 'T', 'M', '', 'W', 'T', ''];
export const z1 = k => kmd(k) ? 'K' : Z1[m20(k)], z2 = k => { const j = j20(k); if ((j == 1 || j == 19) && EW(j == 1 ? k - 1 : k + 1)) return 'H'; return Z2[m20(k)]; }, l2 = k => L2[m20(k)], l3 = (k, A = 1) => { const t = L3[m20(k)]; k = (k + NB) % NB; return t == 'W' && !A && (k < 48 || k > 72) ? '' : t; };
export const gate = u => { const a = ((u % 40) + 40) % 40; return a < 1.5 || a > 38.5; }; // 東西兩端的大門：三跨合為一道
// 看台高度（古代）
export const seatY = s => s < 5.6 ? 3.8 + Math.floor(Math.max(0, s - .4) / 1.3) * .3 : s < 7.2 ? 5 : s < 20 ? 5 + (Math.floor((s - 7.2) / .8 + 1e-6) + 1) * .394 : s < 23.4 ? Y2 : s < 34.45 ? 12.8 + (Math.floor((s - 23.4) / .65 + 1e-6) + 1) * .45 : 20.45;
export const slopeY = s => s < 7.2 ? 5 : s < 20 ? 5.2 + (s - 7.2) * .4925 : s < 23.4 ? Y2 : 13 + (s - 23.4) * .692;
export const KM = 21, KS = 76; // 康茂德通道所在的跨、終點進深
export const HV = .95, HG = 1; // 看台出口半寬
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rmp = (s, s0, y0, s1, y1) => y0 + (y1 - y0) * cl((s - s0) / (s1 - s0));
export const ARX = 23.5; // 現代：東側重建的部分競技場地面
export const ell = (x, z, a, b) => (x / a) ** 2 + (z / b) ** 2;
// ---------- 地面：回傳 [[y, 斜面, 淨高]…] ----------
export function floors(A, x, z, us = US(x, z)) { const [u, s] = us, o = []; if (s > 33 && s < KS && Math.abs(u - KM) < 1.2) { const b = BAY[KM], t = (x - b.E[0]) * b.T[0] + (z - b.E[1]) * b.T[1]; if (Math.abs(t) < 1.5) o.push([YH, 0, 2.6]); } if (s > S_OUT + 1.6) { o.push([-.35]); return o; } const k = Math.round(u) % NB, up = (y, r, c) => o.push([y, r, c]);
  if (s < 0) { if (A || x > ARX) up(0); up(YH); return o; }
  const b = BAY[k], t = (x - b.E[0]) * b.T[0] + (z - b.E[1]) * b.T[1], T1 = z1(k), T2 = z2(k), a = Math.abs(t), nn = A || N_(k), gt = gate(u);
  if (!nn && s > 46.05) { up(s > 47.6 ? -.35 : 0); return o; } if (s >= S_OUT) { up(0); return o; }
  if (s < 9.4 && gt && EW(Math.round(u / 40) * 40)) up(YH, 0, 3);
  if (s < 9.2) { up(0); if (A) { if (s < 5.6 && Math.abs((k % 40) - 20) < 2) up(5.02, 1); else if (T2 == 'V' && a < HV && s > 7.2) up(5); else if (!(gt && s < 9.2 && u > -1)) up(seatY(s), 1); else if (gt) up(seatY(s), 1); } return o; }
  if (s < 18.8) { if (T2 == 'V') up(rmp(s, 18.6, 0, 9.6, 5), 1); else if (T2 == 'H') { up(rmp(s, 18.4, 0, 9.4, YH), 1); } else up(0); if (A && !(T2 == 'V' && a < HV && s < 11.6)) up(seatY(s), 1); return o; }
  if (s < 23.2) { up(0); up(Y2, 0); if (A && s < 20) o[1] = [seatY(s), 1]; if (A && l2(k) == 'V' && a < HV && s > 22) o[1] = [rmp(s, 22, Y2, 23.4, 12.8), 1]; return o; }
  const t2 = l2(k);
  if (s < 39.3) { if (T1 == 'P' || T1 == 'A') up(0); else if (T1 == 'K') { if (s < 33.6) up(rmp(s, 24, 0, 33.4, YH), 1); } else if (T1 == 'U') up(s < 27.4 ? 5.65 : rmp(s, 39, 0, 27.4, 5.65), 1); else if (T1 == 'u') up(s < 27.4 ? 5.65 : rmp(s, 27.4, 5.65, 39, Y2), 1); else if (T1 == 'D') up(rmp(s, 39.1, 0, 24, Y2), 1);
    if (t2 == 'G') up(Y2); else if (t2 == 'V') { up(rmp(s, 39, Y2, 30.6, 16.4), 1); if (A && a < HV && s < 23.4) up(12.8, 1); } else if (t2 == 'S' && s > 31.6) up(s < 33.3 ? 15.3 : t < 0 ? rmp(s, 39, Y2, 33.3, 15.3) : rmp(s, 33.3, 15.3, 39, YM), 1);
    if (A && s < 35.4) { const cut = (t2 == 'G' || T1 == 'D') && s < 25.2 && a < HG || t2 == 'V' && s > 28.9 && s < 33.4 && a < HV || t2 == 'V' && s < 23.4 && a < HV; if (!cut) up(seatY(s), 1); }
    top(s); return o; }
  function top(s) { const t3 = l3(k, A); if (s < 35.3) return; const T = t3 == 'T' && a < 1.1 && s < 39.6; if (T) { up(rmp(s, 35.3, 20.45, 39.6, Y3), 1); if (A && s > 36.2) up(Y4); return; } if (s < 36.2) return; if (s > 39.3 && s < 43.7 && !(t3 == 'M' && t < 0 && s < 43)) up(YM); if (t3 == 'M' && t < 0 && s > 37 && s < 43) up(rmp(s, 43, YM, 37, Y3), 1); else if (t3 == 'W' && s < 43.6) { if (t < 0) { up(s < 37.6 ? 26.4 : s > 42.2 ? Y3 : rmp(s, 42.2, Y3, 37.6, 26.4), 1); if (nn) up(s < 37.6 ? 32.8 : rmp(s, 42.2, 29.6, 37.6, 32.8), 1); } else { up(s < 37.6 ? 26.4 : rmp(s, 37.6, 26.4, 42.2, 29.6), 1); if (nn) up(rmp(s, 37.6, 32.8, 40.8, Y4), 1); } if (s > 42.2) up(29.6, 1); return; } else up(Y3); if (nn && (A || s > 40.8)) up4(s); }
  function up4(s) { const t3 = l3(k, A); if (!A) { if (k > 45 && k < 75) up(Y4); return; } up(s < 43.7 ? Y4 : s < 48.5 ? Y4 + (Math.floor((s - 43.7) / .6 + 1e-6) + 1) * .45 : 38.6, s > 43.7); const R = roofStair(k) && a < .9; if (R && s > 40.5 && s < 49.9) up(rmp(s, 49.9, 38.6, 40.5, Y5), 1); if (!(R && s > 40.5 && s < 45.4)) up(Y5); }
  // 走廊二、柱列二、走廊一、外牆拱洞
  up(0); up(Y2); if (s < 43.7) { top(s); return o; } if (nn) { up(Y3); if (s < 50.9) up4(s); } return o; }
export const roofStair = k => m20(k) == 5;
// ---------- 牆：碰撞 ----------
const C = [0, 0, 0, 0]; const box = (x, z) => { C[0] = x - .05; C[1] = z - .05; C[2] = x + .05; C[3] = z + .05; return C; };
export const HWR = [.55, .35]; // 放射牆半厚：外圈、內圈
export const open3 = k => { const t = z1(k); return t == 'u' ? 0 : 2; }, open5 = k => { const T = z2(k); return Math.min(bw(k, 18.8) - .55, T == 'C' ? .9 : 1.5); };
export function walls(A, x, z, y, m, head, us = US(x, z)) { const [u, s] = us; const H = y + head, L = y + .5, on = (a, b) => H > a && L < b, hit = () => box(x, z);
  if (s < 1.6 && y < -3) return hyp(A, x, z, y, m, H, L, u, s) ? hit() : null; if (y < -1 && s > 23.6 && s < KS + 2 && Math.abs(u - KM) < 1.4) { const b = BAY[KM], t = Math.abs((x - b.E[0]) * b.T[0] + (z - b.E[1]) * b.T[1]); return t > (s < 33.5 ? Math.min(1.5, bw(KM, s) - .6) : 1.35) - m || s > KS - .4 - m ? hit() : null; } if (s > S_OUT + m || s < -m) return null;
  const k = Math.round(u) % NB, b = BAY[k], t = (x - b.E[0]) * b.T[0] + (z - b.E[1]) * b.T[1], a = Math.abs(t), w = bw(k, Math.max(0, s)), nn = A || N_(k), T1 = z1(k), T2 = z2(k), t2 = l2(k), t3 = l3(k, A), side = t > 0 ? k : k - 1, gt = gate(u), kk = (k + 1) % NB;
  if (!A && s > 46 - m && (k == 43 || k == 77) && y < 30) return hit(); const ring = (s0, s1, y0, y1, hw, top = 99) => s > s0 - m && s < s1 + m && on(y0, y1) && (hw <= 0 || a > hw - m || H > top), rad = (s0, s1, y0, y1, h) => s > s0 && s < s1 && on(y0, y1) && w - a < h + m, pair = (p, q) => { const i = (side + NB) % NB, A1 = z1(i), B1 = z1(i + 1); return A1 == p && B1 == q || A1 == q && B1 == p; };
  // 地下通道與大門
  if (y < -1 && s < 18.8) { if (s < 9.4) { const g = Math.abs(((u + 20) % 40) - 20) * 1; return (1.5 - g) * 2 * w < .35 + m ? hit() : null; } return T2 != 'H' || a > w - .35 - m ? hit() : null; }
  if (s < 9.2) { if (y < 3) { if (A) { const g = gt ? (() => { const v = ((u + 20) % 40) - 20; return (1.5 - Math.abs(v)) * 2 * w < .3 + m; })() : 1; if (s < .9 + m && g) return hit(); if (s > 2.8 - m && s < 5.2 + m && g) return hit(); } else { if (s < .35 && s > -.35 && !(x > ARX + .5 && gt)) return hit(); if (s > 5 - m && s < 5.6 + m && !gt && m20(k) % 3 != 1) return hit(); } if (s > 9.2 - .35 - m && !(T2 == 'P' || T2 == 'A' ? a < open5(k) - m : gt && T2 != 'H')) return hit(); if (T2 == 'H' && s > 8.85 - m) return hit(); return null; }
    if (s < .4 + m) return hit(); if (T2 == 'V' && s > 7.2 && s < 9.2 && Math.abs(a - HV) < .12 + m && y < 5.2) return hit(); if (T2 != 'V' || a > HV) return null; return null; }
  if (s < 23.2 && y < seatLow(s)) { // 地面層內圈
    if (s < 18.8) { if (w - a < .35 + m) return hit(); if (s < 9.2 + .35 + m && y < 3 && !(T2 == 'P' || T2 == 'A')) return hit(); if (T2 == 'V' && s < 11.6 && a > HV - m && y > 2.6) return hit(); if (s > 18.4 - m && a > open5(k) - m) return hit(); if (s > 17.6 && T2 == 'H' && y < -1.8) return hit(); }
    else if (s < 18.8 + .4 + m && a > open5(k) - m) return hit(); if (s > 22.8 - m && !((T1 == 'P' || T1 == 'A' || T1 == 'K') && a < 1.7 - m) && !(A && gt && 0)) return hit(); return null; }
  if (s < 23.6) { if (s < 23.2 && y < 9) return null; if (A) { if (s > 23 - m && s < 23.45 && y < 12.7 && !((t2 == 'G' || T1 == 'D') && a < HG - m) && !(t2 == 'V' && a < HV - m)) return hit(); if (s > 23.4 && y < 9 && !((T1 == 'P' || T1 == 'A' || T1 == 'K') && a < 1.7 - m)) return hit(); return null; } if (y > 9) { if (s < 18.8 + .25 && y > 9) return hit(); if (s > 23 - m && !((t2 == 'G' || T1 == 'D') && a < HG - m)) return hit(); return null; } return !((T1 == 'P' || T1 == 'A' || T1 == 'K') && a < 1.7 - m) ? hit() : null; }
  if (s < 39.3) { const under = s > 35.4 ? 17.6 : slopeY(s) - .9;
    if (y < under - .6) { // 看台下方的放射空間
      if (s < 24 + m && T1.toLowerCase() == 'u') return hit(); if (y < Y2 - .3 || T1 == 'u' && y < Y2 + .1 || T1 == 'D') { if (w - a < .55 + m && !(pair('U', 'u') && s > 24.2 && s < 27.2 && y > 5 && y < 6.2)) { if (!(T1 == 'D' && t2 == 'S' && y > Y2 - .1 && s > 31)) return hit(); if (w - a < .55 + m) return hit(); } if (T1 == 'D' && s < 25.2 && a > HG - m) return hit(); if (T1 == 'u' && y < 5) return hit(); if (T1 == 'K' && a > 1.5 - m) return hit(); if (T1 == 'D' && t2 == 'S' && y > Y2 - .1 && s > 31.4) { if (a < .18 + m && s > 33.3) return hit(); if (s < 31.7 + m) return hit(); if (t > 0 && y < 15) return hit(); } if (s > 38.9 - m && a > (y < 5 ? 2 : y < 13 ? 1.7 : 9) - m) return hit(); return null; }
      if (w - a < .55 + m) return hit(); if (t2 == 'V' && s < 33.4 && a > HV - m) return hit(); if (t2 == 'V' && s < 28.9 + m) return hit(); if (t2 == 'G' && s < 25.4 && a > HG - m) return hit(); if (s > 38.9 - m && a > 1.7 - m) return hit(); if (t2 == 'X' || t2 == 'e' && T1 != 'u') return hit(); return null; }
    if (s < 35.4 - m) { if (A && t2 == 'V' && s > 28.7 && s < 33.6 && y < seatY(s) - .1) return a > HV - m ? hit() : null; if (A && s < 25.4 && y < 12.6) return a > HG - m ? hit() : null; if (t2 == 'S' && y < 16) return w - a < .55 + m || s < 31.7 + m || a < .18 + m && s > 33.3 ? hit() : null; return A ? null : t2 == 'S' && y < 18 ? null : hit(); }
    if (s < 36.2 + m && y < Y4 - 1) { if (t2 == 'S' && y < Y3 - 3 && w - a > .55 + m && t > 0 && s < 36.2) return a < .18 + m ? hit() : null; if (t3 == 'T' && a < 1 - m && y < Y3 + .3) return null; if (t2 == 'S' && y < YM + .1 && y > 15) return t > .18 + m && w - a > .55 + m ? null : hit(); return hit(); }
    return upper(); }
  function upper() { // 夾層、第三層以上
    if (y < Y3 - .25 && y > 17) { if (t3 == 'T' && s < 39.6) return a > 1 - m ? hit() : null; if (t2 == 'S' && s < 39.4) return t > .18 + m && w - a > .55 + m ? null : hit(); if (s < 39.3 + .4) return t3 == 'M' && t < -m * .5 && w - a > .5 + m ? null : hit(); if (t3 == 'M' && s < 43 && Math.abs(t) < .1 + m && y > YM + .5) return hit(); if (s > 43.7 - m) return hit(); return null; }
    if (y < Y4 - .6) { if (t3 == 'T' && s > 36 && s < 39.6 && Math.abs(a - 1.15) < .1 + m && y > Y3 - .3) return hit(); if (t3 == 'M' && y > Y3 - .3) { if (s > 37 && s < 43.1 + m && Math.abs(t) < .08 + m) return hit(); if (Math.abs(s - 43.05) < m + .05 && t < 0) return hit(); if (t < 0 && s > 37 && s < 43 && w - a < .1 + m) return hit(); } if (t3 == 'W') { if (s < 43.7 && w - a < .25 + m) return hit(); if (a < .12 + m && s > 37.6 && s < 42.2) return hit(); if (t > 0 && y < 24.5) return hit(); if (s > 43.4 && y > Y3 + .5) return hit(); if (t < 0 && s > 42.2 && s < 42.5 && y < 26 && 0) return hit(); } else if (s < 43.7 && w - a < .25 + m && (l3(side, A) == 'W' || l3(side + 1, A) == 'W')) return hit(); if (!nn && s > 43.4) return hit(); }
    else if (!A) { if (s < 40.8 + m * .5 && t3 != 'W') return hit(); if (t3 == 'W') { if (t < 0 && s < 43.6 + m) return hit(); if (Math.abs(t) < .1 + m && s < 43.7) return hit(); if (s < 43.6 && w - a < .1 + m) return hit(); } if ((k == 46 && t < -w + .4 + m) || (k == 74 && t > w - .4 - m)) return hit(); }
    else { if (y < Y4 + .3 && t3 == 'W' && s < 43.7) { if (t < 0 && s < 43.6 || s < 40.8 && Math.abs(t) < .1 + m) return hit(); if (Math.abs(t) < .1 + m) return hit(); if (s < 40.8 && w - a < .1 + m) return hit(); } if (s < 36.7 + m) return hit(); if (roofStair(k) && s > 40.4 && s < 49.9 && Math.abs(a - .95) < .06 + m && y < Y5 - .3) return hit(); if (y > Y5 - .3) { if (s < 37) return hit(); if (roofStair(k) && s > 45.3 - m && s < 45.6 && a < 1 && 0) return hit(); if (roofStair(k) && s > 40.6 && s < 45.4 && Math.abs(a - .95) < .06 + m) return hit(); if (s > 50.5 - m) return hit(); } if (s > 50.7 - m) return hit(); }
    return null; }
  if (y < 9) { if (ring(39.3, 40.1, 0, Y2, T1 == 'u' || T1 == 'K' ? 0 : 2)) return hit(); if (nn) { if (ring(43.7, 46, 0, Y2, Math.min(1.95, w - .9))) return hit(); if (ring(50.6, 53, 0, Y2, 2.1)) return hit(); } else if (ring(43.7, 46, 0, Y2, Math.min(1.95, w - .9))) return hit(); return null; }
  if (y < 17) { if (ring(39.3, 40.1, Y2, YM, t2 == 'X' ? 0 : 1.7)) return hit(); if (ring(43.7, 46, Y2, Y3, Math.min(1.95, w - .9))) return hit(); if (nn ? s > 50.6 - m : s > 45.4 - m) return hit(); return null; }
  if (s < 43.7) { const r = upper(); if (r) return r; } else if (y < Y3 - .25) return hit(); else if (y < Y4 - .6) { if (!nn) return hit(); if (ring(43.7, 46, Y3, Y4, Math.min(1.95, w - .9)) || s > 50.6 - m) return hit(); if (!A && (k == 44 && t < -w + .8 || k == 76 && t > w - .8)) return hit(); } else { if (!nn) return hit(); const r = upper(); if (r) return r; if (s > 50.6 - m) return hit(); }
  return null; }
const seatLow = s => s < 9.2 ? 3 : s < 20 ? 5 + (s - 7.2) * .4925 - 1.3 : 9;
// ---------- 地下層的牆（依測繪平面圖：外圈壁龕、柱列、兩道橢圓牆、直牆與升降機井） ----------
export const HY = { per: [39.7, 22.7], pil: [37.2, 21.2], B: [34.6, 19.1], C: [31.4, 16.1], D: [11.1, 8.5, 20.5], G: [5.6, 1.9, 23.4] }; // D/G：[外 z, 內 z, 半長 x]
export const niche = u => { const f = ((u * .4) % 1 + 1) % 1; return Math.abs(f - .5) < .32; }; // 32 個壁龕
function hyp(A, x, z, y, m, H, L, u, s) { const az = Math.abs(z), ax = Math.abs(x), g = gate(u) && Math.abs(((u + 20) % 40) - 20) < 1.25; if (s > -1.8 + 0 - m && s < 1.6) { if (g) return false; if (s > -.35 - m) return true; if (s < -1.8 - m) return false; const f = ((u * .4) % 1 + 1) % 1, d = (.32 - Math.abs(f - .5)) * 2.5 * 2 * bw(Math.round(u) % NB, 0); return d < m; }
  const E = (a, b, th, gaps) => { const r = Math.sqrt(ell(x, z, a, b)), d = Math.abs(r - 1) * Math.min(a, b) * (1 + (a / b - 1) * (ax / a) ** 2); if (d > th / 2 + m) return false; return !gaps; };
  const cross = ax < 1.1 - m, mid = az < 1.75 - m; if (cross || mid) return false; // 南北向橫廊、中央大道
  if (E(...HY.pil, .7)) { const f = ((u * 1) % 1 + 1) % 1; return Math.abs(f - .5) < .16 + m * .25; }
  if (E(...HY.B, .7) || E(...HY.C, .7)) return true;
  const D = HY.D, G = HY.G; for (const [z0, z1, X] of [D, G]) { if (ax < X + m) { if (Math.abs(az - z0) < .3 + m) return true; if (Math.abs(az - z1) < .3 + m) return ax > X - m || Math.abs((ax / 1.95) % 1 - .5) * 1.95 > .55 - m; if (az < z0 && az > z1) return ax > X - m || (() => { const c = (ax / 1.95) % 1; return Math.min(c, 1 - c) * 1.95 < .25 + m; })(); } }
  return false; }
