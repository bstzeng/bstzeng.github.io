// 跨學期共用的視覺與動畫片段
import { tenBar, oneCube } from './art.js';

// 十的長條＋一的方塊，先十個十個數，再一個一個數
export async function animTensOnes(S, t, o, { intro, outro } = {}) {
  const wrap = S.html('', 'tens-ones big');
  const tens = S.node('div', 'tens', null, wrap);
  const ones = S.node('div', 'ones', null, wrap);
  if (intro) await S.say(intro);
  const bars = [];
  for (let i = 0; i < t; i++) {
    bars.push(S.node('div', 'it pop', tenBar(), tens));
    await S.wait(120);
  }
  const cubes = [];
  for (let i = 0; i < o; i++) {
    cubes.push(S.node('div', 'it pop', oneCube(), ones));
    await S.wait(80);
  }
  if (t) {
    await S.say('一條是 10 個，十個十個數：', 100);
    let k = 0;
    for (const b of bars) {
      k += 10;
      await S.count([b], { start: k, stagger: 420 });
    }
  }
  if (o) {
    await S.say(t ? `再一個一個接著數：` : '一個一個數：', 100);
    await S.count(cubes, { start: t * 10 + 1, stagger: 330 });
  }
  await S.eq(`${t} 個十和 ${o} 個一是 ${t * 10 + o}`);
  if (outro) await S.say(outro);
}

// 數字格子（數線用）
export function numStrip(from, to, { blanks = [], marks = {} } = {}) {
  let s = '<div class="strip">';
  for (let v = from; v <= to; v++) {
    const b = blanks.includes(v);
    s += `<span class="cell ${marks[v] || ''}" data-v="${v}">${b ? '□' : v}</span>`;
  }
  return s + '</div>';
}
