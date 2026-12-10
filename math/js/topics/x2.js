// 二年級：課綱補充題型
import { mk, N, T, q, row, table, pup, pups, range, sum } from './xkit.js';

const bill = (v) => `<span class="xbill b${v}">${v} 元</span>`;
const ITEMS = [['書包', 380, 690], ['玩具車', 150, 480], ['故事書', 120, 350], ['球鞋', 450, 880], ['水壺', 180, 320], ['拼圖', 210, 460]];

// ---------- 二上 ----------
const moneyA = mk('2a-money', '認識錢幣（百元與千元）', [
  (rng) => {
    const [from, to] = rng.pick([[1000, 100], [500, 100], [100, 10], [1000, 500], [100, 50]]), ans = from / to;
    return q({
      text: `一張 ${from} 元可以換幾${to >= 100 ? '張' : '個'} ${to} 元？`,
      visual: row([bill(from)]),
      ...N(rng, ans, [from / 10 === ans ? ans + 5 : from / 10, ans + 1, ans * 2].filter((x) => Number.isInteger(x)), to >= 100 ? ' 張' : ' 個', 200, 1),
      hint: `${to} 元一直加，加到 ${from} 元要幾次？`,
      explain: `${range(1, Math.min(ans, 5)).map(() => to).join(' + ')}${ans > 5 ? ' + …' : ''}，${ans} 個 ${to} 元是 ${from} 元。`,
      steps: ['一個一個加：', `${ans} 個 ${to} 元 = ${from} 元`], end: `${ans}${to >= 100 ? ' 張' : ' 個'}。`,
    });
  },
  (rng) => {
    const k1 = rng.int(0, 2), k5 = rng.int(0, 1), k100 = rng.int(1, 4), k10 = rng.int(0, 5), ans = 1000 * k1 + 500 * k5 + 100 * k100 + 10 * k10;
    const list = [...Array(k1).fill(1000), ...Array(k5).fill(500), ...Array(k100).fill(100), ...Array(k10).fill(10)];
    return q({
      text: `${pup(rng)}的撲滿裡有這些錢，一共是多少元？`,
      visual: row(list.map(bill), 'small'),
      ...N(rng, ans, [ans + 100, ans - 10, ans + 500].filter((x) => x > 0), ' 元', 9999, 10),
      hint: '先數大張的，再數小的。',
      explain: [k1 && `${k1} 張 1000 元 = ${1000 * k1}`, k5 && '1 張 500 元', `${k100} 張 100 元 = ${100 * k100}`, k10 && `${k10} 個 10 元 = ${10 * k10}`].filter(Boolean).join('、') + `，一共 ${ans} 元。`,
      steps: ['從大的開始數：', list.join(' + '), '一共：', `${ans} 元`], end: `${ans} 元。`,
    });
  },
  (rng) => {
    const [name, lo, hi] = rng.pick(ITEMS), who = pup(rng), price = rng.int(lo / 10, hi / 10) * 10, pay = price <= 500 && rng.chance(0.5) ? 500 : 1000, ans = pay - price;
    return q({
      text: `${who}買一個${name}要 ${price} 元，${who}付了一張 ${pay} 元。應該找回多少元？`,
      visual: row([bill(pay)]),
      ...N(rng, ans, [pay - price + 100, price, ans - 10].filter((x) => x > 0), ' 元', 1000, 10),
      hint: '找回的錢 = 付的錢 − 價錢。',
      explain: `${pay} − ${price} = ${ans} 元。`,
      steps: ['付的錢 − 價錢：', `${pay} − ${price} = ${ans}`], end: `找回 ${ans} 元。`,
    });
  },
]);

const r100 = (x) => Math.round(x / 100) * 100;
const estA = mk('2a-est', '加減估算', [
  (rng) => {
    let a, b; do { a = rng.int(110, 690); b = rng.int(110, 290); } while (a % 100 === 50 || b % 100 === 50);
    const ans = r100(a) + r100(b);
    return q({
      text: `${a} + ${b} 大約是多少？（先把兩個數都估成整百再算）`,
      ...N(rng, ans, [ans + 100, ans - 100, a + b], '', 2000, 100),
      hint: '看十位：比 5 小就捨去，5 以上就進到下一個百。',
      explain: `${a} 大約是 ${r100(a)}，${b} 大約是 ${r100(b)}，${r100(a)} + ${r100(b)} = ${ans}。`,
      steps: ['估成整百：', `${a} → ${r100(a)}，${b} → ${r100(b)}`, '再相加：', `${r100(a)} + ${r100(b)} = ${ans}`], end: `大約 ${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(18, 38) * 10 + rng.int(1, 9), b = rng.int(12, 30) * 10 + rng.int(1, 9), have = rng.pick([500, 600, 700, 800]);
    const ok = a + b <= have, ans = ok ? '夠' : '不夠';
    return q({
      text: `${pup(rng)}帶了 ${have} 元，想買 ${a} 元的玩具和 ${b} 元的書。錢夠不夠？`,
      ...T(rng, ans, ['夠', '不夠', '剛好一樣', '沒辦法知道']),
      hint: '先估一估：兩個加起來大約多少？再仔細算一算。',
      explain: `${a} + ${b} = ${a + b} 元，${ok ? '沒有' : '超過了'} ${have} 元，所以${ans}。`,
      steps: ['大約：', `${r100(a)} + ${r100(b)} = ${r100(a) + r100(b)}`, '仔細算：', `${a} + ${b} = ${a + b}`], end: `${ans}。`,
    });
  },
  (rng) => {
    let a, b; do { a = rng.int(410, 890); b = rng.int(110, 390); } while (a % 100 === 50 || b % 100 === 50 || r100(a) <= r100(b));
    const ans = r100(a) - r100(b);
    return q({
      text: `${a} − ${b} 大約是多少？（先把兩個數都估成整百再算）`,
      ...N(rng, ans, [ans + 100, ans - 100, a - b].filter((x) => x > 0), '', 1000, 100),
      hint: '先把兩個數都變成最接近的整百。',
      explain: `${a} → ${r100(a)}，${b} → ${r100(b)}，${r100(a)} − ${r100(b)} = ${ans}。`,
      steps: ['估成整百：', `${a} → ${r100(a)}，${b} → ${r100(b)}`, '再相減：', `${r100(a)} − ${r100(b)} = ${ans}`], end: `大約 ${ans}。`,
    });
  },
]);

const ruleA = mk('2a-addrule', '三數相加與加法規律', [
  (rng) => {
    const a = rng.int(11, 39), c = ((10 - (a % 10)) % 10) + rng.int(1, 4) * 10, b = rng.int(12, 48), ans = a + b + c;
    return q({
      text: `${a} + ${b} + ${c} = ？（想一想，先算哪兩個比較快？）`,
      ...N(rng, ans, [ans + 10, ans - 10, ans + 1], '', 300, 1),
      hint: `${a} 和 ${c} 的個位加起來剛好是 10，可以先算。`,
      explain: `先算 ${a} + ${c} = ${a + c}，再加 ${b}：${a + c} + ${b} = ${ans}。`,
      steps: ['先湊整十：', `${a} + ${c} = ${a + c}`, '再加：', `${a + c} + ${b} = ${ans}`], end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(23, 89), b = rng.int(13, 79);
    return q({
      text: `已經知道 ${a} + ${b} = ${a + b}，那麼 ${b} + ${a} = ？`,
      ...N(rng, a + b, [a - b > 0 ? a - b : b - a, a + b + 10, a + b - 1], '', 300, 1),
      hint: '兩個數交換位置相加，答案會變嗎？',
      explain: `加法交換位置，答案不變，還是 ${a + b}。`,
      steps: ['交換位置：', `${b} + ${a} = ${a} + ${b}`, '答案一樣：', `${a + b}`], end: `${a + b}。`,
    });
  },
  (rng) => {
    const a = rng.int(12, 50), b = rng.int(12, 50), c = rng.int(12, 50);
    return q({
      text: `下面哪一個算式和 ${a} + ${b} + ${c} 的答案一樣？`,
      ...T(rng, `${a} + (${b} + ${c})`, [`${a} + ${b} − ${c}`, `${a} + ${b}`, `${a} × ${b} + ${c}`]),
      hint: '三個數相加，先算哪兩個都可以。',
      explain: `${a} + ${b} + ${c} = ${a + b + c}，${a} + (${b} + ${c}) = ${a} + ${b + c} = ${a + b + c}，一樣。`,
      steps: ['先算前面：', `${a + b} + ${c} = ${a + b + c}`, '先算後面：', `${a} + ${b + c} = ${a + b + c}`], end: '答案一樣。',
    });
  },
]);

// ---------- 二下 ----------
const inverseB = mk('2b-inverse', '加減互逆與驗算', [
  (rng) => {
    const x = rng.int(120, 680), a = rng.int(105, 300), b = x + a;
    return q({
      text: `□ + ${a} = ${b}，□ 是多少？`,
      ...N(rng, x, [b + a, x + 10, x - 10], '', 2000, 1),
      hint: `□ = ${b} − ${a}`,
      explain: `加法和減法是相反的：□ = ${b} − ${a} = ${x}。`,
      steps: ['用減法找：', `${b} − ${a} = ${x}`, '驗算：', `${x} + ${a} = ${b}`], end: `□ = ${x}。`,
    });
  },
  (rng) => {
    const b = rng.int(150, 450), x = rng.int(320, 900), a = x - b;
    if (a <= 0) return inverseB.gen(rng);
    return q({
      text: `${x} − □ = ${b}，□ 是多少？`,
      ...N(rng, a, [x + b, a + 10, a - 10].filter((v) => v > 0), '', 2000, 1),
      hint: `被減數 − 差 = 減數：□ = ${x} − ${b}`,
      explain: `□ = ${x} − ${b} = ${a}。驗算：${x} − ${a} = ${b}。`,
      steps: ['找減數：', `${x} − ${b} = ${a}`, '驗算：', `${x} − ${a} = ${b}`], end: `□ = ${a}。`,
    });
  },
  (rng) => {
    const a = rng.int(320, 900);
    let b = rng.int(120, a - 100); if (2 * b === a) b++;
    const c = a - b;
    return q({
      text: `${pup(rng)}算出 ${a} − ${b} = ${c}。要用哪一個算式來驗算？`,
      ...T(rng, `${c} + ${b} = ${a}`, [`${a} + ${b} = ${a + b}`, `${a} + ${c} = ${a + c}`, `${b} + ${b} = ${2 * b}`]),
      hint: '差 + 減數 = 被減數。',
      explain: `${c} + ${b} = ${a}，和被減數一樣，所以算對了。`,
      steps: ['差 + 減數：', `${c} + ${b} = ${a}`, '對照：', `和 ${a} 一樣 ✓`], end: `${c} + ${b} = ${a}。`,
    });
  },
]);

const statTB = mk('2b-stattab', '分類與統計表', [
  (rng) => {
    const ks = rng.sample(['蘋果', '香蕉', '葡萄', '西瓜', '芒果'], 4), c = rng.sample(range(3, 12), 4), [i, j] = rng.sample([0, 1, 2, 3], 2);
    const ans = Math.abs(c[i] - c[j]), more = c[i] > c[j] ? ks[i] : ks[j], less = c[i] > c[j] ? ks[j] : ks[i];
    return q({
      text: `二年級投票選最喜歡的水果（看統計表）。喜歡${more}的比喜歡${less}的多幾人？`,
      visual: table(['水果', ...ks], [['人數', ...c]]),
      ...N(rng, ans, [c[i] + c[j], Math.max(c[i], c[j]), ans + 1], ' 人', 30, 1),
      hint: '找到兩個數，大的減小的。',
      explain: `${Math.max(c[i], c[j])} − ${Math.min(c[i], c[j])} = ${ans} 人。`,
      steps: ['找數字：', `${more} ${Math.max(c[i], c[j])}、${less} ${Math.min(c[i], c[j])}`, '相減：', `${ans}`], end: `多 ${ans} 人。`,
    });
  },
  (rng) => {
    const ks = rng.sample(['跳繩', '踢球', '溜滑梯', '盪鞦韆'], 4), c = rng.sample(range(2, 10), 4), ans = sum(c);
    return q({
      text: '下課時大家玩的遊戲記在表格裡。一共有幾個人？',
      visual: table(['遊戲', ...ks], [['人數', ...c]]),
      ...N(rng, ans, [ans - c[3], ans + 2, ans - 2], ' 人', 60, 1),
      hint: '把每一格的人數加起來。',
      explain: `${c.join(' + ')} = ${ans} 人。`,
      steps: ['全部加起來：', `${c.join(' + ')} = ${ans}`], end: `${ans} 人。`,
    });
  },
  (rng) => {
    const ks = rng.sample(['紅色', '藍色', '黃色', '綠色'], 4), c = rng.sample(range(2, 9), 4);
    const mk2 = (n) => '正'.repeat(Math.floor(n / 5)) + ['', '一', '丅', '下', '止'][n % 5];
    const k = rng.int(0, 3), ans = c[k];
    return q({
      text: `${pup(rng)}用「正」字畫記，記錄大家喜歡的顏色。喜歡${ks[k]}的有幾人？`,
      visual: table(['顏色', '畫記'], ks.map((x, i) => [x, mk2(c[i])])),
      ...N(rng, ans, [ans + 1, ans - 1, ans + 5].filter((x) => x > 0), ' 人', 30, 1),
      hint: '一個「正」字是 5 劃，代表 5 人。',
      explain: `${mk2(ans)}：${Math.floor(ans / 5) ? `${Math.floor(ans / 5)} 個正是 ${5 * Math.floor(ans / 5)}，` : ''}再加 ${ans % 5}，共 ${ans} 人。`,
      steps: ['一個正 = 5：', mk2(ans), '數一數：', `${ans} 人`], end: `${ans} 人。`,
    });
  },
]);

const edgeB = mk('2b-edge', '邊、角與線段', [
  (rng) => {
    const [name, n] = rng.pick([['三角形', 3], ['正方形', 4], ['長方形', 4]]), askAng = rng.chance(0.5);
    return q({
      text: `一個${name}有幾${askAng ? '個角' : '條邊'}？`,
      ...N(rng, n, [n === 3 ? 4 : 3, n + 1, n * 2], askAng ? ' 個' : ' 條', 10, 1),
      hint: '用手指沿著圖形的邊走一圈，數一數。',
      explain: `${name}有 ${n} 條邊、${n} 個角。`,
      steps: [`${name}：`, `${n} 條邊、${n} 個角`], end: `${n}${askAng ? ' 個' : ' 條'}。`,
    });
  },
  (rng) => {
    const t = rng.int(0, 2), k = rng.int(2, 4), ans = [3, 4, 4][t] * k;
    const nm2 = ['三角形', '正方形', '長方形'][t];
    return q({
      text: `${pup(rng)}用吸管做了 ${k} 個${nm2}（吸管不共用），一共要幾根吸管？`,
      ...N(rng, ans, [ans + k, [3, 4, 4][t] + k, ans - 1], ' 根', 30, 1),
      hint: `一個${nm2}要幾根吸管？`,
      explain: `一個${nm2}要 ${[3, 4, 4][t]} 根，${k} 個要 ${[3, 4, 4][t]} × ${k} = ${ans} 根。`,
      steps: ['一個：', `${[3, 4, 4][t]} 根`, `${k} 個：`, `${[3, 4, 4][t]} × ${k} = ${ans}`], end: `${ans} 根。`,
    });
  },
  (rng) => {
    const from = rng.int(0, 5), len = rng.int(3, 9), ans = from + len;
    return q({
      text: `${pup(rng)}要用直尺畫一條 ${len} 公分長的線段，從尺上的 ${from} 開始畫，要畫到哪個刻度？`,
      ...N(rng, ans, [len, from + len + 1, len - from > 0 ? len - from : ans + 2], '', 20, 1),
      hint: `從 ${from} 開始，往後數 ${len} 格。`,
      explain: `${from} + ${len} = ${ans}，畫到刻度 ${ans}。`,
      steps: ['起點：', `${from}`, '往後數：', `${from} + ${len} = ${ans}`], end: `畫到 ${ans}。`,
    });
  },
]);

export default { a: [moneyA, estA, ruleA], b: [inverseB, statTB, edgeB] };
