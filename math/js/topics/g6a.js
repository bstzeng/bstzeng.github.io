// 六年級上學期：10 種題型（應用題）
import { numChoices, nm, PUPS } from '../core.js';
import { animSteps } from '../shared2.js';
import { gcd, lcm, fl, fvh, fvl, fh, fracChoices, fmt, decChoices, textChoices } from '../shared5.js';
import { circleSVG } from '../art3.js';

const r4 = (x) => Math.round(x * 10000) / 10000;
const primeFactors = (n) => { const f = []; for (let p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f; };
const pfStr = (n) => primeFactors(n).join(' × ');

// ① 質因數分解
const primeT = {
  id: '6a-prime',
  name: '質因數分解',
  gen(rng) {
    let N;
    do { N = rng.pick([2, 2, 2, 3, 3, 5, 7]) * rng.pick([2, 3, 3, 5]) * rng.pick([2, 3, 5, 7, 11]); } while (N < 20 || N > 200);
    const right = pfStr(N);
    const f = primeFactors(N);
    const w1 = f.length > 2 ? `${f[0] * f[1]} × ${f.slice(2).join(' × ')}` : `1 × ${right}`;
    const w2 = `${f.slice(0, -1).join(' × ')} × ${f[f.length - 1] + 1}`;
    const w3 = `2 × ${N / 2 === Math.floor(N / 2) ? N / 2 : N + 1}`;
    const w4 = `${f.join(' + ')}`;
    return {
      text: `灰灰要把回收站的 ${N} 個瓶蓋排成整齊的方陣。他想先把 ${N} 寫成「質數相乘」的樣子，再來想怎麼排。${N} 的質因數分解是哪一個？`,
      visual: '',
      ...textChoices(rng, right, [w1, w2, w3, w4]),
      hint: '從最小的質數 2 開始一直除，除不盡再換 3、5、7……，直到商是 1。每一個乘數都要是質數。',
      explain: `${N} = ${right}，每一個都是質數。`,
      anim: (S) => {
        let n = N; const steps = [];
        for (const p of f) { steps.push({ say: `${n} 可以被 ${p} 整除：`, eq: `${n} ÷ ${p} = ${n / p}` }); n /= p; }
        return animSteps(S, [...steps, { say: '把除過的質數乘起來：', eq: `${N} = ${right}` }]);
      },
    };
  },
};

// ② 三個數的公因數與公倍數
const gcdLcm3 = {
  id: '6a-gcdlcm',
  name: '最大公因數與最小公倍數',
  gen(rng) {
    if (rng.chance(0.5)) {
      let g, a, b, c;
      do { g = rng.int(2, 8); a = g * rng.int(2, 6); b = g * rng.int(2, 6); c = g * rng.int(2, 6); } while (new Set([a, b, c]).size < 3 || gcd(gcd(a, b), c) !== g);
      return {
        text: `萊德要準備救援補給包，有 ${a} 瓶水、${b} 包餅乾、${c} 片OK繃。每包裡的水、餅乾、OK繃都要一樣多，而且全部都要用完。最多可以裝成幾包？`,
        visual: '',
        choices: numChoices(rng, g, [gcd(a, b), gcd(b, c) === g ? g * 2 : gcd(b, c), Math.min(a, b, c), g + 1], { min: 1, max: 999, unit: ' 包' }),
        answer: String(g),
        hint: '包數要同時是三個數的因數，問「最多」，就找最大公因數。可以用短除法。',
        explain: `${a} = ${pfStr(a)}，${b} = ${pfStr(b)}，${c} = ${pfStr(c)}，三個數的最大公因數是 ${g}。`,
        anim: (S) => animSteps(S, [
          { say: '把三個數做質因數分解：', eq: `${a} = ${pfStr(a)}` },
          { say: '', eq: `${b} = ${pfStr(b)}` },
          { say: '', eq: `${c} = ${pfStr(c)}` },
          { say: '三個都有的質因數乘起來：', eq: `最大公因數 = ${g}` },
        ], `最多可以裝 ${g} 包。`),
      };
    }
    let a, b, c, L;
    do { [a, b, c] = rng.sample([2, 3, 4, 5, 6, 8, 9, 10, 12], 3); L = lcm(lcm(a, b), c); } while (L > 120 || L === a * b * c);
    const who = rng.sample(PUPS, 3);
    return {
      text: `${nm(who[0])}每 ${a} 分鐘、${nm(who[1])}每 ${b} 分鐘、${nm(who[2])}每 ${c} 分鐘繞操場一圈。三隻狗狗同時從起點出發，至少要過幾分鐘，他們會第一次同時回到起點？`,
      visual: '',
      choices: numChoices(rng, L, [a * b * c, lcm(a, b), a + b + c, L * 2], { min: 1, max: 9999, unit: ' 分鐘' }),
      answer: String(L),
      hint: '同時回到起點的時間，要是三個數的公倍數。問「至少」，就找最小公倍數。',
      explain: `${a}、${b}、${c} 的最小公倍數是 ${L}，至少 ${L} 分鐘。`,
      anim: (S) => animSteps(S, [
        { say: '先找兩個數的最小公倍數：', eq: `${a} 和 ${b} → ${lcm(a, b)}` },
        { say: '再和第三個數找：', eq: `${lcm(a, b)} 和 ${c} → ${L}` },
      ], `至少 ${L} 分鐘。`),
    };
  },
};

// ③ 分數除以分數
const fracDiv = {
  id: '6a-fracdiv',
  name: '分數除以分數',
  gen(rng) {
    const form = rng.pick(['howMany', 'unit']);
    let a, b, c, d;
    do { b = rng.int(2, 9); a = rng.int(1, 2 * b); d = rng.int(2, 9); c = rng.int(1, d - 1); } while (gcd(a, b) > 1 || gcd(c, d) > 1 || a * d === b * c || (form === 'howMany' && (a * d) % (b * c)) || (a * d) / (b * c) > 20);
    const N = a * d, D = b * c;
    const text = form === 'howMany'
      ? `毛毛的水桶裡有 ${fvl(a, b)} 公升的水，他用一個 ${fl(c, d)} 公升的小杯子去裝。全部的水可以裝滿幾杯？`
      : `天天的直升機飛 ${fl(c, d)} 小時，用掉 ${fvl(a, b)} 公升的油。照這樣算，飛 1 小時要用幾公升的油？`;
    const unit = form === 'howMany' ? '杯' : '公升';
    const { choices, answer } = fracChoices(rng, [N, D], [[a * c, b * d], [b * c, a * d], [N + 1, D], [a + d, b + c]]);
    return {
      text,
      visual: `<div class="big-num sm">${fvh(a, b)} ÷ ${fh(c, d)}</div>`,
      choices,
      answer,
      hint: `除以一個分數，等於乘以它的倒數：÷ ${fl(c, d)} 變成 × ${fl(d, c)}。`,
      explain: `${fvl(a, b)} ÷ ${fl(c, d)} = ${fl(a, b)} × ${fl(d, c)} = ${fl(N, D)} = ${answer} ${unit}。`,
      anim: (S) => animSteps(S, [
        { say: `把除數 ${fl(c, d)} 倒過來，除號變乘號：`, eq: `${fh(a, b)} ÷ ${fh(c, d)} = ${fh(a, b)} × ${fh(d, c)}` },
        { say: '分子乘分子，分母乘分母：', eq: `= ${fh(N, D)}` },
        { say: '化簡：', eq: `= ${fvh(N, D)}` },
      ], `答案是 ${answer} ${unit}。`),
    };
  },
};

// ④ 小數除以小數
const decDiv = {
  id: '6a-decdiv',
  name: '小數除以小數',
  gen(rng) {
    const form = rng.pick(['count', 'price']);
    if (form === 'count') {
      const per = rng.int(2, 9) / 10 + (rng.chance(0.5) ? rng.int(1, 9) / 100 : 0);
      const n = rng.int(4, 25);
      const P = Math.round(per * 100), T = P * n;
      return {
        text: `阿奇有一捆 ${fmt(T / 100)} 公尺長的封鎖線，每段要剪 ${fmt(P / 100)} 公尺。剛好可以剪成幾段？`,
        visual: `<div class="big-num sm">${fmt(T / 100)} ÷ ${fmt(P / 100)}</div>`,
        choices: numChoices(rng, n, [n * 10, Math.round(n / 10) || n + 2, n + 1, n * 100], { min: 1, max: 99999, unit: ' 段' }),
        answer: String(n),
        hint: `除數是小數，先把除數和被除數的小數點一起往右移，讓除數變成整數：${fmt(T / 100)} ÷ ${fmt(P / 100)} = ${T} ÷ ${P}。`,
        explain: `${fmt(T / 100)} ÷ ${fmt(P / 100)} = ${T} ÷ ${P} = ${n} 段。`,
        anim: (S) => animSteps(S, [
          { say: '兩個數同時乘 100，商不變：', eq: `${fmt(T / 100)} ÷ ${fmt(P / 100)} = ${T} ÷ ${P}` },
          { say: '用整數來除：', eq: `${T} ÷ ${P} = ${n}` },
        ], `可以剪 ${n} 段。`),
      };
    }
    const w = rng.int(12, 48) / 10;
    if (Math.round(w * 10) % 10 === 0) return decDiv.gen(rng);
    const price = rng.int(3, 20) * 5;
    const tot = r4(w * price);
    return {
      text: `古威市長買了 ${fmt(w)} 公斤的蘋果，一共付了 ${fmt(tot)} 元。這種蘋果 1 公斤賣多少元？`,
      visual: `<div class="big-num sm">${fmt(tot)} ÷ ${fmt(w)}</div>`,
      ...decChoices(rng, price, [price * 10, price / 10, tot - w, price + 5], ' 元'),
      hint: '總價 ÷ 重量 = 1 公斤的價錢。除數有 1 位小數，兩個數都乘 10 再除。',
      explain: `${fmt(tot)} ÷ ${fmt(w)} = ${fmt(tot * 10)} ÷ ${fmt(w * 10)} = ${price} 元。`,
      anim: (S) => animSteps(S, [
        { say: '兩個數同時乘 10，讓除數變整數：', eq: `${fmt(tot)} ÷ ${fmt(w)} = ${fmt(tot * 10)} ÷ ${fmt(w * 10)}` },
        { say: '算出來：', eq: `= ${price}` },
      ], `1 公斤 ${price} 元。`),
    };
  },
};

// ⑤ 比與比值
const ratioT = {
  id: '6a-ratio',
  name: '比與比值',
  gen(rng) {
    const form = rng.pick(['value', 'share', 'prop']);
    if (form === 'value') {
      let a, b;
      do { a = rng.int(2, 30); b = rng.int(2, 30); } while (a === b || gcd(a, b) === 1);
      const { choices, answer } = fracChoices(rng, [a, b], [[b, a], [a, a + b], [a + 1, b], [a, b + 1]]);
      return {
        text: `毛毛調了一杯檸檬水，用了 ${a} 匙檸檬汁和 ${b} 匙蜂蜜。檸檬汁和蜂蜜的比是 ${a} : ${b}。這個比的比值是多少？`,
        visual: `<div class="big-num sm">${a} : ${b}</div>`,
        choices,
        answer,
        hint: `a : b 的比值是 a ÷ b，寫成分數是 ${fl(a, b)}，記得約分。`,
        explain: `${a} : ${b} 的比值 = ${a} ÷ ${b} = ${fl(a, b)} = ${answer}。`,
        anim: (S) => animSteps(S, [
          { say: '比值就是前項除以後項：', eq: `${a} ÷ ${b} = ${fh(a, b)}` },
          { say: '約分：', eq: `= ${fvh(a, b)}` },
        ], `比值是 ${answer}。`),
      };
    }
    if (form === 'share') {
      const [p, q] = rng.sample(PUPS, 2);
      let x, y;
      do { x = rng.int(1, 7); y = rng.int(1, 7); } while (x === y || gcd(x, y) > 1);
      const u = rng.int(3, 15), T = (x + y) * u;
      return {
        text: `${nm(p)}和${nm(q)}一起去撿貝殼，一共撿了 ${T} 個。他們說好按照 ${x} : ${y} 來分。${nm(p)}可以分到幾個貝殼？`,
        visual: '',
        choices: numChoices(rng, x * u, [y * u, T / 2 === Math.floor(T / 2) ? T / 2 : x * u + u, x * T, u], { min: 1, max: 9999, unit: ' 個' }),
        answer: String(x * u),
        hint: `把 ${T} 個分成 ${x} + ${y} = ${x + y} 份，${nm(p)}拿其中的 ${x} 份。`,
        explain: `${T} ÷ ${x + y} = ${u}，${u} × ${x} = ${x * u} 個。`,
        anim: (S) => animSteps(S, [
          { say: '一共分成幾份？', eq: `${x} + ${y} = ${x + y}` },
          { say: '一份是：', eq: `${T} ÷ ${x + y} = ${u}` },
          { say: `${nm(p)}拿 ${x} 份：`, eq: `${u} × ${x} = ${x * u}` },
        ], `${nm(p)}分到 ${x * u} 個。`),
      };
    }
    let x, y;
    do { x = rng.int(2, 9); y = rng.int(2, 9); } while (x === y || gcd(x, y) > 1);
    const k = rng.int(2, 9);
    return {
      text: `小礫拌水泥，砂和水泥的比是 ${x} : ${y}。這次他用了 ${y * k} 桶水泥，要配幾桶砂，比例才會一樣？`,
      visual: `<div class="big-num sm">${x} : ${y} = □ : ${y * k}</div>`,
      choices: numChoices(rng, x * k, [y * k + (x - y), x + k, x * y * k, x * k + 1], { min: 1, max: 9999, unit: ' 桶' }),
      answer: String(x * k),
      hint: `${y * k} 是 ${y} 的幾倍？砂也要變成同樣的倍數。`,
      explain: `${y * k} ÷ ${y} = ${k}，${x} × ${k} = ${x * k} 桶。`,
      anim: (S) => animSteps(S, [
        { say: '後項變大了幾倍？', eq: `${y * k} ÷ ${y} = ${k}` },
        { say: '前項也乘一樣的倍數：', eq: `${x} × ${k} = ${x * k}` },
        { say: '寫成相等的比：', eq: `${x} : ${y} = ${x * k} : ${y * k}` },
      ], `要配 ${x * k} 桶砂。`),
    };
  },
};

// ⑥ 圓周長
const circumT = {
  id: '6a-circum',
  name: '圓周率與圓周長',
  gen(rng) {
    const form = rng.pick(['d', 'r', 'semi', 'wheel']);
    if (form === 'd' || form === 'r') {
      const r = rng.int(2, 20);
      const d = 2 * r;
      const C = r4(d * 3.14);
      return {
        text: form === 'd'
          ? `路馬要在一個直徑 ${d} 公分的圓形救生圈外面，繞一圈貼上反光膠帶。膠帶至少要多長？（圓周率用 3.14）`
          : `古威市長的圓形花圃，半徑是 ${r} 公尺。她要在花圃外圍繞一圈小柵欄。柵欄要幾公尺？（圓周率用 3.14）`,
        visual: circleSVG([form === 'd' ? { kind: 'd', ang: 20, label: `${d}` } : { kind: 'r', ang: 30, label: `${r}` }], { size: 150 }),
        ...decChoices(rng, C, [r * 3.14, r * r * 3.14, d * 3, C * 2], form === 'd' ? ' 公分' : ' 公尺'),
        hint: form === 'd' ? '圓周長 = 直徑 × 3.14。' : '圓周長 = 直徑 × 3.14 = 半徑 × 2 × 3.14。',
        explain: `${form === 'r' ? `${r} × 2 = ${d}，` : ''}${d} × 3.14 = ${fmt(C)}。`,
        anim: (S) => animSteps(S, [
          ...(form === 'r' ? [{ say: '先算直徑：', eq: `${r} × 2 = ${d}` }] : []),
          { say: '圓周長是直徑的 3.14 倍：', eq: `${d} × 3.14 = ${fmt(C)}` },
        ], `答案是 ${fmt(C)}。`),
      };
    }
    if (form === 'semi') {
      const d = rng.int(2, 10) * 2;
      const arc = r4(d * 3.14 / 2);
      const P = r4(arc + d);
      return {
        text: `灰灰用鐵絲做一個半圓形的拱門，直徑 ${d} 公分。拱門的外框包括彎彎的半圓和底下直直的直徑。一共要用幾公分的鐵絲？（圓周率用 3.14）`,
        visual: '',
        ...decChoices(rng, P, [arc, d * 3.14, arc + d / 2, P + d], ' 公分'),
        hint: '半圓的周長 = 圓周長的一半 + 直徑。別忘了直直的那一段！',
        explain: `${d} × 3.14 ÷ 2 = ${fmt(arc)}，${fmt(arc)} + ${d} = ${fmt(P)} 公分。`,
        anim: (S) => animSteps(S, [
          { say: '彎彎的部分是圓周長的一半：', eq: `${d} × 3.14 ÷ 2 = ${fmt(arc)}` },
          { say: '再加上直的直徑：', eq: `${fmt(arc)} + ${d} = ${fmt(P)}` },
        ], `要用 ${fmt(P)} 公分。`),
      };
    }
    const d = rng.int(4, 9) * 10;
    const n = rng.int(5, 20) * 10;
    const dist = r4(d * 3.14 * n / 100);
    return {
      text: `萊德的四輪車輪子直徑是 ${d} 公分。輪子轉了 ${n} 圈，車子往前開了幾公尺？（圓周率用 3.14）`,
      visual: '',
      ...decChoices(rng, dist, [dist * 100, dist / 2, d * n / 100, dist * 10], ' 公尺'),
      hint: '輪子轉一圈，車子就前進一個圓周長。最後把公分換成公尺。',
      explain: `${d} × 3.14 = ${fmt(d * 3.14)} 公分，× ${n} = ${fmt(d * 3.14 * n)} 公分 = ${fmt(dist)} 公尺。`,
      anim: (S) => animSteps(S, [
        { say: '轉一圈前進一個圓周長：', eq: `${d} × 3.14 = ${fmt(d * 3.14)} 公分` },
        { say: `轉 ${n} 圈：`, eq: `${fmt(d * 3.14)} × ${n} = ${fmt(d * 3.14 * n)} 公分` },
        { say: '換成公尺：', eq: `${fmt(d * 3.14 * n)} ÷ 100 = ${fmt(dist)}` },
      ], `前進了 ${fmt(dist)} 公尺。`),
    };
  },
};

// ⑦ 圓面積
const careaT = {
  id: '6a-carea',
  name: '圓面積',
  gen(rng) {
    const form = rng.pick(['r', 'd', 'quarter', 'ring']);
    if (form === 'r' || form === 'd') {
      const r = rng.int(2, 15);
      const A = r4(r * r * 3.14);
      return {
        text: form === 'r'
          ? `天天的直升機停機坪是圓形的，半徑 ${r} 公尺。她要把整個停機坪漆上黃色。要漆的面積是幾平方公尺？（圓周率用 3.14）`
          : `毛毛烤了一個直徑 ${2 * r} 公分的圓形大披薩。披薩的面積是幾平方公分？（圓周率用 3.14）`,
        visual: circleSVG([form === 'd' ? { kind: 'd', ang: 20, label: `${2 * r}` } : { kind: 'r', ang: 30, label: `${r}` }], { size: 150 }),
        ...decChoices(rng, A, [2 * r * 3.14, 4 * r * r * 3.14, r * 3.14, r * r], form === 'r' ? ' 平方公尺' : ' 平方公分'),
        hint: '圓面積 = 半徑 × 半徑 × 3.14。' + (form === 'd' ? '題目給的是直徑，要先除以 2！' : ''),
        explain: `${form === 'd' ? `${2 * r} ÷ 2 = ${r}，` : ''}${r} × ${r} × 3.14 = ${fmt(A)}。`,
        anim: (S) => animSteps(S, [
          ...(form === 'd' ? [{ say: '半徑是直徑的一半：', eq: `${2 * r} ÷ 2 = ${r}` }] : []),
          { say: '把圓切成很多小片拼起來，接近一個長方形，長是半個圓周、寬是半徑：', eq: '圓面積 = 半徑 × 半徑 × 3.14' },
          { say: '算出來：', eq: `${r} × ${r} × 3.14 = ${fmt(A)}` },
        ], `面積是 ${fmt(A)}。`),
      };
    }
    if (form === 'quarter') {
      const r = rng.int(1, 10) * 2;
      const A = r4(r * r * 3.14 / 4);
      return {
        text: `古威市長的院子角落有一塊四分之一圓的花圃，半徑 ${r} 公尺。花圃的面積是幾平方公尺？（圓周率用 3.14）`,
        visual: '',
        ...decChoices(rng, A, [r * r * 3.14, r * r * 3.14 / 2, r * 2 * 3.14 / 4, A * 2], ' 平方公尺'),
        hint: '先算整個圓的面積，再除以 4。',
        explain: `${r} × ${r} × 3.14 ÷ 4 = ${fmt(A)} 平方公尺。`,
        anim: (S) => animSteps(S, [
          { say: '整個圓：', eq: `${r} × ${r} × 3.14 = ${fmt(r * r * 3.14)}` },
          { say: '四分之一個：', eq: `${fmt(r * r * 3.14)} ÷ 4 = ${fmt(A)}` },
        ], `面積是 ${fmt(A)} 平方公尺。`),
      };
    }
    const R = rng.int(4, 12), r = rng.int(2, R - 1);
    const A = r4((R * R - r * r) * 3.14);
    return {
      text: `路馬的救生圈是一個圓環：外圈半徑 ${R} 公分，中間空心的部分半徑 ${r} 公分。救生圈的面（圓環）是幾平方公分？（圓周率用 3.14）`,
      visual: '',
      ...decChoices(rng, A, [(R - r) * (R - r) * 3.14, R * R * 3.14, (R * R + r * r) * 3.14, (R - r) * 2 * 3.14], ' 平方公分'),
      hint: '圓環面積 = 大圓面積 − 小圓面積。',
      explain: `${R} × ${R} × 3.14 − ${r} × ${r} × 3.14 = (${R * R} − ${r * r}) × 3.14 = ${fmt(A)} 平方公分。`,
      anim: (S) => animSteps(S, [
        { say: '大圓減掉中間的小圓：', eq: `${R} × ${R} × 3.14 − ${r} × ${r} × 3.14` },
        { say: '用分配律合起來算：', eq: `(${R * R} − ${r * r}) × 3.14 = ${R * R - r * r} × 3.14` },
        { say: '算出來：', eq: `= ${fmt(A)}` },
      ], `圓環面積是 ${fmt(A)} 平方公分。`),
    };
  },
};

// ⑧ 等量公理與方程式
const eqT = {
  id: '6a-equation',
  name: '等量公理與解題',
  gen(rng) {
    const form = rng.pick(['add', 'mul', 'two']);
    if (form === 'add') {
      const x = rng.int(15, 90), a = rng.int(12, 80);
      return {
        text: `阿奇的存錢筒原本有一些錢，今天媽媽又給他 ${a} 元，現在存錢筒裡有 ${x + a} 元。假設原本有 x 元，可以列出 x + ${a} = ${x + a}。x 是多少？`,
        visual: `<div class="big-num sm">x + ${a} = ${x + a}</div>`,
        choices: numChoices(rng, x, [x + 2 * a, x + a, a, x + 10], { min: 1, max: 9999, unit: ' 元' }),
        answer: String(x),
        hint: `等號兩邊同時減去 ${a}，等式還是成立。`,
        explain: `x + ${a} − ${a} = ${x + a} − ${a}，x = ${x}。`,
        anim: (S) => animSteps(S, [
          { say: '天平兩邊一樣重。兩邊同時拿走一樣多，還是平衡：', eq: `x + ${a} − ${a} = ${x + a} − ${a}` },
          { say: '算出來：', eq: `x = ${x}` },
        ], `原本有 ${x} 元。`),
      };
    }
    if (form === 'mul') {
      const x = rng.int(6, 40), k = rng.int(3, 9);
      return {
        text: `小礫買了 ${k} 個一樣的工具箱，一共付了 ${k * x * 5} 元。假設每個工具箱 x 元，可以列出 ${k} × x = ${k * x * 5}。每個工具箱幾元？`,
        visual: `<div class="big-num sm">${k} × x = ${k * x * 5}</div>`,
        choices: numChoices(rng, x * 5, [k * x * 5 - k, k * x * 5 * k, x * 5 + k, x * 5 + 5], { min: 1, max: 99999, unit: ' 元' }),
        answer: String(x * 5),
        hint: `等號兩邊同時除以 ${k}。`,
        explain: `${k} × x ÷ ${k} = ${k * x * 5} ÷ ${k}，x = ${x * 5}。`,
        anim: (S) => animSteps(S, [
          { say: `兩邊同時除以 ${k}，等式還是成立：`, eq: `${k} × x ÷ ${k} = ${k * x * 5} ÷ ${k}` },
          { say: '算出來：', eq: `x = ${x * 5}` },
        ], `每個 ${x * 5} 元。`),
      };
    }
    const x = rng.int(4, 30), k = rng.int(2, 6), b = rng.int(5, 40);
    const R = k * x + b;
    return {
      text: `萊德買了 ${k} 包狗餅乾和 1 瓶 ${b} 元的水，一共付了 ${R} 元。假設每包狗餅乾 x 元，可以列出 ${k} × x + ${b} = ${R}。每包狗餅乾幾元？`,
      visual: `<div class="big-num sm">${k} × x + ${b} = ${R}</div>`,
      choices: numChoices(rng, x, [(R + b) / k === Math.floor((R + b) / k) ? (R + b) / k : x + 3, R - b, Math.floor(R / k), x + 1], { min: 1, max: 9999, unit: ' 元' }),
      answer: String(x),
      hint: `先兩邊同時減 ${b}，再兩邊同時除以 ${k}。`,
      explain: `${k} × x = ${R} − ${b} = ${R - b}，x = ${R - b} ÷ ${k} = ${x}。`,
      anim: (S) => animSteps(S, [
        { say: `兩邊同時減 ${b}：`, eq: `${k} × x = ${R} − ${b} = ${R - b}` },
        { say: `兩邊同時除以 ${k}：`, eq: `x = ${R - b} ÷ ${k} = ${x}` },
      ], `每包 ${x} 元。`),
    };
  },
};

// ⑨ 縮圖與比例尺
const scaleT = {
  id: '6a-scale',
  name: '縮圖與比例尺',
  gen(rng) {
    const form = rng.pick(['real', 'map', 'enlarge']);
    if (form === 'real') {
      const s = rng.pick([1000, 5000, 10000, 20000, 50000]);
      const cm = rng.int(2, 15);
      const m = (cm * s) / 100;
      const km = m >= 1000;
      const v = km ? m / 1000 : m;
      return {
        text: `天天拿著冒險灣的地圖，地圖上的比例尺是 1 : ${s}。地圖上從瞭望塔到海灘是 ${cm} 公分，實際距離是幾${km ? '公里' : '公尺'}？`,
        visual: '',
        ...decChoices(rng, v, [v * 10, v / 10, v * 100, cm * s], km ? ' 公里' : ' 公尺'),
        hint: `比例尺 1 : ${s} 表示地圖上 1 公分是實際的 ${s} 公分。最後換單位。`,
        explain: `${cm} × ${s} = ${cm * s} 公分 = ${fmt(m)} 公尺${km ? ` = ${fmt(v)} 公里` : ''}。`,
        anim: (S) => animSteps(S, [
          { say: `地圖上 1 公分代表實際 ${s} 公分：`, eq: `${cm} × ${s} = ${cm * s} 公分` },
          { say: '換成公尺（÷ 100）：', eq: `${cm * s} ÷ 100 = ${fmt(m)} 公尺` },
          ...(km ? [{ say: '換成公里（÷ 1000）：', eq: `${fmt(m)} ÷ 1000 = ${fmt(v)} 公里` }] : []),
        ], `實際距離是 ${fmt(v)}${km ? ' 公里' : ' 公尺'}。`),
      };
    }
    if (form === 'map') {
      const s = rng.pick([100, 200, 500]);
      const cm = rng.int(2, 12);
      const m = (cm * s) / 100;
      return {
        text: `小礫要畫回收站的平面圖，回收站的長是 ${fmt(m)} 公尺。他用 1 : ${s} 的比例尺來畫。平面圖上的長要畫幾公分？`,
        visual: '',
        ...decChoices(rng, cm, [cm * 10, cm / 10, m * s, cm * 100], ' 公分'),
        hint: `先把 ${fmt(m)} 公尺換成公分，再除以 ${s}。`,
        explain: `${fmt(m)} 公尺 = ${cm * s} 公分，${cm * s} ÷ ${s} = ${cm} 公分。`,
        anim: (S) => animSteps(S, [
          { say: '先換成公分：', eq: `${fmt(m)} 公尺 = ${cm * s} 公分` },
          { say: `縮小成 ${fl(1, s)}：`, eq: `${cm * s} ÷ ${s} = ${cm}` },
        ], `要畫 ${cm} 公分。`),
      };
    }
    const a = rng.int(2, 9), b = rng.int(2, 9), k = rng.int(2, 4);
    return {
      text: `灰灰畫了一張長 ${a} 公分、寬 ${b} 公分的長方形設計圖，要放大成 ${k} 倍做成海報。放大後海報的面積是原本的幾倍？`,
      visual: '',
      choices: numChoices(rng, k * k, [k, k * 2, k * 3, k * k + 1], { min: 1, max: 99, unit: ' 倍' }),
      answer: String(k * k),
      hint: `長變成 ${k} 倍、寬也變成 ${k} 倍，面積是長 × 寬。`,
      explain: `放大後是 ${a * k} × ${b * k} = ${a * b * k * k}，原本是 ${a} × ${b} = ${a * b}，${a * b * k * k} ÷ ${a * b} = ${k * k} 倍。`,
      anim: (S) => animSteps(S, [
        { say: '原本面積：', eq: `${a} × ${b} = ${a * b}` },
        { say: `長和寬都放大 ${k} 倍：`, eq: `${a * k} × ${b * k} = ${a * b * k * k}` },
        { say: '面積是幾倍？', eq: `${a * b * k * k} ÷ ${a * b} = ${k * k}` },
      ], `面積是原本的 ${k * k} 倍。`),
    };
  },
};

// ⑩ 分數小數混合計算
const mixT = {
  id: '6a-fracmix',
  name: '分數與小數的四則運算',
  gen(rng) {
    const form = rng.pick(['left', 'decfrac']);
    if (form === 'left') {
      let a, b, c, d;
      do { b = rng.int(2, 6); a = rng.int(1, b - 1); d = rng.int(2, 6); c = rng.int(1, d - 1); } while (gcd(a, b) > 1 || gcd(c, d) > 1);
      const T = b * d * rng.int(2, 6);
      const used1 = (T * a) / b, rem = T - used1, used2 = (rem * c) / d;
      if (!Number.isInteger(used2)) return mixT.gen(rng);
      const ans = rem - used2;
      if (ans <= 0) return mixT.gen(rng);
      return {
        text: `古威市長有 ${T} 元。她先用全部的 ${fl(a, b)} 買了咕咕雞的新窩，再用剩下的 ${fl(c, d)} 買了飼料。最後還剩下幾元？`,
        visual: '',
        choices: numChoices(rng, ans, [T - used1 - (T * c) / d > 0 && Number.isInteger((T * c) / d) ? T - used1 - (T * c) / d : ans + 10, rem, used2, ans * 2], { min: 1, max: 99999, unit: ' 元' }),
        answer: String(ans),
        hint: `注意！第二次是用「剩下的」${fl(c, d)}，不是全部的。一步一步算。`,
        explain: `${T} × ${fl(a, b)} = ${used1}，剩 ${rem}；${rem} × ${fl(c, d)} = ${used2}，剩 ${rem} − ${used2} = ${ans} 元。`,
        anim: (S) => animSteps(S, [
          { say: `第一次用掉全部的 ${fl(a, b)}：`, eq: `${T} × ${fh(a, b)} = ${used1}` },
          { say: '剩下：', eq: `${T} − ${used1} = ${rem}` },
          { say: `第二次用掉剩下的 ${fl(c, d)}：`, eq: `${rem} × ${fh(c, d)} = ${used2}` },
          { say: '最後剩下：', eq: `${rem} − ${used2} = ${ans}` },
        ], `還剩 ${ans} 元。`),
      };
    }
    let b, a;
    do { b = rng.pick([2, 4, 5]); a = rng.int(1, b - 1); } while (gcd(a, b) > 1);
    const dv = rng.int(1, 9) / 10 + rng.int(1, 3);
    const x = r4(dv + a / b);
    const { choices, answer } = decChoices(rng, x, [dv + a, dv + a / 10, x + 1, dv * a / b], ' 公斤');
    return {
      text: `毛毛早上幫消防站搬了 ${fmt(dv)} 公斤的沙包，下午又搬了 ${fl(a, b)} 公斤。毛毛今天一共搬了幾公斤的沙包？（用小數回答）`,
      visual: `<div class="big-num sm">${fmt(dv)} + ${fh(a, b)}</div>`,
      choices,
      answer,
      hint: `先把 ${fl(a, b)} 化成小數：${a} ÷ ${b}。`,
      explain: `${fl(a, b)} = ${fmt(a / b)}，${fmt(dv)} + ${fmt(a / b)} = ${fmt(x)} 公斤。`,
      anim: (S) => animSteps(S, [
        { say: '把分數化成小數：', eq: `${fh(a, b)} = ${a} ÷ ${b} = ${fmt(a / b)}` },
        { say: '再相加：', eq: `${fmt(dv)} + ${fmt(a / b)} = ${fmt(x)}` },
      ], `一共 ${fmt(x)} 公斤。`),
    };
  },
};

export default [primeT, gcdLcm3, fracDiv, decDiv, ratioT, circumT, careaT, eqT, scaleT, mixT];
