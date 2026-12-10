// 資優數學專區・四年級（50 題）：每題三種變化，出題時隨機挑一種
import { Q, mkP, htab, sum, range, NAMES, ss, orderQ, matchQ, uniqueTruth, perms, clockFace, pourSteps, gcd } from './gkit.js';

const P = mkP(4);
const two = (rng) => rng.sample(NAMES, 2);
const WK = ['日', '一', '二', '三', '四', '五', '六'];
const C = (n, k) => (k === 0 ? 1 : (C(n, k - 1) * (n - k + 1)) / k);

// ======================= 找規律 =======================
const patArith = P('pat-arith', '找規律', '等差數列', 3, [
  (rng) => {
    const a = rng.int(5, 50), d = rng.int(4, 15), n = rng.int(30, 99), ans = a + d * (n - 1);
    return Q(rng, {
      text: `一列數：${range(0, 3).map((i) => a + d * i).join('、')}……第 ${n} 個數是多少？`,
      ans, traps: [a + d * n, d * n, ans - d, ans + 1],
      hints: [`每次加 ${d}，第 ${n} 個要加 ${n - 1} 次。`, `${a} + ${d} × ${n - 1}。`],
      explain: `${a} + ${d} × ${n - 1} = ${ans}。`,
      steps: ss('第 n 個 = 第 1 個 + 公差 × (n − 1)：', `${a} + ${d} × ${n - 1}`, '算算看：', `${a} + ${d * (n - 1)} = ${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(5, 50), d = rng.int(4, 15), n = rng.int(20, 80), x = rng.int(3, n - 3), v = a + d * (x - 1);
    return Q(rng, {
      text: `一列數：${range(0, 3).map((i) => a + d * i).join('、')}……${v} 是這列數的第幾個？`,
      ans: x, traps: [x + 1, x - 1, Math.floor(v / d), Math.floor((v - a) / d)],
      hints: [`${v} 比 ${a} 多 ${v - a}。`, `${v - a} ÷ ${d} = ${x - 1}，加了 ${x - 1} 次。`],
      explain: `(${v} − ${a}) ÷ ${d} + 1 = ${x}。`,
      steps: ss('多了：', `${v} − ${a} = ${v - a}`, '加了幾次：', `${v - a} ÷ ${d} = ${x - 1}`, '第幾個：', `${x - 1} + 1 = ${x}`),
      end: `第 ${x} 個。`,
    });
  },
  (rng) => {
    const d = rng.int(3, 9), a5 = rng.int(30, 80), k = rng.int(12, 30), ans = a5 + d * (k - 5);
    return Q(rng, {
      text: `一列等差數列（每次加的數都一樣），第 5 個數是 ${a5}，第 6 個數是 ${a5 + d}。第 ${k} 個數是多少？`,
      ans, traps: [ans + d, ans - d, a5 * k / 5 === Math.floor(a5 * k / 5) ? a5 * k / 5 : ans + 1, d * k],
      hints: [`公差是 ${d}。`, `從第 5 個到第 ${k} 個，加 ${k - 5} 次。`],
      explain: `${a5} + ${d} × ${k - 5} = ${ans}。`,
      steps: ss('公差：', `${a5 + d} − ${a5} = ${d}`, `第 5 到第 ${k} 個：`, `加 ${k - 5} 次`, '算算看：', `${a5} + ${d} × ${k - 5} = ${ans}`),
      end: `${ans}。`,
    });
  },
]);

const patUnit = P('pat-unit', '找規律', '個位數字', 3, [
  (rng) => {
    const b = rng.pick([2, 3, 7, 8]), n = rng.int(10, 60), cyc = range(1, 4).map((k) => (b ** k) % 10), ans = cyc[(n - 1) % 4];
    return Q(rng, {
      text: `${n} 個 ${b} 連乘（${b} × ${b} × …… × ${b}），乘積的個位數字是多少？`,
      ans, traps: range(0, 9).filter((x) => x !== ans && cyc.includes(x)).concat([b, 0, 5]),
      hints: [`看個位：${b}、${cyc[1]}、${cyc[2]}、${cyc[3]}、${cyc[0]}……每 4 個一輪。`, `${n} ÷ 4 = ${Math.floor(n / 4)} 餘 ${n % 4}。`],
      explain: `個位 ${cyc.join('、')} 循環，${n} ÷ 4 餘 ${n % 4}，對到第 ${(n - 1) % 4 + 1} 個：${ans}。`,
      steps: ss('個位的循環：', cyc.join('、'), '幾輪：', `${n} ÷ 4 = ${Math.floor(n / 4)} 餘 ${n % 4}`, '對到：', `${ans}`),
      end: `個位是 ${ans}。`,
    });
  },
  (rng) => {
    const b = rng.pick([4, 9]), n = rng.int(10, 60), cyc = [b, (b * b) % 10], ans = cyc[(n - 1) % 2];
    return Q(rng, {
      text: `${n} 個 ${b} 連乘，乘積的個位數字是多少？`,
      ans, traps: [cyc[n % 2], 0, 5, 1, 6].filter((x) => x !== ans),
      hints: [`${b} × ${b} = ${b * b}，個位 ${cyc[1]}。`, `個位 ${cyc.join('、')} 輪流出現。`],
      explain: `個位 ${cyc.join('、')} 兩個一輪，${n} 是${n % 2 ? '單' : '雙'}數：${ans}。`,
      steps: ss('循環：', cyc.join('、'), `${n} 是${n % 2 ? '單' : '雙'}數：`, `${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 20), ans = n >= 5 ? 0 : 1;
    return Q(rng, {
      text: `1 × 2 × 3 × …… × ${n}（從 1 乘到 ${n}），乘積的個位數字是多少？`,
      ans, traps: [5, 2, 6, 4, 8],
      hints: ['乘到 2 和 5 的時候會發生什麼事？', '2 × 5 = 10，個位變成 0。'],
      explain: `裡面有 2 和 5，2 × 5 = 10，之後個位一直是 0。`,
      steps: ss('有 2 和 5：', '2 × 5 = 10', '個位：', '0，再乘什麼都是 0'),
      end: '個位是 0。',
    });
  },
]);

const patDots = P('pat-dots', '找規律', '點點圖形數', 3, [
  (rng) => {
    const n = rng.int(6, 20), ans = (n * (n + 1)) / 2;
    return Q(rng, {
      text: `用圓點排三角形：第 1 個 1 點，第 2 個 3 點，第 3 個 6 點，第 4 個 10 點……第 ${n} 個有幾點？`,
      ans, traps: [n * n, ans + n, ans - n, n * (n + 1)],
      hints: ['每次多加的點數是 2、3、4……', `第 ${n} 個是 1 + 2 + …… + ${n}。`],
      explain: `1 + 2 + …… + ${n} = ${n} × ${n + 1} ÷ 2 = ${ans}。`,
      steps: ss('規律：', '1、1+2、1+2+3……', `第 ${n} 個：`, `${n} × ${n + 1} ÷ 2 = ${ans}`),
      end: `${ans} 點。`,
    });
  },
  (rng) => {
    const n = rng.int(6, 20), ans = 4 * (n - 1);
    return Q(rng, {
      text: `用圓點排成空心正方形（只排外框），每邊 ${n} 個點。一共有幾個點？`,
      ans, traps: [4 * n, n * n, ans + 1, 4 * n - 2],
      hints: ['四個角上的點被兩邊共用。', `4 × ${n} 要扣掉重複的 4 個角。`],
      explain: `${n} × 4 − 4 = ${ans} 點。`,
      steps: ss('每邊相加：', `${n} × 4 = ${4 * n}`, '角重複算了：', `${4 * n} − 4 = ${ans}`),
      end: `${ans} 點。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 15), ans = n * n;
    return Q(rng, {
      text: `第 1 個圖形 1 個方塊，第 2 個多加一圈 L 形變成 4 個，第 3 個 9 個……第 ${n} 個比第 ${n - 1} 個多幾個方塊？`,
      ans: 2 * n - 1, traps: [2 * n, n, 2 * n + 1, ans],
      hints: [`第 ${n} 個是 ${n} × ${n}。`, `${n * n} − ${(n - 1) * (n - 1)}。`],
      explain: `${n * n} − ${(n - 1) ** 2} = ${2 * n - 1} 個（也就是第 ${n} 個單數）。`,
      steps: ss('第 n 個：', 'n × n', '相減：', `${n * n} − ${(n - 1) ** 2} = ${2 * n - 1}`),
      end: `多 ${2 * n - 1} 個。`,
    });
  },
]);

const patMul = P('pat-mul', '找規律', '有趣的乘法', 3, [
  (rng) => {
    const n = rng.int(5, 8), ones = '1'.repeat(n), ans = BigInt(ones) ** 2n;
    return Q(rng, {
      text: `11 × 11 = 121，111 × 111 = 12321，1111 × 1111 = 1234321。${ones} × ${ones} 是多少？`,
      ans: Number(ans), traps: [Number(ans) + 1000, Number(ans) - 10, Number('1'.repeat(2 * n - 1)), Number(ans) + 1], max: 1e16,
      hints: [`有 ${n} 個 1，答案從 1 數到 ${n} 再數回來。`, `${range(1, n).join('')}${range(1, n - 1).reverse().join('')}。`],
      explain: `${ones} × ${ones} = ${ans}。`,
      steps: ss('規律：', `1 數到 ${n} 再數回 1`, '答案：', `${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(1, 9), b = 10 - a, t = rng.int(1, 9), x = t * 10 + a, y = t * 10 + b, ans = x * y;
    return Q(rng, {
      text: `速算祕訣：十位相同、個位加起來是 10 的兩個數相乘，例如 23 × 27 = 621（2 × 3 = 6，3 × 7 = 21）。${x} × ${y} 是多少？`,
      ans, traps: [ans + 10, ans - 100, t * t * 100 + a * b, ans + 100], max: 9999,
      hints: [`前面：${t} × ${t + 1} = ${t * (t + 1)}。`, `後面：${a} × ${b} = ${a * b}（要寫成兩位）。`],
      explain: `${t} × ${t + 1} = ${t * (t + 1)}，${a} × ${b} = ${String(a * b).padStart(2, '0')}，答案 ${ans}。`,
      steps: ss('十位 × (十位 + 1)：', `${t} × ${t + 1} = ${t * (t + 1)}`, '個位相乘：', `${a} × ${b} = ${String(a * b).padStart(2, '0')}`, '接起來：', `${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(11, 99), ans = a * 101;
    return Q(rng, {
      text: `任何兩位數乘 101，會把自己寫兩遍，例如 37 × 101 = 3737。${a} × 101 + ${a} × 9900 是多少？`,
      ans: a * 10001, traps: [ans, a * 1001, a * 10001 + 1, a * 100001], max: 9999999,
      hints: [`101 + 9900 = 10001。`, `${a} × 10001 會怎樣？`],
      explain: `${a} × (101 + 9900) = ${a} × 10001 = ${a * 10001}。`,
      steps: ss('合起來：', `${a} × (101 + 9900) = ${a} × 10001`, '答案：', `${a * 10001}`),
      end: `${a * 10001}。`,
    });
  },
]);

const patDate = P('pat-date', '找規律', '日期推算', 3, [
  (rng) => {
    const MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const m = rng.int(1, 10), w = rng.int(0, 6), m2 = m + rng.int(1, 2), d2 = rng.int(1, 28);
    const days = sum(MD.slice(m - 1, m2 - 1)) + d2 - 1, ans = WK[(w + days) % 7];
    return Q(rng, {
      text: `某一年（不是閏年）${m} 月 1 日是星期${WK[w]}。同一年 ${m2} 月 ${d2} 日是星期幾？`,
      ans: `星期${ans}`, wrongs: WK.map((x) => `星期${x}`),
      hints: [`先算從 ${m} 月 1 日到 ${m2} 月 ${d2} 日過了幾天。`, `${range(m, m2 - 1).map((x) => `${x} 月有 ${MD[x - 1]} 天`).join('、')}。`],
      explain: `過了 ${days} 天，${days} ÷ 7 = ${Math.floor(days / 7)} 餘 ${days % 7}，星期${WK[w]}往後 ${days % 7} 天：星期${ans}。`,
      steps: ss('過了幾天：', `${range(m, m2 - 1).map((x) => MD[x - 1]).join(' + ')} + ${d2 - 1} = ${days}`, '7 天一輪：', `${days} ÷ 7 = ${Math.floor(days / 7)} 餘 ${days % 7}`, '答案：', `星期${ans}`),
      end: `星期${ans}。`,
    });
  },
  (rng) => {
    const w = rng.int(0, 6), ans = WK[(w + 1) % 7];
    return Q(rng, {
      text: `今年（365 天）的 1 月 1 日是星期${WK[w]}。明年的 1 月 1 日是星期幾？`,
      ans: `星期${ans}`, wrongs: WK.map((x) => `星期${x}`),
      hints: ['365 天是幾個星期多幾天？', '365 ÷ 7 = 52 餘 1。'],
      explain: `365 ÷ 7 = 52 餘 1，往後 1 天：星期${ans}。`,
      steps: ss('一年：', '365 ÷ 7 = 52 餘 1', '往後 1 天：', `星期${ans}`),
      end: `星期${ans}。`,
    });
  },
  (rng) => {
    const w = rng.int(0, 6), n = rng.int(100, 400), ans = WK[((w - n) % 7 + 7) % 7];
    return Q(rng, {
      text: `今天是星期${WK[w]}。${n} 天前是星期幾？`,
      ans: `星期${ans}`, wrongs: WK.map((x) => `星期${x}`),
      hints: [`${n} ÷ 7 = ${Math.floor(n / 7)} 餘 ${n % 7}。`, `往前數 ${n % 7} 天。`],
      explain: `餘 ${n % 7}，星期${WK[w]}往前 ${n % 7} 天：星期${ans}。`,
      steps: ss('7 天一輪：', `${n} ÷ 7 = ${Math.floor(n / 7)} 餘 ${n % 7}`, '往前數：', `星期${ans}`),
      end: `星期${ans}。`,
    });
  },
]);

const patHalf = P('pat-half', '找規律', '一半再一半', 3, [
  (rng) => {
    const n = rng.int(3, 6), d = 2 ** n;
    return Q(rng, {
      text: `2分之1 + 4分之1 + 8分之1 + …… + ${d}分之1 = ？`,
      frac: [d - 1, d], wrongs: [[1, 1], [d - 2, d], [n, d], [1, d]],
      hints: ['想像一個蛋糕：先吃一半，再吃剩下的一半……', `剩下的只有最後的 ${d}分之1。`],
      explain: `1 − ${d}分之1 = ${d}分之${d - 1}。`,
      steps: ss('全部是 1，還差：', `${d}分之1`, '所以：', `1 − ${d}分之1 = ${d}分之${d - 1}`),
      end: `${d}分之${d - 1}。`,
    });
  },
  (rng) => {
    const L = rng.pick([64, 128, 256, 32]), n = rng.int(2, Math.log2(L) - 1), ans = L / 2 ** n;
    return Q(rng, {
      text: `一條 ${L} 公分的緞帶，每次剪掉一半，丟掉其中一段。剪了 ${n} 次以後，剩下的緞帶有幾公分？`,
      ans, traps: [ans * 2, ans / 2, L - 2 * n, L / n === Math.floor(L / n) ? L / n : ans + 1], unit: ' 公分',
      hints: ['每剪一次，長度變一半。', `${L} → ${L / 2} → ……`],
      explain: `${range(0, n).map((k) => L / 2 ** k).join(' → ')}，剩 ${ans} 公分。`,
      steps: ss('每次一半：', range(0, n).map((k) => L / 2 ** k).join(' → ')),
      end: `${ans} 公分。`,
    });
  },
  (rng) => {
    const d = rng.int(10, 30), n = rng.int(3, 6), ans = 2 ** n;
    return Q(rng, {
      text: `池塘裡的荷葉每天增加 1 倍（變成 2 倍）。第 ${d} 天剛好長滿整個池塘。第幾天時荷葉只蓋住池塘的 ${ans}分之1？`,
      ans: d - n, traps: [Math.floor(d / ans) || 1, d - 1, d - n - 1, d - n + 1], unit: ' 天',
      hints: ['倒過來想：前一天是一半。', `${ans}分之1，要往前倒 ${n} 天。`],
      explain: `第 ${d} 天滿，第 ${d - 1} 天一半……往前 ${n} 天是 ${ans}分之1：第 ${d - n} 天。`,
      steps: ss('往前一天就一半：', range(0, n).map((k) => `第 ${d - k} 天：${2 ** k === 1 ? '滿' : `${2 ** k}分之1`}`).join('<br>')),
      end: `第 ${d - n} 天。`,
    });
  },
]);

const patNine = P('pat-nine', '找規律', '9 的祕密', 3, [
  (rng) => {
    const k = rng.int(12, 111), n = 9 * k, ds = String(n).split('').reduce((a, b) => a + +b, 0);
    return Q(rng, {
      text: `把 ${n} 的每一位數字加起來，得到 ${ds}；再把 ${ds} 的數字加起來……一直加到只剩一位數。最後是多少？`,
      ans: 9, traps: [ds % 10, ds, 0, 1].filter((x) => x !== 9),
      hints: [`${n} 是 9 的倍數嗎？`, '9 的倍數，數字一直加，最後都是 9。'],
      explain: `${n} = 9 × ${k}，是 9 的倍數，數字加到最後是 9。`,
      steps: ss('數字和：', `${String(n).split('').join(' + ')} = ${ds}`, '再加：', `${String(ds).split('').join(' + ')} → … → 9`),
      end: '是 9。',
    });
  },
  (rng) => {
    for (;;) {
      const a = rng.int(1000, 9999), s = String(a).split('').reduce((x, y) => x + +y, 0), r = a % 9;
      if (r === 0) continue;
      return Q(rng, {
        text: `${a} 除以 9，餘數是多少？（祕訣：數字加起來）`,
        ans: r, traps: [(r + 1) % 9 || 9 - 1, s % 10, (r + 3) % 9 || 2, a % 10].filter((x) => x !== r),
        hints: ['一個數除以 9 的餘數，等於它的數字和除以 9 的餘數。', `${String(a).split('').join(' + ')} = ${s}。`],
        explain: `數字和 ${s}，${s} ÷ 9 餘 ${r}，所以餘數是 ${r}。`,
        steps: ss('數字和：', `${s}`, '再除以 9：', `${s} ÷ 9 = ${Math.floor(s / 9)} 餘 ${s % 9}`),
        end: `餘 ${r}。`,
      });
    }
  },
  (rng) => {
    for (;;) {
      const x = rng.int(1, 9), base = rng.int(100, 999), digits = [...String(base), '□'];
      const s = String(base).split('').reduce((a, b) => a + +b, 0), ans = (9 - (s % 9)) % 9;
      if (ans === 0) continue;
      return Q(rng, {
        text: `${base}□ 是 9 的倍數（□ 是一個數字，不是 0）。□ 是多少？${x ? '' : ''}`,
        ans, traps: [(ans + 1) % 10, ans - 1 || 9, (ans + 3) % 10, 9 - ans || 9].filter((y) => y !== ans && y !== 0),
        hints: ['9 的倍數，數字和也是 9 的倍數。', `${base} 的數字和是 ${s}。`],
        explain: `${s} + □ 要是 9 的倍數：□ = ${ans}。${digits.length ? '' : ''}`,
        steps: ss('數字和：', `${String(base).split('').join(' + ')} + □ = ${s} + □`, '湊成 9 的倍數：', `${s} + ${ans} = ${s + ans}`),
        end: `□ = ${ans}。`,
      });
    }
  },
]);

const patAngle = P('pat-angle', '找規律', '時針和分針', 3, [
  (rng) => {
    const h = rng.int(1, 11), a = Math.min(30 * h, 360 - 30 * h);
    return Q(rng, {
      text: `${h} 點整時，時針和分針的夾角（比較小的那個）是幾度？`,
      visual: clockFace(h, 0),
      ans: a, traps: [30 * h === a ? 360 - a : 30 * h, a + 30, a - 30 || 15, h * 6], unit: ' 度', max: 360,
      hints: ['鐘面一圈 360 度，分成 12 大格，每格幾度？', `每格 30 度，相差 ${Math.min(h, 12 - h)} 格。`],
      explain: `${Math.min(h, 12 - h)} × 30 = ${a} 度。`,
      steps: ss('每大格：', '360 ÷ 12 = 30 度', '相差：', `${Math.min(h, 12 - h)} 格`, '夾角：', `${Math.min(h, 12 - h)} × 30 = ${a}`),
      end: `${a} 度。`,
    });
  },
  (rng) => {
    const h = rng.int(1, 11), m = 30, hp = 30 * h + 15, mp = 180, raw = Math.abs(hp - mp), a = Math.min(raw, 360 - raw);
    return Q(rng, {
      text: `${h} 點 30 分時，時針和分針的夾角（比較小的那個）是幾度？（時針半小時走 15 度）`,
      visual: clockFace(h, m),
      ans: a, traps: [a + 15, Math.abs(a - 15) || 30, a + 30, Math.abs(30 * h - 180) || 45], unit: ' 度', max: 360,
      hints: ['分針指著 6，在 180 度的位置。', `時針在 ${h} 和 ${h % 12 + 1} 中間，是 ${30 * h} + 15 = ${hp} 度。`],
      explain: `時針 ${hp} 度、分針 180 度，相差 ${raw} 度，夾角 ${a} 度。`,
      steps: ss('分針位置：', '180 度', '時針位置：', `${30 * h} + 15 = ${hp} 度`, '相差：', `${a} 度`),
      end: `${a} 度。`,
    });
  },
  (rng) => {
    const t = rng.int(10, 60), ans = t * 6;
    return Q(rng, {
      text: `分針 1 分鐘轉幾度？過了 ${t} 分鐘，分針轉了幾度？`,
      ans: ans % 360 === 0 ? 360 : ans, traps: [t * 30, t * 5, ans + 6, ans - 6], unit: ' 度', max: 999,
      hints: ['分針 60 分鐘轉一圈 360 度。', '360 ÷ 60 = 6。'],
      explain: `每分鐘 6 度，${t} × 6 = ${ans} 度。`,
      steps: ss('每分鐘：', '360 ÷ 60 = 6 度', `${t} 分鐘：`, `${t} × 6 = ${ans}`),
      end: `${ans} 度。`,
    });
  },
]);

const patTriNum = P('pat-trirow', '找規律', '數字三角形', 3, [
  (rng) => {
    const n = rng.int(5, 15), first = (n * (n - 1)) / 2 + 1;
    return Q(rng, {
      text: `把 1、2、3……排成三角形：第 1 行 1 個數，第 2 行 2 個數（2、3），第 3 行 3 個數（4、5、6）……第 ${n} 行的第一個數是多少？`,
      ans: first, traps: [first + n, first - 1, (n * (n + 1)) / 2, n * n],
      hints: [`前 ${n - 1} 行一共有幾個數？`, `1 + 2 + …… + ${n - 1} = ${first - 1}。`],
      explain: `前 ${n - 1} 行有 ${first - 1} 個數，第 ${n} 行從 ${first} 開始。`,
      steps: ss('前面的數：', `1 + 2 + … + ${n - 1} = ${first - 1}`, '下一個：', `${first}`),
      end: `${first}。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 15), last = (n * (n + 1)) / 2;
    return Q(rng, {
      text: `把 1、2、3……排成三角形：第 1 行 1 個，第 2 行 2 個，第 3 行 3 個……第 ${n} 行的最後一個數是多少？`,
      ans: last, traps: [last - n, last + 1, n * n, last + n],
      hints: [`到第 ${n} 行為止，一共排了幾個數？`, `1 + 2 + …… + ${n}。`],
      explain: `1 + 2 + …… + ${n} = ${last}。`,
      steps: ss('排到第 n 行：', `1 + 2 + … + ${n}`, '答案：', `${last}`),
      end: `${last}。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 10), ans = n ** 3;
    return Q(rng, {
      text: `把單數排成三角形：第 1 行 1，第 2 行 3、5，第 3 行 7、9、11……每一行的和是 1、8、27……第 ${n} 行的和是多少？`,
      ans, traps: [n * n, ans + n, ans - n, n * n * 2], max: 99999,
      hints: ['1 = 1 × 1 × 1，8 = 2 × 2 × 2，27 = 3 × 3 × 3。', `第 ${n} 行是 ${n} × ${n} × ${n}。`],
      explain: `${n} × ${n} × ${n} = ${ans}。`,
      steps: ss('規律：', '第 n 行和 = n × n × n', `第 ${n} 行：`, `${n} × ${n} × ${n} = ${ans}`),
      end: `${ans}。`,
    });
  },
]);

const patSeq2 = P('pat-seq2', '找規律', '找出規則', 3, [
  (rng) => {
    const a = rng.int(1, 5), list = [a]; for (let i = 1; i < 7; i++) list.push(list[i - 1] * 2 + 1);
    return Q(rng, {
      text: `找規律：${list.slice(0, 5).join('、')}、□。□ 是多少？`,
      ans: list[5], traps: [list[4] * 2, list[4] + (list[4] - list[3]), list[5] + 1, list[4] * 2 + 2],
      hints: ['試試「乘 2」再調整。', `${list[0]} × 2 + 1 = ${list[1]}。`],
      explain: `每次乘 2 再加 1：${list[4]} × 2 + 1 = ${list[5]}。`,
      steps: ss('規則：', '× 2 + 1', '下一個：', `${list[4]} × 2 + 1 = ${list[5]}`),
      end: `${list[5]}。`,
    });
  },
  (rng) => {
    const n = rng.int(1, 4), list = range(n, n + 6).map((k) => k * k + 1);
    return Q(rng, {
      text: `找規律：${list.slice(0, 5).join('、')}、□。□ 是多少？`,
      ans: list[5], traps: [list[5] - 1, list[5] + 1, list[4] + (list[4] - list[3]), list[5] + 2],
      hints: ['看看每個數減 1 以後是什麼。', `${list[0] - 1}、${list[1] - 1}、${list[2] - 1}……是誰乘自己？`],
      explain: `都是「自己乘自己再加 1」：${n + 5} × ${n + 5} + 1 = ${list[5]}。`,
      steps: ss('每個數減 1：', list.slice(0, 5).map((x) => x - 1).join('、'), '是：', range(n, n + 4).map((k) => `${k}×${k}`).join('、'), '下一個：', `${n + 5} × ${n + 5} + 1 = ${list[5]}`),
      end: `${list[5]}。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 9), b = rng.int(20, 60), list = []; for (let i = 0; i < 8; i++) list.push(i % 2 ? b - 3 * ((i - 1) / 2) : a + 4 * (i / 2));
    return Q(rng, {
      text: `找規律（單數位置和雙數位置各有規則）：${list.slice(0, 6).join('、')}、□。□ 是多少？`,
      ans: list[6], traps: [list[7], list[5] - 3, list[6] + 4, list[6] - 1].filter((x) => x >= 0),
      hints: ['第 1、3、5 個數放在一起看。', `${list[0]}、${list[2]}、${list[4]}，每次加 4。`],
      explain: `單數位置：${list[0]}、${list[2]}、${list[4]}、${list[6]}（每次加 4）。`,
      steps: ss('單數位置：', `${list[0]}、${list[2]}、${list[4]}`, '雙數位置：', `${list[1]}、${list[3]}、${list[5]}`, '第 7 個：', `${list[4]} + 4 = ${list[6]}`),
      end: `${list[6]}。`,
    });
  },
]);

// ======================= 邏輯推理 =======================
const logMatch = P('log-match', '邏輯推理', '配對推理', 3, [
  (rng) => matchQ(rng, {
    n: 4, people: NAMES, things: ['消防員', '警察', '醫生', '老師', '廚師'],
    story: (p, t) => `${p}長大想當的分別是：${t}（都不一樣）。`,
    not: (p, t) => `${p}不想當${t}`, ask: (p) => `${p}想當什麼？`, askT: (t) => `誰想當${t}？`,
  }),
  (rng) => matchQ(rng, {
    n: 4, people: NAMES, things: ['一樓', '二樓', '三樓', '四樓', '五樓'],
    story: (p, t) => `${p}分別住在${t}（每層一個）。`,
    not: (p, t) => `${p}不住${t}`, is: (p, t) => `${p}住${t}`, ask: (p) => `${p}住幾樓？`, askT: (t) => `誰住${t}？`,
  }),
  (rng) => matchQ(rng, {
    n: 4, people: NAMES, things: ['蘋果', '香蕉', '葡萄', '西瓜', '草莓'],
    story: (p, t) => `${p}各帶了一種水果：${t}（都不一樣）。`,
    not: (p, t) => `${p}沒帶${t}`, ask: (p) => `${p}帶了什麼？`, askT: (t) => `誰帶了${t}？`,
  }),
]);

function liar(rng, mode, nPeople) {
  for (;;) {
    const ps = rng.sample(NAMES, nPeople);
    const kinds = [
      (a) => [`「是${ps[a]}。」`, (c) => c === a],
      (a) => [`「不是${ps[a]}。」`, (c) => c !== a],
      (a, me) => [`「不是我。」`, (c) => c !== me],
      (a, me) => [`「是${ps[a]}或${ps[(a + 1) % nPeople]}。」`, (c) => c === a || c === (a + 1) % nPeople],
    ];
    const st = ps.map((_, me) => rng.pick(kinds)(rng.int(0, nPeople - 1), me));
    const r = uniqueTruth(nPeople, range(0, nPeople - 1), st.map((x) => x[1]), mode);
    if (!r) continue;
    const t = r.truth(r.c);
    return Q(rng, {
      text: `比賽的冠軍是 ${ps.join('、')} 其中一個。${ps.map((p, i) => `${p}說：${st[i][0]}`).join('')}${mode === 'oneTrue' ? '只有一個人說真話' : '只有一個人說假話'}。冠軍是誰？`,
      ans: ps[r.c], wrongs: ps,
      hints: ['一個一個假設誰是冠軍，再數真話有幾句。', mode === 'oneTrue' ? '真話剛好 1 句才對。' : `真話剛好 ${nPeople - 1} 句才對。`],
      explain: `冠軍是${ps[r.c]}時：${ps.map((p, i) => `${p}${t[i] ? '真' : '假'}`).join('、')}，符合。`,
      steps: ps.map((p, c) => ({ say: c ? '' : '一個一個假設：', eq: `${p}是冠軍：真話 ${r.truth(c).filter(Boolean).length} 句 ${c === r.c ? '✓' : '✗'}` })),
      end: `冠軍是${ps[r.c]}。`,
    });
  }
}
const logLiar = P('log-liar', '邏輯推理', '真話和假話', 3, [
  (rng) => liar(rng, 'oneTrue', 4),
  (rng) => liar(rng, 'oneFalse', 4),
  (rng) => liar(rng, rng.pick(['oneTrue', 'oneFalse']), 5),
]);

const logCrypt = P('log-crypt', '邏輯推理', '算式謎', 3, [
  (rng) => {
    const sols = []; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) if (a !== b) { const s = (10 * a + b) + (10 * b + a); if (s >= 100) sols.push([a, b, s]); }
    const [a, b, s] = rng.pick(sols), cnt = sols.filter((x) => x[2] === s).length;
    return Q(rng, {
      text: `AB + BA = ${s}（A、B 是不同的數字，A 和 B 都不是 0）。A + B 是多少？${cnt ? '' : ''}`,
      ans: a + b, traps: [a + b + 1, a + b - 1, Math.floor(s / 10), s % 10 + 10],
      hints: ['AB = A × 10 + B，BA = B × 10 + A。', 'AB + BA = (A + B) × 11。'],
      explain: `(A + B) × 11 = ${s}，A + B = ${s / 11}。`,
      steps: ss('拆開：', 'AB + BA = A×10 + B + B×10 + A', '整理：', '= (A + B) × 11', '所以：', `A + B = ${s} ÷ 11 = ${a + b}`),
      end: `A + B = ${a + b}。`,
    });
  },
  (rng) => {
    const k = rng.pick([4, 9]), x = k === 4 ? 2178 : 1089;
    return Q(rng, {
      text: `ABCD × ${k} = DCBA（ABCD 是一個四位數，倒過來寫是 DCBA）。ABCD 是多少？`,
      ans: x, traps: [x + 1, x * 2 > 9999 ? x - 9 : x * 2, Number(String(x).split('').reverse().join('')), x + 90],
      hints: [`ABCD × ${k} 還是四位數，A 一定很小。`, k === 4 ? 'A 只能是 2（A × 4 的個位要是 A 倒過來的 D）。' : 'A 只能是 1，D 就是 9。'],
      explain: `${x} × ${k} = ${x * k}，剛好倒過來。`,
      steps: ss('A 很小：', k === 4 ? 'A = 2，D = 8' : 'A = 1，D = 9', '一位一位試：', `${x}`, '驗算：', `${x} × ${k} = ${x * k}`),
      end: `${x}。`,
    });
  },
  (rng) => {
    for (;;) {
      const A = rng.int(1, 9), B = rng.int(0, 9);
      if (A === B) continue;
      const n = 100 * A + 10 * B + A, k = rng.int(2, 9);
      const all = []; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) if (a !== b && (101 * a + 10 * b) % k === 0 && (101 * a + 10 * b) < 1000) all.push(101 * a + 10 * b);
      const S = 100 * A + 10 * B + A;
      const candidates = all.filter((x) => Math.floor(x / 100) === A);
      if (S % k !== 0 || candidates.length !== 1) continue;
      return Q(rng, {
        text: `ABA 是一個三位數（百位和個位一樣，A、B 不同），是 ${k} 的倍數，而且百位 A = ${A}。ABA 是多少？`,
        ans: S, traps: [S + 10, S - 10, S + k, 101 * A].filter((x) => x !== S),
        hints: [`ABA = ${A}B${A}，B 從 0 試到 9。`, `找出是 ${k} 的倍數的那一個。`],
        explain: `${A}B${A} 裡只有 ${S} 是 ${k} 的倍數（${S} = ${k} × ${S / k}）。${n ? '' : ''}`,
        steps: ss('一個一個試：', range(0, 9).filter((b) => b !== A).map((b) => `${A}${b}${A}`).join('、'), `${k} 的倍數：`, `${S} = ${k} × ${S / k}`),
        end: `${S}。`,
      });
    }
  },
]);

const logScale = P('log-scale', '邏輯推理', '等量代換', 3, [
  (rng) => {
    const a = rng.int(2, 4), b = rng.int(2, 4), c = rng.int(2, 4);
    return Q(rng, {
      text: `1 隻大象 = ${a} 隻河馬的重量，1 隻河馬 = ${b} 隻獅子，1 隻獅子 = ${c} 隻小狗。1 隻大象和幾隻小狗一樣重？`,
      ans: a * b * c, traps: [a + b + c, a * b + c, a * b * c + 1, a * b], unit: ' 隻',
      hints: ['一層一層換下去。', `大象 = ${a} 河馬 = ${a * b} 獅子。`],
      explain: `${a} × ${b} × ${c} = ${a * b * c} 隻小狗。`,
      steps: ss('大象 =', `${a} 隻河馬`, '=', `${a} × ${b} = ${a * b} 隻獅子`, '=', `${a * b} × ${c} = ${a * b * c} 隻小狗`),
      end: `${a * b * c} 隻。`,
    });
  },
  (rng) => {
    const x = rng.int(3, 12), y = rng.int(2, 9), A = 2 * x + y, B = x + 2 * y;
    return Q(rng, {
      text: `2 個 ● 和 1 個 ▲ 一共重 ${A} 公克；1 個 ● 和 2 個 ▲ 一共重 ${B} 公克。● 和 ▲ 各一個一共重幾公克？`,
      ans: x + y, traps: [A - B, A + B, x, Math.floor((A + B) / 2)], unit: ' 公克',
      hints: ['把兩組加起來。', `3 個 ● 和 3 個 ▲ = ${A + B} 公克。`],
      explain: `(${A} + ${B}) ÷ 3 = ${x + y} 公克。`,
      steps: ss('兩組加起來：', `3 個 ● + 3 個 ▲ = ${A + B}`, '除以 3：', `${A + B} ÷ 3 = ${x + y}`),
      end: `${x + y} 公克。`,
    });
  },
  (rng) => {
    const p = rng.int(5, 15), q = rng.int(3, 9), a = rng.int(2, 4), b = rng.int(2, 4), tot = a * p + b * q, tot2 = (a + 1) * p + b * q;
    return Q(rng, {
      text: `${a} 枝筆和 ${b} 本筆記本共 ${tot} 元；${a + 1} 枝筆和 ${b} 本筆記本共 ${tot2} 元。1 本筆記本幾元？`,
      ans: q, traps: [p, q + 1, tot2 - tot + 1, Math.floor(tot / (a + b))], unit: ' 元',
      hints: ['兩次相比，多了什麼？', `多了 1 枝筆，所以 1 枝筆 ${p} 元。`],
      explain: `1 枝筆 ${tot2} − ${tot} = ${p} 元；筆記本：(${tot} − ${a} × ${p}) ÷ ${b} = ${q} 元。`,
      steps: ss('1 枝筆：', `${tot2} − ${tot} = ${p}`, '筆記本：', `(${tot} − ${a * p}) ÷ ${b} = ${q}`),
      end: `${q} 元。`,
    });
  },
]);

const logLeague = P('log-league', '邏輯推理', '循環賽積分', 3, [
  (rng) => {
    const n = rng.int(4, 6), g = (n * (n - 1)) / 2, dr = rng.int(1, g - 1), total = 3 * (g - dr) + 2 * dr;
    return Q(rng, {
      text: `${n} 隊比循環賽（每兩隊比一場）。贏得 3 分、平手各得 1 分、輸 0 分。比完後所有隊伍的總分是 ${total} 分。一共有幾場平手？`,
      ans: dr, traps: [g - dr, dr + 1, Math.floor(total / 3), g], unit: ' 場',
      hints: [`一共 ${g} 場。有輸贏的場次每場 3 分，平手每場 2 分。`, `假設全部分出輸贏，會有 ${3 * g} 分。`],
      explain: `${3 * g} − ${total} = ${dr}，每場平手少 1 分：${dr} 場。`,
      steps: ss('一共幾場：', `${n} × ${n - 1} ÷ 2 = ${g}`, '全分勝負：', `3 × ${g} = ${3 * g}`, '少了：', `${3 * g} − ${total} = ${dr}`, '每場平手少 1：', `${dr} 場`),
      end: `${dr} 場。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 6), g = n - 1, w = rng.int(1, g), d = rng.int(0, g - w), l = g - w - d, s = 3 * w + d;
    return Q(rng, {
      text: `${n} 隊比循環賽，贏得 3 分、平手 1 分、輸 0 分。紅隊${l ? `輸了 ${l} 場，` : '沒有輸，'}一共得 ${s} 分。紅隊贏了幾場？`,
      ans: w, traps: [w + 1, d, Math.floor(s / 3) === w ? w - 1 >= 0 ? w - 1 : w + 2 : Math.floor(s / 3), g], unit: ' 場',
      hints: [`紅隊一共比了 ${g} 場，扣掉輸的還有 ${g - l} 場是贏或平。`, `假設這 ${g - l} 場都平手，得 ${g - l} 分。`],
      explain: `(${s} − ${g - l}) ÷ 2 = ${w}，贏 ${w} 場、平 ${d} 場。`,
      steps: ss('每隊比幾場：', `${g}`, '贏或平的場數：', `${g} − ${l} = ${g - l}`, '都平手的分數：', `${g - l}`, '每贏一場多 2 分：', `(${s} − ${g - l}) ÷ 2 = ${w}`),
      end: `贏 ${w} 場。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 4), teams = ['紅隊', '藍隊', '黃隊', '綠隊'].slice(0, n);
    for (;;) {
      const pts = Array(n).fill(0);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const r = rng.int(0, 2); if (r === 0) pts[i] += 3; else if (r === 1) pts[j] += 3; else { pts[i]++; pts[j]++; } }
      const total = sum(pts), g = (n * (n - 1)) / 2, dr = 3 * g - total;
      if (dr < 1) continue;
      return Q(rng, {
        text: `${teams.join('、')}比循環賽，贏 3 分、平手 1 分、輸 0 分。最後得分是 ${teams.map((t, i) => `${t} ${pts[i]} 分`).join('、')}。一共有幾場平手？`,
        ans: dr, traps: [dr + 1, dr - 1 >= 0 ? (dr - 1 || dr + 2) : 3, g, total % 3 || 4].filter((x) => x !== dr), unit: ' 場',
        hints: [`一共比 ${g} 場。`, '分出勝負的場次每場 3 分，平手每場只有 2 分。'],
        explain: `總分 ${total}，全分勝負應是 ${3 * g} 分，少 ${dr} 分，平手 ${dr} 場。`,
        steps: ss('總分：', `${pts.join(' + ')} = ${total}`, '全分勝負：', `3 × ${g} = ${3 * g}`, '平手：', `${3 * g} − ${total} = ${dr}`),
        end: `${dr} 場。`,
      });
    }
  },
]);

const logPigeon = P('log-pigeon', '邏輯推理', '抽屜原理', 3, [
  (rng) => {
    const k = rng.int(3, 6), m = rng.int(3, 6), ans = k * (m - 1) + 1;
    return Q(rng, {
      text: `一副牌有 ${k} 種花色，每種很多張。最少要抽幾張，才能保證有 ${m} 張同花色？`,
      ans, traps: [k * m, ans - 1, k + m, ans + k], unit: ' 張',
      hints: [`最倒楣：每種花色先抽到 ${m - 1} 張。`, `${k} × ${m - 1} = ${k * (m - 1)}。`],
      explain: `${k} × ${m - 1} + 1 = ${ans} 張。`,
      steps: ss('最倒楣：', `${k} × ${m - 1} = ${k * (m - 1)}`, '再 1 張：', `${ans}`),
      end: `${ans} 張。`,
    });
  },
  (rng) => {
    const n = rng.int(30, 60), m = Math.ceil(n / 7);
    return Q(rng, {
      text: `${n} 個小朋友，至少有幾個人是星期幾生日一樣的（一定做得到的）？`,
      ans: m, traps: [m + 1, m - 1, 7, Math.floor(n / 7) === m ? m + 2 : Math.floor(n / 7)], unit: ' 個',
      hints: ['一星期 7 天，就是 7 個抽屜。', `${n} ÷ 7 = ${Math.floor(n / 7)} 餘 ${n % 7}。`],
      explain: `${n} ÷ 7 = ${Math.floor(n / 7)} 餘 ${n % 7}，至少 ${m} 個。`,
      steps: ss('7 個抽屜：', `${n} ÷ 7 = ${Math.floor(n / 7)} 餘 ${n % 7}`, '至少：', `${m}`),
      end: `${m} 個。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 8), ans = k + 1;
    return Q(rng, {
      text: `從 1、2、3……中任意選幾個數，最少要選幾個，才能保證有兩個數「除以 ${k} 的餘數一樣」？`,
      ans, traps: [k, k + 2, 2 * k, k - 1], unit: ' 個',
      hints: [`除以 ${k} 的餘數只有幾種？`, `餘數 0～${k - 1}，一共 ${k} 種。`],
      explain: `${k} 種餘數就是 ${k} 個抽屜，選 ${k + 1} 個一定有兩個同餘數。`,
      steps: ss('餘數種類：', `0～${k - 1}，${k} 種`, '保證重複：', `${k} + 1 = ${ans}`),
      end: `${ans} 個。`,
    });
  },
]);

const logOrder = P('log-order', '邏輯推理', '五個名次', 3, [
  (rng) => orderQ(rng, {
    n: 5, items: NAMES, story: (x) => `${x}跳遠比賽，沒有同分。`,
    before: (a, b) => `${a}跳得比${b}遠`, next: (a, b) => `${a}的名次緊接在${b}後面`, isnt: (a, k) => `${a}不是第 ${k + 1} 名`, gap: (a, b) => `${a}和${b}的名次差 2`,
    ask: (k) => `第 ${k + 1} 名是誰？`, label: (i) => `第 ${i + 1} 名：`,
  }),
  (rng) => orderQ(rng, {
    n: 5, items: NAMES, story: (x) => `${x}排隊買冰淇淋（從前面數）。`,
    before: (a, b) => `${a}排在${b}前面`, next: (a, b) => `${a}排在${b}的正後方`, isnt: (a, k) => `${a}不是第 ${k + 1} 個`, gap: (a, b) => `${a}和${b}中間隔一個人`,
    ask: (k) => `排第 ${k + 1} 個的是誰？`, label: (i) => `第 ${i + 1} 個：`,
  }),
  (rng) => orderQ(rng, {
    n: 5, items: ['紅', '橙', '黃', '綠', '藍', '紫'].map((x) => `${x}色書`), story: (x) => `書架上一排放了${x}（從左數）。`,
    before: (a, b) => `${a}在${b}左邊`, next: (a, b) => `${a}緊靠在${b}右邊`, isnt: (a, k) => `${a}不在第 ${k + 1} 格`, gap: (a, b) => `${a}和${b}中間隔一本`,
    ask: (k) => `左邊數來第 ${k + 1} 本是什麼？`, label: (i) => `第 ${i + 1} 本：`,
  }),
]);

const logPour = P('log-pour', '邏輯推理', '倒水問題', 3, [
  (rng) => {
    for (;;) {
      const A = rng.int(3, 7), B = rng.int(A + 1, 11), g = rng.int(1, B - 1);
      if (gcd(A, B) !== 1 || g === A) continue;
      const path = pourSteps(A, B, g);
      if (!path || path.length - 1 < 3) continue;
      const ans = path.length - 1;
      return Q(rng, {
        text: `只有一個 ${A} 公升和一個 ${B} 公升的空水桶（沒有刻度），水龍頭的水用不完。每次可以「裝滿一桶」「倒空一桶」或「把一桶倒進另一桶直到滿或空」。最少幾次才能量出剛好 ${g} 公升？`,
        ans, traps: [ans + 1, ans - 1, ans + 2, ans + 3], unit: ' 次', max: 99,
        hints: ['用 (小桶, 大桶) 記錄兩桶的水量。', `可以從裝滿 ${A} 公升或裝滿 ${B} 公升開始試。`],
        explain: `最少 ${ans} 次：${path.map(([x, y]) => `(${x},${y})`).join(' → ')}。`,
        steps: path.slice(1).map(([x, y], i) => ({ say: i ? '' : `記錄 (${A}公升桶, ${B}公升桶)：`, eq: `第 ${i + 1} 次：(${x}, ${y})` })),
        end: `${ans} 次。`,
      });
    }
  },
  (rng) => {
    const [A, B, g, n] = rng.pick([[3, 5, 4, 6], [3, 5, 1, 4], [4, 7, 5, 4], [3, 7, 5, 6], [5, 8, 2, 4], [4, 9, 1, 4]]);
    const path = pourSteps(A, B, g);
    return Q(rng, {
      text: `用 ${A} 公升和 ${B} 公升的兩個空桶（沒有刻度）量出 ${g} 公升水。下面哪一種做法可以做到？`,
      ans: path.slice(1).map(([x, y]) => `(${x},${y})`).join('→'), wrongs: [
        path.slice(1, -1).map(([x, y]) => `(${y},${x})`).join('→'),
        [[A, 0], [0, A], [A, A > B - A ? B : A + A]].map(([x, y]) => `(${x},${y})`).join('→'),
        [[0, B], [A, B - A], [0, B]].map(([x, y]) => `(${x},${y})`).join('→'),
      ],
      hints: [`括號裡是 (${A} 公升桶, ${B} 公升桶) 的水量。`, '每一步只能裝滿、倒空、或互倒，檢查每一步是否做得到。'],
      explain: `正確步驟：${path.slice(1).map(([x, y]) => `(${x},${y})`).join('→')}，最後有一桶是 ${g} 公升。${n ? '' : ''}`,
      steps: path.slice(1).map(([x, y], i) => ({ say: i ? '' : '一步一步：', eq: `(${x}, ${y})` })),
      end: `量出 ${g} 公升。`,
    });
  },
  (rng) => {
    const A = rng.int(2, 6), B = rng.int(A + 2, 12), g = gcd(A, B), k = rng.int(2, 9) * g;
    const can = rng.chance(0.5);
    const target = can ? Math.min(k, B) : (gcd(A, B) > 1 ? g + 1 : B + 1);
    const ok = target <= B && target % g === 0;
    return Q(rng, {
      text: `只有 ${A} 公升和 ${B} 公升的兩個空桶（沒有刻度），可以裝滿、倒空、互倒。能不能量出剛好 ${target} 公升？`,
      ans: ok ? '可以' : '不可以', wrongs: ['可以', '不可以', '要看運氣', '要先知道水龍頭多大'],
      hints: [`想一想：桶裡的水量，一定都是 ${g} 的倍數嗎？`, `兩桶最多一桶裝 ${B} 公升。`],
      explain: ok ? `${target} 是 ${g}（${A} 和 ${B} 的最大公因數）的倍數，又不超過 ${B}，可以量出。` : `能量出的水量都是 ${g} 的倍數，而且一桶最多 ${B} 公升，${target} 不行。`,
      steps: ss('能量出的量：', `都是 ${g} 的倍數，且 ≤ ${B}`, `${target}：`, ok ? '符合 ✓' : '不符合 ✗'),
      end: ok ? '可以。' : '不可以。',
    });
  },
]);

const logCode = P('log-code', '邏輯推理', '密碼鎖', 3, [
  (rng) => {
    for (;;) {
      const code = rng.sample(range(0, 9), 3), s = sum(code), even = code.filter((x) => x % 2 === 0).length;
      const conds = [`三個數字都不一樣`, `加起來是 ${s}`, `第一個數比第二個數大 ${code[0] - code[1]}`, `最後一個數是 ${code[2]}`];
      if (code[0] <= code[1]) continue;
      const all = []; for (let a = 0; a <= 9; a++) for (let b = 0; b <= 9; b++) for (let c = 0; c <= 9; c++) if (a !== b && b !== c && a !== c && a + b + c === s && a - b === code[0] - code[1] && c === code[2]) all.push(`${a}${b}${c}`);
      if (all.length !== 1) continue;
      const ans = code.join('');
      return Q(rng, {
        text: `萊德的密碼鎖有 3 個數字：${conds.join('；')}。密碼是多少？${even ? '' : ''}`,
        ans, wrongs: [`${code[1]}${code[0]}${code[2]}`, `${code[0]}${code[2]}${code[1]}`, `${code[0] + 1}${code[1] + 1}${code[2]}`.length === 3 ? `${code[0] + 1}${code[1] + 1}${code[2]}` : '000', `${code[2]}${code[1]}${code[0]}`],
        hints: [`最後一個是 ${code[2]}，前兩個加起來是 ${s - code[2]}。`, `前兩個相差 ${code[0] - code[1]}，用和差算。`],
        explain: `前兩個加起來 ${s - code[2]}、相差 ${code[0] - code[1]}：${code[0]} 和 ${code[1]}，密碼 ${ans}。`,
        steps: ss('前兩個的和：', `${s} − ${code[2]} = ${s - code[2]}`, '和差：', `(${s - code[2]} + ${code[0] - code[1]}) ÷ 2 = ${code[0]}`, '密碼：', ans),
        end: `${ans}。`,
      });
    }
  },
  (rng) => {
    for (;;) {
      const secret = rng.sample(range(1, 9), 3);
      const guess = (g) => { const right = g.filter((x, i) => x === secret[i]).length, near = g.filter((x, i) => x !== secret[i] && secret.includes(x)).length; return [right, near]; };
      const gs = range(1, 3).map(() => rng.sample(range(1, 9), 3));
      const fb = gs.map(guess);
      const cand = [];
      for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) for (let c = 1; c <= 9; c++) if (a !== b && b !== c && a !== c) {
        const s2 = [a, b, c]; if (gs.every((g, i) => { const r = g.filter((x, j) => x === s2[j]).length, n2 = g.filter((x, j) => x !== s2[j] && s2.includes(x)).length; return r === fb[i][0] && n2 === fb[i][1]; })) cand.push(s2.join(''));
      }
      if (cand.length !== 1) continue;
      const ans = secret.join('');
      const wr = []; for (let t = 0; wr.length < 3 && t < 50; t++) { const w = rng.sample(range(1, 9), 3).join(''); if (w !== ans && !wr.includes(w)) wr.push(w); }
      return Q(rng, {
        text: `猜三位密碼（數字 1～9、都不一樣）。「位置對」是數字和位置都對；「數字對」是有這個數字但位置不對。${gs.map((g, i) => `猜 ${g.join('')}：位置對 ${fb[i][0]} 個、數字對 ${fb[i][1]} 個`).join('；')}。密碼是多少？`,
        ans, wrongs: wr,
        hints: ['把選項一個一個拿來檢查每一條線索。', '如果某次猜測「位置對 0、數字對 0」，那三個數字都不在密碼裡。'],
        explain: `只有 ${ans} 符合全部線索。`,
        steps: gs.map((g, i) => ({ say: i ? '' : '用答案檢查每一條：', eq: `${g.join('')}：位置對 ${fb[i][0]}、數字對 ${fb[i][1]} ✓` })),
        end: `${ans}。`,
      });
    }
  },
  (rng) => {
    for (;;) {
      const n = rng.int(100, 999), [h, t, o] = String(n).split('').map(Number);
      if (h === t || t === o || h === o) continue;
      const conds = [`是${o % 2 ? '單' : '雙'}數`, `十位是百位的 ${t / h === Math.floor(t / h) && t ? t / h : 0} 倍`.replace(' 0 倍', '？'), `三個數字加起來 ${h + t + o}`, `個位比十位${o > t ? '大' : '小'} ${Math.abs(o - t)}`];
      if (!(t % h === 0 && t > 0 && t / h > 1)) continue;
      const all = range(100, 999).filter((x) => { const [a, b, c] = String(x).split('').map(Number); return a !== b && b !== c && a !== c && c % 2 === o % 2 && b % a === 0 && b / a === t / h && a + b + c === h + t + o && c - b === o - t; });
      if (all.length !== 1) continue;
      return Q(rng, {
        text: `三位數密碼（三個數字都不一樣）：${conds.join('；')}。密碼是多少？`,
        ans: n, traps: [Number(`${t}${h}${o}`), n + 2, n - 2, Number(`${h}${o}${t}`)],
        hints: [`十位是百位的 ${t / h} 倍，先列出可能的（百位, 十位）。`, '再用「加起來」和「個位比十位」決定個位。'],
        explain: `${h}、${t}、${o}：${t} = ${h} × ${t / h}，${h} + ${t} + ${o} = ${h + t + o}。`,
        steps: ss('可能的百、十位：', range(1, 9).filter((a) => a * (t / h) <= 9).map((a) => `${a}${a * (t / h)}`).join('、'), '再檢查其他條件：', `${n}`),
        end: `${n}。`,
      });
    }
  },
]);

const logClock = P('log-clockfast', '邏輯推理', '快慢的時鐘', 3, [
  (rng) => {
    const f = rng.int(2, 6), h = rng.int(4, 10);
    const show = 8 * 60 + h * (60 + f), H = Math.floor(show / 60), M = show % 60;
    return Q(rng, {
      text: `阿奇的錶每小時快 ${f} 分鐘。早上 8 點對準時間。當錶顯示 ${H} 點 ${M} 分時，真正的時間是幾點？`,
      ans: `${8 + h} 點`, wrongs: [`${H} 點`, `${8 + h + 1} 點`, `${8 + h - 1} 點`, `${H} 點 ${M} 分`],
      hints: [`真正過 1 小時，錶走 ${60 + f} 分鐘。`, `錶走了 ${h * (60 + f)} 分鐘。`],
      explain: `錶走了 ${h * (60 + f)} 分鐘，÷ ${60 + f} = ${h} 小時，真正 ${8 + h} 點。`,
      steps: ss('錶走的時間：', `${H} 點 ${M} 分 − 8 點 = ${h * (60 + f)} 分`, '真正 1 小時錶走：', `${60 + f} 分`, '真正過了：', `${h * (60 + f)} ÷ ${60 + f} = ${h} 小時`),
      end: `${8 + h} 點。`,
    });
  },
  (rng) => {
    const s = rng.int(2, 6), days = rng.int(3, 10);
    return Q(rng, {
      text: `一個時鐘每天慢 ${s} 分鐘。從今天中午對準開始，${days} 天後的中午，它顯示的時間比正確時間慢幾分鐘？`,
      ans: s * days, traps: [s + days, s * (days - 1), s * (days + 1), 60 - s * days > 0 ? 60 - s * days : 7], unit: ' 分鐘',
      hints: ['每天慢 ' + s + ' 分鐘。', `${days} 天。`],
      explain: `${s} × ${days} = ${s * days} 分鐘。`,
      steps: ss('每天：', `${s} 分`, `${days} 天：`, `${s} × ${days} = ${s * days}`),
      end: `${s * days} 分鐘。`,
    });
  },
  (rng) => {
    const f = rng.pick([2, 3, 4, 5, 6]), ans = 720 / f;
    return Q(rng, {
      text: `一個時鐘每小時快 ${f} 分鐘。從對準開始，最少要過幾小時，它又會剛好顯示正確的時間？（時鐘一圈是 12 小時）`,
      ans, traps: [ans / 2, ans * 2, 60 / f, ans + 12], unit: ' 小時', max: 9999,
      hints: ['要快到「剛好快一整圈」才會再對。', `一圈是 12 小時 = 720 分鐘。`],
      explain: `720 ÷ ${f} = ${ans} 小時。`,
      steps: ss('要快一整圈：', '12 × 60 = 720 分鐘', '幾小時：', `720 ÷ ${f} = ${ans}`),
      end: `${ans} 小時。`,
    });
  },
]);

// ======================= 圖形與空間 =======================
const rectCount = (r, c) => ((r * (r + 1)) / 2) * ((c * (c + 1)) / 2);
const geoRect = P('geo-rect', '圖形與空間', '數長方形', 3, [
  (rng) => {
    const r = rng.int(2, 4), c = rng.int(2, 5), ans = rectCount(r, c);
    return Q(rng, {
      text: `一個 ${r} × ${c} 的方格圖，裡面一共有幾個長方形（正方形也算）？`,
      visual: htab(Array.from({ length: r }, () => Array(c).fill(''))),
      ans, traps: [r * c, ans - r * c, ans + 1, (r + 1) * (c + 1)], unit: ' 個',
      hints: ['一個長方形由 2 條橫線和 2 條直線決定。', `橫線 ${r + 1} 條選 2、直線 ${c + 1} 條選 2。`],
      explain: `${(r * (r + 1)) / 2} × ${(c * (c + 1)) / 2} = ${ans} 個。`,
      steps: ss('選 2 條橫線：', `${range(1, r).reverse().join(' + ')} = ${(r * (r + 1)) / 2}`, '選 2 條直線：', `${range(1, c).reverse().join(' + ')} = ${(c * (c + 1)) / 2}`, '相乘：', `${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 8), ans = (n * (n + 1)) / 2;
    return Q(rng, {
      text: `一個長條分成 ${n} 格（1 × ${n}）。裡面一共有幾個長方形？`,
      visual: htab([Array(n).fill('')]),
      ans, traps: [n, n * n, ans + 1, ans - 1], unit: ' 個',
      hints: ['長度 1 的有幾個？長度 2 的有幾個？', `${n} + ${n - 1} + …… + 1。`],
      explain: `${range(1, n).reverse().join(' + ')} = ${ans} 個。`,
      steps: range(1, n).map((k) => ({ say: k === 1 ? '依長度分：' : '', eq: `長 ${k} 格：${n - k + 1} 個` })).concat(ss('加起來：', `${ans}`)),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const r = rng.int(2, 4), c = rng.int(r + 1, 5), all = rectCount(r, c), sq = sum(range(1, r).map((k) => (r - k + 1) * (c - k + 1)));
    return Q(rng, {
      text: `一個 ${r} × ${c} 的方格圖裡，「不是正方形」的長方形有幾個？`,
      visual: htab(Array.from({ length: r }, () => Array(c).fill(''))),
      ans: all - sq, traps: [all, sq, all - sq + 1, all - r * c], unit: ' 個',
      hints: ['先算所有長方形，再扣掉正方形。', `所有長方形 ${all} 個。`],
      explain: `${all} − ${sq} = ${all - sq} 個。`,
      steps: ss('所有長方形：', `${all}`, '正方形：', `${sq}`, '相減：', `${all - sq}`),
      end: `${all - sq} 個。`,
    });
  },
]);

const geoArea = P('geo-area', '圖形與空間', '面積巧算', 3, [
  (rng) => {
    const L = rng.int(8, 20), W = rng.int(6, L), a = rng.int(2, W - 2), b = rng.int(2, L - 3), ans = L * W - a * b;
    return Q(rng, {
      text: `一塊長 ${L} 公尺、寬 ${W} 公尺的長方形草地，一個角落挖掉長 ${b} 公尺、寬 ${a} 公尺的水池。剩下的草地面積是幾平方公尺？`,
      ans, traps: [L * W, a * b, ans + a, 2 * (L + W)], unit: ' 平方公尺',
      hints: ['大長方形減掉小長方形。', `${L} × ${W} − ${b} × ${a}。`],
      explain: `${L * W} − ${a * b} = ${ans} 平方公尺。`,
      steps: ss('大長方形：', `${L} × ${W} = ${L * W}`, '水池：', `${b} × ${a} = ${a * b}`, '剩下：', `${ans}`),
      end: `${ans} 平方公尺。`,
    });
  },
  (rng) => {
    const L = rng.int(10, 30), W = rng.int(8, 20), w = rng.int(1, 3), ans = (L - w) * (W - w);
    return Q(rng, {
      text: `長 ${L} 公尺、寬 ${W} 公尺的長方形花園，中間有一條橫的和一條直的小路，路寬都是 ${w} 公尺（十字交叉）。種花的面積是幾平方公尺？`,
      ans, traps: [L * W - w * L - w * W, L * W, ans + w * w, (L - 2 * w) * (W - 2 * w)], unit: ' 平方公尺',
      hints: ['把小路「推」到旁邊，種花的部分拼成一個長方形。', `新長方形是 (${L} − ${w}) × (${W} − ${w})。`],
      explain: `(${L} − ${w}) × (${W} − ${w}) = ${L - w} × ${W - w} = ${ans} 平方公尺。`,
      steps: ss('把路推到邊邊：', `${L - w} × ${W - w}`, '算算看：', `${ans}`),
      end: `${ans} 平方公尺。`,
    });
  },
  (rng) => {
    const P2 = rng.int(10, 30) * 2, list = range(1, P2 / 4).map((a) => a * (P2 / 2 - a)), best = Math.max(...list);
    return Q(rng, {
      text: `用 ${P2} 公尺的籬笆圍一個長方形菜園（長和寬都是整數公尺）。面積最大是幾平方公尺？`,
      ans: best, traps: [best - 1, list[list.length - 2] || best - 2, P2 * 2, (P2 / 2 - 1)], unit: ' 平方公尺', max: 99999,
      hints: [`長 + 寬 = ${P2 / 2}。`, '長和寬越接近，面積越大。'],
      explain: `長 + 寬 = ${P2 / 2}，最接近的是 ${Math.floor(P2 / 4)} 和 ${Math.ceil(P2 / 4)}，面積 ${best}。`,
      steps: ss('長 + 寬：', `${P2} ÷ 2 = ${P2 / 2}`, '越接近越大：', `${Math.ceil(P2 / 4)} × ${Math.floor(P2 / 4)} = ${best}`),
      end: `${best} 平方公尺。`,
    });
  },
]);

const geoStair = P('geo-stair', '圖形與空間', '凹凸圖形的周長', 3, [
  (rng) => {
    const L = rng.int(10, 30), H = rng.int(6, 20), ans = 2 * (L + H);
    return Q(rng, {
      text: `一個樓梯形狀的圖形，底邊長 ${L} 公分、高 ${H} 公分，右上方是一階一階往下的階梯（每一階都是水平和垂直的線）。它的周長是幾公分？`,
      ans, traps: [L + H, ans + 2, 2 * L + H, L * H], unit: ' 公分',
      hints: ['把每一階的橫線往上推、直線往右推。', `會變成一個 ${L} × ${H} 的長方形。`],
      explain: `周長和長方形一樣：(${L} + ${H}) × 2 = ${ans} 公分。`,
      steps: ss('階梯推出去：', `${L} × ${H} 的長方形`, '周長：', `(${L} + ${H}) × 2 = ${ans}`),
      end: `${ans} 公分。`,
    });
  },
  (rng) => {
    const L = rng.int(12, 30), H = rng.int(8, 20), d = rng.int(2, 5), ans = 2 * (L + H) + 2 * d;
    return Q(rng, {
      text: `一個長 ${L} 公分、寬 ${H} 公分的長方形，從上面的邊的中間往下挖一個寬 4 公分、深 ${d} 公分的缺口。新圖形的周長是幾公分？`,
      ans, traps: [2 * (L + H), ans - 4, ans + d, 2 * (L + H) - 2 * d], unit: ' 公分',
      hints: ['缺口底部那條和原來的邊一樣長，可以推回去。', `但缺口的兩條直邊（各 ${d} 公分）是多出來的。`],
      explain: `(${L} + ${H}) × 2 + ${d} × 2 = ${ans} 公分。`,
      steps: ss('原來周長：', `(${L} + ${H}) × 2 = ${2 * (L + H)}`, '多了兩條直邊：', `${d} × 2 = ${2 * d}`, '一共：', `${ans}`),
      end: `${ans} 公分。`,
    });
  },
  (rng) => {
    const s = rng.int(2, 6), n = rng.int(3, 8), ans = s * (2 * n + 2);
    return Q(rng, {
      text: `${n} 個邊長 ${s} 公分的正方形排成一排拼起來。拼成的圖形周長是幾公分？`,
      ans, traps: [4 * s * n, ans - 2 * s, ans + 2 * s, s * n * 2], unit: ' 公分',
      hints: ['拼成一個長方形。', `長 ${s * n}、寬 ${s}。`],
      explain: `(${s * n} + ${s}) × 2 = ${ans} 公分。`,
      steps: ss('長：', `${s} × ${n} = ${s * n}`, '周長：', `(${s * n} + ${s}) × 2 = ${ans}`),
      end: `${ans} 公分。`,
    });
  },
]);

const geoAngle = P('geo-angle', '圖形與空間', '角度推算', 3, [
  (rng) => {
    const a = rng.int(20, 80), b = rng.int(20, 160 - a), ans = 180 - a - b;
    return Q(rng, {
      text: `三角形的兩個角是 ${a} 度和 ${b} 度，第三個角是幾度？`,
      ans, traps: [360 - a - b, ans + 10, a + b, 90 - a > 0 ? 90 - a : ans - 10], unit: ' 度', max: 999,
      hints: ['三角形三個角加起來是 180 度。', `180 − ${a} − ${b}。`],
      explain: `180 − ${a} − ${b} = ${ans} 度。`,
      steps: ss('三角形內角和：', '180 度', '第三個角：', `180 − ${a} − ${b} = ${ans}`),
      end: `${ans} 度。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 8), each = rng.int(10, Math.floor(180 / k)), rest = 180 - each * (k - 1);
    return Q(rng, {
      text: `一條直線上的一點，畫出 ${k - 1} 條射線，把平角分成 ${k} 個角。其中 ${k - 1} 個角都是 ${each} 度，最後一個角是幾度？`,
      ans: rest, traps: [360 - each * (k - 1), rest + each, rest - 10, each], unit: ' 度', max: 999,
      hints: ['平角是 180 度。', `${k - 1} 個 ${each} 度是 ${each * (k - 1)}。`],
      explain: `180 − ${each} × ${k - 1} = ${rest} 度。`,
      steps: ss('平角：', '180 度', '扣掉：', `180 − ${each * (k - 1)} = ${rest}`),
      end: `${rest} 度。`,
    });
  },
  (rng) => {
    const a = rng.int(25, 75), ans = 90 - a;
    return Q(rng, {
      text: `把一張長方形紙的一個直角，用一條線分成兩個角，其中一個是 ${a} 度。另一個是幾度？`,
      ans, traps: [180 - a, ans + 10, a, 360 - a], unit: ' 度', max: 999,
      hints: ['直角是幾度？', '90 度。'],
      explain: `90 − ${a} = ${ans} 度。`,
      steps: ss('直角：', '90 度', '另一個：', `90 − ${a} = ${ans}`),
      end: `${ans} 度。`,
    });
  },
]);

const geoPaint = P('geo-paint', '圖形與空間', '大方塊塗色', 3, [
  (rng) => {
    const a = rng.int(2, 5), b = rng.int(2, 5), c = rng.int(2, 4), ans = (a - 2) * (b - 2) * (c - 2) > 0 ? (a - 2) * (b - 2) * (c - 2) : 0;
    if (Math.min(a, b, c) < 3) return geoPaint.variants[0](rng);
    return Q(rng, {
      text: `一個 ${a} × ${b} × ${c} 的長方體（由小正方體組成）外面全部塗色。一面都沒塗到的小正方體有幾個？`,
      ans, traps: [a * b * c - ans, ans + 1, (a - 1) * (b - 1) * (c - 1), 8], unit: ' 個',
      hints: ['沒塗到的在裡面。', '每個方向扣掉頭尾兩層。'],
      explain: `(${a} − 2) × (${b} − 2) × (${c} − 2) = ${ans} 個。`,
      steps: ss('裡面：', `${a - 2} × ${b - 2} × ${c - 2} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 6), ans = 6 * (n - 2) ** 2;
    return Q(rng, {
      text: `一個大正方體塗色後切成 ${n} × ${n} × ${n} 個小正方體。只有一面塗色的有幾個？`,
      ans, traps: [6 * n * n, 12 * (n - 2), (n - 2) ** 3, ans + 6], unit: ' 個',
      hints: ['只有一面塗色的在每個面的中間。', `每個面中間有 ${n - 2} × ${n - 2} 個。`],
      explain: `6 × ${n - 2} × ${n - 2} = ${ans} 個。`,
      steps: ss('每個面中間：', `${n - 2} × ${n - 2} = ${(n - 2) ** 2}`, '6 個面：', `6 × ${(n - 2) ** 2} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 6), k = (n - 2) ** 3;
    return Q(rng, {
      text: `一個大正方體塗色後切成小正方體，一面都沒塗到的小正方體有 ${k} 個。原來切成了幾個小正方體？`,
      ans: n ** 3, traps: [(n - 1) ** 3, (n + 1) ** 3, k + 8, k * 8], unit: ' 個',
      hints: [`${k} 是幾乘幾乘幾？`, `${n - 2} × ${n - 2} × ${n - 2} = ${k}，每邊再加 2 層。`],
      explain: `裡面每邊 ${n - 2} 個，大正方體每邊 ${n} 個，${n} × ${n} × ${n} = ${n ** 3}。`,
      steps: ss('裡面每邊：', `${n - 2}`, '大正方體每邊：', `${n - 2} + 2 = ${n}`, '一共：', `${n ** 3}`),
      end: `${n ** 3} 個。`,
    });
  },
]);

const geoBlocks = P('geo-blocks', '圖形與空間', '看圖數積木', 3, [
  (rng) => {
    const r = rng.int(2, 3), c = rng.int(2, 4), H = Array.from({ length: r }, () => Array.from({ length: c }, () => rng.int(1, 4))), ans = sum(H.flat());
    return Q(rng, {
      text: '從上面往下看積木，每一格裡的數字代表那一格疊了幾個積木。一共有幾個積木？',
      visual: htab(H), ans, traps: [r * c, ans + 1, ans - 1, Math.max(...H.flat()) * r * c],
      hints: ['把每一格的數字加起來。', `一共 ${r * c} 格。`],
      explain: `${H.flat().join(' + ')} = ${ans} 個。`,
      steps: ss('全部加起來：', `${H.flat().join(' + ')} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const r = rng.int(2, 3), c = rng.int(3, 4), H = Array.from({ length: r }, () => Array.from({ length: c }, () => rng.int(1, 4))), front = range(0, c - 1).map((j) => Math.max(...H.map((row) => row[j])));
    const ans = sum(front);
    return Q(rng, {
      text: '從上面往下看積木，數字代表疊了幾個。從「前面」（表格下方）看過去，看得到幾個正方形面？',
      visual: htab(H), ans, traps: [sum(H.flat()), ans + 1, ans - 1, sum(H[r - 1])].filter((x) => x !== ans),
      hints: ['從前面看，每一直行只看得到最高的那疊。', `每一直行取最大的數。`],
      explain: `每直行最高：${front.join('、')}，一共 ${ans} 個。`,
      steps: ss('每一直行的最高：', front.join('、'), '加起來：', `${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 6), ans = n ** 3 - sum(range(1, n).map((k) => k * k));
    return Q(rng, {
      text: `用小積木堆了一座 ${n} 層的金字塔（上面 1 × 1、往下 2 × 2……最下面 ${n} × ${n}）。要再加幾個積木，才能變成 ${n} × ${n} × ${n} 的大正方體？`,
      ans, traps: [n ** 3, sum(range(1, n).map((k) => k * k)), ans + n, ans - 1], unit: ' 個', max: 9999,
      hints: ['大正方體有幾個？金字塔有幾個？', `金字塔：1 + 4 + 9 + ……`],
      explain: `${n ** 3} − ${sum(range(1, n).map((k) => k * k))} = ${ans} 個。`,
      steps: ss('大正方體：', `${n ** 3}`, '金字塔：', `${range(1, n).map((k) => k * k).join(' + ')} = ${sum(range(1, n).map((k) => k * k))}`, '還要：', `${ans}`),
      end: `${ans} 個。`,
    });
  },
]);

const geoSquares = P('geo-sqin', '圖形與空間', '正方形拼一拼', 3, [
  (rng) => {
    const a = rng.int(2, 9), b = rng.pick(range(2, 9).filter((x) => x !== a)), ans = (a + b) ** 2;
    return Q(rng, {
      text: `一個大正方形由 4 塊拼成：一個邊長 ${a} 公分的正方形、一個邊長 ${b} 公分的正方形，和兩個長 ${Math.max(a, b)}、寬 ${Math.min(a, b)} 的長方形。大正方形面積是多少平方公分？`,
      ans, traps: [a * a + b * b, ans - a * b, 2 * (a + b), ans + a * b], unit: ' 平方公分',
      hints: [`大正方形邊長是 ${a} + ${b}。`, `${a + b} × ${a + b}。`],
      explain: `${a * a} + ${b * b} + ${a * b} × 2 = ${ans}，也就是 ${a + b} × ${a + b}。`,
      steps: ss('四塊加起來：', `${a * a} + ${b * b} + ${a * b} + ${a * b} = ${ans}`, '或直接算：', `${a + b} × ${a + b} = ${ans}`),
      end: `${ans} 平方公分。`,
    });
  },
  (rng) => {
    const s = rng.int(4, 12), ans = (s * s) / 2;
    return Q(rng, {
      text: `正方形邊長 ${s} 公分。把四個邊的中點連起來，裡面會出現一個斜放的小正方形。小正方形面積是幾平方公分？`,
      ans, traps: [s * s, (s * s) / 4, ans + s, s * 2], unit: ' 平方公分',
      hints: ['大正方形被切成 1 個小正方形和 4 個角上的三角形。', '把四個三角形往裡面折，剛好蓋住小正方形。'],
      explain: `小正方形是大正方形的一半：${s * s} ÷ 2 = ${ans}。`,
      steps: ss('大正方形：', `${s} × ${s} = ${s * s}`, '一半：', `${s * s} ÷ 2 = ${ans}`),
      end: `${ans} 平方公分。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 5), s = rng.int(2, 6), ans = k * k;
    return Q(rng, {
      text: `用邊長 ${s} 公分的小正方形，拼成一個邊長 ${s * k} 公分的大正方形。需要幾個小正方形？`,
      ans, traps: [k, 4 * k, ans + k, s * k], unit: ' 個',
      hints: [`一邊排幾個？${s * k} ÷ ${s} = ${k}。`, `${k} × ${k}。`],
      explain: `一邊 ${k} 個，${k} × ${k} = ${ans} 個。`,
      steps: ss('一邊：', `${s * k} ÷ ${s} = ${k}`, '一共：', `${k} × ${k} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
]);

const geoFold = P('geo-crease', '圖形與空間', '對折和折痕', 3, [
  (rng) => {
    const k = rng.int(2, 6), ans = 2 ** k - 1;
    return Q(rng, {
      text: `一條紙帶，同一個方向對折 ${k} 次後打開。紙帶上有幾條折痕？`,
      ans, traps: [2 ** k, 2 * k, k, ans + 2], unit: ' 條', max: 999,
      hints: [`對折 ${k} 次分成 ${2 ** k} 段。`, '折痕比段數少 1。'],
      explain: `${2 ** k} − 1 = ${ans} 條。`,
      steps: ss('段數：', `${2 ** k}`, '折痕：', `${2 ** k} − 1 = ${ans}`),
      end: `${ans} 條。`,
    });
  },
  (rng) => {
    const k = rng.int(1, 3), ans = 4 ** k;
    return Q(rng, {
      text: `一張正方形紙，先左右對折再上下對折，算「一輪」。做 ${k} 輪後打開，紙被折痕分成幾個小正方形？`,
      ans, traps: [2 ** k, 4 * k, ans - 1, 2 ** (2 * k + 1)], unit: ' 個', max: 999,
      hints: ['一輪以後分成 4 個。', '每多一輪，每一塊再分成 4 塊。'],
      explain: `4 × … × 4（${k} 個 4）= ${ans} 個。`,
      steps: range(1, k).map((i) => ({ say: i === 1 ? '每一輪 × 4：' : '', eq: `${i} 輪：${4 ** i} 個` })),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 4), h = rng.int(1, 3), ans = h * 2 ** k;
    return Q(rng, {
      text: `一張紙對折 ${k} 次，用打洞機打 ${h} 個洞（穿過每一層）。打開後有幾個洞？`,
      ans, traps: [h * 2 * k, h + 2 ** k, ans / 2, ans * 2], unit: ' 個', max: 999,
      hints: [`對折 ${k} 次有 ${2 ** k} 層。`, `每打一個洞，${2 ** k} 層都穿過。`],
      explain: `${h} × ${2 ** k} = ${ans} 個。`,
      steps: ss('層數：', `${2 ** k}`, '洞數：', `${h} × ${2 ** k} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
]);

const geoGridPath = P('geo-gridpath', '圖形與空間', '最短路線', 3, [
  (rng) => {
    const r = rng.int(3, 4), c = rng.int(3, 5), ans = C(r + c, r);
    return Q(rng, {
      text: `棋盤狀的街道（${r} × ${c} 個街區），從左上角走到右下角，只能往右或往下。有幾種最短走法？`,
      visual: htab(Array.from({ length: r }, () => Array(c).fill(''))),
      ans, traps: [r * c, ans + 1, ans - 1, 2 ** (r + c - 2)], unit: ' 種', max: 9999,
      hints: ['在每個路口標上走法數。', '每個路口 = 上面 + 左邊。'],
      explain: `一格一格加，右下角是 ${ans}。`,
      fig: htab(Array.from({ length: r + 1 }, (_, i) => Array.from({ length: c + 1 }, (_, j) => C(i + j, i))), [[r, c]]),
      steps: ss('邊上的路口：', '都是 1', '其他：', '上 + 左', '右下角：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const r = rng.int(2, 4), c = rng.int(2, 4), ri = rng.int(0, r), ci = rng.int(0, c);
    if ((ri === 0 && ci === 0) || (ri === r && ci === c)) return geoGridPath.variants[1](rng);
    const ans = C(ri + ci, ri) * C(r - ri + c - ci, r - ri);
    return Q(rng, {
      text: `${r} × ${c} 的街道，從左上角走到右下角（只往右或往下），而且一定要經過「從上數第 ${ri + 1} 條橫街、從左數第 ${ci + 1} 條直街」的交叉口。有幾種走法？`,
      ans, traps: [C(r + c, r), ans + 1, C(ri + ci, ri) + C(r - ri + c - ci, r - ri), ans * 2], unit: ' 種', max: 9999,
      hints: ['分成兩段：起點→交叉口、交叉口→終點。', '兩段的走法相乘。'],
      explain: `第一段 ${C(ri + ci, ri)} 種 × 第二段 ${C(r - ri + c - ci, r - ri)} 種 = ${ans} 種。`,
      steps: ss('起點→交叉口：', `${C(ri + ci, ri)}`, '交叉口→終點：', `${C(r - ri + c - ci, r - ri)}`, '相乘：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 6), ans = 2 ** (n - 1);
    return Q(rng, {
      text: `一條路有 ${n} 個路口（排成一直線），每兩個相鄰的路口之間都有上、下 2 條平行的路。從第 1 個路口走到第 ${n} 個路口（只往前走），有幾種走法？`,
      ans, traps: [2 * (n - 1), n, ans * 2, ans - 1], unit: ' 種', max: 999,
      hints: [`一共有 ${n - 1} 段，每段 2 種選擇。`, `2 × 2 × … × 2（${n - 1} 個）。`],
      explain: `2 的 ${n - 1} 次連乘 = ${ans} 種。`,
      steps: ss('每段 2 種：', `${n - 1} 段`, '相乘：', `${Array(n - 1).fill(2).join(' × ')} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

const geoClockAng = P('geo-clockang', '圖形與空間', '鐘面角度', 3, [
  (rng) => {
    const h = rng.int(1, 11), m = rng.pick([10, 20, 40, 50]), hp = 30 * h + m / 2, mp = 6 * m, raw = Math.abs(hp - mp), a = Math.min(raw, 360 - raw);
    return Q(rng, {
      text: `${h} 點 ${m} 分時，時針和分針的夾角（比較小的那個）是幾度？`,
      visual: clockFace(h, m),
      ans: a, traps: [a + m / 2, Math.abs(a - m / 2) || a + 5, 360 - a, Math.abs(30 * h - mp) || a + 30].filter((x) => x !== a), unit: ' 度', max: 360,
      hints: ['分針每分鐘 6 度；時針每分鐘 0.5 度。', `分針在 ${mp} 度；時針在 ${30 * h} + ${m / 2} = ${hp} 度。`],
      explain: `相差 ${raw} 度，夾角 ${a} 度。`,
      steps: ss('分針：', `${m} × 6 = ${mp} 度`, '時針：', `${h} × 30 + ${m} ÷ 2 = ${hp} 度`, '夾角：', `${a} 度`),
      end: `${a} 度。`,
    });
  },
  (rng) => {
    const h = rng.pick([3, 9]), list = h === 3 ? '3 點' : '9 點';
    return Q(rng, {
      text: `從中午 12 點到晚上 12 點（12 小時）之間，時針和分針「成直角」的次數一共有幾次？${list ? '' : ''}`,
      ans: 22, traps: [24, 12, 11, 44], unit: ' 次',
      hints: ['每小時大約有 2 次直角。', '但有些時段只有 1 次（例如 3 點、9 點剛好是直角，被兩個小時共用）。'],
      explain: '12 小時裡分針比時針多轉 11 圈，每圈成直角 2 次：11 × 2 = 22 次。',
      steps: ss('分針比時針多轉：', '11 圈', '每圈直角：', '2 次', '一共：', '11 × 2 = 22'),
      end: '22 次。',
    });
  },
  (rng) => {
    const h = rng.int(1, 11), raw = Math.abs(30 * h - 180), a = Math.min(raw, 360 - raw);
    return Q(rng, {
      text: `${h} 點整時，時針和「指著 6 的那條線」夾幾度（比較小的那個）？`,
      visual: clockFace(h, 0),
      ans: a, traps: [a + 30, Math.abs(a - 30) || 60, 180 - a || 90, h * 30].filter((x) => x !== a), unit: ' 度', max: 360,
      hints: ['每個數字之間 30 度。', `${h} 和 6 相差 ${Math.abs(h - 6)} 格。`],
      explain: `${Math.abs(h - 6)} × 30 = ${a} 度。`,
      steps: ss('相差幾格：', `${Math.abs(h - 6)}`, '每格 30 度：', `${a}`),
      end: `${a} 度。`,
    });
  },
]);

// ======================= 有系統的數 =======================
const cntPerm = P('cnt-perm', '有系統的數', '排排看有幾種', 3, [
  (rng) => {
    const n = rng.int(4, 6), k = rng.int(2, 3), ans = range(n - k + 1, n).reduce((a, b) => a * b, 1), w = rng.sample(NAMES, n);
    return Q(rng, {
      text: `${w.join('、')}要選出 ${k === 2 ? '冠軍、亞軍' : '冠軍、亞軍、季軍'}（沒有並列）。一共有幾種結果？`,
      ans, traps: [ans / (k === 2 ? 2 : 6), n ** k, ans + n, ans - 1], unit: ' 種', max: 9999,
      hints: [`冠軍 ${n} 種可能。`, `亞軍剩 ${n - 1} 種${k === 3 ? `，季軍剩 ${n - 2} 種` : ''}。`],
      explain: `${range(n - k + 1, n).reverse().join(' × ')} = ${ans} 種。`,
      steps: ss('冠軍：', `${n}`, '亞軍：', `${n - 1}`, ...(k === 3 ? ['季軍：', `${n - 2}`] : []), '相乘：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 5), w = rng.sample(NAMES, n), ans = 2 * range(1, n - 2).reduce((a, b) => a * b, 1);
    return Q(rng, {
      text: `${w.join('、')}排成一排照相，${w[0]}一定要站在最左邊或最右邊。一共有幾種排法？`,
      ans, traps: [range(1, n).reduce((a, b) => a * b, 1), ans / 2, ans + 2, ans * 2], unit: ' 種', max: 9999,
      hints: [`${w[0]}有 2 種位置。`, `其他 ${n - 1} 人排剩下的位置。`],
      explain: `2 × ${range(1, n - 1).reverse().join(' × ')} = ${2 * range(1, n - 1).reduce((a, b) => a * b, 1)} 種。`.replace(`= ${2 * range(1, n - 1).reduce((a, b) => a * b, 1)}`, `= ${2 * range(1, n - 1).reduce((a, b) => a * b, 1)}`),
      steps: ss(`${w[0]}：`, '2 種', '其他人：', `${range(1, n - 1).reverse().join(' × ')} = ${range(1, n - 1).reduce((a, b) => a * b, 1)}`, '相乘：', `${2 * range(1, n - 1).reduce((a, b) => a * b, 1)}`),
      end: `${2 * range(1, n - 1).reduce((a, b) => a * b, 1)} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 5), w = rng.sample(NAMES, n), f = (k) => range(1, k).reduce((a, b) => a * b, 1), ans = f(n) - 2 * f(n - 1);
    return Q(rng, {
      text: `${w.join('、')}排成一排，${w[0]}和${w[1]}吵架了，不能站在隔壁。一共有幾種排法？`,
      ans, traps: [f(n), 2 * f(n - 1), ans + 2, f(n) - f(n - 1)], unit: ' 種', max: 9999,
      hints: ['先算全部的排法，再扣掉兩人站在一起的。', `兩人綁在一起：${n - 1} 個單位排，再乘 2。`],
      explain: `全部 ${f(n)}，站一起 2 × ${f(n - 1)} = ${2 * f(n - 1)}，${f(n)} − ${2 * f(n - 1)} = ${ans}。`,
      steps: ss('全部：', `${f(n)}`, '站在一起：', `2 × ${f(n - 1)} = ${2 * f(n - 1)}`, '不相鄰：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

const cntChoose = P('cnt-choose', '有系統的數', '選幾個出來', 3, [
  (rng) => {
    const n = rng.int(5, 9), ans = (n * (n - 1)) / 2;
    return Q(rng, {
      text: `${n} 種口味的冰淇淋，選 2 種不同口味做雙球冰淇淋（不管順序）。有幾種選法？`,
      ans, traps: [n * (n - 1), n * n, ans + n, 2 * n], unit: ' 種',
      hints: [`第一球 ${n} 種，第二球 ${n - 1} 種。`, '但先後順序不算，要除以 2。'],
      explain: `${n} × ${n - 1} ÷ 2 = ${ans} 種。`,
      steps: ss('有順序：', `${n} × ${n - 1} = ${n * (n - 1)}`, '不管順序：', `÷ 2 = ${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 8), ans = (n * (n - 1) * (n - 2)) / 6;
    return Q(rng, {
      text: `從 ${n} 個小朋友裡選 3 個去參加比賽（不分工作）。有幾種選法？`,
      ans, traps: [n * (n - 1) * (n - 2), ans * 2, ans + 1, (n * (n - 1)) / 2], unit: ' 種', max: 9999,
      hints: [`排出 3 個人有 ${n} × ${n - 1} × ${n - 2} 種，但同樣 3 人被算了 6 次。`, '3 人的排列有 3 × 2 × 1 = 6 種。'],
      explain: `${n} × ${n - 1} × ${n - 2} ÷ 6 = ${ans} 種。`,
      steps: ss('有順序：', `${n} × ${n - 1} × ${n - 2} = ${n * (n - 1) * (n - 2)}`, '同一組重複：', '6 次', '選法：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 10), ans = (n * (n - 3)) / 2;
    return Q(rng, {
      text: `一個 ${n} 邊形，一共有幾條對角線？`,
      ans, traps: [(n * (n - 1)) / 2, n * (n - 3), ans + n, n - 3], unit: ' 條',
      hints: [`每個頂點可以連到 ${n - 3} 個頂點（不連自己和兩個鄰居）。`, '每條對角線被兩個端點各算了一次。'],
      explain: `${n} × ${n - 3} ÷ 2 = ${ans} 條。`,
      steps: ss('每個頂點：', `${n - 3} 條`, '除以 2：', `${n} × ${n - 3} ÷ 2 = ${ans}`),
      end: `${ans} 條。`,
    });
  },
]);

const cntRect = P('cnt-rectarea', '有系統的數', '面積是 N 的長方形', 3, [
  (rng) => {
    const N = rng.pick([12, 16, 18, 20, 24, 30, 36, 40, 48, 60]), list = range(1, Math.floor(Math.sqrt(N))).filter((a) => N % a === 0);
    return Q(rng, {
      text: `用 ${N} 個邊長 1 公分的正方形，拼成一個實心長方形（全部用完）。可以拼出幾種不同形狀？（${list[1] || 2}×${N / (list[1] || 2)} 和 ${N / (list[1] || 2)}×${list[1] || 2} 算同一種）`,
      ans: list.length, traps: [list.length * 2, list.length + 1, list.length - 1 || 5, Math.floor(N / 4)], unit: ' 種',
      hints: [`找兩個數相乘等於 ${N}。`, '從 1 × ' + N + ' 開始一個一個試。'],
      explain: `${list.map((a) => `${a}×${N / a}`).join('、')}，${list.length} 種。`,
      steps: ss('一個一個找：', list.map((a) => `${a} × ${N / a}`).join('、')),
      end: `${list.length} 種。`,
    });
  },
  (rng) => {
    const N = rng.pick([12, 16, 18, 20, 24, 30, 36]), list = range(1, Math.floor(Math.sqrt(N))).filter((a) => N % a === 0), per = list.map((a) => 2 * (a + N / a)), mn = Math.min(...per);
    return Q(rng, {
      text: `用 ${N} 個邊長 1 公分的正方形拼成實心長方形。周長最短是幾公分？`,
      ans: mn, traps: [Math.max(...per), per[1] && per[1] !== mn ? per[1] : mn + 2, mn - 2, N], unit: ' 公分',
      hints: ['長和寬越接近，周長越短。', `可能的形狀：${list.map((a) => `${a}×${N / a}`).join('、')}。`],
      explain: `${list.map((a, i) => `${a}×${N / a} 周長 ${per[i]}`).join('、')}，最短 ${mn}。`,
      steps: list.map((a, i) => ({ say: i ? '' : '每一種的周長：', eq: `${a} × ${N / a}：${per[i]}` })),
      end: `${mn} 公分。`,
    });
  },
  (rng) => {
    const N = rng.pick([12, 18, 20, 24, 28, 30, 36, 40, 42]), list = range(1, N).filter((a) => N % a === 0);
    return Q(rng, {
      text: `${N} 顆糖平分給一些小朋友，每人分到一樣多、剛好分完（每人至少 1 顆，至少 1 個小朋友）。小朋友的人數有幾種可能？`,
      ans: list.length, traps: [list.length - 2, list.length + 1, list.length - 1, Math.floor(N / 2)], unit: ' 種',
      hints: [`人數要能整除 ${N}。`, `找出 ${N} 的所有因數。`],
      explain: `${N} 的因數：${list.join('、')}，${list.length} 種。`,
      steps: ss(`${N} 的因數：`, list.join('、')),
      end: `${list.length} 種。`,
    });
  },
]);

const cntDice = P('cnt-dice', '有系統的數', '骰子點數', 3, [
  (rng) => {
    const s = rng.int(3, 11), list = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) list.push(`(${a},${b})`);
    return Q(rng, {
      text: `同時丟一顆紅骰子和一顆藍骰子，點數和是 ${s} 的情況有幾種？（紅 1 藍 2 和紅 2 藍 1 算不同）`,
      ans: list.length, traps: [list.length + 1, Math.ceil(list.length / 2), list.length - 1 || 6, 36], unit: ' 種',
      hints: ['紅骰子從 1 試到 6。', `藍骰子 = ${s} − 紅骰子，要在 1～6 之間。`],
      explain: `${list.join('、')}，${list.length} 種。`,
      steps: ss('（紅,藍）：', list.join('、')),
      end: `${list.length} 種。`,
    });
  },
  (rng) => {
    const ans = 6;
    return Q(rng, {
      text: '同時丟兩顆骰子，點數和最常出現的是多少？（出現方法最多的）',
      ans: 7, traps: [6, 8, 12, 2], max: 12,
      hints: ['點數和 2 只有 (1,1) 一種。', '數數看每一種和有幾種方法。'],
      explain: `和是 7 有 ${ans} 種：(1,6)(2,5)(3,4)(4,3)(5,2)(6,1)，最多。`,
      steps: range(2, 12).map((s) => ({ say: s === 2 ? '每一種和的方法數：' : '', eq: `${s}：${6 - Math.abs(7 - s)} 種` })),
      end: '是 7。',
    });
  },
  (rng) => {
    const k = rng.int(2, 6), list = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (Math.abs(a - b) === k) list.push(`(${a},${b})`);
    return Q(rng, {
      text: `丟一顆紅骰子和一顆藍骰子，兩個點數相差 ${k} 的情況有幾種？`,
      ans: list.length, traps: [list.length / 2, list.length + 2, list.length - 2 || 7, 6 - k], unit: ' 種',
      hints: [`大的比小的多 ${k}。`, '紅大或藍大都算。'],
      explain: `${list.join('、')}，${list.length} 種。`,
      steps: ss('列出來：', list.join('、')),
      end: `${list.length} 種。`,
    });
  },
]);

const cntDigits = P('cnt-digits', '有系統的數', '數字出現幾次', 3, [
  (rng) => {
    const d = rng.int(1, 9), N = rng.pick([199, 299, 300, 200, 150, 250]), ans = sum(range(1, N).map((x) => String(x).split('').filter((c) => c === String(d)).length));
    return Q(rng, {
      text: `從 1 寫到 ${N}，數字「${d}」一共寫了幾次？`,
      ans, traps: [ans - 10, ans + 10, ans + 1, Math.floor(N / 10)], unit: ' 次', max: 9999,
      hints: ['分個位、十位、百位來數。', '每 100 個數，個位出現 10 次、十位出現 10 次。'],
      explain: `個位 ${range(1, N).filter((x) => x % 10 === d).length} 次、十位 ${range(1, N).filter((x) => Math.floor(x / 10) % 10 === d).length} 次、百位 ${range(1, N).filter((x) => Math.floor(x / 100) === d).length} 次，一共 ${ans} 次。`,
      steps: ss('個位：', `${range(1, N).filter((x) => x % 10 === d).length}`, '十位：', `${range(1, N).filter((x) => Math.floor(x / 10) % 10 === d).length}`, '百位：', `${range(1, N).filter((x) => Math.floor(x / 100) === d).length}`, '一共：', `${ans}`),
      end: `${ans} 次。`,
    });
  },
  (rng) => {
    const N = rng.pick([99, 199, 299, 999]), ans = range(1, N).filter((x) => !String(x).includes('0') && String(x).length === 3 ? false : !String(x).includes('0')).length;
    const d = rng.int(1, 9), cnt = range(1, N).filter((x) => String(x).includes(String(d))).length;
    return Q(rng, {
      text: `從 1 到 ${N}，有幾個數「含有」數字 ${d}（出現 1 次以上都只算 1 個數）？${ans ? '' : ''}`,
      ans: cnt, traps: [cnt + 1, cnt - 1, cnt + 10, Math.floor(N / 10)], unit: ' 個', max: 9999,
      hints: [`先算「不含 ${d}」的數有幾個。`, '再用全部減掉。'],
      explain: `不含 ${d} 的有 ${N - cnt} 個，${N} − ${N - cnt} = ${cnt} 個。`,
      steps: ss(`不含 ${d}：`, `${N - cnt}`, '含有：', `${N} − ${N - cnt} = ${cnt}`),
      end: `${cnt} 個。`,
    });
  },
  (rng) => {
    const a = rng.int(1, 300), b = a + rng.int(20, 200), ans = sum(range(a, b).map((x) => String(x).length));
    return Q(rng, {
      text: `把 ${a} 到 ${b} 的整數全部寫出來，一共要寫幾個數字？`,
      ans, traps: [b - a + 1, ans + 3, ans - 2, 3 * (b - a + 1)].filter((x) => x !== ans), unit: ' 個', max: 9999,
      hints: ['分成一位數、兩位數、三位數各有幾個。', `${a} 到 ${b} 一共 ${b - a + 1} 個數。`],
      explain: [1, 2, 3].map((L) => { const c = range(a, b).filter((x) => String(x).length === L).length; return c ? `${L} 位數 ${c} 個 × ${L}` : ''; }).filter(Boolean).join(' + ') + ` = ${ans}。`,
      steps: [1, 2, 3].map((L) => [L, range(a, b).filter((x) => String(x).length === L).length]).filter(([, c]) => c).map(([L, c], i) => ({ say: i ? '' : '分位數：', eq: `${L} 位數：${c} × ${L} = ${c * L}` })).concat(ss('一共：', `${ans}`)),
      end: `${ans} 個。`,
    });
  },
]);

const cntCoins = P('cnt-coins', '有系統的數', '湊錢', 3, [
  (rng) => {
    const N = rng.int(20, 40), list = [];
    for (let a = 0; a * 10 <= N; a++) for (let b = 0; a * 10 + b * 5 <= N; b++) list.push([a, b]);
    return Q(rng, {
      text: `用 10 元、5 元、1 元硬幣（每種都很多）湊 ${N} 元，有幾種湊法？`,
      ans: list.length, traps: [list.length + 1, list.length - 1, list.length + 3, Math.floor(N / 5) + 1], unit: ' 種',
      hints: ['先決定 10 元幾個，再決定 5 元幾個，剩下補 1 元。', '依 10 元個數分類。'],
      explain: range(0, Math.floor(N / 10)).map((a) => `10 元 ${a} 個：${Math.floor((N - 10 * a) / 5) + 1} 種`).join('；') + `，一共 ${list.length} 種。`,
      steps: range(0, Math.floor(N / 10)).map((a) => ({ say: a ? '' : '依 10 元個數：', eq: `${a} 個 10 元：${Math.floor((N - 10 * a) / 5) + 1} 種` })).concat(ss('加起來：', `${list.length}`)),
      end: `${list.length} 種。`,
    });
  },
  (rng) => {
    const N = rng.int(10, 30) * 10, list = [];
    for (let a = 0; a * 100 <= N; a++) for (let b = 0; a * 100 + b * 50 <= N; b++) if ((N - a * 100 - b * 50) % 10 === 0) list.push([a, b]);
    return Q(rng, {
      text: `用 100 元、50 元、10 元（每種都很多）湊 ${N} 元，有幾種湊法？`,
      ans: list.length, traps: [list.length + 1, list.length - 1, list.length + 2, N / 50], unit: ' 種',
      hints: ['依 100 元的張數分類。', '每一類再看 50 元可以用幾個。'],
      explain: `一共 ${list.length} 種。`,
      steps: range(0, Math.floor(N / 100)).map((a) => ({ say: a ? '' : '依 100 元張數：', eq: `${a} 張 100 元：${Math.floor((N - 100 * a) / 50) + 1} 種` })).concat(ss('加起來：', `${list.length}`)),
      end: `${list.length} 種。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 4), b = rng.int(1, 3), c = rng.int(1, 3), sums = new Set();
    for (let x = 0; x <= a; x++) for (let y = 0; y <= b; y++) for (let z = 0; z <= c; z++) if (x + y + z > 0) sums.add(x + 5 * y + 10 * z);
    return Q(rng, {
      text: `毛毛有 ${a} 個 1 元、${b} 個 5 元、${c} 個 10 元硬幣。拿出一些（至少一個），可以剛好付出幾種不同的金額？`,
      ans: sums.size, traps: [(a + 1) * (b + 1) * (c + 1) - 1, sums.size + 1, sums.size - 1, a + b + c], unit: ' 種',
      hints: ['因為 1 元不夠 5 個，不同拿法的金額不會重複嗎？檢查看看。', '依 10 元、5 元的個數分類算金額。'],
      explain: `可以付出的金額有 ${sums.size} 種：${[...sums].sort((x, y) => x - y).join('、')}。`,
      steps: ss('可以付的金額：', [...sums].sort((x, y) => x - y).join('、')),
      end: `${sums.size} 種。`,
    });
  },
]);

const cntTriSide = P('cnt-tri', '有系統的數', '三角形有幾種', 3, [
  (rng) => {
    const p = rng.int(12, 24), list = [];
    for (let a = 1; a <= p; a++) for (let b = a; b <= p; b++) { const c = p - a - b; if (c >= b && a + b > c) list.push([a, b, c]); }
    return Q(rng, {
      text: `周長 ${p} 公分、三邊都是整數公分的三角形（不管順序）有幾種？`,
      ans: list.length, traps: [list.length + 1, list.length - 1 || list.length + 2, list.length + 3, Math.floor(p / 3)], unit: ' 種',
      hints: ['從小到大：a ≤ b ≤ c，而且 a + b > c。', `最長邊 c 要比 ${p} 的一半小。`],
      explain: `${list.map((x) => x.join('、')).join('；')}，一共 ${list.length} 種。`,
      steps: list.map((x, i) => ({ say: i ? '' : '一個一個列：', eq: x.join(' + ') })),
      end: `${list.length} 種。`,
    });
  },
  (rng) => {
    const p = rng.int(10, 30), list = [];
    for (let a = 1; 2 * a < p; a++) { const c = p - 2 * a; if (c > 0 && 2 * a > c) list.push([a, a, c]); }
    return Q(rng, {
      text: `周長 ${p} 公分、三邊都是整數公分的「等腰三角形」有幾種？`,
      ans: list.length, traps: [list.length + 1, list.length - 1 || list.length + 2, Math.floor(p / 2), Math.floor(p / 4)], unit: ' 種',
      hints: ['兩條腰一樣長，設腰是 a。', `底 = ${p} − 2a，而且 2a 要比底長。`],
      explain: `${list.map((x) => x.join('、')).join('；')}，${list.length} 種。`,
      steps: list.map((x, i) => ({ say: i ? '' : '腰長一個一個試：', eq: `腰 ${x[0]}、底 ${x[2]}` })),
      end: `${list.length} 種。`,
    });
  },
  (rng) => {
    const m = rng.int(4, 8), list = [];
    for (let a = 1; a <= m; a++) for (let b = a; b <= m; b++) for (let c = b; c <= m; c++) if (a + b > c && c === m) list.push([a, b, c]);
    return Q(rng, {
      text: `三邊都是整數公分，而且最長邊剛好是 ${m} 公分的三角形（不管順序）有幾種？`,
      ans: list.length, traps: [list.length + 1, list.length - 1, m * m, m], unit: ' 種',
      hints: [`另外兩邊都不超過 ${m}，而且加起來要大於 ${m}。`, '依最短邊分類。'],
      explain: `一共 ${list.length} 種。`,
      steps: range(1, m).map((a) => ({ say: a === 1 ? '依最短邊：' : '', eq: `最短 ${a}：${list.filter((x) => x[0] === a).length} 種` })).concat(ss('加起來：', `${list.length}`)),
      end: `${list.length} 種。`,
    });
  },
]);

const cntGames = P('cnt-best3', '有系統的數', '比賽的過程', 3, [
  (rng) => {
    const [a, b] = two(rng);
    return Q(rng, {
      text: `${a}和${b}下棋，先贏 2 局的人獲勝（沒有平手）。比賽過程（每局誰贏）有幾種？`,
      ans: 6, traps: [4, 8, 3, 5], unit: ' 種',
      hints: ['用樹狀圖：第 1 局誰贏，第 2 局誰贏……', '有人贏 2 局就停。'],
      explain: '甲甲、乙乙、甲乙甲、甲乙乙、乙甲甲、乙甲乙，共 6 種。',
      steps: ss('2 局結束：', '甲甲、乙乙', '3 局結束：', '甲乙甲、甲乙乙、乙甲甲、乙甲乙'),
      end: '6 種。',
    });
  },
  (rng) => {
    const [a, b] = two(rng), ans = 20;
    return Q(rng, {
      text: `${a}和${b}比賽，先贏 3 局的人獲勝（沒有平手）。比賽過程有幾種？`,
      ans, traps: [10, 16, 32, 8], unit: ' 種',
      hints: ['分「3 局結束」「4 局結束」「5 局結束」。', '例如 4 局結束：最後一局是贏家贏的，前 3 局贏家贏 2 局。'],
      explain: '3 局：2 種；4 局：2 × 3 = 6 種；5 局：2 × 6 = 12 種；共 20 種。',
      steps: ss('3 局結束：', '2', '4 局結束：', '2 × 3 = 6', '5 局結束：', '2 × 6 = 12', '加起來：', '20'),
      end: '20 種。',
    });
  },
  (rng) => {
    const n = rng.int(3, 5), ans = 2 ** n;
    return Q(rng, {
      text: `丟一枚硬幣 ${n} 次，記錄每次的正反。一共有幾種不同的結果（順序不同算不同）？`,
      ans, traps: [2 * n, n + 1, ans / 2, ans + 2], unit: ' 種',
      hints: ['每次有 2 種。', `${n} 次就是 ${n} 個 2 相乘。`],
      explain: `${Array(n).fill(2).join(' × ')} = ${ans} 種。`,
      steps: ss('每次 2 種：', `${Array(n).fill(2).join(' × ')} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

const cntCircle = P('cnt-circle', '有系統的數', '圍成一圈', 3, [
  (rng) => {
    const L = rng.int(6, 30) * 10, d = rng.pick([5, 10]), ans = L / d;
    return Q(rng, {
      text: `圓形操場一圈 ${L} 公尺，每隔 ${d} 公尺插一面旗子。一共插幾面？`,
      ans, traps: [ans + 1, ans - 1, ans * 2, L / 2], unit: ' 面',
      hints: ['圍成一圈：旗子數 = 間隔數。', `${L} ÷ ${d}。`],
      explain: `${L} ÷ ${d} = ${ans} 面。`,
      steps: ss('間隔數：', `${L} ÷ ${d} = ${ans}`, '圍一圈：', `旗子 ${ans} 面`),
      end: `${ans} 面。`,
    });
  },
  (rng) => {
    const a = rng.int(5, 12), b = rng.int(4, 10), d = rng.pick([1, 2]), ans = (2 * (a + b)) / d;
    return Q(rng, {
      text: `長方形花圃長 ${a * d * 2} 公尺、寬 ${b * d * 2} 公尺，沿著四周每隔 ${d * 2} 公尺種一棵樹，四個角都要種。一共種幾棵？`,
      ans: 2 * (a + b), traps: [2 * (a + b) + 4, 2 * (a + b) - 4, (a + 1) * 2 + (b + 1) * 2, a * b], unit: ' 棵',
      hints: ['圍成一圈：棵數 = 間隔數。', `周長 ${2 * (a * d * 2 + b * d * 2)} 公尺。`],
      explain: `周長 ${2 * (a * d * 2 + b * d * 2)} ÷ ${d * 2} = ${2 * (a + b)} 棵。${ans ? '' : ''}`,
      steps: ss('周長：', `(${a * d * 2} + ${b * d * 2}) × 2 = ${2 * (a * d * 2 + b * d * 2)}`, '棵數：', `${2 * (a * d * 2 + b * d * 2)} ÷ ${d * 2} = ${2 * (a + b)}`),
      end: `${2 * (a + b)} 棵。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 6), f = (k) => range(1, k).reduce((a, b) => a * b, 1), ans = f(n - 1);
    return Q(rng, {
      text: `${n} 個小朋友手牽手圍成一圈。轉一轉看起來一樣的算同一種，一共有幾種不同的圍法？`,
      ans, traps: [f(n), f(n - 1) / 2, n, ans + 1], unit: ' 種',
      hints: ['先固定一個人的位置，其他人再排。', `其他 ${n - 1} 人排成一排。`],
      explain: `固定一人，其他 ${n - 1} 人排：${range(1, n - 1).reverse().join(' × ')} = ${ans} 種。`,
      steps: ss('固定一人：', '轉一轉一樣的只算一次', '其他人：', `${range(1, n - 1).reverse().join(' × ')} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

const cntColor = P('cnt-color', '有系統的數', '塗顏色', 3, [
  (rng) => {
    const k = rng.int(3, 5), n = rng.int(3, 4), ans = k * (k - 1) ** (n - 1);
    return Q(rng, {
      text: `一排 ${n} 個格子，用 ${k} 種顏色塗，相鄰的格子不能同色（顏色可以不用完）。有幾種塗法？`,
      visual: htab([Array(n).fill('')]),
      ans, traps: [k ** n, k * (k - 1) * (k - 2), ans + k, ans / k], unit: ' 種', max: 9999,
      hints: [`第 1 格 ${k} 種。`, `後面每格只要和前一格不同：${k - 1} 種。`],
      explain: `${k} × ${Array(n - 1).fill(k - 1).join(' × ')} = ${ans} 種。`,
      steps: ss('第 1 格：', `${k}`, '後面每格：', `${k - 1}`, '相乘：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 5), ans = k * (k - 1) * (k - 2);
    return Q(rng, {
      text: `一面旗子分成 3 條（直的），每條塗一種顏色，3 條顏色都不一樣。有 ${k} 種顏色可選，有幾種塗法？`,
      ans, traps: [k ** 3, k * (k - 1) ** 2, ans / 6 > 0 ? ans / 6 : 1, ans + k], unit: ' 種',
      hints: [`第 1 條 ${k} 種，第 2 條 ${k - 1} 種。`, `第 3 條 ${k - 2} 種。`],
      explain: `${k} × ${k - 1} × ${k - 2} = ${ans} 種。`,
      steps: ss('相乘：', `${k} × ${k - 1} × ${k - 2} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 5), ans = k * (k - 1) * (k - 2) + k * (k - 1) * 1 * 0 + k * (k - 1) * (k - 1) - k * (k - 1) * (k - 1) + k * (k - 1) * (k - 2) * 0;
    // 三格排成三角形（三格兩兩相鄰）：全部不同色
    return Q(rng, {
      text: `三個國家兩兩相鄰（每兩個都有共同的邊界），相鄰的要塗不同顏色。用 ${k} 種顏色，有幾種塗法？`,
      ans, traps: [k ** 3, k * (k - 1) * (k - 1), ans + k, ans / 2], unit: ' 種',
      hints: ['三個國家兩兩相鄰，所以三個都要不同色。', `${k} × ${k - 1} × ${k - 2}。`],
      explain: `三個都不同色：${k} × ${k - 1} × ${k - 2} = ${ans} 種。`,
      steps: ss('三個都不同色：', `${k} × ${k - 1} × ${k - 2} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

// ======================= 巧算與倒推 =======================
const smartDist = P('smart-dist', '巧算與倒推', '分配律巧算', 3, [
  (rng) => {
    const a = rng.int(12, 89), k = rng.pick([99, 999, 101, 1001]), ans = a * k;
    return Q(rng, {
      text: `巧算：${a} × ${k} = ？`,
      ans, traps: [ans + a, ans - a, a * (k + 1), ans + 10], max: 999999,
      hints: [`${k} 接近 ${k > 500 ? 1000 : 100}。`, `${a} × ${k > 500 ? 1000 : 100} ${k % 10 === 9 ? '−' : '+'} ${a}。`],
      explain: `${a} × ${k > 500 ? 1000 : 100} ${k % 10 === 9 ? '−' : '+'} ${a} = ${ans}。`,
      steps: ss('拆開：', `${k} = ${k > 500 ? 1000 : 100} ${k % 10 === 9 ? '−' : '+'} 1`, '計算：', `${a * (k > 500 ? 1000 : 100)} ${k % 10 === 9 ? '−' : '+'} ${a} = ${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(12, 99), b = rng.int(11, 89), c = 100 - b, ans = a * 100;
    return Q(rng, {
      text: `巧算：${a} × ${b} + ${a} × ${c} = ？`,
      ans, traps: [a * b * c, ans + a, ans - a, a + 100], max: 99999,
      hints: [`兩項都有 ${a}。`, `${b} + ${c} = 100。`],
      explain: `${a} × (${b} + ${c}) = ${a} × 100 = ${ans}。`,
      steps: ss('提出相同的：', `${a} × (${b} + ${c})`, '計算：', `${a} × 100 = ${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 9) * 4, a = 25, ans = a * k;
    return Q(rng, {
      text: `巧算：25 × ${k} = ？（提示：25 × 4 = 100）`,
      ans, traps: [ans + 25, ans - 25, ans * 2, k * 4], max: 99999,
      hints: [`${k} = 4 × ${k / 4}。`, `25 × 4 × ${k / 4}。`],
      explain: `25 × 4 × ${k / 4} = 100 × ${k / 4} = ${ans}。`,
      steps: ss('拆開：', `${k} = 4 × ${k / 4}`, '計算：', `100 × ${k / 4} = ${ans}`),
      end: `${ans}。`,
    });
  },
]);

const smartGauss = P('smart-gauss', '巧算與倒推', '等差數列求和', 3, [
  (rng) => {
    const a = rng.int(1, 30), d = rng.int(2, 7), n = rng.int(10, 30), L = a + d * (n - 1), s = ((a + L) * n) / 2;
    if (!Number.isInteger(s)) return smartGauss.variants[0](rng);
    return Q(rng, {
      text: `${a} + ${a + d} + ${a + 2 * d} + …… + ${L} = ？`,
      ans: s, traps: [s + L, s - a, (a + L) * n, s + d], max: 99999,
      hints: [`先算有幾項：(${L} − ${a}) ÷ ${d} + 1。`, '和 = (首項 + 末項) × 項數 ÷ 2。'],
      explain: `項數 ${n}，(${a} + ${L}) × ${n} ÷ 2 = ${s}。`,
      steps: ss('項數：', `(${L} − ${a}) ÷ ${d} + 1 = ${n}`, '和：', `(${a} + ${L}) × ${n} ÷ 2 = ${s}`),
      end: `${s}。`,
    });
  },
  (rng) => {
    const n = rng.int(10, 30), ans = n * n;
    return Q(rng, {
      text: `1 + 3 + 5 + …… + ${2 * n - 1} = ？`,
      ans, traps: [n * (n + 1), ans - 1, (n * (n + 1)) / 2, ans + 2 * n], max: 99999,
      hints: [`一共 ${n} 個單數。`, '前 n 個單數的和是 n × n。'],
      explain: `${n} × ${n} = ${ans}。`,
      steps: ss('項數：', `${n}`, '和：', `${n} × ${n} = ${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(10, 50), n = rng.int(5, 15), s = n * a + (n * (n - 1)) / 2;
    return Q(rng, {
      text: `毛毛第一天存 ${a} 元，以後每天比前一天多存 1 元。${n} 天一共存了幾元？`,
      ans: s, traps: [n * a, s + n, s - n, (a + n) * n], unit: ' 元', max: 99999,
      hints: [`最後一天存 ${a + n - 1} 元。`, `(${a} + ${a + n - 1}) × ${n} ÷ 2。`],
      explain: `(${a} + ${a + n - 1}) × ${n} ÷ 2 = ${s} 元。`,
      steps: ss('最後一天：', `${a + n - 1}`, '總和：', `(${a} + ${a + n - 1}) × ${n} ÷ 2 = ${s}`),
      end: `${s} 元。`,
    });
  },
]);

const smartBack = P('smart-back', '巧算與倒推', '還原問題', 3, [
  (rng) => {
    const e = rng.int(5, 30), a = rng.int(3, 15), b = rng.int(5, 20);
    const x2 = (e + a) * 2, x1 = x2 + b, x0 = x1 * 2;
    return Q(rng, {
      text: `萊德有一些零用錢：先用掉一半，再買了 ${b} 元的貼紙，又用掉剩下的一半，最後捐了 ${a} 元，剩 ${e} 元。原來有幾元？`,
      ans: x0, traps: [x0 - b, x0 + a, x1, x0 / 2], unit: ' 元', max: 99999,
      hints: ['從最後倒推：捐之前、用一半之前……', `捐之前 ${e + a}，用掉一半之前 ${x2}。`],
      explain: `${e} + ${a} = ${e + a}，× 2 = ${x2}，+ ${b} = ${x1}，× 2 = ${x0} 元。`,
      steps: ss('捐之前：', `${e} + ${a} = ${e + a}`, '用一半之前：', `${e + a} × 2 = ${x2}`, '買貼紙之前：', `${x2} + ${b} = ${x1}`, '一開始：', `${x1} × 2 = ${x0}`),
      end: `${x0} 元。`,
    });
  },
  (rng) => {
    const f = rng.int(8, 20), A = f * 3 / 2, B = f / 2, w = rng.sample(NAMES, 2);
    if (f % 2) return smartBack.variants[1](rng);
    return Q(rng, {
      text: `${w[0]}把自己的卡片分給${w[1]}，給的張數和${w[1]}原本的一樣多。之後${w[1]}也把卡片給${w[0]}，給的張數和${w[0]}當時剩下的一樣多。最後兩人都有 ${f} 張。${w[0]}原來有幾張？`,
      ans: (f / 2 + f) / 2 + (f + f / 2) / 2 / 1 > 0 ? (() => { // 倒推
        let a = f, b = f; a = a / 2; b = b + a; // 第二次之前
        b = b / 2; a = a + b; return a;
      })() : A, traps: [f, A, B + f, f + 1], unit: ' 張', max: 9999,
      hints: ['倒推：最後一步之前，' + w[0] + '有一半。', '每一步「給的和對方一樣多」，對方變 2 倍，倒推就除以 2。'],
      explain: (() => { let a = f, b = f; a /= 2; b += a; const m = `${w[0]} ${a}、${w[1]} ${b}`; b /= 2; a += b; return `最後 ${f}、${f}；第二次之前 ${m}；一開始 ${w[0]} ${a}、${w[1]} ${b}。`; })(),
      steps: (() => { let a = f, b = f; const s1 = `${f}、${f}`; a /= 2; b += a; const s2 = `${a}、${b}`; b /= 2; a += b; return ss('最後：', s1, `${w[1]}給之前：`, s2, `${w[0]}給之前：`, `${a}、${b}`); })(),
      end: '倒推完成。',
    });
  },
  (rng) => {
    const x = rng.int(5, 40), a = rng.int(2, 6), b = rng.int(3, 20), c = rng.int(2, 5), r = (x * a + b) * c;
    return Q(rng, {
      text: `一個數乘 ${a}，加 ${b}，再乘 ${c}，得到 ${r}。這個數是多少？`,
      ans: x, traps: [x + 1, x - 1, Math.floor(r / (a * c)), Math.floor((r - b) / (a * c))].filter((y) => y !== x), max: 99999,
      hints: ['從最後一步倒回去。', `${r} ÷ ${c} = ${r / c}。`],
      explain: `${r} ÷ ${c} = ${r / c}，− ${b} = ${r / c - b}，÷ ${a} = ${x}。`,
      steps: ss('÷', `${r} ÷ ${c} = ${r / c}`, '−', `${r / c} − ${b} = ${r / c - b}`, '÷', `${r / c - b} ÷ ${a} = ${x}`),
      end: `${x}。`,
    });
  },
]);

const smartLegs = P('smart-legs', '巧算與倒推', '雞兔同籠', 3, [
  (rng) => {
    const s = rng.int(3, 15), d = rng.int(3, 15), h = s + d, l = 8 * s + 6 * d;
    return Q(rng, {
      text: `蜘蛛有 8 隻腳，蜻蜓有 6 隻腳。一共 ${h} 隻、${l} 隻腳。蜘蛛有幾隻？`,
      ans: s, traps: [d, s + 1, Math.floor(l / 8), h - s + 1], unit: ' 隻',
      hints: [`假設全是蜻蜓，有 ${6 * h} 隻腳。`, '每隻蜘蛛多 2 隻腳。'],
      explain: `(${l} − ${6 * h}) ÷ 2 = ${s} 隻。`,
      steps: ss('全是蜻蜓：', `${h} × 6 = ${6 * h}`, '多出：', `${l} − ${6 * h} = ${l - 6 * h}`, '÷ 2：', `${s}`),
      end: `${s} 隻。`,
    });
  },
  (rng) => {
    const n = rng.int(15, 30), wrong = rng.int(1, 8), right = n - wrong, a = rng.pick([4, 5]), b = rng.pick([1, 2]), s = right * a - wrong * b;
    return Q(rng, {
      text: `搶答比賽 ${n} 題，答對一題得 ${a} 分，答錯一題扣 ${b} 分（每題都有作答）。毛毛得了 ${s} 分，答錯幾題？`,
      ans: wrong, traps: [wrong + 1, right, Math.floor((n * a - s) / a), wrong - 1 || 9], unit: ' 題',
      hints: [`如果全對，得 ${n * a} 分。`, `每錯一題，少 ${a} + ${b} = ${a + b} 分。`],
      explain: `(${n * a} − ${s}) ÷ ${a + b} = ${wrong} 題。`,
      steps: ss('全對：', `${n} × ${a} = ${n * a}`, '差：', `${n * a} − ${s} = ${n * a - s}`, '每錯一題少：', `${a + b}`, '錯：', `${n * a - s} ÷ ${a + b} = ${wrong}`),
      end: `${wrong} 題。`,
    });
  },
  (rng) => {
    const big = rng.int(3, 10), small = rng.int(3, 10), B = rng.pick([6, 8]), S = rng.pick([4, 3]), n = big + small, tot = big * B + small * S;
    return Q(rng, {
      text: `${n} 條船載了 ${tot} 人，大船每條坐 ${B} 人，小船每條坐 ${S} 人，都坐滿。大船有幾條？`,
      ans: big, traps: [small, big + 1, Math.floor(tot / B), n - big + 1], unit: ' 條',
      hints: [`假設全是小船，可坐 ${S * n} 人。`, `每條大船多坐 ${B - S} 人。`],
      explain: `(${tot} − ${S * n}) ÷ ${B - S} = ${big} 條。`,
      steps: ss('全是小船：', `${n} × ${S} = ${S * n}`, '多出：', `${tot} − ${S * n} = ${tot - S * n}`, `÷ ${B - S}：`, `${big}`),
      end: `${big} 條。`,
    });
  },
]);

const smartSurplus = P('smart-surplus', '巧算與倒推', '盈虧問題', 3, [
  (rng) => {
    const n = rng.int(5, 15), a = rng.int(3, 6), b = a + rng.int(1, 3), more = rng.int(1, 10), tot = n * a + more, lack = n * b - tot;
    if (lack <= 0) return smartSurplus.variants[0](rng);
    return Q(rng, {
      text: `分糖果給小朋友：每人 ${a} 顆，會多 ${more} 顆；每人 ${b} 顆，會少 ${lack} 顆。有幾個小朋友？`,
      ans: n, traps: [n + 1, n - 1, more + lack, Math.floor(tot / a)], unit: ' 個',
      hints: [`每人多分 ${b - a} 顆，總共差了 ${more} + ${lack} = ${more + lack} 顆。`, `${more + lack} ÷ ${b - a}。`],
      explain: `(${more} + ${lack}) ÷ (${b} − ${a}) = ${n} 個。糖果有 ${tot} 顆。`,
      steps: ss('總差：', `${more} + ${lack} = ${more + lack}`, '每人差：', `${b} − ${a} = ${b - a}`, '人數：', `${more + lack} ÷ ${b - a} = ${n}`),
      end: `${n} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 15), a = rng.int(3, 6), b = a + rng.int(1, 3), more = rng.int(1, 10), tot = n * a + more, lack = n * b - tot;
    if (lack <= 0) return smartSurplus.variants[1](rng);
    return Q(rng, {
      text: `分鉛筆：每人 ${a} 枝，多 ${more} 枝；每人 ${b} 枝，少 ${lack} 枝。鉛筆有幾枝？`,
      ans: tot, traps: [tot + more, n * b, tot - lack, n], unit: ' 枝',
      hints: ['先求人數。', `人數 = (${more} + ${lack}) ÷ ${b - a} = ${n}。`],
      explain: `人數 ${n}，鉛筆 ${n} × ${a} + ${more} = ${tot} 枝。`,
      steps: ss('人數：', `(${more} + ${lack}) ÷ ${b - a} = ${n}`, '鉛筆：', `${n} × ${a} + ${more} = ${tot}`),
      end: `${tot} 枝。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 15), a = rng.int(3, 6), b = a + rng.int(1, 3), m1 = rng.int(10, 20), m2 = rng.int(1, m1 - 1);
    const tot = n * a + m1, chk = n * b + m2;
    if (chk !== tot) { const nn = (m1 - m2) / (b - a); if (!Number.isInteger(nn) || nn < 2) return smartSurplus.variants[2](rng); const T = nn * a + m1;
      return Q(rng, {
        text: `分蘋果：每人 ${a} 個，多 ${m1} 個；每人 ${b} 個，還多 ${m2} 個。有幾個人？`,
        ans: nn, traps: [nn + 1, nn - 1, m1 + m2, Math.floor(T / b)], unit: ' 人',
        hints: ['兩次都有多，差是 ' + (m1 - m2) + ' 個。', `每人多分 ${b - a} 個。`],
        explain: `(${m1} − ${m2}) ÷ (${b} − ${a}) = ${nn} 人。`,
        steps: ss('多的差：', `${m1} − ${m2} = ${m1 - m2}`, '每人差：', `${b - a}`, '人數：', `${nn}`),
        end: `${nn} 人。`,
      });
    }
    return smartSurplus.variants[2](rng);
  },
]);

const smartAge = P('smart-age', '巧算與倒推', '年齡問題', 3, [
  (rng) => {
    const c = rng.int(5, 12), k = rng.int(3, 5), p = c * k, n = rng.int(2, 10), [w] = two(rng);
    const m = (p + n) / (c + n);
    if (!Number.isInteger(m)) return smartAge.variants[0](rng);
    return Q(rng, {
      text: `今年媽媽的年齡是${w}的 ${k} 倍，${n} 年後媽媽的年齡是${w}的 ${m} 倍。${w}今年幾歲？`,
      ans: c, traps: [c + 1, c - 1, p, c + n], unit: ' 歲',
      hints: ['年齡差永遠不變。', `今年差 ${k - 1} 份，${n} 年後差 ${m - 1} 份。`],
      explain: `${w} ${c} 歲、媽媽 ${p} 歲；${n} 年後 ${c + n} 和 ${p + n}，正好 ${m} 倍。`,
      steps: ss('今年：', `媽媽 = ${w} × ${k}`, '試試看：', `${w} ${c} 歲、媽媽 ${p} 歲`, `${n} 年後：`, `${p + n} ÷ ${c + n} = ${m} ✓`),
      end: `${c} 歲。`,
    });
  },
  (rng) => {
    const c = rng.int(5, 12), f = c + rng.int(24, 32), k = rng.int(2, 3), x = (f - k * c) / (k - 1), [w] = two(rng);
    if (!Number.isInteger(x) || x <= 0) return smartAge.variants[1](rng);
    return Q(rng, {
      text: `${w}今年 ${c} 歲，爸爸今年 ${f} 歲。幾年後爸爸的年齡剛好是${w}的 ${k} 倍？`,
      ans: x, traps: [x + 1, x - 1, f - c, Math.floor(f / k) - c], unit: ' 年',
      hints: [`年齡差 ${f - c} 歲，不變。`, `那時爸爸是${w}的 ${k} 倍，差是 ${k - 1} 份 = ${f - c}。`],
      explain: `那時${w} ${(f - c) / (k - 1)} 歲，${(f - c) / (k - 1)} − ${c} = ${x} 年後。`,
      steps: ss('年齡差：', `${f} − ${c} = ${f - c}`, `${k - 1} 份 = ${f - c}：`, `1 份 = ${(f - c) / (k - 1)}`, '幾年後：', `${(f - c) / (k - 1)} − ${c} = ${x}`),
      end: `${x} 年後。`,
    });
  },
  (rng) => {
    const a = rng.int(5, 15), b = rng.int(30, 45), n = rng.int(3, 10), [w] = two(rng);
    return Q(rng, {
      text: `${n} 年前，${w}和爺爺的年齡加起來是 ${a + b - 2 * n} 歲。今年兩人年齡加起來是幾歲？`,
      ans: a + b, traps: [a + b - n, a + b + n, a + b - 2 * n, a + b + 2 * n], unit: ' 歲',
      hints: [`${n} 年來每個人都長了 ${n} 歲。`, `兩人一共多 ${2 * n} 歲。`],
      explain: `${a + b - 2 * n} + ${2 * n} = ${a + b} 歲。`,
      steps: ss('每人長：', `${n}`, '兩人：', `${a + b - 2 * n} + ${2 * n} = ${a + b}`),
      end: `${a + b} 歲。`,
    });
  },
]);

const smartMeet = P('smart-meet', '巧算與倒推', '相遇和追趕', 3, [
  (rng) => {
    const a = rng.int(40, 80), b = rng.int(40, 80), t = rng.int(5, 20), D = (a + b) * t, [p, q] = two(rng);
    return Q(rng, {
      text: `${p}和${q}從相距 ${D} 公尺的兩地同時出發、面對面走。${p}每分鐘走 ${a} 公尺，${q}每分鐘走 ${b} 公尺。幾分鐘後相遇？`,
      ans: t, traps: [t + 1, Math.floor(D / a), Math.floor(D / b), t * 2], unit: ' 分鐘',
      hints: ['兩人每分鐘一共靠近多少？', `${a} + ${b} = ${a + b} 公尺。`],
      explain: `${D} ÷ (${a} + ${b}) = ${t} 分鐘。`,
      steps: ss('每分鐘靠近：', `${a} + ${b} = ${a + b}`, '相遇時間：', `${D} ÷ ${a + b} = ${t}`),
      end: `${t} 分鐘。`,
    });
  },
  (rng) => {
    const a = rng.int(60, 100), b = rng.int(30, a - 10), t = rng.int(5, 20), D = (a - b) * t, [p, q] = two(rng);
    return Q(rng, {
      text: `${q}在${p}前面 ${D} 公尺，兩人同時往同一個方向走。${p}每分鐘 ${a} 公尺，${q}每分鐘 ${b} 公尺。${p}幾分鐘後追上${q}？`,
      ans: t, traps: [Math.floor(D / a), Math.floor(D / (a + b)) || t + 2, t + 1, t * 2], unit: ' 分鐘',
      hints: [`每分鐘${p}比${q}多走幾公尺？`, `${a} − ${b} = ${a - b}。`],
      explain: `${D} ÷ (${a} − ${b}) = ${t} 分鐘。`,
      steps: ss('每分鐘追近：', `${a} − ${b} = ${a - b}`, '追上時間：', `${D} ÷ ${a - b} = ${t}`),
      end: `${t} 分鐘。`,
    });
  },
  (rng) => {
    const a = rng.int(40, 80), b = rng.int(40, 80), t = rng.int(5, 15), D = (a + b) * t, [p, q] = two(rng);
    return Q(rng, {
      text: `${p}和${q}從兩地同時出發、面對面走，${t} 分鐘後相遇。${p}每分鐘 ${a} 公尺，${q}每分鐘 ${b} 公尺。兩地相距幾公尺？`,
      ans: D, traps: [a * t, b * t, D + a, (a + b) * (t + 1)], unit: ' 公尺', max: 99999,
      hints: ['相遇時，兩人走的路加起來就是全程。', `(${a} + ${b}) × ${t}。`],
      explain: `(${a} + ${b}) × ${t} = ${D} 公尺。`,
      steps: ss('每分鐘：', `${a} + ${b} = ${a + b}`, '全程：', `${a + b} × ${t} = ${D}`),
      end: `${D} 公尺。`,
    });
  },
]);

const smartAvg = P('smart-avg', '巧算與倒推', '平均數', 3, [
  (rng) => {
    const n = rng.int(4, 8), m = rng.int(30, 60), x = rng.int(m + 5, m + 40), nm = (n * m + x) / (n + 1);
    if (!Number.isInteger(nm)) return smartAvg.variants[0](rng);
    return Q(rng, {
      text: `${n} 個小朋友平均體重 ${m} 公斤，又來了一位 ${x} 公斤的大朋友。現在 ${n + 1} 人的平均體重是幾公斤？`,
      ans: nm, traps: [(m + x) / 2 === Math.floor((m + x) / 2) ? (m + x) / 2 : nm + 2, nm + 1, nm - 1, m], unit: ' 公斤',
      hints: [`原來總重 ${n * m}。`, `加上 ${x}，再除以 ${n + 1}。`],
      explain: `(${n * m} + ${x}) ÷ ${n + 1} = ${nm} 公斤。`,
      steps: ss('原來總重：', `${n} × ${m} = ${n * m}`, '新的總重：', `${n * m + x}`, '平均：', `${n * m + x} ÷ ${n + 1} = ${nm}`),
      end: `${nm} 公斤。`,
    });
  },
  (rng) => {
    const a = rng.int(70, 90), b = rng.int(70, 95), c = rng.int(60, 100), m = (a + b + c) / 3;
    if (!Number.isInteger(m)) return smartAvg.variants[1](rng);
    return Q(rng, {
      text: `國語、數學、英語三科平均 ${m} 分。國語 ${a} 分，數學 ${b} 分，英語幾分？`,
      ans: c, traps: [m, c + 1, c - 1, 3 * m - a], unit: ' 分',
      hints: [`三科總分 ${m} × 3 = ${3 * m}。`, '扣掉國語和數學。'],
      explain: `${3 * m} − ${a} − ${b} = ${c} 分。`,
      steps: ss('總分：', `${m} × 3 = ${3 * m}`, '英語：', `${3 * m} − ${a} − ${b} = ${c}`),
      end: `${c} 分。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 6), m = rng.int(70, 85), wrong = rng.int(50, 70), right = wrong + n * rng.int(1, 5), nm = m + (right - wrong) / n;
    return Q(rng, {
      text: `${n} 次考試的平均是 ${m} 分。後來發現有一次的分數登記錯了，${right} 分寫成了 ${wrong} 分。正確的平均是幾分？`,
      ans: nm, traps: [m, nm + 1, m + right - wrong, nm - 1], unit: ' 分',
      hints: [`總分少算了 ${right - wrong} 分。`, `平均要加上 ${right - wrong} ÷ ${n}。`],
      explain: `${m} + ${right - wrong} ÷ ${n} = ${nm} 分。`,
      steps: ss('少算：', `${right} − ${wrong} = ${right - wrong}`, '平均多：', `${right - wrong} ÷ ${n} = ${(right - wrong) / n}`, '正確平均：', `${nm}`),
      end: `${nm} 分。`,
    });
  },
]);

const smartSDM = P('smart-sdm', '巧算與倒推', '和差倍', 3, [
  (rng) => {
    const k = rng.int(2, 6), y = rng.int(10, 50), d = rng.int(1, 10), x = k * y + d, [p, q] = two(rng);
    return Q(rng, {
      text: `${p}的錢比${q}的 ${k} 倍還多 ${d} 元，兩人一共 ${x + y} 元。${q}有幾元？`,
      ans: y, traps: [x, y + 1, Math.floor((x + y) / (k + 1)), y + d], unit: ' 元',
      hints: [`先拿走多的 ${d} 元。`, `剩下 ${x + y - d} 元是 ${k + 1} 份。`],
      explain: `(${x + y} − ${d}) ÷ ${k + 1} = ${y} 元。`,
      steps: ss('拿走多的：', `${x + y} − ${d} = ${x + y - d}`, `${k + 1} 份：`, `${x + y - d} ÷ ${k + 1} = ${y}`),
      end: `${y} 元。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 5), y = rng.int(10, 40), d = rng.int(1, 9), x = k * y - d, [p, q] = two(rng);
    return Q(rng, {
      text: `${p}的書比${q}的 ${k} 倍少 ${d} 本，${p}比${q}多 ${x - y} 本。${q}有幾本？`,
      ans: y, traps: [x, y + 1, Math.floor((x - y) / (k - 1)) === y ? y - 1 : Math.floor((x - y) / (k - 1)), y + d], unit: ' 本',
      hints: [`把${p}補 ${d} 本，就剛好是 ${k} 倍。`, `補完後多 ${x - y + d} 本，是 ${k - 1} 份。`],
      explain: `(${x - y} + ${d}) ÷ ${k - 1} = ${y} 本。`,
      steps: ss('補上：', `${x - y} + ${d} = ${x - y + d}`, `${k - 1} 份：`, `${x - y + d} ÷ ${k - 1} = ${y}`),
      end: `${y} 本。`,
    });
  },
  (rng) => {
    const c = rng.int(5, 20), b = c * rng.int(2, 3), a = b + rng.int(3, 15), w = rng.sample(NAMES, 3);
    return Q(rng, {
      text: `${w[0]}、${w[1]}、${w[2]}一共 ${a + b + c} 顆彈珠。${w[1]}是${w[2]}的 ${b / c} 倍，${w[0]}比${w[1]}多 ${a - b} 顆。${w[2]}有幾顆？`,
      ans: c, traps: [b, a, c + 1, Math.floor((a + b + c) / 3)], unit: ' 顆',
      hints: [`把${w[2]}當 1 份，${w[1]}是 ${b / c} 份，${w[0]}是 ${b / c} 份 + ${a - b}。`, `一共 ${1 + 2 * (b / c)} 份 + ${a - b}。`],
      explain: `(${a + b + c} − ${a - b}) ÷ ${1 + 2 * (b / c)} = ${c} 顆。`,
      steps: ss('扣掉多的：', `${a + b + c} − ${a - b} = ${a + b + c - (a - b)}`, '份數：', `1 + ${b / c} + ${b / c} = ${1 + 2 * (b / c)}`, '1 份：', `${c}`),
      end: `${c} 顆。`,
    });
  },
]);

const smartCrypt = P('smart-vert', '巧算與倒推', '豎式填空', 3, [
  (rng) => {
    for (;;) {
      const a = rng.int(102, 999), k = rng.int(3, 9), p = a * k;
      if (p > 9999) continue;
      const as = String(a), i = rng.int(0, 2), hid = +as[i];
      const shown = as.split('').map((c, j) => (j === i ? '□' : c)).join('');
      const good = range(0, 9).filter((x) => { const v = +as.split('').map((c, j) => (j === i ? x : c)).join(''); return v * k === p && (i > 0 || x > 0); });
      if (good.length !== 1) continue;
      return Q(rng, {
        text: `${shown} × ${k} = ${p}。□ 是多少？`,
        ans: hid, traps: [(hid + 1) % 10, (hid + 9) % 10, (hid + 5) % 10, k], max: 9,
        hints: [`${p} ÷ ${k} = ？`, `${p} ÷ ${k} = ${a}。`],
        explain: `${p} ÷ ${k} = ${a}，□ = ${hid}。`,
        steps: ss('倒過來除：', `${p} ÷ ${k} = ${a}`, '□：', `${hid}`),
        end: `□ = ${hid}。`,
      });
    }
  },
  (rng) => {
    for (;;) {
      const a = rng.int(1000, 9999), b = rng.int(1000, 9999), s = a + b;
      if (s > 9999) continue;
      const ad = String(a), bd = String(b), i = rng.int(0, 3);
      const A = ad.split('').map((c, j) => (j === i ? '□' : c)).join(''), B = bd.split('').map((c, j) => (j === (i + 2) % 4 ? '△' : c)).join('');
      const ans = +ad[i] * 10 + +bd[(i + 2) % 4];
      return Q(rng, {
        text: `${A} + ${B} = ${s}。□ 和 △ 各是多少？`,
        ans: `□=${ad[i]}，△=${bd[(i + 2) % 4]}`, wrongs: [`□=${(+ad[i] + 1) % 10}，△=${bd[(i + 2) % 4]}`, `□=${ad[i]}，△=${(+bd[(i + 2) % 4] + 1) % 10}`, `□=${bd[(i + 2) % 4]}，△=${ad[i]}`, `□=${(+ad[i] + 9) % 10}，△=${(+bd[(i + 2) % 4] + 1) % 10}`],
        hints: ['從個位開始一位一位算。', '注意進位。'],
        explain: `${a} + ${b} = ${s}。${ans ? '' : ''}`,
        steps: ss('填好：', `${a} + ${b} = ${s}`),
        end: `□ = ${ad[i]}，△ = ${bd[(i + 2) % 4]}。`,
      });
    }
  },
  (rng) => {
    for (;;) {
      const k = rng.int(2, 9), q = rng.int(100, 999), r = rng.int(0, k - 1), n = q * k + r;
      if (n > 9999) continue;
      return Q(rng, {
        text: `一個數除以 ${k}，商是 ${q}，餘數是 ${r}。這個數是多少？`,
        ans: n, traps: [q * k, n + k, q * k - r, n - 1], max: 99999,
        hints: ['被除數 = 除數 × 商 + 餘數。', `${k} × ${q} + ${r}。`],
        explain: `${k} × ${q} + ${r} = ${n}。`,
        steps: ss('被除數：', `${k} × ${q} + ${r} = ${n}`),
        end: `${n}。`,
      });
    }
  },
]);

export default [
  patArith, patUnit, patDots, patMul, patDate, patHalf, patNine, patAngle, patTriNum, patSeq2,
  logMatch, logLiar, logCrypt, logScale, logLeague, logPigeon, logOrder, logPour, logCode, logClock,
  geoRect, geoArea, geoStair, geoAngle, geoPaint, geoBlocks, geoSquares, geoFold, geoGridPath, geoClockAng,
  cntPerm, cntChoose, cntRect, cntDice, cntDigits, cntCoins, cntTriSide, cntGames, cntCircle, cntColor,
  smartDist, smartGauss, smartBack, smartLegs, smartSurplus, smartAge, smartMeet, smartAvg, smartSDM, smartCrypt,
];
