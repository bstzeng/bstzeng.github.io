// 三年級上學期：10 種題型
import { numChoices, mixChoices, lab, nm, PUPS } from '../core.js';
import { icon } from '../art.js';
import { frac, fracShape, polygonPts } from '../art2.js';
import { placeTable, rulerMM, angleSVG, beaker } from '../art3.js';
import { animColumn, animSteps } from '../shared2.js';
import { animMulCol, animDeal, animPlace, animCompareRows } from '../shared3.js';
import { sfx } from '../audio.js';

const P4 = ['千位', '百位', '十位', '個位'];
const digitsOf = (n) => String(n).split('').map(Number);

// ① 10000 以內的數
const num10000 = {
  id: '3a-num10000',
  name: '10000 以內的數',
  gen(rng) {
    const form = rng.pick(['place', 'compose', 'compare', 'skip']);
    if (form === 'place') {
      let ds;
      do ds = rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 4); while (ds[0] === 0);
      const pos = rng.pick([0, 1, 2].filter((i) => ds[i] !== 0));
      const d = ds[pos], n = Number(ds.join(''));
      const val = d * 10 ** (3 - pos);
      return {
        text: `${n} 裡面的「${d}」代表多少？`,
        visual: `<div class="big-num">${ds.map((c, i) => (i === pos ? `<u>${c}</u>` : c)).join('')}</div>`,
        choices: numChoices(rng, val, [d, d * 10, d * 100, d * 1000].filter((v) => v !== val), { min: 1, max: 9999 }),
        answer: String(val),
        hint: '從右邊數過來：個位、十位、百位、千位。這個數字在哪一位？',
        explain: `${d} 在${P4[pos]}，代表 ${d} 個${['千', '百', '十'][pos]}，就是 ${val}。`,
        anim: (S) => animPlace(S, n, { intro: `把 ${n} 放進位值表：`, hl: pos, end: `答案是 ${val}。` }),
      };
    }
    if (form === 'compose') {
      const th = rng.int(1, 9), a = rng.int(1, 9), o = rng.int(1, 9);
      const noH = rng.chance(0.5);
      const n = noH ? th * 1000 + a * 10 + o : th * 1000 + a * 100 + o;
      const parts = noH ? `${th} 個千、${a} 個十和 ${o} 個一` : `${th} 個千、${a} 個百和 ${o} 個一`;
      const traps = noH
        ? [th * 100 + a * 10 + o, th * 1000 + a * 100 + o * 10, th * 1000 + o * 10 + a]
        : [th * 100 + a * 10 + o, th * 1000 + a * 100 + o * 10, th * 1000 + o * 100 + a];
      return {
        text: `小礫清點工地的磚塊：有 ${parts}。一共有幾塊磚？`,
        visual: placeTable(0, { blank: true }),
        choices: numChoices(rng, n, traps, { min: 1, max: 9999 }),
        answer: String(n),
        hint: `沒有${noH ? '百' : '十'}的時候，${noH ? '百位' : '十位'}要寫 0，不可以跳過喔！`,
        explain: `${parts}，寫成 ${n}，${noH ? '百位' : '十位'}是 0。`,
        anim: (S) => animPlace(S, n, { intro: `千放千位，${noH ? '十放十位' : '百放百位'}，一放個位。沒有的那一位寫 0：`, hl: noH ? 1 : 2, end: `一共有 ${n} 塊磚。` }),
      };
    }
    if (form === 'compare') {
      const th = rng.int(1, 9);
      const pool = rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== th), 3);
      const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
      const nums = rng.sample(perms, 4).map((p) => th * 1000 + pool[p[0]] * 100 + pool[p[1]] * 10 + pool[p[2]]);
      const max = rng.chance(0.6);
      const ans = max ? Math.max(...nums) : Math.min(...nums);
      const who = rng.sample(PUPS, 4);
      return {
        text: `四隻狗狗各寫了一個數，哪一個數${max ? '最大' : '最小'}？`,
        visual: `<div class="irow">${nums.map((v, i) => `<span class="tag">${nm(who[i])}：${v}</span>`).join('')}</div>`,
        choices: nums.map((v) => ({ label: String(v), value: String(v) })),
        answer: String(ans),
        hint: '位數一樣多的時候，從最左邊的千位開始比，一樣就再比下一位。',
        explain: `千位都是 ${th}，接著比百位、十位……${max ? '最大' : '最小'}的是 ${ans}。`,
        async anim(S) {
          await S.say('從千位開始，一位一位比：');
          await animCompareRows(S, nums.map(String), { mode: max ? 'max' : 'min', names: who.map(nm), places: P4 });
          await S.eq(`${max ? '最大' : '最小'}的是 ${ans}`);
        },
      };
    }
    const step = rng.pick([1, 10, 100]);
    const big = rng.int(2, 9) * 1000;
    const down = rng.chance(0.35);
    const seq = down ? [big + 2 * step, big + step, big] : [big - 2 * step, big - step, big];
    const shown = seq.slice(0, 2), ans = seq[2];
    const nxt = down ? ans - step : ans + step;
    return {
      text: `阿奇在路上發號碼牌，一次${down ? '少' : '多'} ${step}：${shown.join('、')}、□、${nxt}。□ 是多少？`,
      visual: `<div class="strip">${[...shown, '□', nxt].map((v) => `<span class="cell${v === '□' ? ' blank' : ''}">${v}</span>`).join('')}</div>`,
      choices: numChoices(rng, ans, [shown[1] + (down ? -1 : 1) * step * 10, down ? ans - 1000 + step * 9 : ans + 1000 - step * 10, shown[1] + (down ? -1 : 1)], { min: 1, max: 9999 }),
      answer: String(ans),
      hint: `${shown[1]} ${down ? '少' : '多'} ${step} 是多少？要${down ? '借位' : '進位'}喔！`,
      explain: `${shown[1]} ${down ? '−' : '+'} ${step} = ${ans}。`,
      async anim(S) {
        const el = S.html(`<div class="strip">${[...shown, ans, nxt].map((v) => `<span class="cell">${v}</span>`).join('')}</div>`);
        const cells = [...el.querySelectorAll('.cell')];
        cells[2].textContent = '□';
        cells[2].classList.add('blank');
        await S.say(`每一次${down ? '少' : '多'} ${step}。`);
        cells[1].classList.add('hl2');
        await S.say(`${shown[1]} ${down ? '−' : '+'} ${step}：`, 100);
        cells[2].textContent = ans;
        cells[2].classList.remove('blank');
        cells[2].classList.add('hl');
        sfx('ding');
        if (!down) await S.say(`${step === 1 ? '個位' : step === 10 ? '十位' : '百位'}滿 10 要往前進位，一路進到千位，變成 ${ans}。`);
        else await S.say(`${step === 1 ? '個位' : step === 10 ? '十位' : '百位'}不夠減，要一路向千位借，變成 ${ans}。`);
        await S.eq(`${shown[1]} ${down ? '−' : '+'} ${step} = ${ans}`);
      },
    };
  },
};

// 四位數加減的出題
const carries = (a, b) => {
  let c = 0, n = 0;
  for (let k = 0; k < 4; k++) {
    const s = (Math.floor(a / 10 ** k) % 10) + (Math.floor(b / 10 ** k) % 10) + c;
    c = s >= 10 ? 1 : 0;
    n += c;
  }
  return n;
};
const borrows = (a, b) => {
  let c = 0, n = 0;
  for (let k = 0; k < 4; k++) {
    const x = (Math.floor(a / 10 ** k) % 10) - c, y = Math.floor(b / 10 ** k) % 10;
    c = x < y ? 1 : 0;
    n += c;
  }
  return n;
};
const noCarrySum = (a, b) => Number([0, 1, 2, 3].map((k) => ((Math.floor(a / 10 ** k) % 10) + (Math.floor(b / 10 ** k) % 10)) % 10).reverse().join(''));
const absDiff = (a, b) => Number([0, 1, 2, 3].map((k) => Math.abs((Math.floor(a / 10 ** k) % 10) - (Math.floor(b / 10 ** k) % 10))).reverse().join(''));

// ② 四位數的加減
const addSub4 = {
  id: '3a-addsub',
  name: '四位數的加減',
  gen(rng) {
    const form = rng.pick(['add', 'sub', 'sub', 'check']);
    if (form === 'add') {
      let a, b;
      do { a = rng.int(1200, 6999); b = rng.int(150, 2999); } while (a + b > 9999 || carries(a, b) < 2);
      const s = a + b;
      const text = rng.pick([
        `冒險灣的市集上午來了 ${a} 人，下午又來了 ${b} 人。這一天一共來了幾人？`,
        `灰灰的回收站上個月收了 ${a} 個瓶子，這個月收了 ${b} 個。兩個月一共收了幾個？`,
        `${a} + ${b} = ？`,
      ]);
      return {
        text,
        visual: text.startsWith(String(a)) ? '' : `<div class="big-num sm">${a} + ${b}</div>`,
        choices: numChoices(rng, s, [noCarrySum(a, b), s + 1000, s - 10, s + 100], { min: 0, max: 99999 }),
        answer: String(s),
        hint: '用直式，位置對齊，從個位開始加；滿 10 要進位。',
        explain: `${a} + ${b} = ${s}。`,
        anim: (S) => animColumn(S, a, b, '+'),
      };
    }
    let a, b;
    do {
      a = rng.chance(0.45) ? rng.int(2, 9) * 1000 + rng.pick([0, rng.int(1, 9) * 10, rng.int(1, 9)]) : rng.int(2000, 9999);
      b = rng.int(150, a - 300);
    } while (borrows(a, b) < 1 || a - b < 100 || absDiff(a, b) === a - b);
    const r = a - b;
    if (form === 'check') {
      const wrong = absDiff(a, b);
      return {
        text: `毛毛算 ${a} − ${b}，算出來是 ${wrong}。正確的答案是多少？`,
        visual: `<div class="big-num sm">${a} − ${b}</div>`,
        choices: numChoices(rng, r, [wrong, r + 1000, r + 10, r - 100], { min: 0, max: 9999 }),
        answer: String(r),
        hint: '不夠減的時候，不可以倒過來用小的減大的，要向前一位借 1。',
        explain: `毛毛把不夠減的位倒過來減了。正確是 ${a} − ${b} = ${r}。`,
        anim: (S) => animColumn(S, a, b, '−', { intro: '毛毛遇到不夠減，就用大的減小的，這樣不對。重新算一次：' }),
      };
    }
    const text = rng.pick([
      `小礫的工地有 ${a} 塊磚，蓋圍牆用掉了 ${b} 塊。還剩幾塊磚？`,
      `古威市長有 ${a} 元，買了一個 ${b} 元的新雞窩送給咕咕雞。還剩幾元？`,
      `韓丁納市長的城市要辦比賽，準備了 ${a} 顆氣球，被風吹走了 ${b} 顆。還剩幾顆？`,
    ]);
    return {
      text,
      visual: `<div class="big-num sm">${a} − ${b}</div>`,
      choices: numChoices(rng, r, [absDiff(a, b), r + 1000, r - 10, r + 100], { min: 0, max: 9999 }),
      answer: String(r),
      hint: '用直式從個位減起；不夠減就向前一位借 1。遇到 0 要再往前借。',
      explain: `${a} − ${b} = ${r}。`,
      anim: (S) => animColumn(S, a, b, '−'),
    };
  },
};

// 忘了進位的乘法
const noCarryMul = (a, b) => Number(digitsOf(a).map((d) => (d * b) % 10).join(''));

// ③ 乘法（二、三位數 × 一位數）
const mul1 = {
  id: '3a-mul',
  name: '二、三位數乘以一位數',
  gen(rng) {
    let a, b;
    do {
      a = rng.chance(0.5) ? rng.int(13, 98) : rng.int(102, 389);
      b = rng.int(3, 9);
    } while (a % 10 === 0 || a * b > 2999 || noCarryMul(a, b) === a * b);
    const p = a * b;
    const form = rng.pick(['story', 'story', 'plain', 'check']);
    if (form === 'check') {
      const wrong = noCarryMul(a, b);
      return {
        text: `毛毛算 ${a} × ${b}，算出來是 ${wrong}。他忘了什麼？正確的答案是多少？`,
        visual: `<div class="big-num sm">${a} × ${b}</div>`,
        choices: numChoices(rng, p, [wrong, p + 10, a + b, p - b], { min: 0, max: 9999 }),
        answer: String(p),
        hint: '每一位乘完如果超過 10，要把十位的數字進位到下一位。',
        explain: `毛毛忘了進位。正確是 ${a} × ${b} = ${p}。`,
        anim: (S) => animMulCol(S, a, b, { intro: '毛毛每一位只寫了個位數字，忘了進位。我們重新算：' }),
      };
    }
    const text = form === 'plain'
      ? `${a} × ${b} = ？`
      : rng.pick([
        `小礫的卡車每趟可以載 ${a} 塊磚，一共載了 ${b} 趟。一共載了幾塊磚？`,
        `古威市長買了 ${b} 箱狗狗餅乾，每箱有 ${a} 塊。一共有幾塊？`,
        `天天每天練習飛行 ${a} 公尺的特技路線，練了 ${b} 天。一共飛了幾公尺？`,
      ]);
    return {
      text,
      visual: form === 'plain' ? '' : `<div class="big-num sm">${a} × ${b}</div>`,
      choices: numChoices(rng, p, [noCarryMul(a, b), p + b, a * (b + 1), p - 10], { min: 0, max: 9999 }),
      answer: String(p),
      hint: `${b} 個 ${a}，用直式從個位乘起，記得進位。`,
      explain: `${a} × ${b} = ${p}。`,
      anim: (S) => animMulCol(S, a, b),
    };
  },
};

// ④ 除法的意義
const divMean = {
  id: '3a-div',
  name: '認識除法',
  gen(rng) {
    let per, n;
    do { per = rng.int(2, 8); n = rng.int(2, 6); } while (per * n > 36 || per === n);
    const tot = per * n;
    const form = rng.pick(['share', 'pack', 'expr', 'unknown']);
    if (form === 'share' || form === 'pack') {
      const share = form === 'share';
      const who = rng.sample(PUPS, n);
      const text = share
        ? `萊德把 ${tot} 塊狗狗餅乾平分給 ${n} 隻狗狗。每隻分到幾塊？`
        : `咕咕雞下了 ${tot} 顆蛋，每 ${per} 顆裝成一盒。可以裝幾盒？`;
      const ans = share ? per : n;
      const kit = share ? 'bone' : 'egg';
      return {
        text,
        visual: `<div class="irow wide">${icon(kit).repeat(tot)}</div>`,
        choices: numChoices(rng, ans, [share ? n : per, tot - (share ? n : per), tot + (share ? n : per)], { min: 1, max: 60 }),
        answer: String(ans),
        hint: share ? `用除法：${tot} ÷ ${n}。想一想 ${n} × 幾 = ${tot}？` : `用除法：${tot} ÷ ${per}。想一想 ${per} × 幾 = ${tot}？`,
        explain: share ? `${tot} ÷ ${n} = ${per}，每隻分到 ${per} 塊。` : `${tot} ÷ ${per} = ${n}，可以裝 ${n} 盒。`,
        async anim(S) {
          if (share) {
            const r = await animDeal(S, kit, tot, { parts: n, labels: who.map(nm), unit: '塊', box: '隻' });
            r.row.forEach((g) => g.classList.add('lit'));
            await S.say(`分完了，每隻都分到 ${per} 塊。`);
            await S.eq(`${tot} ÷ ${n} = ${per}`);
          } else {
            await animDeal(S, kit, tot, { per, unit: '顆', box: '盒' });
            await S.eq(`${tot} ÷ ${per} = ${n}`);
            await S.say(`可以裝 ${n} 盒。`);
          }
        },
      };
    }
    if (form === 'expr') {
      const share = rng.chance(0.5);
      const right = share ? `${tot} ÷ ${n}` : `${tot} ÷ ${per}`;
      const d = share ? n : per;
      const text = share
        ? `阿奇有 ${tot} 個交通錐，要平均放在 ${n} 個路口。每個路口放幾個？要用哪一個算式？`
        : `路馬撿到 ${tot} 個貝殼，每 ${per} 個串成一條項鍊。可以串幾條？要用哪一個算式？`;
      return {
        text,
        visual: `<div class="big-icon">${icon(share ? 'cone' : 'shell')}</div>`,
        choices: mixChoices(rng, lab(right), [`${d} ÷ ${tot}`, `${tot} − ${d}`, `${tot} × ${d}`, `${tot} + ${d}`].map((x) => lab(x))),
        answer: right,
        hint: '把一堆東西「平分」或「每幾個分一份」，都是用除法。大的數寫在前面。',
        explain: `${right} = ${tot / d}。`,
        async anim(S) {
          await animDeal(S, share ? 'cone' : 'shell', tot, share ? { parts: n, unit: '個', box: '份' } : { per, unit: '個', box: '條' });
          await S.eq(`${right} = ${tot / d}`);
          await S.say('分東西用除法，被分的總數寫在前面。');
        },
      };
    }
    return {
      text: `□ ÷ ${n} = ${per}，□ 是多少？`,
      visual: `<div class="big-num sm">□ ÷ ${n} = ${per}</div>`,
      choices: numChoices(rng, tot, [per + n, per - n > 0 ? per - n : per + n + 1, tot + n, tot - per], { min: 1, max: 90 }),
      answer: String(tot),
      hint: `□ 平分成 ${n} 份，每份是 ${per}。那 □ 就是 ${n} 個 ${per}。`,
      explain: `${per} × ${n} = ${tot}，所以 □ = ${tot}。`,
      anim: (S) => animSteps(S, [
        { say: `□ 平分成 ${n} 份，每份 ${per}。`, eq: `□ ÷ ${n} = ${per}` },
        { say: `合起來就是 ${n} 個 ${per}，用乘法：`, eq: `${per} × ${n} = ${tot}` },
      ], `□ 是 ${tot}。`),
    };
  },
};

// ⑤ 有餘數的除法
const divRem = {
  id: '3a-rem',
  name: '有餘數的除法',
  gen(rng) {
    let d, q, r;
    do { d = rng.int(3, 8); q = rng.int(2, 7); r = rng.int(1, d - 1); } while (d * q + r > 40 || r === q);
    const n = d * q + r;
    const form = rng.pick(['pack', 'eq', 'ceil', 'floor']);
    if (form === 'pack' || form === 'eq') {
      const pack = form === 'pack';
      const L = (a, b) => (pack ? `${a} 袋，剩 ${b} 塊` : `${a} … ${b}`);
      const right = L(q, r);
      const wrongs = [L(q - 1, r + d), L(q, r === d - 1 ? r - 1 : r + 1), L(q + 1, r), L(r, q)];
      return {
        text: pack ? `小礫有 ${n} 塊狗狗餅乾，每 ${d} 塊裝一袋。可以裝幾袋？還剩幾塊？` : `${n} ÷ ${d} = ？`,
        visual: pack ? `<div class="irow wide">${icon('bone').repeat(n)}</div>` : `<div class="big-num sm">${n} ÷ ${d}</div>`,
        choices: mixChoices(rng, lab(right), wrongs.map((x) => lab(x))),
        answer: right,
        hint: `想一想 ${d} 的乘法：${d} × 幾最接近 ${n} 又不超過？剩下的要比 ${d} 小。`,
        explain: `${d} × ${q} = ${d * q}，${n} − ${d * q} = ${r}。${n} ÷ ${d} = ${q} … ${r}。`,
        async anim(S) {
          const res = await animDeal(S, 'bone', n, { per: d, unit: '塊', box: '袋' });
          res.left.forEach((x) => x.classList.add('hl'));
          await S.say(`裝了 ${q} 袋，剩下 ${r} 塊，不夠再裝一袋了。`);
          await S.eq(`${n} ÷ ${d} = ${q} … ${r}`);
          await S.say(`餘數 ${r} 一定要比除數 ${d} 小。`);
        },
      };
    }
    const ceil = form === 'ceil';
    const ans = ceil ? q + 1 : q;
    const text = ceil
      ? `古威市長要把 ${n} 箱物資運上山，天天的直升機一趟最多載 ${d} 箱。至少要飛幾趟才能全部運完？`
      : `小礫有 ${n} 塊大石頭，蓋一座小花台要用 ${d} 塊。最多可以蓋幾座小花台？`;
    return {
      text,
      visual: `<div class="irow wide">${icon(ceil ? 'cube' : 'rock').repeat(n)}</div>`,
      choices: numChoices(rng, ans, [ceil ? q : q + 1, r, d, ans + 2], { min: 1, max: 40 }),
      answer: String(ans),
      hint: ceil ? `${n} ÷ ${d} 會剩下 ${r} 箱，剩下的也要載走喔！` : `${n} ÷ ${d} 會剩下 ${r} 塊，剩下的夠不夠再蓋一座？`,
      explain: ceil
        ? `${n} ÷ ${d} = ${q} … ${r}，剩下的 ${r} 箱還要再飛 1 趟，所以是 ${q} + 1 = ${q + 1} 趟。`
        : `${n} ÷ ${d} = ${q} … ${r}，剩下的 ${r} 塊不夠蓋一座，所以最多 ${q} 座。`,
      async anim(S) {
        const res = await animDeal(S, ceil ? 'cube' : 'rock', n, { per: d, unit: ceil ? '箱' : '塊', box: ceil ? '趟' : '座' });
        await S.eq(`${n} ÷ ${d} = ${q} … ${r}`);
        if (ceil) {
          await S.say(`還剩 ${r} 箱沒載，要再飛 1 趟：`, 100);
          const g = S.node('div', 'grp', null, res.row);
          await S.move(res.left, g, 450);
          S.node('span', 'num', String(q + 1), g);
          await S.say(`一共要飛 ${q + 1} 趟。`);
        } else {
          res.left.forEach((x) => x.classList.add('crossed'));
          await S.say(`剩下 ${r} 塊不夠蓋一座，所以最多蓋 ${q} 座。`);
        }
      },
    };
  },
};

// ⑥ 公分與毫米
const cmmm = (mm) => (mm % 10 ? (mm >= 10 ? `${Math.floor(mm / 10)} 公分 ${mm % 10} 毫米` : `${mm} 毫米`) : `${mm / 10} 公分`);
const lenMM = {
  id: '3a-mm',
  name: '公分與毫米',
  gen(rng) {
    const form = rng.pick(['read', 'convert', 'calc', 'unit']);
    if (form === 'read') {
      const c = rng.int(2, 6), m = rng.pick([1, 2, 3, 4, 6, 7, 8, 9]);
      const L = c * 10 + m;
      const right = cmmm(L);
      const thing = rng.pick(['阿奇的哨子', '天天的髮夾', '路馬撿到的貝殼', '小礫的螺絲']);
      return {
        text: `用尺量${thing}，${thing}有多長？`,
        visual: rulerMM(c + 2, { to: L }),
        choices: mixChoices(rng, lab(right), [`${c} 公分 ${10 - m} 毫米`, `${c + 1} 公分 ${m} 毫米`, `${m} 公分 ${c} 毫米`, `${c} 公分`, `${c + 1} 公分`].filter((x) => x !== right).map((x) => lab(x))),
        answer: right,
        hint: '大格是 1 公分，1 公分裡分成 10 小格，每一小格是 1 毫米。先看過了幾公分，再數多出來幾小格。',
        explain: `從 0 到 ${c} 是 ${c} 公分，再多 ${m} 小格是 ${m} 毫米，一共 ${right}。`,
        async anim(S) {
          const el = S.html(rulerMM(c + 2, { to: L }));
          const svg = el.querySelector('svg');
          const u = 36, pad = 14;
          await S.say('先數有幾個 1 公分：', 100);
          for (let k = 1; k <= c; k++) {
            svg.insertAdjacentHTML('beforeend', `<rect class="pop" x="${pad + (k - 1) * u + 2}" y="62" width="${u - 4}" height="6" rx="3" fill="#43a047"/>`);
            sfx('tick', k);
            await S.wait(380);
          }
          await S.say(`${c} 公分。再一小格一小格數毫米：`, 100);
          for (let k = 1; k <= m; k++) {
            const x = pad + c * u + (k * u) / 10;
            svg.insertAdjacentHTML('beforeend', `<circle class="pop" cx="${x}" cy="36" r="3" fill="#e53935"/>`);
            sfx('tick', k);
            await S.wait(300);
          }
          await S.eq(right);
        },
      };
    }
    if (form === 'convert') {
      const c = rng.int(2, 19), m = rng.int(1, 9);
      const L = c * 10 + m;
      if (rng.chance(0.5)) {
        return {
          text: `${c} 公分 ${m} 毫米是幾毫米？`,
          visual: '',
          choices: numChoices(rng, L, [c * 100 + m, c + m, L + 10, c * 10], { min: 1, max: 9999, unit: ' 毫米' }),
          answer: String(L),
          hint: '1 公分 = 10 毫米。先把公分換成毫米，再加上多的毫米。',
          explain: `${c} 公分 = ${c * 10} 毫米，${c * 10} + ${m} = ${L} 毫米。`,
          anim: (S) => animSteps(S, [
            { say: '1 公分是 10 毫米，', eq: '1 公分 = 10 毫米' },
            { say: `${c} 公分就是 ${c} 個 10 毫米：`, eq: `${c} 公分 = ${c * 10} 毫米` },
            { say: `再加上 ${m} 毫米：`, eq: `${c * 10} + ${m} = ${L} 毫米` },
          ]),
        };
      }
      const right = cmmm(L);
      return {
        text: `${L} 毫米是幾公分幾毫米？`,
        visual: '',
        choices: mixChoices(rng, lab(right), [`${m} 公分 ${c} 毫米`, `${Math.floor(L / 100)} 公分 ${L % 100} 毫米`, `${L} 公分`, `${c + 1} 公分 ${m} 毫米`].map((x) => lab(x))),
        answer: right,
        hint: '10 毫米是 1 公分。看看有幾個 10 毫米。',
        explain: `${L} 毫米裡有 ${c} 個 10 毫米，還多 ${m} 毫米，所以是 ${right}。`,
        anim: (S) => animSteps(S, [
          { say: '10 毫米是 1 公分。', eq: '10 毫米 = 1 公分' },
          { say: `${L} 裡面有 ${c} 個 10，多 ${m}：`, eq: `${L} = ${c * 10} + ${m}` },
          { say: '換成公分和毫米：', eq: right },
        ]),
      };
    }
    if (form === 'calc') {
      const sub = rng.chance(0.6);
      let A, B;
      if (sub) {
        do { A = rng.int(80, 189); B = rng.int(15, A - 20); } while (A % 10 >= B % 10 || B % 10 === 0);
      } else {
        do { A = rng.int(21, 99); B = rng.int(21, 99); } while ((A % 10) + (B % 10) < 10 || A % 10 === 0 || B % 10 === 0);
      }
      const R = sub ? A - B : A + B;
      const right = cmmm(R);
      const naive = sub
        ? `${Math.floor(A / 10) - Math.floor(B / 10)} 公分 ${(B % 10) - (A % 10)} 毫米`
        : `${Math.floor(A / 10) + Math.floor(B / 10)} 公分 ${(A % 10) + (B % 10)} 毫米`;
      const text = sub
        ? `路馬的鉛筆原本長 ${cmmm(A)}，用了一陣子，短了 ${cmmm(B)}。現在長多少？`
        : `天天的緞帶長 ${cmmm(A)}，再接上一段 ${cmmm(B)} 的緞帶。接起來一共多長？（接的地方不算）`;
      return {
        text,
        visual: '',
        choices: mixChoices(rng, lab(right), [naive, cmmm(R + 10), cmmm(R - 10), cmmm(R + 2)].filter((x) => x !== right).map((x) => lab(x))),
        answer: right,
        hint: sub ? '毫米不夠減的時候，要把 1 公分換成 10 毫米。' : '毫米加起來超過 10，就換成 1 公分。',
        explain: `先都換成毫米：${A} ${sub ? '−' : '+'} ${B} = ${R} 毫米，也就是 ${right}。`,
        anim: (S) => animSteps(S, [
          { say: '先都換成毫米，比較好算：', eq: `${cmmm(A)} = ${A} 毫米` },
          { say: '', eq: `${cmmm(B)} = ${B} 毫米` },
          { say: sub ? '再相減：' : '再相加：', eq: `${A} ${sub ? '−' : '+'} ${B} = ${R} 毫米` },
          { say: '換回公分和毫米：', eq: right },
        ]),
      };
    }
    const items = [
      { t: '一隻螞蟻大約長 3', a: '毫米' },
      { t: '一枝新的鉛筆大約長 18', a: '公分' },
      { t: '教室的門大約高 2', a: '公尺' },
      { t: '一元硬幣大約厚 2', a: '毫米' },
      { t: '萊德的平板電腦大約長 20', a: '公分' },
      { t: '阿奇的警車大約長 3', a: '公尺' },
      { t: '咕咕雞的一根羽毛大約長 8', a: '公分' },
    ];
    const it = rng.pick(items);
    return {
      text: `${it.t} ___。空格裡要填哪一個單位最合適？`,
      visual: '',
      choices: mixChoices(rng, lab(it.a), ['毫米', '公分', '公尺', '公斤'].filter((x) => x !== it.a).map((x) => lab(x))),
      answer: it.a,
      hint: '1 毫米像一張卡片那麼薄；1 公分大約是手指的寬；1 公尺大約是張開雙手那麼長。',
      explain: `${it.t} ${it.a}最合適。公斤是量重量的，不是量長度。`,
      anim: (S) => animSteps(S, [
        { say: '1 毫米很短很短，大約是一元硬幣的一半厚。', eq: '1 毫米' },
        { say: '1 公分大約是一根手指的寬。', eq: '1 公分 = 10 毫米' },
        { say: '1 公尺大約是張開雙手那麼長。', eq: '1 公尺 = 100 公分' },
      ], `${it.t} ${it.a}。`),
    };
  },
};

// ⑦ 角、正方形與長方形
const rectSVG = (w, h, { lw = '', lh = '', square = false } = {}) => {
  const W = 40 + w * 16, H = 40 + h * 16;
  return `<svg class="rectsvg" viewBox="0 0 ${W + 100} ${H + 40}" width="${Math.min(280, (W + 100) * 1.2)}" aria-hidden="true">
    <rect x="30" y="20" width="${W}" height="${H}" fill="${square ? '#c5e1a5' : '#bbdefb'}" stroke="#37474f" stroke-width="3"/>
    <line class="sd" data-s="0" x1="30" y1="20" x2="${30 + W}" y2="20" stroke="transparent" stroke-width="7"/>
    <line class="sd" data-s="1" x1="${30 + W}" y1="20" x2="${30 + W}" y2="${20 + H}" stroke="transparent" stroke-width="7"/>
    <line class="sd" data-s="2" x1="${30 + W}" y1="${20 + H}" x2="30" y2="${20 + H}" stroke="transparent" stroke-width="7"/>
    <line class="sd" data-s="3" x1="30" y1="${20 + H}" x2="30" y2="20" stroke="transparent" stroke-width="7"/>
    <text x="${30 + W / 2}" y="${H + 38}" text-anchor="middle" font-size="15" font-weight="900" fill="#37474f">${lw}</text>
    <text x="${W + 36}" y="${20 + H / 2 + 5}" font-size="15" font-weight="900" fill="#37474f">${lh}</text></svg>`;
};
const angleT = {
  id: '3a-angle',
  name: '角與正方形、長方形',
  gen(rng) {
    const form = rng.pick(['right', 'compare', 'sides', 'prop']);
    if (form === 'right') {
      const others = rng.sample([45, 60, 120, 135, 30, 150], 3);
      const opts = [{ k: 'r', deg: 90 }, ...others.map((d) => ({ k: 'x' + d, deg: d }))];
      const rots = opts.map(() => rng.pick([0, 0, -15, 12]));
      return {
        text: '哪一個是直角？',
        visual: '',
        choices: rng.shuffle(opts.map((o, i) => ({ ...o, rot: rots[i] }))).map((o, i) => ({ label: 'ABCD'[i], value: o.k, html: angleSVG(o.deg, { arc: false, rot: o.rot, size: 90 }) })),
        answer: 'r',
        hint: '直角就像書本、紙張的角。可以拿三角板的直角去比一比，剛好疊在一起的就是直角。',
        explain: '用三角板的直角去比，剛好疊合的才是直角。比它大或比它小的都不是。',
        async anim(S) {
          const row = S.html('', 'shape-row');
          const cells = opts.map((o, i) => S.node('div', 'shape-cell', `<div class="angstack">${angleSVG(o.deg, { arc: false, rot: rots[i], size: 110 })}</div>`, row));
          await S.say('拿三角板的直角，一個一個去比：', 100);
          for (let i = 0; i < opts.length; i++) {
            const st = cells[i].querySelector('.angstack');
            st.insertAdjacentHTML('beforeend', `<svg class="tri pop" viewBox="0 0 150 116" width="110" height="${(110 * 116) / 150}"><g transform="rotate(${rots[i]} 72 94)"><path d="M72 94H112L72 54Z" fill="rgba(255,193,7,.45)" stroke="#f57f17" stroke-width="2"/></g></svg>`);
            sfx('pop');
            await S.wait(500);
            const ok = opts[i].deg === 90;
            S.node('p', '', ok ? '剛好疊合 ✔' : opts[i].deg > 90 ? '比直角大' : '比直角小', cells[i]);
            if (ok) cells[i].classList.add('hl');
            await S.wait(350);
          }
          await S.say('剛好疊合的就是直角。');
        },
      };
    }
    if (form === 'compare') {
      const small = rng.int(3, 6) * 10, big = small + rng.int(3, 6) * 10;
      const aBig = rng.chance(0.5);
      const A = aBig ? big : small, B = aBig ? small : big;
      const armA = aBig ? 38 : 76, armB = aBig ? 76 : 38;
      const ans = aBig ? '甲角' : '乙角';
      const vis = `<div class="shape-row"><div class="shape-cell">${angleSVG(A, { arm: armA, size: 110 })}<p>甲</p></div><div class="shape-cell">${angleSVG(B, { arm: armB, size: 110, color: '#2e7d32' })}<p>乙</p></div></div>`;
      return {
        text: '甲、乙兩個角，哪一個角比較大？',
        visual: vis,
        choices: mixChoices(rng, lab(ans), ['甲角', '乙角', '一樣大', '沒辦法比'].filter((x) => x !== ans).map((x) => lab(x))),
        answer: ans,
        hint: '角的大小看兩條邊「張開」多少，跟邊畫得多長沒有關係喔！',
        explain: `${ans}的兩邊張得比較開，所以${ans}比較大。邊比較長不代表角比較大。`,
        async anim(S) {
          S.html(vis);
          await S.say('把兩個角的頂點和一條邊疊在一起比：', 100);
          const st = S.html(`<div class="angstack">${angleSVG(A, { arm: 70, size: 150 })}${angleSVG(B, { arm: 70, size: 150, color: '#2e7d32', arc: false })}</div>`);
          st.classList.add('pop');
          sfx('swoosh');
          await S.wait(400);
          await S.say(`${ans}張得比較開，${ans}比較大。`);
          await S.eq(`${ans}比較大`);
        },
      };
    }
    if (form === 'sides') {
      const square = rng.chance(0.4);
      const w = rng.int(5, 12), h = square ? w : rng.int(3, w - 1);
      const tot = 2 * (w + h);
      const text = square
        ? `灰灰用鐵絲圍出一個正方形，一邊長 ${w} 公分。四條邊一共用了幾公分的鐵絲？`
        : `小礫用木條圍一個長方形花圃，長 ${w} 公尺、寬 ${h} 公尺。四條邊一共要幾公尺的木條？`;
      const unit = square ? '公分' : '公尺';
      return {
        text,
        visual: rectSVG(Math.min(w, 9), Math.min(h, 6), { lw: `${w} ${unit}`, lh: square ? '' : `${h} ${unit}`, square }),
        choices: numChoices(rng, tot, square ? [w * 2, w * 3, w * w] : [w + h, w * h, 2 * w + h], { min: 1, max: 200, unit: ` ${unit}` }),
        answer: String(tot),
        hint: square ? '正方形的四條邊都一樣長。' : '長方形相對的兩條邊一樣長：有 2 條長、2 條寬。',
        explain: square ? `${w} + ${w} + ${w} + ${w} = ${tot} ${unit}。` : `${w} + ${h} + ${w} + ${h} = ${tot} ${unit}。`,
        async anim(S) {
          const el = S.html(rectSVG(Math.min(w, 9), Math.min(h, 6), { lw: `${w} ${unit}`, lh: square ? '' : `${h} ${unit}`, square }));
          const sds = [...el.querySelectorAll('.sd')];
          await S.say(square ? '正方形四條邊一樣長，一條一條加：' : '長方形對邊一樣長，沿著邊走一圈：', 100);
          const L = [w, h, w, h];
          let run = 0;
          for (let i = 0; i < 4; i++) {
            sds[i].setAttribute('stroke', '#e53935');
            run += L[i];
            sfx('tick', i);
            S.cap.textContent = `${L.slice(0, i + 1).join(' + ')} = ${run}`;
            await S.wait(650);
          }
          await S.eq(`${L.join(' + ')} = ${tot}`);
        },
      };
    }
    const truth = [
      '正方形的四條邊都一樣長',
      '長方形有 4 個直角',
      '長方形相對的兩條邊一樣長',
      '正方形有 4 個直角',
    ];
    const lies = [
      '長方形的四條邊都一樣長',
      '正方形只有 2 個直角',
      '長方形有 3 個直角',
      '角的邊畫得越長，角就越大',
      '正方形的邊有長有短',
    ];
    const t = rng.pick(truth);
    return {
      text: '下面哪一句話是對的？',
      visual: '',
      choices: mixChoices(rng, lab(t), rng.sample(lies, 3).map((x) => lab(x))),
      answer: t,
      hint: '想想看正方形和長方形的邊和角：邊長一不一樣？有幾個直角？',
      explain: '正方形和長方形都有 4 個直角；正方形四邊一樣長，長方形是對邊一樣長。',
      async anim(S) {
        const row = S.html('', 'shape-row');
        S.node('div', 'shape-cell', `${rectSVG(4, 4, { square: true })}<p>正方形：4 邊一樣長、4 個直角</p>`, row);
        S.node('div', 'shape-cell', `${rectSVG(7, 3)}<p>長方形：對邊一樣長、4 個直角</p>`, row);
        await S.say('正方形：四條邊一樣長，有 4 個直角。');
        await S.say('長方形：相對的兩條邊一樣長，也有 4 個直角。');
        await S.eq(t);
      },
    };
  },
};

// ⑧ 分數（同分母）
const fl = (k, n) => `${n} 分之 ${k}`;
const fch = (k, n) => lab(fl(k, n), frac(k, n));
const frac3 = {
  id: '3a-frac',
  name: '分數',
  gen(rng) {
    const form = rng.pick(['read', 'compare', 'add', 'rest']);
    const n = rng.int(4, 9);
    if (form === 'read') {
      const k = rng.int(2, n - 1);
      const kind = rng.pick(['circle', 'rect']);
      const wr = [fch(n - k, n), fch(k, n - k), fch(1, n), fch(n, k), fch(k, n + 1)].filter((c) => c.label !== fl(k, n));
      return {
        text: '這個圖形平分成好幾份，塗色的部分是整個圖形的幾分之幾？',
        visual: fracShape(n, k, { kind, size: 120 }),
        choices: mixChoices(rng, fch(k, n), wr),
        answer: fl(k, n),
        hint: '分母是「一共平分成幾份」，分子是「塗了幾份」。',
        explain: `平分成 ${n} 份，塗了 ${k} 份，就是 ${fl(k, n)}。`,
        async anim(S) {
          const el = S.html(fracShape(n, 0, { kind, size: 180 }));
          const parts = [...el.querySelectorAll('.fpart')];
          await S.say(`一共平分成 ${n} 份，這是分母。`);
          await S.say('塗色的一份一份數：', 100);
          for (let i = 0; i < k; i++) {
            parts[i].setAttribute('fill', '#ff8a3d');
            sfx('tick', i);
            await S.wait(380);
          }
          await S.say(`塗了 ${k} 份，這是分子。`);
          await S.eq(fl(k, n));
        },
      };
    }
    if (form === 'compare') {
      const unit = rng.chance(0.45);
      let A, B;
      if (unit) {
        const [p, q] = rng.sample([2, 3, 4, 5, 6, 8], 2);
        A = [1, p]; B = [1, q];
      } else {
        const [a, b] = rng.sample(Array.from({ length: n - 1 }, (_, i) => i + 1), 2);
        A = [a, n]; B = [b, n];
      }
      const bigger = A[0] / A[1] > B[0] / B[1] ? A : B;
      const smaller = bigger === A ? B : A;
      const who = rng.pick(PUPS);
      return {
        text: unit
          ? `兩個一樣大的披薩，一個平分成 ${A[1]} 片，一個平分成 ${B[1]} 片。${fl(1, A[1])} 個披薩和 ${fl(1, B[1])} 個披薩，哪一個比較多？`
          : `${nm(who)}有一條緞帶。${fl(A[0], n)} 條和 ${fl(B[0], n)} 條，哪一個比較長？`,
        visual: `<div class="shape-row">${fracShape(A[1], A[0], { kind: unit ? 'circle' : 'rect', size: 80 })}${fracShape(B[1], B[0], { kind: unit ? 'circle' : 'rect', size: 80 })}</div>`,
        choices: mixChoices(rng, fch(...bigger), [fch(...smaller), lab('一樣大'), lab('沒辦法比')]),
        answer: fl(...bigger),
        hint: unit ? '同一個披薩，切的片數越多，每一片就越小喔！' : '分母一樣的時候，分子越大，分數就越大。',
        explain: unit
          ? `切成 ${smaller[1]} 片的每一片比較小，所以 ${fl(...bigger)} 比較大。`
          : `都是平分成 ${n} 份，${bigger[0]} 份比 ${smaller[0]} 份多，所以 ${fl(...bigger)} 比較大。`,
        async anim(S) {
          const row = S.html('', 'shape-row');
          const a = S.node('div', 'shape-cell', `${fracShape(A[1], A[0], { kind: unit ? 'circle' : 'rect', size: 110 })}<p>${fl(...A)}</p>`, row);
          const b = S.node('div', 'shape-cell', `${fracShape(B[1], B[0], { kind: unit ? 'circle' : 'rect', size: 110 })}<p>${fl(...B)}</p>`, row);
          await S.say(unit ? '整個一樣大，看塗色的那一片：' : '都平分成一樣多份，看塗了幾份：');
          (bigger === A ? a : b).classList.add('hl');
          await S.eq(`${fl(...bigger)} 比較大`);
        },
      };
    }
    if (form === 'add') {
      const a = rng.int(1, n - 2), b = rng.int(1, n - 1 - a);
      const s = a + b;
      const [p, q] = rng.sample(PUPS, 2);
      const wr = [fch(s, n + n), fch(s, n - 1), s + 1 < n ? fch(s + 1, n) : fch(s - 1, n), fch(n - s, n)].filter((c) => c.label !== fl(s, n));
      return {
        text: `一個披薩平分成 ${n} 片。${nm(p)}吃了 ${fl(a, n)} 個，${nm(q)}吃了 ${fl(b, n)} 個。兩隻一共吃了幾分之幾個披薩？`,
        visual: fracShape(n, 0, { size: 110, color: '#ffb74d' }),
        choices: mixChoices(rng, fch(s, n), wr),
        answer: fl(s, n),
        hint: `都是「${n} 分之幾」，就是在數有幾片 ${fl(1, n)}。分母不用相加喔！`,
        explain: `${a} 片 + ${b} 片 = ${s} 片，${fl(a, n)} + ${fl(b, n)} = ${fl(s, n)}。`,
        async anim(S) {
          const el = S.html(fracShape(n, 0, { size: 180, color: '#ffb74d' }));
          const parts = [...el.querySelectorAll('.fpart')];
          await S.say(`${nm(p)}吃了 ${a} 片：`, 100);
          for (let i = 0; i < a; i++) { parts[i].setAttribute('fill', '#ff8a3d'); sfx('tick', i); await S.wait(300); }
          await S.say(`${nm(q)}吃了 ${b} 片：`, 100);
          for (let i = a; i < s; i++) { parts[i].setAttribute('fill', '#ffd54f'); sfx('tick', i); await S.wait(300); }
          await S.say(`一共 ${s} 片，披薩還是平分成 ${n} 片。`);
          await S.eq(`${fl(a, n)} + ${fl(b, n)} = ${fl(s, n)}`);
        },
      };
    }
    const k = rng.int(1, n - 2);
    const wr = [fch(k, n), fch(n - k, n - 1), fch(1, n), fch(n - k + 1, n)].filter((c) => c.label !== fl(n - k, n));
    return {
      text: `天天有一條緞帶，平分成 ${n} 段，用掉了 ${fl(k, n)} 條。還剩下幾分之幾條？`,
      visual: fracShape(n, k, { kind: 'rect', size: 110, color: '#f48fb1' }),
      choices: mixChoices(rng, fch(n - k, n), wr),
      answer: fl(n - k, n),
      hint: `一整條就是 ${fl(n, n)} 條。`,
      explain: `1 = ${fl(n, n)}，${fl(n, n)} − ${fl(k, n)} = ${fl(n - k, n)}。`,
      async anim(S) {
        const el = S.html(fracShape(n, n, { kind: 'rect', size: 170, color: '#f48fb1' }));
        const parts = [...el.querySelectorAll('.fpart')];
        await S.say(`一整條就是 ${n} 段，${fl(n, n)}條。`);
        await S.say(`用掉 ${k} 段：`, 100);
        for (let i = 0; i < k; i++) { parts[i].setAttribute('fill', '#eee'); parts[i].setAttribute('stroke-dasharray', '4 3'); sfx('pop'); await S.wait(300); }
        await S.say(`還剩 ${n - k} 段。`);
        await S.eq(`${fl(n, n)} − ${fl(k, n)} = ${fl(n - k, n)}`);
      },
    };
  },
};

// ⑨ 時間（日、時、分、秒）
const tl = (h, m) => (m ? `${h} 點 ${m} 分` : `${h} 點`);
const hm = (h, m) => (h && m ? `${h} 小時 ${m} 分鐘` : h ? `${h} 小時` : `${m} 分鐘`);
const time3 = {
  id: '3a-time',
  name: '時間的換算與計算',
  gen(rng) {
    const form = rng.pick(['sec', 'min', 'dur', 'dur']);
    if (form === 'sec') {
      const m = rng.int(1, 3), s = rng.int(1, 11) * 5;
      const ans = m * 60 + s;
      return {
        text: `阿奇在訓練場跑一圈，用了 ${m} 分 ${s} 秒。是幾秒？`,
        visual: '',
        choices: numChoices(rng, ans, [m * 100 + s, m + s, m * 60, ans + 60], { min: 1, max: 999, unit: ' 秒' }),
        answer: String(ans),
        hint: '1 分 = 60 秒，不是 100 秒喔！',
        explain: `${m} 分 = ${m * 60} 秒，${m * 60} + ${s} = ${ans} 秒。`,
        anim: (S) => animSteps(S, [
          { say: '秒針走一圈是 1 分鐘，一圈有 60 秒。', eq: '1 分 = 60 秒' },
          { say: `${m} 分就是 ${m} 個 60 秒：`, eq: `${m} 分 = ${m * 60} 秒` },
          { say: `再加上 ${s} 秒：`, eq: `${m * 60} + ${s} = ${ans} 秒` },
        ]),
      };
    }
    if (form === 'min') {
      let M;
      do M = rng.int(65, 175); while (M % 60 === 0);
      const h = Math.floor(M / 60), m = M % 60;
      const right = hm(h, m);
      return {
        text: `毛毛幫消防車洗澡，一共洗了 ${M} 分鐘。是幾小時幾分鐘？`,
        visual: '',
        choices: mixChoices(rng, lab(right), [hm(Math.floor(M / 100), M % 100), hm(h + 1, m), hm(h, m + 10), hm(h - 1 || 2, m)].filter((x) => x !== right).map((x) => lab(x))),
        answer: right,
        hint: '60 分鐘是 1 小時。看看裡面有幾個 60。',
        explain: `${M} = ${h * 60} + ${m}，${h * 60} 分鐘是 ${h} 小時，所以是 ${right}。`,
        anim: (S) => animSteps(S, [
          { say: '1 小時 = 60 分鐘。', eq: '60 分鐘 = 1 小時' },
          { say: `${M} 分鐘裡有 ${h} 個 60：`, eq: `${M} = ${h * 60} + ${m}` },
          { say: '換成小時和分鐘：', eq: right },
        ]),
      };
    }
    // 經過多久
    let h1, m1, h2, m2;
    do {
      h1 = rng.int(7, 9); m1 = rng.int(4, 11) * 5;
      h2 = h1 + rng.int(1, 2); m2 = rng.int(1, 9) * 5;
    } while (m2 >= m1);
    const D = (h2 * 60 + m2) - (h1 * 60 + m1);
    const right = hm(Math.floor(D / 60), D % 60);
    const who = rng.pick(['天天練習飛行特技', '路馬在海灣練習潛水', '小礫在工地蓋溜滑梯']);
    return {
      text: `${who.slice(0, 2)}從上午 ${tl(h1, m1)}開始${who.slice(2)}，到上午 ${tl(h2, m2)}結束。一共花了多久？`,
      visual: '',
      choices: mixChoices(rng, lab(right), [hm(h2 - h1, m1 - m2), hm(h2 - h1, D % 60), hm(Math.floor(D / 60), m1 - m2), hm(Math.floor(D / 60), (D % 60) + 10), hm(Math.floor(D / 60) + 1, D % 60), hm(Math.floor(D / 60), D % 60 > 10 ? (D % 60) - 10 : (D % 60) + 20)].filter((x) => x !== right).map((x) => lab(x))),
      answer: right,
      hint: `先從 ${tl(h1, m1)}走到整點 ${tl(h1 + 1, 0)}，再一段一段加起來。`,
      explain: `${tl(h1, m1)}到 ${h1 + 1} 點是 ${60 - m1} 分；${h1 + 1} 點到 ${tl(h2, m2)}是 ${hm(h2 - h1 - 1, m2)}。合起來 ${right}。`,
      async anim(S) {
        const stops = [[h1, m1], [h1 + 1, 0], ...(h2 - h1 > 1 ? [[h2, 0]] : []), [h2, m2]];
        const el = S.html(`<div class="strip tl">${stops.map(([h, m]) => `<span class="cell">${tl(h, m)}</span>`).join('')}</div>`);
        const cells = [...el.querySelectorAll('.cell')];
        cells[0].classList.add('hl2');
        const steps = [];
        for (let i = 1; i < stops.length; i++) {
          const d = (stops[i][0] * 60 + stops[i][1]) - (stops[i - 1][0] * 60 + stops[i - 1][1]);
          steps.push(d);
          cells[i].classList.add('soft');
          S.node('span', 'num', d >= 60 ? `${d / 60}時` : `${d}分`, cells[i]);
          await S.say(`${tl(...stops[i - 1])}到 ${tl(...stops[i])}，${d >= 60 ? `是 ${d / 60} 小時` : `是 ${d} 分鐘`}。`, 100);
        }
        cells[cells.length - 1].classList.add('hl');
        await S.eq(`一共 ${right}`);
      },
    };
  },
};

// ⑩ 公升與毫公升
const lml = (ml) => (ml % 1000 ? (ml >= 1000 ? `${Math.floor(ml / 1000)} 公升 ${ml % 1000} 毫公升` : `${ml} 毫公升`) : `${ml / 1000} 公升`);
const liter = {
  id: '3a-liter',
  name: '公升與毫公升',
  gen(rng) {
    const form = rng.pick(['read', 'convert', 'calc', 'unit']);
    if (form === 'read') {
      const max = rng.pick([500, 1000]);
      const step = max === 500 ? 50 : 100;
      const ml = rng.int(2, max / step - 1) * step;
      return {
        text: '毛毛把水倒進量杯裡。量杯裡有多少毫公升的水？',
        visual: beaker(max, ml),
        choices: numChoices(rng, ml, [ml + step, ml - step, ml / step, ml + step * 2], { min: 1, max: 2000, unit: ' 毫公升' }),
        answer: String(ml),
        hint: `看水面對到哪一條線。每一小格是 ${step} 毫公升。`,
        explain: `水面對齊 ${ml} 的刻度，是 ${ml} 毫公升。`,
        async anim(S) {
          const el = S.html(beaker(max, 0, { size: 170 }), 'clock-stage');
          const w = el.querySelector('.water');
          const bot = 134, h = 120;
          await S.say(`每一小格是 ${step} 毫公升，看水慢慢倒進去：`, 100);
          for (let v = step; v <= ml; v += step) {
            const lvl = bot - (v / max) * h;
            w.setAttribute('d', `M27 ${lvl}H93V134Q93 139 88 139H32Q27 139 27 134Z`);
            sfx('tick', v / step);
            await S.wait(260);
          }
          await S.eq(`${ml} 毫公升`);
        },
      };
    }
    if (form === 'convert') {
      const L = rng.int(1, 5), m = rng.pick([rng.int(1, 9) * 100 + rng.int(1, 9) * 10, rng.int(1, 9) * 10, rng.int(1, 9) * 100 + 5]);
      const ml = L * 1000 + m;
      return {
        text: `一桶水是 ${L} 公升 ${m} 毫公升，是幾毫公升？`,
        visual: '',
        choices: numChoices(rng, ml, [L * 100 + m, L * 1000 + m * 10 > 9999 ? L * 1000 + m + 100 : L * 1000 + m * 10, L + m, ml + 1000], { min: 1, max: 99999, unit: ' 毫公升' }),
        answer: String(ml),
        hint: '1 公升 = 1000 毫公升。',
        explain: `${L} 公升 = ${L * 1000} 毫公升，${L * 1000} + ${m} = ${ml} 毫公升。`,
        anim: (S) => animSteps(S, [
          { say: '1 公升是 1000 毫公升。', eq: '1 公升 = 1000 毫公升' },
          { say: `${L} 公升就是 ${L} 個 1000：`, eq: `${L} 公升 = ${L * 1000} 毫公升` },
          { say: `再加 ${m} 毫公升：`, eq: `${L * 1000} + ${m} = ${ml}` },
        ], `所以是 ${ml} 毫公升。`),
      };
    }
    if (form === 'calc') {
      const A = rng.int(2, 6) * 1000, B = rng.int(1, A / 1000 - 1) * 1000 + rng.int(1, 9) * 100;
      const R = A - B;
      const right = lml(R);
      return {
        text: `毛毛的消防車水箱裝了 ${lml(A)}的水，滅火用掉了 ${lml(B)}。還剩多少水？`,
        visual: `<div class="big-icon">${icon('bucket')}</div>`,
        choices: mixChoices(rng, lab(right), [
          `${A / 1000 - Math.floor(B / 1000)} 公升 ${B % 1000} 毫公升`, lml(R + 1000), lml(R - 100), `${A / 1000 - Math.floor(B / 1000) - 1} 公升 ${B % 1000} 毫公升`, lml(R + 100), lml(R + 200)].filter((x) => x !== right && !x.startsWith('0 公升')).map((x) => lab(x))),
        answer: right,
        hint: '毫公升不夠減時，把 1 公升換成 1000 毫公升。或是先都換成毫公升再算。',
        explain: `${A} − ${B} = ${R} 毫公升，就是 ${right}。`,
        anim: (S) => animSteps(S, [
          { say: '先都換成毫公升：', eq: `${lml(A)} = ${A} 毫公升` },
          { say: '', eq: `${lml(B)} = ${B} 毫公升` },
          { say: '相減：', eq: `${A} − ${B} = ${R}` },
          { say: '換回公升和毫公升：', eq: right },
        ]),
      };
    }
    const items = [
      { t: '一瓶眼藥水大約裝 10', a: '毫公升' },
      { t: '毛毛的大水桶大約可以裝 10', a: '公升' },
      { t: '一杯果汁大約 250', a: '毫公升' },
      { t: '浴缸裡的水大約有 200', a: '公升' },
      { t: '一湯匙的水大約 15', a: '毫公升' },
    ];
    const it = rng.pick(items);
    return {
      text: `${it.t} ___。空格裡填哪一個單位最合適？`,
      visual: '',
      choices: mixChoices(rng, lab(it.a), ['毫公升', '公升', '公分', '公斤'].filter((x) => x !== it.a).map((x) => lab(x))),
      answer: it.a,
      hint: '1 公升大約是一大瓶鮮奶；1 毫公升很少，只有幾滴水那麼多。',
      explain: `${it.t} ${it.a}。公分量長度、公斤量重量，都不是量容量的。`,
      anim: (S) => animSteps(S, [
        { say: '1 公升大約是一大瓶鮮奶。', eq: '1 公升 = 1000 毫公升' },
        { say: '1 毫公升很少，大約是 20 滴水。', eq: '1 毫公升' },
      ], `${it.t} ${it.a}。`),
    };
  },
};

export default [num10000, addSub4, mul1, divMean, divRem, lenMM, angleT, frac3, time3, liter];
