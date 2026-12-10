// 資優・一年級：每題再加兩種變化（B、C），和原本的 A 一起隨機出題
// 每一種變化有不同的情境或想法，數字也都是隨機的
import { numChoices, mixChoices, lab, nm, PUPS } from '../core.js';
import { animSteps } from '../shared2.js';
import { textChoices } from '../shared5.js';
import { sfx } from '../audio.js';
import { isoStack } from '../art2.js';
import {
  HL, SHP_NAME, shp, shapeRow, beadRow, triFan, fanTris, gridSq, pointsLine, circlePeople, matchRow,
  pathGrid, pyramid, queueRow, WEEK, heightBars, logicTable, addHL, clearHL,
} from './art.js';

const nums = (rng, ans, traps, unit, max = 999) => numChoices(rng, ans, traps, { min: 0, max, unit });
async function showThen(S, html, steps, end) {
  S.html(html, 'gfig');
  await S.wait(500);
  if (steps.length || end) await animSteps(S, steps, end);
}
const $$ = (root, sel) => [...root.querySelectorAll(sel)];
const SHAPES = ['circle', 'triangle', 'square', 'star', 'heart'];
const shapeLab = (k) => lab(SHP_NAME[k], `${shp(k, 30)}<span>${SHP_NAME[k]}</span>`);
const sum = (a) => a.reduce((x, y) => x + y, 0);

// ---------- 找規律 ----------
const patShape = [
  // B：前 N 個裡面有幾個某種形狀
  (rng) => {
    const pool = rng.shuffle([...SHAPES]);
    const unit = rng.pick([[pool[0], pool[1], pool[1]], [pool[0], pool[1], pool[2]], [pool[0], pool[0], pool[1], pool[2]]]);
    const p = unit.length, X = pool[1];
    const inU = unit.filter((k) => k === X).length;
    const N = rng.int(p * 3 + 1, 22);
    const full = Math.floor(N / p), rest = N % p;
    const ans = full * inU + unit.slice(0, rest).filter((k) => k === X).length;
    return {
      text: `路馬用貝殼排了一排圖案，排法有規律。照這樣排下去，從第 1 個數到第 ${N} 個，一共有幾個${SHP_NAME[X]}？`,
      visual: shapeRow(Array.from({ length: p * 2 }, (_, i) => unit[i % p])),
      choices: nums(rng, ans, [full * inU + inU, ans - 1, N - ans, full], ' 個'),
      answer: String(ans),
      hints: [`先找出每幾個圖案一組，一組裡有幾個${SHP_NAME[X]}。`, `${p} 個一組，${N} 個裡有 ${full} 組完整的，還多 ${rest} 個。`],
      explain: `每組有 ${inU} 個${SHP_NAME[X]}，${full} 組有 ${full * inU} 個；多出來的 ${rest} 個裡有 ${ans - full * inU} 個。一共 ${ans} 個。`,
      async anim(S) {
        await S.say(`排到第 ${N} 個，把${SHP_NAME[X]}一個一個數出來：`);
        const fig = S.html(shapeRow(Array.from({ length: N }, (_, i) => unit[i % p]), { q: false, size: 26 }), 'gfig');
        const sh = $$(fig, '.sh');
        let k = 0;
        for (let i = 0; i < N; i++) {
          if (unit[i % p] === X) { k++; sh[i].classList.add('lit'); S.cap.textContent = `第 ${k} 個${SHP_NAME[X]}`; sfx('tick', k); await S.wait(420); }
        }
        await S.say(`一共 ${ans} 個${SHP_NAME[X]}。`);
      },
    };
  },
  // C：第 k 個星星排在第幾個
  (rng) => {
    const pool = rng.shuffle([...SHAPES]);
    const unit = rng.pick([[pool[0], pool[1], pool[2]], [pool[0], pool[1]], [pool[0], pool[1], pool[2], pool[3]]]);
    const p = unit.length, pos = rng.int(0, p - 1), X = unit[pos];
    const k = rng.int(3, 6);
    const ans = p * (k - 1) + pos + 1;
    return {
      text: `天天把圖案貼紙照規律一直貼下去。請問第 ${k} 個${SHP_NAME[X]}，是整排的第幾個圖案？`,
      visual: shapeRow(Array.from({ length: p * 2 }, (_, i) => unit[i % p])),
      choices: nums(rng, ans, [p * k, ans + 1, ans - 1, k + p], ''),
      answer: String(ans),
      hints: [`每 ${p} 個一組，每一組都有 1 個${SHP_NAME[X]}。`, `${SHP_NAME[X]}在每一組的第 ${pos + 1} 個。前面先有 ${k - 1} 組完整的。`],
      explain: `前面 ${k - 1} 組共 ${p * (k - 1)} 個，第 ${k} 個${SHP_NAME[X]}在下一組的第 ${pos + 1} 個：${p * (k - 1)} + ${pos + 1} = ${ans}。`,
      async anim(S) {
        await S.say(`每組 ${p} 個，數到第 ${k} 個${SHP_NAME[X]}：`);
        const fig = S.html(shapeRow(Array.from({ length: ans }, (_, i) => unit[i % p]), { q: false, size: 26 }), 'gfig');
        const sh = $$(fig, '.sh');
        let c = 0;
        for (let i = 0; i < ans; i++) if (unit[i % p] === X) { c++; sh[i].classList.add('lit'); S.cap.textContent = `第 ${c} 個${SHP_NAME[X]}：第 ${i + 1} 個圖案`; sfx('tick', c); await S.wait(600); }
        await S.say(`第 ${k} 個${SHP_NAME[X]}是第 ${ans} 個圖案。`);
      },
    };
  },
];

const patGrow = [
  // B：每次變 2 倍
  (rng) => {
    const a = rng.int(1, 3);
    const seq = [a, 2 * a, 4 * a, 8 * a], ans = 16 * a;
    return {
      text: `咕咕雞的蛋糕食譜很奇怪：第 1 天放 ${a} 匙糖，以後每天放的糖都是前一天的 2 倍。前 4 天放的是 ${seq.join('、')} 匙。第 5 天要放幾匙糖？`,
      visual: `<div class="big-num sm">${seq.join(', ')}, ？</div>`,
      choices: nums(rng, ans, [12 * a, 8 * a + 4, 10 * a, ans + a], ' 匙'),
      answer: String(ans),
      hints: ['「2 倍」就是一樣的數再加一次。', `第 4 天是 ${8 * a}，第 5 天是 ${8 * a} + ${8 * a}。`],
      explain: `每天都是前一天的 2 倍：${8 * a} + ${8 * a} = ${ans} 匙。`,
      anim: (S) => animSteps(S, [
        ...seq.slice(1).map((v, i) => ({ say: i ? '' : '每一天都是前一天加自己：', eq: `${seq[i]} + ${seq[i]} = ${v}` })),
        { say: '第 5 天：', eq: `${8 * a} + ${8 * a} = ${ans}` },
      ], `第 5 天放 ${ans} 匙。`),
    };
  },
  // C：兩種差輪流
  (rng) => {
    let x, y;
    do { x = rng.int(1, 5); y = rng.int(2, 9); } while (x === y);
    const a = rng.int(1, 9);
    const seq = [a, a + x, a + x + y, a + 2 * x + y, a + 2 * x + 2 * y];
    const ans = seq[4] + x;
    return {
      text: `阿奇在樓梯上跳，他踩到的階梯號碼是：${seq.join('、')}、？。他跳的方法有規律。下一步他會踩到第幾階？`,
      visual: `<div class="big-num sm">${seq.join(', ')}, ？</div>`,
      choices: nums(rng, ans, [seq[4] + y, ans + 1, seq[4] + x + y, ans - 1], ' 階'),
      answer: String(ans),
      hints: ['寫出每兩個數相差多少。', `相差是 +${x}、+${y}、+${x}、+${y}……兩種輪流。`],
      explain: `差是 +${x}、+${y} 輪流，下一個是 +${x}：${seq[4]} + ${x} = ${ans}。`,
      anim: (S) => animSteps(S, [
        { say: '把差寫出來：', eq: seq.slice(1).map((v, i) => `+${v - seq[i]}`).join('，') },
        { say: '兩種差輪流出現，下一個是：', eq: `+${x}` },
        { say: '所以：', eq: `${seq[4]} + ${x} = ${ans}` },
      ], `下一步踩到第 ${ans} 階。`),
    };
  },
];

const patTwo = [
  // B：一隊減、一隊加
  (rng) => {
    const S0 = rng.pick([20, 30, 40]), d = rng.int(2, 5), s1 = rng.int(1, 5);
    const A = [0, 1, 2, 3].map((i) => S0 - i * d), B = [0, 1, 2, 3].map((i) => s1 + i);
    const seq = [A[0], B[0], A[1], B[1], A[2], B[2]];
    const right = `${A[3]}、${B[3]}`;
    return {
      text: `灰灰在回收站的箱子上寫了一串數：${seq.join('、')}、？、？。這串數是兩個規律輪流排的。接下來的兩個數是什麼？`,
      visual: `<div class="big-num sm">${seq.join(', ')}, ？, ？</div>`,
      ...textChoices(rng, right, [`${B[3]}、${A[3]}`, `${A[3] + d}、${B[3]}`, `${A[3]}、${B[2]}`, `${A[2] - 1}、${B[3]}`]),
      hints: ['把第 1、3、5 個數放一隊，第 2、4、6 個數放另一隊。', `一隊是 ${A.slice(0, 3).join('、')}（每次少 ${d}），另一隊是 ${B.slice(0, 3).join('、')}。`],
      explain: `單數位置每次少 ${d}：${A.join('、')}；雙數位置每次多 1：${B.join('、')}。接下來是 ${right}。`,
      anim: (S) => animSteps(S, [
        { say: '第一隊：', eq: `<span class="c1">${A.join('、')}</span>（每次 −${d}）` },
        { say: '第二隊：', eq: `<span class="c2">${B.join('、')}</span>（每次 +1）` },
        { say: '輪流排回去：', eq: `${seq.join('、')}、<b>${right}</b>` },
      ], `接下來是 ${right}。`),
    };
  },
  // C：1, 2, 2, 3, 3, 3 ……
  (rng) => {
    const N = rng.int(8, 21);
    let k = 1;
    while ((k * (k + 1)) / 2 < N) k++;
    const list = [];
    for (let i = 1; list.length < 10; i++) for (let j = 0; j < i && list.length < 10; j++) list.push(i);
    return {
      text: `萊德寫了一串數：1、2、2、3、3、3、4、4、4、4……每個數寫的次數和它自己一樣多。照這樣寫下去，第 ${N} 個數是多少？`,
      visual: `<div class="big-num sm">${list.join(', ')}, …</div>`,
      choices: nums(rng, k, [k + 1, k - 1, N - k, Math.ceil(N / 2)], ''),
      answer: String(k),
      hints: ['數一數：寫完 1 用了 1 個，寫完 2 一共用了 3 個，寫完 3 一共用了幾個？', '寫完每個數時的位置是 1、3、6、10、15、21……'],
      explain: `寫完 ${k - 1} 時是第 ${((k - 1) * k) / 2} 個，寫完 ${k} 時是第 ${(k * (k + 1)) / 2} 個。第 ${N} 個在這中間，所以是 ${k}。`,
      anim: (S) => animSteps(S, [
        ...Array.from({ length: k }, (_, i) => ({ say: i ? '' : '寫完每個數時，一共寫到第幾個：', eq: `寫完 ${i + 1}：第 ${((i + 1) * (i + 2)) / 2} 個` })),
        { say: `第 ${N} 個落在：`, eq: `第 ${((k - 1) * k) / 2 + 1} ~ ${(k * (k + 1)) / 2} 個都是 ${k}` },
      ], `第 ${N} 個數是 ${k}。`),
    };
  },
];

const COL = { 紅: '#ef5350', 藍: '#42a5f5', 黃: '#fdd835', 綠: '#66bb6a' };
const patBeads = [
  // B：三種顏色，第 N 顆是什麼顏色
  (rng) => {
    const names = rng.sample(Object.keys(COL), 3);
    const unit = rng.pick([[0, 1, 2], [0, 0, 1, 2], [0, 1, 1, 2]]).map((i) => names[i]);
    const p = unit.length, N = rng.int(p * 3, 25);
    const ans = unit[(N - 1) % p];
    return {
      text: `毛毛幫消防車掛彩色燈泡，顏色照規律一直重複。他一共掛了很多顆。第 ${N} 顆燈泡是什麼顏色？`,
      visual: beadRow(Array.from({ length: p * 2 }, (_, i) => COL[unit[i % p]]), { q: true }),
      ...textChoices(rng, `${ans}色`, [...names.map((c) => `${c}色`), `${Object.keys(COL).find((c) => !names.includes(c))}色`]),
      hints: [`每 ${p} 顆一組，看看規律。`, `把 ${p} 個一組一直數：${Array.from({ length: Math.ceil(N / p) }, (_, i) => p * (i + 1)).join('、')}……`],
      explain: `每 ${p} 顆一組，第 ${N} 顆是一組裡的第 ${((N - 1) % p) + 1} 顆，是${ans}色。`,
      async anim(S) {
        await S.say(`${p} 顆一組，一組一組數：`);
        const fig = S.html(beadRow(Array.from({ length: N }, (_, i) => COL[unit[i % p]])), 'gfig');
        const bd = $$(fig, '.bead');
        bd.forEach((e) => e.classList.add('dim'));
        for (let g = 0; g * p < N; g++) { bd.slice(g * p, g * p + p).forEach((e) => e.classList.remove('dim')); sfx('tick'); await S.wait(450); }
        bd[N - 1].innerHTML = '<b>★</b>';
        await S.say(`第 ${N} 顆是${ans}色。`);
      },
    };
  },
  // C：串到第 k 顆藍珠子時，一共串了幾顆
  (rng) => {
    const r = rng.int(1, 3), b = rng.int(1, 2), p = r + b, k = rng.int(3, 7);
    const full = Math.floor((k - 1) / b), within = ((k - 1) % b) + 1;
    const ans = full * p + r + within;
    const unitC = [...Array(r).fill(COL.紅), ...Array(b).fill(COL.藍)];
    return {
      text: `天天照「${r} 顆紅、${b} 顆藍」的順序串珠子，一直重複。當她串上第 ${k} 顆藍珠子時，這條鍊子上一共有幾顆珠子？`,
      visual: beadRow(Array.from({ length: p * 2 }, (_, i) => unitC[i % p]), { q: true }),
      choices: nums(rng, ans, [k * p, ans + r, ans - 1, k + r], ' 顆'),
      answer: String(ans),
      hints: [`每 ${p} 顆一組，每組有 ${b} 顆藍。`, `第 ${k} 顆藍出現之前，先有 ${full} 組完整的。`],
      explain: `${full} 組完整的有 ${full * p} 顆，再串 ${r} 顆紅和 ${within} 顆藍：${full * p} + ${r} + ${within} = ${ans} 顆。`,
      async anim(S) {
        await S.say('一顆一顆串，數藍珠子：');
        const fig = S.html(beadRow(Array.from({ length: ans }, (_, i) => unitC[i % p])), 'gfig');
        const bd = $$(fig, '.bead');
        bd.forEach((e) => e.classList.add('dim'));
        let c = 0;
        for (let i = 0; i < ans; i++) {
          bd[i].classList.remove('dim');
          if (unitC[i % p] === COL.藍) { c++; bd[i].innerHTML = `<b>${c}</b>`; sfx('tick', c); await S.wait(420); } else await S.wait(150);
        }
        await S.say(`第 ${k} 顆藍珠子串上去時，一共 ${ans} 顆。`);
      },
    };
  },
];

const patPyr = [
  // B：知道最上面，找最下面中間
  (rng) => {
    const a = rng.int(1, 6), b = rng.int(1, 6), c = rng.int(1, 6);
    const top = a + 2 * b + c;
    return {
      text: `小礫的數字金字塔：每一塊積木上的數，都等於下面兩塊加起來。最上面是 ${top}，最下面左邊是 ${a}、右邊是 ${c}。最下面中間那一塊是多少？`,
      visual: pyramid([[top], [null, null], [a, null, c]]),
      choices: nums(rng, b, [top - a - c, b + 1, b * 2, Math.max(1, b - 1)], '', 99),
      answer: String(b),
      hints: ['最下面中間那一塊，往上會被加到兩次！', `最上面 = ${a} + 中間 + 中間 + ${c}。`],
      explain: `${top} = ${a} + □ + □ + ${c}，兩個 □ 合起來是 ${top} − ${a} − ${c} = ${2 * b}，所以 □ = ${b}。`,
      anim: (S) => showThen(S, pyramid([[top], [`${a}+□`, `□+${c}`], [a, '□', c]]), [
        { say: '中間那塊往上加了兩次：', eq: `${a} + □ + □ + ${c} = ${top}` },
        { say: '兩個 □ 合起來：', eq: `${top} − ${a} − ${c} = ${2 * b}` },
        { say: '一個 □：', eq: `${b} + ${b} = ${2 * b}，□ = ${b}` },
      ], `中間是 ${b}。`),
    };
  },
  // C：最下面 4 塊
  (rng) => {
    const d = [rng.int(1, 4), rng.int(1, 4), rng.int(1, 4), rng.int(1, 4)];
    const m = [d[0] + d[1], d[1] + d[2], d[2] + d[3]], t = [m[0] + m[1], m[1] + m[2]], top = t[0] + t[1];
    return {
      text: `小礫蓋了一座更高的數字金字塔，最下面有 4 塊。每一塊積木上的數，都等於下面兩塊加起來。最上面那一塊是多少？`,
      visual: pyramid([[null], [null, null], [null, null, null], d]),
      choices: nums(rng, top, [sum(d), sum(m), top + 2, top - 2], ''),
      answer: String(top),
      hints: ['一層一層往上算，不要跳過。', `第三層是 ${m.join('、')}。`],
      explain: `第三層 ${m.join('、')}，第二層 ${t.join('、')}，最上面 ${t[0]} + ${t[1]} = ${top}。`,
      async anim(S) {
        const fig = S.html(pyramid([[null], [null, null], [null, null, null], d]), 'gfig');
        const put = async (r, i, v) => { const e = fig.querySelector(`.pc[data-r="${r}"][data-i="${i}"]`); e.textContent = v; e.classList.add('lit'); sfx('ding'); await S.wait(450); };
        await S.say('從下面一層一層往上加：');
        for (let i = 0; i < 3; i++) await put(2, i, m[i]);
        await S.say('再往上：');
        for (let i = 0; i < 2; i++) await put(1, i, t[i]);
        await put(0, 0, top);
        await S.say(`最上面是 ${top}。`);
      },
    };
  },
];

const wk = (d) => `星期${WEEK[((d % 7) + 7) % 7]}`;
const patWeek = [
  // B：幾天前
  (rng) => {
    const st = rng.int(0, 6), n = rng.int(8, 16), ans = (((st - n) % 7) + 7) % 7;
    return {
      text: `今天是${wk(st)}。萊德說：「我們 ${n} 天前去海邊救了一隻小海龜。」救小海龜那天是星期幾？`,
      visual: '',
      ...textChoices(rng, wk(ans), [wk(ans + 1), wk(ans - 1), wk(st), wk(ans + 2)]),
      hints: ['往前 7 天，還是同一個星期幾。', `往前 7 天是${wk(st)}，再往前數 ${n - 7} 天。`],
      explain: `${n} 天前 = 先往前 7 天（還是${wk(st)}），再往前 ${n - 7} 天，是${wk(ans)}。`,
      anim: (S) => animSteps(S, [
        { say: '往前 7 天，星期幾不會變：', eq: `7 天前：${wk(st)}` },
        { say: `再往前 ${n - 7} 天：`, eq: Array.from({ length: n - 6 }, (_, i) => wk(st - i)).join(' → ') },
      ], `那天是${wk(ans)}。`),
    };
  },
  // C：這個月 1 號是星期幾，D 號呢
  (rng) => {
    const st = rng.int(0, 6), D = rng.int(9, 29), ans = (st + D - 1) % 7;
    const same = [1, 8, 15, 22, 29].filter((x) => x <= D);
    return {
      text: `古威市長看月曆：這個月 1 號是${wk(st)}。冒險灣的運動會在這個月 ${D} 號。運動會那天是星期幾？`,
      visual: '',
      ...textChoices(rng, wk(ans), [wk(ans + 1), wk(ans - 1), wk(ans + 2), wk(ans - 2)]),
      hints: ['1 號、8 號、15 號、22 號、29 號，都是同一個星期幾。', `${same[same.length - 1]} 號是${wk(st)}，再往後數。`],
      explain: `${same.join('、')} 號都是${wk(st)}，${same[same.length - 1]} 號再過 ${D - same[same.length - 1]} 天就是 ${D} 號，是${wk(ans)}。`,
      anim: (S) => animSteps(S, [
        { say: '每過 7 天就是同一個星期幾：', eq: `${same.join('、')} 號：${wk(st)}` },
        { say: `從 ${same[same.length - 1]} 號往後數到 ${D} 號：`, eq: Array.from({ length: D - same[same.length - 1] + 1 }, (_, i) => `${same[same.length - 1] + i}號${WEEK[(st + i) % 7]}`).join('、') },
      ], `${D} 號是${wk(ans)}。`),
    };
  },
];

// ---------- 邏輯推理 ----------
const logQueue = [
  // B：兩排一樣多
  (rng) => {
    const p = rng.pick(PUPS), a = rng.int(1, 5), b = rng.int(1, 5), row = a + b + 1;
    return {
      text: `狗狗們排成 2 排拍照，兩排的狗狗一樣多。${nm(p)}站在第一排，${nm(p)}的左邊有 ${a} 隻、右邊有 ${b} 隻。拍照的狗狗一共有幾隻？`,
      visual: '',
      choices: nums(rng, 2 * row, [row, 2 * (a + b), a + b + 1 + a + b, 2 * row + 2], ' 隻'),
      answer: String(2 * row),
      hints: [`先算第一排有幾隻，別忘了${nm(p)}自己。`, `一排有 ${row} 隻，有 2 排。`],
      explain: `一排：${a} + 1 + ${b} = ${row} 隻，兩排：${row} + ${row} = ${2 * row} 隻。`,
      anim: (S) => showThen(S, queueRow(row, a) + queueRow(row, -1), [
        { say: '一排有：', eq: `${a} + 1 + ${b} = ${row}` },
        { say: '兩排一樣多：', eq: `${row} + ${row} = ${2 * row}` },
      ], `一共 ${2 * row} 隻。`),
    };
  },
  // C：兩隻中間有幾隻
  (rng) => {
    const [p, q] = rng.sample(PUPS, 2);
    const x = rng.int(2, 6), y = x + rng.int(3, 8), n = y + rng.int(1, 4);
    return {
      text: `${n} 隻狗狗排成一排。從前面數，${nm(p)}是第 ${x} 隻，${nm(q)}是第 ${y} 隻。${nm(p)}和${nm(q)}中間有幾隻狗狗？`,
      visual: '',
      choices: nums(rng, y - x - 1, [y - x, y - x + 1, n - y, y - x - 2], ' 隻'),
      answer: String(y - x - 1),
      hints: ['畫一排圈圈，把兩隻狗狗圈起來，數中間的。', `第 ${x} 和第 ${y} 不算，中間是第 ${x + 1} 到第 ${y - 1} 隻。`],
      explain: `中間是第 ${x + 1} 到第 ${y - 1} 隻：${y} − ${x} − 1 = ${y - x - 1} 隻。`,
      async anim(S) {
        const fig = S.html(queueRow(n, x - 1), 'gfig');
        const qp = $$(fig, '.qp');
        qp[y - 1].classList.add('me');
        await S.say('中間的一隻一隻數：');
        for (let i = x; i < y - 1; i++) { qp[i].style.background = '#66bb6a'; qp[i].innerHTML = ''; sfx('tick'); S.cap.textContent = `${i - x + 1}`; await S.wait(450); }
        await animSteps(S, [{ say: '用算的：', eq: `${y} − ${x} − 1 = ${y - x - 1}` }], `中間有 ${y - x - 1} 隻。`);
      },
    };
  },
];

// 四隻排順序（ps[0] 排第一）
function orderQ(rng, { word, more, less, firstQ, lastQ, secondQ, story, bar }) {
  const ps = rng.sample(PUPS, 4);
  const [h0, h1, h2, h3] = ps;
  const ask = rng.pick(['first', 'last', 'second']);
  const clues = rng.shuffle([`${nm(h1)}比${nm(h2)}${more}`, `${nm(h0)}比${nm(h1)}${more}`, `${nm(h3)}比${nm(h2)}${less}`]);
  const right = nm(ask === 'first' ? h0 : ask === 'last' ? h3 : h1);
  const q = ask === 'first' ? firstQ : ask === 'last' ? lastQ : secondQ;
  return {
    text: `${story}${clues.join('，')}。${q}`,
    visual: '',
    ...textChoices(rng, right, ps.map(nm)),
    hints: [`把每一句話排成一排：${word}的放左邊。`, `先排 ${nm(h1)} 和 ${nm(h2)}，再把另外兩隻放到前面或後面。`],
    explain: `排起來是：${ps.map(nm).join(' → ')}，答案是${right}。`,
    async anim(S) {
      await animSteps(S, [
        { say: `${nm(h1)}比${nm(h2)}${more}：`, eq: `${nm(h1)} → ${nm(h2)}` },
        { say: `${nm(h0)}比${nm(h1)}${more}，放最前面：`, eq: `${nm(h0)} → ${nm(h1)} → ${nm(h2)}` },
        { say: `${nm(h3)}比${nm(h2)}${less}，放最後面：`, eq: ps.map(nm).join(' → ') },
      ]);
      S.html(heightBars(ps.map((p, i) => ({ name: nm(p), h: bar ? 4 - i : 4 - i }))), 'gfig');
      await S.say(`答案是${right}。`);
    },
  };
}
const logTall = [
  (rng) => orderQ(rng, { word: '先到', more: '早到', less: '晚到', story: '四隻狗狗賽跑到海邊：', firstQ: '誰是第一名？', lastQ: '誰最後一個到？', secondQ: '誰是第二名？' }),
  (rng) => orderQ(rng, { word: '重', more: '重', less: '輕', story: '四隻狗狗站上體重計：', firstQ: '誰最重？', lastQ: '誰最輕？', secondQ: '誰是第二重？' }),
];

function whoQ(rng, { items, story, verb, not }) {
  const ps = rng.sample(PUPS, 3);
  const it = rng.shuffle([...items]);
  const ask = rng.int(0, 2);
  const right = nm(ps[ask]);
  return {
    text: `${story}已知：${nm(ps[0])}${not}${it[1]}，也${not}${it[2]}；${nm(ps[1])}${not}${it[2]}。請問誰${verb}${it[ask]}？`,
    visual: logicTable(ps.map(nm), it),
    ...textChoices(rng, right, [...ps.map(nm), '猜不出來']),
    hints: [`先看${nm(ps[0])}：兩個都不是，那只剩哪一個？`, `${nm(ps[0])}是${it[0]}；${nm(ps[1])}又${not}${it[2]}，所以……`],
    explain: `${nm(ps[0])}只剩${it[0]}；${nm(ps[1])}${not}${it[2]}，是${it[1]}；${nm(ps[2])}是${it[2]}。所以${verb}${it[ask]}的是${right}。`,
    async anim(S) {
      const fig = S.html(logicTable(ps.map(nm), it), 'gfig');
      const cell = (r, c) => fig.querySelector(`td[data-r="${r}"][data-c="${c}"]`);
      const mark = async (r, c, ok) => { const e = cell(r, c); e.textContent = ok ? '○' : '✗'; e.className = ok ? 'ok' : 'no'; sfx(ok ? 'ding' : 'tick'); await S.wait(450); };
      await S.say(`${nm(ps[0])}${not}${it[1]}，也${not}${it[2]}：`);
      await mark(0, 1, false); await mark(0, 2, false); await mark(0, 0, true);
      await mark(1, 0, false); await mark(2, 0, false);
      await S.say(`${nm(ps[1])}${not}${it[2]}，只剩${it[1]}：`);
      await mark(1, 2, false); await mark(1, 1, true); await mark(2, 1, false);
      await mark(2, 2, true);
      await S.say(`${verb}${it[ask]}的是${right}。`);
    },
  };
}
const logWho = [
  (rng) => whoQ(rng, { items: ['紅色', '藍色', '綠色'], story: '三隻狗狗各穿一件背心，顏色是紅色、藍色、綠色，每隻都不一樣。', verb: '穿', not: '沒有穿' }),
  (rng) => whoQ(rng, { items: ['一樓', '二樓', '三樓'], story: '三隻狗狗住在同一棟三層樓的房子，每層住一隻。', verb: '住', not: '沒有住' }),
];

const logGuess = [
  // B：十位是個位的 2 倍
  (rng) => {
    const o = rng.int(1, 4), t = 2 * o, ans = 10 * t + o;
    return {
      text: `天天出了一個謎題：「我是一個二位數，十位數字是個位數字的 2 倍，兩個數字加起來是 ${t + o}。」這個數是多少？`,
      visual: '',
      choices: nums(rng, ans, [10 * o + t, ans + 10, ans - 1, 10 * (t + o)], '', 99),
      answer: String(ans),
      hints: ['十位是個位的 2 倍，可能是 21、42、63、84。', `哪一個的兩個數字加起來是 ${t + o}？`],
      explain: `十位是個位的 2 倍：21、42、63、84。數字加起來是 ${t + o} 的是 ${ans}。`,
      anim: (S) => animSteps(S, [
        { say: '十位是個位的 2 倍的二位數：', eq: '21、42、63、84' },
        { say: `兩個數字加起來是 ${t + o}：`, eq: `${t} + ${o} = ${t + o}` },
      ], `這個數是 ${ans}。`),
    };
  },
  // C：在某兩個整十中間
  (rng) => {
    const t = rng.int(2, 7), d = rng.int(1, 9 - t), o = t + d, ans = 10 * t + o;
    return {
      text: `阿奇的警車車牌號碼是一個二位數：它比 ${t}0 大、比 ${t + 1}0 小，而且個位數字比十位數字大 ${d}。這個號碼是多少？`,
      visual: '',
      choices: nums(rng, ans, [10 * o + t, ans - 1, 10 * t + d, ans + 1], '', 99),
      answer: String(ans),
      hints: [`比 ${t}0 大、比 ${t + 1}0 小，十位一定是 ${t}。`, `個位比 ${t} 大 ${d}。`],
      explain: `十位是 ${t}，個位是 ${t} + ${d} = ${o}，所以是 ${ans}。`,
      anim: (S) => animSteps(S, [
        { say: `在 ${t}0 和 ${t + 1}0 中間，十位是：`, eq: `${t}` },
        { say: `個位比十位大 ${d}：`, eq: `${t} + ${d} = ${o}` },
      ], `號碼是 ${ans}。`),
    };
  },
];

const gi = (k, n) => Array.from({ length: n }, () => `<span class="gi">${k}</span>`).join('');
const logScale = [
  // B：2 顆蘋果和幾顆星星一樣重
  (rng) => {
    const a = rng.int(2, 3), b = rng.int(2, 4), ans = a * b;
    return {
      text: `咕咕雞玩天平：1 根骨頭和 ${a} 顆蘋果一樣重，2 顆蘋果和 ${2 * b} 顆星星糖一樣重。1 根骨頭和幾顆星星糖一樣重？`,
      visual: `<div class="eqrows"><div>${gi('🦴', 1)} = ${gi('🍎', a)}</div><div>${gi('🍎', 2)} = ${gi('⭐', 2 * b)}</div></div>`,
      choices: nums(rng, ans, [2 * b, a * 2 * b, a + b, ans + 1], ' 顆'),
      answer: String(ans),
      hints: [`先想：1 顆蘋果和幾顆星星糖一樣重？`, `2 顆蘋果 = ${2 * b} 顆，1 顆蘋果 = ${b} 顆。`],
      explain: `1 顆蘋果 = ${b} 顆星星糖，1 根骨頭 = ${a} 顆蘋果 = ${Array(a).fill(b).join(' + ')} = ${ans} 顆。`,
      anim: (S) => animSteps(S, [
        { say: '2 顆蘋果分成一半：', eq: `${gi('🍎', 1)} = ${gi('⭐', b)}` },
        { say: `骨頭換成 ${a} 顆蘋果，每顆再換成星星糖：`, eq: `${Array(a).fill(b).join(' + ')} = ${ans}` },
      ], `1 根骨頭和 ${ans} 顆星星糖一樣重。`),
    };
  },
  // C：骨頭 = 蘋果 + 幾顆星星
  (rng) => {
    const b = rng.int(2, 5), c = rng.int(1, 4), ans = b + c;
    return {
      text: `天平上：1 根骨頭和「1 顆蘋果加 ${c} 顆星星糖」一樣重，1 顆蘋果和 ${b} 顆星星糖一樣重。1 根骨頭和幾顆星星糖一樣重？`,
      visual: `<div class="eqrows"><div>${gi('🦴', 1)} = ${gi('🍎', 1)}${gi('⭐', c)}</div><div>${gi('🍎', 1)} = ${gi('⭐', b)}</div></div>`,
      choices: nums(rng, ans, [b * c, b, c + 1, ans + 1], ' 顆'),
      answer: String(ans),
      hints: ['把第一行的蘋果，換成星星糖。', `蘋果換成 ${b} 顆星星糖，再加上原本的 ${c} 顆。`],
      explain: `1 根骨頭 = 1 顆蘋果 + ${c} 顆 = ${b} 顆 + ${c} 顆 = ${ans} 顆星星糖。`,
      anim: (S) => animSteps(S, [
        { say: '把蘋果換成星星糖：', eq: `${gi('🦴', 1)} = ${gi('⭐', b)} + ${gi('⭐', c)}` },
        { say: '數一數：', eq: `${b} + ${c} = ${ans}` },
      ], `1 根骨頭和 ${ans} 顆星星糖一樣重。`),
    };
  },
];

const logAge = [
  // B：幾年後兩人加起來
  (rng) => {
    const p = rng.pick(PUPS), x = rng.int(3, 8), y = x + rng.int(1, 5), n = rng.int(2, 6);
    const ans = x + y + 2 * n;
    return {
      text: `${nm(p)}今年 ${x} 歲，姊姊今年 ${y} 歲，兩個加起來 ${x + y} 歲。再過 ${n} 年，兩個人的年齡加起來是幾歲？`,
      visual: '',
      choices: nums(rng, ans, [x + y + n, x + y, ans + 1, x + y + 3 * n], ' 歲'),
      answer: String(ans),
      hints: ['過 1 年，兩個人加起來會多幾歲？', `每過 1 年，兩個人各大 1 歲，合起來多 2 歲。`],
      explain: `每年合起來多 2 歲，${n} 年多 ${2 * n} 歲：${x + y} + ${2 * n} = ${ans} 歲。`,
      anim: (S) => animSteps(S, [
        { say: `${n} 年後，${nm(p)}：`, eq: `${x} + ${n} = ${x + n}` },
        { say: '姊姊：', eq: `${y} + ${n} = ${y + n}` },
        { say: '加起來：', eq: `${x + n} + ${y + n} = ${ans}` },
      ], `兩人加起來 ${ans} 歲。`),
    };
  },
  // C：我幾歲時爸爸幾歲
  (rng) => {
    const x = rng.int(5, 8), F = x + rng.int(25, 35), z = x + rng.int(3, 10);
    const ans = F + (z - x);
    return {
      text: `萊德今年 ${x} 歲，萊德的爸爸今年 ${F} 歲。等萊德 ${z} 歲的時候，爸爸是幾歲？`,
      visual: '',
      choices: nums(rng, ans, [F + z, F, ans - 1, F - x + 1], ' 歲'),
      answer: String(ans),
      hints: [`萊德從 ${x} 歲到 ${z} 歲，過了幾年？`, `過了 ${z - x} 年，爸爸也大了 ${z - x} 歲。`],
      explain: `過了 ${z} − ${x} = ${z - x} 年，爸爸 ${F} + ${z - x} = ${ans} 歲。`,
      anim: (S) => animSteps(S, [
        { say: '萊德長大了幾歲？', eq: `${z} − ${x} = ${z - x}` },
        { say: '爸爸也大這麼多：', eq: `${F} + ${z - x} = ${ans}` },
      ], `爸爸是 ${ans} 歲。`),
    };
  },
];

// ---------- 圖形與空間 ----------
async function animTris(S, fan, groups) {
  const fig = S.html(fan.html, 'gfig');
  let cnt = 0;
  for (const [title, tris] of groups) {
    await S.say(title);
    for (const t of tris) {
      clearHL(fig);
      addHL(fig, `<polygon points="${t.join(' ')}" fill="${HL[cnt % HL.length]}" fill-opacity=".55" stroke="${HL[cnt % HL.length]}" stroke-width="4"/>`);
      cnt++;
      S.cap.textContent = `第 ${cnt} 個`;
      sfx('tick', cnt);
      await S.wait(600);
    }
  }
  clearHL(fig);
  return cnt;
}
const geoTri = [
  // B：線更多
  (rng) => {
    const k = rng.int(3, 4), fan = triFan(k), tris = fanTris(fan), T = tris.length;
    return {
      text: `萊德在一面三角形的旗子上，從最上面的尖角畫了 ${k} 條線到底邊。旗子上一共有幾個三角形？（大的、小的都要算）`,
      visual: fan.html,
      choices: nums(rng, T, [k + 1, T - (k + 1), T + 1, 2 * (k + 1)], ' 個'),
      answer: String(T),
      hints: ['只要數底邊上的「一段一段」就好：每選一段連續的底邊，就是一個三角形。', `底邊被分成 ${k + 1} 段：1 段的有 ${k + 1} 個、2 段的有 ${k} 個……`],
      explain: `${Array.from({ length: k + 1 }, (_, i) => k + 1 - i).join(' + ')} = ${T} 個。`,
      async anim(S) {
        const groups = Array.from({ length: k + 1 }, (_, w) => [`${w + 1} 塊拼成的：`, tris.filter((t) => Math.round(((t[2][0] - t[1][0]) * (k + 1)) / 252) === w + 1)]);
        await animTris(S, fan, groups);
        await S.say(`一共 ${T} 個三角形。`);
      },
    };
  },
  // C：再加一條橫線
  (rng) => {
    const k = rng.int(1, 2), fan = triFan(k, { cut: true });
    const big = fanTris(fan), top = fanTris({ A: fan.A, P: fan.Q }), T = big.length + top.length;
    return {
      text: `灰灰的三角形木板上，從頂點畫了 ${k} 條線，又橫著畫了 1 條線。圖裡一共有幾個三角形？（大的、小的都要算）`,
      visual: fan.html,
      choices: nums(rng, T, [big.length, T + 2, T - 1, (k + 1) * 3], ' 個'),
      answer: String(T),
      hints: ['橫線下面那一圈的形狀不是三角形！三角形都要用到最上面的尖角。', `只看橫線上面那一層，有 ${top.length} 個；整個大的一層，也有 ${big.length} 個。`],
      explain: `上面一層有 ${top.length} 個，連到底邊的大的也有 ${big.length} 個，一共 ${T} 個。`,
      async anim(S) {
        await animTris(S, fan, [['先數橫線上面那一層：', top], ['再數一直連到底邊的：', big]]);
        await S.say(`${top.length} 加 ${big.length}，一共 ${T} 個三角形。`);
      },
    };
  },
];

const geoSq = [
  // B：更大的方格
  (rng) => {
    const [r, c] = rng.pick([[2, 4], [3, 4], [2, 5]]);
    const by = (k) => (r - k + 1) * (c - k + 1);
    const ks = Array.from({ length: Math.min(r, c) }, (_, i) => i + 1);
    const ans = sum(ks.map(by));
    return {
      text: `古威市長的花園地磚鋪成 ${r} 行 ${c} 列的方格。地磚上一共可以找到幾個正方形？（大的、小的都要算）`,
      visual: gridSq(r, c, { u: 46 }),
      choices: nums(rng, ans, [r * c, ans - 1, ans + 2, r * c + 1], ' 個'),
      answer: String(ans),
      hints: ['依大小分開數：1 × 1、2 × 2、3 × 3……', `1 × 1 的有 ${by(1)} 個，2 × 2 的有 ${by(2)} 個。`],
      explain: `${ks.map((k) => `${k} × ${k} 的 ${by(k)} 個`).join('、')}，一共 ${ans} 個。`,
      async anim(S) {
        const fig = S.html(gridSq(r, c, { u: 46 }), 'gfig');
        const u = 46;
        let cnt = 0;
        for (const k of ks) {
          clearHL(fig);
          await S.say(`${k} × ${k} 的正方形：`);
          for (let i = 0; i + k <= r; i++) for (let j = 0; j + k <= c; j++) {
            if (k > 1) clearHL(fig);
            addHL(fig, `<rect x="${10 + j * u + 4}" y="${10 + i * u + 4}" width="${k * u - 8}" height="${k * u - 8}" fill="${HL[k]}" fill-opacity="${k === 1 ? 0.6 : 0.35}" stroke="${HL[k]}" stroke-width="5"/>`);
            cnt++;
            S.cap.textContent = `第 ${cnt} 個`;
            sfx('tick', cnt);
            await S.wait(k === 1 ? 300 : 600);
          }
        }
        clearHL(fig);
        await S.say(`一共 ${ans} 個正方形。`);
      },
    };
  },
  // C：一排格子裡數長方形
  (rng) => {
    const n = rng.int(3, 5), ans = (n * (n + 1)) / 2;
    return {
      text: `小礫做了一條長長的巧克力，上面有 ${n} 格排成一排。只能沿著格線切，可以切出幾種不一樣的長方形巧克力？（1 格、2 格連在一起……都算，整條也算）`,
      visual: gridSq(1, n, { u: 50 }),
      choices: nums(rng, ans, [n, 2 * n, ans - 1, ans + 1], ' 種'),
      answer: String(ans),
      hints: ['先數 1 格的有幾個，再數 2 格連在一起的有幾個……', `1 格的 ${n} 個、2 格的 ${n - 1} 個……`],
      explain: `${Array.from({ length: n }, (_, i) => n - i).join(' + ')} = ${ans} 種。`,
      async anim(S) {
        const fig = S.html(gridSq(1, n, { u: 50 }), 'gfig');
        let cnt = 0;
        for (let w = 1; w <= n; w++) {
          await S.say(`${w} 格連在一起的：`);
          for (let j = 0; j + w <= n; j++) {
            clearHL(fig);
            addHL(fig, `<rect x="${10 + j * 50 + 4}" y="14" width="${w * 50 - 8}" height="42" fill="${HL[w]}" fill-opacity=".5" stroke="${HL[w]}" stroke-width="5"/>`);
            cnt++;
            S.cap.textContent = `第 ${cnt} 個`;
            sfx('tick', cnt);
            await S.wait(550);
          }
        }
        clearHL(fig);
        await S.say(`一共 ${ans} 種。`);
      },
    };
  },
];

// 從一點畫出 n 條線，數角
function raysSVG(n) {
  const O = [40, 170];
  const angs = Array.from({ length: n }, (_, i) => (i * 80) / (n - 1));
  const end = (a) => [O[0] + 230 * Math.cos((a * Math.PI) / 180), O[1] - 230 * Math.sin((a * Math.PI) / 180)];
  let s = '<g class="hls"></g>';
  angs.forEach((a, i) => {
    const [x, y] = end(a);
    s += `<line x1="${O[0]}" y1="${O[1]}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#37474f" stroke-width="4" stroke-linecap="round"/><text x="${(x + 6).toFixed(1)}" y="${(y + 4).toFixed(1)}" font-size="16" font-weight="900" fill="#37474f">${'ABCDE'[i]}</text>`;
  });
  s += `<circle cx="${O[0]}" cy="${O[1]}" r="6" fill="#263238"/>`;
  return { html: `<svg class="gsvg" viewBox="0 0 300 190" width="270" aria-hidden="true">${s}</svg>`, O, angs };
}
const geoSeg = [
  // B：車票
  (rng) => {
    const n = rng.int(4, 6), pl = pointsLine(n), ans = (n * (n - 1)) / 2;
    return {
      text: `冒險灣的小火車沿著一條直直的鐵軌，一共有 ${n} 個車站。每兩個車站之間都要印一種車票（來回算同一種）。一共要印幾種車票？`,
      visual: pl.html,
      choices: nums(rng, ans, [n - 1, n * (n - 1), ans + 1, ans - 1], ' 種'),
      answer: String(ans),
      hints: ['從第 1 站出發，可以到幾個站？再看第 2 站還要新印幾種……', `第 1 站 ${n - 1} 種，第 2 站再 ${n - 2} 種……`],
      explain: `${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${ans} 種。`,
      async anim(S) {
        const fig = S.html(pl.html, 'gfig');
        let cnt = 0;
        for (let i = 0; i < n - 1; i++) {
          await S.say(`${'ABCDEF'[i]} 站和後面的車站：`);
          for (let j = i + 1; j < n; j++) {
            const x1 = pl.xs[i], x2 = pl.xs[j], h = 12 + (j - i) * 14;
            addHL(fig, `<path d="M${x1} 104Q${(x1 + x2) / 2} ${104 - h * 2} ${x2} 104" fill="none" stroke="${HL[i]}" stroke-width="3"/>`);
            cnt++;
            S.cap.textContent = `第 ${cnt} 種`;
            sfx('tick', cnt);
            await S.wait(500);
          }
        }
        await S.say(`一共 ${ans} 種車票。`);
      },
    };
  },
  // C：數角
  (rng) => {
    const n = rng.int(3, 5), R = raysSVG(n), ans = (n * (n - 1)) / 2;
    return {
      text: `天天從同一個點，畫出 ${n} 條直線（${'ABCDE'.slice(0, n).split('').join('、')}），像打開的扇子。圖裡一共有幾個角？（小的、大的都要算）`,
      visual: R.html,
      choices: nums(rng, ans, [n - 1, n, ans + 1, n * 2], ' 個'),
      answer: String(ans),
      hints: ['每兩條線就夾出一個角。', `從 A 線開始，和其他線可以夾出 ${n - 1} 個角；再從 B 線……`],
      explain: `${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${ans} 個角。`,
      async anim(S) {
        const fig = S.html(R.html, 'gfig');
        let cnt = 0;
        for (let i = 0; i < n - 1; i++) {
          await S.say(`從 ${'ABCDE'[i]} 線開始：`);
          for (let j = i + 1; j < n; j++) {
            clearHL(fig);
            const r = 50 + cnt * 8, a1 = (R.angs[i] * Math.PI) / 180, a2 = (R.angs[j] * Math.PI) / 180;
            const p = (a) => `${(R.O[0] + r * Math.cos(a)).toFixed(1)} ${(R.O[1] - r * Math.sin(a)).toFixed(1)}`;
            addHL(fig, `<path d="M${R.O[0]} ${R.O[1]}L${p(a1)}A${r} ${r} 0 0 0 ${p(a2)}Z" fill="${HL[cnt % HL.length]}" fill-opacity=".45" stroke="${HL[cnt % HL.length]}" stroke-width="3"/>`);
            cnt++;
            S.cap.textContent = `角 ${'ABCDE'[i]}${'ABCDE'[j]}，第 ${cnt} 個`;
            sfx('tick', cnt);
            await S.wait(650);
          }
        }
        clearHL(fig);
        await S.say(`一共 ${ans} 個角。`);
      },
    };
  },
];

function triSticks(k) {
  const u = 44, W = (k + 1) * (u / 2) + 30;
  let s = '', i = 0;
  const st = (x1, y1, x2, y2) => `<g class="stick" data-i="${i++}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#d7a86e" stroke-width="6" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="4" fill="#e53935"/></g>`;
  s += st(15, 55, 15 + u / 2, 17);
  for (let j = 0; j < k; j++) {
    const x = 15 + (j * u) / 2;
    if (j % 2 === 0) { s += st(x + u / 2, 17, x + u, 55); s += st(x, 55, x + u, 55); }
    else { s += st(x, 17, x + u, 17); s += st(x + u, 17, x + u / 2, 55); }
  }
  return `<svg class="gsvg matchrow" viewBox="0 0 ${W} 72" width="${Math.min(300, W * 1.3)}" aria-hidden="true">${s}</svg>`;
}
const geoMatch = [
  // B：三角形一排
  (rng) => {
    const k = rng.int(4, 9), ans = 2 * k + 1;
    return {
      text: `阿奇用火柴棒排三角形，一個正、一個倒，連成一排，相鄰的三角形共用一根。排 1 個要 3 根、排 2 個要 5 根。排 ${k} 個三角形要幾根火柴？`,
      visual: triSticks(2),
      choices: nums(rng, ans, [3 * k, 2 * k, ans + 2, 3 * k - 1], ' 根'),
      answer: String(ans),
      hints: ['從 1 個變 2 個，多了幾根？', '先放 1 根，之後每多一個三角形就加 2 根。'],
      explain: `1 + 2 × ${k} = ${ans} 根。`,
      async anim(S) {
        await S.say('先放 1 根，之後每個三角形加 2 根：');
        const fig = S.html(triSticks(k), 'gfig');
        const st = $$(fig, '.stick');
        st.forEach((e) => e.classList.add('dim'));
        st[0].classList.remove('dim'); await S.wait(400);
        for (let j = 0; j < k; j++) { st[1 + 2 * j].classList.remove('dim'); st[2 + 2 * j].classList.remove('dim'); sfx('tick'); S.cap.textContent = `${j + 1} 個三角形：${3 + 2 * j} 根`; await S.wait(550); }
        await animSteps(S, [{ say: '算算看：', eq: `1 + ${Array(k).fill(2).join(' + ')} = ${ans}` }], `要 ${ans} 根。`);
      },
    };
  },
  // C：倒過來：有 N 根火柴，可以排幾個正方形
  (rng) => {
    const k = rng.int(4, 9), N = 3 * k + 1;
    return {
      text: `阿奇有 ${N} 根火柴，要排成一排連在一起的正方形（相鄰的正方形共用一根），火柴剛好用完。他排了幾個正方形？`,
      visual: matchRow(2),
      choices: nums(rng, k, [Math.floor(N / 4), k + 1, k - 1, N - k], ' 個'),
      answer: String(k),
      hints: ['排 1 個 4 根、2 個 7 根、3 個 10 根……每多一個加幾根？', `先拿掉最左邊的 1 根，剩下的每 3 根是一個正方形。`],
      explain: `${N} − 1 = ${N - 1}，${N - 1} 根每 3 根一個正方形，是 ${k} 個。`,
      anim: (S) => showThen(S, matchRow(k), [
        { say: '先拿掉最左邊的 1 根：', eq: `${N} − 1 = ${N - 1}` },
        { say: '每 3 根是一個正方形，3 根 3 根數：', eq: Array.from({ length: k }, (_, i) => 3 * (i + 1)).join('、') },
      ], `排了 ${k} 個正方形。`),
    };
  },
];

const geoCube = [
  // B：兩排的樓梯
  (rng) => {
    const n = rng.int(3, 4);
    const row = Array.from({ length: n }, (_, i) => n - i);
    const H = [row, [...row]], one = sum(row), ans = 2 * one;
    return {
      text: '小礫用正方體積木蓋了一座兩排的樓梯，後面一排被前面擋住了一部分，但每一排都一樣。這座樓梯一共用了幾塊積木？',
      visual: isoStack(H, 26),
      choices: nums(rng, ans, [one, ans - 2, ans + 2, one + n], ' 塊'),
      answer: String(ans),
      hints: ['先數一排就好：最高的那一疊有幾塊？下一疊呢？', `一排是 ${row.join(' + ')}，有兩排一樣的。`],
      explain: `一排：${row.join(' + ')} = ${one} 塊，兩排：${one} + ${one} = ${ans} 塊。`,
      anim: (S) => showThen(S, isoStack(H, 26), [
        { say: '一排從高到低：', eq: `${row.join(' + ')} = ${one}` },
        { say: '兩排一樣：', eq: `${one} + ${one} = ${ans}` },
      ], `一共 ${ans} 塊。`),
    };
  },
  // C：隨機的 2 × 3 造型（後面高、前面低，所有積木頂面都看得到）
  (rng) => {
    const H = [[0, 0, 0], [0, 0, 0]];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const cap = Math.min(r ? H[r - 1][c] : 3, c ? H[r][c - 1] : 3);
      H[r][c] = rng.int(1, cap);
    }
    if (sum(H.flat()) < 7) return geoCube[1](rng);
    const ans = sum(H.flat());
    const layers = Math.max(...H.flat());
    const per = Array.from({ length: layers }, (_, z) => H.flat().filter((h) => h > z).length);
    return {
      text: '小礫在地上疊積木：每一疊都直直往上疊，看不見的地方也有積木撐著。這個造型一共用了幾塊積木？',
      visual: isoStack(H, 28),
      choices: nums(rng, ans, [ans - per[0], 6, ans + 1, ans - 1], ' 塊'),
      answer: String(ans),
      hints: ['一層一層數：最下面一層一共有幾塊？', `最下面一層有 ${per[0]} 塊，第二層有 ${per[1] || 0} 塊。`],
      explain: `${per.map((v, z) => `第 ${z + 1} 層 ${v} 塊`).join('，')}，一共 ${ans} 塊。`,
      anim: (S) => showThen(S, isoStack(H, 28), per.map((v, z) => ({ say: z ? `第 ${z + 1} 層：` : '從最下面一層開始：', eq: `第 ${z + 1} 層：${v} 塊` })).concat([{ say: '加起來：', eq: `${per.join(' + ')} = ${ans}` }]), `一共 ${ans} 塊。`),
    };
  },
];

const geoLog = [
  // B：爬樓梯
  (rng) => {
    const n = rng.int(3, 8), m = rng.int(2, 5), ans = (n - 1) * m;
    return {
      text: `毛毛要從 1 樓爬樓梯到 ${n} 樓去救一隻小貓，每爬一層樓要 ${m} 分鐘。他要爬幾分鐘？`,
      visual: '',
      choices: nums(rng, ans, [n * m, ans + m, n + m, ans - m], ' 分鐘'),
      answer: String(ans),
      hints: ['從 1 樓到 2 樓爬了幾層？到 3 樓呢？', `從 1 樓到 ${n} 樓，只要爬 ${n - 1} 層。`],
      explain: `爬 ${n} − 1 = ${n - 1} 層，${n - 1} × ${m} = ${ans} 分鐘。`,
      anim: (S) => animSteps(S, [
        { say: '一層一層數：', eq: Array.from({ length: n - 1 }, (_, i) => `${i + 1}樓→${i + 2}樓`).join('、') },
        { say: '一共爬了：', eq: `${n} − 1 = ${n - 1} 層` },
        { say: `每層 ${m} 分鐘：`, eq: `${n - 1} × ${m} = ${ans}` },
      ], `要爬 ${ans} 分鐘。`),
    };
  },
  // C：敲鐘
  (rng) => {
    const g = rng.int(2, 4), k = rng.int(3, 4), n = rng.int(5, 9), t = (k - 1) * g, ans = (n - 1) * g;
    return {
      text: `冒險灣的大鐘每次敲響，間隔都一樣長。敲 ${k} 下要 ${t} 秒（從第 1 下到最後 1 下）。敲 ${n} 下要幾秒？`,
      visual: '',
      choices: nums(rng, ans, [(t / k) * n === Math.floor((t / k) * n) ? (t / k) * n : ans + g, n * g, ans + g, t * 2], ' 秒'),
      answer: String(ans),
      hints: [`敲 ${k} 下，中間只有 ${k - 1} 個間隔。`, `一個間隔是 ${t} ÷ ${k - 1} = ${g} 秒。敲 ${n} 下有 ${n - 1} 個間隔。`],
      explain: `${k} 下有 ${k - 1} 個間隔，每個 ${g} 秒；${n} 下有 ${n - 1} 個間隔：${n - 1} × ${g} = ${ans} 秒。`,
      anim: (S) => animSteps(S, [
        { say: `敲 ${k} 下：`, eq: `${Array(k).fill('🔔').join(' ─ ')}　${k - 1} 個間隔` },
        { say: '一個間隔：', eq: `${Array(k - 1).fill(g).join(' + ')} = ${t}，每個 ${g} 秒` },
        { say: `敲 ${n} 下有 ${n - 1} 個間隔：`, eq: `${n - 1} × ${g} = ${ans}` },
      ], `要 ${ans} 秒。`),
    };
  },
];

// ---------- 有系統的數 ----------
const cntHand = [
  // B：球隊比賽
  (rng) => {
    const n = rng.int(4, 6), names = ['紅隊', '藍隊', '黃隊', '綠隊', '紫隊', '白隊'].slice(0, n);
    const cp = circlePeople(names), ans = (n * (n - 1)) / 2;
    return {
      text: `冒險灣舉辦足球賽，有 ${names.join('、')}。每兩隊都要比賽一場。一共要比幾場？`,
      visual: cp.html,
      choices: nums(rng, ans, [n * (n - 1), n, ans + 1, ans - 1], ' 場'),
      answer: String(ans),
      hints: [`${names[0]}要比幾場？${names[1]}還要和「沒比過的」比幾場？`, `${n - 1} + ${n - 2} + ……`],
      explain: `${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${ans} 場。`,
      async anim(S) {
        const fig = S.html(cp.html, 'gfig');
        let cnt = 0;
        for (let i = 0; i < n - 1; i++) {
          await S.say(`${names[i]}和還沒比過的隊：`);
          for (let j = i + 1; j < n; j++) {
            const [a, b] = [cp.pts[i], cp.pts[j]];
            addHL(fig, `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${HL[i]}" stroke-width="5" stroke-linecap="round"/>`);
            cnt++;
            S.cap.textContent = `第 ${cnt} 場`;
            sfx('tick', cnt);
            await S.wait(500);
          }
        }
        await S.say(`一共 ${ans} 場。`);
      },
    };
  },
  // C：互送卡片
  (rng) => {
    const n = rng.int(3, 5), who = rng.sample(['ryder', ...PUPS], n).map(nm), ans = n * (n - 1);
    return {
      text: `${who.join('、')}過新年，每一個都要送一張卡片給其他每一個。一共要寫幾張卡片？`,
      visual: '',
      choices: nums(rng, ans, [(n * (n - 1)) / 2, n * n, ans + 1, n], ' 張'),
      answer: String(ans),
      hints: ['這題和握手不一樣：A 送給 B、B 送給 A，是兩張卡片！', `每一個要寫 ${n - 1} 張，一共 ${n} 個。`],
      explain: `每一個寫 ${n - 1} 張，${n} 個：${Array(n).fill(n - 1).join(' + ')} = ${ans} 張。`,
      anim: (S) => animSteps(S, who.map((w) => ({ say: '', eq: `${w}寫給：${who.filter((x) => x !== w).join('、')}（${n - 1} 張）` })).concat([{ say: '加起來：', eq: `${Array(n).fill(n - 1).join(' + ')} = ${ans}` }]), `一共 ${ans} 張卡片。`),
    };
  },
];

const cntOutfit = [
  // B：冰淇淋
  (rng) => {
    const fl = ['草莓', '巧克力', '香草', '芒果'].slice(0, rng.int(2, 4)), cups = ['杯子', '甜筒', '餅乾碗'].slice(0, rng.int(2, 3));
    const ans = fl.length * cups.length;
    return {
      text: `冰淇淋店有 ${fl.length} 種口味（${fl.join('、')}），可以裝在 ${cups.length} 種容器裡（${cups.join('、')}）。選一種口味配一種容器，一共有幾種不同的冰淇淋？`,
      visual: '',
      choices: nums(rng, ans, [fl.length + cups.length, ans + 1, ans - 1, fl.length], ' 種'),
      answer: String(ans),
      hints: [`先選${fl[0]}，可以配幾種容器？`, `每一種口味都有 ${cups.length} 種，有 ${fl.length} 種口味。`],
      explain: `${Array(fl.length).fill(cups.length).join(' + ')} = ${ans} 種。`,
      anim: (S) => animSteps(S, fl.map((f) => ({ say: '', eq: cups.map((c) => `${f}${c}`).join('、') })).concat([{ say: '加起來：', eq: `${Array(fl.length).fill(cups.length).join(' + ')} = ${ans}` }]), `一共 ${ans} 種。`),
    };
  },
  // C：路線
  (rng) => {
    const a = rng.int(2, 4), b = rng.int(2, 4), ans = a * b;
    return {
      text: `阿奇從警察局到公園有 ${a} 條路可以走，從公園到學校有 ${b} 條路。阿奇從警察局經過公園到學校，一共有幾種走法？`,
      visual: '',
      choices: nums(rng, ans, [a + b, ans + 1, ans - 1, a * b * 2], ' 種'),
      answer: String(ans),
      hints: ['先選第 1 條路到公園，接下來有幾種走法？', `每一條到公園的路，後面都可以接 ${b} 條。`],
      explain: `${Array(a).fill(b).join(' + ')} = ${ans} 種。`,
      anim: (S) => animSteps(S, Array.from({ length: a }, (_, i) => ({ say: '', eq: Array.from({ length: b }, (_, j) => `路${i + 1}→路${'甲乙丙丁'[j]}`).join('、') })).concat([{ say: '加起來：', eq: `${Array(a).fill(b).join(' + ')} = ${ans}` }]), `一共 ${ans} 種走法。`),
    };
  },
];

const cntCards = [
  // B：4 張卡排二位數
  (rng) => {
    const ds = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4).sort((x, y) => x - y);
    const list = [];
    for (const t of ds) for (const o of ds) if (t !== o) list.push(10 * t + o);
    return {
      text: `路馬有 4 張數字卡：${ds.join('、')}。每次拿 2 張排成一個二位數（同一張卡不能用兩次）。一共可以排出幾個不同的二位數？`,
      visual: `<div class="cards">${ds.map((d) => `<span class="ncard">${d}</span>`).join('')}</div>`,
      choices: nums(rng, 12, [6, 16, 8, 10], ' 個'),
      answer: '12',
      hints: ['十位先放一張，個位還剩幾張可以選？', '十位有 4 種選法，每一種的個位都剩 3 張。'],
      explain: `每一張當十位，都可以配 3 張當個位：3 + 3 + 3 + 3 = 12 個。`,
      anim: (S) => animSteps(S, ds.map((t) => ({ say: '', eq: `十位 ${t}：${list.filter((x) => Math.floor(x / 10) === t).join('、')}` })).concat([{ say: '加起來：', eq: '3 + 3 + 3 + 3 = 12' }]), '一共 12 個。'),
    };
  },
  // C：3 張卡排三位數
  (rng) => {
    const zero = rng.chance(0.4);
    const ds = zero ? [0, ...rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 2).sort((x, y) => x - y)] : rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3).sort((x, y) => x - y);
    const list = [];
    for (const a of ds) for (const b of ds) for (const c of ds) if (a !== b && b !== c && a !== c && a !== 0) list.push(100 * a + 10 * b + c);
    const ans = list.length;
    return {
      text: `灰灰有 3 張數字卡：${ds.join('、')}，三張全部用上排成一個三位數${zero ? '（0 不能放在百位）' : ''}。一共可以排出幾個不同的三位數？`,
      visual: `<div class="cards">${ds.map((d) => `<span class="ncard">${d}</span>`).join('')}</div>`,
      choices: nums(rng, ans, [zero ? 6 : 3, 9, ans + 1, ans - 1], ' 個'),
      answer: String(ans),
      hints: ['先決定百位放哪一張，剩下兩張有幾種排法？', zero ? '百位不能是 0，只能放另外兩張。' : '百位有 3 種選法，剩下兩張可以前後換，有 2 種。'],
      explain: `有系統地列出來：${list.join('、')}，一共 ${ans} 個。`,
      anim: (S) => animSteps(S, ds.filter((a) => a !== 0).map((a) => ({ say: '', eq: `百位 ${a}：${list.filter((x) => Math.floor(x / 100) === a).join('、')}` })).concat([{ say: '數一數：', eq: `一共 ${ans} 個` }])),
    };
  },
];

const cntPages = [
  // B：寫了幾個「1」
  (rng) => {
    const N = rng.int(12, 25);
    let ans = 0;
    const where = [];
    for (let i = 1; i <= N; i++) { const c = String(i).split('').filter((d) => d === '1').length; if (c) { ans += c; where.push(i); } }
    return {
      text: `毛毛在白板上從 1 寫到 ${N}。他想知道：數字「1」一共寫了幾次？（11 裡面有兩個 1，要算 2 次）`,
      visual: '',
      choices: nums(rng, ans, [where.length, ans + 1, ans - 1, 10], ' 次'),
      answer: String(ans),
      hints: ['分開數：個位是 1 的有哪些？十位是 1 的有哪些？', '個位是 1：1、11、21……；十位是 1：10 到 19。'],
      explain: `有 1 的數：${where.join('、')}；其中 11 有兩個 1。一共 ${ans} 次。`,
      anim: (S) => animSteps(S, [
        { say: '個位是 1 的：', eq: Array.from({ length: N }, (_, i) => i + 1).filter((i) => i % 10 === 1).join('、') },
        { say: '十位是 1 的：', eq: Array.from({ length: N }, (_, i) => i + 1).filter((i) => i >= 10 && i <= 19).join('、') },
        { say: '11 兩邊都算到，所以是：', eq: `${Array.from({ length: N }, (_, i) => i + 1).filter((i) => i % 10 === 1).length} + ${Math.min(N, 19) - 9} = ${ans}` },
      ], `數字 1 寫了 ${ans} 次。`),
    };
  },
  // C：倒過來：用了幾個數字，書有幾頁
  (rng) => {
    const N = rng.int(12, 40), D = 9 + 2 * (N - 9);
    return {
      text: `小礫幫一本書寫頁碼，從第 1 頁開始寫，一共寫了 ${D} 個數字（例如 12 是 2 個數字）。這本書有幾頁？`,
      visual: '',
      choices: nums(rng, N, [D, Math.floor(D / 2), N + 1, N - 1], ' 頁'),
      answer: String(N),
      hints: ['1 到 9 頁用了 9 個數字。剩下的數字，每頁用幾個？', `剩下 ${D} − 9 = ${D - 9} 個數字，每頁 2 個。`],
      explain: `${D} − 9 = ${D - 9}，${D - 9} ÷ 2 = ${N - 9} 頁（第 10 頁開始），9 + ${N - 9} = ${N} 頁。`,
      anim: (S) => animSteps(S, [
        { say: '1 到 9 頁：', eq: '9 個數字' },
        { say: '剩下的數字：', eq: `${D} − 9 = ${D - 9}` },
        { say: '每頁 2 個，有幾頁？', eq: `${D - 9} 個 = ${N - 9} 個 2` },
        { say: '全部頁數：', eq: `9 + ${N - 9} = ${N}` },
      ], `這本書有 ${N} 頁。`),
    };
  },
];

function coinWays(M, coins) {
  const out = [];
  const go = (i, left, cur) => {
    if (i === coins.length - 1) { if (left % coins[i] === 0) out.push([...cur, left / coins[i]]); return; }
    for (let k = Math.floor(left / coins[i]); k >= 0; k--) go(i + 1, left - k * coins[i], [...cur, k]);
  };
  go(0, M, []);
  return out;
}
const coinDesc = (w, coins) => w.map((k, i) => (k ? `${coins[i]}元×${k}` : '')).filter(Boolean).join('＋');
const cntCoins = [
  // B：1、2、5 元
  (rng) => {
    const M = rng.int(5, 8), coins = [5, 2, 1], ways = coinWays(M, coins), ans = ways.length;
    return {
      text: `天天要買一枝 ${M} 元的鉛筆，她有很多 1 元、2 元和 5 元的硬幣。剛好付 ${M} 元，一共有幾種付法？`,
      visual: '',
      choices: nums(rng, ans, [ans + 1, ans - 1, ans + 2, 3], ' 種'),
      answer: String(ans),
      hints: ['先決定用不用 5 元，再看 2 元可以用幾個，剩下的用 1 元。', '一種一種寫下來，才不會漏掉或重複。'],
      explain: `${ways.map((w) => coinDesc(w, coins)).join('；')}。一共 ${ans} 種。`,
      anim: (S) => animSteps(S, ways.map((w, i) => ({ say: i ? '' : '從大的硬幣開始列：', eq: `${i + 1}. ${coinDesc(w, coins)}` })), `一共 ${ans} 種。`),
    };
  },
  // C：只有 2 元和 5 元
  (rng) => {
    let M, ways;
    do { M = rng.int(11, 25); ways = coinWays(M, [5, 2]); } while (ways.length < 2);
    const ans = ways.length;
    return {
      text: `販賣機只收 2 元和 5 元的硬幣。阿奇要買一瓶 ${M} 元的水，硬幣要剛好 ${M} 元。一共有幾種投幣的方法？`,
      visual: '',
      choices: nums(rng, ans, [ans + 1, ans - 1, Math.floor(M / 5), ans + 2], ' 種'),
      answer: String(ans),
      hints: ['試試看 5 元用 0 個、1 個、2 個……剩下的能不能全部用 2 元付？', '剩下的錢要是雙數，才能用 2 元剛好付完。'],
      explain: `${ways.map((w) => coinDesc(w, [5, 2])).join('；')}。一共 ${ans} 種。`,
      anim: (S) => animSteps(S, Array.from({ length: Math.floor(M / 5) + 1 }, (_, k) => {
        const left = M - 5 * k;
        return { say: k ? '' : '5 元一個一個試：', eq: `5 元×${k}，剩 ${left} 元：${left % 2 === 0 ? `2 元×${left / 2} ✓` : '不能用 2 元付完 ✗'}` };
      }), `一共 ${ans} 種。`),
    };
  },
];

const cntPath = [
  // B：大一點的棋盤
  (rng) => {
    const [r, c] = rng.pick([[3, 2], [2, 4], [3, 3]]);
    const P = Array.from({ length: r + 1 }, () => Array(c + 1).fill(1));
    for (let i = 1; i <= r; i++) for (let j = 1; j <= c; j++) P[i][j] = P[i - 1][j] + P[i][j - 1];
    const ans = P[r][c];
    return {
      text: `路馬要從 A 開船到 B，水道像棋盤一樣，只能往右或往下開。從 A 到 B 一共有幾條不同的路線？`,
      visual: pathGrid(r, c, { u: 50 }),
      choices: nums(rng, ans, [r + c, r * c, ans - 2, ans + 2], ' 條'),
      answer: String(ans),
      hints: ['在每個路口寫「走到這裡有幾種方法」，最上面一排和最左邊一排都是 1。', '每個路口 = 上面的數 + 左邊的數。'],
      explain: `一路加下去，走到 B 是 ${ans} 條。`,
      async anim(S) {
        const fig = S.html(pathGrid(r, c, { u: 50 }), 'gfig');
        await S.say('每個路口：上面的數加左邊的數。');
        for (let i = 0; i <= r; i++) for (let j = 0; j <= c; j++) {
          if (!i && !j) continue;
          addHL(fig, `<g><circle cx="${30 + j * 50}" cy="${30 + i * 50}" r="14" fill="#fff" stroke="${i && j ? '#ef5350' : '#42a5f5'}" stroke-width="3"/><text x="${30 + j * 50}" y="${36 + i * 50}" text-anchor="middle" font-size="16" font-weight="900" fill="#263238">${P[i][j]}</text></g>`);
          sfx('tick');
          await S.wait(450);
        }
        await S.say(`一共 ${ans} 條路線。`);
      },
    };
  },
  // C：上樓梯，一次 1 階或 2 階
  (rng) => {
    const n = rng.int(3, 6);
    const f = [1, 1];
    for (let i = 2; i <= n; i++) f[i] = f[i - 1] + f[i - 2];
    return {
      text: `毛毛上樓梯，一次可以走 1 階，也可以一次跨 2 階。樓梯一共有 ${n} 階，他走上去一共有幾種不同的走法？`,
      visual: '',
      choices: nums(rng, f[n], [n, 2 * n - 2, f[n] + 1, f[n - 1]], ' 種'),
      answer: String(f[n]),
      hints: ['先算 1 階、2 階、3 階各有幾種走法，找找規律。', '走到第幾階的走法 = 前一階的走法 + 前兩階的走法。'],
      explain: `1 階 1 種、2 階 2 種，之後每一階都是前兩階加起來：${f.slice(1, n + 1).join('、')}，${n} 階是 ${f[n]} 種。`,
      anim: (S) => animSteps(S, [
        { say: '1 階：', eq: '1 種（1）' },
        { say: '2 階：', eq: '2 種（1+1、2）' },
        ...Array.from({ length: n - 2 }, (_, i) => ({ say: i ? '' : '最後一步是跨 1 階或 2 階，所以把前兩階加起來：', eq: `${i + 3} 階：${f[i + 2]} + ${f[i + 1]} = ${f[i + 3]} 種` })),
      ], `${n} 階一共 ${f[n]} 種走法。`),
    };
  },
];

// ---------- 巧算與倒推 ----------
const smartSum = [
  // B：連續的數
  (rng) => {
    const m = rng.int(3, 4), a = rng.int(1, 5), b = a + 2 * m - 1, s = a + b, ans = s * m;
    return {
      text: `灰灰排積木，第一排 ${a} 塊，之後每一排都多 1 塊，最後一排是 ${b} 塊。這些積木一共有幾塊？`,
      visual: `<div class="big-num sm">${a} + ${a + 1} + … + ${b}</div>`,
      choices: nums(rng, ans, [ans - a, ans + b, b * m, ans + 1], ' 塊'),
      answer: String(ans),
      hints: [`頭尾配對：${a} + ${b} = ?，${a + 1} + ${b - 1} = ?`, `每一對都是 ${s}，一共 ${m} 對。`],
      explain: `頭尾配對，每對 ${s}，${m} 對：${Array(m).fill(s).join(' + ')} = ${ans} 塊。`,
      anim: (S) => animSteps(S, [
        ...Array.from({ length: m }, (_, i) => ({ say: i ? '' : '頭尾配對：', eq: `${a + i} + ${b - i} = ${s}` })),
        { say: `${m} 對：`, eq: `${Array(m).fill(s).join(' + ')} = ${ans}` },
      ], `一共 ${ans} 塊。`),
    };
  },
  // C：雙數相加
  (rng) => {
    const n = rng.pick([4, 6, 8]), last = 2 * n, s = 2 + last, ans = (s * n) / 2;
    return {
      text: `咕咕雞每天下的蛋都比前一天多 2 顆：2 顆、4 顆、6 顆……最後一天下了 ${last} 顆。她一共下了幾顆蛋？`,
      visual: `<div class="big-num sm">2 + 4 + 6 + … + ${last}</div>`,
      choices: nums(rng, ans, [ans - last, n * last, ans + 2, ans / 2], ' 顆'),
      answer: String(ans),
      hints: [`一共有幾天？2、4、6……${last}，數一數。`, `頭尾配對：2 + ${last} = ${s}，一共 ${n / 2} 對。`],
      explain: `${n} 天，配成 ${n / 2} 對，每對 ${s}：${Array(n / 2).fill(s).join(' + ')} = ${ans} 顆。`,
      anim: (S) => animSteps(S, [
        ...Array.from({ length: n / 2 }, (_, i) => ({ say: i ? '' : '頭尾配對：', eq: `${2 + 2 * i} + ${last - 2 * i} = ${s}` })),
        { say: `${n / 2} 對：`, eq: `${Array(n / 2).fill(s).join(' + ')} = ${ans}` },
      ], `一共 ${ans} 顆蛋。`),
    };
  },
];

const smartPuzzle = [
  // B：⭐ + ⭐ + ⚪ 和 ⭐ + ⚪
  (rng) => {
    const a = rng.int(2, 9), b = rng.int(1, 9), s = 2 * a + b, t = a + b;
    return {
      text: `萊德的密碼：⭐ + ⭐ + ⚪ = ${s}，⭐ + ⚪ = ${t}。⭐ 代表多少？`,
      visual: `<div class="eqrows big"><div>⭐ + ⭐ + ⚪ = ${s}</div><div>⭐ + ⚪ = ${t}</div></div>`,
      choices: nums(rng, a, [b, s - t + 1, t, s - a], '', 99),
      answer: String(a),
      hints: ['兩行比一比：上面比下面多了什麼？', `上面多了一個 ⭐，多了 ${s} − ${t}。`],
      explain: `上面比下面多一個 ⭐：${s} − ${t} = ${a}，⭐ = ${a}（⚪ = ${b}）。`,
      anim: (S) => animSteps(S, [
        { say: '兩行比一比，上面多了一個 ⭐：', eq: `${s} − ${t} = ${a}` },
        { say: '所以：', eq: `⭐ = ${a}，⚪ = ${t} − ${a} = ${b}` },
      ], `⭐ 是 ${a}。`),
    };
  },
  // C：⭐ 是 ⚪ 的兩倍
  (rng) => {
    const k = rng.int(2, 8), s = 3 * k;
    return {
      text: `天天的密碼：⭐ = ⚪ + ⚪，⭐ + ⚪ = ${s}。⭐ 代表多少？`,
      visual: `<div class="eqrows big"><div>⭐ = ⚪ + ⚪</div><div>⭐ + ⚪ = ${s}</div></div>`,
      choices: nums(rng, 2 * k, [k, s / 2 === Math.floor(s / 2) ? s / 2 : 2 * k + 1, s - k + 1, 2 * k + 2], '', 99),
      answer: String(2 * k),
      hints: ['把 ⭐ 換成 ⚪ + ⚪，第二行就只剩 ⚪ 了。', `⚪ + ⚪ + ⚪ = ${s}。`],
      explain: `⚪ + ⚪ + ⚪ = ${s}，⚪ = ${k}，⭐ = ${k} + ${k} = ${2 * k}。`,
      anim: (S) => animSteps(S, [
        { say: '把 ⭐ 換成兩個 ⚪：', eq: `⚪ + ⚪ + ⚪ = ${s}` },
        { say: '三個一樣的：', eq: `${k} + ${k} + ${k} = ${s}，⚪ = ${k}` },
        { say: '⭐ 是兩個 ⚪：', eq: `${k} + ${k} = ${2 * k}` },
      ], `⭐ 是 ${2 * k}。`),
    };
  },
];

const smartBack = [
  // B：數字魔術
  (rng) => {
    const x = rng.int(3, 15), a = rng.int(2, 9), b = rng.int(2, 9), c = rng.int(2, 9), r = x + a - b + c;
    if (x + a - b <= 0) return smartBack[0](rng);
    return {
      text: `灰灰變數字魔術：「心裡想一個數，加 ${a}，再減 ${b}，再加 ${c}，最後得到 ${r}。」灰灰一開始想的數是多少？`,
      visual: '',
      choices: nums(rng, x, [r + a - b + c, r - a - c, x + 2, x - 1 > 0 ? x - 1 : x + 3], '', 99),
      answer: String(x),
      hints: ['從最後一步倒回去：加的要變成減，減的要變成加。', `${r} 先減 ${c}，再加 ${b}，再減 ${a}。`],
      explain: `${r} − ${c} = ${r - c}，+ ${b} = ${r - c + b}，− ${a} = ${x}。`,
      anim: (S) => animSteps(S, [
        { say: `最後加了 ${c}，倒回去減 ${c}：`, eq: `${r} − ${c} = ${r - c}` },
        { say: `之前減了 ${b}，倒回去加 ${b}：`, eq: `${r - c} + ${b} = ${r - c + b}` },
        { say: `一開始加了 ${a}，倒回去減 ${a}：`, eq: `${r - c + b} − ${a} = ${x}` },
      ], `一開始想的是 ${x}。`),
    };
  },
  // C：公車上下車
  (rng) => {
    const x = rng.int(8, 20), a = rng.int(2, 8), b = rng.int(2, Math.min(9, x)), c = rng.int(1, 6), r = x + a - b - c;
    if (r <= 0) return smartBack[1](rng);
    return {
      text: `冒險灣的公車開出去。第一站上來 ${a} 人、下去 ${b} 人，第二站又下去 ${c} 人，現在車上有 ${r} 人。公車一開始有幾個人？`,
      visual: '',
      choices: nums(rng, x, [r + a + b + c, r - a + b, x + 2, x - 2], ' 人'),
      answer: String(x),
      hints: ['倒過來想：下車的人倒回去要「回到車上」，上車的人倒回去要「下車」。', `${r} + ${c} + ${b} − ${a}。`],
      explain: `${r} + ${c} = ${r + c}（第二站之前），+ ${b} − ${a} = ${x}（一開始）。`,
      anim: (S) => animSteps(S, [
        { say: `第二站下去的 ${c} 人回到車上：`, eq: `${r} + ${c} = ${r + c}` },
        { say: `第一站下去的 ${b} 人也回來：`, eq: `${r + c} + ${b} = ${r + c + b}` },
        { say: `第一站上來的 ${a} 人下車：`, eq: `${r + c + b} − ${a} = ${x}` },
      ], `一開始有 ${x} 人。`),
    };
  },
];

const smartGap = [
  // B：每隔幾公尺放垃圾桶
  (rng) => {
    const g = rng.pick([2, 3, 5, 10]), k = rng.int(3, 8), L = g * k, ans = k + 1;
    return {
      text: `古威市長要在一條 ${L} 公尺長的步道一邊放垃圾桶，每隔 ${g} 公尺放一個，步道的頭和尾都要放。一共要放幾個垃圾桶？`,
      visual: '',
      choices: nums(rng, ans, [k, k - 1, ans + 1, L], ' 個'),
      answer: String(ans),
      hints: [`先算有幾個「間隔」：${L} 公尺裡有幾個 ${g} 公尺？`, `${k} 個間隔，頭尾都放，垃圾桶比間隔多 1。`],
      explain: `${L} 公尺有 ${k} 個 ${g} 公尺的間隔，頭尾都放：${k} + 1 = ${ans} 個。`,
      anim: (S) => animSteps(S, [
        { say: `${g} 公尺 ${g} 公尺數：`, eq: Array.from({ length: k + 1 }, (_, i) => `${g * i}`).join('、') + ' 公尺' },
        { say: '每個位置放一個：', eq: `${k} 個間隔 → ${ans} 個垃圾桶` },
      ], `一共 ${ans} 個。`),
    };
  },
  // C：正方形四邊擺花
  (rng) => {
    const k = rng.int(3, 7), ans = 4 * k - 4;
    return {
      text: `古威市長要在正方形花圃的四邊擺花盆，每一邊都擺 ${k} 盆，四個角也都要擺（角上的花盆兩邊都算到）。一共要擺幾盆花？`,
      visual: '',
      choices: nums(rng, ans, [4 * k, 4 * k - 2, ans + 1, 4 * (k - 2)], ' 盆'),
      answer: String(ans),
      hints: ['4 個角上的花盆，每一盆都被兩條邊算到了。', `4 × ${k} 會把 4 個角多算一次，要減掉 4。`],
      explain: `4 × ${k} = ${4 * k}，四個角多算了一次：${4 * k} − 4 = ${ans} 盆。`,
      anim: (S) => animSteps(S, [
        { say: '每邊都算：', eq: `${k} + ${k} + ${k} + ${k} = ${4 * k}` },
        { say: '四個角都被算了兩次，減掉多算的：', eq: `${4 * k} − 4 = ${ans}` },
      ], `一共 ${ans} 盆。`),
    };
  },
];

const smartTen = [
  // B：湊成整十
  (rng) => {
    const t = rng.int(1, 6), o = rng.int(1, 9), a = 10 * t + o, c = 10 - o, b = rng.int(2, 9), ans = a + b + c;
    return {
      text: `小礫搬了三次木頭：第一次 ${a} 塊、第二次 ${b} 塊、第三次 ${c} 塊。用最快的方法算，一共搬了幾塊？`,
      visual: `<div class="big-num sm">${a} + ${b} + ${c}</div>`,
      choices: nums(rng, ans, [ans + 10, ans - 1, ans + 1, a + b], ' 塊'),
      answer: String(ans),
      hints: ['先找哪兩個數加起來剛好是整十。', `${a} + ${c} = ${a + c}。`],
      explain: `${a} + ${c} = ${a + c}，${a + c} + ${b} = ${ans} 塊。`,
      anim: (S) => animSteps(S, [
        { say: '先湊成整十：', eq: `${a} + ${c} = ${a + c}` },
        { say: '再加剩下的：', eq: `${a + c} + ${b} = ${ans}` },
      ], `一共 ${ans} 塊。`),
    };
  },
  // C：連續減
  (rng) => {
    const a = rng.int(25, 89), b = rng.int(2, 8), c = 10 - b, ans = a - 10;
    return {
      text: `毛毛的消防站有 ${a} 個水桶，借給阿奇 ${b} 個，又借給小礫 ${c} 個。用最快的方法算，還剩幾個水桶？`,
      visual: `<div class="big-num sm">${a} − ${b} − ${c}</div>`,
      choices: nums(rng, ans, [ans + 1, ans - 1, a - b, ans - 10], ' 個'),
      answer: String(ans),
      hints: ['兩次借出去的，可以先加起來。', `${b} + ${c} = 10。`],
      explain: `${a} − ${b} − ${c} = ${a} − (${b} + ${c}) = ${a} − 10 = ${ans} 個。`,
      anim: (S) => animSteps(S, [
        { say: '借出去的先合起來：', eq: `${b} + ${c} = 10` },
        { say: '一次減掉：', eq: `${a} − 10 = ${ans}` },
      ], `還剩 ${ans} 個。`),
    };
  },
];

const smartWheel = [
  // B：雞和狗
  (rng) => {
    const n = rng.int(4, 9), d = rng.int(1, n - 1), legs = 2 * (n - d) + 4 * d;
    return {
      text: `韓丁納市長的農場有雞也有狗，一共 ${n} 個頭、${legs} 隻腳。狗有幾隻？`,
      visual: '',
      choices: nums(rng, d, [n - d, Math.floor(legs / 4), d + 1, (legs - 2 * n)], ' 隻'),
      answer: String(d),
      hints: [`假設全部都是雞，會有 ${n} × 2 = ${2 * n} 隻腳。`, `多出 ${legs - 2 * n} 隻腳，每隻狗比雞多 2 隻腳。`],
      explain: `全是雞：${2 * n} 隻腳，多了 ${legs - 2 * n} 隻，每隻狗多 2 隻：狗有 ${d} 隻。`,
      anim: (S) => animSteps(S, [
        { say: '假設全部都是雞：', eq: `${n} × 2 = ${2 * n}` },
        { say: '多出來的腳：', eq: `${legs} − ${2 * n} = ${legs - 2 * n}` },
        { say: '每隻狗多 2 隻腳，2 個 2 個數：', eq: `${Array(d).fill(2).join(' + ')} = ${legs - 2 * n}，狗 ${d} 隻` },
      ], `狗有 ${d} 隻。`),
    };
  },
  // C：大船小船
  (rng) => {
    const n = rng.int(3, 7), big = rng.int(1, n - 1), m = 4 * big + 2 * (n - big);
    return {
      text: `${m} 隻狗狗去划船，大船一艘坐 4 隻，小船一艘坐 2 隻，一共划了 ${n} 艘船，每艘都坐滿。大船有幾艘？`,
      visual: '',
      choices: nums(rng, big, [n - big, Math.floor(m / 4), big + 1, m - 2 * n], ' 艘'),
      answer: String(big),
      hints: [`假設 ${n} 艘都是小船，可以坐幾隻？`, `都是小船坐 ${2 * n} 隻，還有 ${m - 2 * n} 隻沒位子。每換一艘大船多坐 2 隻。`],
      explain: `都是小船坐 ${2 * n} 隻，少了 ${m - 2 * n} 隻，每艘大船多坐 2 隻：大船 ${big} 艘。`,
      anim: (S) => animSteps(S, [
        { say: '假設都是小船：', eq: `${n} × 2 = ${2 * n} 隻` },
        { say: '還沒坐到船的：', eq: `${m} − ${2 * n} = ${m - 2 * n}` },
        { say: '每換一艘大船多坐 2 隻：', eq: `${Array(big).fill(2).join(' + ')} = ${m - 2 * n}，大船 ${big} 艘` },
        { say: '驗算：', eq: `${big} × 4 + ${n - big} × 2 = ${m}` },
      ], `大船有 ${big} 艘。`),
    };
  },
];

export const VARIANTS = {
  'g1-pat-shape': patShape, 'g1-pat-grow': patGrow, 'g1-pat-two': patTwo, 'g1-pat-beads': patBeads, 'g1-pat-pyr': patPyr, 'g1-pat-week': patWeek,
  'g1-log-queue': logQueue, 'g1-log-tall': logTall, 'g1-log-who': logWho, 'g1-log-guess': logGuess, 'g1-log-scale': logScale, 'g1-log-age': logAge,
  'g1-geo-tri': geoTri, 'g1-geo-sq': geoSq, 'g1-geo-seg': geoSeg, 'g1-geo-match': geoMatch, 'g1-geo-cube': geoCube, 'g1-geo-log': geoLog,
  'g1-cnt-hand': cntHand, 'g1-cnt-outfit': cntOutfit, 'g1-cnt-cards': cntCards, 'g1-cnt-pages': cntPages, 'g1-cnt-coins': cntCoins, 'g1-cnt-path': cntPath,
  'g1-smart-sum': smartSum, 'g1-smart-puzzle': smartPuzzle, 'g1-smart-back': smartBack, 'g1-smart-gap': smartGap, 'g1-smart-ten': smartTen, 'g1-smart-wheel': smartWheel,
};
// 不用的匯入留給以後的變化用
void mixChoices; void shapeLab; void shapeRow;
