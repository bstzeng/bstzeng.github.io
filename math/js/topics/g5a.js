// 五年級上學期：10 種題型（應用題）
import { numChoices, mixChoices, lab, nm, PUPS } from '../core.js';
import { fracShape } from '../art2.js';
import { quadSVG } from '../art4.js';
import { animSteps } from '../shared2.js';
import { animCompareRows } from '../shared3.js';
import { gcd, lcm, fl, fv, fvh, fvl, fh, fracChoices, fmt, decChoices, textChoices, shapeDims } from '../shared5.js';

const factors = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const pairs = (n) => factors(n).filter((d) => d * d <= n).map((d) => `${d} × ${n / d}`);
const isPrime = (n) => n > 1 && factors(n).length === 2;

// ① 因數與倍數
const factorT = {
  id: '5a-factor',
  name: '因數與倍數',
  gen(rng) {
    const form = rng.pick(['notFactor', 'count', 'multiple', 'prime']);
    if (form === 'notFactor') {
      const N = rng.pick([24, 30, 36, 40, 42, 48, 60, 72]);
      const fs = factors(N).filter((d) => d > 1 && d < N);
      const non = rng.pick(Array.from({ length: 14 }, (_, i) => i + 3).filter((d) => N % d));
      const right = `${non} 袋`;
      return {
        text: `路馬在海邊撿了 ${N} 個貝殼，想要全部平分裝進袋子裡，每袋裝的一樣多，而且一個都不能剩。下面哪一種袋數是做不到的？`,
        visual: '',
        ...textChoices(rng, right, rng.sample(fs, 3).map((d) => `${d} 袋`)),
        hint: `能剛好平分的袋數，一定是 ${N} 的因數。試試看 ${N} 除以每個選項，有沒有餘數。`,
        explain: `${N} ÷ ${non} 有餘數，${non} 不是 ${N} 的因數，所以裝 ${non} 袋會剩下。`,
        anim: (S) => animSteps(S, [
          { say: `先找出 ${N} 的所有因數，兩個兩個一組找：`, eq: pairs(N).join('，') },
          { say: `${N} 的因數有：`, eq: factors(N).join('、') },
          { say: `${non} 不在裡面：`, eq: `${N} ÷ ${non} = ${Math.floor(N / non)} … ${N % non}` },
        ], `所以 ${non} 袋做不到。`),
      };
    }
    if (form === 'count') {
      const N = rng.pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 45, 48]);
      const k = factors(N).length;
      return {
        text: `萊德要把 ${N} 位小朋友分成人數一樣多的隊伍，每個人都要分到隊伍裡。只分成 1 隊或分成 ${N} 隊也算一種分法。一共有幾種不同的分法？`,
        visual: '',
        choices: numChoices(rng, k, [k - 2, k + 1, Math.floor(k / 2), k - 1], { min: 1, max: 99, unit: ' 種' }),
        answer: String(k),
        hint: `能分成幾隊，就是找 ${N} 的因數有幾個。兩個兩個一組找，才不會漏掉。`,
        explain: `${N} 的因數有 ${factors(N).join('、')}，一共 ${k} 個，所以有 ${k} 種分法。`,
        anim: (S) => animSteps(S, [
          { say: `兩個數相乘等於 ${N} 的，兩個兩個一組找：`, eq: pairs(N).join('，') },
          { say: '把它們全部列出來：', eq: factors(N).join('、') },
        ], `一共 ${k} 個因數，就是 ${k} 種分法。`),
      };
    }
    if (form === 'multiple') {
      const a = rng.int(6, 13);
      const right = a * rng.int(3, 9);
      const wrongs = [right + 1, right - 2, right + a - 1, right + Math.floor(a / 2)].filter((x) => x % a);
      return {
        text: `天天每 ${a} 天要開直升機去山上巡邏一次。她第一次巡邏是在 1 月 ${a} 日，以後每 ${a} 天一次。下面哪一天，天天也要去巡邏？（都在 1、2、3 月裡，從 1 月 1 日開始算是第幾天）`,
        visual: '',
        ...textChoices(rng, `第 ${right} 天`, wrongs.map((x) => `第 ${x} 天`)),
        hint: `巡邏的日子都是 ${a} 的倍數。看看哪一個數可以被 ${a} 整除。`,
        explain: `${right} ÷ ${a} = ${right / a}，${right} 是 ${a} 的倍數，所以第 ${right} 天要巡邏。`,
        anim: (S) => animSteps(S, [
          { say: `巡邏的日子是 ${a} 的倍數：`, eq: Array.from({ length: Math.min(8, right / a + 1) }, (_, i) => a * (i + 1)).join('、') + '……' },
          { say: '驗算看看：', eq: `${right} ÷ ${a} = ${right / a}，沒有餘數` },
        ], `第 ${right} 天要巡邏。`),
      };
    }
    const P = rng.pick([23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79]);
    const C = rng.sample([21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 87, 91], 3);
    return {
      text: '灰灰在回收站的牆上寫了一個謎題：「我想到一個數，它的因數只有 1 和它自己兩個，這種數叫做質數。」下面哪一個數是質數？',
      visual: '',
      ...textChoices(rng, String(P), C.map(String)),
      hint: '試試看用 2、3、5、7 去除，如果都除不盡，它就是質數。',
      explain: `${P} 只有 1 和 ${P} 兩個因數，是質數。` + C.map((c) => `${c} = ${factors(c)[1]} × ${c / factors(c)[1]}`).join('，') + '，都不是質數。',
      anim: (S) => animSteps(S, [
        ...C.map((c) => ({ say: `${c} 可以拆開：`, eq: `${c} = ${factors(c)[1]} × ${c / factors(c)[1]}` })),
        { say: `${P} 用 2、3、5、7 都除不盡：`, eq: `${P} 的因數只有 1 和 ${P}` },
      ], `所以 ${P} 是質數。`),
    };
  },
};

// ② 公因數與公倍數
const gcdLcm = {
  id: '5a-gcdlcm',
  name: '公因數與公倍數',
  gen(rng) {
    const form = rng.pick(['gcd', 'lcm', 'tile']);
    if (form === 'gcd') {
      let g, a, b;
      do { g = rng.int(3, 9); a = g * rng.int(2, 7); b = g * rng.int(2, 7); } while (a === b || gcd(a, b) !== g);
      return {
        text: `古威市長有 ${a} 顆蘋果和 ${b} 顆橘子，要裝成一樣的禮物袋送給大家：每袋的蘋果一樣多，每袋的橘子也一樣多，全部都要裝完。最多可以裝成幾袋？`,
        visual: '',
        choices: numChoices(rng, g, [lcm(a, b), a + b, Math.min(a, b), g * 2], { min: 1, max: 999, unit: ' 袋' }),
        answer: String(g),
        hint: `袋數要同時是 ${a} 和 ${b} 的因數，也就是公因數。題目問最多，要找最大公因數。`,
        explain: `${a} 的因數：${factors(a).join('、')}；${b} 的因數：${factors(b).join('、')}。最大公因數是 ${g}，最多裝 ${g} 袋。`,
        anim: (S) => animSteps(S, [
          { say: `${a} 的因數：`, eq: factors(a).join('、') },
          { say: `${b} 的因數：`, eq: factors(b).join('、') },
          { say: '兩邊都有的是公因數，最大的是：', eq: `最大公因數 = ${g}` },
        ], `最多可以裝 ${g} 袋。`),
      };
    }
    let a, b;
    do { a = rng.int(3, 12); b = rng.int(3, 12); } while (a === b || lcm(a, b) === a * b && rng.chance(0.5) || lcm(a, b) > 60);
    const L = lcm(a, b);
    const mult = (x) => Array.from({ length: Math.min(8, L / x) }, (_, i) => x * (i + 1)).join('、');
    if (form === 'lcm') {
      return {
        text: `阿奇每 ${a} 天洗一次警車，毛毛每 ${b} 天洗一次消防車。今天兩個人剛好在同一天洗車，至少再過幾天，他們又會在同一天洗車？`,
        visual: '',
        choices: numChoices(rng, L, [a * b === L ? L + a : a * b, gcd(a, b), a + b, L * 2], { min: 1, max: 999, unit: ' 天' }),
        answer: String(L),
        hint: `要同時是 ${a} 和 ${b} 的倍數，也就是公倍數。問「至少」，要找最小公倍數。`,
        explain: `${a} 的倍數：${mult(a)}……；${b} 的倍數：${mult(b)}……。最小公倍數是 ${L}，至少再過 ${L} 天。`,
        anim: (S) => animSteps(S, [
          { say: `阿奇洗車的日子是 ${a} 的倍數：`, eq: mult(a) },
          { say: `毛毛洗車的日子是 ${b} 的倍數：`, eq: mult(b) },
          { say: '第一個兩邊都有的數：', eq: `最小公倍數 = ${L}` },
        ], `至少再過 ${L} 天。`),
      };
    }
    return {
      text: `小礫有很多塊長 ${a} 公分、寬 ${b} 公分的長方形磁磚，要用同一個方向排，拼成一個正方形，中間不能有空隙。拼出來的正方形，邊長最短是幾公分？`,
      visual: '',
      choices: numChoices(rng, L, [a * b === L ? L + b : a * b, gcd(a, b), a + b, L * 2], { min: 1, max: 999, unit: ' 公分' }),
      answer: String(L),
      hint: `正方形的邊長要剛好是 ${a} 的倍數，也要是 ${b} 的倍數。`,
      explain: `邊長要是 ${a} 和 ${b} 的公倍數，最小公倍數是 ${L}，所以最短 ${L} 公分。`,
      anim: (S) => animSteps(S, [
        { say: `橫的排，長度是 ${a} 的倍數：`, eq: mult(a) },
        { say: `直的排，長度是 ${b} 的倍數：`, eq: mult(b) },
        { say: '兩邊要一樣長，找最小公倍數：', eq: `${L} 公分` },
      ], `邊長最短是 ${L} 公分。`),
    };
  },
};

// ③ 約分、擴分與比大小
const fracSimp = {
  id: '5a-fracsimp',
  name: '約分、擴分與通分',
  gen(rng) {
    const form = rng.pick(['simp', 'equiv', 'cmp']);
    if (form === 'simp') {
      let n, d, g;
      do { d = rng.int(3, 9); n = rng.int(1, d - 1); g = rng.int(2, 6); } while (gcd(n, d) !== 1);
      const N = n * g, D = d * g;
      const half = gcd(N, D) % 2 === 0 && gcd(N, D) > 2 ? [N / 2, D / 2] : [N, D + 1];
      const { choices, answer } = fracChoices(rng, [n, d], [[N / 2 | 0, D / 2 | 0], [d, n + d], [n + 1, d], [n, d + 1]].concat([half]));
      return {
        text: `天天參加飛行測驗，一共有 ${D} 題，她答對了 ${N} 題。答對的題數占全部的 ${fl(N, D)}。這個分數約成最簡分數是多少？`,
        visual: `<div class="big-num sm">${fh(N, D)}</div>`,
        choices: choices.map((c) => ({ ...c, label: c.label })),
        answer,
        hint: `找出 ${N} 和 ${D} 的最大公因數，分子和分母同時除以它。`,
        explain: `${N} 和 ${D} 的最大公因數是 ${g}，${N} ÷ ${g} = ${n}，${D} ÷ ${g} = ${d}，所以是 ${fl(n, d)}。`,
        anim: (S) => animSteps(S, [
          { say: `${N} 和 ${D} 的最大公因數是 ${g}。`, eq: `最大公因數 = ${g}` },
          { say: `分子分母同時除以 ${g}：`, eq: `${fh(N, D)} = ${fh(n, d)}` },
        ], `最簡分數是 ${fl(n, d)}。`),
      };
    }
    if (form === 'equiv') {
      let n, d, m;
      do { d = rng.int(3, 9); n = rng.int(1, d - 1); m = rng.int(2, 6); } while (gcd(n, d) !== 1);
      const ans = n * m;
      return {
        text: `萊德把一個披薩平分成 ${d} 片，吃了 ${n} 片。毛毛把一樣大的披薩平分成 ${d * m} 片。毛毛要吃幾片，才會和萊德吃的一樣多？`,
        visual: `<div class="big-num sm">${fh(n, d)} = ${fh('□', d * m)}</div>`,
        choices: numChoices(rng, ans, [n + m, n * d, d * m - n, ans + 1], { min: 1, max: 99, unit: ' 片' }),
        answer: String(ans),
        hint: `${d * m} 是 ${d} 的幾倍？分子也要變成同樣的倍數。`,
        explain: `${d} × ${m} = ${d * m}，分子也乘 ${m}：${n} × ${m} = ${ans}，所以吃 ${ans} 片。`,
        anim: (S) => animSteps(S, [
          { say: `分母從 ${d} 變成 ${d * m}，乘了 ${m}：`, eq: `${d} × ${m} = ${d * m}` },
          { say: `分子也要乘 ${m}，大小才不變：`, eq: `${fh(n, d)} = ${fh(ans, d * m)}` },
        ], `毛毛要吃 ${ans} 片。`),
      };
    }
    let a, b, c, d;
    do { b = rng.int(3, 9); d = rng.int(3, 9); a = rng.int(1, b - 1); c = rng.int(1, d - 1); } while (b === d || gcd(a, b) > 1 || gcd(c, d) > 1 || a * d === b * c || Math.abs(a / b - c / d) > 0.25);
    const [p, q] = rng.sample(PUPS, 2);
    const L = lcm(b, d);
    const win = a * d > c * b ? nm(p) : nm(q);
    return {
      text: `${nm(p)}喝了一瓶果汁的 ${fl(a, b)}，${nm(q)}喝了同樣一瓶果汁的 ${fl(c, d)}。萊德想知道誰喝得比較多，可是兩個分數的分母不一樣。誰喝得比較多？`,
      visual: `<div class="big-num sm">${fh(a, b)} ○ ${fh(c, d)}</div>`,
      ...textChoices(rng, win, [nm(p), nm(q), '一樣多', '沒辦法比']),
      hint: '先通分，讓兩個分數的分母一樣，再比分子。',
      explain: `通分成分母 ${L}：${fl(a, b)} = ${fl((a * L) / b, L)}，${fl(c, d)} = ${fl((c * L) / d, L)}，${win}喝得比較多。`,
      anim: (S) => animSteps(S, [
        { say: `${b} 和 ${d} 的最小公倍數是 ${L}，都通分成分母 ${L}：`, eq: `${fh(a, b)} = ${fh((a * L) / b, L)}` },
        { say: '', eq: `${fh(c, d)} = ${fh((c * L) / d, L)}` },
        { say: '分母一樣，分子大的比較大：', eq: `${fh(Math.max((a * L) / b, (c * L) / d), L)} > ${fh(Math.min((a * L) / b, (c * L) / d), L)}` },
      ], `${win}喝得比較多。`),
    };
  },
};

// ④ 異分母分數加減
const fracAdd = {
  id: '5a-fracadd',
  name: '異分母分數的加減',
  gen(rng) {
    const add = rng.chance(0.55);
    let a, b, c, d;
    do { b = rng.int(2, 9); d = rng.int(2, 9); a = rng.int(1, b - 1); c = rng.int(1, d - 1); } while (b === d || gcd(a, b) > 1 || gcd(c, d) > 1 || (!add && a * d <= b * c) || lcm(b, d) > 36);
    const L = lcm(b, d), A = (a * L) / b, C = (c * L) / d;
    const R = add ? A + C : A - C;
    const text = add
      ? `毛毛要幫消防車的水箱加水。早上他加了 ${fl(a, b)} 桶水，下午又加了 ${fl(c, d)} 桶水。毛毛今天一共加了幾桶水？`
      : `小礫有一條 ${fl(a, b)} 公尺長的繩子，綁工具箱用掉了 ${fl(c, d)} 公尺。繩子還剩下幾公尺？`;
    const op = add ? '+' : '−';
    const naive = add ? [a + c, b + d] : [a - c > 0 ? a - c : a + c, Math.abs(b - d) || b + d];
    const { choices, answer } = fracChoices(rng, [R, L], [naive, [R, L * 2], [add ? a + c : Math.abs(a - c) || 1, L], [R + 1, L]]);
    return {
      text,
      visual: `<div class="big-num sm">${fh(a, b)} ${op} ${fh(c, d)}</div>`,
      choices,
      answer,
      hint: `分母不一樣不能直接${add ? '加' : '減'}。先通分成分母 ${L}，再${add ? '相加' : '相減'}，最後約分。`,
      explain: `${fl(a, b)} ${op} ${fl(c, d)} = ${fl(A, L)} ${op} ${fl(C, L)} = ${fl(R, L)} = ${answer}。`,
      anim: (S) => animSteps(S, [
        { say: `${b} 和 ${d} 的最小公倍數是 ${L}，先通分：`, eq: `${fh(a, b)} ${op} ${fh(c, d)} = ${fh(A, L)} ${op} ${fh(C, L)}` },
        { say: `分母一樣了，分子${add ? '相加' : '相減'}：`, eq: `= ${fh(R, L)}` },
        ...(answer !== fl(R, L) ? [{ say: '能約分或化成帶分數的要化簡：', eq: `= ${fvh(R, L)}` }] : []),
      ], `答案是 ${answer}。`),
    };
  },
};

// ⑤ 分數乘以整數、整數的幾分之幾
const fracMul = {
  id: '5a-fracmul',
  name: '分數乘以整數',
  gen(rng) {
    const form = rng.pick(['of', 'times']);
    if (form === 'of') {
      let d, n, per;
      do { d = rng.int(3, 9); n = rng.int(2, d - 1); per = rng.int(3, 12); } while (gcd(n, d) !== 1);
      const T = d * per, ans = n * per;
      return {
        text: `冒險灣的回收站收到 ${T} 個瓶子，灰灰說其中 ${fl(n, d)} 是塑膠瓶，其餘是玻璃瓶。塑膠瓶有幾個？`,
        visual: `<div class="big-num sm">${T} × ${fh(n, d)}</div>`,
        choices: numChoices(rng, ans, [per, T - ans, T * n, ans + per], { min: 1, max: 9999, unit: ' 個' }),
        answer: String(ans),
        hint: `${T} 的 ${fl(n, d)}：先把 ${T} 平分成 ${d} 份，再拿 ${n} 份。也就是 ${T} × ${fl(n, d)}。`,
        explain: `${T} × ${fl(n, d)} = ${T} ÷ ${d} × ${n} = ${per} × ${n} = ${ans} 個。`,
        anim: (S) => animSteps(S, [
          { say: `把 ${T} 平分成 ${d} 份，一份是：`, eq: `${T} ÷ ${d} = ${per}` },
          { say: `${fl(n, d)} 就是拿 ${n} 份：`, eq: `${per} × ${n} = ${ans}` },
        ], `塑膠瓶有 ${ans} 個。`),
      };
    }
    let d, n, k;
    do { d = rng.int(3, 12); n = rng.int(1, d - 1); k = rng.int(2, 9); } while (gcd(n, d) !== 1 || gcd(n * k, d) === 1 || (n * k) % d === 0);
    const { choices, answer } = fracChoices(rng, [n * k, d], [[n * k, d * k], [n + k, d], [n, d * k], [n * k + 1, d]]);
    return {
      text: `咕咕雞每天早上都要吃 ${fl(n, d)} 公斤的玉米。古威市長要出遠門 ${k} 天，請萊德準備好咕咕雞這幾天要吃的玉米。一共要準備幾公斤？`,
      visual: `<div class="big-num sm">${fh(n, d)} × ${k}</div>`,
      choices,
      answer,
      hint: '分數乘以整數：分母不變，分子乘整數。最後記得約分。',
      explain: `${fl(n, d)} × ${k} = ${fl(n * k, d)} = ${answer} 公斤。`,
      anim: (S) => animSteps(S, [
        { say: `分母不變，分子乘 ${k}：`, eq: `${fh(n, d)} × ${k} = ${fh(n * k, d)}` },
        { say: '約分，化成帶分數：', eq: `= ${fvh(n * k, d)}` },
      ], `一共要準備 ${answer} 公斤。`),
    };
  },
};

// ⑥ 多位小數
const PL = ['個位', '十分位', '百分位', '千分位'];
const dec3 = {
  id: '5a-dec3',
  name: '多位小數',
  gen(rng) {
    const form = rng.pick(['place', 'unit', 'cmp', 'shift']);
    if (form === 'place') {
      let ds;
      do { ds = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)]; } while (new Set(ds).size < 4);
      const x = `${ds[0]}.${ds[1]}${ds[2]}${ds[3]}`;
      const pos = rng.int(1, 3);
      const val = fmt(ds[pos] / 10 ** pos);
      const L = (p) => `${PL[p]}，代表 ${fmt(ds[pos] / 10 ** p)}`;
      return {
        text: `路馬用精密的秤量了一顆珍珠，重 ${x} 公克。萊德問：「${x} 裡面的 ${ds[pos]} 在哪一位？代表多少？」`,
        visual: `<div class="big-num sm">${x}</div>`,
        ...textChoices(rng, L(pos), [0, 1, 2, 3].filter((p) => p !== pos).map(L)),
        hint: '小數點後面依序是：十分位（0.1）、百分位（0.01）、千分位（0.001）。',
        explain: `${ds[pos]} 在${PL[pos]}，代表 ${ds[pos]} 個 ${fmt(1 / 10 ** pos)}，就是 ${val}。`,
        anim: (S) => animSteps(S, [
          { say: '小數點後面第一位是十分位，第二位是百分位，第三位是千分位。', eq: `${x}` },
          { say: `${ds[pos]} 在小數點後第 ${pos} 位：`, eq: `${PL[pos]}，${ds[pos]} × ${fmt(1 / 10 ** pos)} = ${val}` },
        ]),
      };
    }
    if (form === 'unit') {
      const g = rng.int(1001, 4999);
      if (g % 10 === 0) return dec3.gen(rng);
      const v = g / 1000;
      const kg = rng.chance(0.5);
      const unit = kg ? ' 公斤' : ' 公里';
      return {
        text: kg
          ? `小礫的新工具箱放在秤上，秤出來是 ${g} 公克。小礫想在箱子上貼標籤，用公斤來寫。工具箱重幾公斤？`
          : `阿奇從警察局跑到海邊，一共跑了 ${g} 公尺。他想記在跑步紀錄本上，用公里來寫。阿奇跑了幾公里？`,
        visual: '',
        ...decChoices(rng, v, [g / 100, g / 10000, Math.floor(g / 1000) + (g % 1000) / 10000], unit),
        hint: `1${kg ? ' 公斤 = 1000 公克' : ' 公里 = 1000 公尺'}，1 ${kg ? '公克' : '公尺'}就是 0.001 ${kg ? '公斤' : '公里'}。`,
        explain: `${g} ÷ 1000 = ${fmt(v)}，是 ${fmt(v)}${unit}。`,
        anim: (S) => animSteps(S, [
          { say: `1000 ${kg ? '公克是 1 公斤' : '公尺是 1 公里'}，所以要除以 1000：`, eq: `${g} ÷ 1000` },
          { say: '除以 1000，小數點往左移 3 位：', eq: `${g} ÷ 1000 = ${fmt(v)}` },
        ], `是 ${fmt(v)}${unit}。`),
      };
    }
    if (form === 'cmp') {
      const who = rng.sample(PUPS, 4);
      let v;
      do {
        const w = rng.int(1, 3), p = rng.int(1, 8), q = rng.int(1, 9), r = rng.int(1, 9);
        v = rng.shuffle([w * 1000 + p * 100 + q * 10 + r, w * 1000 + p * 100 + r * 10 + q, w * 1000 + p * 100 + q * 10, w * 1000 + q * 100 + p]).slice(0, 4);
      } while (new Set(v).size < 4);
      const mode = rng.pick(['max', 'min']);
      const best = mode === 'max' ? Math.max(...v) : Math.min(...v);
      const bi = v.indexOf(best);
      return {
        text: `冒險灣舉辦跳遠比賽，成績記到公尺的小數第三位：${who.map((p, i) => `${nm(p)} ${fmt(v[i] / 1000)} 公尺`).join('，')}。誰跳得${mode === 'max' ? '最遠' : '最近'}？`,
        visual: '',
        ...textChoices(rng, nm(who[bi]), who.map(nm)),
        hint: '小數點對齊，位數不夠的後面補 0，再從最左邊一位一位比。',
        explain: `補 0 後一位一位比，${mode === 'max' ? '最遠' : '最近'}的是 ${fmt(best / 1000)} 公尺，是${nm(who[bi])}。`,
        async anim(S) {
          await S.say('補 0 讓位數一樣多，再從最左邊比：');
          await animCompareRows(S, v.map((x) => (x / 1000).toFixed(3)), { mode, names: who.map(nm), places: PL });
          await S.eq(`${nm(who[bi])}：${fmt(best / 1000)} 公尺`);
        },
      };
    }
    const x = rng.int(101, 999) / 100;
    const k = rng.pick([10, 100, 1000]);
    const mul = rng.chance(0.5);
    const v = mul ? x * k : x / k;
    const z = String(k).length - 1;
    return {
      text: mul
        ? `一個救援徽章的材料費是 ${fmt(x)} 元。古威市長一次訂了 ${k} 個，一共要付多少元？`
        : `一大捆繩子長 ${fmt(x)} 公尺，小礫把它平分成 ${k} 段。每一段長幾公尺？`,
      visual: `<div class="big-num sm">${fmt(x)} ${mul ? '×' : '÷'} ${k}</div>`,
      ...decChoices(rng, v, mul ? [x * k * 10, x * k / 10, x / k] : [x / k * 10, x / k / 10, x * k], mul ? ' 元' : ' 公尺'),
      hint: `${mul ? '乘' : '除以'} ${k}，小數點往${mul ? '右' : '左'}移 ${z} 位。`,
      explain: `${fmt(x)} ${mul ? '×' : '÷'} ${k} = ${fmt(v)}，小數點往${mul ? '右' : '左'}移 ${z} 位。`,
      anim: (S) => animSteps(S, [
        { say: `${k} 後面有 ${z} 個 0，小數點往${mul ? '右' : '左'}移 ${z} 位：`, eq: `${fmt(x)} ${mul ? '×' : '÷'} ${k} = ${fmt(v)}` },
      ], `答案是 ${fmt(v)}。`),
    };
  },
};

// ⑦ 多邊形的內角和
const angleSum = {
  id: '5a-anglesum',
  name: '三角形與多邊形的內角和',
  gen(rng) {
    const form = rng.pick(['tri', 'quad', 'iso', 'poly']);
    if (form === 'tri') {
      let a, b;
      do { a = rng.int(5, 20) * 5; b = rng.int(4, 18) * 5; } while (a + b >= 170);
      const c = 180 - a - b;
      return {
        text: `灰灰用三根木條釘成一個三角形的屋頂。他量了兩個角，一個是 ${a} 度，另一個是 ${b} 度。第三個角是幾度？`,
        visual: '',
        choices: numChoices(rng, c, [360 - a - b, a + b, 90 - Math.abs(a - b) > 0 ? 90 - Math.abs(a - b) : c + 10, c + 5], { min: 1, max: 360, unit: ' 度' }),
        answer: String(c),
        hint: '三角形三個角加起來是 180 度。',
        explain: `180 − ${a} − ${b} = ${c} 度。`,
        anim: (S) => animSteps(S, [
          { say: '三角形的三個角撕下來拼在一起，剛好是一個平角：', eq: '三角形內角和 = 180 度' },
          { say: '減掉已知的兩個角：', eq: `180 − ${a} − ${b} = ${c}` },
        ], `第三個角是 ${c} 度。`),
      };
    }
    if (form === 'quad') {
      let a, b, c;
      do { a = rng.int(10, 30) * 5; b = rng.int(10, 30) * 5; c = rng.int(10, 30) * 5; } while (a + b + c >= 340 || a + b + c <= 200);
      const x = 360 - a - b - c;
      return {
        text: `小礫在工地做了一個四邊形的木框，四個角都不一樣大。他量出其中三個角是 ${a} 度、${b} 度和 ${c} 度。第四個角是幾度？`,
        visual: '',
        choices: numChoices(rng, x, [180 - a - b - c > 0 ? 180 - a - b - c : x + 90, x + 10, x - 10, 360 - a - b], { min: 1, max: 360, unit: ' 度' }),
        answer: String(x),
        hint: '四邊形可以切成 2 個三角形，內角和是 180 × 2 = 360 度。',
        explain: `360 − ${a} − ${b} − ${c} = ${x} 度。`,
        anim: (S) => animSteps(S, [
          { say: '畫一條對角線，四邊形切成 2 個三角形：', eq: '180 × 2 = 360' },
          { say: '減掉三個已知的角：', eq: `360 − ${a} − ${b} − ${c} = ${x}` },
        ], `第四個角是 ${x} 度。`),
      };
    }
    if (form === 'iso') {
      const top = rng.int(4, 28) * 5;
      if ((180 - top) % 2) return angleSum.gen(rng);
      const base = (180 - top) / 2;
      return {
        text: `天天要在直升機上貼一面等腰三角形的小旗子，兩條一樣長的邊夾的頂角是 ${top} 度。另外兩個底角一樣大，每一個底角是幾度？`,
        visual: '',
        choices: numChoices(rng, base, [180 - top, (360 - top) / 2, top, base + 10], { min: 1, max: 360, unit: ' 度' }),
        answer: String(base),
        hint: '三角形內角和 180 度；等腰三角形的兩個底角一樣大。',
        explain: `(180 − ${top}) ÷ 2 = ${base} 度。`,
        anim: (S) => animSteps(S, [
          { say: '兩個底角合起來是：', eq: `180 − ${top} = ${180 - top}` },
          { say: '兩個底角一樣大，平分：', eq: `${180 - top} ÷ 2 = ${base}` },
        ], `每個底角是 ${base} 度。`),
      };
    }
    const n = rng.int(5, 8);
    const NAME = { 5: '五邊形', 6: '六邊形', 7: '七邊形', 8: '八邊形' };
    const ans = (n - 2) * 180;
    return {
      text: `古威市長的新花圃是一個${NAME[n]}。萊德說：「從一個頂點畫對角線，就可以把它切成好幾個三角形。」這個${NAME[n]}的內角和是幾度？`,
      visual: '',
      choices: numChoices(rng, ans, [n * 180, (n - 1) * 180, n * 90, (n - 3) * 180], { min: 1, max: 9999, unit: ' 度' }),
      answer: String(ans),
      hint: `從一個頂點畫對角線，${n} 邊形可以切成 ${n} − 2 個三角形。`,
      explain: `切成 ${n - 2} 個三角形，180 × ${n - 2} = ${ans} 度。`,
      anim: (S) => animSteps(S, [
        { say: `從一個頂點畫對角線，${NAME[n]}可以切成幾個三角形？`, eq: `${n} − 2 = ${n - 2} 個` },
        { say: '每個三角形 180 度：', eq: `180 × ${n - 2} = ${ans}` },
      ], `內角和是 ${ans} 度。`),
    };
  },
};

// ⑧ 平行四邊形、三角形、梯形的面積
const areaT = {
  id: '5a-area',
  name: '平行四邊形、三角形與梯形面積',
  gen(rng) {
    const kind = rng.pick(['para', 'tri', 'trap', 'height']);
    if (kind === 'para') {
      const b = rng.int(6, 20), h = rng.int(4, 15), side = h + rng.int(2, 5);
      return {
        text: `阿奇要在警察局門口漆一塊平行四邊形的停車格，底是 ${b} 公尺，高是 ${h} 公尺，斜的那條邊是 ${side} 公尺。停車格的面積是幾平方公尺？`,
        visual: shapeDims('para', { b, h, side, unit: '公尺' }),
        choices: numChoices(rng, b * h, [b * side, (b * h) / 2 === Math.floor((b * h) / 2) ? (b * h) / 2 : b * h + b, 2 * (b + side), b * h + h], { min: 1, max: 9999, unit: ' 平方公尺' }),
        answer: String(b * h),
        hint: '平行四邊形面積 = 底 × 高。高是和底垂直的那條虛線，不是斜邊。',
        explain: `${b} × ${h} = ${b * h} 平方公尺。斜邊 ${side} 公尺用不到。`,
        anim: (S) => animSteps(S, [
          { say: '把平行四邊形左邊切下一個三角形，移到右邊，就變成長方形：', eq: '平行四邊形面積 = 底 × 高' },
          { say: '高是紅色虛線，不是斜邊：', eq: `${b} × ${h} = ${b * h}` },
        ], `面積是 ${b * h} 平方公尺。`),
      };
    }
    if (kind === 'tri') {
      let b, h;
      do { b = rng.int(6, 20); h = rng.int(4, 16); } while ((b * h) % 2);
      return {
        text: `天天做了一個三角形的風箏，底是 ${b} 公寸，高是 ${h} 公寸。她要在風箏的正面貼滿彩色紙。要貼的面積是幾平方公寸？`,
        visual: shapeDims('tri', { b, h, unit: '公寸' }),
        choices: numChoices(rng, (b * h) / 2, [b * h, b + h, (b * h) / 4 === Math.floor((b * h) / 4) ? (b * h) / 4 : b * h + 2, (b * h) / 2 + b], { min: 1, max: 9999, unit: ' 平方公寸' }),
        answer: String((b * h) / 2),
        hint: '兩個一樣的三角形可以拼成一個平行四邊形，所以三角形面積 = 底 × 高 ÷ 2。',
        explain: `${b} × ${h} ÷ 2 = ${(b * h) / 2} 平方公寸。`,
        anim: (S) => animSteps(S, [
          { say: '兩個一樣的三角形拼成一個平行四邊形：', eq: `${b} × ${h} = ${b * h}` },
          { say: '一個三角形是它的一半：', eq: `${b * h} ÷ 2 = ${(b * h) / 2}` },
        ], `要貼 ${(b * h) / 2} 平方公寸。`),
      };
    }
    if (kind === 'trap') {
      let top, b, h;
      do { top = rng.int(4, 12); b = top + rng.int(3, 10); h = rng.int(4, 12); } while (((top + b) * h) % 2);
      const A = ((top + b) * h) / 2;
      return {
        text: `古威市長的花圃是梯形的，上底 ${top} 公尺、下底 ${b} 公尺、高 ${h} 公尺。她要在整個花圃鋪上新的泥土。要鋪的面積是幾平方公尺？`,
        visual: shapeDims('trap', { b, h, top, unit: '公尺' }),
        choices: numChoices(rng, A, [(top + b) * h, top * b, b * h, A + h], { min: 1, max: 9999, unit: ' 平方公尺' }),
        answer: String(A),
        hint: '梯形面積 = (上底 + 下底) × 高 ÷ 2。',
        explain: `(${top} + ${b}) × ${h} ÷ 2 = ${A} 平方公尺。`,
        anim: (S) => animSteps(S, [
          { say: '兩個一樣的梯形倒過來拼，變成一個平行四邊形，底是上底加下底：', eq: `${top} + ${b} = ${top + b}` },
          { say: '平行四邊形面積：', eq: `${top + b} × ${h} = ${(top + b) * h}` },
          { say: '一個梯形是一半：', eq: `${(top + b) * h} ÷ 2 = ${A}` },
        ], `面積是 ${A} 平方公尺。`),
      };
    }
    let b, h;
    do { b = rng.int(4, 16); h = rng.int(3, 15); } while ((b * h) % 2);
    const A = (b * h) / 2;
    return {
      text: `路馬要做一面三角形的船帆，帆布的面積是 ${A} 平方公寸，三角形的底是 ${b} 公寸。這面船帆的高是幾公寸？`,
      visual: '',
      choices: numChoices(rng, h, [A / b === Math.floor(A / b) ? A / b : h + 2, A - b, h * 2, h + 1], { min: 1, max: 999, unit: ' 公寸' }),
      answer: String(h),
      hint: '底 × 高 ÷ 2 = 面積，所以 底 × 高 = 面積 × 2。',
      explain: `${A} × 2 = ${b * h}，${b * h} ÷ ${b} = ${h} 公寸。`,
      anim: (S) => animSteps(S, [
        { say: '三角形面積 = 底 × 高 ÷ 2，倒過來想：', eq: `${b} × □ ÷ 2 = ${A}` },
        { say: '先乘 2：', eq: `${b} × □ = ${A * 2}` },
        { say: '再除以底：', eq: `□ = ${A * 2} ÷ ${b} = ${h}` },
      ], `高是 ${h} 公寸。`),
    };
  },
};

// ⑨ 線對稱
const AXES = { 正方形: 4, 長方形: 2, 正三角形: 3, 等腰三角形: 1, 菱形: 2, 平行四邊形: 0, 正五邊形: 5, 正六邊形: 6 };
const QK = { 正方形: 'square', 長方形: 'rect', 菱形: 'rhombus', 平行四邊形: 'para' };
const symT = {
  id: '5a-sym',
  name: '線對稱圖形',
  gen(rng) {
    const form = rng.pick(['count', 'notSym', 'dist']);
    if (form === 'count') {
      const sh = rng.pick(Object.keys(AXES).filter((k) => AXES[k] > 0));
      const k = AXES[sh];
      return {
        text: `灰灰要把一張${sh}的色紙對折，折完兩邊要完全重疊。萊德問他：「這張${sh}色紙，一共有幾種這樣的折法？」也就是${sh}有幾條對稱軸？`,
        visual: QK[sh] ? quadSVG(QK[sh], { size: 130 }) : '',
        choices: numChoices(rng, k, [k * 2, k - 1 || 3, k + 1, 0], { min: 0, max: 12, unit: ' 條' }),
        answer: String(k),
        hint: '沿著對稱軸對折，兩邊要完全重疊。想想看：直的折、橫的折、斜的沿對角線折，可不可以？',
        explain: `${sh}有 ${k} 條對稱軸。`,
        anim: (S) => animSteps(S, [
          { say: '對稱軸就是對折後兩邊完全重疊的那條折線。', eq: '對折 → 完全重疊' },
          { say: `${sh}可以這樣折的有：`, eq: `${k} 條對稱軸` },
        ]),
      };
    }
    if (form === 'notSym') {
      const ok = rng.sample(['正方形', '長方形', '正三角形', '等腰三角形', '菱形', '圓形', '正六邊形'], 3);
      return {
        text: '古威市長要舉辦「對折剪紙」比賽，每個參賽作品對折以後，兩邊都要能完全重疊。下面哪一種形狀的作品不能參加比賽？',
        visual: '',
        ...textChoices(rng, '平行四邊形', ok),
        hint: '想想看，哪一個圖形怎麼對折，兩邊都沒辦法完全重疊？',
        explain: '平行四邊形不管怎麼對折（直的、橫的、沿對角線），兩邊都不會完全重疊，它不是線對稱圖形。',
        anim: (S) => animSteps(S, [
          { say: `${ok.join('、')}都可以找到對稱軸。`, eq: '可以對折重疊' },
          { say: '平行四邊形沿對角線對折，兩邊歪歪的，不會重疊：', eq: '平行四邊形不是線對稱圖形' },
        ]),
      };
    }
    const x = rng.int(3, 15);
    return {
      text: `天天畫了一隻左右對稱的蝴蝶，中間的身體就是對稱軸。左邊翅膀上有一個小圓點，離對稱軸 ${x} 公分。右邊翅膀上和它對稱的圓點，跟左邊這個圓點相距幾公分？`,
      visual: '',
      choices: numChoices(rng, 2 * x, [x, x + 2, 4 * x, x / 2 === Math.floor(x / 2) ? x / 2 : 3 * x], { min: 1, max: 99, unit: ' 公分' }),
      answer: String(2 * x),
      hint: '對稱點到對稱軸的距離一樣長。兩個點中間隔著對稱軸。',
      explain: `右邊的點也離對稱軸 ${x} 公分，兩點相距 ${x} + ${x} = ${2 * x} 公分。`,
      anim: (S) => animSteps(S, [
        { say: '線對稱圖形中，對稱點到對稱軸的距離一樣：', eq: `左邊 ${x} 公分，右邊也是 ${x} 公分` },
        { say: '兩個點中間隔著對稱軸，距離加起來：', eq: `${x} + ${x} = ${2 * x}` },
      ], `相距 ${2 * x} 公分。`),
    };
  },
};

// ⑩ 簡化計算（分配律）
const distT = {
  id: '5a-distrib',
  name: '運算規則與簡化計算',
  gen(rng) {
    const form = rng.pick(['near', 'common', 'expr']);
    if (form === 'near') {
      const off = rng.int(1, 3), p = 100 - off, k = rng.int(12, 48);
      const ans = p * k;
      return {
        text: `一件救援隊的 T 恤賣 ${p} 元，萊德要幫大家買 ${k} 件。阿奇說：「把 ${p} 想成 100 少 ${off}，就很好算！」一共要付多少元？`,
        visual: `<div class="big-num sm">${p} × ${k}</div>`,
        choices: numChoices(rng, ans, [100 * k - off, 100 * k + off * k, 100 * k, ans - 10], { min: 1, max: 99999, unit: ' 元' }),
        answer: String(ans),
        hint: `${p} × ${k} = (100 − ${off}) × ${k} = 100 × ${k} − ${off} × ${k}。`,
        explain: `100 × ${k} − ${off} × ${k} = ${100 * k} − ${off * k} = ${ans} 元。`,
        anim: (S) => animSteps(S, [
          { say: `把 ${p} 拆成 100 − ${off}：`, eq: `${p} × ${k} = (100 − ${off}) × ${k}` },
          { say: '用分配律，兩個都乘：', eq: `= 100 × ${k} − ${off} × ${k}` },
          { say: '算出來：', eq: `= ${100 * k} − ${off * k} = ${ans}` },
        ], `一共 ${ans} 元。`),
      };
    }
    if (form === 'common') {
      let a, b;
      do { a = rng.int(12, 88); b = 100 - a; } while (a === b);
      const k = rng.int(13, 49);
      return {
        text: `古威市長買了 ${a} 盒餅乾送給學校，又買了 ${b} 盒送給圖書館，每盒都是 ${k} 元。她想用最快的方法算出一共花了多少錢。一共是多少元？`,
        visual: `<div class="big-num sm">${k} × ${a} + ${k} × ${b}</div>`,
        choices: numChoices(rng, 100 * k, [k * a + b, 100 * k + k, k * 10, 100 + k], { min: 1, max: 99999, unit: ' 元' }),
        answer: String(100 * k),
        hint: `兩次都乘 ${k}，可以先把盒數加起來：${k} × (${a} + ${b})。`,
        explain: `${k} × ${a} + ${k} × ${b} = ${k} × (${a} + ${b}) = ${k} × 100 = ${100 * k} 元。`,
        anim: (S) => animSteps(S, [
          { say: `兩邊都有 ${k}，把盒數合起來：`, eq: `${k} × ${a} + ${k} × ${b} = ${k} × (${a} + ${b})` },
          { say: `${a} + ${b} 剛好是 100：`, eq: `= ${k} × 100 = ${100 * k}` },
        ], `一共 ${100 * k} 元。`),
      };
    }
    const a = rng.int(12, 40), b = rng.int(3, 9), c = rng.int(3, 9);
    if (b === c) return distT.gen(rng);
    const right = `${a} × (${b} + ${c})`;
    return {
      text: `毛毛每天早上跑 ${a} 圈、晚上也跑 ${a} 圈操場。這個月他早上跑了 ${b} 天，晚上跑了 ${c} 天。下面哪一個算式，和「${a} × ${b} + ${a} × ${c}」算出來的答案一樣？`,
      visual: '',
      ...textChoices(rng, right, [`${a} × ${b} × ${c}`, `${a} + ${b} × ${c}`, `(${a} + ${b}) × ${c}`, `${a} × ${b} + ${c}`]),
      hint: '分配律：a × b + a × c = a × (b + c)。',
      explain: `${a} × ${b} + ${a} × ${c} = ${a} × (${b} + ${c}) = ${a * (b + c)}。`,
      anim: (S) => animSteps(S, [
        { say: `早上 ${b} 個 ${a}，晚上 ${c} 個 ${a}，合起來是 ${b + c} 個 ${a}：`, eq: `${a} × ${b} + ${a} × ${c} = ${a} × (${b} + ${c})` },
        { say: '算算看是不是一樣：', eq: `${a * b} + ${a * c} = ${a} × ${b + c} = ${a * (b + c)}` },
      ]),
    };
  },
};

export default [factorT, gcdLcm, fracSimp, fracAdd, fracMul, dec3, angleSum, areaT, symT, distT];
