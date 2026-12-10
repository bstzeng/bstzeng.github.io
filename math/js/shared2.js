// 二年級以上共用的解答動畫
import { icon } from './art.js';
import { hundredFlat } from './art2.js';
import { tenBar, oneCube } from './art.js';
import { sfx } from './audio.js';

const PLACE = ['個位', '十位', '百位', '千位'];

// 直式加減：從個位開始，一位一位算，進位／借位都演出來
export async function animColumn(S, a, b, op, { intro, end } = {}) {
  const r = op === '+' ? a + b : a - b;
  const W = Math.max(String(a).length, String(b).length, String(r).length);
  const pad = (n) => String(n).padStart(W, ' ').split('');
  const g = S.html('', 'colcalc');
  g.style.gridTemplateColumns = `repeat(${W + 1}, 1.25em)`;
  const row = (chars, cls) => chars.map((ch) => S.node('span', 'cc ' + cls, ch === ' ' ? '' : ch, g));
  const top = row(Array(W + 1).fill(' '), 'carry');
  const A = row([' ', ...pad(a)], 'n');
  const B = row([op, ...pad(b)], 'n');
  const line = S.node('div', 'cline', null, g);
  line.style.gridColumn = `1 / span ${W + 1}`;
  const R = row(Array(W + 1).fill(' '), 'res');
  if (intro) await S.say(intro);
  await S.say('用直式來算，位置要對齊，從個位開始一位一位算。');
  const da = pad(a).map((c) => (c === ' ' ? 0 : +c));
  const db = pad(b).map((c) => (c === ' ' ? 0 : +c));
  let carry = 0;
  for (let k = W - 1; k >= 0; k--) {
    const name = PLACE[W - 1 - k];
    const next = PLACE[W - k];
    const col = [top[k + 1], A[k + 1], B[k + 1], R[k + 1]];
    if (op === '+') {
      const s = da[k] + db[k] + carry;
      if (k < W - 1 && s === 0 && k === 0) break;
      col.forEach((c) => c.classList.add('colhl'));
      const expr = `${da[k]} + ${db[k]}${carry ? ' + 進位的 1' : ''} = ${s}`;
      if (s >= 10) {
        R[k + 1].textContent = s % 10;
        top[k].textContent = '1';
        top[k].classList.add('pop');
        await S.say(`${name}：${expr}，寫 ${s % 10}，進 1 到${next}。`);
      } else {
        R[k + 1].textContent = s;
        await S.say(`${name}：${expr}，寫 ${s}。`);
      }
      carry = s >= 10 ? 1 : 0;
    } else {
      let x = da[k];
      if (k === 0 && x === 0 && db[k] === 0) break;
      col.forEach((c) => c.classList.add('colhl'));
      if (x < db[k]) {
        // 往左找到不是 0 的那一位借；中間的 0 借完變成 9
        let j = k - 1;
        while (j > 0 && da[j] === 0) j--;
        const chain = j < k - 1;
        if (chain) await S.say(`${name}：${x} 不夠減 ${db[k]}，可是${next}是 0，要再往前，向${PLACE[W - 1 - j]}借。`, 100);
        for (let i = j; i < k; i++) {
          A[i + 1].classList.add('struck');
          da[i] = i === j ? da[i] - 1 : 9;
          top[i + 1].textContent = da[i];
          top[i + 1].classList.add('pop');
          if (i === j) await S.wait(300);
        }
        x += 10;
        if (!A[k + 1].classList.contains('struck')) A[k + 1].classList.add('struck');
        top[k + 1].textContent = x;
        top[k + 1].classList.add('pop');
        if (chain) await S.say(`${PLACE[W - 1 - j]}少 1，中間的 0 變成 9，${name}變成 ${x}。`, 100);
        else await S.say(`${name}：${x - 10} 不夠減 ${db[k]}，向${next}借 1，變成 ${x}。`, 100);
      }
      const d = x - db[k];
      if (!(k === 0 && d === 0 && W > 1)) R[k + 1].textContent = d;
      await S.say(`${name}：${x} − ${db[k]} = ${d}，寫 ${d}。`);
    }
    col.forEach((c) => c.classList.remove('colhl'));
  }
  await S.eq(`${a} ${op} ${b} = ${r}`);
  if (end) await S.say(end);
}

// 一份一份放：每份 per 個，共 groups 份
export async function animGroups(S, kit, per, groups, { intro, end, unit = '個' } = {}) {
  const wrap = S.html('', 'grps');
  if (intro) await S.say(intro);
  const boxes = [];
  for (let g = 0; g < groups; g++) {
    const b = S.node('div', 'grp pop', null, wrap);
    S.put(b, kit, per);
    boxes.push(b);
    await S.wait(groups > 6 ? 120 : 220);
  }
  await S.say(`每一份有 ${per} ${unit}，${per} 個 ${per} 個數：`, 100);
  for (let g = 0; g < groups; g++) {
    S.node('span', 'num', String(per * (g + 1)), boxes[g]);
    boxes[g].classList.add('lit');
    sfx('tick', g);
    await S.wait(420);
  }
  await S.eq(`${per} × ${groups} = ${per * groups}`);
  if (end) await S.say(end);
  return boxes;
}

// 百、十、一：先一百一百數，再十個十個，再一個一個
export async function animHTO(S, h, t, o, { intro, end } = {}) {
  const wrap = S.html('', 'hto big');
  const hs = S.node('div', 'hs', null, wrap);
  const ts = S.node('div', 'tens', null, wrap);
  const os = S.node('div', 'ones', null, wrap);
  if (intro) await S.say(intro);
  const H = [], T = [], O = [];
  for (let i = 0; i < h; i++) { H.push(S.node('div', 'it pop', hundredFlat(), hs)); await S.wait(110); }
  for (let i = 0; i < t; i++) { T.push(S.node('div', 'it pop', tenBar(), ts)); await S.wait(80); }
  for (let i = 0; i < o; i++) { O.push(S.node('div', 'it pop', oneCube(), os)); await S.wait(60); }
  // 只留下「目前數到哪」的號碼，避免號碼擠在一起
  let k = 0, prev = null;
  const step = async (x, add, ms) => {
    if (prev) prev.querySelector(':scope > .num')?.remove();
    k += add; await S.count([x], { start: k, stagger: ms }); prev = x;
  };
  if (h) {
    await S.say('一片是 100，一百一百數：', 100);
    for (const x of H) await step(x, 100, 420);
  }
  if (t) {
    await S.say('一條是 10，接著十個十個數：', 100);
    for (const x of T) await step(x, 10, 360);
  }
  if (o) {
    await S.say('再一個一個數：', 100);
    for (const x of O) await step(x, 1, 300);
  }
  const n = h * 100 + t * 10 + o;
  await S.eq(`${h} 個百、${t} 個十、${o} 個一是 ${n}`);
  if (end) await S.say(end);
}

// 一行一行列出算式
export async function animSteps(S, steps, end) {
  const box = S.html('', 'steps');
  for (const st of steps) {
    await S.say(st.say);
    if (st.eq) {
      const d = S.node('div', 'step pop', st.eq, box);
      sfx('ding');
      await S.wait(700);
      d.classList.add('done');
    }
  }
  if (end) await S.say(end);
}

// 時鐘指針轉到某個時刻
export async function spinClock(S, el, h, m, ms = 1800) {
  const hh = el.querySelector('.hand-h'), mh = el.querySelector('.hand-m');
  [hh, mh].forEach((x) => (x.style.transition = `transform ${ms}ms ease-in-out`));
  const curM = parseFloat(mh.dataset.a || '0');
  let endM = Math.floor(curM / 360) * 360 + m * 6;
  if (endM <= curM) endM += 360;
  if (curM === 0 && m === 0) endM = 0;
  mh.dataset.a = endM;
  mh.style.transform = `rotate(${endM}deg)`;
  hh.style.transform = `rotate(${(h % 12) * 30 + m * 0.5}deg)`;
  await S.wait(ms + 100);
}
// 在鐘面上標出 5、10、15… 分
export async function countMinutes(S, el, m) {
  const svg = el.querySelector('svg');
  for (let k = 5; k <= m; k += 5) {
    const a = ((k * 6) * Math.PI) / 180;
    svg.insertAdjacentHTML('beforeend', `<text class="pop" x="${100 + 56 * Math.sin(a)}" y="${100 - 56 * Math.cos(a) + 1}" text-anchor="middle" dominant-baseline="middle" font-size="13" font-weight="900" fill="#e53935">${k}</text>`);
    sfx('tick', k / 5);
    await S.wait(280);
  }
}
