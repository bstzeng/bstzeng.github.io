// 加減應用題共用：出題文字＋解答動畫
import { fill, KITS, nm } from './core.js';

const U = (kit) => KITS[kit].unit;

// 連續的加加減減：start 個開始，steps = [{op:'+'|'-', n, text}]
export async function animChain(S, kit, start, steps, { startText, endText }) {
  const box = S.box('wrap');
  await S.say(startText);
  const all = await S.add(box, kit, start, { stagger: start > 10 ? 110 : 180 });
  let live = all.slice();
  let eq = String(start);
  for (const st of steps) {
    await S.say(st.text);
    if (st.op === '+') {
      const more = await S.add(box, kit, st.n, { cls: 'new', stagger: 200 });
      live = live.concat(more);
      eq += ` + ${st.n}`;
    } else {
      const out = live.slice(live.length - st.n);
      await S.cross(out);
      live = live.slice(0, live.length - st.n);
      eq += ` − ${st.n}`;
    }
    await S.wait(200);
  }
  await S.say('現在把剩下的一個一個數一數。', 100);
  await S.count(live, { stagger: live.length > 12 ? 260 : 360 });
  await S.eq(`${eq} = ${live.length}`);
  await S.say(endText.replace('{n}', live.length));
}

// a + ? = c
export async function animAddUnknown(S, kit, a, c, { startText, midText, endText }) {
  const box = S.box('wrap');
  await S.say(startText);
  const A = await S.add(box, kit, a, { stagger: 150 });
  await S.count(A, { stagger: 200 });
  await S.say(midText);
  const more = [];
  for (let k = a + 1; k <= c; k++) {
    const [it] = await S.add(box, kit, 1, { cls: 'new', stagger: 120 });
    more.push(it);
    await S.count([it], { start: k, stagger: 350 });
  }
  await S.say(`加上去的是這幾${U(kit)}，數一數：`, 100);
  S.clearNums(more);
  S.mark(more);
  await S.count(more, { cls: 'g' });
  await S.eq(`${a} + ${c - a} = ${c}`);
  await S.say(endText.replace('{n}', c - a));
}

// a − ? = r
export async function animSubUnknown(S, kit, a, r, { startText, midText, endText }) {
  const box = S.box('wrap');
  await S.say(startText);
  const A = await S.add(box, kit, a, { stagger: 140 });
  await S.say(midText);
  const keep = A.slice(0, r);
  const gone = A.slice(r);
  await S.count(keep, { stagger: 260 });
  await S.say(`其他的就是不見的，把它們劃掉。`, 100);
  await S.cross(gone);
  await S.count(gone, { cls: 'g', stagger: 350 });
  await S.eq(`${a} − ${a - r} = ${r}`);
  await S.say(endText.replace('{n}', a - r));
}

// ? − b = r：把拿走的放回來
export async function animStartUnknown(S, kit, b, r, { startText, midText, endText }) {
  const box = S.box('wrap');
  await S.say(startText);
  const R = await S.add(box, kit, r, { stagger: 150 });
  await S.say(midText);
  const B = await S.add(box, kit, b, { cls: 'new', stagger: 220 });
  await S.say('全部合起來數一數：', 100);
  await S.count([...R, ...B], { stagger: 260 });
  await S.eq(`${r} + ${b} = ${r + b}`);
  await S.say(endText.replace('{n}', r + b));
}

// 一對一排排看，比多少
export async function animCompare(S, kit, p, a, q, b, endText) {
  const rowA = S.box('', S.el, nm(p));
  const rowB = S.box('', S.el, nm(q));
  await S.say(`${nm(p)}有 ${a} ${U(kit)}，排成一排。`);
  const A = await S.add(rowA, kit, a, { stagger: 120 });
  await S.say(`${nm(q)}有 ${b} ${U(kit)}，排在下面。`);
  const B = await S.add(rowB, kit, b, { stagger: 120 });
  const [big, small] = a >= b ? [A, B] : [B, A];
  await S.say('上下一個對一個配對。', 100);
  for (let i = 0; i < small.length; i++) {
    small[i].classList.add('paired');
    big[i].classList.add('paired');
    await S.wait(160);
  }
  const extra = big.slice(small.length);
  await S.say('沒有配對到的，就是多出來的：', 100);
  S.mark(extra);
  await S.count(extra, { cls: 'g' });
  const d = Math.abs(a - b);
  await S.eq(`${Math.max(a, b)} − ${Math.min(a, b)} = ${d}`);
  await S.say(endText.replace('{n}', d));
}

// 依情境組出各種題目文字
export function sceneText(sc, form, v) {
  const f = (s) => fill(s, v);
  switch (form) {
    case 'add':
      return `${f(sc.start)}，${f(sc.add)}。${sc.now}`;
    case 'sub':
      return `${f(sc.start)}，${f(sc.lose)}。${sc.left}`;
    case 'addUnknown':
      return `${f(sc.start)}，${sc.addSome}，${f(sc.hasNow)}。${sc.addAsk}`;
    case 'subUnknown':
      return `${f(sc.start)}，${sc.loseSome}，${f(sc.leftNow)}。${sc.loseAsk}`;
    case 'startUnknown':
      return `${sc.startSome}，${f(sc.lose)}，${f(sc.leftNow)}。${sc.orig}`;
    case 'subAdd': // a − b + c
      return `${f(sc.start)}，${f(sc.lose)}，後來${fill(sc.add, { b: v.c })}。${sc.now}`;
    case 'addSub': // a + b − c
      return `${f(sc.start)}，${f(sc.add)}，後來${fill(sc.lose, { b: v.c })}。${sc.left}`;
  }
}

// 從題目文字切出動畫要唸的片段
export const part = (s, v) => fill(s, v);
export const unitOf = U;
