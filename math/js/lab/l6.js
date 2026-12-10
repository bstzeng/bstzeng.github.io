// 概念動畫教室・六年級
import { Scene, C, eq, range, L, sfx, polar, wedge, frac } from './kit.js';

const pi = L('pi', '圓周率', '圓滾一圈，大約是 3.14 個直徑', '🛞', async (S) => {
  const sc = new Scene(S, 380, 220);
  const r = 28, d = 2 * r, y = 150, x0 = 30, Cc = Math.PI * d;
  sc.line(x0 - 10, y + r, x0 + Cc + 30, y + r, C.ink, 2);
  const wheel = sc.g({ t: { x: x0, y } });
  sc.circle(0, 0, r, '#fff', { 'stroke-width': 3 }, wheel);
  sc.line(-r, 0, r, 0, C.blue, 3, {}, wheel);
  sc.circle(0, r, 5, C.red, {}, wheel);
  await S.say('在圓的最下面點一個紅點，讓圓沿著直線滾一圈。');
  sc.circle(x0, y + r, 4, C.red);
  await sc.move(wheel, { x: x0 + Cc, r: 360 }, 2600);
  sc.circle(x0 + Cc, y + r, 4, C.red);
  sc.line(x0, y + r + 14, x0 + Cc, y + r + 14, C.red, 3);
  sc.text(x0 + Cc / 2, y + r + 28, '圓周長', { fill: C.red, 'font-size': 13 });
  await S.say('紅點又回到最下面，滾過的長度就是圓周長。');
  await S.say('直徑（藍色線）可以放幾次？');
  for (let k = 0; k < 3; k++) {
    const seg = sc.line(x0 + k * d, 60, x0 + k * d, 60, C.blue, 6);
    await sc.tween(seg, { x2: x0 + (k + 1) * d }, 500);
    sc.text(x0 + k * d + d / 2, 46, String(k + 1), { fill: C.blue }); sfx('tick', k);
  }
  const rest = sc.line(x0 + 3 * d, 60, x0 + 3 * d, 60, C.orange, 6);
  await sc.tween(rest, { x2: x0 + Cc }, 500);
  sc.text(x0 + 3 * d + 6, 46, '0.14', { fill: C.orange, 'font-size': 12 });
  await eq(S, '圓周長 ÷ 直徑 ≈ 3.14（圓周率）');
  await S.say('放了 3 次還多一點點，大約是 3.14 倍。不管圓多大都一樣，這個數叫做圓周率。');
  await eq(S, '圓周長 = 直徑 × 3.14');
});

const circleArea = L('circlearea', '圓面積', '切成很多扇形，拼成長方形', '🟠', async (S) => {
  const sc = new Scene(S, 380, 260);
  const n = 16, r = 56, cx = 90, cy = 80, half = 360 / n / 2, w = 2 * r * Math.sin((Math.PI / n));
  const pieces = range(0, n - 1).map((i) => sc.path(wedge(0, 0, r, -half, half), i % 2 ? C.blue : C.orange, { 'stroke-width': 1, t: { x: cx, y: cy, r: i * (360 / n) } }));
  await S.say('把圓平分成 16 個扇形。');
  await S.say('一個朝上、一個朝下，交錯排在一起……');
  const x0 = 120, yt = 160;
  await Promise.all(pieces.map((p, i) => {
    const j = Math.floor(i / 2);
    return i % 2 ? sc.move(p, { x: x0 + j * w, y: yt, r: 180 }, 1600) : sc.move(p, { x: x0 + (j + 0.5) * w, y: yt + r, r: 360 }, 1600);
  }));
  sc.line(x0 - w / 2, yt + r + 14, x0 + (n / 2 - 0.5) * w, yt + r + 14, C.red, 3);
  sc.text(x0 + (n / 4 - 0.5) * w, yt + r + 28, '圓周長的一半 = 半徑 × 3.14', { fill: C.red, 'font-size': 12 });
  sc.line(x0 + (n / 2) * w, yt, x0 + (n / 2) * w, yt + r, C.green, 3);
  sc.text(x0 + (n / 2) * w + 30, yt + r / 2, '半徑', { fill: C.green, 'font-size': 13 });
  await eq(S, '幾乎是一個長方形');
  await S.say('切得越細，就越像長方形。長是圓周長的一半，寬是半徑。');
  await eq(S, '圓面積 = 半徑 × 半徑 × 3.14');
  await S.say('長乘寬：半徑乘 3.14，再乘半徑。圓面積就是半徑乘半徑乘 3.14。');
});

const fracDiv = L('fracdiv', '分數除法', '3 ÷ 1/4：3 裡面有幾個 1/4', '➗', async (S) => {
  const sc = new Scene(S, 380, 200);
  const W = 100, x0 = 30, y = 60;
  const bars = range(0, 2).map((b) => sc.rect(x0 + b * (W + 15), y, W, 50, C.green, { 'stroke-width': 2.5 }));
  await S.say('3 條蛋糕捲，每 4 分之 1 條切一塊，可以切幾塊？');
  let k = 0;
  for (let b = 0; b < 3; b++) for (let i = 1; i < 4; i++) { const ln = sc.line(x0 + b * (W + 15) + (i * W) / 4, y, x0 + b * (W + 15) + (i * W) / 4, y + 50, C.ink, 2, { opacity: 0 }); sc.show(ln, 150); }
  await S.wait(400);
  for (let b = 0; b < 3; b++) for (let i = 0; i < 4; i++) { k++; sc.text(x0 + b * (W + 15) + (i + 0.5) * (W / 4), y + 25, String(k), { fill: '#fff' }); sfx('tick', k); await S.wait(130); }
  await eq(S, `3 ÷ ${frac(1, 4)} = 3 × 4 = 12`);
  await S.say('每一條可以切 4 塊，3 條就是 3 乘 4，12 塊。除以 4 分之 1，就等於乘以 4。');
  await eq(S, '除以一個分數 = 乘以它的倒數');
});

const ratio = L('ratio', '比與正比', '果汁和水 1 : 3，一起變多', '🧃', async (S) => {
  const sc = new Scene(S, 380, 290);
  const cup = (x, y, col) => sc.rect(x, y, 18, 24, col, { rx: 3, 'stroke-width': 1.5, opacity: 0 });
  await S.say('調果汁：1 杯果汁配 3 杯水，比是 1 比 3。');
  const rows = [1, 2, 3];
  for (const k of rows) {
    const y = 20 + (k - 1) * 34, cs = [];
    for (let i = 0; i < k; i++) cs.push(cup(20 + i * 22, y, C.orange));
    for (let i = 0; i < 3 * k; i++) cs.push(cup(100 + i * 22, y, C.blue));
    await sc.show(cs, 300);
    sc.text(350, y + 12, `${k} : ${3 * k}`, { 'font-size': 14 }); sfx('pop');
    await S.wait(300);
  }
  await eq(S, '1 : 3 = 2 : 6 = 3 : 9（比值都是 ⅓）');
  await S.say('果汁變 2 倍，水也變 2 倍，味道一樣。這些比都相等。');
  // 圖：x 果汁、y 水
  const ox = 60, oy = 280, s = 11;
  sc.line(ox, oy, ox + 140, oy, C.ink, 2); sc.line(ox, oy, ox, oy - 120, C.ink, 2);
  sc.text(ox + 150, oy, '果汁', { 'font-size': 11 }); sc.text(ox, oy - 128, '水', { 'font-size': 11 });
  const pts = rows.map((k) => [ox + k * 3 * s, oy - 3 * k * s]);
  for (const [x, y] of pts) { await sc.pop(sc.circle(x, y, 5, C.red, { opacity: 0 })); }
  const ln = sc.line(ox, oy, ox, oy, C.red, 2);
  await sc.tween(ln, { x2: ox + 4 * 3 * s, y2: oy - 12 * s }, 900);
  await eq(S, '水 = 果汁 × 3 → 正比，圖是一條過原點的直線');
  await S.say('水一直是果汁的 3 倍，這叫做正比。畫成圖，點會排在一條通過 0 的直線上。');
});

const prism = L('prism', '柱體的體積', '底面積一層一層往上疊', '🗼', async (S) => {
  const sc = new Scene(S, 360, 260);
  const tri = (dy, col, op = 1) => sc.path(`M120 ${200 - dy}L240 ${200 - dy}L170 ${160 - dy}Z`, col, { 'stroke-width': 1.5, opacity: op });
  await S.say('三角柱的底面是一個三角形，假設底面積是 6 平方公分。');
  tri(0, C.orange);
  sc.text(300, 190, '底面積 6', { 'font-size': 13 });
  await S.say('把一樣的三角形，一層一層往上疊。');
  for (let k = 1; k <= 5; k++) { const t = tri(k * 18, k % 2 ? '#ffb74d' : C.orange, 0); await sc.show(t, 220); sfx('tick', k); }
  sc.line(250, 200, 250, 110, C.red, 3);
  sc.text(276, 150, '高 6', { fill: C.red, 'font-size': 13 });
  await eq(S, '每層 6 立方公分 × 6 層 = 36 立方公分');
  await S.say('每疊高 1 公分，就多 6 立方公分。疊 6 公分高，就是 6 乘 6 等於 36 立方公分。');
  await eq(S, '柱體體積 = 底面積 × 高');
  await S.say('不管底面是三角形、四邊形還是圓形，柱體的體積都是底面積乘以高。');
});

const scale = L('scale', '放大與縮小', '邊長變 2 倍，角度不變，面積變 4 倍', '🔍', async (S) => {
  const sc = new Scene(S, 360, 250);
  const u = 20, x0 = 30, y0 = 210;
  for (let i = 0; i <= 16; i++) sc.line(x0 + i * u, y0 - 9 * u, x0 + i * u, y0, C.light, 1);
  for (let j = 0; j <= 9; j++) sc.line(x0, y0 - j * u, x0 + 16 * u, y0 - j * u, C.light, 1);
  const shape = (k, ox) => `M${x0 + ox * u} ${y0}h${3 * k * u}v${-2 * k * u}h${-2 * k * u}Z`;
  sc.path(shape(1, 1), C.blue, { 'stroke-width': 2 });
  sc.text(x0 + 2.5 * u, y0 + 14, '3', { 'font-size': 12 }); sc.text(x0 + 4.6 * u, y0 - u, '2', { 'font-size': 12 });
  await S.say('一個梯形，底 3 格、高 2 格。');
  const big = sc.path(shape(1, 6), C.orange, { 'stroke-width': 2, opacity: 0.85 });
  await S.say('把它放大 2 倍……');
  await sc.tween(big, { d: shape(2, 6) }, 1400);
  sc.text(x0 + 9 * u, y0 + 14, '6', { 'font-size': 12 }); sc.text(x0 + 12.5 * u, y0 - 2 * u, '4', { 'font-size': 12 });
  await eq(S, '每一邊都變 2 倍，形狀和角度都不變');
  await S.say('每一邊都變成 2 倍，但是形狀一樣，角的大小也一樣。');
  await eq(S, '面積變 2 × 2 = 4 倍');
  await S.say('長變 2 倍、高也變 2 倍，所以面積變成 4 倍。地圖的比例尺也是同樣的道理。');
});

const speed = L('speed', '速率', '每小時走多遠：距離 = 速率 × 時間', '🚗', async (S) => {
  const sc = new Scene(S, 400, 200);
  const x0 = 30, k = 1.3;
  sc.line(x0, 140, x0 + 240 * k, 140, C.ink, 3);
  for (let h = 0; h <= 4; h++) { sc.line(x0 + h * 60 * k, 132, x0 + h * 60 * k, 148, C.ink, 2); sc.text(x0 + h * 60 * k, 166, `${h * 60}`, { 'font-size': 12 }); }
  sc.text(x0 + 240 * k + 34, 166, '公里', { 'font-size': 11 });
  const car = sc.emoji(x0, 118, '🚗', 30);
  const clk = sc.text(190, 40, '0 小時', { 'font-size': 20, fill: C.blue });
  await S.say('阿奇開巡邏車，每小時走 60 公里，這叫做時速 60 公里。');
  for (let h = 1; h <= 4; h++) {
    await sc.move(car, { x: h * 60 * k }, 900);
    clk.textContent = `${h} 小時`; sfx('tick', h);
    await S.say(`${h} 小時，走了 ${h * 60} 公里。`, 200);
  }
  await eq(S, '距離 = 速率 × 時間：60 × 4 = 240 公里');
  await eq(S, '速率 = 距離 ÷ 時間，時間 = 距離 ÷ 速率');
  await S.say('知道其中兩個，就能算出第三個。');
});

const pie = L('pie', '圓形百分圖', '100% 繞成一個圓', '🥧', async (S) => {
  const sc = new Scene(S, 360, 260);
  const parts = [['存起來', 40, C.blue], ['買書', 30, C.orange], ['點心', 20, C.green], ['其他', 10, C.purple]];
  let x = 30;
  await S.say('天天的零用錢：存起來 40%，買書 30%，點心 20%，其他 10%。');
  for (const [n, p, col] of parts) { sc.rect(x, 20, p * 3, 30, col, { 'stroke-width': 1.5 }); sc.text(x + p * 1.5, 35, `${p}%`, { fill: '#fff', 'font-size': 13 }); x += p * 3; sfx('pop'); await S.wait(250); }
  await S.say('全部是 100%。把這一條繞成一個圓……');
  const cx = 180, cy = 160, r = 80;
  let a = 0;
  for (const [n, p, col] of parts) {
    const deg = p * 3.6, wd = sc.path(wedge(cx, cy, r, a, a), col, { 'stroke-width': 1.5 });
    await sc.tween(wd, { d: wedge(cx, cy, r, a, a + deg) }, 600);
    const [tx, ty] = polar(cx, cy, r * 0.62, a + deg / 2);
    sc.text(tx, ty, n, { fill: '#fff', 'font-size': 12 });
    a += deg;
  }
  await eq(S, '每 1% 是 3.6 度：40% → 144 度');
  await S.say('整個圓 360 度就是 100%，每 1% 是 3.6 度。看一眼就知道哪一項占最多。');
});

export default [pi, circleArea, fracDiv, ratio, prism, scale, speed, pie];
