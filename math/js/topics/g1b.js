// 一年級下學期：10 種題型
import { numChoices, mixChoices, lab, nm, KITS, PUPS, scene, pairOf } from '../core.js';
import { icon, tensOnes, tenBar, oneCube, tenFrame, coin, coinRow, clock, clockAt } from '../art.js';
import { sceneText } from '../story.js';
import { animTensOnes, numStrip } from '../shared.js';

const U = (k) => KITS[k].unit;
const N = (k) => KITS[k].noun;

// ① 100 以內的數
const num100 = {
  id: '1b-num100',
  name: '100 以內的數',
  gen(rng) {
    const form = rng.pick(['blocks', 'swap', 'digit', 'parts']);
    const t = rng.int(2, 9);
    let o = rng.int(form === 'blocks' || form === 'parts' ? 0 : 1, 9);
    while (o === t) o = rng.int(1, 9);
    const n = t * 10 + o;
    const rev = o * 10 + t;
    if (form === 'blocks') {
      return {
        text: '灰灰把回收瓶蓋 10 個疊成一條。一共有幾個瓶蓋？',
        visual: tensOnes(t, o),
        choices: numChoices(rng, n, [o ? rev : n + 1, t + o, n + 10, n - 10], { min: 1, max: 99 }),
        answer: String(n),
        hint: '一條是 10 個，先十個十個數，再一個一個數。',
        explain: `${t} 個十是 ${t * 10}，再加 ${o} 個一，是 ${n}。`,
        anim: (S) => animTensOnes(S, t, o, { outro: `一共有 ${n} 個瓶蓋。` }),
      };
    }
    if (form === 'swap') {
      const n2 = t * 10 + o;
      return {
        text: `${o} 個一和 ${t} 個十合起來是多少？`,
        visual: '',
        choices: numChoices(rng, n2, [o * 10 + t, t + o, n2 + 1], { min: 1, max: 99 }),
        answer: String(n2),
        hint: '小心順序！「十」要放在十位，「一」放在個位。',
        explain: `${t} 個十是 ${t * 10}，${o} 個一是 ${o}，合起來是 ${n2}。`,
        anim: (S) => animTensOnes(S, t, o, { intro: `題目先說「${o} 個一」，再說「${t} 個十」，但是十要放在前面喔！` }),
      };
    }
    if (form === 'digit') {
      const n2 = t * 10 + o;
      const right = `${t} 個十`;
      return {
        text: `${n2} 裡面的「${t}」代表什麼？`,
        visual: `<div class="big-num"><u>${t}</u>${o}</div>`,
        choices: mixChoices(rng, lab(right), [lab(`${t} 個一`), lab(`${t * 10} 個十`), lab(`${o} 個十`)]),
        answer: right,
        hint: '左邊那一位是十位，表示有幾個十。',
        explain: `${t} 在十位，代表 ${t} 個十，也就是 ${t * 10}。`,
        anim: (S) => animTensOnes(S, t, o, { intro: `${n2} 的 ${t} 在十位，看看它代表幾條長條。` }),
      };
    }
    const right = `${t} 個十和 ${o} 個一`;
    return {
      text: `${n} 是幾個十和幾個一？`,
      visual: `<div class="big-num">${n}</div>`,
      choices: mixChoices(rng, lab(right), [`${o} 個十和 ${t} 個一`, `${t} 個十和 ${o + 1} 個一`, `${t - 1} 個十和 ${o} 個一`, `${n} 個一和 ${t} 個十`].map((s) => lab(s))),
      answer: right,
      hint: '十位的數字是幾個十，個位的數字是幾個一。',
      explain: `${n} = ${right}。`,
      anim: (S) => animTensOnes(S, t, o),
    };
  },
};

// ② 比大小
const cmp100 = {
  id: '1b-compare',
  name: '比大小',
  gen(rng) {
    const form = rng.pick(['max', 'max', 'blank', 'between']);
    if (form === 'max') {
      const [d1, d2] = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 2);
      const set = new Set([d1 * 10 + d2, d2 * 10 + d1]);
      const extra = [d1 * 10 + ((d2 + 1) % 10), d2 * 10 + ((d1 + 9) % 10), d1 * 10 + ((d2 + 8) % 10), (d1 % 9 + 1) * 10 + d2];
      for (const e of rng.shuffle(extra)) if (set.size < 4 && e >= 10) set.add(e);
      while (set.size < 4) set.add(d1 * 10 + rng.int(0, 9));
      const nums = rng.shuffle([...set]).slice(0, 4);
      const big = rng.chance(0.6);
      const ans = big ? Math.max(...nums) : Math.min(...nums);
      return {
        text: `天天看到 4 個號碼牌：${nums.join('、')}。哪一個數最${big ? '大' : '小'}？`,
        visual: `<div class="cards">${nums.map((v) => `<span class="ncard">${v}</span>`).join('')}</div>`,
        choices: nums.map((v) => ({ label: String(v), value: String(v) })),
        answer: String(ans),
        hint: '先比十位：十位大的就比較大。十位一樣，再比個位。',
        explain: `先比十位，再比個位，最${big ? '大' : '小'}的是 ${ans}。`,
        async anim(S) {
          const el = S.html(`<div class="cards">${nums.map((v) => `<span class="ncard"><b>${Math.floor(v / 10)}</b><i>${v % 10}</i></span>`).join('')}</div>`);
          const cs = [...el.querySelectorAll('.ncard')];
          await S.say('先比十位，十位的數字越大，數就越大。');
          cs.forEach((c) => c.querySelector('b').classList.add('hl-digit'));
          const tens = nums.map((v) => Math.floor(v / 10));
          const bestT = big ? Math.max(...tens) : Math.min(...tens);
          await S.wait(600);
          cs.forEach((c, i) => tens[i] !== bestT && c.classList.add('dim'));
          const left = nums.filter((v, i) => tens[i] === bestT);
          if (left.length > 1) {
            await S.say(`十位最${big ? '大' : '小'}的是 ${bestT}，有好幾個，再比個位。`);
            cs.forEach((c, i) => tens[i] === bestT && c.querySelector('i').classList.add('hl-digit'));
            await S.wait(600);
            cs.forEach((c, i) => nums[i] !== ans && c.classList.add('dim'));
          }
          cs[nums.indexOf(ans)].classList.add('hl');
          await S.say(`最${big ? '大' : '小'}的是 ${ans}。`);
        },
      };
    }
    if (form === 'blank') {
      const T = rng.int(1, 8), R = rng.int(3, 6);
      const bigger = rng.chance(0.5);
      const valid = bigger ? rng.int(R + 1, 9) : rng.int(0, R - 1);
      const invalid = rng.shuffle(bigger ? [R, R - 1, R - 2, 0, 1].filter((x) => x >= 0 && x <= R) : [R, R + 1, R + 2, 9].filter((x) => x <= 9 && x >= R));
      return {
        text: `「${T}□」比 ${T}${R} ${bigger ? '大' : '小'}，□ 裡可以填哪一個數字？`,
        visual: `<div class="big-num">${T}□ ${bigger ? '＞' : '＜'} ${T}${R}</div>`,
        choices: numChoices(rng, valid, invalid, { min: 0, max: 9 }),
        answer: String(valid),
        hint: `十位都是 ${T}，一樣大，所以要比個位。和 ${R} 一樣大可不行喔！`,
        explain: `十位一樣，個位要比 ${R} ${bigger ? '大' : '小'}，選項裡只有 ${valid} 可以。`,
        async anim(S) {
          const el = S.html(`<div class="big-num"><b class="t1">${T}</b><i class="o1">□</i> ${bigger ? '＞' : '＜'} <b class="t2">${T}</b><i class="o2">${R}</i></div>`);
          await S.say(`十位都是 ${T}，一樣大。`);
          el.querySelectorAll('b').forEach((b) => b.classList.add('hl-digit'));
          await S.say(`所以要比個位，□ 要比 ${R} ${bigger ? '大' : '小'}。`);
          const strip = S.html(numStrip(0, 9));
          const cells = [...strip.querySelectorAll('.cell')];
          cells.forEach((c, i) => ((bigger ? i > R : i < R) ? c.classList.add('soft') : c.classList.add('dim')));
          await S.wait(800);
          el.querySelector('.o1').textContent = valid;
          cells[valid].classList.add('hl');
          await S.say(`選項裡只有 ${valid} 可以。`);
        },
      };
    }
    const T = rng.int(2, 8), o = rng.int(1, 9);
    const ans = T * 10 + o;
    const lo = T * 10 + rng.int(0, Math.max(0, o - 1)) - (o === 0 ? 1 : 0);
    const hi = (T + 1) * 10;
    return {
      text: `萊德想的數比 ${lo} 大、比 ${hi} 小，而且個位是 ${o}。萊德想的是哪一個數？`,
      visual: '',
      choices: numChoices(rng, ans, [ans - 10, ans + 10, o * 10 + T], { min: 10, max: 99 }),
      answer: String(ans),
      hint: `比 ${lo} 大、比 ${hi} 小的數，十位是幾呢？`,
      explain: `比 ${lo} 大、比 ${hi} 小，十位是 ${T}；個位是 ${o}，就是 ${ans}。`,
      async anim(S) {
        const el = S.html(numStrip(T * 10, hi));
        const cells = [...el.querySelectorAll('.cell')];
        const at = (v) => cells.find((c) => +c.dataset.v === v);
        await S.say(`在 ${lo} 和 ${hi} 中間的數：`);
        cells.forEach((c) => (+c.dataset.v > lo && +c.dataset.v < hi ? c.classList.add('soft') : c.classList.add('dim')));
        await S.wait(600);
        await S.say(`個位是 ${o} 的只有一個：`, 100);
        at(ans).classList.add('hl');
        await S.say(`就是 ${ans}。`);
      },
    };
  },
};

// ③ 數的規律
const pattern = {
  id: '1b-pattern',
  name: '數的規律',
  gen(rng) {
    const step = rng.pick([2, 2, 5, 10, 10, 1]) * (rng.chance(0.3) ? -1 : 1);
    const len = 5;
    let start;
    if (step > 0) start = rng.int(step === 10 ? 1 : 0, 100 - step * (len - 1));
    else start = rng.int(-step * (len - 1), 99);
    if (Math.abs(step) === 5) start -= start % 5;
    if (Math.abs(step) === 2 && rng.chance(0.6)) start -= start % 2;
    const s0 = Math.abs(step);
    while (Math.min(start, start + step * (len - 1)) < 0) start += s0;
    while (Math.max(start, start + step * (len - 1)) > 100) start -= s0;
    const seq = Array.from({ length: len }, (_, i) => start + step * i);
    const bi = rng.int(1, len - 1);
    const ans = seq[bi];
    const shown = seq.map((v, i) => (i === bi ? '□' : v)).join('、');
    const ctx = rng.pick(['阿奇在跳格子，踩到的號碼有規律', '古威市長的號碼牌是照規律排的', '天天的直升機照規律飛過一個個號碼']);
    const s = Math.abs(step);
    return {
      text: `${ctx}：${shown}。□ 裡是多少？`,
      visual: `<div class="strip">${seq.map((v, i) => `<span class="cell${i === bi ? ' blank' : ''}">${i === bi ? '□' : v}</span>`).join('')}</div>`,
      choices: numChoices(rng, ans, [ans + (step > 0 ? 1 : -1), ans + step, ans - step, ans + (s === 10 ? 1 : 10)], { min: 0, max: 100 }),
      answer: String(ans),
      hint: '看看前後兩個數，每次變多少？是變大還是變小？',
      explain: `每次${step > 0 ? '多' : '少'} ${s}，所以 □ 是 ${ans}。`,
      async anim(S) {
        const el = S.html(`<div class="strip hop">${seq.map((v, i) => `<span class="cell${i === bi ? ' blank' : ''}">${i === bi ? '□' : v}</span>`).join('')}</div>`);
        const cells = [...el.querySelectorAll('.cell')];
        const known = bi === 1 ? [2, 3] : [0, 1];
        await S.say(`先看 ${seq[known[0]]} 到 ${seq[known[1]]}，${step > 0 ? '多' : '少'}了 ${s}。`);
        for (let i = 1; i < len; i++) {
          const tag = S.node('span', 'hop-tag pop', `${step > 0 ? '+' : '−'}${s}`, cells[i]);
          tag.style.left = '-50%';
          await S.wait(450);
        }
        await S.say(`每一次都${step > 0 ? '加' : '減'} ${s}。`);
        const prev = bi > 0 ? seq[bi - 1] : null;
        await S.say(`${prev} ${step > 0 ? '+' : '−'} ${s} = ${ans}`, 100);
        cells[bi].firstChild.textContent = ans;
        cells[bi].classList.add('hl');
        await S.wait(300);
        await S.say(`□ 裡是 ${ans}。`);
      },
    };
  },
};

// 十格框動畫：兩個框，依序放點、劃掉點
function frames(S) {
  const wrap = S.html('', 'frames');
  const svgs = [0, 1].map(() => {
    const d = S.node('div', 'frame-wrap', tenFrame(0), wrap);
    return d.querySelector('svg');
  });
  const dots = [];
  const pos = (i) => {
    const f = Math.floor(i / 10), k = i % 10;
    return [f, (k % 5) * 22 + 13, Math.floor(k / 5) * 22 + 13];
  };
  return {
    wrap,
    put(color) {
      const i = dots.length;
      const [f, x, y] = pos(i);
      svgs[f].insertAdjacentHTML('beforeend', `<circle class="tf-dot pop" cx="${x}" cy="${y}" r="8" fill="${color}"/>`);
      dots.push(svgs[f].lastElementChild);
      return dots[i];
    },
    dots,
    xout(i) {
      const [f, x, y] = pos(i);
      svgs[f].insertAdjacentHTML('beforeend', `<path d="M${x - 8} ${y - 8}L${x + 8} ${y + 8}M${x + 8} ${y - 8}L${x - 8} ${y + 8}" stroke="#d32f2f" stroke-width="3"/>`);
      dots[i].setAttribute('opacity', '.3');
    },
    label(i, text) {
      const [f, x, y] = pos(i);
      svgs[f].insertAdjacentHTML('beforeend', `<text x="${x}" y="${y + 1}" text-anchor="middle" dominant-baseline="middle" font-size="10" font-weight="900" fill="#fff">${text}</text>`);
    },
  };
}

// ④ 20 以內的加法（進位）
const add20 = {
  id: '1b-add20',
  name: '20 以內的加法',
  gen(rng) {
    const a = rng.int(5, 9), b = rng.int(11 - a, 9), s = a + b;
    const form = rng.pick(['story', 'story', 'unknown', 'make10']);
    const need = 10 - a;
    const animMake10 = (end) => async (S) => {
      const F = frames(S);
      await S.say(`先放 ${a} 個。`);
      for (let i = 0; i < a; i++) { F.put('#ff8a3d'); await S.wait(110); }
      await S.say(`再放 ${b} 個，先把第一個框框補滿：`, 100);
      for (let i = 0; i < b; i++) {
        F.put('#43a047');
        if (i === need - 1) { await S.wait(200); await S.say(`補了 ${need} 個就湊成 10 了！`, 100); }
        else await S.wait(220);
      }
      await S.say(`${b} 分成 ${need} 和 ${b - need}，10 再加 ${b - need} 是 ${s}。`);
      await S.eq(`${a} + ${b} = ${s}`);
      if (end) await S.say(end);
    };
    if (form === 'make10') {
      return {
        text: `算 ${a} + ${b} 的時候，可以先把 ${b} 分成 ${need} 和幾，讓 ${a} 湊成 10？`,
        visual: `<div class="frames">${tenFrame(a)}${tenFrame(0)}</div>`,
        choices: numChoices(rng, b - need, [need, b, 10 - b], { min: 0, max: 10 }),
        answer: String(b - need),
        hint: `${a} 再加幾個就是 10？那 ${b} 分掉這幾個以後還剩幾個？`,
        explain: `${a} + ${need} = 10，${b} 分成 ${need} 和 ${b - need}，所以 ${a} + ${b} = 10 + ${b - need} = ${s}。`,
        anim: animMake10(),
      };
    }
    const sc = scene(rng);
    if (form === 'story') {
      return {
        text: sceneText(sc, 'add', { a, b }),
        visual: `<div class="big-icon">${icon(sc.kit)}</div>`,
        choices: numChoices(rng, s, [s - 10, s + 1, s - 1, a + b + 10], { min: 0, max: 30 }),
        answer: String(s),
        hint: '變多了，要用加法。可以先湊成 10 再算！',
        explain: `${a} + ${b} = ${s}。`,
        anim: animMake10(`所以是 ${s} ${U(sc.kit)}。`),
      };
    }
    return {
      text: sceneText(sc, 'addUnknown', { a, c: s }),
      visual: `<div class="groups"><span class="big-num sm">${a}</span><span class="op">+</span><span class="qbox">?</span><span class="op">=</span><span class="big-num sm">${s}</span></div>`,
      choices: numChoices(rng, b, [s, a + s - 10, b + 1, b - 1], { min: 0, max: 30 }),
      answer: String(b),
      hint: `從 ${a} 往上數到 ${s}，或是想：${s} − ${a} 是多少？`,
      explain: `${a} + ${b} = ${s}，所以是 ${b} ${U(sc.kit)}。`,
      async anim(S) {
        const F = frames(S);
        await S.say(`先有 ${a} 個。`);
        for (let i = 0; i < a; i++) { F.put('#ff8a3d'); await S.wait(110); }
        await S.say(`一個一個加，加到 ${s} 個：`, 100);
        for (let i = 0; i < b; i++) { F.put('#43a047'); F.label(a + i, i + 1); await S.wait(330); }
        await S.eq(`${a} + ${b} = ${s}`);
        await S.say(`加了 ${b} ${U(sc.kit)}。`);
      },
    };
  },
};

// ⑤ 20 以內的減法（退位）
const sub20 = {
  id: '1b-sub20',
  name: '20 以內的減法',
  gen(rng) {
    const a = rng.int(11, 18), ones = a - 10, b = rng.int(ones + 1, 9), r = a - b;
    const form = rng.pick(['story', 'story', 'unknown', 'split']);
    const animSub = (end) => async (S) => {
      const F = frames(S);
      await S.say(`先放 ${a} 個：一個框框滿滿的 10 個，再加 ${ones} 個。`);
      for (let i = 0; i < a; i++) { F.put('#42a5f5'); await S.wait(70); }
      await S.say(`要拿走 ${b} 個。先拿走右邊的 ${ones} 個：`, 100);
      for (let i = a - 1; i >= 10; i--) { F.xout(i); await S.wait(260); }
      await S.say(`剩下 10 個，還要再拿走 ${b - ones} 個：`, 100);
      for (let i = 9; i >= 10 - (b - ones); i--) { F.xout(i); await S.wait(300); }
      await S.say(`${a} − ${ones} = 10，10 − ${b - ones} = ${r}。`);
      await S.eq(`${a} − ${b} = ${r}`);
      if (end) await S.say(end);
    };
    if (form === 'split') {
      return {
        text: `算 ${a} − ${b} 的時候，可以先減 ${ones} 變成 10，再減幾？`,
        visual: `<div class="frames">${tenFrame(10, { color: '#42a5f5' })}${tenFrame(ones, { color: '#42a5f5' })}</div>`,
        choices: numChoices(rng, b - ones, [ones, b, 10 - b], { min: 0, max: 10 }),
        answer: String(b - ones),
        hint: `${b} 可以分成 ${ones} 和幾？`,
        explain: `${b} 分成 ${ones} 和 ${b - ones}：${a} − ${ones} = 10，10 − ${b - ones} = ${r}。`,
        anim: animSub(),
      };
    }
    const sc = scene(rng);
    if (form === 'story') {
      return {
        text: sceneText(sc, 'sub', { a, b }),
        visual: `<div class="big-icon">${icon(sc.kit)}</div>`,
        choices: numChoices(rng, r, [10 + (b - ones), a + b, r + 1, r - 1], { min: 0, max: 30 }),
        answer: String(r),
        hint: `個位的 ${ones} 不夠減 ${b}，可以先減到 10 再減。`,
        explain: `${a} − ${b} = ${r}。`,
        anim: animSub(`所以還剩 ${r} ${U(sc.kit)}。`),
      };
    }
    return {
      text: sceneText(sc, 'subUnknown', { a, c: r }),
      visual: `<div class="groups"><span class="big-num sm">${a}</span><span class="op">−</span><span class="qbox">?</span><span class="op">=</span><span class="big-num sm">${r}</span></div>`,
      choices: numChoices(rng, b, [r, a + r - 10, b + 1, b - 1], { min: 0, max: 30 }),
      answer: String(b),
      hint: `原本 ${a}，剩下 ${r}，不見的是 ${a} − ${r}。`,
      explain: `${a} − ${b} = ${r}，所以是 ${b} ${U(sc.kit)}。`,
      anim: animSub(`所以不見的是 ${b} ${U(sc.kit)}。`),
    };
  },
};

// ⑥ 二位數加減（不進位、不退位）
const twoDigit = {
  id: '1b-2digit',
  name: '二位數的加減',
  gen(rng) {
    const kind = rng.pick(['plusOne', 'minusOne', 'plusTen', 'minusTen', 'tens', 'blank']);
    let A, B, op, C;
    const t = rng.int(2, 8), o = rng.int(1, 8);
    if (kind === 'plusOne') { A = t * 10 + o; B = rng.int(1, 9 - o); op = '+'; }
    else if (kind === 'minusOne') { A = t * 10 + rng.int(3, 9); B = rng.int(1, A % 10); op = '−'; }
    else if (kind === 'plusTen') { A = t * 10 + o; B = rng.int(1, 9 - t) * 10; op = '+'; }
    else if (kind === 'minusTen') { A = t * 10 + o; B = rng.int(1, t - 1) * 10; op = '−'; }
    else if (kind === 'tens') { A = t * 10; B = rng.int(1, 9 - t) * 10; op = '+'; }
    else { A = t * 10 + o; B = rng.int(1, 9 - o); op = '+'; }
    if (B <= 0) { B = 1; op = '+'; }
    C = op === '+' ? A + B : A - B;
    const small = B < 10;
    const wrongPlace = op === '+' ? (small ? A + B * 10 : A + B / 10) : small ? A - B * 10 : A - B / 10;
    let text, answer, choices, hint, explain;
    if (kind === 'blank') {
      text = `${A} + □ = ${C}，□ 是多少？`;
      answer = String(B);
      choices = numChoices(rng, B, [C, B * 10, B + 1], { min: 0, max: 99 });
      hint = '十位都一樣，看看個位差多少。';
      explain = `${A} + ${B} = ${C}，所以 □ 是 ${B}。`;
    } else {
      const sc = scene(rng);
      text = op === '+' ? sceneText(sc, 'add', { a: A, b: B }) : sceneText(sc, 'sub', { a: A, b: B });
      answer = String(C);
      choices = numChoices(rng, C, [wrongPlace, C + 1, C - 1, C + 10], { min: 0, max: 99 });
      hint = small ? '個位和個位一起算，十位不變喔！' : `${B} 是 ${B / 10} 個十，要和十位一起算。`;
      explain = `${A} ${op} ${B} = ${C}。`;
    }
    const vis = `<div class="big-num sm">${A} ${op} ${kind === 'blank' ? '□' : B}${kind === 'blank' ? ` = ${C}` : ''}</div>`;
    return {
      text, visual: vis, choices, answer, hint, explain,
      async anim(S) {
        const tA = Math.floor(A / 10), oA = A % 10, tB = Math.floor(B / 10), oB = B % 10;
        const wrap = S.html('', 'tens-ones big');
        const tens = S.node('div', 'tens', null, wrap);
        const ones = S.node('div', 'ones', null, wrap);
        await S.say(`${A} 是 ${tA} 個十和 ${oA} 個一。`);
        const bars = [], cubes = [];
        for (let i = 0; i < tA; i++) { bars.push(S.node('div', 'it pop', tenBar(), tens)); await S.wait(90); }
        for (let i = 0; i < oA; i++) { cubes.push(S.node('div', 'it pop', oneCube(), ones)); await S.wait(70); }
        if (op === '+') {
          await S.say(tB ? `加 ${B}，就是再加 ${tB} 個十。` : `加 ${B}，就是再加 ${oB} 個一。`);
          if (tB) for (let i = 0; i < tB; i++) { S.node('div', 'it pop new', tenBar(), tens); await S.wait(200); }
          for (let i = 0; i < oB; i++) { S.node('div', 'it pop new', oneCube(), ones); await S.wait(200); }
        } else {
          await S.say(tB ? `減 ${B}，就是拿走 ${tB} 個十。` : `減 ${B}，就是拿走 ${oB} 個一。`);
          if (tB) await S.cross(bars.slice(tA - tB));
          if (oB) await S.cross(cubes.slice(oA - oB));
        }
        const T = Math.floor(C / 10), O = C % 10;
        await S.say(`現在有 ${T} 個十和 ${O} 個一，就是 ${C}。`);
        await S.eq(`${A} ${op} ${B} = ${C}`);
        if (kind === 'blank') await S.say(`所以 □ 是 ${B}。`);
      },
    };
  },
};

// ⑦ 加減應用題（多幾個、少幾個）
const word = {
  id: '1b-word',
  name: '加減應用題',
  gen(rng) {
    const { p, q, kit } = pairOf(rng);
    const u = U(kit);
    const form = rng.pick(['moreThanFindSmall', 'moreFindBig', 'catchUp', 'lessFindBig']);
    let text, ans, trap, big, small, bigWho, smallWho, d;
    if (form === 'moreThanFindSmall') {
      big = rng.int(9, 18); d = rng.int(2, Math.min(9, big - 1)); small = big - d;
      text = `${nm(p)}有 ${big} ${u}${N(kit)}，${nm(p)}比${nm(q)}多 ${d} ${u}。${nm(q)}有幾${u}？`;
      ans = small; trap = big + d; bigWho = p; smallWho = q;
    } else if (form === 'moreFindBig') {
      small = rng.int(4, 11); d = rng.int(2, 9); big = small + d;
      text = `${nm(q)}有 ${small} ${u}${N(kit)}，${nm(p)}比${nm(q)}多 ${d} ${u}。${nm(p)}有幾${u}？`;
      ans = big; trap = small - d; bigWho = p; smallWho = q;
    } else if (form === 'catchUp') {
      big = rng.int(9, 18); small = rng.int(3, big - 2); d = big - small;
      text = `${nm(p)}有 ${big} ${u}${N(kit)}，${nm(q)}有 ${small} ${u}。${nm(q)}還要再拿幾${u}，才會和${nm(p)}一樣多？`;
      ans = d; trap = big + small; bigWho = p; smallWho = q;
    } else {
      small = rng.int(4, 11); d = rng.int(2, 9); big = small + d;
      text = `${nm(q)}有 ${small} ${u}${N(kit)}，${nm(q)}比${nm(p)}少 ${d} ${u}。${nm(p)}有幾${u}？`;
      ans = big; trap = small - d; bigWho = p; smallWho = q;
    }
    const known = form === 'moreThanFindSmall' ? 'big' : form === 'catchUp' ? 'both' : 'small';
    return {
      text,
      visual: `<div class="big-icon">${icon(kit)}</div>`,
      choices: numChoices(rng, ans, [trap, d, ans + 1, ans - 1], { min: 0, max: 40 }),
      answer: String(ans),
      hint: form === 'catchUp' ? '要補上的，就是兩個人相差的。' : `先想清楚：誰的比較多？${nm(bigWho)}的比較多喔！`,
      explain: form === 'catchUp' ? `${big} − ${small} = ${d}，要再拿 ${d} ${u}。` : form === 'moreThanFindSmall' ? `${nm(q)}比較少：${big} − ${d} = ${small}。` : `${nm(p)}比較多：${small} + ${d} = ${big}。`,
      async anim(S) {
        const wrap = S.html('', 'bars');
        const W = (v) => `${Math.max(12, (v / big) * 88)}%`;
        const line = (who, v, c, showNum) => S.node('div', 'bar-line', `<span class="who">${nm(who)}</span><div class="bar pop" style="width:${W(v)};background:${c}"><em>${showNum ? v : '?'}</em></div>`, wrap);
        await S.say('畫成長條來看看。');
        const lb = line(bigWho, big, '#42a5f5', known !== 'small');
        await S.wait(300);
        const ls = line(smallWho, small, '#ffb74d', known !== 'big');
        await S.wait(300);
        await S.say(`${nm(bigWho)}的比較長，多出來的這一段是 ${d}。`);
        const seg = S.node('div', 'bar-diff pop', `<em>${d}</em>`, ls);
        seg.style.left = W(small);
        seg.style.width = `calc(${W(big)} - ${W(small)})`;
        await S.wait(500);
        if (form === 'moreThanFindSmall') {
          await S.say(`${nm(q)}的比較短，所以要用減的。`);
          await S.eq(`${big} − ${d} = ${small}`);
          ls.querySelector('em').textContent = small;
        } else if (form === 'catchUp') {
          await S.eq(`${big} − ${small} = ${d}`);
        } else {
          await S.say(`${nm(p)}的比較長，所以要用加的。`);
          await S.eq(`${small} + ${d} = ${big}`);
          lb.querySelector('em').textContent = big;
        }
        await S.say(`答案是 ${ans} ${u}。`);
      },
    };
  },
};

// ⑧ 認識錢幣
const COINS = [50, 10, 5, 1];
function greedy(v) {
  const out = [];
  for (const c of COINS) while (v >= c) { out.push(c); v -= c; }
  return out;
}
const describe = (list) => COINS.filter((c) => list.includes(c)).map((c) => `${list.filter((x) => x === c).length} 個 ${c} 元`).join('、');
const money = {
  id: '1b-money',
  name: '認識錢幣',
  gen(rng) {
    const form = rng.pick(['total', 'total', 'pay', 'exchange']);
    if (form === 'total') {
      let list;
      do {
        list = [
          ...Array(rng.chance(0.4) ? 1 : 0).fill(50),
          ...Array(rng.int(0, 3)).fill(10),
          ...Array(rng.int(0, 2)).fill(5),
          ...Array(rng.int(0, 4)).fill(1),
        ];
      } while (list.length < 4 || new Set(list).size < 3 || list.reduce((a, b) => a + b, 0) > 100);
      const sum = list.reduce((a, b) => a + b, 0);
      const shown = rng.shuffle(list);
      return {
        text: '古威市長的錢包裡有這些錢。一共是多少元？',
        visual: coinRow(shown),
        choices: numChoices(rng, sum, [list.length, sum - 5, sum - 1, sum + 5], { min: 1, max: 120, unit: ' 元' }),
        answer: String(sum),
        hint: '先把錢依照大小排好，從最大的開始數。',
        explain: `${describe(list)}，一共 ${sum} 元。`,
        async anim(S) {
          const row = S.html(coinRow(shown));
          const cs = [...row.querySelectorAll('.coin')];
          await S.say('先把錢從大排到小。');
          const sorted = cs.map((c, i) => [c, shown[i]]).sort((a, b) => b[1] - a[1]);
          const target = S.html('', 'coins');
          for (const [c] of sorted) target.appendChild(c);
          row.remove();
          await S.wait(500);
          await S.say('從大的開始，一個一個加上去：', 100);
          let run = 0;
          for (const [c, v] of sorted) {
            run += v;
            const w = S.node('span', 'coin-wrap', null, target);
            target.insertBefore(w, c);
            w.appendChild(c);
            S.node('span', 'num', String(run), w);
            w.classList.add('lit');
            await S.wait(550);
          }
          await S.eq(`一共 ${sum} 元`);
          await S.say(`一共是 ${sum} 元。`);
        },
      };
    }
    if (form === 'pay') {
      const price = rng.int(12, 78);
      const right = greedy(price);
      const wrongVals = rng.shuffle([price + 1, price - 1, price + 5, price - 5, price + 10, price - 10].filter((v) => v > 0));
      const mk = (list) => lab(describe(list), coinRow(list));
      const item = rng.pick([['一袋狗狗餅乾', 'bone'], ['一顆大氣球', 'balloon'], ['一籃蘋果', 'apple']]);
      return {
        text: `萊德要買${item[0]}，要 ${price} 元。哪一組錢剛好是 ${price} 元？`,
        visual: `<div class="price">${icon(item[1])}<b>${price} 元</b></div>`,
        choices: mixChoices(rng, mk(right), wrongVals.map((v) => mk(greedy(v)))),
        answer: describe(right),
        hint: '每一組都從大的錢開始加加看，看哪一組剛好一樣。',
        explain: `${describe(right)}，加起來剛好 ${price} 元。`,
        async anim(S) {
          S.html(`<div class="price">${icon(item[1])}<b>${price} 元</b></div>`);
          const row = S.html('', 'coins');
          let left = price, run = 0;
          await S.say(`要湊出 ${price} 元，先用大的錢。`);
          for (const c of COINS) {
            let used = 0;
            while (left >= c) {
              left -= c; run += c; used++;
              const w = S.node('span', 'coin-wrap pop', coin(c), row);
              S.node('span', 'num', String(run), w);
              await S.wait(450);
            }
            if (used) await S.say(`${used} 個 ${c} 元，現在是 ${run} 元。`, 100);
          }
          await S.eq(`剛好 ${price} 元`);
        },
      };
    }
    const qs = [
      { big: 50, small: 10, k: 1 }, { big: 10, small: 5, k: 1 }, { big: 10, small: 1, k: 1 },
      { big: 50, small: 5, k: 1 }, { big: 10, small: 5, k: 2 }, { big: 10, small: 1, k: 2 }, { big: 10, small: 5, k: 3 },
    ];
    const { big, small, k } = rng.pick(qs);
    const ans = (big * k) / small;
    return {
      text: `路馬有 ${k} 個 ${big} 元，可以換成幾個 ${small} 元？`,
      visual: `<div class="coins">${coin(big).repeat(k)}<span class="op">→</span>${coin(small)}<span class="op">？</span></div>`,
      choices: numChoices(rng, ans, [big / small === ans ? ans + k : big / small, k, ans + small, ans * 2], { min: 1, max: 30, unit: ' 個' }),
      answer: String(ans),
      hint: `${small} 元一個一個加，加到 ${big * k} 元要幾個？`,
      explain: `${ans} 個 ${small} 元是 ${big * k} 元，所以可以換 ${ans} 個。`,
      async anim(S) {
        S.html(`<div class="coins">${coin(big).repeat(k)}</div>`);
        await S.say(`${k} 個 ${big} 元，一共是 ${big * k} 元。`);
        const row = S.html('', 'coins wrap');
        await S.say(`拿 ${small} 元一個一個加上去：`, 100);
        let run = 0, n = 0;
        while (run < big * k) {
          run += small; n++;
          const w = S.node('span', 'coin-wrap pop', coin(small), row);
          S.node('span', 'num', String(run), w);
          await S.wait(ans > 6 ? 260 : 420);
        }
        await S.eq(`${n} 個 ${small} 元 = ${big * k} 元`);
        await S.say(`可以換 ${n} 個 ${small} 元。`);
      },
    };
  },
};

// ⑨ 看時鐘
const tLabel = (h, half) => `${h} 點${half ? '半' : ''}`;
const h12 = (h) => ((h - 1 + 12) % 12) + 1;
async function spinTo(S, el, h, m, ms = 1800) {
  const hh = el.querySelector('.hand-h'), mh = el.querySelector('.hand-m');
  [hh, mh].forEach((x) => (x.style.transition = `transform ${ms}ms ease-in-out`));
  const curM = parseFloat(mh.dataset.a || '0');
  const target = Math.ceil(curM / 360) * 360 + m * 6;
  const endM = target <= curM ? target + 360 : target;
  mh.dataset.a = endM;
  mh.style.transform = `rotate(${endM}deg)`;
  hh.style.transform = `rotate(${(h % 12) * 30 + m * 0.5}deg)`;
  await S.wait(ms + 100);
}
const clockT = {
  id: '1b-clock',
  name: '看時鐘',
  gen(rng) {
    const form = rng.pick(['read', 'read', 'pick', 'later']);
    const h = rng.int(1, 12);
    const half = rng.chance(0.5);
    const halfQ = half;
    const m = half ? 30 : 0;
    const explainRead = half ? `長針指著 6 是「半」，短針走過了 ${h}，還沒到 ${h12(h + 1)}，所以是 ${h} 點半。` : `長針指著 12 是「整點」，短針指著 ${h}，所以是 ${h} 點。`;
    const animRead = (end, half = halfQ, m = half ? 30 : 0) => async (S) => {
      const el = S.html(clock(12, 0, { size: 220 }), 'clock-stage');
      await S.say('先看長長的紅色分針，再看短短的藍色時針。');
      await spinTo(S, el, h, m);
      if (half) {
        await S.say('長針指著 6，走了半圈，是「半」。');
        await S.say(`短針在 ${h} 和 ${h12(h + 1)} 的中間，已經過了 ${h}，所以是 ${h} 點半。`);
      } else {
        await S.say('長針指著 12，是「整點」。');
        await S.say(`短針指著 ${h}，所以是 ${h} 點。`);
      }
      await S.eq(tLabel(h, half));
      if (end) await S.say(end);
    };
    if (form === 'read') {
      const wrongs = half
        ? [tLabel(h12(h + 1), true), tLabel(6, false), tLabel(h, false), tLabel(h12(h - 1), true), tLabel(h12(h + 2), true)]
        : [tLabel(12, false), tLabel(h, true), tLabel(h12(h + 1), false), '12 點半', tLabel(h12(h - 1), false), '6 點'];
      return {
        text: `天天的直升機在這個時間起飛。時鐘上是幾點？`,
        visual: clock(h, m),
        choices: mixChoices(rng, lab(tLabel(h, half)), wrongs.filter((w) => w !== tLabel(h, half)).map((w) => lab(w))),
        answer: tLabel(h, half),
        hint: half ? '長針指著 6 是「半」。短針已經走過哪個數字？' : '長針指著 12 是「整點」，看短針指著幾。',
        explain: explainRead,
        anim: animRead(),
      };
    }
    if (form === 'pick') {
      const hh = (h % 12) * 30 + 15; // h 點半的時針位置
      const options = [
        { k: 'ok', svg: clockAt(hh, 180, 96) },
        { k: 'next', svg: clockAt((h12(h + 1) % 12) * 30 + 15, 180, 96) },
        { k: 'whole', svg: clockAt((h % 12) * 30, 0, 96) },
        { k: 'swap', svg: clockAt(180, (h % 12) * 30, 96) },
      ];
      const ord = rng.shuffle(options);
      const letters = ['A', 'B', 'C', 'D'];
      const choices = ord.map((o, i) => ({ label: letters[i], html: o.svg, value: o.k }));
      return {
        text: `毛毛 ${h} 點半要去消防演習。哪一個時鐘是 ${h} 點半？`,
        visual: '',
        choices,
        answer: 'ok',
        hint: `${h} 點半：長針指著 6，短針在 ${h} 和 ${h12(h + 1)} 的中間。`,
        explain: `${h} 點半的長針指著 6，短針在 ${h} 和 ${h12(h + 1)} 的中間。`,
        anim: animRead(`要找長針指著 6、短針在 ${h} 和 ${h12(h + 1)} 中間的時鐘。`, true),
      };
    }
    const dur = rng.pick([1, 1, 0.5]);
    let eh = h, em = m + (dur === 1 ? 60 : 30);
    if (em >= 60) { eh = h12(h + 1); em -= 60; }
    const ansL = tLabel(eh, em === 30);
    const who = rng.pick([['天天', '開直升機巡邏'], ['路馬', '開氣墊船巡邏'], ['阿奇', '開警車巡邏']]);
    const wrongs = [tLabel(h, half), tLabel(h12(eh + 1), em === 30), tLabel(eh, em !== 30), tLabel(h12(h - 1), half)];
    return {
      text: `${who[0]} ${tLabel(h, half)}出發去${who[1]}，${dur === 1 ? '過了 1 個小時' : '過了半個小時'}回來。${who[0]}幾點回來？`,
      visual: clock(h, m),
      choices: mixChoices(rng, lab(ansL), wrongs.filter((w) => w !== ansL).map((w) => lab(w))),
      answer: ansL,
      hint: dur === 1 ? '過 1 個小時，長針走一整圈，短針走到下一個數字。' : '過半個小時，長針走半圈。',
      explain: `從 ${tLabel(h, half)}${dur === 1 ? '過 1 個小時' : '過半個小時'}，是 ${ansL}。`,
      async anim(S) {
        const el = S.html(clock(h, m, { size: 220 }), 'clock-stage');
        el.querySelector('.hand-m').dataset.a = m * 6;
        await S.say(`出發的時候是 ${tLabel(h, half)}。`);
        await S.say(dur === 1 ? '過 1 個小時，長針要走一整圈：' : '過半個小時，長針走半圈：', 100);
        await spinTo(S, el, eh, em, 2400);
        await S.eq(ansL);
        await S.say(`${who[0]}在 ${ansL}回來。`);
      },
    };
  },
};

// ⑩ 量長度
const measure = {
  id: '1b-measure',
  name: '量長度',
  gen(rng) {
    const form = rng.pick(['clips', 'clips', 'unit', 'join']);
    if (form === 'clips') {
      const L = rng.int(3, 8), s = rng.int(1, 3), e = rng.int(0, 2);
      const total = s + L + e;
      const obj = rng.pick([['毛毛的雲梯', 'ladder'], ['阿奇的警戒線', 'tape'], ['小礫的木板', 'plank']]);
      const vis = `<div class="measure" style="--n:${total}"><div class="obj ${obj[1]}" style="left:${(s / total) * 100}%;width:${(L / total) * 100}%"></div><div class="clips">${icon('clip').repeat(total)}</div></div>`;
      return {
        text: `${obj[0]}下面排了一排迴紋針。${obj[0]}有幾個迴紋針長？`,
        visual: vis,
        choices: numChoices(rng, L, [total, L + s, L + 1, L - 1], { min: 1, max: 15 }),
        answer: String(L),
        hint: '只數從東西的頭到尾巴下面的迴紋針，外面的不算！',
        explain: `從頭到尾對齊的迴紋針有 ${L} 個，所以是 ${L} 個迴紋針長。`,
        async anim(S) {
          const el = S.html(vis);
          const cl = [...el.querySelectorAll('.clips svg')];
          const box = cl.map((c) => {
            const w = document.createElement('span');
            w.className = 'clipw';
            c.replaceWith(w);
            w.appendChild(c);
            return w;
          });
          await S.say('從東西的頭開始量，一直到尾巴。');
          box.forEach((b, i) => (i < s || i >= s + L) && b.classList.add('dim'));
          await S.wait(500);
          await S.say('外面的不算，只數下面這幾個：', 100);
          await S.count(box.slice(s, s + L));
          await S.say(`${obj[0]}有 ${L} 個迴紋針長。`);
        },
      };
    }
    if (form === 'unit') {
      const n1 = rng.pick([8, 9, 10, 12]), n2 = rng.pick([2, 3, 4]);
      return {
        text: `萊德量同一張桌子：用迴紋針量是 ${n1} 個長，用鉛筆量是 ${n2} 枝長。迴紋針和鉛筆，哪一個比較長？`,
        visual: `<div class="groups"><span class="big-icon sm">${icon('clip')}</span><span class="big-icon sm">${icon('pencil')}</span></div>`,
        choices: mixChoices(rng, lab('鉛筆'), [lab('迴紋針'), lab('一樣長'), lab('沒辦法知道')]),
        answer: '鉛筆',
        hint: '量同一張桌子，用的東西越長，要用的數量會越多還是越少？',
        explain: `同一張桌子，鉛筆只要 ${n2} 枝，迴紋針要 ${n1} 個，所以鉛筆比較長。`,
        async anim(S) {
          const wrap = S.html('', 'measure-unit');
          S.node('div', 'obj table', '桌子', wrap);
          const r1 = S.node('div', 'urow', null, wrap);
          const r2 = S.node('div', 'urow', null, wrap);
          await S.say(`用迴紋針量，要 ${n1} 個。`);
          for (let i = 0; i < n1; i++) { S.node('span', 'pop', icon('clip'), r1).style.width = `${100 / n1}%`; await S.wait(120); }
          await S.say(`用鉛筆量，只要 ${n2} 枝。`);
          for (let i = 0; i < n2; i++) { S.node('span', 'pop', icon('pencil'), r2).style.width = `${100 / n2}%`; await S.wait(300); }
          await S.say('東西越長，量出來的數量就越少。所以鉛筆比較長。');
        },
      };
    }
    const a = rng.int(3, 9), b = rng.int(2, 9);
    const [p, q] = rng.sample(PUPS, 2);
    return {
      text: `${nm(p)}的繩子是 ${a} 個迴紋針長，${nm(q)}的繩子是 ${b} 個迴紋針長。把兩條接起來，有幾個迴紋針長？`,
      visual: `<div class="big-icon">${icon('clip')}</div>`,
      choices: numChoices(rng, a + b, [Math.abs(a - b), a, b], { min: 0, max: 30 }),
      answer: String(a + b),
      hint: '接起來會變長，要用加的。',
      explain: `${a} + ${b} = ${a + b}，接起來是 ${a + b} 個迴紋針長。`,
      async anim(S) {
        const wrap = S.html('', 'join');
        const line = S.node('div', 'join-line', null, wrap);
        await S.say(`${nm(p)}的繩子 ${a} 個迴紋針長。`);
        const A = [];
        for (let i = 0; i < a; i++) { A.push(S.node('span', 'seg pop a', icon('clip'), line)); await S.wait(110); }
        await S.say(`接上${nm(q)}的 ${b} 個。`);
        const B = [];
        for (let i = 0; i < b; i++) { B.push(S.node('span', 'seg pop b', icon('clip'), line)); await S.wait(140); }
        await S.count([...A, ...B], { stagger: 240 });
        await S.eq(`${a} + ${b} = ${a + b}`);
        await S.say(`接起來是 ${a + b} 個迴紋針長。`);
      },
    };
  },
};

export default [num100, cmp100, pattern, add20, sub20, twoDigit, word, money, clockT, measure];
