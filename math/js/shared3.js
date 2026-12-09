// 三年級以上共用的解答動畫
import { sfx } from './audio.js';
import { placeTable, PLACES4 } from './art3.js';

const PLACE = ['個位', '十位', '百位', '千位'];

// 直式乘法：多位數 × 一位數，從個位乘起，進位寫在上面
export async function animMulCol(S, a, b, { intro, end } = {}) {
  const r = a * b;
  const W = String(r).length;
  const pad = (n) => String(n).padStart(W, ' ').split('');
  const g = S.html('', 'colcalc');
  g.style.gridTemplateColumns = `repeat(${W + 1}, 1.25em)`;
  const row = (chars, cls) => chars.map((ch) => S.node('span', 'cc ' + cls, ch === ' ' ? '' : ch, g));
  const top = row(Array(W + 1).fill(' '), 'carry');
  const A = row([' ', ...pad(a)], 'n');
  const B = row(['×', ...pad(b)], 'n');
  const line = S.node('div', 'cline', null, g);
  line.style.gridColumn = `1 / span ${W + 1}`;
  const R = row(Array(W + 1).fill(' '), 'res');
  if (intro) await S.say(intro);
  await S.say(`用直式來算，從個位開始，每一位都乘 ${b}。`);
  const da = String(a).split('').map(Number);
  let carry = 0;
  const L = da.length;
  for (let i = L - 1; i >= 0; i--) {
    const col = W - (L - i); // 這一位在 R 的位置（不含第 0 格）
    const name = PLACE[L - 1 - i];
    const p = da[i] * b + carry;
    [A[col + 1], B[W], R[col + 1], top[col + 1]].forEach((c) => c.classList.add('colhl'));
    const expr = `${da[i]} × ${b}${carry ? ` + 進位的 ${carry}` : ''} = ${p}`;
    if (i > 0 && p >= 10) {
      R[col + 1].textContent = p % 10;
      top[col].textContent = Math.floor(p / 10);
      top[col].classList.add('pop');
      await S.say(`${name}：${expr}，寫 ${p % 10}，進 ${Math.floor(p / 10)} 到${PLACE[L - i]}。`);
      carry = Math.floor(p / 10);
    } else {
      const ds = String(p).split('');
      ds.forEach((d, k) => (R[col + 1 - (ds.length - 1 - k)].textContent = d));
      await S.say(`${name}：${expr}，寫 ${p}。`);
      carry = 0;
    }
    [A[col + 1], B[W], R[col + 1], top[col + 1]].forEach((c) => c.classList.remove('colhl'));
    sfx('tick', L - i);
  }
  await S.eq(`${a} × ${b} = ${r}`);
  if (end) await S.say(end);
}

// 直式除法（一位數除數）：商寫上面，一位一位除，乘、減、拿下來
export async function animLongDiv(S, n, d, { intro, end } = {}) {
  const ds = String(n).split('').map(Number);
  const L = ds.length;
  const g = S.html('', 'ldiv');
  g.style.gridTemplateColumns = `repeat(${L + 1}, 1.15em)`;
  let rowNo = 1;
  const cell = (txt, r, c, cls = '') => {
    const e = S.node('span', 'cc ' + cls, String(txt), g);
    e.style.gridRow = r;
    e.style.gridColumn = c;
    return e;
  };
  const putNum = (num, r, endCol, cls = '') => String(num).split('').reverse().map((ch, k) => cell(ch, r, endCol - k, cls)).reverse();
  const Q = ds.map((_, i) => cell('', 1, i + 2, 'q'));
  cell(d, 2, 1, 'dv');
  ds.forEach((x, i) => cell(x, 2, i + 2, 'top' + (i === 0 ? ' first' : '')));
  rowNo = 3;
  if (intro) await S.say(intro);
  await S.say(`用直式來算 ${n} ÷ ${d}，從最左邊的位開始除。`);
  let cur = 0, started = false;
  for (let i = 0; i < L; i++) {
    cur = cur * 10 + ds[i];
    const q = Math.floor(cur / d);
    if (!started && q === 0 && i < L - 1) {
      await S.say(`${ds[i]} 不夠除以 ${d}，連下一位一起看。`, 100);
      continue;
    }
    started = true;
    Q[i].textContent = q;
    Q[i].classList.add('pop');
    sfx('ding');
    const prod = q * d, rem = cur - prod;
    if (q === 0) {
      await S.say(`${cur} 不夠除以 ${d}，商寫 0。`, 100);
    } else {
      await S.say(`${cur} 裡面有幾個 ${d}？${d} × ${q} = ${prod}，商寫 ${q}。`, 100);
      putNum(prod, rowNo, i + 2, 'line');
      rowNo++;
      await S.wait(250);
      await S.say(`${cur} − ${prod} = ${rem}。`, 100);
    }
    if (i < L - 1 && q === 0) {
      cell(ds[i + 1], rowNo - 1, i + 3, 'res pop down');
      await S.say(`再把下一位的 ${ds[i + 1]} 也拿下來，變成 ${cur * 10 + ds[i + 1]}。`, 100);
    } else if (i < L - 1) {
      {
        if (rem) putNum(rem, rowNo, i + 2, 'res');
        cell(ds[i + 1], rowNo, i + 3, 'res pop down');
        rowNo++;
        await S.say(`把下一位的 ${ds[i + 1]} 拿下來，變成 ${rem * 10 + ds[i + 1]}。`, 100);
      }
    } else if (q !== 0) {
      putNum(rem, rowNo, i + 2, 'res');
      rowNo++;
    }
    cur = rem;
  }
  const qq = Math.floor(n / d), rr = n % d;
  await S.eq(rr ? `${n} ÷ ${d} = ${qq} … ${rr}` : `${n} ÷ ${d} = ${qq}`);
  if (end) await S.say(end);
}

// 分東西：tot 個，每份 per（pack）或平分給 n 份（share），可以有剩下的
export async function animDeal(S, kit, tot, { per = null, parts = null, labels = [], unit = '個', box = '份' } = {}) {
  const pool = S.box('wrap');
  const items = S.put(pool, kit, tot);
  const row = S.html('', 'grps');
  if (per) {
    const k = Math.floor(tot / per);
    await S.say(`每 ${per} ${unit}放一${box}：`, 100);
    for (let i = 0; i < k; i++) {
      const b = S.node('div', 'grp', null, row);
      await S.move(items.slice(i * per, i * per + per), b, 380);
      S.node('span', 'num', String(i + 1), b);
    }
    return { groups: k, left: items.slice(k * per), row, pool };
  }
  const n = parts;
  const bags = Array.from({ length: n }, (_, i) => {
    const b = S.node('div', 'grp', null, row);
    if (labels[i]) S.node('span', 'glabel', labels[i], b);
    return b;
  });
  const k = Math.floor(tot / n);
  await S.say(`輪流一${box}放 1 ${unit}，放到不夠分為止：`, 100);
  for (let r = 0; r < k; r++) {
    for (let i = 0; i < n; i++) await S.move([items[r * n + i]], bags[i], k * n > 24 ? 120 : 200);
  }
  return { groups: k, left: items.slice(k * n), row: bags, pool };
}

// 位值表：把數字一位一位放進去
export async function animPlace(S, n, { intro, end, hl = -1 } = {}) {
  const el = S.html(placeTable(n, { blank: true }));
  const cells = [...el.querySelectorAll('.pv-d')];
  const heads = [...el.querySelectorAll('b')];
  if (intro) await S.say(intro);
  const ds = String(n).padStart(4, ' ').split('');
  for (let i = 0; i < 4; i++) {
    if (ds[i] === ' ') continue;
    cells[i].textContent = ds[i];
    cells[i].classList.add('pop');
    sfx('tick', i);
    await S.wait(250);
  }
  if (hl >= 0) {
    cells[hl].classList.add('hl');
    heads[hl].classList.add('hl');
    const v = Number(ds[hl]) * 10 ** (3 - hl);
    await S.say(`${ds[hl]} 在${PLACES4[hl]}，代表 ${ds[hl]} 個${['千', '百', '十', '一'][hl]}，就是 ${v}。`);
  }
  if (end) await S.say(end);
  return el;
}

// 一樣長的數一位一位比：從最左邊比起，比較小（或大）的先淘汰
export async function animCompareRows(S, strs, { mode = 'max', names = [], places = [] } = {}) {
  const box = S.html('', 'cmprows');
  const rows = strs.map((s, i) => {
    const r = S.node('div', 'cmprow', null, box);
    if (names[i]) S.node('span', 'cmpname', names[i], r);
    const cells = s.split('').map((ch) => S.node('span', 'cmpd' + (ch === '.' ? ' dot' : ''), ch, r));
    return { r, cells, s, out: false };
  });
  const len = strs[0].length;
  let pi = 0;
  for (let k = 0; k < len; k++) {
    if (strs[0][k] === '.') continue;
    const live = rows.filter((x) => !x.out);
    if (live.length <= 1) break;
    live.forEach((x) => x.cells[k].classList.add('hl'));
    const ds = live.map((x) => Number(x.s[k]));
    const best = mode === 'max' ? Math.max(...ds) : Math.min(...ds);
    const pname = places[pi++] || '';
    if (ds.every((d) => d === best)) {
      await S.say(`${pname}都是 ${best}，一樣，再比下一位。`, 100);
    } else {
      await S.say(`比${pname}：${mode === 'max' ? '最大' : '最小'}的是 ${best}。`, 100);
      live.forEach((x, i) => { if (ds[i] !== best) { x.out = true; x.r.classList.add('out'); } });
      sfx('pop');
      await S.wait(300);
    }
    live.forEach((x) => x.cells[k].classList.remove('hl'));
  }
  const win = rows.find((x) => !x.out);
  win.r.classList.add('win');
  sfx('ding');
  await S.wait(300);
  return win.s;
}
