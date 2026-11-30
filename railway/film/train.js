// 紙上縱貫線：紙雕火車（LCK31 蒸汽機車 + 三節藍皮客車）
// 每個零件都是印刷過的卡紙：圓筒鍋爐、水櫃、駕駛室是摺出來的柱體與盒子，車輪與連桿是切割卡片。
// 座標：火車朝 +x 前進，軌道中心 z = 0，軌面 y = RAIL。
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export const RAIL = 0.42;
export const TC = {
  ink: '#2c2420', black: '#3a332e', blackHi: '#5b5048', red: '#c4402e', redD: '#8e2a1e', tire: '#f1e7cf', brass: '#d9ac4c',
  smoke: '#f2ead8', blue: '#2f6aa6', blueD: '#244f80', blueHi: '#4d86bf', roof: '#c2c0b8', roofD: '#a3a19a', pane: '#ffd27a', frame: '#4a403a',
};

// 在印刷座標（y 朝上的形狀單位）寫字
function text(P, str, x, y, size, color, { weight = 900, family = '"Noto Sans TC", "Arial Black", sans-serif', align = 'center' } = {}) {
  const { g, box } = P, ppu = g.canvas.width / box.w;   // 以實際畫布像素換算（印刷可能有放大倍率）
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = color; g.font = `${weight} ${Math.round(size * ppu)}px ${family}`; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(str, (x - box.x0) * ppu, (box.y1 - y) * ppu);
  g.restore();
}
const circle = (r, n = 28) => P2.shape.ngon(n, r);
const rect = (w, h, x = 0, y = 0) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
const ring = (g, r0, r1) => { g.beginPath(); g.arc(0, 0, r1, 0, 7); g.arc(0, 0, r0, 0, 7, true); g.fill(); };

export function buildTrain(paper, { ppu = 56, coaches = 3 } = {}) {
  let seed = 400;
  const card = (pts, paint, o = {}) => {
    const m = makeCard(pts, { paper, paint, pxPerUnit: ppu, seed: seed++, folds: [], thickness: 0.07, edgeWidth: 0.05, back: 'mirror', rimLight: [0.45, 0.85], ...o });
    m.castShadow = true; m.receiveShadow = true; return m;
  };
  const prism = (fp, o) => {
    const g = prismFold(fp, { paper, seed: seed += 9, thickness: 0.07, edgeWidth: 0.05, print: { pxPerUnit: ppu, effects: 1 }, rimLight: [0.45, 0.85], center: true, ...o });
    g.userData.follow?.(1);
    g.traverse((o2) => { if (o2.isMesh) { o2.castShadow = true; o2.receiveShadow = true; } });
    return g;
  };
  // 水平圓筒：prism 的軸是 y，轉成沿 +x
  const cylX = (r, len, o) => { const n = o.n || 16, fp = Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; }); const g = prism(fp, { h: len, ...o }); const w = new THREE.Group(); g.rotation.z = -Math.PI / 2; w.add(g); return w; };
  const cylY = (r, h, o) => { const n = o.n || 12, fp = Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; }); return prism(fp, { h, ...o }); };
  const box = (w, d, h, o) => prism([[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]], { h, roof: 'flat', ...o });

  // ---- 印刷 ----
  const pBlack = (P) => { P.gradient(TC.blackHi, TC.black, 0.2); P.marks('dot', { color: '#6d6157', alpha: 0.25, size: 0.03, density: 0.3 }); P.innerShade(TC.ink, { alpha: 0.35, blurPx: 6 }); };
  const pBoiler = (P) => {                                           // 鍋爐：黑色、黃銅箍帶、鉚釘
    const { box: b } = P; pBlack(P);
    P.layer((g) => { for (const t of [0.05, 0.36, 0.66, 0.94]) g.fillRect(b.x0 - 1, b.y0 + b.h * t, b.w + 2, b.h * 0.035); }, TC.brass, { depth: 0.6 });
    P.marks('dot', { color: '#9b8a70', alpha: 0.55, size: 0.025, density: 0.35 });
  };
  const pSmokebox = (P) => { P.fill('#2f2925'); P.layer((g) => ring(g, 0.62, 0.78), '#544a42', { depth: 0.7 }); P.layer((g) => { g.beginPath(); g.arc(0, 0, 0.16, 0, 7); g.fill(); }, TC.brass, { depth: 0.6 }); P.layer((g) => g.fillRect(-0.05, -0.62, 0.1, 1.24), '#4c433c', { depth: 0.5 }); };
  const pTank = (P) => {                                             // 水櫃：黑色面板、紅色車牌 LCK31
    const { box: b } = P; pBlack(P);
    P.layer((g) => { g.fillRect(b.x0 + b.w * 0.04, b.y0 + b.h * 0.1, b.w * 0.92, b.h * 0.8); }, '#433b35', { depth: 0.5, shadow: 0.6 });
    if (b.w > 3) {
      const cx = b.x0 + b.w * 0.5, cy = b.y0 + b.h * 0.5;
      P.layer((g) => { g.fillRect(cx - 1.05, cy - 0.34, 2.1, 0.68); }, TC.red, { depth: 0.8 });
      P.layer((g) => { g.fillRect(cx - 0.95, cy - 0.26, 1.9, 0.52); }, TC.redD, { depth: 0.3, shadow: 0 });
      text(P, 'LCK 31', cx, cy + 0.01, 0.42, '#f6e7c2');
    }
    P.marks('dot', { color: '#a39377', alpha: 0.6, size: 0.02, density: 0.25 });
  };
  const pCab = (P) => { const { box: b } = P; pBlack(P); P.layer((g) => g.fillRect(b.x0 - 1, b.y0 + b.h * 0.9, b.w + 2, b.h * 0.1), TC.redD, { depth: 0.5 }); };
  const pRoof = (P) => { P.gradient('#57504a', '#3d3631', 0.3); P.marks('stripe', { color: '#2a2420', alpha: 0.35, size: 0.07 }); };
  const pRed = (P) => { P.gradient(TC.red, TC.redD, 0.3); P.marks('dot', { color: '#f0c9a0', alpha: 0.3, size: 0.025, density: 0.4 }); };
  const pBrass = (P) => { P.gradient('#ecc76a', '#b8862f', 0.5); };
  const pWheel = (spokes) => (P) => {                                // 動輪：黑色輪心、白色輪框、紅色曲柄
    const r = P.box.w / 2;
    P.fill(TC.black);
    P.layer((g) => ring(g, r * 0.78, r * 0.97), TC.tire, { depth: 0.6 });
    P.layer((g) => { for (let i = 0; i < spokes; i++) { g.save(); g.rotate(i / spokes * Math.PI * 2); g.fillRect(-r * 0.05, 0, r * 0.1, r * 0.8); g.restore(); } }, '#4d433b', { depth: 0.5 });
    P.layer((g) => { g.beginPath(); g.arc(0, 0, r * 0.2, 0, 7); g.fill(); }, '#5d534a', { depth: 0.6 });
    P.layer((g) => { g.beginPath(); g.moveTo(r * 0.2, -r * 0.5); g.arc(0, 0, r * 0.62, -0.7, 0.7); g.closePath(); g.fill(); }, '#2e2722', { depth: 0.4 }); // 平衡塊
    P.layer((g) => { g.beginPath(); g.arc(-r * 0.5, 0, r * 0.11, 0, 7); g.fill(); }, TC.red, { depth: 0.6 });
  };
  const pCoach = (P) => {                                            // 藍皮客車：成排亮燈車窗
    const { box: b, g } = P;
    P.gradient(TC.blueHi, TC.blue, 0.1);
    P.layer((gg) => { gg.fillRect(b.x0 - 1, b.y0 + b.h * 0.08, b.w + 2, b.h * 0.05); gg.fillRect(b.x0 - 1, b.y0 + b.h * 0.86, b.w + 2, b.h * 0.04); }, TC.blueD, { depth: 0.5 });
    const n = 8, wx = (b.w - 2.6) / n;
    const panes = (gg) => { for (let i = 0; i < n; i++) { const x = b.x0 + 1.3 + i * wx + wx * 0.14; gg.fillRect(x, b.y0 + b.h * 0.42, wx * 0.72, b.h * 0.33); } };
    P.layer((gg) => { for (let i = 0; i < n; i++) { const x = b.x0 + 1.3 + i * wx + wx * 0.1; gg.fillRect(x, b.y0 + b.h * 0.39, wx * 0.8, b.h * 0.39); } }, '#d9d4c4', { depth: 0.6 });
    P.layer(panes, TC.pane, { depth: 0.4, shadow: 0.5 });
    P.layer((gg) => { for (let i = 0; i < n; i++) { const x = b.x0 + 1.3 + i * wx + wx * 0.5; gg.fillRect(x - 0.04, b.y0 + b.h * 0.42, 0.08, b.h * 0.33); } }, '#c9c2ae', { depth: 0.3, shadow: 0.3 });
    P.glow(panes);
    for (const ex of [b.x0 + 0.65, b.x1 - 0.65]) P.layer((gg) => gg.fillRect(ex - 0.42, b.y0 + b.h * 0.14, 0.84, b.h * 0.7), TC.blueD, { depth: 0.6 });   // 車門
    P.marks('dot', { color: '#cfe0f0', alpha: 0.35, size: 0.02, density: 0.25 });
  };
  const pCoachEnd = (P) => { const { box: b } = P; P.gradient(TC.blueHi, TC.blueD, 0.2); P.layer((g) => g.fillRect(-0.5, b.y0 + b.h * 0.1, 1, b.h * 0.72), '#3a3530', { depth: 0.6 }); };
  const pCoachRoof = (P) => { P.gradient(TC.roof, TC.roofD, 0.4); P.marks('stripe', { color: '#6a6a64', alpha: 0.3, size: 0.06 }); };
  const pBogie = (P) => { const { box: b } = P; P.fill('#3b3430'); P.layer((g) => { g.fillRect(b.x0 + b.w * 0.08, b.y0 + b.h * 0.35, b.w * 0.84, b.h * 0.3); }, '#5a5048', { depth: 0.6 }); P.layer((g) => { for (const t of [0.3, 0.7]) { g.beginPath(); g.arc(b.x0 + b.w * t, b.y0 + b.h * 0.2, b.h * 0.14, 0, 7); g.fill(); } }, '#7a6e62', { depth: 0.5 }); };

  // ======================= LCK31 蒸汽機車 =======================
  const loco = new THREE.Group(); loco.name = 'LCK31';
  const Y0 = RAIL;
  const wheels = [], rods = [];
  // 主車架與前後緩衝樑
  const frame = box(9.8, 2.5, 0.55, { paints: { wall: pBlack, roof: pBlack } }); frame.position.set(0, Y0 + 1.05, 0); loco.add(frame);
  for (const sx of [-1, 1]) {
    const bb = box(0.36, 3.1, 0.7, { paints: { wall: pRed, roof: pRed } }); bb.position.set(sx * 5.05, Y0 + 0.95, 0); loco.add(bb);
    for (const sz of [-1, 1]) { const bf = cylX(0.17, 0.45, { n: 10, roof: 'flat', paints: { wall: pBlack, roof: pBrass } }); bf.position.set(sx > 0 ? 5.2 : -5.65, Y0 + 1.3, sz * 0.95); loco.add(bf); }
  }
  // 圓筒鍋爐 + 煙室
  const boiler = cylX(1.08, 6.6, { n: 18, roof: 'flat', paints: { wall: pBoiler, roof: pSmokebox } }); boiler.position.set(-1.6, Y0 + 2.95, 0); loco.add(boiler);
  const smoke = cylX(1.14, 1.0, { n: 18, roof: 'none', paints: { wall: pBlack } }); smoke.position.set(3.95, Y0 + 2.95, 0); loco.add(smoke);
  // 高煙囪（上緣外擴的帽）
  const stack = cylY(0.36, 2.0, { n: 12, roof: 'none', paints: { wall: pBlack } }); stack.position.set(4.25, Y0 + 3.75, 0); loco.add(stack);
  const cap = cylY(0.52, 0.4, { n: 12, roof: 'none', paints: { wall: (P) => { pBlack(P); P.layer((g) => g.fillRect(P.box.x0 - 1, P.box.y0 + P.box.h * 0.7, P.box.w + 2, P.box.h * 0.3), TC.brass, { depth: 0.4 }); } } }); cap.position.set(4.25, Y0 + 5.65, 0); loco.add(cap);
  // 汽包、砂箱、汽笛
  const dome = cylY(0.6, 0.62, { n: 14, roof: 'pyramid', roofH: 0.42, paints: { wall: (P) => { P.gradient('#ecc76a', '#b08030', 0.2); P.innerShade('#6a4a10', { alpha: 0.3 }); }, roof: pBrass } }); dome.position.set(1.4, Y0 + 3.85, 0); loco.add(dome);
  const sand = cylY(0.42, 0.45, { n: 12, roof: 'pyramid', roofH: 0.3, paints: { wall: pBlack, roof: pBlack } }); sand.position.set(-0.4, Y0 + 3.9, 0); loco.add(sand);
  const whistle = cylY(0.09, 0.55, { n: 8, roof: 'pyramid', roofH: 0.12, paints: { wall: pBrass, roof: pBrass } }); whistle.position.set(-1.2, Y0 + 3.95, 0.25); loco.add(whistle);
  // 兩側水櫃（紅色車牌）
  for (const sz of [-1, 1]) { const tk = box(5.0, 0.85, 1.75, { paints: { wall: pTank, roof: pBlack } }); tk.position.set(1.05, Y0 + 1.6, sz * 1.42); loco.add(tk); }
  // 後方駕駛室（窗洞）與煤櫃
  const cabW = 2.7, cabD = 3.15, cabH = 3.45;
  const cab = prism([[-cabW / 2, cabD / 2], [cabW / 2, cabD / 2], [cabW / 2, -cabD / 2], [-cabW / 2, -cabD / 2]], { h: cabH, roof: 'none', paints: { wall: pCab },
    holes: { 0: [rect(1.35, 1.25, cabW / 2, 1.85)], 2: [rect(1.35, 1.25, cabW / 2, 1.85)], 1: [P2.shape.ngon(14, 0.38).map(([x, y]) => [x + 0.75, y + 2.5]), P2.shape.ngon(14, 0.38).map(([x, y]) => [x + cabD - 0.75, y + 2.5])] } });
  cab.position.set(-3.25, Y0 + 1.6, 0); loco.add(cab);
  { const r = new THREE.Group(); const top = box(3.25, 3.75, 0.16, { paints: { wall: pRoof, roof: pRoof } }); top.position.y = 0; r.add(top); r.position.set(-3.25, Y0 + 1.6 + cabH, 0); r.rotation.z = 0; loco.add(r); }
  const bunker = box(1.1, 2.7, 1.55, { paints: { wall: pBlack, roof: (P) => { P.fill('#1e1a18'); P.marks('dot', { color: '#4a4440', alpha: 0.9, size: 0.06, density: 1.2 }); } } }); bunker.position.set(-4.95, Y0 + 1.6, 0); loco.add(bunker);
  // 前燈
  const lamp = box(0.5, 0.5, 0.5, { paints: { wall: pBlack, roof: pBlack } }); lamp.position.set(5.15, Y0 + 3.95, 0); loco.add(lamp);
  const lens = card(circle(0.17, 16).map(([x, y]) => [x, y + 0.25]), (P) => { P.fill('#fff1c2'); P.glow((g) => { g.beginPath(); g.arc(0, 0.25, 0.15, 0, 7); g.fill(); }); }, { thickness: 0.04 });
  lens.rotation.y = Math.PI / 2; lens.position.set(5.42, Y0 + 3.95, 0); loco.add(lens);
  // 汽缸
  for (const sz of [-1, 1]) { const cy = cylX(0.5, 1.5, { n: 12, roof: 'flat', paints: { wall: pBlack, roof: pBlack } }); cy.position.set(3.4, Y0 + 1.35, sz * 1.15); loco.add(cy); }
  // 動輪（每側 3 個）與紅色連桿
  const WR = 0.98, WX = [-2.2, 0.0, 2.2], CR = WR * 0.5;
  for (const sz of [-1, 1]) {
    for (const wx of WX) {
      const w = card(circle(WR, 30), pWheel(10), { thickness: 0.12 });
      const holder = new THREE.Group(); holder.position.set(wx, Y0 + WR, sz * 1.32); if (sz < 0) holder.rotation.y = Math.PI; holder.add(w);
      loco.add(holder); wheels.push({ m: w, r: WR, side: sz });
    }
    const rod = card(rect(4.9, 0.2, 0, -0.1).map(([x, y]) => [x, y]), (P) => { P.gradient(TC.red, TC.redD, 0.2); P.layer((g) => { for (const x of [-2.2, 0, 2.2]) { g.beginPath(); g.arc(x, 0, 0.14, 0, 7); g.fill(); } }, '#e8d6b0', { depth: 0.5 }); }, { thickness: 0.08 });
    const rh = new THREE.Group(); rh.position.set(0, Y0 + WR, sz * 1.5); if (sz < 0) rh.rotation.y = Math.PI; rh.add(rod); loco.add(rh);
    const piston = card(rect(2.0, 0.14, 0, -0.07), (P) => P.gradient('#b9b2a6', '#7a746a', 0.2), { thickness: 0.06 });
    const ph = new THREE.Group(); ph.position.set(2.6, Y0 + 1.35, sz * 1.5); if (sz < 0) ph.rotation.y = Math.PI; ph.add(piston); loco.add(ph);
    rods.push({ rod: rh, piston: ph, side: sz });
  }
  // 小前導輪罩（紅）
  for (const sz of [-1, 1]) { const st = card(rect(9.6, 0.16), pRed, { thickness: 0.06 }); const h = new THREE.Group(); h.position.set(0, Y0 + 1.58, sz * 1.86); h.rotation.x = -Math.PI / 2; h.add(st); loco.add(h); }

  // ======================= 藍皮客車 =======================
  const cars = [];
  const CL = 12.6, CW = 2.9, CH = 3.0;
  const makeCoach = () => {
    const g = new THREE.Group(); g.name = 'coach';
    const body = prism([[-CL / 2, CW / 2], [CL / 2, CW / 2], [CL / 2, -CW / 2], [-CL / 2, -CW / 2]], { h: CH, roof: 'none', paints: { wall: [pCoach, pCoachEnd, pCoach, pCoachEnd] } });
    body.position.y = Y0 + 1.55; g.add(body);
    // 圓弧車頂（沿 x 的半圓柱）
    // prismFold 會把第一條邊轉到 x 軸、形狀放在 z <= 0：直徑邊當第一條邊，拱在 -z 側
    const n = 10, Wd = CW / 2 + 0.12, arch = [[-Wd, 0], [Wd, 0]];
    for (let i = 1; i < n; i++) { const a = i / n * Math.PI; arch.push([Math.cos(a) * Wd, -Math.sin(a) * 0.62]); }
    const rf = prism(arch, { h: CL + 0.3, roof: 'flat', paints: { wall: pCoachRoof, roof: pCoachRoof } });
    // 本地 y（柱軸）→ 世界 +x，本地 -z（拱高）→ 世界 +y，本地 x（寬）→ 世界 -z
    rf.setRotationFromMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)));
    const rw = new THREE.Group(); rw.add(rf);
    // prism 以重心置中：半橢圓重心高 4b/3π，把底邊放回車身頂
    rw.position.set(-(CL + 0.3) / 2, Y0 + 1.55 + CH + 4 * 0.62 / (3 * Math.PI), 0);
    g.add(rw);
    // 灰色通風器
    for (let i = 0; i < 6; i++) { const v = cylY(0.22, 0.32, { n: 10, roof: 'flat', paints: { wall: (P) => P.gradient('#b5b5b0', '#8a8a84', 0.2), roof: (P) => P.fill('#9d9d97') } }); v.position.set(-CL / 2 + 1.4 + i * (CL - 2.8) / 5, Y0 + 1.55 + CH + 0.55, 0); g.add(v); }
    // 底架
    const under = box(CL - 1.0, CW - 0.5, 0.45, { paints: { wall: pBlack, roof: pBlack } }); under.position.y = Y0 + 1.1; g.add(under);
    // 轉向架（每節兩組，每組每側兩輪）
    const cw = [];
    for (const bx of [-CL / 2 + 2.3, CL / 2 - 2.3]) for (const sz of [-1, 1]) {
      const fr = card(rect(3.0, 0.75), pBogie, { thickness: 0.1 }); const fh = new THREE.Group(); fh.position.set(bx, Y0 + 0.35, sz * 1.32); if (sz < 0) fh.rotation.y = Math.PI; fh.add(fr); g.add(fh);
      for (const dx of [-0.85, 0.85]) { const w = card(circle(0.52, 22), pWheel(0), { thickness: 0.1 }); const h = new THREE.Group(); h.position.set(bx + dx, Y0 + 0.52, sz * 1.18); if (sz < 0) h.rotation.y = Math.PI; h.add(w); g.add(h); cw.push({ m: w, r: 0.52, side: sz }); }
    }
    // 車廂連接器
    for (const sx of [-1, 1]) { const c = box(0.5, 0.5, 0.4, { paints: { wall: pBlack, roof: pBlack } }); c.position.set(sx * (CL / 2 + 0.2), Y0 + 1.15, 0); g.add(c); }
    g.userData.wheels = cw;
    return g;
  };
  for (let i = 0; i < coaches; i++) cars.push(makeCoach());

  // ======================= 煙（紙片煙團） =======================
  const puffs = [];
  const puffPts = (k) => P2.roughen(P2.shape.radial(P2.rng(70 + k), { rx: 0.6, ry: 0.48, lobes: 7, depth: 0.16 }), P2.rng(90 + k));
  const pPuff = (P) => { P.gradient('#fbf5e8', '#e3d8c2', 0.2); P.layer((g) => { g.beginPath(); g.ellipse(-0.1, 0.08, 0.32, 0.22, 0, 0, 7); g.fill(); }, '#fffaf0', { depth: 0.6, shadow: 0.4 }); };
  for (let i = 0; i < 16; i++) { const m = card(puffPts(i), pPuff, { thickness: 0.05, back: 'mirror' }); m.castShadow = true; const h = new THREE.Group(); h.add(m); h.visible = false; puffs.push(h); }

  const root = new THREE.Group(); root.add(loco, ...cars, ...puffs);
  const LOCO_LEN = 10.6, GAP = 0.9;
  // 放置整列火車：x 為機車頭前緣的位置（沿軌道），t 為時間（煙的節奏）
  const offsets = [0]; let acc = LOCO_LEN / 2 + GAP + CL / 2; for (let i = 0; i < coaches; i++) { offsets.push(-acc); acc += CL + GAP; }
  function place(xHead, t, { speed = 6, steam = 1, track = null } = {}) {
    const pos = (dx) => { const x = xHead - LOCO_LEN / 2 + dx; if (!track) return [x, 0, 0]; const p = track(x); return p; };
    // 機車頭與每節客車：沿軌道擺放並朝切線方向
    const setOn = (obj, dx, half) => {
      const a = pos(dx - half), b = pos(dx + half);
      obj.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      obj.rotation.y = -Math.atan2(b[2] - a[2], b[0] - a[0]);
    };
    setOn(loco, 0, 3);
    cars.forEach((c, i) => setOn(c, offsets[i + 1], 4));
    const dist = xHead;
    // 車輪：遠側的卡片翻面裝，所以本地轉向相反
    for (const w of wheels) w.m.rotation.z = -dist / w.r * w.side;
    for (const c of cars) for (const w of c.userData.wheels) w.m.rotation.z = -dist / w.r * w.side;
    for (const r of rods) {
      const a = -dist / WR * r.side;                            // 本地轉角（與車輪相同）
      const cx = -CR * Math.cos(a), cy = -CR * Math.sin(a);     // 曲柄銷在輪上的本地位置：三個動輪同相，連桿平移
      r.rod.children[0].position.set(cx, cy, 0);
      r.piston.children[0].position.x = cx * 0.9;
    }
    // 煙：每 0.18 秒從煙囪吐出一團，留在原地慢慢上升、漂向後方
    const period = 0.2, life = 3.0;
    loco.updateMatrixWorld();
    for (let i = 0; i < puffs.length; i++) {
      const born = Math.floor(t / period) * period - i * period, age = t - born;
      const h = puffs[i];
      if (age < 0 || age > life || steam <= 0) { h.visible = false; continue; }
      const p0 = loco.localToWorld(new THREE.Vector3(4.25, Y0 + 6.0, 0)).sub(new THREE.Vector3(speed * age, 0, 0));
      const k = age / life;
      h.visible = true;
      h.position.set(p0.x - age * 0.8, p0.y + age * 1.6 + Math.sin(i * 1.7 + age) * 0.15, p0.z - age * 0.5 + Math.sin(i * 2.3) * 0.3);
      const s = (0.55 + Math.min(1, age * 1.8) * 0.9 + k * 0.6) * steam * (1 - Math.max(0, (k - 0.75) / 0.25) * 0.6);
      h.scale.setScalar(s);
      h.rotation.set(0, 0, i * 0.7 + age * 0.3);
    }
    root.updateMatrixWorld(true);
  }
  return { root, loco, cars, place, LOCO_LEN, length: acc + LOCO_LEN / 2, puffs };
}
