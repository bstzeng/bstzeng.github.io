// 概念動畫教室・二年級
import { Scene, C, eq, range, L, sfx, polar, wedge, frac } from './kit.js';

const groups = L('mulmean', '乘法是幾個幾', '3 + 3 + 3 + 3 就是 3 × 4', '✖️', async (S) => {
  const sc = new Scene(S, 360, 230);
  const plates = [];
  await S.say('毛毛有 4 個盤子，每個盤子放 3 塊餅乾。');
  for (let p = 0; p < 4; p++) {
    const cx = 50 + p * 87;
    sc.el('ellipse', { cx, cy: 70, rx: 38, ry: 26, fill: '#fff', stroke: C.grey, 'stroke-width': 3 });
    const ck = range(0, 2).map((i) => sc.circle(cx - 16 + i * 16, 70, 8, '#d7a86e'));
    ck.forEach((c) => c.setAttribute('opacity', 0));
    await sc.pop(ck, 250);
    plates.push(ck);
  }
  await eq(S, '3 + 3 + 3 + 3 = 12');
  await S.say('一共有幾塊？3 加 3 加 3 加 3，等於 12。');
  await S.say('一樣多的一直加，可以寫成乘法。');
  await Promise.all(plates.flatMap((ck, r) => ck.map((c, i) => sc.move(c, { x: 130 + i * 30 - +c.getAttribute('cx'), y: 125 + r * 24 - 70 }, 700))));
  await eq(S, '3 × 4 = 12（4 個 3）');
  await S.say('3 的 4 倍，就是 3 乘以 4，等於 12。');
});

const swap = L('mulswap', '乘法交換', '3 × 5 和 5 × 3 一樣多', '🔄', async (S) => {
  const sc = new Scene(S, 360, 240);
  const g = sc.g({ t: { ox: 180, oy: 115 } });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) sc.circle(110 + c * 35, 80 + r * 35, 13, [C.orange, C.blue, C.green][r], {}, g);
  await S.say('這裡排了 3 排，每排 5 個：5 乘以 3 等於 15。');
  await eq(S, '5 × 3 = 15');
  await S.say('把整個圖轉一下……');
  await sc.move(g, { r: 90 }, 1200);
  await eq(S, '3 × 5 = 15');
  await S.say('現在變成 5 排，每排 3 個：3 乘以 5，還是 15。點點沒有變多也沒有變少！');
  await eq(S, '兩個數交換位置相乘，答案一樣');
});

const hundreds = L('place1000', '十、百、千', '10 個十是一百，10 個百是一千', '🧱', async (S) => {
  const sc = new Scene(S, 360, 240);
  await S.say('一條代表 10 個一。');
  const rods = range(0, 9).map((i) => {
    const g = sc.g({ t: { x: 20 + i * 16, y: 20 } });
    for (let k = 0; k < 10; k++) sc.rect(0, k * 10, 10, 10, C.yellow, { 'stroke-width': 1 }, g);
    return g;
  });
  await sc.show(rods, 400);
  sc.text(95, 135, '10 條「十」');
  await S.say('10 條十，合起來……');
  await Promise.all(rods.map((r, i) => sc.move(r, { x: 220 + i * 10, y: 20 }, 900)));
  sc.text(270, 135, '一百');
  await eq(S, '10 個十 = 100');
  await S.say('排成一片，就是一百。');
  await S.say('那 10 片一百疊起來呢？');
  const stack = sc.g({ t: { x: 0, y: 0 } });
  for (let k = 0; k < 10; k++) {
    const x = 100 + k * 4, y = 210 - k * 4;
    sc.path(`M${x} ${y}L${x + 50} ${y}L${x + 70} ${y - 16}L${x + 20} ${y - 16}Z`, C.orange, { 'stroke-width': 1 }, stack);
    sfx('tick', k); await S.wait(120);
  }
  sc.text(240, 200, '= 一千');
  await eq(S, '10 個百 = 1000');
  await S.say('10 個百，就是一千。');
});

const fracIntro = L('fraction', '認識分數', '一樣大地分，才是幾分之一', '🍕', async (S) => {
  const sc = new Scene(S, 360, 230);
  const cx = 110, cy = 110, r = 80;
  const wedges = range(0, 3).map((i) => sc.path(wedge(cx, cy, r, i * 90, i * 90 + 90), '#ffe0b2', { 'stroke-width': 2.5 }));
  await S.say('一個披薩平分成 4 塊，每一塊都一樣大。');
  sc.set(wedges[0], { fill: C.orange });
  sfx('pop');
  await S.wait(300);
  await eq(S, `一塊是 ${frac(1, 4)} 個披薩`);
  await S.say('其中一塊，就是 4 分之 1 個披薩。');
  for (const k of [1, 2]) { sc.set(wedges[k], { fill: C.orange }); sfx('pop'); await S.wait(300); }
  await eq(S, `3 塊是 ${frac(3, 4)} 個披薩`);
  await S.say('3 塊就是 4 分之 3 個。');
  await S.say('如果切得不一樣大呢？');
  sc.circle(270, 110, 70, '#ffe0b2', { 'stroke-width': 2.5 });
  sc.line(230, 52, 230, 168, C.ink, 2.5);
  sc.text(270, 205, '✘ 不一樣大', { fill: C.red });
  await S.say('分得不一樣大，就不能說是 2 分之 1。分數一定要平分！');
});

const ruler = L('ruler', '用尺量長度', '從 0 開始量，或用終點減起點', '📏', async (S) => {
  const sc = new Scene(S, 360, 200);
  const X = (cm) => 20 + cm * 30;
  sc.rect(15, 110, 330, 40, '#fff8e1');
  for (let i = 0; i <= 10; i++) { sc.line(X(i), 110, X(i), 126, C.ink, 2); sc.text(X(i), 138, String(i), { 'font-size': 13 }); }
  const pen = sc.g({ t: { x: 0 } });
  sc.rect(X(0), 80, 7 * 30 - 18, 20, C.blue, { rx: 3 }, pen); sc.path(`M${X(7) - 18} 80L${X(7)} 90L${X(7) - 18} 100Z`, '#bbdefb', {}, pen);
  await S.say('鉛筆的一頭對齊 0，另一頭到 7，長 7 公分。');
  await eq(S, '從 0 量起：讀終點 → 7 公分');
  await S.say('如果沒有從 0 開始呢？');
  await sc.move(pen, { x: 60 }, 900);
  await S.say('現在從 2 到 9。');
  await eq(S, '9 − 2 = 7 公分');
  await S.say('終點減起點，9 減 2，還是 7 公分。');
});

const minutes = L('minutes', '幾點幾分', '長針走一大格是 5 分鐘', '⏰', async (S) => {
  const sc = new Scene(S, 260, 240);
  sc.circle(130, 120, 100, '#fff', { 'stroke-width': 4 });
  for (let i = 0; i < 60; i++) { const [x1, y1] = polar(130, 120, 100, i * 6), [x2, y2] = polar(130, 120, i % 5 ? 94 : 88, i * 6); sc.line(x1, y1, x2, y2, C.ink, i % 5 ? 1 : 2.5); }
  for (let i = 1; i <= 12; i++) { const [x, y] = polar(130, 120, 74, i * 30); sc.text(x, y, String(i), { 'font-size': 17 }); }
  const hour = sc.line(130, 120, 130, 72, C.ink, 8, { t: { ox: 130, oy: 120, r: 60 } });
  const minute = sc.line(130, 120, 130, 36, C.red, 4, { t: { ox: 130, oy: 120, r: 0 } });
  const lab = sc.text(130, 160, '0', { fill: C.red, 'font-size': 20 });
  await S.say('長針從 12 開始，每走一大格是 5 分鐘。');
  for (let k = 1; k <= 4; k++) {
    await Promise.all([sc.move(minute, { r: k * 30 }, 500), sc.move(hour, { r: 60 + k * 2.5 }, 500)]);
    lab.textContent = String(k * 5); sfx('tick', k);
    await S.say(`${k * 5} 分`, 200);
  }
  await eq(S, '2 點 20 分');
  await S.say('短針過了 2，長針指著 4，是 2 點 20 分。');
});

const share = L('share', '分裝與平分', '一個一個輪流分，分到一樣多', '🍬', async (S) => {
  const sc = new Scene(S, 360, 230);
  const cand = range(0, 11).map((i) => sc.emoji(40 + (i % 6) * 26, 40 + Math.floor(i / 6) * 30, '🍬', 22));
  const kids = range(0, 2).map((i) => { sc.rect(30 + i * 110, 150, 90, 60, '#fff', { rx: 10, 'stroke-width': 2 }); return [0, 75 + i * 110]; });
  await S.say('12 顆糖平分給 3 個小朋友，每人一顆一顆輪流拿。');
  for (let i = 0; i < 12; i++) {
    const k = i % 3, slot = Math.floor(i / 3);
    const tx = 50 + k * 110 + slot * 18, ty = 180;
    await sc.move(cand[i], { x: tx - (40 + (i % 6) * 26), y: ty - (40 + Math.floor(i / 6) * 30) }, 260);
    sfx('tick', i);
  }
  await eq(S, '每人 4 顆：12 平分成 3 份');
  await S.say('分完了，每個人都是 4 顆，一樣多。這就是平分。');
});

export default [groups, swap, hundreds, fracIntro, ruler, minutes, share];
