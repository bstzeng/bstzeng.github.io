// 概念動畫教室・五年級
import { Scene, C, eq, range, L, sfx, wedge, frac } from './kit.js';

const dirDeg = ([ax, ay], [bx, by]) => ((Math.atan2(bx - ax, -(by - ay)) * 180) / Math.PI + 360) % 360;
const poly = (pts) => 'M' + pts.map((p) => p.join(' ')).join('L') + 'Z';

const triSum = L('trisum', '三角形的內角和', '三個角拼起來剛好是一直線', '🔺', async (S) => {
  const sc = new Scene(S, 360, 270);
  const A = [50, 170], B = [310, 170], T = [140, 40];
  sc.path(poly([A, B, T]), '#fff8e1', { 'stroke-width': 2.5 });
  // 每個角：從一邊順時針轉到另一邊
  const corners = [[A, T, B, C.red], [B, A, T, C.blue], [T, B, A, C.green]].map(([v, p, q, col]) => {
    let a0 = dirDeg(v, p), a1 = dirDeg(v, q); if (a1 < a0) a1 += 360;
    sc.path(wedge(v[0], v[1], 30, a0, a1), col, { 'stroke-width': 0, opacity: 0.25 });
    return { v, a0, a1, col, el: sc.path(wedge(0, 0, 30, a0, a1), col, { 'stroke-width': 1, opacity: 0.9, t: { x: v[0], y: v[1] } }) };
  });
  await S.say('三角形有三個角，分別塗上紅、藍、綠。');
  await S.say('把三個角剪下來，拼在一起……');
  const P = [180, 250];
  sc.line(30, 250, 330, 250, C.ink, 2, { 'stroke-dasharray': '6 4' });
  let start = 270; // 從左邊（270 度）開始，順時針排到右邊（90 度）
  for (const c of corners) {
    const rot = start - c.a0;
    await sc.move(c.el, { x: P[0], y: P[1], r: rot, s: 1.6 }, 1000);
    start += c.a1 - c.a0; sfx('pop');
  }
  await eq(S, '三個角拼成平角：180°');
  await S.say('三個角剛好拼成一條直線，是一個平角。所以三角形的三個角加起來是 180 度。');
});

const para = L('paraarea', '平行四邊形的面積', '剪下一塊移過去，變成長方形', '▱', async (S) => {
  const sc = new Scene(S, 380, 230);
  const tri = sc.path(poly([[60, 180], [120, 180], [120, 60]]), C.orange, { 'stroke-width': 2 });
  sc.path(poly([[120, 180], [260, 180], [320, 60], [120, 60]]), C.orange, { 'stroke-width': 2 });
  sc.text(160, 200, '底');
  await S.say('平行四邊形的面積怎麼算？');
  const h = sc.line(120, 60, 120, 180, C.red, 3, { 'stroke-dasharray': '6 4' });
  sc.text(108, 120, '高', { fill: C.red });
  await sc.pop(h);
  await S.say('沿著高剪一刀，剪下左邊的三角形。');
  await sc.move(tri, { x: 0, y: -14 }, 400);
  await sc.move(tri, { x: 200, y: -14 }, 1200);
  await sc.move(tri, { x: 200, y: 0 }, 400);
  await eq(S, '變成長方形：長 = 底，寬 = 高');
  await S.say('移到右邊，剛好變成長方形！長方形的長就是原來的底，寬就是高。');
  await eq(S, '平行四邊形面積 = 底 × 高');
});

const triArea = L('triarea', '三角形的面積', '兩個一樣的三角形拼成平行四邊形', '📐', async (S) => {
  const sc = new Scene(S, 360, 230);
  const pts = [[70, 190], [230, 190], [130, 60]], M = [180, 125];
  const copy = sc.path(poly(pts), C.blue, { 'stroke-width': 2, opacity: 0.85, t: { ox: M[0], oy: M[1] } });
  sc.path(poly(pts), C.orange, { 'stroke-width': 2 });
  sc.line(130, 60, 130, 190, C.red, 2.5, { 'stroke-dasharray': '6 4' });
  sc.text(150, 208, '底'); sc.text(118, 130, '高', { fill: C.red });
  await S.say('再拿一個一模一樣的三角形。');
  await sc.move(copy, { r: 180 }, 1500);
  await eq(S, '兩個三角形 = 一個平行四邊形');
  await S.say('轉半圈拼上去，變成一個平行四邊形，面積是底乘以高。');
  await eq(S, '三角形面積 = 底 × 高 ÷ 2');
  await S.say('一個三角形是它的一半，所以三角形面積是底乘以高，再除以 2。');
});

const trap = L('traparea', '梯形的面積', '兩個梯形拼成平行四邊形', '⏢', async (S) => {
  const sc = new Scene(S, 380, 230);
  const pts = [[40, 180], [200, 180], [160, 80], [80, 80]], M = [180, 130];
  const copy = sc.path(poly(pts), C.blue, { 'stroke-width': 2, opacity: 0.85, t: { ox: M[0], oy: M[1] } });
  sc.path(poly(pts), C.orange, { 'stroke-width': 2 });
  sc.text(120, 72, '上底'); sc.text(120, 198, '下底');
  await S.say('梯形有上底和下底。再拿一個一樣的梯形，倒過來拼在旁邊。');
  await sc.move(copy, { r: 180 }, 1500);
  await eq(S, '新的底 = 上底 + 下底');
  await S.say('拼成一個平行四邊形，它的底是上底加下底，高不變。');
  await eq(S, '梯形面積 = (上底 + 下底) × 高 ÷ 2');
  await S.say('一個梯形是一半，所以梯形面積是上底加下底，乘以高，再除以 2。');
});

const common = L('commonden', '異分母分數相加', '先通分，切成一樣大再加', '➕', async (S) => {
  const sc = new Scene(S, 360, 240);
  const x0 = 60, W = 240;
  const bar = (y, n, k, col) => { const cells = range(0, n - 1).map((i) => sc.rect(x0 + (i * W) / n, y, W / n, 40, i < k ? col : '#fff', { 'stroke-width': 2 })); return cells; };
  const fo = (y, html) => { const f = sc.el('foreignObject', { x: 0, y, width: 56, height: 44 }); f.innerHTML = `<div xmlns="http://www.w3.org/1999/xhtml" class="lab-fo">${html}</div>`; return f; };
  bar(30, 2, 1, C.orange); const f1 = fo(28, frac(1, 2));
  bar(90, 3, 1, C.blue); const f2 = fo(88, frac(1, 3));
  await S.say('2 分之 1 加 3 分之 1。兩塊大小不一樣，不能直接加。');
  await S.say('把它們都切成 6 份。');
  for (const [y, n] of [[30, 2], [90, 3]]) for (let i = 1; i < 6; i++) if ((i * n) % 6) { const ln = sc.line(x0 + (i * W) / 6, y, x0 + (i * W) / 6, y + 40, C.ink, 1.5, { opacity: 0 }); sc.show(ln, 200); }
  await S.wait(500);
  f1.innerHTML = `<div xmlns="http://www.w3.org/1999/xhtml" class="lab-fo">${frac(3, 6)}</div>`;
  f2.innerHTML = `<div xmlns="http://www.w3.org/1999/xhtml" class="lab-fo">${frac(2, 6)}</div>`;
  sfx('ding');
  await S.say('2 分之 1 變成 6 分之 3，3 分之 1 變成 6 分之 2。');
  const res = bar(170, 6, 0, '#fff');
  for (let i = 0; i < 5; i++) { sc.set(res[i], { fill: i < 3 ? C.orange : C.blue }); sfx('tick', i); await S.wait(250); }
  fo(168, frac(5, 6));
  await eq(S, `${frac(1, 2)} + ${frac(1, 3)} = ${frac(3, 6)} + ${frac(2, 6)} = ${frac(5, 6)}`);
  await S.say('一樣大的才能加：6 分之 3 加 6 分之 2，等於 6 分之 5。');
});

const fracMul = L('fracmul', '分數乘以分數', '面積模型：3/4 的 2/3', '✖️', async (S) => {
  const sc = new Scene(S, 360, 240);
  const x0 = 90, y0 = 20, W = 180;
  sc.rect(x0, y0, W, W, '#fff', { 'stroke-width': 3 });
  await S.say('一塊正方形的田，是 1。先把它直的平分成 4 份，塗 3 份：是 4 分之 3。');
  for (let i = 0; i < 4; i++) { const r = sc.rect(x0 + (i * W) / 4, y0, W / 4, W, i < 3 ? C.yellow : 'none', { 'stroke-width': 1.5, opacity: 0 }); await sc.show(r, 250); }
  await S.say('再橫的平分成 3 份，取其中 2 份：就是 4 分之 3 的 3 分之 2。');
  for (let j = 0; j < 3; j++) { const r = sc.rect(x0, y0 + (j * W) / 3, W, W / 3, j < 2 ? C.blue : 'none', { 'stroke-width': 1.5, opacity: 0, 'fill-opacity': 0.45 }); await sc.show(r, 250); }
  await S.say('兩種顏色重疊的格子有幾個？全部有幾格？');
  let k = 0;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { k++; sc.text(x0 + (i + 0.5) * (W / 4), y0 + (j + 0.5) * (W / 3), String(k)); sfx('tick', k); await S.wait(200); }
  await eq(S, `${frac(3, 4)} × ${frac(2, 3)} = ${frac('3 × 2', '4 × 3')} = ${frac(6, 12)}`);
  await S.say('全部 4 乘 3 等於 12 格，重疊的是 3 乘 2 等於 6 格。分子乘分子，分母乘分母，得到 12 分之 6，也就是 2 分之 1。');
});

// 等角投影的小正方體
const iso = (sc, x, y, z, s = 22, col = C.orange, p) => {
  const X = 180 + (x - y) * s * 0.87, Y = 200 + (x + y) * s * 0.5 - z * s;
  const g = sc.g({}, p);
  sc.path(`M${X} ${Y}l${s * 0.87} ${-s * 0.5}l${-s * 0.87} ${-s * 0.5}l${-s * 0.87} ${s * 0.5}Z`, '#ffcc80', { 'stroke-width': 1 }, g);
  sc.path(`M${X} ${Y}l${-s * 0.87} ${-s * 0.5}v${s}l${s * 0.87} ${s * 0.5}Z`, col, { 'stroke-width': 1 }, g);
  sc.path(`M${X} ${Y}l${s * 0.87} ${-s * 0.5}v${s}l${-s * 0.87} ${s * 0.5}Z`, '#e65100', { 'stroke-width': 1 }, g);
  return g;
};
const volume = L('volume', '長方體的體積', '一層一層疊上 1 立方公分', '🧊', async (S) => {
  const sc = new Scene(S, 360, 260);
  const l = 4, w = 3, h = 3;
  await S.say('體積就是能放進幾個 1 立方公分的小正方體。');
  await S.say(`先鋪第一層：長 ${l} 個、寬 ${w} 個。`);
  // 從後面畫到前面，前面的才會蓋住後面的
  for (let z = 0; z < h; z++) {
    for (let y = w - 1; y >= 0; y--) for (let x = l - 1; x >= 0; x--) {
      const g = iso(sc, -x + 1.5, -y + 0.5, z);
      g.setAttribute('opacity', 0); sc.fade(g, 1, 150); await S.wait(z ? 30 : 90);
    }
    sfx('ding');
    await S.say(z === 0 ? `一層有 ${l} × ${w} = ${l * w} 個。` : `第 ${z + 1} 層，一共 ${l * w * (z + 1)} 個。`, 200);
  }
  await eq(S, `${l} × ${w} × ${h} = ${l * w * h} 立方公分`);
  await S.say(`每層 ${l * w} 個，疊 ${h} 層：長乘寬乘高，等於 ${l * w * h} 立方公分。`);
});

const sym = L('symmetry', '線對稱圖形', '沿著對稱軸對折，兩邊完全重合', '🦋', async (S) => {
  const sc = new Scene(S, 360, 240);
  const ax = 180;
  const half = [[180, 40], [230, 20], [300, 50], [270, 110], [310, 170], [240, 210], [180, 150]];
  const d = (f) => poly(half.map(([x, y]) => [f(x), y]));
  sc.path(d((x) => x), C.purple, { 'stroke-width': 2, opacity: 0.85 });
  const mirror = sc.path(d(() => ax), C.pink, { 'stroke-width': 2, opacity: 0.85 });
  sc.line(ax, 10, ax, 230, C.red, 2.5, { 'stroke-dasharray': '8 5' });
  sc.text(ax, 236, '對稱軸', { fill: C.red, 'font-size': 13 });
  await S.say('這是半隻蝴蝶，紅色虛線是對稱軸。');
  await S.say('把它沿著對稱軸翻過去……');
  await sc.tween(mirror, { d: d((x) => 2 * ax - x) }, 1500);
  await eq(S, '對折後兩邊完全重合');
  await S.say('兩邊一模一樣，對折後可以完全重合，這就是線對稱圖形。');
  await eq(S, '對應點到對稱軸的距離相等');
  sc.line(300, 50, 60, 50, C.blue, 2, { 'stroke-dasharray': '4 3' });
  sc.circle(300, 50, 5, C.blue); sc.circle(60, 50, 5, C.blue);
  await S.say('兩個對應點到對稱軸一樣遠。');
});

export default [triSum, para, triArea, trap, common, fracMul, volume, sym];
