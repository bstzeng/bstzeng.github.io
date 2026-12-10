// 四年級：課綱補充題型
import { mk, N, T, q, pup, range } from './xkit.js';

const BIG = ['', '萬', '億', '兆'];
const cn = (n) => { // 1234 5678 0000 → 1234億5678萬
  const s = String(n), parts = [];
  for (let i = s.length, k = 0; i > 0; i -= 4, k++) { const p = +s.slice(Math.max(0, i - 4), i); if (p) parts.unshift(`${p}${BIG[k]}`); }
  return parts.join('');
};

// ---------- 四上 ----------
const bigA = mk('4a-big', '億和兆', [
  (rng) => {
    const k = rng.int(1, 2), a = rng.int(1, 9999), b = rng.int(0, 9999), n = BigInt(a) * 10n ** BigInt(4 * (k + 1)) + BigInt(b) * 10n ** BigInt(4 * k);
    const s = n.toString(), ans = s.length;
    return q({
      text: `「${cn(n)}」寫成數字，一共是幾位數？`,
      ...N(rng, ans, [ans + 1, ans - 1, ans + 4], ' 位數', 20, 1),
      hint: '一億是 1 後面 8 個 0，一兆是 1 後面 12 個 0。',
      explain: `${cn(n)} 寫成 ${s}，一共 ${ans} 位數。`,
      steps: ['寫成數字：', s, '數一數：', `${ans} 位數`], end: `${ans} 位數。`,
    });
  },
  (rng) => {
    const [from, to, ans] = rng.pick([['1 億', '1000 萬', 10], ['1 兆', '1 億', 10000], ['1 億', '1 萬', 10000], ['1 兆', '1000 億', 10], ['10 億', '1 億', 10]]);
    return q({
      text: `${from}是幾個${to}？`,
      ...N(rng, ans, ans === 10 ? [100, 1000, 10000] : [10, 100, 1000], ' 個', 100000, 1),
      hint: '每 4 位一節：個、萬、億、兆，每一節差 10000 倍。',
      explain: `${from} = ${ans} 個${to}。`,
      steps: ['萬 → 億 → 兆：', '每一節差 10000 倍', '所以：', `${from} = ${ans} 個${to}`], end: `${ans} 個。`,
    });
  },
  (rng) => {
    const a = rng.int(1001, 9999), b = rng.int(1001, 9999), unit = rng.pick(['億', '萬']), ans = a + b;
    return q({
      text: `${a}${unit} + ${b}${unit} = ？`,
      ...T(rng, `${ans}${unit}`, [`${ans}${unit === '億' ? '萬' : '億'}`, `${ans + 1000}${unit}`, `${Math.abs(a - b)}${unit}`, `${ans - 1}${unit}`]),
      hint: `把「${unit}」當成單位，直接把前面的數相加。`,
      explain: `${a} + ${b} = ${ans}，所以是 ${ans}${unit}。`,
      steps: [`以「${unit}」為單位：`, `${a} + ${b} = ${ans}`], end: `${ans}${unit}。`,
    });
  },
]);

const kmA = mk('4a-km', '公里', [
  (rng) => {
    const k = rng.int(1, 9), m = rng.int(1, 999), ans = k * 1000 + m;
    return q({
      text: `${k} 公里 ${m} 公尺 = 幾公尺？`,
      ...N(rng, ans, [k * 100 + m, k + m, k * 1000 + m * 10].filter((x) => x !== ans), ' 公尺', 99999, 1),
      hint: '1 公里 = 1000 公尺。',
      explain: `${k} 公里 = ${k * 1000} 公尺，再加 ${m} 公尺 = ${ans} 公尺。`,
      steps: ['換成公尺：', `${k} 公里 = ${k * 1000} 公尺`, '加起來：', `${k * 1000} + ${m} = ${ans}`], end: `${ans} 公尺。`,
    });
  },
  (rng) => {
    const a = rng.int(1200, 4800), b = rng.int(1200, 4800), t = a + b, k = Math.floor(t / 1000), m = t % 1000, ans = `${k} 公里 ${m} 公尺`;
    if (!m) return kmA.gen(rng);
    return q({
      text: `${pup(rng)}從家走到公園 ${a} 公尺，再從公園走到海邊 ${b} 公尺。一共走了幾公里幾公尺？`,
      ...T(rng, ans, [`${k + 1} 公里 ${m} 公尺`, `${k} 公里 ${m + 100} 公尺`, `${Math.floor(t / 100)} 公里 ${t % 100} 公尺`, `${k - 1 || k + 2} 公里 ${m} 公尺`]),
      hint: '先加起來，再換成公里和公尺。',
      explain: `${a} + ${b} = ${t} 公尺 = ${ans}。`,
      steps: ['加起來：', `${a} + ${b} = ${t} 公尺`, '換算：', ans], end: `${ans}。`,
    });
  },
  (rng) => {
    const things = [['一枝鉛筆的長度', '公分'], ['教室門的高度', '公尺'], ['台北到高雄的距離', '公里'], ['一隻螞蟻的長度', '毫米'], ['學校操場一圈', '公尺'], ['開車一小時大約走的距離', '公里']];
    const [t, u] = rng.pick(things);
    return q({
      text: `「${t}」用哪一個長度單位最適合？`,
      ...T(rng, u, ['毫米', '公分', '公尺', '公里']),
      hint: '想一想它有多長：很短用毫米、公分，很長用公尺、公里。',
      explain: `${t}最適合用「${u}」。`,
      steps: ['長度由小到大：', '毫米 < 公分 < 公尺 < 公里', '最適合：', u], end: `${u}。`,
    });
  },
]);

const distA = mk('4a-dist', '運算規律（分配律）', [
  (rng) => {
    const a = rng.int(11, 99), b = rng.int(2, 9), c = rng.int(2, 9), ans = a * (b + c);
    return q({
      text: `${a} × ${b} + ${a} × ${c} 可以怎麼簡單算？`,
      ...T(rng, `${a} × (${b} + ${c}) = ${ans}`, [`${a} × ${b} × ${c} = ${a * b * c}`, `${a} + ${b} + ${c} = ${a + b + c}`, `(${a} + ${b}) × ${c} = ${(a + b) * c}`]),
      hint: `${b} 個 ${a} 加 ${c} 個 ${a}，一共幾個 ${a}？`,
      explain: `${b} 個 ${a} 加 ${c} 個 ${a} 是 ${b + c} 個 ${a}：${a} × ${b + c} = ${ans}。`,
      steps: ['合起來：', `${a} × (${b} + ${c})`, '算一算：', `${a} × ${b + c} = ${ans}`], end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 9), n = rng.pick([99, 101, 98, 102, 999, 1001]), ans = a * n, base = Math.round(n / 100) * 100, d = n - base;
    return q({
      text: `用簡單的方法算：${a} × ${n} = ？`,
      ...N(rng, ans, [a * base, ans + a, ans - a * 2].filter((x) => x !== ans), '', 99999, 1),
      hint: `${n} = ${base} ${d > 0 ? '+' : '−'} ${Math.abs(d)}。`,
      explain: `${a} × ${n} = ${a} × ${base} ${d > 0 ? '+' : '−'} ${a} × ${Math.abs(d)} = ${a * base} ${d > 0 ? '+' : '−'} ${a * Math.abs(d)} = ${ans}。`,
      steps: ['拆開：', `${n} = ${base} ${d > 0 ? '+' : '−'} ${Math.abs(d)}`, '分配：', `${a * base} ${d > 0 ? '+' : '−'} ${a * Math.abs(d)} = ${ans}`], end: `${ans}。`,
    });
  },
  (rng) => {
    const p = rng.int(15, 45), k = rng.int(3, 9), m = rng.int(2, 6), ans = p * (k + m);
    return q({
      text: `一張票 ${p} 元。大人買了 ${k} 張，小孩買了 ${m} 張。一共要付多少元？（試試用一個算式算）`,
      ...N(rng, ans, [p * k + m, p + k + m, p * k * m], ' 元', 99999, 1),
      hint: '一共買了幾張？',
      explain: `${p} × ${k} + ${p} × ${m} = ${p} × (${k} + ${m}) = ${p} × ${k + m} = ${ans} 元。`,
      steps: ['一共幾張：', `${k} + ${m} = ${k + m}`, '總價：', `${p} × ${k + m} = ${ans}`], end: `${ans} 元。`,
    });
  },
]);

// ---------- 四下 ----------
const triFig = (lab) => `<svg class="xsvg" viewBox="0 0 300 120" width="300"><path d="M20 100L120 100L50 20Z" fill="#c5e1a5" stroke="#33691e" stroke-width="3"/><path d="M280 100L180 100L250 20Z" fill="#ffe082" stroke="#ff8f00" stroke-width="3"/>${lab}</svg>`;
const congB = mk('4b-cong', '全等圖形', [
  (rng) => {
    const a = rng.int(4, 12), b = rng.int(4, 12);
    return q({
      text: `左邊和右邊兩個三角形全等（翻過來疊在一起剛好一樣）。左邊三角形的底邊是 ${a} 公分，右邊三角形和它對應的底邊是幾公分？`,
      visual: triFig(`<text x="70" y="118" text-anchor="middle" font-size="14" font-weight="900">${a} 公分</text><text x="230" y="118" text-anchor="middle" font-size="14" font-weight="900">？</text>`),
      ...N(rng, a, [b === a ? a + 2 : b, a * 2, a + 1], ' 公分', 99, 1),
      hint: '全等圖形的對應邊一樣長。',
      explain: `全等圖形的對應邊相等，所以也是 ${a} 公分。`,
      steps: ['全等：', '對應邊一樣長', '所以：', `${a} 公分`], end: `${a} 公分。`,
    });
  },
  (rng) => {
    const x = rng.int(30, 80), y = rng.int(30, 90 - Math.floor(x / 3)), z = 180 - x - y;
    return q({
      text: `兩個三角形全等。第一個三角形的三個角是 ${x} 度、${y} 度、${z} 度。第二個三角形中，和 ${y} 度那個角對應的角是幾度？`,
      ...N(rng, y, [x, z, 180 - y], ' 度', 180, 1),
      hint: '全等圖形的對應角一樣大。',
      explain: `對應角相等，所以是 ${y} 度。`,
      steps: ['全等：', '對應角一樣大', '所以：', `${y} 度`], end: `${y} 度。`,
    });
  },
  (rng) => {
    const ans = rng.pick(['大小和形狀都一樣', '可以完全疊合']);
    return q({
      text: '兩個圖形「全等」是什麼意思？',
      ...T(rng, ans, ['形狀一樣就好，大小可以不同', '面積一樣就是全等', '顏色一樣', '周長一樣就是全等']),
      hint: '想像把一個圖形剪下來，放到另一個上面。',
      explain: '全等圖形經過移動、旋轉或翻轉後，可以完全疊在一起：大小和形狀都一樣。',
      steps: ['全等：', '可以完全疊合', '所以：', '大小、形狀都一樣'], end: `${ans}。`,
    });
  },
]);

const m2B = mk('4b-m2', '平方公尺', [
  (rng) => {
    const k = rng.int(2, 9), ans = k * 10000;
    return q({
      text: `${k} 平方公尺 = 幾平方公分？`,
      ...N(rng, ans, [k * 100, k * 1000, k * 100000], ' 平方公分', 9999999, 1),
      hint: '1 平方公尺是邊長 100 公分的正方形：100 × 100。',
      explain: `1 平方公尺 = 100 × 100 = 10000 平方公分，${k} 平方公尺 = ${ans} 平方公分。`,
      steps: ['1 平方公尺：', '100 × 100 = 10000 平方公分', `${k} 平方公尺：`, `${ans} 平方公分`], end: `${ans} 平方公分。`,
    });
  },
  (rng) => {
    const w = rng.int(3, 12), h = rng.int(3, 9), ans = w * h;
    return q({
      text: `${pup(rng)}家的客廳是長 ${w} 公尺、寬 ${h} 公尺的長方形。客廳的面積是幾平方公尺？`,
      ...N(rng, ans, [2 * (w + h), w + h, ans + w], ' 平方公尺', 9999, 1),
      hint: '長方形面積 = 長 × 寬。',
      explain: `${w} × ${h} = ${ans} 平方公尺。`,
      steps: ['長 × 寬：', `${w} × ${h} = ${ans}`], end: `${ans} 平方公尺。`,
    });
  },
  (rng) => {
    const things = [['一張郵票', '平方公分'], ['教室的地板', '平方公尺'], ['一本課本的封面', '平方公分'], ['學校的操場', '平方公尺'], ['一張書桌的桌面', '平方公分']];
    const [t, u] = rng.pick(things);
    return q({
      text: `量「${t}」的面積，用哪一個單位比較適合？`,
      ...T(rng, u, ['平方公分', '平方公尺', '公分', '公尺']),
      hint: '面積要用「平方」的單位；小東西用平方公分，大地方用平方公尺。',
      explain: `${t}用「${u}」比較適合。`,
      steps: ['面積單位：', '平方公分、平方公尺', '比較適合：', u], end: `${u}。`,
    });
  },
]);

const boxB = mk('4b-solid', '長方體與正方體', [
  (rng) => {
    const [what, ans, wr] = rng.pick([['面', 6, [8, 12, 4]], ['邊（稜）', 12, [6, 8, 10]], ['頂點', 8, [6, 12, 4]]]), sh = rng.pick(['長方體', '正方體']);
    return q({
      text: `一個${sh}有幾個${what}？`,
      ...N(rng, ans, wr, ' 個', 20, 1),
      hint: '拿一個盒子數一數：上下、前後、左右各有幾個面？',
      explain: `${sh}有 6 個面、12 條邊、8 個頂點，所以${what}有 ${ans} 個。`,
      steps: ['長方體、正方體：', '6 個面、12 條邊、8 個頂點'], end: `${ans} 個。`,
    });
  },
  (rng) => {
    const s = rng.int(2, 15), ans = 12 * s;
    return q({
      text: `用鐵絲做一個邊長 ${s} 公分的正方體框架，一共要幾公分的鐵絲？`,
      ...N(rng, ans, [6 * s, 8 * s, 4 * s], ' 公分', 9999, 1),
      hint: '正方體有 12 條一樣長的邊。',
      explain: `12 × ${s} = ${ans} 公分。`,
      steps: ['12 條邊：', `12 × ${s} = ${ans}`], end: `${ans} 公分。`,
    });
  },
  (rng) => {
    const l = rng.int(5, 15), w = rng.int(3, 9), h = rng.int(2, 8), ans = 4 * (l + w + h);
    return q({
      text: `一個長方體長 ${l} 公分、寬 ${w} 公分、高 ${h} 公分。它的 12 條邊加起來一共幾公分？`,
      ...N(rng, ans, [l + w + h, 2 * (l + w + h), l * w * h], ' 公分', 9999, 1),
      hint: '長、寬、高各有 4 條。',
      explain: `(${l} + ${w} + ${h}) × 4 = ${ans} 公分。`,
      steps: ['長、寬、高各 4 條：', `(${l} + ${w} + ${h}) × 4`, '算一算：', `${l + w + h} × 4 = ${ans}`], end: `${ans} 公分。`,
    });
  },
]);

export default { a: [bigA, kmA, distA], b: [congB, m2B, boxB] };
