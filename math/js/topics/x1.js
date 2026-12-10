// 一年級：課綱補充題型
import { mk, N, T, q, row, table, pup, pups, range, sum } from './xkit.js';

const FRUIT = ['🍎', '🍌', '🍇', '🍓', '🍊'], TOY = ['⚽', '🧸', '🪀', '🚗', '🪁'], ANI = ['🐶', '🐱', '🐰', '🐻', '🐼', '🐸', '🐵'];

// ---------- 一上 ----------
const sortA = mk('1a-sort', '分類與整理', [
  (rng) => {
    const f = rng.int(2, 6), t = rng.int(2, 6);
    const items = rng.shuffle([...range(1, f).map(() => rng.pick(FRUIT)), ...range(1, t).map(() => rng.pick(TOY))]);
    const askF = rng.chance(0.5), ans = askF ? f : t;
    return q({
      text: `${pup(rng)}把桌上的東西分成「水果」和「玩具」兩類。${askF ? '水果' : '玩具'}有幾個？`,
      visual: row(items),
      ...N(rng, ans, [f + t, askF ? t : f], ' 個', 20, 1),
      hint: `先把${askF ? '水果' : '玩具'}圈起來，再一個一個數。`,
      explain: `水果有 ${f} 個，玩具有 ${t} 個，所以${askF ? '水果' : '玩具'}有 ${ans} 個。`,
      steps: ['先分成兩類：', `水果 ${f} 個、玩具 ${t} 個`], end: `${askF ? '水果' : '玩具'}有 ${ans} 個。`,
    });
  },
  (rng) => {
    const kinds = rng.sample(['🔴', '🟦', '🔺', '⭐'], 3), cnt = rng.shuffle([rng.int(1, 2), rng.int(3, 4), rng.int(5, 6)]);
    const items = rng.shuffle(kinds.flatMap((k, i) => Array(cnt[i]).fill(k)));
    const mx = kinds[cnt.indexOf(Math.max(...cnt))];
    return q({
      text: '把這些圖形照形狀分一分，哪一種最多？',
      visual: row(items),
      ...T(rng, mx, [...kinds, '一樣多']),
      hint: '每一種各數一數，再比一比。',
      explain: kinds.map((k, i) => `${k} ${cnt[i]} 個`).join('、') + `，${mx} 最多。`,
      steps: kinds.flatMap((k, i) => [i ? '' : '一種一種數：', `${k} ${cnt[i]} 個`]), end: `${mx} 最多。`,
    });
  },
  (rng) => {
    const [A, B] = rng.shuffle([FRUIT, ANI]);
    const same = rng.sample(A, 3), odd = rng.pick(B), list = rng.shuffle([...same, odd]);
    const nameA = A === FRUIT ? '水果' : '動物';
    return q({
      text: '下面哪一個和其他的不是同一類？',
      visual: row(list),
      ...T(rng, odd, same),
      hint: '想一想，哪三個是同一種東西？',
      explain: `${same.join('、')} 都是${nameA}，${odd} 不是。`,
      steps: ['同一類的：', `${same.join(' ')} 都是${nameA}`, '不一樣的：', odd], end: `答案是 ${odd}。`,
    });
  },
]);

const posA = mk('1a-pos', '上下、左右與前後', [
  (rng) => {
    const list = rng.sample(ANI, 5), i = rng.int(0, 4);
    let j = rng.int(0, 4); while (j === i) j = rng.int(0, 4);
    const ans = i < j ? '左邊' : '右邊';
    return q({
      text: `動物們排成一排（從左邊到右邊）。${list[i]} 在 ${list[j]} 的哪一邊？`,
      visual: row(list),
      ...T(rng, ans, ['左邊', '右邊', '上面', '下面']),
      hint: '用手指從左邊開始，看誰先出現。',
      explain: `${list[i]} 在 ${list[j]} 的${ans}。`,
      steps: ['從左邊看過去：', list.join(' '), '比一比位置：', `${list[i]} 在 ${list[j]} 的${ans}`], end: `答案是${ans}。`,
    });
  },
  (rng) => {
    const shelf = rng.sample([...FRUIT, ...TOY], 3), k = rng.int(0, 2), up = rng.chance(0.5) && k > 0 ? true : k === 2 ? true : false;
    const ans = up ? shelf[k - 1] : shelf[k + 1];
    return q({
      text: `櫃子有三層（看圖）。${shelf[k]} 的${up ? '上面' : '下面'}一層放的是什麼？`,
      visual: `<div class="xshelf">${shelf.map((x) => `<div>${x}</div>`).join('')}</div>`,
      ...T(rng, ans, [...shelf, '什麼都沒有']),
      hint: `先找到 ${shelf[k]}，再往${up ? '上' : '下'}看一層。`,
      explain: `從上面數：${shelf.join('、')}。${shelf[k]} 的${up ? '上面' : '下面'}是 ${ans}。`,
      steps: ['從上到下：', shelf.join('、'), `${up ? '往上' : '往下'}一層：`, ans], end: `答案是 ${ans}。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 9), k = rng.int(2, n - 1), who = pup(rng), front = k - 1, back = n - k;
    const askFront = rng.chance(0.5), ans = askFront ? front : back;
    return q({
      text: `${n} 個小朋友排隊買冰淇淋，${who}排在從前面數來第 ${k} 個。${who}的${askFront ? '前面' : '後面'}有幾個人？`,
      visual: row(range(1, n).map((i) => (i === k ? '⭐' : '🙂'))),
      ...N(rng, ans, [askFront ? k : n - k + 1, askFront ? back : front, n - 1], ' 人', 12),
      hint: '畫一排圓圈，把那個位置圈起來，再數前面或後面。',
      explain: `第 ${k} 個，前面有 ${front} 人，後面有 ${n} − ${k} = ${back} 人。`,
      steps: ['前面：', `${k} − 1 = ${front}`, '後面：', `${n} − ${k} = ${back}`], end: `${askFront ? '前面' : '後面'}有 ${ans} 人。`,
    });
  },
]);

// ---------- 一下 ----------
const statB = mk('1b-stat', '分類與統計', [
  (rng) => {
    const ks = rng.sample(FRUIT, 3), c = rng.sample(range(2, 8), 3), [a, b] = rng.sample([0, 1, 2], 2);
    const real = rng.shuffle(ks.flatMap((k, i) => Array(c[i]).fill(k)));
    const ans = Math.abs(c[a] - c[b]), more = c[a] > c[b] ? ks[a] : ks[b], less = c[a] > c[b] ? ks[b] : ks[a];
    return q({
      text: `把水果分類數一數，${more} 比 ${less} 多幾個？`,
      visual: row(real),
      ...N(rng, ans, [c[a] + c[b], Math.max(c[a], c[b])], ' 個', 20),
      hint: '先把每一種的個數寫在表格裡，再相減。',
      explain: ks.map((k, i) => `${k} ${c[i]} 個`).join('、') + `；${Math.max(c[a], c[b])} − ${Math.min(c[a], c[b])} = ${ans}。`,
      fig: table(ks, [c]),
      steps: ['做成表格：', ks.map((k, i) => `${k} ${c[i]}`).join('　'), '相減：', `${Math.max(c[a], c[b])} − ${Math.min(c[a], c[b])} = ${ans}`], end: `多 ${ans} 個。`,
    });
  },
  (rng) => {
    const ks = rng.sample(['晴天 ☀️', '陰天 ☁️', '雨天 🌧️'], 3), c = rng.shuffle([rng.int(2, 4), rng.int(5, 7), rng.int(8, 10)]);
    const askMin = rng.chance(0.5), v = askMin ? Math.min(...c) : Math.max(...c), ans = ks[c.indexOf(v)];
    return q({
      text: `天天把這個月的天氣記在表格裡。哪一種天氣的天數最${askMin ? '少' : '多'}？`,
      visual: table(ks, [c.map((x) => `${x} 天`)]),
      ...T(rng, ans, [...ks, '一樣多']),
      hint: '比一比表格裡的數字。',
      explain: `${ks.map((k, i) => `${k} ${c[i]} 天`).join('、')}，${ans}最${askMin ? '少' : '多'}。`,
      steps: ['比一比：', c.join('、'), `最${askMin ? '少' : '多'}：`, `${v} 天`], end: `${ans}。`,
    });
  },
  (rng) => {
    const ks = rng.sample(ANI, 3), c = ks.map(() => rng.int(2, 8)), ans = sum(c);
    return q({
      text: `${pup(rng)}記錄來公園玩的動物（看表格）。一共有幾隻動物？`,
      visual: table(ks, [c.map(String)]),
      ...N(rng, ans, [ans - c[0], ans + 1, c[0] + c[1]], ' 隻', 30),
      hint: '把表格裡的數全部加起來。',
      explain: `${c.join(' + ')} = ${ans} 隻。`,
      steps: ['全部加起來：', `${c.join(' + ')} = ${ans}`], end: `一共 ${ans} 隻。`,
    });
  },
]);

const sq = (cells, cols, rows, u = 26) => `<svg class="xsvg" viewBox="0 0 ${cols * u + 4} ${rows * u + 4}" width="${cols * u + 4}">${cells.map(([c, r]) => `<rect x="${c * u + 2}" y="${r * u + 2}" width="${u}" height="${u}" fill="#90caf9" stroke="#1565c0" stroke-width="2"/>`).join('')}</svg>`;
const tileB = mk('1b-tile', '圖形的拼排', [
  (rng) => {
    const w = rng.int(2, 5), h = rng.int(1, 3), ans = w * h;
    const cells = range(0, w * h - 1).map((i) => [i % w, Math.floor(i / w)]);
    return q({
      text: `${pup(rng)}用一樣大的正方形色板拼出這個${w === h ? '大正方形' : '長方形'}。一共用了幾片？`,
      visual: sq(cells, w, h),
      ...N(rng, ans, [w + h, ans + w, 2 * (w + h)], ' 片', 30, 1),
      hint: '一排一排數。',
      explain: `每排 ${w} 片，有 ${h} 排，一共 ${ans} 片。`,
      steps: range(1, h).flatMap((r) => [r === 1 ? '一排一排數：' : '', `第 ${r} 排 ${w} 片`]), end: `一共 ${ans} 片。`,
    });
  },
  (rng) => {
    const pairs = [
      ['把一個正方形沿著對角線剪開，會變成兩個什麼形狀？', '三角形', ['正方形', '長方形', '圓形']],
      ['兩個一樣大的正方形並排在一起（邊對齊），會拼成什麼形狀？', '長方形', ['三角形', '圓形', '更大的正方形']],
      ['四個一樣大的正方形排成兩排、每排兩個，會拼成什麼形狀？', '更大的正方形', ['長方形', '三角形', '圓形']],
      ['把一個長方形從中間直直地剪一刀（剪成一樣大），會變成兩個什麼形狀？', '長方形', ['三角形', '圓形', '星形']],
    ];
    const [t, a, w] = rng.pick(pairs);
    return q({
      text: t, ...T(rng, a, w),
      hint: '拿紙剪剪看、拼拼看。',
      explain: `答案是${a}。`,
      steps: ['動手拼拼看：', a], end: `答案是${a}。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 4), ans = 2 * k;
    return q({
      text: `兩個一樣的三角形可以拼成一個正方形。要拼出 ${k} 個這樣的正方形，需要幾個三角形？`,
      visual: row(range(1, k).map(() => '◩')),
      ...N(rng, ans, [k, k + 2, 4 * k], ' 個', 20, 1),
      hint: '每一個正方形要 2 個三角形。',
      explain: `${k} 個正方形，每個 2 個三角形：2 + 2${k > 2 ? ' + 2' : ''}${k > 3 ? ' + 2' : ''} = ${ans}。`,
      steps: ['每個正方形：', '2 個三角形', `${k} 個正方形：`, `${range(1, k).map(() => 2).join(' + ')} = ${ans}`], end: `${ans} 個。`,
    });
  },
]);

const WK = ['日', '一', '二', '三', '四', '五', '六'];
const dayB = mk('1b-days', '日常時間用語', [
  (rng) => {
    const d = rng.int(0, 6), [word, off] = rng.pick([['明天', 1], ['昨天', -1], ['後天', 2], ['前天', -2]]), ans = `星期${WK[(d + off + 7) % 7]}`;
    return q({
      text: `今天是星期${WK[d]}，${word}是星期幾？`,
      ...T(rng, ans, [-2, -1, 1, 2, 3].map((k) => `星期${WK[(d + k + 7) % 7]}`)),
      hint: `明天是往後 1 天、後天往後 2 天；昨天往前 1 天、前天往前 2 天。`,
      explain: `${word}是往${off > 0 ? '後' : '前'} ${Math.abs(off)} 天，是${ans}。`,
      fig: row(WK.map((w) => w), 'num'),
      steps: ['今天：', `星期${WK[d]}`, `${word}：`, `往${off > 0 ? '後' : '前'} ${Math.abs(off)} 天 → ${ans}`], end: `${ans}。`,
    });
  },
  (rng) => {
    const ev = [['起床刷牙', '早上'], ['吃午餐', '中午'], ['放學回家', '下午'], ['睡覺', '晚上']];
    const pick3 = rng.sample(range(0, 3), 3).sort((a, b) => a - b), first = rng.chance(0.5);
    const ans = ev[first ? pick3[0] : pick3[2]][0];
    return q({
      text: `${pup(rng)}今天做了這些事：${rng.shuffle(pick3.map((i) => ev[i][0])).join('、')}。哪一件事${first ? '最早' : '最晚'}做？`,
      ...T(rng, ans, [...pick3.map((i) => ev[i][0]), ...ev.map((e) => e[0])]),
      hint: '想一想：早上 → 中午 → 下午 → 晚上。',
      explain: pick3.map((i) => `${ev[i][0]}在${ev[i][1]}`).join('、') + `，所以${first ? '最早' : '最晚'}的是「${ans}」。`,
      steps: ['一天的順序：', '早上 → 中午 → 下午 → 晚上', '排一排：', pick3.map((i) => ev[i][0]).join(' → ')], end: `${ans}。`,
    });
  },
  (rng) => {
    const k = rng.int(1, 2), ans = 7 * k;
    return q({
      text: `一個星期有 7 天。${k === 1 ? '一個星期' : '兩個星期'}一共有幾天？`,
      ...N(rng, ans, [k === 1 ? 5 : 7, ans + 1, 10 * k], ' 天', 30, 1),
      hint: '星期日、一、二、三、四、五、六，數一數。',
      explain: k === 1 ? '從星期日到星期六一共 7 天。' : '7 + 7 = 14 天。',
      fig: row(WK.map((w) => w), 'num'),
      steps: k === 1 ? ['數一數：', '日 一 二 三 四 五 六 → 7 天'] : ['一個星期 7 天：', '7 + 7 = 14'], end: `${ans} 天。`,
    });
  },
]);

export default { a: [sortA, posA], b: [statB, tileB, dayB] };
