// 資優數學專區・三年級（50 題）：每題三種變化，出題時隨機挑一種
import { Q, mkP, htab, sum, range, NAMES, ss, orderQ, matchQ, uniqueTruth, sudoku, perms, clockFace } from './gkit.js';

const P = mkP(3);
const two = (rng) => rng.sample(NAMES, 2);
const WK = ['日', '一', '二', '三', '四', '五', '六'];

// ======================= 找規律 =======================
const patNth = P('pat-nth', '找規律', '第幾個數', 2, [
  (rng) => {
    const a = rng.int(2, 9), d = rng.int(3, 9), n = rng.int(15, 40), ans = a + d * (n - 1);
    return Q(rng, {
      text: `一列數：${range(0, 3).map((i) => a + d * i).join('、')}……照這樣排下去，第 ${n} 個數是多少？`,
      ans, traps: [a + d * n, d * n, ans - 1, a * n], max: 999,
      hints: [`每次都加 ${d}。第 ${n} 個數，從第 1 個數開始要加幾次？`, `加了 ${n - 1} 次 ${d}。`],
      explain: `${a} + ${d} × ${n - 1} = ${a} + ${d * (n - 1)} = ${ans}。`,
      steps: ss('每次加：', `${d}`, `第 ${n} 個要加幾次？`, `${n} − 1 = ${n - 1} 次`, '算算看：', `${a} + ${d} × ${n - 1} = ${ans}`),
      end: `第 ${n} 個是 ${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 9), d = rng.int(3, 9), n = rng.int(12, 40), L = a + d * (n - 1);
    return Q(rng, {
      text: `一列數：${a}、${a + d}、${a + 2 * d}、……、${L}。這列數一共有幾個？`,
      ans: n, traps: [n - 1, n + 1, Math.floor(L / d), Math.floor((L - a) / d) + 2], unit: ' 個', max: 999,
      hints: [`從 ${a} 到 ${L}，一共加了幾次 ${d}？`, `(${L} − ${a}) ÷ ${d} = ${n - 1} 次，再加上第 1 個數。`],
      explain: `(${L} − ${a}) ÷ ${d} = ${n - 1}，${n - 1} + 1 = ${n} 個。`,
      steps: ss('相差：', `${L} − ${a} = ${L - a}`, `加了幾次 ${d}：`, `${L - a} ÷ ${d} = ${n - 1}`, '別忘了第 1 個：', `${n - 1} + 1 = ${n}`),
      end: `一共 ${n} 個。`,
    });
  },
  (rng) => {
    const d = rng.int(3, 8), n = rng.int(10, 30), a = rng.int(d * (n - 1) + 5, d * (n - 1) + 200), ans = a - d * (n - 1);
    return Q(rng, {
      text: `古威市長從 ${a} 開始倒著數，每次少 ${d}：${a}、${a - d}、${a - 2 * d}……第 ${n} 個數是多少？`,
      ans, traps: [a - d * n, ans + 1, ans - 1, a - n], max: 999,
      hints: [`第 ${n} 個數，要減幾次 ${d}？`, `減了 ${n - 1} 次。`],
      explain: `${a} − ${d} × ${n - 1} = ${a} − ${d * (n - 1)} = ${ans}。`,
      steps: ss('減了幾次：', `${n - 1} 次`, '算算看：', `${a} − ${d} × ${n - 1} = ${ans}`),
      end: `第 ${n} 個是 ${ans}。`,
    });
  },
]);

const patMatch = P('pat-match', '找規律', '火柴棒排圖形', 2, [
  (rng) => {
    const n = rng.int(6, 20), ans = 3 * n + 1;
    return Q(rng, {
      text: `用火柴棒排一排正方形：1 個用 4 根，2 個用 7 根，3 個用 10 根……排 ${n} 個正方形要幾根？`,
      ans, traps: [4 * n, 3 * n, ans + 3, ans - 1], unit: ' 根', max: 999,
      hints: ['每多排 1 個正方形，要多幾根？', `第 1 個用 4 根，後面每個多 3 根。`],
      explain: `4 + 3 × ${n - 1} = ${ans} 根。`,
      steps: ss('第 1 個：', '4 根', `後面 ${n - 1} 個，每個 3 根：`, `3 × ${n - 1} = ${3 * (n - 1)}`, '一共：', `4 + ${3 * (n - 1)} = ${ans}`),
      end: `要 ${ans} 根。`,
    });
  },
  (rng) => {
    const n = rng.int(6, 25), ans = 2 * n + 1;
    return Q(rng, {
      text: `用火柴棒排一排三角形（頭尾相接，一正一倒）：1 個用 3 根，2 個用 5 根，3 個用 7 根……排 ${n} 個三角形要幾根？`,
      ans, traps: [3 * n, 2 * n, ans + 2, ans - 1], unit: ' 根', max: 999,
      hints: ['每多 1 個三角形，多幾根？', '第 1 個 3 根，之後每個多 2 根。'],
      explain: `3 + 2 × ${n - 1} = ${ans} 根。`,
      steps: ss('第 1 個：', '3 根', '之後每個多 2 根：', `2 × ${n - 1} = ${2 * (n - 1)}`, '一共：', `3 + ${2 * (n - 1)} = ${ans}`),
      end: `要 ${ans} 根。`,
    });
  },
  (rng) => {
    const n = rng.int(8, 30), m = 3 * n + 1;
    return Q(rng, {
      text: `用火柴棒排一排正方形：1 個用 4 根，2 個用 7 根，3 個用 10 根……毛毛用了 ${m} 根，排了幾個正方形？`,
      ans: n, traps: [Math.floor(m / 4), n + 1, n - 1, Math.floor(m / 3)], unit: ' 個', max: 999,
      hints: ['第 1 個用 4 根，之後每個 3 根。', `扣掉第 1 個的 4 根，還剩 ${m - 4} 根。`],
      explain: `(${m} − 4) ÷ 3 = ${n - 1}，再加第 1 個，${n} 個。`,
      steps: ss('扣掉第 1 個：', `${m} − 4 = ${m - 4}`, '每個 3 根：', `${m - 4} ÷ 3 = ${n - 1}`, '加上第 1 個：', `${n - 1} + 1 = ${n}`),
      end: `排了 ${n} 個。`,
    });
  },
]);

const patGrow = P('pat-grow', '找規律', '特別的數列', 3, [
  (rng) => {
    const a = rng.int(1, 9), list = [a]; for (let i = 1; i < 7; i++) list.push(list[i - 1] + i);
    return Q(rng, {
      text: `找規律：${list.slice(0, 5).join('、')}、□。□ 是多少？`,
      ans: list[5], traps: [list[4] + 4, list[4] + 6, list[5] + 1, list[4] + 1],
      hints: ['看看相鄰兩個數相差多少。', '相差 1、2、3、4……下一個差 5。'],
      explain: `差是 1、2、3、4、5，${list[4]} + 5 = ${list[5]}。`,
      steps: ss('相差：', '1、2、3、4', '下一個差 5：', `${list[4]} + 5 = ${list[5]}`),
      end: `□ 是 ${list[5]}。`,
    });
  },
  (rng) => {
    const a = rng.int(1, 5), k = rng.pick([2, 3]), list = range(0, 5).map((i) => a * k ** i);
    if (list[5] > 999) return patGrow.variants[1](rng);
    return Q(rng, {
      text: `找規律：${list.slice(0, 5).join('、')}、□。□ 是多少？`,
      ans: list[5], traps: [list[4] + (list[4] - list[3]), list[4] * k + 1, list[4] + k, list[5] - k], max: 9999,
      hints: ['相鄰兩個數是加的，還是乘的？', `每次都乘 ${k}。`],
      explain: `每次乘 ${k}：${list[4]} × ${k} = ${list[5]}。`,
      steps: ss('每次：', `× ${k}`, '下一個：', `${list[4]} × ${k} = ${list[5]}`),
      end: `□ 是 ${list[5]}。`,
    });
  },
  (rng) => {
    const a = rng.int(1, 9), b = rng.int(1, 9), list = [a, b]; for (let i = 2; i < 8; i++) list.push(list[i - 1] + list[i - 2]);
    return Q(rng, {
      text: `找規律：${list.slice(0, 6).join('、')}、□。□ 是多少？`,
      ans: list[6], traps: [list[5] + (list[5] - list[4]), list[6] + 1, list[5] * 2, list[6] - 1], max: 999,
      hints: ['試試看前面兩個數加起來。', `${list[0]} + ${list[1]} = ${list[2]}。`],
      explain: `每個數是前兩個數的和：${list[4]} + ${list[5]} = ${list[6]}。`,
      steps: ss('前兩個加起來：', `${list[0]} + ${list[1]} = ${list[2]}`, '', `${list[1]} + ${list[2]} = ${list[3]}`, '所以：', `${list[4]} + ${list[5]} = ${list[6]}`),
      end: `□ 是 ${list[6]}。`,
    });
  },
]);

const patWeek = P('pat-week', '找規律', '星期幾', 3, [
  (rng) => {
    const w = rng.int(0, 6), n = rng.int(20, 100), ans = WK[(w + n) % 7];
    return Q(rng, {
      text: `今天是星期${WK[w]}。再過 ${n} 天是星期幾？`,
      ans: `星期${ans}`, wrongs: WK.map((x) => `星期${x}`),
      hints: ['每過 7 天，又是同一個星期幾。', `${n} ÷ 7 = ${Math.floor(n / 7)} 餘 ${n % 7}。`],
      explain: `${n} ÷ 7 = ${Math.floor(n / 7)} 餘 ${n % 7}，星期${WK[w]}再往後 ${n % 7} 天是星期${ans}。`,
      steps: ss('7 天一輪：', `${n} ÷ 7 = ${Math.floor(n / 7)} 餘 ${n % 7}`, `星期${WK[w]}往後 ${n % 7} 天：`, `星期${ans}`),
      end: `是星期${ans}。`,
    });
  },
  (rng) => {
    const w = rng.int(0, 6), d = rng.int(15, 31), ans = WK[(w + d - 1) % 7];
    return Q(rng, {
      text: `某個月的 1 號是星期${WK[w]}。這個月的 ${d} 號是星期幾？`,
      ans: `星期${ans}`, wrongs: WK.map((x) => `星期${x}`),
      hints: [`1 號到 ${d} 號，往後過了幾天？`, `過了 ${d - 1} 天，${d - 1} ÷ 7 = ${Math.floor((d - 1) / 7)} 餘 ${(d - 1) % 7}。`],
      explain: `過了 ${d - 1} 天，餘 ${(d - 1) % 7}，星期${WK[w]}往後 ${(d - 1) % 7} 天是星期${ans}。`,
      steps: ss('過了幾天：', `${d} − 1 = ${d - 1}`, '7 天一輪：', `${d - 1} ÷ 7 = ${Math.floor((d - 1) / 7)} 餘 ${(d - 1) % 7}`, '答案：', `星期${ans}`),
      end: `是星期${ans}。`,
    });
  },
  (rng) => {
    const w = rng.int(0, 6), first = (7 - w) % 7 + 1 === 8 ? 1 : ((7 - w) % 7) + 1, k = rng.int(2, 4), ans = first + 7 * (k - 1);
    return Q(rng, {
      text: `某個月的 1 號是星期${WK[w]}。這個月的第 ${k} 個星期日是幾號？`,
      ans, traps: [ans + 7, ans - 7 > 0 ? ans - 7 : ans + 1, ans + 1, ans - 1], unit: ' 號', max: 31,
      hints: ['先找第 1 個星期日是幾號。', `第 1 個星期日是 ${first} 號，之後每 7 天一個。`],
      explain: `第 1 個星期日 ${first} 號，${first} + 7 × ${k - 1} = ${ans} 號。`,
      steps: ss('第 1 個星期日：', `${first} 號`, `再加 ${k - 1} 個 7 天：`, `${first} + 7 × ${k - 1} = ${ans}`),
      end: `是 ${ans} 號。`,
    });
  },
]);

const SYM = ['●', '▲', '■', '★', '◆'];
const patCycle = P('pat-cycle', '找規律', '循環的圖形', 2, [
  (rng) => {
    const k = rng.int(3, 5), pat = SYM.slice(0, k), n = rng.int(30, 99), ans = pat[(n - 1) % k];
    return Q(rng, {
      text: `圖形照這樣一直排下去：${[...pat, ...pat].join(' ')} ……第 ${n} 個是什麼？`,
      ans, wrongs: SYM,
      hints: [`每 ${k} 個一輪。`, `${n} ÷ ${k} = ${Math.floor(n / k)} 餘 ${n % k}。`],
      explain: `${n} ÷ ${k} = ${Math.floor(n / k)} 餘 ${n % k}，${n % k ? `是一輪裡的第 ${n % k} 個` : '剛好排完一輪，是一輪裡最後一個'}：${ans}。`,
      steps: ss(`${k} 個一輪：`, pat.join(' '), '除除看：', `${n} ÷ ${k} = ${Math.floor(n / k)} 餘 ${n % k}`, '對到：', ans),
      end: `第 ${n} 個是 ${ans}。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 4), pat = rng.shuffle([...SYM.slice(0, k - 1), SYM[0]]), n = rng.int(30, 80);
    const cnt = range(0, n - 1).filter((i) => pat[i % k] === '●').length;
    return Q(rng, {
      text: `圖形照這樣一直排下去：${[...pat, ...pat].join(' ')} ……前 ${n} 個裡面有幾個 ●？`,
      ans: cnt, traps: [Math.floor(n / k), cnt + 1, cnt - 1, Math.floor(n / 2)], unit: ' 個', max: 999,
      hints: [`每 ${k} 個一輪，每一輪有 2 個 ●。`, `${n} ÷ ${k} = ${Math.floor(n / k)} 餘 ${n % k}。`],
      explain: `${Math.floor(n / k)} 輪有 ${2 * Math.floor(n / k)} 個，剩下 ${n % k} 個裡有 ${cnt - 2 * Math.floor(n / k)} 個，一共 ${cnt} 個。`,
      steps: ss('一輪：', pat.join(' '), '幾輪：', `${n} ÷ ${k} = ${Math.floor(n / k)} 餘 ${n % k}`, '數 ●：', `2 × ${Math.floor(n / k)} + ${cnt - 2 * Math.floor(n / k)} = ${cnt}`),
      end: `有 ${cnt} 個。`,
    });
  },
  (rng) => {
    const s = rng.sample(['紅', '黃', '藍', '綠', '白'], 3), pat = [s[0], s[0], s[1], s[2]], n = rng.int(30, 99), ans = pat[(n - 1) % 4];
    return Q(rng, {
      text: `串珠子照這樣的順序一直串：${[...pat, ...pat].join('、')}……第 ${n} 顆是什麼顏色？`,
      ans: `${ans}色`, wrongs: [...s, '黑'].map((x) => `${x}色`),
      hints: ['每 4 顆一輪。', `${n} ÷ 4 = ${Math.floor(n / 4)} 餘 ${n % 4}。`],
      explain: `${n} ÷ 4 = ${Math.floor(n / 4)} 餘 ${n % 4}，對到一輪裡的第 ${n % 4 || 4} 顆：${ans}色。`,
      steps: ss('一輪：', pat.join('、'), '除除看：', `${n} ÷ 4 = ${Math.floor(n / 4)} 餘 ${n % 4}`, '對到：', `${ans}色`),
      end: `是${ans}色。`,
    });
  },
]);

const patOdd = P('pat-odd', '找規律', '單數相加的祕密', 3, [
  (rng) => {
    const n = rng.int(5, 15), list = range(1, n).map((i) => 2 * i - 1);
    return Q(rng, {
      text: `1 + 3 = 4，1 + 3 + 5 = 9，1 + 3 + 5 + 7 = 16……那麼 ${list.length > 6 ? `1 + 3 + 5 + …… + ${list[n - 1]}` : list.join(' + ')} 是多少？`,
      ans: n * n, traps: [n * n + n, (n - 1) * (n - 1), n * (n + 1), 2 * n * n], max: 999,
      hints: ['4 = 2 × 2，9 = 3 × 3，16 = 4 × 4……', `從 1 加到 ${list[n - 1]}，一共有 ${n} 個單數。`],
      explain: `${n} 個單數相加 = ${n} × ${n} = ${n * n}。`,
      steps: ss('看規律：', '2 個 → 2 × 2、3 個 → 3 × 3', '有幾個單數：', `(${list[n - 1]} + 1) ÷ 2 = ${n}`, '所以：', `${n} × ${n} = ${n * n}`),
      end: `是 ${n * n}。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 12);
    return Q(rng, {
      text: `1 = 1，1 + 2 + 1 = 4，1 + 2 + 3 + 2 + 1 = 9……那麼 1 + 2 + …… + ${n} + …… + 2 + 1 是多少？`,
      ans: n * n, traps: [n * (n + 1), n * n - 1, 2 * n, (n + 1) * (n + 1)], max: 999,
      hints: ['1、4、9 是 1 × 1、2 × 2、3 × 3。', `中間最大的數是 ${n}。`],
      explain: `中間是 ${n}，答案是 ${n} × ${n} = ${n * n}。`,
      steps: ss('規律：', '中間是 3 → 3 × 3 = 9', `中間是 ${n}：`, `${n} × ${n} = ${n * n}`),
      end: `是 ${n * n}。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 9), a = n * n, b = (n + 1) * (n + 1);
    return Q(rng, {
      text: `${n} × ${n} = ${a}。不要直接算，${n + 1} × ${n + 1} 比 ${a} 多多少？（提示：1 + 3 + 5 + …… 的規律）`,
      ans: b - a, traps: [n + 1, 2 * n, b, 2 * n + 2], max: 999,
      hints: [`${n} × ${n} 是前 ${n} 個單數的和。`, `${n + 1} × ${n + 1} 多加了第 ${n + 1} 個單數。`],
      explain: `第 ${n + 1} 個單數是 ${2 * n + 1}，所以多 ${2 * n + 1}（${b} − ${a} = ${b - a}）。`,
      steps: ss('多了第幾個單數：', `第 ${n + 1} 個`, '第 n 個單數是 n × 2 − 1：', `${n + 1} × 2 − 1 = ${2 * n + 1}`, '驗算：', `${b} − ${a} = ${b - a}`),
      end: `多 ${b - a}。`,
    });
  },
]);

const patTable = P('pat-table', '找規律', '數字排成表', 3, [
  (rng) => {
    const c = rng.int(4, 7), N = rng.int(30, 99), r = Math.ceil(N / c), col = ((N - 1) % c) + 1;
    return Q(rng, {
      text: `把 1、2、3……依序排成每排 ${c} 個的表（排滿一排就換下一排）。${N} 在第幾排？`,
      visual: htab([...range(0, 2).map((i) => range(1, c).map((j) => i * c + j)), Array(c).fill('⋮')]),
      ans: r, traps: [r + 1, r - 1, Math.floor(N / c) === r ? r + 2 : Math.floor(N / c), col], unit: ' 排', max: 999,
      hints: [`每排 ${c} 個。`, `${N} ÷ ${c} = ${Math.floor(N / c)} 餘 ${N % c}。`],
      explain: `${N} ÷ ${c} = ${Math.floor(N / c)} 餘 ${N % c}，${N % c ? `前 ${Math.floor(N / c)} 排排滿，${N} 在下一排` : `剛好排到第 ${r} 排最後一個`}：第 ${r} 排。`,
      steps: ss('每排幾個：', `${c}`, '除除看：', `${N} ÷ ${c} = ${Math.floor(N / c)} 餘 ${N % c}`, '所以：', `第 ${r} 排、第 ${col} 個`),
      end: `在第 ${r} 排。`,
    });
  },
  (rng) => {
    const c = rng.int(4, 7), r = rng.int(6, 20), k = rng.int(1, c), ans = (r - 1) * c + k;
    return Q(rng, {
      text: `把 1、2、3……依序排成每排 ${c} 個的表。第 ${r} 排的第 ${k} 個數是多少？`,
      visual: htab([...range(0, 2).map((i) => range(1, c).map((j) => i * c + j)), Array(c).fill('⋮')]),
      ans, traps: [r * c + k, ans - 1, ans + 1, r * k], max: 999,
      hints: [`前 ${r - 1} 排一共有幾個數？`, `${r - 1} × ${c} = ${(r - 1) * c}。`],
      explain: `前 ${r - 1} 排有 ${(r - 1) * c} 個，再數 ${k} 個：${ans}。`,
      steps: ss('前面排滿的：', `${r - 1} × ${c} = ${(r - 1) * c}`, `再數 ${k} 個：`, `${(r - 1) * c} + ${k} = ${ans}`),
      end: `是 ${ans}。`,
    });
  },
  (rng) => {
    const c = rng.int(4, 6), r = rng.int(5, 15), ans = sum(range(1, c).map((j) => (r - 1) * c + j));
    return Q(rng, {
      text: `把 1、2、3……依序排成每排 ${c} 個的表。第 ${r} 排的 ${c} 個數加起來是多少？`,
      visual: htab([...range(0, 2).map((i) => range(1, c).map((j) => i * c + j)), Array(c).fill('⋮')]),
      ans, traps: [ans + c, ans - c, sum(range(1, c)) * r, ans + 1], max: 9999,
      hints: [`第 ${r} 排從哪個數開始？`, `從 ${(r - 1) * c + 1} 到 ${r * c}。`],
      explain: `${range(1, c).map((j) => (r - 1) * c + j).join(' + ')} = ${ans}。`,
      steps: ss(`第 ${r} 排：`, range(1, c).map((j) => (r - 1) * c + j).join('、'), '加起來：', `${ans}`),
      end: `是 ${ans}。`,
    });
  },
]);

const patClock = P('pat-clock', '找規律', '時鐘的規律', 3, [
  (rng) => {
    const h = rng.int(1, 12), k = rng.int(3, 9), n = rng.int(3, 9), ans = ((h - 1 + k * n) % 12) + 1;
    return Q(rng, {
      text: `現在是 ${h} 點。每過 ${k} 小時，阿奇就去巡邏一次。第 ${n} 次巡邏時，時鐘的短針指著幾？`,
      visual: clockFace(h, 0),
      ans, traps: [(ans % 12) + 1, ((ans + 10) % 12) + 1, ((ans + 5) % 12) + 1, k * n % 12 || 12], max: 12,
      hints: [`一共過了 ${k} × ${n} = ${k * n} 小時。`, '時鐘每 12 小時轉一圈。'],
      explain: `過了 ${k * n} 小時，${k * n} ÷ 12 = ${Math.floor((k * n) / 12)} 餘 ${(k * n) % 12}，${h} 點再往後 ${(k * n) % 12} 小時是 ${ans} 點。`,
      steps: ss('一共過了：', `${k} × ${n} = ${k * n} 小時`, '12 小時一圈：', `${k * n} ÷ 12 = ${Math.floor((k * n) / 12)} 餘 ${(k * n) % 12}`, '短針指著：', `${ans}`),
      end: `指著 ${ans}。`,
    });
  },
  (rng) => {
    const h = rng.int(1, 11), n = rng.int(30, 100), ans = ((h - 1 + n) % 12) + 1;
    return Q(rng, {
      text: `時鐘現在 ${h} 點整。再過 ${n} 小時，短針指著幾？`,
      visual: clockFace(h, 0),
      ans, traps: [(ans % 12) + 1, ((ans + 10) % 12) + 1, n % 12 || 12, ((ans + 5) % 12) + 1], max: 12,
      hints: ['過 12 小時，短針又回到原來的地方。', `${n} ÷ 12 = ${Math.floor(n / 12)} 餘 ${n % 12}。`],
      explain: `${n} ÷ 12 = ${Math.floor(n / 12)} 餘 ${n % 12}，${h} 點再往後 ${n % 12} 小時：${ans} 點。`,
      steps: ss('12 小時一圈：', `${n} ÷ 12 = ${Math.floor(n / 12)} 餘 ${n % 12}`, `${h} 往後 ${n % 12}：`, `${ans}`),
      end: `指著 ${ans}。`,
    });
  },
  (rng) => {
    const n = rng.int(2, 6), ans = 24 * n - 2 * n * 0 - 2 * n; // 每天 22 次
    return Q(rng, {
      text: `時鐘的長針和短針，每天（24 小時）會重疊 22 次。${n} 天一共會重疊幾次？`,
      ans: 22 * n, traps: [24 * n, 12 * n, 22 * n + 1, 11 * n], unit: ' 次', max: 999,
      hints: ['一天 22 次。', `${n} 天就是 ${n} 個 22。`],
      explain: `22 × ${n} = ${22 * n} 次。（12 小時裡只重疊 11 次，因為 11 點多到 1 點中間只在 12 點重疊一次。）`,
      steps: ss('一天：', '22 次', `${n} 天：`, `22 × ${n} = ${22 * n}`),
      end: `${22 * n} 次。${ans ? '' : ''}`,
    });
  },
]);

const patFrac = P('pat-frac', '找規律', '分數的規律', 3, [
  (rng) => {
    const n = rng.int(6, 15);
    return Q(rng, {
      text: `找規律：2分之1、3分之2、4分之3、5分之4……第 ${n} 個分數是多少？`,
      frac: [n, n + 1], wrongs: [[n + 1, n + 2], [n - 1, n], [n + 1, n]],
      hints: ['分子是 1、2、3……', '分母總是比分子多 1。'],
      explain: `第 ${n} 個：分子 ${n}，分母 ${n + 1}，是 ${n + 1}分之${n}。`,
      steps: ss('分子：', '1、2、3、4……第幾個就是幾', '分母：', '比分子多 1', `第 ${n} 個：`, `${n + 1}分之${n}`),
      end: `是 ${n + 1}分之${n}。`,
    });
  },
  (rng) => {
    const d = rng.int(7, 12), k = rng.int(2, d - 3);
    return Q(rng, {
      text: `${d}分之1 + ${d}分之1 = ${d}分之2，${d}分之2 + ${d}分之1 = ${d}分之3……${d}分之1 一直加，加幾個會變成 1？`,
      ans: d, traps: [d - 1, d + 1, k, 2 * d], unit: ' 個', max: 99,
      hints: [`${d}分之${d} 就是 1。`, `幾個 ${d}分之1 是 ${d}分之${d}？`],
      explain: `${d} 個 ${d}分之1 是 ${d}分之${d}，就是 1。`,
      steps: ss('1 等於：', `${d}分之${d}`, `需要幾個 ${d}分之1：`, `${d} 個`),
      end: `${d} 個。`,
    });
  },
  (rng) => {
    const d = rng.int(8, 12), a = rng.int(1, 2), step = rng.int(1, 2), list = range(0, 3).map((i) => a + step * i);
    const n = list[3] + step;
    if (n >= d) return patFrac.variants[2](rng);
    return Q(rng, {
      text: `找規律：${list.map((x) => `${d}分之${x}`).join('、')}、□。□ 是多少？`,
      frac: [n, d], wrongs: [[n + 1, d], [n, d + 1], [list[3], d + step]],
      hints: ['分母都一樣。', `分子每次加 ${step}。`],
      explain: `分子每次加 ${step}：${list[3]} + ${step} = ${n}，是 ${d}分之${n}。`,
      steps: ss('分母不變：', `${d}`, `分子每次加 ${step}：`, `${list.join('、')}、${n}`),
      end: `□ 是 ${d}分之${n}。`,
    });
  },
]);

const patDigit = P('pat-digit', '找規律', '神奇的算式', 3, [
  (rng) => {
    const n = rng.int(3, 6), ones = (k) => Number('1'.repeat(k)), ans = ones(n) * 9 + n + 1;
    return Q(rng, {
      text: `1 × 9 + 2 = 11，12 × 9 + 3 = 111，123 × 9 + 4 = 1111……照規律，${range(1, n).join('')} × 9 + ${n + 1} 是多少？`,
      ans: Number('1'.repeat(n + 1)), traps: [Number('1'.repeat(n)), Number('1'.repeat(n + 2)), Number('1'.repeat(n + 1)) + 1, Number('1'.repeat(n + 1)) - 10], max: 99999999,
      hints: ['看答案有幾個 1。', `加的數是 ${n + 1}，答案就有 ${n + 1} 個 1。`],
      explain: `答案有 ${n + 1} 個 1：${'1'.repeat(n + 1)}。${ans ? '' : ''}`,
      steps: ss('規律：', '加幾，答案就有幾個 1', `加 ${n + 1}：`, '1'.repeat(n + 1)),
      end: `是 ${'1'.repeat(n + 1)}。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 9), ans = k * 111;
    return Q(rng, {
      text: `37 × 3 = 111，37 × 6 = 222，37 × 9 = 333……照規律，37 × ${3 * k} 是多少？`,
      ans, traps: [ans + 111, ans - 111, 37 * k, ans + 1], max: 9999,
      hints: ['37 × 3 = 111，乘數每多 3，答案就多 111。', `${3 * k} 是 3 的 ${k} 倍。`],
      explain: `${3 * k} = 3 × ${k}，所以答案是 111 × ${k} = ${ans}。`,
      steps: ss('3 的幾倍：', `${3 * k} = 3 × ${k}`, '答案：', `111 × ${k} = ${ans}`),
      end: `是 ${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 9), ans = a * 1001;
    return Q(rng, {
      text: `${a}${a} × 101 = ${a}${a}${a}${a}。照這樣想，${a}${a}${a}${a} ÷ ${a}${a} 是多少？`,
      ans: 101, traps: [11, 1001, 111, 110], max: 9999,
      hints: ['乘法和除法是倒過來的。', `${a}${a} × 101 = ${ans}。`],
      explain: `因為 ${a}${a} × 101 = ${a}${a}${a}${a}，所以 ${a}${a}${a}${a} ÷ ${a}${a} = 101。`,
      steps: ss('乘法：', `${a}${a} × 101 = ${ans}`, '倒過來：', `${ans} ÷ ${a}${a} = 101`),
      end: '是 101。',
    });
  },
]);

// ======================= 邏輯推理 =======================
const logMatch = P('log-match', '邏輯推理', '配對表格', 3, [
  (rng) => matchQ(rng, {
    n: 3, people: NAMES, things: ['狗', '貓', '兔子', '烏龜', '鸚鵡'],
    story: (p, t) => `${p}各養了一種寵物：${t}（每人養的都不一樣）。`,
    not: (p, t) => `${p}沒有養${t}`, is: (p, t) => `${p}養的是${t}`, ask: (p) => `${p}養的是什麼？`, askT: (t) => `誰養${t}？`,
  }),
  (rng) => matchQ(rng, {
    n: 4, people: NAMES, things: ['足球', '游泳', '跳繩', '畫畫', '唱歌'],
    story: (p, t) => `${p}各喜歡一種活動：${t}（都不一樣）。`,
    not: (p, t) => `${p}不喜歡${t}`, ask: (p) => `${p}喜歡什麼？`, askT: (t) => `誰喜歡${t}？`,
  }),
  (rng) => matchQ(rng, {
    n: 4, people: NAMES, things: ['紅色', '藍色', '黃色', '綠色', '紫色'],
    story: (p, t) => `${p}各穿一件不同顏色的衣服：${t}。`,
    not: (p, t) => `${p}沒穿${t}`, is: (p, t) => `${p}穿${t}`, ask: (p) => `${p}穿什麼顏色？`, askT: (t) => `誰穿${t}？`,
  }),
]);

function liarQ(rng, mode) {
  for (;;) {
    const ps = rng.sample(NAMES, 4);
    const kinds = [
      (a) => [`「是${ps[a]}拿的。」`, (c) => c === a],
      (a) => [`「不是${ps[a]}拿的。」`, (c) => c !== a],
      (a) => [`「是我拿的。」`, (c, me) => c === me],
      (a) => [`「不是我拿的。」`, (c, me) => c !== me],
    ];
    const st = ps.map((_, me) => { const [s, f] = rng.pick(kinds)(rng.int(0, 3)); return [s, (c) => f(c, me)]; });
    const r = uniqueTruth(4, [0, 1, 2, 3], st.map((x) => x[1]), mode);
    if (!r) continue;
    const t = r.truth(r.c);
    return Q(rng, {
      text: `冒險灣的獎盃被拿走了，是 ${ps.join('、')} 其中一個拿的。${ps.map((p, i) => `${p}說：${st[i][0]}`).join('')}這四句話裡，${mode === 'oneTrue' ? '只有一句是真話' : '只有一句是假話'}。是誰拿的？`,
      ans: ps[r.c], wrongs: ps,
      hints: ['一個一個假設：如果是某個人拿的，數數看有幾句真話。', `${mode === 'oneTrue' ? '真話剛好 1 句' : '真話剛好 3 句'}的那一種才對。`],
      explain: `假設是${ps[r.c]}拿的：${ps.map((p, i) => `${p}${t[i] ? '真' : '假'}`).join('、')}，剛好符合。`,
      steps: ps.map((p, c) => { const tc = r.truth(c).filter(Boolean).length; return { say: c ? '' : '一個一個假設：', eq: `如果是${p}：真話 ${tc} 句 ${c === r.c ? '✓' : '✗'}` }; }),
      end: `是${ps[r.c]}拿的。`,
    });
  }
}
const logLiar = P('log-liar', '邏輯推理', '誰說真話', 3, [
  (rng) => liarQ(rng, 'oneTrue'),
  (rng) => liarQ(rng, 'oneFalse'),
  (rng) => {
    const ps = rng.sample(NAMES, 3), liar = rng.int(0, 2);
    // A 說 B 說謊、B 說 C 說謊、C 說 A 和 B 都說謊 —— 經典題：只有 B 說真話
    const st = [`「${ps[1]}說謊。」`, `「${ps[2]}說謊。」`, `「${ps[0]}和${ps[1]}都說謊。」`];
    return Q(rng, {
      text: `${ps[0]}說：${st[0]}${ps[1]}說：${st[1]}${ps[2]}說：${st[2]}每個人不是說真話就是說謊。誰說的是真話？${liar ? '' : ''}`,
      ans: ps[1], wrongs: [ps[0], ps[2], '三個都說真話', '三個都說謊'],
      hints: [`先假設${ps[2]}說真話，看看會不會矛盾。`, `如果${ps[2]}說真話，${ps[0]}說謊，那${ps[1]}就說真話了——矛盾！`],
      explain: `${ps[2]}一定說謊（否則矛盾），所以${ps[1]}說真話，${ps[0]}說謊。`,
      steps: ss(`假設${ps[2]}說真話：`, `${ps[0]}、${ps[1]}都說謊 → ${ps[0]}說「${ps[1]}說謊」是謊話 → ${ps[1]}說真話，矛盾 ✗`, `所以${ps[2]}說謊：`, `${ps[1]}說「${ps[2]}說謊」是真話 ✓`, `${ps[0]}說「${ps[1]}說謊」：`, '是謊話'),
      end: `只有${ps[1]}說真話。`,
    });
  },
]);

function sdkQ(rng, givens) {
  const z = sudoku(rng, { size: 4, givens, naked: false }), [r, c] = z.ask, ans = z.sol[r][c];
  const cells = z.puzzle.map((row, i) => row.map((v, j) => (i === r && j === c ? '？' : v || '')));
  return { z, r, c, ans, cells };
}
const logSudoku = P('log-sudoku', '邏輯推理', '數獨', 3, [
  (rng) => {
    const { z, r, c, ans, cells } = sdkQ(rng, 5);
    return Q(rng, {
      text: '4 × 4 數獨：每一橫排、每一直行、每個粗框的 2 × 2 方塊裡，1、2、3、4 都剛好各一個。？ 是多少？',
      visual: htab(cells, [], 'sdk'), ans: String(ans), wrongs: ['1', '2', '3', '4'],
      hints: ['先找只差一個數的橫排、直行或方塊。', '填好的數字可以幫忙推下一格。'],
      explain: `解出來 ？ 是 ${ans}。`, fig: htab(z.sol, [[r, c]], 'sdk'),
      steps: ss('一格一格推，解出來：', '（看上面的表）', '？ 的位置：', `${ans}`), end: `？ 是 ${ans}。`,
    });
  },
  (rng) => {
    const { z, r, c, ans, cells } = sdkQ(rng, 4);
    return Q(rng, {
      text: '4 × 4 數獨（只給 4 個數，比較難！）：每一橫排、每一直行、每個粗框的 2 × 2 方塊裡，1～4 各一個。？ 是多少？',
      visual: htab(cells, [], 'sdk'), ans: String(ans), wrongs: ['1', '2', '3', '4'],
      hints: ['看哪一格看得到的數字最多，先填它。', '每填一格，再找下一格只剩一種可能的。'],
      explain: `解出來 ？ 是 ${ans}。`, fig: htab(z.sol, [[r, c]], 'sdk'),
      steps: ss('一格一格推，解出來：', '（看上面的表）', '？ 的位置：', `${ans}`), end: `？ 是 ${ans}。`,
    });
  },
  (rng) => {
    const z = sudoku(rng, { size: 4, givens: 5, naked: false }), row = rng.int(0, 3);
    const cells = z.puzzle.map((rw) => rw.map((v) => v || ''));
    const ans = z.sol[row].join('');
    const w = perms(z.sol[row]).map((p) => p.join('')).filter((x) => x !== ans);
    return Q(rng, {
      text: `4 × 4 數獨：每一橫排、每一直行、每個粗框的 2 × 2 方塊裡，1～4 各一個。解完以後，第 ${row + 1} 橫排從左到右是？`,
      visual: htab(cells, [], 'sdk'), ans, wrongs: rng.sample(w, 3),
      hints: ['先找只差一個數的橫排、直行或方塊。', `第 ${row + 1} 橫排已經有的數字先看清楚。`],
      explain: `解出來第 ${row + 1} 橫排是 ${ans}。`, fig: htab(z.sol, range(0, 3).map((j) => [row, j]), 'sdk'),
      steps: ss('解出來：', '（看上面的表）', `第 ${row + 1} 橫排：`, ans), end: `是 ${ans}。`,
    });
  },
]);

const logOrder = P('log-order', '邏輯推理', '排排看', 3, [
  (rng) => orderQ(rng, {
    n: 4, items: NAMES, story: (x) => `${x}比身高。`,
    before: (a, b) => `${a}比${b}矮`, next: (a, b) => `${a}只比${b}高一點點（剛好排在${b}後面一個）`, isnt: (a, k) => `${a}不是第 ${k + 1} 矮`,
    ask: (k) => `第 ${k + 1} 矮的是誰？`, label: (i) => `第 ${i + 1} 矮：`,
  }),
  (rng) => orderQ(rng, {
    n: 5, items: NAMES, story: (x) => `${x}賽跑，沒有人同時到。`,
    before: (a, b) => `${a}比${b}先到`, next: (a, b) => `${a}緊跟在${b}後面到`, isnt: (a, k) => `${a}不是第 ${k + 1} 名`, gap: (a, b) => `${a}和${b}中間隔了一個人`,
    ask: (k) => `第 ${k + 1} 名是誰？`, label: (i) => `第 ${i + 1} 名：`,
  }),
  (rng) => orderQ(rng, {
    n: 5, items: ['數學', '國語', '英語', '自然', '社會', '音樂'], story: (x) => `星期一上午有 5 節課：${x}。`,
    before: (a, b) => `${a}在${b}前面`, next: (a, b) => `${a}緊接在${b}下一節`, isnt: (a, k) => `${a}不在第 ${k + 1} 節`, gap: (a, b) => `${a}和${b}中間隔一節`,
    ask: (k) => `第 ${k + 1} 節是什麼課？`, label: (i) => `第 ${i + 1} 節：`,
  }),
]);

const logPigeon = P('log-pigeon', '邏輯推理', '一定會有', 3, [
  (rng) => {
    const n = rng.int(13, 40);
    return Q(rng, {
      text: `班上有 ${n} 個小朋友。至少有幾個小朋友是同一個月出生的？（一定做得到的最多人數）`,
      ans: Math.ceil(n / 12), traps: [Math.ceil(n / 12) + 1, Math.floor(n / 12) || 4, 12, 2 === Math.ceil(n / 12) ? 5 : 2], unit: ' 個', max: 99,
      hints: ['一年有 12 個月，想像成 12 個抽屜。', `${n} ÷ 12 = ${Math.floor(n / 12)} 餘 ${n % 12}。`],
      explain: `把 ${n} 人平均放到 12 個月：${n} ÷ 12 = ${Math.floor(n / 12)} 餘 ${n % 12}${n % 12 ? `，多出來的人一定讓某個月變成 ${Math.ceil(n / 12)} 人` : ''}。`,
      steps: ss('12 個抽屜：', '12 個月', '平均放：', `${n} ÷ 12 = ${Math.floor(n / 12)} 餘 ${n % 12}`, '至少：', `${Math.ceil(n / 12)} 個`),
      end: `至少 ${Math.ceil(n / 12)} 個。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 5), m = rng.int(2, 4), ans = k * (m - 1) + 1;
    return Q(rng, {
      text: `袋子裡有 ${k} 種顏色的球，每種都很多。閉著眼睛摸，最少要摸幾顆，才能保證有 ${m} 顆同顏色？`,
      ans, traps: [k * m, k + m, ans - 1, k * (m - 1)], unit: ' 顆', max: 99,
      hints: [`最倒楣的情況：每種顏色都先摸到 ${m - 1} 顆。`, `${k} × ${m - 1} = ${k * (m - 1)}，再摸 1 顆。`],
      explain: `最倒楣每種 ${m - 1} 顆，共 ${k * (m - 1)} 顆，再摸 1 顆一定湊到 ${m} 顆：${ans}。`,
      steps: ss('最倒楣：', `${k} × ${m - 1} = ${k * (m - 1)}`, '再 1 顆：', `${k * (m - 1)} + 1 = ${ans}`),
      end: `最少 ${ans} 顆。`,
    });
  },
  (rng) => {
    const k = rng.int(4, 8), n = k + 1;
    return Q(rng, {
      text: `${n} 隻鴿子飛進 ${k} 個鴿籠。一定有一個鴿籠至少有幾隻鴿子？`,
      ans: 2, traps: [1, 3, n, k], unit: ' 隻', max: 99,
      hints: [`如果每個籠子最多 1 隻，只能放 ${k} 隻。`, `還多 1 隻，一定要和別人擠。`],
      explain: `${k} 個籠子各放 1 隻，還多 1 隻，一定有一籠至少 2 隻。`,
      steps: ss('每籠 1 隻：', `放了 ${k} 隻`, '還剩：', `${n} − ${k} = 1 隻`, '所以：', '至少 2 隻'),
      end: '至少 2 隻。',
    });
  },
]);

const logBalance = P('log-balance', '邏輯推理', '天平換一換', 3, [
  (rng) => {
    const a = rng.int(2, 4), b = rng.int(2, 4);
    return Q(rng, {
      text: `天平平衡：1 個 🍉 和 ${a} 個 🍎 一樣重；1 個 🍎 和 ${b} 個 🍓 一樣重。1 個 🍉 和幾個 🍓 一樣重？`,
      ans: a * b, traps: [a + b, a * b + 1, a * b - 1, a + b + 1], unit: ' 個', max: 99,
      hints: [`把 ${a} 個 🍎 都換成 🍓。`, `每個 🍎 換成 ${b} 個 🍓。`],
      explain: `🍉 = ${a} 個 🍎 = ${a} × ${b} = ${a * b} 個 🍓。`,
      steps: ss('🍉 =', `${a} 個 🍎`, '每個 🍎 換成：', `${b} 個 🍓`, '所以：', `${a} × ${b} = ${a * b}`),
      end: `${a * b} 個。`,
    });
  },
  (rng) => {
    const x = rng.int(2, 9), k = rng.int(2, 4), m = rng.int(1, 5), tot = k * x + m * x * 0 + m;
    return Q(rng, {
      text: `${k} 個一樣重的盒子加上 ${m} 公斤的砝碼，和 ${k * x + m} 公斤一樣重。1 個盒子幾公斤？`,
      ans: x, traps: [x + 1, x - 1, Math.floor((k * x + m) / k), k * x], unit: ' 公斤', max: 99,
      hints: [`兩邊都拿走 ${m} 公斤。`, `${k} 個盒子 = ${k * x} 公斤。`],
      explain: `${k * x + m} − ${m} = ${k * x}，${k * x} ÷ ${k} = ${x} 公斤。`,
      steps: ss('兩邊拿走砝碼：', `${k * x + m} − ${m} = ${k * x}`, `${k} 個平分：`, `${k * x} ÷ ${k} = ${x}`),
      end: `${x} 公斤。${tot ? '' : ''}`,
    });
  },
  (rng) => {
    const t = rng.int(2, 6), c = rng.int(t + 1, t + 6);
    // 2 個圓 + 1 個三角 = a；1 個圓 + 1 個三角 = b
    const a = 2 * c + t, b = c + t;
    return Q(rng, {
      text: `● ● ▲ 一共重 ${a} 公克，● ▲ 一共重 ${b} 公克。● 重幾公克？`,
      ans: c, traps: [t, b, a - b + 1, Math.floor(a / 3)], unit: ' 公克', max: 999,
      hints: ['兩組比一比，第一組多了什麼？', '第一組只多了一個 ●。'],
      explain: `多了一個 ●：${a} − ${b} = ${c} 公克。`,
      steps: ss('比一比：', '● ● ▲ 比 ● ▲ 多一個 ●', '所以：', `${a} − ${b} = ${c}`),
      end: `● 重 ${c} 公克。`,
    });
  },
]);

const logAge = P('log-age', '邏輯推理', '年齡推理', 3, [
  (rng) => {
    const a = rng.int(6, 12), d = rng.int(25, 35), n = rng.int(3, 10), [p] = two(rng);
    return Q(rng, {
      text: `${p}今年 ${a} 歲，媽媽今年 ${a + d} 歲。${n} 年後，媽媽比${p}大幾歲？`,
      ans: d, traps: [d + n, d - n, a + d + n, d + 2 * n], unit: ' 歲', max: 99,
      hints: ['過了幾年，兩個人都長了一樣多歲。', '年齡差永遠不變！'],
      explain: `年齡差不變：${a + d} − ${a} = ${d} 歲。`,
      steps: ss('今年相差：', `${a + d} − ${a} = ${d}`, '過幾年都一樣：', `${d} 歲`),
      end: `大 ${d} 歲。`,
    });
  },
  (rng) => {
    const a = rng.int(5, 12), b = rng.int(30, 40), n = rng.int(3, 9), [p] = two(rng), s = a + b;
    return Q(rng, {
      text: `${p}和爸爸今年的年齡加起來是 ${s} 歲。${n} 年後，兩人的年齡加起來是幾歲？`,
      ans: s + 2 * n, traps: [s + n, s, s + 3 * n, s + 2 * n + 1], unit: ' 歲', max: 999,
      hints: [`${n} 年後，每個人都多 ${n} 歲。`, `兩個人一共多 ${2 * n} 歲。`],
      explain: `${s} + ${n} + ${n} = ${s + 2 * n} 歲。`,
      steps: ss('每人多：', `${n} 歲`, '兩個人：', `${s} + ${n} × 2 = ${s + 2 * n}`),
      end: `${s + 2 * n} 歲。`,
    });
  },
  (rng) => {
    const y = rng.int(4, 12), k = rng.int(3, 5), f = y * k, n = rng.int(2, y - 1), [p] = two(rng);
    return Q(rng, {
      text: `今年爺爺的年齡是${p}的 ${k} 倍，爺爺比${p}大 ${f - y} 歲。${p}今年幾歲？`,
      ans: y, traps: [y + 1, f, Math.floor((f - y) / k), y * 2], unit: ' 歲', max: 999,
      hints: [`${p} 1 份，爺爺 ${k} 份，差 ${k - 1} 份。`, `${k - 1} 份 = ${f - y} 歲。`],
      explain: `${f - y} ÷ ${k - 1} = ${y} 歲。${n ? '' : ''}`,
      steps: ss('差幾份：', `${k} − 1 = ${k - 1}`, '1 份：', `${f - y} ÷ ${k - 1} = ${y}`),
      end: `${p}今年 ${y} 歲。`,
    });
  },
]);

const logGuess = P('log-guess', '邏輯推理', '猜數字', 3, [
  (rng) => {
    for (;;) {
      const x = rng.int(100, 999), [h, t, o] = String(x).split('').map(Number);
      const c1 = h - t, s = h + t + o, even = o % 2 === 0;
      const good = range(100, 999).filter((y) => { const [a, b, c] = String(y).split('').map(Number); return a - b === c1 && a + b + c === s && (c % 2 === 0) === even && c > a; });
      if (good.length !== 1 || !(o > h) || c1 < 1) continue;
      return Q(rng, {
        text: `萊德想了一個三位數：百位比十位大 ${c1}；三個數字加起來是 ${s}；個位是${even ? '雙數' : '單數'}，而且比百位大。這個數是多少？`,
        ans: x, traps: [Number(`${t}${h}${o}`), Number(`${h}${t}${o}`) + 2, Number(`${o}${t}${h}`), x - 1], max: 999,
        hints: [`百位比十位大 ${c1}，先把可能的（百位、十位）列出來。`, '再用「加起來」和「個位比百位大」一個一個刪掉。'],
        explain: `只有 ${x} 符合：${h} − ${t} = ${c1}，${h} + ${t} + ${o} = ${s}，${o} 是${even ? '雙' : '單'}數且比 ${h} 大。`,
        steps: ss('百位 − 十位：', `${h} − ${t} = ${c1}`, '加起來：', `${h} + ${t} + ${o} = ${s}`, '個位：', `${o}，比 ${h} 大，是${even ? '雙' : '單'}數`),
        end: `是 ${x}。`,
      });
    }
  },
  (rng) => {
    for (;;) {
      const N = rng.int(20, 99), k1 = rng.pick([3, 4, 5, 6]), k2 = rng.pick([2, 3, 4, 5, 6, 7]);
      if (k1 === k2) continue;
      const r1 = N % k1, r2 = N % k2;
      const good = range(20, 60).filter((y) => y % k1 === r1 && y % k2 === r2);
      if (good.length !== 1 || N > 60) continue;
      return Q(rng, {
        text: `一盒糖果的個數在 20 到 60 之間。${k1} 個 ${k1} 個數，${r1 ? `剩 ${r1} 個` : '剛好數完'}；${k2} 個 ${k2} 個數，${r2 ? `剩 ${r2} 個` : '剛好數完'}。糖果有幾個？`,
        ans: N, traps: [N + k1, N - k1, N + k2, N + 1], unit: ' 個', max: 99,
        hints: [`先列出 ${k1} 個一數${r1 ? `剩 ${r1}` : '數完'} 的數。`, `再挑出 ${k2} 個一數也對的。`],
        explain: `${N} ÷ ${k1} = ${Math.floor(N / k1)} 餘 ${r1}，${N} ÷ ${k2} = ${Math.floor(N / k2)} 餘 ${r2}，只有 ${N}。`,
        steps: ss(`${k1} 個一數${r1 ? `剩 ${r1}` : '數完'}：`, range(20, 60).filter((y) => y % k1 === r1).join('、'), `${k2} 個一數也對的：`, `${N}`),
        end: `${N} 個。`,
      });
    }
  },
  (rng) => {
    for (;;) {
      const a = rng.int(1, 9), b = rng.int(0, 9), x = a * 10 + b, y = b * 10 + a;
      if (b === 0 || a <= b) continue;
      const d = x - y, s = a + b;
      const good = range(10, 99).filter((z) => { const p = Math.floor(z / 10), q = z % 10; return p + q === s && z - (q * 10 + p) === d; });
      if (good.length !== 1) continue;
      return Q(rng, {
        text: `一個兩位數，十位和個位加起來是 ${s}。把十位和個位對調，新的數比原來少 ${d}。原來的數是多少？`,
        ans: x, traps: [y, x + 9, x - 9, s * 10], max: 99,
        hints: [`十位加個位是 ${s}，先列出所有可能。`, '對調後少了，表示十位比個位大。'],
        explain: `${x} 對調是 ${y}，${x} − ${y} = ${d}。`,
        steps: ss(`加起來是 ${s} 的數：`, range(10, 99).filter((z) => Math.floor(z / 10) + (z % 10) === s).join('、'), '對調後少 ' + d + '：', `${x} − ${y} = ${d}`),
        end: `是 ${x}。`,
      });
    }
  },
]);

const logGames = P('log-games', '邏輯推理', '比賽要幾場', 2, [
  (rng) => {
    const n = rng.int(4, 9), ans = (n * (n - 1)) / 2;
    return Q(rng, {
      text: `${n} 隊比賽，每兩隊都要比一場（循環賽）。一共要比幾場？`,
      ans, traps: [n * (n - 1), n * 2, ans + 1, n - 1], unit: ' 場', max: 999,
      hints: [`每一隊都要和其他 ${n - 1} 隊比。`, `${n} × ${n - 1} 算到兩次（A 對 B、B 對 A 是同一場）。`],
      explain: `${n} × ${n - 1} ÷ 2 = ${ans} 場。`,
      steps: ss('每隊比：', `${n - 1} 場`, '每場算了兩次：', `${n} × ${n - 1} ÷ 2 = ${ans}`),
      end: `${ans} 場。`,
    });
  },
  (rng) => {
    const n = rng.pick([8, 16, 32, 12, 20, 24]);
    return Q(rng, {
      text: `${n} 個人比賽，每場兩個人比，輸的淘汰（沒有平手）。要比幾場才能選出冠軍？`,
      ans: n - 1, traps: [n / 2, n, (n * (n - 1)) / 2 > 999 ? n + 1 : (n * (n - 1)) / 2, n - 2], unit: ' 場', max: 999,
      hints: ['每一場淘汰幾個人？', `冠軍只有 1 個，要淘汰 ${n - 1} 個人。`],
      explain: `每場淘汰 1 人，要淘汰 ${n - 1} 人，所以 ${n - 1} 場。`,
      steps: ss('每場淘汰：', '1 人', '要淘汰：', `${n} − 1 = ${n - 1} 人`, '所以：', `${n - 1} 場`),
      end: `${n - 1} 場。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 8), g = (n * (n - 1)) / 2;
    return Q(rng, {
      text: `一些隊伍比循環賽（每兩隊比一場），一共比了 ${g} 場。有幾隊參加？`,
      ans: n, traps: [n + 1, n - 1, g, Math.floor(g / 2)], unit: ' 隊', max: 99,
      hints: ['試試看：4 隊比幾場？5 隊比幾場？', `隊數 × (隊數 − 1) ÷ 2 = ${g}。`],
      explain: `${n} × ${n - 1} ÷ 2 = ${g}，所以是 ${n} 隊。`,
      steps: range(3, n).map((k) => ({ say: k === 3 ? '一個一個試：' : '', eq: `${k} 隊：${(k * (k - 1)) / 2} 場 ${k === n ? '✓' : ''}` })),
      end: `${n} 隊。`,
    });
  },
]);


const log3 = (n) => { let k = 0, m = 1; while (m < n) { m *= 3; k++; } return k; };
const logCoin = P('log-coin', '邏輯推理', '找假金幣', 3, [
  (rng) => {
    const n = rng.pick([3, 9, 8, 6, 4]), ans = log3(n);
    return Q(rng, {
      text: `${n} 枚金幣裡有 1 枚假的，假的比較輕。用一台天平（沒有砝碼），最少秤幾次一定能找出假金幣？`,
      ans, traps: [ans + 1, Math.floor(n / 2), n - 1, ans + 2].filter((x) => x !== ans), unit: ' 次', max: 99,
      hints: ['把金幣分成 3 堆：天平兩邊各放一堆，第三堆放旁邊。', '秤一次就能知道假的在 3 堆中的哪一堆。'],
      explain: `每秤一次，範圍縮小成三分之一：${n} → ${Math.ceil(n / 3)}${ans > 1 ? ' → 1' : ''}，${ans} 次。`,
      steps: ss('分 3 堆秤：', '一樣重 → 在旁邊那堆；不一樣 → 在輕的那邊', '每次剩三分之一：', `${n} → ${Math.ceil(n / 3)}${ans > 1 ? ' → 1' : ''}`, '所以：', `${ans} 次`),
      end: `${ans} 次。`,
    });
  },
  (rng) => {
    const k = rng.int(1, 3), ans = 3 ** k;
    return Q(rng, {
      text: `有一堆金幣，其中 1 枚假的比較輕。用天平秤 ${k} 次一定能找出來，最多可以有幾枚金幣？`,
      ans, traps: [2 ** k, 3 * k, ans + 1, ans * 3], unit: ' 枚', max: 999,
      hints: ['秤 1 次最多能從 3 枚找出來。', '每多秤 1 次，可以多 3 倍。'],
      explain: `1 次 3 枚、2 次 9 枚、3 次 27 枚：${k} 次最多 ${ans} 枚。`,
      steps: range(1, k).map((i) => ({ say: i === 1 ? '每多秤一次 × 3：' : '', eq: `${i} 次：${3 ** i} 枚` })),
      end: `${ans} 枚。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 9), ans = 'A';
    const ws = ['A、B 一樣重', 'A、C 一樣重', '三堆都一樣重'];
    return Q(rng, {
      text: `9 枚金幣有 1 枚假的（比較輕），分成 A、B、C 三堆，每堆 3 枚。把 A 放左邊、B 放右邊，天平往右邊下沉。假的在哪一堆？${a ? '' : ''}`,
      ans: 'A 堆', wrongs: ['B 堆', 'C 堆', '不知道'],
      hints: ['往右邊下沉，表示哪一邊比較重？', '假的比較輕，會在輕的那一邊。'],
      explain: `右邊（B）比較重，左邊（A）比較輕，假的在 A 堆。${ans ? '' : ''}${ws ? '' : ''}`,
      steps: ss('右邊下沉：', 'B 比較重', '假的比較輕：', '在 A 堆'),
      end: '在 A 堆。',
    });
  },
]);

// ======================= 圖形與空間 =======================
const sqCount = (r, c) => sum(range(1, Math.min(r, c)).map((k) => (r - k + 1) * (c - k + 1)));
const geoSquare = P('geo-square', '圖形與空間', '數正方形', 3, [
  (rng) => {
    const n = rng.int(3, 5), ans = sqCount(n, n);
    return Q(rng, {
      text: `一個 ${n} × ${n} 的方格，裡面一共有幾個正方形（大大小小都要算）？`,
      visual: htab(Array.from({ length: n }, () => Array(n).fill(''))),
      ans, traps: [n * n, ans - 1, ans + n, sqCount(n, n) - n * n + 1], unit: ' 個', max: 999,
      hints: ['分大小來數：1 × 1、2 × 2、3 × 3……', `1 × 1 的有 ${n * n} 個。`],
      explain: `${range(1, n).map((k) => `${k}×${k}：${(n - k + 1) ** 2}`).join('、')}，一共 ${ans} 個。`,
      steps: range(1, n).map((k) => ({ say: k === 1 ? '分大小數：' : '', eq: `${k} × ${k}：${n - k + 1} × ${n - k + 1} = ${(n - k + 1) ** 2}` })).concat(ss('加起來：', `${ans}`)),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const r = rng.int(2, 3), c = rng.int(r + 1, 5), ans = sqCount(r, c);
    return Q(rng, {
      text: `一個 ${r} × ${c} 的長方形方格，裡面一共有幾個正方形？`,
      visual: htab(Array.from({ length: r }, () => Array(c).fill(''))),
      ans, traps: [r * c, ans + 1, ans - 1, ans + r], unit: ' 個', max: 999,
      hints: ['分大小來數。', `最大的正方形是 ${r} × ${r}。`],
      explain: `${range(1, r).map((k) => `${k}×${k}：${(r - k + 1) * (c - k + 1)}`).join('、')}，一共 ${ans} 個。`,
      steps: range(1, r).map((k) => ({ say: k === 1 ? '分大小數：' : '', eq: `${k} × ${k}：${r - k + 1} × ${c - k + 1} = ${(r - k + 1) * (c - k + 1)}` })).concat(ss('加起來：', `${ans}`)),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 6), k = rng.int(2, n - 1), ans = (n - k + 1) ** 2;
    return Q(rng, {
      text: `一個 ${n} × ${n} 的方格裡，${k} × ${k} 大小的正方形有幾個？`,
      visual: htab(Array.from({ length: n }, () => Array(n).fill(''))),
      ans, traps: [(n - k) ** 2, n * n, ans + 1, (n - k + 1) * 2], unit: ' 個', max: 999,
      hints: [`${k} × ${k} 的正方形，左上角可以放在哪裡？`, `橫的有 ${n - k + 1} 種位置，直的也是 ${n - k + 1} 種。`],
      explain: `${n - k + 1} × ${n - k + 1} = ${ans} 個。`,
      steps: ss('橫的位置：', `${n} − ${k} + 1 = ${n - k + 1}`, '直的位置：', `${n - k + 1}`, '一共：', `${n - k + 1} × ${n - k + 1} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
]);

const geoTri = P('geo-tri', '圖形與空間', '數三角形和角', 3, [
  (rng) => {
    const n = rng.int(3, 7), ans = (n * (n - 1)) / 2;
    return Q(rng, {
      text: `從三角形的頂點畫線到底邊，把它分成 ${n - 1} 個小三角形（底邊上一共有 ${n} 個點）。圖中一共有幾個三角形？`,
      ans, traps: [n - 1, n, ans + 1, n * (n - 1)], unit: ' 個', max: 999,
      hints: ['每個三角形都由底邊上的兩個點決定。', `底邊上 ${n} 個點，選 2 個。`],
      explain: `${n} 個點選 2 個：${n} × ${n - 1} ÷ 2 = ${ans} 個。`,
      steps: ss('底邊上選兩點：', `${n} 個點`, '幾種選法：', `${range(1, n - 1).reverse().join(' + ')} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 7), ans = (n * (n - 1)) / 2;
    return Q(rng, {
      text: `從同一個點畫出 ${n} 條射線（都在同一邊，不重疊）。圖中一共有幾個角（小於平角的）？`,
      ans, traps: [n - 1, n, ans + 1, n * (n - 1)], unit: ' 個', max: 999,
      hints: ['每兩條射線就夾出一個角。', `${n} 條射線選 2 條。`],
      explain: `${range(1, n - 1).reverse().join(' + ')} = ${ans} 個。`,
      steps: ss('每兩條射線一個角：', `${n} 條選 2 條`, '數一數：', `${range(1, n - 1).reverse().join(' + ')} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 8), ans = (n * (n - 1)) / 2;
    return Q(rng, {
      text: `一條直線上有 ${n} 個點。這些點一共可以組成幾條線段？`,
      ans, traps: [n - 1, n, ans + 1, n * (n - 1)], unit: ' 條', max: 999,
      hints: ['每兩個點連成一條線段。', `從最左邊的點出發，可以連 ${n - 1} 條。`],
      explain: `${range(1, n - 1).reverse().join(' + ')} = ${ans} 條。`,
      steps: ss('從左邊一個一個點出發：', range(1, n - 1).reverse().join('、'), '加起來：', `${ans}`),
      end: `${ans} 條。`,
    });
  },
]);

const geoPerim = P('geo-perim', '圖形與空間', '周長', 3, [
  (rng) => {
    const a = rng.int(3, 9), n = rng.int(3, 6), ans = 2 * (a * n + a);
    return Q(rng, {
      text: `${n} 個邊長 ${a} 公分的正方形排成一排，拼成一個長方形。這個長方形的周長是幾公分？`,
      ans, traps: [4 * a * n, ans + 2 * a, a * n * 2, ans - a], unit: ' 公分', max: 999,
      hints: [`長方形的長是 ${a} × ${n}，寬是 ${a}。`, '周長 = (長 + 寬) × 2。'],
      explain: `長 ${a * n}、寬 ${a}，(${a * n} + ${a}) × 2 = ${ans} 公分。`,
      steps: ss('長：', `${a} × ${n} = ${a * n}`, '寬：', `${a}`, '周長：', `(${a * n} + ${a}) × 2 = ${ans}`),
      end: `${ans} 公分。`,
    });
  },
  (rng) => {
    const L = rng.int(8, 20), W = rng.int(5, L - 1), c = rng.int(1, Math.min(W, L) - 2), ans = 2 * (L + W);
    return Q(rng, {
      text: `一張長 ${L} 公分、寬 ${W} 公分的長方形紙，從一個角剪掉一個邊長 ${c} 公分的正方形。剩下的圖形周長是幾公分？`,
      ans, traps: [ans - 2 * c, ans - c, ans + 2 * c, ans - 4 * c], unit: ' 公分', max: 999,
      hints: ['剪掉角以後，少了兩條邊，但也多了兩條邊。', '把凹進去的邊「推出去」，就變回原來的長方形。'],
      explain: `周長不變：(${L} + ${W}) × 2 = ${ans} 公分。`,
      steps: ss('凹進去的邊推出去：', '和原來長方形一樣', '周長：', `(${L} + ${W}) × 2 = ${ans}`),
      end: `${ans} 公分。`,
    });
  },
  (rng) => {
    const s = rng.int(2, 6), k = rng.int(3, 5), ans = 4 * s * k;
    return Q(rng, {
      text: `用邊長 ${s} 公分的小正方形，排成一個階梯形（第 1 層 1 個、第 2 層 2 個……共 ${k} 層，靠左對齊）。這個階梯形的周長是幾公分？`,
      ans, traps: [ans - 2 * s, 2 * s * k, ans + 2 * s, s * sum(range(1, k))], unit: ' 公分', max: 999,
      hints: ['階梯的每一個台階，往上和往右推一推。', `推完會變成一個邊長 ${s * k} 公分的大正方形。`],
      explain: `推成大正方形：${s * k} × 4 = ${ans} 公分。`,
      steps: ss('台階推出去：', `邊長 ${s} × ${k} = ${s * k} 的正方形`, '周長：', `${s * k} × 4 = ${ans}`),
      end: `${ans} 公分。`,
    });
  },
]);

const geoCube = P('geo-cube', '圖形與空間', '堆積木', 3, [
  (rng) => {
    const k = rng.int(3, 7), ans = sum(range(1, k));
    return Q(rng, {
      text: `用正方體積木堆一個階梯：第 1 階 1 個，第 2 階 2 個高……一共 ${k} 階（只有一排）。一共用了幾個積木？`,
      ans, traps: [k * k, ans + k, ans - 1, 2 * k], unit: ' 個', max: 999,
      hints: ['每一階有幾個積木？', `1 + 2 + …… + ${k}。`],
      explain: `${range(1, k).join(' + ')} = ${ans} 個。`,
      steps: ss('每一階：', range(1, k).join('、'), '加起來：', `${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 5), ans = sum(range(1, k).map((i) => i * i));
    return Q(rng, {
      text: `用積木堆一座金字塔：最上層 1 個（1 × 1），第二層 2 × 2 個，第三層 3 × 3 個……一共 ${k} 層。一共用了幾個積木？`,
      ans, traps: [k * k, sum(range(1, k)), ans + 1, ans - k], unit: ' 個', max: 999,
      hints: ['每一層是幾乘幾？', `最下面一層是 ${k} × ${k}。`],
      explain: `${range(1, k).map((i) => i * i).join(' + ')} = ${ans} 個。`,
      steps: range(1, k).map((i) => ({ say: i === 1 ? '一層一層算：' : '', eq: `第 ${i} 層：${i} × ${i} = ${i * i}` })).concat(ss('加起來：', `${ans}`)),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 4), b = rng.int(2, 4), c = rng.int(2, 4), ans = a * b * c;
    return Q(rng, {
      text: `用小正方體堆一個長方體：每層排成 ${a} 排、每排 ${b} 個，一共疊 ${c} 層。用了幾個小正方體？`,
      ans, traps: [a * b + c, a + b + c, ans + a * b, a * b], unit: ' 個', max: 999,
      hints: ['先算一層有幾個。', `一層 ${a} × ${b} = ${a * b} 個。`],
      explain: `${a} × ${b} × ${c} = ${ans} 個。`,
      steps: ss('一層：', `${a} × ${b} = ${a * b}`, `${c} 層：`, `${a * b} × ${c} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
]);

const geoPaint = P('geo-paint', '圖形與空間', '塗色的大方塊', 3, [
  (rng) => {
    const n = rng.int(3, 5);
    const ask = rng.pick([['三面', 8], ['兩面', 12 * (n - 2)], ['一面', 6 * (n - 2) ** 2], ['沒有一面', (n - 2) ** 3]]);
    return Q(rng, {
      text: `把一個大正方體的外面全部塗上紅色，再切成 ${n} × ${n} × ${n} 個小正方體。${ask[0]}塗到紅色的小正方體有幾個？`,
      ans: ask[1], traps: [8, 12 * (n - 2), 6 * (n - 2) ** 2, (n - 2) ** 3, ask[1] + 1].filter((x) => x !== ask[1]), unit: ' 個', max: 999,
      hints: ['三面：在角上；兩面：在邊上（不含角）；一面：在面中間；沒塗到：在裡面。', `大正方體有 8 個角、12 條邊、6 個面。`],
      explain: `三面 8 個、兩面 12 × ${n - 2} = ${12 * (n - 2)} 個、一面 6 × ${(n - 2) ** 2} = ${6 * (n - 2) ** 2} 個、沒塗 ${(n - 2) ** 3} 個。`,
      steps: ss('角上（三面）：', '8', '邊上（兩面）：', `12 × ${n - 2} = ${12 * (n - 2)}`, '面中間（一面）：', `6 × ${n - 2} × ${n - 2} = ${6 * (n - 2) ** 2}`, '裡面（沒塗）：', `${n - 2} × ${n - 2} × ${n - 2} = ${(n - 2) ** 3}`),
      end: `${ask[0]}塗色的有 ${ask[1]} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 5);
    return Q(rng, {
      text: `一個大正方體切成 ${n} × ${n} × ${n} 個小正方體。最外面一層的小正方體一共有幾個？`,
      ans: n ** 3 - (n - 2) ** 3, traps: [6 * n * n, n ** 3, n ** 3 - (n - 2) ** 3 + 8, 6 * (n - 2) ** 2], unit: ' 個', max: 999,
      hints: ['全部有幾個？裡面看不到的有幾個？', `裡面是 ${n - 2} × ${n - 2} × ${n - 2}。`],
      explain: `${n ** 3} − ${(n - 2) ** 3} = ${n ** 3 - (n - 2) ** 3} 個。`,
      steps: ss('全部：', `${n} × ${n} × ${n} = ${n ** 3}`, '裡面：', `${n - 2} × ${n - 2} × ${n - 2} = ${(n - 2) ** 3}`, '外面一層：', `${n ** 3} − ${(n - 2) ** 3} = ${n ** 3 - (n - 2) ** 3}`),
      end: `${n ** 3 - (n - 2) ** 3} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 6);
    return Q(rng, {
      text: `一個大正方體塗色後切成 ${n} × ${n} × ${n} 個小正方體，剛好兩面塗色的小正方體有幾個？`,
      ans: 12 * (n - 2), traps: [12 * n, 8, 12 * (n - 1), 6 * (n - 2)], unit: ' 個', max: 999,
      hints: ['兩面塗色的在大正方體的邊上，但不是角。', `每條邊扣掉兩個角，剩 ${n - 2} 個；正方體有 12 條邊。`],
      explain: `12 × ${n - 2} = ${12 * (n - 2)} 個。`,
      steps: ss('每條邊：', `${n} − 2 = ${n - 2}`, '12 條邊：', `12 × ${n - 2} = ${12 * (n - 2)}`),
      end: `${12 * (n - 2)} 個。`,
    });
  },
]);

const geoFold = P('geo-fold', '圖形與空間', '對折剪洞', 3, [
  (rng) => {
    const k = rng.int(1, 4), h = rng.int(1, 3), ans = h * 2 ** k;
    return Q(rng, {
      text: `把一張紙對折 ${k} 次，在折好的紙上剪 ${h} 個洞（不剪到邊）。打開以後一共有幾個洞？`,
      ans, traps: [h * 2 * k, h + k, ans / 2 || ans + 2, ans * 2], unit: ' 個', max: 999,
      hints: ['對折一次，紙變 2 層；再對折，變 4 層……', `${k} 次以後有 ${2 ** k} 層。`],
      explain: `${2 ** k} 層，每個洞穿過每一層：${h} × ${2 ** k} = ${ans} 個。`,
      steps: ss('紙的層數：', range(1, k).map((i) => 2 ** i).join(' → '), '洞數：', `${h} × ${2 ** k} = ${ans}`),
      end: `${ans} 個洞。`,
    });
  },
  (rng) => {
    const k = rng.int(1, 5), ans = 2 ** k - 1;
    return Q(rng, {
      text: `把一張長紙條對折 ${k} 次（每次都同方向對折）。打開以後，紙上有幾條折痕？`,
      ans, traps: [2 ** k, k, 2 * k, ans - 1 || 3], unit: ' 條', max: 999,
      hints: ['對折 1 次有 1 條，2 次有 3 條，3 次有幾條？', `折完分成 ${2 ** k} 段。`],
      explain: `分成 ${2 ** k} 段，折痕比段數少 1：${ans} 條。`,
      steps: ss('段數：', range(1, k).map((i) => 2 ** i).join(' → '), '折痕 = 段數 − 1：', `${2 ** k} − 1 = ${ans}`),
      end: `${ans} 條。`,
    });
  },
  (rng) => {
    const k = rng.int(1, 3), ans = 2 ** k + 1;
    return Q(rng, {
      text: `把一條繩子對折 ${k} 次，再從正中間剪一刀。繩子會變成幾段？`,
      ans, traps: [2 ** k, 2 ** (k + 1), ans + 1, 2 * k + 1 === ans ? ans + 2 : 2 * k + 1], unit: ' 段', max: 999,
      hints: [`對折 ${k} 次後有 ${2 ** k} 股。`, '一刀剪斷每一股，剪出 2 ** k 個切口，段數 = 切口數 + 1。'.replace('2 ** k', `${2 ** k}`)],
      explain: `一刀剪出 ${2 ** k} 個切口，段數是 ${2 ** k} + 1 = ${ans}。`,
      steps: ss('股數：', `${2 ** k}`, '切口數：', `${2 ** k}`, '段數：', `${2 ** k} + 1 = ${ans}`),
      end: `${ans} 段。`,
    });
  },
]);

const geoCircle = P('geo-circle', '圖形與空間', '圓的排列', 2, [
  (rng) => {
    const r = rng.int(2, 9), n = rng.int(3, 8), ans = 2 * r * n;
    return Q(rng, {
      text: `${n} 個半徑 ${r} 公分的圓，一個挨著一個排成一直排（剛好碰到）。這一排從頭到尾有多長？`,
      ans, traps: [r * n, ans + 2 * r, 4 * r * n, ans - r], unit: ' 公分', max: 999,
      hints: ['直徑是半徑的幾倍？', `直徑 ${2 * r} 公分，${n} 個直徑。`],
      explain: `直徑 ${2 * r}，${2 * r} × ${n} = ${ans} 公分。`,
      steps: ss('直徑：', `${r} × 2 = ${2 * r}`, `${n} 個：`, `${2 * r} × ${n} = ${ans}`),
      end: `${ans} 公分。`,
    });
  },
  (rng) => {
    const L = rng.int(4, 10) * 6, W = rng.int(2, 4) * 6, d = 6, ans = (L / d) * (W / d);
    return Q(rng, {
      text: `在長 ${L} 公分、寬 ${W} 公分的長方形紙上，畫半徑 3 公分的圓，圓和圓不能重疊。像排方格一樣排，最多可以畫幾個？`,
      ans, traps: [L / 3 * W / 3, ans + 1, (L / d) + (W / d), ans * 2], unit: ' 個', max: 999,
      hints: ['每個圓佔一個 6 × 6 的正方形。', `橫的可以排 ${L} ÷ 6 = ${L / 6} 個，直的 ${W / 6} 個。`],
      explain: `${L / 6} × ${W / 6} = ${ans} 個。`,
      steps: ss('直徑：', '3 × 2 = 6', '橫排：', `${L} ÷ 6 = ${L / 6}`, '直排：', `${W} ÷ 6 = ${W / 6}`, '一共：', `${L / 6} × ${W / 6} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const d = rng.int(4, 12) * 2, L = rng.int(3, 8);
    return Q(rng, {
      text: `一個正方形盒子剛好可以裝 ${L} × ${L} 個直徑 ${d} 公分的圓形餅乾（排成方陣，剛好塞滿）。盒子的邊長是幾公分？`,
      ans: d * L, traps: [(d / 2) * L, d * L + d, d * L * 4, d + L], unit: ' 公分', max: 999,
      hints: [`一邊排了 ${L} 片。`, `每片佔 ${d} 公分。`],
      explain: `${d} × ${L} = ${d * L} 公分。`,
      steps: ss('一邊：', `${L} 片`, '邊長：', `${d} × ${L} = ${d * L}`),
      end: `${d * L} 公分。`,
    });
  },
]);

const C = (n, k) => (k === 0 ? 1 : (C(n, k - 1) * (n - k + 1)) / k);
const geoPath = P('geo-path', '圖形與空間', '最短的路', 3, [
  (rng) => {
    const r = rng.int(2, 3), c = rng.int(2, 4), ans = C(r + c, r);
    const cells = Array.from({ length: r + 1 }, (_, i) => Array.from({ length: c + 1 }, (_, j) => C(i + j, i)));
    return Q(rng, {
      text: `路馬要從左上角走到右下角，只能往右或往下沿著格線走（街道是 ${r} × ${c} 的方格）。一共有幾種最短的走法？`,
      visual: htab(Array.from({ length: r }, () => Array(c).fill(''))),
      ans, traps: [r * c, r + c, ans + 1, ans - 1], unit: ' 種', max: 999,
      hints: ['在每個路口寫上「走到這裡有幾種走法」。', '每個路口 = 上面的數 + 左邊的數。'],
      explain: `用加法一格一格算，右下角是 ${ans}。`,
      fig: htab(cells, [[r, c]]),
      steps: ss('最上面一排、最左邊一排：', '都是 1', '其他路口：', '上面 + 左邊', '右下角：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(2, 4), m = rng.int(2, 4), ans = n * m, [p] = two(rng);
    return Q(rng, {
      text: `${p}從家到公園有 ${n} 條路，從公園到學校有 ${m} 條路。${p}從家經過公園到學校，有幾種走法？`,
      ans, traps: [n + m, ans + 1, n * m * 2, ans - 1], unit: ' 種', max: 999,
      hints: ['第一段每一條路，都可以接第二段的任何一條。', `${n} 個 ${m}。`],
      explain: `${n} × ${m} = ${ans} 種。`,
      steps: ss('家→公園：', `${n} 條`, '公園→學校：', `${m} 條`, '搭配：', `${n} × ${m} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(2, 4), m = rng.int(2, 4), k = rng.int(1, 3), ans = n * m + k;
    return Q(rng, {
      text: `從冒險灣到山頂：可以先到森林再上山（到森林 ${n} 條路，森林到山頂 ${m} 條路），也可以走 ${k} 條直接上山的路。一共有幾種走法？`,
      ans, traps: [n + m + k, n * m * k, n * m, ans + 1], unit: ' 種', max: 999,
      hints: ['分成「經過森林」和「直接上山」兩類。', `經過森林：${n} × ${m}。`],
      explain: `${n} × ${m} + ${k} = ${ans} 種。`,
      steps: ss('經過森林：', `${n} × ${m} = ${n * m}`, '直接上山：', `${k}`, '加起來：', `${n * m} + ${k} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

const geoCut = P('geo-cut', '圖形與空間', '切蛋糕', 3, [
  (rng) => {
    const n = rng.int(2, 6), ans = 1 + (n * (n + 1)) / 2;
    return Q(rng, {
      text: `一個圓形大餅，切 ${n} 刀（都是直直的一刀切到底）。最多可以切成幾塊？`,
      ans, traps: [2 * n, n + 1, 2 ** n === ans ? ans + 1 : 2 ** n, ans - 1], unit: ' 塊', max: 999,
      hints: ['切 1 刀 2 塊、2 刀 4 塊、3 刀 7 塊……', '第 k 刀和前面每一刀都交叉，最多多出 k 塊。'],
      explain: `1 + 1 + 2 + …… + ${n} = ${ans} 塊。`,
      steps: range(1, n).map((k) => ({ say: k === 1 ? '每切一刀多出：' : '', eq: `第 ${k} 刀：+${k} → ${1 + (k * (k + 1)) / 2} 塊` })),
      end: `最多 ${ans} 塊。`,
    });
  },
  (rng) => {
    const a = rng.int(1, 4), b = rng.int(1, 4), c = rng.int(1, 3), ans = (a + 1) * (b + 1) * (c + 1);
    return Q(rng, {
      text: `一塊長方體蛋糕，直著切 ${a} 刀、橫著切 ${b} 刀、平平的再切 ${c} 刀（刀和刀互相平行或垂直）。一共切成幾塊？`,
      ans, traps: [a + b + c + 1, a * b * c, ans + 1, (a + 1) * (b + 1) + c], unit: ' 塊', max: 999,
      hints: ['每個方向切 k 刀，就分成 k + 1 份。', `${a + 1} × ${b + 1} × ${c + 1}。`],
      explain: `${a + 1} × ${b + 1} × ${c + 1} = ${ans} 塊。`,
      steps: ss('三個方向各分成：', `${a + 1}、${b + 1}、${c + 1} 份`, '相乘：', `${a + 1} × ${b + 1} × ${c + 1} = ${ans}`),
      end: `${ans} 塊。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 12), t = rng.int(2, 5), ans = (n - 1) * t;
    return Q(rng, {
      text: `把一根木頭鋸成 ${n} 段，每鋸一次要 ${t} 分鐘。一共要幾分鐘？`,
      ans, traps: [n * t, ans + t, (n + 1) * t, n + t], unit: ' 分鐘', max: 999,
      hints: [`鋸成 ${n} 段要鋸幾次？`, `鋸 1 次變 2 段，次數 = 段數 − 1。`],
      explain: `鋸 ${n - 1} 次，${n - 1} × ${t} = ${ans} 分鐘。`,
      steps: ss('鋸幾次：', `${n} − 1 = ${n - 1}`, '時間：', `${n - 1} × ${t} = ${ans}`),
      end: `${ans} 分鐘。`,
    });
  },
]);

const geoMirror = P('geo-mirror', '圖形與空間', '鏡子裡的時鐘', 3, [
  (rng) => {
    const h = rng.int(1, 11), m = rng.pick([0, 15, 30, 45, 10, 20, 40, 50]);
    let t = 12 * 60 - (h * 60 + m); t = ((t % 720) + 720) % 720;
    const H = Math.floor(t / 60) || 12, M = t % 60;
    const lab = (a, b) => `${a} 時${b ? ` ${b} 分` : ''}`;
    return Q(rng, {
      text: `天天從鏡子裡看到牆上的時鐘（指針左右相反），看起來像是 ${lab(H, M)}。真正的時間是幾點？`,
      visual: clockFace(H, M),
      ans: lab(h, m), wrongs: [lab(H, M), lab(h % 12 + 1, m), lab(h, (m + 30) % 60), lab((h + 6) % 12 || 12, m)],
      hints: ['鏡子裡的時間 + 真正的時間 = 12 時。', `12 時 − ${lab(H, M)}。`],
      explain: `12 時 − ${lab(H, M)} = ${lab(h, m)}。`,
      steps: ss('鏡子時間 + 真時間：', '= 12 時', '算算看：', `12 時 − ${lab(H, M)} = ${lab(h, m)}`),
      end: `是 ${lab(h, m)}。`,
    });
  },
  (rng) => {
    const pick = rng.pick([['0', true], ['8', true], ['1', true], ['3', false], ['2', false], ['5', false], ['4', false], ['7', false], ['6', false], ['9', false]]);
    const nums = ['808', '181', '101', '880', '818', '108'];
    const good = rng.pick(nums), bad = rng.sample(['123', '357', '246', '629', '734'], 3);
    return Q(rng, {
      text: `把數字寫在紙上，拿到鏡子前「上下顛倒」來看（把紙上下翻轉），哪一個數看起來還是一模一樣？（數字像電子鐘那樣寫）${pick[1] ? '' : ''}`,
      ans: good, wrongs: bad,
      hints: ['0、1、8 上下翻轉後還是自己。', '2、3、4、5、6、7、9 上下翻轉就變了。'],
      explain: `${good} 只用了 0、1、8，上下翻還是 ${good}。`,
      steps: ss('上下翻不變的數字：', '0、1、8', '只用這些數字的：', good),
      end: `是 ${good}。`,
    });
  },
  (rng) => {
    const letters = [['A', '左右'], ['M', '左右'], ['T', '左右'], ['B', '上下'], ['C', '上下'], ['E', '上下'], ['H', '兩個都'], ['X', '兩個都'], ['F', '都不'], ['G', '都不'], ['R', '都不']];
    const [L, ans] = rng.pick(letters);
    return Q(rng, {
      text: `英文字母 ${L} 是哪一種對稱？`,
      visual: `<div class="big-num">${L}</div>`,
      ans: `${ans}對稱`.replace('兩個都對稱', '左右、上下都對稱').replace('都不對稱', '都不對稱'), wrongs: ['左右對稱', '上下對稱', '左右、上下都對稱', '都不對稱'],
      hints: ['在中間畫一條直線對折看看。', '再畫一條橫線對折看看。'],
      explain: `${L}：${ans === '都不' ? '左右、上下都不對稱' : ans === '兩個都' ? '左右、上下都對稱' : `只有${ans}對稱`}。`,
      steps: ss('直線對折：', `${['左右', '兩個都'].includes(ans) ? '會' : '不會'}疊在一起`, '橫線對折：', `${['上下', '兩個都'].includes(ans) ? '會' : '不會'}疊在一起`),
      end: `${ans === '都不' ? '都不對稱' : ans === '兩個都' ? '左右、上下都對稱' : `${ans}對稱`}。`,
    });
  },
]);

// ======================= 有系統的數 =======================
const cntHand = P('cnt-hand', '有系統的數', '握手和寫卡片', 2, [
  (rng) => {
    const n = rng.int(5, 12), ans = (n * (n - 1)) / 2;
    return Q(rng, {
      text: `${n} 個小朋友見面，每兩個人都握一次手。一共握幾次手？`,
      ans, traps: [n * (n - 1), n * 2, ans + n, n - 1], unit: ' 次', max: 999,
      hints: [`每個人和其他 ${n - 1} 人握手。`, '兩個人握一次手，不要算兩次。'],
      explain: `${n} × ${n - 1} ÷ 2 = ${ans} 次。`,
      steps: ss('每人握：', `${n - 1} 次`, '除以 2：', `${n} × ${n - 1} ÷ 2 = ${ans}`),
      end: `${ans} 次。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 10), ans = n * (n - 1);
    return Q(rng, {
      text: `${n} 個好朋友，每個人都寄一張卡片給其他每一個人。一共寄出幾張卡片？`,
      ans, traps: [ans / 2, n * n, ans + n, n - 1], unit: ' 張', max: 999,
      hints: [`每個人寄給 ${n - 1} 個人。`, '我寄給你、你寄給我，是兩張不同的卡片。'],
      explain: `${n} × ${n - 1} = ${ans} 張。`,
      steps: ss('每人寄：', `${n - 1} 張`, `${n} 人：`, `${n} × ${n - 1} = ${ans}`),
      end: `${ans} 張。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 12), g = (n * (n - 1)) / 2;
    return Q(rng, {
      text: `派對上每兩個人都握一次手，一共握了 ${g} 次。派對上有幾個人？`,
      ans: n, traps: [n + 1, n - 1, Math.floor(g / 2), g], unit: ' 人', max: 999,
      hints: ['試試看：5 人握幾次？6 人呢？', '人數 × (人數 − 1) ÷ 2。'],
      explain: `${n} × ${n - 1} ÷ 2 = ${g}，所以 ${n} 人。`,
      steps: range(Math.max(3, n - 3), n).map((k) => ({ say: k === Math.max(3, n - 3) ? '試試看：' : '', eq: `${k} 人：${(k * (k - 1)) / 2} 次 ${k === n ? '✓' : ''}` })),
      end: `${n} 人。`,
    });
  },
]);

const cntCards = P('cnt-cards', '有系統的數', '數字卡排數', 3, [
  (rng) => {
    const ds = rng.sample(range(1, 9), 4).sort((a, b) => a - b), ans = 24;
    const big = [...ds].sort((a, b) => b - a).slice(0, 3).join(''), small = ds.slice(0, 3).join('');
    const ask = rng.pick([['最大', +big], ['最小', +small], ['最大和最小相差', +big - +small]]);
    return Q(rng, {
      text: `用 ${ds.join('、')} 四張數字卡，選 3 張排成三位數。排出來的${ask[0]}${ask[0].includes('相差') ? '多少' : '的數是多少'}？`,
      ans: ask[1], traps: [ask[1] + 9, ask[1] - 9, ask[1] + 90, ask[1] - 90], max: 9999,
      hints: ['最大：大的數字放前面。', '最小：小的數字放前面。'],
      explain: `最大 ${big}，最小 ${small}${ask[0].includes('相差') ? `，相差 ${+big - +small}` : ''}。${ans ? '' : ''}`,
      steps: ss('最大：', big, '最小：', small, ...(ask[0].includes('相差') ? ['相差：', `${big} − ${small} = ${+big - +small}`] : [])),
      end: `答案是 ${ask[1]}。`,
    });
  },
  (rng) => {
    const ds = [0, ...rng.sample(range(1, 9), 2)], ans = 4;
    return Q(rng, {
      text: `用 ${ds.join('、')} 三張數字卡排三位數（三張都用，0 不能放百位）。可以排出幾個三位數？`,
      ans, traps: [6, 3, 5, 2], unit: ' 個', max: 99,
      hints: ['百位不能是 0，只有 2 種。', '百位決定後，另外兩張可以換位置。'],
      explain: `百位 2 種 × 剩下兩張排 2 種 = 4 個。`,
      steps: ss('百位：', `${ds[1]} 或 ${ds[2]}`, '列出來：', perms(ds).filter((p) => p[0]).map((p) => p.join('')).join('、')),
      end: '4 個。',
    });
  },
  (rng) => {
    const ds = rng.sample(range(1, 9), 3), list = perms(ds).map((p) => +p.join('')), ans = sum(list);
    return Q(rng, {
      text: `用 ${ds.join('、')} 三張卡排出所有的三位數（三張都用），把它們全部加起來是多少？`,
      ans, traps: [ans - 111, ans + 111, sum(ds) * 111, ans + 1], max: 99999,
      hints: ['一共 6 個數，每張卡在百位、十位、個位各出現 2 次。', `所以和 = (${ds.join(' + ')}) × 222。`],
      explain: `(${ds.join(' + ')}) × 222 = ${sum(ds)} × 222 = ${ans}。`,
      steps: ss('6 個數：', list.join('、'), '每個數字在每一位出現 2 次：', `${sum(ds)} × 222 = ${ans}`),
      end: `${ans}。`,
    });
  },
]);

const cntOutfit = P('cnt-outfit', '有系統的數', '搭配', 2, [
  (rng) => {
    const a = rng.int(2, 5), b = rng.int(2, 4), c = rng.int(2, 3), ans = a * b * c;
    return Q(rng, {
      text: `毛毛有 ${a} 件上衣、${b} 條褲子、${c} 雙鞋子。每次各選一樣穿，一共有幾種穿法？`,
      ans, traps: [a + b + c, a * b, ans + 1, a * b + c], unit: ' 種', max: 999,
      hints: ['先算上衣和褲子的搭配。', `${a} × ${b} = ${a * b}，每一種再配 ${c} 雙鞋。`],
      explain: `${a} × ${b} × ${c} = ${ans} 種。`,
      steps: ss('上衣 × 褲子：', `${a} × ${b} = ${a * b}`, '再配鞋子：', `${a * b} × ${c} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const a = rng.int(3, 6), b = rng.int(2, 5), ans = a * b + a + b;
    return Q(rng, {
      text: `早餐店有 ${a} 種三明治、${b} 種飲料。萊德可以只買一種三明治、只買一種飲料，或是各買一種。一共有幾種買法？`,
      ans, traps: [a * b, a + b, ans + 1, a * b + 1], unit: ' 種', max: 999,
      hints: ['分三類來算。', `只買三明治 ${a} 種、只買飲料 ${b} 種、兩樣都買 ${a} × ${b} 種。`],
      explain: `${a} + ${b} + ${a * b} = ${ans} 種。`,
      steps: ss('只買三明治：', `${a}`, '只買飲料：', `${b}`, '都買：', `${a} × ${b} = ${a * b}`, '加起來：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 6), b = rng.int(2, 4), tot = n * b;
    return Q(rng, {
      text: `冰淇淋店的甜筒有 ${b} 種口味的餅乾杯可以選，配上一球冰淇淋，一共有 ${tot} 種組合。冰淇淋有幾種口味？`,
      ans: n, traps: [tot - b, n + 1, tot, n - 1], unit: ' 種', max: 999,
      hints: ['組合數 = 餅乾杯 × 冰淇淋。', `${b} × ？ = ${tot}。`],
      explain: `${tot} ÷ ${b} = ${n} 種。`,
      steps: ss('組合數：', `${b} × ？ = ${tot}`, '所以：', `${tot} ÷ ${b} = ${n}`),
      end: `${n} 種。`,
    });
  },
]);

const digitsUsed = (N) => sum(range(1, N).map((x) => String(x).length));
const cntPages = P('cnt-pages', '有系統的數', '頁碼', 3, [
  (rng) => {
    const N = rng.int(30, 150), ans = digitsUsed(N);
    return Q(rng, {
      text: `一本書從第 1 頁到第 ${N} 頁。印頁碼一共要用幾個數字？（例如 12 用了 2 個數字）`,
      ans, traps: [N, 2 * N, ans + 9, ans - 9], unit: ' 個', max: 9999,
      hints: ['分成一位數、兩位數、三位數的頁碼。', '1～9 頁：9 個數字；10～99 頁：90 頁 × 2。'],
      explain: N < 100 ? `9 + (${N} − 9) × 2 = ${ans} 個。` : `9 + 180 + (${N} − 99) × 3 = ${ans} 個。`,
      steps: N < 100 ? ss('1～9 頁：', '9', `10～${N} 頁：`, `${N - 9} × 2 = ${2 * (N - 9)}`, '一共：', `${ans}`) : ss('1～9 頁：', '9', '10～99 頁：', '90 × 2 = 180', `100～${N} 頁：`, `${N - 99} × 3 = ${3 * (N - 99)}`, '一共：', `${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const N = rng.int(30, 99), u = digitsUsed(N);
    return Q(rng, {
      text: `一本書印頁碼一共用了 ${u} 個數字（從第 1 頁開始）。這本書有幾頁？`,
      ans: N, traps: [Math.floor(u / 2), N + 1, N - 1, u - 9], unit: ' 頁', max: 999,
      hints: ['1～9 頁用了 9 個數字。', `剩下 ${u - 9} 個數字，每頁 2 個。`],
      explain: `(${u} − 9) ÷ 2 = ${N - 9}，9 + ${N - 9} = ${N} 頁。`,
      steps: ss('扣掉一位數頁碼：', `${u} − 9 = ${u - 9}`, '兩位數頁有幾頁：', `${u - 9} ÷ 2 = ${N - 9}`, '一共：', `9 + ${N - 9} = ${N}`),
      end: `${N} 頁。`,
    });
  },
  (rng) => {
    const d = rng.int(1, 9), N = rng.pick([50, 60, 70, 80, 99, 100]), ans = sum(range(1, N).map((x) => String(x).split('').filter((c) => c === String(d)).length));
    return Q(rng, {
      text: `從 1 寫到 ${N}，數字「${d}」一共寫了幾次？`,
      ans, traps: [ans - 1, ans + 1, Math.floor(N / 10), ans + 10], unit: ' 次', max: 999,
      hints: [`先數個位是 ${d} 的，再數十位是 ${d} 的。`, `像 ${d}${d} 這種數要算 2 次。`],
      explain: `個位是 ${d}：${range(1, N).filter((x) => x % 10 === d).length} 次；十位是 ${d}：${range(1, N).filter((x) => Math.floor(x / 10) % 10 === d && x >= 10).length} 次；一共 ${ans} 次。`,
      steps: ss('個位：', `${range(1, N).filter((x) => x % 10 === d).length} 次`, '十位：', `${range(1, N).filter((x) => Math.floor(x / 10) % 10 === d && x >= 10).length} 次`, '一共：', `${ans}`),
      end: `${ans} 次。`,
    });
  },
]);

const cntCoins = P('cnt-coins', '有系統的數', '錢幣怎麼付', 3, [
  (rng) => {
    const N = rng.int(4, 12) * 5, list = [];
    for (let t = 0; t * 10 <= N; t++) list.push(`${t} 個 10 元 + ${(N - 10 * t) / 5} 個 5 元`);
    return Q(rng, {
      text: `只用 10 元和 5 元硬幣付 ${N} 元（不一定兩種都要用），有幾種付法？`,
      ans: list.length, traps: [list.length + 1, list.length - 1, N / 5, N / 10], unit: ' 種', max: 99,
      hints: ['10 元可以用 0 個、1 個、2 個……', `10 元最多用 ${Math.floor(N / 10)} 個。`],
      explain: `10 元用 0～${Math.floor(N / 10)} 個，每一種剩下的都用 5 元補：${list.length} 種。`,
      steps: list.map((x, i) => ({ say: i ? '' : '一種一種列：', eq: x })),
      end: `${list.length} 種。`,
    });
  },
  (rng) => {
    const N = rng.int(10, 25), list = [];
    for (let a = 0; a * 10 <= N; a++) for (let b = 0; a * 10 + b * 5 <= N; b++) list.push([a, b, N - 10 * a - 5 * b]);
    return Q(rng, {
      text: `用 10 元、5 元、1 元硬幣（數量都夠多）湊成 ${N} 元，有幾種湊法？`,
      ans: list.length, traps: [list.length + 1, list.length - 1, list.length + 2, Math.floor(N / 5)], unit: ' 種', max: 99,
      hints: ['先決定 10 元用幾個，再決定 5 元用幾個，剩下用 1 元。', '有系統地列，才不會漏掉。'],
      explain: `${list.map(([a, b, c]) => `${a}、${b}、${c}`).join('；')}（10元、5元、1元的個數），一共 ${list.length} 種。`,
      steps: range(0, Math.floor(N / 10)).map((a) => ({ say: a ? '' : '依 10 元的個數分：', eq: `10 元 ${a} 個：${list.filter((x) => x[0] === a).length} 種` })).concat(ss('加起來：', `${list.length}`)),
      end: `${list.length} 種。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 4), items = rng.sample([['橡皮擦', 5], ['鉛筆', 10], ['貼紙', 15], ['尺', 20], ['糖果', 5]], 3);
    const N = rng.int(4, 8) * 5, list = [];
    for (let a = 0; a * items[0][1] <= N; a++) for (let b = 0; a * items[0][1] + b * items[1][1] <= N; b++) { const r = N - a * items[0][1] - b * items[1][1]; if (r % items[2][1] === 0) list.push([a, b, r / items[2][1]]); }
    if (list.length < 2 || items[0][1] === items[1][1] || k > 99) return cntCoins.variants[2](rng);
    return Q(rng, {
      text: `${items.map(([n, p]) => `${n} ${p} 元`).join('、')}。路馬剛好花完 ${N} 元（可以不買某一種），有幾種買法？`,
      ans: list.length, traps: [list.length + 1, list.length - 1, list.length + 2, 3], unit: ' 種', max: 99,
      hints: [`先決定${items[0][0]}買幾個。`, '每一種情況，再看剩下的錢怎麼買。'],
      explain: list.map(([a, b, c]) => `${items[0][0]}${a}、${items[1][0]}${b}、${items[2][0]}${c}`).join('；') + `，一共 ${list.length} 種。`,
      steps: list.map(([a, b, c], i) => ({ say: i ? '' : '一種一種列：', eq: `${items[0][0]} ${a}、${items[1][0]} ${b}、${items[2][0]} ${c}` })),
      end: `${list.length} 種。`,
    });
  },
]);

const cntDigit = P('cnt-digitsum', '有系統的數', '數字和', 3, [
  (rng) => {
    const s = rng.int(4, 14), list = range(10, 99).filter((x) => Math.floor(x / 10) + (x % 10) === s);
    return Q(rng, {
      text: `十位和個位加起來是 ${s} 的兩位數，一共有幾個？`,
      ans: list.length, traps: [list.length + 1, list.length - 1, s, s - 1 === list.length ? s + 1 : s - 1], unit: ' 個', max: 99,
      hints: ['十位從 1 開始一個一個試。', '個位最大只能是 9。'],
      explain: `${list.join('、')}，一共 ${list.length} 個。`,
      steps: ss('一個一個列：', list.join('、')),
      end: `${list.length} 個。`,
    });
  },
  (rng) => {
    const s = rng.int(3, 8), list = range(100, 999).filter((x) => String(x).split('').reduce((a, b) => a + +b, 0) === s);
    return Q(rng, {
      text: `三個數字加起來是 ${s} 的三位數，一共有幾個？（例如 ${list[0]}）`,
      ans: list.length, traps: [list.length + 1, list.length - 1, list.length + s, s * 3], unit: ' 個', max: 999,
      hints: ['依百位分類：百位是 1、2、3……', `百位是 1 時，十位加個位是 ${s - 1}。`],
      explain: `依百位分類：${range(1, s).map((h) => `${h}：${s - h + 1} 個`).join('、')}，一共 ${list.length} 個。`,
      steps: range(1, s).map((h) => ({ say: h === 1 ? '依百位分類：' : '', eq: `百位 ${h}：十位 + 個位 = ${s - h}，${s - h + 1} 個` })).concat(ss('加起來：', `${list.length}`)),
      end: `${list.length} 個。`,
    });
  },
  (rng) => {
    const N = rng.pick([20, 30, 40, 50]), ans = sum(range(1, N).map((x) => String(x).split('').reduce((a, b) => a + +b, 0)));
    return Q(rng, {
      text: `把 1 到 ${N} 每個數的「數字」都加起來（例如 12 算 1 + 2）。總和是多少？`,
      ans, traps: [sum(range(1, N)), ans + 10, ans - 10, ans + 45], max: 9999,
      hints: ['個位：1 到 9 加起來是 45，每 10 個數重複一次。', '十位：10～19 每個十位是 1，一共 10 個 1……'],
      explain: `個位的和 ${45 * (N / 10)}，十位的和 ${10 * sum(range(1, N / 10 - 1)) + N / 10}，一共 ${ans}。`,
      steps: ss('個位：', `45 × ${N / 10} = ${45 * (N / 10)}`, '十位：', `10 × (${range(1, N / 10 - 1).join(' + ') || 0}) + ${N / 10} = ${10 * sum(range(1, N / 10 - 1)) + N / 10}`, '一共：', `${ans}`),
      end: `${ans}。`,
    });
  },
]);

const cntTriangle = P('cnt-triangle', '有系統的數', '圍三角形', 3, [
  (rng) => {
    const p = rng.int(7, 15), list = [];
    for (let a = 1; a <= p; a++) for (let b = a; b <= p; b++) { const c = p - a - b; if (c >= b && a + b > c) list.push([a, b, c]); }
    return Q(rng, {
      text: `用 ${p} 根一樣長的火柴棒（全部用完）圍成一個三角形。三邊的火柴數不管順序，一共有幾種圍法？`,
      ans: list.length, traps: [list.length + 1, list.length - 1 || list.length + 2, list.length + 2, Math.floor(p / 3)], unit: ' 種', max: 99,
      hints: ['三角形兩邊加起來要比第三邊長。', '從小排到大：最短邊、中間、最長邊。'],
      explain: `${list.map((x) => x.join('、')).join('；')}，一共 ${list.length} 種。`,
      steps: list.map((x, i) => ({ say: i ? '' : '從小排到大列出來：', eq: `${x.join(' + ')}（${x[0]} + ${x[1]} > ${x[2]}）` })),
      end: `${list.length} 種。`,
    });
  },
  (rng) => {
    const a = rng.int(3, 9), b = rng.int(a, 12), list = range(b - a + 1, a + b - 1);
    return Q(rng, {
      text: `三角形有兩邊是 ${a} 公分和 ${b} 公分，第三邊是整數公分。第三邊有幾種可能？`,
      ans: list.length, traps: [list.length + 1, list.length - 1, a + b, b - a], unit: ' 種', max: 99,
      hints: ['第三邊要比兩邊的差大。', '第三邊要比兩邊的和小。'],
      explain: `比 ${b - a} 大、比 ${a + b} 小：${list[0]}～${list[list.length - 1]}，一共 ${list.length} 種。`,
      steps: ss('比差大：', `> ${b} − ${a} = ${b - a}`, '比和小：', `< ${a} + ${b} = ${a + b}`, '可能：', `${list[0]}～${list[list.length - 1]}，${list.length} 種`),
      end: `${list.length} 種。`,
    });
  },
  (rng) => {
    const set = rng.sample(range(2, 9), 4).sort((x, y) => x - y), list = [];
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) for (let k = j + 1; k < 4; k++) if (set[i] + set[j] > set[k]) list.push([set[i], set[j], set[k]]);
    if (!list.length) return cntTriangle.variants[2](rng);
    return Q(rng, {
      text: `有 4 根木棒，長度是 ${set.join('、')} 公分。選 3 根圍成三角形，可以圍出幾種？`,
      ans: list.length, traps: [4, list.length + 1, list.length - 1 >= 0 ? (list.length === 1 ? 2 : list.length - 1) : 3, 3].filter((x) => x !== list.length), unit: ' 種', max: 99,
      hints: ['4 根選 3 根，一共 4 種選法。', '每一種檢查：兩根短的加起來要比最長的長。'],
      explain: `4 種選法中可以的：${list.map((x) => x.join('、')).join('；') || '沒有'}，${list.length} 種。`,
      steps: [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].map(([i, j, k], n) => ({ say: n ? '' : '4 種都檢查：', eq: `${set[i]} + ${set[j]} ${set[i] + set[j] > set[k] ? '>' : '≤'} ${set[k]} ${set[i] + set[j] > set[k] ? '✓' : '✗'}` })),
      end: `${list.length} 種。`,
    });
  },
]);

const cntTree = P('cnt-tree', '有系統的數', '種樹問題', 2, [
  (rng) => {
    const L = rng.int(4, 15) * 5, d = 5, ans = L / d + 1;
    return Q(rng, {
      text: `在 ${L} 公尺長的路的一邊種樹，每隔 ${d} 公尺種一棵，兩端都要種。一共種幾棵？`,
      ans, traps: [L / d, L / d - 1, ans + 1, 2 * ans], unit: ' 棵', max: 999,
      hints: [`先算有幾個間隔：${L} ÷ ${d}。`, '兩端都種，樹比間隔多 1。'],
      explain: `${L} ÷ ${d} = ${L / d} 個間隔，${L / d} + 1 = ${ans} 棵。`,
      steps: ss('間隔：', `${L} ÷ ${d} = ${L / d}`, '兩端都種：', `${L / d} + 1 = ${ans}`),
      end: `${ans} 棵。`,
    });
  },
  (rng) => {
    const d = rng.pick([2, 3, 4, 5]), n = rng.int(10, 30), ans = n * d;
    return Q(rng, {
      text: `圓形水池周圍每隔 ${d} 公尺放一盆花，一共放了 ${n} 盆。水池一圈有幾公尺？`,
      ans, traps: [(n - 1) * d, (n + 1) * d, ans + d * 2, n + d], unit: ' 公尺', max: 999,
      hints: ['圍成一圈時，間隔數和花盆數一樣多。', `${n} 個間隔。`],
      explain: `${n} × ${d} = ${ans} 公尺。`,
      steps: ss('圍一圈：', '間隔數 = 盆數', '一圈：', `${n} × ${d} = ${ans}`),
      end: `${ans} 公尺。`,
    });
  },
  (rng) => {
    const f = rng.int(5, 12), t = rng.int(5, 15), [p] = two(rng), ans = (f - 1) * t;
    return Q(rng, {
      text: `${p}爬樓梯，從 1 樓走到 ${f} 樓。每爬一層樓要 ${t} 秒，一共要幾秒？`,
      ans, traps: [f * t, ans + t, (f - 2) * t, f + t], unit: ' 秒', max: 999,
      hints: [`從 1 樓到 ${f} 樓，爬了幾層？`, `${f} − 1 = ${f - 1} 層。`],
      explain: `${f - 1} × ${t} = ${ans} 秒。`,
      steps: ss('爬了幾層：', `${f} − 1 = ${f - 1}`, '時間：', `${f - 1} × ${t} = ${ans}`),
      end: `${ans} 秒。`,
    });
  },
]);

const cntSum = P('cnt-split', '有系統的數', '拆成幾份', 3, [
  (rng) => {
    const n = rng.int(6, 14), list = [];
    for (let a = 1; a <= n; a++) for (let b = a; b <= n; b++) { const c = n - a - b; if (c >= b) list.push([a, b, c]); }
    return Q(rng, {
      text: `把 ${n} 顆糖分給 3 個盤子，每盤至少 1 顆，不管盤子的順序。有幾種分法？`,
      ans: list.length, traps: [list.length + 1, list.length - 1, list.length + 2, n - 2], unit: ' 種', max: 99,
      hints: ['從小排到大：第一盤 ≤ 第二盤 ≤ 第三盤。', '最少的那盤從 1 開始試。'],
      explain: `${list.map((x) => x.join('、')).join('；')}，一共 ${list.length} 種。`,
      steps: list.map((x, i) => ({ say: i ? '' : '從小排到大列：', eq: x.join(' + ') })),
      end: `${list.length} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 12), ans = n - 1;
    return Q(rng, {
      text: `把 ${n} 顆糖分給阿奇和毛毛，每人至少 1 顆。有幾種分法？（阿奇 1 顆毛毛 ${n - 1} 顆，和阿奇 ${n - 1} 顆毛毛 1 顆，算不同）`,
      ans, traps: [Math.floor(n / 2), n, n + 1, n - 2], unit: ' 種', max: 99,
      hints: ['阿奇可以拿幾顆？', `阿奇拿 1～${n - 1} 顆。`],
      explain: `阿奇拿 1～${n - 1} 顆，${ans} 種。`,
      steps: ss('阿奇可以拿：', range(1, n - 1).join('、'), '一共：', `${ans} 種`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 8), ans = ((n + 1) * (n + 2)) / 2;
    return Q(rng, {
      text: `把 ${n} 顆一樣的球放進紅、黃、藍三個箱子（箱子可以是空的）。有幾種放法？`,
      ans, traps: [ans - 1, ans + 1, 3 * n, n * n], unit: ' 種', max: 999,
      hints: ['紅箱放 0 顆時，黃、藍有幾種分法？', `紅箱放 k 顆時，剩下 ${n} − k 顆分給兩箱，有 ${n} − k + 1 種。`],
      explain: `${range(1, n + 1).reverse().join(' + ')} = ${ans} 種。`,
      steps: range(0, n).map((k) => ({ say: k ? '' : '依紅箱的球數分：', eq: `紅 ${k} 顆：${n - k + 1} 種` })).concat(ss('加起來：', `${ans}`)),
      end: `${ans} 種。`,
    });
  },
]);

const cntMulti = P('cnt-multi', '有系統的數', '倍數有幾個', 3, [
  (rng) => {
    const k = rng.int(3, 9), N = rng.int(50, 200), ans = Math.floor(N / k);
    return Q(rng, {
      text: `從 1 到 ${N}，${k} 的倍數有幾個？`,
      ans, traps: [ans + 1, ans - 1, Math.ceil(N / k) === ans ? ans + 2 : Math.ceil(N / k), N - ans], unit: ' 個', max: 999,
      hints: [`${k} 的倍數：${k}、${2 * k}、${3 * k}……`, `${N} ÷ ${k} = ${ans} 餘 ${N % k}。`],
      explain: `${N} ÷ ${k} = ${ans} 餘 ${N % k}，有 ${ans} 個。`,
      steps: ss('除除看：', `${N} ÷ ${k} = ${ans} 餘 ${N % k}`, `最大的 ${k} 的倍數：`, `${k} × ${ans} = ${k * ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 7), a = rng.int(20, 60), b = rng.int(a + 20, 150), ans = Math.floor(b / k) - Math.floor((a - 1) / k);
    return Q(rng, {
      text: `從 ${a} 到 ${b}（包括 ${a} 和 ${b}），${k} 的倍數有幾個？`,
      ans, traps: [ans + 1, ans - 1, Math.floor((b - a) / k), Math.floor(b / k)], unit: ' 個', max: 999,
      hints: [`1 到 ${b} 有幾個？1 到 ${a - 1} 有幾個？`, '相減。'],
      explain: `1～${b}：${Math.floor(b / k)} 個；1～${a - 1}：${Math.floor((a - 1) / k)} 個；${Math.floor(b / k)} − ${Math.floor((a - 1) / k)} = ${ans}。`,
      steps: ss(`1～${b}：`, `${b} ÷ ${k} → ${Math.floor(b / k)}`, `1～${a - 1}：`, `${a - 1} ÷ ${k} → ${Math.floor((a - 1) / k)}`, '相減：', `${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const N = rng.int(30, 100), a = Math.floor(N / 2), b = Math.floor(N / 3), c = Math.floor(N / 6), ans = a + b - c;
    return Q(rng, {
      text: `從 1 到 ${N}，是 2 的倍數「或」是 3 的倍數的數，一共有幾個？`,
      ans, traps: [a + b, ans + 1, a, N - ans], unit: ' 個', max: 999,
      hints: ['2 的倍數和 3 的倍數分開數，再加起來。', `6 的倍數被算了兩次，要扣掉。`],
      explain: `${a} + ${b} − ${c} = ${ans} 個。`,
      steps: ss('2 的倍數：', `${a}`, '3 的倍數：', `${b}`, '6 的倍數（重複）：', `${c}`, '一共：', `${a} + ${b} − ${c} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
]);

// ======================= 巧算與倒推 =======================
const smartRound = P('smart-round', '巧算與倒推', '湊整巧算', 2, [
  (rng) => {
    const xs = rng.sample([[98, 2], [97, 3], [96, 4], [95, 5], [99, 1], [93, 7], [88, 12], [76, 24], [65, 35]], 2), extra = rng.int(11, 49);
    const list = rng.shuffle([...xs.flat(), extra]), ans = sum(list);
    return Q(rng, {
      text: `巧算：${list.join(' + ')} = ？`,
      ans, traps: [ans + 10, ans - 10, ans + 1, ans - 100], max: 9999,
      hints: ['找找看哪兩個數加起來是 100。', `${xs[0][0]} + ${xs[0][1]} = 100。`],
      explain: `(${xs[0].join(' + ')}) + (${xs[1].join(' + ')}) + ${extra} = 100 + 100 + ${extra} = ${ans}。`,
      steps: ss('湊成 100：', `${xs[0].join(' + ')} = 100`, '', `${xs[1].join(' + ')} = 100`, '再加：', `200 + ${extra} = ${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(250, 900), k = rng.pick([99, 98, 199, 101, 198]), op = rng.pick(['+', '−']), ans = op === '+' ? a + k : a - k;
    const r = Math.round(k / 100) * 100, d = r - k;
    return Q(rng, {
      text: `巧算：${a} ${op} ${k} = ？`,
      ans, traps: [ans + 2 * d || ans + 2, ans - 2 * d || ans - 2, ans + 10, ans - 10], max: 9999,
      hints: [`${k} 很接近 ${r}。`, d > 0 ? `${op === '+' ? `先加 ${r}，再減 ${d}` : `先減 ${r}，再加 ${d}`}。` : `${op === '+' ? `先加 ${r}，再加 ${-d}` : `先減 ${r}，再減 ${-d}`}。`],
      explain: `${a} ${op} ${r} ${(op === '+') === (d > 0) ? '−' : '+'} ${Math.abs(d)} = ${ans}。`,
      steps: ss(`${k} 看成 ${r}：`, `${a} ${op} ${r} = ${op === '+' ? a + r : a - r}`, '再修正：', `${op === '+' ? a + r : a - r} ${(op === '+') === (d > 0) ? '−' : '+'} ${Math.abs(d)} = ${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(300, 900), b = rng.int(100, 299), c = 1000 - a > 0 ? rng.int(10, 99) : 0, ans = a + b - c;
    const s2 = b - (b % 100), r2 = b % 100;
    return Q(rng, {
      text: `巧算：${a} − ${c} + ${b} − ${a} + ${c * 2} = ？`,
      ans: b + c, traps: [b, b + 2 * c, a + b, b - c], max: 9999,
      hints: [`${a} 和 −${a} 抵消了。`, `−${c} + ${c * 2} = ${c}。`],
      explain: `${a} − ${a} = 0，−${c} + ${2 * c} = ${c}，答案是 ${b} + ${c} = ${b + c}。${ans + s2 + r2 ? '' : ''}`,
      steps: ss('抵消：', `${a} − ${a} = 0`, '合併：', `${2 * c} − ${c} = ${c}`, '答案：', `${b} + ${c} = ${b + c}`),
      end: `${b + c}。`,
    });
  },
]);

const smartMul = P('smart-mul', '巧算與倒推', '乘法巧算', 3, [
  (rng) => {
    const [a, b] = rng.pick([[25, 4], [125, 8], [5, 2], [50, 2], [20, 5]]), k = rng.int(3, 19), ans = a * b * k;
    const order = rng.shuffle([a, k, b]);
    return Q(rng, {
      text: `巧算：${order.join(' × ')} = ？`,
      ans, traps: [ans + k, ans - k, a * k, ans * 10], max: 99999,
      hints: [`${a} × ${b} = ${a * b}，好算！`, '乘法可以換順序。'],
      explain: `${a} × ${b} = ${a * b}，${a * b} × ${k} = ${ans}。`,
      steps: ss('先湊整：', `${a} × ${b} = ${a * b}`, '再乘：', `${a * b} × ${k} = ${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(12, 49), k = rng.pick([9, 99, 11, 101]), ans = a * k;
    const r = k > 50 ? 100 : 10, d = k - r;
    return Q(rng, {
      text: `巧算：${a} × ${k} = ？`,
      ans, traps: [a * r, ans + a, ans - a, ans + 10], max: 99999,
      hints: [`${k} = ${r} ${d > 0 ? '+' : '−'} ${Math.abs(d)}。`, `${a} × ${r} ${d > 0 ? '+' : '−'} ${a}。`],
      explain: `${a} × ${r} ${d > 0 ? '+' : '−'} ${a} × 1 = ${a * r} ${d > 0 ? '+' : '−'} ${a} = ${ans}。`,
      steps: ss('拆開：', `${k} = ${r} ${d > 0 ? '+' : '−'} 1`, '分別乘：', `${a} × ${r} = ${a * r}`, '再合起來：', `${a * r} ${d > 0 ? '+' : '−'} ${a} = ${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const k = rng.int(12, 48), a = rng.int(2, 9), b = 10 - a, ans = k * 10;
    return Q(rng, {
      text: `巧算：${k} × ${a} + ${k} × ${b} = ？`,
      ans, traps: [k * a * b, ans + k, ans - k, k + 10], max: 9999,
      hints: [`兩個算式都有 × ${k}。`, `${k} × (${a} + ${b})。`],
      explain: `${k} × (${a} + ${b}) = ${k} × 10 = ${ans}。`,
      steps: ss('合起來：', `${k} × (${a} + ${b})`, '算算看：', `${k} × 10 = ${ans}`),
      end: `${ans}。`,
    });
  },
]);

const smartBack = P('smart-back', '巧算與倒推', '倒著想', 3, [
  (rng) => {
    const x = rng.int(3, 30), a = rng.int(2, 6), b = rng.int(2, 30), r = x * a - b;
    if (r < 1) return smartBack.variants[0](rng);
    return Q(rng, {
      text: `小礫想了一個數，乘 ${a} 以後再減 ${b}，得到 ${r}。小礫想的數是多少？`,
      ans: x, traps: [Math.floor((r - b) / a), x + 1, r + b, Math.floor(r / a)], max: 999,
      hints: ['倒著做：最後減 ' + b + '，倒回去要加。', `(${r} + ${b}) ÷ ${a}。`],
      explain: `(${r} + ${b}) ÷ ${a} = ${r + b} ÷ ${a} = ${x}。`,
      steps: ss('倒回去，先加：', `${r} + ${b} = ${r + b}`, '再除：', `${r + b} ÷ ${a} = ${x}`),
      end: `是 ${x}。`,
    });
  },
  (rng) => {
    const end = rng.int(3, 15), a = rng.int(2, 9), b = rng.int(5, 20), c = rng.int(2, 9);
    const s = (end + a) * 2 + b - c; const steps = [`用掉 ${b} 個`, `又拿到 ${c} 個`, '送出一半', `又吃掉 ${a} 個`];
    if (s < 1) return smartBack.variants[1](rng);
    return Q(rng, {
      text: `天天有一些餅乾：先${steps[0]}，${steps[1]}，接著${steps[2]}，最後${steps[3]}，剩下 ${end} 個。天天原來有幾個餅乾？`,
      ans: s, traps: [end * 2 + a + b, s + c * 2, s - 1, (end + a) * 2], unit: ' 個', max: 999,
      hints: ['從最後倒回去想。', `吃掉 ${a} 個之前有 ${end + a} 個；送出一半之前有 ${(end + a) * 2} 個。`],
      explain: `${end} + ${a} = ${end + a}，× 2 = ${(end + a) * 2}，− ${c} = ${(end + a) * 2 - c}，+ ${b} = ${s}。`,
      steps: ss('吃掉前：', `${end} + ${a} = ${end + a}`, '送出一半前：', `${end + a} × 2 = ${(end + a) * 2}`, '拿到之前：', `${(end + a) * 2} − ${c} = ${(end + a) * 2 - c}`, '用掉之前：', `${(end + a) * 2 - c} + ${b} = ${s}`),
      end: `原來有 ${s} 個。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 4), endEach = rng.int(4, 12), a = endEach, b = endEach;
    // A 給 B 和 B 一樣多的數量，之後兩人一樣多
    const A0 = endEach + endEach / 2, B0 = endEach / 2;
    if (endEach % 2) return smartBack.variants[2](rng);
    return Q(rng, {
      text: `阿奇給毛毛一些骨頭，給的數量和毛毛原本的一樣多。給完以後，兩個都有 ${endEach} 根。阿奇原來有幾根？${k + a + b ? '' : ''}`,
      ans: A0, traps: [endEach, B0, endEach * 2, A0 + 1], unit: ' 根', max: 999,
      hints: ['毛毛收到後變成 2 倍。', `毛毛原來有 ${endEach} ÷ 2 = ${B0} 根。`],
      explain: `毛毛原本 ${B0} 根，阿奇給了 ${B0} 根，阿奇原來 ${endEach} + ${B0} = ${A0} 根。`,
      steps: ss('毛毛原本：', `${endEach} ÷ 2 = ${B0}`, '阿奇給出：', `${B0} 根`, '阿奇原來：', `${endEach} + ${B0} = ${A0}`),
      end: `${A0} 根。`,
    });
  },
]);

const smartSumDiff = P('smart-sumdiff', '巧算與倒推', '和差問題', 3, [
  (rng) => {
    const b = rng.int(10, 60), d = rng.int(4, 30), a = b + d, [p, q] = two(rng);
    return Q(rng, {
      text: `${p}和${q}一共有 ${a + b} 張貼紙，${p}比${q}多 ${d} 張。${p}有幾張？`,
      ans: a, traps: [b, (a + b) / 2 === Math.floor((a + b) / 2) ? (a + b) / 2 : a + 1, a + d, a - 1], unit: ' 張', max: 999,
      hints: [`先把${p}多的 ${d} 張拿掉，兩人就一樣多。`, `(${a + b} − ${d}) ÷ 2 = ${b} 是${q}的。`],
      explain: `${q}：(${a + b} − ${d}) ÷ 2 = ${b}，${p}：${b} + ${d} = ${a} 張。`,
      steps: ss('拿掉多的：', `${a + b} − ${d} = ${2 * b}`, `${q}：`, `${2 * b} ÷ 2 = ${b}`, `${p}：`, `${b} + ${d} = ${a}`),
      end: `${a} 張。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 5), y = rng.int(5, 30), [p, q] = two(rng);
    return Q(rng, {
      text: `${p}的彈珠是${q}的 ${k} 倍，兩人一共 ${y * (k + 1)} 顆。${p}有幾顆？`,
      ans: k * y, traps: [y, k * y + y, (k - 1) * y, k * y + 1], unit: ' 顆', max: 999,
      hints: [`${q} 1 份，${p} ${k} 份，一共 ${k + 1} 份。`, `1 份是 ${y * (k + 1)} ÷ ${k + 1} = ${y}。`],
      explain: `1 份 ${y}，${p} ${k} 份：${k * y} 顆。`,
      steps: ss('一共幾份：', `${k} + 1 = ${k + 1}`, '1 份：', `${y * (k + 1)} ÷ ${k + 1} = ${y}`, `${p}：`, `${y} × ${k} = ${k * y}`),
      end: `${k * y} 顆。`,
    });
  },
  (rng) => {
    const a = rng.int(10, 40), b = rng.int(10, 40), c = rng.int(10, 40), w = rng.sample(NAMES, 3);
    return Q(rng, {
      text: `${w[0]}和${w[1]}一共 ${a + b} 元，${w[1]}和${w[2]}一共 ${b + c} 元，${w[0]}和${w[2]}一共 ${a + c} 元。三人一共有幾元？`,
      ans: a + b + c, traps: [a + b + b + c + a + c, a + b + c + 1, a + b + c - 1, (a + b) + (b + c)], unit: ' 元', max: 999,
      hints: ['三個算式加起來，每個人都被算了幾次？', '每個人都算了 2 次。'],
      explain: `(${a + b} + ${b + c} + ${a + c}) ÷ 2 = ${2 * (a + b + c)} ÷ 2 = ${a + b + c} 元。`,
      steps: ss('三個加起來：', `${a + b} + ${b + c} + ${a + c} = ${2 * (a + b + c)}`, '每人算 2 次：', `${2 * (a + b + c)} ÷ 2 = ${a + b + c}`),
      end: `${a + b + c} 元。`,
    });
  },
]);

const smartLegs = P('smart-legs', '巧算與倒推', '雞兔同籠', 3, [
  (rng) => {
    const r = rng.int(2, 10), c = rng.int(2, 10), h = r + c, l = 4 * r + 2 * c;
    return Q(rng, {
      text: `農場裡有雞和兔子，一共 ${h} 個頭、${l} 隻腳。兔子有幾隻？`,
      ans: r, traps: [c, r + 1, Math.floor(l / 4), h - r + 1], unit: ' 隻', max: 99,
      hints: [`假設全部都是雞，會有 ${2 * h} 隻腳。`, `少了 ${l - 2 * h} 隻腳，每隻兔子比雞多 2 隻腳。`],
      explain: `(${l} − ${2 * h}) ÷ 2 = ${r} 隻兔子。`,
      steps: ss('假設全部是雞：', `${h} × 2 = ${2 * h}`, '少了：', `${l} − ${2 * h} = ${l - 2 * h}`, '每隻兔子多 2 隻腳：', `${l - 2 * h} ÷ 2 = ${r}`),
      end: `兔子 ${r} 隻。`,
    });
  },
  (rng) => {
    const b = rng.int(2, 8), t = rng.int(2, 8), n = b + t, w = 2 * b + 3 * t;
    return Q(rng, {
      text: `車庫裡有腳踏車（2 個輪子）和三輪車（3 個輪子），一共 ${n} 輛、${w} 個輪子。三輪車有幾輛？`,
      ans: t, traps: [b, t + 1, Math.floor(w / 3), n - t + 1], unit: ' 輛', max: 99,
      hints: [`假設全是腳踏車，有 ${2 * n} 個輪子。`, '每輛三輪車多 1 個輪子。'],
      explain: `${w} − ${2 * n} = ${t}，三輪車 ${t} 輛。`,
      steps: ss('全是腳踏車：', `${n} × 2 = ${2 * n}`, '多出的輪子：', `${w} − ${2 * n} = ${t}`, '每輛三輪車多 1：', `${t} 輛`),
      end: `${t} 輛。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 8), b = rng.int(2, 8), n = a + b, tot = 5 * a + 10 * b;
    return Q(rng, {
      text: `古威市長的錢包裡有 5 元和 10 元硬幣，一共 ${n} 個，${tot} 元。10 元硬幣有幾個？`,
      ans: b, traps: [a, b + 1, Math.floor(tot / 10), n - b + 1], unit: ' 個', max: 99,
      hints: [`假設全是 5 元，有 ${5 * n} 元。`, '每個 10 元比 5 元多 5 元。'],
      explain: `(${tot} − ${5 * n}) ÷ 5 = ${b} 個。`,
      steps: ss('全是 5 元：', `${n} × 5 = ${5 * n}`, '差：', `${tot} − ${5 * n} = ${tot - 5 * n}`, '每個多 5：', `${tot - 5 * n} ÷ 5 = ${b}`),
      end: `${b} 個。`,
    });
  },
]);

const smartAvg = P('smart-avg', '巧算與倒推', '平均分', 3, [
  (rng) => {
    const n = rng.int(3, 5), m = rng.int(10, 40), ds = range(1, n - 1).map(() => rng.int(-6, 6));
    const v = [...ds.map((d) => m + d), m - sum(ds)];
    if (Math.min(...v) < 1) return smartAvg.variants[0](rng);
    const w = rng.sample(NAMES, n);
    return Q(rng, {
      text: `${w.map((x, i) => `${x}摺了 ${v[i]} 隻紙鶴`).join('，')}。如果大家平分，每人幾隻？`,
      ans: m, traps: [m + 1, m - 1, Math.max(...v), sum(v)], unit: ' 隻', max: 999,
      hints: ['先算一共幾隻。', `一共 ${sum(v)} 隻，分給 ${n} 人。`],
      explain: `${sum(v)} ÷ ${n} = ${m} 隻。`,
      steps: ss('一共：', `${v.join(' + ')} = ${sum(v)}`, '平分：', `${sum(v)} ÷ ${n} = ${m}`),
      end: `每人 ${m} 隻。`,
    });
  },
  (rng) => {
    const m = rng.int(70, 90), n = rng.int(3, 4), x = rng.int(80, 100), nm = (m * n + x) / (n + 1);
    if (!Number.isInteger(nm)) return smartAvg.variants[1](rng);
    return Q(rng, {
      text: `萊德前 ${n} 次考試平均 ${m} 分，第 ${n + 1} 次考 ${x} 分。${n + 1} 次的平均是幾分？`,
      ans: nm, traps: [(m + x) / 2 === Math.floor((m + x) / 2) ? (m + x) / 2 : nm + 2, nm + 1, nm - 1, m], unit: ' 分', max: 100,
      hints: [`前 ${n} 次一共 ${m} × ${n} = ${m * n} 分。`, `加上 ${x}，再除以 ${n + 1}。`],
      explain: `(${m * n} + ${x}) ÷ ${n + 1} = ${nm} 分。`,
      steps: ss('前面總分：', `${m} × ${n} = ${m * n}`, '加上這次：', `${m * n} + ${x} = ${m * n + x}`, '平均：', `${m * n + x} ÷ ${n + 1} = ${nm}`),
      end: `${nm} 分。`,
    });
  },
  (rng) => {
    const m = rng.int(70, 88), n = rng.int(3, 4), t = rng.int(m + 1, 92), x = t * (n + 1) - m * n;
    if (x > 100) return smartAvg.variants[2](rng);
    return Q(rng, {
      text: `灰灰前 ${n} 次考試平均 ${m} 分。第 ${n + 1} 次要考幾分，平均才會變成 ${t} 分？`,
      ans: x, traps: [t, x - 1, x + 1, t + (t - m)], unit: ' 分', max: 100,
      hints: [`${n + 1} 次平均 ${t} 分，總分要 ${t * (n + 1)}。`, `前 ${n} 次已經有 ${m * n} 分。`],
      explain: `${t * (n + 1)} − ${m * n} = ${x} 分。`,
      steps: ss('需要的總分：', `${t} × ${n + 1} = ${t * (n + 1)}`, '已經有：', `${m} × ${n} = ${m * n}`, '這次要考：', `${t * (n + 1)} − ${m * n} = ${x}`),
      end: `${x} 分。`,
    });
  },
]);

const smartGauss = P('smart-gauss', '巧算與倒推', '頭尾配對', 3, [
  (rng) => {
    const n = rng.int(10, 50), ans = (n * (n + 1)) / 2;
    return Q(rng, {
      text: `巧算：1 + 2 + 3 + …… + ${n} = ？`,
      ans, traps: [n * n, ans + n, ans - n, n * (n + 1)], max: 9999,
      hints: ['頭尾配對：1 + ' + n + '、2 + ' + (n - 1) + '……每一對都一樣。', `每對 ${n + 1}，一共 ${n} ÷ 2 對。`],
      explain: `(1 + ${n}) × ${n} ÷ 2 = ${ans}。`,
      steps: ss('頭尾配對：', `1 + ${n} = ${n + 1}`, `有 ${n} 個數：`, `(1 + ${n}) × ${n} ÷ 2 = ${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(5, 20), d = rng.int(2, 5), n = rng.int(6, 15), L = a + d * (n - 1), ans = ((a + L) * n) / 2;
    if (!Number.isInteger(ans)) return smartGauss.variants[1](rng);
    return Q(rng, {
      text: `巧算：${a} + ${a + d} + ${a + 2 * d} + …… + ${L} = ？（每次多 ${d}）`,
      ans, traps: [ans + L, ans - a, (a + L) * n, ans + d], max: 9999,
      hints: [`先算有幾個數：(${L} − ${a}) ÷ ${d} + 1 = ${n}。`, `頭加尾 = ${a + L}。`],
      explain: `(${a} + ${L}) × ${n} ÷ 2 = ${ans}。`,
      steps: ss('幾個數：', `(${L} − ${a}) ÷ ${d} + 1 = ${n}`, '頭加尾：', `${a} + ${L} = ${a + L}`, '總和：', `${a + L} × ${n} ÷ 2 = ${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 20), ans = n * (n + 1);
    return Q(rng, {
      text: `巧算：2 + 4 + 6 + …… + ${2 * n} = ？`,
      ans, traps: [n * n, ans + 2, (n * (n + 1)) / 2, ans - n], max: 9999,
      hints: [`一共 ${n} 個雙數。`, `頭加尾是 ${2 * n + 2}。`],
      explain: `(2 + ${2 * n}) × ${n} ÷ 2 = ${ans}。`,
      steps: ss('幾個數：', `${n}`, '頭加尾：', `2 + ${2 * n} = ${2 * n + 2}`, '總和：', `${2 * n + 2} × ${n} ÷ 2 = ${ans}`),
      end: `${ans}。`,
    });
  },
]);

const smartPuzzle = P('smart-fill', '巧算與倒推', '算式填數', 3, [
  (rng) => {
    for (;;) {
      const a = rng.int(12, 99), k = rng.int(3, 9), p = a * k;
      if (p > 999 || p < 100) continue;
      const t = Math.floor(a / 10), u = a % 10, ps = String(p);
      const good = range(0, 9).filter((x) => (x * 10 + u) * k === p);
      if (good.length !== 1) continue;
      return Q(rng, {
        text: `算式填數：□${u} × ${k} = ${ps}。□ 裡是多少？`,
        ans: t, traps: [t + 1, t - 1 >= 0 ? t - 1 : 5, Math.floor(p / k / 10) + 2, u], max: 9,
        hints: [`${ps} ÷ ${k} 是多少？`, `${p} ÷ ${k} = ${a}。`],
        explain: `${p} ÷ ${k} = ${a}，所以 □ 是 ${t}。`,
        steps: ss('倒過來除：', `${p} ÷ ${k} = ${a}`, '□ 是十位：', `${t}`),
        end: `□ 是 ${t}。`,
      });
    }
  },
  (rng) => {
    for (;;) {
      const a = rng.int(100, 499), b = rng.int(100, 499), s = a + b;
      const ad = String(a).split(''), bd = String(b).split('');
      const i = rng.int(0, 2), j = (i + 1 + rng.int(0, 1)) % 3;
      const A = ad.map((x, k) => (k === i ? '□' : x)).join(''), B = bd.map((x, k) => (k === j ? '△' : x)).join('');
      const ans = +ad[i] + +bd[j];
      return Q(rng, {
        text: `算式填數：${A} + ${B} = ${s}。□ + △ 是多少？`,
        ans, traps: [ans + 1, ans - 1 >= 0 ? ans - 1 : 4, ans + 2, +ad[i]], max: 18,
        hints: ['先找只有一個空格的那一位算算看。', '注意有沒有進位。'],
        explain: `□ 是 ${ad[i]}，△ 是 ${bd[j]}：${a} + ${b} = ${s}。□ + △ = ${ans}。`,
        steps: ss('填好以後：', `${a} + ${b} = ${s}`, '□ + △：', `${ad[i]} + ${bd[j]} = ${ans}`),
        end: `${ans}。`,
      });
    }
  },
  (rng) => {
    for (;;) {
      const x = rng.int(2, 9), y = rng.int(2, 9);
      if (x === y) continue;
      const AB = 10 * x + y, BA = 10 * y + x, s = AB + BA;
      return Q(rng, {
        text: `A、B 代表兩個不同的數字。AB + BA = ${s}（AB 是十位 A、個位 B 的兩位數），而且 A 比 B 大 ${Math.abs(x - y)}${x > y ? '' : '（A 比 B 小）'}。AB 是多少？`.replace(`大 ${Math.abs(x - y)}（A 比 B 小）`, `小 ${Math.abs(x - y)}`),
        ans: AB, traps: [BA, AB + 9 <= 99 ? AB + 9 : AB - 18, AB - 9, s - AB + 1], max: 99,
        hints: ['AB + BA = (A + B) × 11。', `A + B = ${s} ÷ 11 = ${x + y}。`],
        explain: `A + B = ${x + y}，A 和 B 相差 ${Math.abs(x - y)}：A = ${x}，B = ${y}，AB = ${AB}。`,
        steps: ss('AB + BA：', `= (A + B) × 11 = ${s}`, 'A + B：', `${s} ÷ 11 = ${x + y}`, '和差：', `A = ${x}、B = ${y}`),
        end: `AB = ${AB}。`,
      });
    }
  },
]);

const smartChange = P('smart-change', '巧算與倒推', '算式變一變', 3, [
  (rng) => {
    const a = rng.int(20, 90), b = rng.int(10, 50), d = rng.int(2, 9);
    return Q(rng, {
      text: `${a} + ${b} 的和是 ${a + b}。如果加數 ${a} 增加 ${d}，另一個加數 ${b} 減少 ${d}，和是多少？`,
      ans: a + b, traps: [a + b + d, a + b - d, a + b + 2 * d, a + b - 2 * d], max: 999,
      hints: ['一個多 ' + d + '，一個少 ' + d + '。', '多的和少的抵消了。'],
      explain: `和不變：${a + d} + ${b - d} = ${a + b}。`,
      steps: ss('變了以後：', `${a + d} + ${b - d}`, '算算看：', `${a + b}（不變）`),
      end: `還是 ${a + b}。`,
    });
  },
  (rng) => {
    const a = rng.int(50, 99), b = rng.int(10, 40), d = rng.int(2, 9);
    return Q(rng, {
      text: `${a} − ${b} = ${a - b}。如果被減數和減數都增加 ${d}，差是多少？`,
      ans: a - b, traps: [a - b + d, a - b - d, a - b + 2 * d, a - b - 2 * d], max: 999,
      hints: ['兩個數一起變大，它們之間的距離會變嗎？', '就像兩個人一起長大，年齡差不變。'],
      explain: `差不變：${a + d} − ${b + d} = ${a - b}。`,
      steps: ss('變了以後：', `${a + d} − ${b + d}`, '算算看：', `${a - b}（不變）`),
      end: `還是 ${a - b}。`,
    });
  },
  (rng) => {
    const a = rng.int(3, 15), b = rng.int(2, 9), k = rng.int(2, 4);
    return Q(rng, {
      text: `${a} × ${b} = ${a * b}。如果 ${a} 變成 ${k} 倍，${b} 不變，積是多少？`,
      ans: a * b * k, traps: [a * b + k, a * b * k * k, a * b, a * b + a], max: 9999,
      hints: [`一個乘數變 ${k} 倍，積也變 ${k} 倍。`, `${a * b} × ${k}。`],
      explain: `${a * b} × ${k} = ${a * b * k}。`,
      steps: ss('一個乘數變大：', `× ${k}`, '積也變大：', `${a * b} × ${k} = ${a * b * k}`),
      end: `${a * b * k}。`,
    });
  },
]);

const smartTime = P('smart-time', '巧算與倒推', '時間推算', 3, [
  (rng) => {
    const end = rng.int(10, 17) * 60 + rng.pick([0, 15, 30, 45]), d = rng.int(4, 15) * 5, st = end - d;
    const f = (t) => `${Math.floor(t / 60)} 時${t % 60 ? ` ${t % 60} 分` : ''}`;
    return Q(rng, {
      text: `救援任務在 ${f(end)} 結束，一共進行了 ${d} 分鐘。任務是幾點開始的？`,
      ans: f(st), wrongs: [f(st + 10), f(st - 10), f(end + d), f(st + 60)],
      hints: ['從結束時間倒回去。', `${d} 分鐘 = ${Math.floor(d / 60)} 小時 ${d % 60} 分。`],
      explain: `${f(end)} 往前 ${d} 分鐘是 ${f(st)}。`,
      steps: ss('倒回去：', `${f(end)} − ${d} 分`, '答案：', f(st)),
      end: `${f(st)} 開始。`,
    });
  },
  (rng) => {
    const fast = rng.int(1, 5), h = rng.int(3, 10);
    return Q(rng, {
      text: `一個時鐘每小時快 ${fast} 分鐘。早上 8 點把它對準，過了 ${h} 小時，這個時鐘比正確時間快了幾分鐘？`,
      ans: fast * h, traps: [fast + h, fast * (h + 1), fast * (h - 1), h], unit: ' 分鐘', max: 999,
      hints: ['每小時快 ' + fast + ' 分鐘。', `${h} 小時快 ${fast} × ${h}。`],
      explain: `${fast} × ${h} = ${fast * h} 分鐘。`,
      steps: ss('每小時快：', `${fast} 分`, `${h} 小時：`, `${fast} × ${h} = ${fast * h}`),
      end: `快 ${fast * h} 分鐘。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 5), b = rng.int(2, 5);
    return Q(rng, {
      text: `烤土司每一面要 ${a} 分鐘，兩面都要烤，烤架一次只能放 2 片。烤 3 片土司最少要幾分鐘？`,
      ans: 3 * a, traps: [4 * a, 2 * a, 6 * a, 5 * a], unit: ' 分鐘', max: 999,
      hints: ['3 片土司一共有 6 面要烤。', '一次烤 2 面，輪流換，不要讓烤架空著。'],
      explain: `6 面 ÷ 2 = 3 輪，每輪 ${a} 分鐘：${3 * a} 分鐘。（A正B正 → A反C正 → B反C反）${b ? '' : ''}`,
      steps: ss('第 1 輪：', 'A 正、B 正', '第 2 輪：', 'A 反、C 正', '第 3 輪：', 'B 反、C 反', '一共：', `3 × ${a} = ${3 * a}`),
      end: `${3 * a} 分鐘。`,
    });
  },
]);

export default [
  patNth, patMatch, patGrow, patWeek, patCycle, patOdd, patTable, patClock, patFrac, patDigit,
  logMatch, logLiar, logSudoku, logOrder, logPigeon, logBalance, logAge, logGuess, logGames, logCoin,
  geoSquare, geoTri, geoPerim, geoCube, geoPaint, geoFold, geoCircle, geoPath, geoCut, geoMirror,
  cntHand, cntCards, cntOutfit, cntPages, cntCoins, cntDigit, cntTriangle, cntTree, cntSum, cntMulti,
  smartRound, smartMul, smartBack, smartSumDiff, smartLegs, smartAvg, smartGauss, smartPuzzle, smartChange, smartTime,
];
