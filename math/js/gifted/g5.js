// 資優數學專區・五年級（50 題）：每題三種變化，出題時隨機挑一種
import { Q, mkP, htab, sum, range, NAMES, ss, orderQ, matchQ, uniqueTruth, pourSteps, gcd, lcm, netView } from './gkit.js';

const P = mkP(5);
const two = (rng) => rng.sample(NAMES, 2);
const WK = ['日', '一', '二', '三', '四', '五', '六'];
const C = (n, k) => (k === 0 ? 1 : (C(n, k - 1) * (n - k + 1)) / k);
const divs = (n) => range(1, n).filter((d) => n % d === 0);

// ======================= 找規律 =======================
const patFsum = P('pat-fsum', '找規律', '分數拆開相消', 3, [
  (rng) => {
    const n = rng.int(4, 12);
    return Q(rng, {
      text: `1×2分之1 + 2×3分之1 + 3×4分之1 + …… + ${n}×${n + 1}分之1 = ？（提示：2×3分之1 = 2分之1 − 3分之1）`,
      frac: [n, n + 1], wrongs: [[1, n + 1], [n - 1, n], [n + 1, n + 2], [1, n]],
      hints: ['每一項都拆成兩個分數相減。', `中間的全部抵消，剩下 1 − ${n + 1}分之1。`],
      explain: `1 − ${n + 1}分之1 = ${n + 1}分之${n}。`,
      steps: ss('拆開：', `(1 − 2分之1) + (2分之1 − 3分之1) + … + (${n}分之1 − ${n + 1}分之1)`, '中間抵消：', `1 − ${n + 1}分之1`, '答案：', `${n + 1}分之${n}`),
      end: `${n + 1}分之${n}。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 9), d = 2 * n + 1;
    return Q(rng, {
      text: `1×3分之2 + 3×5分之2 + 5×7分之2 + …… + ${2 * n - 1}×${d}分之2 = ？（提示：3×5分之2 = 3分之1 − 5分之1）`,
      frac: [d - 1, d], wrongs: [[1, d], [n, d], [d - 2, d], [2, d]],
      hints: ['每一項拆成兩個分數相減。', `留下 1 − ${d}分之1。`],
      explain: `1 − ${d}分之1 = ${d}分之${d - 1}。`,
      steps: ss('拆開：', `(1 − 3分之1) + (3分之1 − 5分之1) + … + (${2 * n - 1}分之1 − ${d}分之1)`, '抵消：', `1 − ${d}分之1 = ${d}分之${d - 1}`),
      end: `${d}分之${d - 1}。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 6), n = rng.int(3, 8);
    return Q(rng, {
      text: `${a}分之1 − ${a + 1}分之1 = ${a}×${a + 1}分之1。利用這個規律，${a}×${a + 1}分之1 + ${a + 1}×${a + 2}分之1 + …… + ${a + n - 1}×${a + n}分之1 = ？`,
      frac: [n, a * (a + n)], wrongs: [[1, a * (a + n)], [n, a + n], [1, a], [n + 1, a * (a + n)]],
      hints: ['每一項拆開，中間抵消。', `留下 ${a}分之1 − ${a + n}分之1。`],
      explain: `${a}分之1 − ${a + n}分之1 = ${a * (a + n)}分之${n}。`,
      steps: ss('抵消後：', `${a}分之1 − ${a + n}分之1`, '通分：', `${a * (a + n)}分之${a + n} − ${a * (a + n)}分之${a}`),
      end: '算出來了。',
    });
  },
]);

const patUnit = P('pat-unit', '找規律', '個位數字循環', 3, [
  (rng) => {
    const b = rng.pick([12, 13, 17, 18, 23, 27, 22, 33]), n = rng.int(20, 99), u = b % 10, cyc = range(1, 4).map((k) => (u ** k) % 10), ans = cyc[(n - 1) % 4];
    return Q(rng, {
      text: `${b} 連乘 ${n} 次（${n} 個 ${b} 相乘），積的個位數字是多少？`,
      ans, traps: [...new Set([...cyc, u, 0, 1, 5])].filter((x) => x !== ans),
      hints: [`只要看個位 ${u}。`, `${u} 連乘的個位：${cyc.join('、')} 循環。`],
      explain: `${n} ÷ 4 = ${Math.floor(n / 4)} 餘 ${n % 4}，對到 ${ans}。`,
      steps: ss('個位循環：', cyc.join('、'), '餘數：', `${n} ÷ 4 餘 ${n % 4}`, '個位：', `${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const n = rng.int(10, 40), ans = sum(range(1, n).map((k) => (2 ** k) % 10)) % 10, cyc = [2, 4, 8, 6];
    return Q(rng, {
      text: `2 + 2×2 + 2×2×2 + …… + （${n} 個 2 相乘），這個總和的個位數字是多少？`,
      ans, traps: [(ans + 2) % 10, (ans + 4) % 10, (ans + 6) % 10, (ans + 8) % 10],
      hints: ['每一項的個位：2、4、8、6 循環。', `每 4 項的個位加起來是 20，個位 0。`],
      explain: `${n} 項 = ${Math.floor(n / 4)} 輪 + ${n % 4} 項，個位是 ${cyc.slice(0, n % 4).join(' + ') || '0'} 的個位：${ans}。`,
      steps: ss('每輪：', '2 + 4 + 8 + 6 = 20', '剩下：', `${n % 4} 項：${cyc.slice(0, n % 4).join(' + ') || '沒有'}`, '個位：', `${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.pick([3, 7]), b = rng.pick([2, 8]), n = rng.int(10, 50), u1 = range(1, 4).map((k) => (a ** k) % 10)[(n - 1) % 4], u2 = range(1, 4).map((k) => (b ** k) % 10)[(n - 1) % 4], ans = (u1 * u2) % 10;
    return Q(rng, {
      text: `(${n} 個 ${a} 相乘) × (${n} 個 ${b} 相乘)，積的個位數字是多少？`,
      ans, traps: [(u1 + u2) % 10, u1, u2, (ans + 5) % 10].filter((x) => x !== ans),
      hints: ['分別找出兩個的個位，再相乘。', `${a} 的個位循環 ${range(1, 4).map((k) => (a ** k) % 10).join('、')}。`],
      explain: `個位分別是 ${u1} 和 ${u2}，${u1} × ${u2} = ${u1 * u2}，個位 ${ans}。`,
      steps: ss(`${n} 個 ${a}：`, `個位 ${u1}`, `${n} 個 ${b}：`, `個位 ${u2}`, '相乘：', `${u1} × ${u2} = ${u1 * u2}`),
      end: `${ans}。`,
    });
  },
]);

const patWord = P('pat-word', '找規律', '循環的文字', 2, [
  (rng) => {
    const w = rng.pick(['數學救援隊', '冒險灣出動', '汪汪隊出動', '萊德隊長好']), k = w.length, n = rng.int(50, 300), ans = w[(n - 1) % k];
    return Q(rng, {
      text: `把「${w}」一直重複寫：${w}${w}${w}……第 ${n} 個字是什麼？`,
      ans: `「${ans}」`, wrongs: w.split('').map((c) => `「${c}」`),
      hints: [`每 ${k} 個字一輪。`, `${n} ÷ ${k} = ${Math.floor(n / k)} 餘 ${n % k}。`],
      explain: `餘 ${n % k}，是一輪裡的第 ${n % k || k} 個字：「${ans}」。`,
      steps: ss('一輪：', `${k} 個字`, '除除看：', `${n} ÷ ${k} = ${Math.floor(n / k)} 餘 ${n % k}`, '對到：', `「${ans}」`),
      end: `「${ans}」。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 7), n = rng.int(7, 15), d = 2 ** 0, cyc = rng.sample(range(1, 9), k), N = rng.int(30, 120), s = sum(range(0, N - 1).map((i) => cyc[i % k]));
    return Q(rng, {
      text: `一列數照 ${cyc.join('、')} 重複排下去。前 ${N} 個數加起來是多少？${n && d ? '' : ''}`,
      ans: s, traps: [s + cyc[0], s - cyc[k - 1], Math.floor(N / k) * sum(cyc), s + 1].filter((x) => x !== s), max: 99999,
      hints: [`每 ${k} 個一輪，一輪的和是 ${sum(cyc)}。`, `${N} ÷ ${k} = ${Math.floor(N / k)} 餘 ${N % k}。`],
      explain: `${sum(cyc)} × ${Math.floor(N / k)} + (${cyc.slice(0, N % k).join(' + ') || 0}) = ${s}。`,
      steps: ss('一輪的和：', `${sum(cyc)}`, '幾輪：', `${N} ÷ ${k} = ${Math.floor(N / k)} 餘 ${N % k}`, '總和：', `${sum(cyc) * Math.floor(N / k)} + ${sum(cyc.slice(0, N % k))} = ${s}`),
      end: `${s}。`,
    });
  },
  (rng) => {
    const k = rng.int(4, 7), n = rng.int(40, 200), lights = ['紅', '黃', '綠', '藍', '白', '紫', '橙'].slice(0, k), c = rng.int(0, k - 1), cnt = range(0, n - 1).filter((i) => i % k === c).length;
    return Q(rng, {
      text: `聖誕燈照「${lights.join('、')}」的順序一直重複，一共 ${n} 顆燈。${lights[c]}燈有幾顆？`,
      ans: cnt, traps: [cnt + 1, cnt - 1, Math.floor(n / k) === cnt ? cnt + 2 : Math.floor(n / k), n - cnt], unit: ' 顆',
      hints: [`每 ${k} 顆一輪，每輪 1 顆${lights[c]}燈。`, `${n} ÷ ${k} = ${Math.floor(n / k)} 餘 ${n % k}。`],
      explain: `${Math.floor(n / k)} 輪有 ${Math.floor(n / k)} 顆，剩下 ${n % k} 顆中${n % k > c ? '有' : '沒有'}${lights[c]}燈：一共 ${cnt} 顆。`,
      steps: ss('幾輪：', `${n} ÷ ${k} = ${Math.floor(n / k)} 餘 ${n % k}`, `剩下的 ${n % k} 顆：`, `${lights.slice(0, n % k).join('、') || '沒有'}`, '一共：', `${cnt}`),
      end: `${cnt} 顆。`,
    });
  },
]);

const patLocker = P('pat-locker', '找規律', '開關燈', 3, [
  (rng) => {
    const N = rng.int(20, 120), ans = Math.floor(Math.sqrt(N));
    return Q(rng, {
      text: `走廊有 ${N} 盞燈（編號 1～${N}），一開始都關著。第 1 個人把所有燈都按一下，第 2 個人按 2 的倍數號的燈，第 3 個人按 3 的倍數號……第 ${N} 個人按 ${N} 號。最後亮著的燈有幾盞？`,
      ans, traps: [ans + 1, ans - 1, Math.floor(N / 2), N - ans], unit: ' 盞',
      hints: ['每盞燈被按的次數 = 它的因數個數。', '按奇數次才會亮；只有平方數的因數個數是奇數。'],
      explain: `1～${N} 的平方數：${range(1, ans).map((k) => k * k).join('、')}，一共 ${ans} 盞。`,
      steps: ss('被按次數：', '= 因數個數', '因數個數是奇數：', '只有平方數', '平方數：', range(1, ans).map((k) => k * k).join('、')),
      end: `${ans} 盞。`,
    });
  },
  (rng) => {
    const n = rng.pick([12, 16, 18, 20, 24, 25, 30, 36, 49, 28, 45]), d = divs(n).length;
    return Q(rng, {
      text: `${n} 號燈在「開關燈遊戲」裡（第 k 個人按 k 的倍數號），一共會被按幾次？最後是亮還是暗？`,
      ans: `${d} 次，${d % 2 ? '亮' : '暗'}`, wrongs: [`${d} 次，${d % 2 ? '暗' : '亮'}`, `${d + 1} 次，${(d + 1) % 2 ? '亮' : '暗'}`, `${d - 1} 次，${(d - 1) % 2 ? '亮' : '暗'}`],
      hints: [`第 k 個人會按 ${n} 號，代表 k 是 ${n} 的因數。`, `${n} 的因數：${divs(n).join('、')}。`],
      explain: `${n} 有 ${d} 個因數，被按 ${d} 次，${d % 2 ? '奇數次，亮' : '偶數次，暗'}。`,
      steps: ss(`${n} 的因數：`, divs(n).join('、'), '被按：', `${d} 次`, '結果：', d % 2 ? '亮' : '暗'),
      end: `${d} 次，${d % 2 ? '亮' : '暗'}。`,
    });
  },
  (rng) => {
    const a = rng.int(10, 60), b = a + rng.int(30, 100), ans = Math.floor(Math.sqrt(b)) - Math.floor(Math.sqrt(a - 1));
    return Q(rng, {
      text: `從 ${a} 到 ${b}，因數個數是「奇數」的數有幾個？`,
      ans, traps: [ans + 1, ans - 1 >= 0 ? ans - 1 : 3, b - a + 1 - ans, Math.floor((b - a) / 2)].filter((x) => x !== ans), unit: ' 個',
      hints: ['因數成對出現，只有平方數會有一個「自己配自己」。', '所以要找平方數。'],
      explain: `${range(1, 20).map((k) => k * k).filter((x) => x >= a && x <= b).join('、')}，一共 ${ans} 個。`,
      steps: ss('因數個數奇數：', '平方數', `${a}～${b} 的平方數：`, range(1, 20).map((k) => k * k).filter((x) => x >= a && x <= b).join('、')),
      end: `${ans} 個。`,
    });
  },
]);

const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const patLeap = P('pat-leap', '找規律', '閏年和星期', 3, [
  (rng) => {
    const y = rng.pick([1900, 2000, 2024, 2025, 2100, 2028, 2030, 2400, 2096, 2023]);
    return Q(rng, {
      text: `${y} 年是閏年嗎？（規則：4 的倍數是閏年，但 100 的倍數不是，除非也是 400 的倍數）`,
      ans: leap(y) ? '是閏年（366 天）' : '不是閏年（365 天）', wrongs: ['是閏年（366 天）', '不是閏年（365 天）', '要看是星期幾', '每 2 年一次，算不出來'],
      hints: [`${y} 是 4 的倍數嗎？`, y % 100 === 0 ? `${y} 是 100 的倍數，還要看是不是 400 的倍數。` : `${y} 不是 100 的倍數。`],
      explain: `${y} ${y % 4 ? '不是 4 的倍數' : y % 100 ? '是 4 的倍數、不是 100 的倍數' : y % 400 ? '是 100 的倍數但不是 400 的倍數' : '是 400 的倍數'}，所以${leap(y) ? '是' : '不是'}閏年。`,
      steps: ss('4 的倍數？', y % 4 ? '否' : '是', '100 的倍數？', y % 100 ? '否' : '是', '400 的倍數？', y % 400 ? '否' : '是'),
      end: leap(y) ? '是閏年。' : '不是閏年。',
    });
  },
  (rng) => {
    const y = rng.pick([2023, 2024, 2025, 2026, 2027, 2028]), w = rng.int(0, 6), ans = WK[(w + (leap(y) ? 2 : 1)) % 7];
    return Q(rng, {
      text: `${y} 年 1 月 1 日是星期${WK[w]}。${y + 1} 年 1 月 1 日是星期幾？`,
      ans: `星期${ans}`, wrongs: WK.map((x) => `星期${x}`),
      hints: [`${y} 年是閏年嗎？有幾天？`, `${leap(y) ? 366 : 365} ÷ 7 = 52 餘 ${leap(y) ? 2 : 1}。`],
      explain: `${y} 年有 ${leap(y) ? 366 : 365} 天，往後 ${leap(y) ? 2 : 1} 天：星期${ans}。`,
      steps: ss(`${y} 年：`, `${leap(y) ? 366 : 365} 天`, '餘數：', `${leap(y) ? 2 : 1}`, '答案：', `星期${ans}`),
      end: `星期${ans}。`,
    });
  },
  (rng) => {
    const a = rng.pick([1901, 1950, 1980, 2001, 2010]), b = a + rng.int(20, 120), cnt = range(a, b).filter(leap).length;
    return Q(rng, {
      text: `從 ${a} 年到 ${b} 年（包含頭尾），一共有幾個閏年？`,
      ans: cnt, traps: [cnt + 1, cnt - 1, Math.floor((b - a + 1) / 4), cnt + 2].filter((x) => x !== cnt), unit: ' 個',
      hints: ['先數 4 的倍數的年份。', '再扣掉是 100 的倍數、但不是 400 的倍數的年份。'],
      explain: `4 的倍數 ${range(a, b).filter((y) => y % 4 === 0).length} 個，扣掉 ${range(a, b).filter((y) => y % 100 === 0 && y % 400).length} 個，共 ${cnt} 個。`,
      steps: ss('4 的倍數：', `${range(a, b).filter((y) => y % 4 === 0).length}`, '不算的（100 倍數非 400 倍數）：', `${range(a, b).filter((y) => y % 100 === 0 && y % 400).join('、') || '沒有'}`, '閏年：', `${cnt}`),
      end: `${cnt} 個。`,
    });
  },
]);

const patSnake = P('pat-snake', '找規律', '數陣的位置', 3, [
  (rng) => {
    const c = rng.int(4, 6), N = rng.int(30, 150), r = Math.ceil(N / c), i = (N - 1) % c, col = r % 2 ? i + 1 : c - i;
    return Q(rng, {
      text: `把 1、2、3……排成每排 ${c} 個的「蛇形」：第 1 排從左到右，第 2 排從右到左，第 3 排又從左到右……${N} 在第幾排、從左數第幾個？`,
      visual: htab([range(1, c), range(c + 1, 2 * c).reverse(), range(2 * c + 1, 3 * c), Array(c).fill('⋮')]),
      ans: `第 ${r} 排第 ${col} 個`, wrongs: [`第 ${r} 排第 ${c + 1 - col} 個`, `第 ${r + 1} 排第 ${col} 個`, `第 ${r - 1} 排第 ${col} 個`, `第 ${r} 排第 ${col % c + 1} 個`],
      hints: [`${N} ÷ ${c} = ${Math.floor(N / c)} 餘 ${N % c}，在第 ${r} 排。`, `第 ${r} 排是${r % 2 ? '從左到右' : '從右到左'}。`],
      explain: `第 ${r} 排${r % 2 ? '從左到右' : '從右到左'}，${N} 是這排的第 ${i + 1} 個，從左數第 ${col} 個。`,
      steps: ss('哪一排：', `第 ${r} 排`, '方向：', r % 2 ? '從左到右' : '從右到左', '從左數：', `第 ${col} 個`),
      end: `第 ${r} 排第 ${col} 個。`,
    });
  },
  (rng) => {
    const r = rng.int(4, 12), ans = r * r - r + 1;
    return Q(rng, {
      text: `把數排成方陣：第 1 圈是 1，第 2 層是 2、3、4（構成 2×2），第 3 層是 5～9（構成 3×3）……第 ${r} 層的第一個數是多少？`,
      ans: (r - 1) * (r - 1) + 1, traps: [r * r, (r - 1) * (r - 1), ans, r * r + 1].filter((x) => x !== (r - 1) * (r - 1) + 1),
      hints: [`前 ${r - 1} 層一共 ${r - 1} × ${r - 1} 個數。`, '下一個就是第一個。'],
      explain: `${(r - 1) * (r - 1)} + 1 = ${(r - 1) * (r - 1) + 1}。`,
      steps: ss('前面的數：', `${r - 1} × ${r - 1} = ${(r - 1) * (r - 1)}`, '下一個：', `${(r - 1) * (r - 1) + 1}`),
      end: `${(r - 1) * (r - 1) + 1}。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 20), ans = n * n - n + 1;
    return Q(rng, {
      text: `1；3、5；7、9、11；13、15、17、19……把單數這樣分組，第 ${n} 組的第一個數是多少？`,
      ans, traps: [ans + 2, ans - 2, n * n, n * n + 1], max: 9999,
      hints: [`前 ${n - 1} 組一共有 ${(n * (n - 1)) / 2} 個單數。`, `第 k 個單數是 2k − 1。`],
      explain: `第 ${(n * (n - 1)) / 2 + 1} 個單數：${(n * (n - 1)) / 2 + 1} × 2 − 1 = ${ans}。`,
      steps: ss('前面幾個：', `1 + 2 + … + ${n - 1} = ${(n * (n - 1)) / 2}`, '第幾個單數：', `${(n * (n - 1)) / 2 + 1}`, '是：', `${ans}`),
      end: `${ans}。`,
    });
  },
]);

const patFseq = P('pat-fseq', '找規律', '分數的規律', 3, [
  (rng) => {
    const f = [1, 2]; for (let i = 2; i < 14; i++) f.push(f[i - 1] + f[i - 2]);
    const k = rng.int(6, 10), n = f[k - 1], d = f[k];
    return Q(rng, {
      text: `找規律：2分之1、3分之2、5分之3、8分之5、13分之8……第 ${k} 個分數是多少？`,
      frac: [n, d], wrongs: [[n, d - 1], [f[k - 2], d], [d, f[k + 1]], [n - 1, d]],
      hints: ['新分數的分子 = 前一個的分母。', '新分數的分母 = 前一個的分子 + 分母。'],
      explain: `一直推下去，第 ${k} 個是 ${d}分之${n}。`,
      steps: ss('分子：', f.slice(0, k).join('、'), '分母：', f.slice(1, k + 1).join('、')),
      end: `${d}分之${n}。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 15);
    return Q(rng, {
      text: `找規律：3分之1、5分之2、7分之3、9分之4……第 ${n} 個分數是多少？`,
      frac: [n, 2 * n + 1], wrongs: [[n + 1, 2 * n + 1], [n, 2 * n], [n, 2 * n + 3], [n - 1, 2 * n - 1]],
      hints: ['分子是 1、2、3……', '分母是 3、5、7……（分子 × 2 + 1）。'],
      explain: `分子 ${n}，分母 ${n} × 2 + 1 = ${2 * n + 1}。`,
      steps: ss('分子：', `${n}`, '分母：', `${n} × 2 + 1 = ${2 * n + 1}`),
      end: `${2 * n + 1}分之${n}。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 4), n = rng.int(4, 6), d = k ** n;
    return Q(rng, {
      text: `找規律：1、${k}分之1、${k * k}分之1、${k ** 3}分之1……第 ${n + 1} 個數是多少？`,
      frac: [1, d], wrongs: [[1, k ** (n + 1)], [1, k ** (n - 1)], [1, k * n], [k, d]],
      hints: [`每次都乘 ${k}分之1。`, `第 ${n + 1} 個是 ${n} 個 ${k} 相乘分之1。`],
      explain: `${k} 連乘 ${n} 次 = ${d}，是 ${d}分之1。`,
      steps: ss('每次：', `× ${k}分之1`, `第 ${n + 1} 個：`, `${d}分之1`),
      end: `${d}分之1。`,
    });
  },
]);

const patDec = P('pat-dec', '找規律', '小數的規律', 3, [
  (rng) => {
    const a = rng.int(1, 9) / 10, d = rng.pick([0.2, 0.3, 0.5, 0.4]), n = rng.int(10, 40), v = Math.round((a + d * (n - 1)) * 10) / 10;
    return Q(rng, {
      text: `一列數：${range(0, 3).map((i) => Math.round((a + d * i) * 10) / 10).join('、')}……第 ${n} 個數是多少？`,
      dec: v, traps: [Math.round((a + d * n) * 10) / 10, Math.round(d * n * 10) / 10, v + 1],
      hints: [`每次加 ${d}。`, `${a} + ${d} × ${n - 1}。`],
      explain: `${a} + ${d} × ${n - 1} = ${a} + ${Math.round(d * (n - 1) * 10) / 10} = ${v}。`,
      steps: ss('公式：', `${a} + ${d} × ${n - 1}`, '答案：', `${v}`),
      end: `${v}。`,
    });
  },
  (rng) => {
    const n = rng.int(10, 30), s = Math.round(((n * (n + 1)) / 2) * 10) / 100;
    return Q(rng, {
      text: `0.1 + 0.2 + 0.3 + …… + ${n / 10} = ？`,
      dec: s, traps: [s * 10, s + 0.1, (n * n) / 10],
      hints: ['先算 1 + 2 + … + ' + n + '。', '再除以 10。'],
      explain: `(1 + … + ${n}) ÷ 10 = ${(n * (n + 1)) / 2} ÷ 10 = ${s}。`,
      steps: ss('整數部分：', `1 + … + ${n} = ${(n * (n + 1)) / 2}`, '÷ 10：', `${s}`),
      end: `${s}。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 5), v = 1 / 2 ** k;
    return Q(rng, {
      text: `1 → 0.5 → 0.25 → ……每次都變一半。第 ${k + 1} 個數是多少？`,
      dec: v, traps: [v * 2, v / 2, 0.5 / k],
      hints: ['每次乘 0.5。', `第 ${k + 1} 個是 1 乘 ${k} 次 0.5。`],
      explain: `${range(0, k).map((i) => 1 / 2 ** i).join(' → ')}。`,
      steps: ss('每次一半：', range(0, k).map((i) => 1 / 2 ** i).join(' → ')),
      end: `${v}。`,
    });
  },
]);

const patTower = P('pat-tower', '找規律', '方塊塔', 3, [
  (rng) => {
    const n = rng.int(3, 8), ans = 2 * n * n - 2 * n + 1;
    return Q(rng, {
      text: `用方塊排十字形的塔：第 1 個 1 塊，第 2 個 5 塊（中間 1 塊加上下左右各 1 塊），第 3 個 13 塊……第 ${n} 個有幾塊？`,
      ans, traps: [ans + 4, ans - 4, n * n, 4 * n - 3], max: 9999,
      hints: ['每次多的數是 4、8、12……', `第 ${n} 個 = 1 + 4 × (1 + 2 + … + ${n - 1})。`],
      explain: `1 + 4 × ${(n * (n - 1)) / 2} = ${ans}。`,
      steps: ss('每次多：', '4、8、12……', `第 ${n} 個：`, `1 + 4 × (1 + … + ${n - 1}) = ${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 10), ans = (n * (n + 1) * (2 * n + 1)) / 6;
    return Q(rng, {
      text: `一個 ${n} × ${n} 的方格裡，一共有幾個正方形（大大小小都算）？`,
      ans, traps: [n * n, ans - n * n, ans + 1, (n * (n + 1)) / 2], max: 9999,
      hints: [`1×1 有 ${n * n} 個，2×2 有 ${(n - 1) ** 2} 個……`, `1 × 1 + 2 × 2 + … + ${n} × ${n}。`],
      explain: `${range(1, n).map((k) => k * k).join(' + ')} = ${ans}。`,
      steps: ss('分大小加起來：', `${range(1, n).map((k) => k * k).join(' + ')} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 10), ans = 2 * n * (n + 1);
    return Q(rng, {
      text: `用火柴棒排一個 ${n} × ${n} 的方格網（每個小方格邊長 1 根）。一共要幾根火柴？`,
      ans, traps: [4 * n * n, ans - 2 * n, (n + 1) * (n + 1), ans + n], max: 9999,
      hints: [`橫的有 ${n + 1} 排，每排 ${n} 根。`, `直的也是 ${n + 1} 排，每排 ${n} 根。`],
      explain: `${n + 1} × ${n} × 2 = ${ans} 根。`,
      steps: ss('橫的：', `${n + 1} × ${n} = ${n * (n + 1)}`, '直的：', `${n * (n + 1)}`, '一共：', `${ans}`),
      end: `${ans} 根。`,
    });
  },
]);

const patDouble = P('pat-double', '找規律', '倍增', 3, [
  (rng) => {
    const n = rng.int(5, 12), ans = 2 ** n - 1;
    return Q(rng, {
      text: `1 + 2 + 4 + 8 + …… + ${2 ** (n - 1)} = ？（提示：1 + 2 = 3，1 + 2 + 4 = 7……）`,
      ans, traps: [2 ** n, ans - 1, 2 ** (n - 1), ans + 2 ** (n - 1)], max: 99999,
      hints: ['3 = 4 − 1，7 = 8 − 1，15 = 16 − 1。', `答案是下一項 ${2 ** n} 減 1。`],
      explain: `${2 ** n} − 1 = ${ans}。`,
      steps: ss('規律：', '總和 = 下一項 − 1', '答案：', `${2 ** n} − 1 = ${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const h = rng.int(3, 8), m = rng.pick([20, 30, 10]), ans = 2 ** ((h * 60) / m);
    if (ans > 99999) return patDouble.variants[1](rng);
    return Q(rng, {
      text: `一個細菌每 ${m} 分鐘分裂成 2 個。${h} 小時後，1 個細菌會變成幾個？`,
      ans, traps: [ans / 2, ans * 2, (2 * h * 60) / m, ans - 1], unit: ' 個', max: 99999,
      hints: [`${h} 小時 = ${h * 60} 分鐘，分裂了 ${(h * 60) / m} 次。`, `2 連乘 ${(h * 60) / m} 次。`],
      explain: `分裂 ${(h * 60) / m} 次，2 連乘 ${(h * 60) / m} 次 = ${ans} 個。`,
      steps: ss('分裂次數：', `${h * 60} ÷ ${m} = ${(h * 60) / m}`, '個數：', `${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 10), ans = 2 ** n;
    return Q(rng, {
      text: `一個消息：第 1 天萊德告訴 1 個人，之後每個知道的人每天再告訴 1 個新的人。第 ${n} 天結束時，知道消息的人一共有幾個（包含萊德）？`,
      ans, traps: [ans - 1, 2 * n, ans / 2, ans + 1], unit: ' 個', max: 99999,
      hints: ['每天知道的人數變成 2 倍。', '第 1 天結束：2 人；第 2 天：4 人……'],
      explain: `2 連乘 ${n} 次 = ${ans} 人。`,
      steps: range(1, Math.min(n, 5)).map((d) => ({ say: d === 1 ? '每天變 2 倍：' : '', eq: `第 ${d} 天：${2 ** d} 人` })).concat(ss('…第 ' + n + ' 天：', `${ans} 人`)),
      end: `${ans} 個。`,
    });
  },
]);

// ======================= 邏輯推理 =======================
const logMatch = P('log-match', '邏輯推理', '兩組配對', 3, [
  (rng) => matchQ(rng, {
    n: 4, people: NAMES, things: ['彈鋼琴', '踢足球', '下圍棋', '游泳', '跳舞'],
    story: (p, t) => `${p}各參加一個社團：${t}（都不一樣）。`,
    not: (p, t) => `${p}沒參加${t}`, is: (p, t) => `${p}參加${t}`, ask: (p) => `${p}參加什麼社團？`, askT: (t) => `誰參加${t}？`,
  }),
  (rng) => matchQ(rng, {
    n: 4, people: NAMES, things: ['紅色', '藍色', '黃色', '綠色', '紫色', '白色'],
    story: (p, t) => `${p}各有一件不同顏色的雨衣：${t}。`,
    not: (p, t) => `${p}的雨衣不是${t}`, is: (p, t) => `${p}的雨衣是${t}`, ask: (p) => `${p}的雨衣是什麼顏色？`, askT: (t) => `誰的雨衣是${t}？`,
  }),
  (rng) => matchQ(rng, {
    n: 4, people: NAMES, things: ['臺北', '臺中', '臺南', '花蓮', '高雄'],
    story: (p, t) => `${p}暑假分別去了${t}（每人一個地方，都不一樣）。`,
    not: (p, t) => `${p}沒去${t}`, ask: (p) => `${p}去了哪裡？`, askT: (t) => `誰去了${t}？`,
  }),
]);

function liar5(rng, mode) {
  for (;;) {
    const ps = rng.sample(NAMES, 5);
    const kinds = [
      (a) => [`「是${ps[a]}。」`, (c) => c === a],
      (a) => [`「不是${ps[a]}。」`, (c) => c !== a],
      (a, me) => [`「不是我。」`, (c) => c !== me],
      (a) => [`「是${ps[a]}或${ps[(a + 2) % 5]}。」`, (c) => c === a || c === (a + 2) % 5],
    ];
    const st = ps.map((_, me) => rng.pick(kinds)(rng.int(0, 4), me));
    const r = uniqueTruth(5, range(0, 4), st.map((x) => x[1]), mode);
    if (!r) continue;
    const t = r.truth(r.c);
    return Q(rng, {
      text: `花瓶被打破了，是 ${ps.join('、')} 其中一個打破的。${ps.map((p, i) => `${p}說：${st[i][0]}`).join('')}${mode === 'oneTrue' ? '五句話裡只有一句是真的' : mode === 'twoTrue' ? '' : '五句話裡只有一句是假的'}。是誰打破的？`,
      ans: ps[r.c], wrongs: ps,
      hints: ['一個一個假設是誰打破的。', '數每種假設下真話有幾句。'],
      explain: `假設是${ps[r.c]}：${ps.map((p, i) => `${p}${t[i] ? '真' : '假'}`).join('、')}。`,
      steps: ps.map((p, c) => ({ say: c ? '' : '一個一個假設：', eq: `${p}：真話 ${r.truth(c).filter(Boolean).length} 句 ${c === r.c ? '✓' : '✗'}` })),
      end: `是${ps[r.c]}。`,
    });
  }
}
const logLiar = P('log-liar', '邏輯推理', '五個人的話', 3, [
  (rng) => liar5(rng, 'oneTrue'),
  (rng) => liar5(rng, 'oneFalse'),
  (rng) => {
    const ps = rng.sample(NAMES, 4), k = rng.int(0, 3);
    const st = ps.map((_, i) => `「我們之中有 ${i + 1} 個人說謊。」`);
    // 恰好一人說真話：說「有 3 個人說謊」的人
    return Q(rng, {
      text: `${ps.map((p, i) => `${p}說：${st[i]}`).join('')}每個人不是說真話就是說謊。誰說的是真話？${k ? '' : ''}`,
      ans: ps[2], wrongs: [ps[0], ps[1], ps[3], '沒有人說真話'],
      hints: ['四個人說的數都不一樣，最多只有一個人說真話。', '如果只有一個人說真話，就有 3 個人說謊。'],
      explain: `四個人說的數都不同，最多一人說真話。如果沒人說真話，就是 4 人說謊，那${ps[3]}說的變成真話，矛盾。所以恰好一人說真話、3 人說謊，說真話的是${ps[2]}。`,
      steps: ss('最多一人說真話：', '說的數都不同', '恰好一人真：', '3 人說謊', '說「3 個人說謊」的是：', ps[2]),
      end: `${ps[2]}說真話。`,
    });
  },
]);

const logCoin = P('log-coin', '邏輯推理', '天平找假幣', 3, [
  (rng) => {
    const n = rng.int(10, 81), k = Math.ceil(Math.log(n) / Math.log(3) - 1e-9);
    return Q(rng, {
      text: `${n} 枚硬幣裡有 1 枚假的比較輕。用天平最少秤幾次，一定能找出假幣？`,
      ans: k, traps: [k + 1, k - 1, Math.ceil(Math.log2(n)), Math.floor(n / 3)].filter((x) => x !== k && x > 0), unit: ' 次',
      hints: ['每秤一次，把硬幣分成 3 堆，可以排除 3分之2。', `3 次最多 27 枚，4 次最多 81 枚。`],
      explain: `3 的 ${k - 1} 次方 < ${n} ≤ 3 的 ${k} 次方，所以 ${k} 次。`,
      steps: range(1, k).map((i) => ({ say: i === 1 ? '每多一次 × 3：' : '', eq: `${i} 次：最多 ${3 ** i} 枚` })),
      end: `${k} 次。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 4);
    return Q(rng, {
      text: `已知假幣比較輕。用天平秤 ${k} 次，最多可以從幾枚硬幣中保證找出假幣？`,
      ans: 3 ** k, traps: [2 ** k, 3 * k, 3 ** k - 1, 3 ** (k + 1)], unit: ' 枚',
      hints: ['1 次：3 枚（放兩邊各 1，留 1）。', '每多一次可以處理 3 倍。'],
      explain: `3 的 ${k} 次方 = ${3 ** k} 枚。`,
      steps: ss('每多一次 × 3：', range(1, k).map((i) => 3 ** i).join(' → ')),
      end: `${3 ** k} 枚。`,
    });
  },
  (rng) => {
    const n = rng.pick([9, 27]), each = n / 3;
    return Q(rng, {
      text: `${n} 枚硬幣有 1 枚比較輕。第一次秤：左邊 ${each} 枚、右邊 ${each} 枚，結果平衡。假幣在哪裡？下一步該怎麼做？`,
      ans: `在沒秤的 ${each} 枚裡，把它們分 3 堆再秤`, wrongs: [`在左邊，再秤左邊`, `在右邊，再秤右邊`, `沒有假幣`],
      hints: ['平衡代表兩邊都是真的。', '假的只能在旁邊那一堆。'],
      explain: `平衡 → 兩邊都真，假幣在旁邊 ${each} 枚中；把 ${each} 枚分 3 堆繼續秤。`,
      steps: ss('平衡：', '左右都是真幣', '假幣在：', `剩下的 ${each} 枚`, '下一步：', `分 ${each / 3} 枚一堆再秤`),
      end: '在沒秤的那堆。',
    });
  },
]);

const logPour = P('log-pour', '邏輯推理', '量水', 3, [
  (rng) => {
    for (;;) {
      const A = rng.int(3, 9), B = rng.int(A + 2, 13), g = rng.int(1, B - 1);
      if (gcd(A, B) !== 1 || g === A) continue;
      const path = pourSteps(A, B, g);
      if (!path || path.length - 1 < 4) continue;
      const ans = path.length - 1;
      return Q(rng, {
        text: `用 ${A} 公升和 ${B} 公升兩個沒有刻度的桶（水龍頭不限量），每次可以裝滿、倒空、或互倒。最少幾步可以量出 ${g} 公升？`,
        ans, traps: [ans + 1, ans - 1, ans + 2, ans + 4], unit: ' 步',
        hints: ['用 (小桶, 大桶) 記錄。', '兩種開始方式（先裝小桶或先裝大桶）都試試。'],
        explain: path.map(([x, y]) => `(${x},${y})`).join('→') + `，${ans} 步。`,
        steps: path.slice(1).map(([x, y], i) => ({ say: i ? '' : '一步一步：', eq: `(${x}, ${y})` })),
        end: `${ans} 步。`,
      });
    }
  },
  (rng) => {
    const A = rng.int(4, 12), B = rng.int(A + 2, 20), g = gcd(A, B);
    return Q(rng, {
      text: `用 ${A} 公升和 ${B} 公升兩個沒有刻度的桶，可以量出的最小水量（大於 0）是幾公升？`,
      ans: g, traps: [g + 1, B - A, A, 1 === g ? 2 : 1].filter((x) => x !== g), unit: ' 公升',
      hints: ['能量出的水量一定是兩桶容量的公因數的倍數。', `找 ${A} 和 ${B} 的最大公因數。`],
      explain: `${A} 和 ${B} 的最大公因數是 ${g}，最小可量出 ${g} 公升。`,
      steps: ss(`${A} 的因數：`, divs(A).join('、'), `${B} 的因數：`, divs(B).join('、'), '最大公因數：', `${g}`),
      end: `${g} 公升。`,
    });
  },
  (rng) => {
    const [A, B, C0] = rng.pick([[3, 5, 8], [3, 7, 10], [5, 7, 12]]), g = C0 / 2, path = pourSteps(A, B, g);
    return Q(rng, {
      text: `${C0} 公升的桶裝滿了水，另有 ${A} 公升和 ${B} 公升的空桶（都沒刻度，沒有水龍頭）。要把水平分成兩份各 ${g} 公升，可能嗎？`,
      ans: '可能', wrongs: ['不可能', '要再一個桶才行', '只能分出 1 公升'],
      hints: [`${A} 和 ${B} 的最大公因數是 1。`, '用三個桶互倒，記錄 (大桶, 中桶, 小桶)。'],
      explain: `${A}、${B} 互質，可以量出 ${g} 公升${path ? '' : ''}，所以可以平分。`,
      steps: ss('互質：', `${A} 和 ${B} 的最大公因數 = 1`, '可以量出：', `${g} 公升`),
      end: '可能。',
    });
  },
]);

const logCrypt = P('log-crypt', '邏輯推理', '數字謎', 3, [
  (rng) => {
    const sols = []; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) for (let c = 0; c <= 9; c++) if (a !== b && b !== c && a !== c) { const s = 100 * a + 10 * b + c + 10 * b + c + c; sols.push([a, b, c, s]); }
    const [a, b, c, s] = rng.pick(sols.filter((x) => sols.filter((y) => y[3] === x[3]).length === 1));
    return Q(rng, {
      text: `ABC + BC + C = ${s}（A、B、C 是不同的數字）。ABC 是多少？`,
      ans: 100 * a + 10 * b + c, traps: [100 * a + 10 * b + c + 1, 100 * a + 10 * c + b, 100 * b + 10 * a + c, 100 * a + 10 * b + c - 10].filter((x) => x >= 100),
      hints: ['個位：C + C + C 的個位要等於答案的個位。', '再看十位：B + B 加上進位。'],
      explain: `${100 * a + 10 * b + c} + ${10 * b + c} + ${c} = ${s}。`,
      steps: ss('個位：', `3 × ${c} = ${3 * c}`, '十位：', `2 × ${b} + ${Math.floor((3 * c) / 10)}`, '驗算：', `${100 * a + 10 * b + c} + ${10 * b + c} + ${c} = ${s}`),
      end: `${100 * a + 10 * b + c}。`,
    });
  },
  (rng) => {
    for (;;) {
      const x = rng.int(10, 99), k = rng.int(2, 9), p = x * k;
      if (p < 100 || p > 999) continue;
      const ps = String(p), xs = String(x);
      if (new Set(ps + xs).size < 4) continue;
      const tmpl = `□${xs[1]} × ${k} = ${ps[0]}□${ps[2]}`;
      const cand = range(10, 99).filter((y) => String(y)[1] === xs[1] && y * k >= 100 && y * k <= 999 && String(y * k)[0] === ps[0] && String(y * k)[2] === ps[2]);
      if (cand.length !== 1) continue;
      return Q(rng, {
        text: `${tmpl}。兩個 □ 裡的數字加起來是多少？`,
        ans: +xs[0] + +ps[1], traps: [+xs[0] + +ps[1] + 1, Math.abs(+xs[0] - +ps[1]) || 3, +xs[0], +ps[1] + 2],
        hints: ['先猜十位：乘出來的百位告訴你十位大概多大。', `試試 ${xs[0]}${xs[1]} × ${k}。`],
        explain: `${x} × ${k} = ${p}，兩個 □ 是 ${xs[0]} 和 ${ps[1]}，和 ${+xs[0] + +ps[1]}。`,
        steps: ss('試出來：', `${x} × ${k} = ${p}`, '□ 的和：', `${xs[0]} + ${ps[1]} = ${+xs[0] + +ps[1]}`),
        end: `${+xs[0] + +ps[1]}。`,
      });
    }
  },
  (rng) => {
    const sols = []; for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) if (a !== b) { const AB = 10 * a + b, BA = 10 * b + a; if (AB > BA) sols.push([a, b, AB - BA]); }
    const d = rng.pick([9, 18, 27, 36, 45, 54, 63, 72]), list = sols.filter((x) => x[2] === d);
    return Q(rng, {
      text: `一個兩位數 AB（A、B 都不是 0），減掉把數字對調的 BA，得到 ${d}。這樣的兩位數 AB 有幾個？`,
      ans: list.length, traps: [list.length + 1, list.length - 1 || list.length + 2, 9, d / 9], unit: ' 個',
      hints: ['AB − BA = (A − B) × 9。', `A − B = ${d / 9}。`],
      explain: `A − B = ${d / 9}：${list.map((x) => `${x[0]}${x[1]}`).join('、')}，${list.length} 個。`,
      steps: ss('化簡：', 'AB − BA = (A − B) × 9', 'A − B：', `${d} ÷ 9 = ${d / 9}`, '列出：', list.map((x) => `${x[0]}${x[1]}`).join('、')),
      end: `${list.length} 個。`,
    });
  },
]);

const logPigeon = P('log-pigeon', '邏輯推理', '抽屜原理進階', 3, [
  (rng) => {
    const n = rng.int(3, 8), ans = n + 1, N = 2 * n;
    return Q(rng, {
      text: `從 1、2、3……${N} 中任意選數，最少要選幾個，才能保證有兩個數的和是 ${N + 1}？`,
      ans, traps: [n, n + 2, N, 2], unit: ' 個',
      hints: [`把和是 ${N + 1} 的兩個數配成一對：(1, ${N})、(2, ${N - 1})……`, `一共 ${n} 對，就是 ${n} 個抽屜。`],
      explain: `${n} 對 = ${n} 個抽屜，選 ${n + 1} 個一定有一對全選到。`,
      steps: ss('配對：', range(1, Math.min(n, 4)).map((i) => `(${i}, ${N + 1 - i})`).join(' ') + (n > 4 ? ' …' : ''), '抽屜數：', `${n}`, '至少選：', `${n + 1}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 6), m = rng.int(3, 5), ans = (m - 1) * k + 1;
    return Q(rng, {
      text: `${ans} 個小朋友參加 ${k} 個社團（每人只參加一個）。一定有一個社團至少有幾人？`,
      ans: m, traps: [m + 1, m - 1, k, Math.floor(ans / k)].filter((x) => x !== m), unit: ' 人',
      hints: [`平均分給 ${k} 個社團。`, `${ans} ÷ ${k} = ${Math.floor(ans / k)} 餘 ${ans % k}。`],
      explain: `${ans} ÷ ${k} = ${Math.floor(ans / k)} 餘 ${ans % k}，至少 ${m} 人。`,
      steps: ss('平均：', `${ans} ÷ ${k} = ${Math.floor(ans / k)} 餘 ${ans % k}`, '至少：', `${m}`),
      end: `${m} 人。`,
    });
  },
  (rng) => {
    const r = rng.int(3, 6), c = rng.int(2, 4), w = rng.int(2, 3), ans = r * (w - 1) + c * 0 + 1 + 0;
    return Q(rng, {
      text: `盒子裡有紅、黃、藍、綠……共 ${r} 種顏色的手套各很多隻（左右手不分）。最少要拿幾隻，才能保證有 ${w} 隻同色？${c ? '' : ''}`,
      ans, traps: [r * w, ans - 1, r + w, ans + r], unit: ' 隻',
      hints: [`最倒楣：每色先拿 ${w - 1} 隻。`, `${r} × ${w - 1} = ${r * (w - 1)}。`],
      explain: `${r} × ${w - 1} + 1 = ${ans} 隻。`,
      steps: ss('最倒楣：', `${r} × ${w - 1} = ${r * (w - 1)}`, '再一隻：', `${ans}`),
      end: `${ans} 隻。`,
    });
  },
]);

const logOrder = P('log-order', '邏輯推理', '五人排序', 3, [
  (rng) => orderQ(rng, {
    n: 5, items: NAMES, story: (x) => `${x}比賽跑步，沒有人同時到。`,
    before: (a, b) => `${a}比${b}早到`, next: (a, b) => `${a}剛好在${b}後一名`, isnt: (a, k) => `${a}不是第 ${k + 1} 名`, gap: (a, b) => `${a}和${b}的名次差 2`,
    ask: (k) => `第 ${k + 1} 名是誰？`, label: (i) => `第 ${i + 1} 名：`,
  }),
  (rng) => orderQ(rng, {
    n: 5, items: NAMES, story: (x) => `${x}住在同一條街上相鄰的 5 間房子（從西到東）。`,
    before: (a, b) => `${a}住在${b}的西邊`, next: (a, b) => `${a}住在${b}東邊隔壁`, isnt: (a, k) => `${a}不住西邊數來第 ${k + 1} 間`, gap: (a, b) => `${a}和${b}中間隔一間`,
    ask: (k) => `西邊數來第 ${k + 1} 間住誰？`, label: (i) => `第 ${i + 1} 間：`,
  }),
  (rng) => orderQ(rng, {
    n: 5, items: ['星期一', '星期二', '星期三', '星期四', '星期五'].map((x, i) => ['游泳', '畫畫', '鋼琴', '圍棋', '足球', '書法'][i]), story: (x) => `毛毛星期一到星期五每天上一種課：${x}（不重複）。`,
    before: (a, b) => `${a}課比${b}課早`, next: (a, b) => `${a}課在${b}課的隔天`, isnt: (a, k) => `${a}課不在星期${'一二三四五'[k]}`, gap: (a, b) => `${a}課和${b}課隔兩天`,
    ask: (k) => `星期${'一二三四五'[k]}上什麼課？`, label: (i) => `星期${'一二三四五'[i]}：`,
  }),
]);

const logCal = P('log-cal', '邏輯推理', '日曆推理', 3, [
  (rng) => {
    const days = rng.pick([30, 31]), w = rng.int(0, 6), cnt = range(0, days - 1).filter((d) => (w + d) % 7 === 1).length;
    const five = range(0, 6).filter((x) => range(0, days - 1).filter((d) => (x + d) % 7 === 1).length === 5);
    return Q(rng, {
      text: `某個月有 ${days} 天，這個月有 5 個星期一。這個月的 1 號可能是星期幾？（選出所有可能）${cnt ? '' : ''}`,
      ans: five.map((x) => `星期${WK[x]}`).join('、'), wrongs: [[0, 1], [1, 2], [6, 0], [5, 6, 0], [2, 3]].map((a) => a.map((x) => `星期${WK[x]}`).join('、')),
      hints: [`${days} 天 = 4 個星期又 ${days - 28} 天。`, `多出的 ${days - 28} 天是 1 號開始的那幾天，裡面要有星期一。`],
      explain: `多出的 ${days - 28} 天（1～${days - 28} 號）要包含星期一，所以 1 號是${five.map((x) => `星期${WK[x]}`).join('或')}。`,
      steps: ss('多出：', `${days} − 28 = ${days - 28} 天`, '這幾天要有星期一：', five.map((x) => `星期${WK[x]}`).join('、')),
      end: `${five.map((x) => `星期${WK[x]}`).join('、')}。`,
    });
  },
  (rng) => {
    const w = rng.int(0, 6), s = rng.int(1, 9), ans = 3 * s + 21;
    return Q(rng, {
      text: `月曆上同一直行（同一個星期幾）連續 4 個日期加起來是 ${4 * s + 42}。第一個日期是幾號？${w ? '' : ''}`,
      ans: s, traps: [s + 7, s + 1, Math.floor((4 * s + 42) / 4), s + 3], unit: ' 號',
      hints: ['同一直行相鄰兩個日期差 7。', '四個數：x、x+7、x+14、x+21。'],
      explain: `4 × x + 42 = ${4 * s + 42}，x = ${s}。${ans ? '' : ''}`,
      steps: ss('四個日期：', 'x、x+7、x+14、x+21', '和：', `4 × x + 42 = ${4 * s + 42}`, 'x：', `${s}`),
      end: `${s} 號。`,
    });
  },
  (rng) => {
    const s = rng.int(1, 20), ans = 9 * (s + 8);
    return Q(rng, {
      text: `在月曆上框出 3 × 3 的 9 個日期，左上角是 ${s} 號。這 9 個日期加起來是多少？`,
      ans, traps: [9 * s, ans + 9, ans - 9, 9 * (s + 7)], max: 9999,
      hints: ['正中間的日期是多少？', `中間 = ${s} + 7 + 1 = ${s + 8}，9 個數平均就是中間那個。`],
      explain: `中間是 ${s + 8}，9 × ${s + 8} = ${ans}。`,
      steps: ss('中間：', `${s} + 8 = ${s + 8}`, '總和：', `9 × ${s + 8} = ${ans}`),
      end: `${ans}。`,
    });
  },
]);

const logKnight = P('log-knight', '邏輯推理', '誠實島', 3, [
  (rng) => {
    const [a, b] = two(rng);
    return Q(rng, {
      text: `誠實島上有兩種人：誠實的人永遠說真話，騙子永遠說假話。${a}說：「我們兩個都是騙子。」${a}和${b}各是哪一種人？`,
      ans: `${a}騙子、${b}誠實`, wrongs: [`${a}誠實、${b}騙子`, '兩個都誠實', '兩個都是騙子'],
      hints: [`如果${a}誠實，他會說自己是騙子嗎？`, `所以${a}是騙子，他說的話是假的。`],
      explain: `${a}不可能誠實（誠實的人不會說自己是騙子），所以${a}是騙子；「兩個都是騙子」是假話，所以${b}誠實。`,
      steps: ss(`${a}誠實？`, '會說自己是騙子 → 矛盾 ✗', `${a}是騙子：`, '「兩個都是騙子」是假的', `所以${b}：`, '誠實'),
      end: `${a}騙子、${b}誠實。`,
    });
  },
  (rng) => {
    const [a, b] = two(rng);
    return Q(rng, {
      text: `誠實島上：誠實的人只說真話，騙子只說假話。${a}說：「${b}是騙子。」${b}說：「我們兩個是同一種人。」誰是誠實的？`,
      ans: `只有${a}`, wrongs: [`只有${b}`, '兩個都是', '兩個都不是'],
      hints: [`假設${b}誠實，那兩人同種，${a}也誠實……但${a}說${b}是騙子，矛盾。`, `所以${b}是騙子。`],
      explain: `${b}是騙子，所以「同一種人」是假的，${a}是誠實的；${a}說「${b}是騙子」也確實是真話。`,
      steps: ss(`假設${b}誠實：`, `${a}也誠實，但${a}說${b}是騙子 ✗`, `${b}是騙子：`, '兩人不同種 → ' + a + '誠實 ✓'),
      end: `只有${a}誠實。`,
    });
  },
  (rng) => {
    const ps = rng.sample(NAMES, 3);
    return Q(rng, {
      text: `誠實島上：誠實的人只說真話，騙子只說假話。${ps[0]}說：「我們三個裡至少有一個騙子。」${ps[1]}說：「${ps[2]}是誠實的。」誰是誠實的？`,
      ans: `只有${ps[0]}`, wrongs: [`只有${ps[1]}`, `${ps[1]}和${ps[2]}`, '三個都是', `${ps[0]}和${ps[2]}`],
      hints: [`如果${ps[0]}是騙子，「至少有一個騙子」就是假的，代表沒有騙子——矛盾。`, `所以${ps[0]}誠實，${ps[1]}、${ps[2]}裡至少有一個騙子。`],
      explain: `${ps[0]}一定誠實。若${ps[1]}誠實，${ps[2]}也誠實，就沒有騙子了，矛盾；所以${ps[1]}是騙子，他的話是假的，${ps[2]}也是騙子。`,
      steps: ss(`${ps[0]}是騙子？`, '→ 沒有騙子，矛盾 ✗', `${ps[0]}誠實：`, `${ps[1]}、${ps[2]}至少一個騙子`, `${ps[1]}誠實？`, `→ ${ps[2]}也誠實，沒有騙子 ✗`, '所以：', `${ps[1]}、${ps[2]}都是騙子`),
      end: `只有${ps[0]}誠實。`,
    });
  },
]);



const logRace = P('log-race', '邏輯推理', '比賽推理', 3, [
  (rng) => {
    const n = rng.int(4, 8), g = (n * (n - 1)) / 2;
    return Q(rng, {
      text: `${n} 隊進行單循環賽（每兩隊比一場），贏得 2 分、輸得 0 分、平手各得 1 分。全部比完，所有隊伍的總分加起來是多少？`,
      ans: 2 * g, traps: [g, n * (n - 1), 2 * g + n, 3 * g].filter((x) => x !== 2 * g), unit: ' 分',
      hints: [`一共比 ${n} × ${n - 1} ÷ 2 = ${g} 場。`, '不管輸贏或平手，每一場一共發出 2 分。'],
      explain: `${g} 場 × 2 分 = ${2 * g} 分。`,
      steps: ss('場數：', `${n} × ${n - 1} ÷ 2 = ${g}`, '每場：', '2 分', '總分：', `${2 * g}`),
      end: `${2 * g} 分。`,
    });
  },
  (rng) => {
    const n = rng.int(8, 40);
    return Q(rng, {
      text: `${n} 位選手參加淘汰賽（每場兩人比，輸的淘汰，人數是單數時有人輪空直接晉級）。要比幾場才能選出冠軍？`,
      ans: n - 1, traps: [n, Math.ceil(n / 2), n - 2, Math.ceil(Math.log2(n))].filter((x) => x !== n - 1), unit: ' 場',
      hints: ['每一場淘汰 1 個人。', `要淘汰 ${n - 1} 個人。`],
      explain: `除了冠軍，${n - 1} 個人都要被淘汰，一場淘汰一人，共 ${n - 1} 場。`,
      steps: ss('每場：', '淘汰 1 人', '要淘汰：', `${n} − 1 = ${n - 1} 人`, '場數：', `${n - 1}`),
      end: `${n - 1} 場。`,
    });
  },
  (rng) => {
    const w = rng.int(2, 6), d = rng.int(1, 4), l = rng.int(0, 4), n = w + d + l, pts = 3 * w + d;
    return Q(rng, {
      text: `足球比賽贏一場得 3 分、平手得 1 分、輸了 0 分。阿奇的隊踢了 ${n} 場，輸了 ${l} 場，得到 ${pts} 分。贏了幾場？`,
      ans: w, traps: [w + 1, d, Math.floor(pts / 3) === w ? w - 1 || w + 2 : Math.floor(pts / 3), n - l].filter((x) => x !== w), unit: ' 場',
      hints: [`沒輸的有 ${n - l} 場，不是贏就是平。`, `如果都平手只有 ${n - l} 分，每贏一場多 2 分。`],
      explain: `(${pts} − ${n - l}) ÷ 2 = ${w} 場。`,
      steps: ss('沒輸：', `${n} − ${l} = ${n - l} 場`, '假設都平：', `${n - l} 分`, '多出：', `${pts} − ${n - l} = ${pts - n + l}`, '贏：', `${pts - n + l} ÷ 2 = ${w}`),
      end: `${w} 場。`,
    });
  },
]);

// ======================= 圖形與空間 =======================
const geoPara = P('geo-para', '圖形與空間', '平行四邊形與三角形', 3, [
  (rng) => {
    const b = rng.int(6, 20), h = rng.int(4, 15);
    return Q(rng, {
      text: `平行四邊形的底是 ${b} 公分，高是 ${h} 公分。從一個頂點連到對面的頂點（對角線），分出的一個三角形面積是多少平方公分？`,
      ans: (b * h) / 2, traps: [b * h, (b * h) / 4, b + h, b * h * 2].filter((x) => Number.isInteger(x)), unit: ' 平方公分', max: 9999,
      hints: ['對角線把平行四邊形分成兩個一樣大的三角形。', `平行四邊形面積 ${b} × ${h} = ${b * h}。`],
      explain: `${b * h} ÷ 2 = ${(b * h) / 2}。`,
      steps: ss('平行四邊形：', `${b} × ${h} = ${b * h}`, '一半：', `${(b * h) / 2}`),
      end: `${(b * h) / 2} 平方公分。`,
    });
  },
  (rng) => {
    const b = rng.int(6, 20), h = rng.int(4, 15), x = rng.int(1, b - 1);
    return Q(rng, {
      text: `長方形長 ${b} 公分、寬 ${h} 公分。在上邊任選一點，和下邊的兩個端點連成三角形。三角形面積是幾平方公分？（上面的點離左邊 ${x} 公分）`,
      ans: (b * h) / 2, traps: [b * h, (x * h) / 2, ((b - x) * h) / 2 === (b * h) / 2 ? b * h - 1 : ((b - x) * h) / 2, b * h - x * h].filter((v) => Number.isInteger(v)), unit: ' 平方公分', max: 9999,
      hints: ['三角形的底是下邊，高是長方形的寬。', '點在哪裡都不影響！'],
      explain: `底 ${b}、高 ${h}，${b} × ${h} ÷ 2 = ${(b * h) / 2}。`,
      steps: ss('底：', `${b}`, '高：', `${h}`, '面積：', `${b} × ${h} ÷ 2 = ${(b * h) / 2}`),
      end: `${(b * h) / 2} 平方公分。`,
    });
  },
  (rng) => {
    const A = rng.int(2, 12) * 6, b = rng.pick([4, 6, 8, 12]), h = (2 * A) / b;
    if (!Number.isInteger(h)) return geoPara.variants[2](rng);
    return Q(rng, {
      text: `一個三角形面積 ${A} 平方公分，底是 ${b} 公分。高是幾公分？`,
      ans: h, traps: [A / b === Math.floor(A / b) ? A / b : h + 1, h * 2, h + 2, A - b], unit: ' 公分', max: 999,
      hints: ['三角形面積 = 底 × 高 ÷ 2。', `底 × 高 = ${2 * A}。`],
      explain: `${A} × 2 ÷ ${b} = ${h} 公分。`,
      steps: ss('底 × 高：', `${A} × 2 = ${2 * A}`, '高：', `${2 * A} ÷ ${b} = ${h}`),
      end: `${h} 公分。`,
    });
  },
]);

const geoTrap = P('geo-trap', '圖形與空間', '梯形', 3, [
  (rng) => {
    const a = rng.int(3, 12), b = rng.int(a + 2, 20), h = rng.int(2, 12) * 2, ans = ((a + b) * h) / 2;
    return Q(rng, {
      text: `梯形的上底 ${a} 公分、下底 ${b} 公分、高 ${h} 公分。面積是幾平方公分？`,
      ans, traps: [(a + b) * h, a * b, ans + h, ((b - a) * h) / 2], unit: ' 平方公分', max: 9999,
      hints: ['兩個一樣的梯形可以拼成平行四邊形。', '(上底 + 下底) × 高 ÷ 2。'],
      explain: `(${a} + ${b}) × ${h} ÷ 2 = ${ans}。`,
      steps: ss('上底 + 下底：', `${a + b}`, '× 高 ÷ 2：', `${a + b} × ${h} ÷ 2 = ${ans}`),
      end: `${ans} 平方公分。`,
    });
  },
  (rng) => {
    const a = rng.int(3, 12), b = rng.int(a + 2, 20), h = rng.int(2, 12) * 2, A = ((a + b) * h) / 2;
    return Q(rng, {
      text: `梯形面積 ${A} 平方公分，高 ${h} 公分，上底 ${a} 公分。下底是幾公分？`,
      ans: b, traps: [b + a, A / h === Math.floor(A / h) ? A / h : b + 1, b - 1, (2 * A) / h], unit: ' 公分', max: 999,
      hints: ['上底 + 下底 = 面積 × 2 ÷ 高。', `${A} × 2 ÷ ${h} = ${(2 * A) / h}。`],
      explain: `${(2 * A) / h} − ${a} = ${b} 公分。`,
      steps: ss('上底 + 下底：', `${A} × 2 ÷ ${h} = ${(2 * A) / h}`, '下底：', `${(2 * A) / h} − ${a} = ${b}`),
      end: `${b} 公分。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 10), h = rng.int(3, 10), n = rng.int(3, 8), ans = (a + (a + n - 1)) * n / 2 * 1;
    return Q(rng, {
      text: `把木頭堆成梯形：最上面一層 ${a} 根，往下每層多 1 根，一共 ${n} 層。一共有幾根木頭？${h ? '' : ''}`,
      ans, traps: [a * n, (a + n) * n, ans + n, ans - a], unit: ' 根', max: 9999,
      hints: [`最下面一層 ${a + n - 1} 根。`, '(上 + 下) × 層數 ÷ 2。'],
      explain: `(${a} + ${a + n - 1}) × ${n} ÷ 2 = ${ans} 根。`,
      steps: ss('最下層：', `${a + n - 1}`, '總數：', `(${a} + ${a + n - 1}) × ${n} ÷ 2 = ${ans}`),
      end: `${ans} 根。`,
    });
  },
]);

const geoShade = P('geo-shade', '圖形與空間', '陰影面積', 3, [
  (rng) => {
    const s = rng.int(4, 12) * 2;
    return Q(rng, {
      text: `正方形邊長 ${s} 公分。連接正方形一個頂點和對邊的中點，再連到另一個頂點，形成一個三角形（底是一整條邊，頂點在對邊中點）。三角形面積是幾平方公分？`,
      ans: (s * s) / 2, traps: [(s * s) / 4, s * s, (s * s) / 2 + s, 2 * s].filter((x) => x !== (s * s) / 2), unit: ' 平方公分', max: 9999,
      hints: ['三角形的底是正方形的一邊，高也是正方形的邊長。', `${s} × ${s} ÷ 2。`],
      explain: `${s} × ${s} ÷ 2 = ${(s * s) / 2}，是正方形的一半。`,
      steps: ss('底和高：', `都是 ${s}`, '面積：', `${s} × ${s} ÷ 2 = ${(s * s) / 2}`),
      end: `${(s * s) / 2} 平方公分。`,
    });
  },
  (rng) => {
    const a = rng.int(5, 12), b = rng.int(2, a - 2);
    return Q(rng, {
      text: `大正方形邊長 ${a} 公分，小正方形邊長 ${b} 公分，兩個正方形左下角對齊重疊放（小的在大的裡面）。大正方形露出來（沒被蓋住）的面積是多少？`,
      ans: a * a - b * b, traps: [(a - b) * (a - b), a * a, a * a - b, 4 * (a - b)], unit: ' 平方公分', max: 9999,
      hints: ['大的減小的。', `${a * a} − ${b * b}。`],
      explain: `${a * a} − ${b * b} = ${a * a - b * b}。`,
      steps: ss('大：', `${a} × ${a} = ${a * a}`, '小：', `${b} × ${b} = ${b * b}`, '露出：', `${a * a - b * b}`),
      end: `${a * a - b * b} 平方公分。`,
    });
  },
  (rng) => {
    const a = rng.int(4, 10) * 2, b = rng.int(2, 8) * 2;
    return Q(rng, {
      text: `一個長方形長 ${a}、寬 ${b} 公分。把四邊的中點依序連起來，裡面形成一個菱形。菱形面積是多少？`,
      ans: (a * b) / 2, traps: [a * b, (a * b) / 4, a + b, (a * b) / 2 + 4], unit: ' 平方公分', max: 9999,
      hints: ['菱形把長方形切掉四個角上的三角形。', '四個角的三角形拼起來剛好是長方形的一半。'],
      explain: `${a} × ${b} ÷ 2 = ${(a * b) / 2}。`,
      steps: ss('長方形：', `${a * b}`, '菱形是一半：', `${(a * b) / 2}`),
      end: `${(a * b) / 2} 平方公分。`,
    });
  },
]);

const geoVol = P('geo-vol', '圖形與空間', '體積與水位', 3, [
  (rng) => {
    const L = rng.int(10, 30), W = rng.int(10, 20), s = rng.int(2, 6), up = (s * s * s) / (L * W);
    const L2 = rng.pick([10, 20, 25]), W2 = rng.pick([10, 20]), s2 = rng.pick([5, 10]), u2 = (s2 ** 3) / (L2 * W2);
    if (!Number.isInteger(u2 * 10)) return geoVol.variants[0](rng);
    return Q(rng, {
      text: `長方體水箱底部長 ${L2} 公分、寬 ${W2} 公分，裝了一些水。放進一個邊長 ${s2} 公分的正方體鐵塊（完全沉下去、水沒溢出）。水面上升幾公分？${up ? '' : ''}`,
      dec: u2, traps: [u2 * 2, s2, u2 + 1], unit: ' 公分',
      hints: ['上升的水的體積 = 鐵塊體積。', `鐵塊 ${s2 ** 3} 立方公分，÷ 底面積 ${L2 * W2}。`],
      explain: `${s2 ** 3} ÷ ${L2 * W2} = ${u2} 公分。`,
      steps: ss('鐵塊體積：', `${s2} × ${s2} × ${s2} = ${s2 ** 3}`, '底面積：', `${L2} × ${W2} = ${L2 * W2}`, '上升：', `${s2 ** 3} ÷ ${L2 * W2} = ${u2}`),
      end: `${u2} 公分。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 9), b = rng.int(2, 9), c = rng.int(2, 9), V = a * b * c;
    return Q(rng, {
      text: `長方體的長 ${a}、寬 ${b}、高 ${c} 公分。體積是幾立方公分？如果長、寬、高都變 2 倍，體積變成幾立方公分？（回答變大後的體積）`,
      ans: 8 * V, traps: [2 * V, 4 * V, V, 6 * V], unit: ' 立方公分', max: 99999,
      hints: [`原來 ${V} 立方公分。`, '三個方向都 × 2，體積 × 2 × 2 × 2。'],
      explain: `${V} × 8 = ${8 * V}。`,
      steps: ss('原來：', `${a} × ${b} × ${c} = ${V}`, '都 × 2：', `${V} × 8 = ${8 * V}`),
      end: `${8 * V} 立方公分。`,
    });
  },
  (rng) => {
    const L = rng.int(4, 12) * 5, W = rng.int(2, 8) * 5, H = rng.int(2, 6) * 5, V = (L * W * H) / 1000;
    if (!Number.isInteger(V * 10)) return geoVol.variants[2](rng);
    return Q(rng, {
      text: `一個魚缸內部長 ${L}、寬 ${W}、高 ${H} 公分，裝滿水是幾公升？（1 公升 = 1000 立方公分）`,
      dec: V, traps: [V * 10, V * 100, V + 1], unit: ' 公升',
      hints: ['先算立方公分。', `÷ 1000 變公升。`],
      explain: `${L} × ${W} × ${H} = ${L * W * H} 立方公分 = ${V} 公升。`,
      steps: ss('體積：', `${L} × ${W} × ${H} = ${L * W * H}`, '換公升：', `${L * W * H} ÷ 1000 = ${V}`),
      end: `${V} 公升。`,
    });
  },
]);

const geoPoly = P('geo-poly', '圖形與空間', '多邊形內角和', 3, [
  (rng) => {
    const n = rng.int(5, 12), ans = (n - 2) * 180;
    return Q(rng, {
      text: `${n} 邊形的內角和是幾度？`,
      ans, traps: [n * 180, (n - 1) * 180, ans + 90, 360], unit: ' 度', max: 9999,
      hints: [`從一個頂點畫對角線，可以分成 ${n - 2} 個三角形。`, '每個三角形 180 度。'],
      explain: `(${n} − 2) × 180 = ${ans} 度。`,
      steps: ss('分成三角形：', `${n} − 2 = ${n - 2}`, '內角和：', `${n - 2} × 180 = ${ans}`),
      end: `${ans} 度。`,
    });
  },
  (rng) => {
    const n = rng.pick([5, 6, 8, 9, 10, 12]), ans = ((n - 2) * 180) / n;
    return Q(rng, {
      text: `正 ${n} 邊形（每個角都一樣大）的每一個內角是幾度？`,
      ans, traps: [360 / n, 180 - 360 / n + 10, (n - 2) * 180, ans + 10], unit: ' 度', max: 9999,
      hints: [`內角和 (${n} − 2) × 180 = ${(n - 2) * 180}。`, `平分給 ${n} 個角。`],
      explain: `${(n - 2) * 180} ÷ ${n} = ${ans} 度。`,
      steps: ss('內角和：', `${(n - 2) * 180}`, '每個角：', `${(n - 2) * 180} ÷ ${n} = ${ans}`),
      end: `${ans} 度。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 15), S = (n - 2) * 180;
    return Q(rng, {
      text: `一個多邊形的內角和是 ${S} 度。它是幾邊形？`,
      ans: n, traps: [n - 2, n + 1, S / 180, n - 1].filter((x) => x !== n), unit: ' 邊形',
      hints: ['內角和 = (邊數 − 2) × 180。', `${S} ÷ 180 = ${S / 180}。`],
      explain: `${S} ÷ 180 + 2 = ${n}。`,
      steps: ss('三角形個數：', `${S} ÷ 180 = ${S / 180}`, '邊數：', `${S / 180} + 2 = ${n}`),
      end: `${n} 邊形。`,
    });
  },
]);

const geoTilt = P('geo-tilt', '圖形與空間', '斜放的正方形', 3, [
  (rng) => {
    const a = rng.int(1, 5), b = rng.int(1, 5), ans = a * a + b * b, S = a + b;
    return Q(rng, {
      text: `在方格紙上畫一個斜放的正方形，它的每條邊都是「往右 ${a} 格、往上 ${b} 格」那樣斜。這個正方形的面積是幾格？`,
      ans, traps: [S * S, 2 * a * b, ans + 1, a * b], unit: ' 格', max: 999,
      hints: [`把它放進一個 ${S} × ${S} 的大正方形裡。`, `四個角落的三角形，每個面積 ${a} × ${b} ÷ 2。`],
      explain: `${S} × ${S} − 4 × ${a * b / 2} = ${S * S} − ${2 * a * b} = ${ans} 格。`,
      steps: ss('外面的大正方形：', `${S} × ${S} = ${S * S}`, '四個三角形：', `4 × ${a} × ${b} ÷ 2 = ${2 * a * b}`, '斜正方形：', `${ans}`),
      end: `${ans} 格。`,
    });
  },
  (rng) => {
    const k = rng.int(1, 5), ans = 2 * k * k;
    return Q(rng, {
      text: `在方格紙上，以邊長 ${k * 2} 格的正方形四邊中點為頂點，畫一個斜的正方形。斜正方形面積是幾格？`,
      ans, traps: [4 * k * k, k * k, ans + k, ans * 2], unit: ' 格', max: 999,
      hints: ['它是大正方形的一半。', `大正方形 ${4 * k * k} 格。`],
      explain: `${4 * k * k} ÷ 2 = ${ans} 格。`,
      steps: ss('大正方形：', `${2 * k} × ${2 * k} = ${4 * k * k}`, '一半：', `${ans}`),
      end: `${ans} 格。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 6), b = rng.int(1, 5), c = rng.int(1, 5);
    const pts = [[0, 0], [a, 0], [b, c]], ans = (a * c) / 2;
    if (!Number.isInteger(ans * 2)) return geoTilt.variants[2](rng);
    return Q(rng, {
      text: `方格紙上一個三角形的三個頂點：(0, 0)、(${a}, 0)、(${b}, ${c})。面積是幾格？`,
      dec: ans, traps: [a * c, ans + 1, (a + c) / 2], unit: ' 格',
      hints: [`底在 x 軸上，長 ${a}。`, `高是第三點的高度 ${c}。`],
      explain: `${a} × ${c} ÷ 2 = ${ans}。${pts ? '' : ''}`,
      steps: ss('底：', `${a}`, '高：', `${c}`, '面積：', `${a} × ${c} ÷ 2 = ${ans}`),
      end: `${ans} 格。`,
    });
  },
]);

const geoCutCube = P('geo-cutcube', '圖形與空間', '切開的表面積', 3, [
  (rng) => {
    const s = rng.int(2, 10), k = rng.int(1, 3), ans = 2 * k * s * s;
    return Q(rng, {
      text: `一個邊長 ${s} 公分的正方體，平行一個面切 ${k} 刀，變成 ${k + 1} 塊。表面積一共增加幾平方公分？`,
      ans, traps: [k * s * s, 6 * s * s, ans + s * s, 4 * k * s * s], unit: ' 平方公分', max: 99999,
      hints: ['每切一刀，多出 2 個面。', `每個面 ${s} × ${s}。`],
      explain: `${k} 刀 × 2 面 × ${s * s} = ${ans}。`,
      steps: ss('每刀多：', '2 個面', `${k} 刀：`, `${2 * k} 個面`, '面積：', `${2 * k} × ${s * s} = ${ans}`),
      end: `${ans} 平方公分。`,
    });
  },
  (rng) => {
    const n = rng.int(2, 4), s = rng.int(1, 3), big = 6 * (n * s) ** 2, small = n ** 3 * 6 * s * s;
    return Q(rng, {
      text: `一個邊長 ${n * s} 公分的正方體，切成 ${n ** 3} 個邊長 ${s} 公分的小正方體。小正方體的表面積總和是原來的幾倍？`,
      ans: n, traps: [n * n, n ** 3, 2 * n, n + 1], unit: ' 倍',
      hints: [`原來 ${big}，切完 ${small}。`, `${small} ÷ ${big}。`],
      explain: `${small} ÷ ${big} = ${n} 倍。`,
      steps: ss('原來：', `6 × ${n * s} × ${n * s} = ${big}`, '切完：', `${n ** 3} × 6 × ${s} × ${s} = ${small}`, '倍數：', `${n}`),
      end: `${n} 倍。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 6), b = rng.int(2, 6), c = rng.int(2, 6), S = 2 * (a * b + b * c + a * c);
    return Q(rng, {
      text: `長方體長 ${a}、寬 ${b}、高 ${c} 公分。它的表面積是幾平方公分？`,
      ans: S, traps: [a * b * c, S / 2, S + 2 * a * b, 6 * a * b], unit: ' 平方公分', max: 9999,
      hints: ['有 3 種不同的面，每種 2 個。', `${a}×${b}、${b}×${c}、${a}×${c}。`],
      explain: `(${a * b} + ${b * c} + ${a * c}) × 2 = ${S}。`,
      steps: ss('三種面：', `${a * b}、${b * c}、${a * c}`, '× 2：', `${S}`),
      end: `${S} 平方公分。`,
    });
  },
]);

const geoNet = P('geo-net', '圖形與空間', '展開圖的對面', 3, [
  (rng) => {
    const v = netView(rng), labels = rng.shuffle(range(1, 6)), i = rng.int(0, 5), ans = labels[v.opp[i]];
    return Q(rng, {
      text: `把這張展開圖折成正方體，${labels[i]} 的對面是幾？`,
      visual: htab(v.grid(labels), [], 'net'), ans: String(ans), wrongs: labels.filter((x) => x !== labels[i]).map(String),
      hints: ['同一直線上隔一格的兩格會是對面。', `和 ${labels[i]} 相鄰的格子不會是對面。`],
      explain: `${labels[i]} 和 ${ans} 折起來是對面。`, fig: htab(v.grid(labels), [v.net[i], v.net[v.opp[i]]], 'net'),
      steps: ss('找對面：', `${labels[i]} ↔ ${ans}`), end: `${ans}。`,
    });
  },
  (rng) => {
    const v = netView(rng), labels = rng.shuffle(range(1, 6)), pairs = [0, 1, 2, 3, 4, 5].filter((i) => i < v.opp[i]).map((i) => labels[i] + labels[v.opp[i]]), ans = Math.max(...pairs);
    return Q(rng, {
      text: `把這張展開圖折成正方體，三組「對面」的數字和裡，最大的是多少？`,
      visual: htab(v.grid(labels), [], 'net'), ans, traps: [...pairs.filter((x) => x !== ans), 11, ans + 1],
      hints: ['先找出三組對面。', '再分別相加。'],
      explain: `三組對面的和：${pairs.join('、')}，最大 ${ans}。`,
      steps: ss('三組對面：', pairs.join('、'), '最大：', `${ans}`), end: `${ans}。`,
    });
  },
  (rng) => {
    const v = netView(rng), labels = Array(6).fill(0), vals = rng.shuffle([1, 2, 3]); let k = 0;
    for (let i = 0; i < 6; i++) if (!labels[i]) { labels[i] = vals[k]; labels[v.opp[i]] = 7 - vals[k]; k++; }
    const a = rng.int(0, 5), b = rng.int(0, 5);
    if (a === b || v.opp[a] === b) return geoNet.variants[2](rng);
    const shown = labels.map((x, i) => (i === a ? '□' : i === b ? '△' : x));
    return Q(rng, {
      text: `這是骰子的展開圖（對面加起來是 7）。□ + △ 是多少？`,
      visual: htab(v.grid(shown), [], 'net'), ans: labels[a] + labels[b], traps: [7, labels[a] + labels[b] + 1, 14 - labels[a] - labels[b], labels[a] * 2],
      hints: ['先找 □ 的對面和 △ 的對面。', '7 減掉對面就是它。'],
      explain: `□ = 7 − ${labels[v.opp[a]]} = ${labels[a]}，△ = 7 − ${labels[v.opp[b]]} = ${labels[b]}。`,
      steps: ss('□：', `7 − ${labels[v.opp[a]]} = ${labels[a]}`, '△：', `7 − ${labels[v.opp[b]]} = ${labels[b]}`, '和：', `${labels[a] + labels[b]}`), end: `${labels[a] + labels[b]}。`,
    });
  },
]);

const geoMirror = P('geo-sym', '圖形與空間', '對稱與翻轉', 3, [
  (rng) => {
    const shapes = [['正方形', 4], ['長方形', 2], ['正三角形', 3], ['等腰三角形', 1], ['圓形', '無數'], ['正六邊形', 6], ['平行四邊形（不是長方形）', 0], ['菱形（不是正方形）', 2]];
    const [n, k] = rng.pick(shapes);
    const label = (x) => (x === '無數' ? '無數條' : `${x} 條`);
    return Q(rng, {
      text: `${n}有幾條對稱軸？`,
      ans: label(k), wrongs: ['0 條', '1 條', '2 條', '3 條', '4 條', '6 條', '無數條'],
      hints: ['沿著對稱軸對折，兩邊會完全重疊。', n.includes('平行四邊形') ? '平行四邊形試著對折看看，會疊在一起嗎？' : '試著從不同方向對折。'],
      explain: `${n}有 ${label(k)}對稱軸。`,
      steps: ss(`${n}：`, label(k)),
      end: `${label(k)}。`,
    });
  },
  (rng) => {
    const w = rng.pick(['BOX', 'HIDE', 'DECK', 'COB', 'BED', 'OX', 'CHOICE', 'DOCK']);
    return Q(rng, {
      text: `把英文字 ${w} 寫在紙上，拿到鏡子前，鏡子放在字的「下方」（上下翻轉）。鏡子裡看起來是什麼？`,
      ans: '和原來一樣', wrongs: ['左右顛倒', '完全看不懂', '字母順序倒過來'],
      hints: ['上下翻轉時，字母的順序不會變。', `${w.split('').join('、')} 都是上下對稱的字母。`],
      explain: `${w} 的每個字母都上下對稱，上下翻轉後看起來一樣。`,
      steps: ss('每個字母：', '上下對稱', '所以：', '看起來一樣'),
      end: '和原來一樣。',
    });
  },
  (rng) => {
    const n = rng.int(2, 12);
    return Q(rng, {
      text: `正 ${n === 2 ? 4 : n + 2} 邊形（每邊一樣長、每個角一樣大）有幾條對稱軸？`,
      ans: n === 2 ? 4 : n + 2, traps: [n === 2 ? 2 : n + 1, n === 2 ? 8 : (n + 2) * 2, n === 2 ? 3 : n, 1], unit: ' 條',
      hints: ['正三角形 3 條、正方形 4 條、正五邊形 5 條……', '正 n 邊形有 n 條。'],
      explain: `正 n 邊形有 n 條對稱軸：${n === 2 ? 4 : n + 2} 條。`,
      steps: ss('規律：', '正 n 邊形 → n 條', '答案：', `${n === 2 ? 4 : n + 2}`),
      end: `${n === 2 ? 4 : n + 2} 條。`,
    });
  },
]);


const geoCubeNet = P('geo-cubesurf', '圖形與空間', '長方體和正方體', 3, [
  (rng) => {
    const a = rng.int(2, 9), b = rng.int(2, 9), c = rng.int(2, 9), ans = 4 * (a + b + c);
    return Q(rng, {
      text: `用鐵絲做一個長 ${a}、寬 ${b}、高 ${c} 公分的長方體框架。需要幾公分鐵絲？`,
      ans, traps: [2 * (a + b + c), a + b + c, ans + 4, 2 * (a * b + b * c + a * c)], unit: ' 公分',
      hints: ['長方體有 12 條邊。', '長、寬、高各有 4 條。'],
      explain: `(${a} + ${b} + ${c}) × 4 = ${ans} 公分。`,
      steps: ss('長寬高各 4 條：', `(${a} + ${b} + ${c}) × 4`, '答案：', `${ans}`),
      end: `${ans} 公分。`,
    });
  },
  (rng) => {
    const n = rng.int(2, 6), s = rng.int(1, 3), ans = 6 * n * n;
    return Q(rng, {
      text: `${n * n * n} 個小正方體（邊長 1 公分）拼成一個大正方體。大正方體的外面一共有幾個小正方形面（表面積幾平方公分）？${s ? '' : ''}`,
      ans, traps: [n * n * n, 6 * n, 4 * n * n, ans + 6], unit: ' 平方公分', max: 9999,
      hints: [`大正方體每邊 ${n} 公分。`, `每個面 ${n} × ${n}，一共 6 個面。`],
      explain: `6 × ${n} × ${n} = ${ans} 平方公分。`,
      steps: ss('每邊：', `${n}`, '一個面：', `${n} × ${n} = ${n * n}`, '6 個面：', `${ans}`),
      end: `${ans} 平方公分。`,
    });
  },
  (rng) => {
    const n = rng.int(2, 8), ans = 2 * (n * 1 + n * 1 + 1);
    return Q(rng, {
      text: `${n} 個邊長 1 公分的小正方體排成一排，拼成長方體。這個長方體的表面積是幾平方公分？`,
      ans: 4 * n + 2, traps: [6 * n, 4 * n, 6 * n - 2, 4 * n + 4], unit: ' 平方公分',
      hints: ['每接上一個，就有 2 個面被藏起來。', `${n} 個本來有 ${6 * n} 個面，接了 ${n - 1} 次。`],
      explain: `${6 * n} − 2 × ${n - 1} = ${4 * n + 2} 平方公分。${ans ? '' : ''}`,
      steps: ss('全部的面：', `6 × ${n} = ${6 * n}`, '藏起來：', `2 × ${n - 1} = ${2 * (n - 1)}`, '剩下：', `${4 * n + 2}`),
      end: `${4 * n + 2} 平方公分。`,
    });
  },
]);



// ======================= 有系統的數 =======================
const cntFactor = P('cnt-factor', '有系統的數', '因數有幾個', 3, [
  (rng) => {
    const n = rng.pick([24, 36, 48, 60, 72, 84, 90, 96, 100, 120, 144, 180]), d = divs(n);
    return Q(rng, {
      text: `${n} 有幾個因數？`,
      ans: d.length, traps: [d.length + 1, d.length - 1, d.length + 2, Math.floor(n / 10)], unit: ' 個',
      hints: ['因數成對找：1 × ' + n + '、2 × ' + n / 2 + '……', '找到兩個數接近時就停。'],
      explain: `${d.join('、')}，一共 ${d.length} 個。`,
      steps: ss('成對找：', d.filter((x) => x * x <= n).map((x) => `${x}×${n / x}`).join('、'), '一共：', `${d.length} 個`),
      end: `${d.length} 個。`,
    });
  },
  (rng) => {
    const N = rng.int(30, 80), cnt = range(1, N).map((x) => divs(x).length), best = Math.max(...cnt), who = range(1, N).filter((x) => divs(x).length === best);
    return Q(rng, {
      text: `1 到 ${N} 之間，因數最多的數有幾個因數？`,
      ans: best, traps: [best - 1, best + 1, best - 2, best + 2], unit: ' 個',
      hints: ['因數多的數通常是 2、3 乘很多次的數。', '試試 12、24、36、48、60……'],
      explain: `${who.join('、')} 有 ${best} 個因數，最多。`,
      steps: ss('因數最多的：', `${who.join('、')}`, '因數個數：', `${best}`),
      end: `${best} 個。`,
    });
  },
  (rng) => {
    const n = rng.pick([12, 18, 20, 24, 28, 30, 36, 40]), s = sum(divs(n));
    return Q(rng, {
      text: `${n} 的所有因數加起來是多少？`,
      ans: s, traps: [s - n, s + 1, s - 1, 2 * n], max: 9999,
      hints: [`先列出 ${n} 的因數。`, '再全部加起來。'],
      explain: `${divs(n).join(' + ')} = ${s}。`,
      steps: ss('因數：', divs(n).join('、'), '總和：', `${s}`),
      end: `${s}。`,
    });
  },
]);

const cntFour = P('cnt-four', '有系統的數', '排四位數', 3, [
  (rng) => {
    const ds = [0, ...rng.sample(range(1, 9), 3)], ans = 18;
    return Q(rng, {
      text: `用 ${ds.join('、')} 四張卡片排四位數（四張都用，0 不能放千位）。可以排出幾個？`,
      ans, traps: [24, 12, 6, 20], unit: ' 個',
      hints: ['千位不能是 0：3 種。', '其他三位排剩下三張：3 × 2 × 1。'],
      explain: '3 × 3 × 2 × 1 = 18 個。',
      steps: ss('千位：', '3 種', '其他：', '3 × 2 × 1 = 6', '一共：', '3 × 6 = 18'),
      end: '18 個。',
    });
  },
  (rng) => {
    const ds = [0, ...rng.sample([1, 3, 5, 7, 9], 1), ...rng.sample([2, 4, 6, 8], 2)].sort(), perm = [];
    const p = (a, cur) => { if (!a.length) { perm.push(cur); return; } a.forEach((x, i) => p([...a.slice(0, i), ...a.slice(i + 1)], [...cur, x])); };
    p(ds, []);
    const cnt = perm.filter((x) => x[0] !== 0 && x[3] % 2 === 0).length;
    return Q(rng, {
      text: `用 ${ds.join('、')} 四張卡片排四位數（四張都用，0 不能放千位）。雙數有幾個？`,
      ans: cnt, traps: [cnt + 2, 18 - cnt, cnt - 2, 12], unit: ' 個',
      hints: ['個位要是 0、2、4、6、8。', '分「個位是 0」和「個位不是 0」兩類算。'],
      explain: `個位 0：3 × 2 × 1 = 6 個；個位是其他雙數：每種 2 × 2 × 1 = 4 個。一共 ${cnt} 個。`,
      steps: ss('個位 0：', '6 個', '個位其他雙數：', `${ds.filter((x) => x && x % 2 === 0).length} × 4 = ${ds.filter((x) => x && x % 2 === 0).length * 4}`, '一共：', `${cnt}`),
      end: `${cnt} 個。`,
    });
  },
  (rng) => {
    const ds = rng.sample(range(1, 9), 4), perm = [];
    const p = (a, cur) => { if (!a.length) { perm.push(+cur.join('')); return; } a.forEach((x, i) => p([...a.slice(0, i), ...a.slice(i + 1)], [...cur, x])); };
    p(ds, []);
    perm.sort((a, b) => a - b);
    const k = rng.int(5, 20);
    return Q(rng, {
      text: `用 ${ds.join('、')} 排出所有四位數（四張都用），從小排到大，第 ${k} 個是多少？`,
      ans: perm[k - 1], traps: [perm[k], perm[k - 2], perm[k + 1], perm[k + 5]],
      hints: ['千位相同的有 6 個。', `第 ${k} 個在千位第 ${Math.ceil(k / 6)} 小的那一組。`],
      explain: `千位是 ${String(perm[k - 1])[0]} 的那組，排第 ${(k - 1) % 6 + 1} 個：${perm[k - 1]}。`,
      steps: ss('每組 6 個：', `${k} ÷ 6 → 第 ${Math.ceil(k / 6)} 組`, '答案：', `${perm[k - 1]}`),
      end: `${perm[k - 1]}。`,
    });
  },
]);

const cntComb = P('cnt-comb', '有系統的數', '選人', 3, [
  (rng) => {
    const n = rng.int(5, 9), ans = C(n - 1, 2);
    return Q(rng, {
      text: `${n} 個人裡選 3 個人去比賽，萊德一定要去。有幾種選法？`,
      ans, traps: [C(n, 3), C(n - 1, 3), ans + 1, (n - 1) * (n - 2)], unit: ' 種',
      hints: ['萊德已經確定，只要再從其他人選 2 個。', `從 ${n - 1} 人選 2 人。`],
      explain: `${n - 1} × ${n - 2} ÷ 2 = ${ans} 種。`,
      steps: ss('還要選：', `${n - 1} 人選 2`, '算：', `${n - 1} × ${n - 2} ÷ 2 = ${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const b = rng.int(3, 6), g = rng.int(3, 6), ans = b * g;
    return Q(rng, {
      text: `${b} 個男生、${g} 個女生，選 1 男 1 女組成一組跳舞。有幾種選法？`,
      ans, traps: [b + g, C(b + g, 2), ans * 2, ans - 1], unit: ' 種',
      hints: ['男生 ' + b + ' 種，女生 ' + g + ' 種。', '相乘。'],
      explain: `${b} × ${g} = ${ans} 種。`,
      steps: ss('相乘：', `${b} × ${g} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(6, 10), ans = C(n, 3) - C(n - 2, 3);
    return Q(rng, {
      text: `${n} 個人選 3 人當代表，毛毛和阿奇至少要有一個被選上。有幾種選法？`,
      ans, traps: [C(n, 3), C(n - 2, 3), ans + 1, C(n - 1, 2)], unit: ' 種',
      hints: ['先算全部，再扣掉「兩個都沒選上」。', `兩個都沒選：從 ${n - 2} 人選 3。`],
      explain: `${C(n, 3)} − ${C(n - 2, 3)} = ${ans} 種。`,
      steps: ss('全部：', `${C(n, 3)}`, '都沒選：', `${C(n - 2, 3)}`, '相減：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

const cntBlock = P('cnt-block', '有系統的數', '繞路走', 3, [
  (rng) => {
    for (;;) {
      const r = rng.int(3, 4), c = rng.int(3, 4), br = rng.int(0, r), bc = rng.int(0, c);
      if ((br === 0 && bc === 0) || (br === r && bc === c)) continue;
      const g = Array.from({ length: r + 1 }, () => Array(c + 1).fill(0));
      for (let i = 0; i <= r; i++) for (let j = 0; j <= c; j++) g[i][j] = i === br && j === bc ? 0 : i === 0 && j === 0 ? 1 : (i ? g[i - 1][j] : 0) + (j ? g[i][j - 1] : 0);
      const ans = g[r][c];
      if (ans < 3) continue;
      return Q(rng, {
        text: `${r} × ${c} 的街道，從左上角走到右下角（只往右或往下）。從上數第 ${br + 1} 條橫街和從左數第 ${bc + 1} 條直街的路口正在施工不能走。有幾種走法？`,
        ans, traps: [C(r + c, r), C(r + c, r) - ans, ans + 1, ans - 1].filter((x) => x !== ans && x > 0), unit: ' 種',
        hints: ['每個路口寫上走法數，施工的路口寫 0。', '其他路口 = 上 + 左。'],
        explain: `一格一格加，右下角是 ${ans}。`, fig: htab(g, [[br, bc]]),
        steps: ss('施工路口：', '0', '其他：', '上 + 左', '答案：', `${ans}`),
        end: `${ans} 種。`,
      });
    }
  },
  (rng) => {
    const r = rng.int(2, 4), c = rng.int(2, 4), ans = C(r + c, r);
    return Q(rng, {
      text: `從 A 點往東走 ${c} 個路段、往北走 ${r} 個路段到 B（只能往東或往北）。有幾種最短走法？`,
      ans, traps: [r * c, r + c, ans + 1, 2 ** (r + c)], unit: ' 種', max: 9999,
      hints: [`一共走 ${r + c} 步，其中 ${r} 步往北。`, '用路口標數字的方法。'],
      explain: `${ans} 種。`, fig: htab(Array.from({ length: r + 1 }, (_, i) => Array.from({ length: c + 1 }, (_, j) => C(i + j, i))).reverse(), [[0, c]]),
      steps: ss('標數字：', '每個路口 = 下 + 左', '答案：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 5), ans = C(2 * n, n) / 2;
    return Q(rng, {
      text: `${n} × ${n} 的正方形街道，從左下角走到右上角（只往右或往上）。因為對稱，「先往右走」的走法佔全部的幾種？`,
      ans, traps: [C(2 * n, n), ans + 1, ans - 1, n * n], unit: ' 種', max: 9999,
      hints: [`全部有 ${C(2 * n, n)} 種。`, '先往右和先往上一樣多。'],
      explain: `${C(2 * n, n)} ÷ 2 = ${ans} 種。`,
      steps: ss('全部：', `${C(2 * n, n)}`, '一半：', `${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

const cntColor = P('cnt-map', '有系統的數', '地圖塗色', 3, [
  (rng) => {
    const k = rng.int(3, 5), ans = k * (k - 1) * (k - 2) * (k - 2) + k * (k - 1) * (k - 2) * 0;
    return Q(rng, {
      text: `一個正方形分成「田」字的 4 格。用 ${k} 種顏色塗，有共同邊的格子不能同色（對角的可以同色）。有幾種塗法？`,
      visual: htab([['A', 'B'], ['C', 'D']]),
      ans: k * (k - 1) * (k - 1) + k * (k - 1) * (k - 2) * (k - 2), traps: [k ** 4, k * (k - 1) * (k - 2) * (k - 3), k * (k - 1) ** 3, ans].filter((x) => x !== k * (k - 1) * (k - 1) + k * (k - 1) * (k - 2) * (k - 2)), unit: ' 種', max: 99999,
      hints: ['A 和 D 是對角，可以同色也可以不同色，分兩類。', 'A、D 同色時：B、C 各有幾種？'],
      explain: `A、D 同色：${k} × ${k - 1} × ${k - 1} = ${k * (k - 1) * (k - 1)}；不同色：${k} × ${k - 1} × ${k - 2} × ${k - 2} = ${k * (k - 1) * (k - 2) * (k - 2)}；共 ${k * (k - 1) * (k - 1) + k * (k - 1) * (k - 2) * (k - 2)}。`,
      steps: ss('A、D 同色：', `${k} × ${k - 1} × ${k - 1} = ${k * (k - 1) * (k - 1)}`, 'A、D 不同色：', `${k} × ${k - 1} × ${k - 2} × ${k - 2} = ${k * (k - 1) * (k - 2) * (k - 2)}`, '加起來：', `${k * (k - 1) * (k - 1) + k * (k - 1) * (k - 2) * (k - 2)}`),
      end: '完成。',
    });
  },
  (rng) => {
    const k = rng.int(3, 5), ans = k * (k - 1) * (k - 2) * (k - 2);
    return Q(rng, {
      text: `一個圓分成中間一個小圓和外圈 3 塊扇形（外圈 3 塊彼此相鄰，也都和中間相鄰）。用 ${k} 種顏色塗，相鄰不同色，有幾種塗法？`,
      ans: k * (k - 1) * (k - 2) * (k - 3), traps: [ans, k ** 4, k * (k - 1) ** 3, k * (k - 1) * (k - 2)].filter((x) => x !== k * (k - 1) * (k - 2) * (k - 3) && x > 0), unit: ' 種', max: 99999,
      hints: ['4 塊兩兩都相鄰。', '所以 4 塊顏色都要不一樣。'],
      explain: `${k} × ${k - 1} × ${k - 2} × ${k - 3} = ${k * (k - 1) * (k - 2) * (k - 3)}。`,
      steps: ss('4 塊都不同色：', `${k} × ${k - 1} × ${k - 2} × ${k - 3} = ${k * (k - 1) * (k - 2) * (k - 3)}`),
      end: `${k * (k - 1) * (k - 2) * (k - 3)} 種。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 5), n = rng.int(4, 6), ans = k * (k - 1) ** (n - 1);
    return Q(rng, {
      text: `一排 ${n} 間房子要漆顏色，有 ${k} 種顏色，相鄰兩間不能同色。有幾種漆法？`,
      ans, traps: [k ** n, k * (k - 1) * (k - 2), ans / k, ans + k], unit: ' 種', max: 99999,
      hints: [`第 1 間 ${k} 種。`, `之後每間 ${k - 1} 種。`],
      explain: `${k} × ${Array(n - 1).fill(k - 1).join(' × ')} = ${ans}。`,
      steps: ss('相乘：', `${k} × ${Array(n - 1).fill(k - 1).join(' × ')} = ${ans}`),
      end: `${ans} 種。`,
    });
  },
]);

const cntThree = P('cnt-mult3', '有系統的數', '3 的倍數', 3, [
  (rng) => {
    const ds = rng.sample(range(1, 9), 4), list = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) if (i !== j && j !== k && i !== k && (ds[i] + ds[j] + ds[k]) % 3 === 0) list.push(`${ds[i]}${ds[j]}${ds[k]}`);
    return Q(rng, {
      text: `用 ${ds.join('、')} 四張卡片選 3 張排三位數。是 3 的倍數的有幾個？`,
      ans: list.length, traps: [list.length + 6, 24 - list.length, list.length + 1, 8].filter((x) => x !== list.length), unit: ' 個',
      hints: ['3 的倍數：數字和是 3 的倍數。', '先找哪 3 張卡的和是 3 的倍數，每組可排 6 個。'],
      explain: `符合的組數 × 6 = ${list.length} 個。`,
      steps: ss('數字和是 3 的倍數的組：', [...new Set(list.map((x) => x.split('').sort().join('')))].map((x) => x.split('').join('+')).join('、') || '沒有', '每組 6 個：', `${list.length}`),
      end: `${list.length} 個。`,
    });
  },
  (rng) => {
    const a = rng.int(100, 400), b = a + rng.int(100, 500), ans = Math.floor(b / 3) - Math.floor((a - 1) / 3);
    return Q(rng, {
      text: `${a} 到 ${b} 之間（包括頭尾），有幾個 3 的倍數？`,
      ans, traps: [ans + 1, ans - 1, Math.floor((b - a) / 3), Math.floor(b / 3)], unit: ' 個',
      hints: [`1～${b} 有 ${Math.floor(b / 3)} 個。`, `1～${a - 1} 有 ${Math.floor((a - 1) / 3)} 個。`],
      explain: `${Math.floor(b / 3)} − ${Math.floor((a - 1) / 3)} = ${ans}。`,
      steps: ss(`1～${b}：`, `${Math.floor(b / 3)}`, `1～${a - 1}：`, `${Math.floor((a - 1) / 3)}`, '相減：', `${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    for (;;) {
      const base = rng.int(10, 99), ds = String(base), s = +ds[0] + +ds[1], list = range(0, 9).filter((x) => (s + x) % 3 === 0 && (x % 2 === 0));
      if (!list.length) continue;
      return Q(rng, {
        text: `三位數 ${ds}□ 同時是 2 和 3 的倍數（也就是 6 的倍數）。□ 可以填幾種數字？`,
        ans: list.length, traps: [list.length + 1, range(0, 9).filter((x) => (s + x) % 3 === 0).length, 5, list.length + 2].filter((x) => x !== list.length), unit: ' 種',
        hints: ['2 的倍數：□ 是雙數。', `3 的倍數：${ds[0]} + ${ds[1]} + □ 是 3 的倍數。`],
        explain: `□ 可以是 ${list.join('、')}，${list.length} 種。`,
        steps: ss('3 的倍數：', range(0, 9).filter((x) => (s + x) % 3 === 0).join('、'), '其中雙數：', list.join('、')),
        end: `${list.length} 種。`,
      });
    }
  },
]);

const cntTriPts = P('cnt-tripts', '有系統的數', '點連成圖形', 3, [
  (rng) => {
    const n = rng.int(5, 10), ans = C(n, 3);
    return Q(rng, {
      text: `平面上有 ${n} 個點，任意 3 點都不在同一直線上。以這些點為頂點，可以畫出幾個三角形？`,
      ans, traps: [C(n, 2), n * (n - 1) * (n - 2), ans + 1, ans * 2], unit: ' 個', max: 9999,
      hints: ['每 3 個點決定一個三角形。', `從 ${n} 點選 3 點：${n} × ${n - 1} × ${n - 2} ÷ 6。`],
      explain: `${n} × ${n - 1} × ${n - 2} ÷ 6 = ${ans}。`,
      steps: ss('選 3 點：', `${n} × ${n - 1} × ${n - 2} ÷ 6 = ${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const a = rng.int(3, 6), b = rng.int(3, 6), ans = C(a, 2) * b + C(b, 2) * a;
    return Q(rng, {
      text: `兩條平行線，上面一條有 ${a} 個點，下面一條有 ${b} 個點。用這些點當頂點，可以畫出幾個三角形？`,
      ans, traps: [C(a + b, 3), a * b, ans + 1, C(a, 2) * b], unit: ' 個', max: 9999,
      hints: ['同一條線上 3 點不能成三角形。', '分成「上 2 下 1」和「上 1 下 2」。'],
      explain: `上 2 下 1：${C(a, 2)} × ${b} = ${C(a, 2) * b}；上 1 下 2：${a} × ${C(b, 2)} = ${a * C(b, 2)}；共 ${ans}。`,
      steps: ss('上 2 下 1：', `${C(a, 2) * b}`, '上 1 下 2：', `${a * C(b, 2)}`, '一共：', `${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 8), ans = C(n, 4);
    return Q(rng, {
      text: `圓周上有 ${n} 個點，每兩點都連一條線（弦），任 3 條弦不交於同一點。圓內一共有幾個交叉點？`,
      ans, traps: [C(n, 2), C(n, 3), ans + 1, n], unit: ' 個', max: 9999,
      hints: ['每個交叉點是兩條弦交叉出來的，兩條弦用到 4 個端點。', `所以交叉點數 = 從 ${n} 點選 4 點的方法數。`],
      explain: `${n} 選 4 = ${ans}。`,
      steps: ss('每 4 點 → 1 個交點：', `${n} 選 4 = ${ans}`),
      end: `${ans} 個。`,
    });
  },
]);

const cntMult = P('cnt-incl', '有系統的數', '倍數和排除', 3, [
  (rng) => {
    const N = rng.int(50, 200), [a, b] = rng.pick([[2, 3], [2, 5], [3, 5], [3, 4], [4, 6]]), l = (a * b) / gcd(a, b), ans = Math.floor(N / a) + Math.floor(N / b) - Math.floor(N / l);
    return Q(rng, {
      text: `從 1 到 ${N}，是 ${a} 的倍數或 ${b} 的倍數的數有幾個？`,
      ans, traps: [Math.floor(N / a) + Math.floor(N / b), ans + 1, ans - 1, N - ans], unit: ' 個',
      hints: [`${a} 的倍數和 ${b} 的倍數分別有幾個？`, `同時是兩者倍數的（${l} 的倍數）被算兩次。`],
      explain: `${Math.floor(N / a)} + ${Math.floor(N / b)} − ${Math.floor(N / l)} = ${ans} 個。`,
      steps: ss(`${a} 的倍數：`, `${Math.floor(N / a)}`, `${b} 的倍數：`, `${Math.floor(N / b)}`, `${l} 的倍數（重複）：`, `${Math.floor(N / l)}`, '一共：', `${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const N = rng.int(50, 200), [a, b] = rng.pick([[2, 3], [2, 5], [3, 5], [3, 4]]), l = (a * b) / gcd(a, b), ans = N - (Math.floor(N / a) + Math.floor(N / b) - Math.floor(N / l));
    return Q(rng, {
      text: `從 1 到 ${N}，既不是 ${a} 的倍數、也不是 ${b} 的倍數的數有幾個？`,
      ans, traps: [N - Math.floor(N / a) - Math.floor(N / b), ans + 1, ans - 1, N - ans], unit: ' 個',
      hints: ['先算「是 ' + a + ' 或 ' + b + ' 的倍數」有幾個。', '全部減掉它。'],
      explain: `${N} − (${Math.floor(N / a)} + ${Math.floor(N / b)} − ${Math.floor(N / l)}) = ${ans} 個。`,
      steps: ss(`是 ${a} 或 ${b} 的倍數：`, `${N - ans}`, '扣掉：', `${N} − ${N - ans} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const n = rng.int(30, 45), a = rng.int(15, n - 5), b = rng.int(15, n - 5), both = rng.int(Math.max(1, a + b - n), Math.min(a, b) - 1), none = n - (a + b - both);
    return Q(rng, {
      text: `班上 ${n} 人，${a} 人喜歡籃球，${b} 人喜歡足球，${both} 人兩種都喜歡。兩種都不喜歡的有幾人？`,
      ans: none, traps: [n - a - b + both + 1, n - a - b > 0 ? n - a - b : none + 2, none + both, both], unit: ' 人',
      hints: ['先算至少喜歡一種的人數。', `${a} + ${b} − ${both}。`],
      explain: `至少喜歡一種：${a} + ${b} − ${both} = ${a + b - both}；都不喜歡：${n} − ${a + b - both} = ${none} 人。`,
      steps: ss('至少喜歡一種：', `${a} + ${b} − ${both} = ${a + b - both}`, '都不喜歡：', `${n} − ${a + b - both} = ${none}`),
      end: `${none} 人。`,
    });
  },
]);


const cntSplit = P('cnt-split', '有系統的數', '分東西', 3, [
  (rng) => {
    const n = rng.int(6, 12), k = 3, ans = ((n - 1) * (n - 2)) / 2;
    return Q(rng, {
      text: `把 ${n} 顆一樣的糖分給 ${k} 個不同的小朋友，每人至少 1 顆。有幾種分法？`,
      ans, traps: [ans + n, ((n + 1) * (n + 2)) / 2, ans - 1, n - 2], unit: ' 種',
      hints: ['先給每人 1 顆，剩下的再隨便分。', `第一個人拿 1 顆時，另外兩人分 ${n - 1} 顆有 ${n - 2} 種。`],
      explain: `${range(1, n - 2).reverse().join(' + ')} = ${ans} 種。`,
      steps: range(1, n - 2).map((a) => ({ say: a === 1 ? '依第一個人拿的數量：' : '', eq: `拿 ${a} 顆：${n - 1 - a} 種` })).concat(ss('加起來：', `${ans}`)),
      end: `${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 10), list = [];
    const part = (r, mx, cur) => { if (r === 0) { list.push(cur); return; } for (let x = Math.min(r, mx); x >= 1; x--) part(r - x, x, [...cur, x]); };
    part(n, n, []);
    return Q(rng, {
      text: `把 ${n} 寫成一些正整數相加（不管順序，${n} 自己也算一種，例如 ${n === 5 ? '3 + 1 + 1' : '2 + 1 + …'}）。有幾種寫法？`,
      ans: list.length, traps: [list.length + 1, list.length - 1, list.length + 3, 2 ** (n - 1)], unit: ' 種', max: 9999,
      hints: ['從大的數開始：先寫最大的部分，再寫剩下的。', '每一種都從大排到小，才不會重複。'],
      explain: `一共 ${list.length} 種：${list.map((x) => x.join('+')).join('、')}。`,
      steps: ss('從大排到小列：', list.map((x) => x.join('+')).join('、')),
      end: `${list.length} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(10, 30), list = []; for (let a = 0; 3 * a <= n; a++) if ((n - 3 * a) % 5 === 0) list.push([a, (n - 3 * a) / 5]);
    if (!list.length) return cntSplit.variants[2](rng);
    return Q(rng, {
      text: `一些 3 公斤和 5 公斤的箱子，一共剛好 ${n} 公斤（可以只有一種）。箱子的組合有幾種？`,
      ans: list.length, traps: [list.length + 1, list.length + 2, Math.floor(n / 5), Math.floor(n / 3)].filter((x) => x !== list.length), unit: ' 種',
      hints: ['3 公斤的箱子從 0 個開始試。', `剩下的重量要是 5 的倍數。`],
      explain: `${list.map(([a, b]) => `3公斤${a}個、5公斤${b}個`).join('；')}，${list.length} 種。`,
      steps: list.map(([a, b], i) => ({ say: i ? '' : '一個一個試：', eq: `3 × ${a} + 5 × ${b} = ${n}` })),
      end: `${list.length} 種。`,
    });
  },
]);


const cntPage = P('cnt-pages', '有系統的數', '頁碼推理', 3, [
  (rng) => {
    const N = rng.int(100, 400), u = sum(range(1, N).map((x) => String(x).length));
    return Q(rng, {
      text: `一本書的頁碼一共用了 ${u} 個數字。這本書有幾頁？`,
      ans: N, traps: [N + 1, N - 1, Math.floor(u / 3), N + 10], unit: ' 頁', max: 9999,
      hints: ['1～9 頁 9 個數字，10～99 頁 180 個。', `扣掉 189 個，剩下的每頁 3 個。`],
      explain: `(${u} − 189) ÷ 3 = ${N - 99}，99 + ${N - 99} = ${N} 頁。`,
      steps: ss('1～99 頁：', '9 + 180 = 189', '三位數頁：', `(${u} − 189) ÷ 3 = ${N - 99}`, '一共：', `99 + ${N - 99} = ${N}`),
      end: `${N} 頁。`,
    });
  },
  (rng) => {
    const p = rng.int(10, 200) * 2 - 1, ans = p + p + 1;
    return Q(rng, {
      text: `打開一本書，左右兩頁的頁碼相加是 ${ans}。左邊那一頁是第幾頁？`,
      ans: p, traps: [p + 1, p - 1, Math.floor(ans / 2) + 1, p + 2], unit: ' 頁', max: 9999,
      hints: ['左右兩頁是連在一起的兩個數。', `和是 ${ans}，兩個數差 1。`],
      explain: `(${ans} − 1) ÷ 2 = ${p}，左邊 ${p}、右邊 ${p + 1}。`,
      steps: ss('相鄰兩數：', `${ans} = ${p} + ${p + 1}`),
      end: `第 ${p} 頁。`,
    });
  },
  (rng) => {
    const N = rng.int(20, 60), torn = rng.int(1, N / 2 - 1) * 2 - 1, total = (N * (N + 1)) / 2, s = total - torn - (torn + 1);
    return Q(rng, {
      text: `一本 ${N} 頁的書撕掉了一張（一張有正反兩頁，頁碼是連續的單數和雙數）。剩下的頁碼加起來是 ${s}。撕掉的是第幾頁和第幾頁？`,
      ans: `${torn} 和 ${torn + 1}`, wrongs: [`${torn + 1} 和 ${torn + 2}`, `${torn - 2 > 0 ? torn - 2 : torn + 2} 和 ${torn - 2 > 0 ? torn - 1 : torn + 3}`, `${torn + 4} 和 ${torn + 5}`],
      hints: [`1 到 ${N} 加起來是 ${total}。`, `少了 ${total - s}，是兩個連續的數。`],
      explain: `${total} − ${s} = ${2 * torn + 1} = ${torn} + ${torn + 1}。`,
      steps: ss('全部：', `${N} × ${N + 1} ÷ 2 = ${total}`, '少了：', `${total} − ${s} = ${2 * torn + 1}`, '拆成連續兩數：', `${torn} + ${torn + 1}`),
      end: `第 ${torn} 和 ${torn + 1} 頁。`,
    });
  },
]);



// ======================= 巧算與倒推 =======================
const smartFrac = P('smart-frac', '巧算與倒推', '分數巧算', 3, [
  (rng) => {
    const n = rng.int(3, 9);
    return Q(rng, {
      text: `(1 − 2分之1) × (1 − 3分之1) × (1 − 4分之1) × …… × (1 − ${n}分之1) = ？`,
      frac: [1, n], wrongs: [[n - 1, n], [1, n - 1], [1, 2], [2, n]],
      hints: ['先算每個括號：2分之1、3分之2、4分之3……', '相乘時分子分母會一直約掉。'],
      explain: `2分之1 × 3分之2 × … × ${n}分之${n - 1} = ${n}分之1。`,
      steps: ss('每個括號：', `2分之1、3分之2、…、${n}分之${n - 1}`, '約分後：', `${n}分之1`),
      end: `${n}分之1。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 9);
    return Q(rng, {
      text: `(1 + 2分之1) × (1 + 3分之1) × …… × (1 + ${n}分之1) = ？`,
      frac: [n + 1, 2], wrongs: [[n, 2], [n + 1, n], [n + 2, 2], [1, 2]],
      hints: ['每個括號：2分之3、3分之4、4分之5……', '相乘時中間會約掉。'],
      explain: `2分之3 × 3分之4 × … × ${n}分之${n + 1} = 2分之${n + 1}。`,
      steps: ss('每個括號：', `2分之3、3分之4、…、${n}分之${n + 1}`, '約分後：', `2分之${n + 1}`),
      end: `2分之${n + 1}。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 9), b = rng.int(10, 30);
    return Q(rng, {
      text: `${b} × ${a}分之${a - 1} + ${b} × ${a}分之1 = ？`,
      ans: b, traps: [b * a, b - 1, b + a, Math.floor(b / a) || 1],
      hints: [`兩項都乘 ${b}。`, `${a}分之${a - 1} + ${a}分之1 = 1。`],
      explain: `${b} × 1 = ${b}。`,
      steps: ss('提出：', `${b} × (${a}分之${a - 1} + ${a}分之1)`, '= ', `${b} × 1 = ${b}`),
      end: `${b}。`,
    });
  },
]);

const smartDec = P('smart-dec', '巧算與倒推', '小數巧算', 3, [
  (rng) => {
    const a = rng.int(12, 99) / 10, v = Math.round(a * 100 * 100) / 100;
    return Q(rng, {
      text: `巧算：${a} × 99 + ${a} = ？`,
      dec: v, traps: [v - a, v / 10, v + a],
      hints: [`${a} × 99 + ${a} × 1。`, `${a} × 100。`],
      explain: `${a} × (99 + 1) = ${a} × 100 = ${v}。`,
      steps: ss('提出：', `${a} × (99 + 1)`, '答案：', `${v}`),
      end: `${v}。`,
    });
  },
  (rng) => {
    const a = rng.pick([2.5, 1.25, 0.25, 12.5]), b = a === 2.5 ? 4 : a === 1.25 ? 8 : a === 0.25 ? 4 : 8, k = rng.int(3, 15), v = Math.round(a * b * k * 100) / 100;
    return Q(rng, {
      text: `巧算：${a} × ${k} × ${b} = ？`,
      dec: v, traps: [v * 10, v / 10, v + k],
      hints: [`${a} × ${b} = ${a * b}。`, '先算好湊的那對。'],
      explain: `${a} × ${b} = ${a * b}，× ${k} = ${v}。`,
      steps: ss('先湊：', `${a} × ${b} = ${a * b}`, '再乘：', `${a * b} × ${k} = ${v}`),
      end: `${v}。`,
    });
  },
  (rng) => {
    const a = rng.int(11, 49) / 10, b = rng.int(11, 49) / 10, c = Math.round((10 - b) * 10) / 10, v = Math.round(a * 10 * 100) / 100;
    return Q(rng, {
      text: `巧算：${a} × ${b} + ${a} × ${c} = ？`,
      dec: v, traps: [v + a, Math.round(a * b * c * 100) / 100, v / 10],
      hints: [`兩項都有 ${a}。`, `${b} + ${c} = 10。`],
      explain: `${a} × 10 = ${v}。`,
      steps: ss('提出：', `${a} × (${b} + ${c})`, '= ', `${a} × 10 = ${v}`),
      end: `${v}。`,
    });
  },
]);

const smartBackF = P('smart-backf', '巧算與倒推', '分數還原', 3, [
  (rng) => {
    const e = rng.int(4, 20), a = rng.int(1, 5), ans = 2 * (e + a);
    return Q(rng, {
      text: `毛毛吃了一盒餅乾的一半又多 ${a} 片，還剩 ${e} 片。原來有幾片？`,
      ans, traps: [2 * e + a, 2 * e, ans + a, e + a], unit: ' 片',
      hints: [`剩下的 ${e} 片加上多吃的 ${a} 片，就是一半。`, `一半 = ${e + a}。`],
      explain: `(${e} + ${a}) × 2 = ${ans} 片。`,
      steps: ss('一半：', `${e} + ${a} = ${e + a}`, '全部：', `${e + a} × 2 = ${ans}`),
      end: `${ans} 片。`,
    });
  },
  (rng) => {
    const e = rng.int(4, 15), a = rng.int(1, 4), b = rng.int(1, 4), x1 = 2 * (e + b), x0 = 2 * (x1 + a);
    return Q(rng, {
      text: `一堆貝殼，第一天拿走一半多 ${a} 個，第二天拿走剩下的一半多 ${b} 個，最後剩 ${e} 個。原來有幾個？`,
      ans: x0, traps: [x1, x0 + a, x0 - 2, 4 * e], unit: ' 個', max: 9999,
      hints: ['從第二天倒推。', `第二天開始時：(${e} + ${b}) × 2 = ${x1}。`],
      explain: `第二天前 ${x1}，第一天前 (${x1} + ${a}) × 2 = ${x0}。`,
      steps: ss('第二天前：', `(${e} + ${b}) × 2 = ${x1}`, '第一天前：', `(${x1} + ${a}) × 2 = ${x0}`),
      end: `${x0} 個。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 5), e = rng.int(4, 12) * (k - 1), x = (e * k) / (k - 1);
    return Q(rng, {
      text: `一本書，萊德第一天讀了全書的 ${k}分之1，還剩 ${e} 頁。這本書有幾頁？`,
      ans: x, traps: [e * k, e + k, x + e / (k - 1), e * (k - 1)], unit: ' 頁', max: 9999,
      hints: [`剩下的是全書的 ${k}分之${k - 1}。`, `${k}分之${k - 1} 是 ${e} 頁，${k}分之1 是 ${e / (k - 1)} 頁。`],
      explain: `${e} ÷ ${k - 1} × ${k} = ${x} 頁。`,
      steps: ss('剩下：', `${k}分之${k - 1} = ${e}`, '1 份：', `${e} ÷ ${k - 1} = ${e / (k - 1)}`, '全部：', `${e / (k - 1)} × ${k} = ${x}`),
      end: `${x} 頁。`,
    });
  },
]);

const smartLegs3 = P('smart-legs3', '巧算與倒推', '雞兔同籠進階', 3, [
  (rng) => {
    const a = rng.int(2, 8), b = rng.int(2, 8), c = rng.int(2, 8), n = a + b + c, w = 2 * a + 3 * b + 4 * c, m = a + c, mw = w - 3 * b;
    return Q(rng, {
      text: `停車場有腳踏車（2 輪）、三輪車（3 輪）、汽車（4 輪），一共 ${n} 輛、${w} 個輪子。其中三輪車有 ${b} 輛。汽車有幾輛？`,
      ans: c, traps: [a, c + 1, b, Math.floor(w / 4)].filter((x) => x !== c), unit: ' 輛',
      hints: [`先拿掉三輪車：剩 ${m} 輛、${mw} 個輪子。`, `假設剩下的都是腳踏車，有 ${2 * m} 個輪子；每輛汽車多 2 個。`],
      explain: `(${mw} − ${2 * m}) ÷ 2 = ${c} 輛。`,
      steps: ss('拿掉三輪車：', `${m} 輛、${mw} 輪`, '都當腳踏車：', `${2 * m} 輪`, '多出：', `${mw - 2 * m}`, '汽車：', `${mw - 2 * m} ÷ 2 = ${c}`),
      end: `${c} 輛。`,
    });
  },
  (rng) => {
    const n = rng.int(20, 50), wrong = rng.int(2, 10), a = rng.int(4, 6), b = rng.int(1, 3), right = n - wrong, s = right * a - wrong * b;
    return Q(rng, {
      text: `搬 ${n} 箱玻璃杯，每安全送到一箱得 ${a} 元，打破一箱不但沒錢還要賠 ${b} 元。最後拿到 ${s} 元。打破了幾箱？`,
      ans: wrong, traps: [wrong + 1, right, Math.floor((n * a - s) / a), wrong - 1 || 11], unit: ' 箱',
      hints: [`全部安全送到可以拿 ${n * a} 元。`, `每破一箱少 ${a + b} 元。`],
      explain: `(${n * a} − ${s}) ÷ ${a + b} = ${wrong} 箱。`,
      steps: ss('全部安全：', `${n * a}`, '少了：', `${n * a - s}`, '每箱少：', `${a + b}`, '打破：', `${wrong}`),
      end: `${wrong} 箱。`,
    });
  },
  (rng) => {
    const x = rng.int(3, 12), y = rng.int(3, 12), px = rng.pick([12, 15, 18]), py = rng.pick([5, 6, 8]), n = x + y, tot = x * px + y * py;
    return Q(rng, {
      text: `買了 ${n} 張票，全票 ${px} 元、半價票 ${py} 元，共付 ${tot} 元。全票買了幾張？`,
      ans: x, traps: [y, x + 1, Math.floor(tot / px), n - x + 1], unit: ' 張',
      hints: [`假設全是 ${py} 元的票，要 ${n * py} 元。`, `每張全票多 ${px - py} 元。`],
      explain: `(${tot} − ${n * py}) ÷ ${px - py} = ${x} 張。`,
      steps: ss('全是便宜票：', `${n * py}`, '多出：', `${tot - n * py}`, '÷ 差價：', `${x}`),
      end: `${x} 張。`,
    });
  },
]);

const smartAge = P('smart-age', '巧算與倒推', '年齡倍數', 3, [
  (rng) => {
    const c = rng.int(4, 12), d = rng.int(24, 36), k = rng.int(2, 4), y = d / (k - 1) - c;
    if (!Number.isInteger(y) || y <= 0) return smartAge.variants[0](rng);
    const [w] = two(rng);
    return Q(rng, {
      text: `${w}今年 ${c} 歲，媽媽今年 ${c + d} 歲。再過幾年，媽媽的年齡是${w}的 ${k} 倍？`,
      ans: y, traps: [y + 1, y - 1 || y + 2, d, c * k], unit: ' 年',
      hints: [`年齡差 ${d} 永遠不變。`, `${k} 倍時差 ${k - 1} 份，1 份是 ${d / (k - 1)}。`],
      explain: `那時${w} ${d / (k - 1)} 歲，${d / (k - 1)} − ${c} = ${y} 年。`,
      steps: ss('年齡差：', `${d}`, '1 份：', `${d} ÷ ${k - 1} = ${d / (k - 1)}`, '幾年後：', `${d / (k - 1)} − ${c} = ${y}`),
      end: `${y} 年後。`,
    });
  },
  (rng) => {
    const a = rng.int(5, 10), b = rng.int(a + 2, 15), c = rng.int(30, 40), s = a + b + c, n = rng.int(3, 8);
    return Q(rng, {
      text: `爸爸和兩個孩子今年年齡加起來 ${s} 歲。${n} 年後，三人年齡加起來是幾歲？`,
      ans: s + 3 * n, traps: [s + n, s + 2 * n, s, s + 4 * n], unit: ' 歲',
      hints: [`每人長 ${n} 歲。`, `三個人一共多 ${3 * n} 歲。`],
      explain: `${s} + 3 × ${n} = ${s + 3 * n} 歲。`,
      steps: ss('每人：', `+${n}`, '三人：', `${s} + ${3 * n} = ${s + 3 * n}`),
      end: `${s + 3 * n} 歲。`,
    });
  },
  (rng) => {
    const c = rng.int(5, 10), k1 = rng.int(4, 6), f = c * k1, n = rng.int(c, 20), k2 = (f + n) / (c + n);
    if (!Number.isInteger(k2)) return smartAge.variants[2](rng);
    return Q(rng, {
      text: `今年爺爺的年齡是孫子的 ${k1} 倍，${n} 年後是 ${k2} 倍。孫子今年幾歲？`,
      ans: c, traps: [c + 1, c - 1, f, c + n], unit: ' 歲',
      hints: [`年齡差 = 孫子 × ${k1 - 1}，也等於 ${n} 年後孫子 × ${k2 - 1}。`, '試試看不同的孫子年齡。'],
      explain: `孫子 ${c} 歲、爺爺 ${f} 歲；${n} 年後 ${c + n} 和 ${f + n}，${f + n} ÷ ${c + n} = ${k2}。`,
      steps: ss('今年：', `${c}、${f}`, `${n} 年後：`, `${c + n}、${f + n}`, '倍數：', `${k2} ✓`),
      end: `${c} 歲。`,
    });
  },
]);

const smartAvg = P('smart-avg', '巧算與倒推', '平均的變化', 3, [
  (rng) => {
    const n = rng.int(5, 9), m = rng.int(70, 85), d = rng.int(1, 3), x = m + (n + 1) * d;
    if (x > 100) return smartAvg.variants[0](rng);
    return Q(rng, {
      text: `${n} 位同學的平均分數是 ${m} 分。加入一位新同學後，平均提高了 ${d} 分。新同學考幾分？`,
      ans: x, traps: [m + d, m + n * d, x - d, x + d], unit: ' 分',
      hints: [`新平均是 ${m + d}，總分 ${(m + d) * (n + 1)}。`, `原來總分 ${m * n}。`],
      explain: `${(m + d) * (n + 1)} − ${m * n} = ${x} 分。`,
      steps: ss('新總分：', `${m + d} × ${n + 1} = ${(m + d) * (n + 1)}`, '舊總分：', `${m} × ${n} = ${m * n}`, '新同學：', `${x}`),
      end: `${x} 分。`,
    });
  },
  (rng) => {
    const a = rng.int(60, 80), b = rng.int(80, 95), na = rng.int(10, 20), nb = rng.int(10, 20), m = (a * na + b * nb) / (na + nb);
    if (!Number.isInteger(m)) return smartAvg.variants[1](rng);
    return Q(rng, {
      text: `甲班 ${na} 人平均 ${a} 分，乙班 ${nb} 人平均 ${b} 分。兩班合起來平均幾分？`,
      ans: m, traps: [(a + b) / 2 === Math.floor((a + b) / 2) ? (a + b) / 2 : m + 1, m + 1, m - 1, b].filter((x) => x !== m), unit: ' 分',
      hints: ['不能直接把兩個平均相加除以 2！', '先算兩班的總分。'],
      explain: `(${a * na} + ${b * nb}) ÷ ${na + nb} = ${m} 分。`,
      steps: ss('甲班總分：', `${a * na}`, '乙班總分：', `${b * nb}`, '平均：', `${a * na + b * nb} ÷ ${na + nb} = ${m}`),
      end: `${m} 分。`,
    });
  },
  (rng) => {
    const m = rng.int(15, 30), a = rng.int(2, 6), n = 5, list = range(0, 4).map((i) => m + (i - 2) * a);
    return Q(rng, {
      text: `5 個連續的${a === 1 ? '' : `每次相差 ${a} 的`}數，加起來是 ${5 * m}。最大的數是多少？`,
      ans: list[4], traps: [m, list[3], list[4] + a, m + a], max: 999,
      hints: ['中間的數就是平均數。', `平均 ${5 * m} ÷ 5 = ${m}。`],
      explain: `中間 ${m}，最大 ${m} + 2 × ${a} = ${list[4]}。`,
      steps: ss('中間：', `${5 * m} ÷ 5 = ${m}`, '五個數：', list.join('、')),
      end: `${list[4]}。${n ? '' : ''}`,
    });
  },
]);

const smartMax = P('smart-max', '巧算與倒推', '最大和最小', 3, [
  (rng) => {
    const ds = rng.sample(range(1, 9), 4).sort((a, b) => b - a), [a, b, c, d] = ds;
    const opts = [[`${a}${d}`, `${b}${c}`], [`${a}${c}`, `${b}${d}`], [`${a}${b}`, `${c}${d}`]].map(([x, y]) => [x, y, +x * +y]);
    const best = opts.reduce((p, q) => (q[2] > p[2] ? q : p));
    return Q(rng, {
      text: `用 ${ds.join('、')} 四張數字卡，排成兩個二位數相乘。乘積最大是多少？`,
      ans: best[2], traps: opts.map((x) => x[2]).filter((x) => x !== best[2]).concat([best[2] + 10, best[2] - 10]), max: 99999,
      hints: ['最大的兩個數字一定放在十位。', `十位放 ${a} 和 ${b}，個位的 ${c}、${d} 怎麼配？`],
      explain: `${opts.map((x) => `${x[0]} × ${x[1]} = ${x[2]}`).join('、')}，最大 ${best[0]} × ${best[1]} = ${best[2]}。`,
      steps: opts.map((x, i) => ({ say: i ? '' : '比較幾種排法：', eq: `${x[0]} × ${x[1]} = ${x[2]}` })),
      end: `${best[2]}。`,
    });
  },
  (rng) => {
    const S = rng.int(10, 30), a = Math.floor(S / 2), b = S - a, ans = a * b;
    return Q(rng, {
      text: `兩個正整數加起來是 ${S}。它們的乘積最大是多少？`,
      ans, traps: [(a - 1) * (b + 1), S * 2, ans + 1, (S - 1)], max: 9999,
      hints: ['兩個數越接近，乘積越大。', `${a} 和 ${b}。`],
      explain: `${a} × ${b} = ${ans}。`,
      steps: ss('最接近：', `${a} 和 ${b}`, '乘積：', `${ans}`),
      end: `${ans}。`,
    });
  },
  (rng) => {
    const P2 = rng.pick([12, 16, 18, 24, 30, 36, 48]), list = range(1, Math.floor(Math.sqrt(P2))).filter((a) => P2 % a === 0), sums = list.map((a) => a + P2 / a), mn = Math.min(...sums);
    return Q(rng, {
      text: `兩個正整數相乘是 ${P2}。它們的和最小是多少？`,
      ans: mn, traps: [Math.max(...sums), sums[1] && sums[1] !== mn ? sums[1] : mn + 1, mn - 1, P2 / 2], max: 9999,
      hints: ['兩個數越接近，和越小。', `${P2} 的因數成對：${list.map((a) => `${a}×${P2 / a}`).join('、')}。`],
      explain: `${list.map((a, i) => `${a} + ${P2 / a} = ${sums[i]}`).join('、')}，最小 ${mn}。`,
      steps: list.map((a, i) => ({ say: i ? '' : '每一對的和：', eq: `${a} + ${P2 / a} = ${sums[i]}` })),
      end: `${mn}。`,
    });
  },
]);

const smartGcd = P('smart-gcd', '巧算與倒推', '公因數公倍數', 3, [
  (rng) => {
    const g = rng.int(2, 9), a = g * rng.int(2, 9), b = g * rng.int(2, 9), G = gcd(a, b), ans = (a / G) * (b / G);
    if (a === b) return smartGcd.variants[0](rng);
    return Q(rng, {
      text: `一張長 ${a} 公分、寬 ${b} 公分的紙，要剪成一樣大的正方形，沒有剩餘，正方形要越大越好。可以剪成幾個？`,
      ans, traps: [a * b, (a / g) * (b / g) === ans ? ans * 4 : (a / g) * (b / g), G, ans + 1], unit: ' 個', max: 9999,
      hints: [`正方形邊長要同時能整除 ${a} 和 ${b}。`, `最大公因數是 ${G}。`],
      explain: `邊長 ${G}，${a / G} × ${b / G} = ${ans} 個。`,
      steps: ss('最大公因數：', `${G}`, '個數：', `${a / G} × ${b / G} = ${ans}`),
      end: `${ans} 個。`,
    });
  },
  (rng) => {
    const a = rng.int(4, 12), b = rng.int(4, 15), L = lcm(a, b);
    if (a === b || L > 120) return smartGcd.variants[1](rng);
    return Q(rng, {
      text: `兩路公車同時從站牌出發。A 路每 ${a} 分鐘一班，B 路每 ${b} 分鐘一班。最少再過幾分鐘，兩路公車又同時出發？`,
      ans: L, traps: [a * b === L ? L * 2 : a * b, a + b, gcd(a, b), L + a], unit: ' 分鐘', max: 9999,
      hints: [`要同時是 ${a} 和 ${b} 的倍數。`, '找最小公倍數。'],
      explain: `${a} 和 ${b} 的最小公倍數是 ${L}。`,
      steps: ss(`${a} 的倍數：`, range(1, L / a).map((k) => a * k).join('、'), `${b} 的倍數：`, range(1, L / b).map((k) => b * k).join('、'), '最小相同：', `${L}`),
      end: `${L} 分鐘。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 6), b = rng.int(2, 6), c = rng.int(2, 6), L = lcm(lcm(a, b), c);
    if (new Set([a, b, c]).size < 3) return smartGcd.variants[2](rng);
    return Q(rng, {
      text: `一盒糖，${a} 個 ${a} 個數、${b} 個 ${b} 個數、${c} 個 ${c} 個數，都剛好數完。這盒糖最少有幾個？`,
      ans: L, traps: [a * b * c === L ? L * 2 : a * b * c, L + 1, L / 2 === Math.floor(L / 2) ? L / 2 : L + a, a + b + c], unit: ' 個', max: 9999,
      hints: [`是 ${a}、${b}、${c} 的公倍數。`, '找最小公倍數。'],
      explain: `${a}、${b}、${c} 的最小公倍數是 ${L}。`,
      steps: ss('最小公倍數：', `${L}`),
      end: `${L} 個。`,
    });
  },
]);

const smartRemain = P('smart-remain', '巧算與倒推', '餘數的祕密', 3, [
  (rng) => {
    const k = rng.int(3, 9), a = rng.int(20, 99), b = rng.int(20, 99), ans = (a + b) % k;
    return Q(rng, {
      text: `${a} 除以 ${k} 餘 ${a % k}，${b} 除以 ${k} 餘 ${b % k}。${a} + ${b} 除以 ${k} 餘多少？`,
      ans, traps: [(a % k) + (b % k), (ans + 1) % k, (ans + k - 1) % k, k].filter((x) => x !== ans), max: 99,
      hints: ['餘數可以直接相加。', `${a % k} + ${b % k} = ${(a % k) + (b % k)}，再除以 ${k} 取餘數。`],
      explain: `${(a % k) + (b % k)} ÷ ${k} 餘 ${ans}。（驗算：${a + b} ÷ ${k} 餘 ${ans}）`,
      steps: ss('餘數相加：', `${a % k} + ${b % k} = ${(a % k) + (b % k)}`, `再除以 ${k}：`, `餘 ${ans}`),
      end: `餘 ${ans}。`,
    });
  },
  (rng) => {
    const k = rng.int(3, 9), r = rng.int(1, k - 1), m = rng.int(2, 5), ans = (r * m) % k;
    return Q(rng, {
      text: `一個數除以 ${k} 餘 ${r}。這個數的 ${m} 倍除以 ${k} 餘多少？`,
      ans, traps: [r * m, r, (ans + 1) % k, (ans + 2) % k].filter((x) => x !== ans), max: 99,
      hints: [`試一個例子：${k + r} 除以 ${k} 餘 ${r}。`, `${k + r} × ${m} = ${(k + r) * m}。`],
      explain: `餘數也乘 ${m}：${r} × ${m} = ${r * m}，÷ ${k} 餘 ${ans}。`,
      steps: ss('餘數乘：', `${r} × ${m} = ${r * m}`, `÷ ${k}：`, `餘 ${ans}`),
      end: `餘 ${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(3, 5), b = rng.int(a + 1, 7), l = (a * b) / gcd(a, b), r = rng.int(1, Math.min(a, b) - 1), ans = l + r;
    return Q(rng, {
      text: `一個數除以 ${a} 餘 ${r}，除以 ${b} 也餘 ${r}。這個數最小是多少（比 ${r} 大）？`,
      ans, traps: [a * b + r === ans ? ans + l : a * b + r, l, ans + 1, ans - 1], max: 999,
      hints: [`這個數減 ${r}，就是 ${a} 和 ${b} 的公倍數。`, `${a} 和 ${b} 最小的公倍數是 ${l}。`],
      explain: `${l} + ${r} = ${ans}。`,
      steps: ss('減掉餘數：', `${a} 和 ${b} 的公倍數`, '最小公倍數：', `${l}`, '加回餘數：', `${l} + ${r} = ${ans}`),
      end: `${ans}。`,
    });
  },
]);


const smartWork = P('smart-trains', '巧算與倒推', '過橋和隧道', 3, [
  (rng) => {
    const L = rng.int(10, 30) * 10, B = rng.int(20, 80) * 10, v = rng.int(10, 30), t = (L + B) / v;
    if (!Number.isInteger(t)) return smartWork.variants[0](rng);
    return Q(rng, {
      text: `一列火車長 ${L} 公尺，每秒走 ${v} 公尺。它要通過一座 ${B} 公尺長的橋（從車頭上橋到車尾離橋），要幾秒？`,
      ans: t, traps: [B / v === Math.floor(B / v) ? B / v : t + 2, t + 1, t - 1, L / v === Math.floor(L / v) ? L / v : t + 3], unit: ' 秒',
      hints: ['車尾離開橋時，車頭走了多遠？', `橋長 + 車長 = ${L + B} 公尺。`],
      explain: `(${B} + ${L}) ÷ ${v} = ${t} 秒。`,
      steps: ss('要走的路：', `${B} + ${L} = ${L + B}`, '時間：', `${L + B} ÷ ${v} = ${t}`),
      end: `${t} 秒。`,
    });
  },
  (rng) => {
    const L = rng.int(10, 30) * 10, v = rng.int(10, 30), t = L / v;
    if (!Number.isInteger(t)) return smartWork.variants[1](rng);
    return Q(rng, {
      text: `一列火車每秒走 ${v} 公尺，從一根電線桿旁邊開過，用了 ${t} 秒。火車有多長？`,
      ans: L, traps: [L + v, v * (t - 1), L * 2, v + t], unit: ' 公尺', max: 9999,
      hints: ['經過電線桿，火車走的距離就是車長。', `${v} × ${t}。`],
      explain: `${v} × ${t} = ${L} 公尺。`,
      steps: ss('車長：', `${v} × ${t} = ${L}`),
      end: `${L} 公尺。`,
    });
  },
  (rng) => {
    const n = rng.int(10, 30), g = rng.int(1, 3), l = 1, ans = n * l + (n - 1) * g;
    return Q(rng, {
      text: `${n} 個小朋友排成一路縱隊，每人佔 1 公尺，前後兩人間隔 ${g} 公尺。隊伍有多長？`,
      ans, traps: [n + n * g, n * g, ans + g, n], unit: ' 公尺',
      hints: [`${n} 個人有 ${n - 1} 個間隔。`, `${n} × 1 + ${n - 1} × ${g}。`],
      explain: `${n} + ${n - 1} × ${g} = ${ans} 公尺。`,
      steps: ss('人：', `${n} × 1 = ${n}`, '間隔：', `${n - 1} × ${g} = ${(n - 1) * g}`, '一共：', `${ans}`),
      end: `${ans} 公尺。`,
    });
  },
]);




export default [
  patFsum, patUnit, patWord, patLocker, patLeap, patSnake, patFseq, patDec, patTower, patDouble,
  logMatch, logLiar, logKnight, logCoin, logPour, logCrypt, logPigeon, logOrder, logCal, logRace,
  geoPara, geoTrap, geoShade, geoCubeNet, geoVol, geoPoly, geoMirror, geoTilt, geoCutCube, geoNet,
  cntFactor, cntMult, cntFour, cntComb, cntBlock, cntSplit, cntPage, cntColor, cntThree, cntTriPts,
  smartFrac, smartDec, smartBackF, smartLegs3, smartRemain, smartWork, smartAge, smartAvg, smartMax, smartGcd,
];
