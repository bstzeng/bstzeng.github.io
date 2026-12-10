// 資優數學專區・二年級（第 31～50 題）：每題三種變化，出題時隨機挑一種
import { Q, mkP, htab, lightCells, sum, range, NAMES, animSteps, sfx, sudoku, orderQ, perms } from './gkit.js';
import { shp } from './art.js';

const P = mkP(2);

// ======================= 找規律 =======================
const pat99 = P('pat-99', '找規律', '九九表的規律', 2, [
  (rng) => {
    const a = rng.int(3, 9), b = rng.int(3, 9), prev = a * (b - 1), ans = a * b;
    return Q(rng, {
      text: `萊德背九九乘法表：${a} × ${b - 1} = ${prev}。不用從頭背，${a} × ${b} 是多少？`,
      visual: `<div class="big-num sm">${a} × ${b - 1} = ${prev}<br>${a} × ${b} = ？</div>`,
      ans, traps: [prev + b, prev + 1, ans + a, prev + 10], max: 99,
      hints: [`${a} × ${b} 比 ${a} × ${b - 1} 多 1 個 ${a}。`, `${prev} + ${a} = ?`],
      explain: `多 1 個 ${a}：${prev} + ${a} = ${ans}。`,
      steps: [{ say: `多 1 個 ${a}：`, eq: `${a} × ${b} = ${a} × ${b - 1} + ${a}` }, { say: '算算看：', eq: `${prev} + ${a} = ${ans}` }],
      end: `${a} × ${b} = ${ans}。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 9), ans = 9;
    const p = 9 * k;
    return Q(rng, {
      text: `九的乘法有一個祕密：9 × 2 = 18，1 + 8 = 9；9 × 3 = 27，2 + 7 = 9。那麼 9 × ${k} = ${p}，十位數字和個位數字加起來是多少？`,
      ans, traps: [p, 8, 10, Math.floor(p / 10)],
      hints: [`${p} 的十位是 ${Math.floor(p / 10)}，個位是 ${p % 10}。`, `${Math.floor(p / 10)} + ${p % 10} = ?`],
      explain: `${Math.floor(p / 10)} + ${p % 10} = 9。9 的乘法（到 9 × 10 以前）兩個數字加起來都是 9！`,
      steps: range(2, 9).map((i) => ({ say: i === 2 ? '把 9 的乘法都看一遍：' : '', eq: `9 × ${i} = ${9 * i}，${Math.floor((9 * i) / 10)} + ${(9 * i) % 10} = 9` })).filter((_, i) => i < 4 || i + 2 === k),
      end: '加起來是 9。',
    });
  },
  (rng) => {
    const N = rng.int(20, 60), list = range(1, N).filter((x) => x % 6 === 0), ans = list.length;
    return Q(rng, {
      text: `從 1 到 ${N}，有哪些數同時在 2 的乘法表答案和 3 的乘法表答案裡（像 6）？一共有幾個？（乘法可以超過九九表，例如 2 × 12 = 24、3 × 8 = 24）`,
      ans, traps: [ans + 1, ans - 1 || ans + 2, Math.floor(N / 2), Math.floor(N / 3)], unit: ' 個',
      hints: ['先寫 3 的倍數：3、6、9、12……再挑出雙數。', '是雙數的 3 的倍數：6、12、18……每次加 6。'],
      explain: `${list.join('、')}，一共 ${ans} 個。`,
      steps: [{ say: '3 的倍數裡的雙數：', eq: list.join('、') }, { say: '每次加 6，數一數：', eq: `${ans} 個` }],
      end: `一共 ${ans} 個。`,
    });
  },
]);

const mpyr = (rows) => `<div class="pyr">${rows.map((row, r) => `<div class="prow">${row.map((v, i) => `<span class="pc" data-r="${r}" data-i="${i}">${v ?? '？'}</span>`).join('')}</div>`).join('')}</div>`;
const patMpyr = P('pat-mpyr', '找規律', '乘法金字塔', 3, [
  (rng) => {
    const a = rng.int(1, 3), b = rng.int(2, 3), c = rng.int(1, 3), m1 = a * b, m2 = b * c, top = m1 * m2;
    return Q(rng, {
      text: `乘法金字塔：每一塊上的數，都等於下面兩塊「乘起來」。最上面是多少？`,
      visual: mpyr([[null], [null, null], [a, b, c]]),
      ans: top, traps: [m1 + m2, a + b + c, top + 1, a * b * c], max: 99,
      hints: ['先算中間那一層。', `中間是 ${a} × ${b} = ${m1} 和 ${b} × ${c} = ${m2}。`],
      explain: `中間 ${m1} 和 ${m2}，最上面 ${m1} × ${m2} = ${top}。`,
      fig: mpyr([[top], [m1, m2], [a, b, c]]),
      steps: [{ say: '中間左邊：', eq: `${a} × ${b} = ${m1}` }, { say: '中間右邊：', eq: `${b} × ${c} = ${m2}` }, { say: '最上面：', eq: `${m1} × ${m2} = ${top}` }],
      end: `最上面是 ${top}。`,
    });
  },
  (rng) => {
    const a = rng.int(1, 3), b = rng.int(2, 3), c = rng.int(1, 3), top = a * b * b * c;
    return Q(rng, {
      text: `乘法金字塔：每一塊都等於下面兩塊乘起來。最下面左邊是 ${a}、右邊是 ${c}，最上面是 ${top}。最下面中間是多少？`,
      visual: mpyr([[top], [null, null], [a, null, c]]),
      ans: b, traps: [b + 1, b * b, top / (a * c) === b * b ? b * b + 1 : top / (a * c), b - 1 || 5],
      hints: ['試試看：中間是 1、2、3 時，最上面各是多少？', `中間的數往上會乘到兩次。`],
      explain: `中間是 ${b}：${a} × ${b} = ${a * b}，${b} × ${c} = ${b * c}，${a * b} × ${b * c} = ${top}。`,
      fig: mpyr([[top], [a * b, b * c], [a, b, c]]),
      steps: range(1, 3).map((x) => ({ say: x === 1 ? '中間一個一個試：' : '', eq: `中間 ${x}：${a * x} × ${x * c} = ${a * x * x * c} ${x === b ? '✓' : '✗'}` })),
      end: `中間是 ${b}。`,
    });
  },
  (rng) => {
    const a = rng.int(1, 4), b = rng.int(1, 4), c = rng.int(1, 4), m1 = a + b, m2 = b + c, top = m1 * m2;
    return Q(rng, {
      text: `特別的金字塔：中間那一層是下面兩塊「加起來」，最上面是中間兩塊「乘起來」。最上面是多少？`,
      visual: mpyr([[null], [null, null], [a, b, c]]),
      ans: top, traps: [m1 + m2, top + m1, a * b * c, top - 1], max: 99,
      hints: ['中間一層用加的。', `中間是 ${m1} 和 ${m2}，最上面用乘的。`],
      explain: `${a} + ${b} = ${m1}，${b} + ${c} = ${m2}，${m1} × ${m2} = ${top}。`,
      fig: mpyr([[top], [m1, m2], [a, b, c]]),
      steps: [{ say: '中間（加）：', eq: `${a} + ${b} = ${m1}，${b} + ${c} = ${m2}` }, { say: '最上面（乘）：', eq: `${m1} × ${m2} = ${top}` }],
      end: `最上面是 ${top}。`,
    });
  },
]);

function machineQ(rng, { f, desc, pick, story }) {
  const xs = rng.sample(pick, 3), [x1, x2, x] = xs, ans = f(x);
  return Q(rng, {
    text: `${story}放進 ${x1} 會變出 ${f(x1)}，放進 ${x2} 會變出 ${f(x2)}。放進 ${x} 會變出多少？`,
    visual: `<div class="eqrows big"><div>${x1} → ${f(x1)}</div><div>${x2} → ${f(x2)}</div><div>${x} → ？</div></div>`,
    ans, traps: [ans + 1, ans - 1, x + (f(x1) - x1), 2 * x], max: 99,
    hints: [`${x1} 怎麼變成 ${f(x1)}？試試加、乘。`, `機器的規則是：${desc}。`],
    explain: `規則是${desc}：${x} → ${ans}。`,
    steps: [{ say: '檢查規則：', eq: `${x1} → ${f(x1)}，${x2} → ${f(x2)}` }, { say: `規則：${desc}`, eq: `${x} → ${ans}` }],
    end: `會變出 ${ans}。`,
  });
}
const patMachine = P('pat-machine', '找規律', '數字變變機', 2, [
  (rng) => machineQ(rng, { f: (x) => x * 3, desc: '乘 3', pick: range(2, 9), story: '小礫的數字變變機：' }),
  (rng) => machineQ(rng, { f: (x) => 2 * x + 1, desc: '乘 2 再加 1', pick: range(2, 12), story: '天天的數字變變機：' }),
  (rng) => machineQ(rng, { f: (x) => x * x, desc: '自己乘自己', pick: range(2, 9), story: '灰灰的數字變變機：' }),
]);

const patMoney = P('pat-money', '找規律', '存錢的規律', 2, [
  (rng) => {
    const a = rng.int(5, 30), d = rng.pick([5, 10]), n = rng.int(4, 9), ans = a + d * n;
    return Q(rng, {
      text: `毛毛的撲滿裡本來有 ${a} 元，之後每天存 ${d} 元。存了 ${n} 天以後，撲滿裡有幾元？`,
      ans, traps: [a + d * (n - 1), d * n, ans + d, a + n], unit: ' 元', max: 999,
      hints: [`${n} 天一共存了幾元？`, `${d} × ${n} = ${d * n}，再加上本來的 ${a} 元。`],
      explain: `${d} × ${n} = ${d * n}，${a} + ${d * n} = ${ans} 元。`,
      steps: [{ say: '存進去的：', eq: `${d} × ${n} = ${d * n}` }, { say: '加上本來的：', eq: `${a} + ${d * n} = ${ans}` }],
      end: `有 ${ans} 元。`,
    });
  },
  (rng) => {
    const a = rng.int(5, 30), d = rng.pick([5, 10]), n = rng.int(4, 9), T = a + d * n;
    return Q(rng, {
      text: `天天的撲滿裡本來有 ${a} 元，之後每天存 ${d} 元。存到第幾天，撲滿裡剛好有 ${T} 元？`,
      ans: n, traps: [n + 1, n - 1, Math.round(T / d), n + 2], unit: ' 天',
      hints: [`還要再存幾元？`, `${T} − ${a} = ${T - a}，每天存 ${d} 元。`],
      explain: `${T} − ${a} = ${T - a}，${d} × ${n} = ${T - a}，第 ${n} 天。`,
      steps: [{ say: '還要存：', eq: `${T} − ${a} = ${T - a}` }, { say: `幾個 ${d}？`, eq: `${d} × ${n} = ${T - a}` }],
      end: `第 ${n} 天。`,
    });
  },
  (rng) => {
    const d1 = rng.pick([5, 6, 7, 8, 9]), d2 = rng.int(1, d1 - 2), n = rng.int(3, 8), a = rng.int(0, 20), b = a + (d1 - d2) * n;
    const [p, q] = rng.sample(NAMES, 2);
    return Q(rng, {
      text: `${p}有 ${a} 元，每天存 ${d1} 元；${q}有 ${b} 元，每天存 ${d2} 元。幾天以後，兩個的錢會一樣多？`,
      ans: n, traps: [n + 1, n - 1, Math.floor((b - a) / d1) || n + 2, n * 2], unit: ' 天',
      hints: [`一開始${q}比${p}多幾元？`, `多 ${b - a} 元，每天${p}追上 ${d1} − ${d2} = ${d1 - d2} 元。`],
      explain: `差 ${b - a} 元，每天追 ${d1 - d2} 元，${d1 - d2} × ${n} = ${b - a}，${n} 天。`,
      steps: [
        { say: '一開始相差：', eq: `${b} − ${a} = ${b - a}` },
        { say: '每天追上：', eq: `${d1} − ${d2} = ${d1 - d2}` },
        { say: '幾天追完？', eq: `${d1 - d2} × ${n} = ${b - a}` },
        { say: '驗算：', eq: `${a} + ${d1 * n} = ${a + d1 * n}，${b} + ${d2 * n} = ${b + d2 * n}` },
      ],
      end: `${n} 天以後。`,
    });
  },
]);

// ======================= 邏輯推理 =======================
const SHAPE4 = ['●', '▲', '■', '★'];
function sudoku2(rng, { label, ask }) {
  const z = sudoku(rng, { size: 4, givens: rng.int(5, 6), naked: false });
  const L = label;
  const sol = z.sol, P0 = z.puzzle;
  const empties = [];
  P0.forEach((row, r) => row.forEach((v, c) => { if (!v) empties.push([r, c]); }));
  const cells = (marks) => P0.map((row, r) => row.map((v, c) => (v ? L(v) : marks.find(([a, b]) => a === r && b === c)?.[2] ?? '')));
  const fillAnim = async (S, vis) => {
    const fig = S.html(vis, 'gfig');
    await S.say('先填只有一種可能的格子，再一格一格填：');
    // 依「看得到的數字最多」的順序填，像人在解題
    const G = P0.map((r) => [...r]);
    const seen = (r, c) => { const s = new Set(); for (let k = 0; k < 4; k++) { if (G[r][k]) s.add(G[r][k]); if (G[k][c]) s.add(G[k][c]); } const br = r - (r % 2), bc = c - (c % 2); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (G[br + i][bc + j]) s.add(G[br + i][bc + j]); return s.size; };
    const left = [...empties];
    while (left.length) {
      left.sort((x, y) => seen(...y) - seen(...x));
      const [r, c] = left.shift();
      G[r][c] = sol[r][c];
      await lightCells(S, fig, [[r, c, L(sol[r][c])]], 420);
    }
  };
  return { z, L, sol, P0, cells, fillAnim, empties, ask };
}
const logSudoku4 = P('log-sudoku4', '邏輯推理', '數獨挑戰', 3, [
  (rng) => {
    const s = sudoku2(rng, { label: (v) => v }), [r, c] = s.z.ask, ans = s.sol[r][c];
    const vis = htab(s.cells([[r, c, '？']]), [], 'sdk');
    return Q(rng, {
      text: '4 × 4 數獨：每一橫排、每一直行、每個粗框的 2 × 2 小方塊裡，1、2、3、4 都剛好各一個。？ 的地方是多少？',
      visual: vis,
      ans: String(ans), wrongs: ['1', '2', '3', '4'],
      hints: ['先找「只差一個數」的橫排、直行或小方塊，把它填滿。', '填好的數字可以幫你找到下一格，一格一格推。'],
      explain: `一格一格推下去，？ 是 ${ans}。`,
      anim: async (S) => { await s.fillAnim(S, vis); await S.say(`？ 是 ${ans}。`); },
    });
  },
  (rng) => {
    const s = sudoku2(rng, { label: (v) => SHAPE4[v - 1] }), [r, c] = s.z.ask, ans = SHAPE4[s.sol[r][c] - 1];
    const vis = htab(s.cells([[r, c, '？']]), [], 'sdk');
    return Q(rng, {
      text: '圖形數獨：每一橫排、每一直行、每個粗框的 2 × 2 小方塊裡，●、▲、■、★ 都剛好各一個。？ 的地方是哪一個圖形？',
      visual: vis,
      ans, wrongs: SHAPE4,
      hints: ['先找「只差一個圖形」的橫排、直行或小方塊。', '填好的圖形可以幫你找到下一格。'],
      explain: `一格一格推下去，？ 是 ${ans}。`,
      anim: async (S) => { await s.fillAnim(S, vis); await S.say(`？ 是 ${ans}。`); },
    });
  },
  (rng) => {
    const s = sudoku2(rng, { label: (v) => v });
    const pick = rng.sample(s.empties, 2), [a, b] = pick, ans = s.sol[a[0]][a[1]] + s.sol[b[0]][b[1]];
    const vis = htab(s.cells([[a[0], a[1], '□'], [b[0], b[1], '△']]), [], 'sdk');
    return Q(rng, {
      text: '4 × 4 數獨：每一橫排、每一直行、每個粗框的 2 × 2 小方塊裡，1、2、3、4 都剛好各一個。□ 和 △ 兩格的數加起來是多少？',
      visual: vis,
      ans, traps: [ans + 1, ans - 1, ans + 2, ans - 2],
      hints: ['先把數獨解出來，再找 □ 和 △。', '先找「只差一個數」的橫排、直行或小方塊。'],
      explain: `□ 是 ${s.sol[a[0]][a[1]]}，△ 是 ${s.sol[b[0]][b[1]]}，加起來 ${ans}。`,
      anim: async (S) => { await s.fillAnim(S, vis); await animSteps(S, [{ say: '找到 □ 和 △：', eq: `${s.sol[a[0]][a[1]]} + ${s.sol[b[0]][b[1]]} = ${ans}` }], `加起來是 ${ans}。`); },
    });
  },
]);

const COLORS = ['紅', '藍', '黃', '綠', '白'];
const logPigeon = P('log-pigeon', '邏輯推理', '保證拿到', 3, [
  (rng) => {
    const k = rng.int(2, 4), cs = rng.sample(COLORS, k), cnt = cs.map(() => rng.int(3, 9)), ans = k + 1;
    return Q(rng, {
      text: `抽屜裡有 ${cs.map((c, i) => `${cnt[i]} 隻${c}襪子`).join('、')}。閉著眼睛拿，最少要拿幾隻，才能「保證」有 2 隻同顏色？`,
      ans, traps: [k, 2, ans + 1, Math.max(...cnt) + 1], unit: ' 隻',
      hints: ['想想最倒楣的情況：每次拿到的顏色都不一樣。', `只有 ${k} 種顏色，最倒楣先拿到 ${k} 隻都不同色。`],
      explain: `最倒楣：前 ${k} 隻都不同色，第 ${ans} 隻一定和其中一隻同色。`,
      steps: [{ say: '最倒楣的情況：', eq: `${cs.join('、')}各 1 隻（${k} 隻）` }, { say: '再拿 1 隻：', eq: `一定和前面某一隻同色，${k} + 1 = ${ans}` }],
      end: `最少拿 ${ans} 隻。`,
    });
  },
  (rng) => {
    const r = rng.int(3, 8), b = rng.int(3, 8), y = rng.int(0, 5), ans = b + y + 2;
    return Q(rng, {
      text: `袋子裡有 ${r} 顆紅球、${b} 顆藍球${y ? `、${y} 顆黃球` : ''}。閉著眼睛摸，最少要摸幾顆，才能「保證」摸到 2 顆紅球？`,
      ans, traps: [2, r + 2, ans - 1, b + y + 1 === ans - 1 ? ans + 1 : b + y + 1], unit: ' 顆',
      hints: ['最倒楣的情況：先把不是紅色的全部摸光了。', `不是紅色的有 ${b + y} 顆，摸光以後再摸 2 顆。`],
      explain: `最倒楣先摸到 ${b + y} 顆不是紅的，再摸 2 顆一定是紅的：${b + y} + 2 = ${ans} 顆。`,
      steps: [{ say: '最倒楣：先摸光不是紅的：', eq: `${b}${y ? ` + ${y}` : ''} = ${b + y}` }, { say: '再摸 2 顆紅的：', eq: `${b + y} + 2 = ${ans}` }],
      end: `最少 ${ans} 顆。`,
    });
  },
  (rng) => {
    const cs = rng.sample(COLORS, 3), cnt = cs.map(() => rng.int(2, 8)), mn = Math.min(...cnt), ans = sum(cnt) - mn + 1;
    return Q(rng, {
      text: `盒子裡有 ${cs.map((c, i) => `${cnt[i]} 枝${c}色筆`).join('、')}。閉著眼睛拿，最少要拿幾枝，才能「保證」三種顏色都拿到？`,
      ans, traps: [3, sum(cnt), ans - 1, Math.max(...cnt) + 2], unit: ' 枝',
      hints: ['最倒楣的情況：先把兩種最多的顏色都拿光了。', `最少的顏色有 ${mn} 枝，另外兩種一共 ${sum(cnt) - mn} 枝。`],
      explain: `最倒楣先拿光兩種較多的顏色 ${sum(cnt) - mn} 枝，再拿 1 枝就是第三種：${sum(cnt) - mn} + 1 = ${ans}。`,
      steps: [{ say: '最倒楣：先拿光最多的兩種：', eq: `${sum(cnt)} − ${mn} = ${sum(cnt) - mn}` }, { say: '再拿 1 枝：', eq: `${sum(cnt) - mn} + 1 = ${ans}` }],
      end: `最少 ${ans} 枝。`,
    });
  },
]);

const logScore = P('log-score', '邏輯推理', '比賽積分', 3, [
  (rng) => {
    const n = rng.int(4, 9), w = rng.int(1, n - 1), S = 3 * w + (n - w);
    return Q(rng, {
      text: `足球比賽：贏一場得 3 分，平手得 1 分，輸了 0 分。紅隊比了 ${n} 場，一場都沒輸，一共得 ${S} 分。紅隊贏了幾場？`,
      ans: w, traps: [n - w, Math.floor(S / 3), w + 1, S - n], unit: ' 場',
      hints: [`假設 ${n} 場全部平手，會得幾分？`, `全部平手 ${n} 分，多出 ${S - n} 分；每贏一場比平手多 2 分。`],
      explain: `全平手 ${n} 分，多 ${S - n} 分，2 × ${w} = ${S - n}，贏 ${w} 場。`,
      steps: [{ say: '假設全部平手：', eq: `${n} × 1 = ${n}` }, { say: '多出來的分數：', eq: `${S} − ${n} = ${S - n}` }, { say: '每贏一場多 2 分：', eq: `2 × ${w} = ${S - n}，贏 ${w} 場` }],
      end: `贏了 ${w} 場。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 4), teams = ['紅隊', '藍隊', '黃隊', '綠隊'].slice(0, n), games = (n * (n - 1)) / 2, total = 2 * games;
    let pts;
    for (;;) {
      pts = Array(n).fill(0);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const r = rng.int(0, 2); if (r === 0) pts[i] += 2; else if (r === 1) pts[j] += 2; else { pts[i]++; pts[j]++; } }
      if (pts[n - 1] > 0) break;
    }
    const ans = pts[n - 1];
    return Q(rng, {
      text: `${teams.join('、')}比賽，每兩隊都比一場。贏一場得 2 分，平手各得 1 分，輸了 0 分。${teams.slice(0, -1).map((t, i) => `${t}得 ${pts[i]} 分`).join('，')}。${teams[n - 1]}得幾分？`,
      ans, traps: [ans + 1, ans + 2, ans - 1 >= 0 ? ans - 1 : 5, total], unit: ' 分',
      hints: ['每一場比賽，兩隊加起來一定得幾分？', `每場一共 2 分，一共比 ${games} 場。`],
      explain: `一共 ${games} 場、每場 2 分，全部 ${total} 分；${total} − ${pts.slice(0, -1).join(' − ')} = ${ans}。`,
      steps: [{ say: '一共比幾場：', eq: `${games} 場` }, { say: '每場 2 分，全部的分數：', eq: `2 × ${games} = ${total}` }, { say: `扣掉其他隊：`, eq: `${total} − ${pts.slice(0, -1).join(' − ')} = ${ans}` }],
      end: `${teams[n - 1]}得 ${ans} 分。`,
    });
  },
  (rng) => {
    const n = 10, right = rng.int(4, 9), S = 5 * right;
    return Q(rng, {
      text: `問答比賽有 ${n} 題，答對一題得 5 分，答錯不扣分。阿奇得了 ${S} 分，他答錯了幾題？`,
      ans: n - right, traps: [right, n - right + 1, S / 5 - 1 === n - right ? n - right + 2 : S / 5 - 1, 5], unit: ' 題',
      hints: [`${S} 分是答對幾題？`, `5 × ${right} = ${S}。`],
      explain: `5 × ${right} = ${S}，答對 ${right} 題，答錯 ${n} − ${right} = ${n - right} 題。`,
      steps: [{ say: '答對幾題？', eq: `5 × ${right} = ${S}` }, { say: '答錯的：', eq: `${n} − ${right} = ${n - right}` }],
      end: `答錯 ${n - right} 題。`,
    });
  },
]);

const logSeat5 = P('log-seat5', '邏輯推理', '五個位置', 3, [
  (rng) => orderQ(rng, {
    n: 5, items: NAMES, story: (x) => `${x}坐在電影院同一排的 5 個位子（從左邊數）。`,
    before: (a, b) => `${a}坐在${b}的左邊`, next: (a, b) => `${a}坐在${b}的右邊隔壁`, isnt: (a, k) => `${a}不坐左邊數來第 ${k + 1} 個`, gap: (a, b) => `${a}和${b}中間剛好隔 1 個人`,
    ask: (k) => `左邊數來第 ${k + 1} 個是誰？`, label: (i) => `左邊第 ${i + 1} 個：`,
  }),
  (rng) => orderQ(rng, {
    n: 5, items: NAMES, story: (x) => `${x}住在一棟 5 層樓的公寓，每層住一個。`,
    before: (a, b) => `${a}住得比${b}低`, next: (a, b) => `${a}住在${b}的樓上一層`, isnt: (a, k) => `${a}不住 ${k + 1} 樓`, gap: (a, b) => `${a}和${b}中間隔了一層樓`,
    ask: (k) => `誰住在 ${k + 1} 樓？`, label: (i) => `${i + 1} 樓：`,
  }),
  (rng) => orderQ(rng, {
    n: 5, items: ['消防車', '警車', '挖土機', '直升機', '氣墊船', '吉普車'], story: (x) => `停車場一排有 5 個車位，停著${x}（從左邊數）。`,
    before: (a, b) => `${a}停在${b}的左邊`, next: (a, b) => `${a}停在${b}的右邊隔壁`, isnt: (a, k) => `${a}不在左邊數來第 ${k + 1} 格`, gap: (a, b) => `${a}和${b}中間隔了 1 格`,
    ask: (k) => `左邊數來第 ${k + 1} 格停的是什麼？`, label: (i) => `左邊第 ${i + 1} 格：`,
  }),
]);

// ======================= 圖形與空間 =======================
// 正方體展開圖：把格子「折起來」，算出每一格會變成正方體的哪一面
const NETS = [
  [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]],
  [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 3]],
  [[0, 2], [1, 0], [1, 1], [1, 2], [1, 3], [2, 0]],
  [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 3]],
  [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [2, 3]],
];
function foldNet(net) {
  const neg = (v) => v.map((x) => -x || 0);
  const key = (r, c) => `${r},${c}`, has = new Set(net.map(([r, c]) => key(r, c)));
  const face = {}, start = net[0];
  const st = [[start, { b: [0, 0, -1], n: [0, 1, 0], e: [1, 0, 0] }]];
  face[key(...start)] = [0, 0, -1];
  while (st.length) {
    const [[r, c], o] = st.pop();
    const moves = [[0, 1, (x) => ({ b: x.e, e: neg(x.b), n: x.n })], [0, -1, (x) => ({ b: neg(x.e), e: x.b, n: x.n })], [-1, 0, (x) => ({ b: x.n, n: neg(x.b), e: x.e })], [1, 0, (x) => ({ b: neg(x.n), n: x.b, e: x.e })]];
    for (const [dr, dc, f] of moves) {
      const k = key(r + dr, c + dc);
      if (has.has(k) && !face[k]) { const no = f(o); face[k] = no.b; st.push([[r + dr, c + dc], no]); }
    }
  }
  const vecs = net.map(([r, c]) => face[key(r, c)].join());
  const opp = net.map(([r, c]) => net.findIndex(([r2, c2]) => face[key(r2, c2)].join() === neg(face[key(r, c)]).join()));
  return { ok: new Set(vecs).size === 6, opp };
}
function netView(rng) {
  let net = rng.pick(NETS);
  if (rng.chance(0.5)) net = net.map(([r, c]) => [c, r]);
  const R = Math.max(...net.map((x) => x[0])) + 1, C = Math.max(...net.map((x) => x[1])) + 1;
  const { opp } = foldNet(net);
  const grid = (labels) => Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => { const i = net.findIndex(([a, b]) => a === r && b === c); return i < 0 ? null : labels[i]; }));
  return { net, opp, grid };
}
const geoNet = P('geo-net', '圖形與空間', '正方體展開圖', 3, [
  (rng) => {
    const v = netView(rng), labels = rng.shuffle(range(1, 6)), i = rng.int(0, 5), ans = labels[v.opp[i]];
    return Q(rng, {
      text: `把這張展開圖沿著格線折成一個正方體。寫著 ${labels[i]} 的那一面，對面是幾？`,
      visual: htab(v.grid(labels), [], 'net'),
      ans: String(ans), wrongs: labels.filter((x) => x !== labels[i]).map(String),
      hints: ['展開圖上，隔一格在同一直線上的兩格，折起來會是對面。', `貼在 ${labels[i]} 旁邊的格子，折起來都是它的鄰居，不會是對面。`],
      explain: `${labels[i]} 和 ${ans} 中間隔了一格（或像階梯一樣錯開），折起來是對面。`,
      fig: htab(v.grid(labels), [v.net[i], v.net[v.opp[i]]], 'net'),
      steps: [{ say: '旁邊的格子都是鄰居：', eq: `${labels[i]} 的鄰居不是對面` }, { say: '剩下的那一格是對面：', eq: `${labels[i]} 的對面是 ${ans}` }],
      end: `對面是 ${ans}。`,
    });
  },
  (rng) => {
    const v = netView(rng), labels = Array(6).fill(0);
    const vals = rng.shuffle([1, 2, 3]);
    let k = 0;
    for (let i = 0; i < 6; i++) if (!labels[i]) { labels[i] = vals[k]; labels[v.opp[i]] = 7 - vals[k]; k++; }
    const h = rng.int(0, 5), ans = labels[h];
    const shown = labels.map((x, i) => (i === h ? '？' : x));
    return Q(rng, {
      text: `這是一顆骰子的展開圖，骰子相對的兩面加起來都是 7。？ 那一面是幾點？`,
      visual: htab(v.grid(shown), [], 'net'),
      ans: String(ans), wrongs: range(1, 6).filter((x) => x !== ans).map(String),
      hints: ['先找出 ？ 折起來以後的對面是哪一格。', `？ 的對面是 ${labels[v.opp[h]]}。`],
      explain: `？ 的對面是 ${labels[v.opp[h]]}，7 − ${labels[v.opp[h]]} = ${ans}。`,
      fig: htab(v.grid(labels), [v.net[h], v.net[v.opp[h]]], 'net'),
      steps: [{ say: '找到對面：', eq: `${labels[v.opp[h]]}` }, { say: '對面加起來是 7：', eq: `7 − ${labels[v.opp[h]]} = ${ans}` }],
      end: `是 ${ans} 點。`,
    });
  },
  (rng) => {
    const v = netView(rng), labels = rng.shuffle(['紅', '藍', '黃', '綠', '白', '黑']), i = rng.int(0, 5), ans = labels[v.opp[i]];
    return Q(rng, {
      text: `把這張展開圖折成一個正方體，每一面塗了不同的顏色。${labels[i]}色那一面的對面是什麼顏色？`,
      visual: htab(v.grid(labels), [], 'net'),
      ans: `${ans}色`, wrongs: labels.filter((x) => x !== labels[i]).map((x) => `${x}色`),
      hints: ['和它貼在一起的格子，折起來都是鄰居。', '在同一直線上隔一格的兩格，折起來是對面。'],
      explain: `${labels[i]}色和${ans}色折起來在相對的兩面。`,
      fig: htab(v.grid(labels), [v.net[i], v.net[v.opp[i]]], 'net'),
      steps: [{ say: '鄰居不會是對面，剩下的是：', eq: `${labels[i]} ↔ ${ans}` }],
      end: `對面是${ans}色。`,
    });
  },
]);

const rectSVG = `<svg class="shp" viewBox="0 0 60 40" width="51" height="34"><rect x="3" y="6" width="54" height="28" fill="#ab47bc" stroke="rgba(0,0,0,.35)" stroke-width="1.6"/></svg>`;
const AX = [['正方形', 4, shp('square', 34)], ['長方形', 2, rectSVG], ['正三角形（三邊一樣長）', 3, shp('triangle', 34)], ['愛心', 1, shp('heart', 34)], ['五角星', 5, shp('star', 34)]];
const geoAxis = P('geo-axis', '圖形與空間', '對稱軸', 2, [
  (rng) => {
    const [name, n, svg] = rng.pick(AX);
    return Q(rng, {
      text: `${name}有幾條對稱軸？（沿著對稱軸對折，兩邊會完全疊在一起）`,
      visual: `<div class="big-num">${svg}</div>`,
      ans: n, traps: [n + 1, n - 1 || n + 2, n * 2, 0], unit: ' 條',
      hints: ['試試看直的折、橫的折、斜的折。', name === '長方形' ? '長方形斜的折，兩邊不會疊在一起喔！' : '每一種折法都試試看，數數看有幾種會完全疊在一起。'],
      explain: `${name}有 ${n} 條對稱軸。`,
      steps: [{ say: '一種一種折：', eq: `${name}：${n} 條` }],
      end: `${n} 條。`,
    });
  },
  (rng) => {
    const four = rng.sample(AX, 4), best = four.reduce((a, b) => (b[1] > a[1] ? b : a));
    return Q(rng, {
      text: `下面這些圖形，哪一個的對稱軸最多？`,
      visual: `<div class="big-num">${four.map((x) => x[2]).join(' ')}</div>`,
      ans: best[0], wrongs: four.map((x) => x[0]),
      hints: ['一個一個數對稱軸的條數。', `${four[0][0]}有 ${four[0][1]} 條。`],
      explain: `${four.map((x) => `${x[0]} ${x[1]} 條`).join('、')}，最多的是${best[0]}。`,
      steps: four.map((x, i) => ({ say: i ? '' : '一個一個數：', eq: `${x[0]}：${x[1]} 條` })),
      end: `是${best[0]}。`,
    });
  },
  (rng) => {
    const both = ['H', 'I', 'X'], lr = ['A', 'M', 'T', 'U', 'V', 'W', 'Y'], ud = ['B', 'C', 'D', 'E', 'K'];
    const ans = rng.pick(both), w = [...rng.sample(lr, 2), rng.pick(ud)];
    return Q(rng, {
      text: `哪一個英文字母「左右對折」和「上下對折」都會完全疊在一起？`,
      visual: `<div class="big-num">${rng.shuffle([ans, ...w]).join('　')}</div>`,
      ans, wrongs: w,
      hints: ['先找左右對稱的，再看上下是不是也對稱。', `${w[0]} 左右對稱，但是上下不對稱。`],
      explain: `${ans} 左右、上下都對稱；${w.slice(0, 2).join('、')} 只有左右對稱，${w[2]} 只有上下對稱。`,
      steps: [{ say: '只有左右對稱：', eq: w.slice(0, 2).join('、') }, { say: '只有上下對稱：', eq: w[2] }, { say: '兩個都對稱：', eq: ans }],
      end: `是 ${ans}。`,
    });
  },
]);

function clockFace(h, m) {
  const ma = (m * 6 * Math.PI) / 180, ha = (((h % 12) + m / 60) * 30 * Math.PI) / 180;
  let s = '<circle cx="60" cy="60" r="52" fill="#fff" stroke="#37474f" stroke-width="4"/>';
  for (let i = 1; i <= 12; i++) { const a = (i * 30 * Math.PI) / 180; s += `<text x="${(60 + 41 * Math.sin(a)).toFixed(1)}" y="${(66 - 41 * Math.cos(a)).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="900" fill="#37474f">${i}</text>`; }
  s += `<line x1="60" y1="60" x2="${(60 + 26 * Math.sin(ha)).toFixed(1)}" y2="${(60 - 26 * Math.cos(ha)).toFixed(1)}" stroke="#e53935" stroke-width="6" stroke-linecap="round"/>`;
  s += `<line x1="60" y1="60" x2="${(60 + 38 * Math.sin(ma)).toFixed(1)}" y2="${(60 - 38 * Math.cos(ma)).toFixed(1)}" stroke="#1e88e5" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="4" fill="#263238"/>`;
  return `<svg class="gsvg" viewBox="0 0 120 120" width="140" aria-hidden="true">${s}</svg>`;
}
const tm = (t) => `${Math.floor(t / 60)} 時${t % 60 ? ` ${t % 60} 分` : ''}`;
const geoClock = P('geo-clock', '圖形與空間', '時鐘的指針', 2, [
  (rng) => {
    const k = rng.int(2, 11), h = rng.int(1, 11), ans = 5 * k;
    return Q(rng, {
      text: `現在是 ${h} 時整，長針指著 12。長針走到數字 ${k} 的時候，過了幾分鐘？`,
      visual: clockFace(h, 0),
      ans, traps: [k, ans + 5, ans - 5, 10 * k], unit: ' 分鐘', max: 99,
      hints: ['長針從一個數字走到下一個數字，是 5 分鐘。', `從 12 走到 ${k}，走了 ${k} 大格。`],
      explain: `${k} 大格，每格 5 分鐘：5 × ${k} = ${ans} 分鐘。`,
      fig: clockFace(h, ans),
      steps: [{ say: '每一大格 5 分鐘：', eq: range(1, k).map((i) => 5 * i).join('、') }, { say: '算算看：', eq: `5 × ${k} = ${ans}` }],
      end: `過了 ${ans} 分鐘。`,
    });
  },
  (rng) => {
    const h = rng.int(1, 11), ans = Math.min(h, 12 - h);
    return Q(rng, {
      text: `${h} 時整的時候，短針和長針中間（比較小的那一邊）隔了幾個大格（幾個數字的距離）？`,
      visual: clockFace(h, 0),
      ans, traps: [12 - ans, h, ans + 1, ans - 1 || 6], unit: ' 大格', max: 12,
      hints: ['整點時，長針指著 12，短針指著幾？', `短針指著 ${h}，從 12 數到 ${h}，或從 ${h} 數回 12，選比較少的那一邊。`],
      explain: `長針在 12，短針在 ${h}，比較近的那一邊隔 ${ans} 大格。`,
      fig: clockFace(h, 0),
      steps: [{ say: '長針在 12，短針在：', eq: `${h}` }, { say: '兩邊各隔：', eq: `${h} 大格和 ${12 - h} 大格` }, { say: '比較小的：', eq: `${ans} 大格` }],
      end: `隔 ${ans} 大格。`,
    });
  },
  (rng) => {
    const a = rng.int(7, 10) * 60 + rng.int(0, 11) * 5, d = rng.int(5, 22) * 5, b = a + d;
    return Q(rng, {
      text: `天天從 ${tm(a)} 開始畫畫，畫到 ${tm(b)}。她畫了幾分鐘？`,
      visual: `<div class="shprow">${clockFace(Math.floor(a / 60), a % 60)}${clockFace(Math.floor(b / 60), b % 60)}</div>`,
      ans: d, traps: [d + 5, d - 5, d + 60 > 200 ? d + 10 : d + 60, Math.abs((b % 60) - (a % 60)) || d + 10], unit: ' 分鐘', max: 200,
      hints: [`先算從 ${tm(a)} 到下一個整點要幾分鐘。`, `${tm(a)} 到 ${Math.floor(a / 60) + 1} 時是 ${60 - (a % 60)} 分鐘。`],
      explain: d + (a % 60) <= 60 ? `${b % 60 || 60} − ${a % 60} = ${d} 分鐘。` : `到 ${Math.floor(a / 60) + 1} 時是 ${60 - (a % 60)} 分鐘，再到 ${tm(b)} 是 ${d - 60 + (a % 60)} 分鐘，一共 ${d} 分鐘。`,
      steps: d + (a % 60) <= 60
        ? [{ say: '同一個小時裡：', eq: `${(b % 60) || 60} − ${a % 60} = ${d}` }]
        : [{ say: '先到整點：', eq: `${tm(a)} → ${Math.floor(a / 60) + 1} 時：${60 - (a % 60)} 分鐘` }, { say: '再往後：', eq: `${Math.floor(a / 60) + 1} 時 → ${tm(b)}：${d - 60 + (a % 60)} 分鐘` }, { say: '加起來：', eq: `${60 - (a % 60)} + ${d - 60 + (a % 60)} = ${d}` }],
      end: `畫了 ${d} 分鐘。`,
    });
  },
]);

const FACE = ['上', '右', '下', '左'];
const FAR = ['↑', '→', '↓', '←'];
const MV = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const STUFF = ['🦴', '⭐', '🍎', '🎾', '🐚', '🎁', '🌼', '🍩'];
function board(rng, n, k) {
  const B = Array.from({ length: n }, () => Array(n).fill(''));
  const spots = rng.sample(range(0, n * n - 1), k + 1), its = rng.sample(STUFF, k);
  const start = [Math.floor(spots[0] / n), spots[0] % n];
  spots.slice(1).forEach((p, i) => { B[Math.floor(p / n)][p % n] = its[i]; });
  return { B, start, its, n };
}
const geoRobot = P('geo-robot', '圖形與空間', '機器人走路', 3, [
  (rng) => {
    for (;;) {
      const w = board(rng, 5, 6);
      let [r, c] = w.start, ok = true;
      const cmds = [];
      for (let i = 0; i < 4; i++) {
        const d = rng.int(0, 3), s = rng.int(1, 3);
        r += MV[d][0] * s; c += MV[d][1] * s;
        if (r < 0 || c < 0 || r > 4 || c > 4) { ok = false; break; }
        cmds.push([d, s]);
      }
      if (!ok || !w.B[r][c]) continue;
      const B = w.B.map((row) => [...row]);
      B[w.start[0]][w.start[1]] = '🤖';
      const v = w.B[r][c];
      return Q(rng, {
        text: `機器人 🤖 照指令走：${cmds.map(([d, s]) => `往${FACE[d]} ${s} 格`).join('、')}。最後停在哪一個東西上？`,
        visual: htab(B),
        ans: v, wrongs: w.its.filter((x) => x !== v),
        hints: ['用手指頭一步一步走，不要一次跳太遠。', `第一步：往${FACE[cmds[0][0]]} ${cmds[0][1]} 格。`],
        explain: `照著走，最後停在 ${v}。`,
        async anim(S) {
          const fig = S.html(htab(B), 'gfig');
          let [pr, pc] = w.start;
          for (const [d, s] of cmds) {
            await S.say(`往${FACE[d]} ${s} 格：`);
            for (let i = 0; i < s; i++) { pr += MV[d][0]; pc += MV[d][1]; await lightCells(S, fig, [[pr, pc]], 330); }
          }
          await S.say(`停在 ${v}。`);
        },
      });
    }
  },
  (rng) => {
    for (;;) {
      const w = board(rng, 5, 6);
      let [r, c] = w.start, f = rng.int(0, 3), ok = true;
      const f0 = f, cmds = [], path = [];
      for (let i = 0; i < 3; i++) {
        const s = rng.int(1, 3);
        r += MV[f][0] * s; c += MV[f][1] * s;
        if (r < 0 || c < 0 || r > 4 || c > 4) { ok = false; break; }
        cmds.push(`前進 ${s} 格`); path.push([f, s]);
        if (i < 2) { const t = rng.pick(['右轉', '左轉']); cmds.push(t); f = (f + (t === '右轉' ? 1 : 3)) % 4; }
      }
      if (!ok || !w.B[r][c]) continue;
      const B = w.B.map((row) => [...row]);
      B[w.start[0]][w.start[1]] = `🤖${FAR[f0]}`;
      const v = w.B[r][c];
      return Q(rng, {
        text: `機器人 🤖 現在面向${FACE[f0]}（看箭頭）。指令是：${cmds.join('、')}。「右轉、左轉」是原地轉身。最後停在哪一個東西上？`,
        visual: htab(B),
        ans: v, wrongs: w.its.filter((x) => x !== v),
        hints: ['轉身不會走動，只會換方向。想像自己是機器人。', `第一次轉身以後，機器人面向${FACE[path[1][0]]}。`],
        explain: `${path.map(([d, s]) => `往${FACE[d]} ${s} 格`).join('、')}，停在 ${v}。`,
        async anim(S) {
          const fig = S.html(htab(B), 'gfig');
          let [pr, pc] = w.start;
          for (const [d, s] of path) {
            await S.say(`面向${FACE[d]}，前進 ${s} 格：`);
            for (let i = 0; i < s; i++) { pr += MV[d][0]; pc += MV[d][1]; await lightCells(S, fig, [[pr, pc]], 330); }
          }
          await S.say(`停在 ${v}。`);
        },
      });
    }
  },
  (rng) => {
    const w = board(rng, 5, 5), i = rng.int(0, 4);
    const t = [...w.B.flatMap((row, r) => row.map((x, c) => [x, r, c]))].find(([x]) => x === w.its[i]);
    const dr = t[1] - w.start[0], dc = t[2] - w.start[1];
    if (!dr || !dc) return geoRobot.variants[2](rng);
    const B = w.B.map((row) => [...row]);
    B[w.start[0]][w.start[1]] = '🤖';
    const V = (x) => `往${x > 0 ? '下' : '上'} ${Math.abs(x)} 格`, H = (x) => `往${x > 0 ? '右' : '左'} ${Math.abs(x)} 格`;
    const right = `${H(dc)}、${V(dr)}`;
    return Q(rng, {
      text: `機器人 🤖 要去拿 ${w.its[i]}。哪一組指令可以走到？`,
      visual: htab(B),
      ans: right, wrongs: [`${H(-dc)}、${V(dr)}`, `${H(dc)}、${V(-dr)}`, `${H(-dc)}、${V(-dr)}`, `${H(dr)}、${V(dc)}`],
      hints: [`${w.its[i]} 在 🤖 的哪一邊？`, `左右差 ${Math.abs(dc)} 格，上下差 ${Math.abs(dr)} 格。`],
      explain: `${w.its[i]} 在 🤖 的${dc > 0 ? '右' : '左'}邊 ${Math.abs(dc)} 格、${dr > 0 ? '下' : '上'}面 ${Math.abs(dr)} 格。`,
      fig: htab(B, [[t[1], t[2]]]),
      steps: [{ say: '左右：', eq: H(dc) }, { say: '上下：', eq: V(dr) }],
      end: right,
    });
  },
]);

// ======================= 有系統的數 =======================
const cntPerm = P('cnt-perm', '有系統的數', '排列', 3, [
  (rng) => {
    const n = rng.int(3, 4), w = rng.sample(NAMES, n), ans = n === 3 ? 6 : 24;
    return Q(rng, {
      text: `${w.join('、')}排成一排上台表演。一共有幾種不同的排法？`,
      ans, traps: n === 3 ? [3, 9, 8] : [12, 16, 20], unit: ' 種',
      hints: [`第一個位置可以是誰？有 ${n} 種。`, `第一個決定後，第二個有 ${n - 1} 種，第三個有 ${n - 2} 種……`],
      explain: `${range(1, n).reverse().join(' × ')} = ${ans} 種。`,
      steps: [
        { say: '第一個位置：', eq: `${n} 種` },
        { say: '每一種，第二個位置：', eq: `${n - 1} 種，${n} × ${n - 1} = ${n * (n - 1)}` },
        { say: '接下來：', eq: `${range(1, n).reverse().join(' × ')} = ${ans}` },
      ],
      end: `一共 ${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 6), w = rng.sample(NAMES, n), ans = n * (n - 1);
    return Q(rng, {
      text: `${w.join('、')}要選出 1 個隊長和 1 個副隊長（不能同一個）。一共有幾種選法？`,
      ans, traps: [(n * (n - 1)) / 2, n * n, ans + n, 2 * n], unit: ' 種',
      hints: ['隊長有幾種選法？選好隊長以後，副隊長還剩幾個可以選？', `隊長 ${n} 種，副隊長 ${n - 1} 種。`],
      explain: `${n} × ${n - 1} = ${ans} 種。和「選 2 個人」不一樣，隊長、副隊長換過來是不同的選法。`,
      steps: [{ say: '隊長：', eq: `${n} 種` }, { say: '每一種隊長，副隊長：', eq: `${n - 1} 種` }, { say: '一共：', eq: `${n} × ${n - 1} = ${ans}` }],
      end: `一共 ${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 4), w = rng.sample(NAMES, n), ans = n === 3 ? 4 : 12;
    return Q(rng, {
      text: `${w.join('、')}排成一排，${w[0]}和${w[1]}是好朋友，一定要站在一起（隔壁）。一共有幾種排法？`,
      ans, traps: n === 3 ? [6, 2, 3] : [24, 6, 8], unit: ' 種',
      hints: [`把${w[0]}和${w[1]}綁成一組，當作一個人來排。`, `排好以後，${w[0]}和${w[1]}兩個還可以左右交換。`],
      explain: `綁成一組後有 ${n - 1} 個在排：${n === 3 ? '2' : '3 × 2 = 6'} 種；兩個好朋友可以交換：× 2 = ${ans} 種。`,
      steps: [
        { say: '綁成一組，排的種數：', eq: n === 3 ? '2 × 1 = 2' : '3 × 2 × 1 = 6' },
        { say: '好朋友可以換位置：', eq: `${ans / 2} × 2 = ${ans}` },
      ],
      end: `一共 ${ans} 種。`,
    });
  },
]);

const cntTree = P('cnt-tree', '有系統的數', '樹狀圖', 3, [
  (rng) => {
    const all = ['正正正', '正正反', '正反正', '正反反', '反正正', '反正反', '反反正', '反反反'];
    const qs = [['剛好 2 次正面', (s) => s.split('正').length - 1 === 2], ['至少 1 次正面', (s) => s.includes('正')], ['3 次都一樣', (s) => s === '正正正' || s === '反反反'], ['剛好 1 次反面', (s) => s.split('反').length - 1 === 1]];
    const [what, f] = rng.pick(qs), list = all.filter(f), ans = list.length;
    return Q(rng, {
      text: `萊德丟一枚硬幣 3 次，每次可能是正面或反面。結果是「${what}」的，一共有幾種？（正正反、正反正算不同）`,
      ans, traps: [ans + 1, ans - 1 || ans + 2, 8, 4 === ans ? 5 : 4], unit: ' 種',
      hints: ['用樹狀圖把 8 種結果全部列出來。', '第 1 次正或反，每一種的第 2 次再分正或反……'],
      explain: `全部 8 種：${all.join('、')}。「${what}」的是 ${list.join('、')}，一共 ${ans} 種。`,
      steps: [{ say: '全部的結果：', eq: all.join('、') }, { say: `「${what}」的：`, eq: list.join('、') }],
      end: `一共 ${ans} 種。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 4), ds = rng.sample(range(1, 9), k).sort((a, b) => a - b), ans = k * k;
    const list = ds.flatMap((a) => ds.map((b) => `${a}${b}`));
    return Q(rng, {
      text: `用數字 ${ds.join('、')} 排二位數，同一個數字可以用兩次（像 ${ds[0]}${ds[0]}）。一共可以排出幾個二位數？`,
      ans, traps: [k * (k - 1), 2 * k, ans + 1, ans - 1], unit: ' 個',
      hints: [`十位有 ${k} 種選法。`, `每一種十位，個位也都有 ${k} 種（可以重複）。`],
      explain: `${k} × ${k} = ${ans} 個：${list.join('、')}。`,
      steps: ds.map((a, i) => ({ say: i ? '' : '依十位列：', eq: ds.map((b) => `${a}${b}`).join('、') })).concat([{ say: '一共：', eq: `${k} × ${k} = ${ans}` }]),
      end: `一共 ${ans} 個。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 4), cs = ['紅', '藍', '黃', '綠'].slice(0, k), ans = k * (k - 1);
    return Q(rng, {
      text: `古威市長要幫兩個連在一起的格子塗顏色，可以用${cs.join('、')} ${k} 種顏色，但是相鄰的兩格不能塗一樣的顏色。一共有幾種塗法？`,
      visual: htab([['', '']]),
      ans, traps: [k * k, (k * (k - 1)) / 2, ans + 1, 2 * k], unit: ' 種',
      hints: [`第一格有 ${k} 種顏色可以選。`, `第二格不能和第一格一樣，只剩 ${k - 1} 種。`],
      explain: `${k} × ${k - 1} = ${ans} 種。`,
      steps: cs.map((a, i) => ({ say: i ? '' : '依第一格的顏色列：', eq: cs.filter((b) => b !== a).map((b) => `${a}${b}`).join('、') })).concat([{ say: '一共：', eq: `${k} × ${k - 1} = ${ans}` }]),
      end: `一共 ${ans} 種。`,
    });
  },
]);

const cntParts = P('cnt-parts', '有系統的數', '分成幾個數', 3, [
  (rng) => {
    const n = rng.int(8, 20), ans = Math.floor(n / 2), list = range(1, ans).map((a) => `${a} + ${n - a}`);
    return Q(rng, {
      text: `把 ${n} 分成兩個數（都不是 0）相加，像 1 + ${n - 1}。一共有幾種分法？（1 + ${n - 1} 和 ${n - 1} + 1 算同一種）`,
      ans, traps: [n - 1, ans + 1, ans - 1, n], unit: ' 種',
      hints: ['小的數放前面：1 + ？、2 + ？……', `小的數最多到 ${n} 的一半。`],
      explain: `${list.join('、')}，一共 ${ans} 種。`,
      steps: [{ say: '小的放前面列：', eq: list.join('、') }],
      end: `一共 ${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(7, 13), list = [];
    for (let a = 1; a <= n; a++) for (let b = a + 1; b <= n; b++) { const c = n - a - b; if (c > b) list.push([a, b, c]); }
    return Q(rng, {
      text: `把 ${n} 分成三個「都不一樣」的數相加（都不是 0），不管順序。一共有幾種分法？`,
      ans: list.length, traps: [list.length + 1, list.length - 1 || list.length + 2, list.length + 2, n - 3], unit: ' 種',
      hints: ['從小排到大，最小的先放 1。', `最小是 1 時，另外兩個不一樣的數加起來是 ${n - 1}。`],
      explain: `${list.map((x) => x.join(' + ')).join('、')}，一共 ${list.length} 種。`,
      steps: list.map((x, i) => ({ say: i ? '' : '從小排到大，一種一種列：', eq: `${x.join(' + ')} = ${n}` })),
      end: `一共 ${list.length} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(9, 45), list = [];
    for (let k = 2; (k * (k + 1)) / 2 <= n; k++) { const a = (n - (k * (k - 1)) / 2) / k; if (Number.isInteger(a) && a >= 1) list.push(range(a, a + k - 1)); }
    if (list.length < 2) return cntParts.variants[2](rng);
    return Q(rng, {
      text: `${n} 可以寫成幾個「連在一起的數」相加，例如 ${list[list.length - 1].join(' + ')}。像這樣（至少 2 個數）一共有幾種寫法？`,
      ans: list.length, traps: [list.length + 1, list.length + 2, list.length - 1 || 4, 0], unit: ' 種',
      hints: ['先試 2 個連在一起的數，再試 3 個、4 個……', '2 個連在一起的數加起來一定是單數。'],
      explain: `${list.map((x) => x.join(' + ')).join('；')}，一共 ${list.length} 種。`,
      steps: list.map((x, i) => ({ say: i ? '' : '一種一種試：', eq: `${x.join(' + ')} = ${n}` })),
      end: `一共 ${list.length} 種。`,
    });
  },
]);

const cnt3dig = P('cnt-3dig', '有系統的數', '三位數有幾個', 3, [
  (rng) => {
    const zero = rng.chance(0.5), ds = zero ? [0, ...rng.sample(range(1, 9), 3)].sort((a, b) => a - b) : rng.sample(range(1, 9), 4).sort((a, b) => a - b);
    const list = perms(ds).flatMap((p) => [p.slice(0, 3)]).filter((p) => p[0] !== 0).map((p) => p.join(''));
    const uniq = [...new Set(list)], ans = uniq.length;
    return Q(rng, {
      text: `有 4 張數字卡：${ds.join('、')}。選 3 張排成三位數${zero ? '（0 不能放在百位）' : ''}。一共可以排出幾個不同的三位數？`,
      visual: `<div class="cards">${ds.map((d) => `<span class="ncard">${d}</span>`).join('')}</div>`,
      ans, traps: zero ? [24, 12, 16] : [12, 16, 18], unit: ' 個',
      hints: [zero ? '百位不能是 0，有 3 種選法。' : '百位有 4 種選法。', zero ? '百位選好後，十位還有 3 種（0 也可以了），個位 2 種。' : '百位選好後，十位 3 種、個位 2 種。'],
      explain: zero ? `3 × 3 × 2 = ${ans} 個。` : `4 × 3 × 2 = ${ans} 個。`,
      steps: zero
        ? [{ say: '百位（不能 0）：', eq: '3 種' }, { say: '十位（剩 3 張）：', eq: '3 種' }, { say: '個位（剩 2 張）：', eq: `2 種，3 × 3 × 2 = ${ans}` }]
        : [{ say: '百位：', eq: '4 種' }, { say: '十位：', eq: '3 種' }, { say: '個位：', eq: `2 種，4 × 3 × 2 = ${ans}` }],
      end: `一共 ${ans} 個。`,
    });
  },
  (rng) => {
    let ds;
    do { ds = rng.sample(range(1, 9), 3); } while (!ds.some((d) => d % 2 === 0) || ds.every((d) => d % 2 === 0));
    const list = perms(ds).map((p) => p.join('')).filter((s) => +s % 2 === 0), ans = list.length;
    return Q(rng, {
      text: `用 ${ds.join('、')} 三張數字卡排三位數（三張都要用）。排出來的數裡，雙數有幾個？`,
      visual: `<div class="cards">${ds.map((d) => `<span class="ncard">${d}</span>`).join('')}</div>`,
      ans, traps: [6, 6 - ans, ans + 1, 3], unit: ' 個',
      hints: ['雙數的個位是 0、2、4、6、8。', `個位要放雙數的卡：${ds.filter((d) => d % 2 === 0).join('、')}。`],
      explain: `個位放雙數，每一種剩下兩張可以換：${list.join('、')}，一共 ${ans} 個。`,
      steps: [{ say: '個位放雙數的卡：', eq: ds.filter((d) => d % 2 === 0).join('、') }, { say: '列出來：', eq: list.join('、') }],
      end: `一共 ${ans} 個。`,
    });
  },
  (rng) => {
    const ds = rng.sample(range(1, 9), 3), all = perms(ds).map((p) => +p.join('')).sort((a, b) => a - b);
    const X = all[rng.int(1, 4)], list = all.filter((x) => x > X), ans = list.length;
    return Q(rng, {
      text: `用 ${ds.join('、')} 三張數字卡排三位數（三張都要用）。排出來比 ${X} 大的有幾個？`,
      visual: `<div class="cards">${ds.map((d) => `<span class="ncard">${d}</span>`).join('')}</div>`,
      ans, traps: [6 - ans, ans + 1, ans - 1 || 5, 6], unit: ' 個',
      hints: ['先把 6 個三位數從小排到大。', `從小到大：${all.slice(0, 2).join('、')}……`],
      explain: `從小到大：${all.join('、')}，比 ${X} 大的有 ${ans} 個。`,
      steps: [{ say: '從小排到大：', eq: all.join('、') }, { say: `比 ${X} 大的：`, eq: list.join('、') }],
      end: `一共 ${ans} 個。`,
    });
  },
]);

// ======================= 巧算與倒推 =======================
const MAGIC = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
function magicSq(rng) {
  let M = MAGIC.map((r) => [...r]);
  for (let i = rng.int(0, 3); i > 0; i--) M = M[0].map((_, j) => M.map((r) => r[j]).reverse());
  if (rng.chance(0.5)) M = M.map((r) => [...r].reverse());
  return M;
}
const smartMagic = P('smart-magic', '巧算與倒推', '魔方陣', 3, [
  (rng) => {
    const M = magicSq(rng), r = rng.int(0, 2), c = rng.int(0, 2), ans = M[r][c];
    const hide = [[r, c], ...rng.sample(range(0, 8).map((p) => [Math.floor(p / 3), p % 3]).filter(([a, b]) => a !== r && b !== c), 2)];
    const cells = M.map((row, i) => row.map((v, j) => (i === r && j === c ? '？' : hide.some(([a, b]) => a === i && b === j) ? '' : v)));
    const rowVals = M[r].filter((_, j) => j !== c);
    return Q(rng, {
      text: '魔方陣：每一橫排、每一直行、兩條斜線上的 3 個數，加起來都是 15。？ 是多少？',
      visual: htab(cells),
      ans, traps: range(1, 9).filter((x) => x !== ans),
      hints: ['找一排只缺 ？ 的橫排或直行。', `？ 那一橫排：${rowVals.join(' + ')} + ？ = 15。`],
      explain: `15 − ${rowVals.join(' − ')} = ${ans}。`,
      fig: htab(M, [[r, c]]),
      steps: [{ say: '？ 那一橫排：', eq: `${rowVals.join(' + ')} + ？ = 15` }, { say: '算算看：', eq: `15 − ${rowVals[0]} − ${rowVals[1]} = ${ans}` }],
      end: `？ 是 ${ans}。`,
    });
  },
  (rng) => {
    const M = magicSq(rng), r = rng.int(0, 2), cs = rng.sample([0, 1, 2], 2);
    const a = M[r][cs[0]], b = M[r][cs[1]];
    const cells = M.map((row, i) => row.map((v, j) => (i === r && j === cs[0] ? '□' : i === r && j === cs[1] ? '△' : v)));
    const col = M.map((row) => row[cs[0]]).filter((_, i) => i !== r);
    return Q(rng, {
      text: '魔方陣：每一橫排、每一直行、兩條斜線上的 3 個數，加起來都是 15。□ 是多少？',
      visual: htab(cells),
      ans: a, traps: [b, ...range(1, 9).filter((x) => x !== a && x !== b)],
      hints: ['□ 那一橫排有兩個空格，算不出來。換看 □ 那一直行！', `□ 那一直行：${col.join(' + ')} + □ = 15。`],
      explain: `□ 那一直行：15 − ${col.join(' − ')} = ${a}。`,
      fig: htab(M, [[r, cs[0]]]),
      steps: [{ say: '看 □ 那一直行：', eq: `${col.join(' + ')} + □ = 15` }, { say: '算算看：', eq: `15 − ${col[0]} − ${col[1]} = ${a}` }],
      end: `□ 是 ${a}。`,
    });
  },
  (rng) => {
    const k = rng.int(1, 9), M = magicSq(rng).map((row) => row.map((v) => v + k)), S = 15 + 3 * k;
    const r = rng.int(0, 2), c = rng.int(0, 2), ans = M[r][c], full = (r + 1) % 3;
    const cells = M.map((row, i) => row.map((v, j) => (i === r && j === c ? '？' : i === full || j === c ? v : '')));
    const colVals = M.map((row) => row[c]).filter((_, i) => i !== r);
    return Q(rng, {
      text: '這個魔方陣，每一橫排、每一直行、兩條斜線上的 3 個數，加起來都一樣（但不是 15）。？ 是多少？',
      visual: htab(cells),
      ans, traps: [ans + 1, ans - 1, ans + 3, S - ans],
      hints: ['先找一排完整的，算出每一排加起來是多少。', `完整的那一橫排加起來是 ${S}。`],
      explain: `每一排都是 ${S}，？ 那一直行：${S} − ${colVals.join(' − ')} = ${ans}。`,
      fig: htab(M, [[r, c]]),
      steps: [{ say: '完整的那一排：', eq: `${M[full].join(' + ')} = ${S}` }, { say: '？ 那一直行：', eq: `${S} − ${colVals[0]} − ${colVals[1]} = ${ans}` }],
      end: `？ 是 ${ans}。`,
    });
  },
]);

const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b };
const smartOp = P('smart-op', '巧算與倒推', '填符號', 3, [
  (rng) => {
    for (;;) {
      const [a, b, c] = [rng.int(5, 30), rng.int(2, 15), rng.int(2, 15)];
      const combos = [['+', '+'], ['+', '−'], ['−', '+'], ['−', '−']].map(([x, y]) => [x, y, OPS[y](OPS[x](a, b), c)]);
      const pick = rng.pick(combos), R = pick[2];
      if (R < 0 || combos.filter((x) => x[2] === R).length > 1 || combos.some((x) => OPS[x[0]](a, b) < 0)) continue;
      return Q(rng, {
        text: `在 ○ 裡填上 + 或 −，讓算式成立：${a} ○ ${b} ○ ${c} = ${R}。兩個 ○ 依序要填什麼？`,
        visual: `<div class="big-num sm">${a} ○ ${b} ○ ${c} = ${R}</div>`,
        ans: `${pick[0]}、${pick[1]}`, wrongs: combos.map((x) => `${x[0]}、${x[1]}`),
        hints: ['四種填法一個一個試試看。', `${R} 比 ${a} ${R > a ? '大' : '小'}，想想看要加還是要減。`],
        explain: `${a} ${pick[0]} ${b} ${pick[1]} ${c} = ${R}。`,
        steps: combos.map((x, i) => ({ say: i ? '' : '四種都試：', eq: `${a} ${x[0]} ${b} ${x[1]} ${c} = ${x[2]} ${x[2] === R ? '✓' : '✗'}` })),
        end: `填「${pick[0]}、${pick[1]}」。`,
      });
    }
  },
  (rng) => {
    for (;;) {
      const ns = [rng.int(10, 30), rng.int(2, 12), rng.int(2, 12), rng.int(2, 12)];
      const combos = [];
      for (const x of ['+', '−']) for (const y of ['+', '−']) for (const z of ['+', '−']) combos.push([x, y, z, OPS[z](OPS[y](OPS[x](ns[0], ns[1]), ns[2]), ns[3])]);
      const pick = rng.pick(combos), R = pick[3];
      if (R < 0 || combos.filter((x) => x[3] === R).length > 1) continue;
      const ex = `${ns[0]} ${pick[0]} ${ns[1]} ${pick[1]} ${ns[2]} ${pick[2]} ${ns[3]}`;
      return Q(rng, {
        text: `在 ○ 裡填上 + 或 −：${ns[0]} ○ ${ns[1]} ○ ${ns[2]} ○ ${ns[3]} = ${R}。三個 ○ 依序要填什麼？`,
        visual: `<div class="big-num sm">${ns.join(' ○ ')} = ${R}</div>`,
        ans: pick.slice(0, 3).join('、'), wrongs: rng.sample(combos.filter((x) => x !== pick), 4).map((x) => x.slice(0, 3).join('、')),
        hints: ['先全部填 +，算算看比答案多多少。', `全部加起來是 ${sum(ns)}，比 ${R} 多 ${sum(ns) - R}；把一些 + 改成 −，每改一個會少那個數的 2 倍。`],
        explain: `${ex} = ${R}。`,
        steps: [{ say: '全部用 +：', eq: `${ns.join(' + ')} = ${sum(ns)}` }, { say: `多了 ${sum(ns) - R}，改成 − 的數要加起來是一半：`, eq: `${(sum(ns) - R) / 2}` }, { say: '所以：', eq: `${ex} = ${R}` }],
        end: `填「${pick.slice(0, 3).join('、')}」。`,
      });
    }
  },
  (rng) => {
    const d = rng.shuffle(range(1, 9)).slice(0, 4), s = d.join('');
    const opts = [[1, +s.slice(0, 1) + +s.slice(1)], [2, +s.slice(0, 2) + +s.slice(2)], [3, +s.slice(0, 3) + +s.slice(3)]];
    const [k, R] = rng.pick(opts);
    if (opts.filter((o) => o[1] === R).length > 1) return smartOp.variants[2](rng);
    const show = (kk) => `${s.slice(0, kk)} + ${s.slice(kk)}`;
    return Q(rng, {
      text: `在數字 ${d.join(' ')} 中間放一個 + 號（數字的順序不能換），讓答案是 ${R}。要怎麼放？`,
      visual: `<div class="big-num sm">${d.join(' ')} = ${R}</div>`,
      ans: `${show(k)} = ${R}`, wrongs: [...opts.map(([kk]) => `${show(kk)} = ${R}`), `${d.join(' + ')} = ${R}`],
      hints: ['+ 號可以放在第 1、2 或 3 個數字後面，三種都試試。', `${R} 是幾位數？兩邊大概各是多少？`],
      explain: `${show(k)} = ${R}。`,
      steps: opts.map(([kk, v], i) => ({ say: i ? '' : '三種放法都試：', eq: `${show(kk)} = ${v} ${v === R ? '✓' : '✗'}` })),
      end: `${show(k)} = ${R}。`,
    });
  },
]);

const smartTimes = P('smart-times', '巧算與倒推', '倍數問題', 3, [
  (rng) => {
    const k = rng.int(2, 5), y = rng.int(3, 15), S = y * (k + 1), [p, q] = rng.sample(NAMES, 2);
    return Q(rng, {
      text: `${p}的彈珠是${q}的 ${k} 倍，兩個一共有 ${S} 顆。${q}有幾顆？`,
      ans: y, traps: [k * y, S / k === Math.floor(S / k) ? S / k : y + 1, y + 1, S - y], unit: ' 顆',
      hints: [`把${q}的彈珠當作 1 份，${p}就是 ${k} 份。`, `一共 ${k + 1} 份是 ${S} 顆。`],
      explain: `一共 ${k + 1} 份，${k + 1} × ${y} = ${S}，1 份是 ${y} 顆。`,
      steps: [{ say: `${q} 1 份，${p} ${k} 份：`, eq: `一共 ${k + 1} 份 = ${S}` }, { say: '1 份是多少？', eq: `${k + 1} × ${y} = ${S}` }],
      end: `${q}有 ${y} 顆。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 5), y = rng.int(3, 15), D = y * (k - 1), [p, q] = rng.sample(NAMES, 2);
    return Q(rng, {
      text: `${p}的貼紙是${q}的 ${k} 倍，${p}比${q}多 ${D} 張。${q}有幾張？`,
      ans: y, traps: [D, k * y, y + 1, D / k === Math.floor(D / k) ? D / k : y + 2], unit: ' 張',
      hints: [`${q} 1 份，${p} ${k} 份，${p}多了幾份？`, `多了 ${k - 1} 份，就是 ${D} 張。`],
      explain: `多 ${k - 1} 份 = ${D}，${k - 1} × ${y} = ${D}，1 份是 ${y} 張。`,
      steps: [{ say: '多了幾份：', eq: `${k} − 1 = ${k - 1}` }, { say: '1 份是多少？', eq: `${k - 1} × ${y} = ${D}` }],
      end: `${q}有 ${y} 張。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 6), x = rng.int(3, 12), ans = x * (k + 1);
    return Q(rng, {
      text: `冒險灣公園的蘋果樹是梨子樹的 ${k} 倍，梨子樹有 ${x} 棵。兩種樹一共有幾棵？`,
      ans, traps: [k * x, x + k, ans + x, ans - 1], unit: ' 棵',
      hints: [`蘋果樹有 ${x} 的 ${k} 倍。`, `蘋果樹 ${k * x} 棵，再加上梨子樹。`],
      explain: `蘋果樹 ${x} × ${k} = ${k * x}，一共 ${k * x} + ${x} = ${ans} 棵。`,
      steps: [{ say: '蘋果樹：', eq: `${x} × ${k} = ${k * x}` }, { say: '加上梨子樹：', eq: `${k * x} + ${x} = ${ans}` }],
      end: `一共 ${ans} 棵。`,
    });
  },
]);

const smartEven2 = P('smart-even2', '巧算與倒推', '一樣多（進階）', 3, [
  (rng) => {
    const m = rng.int(5, 20), d = [rng.int(1, 6), rng.int(1, 6)], v = rng.shuffle([m + d[0] + d[1], m - d[0], m - d[1]]);
    if (Math.min(...v) < 1) return smartEven2.variants[0](rng);
    const w = rng.sample(NAMES, 3);
    return Q(rng, {
      text: `${w.map((x, i) => `${x}有 ${v[i]} 個貝殼`).join('，')}。如果互相分一分，讓三個一樣多，每個會有幾個？`,
      ans: m, traps: [m + 1, m - 1, Math.max(...v) - 1, sum(v)], unit: ' 個',
      hints: ['先算三個一共有幾個。', `一共 ${sum(v)} 個，分成 3 份一樣多。`],
      explain: `一共 ${sum(v)} 個，${m} × 3 = ${sum(v)}，每個 ${m} 個。`,
      steps: [{ say: '一共：', eq: `${v.join(' + ')} = ${sum(v)}` }, { say: '平分成 3 份：', eq: `${m} × 3 = ${sum(v)}` }],
      end: `每個 ${m} 個。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 8), d = rng.int(1, 9), ans = 2 * k + d, [p, q] = rng.sample(NAMES, 2);
    return Q(rng, {
      text: `${p}給${q} ${k} 張卡片以後，${p}還比${q}多 ${d} 張。原來${p}比${q}多幾張？`,
      ans, traps: [k + d, 2 * k, ans + k, ans - 1], unit: ' 張',
      hints: [`給出 ${k} 張：${p}少 ${k}，${q}多 ${k}，差距變小了多少？`, `差距變小 ${2 * k}，現在還差 ${d}。`],
      explain: `給了以後差距少 ${k} + ${k} = ${2 * k}，現在差 ${d}，原來差 ${2 * k} + ${d} = ${ans} 張。`,
      steps: [{ say: '差距變小了：', eq: `${k} + ${k} = ${2 * k}` }, { say: '原來的差：', eq: `${2 * k} + ${d} = ${ans}` }],
      end: `多 ${ans} 張。`,
    });
  },
  (rng) => {
    const m = rng.int(10, 30), a = rng.int(2, 9), b = rng.int(2, 9), c = rng.int(2, 9), w = rng.sample(NAMES, 3);
    const A = m + a - c, B = m - a + b, C = m - b + c;
    if (Math.min(A, B, C) < 1) return smartEven2.variants[2](rng);
    return Q(rng, {
      text: `${w[0]}、${w[1]}、${w[2]}三個一共有 ${3 * m} 顆糖。${w[0]}給${w[1]} ${a} 顆，${w[1]}給${w[2]} ${b} 顆，${w[2]}給${w[0]} ${c} 顆以後，三個一樣多。${w[0]}原來有幾顆？`,
      ans: A, traps: [m, m + a, m + c, A + 1], unit: ' 顆',
      hints: [`最後一樣多，每個有 ${3 * m} 的三分之一：${m} 顆。`, `倒過來想：${w[0]}給出 ${a} 顆、收到 ${c} 顆，變成 ${m} 顆。`],
      explain: `最後每個 ${m} 顆。${w[0]}：${m} + ${a} − ${c} = ${A} 顆。`,
      steps: [
        { say: '最後每個：', eq: `${m} × 3 = ${3 * m}，每個 ${m}` },
        { say: `倒回去：${w[0]}給出去的拿回來，收到的還回去：`, eq: `${m} + ${a} − ${c} = ${A}` },
      ],
      end: `${w[0]}原來有 ${A} 顆。`,
    });
  },
]);

export default [
  pat99, patMpyr, patMachine, patMoney,
  logSudoku4, logPigeon, logScore, logSeat5,
  geoNet, geoAxis, geoClock, geoRobot,
  cntPerm, cntTree, cntParts, cnt3dig,
  smartMagic, smartOp, smartTimes, smartEven2,
];
