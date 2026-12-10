// 三年級：課綱補充題型
import { mk, N, T, q, row, pup, range } from './xkit.js';

const rectSvg = (w, h, unit) => {
  const s = 180 / Math.max(w, h), W = w * s, H = h * s;
  return `<svg class="xsvg" viewBox="-20 -24 ${W + 100} ${H + 48}" width="${Math.min(W + 100, 300)}"><rect x="0" y="0" width="${W}" height="${H}" fill="#ffe0b2" stroke="#e65100" stroke-width="3"/><text x="${W / 2}" y="-6" text-anchor="middle" font-size="15" font-weight="900">${w} ${unit}</text><text x="${W + 6}" y="${H / 2 + 5}" font-size="15" font-weight="900">${h} ${unit}</text></svg>`;
};
const line = (from, to, step, mark) => {
  const n = (to - from) / step, W = 300, dx = W / n;
  return `<svg class="xsvg" viewBox="-14 0 ${W + 28} 60" width="${W + 28}"><line x1="0" y1="25" x2="${W}" y2="25" stroke="#37474f" stroke-width="3"/>${range(0, n).map((i) => `<line x1="${i * dx}" y1="17" x2="${i * dx}" y2="33" stroke="#37474f" stroke-width="2"/>${i === 0 || i === n ? `<text x="${i * dx}" y="52" text-anchor="middle" font-size="14" font-weight="900">${from + i * step}</text>` : ''}`).join('')}${mark != null ? `<path d="M${((mark - from) / step) * dx} 14l-7 -12h14z" fill="#e53935"/>` : ''}</svg>`;
};

// ---------- 三上 ----------
const perimA = mk('3a-perim', '周長', [
  (rng) => {
    const sqr = rng.chance(0.4), w = rng.int(3, 15);
    let h = sqr ? w : rng.int(2, 12); if (!sqr && h === w) h = w - 1;
    const ans = 2 * (w + h);
    return q({
      text: `一個${sqr ? '正方形' : '長方形'}，${sqr ? `邊長 ${w} 公分` : `長 ${w} 公分、寬 ${h} 公分`}。它的周長是幾公分？`,
      visual: rectSvg(w, h, '公分'),
      ...N(rng, ans, [w + h, w * h, ans + 2].filter((x) => x !== ans), ' 公分', 999, 1),
      hint: '周長就是沿著邊走一圈的長度，四條邊加起來。',
      explain: sqr ? `${w} × 4 = ${ans} 公分。` : `${w} + ${h} + ${w} + ${h} = ${ans} 公分。`,
      steps: ['四條邊加起來：', sqr ? `${w} + ${w} + ${w} + ${w} = ${ans}` : `${w} + ${h} + ${w} + ${h} = ${ans}`], end: `周長 ${ans} 公分。`,
    });
  },
  (rng) => {
    const s = rng.int(3, 12), P = 4 * s;
    return q({
      text: `一個正方形的周長是 ${P} 公分，它的邊長是幾公分？`,
      ...N(rng, s, [P / 2, s + 2, P - 4], ' 公分', 99, 1),
      hint: '正方形四條邊一樣長。',
      explain: `${P} ÷ 4 = ${s} 公分。`,
      steps: ['四條邊一樣長：', `${P} ÷ 4 = ${s}`], end: `邊長 ${s} 公分。`,
    });
  },
  (rng) => {
    const sides = range(1, rng.int(3, 5)).map(() => rng.int(3, 15)), name = ['', '', '', '三角形', '四邊形', '五邊形'][sides.length], ans = sides.reduce((a, b) => a + b, 0);
    return q({
      text: `${pup(rng)}沿著一塊${name}的草地走一圈，每條邊分別是 ${sides.join('、')} 公尺。他走了幾公尺？`.replace('他走了', '一共走了'),
      ...N(rng, ans, [ans - sides[0], ans + sides[0], ans + 1], ' 公尺', 999, 1),
      hint: '把每一條邊的長度都加起來。',
      explain: `${sides.join(' + ')} = ${ans} 公尺。`,
      steps: ['每條邊加起來：', `${sides.join(' + ')} = ${ans}`], end: `${ans} 公尺。`,
    });
  },
]);

const nlineA = mk('3a-numline', '整數數線', [
  (rng) => {
    const step = rng.pick([1, 2, 5, 10, 100]), from = rng.int(0, 20) * step, n = 10, k = rng.int(1, n - 1), ans = from + k * step;
    return q({
      text: `數線上每一小格代表 ${step}。箭頭指的是多少？`,
      visual: line(from, from + n * step, step, ans),
      ...N(rng, ans, [from + k, ans + step, ans - step].filter((x) => x !== ans && x >= 0), '', 99999),
      hint: `從 ${from} 開始，每一格加 ${step}。`,
      explain: `${from} 往右 ${k} 格：${from} + ${k} × ${step} = ${ans}。`,
      steps: ['從起點數：', `${from}`, `往右 ${k} 格：`, `${from} + ${k * step} = ${ans}`], end: `${ans}。`,
    });
  },
  (rng) => {
    const from = rng.int(1, 9) * 100, to = from + 1000, ans = 100;
    return q({
      text: `數線從 ${from} 到 ${to} 平分成 10 格，每一格代表多少？`,
      visual: line(from, to, 100, null),
      ...N(rng, ans, [10, 1000, 50], '', 9999, 1),
      hint: `先算全長：${to} − ${from}。`,
      explain: `${to} − ${from} = 1000，1000 ÷ 10 = 100。`,
      steps: ['全長：', `${to} − ${from} = 1000`, '每一格：', '1000 ÷ 10 = 100'], end: '100。',
    });
  },
  (rng) => {
    const a = rng.int(20, 80), d = rng.int(3, 15), right = rng.chance(0.5), ans = right ? a + d : a - d;
    return q({
      text: `在數線上，從 ${a} 往${right ? '右' : '左'}移動 ${d} 格（每格是 1），會到哪個數？`,
      ...N(rng, ans, [right ? a - d : a + d, ans + 1, ans - 1], '', 200),
      hint: '往右數變大，往左數變小。',
      explain: `往${right ? '右是加' : '左是減'}：${a} ${right ? '+' : '−'} ${d} = ${ans}。`,
      steps: [right ? '往右 = 加：' : '往左 = 減：', `${a} ${right ? '+' : '−'} ${d} = ${ans}`], end: `${ans}。`,
    });
  },
]);

const r10 = (x) => Math.round(x / 10) * 10, r100 = (x) => Math.round(x / 100) * 100, r1000 = (x) => Math.round(x / 1000) * 1000;
const estA = mk('3a-est', '估算', [
  (rng) => {
    let a, b; do { a = rng.int(1100, 6900); b = rng.int(1100, 2900); } while (a % 1000 === 500 || b % 1000 === 500 || Math.abs((a % 1000) - 500) < 30 || Math.abs((b % 1000) - 500) < 30);
    const ans = r1000(a) + r1000(b);
    return q({
      text: `${a} + ${b} 大約是多少？（先把兩個數都估到千位）`,
      ...N(rng, ans, [ans + 1000, ans - 1000, r100(a + b)].filter((x) => x !== ans), '', 20000, 1000),
      hint: '看百位：比 5 小捨去，5 以上進位。',
      explain: `${a} → ${r1000(a)}，${b} → ${r1000(b)}，相加大約 ${ans}。`,
      steps: ['估到千位：', `${a} → ${r1000(a)}，${b} → ${r1000(b)}`, '相加：', `${ans}`], end: `大約 ${ans}。`,
    });
  },
  (rng) => {
    let p; do p = rng.int(21, 98); while (p % 10 === 5);
    const n = rng.int(3, 9), ans = r10(p) * n;
    return q({
      text: `一本書 ${p} 元，買 ${n} 本大約要多少元？（先把書價估成整十）`,
      ...N(rng, ans, [p * n, ans + 10 * n, ans - 10 * n].filter((x) => x !== ans && x > 0), ' 元', 2000, 10),
      hint: `${p} 大約是 ${r10(p)}。`,
      explain: `${p} → ${r10(p)}，${r10(p)} × ${n} = ${ans} 元。`,
      steps: ['估成整十：', `${p} → ${r10(p)}`, '再乘：', `${r10(p)} × ${n} = ${ans}`], end: `大約 ${ans} 元。`,
    });
  },
  (rng) => {
    const p = rng.int(18, 49) * 10 - rng.int(1, 4), n = rng.int(3, 6), have = rng.pick([1000, 1500, 2000]), tot = p * n, ok = tot <= have;
    return q({
      text: `${pup(rng)}帶 ${have} 元，要買 ${n} 個 ${p} 元的玩具。錢夠不夠？`,
      ...T(rng, ok ? '夠' : '不夠', ['夠', '不夠', '剛好用完', '沒辦法知道']),
      hint: `先估一估：${p} 大約是 ${r10(p)}，${r10(p)} × ${n} 是多少？`,
      explain: `${p} × ${n} = ${tot} 元，${ok ? '沒有超過' : '超過'} ${have} 元，所以${ok ? '夠' : '不夠'}。`,
      steps: ['大約：', `${r10(p)} × ${n} = ${r10(p) * n}`, '仔細算：', `${p} × ${n} = ${tot}`], end: ok ? '夠。' : '不夠。',
    });
  },
]);

// ---------- 三下 ----------
const chainB = mk('3b-chain', '連乘與連除', [
  (rng) => {
    const box = rng.int(2, 6), bag = rng.int(2, 8), per = rng.int(3, 9), ans = box * bag * per;
    return q({
      text: `${pup(rng)}買了 ${box} 箱餅乾，每箱有 ${bag} 包，每包有 ${per} 片。一共有幾片？`,
      ...N(rng, ans, [box * bag + per, box + bag + per, ans + per], ' 片', 9999, 1),
      hint: '先算一共有幾包，再算有幾片。',
      explain: `${box} × ${bag} = ${box * bag} 包，${box * bag} × ${per} = ${ans} 片。`,
      steps: ['先算包數：', `${box} × ${bag} = ${box * bag}`, '再算片數：', `${box * bag} × ${per} = ${ans}`], end: `${ans} 片。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 5), b = rng.int(2, 6), per = rng.int(2, 9), tot = a * b * per;
    return q({
      text: `${tot} 顆糖果平分給 ${a} 個班，每班再平分給 ${b} 組。每組分到幾顆？`,
      ...N(rng, per, [tot / a, per + 1, a * b], ' 顆', 999, 1),
      hint: '先算每班幾顆，再算每組幾顆。',
      explain: `${tot} ÷ ${a} = ${tot / a}，${tot / a} ÷ ${b} = ${per} 顆。`,
      steps: ['每班：', `${tot} ÷ ${a} = ${tot / a}`, '每組：', `${tot / a} ÷ ${b} = ${per}`], end: `${per} 顆。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 9), b = rng.int(2, 9), c = rng.int(2, 9);
    return q({
      text: `${a} × ${b} × ${c} = ？`,
      ...N(rng, a * b * c, [a * b + c, a + b * c, a * b * c + a], '', 999, 1),
      hint: '從左邊開始，兩個兩個乘。',
      explain: `${a} × ${b} = ${a * b}，${a * b} × ${c} = ${a * b * c}。`,
      steps: ['先算：', `${a} × ${b} = ${a * b}`, '再乘：', `${a * b} × ${c} = ${a * b * c}`], end: `${a * b * c}。`,
    });
  },
]);

const mulRuleB = mk('3b-mulrule', '乘法的交換律與結合律', [
  (rng) => {
    const a = rng.int(12, 98), b = rng.int(3, 9);
    return q({
      text: `已經知道 ${b} × ${a} = ${a * b}，那 ${a} × ${b} = ？`,
      ...N(rng, a * b, [a * b + b, a + b, a * b - a], '', 9999, 1),
      hint: '兩個數交換位置相乘，答案會改變嗎？',
      explain: `乘法交換位置，答案不變：${a * b}。`,
      steps: ['交換位置：', `${a} × ${b} = ${b} × ${a}`, '答案：', `${a * b}`], end: `${a * b}。`,
    });
  },
  (rng) => {
    const [x, y] = rng.pick([[2, 5], [4, 25], [5, 20], [25, 4], [2, 50]]), z = rng.int(3, 19), ans = x * y * z;
    return q({
      text: `用簡單的方法算 ${x} × ${z} × ${y} = ？`,
      ...N(rng, ans, [ans + x * y, x * z + y, ans - z], '', 99999, 1),
      hint: `${x} × ${y} = ${x * y}，先算這兩個比較快。`,
      explain: `${x} × ${y} = ${x * y}，${x * y} × ${z} = ${ans}。`,
      steps: ['先湊整十整百：', `${x} × ${y} = ${x * y}`, '再乘：', `${x * y} × ${z} = ${ans}`], end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 9), b = rng.int(2, 9), c = rng.int(2, 9);
    return q({
      text: `下面哪一個和 ${a} × ${b} × ${c} 的答案一樣？`,
      ...T(rng, `${a} × (${b} × ${c})`, [`${a} × ${b} + ${c}`, `${a} + ${b} × ${c}`, `(${a} + ${b}) × ${c}`]),
      hint: '三個數相乘，先算哪兩個都可以。',
      explain: `${a} × ${b} × ${c} = ${a * b * c}；${a} × (${b} × ${c}) = ${a} × ${b * c} = ${a * b * c}。`,
      steps: ['先乘前面：', `${a * b} × ${c} = ${a * b * c}`, '先乘後面：', `${a} × ${b * c} = ${a * b * c}`], end: '一樣。',
    });
  },
]);

const invB = mk('3b-muldiv', '乘除互逆與驗算', [
  (rng) => {
    const b = rng.int(3, 9), x = rng.int(12, 99), c = b * x;
    return q({
      text: `□ × ${b} = ${c}，□ 是多少？`,
      ...N(rng, x, [c - b, x + 1, c * b > 9999 ? x - 1 : c * b], '', 99999, 1),
      hint: `□ = ${c} ÷ ${b}`,
      explain: `乘法和除法是相反的：□ = ${c} ÷ ${b} = ${x}。`,
      steps: ['用除法找：', `${c} ÷ ${b} = ${x}`, '驗算：', `${x} × ${b} = ${c}`], end: `□ = ${x}。`,
    });
  },
  (rng) => {
    const d = rng.int(3, 9), qq = rng.int(12, 99), r = rng.int(1, d - 1), n = d * qq + r;
    return q({
      text: `${pup(rng)}算出 ${n} ÷ ${d} = ${qq} … ${r}。用哪一個算式驗算？`,
      ...T(rng, `${d} × ${qq} + ${r} = ${n}`, [`${d} × ${qq} = ${d * qq}`, `${d} × ${qq} − ${r} = ${d * qq - r}`, `${n} × ${d} + ${r} = ${n * d + r}`]),
      hint: '除數 × 商 + 餘數 = 被除數。',
      explain: `${d} × ${qq} + ${r} = ${d * qq} + ${r} = ${n}，等於被除數，算對了。`,
      steps: ['除數 × 商：', `${d} × ${qq} = ${d * qq}`, '加餘數：', `${d * qq} + ${r} = ${n}`], end: '驗算正確。',
    });
  },
  (rng) => {
    const x = rng.int(3, 9), b = rng.int(12, 60), c = b * x;
    return q({
      text: `${c} ÷ □ = ${b}，□ 是多少？`,
      ...N(rng, x, [c - b, x + 1, b], '', 9999, 1),
      hint: `除數 = 被除數 ÷ 商：□ = ${c} ÷ ${b}`,
      explain: `□ = ${c} ÷ ${b} = ${x}。驗算：${c} ÷ ${x} = ${b}。`,
      steps: ['找除數：', `${c} ÷ ${b} = ${x}`, '驗算：', `${c} ÷ ${x} = ${b}`], end: `□ = ${x}。`,
    });
  },
]);

export default { a: [perimA, nlineA, estA], b: [chainB, mulRuleB, invB] };
