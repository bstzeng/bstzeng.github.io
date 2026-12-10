// 五年級：課綱補充題型
import { mk, N, T, q, pup, range } from './xkit.js';
import { fvl, fracChoices, gcd } from '../shared5.js';

const sector = (deg) => {
  const r = 60, a = (deg * Math.PI) / 180, x = 70 + r * Math.sin(a), y = 70 - r * Math.cos(a);
  return `<svg class="xsvg" viewBox="0 0 140 140" width="140"><circle cx="70" cy="70" r="${r}" fill="#fff" stroke="#90a4ae" stroke-width="2"/><path d="M70 70L70 10A${r} ${r} 0 ${deg > 180 ? 1 : 0} 1 ${x} ${y}Z" fill="#ffb74d" stroke="#e65100" stroke-width="2"/></svg>`;
};

// ---------- 五上 ----------
const sectorA = mk('5a-sector', '扇形與圓心角', [
  (rng) => {
    const [deg, f] = rng.pick([[90, '4 分之 1'], [180, '2 分之 1'], [120, '3 分之 1'], [60, '6 分之 1'], [45, '8 分之 1'], [270, '4 分之 3']]);
    return q({
      text: `一個扇形的圓心角是 ${deg} 度，它是整個圓的幾分之幾？`,
      visual: sector(deg),
      ...T(rng, f, ['4 分之 1', '2 分之 1', '3 分之 1', '6 分之 1', '8 分之 1', '4 分之 3', '5 分之 1']),
      hint: '一整圈是 360 度。',
      explain: `${deg} ÷ 360 = ${f.replace(' 分之 ', '分之')}，所以是圓的 ${f}。`,
      fig: sector(deg),
      steps: ['一整圈：', '360 度', '占了：', `${deg} ÷ 360 → ${f}`], end: `${f}。`,
    });
  },
  (rng) => {
    const n = rng.pick([3, 4, 5, 6, 8, 9, 10, 12]), ans = 360 / n;
    return q({
      text: `把一個圓平分成 ${n} 個一樣大的扇形，每個扇形的圓心角是幾度？`,
      ...N(rng, ans, [180 / n === Math.floor(180 / n) ? 180 / n : ans + 10, ans + 5, 100 / n === Math.floor(100 / n) ? 100 / n : ans - 5], ' 度', 360, 1),
      hint: '一整圈是 360 度，平分成幾份？',
      explain: `360 ÷ ${n} = ${ans} 度。`,
      steps: ['平分：', `360 ÷ ${n} = ${ans}`], end: `${ans} 度。`,
    });
  },
  (rng) => {
    const k = rng.pick([1, 2, 3, 5, 7]), m = rng.pick([12]), deg = (360 * k) / m;
    return q({
      text: `時鐘的分針從 12 走到 ${k}，掃過的扇形圓心角是幾度？`,
      ...N(rng, deg, [k * 5, deg + 30, k * 60].filter((x) => x !== deg), ' 度', 720, 1),
      hint: '鐘面一圈 360 度，平分成 12 大格，每格 30 度。',
      explain: `${k} 大格 × 30 = ${deg} 度。`,
      steps: ['每大格：', '360 ÷ 12 = 30 度', `${k} 大格：`, `${k} × 30 = ${deg}`], end: `${deg} 度。`,
    });
  },
]);

const timeMulA = mk('5a-timemul', '時間的乘除', [
  (rng) => {
    const m = rng.int(15, 50), n = rng.int(3, 8), t = m * n, h = Math.floor(t / 60), mm = t % 60, ans = mm ? `${h} 小時 ${mm} 分` : `${h} 小時`;
    if (!h) return timeMulA.gen(rng);
    return q({
      text: `${pup(rng)}每天練琴 ${m} 分鐘，${n} 天一共練了幾小時幾分？`,
      ...T(rng, ans, [`${h + 1} 小時 ${mm} 分`, `${Math.floor(t / 100)} 小時 ${t % 100} 分`, `${h} 小時 ${(mm + 10) % 60} 分`, `${t} 小時`]),
      hint: '先算一共幾分鐘，再換成小時：60 分 = 1 小時。',
      explain: `${m} × ${n} = ${t} 分 = ${ans}。`,
      steps: ['總分鐘：', `${m} × ${n} = ${t}`, '換算：', `${t} 分 = ${ans}`], end: `${ans}。`,
    });
  },
  (rng) => {
    const h = rng.int(1, 3), m = rng.int(1, 5) * 10, n = rng.int(2, 6), tot = (h * 60 + m) * n, H = Math.floor(tot / 60), M = tot % 60, ans = M ? `${H} 小時 ${M} 分` : `${H} 小時`;
    return q({
      text: `做一個模型要 ${h} 小時 ${m} 分，做 ${n} 個要多久？`,
      ...T(rng, ans, [`${h * n} 小時 ${m * n} 分`, `${H + 1} 小時 ${M} 分`, `${H > 1 ? H - 1 : H + 2} 小時 ${M} 分`, `${H} 小時 ${M >= 30 ? M - 20 : M + 20} 分`]),
      hint: '小時和分分開乘，分滿 60 要進位成 1 小時。',
      explain: `${h} 小時 × ${n} = ${h * n} 小時，${m} 分 × ${n} = ${m * n} 分 = ${Math.floor((m * n) / 60)} 小時 ${(m * n) % 60} 分，合起來 ${ans}。`,
      steps: ['小時：', `${h} × ${n} = ${h * n}`, '分：', `${m} × ${n} = ${m * n}`, '進位：', ans], end: `${ans}。`,
    });
  },
  (rng) => {
    const n = rng.pick([2, 3, 4, 5, 6]), per = rng.int(10, 40), tot = per * n, H = Math.floor(tot / 60), M = tot % 60;
    if (!H) return timeMulA.gen(rng);
    return q({
      text: `${n} 個人輪流守門，一共要守 ${H} 小時${M ? ` ${M} 分` : ''}，每人守一樣久。每人守幾分鐘？`,
      ...N(rng, per, [Math.round((H * 100 + M) / n), per + 5, tot], ' 分鐘', 999, 1),
      hint: '先把時間全部換成分鐘，再平分。',
      explain: `${H} 小時${M ? ` ${M} 分` : ''} = ${tot} 分，${tot} ÷ ${n} = ${per} 分鐘。`,
      steps: ['換成分鐘：', `${H} × 60${M ? ` + ${M}` : ''} = ${tot}`, '平分：', `${tot} ÷ ${n} = ${per}`], end: `${per} 分鐘。`,
    });
  },
]);

const threeA = mk('5a-three', '三步驟的四則運算', [
  (rng) => {
    const a = rng.int(2, 9), b = rng.int(10, 60), c = rng.int(2, 6), d = rng.int(10, 90), cost = a * b + c * d, pay = Math.ceil((cost + 1) / 100) * 100 + 100, ans = pay - cost;
    return q({
      text: `${pup(rng)}買了 ${a} 本 ${b} 元的筆記本和 ${c} 盒 ${d} 元的彩色筆，付了 ${pay} 元。應找回多少元？`,
      ...N(rng, ans, [cost, pay - a * b, pay - c * d], ' 元', 9999, 1),
      hint: '先算兩樣東西各多少錢，加起來，再用付的錢減掉。',
      explain: `${pay} − (${a} × ${b} + ${c} × ${d}) = ${pay} − ${cost} = ${ans} 元。`,
      steps: ['筆記本：', `${a} × ${b} = ${a * b}`, '彩色筆：', `${c} × ${d} = ${c * d}`, '找錢：', `${pay} − ${cost} = ${ans}`], end: `找回 ${ans} 元。`,
    });
  },
  (rng) => {
    const a = rng.int(20, 90), b = rng.int(2, 9), c = rng.int(2, 9), d = rng.int(1, 20), ans = a + b * c - d;
    return q({
      text: `${a} + ${b} × ${c} − ${d} = ？`,
      ...N(rng, ans, [(a + b) * c - d, a + b * (c - d) > 0 ? a + b * (c - d) : ans + 10, ans + d * 2].filter((x) => x !== ans && x > 0), '', 9999, 1),
      hint: '先乘除，後加減；加減從左算到右。',
      explain: `先算 ${b} × ${c} = ${b * c}，再 ${a} + ${b * c} − ${d} = ${ans}。`,
      steps: ['先乘：', `${b} × ${c} = ${b * c}`, '再加減：', `${a} + ${b * c} − ${d} = ${ans}`], end: `${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(2, 9), b = rng.int(2, 9), c = rng.int(2, 6), tot = a * b * c * rng.int(2, 5), ans = tot / (a * b) - c;
    if (ans <= 0) return threeA.gen(rng);
    return q({
      text: `(${tot} ÷ ${a} ÷ ${b}) − ${c} = ？`,
      ...N(rng, ans, [tot / a - c, tot / (a * b) + c, ans + 1], '', 9999, 1),
      hint: '括號裡先算，連除從左到右。',
      explain: `${tot} ÷ ${a} = ${tot / a}，÷ ${b} = ${tot / a / b}，− ${c} = ${ans}。`,
      steps: ['括號裡：', `${tot} ÷ ${a} ÷ ${b} = ${tot / a / b}`, '再減：', `${tot / a / b} − ${c} = ${ans}`], end: `${ans}。`,
    });
  },
]);

// ---------- 五下 ----------
const divFracB = mk('5b-divfrac', '整數相除與分數', [
  (rng) => {
    let a, b; do { a = rng.int(1, 9); b = rng.int(2, 9); } while (gcd(a, b) !== 1);
    const fc = fracChoices(rng, [a, b], [[b, a], [a, b + 1], [a + 1, b]]);
    return { ...q({
      text: `${a} ÷ ${b} 的商用分數表示是多少？`, choices: fc.choices, answer: fc.answer,
      hint: '被除數當分子，除數當分母。',
      explain: `${a} ÷ ${b} = ${fvl(a, b)}。`,
      steps: ['被除數 ÷ 除數：', `${a} ÷ ${b} = ${fvl(a, b)}`], end: `${fvl(a, b)}。`,
    }) };
  },
  (rng) => {
    let a, b; do { a = rng.int(2, 9); b = rng.int(3, 8); } while (gcd(a, b) !== 1 || a === b);
    const fc = fracChoices(rng, [a, b], [[b, a], [1, b], [a, a + b]]);
    return q({
      text: `${a} 個披薩平分給 ${b} 個人，每人分到幾個披薩？`, choices: fc.choices, answer: fc.answer,
      hint: `${a} ÷ ${b}，用分數表示。`,
      explain: `${a} ÷ ${b} = ${fvl(a, b)} 個。`,
      steps: ['平分：', `${a} ÷ ${b} = ${fvl(a, b)}`], end: `${fvl(a, b)} 個。`,
    });
  },
  (rng) => {
    let a, b; do { a = rng.int(2, 9); b = rng.int(2, 9); } while (gcd(a, b) !== 1);
    const fc = fracChoices(rng, [b, a], [[a, b], [b, a + b], [1, a]]);
    return q({
      text: `${b} 公升的果汁倒進 ${a} 個一樣的杯子，剛好倒完。每杯幾公升？`, choices: fc.choices, answer: fc.answer,
      hint: '總量 ÷ 杯數。',
      explain: `${b} ÷ ${a} = ${fvl(b, a)} 公升。`,
      steps: ['總量 ÷ 杯數：', `${b} ÷ ${a} = ${fvl(b, a)}`], end: `${fvl(b, a)} 公升。`,
    });
  },
]);

const tonB = mk('5b-ton', '公噸', [
  (rng) => {
    const t = rng.int(1, 9), kg = rng.int(1, 999), ans = t * 1000 + kg;
    return q({
      text: `${t} 公噸 ${kg} 公斤 = 幾公斤？`,
      ...N(rng, ans, [t * 100 + kg, t + kg, t * 1000 + kg * 10].filter((x) => x !== ans), ' 公斤', 99999, 1),
      hint: '1 公噸 = 1000 公斤。',
      explain: `${t} 公噸 = ${t * 1000} 公斤，加 ${kg} = ${ans} 公斤。`,
      steps: ['換算：', `${t} 公噸 = ${t * 1000} 公斤`, '加起來：', `${ans}`], end: `${ans} 公斤。`,
    });
  },
  (rng) => {
    const cap = rng.int(2, 8), per = rng.pick([20, 25, 40, 50]), ans = (cap * 1000) / per;
    return q({
      text: `${pup(rng)}的卡車最多可以載 ${cap} 公噸。一袋水泥 ${per} 公斤，最多可以載幾袋？`,
      ...N(rng, ans, [cap * per, (cap * 100) / per, ans + per].filter((x) => Number.isInteger(x) && x !== ans), ' 袋', 99999, 1),
      hint: `先把 ${cap} 公噸換成公斤。`,
      explain: `${cap} 公噸 = ${cap * 1000} 公斤，${cap * 1000} ÷ ${per} = ${ans} 袋。`,
      steps: ['換成公斤：', `${cap * 1000}`, '幾袋：', `${cap * 1000} ÷ ${per} = ${ans}`], end: `${ans} 袋。`,
    });
  },
  (rng) => {
    const things = [['一頭大象', '公噸'], ['一顆蘋果', '公克'], ['一袋米', '公斤'], ['一輛卡車', '公噸'], ['一枝鉛筆', '公克'], ['一個小朋友', '公斤']];
    const [t, u] = rng.pick(things);
    return q({
      text: `「${t}」的重量用哪一個單位最適合？`,
      ...T(rng, u, ['公克', '公斤', '公噸', '毫公升']),
      hint: '公克 < 公斤 < 公噸，想一想它大約有多重。',
      explain: `${t}最適合用「${u}」。`,
      steps: ['重量單位：', '公克 < 公斤 < 公噸', '最適合：', u], end: `${u}。`,
    });
  },
]);

const netB = mk('5b-net', '展開圖與面的關係', [
  (rng) => {
    return q({
      text: '把一個正方體紙盒沿著邊剪開攤平，展開圖是由什麼組成的？',
      ...T(rng, '6 個一樣大的正方形', ['4 個正方形', '6 個長方形和三角形', '8 個正方形', '2 個圓形和 1 個長方形']),
      hint: '正方體有幾個面？每個面是什麼形狀？',
      explain: '正方體有 6 個面，每個面都是一樣大的正方形。',
      steps: ['正方體：', '6 個面', '每個面：', '一樣大的正方形'], end: '6 個一樣大的正方形。',
    });
  },
  (rng) => {
    const [ask, ans, ws] = rng.pick([
      ['和「上面」互相平行的面是哪一面？', '下面', ['前面', '左面', '右面']],
      ['和「前面」互相平行的面是哪一面？', '後面', ['上面', '左面', '下面']],
      ['和「左面」互相平行的面是哪一面？', '右面', ['前面', '上面', '後面']],
    ]);
    return q({
      text: `一個正方體紙盒，${ask}`,
      ...T(rng, ans, ws),
      hint: '相對的兩個面不會碰在一起，它們互相平行。',
      explain: `${ask.slice(2, 6)}和${ans}是相對的面，互相平行。`,
      steps: ['相對的面：', '上↔下、前↔後、左↔右', '所以：', ans], end: `${ans}。`,
    });
  },
  (rng) => {
    const k = rng.pick(['上面', '前面', '右面']);
    return q({
      text: `正方體的「${k}」和幾個面互相垂直？`,
      ...N(rng, 4, [1, 5, 6], ' 個', 10, 1),
      hint: '和它相鄰（有共用邊）的面都和它垂直。',
      explain: '每個面都和 4 個相鄰的面垂直，和 1 個相對的面平行。',
      steps: ['相鄰的面：', '4 個 → 垂直', '相對的面：', '1 個 → 平行'], end: '4 個。',
    });
  },
]);

const roundB = mk('5b-round', '圓柱、圓錐與球', [
  (rng) => {
    const [sh, ans, ws] = rng.pick([
      ['圓柱', '2 個', ['1 個', '0 個', '3 個']],
      ['圓錐', '1 個', ['2 個', '0 個', '3 個']],
      ['球', '0 個', ['1 個', '2 個', '6 個']],
    ]);
    return q({
      text: `${sh}有幾個圓形的「底面」？`,
      ...T(rng, ans, ws),
      hint: '想一想：罐頭、甜筒、球。',
      explain: `${sh}有 ${ans}底面。`.replace('有 0 個底面', '沒有底面，是一個曲面'),
      steps: ['圓柱：', '2 個圓形底面', '圓錐：', '1 個底面', '球：', '沒有底面'], end: `${ans}。`,
    });
  },
  (rng) => {
    const [t, ans] = rng.pick([['飲料罐', '圓柱'], ['甜筒', '圓錐'], ['籃球', '球'], ['生日帽', '圓錐'], ['水管的一段', '圓柱'], ['彈珠', '球']]);
    return q({
      text: `「${t}」最像哪一種形體？`,
      ...T(rng, ans, ['圓柱', '圓錐', '球', '角柱']),
      hint: '看看它有沒有平平的底面，有幾個？',
      explain: `${t}最像${ans}。`,
      steps: ['看底面：', '圓柱 2 個、圓錐 1 個、球沒有', '所以：', ans], end: `${ans}。`,
    });
  },
  (rng) => {
    const ans = '圓柱';
    return q({
      text: '把一張長方形的紙捲起來（兩邊剛好接在一起），再在上下各蓋一個圓，會做出什麼形體？',
      ...T(rng, ans, ['圓錐', '球', '三角柱']),
      hint: '長方形捲起來是側面，上下兩個圓是底面。',
      explain: '側面是長方形捲成的曲面，上下兩個圓形底面：圓柱。',
      steps: ['側面：', '長方形捲起來', '底面：', '2 個圓 → 圓柱'], end: '圓柱。',
    });
  },
]);

export default { a: [sectorA, timeMulA, threeA], b: [divFracB, tonB, netB, roundB] };
