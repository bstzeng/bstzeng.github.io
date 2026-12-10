// 資優數學專區・一年級：30 題深度思考題（原創題目，經典思考題型）
// 每題：id、theme、name、level（1~3 顆星）、gen(rng) → { text, visual, choices, answer, hints:[提示一, 提示二], explain, anim }
import { numChoices, mixChoices, lab, nm, PUPS } from '../core.js';
import { animSteps } from '../shared2.js';
import { textChoices } from '../shared5.js';
import { sfx } from '../audio.js';
import { isoStack } from '../art2.js';
import {
  HL, SHP_NAME, shp, shapeRow, beadRow, triFan, fanTris, gridSq, allSquares, pointsLine, circlePeople, matchRow,
  pathGrid, logSVG, pyramid, queueRow, WEEK, weekRow, heightBars, logicTable, addHL, clearHL,
} from './art.js';
import { VARIANTS } from './g1x.js';

const nums = (rng, ans, traps, unit, max = 999) => numChoices(rng, ans, traps, { min: 0, max, unit });
// 先把圖放上舞台，再一步一步講
async function showThen(S, html, steps, end) {
  const fig = S.html(html, 'gfig');
  await S.wait(500);
  if (steps.length || end) await animSteps(S, steps, end);
  return fig;
}
const lit = async (S, els, cls = 'lit', ms = 500) => {
  for (const e of els) {
    e.classList.add(cls);
    sfx('tick');
    await S.wait(ms);
  }
};
const $$ = (root, sel) => [...root.querySelectorAll(sel)];

// ================= 主題一：找規律 =================
const patShape = {
  id: 'g1-pat-shape', theme: '找規律', name: '形狀排排站', level: 1,
  gen(rng) {
    const pool = rng.shuffle(['circle', 'triangle', 'square', 'star', 'heart']);
    const unit = rng.pick([
      [pool[0], pool[1]],
      [pool[0], pool[1], pool[2]],
      [pool[0], pool[0], pool[1]],
      [pool[0], pool[1], pool[1], pool[2]],
    ]);
    const p = unit.length;
    const shown = Array.from({ length: p * 2 + 1 }, (_, i) => unit[i % p]);
    const N = rng.int(shown.length + 4, 20);
    const ans = unit[(N - 1) % p];
    const kinds = [...new Set([...unit, pool[3]])];
    const choices = mixChoices(rng, lab(SHP_NAME[ans], `${shp(ans, 30)}<span>${SHP_NAME[ans]}</span>`),
      kinds.filter((k) => k !== ans).map((k) => lab(SHP_NAME[k], `${shp(k, 30)}<span>${SHP_NAME[k]}</span>`)).concat(
        ['circle', 'triangle', 'square', 'star', 'heart'].filter((k) => k !== ans && !kinds.includes(k)).map((k) => lab(SHP_NAME[k], `${shp(k, 30)}<span>${SHP_NAME[k]}</span>`))));
    const full = Array.from({ length: N }, (_, i) => unit[i % p]);
    return {
      text: `天天在直升機停機坪上，用貼紙排了一排圖案，排的方法有規律。照這樣一直排下去，第 ${N} 個圖案是什麼？`,
      visual: shapeRow(shown),
      choices, answer: SHP_NAME[ans],
      hints: [`仔細看，從第 1 個開始，每幾個圖案會重複一次？`, `每 ${p} 個一組。把組數一組一組數下去：${Array.from({ length: Math.ceil(N / p) }, (_, i) => p * (i + 1)).join('、')}……`],
      explain: `每 ${p} 個一組重複。數到第 ${N} 個，是一組裡面的第 ${((N - 1) % p) + 1} 個，所以是${SHP_NAME[ans]}。`,
      async anim(S) {
        await S.say(`先找規律：每 ${p} 個圖案，重複一次。`);
        const fig = S.html(shapeRow(full, { q: false, size: 26 }), 'gfig');
        const sh = $$(fig, '.sh');
        sh.forEach((e) => e.classList.add('dim'));
        for (let g = 0; g * p < N; g++) {
          const grp = sh.slice(g * p, g * p + p);
          grp.forEach((e) => { e.classList.remove('dim'); e.style.background = g % 2 ? '#fff3e0' : '#e3f2fd'; });
          sfx('tick');
          await S.wait(450);
        }
        sh[N - 1].classList.add('lit');
        await S.say(`第 ${N} 個是一組裡面的第 ${((N - 1) % p) + 1} 個，就是${SHP_NAME[ans]}。`);
      },
    };
  },
};

const patGrow = {
  id: 'g1-pat-grow', theme: '找規律', name: '越跳越遠', level: 2,
  gen(rng) {
    const a = rng.int(1, 5), d = rng.int(1, 3);
    const seq = [a];
    for (let i = 0; i < 5; i++) seq.push(seq[i] + d + i);
    const ans = seq[5];
    return {
      text: `毛毛在跳格子，他跳到的格子號碼是：${seq.slice(0, 5).join('、')}、？。每一次跳的格數都有規律。下一次他會跳到第幾格？`,
      visual: `<div class="big-num sm">${seq.slice(0, 5).join(', ')}, ？</div>`,
      choices: nums(rng, ans, [seq[4] + d + 3, seq[4] + (d + 3) - 1, seq[4] + d, ans + 2], ' 格'),
      answer: String(ans),
      hints: ['看看每兩個數中間差了多少？把差寫下來。', `差是 ${seq.slice(1, 5).map((v, i) => v - seq[i]).join('、')}，每次多 1，下一個差是 ${d + 4}。`],
      explain: `每次跳的格數是 ${d}、${d + 1}、${d + 2}、${d + 3}，下一次跳 ${d + 4} 格：${seq[4]} + ${d + 4} = ${ans}。`,
      anim: (S) => animSteps(S, [
        { say: '把每兩個數之間差多少寫出來：', eq: seq.slice(1, 5).map((v, i) => `${seq[i]}→${v}：+${v - seq[i]}`).join('<br>') },
        { say: '差是一個一個變大，下一個差是：', eq: `+${d + 4}` },
        { say: '所以：', eq: `${seq[4]} + ${d + 4} = ${ans}` },
      ], `下一次跳到第 ${ans} 格。`),
    };
  },
};

const patTwo = {
  id: 'g1-pat-two', theme: '找規律', name: '兩隊數字', level: 2,
  gen(rng) {
    const a = rng.int(1, 5), b = rng.pick([10, 20, 5]), bs = rng.int(1, 3) * b;
    const A = [0, 1, 2, 3].map((i) => a + i), B = [0, 1, 2, 3].map((i) => bs + i * b);
    const seq = [A[0], B[0], A[1], B[1], A[2], B[2]];
    const right = `${A[3]}、${B[3]}`;
    return {
      text: `萊德寫了一串密碼數字：${seq.join('、')}、？、？。密碼裡藏著兩個規律。接下來的兩個數是什麼？`,
      visual: `<div class="big-num sm">${seq.join(', ')}, ？, ？</div>`,
      ...textChoices(rng, right, [`${A[2] + 2}、${B[3]}`, `${B[3]}、${A[3]}`, `${A[3]}、${B[2] + 1}`, `${A[3]}、${B[3] + b}`]),
      hints: ['試試看把第 1、3、5 個數放一隊，第 2、4、6 個數放另一隊。', `一隊是 ${A.slice(0, 3).join('、')}……，另一隊是 ${B.slice(0, 3).join('、')}……`],
      explain: `單數位置：${A.slice(0, 3).join('、')}，下一個是 ${A[3]}；雙數位置：${B.slice(0, 3).join('、')}，下一個是 ${B[3]}。`,
      anim: (S) => animSteps(S, [
        { say: '把數字分成兩隊，第一隊：', eq: `<span class="c1">${A.slice(0, 3).join('、')}、${A[3]}</span>（每次 +1）` },
        { say: '第二隊：', eq: `<span class="c2">${B.slice(0, 3).join('、')}、${B[3]}</span>（每次 +${b}）` },
        { say: '輪流排回去：', eq: `${seq.join('、')}、<b>${A[3]}、${B[3]}</b>` },
      ], `接下來是 ${right}。`),
    };
  },
};

const patBeads = {
  id: 'g1-pat-beads', theme: '找規律', name: '串珠子', level: 2,
  gen(rng) {
    const r = rng.int(2, 3), b = rng.int(1, 2), p = r + b;
    const N = p * rng.int(3, 5) + rng.int(0, p - 1);
    const full = Math.floor(N / p), rest = N % p;
    const blue = full * b + Math.max(0, rest - r);
    const unitC = [...Array(r).fill('#ef5350'), ...Array(b).fill('#42a5f5')];
    return {
      text: `路馬用 ${r} 顆紅珠子、${b} 顆藍珠子的順序，一直重複串成一條項鍊。她一共串了 ${N} 顆珠子。這條項鍊上有幾顆藍珠子？`,
      visual: beadRow(Array.from({ length: p * 2 }, (_, i) => unitC[i % p]), { q: true }),
      choices: nums(rng, blue, [N - blue, full * b, blue + b, Math.floor(N / 2)], ' 顆'),
      answer: String(blue),
      hints: [`${p} 顆珠子是一組（${r} 紅 ${b} 藍）。${N} 顆裡面有幾組完整的？`, `有 ${full} 組完整的，還多 ${rest} 顆${rest ? '，多出來的先串紅色' : ''}。`],
      explain: `${N} 顆是 ${full} 組又多 ${rest} 顆。每組 ${b} 顆藍：${full} 組有 ${full * b} 顆；多出的 ${rest} 顆裡有 ${Math.max(0, rest - r)} 顆藍。一共 ${blue} 顆藍珠子。`,
      async anim(S) {
        await S.say(`照順序把 ${N} 顆珠子串起來，${p} 顆一組。`);
        const fig = S.html(beadRow(Array.from({ length: N }, (_, i) => unitC[i % p])), 'gfig');
        const bd = $$(fig, '.bead');
        bd.forEach((e) => e.classList.add('dim'));
        let k = 0;
        for (let i = 0; i < N; i++) {
          bd[i].classList.remove('dim');
          if (unitC[i % p] === '#42a5f5') { k++; bd[i].innerHTML = `<b>${k}</b>`; sfx('tick'); await S.wait(380); }
          else await S.wait(120);
        }
        await S.say(`藍珠子一共數到 ${blue} 顆。`);
      },
    };
  },
};

const patPyr = {
  id: 'g1-pat-pyr', theme: '找規律', name: '數字金字塔', level: 2,
  gen(rng) {
    const a = rng.int(1, 6), b = rng.int(1, 6), c = rng.int(1, 6);
    const m1 = a + b, m2 = b + c, top = m1 + m2;
    return {
      text: `小礫用積木蓋了一座數字金字塔：每一塊積木上的數，都等於它下面兩塊積木的數加起來。最上面那一塊應該寫多少？`,
      visual: pyramid([[null], [null, null], [a, b, c]]),
      choices: nums(rng, top, [a + b + c, m1, top + 1, m2 + c], ''),
      answer: String(top),
      hints: ['從最下面一層開始，一層一層往上算。', `中間一層是 ${a} + ${b} = ${m1}，和 ${b} + ${c} = ${m2}。`],
      explain: `中間：${a} + ${b} = ${m1}，${b} + ${c} = ${m2}；最上面：${m1} + ${m2} = ${top}。`,
      async anim(S) {
        const fig = S.html(pyramid([[null], [null, null], [a, b, c]]), 'gfig');
        const cell = (r, i) => fig.querySelector(`.pc[data-r="${r}"][data-i="${i}"]`);
        await S.say(`先算左邊：${a} 加 ${b} 等於 ${m1}。`);
        cell(1, 0).textContent = m1; cell(1, 0).classList.add('lit'); sfx('ding'); await S.wait(500);
        await S.say(`再算右邊：${b} 加 ${c} 等於 ${m2}。`);
        cell(1, 1).textContent = m2; cell(1, 1).classList.add('lit'); sfx('ding'); await S.wait(500);
        await S.say(`最上面：${m1} 加 ${m2} 等於 ${top}。`);
        cell(0, 0).textContent = top; cell(0, 0).classList.add('lit'); sfx('ding'); await S.wait(500);
      },
    };
  },
};

const patWeek = {
  id: 'g1-pat-week', theme: '找規律', name: '星期幾', level: 3,
  gen(rng) {
    const st = rng.int(0, 6), n = rng.int(8, 16);
    const ans = (st + n) % 7;
    const name = (d) => `星期${WEEK[d]}`;
    return {
      text: `今天是${name(st)}，古威市長說：「再過 ${n} 天，就是冒險灣的園遊會！」園遊會那天是星期幾？`,
      visual: '',
      ...textChoices(rng, name(ans), [name((ans + 1) % 7), name((ans + 6) % 7), name(st), name((ans + 2) % 7)]),
      hints: ['一個星期有 7 天，過了 7 天又會回到同一個星期幾。', `再過 7 天還是${name(st)}，再多數 ${n - 7} 天就好。`],
      explain: `過 7 天又是${name(st)}，再往後數 ${n - 7} 天，就是${name(ans)}。`,
      async anim(S) {
        await S.say('一天一天往後數，7 天就會繞一圈。');
        const fig = S.html(weekRow(st, n + 1), 'gfig');
        const ds = $$(fig, '.wd');
        await lit(S, ds.slice(0, n + 1), 'lit', 260);
        ds[7]?.classList.add('mark');
        ds[n].classList.add('ans');
        await S.say(`第 ${n} 天是${name(ans)}。`);
      },
    };
  },
};

// ================= 主題二：邏輯推理 =================
const logQueue = {
  id: 'g1-log-queue', theme: '邏輯推理', name: '排隊有幾隻', level: 1,
  gen(rng) {
    const p = rng.pick(PUPS);
    if (rng.chance(0.5)) {
      const a = rng.int(2, 8), b = rng.int(2, 8), n = a + b + 1;
      return {
        text: `狗狗們排成一排領救援徽章。${nm(p)}的前面有 ${a} 隻狗狗，後面有 ${b} 隻狗狗。這一排一共有幾隻狗狗？`,
        visual: '',
        choices: nums(rng, n, [a + b, n + 1, a + b - 1, b], ' 隻'),
        answer: String(n),
        hints: [`畫圖看看：前面 ${a} 個圈、後面 ${b} 個圈，別忘了中間還有誰？`, `${nm(p)}自己也要算進去！`],
        explain: `前面 ${a} 隻＋${nm(p)} 1 隻＋後面 ${b} 隻 = ${n} 隻。`,
        anim: (S) => showThen(S, queueRow(n, a), [
          { say: `前面 ${a} 隻，後面 ${b} 隻：`, eq: `${a} + ${b} = ${a + b}` },
          { say: `還要加上${nm(p)}自己：`, eq: `${a + b} + 1 = ${n}` },
        ], `一共 ${n} 隻。`),
      };
    }
    const n = rng.int(6, 14), x = rng.int(2, n - 1), y = n - x + 1;
    return {
      text: `狗狗們排成一排做早操。從前面數，${nm(p)}是第 ${x} 隻；從後面數，${nm(p)}是第 ${y} 隻。這一排一共有幾隻狗狗？`,
      visual: '',
      choices: nums(rng, n, [x + y, x + y + 1, n - 2, y], ' 隻'),
      answer: String(n),
      hints: [`從前面數到${nm(p)}，再從後面數到${nm(p)}，有沒有誰被數了兩次？`, `${nm(p)}被數了兩次，要減掉一次。`],
      explain: `${x} + ${y} = ${x + y}，${nm(p)}被算了兩次，${x + y} − 1 = ${n} 隻。`,
      anim: (S) => showThen(S, queueRow(n, x - 1), [
        { say: '從前面數加從後面數：', eq: `${x} + ${y} = ${x + y}` },
        { say: `${nm(p)}被數了兩次，減掉一次：`, eq: `${x + y} − 1 = ${n}` },
      ], `一共 ${n} 隻。`),
    };
  },
};

const logTall = {
  id: 'g1-log-tall', theme: '邏輯推理', name: '誰最矮', level: 2,
  gen(rng) {
    const ps = rng.sample(PUPS, 4);
    const [h0, h1, h2, h3] = ps; // h0 最高 … h3 最矮
    const ask = rng.pick(['short', 'tall']);
    const clues = rng.shuffle([`${nm(h1)}比${nm(h2)}高`, `${nm(h0)}比${nm(h1)}高`, `${nm(h3)}比${nm(h2)}矮`]);
    const right = ask === 'short' ? nm(h3) : nm(h0);
    return {
      text: `四隻狗狗在比身高：${clues.join('，')}。誰${ask === 'short' ? '最矮' : '最高'}？`,
      visual: '',
      ...textChoices(rng, right, ps.map(nm)),
      hints: ['把每一句話畫成「高的在左、矮的在右」，一句一句排。', `先排 ${nm(h1)} 和 ${nm(h2)}，再把另外兩隻放進去。`],
      explain: `排起來從高到矮是：${ps.map(nm).join(' ＞ ')}，所以${ask === 'short' ? '最矮' : '最高'}的是${right}。`,
      async anim(S) {
        await S.say('一句一句排，從高排到矮。');
        await animSteps(S, [
          { say: `${nm(h1)}比${nm(h2)}高：`, eq: `${nm(h1)} ＞ ${nm(h2)}` },
          { say: `${nm(h0)}比${nm(h1)}高，放最前面：`, eq: `${nm(h0)} ＞ ${nm(h1)} ＞ ${nm(h2)}` },
          { say: `${nm(h3)}比${nm(h2)}矮，放最後面：`, eq: `${ps.map(nm).join(' ＞ ')}` },
        ]);
        S.html(heightBars(ps.map((p, i) => ({ name: nm(p), h: 4 - i }))), 'gfig');
        await S.say(`${ask === 'short' ? '最矮' : '最高'}的是${right}。`);
      },
    };
  },
};

const logWho = {
  id: 'g1-log-who', theme: '邏輯推理', name: '誰拿了什麼', level: 3,
  gen(rng) {
    const ps = rng.sample(PUPS, 3);
    const items = rng.shuffle(['球', '骨頭', '帽子']);
    // 答案：ps[i] 拿 items[i]
    const ask = rng.int(0, 2);
    const clueA = `${nm(ps[0])}沒有拿${items[1]}，也沒有拿${items[2]}`;
    const clueB = `${nm(ps[1])}沒有拿${items[2]}`;
    const right = nm(ps[ask]);
    return {
      text: `${ps.map(nm).join('、')}各拿了一樣東西：${items.join('、')}，每隻拿的都不一樣。已知：${clueA}；${clueB}。請問誰拿了${items[ask]}？`,
      visual: logicTable(ps.map(nm), items),
      ...textChoices(rng, right, [...ps.map(nm), '猜不出來']),
      hints: [`先看${nm(ps[0])}：他不能拿${items[1]}和${items[2]}，那他拿的是？`, `${items[0]}被${nm(ps[0])}拿走了，${nm(ps[1])}又不能拿${items[2]}，所以${nm(ps[1])}拿……`],
      explain: `${nm(ps[0])}只剩${items[0]}；${nm(ps[1])}不能拿${items[2]}，只能拿${items[1]}；${nm(ps[2])}拿${items[2]}。所以拿${items[ask]}的是${right}。`,
      async anim(S) {
        const fig = S.html(logicTable(ps.map(nm), items), 'gfig');
        const cell = (r, c) => fig.querySelector(`td[data-r="${r}"][data-c="${c}"]`);
        const mark = async (r, c, ok) => { const e = cell(r, c); e.textContent = ok ? '○' : '✗'; e.className = ok ? 'ok' : 'no'; sfx(ok ? 'ding' : 'tick'); await S.wait(450); };
        await S.say(`${nm(ps[0])}沒有拿${items[1]}，也沒有拿${items[2]}。`);
        await mark(0, 1, false); await mark(0, 2, false);
        await S.say(`所以${nm(ps[0])}拿的是${items[0]}，別人就不能拿${items[0]}。`);
        await mark(0, 0, true); await mark(1, 0, false); await mark(2, 0, false);
        await S.say(`${nm(ps[1])}沒有拿${items[2]}，只剩${items[1]}。`);
        await mark(1, 2, false); await mark(1, 1, true); await mark(2, 1, false);
        await S.say(`最後${nm(ps[2])}拿${items[2]}。`);
        await mark(2, 2, true);
        await S.say(`拿${items[ask]}的是${right}。`);
      },
    };
  },
};

const logGuess = {
  id: 'g1-log-guess', theme: '邏輯推理', name: '猜猜我是誰', level: 2,
  gen(rng) {
    let t, o;
    do { t = rng.int(2, 9); o = rng.int(0, 8); } while (t <= o);
    const sum = t + o, diff = t - o, ans = 10 * t + o;
    return {
      text: `灰灰出了一個猜數字謎題：「我是一個二位數，我的十位數字比個位數字大 ${diff}，兩個數字加起來是 ${sum}。」這個二位數是多少？`,
      visual: '',
      choices: nums(rng, ans, [10 * o + t, 10 * t + o + 1, 10 * (t - 1) + o + 1 === ans ? ans + 10 : 10 * (t - 1) + o + 1, sum * 10], '', 99),
      answer: String(ans),
      hints: [`先列出兩個數字加起來是 ${sum} 的所有組合。`, `在這些組合裡，找十位比個位大 ${diff} 的那一組。`],
      explain: `加起來是 ${sum}，又差 ${diff} 的兩個數字是 ${t} 和 ${o}。十位比較大，所以是 ${ans}。`,
      anim: (S) => animSteps(S, [
        { say: `兩個數字加起來是 ${sum}：`, eq: Array.from({ length: Math.min(sum, 9) + 1 }, (_, i) => i).filter((i) => sum - i <= 9 && i >= sum - i).map((i) => `${i} 和 ${sum - i}`).join('、') },
        { say: `哪一組相差 ${diff}？`, eq: `${t} − ${o} = ${diff}` },
        { say: '十位放大的，個位放小的：', eq: `${ans}` },
      ], `這個數是 ${ans}。`),
    };
  },
};

const logScale = {
  id: 'g1-log-scale', theme: '邏輯推理', name: '天平換一換', level: 3,
  gen(rng) {
    const a = rng.int(2, 3), b = rng.int(2, 4);
    const ans = a * b;
    const row = (k, n) => Array.from({ length: n }, () => `<span class="gi">${k}</span>`).join('');
    return {
      text: `咕咕雞在玩天平：1 根骨頭和 ${a} 顆蘋果一樣重，1 顆蘋果和 ${b} 顆星星糖一樣重。1 根骨頭和幾顆星星糖一樣重？`,
      visual: `<div class="eqrows"><div>${row('🦴', 1)} = ${row('🍎', a)}</div><div>${row('🍎', 1)} = ${row('⭐', b)}</div></div>`,
      choices: nums(rng, ans, [a + b, a, b, ans + 1], ' 顆'),
      answer: String(ans),
      hints: ['把骨頭換成蘋果，再把每一顆蘋果換成星星糖。', `1 根骨頭 = ${a} 顆蘋果，每 1 顆蘋果又可以換成 ${b} 顆星星糖。`],
      explain: `1 根骨頭 = ${a} 顆蘋果 = ${a} 個 ${b} 顆星星糖 = ${ans} 顆星星糖。`,
      anim: (S) => showThen(S, `<div class="eqrows"><div>${row('🦴', 1)} = ${row('🍎', a)}</div></div>`, [
        { say: `每一顆蘋果換成 ${b} 顆星星糖：`, eq: `<div class="eqrows">${Array.from({ length: a }, () => `<div>${row('🍎', 1)} → ${row('⭐', b)}</div>`).join('')}</div>` },
        { say: '數一數星星糖：', eq: `${Array(a).fill(b).join(' + ')} = ${ans}` },
      ], `1 根骨頭和 ${ans} 顆星星糖一樣重。`),
    };
  },
};

const logAge = {
  id: 'g1-log-age', theme: '邏輯推理', name: '年齡的祕密', level: 3,
  gen(rng) {
    const x = rng.int(5, 8), d = rng.int(2, 6), n = rng.int(3, 10);
    const p = rng.pick(PUPS);
    return {
      text: `${nm(p)}今年 ${x} 歲，${nm(p)}的哥哥今年 ${x + d} 歲。再過 ${n} 年，哥哥比${nm(p)}大幾歲？`,
      visual: '',
      choices: nums(rng, d, [d + n, x + d + n, n, x + n], ' 歲'),
      answer: String(d),
      hints: ['過一年，兩個人各長大幾歲？', `每過一年兩個人都長大 1 歲，相差的歲數會變嗎？`],
      explain: `每過一年兩個人都長大 1 歲，相差的歲數永遠不變，還是大 ${d} 歲。`,
      anim: (S) => animSteps(S, [
        { say: '今年：', eq: `哥哥 ${x + d} 歲，${nm(p)} ${x} 歲，差 ${d} 歲` },
        { say: '過 1 年：', eq: `哥哥 ${x + d + 1} 歲，${nm(p)} ${x + 1} 歲，差 ${d} 歲` },
        { say: `過 ${n} 年：`, eq: `哥哥 ${x + d + n} 歲，${nm(p)} ${x + n} 歲，差 ${d} 歲` },
      ], `兩個人一起長大，永遠差 ${d} 歲。`),
    };
  },
};

// ================= 主題三：圖形與空間 =================
const geoTri = {
  id: 'g1-geo-tri', theme: '圖形與空間', name: '數三角形', level: 2,
  gen(rng) {
    const k = rng.int(1, 3);
    const fan = triFan(k);
    const tris = fanTris(fan), ans = tris.length;
    return {
      text: `灰灰在回收站撿到一塊三角形的木板，上面從尖尖的頂點畫了 ${k} 條線。圖裡一共有幾個三角形？（大的、小的都要算）`,
      visual: fan.html,
      choices: nums(rng, ans, [k + 1, ans - 1, ans + 1, (k + 1) * 2], ' 個'),
      answer: String(ans),
      hints: ['先數最小的三角形，再數兩個小的拼起來的，再數三個拼起來的……', `最小的有 ${k + 1} 個。`],
      explain: `${Array.from({ length: k + 1 }, (_, i) => `${i + 1} 塊拼成的有 ${k + 1 - i} 個`).join('，')}，一共 ${Array.from({ length: k + 1 }, (_, i) => k + 1 - i).join(' + ')} = ${ans} 個。`,
      async anim(S) {
        const fig = S.html(fan.html, 'gfig');
        let w0 = 0, cnt = 0;
        for (const t of tris) {
          const pieces = Math.round(((t[2][0] - t[1][0]) * (fan.P.length - 1)) / 252);
          if (pieces !== w0) { w0 = pieces; await S.say(`${pieces} 塊拼成的三角形：`); }
          clearHL(fig);
          addHL(fig, `<polygon points="${t.join(' ')}" fill="${HL[cnt % HL.length]}" fill-opacity=".55" stroke="${HL[cnt % HL.length]}" stroke-width="4"/>`);
          cnt++;
          S.cap.textContent = `第 ${cnt} 個`;
          sfx('tick', cnt);
          await S.wait(650);
        }
        clearHL(fig);
        await S.say(`一共 ${ans} 個三角形。`);
      },
    };
  },
};

const geoSq = {
  id: 'g1-geo-sq', theme: '圖形與空間', name: '數正方形', level: 2,
  gen(rng) {
    const [r, c] = rng.pick([[2, 2], [2, 3], [3, 3]]);
    const sq = allSquares(r, c), ans = sq.length;
    const by = (k) => sq.filter((s) => s[2] === k).length;
    return {
      text: `小礫用木條釘了一個 ${r} 行 ${c} 列的方格窗戶。窗戶裡一共有幾個正方形？（大的、小的都要算）`,
      visual: gridSq(r, c),
      choices: nums(rng, ans, [r * c, r * c + 1, ans + 1, ans - 1], ' 個'),
      answer: String(ans),
      hints: ['最小的正方形有幾個？再找 2 × 2 格拼成的大正方形。', `最小的有 ${r * c} 個，2 × 2 的有 ${by(2)} 個${r === 3 && c === 3 ? '，還有 3 × 3 的 1 個' : ''}。`],
      explain: `1 格的 ${by(1)} 個、2 × 2 的 ${by(2)} 個${by(3) ? `、3 × 3 的 ${by(3)} 個` : ''}，一共 ${ans} 個。`,
      async anim(S) {
        const fig = S.html(gridSq(r, c), 'gfig');
        const u = 56;
        let cnt = 0, kk = 0;
        for (const [i, j, k] of sq) {
          if (k !== kk) { kk = k; clearHL(fig); await S.say(k === 1 ? '先數最小的正方形：' : `再數 ${k} × ${k} 格拼成的：`); }
          if (k > 1) clearHL(fig);
          addHL(fig, `<rect x="${10 + j * u + 4}" y="${10 + i * u + 4}" width="${k * u - 8}" height="${k * u - 8}" fill="${HL[k]}" fill-opacity="${k === 1 ? 0.6 : 0.35}" stroke="${HL[k]}" stroke-width="5"/>`);
          cnt++;
          S.cap.textContent = `第 ${cnt} 個`;
          sfx('tick', cnt);
          await S.wait(k === 1 ? 420 : 700);
        }
        clearHL(fig);
        await S.say(`一共 ${ans} 個正方形。`);
      },
    };
  },
};

const geoSeg = {
  id: 'g1-geo-seg', theme: '圖形與空間', name: '數線段', level: 2,
  gen(rng) {
    const n = rng.int(3, 5);
    const pl = pointsLine(n), ans = (n * (n - 1)) / 2;
    return {
      text: `萊德在一條直直的路上插了 ${n} 根旗子（${'ABCDE'.slice(0, n).split('').join('、')}）。任選兩根旗子，中間的路都算一段。一共可以數出幾段不一樣的路？`,
      visual: pl.html,
      choices: nums(rng, ans, [n - 1, n, ans + 1, n * 2], ' 段'),
      answer: String(ans),
      hints: ['從 A 出發，可以連到哪幾根旗子？再從 B 出發……', `從 A 出發有 ${n - 1} 段，從 B 出發（不再算 A）有 ${n - 2} 段……`],
      explain: `${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${ans} 段。`,
      async anim(S) {
        const fig = S.html(pl.html, 'gfig');
        const L = 'ABCDE';
        let cnt = 0;
        for (let i = 0; i < n - 1; i++) {
          await S.say(`從 ${L[i]} 出發：`);
          for (let j = i + 1; j < n; j++) {
            const x1 = pl.xs[i], x2 = pl.xs[j], h = 14 + (j - i) * 18;
            addHL(fig, `<path d="M${x1} 104Q${(x1 + x2) / 2} ${104 - h * 2} ${x2} 104" fill="none" stroke="${HL[i]}" stroke-width="3.5"/>`);
            cnt++;
            S.cap.textContent = `${L[i]}${L[j]}，第 ${cnt} 段`;
            sfx('tick', cnt);
            await S.wait(600);
          }
        }
        await S.say(`${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' 加 ')}，一共 ${ans} 段。`);
      },
    };
  },
};

const geoMatch = {
  id: 'g1-geo-match', theme: '圖形與空間', name: '火柴排正方形', level: 2,
  gen(rng) {
    const k = rng.int(3, 7), ans = 3 * k + 1;
    return {
      text: `阿奇用火柴棒排正方形，正方形一個接一個排成一排，相鄰的正方形共用一根火柴。排 1 個要 4 根、排 2 個要 7 根。排 ${k} 個正方形一共要幾根火柴？`,
      visual: matchRow(2),
      choices: nums(rng, ans, [4 * k, 3 * k, ans + 3, 4 * k - 1], ' 根'),
      answer: String(ans),
      hints: ['從 1 個變 2 個，多用了幾根？從 2 個變 3 個呢？', '先放最左邊 1 根，之後每多一個正方形就加 3 根。'],
      explain: `最左邊 1 根，每個正方形再加 3 根：1 + 3 × ${k} = ${ans} 根。`,
      async anim(S) {
        await S.say('先放最左邊的 1 根，之後每個正方形加 3 根。');
        const fig = S.html(matchRow(k), 'gfig');
        const st = $$(fig, '.stick');
        st.forEach((e) => e.classList.add('dim'));
        st[0].classList.remove('dim'); sfx('tick'); await S.wait(500);
        for (let j = 0; j < k; j++) {
          for (let t = 1; t <= 3; t++) { st[j * 3 + t].classList.remove('dim'); sfx('tick'); await S.wait(200); }
          S.cap.textContent = `${j + 1} 個正方形：${1 + 3 * (j + 1)} 根`;
          await S.wait(400);
        }
        await animSteps(S, [{ say: '算算看：', eq: `1 + ${Array(k).fill(3).join(' + ')} = ${ans}` }], `一共 ${ans} 根。`);
      },
    };
  },
};

const geoCube = {
  id: 'g1-geo-cube', theme: '圖形與空間', name: '看不見的積木', level: 3,
  gen(rng) {
    const H = rng.pick([
      [[3, 2, 1]], [[2, 2, 1]], [[3, 1, 2]],
      [[2, 1], [1, 1]], [[2, 2], [1, 1]], [[3, 2], [2, 1]], [[2, 1], [1, 0]],
    ]);
    const ans = H.flat().reduce((a, b) => a + b, 0);
    const visible = H.flat().filter((h) => h > 0).length;
    const layers = Math.max(...H.flat());
    const per = Array.from({ length: layers }, (_, z) => H.flat().filter((h) => h > z).length);
    return {
      text: '小礫用一樣大的正方體積木疊了一個造型，下面被擋住看不見的地方也都有積木撐著（積木不會懸空）。這個造型一共用了幾塊積木？',
      visual: isoStack(H, 30),
      choices: nums(rng, ans, [visible, ans - 1, ans + 1, visible + layers], ' 塊'),
      answer: String(ans),
      hints: ['一層一層數：最下面一層有幾塊？第二層呢？', `最下面一層有 ${per[0]} 塊。`],
      explain: `${per.map((v, z) => `第 ${z + 1} 層 ${v} 塊`).join('，')}，一共 ${per.join(' + ')} = ${ans} 塊。`,
      anim: (S) => showThen(S, isoStack(H, 30), per.map((v, z) => ({ say: z ? `往上第 ${z + 1} 層：` : '從最下面一層開始數：', eq: `第 ${z + 1} 層：${v} 塊` })).concat([{ say: '加起來：', eq: `${per.join(' + ')} = ${ans}` }]), `一共 ${ans} 塊。`),
    };
  },
};

const geoLog = {
  id: 'g1-geo-log', theme: '圖形與空間', name: '鋸木頭', level: 2,
  gen(rng) {
    const n = rng.int(3, 7), m = rng.int(2, 5);
    const ans = (n - 1) * m;
    return {
      text: `小礫要把一根長木頭鋸成 ${n} 段，做成小板凳的腳。每鋸一次要花 ${m} 分鐘。全部鋸完要花幾分鐘？`,
      visual: logSVG(n, { cuts: false }),
      choices: nums(rng, ans, [n * m, ans + m, n + m, (n + 1) * m], ' 分鐘'),
      answer: String(ans),
      hints: ['先想想：鋸成 2 段要鋸幾次？鋸成 3 段呢？', `鋸成 ${n} 段要鋸 ${n - 1} 次。`],
      explain: `鋸成 ${n} 段只要鋸 ${n - 1} 次，${n - 1} × ${m} = ${ans} 分鐘。`,
      async anim(S) {
        const fig = S.html(logSVG(n), 'gfig');
        const cuts = $$(fig, '.cut');
        cuts.forEach((c) => c.classList.add('dim'));
        await S.say('一刀一刀鋸下去：');
        for (let i = 0; i < cuts.length; i++) {
          cuts[i].classList.remove('dim'); sfx('pop');
          S.cap.textContent = `第 ${i + 1} 刀 → ${i + 2} 段`;
          await S.wait(700);
        }
        await animSteps(S, [
          { say: `${n} 段只要鋸 ${n - 1} 次：`, eq: `${n} − 1 = ${n - 1}` },
          { say: `每次 ${m} 分鐘：`, eq: `${n - 1} × ${m} = ${ans}` },
        ], `要花 ${ans} 分鐘。`);
      },
    };
  },
};

// ================= 主題四：有系統的數 =================
const cntHand = {
  id: 'g1-cnt-hand', theme: '有系統的數', name: '握握手', level: 2,
  gen(rng) {
    const n = rng.int(3, 5);
    const who = rng.sample(['ryder', ...PUPS], n);
    const names = who.map(nm);
    const cp = circlePeople(names), ans = (n * (n - 1)) / 2;
    return {
      text: `${names.join('、')}見面了，每兩個都要握一次手。一共要握幾次手？`,
      visual: cp.html,
      choices: nums(rng, ans, [n * (n - 1), n, ans + 1, n * 2], ' 次'),
      answer: String(ans),
      hints: [`${names[0]}要和幾個人握手？下一個人${names[1]}，還要和幾個「沒握過的」人握手？`, `${names[0]}握 ${n - 1} 次，${names[1]}再握 ${n - 2} 次……`],
      explain: `${names.map((x, i) => (i < n - 1 ? `${x}握 ${n - 1 - i} 次` : '')).filter(Boolean).join('，')}，一共 ${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${ans} 次。`,
      async anim(S) {
        const fig = S.html(cp.html, 'gfig');
        let cnt = 0;
        for (let i = 0; i < n - 1; i++) {
          await S.say(`${names[i]}和還沒握過的握手：`);
          for (let j = i + 1; j < n; j++) {
            const [a, b] = [cp.pts[i], cp.pts[j]];
            addHL(fig, `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${HL[i]}" stroke-width="5" stroke-linecap="round"/>`);
            cnt++;
            S.cap.textContent = `${names[i]} 和 ${names[j]}，第 ${cnt} 次`;
            sfx('tick', cnt);
            await S.wait(650);
          }
        }
        await S.say(`一共握了 ${ans} 次手。`);
      },
    };
  },
};

const cntOutfit = {
  id: 'g1-cnt-outfit', theme: '有系統的數', name: '搭衣服', level: 1,
  gen(rng) {
    const a = rng.int(2, 4), b = rng.int(2, 3);
    const tops = ['紅', '藍', '黃', '綠'].slice(0, a), pants = ['長褲', '短褲', '裙子'].slice(0, b);
    const ans = a * b;
    return {
      text: `天天要去參加派對，她有 ${a} 件不同顏色的上衣（${tops.map((t) => t + '色').join('、')}），還有 ${b} 件下半身（${pants.join('、')}）。一件上衣配一件下半身，一共可以搭出幾種穿法？`,
      visual: '',
      choices: nums(rng, ans, [a + b, ans + 1, a, ans - 1], ' 種'),
      answer: String(ans),
      hints: [`先選紅色上衣，它可以配幾種下半身？`, `每一件上衣都可以配 ${b} 種，有 ${a} 件上衣。`],
      explain: `每件上衣可以配 ${b} 種，${a} 件上衣：${Array(a).fill(b).join(' + ')} = ${ans} 種。`,
      anim: (S) => animSteps(S, tops.map((t) => ({ say: `${t}色上衣可以配：`, eq: pants.map((p) => `${t}＋${p}`).join('、') })).concat([{ say: '加起來：', eq: `${Array(a).fill(b).join(' + ')} = ${ans}` }]), `一共 ${ans} 種穿法。`),
    };
  },
};

const cntCards = {
  id: 'g1-cnt-cards', theme: '有系統的數', name: '數字卡', level: 3,
  gen(rng) {
    const zero = rng.chance(0.4);
    const ds = zero ? [0, ...rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 2)].sort() : rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3).sort((x, y) => x - y);
    const list = [];
    for (const t of ds) for (const o of ds) if (t !== o && t !== 0) list.push(10 * t + o);
    const ans = list.length;
    return {
      text: `路馬有 3 張數字卡：${ds.join('、')}。她每次拿 2 張排成一個二位數（${zero ? '0 不能放在十位' : '同一張卡不能用兩次'}）。一共可以排出幾個不同的二位數？`,
      visual: `<div class="cards">${ds.map((d) => `<span class="ncard">${d}</span>`).join('')}</div>`,
      choices: nums(rng, ans, [zero ? 6 : 3, zero ? 9 : 9, ans + 1, ans - 1].filter((x) => x !== ans), ' 個'),
      answer: String(ans),
      hints: ['先決定十位放哪一張，再看個位可以放哪幾張。', zero ? '0 不能放十位，所以十位只能放另外兩張。' : '十位有 3 種選法，每一種的個位都還剩 2 張可以選。'],
      explain: `有系統地列出來：${list.join('、')}，一共 ${ans} 個。`,
      anim: (S) => animSteps(S, ds.filter((t) => t !== 0).map((t) => ({ say: `十位放 ${t}：`, eq: list.filter((x) => Math.floor(x / 10) === t).join('、') })).concat([{ say: '數一數：', eq: `一共 ${ans} 個` }]), zero ? '記得 0 不能放在十位喔。' : ''),
    };
  },
};

const cntPages = {
  id: 'g1-cnt-pages', theme: '有系統的數', name: '寫頁碼', level: 3,
  gen(rng) {
    const N = rng.int(12, 30), ans = 9 + 2 * (N - 9);
    return {
      text: `毛毛做了一本救援故事書，一共 ${N} 頁。他要在每一頁的角落寫上頁碼 1、2、3……${N}。毛毛一共要寫幾個數字？（例如 12 要寫 1 和 2 兩個數字）`,
      visual: '',
      choices: nums(rng, ans, [N, N * 2, ans - 1, ans + 9], ' 個'),
      answer: String(ans),
      hints: ['1 到 9 頁，每頁只要寫 1 個數字。', `10 到 ${N} 頁，每頁要寫 2 個數字，這樣的頁有 ${N - 9} 頁。`],
      explain: `1~9 頁：9 個數字；10~${N} 頁有 ${N - 9} 頁，每頁 2 個：${N - 9} × 2 = ${2 * (N - 9)}。一共 9 + ${2 * (N - 9)} = ${ans} 個。`,
      anim: (S) => animSteps(S, [
        { say: '1 到 9 頁，每頁 1 個數字：', eq: '9 個' },
        { say: `10 到 ${N} 頁，一共幾頁？`, eq: `${N} − 9 = ${N - 9} 頁` },
        { say: '每頁 2 個數字：', eq: `${Array(Math.min(N - 9, 4)).fill(2).join(' + ')}${N - 9 > 4 ? ' + ……' : ''} = ${2 * (N - 9)}` },
        { say: '合起來：', eq: `9 + ${2 * (N - 9)} = ${ans}` },
      ], `一共 ${ans} 個數字。`),
    };
  },
};

const cntCoins = {
  id: 'g1-cnt-coins', theme: '有系統的數', name: '湊錢的方法', level: 3,
  gen(rng) {
    const M = rng.pick([10, 11, 12, 15, 16]);
    const ways = [];
    for (let t = Math.floor(M / 10); t >= 0; t--) for (let f = Math.floor((M - 10 * t) / 5); f >= 0; f--) ways.push([t, f, M - 10 * t - 5 * f]);
    const ans = ways.length;
    const desc = ([t, f, o]) => [t && `10元×${t}`, f && `5元×${f}`, o && `1元×${o}`].filter(Boolean).join('＋');
    return {
      text: `萊德要付 ${M} 元買一支冰淇淋，他有很多 1 元、5 元和 10 元的硬幣。剛好付 ${M} 元，一共有幾種不同的付法？`,
      visual: '',
      choices: nums(rng, ans, [ans + 1, ans - 1, 3, ans + 2], ' 種'),
      answer: String(ans),
      hints: ['從大的硬幣開始想：先用 10 元，再用 5 元，剩下的用 1 元補。', '10 元用 1 個或 0 個；每一種情況，再看 5 元可以用幾個。'],
      explain: `${ways.map(desc).join('；')}。一共 ${ans} 種。`,
      anim: (S) => animSteps(S, ways.map((w, i) => ({ say: i ? '' : '從大的硬幣開始，一種一種列：', eq: `${i + 1}. ${desc(w)}` })), `一共 ${ans} 種付法。`),
    };
  },
};

const cntPath = {
  id: 'g1-cnt-path', theme: '有系統的數', name: '走捷徑', level: 3,
  gen(rng) {
    const [r, c] = rng.pick([[1, 2], [2, 2], [1, 3], [2, 3]]);
    const P = Array.from({ length: r + 1 }, () => Array(c + 1).fill(1));
    for (let i = 1; i <= r; i++) for (let j = 1; j <= c; j++) P[i][j] = P[i - 1][j] + P[i][j - 1];
    const ans = P[r][c];
    return {
      text: `阿奇要從 A 開車到 B 的火災現場，路線圖像棋盤一樣，他只能往右走或往下走（不能繞回頭）。從 A 到 B 一共有幾條不同的路線？`,
      visual: pathGrid(r, c),
      choices: nums(rng, ans, [r + c, r * c, ans - 1, ans + 2], ' 條'),
      answer: String(ans),
      hints: ['在每個路口寫上「走到這裡有幾種方法」。最上面一排和最左邊一排都只有 1 種。', '其他路口的方法數 = 上面路口的數 + 左邊路口的數。'],
      explain: `每個路口的走法 = 上面 + 左邊。一路加到 B，是 ${ans} 條。`,
      async anim(S) {
        const fig = S.html(pathGrid(r, c), 'gfig');
        const u = 60;
        await S.say('最上面一排、最左邊一排，都只有 1 種走法。');
        for (let i = 0; i <= r; i++) for (let j = 0; j <= c; j++) {
          if (i === 0 && j === 0) continue;
          if (i > 0 && j > 0 && i + j === 2) await S.say('其他路口：上面的數加左邊的數。');
          addHL(fig, `<g><circle cx="${30 + j * u}" cy="${30 + i * u}" r="15" fill="#fff" stroke="${i && j ? '#ef5350' : '#42a5f5'}" stroke-width="3"/><text x="${30 + j * u}" y="${36 + i * u}" text-anchor="middle" font-size="17" font-weight="900" fill="#263238">${P[i][j]}</text></g>`);
          sfx('tick');
          await S.wait(550);
        }
        await S.say(`走到 B 一共有 ${ans} 條路線。`);
      },
    };
  },
};

// ================= 主題五：巧算與倒推 =================
const smartSum = {
  id: 'g1-smart-sum', theme: '巧算與倒推', name: '頭尾配對', level: 2,
  gen(rng) {
    const N = rng.pick([8, 10, 12]);
    const ans = (N * (N + 1)) / 2;
    return {
      text: `萊德每天存錢：第 1 天存 1 元，第 2 天存 2 元，第 3 天存 3 元……每天比前一天多存 1 元。存到第 ${N} 天，一共存了多少元？`,
      visual: `<div class="big-num sm">1 + 2 + 3 + … + ${N}</div>`,
      choices: nums(rng, ans, [ans - N, N * N, ans + 1, (N * N) / 2], ' 元'),
      answer: String(ans),
      hints: [`把第一個和最後一個配一對：1 + ${N} = ?。第二個和倒數第二個：2 + ${N - 1} = ?`, `每一對都是 ${N + 1}，一共有 ${N / 2} 對。`],
      explain: `頭尾配對，每對都是 ${N + 1}，有 ${N / 2} 對：${Array(N / 2).fill(N + 1).join(' + ')} = ${ans} 元。`,
      anim: (S) => animSteps(S, [
        ...Array.from({ length: N / 2 }, (_, i) => ({ say: i ? '' : '頭尾配成一對一對：', eq: `${i + 1} + ${N - i} = ${N + 1}` })),
        { say: `${N / 2} 對都是 ${N + 1}：`, eq: `${Array(N / 2).fill(N + 1).join(' + ')} = ${ans}` },
      ], `一共存了 ${ans} 元。`),
    };
  },
};

const smartPuzzle = {
  id: 'g1-smart-puzzle', theme: '巧算與倒推', name: '圖形算式謎', level: 3,
  gen(rng) {
    let a, b;
    do { a = rng.int(3, 15); b = rng.int(1, 9); } while (a <= b);
    const s = a + b, d = a - b;
    return {
      text: `灰灰的祕密算式：⭐ + ⚪ = ${s}，⭐ − ⚪ = ${d}。⭐ 代表多少？`,
      visual: `<div class="eqrows big"><div>⭐ + ⚪ = ${s}</div><div>⭐ − ⚪ = ${d}</div></div>`,
      choices: nums(rng, a, [b, s, d, a + 1], '', 99),
      answer: String(a),
      hints: [`⭐ 比 ⚪ 大 ${d}。如果把 ⭐ 減掉 ${d}，⭐ 和 ⚪ 就一樣大了。`, `${s} − ${d} = ${s - d}，是兩個 ⚪，一個 ⚪ 是 ${b}。`],
      explain: `${s} − ${d} = ${s - d} 是兩個 ⚪，⚪ = ${b}；⭐ = ${b} + ${d} = ${a}。驗算：${a} + ${b} = ${s}。`,
      anim: (S) => animSteps(S, [
        { say: `⭐ 比 ⚪ 多 ${d}，先把多的拿走：`, eq: `${s} − ${d} = ${s - d}` },
        { say: '剩下的是兩個一樣的 ⚪：', eq: `⚪ + ⚪ = ${s - d}，⚪ = ${b}` },
        { say: `⭐ 再加回 ${d}：`, eq: `⭐ = ${b} + ${d} = ${a}` },
        { say: '驗算：', eq: `${a} + ${b} = ${s}，${a} − ${b} = ${d}` },
      ], `⭐ 是 ${a}。`),
    };
  },
};

const smartBack = {
  id: 'g1-smart-back', theme: '巧算與倒推', name: '倒著想', level: 2,
  gen(rng) {
    const a = rng.int(2, 9), b = rng.int(2, 6), c = rng.int(2, 8), left = rng.int(3, 12);
    const orig = left - c + b + a;
    if (orig <= a + b) return smartBack.gen(rng);
    return {
      text: `小礫有一些狗狗餅乾。他先送給阿奇 ${a} 塊，自己又吃了 ${b} 塊，後來萊德再給他 ${c} 塊，現在小礫有 ${left} 塊。小礫原本有幾塊狗狗餅乾？`,
      visual: '',
      choices: nums(rng, orig, [left + a + b + c, left - a - b + c > 0 ? left - a - b + c : orig + 2, orig - 2, left + a + b], ' 塊'),
      answer: String(orig),
      hints: ['從最後往前推：最後一步是「萊德給他」，倒回去要怎麼做？', `給了要倒回去就減，送走或吃掉的倒回去就加。`],
      explain: `倒推：${left} − ${c} = ${left - c}（萊德給之前），+ ${b} = ${left - c + b}（吃之前），+ ${a} = ${orig}（送之前）。`,
      anim: (S) => animSteps(S, [
        { say: `現在有 ${left} 塊。萊德給的 ${c} 塊先拿回去：`, eq: `${left} − ${c} = ${left - c}` },
        { say: `吃掉的 ${b} 塊放回來：`, eq: `${left - c} + ${b} = ${left - c + b}` },
        { say: `送給阿奇的 ${a} 塊也拿回來：`, eq: `${left - c + b} + ${a} = ${orig}` },
      ], `小礫原本有 ${orig} 塊。`),
    };
  },
};

const smartGap = {
  id: 'g1-smart-gap', theme: '巧算與倒推', name: '插旗子', level: 2,
  gen(rng) {
    const n = rng.int(5, 10);
    const circle = rng.chance(0.5);
    const ans = circle ? n : n - 1;
    return {
      text: circle
        ? `${n} 隻狗狗手牽手圍成一個圓圈跳舞。古威市長要在每兩隻相鄰的狗狗中間插一面小旗子。一共要插幾面小旗子？`
        : `${n} 隻狗狗排成一直排。古威市長要在每兩隻相鄰的狗狗中間插一面小旗子，頭尾外面不插。一共要插幾面小旗子？`,
      visual: '',
      choices: nums(rng, ans, [circle ? n - 1 : n, n + 1, ans + 2, n * 2], ' 面'),
      answer: String(ans),
      hints: ['用少一點的狗狗試試看：3 隻狗狗，中間有幾個空隙？', circle ? '圍成圓圈的時候，最後一隻和第一隻也手牽手，中間也有一個空隙。' : '排成一直排，空隙比狗狗少 1 個。'],
      explain: circle ? `圍成一圈，空隙和狗狗一樣多，是 ${n} 個，插 ${n} 面。` : `排成一排，空隙比狗狗少 1，${n} − 1 = ${n - 1} 面。`,
      async anim(S) {
        await S.say('先用 3 隻狗狗試試看：');
        await animSteps(S, [
          { say: '', eq: circle ? '🐶🚩🐶🚩🐶🚩（再回到第一隻）→ 3 面' : '🐶🚩🐶🚩🐶 → 2 面' },
          { say: `現在是 ${n} 隻：`, eq: circle ? `旗子 = 狗狗 = ${n}` : `旗子 = ${n} − 1 = ${n - 1}` },
        ], `要插 ${ans} 面。`);
      },
    };
  },
};

const smartTen = {
  id: 'g1-smart-ten', theme: '巧算與倒推', name: '湊十好朋友', level: 1,
  gen(rng) {
    const pairs = rng.sample([[1, 9], [2, 8], [3, 7], [4, 6]], 2);
    const extra = rng.int(1, 9);
    const list = rng.shuffle([...pairs.flat(), extra]);
    const ans = 20 + extra;
    return {
      text: `毛毛在消防站收集了五桶水，每桶的公升數是：${list.join('、')}。阿奇說：「先找湊成 10 的好朋友，就很好算！」五桶一共幾公升？`,
      visual: `<div class="big-num sm">${list.join(' + ')}</div>`,
      choices: nums(rng, ans, [ans + 1, ans - 1, ans + 10, 20], ' 公升'),
      answer: String(ans),
      hints: ['找找看：哪兩個數加起來剛好是 10？', `${pairs[0][0]} 和 ${pairs[0][1]} 是一對好朋友，還有一對是？`],
      explain: `${pairs[0][0]} + ${pairs[0][1]} = 10，${pairs[1][0]} + ${pairs[1][1]} = 10，10 + 10 + ${extra} = ${ans}。`,
      anim: (S) => animSteps(S, [
        { say: '第一對湊十好朋友：', eq: `${pairs[0][0]} + ${pairs[0][1]} = 10` },
        { say: '第二對：', eq: `${pairs[1][0]} + ${pairs[1][1]} = 10` },
        { say: '再加上剩下的：', eq: `10 + 10 + ${extra} = ${ans}` },
      ], `一共 ${ans} 公升。`),
    };
  },
};

const smartWheel = {
  id: 'g1-smart-wheel', theme: '巧算與倒推', name: '數輪子', level: 3,
  gen(rng) {
    const n = rng.int(3, 7), t = rng.int(1, n - 1), b = n - t;
    const w = 3 * t + 2 * b;
    return {
      text: `冒險灣的車庫裡停了三輪車和腳踏車，一共 ${n} 輛，數一數一共有 ${w} 個輪子。三輪車有幾輛？`,
      visual: '',
      choices: nums(rng, t, [b, w - 2 * n === t ? t + 1 : w - 2 * n, Math.floor(w / 3), n - 1], ' 輛'),
      answer: String(t),
      hints: [`假設 ${n} 輛都是腳踏車，會有幾個輪子？`, `全部當腳踏車是 ${2 * n} 個輪子，比 ${w} 少了 ${w - 2 * n} 個。每輛三輪車多 1 個輪子。`],
      explain: `假設全是腳踏車：${n} × 2 = ${2 * n} 個；多出 ${w} − ${2 * n} = ${w - 2 * n} 個輪子，每輛三輪車多 1 個，所以三輪車有 ${t} 輛。`,
      anim: (S) => animSteps(S, [
        { say: '先假設全部都是腳踏車：', eq: `${n} × 2 = ${2 * n} 個輪子` },
        { say: '實際多了幾個輪子？', eq: `${w} − ${2 * n} = ${w - 2 * n}` },
        { say: '每把一輛腳踏車換成三輪車，就多 1 個輪子：', eq: `三輪車 ${w - 2 * n} 輛` },
        { say: '驗算：', eq: `${t} × 3 + ${b} × 2 = ${w}` },
      ], `三輪車有 ${t} 輛。`),
    };
  },
};

const ALL = [
  patShape, patGrow, patTwo, patBeads, patPyr, patWeek,
  logQueue, logTall, logWho, logGuess, logScale, logAge,
  geoTri, geoSq, geoSeg, geoMatch, geoCube, geoLog,
  cntHand, cntOutfit, cntCards, cntPages, cntCoins, cntPath,
  smartSum, smartPuzzle, smartBack, smartGap, smartTen, smartWheel,
];

// 每一題有三種變化：A（原本的）、B、C，隨機出其中一種
for (const p of ALL) {
  const orig = p.gen, vs = VARIANTS[p.id] || [];
  p.gen = (rng) => {
    const k = rng.int(0, vs.length);
    return k === 0 ? orig(rng) : vs[k - 1](rng);
  };
}

export default ALL;
