// 三年級下學期：10 種題型
import { numChoices, mixChoices, lab, nm, PUPS } from '../core.js';
import { icon } from '../art.js';
import { frac, fracShape, gridShape, polyomino } from '../art2.js';
import { dialScale, circleSVG, numLine, tableHTML, dayLine } from '../art3.js';
import { animSteps } from '../shared2.js';
import { animMulCol, animLongDiv, animDeal, animCompareRows } from '../shared3.js';
import { sfx } from '../audio.js';

// ① 除法直式（二、三位數 ÷ 一位數）
const longDiv = {
  id: '3b-longdiv',
  name: '二、三位數除以一位數',
  gen(rng) {
    const form = rng.pick(['exact', 'rem', 'story', 'check']);
    const d = rng.int(2, 9);
    let q;
    if (rng.chance(0.25)) q = rng.int(1, 3) * 100 + rng.int(1, 9); // 商的中間有 0
    else q = rng.int(12, Math.floor(999 / d));
    while (q * d > 999) q = Math.floor(q / 2);
    if (q < 11) q += 11;
    const r = form === 'exact' ? 0 : rng.int(1, d - 1);
    const n = q * d + r;
    const L = (a, b) => (b ? `${a} … ${b}` : String(a));
    const skipZero = Number(String(q).replace(/0/g, '')) || q + 1;
    if (form === 'check') {
      const rr = rng.int(1, d - 1);
      const nn = q * d + rr;
      return {
        text: `□ ÷ ${d} = ${q} … ${rr}，□ 是多少？`,
        visual: `<div class="big-num sm">□ ÷ ${d} = ${q} … ${rr}</div>`,
        choices: numChoices(rng, nn, [q * d, q * d - rr, q + d + rr, nn + d], { min: 1, max: 9999 }),
        answer: String(nn),
        hint: '驗算的方法：商 × 除數 + 餘數 = 被除數。',
        explain: `${q} × ${d} + ${rr} = ${q * d} + ${rr} = ${nn}。`,
        anim: (S) => animSteps(S, [
          { say: '除法可以用乘法驗算：', eq: '被除數 = 商 × 除數 + 餘數' },
          { say: `先算 ${q} × ${d}：`, eq: `${q} × ${d} = ${q * d}` },
          { say: `再加上餘數 ${rr}：`, eq: `${q * d} + ${rr} = ${nn}` },
        ], `□ 是 ${nn}。`),
      };
    }
    let text = `${n} ÷ ${d} = ？`;
    if (form === 'story') {
      text = rng.pick([
        `小礫有 ${n} 塊磚，平分給 ${d} 個工地。每個工地分到幾塊？${r ? '還剩幾塊？' : ''}`,
        `灰灰收了 ${n} 個瓶子，每 ${d} 個綁成一捆。可以綁成幾捆？${r ? '還剩幾個？' : ''}`,
      ]);
    }
    const right = L(q, r);
    const wrongs = [L(skipZero, r), L(q + 1, r), L(q - 1, r + d), L(q, r ? (r + 1 < d ? r + 1 : r - 1) || d : 1), L(q * 10, r)];
    return {
      text,
      visual: form === 'story' ? `<div class="big-num sm">${n} ÷ ${d}</div>` : '',
      choices: mixChoices(rng, lab(right), wrongs.filter((x) => x !== right).map((x) => lab(x))),
      answer: right,
      hint: '用直式，從最高位開始除：除、乘、減、再把下一位拿下來。不夠除要在商寫 0。',
      explain: `${n} ÷ ${d} = ${right}。驗算：${q} × ${d}${r ? ` + ${r}` : ''} = ${n}。`,
      anim: (S) => animLongDiv(S, n, d),
    };
  },
};

// ② 乘法（乘數是整十、一位數 × 二位數）
const mulTens = {
  id: '3b-mul',
  name: '乘以整十與一位數乘以二位數',
  gen(rng) {
    const form = rng.pick(['tens', 'tens', 'swap', 'unknown']);
    if (form === 'swap') {
      const a = rng.int(3, 9), b = rng.int(13, 98);
      const p = a * b;
      return {
        text: `一張貼紙 ${a} 元，路馬買了 ${b} 張。一共要付幾元？`,
        visual: `<div class="big-num sm">${a} × ${b}</div>`,
        choices: numChoices(rng, p, [a + b, a * (b % 10) + Math.floor(b / 10), p + 10, p - a], { min: 1, max: 9999, unit: ' 元' }),
        answer: String(p),
        hint: `${a} × ${b} 和 ${b} × ${a} 的答案一樣，可以交換過來用直式算。`,
        explain: `${a} × ${b} = ${b} × ${a} = ${p}。`,
        anim: (S) => animMulCol(S, b, a, { intro: `${a} × ${b} 和 ${b} × ${a} 一樣大，交換位置比較好算：` }),
      };
    }
    const a = rng.int(12, 49), c = rng.int(2, 9);
    const c0 = c * 10, p = a * c0;
    if (form === 'unknown') {
      return {
        text: `${a} × □ = ${p}，□ 是多少？`,
        visual: `<div class="big-num sm">${a} × □ = ${p}</div>`,
        choices: numChoices(rng, c0, [c, c0 * 10, c0 + 10, c0 - 10], { min: 1, max: 999 }),
        answer: String(c0),
        hint: `${p} 的個位是 0，想一想 ${a} × ${c} = ${a * c}，那 ${a} × 幾十 = ${p}？`,
        explain: `${a} × ${c} = ${a * c}，${a} × ${c0} = ${p}，所以 □ = ${c0}。`,
        anim: (S) => animSteps(S, [
          { say: `先看 ${a} 乘以幾會得到 ${a * c}：`, eq: `${a} × ${c} = ${a * c}` },
          { say: `${p} 是 ${a * c} 的 10 倍，所以乘數也要變 10 倍：`, eq: `${a} × ${c0} = ${p}` },
        ], `□ 是 ${c0}。`),
      };
    }
    const text = rng.pick([
      `一箱有 ${a} 瓶果汁，古威市長為市集買了 ${c0} 箱。一共有幾瓶？`,
      `小礫每天搬 ${a} 塊磚，搬了 ${c0} 天。一共搬了幾塊磚？`,
      `${a} × ${c0} = ？`,
    ]);
    return {
      text,
      visual: text.startsWith(String(a)) ? '' : `<div class="big-num sm">${a} × ${c0}</div>`,
      choices: numChoices(rng, p, [a * c, p * 10, a * c + 10, a + c0], { min: 1, max: 99999 }),
      answer: String(p),
      hint: `先算 ${a} × ${c}，乘 ${c0} 就是乘 ${c} 再乘 10，後面補一個 0。`,
      explain: `${a} × ${c} = ${a * c}，${a} × ${c0} = ${p}。`,
      async anim(S) {
        await animMulCol(S, a, c, { intro: `${c0} 是 ${c} 個十。先算 ${a} × ${c}：` });
        await S.say(`${a} × ${c0} 是它的 10 倍，後面補一個 0：`, 100);
        await S.eq(`${a} × ${c0} = ${p}`);
      },
    };
  },
};

// ③ 兩步驟（含乘除）
const twoStep3 = {
  id: '3b-twostep',
  name: '乘除兩步驟應用題',
  gen(rng) {
    const kind = rng.pick(['mulDiv', 'money', 'addDiv', 'divMul']);
    const askExpr = rng.chance(0.4);
    let text, expr, ans, steps, wrongExprs, traps;
    if (kind === 'mulDiv') {
      let p, q, n;
      do { p = rng.int(3, 9); q = rng.int(4, 9); n = rng.int(2, 6); } while ((p * q) % n || n === p || n === q);
      ans = (p * q) / n;
      text = `小礫買了 ${p} 包狗狗餅乾，每包 ${q} 塊，平分給 ${n} 隻狗狗。每隻分到幾塊？`;
      expr = `${p} × ${q} ÷ ${n}`;
      wrongExprs = [`${p} × ${q} × ${n}`, `${p} + ${q} ÷ ${n}`, `${p} × ${n} ÷ ${q}`, `${p} × ${q} − ${n}`];
      traps = [p * q, p * q - n, q];
      steps = [{ say: `先算一共有幾塊：`, eq: `${p} × ${q} = ${p * q}` }, { say: `再平分給 ${n} 隻：`, eq: `${p * q} ÷ ${n} = ${ans}` }];
    } else if (kind === 'money') {
      const pr = rng.int(12, 48), k = rng.int(2, 5);
      const pay = Math.ceil((pr * k + 1) / 100) * 100;
      ans = pay - pr * k;
      text = `萊德帶了 ${pay} 元，買了 ${k} 顆球，每顆 ${pr} 元。可以找回多少元？`;
      expr = `${pay} − ${pr} × ${k}`;
      wrongExprs = [`(${pay} − ${pr}) × ${k}`, `${pay} − ${pr} − ${k}`, `${pay} + ${pr} × ${k}`, `${pr} × ${k} − ${pay}`];
      traps = [pay - pr, pr * k, pay - pr - k];
      steps = [{ say: `先算 ${k} 顆球要多少錢：`, eq: `${pr} × ${k} = ${pr * k}` }, { say: '再算找回多少：', eq: `${pay} − ${pr * k} = ${ans}` }];
    } else if (kind === 'addDiv') {
      let a, b, d;
      do { a = rng.int(12, 40); b = rng.int(5, 30); d = rng.int(3, 8); } while ((a + b) % d || (a + b) / d < 3 || a % d === 0);
      ans = (a + b) / d;
      text = `阿奇有 ${a} 個交通錐，萊德又送來 ${b} 個。每 ${d} 個排成一排，可以排幾排？`;
      expr = `(${a} + ${b}) ÷ ${d}`;
      wrongExprs = [`${a} + ${b} ÷ ${d}`, `(${a} + ${b}) × ${d}`, `${a} × ${b} ÷ ${d}`, `(${a} − ${b}) ÷ ${d}`];
      traps = [a + b, a + Math.floor(b / d), ans + 1];
      steps = [{ say: '先算一共有幾個：', eq: `${a} + ${b} = ${a + b}` }, { say: `每 ${d} 個一排：`, eq: `${a + b} ÷ ${d} = ${ans}` }];
    } else {
      let n, per, k;
      do { n = rng.int(3, 8); per = rng.int(4, 9); k = rng.int(2, n - 1); } while (k === per);
      const tot = n * per;
      ans = per * k;
      text = `天天採了 ${tot} 顆蘋果，平分裝成 ${n} 籃。${k} 籃一共有幾顆？`;
      expr = `${tot} ÷ ${n} × ${k}`;
      wrongExprs = [`${tot} ÷ ${n} ÷ ${k}`, `${tot} × ${n} ÷ ${k}`, `${tot} − ${n} × ${k}`, `${tot} ÷ (${n} × ${k})`];
      traps = [per, tot - k, tot / k === Math.floor(tot / k) ? tot / k : per + k];
      steps = [{ say: '先算一籃有幾顆：', eq: `${tot} ÷ ${n} = ${per}` }, { say: `${k} 籃就是 ${k} 個 ${per}：`, eq: `${per} × ${k} = ${ans}` }];
    }
    if (askExpr) {
      return {
        text: text.replace(/[？?]$/, '') + '？要用哪一個算式算？',
        visual: '',
        choices: mixChoices(rng, lab(expr), wrongExprs.map((x) => lab(x))),
        answer: expr,
        hint: '先想第一步要算什麼，再想第二步。要先算的部分如果是加減，要加括號。',
        explain: `${expr} = ${ans}。`,
        anim: (S) => animSteps(S, [...steps, { say: '把兩步合成一個算式：', eq: `${expr} = ${ans}` }]),
      };
    }
    return {
      text,
      visual: '',
      choices: numChoices(rng, ans, traps, { min: 1, max: 999 }),
      answer: String(ans),
      hint: '這題要算兩步。先算出中間需要的數，再算答案。',
      explain: `${expr} = ${ans}。`,
      anim: (S) => animSteps(S, steps, `答案是 ${ans}。`),
    };
  },
};

// ④ 公斤與公克
const kgg = (g) => (g % 1000 ? (g >= 1000 ? `${Math.floor(g / 1000)} 公斤 ${g % 1000} 公克` : `${g} 公克`) : `${g / 1000} 公斤`);
const weight = {
  id: '3b-kg',
  name: '公斤與公克',
  gen(rng) {
    const form = rng.pick(['dial', 'convert', 'calc', 'unit']);
    if (form === 'dial') {
      const g = rng.int(3, 19) * 50;
      const thing = rng.pick(['一袋蘋果', '咕咕雞', '一包狗狗餅乾', '路馬撿的貝殼']);
      return {
        text: `把${thing}放在秤上，${thing}有多重？`,
        visual: dialScale(g),
        choices: numChoices(rng, g, [g + 50, g - 50, g + 100, Math.floor(g / 100) * 10], { min: 10, max: 2000, unit: ' 公克' }),
        answer: String(g),
        hint: '一大格是 100 公克，大格中間的小格是 50 公克。看指針指在哪裡。',
        explain: `指針指在 ${g} 公克。`,
        async anim(S) {
          const el = S.html(dialScale(0, { size: 220 }), 'clock-stage');
          const nd = el.querySelector('.needle');
          nd.style.transition = 'transform 1.6s ease-out';
          await S.say('放上去，指針開始轉：', 100);
          nd.style.transform = `rotate(${(g / 1000) * 360}deg)`;
          await S.wait(1700);
          await S.say(g % 100 ? `超過 ${g - 50}，再多一小格 50。` : `指針剛好指在 ${g}。`);
          await S.eq(`${g} 公克`);
        },
      };
    }
    if (form === 'convert') {
      const K = rng.int(1, 6), G = rng.pick([rng.int(1, 9) * 100 + rng.int(1, 9) * 10, rng.int(1, 9) * 10, rng.int(1, 9) * 100]);
      const g = K * 1000 + G;
      if (rng.chance(0.5)) {
        return {
          text: `小礫的工具箱重 ${K} 公斤 ${G} 公克，是幾公克？`,
          visual: '',
          choices: numChoices(rng, g, [K * 100 + G, K + G, g + 1000, G < 100 ? K * 1000 + G * 10 : g - 100], { min: 1, max: 99999, unit: ' 公克' }),
          answer: String(g),
          hint: '1 公斤 = 1000 公克。',
          explain: `${K} 公斤 = ${K * 1000} 公克，${K * 1000} + ${G} = ${g} 公克。`,
          anim: (S) => animSteps(S, [
            { say: '1 公斤 = 1000 公克。', eq: '1 公斤 = 1000 公克' },
            { say: `${K} 公斤是 ${K * 1000} 公克，再加 ${G}：`, eq: `${K * 1000} + ${G} = ${g}` },
          ], `是 ${g} 公克。`),
        };
      }
      const right = kgg(g);
      return {
        text: `一顆西瓜重 ${g} 公克，是幾公斤幾公克？`,
        visual: '',
        choices: mixChoices(rng, lab(right), [`${Math.floor(g / 100)} 公斤 ${g % 100} 公克`, `${K + 1} 公斤 ${G} 公克`, `${g} 公斤`, `${K} 公斤 ${G * 10 < 1000 ? G * 10 : G + 1} 公克`].filter((x) => x !== right).map((x) => lab(x))),
        answer: right,
        hint: '1000 公克是 1 公斤，看看有幾個 1000。',
        explain: `${g} = ${K * 1000} + ${G}，就是 ${right}。`,
        anim: (S) => animSteps(S, [
          { say: '1000 公克 = 1 公斤。', eq: '1000 公克 = 1 公斤' },
          { say: `${g} 裡有 ${K} 個 1000：`, eq: `${g} = ${K * 1000} + ${G}` },
          { say: '換成公斤和公克：', eq: right },
        ]),
      };
    }
    if (form === 'calc') {
      const add = rng.chance(0.5);
      let A, B;
      if (add) { A = rng.int(1, 3) * 1000 + rng.int(3, 9) * 100; B = rng.int(1, 2) * 1000 + rng.int(3, 9) * 100; while ((A % 1000) + (B % 1000) < 1000) B += 100; }
      else { A = rng.int(3, 6) * 1000 + rng.int(1, 4) * 100; B = rng.int(1, 2) * 1000 + rng.int(5, 9) * 100; }
      const R = add ? A + B : A - B;
      const right = kgg(R);
      const naive = add
        ? `${Math.floor(A / 1000) + Math.floor(B / 1000)} 公斤 ${(A % 1000) + (B % 1000)} 公克`
        : `${Math.floor(A / 1000) - Math.floor(B / 1000)} 公斤 ${(B % 1000) - (A % 1000)} 公克`;
      const [p, q] = rng.sample(PUPS, 2);
      return {
        text: add
          ? `${nm(p)}的背包重 ${kgg(A)}，${nm(q)}的背包重 ${kgg(B)}。兩個背包一共多重？`
          : `一袋狗糧重 ${kgg(A)}，${nm(p)}和大家吃掉了 ${kgg(B)}。還剩多重？`,
        visual: '',
        choices: mixChoices(rng, lab(right), [naive, kgg(R + 1000), kgg(R - 100), kgg(R + 100)].filter((x) => x !== right).map((x) => lab(x))),
        answer: right,
        hint: add ? '公克加起來超過 1000，要換成 1 公斤。' : '公克不夠減，要從公斤借 1，換成 1000 公克。',
        explain: `${A} ${add ? '+' : '−'} ${B} = ${R} 公克，就是 ${right}。`,
        anim: (S) => animSteps(S, [
          { say: '先都換成公克：', eq: `${kgg(A)} = ${A} 公克` },
          { say: '', eq: `${kgg(B)} = ${B} 公克` },
          { say: add ? '相加：' : '相減：', eq: `${A} ${add ? '+' : '−'} ${B} = ${R}` },
          { say: '換回公斤和公克：', eq: right },
        ]),
      };
    }
    const items = [
      { t: '一顆蘋果大約重 200', a: '公克' },
      { t: '小礫大約重 20', a: '公斤' },
      { t: '一枝鉛筆大約重 5', a: '公克' },
      { t: '一台腳踏車大約重 12', a: '公斤' },
      { t: '一包狗狗餅乾大約重 500', a: '公克' },
      { t: '一袋白米大約重 3', a: '公斤' },
    ];
    if (rng.chance(0.2)) {
      return {
        text: '1 公斤的棉花和 1 公斤的石頭，哪一個比較重？',
        visual: '',
        choices: mixChoices(rng, lab('一樣重'), [lab('石頭比較重'), lab('棉花比較重'), lab('沒辦法比')]),
        answer: '一樣重',
        hint: '注意看數字和單位，它們都是多少？',
        explain: '都是 1 公斤，所以一樣重。棉花看起來比較大，但重量一樣。',
        anim: (S) => animSteps(S, [
          { say: '棉花是 1 公斤，石頭也是 1 公斤。', eq: '1 公斤 = 1 公斤' },
          { say: '放上天平，剛好平衡！', eq: '一樣重' },
        ]),
      };
    }
    const it = rng.pick(items);
    return {
      text: `${it.t} ___。空格裡填哪一個單位最合適？`,
      visual: '',
      choices: mixChoices(rng, lab(it.a), ['公克', '公斤', '公升', '公分'].filter((x) => x !== it.a).map((x) => lab(x))),
      answer: it.a,
      hint: '1 公克很輕，大約一個迴紋針；1 公斤大約是一大瓶水。',
      explain: `${it.t} ${it.a}。公升量容量、公分量長度。`,
      anim: (S) => animSteps(S, [
        { say: '1 公克很輕，大約是一個迴紋針。', eq: '1 公克' },
        { say: '1 公斤大約是一大瓶水，等於 1000 公克。', eq: '1 公斤 = 1000 公克' },
      ], `${it.t} ${it.a}。`),
    };
  },
};

// ⑤ 圓
const circlesRow = (n) => {
  const u = 40;
  let s = `<rect x="2" y="2" width="${n * u + 4}" height="${u + 4}" fill="none" stroke="#8d6e63" stroke-width="3" rx="3"/>`;
  for (let i = 0; i < n; i++) s += `<circle class="cr" cx="${4 + u / 2 + i * u}" cy="${4 + u / 2}" r="${u / 2}" fill="#ffe082" stroke="#f57f17" stroke-width="2"/>`;
  return `<svg class="circrow" viewBox="0 0 ${n * u + 8} ${u + 8}" width="${Math.min(300, (n * u + 8) * 1.5)}" aria-hidden="true">${s}</svg>`;
};
const circleT = {
  id: '3b-circle',
  name: '圓',
  gen(rng) {
    const form = rng.pick(['r2d', 'd2r', 'name', 'box']);
    if (form === 'r2d' || form === 'd2r') {
      const r = rng.int(3, 15);
      const toD = form === 'r2d';
      const ans = toD ? 2 * r : r;
      const given = toD ? r : 2 * r;
      return {
        text: toD
          ? `天天在操場畫了一個圓，半徑是 ${r} 公尺。這個圓的直徑是幾公尺？`
          : `古威市長的圓形花圃，直徑是 ${2 * r} 公尺。半徑是幾公尺？`,
        visual: circleSVG(toD ? [{ kind: 'r', ang: 30, label: `${r}` }] : [{ kind: 'd', ang: 10, label: `${2 * r}` }]),
        choices: numChoices(rng, ans, toD ? [r, r * 4, r + 2] : [r * 2, r * 4, r + 1], { min: 1, max: 99, unit: ' 公尺' }),
        answer: String(ans),
        hint: '直徑穿過圓心，等於 2 條半徑接起來。',
        explain: toD ? `直徑 = 半徑 × 2 = ${r} × 2 = ${2 * r} 公尺。` : `半徑 = 直徑 ÷ 2 = ${2 * r} ÷ 2 = ${r} 公尺。`,
        async anim(S) {
          const el = S.html(circleSVG([], { size: 200 }), 'clock-stage');
          const svg = el.querySelector('svg');
          await S.say('從圓心畫到圓上的線，叫做半徑。每一條半徑都一樣長：', 100);
          for (const a of [30, 100, 170, 250, 320]) {
            const x = 75 + 60 * Math.cos((a * Math.PI) / 180), y = 75 - 60 * Math.sin((a * Math.PI) / 180);
            svg.insertAdjacentHTML('beforeend', `<line class="pop" x1="75" y1="75" x2="${x}" y2="${y}" stroke="#90a4ae" stroke-width="3"/>`);
            sfx('tick', a / 30);
            await S.wait(280);
          }
          await S.say('穿過圓心、兩端都在圓上的線叫直徑，是兩條半徑接起來：', 100);
          svg.insertAdjacentHTML('beforeend', `<line class="pop" x1="15" y1="75" x2="75" y2="75" stroke="#e53935" stroke-width="5"/><line class="pop" x1="75" y1="75" x2="135" y2="75" stroke="#1e88e5" stroke-width="5"/>`);
          await S.wait(300);
          await S.eq(toD ? `${r} × 2 = ${2 * r}` : `${2 * r} ÷ 2 = ${r}`);
        },
      };
    }
    if (form === 'name') {
      const kind = rng.pick(['r', 'd', 'chord']);
      const ans = { r: '半徑', d: '直徑', chord: '都不是' }[kind];
      return {
        text: '紅色的線是這個圓的什麼？',
        visual: circleSVG([{ kind, ang: rng.int(0, 70) }]),
        choices: mixChoices(rng, lab(ans), ['半徑', '直徑', '都不是', '圓心'].filter((x) => x !== ans).map((x) => lab(x))),
        answer: ans,
        hint: '半徑：從圓心到圓上。直徑：兩端都在圓上，而且要穿過圓心。',
        explain: kind === 'r' ? '從圓心連到圓上，是半徑。' : kind === 'd' ? '兩端在圓上，又穿過圓心，是直徑。' : '兩端在圓上，但沒有穿過圓心，所以不是直徑，也不是半徑。',
        async anim(S) {
          S.html(circleSVG([{ kind, ang: 40 }], { size: 200 }), 'clock-stage');
          await S.say('中間的黑點是圓心。');
          await S.say(kind === 'r' ? '紅線從圓心連到圓上，是半徑。' : kind === 'd' ? '紅線兩端在圓上，而且穿過圓心，是直徑。' : '紅線兩端在圓上，可是沒有經過圓心，所以不是直徑。');
          await S.eq(ans);
        },
      };
    }
    const n = rng.int(2, 5), r = rng.int(2, 6);
    const len = n * 2 * r;
    return {
      text: `${n} 個一樣大的圓形餅乾排成一排，剛好放進長方形盒子裡。餅乾的半徑是 ${r} 公分，盒子長幾公分？`,
      visual: circlesRow(n),
      choices: numChoices(rng, len, [n * r, 2 * r, len + 2 * r], { min: 1, max: 99, unit: ' 公分' }),
      answer: String(len),
      hint: '每一個圓在盒子裡佔的長度是它的直徑。',
      explain: `直徑 = ${r} × 2 = ${2 * r} 公分，${n} 個直徑：${2 * r} × ${n} = ${len} 公分。`,
      async anim(S) {
        const el = S.html(circlesRow(n), 'clock-stage');
        const cs = [...el.querySelectorAll('.cr')];
        await S.say(`每個圓佔的長度是直徑，${r} × 2 = ${2 * r} 公分。`);
        for (let i = 0; i < n; i++) {
          cs[i].setAttribute('fill', '#ffb74d');
          sfx('tick', i);
          S.cap.textContent = `${2 * r} × ${i + 1} = ${2 * r * (i + 1)}`;
          await S.wait(500);
        }
        await S.eq(`${2 * r} × ${n} = ${len}`);
      },
    };
  },
};

// ⑥ 分數（整體與部分、數線）
const fl = (k, n) => `${n} 分之 ${k}`;
const fch = (k, n) => lab(fl(k, n), frac(k, n));
const fracSet = {
  id: '3b-frac',
  name: '分數與整體',
  gen(rng) {
    const form = rng.pick(['of', 'of', 'part', 'line']);
    if (form === 'of') {
      let n, per, m;
      do { n = rng.int(2, 5); per = rng.int(2, 5); m = rng.int(1, n - 1); } while (n * per > 20);
      const tot = n * per, ans = per * m;
      return {
        text: `咕咕雞有 ${tot} 顆蛋，${fl(m, n)} 的蛋要送給古威市長。要送幾顆？`,
        visual: `<div class="irow wide">${icon('egg').repeat(tot)}</div>`,
        choices: numChoices(rng, ans, [per, tot - ans, m * n, tot / m === Math.floor(tot / m) ? tot / m : ans + 1], { min: 1, max: 40 }),
        answer: String(ans),
        hint: `先把 ${tot} 顆蛋平分成 ${n} 份，一份有幾顆？${fl(m, n)}就是拿其中 ${m} 份。`,
        explain: `${tot} 平分成 ${n} 份，一份 ${per} 顆；${m} 份是 ${per} × ${m} = ${ans} 顆。`,
        async anim(S) {
          const r = await animDeal(S, 'egg', tot, { parts: n, unit: '顆', box: '份' });
          await S.say(`平分成 ${n} 份，每份 ${per} 顆。${fl(m, n)} 是拿其中 ${m} 份：`, 100);
          for (let i = 0; i < m; i++) { r.row[i].classList.add('lit'); S.node('span', 'num', String(per * (i + 1)), r.row[i]); sfx('tick', i); await S.wait(400); }
          await S.eq(`${per} × ${m} = ${ans}`);
        },
      };
    }
    if (form === 'part') {
      const n = rng.int(5, 10), k = rng.int(2, n - 2);
      return {
        text: `一盒狗狗餅乾有 ${n} 塊，小礫吃了 ${k} 塊。小礫吃了一盒的幾分之幾？`,
        visual: `<div class="grps"><div class="grp">${icon('bone').repeat(n)}</div></div>`,
        choices: mixChoices(rng, fch(k, n), [fch(n - k, n), fch(k, n - k), fch(1, k), fch(n, k)].filter((c) => c.label !== fl(k, n))),
        answer: fl(k, n),
        hint: '一盒是整體，一共有幾塊就是平分成幾份。',
        explain: `一盒 ${n} 塊，1 塊是 ${fl(1, n)} 盒，${k} 塊是 ${fl(k, n)} 盒。`,
        async anim(S) {
          const g = S.html('', 'grps');
          const b = S.node('div', 'grp', null, g);
          const its = S.put(b, 'bone', n);
          await S.say(`一盒有 ${n} 塊，每一塊是 ${fl(1, n)} 盒。`);
          for (let i = 0; i < k; i++) { its[i].classList.add('lit', 'hl'); S.cap.textContent = `${i + 1}`; sfx('tick', i); await S.wait(300); }
          await S.say(`吃了 ${k} 塊，就是 ${k} 個 ${fl(1, n)}。`);
          await S.eq(fl(k, n));
        },
      };
    }
    const n = rng.int(3, 8), k = rng.int(1, n - 1);
    return {
      text: '數線上 0 到 1 之間平分成好幾格，箭頭指的位置是幾分之幾？',
      visual: numLine(n, { point: k }),
      choices: mixChoices(rng, fch(k, n), [fch(k, n + 1), k + 1 < n ? fch(k + 1, n) : fch(k - 1, n), fch(n - k, n), fch(1, n), fch(k, n - 1)].filter((c) => c.label !== fl(k, n))),
      answer: fl(k, n),
      hint: '數的是「格子」，不是刻度線喔！0 到 1 分成幾格？從 0 走了幾格？',
      explain: `0 到 1 平分成 ${n} 格，箭頭從 0 走了 ${k} 格，是${fl(k, n)}。`,
      async anim(S) {
        const lbl = {};
        const el = S.html(numLine(n, { point: k, width: 320 }));
        await S.say(`0 到 1 平分成 ${n} 格，每格是 ${fl(1, n)}。從 0 一格一格走：`, 100);
        const svg = el.querySelector('svg');
        for (let i = 1; i <= k; i++) {
          const x = 20 + (260 * i) / n;
          svg.insertAdjacentHTML('beforeend', `<text class="pop" x="${x}" y="20" text-anchor="middle" font-size="12" font-weight="900" fill="#1565c0">${i}</text>`);
          sfx('tick', i);
          await S.wait(380);
        }
        lbl.done = true;
        await S.eq(fl(k, n));
      },
    };
  },
};

// ⑦ 一位小數
const dec = (t) => (t / 10).toFixed(1);
const decimal = {
  id: '3b-decimal',
  name: '一位小數',
  gen(rng) {
    const form = rng.pick(['read', 'cm', 'cmp', 'add']);
    if (form === 'read') {
      const whole = rng.chance(0.4) ? 1 : 0, k = rng.int(1, 9);
      const t = whole * 10 + k;
      const right = dec(t);
      const bars = (w, kk, sz = 110) => `<div class="shape-row">${w ? fracShape(10, 10, { kind: 'rect', size: sz, color: '#4fc3f7' }) : ''}${fracShape(10, kk, { kind: 'rect', size: sz, color: '#4fc3f7' })}</div>`;
      return {
        text: `一條長條平分成 10 格，一格是 0.1。塗色的部分一共是多少？`,
        visual: bars(whole, k),
        choices: mixChoices(rng, lab(right), [dec(whole * 10 + 10 - k), `${t}`, `0.${t}`, dec(t + 10), dec(k), dec(t + 1), dec(t - 1)].filter((x) => x !== right && x !== '0.0').map((x) => lab(x))),
        answer: right,
        hint: '10 個 0.1 是 1。先看有沒有塗滿一整條，再數多的格子。',
        explain: whole ? `一整條是 1，再加 ${k} 格是 0.${k}，一共 ${right}。` : `塗了 ${k} 格，${k} 個 0.1 是 ${right}。`,
        async anim(S) {
          const el = S.html(bars(whole, 0, 150));
          const parts = [...el.querySelectorAll('.fpart')];
          await S.say('一格一格數，每一格是 0.1：', 100);
          for (let i = 0; i < t; i++) {
            parts[i].setAttribute('fill', '#4fc3f7');
            sfx('tick', i);
            S.cap.textContent = dec(i + 1);
            await S.wait(220);
          }
          if (whole) await S.say('10 個 0.1 就是 1。');
          await S.eq(right);
        },
      };
    }
    if (form === 'cm') {
      const c = rng.int(1, 15), m = rng.int(1, 9);
      const right = `${c}.${m} 公分`;
      return {
        text: `阿奇的徽章寬 ${c} 公分 ${m} 毫米，是幾公分？`,
        visual: '',
        choices: mixChoices(rng, lab(right), [`${c}${m} 公分`, `${m}.${c} 公分`, `${c}.${m} 毫米`, `${c + m} 公分`].filter((x) => x !== right).map((x) => lab(x))),
        answer: right,
        hint: '1 毫米是 1 公分的 10 分之 1，也就是 0.1 公分。',
        explain: `${m} 毫米 = 0.${m} 公分，${c} + 0.${m} = ${c}.${m} 公分。`,
        anim: (S) => animSteps(S, [
          { say: '1 公分平分成 10 個毫米，1 毫米是 0.1 公分。', eq: '1 毫米 = 0.1 公分' },
          { say: `${m} 毫米就是 ${m} 個 0.1：`, eq: `${m} 毫米 = 0.${m} 公分` },
          { say: '合起來：', eq: `${c} + 0.${m} = ${c}.${m} 公分` },
        ]),
      };
    }
    if (form === 'cmp') {
      const a = rng.int(1, 8);
      const set = new Set();
      set.add(a * 10 + rng.int(0, 9));
      set.add((a + 1) * 10 + rng.int(0, 3));
      while (set.size < 4) set.add(rng.int(a - 1 < 0 ? 0 : a - 1, a + 1) * 10 + rng.int(0, 9));
      const vals = rng.shuffle([...set]);
      const max = rng.chance(0.6);
      const ans = max ? Math.max(...vals) : Math.min(...vals);
      return {
        text: `四隻狗狗跳遠，跳的距離（公尺）如下。哪一個${max ? '最遠' : '最近'}？`,
        visual: `<div class="irow">${vals.map((v) => `<span class="tag">${dec(v)}</span>`).join('')}</div>`,
        choices: vals.map((v) => ({ label: dec(v), value: dec(v) })),
        answer: dec(ans),
        hint: '先比整數的部分，一樣再比小數點後面那一位。',
        explain: `${max ? '最大' : '最小'}的是 ${dec(ans)}。`,
        async anim(S) {
          await S.say('先比整數的部分，一樣再比小數第一位：');
          await animCompareRows(S, vals.map(dec), { mode: max ? 'max' : 'min', places: ['個位', '小數第一位'] });
          await S.eq(`${max ? '最遠' : '最近'}是 ${dec(ans)} 公尺`);
        },
      };
    }
    const add = rng.chance(0.55);
    let A, B;
    if (add) { do { A = rng.int(11, 59); B = rng.int(11, 39); } while ((A % 10) + (B % 10) < 10 || A % 10 === 0 || B % 10 === 0); }
    else { do { A = rng.int(31, 89); B = rng.int(11, A - 10); } while (A % 10 >= B % 10); }
    const R = add ? A + B : A - B;
    const right = dec(R);
    const naive = add ? `${Math.floor(A / 10) + Math.floor(B / 10)}.${(A % 10) + (B % 10)}` : `${Math.floor(A / 10) - Math.floor(B / 10)}.${(B % 10) - (A % 10)}`;
    return {
      text: add
        ? `毛毛的水管長 ${dec(A)} 公尺，再接上 ${dec(B)} 公尺。一共是幾公尺？`
        : `一條繩子長 ${dec(A)} 公尺，小礫剪掉 ${dec(B)} 公尺。還剩幾公尺？`,
      visual: `<div class="big-num sm">${dec(A)} ${add ? '+' : '−'} ${dec(B)}</div>`,
      choices: mixChoices(rng, lab(right), [naive, dec(R + 10), dec(R - 10 > 0 ? R - 10 : R + 20), dec(R + 1)].filter((x) => x !== right).map((x) => lab(x))),
      answer: right,
      hint: '小數點要對齊。也可以想成有幾個 0.1。',
      explain: `${A} 個 0.1 ${add ? '+' : '−'} ${B} 個 0.1 = ${R} 個 0.1，就是 ${right}。`,
      anim: (S) => animSteps(S, [
        { say: '把小數想成有幾個 0.1：', eq: `${dec(A)} 是 ${A} 個 0.1` },
        { say: '', eq: `${dec(B)} 是 ${B} 個 0.1` },
        { say: add ? '相加：' : '相減：', eq: `${A} ${add ? '+' : '−'} ${B} = ${R}` },
        { say: `${R} 個 0.1 是 ${right}。`, eq: `${dec(A)} ${add ? '+' : '−'} ${dec(B)} = ${right}` },
      ]),
    };
  },
};

// ⑧ 24 時制
const t24 = (h, m) => (m ? `${h} 時 ${m} 分` : `${h} 時`);
const hm = (h, m) => (h && m ? `${h} 小時 ${m} 分` : h ? `${h} 小時` : `${m} 分`);
const ampm = (h) => (h < 12 ? '上午' : h < 18 ? '下午' : '晚上');
const h12 = (h) => (h > 12 ? h - 12 : h);
const time24 = {
  id: '3b-time24',
  name: '24 時制與時間計算',
  gen(rng) {
    const form = rng.pick(['to24', 'from24', 'dur', 'dur']);
    if (form === 'to24') {
      const H = rng.int(13, 22), m = rng.int(1, 11) * 5;
      const right = t24(H, m);
      return {
        text: `古威市長的市集${ampm(H)} ${h12(H)} 時 ${m} 分開始。用 24 時制要怎麼寫？`,
        visual: dayLine([{ h: H + m / 60, label: '?' }]),
        choices: mixChoices(rng, lab(right), [t24(h12(H), m), t24(H - 10, m), t24(H + 2 <= 23 ? H + 2 : H - 2, m), t24(H, m + 5 < 60 ? m + 5 : m - 5)].filter((x) => x !== right).map((x) => lab(x))),
        answer: right,
        hint: '中午 12 時以後，24 時制要再加 12。',
        explain: `${ampm(H)} ${h12(H)} 時，${h12(H)} + 12 = ${H}，是 ${right}。`,
        async anim(S) {
          S.html(dayLine([{ h: 12, label: '中午12', color: '#ef6c00' }, { h: H + m / 60, label: `${H}`, color: '#e53935' }]));
          await S.say('一天有 24 小時。中午 12 時以後，時鐘從 1 再開始，24 時制就繼續往下數：');
          await S.eq(`${h12(H)} + 12 = ${H}`);
          await S.say(`所以是 ${right}。`);
        },
      };
    }
    if (form === 'from24') {
      const H = rng.int(13, 23), m = rng.int(0, 11) * 5;
      const pre = ampm(H);
      const right = `${pre} ${t24(h12(H), m)}`;
      return {
        text: `天天的直升機在 ${t24(H, m)}降落。這是什麼時候？`,
        visual: '',
        choices: mixChoices(rng, lab(right), [`上午 ${t24(h12(H), m)}`, `${pre} ${t24(H - 10, m)}`, `${pre} ${t24(h12(H) + 1, m)}`, `上午 ${t24(H - 10, m)}`].filter((x) => x !== right).map((x) => lab(x))),
        answer: right,
        hint: '超過 12 時，減掉 12 就是下午或晚上的幾時。',
        explain: `${H} − 12 = ${h12(H)}，是${pre} ${t24(h12(H), m)}。`,
        async anim(S) {
          S.html(dayLine([{ h: H + m / 60, label: `${H}`, color: '#e53935' }]));
          await S.say(`${H} 時比中午 12 時多：`);
          await S.eq(`${H} − 12 = ${h12(H)}`);
          await S.say(`${H} 時在${pre}，就是${pre} ${t24(h12(H), m)}。`);
        },
      };
    }
    let h1, m1, h2, m2;
    do {
      h1 = rng.int(8, 13); m1 = rng.int(2, 11) * 5;
      h2 = rng.int(h1 + 2, 17); m2 = rng.int(0, 10) * 5;
    } while (m2 >= m1 || (m2 === 0 && h2 - h1 < 2));
    const D = (h2 * 60 + m2) - (h1 * 60 + m1);
    const right = hm(Math.floor(D / 60), D % 60);
    const who = rng.pick(['萊德帶狗狗們去露營', '灰灰在回收站整理瓶子', '路馬在海灣教大家游泳']);
    return {
      text: `${who.slice(0, 2)}從 ${t24(h1, m1)}開始${who.slice(2)}，到 ${t24(h2, m2)}結束。一共經過多久？`,
      visual: dayLine([{ h: h1 + m1 / 60, label: '開始', color: '#43a047', anchor: 'end' }, { h: h2 + m2 / 60, label: '結束', color: '#e53935', anchor: 'start' }]),
      choices: mixChoices(rng, lab(right), [hm(h2 - h1, m1 - m2), hm(h2 - h1, D % 60), hm(Math.floor(D / 60), m1 - m2), hm(Math.floor(D / 60) + 1, D % 60), hm(Math.floor(D / 60), (D % 60) + 10), hm(Math.floor(D / 60) - 1 || 5, D % 60)].filter((x) => x !== right).map((x) => lab(x))),
      answer: right,
      hint: '分鐘不夠減，要從時借 1 小時，換成 60 分鐘。',
      explain: `${t24(h2, m2)} − ${t24(h1, m1)}：分 ${m2} 不夠減 ${m1}，借 1 小時變成 ${m2 + 60} 分，${m2 + 60} − ${m1} = ${D % 60} 分；時 ${h2 - 1} − ${h1} = ${Math.floor(D / 60)} 小時。`,
      anim: (S) => animSteps(S, [
        { say: `結束減開始。分鐘 ${m2} 不夠減 ${m1}，向時借 1 小時，換成 60 分：`, eq: `${h2} 時 ${m2} 分 = ${h2 - 1} 時 ${m2 + 60} 分` },
        { say: '分減分：', eq: `${m2 + 60} − ${m1} = ${D % 60} 分` },
        { say: '時減時：', eq: `${h2 - 1} − ${h1} = ${Math.floor(D / 60)} 小時` },
      ], `一共經過 ${right}。`),
    };
  },
};

// ⑨ 面積（平方公分）
const perim = (cells) => {
  const set = new Set(cells.map(([r, c]) => `${r},${c}`));
  let p = 0;
  for (const [r, c] of cells) for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!set.has(`${r + dr},${c + dc}`)) p++;
  return p;
};
async function countCells(S, el, { stagger = 260 } = {}) {
  const svg = el.querySelector('svg');
  const cs = [...svg.querySelectorAll('.gc')].sort((a, b) => +a.getAttribute('y') - +b.getAttribute('y') || +a.getAttribute('x') - +b.getAttribute('x'));
  let k = 0;
  for (const c of cs) {
    k++;
    const x = +c.getAttribute('x') + 11, y = +c.getAttribute('y') + 15;
    c.setAttribute('fill', '#ffd54f');
    svg.insertAdjacentHTML('beforeend', `<text x="${x}" y="${y}" text-anchor="middle" font-size="11" font-weight="900" fill="#1a237e">${k}</text>`);
    sfx('tick', k);
    await S.wait(stagger);
  }
  return k;
}
const area = {
  id: '3b-area',
  name: '面積',
  gen(rng) {
    const form = rng.pick(['count', 'rect', 'compare']);
    if (form === 'count') {
      const k = rng.int(6, 12);
      const cells = polyomino(rng, k, 6, 4);
      const n = cells.length, p = perim(cells);
      return {
        text: '每一小格是 1 平方公分。藍色圖形的面積是幾平方公分？',
        visual: gridShape(cells, { cols: 6, rows: 4 }),
        choices: numChoices(rng, n, [p, n + 2, n - 1], { min: 1, max: 40, unit: ' 平方公分' }),
        answer: String(n),
        hint: '面積是圖形「裡面」有幾格，不是數外面的邊喔！',
        explain: `一格一格數，一共 ${n} 格，面積是 ${n} 平方公分。`,
        async anim(S) {
          const el = S.html(gridShape(cells, { cols: 6, rows: 4, u: 22 }));
          await S.say('邊長 1 公分的正方形，面積是 1 平方公分。一格一格數：', 100);
          await countCells(S, el);
          await S.eq(`${n} 平方公分`);
        },
      };
    }
    if (form === 'rect') {
      const r = rng.int(2, 4), c = rng.int(3, 7);
      const cells = [];
      for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) cells.push([i, j]);
      return {
        text: `小礫用邊長 1 公分的正方形磁磚，鋪滿一個長 ${c} 公分、寬 ${r} 公分的長方形。面積是幾平方公分？`,
        visual: gridShape(cells, { cols: c, rows: r, color: '#a5d6a7' }),
        choices: numChoices(rng, r * c, [r + c, 2 * (r + c), r * c + c], { min: 1, max: 60, unit: ' 平方公分' }),
        answer: String(r * c),
        hint: `一排有 ${c} 格，有 ${r} 排。可以用乘法算。`,
        explain: `一排 ${c} 格，${r} 排：${c} × ${r} = ${r * c} 平方公分。`,
        async anim(S) {
          const el = S.html(gridShape(cells, { cols: c, rows: r, color: '#a5d6a7' }));
          const cs = [...el.querySelectorAll('.gc')];
          await S.say(`一排一排數，每一排有 ${c} 格：`, 100);
          for (let i = 0; i < r; i++) {
            cs.slice(i * c, i * c + c).forEach((x) => x.setAttribute('fill', '#ffd54f'));
            sfx('tick', i);
            S.cap.textContent = `${c} × ${i + 1} = ${c * (i + 1)}`;
            await S.wait(600);
          }
          await S.eq(`${c} × ${r} = ${r * c} 平方公分`);
        },
      };
    }
    let A, B;
    do { A = polyomino(rng, rng.int(5, 10), 5, 4); B = polyomino(rng, rng.int(5, 10), 5, 4); } while (Math.abs(A.length - B.length) > 2);
    const ans = A.length > B.length ? '甲' : A.length < B.length ? '乙' : '一樣大';
    return {
      text: '每一小格一樣大。甲、乙兩個圖形，哪一個面積比較大？',
      visual: `<div class="shape-row"><div class="shape-cell">${gridShape(A, { cols: 5, rows: 4, u: 16 })}<p>甲</p></div><div class="shape-cell">${gridShape(B, { cols: 5, rows: 4, u: 16, color: '#f48fb1' })}<p>乙</p></div></div>`,
      choices: mixChoices(rng, lab(ans), ['甲', '乙', '一樣大', '沒辦法比'].filter((x) => x !== ans).map((x) => lab(x))),
      answer: ans,
      hint: '不要只看哪一個比較長或比較高，數一數各有幾格。',
      explain: `甲有 ${A.length} 格，乙有 ${B.length} 格，${ans === '一樣大' ? '面積一樣大' : `${ans}的面積比較大`}。`,
      async anim(S) {
        const row = S.html('', 'shape-row');
        const a = S.node('div', 'shape-cell', `${gridShape(A, { cols: 5, rows: 4, u: 22 })}<p>甲</p>`, row);
        const b = S.node('div', 'shape-cell', `${gridShape(B, { cols: 5, rows: 4, u: 22, color: '#f48fb1' })}<p>乙</p>`, row);
        await S.say('數一數甲有幾格：', 100);
        await countCells(S, a, { stagger: 200 });
        await S.say('再數乙：', 100);
        await countCells(S, b, { stagger: 200 });
        await S.eq(`甲 ${A.length} 格，乙 ${B.length} 格`);
        await S.say(ans === '一樣大' ? '一樣多格，面積一樣大。' : `${ans}的格子比較多，面積比較大。`);
      },
    };
  },
};

// ⑩ 統計表
const tableT = {
  id: '3b-table',
  name: '報讀統計表',
  gen(rng) {
    const form = rng.pick(['max', 'diff', 'sum', 'two', 'two']);
    if (form !== 'two') {
      const who = rng.sample(PUPS, 4);
      const vals = rng.sample(Array.from({ length: 30 }, (_, i) => i + 8), 4);
      const rows = who.map((w, i) => [nm(w), vals[i]]);
      const vis = tableHTML(['狗狗', '撿到的瓶子（個）'], rows, { cap: '灰灰的回收大挑戰' });
      if (form === 'max') {
        const max = rng.chance(0.6);
        const t = max ? Math.max(...vals) : Math.min(...vals);
        const i = vals.indexOf(t);
        return {
          text: `看統計表，誰撿到的瓶子${max ? '最多' : '最少'}？`,
          visual: vis,
          choices: who.map((w) => ({ label: nm(w), value: nm(w) })),
          answer: nm(who[i]),
          hint: '比一比表格右邊那一欄的數字。',
          explain: `${nm(who[i])}撿了 ${t} 個，是${max ? '最多' : '最少'}的。`,
          async anim(S) {
            const el = S.html(vis);
            const tds = [...el.querySelectorAll('td')];
            await S.say('一個一個看數字：', 100);
            for (const td of tds) { td.classList.add('soft'); sfx('tick'); await S.wait(300); }
            tds[i].classList.add('hl');
            el.querySelectorAll('th[data-r]')[i].classList.add('hl');
            await S.say(`${max ? '最多' : '最少'}的是${nm(who[i])}，${t} 個。`);
            await S.eq(`${nm(who[i])}：${t} 個`);
          },
        };
      }
      if (form === 'diff') {
        const [i, j] = vals[0] > vals[1] ? [0, 1] : [1, 0];
        const d = vals[i] - vals[j];
        return {
          text: `看統計表，${nm(who[i])}比${nm(who[j])}多撿了幾個瓶子？`,
          visual: vis,
          choices: numChoices(rng, d, [vals[i] + vals[j], vals[i], d + 10, d - 1], { min: 1, max: 99, unit: ' 個' }),
          answer: String(d),
          hint: '先在表格找到兩個數字，「多幾個」用減法。',
          explain: `${vals[i]} − ${vals[j]} = ${d}。`,
          async anim(S) {
            const el = S.html(vis);
            const tds = [...el.querySelectorAll('td')];
            tds[i].classList.add('hl');
            await S.say(`${nm(who[i])}撿了 ${vals[i]} 個。`);
            tds[j].classList.add('hl2');
            await S.say(`${nm(who[j])}撿了 ${vals[j]} 個。`);
            await S.eq(`${vals[i]} − ${vals[j]} = ${d}`);
          },
        };
      }
      const s = vals.reduce((a, b) => a + b, 0);
      return {
        text: '看統計表，四隻狗狗一共撿了幾個瓶子？',
        visual: vis,
        choices: numChoices(rng, s, [s - 10, s + 10, Math.max(...vals) * 4], { min: 1, max: 999, unit: ' 個' }),
        answer: String(s),
        hint: '把四個數字都加起來。可以先把湊成整十的加在一起。',
        explain: `${vals.join(' + ')} = ${s}。`,
        async anim(S) {
          const el = S.html(vis);
          const tds = [...el.querySelectorAll('td')];
          let run = 0;
          for (let k = 0; k < 4; k++) {
            tds[k].classList.add('hl');
            run += vals[k];
            S.cap.textContent = `${vals.slice(0, k + 1).join(' + ')} = ${run}`;
            sfx('tick', k);
            await S.wait(700);
          }
          await S.eq(`一共 ${s} 個`);
        },
      };
    }
    const who = rng.sample(PUPS, 3);
    const days = ['星期六', '星期日'];
    const data = who.map(() => [rng.int(2, 15), rng.int(2, 15)]);
    const rows = who.map((w, i) => [nm(w), ...data[i]]);
    const vis = tableHTML(['狗狗', ...days], rows, { cap: '週末出任務的次數' });
    const i = rng.int(0, 2);
    if (rng.chance(0.5)) {
      const dj = rng.int(0, 1);
      const v = data[i][dj];
      const other = data[i][1 - dj];
      const wrongRow = data[(i + 1) % 3][dj];
      return {
        text: `看統計表，${nm(who[i])}${days[dj]}出了幾次任務？`,
        visual: vis,
        choices: numChoices(rng, v, [other, wrongRow, data[i][0] + data[i][1]], { min: 1, max: 40, unit: ' 次' }),
        answer: String(v),
        hint: `先找到${nm(who[i])}那一列，再往右找到${days[dj]}那一行，兩條線交會的格子就是答案。`,
        explain: `${nm(who[i])}那一列、${days[dj]}那一行，是 ${v} 次。`,
        async anim(S) {
          const el = S.html(vis);
          el.querySelectorAll('th[data-r]')[i].classList.add('hl2');
          el.querySelectorAll(`td[data-r="${i}"]`).forEach((x) => x.classList.add('soft'));
          await S.say(`先找${nm(who[i])}那一列。`);
          el.querySelectorAll('tr:first-child th')[dj + 1].classList.add('hl2');
          await S.say(`再找${days[dj]}那一行。`);
          el.querySelector(`td[data-r="${i}"][data-c="${dj + 1}"]`).classList.add('hl');
          await S.eq(`${v} 次`);
        },
      };
    }
    const s = data[i][0] + data[i][1];
    return {
      text: `看統計表，${nm(who[i])}這個週末一共出了幾次任務？`,
      visual: vis,
      choices: numChoices(rng, s, [data[i][0], data[i][1], data[0][0] + data[1][0] + data[2][0]], { min: 1, max: 60, unit: ' 次' }),
      answer: String(s),
      hint: `找到${nm(who[i])}那一列，把星期六和星期日加起來。`,
      explain: `${data[i][0]} + ${data[i][1]} = ${s} 次。`,
      async anim(S) {
        const el = S.html(vis);
        el.querySelectorAll('th[data-r]')[i].classList.add('hl2');
        await S.say(`找到${nm(who[i])}那一列：`);
        el.querySelectorAll(`td[data-r="${i}"]`).forEach((x) => x.classList.add('hl'));
        await S.eq(`${data[i][0]} + ${data[i][1]} = ${s}`);
      },
    };
  },
};

export default [longDiv, mulTens, twoStep3, weight, circleT, fracSet, decimal, time24, area, tableT];
