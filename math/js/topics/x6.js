// 六年級：課綱補充題型
import { mk, N, T, q, pup, range, table } from './xkit.js';
import { fmt, decChoices, fvl, fracChoices, gcd } from '../shared5.js';

const r4 = (x) => Math.round(x * 10000) / 10000;
const FR = { 90: ['4', 4], 180: ['2', 2], 60: ['6', 6], 120: ['3', 3], 45: ['8', 8] };

// ---------- 六上 ----------
const sectorA = mk('6a-sector', '扇形的周長與面積', [
  (rng) => {
    const deg = rng.pick([90, 180, 60, 120, 45]), r = rng.int(2, 10), k = FR[deg][1], ans = r4((r * r * 3.14) / k);
    return q({
      text: `一個扇形的半徑是 ${r} 公分，圓心角是 ${deg} 度。它的面積是多少平方公分？（圓周率用 3.14）`,
      ...decChoices(rng, ans, [r4((2 * r * 3.14) / k), r4(r * r * 3.14), r4((r * 3.14) / k)], ' 平方公分'),
      hint: `${deg} 度是整個圓的 ${k} 分之 1。`,
      explain: `${r} × ${r} × 3.14 ÷ ${k} = ${fmt(ans)} 平方公分。`,
      steps: ['整個圓：', `${r} × ${r} × 3.14 = ${fmt(r4(r * r * 3.14))}`, `取 ${k} 分之 1：`, `÷ ${k} = ${fmt(ans)}`], end: `${fmt(ans)} 平方公分。`,
    });
  },
  (rng) => {
    const deg = rng.pick([90, 180, 60, 120]), r = rng.int(2, 10), k = FR[deg][1], arc = r4((2 * r * 3.14) / k), ans = r4(arc + 2 * r);
    return q({
      text: `一個扇形的半徑是 ${r} 公分，圓心角是 ${deg} 度。它的周長是多少公分？（圓周率用 3.14）`,
      ...decChoices(rng, ans, [arc, r4(arc + r), r4(2 * r * 3.14)], ' 公分'),
      hint: '扇形的周長 = 弧長 + 2 條半徑。',
      explain: `弧長 ${r * 2} × 3.14 ÷ ${k} = ${fmt(arc)}，加 2 條半徑 ${2 * r}：${fmt(ans)} 公分。`,
      steps: ['弧長：', `${2 * r} × 3.14 ÷ ${k} = ${fmt(arc)}`, '加 2 條半徑：', `${fmt(arc)} + ${2 * r} = ${fmt(ans)}`], end: `${fmt(ans)} 公分。`,
    });
  },
  (rng) => {
    const deg = rng.pick([90, 180, 60, 120, 45]), k = FR[deg][1], whole = rng.int(2, 9) * k * 10, ans = whole / k;
    return q({
      text: `一個圓的面積是 ${whole} 平方公分。從中切下圓心角 ${deg} 度的扇形，扇形面積是多少平方公分？`,
      ...N(rng, ans, [whole - ans, ans * 2, (whole * deg) / 100 === Math.floor((whole * deg) / 100) ? (whole * deg) / 100 : ans + 10].filter((x) => x !== ans), ' 平方公分', 99999, 1),
      hint: `${deg} ÷ 360 = ${k} 分之 1。`,
      explain: `${whole} ÷ ${k} = ${ans} 平方公分。`,
      steps: ['占整個圓：', `${deg} ÷ 360 = ${k} 分之 1`, '面積：', `${whole} ÷ ${k} = ${ans}`], end: `${ans} 平方公分。`,
    });
  },
]);

const ruleA = mk('6a-rule', '分數與小數的簡化計算', [
  (rng) => {
    const a = rng.pick([1.25, 2.5, 0.25, 3.6, 4.8, 1.5]), b = rng.int(2, 9), c = 10 - b, ans = r4(a * 10);
    return q({
      text: `用簡單的方法算：${fmt(a)} × ${b} + ${fmt(a)} × ${c} = ？`,
      ...decChoices(rng, ans, [r4(a * b * c), r4(a + 10), r4(a * 100)]),
      hint: `${b} 個 ${fmt(a)} 加 ${c} 個 ${fmt(a)}，一共幾個？`,
      explain: `${fmt(a)} × (${b} + ${c}) = ${fmt(a)} × 10 = ${fmt(ans)}。`,
      steps: ['合起來：', `${fmt(a)} × (${b} + ${c})`, '算：', `${fmt(a)} × 10 = ${fmt(ans)}`], end: `${fmt(ans)}。`,
    });
  },
  (rng) => {
    const [x, y] = rng.pick([[0.25, 4], [1.25, 8], [0.125, 8], [2.5, 4], [0.5, 2]]), z = rng.int(3, 37), ans = r4(x * y * z);
    return q({
      text: `用簡單的方法算：${fmt(x)} × ${z} × ${y} = ？`,
      ...decChoices(rng, ans, [r4(x * z + y), r4(ans * 10), r4(ans + y)]),
      hint: `${fmt(x)} × ${y} = ${fmt(x * y)}，先算這兩個。`,
      explain: `${fmt(x)} × ${y} = ${fmt(x * y)}，${fmt(x * y)} × ${z} = ${fmt(ans)}。`,
      steps: ['先湊整數：', `${fmt(x)} × ${y} = ${fmt(x * y)}`, '再乘：', `${fmt(x * y)} × ${z} = ${fmt(ans)}`], end: `${fmt(ans)}。`,
    });
  },
  (rng) => {
    let n; do n = rng.int(3, 9); while (n === 6);
    const k = rng.int(2, 5) * n, d = rng.int(2, 5), a = rng.int(1, d - 1);
    if (gcd(a, d) !== 1 || k % d) return ruleA.gen(rng);
    const ans = (k / d) * a + (k / d) * (d - a);
    return q({
      text: `用簡單的方法算：${k} × ${fvl(a, d)} + ${k} × ${fvl(d - a, d)} = ？`,
      ...N(rng, ans, [ans * 2, (k / d) * a, ans + d], '', 9999, 1),
      hint: `${fvl(a, d)} + ${fvl(d - a, d)} = 1。`,
      explain: `${k} × (${fvl(a, d)} + ${fvl(d - a, d)}) = ${k} × 1 = ${ans}。`,
      steps: ['合起來：', `${k} × (${fvl(a, d)} + ${fvl(d - a, d)})`, '括號裡是 1：', `${k} × 1 = ${ans}`], end: `${ans}。`,
    });
  },
]);

// ---------- 六下 ----------
const probB = mk('6b-prob', '可能性', [
  (rng) => {
    const r = rng.int(1, 6), b = rng.int(1, 6), y = rng.int(0, 4), cols = [['紅球', r], ['藍球', b], ['黃球', y]].filter((c) => c[1]);
    const tot = r + b + y, pickC = rng.pick(cols), [k, n] = [pickC[1], tot], g = gcd(k, n);
    const fc = fracChoices(rng, [k / g, n / g], [[k, n + 1], [1, cols.length], [n - k || 1, n]]);
    return q({
      text: `袋子裡有${cols.map(([c, x]) => ` ${x} 顆${c}`).join('、')}，閉著眼睛摸一顆。摸到${pickC[0]}的可能性是多少？`,
      choices: fc.choices, answer: fc.answer,
      hint: `${pickC[0]}的個數 ÷ 全部的個數。`,
      explain: `一共 ${n} 顆，${pickC[0]} ${k} 顆，可能性是 ${fvl(k / g, n / g)}。`,
      steps: ['全部：', `${n} 顆`, `${pickC[0]}：`, `${k} 顆 → ${fvl(k / g, n / g)}`], end: `${fvl(k / g, n / g)}。`,
    });
  },
  (rng) => {
    const [ev, ans] = rng.pick([
      ['擲一顆骰子，擲出 7 點', '不可能'], ['明天太陽從東邊升起', '一定會'], ['擲一枚硬幣，出現正面', '可能會'],
      ['袋子裡只有紅球，摸到紅球', '一定會'], ['袋子裡只有紅球，摸到藍球', '不可能'], ['擲一顆骰子，擲出雙數', '可能會'],
    ]);
    return q({
      text: `「${ev}」這件事，是「一定會」、「可能會」還是「不可能」？`,
      ...T(rng, ans, ['一定會', '可能會', '不可能', '每次都一樣多']),
      hint: '想一想：每次都會發生？有時候會？還是絕對不會？',
      explain: `${ev}：${ans}。`,
      steps: ['判斷：', ans], end: `${ans}。`,
    });
  },
  (rng) => {
    const n = 6, want = rng.pick([['大於 4', [5, 6]], ['是 3 的倍數', [3, 6]], ['是單數', [1, 3, 5]], ['小於 3', [1, 2]], ['是 1', [1]]]), k = want[1].length, g = gcd(k, n);
    const fc = fracChoices(rng, [k / g, n / g], [[k, n + 1], [1, k + 1], [n - k, n]]);
    return q({
      text: `擲一顆骰子（1～6 點），點數「${want[0]}」的可能性是多少？`,
      choices: fc.choices, answer: fc.answer,
      hint: '先找出符合的點數有哪些。',
      explain: `符合的有 ${want[1].join('、')}，共 ${k} 種，6 種裡占 ${fvl(k / g, n / g)}。`,
      steps: ['符合的點數：', want[1].join('、'), '可能性：', `${k} ÷ 6 → ${fvl(k / g, n / g)}`], end: `${fvl(k / g, n / g)}。`,
    });
  },
]);

const chartB = mk('6b-chart', '選擇適合的統計圖', [
  (rng) => {
    const [t, ans] = rng.pick([
      ['一年中每個月的氣溫變化', '折線圖'], ['小朋友身高一年一年的變化', '折線圖'],
      ['各班捐發票的張數比較', '長條圖'], ['四種水果的銷售量比較', '長條圖'],
      ['零用錢花在各項目上占全部的百分之幾', '圓形圖'], ['全班喜歡的運動各占全班的比例', '圓形圖'],
    ]);
    return q({
      text: `想要呈現「${t}」，用哪一種統計圖最適合？`,
      ...T(rng, ans, ['長條圖', '折線圖', '圓形圖', '統計表']),
      hint: '比大小用長條圖；看變化（漲跌）用折線圖；看占全部的多少用圓形圖。',
      explain: `「${t}」最適合用${ans}。`,
      steps: ['比數量：', '長條圖', '看變化：', '折線圖', '看比例：', '圓形圖'], end: `${ans}。`,
    });
  },
  (rng) => {
    const parts = rng.pick([[50, 25, 25], [40, 30, 20, 10], [45, 35, 20], [60, 25, 15]]), tot = rng.pick([200, 400, 500, 800, 1000]), k = rng.int(0, parts.length - 1), ans = (tot * parts[k]) / 100;
    const names = ['書籍', '文具', '點心', '存起來'].slice(0, parts.length);
    return q({
      text: `${pup(rng)}的零用錢一共 ${tot} 元，用途如表。花在「${names[k]}」的是多少元？`,
      visual: table(names, [parts.map((p) => `${p}%`)]),
      ...N(rng, ans, [parts[k], ans + 10, tot - ans], ' 元', 99999, 1),
      hint: `${tot} × ${parts[k]}%。`,
      explain: `${tot} × ${parts[k]} ÷ 100 = ${ans} 元。`,
      steps: ['百分率：', `${parts[k]}% = ${fmt(parts[k] / 100)}`, '金額：', `${tot} × ${fmt(parts[k] / 100)} = ${ans}`], end: `${ans} 元。`,
    });
  },
  (rng) => {
    const parts = rng.pick([[50, 25, 25], [40, 30, 20, 10], [45, 35, 20], [60, 25, 15]]), k = rng.int(0, parts.length - 1), ans = (360 * parts[k]) / 100;
    return q({
      text: `畫圓形圖時，占全部 ${parts[k]}% 的那一塊扇形，圓心角是幾度？`,
      ...N(rng, ans, [parts[k], ans + 18, 180 - ans > 0 ? 180 - ans : ans + 36].filter((x) => x !== ans), ' 度', 360, 1),
      hint: '整個圓是 360 度，就是 100%。',
      explain: `360 × ${parts[k]}% = ${ans} 度。`,
      steps: ['整圓 100%：', '360 度', `${parts[k]}%：`, `360 × ${fmt(parts[k] / 100)} = ${ans}`], end: `${ans} 度。`,
    });
  },
]);

const patB = mk('6b-pattern', '規律問題', [
  (rng) => {
    const n = rng.int(6, 20), ans = 3 * n + 1;
    return q({
      text: `用火柴排正方形，排成一排（相鄰的共用一根）：1 個要 4 根，2 個要 7 根，3 個要 10 根……排 ${n} 個正方形要幾根？`,
      ...N(rng, ans, [4 * n, 3 * n, ans + 3], ' 根', 999, 1),
      hint: '每多一個正方形，多幾根？',
      explain: `第一個 4 根，之後每個多 3 根：4 + 3 × ${n - 1} = ${ans} 根。`,
      steps: ['第 1 個：', '4 根', '每多 1 個：', '+ 3 根', `${n} 個：`, `4 + 3 × ${n - 1} = ${ans}`], end: `${ans} 根。`,
    });
  },
  (rng) => {
    const a = rng.int(1, 9), d = rng.int(2, 7), n = rng.int(10, 30), ans = a + (n - 1) * d;
    return q({
      text: `${a}、${a + d}、${a + 2 * d}、${a + 3 * d}、……照這樣排下去，第 ${n} 個數是多少？`,
      ...N(rng, ans, [a + n * d, ans - d, n * d], '', 9999, 1),
      hint: `每次多 ${d}，第 ${n} 個比第 1 個多了幾個 ${d}？`,
      explain: `第 ${n} 個 = ${a} + ${d} × ${n - 1} = ${ans}。`,
      steps: ['每次多：', `${d}`, `第 ${n} 個：`, `${a} + ${d} × ${n - 1} = ${ans}`], end: `${ans}。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 15), ans = n * n;
    return q({
      text: `用圍棋排正方形：第 1 個 1 顆，第 2 個 4 顆，第 3 個 9 顆……第 ${n} 個要幾顆？`,
      ...N(rng, ans, [4 * n, 2 * n, ans + n], ' 顆', 999, 1),
      hint: '1 = 1 × 1，4 = 2 × 2，9 = 3 × 3。',
      explain: `第 ${n} 個是 ${n} × ${n} = ${ans} 顆。`,
      steps: ['找規律：', '1×1、2×2、3×3…', `第 ${n} 個：`, `${n} × ${n} = ${ans}`], end: `${ans} 顆。`,
    });
  },
]);

export default { a: [sectorA, ruleA], b: [probB, chartB, patB] };
