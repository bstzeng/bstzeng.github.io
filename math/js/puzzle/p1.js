// 益智挑戰・低年級（一、二年級）50 題：每題三種變化，都有「動手試試看」
import { mkZ, Q, ss, range, NAMES, orderQ, matchQ, uniqueTruth, matchMove, matchSvg, STICKS } from './pzkit.js';

const Z = mkZ(1);
const PQ = (rng, o) => ({ ...Q(rng, o), play: o.play });
const pick = (rng, k) => rng.sample(NAMES, k);
const WK = ['日', '一', '二', '三', '四', '五', '六'];

// ======================= 剪剪切切 =======================
const cutRope = Z('rope', '剪剪切切', '剪繩子', 1, [
  (rng) => {
    const n = rng.int(2, 6);
    return PQ(rng, {
      text: `萊德把一條繩子剪了 ${n} 刀（每刀都剪斷），繩子變成幾段？`,
      ans: n + 1, traps: [n, n + 2, n * 2], unit: ' 段',
      hints: ['先想剪 1 刀會變幾段？', '每多剪 1 刀，就多 1 段。'],
      explain: `剪 1 刀變 2 段，剪 ${n} 刀變 ${n + 1} 段：段數比刀數多 1。`,
      steps: ss('剪 1 刀：', '2 段', '剪 2 刀：', '3 段', `剪 ${n} 刀：`, `${n + 1} 段`), end: `${n + 1} 段。`,
      play: { kind: 'rope', len: 10 },
    });
  },
  (rng) => {
    const k = rng.int(3, 8);
    return PQ(rng, {
      text: `毛毛想把一條緞帶剪成 ${k} 段，要剪幾刀？`,
      ans: k - 1, traps: [k, k + 1, k - 2], unit: ' 刀',
      hints: ['剪 1 刀是 2 段。', '刀數比段數少 1。'],
      explain: `${k} 段要剪 ${k - 1} 刀。`,
      steps: ss('段數：', `${k}`, '刀數 = 段數 − 1：', `${k - 1}`), end: `${k - 1} 刀。`,
      play: { kind: 'rope', len: 10 },
    });
  },
  (rng) => {
    const n = rng.int(2, 6);
    return PQ(rng, {
      text: `一條繩子圍成一個圈（頭尾接在一起），剪了 ${n} 刀，變成幾段？`,
      ans: n, traps: [n + 1, n - 1, n + 2], unit: ' 段',
      hints: ['圍成圈的繩子，剪 1 刀只是把圈打開，還是 1 段。', '圈圈的段數和刀數一樣多。'],
      explain: `圍成一圈時，剪 ${n} 刀就是 ${n} 段（不會多 1）。`,
      steps: ss('剪 1 刀：', '打開變 1 段', '剪 2 刀：', '2 段', `剪 ${n} 刀：`, `${n} 段`), end: `${n} 段。`,
      play: { kind: 'rope', len: 12, loop: true },
    });
  },
]);

const saw = Z('saw', '剪剪切切', '鋸木頭', 2, [
  (rng) => {
    const m = rng.int(2, 5), k = rng.int(3, 6);
    return PQ(rng, {
      text: `小礫鋸一刀要 ${m} 分鐘。把一根木頭鋸成 ${k} 段，要幾分鐘？`,
      ans: (k - 1) * m, traps: [k * m, (k + 1) * m, k - 1], unit: ' 分鐘',
      hints: [`鋸成 ${k} 段要鋸幾刀？`, '刀數比段數少 1。'],
      explain: `鋸 ${k - 1} 刀，${k - 1} × ${m} = ${(k - 1) * m} 分鐘。`,
      steps: ss('刀數：', `${k} − 1 = ${k - 1}`, '時間：', `${k - 1} × ${m} = ${(k - 1) * m}`), end: `${(k - 1) * m} 分鐘。`,
      play: { kind: 'rope', len: 8, unit: '段木頭' },
    });
  },
  (rng) => {
    const m = rng.int(2, 5), c = rng.int(2, 5);
    return PQ(rng, {
      text: `小礫鋸一刀要 ${m} 分鐘，鋸了 ${c * m} 分鐘。木頭變成幾段？`,
      ans: c + 1, traps: [c, c + 2, c * m], unit: ' 段',
      hints: [`${c * m} 分鐘鋸了幾刀？`, '段數比刀數多 1。'],
      explain: `鋸了 ${c} 刀，變成 ${c + 1} 段。`,
      steps: ss('刀數：', `${c * m} ÷ ${m} = ${c}`, '段數：', `${c + 1}`), end: `${c + 1} 段。`,
      play: { kind: 'rope', len: 8, unit: '段木頭' },
    });
  },
  (rng) => {
    const k = rng.int(3, 6), t = rng.int(2, 4) * (k - 1);
    return PQ(rng, {
      text: `把木頭鋸成 ${k} 段一共花了 ${t} 分鐘。鋸一刀要幾分鐘？`,
      ans: t / (k - 1), traps: [t / (k - 1) + 1, Math.floor(t / k) || 1, k - 1], unit: ' 分鐘',
      hints: [`鋸成 ${k} 段是鋸了幾刀？`, '總時間 ÷ 刀數。'],
      explain: `${k - 1} 刀花 ${t} 分鐘，每刀 ${t / (k - 1)} 分鐘。`,
      steps: ss('刀數：', `${k - 1}`, '每刀：', `${t} ÷ ${k - 1} = ${t / (k - 1)}`), end: `${t / (k - 1)} 分鐘。`,
      play: { kind: 'rope', len: 8, unit: '段木頭' },
    });
  },
]);

const trees = Z('trees', '剪剪切切', '種樹', 2, [
  (rng) => {
    const d = rng.pick([2, 3, 5]), n = rng.int(3, 6), L = d * n;
    return PQ(rng, {
      text: `一條 ${L} 公尺的小路，從頭到尾每隔 ${d} 公尺種一棵樹（兩頭都要種）。一共種幾棵樹？`,
      ans: n + 1, traps: [n, n - 1, n + 2], unit: ' 棵',
      hints: [`${L} 公尺分成幾個 ${d} 公尺的間隔？`, '兩頭都種，樹比間隔多 1。'],
      explain: `${L} ÷ ${d} = ${n} 個間隔，兩頭都種要 ${n + 1} 棵。`,
      steps: ss('間隔：', `${L} ÷ ${d} = ${n}`, '兩頭都種：', `${n} + 1 = ${n + 1}`), end: `${n + 1} 棵。`,
      play: { kind: 'dots', n, emoji: '🌳', gapLabel: `${d}m` },
    });
  },
  (rng) => {
    const d = rng.pick([2, 3, 5]), n = rng.int(3, 7), L = d * n;
    return PQ(rng, {
      text: `一條 ${L} 公尺的小路，每隔 ${d} 公尺插一面旗子，但是頭和尾都不插。一共插幾面？`,
      ans: n - 1, traps: [n, n + 1, n - 2], unit: ' 面',
      hints: [`先算有幾個間隔：${L} ÷ ${d}。`, '兩頭都不插，比間隔少 1。'],
      explain: `${n} 個間隔，兩頭不插，插 ${n - 1} 面。`,
      steps: ss('間隔：', `${n}`, '兩頭不插：', `${n} − 1 = ${n - 1}`), end: `${n - 1} 面。`,
      play: { kind: 'dots', n, emoji: '🚩', gapLabel: `${d}m` },
    });
  },
  (rng) => {
    const d = rng.pick([2, 3, 4]), n = rng.int(4, 8);
    return PQ(rng, {
      text: `圓形水池一圈 ${d * n} 公尺，每隔 ${d} 公尺放一盆花。一共放幾盆？`,
      ans: n, traps: [n + 1, n - 1, d * n], unit: ' 盆',
      hints: ['圍成一圈，起點和終點是同一個地方。', '一圈的盆數和間隔數一樣。'],
      explain: `${d * n} ÷ ${d} = ${n} 個間隔，圍成一圈就是 ${n} 盆。`,
      steps: ss('間隔：', `${d * n} ÷ ${d} = ${n}`, '一圈：', `${n} 盆`), end: `${n} 盆。`,
      play: { kind: 'dots', n, emoji: '🌷', loop: true, gapLabel: `${d}m` },
    });
  },
]);

const fence = Z('fence', '剪剪切切', '圍籬笆', 2, [
  (rng) => {
    const n = rng.int(3, 8);
    return PQ(rng, {
      text: `阿奇要做一排 ${n} 片的籬笆，每兩片之間和兩頭都要一根柱子。要幾根柱子？`,
      ans: n + 1, traps: [n, n - 1, 2 * n], unit: ' 根',
      hints: ['先畫 1 片：要幾根柱子？', '柱子比籬笆片多 1。'],
      explain: `${n} 片籬笆要 ${n + 1} 根柱子。`,
      steps: ss('1 片：', '2 根', '2 片：', '3 根', `${n} 片：`, `${n + 1} 根`), end: `${n + 1} 根。`,
      play: { kind: 'dots', n, emoji: '🪵', gapLabel: '▭' },
    });
  },
  (rng) => {
    const k = rng.int(3, 6);
    return PQ(rng, {
      text: `正方形花園的四周插柱子，每一邊（含兩個角）都有 ${k} 根。一共有幾根柱子？`,
      ans: 4 * k - 4, traps: [4 * k, 4 * k - 2, 4 * k - 8], unit: ' 根',
      hints: ['四個角的柱子，同時算在兩條邊上。', `${4} × ${k} 再扣掉重複算的 4 個角。`],
      explain: `4 × ${k} = ${4 * k}，角落多算了 4 根，${4 * k} − 4 = ${4 * k - 4}。`,
      steps: ss('每邊加起來：', `4 × ${k} = ${4 * k}`, '角落重複：', '− 4', '一共：', `${4 * k - 4}`), end: `${4 * k - 4} 根。`,
      play: { kind: 'dots', n: 4 * (k - 1), emoji: '📍', loop: true },
    });
  },
  (rng) => {
    const n = rng.int(4, 9);
    return PQ(rng, {
      text: `一排有 ${n} 張椅子，每兩張椅子中間放一盆花。一共放幾盆？`,
      ans: n - 1, traps: [n, n + 1, n - 2], unit: ' 盆',
      hints: ['只放在「中間」，兩頭沒有。', '中間的空隙比椅子少 1。'],
      explain: `${n} 張椅子中間有 ${n - 1} 個空隙。`,
      steps: ss('椅子：', `${n}`, '中間空隙：', `${n - 1}`), end: `${n - 1} 盆。`,
      play: { kind: 'dots', n: n - 1, emoji: '🪑', gapLabel: '🌼' },
    });
  },
]);

const foldPaper = Z('fold', '剪剪切切', '對折紙', 1, [
  (rng) => {
    const k = rng.int(1, 3);
    return PQ(rng, {
      text: `把一張紙對折 ${k} 次，再打開來，折痕把紙分成幾格？`,
      ans: 2 ** k, traps: [2 * k, 2 ** k + 1, k + 1].filter((x) => x !== 2 ** k), unit: ' 格',
      hints: ['對折 1 次是 2 格。', '每對折一次，格數變 2 倍。'],
      explain: `${Array(k).fill(2).join(' × ')} = ${2 ** k} 格。`,
      steps: ss('1 次：', '2 格', '2 次：', '4 格', '3 次：', '8 格'), end: `${2 ** k} 格。`,
      play: { kind: 'fold', mode: 'paper' },
    });
  },
  (rng) => {
    const k = rng.int(2, 3);
    return PQ(rng, {
      text: `把紙對折 ${k} 次後，用打洞機在中間打 1 個洞。打開後紙上有幾個洞？`,
      ans: 2 ** k, traps: [k, 2 ** k - 1, 2 * k + 1].filter((x) => x !== 2 ** k), unit: ' 個',
      hints: [`對折 ${k} 次，紙疊了幾層？`, '每一層都被打到一個洞。'],
      explain: `疊了 ${2 ** k} 層，就有 ${2 ** k} 個洞。`,
      steps: ss('層數：', `${2 ** k}`, '洞：', `${2 ** k}`), end: `${2 ** k} 個。`,
      play: { kind: 'fold', mode: 'paper' },
    });
  },
  (rng) => {
    const g = rng.pick([2, 4, 8]), k = Math.log2(g);
    return PQ(rng, {
      text: `毛毛想把一張紙用折的分成一樣大的 ${g} 格，最少要對折幾次？`,
      ans: k, traps: [g, g / 2 === k ? k + 2 : g / 2, k + 1], unit: ' 次',
      hints: ['對折 1 次是 2 格。', '每多折一次，格數 × 2。'],
      explain: `${range(1, k).map((i) => `${i} 次：${2 ** i} 格`).join('，')}。`,
      steps: range(1, k).map((i) => ({ say: i === 1 ? '一次一次折：' : '', eq: `${i} 次：${2 ** i} 格` })), end: `${k} 次。`,
      play: { kind: 'fold', mode: 'paper' },
    });
  },
]);

const foldRope = Z('foldrope', '剪剪切切', '對折繩子再剪', 3, [
  (rng) => PQ(rng, {
    text: '把一條繩子對折一次，從正中間剪一刀。打開來，繩子變成幾段？',
    ans: 3, traps: [2, 4, 1], unit: ' 段',
    hints: ['對折後有 2 股繩子疊在一起，一刀剪斷 2 股。', '剪斷 2 個地方，就像剪了 2 刀。'],
    explain: '一刀剪斷 2 個地方，等於剪 2 刀，變 3 段。',
    steps: ss('對折：', '2 股', '剪一刀：', '剪斷 2 處', '段數：', '2 + 1 = 3'), end: '3 段。',
    play: { kind: 'fold', mode: 'rope', max: 2 },
  }),
  (rng) => PQ(rng, {
    text: '把一條繩子對折、再對折（一共 2 次），從正中間剪一刀。打開來，繩子變成幾段？',
    ans: 5, traps: [4, 3, 8], unit: ' 段',
    hints: ['對折 2 次後，有 4 股繩子疊在一起。', '剪斷 4 個地方，等於剪 4 刀。'],
    explain: '剪斷 4 處，變成 4 + 1 = 5 段。',
    steps: ss('對折 2 次：', '4 股', '剪一刀：', '剪斷 4 處', '段數：', '4 + 1 = 5'), end: '5 段。',
    play: { kind: 'fold', mode: 'rope', max: 2 },
  }),
  (rng) => {
    const [a] = pick(rng, 1);
    return PQ(rng, {
      text: `${a}把一條繩子對折一次，剪一刀後打開，看到有幾個斷口（被剪開的地方）？`,
      ans: 2, traps: [1, 3, 4], unit: ' 個',
      hints: ['對折後有兩股。', '一刀同時剪斷兩股。'],
      explain: '兩股同時被剪斷，有 2 個斷口。',
      steps: ss('股數：', '2', '斷口：', '2'), end: '2 個。',
      play: { kind: 'fold', mode: 'rope', max: 1 },
    });
  },
]);

const cutGrid = Z('cutgrid', '剪剪切切', '剪紙片', 2, [
  (rng) => {
    const a = rng.int(1, 3), b = rng.int(1, 3);
    return PQ(rng, {
      text: `一張長方形的紙，橫的剪 ${a} 刀、直的剪 ${b} 刀（都從頭剪到尾）。一共變成幾張？`,
      ans: (a + 1) * (b + 1), traps: [a + b + 1, a * b, a + b + 2].filter((x) => x !== (a + 1) * (b + 1)), unit: ' 張',
      hints: [`橫剪 ${a} 刀分成 ${a + 1} 排。`, `直剪 ${b} 刀分成 ${b + 1} 行。`],
      explain: `${a + 1} 排 × ${b + 1} 行 = ${(a + 1) * (b + 1)} 張。`,
      steps: ss('排：', `${a + 1}`, '行：', `${b + 1}`, '張數：', `${(a + 1) * (b + 1)}`), end: `${(a + 1) * (b + 1)} 張。`,
      play: { kind: 'cutgrid' },
    });
  },
  (rng) => {
    const a = rng.int(2, 5);
    return PQ(rng, {
      text: `一張紙只往同一個方向直直的剪 ${a} 刀（每刀都從頭剪到尾），變成幾張？`,
      ans: a + 1, traps: [a, a * 2, a + 2], unit: ' 張',
      hints: ['剪 1 刀變 2 張。', '跟剪繩子一樣。'],
      explain: `${a} 刀變 ${a + 1} 張。`,
      steps: ss('刀數 + 1：', `${a + 1}`), end: `${a + 1} 張。`,
      play: { kind: 'cutgrid' },
    });
  },
  (rng) => {
    const t = rng.pick([4, 6, 9]), opts = { 4: [1, 1], 6: [1, 2], 9: [2, 2] }[t], need = opts[0] + opts[1];
    return PQ(rng, {
      text: `要把一張紙剪成一樣大的 ${t} 張（每刀從頭剪到尾，可以橫剪也可以直剪），最少要剪幾刀？`,
      ans: need, traps: [t - 1, need + 1, t].filter((x) => x !== need), unit: ' 刀',
      hints: ['橫剪、直剪一起用，張數是「排 × 行」。', `${t} = ${opts[0] + 1} × ${opts[1] + 1}。`],
      explain: `橫 ${opts[0]} 刀、直 ${opts[1]} 刀：${opts[0] + 1} × ${opts[1] + 1} = ${t}，共 ${need} 刀。`,
      steps: ss('排成：', `${opts[0] + 1} × ${opts[1] + 1}`, '刀數：', `${opts[0]} + ${opts[1]} = ${need}`), end: `${need} 刀。`,
      play: { kind: 'cutgrid' },
    });
  },
]);

const floors = Z('floors', '剪剪切切', '爬樓梯', 3, [
  (rng) => {
    const t = rng.int(2, 5) * 2, top = rng.int(3, 6), per = t / 2;
    return PQ(rng, {
      text: `天天從 1 樓走到 3 樓要 ${t} 秒。用一樣的速度，從 1 樓走到 ${top} 樓要幾秒？`,
      ans: per * (top - 1), traps: [(t / 3) * top === Math.floor((t / 3) * top) ? (t / 3) * top : per * top, per * top, t * (top - 1)].filter((x) => x !== per * (top - 1)), unit: ' 秒',
      hints: ['1 樓到 3 樓，只爬了 2 層樓梯。', `每層 ${per} 秒。`],
      explain: `1 樓到 ${top} 樓爬 ${top - 1} 層，${top - 1} × ${per} = ${per * (top - 1)} 秒。`,
      steps: ss('1 到 3 樓：', `2 層，${t} 秒`, '每層：', `${per} 秒`, `1 到 ${top} 樓：`, `${top - 1} 層 × ${per} = ${per * (top - 1)}`), end: `${per * (top - 1)} 秒。`,
      play: { kind: 'floors', top: Math.max(top, 3) },
    });
  },
  (rng) => {
    const s = rng.pick([10, 12, 15, 20]), top = rng.int(3, 5);
    return PQ(rng, {
      text: `大樓每層樓梯有 ${s} 階。毛毛從 1 樓走到 ${top} 樓，走了幾階？`,
      ans: s * (top - 1), traps: [s * top, s * (top + 1), s * (top - 2)], unit: ' 階',
      hints: [`1 樓到 ${top} 樓要爬幾層？`, '層數 = 樓數 − 1。'],
      explain: `${top - 1} 層 × ${s} = ${s * (top - 1)} 階。`,
      steps: ss('層數：', `${top - 1}`, '階數：', `${top - 1} × ${s} = ${s * (top - 1)}`), end: `${s * (top - 1)} 階。`,
      play: { kind: 'floors', top, steps: s },
    });
  },
  (rng) => {
    const top = rng.int(4, 7);
    return PQ(rng, {
      text: `灰灰住在 ${top} 樓，每天從 1 樓走上去。他要爬幾層樓梯？`,
      ans: top - 1, traps: [top, top + 1, top - 2], unit: ' 層',
      hints: ['1 樓到 2 樓爬 1 層。', '層數比樓數少 1。'],
      explain: `1 樓到 ${top} 樓爬 ${top - 1} 層。`,
      steps: ss('層數：', `${top} − 1 = ${top - 1}`), end: `${top - 1} 層。`,
      play: { kind: 'floors', top },
    });
  },
]);

// ======================= 想清楚再答 =======================
const queue = Z('queue', '想清楚再答', '排隊', 1, [
  (rng) => {
    const a = rng.int(3, 9), b = rng.int(3, 9), [w] = pick(rng, 1);
    return PQ(rng, {
      text: `狗狗排成一列，${w}從前面數是第 ${a} 個，從後面數是第 ${b} 個。這一列一共有幾隻？`,
      ans: a + b - 1, traps: [a + b, a + b + 1, a + b - 2], unit: ' 隻',
      hints: [`${w}被算了兩次！`, '前面數 + 後面數 − 1。'],
      explain: `${a} + ${b} − 1 = ${a + b - 1}，因為${w}自己算了兩次。`,
      steps: ss('相加：', `${a} + ${b} = ${a + b}`, `${w}重複算：`, '− 1', '一共：', `${a + b - 1}`), end: `${a + b - 1} 隻。`,
      play: { kind: 'tap', items: Array.from({ length: a + b - 1 }, (_, i) => (i === a - 1 ? '🐕' : '🐶')), note: '點一點數數看，藍色帽子的就是牠。' },
    });
  },
  (rng) => {
    const a = rng.int(2, 6), b = rng.int(2, 6), [w] = pick(rng, 1);
    return PQ(rng, {
      text: `${w}排隊，前面有 ${a} 隻狗狗，後面有 ${b} 隻狗狗。這一列一共有幾隻（包括${w}）？`,
      ans: a + b + 1, traps: [a + b, a + b - 1, a + b + 2], unit: ' 隻',
      hints: ['前面的和後面的都沒有包括自己。', '要再加上自己。'],
      explain: `${a} + ${b} + 1 = ${a + b + 1}。`,
      steps: ss('前 + 後：', `${a + b}`, '加上自己：', `${a + b + 1}`), end: `${a + b + 1} 隻。`,
      play: { kind: 'tap', items: Array.from({ length: a + b + 1 }, (_, i) => (i === a ? '🐕' : '🐶')) },
    });
  },
  (rng) => PQ(rng, {
    text: '狗狗排成一列。有一隻前面有 2 隻狗狗；有一隻後面有 2 隻狗狗；有一隻前後都有狗狗。最少有幾隻狗狗？',
    ans: 3, traps: [5, 6, 4], unit: ' 隻',
    hints: ['試試看只排 3 隻，每一句都對嗎？', '同一隻狗狗可以被說好幾次。'],
    explain: '3 隻排一排：第 3 隻前面有 2 隻、第 1 隻後面有 2 隻、第 2 隻前後都有。',
    steps: ss('排 3 隻：', '🐶 🐶 🐶', '第 3 隻：', '前面 2 隻 ✓', '第 1 隻：', '後面 2 隻 ✓', '第 2 隻：', '前後都有 ✓'), end: '最少 3 隻。',
    play: { kind: 'tap', items: ['🐶', '🐶', '🐶', '🐶', '🐶', '🐶'], note: '點幾隻當成在排隊，看看最少要幾隻。' },
  }),
]);

const cats = Z('cats', '想清楚再答', '房間裡的貓', 2, [
  (rng) => PQ(rng, {
    text: '房間有 4 個角，每個角坐 1 隻貓。每隻貓都看到 3 隻貓。房間裡一共有幾隻貓？',
    ans: 4, traps: [12, 16, 7], unit: ' 隻',
    hints: ['每隻貓看到的是其他角落的貓。', '有沒有多出新的貓？'],
    explain: '每隻貓看到的就是另外 3 個角的貓，一共只有 4 隻。',
    steps: ss('4 個角：', '各 1 隻', '看到的 3 隻：', '就是其他角的貓', '一共：', '4 隻'), end: '4 隻。',
    play: { kind: 'tap', items: ['🐱', '🐱', '🐱', '🐱'] },
  }),
  (rng) => {
    const n = rng.int(3, 6);
    return PQ(rng, {
      text: `${n} 隻狗狗圍成一圈，每隻狗狗都看得到其他每一隻。每隻看到幾隻狗狗？一共有幾隻？（回答一共有幾隻）`,
      ans: n, traps: [n * (n - 1), n - 1, n + 1], unit: ' 隻',
      hints: [`每隻看到 ${n - 1} 隻。`, '看到的都是同一群狗狗。'],
      explain: `一共就是 ${n} 隻，每隻看到其他 ${n - 1} 隻。`,
      steps: ss('每隻看到：', `${n - 1} 隻`, '一共：', `${n} 隻`), end: `${n} 隻。`,
      play: { kind: 'tap', items: Array(n).fill('🐶') },
    });
  },
  (rng) => {
    const k = rng.int(2, 4);
    return PQ(rng, {
      text: `一條船上有 ${k} 隻狗狗，每隻狗狗都說：「船上除了我，還有 ${k - 1} 隻狗狗。」船上一共有幾隻狗狗？`,
      ans: k, traps: [k * (k - 1), k - 1, k + 1].filter((x) => x !== k), unit: ' 隻',
      hints: ['每隻說的都是同一群狗狗。', `除了自己還有 ${k - 1} 隻，加上自己。`],
      explain: `${k - 1} + 1 = ${k} 隻。`,
      steps: ss('除了自己：', `${k - 1}`, '加上自己：', `${k}`), end: `${k} 隻。`,
      play: { kind: 'tap', items: Array(k + 2).fill('🐶') },
    });
  },
]);

const third = Z('third', '想清楚再答', '第三個孩子', 1, [
  (rng) => {
    const [w] = pick(rng, 1);
    return PQ(rng, {
      text: `${w}的媽媽有 3 個孩子：老大叫大寶，老二叫二寶。老三叫什麼名字？`,
      ans: w, wrongs: ['三寶', '小寶', '四寶'],
      hints: ['題目第一句說的是「誰」的媽媽？', '答案就在題目裡。'],
      explain: `是${w}的媽媽，所以老三就是${w}。`,
      steps: ss('誰的媽媽？', `${w}的媽媽`, '老三：', w), end: `${w}。`,
      play: { kind: 'tap', items: ['👩', '👦 大寶', '👧 二寶', '❓'] },
    });
  },
  (rng) => {
    const [w] = pick(rng, 1);
    return PQ(rng, {
      text: `「春」「夏」「秋」三隻小狗是${w}家養的。${w}家一共養了 4 隻小狗，第 4 隻叫什麼？（${w}家的小狗都用季節取名）`,
      ans: '冬', wrongs: ['四', '雪', '春'],
      hints: ['春、夏、秋、？', '一年有四個季節。'],
      explain: '春、夏、秋、冬，第 4 隻叫「冬」。',
      steps: ss('季節：', '春、夏、秋、冬'), end: '冬。',
      play: { kind: 'tap', items: ['🌸 春', '☀ 夏', '🍁 秋', '❓'] },
    });
  },
  (rng) => {
    const [w] = pick(rng, 1);
    return PQ(rng, {
      text: `爸爸有 4 個女兒，每個女兒都有 1 個哥哥叫${w}。這一家有幾個孩子？`,
      ans: 5, traps: [8, 4, 9], unit: ' 個',
      hints: ['每個女兒的哥哥是不是同一個人？', '女兒們共用同一個哥哥。'],
      explain: `4 個女兒 + 1 個哥哥${w} = 5 個孩子。`,
      steps: ss('女兒：', '4', '哥哥：', `1（${w}）`, '一共：', '5'), end: '5 個。',
      play: { kind: 'tap', items: ['👧', '👧', '👧', '👧', '👦', '👦', '👦', '👦'] },
    });
  },
]);

const takeApples = Z('take', '想清楚再答', '拿走幾個', 1, [
  (rng) => {
    const a = rng.int(4, 9), b = rng.int(2, a - 1), [w] = pick(rng, 1);
    return PQ(rng, {
      text: `桌上有 ${a} 顆蘋果，${w}拿走了 ${b} 顆。${w}手上有幾顆蘋果？`,
      ans: b, traps: [a - b, a, a + b], unit: ' 顆',
      hints: ['題目問的是「手上」，不是「桌上」。', `${w}拿走的就在手上。`],
      explain: `${w}拿走 ${b} 顆，手上就有 ${b} 顆（桌上剩 ${a - b} 顆）。`,
      steps: ss('拿走：', `${b}`, '手上：', `${b}`), end: `${b} 顆。`,
      play: { kind: 'tap', items: Array(a).fill('🍎'), note: '點一下表示拿走。' },
    });
  },
  (rng) => {
    const a = rng.int(5, 10), b = rng.int(1, 4);
    return PQ(rng, {
      text: `籃子裡有 ${a} 顆蛋，打破了 ${b} 顆，煎了 ${b} 顆（就是打破的那 ${b} 顆），吃了 ${b} 顆。籃子裡還剩幾顆完整的蛋？`,
      ans: a - b, traps: [a - 3 * b > 0 ? a - 3 * b : a - b + 1, a - 2 * b, a], unit: ' 顆',
      hints: ['打破的、煎的、吃的是不是同一批蛋？', '只有打破的那幾顆離開籃子。'],
      explain: `都是同一批 ${b} 顆，所以剩 ${a} − ${b} = ${a - b} 顆。`,
      steps: ss('同一批：', `${b} 顆`, '剩下：', `${a} − ${b} = ${a - b}`), end: `${a - b} 顆。`,
      play: { kind: 'tap', items: Array(a).fill('🥚') },
    });
  },
  (rng) => {
    const a = rng.int(5, 10), b = rng.int(1, 4);
    return PQ(rng, {
      text: `樹上有 ${a} 個果子，掉下來 ${b} 個，又長出新的 ${b} 個。樹上現在有幾個果子？`,
      ans: a, traps: [a - b, a + b, a - 2 * b > 0 ? a - 2 * b : a + 1], unit: ' 個',
      hints: [`少了 ${b} 個，又多了 ${b} 個。`, '一少一多，抵消了。'],
      explain: `${a} − ${b} + ${b} = ${a}。`,
      steps: ss('掉下：', `− ${b}`, '長出：', `+ ${b}`, '現在：', `${a}`), end: `${a} 個。`,
      play: { kind: 'tap', items: Array(a + b).fill('🍊') },
    });
  },
]);

const ages = Z('ages', '想清楚再答', '年齡差', 2, [
  (rng) => {
    const [a, b] = pick(rng, 2), x = rng.int(6, 9), y = rng.int(3, x - 1), n = rng.int(2, 9);
    return PQ(rng, {
      text: `今年${a} ${x} 歲，${b} ${y} 歲。再過 ${n} 年，${a}比${b}大幾歲？`,
      ans: x - y, traps: [x - y + n, n, x + y], unit: ' 歲',
      hints: ['過一年，兩個人都大一歲。', '相差的歲數會變嗎？'],
      explain: `兩人一起長大，永遠差 ${x - y} 歲。`,
      steps: ss('今年差：', `${x} − ${y} = ${x - y}`, `${n} 年後：`, `${x + n} − ${y + n} = ${x - y}`), end: `${x - y} 歲。`,
      play: { kind: 'age', names: [a, b], ages: [x, y] },
    });
  },
  (rng) => {
    const [a, b] = pick(rng, 2), y = rng.int(3, 7), d = rng.int(2, 5), n = rng.int(2, 6);
    return PQ(rng, {
      text: `${a}比${b}大 ${d} 歲。${n} 年後${b} ${y + n} 歲，那時${a}幾歲？`,
      ans: y + n + d, traps: [y + n, y + d, y + n + d + n], unit: ' 歲',
      hints: ['相差的歲數永遠不變。', `${n} 年後還是差 ${d} 歲。`],
      explain: `${y + n} + ${d} = ${y + n + d} 歲。`,
      steps: ss('差：', `${d} 歲`, `${a}：`, `${y + n} + ${d} = ${y + n + d}`), end: `${y + n + d} 歲。`,
      play: { kind: 'age', names: [a, b], ages: [y + d, y] },
    });
  },
  (rng) => {
    const [a] = pick(rng, 1), x = rng.int(6, 9), m = x + rng.int(24, 30);
    return PQ(rng, {
      text: `${a}今年 ${x} 歲，媽媽 ${m} 歲。${a}出生的那一年，媽媽幾歲？`,
      ans: m - x, traps: [m, m - x + 1, x], unit: ' 歲',
      hints: [`${a}出生時是 0 歲，那是 ${x} 年前。`, `媽媽 ${x} 年前幾歲？`],
      explain: `${m} − ${x} = ${m - x} 歲。`,
      steps: ss(`${x} 年前：`, `媽媽 ${m} − ${x} = ${m - x}`), end: `${m - x} 歲。`,
      play: { kind: 'age', names: [a, '媽媽'], ages: [0, m - x] },
    });
  },
]);

const legs = Z('legs', '想清楚再答', '數腳', 1, [
  (rng) => {
    const d = rng.int(2, 5);
    return PQ(rng, {
      text: `萊德帶 ${d} 隻狗狗去散步。大家一共有幾條腿？`,
      ans: 4 * d + 2, traps: [4 * d, 4 * (d + 1), 4 * d + 1], unit: ' 條',
      hints: ['狗狗 4 條腿，萊德是人……', '人只有 2 條腿。'],
      explain: `${d} × 4 + 2 = ${4 * d + 2} 條。`,
      steps: ss('狗狗：', `${d} × 4 = ${4 * d}`, '萊德：', '2', '一共：', `${4 * d + 2}`), end: `${4 * d + 2} 條。`,
      play: { kind: 'tap', items: [...Array(d).fill('🐶'), '🧒'] },
    });
  },
  (rng) => {
    const c = rng.int(2, 5), d = rng.int(1, 3);
    return PQ(rng, {
      text: `院子裡有 ${c} 隻咕咕雞和 ${d} 隻狗狗。一共有幾條腿？`,
      ans: 2 * c + 4 * d, traps: [4 * (c + d), 2 * (c + d), 2 * c + 4 * d + 2], unit: ' 條',
      hints: ['雞 2 條腿，狗 4 條腿。', '分開算再加起來。'],
      explain: `${c} × 2 + ${d} × 4 = ${2 * c + 4 * d}。`,
      steps: ss('雞：', `${2 * c}`, '狗：', `${4 * d}`, '一共：', `${2 * c + 4 * d}`), end: `${2 * c + 4 * d} 條。`,
      play: { kind: 'tap', items: [...Array(c).fill('🐔'), ...Array(d).fill('🐶')] },
    });
  },
  (rng) => {
    const n = rng.int(2, 4);
    return PQ(rng, {
      text: `${n} 張椅子，每張 4 隻腳。每張椅子上坐一隻咕咕雞（2 條腿）。房間裡一共有幾隻「腳」和「腿」？`,
      ans: 6 * n, traps: [4 * n, 2 * n, 8 * n], unit: ' 隻',
      hints: ['椅子腳也要算。', '每組：椅子 4 + 雞 2。'],
      explain: `每組 6，${n} × 6 = ${6 * n}。`,
      steps: ss('每組：', '4 + 2 = 6', '一共：', `${n} × 6 = ${6 * n}`), end: `${6 * n}。`,
      play: { kind: 'tap', items: [...Array(n).fill('🪑'), ...Array(n).fill('🐔')] },
    });
  },
]);

const middle = Z('middle', '想清楚再答', '站在中間', 2, [
  (rng) => {
    const k = rng.int(3, 8), n = 2 * k - 1, [w] = pick(rng, 1);
    return PQ(rng, {
      text: `一排小朋友，${w}從左邊數是第 ${k} 個，從右邊數也是第 ${k} 個。這一排有幾個人？`,
      ans: n, traps: [2 * k, 2 * k + 1, k], unit: ' 個',
      hints: [`${w}站在正中間。`, `左 ${k - 1} 人 + ${w} + 右 ${k - 1} 人。`],
      explain: `${k} + ${k} − 1 = ${n}。`,
      steps: ss('左邊：', `${k - 1} 人`, '右邊：', `${k - 1} 人`, `加上${w}：`, `${n}`), end: `${n} 個。`,
      play: { kind: 'tap', items: Array.from({ length: n }, (_, i) => (i === k - 1 ? '🧒' : '🙂')) },
    });
  },
  (rng) => {
    const n = rng.int(3, 7) * 2 + 1;
    return PQ(rng, {
      text: `樓梯一共有 ${n} 階。灰灰站在正中間那一階，是從下面數第幾階？`,
      ans: (n + 1) / 2, traps: [(n - 1) / 2, (n + 3) / 2, n], unit: ' 階',
      hints: ['正中間：上面和下面的階數一樣多。', `${n} 階，扣掉中間那階，上下各剩幾階？`],
      explain: `上下各 ${(n - 1) / 2} 階，中間是第 ${(n + 1) / 2} 階。`,
      steps: ss('上下各：', `${(n - 1) / 2}`, '中間：', `第 ${(n + 1) / 2} 階`), end: `第 ${(n + 1) / 2} 階。`,
      play: { kind: 'tap', items: Array(n).fill('▭') },
    });
  },
  (rng) => {
    const n = rng.int(6, 12), x = rng.int(2, n - 1);
    return PQ(rng, {
      text: `一排有 ${n} 個人。阿奇從前面數是第 ${x} 個，從後面數是第幾個？`,
      ans: n - x + 1, traps: [n - x, n - x + 2, x], unit: ' 個',
      hints: ['前面數 + 後面數 = 人數 + 1。', `${n} + 1 − ${x}。`],
      explain: `${n} − ${x} + 1 = ${n - x + 1}。`,
      steps: ss('阿奇後面：', `${n - x} 人`, '從後面數：', `第 ${n - x + 1} 個`), end: `第 ${n - x + 1} 個。`,
      play: { kind: 'tap', items: Array.from({ length: n }, (_, i) => (i === x - 1 ? '🐕' : '🙂')) },
    });
  },
]);

const weekday = Z('weekday', '想清楚再答', '星期幾', 1, [
  (rng) => {
    const w = rng.int(0, 6), k = rng.int(2, 6);
    return PQ(rng, {
      text: `今天是星期${WK[w]}，再過 ${k} 天是星期幾？`,
      ans: `星期${WK[(w + k) % 7]}`, wrongs: WK.map((x) => `星期${x}`),
      hints: ['一天一天往後數。', '星期六的下一天是星期日。'],
      explain: `往後數 ${k} 天：星期${WK[(w + k) % 7]}。`,
      steps: range(1, k).map((i) => ({ say: i === 1 ? '往後數：' : '', eq: `${i} 天後：星期${WK[(w + i) % 7]}` })), end: `星期${WK[(w + k) % 7]}。`,
      play: { kind: 'week', start: w },
    });
  },
  (rng) => {
    const w = rng.int(0, 6);
    return PQ(rng, {
      text: `昨天是星期${WK[w]}，那明天是星期幾？`,
      ans: `星期${WK[(w + 2) % 7]}`, wrongs: WK.map((x) => `星期${x}`),
      hints: ['昨天的下一天是今天。', '今天的下一天是明天：往後 2 天。'],
      explain: `今天星期${WK[(w + 1) % 7]}，明天星期${WK[(w + 2) % 7]}。`,
      steps: ss('今天：', `星期${WK[(w + 1) % 7]}`, '明天：', `星期${WK[(w + 2) % 7]}`), end: `星期${WK[(w + 2) % 7]}。`,
      play: { kind: 'week', start: w },
    });
  },
  (rng) => {
    const w = rng.int(0, 6), k = 7 * rng.int(1, 3);
    return PQ(rng, {
      text: `今天是星期${WK[w]}，再過 ${k} 天是星期幾？`,
      ans: `星期${WK[w]}`, wrongs: WK.map((x) => `星期${x}`),
      hints: ['一個星期是 7 天。', `${k} 天剛好是 ${k / 7} 個星期。`],
      explain: `${k} 天 = ${k / 7} 個星期，又回到星期${WK[w]}。`,
      steps: ss('7 天一輪：', `${k} = 7 × ${k / 7}`, '答案：', `星期${WK[w]}`), end: `星期${WK[w]}。`,
      play: { kind: 'week', start: w },
    });
  },
]);

const dice = Z('dice', '想清楚再答', '骰子的對面', 2, [
  (rng) => {
    const t = rng.int(1, 6);
    return PQ(rng, {
      text: `骰子對面的兩個點數加起來都是 7。骰子上面是 ${t} 點，下面（貼著桌子）是幾點？`,
      ans: 7 - t, traps: [t, (7 - t) % 6 + 1, 6].filter((x) => x !== 7 - t), unit: ' 點',
      hints: ['上面和下面是對面。', `7 − ${t}。`],
      explain: `7 − ${t} = ${7 - t}。`,
      steps: ss('對面和：', '7', '下面：', `7 − ${t} = ${7 - t}`), end: `${7 - t} 點。`,
      play: { kind: 'dice', top: t },
    });
  },
  (rng) => {
    const t = rng.int(1, 6);
    return PQ(rng, {
      text: `骰子上面是 ${t} 點。上面和下面的點數加起來是多少？`,
      ans: 7, traps: [6, 8, 2 * t === 7 ? 5 : 2 * t], unit: '',
      hints: ['上下是對面。', '骰子對面加起來都一樣。'],
      explain: '對面加起來都是 7。',
      steps: ss('對面：', '1↔6、2↔5、3↔4', '和：', '7'), end: '7。',
      play: { kind: 'dice', top: t },
    });
  },
  (rng) => {
    const k = rng.int(2, 4);
    return PQ(rng, {
      text: `把 ${k} 顆骰子疊成一疊。每一顆的上面加下面都是 7。所有「上面和下面」的點數加起來是多少？`,
      ans: 7 * k, traps: [6 * k, 7 * k - 1, 7], unit: '',
      hints: ['每一顆的上 + 下 = 7。', `有 ${k} 顆。`],
      explain: `${k} × 7 = ${7 * k}。`,
      steps: ss('每顆：', '7', `${k} 顆：`, `${7 * k}`), end: `${7 * k}。`,
      play: { kind: 'dice', top: 1 },
    });
  },
]);

const socks = Z('socks', '想清楚再答', '最倒楣的拿法', 3, [
  (rng) => {
    const k = rng.int(2, 4), cols = ['🔴', '⚪', '🔵', '🟢'].slice(0, k), cn = ['紅', '白', '藍', '綠'].slice(0, k);
    return PQ(rng, {
      text: `抽屜裡有很多${cn.join('、')}襪子（各 ${k} 種顏色很多隻），閉著眼睛拿。最少拿幾隻，才能保證有兩隻同顏色？`,
      ans: k + 1, traps: [k, 2 * k, 2], unit: ' 隻',
      hints: ['想想「最倒楣」：每次都拿到不一樣的顏色。', `拿了 ${k} 隻都不同色，下一隻一定會同色。`],
      explain: `最倒楣先拿到 ${k} 種顏色各 1 隻，再拿 1 隻一定同色：${k + 1} 隻。`,
      steps: ss('最倒楣：', `${k} 隻都不同色`, '再拿 1 隻：', `${k + 1}`), end: `${k + 1} 隻。`,
      play: { kind: 'bag', colors: cols },
    });
  },
  (rng) => {
    const r = rng.int(3, 6), b = rng.int(3, 6);
    return PQ(rng, {
      text: `盒子裡有 ${r} 顆紅球、${b} 顆藍球。閉著眼睛拿，最少拿幾顆才能保證拿到紅球？`,
      ans: b + 1, traps: [r + 1, 2, b].filter((x) => x !== b + 1), unit: ' 顆',
      hints: ['最倒楣：先把藍球全拿光。', `藍球有 ${b} 顆。`],
      explain: `最倒楣拿完 ${b} 顆藍球，再拿 1 顆一定是紅的：${b + 1} 顆。`,
      steps: ss('最倒楣：', `先拿光 ${b} 顆藍球`, '再 1 顆：', `${b + 1}`), end: `${b + 1} 顆。`,
      play: { kind: 'bag', colors: [...Array(r).fill('🔴'), ...Array(b).fill('🔵')], unit: '顆' },
    });
  },
  (rng) => {
    const n = rng.int(3, 6);
    return PQ(rng, {
      text: `${n + 1} 隻狗狗要住進 ${n} 間狗屋。一定有一間狗屋至少住幾隻？`,
      ans: 2, traps: [1, 3, n], unit: ' 隻',
      hints: ['先每間住 1 隻。', '還剩幾隻？'],
      explain: `每間先住 1 隻，用掉 ${n} 隻，剩 1 隻一定要跟別人擠：至少 2 隻。`,
      steps: ss('每間 1 隻：', `${n} 隻`, '剩下：', '1 隻', '至少：', '2 隻'), end: '2 隻。',
      play: { kind: 'tap', items: [...Array(n).fill('🏠'), ...Array(n + 1).fill('🐶')] },
    });
  },
]);

const handshake = Z('shake', '想清楚再答', '握手', 2, [
  (rng) => {
    const n = rng.int(3, 5), ns = pick(rng, n);
    return PQ(rng, {
      text: `${ns.join('、')}見面，每兩個人都握一次手。一共握幾次？`,
      ans: (n * (n - 1)) / 2, traps: [n * (n - 1), n, n + 1].filter((x) => x !== (n * (n - 1)) / 2), unit: ' 次',
      hints: [`第一個人跟其他 ${n - 1} 人握手。`, '握過的不要再算一次。'],
      explain: `${range(1, n - 1).reverse().join(' + ')} = ${(n * (n - 1)) / 2} 次。`,
      steps: range(1, n - 1).map((i) => ({ say: i === 1 ? '一個一個算新的握手：' : '', eq: `${ns[i - 1]}：${n - i} 次` })), end: `${(n * (n - 1)) / 2} 次。`,
      play: { kind: 'connect', names: ns },
    });
  },
  (rng) => {
    const n = rng.int(3, 6), ns = pick(rng, n);
    return PQ(rng, {
      text: `${n} 隻狗狗圍成一圈，每隻只跟左右兩邊的狗狗握手。一共握幾次？`,
      ans: n, traps: [2 * n, n - 1, (n * (n - 1)) / 2].filter((x) => x !== n), unit: ' 次',
      hints: ['畫出圈圈，相鄰的連一條線。', '每條線就是一次握手。'],
      explain: `圍成一圈有 ${n} 條相鄰的線：${n} 次。`,
      steps: ss('相鄰的線：', `${n} 條`), end: `${n} 次。`,
      play: { kind: 'connect', names: ns },
    });
  },
  (rng) => {
    const n = rng.int(4, 5), ns = pick(rng, n);
    return PQ(rng, {
      text: `${ns.join('、')}每兩個人互送一張卡片（兩人互相送，各送一張）。一共送了幾張卡片？`,
      ans: n * (n - 1), traps: [(n * (n - 1)) / 2, n * n, n], unit: ' 張',
      hints: [`每個人送給其他 ${n - 1} 人。`, '送卡片是兩個人各送一張，跟握手不一樣。'],
      explain: `${n} × ${n - 1} = ${n * (n - 1)} 張。`,
      steps: ss('每人送：', `${n - 1}`, '一共：', `${n} × ${n - 1} = ${n * (n - 1)}`), end: `${n * (n - 1)} 張。`,
      play: { kind: 'connect', names: ns },
    });
  },
]);

// ======================= 推理偵探 =======================
const tallest = Z('tall', '推理偵探', '比高矮', 1, [
  (rng) => {
    const [a, b, c] = pick(rng, 3);
    return PQ(rng, {
      text: `${a}比${b}高，${b}比${c}高。誰最矮？`,
      ans: c, wrongs: [a, b, '猜不出來'],
      hints: ['把三個人排一排，從高到矮。', `${a} > ${b} > ？`],
      explain: `${a} > ${b} > ${c}，${c}最矮。`,
      steps: ss('排起來：', `${a} > ${b} > ${c}`), end: `${c}。`,
      play: { kind: 'slots', slots: ['最高', '中間', '最矮'], chips: [a, b, c] },
    });
  },
  (rng) => {
    const [a, b, c] = pick(rng, 3);
    return PQ(rng, {
      text: `${a}比${b}重，${c}比${a}重。誰最重？`,
      ans: c, wrongs: [a, b, '猜不出來'],
      hints: [`${c}比${a}重，${a}又比${b}重。`, '排一排看看。'],
      explain: `${c} > ${a} > ${b}，${c}最重。`,
      steps: ss('排起來：', `${c} > ${a} > ${b}`), end: `${c}。`,
      play: { kind: 'balance', items: [{ n: a, w: 2 }, { n: b, w: 1 }, { n: c, w: 3 }] },
    });
  },
  (rng) => {
    const [a, b, c, d] = pick(rng, 4);
    return PQ(rng, {
      text: `跑步比賽：${a}比${b}快，${c}比${a}快，${b}比${d}快。誰跑第一名？`,
      ans: c, wrongs: [a, b, d],
      hints: ['一條一條排上去。', `${c} > ${a} > ${b} > ？`],
      explain: `${c} > ${a} > ${b} > ${d}，第一名是${c}。`,
      steps: ss('排起來：', `${c} > ${a} > ${b} > ${d}`), end: `${c}。`,
      play: { kind: 'slots', slots: ['第1名', '第2名', '第3名', '第4名'], chips: [a, b, c, d] },
    });
  },
]);

function liarLow(rng, mode) {
  for (;;) {
    const ps = pick(rng, 3);
    const kinds = [(a) => [`「是${ps[a]}。」`, (c) => c === a], (a) => [`「不是${ps[a]}。」`, (c) => c !== a], (a, me) => ['「不是我。」', (c) => c !== me]];
    const st = ps.map((_, me) => rng.pick(kinds)(rng.int(0, 2), me));
    const r = uniqueTruth(3, [0, 1, 2], st.map((x) => x[1]), mode);
    if (!r) continue;
    return PQ(rng, {
      text: `花瓶被打破了，是 ${ps.join('、')} 其中一個打破的。${ps.map((p, i) => `${p}說：${st[i][0]}`).join('')}三句話裡${mode === 'oneTrue' ? '只有一句是真話' : '只有一句是假話'}。是誰打破的？`,
      ans: ps[r.c], wrongs: [...ps, '猜不出來'],
      hints: ['一個一個假設看看。', `看哪一種假設，剛好只有一句${mode === 'oneTrue' ? '真話' : '假話'}。`],
      explain: `假設是${ps[r.c]}：${ps.map((p, i) => `${p}${r.truth(r.c)[i] ? '真' : '假'}`).join('、')}，剛好符合。`,
      steps: ps.map((p, c) => ({ say: c ? '' : '一個一個假設：', eq: `${p}：真話 ${r.truth(c).filter(Boolean).length} 句 ${c === r.c ? '✓' : '✗'}` })), end: `是${ps[r.c]}。`,
      play: { kind: 'suppose', names: ps, stmts: ps.map((p, i) => ({ who: p, text: st[i][0], f: st[i][1] })), ask: '點一個人，假設是他打破的。' },
    });
  }
}
const liar = Z('liar', '推理偵探', '誰打破花瓶', 3, [
  (rng) => liarLow(rng, 'oneTrue'),
  (rng) => liarLow(rng, 'oneFalse'),
  (rng) => {
    const [a, b] = pick(rng, 2);
    return PQ(rng, {
      text: `${a}和${b}一個總是說真話，一個總是說謊。${a}說：「我們兩個都說謊。」誰說真話？`,
      ans: b, wrongs: [a, '兩個都說真話', '兩個都說謊'],
      hints: [`如果${a}說真話，那他說「都說謊」就矛盾了。`, `所以${a}說謊。`],
      explain: `${a}不可能說真話（說真話的人不會說自己說謊），所以${a}說謊、${b}說真話。`,
      steps: ss(`假設${a}說真話：`, '自己也說謊 → 矛盾 ✗', `所以${a}說謊：`, `${b}說真話 ✓`), end: `${b}。`,
      play: { kind: 'suppose', names: [a, b], stmts: [{ who: a, text: '「我們兩個都說謊。」', f: (c) => false }], ask: `點「說真話的人」看看${a}那句話是真是假。` },
    });
  },
]);

const guessNum = Z('guess', '推理偵探', '猜數字', 1, [
  (rng) => {
    for (;;) {
      const lo = rng.int(1, 12), hi = lo + rng.int(3, 6), even = rng.chance(0.5);
      const list = range(lo + 1, hi - 1).filter((x) => (x % 2 === 0) === even);
      if (list.length !== 1) continue;
      return PQ(rng, {
        text: `萊德心裡想一個數：比 ${lo} 大、比 ${hi} 小，而且是${even ? '雙數' : '單數'}。是多少？`,
        ans: list[0], traps: range(lo + 1, hi - 1).filter((x) => x !== list[0]).concat([lo, hi]),
        hints: [`比 ${lo} 大比 ${hi} 小：${range(lo + 1, hi - 1).join('、')}。`, `其中${even ? '雙數' : '單數'}是哪個？`],
        explain: `${range(lo + 1, hi - 1).join('、')} 中只有 ${list[0]} 是${even ? '雙數' : '單數'}。`,
        steps: ss('範圍：', range(lo + 1, hi - 1).join('、'), even ? '雙數：' : '單數：', `${list[0]}`), end: `${list[0]}。`,
        play: { kind: 'cross', from: Math.max(1, lo - 1), to: hi + 1 },
      });
    }
  },
  (rng) => {
    for (;;) {
      const t = rng.int(1, 3) * 5 + rng.pick([0, 5]), lo = t - rng.int(3, 7), hi = t + rng.int(3, 7);
      const list = range(lo + 1, hi - 1).filter((x) => x % 5 === 0);
      if (list.length !== 1 || lo < 0) continue;
      return PQ(rng, {
        text: `毛毛想一個數：比 ${lo} 大、比 ${hi} 小，而且個位數是 0 或 5。是多少？`,
        ans: list[0], traps: [lo, hi, list[0] + 1, list[0] - 1],
        hints: [`先列出 ${lo + 1}～${hi - 1}。`, '找個位是 0 或 5 的。'],
        explain: `只有 ${list[0]} 符合。`,
        steps: ss('範圍：', range(lo + 1, hi - 1).join('、'), '個位 0 或 5：', `${list[0]}`), end: `${list[0]}。`,
        play: { kind: 'cross', from: lo, to: hi },
      });
    }
  },
  (rng) => {
    const a = rng.int(1, 4), b = rng.int(a + 1, 9), n = 10 * a + b;
    return PQ(rng, {
      text: `一個兩位數，十位數是 ${a}，個位數比十位數大 ${b - a}。這個數是多少？`,
      ans: n, traps: [10 * b + a, a + b, n + 10], max: 99,
      hints: [`十位是 ${a}。`, `個位是 ${a} + ${b - a} = ${b}。`],
      explain: `十位 ${a}、個位 ${b}：${n}。`,
      steps: ss('十位：', `${a}`, '個位：', `${b}`, '數：', `${n}`), end: `${n}。`,
      play: { kind: 'cross', from: 10 * a, to: 10 * a + 9 },
    });
  },
]);

const seats = Z('seat', '推理偵探', '誰坐哪裡', 2, [
  (rng) => orderPlay(orderQ(rng, {
    n: 3, items: NAMES, story: (x) => `${x}坐成一排（從左到右）。`,
    before: (a, b) => `${a}坐在${b}的左邊`, next: (a, b) => `${a}坐在${b}右邊隔壁`, isnt: (a, k) => `${a}不坐第 ${k + 1} 個位子`, gap: (a, b) => `${a}和${b}中間隔一個人`,
    ask: (k) => `從左邊數第 ${k + 1} 個是誰？`, label: (i) => `第 ${i + 1} 個：`,
  }), (i) => `第${i + 1}個`),
  (rng) => orderPlay(orderQ(rng, {
    n: 3, items: NAMES, story: (x) => `${x}排隊買冰淇淋。`,
    before: (a, b) => `${a}排在${b}前面`, next: (a, b) => `${a}緊跟在${b}後面`, isnt: (a, k) => `${a}不是第 ${k + 1} 個`,
    ask: (k) => `第 ${k + 1} 個是誰？`, label: (i) => `第 ${i + 1} 個：`,
  }), (i) => `第${i + 1}個`),
  (rng) => orderPlay(orderQ(rng, {
    n: 4, items: NAMES, story: (x) => `${x}住在同一棟樓的 1 到 4 樓，每層住一個。`,
    before: (a, b) => `${a}住得比${b}低`, next: (a, b) => `${a}住在${b}的樓上一層`, isnt: (a, k) => `${a}不住 ${k + 1} 樓`,
    ask: (k) => `${k + 1} 樓住誰？`, label: (i) => `${i + 1} 樓：`,
  }), (i) => `${i + 1}樓`),
]);
function orderPlay(q, lab) {
  return { ...q, play: { kind: 'slots', slots: range(0, q.meta.n - 1).map(lab), chips: q.meta.items } };
}
function matchPlay(q) {
  return { ...q, play: { kind: 'grid', rows: q.meta.ps, cols: q.meta.ts } };
}

const swapFruit = Z('swap', '推理偵探', '換換看', 2, [
  (rng) => {
    const a = rng.int(2, 3), b = rng.int(2, 3);
    return PQ(rng, {
      text: `1 顆蘋果可以換 ${a} 顆橘子，1 顆橘子可以換 ${b} 顆草莓。1 顆蘋果可以換幾顆草莓？`,
      ans: a * b, traps: [a + b, a * b + 1, a * b - 1], unit: ' 顆',
      hints: [`蘋果先換成 ${a} 顆橘子。`, `每顆橘子再換 ${b} 顆草莓。`],
      explain: `${a} × ${b} = ${a * b} 顆草莓。`,
      steps: ss('🍎 → 🍊：', `${a} 顆`, '🍊 → 🍓：', `${a} × ${b} = ${a * b}`), end: `${a * b} 顆。`,
      play: { kind: 'exchange', start: '🍎', rules: [['🍎', a, '🍊'], ['🍊', b, '🍓']] },
    });
  },
  (rng) => {
    const a = rng.int(2, 4), n = rng.int(2, 3);
    return PQ(rng, {
      text: `天平上，1 隻小狗玩偶和 ${a} 顆積木一樣重。${n} 隻小狗玩偶和幾顆積木一樣重？`,
      ans: a * n, traps: [a + n, a, a * n + 1], unit: ' 顆',
      hints: [`每隻玩偶 = ${a} 顆積木。`, `有 ${n} 隻。`],
      explain: `${n} × ${a} = ${a * n} 顆。`,
      steps: ss('每隻：', `${a} 顆`, `${n} 隻：`, `${a * n} 顆`), end: `${a * n} 顆。`,
      play: { kind: 'exchange', start: '🐶', rules: [['🐶', a, '🧱']] },
    });
  },
  (rng) => {
    const b = rng.int(2, 4);
    return PQ(rng, {
      text: `1 個漢堡的錢可以買 2 杯果汁，1 杯果汁的錢可以買 ${b} 顆糖果。1 個漢堡的錢可以買幾顆糖果？`,
      ans: 2 * b, traps: [2 + b, b, 2 * b + 2], unit: ' 顆',
      hints: ['漢堡先換成果汁。', '果汁再換成糖果。'],
      explain: `2 × ${b} = ${2 * b} 顆。`,
      steps: ss('🍔 → 🧃：', '2 杯', '🧃 → 🍬：', `2 × ${b} = ${2 * b}`), end: `${2 * b} 顆。`,
      play: { kind: 'exchange', start: '🍔', rules: [['🍔', 2, '🧃'], ['🧃', b, '🍬']] },
    });
  },
]);

const family = Z('family', '推理偵探', '一家人', 3, [
  (rng) => PQ(rng, {
    text: '兩個爸爸和兩個兒子一起去釣魚，每人釣到 1 條魚，一共只有 3 條魚。怎麼可能？他們最少有幾個人？',
    ans: 3, traps: [4, 2, 5], unit: ' 個',
    hints: ['一個人可以同時是爸爸，也是兒子嗎？', '爺爺、爸爸、孫子。'],
    explain: '爺爺、爸爸、孫子：爺爺和爸爸是兩個爸爸，爸爸和孫子是兩個兒子。一共 3 人。',
    steps: ss('爺爺：', '是爸爸', '爸爸：', '是爸爸也是兒子', '孫子：', '是兒子', '一共：', '3 人'), end: '3 個。',
    play: { kind: 'tap', items: ['👴', '👨', '👦', '🧒'] },
  }),
  (rng) => {
    const k = rng.int(2, 4);
    return PQ(rng, {
      text: `毛毛家有爸爸、媽媽和 ${k} 個兒子，每個兒子都有 1 個妹妹（是同一個妹妹）。這一家一共有幾個人？`,
      ans: k + 3, traps: [2 * k + 2, k + 2, 2 * k + 3], unit: ' 個',
      hints: ['妹妹是同一個人。', `爸爸 + 媽媽 + ${k} 個兒子 + 1 個妹妹。`],
      explain: `2 + ${k} + 1 = ${k + 3} 人。`,
      steps: ss('爸媽：', '2', '兒子：', `${k}`, '妹妹：', '1', '一共：', `${k + 3}`), end: `${k + 3} 個。`,
      play: { kind: 'tap', items: ['👨', '👩', ...Array(k).fill('👦'), ...Array(k).fill('👧')] },
    });
  },
  (rng) => {
    const [a] = pick(rng, 1);
    return PQ(rng, {
      text: `${a}的爸爸的爸爸，是${a}的什麼人？`,
      ans: '爺爺', wrongs: ['外公', '叔叔', '舅舅'],
      hints: ['爸爸的爸爸。', '媽媽的爸爸叫外公。'],
      explain: '爸爸的爸爸是爺爺。',
      steps: ss('爸爸的爸爸：', '爺爺', '媽媽的爸爸：', '外公'), end: '爺爺。',
      play: { kind: 'tap', items: ['👴', '👨', '🧒'] },
    });
  },
]);

const race = Z('race', '推理偵探', '賽跑名次', 2, [
  (rng) => {
    const [a] = pick(rng, 1), k = rng.int(2, 4);
    return PQ(rng, {
      text: `賽跑時，${a}超過了第 ${k} 名。${a}現在是第幾名？`,
      ans: k, traps: [k - 1, k + 1, 1].filter((x) => x !== k), unit: ' 名',
      hints: ['超過第 ' + k + ' 名，就是取代了他的位置。', '前面還有幾個人？'],
      explain: `取代了第 ${k} 名的位置，${a}現在是第 ${k} 名。`,
      steps: ss('超過誰：', `第 ${k} 名`, '取代：', `第 ${k} 名`), end: `第 ${k} 名。`,
      play: { kind: 'slots', slots: range(1, k + 1).map((i) => `第${i}名`), chips: [a, ...range(1, k).map((i) => `${['甲', '乙', '丙', '丁', '戊'][i - 1]}`)] },
    });
  },
  (rng) => {
    const [a] = pick(rng, 1), n = rng.int(5, 9);
    return PQ(rng, {
      text: `${n} 個人賽跑，${a}超過了最後一名。${a}原本是第幾名？`,
      ans: '不可能，最後一名後面沒有人', wrongs: [`第 ${n - 1} 名`, `第 ${n} 名`, '第 1 名'],
      hints: ['要超過一個人，你要在他的後面。', '最後一名後面還有人嗎？'],
      explain: '最後一名後面沒有人，所以不可能「超過最後一名」。',
      steps: ss('最後一名：', '後面沒有人', '所以：', '不可能'), end: '不可能。',
      play: { kind: 'tap', items: Array(n).fill('🏃') },
    });
  },
  (rng) => {
    const [a, b] = pick(rng, 2), n = rng.int(6, 10), k = rng.int(2, n - 1);
    return PQ(rng, {
      text: `${n} 個人比賽，${a}是第 ${k} 名。${a}後面有幾個人？`,
      ans: n - k, traps: [n - k + 1, k - 1, k], unit: ' 個',
      hints: [`${a}前面有 ${k - 1} 個人。`, '全部扣掉前面和自己。'],
      explain: `${n} − ${k} = ${n - k} 個人。${b ? '' : ''}`,
      steps: ss('前面：', `${k - 1}`, '自己：', '1', '後面：', `${n} − ${k} = ${n - k}`), end: `${n - k} 個。`,
      play: { kind: 'tap', items: Array.from({ length: n }, (_, i) => (i === k - 1 ? '🐕' : '🏃')) },
    });
  },
]);

const colorMatch = Z('match', '推理偵探', '配對推理', 3, [
  (rng) => matchPlay(matchQ(rng, {
    n: 3, people: NAMES, things: ['紅色', '藍色', '黃色', '綠色'],
    story: (p, t) => `${p}各有一頂不同顏色的帽子：${t}。`,
    not: (p, t) => `${p}的帽子不是${t}`, is: (p, t) => `${p}的帽子是${t}`, ask: (p) => `${p}的帽子是什麼顏色？`, askT: (t) => `誰的帽子是${t}？`,
  })),
  (rng) => matchPlay(matchQ(rng, {
    n: 3, people: NAMES, things: ['蘋果', '香蕉', '葡萄', '西瓜'],
    story: (p, t) => `${p}各喜歡一種水果：${t}（都不一樣）。`,
    not: (p, t) => `${p}不喜歡${t}`, is: (p, t) => `${p}喜歡${t}`, ask: (p) => `${p}喜歡什麼水果？`, askT: (t) => `誰喜歡${t}？`,
  })),
  (rng) => matchPlay(matchQ(rng, {
    n: 3, people: NAMES, things: ['救火車', '警車', '直升機', '推土機'],
    story: (p, t) => `${p}各開一台車：${t}（都不一樣）。`,
    not: (p, t) => `${p}不開${t}`, ask: (p) => `${p}開什麼？`, askT: (t) => `誰開${t}？`,
  })),
]);

// ======================= 火柴棒 =======================
const sqRow = Z('sqrow', '火柴棒', '排正方形', 2, [
  (rng) => {
    const n = rng.int(2, 6);
    return PQ(rng, {
      text: `用火柴排一排連在一起的正方形（相鄰的共用一根）。排 ${n} 個正方形要幾根火柴？`,
      ans: 3 * n + 1, traps: [4 * n, 3 * n, 3 * n + 2], unit: ' 根',
      hints: ['第一個正方形要 4 根。', '之後每多一個，只要再加 3 根。'],
      explain: `4 + 3 × ${n - 1} = ${3 * n + 1} 根。`,
      steps: ss('第 1 個：', '4 根', '之後每個：', '+ 3', `${n} 個：`, `${3 * n + 1}`), end: `${3 * n + 1} 根。`,
      play: { kind: 'matchrow', shape: 'square' },
    });
  },
  (rng) => {
    const n = rng.int(2, 6), s = 3 * n + 1;
    return PQ(rng, {
      text: `用 ${s} 根火柴排一排連在一起的正方形，可以排幾個？`,
      ans: n, traps: [Math.floor(s / 4), n + 1, n - 1].filter((x) => x !== n && x > 0).concat([n + 2]), unit: ' 個',
      hints: ['第一個用 4 根，之後每個 3 根。', `${s} − 4 = ${s - 4}，再除以 3。`],
      explain: `1 + (${s} − 4) ÷ 3 = ${n} 個。`,
      steps: ss('第 1 個：', '4 根', '剩下：', `${s - 4} ÷ 3 = ${n - 1}`, '一共：', `${n}`), end: `${n} 個。`,
      play: { kind: 'matchrow', shape: 'square' },
    });
  },
  (rng) => {
    const n = rng.int(2, 5);
    return PQ(rng, {
      text: `排 ${n} 個「分開」的正方形要 ${4 * n} 根火柴；排成一排「連在一起」可以省幾根？`,
      ans: n - 1, traps: [n, n + 1, 3 * n + 1], unit: ' 根',
      hints: [`連在一起要 ${3 * n + 1} 根。`, `${4 * n} − ${3 * n + 1}。`],
      explain: `${4 * n} − ${3 * n + 1} = ${n - 1} 根（每個共用的邊省 1 根）。`,
      steps: ss('分開：', `${4 * n}`, '連在一起：', `${3 * n + 1}`, '省：', `${n - 1}`), end: `${n - 1} 根。`,
      play: { kind: 'matchrow', shape: 'square' },
    });
  },
]);

const triRow = Z('trirow', '火柴棒', '排三角形', 2, [
  (rng) => {
    const n = rng.int(2, 7);
    return PQ(rng, {
      text: `用火柴排一排三角形（一正一倒、相鄰共用一根），排 ${n} 個三角形要幾根？`,
      ans: 2 * n + 1, traps: [3 * n, 2 * n, 2 * n + 2], unit: ' 根',
      hints: ['第一個三角形 3 根。', '之後每多一個，只加 2 根。'],
      explain: `3 + 2 × ${n - 1} = ${2 * n + 1} 根。`,
      steps: ss('第 1 個：', '3', '之後每個：', '+ 2', `${n} 個：`, `${2 * n + 1}`), end: `${2 * n + 1} 根。`,
      play: { kind: 'matchrow', shape: 'tri' },
    });
  },
  (rng) => {
    const n = rng.int(2, 7), s = 2 * n + 1;
    return PQ(rng, {
      text: `用 ${s} 根火柴排一排三角形（相鄰共用一根），可以排幾個？`,
      ans: n, traps: [Math.floor(s / 3) === n ? n + 2 : Math.floor(s / 3), n + 1, n - 1].filter((x) => x > 0), unit: ' 個',
      hints: ['第一個 3 根，之後每個 2 根。', `(${s} − 3) ÷ 2 + 1。`],
      explain: `(${s} − 3) ÷ 2 + 1 = ${n}。`,
      steps: ss('第 1 個：', '3', '剩下：', `${s - 3} ÷ 2 = ${n - 1}`, '一共：', `${n}`), end: `${n} 個。`,
      play: { kind: 'matchrow', shape: 'tri' },
    });
  },
  (rng) => {
    const n = rng.int(2, 5);
    return PQ(rng, {
      text: `${n} 個分開的三角形要 ${3 * n} 根火柴。排成一排連在一起，可以省幾根？`,
      ans: n - 1, traps: [n, n + 1, 2 * n + 1], unit: ' 根',
      hints: [`連在一起要 ${2 * n + 1} 根。`, '相減。'],
      explain: `${3 * n} − ${2 * n + 1} = ${n - 1}。`,
      steps: ss('分開：', `${3 * n}`, '連在一起：', `${2 * n + 1}`, '省：', `${n - 1}`), end: `${n - 1} 根。`,
      play: { kind: 'matchrow', shape: 'tri' },
    });
  },
]);

const digitSticks = Z('digit', '火柴棒', '火柴數字', 1, [
  (rng) => {
    const d = rng.int(0, 9);
    return PQ(rng, {
      text: `用火柴排數字（像電子鐘那樣），排一個「${d}」要幾根火柴？`,
      visual: matchSvg(String(d)),
      ans: STICKS[d], traps: [STICKS[d] + 1, STICKS[d] - 1, 7].filter((x) => x !== STICKS[d] && x > 0), unit: ' 根',
      hints: ['數數看圖上有幾根。', '電子鐘的 8 用 7 根，其他都比 8 少。'],
      explain: `「${d}」要 ${STICKS[d]} 根。`,
      steps: ss(`「${d}」：`, `${STICKS[d]} 根`), end: `${STICKS[d]} 根。`,
      play: { kind: 'matchdigits' },
    });
  },
  (rng) => {
    const n = rng.int(10, 99), s = String(n), t = STICKS[+s[0]] + STICKS[+s[1]];
    return PQ(rng, {
      text: `用火柴排「${n}」要幾根火柴？`,
      visual: matchSvg(s),
      ans: t, traps: [t + 1, t - 1, 14], unit: ' 根',
      hints: [`「${s[0]}」要 ${STICKS[+s[0]]} 根。`, `「${s[1]}」要 ${STICKS[+s[1]]} 根。`],
      explain: `${STICKS[+s[0]]} + ${STICKS[+s[1]]} = ${t} 根。`,
      steps: ss(`「${s[0]}」：`, `${STICKS[+s[0]]}`, `「${s[1]}」：`, `${STICKS[+s[1]]}`, '一共：', `${t}`), end: `${t} 根。`,
      play: { kind: 'matchdigits' },
    });
  },
  (rng) => {
    const k = rng.pick([2, 3, 6, 7]), ds = range(0, 9).filter((d) => STICKS[d] === k);
    return PQ(rng, {
      text: `用火柴排數字，哪一個數字剛好要用 ${k} 根火柴？`,
      ans: String(ds[0]), wrongs: range(0, 9).filter((d) => STICKS[d] !== k).map(String),
      hints: ['1 用 2 根、7 用 3 根、8 用 7 根。', '0、6、9 都用 6 根。'],
      explain: `${ds.join('、')} 用 ${k} 根。`,
      steps: ss(`${k} 根：`, ds.join('、')), end: `${ds[0]}。`,
      play: { kind: 'matchdigits' },
    });
  },
]);

const gridSticks = Z('grid', '火柴棒', '火柴方格', 2, [
  (rng) => {
    const k = rng.pick([[1, 2], [2, 2], [1, 3], [2, 3]]), [r, c] = k, s = (r + 1) * c + (c + 1) * r;
    return PQ(rng, {
      text: `用火柴排一個 ${r} 行 ${c} 列的方格（像${r === 2 && c === 2 ? '「田」字' : '小格子'}），一共要幾根火柴？`,
      ans: s, traps: [4 * r * c, s - 1, s + 2], unit: ' 根',
      hints: [`橫的有 ${r + 1} 排，每排 ${c} 根。`, `直的有 ${c + 1} 排，每排 ${r} 根。`],
      explain: `${r + 1} × ${c} + ${c + 1} × ${r} = ${s} 根。`,
      steps: ss('橫：', `${(r + 1) * c}`, '直：', `${(c + 1) * r}`, '一共：', `${s}`), end: `${s} 根。`,
      play: { kind: 'matchgrid' },
    });
  },
  (rng) => PQ(rng, {
    text: '「田」字形用 12 根火柴，裡面一共有幾個正方形（大的小的都算）？',
    ans: 5, traps: [4, 6, 1], unit: ' 個',
    hints: ['小的有 4 個。', '別忘了外面的大正方形！'],
    explain: '4 個小的 + 1 個大的 = 5 個。',
    steps: ss('小正方形：', '4', '大正方形：', '1', '一共：', '5'), end: '5 個。',
    play: { kind: 'matchgrid' },
  }),
  (rng) => PQ(rng, {
    text: '「田」字形用 12 根火柴。拿走最外面一圈的火柴，還剩幾根？',
    ans: 4, traps: [8, 6, 2], unit: ' 根',
    hints: ['外圈是大正方形，每邊 2 根。', '外圈一共 8 根。'],
    explain: '12 − 8 = 4 根（剩中間的十字）。',
    steps: ss('外圈：', '8 根', '剩下：', '12 − 8 = 4'), end: '4 根。',
    play: { kind: 'matchgrid' },
  }),
]);

const houses = Z('house', '火柴棒', '火柴房子', 3, [
  (rng) => {
    const n = rng.int(2, 5);
    return PQ(rng, {
      text: `一間火柴小房子（正方形加三角形屋頂）用 6 根。排 ${n} 間連在一起的房子（相鄰共用一面牆），要幾根？`,
      ans: 5 * n + 1, traps: [6 * n, 5 * n, 5 * n + 2], unit: ' 根',
      hints: ['第一間 6 根。', '之後每間共用一面牆，只加 5 根。'],
      explain: `6 + 5 × ${n - 1} = ${5 * n + 1} 根。`,
      steps: ss('第 1 間：', '6', '之後每間：', '+ 5', `${n} 間：`, `${5 * n + 1}`), end: `${5 * n + 1} 根。`,
      play: { kind: 'matchrow', shape: 'house' },
    });
  },
  (rng) => {
    const n = rng.int(2, 5), s = 5 * n + 1;
    return PQ(rng, {
      text: `用 ${s} 根火柴排連在一起的小房子（第一間 6 根，之後每間 5 根）。可以排幾間？`,
      ans: n, traps: [Math.floor(s / 6) === n ? n + 2 : Math.floor(s / 6), n + 1, n - 1].filter((x) => x > 0), unit: ' 間',
      hints: ['先扣掉第一間的 6 根。', '剩下的除以 5。'],
      explain: `1 + (${s} − 6) ÷ 5 = ${n} 間。`,
      steps: ss('剩下：', `${s - 6} ÷ 5 = ${n - 1}`, '一共：', `${n}`), end: `${n} 間。`,
      play: { kind: 'matchrow', shape: 'house' },
    });
  },
  (rng) => PQ(rng, {
    text: '一間火柴房子用 6 根（4 根正方形 + 2 根屋頂）。拿走屋頂的 2 根，剩下的是什麼形狀？',
    ans: '正方形', wrongs: ['三角形', '長方形但不是正方形', '圓形'],
    hints: ['剩 4 根一樣長。', '4 根一樣長圍起來。'],
    explain: '4 根一樣長的火柴圍成正方形。',
    steps: ss('剩下：', '4 根', '形狀：', '正方形'), end: '正方形。',
    play: { kind: 'matchrow', shape: 'house' },
  }),
]);

const move1 = Z('move', '火柴棒', '移動一根火柴', 3, [
  (rng) => moveQ(rng, 9, 9),
  (rng) => moveQ(rng, 9, 9),
  (rng) => moveQ(rng, 9, 9),
]);
function moveQ(rng, A, Cm) {
  const r = matchMove(rng, A, Cm);
  const others = new Set();
  while (others.size < 3) {
    const op = rng.pick(['+', '−']), a = rng.int(0, A), b = rng.int(0, A), c = op === '+' ? a + b : a - b;
    const e = `${a}${op}${b}=${c}`;
    if (c >= 0 && c <= Cm && e !== r.good) others.add(e);
  }
  const fmt = (e) => e.replace('=', ' = ').replace(/([+−])/, ' $1 ');
  return {
    ...Q(rng, {
      text: `這個火柴算式「${fmt(r.wrong)}」是錯的。只移動 1 根火柴，讓它變成對的算式。會變成哪一個？`,
      visual: matchSvg(r.wrong),
      ans: fmt(r.good), wrongs: [...others].map(fmt),
      hints: ['選項裡的算式都是對的，但只有一個是「移動 1 根」就能變出來的。', `比比看「${fmt(r.wrong)}」和每個選項差在哪裡。`],
      explain: `移動 1 根火柴：${fmt(r.wrong)} → ${fmt(r.good)}。`,
      fig: matchSvg(r.good),
      steps: ss('原本：', fmt(r.wrong), '移動 1 根：', fmt(r.good)), end: `${fmt(r.good)}。`,
    }),
    play: { kind: 'matcheq', eq: r.wrong },
  };
}

const saveSticks = Z('save', '火柴棒', '拿走火柴', 2, [
  (rng) => {
    const n = rng.int(3, 5), take = rng.int(1, n - 1);
    return PQ(rng, {
      text: `${n} 個分開的正方形用了 ${4 * n} 根火柴。拿走 ${take} 個正方形的火柴，還剩幾根？`,
      ans: 4 * (n - take), traps: [4 * n - take, 4 * take, 4 * (n - take) + 1], unit: ' 根',
      hints: ['每個正方形 4 根。', `拿走 ${take} 個 = ${4 * take} 根。`],
      explain: `${4 * n} − ${4 * take} = ${4 * (n - take)} 根。`,
      steps: ss('拿走：', `${4 * take}`, '剩下：', `${4 * (n - take)}`), end: `${4 * (n - take)} 根。`,
      play: { kind: 'matchrow', shape: 'square' },
    });
  },
  (rng) => {
    const n = rng.int(3, 6);
    return PQ(rng, {
      text: `一排連在一起的 ${n} 個正方形用 ${3 * n + 1} 根火柴。拿走最右邊那個正方形不共用的火柴，剩幾個正方形？用幾根火柴？（回答火柴根數）`,
      ans: 3 * n - 2, traps: [3 * n - 3, 3 * n + 1 - 4, 3 * n].filter((x) => x !== 3 * n - 2), unit: ' 根',
      hints: ['最右邊的正方形，有一根是跟隔壁共用的，不能拿。', '只拿走 3 根。'],
      explain: `拿走 3 根，剩 ${n - 1} 個正方形、${3 * n - 2} 根。`,
      steps: ss('拿走：', '3 根', '剩下：', `${3 * n + 1} − 3 = ${3 * n - 2}`), end: `${3 * n - 2} 根。`,
      play: { kind: 'matchrow', shape: 'square' },
    });
  },
  (rng) => PQ(rng, {
    text: '用 6 根火柴，可以排出幾個一樣大的正三角形（平平的放在桌上，相鄰可以共用邊）？最多是幾個？',
    ans: 2, traps: [1, 3, 4], unit: ' 個',
    hints: ['一個三角形 3 根。', '兩個三角形可以共用一根嗎？那就是 5 根。'],
    explain: '平放時，兩個分開的三角形剛好 6 根，最多 2 個。（共用一根只要 5 根，第 6 根沒辦法再多圍出一個）',
    steps: ss('一個：', '3 根', '兩個：', '6 根'), end: '2 個。',
    play: { kind: 'matchrow', shape: 'tri' },
  }),
]);

// ======================= 過河與搬運 =======================
const cars = Z('cars', '過河與搬運', '坐車', 1, [
  (rng) => {
    const cap = rng.int(3, 5), n = rng.int(cap + 1, cap * 4), k = Math.ceil(n / cap);
    return PQ(rng, {
      text: `${n} 隻狗狗要去郊遊，每台車最多坐 ${cap} 隻。最少要幾台車？`,
      ans: k, traps: [Math.floor(n / cap) === k ? k + 1 : Math.floor(n / cap), k + 1, n - cap].filter((x) => x !== k && x > 0), unit: ' 台',
      hints: [`每台坐滿 ${cap} 隻。`, '剩下的幾隻也要一台車。'],
      explain: `${n} ÷ ${cap} = ${Math.floor(n / cap)} 餘 ${n % cap}，${n % cap ? '剩下的再一台，' : ''}共 ${k} 台。`,
      steps: ss('坐滿：', `${Math.floor(n / cap)} 台`, '剩下：', `${n % cap} 隻`, '一共：', `${k} 台`), end: `${k} 台。`,
      play: { kind: 'group', n, cap, emoji: '🐶', box: '🚗' },
    });
  },
  (rng) => {
    const cap = rng.int(2, 4), n = rng.int(cap + 1, cap * 4), k = Math.ceil(n / cap);
    return PQ(rng, {
      text: `${n} 箱東西要搬上樓，路馬一次最多搬 ${cap} 箱。最少要搬幾趟？`,
      ans: k, traps: [Math.floor(n / cap) === k ? k + 1 : Math.floor(n / cap), k + 1, k + 2].filter((x) => x !== k), unit: ' 趟',
      hints: [`每趟搬 ${cap} 箱。`, '最後不滿的也要一趟。'],
      explain: `共 ${k} 趟。`,
      steps: ss('除：', `${n} ÷ ${cap} = ${Math.floor(n / cap)} 餘 ${n % cap}`, '趟數：', `${k}`), end: `${k} 趟。`,
      play: { kind: 'group', n, cap, emoji: '📦', box: '🧺' },
    });
  },
  (rng) => {
    const cap = rng.int(4, 6), k = rng.int(2, 4), n = cap * k;
    return PQ(rng, {
      text: `${n} 個小朋友搭纜車，每台坐 ${cap} 人，剛好坐滿。坐了幾台？`,
      ans: k, traps: [k + 1, k - 1, cap], unit: ' 台',
      hints: [`${n} 裡面有幾個 ${cap}？`, '剛好坐滿，沒有剩。'],
      explain: `${n} ÷ ${cap} = ${k} 台。`,
      steps: ss('除：', `${n} ÷ ${cap} = ${k}`), end: `${k} 台。`,
      play: { kind: 'group', n, cap, emoji: '🧒', box: '🚗' },
    });
  },
]);

const snail = Z('snail', '過河與搬運', '蝸牛爬井', 3, [
  (rng) => {
    const up = rng.int(2, 4), down = up - 1, d = rng.int(up + 2, 8), day = d - up + 1;
    return PQ(rng, {
      text: `井深 ${d} 公尺。蝸牛白天往上爬 ${up} 公尺，晚上滑下 ${down} 公尺。第幾天可以爬出井口？`,
      ans: day, traps: [d, d - 1, day + 1].filter((x) => x !== day), unit: ' 天',
      hints: ['每天（白天＋晚上）只往上 1 公尺。', '最後一天白天爬到井口，就不會再滑下來了！'],
      explain: `前 ${day - 1} 天爬到 ${day - 1} 公尺，第 ${day} 天白天再爬 ${up} 公尺到 ${d} 公尺，出井。`,
      steps: range(1, day).map((i) => ({ say: i === 1 ? '一天一天看：' : '', eq: i < day ? `第 ${i} 天晚上：${i} 公尺` : `第 ${i} 天白天：${i - 1} + ${up} = ${d} 出井！` })), end: `第 ${day} 天。`,
      play: { kind: 'climb', depth: d, up, down },
    });
  },
  (rng) => {
    const up = rng.int(3, 4), down = up - 2, d = rng.int(up + 2, 10), day = Math.ceil((d - up) / 2) + 1;
    return PQ(rng, {
      text: `井深 ${d} 公尺。青蛙白天往上跳 ${up} 公尺，晚上滑下 ${down} 公尺。第幾天可以跳出井口？`,
      ans: day, traps: [Math.ceil(d / 2), day + 1, day - 1].filter((x) => x !== day && x > 0).concat([d]), unit: ' 天',
      hints: [`每天淨上升 ${up - down} 公尺。`, '最後一天白天跳出去就不會再滑下來。'],
      explain: `前 ${day - 1} 天到 ${2 * (day - 1)} 公尺，第 ${day} 天白天跳 ${up} 公尺就出井。`,
      steps: range(1, day).map((i) => ({ say: i === 1 ? '一天一天看：' : '', eq: i < day ? `第 ${i} 天晚上：${2 * i} 公尺` : `第 ${i} 天白天：${2 * (i - 1)} + ${up} ≥ ${d} 出井！` })), end: `第 ${day} 天。`,
      play: { kind: 'climb', depth: d, up, down, who: '🐸' },
    });
  },
  (rng) => {
    const d = rng.int(4, 8), up = 2, down = 1;
    return PQ(rng, {
      text: `井深 ${d} 公尺，蝸牛白天爬 2 公尺，晚上滑 1 公尺。第 3 天晚上滑下來以後，蝸牛在幾公尺的地方？`,
      ans: 3, traps: [6, 4, 2], unit: ' 公尺',
      hints: ['每天淨上升 1 公尺。', '3 天後是 3 公尺。'],
      explain: '每天上 2 下 1，淨 1 公尺，3 天後在 3 公尺。',
      steps: ss('第 1 天：', '1 公尺', '第 2 天：', '2 公尺', '第 3 天：', '3 公尺'), end: '3 公尺。',
      play: { kind: 'climb', depth: d, up, down },
    });
  },
]);

const RIVER_SETS = [
  { who: '路馬', items: ['🦊 狐狸', '🐔 雞', '🌾 米'], eat: '狐狸會吃雞、雞會吃米' },
  { who: '萊德', items: ['🐺 野狼', '🐑 羊', '🥬 菜'], eat: '野狼會吃羊、羊會吃菜' },
  { who: '灰灰', items: ['🐱 貓', '🐭 老鼠', '🧀 起司'], eat: '貓會吃老鼠、老鼠會吃起司' },
];
const foxRiver = Z('fox', '過河與搬運', '狐狸雞米過河', 3, RIVER_SETS.map((S) => (rng) => {
  const [A, B, C0] = S.items.map((x) => x.split(' ')[1]);
  return PQ(rng, {
    text: `${S.who}要把${A}、${B}、${C0}運過河。船上除了${S.who}，一次只能再載一樣。${S.who}不在的時候，${S.eat}。最少要划幾趟船（去一次算一趟）？`,
    ans: 7, traps: [5, 3, 9], unit: ' 趟',
    hints: [`第一趟只能先帶${B}過去，因為${A}不吃${C0}。`, `中途要把${B}「帶回來」一次！`],
    explain: `帶${B}去 → 空船回 → 帶${A}去 → 帶${B}回 → 帶${C0}去 → 空船回 → 帶${B}去：7 趟。`,
    steps: ss('1：', `帶${B}過去`, '2：', '空船回來', '3：', `帶${A}過去`, '4：', `帶${B}回來`, '5：', `帶${C0}過去`, '6：', '空船回來', '7：', `帶${B}過去`), end: '7 趟。',
    play: { kind: 'river', items: [`🧒 ${S.who}`, ...S.items], cap: 2, rowers: [0], bad: [[1, 2, `${A}吃掉${B}了！`], [2, 3, `${B}吃掉${C0}了！`]] },
  });
}));

const boatBack = Z('boat', '過河與搬運', '小船過河', 3, [
  (rng) => {
    const n = rng.int(3, 5), ns = pick(rng, n);
    return PQ(rng, {
      text: `${ns.join('、')}要過河。小船一次最多坐 2 隻，每次都要有一隻把船划回來。最少要划幾趟（去或回都算一趟）？`,
      ans: 2 * n - 3, traps: [2 * n - 1, n, 2 * n - 2], unit: ' 趟',
      hints: ['每來回一次（2 趟），對岸只多 1 隻。', '最後一趟坐 2 隻過去，就不用回來了。'],
      explain: `前面每來回 2 趟送過 1 隻，送 ${n - 2} 隻要 ${2 * (n - 2)} 趟；最後 2 隻一起過去 1 趟：${2 * n - 3} 趟。`,
      steps: ss('來回送：', `${n - 2} 隻 × 2 趟 = ${2 * (n - 2)}`, '最後一趟：', '2 隻一起過', '一共：', `${2 * n - 3}`), end: `${2 * n - 3} 趟。`,
      play: { kind: 'river', items: ns, cap: 2 },
    });
  },
  (rng) => {
    const ns = pick(rng, 3);
    return PQ(rng, {
      text: `${ns.join('、')}要過河，小船一次最多坐 2 隻。第一趟送兩隻過去後，接下來要做什麼？`,
      ans: '一隻把船划回來', wrongs: ['三隻一起坐', '游泳過去', '船自己漂回來'],
      hints: ['船停在對岸了。', '沒有人划，船回不來。'],
      explain: '要有一隻把船划回來，再載剩下的過去。',
      steps: ss('第 1 趟：', '兩隻過去', '第 2 趟：', '一隻划回來', '第 3 趟：', '兩隻過去'), end: '划回來。',
      play: { kind: 'river', items: ns, cap: 2 },
    });
  },
  (rng) => {
    const cap = rng.int(3, 4), n = cap + rng.int(1, cap - 1), back = 1;
    return PQ(rng, {
      text: `${n} 隻狗狗過河，船一次最多坐 ${cap} 隻，每次要有 1 隻把船划回來。最少要划幾趟？`,
      ans: 3, traps: [2, 4, 5], unit: ' 趟',
      hints: [`第一趟過去 ${cap} 隻，回來 1 隻。`, `對岸剩 ${cap - 1} 隻，這邊剩 ${n - cap + 1} 隻，一趟坐得下嗎？`],
      explain: `去 ${cap} 隻 → 回 1 隻 → 剩下 ${n - cap + back} 隻一起過去：3 趟。`,
      steps: ss('1：', `${cap} 隻過去`, '2：', '1 隻回來', '3：', `${n - cap + 1} 隻過去`), end: '3 趟。',
      play: { kind: 'river', items: Array.from({ length: n }, (_, i) => `🐶${i + 1}`), cap },
    });
  },
]);

const bridge = Z('bridge', '過河與搬運', '獨木橋', 2, [
  (rng) => {
    const n = rng.int(3, 6), t = rng.int(2, 4);
    return PQ(rng, {
      text: `獨木橋一次只能過 1 隻狗狗，每隻要走 ${t} 分鐘。${n} 隻狗狗都過橋要幾分鐘？`,
      ans: n * t, traps: [t, (n - 1) * t, n + t], unit: ' 分鐘',
      hints: ['一次只能一隻，要排隊。', `每隻 ${t} 分鐘，一隻接一隻。`],
      explain: `${n} × ${t} = ${n * t} 分鐘。`,
      steps: ss('一隻接一隻：', `${n} × ${t} = ${n * t}`), end: `${n * t} 分鐘。`,
      play: { kind: 'group', n, cap: 1, emoji: '🐶', box: '🌉' },
    });
  },
  (rng) => {
    const n = rng.int(3, 6), t = rng.int(2, 4);
    return PQ(rng, {
      text: `寬的大橋可以一起走。${n} 隻狗狗手牽手一起過橋，每隻都要走 ${t} 分鐘。全部過完要幾分鐘？`,
      ans: t, traps: [n * t, n + t, t + 1], unit: ' 分鐘',
      hints: ['大家一起走，同時出發、同時到。', '不用排隊。'],
      explain: `一起走只要 ${t} 分鐘。`,
      steps: ss('同時走：', `${t} 分鐘`), end: `${t} 分鐘。`,
      play: { kind: 'group', n, cap: n, emoji: '🐶', box: '🌉' },
    });
  },
  (rng) => {
    const n = rng.int(4, 8), cap = 2, t = rng.int(2, 3), k = Math.ceil(n / cap);
    return PQ(rng, {
      text: `吊橋一次最多 ${cap} 隻狗狗一起走，每一批走 ${t} 分鐘。${n} 隻狗狗全部過橋要幾分鐘？`,
      ans: k * t, traps: [n * t, t, (k + 1) * t], unit: ' 分鐘',
      hints: [`每批 ${cap} 隻，要分幾批？`, `每批 ${t} 分鐘。`],
      explain: `${k} 批 × ${t} = ${k * t} 分鐘。`,
      steps: ss('批數：', `${k}`, '時間：', `${k} × ${t} = ${k * t}`), end: `${k * t} 分鐘。`,
      play: { kind: 'group', n, cap, emoji: '🐶', box: '🌉' },
    });
  },
]);

// ======================= 巧妙計時 =======================
const eggs = Z('eggs', '巧妙計時', '煮蛋', 1, [
  (rng) => {
    const t = rng.int(5, 10), n = rng.int(2, 6);
    return PQ(rng, {
      text: `煮熟 1 顆蛋要 ${t} 分鐘。一個大鍋子同時煮 ${n} 顆蛋，要幾分鐘？`,
      ans: t, traps: [n * t, t + n, (n - 1) * t].filter((x) => x !== t), unit: ' 分鐘',
      hints: ['蛋是「同時」一起煮的。', '一起放下去、一起熟。'],
      explain: `同時煮，還是 ${t} 分鐘。`,
      steps: ss('同時煮：', `${t} 分鐘`), end: `${t} 分鐘。`,
      play: { kind: 'plan', main: [`煮蛋（${n} 顆一起）`, t], side: [] },
    });
  },
  (rng) => {
    const t = rng.int(2, 5), n = rng.int(3, 5);
    return PQ(rng, {
      text: `曬乾 1 件衣服要 ${t} 小時。陽台很大，${n} 件衣服一起曬，要幾小時？`,
      ans: t, traps: [n * t, t + n, t * 2].filter((x) => x !== t), unit: ' 小時',
      hints: ['衣服是同時曬的。', '不用一件一件曬。'],
      explain: `同時曬，${t} 小時。`,
      steps: ss('同時曬：', `${t} 小時`), end: `${t} 小時。`,
      play: { kind: 'plan', main: ['曬衣服', t], side: [] },
    });
  },
  (rng) => {
    const t = rng.int(5, 9), n = rng.int(2, 4);
    return PQ(rng, {
      text: `小鍋子一次只能煮 1 顆蛋，每顆要 ${t} 分鐘。煮 ${n} 顆蛋要幾分鐘？`,
      ans: n * t, traps: [t, n + t, (n - 1) * t], unit: ' 分鐘',
      hints: ['一次只能煮一顆，要一顆一顆煮。', `${n} 次，每次 ${t} 分鐘。`],
      explain: `${n} × ${t} = ${n * t} 分鐘。`,
      steps: ss('一顆一顆：', `${n} × ${t} = ${n * t}`), end: `${n * t} 分鐘。`,
      play: { kind: 'group', n, cap: 1, emoji: '🥚', box: '🍳' },
    });
  },
]);

const strike = Z('strike', '巧妙計時', '敲鐘', 3, [
  (rng) => {
    const a = rng.int(2, 4), g = rng.int(1, 3), b = rng.int(a + 2, 8);
    return PQ(rng, {
      text: `大鐘 ${a} 點時敲 ${a} 下，從第一下到最後一下用了 ${(a - 1) * g} 秒。${b} 點時敲 ${b} 下，要幾秒？`,
      ans: (b - 1) * g, traps: [b * g, ((a - 1) * g * b) / a === Math.floor(((a - 1) * g * b) / a) ? ((a - 1) * g * b) / a : b * g + 1, (b + 1) * g].filter((x) => x !== (b - 1) * g), unit: ' 秒',
      hints: [`敲 ${a} 下，中間只有 ${a - 1} 個間隔。`, `每個間隔 ${g} 秒。`],
      explain: `${b} 下有 ${b - 1} 個間隔，${b - 1} × ${g} = ${(b - 1) * g} 秒。`,
      steps: ss(`${a} 下：`, `${a - 1} 個間隔 = ${(a - 1) * g} 秒`, '每個間隔：', `${g} 秒`, `${b} 下：`, `${b - 1} × ${g} = ${(b - 1) * g}`), end: `${(b - 1) * g} 秒。`,
      play: { kind: 'bell', gap: g },
    });
  },
  (rng) => {
    const n = rng.int(3, 7), g = rng.int(2, 3);
    return PQ(rng, {
      text: `鐘每隔 ${g} 秒敲一下，一共敲了 ${n} 下。從第一下到最後一下，經過幾秒？`,
      ans: (n - 1) * g, traps: [n * g, (n + 1) * g, n], unit: ' 秒',
      hints: ['間隔數 = 敲的下數 − 1。', `${n - 1} 個間隔。`],
      explain: `${n - 1} × ${g} = ${(n - 1) * g} 秒。`,
      steps: ss('間隔：', `${n - 1}`, '時間：', `${(n - 1) * g}`), end: `${(n - 1) * g} 秒。`,
      play: { kind: 'bell', gap: g },
    });
  },
  (rng) => {
    const g = rng.int(2, 3), n = rng.int(3, 6), t = (n - 1) * g;
    return PQ(rng, {
      text: `鐘每隔 ${g} 秒敲一下。從第一下到最後一下經過 ${t} 秒，一共敲了幾下？`,
      ans: n, traps: [n - 1, n + 1, t / g + 2].filter((x) => x !== n), unit: ' 下',
      hints: [`${t} 秒有幾個 ${g} 秒的間隔？`, '下數 = 間隔 + 1。'],
      explain: `${t} ÷ ${g} = ${n - 1} 個間隔，敲 ${n} 下。`,
      steps: ss('間隔：', `${t} ÷ ${g} = ${n - 1}`, '下數：', `${n}`), end: `${n} 下。`,
      play: { kind: 'bell', gap: g },
    });
  },
]);

const pancake = Z('pancake', '巧妙計時', '煎餅', 2, [
  (rng) => PQ(rng, {
    text: '平底鍋一次可以放 2 片餅，每片兩面都要煎，每面 1 分鐘。煎好 2 片餅最少要幾分鐘？',
    ans: 2, traps: [4, 1, 3], unit: ' 分鐘',
    hints: ['2 片可以一起放進鍋子。', '先煎正面 1 分鐘，再一起翻面 1 分鐘。'],
    explain: '一起煎正面 1 分鐘、一起翻面 1 分鐘，共 2 分鐘。',
    steps: ss('第 1 分鐘：', '兩片的正面', '第 2 分鐘：', '兩片的反面'), end: '2 分鐘。',
    play: { kind: 'pan', n: 2, cap: 2 },
  }),
  (rng) => {
    const n = rng.pick([4, 6]);
    return PQ(rng, {
      text: `平底鍋一次可以放 2 片餅，每片兩面都要煎，每面 1 分鐘。煎好 ${n} 片餅最少要幾分鐘？`,
      ans: n, traps: [2 * n, n / 2, n + 1], unit: ' 分鐘',
      hints: [`${n} 片一共有 ${2 * n} 面要煎。`, '鍋子每分鐘煎 2 面。'],
      explain: `${2 * n} 面 ÷ 2 = ${n} 分鐘。`,
      steps: ss('一共幾面：', `${2 * n}`, '每分鐘：', '2 面', '時間：', `${n}`), end: `${n} 分鐘。`,
      play: { kind: 'pan', n, cap: 2 },
    });
  },
  (rng) => PQ(rng, {
    text: '平底鍋一次只能放 1 片餅，每片兩面都要煎，每面 1 分鐘。煎好 2 片餅要幾分鐘？',
    ans: 4, traps: [2, 3, 1], unit: ' 分鐘',
    hints: ['一次只能煎 1 面。', '2 片一共 4 面。'],
    explain: '4 面，每次 1 面，要 4 分鐘。',
    steps: ss('一共：', '4 面', '每分鐘：', '1 面', '時間：', '4 分鐘'), end: '4 分鐘。',
    play: { kind: 'pan', n: 2, cap: 1 },
  }),
]);

const teaPlan = Z('plan', '巧妙計時', '一邊等一邊做', 2, [
  (rng) => {
    const w = rng.int(8, 12), a = rng.int(1, 3), b = rng.int(1, 3);
    return PQ(rng, {
      text: `萊德要泡茶：燒開水要 ${w} 分鐘、洗杯子 ${a} 分鐘、拿茶葉 ${b} 分鐘、泡茶 1 分鐘（要水開了才能泡）。最快幾分鐘可以喝到茶？`,
      ans: w + 1, traps: [w + a + b + 1, w + a + 1, w], unit: ' 分鐘',
      hints: ['燒水的時候，可以一邊洗杯子、拿茶葉。', '只有泡茶要等水開。'],
      explain: `燒水 ${w} 分鐘時順便洗杯子、拿茶葉，再泡茶 1 分鐘：${w + 1} 分鐘。`,
      steps: ss('燒水同時：', `洗杯子 ${a} + 拿茶葉 ${b}`, '水開後：', '泡茶 1', '一共：', `${w} + 1 = ${w + 1}`), end: `${w + 1} 分鐘。`,
      play: { kind: 'plan', main: ['燒開水', w], side: [['洗杯子', a], ['拿茶葉', b]], after: [['泡茶', 1]] },
    });
  },
  (rng) => {
    const w = rng.int(20, 30), a = rng.int(3, 6), b = rng.int(5, 10);
    return PQ(rng, {
      text: `洗衣機洗衣服要 ${w} 分鐘。毛毛同時還要掃地 ${a} 分鐘、寫功課 ${b} 分鐘。三件事最快幾分鐘都做完？`,
      ans: Math.max(w, a + b), traps: [w + a + b, w + a, w + b], unit: ' 分鐘',
      hints: ['洗衣機自己會洗，不用一直看著。', '洗衣服的時候，可以去掃地和寫功課。'],
      explain: `掃地加寫功課 ${a + b} 分鐘，在洗衣服的 ${w} 分鐘裡就能做完：${Math.max(w, a + b)} 分鐘。`,
      steps: ss('洗衣服：', `${w} 分鐘`, '同時：', `掃地 + 功課 = ${a + b}`, '一共：', `${Math.max(w, a + b)}`), end: `${Math.max(w, a + b)} 分鐘。`,
      play: { kind: 'plan', main: ['洗衣機洗衣服', w], side: [['掃地', a], ['寫功課', b]] },
    });
  },
  (rng) => {
    const r = rng.int(25, 40), a = rng.int(5, 10), c = rng.int(3, 6);
    return PQ(rng, {
      text: `煮飯要 ${r} 分鐘，洗菜 ${a} 分鐘，飯煮好後炒菜要 ${c} 分鐘（只有一個爐子，煮飯用電鍋）。最快幾分鐘可以開飯？`,
      ans: r + c, traps: [r + a + c, r + a, r], unit: ' 分鐘',
      hints: ['電鍋煮飯時可以去洗菜。', '炒菜要等飯好了才做（題目說的）。'],
      explain: `煮飯 ${r} 分鐘時順便洗菜，飯好再炒菜 ${c} 分鐘：${r + c} 分鐘。`,
      steps: ss('煮飯同時：', `洗菜 ${a}`, '之後：', `炒菜 ${c}`, '一共：', `${r + c}`), end: `${r + c} 分鐘。`,
      play: { kind: 'plan', main: ['電鍋煮飯', r], side: [['洗菜', a]], after: [['炒菜', c]] },
    });
  },
]);

const clockAdd = Z('clock', '巧妙計時', '幾點鐘', 1, [
  (rng) => {
    const h0 = rng.int(1, 11), k = rng.int(2, 6), h1 = ((h0 + k - 1) % 12) + 1;
    return PQ(rng, {
      text: `現在是 ${h0} 點，再過 ${k} 小時是幾點？`,
      ans: `${h1} 點`, wrongs: [`${((h1) % 12) + 1} 點`, `${((h1 + 10) % 12) + 1} 點`, `${h0 + k} 點`].filter((x) => x !== `${h1} 點`).concat([`${((h1 + 1) % 12) + 1} 點`]),
      hints: ['時針一小時走一格。', '12 點之後又從 1 點開始。'],
      explain: `${h0} 點往後 ${k} 小時是 ${h1} 點。`,
      steps: ss('往後數：', `${h0} → ${h1}`), end: `${h1} 點。`,
      play: { kind: 'clock', h: h0 },
    });
  },
  (rng) => {
    const h0 = rng.int(1, 11), k = rng.int(2, 5), h1 = ((h0 - k + 11) % 12) + 1;
    return PQ(rng, {
      text: `現在是 ${h0} 點，${k} 小時前是幾點？`,
      ans: `${h1} 點`, wrongs: [`${(h1 % 12) + 1} 點`, `${((h1 + 10) % 12) + 1} 點`, `${((h0 + k - 1) % 12) + 1} 點`],
      hints: ['往回撥時針。', '1 點的前一小時是 12 點。'],
      explain: `${h0} 點往前 ${k} 小時是 ${h1} 點。`,
      steps: ss('往前數：', `${h0} → ${h1}`), end: `${h1} 點。`,
      play: { kind: 'clock', h: h0 },
    });
  },
  (rng) => {
    const h0 = rng.pick([1, 2, 3, 4, 5]), h1 = 12 - h0;
    return PQ(rng, {
      text: `天天從鏡子裡看時鐘，看起來是 ${h0} 點整。真正的時間是幾點？`,
      ans: `${h1} 點`, wrongs: [...new Set([h0, h1 + 1, h1 - 1, 12, 6])].filter((x) => x !== h1).map((x) => `${x} 點`),
      hints: ['鏡子會讓左右相反。', `時鐘左右相反，${h0} 和 ${h1} 會對調。`],
      explain: `鏡子左右相反，${h0} 點其實是 ${h1} 點。`,
      steps: ss('鏡子裡：', `${h0} 點`, '左右相反：', `${h1} 點`), end: `${h1} 點。`,
      play: { kind: 'clock', h: h0, mirror: true },
    });
  },
]);

const sleep = Z('sleep', '巧妙計時', '經過多久', 2, [
  (rng) => {
    const a = rng.int(8, 10), b = rng.int(6, 7);
    return PQ(rng, {
      text: `毛毛晚上 ${a} 點睡覺，早上 ${b} 點起床。睡了幾小時？`,
      ans: 12 - a + b, traps: [a - b, a + b, 12 - a + b + 1], unit: ' 小時',
      hints: [`晚上 ${a} 點到半夜 12 點是幾小時？`, `半夜 12 點到早上 ${b} 點是幾小時？`],
      explain: `${12 - a} + ${b} = ${12 - a + b} 小時。`,
      steps: ss(`${a} 點到 12 點：`, `${12 - a}`, `12 點到 ${b} 點：`, `${b}`, '一共：', `${12 - a + b}`), end: `${12 - a + b} 小時。`,
      play: { kind: 'clock', h: a },
    });
  },
  (rng) => {
    const a = rng.int(8, 10), b = rng.int(1, 4);
    return PQ(rng, {
      text: `早上 ${a} 點出門，下午 ${b} 點回家。出門了幾小時？`,
      ans: 12 - a + b, traps: [a - b, a + b, b], unit: ' 小時',
      hints: [`早上 ${a} 點到中午 12 點。`, `中午 12 點到下午 ${b} 點。`],
      explain: `${12 - a} + ${b} = ${12 - a + b} 小時。`,
      steps: ss('到中午：', `${12 - a}`, '中午之後：', `${b}`, '一共：', `${12 - a + b}`), end: `${12 - a + b} 小時。`,
      play: { kind: 'clock', h: a },
    });
  },
  (rng) => {
    const a = rng.int(1, 6), k = rng.int(2, 5);
    return PQ(rng, {
      text: `下午 ${a} 點開始玩，玩了 ${k} 小時。幾點結束？`,
      ans: `${a + k} 點`, wrongs: [...new Set([a + k + 1, a + k - 1, k, a, a + k + 2])].filter((x) => x !== a + k).map((x) => `${x} 點`),
      hints: ['從 ' + a + ' 點往後數。', `${a} + ${k}。`],
      explain: `${a} + ${k} = ${a + k} 點。`,
      steps: ss('往後：', `${a} + ${k} = ${a + k}`), end: `${a + k} 點。`,
      play: { kind: 'clock', h: a + 12 },
    });
  },
]);

// ======================= 必勝策略 =======================
const take12 = Z('take12', '必勝策略', '拿石頭（1或2顆）', 3, [
  (rng) => {
    const n = rng.int(4, 11).valueOf(), m = n % 3 === 0 ? n + 1 : n, first = m % 3;
    return PQ(rng, {
      text: `桌上有 ${m} 顆石頭，兩人輪流拿，每次拿 1 顆或 2 顆，拿到最後一顆的人贏。你先拿，第一次要拿幾顆才一定會贏？`,
      ans: first, traps: [3 - first, 0, 3].filter((x) => x !== first), unit: ' 顆',
      hints: ['如果剩 3 顆輪到對方拿，你一定贏（他拿 1 你拿 2，他拿 2 你拿 1）。', '讓剩下的顆數一直是 3 的倍數。'],
      explain: `${m} ÷ 3 餘 ${first}，先拿 ${first} 顆，剩 ${m - first}（3 的倍數），之後對方拿幾顆你就拿湊成 3。`,
      steps: ss('目標：', '留給對方 3 的倍數', '先拿：', `${m} − ${first} = ${m - first}`, '之後：', '跟對方湊成 3'), end: `先拿 ${first} 顆。`,
      play: { kind: 'nim', n: m, k: 2 },
    });
  },
  (rng) => {
    const k = rng.int(2, 4) * 3;
    return PQ(rng, {
      text: `${k} 顆石頭，每次拿 1 或 2 顆，拿最後一顆的人贏。你先拿還是讓對方先拿比較好？`,
      ans: '讓對方先拿', wrongs: ['自己先拿', '都一樣', '要看運氣'],
      hints: [`${k} 是 3 的倍數。`, '面對 3 的倍數的人，一定會輸。'],
      explain: `${k} 是 3 的倍數，先拿的人會輸，所以讓對方先拿，之後每次跟他湊成 3。`,
      steps: ss(`${k}：`, '3 的倍數', '面對它的人：', '會輸', '所以：', '讓對方先'), end: '讓對方先拿。',
      play: { kind: 'nim', n: k, k: 2 },
    });
  },
  (rng) => PQ(rng, {
    text: '石頭遊戲：每次拿 1 或 2 顆，拿最後一顆的人贏。輪到你時剩 3 顆，你會贏還是輸？（對方很聰明）',
    ans: '會輸', wrongs: ['會贏', '一半一半', '平手'],
    hints: ['你拿 1 顆，剩 2 顆，對方拿 2 顆……', '你拿 2 顆，剩 1 顆，對方拿 1 顆……'],
    explain: '不管你拿 1 或 2 顆，對方都能拿走最後的，所以剩 3 顆時輪到你會輸。',
    steps: ss('你拿 1：', '對方拿 2 ✗', '你拿 2：', '對方拿 1 ✗'), end: '會輸。',
    play: { kind: 'nim', n: 3, k: 2 },
  }),
]);

const take13 = Z('take13', '必勝策略', '拿石頭（1到3顆）', 3, [
  (rng) => {
    let n = rng.int(5, 15); if (n % 4 === 0) n++;
    const f = n % 4;
    return PQ(rng, {
      text: `${n} 顆石頭，兩人輪流拿，每次拿 1、2 或 3 顆，拿到最後一顆的人贏。你先拿，第一次拿幾顆一定贏？`,
      ans: f, traps: [1, 2, 3, 4].filter((x) => x !== f).slice(0, 3), unit: ' 顆',
      hints: ['剩 4 顆輪到對方，你一定贏。', '讓剩下的一直是 4 的倍數。'],
      explain: `${n} ÷ 4 餘 ${f}，先拿 ${f} 顆，剩 ${n - f}；之後對方拿幾顆，你就拿湊成 4。`,
      steps: ss('目標：', '留 4 的倍數', '先拿：', `${f}`, '之後：', '湊成 4'), end: `${f} 顆。`,
      play: { kind: 'nim', n, k: 3 },
    });
  },
  (rng) => {
    const t = rng.int(1, 3);
    return PQ(rng, {
      text: `石頭遊戲（每次拿 1～3 顆，拿最後一顆的贏）。剩 4 顆輪到對方，對方拿了 ${t} 顆。你要拿幾顆？`,
      ans: 4 - t, traps: [t, 4, 0].filter((x) => x !== 4 - t), unit: ' 顆',
      hints: ['你的目標是拿到最後一顆。', `剩 ${4 - t} 顆，全部拿走！`],
      explain: `剩 ${4 - t} 顆，你一次拿完就贏了。`,
      steps: ss('對方拿後剩：', `${4 - t}`, '你拿：', `${4 - t}`), end: `${4 - t} 顆。`,
      play: { kind: 'nim', n: 4, k: 3 },
    });
  },
  (rng) => {
    const k = rng.int(2, 4) * 4;
    return PQ(rng, {
      text: `${k} 顆石頭，每次拿 1～3 顆，拿最後一顆的贏。先拿的人會贏還是後拿的人會贏？（兩人都很聰明）`,
      ans: '後拿的人', wrongs: ['先拿的人', '都有可能', '平手'],
      hints: [`${k} 是 4 的倍數。`, '後拿的人每次跟對方湊成 4。'],
      explain: `${k} 是 4 的倍數，後拿的人每次湊成 4，最後一顆一定是他拿。`,
      steps: ss(`${k}：`, '4 的倍數', '後手：', '每次湊 4'), end: '後拿的人。',
      play: { kind: 'nim', n: k, k: 3 },
    });
  },
]);

const count10 = Z('count10', '必勝策略', '搶數到10', 3, [
  (rng) => {
    const N = rng.pick([10, 11, 13, 14, 16, 17]), f = N % 3;
    return PQ(rng, {
      text: `兩人從 1 開始輪流往下數，每次可以數 1 個或 2 個數（例如：「1」或「1、2」），誰數到 ${N} 誰贏。你先數，第一次要數到幾？`,
      ans: N % 3, traps: [1, 2, 3, 0].filter((x) => x !== N % 3).slice(0, 3),
      hints: [`想贏要數到 ${N}，那你要先搶到 ${N - 3}。`, `一直往前推：${range(0, Math.floor(N / 3)).map((i) => N - 3 * i).reverse().join('、')}。`],
      explain: `要搶的數：${range(0, Math.floor(N / 3)).map((i) => N - 3 * i).reverse().join('、')}。第一次數到 ${N % 3}。`,
      steps: ss('要搶的數：', range(0, Math.floor(N / 3)).map((i) => N - 3 * i).reverse().join('、'), '第一次：', `數到 ${N % 3}`), end: `數到 ${N % 3}。${f ? '' : ''}`,
      play: { kind: 'nim', n: N, k: 2, emoji: '🔢' },
    });
  },
  (rng) => PQ(rng, {
    text: '搶數到 10（每次數 1 或 2 個數）。你要贏，一定要搶到哪些數？',
    ans: '1、4、7、10', wrongs: ['2、5、8、10', '3、6、9', '5、10'],
    hints: ['搶到 7，對方只能數到 8 或 9，你就能數到 10。', '再往前推：搶到 4 就能搶到 7。'],
    explain: '10 − 3 = 7，7 − 3 = 4，4 − 3 = 1：搶 1、4、7、10。',
    steps: ss('往前推：', '10 → 7 → 4 → 1'), end: '1、4、7、10。',
    play: { kind: 'nim', n: 10, k: 2, emoji: '🔢' },
  }),
  (rng) => {
    const N = rng.pick([12, 16, 20]);
    return PQ(rng, {
      text: `搶數到 ${N}，每次可以數 1～3 個數。你要搶到哪個數之後，就一定能贏？（選最接近 ${N} 的那個）`,
      ans: N - 4, traps: [N - 3, N - 1, N - 2],
      hints: ['對方最多數 3 個。', `你搶到 ${N - 4}，對方數到 ${N - 3}～${N - 1}，你都能數到 ${N}。`],
      explain: `搶到 ${N - 4}，對方怎麼數你都能數到 ${N}。`,
      steps: ss('搶到：', `${N - 4}`, '對方：', `${N - 3}～${N - 1}`, '你：', `${N} ✓`), end: `${N - 4}。`,
      play: { kind: 'nim', n: N, k: 3, emoji: '🔢' },
    });
  },
]);

const rps = Z('rps', '必勝策略', '剪刀石頭布', 1, [
  (rng) => {
    const H = ['石頭', '剪刀', '布'], i = rng.int(0, 2), beat = [1, 2, 0];
    const [a] = pick(rng, 1);
    return PQ(rng, {
      text: `${a}出了${H[i]}，而且贏了。對方出什麼？`,
      ans: H[beat[i]], wrongs: H.filter((x) => x !== H[beat[i]]).concat(['不知道']),
      hints: ['石頭贏剪刀、剪刀贏布、布贏石頭。', `${H[i]}贏誰？`],
      explain: `${H[i]}贏${H[beat[i]]}。`,
      steps: ss(`${H[i]}贏：`, H[beat[i]]), end: `${H[beat[i]]}。`,
      play: { kind: 'rps' },
    });
  },
  (rng) => {
    const H = ['石頭', '剪刀', '布'], i = rng.int(0, 2), lose = [2, 0, 1];
    return PQ(rng, {
      text: `毛毛知道阿奇一定會出${H[i]}。毛毛要出什麼才會贏？`,
      ans: H[lose[i]], wrongs: H.filter((x) => x !== H[lose[i]]).concat(['都一樣']),
      hints: [`誰能贏${H[i]}？`, '石頭贏剪刀、剪刀贏布、布贏石頭。'],
      explain: `${H[lose[i]]}贏${H[i]}。`,
      steps: ss(`贏${H[i]}的是：`, H[lose[i]]), end: `${H[lose[i]]}。`,
      play: { kind: 'rps' },
    });
  },
  (rng) => {
    const H = ['石頭', '剪刀', '布'], i = rng.int(0, 2);
    return PQ(rng, {
      text: `兩個人都出了${H[i]}，結果是什麼？`,
      ans: '平手', wrongs: ['先出的贏', '後出的贏', '都輸'],
      hints: ['一樣的手勢。', '沒有誰贏誰。'],
      explain: '出一樣就是平手，再來一次。',
      steps: ss('一樣：', '平手'), end: '平手。',
      play: { kind: 'rps' },
    });
  },
]);

const lastLose = Z('lastlose', '必勝策略', '別拿最後一顆', 3, [
  (rng) => {
    let n = rng.int(5, 12); if (n % 3 === 1) n++;
    const f = (n - 1) % 3;
    return PQ(rng, {
      text: `${n} 顆糖，兩人輪流拿，每次 1 或 2 顆，拿到最後一顆的人「輸」。你先拿，第一次拿幾顆一定贏？`,
      ans: f, traps: [3 - f, 0, 3].filter((x) => x !== f), unit: ' 顆',
      hints: ['想辦法留最後 1 顆給對方。', `那就要讓對方面對 1、4、7、10……顆。`],
      explain: `留給對方 ${n - f} 顆（除以 3 餘 1），之後跟他湊成 3，最後剩 1 顆給他。`,
      steps: ss('目標：', '留 1、4、7、10…', '先拿：', `${f}`, '剩：', `${n - f}`), end: `${f} 顆。`,
      play: { kind: 'nim', n, k: 2, lastWins: false, emoji: '🍬' },
    });
  },
  (rng) => PQ(rng, {
    text: '糖果遊戲（每次拿 1 或 2 顆，拿最後一顆的輸）。輪到你時剩 2 顆，你要拿幾顆？',
    ans: 1, traps: [2, 0, 3], unit: ' 顆',
    hints: ['拿最後一顆會輸。', '留 1 顆給對方。'],
    explain: '拿 1 顆，剩 1 顆給對方，他只好拿最後一顆。',
    steps: ss('剩 2：', '拿 1', '對方：', '只能拿最後 1 顆 ✗'), end: '1 顆。',
    play: { kind: 'nim', n: 2, k: 2, lastWins: false, emoji: '🍬' },
  }),
  (rng) => PQ(rng, {
    text: '糖果遊戲（每次拿 1 或 2 顆，拿最後一顆的輸）。輪到你時剩 3 顆，你要拿幾顆？',
    ans: 2, traps: [1, 3, 0], unit: ' 顆',
    hints: ['留 1 顆給對方。', '3 − 1 = 2。'],
    explain: '拿 2 顆，剩 1 顆給對方。',
    steps: ss('剩 3：', '拿 2', '對方：', '拿最後 1 顆 ✗'), end: '2 顆。',
    play: { kind: 'nim', n: 3, k: 2, lastWins: false, emoji: '🍬' },
  }),
]);

export default [
  cutRope, saw, trees, fence, foldPaper, foldRope, cutGrid, floors,
  queue, cats, third, takeApples, ages, legs, middle, weekday, dice, socks, handshake,
  tallest, liar, guessNum, seats, swapFruit, family, race, colorMatch,
  sqRow, triRow, digitSticks, gridSticks, houses, move1, saveSticks,
  cars, snail, foxRiver, boatBack, bridge,
  eggs, strike, pancake, teaPlan, clockAdd, sleep,
  take12, take13, count10, rps, lastLose,
];
