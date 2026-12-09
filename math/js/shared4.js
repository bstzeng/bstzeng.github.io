// 四年級以上共用的解答動畫
import { sfx } from './audio.js';
import { placeTableN } from './art4.js';

// 直式除法（除數可以是二位數）：商寫上面，估商、乘、減、再把下一位拿下來
export async function animLongDivN(S, n, d, { intro, end } = {}) {
  const ds = String(n).split('').map(Number);
  const L = ds.length, dl = String(d).length;
  const g = S.html('', 'ldiv');
  g.style.gridTemplateColumns = `repeat(${L + dl}, 1.05em)`;
  const cell = (txt, r, c, cls = '') => {
    const e = S.node('span', 'cc ' + cls, String(txt), g);
    e.style.gridRow = r;
    e.style.gridColumn = c;
    return e;
  };
  const putNum = (num, r, endCol, cls = '') => String(num).split('').reverse().map((ch, k) => cell(ch, r, endCol - k, cls)).reverse();
  const Q = ds.map((_, i) => cell('', 1, dl + i + 1, 'q'));
  String(d).split('').forEach((ch, k) => cell(ch, 2, k + 1, 'dv'));
  ds.forEach((x, i) => cell(x, 2, dl + i + 1, 'top' + (i === 0 ? ' first' : '')));
  let rowNo = 3;
  if (intro) await S.say(intro);
  await S.say(`用直式來算 ${n} ÷ ${d}，從最左邊開始，看夠不夠除。`);
  let cur = 0, started = false;
  for (let i = 0; i < L; i++) {
    cur = cur * 10 + ds[i];
    const q = Math.floor(cur / d);
    if (!started && q === 0 && i < L - 1) {
      await S.say(`${cur} 比 ${d} 小，不夠除，連下一位一起看。`, 100);
      continue;
    }
    started = true;
    const col = dl + i + 1;
    Q[i].textContent = q;
    Q[i].classList.add('pop');
    sfx('ding');
    const prod = q * d, rem = cur - prod;
    if (q === 0) {
      await S.say(`${cur} 比 ${d} 小，不夠除，商寫 0。`, 100);
    } else {
      const tooMuch = (q + 1) * d;
      await S.say(dl > 1
        ? `${cur} 裡面有幾個 ${d}？試試看：${d} × ${q} = ${prod}，${d} × ${q + 1} = ${tooMuch} 太多了，所以商寫 ${q}。`
        : `${cur} 裡面有幾個 ${d}？${d} × ${q} = ${prod}，商寫 ${q}。`, 100);
      putNum(prod, rowNo, col, 'line');
      rowNo++;
      await S.wait(250);
      await S.say(`${cur} − ${prod} = ${rem}。`, 100);
    }
    if (i < L - 1 && q === 0) {
      cell(ds[i + 1], rowNo - 1, col + 1, 'res pop down');
      await S.say(`再把下一位的 ${ds[i + 1]} 也拿下來，變成 ${cur * 10 + ds[i + 1]}。`, 100);
    } else if (i < L - 1) {
      if (rem) putNum(rem, rowNo, col, 'res');
      cell(ds[i + 1], rowNo, col + 1, 'res pop down');
      rowNo++;
      await S.say(`把下一位的 ${ds[i + 1]} 拿下來，變成 ${rem * 10 + ds[i + 1]}。`, 100);
    } else if (q !== 0) {
      putNum(rem, rowNo, col, 'res');
      rowNo++;
    }
    cur = rem;
  }
  const qq = Math.floor(n / d), rr = n % d;
  await S.eq(rr ? `${n} ÷ ${d} = ${qq} … ${rr}` : `${n} ÷ ${d} = ${qq}`);
  if (end) await S.say(end);
}

// 直式乘法（乘數是二位數）：先乘個位，再乘十位（從十位寫起），最後相加
export async function animMul2(S, a, b, { intro, end } = {}) {
  const b0 = b % 10, b1 = Math.floor(b / 10);
  const p0 = a * b0, p1 = a * b1, r = a * b;
  const W = String(r).length + 1;
  const g = S.html('', 'colcalc');
  g.style.gridTemplateColumns = `repeat(${W}, 1.1em)`;
  const row = (str, cls, shift = 0, op = '') => {
    const chars = (str + ' '.repeat(shift)).padStart(W, ' ').split('');
    if (op) chars[0] = op;
    return chars.map((ch) => S.node('span', 'cc ' + cls, ch === ' ' ? '' : ch, g));
  };
  const line = () => { const l = S.node('div', 'cline', null, g); l.style.gridColumn = `1 / span ${W}`; };
  row(String(a), 'n');
  row(String(b), 'n', 0, '×');
  line();
  if (intro) await S.say(intro);
  if (b0 === 0) {
    await S.say(`${b} 是 ${b1} 個十。先算 ${a} × ${b1} = ${p1}：`, 100);
    const R = row(String(p1), 'res pop', 1);
    sfx('ding');
    await S.wait(300);
    R[W - 1].textContent = '0';
    R[W - 1].classList.add('pop');
    await S.say(`再乘 10，後面補一個 0，就是 ${r}。`, 100);
    await S.eq(`${a} × ${b} = ${r}`);
    if (end) await S.say(end);
    return;
  }
  await S.say(`先算 ${a} 乘個位的 ${b0}：${a} × ${b0} = ${p0}。`, 100);
  row(String(p0), 'res pop');
  sfx('ding');
  await S.wait(300);
  await S.say(`再算 ${a} 乘十位的 ${b1}。十位的 ${b1} 代表 ${b1 * 10}，所以 ${a} × ${b1} = ${p1} 要從十位開始寫：`, 100);
  const P1 = row(String(p1), 'res pop', 1);
  P1[W - 1].textContent = '0';
  P1[W - 1].classList.add('ghost');
  sfx('ding');
  await S.wait(300);
  line();
  await S.say(`最後把兩行加起來：${p0} + ${p1 * 10} = ${r}。`, 100);
  row(String(r), 'res pop');
  sfx('ding');
  await S.eq(`${a} × ${b} = ${r}`);
  if (end) await S.say(end);
}

// 小數的直式加減：小數點對齊，從最右邊的位算起
const NAMES = { 1: ['十分位', '個位', '十位', '百位'], 2: ['百分位', '十分位', '個位', '十位', '百位'] };
export const decStr = (v, dp) => {
  const s = v.toFixed(dp).replace(/0+$/, '').replace(/\.$/, '');
  return s;
};
export async function animDecCol(S, a, b, op, { dp = 2, intro, end } = {}) {
  const sc = 10 ** dp;
  const ia = Math.round(a * sc), ib = Math.round(b * sc);
  const ir = op === '+' ? ia + ib : ia - ib;
  const W = Math.max(String(ia).length, String(ib).length, String(ir).length, dp + 1);
  const ghostFrom = (v) => decStr(v / sc, dp).split('.')[1]?.length ?? 0; // 原本寫出來的小數位數
  const pad = (n) => String(n).padStart(dp + 1, '0').padStart(W, ' ').split('');
  const g = S.html('', 'colcalc');
  g.style.gridTemplateColumns = `repeat(${W + 1}, 1.2em)`;
  const row = (chars, cls, shown = dp) => chars.map((ch, i) => {
    const k = i - 1; // 在數字裡的位置
    const isDec = k >= W - dp;
    const ghost = i > 0 && isDec && k - (W - dp) >= shown;
    const c = S.node('span', 'cc ' + cls + (ghost ? ' ghost' : '') + (k === W - dp - 1 && cls !== 'carry' ? ' dp' : ''), ch === ' ' ? '' : ch, g);
    return c;
  });
  const top = row(Array(W + 1).fill(' '), 'carry');
  const A = row([' ', ...pad(ia)], 'n', ghostFrom(ia));
  const B = row([op, ...pad(ib)], 'n', ghostFrom(ib));
  const line = S.node('div', 'cline', null, g);
  line.style.gridColumn = `1 / span ${W + 1}`;
  const R = row(Array(W + 1).fill(' '), 'res');
  R.forEach((c) => c.classList.remove('ghost'));
  if (intro) await S.say(intro);
  await S.say('用直式算，小數點要對齊。位數不夠的，可以想成後面有 0。從最右邊開始算：');
  const da = pad(ia).map((c) => (c === ' ' ? 0 : +c));
  const db = pad(ib).map((c) => (c === ' ' ? 0 : +c));
  const N = NAMES[dp];
  let carry = 0;
  for (let k = W - 1; k >= 0; k--) {
    const name = N[W - 1 - k], next = N[W - k];
    const col = [top[k + 1], A[k + 1], B[k + 1], R[k + 1]];
    if (op === '+') {
      const s = da[k] + db[k] + carry;
      if (k === 0 && s === 0 && W > dp + 1) break;
      col.forEach((c) => c.classList.add('colhl'));
      const expr = `${da[k]} + ${db[k]}${carry ? ' + 進位的 1' : ''} = ${s}`;
      R[k + 1].textContent = s % 10;
      if (s >= 10) {
        top[k].textContent = '1';
        top[k].classList.add('pop');
        await S.say(`${name}：${expr}，寫 ${s % 10}，進 1 到${next}。`, 100);
      } else await S.say(`${name}：${expr}，寫 ${s}。`, 100);
      carry = s >= 10 ? 1 : 0;
    } else {
      let x = da[k];
      if (k === 0 && x === 0 && db[k] === 0 && W > dp + 1) break;
      col.forEach((c) => c.classList.add('colhl'));
      if (x < db[k]) {
        let j = k - 1;
        while (j > 0 && da[j] === 0) j--;
        for (let i = j; i < k; i++) {
          A[i + 1].classList.add('struck');
          da[i] = i === j ? da[i] - 1 : 9;
          top[i + 1].textContent = da[i];
          top[i + 1].classList.add('pop');
        }
        x += 10;
        A[k + 1].classList.add('struck');
        top[k + 1].textContent = x;
        top[k + 1].classList.add('pop');
        await S.say(`${name}：${x - 10} 不夠減 ${db[k]}，向前一位借 1，變成 ${x}。`, 100);
      }
      const d = x - db[k];
      if (!(k < W - dp - 1 && k === 0 && d === 0)) R[k + 1].textContent = d;
      await S.say(`${name}：${x} − ${db[k]} = ${d}。`, 100);
    }
    col.forEach((c) => c.classList.remove('colhl'));
  }
  await S.say('最後把小數點對齊點下來。', 100);
  await S.eq(`${decStr(a, dp)} ${op} ${decStr(b, dp)} = ${decStr(ir / sc, dp)}`);
  if (end) await S.say(end);
}

// 位值表：把數字一位一位放進去，可以標出某一位
export async function animPlaceN(S, digits, places, { intro, hl = -1, hlSay = '', dotAfter = -1 } = {}) {
  const el = S.html(placeTableN(digits.map(() => ''), places, { dotAfter }));
  const cells = [...el.querySelectorAll('.pv-d')];
  const heads = [...el.querySelectorAll('b')];
  if (intro) await S.say(intro);
  for (let i = 0; i < digits.length; i++) {
    if (digits[i] === '') continue;
    cells[i].textContent = digits[i];
    cells[i].classList.add('pop');
    sfx('tick', i);
    await S.wait(220);
  }
  if (hl >= 0) {
    cells[hl].classList.add('hl');
    heads[hl].classList.add('hl');
    if (hlSay) await S.say(hlSay);
  }
  return el;
}
