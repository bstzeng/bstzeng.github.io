// 二年級下學期：10 種題型
import { numChoices, mixChoices, lab, nm, KITS, PUPS, scene, pairOf } from '../core.js';
import { icon, clock } from '../art.js';
import { frac, fracShape, calendarHTML, monthDays, WEEK, isoStack, isoTop, boxSolid, gridShape, polyomino, scaleSVG, jug } from '../art2.js';
import { sceneText } from '../story.js';
import { numStrip } from '../shared.js';
import { animColumn, animGroups, animSteps, spinClock, countMinutes } from '../shared2.js';
import { grpsHTML } from './g2a.js';

const U = (k) => KITS[k].unit;
const N = (k) => KITS[k].noun;

// ① 數的大小與規律（1000 以內）
const cmp = {
  id: '2b-number',
  name: '數的大小與規律',
  gen(rng) {
    const form = rng.pick(['max', 'seq', 'seq', 'blank']);
    if (form === 'max') {
      const ds = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
      const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((p) => ds[p[0]] * 100 + ds[p[1]] * 10 + ds[p[2]]);
      const nums = rng.sample(perms, 4);
      const big = rng.chance(0.55);
      const ans = big ? Math.max(...nums) : Math.min(...nums);
      return {
        text: `古威市長抽出 4 張號碼牌：${nums.join('、')}。哪一個數最${big ? '大' : '小'}？`,
        visual: `<div class="cards">${nums.map((v) => `<span class="ncard">${v}</span>`).join('')}</div>`,
        choices: nums.map((v) => ({ label: String(v), value: String(v) })),
        answer: String(ans),
        hint: '先比百位，百位一樣再比十位，十位也一樣再比個位。',
        explain: `從百位開始比，最${big ? '大' : '小'}的是 ${ans}。`,
        async anim(S) {
          const el = S.html(`<div class="cards">${nums.map((v) => `<span class="ncard">${String(v).split('').map((c) => `<i>${c}</i>`).join('')}</span>`).join('')}</div>`);
          const cs = [...el.querySelectorAll('.ncard')];
          let alive = nums.map((_, i) => i);
          const names = ['百位', '十位', '個位'];
          for (let p = 0; p < 3 && alive.length > 1; p++) {
            await S.say(`比${names[p]}：`, 100);
            alive.forEach((i) => cs[i].children[p].classList.add('hl-digit'));
            const ds2 = alive.map((i) => +String(nums[i])[p]);
            const best = big ? Math.max(...ds2) : Math.min(...ds2);
            await S.wait(500);
            alive = alive.filter((i) => {
              const keep = +String(nums[i])[p] === best;
              if (!keep) cs[i].classList.add('dim');
              return keep;
            });
            await S.wait(300);
          }
          cs[nums.indexOf(ans)].classList.add('hl');
          await S.say(`最${big ? '大' : '小'}的是 ${ans}。`);
        },
      };
    }
    if (form === 'seq') {
      const step = rng.pick([5, 10, 10, 100, 2]) * (rng.chance(0.3) ? -1 : 1);
      const s0 = Math.abs(step);
      let start = rng.int(100, 900);
      start -= start % s0;
      if (s0 === 10) start += rng.int(0, 9);
      // 讓數列跨過整百
      const cross = Math.ceil(start / 100) * 100;
      if (s0 < 100 && step > 0) start = cross - s0 * rng.int(1, 3) + (s0 === 10 ? start % 10 : 0);
      if (s0 < 100 && step < 0) start = cross + s0 * rng.int(1, 2) + (s0 === 10 ? start % 10 : 0);
      while (Math.min(start, start + step * 4) < 0) start += s0;
      while (Math.max(start, start + step * 4) > 999) start -= s0;
      const seq = Array.from({ length: 5 }, (_, i) => start + step * i);
      const bi = rng.int(2, 4);
      const ans = seq[bi];
      const shown = seq.map((v, i) => (i === bi ? '□' : v)).join('、');
      return {
        text: `阿奇跳格子，踩到的號碼有規律：${shown}。□ 裡是多少？`,
        visual: `<div class="strip">${seq.map((v, i) => `<span class="cell${i === bi ? ' blank' : ''}">${i === bi ? '□' : v}</span>`).join('')}</div>`,
        choices: numChoices(rng, ans, [ans + step * 10 / s0 * (s0 === 100 ? 0.1 : 1), ans + (step > 0 ? 1 : -1) * (s0 === 100 ? 10 : 100), ans + step, ans - step].map(Math.round), { min: 0, max: 1000 }),
        answer: String(ans),
        hint: '看看前後兩個數，每次多（或少）多少？跨過整百的時候要小心。',
        explain: `每次${step > 0 ? '多' : '少'} ${s0}，${seq[bi - 1]} ${step > 0 ? '+' : '−'} ${s0} = ${ans}。`,
        anim: (S) => animSteps(S, [
          { say: `${seq[0]} 到 ${seq[1]}，${step > 0 ? '多' : '少'}了 ${s0}，每一次都${step > 0 ? '加' : '減'} ${s0}。` },
          { say: `□ 的前一個是 ${seq[bi - 1]}。`, eq: `${seq[bi - 1]} ${step > 0 ? '+' : '−'} ${s0} = ${ans}` },
        ], `□ 裡是 ${ans}。`),
      };
    }
    const H = rng.int(1, 9), T = rng.int(2, 7), O = rng.int(0, 9);
    const bigger = rng.chance(0.5);
    const valid = bigger ? rng.int(T + 1, 9) : rng.int(0, T - 1);
    const invalid = rng.shuffle(bigger ? [T, T - 1, 0, 1, T - 2] : [T, T + 1, 9, T + 2]).filter((x) => x >= 0 && x <= 9 && (bigger ? x <= T : x >= T));
    const ref = H * 100 + T * 10 + O;
    // □ 在十位，個位刻意設得讓人想錯
    const o2 = bigger ? 0 : 9;
    return {
      text: `「${H}□${o2}」比 ${ref} ${bigger ? '大' : '小'}，□ 裡可以填哪一個數字？`,
      visual: `<div class="big-num sm">${H}□${o2} ${bigger ? '＞' : '＜'} ${ref}</div>`,
      choices: numChoices(rng, valid, invalid, { min: 0, max: 9 }),
      answer: String(valid),
      hint: `百位都是 ${H}，一樣大，接著要比十位。□ 和 ${T} 一樣的話，個位 ${o2} 和 ${O} 比起來會怎樣？`,
      explain: `百位一樣，十位的 □ 要比 ${T} ${bigger ? '大' : '小'}，選項裡只有 ${valid} 可以。`,
      async anim(S) {
        await S.say(`百位都是 ${H}，一樣大，所以比十位。`);
        const strip = S.html(numStrip(0, 9));
        const cells = [...strip.querySelectorAll('.cell')];
        await S.say(`□ 要比 ${T} ${bigger ? '大' : '小'}。如果 □ 也是 ${T}，個位 ${o2} ${bigger ? '比' : '比'} ${O} ${bigger ? (o2 > O ? '大' : '不夠大') : o2 < O ? '小' : '不夠小'}，${(bigger ? o2 > O : o2 < O) ? '也可以' : '就不行'}。`);
        cells.forEach((c, i) => ((bigger ? i > T : i < T) ? c.classList.add('soft') : c.classList.add('dim')));
        cells[valid].classList.add('hl');
        await S.say(`選項裡只有 ${valid} 一定可以。`);
      },
    };
  },
};

// ② 三位數的加減
function add3(rng) {
  for (;;) {
    const a = rng.int(105, 780), b = rng.int(102, 899 - a);
    const c1 = (a % 10) + (b % 10) >= 10;
    const c2 = (Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10) + (c1 ? 1 : 0) >= 10;
    if (a + b <= 999 && (c1 || c2) && !(c1 && c2)) return [a, b];
  }
}
function sub3(rng) {
  for (;;) {
    const a = rng.int(210, 989), b = rng.int(101, a - 100);
    const [a2, a1, a0] = [Math.floor(a / 100), Math.floor(a / 10) % 10, a % 10];
    const [b2, b1, b0] = [Math.floor(b / 100), Math.floor(b / 10) % 10, b % 10];
    const br0 = a0 < b0;
    const t = a1 - (br0 ? 1 : 0);
    const br1 = t < b1;
    if (br0 && a1 === 0) continue; // 不出「向 0 借」
    if (br0 && br1) continue; // 最多借一次
    if (!br0 && !br1) continue;
    if (a2 - (br1 ? 1 : 0) - b2 < 1) continue;
    return [a, b];
  }
}
const three = {
  id: '2b-3digit',
  name: '三位數的加減',
  gen(rng) {
    const plus = rng.chance(0.5);
    const [a, b] = plus ? add3(rng) : sub3(rng);
    const r = plus ? a + b : a - b;
    const op = plus ? '+' : '−';
    const t = rng.pick([
      plus ? `古威市長的市集上午來了 ${a} 人，下午又來了 ${b} 人。這一天一共來了幾人？` : `冒險灣的圖書館有 ${a} 本書，借出去 ${b} 本。還剩幾本？`,
      plus ? `灰灰的回收站上星期收了 ${a} 個瓶子，這星期收了 ${b} 個。兩個星期一共收了幾個？` : `灰灰的回收站有 ${a} 個瓶子，載走了 ${b} 個。還剩幾個？`,
      `${a} ${op} ${b} = ？`,
    ]);
    // 常見錯：忘了進位／借位
    let noCarry;
    if (plus) {
      const da = String(a).padStart(3, '0'), db = String(b).padStart(3, '0');
      noCarry = +[0, 1, 2].map((i) => (+da[i] + +db[i]) % 10).join('');
    } else {
      const da = String(a), db = String(b);
      noCarry = +[0, 1, 2].map((i) => Math.abs(+da[i] - +db[i])).join('');
    }
    return {
      text: t,
      visual: t.includes('？') && t.startsWith(String(a)) ? '' : `<div class="big-num sm">${a} ${op} ${b}</div>`,
      choices: numChoices(rng, r, [noCarry, r + (plus ? 100 : -100), r + 10, r - 10], { min: 0, max: 1200 }),
      answer: String(r),
      hint: plus ? '用直式算，哪一位加起來超過 10，就要進位到前一位。' : '用直式算，哪一位不夠減，就要向前一位借 1。',
      explain: `${a} ${op} ${b} = ${r}。`,
      anim: (S) => animColumn(S, a, b, op),
    };
  },
};

// ③ 乘法應用（0、1、交換）
const mulApp = {
  id: '2b-mulapp',
  name: '乘法的應用',
  gen(rng) {
    const form = rng.pick(['zero', 'one', 'swap', 'story']);
    if (form === 'zero') {
      const n = rng.int(3, 8);
      return {
        text: `咕咕雞有 ${n} 個蛋籃，今天每個籃子裡都是 0 顆蛋。${n} 個籃子一共有幾顆蛋？`,
        visual: `<div class="grps">${'<div class="grp empty"></div>'.repeat(n)}</div>`,
        choices: numChoices(rng, 0, [n, 1, n + 1], { min: 0, max: 20 }),
        answer: '0',
        hint: '每一個籃子都是空的，全部加起來會有幾顆？',
        explain: `0 × ${n} = 0，幾個 0 加起來還是 0。`,
        anim: (S) => animGroups(S, 'egg', 0, n, { unit: '顆', end: `${n} 個 0 加起來還是 0。` }),
      };
    }
    if (form === 'one') {
      const n = rng.int(3, 9);
      return {
        text: `萊德給每隻狗狗 1 塊狗狗餅乾，有 ${n} 隻狗狗。一共要給幾塊？`,
        visual: '',
        choices: numChoices(rng, n, [1, n + 1, 0], { min: 0, max: 20 }),
        answer: String(n),
        hint: `每隻 1 塊，有 ${n} 隻，就是 1 × ${n}。`,
        explain: `1 × ${n} = ${n}。`,
        anim: (S) => animGroups(S, 'bone', 1, n, { unit: '塊' }),
      };
    }
    if (form === 'swap') {
      const a = rng.int(3, 9), b = rng.int(2, 9);
      const right = `${b} × ${a}`;
      return {
        text: `下面哪一個算式的答案和 ${a} × ${b} 一樣？`,
        visual: '',
        choices: mixChoices(rng, lab(right), [`${a} + ${b}`, `${a} × ${b + 1}`, `${b} × ${b}`, `${a - 1} × ${b}`].map((x) => lab(x))),
        answer: right,
        hint: '乘法的兩個數交換位置，答案會一樣。',
        explain: `${a} × ${b} = ${a * b}，${b} × ${a} = ${a * b}，答案一樣。`,
        async anim(S) {
          await S.say(`${a} × ${b}：每排 ${a} 個，排 ${b} 排。`);
          const g = S.html('', 'array');
          g.style.gridTemplateColumns = `repeat(${a}, 1fr)`;
          S.put(g, 'dot', a * b);
          await S.wait(500);
          await S.say(`把它轉過來看，就變成每排 ${b} 個，排 ${a} 排，也就是 ${b} × ${a}。`);
          g.style.gridTemplateColumns = `repeat(${b}, 1fr)`;
          await S.wait(500);
          await S.eq(`${a} × ${b} = ${b} × ${a} = ${a * b}`);
        },
      };
    }
    const per = rng.int(3, 9), n = rng.int(4, 9);
    const t = rng.pick([
      { kit: 'cone', u: '個', text: `阿奇在 ${n} 個路口擺交通錐，每個路口擺 ${per} 個。一共擺了幾個？` },
      { kit: 'shell', u: '個', text: `路馬把貝殼裝成 ${n} 袋，每袋 ${per} 個。一共有幾個貝殼？` },
      { kit: 'balloon', u: '顆', text: `古威市長在市集掛了 ${n} 串氣球，每串 ${per} 顆。一共有幾顆氣球？` },
    ]);
    return {
      text: t.text,
      visual: `<div class="big-icon">${icon(t.kit)}</div>`,
      choices: numChoices(rng, per * n, [per + n, per * (n - 1), per * (n + 1)], { min: 1, max: 100 }),
      answer: String(per * n),
      hint: `每一份都是 ${per}，有 ${n} 份。`,
      explain: `${per} × ${n} = ${per * n}。`,
      anim: (S) => animGroups(S, t.kit, per, n, { unit: t.u, end: `一共 ${per * n} ${t.u}。` }),
    };
  },
};

// ④ 兩步驟（加、減、乘）
const twoStep = {
  id: '2b-twostep',
  name: '兩步驟應用題',
  gen(rng) {
    const per = rng.int(3, 9), g = rng.int(3, 7);
    const P = per * g;
    const form = rng.pick(['mulSub', 'mulAdd', 'expr', 'cmp']);
    if (form === 'cmp') {
      const [p, q] = rng.sample(PUPS, 2);
      const g2 = rng.int(2, g - 1);
      const d = per * (g - g2);
      return {
        text: `${nm(p)}有 ${g} 盒貼紙，${nm(q)}有 ${g2} 盒，每盒都是 ${per} 張。${nm(p)}比${nm(q)}多幾張？`,
        visual: '',
        choices: numChoices(rng, d, [g - g2, P, per * g2], { min: 0, max: 100 }),
        answer: String(d),
        hint: '問的是「張」，不是「盒」喔！先算出各有幾張，或是先算多了幾盒。',
        explain: `多了 ${g - g2} 盒，${per} × ${g - g2} = ${d} 張。`,
        anim: (S) => animSteps(S, [
          { say: `${nm(p)}：${per} × ${g}。`, eq: `${per} × ${g} = ${P}` },
          { say: `${nm(q)}：${per} × ${g2}。`, eq: `${per} × ${g2} = ${per * g2}` },
          { say: '再相減。', eq: `${P} − ${per * g2} = ${d}` },
        ], `${nm(p)}多 ${d} 張。`),
      };
    }
    const kit = 'bone';
    let e = rng.int(2, Math.min(9, P - 1));
    if (e === g) e = e === 9 ? 8 : e + 1;
    const sub = form === 'mulSub' || (form === 'expr' && rng.chance(0.5));
    const text = sub
      ? `小礫買了 ${g} 包狗狗餅乾，每包 ${per} 塊，他吃掉了 ${e} 塊。還剩幾塊？`
      : `阿奇有 ${g} 盒交通錐，每盒 ${per} 個，萊德又給他 ${e} 個。阿奇一共有幾個交通錐？`;
    const r = sub ? P - e : P + e;
    const right = `${per} × ${g} ${sub ? '−' : '+'} ${e}`;
    const steps = [{ say: `先算 ${g} ${sub ? '包' : '盒'}有多少：`, eq: `${per} × ${g} = ${P}` }, { say: sub ? `再減掉吃掉的 ${e} 塊。` : `再加上萊德給的 ${e} 個。`, eq: `${P} ${sub ? '−' : '+'} ${e} = ${r}` }];
    if (form === 'expr') {
      return {
        text: `${text}要用哪一個算式？`,
        visual: '',
        choices: mixChoices(rng, lab(right), [`${per} × ${g} ${sub ? '+' : '−'} ${e}`, `${per} + ${g} ${sub ? '−' : '+'} ${e}`, `${per} × ${e} ${sub ? '−' : '+'} ${g}`, `${per} × ${g + 1} ${sub ? '−' : '+'} ${e}`].map((x) => lab(x))),
        answer: right,
        hint: `先用乘法算出 ${g} 份一共多少，再看是變多還是變少。`,
        explain: `${right} = ${r}。`,
        anim: (S) => animSteps(S, steps, `算式是 ${right}。`),
      };
    }
    return {
      text,
      visual: grpsHTML(sub ? kit : 'cone', per, g),
      choices: numChoices(rng, r, [P, sub ? P + e : P - e, per + g + e], { min: 0, max: 120 }),
      answer: String(r),
      hint: '有兩個步驟：先用乘法，再加或減。',
      explain: `${per} × ${g} = ${P}，${P} ${sub ? '−' : '+'} ${e} = ${r}。`,
      anim: (S) => animSteps(S, steps, `答案是 ${r}。`),
    };
  },
};

// ⑤ 分裝與平分
const share = {
  id: '2b-share',
  name: '分裝與平分',
  gen(rng) {
    const k = rng.int(2, 6), n = rng.int(2, 5);
    const tot = k * n;
    const pack = rng.chance(0.5);
    const who = rng.sample(PUPS, n);
    const text = pack
      ? `小礫有 ${tot} 塊狗狗餅乾，每 ${k} 塊裝成一袋。可以裝幾袋？`
      : `萊德有 ${tot} 塊狗狗餅乾，平分給 ${n} 隻狗狗（${who.map(nm).join('、')}）。每隻可以分到幾塊？`;
    const ans = pack ? n : k;
    return {
      text,
      visual: `<div class="irow wide">${icon('bone').repeat(tot)}</div>`,
      choices: numChoices(rng, ans, [pack ? k : n, tot - (pack ? k : n), ans + 1], { min: 1, max: 40 }),
      answer: String(ans),
      hint: pack ? `${k} 塊 ${k} 塊拿出來，拿幾次才會拿完？想一想 ${k} × 幾 = ${tot}。` : `每隻輪流拿 1 塊，拿到沒有為止。想一想 幾 × ${n} = ${tot}。`,
      explain: pack ? `${k} × ${n} = ${tot}，可以裝 ${n} 袋。` : `${k} × ${n} = ${tot}，每隻分到 ${k} 塊。`,
      async anim(S) {
        const pool = S.box('wrap');
        const items = S.put(pool, 'bone', tot);
        await S.say(pack ? `每 ${k} 塊裝一袋：` : `輪流一隻一塊地分：`, 100);
        const row = S.html('', 'grps');
        const bags = Array.from({ length: n }, (_, i) => {
          const g = S.node('div', 'grp', null, row);
          if (!pack) S.node('span', 'glabel', nm(who[i]), g);
          return g;
        });
        if (pack) {
          for (let i = 0; i < n; i++) {
            await S.move(items.slice(i * k, i * k + k), bags[i], 450);
            S.node('span', 'num', String(i + 1), bags[i]);
          }
          await S.eq(`${k} × ${n} = ${tot}`);
          await S.say(`可以裝 ${n} 袋。`);
        } else {
          for (let r = 0; r < k; r++) {
            for (let i = 0; i < n; i++) await S.move([items[r * n + i]], bags[i], 220);
          }
          await S.say(`數一數${nm(who[0])}分到幾塊：`, 100);
          await S.count([...bags[0].querySelectorAll('.it')], { stagger: 300 });
          await S.eq(`${k} × ${n} = ${tot}`);
          await S.say(`每隻分到 ${k} 塊。`);
        }
      },
    };
  },
};

// ⑥ 分數（單位分數）
const fl = (k, n) => `${n} 分之 ${k}`;
const fraction = {
  id: '2b-frac',
  name: '認識分數',
  gen(rng) {
    const form = rng.pick(['read', 'story', 'pick', 'compare']);
    const n = rng.int(2, 8);
    const fch = (k, m) => lab(fl(k, m), frac(k, m));
    if (form === 'read') {
      const kind = rng.pick(['circle', 'rect']);
      return {
        text: '這個圖形平分成好幾份，塗色的部分是整個圖形的幾分之幾？',
        visual: fracShape(n, 1, { kind, size: 120 }),
        choices: mixChoices(rng, fch(1, n), [fch(1, n - 1), fch(1, n + 1), fch(n - 1, n), fch(n, 1)]),
        answer: fl(1, n),
        hint: '先數一數一共平分成幾份，塗色的有幾份。',
        explain: `平分成 ${n} 份，塗了其中 1 份，就是 ${fl(1, n)}。`,
        async anim(S) {
          const el = S.html(fracShape(n, 0, { kind, size: 180 }));
          const parts = [...el.querySelectorAll('.fpart')];
          await S.say('先數一數平分成幾份：', 100);
          for (let i = 0; i < n; i++) {
            parts[i].setAttribute('fill', '#fff59d');
            await S.wait(300);
            parts[i].setAttribute('fill', '#fff');
          }
          await S.say(`一共 ${n} 份，塗色的是其中 1 份。`);
          parts[0].setAttribute('fill', '#ff8a3d');
          await S.eq(`${fl(1, n)}`);
        },
      };
    }
    if (form === 'story') {
      const food = rng.pick(['披薩', '蛋糕', '西瓜']);
      const who = rng.pick(PUPS);
      return {
        text: `一個${food}平分成 ${n} 片，${nm(who)}吃了 1 片。${nm(who)}吃了整個${food}的幾分之幾？`,
        visual: fracShape(n, 1, { size: 110, color: '#ffb74d' }),
        choices: mixChoices(rng, fch(1, n), [fch(1, n - 1), fch(n - 1, n), fch(n, 1), fch(1, n + 1)]),
        answer: fl(1, n),
        hint: `整個${food}平分成幾片？吃掉的是其中幾片？`,
        explain: `平分成 ${n} 片，吃了 1 片，是 ${fl(1, n)}。`,
        async anim(S) {
          const el = S.html(fracShape(n, 0, { size: 180, color: '#ffb74d' }));
          const parts = [...el.querySelectorAll('.fpart')];
          await S.say(`${food}平分成 ${n} 片。`);
          parts[0].setAttribute('fill', '#ffb74d');
          await S.say(`${nm(who)}吃了 1 片，就是 ${n} 片裡的 1 片。`);
          await S.eq(fl(1, n));
        },
      };
    }
    if (form === 'pick') {
      const m = rng.int(3, 5);
      const opts = [
        { k: 'ok', html: fracShape(m, 1, { kind: 'rect', size: 70 }) },
        { k: 'uneq', html: fracShape(m, 1, { kind: 'rect', unequal: true, size: 70 }) },
        { k: 'more', html: fracShape(m + 1, 1, { kind: 'rect', size: 70 }) },
        { k: 'less', html: fracShape(m - 1, 1, { kind: 'rect', size: 70 }) },
      ];
      return {
        text: `哪一個圖的塗色部分是 ${fl(1, m)}？`,
        visual: '',
        choices: rng.shuffle(opts).map((o, i) => ({ label: 'ABCD'[i], html: o.html, value: o.k })),
        answer: 'ok',
        hint: `${fl(1, m)}要「平分」成 ${m} 份，每一份要一樣大喔！`,
        explain: `要平分成一樣大的 ${m} 份，塗 1 份。沒有平分的不算。`,
        async anim(S) {
          const row = S.html('', 'shape-row');
          const a = S.node('div', 'shape-cell', `${fracShape(m, 1, { kind: 'rect', size: 90 })}<p>平分成 ${m} 份 ✔</p>`, row);
          S.node('div', 'shape-cell', `${fracShape(m, 1, { kind: 'rect', unequal: true, size: 90 })}<p>沒有平分 ✘</p>`, row);
          await S.say(`${fl(1, m)}：要先平分成 ${m} 份，每份一樣大。`);
          await S.say('右邊的雖然也是分成 3 份以上，但是大小不一樣，不是平分。');
          a.classList.add('hl-row');
          await S.say(`左邊這個才是 ${fl(1, m)}。`);
        },
      };
    }
    const [x, y] = rng.sample([2, 3, 4, 5, 6, 8], 2);
    const big = Math.min(x, y);
    return {
      text: `兩個一樣大的蛋糕，一個平分成 ${x} 片，一個平分成 ${y} 片。${fl(1, x)} 個蛋糕和 ${fl(1, y)} 個蛋糕，哪一個比較大？`,
      visual: `<div class="shape-row">${fracShape(x, 1, { size: 90 })}${fracShape(y, 1, { size: 90 })}</div>`,
      choices: mixChoices(rng, fch(1, big), [fch(1, Math.max(x, y)), lab('一樣大'), lab('沒辦法比')]),
      answer: fl(1, big),
      hint: '分給越多人，每一片會變大還是變小？',
      explain: `同樣的蛋糕，切成 ${big} 片的每一片比較大，所以 ${fl(1, big)} 比較大。`,
      async anim(S) {
        const row = S.html('', 'shape-row');
        const a = S.node('div', 'shape-cell', `${fracShape(x, 1, { size: 120 })}<p>${fl(1, x)}</p>`, row);
        const b = S.node('div', 'shape-cell', `${fracShape(y, 1, { size: 120 })}<p>${fl(1, y)}</p>`, row);
        await S.say('一樣大的蛋糕，切得越多片，每一片就越小。');
        (x < y ? a : b).classList.add('hl-row');
        await S.say(`所以 ${fl(1, big)} 比較大。`);
      },
    };
  },
};

// ⑦ 公尺與公分
const mcm = (cm) => (cm % 100 ? `${Math.floor(cm / 100)} 公尺 ${cm % 100} 公分` : `${cm / 100} 公尺`);
const meter = {
  id: '2b-meter',
  name: '公尺與公分',
  gen(rng) {
    const form = rng.pick(['toCm', 'toM', 'longest', 'add']);
    const m = rng.int(1, 3), c = rng.pick([rng.int(1, 9), rng.int(10, 95)]);
    const cm = m * 100 + c;
    const bar = async (S, total) => {
      const wrap = S.html('', 'mbar');
      for (let i = 0; i < Math.floor(total / 100); i++) {
        S.node('div', 'mseg pop', '1 公尺<br><small>100 公分</small>', wrap);
        await S.wait(300);
      }
      if (total % 100) {
        const d = S.node('div', 'cseg pop', `${total % 100} 公分`, wrap);
        d.style.flex = `${(total % 100) / 100}`;
      }
      await S.wait(300);
    };
    if (form === 'toCm') {
      return {
        text: `毛毛的雲梯長 ${m} 公尺 ${c} 公分，是幾公分？`,
        visual: '',
        choices: numChoices(rng, cm, [m * 10 + c < cm ? (c < 10 ? m * 100 + c * 10 : m * 1000 + c) : m * 1000 + c, m + c, m * 10 + c], { min: 1, max: 9999, unit: ' 公分' }),
        answer: String(cm),
        hint: `1 公尺是 100 公分，${m} 公尺是幾公分？${c < 10 ? '十位沒有數字時要寫 0 喔！' : ''}`,
        explain: `${m} 公尺 = ${m * 100} 公分，再加 ${c} 公分，是 ${cm} 公分。`,
        async anim(S) {
          await bar(S, cm);
          await S.say(`${m} 公尺就是 ${m} 個 100 公分，是 ${m * 100} 公分。`);
          await S.eq(`${m * 100} + ${c} = ${cm} 公分`);
        },
      };
    }
    if (form === 'toM') {
      const right = mcm(cm);
      return {
        text: `天天的風箏線長 ${cm} 公分，是幾公尺幾公分？`,
        visual: '',
        choices: mixChoices(rng, lab(right), [`${Math.floor(cm / 10)} 公尺 ${cm % 10} 公分`, `${m} 公尺 ${c * 10 > 99 ? c + 1 : c * 10} 公分`, `${m + 1} 公尺 ${c} 公分`, `${cm} 公尺`].map((x) => lab(x))),
        answer: right,
        hint: '每 100 公分就是 1 公尺。',
        explain: `${cm} 公分 = ${m * 100} 公分 + ${c} 公分 = ${right}。`,
        async anim(S) {
          await bar(S, cm);
          await S.say(`${cm} 公分裡有 ${m} 個 100 公分，還剩 ${c} 公分。`);
          await S.eq(right);
        },
      };
    }
    if (form === 'longest') {
      const base = rng.int(1, 2) * 100;
      const vals = rng.shuffle([base - rng.int(2, 9), base + rng.int(3, 9), base, base + rng.int(10, 40)]);
      const mx = Math.max(...vals);
      const labelOf = (v) => (rng.chance(0.5) || v < 100 ? `${v} 公分` : mcm(v));
      const labels = vals.map(labelOf);
      return {
        text: `四條繩子的長度如下，哪一條最長？`,
        visual: '',
        choices: vals.map((v, i) => ({ label: labels[i], value: String(v) })),
        answer: String(mx),
        hint: '先把全部換成公分，再來比。',
        explain: `換成公分：${vals.join('、')}，最長的是 ${mx} 公分（${mcm(mx)}）。`,
        anim: (S) => animSteps(S, [
          { say: '單位不一樣不能直接比，先全部換成公分：', eq: labels.map((l, i) => `${l} = ${vals[i]} 公分`).join('<br>') },
          { say: `最長的是 ${mx} 公分。` },
        ]),
      };
    }
    const a = rng.int(55, 95), b = rng.int(100 - a + 5, 60);
    const s = a + b;
    const right = mcm(s);
    return {
      text: `毛毛的水管長 ${a} 公分，再接上一條 ${b} 公分的水管。接起來一共是幾公尺幾公分？`,
      visual: '',
      choices: mixChoices(rng, lab(right), [`${s} 公尺`, `${Math.floor(s / 100) + 1} 公尺 ${s % 100} 公分`, `${Math.floor(s / 10)} 公尺 ${s % 10} 公分`, `${Math.floor(s / 100)} 公尺 ${(s % 100) + 10} 公分`].map((x) => lab(x))),
      answer: right,
      hint: '先把公分加起來，超過 100 公分的部分換成 1 公尺。',
      explain: `${a} + ${b} = ${s} 公分 = ${right}。`,
      async anim(S) {
        await animSteps(S, [{ say: '先把兩條加起來：', eq: `${a} + ${b} = ${s} 公分` }]);
        await bar(S, s);
        await S.eq(right);
      },
    };
  },
};

// ⑧ 時間與月曆
const tl = (h, m) => (m ? `${h} 點 ${m} 分` : `${h} 點`);
const h12 = (h) => ((h - 1 + 12) % 12) + 1;
const MONTH31 = [1, 3, 5, 7, 8, 10, 12];
const timeCal = {
  id: '2b-time',
  name: '時間與月曆',
  gen(rng) {
    const form = rng.pick(['later', 'later', 'convert', 'cal', 'cal', 'month']);
    if (form === 'later') {
      const h = rng.int(1, 11), m = rng.pick([10, 15, 20, 30, 35, 40, 45, 50]), d = rng.pick([15, 20, 25, 30, 40]);
      let eh = h, em = m + d;
      if (em >= 60) { eh = h12(h + 1); em -= 60; }
      const ans = tl(eh, em);
      const who = rng.pick(['天天開直升機巡邏', '路馬開氣墊船救援', '阿奇開警車巡邏']);
      const wrongs = [tl(h, m + d < 60 ? m + d + 5 : em), m + d >= 60 ? tl(h, em) : tl(h12(h + 1), em), tl(eh, (em + 10) % 60), tl(h12(eh + 1), em)];
      return {
        text: `${who.slice(0, 2)} ${tl(h, m)}出發去${who.slice(2)}，過了 ${d} 分鐘回來。幾點幾分回來？`,
        visual: clock(h, m),
        choices: mixChoices(rng, lab(ans), wrongs.filter((w) => w !== ans).map((w) => lab(w))),
        answer: ans,
        hint: m + d >= 60 ? '分鐘加起來超過 60 分，就是過了 1 個小時，點要多 1。' : `${m} 分再過 ${d} 分是幾分？`,
        explain: m + d >= 60 ? `${m} + ${d} = ${m + d} 分，60 分是 1 小時，所以是 ${ans}。` : `${m} + ${d} = ${m + d}，是 ${ans}。`,
        async anim(S) {
          const el = S.html(clock(h, m, { size: 220 }), 'clock-stage');
          el.querySelector('.hand-m').dataset.a = m * 6;
          await S.say(`出發時是 ${tl(h, m)}。長針要再走 ${d} 分，${d / 5} 大格：`, 100);
          await spinClock(S, el, eh, em, 2200);
          if (m + d >= 60) await S.say(`長針走過了 12，表示過了一個小時，點要變成 ${eh}。`);
          await S.eq(ans);
        },
      };
    }
    if (form === 'convert') {
      const q = rng.pick([
        { t: '1 小時是幾分鐘？', a: 60, tr: [100, 30, 12] },
        { t: '半個小時是幾分鐘？', a: 30, tr: [50, 60, 15] },
        { t: '1 天有幾個小時？', a: 24, tr: [12, 60, 100] },
        { t: '1 小時 20 分鐘是幾分鐘？', a: 80, tr: [120, 21, 100] },
        { t: '90 分鐘是 1 小時又幾分鐘？', a: 30, tr: [90, 10, 50] },
      ]);
      return {
        text: q.t,
        visual: clock(12, 0, { size: 120 }),
        choices: numChoices(rng, q.a, q.tr, { min: 1, max: 200 }),
        answer: String(q.a),
        hint: '長針走一整圈是 1 小時，一圈有 60 小格，就是 60 分鐘。',
        explain: `1 小時 = 60 分鐘，1 天 = 24 小時。答案是 ${q.a}。`,
        async anim(S) {
          const el = S.html(clock(12, 0, { size: 200 }), 'clock-stage');
          await S.say('長針走一整圈，是 1 小時：');
          await spinClock(S, el, 1, 0, 2400);
          await S.say('一圈有 60 小格，所以 1 小時 = 60 分鐘。');
          await S.eq(`答案：${q.a}`);
        },
      };
    }
    if (form === 'month') {
      const right = rng.pick(MONTH31);
      const wrongs = rng.sample([2, 4, 6, 9, 11], 3);
      return {
        text: '下面哪一個月有 31 天？',
        visual: '',
        choices: mixChoices(rng, lab(`${right} 月`), wrongs.map((w) => lab(`${w} 月`))),
        answer: `${right} 月`,
        hint: '大月有 31 天：1、3、5、7、8、10、12 月。可以用拳頭上的凸起來記。',
        explain: `${right} 月是大月，有 31 天。2 月最短，4、6、9、11 月是 30 天。`,
        async anim(S) {
          const row = S.html('', 'months');
          for (let mo = 1; mo <= 12; mo++) S.node('span', 'mo' + (MONTH31.includes(mo) ? ' big' : ''), `${mo}月<br><small>${mo === 2 ? '28/29' : MONTH31.includes(mo) ? 31 : 30}天</small>`, row);
          await S.say('大月有 31 天：1、3、5、7、8、10、12 月。');
          row.children[right - 1].classList.add('hl');
          await S.say(`所以答案是 ${right} 月。`);
        },
      };
    }
    // 月曆
    const y = 2027, mo = rng.int(1, 12);
    const first = new Date(y, mo - 1, 1).getDay();
    const nd = monthDays(y, mo);
    const sub = rng.pick(['nth', 'weekday', 'span']);
    const vis = calendarHTML(y, mo);
    if (sub === 'nth') {
      const wd = rng.int(0, 6), k = rng.int(2, 4);
      const d = 1 + ((wd - first + 7) % 7) + 7 * (k - 1);
      return {
        text: `這是 ${y} 年 ${mo} 月的月曆。這個月的第 ${k} 個星期${WEEK[wd]}是幾日？`,
        visual: vis,
        choices: numChoices(rng, d, [d - 7, d + 7, d + 1], { min: 1, max: nd, unit: ' 日' }),
        answer: String(d),
        hint: `找到星期${WEEK[wd]}那一行，從上面往下數第 ${k} 個。`,
        explain: `星期${WEEK[wd]}那一行從上往下數，第 ${k} 個是 ${d} 日。`,
        async anim(S) {
          const el = S.html(vis);
          await S.say(`找到星期${WEEK[wd]}那一行，從上往下數：`, 100);
          for (let i = 1; i <= k; i++) {
            const dd = 1 + ((wd - first + 7) % 7) + 7 * (i - 1);
            const c = el.querySelector(`[data-d="${dd}"]`);
            c.classList.add(i === k ? 'hl' : 'hl2');
            S.node('span', 'num', String(i), c);
            await S.wait(500);
          }
          await S.say(`第 ${k} 個是 ${d} 日。`);
        },
      };
    }
    if (sub === 'weekday') {
      const d = rng.int(8, nd);
      const wd = (first + d - 1) % 7;
      return {
        text: `這是 ${y} 年 ${mo} 月的月曆。古威市長的市集在 ${mo} 月 ${d} 日，那天是星期幾？`,
        visual: vis,
        choices: mixChoices(rng, lab(`星期${WEEK[wd]}`), [1, -1, 2, 3].map((x) => lab(`星期${WEEK[(wd + x + 7) % 7]}`))),
        answer: `星期${WEEK[wd]}`,
        hint: `先在月曆上找到 ${d}，再往上看它在哪一行。`,
        explain: `${d} 日在星期${WEEK[wd]}那一行。`,
        async anim(S) {
          const el = S.html(vis);
          const c = el.querySelector(`[data-d="${d}"]`);
          c.classList.add('hl');
          await S.say(`先找到 ${d} 日。`);
          el.querySelectorAll('.cal-g b')[wd].classList.add('hl');
          await S.say(`往上看，是星期${WEEK[wd]}。`);
        },
      };
    }
    const a = rng.int(2, 10), b = a + rng.pick([7, 7, 14, 5, 9]);
    return {
      text: `這是 ${y} 年 ${mo} 月的月曆。阿奇從 ${mo} 月 ${a} 日開始放假，放到 ${mo} 月 ${b} 日的前一天。從 ${a} 日到 ${b} 日，經過了幾天？`,
      visual: vis,
      choices: numChoices(rng, b - a, [b - a + 1, b - a - 1, b], { min: 1, max: 31, unit: ' 天' }),
      answer: String(b - a),
      hint: `從 ${a} 日到 ${b} 日，用 ${b} − ${a} 算，起點那天不算「經過」。`,
      explain: `${b} − ${a} = ${b - a}，經過了 ${b - a} 天。`,
      async anim(S) {
        const el = S.html(vis);
        el.querySelector(`[data-d="${a}"]`).classList.add('hl2');
        await S.say(`從 ${a} 日出發，每過一天跳一格：`, 100);
        for (let d = a + 1; d <= b; d++) {
          const c = el.querySelector(`[data-d="${d}"]`);
          c.classList.add('soft');
          S.node('span', 'num', String(d - a), c);
          await S.wait(260);
        }
        await S.eq(`${b} − ${a} = ${b - a}`);
        await S.say(`經過了 ${b - a} 天。`);
      },
    };
  },
};

// ⑨ 容量、重量、面積
const measureCmp = {
  id: '2b-capacity',
  name: '容量、重量與面積',
  gen(rng) {
    const form = rng.pick(['cap', 'weight', 'scale', 'area']);
    const [p, q] = rng.sample(PUPS, 2);
    if (form === 'cap') {
      const a = rng.int(4, 9), b = rng.int(2, a - 1);
      return {
        text: `${nm(p)}和${nm(q)}用一樣大的杯子裝水。${nm(p)}的水壺可以倒滿 ${a} 杯，${nm(q)}的水壺可以倒滿 ${b} 杯。誰的水壺裝得比較多？多幾杯？`.replace('誰的水壺裝得比較多？多幾杯？', `${nm(p)}的水壺比${nm(q)}的多裝幾杯？`),
        visual: `<div class="groups">${jug('#42a5f5', nm(p))}${jug('#66bb6a', nm(q))}</div>`,
        choices: numChoices(rng, a - b, [a + b, a, b], { min: 0, max: 20, unit: ' 杯' }),
        answer: String(a - b),
        hint: '杯子一樣大，倒出的杯數越多，裝得越多。',
        explain: `${a} − ${b} = ${a - b}，多裝 ${a - b} 杯。`,
        async anim(S) {
          const r1 = S.box('', S.el, nm(p));
          await S.add(r1, 'cup', a, { stagger: 150 });
          const r2 = S.box('', S.el, nm(q));
          await S.add(r2, 'cup', b, { stagger: 150 });
          await S.eq(`${a} − ${b} = ${a - b}`);
          await S.say(`${nm(p)}的水壺多裝 ${a - b} 杯。`);
        },
      };
    }
    if (form === 'weight') {
      const a = rng.int(4, 9), b = rng.int(2, 9);
      const [x, y] = rng.sample(['蘋果', '西瓜', '鳳梨', '書包', '玩具車'], 2);
      const heavier = a > b ? x : a < b ? y : '一樣重';
      return {
        text: `用天平量：${x}和 ${a} 個積木一樣重，${y}和 ${b} 個積木一樣重。哪一個比較重？`,
        visual: `<div class="groups">${scaleSVG(x, `${a}個積木`)}${scaleSVG(y, `${b}個積木`)}</div>`,
        choices: mixChoices(rng, lab(heavier), [x, y, '一樣重', '沒辦法知道'].map((w) => lab(w))),
        answer: heavier,
        hint: '用一樣的積木來量，需要的積木越多，就越重。',
        explain: a === b ? `都是 ${a} 個積木，一樣重。` : `${a > b ? x : y}要 ${Math.max(a, b)} 個積木，比較重。`,
        async anim(S) {
          const r1 = S.box('', S.el, x);
          S.put(r1, 'cube', a);
          const r2 = S.box('', S.el, y);
          S.put(r2, 'cube', b);
          await S.say('積木都一樣重，數數看各要幾個：');
          await S.say(`${x} ${a} 個，${y} ${b} 個。`);
          await S.say(a === b ? '一樣多，所以一樣重。' : `積木比較多的${heavier}比較重。`);
        },
      };
    }
    if (form === 'scale') {
      const items = rng.sample(['蘋果', '橘子', '香蕉'], 3); // 由重到輕
      const t1 = rng.chance(0.5);
      const ask = rng.pick(['重', '輕']);
      const ans = ask === '重' ? items[0] : items[2];
      return {
        text: `天平一：${items[0]}比${items[1]}重。天平二：${items[1]}比${items[2]}重。哪一個最${ask}？`,
        visual: `<div class="groups">${scaleSVG(items[0], items[1], 1)}${scaleSVG(t1 ? items[2] : items[1], t1 ? items[1] : items[2], t1 ? -1 : 1)}</div>`,
        choices: mixChoices(rng, lab(ans), [...items, '一樣重'].map((w) => lab(w))),
        answer: ans,
        hint: '天平往下沉的那一邊比較重。把三個東西從重排到輕。',
        explain: `由重到輕是：${items.join('、')}，最${ask}的是${ans}。`,
        async anim(S) {
          const wrap = S.html('', 'bars');
          const lens = [90, 62, 36];
          await S.say('天平往下沉的那一邊比較重。');
          items.forEach((it, i) => S.node('div', 'bar-line', `<span class="who">${it}</span><div class="bar pop" style="width:${lens[i]}%;background:${['#ef5350', '#ffb74d', '#ffee58'][i]}"></div>`, wrap));
          await S.say(`由重到輕：${items.join('、')}。`);
          wrap.children[ask === '重' ? 0 : 2].classList.add('hl-row');
          await S.say(`最${ask}的是${ans}。`);
        },
      };
    }
    let a, b, A, B;
    do {
      a = rng.int(5, 10); b = rng.int(4, 9);
    } while (a === b);
    A = polyomino(rng, a);
    B = polyomino(rng, b);
    const ans = a - b;
    const bigP = a > b ? p : q;
    return {
      text: `${nm(p)}和${nm(q)}各用方格紙剪了一個圖形（每一格一樣大）。誰的圖形比較大？大幾格？`.replace('誰的圖形比較大？大幾格？', `${nm(p)}的圖形比${nm(q)}的${ans > 0 ? '大' : '小'}幾格？`),
      visual: `<div class="groups"><div class="gl"><b>${nm(p)}</b>${gridShape(A, { color: '#90caf9' })}</div><div class="gl"><b>${nm(q)}</b>${gridShape(B, { color: '#ffcc80' })}</div></div>`,
      choices: numChoices(rng, Math.abs(ans), [a, b, a + b], { min: 0, max: 30, unit: ' 格' }),
      answer: String(Math.abs(ans)),
      hint: '數一數每個圖形各佔了幾格，再比一比。',
      explain: `${nm(p)}的 ${a} 格，${nm(q)}的 ${b} 格，相差 ${Math.abs(ans)} 格。`,
      async anim(S) {
        const el = S.html(`<div class="groups"><div class="gl"><b>${nm(p)}</b>${gridShape(A, { color: '#90caf9' })}</div><div class="gl"><b>${nm(q)}</b>${gridShape(B, { color: '#ffcc80' })}</div></div>`);
        const [gA, gB] = [...el.querySelectorAll('svg')];
        const label = async (g, cells) => {
          for (let i = 0; i < cells.length; i++) {
            const [r, c] = cells[i];
            g.insertAdjacentHTML('beforeend', `<text class="pop" x="${c * 22 + 12}" y="${r * 22 + 16}" text-anchor="middle" font-size="12" font-weight="900" fill="#1e3a8a">${i + 1}</text>`);
            await S.wait(220);
          }
        };
        await S.say(`數${nm(p)}的：`, 100);
        await label(gA, A);
        await S.say(`數${nm(q)}的：`, 100);
        await label(gB, B);
        await S.eq(`${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(ans)}`);
        await S.say(`${nm(bigP)}的比較大，大 ${Math.abs(ans)} 格。`);
      },
    };
  },
};

// ⑩ 立體形體
const solidT = {
  id: '2b-solid',
  name: '立體形體',
  gen(rng) {
    const form = rng.pick(['stack', 'stack', 'parts', 'face']);
    if (form === 'stack') {
      const R = 2, C = rng.int(2, 3);
      const hs = Array.from({ length: R }, () => Array.from({ length: C }, () => rng.int(1, 3)));
      const sum = hs.flat().reduce((a, b) => a + b, 0);
      const cols = R * C;
      return {
        text: '小礫用一樣大的積木疊成這個形狀，每一疊都是從地上疊上來的。一共用了幾個積木？',
        visual: isoStack(hs),
        choices: numChoices(rng, sum, [cols, sum - 1, sum + 1, sum - hs[0].reduce((a, b) => a + b, 0) + C], { min: 1, max: 30 }),
        answer: String(sum),
        hint: '被擋住、看不到的積木也要算！每一疊都要從下面撐起來。',
        explain: `每一疊的高度是 ${hs.flat().join('、')}，加起來是 ${sum} 個。`,
        async anim(S) {
          const el = S.html(isoStack(hs, 36));
          const svg = el.querySelector('svg');
          await S.say('一疊一疊數，看看每疊有幾層高：', 100);
          let run = 0;
          for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
            const [x, y] = isoTop(hs, r, c, 36);
            run += hs[r][c];
            svg.insertAdjacentHTML('beforeend', `<g class="pop"><circle cx="${x}" cy="${y}" r="10" fill="#1e3a8a"/><text x="${x}" y="${y + 1}" text-anchor="middle" dominant-baseline="middle" font-size="13" font-weight="900" fill="#fff">${hs[r][c]}</text></g>`);
            await S.wait(500);
          }
          await S.eq(`${hs.flat().join(' + ')} = ${sum}`);
          await S.say(`一共用了 ${sum} 個積木。`);
        },
      };
    }
    if (form === 'parts') {
      const kind = rng.pick(['cube', 'cuboid']);
      const nm2 = kind === 'cube' ? '正方體' : '長方體';
      const what = rng.pick([['面', 6], ['頂點', 8], ['邊', 12]]);
      return {
        text: `灰灰撿到一個${kind === 'cube' ? '骰子' : '牛奶盒'}，它是${nm2}。${nm2}有幾個${what[0]}？`,
        visual: boxSolid(kind, 130),
        choices: numChoices(rng, what[1], [3, what[1] === 6 ? 4 : what[1] === 8 ? 4 : 9, 6, 8, 12].filter((x) => x !== what[1]), { min: 1, max: 20 }),
        answer: String(what[1]),
        hint: '看不到的後面、下面、左邊也要算喔！',
        explain: `${nm2}有 6 個面、8 個頂點、12 條邊。`,
        async anim(S) {
          S.html(boxSolid(kind, 180));
          if (what[0] === '面') {
            await S.say('看得到的有：前面、上面、右邊，3 個面。');
            await S.say('看不到的還有：後面、下面、左邊，又是 3 個面。');
            await S.eq('3 + 3 = 6 個面');
          } else if (what[0] === '頂點') {
            await S.say('上面一圈有 4 個頂點，下面一圈也有 4 個頂點。');
            await S.eq('4 + 4 = 8 個頂點');
          } else {
            await S.say('上面一圈有 4 條邊，下面一圈有 4 條邊，中間直直的也有 4 條邊。');
            await S.eq('4 + 4 + 4 = 12 條邊');
          }
        },
      };
    }
    const kind = rng.pick(['cube', 'cuboid']);
    const right = kind === 'cube' ? '6 個面都是一樣大的正方形' : '6 個面都是長方形（有的可能是正方形）';
    const wrongs = kind === 'cube' ? ['6 個面都是長方形', '有 4 個三角形的面', '只有 3 個面'] : ['6 個面都是三角形', '有圓形的面', '只有 4 個面'];
    return {
      text: `關於${kind === 'cube' ? '正方體' : '長方體'}，哪一句話是對的？`,
      visual: boxSolid(kind, 130),
      choices: mixChoices(rng, lab(right), wrongs.map((w) => lab(w))),
      answer: right,
      hint: '把每一個面想像成蓋印章，蓋出來的是什麼形狀？',
      explain: kind === 'cube' ? '正方體有 6 個面，每個面都是一樣大的正方形。' : '長方體有 6 個面，面都是長方形，相對的兩個面一樣大。',
      async anim(S) {
        const el = S.html(boxSolid(kind, 180));
        for (const f of ['f-front', 'f-top', 'f-side']) {
          el.querySelector('.' + f).setAttribute('fill', '#ffd54f');
          await S.wait(500);
        }
        await S.say(kind === 'cube' ? '正方體每一面都是一樣大的正方形，一共 6 面。' : '長方體的面都是長方形，一共 6 面，相對的兩面一樣大。');
      },
    };
  },
};

export default [cmp, three, mulApp, twoStep, share, fraction, meter, timeCal, measureCmp, solidT];
