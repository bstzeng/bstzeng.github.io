// 五年級下學期：10 種題型（應用題）
import { numChoices, nm, PUPS } from '../core.js';
import { animSteps } from '../shared2.js';
import { gcd, fl, fvh, fh, fracChoices, fmt, decChoices, textChoices, cuboid } from '../shared5.js';
import { tableHTML } from '../art3.js';

const r4 = (x) => Math.round(x * 10000) / 10000;

// ① 分數乘以分數
const fracMul = {
  id: '5b-fracmul',
  name: '分數乘以分數',
  gen(rng) {
    let a, b, c, d;
    do { b = rng.int(2, 9); a = rng.int(1, b - 1); d = rng.int(2, 9); c = rng.int(1, d - 1); } while (gcd(a, b) > 1 || gcd(c, d) > 1 || b * d > 72);
    const form = rng.pick(['juice', 'field']);
    const text = form === 'juice'
      ? `毛毛有一壺 ${fl(a, b)} 公升的檸檬汁，他倒了其中的 ${fl(c, d)} 給消防隊的朋友喝。毛毛倒出去的檸檬汁是幾公升？`
      : `古威市長的菜園有 ${fl(a, b)} 公頃，其中的 ${fl(c, d)} 種了番茄。種番茄的地是幾公頃？`;
    const unit = form === 'juice' ? '公升' : '公頃';
    const { choices, answer } = fracChoices(rng, [a * c, b * d], [[a + c, b + d], [a * c, b + d], [a * d, b * c], [a * c + 1, b * d]]);
    return {
      text,
      visual: `<div class="big-num sm">${fh(a, b)} × ${fh(c, d)}</div>`,
      choices,
      answer,
      hint: `「${fl(a, b)} 的 ${fl(c, d)}」就是 ${fl(a, b)} × ${fl(c, d)}。分子乘分子，分母乘分母，最後約分。`,
      explain: `${fl(a, b)} × ${fl(c, d)} = ${fl(a * c, b * d)} = ${answer} ${unit}。`,
      anim: (S) => animSteps(S, [
        { say: `「的」就是乘：`, eq: `${fh(a, b)} × ${fh(c, d)}` },
        { say: '分子乘分子，分母乘分母：', eq: `= ${fh(`${a} × ${c}`, `${b} × ${d}`)} = ${fh(a * c, b * d)}` },
        ...(gcd(a * c, b * d) > 1 ? [{ say: '再約分：', eq: `= ${fvh(a * c, b * d)}` }] : []),
      ], `答案是 ${answer} ${unit}。`),
    };
  },
};

// ② 分數除以整數
const fracDiv = {
  id: '5b-fracdiv',
  name: '分數除以整數',
  gen(rng) {
    let a, b, k;
    do { b = rng.int(2, 9); a = rng.int(1, 3 * b); k = rng.int(2, 6); } while (gcd(a, b) > 1 || a % b === 0 || b * k > 60);
    const A = fvh(a, b);
    const { choices, answer } = fracChoices(rng, [a, b * k], [[a * k, b], [a, b + k], [a + k, b * k], [a, b * k * k]]);
    return {
      text: `小礫有一塊 ${fl(a, b)} 公斤的黏土，要平分給 ${k} 隻狗狗做雕塑。每隻狗狗可以分到幾公斤的黏土？`,
      visual: `<div class="big-num sm">${A} ÷ ${k}</div>`,
      choices,
      answer,
      hint: `除以 ${k} 就是乘以 ${fl(1, k)}，也就是分母乘 ${k}。`,
      explain: `${fl(a, b)} ÷ ${k} = ${fl(a, b)} × ${fl(1, k)} = ${fl(a, b * k)} = ${answer} 公斤。`,
      anim: (S) => animSteps(S, [
        { say: `平分成 ${k} 份，就是乘 ${fl(1, k)}：`, eq: `${fh(a, b)} ÷ ${k} = ${fh(a, b)} × ${fh(1, k)}` },
        { say: '分母乘起來：', eq: `= ${fh(a, b * k)}` },
        ...(gcd(a, b * k) > 1 || a > b * k ? [{ say: '化簡：', eq: `= ${fvh(a, b * k)}` }] : []),
      ], `每隻分到 ${answer} 公斤。`),
    };
  },
};

// ③ 小數乘以小數
const decMul = {
  id: '5b-decmul',
  name: '小數乘以小數',
  gen(rng) {
    const A = rng.int(12, 95), B = rng.int(2, 9) * (rng.chance(0.5) ? 1 : 10) + (rng.chance(0.5) ? 0 : rng.int(1, 9));
    const da = rng.int(1, 2), db = 1;
    if (A % 10 === 0 || B % 10 === 0) return decMul.gen(rng);
    const a = A / 10 ** da, b = B / 10 ** db;
    const v = r4((A * B) / 10 ** (da + db));
    const form = rng.pick(['rope', 'paint']);
    const text = form === 'rope'
      ? `一公尺的救援繩重 ${fmt(a)} 公斤。阿奇剪下 ${fmt(b)} 公尺的繩子放進警車。這段繩子重幾公斤？`
      : `灰灰每平方公尺的牆要用 ${fmt(a)} 公升的油漆，回收站要漆的牆有 ${fmt(b)} 平方公尺。一共要用幾公升的油漆？`;
    const unit = form === 'rope' ? ' 公斤' : ' 公升';
    return {
      text,
      visual: `<div class="big-num sm">${fmt(a)} × ${fmt(b)}</div>`,
      ...decChoices(rng, v, [v * 10, v / 10, a + b, A * B / 10 ** (da + db + 1)], unit),
      hint: `先不管小數點，算 ${A} × ${B}；再數兩個數一共有幾位小數，積就有幾位小數。`,
      explain: `${A} × ${B} = ${A * B}，兩數共有 ${da + db} 位小數，所以 ${fmt(a)} × ${fmt(b)} = ${fmt(v)}${unit}。`,
      anim: (S) => animSteps(S, [
        { say: '先當成整數來乘：', eq: `${A} × ${B} = ${A * B}` },
        { say: `${fmt(a)} 有 ${da} 位小數，${fmt(b)} 有 ${db} 位小數，一共 ${da + db} 位：`, eq: `${fmt(a)} × ${fmt(b)} = ${fmt(v)}` },
      ], `答案是 ${fmt(v)}${unit}。`),
    };
  },
};

// ④ 整數、小數除以整數（商為小數）
const decDiv = {
  id: '5b-decdiv',
  name: '除法的商是小數',
  gen(rng) {
    const k = rng.pick([2, 3, 4, 5, 6, 8]);
    const Q = rng.int(105, 960);
    if (Q % 10 === 0) return decDiv.gen(rng);
    const qv = Q / 100;
    const N = r4(qv * k);
    const form = rng.pick(['money', 'water']);
    const text = form === 'money'
      ? `${k} 位狗狗一起買了一大盒狗餅乾，一共 ${fmt(N * 10)} 元，大家平分付錢。每位狗狗要付幾元？`
      : `路馬把 ${fmt(N)} 公升的海水平分倒進 ${k} 個水桶裡做實驗。每個水桶裡有幾公升海水？`;
    const val = form === 'money' ? r4(qv * 10) : qv;
    const unit = form === 'money' ? ' 元' : ' 公升';
    return {
      text,
      visual: `<div class="big-num sm">${fmt(form === 'money' ? N * 10 : N)} ÷ ${k}</div>`,
      ...decChoices(rng, val, [val * 10, val / 10, val + 0.5, Math.floor(val)], unit),
      hint: '直式除法，商的小數點要和被除數的小數點對齊；除不盡就在後面補 0 繼續除。',
      explain: `${fmt(form === 'money' ? N * 10 : N)} ÷ ${k} = ${fmt(val)}${unit}。`,
      anim: (S) => animSteps(S, [
        { say: '用直式除，小數點對齊：', eq: `${fmt(form === 'money' ? N * 10 : N)} ÷ ${k}` },
        { say: '除不盡就補 0 繼續除：', eq: `= ${fmt(val)}` },
        { say: '驗算：', eq: `${fmt(val)} × ${k} = ${fmt(form === 'money' ? N * 10 : N)}` },
      ], `答案是 ${fmt(val)}${unit}。`),
    };
  },
};

// ⑤ 長方體與正方體的體積
const volumeT = {
  id: '5b-volume',
  name: '長方體與正方體體積',
  gen(rng) {
    const form = rng.pick(['box', 'cube', 'height', 'm3']);
    if (form === 'box') {
      const l = rng.int(6, 20), w = rng.int(3, 12), h = rng.int(3, 12);
      const V = l * w * h;
      return {
        text: `小礫做了一個長方體的工具箱，長 ${l} 公分、寬 ${w} 公分、高 ${h} 公分。這個工具箱的體積是幾立方公分？`,
        visual: cuboid(l, w, h),
        choices: numChoices(rng, V, [l * w + h, 2 * (l * w + w * h + l * h), l * w, V + l * w], { min: 1, max: 99999, unit: ' 立方公分' }),
        answer: String(V),
        hint: '長方體體積 = 長 × 寬 × 高。',
        explain: `${l} × ${w} × ${h} = ${V} 立方公分。`,
        anim: (S) => animSteps(S, [
          { say: '底層可以排幾個 1 立方公分的小方塊？', eq: `${l} × ${w} = ${l * w}` },
          { say: `一共疊 ${h} 層：`, eq: `${l * w} × ${h} = ${V}` },
        ], `體積是 ${V} 立方公分。`),
      };
    }
    if (form === 'cube') {
      const a = rng.int(3, 15);
      const V = a ** 3;
      return {
        text: `毛毛收到一個正方體的禮物盒，每一邊都是 ${a} 公分。這個禮物盒的體積是幾立方公分？`,
        visual: cuboid(a, a, a),
        choices: numChoices(rng, V, [a * a, a * 3, a * a * 6, a * 12], { min: 1, max: 99999, unit: ' 立方公分' }),
        answer: String(V),
        hint: '正方體體積 = 邊長 × 邊長 × 邊長。',
        explain: `${a} × ${a} × ${a} = ${V} 立方公分。`,
        anim: (S) => animSteps(S, [
          { say: '底面：', eq: `${a} × ${a} = ${a * a}` },
          { say: `疊 ${a} 層：`, eq: `${a * a} × ${a} = ${V}` },
        ], `體積是 ${V} 立方公分。`),
      };
    }
    if (form === 'height') {
      const l = rng.int(5, 15), w = rng.int(3, 10), h = rng.int(3, 15);
      const V = l * w * h;
      return {
        text: `路馬的魚缸是長方體，體積是 ${V} 立方公分。魚缸的長是 ${l} 公分、寬是 ${w} 公分。魚缸的高是幾公分？`,
        visual: cuboid(l, w, '?'),
        choices: numChoices(rng, h, [V / l === Math.floor(V / l) ? V / l : h + 3, h * 2, l + w, h + 1], { min: 1, max: 9999, unit: ' 公分' }),
        answer: String(h),
        hint: '長 × 寬 × 高 = 體積，所以 高 = 體積 ÷ (長 × 寬)。',
        explain: `${l} × ${w} = ${l * w}，${V} ÷ ${l * w} = ${h} 公分。`,
        anim: (S) => animSteps(S, [
          { say: '先算底面積：', eq: `${l} × ${w} = ${l * w}` },
          { say: '體積除以底面積：', eq: `${V} ÷ ${l * w} = ${h}` },
        ], `高是 ${h} 公分。`),
      };
    }
    const m = rng.int(2, 9);
    const big = m * 1000000;
    return {
      text: `古威市長要蓋一個新的游泳池，大約要裝 ${m} 立方公尺的水。萊德問：「${m} 立方公尺是幾立方公分？」`,
      visual: '',
      choices: numChoices(rng, big, [m * 100, m * 1000, m * 10000, m * 100000], { min: 1, max: 1e9, unit: ' 立方公分' }),
      answer: String(big),
      hint: '1 公尺 = 100 公分，1 立方公尺 = 100 × 100 × 100 立方公分。',
      explain: `1 立方公尺 = 1000000 立方公分，${m} 立方公尺 = ${big} 立方公分。`,
      anim: (S) => animSteps(S, [
        { say: '1 立方公尺是邊長 1 公尺的正方體，換成公分：', eq: '100 × 100 × 100 = 1000000' },
        { say: `${m} 個：`, eq: `${m} × 1000000 = ${big}` },
      ], `是 ${big} 立方公分。`),
    };
  },
};

// ⑥ 容積與容量
const capT = {
  id: '5b-capacity',
  name: '容積與容量',
  gen(rng) {
    const form = rng.pick(['liter', 'stone', 'tank']);
    if (form === 'liter') {
      const l = rng.int(2, 6) * 10, w = rng.int(2, 5) * 10, h = rng.int(2, 6) * 10;
      const V = l * w * h, L = V / 1000;
      return {
        text: `毛毛的消防車上有一個長方體的水箱，裡面長 ${l} 公分、寬 ${w} 公分、高 ${h} 公分。水箱的容積是幾公升？（1 公升 = 1000 立方公分）`,
        visual: cuboid(l, w, h),
        ...decChoices(rng, L, [V, V / 100, L * 10, L / 10], ' 公升'),
        hint: '先算容積有幾立方公分，再除以 1000 換成公升。',
        explain: `${l} × ${w} × ${h} = ${V} 立方公分，${V} ÷ 1000 = ${fmt(L)} 公升。`,
        anim: (S) => animSteps(S, [
          { say: '容積 = 裡面的長 × 寬 × 高：', eq: `${l} × ${w} × ${h} = ${V} 立方公分` },
          { say: '1000 立方公分 = 1 公升：', eq: `${V} ÷ 1000 = ${fmt(L)}` },
        ], `水箱容積是 ${fmt(L)} 公升。`),
      };
    }
    if (form === 'stone') {
      const l = rng.int(2, 4) * 10, w = rng.int(2, 4) * 10, up = rng.int(1, 6);
      const V = l * w * up;
      return {
        text: `路馬的魚缸裡面長 ${l} 公分、寬 ${w} 公分，裝了一些水。她放進一顆漂亮的石頭，石頭完全沉到水裡，水面升高了 ${up} 公分（水沒有溢出來）。這顆石頭的體積是幾立方公分？`,
        visual: cuboid(l, w, '', { water: 0.6 }),
        choices: numChoices(rng, V, [l * w, l * up + w * up, V * 10, l + w + up], { min: 1, max: 99999, unit: ' 立方公分' }),
        answer: String(V),
        hint: '石頭的體積 = 水面升高的那一層水的體積 = 長 × 寬 × 升高的高度。',
        explain: `${l} × ${w} × ${up} = ${V} 立方公分。`,
        anim: (S) => animSteps(S, [
          { say: '石頭佔了水的位置，水就被擠高了。多出來的這一層：', eq: `${l} × ${w} × ${up}` },
          { say: '算出來：', eq: `= ${V} 立方公分` },
        ], `石頭的體積是 ${V} 立方公分。`),
      };
    }
    const cup = rng.pick([200, 250, 400, 500]);
    const n = rng.int(3, 12);
    const tot = cup * n;
    return {
      text: `阿奇準備了一大桶運動飲料，有 ${fmt(tot / 1000)} 公升。他用每杯 ${cup} 毫升的杯子倒給參加比賽的狗狗，剛好全部倒完。一共可以倒幾杯？`,
      visual: '',
      choices: numChoices(rng, n, [n * 10, Math.round(tot / 100 / cup * 100) || n + 2, n + 2, n * 2], { min: 1, max: 999, unit: ' 杯' }),
      answer: String(n),
      hint: '先把公升換成毫升：1 公升 = 1000 毫升。',
      explain: `${fmt(tot / 1000)} 公升 = ${tot} 毫升，${tot} ÷ ${cup} = ${n} 杯。`,
      anim: (S) => animSteps(S, [
        { say: '單位要一樣，先換成毫升：', eq: `${fmt(tot / 1000)} 公升 = ${tot} 毫升` },
        { say: '每杯幾毫升，就除以幾：', eq: `${tot} ÷ ${cup} = ${n}` },
      ], `一共 ${n} 杯。`),
    };
  },
};

// ⑦ 百分率
const pctT = {
  id: '5b-percent',
  name: '百分率',
  gen(rng) {
    const form = rng.pick(['rate', 'of', 'toDec']);
    if (form === 'rate') {
      const T = rng.pick([20, 25, 40, 50]);
      const k = rng.int(1, T - 1);
      const p = (k * 100) / T;
      if (!Number.isInteger(p)) return pctT.gen(rng);
      return {
        text: `天天在飛行學校考試，一共 ${T} 題，她答對了 ${k} 題。天天的答對率是百分之幾？`,
        visual: '',
        choices: numChoices(rng, p, [k, 100 - p, T - k, p / 10 === Math.floor(p / 10) ? p / 10 : p + 5], { min: 1, max: 100, unit: '%' }),
        answer: String(p),
        hint: `答對率 = 答對題數 ÷ 全部題數。把 ${fl(k, T)} 擴分成分母 100。`,
        explain: `${k} ÷ ${T} = ${fmt(k / T)} = ${p}%。`,
        anim: (S) => animSteps(S, [
          { say: '答對率是答對的占全部的幾分之幾：', eq: `${fh(k, T)}` },
          { say: '擴分成分母 100：', eq: `${fh(k, T)} = ${fh(p, 100)} = ${p}%` },
        ], `答對率是 ${p}%。`),
      };
    }
    if (form === 'of') {
      const p = rng.pick([10, 20, 25, 30, 40, 50, 60, 75, 80]);
      const T = rng.int(2, 20) * 20;
      const v = (T * p) / 100;
      return {
        text: `冒險灣小學有 ${T} 位學生，其中 ${p}% 的學生參加了救援隊的夏令營。參加夏令營的學生有幾位？`,
        visual: '',
        choices: numChoices(rng, v, [T - v, p, T * p / 10, v + 10], { min: 1, max: 99999, unit: ' 位' }),
        answer: String(v),
        hint: `${p}% 就是 ${fl(p, 100)}，用 ${T} × ${fl(p, 100)}。`,
        explain: `${T} × ${fl(p, 100)} = ${v} 位。`,
        anim: (S) => animSteps(S, [
          { say: `${p}% 就是 100 份裡面的 ${p} 份：`, eq: `${p}% = ${fh(p, 100)}` },
          { say: '乘以全部人數：', eq: `${T} × ${fh(p, 100)} = ${v}` },
        ], `有 ${v} 位。`),
      };
    }
    const p = rng.int(1, 99);
    const right = fmt(p / 100);
    return {
      text: `古威市長說：「今年冒險灣種的花，有 ${p}% 已經開花了。」韓丁納市長聽不懂百分率，想把它換成小數來看。${p}% 換成小數是多少？`,
      visual: '',
      ...textChoices(rng, right, [fmt(p / 10), fmt(p / 1000), String(p), fmt(p / 100 + 1)]),
      hint: '百分之幾就是 100 分之幾，除以 100，小數點往左移 2 位。',
      explain: `${p}% = ${fl(p, 100)} = ${right}。`,
      anim: (S) => animSteps(S, [
        { say: '百分率的分母是 100：', eq: `${p}% = ${fh(p, 100)}` },
        { say: '除以 100：', eq: `${p} ÷ 100 = ${right}` },
      ], `是 ${right}。`),
    };
  },
};

// ⑧ 大面積單位：公畝、公頃、平方公里
const bigUnit = {
  id: '5b-bigunit',
  name: '公畝、公頃、平方公里',
  gen(rng) {
    const form = rng.pick(['are', 'ha', 'km', 'field']);
    if (form === 'are') {
      const a = rng.int(2, 30);
      return {
        text: `古威市長的果園有 ${a} 公畝。萊德說：「1 公畝是邊長 10 公尺的正方形。」這片果園是幾平方公尺？`,
        visual: '',
        choices: numChoices(rng, a * 100, [a * 10, a * 1000, a * 10000, a * 100 + 100], { min: 1, max: 1e8, unit: ' 平方公尺' }),
        answer: String(a * 100),
        hint: '1 公畝 = 10 公尺 × 10 公尺 = 100 平方公尺。',
        explain: `${a} × 100 = ${a * 100} 平方公尺。`,
        anim: (S) => animSteps(S, [
          { say: '1 公畝：', eq: '10 × 10 = 100 平方公尺' },
          { say: `${a} 公畝：`, eq: `${a} × 100 = ${a * 100}` },
        ], `是 ${a * 100} 平方公尺。`),
      };
    }
    if (form === 'ha') {
      const h = rng.int(2, 9);
      return {
        text: `韓丁納市長的農場有 ${h} 公頃大。1 公頃是邊長 100 公尺的正方形。這座農場是幾平方公尺？`,
        visual: '',
        choices: numChoices(rng, h * 10000, [h * 100, h * 1000, h * 100000, h * 1000000], { min: 1, max: 1e9, unit: ' 平方公尺' }),
        answer: String(h * 10000),
        hint: '1 公頃 = 100 公尺 × 100 公尺 = 10000 平方公尺。',
        explain: `${h} × 10000 = ${h * 10000} 平方公尺。`,
        anim: (S) => animSteps(S, [
          { say: '1 公頃：', eq: '100 × 100 = 10000 平方公尺' },
          { say: `${h} 公頃：`, eq: `${h} × 10000 = ${h * 10000}` },
        ], `是 ${h * 10000} 平方公尺。`),
      };
    }
    if (form === 'km') {
      const k = rng.int(2, 15);
      return {
        text: `冒險灣整個城鎮大約是 ${k} 平方公里。天天從直升機上往下看，想知道它有幾公頃。${k} 平方公里是幾公頃？`,
        visual: '',
        choices: numChoices(rng, k * 100, [k * 10, k * 1000, k * 10000, k * 100 + 10], { min: 1, max: 1e8, unit: ' 公頃' }),
        answer: String(k * 100),
        hint: '1 平方公里 = 1000 公尺 × 1000 公尺 = 1000000 平方公尺，1 公頃 = 10000 平方公尺。',
        explain: `1 平方公里 = 100 公頃，${k} 平方公里 = ${k * 100} 公頃。`,
        anim: (S) => animSteps(S, [
          { say: '1 平方公里有多少平方公尺？', eq: '1000 × 1000 = 1000000' },
          { say: '換成公頃，除以 10000：', eq: '1000000 ÷ 10000 = 100' },
          { say: `${k} 平方公里：`, eq: `${k} × 100 = ${k * 100} 公頃` },
        ], `是 ${k * 100} 公頃。`),
      };
    }
    const L = rng.int(2, 8) * 50, W = rng.int(1, 4) * 50;
    const m2 = L * W;
    const ans = m2 / 100;
    return {
      text: `古威市長要在河邊開一塊長方形的花田，長 ${L} 公尺、寬 ${W} 公尺。這塊花田有幾公畝？`,
      visual: '',
      choices: numChoices(rng, ans, [m2, m2 / 10, ans / 100 === Math.floor(ans / 100) ? ans / 100 : ans + 50, (L + W) * 2], { min: 1, max: 1e8, unit: ' 公畝' }),
      answer: String(ans),
      hint: '先算有幾平方公尺，再換成公畝：100 平方公尺 = 1 公畝。',
      explain: `${L} × ${W} = ${m2} 平方公尺 = ${ans} 公畝。`,
      anim: (S) => animSteps(S, [
        { say: '長方形面積：', eq: `${L} × ${W} = ${m2} 平方公尺` },
        { say: '100 平方公尺 = 1 公畝：', eq: `${m2} ÷ 100 = ${ans}` },
      ], `是 ${ans} 公畝。`),
    };
  },
};

// ⑨ 柱體與錐體
const POLY = { 3: '三角', 4: '四角', 5: '五角', 6: '六角', 8: '八角' };
const solidT = {
  id: '5b-solids',
  name: '角柱與角錐',
  gen(rng) {
    const n = rng.pick([3, 4, 5, 6, 8]);
    const prism = rng.chance(0.5);
    const what = rng.pick(['面', '頂點', '邊']);
    const name = `${POLY[n]}${prism ? '柱' : '錐'}`;
    const val = prism ? { 面: n + 2, 頂點: 2 * n, 邊: 3 * n }[what] : { 面: n + 1, 頂點: n + 1, 邊: 2 * n }[what];
    const other = !prism ? { 面: n + 2, 頂點: 2 * n, 邊: 3 * n }[what] : { 面: n + 1, 頂點: n + 1, 邊: 2 * n }[what];
    const who = rng.pick(['小礫', '灰灰']);
    const why = prism
      ? { 面: `上下 2 個底面，加上 ${n} 個側面`, 頂點: `上底 ${n} 個、下底 ${n} 個頂點`, 邊: `上底 ${n} 條、下底 ${n} 條，再加 ${n} 條直的邊` }[what]
      : { 面: `1 個底面，加上 ${n} 個三角形側面`, 頂點: `底面 ${n} 個頂點，加上最上面 1 個`, 邊: `底面 ${n} 條邊，加上通到頂點的 ${n} 條邊` }[what];
    return {
      text: `${who}用黏土和吸管做了一個${name}的模型${prism ? '' : '，像一座尖尖的小塔'}。萊德問：「這個${name}一共有幾個${what}？」`,
      visual: '',
      choices: numChoices(rng, val, [other, n, val + 1, val - 1], { min: 1, max: 99, unit: ` 個` }),
      answer: String(val),
      hint: prism ? `${name}有上下兩個${POLY[n]}形的底面，側面都是長方形。` : `${name}只有一個${POLY[n]}形的底面，側面都是三角形，最上面尖尖的是一個頂點。`,
      explain: `${name}：${why}，一共 ${val} 個${what}。`,
      anim: (S) => animSteps(S, [
        { say: `${name}的底面是${POLY[n]}形，有 ${n} 個邊。`, eq: `底面有 ${n} 個邊` },
        { say: `數${what}：`, eq: why },
        { say: '加起來：', eq: `${val} 個${what}` },
      ]),
    };
  },
};

// ⑩ 平均數
const avgT = {
  id: '5b-avg',
  name: '平均數',
  gen(rng) {
    const form = rng.pick(['mean', 'missing']);
    const who = rng.sample(PUPS, rng.int(4, 5));
    const n = who.length;
    if (form === 'mean') {
      let v, tot;
      do { v = who.map(() => rng.int(10, 40)); tot = v.reduce((a, b) => a + b, 0); } while (tot % n);
      const avg = tot / n;
      return {
        text: `救援隊比賽撿垃圾，${who.map((p, i) => `${nm(p)}撿了 ${v[i]} 個`).join('，')}。平均每隻狗狗撿了幾個垃圾？`,
        visual: tableHTML(who.map(nm), [v.map(String)]),
        choices: numChoices(rng, avg, [tot, Math.max(...v) - Math.min(...v), avg + 2, Math.round(tot / (n + 1))], { min: 1, max: 999, unit: ' 個' }),
        answer: String(avg),
        hint: '平均數 = 全部加起來 ÷ 人數。',
        explain: `${v.join(' + ')} = ${tot}，${tot} ÷ ${n} = ${avg} 個。`,
        anim: (S) => animSteps(S, [
          { say: '先全部加起來：', eq: `${v.join(' + ')} = ${tot}` },
          { say: `${n} 隻狗狗平分：`, eq: `${tot} ÷ ${n} = ${avg}` },
        ], `平均每隻撿了 ${avg} 個。`),
      };
    }
    const k = n - 1;
    const avg = rng.int(70, 90);
    let v, last;
    do { v = Array.from({ length: k }, () => rng.int(avg - 15, Math.min(100, avg + 10))); last = avg * n - v.reduce((a, b) => a + b, 0); } while (last < 40 || last > 100);
    return {
      text: `萊德考了 ${n} 次數學小考，前 ${k} 次是 ${v.join(' 分、')} 分。萊德希望 ${n} 次的平均是 ${avg} 分。第 ${n} 次要考幾分？`,
      visual: '',
      choices: numChoices(rng, last, [avg, avg * k - v.reduce((a, b) => a + b, 0) + avg, last + 5, last - 5].filter((x) => x <= 100), { min: 0, max: 100, unit: ' 分' }),
      answer: String(last),
      hint: `平均 ${avg} 分、考 ${n} 次，總分要有 ${avg} × ${n}。減掉已經考的分數就知道了。`,
      explain: `總分要 ${avg} × ${n} = ${avg * n} 分，前 ${k} 次共 ${v.reduce((a, b) => a + b, 0)} 分，${avg * n} − ${v.reduce((a, b) => a + b, 0)} = ${last} 分。`,
      anim: (S) => animSteps(S, [
        { say: '平均乘次數，就是總分：', eq: `${avg} × ${n} = ${avg * n}` },
        { say: `前 ${k} 次的總分：`, eq: `${v.join(' + ')} = ${v.reduce((a, b) => a + b, 0)}` },
        { say: '相減：', eq: `${avg * n} − ${v.reduce((a, b) => a + b, 0)} = ${last}` },
      ], `第 ${n} 次要考 ${last} 分。`),
    };
  },
};

export default [fracMul, fracDiv, decMul, decDiv, volumeT, capT, pctT, bigUnit, solidT, avgT];
