// 概念動畫教室・三年級
import { Scene, C, eq, range, L, sfx, polar, frac } from './kit.js';

const divide = L('divide', '除法：包裝與餘數', '14 ÷ 4 = 3 … 2', '➗', async (S) => {
  const sc = new Scene(S, 360, 230);
  const ck = range(0, 13).map((i) => sc.circle(30 + (i % 7) * 44, 40 + Math.floor(i / 7) * 40, 14, '#d7a86e'));
  await S.say('有 14 塊餅乾，每 4 塊裝成一袋。可以裝幾袋？');
  for (let b = 0; b < 3; b++) {
    sc.rect(20 + b * 110, 140, 96, 50, '#e3f2fd', { rx: 10, 'stroke-width': 2 });
    await Promise.all(range(0, 3).map((i) => { const c = ck[b * 4 + i]; return sc.move(c, { x: 38 + b * 110 + i * 20 - +c.getAttribute('cx'), y: 165 - +c.getAttribute('cy') }, 600); }));
    sc.text(68 + b * 110, 206, `第 ${b + 1} 袋`, { 'font-size': 13 });
    await S.say(`第 ${b + 1} 袋。`, 200);
  }
  await Promise.all(ck.slice(12).map((c) => sc.tween(c, { fill: C.red }, 300)));
  await S.say('剩下 2 塊，不夠裝一袋了。');
  await eq(S, '14 ÷ 4 = 3 … 2');
  await S.say('14 除以 4，商是 3，餘數是 2。餘數一定要比 4 小。');
  await eq(S, '驗算：4 × 3 + 2 = 14');
});

const fracCmp = L('fraccmp', '分數比大小', '分得越多份，每一份越小', '🍫', async (S) => {
  const sc = new Scene(S, 360, 240);
  const W = 260, x0 = 70;
  const rows = [2, 3, 4, 6];
  await S.say('一樣長的巧克力，分別平分成 2、3、4、6 份。');
  for (let r = 0; r < rows.length; r++) {
    const n = rows[r], y = 20 + r * 52;
    for (let i = 0; i < n; i++) sc.rect(x0 + (i * W) / n, y, W / n, 36, i === 0 ? C.orange : '#fff3e0', { 'stroke-width': 2 });
    sc.el('foreignObject', { x: 6, y: y - 2, width: 56, height: 44 }).innerHTML = `<div xmlns="http://www.w3.org/1999/xhtml" class="lab-fo">${frac(1, n)}</div>`;
    sfx('pop'); await S.wait(500);
  }
  await S.say('看橘色的一份：2 分之 1 最大，6 分之 1 最小。');
  await eq(S, `${frac(1, 2)} ＞ ${frac(1, 3)} ＞ ${frac(1, 4)} ＞ ${frac(1, 6)}`);
  await S.say('分子都是 1 的時候，分母越大，每一份就越小。');
});

const decimal = L('decimal', '一位小數', '1 平分成 10 份，一份是 0.1', '🔢', async (S) => {
  const sc = new Scene(S, 360, 230);
  const x0 = 30, W = 300;
  const cells = range(0, 9).map((i) => sc.rect(x0 + i * 30, 40, 30, 40, '#fff', { 'stroke-width': 2 }));
  sc.text(180, 24, '1 條');
  await S.say('把 1 條平分成 10 份。');
  sc.set(cells[0], { fill: C.blue }); sfx('pop');
  await eq(S, `一份是 ${frac(1, 10)}，也寫成 0.1`);
  await S.say('一份是 10 分之 1，也可以寫成 0 點 1。');
  for (let i = 1; i < 7; i++) { sc.set(cells[i], { fill: C.blue }); sfx('tick', i); await S.wait(200); }
  await S.say('塗 7 份，就是 0 點 7。');
  sc.line(x0, 150, x0 + W, 150, C.ink, 3);
  for (let i = 0; i <= 10; i++) { sc.line(x0 + i * 30, 142, x0 + i * 30, 158, C.ink, 2); if (i === 0 || i === 10) sc.text(x0 + i * 30, 176, String(i / 10)); }
  const arrow = sc.path(`M${x0} 132l-7 -12h14z`, C.red, { t: { x: 0 } });
  await sc.move(arrow, { x: 210 }, 1200);
  sc.text(x0 + 210, 176, '0.7', { fill: C.red });
  await eq(S, '0.7 在 0 和 1 中間，比較靠近 1');
  await S.say('在數線上，0 點 7 在 0 和 1 的中間，往右數 7 格。');
});

const area = L('area', '面積', '數一數有幾個 1 平方公分', '⬛', async (S) => {
  const sc = new Scene(S, 360, 230);
  const u = 40, x0 = 100, y0 = 40, w = 4, h = 3;
  sc.rect(x0, y0, w * u, h * u, 'none', { 'stroke-width': 3 });
  sc.text(x0 + (w * u) / 2, y0 - 14, `${w} 公分`); sc.text(x0 + w * u + 34, y0 + (h * u) / 2, `${h} 公分`);
  await S.say('這個長方形有多大？用邊長 1 公分的小正方形來鋪。');
  const sq = sc.rect(20, 180, u, u, C.green, { opacity: 0.8 });
  sc.text(40, 172, '1 平方公分', { 'font-size': 12 });
  let k = 0;
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      k++;
      const t = sc.rect(x0 + c * u, y0 + r * u, u, u, C.green, { opacity: 0.75 });
      sc.text(x0 + c * u + u / 2, y0 + r * u + u / 2, String(k), { fill: '#fff' });
      sfx('tick', k); await S.wait(160);
    }
    await S.say(`第 ${r + 1} 排 ${w} 個`, 150);
  }
  sq.remove();
  await eq(S, `${w} × ${h} = 12 平方公分`);
  await S.say(`每排 ${w} 個，有 ${h} 排，一共 12 個 1 平方公分。面積就是 12 平方公分。`);
});

const perim = L('perimeter', '周長和面積不一樣', '周長是一圈的長，面積是裡面的大小', '🐜', async (S) => {
  const sc = new Scene(S, 360, 230);
  const u = 40, x0 = 100, y0 = 40, w = 4, h = 3;
  sc.rect(x0, y0, w * u, h * u, '#fffde7', { 'stroke-width': 2 });
  const P = [[x0, y0], [x0 + w * u, y0], [x0 + w * u, y0 + h * u], [x0, y0 + h * u], [x0, y0]];
  const ant = sc.emoji(x0, y0, '🐜', 24);
  await S.say('螞蟻沿著邊走一圈，走過的長度就是「周長」。');
  let len = 0;
  const trail = [];
  for (let i = 0; i < 4; i++) {
    const [ax, ay] = P[i], [bx, by] = P[i + 1], seg = i % 2 ? h : w;
    const ln = sc.line(ax, ay, ax, ay, C.red, 5);
    trail.push(ln);
    await Promise.all([sc.tween(ln, { x2: bx, y2: by }, 700), sc.move(ant, { x: bx - x0, y: by - y0 }, 700)]);
    len += seg;
    await S.say(`${len} 公分`, 150);
  }
  await eq(S, '周長：4 + 3 + 4 + 3 = 14 公分');
  await S.say('周長是 14 公分。');
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) sc.rect(x0 + c * u + 3, y0 + r * u + 3, u - 6, u - 6, C.blue, { opacity: 0.5, 'stroke-width': 0 });
  sfx('ding');
  await eq(S, '面積：4 × 3 = 12 平方公分');
  await S.say('裡面鋪滿的大小是面積，12 平方公分。周長是「線」，面積是「面」，單位也不一樣。');
});

const circle = L('circle', '圓的半徑和直徑', '半徑都一樣長，直徑是半徑的 2 倍', '⭕', async (S) => {
  const sc = new Scene(S, 300, 240);
  const cx = 150, cy = 120, r = 90;
  const ring = sc.circle(cx, cy, r, 'none', { 'stroke-width': 3, 'stroke-dasharray': '566', 'stroke-dashoffset': 566 });
  const arm = sc.line(cx, cy, cx, cy - r, C.red, 4, { t: { ox: cx, oy: cy, r: 0 } });
  sc.circle(cx, cy, 5, C.ink);
  await S.say('用圓規畫圓：針尖不動的點是圓心。');
  await Promise.all([sc.move(arm, { r: 360 }, 2200), sc.tween(ring, { 'stroke-dashoffset': 0 }, 2200)]);
  await S.say('從圓心到圓上任何一點，都一樣長，叫做半徑。');
  for (const d of [40, 130, 220, 300]) { const [x, y] = polar(cx, cy, r, d); sc.line(cx, cy, x, y, C.blue, 2); }
  sfx('ding');
  await eq(S, '半徑都一樣長');
  const dia = sc.line(cx - r, cy, cx + r, cy, C.green, 5);
  await sc.pop(dia);
  await eq(S, '直徑 = 半徑 × 2');
  await S.say('穿過圓心、兩頭碰到圓的線叫做直徑。直徑是半徑的 2 倍。');
});

export default [divide, fracCmp, decimal, area, perim, circle];
