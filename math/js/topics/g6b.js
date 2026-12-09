// 六年級下學期：10 種題型（應用題）
import { numChoices, nm, PUPS } from '../core.js';
import { animSteps } from '../shared2.js';
import { fmt, decChoices, textChoices, cuboid, pieChart, treeRow } from '../shared5.js';
import { tableHTML } from '../art3.js';

const r4 = (x) => Math.round(x * 10000) / 10000;

// ① 速率
const speedT = {
  id: '6b-speed',
  name: '速率',
  gen(rng) {
    const form = rng.pick(['v', 'd', 't', 'unit']);
    if (form === 'v') {
      const v = rng.int(30, 90), t = rng.int(2, 5);
      return {
        text: `阿奇開著警車去山上救援，${t} 小時一共開了 ${v * t} 公里。阿奇的警車平均時速是多少公里？`,
        visual: '',
        choices: numChoices(rng, v, [v * t * t, v * t, v + t, v - t], { min: 1, max: 9999, unit: ' 公里' }),
        answer: String(v),
        hint: '速率 = 距離 ÷ 時間。時速就是 1 小時走多少公里。',
        explain: `${v * t} ÷ ${t} = ${v}，時速 ${v} 公里。`,
        anim: (S) => animSteps(S, [
          { say: '速率 = 距離 ÷ 時間：', eq: `${v * t} ÷ ${t} = ${v}` },
        ], `時速 ${v} 公里。`),
      };
    }
    if (form === 'd') {
      const v = rng.int(150, 300), t = rng.int(2, 6);
      return {
        text: `天天的直升機時速 ${v} 公里。她從冒險灣飛到山上的營地，飛了 ${t} 小時。冒險灣到營地有幾公里？`,
        visual: '',
        choices: numChoices(rng, v * t, [v + t, v * (t + 1), v * t * 10, v * t - v], { min: 1, max: 99999, unit: ' 公里' }),
        answer: String(v * t),
        hint: '距離 = 速率 × 時間。',
        explain: `${v} × ${t} = ${v * t} 公里。`,
        anim: (S) => animSteps(S, [
          { say: `每小時 ${v} 公里，飛 ${t} 小時：`, eq: `${v} × ${t} = ${v * t}` },
        ], `有 ${v * t} 公里。`),
      };
    }
    if (form === 't') {
      const v = rng.pick([40, 50, 60, 80]), t = rng.int(2, 6) * 30;
      const d = (v * t) / 60;
      return {
        text: `萊德騎著四輪車，時速 ${v} 公里。他要去 ${d} 公里外的農場幫韓丁納市長抓小羊。萊德要騎幾分鐘才會到？`,
        visual: '',
        choices: numChoices(rng, t, [t / 60 === Math.floor(t / 60) ? t / 60 : t + 30, d * v, t + 30, t - 30], { min: 1, max: 9999, unit: ' 分鐘' }),
        answer: String(t),
        hint: '時間 = 距離 ÷ 速率，算出來是小時，再換成分鐘（1 小時 = 60 分鐘）。',
        explain: `${d} ÷ ${v} = ${fmt(d / v)} 小時 = ${t} 分鐘。`,
        anim: (S) => animSteps(S, [
          { say: '時間 = 距離 ÷ 速率：', eq: `${d} ÷ ${v} = ${fmt(d / v)} 小時` },
          { say: '換成分鐘：', eq: `${fmt(d / v)} × 60 = ${t}` },
        ], `要騎 ${t} 分鐘。`),
      };
    }
    const m = rng.int(2, 9) * 50;
    return {
      text: `毛毛跑步很快，分速 ${m} 公尺。萊德想知道毛毛的時速是幾公里。毛毛的時速是幾公里？`,
      visual: '',
      ...decChoices(rng, (m * 60) / 1000, [m * 60, m / 1000, m * 60 / 100, m / 60], ' 公里'),
      hint: '1 小時 = 60 分鐘，先乘 60 算出 1 小時跑幾公尺，再換成公里。',
      explain: `${m} × 60 = ${m * 60} 公尺 = ${fmt((m * 60) / 1000)} 公里。`,
      anim: (S) => animSteps(S, [
        { say: '1 小時有 60 分鐘：', eq: `${m} × 60 = ${m * 60} 公尺` },
        { say: '換成公里：', eq: `${m * 60} ÷ 1000 = ${fmt((m * 60) / 1000)}` },
      ], `時速 ${fmt((m * 60) / 1000)} 公里。`),
    };
  },
};

// ② 正比
const propT = {
  id: '6b-proportion',
  name: '正比',
  gen(rng) {
    const form = rng.pick(['table', 'which']);
    if (form === 'table') {
      const p = rng.int(3, 15) * 5;
      const xs = [1, 2, 3, 4];
      const k = rng.int(5, 12);
      return {
        text: `毛毛的消防車水管每分鐘噴出的水量都一樣，表格記錄了時間和噴水量。照這樣算，噴 ${k} 分鐘會噴出幾公升的水？`,
        visual: tableHTML(['時間（分鐘）', ...xs.map(String)], [['水量（公升）', ...xs.map((x) => String(p * x))]]),
        choices: numChoices(rng, p * k, [p * 4 + (k - 4), p + k, p * (k + 1), p * k - p], { min: 1, max: 99999, unit: ' 公升' }),
        answer: String(p * k),
        hint: '水量 ÷ 時間都一樣，這個數就是每分鐘的水量。水量和時間成正比。',
        explain: `每分鐘 ${p} 公升，${p} × ${k} = ${p * k} 公升。`,
        anim: (S) => animSteps(S, [
          { say: '水量 ÷ 時間都一樣：', eq: `${p * 2} ÷ 2 = ${p * 3} ÷ 3 = ${p}` },
          { say: `所以 水量 = ${p} × 時間：`, eq: `${p} × ${k} = ${p * k}` },
        ], `噴出 ${p * k} 公升。`),
      };
    }
    const price = rng.int(3, 9) * 5;
    const right = `買鉛筆的枝數和要付的錢（每枝 ${price} 元）`;
    return {
      text: '萊德在教大家什麼是「正比」：一個量變成 2 倍、3 倍，另一個量也跟著變成 2 倍、3 倍，而且兩個量的比值都一樣。下面哪一組，兩個量成正比？',
      visual: '',
      ...textChoices(rng, right, ['狗狗的年齡和身高', '正方形的邊長和面積', '一天裡，白天的時間和晚上的時間（合起來 24 小時）', '同一段路，速度和花的時間']),
      hint: '想想看：一個變成 2 倍時，另一個是不是剛好也變成 2 倍？',
      explain: `鉛筆每枝 ${price} 元，買 2 枝付 ${price * 2} 元、買 3 枝付 ${price * 3} 元，錢 ÷ 枝數都是 ${price}，所以成正比。`,
      anim: (S) => animSteps(S, [
        { say: '買 1 枝、2 枝、3 枝：', eq: `${price}、${price * 2}、${price * 3} 元` },
        { say: '錢 ÷ 枝數都一樣：', eq: `${price * 2} ÷ 2 = ${price * 3} ÷ 3 = ${price}` },
        { say: '正方形的邊長變 2 倍，面積卻變 4 倍，不成正比。', eq: '成正比 → 比值固定' },
      ]),
    };
  },
};

// ③ 柱體體積（含圓柱）
const prismVol = {
  id: '6b-prismvol',
  name: '柱體體積',
  gen(rng) {
    const form = rng.pick(['cyl', 'tri', 'base']);
    if (form === 'cyl') {
      const r = rng.int(1, 10), h = rng.int(3, 20);
      const V = r4(r * r * 3.14 * h);
      return {
        text: `毛毛的消防車上有一個圓柱形的水桶，底面半徑 ${r} 公寸、高 ${h} 公寸。這個水桶的容積是幾立方公寸？（圓周率用 3.14）`,
        visual: '',
        ...decChoices(rng, V, [r * 2 * 3.14 * h, r * r * 3.14, r * r * h, V * 2], ' 立方公寸'),
        hint: '柱體體積 = 底面積 × 高。圓柱的底面是圓形：半徑 × 半徑 × 3.14。',
        explain: `底面積 ${r} × ${r} × 3.14 = ${fmt(r * r * 3.14)}，× ${h} = ${fmt(V)} 立方公寸。`,
        anim: (S) => animSteps(S, [
          { say: '先算底面的圓面積：', eq: `${r} × ${r} × 3.14 = ${fmt(r * r * 3.14)}` },
          { say: '再乘高：', eq: `${fmt(r * r * 3.14)} × ${h} = ${fmt(V)}` },
        ], `容積是 ${fmt(V)} 立方公寸。`),
      };
    }
    if (form === 'tri') {
      let b, t, h;
      do { b = rng.int(3, 12); t = rng.int(3, 10); h = rng.int(5, 20); } while ((b * t) % 2);
      const base = (b * t) / 2, V = base * h;
      return {
        text: `小礫做了一個三角柱形狀的帳篷，底面是三角形，底 ${b} 公寸、高 ${t} 公寸；帳篷長 ${h} 公寸。帳篷裡面的空間是幾立方公寸？`,
        visual: '',
        choices: numChoices(rng, V, [b * t * h, base + h, b * t + h, V + base], { min: 1, max: 99999, unit: ' 立方公寸' }),
        answer: String(V),
        hint: '三角柱的體積 = 三角形底面積 × 柱的高（帳篷的長）。',
        explain: `${b} × ${t} ÷ 2 = ${base}，${base} × ${h} = ${V} 立方公寸。`,
        anim: (S) => animSteps(S, [
          { say: '底面三角形的面積：', eq: `${b} × ${t} ÷ 2 = ${base}` },
          { say: '乘上柱的高：', eq: `${base} × ${h} = ${V}` },
        ], `是 ${V} 立方公寸。`),
      };
    }
    const base = rng.int(12, 80), h = rng.int(3, 15);
    return {
      text: `灰灰撿到一根五角柱形的木頭，底面積是 ${base} 平方公分，高 ${h} 公分。這根木頭的體積是幾立方公分？`,
      visual: '',
      choices: numChoices(rng, base * h, [base + h, base * 5 * h, base * h / 2 === Math.floor(base * h / 2) ? base * h / 2 : base * h + h, base * (h + 1)], { min: 1, max: 99999, unit: ' 立方公分' }),
      answer: String(base * h),
      hint: '不管底面是什麼形狀，柱體體積都是 底面積 × 高。',
      explain: `${base} × ${h} = ${base * h} 立方公分。`,
      anim: (S) => animSteps(S, [
        { say: '柱體就是很多層一樣的底面疊起來：', eq: '柱體體積 = 底面積 × 高' },
        { say: '算出來：', eq: `${base} × ${h} = ${base * h}` },
      ], `體積是 ${base * h} 立方公分。`),
    };
  },
};

// ④ 表面積
const surfT = {
  id: '6b-surface',
  name: '表面積',
  gen(rng) {
    const form = rng.pick(['box', 'cube', 'open']);
    if (form === 'cube') {
      const a = rng.int(2, 15);
      return {
        text: `萊德要用包裝紙把一個正方體的禮物盒包起來，盒子每一邊都是 ${a} 公分。至少要用幾平方公分的包裝紙？（不算重疊的部分）`,
        visual: cuboid(a, a, a),
        choices: numChoices(rng, 6 * a * a, [a * a * a, a * a, 4 * a * a, 12 * a], { min: 1, max: 99999, unit: ' 平方公分' }),
        answer: String(6 * a * a),
        hint: '正方體有 6 個一樣大的正方形面。',
        explain: `${a} × ${a} × 6 = ${6 * a * a} 平方公分。`,
        anim: (S) => animSteps(S, [
          { say: '一個面：', eq: `${a} × ${a} = ${a * a}` },
          { say: '6 個面：', eq: `${a * a} × 6 = ${6 * a * a}` },
        ], `至少 ${6 * a * a} 平方公分。`),
      };
    }
    const l = rng.int(4, 15), w = rng.int(3, 10), h = rng.int(2, 10);
    const full = 2 * (l * w + w * h + l * h);
    if (form === 'box') {
      return {
        text: `小礫要幫一個長方體的工具箱塗上防鏽漆，工具箱長 ${l} 公分、寬 ${w} 公分、高 ${h} 公分，六個面都要塗。要塗的面積一共是幾平方公分？`,
        visual: cuboid(l, w, h),
        choices: numChoices(rng, full, [l * w * h, full / 2, l * w + w * h + l * h + l * w, full - l * w], { min: 1, max: 99999, unit: ' 平方公分' }),
        answer: String(full),
        hint: '長方體有 3 組一樣的面：上下、前後、左右。每組 2 個。',
        explain: `(${l} × ${w} + ${w} × ${h} + ${l} × ${h}) × 2 = (${l * w} + ${w * h} + ${l * h}) × 2 = ${full} 平方公分。`,
        anim: (S) => animSteps(S, [
          { say: '上下兩面：', eq: `${l} × ${w} × 2 = ${l * w * 2}` },
          { say: '前後兩面：', eq: `${l} × ${h} × 2 = ${l * h * 2}` },
          { say: '左右兩面：', eq: `${w} × ${h} × 2 = ${w * h * 2}` },
          { say: '加起來：', eq: `${l * w * 2} + ${l * h * 2} + ${w * h * 2} = ${full}` },
        ], `一共 ${full} 平方公分。`),
      };
    }
    const open = full - l * w;
    return {
      text: `路馬要做一個沒有蓋子的長方體魚缸，長 ${l} 公寸、寬 ${w} 公寸、高 ${h} 公寸。做這個魚缸要用幾平方公寸的玻璃？`,
      visual: cuboid(l, w, h),
      choices: numChoices(rng, open, [full, l * w * h, full - 2 * l * w, open + w * h], { min: 1, max: 99999, unit: ' 平方公寸' }),
      answer: String(open),
      hint: '沒有蓋子，就是長方體 6 個面少了上面那 1 個。',
      explain: `全部 6 面是 ${full}，減掉上面 ${l} × ${w} = ${l * w}，${full} − ${l * w} = ${open} 平方公寸。`,
      anim: (S) => animSteps(S, [
        { say: '先算 6 個面：', eq: `(${l * w} + ${w * h} + ${l * h}) × 2 = ${full}` },
        { say: '沒有蓋子，減掉上面：', eq: `${full} − ${l * w} = ${open}` },
      ], `要用 ${open} 平方公寸。`),
    };
  },
};

// ⑤ 圓形圖
const pieT = {
  id: '6b-pie',
  name: '圓形百分圖',
  gen(rng) {
    const ITEMS = ['救援', '巡邏', '訓練', '休息', '玩耍'];
    let pct;
    do { pct = [rng.int(2, 8) * 5, rng.int(2, 6) * 5, rng.int(2, 6) * 5]; } while (pct.reduce((a, b) => a + b, 0) >= 90);
    pct.push(100 - pct.reduce((a, b) => a + b, 0));
    const names = rng.sample(ITEMS, 4);
    const parts = names.map((label, i) => ({ label, pct: pct[i] }));
    const T = rng.pick([200, 400, 500, 600, 800, 1000]);
    const i = rng.int(0, 3);
    const form = rng.pick(['count', 'missing']);
    if (form === 'missing') {
      return {
        text: `萊德把救援隊這個月 ${T} 小時的活動畫成圓形百分圖，可是「${names[3]}」那一塊的百分比被咕咕雞弄髒看不到了。「${names[3]}」占百分之幾？`,
        visual: pieChart(parts.map((p, k) => (k === 3 ? { ...p, show: '?%' } : p))),
        choices: numChoices(rng, pct[3], [100 - pct[3], pct[0] + pct[1] + pct[2], pct[3] + 5, pct[3] - 5], { min: 1, max: 100, unit: '%' }),
        answer: String(pct[3]),
        hint: '圓形百分圖全部加起來是 100%。',
        explain: `100 − ${pct[0]} − ${pct[1]} − ${pct[2]} = ${pct[3]}%。`,
        anim: (S) => animSteps(S, [
          { say: '整個圓是 100%：', eq: `100 − ${pct[0]} − ${pct[1]} − ${pct[2]}` },
          { say: '算出來：', eq: `= ${pct[3]}%` },
        ], `占 ${pct[3]}%。`),
      };
    }
    const v = (T * pct[i]) / 100;
    if (!Number.isInteger(v)) return pieT.gen(rng);
    return {
      text: `萊德把救援隊這個月一共 ${T} 小時的活動畫成圓形百分圖。看圖回答：「${names[i]}」一共花了幾小時？`,
      visual: pieChart(parts),
      choices: numChoices(rng, v, [pct[i], T - v, v * 10, v + pct[i]], { min: 1, max: 99999, unit: ' 小時' }),
      answer: String(v),
      hint: `「${names[i]}」占 ${pct[i]}%，就是 ${T} 小時的 ${pct[i]}%。`,
      explain: `${T} × ${pct[i]}% = ${T} × ${fmt(pct[i] / 100)} = ${v} 小時。`,
      anim: (S) => animSteps(S, [
        { say: `從圖上找到「${names[i]}」：`, eq: `${pct[i]}%` },
        { say: '全部時間乘百分率：', eq: `${T} × ${fmt(pct[i] / 100)} = ${v}` },
      ], `花了 ${v} 小時。`),
    };
  },
};

// ⑥ 基準量與比較量（折扣）
const baseT = {
  id: '6b-base',
  name: '基準量與比較量',
  gen(rng) {
    const form = rng.pick(['discount', 'find', 'more']);
    if (form === 'discount') {
      const off = rng.pick([9, 8, 85, 75, 7, 6]);
      const rate = off < 10 ? off / 10 : off / 100;
      const P = rng.int(4, 40) * 20;
      const pay = r4(P * rate);
      const label = off < 10 ? `${off} 折` : `${off} 折`;
      return {
        text: `寵物店在週年慶，一個 ${P} 元的狗狗睡墊打${label}。毛毛買了一個，要付多少元？`,
        visual: '',
        ...decChoices(rng, pay, [P - pay, P * (1 - rate) === pay ? P + 10 : P * (1 - rate), P - off, P * off], ' 元'),
        hint: `打${label}就是原價的 ${fmt(rate * 100)}%，也就是 × ${fmt(rate)}。`,
        explain: `${P} × ${fmt(rate)} = ${fmt(pay)} 元。`,
        anim: (S) => animSteps(S, [
          { say: `${label}就是付原價的 ${fmt(rate * 100)}%：`, eq: `${label} = ${fmt(rate)}` },
          { say: '原價乘折扣：', eq: `${P} × ${fmt(rate)} = ${fmt(pay)}` },
        ], `要付 ${fmt(pay)} 元。`),
      };
    }
    if (form === 'find') {
      const p = rng.pick([20, 25, 40, 50, 60, 75, 80]);
      const B = rng.int(2, 30) * 20;
      const c = (B * p) / 100;
      return {
        text: `天天這學期飛了 ${c} 次救援任務，正好是全隊救援任務的 ${p}%。全隊一共出了幾次救援任務？`,
        visual: '',
        choices: numChoices(rng, B, [(c * p) / 100 === Math.floor((c * p) / 100) ? (c * p) / 100 : B + 20, c + p, B - c, B * 2], { min: 1, max: 99999, unit: ' 次' }),
        answer: String(B),
        hint: `全隊的次數是基準量。基準量 × ${p}% = ${c}，所以基準量 = ${c} ÷ ${p}%。`,
        explain: `${c} ÷ ${fmt(p / 100)} = ${B} 次。`,
        anim: (S) => animSteps(S, [
          { say: '比較量 = 基準量 × 百分率：', eq: `□ × ${fmt(p / 100)} = ${c}` },
          { say: '倒過來用除法：', eq: `□ = ${c} ÷ ${fmt(p / 100)} = ${B}` },
        ], `全隊出了 ${B} 次。`),
      };
    }
    const p = rng.pick([10, 20, 25, 50]);
    const B = rng.int(2, 20) * 20;
    const after = (B * (100 + p)) / 100;
    return {
      text: `咕咕雞上個月下了 ${B} 顆蛋，這個月比上個月多了 ${p}%。古威市長很開心。咕咕雞這個月下了幾顆蛋？`,
      visual: '',
      choices: numChoices(rng, after, [(B * p) / 100, B + p, B * p, after + 10], { min: 1, max: 99999, unit: ' 顆' }),
      answer: String(after),
      hint: `上個月是基準量（100%），這個月是 100% + ${p}% = ${100 + p}%。`,
      explain: `${B} × ${fmt((100 + p) / 100)} = ${after} 顆。`,
      anim: (S) => animSteps(S, [
        { say: '多出來的：', eq: `${B} × ${p}% = ${(B * p) / 100}` },
        { say: '加上原來的：', eq: `${B} + ${(B * p) / 100} = ${after}` },
      ], `這個月下了 ${after} 顆。`),
    };
  },
};

// ⑦ 植樹問題
const treeT = {
  id: '6b-tree',
  name: '植樹問題',
  gen(rng) {
    const ends = rng.pick(['both', 'none', 'circle']);
    const gap = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const g = rng.int(5, 12);
    const L = gap * g;
    if (ends === 'circle') {
      return {
        text: `古威市長的圓形花圃，周長 ${L} 公尺。她請灰灰沿著花圃外圍每隔 ${gap} 公尺插一面小旗子，繞一整圈。一共要插幾面旗子？`,
        visual: '',
        choices: numChoices(rng, g, [g + 1, g - 1, L, g * 2], { min: 1, max: 999, unit: ' 面' }),
        answer: String(g),
        hint: '繞一圈的時候，最後一面旗子會回到第一面的位置，所以旗子數 = 間隔數。',
        explain: `${L} ÷ ${gap} = ${g} 個間隔，圍成一圈，旗子數 = 間隔數 = ${g} 面。`,
        anim: (S) => animSteps(S, [
          { say: '先算有幾個間隔：', eq: `${L} ÷ ${gap} = ${g}` },
          { say: '繞成一圈，頭尾接在一起：', eq: `旗子數 = 間隔數 = ${g}` },
        ], `要插 ${g} 面。`),
      };
    }
    const n = ends === 'both' ? g + 1 : g - 1;
    return {
      text: ends === 'both'
        ? `萊德要在冒險灣海邊一條 ${L} 公尺長的步道一邊種樹，每隔 ${gap} 公尺種一棵，步道的頭和尾都要種。一共要種幾棵樹？`
        : `小礫要在兩根電線桿中間種花，兩根電線桿相距 ${L} 公尺，每隔 ${gap} 公尺種一棵，電線桿的位置不種。一共要種幾棵花？`,
      visual: '',
      choices: numChoices(rng, n, [g, ends === 'both' ? g - 1 : g + 1, n + 2, L], { min: 1, max: 999, unit: ' 棵' }),
      answer: String(n),
      hint: ends === 'both' ? '頭尾都種：棵數 = 間隔數 + 1。' : '頭尾都不種：棵數 = 間隔數 − 1。',
      explain: `${L} ÷ ${gap} = ${g} 個間隔，${ends === 'both' ? `${g} + 1` : `${g} − 1`} = ${n} 棵。`,
      async anim(S) {
        if (n <= 12) { S.html(treeRow(n, ends, { size: 300 })); await S.wait(600); }
        return animSteps(S, [
        { say: '先算有幾個間隔：', eq: `${L} ÷ ${gap} = ${g}` },
        { say: ends === 'both' ? '頭尾都種，樹比間隔多 1：' : '頭尾都不種，樹比間隔少 1：', eq: ends === 'both' ? `${g} + 1 = ${n}` : `${g} − 1 = ${n}` },
      ], `一共 ${n} 棵。`);
      },
    };
  },
};

// ⑧ 雞兔同籠（雞和狗）
const legsT = {
  id: '6b-legs',
  name: '雞兔同籠',
  gen(rng) {
    const n = rng.int(8, 30), d = rng.int(2, n - 2), c = n - d;
    const legs = 2 * c + 4 * d;
    return {
      text: `韓丁納市長的農場裡有雞也有狗，萊德數了一下，一共有 ${n} 個頭、${legs} 隻腳。農場裡的狗有幾隻？`,
      visual: '',
      choices: numChoices(rng, d, [c, legs / 4 === Math.floor(legs / 4) ? legs / 4 : d + 2, n - c + 1, d - 1], { min: 1, max: 999, unit: ' 隻' }),
      answer: String(d),
      hint: `假設全部都是雞，會有 ${n} × 2 = ${2 * n} 隻腳。多出來的腳是狗的，每隻狗比雞多 2 隻腳。`,
      explain: `假設全是雞：${n} × 2 = ${2 * n}，多了 ${legs} − ${2 * n} = ${legs - 2 * n} 隻腳，${legs - 2 * n} ÷ 2 = ${d} 隻狗，雞有 ${c} 隻。`,
      anim: (S) => animSteps(S, [
        { say: '假設全部都是雞：', eq: `${n} × 2 = ${2 * n} 隻腳` },
        { say: '實際多出來的腳：', eq: `${legs} − ${2 * n} = ${legs - 2 * n}` },
        { say: '每把一隻雞換成狗，多 2 隻腳：', eq: `${legs - 2 * n} ÷ 2 = ${d}` },
        { say: '驗算：', eq: `${c} × 2 + ${d} × 4 = ${legs}` },
      ], `狗有 ${d} 隻。`),
    };
  },
};

// ⑨ 相遇與追趕
const meetT = {
  id: '6b-meet',
  name: '相遇與追趕問題',
  gen(rng) {
    const [p, q] = rng.sample(PUPS, 2);
    if (rng.chance(0.5)) {
      const a = rng.int(5, 12) * 10, b = rng.int(5, 12) * 10, t = rng.int(3, 12);
      const D = (a + b) * t;
      return {
        text: `${nm(p)}和${nm(q)}分別從一條 ${D} 公尺長的步道兩端，同時出發面對面走。${nm(p)}分速 ${a} 公尺，${nm(q)}分速 ${b} 公尺。幾分鐘後兩隻狗狗會相遇？`,
        visual: '',
        choices: numChoices(rng, t, [D / Math.abs(a - b) === Math.floor(D / Math.abs(a - b)) && a !== b ? D / Math.abs(a - b) : t + 2, t * 2, t + 1, Math.round(D / a)], { min: 1, max: 999, unit: ' 分鐘' }),
        answer: String(t),
        hint: '面對面走，每分鐘兩個人一共靠近 (分速 + 分速) 公尺。',
        explain: `每分鐘靠近 ${a} + ${b} = ${a + b} 公尺，${D} ÷ ${a + b} = ${t} 分鐘。`,
        anim: (S) => animSteps(S, [
          { say: '每分鐘兩隻狗狗一共靠近：', eq: `${a} + ${b} = ${a + b} 公尺` },
          { say: '全長除以每分鐘靠近的距離：', eq: `${D} ÷ ${a + b} = ${t}` },
        ], `${t} 分鐘後相遇。`),
      };
    }
    let a, b;
    do { a = rng.int(6, 15) * 10; b = rng.int(4, 12) * 10; } while (a <= b);
    const t = rng.int(3, 15), D = (a - b) * t;
    return {
      text: `${nm(q)}先出發，走在${nm(p)}前面 ${D} 公尺。${nm(p)}分速 ${a} 公尺，${nm(q)}分速 ${b} 公尺，兩隻狗狗同時往同一個方向前進。${nm(p)}幾分鐘後會追上${nm(q)}？`,
      visual: '',
      choices: numChoices(rng, t, [D / (a + b) === Math.floor(D / (a + b)) ? D / (a + b) : t + 2, t * 2, t + 1, Math.round(D / a) || t + 3], { min: 1, max: 999, unit: ' 分鐘' }),
      answer: String(t),
      hint: '往同一個方向走，每分鐘只追近 (快的分速 − 慢的分速) 公尺。',
      explain: `每分鐘追近 ${a} − ${b} = ${a - b} 公尺，${D} ÷ ${a - b} = ${t} 分鐘。`,
      anim: (S) => animSteps(S, [
        { say: '每分鐘追近的距離：', eq: `${a} − ${b} = ${a - b} 公尺` },
        { say: '相差的距離除以每分鐘追近的距離：', eq: `${D} ÷ ${a - b} = ${t}` },
      ], `${t} 分鐘後追上。`),
    };
  },
};

// ⑩ 和差問題
const sumDiff = {
  id: '6b-sumdiff',
  name: '和差問題',
  gen(rng) {
    const [p, q] = rng.sample(PUPS, 2);
    const small = rng.int(8, 60), diff = rng.int(2, 30), big = small + diff;
    const S2 = big + small;
    const askBig = rng.chance(0.5);
    const ans = askBig ? big : small;
    return {
      text: `${nm(p)}和${nm(q)}一共收集了 ${S2} 張救援貼紙，${nm(p)}比${nm(q)}多 ${diff} 張。${askBig ? nm(p) : nm(q)}有幾張貼紙？`,
      visual: '',
      choices: numChoices(rng, ans, [askBig ? small : big, S2 / 2 === Math.floor(S2 / 2) ? S2 / 2 : ans + 1, S2 - diff, ans + diff], { min: 1, max: 9999, unit: ' 張' }),
      answer: String(ans),
      hint: askBig ? '(和 + 差) ÷ 2 = 大的數。' : '(和 − 差) ÷ 2 = 小的數。',
      explain: askBig
        ? `(${S2} + ${diff}) ÷ 2 = ${big} 張。`
        : `(${S2} − ${diff}) ÷ 2 = ${small} 張。`,
      anim: (S) => animSteps(S, askBig ? [
        { say: `把${nm(q)}也補上 ${diff} 張，兩個就一樣多：`, eq: `${S2} + ${diff} = ${S2 + diff}` },
        { say: '平分成 2 份：', eq: `${S2 + diff} ÷ 2 = ${big}` },
      ] : [
        { say: `先把${nm(p)}多的 ${diff} 張拿走，兩個就一樣多：`, eq: `${S2} − ${diff} = ${S2 - diff}` },
        { say: '平分成 2 份：', eq: `${S2 - diff} ÷ 2 = ${small}` },
      ], `${askBig ? nm(p) : nm(q)}有 ${ans} 張。`),
    };
  },
};

export default [speedT, propT, prismVol, surfT, pieT, baseT, treeT, legsT, meetT, sumDiff];
