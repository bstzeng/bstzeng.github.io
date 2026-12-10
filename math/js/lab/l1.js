// 概念動畫教室・一年級
import { Scene, C, eq, range, L, sfx, polar } from './kit.js';

// 十格板：2 排 × 5 格
function tenFrame(sc, x0, y0, s = 40) {
  const cells = [];
  for (let i = 0; i < 10; i++) {
    const x = x0 + (i % 5) * s, y = y0 + Math.floor(i / 5) * s;
    sc.rect(x, y, s, s, '#fff', { 'stroke-width': 2 });
    cells.push([x + s / 2, y + s / 2]);
  }
  return cells;
}

const make10 = L('make10', '湊成 10', '十格板裡，幾和幾合起來是 10', '🔟', async (S) => {
  const sc = new Scene(S, 360, 200);
  const cells = tenFrame(sc, 80, 40);
  await S.say('這是十格板，一共有 10 格。');
  const pairs = [[6, 4], [7, 3], [9, 1]];
  let eqEl = null;
  for (const [a, b] of pairs) {
    const dots = [];
    for (let i = 0; i < a; i++) { const d = sc.circle(...cells[i], 15, C.orange); d.setAttribute('opacity', 0); dots.push(d); await sc.pop(d, 160); }
    await S.say(`先放 ${a} 個橘色的。還空幾格？`);
    for (let i = a; i < 10; i++) { const d = sc.circle(...cells[i], 15, C.blue); d.setAttribute('opacity', 0); dots.push(d); await sc.pop(d, 200); }
    eqEl?.remove();
    eqEl = await eq(S, `${a} 和 ${b} 合起來是 10`);
    await S.say(`空 ${b} 格。${a} 和 ${b} 合起來就是 10。`);
    if (a !== 9) { await sc.fade(dots, 0, 300); sc.remove(dots); }
  }
  await S.say('1 和 9、2 和 8、3 和 7、4 和 6、5 和 5，都是好朋友數，合起來是 10！');
});

const addSub = L('addsub', '加法和減法', '合起來是加，拿走是減', '➕', async (S) => {
  const sc = new Scene(S, 360, 200);
  const A = range(0, 2).map((i) => sc.emoji(40 + i * 34, 100, '🍎', 30)), B = range(0, 1).map((i) => sc.emoji(250 + i * 34, 100, '🍎', 30));
  const lA = sc.text(80, 150, '3 個'), lB = sc.text(267, 150, '2 個');
  await S.say('左邊有 3 顆蘋果，右邊有 2 顆蘋果。');
  await S.say('把它們合起來。');
  await Promise.all([sc.move(B, { x: -138 }, 700), sc.fade([lA, lB], 0, 300)]);
  sfx('ding');
  const l5 = sc.text(97, 150, '5 個');
  const e1 = await eq(S, '3 + 2 = 5');
  await S.say('合起來一共 5 顆，這就是加法：3 加 2 等於 5。');
  await S.say('接下來，毛毛吃掉 2 顆。');
  await sc.move(B, { x: -138, y: -140 }, 700);
  l5.textContent = '3 個';
  e1.remove();
  await eq(S, '5 − 2 = 3');
  await S.say('拿走 2 顆，剩下 3 顆。這就是減法：5 減 2 等於 3。');
});

const bridge10 = L('bridge10', '湊十法', '8 + 5：先湊成 10 再加', '🧮', async (S) => {
  const sc = new Scene(S, 360, 220);
  const cells = tenFrame(sc, 30, 40, 36);
  const eight = range(0, 7).map((i) => sc.circle(...cells[i], 13, C.orange));
  const five = range(0, 4).map((i) => sc.circle(i < 2 ? 250 + i * 32 : 234 + (i - 2) * 32, i < 2 ? 58 : 94, 13, C.blue));
  await S.say('8 加 5 等於多少？十格板裡有 8 個，旁邊有 5 個。');
  await S.say('十格板還差 2 格就滿了。把 5 拆成 2 和 3。');
  await sc.move(five[0], { x: cells[8][0] - 250, y: cells[8][1] - 58 }, 600);
  await sc.move(five[1], { x: cells[9][0] - 282, y: cells[9][1] - 58 }, 600);
  sc.text(266, 140, '剩 3 個', { 'font-size': 14 });
  await eq(S, '8 + 2 = 10');
  await S.say('8 加 2 湊成 10。');
  await eq(S, '10 + 3 = 13');
  await S.say('10 再加剩下的 3，就是 13。所以 8 加 5 等於 13。');
});

const tensOnes = L('tens', '十個一捆', '數字的十位和個位', '🥢', async (S) => {
  const sc = new Scene(S, 360, 230);
  const n = 23, sticks = [];
  for (let i = 0; i < n; i++) {
    const x = 20 + (i % 12) * 28, y = 30 + Math.floor(i / 12) * 60;
    sticks.push(sc.rect(x, y, 6, 46, C.yellow, { rx: 2 }));
  }
  await S.say('這裡有很多根冰棒棍，一根一根數很慢。');
  await S.say('每 10 根綁成一捆！');
  for (let b = 0; b < 2; b++) {
    const grp = sticks.slice(b * 10, b * 10 + 10);
    await Promise.all(grp.map((s, i) => sc.move(s, { x: 60 + b * 70 + i * 4 - +s.getAttribute('x'), y: 150 - +s.getAttribute('y') }, 700)));
    const band = sc.rect(56 + b * 70, 168, 46, 8, C.red, { rx: 3 });
    await sc.pop(band);
    sc.text(80 + b * 70, 212, '10');
  }
  const rest = sticks.slice(20);
  await Promise.all(rest.map((s, i) => sc.move(s, { x: 230 + i * 20 - +s.getAttribute('x'), y: 150 - +s.getAttribute('y') }, 600)));
  sc.text(250, 212, '3');
  await S.say('2 捆，還有 3 根。');
  await eq(S, '<b class="c1">2</b> 個十和 <b class="c1">3</b> 個一，就是 <b>23</b>');
  await S.say('2 個十和 3 個一，就是 23。十位是 2，個位是 3。');
});

const longer = L('longer', '比長短', '起點要對齊才能比', '📏', async (S) => {
  const sc = new Scene(S, 360, 200);
  const g1 = sc.g({ t: { x: 0 } }), g2 = sc.g({ t: { x: 0 } });
  sc.rect(70, 50, 200, 22, C.yellow, { rx: 4 }, g1); sc.path('M270 50L300 61L270 72Z', '#ffe0b2', {}, g1);
  sc.rect(20, 120, 220, 22, C.blue, { rx: 4 }, g2); sc.path('M240 120L270 131L240 142Z', '#bbdefb', {}, g2);
  await S.say('哪一枝鉛筆比較長？藍色的看起來比較長？');
  await S.say('等一下！它們的起點沒有對齊。');
  const ln = sc.line(70, 30, 70, 170, C.red, 2, { 'stroke-dasharray': '6 4' });
  await sc.pop(ln);
  await sc.move(g2, { x: 50 }, 800);
  await S.say('把起點對齊以後再比：黃色的比較長！');
  const ln2 = sc.line(300, 30, 300, 170, C.green, 2, { 'stroke-dasharray': '6 4' });
  await sc.pop(ln2);
  await eq(S, '比長短：起點對齊，看終點');
});

const clockL = L('clock', '整點和半點', '長針走一圈，短針走一格', '🕒', async (S) => {
  const sc = new Scene(S, 260, 240);
  sc.circle(130, 120, 100, '#fff', { 'stroke-width': 4 });
  for (let i = 1; i <= 12; i++) { const [x, y] = polar(130, 120, 80, i * 30); sc.text(x, y, String(i), { 'font-size': 18 }); }
  const hour = sc.line(130, 120, 130, 70, C.ink, 8, { t: { ox: 130, oy: 120, r: 90 } });
  const minute = sc.line(130, 120, 130, 40, C.red, 4, { t: { ox: 130, oy: 120, r: 0 } });
  sc.circle(130, 120, 6, C.ink);
  await S.say('短針指著 3，長針指著 12，是 3 點整。');
  await S.say('長針走半圈，到 6。');
  await Promise.all([sc.move(minute, { r: 180 }, 1500), sc.move(hour, { r: 105 }, 1500)]);
  await eq(S, '長針指 6 → 3 點半');
  await S.say('長針指著 6，是 3 點半。短針跑到 3 和 4 的中間了。');
  await Promise.all([sc.move(minute, { r: 360 }, 1500), sc.move(hour, { r: 120 }, 1500)]);
  await eq(S, '長針走一圈 → 短針走一格，4 點整');
  await S.say('長針走完一圈，短針走一格，變成 4 點整。');
});

export default [addSub, make10, bridge10, tensOnes, longer, clockL];
