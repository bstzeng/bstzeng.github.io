// 資優數學專區・二年級：30 題，每題三種變化（A、B、C），出題時隨機挑一種
// 數字在 1000 以內，會用到九九乘法、時間、長度、錢幣
import { numChoices, nm, PUPS } from '../core.js';
import { animSteps } from '../shared2.js';
import { textChoices } from '../shared5.js';
import { sfx } from '../audio.js';
import { isoStack } from '../art2.js';
import { HL, triFan, fanTris, gridSq, circlePeople, pathGrid, logicTable, addHL, clearHL } from './art.js';

// ---------- 小工具 ----------
const sum = (a) => a.reduce((x, y) => x + y, 0);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const $$ = (root, sel) => [...root.querySelectorAll(sel)];
const NAMES = ['ryder', ...PUPS].map(nm);
const nums = (rng, ans, traps, unit = '', max = 9999) => numChoices(rng, ans, traps, { min: 0, max, unit });
async function showThen(S, html, steps, end) {
  S.html(html, 'gfig');
  await S.wait(500);
  await animSteps(S, steps, end);
}
// 一般題目：數字答案（ans 是數字）或文字答案（ans 是字串，配 wrongs）
function Q(rng, o) {
  const base = typeof o.ans === 'number'
    ? { choices: nums(rng, o.ans, o.traps, o.unit ?? '', o.max ?? 9999), answer: String(o.ans) }
    : textChoices(rng, o.ans, o.wrongs);
  return {
    text: o.text,
    visual: o.visual || '',
    ...base,
    hints: o.hints,
    explain: o.explain,
    anim: o.anim || ((S) => (o.fig ? showThen(S, o.fig, o.steps, o.end) : animSteps(S, o.steps, o.end))),
  };
}
const P = (id, theme, name, level, gens) => ({
  id: `g2-${id}`, theme, name, level, variants: gens,
  gen: (rng) => gens[rng.int(0, gens.length - 1)](rng),
});
const tm = (t) => `${Math.floor(t / 60)} 時${t % 60 ? ` ${t % 60} 分` : ''}`;
const gi = (k, n) => Array.from({ length: n }, () => `<span class="gi">${k}</span>`).join('');
// 一小塊表格（百數表、月曆）：cells 是二維陣列，mark 是要上色的格子
function htab(cells, mark = []) {
  return `<table class="htab">${cells
    .map((row, i) => `<tr>${row.map((v, j) => `<td class="${mark.some(([a, b]) => a === i && b === j) ? 'on' : ''}" data-r="${i}" data-c="${j}">${v ?? ''}</td>`).join('')}</tr>`)
    .join('')}</table>`;
}
const hundred = (top, rows = 3, cols = 3) => Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => top + 10 * i + j));
async function lightCells(S, fig, cells, wait = 500) {
  for (const [r, c] of cells) {
    const e = fig.querySelector(`td[data-r="${r}"][data-c="${c}"]`);
    if (e) e.classList.add('on');
    sfx('tick');
    await S.wait(wait);
  }
}

// ======================= 找規律 =======================
const patSeq = P('pat-seq', '找規律', '數列第幾個', 1, [
  (rng) => {
    const d = rng.int(3, 9), n = rng.int(7, 10), ans = d * n;
    return Q(rng, {
      text: `阿奇沿著步道插小旗子，旗子插在 ${d}、${2 * d}、${3 * d}、${4 * d} 公尺……的地方，一直插下去。第 ${n} 面旗子插在幾公尺的地方？`,
      ans, traps: [d * (n - 1), d * (n + 1), ans + 1, d + n], unit: ' 公尺',
      hints: [`第 1 面是 1 個 ${d}，第 2 面是 2 個 ${d}……`, `第 ${n} 面就是 ${n} 個 ${d}。`],
      explain: `第 ${n} 面是 ${n} 個 ${d}：${d} × ${n} = ${ans} 公尺。`,
      steps: [
        { say: '看看規律：', eq: `${d} × 1、${d} × 2、${d} × 3、${d} × 4……` },
        { say: `第 ${n} 面：`, eq: `${d} × ${n} = ${ans}` },
      ],
      end: `插在 ${ans} 公尺的地方。`,
    });
  },
  (rng) => {
    const s = rng.int(3, 20), d = rng.int(2, 9), n = rng.int(7, 12), ans = s + (n - 1) * d;
    return Q(rng, {
      text: `毛毛寫了一串數：${[0, 1, 2, 3].map((i) => s + i * d).join('、')}……照這個規律寫下去，第 ${n} 個數是多少？`,
      visual: `<div class="big-num sm">${[0, 1, 2, 3].map((i) => s + i * d).join(', ')}, …</div>`,
      ans, traps: [s + n * d, s + (n - 2) * d, n * d, ans + 1],
      hints: [`每次加 ${d}。從第 1 個到第 2 個加 1 次，到第 3 個加幾次？`, `從第 1 個到第 ${n} 個，要加 ${n - 1} 次 ${d}。`],
      explain: `${s} + ${d} × ${n - 1} = ${s} + ${(n - 1) * d} = ${ans}。`,
      steps: [
        { say: '要加幾次？', eq: `第 1 個到第 ${n} 個：加 ${n - 1} 次` },
        { say: `${n - 1} 個 ${d}：`, eq: `${d} × ${n - 1} = ${(n - 1) * d}` },
        { say: '加上第 1 個數：', eq: `${s} + ${(n - 1) * d} = ${ans}` },
      ],
      end: `第 ${n} 個是 ${ans}。`,
    });
  },
  (rng) => {
    const s = rng.int(2, 15), d = rng.int(3, 9), k = rng.int(8, 13), X = s + (k - 1) * d;
    return Q(rng, {
      text: `天天在樓梯上跳，踩到的階數是 ${[0, 1, 2, 3].map((i) => s + i * d).join('、')}……照這樣跳，她會不會踩到第 ${X} 階？如果會，那是她的第幾跳？（第 ${s} 階是第 1 跳）`,
      ans: k, traps: [k - 1, k + 1, Math.round(X / d), k + 2], unit: ' 跳',
      hints: [`從 ${s} 到 ${X}，一共多了幾階？`, `多了 ${X - s} 階，裡面有幾個 ${d}？`],
      explain: `${X} − ${s} = ${X - s}，${d} × ${k - 1} = ${X - s}，跳了 ${k - 1} 次，所以是第 ${k} 跳。`,
      steps: [
        { say: '一共多了幾階：', eq: `${X} − ${s} = ${X - s}` },
        { say: `裡面有幾個 ${d}？`, eq: `${d} × ${k - 1} = ${X - s}` },
        { say: '第 1 跳再往後跳了這麼多次：', eq: `1 + ${k - 1} = ${k}` },
      ],
      end: `是第 ${k} 跳。`,
    });
  },
]);

const patTable = P('pat-table', '找規律', '百數表', 2, [
  (rng) => {
    const a = rng.int(1, 3), b = rng.int(1, 3);
    let x;
    do { x = rng.int(11, 69); } while (x % 10 === 0 || (x % 10) + b > 9 || x + 10 * a > 99);
    const ans = x + 10 * a + b;
    const top = x - (x % 10) + 1;
    return Q(rng, {
      text: `在 1 到 100 的百數表上，路馬從 ${x} 出發，往下走 ${a} 格，再往右走 ${b} 格。路馬停在哪一個數？`,
      ans, traps: [x + a + 10 * b, x + 10 * a, x + b, ans + 10],
      hints: ['百數表上，往下一格多 10，往右一格多 1。', `往下 ${a} 格多 ${10 * a}，往右 ${b} 格多 ${b}。`],
      explain: `${x} + ${10 * a} + ${b} = ${ans}。`,
      anim: async (S) => {
        const cells = hundred(top, a + 2, 9);
        const r0 = Math.floor((x - top) / 10), c0 = (x - top) % 10;
        const fig = S.html(htab(cells, [[r0, c0]]), 'gfig');
        await S.say('往下走，每格多 10：');
        await lightCells(S, fig, range(1, a).map((i) => [r0 + i, c0]));
        await S.say('往右走，每格多 1：');
        await lightCells(S, fig, range(1, b).map((j) => [r0 + a, c0 + j]));
        await animSteps(S, [{ say: '算算看：', eq: `${x} + ${10 * a} + ${b} = ${ans}` }], `停在 ${ans}。`);
      },
    });
  },
  (rng) => {
    let c;
    do { c = rng.int(12, 89); } while (c % 10 < 2);
    const S5 = 5 * c;
    return Q(rng, {
      text: `小礫在百數表上用十字框框住 5 個數（中間一個，加上它的上、下、左、右）。這 5 個數加起來是 ${S5}。十字框中間的數是多少？`,
      visual: htab([[null, '？', null], ['？', '？', '？'], [null, '？', null]]),
      ans: c, traps: [c + 1, c - 1, c + 10, c - 10],
      hints: ['上面的數比中間少 10，下面的多 10；左邊少 1，右邊多 1。', `少的和多的抵消，5 個數加起來 = 5 個中間的數。`],
      explain: `上下、左右都抵消，5 個數 = 5 個中間數：${c} × 5 = ${S5}，中間是 ${c}。`,
      anim: (S) => showThen(S, htab([[null, c - 10, null], [c - 1, c, c + 1], [null, c + 10, null]], [[1, 1]]), [
        { say: '上面加下面：', eq: `${c - 10} + ${c + 10} = ${c} + ${c}` },
        { say: '左邊加右邊：', eq: `${c - 1} + ${c + 1} = ${c} + ${c}` },
        { say: '一共 5 個中間的數：', eq: `${c} × 5 = ${S5}` },
      ], `中間是 ${c}。`),
    });
  },
  (rng) => {
    let a;
    do { a = rng.int(11, 78); } while (a % 10 === 0 || a % 10 === 9);
    const S4 = 4 * a + 22;
    return Q(rng, {
      text: `灰灰在百數表上用正方形框框住 4 個數（2 個在上、2 個在下）。這 4 個數加起來是 ${S4}。左上角的數是多少？`,
      visual: htab([['？', '？'], ['？', '？']]),
      ans: a, traps: [a + 1, a - 1, Math.floor(S4 / 4), a + 10],
      hints: ['如果左上角是 □，右上是 □ + 1，左下是 □ + 10，右下是 □ + 11。', `多出來的 1 + 10 + 11 = 22，先從 ${S4} 拿掉。`],
      explain: `${S4} − 22 = ${S4 - 22}，是 4 個左上角的數：${a} × 4 = ${S4 - 22}，左上角是 ${a}。`,
      anim: (S) => showThen(S, htab([['□', '□+1'], ['□+10', '□+11']]), [
        { say: '多出來的部分：', eq: '1 + 10 + 11 = 22' },
        { say: '拿掉多的：', eq: `${S4} − 22 = ${S4 - 22}` },
        { say: '剩下 4 個 □：', eq: `${a} × 4 = ${S4 - 22}，□ = ${a}` },
      ], `左上角是 ${a}。`),
    });
  },
]);

const patFib = P('pat-fib', '找規律', '特別的數列', 2, [
  (rng) => {
    const a = rng.int(1, 5), b = rng.int(a, 7);
    const t = [a, b];
    while (t.length < 7) t.push(t[t.length - 1] + t[t.length - 2]);
    return Q(rng, {
      text: `萊德發現一串神奇的數：${t.slice(0, 6).join('、')}、？。下一個數是多少？`,
      visual: `<div class="big-num sm">${t.slice(0, 6).join(', ')}, ？</div>`,
      ans: t[6], traps: [t[5] + (t[5] - t[4]), t[5] * 2, t[6] + 1, t[5] + t[3]],
      hints: ['每個數和前面兩個數有關係。', `${t[0]} + ${t[1]} = ${t[2]}，${t[1]} + ${t[2]} = ${t[3]}……`],
      explain: `每個數都是前面兩個數加起來：${t[4]} + ${t[5]} = ${t[6]}。`,
      steps: [
        ...range(2, 5).map((i) => ({ say: i === 2 ? '前面兩個加起來：' : '', eq: `${t[i - 2]} + ${t[i - 1]} = ${t[i]}` })),
        { say: '下一個：', eq: `${t[4]} + ${t[5]} = ${t[6]}` },
      ],
      end: `下一個是 ${t[6]}。`,
    });
  },
  (rng) => {
    const s = rng.int(1, 20), k = rng.int(1, 3);
    const t = [s];
    for (let i = 0; i < 6; i++) t.push(t[i] + k + i);
    return Q(rng, {
      text: `咕咕雞每天撿的貝殼越來越多：${t.slice(0, 6).join('、')}、？。照這個規律，下一天撿到幾顆？`,
      visual: `<div class="big-num sm">${t.slice(0, 6).join(', ')}, ？</div>`,
      ans: t[6], traps: [t[5] + k + 4, t[5] + k + 6, t[6] + 1, t[5] + (t[5] - t[4])], unit: ' 顆',
      hints: ['把相鄰兩個數相差多少寫出來。', `相差是 ${range(0, 4).map((i) => k + i).join('、')}……每次多 1。`],
      explain: `相差 ${range(0, 5).map((i) => k + i).join('、')}，下一個加 ${k + 5}：${t[5]} + ${k + 5} = ${t[6]}。`,
      steps: [
        { say: '寫出相差：', eq: range(1, 5).map((i) => `+${t[i] - t[i - 1]}`).join('，') },
        { say: '相差每次多 1，下一個是：', eq: `+${k + 5}` },
        { say: '所以：', eq: `${t[5]} + ${k + 5} = ${t[6]}` },
      ],
      end: `下一天撿到 ${t[6]} 顆。`,
    });
  },
  (rng) => {
    const s = rng.int(1, 20);
    const t = [s];
    for (let i = 0; i < 6; i++) t.push(t[i] + 2 ** i);
    return Q(rng, {
      text: `小礫的積木塔越疊越高：${t.slice(0, 5).join('、')}、？ 塊。相差的數也有規律。下一座塔有幾塊？`,
      visual: `<div class="big-num sm">${t.slice(0, 5).join(', ')}, ？</div>`,
      ans: t[5], traps: [t[4] + 10, t[4] + 9, t[5] + 1, t[4] + 8 + 4], unit: ' 塊',
      hints: ['先寫出相差：1、2、4、8……', '相差每次變成 2 倍：8 的 2 倍是 16。'],
      explain: `相差 1、2、4、8，下一個差 16：${t[4]} + 16 = ${t[5]}。`,
      steps: [
        { say: '寫出相差：', eq: '+1，+2，+4，+8' },
        { say: '每次變 2 倍，下一個是：', eq: '8 + 8 = 16' },
        { say: '所以：', eq: `${t[4]} + 16 = ${t[5]}` },
      ],
      end: `下一座有 ${t[5]} 塊。`,
    });
  },
]);

const patGrow = P('pat-grow', '找規律', '圖形長大', 2, [
  (rng) => {
    const n = rng.int(5, 12), ans = 2 * n + 2;
    return Q(rng, {
      text: `冒險灣餐廳的方桌，一張可以坐 4 人（每邊 1 人）。把 2 張併成一長條，可以坐 6 人；3 張可以坐 8 人。${n} 張併成一長條，可以坐幾人？`,
      visual: gridSq(1, 3, { u: 42 }),
      ans, traps: [4 * n, 2 * n, 2 * n + 4, 4 * n - 2], unit: ' 人',
      hints: ['併起來的地方不能坐人。長條的上面、下面、兩頭各坐幾人？', `上面 ${n} 人、下面 ${n} 人，兩頭各 1 人。`],
      explain: `上下各 ${n} 人，兩頭 2 人：${n} + ${n} + 2 = ${ans} 人。`,
      fig: gridSq(1, n > 8 ? 8 : n, { u: 32 }),
      steps: [
        { say: '長條上面、下面：', eq: `${n} + ${n} = ${2 * n}` },
        { say: '兩頭各坐 1 人：', eq: `${2 * n} + 2 = ${ans}` },
      ],
      end: `可以坐 ${ans} 人。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 7), ans = n * n;
    return Q(rng, {
      text: `天天用正方形磁磚拼大正方形：第 1 個用 1 塊，第 2 個用 4 塊，第 3 個用 9 塊。第 ${n} 個要用幾塊？`,
      visual: `<div class="shprow">${gridSq(1, 1, { u: 22 })}${gridSq(2, 2, { u: 22 })}${gridSq(3, 3, { u: 22 })}</div>`,
      ans, traps: [4 * n, ans + n, (n - 1) * (n - 1), ans - 1], unit: ' 塊',
      hints: ['第 3 個是 3 排，每排 3 塊。', `第 ${n} 個是 ${n} 排，每排 ${n} 塊。`],
      explain: `${n} 排，每排 ${n} 塊：${n} × ${n} = ${ans} 塊。`,
      fig: gridSq(n, n, { u: 26 }),
      steps: [{ say: `${n} 排，每排 ${n} 塊：`, eq: `${n} × ${n} = ${ans}` }],
      end: `要用 ${ans} 塊。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 9), ans = (n * (n + 1)) / 2;
    return Q(rng, {
      text: `古威市長用罐頭疊三角形：疊 1 層要 1 個，疊 2 層要 3 個，疊 3 層要 6 個（最下面一層最多）。疊 ${n} 層要幾個罐頭？`,
      visual: '<div class="big-num sm">1, 3, 6, 10, …</div>',
      ans, traps: [ans - n, ans + n + 1, n * n, 3 * n], unit: ' 個',
      hints: ['最上面 1 個，下一層 2 個，再下一層 3 個……', `把 1 + 2 + 3 + … + ${n} 加起來。`],
      explain: `${range(1, n).join(' + ')} = ${ans} 個。`,
      steps: [
        { say: '每一層的個數：', eq: range(1, n).join('、') },
        { say: '加起來：', eq: `${range(1, n).join(' + ')} = ${ans}` },
      ],
      end: `要 ${ans} 個罐頭。`,
    });
  },
]);

const patBus = P('pat-bus', '找規律', '時間的規律', 2, [
  (rng) => {
    const st = rng.int(72, 96) * 5, g = rng.pick([10, 15, 20]), n = rng.int(4, 7), ans = st + (n - 1) * g;
    return Q(rng, {
      text: `冒險灣的公車，第一班在 ${tm(st)} 開出，之後每 ${g} 分鐘開一班。第 ${n} 班車幾點開出？`,
      ans: tm(ans), wrongs: [tm(ans + g), tm(ans - g), tm(ans + 5), tm(ans - 5)],
      hints: [`第 1 班到第 ${n} 班，中間隔了幾個 ${g} 分鐘？`, `隔了 ${n - 1} 個 ${g} 分鐘，就是 ${(n - 1) * g} 分鐘。`],
      explain: `${g} × ${n - 1} = ${(n - 1) * g} 分鐘，${tm(st)} 再過 ${(n - 1) * g} 分鐘是 ${tm(ans)}。`,
      steps: [
        { say: '一班一班數：', eq: range(0, n - 1).map((i) => tm(st + i * g)).join('、') },
        { say: `第 ${n} 班：`, eq: tm(ans) },
      ],
      end: `第 ${n} 班在 ${tm(ans)} 開出。`,
    });
  },
  (rng) => {
    const st = rng.int(84, 108) * 5, g = rng.pick([10, 15, 20]), k = rng.int(3, 6), en = st + k * g;
    return Q(rng, {
      text: `冒險灣的小火車從 ${tm(st)} 開始，每 ${g} 分鐘發一班車，最後一班是 ${tm(en)}（第一班和最後一班都算）。一共發了幾班車？`,
      ans: k + 1, traps: [k, k + 2, k - 1, (k + 1) * 2], unit: ' 班',
      hints: [`從 ${tm(st)} 到 ${tm(en)} 有幾個 ${g} 分鐘？`, `${k} 個間隔，頭尾都有車，車比間隔多 1。`],
      explain: `有 ${k} 個 ${g} 分鐘的間隔，車比間隔多 1：${k} + 1 = ${k + 1} 班。`,
      steps: [
        { say: '一班一班列出來：', eq: range(0, k).map((i) => tm(st + i * g)).join('、') },
        { say: '數一數：', eq: `${k} 個間隔，${k + 1} 班車` },
      ],
      end: `一共 ${k + 1} 班。`,
    });
  },
  (rng) => {
    const st = rng.int(18, 22) * 30, a = rng.pick([30, 40, 45, 50]), b = rng.pick([10, 15]), ans = st + 2 * (a + b);
    return Q(rng, {
      text: `冒險灣電影院放卡通，每一場演 ${a} 分鐘，演完休息 ${b} 分鐘再演下一場。第一場 ${tm(st)} 開始，第三場幾點開始？`,
      ans: tm(ans), wrongs: [tm(st + 3 * (a + b)), tm(st + 2 * a), tm(st + 3 * a + 2 * b), tm(ans + b)],
      hints: ['一場加上休息，一共要多久？', `一輪是 ${a} + ${b} = ${a + b} 分鐘，到第三場要過 2 輪。`],
      explain: `一輪 ${a + b} 分鐘，2 輪 ${2 * (a + b)} 分鐘，${tm(st)} 過 ${2 * (a + b)} 分鐘是 ${tm(ans)}。`,
      steps: [
        { say: '一輪多久：', eq: `${a} + ${b} = ${a + b} 分鐘` },
        { say: '第二場：', eq: `${tm(st)} → ${tm(st + a + b)}` },
        { say: '第三場：', eq: `${tm(st + a + b)} → ${tm(ans)}` },
      ],
      end: `第三場 ${tm(ans)} 開始。`,
    });
  },
]);

function calCells(first, mark) {
  const rows = [];
  let row = Array(first).fill(null);
  for (let d = 1; d <= 31; d++) {
    row.push(d);
    if (row.length === 7) { rows.push(row); row = []; }
  }
  if (row.length) rows.push(row);
  const pos = (d) => [Math.floor((d - 1 + first) / 7), (d - 1 + first) % 7];
  return { html: `<table class="htab cal"><tr>${'日一二三四五六'.split('').map((w) => `<th>${w}</th>`).join('')}</tr>${htab(rows, mark.map(pos)).replace(/^<table class="htab">|<\/table>$/g, '')}</table>`, pos };
}
const patCal = P('pat-cal', '找規律', '月曆的規律', 2, [
  (rng) => {
    const first = rng.int(0, 6);
    const c = rng.int(8, 24);
    const S3 = 3 * c;
    return Q(rng, {
      text: `在月曆上，用直的框框住同一直行、上下相連的 3 個日期，加起來是 ${S3}。中間那一天是幾號？`,
      ans: c, traps: [c + 1, c - 7, c + 7, c - 1], unit: ' 號',
      hints: ['月曆上，同一直行的下一格比上一格多 7。', '上面少 7、下面多 7，3 個數加起來 = 3 個中間的數。'],
      explain: `(${c} − 7) + ${c} + (${c} + 7) = ${c} × 3 = ${S3}，中間是 ${c} 號。`,
      fig: calCells(first, [c - 7, c, c + 7]).html,
      steps: [
        { say: '上面比中間少 7，下面多 7：', eq: `${c - 7} + ${c + 7} = ${c} + ${c}` },
        { say: '3 個中間的數：', eq: `${c} × 3 = ${S3}` },
      ],
      end: `中間是 ${c} 號。`,
    });
  },
  (rng) => {
    const first = rng.int(0, 6);
    let a;
    do { a = rng.int(1, 22); } while ((a - 1 + first) % 7 === 6);
    const S4 = 4 * a + 16;
    return Q(rng, {
      text: `毛毛在月曆上用正方形框住 4 個日期（2 個在上、2 個在下），加起來是 ${S4}。左上角是幾號？`,
      ans: a, traps: [a + 1, a + 7, Math.floor(S4 / 4), a - 1 || a + 2], unit: ' 號',
      hints: ['左上是 □，右上是 □ + 1，左下是 □ + 7，右下是 □ + 8。', `多出來的 1 + 7 + 8 = 16，先從 ${S4} 拿掉。`],
      explain: `${S4} − 16 = ${S4 - 16}，是 4 個左上角的數：${a} × 4 = ${S4 - 16}，左上角是 ${a} 號。`,
      fig: calCells(first, [a, a + 1, a + 7, a + 8]).html,
      steps: [
        { say: '多出來的部分：', eq: '1 + 7 + 8 = 16' },
        { say: '拿掉多的：', eq: `${S4} − 16 = ${S4 - 16}` },
        { say: '剩下 4 個 □：', eq: `${a} × 4 = ${S4 - 16}，□ = ${a}` },
      ],
      end: `左上角是 ${a} 號。`,
    });
  },
  (rng) => {
    const d = rng.int(1, 7), first = rng.int(0, 6), w = (first + d - 1) % 7, k = rng.int(3, 5), ans = d + 7 * (k - 1);
    if (ans > 31) return patCal.variants[2](rng);
    const W = '日一二三四五六'[w];
    return Q(rng, {
      text: `這個月的 ${d} 號是星期${W}。韓丁納市長每個星期${W}都要開會，這個月第 ${k} 次開會是幾號？`,
      ans, traps: [d + 7 * k, d + 7 * (k - 2), ans + 1, d * k], unit: ' 號',
      hints: ['同一個星期幾，每次都相隔 7 天。', `第 1 次是 ${d} 號，之後每次加 7。`],
      explain: `${range(0, k - 1).map((i) => d + 7 * i).join('、')}，第 ${k} 次是 ${ans} 號。`,
      fig: calCells(first, range(0, k - 1).map((i) => d + 7 * i)).html,
      steps: [
        { say: '每次加 7：', eq: range(0, k - 1).map((i) => `${d + 7 * i} 號`).join('、') },
      ],
      end: `第 ${k} 次是 ${ans} 號。`,
    });
  },
]);

// ======================= 邏輯推理 =======================
// 說謊題：一個一個假設，看哪一個剛好符合
function liarQ(rng, { n, mode, story, did }) {
  for (let tries = 0; tries < 500; tries++) {
    const ps = rng.sample(NAMES, n);
    const st = ps.map((_, i) => {
      const j = rng.int(0, n - 1);
      const t = j === i ? 'not' : rng.pick(['is', 'not']);
      return [t, j];
    });
    const truth = (c) => st.map(([t, j]) => (t === 'is' ? c === j : c !== j));
    const ok = (c) => {
      const tr = truth(c).filter(Boolean).length;
      return mode === 'oneLie' ? tr === n - 1 : tr === 1;
    };
    const good = range(0, n - 1).filter(ok);
    if (good.length !== 1) continue;
    const c = good[0];
    const say = (i) => { const [t, j] = st[i]; return t === 'is' ? `是${ps[j]}${did}的` : j === i ? `不是我${did}的` : `不是${ps[j]}${did}的`; };
    const rule = mode === 'oneLie' ? '只有一個說了假話' : '只有一個說了真話';
    const other = rng.pick(range(0, n - 1).filter((x) => x !== c));
    const cnt = (x) => truth(x).filter(Boolean).length;
    return Q(rng, {
      text: `${story}${ps.map((p, i) => `${p}說：「${say(i)}。」`).join('')}他們之中${rule}。是誰${did}的？`,
      ans: ps[c], wrongs: [...ps.filter((_, i) => i !== c), '猜不出來'],
      hints: ['一個一個假設：如果是某一個做的，數數看有幾句是真話。', `試試看假設是${ps[other]}：會有 ${cnt(other)} 句真話、${n - cnt(other)} 句假話，對不對？`],
      explain: `假設是${ps[c]}，剛好${rule}；假設是別人都不符合。所以是${ps[c]}。`,
      steps: [
        { say: `題目說${rule}，一個一個假設：`, eq: `${ps.map((p, i) => `${p}：${say(i)}`).join('<br>')}` },
        ...range(0, n - 1).map((x) => ({ say: '', eq: `假設是${ps[x]}：真話 ${cnt(x)} 句、假話 ${n - cnt(x)} 句 ${x === c ? '✓' : '✗'}` })),
      ],
      end: `是${ps[c]}${did}的。`,
    });
  }
  return null;
}
const logLiar = P('log-liar', '邏輯推理', '誰說假話', 3, [
  (rng) => liarQ(rng, { n: 3, mode: 'oneLie', story: '冒險灣瞭望塔的花瓶被打破了。', did: '打破' }),
  (rng) => liarQ(rng, { n: 3, mode: 'oneTruth', story: '咕咕雞的玉米被偷吃了。', did: '吃' }),
  (rng) => liarQ(rng, { n: 4, mode: 'oneLie', story: '古威市長的帽子被藏起來了。', did: '藏' }),
]);

// 排順序：用電腦把 24 種排法都試一遍，挑出剛好只有一種答案的線索
function perms(a) {
  if (a.length <= 1) return [a];
  return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
}
function orderQ(rng, T) {
  const items = rng.sample(T.items, 4);
  const pos = rng.shuffle([0, 1, 2, 3]); // pos[i]：第 i 個東西排在哪裡
  const all = perms([0, 1, 2, 3]);
  const pool = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j) {
    if (pos[i] < pos[j]) pool.push({ s: T.before(items[i], items[j]), f: (p) => p[i] < p[j] });
    if (pos[i] === pos[j] + 1) pool.push({ s: T.next(items[i], items[j]), f: (p) => p[i] === p[j] + 1 });
  }
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
    if (pos[i] !== k) pool.push({ s: T.isnt(items[i], k), isnt: true, f: (p) => p[i] !== k });
  }
  const clues = [];
  let left = all;
  // 「比較」的線索比較有趣，優先使用
  const ordered = pool.map((c) => [c, rng.int(0, 99) + (c.isnt ? 70 : 0)]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  for (const c of ordered) {
    const nl = left.filter(c.f);
    if (nl.length < left.length) { clues.push(c); left = nl; }
    if (left.length === 1) break;
  }
  // 拿掉多餘的線索
  for (let i = clues.length - 1; i >= 0; i--) {
    const rest = clues.filter((_, j) => j !== i);
    if (all.filter((p) => rest.every((c) => c.f(p))).length === 1) clues.splice(i, 1);
  }
  if (clues.length > 5) return orderQ(rng, T);
  const k = rng.int(0, 3), who = items[pos.indexOf(k)];
  const order = [0, 1, 2, 3].map((x) => items[pos.indexOf(x)]);
  return Q(rng, {
    text: `${T.story(items.join('、'))}${clues.map((c) => c.s).join('；')}。${T.ask(k)}`,
    ans: who, wrongs: items.filter((x) => x !== who),
    hints: ['把 4 個位置畫出來，一條一條線索試著放進去。', order[0] === who ? `${T.label(3)}${order[3]}。` : `${T.label(0)}${order[0]}。`],
    explain: `排出來是：${order.map((x, i) => `${T.label(i)}${x}`).join('、')}。所以答案是${who}。`,
    steps: [
      ...clues.map((c, i) => ({ say: i ? '' : '一條一條看線索：', eq: c.s })),
      { say: '只有這樣排，每一條都對：', eq: order.map((x, i) => `${T.label(i)}${x}`).join('<br>') },
    ],
    end: `答案是${who}。`,
  });
}
const logOrder = P('log-order', '邏輯推理', '排出順序', 3, [
  (rng) => orderQ(rng, {
    items: NAMES, story: (x) => `${x}一起賽跑。`,
    before: (a, b) => `${a}比${b}先到`, next: (a, b) => `${a}剛好在${b}的下一名`, isnt: (a, k) => `${a}不是第 ${k + 1} 名`,
    ask: (k) => `誰是第 ${k + 1} 名？`, label: (i) => `第 ${i + 1} 名：`,
  }),
  (rng) => orderQ(rng, {
    items: ['故事書', '圖畫書', '字典', '漫畫', '地圖'], story: (x) => `書架上從左到右排了 4 本書：${x}。`,
    before: (a, b) => `${a}在${b}的左邊`, next: (a, b) => `${a}緊靠在${b}的右邊`, isnt: (a, k) => `${a}不是從左邊數來第 ${k + 1} 本`,
    ask: (k) => `從左邊數來第 ${k + 1} 本是什麼書？`, label: (i) => `左起第 ${i + 1} 本：`,
  }),
  (rng) => orderQ(rng, {
    items: NAMES, story: (x) => `${x}住在一棟 4 層樓的公寓，每層住一隻。`,
    before: (a, b) => `${a}住得比${b}低`, next: (a, b) => `${a}住在${b}的樓上一層`, isnt: (a, k) => `${a}不住在 ${k + 1} 樓`,
    ask: (k) => `誰住在 ${k + 1} 樓？`, label: (i) => `${i + 1} 樓：`,
  }),
]);

// 配對表格：每一隻配一樣東西，用「沒有」的線索推出答案
function gridQ(rng, T) {
  const n = T.n, ps = rng.sample(NAMES, n), it = rng.sample(T.items, n);
  const sol = rng.shuffle(range(0, n - 1)); // sol[i]：第 i 隻配的東西
  const all = perms(range(0, n - 1));
  const pool = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (sol[i] !== j) pool.push({ i, j, ok: false, s: `${ps[i]}${T.not}${it[j]}`, f: (p) => p[i] !== j });
  }
  const clues = [];
  let left = all;
  for (const c of rng.shuffle(pool)) {
    const nl = left.filter(c.f);
    if (nl.length < left.length) { clues.push(c); left = nl; }
    if (left.length === 1) break;
  }
  for (let i = clues.length - 1; i >= 0; i--) {
    const rest = clues.filter((_, j) => j !== i);
    if (all.filter((p) => rest.every((c) => c.f(p))).length === 1) clues.splice(i, 1);
  }
  const ask = rng.int(0, n - 1), who = ps[sol.indexOf(ask)];
  return Q(rng, {
    text: `${ps.join('、')}${T.story(it.join('、'))}${clues.map((c) => c.s).join('，')}。請問誰${T.verb}${it[ask]}？`,
    visual: logicTable(ps, it),
    ans: who, wrongs: [...ps.filter((x) => x !== who), '猜不出來'],
    hints: ['畫一個表格，「沒有」的打 ✗。哪一行或哪一列只剩一格，那一格就是 ○。', '找到一個 ○，同一行、同一列的其他格都打 ✗，再繼續找。'],
    explain: `${ps.map((p, i) => `${p}${T.verb}${it[sol[i]]}`).join('，')}。所以是${who}。`,
    anim: async (S) => {
      const fig = S.html(logicTable(ps, it), 'gfig');
      const mark = async (r, c, ok) => { const e = fig.querySelector(`td[data-r="${r}"][data-c="${c}"]`); if (e.textContent) return; e.textContent = ok ? '○' : '✗'; e.className = ok ? 'ok' : 'no'; sfx(ok ? 'ding' : 'tick'); await S.wait(380); };
      await S.say('把「沒有」的格子打 ✗：');
      for (const c of clues) await mark(c.i, c.j, false);
      await S.say('只剩一格的就是 ○，再把同一行同一列打 ✗：');
      for (let i = 0; i < n; i++) { await mark(i, sol[i], true); for (let j = 0; j < n; j++) if (j !== sol[i]) await mark(i, j, false); }
      await S.say(`${T.verb}${it[ask]}的是${who}。`);
    },
  });
}
const logGrid = P('log-grid', '邏輯推理', '配對表格', 2, [
  (rng) => gridQ(rng, { n: 3, items: ['小貓', '小兔', '小魚', '烏龜'], story: (x) => `各養了一種寵物（${x}），每個養的都不一樣。`, verb: '養', not: '沒有養' }),
  (rng) => gridQ(rng, { n: 4, items: ['香蕉', '蘋果', '西瓜', '葡萄', '芒果'], story: (x) => `各有一種最愛吃的水果（${x}），每個都不一樣。`, verb: '最愛吃', not: '不愛吃' }),
  (rng) => gridQ(rng, { n: 4, items: ['游泳', '跑步', '跳繩', '溜冰', '踢球'], story: (x) => `各參加一項運動比賽（${x}），每個參加的都不一樣。`, verb: '參加', not: '沒有參加' }),
]);

// 猜數字：從線索中找出唯一的數
function guessQ(rng, lo, hi) {
  const N = rng.int(lo, hi), d = String(N).split('').map(Number);
  const L = d.length, ds = sum(d);
  const pool = [
    { s: `每一位數字加起來是 ${ds}`, f: (x) => sum(String(x).split('').map(Number)) === ds },
    { s: N % 2 ? '它是單數' : '它是雙數', f: (x) => x % 2 === N % 2 },
    { s: `它比 ${Math.max(lo - 1, N - rng.int(1, 30))} 大`, f: null },
    { s: `它比 ${N + rng.int(1, 30)} 小`, f: null },
  ];
  pool[2].f = ((v) => (x) => x > v)(Number(pool[2].s.match(/\d+/)[0]));
  pool[3].f = ((v) => (x) => x < v)(Number(pool[3].s.match(/\d+/)[0]));
  const first = d[0], last = d[L - 1];
  if (first > last) pool.push({ s: `${L === 2 ? '十' : '百'}位數字比個位數字大 ${first - last}`, f: (x) => { const e = String(x); return +e[0] - +e[e.length - 1] === first - last; } });
  if (last > first) pool.push({ s: `個位數字比${L === 2 ? '十' : '百'}位數字大 ${last - first}`, f: (x) => { const e = String(x); return +e[e.length - 1] - +e[0] === last - first; } });
  if (first === last) pool.push({ s: `${L === 2 ? '十' : '百'}位數字和個位數字一樣`, f: (x) => { const e = String(x); return e[0] === e[e.length - 1]; } });
  if (L === 3) {
    pool.push({ s: d[1] === 0 ? '十位數字是 0' : `十位數字比百位數字${d[1] > d[0] ? '大' : '小'} ${Math.abs(d[1] - d[0])}`, f: (x) => { const e = String(x).split('').map(Number); return d[1] === 0 ? e[1] === 0 : e[1] - e[0] === d[1] - d[0]; } });
    if (new Set(d).size === 3) pool.push({ s: '三個數字都不一樣', f: (x) => new Set(String(x)).size === 3 });
  }
  let cand = range(lo, hi);
  const clues = [];
  for (const c of rng.shuffle(pool)) {
    const nc = cand.filter(c.f);
    if (nc.length < cand.length) { clues.push(c); cand = nc; }
    if (cand.length === 1) break;
  }
  if (cand.length !== 1 || clues.length < 2) return guessQ(rng, lo, hi);
  for (let i = clues.length - 1; i >= 0; i--) {
    const rest = clues.filter((_, j) => j !== i);
    if (rest.length >= 2 && range(lo, hi).filter((x) => rest.every((c) => c.f(x))).length === 1) clues.splice(i, 1);
  }
  // 依線索一步一步縮小
  let c2 = range(lo, hi);
  const steps = clues.map((c) => {
    c2 = c2.filter(c.f);
    return { say: `${c.s}：`, eq: c2.length > 12 ? `剩下 ${c2.length} 個數` : c2.join('、') };
  });
  const rev = Number(String(N).split('').reverse().join(''));
  return { N, clues, steps, traps: [rev, N + 1, N - 1, N + 10, N - 10] };
}
const logGuess = P('log-guess', '邏輯推理', '猜數字', 3, [
  (rng) => {
    const g = guessQ(rng, 10, 99);
    return Q(rng, {
      text: `阿奇的密碼是一個二位數：${g.clues.map((c) => c.s).join('；')}。密碼是多少？`,
      ans: g.N, traps: g.traps, max: 99,
      hints: ['先用最能縮小範圍的線索，把可能的數寫出來。', '再用下一條線索把不符合的刪掉。'],
      explain: `符合所有線索的只有 ${g.N}。`, steps: g.steps, end: `密碼是 ${g.N}。`,
    });
  },
  (rng) => {
    const g = guessQ(rng, 100, 999);
    return Q(rng, {
      text: `天天想了一個三位數：${g.clues.map((c) => c.s).join('；')}。這個數是多少？`,
      ans: g.N, traps: g.traps, max: 999,
      hints: ['先用最能縮小範圍的線索，把可能的數寫出來。', '再用下一條線索把不符合的刪掉。'],
      explain: `符合所有線索的只有 ${g.N}。`, steps: g.steps, end: `這個數是 ${g.N}。`,
    });
  },
  (rng) => {
    const s = rng.int(2, 5), list = range(100, 999).filter((x) => sum(String(x).split('').map(Number)) === s);
    return Q(rng, {
      text: `三個數字加起來是 ${s} 的三位數（例如 ${list[list.length - 1]}），一共有幾個？`,
      ans: list.length, traps: [list.length - 1, list.length + 1, s * 2, s + 1], unit: ' 個',
      hints: ['先固定百位是 1，再固定百位是 2……一個一個列。', `百位是 1 時，十位和個位加起來是 ${s - 1}。`],
      explain: `${list.join('、')}，一共 ${list.length} 個。`,
      steps: range(1, s).map((h) => ({ say: h === 1 ? '依百位分開列：' : '', eq: `百位 ${h}：${list.filter((x) => Math.floor(x / 100) === h).join('、')}` })),
      end: `一共 ${list.length} 個。`,
    });
  },
]);

const logScale = P('log-scale', '邏輯推理', '天平換一換', 2, [
  (rng) => {
    const a = rng.int(2, 5), b = rng.int(2, 4), ans = a * b;
    return Q(rng, {
      text: `咕咕雞玩天平：1 個西瓜和 ${b} 顆蘋果一樣重，1 顆蘋果和 ${a} 顆草莓一樣重。1 個西瓜和幾顆草莓一樣重？`,
      visual: `<div class="eqrows"><div>${gi('🍉', 1)} = ${gi('🍎', b)}</div><div>${gi('🍎', 1)} = ${gi('🍓', a)}</div></div>`,
      ans, traps: [a + b, ans + a, ans - b, a * (b + 1)], unit: ' 顆',
      hints: ['把西瓜換成蘋果，再把每顆蘋果換成草莓。', `${b} 顆蘋果，每顆換成 ${a} 顆草莓。`],
      explain: `${b} 顆蘋果，每顆 ${a} 顆草莓：${a} × ${b} = ${ans} 顆。`,
      steps: [
        { say: '西瓜換成蘋果：', eq: `${gi('🍉', 1)} = ${gi('🍎', b)}` },
        { say: '每顆蘋果換成草莓：', eq: `${a} × ${b} = ${ans}` },
      ],
      end: `和 ${ans} 顆草莓一樣重。`,
    });
  },
  (rng) => {
    const [A, B, C] = [rng.int(5, 30), rng.int(5, 30), rng.int(5, 30)];
    const [x, y, z] = [A + B, B + C, A + C], T = A + B + C;
    const [p, q, r] = rng.sample(NAMES, 3);
    return Q(rng, {
      text: `${p}和${q}一起量體重是 ${x} 公斤，${q}和${r}一起是 ${y} 公斤，${p}和${r}一起是 ${z} 公斤。${p}是幾公斤？`,
      ans: A, traps: [B, C, T, A + 1], unit: ' 公斤',
      hints: ['三次加起來，每一隻都被量了兩次。', `${x} + ${y} + ${z} = ${x + y + z}，是三隻合起來的 2 倍。`],
      explain: `三隻合起來：${x + y + z} 的一半 = ${T}；${p} = ${T} − ${y}（${q}和${r}）= ${A} 公斤。`,
      steps: [
        { say: '三次加起來：', eq: `${x} + ${y} + ${z} = ${x + y + z}` },
        { say: '每隻都量了兩次，一半是三隻合起來：', eq: `${T} + ${T} = ${x + y + z}` },
        { say: `拿掉${q}和${r}：`, eq: `${T} − ${y} = ${A}` },
      ],
      end: `${p}是 ${A} 公斤。`,
    });
  },
  (rng) => {
    const s = rng.int(2, 9), b = s + rng.int(2, 9), S2 = 2 * b + s, T = b + s;
    return Q(rng, {
      text: `2 顆大球和 1 顆小球一共重 ${S2} 公克，1 顆大球和 1 顆小球一共重 ${T} 公克。1 顆小球重幾公克？`,
      visual: `<div class="eqrows"><div>${gi('🔵', 2)}${gi('🟠', 1)} = ${S2}</div><div>${gi('🔵', 1)}${gi('🟠', 1)} = ${T}</div></div>`,
      ans: s, traps: [b, S2 - T + 1, T - s + 1 === s ? s + 2 : T - s + 1, s + 1], unit: ' 公克',
      hints: ['兩行比一比，上面多了什麼？', `上面多了 1 顆大球：大球 = ${S2} − ${T}。`],
      explain: `大球 = ${S2} − ${T} = ${b}，小球 = ${T} − ${b} = ${s} 公克。`,
      steps: [
        { say: '上面比下面多 1 顆大球：', eq: `${S2} − ${T} = ${b}` },
        { say: '小球：', eq: `${T} − ${b} = ${s}` },
      ],
      end: `小球 ${s} 公克。`,
    });
  },
]);

const logAge = P('log-age', '邏輯推理', '年齡問題', 2, [
  (rng) => {
    const y = rng.int(3, 9), D = rng.int(2, 8), o = y + D, S = o + y;
    return Q(rng, {
      text: `灰灰和弟弟的年齡加起來是 ${S} 歲，灰灰比弟弟大 ${D} 歲。灰灰幾歲？`,
      ans: o, traps: [y, S - D, o + 1, Math.floor(S / 2)], unit: ' 歲',
      hints: [`如果弟弟多 ${D} 歲，兩個人就一樣大。`, `${S} + ${D} = ${S + D}，是兩個灰灰的年齡。`],
      explain: `${S} + ${D} = ${S + D}，${o} + ${o} = ${S + D}，灰灰 ${o} 歲。`,
      steps: [
        { say: `把弟弟補成和灰灰一樣大：`, eq: `${S} + ${D} = ${S + D}` },
        { say: '兩個一樣的數：', eq: `${o} + ${o} = ${S + D}` },
        { say: '驗算：', eq: `${o} + ${y} = ${S}，${o} − ${y} = ${D}` },
      ],
      end: `灰灰 ${o} 歲。`,
    });
  },
  (rng) => {
    const x = rng.int(5, 9), k = rng.int(4, 6), n = rng.int(3, 9), ans = k * x + n;
    return Q(rng, {
      text: `萊德今年 ${x} 歲，爸爸的年齡剛好是萊德的 ${k} 倍。再過 ${n} 年，爸爸幾歲？`,
      ans, traps: [k * (x + n), k * x, ans + 1, x + n + k], unit: ' 歲',
      hints: [`先算爸爸今年幾歲：${x} 的 ${k} 倍。`, `爸爸今年 ${k * x} 歲，再過 ${n} 年。`],
      explain: `爸爸今年 ${x} × ${k} = ${k * x} 歲，${n} 年後 ${k * x} + ${n} = ${ans} 歲。`,
      steps: [
        { say: '爸爸今年：', eq: `${x} × ${k} = ${k * x}` },
        { say: `再過 ${n} 年：`, eq: `${k * x} + ${n} = ${ans}` },
      ],
      end: `爸爸 ${ans} 歲。`,
    });
  },
  (rng) => {
    const S = rng.int(20, 60), n = rng.int(2, 6), ans = S + 3 * n;
    return Q(rng, {
      text: `毛毛、阿奇、小礫三隻狗狗今年的年齡加起來是 ${S} 個月。再過 ${n} 個月，三隻的年齡加起來是幾個月？`,
      ans, traps: [S + n, S + 2 * n, ans + 1, S + 4 * n], unit: ' 個月',
      hints: ['每過 1 個月，每一隻都大 1 個月。', `三隻都大 ${n} 個月，合起來多 3 個 ${n}。`],
      explain: `${n} × 3 = ${3 * n}，${S} + ${3 * n} = ${ans} 個月。`,
      steps: [
        { say: '每一隻都大了：', eq: `${n} 個月` },
        { say: '三隻一共多了：', eq: `${n} × 3 = ${3 * n}` },
        { say: '加起來：', eq: `${S} + ${3 * n} = ${ans}` },
      ],
      end: `${ans} 個月。`,
    });
  },
]);

// ======================= 圖形與空間 =======================
async function hlRects(S, fig, rects, u, wait) {
  let cnt = 0;
  for (const [title, list] of rects) {
    await S.say(title);
    for (const [i, j, h, w] of list) {
      clearHL(fig);
      addHL(fig, `<rect x="${10 + j * u + 4}" y="${10 + i * u + 4}" width="${w * u - 8}" height="${h * u - 8}" fill="${HL[cnt % HL.length]}" fill-opacity=".45" stroke="${HL[cnt % HL.length]}" stroke-width="5"/>`);
      cnt++;
      S.cap.textContent = `第 ${cnt} 個`;
      sfx('tick', cnt);
      await S.wait(wait);
    }
  }
  clearHL(fig);
}
const rectsOf = (r, c, h, w) => { const out = []; for (let i = 0; i + h <= r; i++) for (let j = 0; j + w <= c; j++) out.push([i, j, h, w]); return out; };
const geoRect = P('geo-rect', '圖形與空間', '數正方形和長方形', 3, [
  (rng) => {
    const [r, c] = rng.pick([[3, 3], [3, 4], [4, 4], [2, 4]]), u = 40;
    const ks = range(1, Math.min(r, c)), by = (k) => (r - k + 1) * (c - k + 1), ans = sum(ks.map(by));
    return Q(rng, {
      text: `小礫的棋盤是 ${r} 行 ${c} 列的方格。上面一共可以找到幾個正方形？（大的、小的都要算）`,
      visual: gridSq(r, c, { u }),
      ans, traps: [r * c, ans - by(ks.length), ans + 2, ans - 1], unit: ' 個',
      hints: ['依大小分開數：1 × 1、2 × 2、3 × 3……', `1 × 1 的有 ${by(1)} 個，2 × 2 的有 ${by(2)} 個。`],
      explain: `${ks.map((k) => `${k} × ${k} 的 ${by(k)} 個`).join('、')}，一共 ${ans} 個。`,
      anim: async (S) => {
        const fig = S.html(gridSq(r, c, { u }), 'gfig');
        await hlRects(S, fig, ks.map((k) => [`${k} × ${k} 的正方形：`, rectsOf(r, c, k, k)]), u, 320);
        await S.say(`${ks.map(by).join(' + ')} = ${ans}，一共 ${ans} 個。`);
      },
    });
  },
  (rng) => {
    const c = rng.int(2, 4), r = 2, u = 46, ans = 3 * ((c * (c + 1)) / 2);
    const shapes = [];
    for (let h = 1; h <= r; h++) for (let w = 1; w <= c; w++) shapes.push([h, w]);
    return Q(rng, {
      text: `古威市長的窗戶有 2 行 ${c} 列的小格子。窗戶上一共可以找到幾個長方形？（正方形也算是長方形，大的小的都要算）`,
      visual: gridSq(r, c, { u }),
      ans, traps: [2 * c, ans - 2 * c, ans + c, ans - 1], unit: ' 個',
      hints: ['依形狀分開數：1 格的、橫的 2 格、直的 2 格、4 格的……', '每一種形狀，在窗戶上可以放在幾個位置？'],
      explain: `${shapes.map(([h, w]) => `${h}×${w} 的 ${rectsOf(r, c, h, w).length} 個`).join('、')}，一共 ${ans} 個。`,
      anim: async (S) => {
        const fig = S.html(gridSq(r, c, { u }), 'gfig');
        await hlRects(S, fig, shapes.map(([h, w]) => [`${h} 行 ${w} 列的：`, rectsOf(r, c, h, w)]), u, 260);
        await S.say(`一共 ${ans} 個。`);
      },
    });
  },
  (rng) => {
    const n = rng.int(4, 7), u = 40, ans = (n * (n + 1)) / 2 - n;
    return Q(rng, {
      text: `天天有一條 ${n} 格的巧克力，排成一排。沿著格線切下連在一起的幾格，可以得到幾種「不是正方形」的長方形？（同樣大小、在不同位置也算不同）`,
      visual: gridSq(1, n, { u }),
      ans, traps: [ans + n, n - 1, ans - 1, ans + 1], unit: ' 種',
      hints: ['1 格的是正方形，不要算。從 2 格連在一起的開始數。', `2 格的有 ${n - 1} 個，3 格的有 ${n - 2} 個……`],
      explain: `${range(1, n - 1).reverse().join(' + ')} = ${ans} 種。`,
      anim: async (S) => {
        const fig = S.html(gridSq(1, n, { u }), 'gfig');
        await hlRects(S, fig, range(2, n).map((w) => [`${w} 格連在一起的：`, rectsOf(1, n, 1, w)]), u, 420);
        await S.say(`一共 ${ans} 種。`);
      },
    });
  },
]);

async function animTris(S, fan, groups) {
  const fig = S.html(fan.html, 'gfig');
  let cnt = 0;
  for (const [title, tris] of groups) {
    await S.say(title);
    for (const t of tris) {
      clearHL(fig);
      addHL(fig, `<polygon points="${t.join(' ')}" fill="${HL[cnt % HL.length]}" fill-opacity=".55" stroke="${HL[cnt % HL.length]}" stroke-width="4"/>`);
      cnt++;
      S.cap.textContent = `第 ${cnt} 個`;
      sfx('tick', cnt);
      await S.wait(480);
    }
  }
  clearHL(fig);
}
function raysSVG(n) {
  const O = [40, 170];
  const angs = range(0, n - 1).map((i) => (i * 84) / (n - 1));
  const end = (a) => [O[0] + 230 * Math.cos((a * Math.PI) / 180), O[1] - 230 * Math.sin((a * Math.PI) / 180)];
  let s = '<g class="hls"></g>';
  angs.forEach((a, i) => {
    const [x, y] = end(a);
    s += `<line x1="${O[0]}" y1="${O[1]}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#37474f" stroke-width="4" stroke-linecap="round"/><text x="${(x + 6).toFixed(1)}" y="${(y + 4).toFixed(1)}" font-size="16" font-weight="900" fill="#37474f">${'ABCDEFG'[i]}</text>`;
  });
  s += `<circle cx="${O[0]}" cy="${O[1]}" r="6" fill="#263238"/>`;
  return { html: `<svg class="gsvg" viewBox="0 0 300 190" width="270" aria-hidden="true">${s}</svg>`, O, angs };
}
const geoTri = P('geo-tri', '圖形與空間', '數三角形和角', 3, [
  (rng) => {
    const k = rng.int(4, 5), fan = triFan(k), tris = fanTris(fan), T = tris.length;
    return Q(rng, {
      text: `萊德在三角形的帳篷布上，從最上面的尖角畫了 ${k} 條線到底邊。一共有幾個三角形？（大的、小的都要算）`,
      visual: fan.html,
      ans: T, traps: [k + 1, T - 1, T + k, 2 * (k + 1)], unit: ' 個',
      hints: ['每一個三角形都用到最上面的尖角，只要看底邊用了「連續的幾段」。', `底邊有 ${k + 1} 段：1 段的 ${k + 1} 個、2 段的 ${k} 個……`],
      explain: `${range(1, k + 1).reverse().join(' + ')} = ${T} 個。`,
      anim: async (S) => {
        await animTris(S, fan, range(1, k + 1).map((w) => [`${w} 段拼成的：`, tris.filter((t) => Math.round(((t[2][0] - t[1][0]) * (k + 1)) / 252) === w)]));
        await S.say(`一共 ${T} 個三角形。`);
      },
    });
  },
  (rng) => {
    const k = rng.int(2, 3), fan = triFan(k, { cut: true });
    const big = fanTris(fan), top = fanTris({ A: fan.A, P: fan.Q }), T = big.length + top.length;
    return Q(rng, {
      text: `灰灰的三角形木板上，從尖角畫了 ${k} 條線，又橫著畫了 1 條線。一共有幾個三角形？（大的、小的都要算）`,
      visual: fan.html,
      ans: T, traps: [big.length, T + k, T - 1, (k + 1) * 3], unit: ' 個',
      hints: ['三角形都要用到最上面的尖角。橫線下面那一圈的形狀不是三角形！', `橫線上面那一層有 ${top.length} 個，連到底邊的也有 ${big.length} 個。`],
      explain: `上面一層 ${top.length} 個，連到底邊的 ${big.length} 個，一共 ${T} 個。`,
      anim: async (S) => {
        await animTris(S, fan, [['先數橫線上面那一層：', top], ['再數一直連到底邊的：', big]]);
        await S.say(`${top.length} + ${big.length}，一共 ${T} 個三角形。`);
      },
    });
  },
  (rng) => {
    const n = rng.int(4, 6), R = raysSVG(n), ans = (n * (n - 1)) / 2;
    return Q(rng, {
      text: `天天從同一個點畫出 ${n} 條直線（${'ABCDEFG'.slice(0, n).split('').join('、')}），像打開的扇子。一共有幾個角？（小的、大的都要算）`,
      visual: R.html,
      ans, traps: [n - 1, n, ans + 1, 2 * n], unit: ' 個',
      hints: ['每兩條線夾出一個角。', `從 A 線開始，可以和其他線夾出 ${n - 1} 個角；再從 B 線……`],
      explain: `${range(1, n - 1).reverse().join(' + ')} = ${ans} 個角。`,
      anim: async (S) => {
        const fig = S.html(R.html, 'gfig');
        let cnt = 0;
        for (let i = 0; i < n - 1; i++) {
          await S.say(`從 ${'ABCDEFG'[i]} 線開始：`);
          for (let j = i + 1; j < n; j++) {
            clearHL(fig);
            const r = 50 + cnt * 6, a1 = (R.angs[i] * Math.PI) / 180, a2 = (R.angs[j] * Math.PI) / 180;
            const pt = (a) => `${(R.O[0] + r * Math.cos(a)).toFixed(1)} ${(R.O[1] - r * Math.sin(a)).toFixed(1)}`;
            addHL(fig, `<path d="M${R.O[0]} ${R.O[1]}L${pt(a1)}A${r} ${r} 0 0 0 ${pt(a2)}Z" fill="${HL[cnt % HL.length]}" fill-opacity=".45" stroke="${HL[cnt % HL.length]}" stroke-width="3"/>`);
            cnt++;
            S.cap.textContent = `第 ${cnt} 個`;
            sfx('tick', cnt);
            await S.wait(520);
          }
        }
        clearHL(fig);
        await S.say(`一共 ${ans} 個角。`);
      },
    });
  },
]);

const geoPerim = P('geo-perim', '圖形與空間', '周長', 2, [
  (rng) => {
    const n = rng.int(3, 6), a = rng.int(2, 9), ans = 2 * n * a + 2 * a;
    return Q(rng, {
      text: `路馬把 ${n} 張邊長 ${a} 公分的正方形貼紙，排成一排貼在一起（不重疊、沒有空隙）。拼出來的長方形，一圈的長度（周長）是幾公分？`,
      visual: gridSq(1, n, { u: 40 }),
      ans, traps: [4 * a * n, 2 * n * a, ans + 2 * a, ans - a], unit: ' 公分',
      hints: ['貼在一起的那些邊，在裡面，不算在一圈裡。', `上面和下面各有 ${n} 個 ${a} 公分，左右兩邊各 ${a} 公分。`],
      explain: `上下：${a} × ${n} × 2 = ${2 * n * a}；左右：${a} + ${a} = ${2 * a}；一共 ${ans} 公分。`,
      fig: gridSq(1, n, { u: 40 }),
      steps: [
        { say: '上面一條長邊：', eq: `${a} × ${n} = ${a * n}` },
        { say: '上下兩條：', eq: `${a * n} + ${a * n} = ${2 * a * n}` },
        { say: '再加左右兩條短邊：', eq: `${2 * a * n} + ${a} + ${a} = ${ans}` },
      ],
      end: `周長 ${ans} 公分。`,
    });
  },
  (rng) => {
    const a = rng.int(3, 9), ans = 2 * a;
    return Q(rng, {
      text: `兩張一樣大的正方形紙，邊長都是 ${a} 公分。把它們並排貼成一個長方形，長方形的周長比兩張正方形的周長合起來少了幾公分？`,
      visual: gridSq(1, 2, { u: 50 }),
      ans, traps: [a, 4 * a, 3 * a, 8 * a], unit: ' 公分',
      hints: ['貼在一起的地方，有幾條邊被藏到裡面了？', '每張正方形都有一條邊貼在中間，一共藏了 2 條邊。'],
      explain: `兩張正方形各有一條邊貼在中間看不到，少了 ${a} + ${a} = ${ans} 公分。`,
      fig: gridSq(1, 2, { u: 50 }),
      steps: [
        { say: '兩張正方形的周長：', eq: `${a} × 4 × 2 = ${8 * a}` },
        { say: '長方形的周長：', eq: `${2 * a} + ${a} + ${2 * a} + ${a} = ${6 * a}` },
        { say: '少了：', eq: `${8 * a} − ${6 * a} = ${ans}` },
      ],
      end: `少了 ${ans} 公分。`,
    });
  },
  (rng) => {
    const t = rng.int(2, 8), a = 3 * t, L = 4 * a, ans = 4 * t;
    return Q(rng, {
      text: `毛毛用一條繩子剛好圍成一個正方形，每邊 ${a} 公分。把同一條繩子改圍成三條邊一樣長的三角形，每條邊是幾公分？`,
      ans, traps: [a, a + 3, ans + 1, 3 * t], unit: ' 公分',
      hints: ['繩子的長度不會變。先算繩子有多長。', `繩子長 ${a} × 4 = ${L} 公分，平分成 3 段。`],
      explain: `繩長 ${L} 公分，${ans} × 3 = ${L}，每邊 ${ans} 公分。`,
      steps: [
        { say: '繩子長：', eq: `${a} × 4 = ${L}` },
        { say: '分成 3 段一樣長，哪個數乘 3 是它？', eq: `${ans} × 3 = ${L}` },
      ],
      end: `每邊 ${ans} 公分。`,
    });
  },
]);

function stackQ(rng, R, C, maxH, text) {
  const H = Array.from({ length: R }, () => Array(C).fill(0));
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) H[r][c] = rng.int(1, Math.min(r ? H[r - 1][c] : maxH, c ? H[r][c - 1] : maxH));
  const ans = sum(H.flat());
  if (ans < R * C + 3) return stackQ(rng, R, C, maxH, text);
  const top = Math.max(...H.flat()), per = range(0, top - 1).map((z) => H.flat().filter((h) => h > z).length);
  return Q(rng, {
    text,
    visual: isoStack(H, 26),
    ans, traps: [ans - 1, ans + 1, ans - per[0], R * C * top], unit: ' 塊',
    hints: ['一層一層數：最下面一層有幾塊？', `最下面一層有 ${per[0]} 塊，第二層有 ${per[1] || 0} 塊。`],
    explain: `${per.map((v, z) => `第 ${z + 1} 層 ${v} 塊`).join('，')}，一共 ${ans} 塊。`,
    fig: isoStack(H, 26),
    steps: [...per.map((v, z) => ({ say: z ? '' : '從最下面一層往上數：', eq: `第 ${z + 1} 層：${v} 塊` })), { say: '加起來：', eq: `${per.join(' + ')} = ${ans}` }],
    end: `一共 ${ans} 塊。`,
  });
}
const geoCube = P('geo-cube', '圖形與空間', '數積木', 2, [
  (rng) => stackQ(rng, 2, 3, 4, '小礫用正方體積木疊了一個造型，每一疊都直直往上疊，看不見的地方也有積木撐著。一共用了幾塊積木？'),
  (rng) => stackQ(rng, 3, 3, 3, '阿奇在 3 × 3 的地上疊積木，每一疊都直直往上疊，後面被擋住的地方也有積木。一共用了幾塊積木？'),
  (rng) => {
    const n = rng.int(3, 5), ls = range(1, n).map((i) => i * i), ans = sum(ls);
    return Q(rng, {
      text: `古威市長用正方體積木蓋金字塔：最上面 1 塊，下一層是 2 × 2，再下一層是 3 × 3……一共蓋了 ${n} 層。要用幾塊積木？`,
      ans, traps: [ans - ls[n - 1], range(1, n).reduce((a, b) => a + b, 0), ans + n, n * n * n], unit: ' 塊',
      hints: ['每一層都是一個正方形，算算每一層有幾塊。', `第 ${n} 層是 ${n} × ${n} = ${n * n} 塊。`],
      explain: `${ls.join(' + ')} = ${ans} 塊。`,
      steps: [
        ...range(1, n).map((i) => ({ say: i === 1 ? '一層一層算：' : '', eq: `第 ${i} 層：${i} × ${i} = ${i * i}` })),
        { say: '加起來：', eq: `${ls.join(' + ')} = ${ans}` },
      ],
      end: `要用 ${ans} 塊。`,
    });
  },
]);

const geoFold = P('geo-fold', '圖形與空間', '折一折、剪一剪', 3, [
  (rng) => {
    const k = rng.int(1, 3), s = 2 ** k, ans = s + 1;
    return Q(rng, {
      text: `天天把一條長繩子對折${k > 1 ? `，再對折${k > 2 ? '，再對折' : ''}` : ''}（一共對折 ${k} 次），然後在正中間剪一刀。繩子變成了幾段？`,
      ans, traps: [s, 2 * s, k + 1, ans + 1], unit: ' 段',
      hints: [`對折 ${k} 次以後，繩子疊成了幾股？`, `疊成 ${s} 股，剪一刀等於在繩子上剪了 ${s} 個地方。`],
      explain: `對折 ${k} 次疊成 ${s} 股，剪一刀 = 剪 ${s} 個地方，剪 ${s} 刀會變成 ${s} + 1 = ${ans} 段。`,
      steps: [
        { say: '每對折一次，股數變 2 倍：', eq: range(1, k).map((i) => `折 ${i} 次：${2 ** i} 股`).join('、') },
        { say: '剪一刀，等於在繩子上剪了：', eq: `${s} 個地方` },
        { say: '剪的地方比段數少 1：', eq: `${s} + 1 = ${ans}` },
      ],
      end: `變成 ${ans} 段。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 4), s = 2 ** k, ans = s - 1;
    return Q(rng, {
      text: `毛毛把一張長紙條對折 ${k} 次（每次都往同一個方向，對齊再折），再打開攤平。紙條上會有幾條折痕？`,
      ans, traps: [s, k, 2 * k, ans - 1], unit: ' 條',
      hints: ['對折 1 次：1 條折痕，分成 2 格。對折 2 次：分成 4 格。', `對折 ${k} 次分成 ${s} 格，折痕在格子和格子中間。`],
      explain: `對折 ${k} 次分成 ${s} 格，格子中間的折痕有 ${s} − 1 = ${ans} 條。`,
      steps: [
        { say: '每對折一次，格子變 2 倍：', eq: range(1, k).map((i) => `${i} 次：${2 ** i} 格`).join('、') },
        { say: '折痕比格子少 1：', eq: `${s} − 1 = ${ans}` },
      ],
      end: `有 ${ans} 條折痕。`,
    });
  },
  (rng) => {
    const a = rng.int(1, 3), b = rng.int(1, 3), ans = (a + 1) * (b + 1);
    return Q(rng, {
      text: `咕咕雞切一塊方形蛋糕：直的切 ${a} 刀，橫的切 ${b} 刀（直的刀都互相平行，橫的刀也是）。蛋糕被切成幾塊？`,
      ans, traps: [a + b + 1, a * b, ans + 1, a + b + 2], unit: ' 塊',
      hints: [`直的切 ${a} 刀，分成 ${a + 1} 直行。`, `橫的切 ${b} 刀，分成 ${b + 1} 橫排。`],
      explain: `${b + 1} 排，每排 ${a + 1} 塊：${a + 1} × ${b + 1} = ${ans} 塊。`,
      fig: gridSq(b + 1, a + 1, { u: 44 }),
      steps: [
        { say: '直的刀：', eq: `${a} 刀 → ${a + 1} 行` },
        { say: '橫的刀：', eq: `${b} 刀 → ${b + 1} 排` },
        { say: '一共：', eq: `${a + 1} × ${b + 1} = ${ans}` },
      ],
      end: `切成 ${ans} 塊。`,
    });
  },
]);

const DIE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const geoDice = P('geo-dice', '圖形與空間', '骰子的秘密', 3, [
  (rng) => {
    const a = rng.int(1, 6);
    const b = rng.pick(range(1, 6).filter((x) => x !== a && x !== 7 - a));
    const c = rng.pick(range(1, 6).filter((x) => ![a, 7 - a, b, 7 - b].includes(x)));
    const ans = 21 - a - b - c;
    return Q(rng, {
      text: `骰子相對的兩面，點數加起來都是 7。桌上一顆骰子，看得到的上面是 ${a} 點、前面是 ${b} 點、右邊是 ${c} 點。看不到的三面（下面、後面、左邊）點數加起來是多少？`,
      visual: `<div class="big-num">${DIE[a]}</div>`,
      ans, traps: [a + b + c, 21, ans + 1, 7 * 3 - ans], unit: ' 點',
      hints: ['下面和上面相對，後面和前面相對，左邊和右邊相對。', `下面是 7 − ${a}，後面是 7 − ${b}，左邊是 7 − ${c}。`],
      explain: `${7 - a} + ${7 - b} + ${7 - c} = ${ans} 點。`,
      steps: [
        { say: '找出相對的面：', eq: `下 ${7 - a}、後 ${7 - b}、左 ${7 - c}` },
        { say: '加起來：', eq: `${7 - a} + ${7 - b} + ${7 - c} = ${ans}` },
      ],
      end: `一共 ${ans} 點。`,
    });
  },
  (rng) => {
    const n = rng.int(2, 4), a = rng.int(1, 6), ans = 7 * n - a;
    return Q(rng, {
      text: `骰子相對的兩面，點數加起來都是 7。灰灰把 ${n} 顆骰子疊成一直疊放在桌上，最上面看得到 ${a} 點。每顆骰子的上面和下面，除了最上面那一面，其他都看不到。這些看不到的上下面，點數加起來是多少？`,
      ans, traps: [7 * n, 7 * n + a, ans - 7, 6 * n], unit: ' 點',
      hints: ['每一顆骰子的上面加下面都是 7。', `${n} 顆的上下面一共 ${n} 個 7，再拿掉看得到的 ${a} 點。`],
      explain: `${n} 顆的上下面：7 × ${n} = ${7 * n}，拿掉看得到的 ${a}：${7 * n} − ${a} = ${ans} 點。`,
      steps: [
        { say: '每顆的上加下：', eq: `7，一共 ${n} 顆：7 × ${n} = ${7 * n}` },
        { say: '最上面那一面看得到，要拿掉：', eq: `${7 * n} − ${a} = ${ans}` },
      ],
      end: `一共 ${ans} 點。`,
    });
  },
  (rng) => {
    const x = rng.int(1, 6), y = rng.int(1, 6), s = x + y, ans = 14 - s;
    return Q(rng, {
      text: `骰子相對的兩面，點數加起來都是 7。萊德擲了兩顆骰子，上面的點數加起來是 ${s}。這兩顆骰子貼著桌子的下面，點數加起來是多少？`,
      visual: `<div class="big-num">${DIE[x]} ${DIE[y]}</div>`,
      ans, traps: [s, 7 - s > 0 ? 7 - s : s + 1, 14, ans + 1], unit: ' 點',
      hints: ['每顆骰子的上面加下面都是 7。', `兩顆的上下面一共 7 + 7 = 14。`],
      explain: `14 − ${s} = ${ans} 點。`,
      steps: [
        { say: '兩顆骰子的上下面一共：', eq: '7 + 7 = 14' },
        { say: '拿掉上面的：', eq: `14 − ${s} = ${ans}` },
      ],
      end: `下面一共 ${ans} 點。`,
    });
  },
]);

// ======================= 有系統的數 =======================
const cntHand = P('cnt-hand', '有系統的數', '比賽和握手', 2, [
  (rng) => {
    const n = rng.int(5, 7), who = rng.sample(NAMES, n), cp = circlePeople(who), ans = (n * (n - 1)) / 2;
    return Q(rng, {
      text: `${who.join('、')}見面了，每兩個都要互相握一次手。一共握了幾次手？`,
      visual: cp.html,
      ans, traps: [n * (n - 1), n * 2, ans + 1, ans - 1], unit: ' 次',
      hints: [`${who[0]}要和幾個握手？${who[1]}還要和「沒握過的」握幾次？`, `${range(1, n - 1).reverse().join(' + ')}`],
      explain: `${range(1, n - 1).reverse().join(' + ')} = ${ans} 次。`,
      anim: async (S) => {
        const fig = S.html(cp.html, 'gfig');
        let cnt = 0;
        for (let i = 0; i < n - 1; i++) {
          await S.say(`${who[i]}和還沒握過的：`);
          for (let j = i + 1; j < n; j++) {
            const [a, b] = [cp.pts[i], cp.pts[j]];
            addHL(fig, `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${HL[i]}" stroke-width="5" stroke-linecap="round"/>`);
            cnt++;
            S.cap.textContent = `第 ${cnt} 次`;
            sfx('tick', cnt);
            await S.wait(400);
          }
        }
        await S.say(`一共 ${ans} 次。`);
      },
    });
  },
  (rng) => {
    const n = rng.int(5, 16), ans = n - 1;
    return Q(rng, {
      text: `冒險灣舉辦拔河比賽，有 ${n} 隊參加。每場兩隊比，輸的就淘汰，贏的繼續比（輪空的隊直接進下一輪），一直比到只剩冠軍。一共要比幾場？`,
      ans, traps: [Math.floor(n / 2), n, (n * (n - 1)) / 2, n - 2], unit: ' 場',
      hints: ['每比一場，會淘汰幾隊？', `最後只剩 1 隊冠軍，要淘汰 ${n} − 1 隊。`],
      explain: `每場淘汰 1 隊，要淘汰 ${n - 1} 隊，所以比 ${ans} 場。`,
      steps: [
        { say: '每比一場：', eq: '淘汰 1 隊' },
        { say: '最後只剩冠軍，要淘汰：', eq: `${n} − 1 = ${ans} 隊` },
        { say: '所以要比：', eq: `${ans} 場` },
      ],
      end: `一共 ${ans} 場。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 6), who = rng.sample(NAMES, n), ans = (n * (n - 1)) / 2 + 1;
    return Q(rng, {
      text: `${who.join('、')}去拍照。每兩個都要合拍一張兩人照，最後再拍一張全部的大合照。一共拍幾張照片？`,
      ans, traps: [ans - 1, n * (n - 1) + 1, ans + n, n + 1], unit: ' 張',
      hints: ['先算兩人照，再加上大合照。', `兩人照：${range(1, n - 1).reverse().join(' + ')}。`],
      explain: `兩人照 ${range(1, n - 1).reverse().join(' + ')} = ${ans - 1} 張，加 1 張大合照，一共 ${ans} 張。`,
      steps: [
        ...who.slice(0, n - 1).map((w, i) => ({ say: i ? '' : '兩人照，一個一個配：', eq: `${w}和${who.slice(i + 1).join('、')}（${n - 1 - i} 張）` })),
        { say: '加上大合照：', eq: `${ans - 1} + 1 = ${ans}` },
      ],
      end: `一共 ${ans} 張。`,
    });
  },
]);

function coinWays(M, coins) {
  const out = [];
  const go = (i, left, cur) => {
    if (i === coins.length - 1) { if (left % coins[i] === 0) out.push([...cur, left / coins[i]]); return; }
    for (let k = Math.floor(left / coins[i]); k >= 0; k--) go(i + 1, left - k * coins[i], [...cur, k]);
  };
  go(0, M, []);
  return out;
}
const coinDesc = (w, coins) => w.map((k, i) => (k ? `${coins[i]}元×${k}` : '')).filter(Boolean).join('＋');
const cntCoin = P('cnt-coin', '有系統的數', '錢幣怎麼付', 2, [
  (rng) => {
    const M = rng.int(11, 20), coins = [10, 5, 1], ways = coinWays(M, coins), ans = ways.length;
    return Q(rng, {
      text: `路馬要買一個 ${M} 元的貝殼，他有很多 1 元、5 元和 10 元的硬幣。剛好付 ${M} 元，一共有幾種付法？`,
      ans, traps: [ans + 1, ans - 1, ans + 2, ans - 2], unit: ' 種',
      hints: ['先決定 10 元用幾個，再決定 5 元用幾個，剩下的用 1 元。', '從大的硬幣開始，有順序地一種一種寫。'],
      explain: `${ways.map((w) => coinDesc(w, coins)).join('；')}。一共 ${ans} 種。`,
      steps: ways.map((w, i) => ({ say: i ? '' : '從大的硬幣開始列：', eq: `${i + 1}. ${coinDesc(w, coins)}` })),
      end: `一共 ${ans} 種。`,
    });
  },
  (rng) => {
    const M = rng.int(37, 99), coins = [50, 10, 5, 1];
    let left = M;
    const use = coins.map((c) => { const k = Math.floor(left / c); left -= k * c; return k; });
    const ans = sum(use);
    return Q(rng, {
      text: `天天要付 ${M} 元，她有很多 1 元、5 元、10 元、50 元的硬幣。剛好付 ${M} 元，最少要用幾枚硬幣？`,
      ans, traps: [ans + 1, ans + 2, ans - 1, Math.floor(M / 10) + (M % 10)], unit: ' 枚',
      hints: ['要用最少的硬幣，就先用面額最大的。', `先用 50 元，剩下的再用 10 元、5 元、1 元。`],
      explain: `${coinDesc(use, coins)}，一共 ${ans} 枚。`,
      steps: coins.map((c, i) => ({ say: i ? '' : '從大的硬幣開始用：', eq: `${c} 元：${use[i]} 枚` })).concat([{ say: '加起來：', eq: `${use.join(' + ')} = ${ans}` }]),
      end: `最少 ${ans} 枚。`,
    });
  },
  (rng) => {
    const M = rng.int(6, 19) * 10, coins = [50, 10], ways = coinWays(M, coins), ans = ways.length;
    return Q(rng, {
      text: `販賣機只收 10 元和 50 元的硬幣。阿奇要買一個 ${M} 元的玩具，硬幣要剛好 ${M} 元。一共有幾種投幣的方法？`,
      ans, traps: [ans + 1, ans - 1 || ans + 2, M / 10, ans + 2], unit: ' 種',
      hints: ['50 元可以用 0 個、1 個、2 個……剩下的用 10 元。', `50 元最多用 ${Math.floor(M / 50)} 個。`],
      explain: `${ways.map((w) => coinDesc(w, coins)).join('；')}。一共 ${ans} 種。`,
      steps: ways.map((w, i) => ({ say: i ? '' : '50 元一個一個試：', eq: `${i + 1}. ${coinDesc(w, coins)}` })),
      end: `一共 ${ans} 種。`,
    });
  },
]);

const cntNum = P('cnt-num', '有系統的數', '數字卡和數字和', 2, [
  (rng) => {
    const zero = rng.chance(0.4);
    const ds = zero ? [0, ...rng.sample(range(1, 9), 2)] : rng.sample(range(1, 9), 3);
    const sorted = [...ds].sort((x, y) => y - x);
    const big = Number(sorted.join(''));
    const asc = [...ds].sort((x, y) => x - y);
    if (asc[0] === 0) [asc[0], asc[1]] = [asc[1], asc[0]];
    const small = Number(asc.join(''));
    const ans = big - small;
    const naive = Number([...ds].sort((x, y) => x - y).join(''));
    return Q(rng, {
      text: `小礫有 3 張數字卡：${ds.join('、')}。用這 3 張卡排出最大的三位數和最小的三位數${zero ? '（0 不能放在百位）' : ''}，兩個數相差多少？`,
      visual: `<div class="cards">${ds.map((d) => `<span class="ncard">${d}</span>`).join('')}</div>`,
      ans, traps: [big - naive, big + small, ans + 10, ans - 9], max: 999,
      hints: ['最大的數：大的數字放在前面。最小的數：小的數字放在前面。', zero ? `最小的數，百位不能放 0，要放 ${asc[0]}。` : `最大是 ${big}。`],
      explain: `最大 ${big}，最小 ${small}，${big} − ${small} = ${ans}。`,
      steps: [
        { say: '最大的三位數：', eq: `${big}` },
        { say: '最小的三位數：', eq: `${small}` },
        { say: '相差：', eq: `${big} − ${small} = ${ans}` },
      ],
      end: `相差 ${ans}。`,
    });
  },
  (rng) => {
    const s = rng.int(7, 13), pairs = [];
    for (let a = 1; a <= 9; a++) for (let b = a + 1; b <= 9; b++) if (a + b === s) pairs.push([a, b]);
    const ans = pairs.length;
    return Q(rng, {
      text: `桌上有 1 到 9 的數字卡各一張。毛毛拿 2 張，兩張的數加起來是 ${s}。他拿的 2 張卡，有幾種不同的可能？（拿 2 和 5、5 和 2 算同一種）`,
      ans, traps: [ans * 2, ans + 1, ans - 1 || ans + 2, s - 1], unit: ' 種',
      hints: ['從小的那一張開始想：小的是 1 時，另一張是多少？', '兩張要不一樣，小的那張要比大的小。'],
      explain: `${pairs.map(([a, b]) => `${a} 和 ${b}`).join('、')}，一共 ${ans} 種。`,
      steps: pairs.map(([a, b], i) => ({ say: i ? '' : '從小的那張開始列：', eq: `${a} + ${b} = ${s}` })),
      end: `一共 ${ans} 種。`,
    });
  },
  (rng) => {
    const s = rng.int(4, 14), list = range(10, 99).filter((x) => Math.floor(x / 10) + (x % 10) === s), ans = list.length;
    return Q(rng, {
      text: `二位數裡，十位數字加個位數字剛好是 ${s} 的數（例如 ${list[0]}），一共有幾個？`,
      ans, traps: [ans + 1, ans - 1, s, 19 - s === ans ? s + 1 : 19 - s], unit: ' 個',
      hints: ['從十位是 1 開始，一個一個列出來。', '個位數字最大只能是 9，太大的不行。'],
      explain: `${list.join('、')}，一共 ${ans} 個。`,
      steps: [{ say: '依十位從小到大列：', eq: list.join('、') }, { say: '數一數：', eq: `${ans} 個` }],
      end: `一共 ${ans} 個。`,
    });
  },
]);

function pathCount(r, c, block) {
  const P2 = Array.from({ length: r + 1 }, () => Array(c + 1).fill(0));
  for (let i = 0; i <= r; i++) for (let j = 0; j <= c; j++) {
    if (block && block[0] === i && block[1] === j) { P2[i][j] = 0; continue; }
    P2[i][j] = !i && !j ? 1 : (i ? P2[i - 1][j] : 0) + (j ? P2[i][j - 1] : 0);
  }
  return P2;
}
async function animPath(S, html, P2, r, c, u) {
  const fig = S.html(html, 'gfig');
  await S.say('每個路口：上面的數加左邊的數。');
  for (let i = 0; i <= r; i++) for (let j = 0; j <= c; j++) {
    if (!i && !j) continue;
    addHL(fig, `<g><circle cx="${30 + j * u}" cy="${30 + i * u}" r="14" fill="#fff" stroke="${i && j ? '#ef5350' : '#42a5f5'}" stroke-width="3"/><text x="${30 + j * u}" y="${36 + i * u}" text-anchor="middle" font-size="15" font-weight="900" fill="#263238">${P2[i][j]}</text></g>`);
    sfx('tick');
    await S.wait(380);
  }
}
const cntPath = P('cnt-path', '有系統的數', '走路線', 3, [
  (rng) => {
    const [r, c] = rng.pick([[3, 3], [2, 5], [3, 4]]), u = 50, P2 = pathCount(r, c), ans = P2[r][c];
    return Q(rng, {
      text: '阿奇騎機車從 A 到 B，街道像棋盤一樣，只能往右或往下走。一共有幾條不同的路線？',
      visual: pathGrid(r, c, { u }),
      ans, traps: [r + c, r * c, ans - 2, ans + 2], unit: ' 條',
      hints: ['在每個路口寫「走到這裡有幾種方法」，最上面一排和最左邊一排都是 1。', '每個路口 = 上面路口的數 + 左邊路口的數。'],
      explain: `一路加下去，走到 B 是 ${ans} 條。`,
      anim: async (S) => { await animPath(S, pathGrid(r, c, { u }), P2, r, c, u); await S.say(`一共 ${ans} 條路線。`); },
    });
  },
  (rng) => {
    const [r, c] = rng.pick([[2, 3], [3, 3], [2, 4]]), u = 50;
    let bk;
    do { bk = [rng.int(0, r), rng.int(0, c)]; } while ((bk[0] === 0 && bk[1] === 0) || (bk[0] === r && bk[1] === c) || pathCount(r, c, bk)[r][c] === pathCount(r, c)[r][c]);
    const P2 = pathCount(r, c, bk), ans = P2[r][c], full = pathCount(r, c)[r][c];
    const mark = `<g><circle cx="${30 + bk[1] * u}" cy="${30 + bk[0] * u}" r="14" fill="#263238"/><text x="${30 + bk[1] * u}" y="${36 + bk[0] * u}" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">✕</text></g>`;
    const html = pathGrid(r, c, { u }).replace('<g class="hls"></g>', `${mark}<g class="hls"></g>`);
    return Q(rng, {
      text: '小礫從 A 走到 B，只能往右或往下走。可是畫 ✕ 的路口在修路，不能經過。一共有幾條路線？',
      visual: html,
      ans, traps: [full, ans + 1, ans - 1, full - 1], unit: ' 條',
      hints: ['和平常一樣，在每個路口寫「走到這裡有幾種方法」。', '✕ 的路口不能走，那裡寫 0。'],
      explain: `✕ 的路口寫 0，其他路口照樣「上面 + 左邊」，走到 B 是 ${ans} 條。`,
      anim: async (S) => { await animPath(S, html, P2, r, c, u); await S.say(`一共 ${ans} 條路線。`); },
    });
  },
  (rng) => {
    const n = rng.int(4, 6), f = [1, 1, 2];
    for (let i = 3; i <= n; i++) f[i] = f[i - 1] + f[i - 2] + f[i - 3];
    return Q(rng, {
      text: `毛毛上樓梯，一步可以走 1 階、2 階或 3 階。樓梯一共有 ${n} 階，他走上去一共有幾種不同的走法？`,
      ans: f[n], traps: [f[n - 1] + f[n - 2], f[n] + 1, n * 3, f[n] - 2], unit: ' 種',
      hints: ['先算 1 階、2 階、3 階各有幾種走法。', '最後一步可能是 1 階、2 階或 3 階，所以把前面三個加起來。'],
      explain: `1 階 1 種、2 階 2 種、3 階 4 種，之後每一個都是前三個加起來：${f.slice(1, n + 1).join('、')}。`,
      steps: [
        { say: '1 階：', eq: '1 種' },
        { say: '2 階：', eq: '2 種（1+1、2）' },
        { say: '3 階：', eq: '4 種（1+1+1、1+2、2+1、3）' },
        ...range(4, n).map((i) => ({ say: i === 4 ? '最後一步是 1、2 或 3 階，把前三個加起來：' : '', eq: `${i} 階：${f[i - 1]} + ${f[i - 2]} + ${f[i - 3]} = ${f[i]}` })),
      ],
      end: `${n} 階一共 ${f[n]} 種。`,
    });
  },
]);

const cntOutfit = P('cnt-outfit', '有系統的數', '搭配的方法', 2, [
  (rng) => {
    const a = rng.int(2, 3), b = rng.int(2, 3), c = rng.int(2, 3), ans = a * b * c;
    return Q(rng, {
      text: `天天有 ${a} 件上衣、${b} 件裙子、${c} 雙鞋子。上衣、裙子、鞋子各選一樣搭配，一共有幾種穿法？`,
      ans, traps: [a + b + c, a * b + c, ans + a, a * b], unit: ' 種',
      hints: [`先算上衣配裙子有幾種：${a} × ${b}。`, `每一種上衣裙子的搭配，再配 ${c} 雙鞋子。`],
      explain: `${a} × ${b} = ${a * b}，${a * b} × ${c} = ${ans} 種。`,
      steps: [
        { say: '上衣配裙子：', eq: `${a} × ${b} = ${a * b}` },
        { say: '每一種再配鞋子：', eq: `${a * b} × ${c} = ${ans}` },
      ],
      end: `一共 ${ans} 種。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 4), b = rng.int(2, 4), c = rng.int(1, 3), ans = a * b + c;
    return Q(rng, {
      text: `從瞭望塔到海灘，可以先走 ${a} 條路到公園，再從公園走 ${b} 條路到海灘；也可以走 ${c} 條不經過公園的小路直接到海灘。從瞭望塔到海灘一共有幾種走法？`,
      ans, traps: [a * b, a + b + c, a * b * c, ans + 1], unit: ' 種',
      hints: ['分成兩類：經過公園的、不經過公園的。', `經過公園：${a} × ${b}；直接走：${c}。`],
      explain: `經過公園 ${a} × ${b} = ${a * b} 種，直接走 ${c} 種，一共 ${ans} 種。`,
      steps: [
        { say: '經過公園：', eq: `${a} × ${b} = ${a * b}` },
        { say: '不經過公園：', eq: `${c}` },
        { say: '加起來：', eq: `${a * b} + ${c} = ${ans}` },
      ],
      end: `一共 ${ans} 種。`,
    });
  },
  (rng) => {
    const mains = rng.sample(['漢堡', '披薩', '炒飯', '麵', '熱狗'], rng.int(3, 4)), drinks = rng.sample(['牛奶', '果汁', '紅茶', '汽水'], rng.int(2, 3));
    const ans = mains.length * drinks.length - 1;
    return Q(rng, {
      text: `冒險灣餐廳的套餐：主餐有 ${mains.join('、')}，飲料有 ${drinks.join('、')}，各選一樣。可是${mains[0]}今天不能配${drinks[0]}。一共有幾種套餐可以點？`,
      ans, traps: [ans + 1, mains.length + drinks.length, ans - 1, ans - drinks.length + 1], unit: ' 種',
      hints: ['先算全部的配法，再拿掉不行的那一種。', `全部有 ${mains.length} × ${drinks.length} = ${ans + 1} 種。`],
      explain: `${mains.length} × ${drinks.length} = ${ans + 1}，拿掉 1 種，${ans} 種。`,
      steps: [
        ...mains.map((m) => ({ say: '', eq: drinks.map((d) => (m === mains[0] && d === drinks[0] ? `<s>${m}${d}</s>` : `${m}${d}`)).join('、') })),
        { say: '全部減掉不行的：', eq: `${ans + 1} − 1 = ${ans}` },
      ],
      end: `一共 ${ans} 種。`,
    });
  },
]);

const cntPages = P('cnt-pages', '有系統的數', '頁碼和數字', 3, [
  (rng) => {
    const N = rng.int(100, 130), ans = 9 + 180 + 3 * (N - 99);
    return Q(rng, {
      text: `毛毛幫一本 ${N} 頁的故事書寫頁碼，從第 1 頁寫到第 ${N} 頁。他一共寫了幾個數字？（例如 12 是 2 個數字，105 是 3 個數字）`,
      ans, traps: [N * 3, ans - 9, 9 + 2 * 90 + 2 * (N - 99), ans + 3], unit: ' 個',
      hints: ['分三段算：1～9 頁、10～99 頁、100 頁以後。', `1～9 頁用 9 個，10～99 頁有 90 頁、每頁 2 個。`],
      explain: `9 + 180 + ${N - 99} × 3 = ${ans} 個。`,
      steps: [
        { say: '1～9 頁：', eq: '9 頁 × 1 個 = 9' },
        { say: '10～99 頁：', eq: '90 頁 × 2 個 = 180' },
        { say: `100～${N} 頁：`, eq: `${N - 99} 頁 × 3 個 = ${3 * (N - 99)}` },
        { say: '加起來：', eq: `9 + 180 + ${3 * (N - 99)} = ${ans}` },
      ],
      end: `一共 ${ans} 個數字。`,
    });
  },
  (rng) => {
    const a = rng.int(12, 80), b = a + rng.int(8, 40), ans = b - a + 1;
    return Q(rng, {
      text: `萊德今天從第 ${a} 頁讀到第 ${b} 頁（第 ${a} 頁和第 ${b} 頁都有讀）。他今天讀了幾頁？`,
      ans, traps: [b - a, b - a + 2, b - a - 1, ans + 10], unit: ' 頁',
      hints: ['試試小一點的數：從第 3 頁讀到第 5 頁，讀了幾頁？', `第 3、4、5 頁是 3 頁，不是 5 − 3 = 2 頁！`],
      explain: `${b} − ${a} = ${b - a}，再加上第 ${a} 頁那一頁：${b - a} + 1 = ${ans} 頁。`,
      steps: [
        { say: '小的例子：第 3 頁到第 5 頁：', eq: '3、4、5 → 3 頁 = 5 − 3 + 1' },
        { say: `第 ${a} 頁到第 ${b} 頁：`, eq: `${b} − ${a} + 1 = ${ans}` },
      ],
      end: `讀了 ${ans} 頁。`,
    });
  },
  (rng) => {
    const d = rng.int(2, 5), N = rng.int(10 * d + 10, 79);
    let ans = 0;
    for (let i = 1; i <= N; i++) ans += String(i).split('').filter((x) => +x === d).length;
    const ones = range(1, N).filter((i) => i % 10 === d), tens = range(1, N).filter((i) => Math.floor(i / 10) === d);
    return Q(rng, {
      text: `灰灰從 1 寫到 ${N}。數字「${d}」一共寫了幾次？（${11 * d} 裡面有兩個 ${d}，算 2 次）`,
      ans, traps: [ans - 1, ans + 1, ones.length + tens.length - 1, 10], unit: ' 次',
      hints: [`分開數：個位是 ${d} 的有哪些？十位是 ${d} 的有哪些？`, `個位是 ${d}：${ones.slice(0, 3).join('、')}……；十位是 ${d}：${d}0 到 ${d}9。`],
      explain: `個位是 ${d} 的 ${ones.length} 個，十位是 ${d} 的 ${tens.length} 個，一共 ${ans} 次。`,
      steps: [
        { say: `個位是 ${d} 的：`, eq: `${ones.join('、')}（${ones.length} 個）` },
        { say: `十位是 ${d} 的：`, eq: `${tens[0]} 到 ${tens[tens.length - 1]}（${tens.length} 個）` },
        { say: '加起來：', eq: `${ones.length} + ${tens.length} = ${ans}` },
      ],
      end: `寫了 ${ans} 次。`,
    });
  },
]);

// ======================= 巧算與倒推 =======================
const smartSum = P('smart-sum', '巧算與倒推', '頭尾配對加法', 2, [
  (rng) => {
    const n = rng.pick([10, 12, 14, 16, 18, 20]), m = n / 2, ans = m * (n + 1);
    return Q(rng, {
      text: `1 + 2 + 3 + … + ${n} = ？用最快的方法算算看。`,
      visual: `<div class="big-num sm">1 + 2 + 3 + … + ${n}</div>`,
      ans, traps: [ans - n, ans + n, n * n, m * n], max: 999,
      hints: [`頭尾配對：1 + ${n} = ?，2 + ${n - 1} = ?`, `每一對都是 ${n + 1}，一共 ${m} 對。`],
      explain: `每對 ${n + 1}，${m} 對：${n + 1} × ${m} = ${ans}。`,
      steps: [
        ...range(1, 3).map((i) => ({ say: i === 1 ? '頭尾配對：' : '', eq: `${i} + ${n + 1 - i} = ${n + 1}` })),
        { say: `……一共 ${m} 對：`, eq: `${n + 1} × ${m} = ${ans}` },
      ],
      end: `答案是 ${ans}。`,
    });
  },
  (rng) => {
    const m = rng.int(3, 5), a = rng.int(11, 40), b = a + 2 * m - 1, s = a + b, ans = s * m;
    return Q(rng, {
      text: `路馬一排一排放貝殼：第一排 ${a} 個，之後每排多 1 個，最後一排 ${b} 個。一共放了幾個貝殼？`,
      visual: `<div class="big-num sm">${a} + ${a + 1} + … + ${b}</div>`,
      ans, traps: [ans - a, ans + b, b * m, ans + 1], unit: ' 個', max: 999,
      hints: [`頭尾配對：${a} + ${b} = ?`, `每一對都是 ${s}，一共 ${2 * m} 排，配成 ${m} 對。`],
      explain: `每對 ${s}，${m} 對：${s} × ${m} = ${ans} 個。`,
      steps: [
        ...range(0, m - 1).map((i) => ({ say: i ? '' : '頭尾配對：', eq: `${a + i} + ${b - i} = ${s}` })),
        { say: `${m} 對：`, eq: `${Array(m).fill(s).join(' + ')} = ${ans}` },
      ],
      end: `一共 ${ans} 個。`,
    });
  },
  (rng) => {
    const d = rng.int(2, 9), ans = 45 * d;
    return Q(rng, {
      text: `咕咕雞存錢：第 1 天存 ${d} 元，之後每天都比前一天多存 ${d} 元，一共存了 9 天。她一共存了幾元？`,
      visual: `<div class="big-num sm">${d} + ${2 * d} + … + ${9 * d}</div>`,
      ans, traps: [9 * 9 * d, ans - 9 * d, 10 * d * 4, ans + d], unit: ' 元', max: 999,
      hints: [`第 9 天存 ${9 * d} 元。頭尾配對：${d} + ${8 * d} = ?`, `把 ${9 * d} 先放旁邊，剩下 8 天配成 4 對，每對 ${9 * d}。`],
      explain: `4 對每對 ${9 * d}，再加第 9 天的 ${9 * d}：一共 5 個 ${9 * d} = ${ans} 元。`,
      steps: [
        ...range(1, 4).map((i) => ({ say: i === 1 ? '第 1～8 天頭尾配對：' : '', eq: `${i * d} + ${(9 - i) * d} = ${9 * d}` })),
        { say: `再加第 9 天的 ${9 * d}，一共 5 個 ${9 * d}：`, eq: `${9 * d} × 5 = ${ans}` },
      ],
      end: `一共 ${ans} 元。`,
    });
  },
]);

const smartBack = P('smart-back', '巧算與倒推', '倒過來想', 2, [
  (rng) => {
    const x = rng.int(4, 30), a = rng.int(2, 20), r = 2 * x + a;
    return Q(rng, {
      text: `灰灰的數字魔術：「我想一個數，把它變成 2 倍，再加 ${a}，得到 ${r}。」灰灰想的數是多少？`,
      ans: x, traps: [r - a, (r + a) / 2 === Math.floor((r + a) / 2) ? (r + a) / 2 : x + 2, 2 * r + a, x + 1],
      hints: ['倒過來做：最後加了 ' + a + '，先減回去。', `${r} − ${a} = ${r - a}，這是 2 倍以後的數。`],
      explain: `${r} − ${a} = ${r - a}；${x} 的 2 倍是 ${r - a}，所以是 ${x}。`,
      steps: [
        { say: `倒回去，先減 ${a}：`, eq: `${r} − ${a} = ${r - a}` },
        { say: '哪個數的 2 倍是它？', eq: `${x} + ${x} = ${r - a}` },
      ],
      end: `想的數是 ${x}。`,
    });
  },
  (rng) => {
    const r = rng.int(3, 15), a = rng.int(1, 6), x = 2 * (r + a);
    return Q(rng, {
      text: `阿奇有一包餅乾，先吃掉一半，又吃了 ${a} 片，還剩 ${r} 片。這包餅乾原來有幾片？`,
      ans: x, traps: [2 * r + a, r + a, x + 2, 2 * (r - a) > 0 ? 2 * (r - a) : x - 2], unit: ' 片',
      hints: [`倒過來想：吃 ${a} 片之前，有幾片？`, `吃 ${a} 片之前有 ${r + a} 片，這是剩下的一半。`],
      explain: `${r} + ${a} = ${r + a}（吃掉一半後剩的），${r + a} + ${r + a} = ${x} 片。`,
      steps: [
        { say: `把吃掉的 ${a} 片放回去：`, eq: `${r} + ${a} = ${r + a}` },
        { say: '這是一半，原來是 2 倍：', eq: `${r + a} + ${r + a} = ${x}` },
      ],
      end: `原來有 ${x} 片。`,
    });
  },
  (rng) => {
    const a = rng.int(5, 30), b = rng.int(5, 30), r = rng.int(10, 60);
    const half = r + b - a;
    if (half <= 0) return smartBack.variants[2](rng);
    const x = 2 * half;
    return Q(rng, {
      text: `韓丁納市長的存錢筒：先花掉一半的錢，後來又存了 ${a} 元，再花了 ${b} 元，最後剩 ${r} 元。存錢筒原來有幾元？`,
      ans: x, traps: [2 * r + a + b, half, x + 2 * a, x + 10], unit: ' 元', max: 999,
      hints: ['從最後一步倒回去：花的要加回來，存的要拿出來。', `${r} + ${b} − ${a} = ${half}，這是花掉一半以後剩下的。`],
      explain: `${r} + ${b} = ${r + b}，− ${a} = ${half}，原來是 ${half} 的 2 倍 = ${x} 元。`,
      steps: [
        { say: `把花掉的 ${b} 元加回來：`, eq: `${r} + ${b} = ${r + b}` },
        { say: `把存進去的 ${a} 元拿出來：`, eq: `${r + b} − ${a} = ${half}` },
        { say: '這是一半，原來是 2 倍：', eq: `${half} + ${half} = ${x}` },
      ],
      end: `原來有 ${x} 元。`,
    });
  },
]);

const smartDiff = P('smart-diff', '巧算與倒推', '和差與一樣多', 3, [
  (rng) => {
    const y = rng.int(10, 40), D = rng.int(2, 20), o = y + D, S = o + y;
    return Q(rng, {
      text: `紅隊和藍隊一共撿了 ${S} 個瓶子，紅隊比藍隊多撿 ${D} 個。紅隊撿了幾個？`,
      ans: o, traps: [y, S - D, Math.floor(S / 2), o + D], unit: ' 個', max: 999,
      hints: [`如果藍隊多撿 ${D} 個，兩隊就一樣多。`, `${S} + ${D} = ${S + D}，是兩個紅隊。`],
      explain: `${S} + ${D} = ${S + D}，${o} + ${o} = ${S + D}，紅隊 ${o} 個。`,
      steps: [
        { say: '把藍隊補到和紅隊一樣：', eq: `${S} + ${D} = ${S + D}` },
        { say: '兩個一樣的數：', eq: `${o} + ${o} = ${S + D}` },
      ],
      end: `紅隊撿了 ${o} 個。`,
    });
  },
  (rng) => {
    const h = rng.int(8, 30), k = rng.int(2, 9), S = 2 * h, ans = h + k;
    return Q(rng, {
      text: `哥哥和弟弟一共有 ${S} 張貼紙。哥哥給弟弟 ${k} 張以後，兩個人就一樣多了。哥哥原來有幾張？`,
      ans, traps: [h, h - k, h + 2 * k, ans + 1], unit: ' 張',
      hints: ['給完以後兩人一樣多，每人有幾張？', `每人 ${h} 張，哥哥給出去之前多 ${k} 張。`],
      explain: `給完每人 ${S} 的一半 = ${h} 張，哥哥原來 ${h} + ${k} = ${ans} 張。`,
      steps: [
        { say: '最後一樣多，每人：', eq: `${h} + ${h} = ${S}` },
        { say: `哥哥原來還沒給出 ${k} 張：`, eq: `${h} + ${k} = ${ans}` },
      ],
      end: `哥哥原來有 ${ans} 張。`,
    });
  },
  (rng) => {
    const y = rng.int(5, 30), g = rng.int(2, 12), x = y + 2 * g;
    const [p, q] = rng.sample(NAMES, 2);
    return Q(rng, {
      text: `${p}有 ${x} 顆彈珠，${q}有 ${y} 顆。${p}要給${q}幾顆，兩個人才會一樣多？`,
      ans: g, traps: [2 * g, x - y + 1, g + 1, Math.floor((x + y) / 2)], unit: ' 顆',
      hints: [`${p}比${q}多幾顆？`, `多 ${x - y} 顆，給一半就好：給出 1 顆，${p}少 1、${q}多 1，差變少 2。`],
      explain: `差 ${x - y} 顆，每給 1 顆差少 2，給 ${g} 顆：兩人都是 ${y + g} 顆。`,
      steps: [
        { say: '相差：', eq: `${x} − ${y} = ${x - y}` },
        { say: '給一半：', eq: `${g} + ${g} = ${x - y}，給 ${g} 顆` },
        { say: '驗算：', eq: `${x} − ${g} = ${y + g}，${y} + ${g} = ${y + g}` },
      ],
      end: `給 ${g} 顆。`,
    });
  },
]);

const smartGap = P('smart-gap', '巧算與倒推', '間隔問題', 2, [
  (rng) => {
    const g = rng.int(2, 9), k = rng.int(5, 12), L = g * k;
    return Q(rng, {
      text: `冒險灣公園有一個圓形池塘，一圈是 ${L} 公尺。沿著池塘每隔 ${g} 公尺種一棵樹，繞一整圈。一共種幾棵樹？`,
      ans: k, traps: [k + 1, k - 1, L, 2 * k], unit: ' 棵',
      hints: ['繞一圈回到起點，起點那棵樹不能種兩次。', `${L} 公尺裡有幾個 ${g} 公尺？`],
      explain: `${g} × ${k} = ${L}，圍成一圈，樹和間隔一樣多：${k} 棵。`,
      steps: [
        { say: `${L} 公尺裡有幾個 ${g} 公尺？`, eq: `${g} × ${k} = ${L}` },
        { say: '圍成一圈：', eq: `${k} 個間隔 → ${k} 棵樹` },
      ],
      end: `一共 ${k} 棵。`,
    });
  },
  (rng) => {
    const g = rng.int(2, 9), k = rng.int(4, 9), L = g * k, ans = 2 * (k + 1);
    return Q(rng, {
      text: `一條 ${L} 公尺長的路，兩邊都要種花，每隔 ${g} 公尺種一棵，路的頭和尾都要種。一共種幾棵？`,
      ans, traps: [k + 1, 2 * k, ans + 2, 2 * k - 2], unit: ' 棵',
      hints: ['先算一邊要種幾棵：頭尾都種，比間隔多 1。', `一邊 ${k} 個間隔、${k + 1} 棵，兩邊再乘 2。`],
      explain: `一邊 ${k} + 1 = ${k + 1} 棵，兩邊 ${k + 1} × 2 = ${ans} 棵。`,
      steps: [
        { say: '一邊的間隔：', eq: `${g} × ${k} = ${L}，${k} 個間隔` },
        { say: '一邊頭尾都種：', eq: `${k} + 1 = ${k + 1}` },
        { say: '兩邊：', eq: `${k + 1} × 2 = ${ans}` },
      ],
      end: `一共 ${ans} 棵。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 9), t = rng.int(2, 6), ans = (n - 1) * t;
    return Q(rng, {
      text: `小礫要把一根木頭鋸成 ${n} 段，每鋸一次要 ${t} 分鐘。全部鋸完要幾分鐘？`,
      ans, traps: [n * t, ans + t, n + t, ans - t], unit: ' 分鐘',
      hints: ['鋸 1 次變成 2 段，鋸 2 次變成幾段？', `鋸成 ${n} 段，只要鋸 ${n - 1} 次。`],
      explain: `鋸 ${n} − 1 = ${n - 1} 次，${t} × ${n - 1} = ${ans} 分鐘。`,
      steps: [
        { say: '要鋸幾次：', eq: `${n} 段 → ${n - 1} 次` },
        { say: `每次 ${t} 分鐘：`, eq: `${t} × ${n - 1} = ${ans}` },
      ],
      end: `要 ${ans} 分鐘。`,
    });
  },
]);

const smartMul = P('smart-mul', '巧算與倒推', '乘法巧算', 2, [
  (rng) => {
    const a = rng.int(2, 9), [x, y] = rng.pick([[7, 3], [6, 4], [8, 2], [9, 1], [5, 5]]), ans = 10 * a;
    return Q(rng, {
      text: `${a} 個 ${x} 加上 ${a} 個 ${y}，一共是多少？用最快的方法算。`,
      visual: `<div class="big-num sm">${x} × ${a} + ${y} × ${a}</div>`,
      ans, traps: [ans + a, x * y * a, ans - a, a * x + y], max: 999,
      hints: [`把一個 ${x} 和一個 ${y} 放在一起，是多少？`, `${x} + ${y} = 10，一共有 ${a} 組。`],
      explain: `每組 ${x} + ${y} = 10，${a} 組是 10 × ${a} = ${ans}。`,
      steps: [
        { say: '兩個兩個一組：', eq: `${x} + ${y} = 10` },
        { say: `一共 ${a} 組：`, eq: `10 × ${a} = ${ans}` },
      ],
      end: `一共 ${ans}。`,
    });
  },
  (rng) => {
    const k = rng.int(11, 49), ans = 10 * k;
    return Q(rng, {
      text: `5 × ${k} × 2 = ？用最快的方法算。`,
      visual: `<div class="big-num sm">5 × ${k} × 2</div>`,
      ans, traps: [ans + 5, 5 * k, ans - 10, 2 * k + 5], max: 999,
      hints: ['乘法可以換順序。哪兩個數先乘最好算？', '5 × 2 = 10，再算 10 × ' + k + '。'],
      explain: `5 × 2 = 10，10 × ${k} = ${ans}。`,
      steps: [
        { say: '先把 5 和 2 乘起來：', eq: '5 × 2 = 10' },
        { say: '再乘：', eq: `10 × ${k} = ${ans}` },
      ],
      end: `答案是 ${ans}。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 9), ans = 99 * k;
    return Q(rng, {
      text: `${Array(k).fill(99).join(' + ')} = ？用最快的方法算。`,
      visual: `<div class="big-num sm">${k} 個 99 加起來</div>`,
      ans, traps: [100 * k, ans - 1, ans + 1, 100 * k - 10], max: 999,
      hints: ['99 很接近 100。', `每個 99 都比 100 少 1，${k} 個就少 ${k}。`],
      explain: `${k} 個 100 是 ${100 * k}，每個少 1，一共少 ${k}：${100 * k} − ${k} = ${ans}。`,
      steps: [
        { say: '先當成 100：', eq: `${k} 個 100 = ${100 * k}` },
        { say: `每個多算了 1，一共多 ${k}：`, eq: `${100 * k} − ${k} = ${ans}` },
      ],
      end: `答案是 ${ans}。`,
    });
  },
]);

const smartCage = P('smart-cage', '巧算與倒推', '假設法', 3, [
  (rng) => {
    const n = rng.int(5, 10), r = rng.int(1, n - 1), legs = 2 * (n - r) + 4 * r;
    return Q(rng, {
      text: `韓丁納市長的農場有雞和兔子，一共 ${n} 個頭、${legs} 隻腳。兔子有幾隻？`,
      ans: r, traps: [n - r, Math.floor(legs / 4), r + 1, legs - 2 * n], unit: ' 隻',
      hints: [`假設全部都是雞：${n} × 2 = ${2 * n} 隻腳。`, `多出 ${legs - 2 * n} 隻腳，每隻兔子比雞多 2 隻腳。`],
      explain: `全是雞 ${2 * n} 隻腳，多了 ${legs - 2 * n} 隻，每隻兔子多 2 隻：兔子 ${r} 隻。`,
      steps: [
        { say: '假設全部都是雞：', eq: `${n} × 2 = ${2 * n}` },
        { say: '多出來的腳：', eq: `${legs} − ${2 * n} = ${legs - 2 * n}` },
        { say: '每隻兔子多 2 隻腳：', eq: `2 × ${r} = ${legs - 2 * n}，兔子 ${r} 隻` },
        { say: '驗算：', eq: `${n - r} × 2 + ${r} × 4 = ${legs}` },
      ],
      end: `兔子有 ${r} 隻。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 12), t = rng.int(1, n - 1), w = 2 * (n - t) + 3 * t;
    return Q(rng, {
      text: `公園裡有腳踏車和三輪車，一共 ${n} 輛、${w} 個輪子。三輪車有幾輛？`,
      ans: t, traps: [n - t, Math.floor(w / 3), t + 1, t - 1 || t + 2], unit: ' 輛',
      hints: [`假設全部都是腳踏車：${n} × 2 = ${2 * n} 個輪子。`, `多出 ${w - 2 * n} 個輪子，每輛三輪車多 1 個。`],
      explain: `全是腳踏車 ${2 * n} 個輪子，多 ${w - 2 * n} 個，每輛三輪車多 1 個：三輪車 ${t} 輛。`,
      steps: [
        { say: '假設全部都是腳踏車：', eq: `${n} × 2 = ${2 * n}` },
        { say: '多出來的輪子：', eq: `${w} − ${2 * n} = ${w - 2 * n}` },
        { say: '每輛三輪車多 1 個輪子：', eq: `三輪車 ${t} 輛` },
      ],
      end: `三輪車有 ${t} 輛。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 12), f = rng.int(1, n - 1), M = 2 * (n - f) + 5 * f;
    return Q(rng, {
      text: `天天的錢包裡只有 2 元和 5 元的硬幣，一共 ${n} 枚、${M} 元。5 元硬幣有幾枚？`,
      ans: f, traps: [n - f, Math.floor(M / 5), f + 1, M - 2 * n], unit: ' 枚',
      hints: [`假設全部都是 2 元：${n} × 2 = ${2 * n} 元。`, `多出 ${M - 2 * n} 元，每枚 5 元比 2 元多 3 元。`],
      explain: `全是 2 元：${2 * n} 元，多了 ${M - 2 * n} 元，3 × ${f} = ${M - 2 * n}，5 元有 ${f} 枚。`,
      steps: [
        { say: '假設全部都是 2 元：', eq: `${n} × 2 = ${2 * n}` },
        { say: '多出來的錢：', eq: `${M} − ${2 * n} = ${M - 2 * n}` },
        { say: '每枚 5 元多 3 元：', eq: `3 × ${f} = ${M - 2 * n}，5 元 ${f} 枚` },
        { say: '驗算：', eq: `${n - f} × 2 + ${f} × 5 = ${M}` },
      ],
      end: `5 元硬幣有 ${f} 枚。`,
    });
  },
]);

export default [
  patSeq, patTable, patFib, patGrow, patBus, patCal,
  logLiar, logOrder, logGrid, logGuess, logScale, logAge,
  geoRect, geoTri, geoPerim, geoCube, geoFold, geoDice,
  cntHand, cntCoin, cntNum, cntPath, cntOutfit, cntPages,
  smartSum, smartBack, smartDiff, smartGap, smartMul, smartCage,
];
// 沒用到的匯入保留給之後的題目
void $$;
