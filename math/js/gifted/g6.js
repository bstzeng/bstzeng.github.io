// 資優數學專區・六年級（50 題）：每題三種變化，出題時隨機挑一種
import { Q, mkP, htab, sum, range, NAMES, ss, orderQ, matchQ, uniqueTruth, pourSteps, gcd, lcm, netView, clockFace } from './gkit.js';

const P = mkP(6);
const two = (rng) => rng.sample(NAMES, 2);
const WK = ['日', '一', '二', '三', '四', '五', '六'];
const C = (n, k) => (k === 0 ? 1 : (C(n, k - 1) * (n - k + 1)) / k);
const divs = (n) => range(1, n).filter((d) => n % d === 0);
const r2 = (x) => Math.round(x * 100) / 100;

// ======================= 找規律 =======================
const patSplit = P('pat-split', '找規律', '裂項相消', 3, [
  (rng) => {
    const n = rng.int(5, 20);
    return Q(rng, {
      text: `2分之1 + 6分之1 + 12分之1 + 20分之1 + …… + ${n * (n + 1)}分之1 = ？`,
      frac: [n, n + 1], wrongs: [[1, n + 1], [n - 1, n], [n + 1, n + 2], [n, n + 2]],
      hints: ['2 = 1×2，6 = 2×3，12 = 3×4……', 'k×(k+1)分之1 = k分之1 − (k+1)分之1。'],
      explain: `拆開後中間全部抵消，剩 1 − ${n + 1}分之1 = ${n + 1}分之${n}。`,
      steps: ss('分母：', `1×2、2×3、…、${n}×${n + 1}`, '拆開抵消：', `1 − ${n + 1}分之1`, '答案：', `${n + 1}分之${n}`),
      end: `${n + 1}分之${n}。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 12), d = 3 * n + 1;
    return Q(rng, {
      text: `1×4分之1 + 4×7分之1 + 7×10分之1 + …… + ${3 * n - 2}×${d}分之1 = ？（提示：1×4分之3 = 1 − 4分之1）`,
      frac: [n, d], wrongs: [[d - 1, d], [3 * n, d], [1, d], [n, d - 1]],
      hints: ['每一項是「兩個分數相減」的 3分之1。', `總和 = 3分之1 × (1 − ${d}分之1)。`],
      explain: `3分之1 × ${d}分之${d - 1} = ${d}分之${n}。`,
      steps: ss('相消：', `1 − ${d}分之1 = ${d}分之${d - 1}`, '再 × 3分之1：', `${d}分之${n}`),
      end: `${d}分之${n}。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 12);
    return Q(rng, {
      text: `1 + 2分之1 + 4分之1 + 8分之1 + …… + ${2 ** n}分之1 = ？`,
      frac: [2 ** (n + 1) - 1, 2 ** n], wrongs: [[2 ** n - 1, 2 ** n], [2 ** (n + 1) + 1, 2 ** n], [2 ** (n + 1) - 1, 2 ** (n + 1)], [2, 1]],
      hints: ['想像一條線段：走一半、再走剩下的一半……', `1 + 2分之1 + … + ${2 ** n}分之1 = 2 − ${2 ** n}分之1。`],
      explain: `2 − ${2 ** n}分之1 = ${2 ** n}分之${2 ** (n + 1) - 1}。`,
      steps: ss('規律：', '1 + 2分之1 = 2 − 2分之1，再加 4分之1 = 2 − 4分之1……', '答案：', `2 − ${2 ** n}分之1`),
      end: `${2 ** n}分之${2 ** (n + 1) - 1}。`,
    });
  },
]);

const patUnit6 = P('pat-unit', '找規律', '大數的個位', 3, [
  (rng) => {
    const y = rng.int(2025, 2099), u = y % 10, cyc = range(1, 4).map((k) => (u ** k) % 10), ans = cyc[(y - 1) % 4];
    if ([0, 1, 5, 6].includes(u)) return patUnit6.variants[0](rng);
    return Q(rng, {
      text: `${y} 連乘 ${y} 次（${y} 個 ${y} 相乘），積的個位數字是多少？`,
      ans, traps: [...new Set([...cyc, u, 0, 1, 5])].filter((x) => x !== ans),
      hints: [`只看個位 ${u}：${cyc.join('、')} 四個一循環。`, `${y} ÷ 4 = ${Math.floor(y / 4)} 餘 ${y % 4}。`],
      explain: `餘 ${y % 4}，對到 ${ans}。`,
      steps: ss('個位循環：', cyc.join('、'), '餘數：', `${y} ÷ 4 餘 ${y % 4}`, '答案：', `${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const n = rng.int(10, 60), ans = (sum(range(1, n).map((k) => (k * k) % 10))) % 10;
    return Q(rng, {
      text: `1×1 + 2×2 + 3×3 + …… + ${n}×${n}，總和的個位數字是多少？`,
      ans, traps: [(ans + 1) % 10, (ans + 5) % 10, (ans + 3) % 10, (ans + 7) % 10],
      hints: ['平方的個位：1、4、9、6、5、6、9、4、1、0，十個一循環。', '一輪十個個位加起來是 45，個位 5。'],
      explain: `${Math.floor(n / 10)} 輪 + ${n % 10} 個，個位是 ${ans}。`,
      steps: ss('每 10 個：', '1+4+9+6+5+6+9+4+1+0 = 45', '幾輪：', `${Math.floor(n / 10)} 輪餘 ${n % 10}`, '個位：', `${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 30), z = Math.floor(n / 5) + Math.floor(n / 25);
    return Q(rng, {
      text: `1 × 2 × 3 × …… × ${n} 的積，最後面有幾個連續的 0？`,
      ans: z, traps: [z + 1, Math.floor(n / 10), z - 1 >= 0 ? z - 1 : z + 2, Math.floor(n / 5) + 2].filter((x) => x !== z), unit: ' 個',
      hints: ['一個 0 需要一對 2 × 5。', '2 很多，只要數有幾個 5（25 = 5 × 5 算兩個）。'],
      explain: `5 的倍數 ${Math.floor(n / 5)} 個${n >= 25 ? '，25 多一個' : ''}，共 ${z} 個 0。`,
      steps: ss('5 的倍數：', range(1, Math.floor(n / 5)).map((k) => 5 * k).join('、'), '5 的個數：', `${z}`),
      end: `${z} 個。`,
    });
  },
]);

const patGrid = P('pat-grid', '找規律', '數陣', 3, [
  (rng) => {
    const r = rng.int(5, 20), c = rng.int(1, r), ans = ((r - 1) * r) / 2 + c;
    return Q(rng, {
      text: `把 1、2、3……排成三角形：第 1 排 1 個數，第 2 排 2 個，第 3 排 3 個……第 ${r} 排從左數第 ${c} 個數是多少？`,
      visual: htab([[1], [2, 3], [4, 5, 6], [7, 8, 9, 10]]),
      ans, traps: [ans + 1, ans - 1, (r * (r + 1)) / 2, ans + r], max: 9999,
      hints: [`前 ${r - 1} 排一共 1 + 2 + … + ${r - 1} = ${((r - 1) * r) / 2} 個。`, `再往後數 ${c} 個。`],
      explain: `${((r - 1) * r) / 2} + ${c} = ${ans}。`,
      steps: ss('前面的數：', `${((r - 1) * r) / 2}`, '再數：', `${c}`, '答案：', `${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const N = rng.int(40, 200); let r = 1; while ((r * (r + 1)) / 2 < N) r++;
    const c = N - ((r - 1) * r) / 2;
    return Q(rng, {
      text: `把 1、2、3……排成三角形：第 1 排 1 個數，第 2 排 2 個，第 3 排 3 個……${N} 在第幾排、從左數第幾個？`,
      ans: `第 ${r} 排第 ${c} 個`, wrongs: [`第 ${r - 1} 排第 ${c} 個`, `第 ${r + 1} 排第 ${c} 個`, `第 ${r} 排第 ${c + 1} 個`, `第 ${r} 排第 ${r - c + 1 === c ? c + 2 : r - c + 1} 個`],
      hints: ['第 r 排的最後一個數是 1 + 2 + … + r。', `第 ${r - 1} 排最後是 ${((r - 1) * r) / 2}，第 ${r} 排最後是 ${(r * (r + 1)) / 2}。`],
      explain: `${N} − ${((r - 1) * r) / 2} = ${c}，在第 ${r} 排第 ${c} 個。`,
      steps: ss('找排：', `${((r - 1) * r) / 2} < ${N} ≤ ${(r * (r + 1)) / 2}`, '第幾個：', `${N} − ${((r - 1) * r) / 2} = ${c}`),
      end: `第 ${r} 排第 ${c} 個。`,
    });
  },
  (rng) => {
    const r = rng.int(5, 20), s = (r * (r * r + 1)) / 2;
    return Q(rng, {
      text: `把 1、2、3……排成三角形：第 1 排 1 個數，第 2 排 2 個……第 ${r} 排所有數的和是多少？（提示：第 ${r} 排中間的數的平均）`,
      ans: s, traps: [s + r, s - r, r * r, (r * (r + 1)) / 2], max: 99999,
      hints: [`第 ${r} 排從 ${((r - 1) * r) / 2 + 1} 到 ${(r * (r + 1)) / 2}。`, '(頭 + 尾) × 個數 ÷ 2。'],
      explain: `(${((r - 1) * r) / 2 + 1} + ${(r * (r + 1)) / 2}) × ${r} ÷ 2 = ${s}。`,
      steps: ss('頭：', `${((r - 1) * r) / 2 + 1}`, '尾：', `${(r * (r + 1)) / 2}`, '和：', `${s}`),
      end: `${s}。`,
    });
  },
]);

const patCell = P('pat-cell', '找規律', '等比成長', 3, [
  (rng) => {
    const a = rng.int(2, 5), k = rng.int(2, 3), n = rng.int(4, 7), v = a * k ** (n - 1);
    if (v > 99999) return patCell.variants[0](rng);
    return Q(rng, {
      text: `一種水草每天變成前一天的 ${k} 倍。第 1 天有 ${a} 株，第 ${n} 天有幾株？`,
      ans: v, traps: [v * k, v / k, a * k * n, a + k * (n - 1)], unit: ' 株', max: 999999,
      hints: [`第 ${n} 天是乘了 ${n - 1} 次 ${k}。`, `${a} × ${k} 連乘 ${n - 1} 次。`],
      explain: `${range(1, n).map((d) => a * k ** (d - 1)).join(' → ')}。`,
      steps: ss('每天 × ' + k + '：', range(1, n).map((d) => a * k ** (d - 1)).join(' → ')),
      end: `${v} 株。`,
    });
  },
  (rng) => {
    const d = rng.int(10, 30), k = rng.int(1, 4);
    return Q(rng, {
      text: `池塘裡的荷葉每天變成 2 倍，第 ${d} 天剛好長滿整個池塘。第幾天時荷葉蓋住池塘的 ${2 ** k}分之1？`,
      ans: d - k, traps: [Math.floor(d / 2 ** k), d - k - 1, d - 2 * k, d - k + 1], unit: ' 天',
      hints: ['倒過來想：前一天是一半。', `${2 ** k}分之1 要往前退 ${k} 天。`],
      explain: `第 ${d} 天滿，往前 ${k} 天是 ${2 ** k}分之1：第 ${d - k} 天。`,
      steps: range(0, k).map((i) => ({ say: i ? '' : '倒推：', eq: `第 ${d - i} 天：${2 ** i === 1 ? '滿' : `${2 ** i}分之1`}` })),
      end: `第 ${d - k} 天。`,
    });
  },
  (rng) => {
    const a = rng.pick([1024, 512, 2048, 4096, 768, 1536]), n = rng.int(4, 8), v = a / 2 ** n;
    return Q(rng, {
      text: `一顆球從 ${a} 公分高落下，每次彈起的高度都是落下高度的一半。第 ${n} 次彈起多高？`,
      dec: v, traps: [v * 2, v / 2, a / (2 * n)], unit: ' 公分',
      hints: ['每次 × 2分之1。', `${a} 連續除以 2 共 ${n} 次。`],
      explain: `${a} ÷ ${2 ** n} = ${v}。`,
      steps: ss('每次一半：', range(1, n).map((i) => a / 2 ** i).join(' → ')),
      end: `${v} 公分。`,
    });
  },
]);

const fib = (n) => { const f = [1, 1]; for (let i = 2; i <= n; i++) f.push(f[i - 1] + f[i - 2]); return f; };
const patStair = P('pat-stair', '找規律', '爬樓梯', 3, [
  (rng) => {
    const n = rng.int(5, 12), f = fib(n);
    return Q(rng, {
      text: `樓梯有 ${n} 階，每次可以走 1 階或 2 階。走完有幾種走法？`,
      ans: f[n], traps: [f[n - 1], f[n + 1] || f[n] + f[n - 1], 2 ** (n - 1), f[n] + 1], unit: ' 種', max: 9999,
      hints: ['到第 n 階：最後一步不是從 n−1 階就是從 n−2 階上來。', '走法數 = 前兩個相加：1、2、3、5、8……'],
      explain: `${range(1, n).map((i) => f[i]).join('、')}，第 ${n} 階 ${f[n]} 種。`,
      steps: ss('前兩個相加：', range(1, n).map((i) => f[i]).join('、')),
      end: `${f[n]} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 10), t = [1, 1, 2]; for (let i = 3; i <= n; i++) t.push(t[i - 1] + t[i - 2] + t[i - 3]);
    return Q(rng, {
      text: `樓梯有 ${n} 階，每次可以走 1、2 或 3 階。走完有幾種走法？`,
      ans: t[n], traps: [t[n - 1], fib(n)[n], t[n] + 1, t[n - 1] + t[n - 2]], unit: ' 種', max: 9999,
      hints: ['最後一步可能是 1、2 或 3 階。', '走法數 = 前三個相加：1、2、4、7……'],
      explain: `${range(1, n).map((i) => t[i]).join('、')}，答案 ${t[n]}。`,
      steps: ss('前三個相加：', range(1, n).map((i) => t[i]).join('、')),
      end: `${t[n]} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 11), k = rng.int(2, n - 2), f = fib(n), ans = f[k] * f[n - k];
    return Q(rng, {
      text: `樓梯有 ${n} 階，每次走 1 或 2 階，但一定要踩到第 ${k} 階（那裡有貼紙要拿）。有幾種走法？`,
      ans, traps: [f[n], f[k] + f[n - k], ans + 1, f[n] - ans || ans + 2], unit: ' 種', max: 9999,
      hints: [`先走到第 ${k} 階：${f[k]} 種。`, `再從第 ${k} 階走 ${n - k} 階：${f[n - k]} 種。`],
      explain: `${f[k]} × ${f[n - k]} = ${ans} 種。`,
      steps: ss(`到第 ${k} 階：`, `${f[k]}`, '後半段：', `${f[n - k]}`, '相乘：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const MD = (y) => [31, leap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const patWeek = P('pat-week', '找規律', '星期推算', 3, [
  (rng) => {
    const y = rng.int(2024, 2030), w = rng.int(0, 6), m = rng.int(2, 12), d = rng.int(1, 28), days = sum(MD(y).slice(0, m - 1)) + d - 1, ans = WK[(w + days) % 7];
    return Q(rng, {
      text: `${y} 年 1 月 1 日是星期${WK[w]}（${y} 年${leap(y) ? '是' : '不是'}閏年）。同一年的 ${m} 月 ${d} 日是星期幾？`,
      ans: `星期${ans}`, wrongs: WK.map((x) => `星期${x}`),
      hints: [`從 1 月 1 日往後算 ${days} 天。`, `${days} ÷ 7 = ${Math.floor(days / 7)} 餘 ${days % 7}。`],
      explain: `往後 ${days} 天，餘 ${days % 7}，星期${WK[w]}往後 ${days % 7} 天是星期${ans}。`,
      steps: ss('隔幾天：', `${days}`, '餘數：', `${days % 7}`, '答案：', `星期${ans}`),
      end: `星期${ans}。`,
    });
  },
  (rng) => {
    const n = rng.int(50, 400), w = rng.int(0, 6), ans = WK[(w + n) % 7];
    return Q(rng, {
      text: `今天是星期${WK[w]}，再過 ${n} 天是星期幾？`,
      ans: `星期${ans}`, wrongs: WK.map((x) => `星期${x}`),
      hints: ['7 天一循環。', `${n} ÷ 7 = ${Math.floor(n / 7)} 餘 ${n % 7}。`],
      explain: `往後 ${n % 7} 天：星期${ans}。`,
      steps: ss('餘數：', `${n} ÷ 7 餘 ${n % 7}`, '答案：', `星期${ans}`),
      end: `星期${ans}。`,
    });
  },
  (rng) => {
    const y = rng.int(2025, 2030), w = rng.int(0, 6), m = rng.int(1, 12), first = (w + sum(MD(y).slice(0, m - 1))) % 7, cnt = range(1, MD(y)[m - 1]).filter((d) => (first + d - 1) % 7 === 0).length;
    return Q(rng, {
      text: `${y} 年 1 月 1 日是星期${WK[w]}。那一年的 ${m} 月有幾個星期日？`,
      ans: cnt, traps: [cnt === 4 ? 5 : 4, 3, 6], unit: ' 個',
      hints: [`先算 ${m} 月 1 日是星期幾。`, `${m} 月有 ${MD(y)[m - 1]} 天 = 4 週又 ${MD(y)[m - 1] - 28} 天。`],
      explain: `${m} 月 1 日是星期${WK[first]}，多出的 ${MD(y)[m - 1] - 28} 天${cnt === 5 ? '包含' : '不含'}星期日，共 ${cnt} 個。`,
      steps: ss(`${m} 月 1 日：`, `星期${WK[first]}`, '多出：', `${MD(y)[m - 1] - 28} 天`, '星期日：', `${cnt} 個`),
      end: `${cnt} 個。`,
    });
  },
]);

const patRep = P('pat-rep', '找規律', '循環小數', 3, [
  (rng) => {
    const n = rng.int(20, 200), cyc = '142857', ans = +cyc[(n - 1) % 6];
    return Q(rng, {
      text: `7分之1 = 0.142857142857……小數點後第 ${n} 位是多少？`,
      ans, traps: [...new Set([1, 4, 2, 8, 5, 7])].filter((x) => x !== ans),
      hints: ['142857 六個數字一循環。', `${n} ÷ 6 = ${Math.floor(n / 6)} 餘 ${n % 6}。`],
      explain: `餘 ${n % 6}，是循環中的第 ${n % 6 || 6} 個：${ans}。`,
      steps: ss('循環節：', '142857', '餘數：', `${n % 6}`, '答案：', `${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const n = rng.int(10, 60), cyc = '142857', s = sum(range(0, n - 1).map((i) => +cyc[i % 6]));
    return Q(rng, {
      text: `7分之1 = 0.142857142857……小數點後前 ${n} 位數字加起來是多少？`,
      ans: s, traps: [s + 1, s - 2, 27 * Math.floor(n / 6), s + 5].filter((x) => x !== s), max: 9999,
      hints: ['一個循環 1 + 4 + 2 + 8 + 5 + 7 = 27。', `${n} ÷ 6 = ${Math.floor(n / 6)} 餘 ${n % 6}。`],
      explain: `27 × ${Math.floor(n / 6)} + ${sum(cyc.slice(0, n % 6).split('').map(Number))} = ${s}。`,
      steps: ss('一輪：', '27', '幾輪：', `${Math.floor(n / 6)} 餘 ${n % 6}`, '總和：', `${s}`),
      end: `${s}。`,
    });
  },
  (rng) => {
    const [d, cyc] = rng.pick([[3, '3'], [11, '09'], [27, '037'], [37, '027'], [13, '076923']]), n = rng.int(20, 100), ans = +cyc[(n - 1) % cyc.length];
    return Q(rng, {
      text: `${d}分之1 = 0.${cyc.repeat(Math.ceil(8 / cyc.length))}……小數點後第 ${n} 位是多少？`,
      ans, traps: [...new Set([...cyc.split('').map(Number), (ans + 1) % 10, (ans + 3) % 10, (ans + 5) % 10])].filter((x) => x !== ans),
      hints: [`循環的部分是「${cyc}」，${cyc.length} 個數字。`, `${n} ÷ ${cyc.length} 的餘數。`],
      explain: `${n} ÷ ${cyc.length} 餘 ${n % cyc.length}，第 ${n % cyc.length || cyc.length} 個：${ans}。`,
      steps: ss('循環節：', cyc, '餘數：', `${n % cyc.length}`, '答案：', `${ans}`),
      end: `${ans}。`,
    });
  },
]);

const patCube = P('pat-cube', '找規律', '立方體塗色', 3, [
  (rng) => {
    const n = rng.int(3, 8), k = rng.int(0, 3), cnt = [(n - 2) ** 3, 6 * (n - 2) ** 2, 12 * (n - 2), 8][k];
    return Q(rng, {
      text: `一個大正方體表面全塗紅色，再切成 ${n} × ${n} × ${n} 個小正方體。${['沒有塗到色', '只有 1 面紅', '剛好 2 面紅', '有 3 面紅'][k]}的小正方體有幾個？`,
      ans: cnt, traps: [(n - 2) ** 3, 6 * (n - 2) ** 2, 12 * (n - 2), 8, cnt + 1].filter((x) => x !== cnt), unit: ' 個', max: 9999,
      hints: ['3 面紅：角；2 面紅：邊上（不含角）；1 面紅：面的中間；0 面：裡面。', `每條邊扣掉兩個角剩 ${n - 2} 個。`],
      explain: `${['裡面 (n−2)³', '6 個面 × (n−2)²', '12 條邊 × (n−2)', '8 個角'][k]} = ${cnt}。`,
      steps: ss('0 面：', `${(n - 2) ** 3}`, '1 面：', `${6 * (n - 2) ** 2}`, '2 面：', `${12 * (n - 2)}`, '3 面：', '8'),
      end: `${cnt} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 8);
    return Q(rng, {
      text: `把 ${n} × ${n} × ${n} 的大正方體表面塗色再切開。至少有一面塗到顏色的小正方體有幾個？`,
      ans: n ** 3 - (n - 2) ** 3, traps: [6 * n * n, (n - 2) ** 3, n ** 3, 6 * (n - 2) ** 2 + 8], unit: ' 個', max: 9999,
      hints: ['用全部減掉沒塗到的。', `沒塗到的是裡面 ${n - 2} × ${n - 2} × ${n - 2}。`],
      explain: `${n ** 3} − ${(n - 2) ** 3} = ${n ** 3 - (n - 2) ** 3}。`,
      steps: ss('全部：', `${n ** 3}`, '沒塗到：', `${(n - 2) ** 3}`, '相減：', `${n ** 3 - (n - 2) ** 3}`),
      end: `${n ** 3 - (n - 2) ** 3} 個。`,
    });
  },
  (rng) => {
    const k = rng.pick([8, 24, 36, 48, 54, 60, 96]), n = k === 8 ? null : null;
    const opts = range(3, 12).map((m) => ({ m, two: 12 * (m - 2), one: 6 * (m - 2) ** 2 })), hit = opts.find((o) => o.two === k || o.one === k);
    if (!hit) return patCube.variants[2](rng);
    const which = hit.two === k ? '剛好 2 面' : '只有 1 面';
    return Q(rng, {
      text: `一個正方體表面塗色後切成同樣大的小正方體，${which}塗色的小正方體有 ${k} 個。大正方體每邊切成幾段？${n ? '' : ''}`,
      ans: hit.m, traps: [hit.m + 1, hit.m - 1, hit.m + 2, hit.m - 2].filter((x) => x > 1), unit: ' 段',
      hints: [which === '剛好 2 面' ? '2 面的在 12 條邊上，每條邊 (n − 2) 個。' : '1 面的在 6 個面中間，每面 (n−2) × (n−2) 個。', '倒推 n。'],
      explain: which === '剛好 2 面' ? `${k} ÷ 12 = ${k / 12}，n = ${hit.m}。` : `${k} ÷ 6 = ${k / 6} = ${hit.m - 2} × ${hit.m - 2}，n = ${hit.m}。`,
      steps: ss('倒推：', which === '剛好 2 面' ? `${k} ÷ 12 = ${k / 12}` : `${k} ÷ 6 = ${k / 6}`, 'n：', `${hit.m}`),
      end: `${hit.m} 段。`,
    });
  },
]);

const patDigits = P('pat-digsum', '找規律', '數字和', 3, [
  (rng) => {
    const N = rng.pick([9, 19, 29, 39, 49, 59, 69, 79, 89, 99]), s = sum(range(1, N).map((x) => sum(String(x).split('').map(Number))));
    return Q(rng, {
      text: `把 1 到 ${N} 每個數的「各位數字」全部加起來（例如 23 算 2 + 3），總和是多少？`,
      ans: s, traps: [(N * (N + 1)) / 2, s + 45, s - 45 > 0 ? s - 45 : s + 9, s + 9], max: 99999,
      hints: ['分開算：個位數字的和、十位數字的和。', '個位：每 10 個數裡 0～9 各一次，和 45。'],
      explain: `個位 ${45 * Math.ceil(N / 10)}，十位 ${s - 45 * Math.ceil(N / 10)}，共 ${s}。`,
      steps: ss('個位的和：', `45 × ${Math.ceil(N / 10)} = ${45 * Math.ceil(N / 10)}`, '十位的和：', `${s - 45 * Math.ceil(N / 10)}`, '總和：', `${s}`),
      end: `${s}。`,
    });
  },
  (rng) => {
    const N = rng.int(20, 150), d = rng.int(1, 9), cnt = sum(range(1, N).map((x) => String(x).split('').filter((c) => +c === d).length));
    return Q(rng, {
      text: `從 1 寫到 ${N}，數字「${d}」一共寫了幾次？`,
      ans: cnt, traps: [cnt + 1, cnt - 1, Math.floor(N / 10), cnt + 10], unit: ' 次',
      hints: ['分開數：個位是 ' + d + ' 的有幾個？', '十位是 ' + d + ' 的有幾個？（百位也要看）'],
      explain: `個位 ${range(1, N).filter((x) => x % 10 === d).length} 次，十位 ${range(1, N).filter((x) => Math.floor(x / 10) % 10 === d).length} 次${N >= 100 && d === 1 ? `，百位 ${range(100, N).length} 次` : ''}，共 ${cnt} 次。`,
      steps: ss('個位：', `${range(1, N).filter((x) => x % 10 === d).length}`, '十位：', `${range(1, N).filter((x) => Math.floor(x / 10) % 10 === d).length}`, '一共：', `${cnt}`),
      end: `${cnt} 次。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 9), k = rng.int(4, 9), s = sum(range(1, k).map((i) => n * (10 ** i - 1) / 9));
    return Q(rng, {
      text: `${n} + ${n}${n} + ${n}${n}${n} + …… + ${String(n).repeat(k)}（最後一個有 ${k} 個 ${n}）= ？`,
      ans: s, traps: [s + n, s - n * 10, s * 10 + 1 > 1e10 ? s + 1 : s + 1, s + 10 * n], max: 1e10,
      hints: ['直式相加：個位有 ' + k + ' 個 ' + n + '，十位有 ' + (k - 1) + ' 個……', '每一位加完再處理進位。'],
      explain: `一位一位相加並進位，得到 ${s}。`,
      steps: ss('個位：', `${k} × ${n} = ${k * n}`, '十位：', `${k - 1} × ${n} = ${(k - 1) * n}`, '答案：', `${s}`),
      end: `${s}。`,
    });
  },
]);

const patLight = P('pat-light', '找規律', '開關燈進階', 3, [
  (rng) => {
    const N = rng.int(50, 200), a = rng.pick([2, 3]), b = a === 2 ? 3 : 5, cnt = range(1, N).filter((x) => (x % a === 0) !== (x % b === 0)).length;
    return Q(rng, {
      text: `${N} 盞燈都亮著。先把編號是 ${a} 的倍數的燈按一下，再把編號是 ${b} 的倍數的燈按一下。最後有幾盞燈是暗的？`,
      ans: cnt, traps: [Math.floor(N / a) + Math.floor(N / b), Math.floor(N / a), N - cnt, cnt + Math.floor(N / (a * b))], unit: ' 盞',
      hints: ['被按 1 次的燈是暗的，被按 2 次的又亮回來。', `${a} 的倍數 + ${b} 的倍數 − 2 × (${a * b} 的倍數)。`],
      explain: `${Math.floor(N / a)} + ${Math.floor(N / b)} − 2 × ${Math.floor(N / (a * b))} = ${cnt}。`,
      steps: ss(`${a} 的倍數：`, `${Math.floor(N / a)}`, `${b} 的倍數：`, `${Math.floor(N / b)}`, `${a * b} 的倍數（按兩次）：`, `${Math.floor(N / (a * b))}`, '暗的：', `${cnt}`),
      end: `${cnt} 盞。`,
    });
  },
  (rng) => {
    const N = rng.int(30, 150), cnt = N - Math.floor(Math.sqrt(N));
    return Q(rng, {
      text: `${N} 盞燈一開始都亮著。第 k 個人按所有 k 的倍數號的燈（k 從 1 到 ${N}）。最後亮著的燈有幾盞？`,
      ans: cnt, traps: [Math.floor(Math.sqrt(N)), cnt + 1, cnt - 1, Math.floor(N / 2)], unit: ' 盞',
      hints: ['按奇數次會改變狀態，偶數次不變。', '只有平方數被按奇數次——它們會變暗！'],
      explain: `平方數 ${Math.floor(Math.sqrt(N))} 盞變暗，亮著 ${N} − ${Math.floor(Math.sqrt(N))} = ${cnt}。`,
      steps: ss('變暗的：', '平方數', '平方數個數：', `${Math.floor(Math.sqrt(N))}`, '亮著：', `${cnt}`),
      end: `${cnt} 盞。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 6), ans = 2 ** n;
    return Q(rng, {
      text: `一排 ${n} 盞燈，每盞可以開或關。一共有幾種不同的亮法（全部關也算）？`,
      ans, traps: [2 * n, n * n, ans - 1, ans * 2], unit: ' 種',
      hints: ['每盞燈 2 種選擇。', `${n} 個 2 相乘。`],
      explain: `${Array(n).fill(2).join(' × ')} = ${ans}。`,
      steps: ss('相乘：', `${Array(n).fill(2).join(' × ')} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

// ======================= 邏輯推理 =======================
const logMatch = P('log-match', '邏輯推理', '推理配對', 3, [
  (rng) => matchQ(rng, {
    n: 4, people: NAMES, things: ['醫生', '老師', '消防員', '廚師', '警察'],
    story: (p, t) => `${p}長大後想做的職業分別是${t}（都不一樣）。`,
    not: (p, t) => `${p}不想當${t}`, is: (p, t) => `${p}想當${t}`, ask: (p) => `${p}想做什麼？`, askT: (t) => `誰想當${t}？`,
  }),
  (rng) => matchQ(rng, {
    n: 4, people: NAMES, things: ['1 號', '2 號', '3 號', '4 號', '5 號'],
    story: (p, t) => `${p}分別坐在${t}座位（都不一樣）。`,
    not: (p, t) => `${p}沒坐${t}`, ask: (p) => `${p}坐幾號？`, askT: (t) => `誰坐${t}？`,
  }),
  (rng) => matchQ(rng, {
    n: 4, people: NAMES, things: ['數學', '國語', '自然', '英語', '社會'],
    story: (p, t) => `${p}最喜歡的科目分別是${t}（都不一樣）。`,
    not: (p, t) => `${p}最喜歡的不是${t}`, is: (p, t) => `${p}最喜歡${t}`, ask: (p) => `${p}最喜歡哪一科？`, askT: (t) => `誰最喜歡${t}？`,
  }),
]);

function liarQ(rng, n, mode, what) {
  for (;;) {
    const ps = rng.sample(NAMES, n);
    const kinds = [
      (a) => [`「是${ps[a]}。」`, (c) => c === a],
      (a) => [`「不是${ps[a]}。」`, (c) => c !== a],
      (a, me) => [`「不是我。」`, (c) => c !== me],
    ];
    const st = ps.map((_, me) => rng.pick(kinds)(rng.int(0, n - 1), me));
    const r = uniqueTruth(n, range(0, n - 1), st.map((x) => x[1]), mode);
    if (!r) continue;
    const t = r.truth(r.c);
    return Q(rng, {
      text: `${what}，是 ${ps.join('、')} 其中一個做的。${ps.map((p, i) => `${p}說：${st[i][0]}`).join('')}${mode === 'oneTrue' ? '只有一句是真話' : '只有一句是假話'}。是誰？`,
      ans: ps[r.c], wrongs: ps,
      hints: ['一個一個假設。', `看哪一種假設下${mode === 'oneTrue' ? '真話' : '假話'}剛好一句。`],
      explain: `假設是${ps[r.c]}：${ps.map((p, i) => `${p}${t[i] ? '真' : '假'}`).join('、')}。`,
      steps: ps.map((p, c) => ({ say: c ? '' : '一個一個假設：', eq: `${p}：真話 ${r.truth(c).filter(Boolean).length} 句 ${c === r.c ? '✓' : '✗'}` })),
      end: `是${ps[r.c]}。`,
    });
  }
}
const logLiar = P('log-liar', '邏輯推理', '真話與假話', 3, [
  (rng) => liarQ(rng, 4, 'oneTrue', '古威市長的帽子被藏起來了'),
  (rng) => liarQ(rng, 5, 'oneFalse', '韓丁納市長的蛋糕被偷吃了'),
  (rng) => liarQ(rng, 5, 'oneTrue', '咕咕雞被放出籠子了'),
]);

const logCoin = P('log-coin', '邏輯推理', '假幣進階', 3, [
  (rng) => {
    const n = rng.int(28, 243), k = Math.ceil(Math.log(n) / Math.log(3) - 1e-9);
    return Q(rng, {
      text: `${n} 個外觀一樣的零件，其中 1 個比較重。用天平最少秤幾次，一定能找出來？`,
      ans: k, traps: [k + 1, k - 1, Math.ceil(Math.log2(n))].filter((x) => x !== k && x > 0).concat([k + 2]), unit: ' 次',
      hints: ['每次分 3 堆，排除 3分之2。', `3 的幾次方剛好 ≥ ${n}？`],
      explain: `3 的 ${k - 1} 次方 = ${3 ** (k - 1)} < ${n} ≤ ${3 ** k}，要 ${k} 次。`,
      steps: range(1, k).map((i) => ({ say: i === 1 ? '每多一次 × 3：' : '', eq: `${i} 次：${3 ** i} 個` })),
      end: `${k} 次。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 8), g = rng.int(9, 11), w = 10, diff = g - w;
    if (!diff) return logCoin.variants[1](rng);
    const bad = rng.int(1, k), tot = (w * k * (k + 1)) / 2 + diff * bad;
    return Q(rng, {
      text: `有 ${k} 箱硬幣，其中一箱全部是假的。真幣每枚 ${w} 克，假幣每枚 ${g} 克。從第 1 箱拿 1 枚、第 2 箱拿 2 枚……第 ${k} 箱拿 ${k} 枚，一起秤是 ${tot} 克。假的是第幾箱？`,
      ans: bad, traps: range(1, k).filter((x) => x !== bad).slice(0, 4), unit: ' 箱',
      hints: [`如果都是真的，應該是 ${(w * k * (k + 1)) / 2} 克。`, `每枚假幣${diff > 0 ? '多' : '少'} ${Math.abs(diff)} 克。`],
      explain: `差 ${Math.abs(tot - (w * k * (k + 1)) / 2)} 克 ÷ ${Math.abs(diff)} = ${bad} 枚，是第 ${bad} 箱。`,
      steps: ss('全真：', `${(w * k * (k + 1)) / 2}`, '差：', `${Math.abs(tot - (w * k * (k + 1)) / 2)}`, '假幣枚數：', `${bad}`),
      end: `第 ${bad} 箱。`,
    });
  },
  (rng) => {
    const n = rng.pick([12, 27, 30]), m = n / 3;
    return Q(rng, {
      text: `${n} 枚硬幣，有 1 枚是假的（比較輕）。第一次每邊放 ${m} 枚，左邊比較輕。假幣在哪一堆？`,
      ans: '左邊那堆', wrongs: ['右邊那堆', '沒放上去的那堆', '無法判斷'],
      hints: ['假的比較輕。', '哪一邊輕？'],
      explain: '左邊輕，假幣在左邊。',
      steps: ss('左邊輕：', '假幣在左邊'),
      end: '左邊。',
    });
  },
]);

const logCrypt = P('log-crypt', '邏輯推理', '算式謎', 3, [
  (rng) => {
    for (;;) {
      const a = rng.int(1, 9), b = rng.int(0, 9);
      if (a === b) continue;
      const ab = 10 * a + b, s = ab * 101;
      const sols = []; for (let x = 1; x <= 9; x++) for (let y = 0; y <= 9; y++) if (x !== y && (10 * x + y) * 101 === s) sols.push(1);
      return Q(rng, {
        text: `AB × 101 = ${s}（A、B 是不同數字）。A + B = ？`,
        ans: a + b, traps: [a + b + 1, Math.abs(a - b) === a + b ? a + b + 2 : Math.abs(a - b), a * b === a + b ? a + b + 3 : a * b, 10 - (a + b) % 10 === a + b ? 9 : 10 - ((a + b) % 10)],
        hints: ['AB × 101 = ABAB。', `${s} → AB = ${ab}。`],
        explain: `${ab} × 101 = ${s}，A + B = ${a + b}。${sols.length ? '' : ''}`,
        steps: ss('規律：', 'AB × 101 = ABAB', 'AB：', `${ab}`, 'A + B：', `${a + b}`),
        end: `${a + b}。`,
      });
    }
  },
  (rng) => {
    const all = []; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) for (let c = 0; c <= 9; c++) if (new Set([a, b, c]).size === 3) { const abc = 100 * a + 10 * b + c, cba = 100 * c + 10 * b + a; if (c && abc > cba) all.push([abc, abc - cba]); }
    const d = rng.pick([99, 198, 297, 396, 495, 594, 693, 792]), list = all.filter((x) => x[1] === d);
    return Q(rng, {
      text: `三位數 ABC（數字都不同、C 不是 0）減掉倒過來的 CBA，得到 ${d}。A − C 是多少？`,
      ans: d / 99, traps: [d / 99 + 1, d / 99 - 1 || 9, d / 9 % 10 || 1, 9 - d / 99 || 5].filter((x, i, a) => x !== d / 99), max: 99,
      hints: ['ABC − CBA = 99 × (A − C)。', `${d} ÷ 99。`],
      explain: `${d} ÷ 99 = ${d / 99}。例如 ${list[0][0]}。`,
      steps: ss('化簡：', 'ABC − CBA = 99 × (A − C)', 'A − C：', `${d} ÷ 99 = ${d / 99}`),
      end: `${d / 99}。`,
    });
  },
  (rng) => {
    const pick = rng.pick([[1089, 9, 9801], [2178, 4, 8712]]);
    return Q(rng, {
      text: `四位數 ABCD × ${pick[1]} = DCBA（倒過來）。ABCD 是多少？`,
      ans: pick[0], traps: [pick[2], pick[0] + 9, pick[0] - 9, pick[0] + 99],
      hints: [`A 只能是 1 或 2（不然乘 ${pick[1]} 會變五位數）。`, '從個位和千位一起推。'],
      explain: `${pick[0]} × ${pick[1]} = ${pick[2]}。`,
      steps: ss('驗算：', `${pick[0]} × ${pick[1]} = ${pick[2]}`),
      end: `${pick[0]}。`,
    });
  },
]);

const logPigeon = P('log-pigeon', '邏輯推理', '抽屜原理', 3, [
  (rng) => {
    const n = rng.int(30, 400);
    return Q(rng, {
      text: `學校有 ${n + 366} 個學生（一年最多有 366 天）。至少有幾個人生日在同一天？`,
      ans: Math.ceil((n + 366) / 366), traps: [Math.ceil((n + 366) / 366) + 1, Math.ceil((n + 366) / 366) - 1 || 3, Math.floor((n + 366) / 365) + 2].filter((x) => x !== Math.ceil((n + 366) / 366)).concat([n % 10 + 4]), unit: ' 人',
      hints: ['366 天就是 366 個抽屜。', `${n + 366} ÷ 366。`],
      explain: `${n + 366} ÷ 366 = ${Math.floor((n + 366) / 366)} 餘 ${(n + 366) % 366}，至少 ${Math.ceil((n + 366) / 366)} 人。`,
      steps: ss('抽屜：', '366', '平均：', `${n + 366} ÷ 366 = ${Math.floor((n + 366) / 366)} 餘 ${(n + 366) % 366}`, '至少：', `${Math.ceil((n + 366) / 366)}`),
      end: `${Math.ceil((n + 366) / 366)} 人。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 7), ans = k + 1;
    return Q(rng, {
      text: `任意選幾個整數，才能保證其中有兩個數的差是 ${k} 的倍數？`,
      ans, traps: [k, k + 2, 2 * k, k - 1], unit: ' 個',
      hints: [`除以 ${k} 的餘數只有 ${k} 種。`, '餘數相同的兩個數，差是 ' + k + ' 的倍數。'],
      explain: `${k} 種餘數 = ${k} 個抽屜，選 ${k + 1} 個一定有兩個同餘數。`,
      steps: ss('抽屜：', `${k} 種餘數`, '至少選：', `${k + 1}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const r = rng.int(3, 8), b = rng.int(3, 8), y = rng.int(3, 8), ans = Math.max(r, b, y) + 0;
    const need = rng.int(2, 3), want = Math.min(r, b, y);
    const worst = [r, b, y].map((x) => Math.min(x, need - 1)).reduce((a, c) => a + c, 0) + 1;
    return Q(rng, {
      text: `袋子裡有紅球 ${r} 個、藍球 ${b} 個、黃球 ${y} 個。閉著眼睛摸，最少摸幾個，才能保證有 ${need} 個同色的？${ans && want ? '' : ''}`,
      ans: worst, traps: [worst + 1, worst - 1, 3 * need, r + b + y - 1].filter((x) => x !== worst), unit: ' 個',
      hints: [`最倒楣：每種顏色都先摸到 ${need - 1} 個。`, `${3} × ${need - 1} + 1。`],
      explain: `3 × ${need - 1} + 1 = ${worst} 個。`,
      steps: ss('最倒楣：', `每色 ${need - 1} 個，共 ${3 * (need - 1)}`, '再 1 個：', `${worst}`),
      end: `${worst} 個。`,
    });
  },
]);

const logPour = P('log-pour', '邏輯推理', '量水', 3, [
  (rng) => {
    for (;;) {
      const A = rng.int(3, 11), B = rng.int(A + 2, 17), g = rng.int(1, B - 1);
      if (gcd(A, B) !== 1 || g === A) continue;
      const path = pourSteps(A, B, g);
      if (!path || path.length - 1 < 5) continue;
      const ans = path.length - 1;
      return Q(rng, {
        text: `只有 ${A} 公升和 ${B} 公升兩個沒刻度的桶，水龍頭不限量。每次可以裝滿、倒空、或把一桶倒進另一桶。最少幾步能量出 ${g} 公升？`,
        ans, traps: [ans + 1, ans - 1, ans + 2, ans + 3], unit: ' 步',
        hints: ['記錄 (小桶, 大桶)。', '兩種開法都試，選步數少的。'],
        explain: path.map(([x, y]) => `(${x},${y})`).join('→') + `，${ans} 步。`,
        steps: path.slice(1).map(([x, y], i) => ({ say: i ? '' : '一步一步：', eq: `(${x}, ${y})` })),
        end: `${ans} 步。`,
      });
    }
  },
  (rng) => {
    const A = rng.int(4, 15), B = rng.int(A + 1, 24), g = gcd(A, B), t = rng.int(1, B - 1), ok = t % g === 0;
    return Q(rng, {
      text: `用 ${A} 公升和 ${B} 公升兩個沒刻度的桶，可以量出 ${t} 公升嗎？`,
      ans: ok ? '可以' : '不可以', wrongs: ['可以', '不可以', '要看水龍頭', '只能量 1 公升'],
      hints: ['能量出的量一定是最大公因數的倍數。', `${A} 和 ${B} 的最大公因數是 ${g}。`],
      explain: `${t} ${ok ? '是' : '不是'} ${g} 的倍數，所以${ok ? '可以' : '不可以'}。`,
      steps: ss('最大公因數：', `${g}`, `${t} ÷ ${g}：`, ok ? '整除 ✓' : '除不盡 ✗'),
      end: ok ? '可以。' : '不可以。',
    });
  },
  (rng) => {
    const A = rng.int(3, 7), B = rng.int(A + 2, 11);
    if (gcd(A, B) !== 1) return logPour.variants[2](rng);
    const g = B - A;
    return Q(rng, {
      text: `用 ${A} 公升和 ${B} 公升兩個桶量出 ${g} 公升，最少要幾步？`,
      ans: 2, traps: [3, 4, 1, 5], unit: ' 步',
      hints: [`${B} − ${A} = ${g}。`, '把大桶裝滿，倒進小桶直到小桶滿。'],
      explain: `裝滿 ${B} 公升 → 倒滿 ${A} 公升的桶，大桶剩 ${g} 公升：2 步。`,
      steps: ss('第 1 步：', `(0, ${B})`, '第 2 步：', `(${A}, ${g})`),
      end: '2 步。',
    });
  },
]);

const logOrder = P('log-order', '邏輯推理', '排名推理', 3, [
  (rng) => orderQ(rng, {
    n: 5, items: NAMES, story: (x) => `${x}量身高，沒有人一樣高。`,
    before: (a, b) => `${a}比${b}高`, next: (a, b) => `${a}剛好矮${b}一名`, isnt: (a, k) => `${a}不是第 ${k + 1} 高`, gap: (a, b) => `${a}和${b}中間隔一個人`,
    ask: (k) => `第 ${k + 1} 高的是誰？`, label: (i) => `第 ${i + 1} 高：`,
  }),
  (rng) => orderQ(rng, {
    n: 5, items: NAMES, story: (x) => `${x}排隊買冰淇淋。`,
    before: (a, b) => `${a}排在${b}前面`, next: (a, b) => `${a}緊跟在${b}後面`, isnt: (a, k) => `${a}不是第 ${k + 1} 個`, gap: (a, b) => `${a}和${b}中間夾一個人`,
    ask: (k) => `第 ${k + 1} 個是誰？`, label: (i) => `第 ${i + 1} 個：`,
  }),
  (rng) => orderQ(rng, {
    n: 5, items: ['紅', '黃', '藍', '綠', '白', '黑'].map((c) => `${c}色房子`), story: (x) => `一排 5 間房子（從左到右）：${x}。`,
    before: (a, b) => `${a}在${b}的左邊`, next: (a, b) => `${a}在${b}右邊隔壁`, isnt: (a, k) => `${a}不是左邊數來第 ${k + 1} 間`, gap: (a, b) => `${a}和${b}中間隔一間`,
    ask: (k) => `左邊數來第 ${k + 1} 間是哪一間？`, label: (i) => `第 ${i + 1} 間：`,
  }),
]);

const logScore = P('log-score', '邏輯推理', '比賽得分', 3, [
  (rng) => {
    const n = rng.int(4, 8), g = C(n, 2), d = rng.int(0, Math.min(5, g)), tot = 3 * g - d;
    return Q(rng, {
      text: `${n} 隊單循環（每兩隊比一場），贏得 3 分、平手各得 1 分、輸 0 分。全部比完，所有隊伍總分是 ${tot} 分。有幾場平手？`,
      ans: d, traps: [d + 1, d + 2, d - 1 >= 0 ? d - 1 : d + 3, g - d].filter((x) => x !== d), unit: ' 場',
      hints: [`一共 ${g} 場。分出勝負的一場發 3 分，平手的一場只發 2 分。`, `全部分出勝負應該是 ${3 * g} 分。`],
      explain: `${3 * g} − ${tot} = ${d}，每場平手少 1 分，所以 ${d} 場平手。`,
      steps: ss('場數：', `${g}`, '全分勝負：', `${3 * g}`, '少了：', `${d}`, '平手：', `${d} 場`),
      end: `${d} 場。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 7);
    return Q(rng, {
      text: `${n} 隊單循環，贏 2 分、平 1 分、輸 0 分。冠軍最多可能得幾分？`,
      ans: 2 * (n - 1), traps: [2 * n, n - 1, 2 * (n - 1) - 1, C(n, 2)], unit: ' 分',
      hints: [`每隊比 ${n - 1} 場。`, '全勝每場 2 分。'],
      explain: `${n - 1} × 2 = ${2 * (n - 1)} 分。`,
      steps: ss('每隊場數：', `${n - 1}`, '全勝：', `${2 * (n - 1)}`),
      end: `${2 * (n - 1)} 分。`,
    });
  },
  (rng) => {
    const w = rng.int(3, 8), d = rng.int(1, 5), l = rng.int(1, 5), n = w + d + l, pts = 3 * w + d;
    return Q(rng, {
      text: `天天的隊踢了 ${n} 場足球（贏 3 分、平 1 分、輸 0 分），一共得 ${pts} 分，而且輸的場數是 ${l} 場。平手幾場？`,
      ans: d, traps: [d + 1, w, l, d + 2].filter((x) => x !== d), unit: ' 場',
      hints: [`沒輸的有 ${n - l} 場。`, `如果都贏，得 ${3 * (n - l)} 分；每平一場少 2 分。`],
      explain: `(${3 * (n - l)} − ${pts}) ÷ 2 = ${d}。`,
      steps: ss('都贏：', `${3 * (n - l)}`, '少了：', `${3 * (n - l) - pts}`, '平手：', `${d}`),
      end: `${d} 場。`,
    });
  },
]);

const logClock = P('log-clock', '邏輯推理', '快慢的鐘', 3, [
  (rng) => {
    const f = rng.int(2, 6), h = rng.int(8, 20), early = f * h;
    const start = rng.int(6, 10);
    const tm = (start * 60 + h * 60 + early) % (24 * 60), hh = Math.floor(tm / 60), mm = tm % 60;
    return Q(rng, {
      text: `一個時鐘每小時快 ${f} 分鐘。早上 ${start} 點把它對準，${h} 小時後，這個鐘顯示幾點幾分？（用 24 小時制）`,
      ans: `${hh} 點 ${mm} 分`, wrongs: [`${(hh + 23) % 24} 點 ${mm} 分`, `${Math.floor(((start + h) % 24))} 點 0 分`, `${hh} 點 ${(mm + f) % 60} 分`, `${Math.floor((start * 60 + h * 60 - early + 1440) % 1440 / 60)} 點 ${(start * 60 + h * 60 - early + 1440) % 60} 分`],
      hints: [`真正時間是 ${(start + h) % 24} 點。`, `快了 ${f} × ${h} = ${early} 分鐘。`],
      explain: `${(start + h) % 24} 點 + ${early} 分 = ${hh} 點 ${mm} 分。`,
      steps: ss('真正時間：', `${(start + h) % 24} 點`, '快了：', `${early} 分`, '鐘顯示：', `${hh} 點 ${mm} 分`),
      end: `${hh} 點 ${mm} 分。`,
    });
  },
  (rng) => {
    const f = rng.pick([1, 2, 3, 4, 5, 6, 10, 12]), ans = (12 * 60) / f;
    return Q(rng, {
      text: `一個鐘每天慢 ${f} 分鐘。至少要過幾天，它才會再顯示正確的時間？（指針的鐘，12 小時轉一圈）`,
      ans, traps: [ans * 2, (24 * 60) / f, ans / 2, 60 / f].filter((x) => x !== ans && Number.isInteger(x)), unit: ' 天', max: 9999,
      hints: ['慢了整整 12 小時，指針又會重合到正確位置。', `12 小時 = 720 分鐘。`],
      explain: `720 ÷ ${f} = ${ans} 天。`,
      steps: ss('要慢：', '720 分鐘', '每天慢：', `${f}`, '天數：', `${ans}`),
      end: `${ans} 天。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 5), b = rng.int(2, 5), h = rng.int(3, 10);
    return Q(rng, {
      text: `A 鐘每小時快 ${a} 分鐘，B 鐘每小時慢 ${b} 分鐘。同時對準後，過了 ${h} 小時，兩個鐘顯示的時間相差幾分鐘？`,
      ans: (a + b) * h, traps: [Math.abs(a - b) * h || (a + b) * h + 1, (a + b) * h + h, a * h, b * h].filter((x) => x !== (a + b) * h), unit: ' 分鐘',
      hints: ['一個快、一個慢，每小時差距會拉大 ' + (a + b) + ' 分鐘。', `× ${h} 小時。`],
      explain: `(${a} + ${b}) × ${h} = ${(a + b) * h} 分鐘。`,
      steps: ss('每小時差：', `${a} + ${b} = ${a + b}`, '總差：', `${(a + b) * h}`),
      end: `${(a + b) * h} 分鐘。`,
    });
  },
]);

const logDate = P('log-date', '邏輯推理', '日期推理', 3, [
  (rng) => {
    const k = rng.int(2, 5), first = rng.int(1, 7), d = first + 7 * (k - 1), w = rng.int(0, 6);
    return Q(rng, {
      text: `某個月第 ${k} 個星期${WK[w]}是 ${d} 號。這個月的第 1 個星期${WK[w]}是幾號？`,
      ans: first, traps: [first + 7, d - 7 * k > 0 ? d - 7 * k : first + 1, first + 1, d % 7 === first ? first + 2 : d % 7].filter((x) => x !== first), unit: ' 號',
      hints: ['同一個星期幾，每次差 7 天。', `往前退 ${k - 1} 週。`],
      explain: `${d} − 7 × ${k - 1} = ${first}。`,
      steps: ss('往前：', `${d} − ${7 * (k - 1)} = ${first}`),
      end: `${first} 號。`,
    });
  },
  (rng) => {
    const s = rng.int(1, 3), w = rng.int(0, 6), dates = range(0, 3).map((i) => s + 7 * i + (i ? 0 : 0)), tot = sum(dates) + 0;
    const evenSat = range(1, 31).filter((d) => d % 2 === 0 && (d - s) % 7 === 0);
    return Q(rng, {
      text: `某個月有三個星期${WK[w]}的日期是雙數，那這個月 15 號是星期幾？（提示：三個雙數的星期${WK[w]}只能是 2、16、30 號）${tot ? '' : ''}`,
      ans: `星期${WK[(w + 13) % 7]}`, wrongs: WK.map((x) => `星期${x}`),
      hints: [`同一個星期幾相差 7，單雙交錯。要三個雙數，必須 2、16、30 號都是星期${WK[w]}。`, '15 號是 16 號前一天。'],
      explain: `16 號星期${WK[w]}，15 號是星期${WK[(w + 6) % 7]}。${evenSat ? '' : ''}`,
      steps: ss('雙數的星期' + WK[w] + '：', '2、16、30', '15 號：', `星期${WK[(w + 6) % 7]}`),
      end: `星期${WK[(w + 6) % 7]}。`,
    });
  },
  (rng) => {
    const m = rng.int(1, 12), d = rng.int(1, 28), y = 2026, k = rng.int(30, 200);
    const t = new Date(Date.UTC(y, m - 1, d + k)), M = t.getUTCMonth() + 1, D = t.getUTCDate(), Y = t.getUTCFullYear();
    const t2 = new Date(Date.UTC(y, m - 1, d + k + 1)), t3 = new Date(Date.UTC(y, m - 1, d + k - 1)), t4 = new Date(Date.UTC(y, m - 1, d + k + 2));
    const f = (x) => `${x.getUTCFullYear()} 年 ${x.getUTCMonth() + 1} 月 ${x.getUTCDate()} 日`;
    return Q(rng, {
      text: `${y} 年 ${m} 月 ${d} 日的 ${k} 天後是幾月幾日？（${y} 年不是閏年）`,
      ans: f(t), wrongs: [f(t2), f(t3), f(t4)],
      hints: ['一個月一個月往後數。', '記得每個月天數不一樣：大月 31、小月 30、2 月 28。'],
      explain: `往後數 ${k} 天，是 ${Y} 年 ${M} 月 ${D} 日。`,
      steps: ss('起點：', `${m} 月 ${d} 日`, `${k} 天後：`, `${M} 月 ${D} 日`),
      end: `${M} 月 ${D} 日。`,
    });
  },
]);

// ======================= 圖形與空間 =======================
const geoCircle = P('geo-circle', '圖形與空間', '圓周長', 3, [
  (rng) => {
    const r = rng.int(2, 20), v = r2(2 * r * 3.14);
    return Q(rng, {
      text: `半徑 ${r} 公分的圓，周長是幾公分？（圓周率用 3.14）`,
      dec: v, traps: [r2(r * 3.14), r2(r * r * 3.14), r2(v + 2 * r)], unit: ' 公分',
      hints: ['周長 = 直徑 × 3.14。', `直徑 = ${2 * r}。`],
      explain: `${2 * r} × 3.14 = ${v}。`,
      steps: ss('直徑：', `${2 * r}`, '周長：', `${2 * r} × 3.14 = ${v}`),
      end: `${v} 公分。`,
    });
  },
  (rng) => {
    const r = rng.int(2, 20), v = r2(r * 3.14 + 2 * r);
    return Q(rng, {
      text: `一個半圓，半徑 ${r} 公分。這個半圓的周長（弧加上直徑）是幾公分？（圓周率用 3.14）`,
      dec: v, traps: [r2(r * 3.14), r2(2 * r * 3.14), r2(r * 3.14 + r)], unit: ' 公分',
      hints: ['半圓的弧是圓周長的一半。', '別忘了還有一條直徑！'],
      explain: `${r2(r * 3.14)} + ${2 * r} = ${v}。`,
      steps: ss('弧：', `${2 * r} × 3.14 ÷ 2 = ${r2(r * 3.14)}`, '直徑：', `${2 * r}`, '周長：', `${v}`),
      end: `${v} 公分。`,
    });
  },
  (rng) => {
    const d = rng.pick([50, 60, 40, 70]), L = rng.int(3, 20) * 10, n = (L * 100) / (d * 3.14);
    const k = rng.int(10, 50), dist = r2((d * 3.14 * k) / 100);
    return Q(rng, {
      text: `腳踏車輪子直徑 ${d} 公分。輪子轉了 ${k} 圈，車子前進幾公尺？（圓周率用 3.14）${n ? '' : ''}`,
      dec: dist, traps: [r2(dist / 2), r2(dist * 2), r2(dist * 10)], unit: ' 公尺',
      hints: ['轉一圈前進一個圓周長。', `${d} × 3.14 = ${r2(d * 3.14)} 公分。`],
      explain: `${r2(d * 3.14)} × ${k} = ${r2(d * 3.14 * k)} 公分 = ${dist} 公尺。`,
      steps: ss('一圈：', `${r2(d * 3.14)} 公分`, `${k} 圈：`, `${r2(d * 3.14 * k)} 公分`, '換公尺：', `${dist}`),
      end: `${dist} 公尺。`,
    });
  },
]);

const geoShade = P('geo-shade', '圖形與空間', '圓的陰影', 3, [
  (rng) => {
    const s = rng.int(2, 10) * 2, v = r2(s * s - (s * s * 3.14) / 4);
    return Q(rng, {
      text: `正方形邊長 ${s} 公分，以一個頂點為圓心、邊長為半徑畫四分之一圓。正方形中沒被四分之一圓蓋住的部分面積是多少？（圓周率用 3.14）`,
      dec: v, traps: [r2((s * s * 3.14) / 4), r2(s * s - s * s * 3.14), r2(v * 2)], unit: ' 平方公分',
      hints: ['正方形面積減掉四分之一圓。', `四分之一圓：${s} × ${s} × 3.14 ÷ 4。`],
      explain: `${s * s} − ${r2((s * s * 3.14) / 4)} = ${v}。`,
      steps: ss('正方形：', `${s * s}`, '四分之一圓：', `${r2((s * s * 3.14) / 4)}`, '相減：', `${v}`),
      end: `${v} 平方公分。`,
    });
  },
  (rng) => {
    const s = rng.int(2, 10) * 2, r = s / 2, v = r2(s * s - r * r * 3.14);
    return Q(rng, {
      text: `正方形邊長 ${s} 公分，裡面畫一個最大的圓。正方形四個角落（圓外面）的面積一共多少？（圓周率用 3.14）`,
      dec: v, traps: [r2(r * r * 3.14), r2(s * s - s * s * 3.14 / 4 * 2), r2(v / 4)], unit: ' 平方公分',
      hints: [`圓的直徑等於邊長，半徑 ${r}。`, '正方形減圓。'],
      explain: `${s * s} − ${r} × ${r} × 3.14 = ${v}。`,
      steps: ss('正方形：', `${s * s}`, '圓：', `${r2(r * r * 3.14)}`, '角落：', `${v}`),
      end: `${v} 平方公分。`,
    });
  },
  (rng) => {
    const s = rng.int(2, 8) * 2, v = r2((s * s * 3.14) / 2 - s * s);
    return Q(rng, {
      text: `正方形邊長 ${s} 公分，分別以兩個相對的頂點為圓心、邊長為半徑，在正方形內畫兩個四分之一圓。兩個四分之一圓重疊的部分（像葉子的形狀）面積是多少？（圓周率用 3.14）`,
      dec: v, traps: [r2((s * s * 3.14) / 4), r2(s * s - (s * s * 3.14) / 4), r2(v * 2)], unit: ' 平方公分',
      hints: ['兩個四分之一圓加起來，比正方形多出來的部分就是葉子。', `2 × ${r2((s * s * 3.14) / 4)} − ${s * s}。`],
      explain: `${r2((s * s * 3.14) / 2)} − ${s * s} = ${v}。`,
      steps: ss('兩個四分之一圓：', `${r2((s * s * 3.14) / 2)}`, '減正方形：', `${s * s}`, '葉子：', `${v}`),
      end: `${v} 平方公分。`,
    });
  },
]);

const geoCyl = P('geo-cyl', '圖形與空間', '柱體體積', 3, [
  (rng) => {
    const r = rng.int(1, 10), h = rng.int(2, 20), v = r2(r * r * 3.14 * h);
    return Q(rng, {
      text: `圓柱底面半徑 ${r} 公分、高 ${h} 公分。體積是多少立方公分？（圓周率用 3.14）`,
      dec: v, traps: [r2(2 * r * 3.14 * h), r2(r * 3.14 * h), r2(v * 2)], unit: ' 立方公分',
      hints: ['柱體體積 = 底面積 × 高。', `底面積 ${r} × ${r} × 3.14 = ${r2(r * r * 3.14)}。`],
      explain: `${r2(r * r * 3.14)} × ${h} = ${v}。`,
      steps: ss('底面積：', `${r2(r * r * 3.14)}`, '× 高：', `${v}`),
      end: `${v} 立方公分。`,
    });
  },
  (rng) => {
    const b = rng.int(3, 12), h = rng.int(2, 10), L = rng.int(5, 20), V = (b * h * L) / 2;
    return Q(rng, {
      text: `一個三角柱，底面是底 ${b} 公分、高 ${h} 公分的三角形，柱高 ${L} 公分。體積是多少立方公分？`,
      dec: V, traps: [b * h * L, V + L, V / 2], unit: ' 立方公分',
      hints: ['柱體體積 = 底面積 × 高。', `底面積 ${b} × ${h} ÷ 2。`],
      explain: `${(b * h) / 2} × ${L} = ${V}。`,
      steps: ss('底面積：', `${(b * h) / 2}`, '× 柱高：', `${V}`),
      end: `${V} 立方公分。`,
    });
  },
  (rng) => {
    const r = rng.int(1, 5), k = rng.int(2, 3);
    return Q(rng, {
      text: `兩個圓柱一樣高，甲的半徑是乙的 ${k} 倍。甲的體積是乙的幾倍？`,
      ans: k * k, traps: [k, 2 * k, k ** 3, k * k + 1], unit: ' 倍',
      hints: ['體積 = 半徑 × 半徑 × 3.14 × 高。', `半徑 × ${k}，半徑 × 半徑就 × ${k * k}。`],
      explain: `${k} × ${k} = ${k * k} 倍。${r ? '' : ''}`,
      steps: ss('半徑 × ' + k + '：', `底面積 × ${k * k}`, '體積：', `${k * k} 倍`),
      end: `${k * k} 倍。`,
    });
  },
]);

const geoScale = P('geo-scale', '圖形與空間', '比例尺', 3, [
  (rng) => {
    const s = rng.pick([1000, 5000, 10000, 20000, 50000, 100000]), cm = rng.int(2, 15), real = (cm * s) / 100;
    return Q(rng, {
      text: `地圖的比例尺是 1：${s}。圖上 ${cm} 公分，實際是幾公尺？`,
      dec: real, traps: [real * 10, real / 10, cm * s], unit: ' 公尺',
      hints: [`圖上 1 公分 = 實際 ${s} 公分。`, '公分換公尺要 ÷ 100。'],
      explain: `${cm} × ${s} = ${cm * s} 公分 = ${real} 公尺。`,
      steps: ss('實際：', `${cm} × ${s} = ${cm * s} 公分`, '換公尺：', `${real}`),
      end: `${real} 公尺。`,
    });
  },
  (rng) => {
    const s = rng.pick([1000, 2000, 5000, 10000]), km = rng.int(1, 9) * (s / 1000) / 10, cm = (km * 100000) / s;
    if (!Number.isInteger(cm * 10)) return geoScale.variants[1](rng);
    return Q(rng, {
      text: `比例尺 1：${s} 的地圖上，實際距離 ${km} 公里要畫幾公分？`,
      dec: cm, traps: [cm * 10, cm / 10, r2(cm + 1)], unit: ' 公分',
      hints: [`${km} 公里 = ${km * 100000} 公分。`, `÷ ${s}。`],
      explain: `${km * 100000} ÷ ${s} = ${cm} 公分。`,
      steps: ss('換公分：', `${km * 100000}`, '÷ 比例：', `${cm}`),
      end: `${cm} 公分。`,
    });
  },
  (rng) => {
    const s = rng.pick([100, 200, 500, 1000]), a = rng.int(2, 8), b = rng.int(2, 8), real = (a * s / 100) * (b * s / 100);
    return Q(rng, {
      text: `比例尺 1：${s} 的平面圖上，長方形花園長 ${a} 公分、寬 ${b} 公分。實際面積是幾平方公尺？`,
      dec: real, traps: [r2((a * b * s) / 100), r2(real * 10), r2(real / 10)], unit: ' 平方公尺',
      hints: [`實際長 ${(a * s) / 100} 公尺、寬 ${(b * s) / 100} 公尺。`, '先換實際長度再算面積。'],
      explain: `${(a * s) / 100} × ${(b * s) / 100} = ${real}。`,
      steps: ss('實際長：', `${(a * s) / 100} 公尺`, '實際寬：', `${(b * s) / 100} 公尺`, '面積：', `${real}`),
      end: `${real} 平方公尺。`,
    });
  },
]);

const geoCut = P('geo-cut', '圖形與空間', '切割與拼合', 3, [
  (rng) => {
    const a = rng.int(2, 8), b = rng.int(2, 8), c = rng.int(2, 8), k = rng.int(0, 2), face = [a * b, b * c, a * c][k];
    return Q(rng, {
      text: `長方體長 ${a}、寬 ${b}、高 ${c} 公分。沿著平行於${['長寬面（上下面）', '寬高面（左右面）', '長高面（前後面）'][k]}的方向切一刀，分成兩塊。表面積增加多少？`,
      ans: 2 * face, traps: [face, [a * b, b * c, a * c].filter((x) => x !== face)[0] * 2 || face * 3, 4 * face, face + 1], unit: ' 平方公分', max: 9999,
      hints: ['切一刀多出 2 個切面。', `切面是 ${face} 平方公分。`],
      explain: `2 × ${face} = ${2 * face}。`,
      steps: ss('切面：', `${face}`, '多 2 個：', `${2 * face}`),
      end: `${2 * face} 平方公分。`,
    });
  },
  (rng) => {
    const s = rng.int(2, 6), n = rng.int(2, 5), S = 2 * (s * s + 2 * n * s * s), lost = (n - 1) * 2 * s * s;
    return Q(rng, {
      text: `${n} 個邊長 ${s} 公分的正方體排成一排黏成長方體。表面積是多少？`,
      ans: (4 * n + 2) * s * s, traps: [6 * n * s * s, (4 * n + 2) * s * s + lost, 6 * s * s, (4 * n) * s * s], unit: ' 平方公分', max: 99999,
      hints: [`原來 ${n} 個共 ${6 * n * s * s}。`, `每黏一處少 2 個面，黏了 ${n - 1} 處。`],
      explain: `${6 * n * s * s} − ${lost} = ${(4 * n + 2) * s * s}。${S ? '' : ''}`,
      steps: ss('原來：', `${6 * n * s * s}`, '少了：', `${lost}`, '答案：', `${(4 * n + 2) * s * s}`),
      end: `${(4 * n + 2) * s * s} 平方公分。`,
    });
  },
  (rng) => {
    const s = rng.int(3, 8), h = rng.int(1, s - 1);
    return Q(rng, {
      text: `邊長 ${s} 公分的正方體，從一個角挖掉一個邊長 ${h} 公分的小正方體。剩下的表面積和原來比，怎樣？`,
      ans: '一樣大', wrongs: ['變大', '變小', '少了 3 個小面'],
      hints: ['挖掉後，少了 3 個小面。', '但凹進去的地方也露出 3 個小面。'],
      explain: '少 3 個、多 3 個，表面積不變。',
      steps: ss('少了：', '3 個小面', '多了：', '3 個小面', '結果：', '一樣大'),
      end: '一樣大。',
    });
  },
]);

const geoAngle = P('geo-angle', '圖形與空間', '內角與外角', 3, [
  (rng) => {
    const n = rng.pick([3, 4, 5, 6, 8, 9, 10, 12]);
    return Q(rng, {
      text: `正 ${n} 邊形每一個外角是幾度？`,
      ans: 360 / n, traps: [180 - 360 / n, (n - 2) * 180, 360, 360 / n + 10].filter((x) => x !== 360 / n), unit: ' 度', max: 9999,
      hints: ['任何多邊形的外角和都是 360 度。', `平分給 ${n} 個角。`],
      explain: `360 ÷ ${n} = ${360 / n} 度。`,
      steps: ss('外角和：', '360', '每個：', `360 ÷ ${n} = ${360 / n}`),
      end: `${360 / n} 度。`,
    });
  },
  (rng) => {
    const e = rng.pick([12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72]), n = 360 / e;
    return Q(rng, {
      text: `一個正多邊形，每個外角是 ${e} 度。它有幾條邊？`,
      ans: n, traps: [n + 1, n - 1, 180 / e === n ? n + 2 : 180 / e, n * 2].filter((x) => Number.isInteger(x) && x !== n), unit: ' 條',
      hints: ['外角和 360 度。', `360 ÷ ${e}。`],
      explain: `360 ÷ ${e} = ${n}。`,
      steps: ss('邊數：', `360 ÷ ${e} = ${n}`),
      end: `${n} 條。`,
    });
  },
  (rng) => {
    const a = rng.int(30, 80), b = rng.int(30, 80);
    return Q(rng, {
      text: `三角形兩個內角是 ${a} 度和 ${b} 度。第三個角旁邊的外角是幾度？`,
      ans: a + b, traps: [180 - a - b, 180 - a, 360 - a - b, a + b + 10], unit: ' 度',
      hints: ['外角 = 不相鄰的兩個內角和。', `${a} + ${b}。`],
      explain: `${a} + ${b} = ${a + b} 度。`,
      steps: ss('第三個角：', `180 − ${a} − ${b} = ${180 - a - b}`, '外角：', `180 − ${180 - a - b} = ${a + b}`),
      end: `${a + b} 度。`,
    });
  },
]);

const geoCount = P('geo-count', '圖形與空間', '數方塊', 3, [
  (rng) => {
    const n = rng.int(3, 7), ans = (n * (n + 1) * (2 * n + 1)) / 6;
    return Q(rng, {
      text: `用正方體堆金字塔：最上層 1 個（1×1），第 2 層 2×2 個，第 3 層 3×3 個……一共 ${n} 層。用了幾個正方體？`,
      ans, traps: [n * n, (n * (n + 1)) / 2, ans + n, n ** 3], unit: ' 個', max: 9999,
      hints: ['每層是平方數。', `1 + 4 + 9 + … + ${n * n}。`],
      explain: `${range(1, n).map((k) => k * k).join(' + ')} = ${ans}。`,
      steps: ss('每層：', range(1, n).map((k) => k * k).join('、'), '總和：', `${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 7), ans = (n * (n + 1)) / 2;
    return Q(rng, {
      text: `靠牆角堆樓梯形狀的方塊：第 1 排 1 個高，第 2 排 2 個高……第 ${n} 排 ${n} 個高（一排一層寬）。一共幾個方塊？`,
      ans, traps: [n * n, ans + n, ans - 1, n * (n + 1)], unit: ' 個',
      hints: ['1 + 2 + … + ' + n + '。', '(頭 + 尾) × 個數 ÷ 2。'],
      explain: `${ans} 個。`,
      steps: ss('相加：', `1 + … + ${n} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 5), b = rng.int(2, 5), c = rng.int(2, 5);
    return Q(rng, {
      text: `用小正方體堆成長 ${a}、寬 ${b}、高 ${c} 的長方體，最少再補幾個小正方體可以變成正方體？`,
      ans: Math.max(a, b, c) ** 3 - a * b * c, traps: [Math.max(a, b, c) ** 3, a * b * c, Math.max(a, b, c) ** 3 - a * b * c + 1, Math.min(a, b, c) ** 3].filter((x) => x !== Math.max(a, b, c) ** 3 - a * b * c), unit: ' 個', max: 9999,
      hints: [`正方體的邊至少要 ${Math.max(a, b, c)}。`, `${Math.max(a, b, c) ** 3} − ${a * b * c}。`],
      explain: `${Math.max(a, b, c) ** 3} − ${a * b * c} = ${Math.max(a, b, c) ** 3 - a * b * c}。`,
      steps: ss('最小正方體：', `${Math.max(a, b, c) ** 3}`, '現有：', `${a * b * c}`, '補：', `${Math.max(a, b, c) ** 3 - a * b * c}`),
      end: '完成。',
    });
  },
]);

const geoEnlarge = P('geo-enlarge', '圖形與空間', '放大縮小', 3, [
  (rng) => {
    const k = rng.int(2, 5), A = rng.int(2, 20);
    return Q(rng, {
      text: `一個三角形面積 ${A} 平方公分。把它的每條邊都放大成 ${k} 倍，新的面積是多少？`,
      ans: A * k * k, traps: [A * k, A * 2 * k, A * k ** 3, A + k * k], unit: ' 平方公分', max: 99999,
      hints: ['長度放大 k 倍，面積放大 k × k 倍。', `${k} × ${k} = ${k * k}。`],
      explain: `${A} × ${k * k} = ${A * k * k}。`,
      steps: ss('面積倍數：', `${k * k}`, '新面積：', `${A * k * k}`),
      end: `${A * k * k} 平方公分。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 4), V = rng.int(2, 15);
    return Q(rng, {
      text: `一個正方體積木體積 ${V} 立方公分。做一個邊長是它 ${k} 倍的正方體，體積是多少？`,
      ans: V * k ** 3, traps: [V * k, V * k * k, V * 3 * k, V + k ** 3], unit: ' 立方公分', max: 99999,
      hints: ['邊長 × k，體積 × k × k × k。', `${k} × ${k} × ${k} = ${k ** 3}。`],
      explain: `${V} × ${k ** 3} = ${V * k ** 3}。`,
      steps: ss('體積倍數：', `${k ** 3}`, '新體積：', `${V * k ** 3}`),
      end: `${V * k ** 3} 立方公分。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 6);
    return Q(rng, {
      text: `兩個正方形，大的面積是小的 ${k * k} 倍。大正方形的周長是小的幾倍？`,
      ans: k, traps: [k * k, 2 * k, 4 * k, k + 1], unit: ' 倍',
      hints: [`面積 ${k * k} 倍 → 邊長 ${k} 倍。`, '周長跟邊長同樣倍數。'],
      explain: `${k} 倍。`,
      steps: ss('邊長：', `${k} 倍`, '周長：', `${k} 倍`),
      end: `${k} 倍。`,
    });
  },
]);

const geoNet = P('geo-net', '圖形與空間', '展開圖', 3, [
  (rng) => {
    const v = netView(rng), labels = rng.shuffle(['紅', '黃', '藍', '綠', '白', '黑']), i = rng.int(0, 5), ans = labels[v.opp[i]];
    return Q(rng, {
      text: `把這張展開圖折成正方體，「${labels[i]}」的對面是什麼顏色？`,
      visual: htab(v.grid(labels), [], 'net'), ans, wrongs: labels.filter((x) => x !== labels[i]),
      hints: ['同一直線上隔一格的會是對面。', '相鄰的格子不會是對面。'],
      explain: `${labels[i]}的對面是${ans}。`, fig: htab(v.grid(labels), [v.net[i], v.net[v.opp[i]]], 'net'),
      steps: ss('對面：', `${labels[i]} ↔ ${ans}`), end: `${ans}。`,
    });
  },
  (rng) => {
    const v = netView(rng), labels = rng.shuffle(range(1, 6)), i = rng.int(0, 5), adj = labels.filter((_, j) => j !== i && j !== v.opp[i]), ans = sum(adj);
    return Q(rng, {
      text: `把這張展開圖折成正方體，和 ${labels[i]} 相鄰的四個面，數字加起來是多少？`,
      visual: htab(v.grid(labels), [], 'net'), ans, traps: [21 - labels[i], ans + 1, ans - 1, 21 - labels[v.opp[i]]].filter((x) => x !== ans),
      hints: [`先找 ${labels[i]} 的對面。`, '相鄰的四面 = 全部 − 自己 − 對面。'],
      explain: `21 − ${labels[i]} − ${labels[v.opp[i]]} = ${ans}。`,
      steps: ss('對面：', `${labels[v.opp[i]]}`, '相鄰四面：', `21 − ${labels[i]} − ${labels[v.opp[i]]} = ${ans}`), end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 6), b = rng.int(2, 6), c = rng.int(2, 6);
    return Q(rng, {
      text: `長方體長 ${a}、寬 ${b}、高 ${c} 公分。把它的展開圖剪下來，一共有幾個面？面積最大的一個面是多少平方公分？`,
      ans: `6 個，${Math.max(a * b, b * c, a * c)} 平方公分`, wrongs: [`6 個，${Math.min(a * b, b * c, a * c)} 平方公分`, `8 個，${Math.max(a * b, b * c, a * c)} 平方公分`, `4 個，${Math.max(a * b, b * c, a * c)} 平方公分`, `6 個，${a * b * c} 平方公分`],
      hints: ['長方體有 6 個面。', `三種面：${a * b}、${b * c}、${a * c}。`],
      explain: `6 個面，最大 ${Math.max(a * b, b * c, a * c)}。`,
      steps: ss('面數：', '6', '三種面：', `${a * b}、${b * c}、${a * c}`),
      end: '完成。',
    });
  },
]);

const handAngle = (h, m) => { const x = Math.abs(30 * h - 5.5 * m); return Math.min(x, 360 - x); };
const geoClock = P('geo-clock', '圖形與空間', '鐘面角度', 3, [
  (rng) => {
    const h = rng.int(1, 11), m = rng.pick([0, 10, 20, 30, 40, 50]), a = handAngle(h, m);
    return Q(rng, {
      text: `${h} 點 ${m} 分時，時針和分針的夾角（較小的那個）是幾度？`,
      visual: clockFace(h, m),
      dec: a, traps: [Math.abs(30 * h - 6 * m) % 360 > 180 ? 360 - (Math.abs(30 * h - 6 * m) % 360) : Math.abs(30 * h - 6 * m) % 360, 360 - a, a + 5].filter((x) => x !== a), unit: ' 度',
      hints: ['分針每分鐘走 6 度；時針每分鐘走 0.5 度。', `時針在 ${30 * h} + ${m * 0.5} 度，分針在 ${6 * m} 度。`],
      explain: `|${30 * h + m * 0.5} − ${6 * m}| = ${Math.abs(30 * h + m * 0.5 - 6 * m)}${Math.abs(30 * h + m * 0.5 - 6 * m) > 180 ? `，取較小的 ${a}` : ''} 度。`,
      steps: ss('時針：', `${30 * h + m * 0.5} 度`, '分針：', `${6 * m} 度`, '夾角：', `${a} 度`),
      end: `${a} 度。`,
    });
  },
  (rng) => {
    const h = rng.int(1, 10), t = (60 * 30 * h) / 330, ok = Number.isInteger(t);
    const opts = range(1, 10).filter((x) => Number.isInteger((60 * x) / 11));
    const hh = rng.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const mins = (60 * hh) / 11, whole = Math.floor(mins), num = Math.round((mins - whole) * 11);
    return Q(rng, {
      text: `${hh} 點過後，時針和分針第一次重合大約是幾點幾分？${ok && opts ? '' : ''}`,
      ans: `${hh} 點 ${whole} 又 11分之${num} 分`, wrongs: [`${hh} 點 ${5 * hh} 分`, `${hh} 點 ${whole + 1} 分`, `${hh} 點 ${Math.max(0, whole - 2)} 分`, `${hh + 1} 點 0 分`],
      hints: ['分針每分鐘比時針多走 5.5 度。', `${hh} 點時分針落後 ${30 * hh} 度，要追 ${30 * hh} ÷ 5.5 分鐘。`],
      explain: `${30 * hh} ÷ 5.5 = ${whole} 又 11分之${num} 分。`,
      steps: ss('落後：', `${30 * hh} 度`, '追趕：', `${30 * hh} ÷ 5.5 = ${whole} 又 11分之${num}`),
      end: `${hh} 點 ${whole} 又 11分之${num} 分。`,
    });
  },
  (rng) => {
    const m = rng.int(5, 55);
    return Q(rng, {
      text: `經過 ${m} 分鐘，分針轉了幾度？時針轉了幾度？`,
      ans: `分針 ${6 * m} 度，時針 ${m / 2} 度`, wrongs: [`分針 ${6 * m} 度，時針 ${m} 度`, `分針 ${m} 度，時針 ${m / 2} 度`, `分針 ${6 * m} 度，時針 ${m * 30} 度`, `分針 ${5 * m} 度，時針 ${m / 2} 度`],
      hints: ['分針 60 分鐘轉 360 度，每分 6 度。', '時針 60 分鐘轉 30 度，每分 0.5 度。'],
      explain: `分針 ${6 * m}，時針 ${m / 2}。`,
      steps: ss('分針：', `6 × ${m} = ${6 * m}`, '時針：', `0.5 × ${m} = ${m / 2}`),
      end: '完成。',
    });
  },
]);

// ======================= 有系統的數 =======================
const cntPerm = P('cnt-perm', '有系統的數', '排列', 3, [
  (rng) => {
    const n = rng.int(4, 7), k = rng.int(2, 3), ans = range(n - k + 1, n).reduce((a, b) => a * b, 1);
    return Q(rng, {
      text: `${n} 位狗狗參加比賽，要選出冠軍、亞軍${k === 3 ? '、季軍' : ''}。有幾種結果？`,
      ans, traps: [C(n, k), n ** k, ans + n, ans / n], unit: ' 種', max: 9999,
      hints: ['冠軍 ' + n + ' 種，亞軍 ' + (n - 1) + ' 種……', '名次有順序，要相乘。'],
      explain: `${range(n - k + 1, n).reverse().join(' × ')} = ${ans}。`,
      steps: ss('相乘：', `${range(n - k + 1, n).reverse().join(' × ')} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 6), f = range(1, n - 1).reduce((a, b) => a * b, 1), ans = 2 * f;
    return Q(rng, {
      text: `${n} 個人排成一排照相，萊德和毛毛一定要站在一起。有幾種排法？`,
      ans, traps: [f * n, f, ans * 2, range(1, n).reduce((a, b) => a * b, 1)].filter((x) => x !== ans), unit: ' 種', max: 9999,
      hints: ['把萊德和毛毛綁成一個人。', `${n - 1} 個「人」排一排，再乘 2（兩人可以換位置）。`],
      explain: `${f} × 2 = ${ans}。`,
      steps: ss('綁在一起：', `${n - 1} 個排列 = ${f}`, '兩人換位：', '× 2', '一共：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 6), all = range(1, n).reduce((a, b) => a * b, 1), ans = all - 2 * range(1, n - 1).reduce((a, b) => a * b, 1);
    return Q(rng, {
      text: `${n} 個人排成一排，阿奇和天天不能站在一起。有幾種排法？`,
      ans, traps: [all, all - ans, ans + 2, ans / 2], unit: ' 種', max: 9999,
      hints: [`全部 ${all} 種。`, '扣掉兩人站一起的。'],
      explain: `${all} − ${all - ans} = ${ans}。`,
      steps: ss('全部：', `${all}`, '站一起：', `${all - ans}`, '不站一起：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

const cntComb6 = P('cnt-comb', '有系統的數', '組合', 3, [
  (rng) => {
    const n = rng.int(5, 10), ans = C(n, 2);
    return Q(rng, {
      text: `${n} 個人見面，每兩個人都握一次手。一共握幾次手？`,
      ans, traps: [n * (n - 1), n * 2, ans + n, ans - 1], unit: ' 次',
      hints: ['每個人要和其他 ' + (n - 1) + ' 人握手。', '每次握手被算兩次，要 ÷ 2。'],
      explain: `${n} × ${n - 1} ÷ 2 = ${ans}。`,
      steps: ss('算：', `${n} × ${n - 1} ÷ 2 = ${ans}`),
      end: `${ans} 次。`,
    });
  },
  (rng) => {
    const b = rng.int(4, 7), g = rng.int(4, 7), ans = C(b, 2) * C(g, 2);
    return Q(rng, {
      text: `${b} 個男生、${g} 個女生，選 2 男 2 女組隊。有幾種選法？`,
      ans, traps: [C(b + g, 4), C(b, 2) + C(g, 2), b * g, ans * 2], unit: ' 種', max: 9999,
      hints: [`男生選 2：${C(b, 2)} 種。`, `女生選 2：${C(g, 2)} 種。`],
      explain: `${C(b, 2)} × ${C(g, 2)} = ${ans}。`,
      steps: ss('男生：', `${C(b, 2)}`, '女生：', `${C(g, 2)}`, '相乘：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 12), ans = (n * (n - 3)) / 2;
    return Q(rng, {
      text: `${n} 邊形一共有幾條對角線？`,
      ans, traps: [C(n, 2), n * (n - 3), n - 3, ans + n], unit: ' 條',
      hints: [`每個頂點可以連到 ${n - 3} 個不相鄰的頂點。`, '每條被算兩次。'],
      explain: `${n} × ${n - 3} ÷ 2 = ${ans}。`,
      steps: ss('每個頂點：', `${n - 3} 條`, '總數：', `${n} × ${n - 3} ÷ 2 = ${ans}`),
      end: `${ans} 條。`,
    });
  },
]);

const cntPath = P('cnt-path', '有系統的數', '路徑', 3, [
  (rng) => {
    const r = rng.int(3, 5), c = rng.int(3, 5), mr = rng.int(1, r - 1), mc = rng.int(1, c - 1), ans = C(mr + mc, mr) * C(r - mr + c - mc, r - mr);
    return Q(rng, {
      text: `${r} × ${c} 的棋盤街道，從左上角走到右下角（只往右或往下），一定要經過從上數第 ${mr + 1} 條、從左數第 ${mc + 1} 條街的路口（便利商店）。有幾種走法？`,
      ans, traps: [C(r + c, r), C(mr + mc, mr) + C(r - mr + c - mc, r - mr), C(r + c, r) - ans, ans + 1].filter((x) => x !== ans && x > 0), unit: ' 種', max: 99999,
      hints: ['分兩段：起點到便利商店、便利商店到終點。', '兩段相乘。'],
      explain: `${C(mr + mc, mr)} × ${C(r - mr + c - mc, r - mr)} = ${ans}。`,
      steps: ss('前段：', `${C(mr + mc, mr)}`, '後段：', `${C(r - mr + c - mc, r - mr)}`, '相乘：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const r = rng.int(3, 5), c = rng.int(3, 5), ans = C(r + c, r);
    return Q(rng, {
      text: `${r} × ${c} 的方格街道，從一角走到對角（最短路線）。有幾種走法？`,
      ans, traps: [r * c, (r + 1) * (c + 1), ans - 1, 2 ** (r + c - 2)].filter((x) => x !== ans), unit: ' 種', max: 99999,
      hints: ['在每個路口寫走法數 = 上 + 左。', `也可以想成 ${r + c} 步裡選 ${r} 步往下。`],
      explain: `${ans} 種。`, fig: htab(Array.from({ length: r + 1 }, (_, i) => Array.from({ length: c + 1 }, (_, j) => C(i + j, i))), [[r, c]]),
      steps: ss('標數：', '每格 = 上 + 左', '終點：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 5), ans = 2 ** n;
    return Q(rng, {
      text: `從 A 到 B 有 ${n} 個關卡，每個關卡都有 2 條路可以選（上面或下面），最後都會走到下一個關卡。從 A 到 B 有幾種走法？`,
      ans, traps: [2 * n, n * n, ans - 1, ans + 2], unit: ' 種',
      hints: ['每一關 2 種。', `${n} 關相乘。`],
      explain: `${Array(n).fill(2).join(' × ')} = ${ans}。`,
      steps: ss('相乘：', `${Array(n).fill(2).join(' × ')} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

const cntBus = P('cnt-bus', '有系統的數', '公倍數的時刻', 3, [
  (rng) => {
    const a = rng.int(6, 15), b = rng.int(8, 20), L = lcm(a, b), st = rng.int(6, 7);
    if (a === b || L > 120) return cntBus.variants[0](rng);
    const t = st * 60 + L;
    return Q(rng, {
      text: `早上 ${st} 點，A 路公車和 B 路公車同時發車。A 路每 ${a} 分鐘一班、B 路每 ${b} 分鐘一班。下一次同時發車是幾點幾分？`,
      ans: `${Math.floor(t / 60)} 點 ${t % 60} 分`, wrongs: [`${Math.floor((st * 60 + a * b) / 60)} 點 ${(st * 60 + a * b) % 60} 分`, `${Math.floor((st * 60 + a + b) / 60)} 點 ${(st * 60 + a + b) % 60} 分`, `${Math.floor((st * 60 + L * 2) / 60)} 點 ${(st * 60 + L * 2) % 60} 分`, `${st} 點 ${gcd(a, b)} 分`],
      hints: ['找最小公倍數。', `${a} 和 ${b} 的最小公倍數是 ${L}。`],
      explain: `${st} 點 + ${L} 分 = ${Math.floor(t / 60)} 點 ${t % 60} 分。`,
      steps: ss('最小公倍數：', `${L}`, '時刻：', `${Math.floor(t / 60)} 點 ${t % 60} 分`),
      end: `${Math.floor(t / 60)} 點 ${t % 60} 分。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 6), b = rng.int(3, 8), D = rng.int(60, 120), L = lcm(a, b), cnt = Math.floor(D / L);
    if (a === b) return cntBus.variants[1](rng);
    return Q(rng, {
      text: `灰灰每 ${a} 天去一次公園，路馬每 ${b} 天去一次。今天兩人一起去了。接下來 ${D} 天內（不含今天），兩人還會在公園碰面幾次？`,
      ans: cnt, traps: [cnt + 1, cnt - 1 >= 0 ? cnt - 1 : cnt + 2, Math.floor(D / (a * b)) === cnt ? cnt + 3 : Math.floor(D / (a * b)), Math.floor(D / a)].filter((x) => x !== cnt), unit: ' 次',
      hints: [`每 ${L} 天碰一次面。`, `${D} ÷ ${L}。`],
      explain: `${D} ÷ ${L} = ${cnt} 餘 ${D % L}，碰面 ${cnt} 次。`,
      steps: ss('最小公倍數：', `${L}`, '次數：', `${D} ÷ ${L} = ${cnt}`),
      end: `${cnt} 次。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 5), b = rng.int(a + 1, 7), c = rng.int(b + 1, 9), L = lcm(lcm(a, b), c), x = L + 1;
    return Q(rng, {
      text: `一籃蘋果，${a} 個 ${a} 個數、${b} 個 ${b} 個數、${c} 個 ${c} 個數，都剛好剩 1 個。這籃蘋果最少有幾個（多於 1 個）？`,
      ans: x, traps: [L, x + L, a * b * c + 1 === x ? x + 2 : a * b * c + 1, L - 1].filter((v) => v !== x), unit: ' 個', max: 9999,
      hints: ['拿掉 1 個後，剛好是三個數的公倍數。', `最小公倍數 ${L}。`],
      explain: `${L} + 1 = ${x} 個。`,
      steps: ss('最小公倍數：', `${L}`, '加 1：', `${x}`),
      end: `${x} 個。`,
    });
  },
]);

const cntDivs = P('cnt-divs', '有系統的數', '因數與質數', 3, [
  (rng) => {
    const a = rng.int(1, 4), b = rng.int(1, 3), c = rng.int(0, 2), n = 2 ** a * 3 ** b * 5 ** c, d = (a + 1) * (b + 1) * (c + 1);
    return Q(rng, {
      text: `${n} = ${[a ? `2${a > 1 ? `的${a}次方` : ''}` : '', b ? `3${b > 1 ? `的${b}次方` : ''}` : '', c ? `5${c > 1 ? `的${c}次方` : ''}` : ''].filter(Boolean).join(' × ')}。${n} 有幾個因數？`,
      ans: d, traps: [d + 1, a + b + c, d - 1, a * b * (c || 1) + 1].filter((x) => x !== d), unit: ' 個', max: 9999,
      hints: ['每個質因數的次方數 + 1，再相乘。', `(${a} + 1) × (${b} + 1)${c ? ` × (${c} + 1)` : ''}。`],
      explain: `${d} 個。`,
      steps: ss('次方 + 1：', `${a + 1}、${b + 1}${c ? `、${c + 1}` : ''}`, '相乘：', `${d}`),
      end: `${d} 個。`,
    });
  },
  (rng) => {
    const N = rng.int(20, 100), pr = range(2, N).filter((x) => range(2, x - 1).every((d) => x % d)), cnt = pr.length;
    return Q(rng, {
      text: `1 到 ${N} 之間有幾個質數？`,
      ans: cnt, traps: [cnt + 1, cnt - 1, cnt + 2, Math.floor(N / 4)].filter((x) => x !== cnt), unit: ' 個',
      hints: ['質數：只有 1 和自己兩個因數（1 不是質數）。', '用篩法：劃掉 2、3、5、7 的倍數（自己除外）。'],
      explain: `${pr.join('、')}，共 ${cnt} 個。`,
      steps: ss('質數：', pr.join('、'), '個數：', `${cnt}`),
      end: `${cnt} 個。`,
    });
  },
  (rng) => {
    const n = rng.pick([60, 72, 84, 90, 96, 120, 126, 150, 180, 210]), fs = []; let m = n;
    for (let p = 2; m > 1; p++) while (m % p === 0) { fs.push(p); m /= p; }
    const s = sum([...new Set(fs)]);
    return Q(rng, {
      text: `${n} 分解成質數相乘，所有「不同的」質因數加起來是多少？`,
      ans: s, traps: [sum(fs), s + 2, s - 1, s + 5].filter((x) => x !== s),
      hints: ['用短除法一直除。', `${n} = ${fs.join(' × ')}。`],
      explain: `不同的質因數：${[...new Set(fs)].join('、')}，和 ${s}。`,
      steps: ss('質因數分解：', fs.join(' × '), '不同的：', [...new Set(fs)].join('、'), '和：', `${s}`),
      end: `${s}。`,
    });
  },
]);

const cntSets = P('cnt-sets', '有系統的數', '三個圈圈', 3, [
  (rng) => {
    const N = rng.int(100, 300), A = Math.floor(N / 2), B = Math.floor(N / 3), Cc = Math.floor(N / 5), ab = Math.floor(N / 6), ac = Math.floor(N / 10), bc = Math.floor(N / 15), abc = Math.floor(N / 30), u = A + B + Cc - ab - ac - bc + abc;
    return Q(rng, {
      text: `1 到 ${N} 之中，是 2 或 3 或 5 的倍數的數有幾個？`,
      ans: u, traps: [A + B + Cc, u - abc, N - u, u + abc], unit: ' 個', max: 9999,
      hints: ['先加三種倍數，再減兩兩重疊（6、10、15 的倍數），最後加回三個都重疊（30 的倍數）。', `${A} + ${B} + ${Cc} − ${ab} − ${ac} − ${bc} + ${abc}。`],
      explain: `${A} + ${B} + ${Cc} − ${ab} − ${ac} − ${bc} + ${abc} = ${u}。`,
      steps: ss('加：', `${A} + ${B} + ${Cc} = ${A + B + Cc}`, '減：', `${ab} + ${ac} + ${bc} = ${ab + ac + bc}`, '加回：', `${abc}`, '答案：', `${u}`),
      end: `${u} 個。`,
    });
  },
  (rng) => {
    const abc = rng.int(1, 4), ab = rng.int(2, 6), ac = rng.int(2, 6), bc = rng.int(2, 6), a = rng.int(3, 10), b = rng.int(3, 10), c = rng.int(3, 10);
    const A = a + ab + ac + abc, B = b + ab + bc + abc, Cc = c + ac + bc + abc, u = a + b + c + ab + ac + bc + abc;
    return Q(rng, {
      text: `班上調查：喜歡游泳 ${A} 人、喜歡跑步 ${B} 人、喜歡跳繩 ${Cc} 人；游泳和跑步都喜歡 ${ab + abc} 人、游泳和跳繩都喜歡 ${ac + abc} 人、跑步和跳繩都喜歡 ${bc + abc} 人；三種都喜歡 ${abc} 人。至少喜歡一種的有幾人？`,
      ans: u, traps: [A + B + Cc, u - abc, u + abc, A + B + Cc - (ab + ac + bc + 3 * abc)].filter((x) => x !== u), unit: ' 人',
      hints: ['先把三個加起來，重複算的要扣掉。', '三種都喜歡的被扣太多次，要加回來。'],
      explain: `${A} + ${B} + ${Cc} − ${ab + abc} − ${ac + abc} − ${bc + abc} + ${abc} = ${u}。`,
      steps: ss('三個相加：', `${A + B + Cc}`, '減兩兩：', `${ab + ac + bc + 3 * abc}`, '加回三者：', `${abc}`, '答案：', `${u}`),
      end: `${u} 人。`,
    });
  },
  (rng) => {
    const N = rng.int(30, 50), A = rng.int(15, 25), B = rng.int(15, 25), both = rng.int(5, Math.min(A, B) - 2), none = N - (A + B - both);
    if (none < 0) return cntSets.variants[2](rng);
    return Q(rng, {
      text: `全班 ${N} 人，養狗的 ${A} 人、養貓的 ${B} 人，兩種都養的 ${both} 人。兩種都沒養的有幾人？`,
      ans: none, traps: [N - A - B > 0 ? N - A - B : none + both + 1, none + both, N - A, none + 1].filter((x) => x !== none), unit: ' 人',
      hints: [`至少養一種：${A} + ${B} − ${both}。`, '全班減掉。'],
      explain: `${N} − ${A + B - both} = ${none}。`,
      steps: ss('至少養一種：', `${A + B - both}`, '都沒養：', `${none}`),
      end: `${none} 人。`,
    });
  },
]);

const cntRound = P('cnt-round', '有系統的數', '圍成一圈', 3, [
  (rng) => {
    const n = rng.int(4, 7), ans = range(1, n - 1).reduce((a, b) => a * b, 1);
    return Q(rng, {
      text: `${n} 隻狗狗圍著圓桌坐（轉一轉一樣的算同一種）。有幾種坐法？`,
      ans, traps: [ans * n, ans / (n - 1), ans * 2, ans + 1], unit: ' 種', max: 99999,
      hints: ['先讓一隻固定坐好，消除轉動。', `其他 ${n - 1} 隻排列。`],
      explain: `${range(1, n - 1).reverse().join(' × ')} = ${ans}。`,
      steps: ss('固定一隻：', `剩 ${n - 1} 隻排`, '排法：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 7), ans = 2 * range(1, n - 2).reduce((a, b) => a * b, 1);
    return Q(rng, {
      text: `${n} 個人圍圓桌坐，萊德和阿奇一定要坐在一起。有幾種坐法？（轉一轉一樣的算同一種）`,
      ans, traps: [ans * 2, ans / 2, range(1, n - 1).reduce((a, b) => a * b, 1), ans + n], unit: ' 種', max: 99999,
      hints: ['把兩人綁成一個，變成 ' + (n - 1) + ' 個圍圈。', '兩人可以互換，× 2。'],
      explain: `(${n - 2})! × 2 = ${ans}。`,
      steps: ss('綁在一起：', `${n - 1} 個圍圈 = ${ans / 2}`, '互換：', `× 2 = ${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 12), ans = n;
    return Q(rng, {
      text: `${n} 個人圍成一圈，每個人都和左右兩邊的人握手。一共握了幾次手？`,
      ans, traps: [2 * n, n - 1, C(n, 2), n + 1], unit: ' 次',
      hints: ['每個人握 2 次，但每次握手算到兩個人。', `${n} × 2 ÷ 2。`],
      explain: `${n} 次。`,
      steps: ss('算：', `${n} × 2 ÷ 2 = ${n}`),
      end: `${n} 次。`,
    });
  },
]);

const cntGroup = P('cnt-group', '有系統的數', '分組', 3, [
  (rng) => {
    const n = rng.pick([4, 6]), ans = n === 4 ? 3 : 15;
    return Q(rng, {
      text: `${n} 個人兩兩一組，分成 ${n / 2} 組（組沒有名字、不分先後）。有幾種分法？`,
      ans, traps: [n === 4 ? 6 : 90, n === 4 ? 2 : 30, n === 4 ? 4 : 45, n === 4 ? 12 : 20], unit: ' 種',
      hints: ['看第 1 個人和誰一組。', n === 4 ? '有 3 種選擇，剩下兩人自動一組。' : '5 種選擇，剩下 4 人再分有 3 種。'],
      explain: n === 4 ? '3 種。' : '5 × 3 = 15 種。',
      steps: ss('第 1 人的夥伴：', `${n - 1} 種`, '剩下：', n === 4 ? '1 種' : '3 種', '一共：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 9), ans = C(n, 2);
    return Q(rng, {
      text: `把 ${n} 顆一樣的糖分給 3 個人，每人至少 1 顆。有幾種分法？`,
      ans: C(n - 1, 2), traps: [ans, C(n + 2, 2), n - 2, C(n - 1, 2) + 1], unit: ' 種',
      hints: [`把 ${n} 顆排一排，中間有 ${n - 1} 個空隙。`, '選 2 個空隙插板子。'],
      explain: `${n - 1} 個空隙選 2：${C(n - 1, 2)} 種。`,
      steps: ss('空隙：', `${n - 1}`, '選 2：', `${C(n - 1, 2)}`),
      end: `${C(n - 1, 2)} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 8);
    return Q(rng, {
      text: `把 ${n} 顆一樣的球放進 3 個不同的盒子（可以有空盒）。有幾種放法？`,
      ans: C(n + 2, 2), traps: [C(n - 1, 2), 3 ** n > 9999 ? C(n + 2, 2) + 1 : 3 ** n, C(n + 2, 2) - 1, n * 3], unit: ' 種', max: 9999,
      hints: [`${n} 顆球和 2 塊板子排成一排。`, `${n + 2} 個位置選 2 個放板子。`],
      explain: `${n + 2} 選 2 = ${C(n + 2, 2)}。`,
      steps: ss('球 + 板：', `${n + 2} 個位置`, '選 2：', `${C(n + 2, 2)}`),
      end: `${C(n + 2, 2)} 種。`,
    });
  },
]);

const cntDraw = P('cnt-paint', '有系統的數', '塗色進階', 3, [
  (rng) => {
    const k = rng.int(3, 5), ans = k * (k - 1) * (k - 2);
    return Q(rng, {
      text: `一個三角形分成 3 塊（每兩塊都相鄰）。用 ${k} 種顏色塗，相鄰不同色。有幾種塗法？`,
      ans, traps: [k ** 3, k * (k - 1) * (k - 1), C(k, 3), ans + k], unit: ' 種',
      hints: ['3 塊兩兩相鄰，顏色都要不同。', `${k} × ${k - 1} × ${k - 2}。`],
      explain: `${ans} 種。`,
      steps: ss('相乘：', `${k} × ${k - 1} × ${k - 2} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 5), n = 4, ans = (k - 1) ** n + (k - 1);
    return Q(rng, {
      text: `圓環分成 4 塊（像披薩切 4 片，每塊只和左右兩塊相鄰）。用 ${k} 種顏色塗，相鄰不同色。有幾種塗法？${n ? '' : ''}`,
      ans, traps: [k * (k - 1) ** 3, k * (k - 1) * (k - 2) * (k - 3) || ans + 1, k ** 4, ans - k], unit: ' 種', max: 99999,
      hints: ['第 1、3 塊（對面）可以同色也可以不同色，分兩類。', `同色：${k} × ${k - 1} × ${k - 1}；不同色：${k} × ${k - 1} × ${k - 2} × ${k - 2}。`],
      explain: `${k * (k - 1) * (k - 1)} + ${k * (k - 1) * (k - 2) * (k - 2)} = ${ans}。`,
      steps: ss('1、3 同色：', `${k * (k - 1) * (k - 1)}`, '1、3 不同色：', `${k * (k - 1) * (k - 2) * (k - 2)}`, '一共：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 6), ans = k * (k - 1) * (k - 1);
    return Q(rng, {
      text: `一面旗子有 3 條直條紋（左、中、右）。用 ${k} 種顏色塗，相鄰的條紋不同色（左右兩條可以同色）。有幾種塗法？`,
      ans, traps: [k * (k - 1) * (k - 2), k ** 3, ans + k, ans - k], unit: ' 種',
      hints: ['先塗中間：' + k + ' 種。', `左邊和右邊都只要跟中間不同：各 ${k - 1} 種。`],
      explain: `${k} × ${k - 1} × ${k - 1} = ${ans}。`,
      steps: ss('相乘：', `${k} × ${k - 1} × ${k - 1} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

const cntDigit6 = P('cnt-digit', '有系統的數', '數字的個數', 3, [
  (rng) => {
    const N = rng.int(100, 999), d = N < 10 ? N : N < 100 ? 9 + 2 * (N - 9) : 9 + 180 + 3 * (N - 99);
    return Q(rng, {
      text: `一本書有 ${N} 頁，從第 1 頁開始編頁碼。一共要用幾個數字（印刷用的字）？`,
      ans: d, traps: [3 * N, d - 9, d + 9, 2 * N + 9], unit: ' 個', max: 99999,
      hints: ['1～9：9 個；10～99：90 頁 × 2。', `100～${N}：${N - 99} 頁 × 3。`],
      explain: `9 + 180 + ${3 * (N - 99)} = ${d}。`,
      steps: ss('一位數：', '9', '兩位數：', '180', '三位數：', `${N - 99} × 3 = ${3 * (N - 99)}`, '一共：', `${d}`),
      end: `${d} 個。`,
    });
  },
  (rng) => {
    const N = rng.int(100, 900), d = 189 + 3 * (N - 99);
    return Q(rng, {
      text: `一本書的頁碼一共用了 ${d} 個數字。這本書有幾頁？`,
      ans: N, traps: [Math.floor(d / 3), N + 1, N - 1, N + 10], unit: ' 頁', max: 9999,
      hints: ['前 99 頁用了 189 個數字。', `剩下 ${d - 189} 個，每頁 3 個。`],
      explain: `99 + ${d - 189} ÷ 3 = ${N}。`,
      steps: ss('前 99 頁：', '189 個', '剩下：', `${d - 189} ÷ 3 = ${N - 99} 頁`, '一共：', `${N}`),
      end: `${N} 頁。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 3), ans = 9 * 10 ** Math.floor((k - 1) / 2);
    const len = k * 2 - 1 > 3 ? 4 : k + 1;
    const pal = len === 3 ? 90 : 90;
    return Q(rng, {
      text: `「回文數」是倒過來唸一樣的數，例如 121、4554。${len === 3 ? '三位數' : '四位數'}的回文數有幾個？${ans ? '' : ''}`,
      ans: pal, traps: [81, 100, 99, 900], unit: ' 個',
      hints: [len === 3 ? '百位和個位要一樣，中間隨便。' : '千位和個位一樣、百位和十位一樣。', '千（百）位不能是 0：9 種；另一位 10 種。'],
      explain: '9 × 10 = 90 個。',
      steps: ss('第一位：', '9 種', '第二位：', '10 種', '一共：', '90'),
      end: '90 個。',
    });
  },
]);

// ======================= 巧算與倒推 =======================
const smartSplit = P('smart-split', '巧算與倒推', '分數連減', 3, [
  (rng) => {
    const n = rng.int(3, 8);
    return Q(rng, {
      text: `1 − 2分之1 − 4分之1 − 8分之1 − …… − ${2 ** n}分之1 = ？`,
      frac: [1, 2 ** n], wrongs: [[1, 2 ** (n - 1)], [1, 2 ** (n + 1)], [2 ** n - 1, 2 ** n], [1, 2]],
      hints: ['1 − 2分之1 = 2分之1，再減 4分之1 = 4分之1……', '每次剩下的就是剛減的那個數。'],
      explain: `最後剩 ${2 ** n}分之1。`,
      steps: range(1, Math.min(n, 4)).map((i) => ({ say: i === 1 ? '一步一步：' : '', eq: `剩 ${2 ** i}分之1` })),
      end: `${2 ** n}分之1。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 9), b = rng.int(2, 9), n = rng.int(10, 99);
    return Q(rng, {
      text: `${n} × (${a}分之1 + ${b}分之1) 和 ${n} × ${a}分之1 + ${n} × ${b}分之1，哪一個比較大？`,
      ans: '一樣大', wrongs: ['前面的大', '後面的大', '要看 ' + n + ' 是幾'],
      hints: ['乘法分配律。', 'a × (b + c) = a × b + a × c。'],
      explain: '分配律：兩邊相等。',
      steps: ss('分配律：', `${n} × (${a}分之1 + ${b}分之1) = ${n} × ${a}分之1 + ${n} × ${b}分之1`),
      end: '一樣大。',
    });
  },
  (rng) => {
    const n = rng.int(3, 9), s = sum(range(1, n).map((k) => 1 / (k * (k + 1))));
    return Q(rng, {
      text: `(1 + 2分之1 + 3分之1) × (2分之1 + 3分之1 + 4分之1) − (1 + 2分之1 + 3分之1 + 4分之1) × (2分之1 + 3分之1) = ？（提示：設 2分之1 + 3分之1 = A）`,
      frac: [1, 4], wrongs: [[1, 3], [1, 2], [1, 12], [3, 4]],
      hints: ['設 A = 2分之1 + 3分之1。', '式子變成 (1 + A)(A + 4分之1) − (1 + A + 4分之1) × A。'],
      explain: `展開後只剩 1 × 4分之1 = 4分之1。${s ? '' : ''}`,
      steps: ss('代換：', '(1 + A)(A + 4分之1) − (1 + A + 4分之1)A', '展開：', 'A + 4分之1 + A×A + 4分之1×A − A − A×A − 4分之1×A', '剩下：', '4分之1'),
      end: '4分之1。',
    });
  },
]);

const smartBack6 = P('smart-back', '巧算與倒推', '分數倒推', 3, [
  (rng) => {
    const a = rng.int(2, 4), b = rng.int(2, 4), e = rng.int(2, 10) * (a - 1) * (b - 1), x1 = (e * b) / (b - 1), x0 = (x1 * a) / (a - 1);
    if (!Number.isInteger(x1) || !Number.isInteger(x0)) return smartBack6.variants[0](rng);
    return Q(rng, {
      text: `萊德的零用錢，先花了 ${a}分之1 買書，再花了剩下的 ${b}分之1 買點心，還剩 ${e} 元。原來有幾元？`,
      ans: x0, traps: [x1, x0 + e, e * a * b, x0 - a], unit: ' 元', max: 99999,
      hints: [`買點心前有 ${e} ÷ ${b - 1} × ${b} = ${x1} 元。`, `買書前：${x1} ÷ ${a - 1} × ${a}。`],
      explain: `${x1} ÷ ${a - 1} × ${a} = ${x0} 元。`,
      steps: ss('買點心前：', `${e} ÷ ${b}分之${b - 1} = ${x1}`, '買書前：', `${x1} ÷ ${a}分之${a - 1} = ${x0}`),
      end: `${x0} 元。`,
    });
  },
  (rng) => {
    const p = rng.pick([20, 25, 40, 50, 60, 75]), part = rng.int(2, 20) * (100 / gcd(100, p)), tot = (part * 100) / p;
    return Q(rng, {
      text: `一批貨賣掉了 ${p}%，賣掉的是 ${part} 箱。這批貨原來有幾箱？`,
      ans: tot, traps: [(part * p) / 100 === Math.floor((part * p) / 100) ? (part * p) / 100 : tot + 1, tot - part, tot + part, part * 2].filter((x) => x !== tot), unit: ' 箱', max: 99999,
      hints: [`${p}% 是 ${part} 箱。`, `1% 是 ${part / p} 箱。`],
      explain: `${part} ÷ ${p}% = ${tot} 箱。`,
      steps: ss('1%：', `${part} ÷ ${p} = ${part / p}`, '100%：', `${tot}`),
      end: `${tot} 箱。`,
    });
  },
  (rng) => {
    const r = rng.int(2, 5) * 10, e = rng.int(4, 20) * (100 - r), x = (e * 100) / (100 - r);
    if (!Number.isInteger(x)) return smartBack6.variants[2](rng);
    return Q(rng, {
      text: `一件玩具打 ${10 - r / 10} 折（便宜 ${r}%）後賣 ${e} 元。原價是多少元？`,
      ans: x, traps: [e + (e * r) / 100 === x ? x + 10 : Math.round(e + (e * r) / 100), Math.round((e * (100 - r)) / 100), x - 10, x + 10], unit: ' 元', max: 99999,
      hints: [`${10 - r / 10} 折 = 原價的 ${100 - r}%。`, `${e} ÷ ${(100 - r) / 100}。`],
      explain: `${e} ÷ ${(100 - r) / 100} = ${x} 元。`,
      steps: ss('折後佔：', `${100 - r}%`, '原價：', `${e} ÷ ${(100 - r) / 100} = ${x}`),
      end: `${x} 元。`,
    });
  },
]);

const smartRatio = P('smart-ratio', '巧算與倒推', '比的應用', 3, [
  (rng) => {
    const a = rng.int(1, 5), b = rng.int(1, 5), k = rng.int(3, 15);
    if (gcd(a, b) !== 1 || a === b) return smartRatio.variants[0](rng);
    const [x, y] = two(rng);
    return Q(rng, {
      text: `${x}和${y}的貼紙張數比是 ${a}：${b}，一共 ${(a + b) * k} 張。${x}有幾張？`,
      ans: a * k, traps: [b * k, (a + b) * k - b * k + 1, a * (a + b), k], unit: ' 張', max: 9999,
      hints: [`一共 ${a + b} 份。`, `1 份 = ${(a + b) * k} ÷ ${a + b} = ${k}。`],
      explain: `${k} × ${a} = ${a * k} 張。`,
      steps: ss('總份數：', `${a + b}`, '1 份：', `${k}`, `${x}：`, `${a * k}`),
      end: `${a * k} 張。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 7), b = rng.int(1, a - 1), k = rng.int(3, 12);
    if (gcd(a, b) !== 1) return smartRatio.variants[1](rng);
    return Q(rng, {
      text: `紅球和白球的比是 ${a}：${b}，紅球比白球多 ${(a - b) * k} 個。兩種球一共幾個？`,
      ans: (a + b) * k, traps: [a * k, (a - b) * k * 2, (a + b) * k + k, b * k], unit: ' 個', max: 9999,
      hints: [`紅比白多 ${a - b} 份。`, `1 份 = ${(a - b) * k} ÷ ${a - b} = ${k}。`],
      explain: `${a + b} × ${k} = ${(a + b) * k} 個。`,
      steps: ss('相差：', `${a - b} 份 = ${(a - b) * k}`, '1 份：', `${k}`, '一共：', `${(a + b) * k}`),
      end: `${(a + b) * k} 個。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 5), b = rng.int(2, 5), c = rng.int(2, 5), k = rng.int(2, 10), T = (a + b + c) * k;
    return Q(rng, {
      text: `三隻狗狗分 ${T} 塊餅乾，阿奇：毛毛：小礫 = ${a}：${b}：${c}。毛毛分到幾塊？`,
      ans: b * k, traps: [a * k === b * k ? b * k + k : a * k, c * k === b * k ? b * k + 1 : c * k, Math.floor(T / 3) === b * k ? b * k + 2 : Math.floor(T / 3), b * k + k], unit: ' 塊', max: 9999,
      hints: [`一共 ${a + b + c} 份。`, `1 份 = ${k}。`],
      explain: `${b} × ${k} = ${b * k}。`,
      steps: ss('總份數：', `${a + b + c}`, '1 份：', `${k}`, '毛毛：', `${b * k}`),
      end: `${b * k} 塊。`,
    });
  },
]);

const smartMeet = P('smart-meet', '巧算與倒推', '相遇與追及', 3, [
  (rng) => {
    const v1 = rng.int(40, 80), v2 = rng.int(40, 80), t = rng.int(2, 6), D = (v1 + v2) * t;
    return Q(rng, {
      text: `兩地相距 ${D} 公尺。萊德每分鐘走 ${v1} 公尺，路馬每分鐘走 ${v2} 公尺，兩人同時從兩地出發相向而行。幾分鐘後相遇？`,
      ans: t, traps: [t + 1, Math.floor(D / v1), t * 2, t - 1 || t + 2].filter((x) => x !== t), unit: ' 分鐘',
      hints: ['每分鐘兩人一共靠近 ' + (v1 + v2) + ' 公尺。', `${D} ÷ ${v1 + v2}。`],
      explain: `${D} ÷ ${v1 + v2} = ${t} 分鐘。`,
      steps: ss('速度和：', `${v1 + v2}`, '時間：', `${D} ÷ ${v1 + v2} = ${t}`),
      end: `${t} 分鐘。`,
    });
  },
  (rng) => {
    const v1 = rng.int(60, 100), v2 = rng.int(30, v1 - 10), t = rng.int(3, 12), D = (v1 - v2) * t;
    return Q(rng, {
      text: `毛毛在前面 ${D} 公尺，每分鐘走 ${v2} 公尺。天天在後面每分鐘跑 ${v1} 公尺追。幾分鐘追上？`,
      ans: t, traps: [Math.floor(D / v2) === t ? t + 2 : Math.floor(D / v2), t + 1, Math.round(D / (v1 + v2)) || t + 3, t - 1].filter((x) => x !== t && x > 0), unit: ' 分鐘',
      hints: ['每分鐘差距縮小 ' + (v1 - v2) + ' 公尺。', `${D} ÷ ${v1 - v2}。`],
      explain: `${D} ÷ ${v1 - v2} = ${t} 分鐘。`,
      steps: ss('速度差：', `${v1 - v2}`, '時間：', `${D} ÷ ${v1 - v2} = ${t}`),
      end: `${t} 分鐘。`,
    });
  },
  (rng) => {
    const L = rng.pick([300, 400, 600]), v1 = rng.int(4, 8) * 10, v2 = rng.int(1, 3) * 10 + 10;
    if (v1 <= v2 || L % (v1 - v2) !== 0 || L % (v1 + v2) !== 0) return smartMeet.variants[2](rng);
    const same = L / (v1 - v2), opp = L / (v1 + v2);
    return Q(rng, {
      text: `環形跑道一圈 ${L} 公尺。甲每分鐘 ${v1} 公尺、乙每分鐘 ${v2} 公尺，從同一點出發「反方向」跑。幾分鐘後第一次相遇？`,
      ans: opp, traps: [same, opp + 1, L / v1 === Math.floor(L / v1) ? L / v1 : opp * 2, opp * 2].filter((x) => x !== opp), unit: ' 分鐘',
      hints: ['反方向：兩人合跑一圈就相遇。', `${L} ÷ (${v1} + ${v2})。`],
      explain: `${L} ÷ ${v1 + v2} = ${opp} 分鐘。`,
      steps: ss('速度和：', `${v1 + v2}`, '時間：', `${L} ÷ ${v1 + v2} = ${opp}`),
      end: `${opp} 分鐘。`,
    });
  },
]);

const smartJob = P('smart-job', '巧算與倒推', '工程問題', 3, [
  (rng) => {
    const pairs = [[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [6, 3, 2], [20, 30, 12], [5, 20, 4], [12, 4, 3], [10, 40, 8]];
    const [a, b, t] = rng.pick(pairs), [x, y] = two(rng);
    return Q(rng, {
      text: `一件工作，${x}單獨做要 ${a} 天，${y}單獨做要 ${b} 天。兩人合作要幾天？`,
      ans: t, traps: [(a + b) / 2 === t ? t + 1 : Math.round((a + b) / 2), a + b, t + 1, Math.abs(a - b) || t + 2].filter((v) => v !== t), unit: ' 天',
      hints: [`把工作量想成 ${lcm(a, b)} 份。`, `${x}每天 ${lcm(a, b) / a} 份，${y}每天 ${lcm(a, b) / b} 份。`],
      explain: `${lcm(a, b)} ÷ ${lcm(a, b) / a + lcm(a, b) / b} = ${t} 天。`,
      steps: ss('總工作量：', `${lcm(a, b)} 份`, '每天合作：', `${lcm(a, b) / a + lcm(a, b) / b} 份`, '天數：', `${t}`),
      end: `${t} 天。`,
    });
  },
  (rng) => {
    const [a, b] = rng.pick([[4, 6], [6, 12], [10, 15], [3, 6], [12, 24], [8, 24]]), L = lcm(a, b), d = rng.int(1, Math.min(a, b) - 1), rest = L - (L / a) * d, t2 = rest / (L / b);
    if (!Number.isInteger(t2)) return smartJob.variants[1](rng);
    return Q(rng, {
      text: `水池甲管單獨注滿要 ${a} 小時，乙管要 ${b} 小時。先開甲管 ${d} 小時後關掉，剩下的由乙管注滿，乙管要開幾小時？`,
      ans: t2, traps: [b - d, t2 + 1, t2 - 1 > 0 ? t2 - 1 : t2 + 2, a - d].filter((x) => x !== t2 && x > 0), unit: ' 小時',
      hints: [`把水池想成 ${L} 份。`, `甲每小時 ${L / a} 份，${d} 小時做了 ${(L / a) * d} 份。`],
      explain: `剩 ${rest} 份 ÷ ${L / b} = ${t2} 小時。`,
      steps: ss('甲做了：', `${(L / a) * d}`, '剩下：', `${rest}`, '乙要：', `${t2} 小時`),
      end: `${t2} 小時。`,
    });
  },
  (rng) => {
    const [a, b] = rng.pick([[6, 12], [4, 12], [3, 6], [10, 15], [12, 20], [20, 30]]), L = lcm(a, b), net = L / a - L / b, t = L / net;
    if (!Number.isInteger(t)) return smartJob.variants[2](rng);
    return Q(rng, {
      text: `進水管 ${a} 小時注滿水池，排水管 ${b} 小時排光。兩管同時打開，空池幾小時會滿？`,
      ans: t, traps: [b - a, (a * b) / (a + b) === Math.floor((a * b) / (a + b)) ? (a * b) / (a + b) : t + 1, t + 2, a + b].filter((x) => x !== t), unit: ' 小時',
      hints: [`水池 ${L} 份，進水每小時 ${L / a}、排水每小時 ${L / b}。`, `每小時淨增 ${net} 份。`],
      explain: `${L} ÷ ${net} = ${t} 小時。`,
      steps: ss('每小時淨增：', `${L / a} − ${L / b} = ${net}`, '時間：', `${L} ÷ ${net} = ${t}`),
      end: `${t} 小時。`,
    });
  },
]);

const smartConc = P('smart-conc', '巧算與倒推', '濃度問題', 3, [
  (rng) => {
    const w = rng.pick([100, 200, 300, 400, 500]), p = rng.pick([5, 10, 15, 20, 25]), s = (w * p) / 100;
    return Q(rng, {
      text: `${w} 克的糖水，濃度 ${p}%。裡面有幾克糖？`,
      ans: s, traps: [w - s, p, s * 2, s + p], unit: ' 克',
      hints: ['糖 = 糖水 × 濃度。', `${w} × ${p}%。`],
      explain: `${w} × ${p / 100} = ${s} 克。`,
      steps: ss('算：', `${w} × ${p}% = ${s}`),
      end: `${s} 克。`,
    });
  },
  (rng) => {
    const s = rng.int(2, 6) * 10, p1 = rng.pick([20, 25, 40, 50]), w1 = (s * 100) / p1, p2 = rng.pick([10, 20, 5].filter((x) => x < p1)), w2 = (s * 100) / p2, add = w2 - w1;
    if (!Number.isInteger(w1) || !Number.isInteger(w2)) return smartConc.variants[1](rng);
    return Q(rng, {
      text: `${w1} 克的鹽水，濃度 ${p1}%。要加多少克水，濃度才會變成 ${p2}%？`,
      ans: add, traps: [w2, add / 2, add + s, w1], unit: ' 克', max: 99999,
      hints: [`鹽有 ${s} 克，加水鹽不變。`, `${p2}% 時鹽水總重 ${s} ÷ ${p2}% = ${w2}。`],
      explain: `${w2} − ${w1} = ${add} 克。`,
      steps: ss('鹽：', `${s}`, '新總重：', `${w2}`, '加水：', `${add}`),
      end: `${add} 克。`,
    });
  },
  (rng) => {
    const a = rng.pick([100, 200, 300]), b = rng.pick([100, 200, 300]), pa = rng.pick([10, 20, 30]), pb = rng.pick([5, 15, 25, 40]), s = (a * pa + b * pb) / 100, p = (s * 100) / (a + b);
    if (!Number.isInteger(p * 10)) return smartConc.variants[2](rng);
    return Q(rng, {
      text: `${a} 克 ${pa}% 的糖水和 ${b} 克 ${pb}% 的糖水混在一起。新的濃度是多少%？`,
      dec: p, traps: [(pa + pb) / 2 === p ? p + 1 : (pa + pb) / 2, pa + pb, r2(p + 2)], unit: '%',
      hints: ['先算糖一共幾克。', '再除以總重量。'],
      explain: `(${(a * pa) / 100} + ${(b * pb) / 100}) ÷ ${a + b} = ${p}%。`,
      steps: ss('糖：', `${(a * pa) / 100} + ${(b * pb) / 100} = ${s}`, '總重：', `${a + b}`, '濃度：', `${p}%`),
      end: `${p}%。`,
    });
  },
]);

const smartLegs6 = P('smart-legs', '巧算與倒推', '雞兔同籠', 3, [
  (rng) => {
    const c = rng.int(5, 30), r = rng.int(5, 30);
    return Q(rng, {
      text: `咕咕雞和兔子關在一起，一共 ${c + r} 個頭、${2 * c + 4 * r} 隻腳。兔子有幾隻？`,
      ans: r, traps: [c, r + 1, Math.floor((2 * c + 4 * r) / 4), r - 1].filter((x) => x !== r), unit: ' 隻',
      hints: [`假設全是雞：${2 * (c + r)} 隻腳。`, '每隻兔子多 2 隻腳。'],
      explain: `(${2 * c + 4 * r} − ${2 * (c + r)}) ÷ 2 = ${r}。`,
      steps: ss('全是雞：', `${2 * (c + r)}`, '多出：', `${2 * r}`, '兔子：', `${r}`),
      end: `${r} 隻。`,
    });
  },
  (rng) => {
    const x = rng.int(8, 15), y = rng.int(2, 8), a = rng.pick([5, 8]), b = rng.pick([3, 2]);
    if (a * x - b * y <= 0) return smartLegs6.variants[1](rng);
    return Q(rng, {
      text: `答對一題得 ${a} 分，答錯或沒答扣 ${b} 分。一共 ${x + y} 題，小礫得了 ${a * x - b * y} 分。答對幾題？`,
      ans: x, traps: [y, x + 1, x - 1, Math.round((a * x - b * y) / a)].filter((v) => v !== x), unit: ' 題',
      hints: [`全對 ${a * (x + y)} 分。`, `每錯一題少 ${a + b} 分。`],
      explain: `錯 (${a * (x + y)} − ${a * x - b * y}) ÷ ${a + b} = ${y}，對 ${x}。`,
      steps: ss('全對：', `${a * (x + y)}`, '少了：', `${(a + b) * y}`, '錯：', `${y}`, '對：', `${x}`),
      end: `${x} 題。`,
    });
  },
  (rng) => {
    const a = rng.int(3, 10), b = rng.int(3, 10), c = rng.int(2, 6);
    return Q(rng, {
      text: `蜘蛛 8 隻腳、蜻蜓 6 隻腳和 2 對翅膀、蟬 6 隻腳和 1 對翅膀。三種一共 ${a + b + c} 隻，${8 * a + 6 * (b + c)} 隻腳，${2 * b + c} 對翅膀。蜘蛛有幾隻？`,
      ans: a, traps: [b, c, a + 1, a - 1].filter((x) => x !== a && x > 0), unit: ' 隻',
      hints: ['蜻蜓和蟬都是 6 隻腳，先把牠們當成一類。', `假設全是 6 隻腳：${6 * (a + b + c)}，每隻蜘蛛多 2 隻腳。`],
      explain: `(${8 * a + 6 * (b + c)} − ${6 * (a + b + c)}) ÷ 2 = ${a}。`,
      steps: ss('全是 6 隻腳：', `${6 * (a + b + c)}`, '多出：', `${2 * a}`, '蜘蛛：', `${a}`),
      end: `${a} 隻。`,
    });
  },
]);

const smartAvg6 = P('smart-avg', '巧算與倒推', '平均數', 3, [
  (rng) => {
    const n = rng.int(4, 6), m = rng.int(80, 90), d = rng.int(1, 3), drop = m - n * d + d * 0;
    const x = m * n - (m + d) * (n - 1);
    if (x < 0) return smartAvg6.variants[0](rng);
    return Q(rng, {
      text: `${n} 次考試平均 ${m} 分。去掉最低分後，平均變成 ${m + d} 分。最低分是幾分？${drop ? '' : ''}`,
      ans: x, traps: [m - d, x + d, m - n * d, x - d].filter((v) => v !== x && v >= 0), unit: ' 分',
      hints: [`總分 ${m * n}。`, `去掉後 ${n - 1} 次總分 ${(m + d) * (n - 1)}。`],
      explain: `${m * n} − ${(m + d) * (n - 1)} = ${x}。`,
      steps: ss('原總分：', `${m * n}`, '去掉後：', `${(m + d) * (n - 1)}`, '最低分：', `${x}`),
      end: `${x} 分。`,
    });
  },
  (rng) => {
    const a = rng.int(70, 90), b = rng.int(70, 90), c = rng.int(70, 90), ab = (a + b), bc = b + c, ac = a + c;
    return Q(rng, {
      text: `阿奇和毛毛的分數和是 ${ab}，毛毛和小礫是 ${bc}，阿奇和小礫是 ${ac}。三人平均幾分？`,
      dec: r2((a + b + c) / 3), traps: [r2((ab + bc + ac) / 3), r2((ab + bc + ac) / 6 + 1), a + b + c], unit: ' 分',
      hints: ['三個和加起來，每人被算了兩次。', `(${ab} + ${bc} + ${ac}) ÷ 2 = 三人總分。`],
      explain: `總分 ${a + b + c}，平均 ${r2((a + b + c) / 3)}。`,
      steps: ss('三和相加：', `${ab + bc + ac}`, '÷ 2：', `${a + b + c}`, '÷ 3：', `${r2((a + b + c) / 3)}`),
      end: `${r2((a + b + c) / 3)} 分。`,
    });
  },
  (rng) => {
    const d = rng.int(30, 60), v1 = rng.pick([30, 40, 60]), v2 = rng.pick([20, 60, 120].filter((x) => x !== v1)), D = lcm(v1, v2), avg = (2 * D) / (D / v1 + D / v2);
    if (!Number.isInteger(avg * 10)) return smartAvg6.variants[2](rng);
    return Q(rng, {
      text: `車子去程時速 ${v1} 公里，回程時速 ${v2} 公里（同一條路）。來回的平均時速是幾公里？${d ? '' : ''}`,
      dec: avg, traps: [(v1 + v2) / 2, r2(avg + 5), v1 + v2], unit: ' 公里',
      hints: ['不能直接平均！要用總路程 ÷ 總時間。', `假設單程 ${D} 公里。`],
      explain: `${2 * D} ÷ (${D / v1} + ${D / v2}) = ${avg}。`,
      steps: ss('假設單程：', `${D} 公里`, '時間：', `${D / v1} + ${D / v2} = ${D / v1 + D / v2} 小時`, '平均：', `${2 * D} ÷ ${D / v1 + D / v2} = ${avg}`),
      end: `${avg} 公里。`,
    });
  },
]);

const smartAge6 = P('smart-age', '巧算與倒推', '年齡比', 3, [
  (rng) => {
    const c = rng.int(6, 15), a = rng.int(2, 4), b = rng.int(1, a - 1) || 1, k = rng.int(2, 5), f = c * a, n = rng.int(1, 30);
    const s = c + f;
    return Q(rng, {
      text: `今年爸爸 ${f} 歲，孩子 ${c} 歲。今年兩人年齡比是多少？（化成最簡）${b && k && n ? '' : ''}`,
      ans: `${a}：1`, wrongs: [`${f}：${c}`, `1：${a}`, `${a + 1}：1`, `${s}：${c}`],
      hints: ['比可以同除。', `${f} ÷ ${c} = ${a}。`],
      explain: `${f}：${c} = ${a}：1。`,
      steps: ss('約分：', `${f}：${c} = ${a}：1`),
      end: `${a}：1。`,
    });
  },
  (rng) => {
    const a = rng.int(3, 5), b = rng.int(1, 2), k = rng.int(3, 8), n = rng.int(2, 10), now = [a * k, b * k];
    if (a <= b || gcd(a, b) !== 1) return smartAge6.variants[1](rng);
    return Q(rng, {
      text: `媽媽和小孩的年齡比是 ${a}：${b}，兩人相差 ${(a - b) * k} 歲。小孩今年幾歲？${n ? '' : ''}`,
      ans: now[1], traps: [now[0], (a - b) * k, now[1] + k, k].filter((x) => x !== now[1]), unit: ' 歲',
      hints: [`差 ${a - b} 份。`, `1 份 = ${k} 歲。`],
      explain: `${b} × ${k} = ${now[1]}。`,
      steps: ss('1 份：', `${(a - b) * k} ÷ ${a - b} = ${k}`, '小孩：', `${now[1]}`),
      end: `${now[1]} 歲。`,
    });
  },
  (rng) => {
    const c = rng.int(4, 10), k1 = 4, f = c * k1, n = rng.int(2, 20), k2 = (f + n) / (c + n);
    if (!Number.isInteger(k2) || k2 < 2) return smartAge6.variants[2](rng);
    return Q(rng, {
      text: `爸爸今年的年齡是女兒的 4 倍，${n} 年後是 ${k2} 倍。女兒今年幾歲？`,
      ans: c, traps: [c + 1, c - 1, f, c + n], unit: ' 歲',
      hints: ['年齡差不變：今年差 3 份。', `${n} 年後差 ${k2 - 1} 份（以女兒 ${n} 年後的年齡為 1 份）。`],
      explain: `3 × 女兒 = ${k2 - 1} × (女兒 + ${n})，女兒 ${c} 歲。`,
      steps: ss('今年：', `${c} 和 ${f}`, `${n} 年後：`, `${c + n} 和 ${f + n}`, '倍數：', `${k2} ✓`),
      end: `${c} 歲。`,
    });
  },
]);

const smartSurp = P('smart-surp', '巧算與倒推', '盈虧問題', 3, [
  (rng) => {
    const n = rng.int(5, 20), a = rng.int(3, 6), b = a + rng.int(1, 3), extra = rng.int(1, 10), short = (b - a) * n - extra;
    if (short <= 0) return smartSurp.variants[0](rng);
    const tot = a * n + extra;
    return Q(rng, {
      text: `分蘋果給小朋友，每人 ${a} 個多 ${extra} 個；每人 ${b} 個少 ${short} 個。有幾個小朋友？`,
      ans: n, traps: [n + 1, n - 1, extra + short, Math.floor(tot / a)].filter((x) => x !== n), unit: ' 個',
      hints: [`兩種分法差 ${extra} + ${short} = ${extra + short} 個。`, `每人差 ${b - a} 個。`],
      explain: `${extra + short} ÷ ${b - a} = ${n} 人。`,
      steps: ss('總差：', `${extra + short}`, '每人差：', `${b - a}`, '人數：', `${n}`),
      end: `${n} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 20), a = rng.int(3, 6), b = a + rng.int(1, 3), e1 = rng.int(10, 30), e2 = e1 - (b - a) * n;
    if (e2 <= 0) return smartSurp.variants[1](rng);
    return Q(rng, {
      text: `分糖果，每人 ${a} 顆剩 ${e1} 顆；每人 ${b} 顆剩 ${e2} 顆。糖果一共幾顆？`,
      ans: a * n + e1, traps: [b * n + e1, a * n, a * n + e2, n], unit: ' 顆', max: 9999,
      hints: [`兩次都有剩，差 ${e1} − ${e2} = ${e1 - e2}。`, `每人差 ${b - a}，人數 ${n}。`],
      explain: `${n} 人，${a} × ${n} + ${e1} = ${a * n + e1}。`,
      steps: ss('人數：', `${e1 - e2} ÷ ${b - a} = ${n}`, '糖果：', `${a * n + e1}`),
      end: `${a * n + e1} 顆。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 20), a = rng.int(4, 7), b = a + rng.int(1, 3), s1 = rng.int(2, 10), s2 = s1 + (b - a) * n;
    return Q(rng, {
      text: `買書分給同學，每人 ${a} 本少 ${s1} 本；每人 ${b} 本少 ${s2} 本。有幾位同學？`,
      ans: n, traps: [n + 1, n - 1, s2 - s1, Math.floor(s2 / (b - a)) === n ? n + 2 : Math.floor(s2 / (b - a))].filter((x) => x !== n), unit: ' 位',
      hints: [`兩次都不夠，差 ${s2} − ${s1}。`, `每人差 ${b - a}。`],
      explain: `${s2 - s1} ÷ ${b - a} = ${n}。`,
      steps: ss('差：', `${s2 - s1}`, '÷ 每人差：', `${n}`),
      end: `${n} 位。`,
    });
  },
]);

export default [
  patSplit, patUnit6, patGrid, patCell, patStair, patWeek, patRep, patCube, patDigits, patLight,
  logMatch, logLiar, logCoin, logCrypt, logPigeon, logPour, logOrder, logScore, logClock, logDate,
  geoCircle, geoShade, geoCyl, geoScale, geoCut, geoAngle, geoCount, geoEnlarge, geoNet, geoClock,
  cntPerm, cntComb6, cntPath, cntBus, cntDivs, cntSets, cntRound, cntGroup, cntDraw, cntDigit6,
  smartSplit, smartBack6, smartRatio, smartMeet, smartJob, smartConc, smartLegs6, smartAvg6, smartAge6, smartSurp,
];
