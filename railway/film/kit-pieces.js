// 紙上縱貫線：基本紙雕零件（盒子、圓柱、橫放的屋頂、卡片）與印刷樣式
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function makeKit(paper, { ppu = 44 } = {}) {
  let seed = 1000;
  const shadowy = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
  const pr = (fp, o) => { const g = prismFold(fp, { paper, seed: seed += 7, thickness: 0.07, edgeWidth: 0.05, print: { pxPerUnit: ppu, effects: 1 }, rimLight: [0.45, 0.85], center: true, ...o }); g.userData.follow?.(1); return shadowy(g); };
  const K = {
    // 有厚度的印刷卡片（站在 XY 平面、面向 +z），底邊在 y = 0
    card(pts, paint, o = {}) { return shadowy(makeCard(pts, { paper, paint, pxPerUnit: ppu, seed: seed += 3, folds: o.folds ?? ['bottom'], thickness: 0.07, edgeWidth: 0.05, back: 'mirror', rimLight: [0.45, 0.85], ...o })); },
    // 盒子（四面牆 + 平頂或金字塔頂）
    box(w, d, h, { wall, roof, roofType = 'flat', roofH = 1, holes } = {}) { return pr([[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]], { h, roof: roofType, roofH, paints: { wall, roof: roof || wall }, holes: holes || {} }); },
    // 直立圓柱（n 邊）
    cyl(r, h, { n = 12, wall, roof, roofType = 'flat', roofH = 1 } = {}) { const fp = Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; }); return pr(fp, { h, roof: roofType, roofH, paints: { wall, roof: roof || wall } }); },
    // 任意輪廓的直立柱體
    prism(fp, o) { return pr(fp, o); },
    // 橫放的柱體：profile 是 (寬 z, 高 y) 的剖面，第一條邊為底邊，沿 x 延伸 len
    hprism(profile, len, paints) {
      const fp = profile.map(([w, hgt]) => [w, -hgt]);
      const g = pr(fp, { h: len, roof: 'flat', paints });
      g.setRotationFromMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)));
      // 重心置中後，把底邊放回 y = 0、長度置中
      let cy = 0; const A = polyArea(fp); if (A) { let sx = 0; for (let i = 0; i < fp.length; i++) { const [x0, z0] = fp[i], [x1, z1] = fp[(i + 1) % fp.length], c = x0 * z1 - x1 * z0; sx += (z0 + z1) * c; } cy = -sx / (6 * A); }
      const w = new THREE.Group(); w.add(g); g.position.set(-len / 2, cy, 0); return w;
    },
    // 人字屋頂
    gable(len, d, h, paint, over = 0.3) { return K.hprism([[-d / 2 - over, 0], [d / 2 + over, 0], [0, h]], len + over * 2, { wall: paint, roof: paint }); },
    group(...objs) { const g = new THREE.Group(); for (const o of objs) g.add(o); return g; },
    at(o, x, y, z, ry = 0) { o.position.set(x, y, z); o.rotation.y = ry; return o; },
  };
  return K;
}
function polyArea(p) { let a = 0; for (let i = 0; i < p.length; i++) { const [x0, z0] = p[i], [x1, z1] = p[(i + 1) % p.length]; a += x0 * z1 - x1 * z0; } return a / 2; }

// ---- 印刷樣式 -----------------------------------------------------------------------------------------------------
export const shade = P2.shade, rgba = P2.rgba;
export const plain = (c, k = 0.15) => (P) => { P.gradient(shade(c, k), shade(c, -k), 0.3); P.innerShade(shade(c, -0.6), { alpha: 0.3, blurPx: 6 }); };
// 牆：底色、磚紋、橫帶、窗格（可發光）
export const wall = (c, { win = null, rows = 2, cols = 4, brick = false, band = null, glow = false, arch = false, door = false } = {}) => (P) => {
  const { box: b } = P;
  P.gradient(shade(c, 0.12), shade(c, -0.1), 0.25);
  if (brick) P.marks('brick', { color: shade(c, -0.4), alpha: 0.45, size: 0.06 });
  if (band) P.layer((g) => { g.fillRect(b.x0 - 1, b.y0 + b.h * 0.9, b.w + 2, b.h * 0.1); g.fillRect(b.x0 - 1, b.y0, b.w + 2, b.h * 0.07); }, band, { depth: 0.5 });
  if (win) {
    const cw = b.w / cols, rh = b.h / (rows + 0.6);
    const panes = (g) => { for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const x = b.x0 + k * cw + cw * 0.26, y = b.y0 + (r + 0.45) * rh, w = cw * 0.48, h = rh * 0.55; if (arch) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h - w / 2); g.arc(x + w / 2, y + h - w / 2, w / 2, Math.PI, 0, true); g.lineTo(x + w, y); g.closePath(); g.fill(); } else g.fillRect(x, y, w, h); } };
    P.layer(panes, win, { depth: 0.5 });
    if (glow) P.glow(panes);
  }
  if (door) P.layer((g) => g.fillRect(-b.w * 0.08 + (b.x0 + b.x1) / 2, b.y0, b.w * 0.16, b.h * 0.45), shade(c, -0.45), { depth: 0.6 });
  P.innerShade(shade(c, -0.6), { alpha: 0.3, blurPx: 7 });
};
export const tiles = (c) => (P) => { P.gradient(shade(c, 0.15), shade(c, -0.12), 0.2); P.marks('stripe', { color: shade(c, -0.35), alpha: 0.5, size: 0.06 }); P.marks('scallop', { color: shade(c, 0.25), alpha: 0.25, size: 0.07 }); };
// 葉叢：一片片葉子疊印
export const foliage = (c, { flowers = null, n = 22 } = {}) => (P) => {
  const { box: b, r } = P;
  P.gradient(shade(c, 0.05), shade(c, -0.2), 0.2);
  P.layer((g) => { for (let i = 0; i < n; i++) { const x = b.x0 + r() * b.w, y = b.y0 + b.h * 0.3 + r() * b.h * 0.65, L = b.w / 6; P2.fillLeaf(g, x, y, L, r() * 6.28); } }, shade(c, 0.18), { depth: 0.6 });
  if (flowers) P.layer((g) => { for (let i = 0; i < n * 0.8; i++) { const x = b.x0 + b.w * 0.1 + r() * b.w * 0.8, y = b.y0 + b.h * 0.35 + r() * b.h * 0.6; g.beginPath(); g.arc(x, y, b.w * 0.035, 0, 7); g.fill(); } }, flowers, { depth: 0.5 });
  P.innerShade(shade(c, -0.6), { alpha: 0.35, blurPx: 8 });
};
// 在印刷座標寫字（以畫布實際像素換算）
export function text(P, str, x, y, size, color, weight = 900) {
  const { g, box } = P, ppu = g.canvas.width / box.w;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `${weight} ${Math.round(size * ppu)}px "Noto Sans TC", "WenQuanYi Zen Hei", sans-serif`;
  g.fillText(str, (x - box.x0) * ppu, (box.y1 - y) * ppu); g.restore();
}
export const rect = (w, h, x = 0, y = 0) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
export const ngon = (n, r, cx = 0, cy = 0) => P2.shape.ngon(n, r).map(([x, y]) => [x + cx, y + cy]);
