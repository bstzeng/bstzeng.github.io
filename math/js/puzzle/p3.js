// 益智挑戰・高年級（五、六年級）50 題：每題三種變化，都有「動手試試看」
import { mkZ, Q, ss, range, sum, NAMES, orderQ, matchQ, matchSvg, STICKS, riverSolve, torchMin, pourMulti } from './pzkit.js';
import { sudoku, pourSteps, perms } from '../gifted/gkit.js';
import { knightsQ, liarMid, moveQ, fixQ } from './p2.js';

const Z = mkZ(3);
const PQ = (rng, o) => ({ ...Q(rng, o), play: o.play });
const pick = (rng, k) => rng.sample(NAMES, k);
const WK = ['日', '一', '二', '三', '四', '五', '六'];
const C2 = (n) => (n * (n - 1)) / 2;
const comb = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };
function orderPlay(q, lab) { return { ...q, play: { kind: 'slots', slots: range(0, q.meta.n - 1).map(lab), chips: q.meta.items } }; }
function matchPlay(q) { return { ...q, play: { kind: 'grid', rows: q.meta.ps, cols: q.meta.ts } }; }

// ======================= 剪剪切切 =======================
const pizza = Z('pizza', '剪剪切切', '切披薩', 2, [
  (rng) => {
    const n = rng.int(3, 6), ans = 1 + (n * (n + 1)) / 2;
    return PQ(rng, {
      text: `用刀子在披薩上直直地切 ${n} 刀（不移動披薩），最多可以切成幾塊？`,
      ans, traps: [2 * n, 2 ** n, ans - 1], unit: ' 塊',
      hints: ['每一刀都和前面的每一刀交叉，塊數最多。', '第 k 刀最多多出 k 塊。'],
      explain: `1 + 1 + 2 + … + ${n} = 1 + ${(n * (n + 1)) / 2} = ${ans} 塊。`,
      steps: range(1, n).map((k) => ({ say: `第 ${k} 刀：`, eq: `多 ${k} 塊 → ${1 + (k * (k + 1)) / 2} 塊` })), end: `${ans} 塊。`,
      play: { kind: 'pizza' },
    });
  },
  (rng) => {
    const n = rng.int(3, 6), P = 1 + (n * (n + 1)) / 2;
    const want = rng.int(1 + ((n - 1) * n) / 2 + 1, P);
    return PQ(rng, {
      text: `毛毛想把一塊大餅切成至少 ${want} 塊（直直地切，不移動）。最少要切幾刀？`,
      ans: n, traps: [n + 1, n - 1, Math.ceil(want / 2)].filter((x) => x !== n), unit: ' 刀',
      hints: ['先算每切 1 刀，最多能變成幾塊。', '1 刀 2 塊、2 刀 4 塊、3 刀 7 塊、4 刀 11 塊……'],
      explain: `${n - 1} 刀最多 ${1 + ((n - 1) * n) / 2} 塊（不夠），${n} 刀最多 ${P} 塊（夠了）。`,
      steps: range(1, n).map((k) => ({ say: `${k} 刀：`, eq: `最多 ${1 + (k * (k + 1)) / 2} 塊` })), end: `${n} 刀。`,
      play: { kind: 'pizza' },
    });
  },
  (rng) => {
    const n = rng.int(4, 8), ans = C2(n);
    return PQ(rng, {
      text: `在紙上畫 ${n} 條直線，任兩條都不平行，也沒有三條交在同一點。一共有幾個交點？`,
      ans, traps: [n, 2 * n, ans + n], unit: ' 個',
      hints: ['每兩條直線交出 1 個點。', `從 ${n} 條裡挑 2 條，有幾種挑法？`],
      explain: `${n} × ${n - 1} ÷ 2 = ${ans} 個交點。`,
      steps: ss('每兩條一個交點：', `${n} × ${n - 1} ÷ 2 = ${ans}`), end: `${ans} 個。`,
      play: { kind: 'pizza' },
    });
  },
]);

const cubePaint = Z('cube', '剪剪切切', '正方體塗顏色', 3, [
  (rng) => {
    const n = rng.int(3, 6), ans = 12 * (n - 2);
    return PQ(rng, {
      text: `一個大正方體的表面全部塗上紅色，再切成 ${n} × ${n} × ${n} 個小正方體。剛好兩面是紅色的小正方體有幾個？`,
      ans, traps: [8, 6 * (n - 2) ** 2, 12 * n], unit: ' 個',
      hints: ['兩面紅的在「稜」上（但不是角）。', `正方體有 12 條稜，每條稜上扣掉兩個角，剩 ${n - 2} 個。`],
      explain: `12 條稜 × ${n - 2} = ${ans} 個。`,
      steps: ss('在稜上、不是角：', `每條 ${n - 2} 個`, '12 條稜：', `12 × ${n - 2} = ${ans}`), end: `${ans} 個。`,
      play: { kind: 'cube', n },
    });
  },
  (rng) => {
    const n = rng.int(3, 6), ans = 6 * (n - 2) ** 2;
    return PQ(rng, {
      text: `大正方體表面塗色後切成 ${n} × ${n} × ${n} 個小正方體。只有一面是紅色的小正方體有幾個？`,
      ans, traps: [12 * (n - 2), (n - 2) ** 3, 6 * n * n], unit: ' 個',
      hints: ['一面紅的在每個面的「中間」部分。', `每個面的中間有 ${n - 2} × ${n - 2} 個。`],
      explain: `每面中間 ${(n - 2) ** 2} 個，6 個面：${ans} 個。`,
      steps: ss('每個面中間：', `${n - 2} × ${n - 2} = ${(n - 2) ** 2}`, '6 個面：', `${ans}`), end: `${ans} 個。`,
      play: { kind: 'cube', n },
    });
  },
  (rng) => {
    const n = rng.int(3, 6), ans = (n - 2) ** 3;
    return PQ(rng, {
      text: `大正方體表面塗色後切成 ${n} × ${n} × ${n} 個小正方體。完全沒有塗到顏色的小正方體有幾個？`,
      ans, traps: [(n - 1) ** 3, 6 * (n - 2) ** 2, n ** 3 - 8].filter((x) => x !== ans), unit: ' 個',
      hints: ['沒塗到的都藏在裡面。', `把最外面一層剝掉，剩下 ${n - 2} × ${n - 2} × ${n - 2}。`],
      explain: `裡面的小正方體 ${n - 2} × ${n - 2} × ${n - 2} = ${ans} 個。`,
      steps: ss('剝掉外層：', `${n - 2} × ${n - 2} × ${n - 2}`, '沒塗到：', `${ans}`), end: `${ans} 個。`,
      play: { kind: 'cube', n },
    });
  },
]);

function stairWays(n, steps, bad = []) {
  const w = [1];
  for (let i = 1; i <= n; i++) w[i] = bad.includes(i) ? 0 : steps.reduce((a, k) => a + (i - k >= 0 ? w[i - k] : 0), 0);
  return w;
}
const stairs = Z('stair', '剪剪切切', '上樓梯的走法', 3, [
  (rng) => {
    const n = rng.int(4, 8), w = stairWays(n, [1, 2]), ans = w[n];
    return PQ(rng, {
      text: `樓梯有 ${n} 階，每一步可以走 1 階或 2 階。走到頂一共有幾種走法？`,
      ans, traps: [w[n - 1], ans + 1, 2 * n].filter((x) => x !== ans), unit: ' 種',
      hints: [`走到第 ${n} 階，最後一步不是從第 ${n - 1} 階、就是從第 ${n - 2} 階上來。`, '第 k 階的走法 = 第 k−1 階 + 第 k−2 階。'],
      explain: `1、2、3、5、8、13…（每個數是前兩個的和）：第 ${n} 階有 ${ans} 種。`,
      steps: range(1, n).map((k) => ({ say: `第 ${k} 階：`, eq: `${w[k]} 種` })), end: `${ans} 種。`,
      play: { kind: 'stairs', n },
    });
  },
  (rng) => {
    const n = rng.int(4, 6), w = stairWays(n, [1, 2, 3]), ans = w[n];
    return PQ(rng, {
      text: `樓梯有 ${n} 階，每一步可以走 1 階、2 階或 3 階。走到頂一共有幾種走法？`,
      ans, traps: [stairWays(n, [1, 2])[n], ans + 2, w[n - 1]], unit: ' 種',
      hints: ['最後一步可能是 1、2 或 3 階。', '第 k 階 = 第 k−1 + 第 k−2 + 第 k−3 階。'],
      explain: `1、2、4、7、13、24…：第 ${n} 階有 ${ans} 種。`,
      steps: range(1, n).map((k) => ({ say: `第 ${k} 階：`, eq: `${w[k]} 種` })), end: `${ans} 種。`,
      play: { kind: 'stairs', n, steps: [1, 2, 3] },
    });
  },
  (rng) => {
    const n = rng.int(6, 8), b = rng.int(2, n - 2), w = stairWays(n, [1, 2], [b]), ans = w[n];
    return PQ(rng, {
      text: `樓梯有 ${n} 階，每一步走 1 階或 2 階，但第 ${b} 階壞掉了不能踩。走到頂一共有幾種走法？`,
      ans, traps: [stairWays(n, [1, 2])[n], ans + 1, ans * 2].filter((x) => x !== ans), unit: ' 種',
      hints: [`第 ${b} 階的走法是 0 種。`, '其他每一階還是「前兩階相加」。'],
      explain: `一階一階算（第 ${b} 階 = 0）：第 ${n} 階有 ${ans} 種。`,
      steps: range(1, n).map((k) => ({ say: `第 ${k} 階：`, eq: `${w[k]} 種` })), end: `${ans} 種。`,
      play: { kind: 'stairs', n, bad: [b] },
    });
  },
]);

function gridWays(w, h, block = []) {
  const g = Array.from({ length: w + 1 }, () => Array(h + 1).fill(0));
  for (let x = 0; x <= w; x++) for (let y = 0; y <= h; y++) {
    if (block.some(([a, b]) => a === x && b === y)) { g[x][y] = 0; continue; }
    g[x][y] = x === 0 && y === 0 ? 1 : (x ? g[x - 1][y] : 0) + (y ? g[x][y - 1] : 0);
  }
  return g;
}
const gridPath = Z('path', '剪剪切切', '最短路線', 3, [
  (rng) => {
    const w = rng.int(2, 4), h = rng.int(2, 3), ans = comb(w + h, w);
    return PQ(rng, {
      text: `棋盤狀的街道，從家（左下角）走到學校（右上角），要往右走 ${w} 格、往上走 ${h} 格。只能往右或往上走，一共有幾條最短路線？`,
      ans, traps: [w * h, w + h, ans + 2], unit: ' 條',
      hints: ['在每個路口寫上「走到這裡有幾種走法」。', '每個路口 = 左邊路口 + 下面路口。'],
      explain: `用「加法」一格一格算到右上角，一共 ${ans} 條。`,
      steps: ss('最下排、最左排：', '都只有 1 種', '其他路口：', '左邊 + 下面', '右上角：', `${ans}`), end: `${ans} 條。`,
      play: { kind: 'gridpath', w, h },
    });
  },
  (rng) => {
    for (;;) {
      const w = rng.int(3, 4), h = rng.int(2, 3), bx = rng.int(1, w - 1), by = rng.int(1, h - 1), g = gridWays(w, h, [[bx, by]]), ans = g[w][h];
      if (!ans) continue;
      return PQ(rng, {
        text: `從左下角走到右上角（往右 ${w} 格、往上 ${h} 格），只能往右或往上。從左下角往右 ${bx} 格、往上 ${by} 格的路口在施工不能走。一共有幾條最短路線？`,
        ans, traps: [comb(w + h, w), ans + 1, comb(w + h, w) - ans].filter((x) => x !== ans && x > 0), unit: ' 條',
        hints: ['施工的路口寫 0。', '其他路口一樣是「左邊 + 下面」。'],
        explain: `施工路口算 0，一格一格加到右上角：${ans} 條。`,
        steps: ss('施工路口：', '0', '其他：', '左邊 + 下面', '右上角：', `${ans}`), end: `${ans} 條。`,
        play: { kind: 'gridpath', w, h, block: [[bx, by]] },
      });
    }
  },
  (rng) => {
    const w = rng.int(3, 4), h = rng.int(2, 3), a = rng.int(1, w - 1), b = rng.int(1, h - 1);
    const p1 = comb(a + b, a), p2 = comb(w - a + h - b, w - a), ans = p1 * p2;
    return PQ(rng, {
      text: `從左下角走到右上角（往右 ${w} 格、往上 ${h} 格），只能往右或往上，而且一定要經過「往右 ${a} 格、往上 ${b} 格」的麵包店。有幾條最短路線？`,
      ans, traps: [p1 + p2, comb(w + h, w), ans + 1].filter((x) => x !== ans), unit: ' 條',
      hints: ['分成兩段：家 → 麵包店、麵包店 → 學校。', '兩段的走法相乘。'],
      explain: `家到麵包店 ${p1} 條，麵包店到學校 ${p2} 條，${p1} × ${p2} = ${ans} 條。`,
      steps: ss('第一段：', `${p1} 條`, '第二段：', `${p2} 條`, '相乘：', `${ans}`), end: `${ans} 條。`,
      play: { kind: 'gridpath', w, h },
    });
  },
]);

const ropeCuts = Z('ropecut', '剪剪切切', '對折剪繩', 2, [
  (rng) => {
    const n = rng.int(1, 3), k = rng.int(2, 3), ans = 2 ** n * k + 1;
    return PQ(rng, {
      text: `一條繩子對折 ${n} 次，然後在不同的地方剪 ${k} 刀。打開來一共有幾段？`,
      ans, traps: [2 ** n * k, 2 ** n + k, (2 ** n + 1) * k], unit: ' 段',
      hints: [`對折 ${n} 次有 ${2 ** n} 股，每刀剪斷 ${2 ** n} 個地方。`, '段數 = 剪斷的地方 + 1。'],
      explain: `${k} × ${2 ** n} = ${2 ** n * k} 個剪斷處，段數 ${ans}。`,
      steps: ss('剪斷處：', `${k} × ${2 ** n} = ${2 ** n * k}`, '段數：', `${ans}`), end: `${ans} 段。`,
      play: { kind: 'fold', mode: 'rope', max: 3, cuts: 3 },
    });
  },
  (rng) => {
    const n = rng.int(1, 3), k = rng.int(2, 4), P = 2 ** n * k + 1;
    return PQ(rng, {
      text: `一條繩子對折 ${n} 次後剪了幾刀，打開來變成 ${P} 段。一共剪了幾刀？`,
      ans: k, traps: [k + 1, P - 1, Math.max(1, k - 1) === k ? k + 2 : k - 1].filter((x) => x !== k), unit: ' 刀',
      hints: [`${P} 段 → 剪斷了 ${P - 1} 個地方。`, `每刀剪斷 ${2 ** n} 個地方。`],
      explain: `(${P} − 1) ÷ ${2 ** n} = ${k} 刀。`,
      steps: ss('剪斷處：', `${P} − 1 = ${P - 1}`, '刀數：', `${P - 1} ÷ ${2 ** n} = ${k}`), end: `${k} 刀。`,
      play: { kind: 'fold', mode: 'rope', max: 3, cuts: 4 },
    });
  },
  (rng) => {
    const n = rng.int(1, 3), ans = 2 ** n;
    return PQ(rng, {
      text: `一條繩子頭尾綁在一起變成一個圈，對折 ${n} 次後剪一刀（剪斷全部）。變成幾段？`,
      ans, traps: [ans + 1, ans - 1, 2 * n], unit: ' 段',
      hints: ['圍成圈的繩子，段數 = 剪斷的地方。', `對折 ${n} 次，一刀剪斷 ${2 ** n} 個地方。`],
      explain: `圈圈剪 ${2 ** n} 個地方就是 ${ans} 段（不用 + 1）。`,
      steps: ss('剪斷處：', `${2 ** n}`, '圈圈：', `段數 = ${ans}`), end: `${ans} 段。`,
      play: { kind: 'rope', len: 12, loop: true },
    });
  },
]);

const divCount = (m) => range(1, m).filter((d) => m % d === 0).length;
const lights = Z('lights', '剪剪切切', '開關燈', 3, [
  (rng) => {
    const n = rng.int(20, 60), ans = Math.floor(Math.sqrt(n));
    return PQ(rng, {
      text: `走廊有 ${n} 盞燈（1～${n} 號），一開始都關著。第 1 個人按所有的燈，第 2 個人按 2 的倍數號的燈，第 3 個人按 3 的倍數號……一共 ${n} 個人。最後亮著幾盞燈？`,
      ans, traps: [ans + 1, Math.floor(n / 2), ans - 1], unit: ' 盞',
      hints: ['一盞燈被按幾次，就是它的號碼有幾個因數。', '按「單數次」的燈才會亮。哪些數的因數有單數個？'],
      explain: `只有平方數（1、4、9、16…）的因數是單數個。${n} 以內有 ${range(1, ans).map((k) => k * k).join('、')}，共 ${ans} 盞。`,
      steps: ss('會亮的：', '因數單數個 = 平方數', `${n} 以內：`, range(1, ans).map((k) => k * k).join('、')), end: `${ans} 盞。`,
      play: { kind: 'doors', n: Math.min(n, 30) },
    });
  },
  (rng) => {
    const k = rng.int(3, 7), ans = k * k;
    return PQ(rng, {
      text: `100 盞燈都關著，第 1 個人按全部，第 2 個人按 2 的倍數號，……第 100 個人按 100 號。最後亮著的燈裡，號碼第 ${k} 小的是幾號？`,
      ans, traps: [2 * k, ans + 1, (k + 1) ** 2], unit: ' 號',
      hints: ['最後亮著的都是平方數。', '1、4、9、16……'],
      explain: `亮著的是平方數：${range(1, k).map((i) => i * i).join('、')}，第 ${k} 個是 ${ans}。`,
      steps: ss('亮著的：', '平方數', `第 ${k} 個：`, `${k} × ${k} = ${ans}`), end: `${ans} 號。`,
      play: { kind: 'doors', n: 30 },
    });
  },
  (rng) => {
    const m = rng.int(10, 30), d = divCount(m);
    return PQ(rng, {
      text: `同樣的開關燈遊戲（第 k 個人按 k 的倍數號的燈）。${m} 號燈一共被按了幾次？最後是亮還是暗？`,
      ans: `${d} 次，${d % 2 ? '亮' : '暗'}`, wrongs: [`${d} 次，${d % 2 ? '暗' : '亮'}`, `${d + 1} 次，${d % 2 ? '暗' : '亮'}`, `${Math.max(d - 1, 1) === d ? d + 2 : d - 1} 次，${(d + 1) % 2 ? '亮' : '暗'}`],
      hints: [`第 k 個人會按 ${m} 號燈，表示 k 是 ${m} 的因數。`, `${m} 的因數有：${range(1, m).filter((x) => m % x === 0).join('、')}。`],
      explain: `${m} 的因數有 ${d} 個，所以被按 ${d} 次；${d % 2 ? '單數次 → 亮' : '雙數次 → 暗'}。`,
      steps: ss('因數：', range(1, m).filter((x) => m % x === 0).join('、'), '次數：', `${d}`, '結果：', d % 2 ? '亮' : '暗'), end: `${d} 次，${d % 2 ? '亮' : '暗'}。`,
      play: { kind: 'doors', n: Math.max(m, 20) },
    });
  },
]);

// ======================= 想清楚再答 =======================
const surplus = Z('surplus', '想清楚再答', '分東西（盈虧）', 2, [
  (rng) => {
    const a = rng.int(3, 6), b = a + rng.int(1, 3), p = rng.int(5, 12), x = rng.int(2, 10), y = (b - a) * p - x;
    if (y <= 0) return surplus.variants[0](rng);
    const tot = a * p + x;
    return PQ(rng, {
      text: `萊德分骨頭餅乾給狗狗：每隻分 ${a} 塊，會多 ${x} 塊；每隻分 ${b} 塊，會少 ${y} 塊。有幾隻狗狗？`,
      ans: p, traps: [p + 1, p - 1, x + y], unit: ' 隻',
      hints: [`兩種分法相差 ${x} + ${y} = ${x + y} 塊。`, `每隻多分 ${b - a} 塊，就造成這個差。`],
      explain: `(${x} + ${y}) ÷ (${b} − ${a}) = ${p} 隻（餅乾有 ${tot} 塊）。`,
      steps: ss('總差：', `${x} + ${y} = ${x + y}`, '每隻差：', `${b} − ${a} = ${b - a}`, '隻數：', `${x + y} ÷ ${b - a} = ${p}`), end: `${p} 隻。`,
      play: { kind: 'share', plans: [[a, x], [b, -y]], who: '隻', what: '塊' },
    });
  },
  (rng) => {
    const a = rng.int(3, 6), b = a + rng.int(1, 3), p = rng.int(5, 12), x = (b - a) * p, tot = a * p + x;
    return PQ(rng, {
      text: `老師發鉛筆：每人 ${a} 枝，多 ${x} 枝；每人 ${b} 枝，剛好發完。一共有幾枝鉛筆？`,
      ans: tot, traps: [p, b * p + x, tot - a], unit: ' 枝', max: 9999,
      hints: [`先求人數：${x} ÷ (${b} − ${a})。`, `再算 ${b} × 人數。`],
      explain: `人數 ${x} ÷ ${b - a} = ${p}，鉛筆 ${b} × ${p} = ${tot} 枝。`,
      steps: ss('人數：', `${x} ÷ ${b - a} = ${p}`, '鉛筆：', `${b} × ${p} = ${tot}`), end: `${tot} 枝。`,
      play: { kind: 'share', plans: [[a, x], [b, 0]], what: '枝' },
    });
  },
  (rng) => {
    const a = rng.int(2, 4), b = a + rng.int(1, 2), p = rng.int(6, 12), y = rng.int(1, 5), x = y + (b - a) * p;
    return PQ(rng, {
      text: `分糖果：每人 ${a} 顆，多 ${x} 顆；每人 ${b} 顆，還多 ${y} 顆。有幾個人？`,
      ans: p, traps: [p + 1, Math.round((x + y) / (b - a)), p - 1].filter((v) => v !== p), unit: ' 人',
      hints: ['兩次都有多，差是「多的減多的」。', `(${x} − ${y}) ÷ (${b} − ${a})`],
      explain: `(${x} − ${y}) ÷ (${b} − ${a}) = ${p} 人。`,
      steps: ss('差：', `${x} − ${y} = ${x - y}`, '人數：', `${x - y} ÷ ${b - a} = ${p}`), end: `${p} 人。`,
      play: { kind: 'share', plans: [[a, x], [b, y]], what: '顆' },
    });
  },
]);

const scoreCR = Z('score', '想清楚再答', '假設法', 3, [
  (rng) => {
    const n = rng.int(15, 25), a = rng.int(4, 6), b = rng.int(1, 3), c = rng.int(Math.ceil(n / 2), n - 1), s = a * c - b * (n - c);
    return PQ(rng, {
      text: `問答比賽有 ${n} 題，答對一題得 ${a} 分，答錯（或不答）一題扣 ${b} 分。天天得了 ${s} 分，答對幾題？`,
      ans: c, traps: [c + 1, c - 1, Math.round(s / a)].filter((x) => x !== c), unit: ' 題',
      hints: [`假設全對：${n} × ${a} = ${n * a} 分。`, `每錯一題，少了 ${a} + ${b} = ${a + b} 分。`],
      explain: `全對 ${n * a} 分，差 ${n * a - s} 分，÷ ${a + b} = ${n - c} 題錯，答對 ${c} 題。`,
      steps: ss('全對：', `${n * a}`, '差：', `${n * a} − ${s} = ${n * a - s}`, '錯：', `${n * a - s} ÷ ${a + b} = ${n - c}`, '對：', `${c}`), end: `${c} 題。`,
      play: { kind: 'counter', items: [{ n: '✔ 答對', v: [1, a] }, { n: '✘ 答錯', v: [1, -b] }], labels: ['題', '分數'] },
    });
  },
  (rng) => {
    const n = rng.int(40, 100), a = rng.int(2, 5), b = rng.int(6, 12), k = rng.int(1, 6), s = a * (n - k) - b * k;
    if (s <= 0) return scoreCR.variants[1](rng);
    return PQ(rng, {
      text: `小礫幫忙搬 ${n} 個花瓶，每平安送到一個得 ${a} 元，打破一個不但沒錢，還要賠 ${b} 元。最後拿到 ${s} 元，打破了幾個？`,
      ans: k, traps: [k + 1, k + 2, Math.max(1, k - 1) === k ? k + 3 : k - 1].filter((x) => x !== k), unit: ' 個',
      hints: [`全部平安：${n} × ${a} = ${n * a} 元。`, `每打破 1 個，少 ${a} + ${b} = ${a + b} 元。`],
      explain: `(${n * a} − ${s}) ÷ ${a + b} = ${k} 個。`,
      steps: ss('全部平安：', `${n * a}`, '差：', `${n * a - s}`, '打破：', `${n * a - s} ÷ ${a + b} = ${k}`), end: `${k} 個。`,
      play: { kind: 'counter', items: [{ n: '🏺 平安', v: [1, a] }, { n: '💥 打破', v: [1, -b] }], labels: ['個', '元'] },
    });
  },
  (rng) => {
    const x = rng.int(4, 12), y = rng.int(4, 12), n = x + y, S = 3 * x + 5 * y;
    return PQ(rng, {
      text: `3 元和 5 元的郵票一共 ${n} 張，總共 ${S} 元。5 元郵票有幾張？`,
      ans: y, traps: [x, y + 1, y - 1], unit: ' 張',
      hints: [`假設全部是 3 元：${n} × 3 = ${3 * n} 元。`, '每換一張 5 元，多 2 元。'],
      explain: `(${S} − ${3 * n}) ÷ 2 = ${y} 張。`,
      steps: ss('都是 3 元：', `${3 * n}`, '差：', `${S - 3 * n}`, '5 元：', `${S - 3 * n} ÷ 2 = ${y}`), end: `${y} 張。`,
      play: { kind: 'counter', items: [{ n: '3 元郵票', v: [1, 3] }, { n: '5 元郵票', v: [1, 5] }], labels: ['張', '元'] },
    });
  },
]);

const ageMult = Z('age', '想清楚再答', '年齡倍數', 3, [
  (rng) => {
    for (;;) {
      const k = rng.int(3, 5), j = rng.int(2, k - 1), m = rng.int(3, 15), s = (m * (j - 1)) / (k - j);
      if (!Number.isInteger(s) || s < 4 || s > 15) continue;
      const f = k * s;
      return PQ(rng, {
        text: `今年爸爸的年齡是小孩的 ${k} 倍，${m} 年後爸爸的年齡是小孩的 ${j} 倍。小孩今年幾歲？`,
        ans: s, traps: [s + 1, s - 1, m], unit: ' 歲',
        hints: ['父子年齡差永遠不變。', `今年差是小孩的 ${k - 1} 倍；${m} 年後差是那時小孩的 ${j - 1} 倍。`],
        explain: `${k - 1} × 小孩 = ${j - 1} × (小孩 + ${m})，小孩 = ${s} 歲（爸爸 ${f} 歲）。`,
        steps: ss('差：', `${k - 1} 倍 = ${j - 1} 倍（${m} 年後）`, '小孩：', `${s}`, '檢查：', `${f} + ${m} = ${f + m} = ${j} × ${s + m}`), end: `${s} 歲。`,
        play: { kind: 'age', names: ['爸爸', '小孩'], ages: [f, s] },
      });
    }
  },
  (rng) => {
    for (;;) {
      const f = rng.int(30, 45), s = rng.int(6, 14), k = rng.int(3, 5), x = (k * s - f) / (k - 1);
      if (!Number.isInteger(x) || x < 1 || x >= s) continue;
      return PQ(rng, {
        text: `媽媽今年 ${f} 歲，小孩今年 ${s} 歲。幾年前，媽媽的年齡是小孩的 ${k} 倍？`,
        ans: x, traps: [x + 1, x + 2, Math.abs(x - 1) || x + 3], unit: ' 年',
        hints: [`年齡差 ${f - s} 歲不變。`, `那時差是小孩年齡的 ${k - 1} 倍。`],
        explain: `那時小孩 ${f - s} ÷ ${k - 1} = ${s - x} 歲，${s} − ${s - x} = ${x} 年前。`,
        steps: ss('差：', `${f - s}`, '那時小孩：', `${f - s} ÷ ${k - 1} = ${s - x}`, '幾年前：', `${x}`), end: `${x} 年前。`,
        play: { kind: 'age', names: ['媽媽', '小孩'], ages: [f - x, s - x] },
      });
    }
  },
  (rng) => {
    const s = rng.int(6, 12), k = rng.int(3, 5), S = s * (k + 1);
    return PQ(rng, {
      text: `古威市長和外甥今年的年齡加起來 ${S} 歲，市長的年齡剛好是外甥的 ${k} 倍。外甥幾歲？`,
      ans: s, traps: [S / k === Math.floor(S / k) ? S / k : s + 1, s + 2, Math.round(S / 2)].filter((x) => x !== s), unit: ' 歲',
      hints: [`把外甥當成 1 份，市長是 ${k} 份。`, `一共 ${k + 1} 份 = ${S} 歲。`],
      explain: `${S} ÷ ${k + 1} = ${s} 歲。`,
      steps: ss('份數：', `1 + ${k} = ${k + 1}`, '外甥：', `${S} ÷ ${k + 1} = ${s}`), end: `${s} 歲。`,
      play: { kind: 'age', names: ['市長', '外甥'], ages: [k * s, s] },
    });
  },
]);

const MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const calendar = Z('cal', '想清楚再答', '日期與星期', 2, [
  (rng) => {
    const w = rng.int(0, 6), M = rng.int(2, 6), D = rng.int(1, 28), days = sum(MD.slice(0, M - 1)) + D - 1, ans = (w + days) % 7;
    return PQ(rng, {
      text: `某一年（不是閏年）的 1 月 1 日是星期${WK[w]}。同一年的 ${M} 月 ${D} 日是星期幾？`,
      ans: `星期${WK[ans]}`, wrongs: [1, 2, 6].map((d) => `星期${WK[(ans + d) % 7]}`),
      hints: [`從 1 月 1 日到 ${M} 月 ${D} 日過了幾天？`, '天數除以 7，看餘數往後數幾天。'],
      explain: `過了 ${days} 天，${days} ÷ 7 = ${Math.floor(days / 7)} 餘 ${days % 7}，星期${WK[w]}往後 ${days % 7} 天是星期${WK[ans]}。`,
      steps: ss('過了：', `${days} 天`, '÷ 7：', `餘 ${days % 7}`, '往後數：', `星期${WK[ans]}`), end: `星期${WK[ans]}。`,
      play: { kind: 'week', start: w },
    });
  },
  (rng) => {
    const w = rng.int(0, 6), N = rng.int(100, 1000), ans = (w + N) % 7;
    return PQ(rng, {
      text: `今天是星期${WK[w]}。再過 ${N} 天是星期幾？`,
      ans: `星期${WK[ans]}`, wrongs: [1, 6, 3].map((d) => `星期${WK[(ans + d) % 7]}`),
      hints: ['每過 7 天，星期又一樣。', `${N} ÷ 7 的餘數是多少？`],
      explain: `${N} ÷ 7 = ${Math.floor(N / 7)} 餘 ${N % 7}，星期${WK[w]}往後 ${N % 7} 天：星期${WK[ans]}。`,
      steps: ss('除以 7：', `${N} = 7 × ${Math.floor(N / 7)} + ${N % 7}`, '往後：', `${N % 7} 天`), end: `星期${WK[ans]}。`,
      play: { kind: 'week', start: w },
    });
  },
  (rng) => {
    const w = rng.int(0, 6);
    return PQ(rng, {
      text: `某個月有 30 天，這個月剛好有 5 個星期${WK[w]}和 5 個星期${WK[(w + 1) % 7]}。這個月 1 日是星期幾？`,
      ans: `星期${WK[w]}`, wrongs: [6, 1, 5].map((d) => `星期${WK[(w + d) % 7]}`),
      hints: ['30 天 = 4 個星期 + 2 天。', '多出來的 2 天就是 1 日和 2 日的星期。'],
      explain: `30 = 28 + 2，多出來的是 1 日、2 日。要有 5 個星期${WK[w]}、星期${WK[(w + 1) % 7]}，1 日就是星期${WK[w]}。`,
      steps: ss('30 天：', '4 週 + 2 天', '多的 2 天：', `星期${WK[w]}、星期${WK[(w + 1) % 7]}`, '1 日：', `星期${WK[w]}`), end: `星期${WK[w]}。`,
      play: { kind: 'week', start: w },
    });
  },
]);

const pigeon2 = Z('pigeon', '想清楚再答', '抽屜原理', 3, [
  (rng) => {
    const k = rng.int(2, 4), ans = 12 * (k - 1) + 1;
    return PQ(rng, {
      text: `至少要幾個人，才能保證其中一定有 ${k} 個人是同一個月出生的？`,
      ans, traps: [12 * k, 12 * (k - 1), 12 + k], unit: ' 人',
      hints: [`最倒楣：每個月都剛好 ${k - 1} 人。`, `12 × ${k - 1} 人還不夠，再多 1 人就一定有 ${k} 人同月。`],
      explain: `12 × ${k - 1} + 1 = ${ans} 人。`,
      steps: ss('最倒楣：', `12 × ${k - 1} = ${12 * (k - 1)}`, '再 1 人：', `${ans}`), end: `${ans} 人。`,
      play: { kind: 'bag', colors: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'], unit: '人' },
    });
  },
  (rng) => {
    const k = rng.int(2, 5), ans = 4 * (k - 1) + 1;
    return PQ(rng, {
      text: `撲克牌有 4 種花色（♠♥♦♣，每種 13 張）。閉著眼睛抽，至少要抽幾張才能保證有 ${k} 張同花色？`,
      ans, traps: [4 * k, 4 * (k - 1), 13 + k], unit: ' 張',
      hints: [`最倒楣：每種花色各 ${k - 1} 張。`, '再抽 1 張就一定有一種湊滿。'],
      explain: `4 × ${k - 1} + 1 = ${ans} 張。`,
      steps: ss('最倒楣：', `4 × ${k - 1} = ${4 * (k - 1)}`, '再 1 張：', `${ans}`), end: `${ans} 張。`,
      play: { kind: 'bag', colors: ['♠', '♥', '♦', '♣'], unit: '張' },
    });
  },
  (rng) => {
    const n = rng.int(3, 7), m = rng.int(n + 2, 4 * n), ans = Math.ceil(m / n);
    return PQ(rng, {
      text: `把 ${m} 顆球放進 ${n} 個盒子。不管怎麼放，一定有一個盒子至少有幾顆球？`,
      ans, traps: [Math.floor(m / n) === ans ? ans + 1 : Math.floor(m / n), ans + 2, m - n], unit: ' 顆',
      hints: ['盡量平均放，最多的那盒最少是幾顆？', `${m} ÷ ${n}，有餘數就要進位。`],
      explain: `${m} ÷ ${n} = ${Math.floor(m / n)} 餘 ${m % n}${m % n ? `，餘下的球一定會讓某盒變成 ${ans} 顆` : ''}：至少 ${ans} 顆。`,
      steps: ss('平均：', `${m} ÷ ${n} = ${Math.floor(m / n)} … ${m % n}`, '至少：', `${ans}`), end: `${ans} 顆。`,
      play: { kind: 'group', n: m, cap: Math.ceil(m / n), emoji: '⚽', box: '📦' },
    });
  },
]);

const polygon = Z('poly', '想清楚再答', '連線與對角線', 2, [
  (rng) => {
    const n = rng.int(5, 10), ans = (n * (n - 3)) / 2;
    return PQ(rng, {
      text: `一個 ${n} 邊形有幾條對角線？`,
      ans, traps: [C2(n), n * (n - 3), ans + 1], unit: ' 條',
      hints: [`每個頂點可以連到 ${n} − 3 個不相鄰的頂點。`, '每條對角線被兩端各算一次。'],
      explain: `${n} × ${n - 3} ÷ 2 = ${ans} 條。`,
      steps: ss('每個頂點：', `${n - 3} 條`, '全部：', `${n} × ${n - 3} ÷ 2 = ${ans}`), end: `${ans} 條。`,
      play: { kind: 'connect', names: range(1, Math.min(n, 9)).map(String) },
    });
  },
  (rng) => {
    const n = rng.int(5, 9), ans = comb(n, 3);
    return PQ(rng, {
      text: `圓上有 ${n} 個點。任選 3 個點連成三角形，一共可以畫出幾個不同的三角形？`,
      ans, traps: [C2(n), n * 3, ans + n], unit: ' 個',
      hints: ['從 n 個點挑 3 個，順序不重要。', `${n} × ${n - 1} × ${n - 2} ÷ 6`],
      explain: `${n} × ${n - 1} × ${n - 2} ÷ (3 × 2 × 1) = ${ans} 個。`,
      steps: ss('挑 3 個（有順序）：', `${n} × ${n - 1} × ${n - 2} = ${n * (n - 1) * (n - 2)}`, '同一組算了 6 次：', `÷ 6 = ${ans}`), end: `${ans} 個。`,
      play: { kind: 'connect', names: range(1, n).map(String) },
    });
  },
  (rng) => {
    const n = rng.int(6, 12), M = C2(n);
    return PQ(rng, {
      text: `聚會上每兩個人都握一次手，一共握了 ${M} 次。有幾個人參加？`,
      ans: n, traps: [n + 1, n - 1, Math.round(M / 2)], unit: ' 人',
      hints: ['人數 × (人數 − 1) ÷ 2 = 握手次數。', `${M} × 2 = ${2 * M}，哪兩個連續的數相乘是 ${2 * M}？`],
      explain: `${n} × ${n - 1} = ${2 * M}，所以有 ${n} 人。`,
      steps: ss('× 2：', `${2 * M}`, '連續兩數：', `${n} × ${n - 1}`), end: `${n} 人。`,
      play: { kind: 'connect', names: pick(rng, 7) },
    });
  },
]);

const digitsCount = Z('digits', '想清楚再答', '頁碼的數字', 3, [
  (rng) => {
    const n = rng.int(100, 300), ans = 9 + 180 + 3 * (n - 99);
    return PQ(rng, {
      text: `一本書有 ${n} 頁（從第 1 頁開始），印頁碼一共要用幾個數字？`,
      ans, traps: [3 * n, ans - 9, ans + 3], unit: ' 個', max: 99999,
      hints: ['分三段：1～9、10～99、100 以上。', '每段的頁數 × 每頁的數字個數。'],
      explain: `9 × 1 + 90 × 2 + ${n - 99} × 3 = 9 + 180 + ${3 * (n - 99)} = ${ans} 個。`,
      steps: ss('1～9：', '9', '10～99：', '180', `100～${n}：`, `${n - 99} × 3 = ${3 * (n - 99)}`, '合計：', `${ans}`), end: `${ans} 個。`,
      play: { kind: 'pages', start: 99 },
    });
  },
  (rng) => {
    const n = rng.int(100, 400), D = 9 + 180 + 3 * (n - 99);
    return PQ(rng, {
      text: `一本書的頁碼一共用了 ${D} 個數字（從第 1 頁開始）。這本書有幾頁？`,
      ans: n, traps: [Math.round(D / 3), n + 9, n - 1], unit: ' 頁', max: 9999,
      hints: ['前 99 頁用了 9 + 180 = 189 個數字。', `剩下 ${D - 189} 個數字，每頁 3 個。`],
      explain: `(${D} − 189) ÷ 3 = ${n - 99} 頁，99 + ${n - 99} = ${n} 頁。`,
      steps: ss('前 99 頁：', '189 個', '三位數頁：', `(${D} − 189) ÷ 3 = ${n - 99}`, '一共：', `${n}`), end: `${n} 頁。`,
      play: { kind: 'pages', start: 99 },
    });
  },
  (rng) => {
    const n = rng.int(100, 130), ans = range(1, n).map(String).join('').split('').filter((x) => x === '1').length;
    return PQ(rng, {
      text: `從 1 寫到 ${n}，數字「1」一共寫了幾次？`,
      ans, traps: [ans - 1, ans + 10, ans - 11], unit: ' 次',
      hints: ['分開數個位、十位、百位的 1。', '100 以上每個數的百位都是 1。'],
      explain: `個位 1：${range(1, n).filter((x) => x % 10 === 1).length} 次；十位 1：${range(1, n).filter((x) => Math.floor(x / 10) % 10 === 1).length} 次；百位 1：${range(1, n).filter((x) => x >= 100).length} 次。共 ${ans} 次。`,
      steps: ss('個位：', `${range(1, n).filter((x) => x % 10 === 1).length}`, '十位：', `${range(1, n).filter((x) => Math.floor(x / 10) % 10 === 1).length}`, '百位：', `${range(1, n).filter((x) => x >= 100).length}`), end: `${ans} 次。`,
      play: { kind: 'pages', start: 99 },
    });
  },
]);

// ======================= 推理偵探 =======================
const knights = Z('knight', '推理偵探', '誠實村與說謊村', 3, [(rng) => knightsQ(rng, 3), (rng) => knightsQ(rng, 3), (rng) => knightsQ(rng, 3)]);

const match5 = Z('match', '推理偵探', '五人配對', 3, [
  (rng) => matchPlay(matchQ(rng, {
    n: 5, maxClues: 10, people: NAMES, things: ['畫畫', '游泳', '跳舞', '下棋', '唱歌', '踢球'],
    story: (p, t) => `${p}每人參加一種社團（${t}），每人都不一樣。`, not: (p, t) => `${p}沒有參加${t}`, is: (p, t) => `${p}參加${t}`, ask: (p) => `${p}參加什麼？`, askT: (t) => `誰參加${t}？`,
  })),
  (rng) => matchPlay(matchQ(rng, {
    n: 5, maxClues: 10, people: NAMES, things: ['1 號', '2 號', '3 號', '4 號', '5 號'],
    story: (p, t) => `${p}每人住一間狗屋（${t}），每人都不一樣。`, not: (p, t) => `${p}不住${t}`, ask: (p) => `${p}住幾號？`, askT: (t) => `誰住${t}？`,
  })),
  (rng) => matchPlay(matchQ(rng, {
    n: 4, people: NAMES, things: ['蛋糕', '布丁', '冰淇淋', '餅乾', '果凍'],
    story: (p, t) => `${p}每人帶一種點心（${t}），都不一樣。`, not: (p, t) => `${p}沒有帶${t}`, ask: (p) => `${p}帶了什麼？`, askT: (t) => `誰帶了${t}？`,
  })),
]);

const order5 = Z('order', '推理偵探', '五人排名', 3, [
  (rng) => orderPlay(orderQ(rng, {
    n: 5, items: NAMES, story: (x) => `${x}跑步比賽，沒有同時到的。`,
    before: (a, b) => `${a}比${b}先到`, next: (a, b) => `${a}剛好在${b}後面一名`, isnt: (a, k) => `${a}不是第 ${k + 1} 名`, gap: (a, b) => `${a}和${b}中間隔一個人`,
    ask: (k) => `第 ${k + 1} 名是誰？`, label: (i) => `第 ${i + 1} 名：`,
  }), (i) => `第${i + 1}名`),
  (rng) => orderPlay(orderQ(rng, {
    n: 5, items: NAMES, story: (x) => `${x}住在 1～5 樓，每層一位。`,
    before: (a, b) => `${a}住得比${b}低`, next: (a, b) => `${a}住在${b}的樓上一層`, isnt: (a, k) => `${a}不住 ${k + 1} 樓`, gap: (a, b) => `${a}和${b}中間隔一層樓`,
    ask: (k) => `${k + 1} 樓住誰？`, label: (i) => `${i + 1} 樓：`,
  }), (i) => `${i + 1}樓`),
  (rng) => orderPlay(orderQ(rng, {
    n: 5, items: NAMES, story: (x) => `${x}坐成一排（從左到右）。`,
    before: (a, b) => `${a}坐在${b}左邊`, next: (a, b) => `${a}坐在${b}右邊隔壁`, isnt: (a, k) => `${a}不坐第 ${k + 1} 個位子`, gap: (a, b) => `${a}和${b}中間隔一個人`,
    ask: (k) => `從左邊數第 ${k + 1} 個是誰？`, label: (i) => `第 ${i + 1} 個：`,
  }), (i) => `第${i + 1}個`),
]);

const hats = Z('hat', '推理偵探', '猜帽子顏色', 3, (() => {
  const combos = ['前紅、中紅', '前紅、中白', '前白、中紅', '前白、中白'];
  const play = { kind: 'suppose', names: combos, stmts: [{ who: '最後面的人', text: '「我不知道自己戴什麼。」', f: (i) => i !== 3 }, { who: '中間的人', text: '「我也不知道。」', f: (i) => i < 2 }], ask: '點一種「前面兩人」的帽子，看看他們說的話對不對。' };
  const intro = '三個人排成一直列，後面的人看得到前面所有人的帽子，但看不到自己的。一共有 3 頂紅帽、2 頂白帽，三人各戴一頂。';
  return [
    (rng) => PQ(rng, {
      text: `${intro}最後面的人說：「我不知道。」中間的人也說：「我不知道。」最前面的人（什麼都看不到）馬上說他知道了。他戴什麼顏色？`,
      ans: '紅色', wrongs: ['白色', '猜不出來', '紅白都有可能'],
      hints: ['最後面的人如果看到兩頂白帽，就知道自己是紅的。他說不知道，表示前面兩人不是都白。', '中間的人如果看到前面是白的，就知道自己是紅的。'],
      explain: '最後面說不知道 → 前兩人不是都白；中間說不知道 → 最前面不是白的（不然中間就知道自己是紅的）。所以最前面是紅的。',
      steps: ss('最後面不知道：', '前兩人不是都白', '中間不知道：', '最前面不是白', '所以：', '最前面是紅'), end: '紅色。',
      play,
    }),
    (rng) => PQ(rng, {
      text: `${intro}如果最後面的人看到前面兩人都戴白帽，他自己戴什麼顏色？`,
      ans: '紅色', wrongs: ['白色', '猜不出來', '紅白都有可能'],
      hints: ['白帽只有 2 頂。', '兩頂白帽都被前面的人戴走了。'],
      explain: '白帽只有 2 頂，都在前面，所以他一定是紅色。',
      steps: ss('白帽：', '2 頂都在前面', '自己：', '紅色'), end: '紅色。',
      play,
    }),
    (rng) => PQ(rng, {
      text: `${intro}最後面的人說：「我不知道自己的顏色。」從這句話可以知道什麼？`,
      ans: '前面兩人不是都戴白帽', wrongs: ['前面兩人都戴紅帽', '最後面的人戴白帽', '前面兩人都戴白帽'],
      hints: ['什麼情況下最後面的人會「知道」？', '看到兩頂白帽就會知道。'],
      explain: '如果前面兩頂都是白的，他就知道自己是紅的。他說不知道，表示前面兩人不是都白。',
      steps: ss('會知道的情況：', '看到兩頂白', '他不知道：', '前面不是都白'), end: '前面兩人不是都戴白帽。',
      play,
    }),
  ];
})());

const predict = Z('predict', '推理偵探', '猜名次各對一半', 3, [3, 3, 3].map(() => (rng) => {
  for (let t = 0; t < 400; t++) {
    const teams = rng.sample(['紅隊', '藍隊', '綠隊', '黃隊', '白隊'], 4), sol = rng.shuffle(range(0, 3)); // sol[名次] = 隊
    const [a, b, c] = pick(rng, 3);
    const P = perms(range(0, 3));
    const mk = () => {
      const tr = rng.int(0, 3), fT = rng.int(0, 3);
      let k = rng.int(0, 3);
      while (k === tr || sol[k] === fT) k = rng.int(0, 3);
      return [{ team: sol[tr], rank: tr }, { team: fT, rank: k }];
    };
    const preds = [mk(), mk(), mk()].map((p) => rng.shuffle(p));
    const ok = (perm) => preds.every((pp) => pp.filter((q) => perm[q.rank] === q.team).length === 1);
    const good = P.filter(ok);
    if (good.length !== 1) continue;
    if (preds.some((pp) => pp[0].team === pp[1].team || pp[0].rank === pp[1].rank)) continue;
    const askR = rng.int(0, 3), ans = teams[sol[askR]];
    const say = (q) => `${teams[q.team]}第 ${q.rank + 1} 名`;
    return PQ(rng, {
      text: `${teams.join('、')}比賽（沒有同名次）。賽前${a}說：「${say(preds[0][0])}、${say(preds[0][1])}。」${b}說：「${say(preds[1][0])}、${say(preds[1][1])}。」${c}說：「${say(preds[2][0])}、${say(preds[2][1])}。」結果每個人都剛好說對一半。第 ${askR + 1} 名是哪一隊？`,
      ans, wrongs: teams.filter((x) => x !== ans),
      hints: ['先假設某人的前半句對，那後半句就是錯的，看會不會矛盾。', '每個名次只有一隊、每隊只有一個名次。'],
      explain: `名次是：${sol.map((x, i) => `第 ${i + 1} 名${teams[x]}`).join('、')}。檢查每人都剛好對一句。`,
      steps: preds.map((pp, i) => ({ say: `${[a, b, c][i]}：`, eq: pp.map((q) => `${say(q)} ${sol[q.rank] === q.team ? '✓' : '✗'}`).join('　') })), end: `第 ${askR + 1} 名是${ans}。`,
      play: { kind: 'slots', slots: ['第1名', '第2名', '第3名', '第4名'], chips: teams, verify: (put) => preds.map((pp, i) => `<p>${[a, b, c][i]}：對 ${pp.filter((q) => put[q.rank] === q.team).length} 句 ${pp.filter((q) => put[q.rank] === q.team).length === 1 ? '✓' : '✗'}</p>`).join('') },
    });
  }
  throw new Error('predict');
}));

// 密碼鎖：A = 數字對、位置也對；B = 數字對、位置不對
const fb = (g, s) => { let A = 0, B = 0; g.forEach((d, i) => { if (s[i] === d) A++; else if (s.includes(d)) B++; }); return [A, B]; };
const fbText = ([A, B]) => (A + B === 0 ? '沒有一個數字對' : [A ? `${A} 個數字對而且位置也對` : '', B ? `${B} 個數字對但位置不對` : ''].filter(Boolean).join('、'));
const lockCode = Z('lock', '推理偵探', '猜密碼', 3, [
  (rng) => lockQ(rng, 4), (rng) => lockQ(rng, 5), (rng) => lockQ(rng, 5),
]);
function lockQ(rng, maxClues) {
  const all = [];
  for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) for (let c = 0; c < 10; c++) if (a !== b && b !== c && a !== c) all.push([a, b, c]);
  for (let t = 0; t < 300; t++) {
    const sec = rng.pick(all);
    const clues = [];
    let left = all;
    for (let k = 0; k < 40 && left.length > 1 && clues.length < maxClues; k++) {
      const g = rng.pick(all), f = fb(g, sec);
      if (f[0] === 3) continue;
      const nl = left.filter((s) => fb(g, s).join() === f.join());
      if (nl.length < left.length && nl.length >= 1) { clues.push([g, f]); left = nl; }
    }
    if (left.length !== 1) continue;
    const near = all.filter((s) => s.join() !== sec.join()).map((s) => [s, clues.filter(([g, f]) => fb(g, s).join() === f.join()).length]).sort((x, y) => y[1] - x[1]).slice(0, 3).map((x) => x[0].join(''));
    const show = (d) => clues.map(([g, f]) => { const m = fb(g, d); return `<p>${g.join('')}：${fbText(f)} ${m.join() === f.join() ? '✓' : '✗'}</p>`; }).join('');
    return PQ(rng, {
      text: `密碼鎖是 3 個不同的數字。猜猜看：${clues.map(([g, f]) => `「${g.join('')}」${fbText(f)}`).join('；')}。密碼是多少？`,
      ans: sec.join(''), wrongs: near,
      hints: ['先看「沒有一個數字對」的線索，把那些數字劃掉。', '再看「位置也對」的線索，一個一個試。'],
      explain: `只有 ${sec.join('')} 符合每一條線索。`,
      steps: clues.map(([g, f], i) => ({ say: i ? '' : `檢查 ${sec.join('')}：`, eq: `${g.join('')}：${fbText(f)} ✓` })), end: `${sec.join('')}。`,
      play: { kind: 'dials', n: 3, show },
    });
  }
  throw new Error('lock');
}

const culprit = Z('culprit', '推理偵探', '誰偷吃了蛋糕', 2, [
  (rng) => liarMid(rng, 'oneTrue', '蛋糕被偷吃了', '偷吃'),
  (rng) => liarMid(rng, 'oneFalse', '蛋糕被偷吃了', '偷吃'),
  (rng) => liarMid(rng, rng.pick(['oneTrue', 'oneFalse']), '窗戶被球打破了', '打破'),
]);

// ======================= 數字魔術 =======================
const LOSHU = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
function magicSq(rng, off, step) {
  let g = LOSHU.map((r) => r.map((v) => off + (v - 1) * step));
  if (rng.chance(0.5)) g = g.map((r) => [...r].reverse());
  if (rng.chance(0.5)) g = g[0].map((_, j) => g.map((r) => r[j]));
  if (rng.chance(0.5)) g = [...g].reverse();
  return g;
}
const tab3 = (g, ask) => `<table class="gtab">${g.map((r, i) => `<tr>${r.map((v, j) => `<td>${ask && ask[0] === i && ask[1] === j ? '？' : v ?? ''}</td>`).join('')}</tr>`).join('')}</table>`;
const magicAP = Z('magic', '數字魔術', '魔方陣', 3, [
  (rng) => {
    const off = rng.int(1, 5), d = rng.int(2, 4), g = magicSq(rng, off, d), S = 3 * g[1][1];
    const list = range(0, 8).map((i) => off + i * d);
    return PQ(rng, {
      text: `把 ${list.join('、')} 填進九宮格，讓每一排、每一行、兩條斜線的和都一樣。這個和是多少？`,
      ans: S, traps: [sum(list), S + d, S - d], max: 9999,
      hints: [`九個數加起來是 ${sum(list)}。`, '三排剛好用完九個數。'],
      explain: `${sum(list)} ÷ 3 = ${S}。`,
      steps: ss('總和：', `${sum(list)}`, '每排：', `${sum(list)} ÷ 3 = ${S}`), end: `${S}。`,
      play: { kind: 'fill', mode: 'magic', grid: g.map((r, i) => r.map((v, j) => (i === 1 && j === 1 ? v : null))) },
    });
  },
  (rng) => {
    const off = rng.int(1, 9), d = rng.int(1, 3), g = magicSq(rng, off, d), c = g[1][1];
    const [r, k] = rng.pick([[0, 0], [0, 2], [2, 0], [2, 2]]), v = g[r][k], opp = g[2 - r][2 - k];
    return PQ(rng, {
      text: `一個三階魔方陣（每排、每行、斜線的和都一樣）的四個角落裡，有一個角是 ${v}，它斜對面的角是 ${opp}。正中間是多少？`,
      ans: c, traps: [v + opp, c + 1, Math.abs(opp - v)].filter((x) => x !== c), max: 999,
      hints: ['三階魔方陣中，斜對面的兩數加起來 = 中間的 2 倍。', `(${v} + ${opp}) ÷ 2`],
      explain: `斜線：${v} + 中 + ${opp} = 3 × 中，所以 ${v} + ${opp} = 2 × 中，中間 = ${c}。`,
      steps: ss('斜對角：', `${v} + ${opp} = ${v + opp}`, '中間：', `${v + opp} ÷ 2 = ${c}`), end: `${c}。`,
      play: { kind: 'fill', mode: 'magic', grid: g.map((row, i) => row.map((x, j) => ((i === r && j === k) || (i === 2 - r && j === 2 - k) ? x : null))) },
    });
  },
  (rng) => {
    const off = rng.int(1, 6), d = rng.int(2, 3), g = magicSq(rng, off, d);
    const ask = [rng.pick([0, 2]), 1];
    if (rng.chance(0.5)) ask.reverse();
    const shown = g.map((r, i) => r.map((v, j) => ((i + j) % 2 === 0 ? v : null)));
    const ans = g[ask[0]][ask[1]];
    return PQ(rng, {
      text: `九宮格魔方陣只剩下四個角和正中間的數字（看圖）。「？」要填多少？`,
      visual: tab3(shown.map((r, i) => r.map((v, j) => v)), ask),
      ans, traps: [ans + d, ans - d, 3 * g[1][1] - ans].filter((x) => x !== ans && x > 0), max: 999,
      hints: [`魔方陣的和 = 3 × 中間 = ${3 * g[1][1]}。`, '「？」所在的那一排，兩個角都知道了。'],
      explain: `和是 ${3 * g[1][1]}，那一排的兩個角加起來 ${3 * g[1][1] - ans}，所以「？」= ${ans}。`,
      steps: ss('和：', `3 × ${g[1][1]} = ${3 * g[1][1]}`, '？：', `${3 * g[1][1]} − ${3 * g[1][1] - ans} = ${ans}`), end: `${ans}。`,
      play: { kind: 'fill', mode: 'magic', grid: shown },
    });
  },
]);

const sudokuH = Z('sudoku', '數字魔術', '數獨挑戰', 3, [5, 6, 5].map((gv, vi) => (rng) => {
  const S = sudoku(rng, { size: 4, givens: gv, naked: vi === 1 });
  const [r, c] = S.ask, ans = S.sol[r][c];
  return PQ(rng, {
    text: '四宮格數獨：每一橫排、每一直行、每個 2×2 粗框都要有 1～4。「？」要填多少？（可能要先填出別的格子）',
    visual: `<table class="gtab sudoku">${S.puzzle.map((row, i) => `<tr>${row.map((v, j) => `<td>${i === r && j === c ? '？' : v || ''}</td>`).join('')}</tr>`).join('')}</table>`,
    ans, traps: [1, 2, 3, 4].filter((x) => x !== ans),
    hints: ['先找「只差一個數字」的排、行或框，把它填好。', '填好一格，別的格子就會跟著變簡單。'],
    explain: `一格一格推下去，「？」是 ${ans}。完整的答案：${S.sol.map((x) => x.join('')).join(' / ')}。`,
    steps: S.sol.map((row, i) => ({ say: i ? '' : '完整的答案：', eq: row.join('　') })), end: `${ans}。`,
    play: { kind: 'fill', mode: 'sudoku', grid: S.puzzle.map((row) => row.map((v) => v || null)), size: '1～4' },
  });
}));

const pyramid = Z('pyr', '數字魔術', '數字金字塔', 3, [
  (rng) => {
    const b = range(1, 4).map(() => rng.int(1, 9)), top = b[0] + 3 * b[1] + 3 * b[2] + b[3], k = rng.int(1, 2);
    return PQ(rng, {
      text: `四層數字金字塔，每一格等於下面兩格的和。最上面是 ${top}，最下面一排從左到右是 ${b.map((x, i) => (i === k ? '？' : x)).join('、')}。「？」是多少？`,
      ans: b[k], traps: [b[k] + 1, top - sum(b) + b[k], b[k] + 3].filter((x) => x !== b[k] && x > 0),
      hints: ['最上面 = 左 + 3 × 第二格 + 3 × 第三格 + 右。', '中間兩格各被算了 3 次。'],
      explain: `${top} = ${b[0]} + 3 × ${b[1]} + 3 × ${b[2]} + ${b[3]}，算出「？」= ${b[k]}。`,
      steps: ss('最上面：', `左 + 3 × 二 + 3 × 三 + 右`, '代入：', `${top} = ${b.map((x, i) => (i === 1 || i === 2 ? `3 × ${i === k ? '？' : x}` : `${x}`)).join(' + ')}`, '？：', `${b[k]}`), end: `${b[k]}。`,
      play: { kind: 'fill', mode: 'pyramid', grid: [[top], [null, null], [null, null, null], b.map((x, i) => (i === k ? null : x))] },
    });
  },
  (rng) => {
    const n = rng.int(4, 5), k = rng.int(0, n - 1), ans = comb(n - 1, k);
    return PQ(rng, {
      text: `${n} 層數字金字塔（每一格等於下面兩格的和）。最下面一排從左數第 ${k + 1} 格的數，在算到最上面時一共被加了幾次？`,
      ans, traps: [k + 1, n - 1, ans + 1].filter((x) => x !== ans), unit: ' 次',
      hints: ['最下面一排每一格都放 0，只有那一格放 1，算算看最上面是多少。', '次數會變成 1、3、3、1 或 1、4、6、4、1 這樣的數。'],
      explain: `最下面一排的次數是 ${range(0, n - 1).map((i) => comb(n - 1, i)).join('、')}，第 ${k + 1} 格是 ${ans} 次。`,
      steps: ss('每格被加的次數：', range(0, n - 1).map((i) => comb(n - 1, i)).join('、'), `第 ${k + 1} 格：`, `${ans}`), end: `${ans} 次。`,
      play: { kind: 'fill', mode: 'pyramid', grid: range(1, n).map((r) => Array(r).fill(null)) },
    });
  },
  (rng) => {
    const b = range(1, 4).map(() => rng.int(1, 9)), r2 = [b[0] + b[1], b[1] + b[2], b[2] + b[3]], r1 = [r2[0] + r2[1], r2[1] + r2[2]];
    return PQ(rng, {
      text: `四層數字金字塔（每一格等於下面兩格的和）。第二層是 ${r1.join('、')}，最下面一排的第一格是 ${b[0]}、第二格是 ${b[1]}。最下面第四格是多少？`,
      ans: b[3], traps: [b[3] + 1, b[2], r1[1] - r1[0] + b[3] + 2].filter((x) => x !== b[3] && x > 0),
      hints: [`第三層第一格 = ${b[0]} + ${b[1]} = ${r2[0]}。`, '一路往右、往下推。'],
      explain: `第三層：${r2[0]}，${r1[0]} − ${r2[0]} = ${r2[1]}，${r1[1]} − ${r2[1]} = ${r2[2]}；最下面：${r2[1]} − ${b[1]} = ${b[2]}，${r2[2]} − ${b[2]} = ${b[3]}。`,
      steps: ss('第三層：', r2.join('、'), '最下面：', b.join('、')), end: `${b[3]}。`,
      play: { kind: 'fill', mode: 'pyramid', grid: [[r1[0] + r1[1]], r1, [null, null, null], [b[0], b[1], null, null]] },
    });
  },
]);

const crypt = Z('crypt', '數字魔術', '算式謎', 3, [
  (rng) => {
    for (;;) {
      const a = rng.int(2, 9), b = rng.int(1, a - 1), N = 11 * (a + b), d = a - b;
      if (range(10, 99).filter((x) => Math.floor(x / 10) - (x % 10) === d && x + (x % 10) * 10 + Math.floor(x / 10) === N).length !== 1) continue;
      const ab = 10 * a + b;
      return PQ(rng, {
        text: `兩位數「AB」加上把數字倒過來的「BA」等於 ${N}，而且 A 比 B 大 ${d}。AB 是多少？`,
        ans: ab, traps: [10 * b + a, ab + 1, ab + 10].filter((x) => x !== ab), max: 99,
        hints: ['AB + BA = 11 × (A + B)。', `A + B = ${N} ÷ 11 = ${a + b}，A − B = ${d}。`],
        explain: `A + B = ${a + b}、A − B = ${d}，A = ${a}、B = ${b}，AB = ${ab}。`,
        steps: ss('A + B：', `${N} ÷ 11 = ${a + b}`, 'A：', `(${a + b} + ${d}) ÷ 2 = ${a}`, 'AB：', `${ab}`), end: `${ab}。`,
        play: { kind: 'dials', n: 2, show: (dd) => `<p>${dd.join('')} + ${[...dd].reverse().join('')} = ${10 * dd[0] + dd[1] + 10 * dd[1] + dd[0]}</p>` },
      });
    }
  },
  (rng) => {
    const a = rng.int(1, 9), k = rng.pick([3, 37]);
    return PQ(rng, {
      text: `「AAA」是三個數字都一樣的三位數（像 ${a}${a}${a}）。AAA ÷ A 一定等於多少？`,
      ans: 111, traps: [100, 3, 37], max: 999,
      hints: [`試試看：${a}${a}${a} ÷ ${a}。`, 'AAA = A × 111。'],
      explain: `AAA = A × 100 + A × 10 + A = A × 111，所以 AAA ÷ A = 111。`,
      steps: ss('拆開：', `${a}${a}${a} = ${a} × 111`, '除以 A：', '111'), end: '111。',
      play: { kind: 'dials', n: 1, show: (dd) => (dd[0] ? `<p>${dd[0]}${dd[0]}${dd[0]} ÷ ${dd[0]} = ${(111 * dd[0]) / dd[0]}</p>` : '<p>A 不能是 0</p>') },
    });
  },
  (rng) => {
    const [k, ans] = rng.pick([[4, 2178], [9, 1089]]);
    return PQ(rng, {
      text: `四位數「ABCD」乘以 ${k} 等於「DCBA」（數字順序倒過來）。ABCD 是多少？`,
      ans, traps: [ans === 2178 ? 1089 : 2178, ans + 10, [...String(ans)].reverse().join('') * 1], max: 9999,
      hints: [`A × ${k} 還是四位數，A 只能是 ${k === 4 ? '1 或 2' : '1'}。`, `DCBA 的個位是 A，${k === 4 ? 'A 是雙數，所以 A = 2' : 'A = 1，D × 9 的個位是 1，D = 9'}。`],
      explain: `${ans} × ${k} = ${ans * k}，剛好倒過來。`,
      steps: ss('A：', `${String(ans)[0]}`, 'D：', `${String(ans)[3]}`, '檢查：', `${ans} × ${k} = ${ans * k}`), end: `${ans}。`,
      play: { kind: 'dials', n: 4, init: [String(ans)[0] * 1, 0, 0, String(ans)[3] * 1], show: (dd) => `<p>${dd.join('')} × ${k} = ${+dd.join('') * k}　倒過來是 ${[...dd].reverse().join('')}${+dd.join('') * k === +[...dd].reverse().join('') ? ' 🎉' : ''}</p>` },
    });
  },
]);

const fillOps = Z('ops', '數字魔術', '填運算符號', 3, [4, 4, 5].map((n) => (rng) => {
  const OPS = ['+', '−', '×'];
  for (;;) {
    const nums = range(1, n).map(() => rng.int(1, 9));
    const val = (sg) => { const t = [nums[0]], s = []; sg.forEach((o, i) => { if (o === '×') t[t.length - 1] *= nums[i + 1]; else { s.push(o); t.push(nums[i + 1]); } }); return t.reduce((a, x, i) => (i ? (s[i - 1] === '+' ? a + x : a - x) : x), 0); };
    const all = [];
    const rec = (a) => { if (a.length === n - 1) { all.push(a); return; } OPS.forEach((o) => rec([...a, o])); };
    rec([]);
    const signs = rng.pick(all.filter((s) => s.includes('×')));
    const T = val(signs);
    if (T < 0) continue;
    const good = all.filter((s) => val(s) === T);
    if (good.length !== 1) continue;
    const bad = rng.shuffle(all.filter((s) => val(s) !== T)).slice(0, 3);
    const show = (s) => nums.map((x, i) => (i ? ` ${s[i - 1]} ${x}` : `${x}`)).join('');
    return PQ(rng, {
      text: `在 ${nums.join(' □ ')} = ${T} 的 □ 裡填「+」「−」「×」（先乘後加減），讓算式成立。要怎麼填？`,
      ans: `${show(signs)} = ${T}`, wrongs: bad.map((s) => `${show(s)} = ${T}`),
      hints: ['記得先算乘法，再從左到右算加減。', '每個選項都算算看。'],
      explain: `${show(signs)}：先乘再加減，剛好等於 ${T}。`,
      steps: ss('先乘後加減：', `${show(signs)} = ${T}`), end: `${show(signs)} = ${T}。`,
      play: { kind: 'ops', nums, ops: OPS, target: T },
    });
  }
}));

const consec = Z('consec', '數字魔術', '連續數的和', 2, [
  (rng) => {
    const a = rng.int(5, 40), S = 3 * a + 3;
    return PQ(rng, {
      text: `三個連續的整數加起來是 ${S}。最小的數是多少？`,
      ans: a, traps: [a + 1, a + 2, a - 1], max: 999,
      hints: ['三個連續數，中間那個是平均數。', `${S} ÷ 3 是中間的數。`],
      explain: `中間 ${S} ÷ 3 = ${a + 1}，最小 ${a}。`,
      steps: ss('中間：', `${S} ÷ 3 = ${a + 1}`, '最小：', `${a}`), end: `${a}。`,
      play: { kind: 'pick', items: range(a - 2, a + 4).map((v) => ({ n: String(v), v })) },
    });
  },
  (rng) => {
    const a = rng.int(5, 30), S = 5 * a + 10;
    return PQ(rng, {
      text: `五個連續的整數加起來是 ${S}。最大的數是多少？`,
      ans: a + 4, traps: [a + 2, a + 3, a + 5], max: 999,
      hints: ['五個連續數，中間（第三個）是平均。', `${S} ÷ 5 = ${a + 2}。`],
      explain: `中間 ${a + 2}，最大是 ${a + 2} + 2 = ${a + 4}。`,
      steps: ss('中間：', `${S} ÷ 5 = ${a + 2}`, '最大：', `${a + 4}`), end: `${a + 4}。`,
      play: { kind: 'pick', items: range(a - 1, a + 6).map((v) => ({ n: String(v), v })) },
    });
  },
  (rng) => {
    const a = 2 * rng.int(3, 20) + 1, S = 3 * a + 6;
    return PQ(rng, {
      text: `三個連續的奇數加起來是 ${S}。最大的是多少？`,
      ans: a + 4, traps: [a + 2, a + 3, a + 6], max: 999,
      hints: ['連續奇數每個差 2。', `中間的數 = ${S} ÷ 3 = ${a + 2}。`],
      explain: `中間 ${a + 2}，三個數是 ${a}、${a + 2}、${a + 4}。`,
      steps: ss('中間：', `${S} ÷ 3 = ${a + 2}`, '三個數：', `${a}、${a + 2}、${a + 4}`), end: `${a + 4}。`,
      play: { kind: 'pick', items: range(0, 6).map((i) => a - 4 + 2 * i).filter((v) => v > 0).map((v) => ({ n: String(v), v })) },
    });
  },
]);

// ======================= 火柴棒 =======================
const move2 = Z('move', '火柴棒', '移動一根（兩位數）', 3, [(rng) => moveQ(rng, 20, 40), (rng) => moveQ(rng, 20, 40), (rng) => moveQ(rng, 30, 60)]);
const fixHard = Z('fix', '火柴棒', '拿走或加上一根', 3, [(rng) => fixQ(rng, 'remove', 20, 40), (rng) => fixQ(rng, 'add', 20, 40), (rng) => fixQ(rng, rng.pick(['remove', 'add']), 30, 60)]);

const triGrid = Z('trigrid', '火柴棒', '三角形格子', 3, [
  (rng) => {
    const n = rng.int(2, 5), ans = (3 * n * (n + 1)) / 2;
    return PQ(rng, {
      text: `用火柴排一個大三角形，每邊分成 ${n} 段，裡面都是小三角形（像三角形的方格紙）。一共要幾根火柴？`,
      ans, traps: [3 * n * n, n * n, ans + n], unit: ' 根',
      hints: ['每一個「朝上」的小三角形用 3 根，而且火柴都不共用。', `朝上的小三角形有 1 + 2 + … + ${n} 個。`],
      explain: `朝上的小三角形 ${(n * (n + 1)) / 2} 個，每個 3 根：${ans} 根。`,
      steps: ss('朝上的小三角形：', `1 + … + ${n} = ${(n * (n + 1)) / 2}`, '火柴：', `× 3 = ${ans}`), end: `${ans} 根。`,
      play: { kind: 'trigrid', n: 2 },
    });
  },
  (rng) => {
    const n = rng.int(2, 6), ans = n * n;
    return PQ(rng, {
      text: `大三角形每邊分成 ${n} 段，畫成三角形格子。裡面最小的小三角形一共有幾個？`,
      ans, traps: [(n * (n + 1)) / 2, 2 * n, ans + n], unit: ' 個',
      hints: ['一排一排數：第 1 排 1 個、第 2 排 3 個、第 3 排 5 個……', '1 + 3 + 5 + … 是平方數。'],
      explain: `${range(1, n).map((k) => 2 * k - 1).join(' + ')} = ${ans} 個。`,
      steps: range(1, n).map((k) => ({ say: `第 ${k} 排：`, eq: `${2 * k - 1} 個` })), end: `${ans} 個。`,
      play: { kind: 'trigrid', n: 2 },
    });
  },
  (rng) => {
    const n = rng.int(2, 4), ans = Math.floor((n * (n + 2) * (2 * n + 1)) / 8);
    return PQ(rng, {
      text: `大三角形每邊分成 ${n} 段，畫成三角形格子。圖裡大大小小的三角形一共有幾個？（朝上、朝下都算）`,
      ans, traps: [n * n, ans - 1, ans + 2], unit: ' 個',
      hints: ['先數朝上的：最小的、邊長 2 的、邊長 3 的……', '再數朝下的，不要忘了。'],
      explain: `${n} 段的三角形格子：一共 ${ans} 個三角形（2 段 5 個、3 段 13 個、4 段 27 個）。`,
      steps: ss('2 段：', '5 個', '3 段：', '13 個', '4 段：', '27 個'), end: `${ans} 個。`,
      play: { kind: 'trigrid', n },
    });
  },
]);

const rectCount = Z('rect', '火柴棒', '數長方形', 3, [
  (rng) => {
    const m = rng.int(2, 3), n = rng.int(2, 4), ans = C2(m + 1) * C2(n + 1);
    return PQ(rng, {
      text: `用火柴排成 ${m} × ${n} 的方格。圖裡大大小小的長方形（包括正方形）一共有幾個？`,
      ans, traps: [m * n, C2(m + 1) + C2(n + 1), ans - m * n], unit: ' 個',
      hints: [`長方形要選 2 條橫線（${m + 1} 條裡選 2）和 2 條直線（${n + 1} 條裡選 2）。`, '兩個選法相乘。'],
      explain: `橫線選 2 條：${C2(m + 1)} 種；直線選 2 條：${C2(n + 1)} 種；${C2(m + 1)} × ${C2(n + 1)} = ${ans} 個。`,
      steps: ss('橫線：', `${C2(m + 1)} 種`, '直線：', `${C2(n + 1)} 種`, '相乘：', `${ans}`), end: `${ans} 個。`,
      play: { kind: 'matchgrid' },
    });
  },
  (rng) => {
    const m = rng.int(2, 3), n = rng.int(m + 1, 5), ans = range(1, m).reduce((a, k) => a + (m - k + 1) * (n - k + 1), 0);
    return PQ(rng, {
      text: `用火柴排成 ${m} × ${n} 的方格。圖裡大大小小的正方形一共有幾個？`,
      ans, traps: [m * n, ans + 2, C2(m + 1) * C2(n + 1)], unit: ' 個',
      hints: ['分開數 1 × 1、2 × 2、3 × 3……', `k × k 的有 (${m} − k + 1) × (${n} − k + 1) 個。`],
      explain: range(1, m).map((k) => `${k}×${k}：${(m - k + 1) * (n - k + 1)} 個`).join('、') + `，共 ${ans} 個。`,
      steps: range(1, m).map((k) => ({ say: `${k} × ${k}：`, eq: `${(m - k + 1) * (n - k + 1)} 個` })), end: `${ans} 個。`,
      play: { kind: 'matchgrid' },
    });
  },
  (rng) => {
    const n = rng.int(3, 6), ans = 3 * C2(n + 1);
    return PQ(rng, {
      text: `用火柴排成 2 × ${n} 的方格（2 橫排、${n} 直行）。圖裡大大小小的長方形（包括正方形）一共有幾個？`,
      ans, traps: [2 * C2(n + 1), 2 * n, ans + n], unit: ' 個',
      hints: ['橫線有 3 條，選 2 條有 3 種。', `直線有 ${n + 1} 條，選 2 條有 ${C2(n + 1)} 種。`],
      explain: `3 × ${C2(n + 1)} = ${ans} 個。`,
      steps: ss('橫線選 2：', '3 種', '直線選 2：', `${C2(n + 1)} 種`, '相乘：', `${ans}`), end: `${ans} 個。`,
      play: { kind: 'matchgrid' },
    });
  },
]);

const clockSticks = Z('eclock', '火柴棒', '電子鐘', 3, [
  (rng) => {
    const h = rng.int(0, 23), m = rng.int(0, 59), s = `${String(h).padStart(2, '0')}${String(m).padStart(2, '0')}`, ans = [...s].reduce((a, d) => a + STICKS[+d], 0);
    return PQ(rng, {
      text: `電子鐘的每個數字用 7 段亮條組成（像火柴數字）。現在顯示「${s.slice(0, 2)}:${s.slice(2)}」，四個數字一共亮了幾段？（冒號不算）`,
      visual: matchSvg(s),
      ans, traps: [ans + 1, ans - 1, 28], unit: ' 段',
      hints: ['0、6、9 用 6 段；1 用 2 段；7 用 3 段；4 用 4 段；2、3、5 用 5 段；8 用 7 段。', '四個數字加起來。'],
      explain: `${[...s].map((d) => `${d}：${STICKS[+d]}`).join('、')}，一共 ${ans} 段。`,
      steps: [...s].map((d, i) => ({ say: i ? '' : '每個數字：', eq: `${d} → ${STICKS[+d]} 段` })), end: `${ans} 段。`,
      play: { kind: 'matchdigits' },
    });
  },
  (rng) => PQ(rng, {
    text: '電子鐘顯示「時:分」（00:00～23:59）。一天之中，四個數字亮的段數最少是幾段？',
    ans: 8, traps: [10, 12, 6], unit: ' 段',
    hints: ['亮最少的數字是 1（2 段）。', '11:11 可不可以？'],
    explain: '每個數字最少 2 段（數字 1），11:11 四個都是 1：8 段。',
    steps: ss('最省的數字：', '1（2 段）', '11:11：', '2 × 4 = 8'), end: '8 段。',
    play: { kind: 'matchdigits' },
  }),
  (rng) => PQ(rng, {
    text: '電子鐘顯示「時:分」（00:00～23:59）。一天之中，四個數字亮的段數最多是幾段？',
    ans: 26, traps: [28, 24, 25], unit: ' 段',
    hints: ['8 最多（7 段），但「時」的十位只能是 0、1、2，「分」的十位只能是 0～5。', '時：08 用 6 + 7 = 13 段；分：08 也是 13 段。'],
    explain: '時最多是 08（13 段），分最多是 08（13 段），08:08 一共 26 段。',
    steps: ss('時：', '08 → 13', '分：', '08 → 13', '合計：', '26'), end: '26 段。',
    play: { kind: 'matchdigits' },
  }),
]);

// ======================= 過河與搬運 =======================
const tigers = Z('tiger', '過河與搬運', '大小動物過河', 3, [[3, 2], [4, 3], [5, 3]].map(([n, cap]) => (rng) => {
  const items = [...range(1, n).map((i) => `🐶狗${i}`), ...range(1, n).map((i) => `🐱貓${i}`)];
  const ok = (side) => { for (const s of [0, 1]) { let d = 0, c = 0; side.forEach((x, i) => { if (x === s) i < n ? d++ : c++; }); if (d && c > d) return false; } return true; };
  const r = riverSolve(2 * n, (l) => l.length <= cap, ok);
  return PQ(rng, {
    text: `${n} 隻狗狗和 ${n} 隻貓咪要過河，小船一次最多 ${cap} 隻，都會划船。上岸後不管哪一岸，只要有狗狗，貓咪就不能比狗狗多。最少要划幾趟（去或回都算）？`,
    ans: r.trips, traps: [r.trips + 2, r.trips - 2, r.trips + 1], unit: ' 趟',
    hints: ['一開始先送兩隻貓過去，比較安全。', '回程要選「回來後不會讓這岸出問題」的動物。'],
    explain: `用電腦把每一種走法都試過，最少要 ${r.trips} 趟。`,
    steps: r.path.map((l, i) => ({ say: `第 ${i + 1} 趟${i % 2 ? '（回）' : '（去）'}：`, eq: l.map((j) => items[j]).join('、') })), end: `${r.trips} 趟。`,
    play: { kind: 'river', items, cap, rule: (side) => (ok(side) ? '' : '糟糕！有一岸貓咪比狗狗多，吵起來了！') },
  });
}));

const torch5 = Z('torch', '過河與搬運', '手電筒過橋挑戰', 3, [
  (rng) => {
    const ts = [1, 3, 6, 8, 12], ns = pick(rng, 5), ans = torchMin(ts);
    return PQ(rng, {
      text: `${ns.join('、')}晚上要過橋，一次最多 2 人，只有一支手電筒，一定要拿著才能走。他們過橋各要 ${ts.join('、')} 分鐘（兩人一起走用慢的速度）。最少要幾分鐘？`,
      ans, traps: [ans + 2, ans + 4, sum(ts)], unit: ' 分鐘',
      hints: ['最慢的兩個人一起過，可以省很多時間。', '手電筒最好都由最快的兩個人送回來。'],
      explain: `最好的安排一共 ${ans} 分鐘（最慢的兩人一起走，最快的兩人負責送手電筒）。`,
      steps: ss('最慢兩人：', '一起過', '送手電筒：', '最快的兩人', '最少：', `${ans} 分鐘`), end: `${ans} 分鐘。`,
      play: { kind: 'torch', people: ns.map((n, i) => [n, ts[i]]) },
    });
  },
  (rng) => {
    const a = 1, b = rng.int(2, 3), c = rng.int(7, 10), d = rng.int(11, 15), ts = [a, b, c, d], ns = pick(rng, 4), ans = torchMin(ts), naive = 2 * a + b + c + d;
    return PQ(rng, {
      text: `${ns.join('、')}過橋各要 ${ts.join('、')} 分鐘，一次最多 2 人、要拿手電筒。如果都讓最快的人來回接送要 ${naive} 分鐘。最好的方法最少要幾分鐘？`,
      ans, traps: [naive, ans + 1, ans + 3].filter((x) => x !== ans), unit: ' 分鐘',
      hints: ['讓最慢的兩人一起走。', `先 ${a} 和 ${b} 過去，${a} 回來；${c} 和 ${d} 過去，${b} 回來；最後 ${a} 和 ${b} 過去。`],
      explain: `${b} + ${a} + ${d} + ${b} + ${b} = ${ans} 分鐘，比 ${naive} 分鐘快。`,
      steps: ss(`${a}、${b} 過：`, `${b}`, `${a} 回：`, `${a}`, `${c}、${d} 過：`, `${d}`, `${b} 回：`, `${b}`, `${a}、${b} 過：`, `${b}`, '合計：', `${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'torch', people: ns.map((n, i) => [n, ts[i]]) },
    });
  },
  (rng) => {
    const ts = [1, 2, 5, 10], ns = pick(rng, 4);
    return PQ(rng, {
      text: `${ns.join('、')}過橋各要 1、2、5、10 分鐘，一次最多 2 人、要拿手電筒。想用最少的時間（17 分鐘），第二次「過去」的應該是誰？`,
      ans: '5 分鐘和 10 分鐘的人', wrongs: ['1 分鐘和 5 分鐘的人', '1 分鐘和 10 分鐘的人', '1 分鐘和 2 分鐘的人'],
      hints: ['最慢的兩個人要一起走。', '第一次是 1 和 2 過去，1 回來。'],
      explain: '1、2 過去（2），1 回來（1），5、10 一起過去（10），2 回來（2），1、2 過去（2）：17 分鐘。',
      steps: ss('第一次：', '1、2 過', '第二次：', '5、10 一起過'), end: '5 分鐘和 10 分鐘的人。',
      play: { kind: 'torch', people: ns.map((n, i) => [n, ts[i]]) },
    });
  },
]);

const hanoi2 = Z('hanoi', '過河與搬運', '河內塔進階', 3, [
  (rng) => {
    const n = rng.int(5, 7), ans = 2 ** n - 1;
    return PQ(rng, {
      text: `河內塔有 ${n} 個盤子，最少要搬幾次才能全部搬到另一根柱子？`,
      ans, traps: [2 ** n, n * n, ans - 2], unit: ' 次',
      hints: ['n 個盤子 = 先搬 n−1 個 + 搬最大的 + 再搬 n−1 個。', '1、3、7、15、31……'],
      explain: `每多一個盤子：次數 × 2 + 1。${n} 個要 ${ans} 次。`,
      steps: range(1, n).map((k) => ({ say: `${k} 個：`, eq: `${2 ** k - 1} 次` })), end: `${ans} 次。`,
      play: { kind: 'hanoi', n: 4 },
    });
  },
  (rng) => {
    const n = rng.int(4, 8), M = 2 ** n - 1;
    return PQ(rng, {
      text: `已經知道 ${n} 個盤子的河內塔最少要搬 ${M} 次。那 ${n + 1} 個盤子最少要搬幾次？`,
      ans: 2 * M + 1, traps: [M + 1, 2 * M, M + n + 1], unit: ' 次', max: 99999,
      hints: ['上面 n 個先搬走（M 次），搬最大的（1 次），再把 n 個搬回去（M 次）。', `${M} + 1 + ${M}`],
      explain: `${M} + 1 + ${M} = ${2 * M + 1} 次。`,
      steps: ss('上面的搬開：', `${M}`, '最大的：', '1', '再搬回來：', `${M}`, '合計：', `${2 * M + 1}`), end: `${2 * M + 1} 次。`,
      play: { kind: 'hanoi', n: 4 },
    });
  },
  (rng) => {
    const n = rng.int(3, 6), ans = n % 2 ? 'C 柱（目標柱）' : 'B 柱（中間柱）';
    return PQ(rng, {
      text: `河內塔有 ${n} 個盤子在 A 柱，要用最少的次數搬到 C 柱。第一步要把最小的盤子放到哪一根柱子？`,
      ans, wrongs: [n % 2 ? 'B 柱（中間柱）' : 'C 柱（目標柱）', '放哪裡都一樣', '不能先動最小的'],
      hints: ['動手試試 2 個和 3 個盤子的情況。', '盤子數是單數和雙數時，第一步不一樣。'],
      explain: `${n} 是${n % 2 ? '單數，第一步放 C 柱' : '雙數，第一步放 B 柱'}（用 2 個、3 個盤子試試就會發現）。`,
      steps: ss('2 個盤子：', '第一步放 B', '3 個盤子：', '第一步放 C', `${n} 個：`, ans), end: `${ans}。`,
      play: { kind: 'hanoi', n: Math.min(n, 4) },
    });
  },
]);

function binsMin(ws, cap) {
  const n = ws.length;
  let best = n;
  const go = (i, loads) => {
    if (loads.length >= best) return;
    if (i === n) { best = loads.length; return; }
    for (let k = 0; k < loads.length; k++) if (loads[k] + ws[i] <= cap) { loads[k] += ws[i]; go(i + 1, loads); loads[k] -= ws[i]; }
    loads.push(ws[i]); go(i + 1, loads); loads.pop();
  };
  go(0, []);
  return best;
}
const bins = Z('bins', '過河與搬運', '載重分配', 3, [
  ['箱子', '公斤', '🚚', '卡車', 100, [[40, 60], [30, 50], [20, 45]]],
  ['人', '公斤', '🛗', '電梯', 150, [[35, 80], [30, 70], [40, 75]]],
  ['貨物', '公斤', '⛵', '小船', 10, [[3, 7], [2, 6], [4, 5]]],
].map(([what, u, box, car, cap, ranges]) => (rng) => {
  for (;;) {
    const ws = range(1, rng.int(5, 6)).map(() => { const [a, b] = rng.pick(ranges); return rng.int(a, b); });
    if (ws.some((w) => w > cap)) continue;
    const ans = binsMin(ws, cap), low = Math.ceil(sum(ws) / cap);
    if (ans === ws.length || ans < 3) continue;
    return PQ(rng, {
      text: `${car}一次最多載 ${cap} ${u}。有 ${ws.length} 個${what}，重量是 ${ws.join('、')} ${u}（${what}不能拆開）。最少要載幾趟？`,
      ans, traps: [ans + 1, ws.length, low === ans ? ans + 2 : low].filter((x) => x !== ans), unit: ' 趟',
      hints: [`全部一共 ${sum(ws)} ${u}，至少要 ${low} 趟。`, '先把重的配上剛好放得下的輕的。'],
      explain: `一共 ${sum(ws)} ${u}，最好的配法要 ${ans} 趟。`,
      steps: ss('總重：', `${sum(ws)}`, '至少：', `${sum(ws)} ÷ ${cap} → ${low} 趟`, '最好的配法：', `${ans} 趟`), end: `${ans} 趟。`,
      play: { kind: 'bins', items: ws.map((w, i) => [`${what}${i + 1}`, w]), cap, unit: u, box },
    });
  }
}));

const family = Z('family', '過河與搬運', '一家人過河', 3, [
  [[80, 60, 40, 40], 100], [[70, 50, 30, 30], 80], [[90, 60, 45, 45], 100],
].map(([w, cap]) => (rng) => {
  const names = ['爸爸', '媽媽', '哥哥', '妹妹'];
  const r = riverSolve(4, (l) => sum(l.map((i) => w[i])) <= cap, () => true);
  return PQ(rng, {
    text: `爸爸 ${w[0]} 公斤、媽媽 ${w[1]} 公斤、哥哥 ${w[2]} 公斤、妹妹 ${w[3]} 公斤要過河，小船最多載 ${cap} 公斤，每個人都會划船。最少要划幾趟（去或回都算）？`,
    ans: r.trips, traps: [r.trips + 2, r.trips - 2, r.trips + 1], unit: ' 趟',
    hints: ['兩個小孩可以一起坐。', '看看哪兩個人加起來不超重。'],
    explain: `最少 ${r.trips} 趟：${r.path.map((l) => l.map((j) => names[j]).join('+')).join(' → ')}。`,
    steps: r.path.map((l, i) => ({ say: `第 ${i + 1} 趟${i % 2 ? '（回）' : '（去）'}：`, eq: l.map((j) => names[j]).join('、') })), end: `${r.trips} 趟。`,
    play: { kind: 'river', items: names, cap: 4, w, wcap: cap },
  });
}));

// ======================= 倒水與秤重 =======================
const pour3 = Z('pour3', '倒水與秤重', '三個瓶子分水', 3, [[8, 5, 3], [10, 7, 3], [6, 5, 1]].map((caps) => (rng) => {
  const half = caps[0] / 2, path = pourMulti(caps, [caps[0], 0, 0], (s) => s.filter((x) => x === half).length === 2), n = path.length - 1;
  return PQ(rng, {
    text: `一瓶裝滿 ${caps[0]} 公升的果汁，還有 ${caps[1]} 公升和 ${caps[2]} 公升的空瓶（都沒有刻度，也沒有水龍頭）。只能互相倒來倒去，要分成兩個 ${half} 公升，最少要倒幾次？`,
    ans: n, traps: [n + 1, n + 2, n - 1], unit: ' 次',
    hints: [`先把 ${caps[0]} 公升倒進 ${caps[1]} 公升的瓶子。`, '動手試試看，記錄每一步三瓶的量。'],
    explain: `最少 ${n} 次：${path.map((s) => `(${s.join(', ')})`).join(' → ')}。`,
    steps: path.slice(1).map((s, i) => ({ say: `第 ${i + 1} 次：`, eq: s.join('、') })), end: `${n} 次。`,
    play: { kind: 'pour', caps, init: [caps[0], 0, 0], tap: false },
  });
}));

const pourHard = Z('pour', '倒水與秤重', '量水挑戰', 3, [[5, 8, 2], [6, 11, 4], [3, 8, 1]].map(([A, B, G]) => (rng) => {
  const path = pourSteps(A, B, G), n = path.length - 1;
  return PQ(rng, {
    text: `只有 ${A} 公升和 ${B} 公升的空桶（沒有刻度），旁邊有水龍頭。要量出剛好 ${G} 公升，最少要幾步？（裝滿、倒掉、互倒各算一步）`,
    ans: n, traps: [n + 1, n + 2, n - 1], unit: ' 步',
    hints: [`${G} 可以用 ${A} 和 ${B} 加加減減得到嗎？`, '動手試試，兩種倒法都試試（先裝大的、先裝小的）。'],
    explain: `最少 ${n} 步：${path.map(([x, y]) => `(${x}, ${y})`).join(' → ')}。`,
    steps: path.slice(1).map(([x, y], i) => ({ say: `第 ${i + 1} 步：`, eq: `${x}、${y}` })), end: `${n} 步。`,
    play: { kind: 'pour', caps: [A, B] },
  });
}));

const fake2 = Z('fake', '倒水與秤重', '找假幣挑戰', 3, [
  (rng) => {
    const n = rng.int(10, 81), ans = Math.ceil(Math.log(n) / Math.log(3) - 1e-9);
    return PQ(rng, {
      text: `${n} 枚硬幣裡有 1 枚假的比較輕。用天平最少要秤幾次，才「一定」能找到假幣？`,
      ans, traps: [ans + 1, Math.ceil(Math.log2(n)), ans - 1].filter((x) => x !== ans && x > 0), unit: ' 次',
      hints: ['每次分三堆，秤完只剩其中一堆有嫌疑。', '1 次 3 枚、2 次 9 枚、3 次 27 枚、4 次 81 枚。'],
      explain: `${3 ** (ans - 1)} < ${n} ≤ ${3 ** ans}，所以要 ${ans} 次。`,
      steps: range(1, ans).map((k) => ({ say: `${k} 次：`, eq: `最多 ${3 ** k} 枚` })), end: `${ans} 次。`,
      play: { kind: 'weigh', n: 9, heavy: false },
    });
  },
  (rng) => {
    const n = rng.pick([12, 13, 14, 15, 16, 17, 18]), a = Math.ceil(n / 3), b = n - 2 * a;
    return PQ(rng, {
      text: `${n} 枚硬幣有 1 枚假的比較重。第一次秤時，左右兩邊各放幾枚最好（讓最壞的情況剩最少枚）？`,
      ans: a, traps: [Math.floor(n / 2), a + 1, Math.max(1, a - 1)].filter((x) => x !== a), unit: ' 枚',
      hints: ['分成三堆，越平均越好。', '左右兩堆一定要一樣多。'],
      explain: `左右各 ${a} 枚、旁邊 ${b} 枚，最壞剩 ${Math.max(a, b)} 枚。`,
      steps: ss('分三堆：', `${a}、${a}、${b}`, '最壞剩：', `${Math.max(a, b)} 枚`), end: `${a} 枚。`,
      play: { kind: 'weigh', n: 9, heavy: true },
    });
  },
  (rng) => PQ(rng, {
    text: '4 枚硬幣有 1 枚是假的，但不知道假的比較重還是比較輕。另外給你 1 枚確定是真的硬幣。用天平最少要秤幾次，一定能找出假幣？',
    ans: 2, traps: [1, 3, 4], unit: ' 次',
    hints: ['第一次：左邊放 2 枚可疑的，右邊放 1 枚可疑的 + 1 枚真的。', '平衡 → 假的是沒上天平的那枚，再秤一次就知道輕重。'],
    explain: '第一次 2 對（1 + 真幣）：平衡則假幣是第 4 枚；不平衡則從傾斜方向再比一次就找到。共 2 次。',
    steps: ss('第一次：', '可疑 2 枚 vs 可疑 1 枚 + 真幣', '第二次：', '依結果再比一次'), end: '2 次。',
    play: { kind: 'weigh', n: 5, heavy: null },
  }),
]);

const ternary = (x) => { const d = []; while (x) { let r = x % 3; x = Math.floor(x / 3); if (r === 2) { r = -1; x++; } d.push(r); } return d; };
const weights3 = Z('weights', '倒水與秤重', '最少的砝碼', 3, [
  (rng) => {
    const k = rng.int(3, 4), W = range(0, k - 1).map((i) => 3 ** i), ans = sum(W);
    return PQ(rng, {
      text: `有 ${W.join('、')} 公克的砝碼各一個，可以放天平的兩邊。可以秤出 1 公克到幾公克的每一種重量？`,
      ans, traps: [ans - 1, 2 ** k - 1, ans + 1], unit: ' 公克',
      hints: ['砝碼放東西那邊是「減」，另一邊是「加」。', `最重：${W.join(' + ')}。`],
      explain: `${W.join(' + ')} = ${ans}，中間每一種都能用加減湊出來：1～${ans} 公克。`,
      steps: ss('最重：', `${W.join(' + ')} = ${ans}`, '每一種都可以：', `1～${ans}`), end: `${ans} 公克。`,
      play: { kind: 'pick', items: W.map((v) => ({ n: `${v}g`, v })), twoPan: true, unit: '公克' },
    });
  },
  (rng) => {
    const k = rng.int(4, 5), W = range(0, k - 1).map((i) => 2 ** i), ans = 2 ** k - 1;
    return PQ(rng, {
      text: `有 ${W.join('、')} 公克的砝碼各一個，只能放在天平的同一邊。可以秤出 1 公克到幾公克的每一種重量？`,
      ans, traps: [ans + 1, k * 2, 3 ** k - 1 > 200 ? ans - 2 : (3 ** k - 1) / 2], unit: ' 公克',
      hints: ['每個砝碼用或不用。', `最重是全部加起來。`],
      explain: `${W.join(' + ')} = ${ans}，1～${ans} 都湊得出來。`,
      steps: ss('最重：', `${ans}`, '每一種：', `1～${ans}`), end: `${ans} 公克。`,
      play: { kind: 'pick', items: W.map((v) => ({ n: `${v}g`, v })), unit: '公克' },
    });
  },
  (rng) => {
    const x = rng.int(5, 39), t = ternary(x), used = t.filter((d) => d).length;
    const desc = t.map((d, i) => (d ? `${3 ** i}g ${d > 0 ? '放右邊' : '放左邊'}` : '')).filter(Boolean).join('、');
    return PQ(rng, {
      text: `有 1、3、9、27 公克的砝碼各一個，可以放天平兩邊（東西放左邊）。要秤 ${x} 公克的東西，最少要用幾個砝碼？`,
      ans: used, traps: [4, used + 1, Math.max(1, used - 1)].filter((v) => v !== used), unit: ' 個',
      hints: ['先找最接近的大砝碼，再用小砝碼「補」或「扣」。', '放在東西那一邊的砝碼是「扣」。'],
      explain: `${desc}：右邊 − 左邊的砝碼 = ${x}。用了 ${used} 個。`,
      steps: ss('擺法：', desc, '個數：', `${used}`), end: `${used} 個。`,
      play: { kind: 'pick', items: [1, 3, 9, 27].map((v) => ({ n: `${v}g`, v })), twoPan: true, unit: '公克' },
    });
  },
]);

const scaleAlg = Z('scale', '倒水與秤重', '天平代換', 2, [
  (rng) => {
    const a = rng.int(2, 3), b = rng.int(2, 3), c = rng.int(2, 3);
    return PQ(rng, {
      text: `1 顆西瓜 = ${a} 顆哈密瓜，1 顆哈密瓜 = ${b} 顆鳳梨，1 顆鳳梨 = ${c} 顆蘋果（都是一樣重）。2 顆西瓜等於幾顆蘋果？`,
      ans: 2 * a * b * c, traps: [a * b * c, 2 * (a + b + c), 2 * a * b * c + 2], unit: ' 顆',
      hints: ['一步一步換下去。', `1 西瓜 = ${a} × ${b} × ${c} 蘋果。`],
      explain: `2 × ${a} × ${b} × ${c} = ${2 * a * b * c} 顆蘋果。`,
      steps: ss('1 西瓜：', `${a} × ${b} × ${c} = ${a * b * c} 蘋果`, '2 西瓜：', `${2 * a * b * c}`), end: `${2 * a * b * c} 顆。`,
      play: { kind: 'exchange', start: '🍉', rules: [['🍉', a, '🍈'], ['🍈', b, '🍍'], ['🍍', c, '🍎']] },
    });
  },
  (rng) => {
    const B = rng.int(10, 40), D = rng.int(5, 20), A = B + D, S = A + B;
    return PQ(rng, {
      text: `一顆蘋果和一顆梨子一共重 ${S} 公克，蘋果比梨子重 ${D} 公克。蘋果重幾公克？`,
      ans: A, traps: [B, S / 2 === Math.floor(S / 2) ? S / 2 : A + 1, A + D], unit: ' 公克',
      hints: ['如果梨子加上 ' + D + ' 公克，就和蘋果一樣重。', `(${S} + ${D}) ÷ 2`],
      explain: `(${S} + ${D}) ÷ 2 = ${A} 公克。`,
      steps: ss('和差：', `(${S} + ${D}) ÷ 2`, '蘋果：', `${A}`), end: `${A} 公克。`,
      play: { kind: 'balance', items: [{ n: '🍎 蘋果', w: A }, { n: '🍐 梨子', w: B }, { n: `🍐 + ${D}g`, w: B + D }, { n: `${S}g`, w: S }] },
    });
  },
  (rng) => {
    const x = rng.int(3, 9), y = rng.int(2, 6), k = rng.int(2, 4);
    const w = k * x + y, w2 = x + 2 * y;
    return PQ(rng, {
      text: `天平測量：${k} 個紅積木和 1 個藍積木一共 ${w} 公克；1 個紅積木和 2 個藍積木一共 ${w2} 公克。1 個紅積木重幾公克？`,
      ans: x, traps: [y, x + 1, Math.round(w / (k + 1))].filter((v) => v !== x), unit: ' 公克',
      hints: [`把第二條的兩倍和第一條比：2 紅 + 4 藍 = ${2 * w2}。`, `或把第一條 × 2：${2 * k} 紅 + 2 藍 = ${2 * w}，再減去第二條。`],
      explain: `第一條 × 2：${2 * k} 紅 + 2 藍 = ${2 * w}；減第二條（1 紅 + 2 藍 = ${w2}）：${2 * k - 1} 紅 = ${2 * w - w2}，1 紅 = ${x} 公克。`,
      steps: ss('第一條 × 2：', `${2 * k} 紅 + 2 藍 = ${2 * w}`, '減第二條：', `${2 * k - 1} 紅 = ${2 * w - w2}`, '1 紅：', `${x}`), end: `${x} 公克。`,
      play: { kind: 'counter', items: [{ n: '🟥 紅', v: [x] }, { n: '🟦 藍', v: [y] }], labels: ['公克（猜猜看每個多重）'] },
    });
  },
]);

// ======================= 巧妙計時 =======================
const sand2 = Z('sand', '巧妙計時', '沙漏量時間', 3, [
  (rng) => PQ(rng, {
    text: '只有 7 分鐘和 4 分鐘的沙漏，要量出 9 分鐘。下面哪個方法對？（兩個沙漏一開始同時翻）',
    ans: '4 分鐘漏完翻 4；7 分鐘漏完翻 7；4 分鐘再漏完時翻 7，等它漏完', wrongs: ['7 分鐘漏完翻 4，等它漏完', '4 分鐘漏完翻 7，等它漏完', '兩個都漏完再翻 4，等它漏完'],
    hints: ['第 7 分鐘時，7 分鐘的漏完；第 8 分鐘時，4 分鐘的第二次漏完。', '第 8 分鐘時，7 分鐘的沙漏已經又漏了 1 分鐘，翻回來剛好再 1 分鐘。'],
    explain: '第 4 分翻 4；第 7 分 7 漏完，翻 7；第 8 分 4 漏完，此時 7 剛漏 1 分鐘，翻過來再 1 分鐘：第 9 分鐘。',
    steps: ss('第 4 分：', '翻 4', '第 7 分：', '翻 7', '第 8 分：', '翻 7（只剩 1 分鐘）', '第 9 分：', '完成'), end: '9 分鐘。',
    play: { kind: 'sand', glasses: [7, 4] },
  }),
  (rng) => PQ(rng, {
    text: '只有 7 分鐘和 11 分鐘的沙漏，要量出 15 分鐘。下面哪個方法對？（兩個一開始同時翻）',
    ans: '7 分鐘漏完翻 7；11 分鐘漏完時再翻 7，等它漏完', wrongs: ['11 分鐘漏完翻 11，等它漏完', '7 分鐘漏完翻 11，等它漏完', '7 分鐘漏完翻 7，等它漏完'],
    hints: ['第 11 分鐘時，第二輪的 7 分鐘沙漏已經漏了 4 分鐘。', '把它翻過來，4 分鐘的沙會再漏回去。'],
    explain: '第 7 分翻 7；第 11 分時它漏了 4 分鐘，翻過來再漏 4 分鐘：11 + 4 = 15。',
    steps: ss('第 7 分：', '翻 7', '第 11 分：', '翻 7（下面有 4 分鐘的沙）', '第 15 分：', '完成'), end: '15 分鐘。',
    play: { kind: 'sand', glasses: [11, 7] },
  }),
  (rng) => {
    const [a, b] = rng.pick([[13, 8], [10, 7], [12, 5], [9, 4]]);
    return PQ(rng, {
      text: `${a} 分鐘和 ${b} 分鐘的沙漏同時翻過來。從 ${b} 分鐘的漏完開始計時，到 ${a} 分鐘的漏完，量到幾分鐘？`,
      ans: a - b, traps: [b, a + b, 2 * b - a > 0 ? 2 * b - a : a - b + 1].filter((x) => x !== a - b), unit: ' 分鐘',
      hints: [`${b} 分鐘的漏完時，${a} 分鐘的還有多少？`, `${a} − ${b}`],
      explain: `${a} − ${b} = ${a - b} 分鐘。`,
      steps: ss('開始計時：', `第 ${b} 分`, '結束：', `第 ${a} 分`, '量到：', `${a - b}`), end: `${a - b} 分鐘。`,
      play: { kind: 'sand', glasses: [a, b] },
    });
  },
]);

const burn3 = Z('burn', '巧妙計時', '燒繩子挑戰', 3, [
  (rng) => {
    const T1 = rng.pick([40, 60]), T2 = T1 + rng.pick([20, 40]), ans = T1 / 2 + (T2 - T1 / 2) / 2;
    return PQ(rng, {
      text: `A 繩燒完要 ${T1} 分鐘、B 繩要 ${T2} 分鐘（都燒得不均勻）。A 兩頭點、B 點一頭；A 燒完時馬上點 B 的另一頭。B 燒完時一共過了幾分鐘？`,
      ans, traps: [T2 / 2, T1 / 2 + T2 / 2, (T1 + T2) / 2 === ans ? ans + 5 : (T1 + T2) / 2], unit: ' 分鐘',
      hints: [`A 燒完是第 ${T1 / 2} 分鐘，那時 B 還剩 ${T2 - T1 / 2} 分鐘的量。`, '剩下的量兩頭一起燒，時間減半。'],
      explain: `${T1 / 2} + (${T2} − ${T1 / 2}) ÷ 2 = ${T1 / 2} + ${(T2 - T1 / 2) / 2} = ${ans} 分鐘。`,
      steps: ss('A 燒完：', `${T1 / 2}`, 'B 剩：', `${T2 - T1 / 2}`, '兩頭燒：', `${(T2 - T1 / 2) / 2}`, '合計：', `${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'burn', ropes: [T1, T2] },
    });
  },
  (rng) => {
    const T = rng.pick([40, 60, 80]);
    return PQ(rng, {
      text: `兩條燒 ${T} 分鐘的繩子（燒得不均勻）。要量出 ${T / 4} 分鐘，該從什麼時候開始計時？（A 兩頭點、B 點一頭，A 燒完時點 B 的另一頭）`,
      ans: 'A 燒完時開始，到 B 燒完', wrongs: ['一點火就開始，到 A 燒完', '一點火就開始，到 B 燒完', 'B 點另一頭以前就停'],
      hints: [`A 燒完是第 ${T / 2} 分鐘，B 燒完是第 ${(3 * T) / 4} 分鐘。`, `${(3 * T) / 4} − ${T / 2} = ${T / 4}`],
      explain: `從第 ${T / 2} 分（A 燒完）到第 ${(3 * T) / 4} 分（B 燒完），剛好 ${T / 4} 分鐘。`,
      steps: ss('A 燒完：', `第 ${T / 2} 分`, 'B 燒完：', `第 ${(3 * T) / 4} 分`, '中間：', `${T / 4} 分鐘`), end: 'A 燒完時開始。',
      play: { kind: 'burn', ropes: [T, T] },
    });
  },
  (rng) => {
    const T = rng.pick([40, 80]), ans = (9 * T) / 8;
    return PQ(rng, {
      text: `三條燒 ${T} 分鐘的繩子（不均勻）。A 兩頭點、B 點一頭；A 燒完時點 B 的另一頭，同時點 C 的一頭；B 燒完時點 C 的另一頭。C 燒完時一共過了幾分鐘？`,
      ans, traps: [T, (5 * T) / 4, (3 * T) / 4 + T / 2], unit: ' 分鐘',
      hints: [`A 燒完：${T / 2} 分；B 燒完：${(3 * T) / 4} 分。`, `那時 C 已經燒了 ${T / 4} 分，剩 ${(3 * T) / 4} 分的量，兩頭燒要一半。`],
      explain: `${(3 * T) / 4} + ${(3 * T) / 4} ÷ 2 = ${(3 * T) / 4} + ${(3 * T) / 8} = ${ans} 分鐘。`,
      steps: ss('A 燒完：', `${T / 2}`, 'B 燒完：', `${(3 * T) / 4}`, 'C 剩下兩頭燒：', `+ ${(3 * T) / 8}`, '合計：', `${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'burn', ropes: [T, T] },
    });
  },
]);

const pancake3 = Z('pancake', '巧妙計時', '烤吐司', 2, [
  (rng) => {
    const k = rng.int(2, 4), n = rng.int(k + 1, 3 * k), t = rng.int(1, 3), ans = Math.ceil((2 * n) / k) * t;
    return PQ(rng, {
      text: `烤盤一次可以烤 ${k} 片吐司的一面，每面要 ${t} 分鐘，兩面都要烤。烤好 ${n} 片吐司最少要幾分鐘？`,
      ans, traps: [2 * Math.ceil(n / k) * t, ans + t, 2 * n * t].filter((x) => x !== ans), unit: ' 分鐘',
      hints: [`一共有 ${2 * n} 面要烤，每次最多烤 ${k} 面。`, '輪流翻面，讓烤盤每次都放滿。'],
      explain: `${2 * n} 面 ÷ ${k} = ${(2 * n) / k}${(2 * n) % k ? '，要進位' : ''} → ${Math.ceil((2 * n) / k)} 次 × ${t} 分 = ${ans} 分鐘。`,
      steps: ss('面數：', `${2 * n}`, '次數：', `${Math.ceil((2 * n) / k)}`, '時間：', `${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'pan', n: Math.min(n, 8), cap: k },
    });
  },
  (rng) => {
    const t = rng.int(2, 4), n = rng.int(3, 8), T = n * t;
    return PQ(rng, {
      text: `平底鍋一次煎 2 片，每面 ${t} 分鐘。${T} 分鐘最多可以把幾片餅兩面都煎好？`,
      ans: n, traps: [n - 1, Math.floor(T / (2 * t)) * 2 === n ? n + 1 : Math.floor(T / (2 * t)) * 2, n + 2].filter((x) => x !== n), unit: ' 片',
      hints: [`${T} 分鐘可以煎 ${T / t} 次，每次 2 面。`, '每片要 2 面。'],
      explain: `${T} ÷ ${t} = ${n} 次 × 2 面 = ${2 * n} 面 = ${n} 片。`,
      steps: ss('次數：', `${T} ÷ ${t} = ${n}`, '面數：', `${2 * n}`, '片數：', `${n}`), end: `${n} 片。`,
      play: { kind: 'pan', n: Math.min(n, 8), cap: 2 },
    });
  },
  (rng) => {
    const k = rng.int(3, 4), t = rng.int(2, 5);
    return PQ(rng, {
      text: `烤盤一次可以烤 ${k} 片的一面，每面 ${t} 分鐘。只有 2 片吐司要烤兩面，最少要幾分鐘？`,
      ans: 2 * t, traps: [t, Math.ceil(4 / k) * t === 2 * t ? 3 * t : Math.ceil(4 / k) * t, 4 * t].filter((x) => x !== 2 * t), unit: ' 分鐘',
      hints: ['同一片的兩面不能同時烤。', '每片都要烤兩次。'],
      explain: `兩片一起烤正面 ${t} 分，再一起烤反面 ${t} 分：${2 * t} 分鐘。烤盤再大也沒辦法更快。`,
      steps: ss('正面：', `${t}`, '反面：', `${t}`, '合計：', `${2 * t}`), end: `${2 * t} 分鐘。`,
      play: { kind: 'pan', n: 2, cap: k },
    });
  },
]);

const plan3 = Z('plan', '巧妙計時', '統籌時間', 3, [
  (rng) => {
    const prep = rng.int(8, 12), bake = rng.int(25, 35), side = [['洗碗', rng.int(8, 12)], ['擺餐桌', rng.int(5, 8)], ['打掃', rng.int(10, 15)]], deco = rng.int(5, 10), ans = prep + Math.max(bake, sum(side.map((x) => x[1]))) + deco;
    return PQ(rng, {
      text: `做蛋糕：攪拌麵糊 ${prep} 分鐘 → 烤箱烤 ${bake} 分鐘 → 裝飾 ${deco} 分鐘。另外還要${side.map(([n, t]) => `${n} ${t} 分鐘`).join('、')}（一次只能做一件事，但烤箱烤的時候可以做別的）。最少要幾分鐘全部做完？`,
      ans, traps: [prep + bake + deco + sum(side.map((x) => x[1])), prep + bake + deco, ans + 5].filter((x) => x !== ans), unit: ' 分鐘',
      hints: ['烤的時候不用顧著，可以做其他事。', '比比看「烤的時間」和「其他事的時間」誰比較長。'],
      explain: `${prep} + 比較久的（烤 ${bake} 或其他 ${sum(side.map((x) => x[1]))}）+ ${deco} = ${ans} 分鐘。`,
      steps: ss('攪拌：', `${prep}`, '烤（同時做其他事）：', `${Math.max(bake, sum(side.map((x) => x[1])))}`, '裝飾：', `${deco}`, '合計：', `${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'plan', main: ['烤箱烤', bake], side, after: [['攪拌（先做）', prep], ['裝飾', deco]] },
    });
  },
  (rng) => {
    const wash = rng.int(35, 45), dry = rng.int(30, 40), side = [['寫作業', rng.int(25, 35)], ['洗澡', rng.int(10, 15)]], ans = wash + dry;
    const s2 = sum(side.map((x) => x[1]));
    const real = Math.max(wash + dry, s2);
    return PQ(rng, {
      text: `天天晚上要：洗衣機洗衣服 ${wash} 分鐘，洗好後烘衣機烘 ${dry} 分鐘；還要${side.map(([n, t]) => `${n} ${t} 分鐘`).join('、')}。機器在跑的時候可以做其他事。最少要幾分鐘全部做完？`,
      ans: real, traps: [wash + dry + s2, wash + s2, real + 10].filter((x) => x !== real), unit: ' 分鐘',
      hints: ['洗衣、烘衣都不用人顧。', '其他事在機器跑的時候做。'],
      explain: `機器要 ${wash} + ${dry} = ${wash + dry} 分鐘，其他事 ${s2} 分鐘可以同時做，最少 ${real} 分鐘。`,
      steps: ss('機器：', `${wash + dry}`, '同時做：', `${s2}`, '最少：', `${real}`), end: `${real} 分鐘。`,
      play: { kind: 'plan', main: ['洗衣＋烘衣', wash + dry], side },
    });
  },
  (rng) => {
    const boil = rng.int(8, 12), noodle = rng.int(3, 5), side = [['切菜', rng.int(3, 6)], ['打蛋', 2], ['洗碗', rng.int(2, 4)]], ans = boil + noodle;
    return PQ(rng, {
      text: `煮麵：燒開水 ${boil} 分鐘 → 煮麵 ${noodle} 分鐘。還要${side.map(([n, t]) => `${n} ${t} 分鐘`).join('、')}，這些都可以在燒水或煮麵時做。最少要幾分鐘？`,
      ans, traps: [boil + noodle + sum(side.map((x) => x[1])), boil + sum(side.map((x) => x[1])), ans + 2].filter((x) => x !== ans), unit: ' 分鐘',
      hints: ['燒水 + 煮麵的時候，人都是空著的。', `其他事一共 ${sum(side.map((x) => x[1]))} 分鐘，放得進去嗎？`],
      explain: `其他事 ${sum(side.map((x) => x[1]))} 分鐘，比燒水＋煮麵 ${ans} 分鐘短，可以全部同時做完：${ans} 分鐘。`,
      steps: ss('燒水＋煮麵：', `${ans}`, '其他事：', `${sum(side.map((x) => x[1]))}（同時做）`), end: `${ans} 分鐘。`,
      play: { kind: 'plan', main: ['燒水＋煮麵', ans], side },
    });
  },
]);

const clockHands = Z('hands', '巧妙計時', '時針與分針', 3, [
  (rng) => {
    const h = rng.int(1, 11), a = Math.min(30 * h, 360 - 30 * h);
    return PQ(rng, {
      text: `${h} 點整的時候，時針和分針的夾角（小的那個）是幾度？`,
      ans: a, traps: [30 * h === a ? 360 - a : 30 * h, a + 30, a - 30 > 0 ? a - 30 : a + 60].filter((x) => x !== a), unit: ' 度',
      hints: ['鐘面一圈 360 度，分成 12 大格，每格 30 度。', `${h} 點整：分針指 12，時針指 ${h}。`],
      explain: `相差 ${Math.min(h, 12 - h)} 大格 × 30 = ${a} 度。`,
      steps: ss('每大格：', '30 度', '相差：', `${Math.min(h, 12 - h)} 格`, '夾角：', `${a}`), end: `${a} 度。`,
      play: { kind: 'clock', h },
    });
  },
  (rng) => {
    const h = rng.int(1, 11), raw = Math.abs(30 * h + 15 - 180), a = Math.min(raw, 360 - raw);
    return PQ(rng, {
      text: `${h} 點 30 分的時候，時針和分針的夾角（小的那個）是幾度？`,
      ans: a, traps: [a + 15, Math.abs(a - 15) || a + 30, Math.min(Math.abs(30 * h - 180), 360 - Math.abs(30 * h - 180))].filter((x) => x !== a), unit: ' 度',
      hints: ['30 分時分針指 6。', '時針不會停在整點，半小時走了半格（15 度）。'],
      explain: `時針在 ${h} 和 ${h + 1} 的正中間（${30 * h + 15} 度），分針在 180 度，相差 ${a} 度。`,
      steps: ss('時針：', `${30 * h + 15} 度`, '分針：', '180 度', '夾角：', `${a}`), end: `${a} 度。`,
      play: { kind: 'clock', h, m: 30 },
    });
  },
  (rng) => {
    const half = rng.chance(0.5), ans = half ? 11 : 22;
    return PQ(rng, {
      text: `從中午 12 點到${half ? '晚上 12 點（12 小時）' : '第二天中午 12 點（24 小時）'}，時針和分針一共重合幾次？（開始那一次算，結束那一次不算）`,
      ans, traps: [half ? 12 : 24, half ? 10 : 23, half ? 13 : 20], unit: ' 次',
      hints: ['分針每小時追上時針一次……但是 11 點到 1 點之間只追上 1 次。', '12 小時裡分針跑 12 圈，時針跑 1 圈，分針多跑 11 圈。'],
      explain: `12 小時分針比時針多跑 11 圈，所以重合 11 次${half ? '' : '；24 小時是 22 次'}。`,
      steps: ss('12 小時：', '分針 12 圈、時針 1 圈', '多跑：', '11 圈 → 11 次', ...(half ? [] : ['24 小時：', '22 次'])), end: `${ans} 次。`,
      play: { kind: 'clock', h: 12 },
    });
  },
]);

// ======================= 必勝策略 =======================
function nimLose(n, opts) { const L = []; for (let x = 0; x <= n; x++) L[x] = !opts.some((t) => t <= x && L[x - t]); return L; }
const nimSet = Z('nimset', '必勝策略', '特別的拿法', 3, [[1, 3, 4], [1, 4], [1, 2, 5]].map((opts) => (rng) => {
  for (;;) {
    const n = rng.int(10, 25), L = nimLose(n, opts);
    if (L[n]) continue;
    const wins = opts.filter((t) => t <= n && L[n - t]);
    if (wins.length !== 1) continue;
    const ans = wins[0];
    const loseList = range(0, n).filter((x) => L[x]);
    return PQ(rng, {
      text: `${n} 顆石頭，兩人輪流拿，每次只能拿 ${opts.join('、')} 顆其中一種，拿到最後一顆的贏。你先拿，第一次要拿幾顆才能一定贏？`,
      ans, traps: opts.filter((t) => t !== ans).concat([2, 3, 6].filter((x) => !opts.includes(x))).slice(0, 3), unit: ' 顆',
      hints: ['從小的數往上推：剩 0 顆時輪到的人輸了。', `「輪到誰誰就輸」的數量有：${loseList.slice(0, 5).join('、')}……`],
      explain: `輪到的人會輸的數量是 ${loseList.join('、')}。拿 ${ans} 顆讓對方剩 ${n - ans} 顆（會輸的數量）。`,
      steps: ss('會輸的數量：', loseList.join('、'), '你拿：', `${ans} → 剩 ${n - ans}`), end: `${ans} 顆。`,
      play: { kind: 'nim', n, k: Math.max(...opts), opts },
    });
  }
}));

const piles3 = Z('piles', '必勝策略', '三堆石頭', 3, [
  (rng) => {
    const sets = [[1, 2, 3], [1, 4, 5], [2, 4, 6], [3, 5, 6], [1, 6, 7], [2, 5, 7]];
    const p = rng.pick(sets);
    return PQ(rng, {
      text: `三堆石頭分別是 ${p.join('、')} 顆。兩人輪流，每次從「其中一堆」拿任意顆，拿到最後一顆的贏。兩人都很聰明，誰會贏？`,
      ans: '後拿的人', wrongs: ['先拿的人', '平手', '看運氣'],
      hints: ['把每堆寫成 1、2、4 的組合：例如 3 = 2 + 1、5 = 4 + 1。', '每一種（1、2、4）出現雙數次的局面，輪到的人會輸。'],
      explain: `${p.map((x) => `${x} = ${[4, 2, 1].filter((b) => x & b).join(' + ')}`).join('；')}。1、2、4 都出現雙數次，先拿的人怎麼拿都會被後拿的人「配回來」，後拿的人贏。`,
      steps: p.map((x, i) => ({ say: i ? '' : '拆成 1、2、4：', eq: `${x} = ${[4, 2, 1].filter((b) => x & b).join(' + ')}` })), end: '後拿的人。',
      play: { kind: 'piles', piles: p },
    });
  },
  ...[0, 1].map(() => (rng) => {
    for (;;) {
      const p = [rng.int(1, 7), rng.int(1, 7), rng.int(1, 7)], X = p[0] ^ p[1] ^ p[2];
      if (!X) continue;
      const moves = p.map((x, i) => [i, x - (x ^ X)]).filter(([i, k]) => k > 0 && k <= p[i]);
      if (moves.length !== 1) continue;
      const [i, k] = moves[0], L = 'ABC';
      const ans = `從 ${L[i]} 堆拿 ${k} 顆`;
      const wr = new Set();
      while (wr.size < 3) { const j = rng.int(0, 2), m = rng.int(1, p[j]); const s = `從 ${L[j]} 堆拿 ${m} 顆`; if (s !== ans) wr.add(s); }
      const after = p.map((x, j) => (j === i ? x - k : x));
      return PQ(rng, {
        text: `三堆石頭：A 堆 ${p[0]} 顆、B 堆 ${p[1]} 顆、C 堆 ${p[2]} 顆。兩人輪流，每次從其中一堆拿任意顆，拿到最後一顆的贏。你先拿，怎麼拿才能一定贏？`,
        ans, wrongs: [...wr],
        hints: ['把每堆拆成 1、2、4 的組合。', '拿完後，讓 1、2、4 每一種都出現雙數次。'],
        explain: `拿完後是 ${after.join('、')}：${after.map((x) => `${x} = ${[4, 2, 1].filter((b) => x & b).join(' + ') || '0'}`).join('；')}，每種都是雙數次，對方會輸。`,
        steps: after.map((x, j) => ({ say: j ? '' : '拿完後拆開看：', eq: `${L[j]}：${x} = ${[4, 2, 1].filter((b) => x & b).join(' + ') || '0'}` })), end: ans + '。',
        play: { kind: 'piles', piles: p },
      });
    }
  }),
]);

const race100 = Z('race', '必勝策略', '搶 100', 2, [
  (rng) => {
    const k = 10, N = 100, ans = N % (k + 1);
    return PQ(rng, {
      text: `兩人輪流說數，從 1 開始往上數，每次可以說 1～${k} 個連續的數，誰說到 ${N} 誰贏。你先說，第一次要說到幾？`,
      ans, traps: [10, 11, 9], max: 99,
      hints: [`想搶到 ${N}，就要先搶到 ${N - k - 1}。`, `一直往回推，每次減 ${k + 1}。`],
      explain: `要搶的數：${N}、${N - 11}、${N - 22}…、${ans}（除以 11 餘 ${ans}）。第一次說到 ${ans}，之後每輪湊 11。`,
      steps: ss('往回推：', range(0, 9).map((i) => N - 11 * i).join('、'), '第一次：', `${ans}`), end: `${ans}。`,
      play: { kind: 'nim', n: 30, k: 3, emoji: '🔢' },
    });
  },
  (rng) => {
    for (;;) {
      const k = rng.int(4, 9), N = rng.int(40, 80), ans = N % (k + 1);
      if (!ans) continue;
      return PQ(rng, {
        text: `兩人輪流從 1 往上數，每次可以數 1～${k} 個數，數到 ${N} 的人贏。你先數，第一次要數到幾才能一定贏？`,
        ans, traps: range(1, k).filter((x) => x !== ans).slice(0, 2).concat([k + 1]), max: 99,
        hints: [`要搶的數每個差 ${k + 1}。`, `${N} ÷ ${k + 1} 的餘數。`],
        explain: `${N} ÷ ${k + 1} = ${Math.floor(N / (k + 1))} 餘 ${ans}，第一次數到 ${ans}，之後每輪湊 ${k + 1}。`,
        steps: ss('除法：', `${N} ÷ ${k + 1} … ${ans}`, '第一次：', `${ans}`), end: `${ans}。`,
        play: { kind: 'nim', n: Math.min(N, 40), k: Math.min(k, 5), emoji: '🔢' },
      });
    }
  },
  (rng) => {
    const k = rng.int(3, 6), m = rng.int(5, 9), N = m * (k + 1);
    return PQ(rng, {
      text: `從 1 往上數，每次可以數 1～${k} 個數，數到 ${N} 的人贏。你想贏，應該怎麼做？`,
      ans: '讓對方先數', wrongs: ['自己先數，數到 1', `自己先數，數到 ${k}`, '怎麼做都會輸'],
      hints: [`${N} 是 ${k + 1} 的倍數。`, '要搶的數都是 ' + (k + 1) + ' 的倍數，先數的人搶不到第一個。'],
      explain: `${N} = ${m} × ${k + 1}，要搶 ${k + 1} 的倍數。讓對方先數，你每次都補到 ${k + 1} 的倍數。`,
      steps: ss('要搶：', `${k + 1}、${2 * (k + 1)}、…、${N}`, '所以：', '讓對方先數'), end: '讓對方先數。',
      play: { kind: 'nim', n: Math.min(N, 40), k: Math.min(k, 5), emoji: '🔢' },
    });
  },
]);

const loseLast = Z('loselast', '必勝策略', '拿最後一個輸', 2, [
  (rng) => {
    for (;;) {
      const k = rng.int(3, 5), n = rng.int(25, 50), ans = (n - 1) % (k + 1);
      if (!ans) continue;
      return PQ(rng, {
        text: `${n} 根火柴，兩人輪流拿，每次 1～${k} 根，拿到最後一根的「輸」。你先拿，第一次要拿幾根？`,
        ans, traps: range(1, k).filter((x) => x !== ans).slice(0, 2).concat([k + 1]), unit: ' 根',
        hints: ['你要讓對方面對「剩 1 根」。', `往回推：1、${k + 2}、${2 * k + 3}……（每次加 ${k + 1}）`],
        explain: `讓對方面對除以 ${k + 1} 餘 1 的數量。(${n} − 1) ÷ ${k + 1} 餘 ${ans}，先拿 ${ans} 根。`,
        steps: ss('要留給對方：', `除以 ${k + 1} 餘 1`, '先拿：', `(${n} − 1) ÷ ${k + 1} 餘 ${ans}`), end: `${ans} 根。`,
        play: { kind: 'nim', n: Math.min(n, 30), k, lastWins: false, emoji: '🥢' },
      });
    }
  },
  (rng) => {
    const k = rng.int(2, 4), m = rng.int(4, 8), n = m * (k + 1) + 1;
    return PQ(rng, {
      text: `${n} 顆糖，兩人輪流拿，每次 1～${k} 顆，拿到最後一顆的輸。兩人都很聰明，先拿的人會贏還是輸？`,
      ans: '先拿的人會輸', wrongs: ['先拿的人會贏', '一定平手', '看運氣'],
      hints: [`${n} − 1 = ${n - 1} 是 ${k + 1} 的倍數。`, '後拿的人每輪都補成 ' + (k + 1) + '。'],
      explain: `${n} 除以 ${k + 1} 餘 1，這是「輪到的人會輸」的數量，所以先拿的人會輸。`,
      steps: ss('餘數：', `${n} ÷ ${k + 1} 餘 1`, '所以：', '先拿的人會輸'), end: '先拿的人會輸。',
      play: { kind: 'nim', n: Math.min(n, 30), k, lastWins: false, emoji: '🍬' },
    });
  },
  (rng) => {
    const k = rng.int(2, 5), ans = k + 2;
    return PQ(rng, {
      text: `拿糖遊戲：每次 1～${k} 顆，拿到最後一顆的輸。除了剩 1 顆之外，下一個「輪到的人一定會輸」的數量是幾顆？`,
      ans, traps: [k + 1, k + 3, 2 * k], unit: ' 顆',
      hints: ['剩 1 顆：輪到的人只能拿，輸了。', `剩 2～${k + 1} 顆：都可以拿到只剩 1 顆給對方。`],
      explain: `剩 ${k + 2} 顆時，不管拿幾顆（1～${k}），對方都能讓你剩 1 顆。`,
      steps: ss('剩 1：', '輸', `剩 2～${k + 1}：`, '贏', `剩 ${k + 2}：`, '輸'), end: `${ans} 顆。`,
      play: { kind: 'nim', n: k + 2, k, lastWins: false, emoji: '🍬' },
    });
  },
]);

export default [
  pizza, cubePaint, stairs, gridPath, ropeCuts, lights,
  surplus, scoreCR, ageMult, calendar, pigeon2, polygon, digitsCount,
  knights, match5, order5, hats, predict, lockCode, culprit,
  magicAP, sudokuH, pyramid, crypt, fillOps, consec,
  move2, fixHard, triGrid, rectCount, clockSticks,
  tigers, torch5, hanoi2, bins, family,
  pour3, pourHard, fake2, weights3, scaleAlg,
  sand2, burn3, pancake3, plan3, clockHands,
  nimSet, piles3, race100, loseLast,
];
