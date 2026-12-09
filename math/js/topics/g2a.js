// 二年級上學期：10 種題型
import { numChoices, mixChoices, lab, nm, KITS, PUPS, CAST, scene, pairOf } from '../core.js';
import { icon, clock, clockAt } from '../art.js';
import { htoHTML, ruler, polygonPts, polygonSVG } from '../art2.js';
import { sceneText } from '../story.js';
import { numStrip } from '../shared.js';
import { animColumn, animGroups, animHTO, animSteps, spinClock, countMinutes } from '../shared2.js';

const U = (k) => KITS[k].unit;
const N = (k) => KITS[k].noun;
const digits = (n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];

// ① 1000 以內的數
const num1000 = {
  id: '2a-num1000',
  name: '1000 以內的數',
  gen(rng) {
    const form = rng.pick(['blocks', 'words', 'digit', 'next']);
    let h = rng.int(1, 9), t = rng.int(0, 9), o = rng.int(0, 9);
    if (form === 'words') t = 0;
    if (t === o) o = (o + rng.int(1, 8)) % 10;
    const n = h * 100 + t * 10 + o;
    if (form === 'blocks') {
      if (h > 5) h = rng.int(1, 5);
      const n2 = h * 100 + t * 10 + o;
      return {
        text: '灰灰把瓶蓋 100 個排成一片、10 個排成一條。一共有幾個瓶蓋？',
        visual: htoHTML(h, t, o),
        choices: numChoices(rng, n2, [h * 100 + o * 10 + t, h + t + o, n2 + 100, n2 - 10], { min: 1, max: 999 }),
        answer: String(n2),
        hint: '一片是 100，一條是 10，一個是 1。先數片，再數條，最後數個。',
        explain: `${h} 個百、${t} 個十、${o} 個一，合起來是 ${n2}。`,
        anim: (S) => animHTO(S, h, t, o, { end: `一共有 ${n2} 個瓶蓋。` }),
      };
    }
    if (form === 'words') {
      if (!o) o = rng.int(1, 9);
      const n2 = h * 100 + o;
      return {
        text: `${o} 個一和 ${h} 個百合起來是多少？`,
        visual: '',
        choices: numChoices(rng, n2, [h * 10 + o, h * 100 + o * 10, o * 100 + h, h * 1000 + o], { min: 1, max: 9999 }),
        answer: String(n2),
        hint: '沒有十的時候，十位要寫 0 喔！',
        explain: `${h} 個百是 ${h * 100}，再加 ${o} 個一，是 ${n2}，十位是 0。`,
        anim: (S) => animHTO(S, h, 0, o, { intro: `百放在百位，一放在個位，十位沒有東西，要寫 0。`, end: `答案是 ${n2}。` }),
      };
    }
    if (form === 'digit') {
      const place = rng.pick([0, 1]);
      const d = [h, t || 5, o][place];
      const n2 = place === 0 ? n : h * 100 + (t || 5) * 10 + o;
      const val = place === 0 ? d * 100 : d * 10;
      return {
        text: `${n2} 裡面的「${d}」代表多少？`,
        visual: `<div class="big-num">${String(n2).split('').map((c, i) => (i === place ? `<u>${c}</u>` : c)).join('')}</div>`,
        choices: numChoices(rng, val, [d, place === 0 ? d * 10 : d * 100, d * 1000], { min: 1, max: 9999 }),
        answer: String(val),
        hint: '從右邊數：個位、十位、百位。這個數字在哪一位？',
        explain: `${d} 在${place === 0 ? '百位' : '十位'}，代表 ${d} 個${place === 0 ? '百' : '十'}，就是 ${val}。`,
        anim: (S) => animHTO(S, ...digits(n2), { intro: `${n2} 的 ${d} 在${place === 0 ? '百位' : '十位'}，看看它是幾${place === 0 ? '片' : '條'}。` }),
      };
    }
    const base = rng.pick([rng.int(1, 9) * 100 - 1, rng.int(1, 9) * 100, rng.int(1, 9) * 100 + 90 + rng.int(0, 9)]);
    const step = rng.pick([1, 1, 10, 100]);
    const up = base + step <= 999 && (base < 100 || rng.chance(0.6));
    const ans = up ? base + step : base - step;
    return {
      text: `古威市長發號碼牌，比 ${base} ${up ? '多' : '少'} ${step} 的號碼是多少？`,
      visual: `<div class="big-num sm">${base}</div>`,
      choices: numChoices(rng, ans, [up ? base - step : base + step, base + (up ? 1 : -1) * (step === 1 ? 10 : 1), Number(String(Math.floor(base / 10)) + String((base % 10) + (up ? 1 : -1)))], { min: 0, max: 1000 }),
      answer: String(ans),
      hint: step === 1 ? '注意！數到 9 再多 1，就要往前一位進位。' : `${step === 10 ? '十位' : '百位'}要${up ? '多' : '少'} 1。`,
      explain: `${base} ${up ? '+' : '−'} ${step} = ${ans}。`,
      async anim(S) {
        const lo = Math.max(0, ans - 2 * (step === 1 ? 1 : step)), hi = lo + 4 * step;
        const el = S.html(`<div class="strip">${[0, 1, 2, 3, 4].map((i) => `<span class="cell" data-v="${lo + i * step}">${lo + i * step}</span>`).join('')}</div>`);
        const at = (v) => el.querySelector(`[data-v="${v}"]`);
        await S.say(`${step === 1 ? '一個一個' : step === 10 ? '十個十個' : '一百一百'}數，先找到 ${base}。`);
        at(base)?.classList.add('hl2');
        await S.say(`往${up ? '右' : '左'}走一格：`, 100);
        at(ans)?.classList.add('hl');
        await S.say(`答案是 ${ans}。`);
      },
    };
  },
};

// 二位數加減的出題
function carryPair(rng) {
  let a, b;
  do {
    a = rng.int(12, 79);
    b = rng.int(12, 89 - a + 9);
  } while ((a % 10) + (b % 10) < 10 || a + b > 99);
  return [a, b];
}
function borrowPair(rng) {
  let a, b;
  do {
    a = rng.int(31, 98);
    b = rng.int(12, a - 10);
  } while (a % 10 >= b % 10 || Math.floor(a / 10) <= Math.floor(b / 10));
  return [a, b];
}
const colAbsDiff = (a, b) => Math.abs(Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs((a % 10) - (b % 10));

// ② 二位數加法（進位）
const add2 = {
  id: '2a-add',
  name: '二位數的加法',
  gen(rng) {
    const [a, b] = carryPair(rng);
    const s = a + b;
    const form = rng.pick(['story', 'story', 'plain', 'digit']);
    if (form === 'digit') {
      const t = Math.floor(a / 10);
      const vis = `${t}□ + ${b} = ${s}`;
      return {
        text: `${vis}，□ 裡是多少？`,
        visual: `<div class="big-num sm">${vis}</div>`,
        choices: numChoices(rng, a % 10, [(a % 10) + 1, (s % 10), Math.abs((s % 10) - (b % 10))], { min: 0, max: 9 }),
        answer: String(a % 10),
        hint: `個位加起來要變成 ${s % 10} 或是 1${s % 10}，想一想 □ + ${b % 10} 會是多少？`,
        explain: `${a} + ${b} = ${s}，所以 □ 是 ${a % 10}。`,
        anim: (S) => animColumn(S, a, b, '+', { intro: `把 □ 換成 ${a % 10} 試試看：`, end: `所以 □ 是 ${a % 10}。` }),
      };
    }
    let text;
    if (form === 'plain') text = `${a} + ${b} = ？`;
    else text = sceneText(scene(rng), 'add', { a, b });
    return {
      text,
      visual: form === 'plain' ? '' : `<div class="big-num sm">${a} + ${b}</div>`,
      choices: numChoices(rng, s, [s - 10, s + 10, s + 1], { min: 0, max: 200 }),
      answer: String(s),
      hint: '個位加起來超過 10 了，記得要進位到十位喔！',
      explain: `個位 ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}，寫 ${s % 10} 進 1；十位 ${Math.floor(a / 10)} + ${Math.floor(b / 10)} + 1 = ${Math.floor(s / 10)}。答案是 ${s}。`,
      anim: (S) => animColumn(S, a, b, '+'),
    };
  },
};

// ③ 二位數減法（退位）
const sub2 = {
  id: '2a-sub',
  name: '二位數的減法',
  gen(rng) {
    const [a, b] = borrowPair(rng);
    const r = a - b;
    const form = rng.pick(['story', 'story', 'plain', 'check']);
    if (form === 'check') {
      const wrong = colAbsDiff(a, b);
      return {
        text: `毛毛算 ${a} − ${b}，算出來是 ${wrong}。正確的答案應該是多少？`,
        visual: `<div class="big-num sm">${a} − ${b}</div>`,
        choices: numChoices(rng, r, [wrong, r + 10, r - 1], { min: 0, max: 99 }),
        answer: String(r),
        hint: `個位 ${a % 10} 不夠減 ${b % 10}，不能倒過來用 ${b % 10} − ${a % 10}，要向十位借 1。`,
        explain: `毛毛把個位倒過來減了。正確是：${a} − ${b} = ${r}。`,
        anim: (S) => animColumn(S, a, b, '−', { intro: `毛毛用大的減小的，這樣不對。我們重新算一次：` }),
      };
    }
    let text;
    if (form === 'plain') text = `${a} − ${b} = ？`;
    else text = sceneText(scene(rng), 'sub', { a, b });
    return {
      text,
      visual: form === 'plain' ? '' : `<div class="big-num sm">${a} − ${b}</div>`,
      choices: numChoices(rng, r, [colAbsDiff(a, b), r + 10, r + 1], { min: 0, max: 99 }),
      answer: String(r),
      hint: `個位 ${a % 10} 不夠減 ${b % 10}，要向十位借 1 個十。`,
      explain: `個位借 1 變成 ${(a % 10) + 10} − ${b % 10} = ${(a % 10) + 10 - (b % 10)}；十位 ${Math.floor(a / 10) - 1} − ${Math.floor(b / 10)} = ${Math.floor(r / 10)}。答案是 ${r}。`,
      anim: (S) => animColumn(S, a, b, '−'),
    };
  },
};

// ④ 加減兩步驟應用題
const word2 = {
  id: '2a-word',
  name: '加減應用題',
  gen(rng) {
    const form = rng.pick(['compareSum', 'startUnknown', 'changeUnknown', 'two']);
    if (form === 'compareSum') {
      const { p, q, kit } = pairOf(rng);
      const a = rng.int(25, 60), d = rng.int(5, 19), less = rng.chance(0.6);
      const b = less ? a - d : a + d;
      const tot = a + b;
      return {
        text: `${nm(p)}有 ${a} ${U(kit)}${N(kit)}，${nm(q)}比${nm(p)}${less ? '少' : '多'} ${d} ${U(kit)}。他們兩個一共有幾${U(kit)}？`,
        visual: `<div class="big-icon">${icon(kit)}</div>`,
        choices: numChoices(rng, tot, [b, a + d + a === tot ? a - d + a : a + d + a, a + d, tot + 10], { min: 0, max: 200 }),
        answer: String(tot),
        hint: `要先算出${nm(q)}有幾${U(kit)}，再把兩個人的加起來。`,
        explain: `${nm(q)}有 ${a} ${less ? '−' : '+'} ${d} = ${b}，一共 ${a} + ${b} = ${tot}。`,
        anim: (S) => animSteps(S, [
          { say: `第一步：先算${nm(q)}有幾${U(kit)}。${nm(q)}比較${less ? '少' : '多'}，用${less ? '減' : '加'}的。`, eq: `${a} ${less ? '−' : '+'} ${d} = ${b}` },
          { say: '第二步：把兩個人的合起來。', eq: `${a} + ${b} = ${tot}` },
        ], `一共有 ${tot} ${U(kit)}。`),
      };
    }
    const sc = scene(rng);
    const u = U(sc.kit);
    if (form === 'startUnknown') {
      const b = rng.int(13, 39), r = rng.int(14, 49), a = r + b;
      return {
        text: sceneText(sc, 'startUnknown', { b, c: r }),
        visual: `<div class="big-num sm">□ − ${b} = ${r}</div>`,
        choices: numChoices(rng, a, [r - b > 0 ? r - b : r + 10, a - 10, a + 1], { min: 0, max: 200 }),
        answer: String(a),
        hint: '原本的比較多，要把剩下的和拿走的加回去。',
        explain: `原本 = 剩下的 + 拿走的：${r} + ${b} = ${a}。`,
        anim: (S) => animSteps(S, [
          { say: `最後剩下 ${r} ${u}，拿走了 ${b} ${u}。` },
          { say: '原本的 = 剩下的 + 拿走的。', eq: `${r} + ${b} = ${a}` },
        ], `原本有 ${a} ${u}。`),
      };
    }
    if (form === 'changeUnknown') {
      const a = rng.int(18, 45), b = rng.int(13, 99 - a), c = a + b;
      return {
        text: sceneText(sc, 'addUnknown', { a, c }),
        visual: `<div class="big-num sm">${a} + □ = ${c}</div>`,
        choices: numChoices(rng, b, [a + c > 200 ? b + 10 : a + c, b + 10, b - 1], { min: 0, max: 200 }),
        answer: String(b),
        hint: `從 ${a} 變成 ${c}，多出來的是多少？用 ${c} − ${a}。`,
        explain: `${c} − ${a} = ${b}。`,
        anim: (S) => animColumn(S, c, a, '−', { intro: `多出來的 = 現在的 − 原本的。`, end: `所以是 ${b} ${u}。` }),
      };
    }
    const subFirst = rng.chance(0.5);
    let a, b, c, r, text, steps;
    if (subFirst) {
      a = rng.int(40, 80); b = rng.int(12, a - 15); c = rng.int(11, 99 - (a - b)); r = a - b + c;
      text = sceneText(sc, 'subAdd', { a, b, c });
      steps = [{ say: '先算少掉以後剩下多少。', eq: `${a} − ${b} = ${a - b}` }, { say: '再加上後來多的。', eq: `${a - b} + ${c} = ${r}` }];
    } else {
      a = rng.int(20, 50); b = rng.int(11, 40); c = rng.int(12, a + b - 5); r = a + b - c;
      text = sceneText(sc, 'addSub', { a, b, c });
      steps = [{ say: '先算加起來有多少。', eq: `${a} + ${b} = ${a + b}` }, { say: '再減掉後來少的。', eq: `${a + b} − ${c} = ${r}` }];
    }
    return {
      text,
      visual: `<div class="big-icon">${icon(sc.kit)}</div>`,
      choices: numChoices(rng, r, [subFirst ? a - b : a + b, subFirst ? a + b - c : a - b + c, r + 10], { min: 0, max: 200 }),
      answer: String(r),
      hint: '有兩個步驟：先算第一次變化，再算第二次變化。',
      explain: steps.map((s) => s.eq).join('，') + '。',
      anim: (S) => animSteps(S, steps, `答案是 ${r} ${u}。`),
    };
  },
};

// ⑤ 公分
const OBJS = [
  { n: '一枝鉛筆', cm: 15, alt: ['15 公尺', '1 公分', '150 公分'] },
  { n: '一塊橡皮擦', cm: 4, alt: ['4 公尺', '40 公分', '400 公分'] },
  { n: '一本數學課本', cm: 26, alt: ['26 公尺', '2 公分', '260 公分'] },
  { n: '一根迴紋針', cm: 3, alt: ['3 公尺', '30 公分', '300 公分'] },
  { n: '一張書桌的寬', cm: 60, alt: ['60 公尺', '6 公分', '600 公分'] },
  { n: '一個一年級小朋友的身高', cm: 120, alt: ['120 公尺', '12 公分', '1200 公分'] },
];
const cmT = {
  id: '2a-cm',
  name: '公分與尺',
  gen(rng) {
    const form = rng.pick(['zero', 'offset', 'offset', 'guess', 'calc']);
    if (form === 'zero' || form === 'offset') {
      const L = rng.int(3, 9);
      const f = form === 'zero' ? 0 : rng.int(1, 4);
      const max = Math.min(13, f + L + rng.int(1, 3));
      const obj = rng.pick(['阿奇的警哨繩', '小礫的木棒', '天天的緞帶', '毛毛的水管']);
      const vis = ruler(max, { from: f, to: f + L });
      return {
        text: `用尺量${obj}，${obj}有幾公分長？`,
        visual: `<div class="ruler-wrap">${vis}</div>`,
        choices: numChoices(rng, L, f ? [f + L, f, L + 1] : [L + 1, L - 1, max], { min: 1, max: 20, unit: ' 公分' }),
        answer: String(L),
        hint: f ? `沒有從 0 開始量喔！要算從 ${f} 到 ${f + L} 中間有幾個 1 公分。` : '從 0 開始量，看尾巴對到幾。',
        explain: f ? `從 ${f} 量到 ${f + L}，中間有 ${L} 個 1 公分，${f + L} − ${f} = ${L}。` : `從 0 量到 ${L}，是 ${L} 公分。`,
        async anim(S) {
          const el = S.html(`<div class="ruler-wrap">${vis}</div>`);
          const svg = el.querySelector('svg');
          await S.say(`${obj}的頭對到 ${f}，尾巴對到 ${f + L}。`);
          const u = 24, pad = 14;
          for (let i = 0; i < L; i++) {
            svg.insertAdjacentHTML('beforeend', `<g class="pop"><rect x="${pad + (f + i) * u + 2}" y="60" width="${u - 4}" height="8" rx="3" fill="#43a047"/><text x="${pad + (f + i + 0.5) * u}" y="88" text-anchor="middle" font-size="11" font-weight="900" fill="#2e7d32">${i + 1}</text></g>`);
            await S.wait(300);
          }
          if (f) await S.eq(`${f + L} − ${f} = ${L}`);
          await S.say(`中間有 ${L} 個 1 公分，所以是 ${L} 公分。`);
        },
      };
    }
    if (form === 'guess') {
      const o = rng.pick(OBJS);
      return {
        text: `${o.n}大約有多長？`,
        visual: '',
        choices: mixChoices(rng, lab(`${o.cm} 公分`), o.alt.map((x) => lab(x))),
        answer: `${o.cm} 公分`,
        hint: '想想看 1 公分大約是一根小指頭那麼寬，1 公尺大約是張開手臂那麼長。',
        explain: `${o.n}大約是 ${o.cm} 公分。`,
        async anim(S) {
          S.html(ruler(10, { from: 0, to: 1, label: '' }), 'ruler-wrap');
          await S.say('1 公分很短，大約是一根小指頭的寬度。');
          await S.say('1 公尺是 100 公分，大約是張開手臂那麼長。');
          await S.say(`${o.n}，用公分來量最合適，大約是 ${o.cm} 公分。`);
        },
      };
    }
    const [p, q] = rng.sample(PUPS, 2);
    const a = rng.int(18, 60), d = rng.int(5, 15), shorter = rng.chance(0.5);
    const b = shorter ? a - d : a + d;
    return {
      text: `${nm(p)}的緞帶長 ${a} 公分，${nm(q)}的緞帶比${nm(p)}的${shorter ? '短' : '長'} ${d} 公分。${nm(q)}的緞帶長幾公分？`,
      visual: '',
      choices: numChoices(rng, b, [shorter ? a + d : a - d, d, b + 10], { min: 1, max: 200, unit: ' 公分' }),
      answer: String(b),
      hint: `${nm(q)}的比較${shorter ? '短' : '長'}，所以要用${shorter ? '減' : '加'}的。`,
      explain: `${a} ${shorter ? '−' : '+'} ${d} = ${b}，是 ${b} 公分。`,
      anim: (S) => animSteps(S, [{ say: `${nm(q)}的比${nm(p)}的${shorter ? '短' : '長'} ${d} 公分。`, eq: `${a} ${shorter ? '−' : '+'} ${d} = ${b}` }], `${nm(q)}的緞帶長 ${b} 公分。`),
    };
  },
};

// 分組的圖
export const grpsHTML = (kit, per, groups) => `<div class="grps">${`<div class="grp">${icon(kit).repeat(per)}</div>`.repeat(groups)}</div>`;

// ⑥ 乘法的意義
const mulMean = {
  id: '2a-mulmean',
  name: '乘法的意義',
  gen(rng) {
    const form = rng.pick(['picture', 'repeat', 'times', 'story']);
    const per = rng.int(2, 6), g = rng.int(2, 5);
    const kit = rng.pick(['apple', 'egg', 'bone', 'shell']);
    const tray = { apple: '盤', egg: '盒', bone: '包', shell: '籃' }[kit];
    if (form === 'picture') {
      const right = `${per} × ${g}`;
      return {
        text: `每${tray}有 ${per} ${U(kit)}${N(kit)}，有 ${g} ${tray}。哪一個算式可以算出一共有幾${U(kit)}？`,
        visual: grpsHTML(kit, per, g),
        choices: mixChoices(rng, lab(right), [`${per} + ${g}`, `${per} × ${g + 1}`, `${per + 1} × ${g}`, `${per} × ${per}`].map((x) => lab(x))),
        answer: right,
        hint: `每${tray}一樣多，${per} 個一數，數了 ${g} 次，可以寫成「${per} ×（幾）」。`,
        explain: `${per} 個一數，有 ${g} ${tray}，就是 ${per} × ${g} = ${per * g}。`,
        anim: (S) => animGroups(S, kit, per, g, { unit: U(kit), end: `${per} × ${g}，就是 ${g} 個 ${per}。` }),
      };
    }
    if (form === 'repeat') {
      const expr = Array(g + 1).fill(per).join(' + ');
      const k = g + 1;
      const right = `${per} × ${k}`;
      return {
        text: `${expr} 可以寫成哪一個乘法算式？`,
        visual: '',
        choices: mixChoices(rng, lab(right), [`${per} × ${k + 1}`, `${per} + ${k}`, `${k} × ${k}`, `${per} × ${k - 1}`].map((x) => lab(x))),
        answer: right,
        hint: `數數看，有幾個 ${per} 加在一起？`,
        explain: `有 ${k} 個 ${per} 加在一起，就是 ${per} × ${k}。`,
        anim: (S) => animGroups(S, 'dot', per, k, { intro: `數一數有幾個 ${per}：`, end: `${k} 個 ${per}，寫成 ${per} × ${k}。` }),
      };
    }
    if (form === 'times') {
      const x = rng.int(2, 9), y = rng.int(2, 5);
      return {
        text: `${x} 的 ${y} 倍是多少？`,
        visual: '',
        choices: numChoices(rng, x * y, [x + y, x * (y + 1), x * (y - 1)], { min: 1, max: 100 }),
        answer: String(x * y),
        hint: `「${x} 的 ${y} 倍」就是 ${y} 個 ${x}。`,
        explain: `${x} 的 ${y} 倍 = ${x} × ${y} = ${x * y}。`,
        anim: (S) => animGroups(S, 'dot', x, y, { intro: `${x} 的 ${y} 倍，就是 ${y} 個 ${x}。` }),
      };
    }
    const t = rng.pick([
      { per: 4, kit: 'wheel', unit: '個', text: (n) => `每輛救援車有 4 個輪子。${n} 輛救援車一共有幾個輪子？` },
      { per: 4, kit: 'paw', unit: '隻', text: (n) => `每隻狗狗有 4 隻腳。${n} 隻狗狗一共有幾隻腳？` },
      { per: 2, kit: 'paw', unit: '隻', text: (n) => `每隻咕咕雞有 2 隻腳。${n} 隻雞一共有幾隻腳？` },
      { per: 3, kit: 'wheel', unit: '個', text: (n) => `每輛三輪車有 3 個輪子。${n} 輛三輪車一共有幾個輪子？` },
    ]);
    const n = rng.int(2, 6);
    return {
      text: t.text(n),
      visual: '',
      choices: numChoices(rng, t.per * n, [t.per + n, t.per * (n + 1), t.per * (n - 1)], { min: 1, max: 100 }),
      answer: String(t.per * n),
      hint: `每一份都是 ${t.per}，有 ${n} 份，用乘法算。`,
      explain: `${t.per} × ${n} = ${t.per * n}。`,
      anim: (S) => animGroups(S, t.kit, t.per, n, { unit: t.unit, end: `一共有 ${t.per * n} ${t.unit}。` }),
    };
  },
};

// ⑦⑧ 乘法九九
const TABLES = {
  2: { kit: 'wheel', u: '個', text: (n) => `萊德的腳踏車隊有 ${n} 輛腳踏車，每輛有 2 個輪子。一共有幾個輪子？` },
  5: { kit: 'bone', u: '塊', text: (n) => `小礫買了 ${n} 包狗狗餅乾，每包有 5 塊。一共有幾塊？` },
  4: { kit: 'paw', u: '隻', text: (n) => `${n} 隻狗狗一起去巡邏，每隻狗狗有 4 隻腳。一共有幾隻腳？` },
  8: { kit: 'star', u: '個', text: (n) => `天天收集了 ${n} 張貼紙卡，每張有 8 個星星。一共有幾個星星？` },
  3: { kit: 'wheel', u: '個', text: (n) => `古威市長借來 ${n} 輛三輪車，每輛有 3 個輪子。一共有幾個輪子？` },
  6: { kit: 'egg', u: '顆', text: (n) => `咕咕雞的蛋裝成 ${n} 盒，每盒 6 顆。一共有幾顆蛋？` },
  9: { kit: 'cone', u: '個', text: (n) => `阿奇擺了 ${n} 排交通錐，每排 9 個。一共有幾個交通錐？` },
  7: { kit: 'star', u: '天', text: (n) => `路馬每天都去海邊練習，一個星期有 7 天。${n} 個星期是幾天？` },
};
function mulTable(id, name, list) {
  return {
    id,
    name,
    gen(rng) {
      const per = rng.pick(list);
      const T = TABLES[per];
      const n = rng.int(3, 9);
      const P = per * n;
      const form = rng.pick(['story', 'story', 'blank', 'more']);
      if (form === 'blank') {
        return {
          text: `${per} × □ = ${P}，□ 裡是多少？`,
          visual: `<div class="big-num sm">${per} × □ = ${P}</div>`,
          choices: numChoices(rng, n, [n + 1, n - 1, P - per], { min: 1, max: 99 }),
          answer: String(n),
          hint: `背背 ${per} 的乘法：${per} × 1 = ${per}、${per} × 2 = ${per * 2}……哪一個是 ${P}？`,
          explain: `${per} × ${n} = ${P}，所以 □ 是 ${n}。`,
          anim: (S) => animGroups(S, 'dot', per, n, { intro: `${per} 個 ${per} 個數，數到 ${P} 要幾次？`, end: `數了 ${n} 次，所以 □ 是 ${n}。` }),
        };
      }
      if (form === 'more') {
        return {
          text: `${per} × ${n} 比 ${per} × ${n - 1} 多多少？`,
          visual: '',
          choices: numChoices(rng, per, [1, n, P], { min: 1, max: 99 }),
          answer: String(per),
          hint: `${per} × ${n} 是 ${n} 個 ${per}，${per} × ${n - 1} 是 ${n - 1} 個 ${per}，差了幾個 ${per}？`,
          explain: `多了 1 個 ${per}，所以多 ${per}（${P} − ${P - per} = ${per}）。`,
          async anim(S) {
            const boxes = await animGroups(S, 'dot', per, n, { intro: `${per} × ${n} 是 ${n} 個 ${per}。` });
            boxes[n - 1].classList.add('hl-row');
            await S.say(`${per} × ${n - 1} 少了最後這一份，所以多了 ${per}。`);
          },
        };
      }
      return {
        text: T.text(n),
        visual: `<div class="big-icon">${icon(T.kit)}</div>`,
        choices: numChoices(rng, P, [per + n, per * (n + 1), per * (n - 1)], { min: 1, max: 100 }),
        answer: String(P),
        hint: `每一份都是 ${per}，有 ${n} 份，可以用 ${per} 的乘法。`,
        explain: `${per} × ${n} = ${P}。`,
        anim: (S) => animGroups(S, T.kit, per, n, { unit: T.u, end: `一共 ${P} ${T.u}。` }),
      };
    },
  };
}
const mulA = mulTable('2a-mul2548', '2、5、4、8 的乘法', [2, 5, 4, 8]);
const mulB = mulTable('2a-mul3697', '3、6、9、7 的乘法', [3, 6, 9, 7]);

// ⑨ 幾點幾分
const h12 = (h) => ((h - 1 + 12) % 12) + 1;
const tl = (h, m) => `${h} 點 ${m} 分`;
const timeT = {
  id: '2a-time',
  name: '幾點幾分',
  gen(rng) {
    const form = rng.pick(['read', 'read', 'minute', 'pick']);
    const h = rng.int(1, 12);
    let m;
    do m = rng.pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
    while (m / 5 === h % 12 || m / 5 === h12(h + 1) % 12);
    const animRead = (end) => async (S) => {
      const el = S.html(clock(12, 0, { size: 220 }), 'clock-stage');
      await S.say('先看長長的紅色分針。');
      await spinClock(S, el, h, m);
      await S.say(`長針從 12 開始，每走一大格是 5 分，5 分 5 分數：`, 100);
      await countMinutes(S, el, m);
      await S.say(`長針指著 ${m / 5}，是 ${m} 分。`);
      await S.say(`短的時針走過了 ${h}，還沒到 ${h12(h + 1)}，所以是 ${h} 點。`);
      await S.eq(tl(h, m));
      if (end) await S.say(end);
    };
    if (form === 'read') {
      const wrongs = [tl(h, m / 5), tl(h12(h + 1), m), tl(m / 5, h * 5 <= 55 ? h * 5 : 0), tl(h12(h - 1), m), tl(h, 60 - m)];
      return {
        text: '天天的直升機在這個時間降落。時鐘上是幾點幾分？',
        visual: clock(h, m),
        choices: mixChoices(rng, lab(tl(h, m)), wrongs.filter((w) => w !== tl(h, m)).map((w) => lab(w))),
        answer: tl(h, m),
        hint: m >= 30 ? '短針快要到下一個數字了，但還沒到，要看它「已經走過」哪個數字。長針一大格是 5 分。' : '長針每走一大格是 5 分，5 分 5 分數。',
        explain: `長針指著 ${m / 5}，是 ${m} 分；短針走過了 ${h}，是 ${h} 點。所以是 ${tl(h, m)}。`,
        anim: animRead(),
      };
    }
    if (form === 'minute') {
      return {
        text: `長針指著 ${m / 5}，是幾分？`,
        visual: clockAt(0, m * 6, 160),
        choices: numChoices(rng, m, [m / 5, m / 5 * 10, m + 5], { min: 0, max: 60, unit: ' 分' }),
        answer: String(m),
        hint: '長針指著 1 是 5 分，指著 2 是 10 分……5 分 5 分數。',
        explain: `長針指著 ${m / 5}，5 分 5 分數 ${m / 5} 次，是 ${m} 分。`,
        async anim(S) {
          const el = S.html(clock(12, 0, { size: 220 }), 'clock-stage');
          await spinClock(S, el, 12, m);
          await S.say('長針每走一大格是 5 分：', 100);
          await countMinutes(S, el, m);
          await S.say(`長針指著 ${m / 5}，是 ${m} 分。`);
        },
      };
    }
    const ok = (h % 12) * 30 + m * 0.5;
    const opts = [
      { k: 'ok', svg: clockAt(ok, m * 6, 96) },
      { k: 'h1', svg: clockAt((h12(h + 1) % 12) * 30 + m * 0.5, m * 6, 96) },
      { k: 'mswap', svg: clockAt(ok, ((m / 5) % 12) * 30 === m * 6 ? (m * 6 + 90) % 360 : (h % 12) * 30, 96) },
      { k: 'hm', svg: clockAt(((m / 5) % 12) * 30, (h % 12) * 30, 96) },
    ];
    return {
      text: `毛毛 ${tl(h, m)}要出發去消防演習。哪一個時鐘是 ${tl(h, m)}？`,
      visual: '',
      choices: rng.shuffle(opts).map((o, i) => ({ label: 'ABCD'[i], html: o.svg, value: o.k })),
      answer: 'ok',
      hint: `${m} 分，長針要指著 ${m / 5}；${h} 點多，短針要在 ${h} 和 ${h12(h + 1)} 中間。`,
      explain: `${tl(h, m)}：長針指著 ${m / 5}，短針在 ${h} 和 ${h12(h + 1)} 的中間。`,
      anim: animRead(`要找長針指著 ${m / 5}、短針在 ${h} 和 ${h12(h + 1)} 中間的時鐘。`),
    };
  },
};

// ⑩ 平面圖形
const PNAME = { 3: '三角形', 4: '四邊形', 5: '五邊形', 6: '六邊形', 7: '七邊形' };
const plane = {
  id: '2a-plane',
  name: '平面圖形',
  gen(rng) {
    const form = rng.pick(['count', 'count', 'pick', 'sum']);
    const COL = ['#ffcc80', '#a5d6a7', '#90caf9', '#f48fb1'];
    if (form === 'count') {
      const n = rng.int(3, 7);
      const pts = polygonPts(rng, n);
      const what = rng.pick(['邊', '角', '頂點']);
      const vis = polygonSVG(pts, { color: rng.pick(COL), size: 150 });
      return {
        text: `小礫用木條圍出一個圖形。這個圖形有幾個${what}？`,
        visual: vis,
        choices: numChoices(rng, n, [n + 1, n - 1, n * 2], { min: 2, max: 14 }),
        answer: String(n),
        hint: '用手指沿著圖形繞一圈，從一個地方開始數，回到起點就停。',
        explain: `這是${PNAME[n]}，有 ${n} 條邊、${n} 個角、${n} 個頂點。`,
        async anim(S) {
          const el = S.html(polygonSVG(pts, { color: '#fff3e0', size: 220 }));
          const svg = el.querySelector('svg');
          await S.say(`從一個頂點開始，繞一圈數${what}：`, 100);
          for (let i = 0; i < n; i++) {
            const [x, y] = pts[i];
            const [x2, y2] = pts[(i + 1) % n];
            if (what === '邊') svg.insertAdjacentHTML('beforeend', `<line class="pop" x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="#e53935" stroke-width="4"/><text x="${(x + x2) / 2}" y="${(y + y2) / 2}" font-size="8" font-weight="900" fill="#1e3a8a" text-anchor="middle">${i + 1}</text>`);
            else svg.insertAdjacentHTML('beforeend', `<circle class="pop" cx="${x}" cy="${y}" r="4" fill="#e53935"/><text x="${x + (x - 50) * 0.18}" y="${y + (y - 50) * 0.18 + 3}" font-size="9" font-weight="900" fill="#1e3a8a" text-anchor="middle">${i + 1}</text>`);
            await S.wait(450);
          }
          await S.say(`一共有 ${n} 個${what}，這是${PNAME[n]}。`);
        },
      };
    }
    if (form === 'pick') {
      const target = rng.pick([3, 4, 5]);
      const others = rng.sample([3, 4, 5, 6].filter((x) => x !== target), 3);
      const mk = (n, i) => lab(PNAME[n], polygonSVG(polygonPts(rng, n), { color: COL[i], size: 80 }));
      return {
        text: `哪一個是${PNAME[target]}？`,
        visual: '',
        choices: mixChoices(rng, mk(target, 0), others.map((n, i) => mk(n, i + 1))),
        answer: PNAME[target],
        hint: `${PNAME[target]}有 ${target} 條邊。每一個都數數看有幾條邊。`,
        explain: `${PNAME[target]}有 ${target} 條邊、${target} 個角。`,
        async anim(S) {
          const row = S.html('', 'shape-row');
          const all = [target, ...others];
          for (const n of all) S.node('div', 'shape-cell' + (n === target ? '' : ''), `${polygonSVG(polygonPts(rng, n), { color: '#fff3e0', size: 90 })}<p>${n} 條邊</p>`, row);
          await S.say('數一數每個圖形的邊：');
          row.children[0].classList.add('hl-row');
          await S.say(`有 ${target} 條邊的是${PNAME[target]}。`);
        },
      };
    }
    const a = rng.pick([3, 4, 5, 6]), b = rng.pick([3, 4, 5, 6]);
    const what = rng.pick(['邊', '角']);
    return {
      text: `萊德畫了一個${PNAME[a]}和一個${PNAME[b]}。兩個圖形一共有幾個${what}？`,
      visual: `<div class="shape-row">${polygonSVG(polygonPts(rng, a), { color: COL[0], size: 90 })}${polygonSVG(polygonPts(rng, b), { color: COL[2], size: 90 })}</div>`,
      choices: numChoices(rng, a + b, [a + b + 1, a * b, a + b - 2], { min: 2, max: 40 }),
      answer: String(a + b),
      hint: `${PNAME[a]}有幾個${what}？${PNAME[b]}呢？再加起來。`,
      explain: `${PNAME[a]}有 ${a} 個，${PNAME[b]}有 ${b} 個，${a} + ${b} = ${a + b}。`,
      anim: (S) => animSteps(S, [
        { say: `幾邊形就有幾條邊、幾個角。${PNAME[a]}有 ${a} 個${what}。` },
        { say: `${PNAME[b]}有 ${b} 個${what}。`, eq: `${a} + ${b} = ${a + b}` },
      ], `一共有 ${a + b} 個${what}。`),
    };
  },
};

export default [num1000, add2, sub2, word2, cmT, mulMean, mulA, mulB, timeT, plane];
