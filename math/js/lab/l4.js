// 概念動畫教室・四年級
import { Scene, C, eq, range, L, sfx, polar, wedge, frac } from './kit.js';

const angle = L('angle', '角度和量角器', '角的大小看張開多少', '📐', async (S) => {
  const sc = new Scene(S, 360, 220);
  const cx = 180, cy = 180, R = 150;
  sc.path(`M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}Z`, '#e3f2fd', { 'stroke-width': 2 });
  for (let d = 0; d <= 180; d += 10) { const a = d - 90, [x1, y1] = polar(cx, cy, R, a), [x2, y2] = polar(cx, cy, R - (d % 30 ? 8 : 16), a); sc.line(x1, y1, x2, y2, C.ink, d % 30 ? 1 : 2); if (d % 30 === 0) { const [tx, ty] = polar(cx, cy, R - 30, a); sc.text(tx, ty, String(d), { 'font-size': 12 }); } }
  sc.line(cx, cy, cx + R + 10, cy, C.blue, 5);
  const sweep = sc.path(wedge(cx, cy, 40, 90, 90), C.yellow, { opacity: 0.8, 'stroke-width': 0 });
  const arm = sc.line(cx, cy, cx + R + 10, cy, C.red, 5, { t: { ox: cx, oy: cy, r: 0 } });
  sc.circle(cx, cy, 5, C.ink);
  const lab = sc.text(cx, cy - 60, '0°', { fill: C.red, 'font-size': 22 });
  await S.say('量角器的中心對準角的頂點，一邊對準 0 度。');
  const go = async (deg, say) => {
    await Promise.all([sc.move(arm, { r: -deg }, 900), sc.tween(sweep, { d: wedge(cx, cy, 40, 90 - deg, 90) }, 900)]);
    lab.textContent = `${deg}°`; sfx('ding');
    await S.say(say);
  };
  await go(60, '張開到 60，這個角是 60 度。');
  await go(90, '張開到 90 度，是直角。');
  await eq(S, '直角 = 90°');
  await go(180, '張開成一直線，是 180 度，叫做平角。');
  await eq(S, '平角 = 180° = 2 個直角');
});

const areaMul = L('areamul', '乘法直式的秘密', '23 × 14 拆成四塊來算', '🧩', async (S) => {
  const sc = new Scene(S, 360, 250);
  const u = 6.5, x0 = 70, y0 = 40, A = 23, B = 14;
  const parts = [[0, 0, 20, 10, C.orange, '200'], [20, 0, 3, 10, C.yellow, '30'], [0, 10, 20, 4, C.blue, '80'], [20, 10, 3, 4, C.green, '12']];
  sc.text(x0 + (20 * u) / 2, y0 - 14, '20'); sc.text(x0 + 20 * u + (3 * u) / 2, y0 - 14, '3');
  sc.text(x0 - 18, y0 + (10 * u) / 2, '10'); sc.text(x0 - 18, y0 + 10 * u + (4 * u) / 2, '4');
  sc.rect(x0, y0, A * u, B * u, 'none', { 'stroke-width': 3 });
  await S.say('23 乘以 14，可以想成一個長 23、寬 14 的長方形面積。');
  await S.say('把 23 拆成 20 和 3，14 拆成 10 和 4，切成四塊。');
  const nodes = [];
  for (const [c, r, w, h, col, v] of parts) {
    const rc = sc.rect(x0 + c * u, y0 + r * u, w * u, h * u, col, { opacity: 0, 'stroke-width': 2 });
    await sc.show(rc, 400);
    nodes.push(sc.text(x0 + (c + w / 2) * u, y0 + (r + h / 2) * u, v, { 'font-size': 15 }));
    sfx('pop'); await S.wait(400);
  }
  await eq(S, '20×10 + 3×10 + 20×4 + 3×4');
  await eq(S, '200 + 30 + 80 + 12 = 322');
  await S.say('四塊加起來是 322。直式裡的 92 是 23 乘 4，230 是 23 乘 10，合起來也是 322。');
  await eq(S, '23 × 4 = 92，23 × 10 = 230，92 + 230 = 322');
});

const equiv = L('equiv', '等值分數', '切得更細，大小不變', '🟧', async (S) => {
  const sc = new Scene(S, 360, 200);
  const x0 = 40, W = 280, y = 60, H = 60;
  sc.rect(x0, y, W, H, '#fff3e0', { 'stroke-width': 3 });
  const shade = sc.rect(x0, y, W / 2, H, C.orange, { 'stroke-width': 0 });
  sc.rect(x0, y, W, H, 'none', { 'stroke-width': 3 });
  const label = sc.el('foreignObject', { x: 130, y: 140, width: 100, height: 50 });
  const setL = (k, n) => (label.innerHTML = `<div xmlns="http://www.w3.org/1999/xhtml" class="lab-fo">${frac(k, n)}</div>`);
  setL(1, 2);
  sc.line(x0 + W / 2, y, x0 + W / 2, y + H, C.ink, 3);
  await S.say('塗了一半，是 2 分之 1。');
  for (const n of [4, 8]) {
    await S.say(`每一塊再切成兩半……`, 200);
    for (let i = 1; i < n; i++) if (i % (n / 2) !== 0) { const ln = sc.line(x0 + (i * W) / n, y, x0 + (i * W) / n, y + H, C.ink, 1.5, { opacity: 0 }); await sc.show(ln, 150); }
    setL(n / 2, n); sfx('ding');
    await S.say(`變成 ${n} 分之 ${n / 2}，塗色的大小沒有變！`);
  }
  await eq(S, `${frac(1, 2)} = ${frac(2, 4)} = ${frac(4, 8)}`);
  await S.say('分子、分母同時乘以同一個數，分數的大小不變。');
});

const lines = L('perp', '垂直與平行', '交成直角是垂直，永遠不相交是平行', '➕', async (S) => {
  const sc = new Scene(S, 360, 230);
  sc.line(40, 120, 320, 120, C.blue, 4);
  const L2 = sc.line(180, 20, 180, 220, C.red, 4, { t: { ox: 180, oy: 120, r: 50 } });
  await S.say('兩條線交叉。轉動紅色的線……');
  await sc.move(L2, { r: 0 }, 1200);
  const sq = sc.path('M180 120h16v-16h-16', 'none', { 'stroke-width': 2.5 });
  await sc.pop(sq);
  await eq(S, '交成直角 → 互相垂直');
  await S.say('交成直角的時候，兩條線互相垂直。');
  await sc.fade([L2, sq], 0, 400);
  const top = sc.line(40, 60, 320, 60, C.green, 4, { opacity: 0 });
  await sc.show(top);
  await S.say('綠色和藍色的線，不管畫多長都不會碰在一起。');
  const gaps = [80, 180, 280].map((x) => sc.line(x, 60, x, 120, C.ink, 2, { 'stroke-dasharray': '4 4' }));
  await sc.show(gaps);
  await eq(S, '距離處處相等 → 互相平行');
  await S.say('它們之間的距離到處都一樣，叫做互相平行。');
});

const mixed = L('mixed', '假分數和帶分數', '7 個 4 分之 1 = 1 又 4 分之 3', '🥧', async (S) => {
  const sc = new Scene(S, 360, 230);
  const pieces = range(0, 6).map((i) => sc.path(wedge(0, 0, 50, 0, 90), C.orange, { 'stroke-width': 2, t: { x: 30 + (i % 4) * 85, y: 50 + Math.floor(i / 4) * 70 } }));
  await S.say('這裡有 7 塊，每塊是 4 分之 1 個派，一共是 4 分之 7。');
  await eq(S, `7 個 ${frac(1, 4)} = ${frac(7, 4)}`);
  await S.say('4 塊拼成一個完整的派。');
  sc.circle(110, 160, 50, 'none', { 'stroke-width': 2, 'stroke-dasharray': '5 4' });
  sc.circle(250, 160, 50, 'none', { 'stroke-width': 2, 'stroke-dasharray': '5 4' });
  await Promise.all(pieces.slice(0, 4).map((p, i) => sc.move(p, { x: 110, y: 160, r: i * 90 }, 800)));
  await Promise.all(pieces.slice(4).map((p, i) => sc.move(p, { x: 250, y: 160, r: i * 90 }, 800)));
  await eq(S, `${frac(7, 4)} = 1 又 ${frac(3, 4)}`);
  await S.say('一個完整的，還多 3 塊。4 分之 7 等於 1 又 4 分之 3。');
});

const charts = L('charts', '長條圖和折線圖', '比多少用長條圖，看變化用折線圖', '📊', async (S) => {
  const sc = new Scene(S, 360, 240);
  const v = [12, 18, 15, 24, 30], labs = ['一', '二', '三', '四', '五'], x0 = 50, y0 = 200, k = 5;
  sc.line(x0, y0, 340, y0, C.ink, 2); sc.line(x0, y0, x0, 30, C.ink, 2);
  for (let t = 0; t <= 30; t += 10) { sc.text(x0 - 16, y0 - t * k, String(t), { 'font-size': 11 }); sc.line(x0, y0 - t * k, 340, y0 - t * k, C.light, 1); }
  const bars = v.map((x, i) => sc.rect(x0 + 15 + i * 56, y0, 30, 0, C.blue, { 'stroke-width': 1 }));
  labs.forEach((l, i) => sc.text(x0 + 30 + i * 56, y0 + 14, `${l}月`, { 'font-size': 12 }));
  await S.say('一到五月，每個月看的書（本）。先畫長條圖。');
  for (let i = 0; i < 5; i++) { await sc.tween(bars[i], { y: y0 - v[i] * k, height: v[i] * k }, 400); sfx('tick', i); }
  await S.say('長條圖很容易比出哪個月最多、哪個月最少。');
  await S.say('把每條的頂端點起來，連成線……');
  const pts = v.map((x, i) => [x0 + 30 + i * 56, y0 - x * k]);
  const dots = pts.map(([x, y]) => sc.circle(x, y, 5, C.red, { opacity: 0 }));
  await sc.show(dots);
  const pl = sc.el('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: C.red, 'stroke-width': 3, 'stroke-dasharray': 600, 'stroke-dashoffset': 600 });
  await Promise.all([sc.tween(pl, { 'stroke-dashoffset': 0 }, 1200), sc.fade(bars, 0.25, 1200)]);
  await eq(S, '折線圖：看出上升、下降的變化');
  await S.say('這就是折線圖，可以清楚看出數量怎麼變化：三月下降，後來一直上升。');
});

export default [angle, areaMul, equiv, lines, mixed, charts];
