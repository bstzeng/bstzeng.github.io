// 益智挑戰・中年級（三、四年級）50 題：每題三種變化，都有「動手試試看」
import { mkZ, Q, ss, range, sum, NAMES, orderQ, matchQ, uniqueTruth, matchMove, matchFix, matchSvg, STICKS, maxNum, minNum, riverSolve, torchMin, tttMoves, tttWin } from './pzkit.js';
import { sudoku, pourSteps } from '../gifted/gkit.js';

const Z = mkZ(2);
const PQ = (rng, o) => ({ ...Q(rng, o), play: o.play });
const pick = (rng, k) => rng.sample(NAMES, k);
const WK = ['日', '一', '二', '三', '四', '五', '六'];
const uniq = (a, not) => [...new Set(a.map(String))].filter((x) => x !== String(not));
const fmtEq = (e) => e.replace('=', ' = ').replace(/([+−])/, ' $1 ');
function orderPlay(q, lab) { return { ...q, play: { kind: 'slots', slots: range(0, q.meta.n - 1).map(lab), chips: q.meta.items } }; }
function matchPlay(q) { return { ...q, play: { kind: 'grid', rows: q.meta.ps, cols: q.meta.ts } }; }

// ======================= 剪剪切切 =======================
const pond = Z('pond', '剪剪切切', '池塘種樹', 1, [
  (rng) => {
    const g = rng.int(2, 5), n = rng.int(6, 12), L = g * n;
    return PQ(rng, {
      text: `圓形池塘一圈長 ${L} 公尺。沿著池塘每隔 ${g} 公尺種一棵樹，一共種幾棵？`,
      ans: n, traps: [n + 1, n - 1, L], unit: ' 棵',
      hints: ['圍成一圈的時候，頭和尾接在一起。', '一圈：棵數 = 間隔數。'],
      explain: `${L} ÷ ${g} = ${n} 個間隔；圍成一圈，棵數 = 間隔數 = ${n} 棵。`,
      steps: ss('間隔數：', `${L} ÷ ${g} = ${n}`, '圍成一圈：', `棵數 = ${n}`), end: `${n} 棵。`,
      play: { kind: 'dots', n: Math.min(n, 12), emoji: '🌳', loop: true, gapLabel: `${g}m` },
    });
  },
  (rng) => {
    const g = rng.int(2, 4), k = rng.int(2, 4), s = g * k, n = 4 * k;
    return PQ(rng, {
      text: `正方形花園每邊長 ${s} 公尺。四個角都要種樹，沿著四邊每隔 ${g} 公尺種一棵，一共種幾棵？`,
      ans: n, traps: [4 * (k + 1), n + 1, 4 * (k - 1)], unit: ' 棵',
      hints: ['四邊接起來是一整圈。', `一圈長 ${s} × 4 = ${4 * s} 公尺。`],
      explain: `一圈 ${4 * s} 公尺，${4 * s} ÷ ${g} = ${n} 個間隔，圍成一圈就種 ${n} 棵（角上的樹不要重複數）。`,
      steps: ss('一圈：', `${s} × 4 = ${4 * s}`, '間隔：', `${4 * s} ÷ ${g} = ${n}`, '棵數：', `${n}`), end: `${n} 棵。`,
      play: { kind: 'dots', n: Math.min(n, 12), emoji: '🌳', loop: true, gapLabel: `${g}m` },
    });
  },
  (rng) => {
    const g = rng.int(3, 6), k = rng.int(4, 9), L = g * k, n = 2 * (k + 1);
    return PQ(rng, {
      text: `一條路長 ${L} 公尺，路的兩邊從頭到尾都種樹，每隔 ${g} 公尺種一棵（頭尾都種）。一共種幾棵？`,
      ans: n, traps: [k + 1, 2 * k, 2 * k + 1], unit: ' 棵',
      hints: ['先算一邊種幾棵：頭尾都種，棵數 = 間隔數 + 1。', '再乘 2（路的兩邊）。'],
      explain: `一邊：${L} ÷ ${g} = ${k} 個間隔，${k} + 1 = ${k + 1} 棵；兩邊：${k + 1} × 2 = ${n} 棵。`,
      steps: ss('一邊間隔：', `${L} ÷ ${g} = ${k}`, '一邊棵數：', `${k} + 1 = ${k + 1}`, '兩邊：', `${k + 1} × 2 = ${n}`), end: `${n} 棵。`,
      play: { kind: 'dots', n: k, emoji: '🌳', gapLabel: `${g}m` },
    });
  },
]);

const stairsTime = Z('stairs', '剪剪切切', '爬樓梯', 2, [
  (rng) => {
    const a = rng.int(3, 4), t = rng.int(2, 4) * (a - 1), per = t / (a - 1), b = rng.int(6, 9), ans = per * (b - 1);
    return PQ(rng, {
      text: `毛毛從 1 樓走到 ${a} 樓要 ${t} 秒。照這樣的速度，從 1 樓走到 ${b} 樓要幾秒？`,
      ans, traps: [(t / a) * b === Math.floor((t / a) * b) ? (t / a) * b : ans + per, per * b, ans - per], unit: ' 秒',
      hints: [`從 1 樓到 ${a} 樓，只爬了 ${a - 1} 層樓梯。`, `每層要 ${t} ÷ ${a - 1} 秒。`],
      explain: `1 樓到 ${a} 樓爬 ${a - 1} 層，每層 ${per} 秒；到 ${b} 樓要爬 ${b - 1} 層：${b - 1} × ${per} = ${ans} 秒。`,
      steps: ss('每層：', `${t} ÷ ${a - 1} = ${per}`, `到 ${b} 樓：`, `${b - 1} 層 × ${per} = ${ans}`), end: `${ans} 秒。`,
      play: { kind: 'floors', top: b },
    });
  },
  (rng) => {
    const s = rng.int(12, 20), a = rng.int(2, 3), b = rng.int(5, 8), ans = s * (b - a);
    return PQ(rng, {
      text: `每層樓梯有 ${s} 階。小礫住 ${a} 樓，阿奇住 ${b} 樓。小礫從家走到阿奇家要走幾階？`,
      ans, traps: [s * (b - a + 1), s * b, s * (b - a - 1)], unit: ' 階',
      hints: [`從 ${a} 樓到 ${b} 樓，要爬 ${b} − ${a} 層。`, `每層 ${s} 階。`],
      explain: `${b} − ${a} = ${b - a} 層，${b - a} × ${s} = ${ans} 階。`,
      steps: ss('層數：', `${b} − ${a} = ${b - a}`, '階數：', `${b - a} × ${s} = ${ans}`), end: `${ans} 階。`,
      play: { kind: 'floors', top: b, steps: s },
    });
  },
  (rng) => {
    const s = rng.int(10, 18), b = rng.int(4, 7), tot = s * (b - 1);
    return PQ(rng, {
      text: `天天從 1 樓爬到頂樓，一共爬了 ${tot} 階。每層樓梯 ${s} 階。頂樓是幾樓？`,
      ans: b, traps: [b - 1, b + 1, Math.round(tot / s) + 2], unit: ' 樓',
      hints: [`${tot} ÷ ${s} 是爬了幾「層」。`, '爬了幾層，再加上原本的 1 樓。'],
      explain: `${tot} ÷ ${s} = ${b - 1} 層，1 + ${b - 1} = ${b} 樓。`,
      steps: ss('爬了幾層：', `${tot} ÷ ${s} = ${b - 1}`, '頂樓：', `1 + ${b - 1} = ${b}`), end: `${b} 樓。`,
      play: { kind: 'floors', top: b + 1, steps: s },
    });
  },
]);

const bellTime = Z('bell', '剪剪切切', '敲鐘與鋸木', 2, [
  (rng) => {
    const g = rng.int(2, 4), a = rng.int(4, 6), b = rng.int(8, 12), t = g * (a - 1), ans = g * (b - 1);
    return PQ(rng, {
      text: `時鐘 ${a} 點敲 ${a} 下，從第一下到最後一下共 ${t} 秒。${b} 點敲 ${b} 下，要幾秒？`,
      ans, traps: [(t / a) * b === Math.floor((t / a) * b) ? (t / a) * b : ans + g, g * b, ans - g], unit: ' 秒',
      hints: [`敲 ${a} 下，中間只有 ${a - 1} 個間隔。`, `每個間隔 ${t} ÷ ${a - 1} 秒。`],
      explain: `每個間隔 ${t} ÷ ${a - 1} = ${g} 秒；敲 ${b} 下有 ${b - 1} 個間隔：${b - 1} × ${g} = ${ans} 秒。`,
      steps: ss('每個間隔：', `${t} ÷ ${a - 1} = ${g}`, `敲 ${b} 下：`, `${b - 1} × ${g} = ${ans}`), end: `${ans} 秒。`,
      play: { kind: 'bell', gap: g },
    });
  },
  (rng) => {
    const m = rng.int(2, 4), a = rng.int(3, 4), b = rng.int(6, 9), t = m * (a - 1), ans = m * (b - 1);
    return PQ(rng, {
      text: `小礫把一根木頭鋸成 ${a} 段要 ${t} 分鐘。如果要鋸成 ${b} 段，要幾分鐘？`,
      ans, traps: [m * b, (t / a) * b === Math.floor((t / a) * b) ? (t / a) * b : ans + m, ans - m], unit: ' 分鐘',
      hints: [`鋸成 ${a} 段只鋸 ${a - 1} 刀。`, `一刀 ${t} ÷ ${a - 1} 分鐘。`],
      explain: `一刀 ${m} 分鐘；${b} 段要鋸 ${b - 1} 刀：${b - 1} × ${m} = ${ans} 分鐘。`,
      steps: ss('一刀：', `${t} ÷ ${a - 1} = ${m}`, `${b} 段：`, `${b - 1} 刀 × ${m} = ${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'rope', len: b, unit: '段木頭' },
    });
  },
  (rng) => {
    const a = rng.int(1, 3), b = rng.int(a + 3, 7), ans = range(a, b).reduce((x, y) => x + y, 0);
    return PQ(rng, {
      text: `咕咕雞的時鐘每到整點，幾點就敲幾下。從 ${a} 點到 ${b} 點（都算），一共敲幾下？`,
      ans, traps: [ans - a, ans + b + 1, (b - a + 1) * b], unit: ' 下',
      hints: ['把每個整點敲的下數加起來。', range(a, b).join(' + ')],
      explain: `${range(a, b).join(' + ')} = ${ans} 下。`,
      steps: ss('每個整點：', range(a, b).join('、'), '加起來：', `${ans}`), end: `${ans} 下。`,
      play: { kind: 'clock', h: a },
    });
  },
]);

const foldHole = Z('hole', '剪剪切切', '摺紙打洞', 2, [
  (rng) => {
    const n = rng.int(2, 4);
    return PQ(rng, {
      text: `一張紙對折 ${n} 次，在上面打 1 個洞（打穿全部的紙）。打開來，紙上有幾個洞？`,
      ans: 2 ** n, traps: [2 * n, n + 1, 2 ** n - 1], unit: ' 個',
      hints: ['每對折一次，紙的層數就變 2 倍。', '打穿幾層，就有幾個洞。'],
      explain: `對折 ${n} 次有 ${range(1, n).map(() => 2).join(' × ')} = ${2 ** n} 層，打 1 個洞就是 ${2 ** n} 個洞。`,
      steps: range(1, n).map((i) => ({ say: `對折 ${i} 次：`, eq: `${2 ** i} 層` })), end: `${2 ** n} 個洞。`,
      play: { kind: 'fold', mode: 'paper', max: n },
    });
  },
  (rng) => {
    const n = rng.int(1, 3), k = rng.int(2, 3), ans = k * 2 ** n;
    return PQ(rng, {
      text: `一張紙對折 ${n} 次，在上面打 ${k} 個洞（都打穿）。打開來一共有幾個洞？`,
      ans, traps: [k + 2 ** n, k * 2 * n === ans ? ans + k : k * 2 * n, 2 ** n], unit: ' 個',
      hints: [`對折 ${n} 次是幾層？`, '每打 1 個洞，每一層都有 1 個洞。'],
      explain: `${2 ** n} 層 × ${k} 個 = ${ans} 個洞。`,
      steps: ss('層數：', `${2 ** n}`, '洞：', `${2 ** n} × ${k} = ${ans}`), end: `${ans} 個。`,
      play: { kind: 'fold', mode: 'paper', max: n },
    });
  },
  (rng) => {
    const n = rng.int(3, 5), ans = 2 ** n;
    return PQ(rng, {
      text: `灰灰把一張紙對折 ${n} 次，這時候紙有幾層？`,
      ans, traps: [2 * n, n + 1, ans / 2], unit: ' 層',
      hints: ['對折 1 次是 2 層。', '每多折一次，層數乘 2。'],
      explain: `${range(1, n).map(() => 2).join(' × ')} = ${ans} 層。`,
      steps: range(1, n).map((i) => ({ say: `對折 ${i} 次：`, eq: `${2 ** i} 層` })), end: `${ans} 層。`,
      play: { kind: 'fold', mode: 'paper', max: n },
    });
  },
]);

const ropeFold = Z('ropefold', '剪剪切切', '繩子對折再剪', 3, [
  (rng) => {
    const n = rng.int(1, 3), ans = 2 ** n + 1;
    return PQ(rng, {
      text: `一條繩子對折 ${n} 次，再從正中間剪一刀。繩子變成幾段？`,
      ans, traps: [2 ** n, 2 ** (n + 1), n + 2], unit: ' 段',
      hints: [`對折 ${n} 次，疊在一起有 ${2 ** n} 股。`, '剪一刀剪斷每一股；段數 = 剪斷的地方 + 1。'],
      explain: `${2 ** n} 股一起剪，等於在繩子上剪了 ${2 ** n} 個地方，${2 ** n} + 1 = ${ans} 段。`,
      steps: ss('股數：', `${2 ** n}`, '剪斷的地方：', `${2 ** n}`, '段數：', `${2 ** n} + 1 = ${ans}`), end: `${ans} 段。`,
      play: { kind: 'fold', mode: 'rope', max: 3 },
    });
  },
  (rng) => {
    const n = rng.int(1, 2), k = rng.int(2, 3), ans = 2 ** n * k + 1;
    return PQ(rng, {
      text: `一條繩子對折 ${n} 次後，剪 ${k} 刀（每刀都剪斷全部）。打開來有幾段？`,
      ans, traps: [2 ** n * k, ans + 1, 2 ** n + k], unit: ' 段',
      hints: [`對折 ${n} 次有 ${2 ** n} 股，每刀剪斷 ${2 ** n} 個地方。`, `${k} 刀一共剪斷幾個地方？段數再加 1。`],
      explain: `${k} × ${2 ** n} = ${2 ** n * k} 個剪斷的地方，段數 ${2 ** n * k} + 1 = ${ans}。`,
      steps: ss('剪斷的地方：', `${k} × ${2 ** n} = ${2 ** n * k}`, '段數：', `${ans}`), end: `${ans} 段。`,
      play: { kind: 'fold', mode: 'rope', max: 2, cuts: 3 },
    });
  },
  (rng) => {
    const n = rng.int(1, 3), ans = 2 ** n + 1;
    return PQ(rng, {
      text: `萊德把一條繩子對折了幾次，再從正中間剪一刀，結果變成 ${ans} 段。他對折了幾次？`,
      ans: n, traps: [n + 1, ans - 1, n + 2].filter((x) => x !== n), unit: ' 次',
      hints: [`${ans} 段表示剪斷了 ${ans - 1} 個地方。`, `${ans - 1} 股繩子是對折幾次？`],
      explain: `${ans} − 1 = ${ans - 1} 股，${ans - 1} = ${range(1, n).map(() => 2).join(' × ')}，所以對折 ${n} 次。`,
      steps: ss('股數：', `${ans} − 1 = ${ans - 1}`, '對折次數：', `${n}`), end: `${n} 次。`,
      play: { kind: 'fold', mode: 'rope', max: 3 },
    });
  },
]);

const chain = Z('chain', '剪剪切切', '接鐵鍊', 3, [
  (rng) => {
    const k = rng.int(3, 7);
    return PQ(rng, {
      text: `有 ${k} 段鐵鍊，要接成一長條（不要圍成圈）。打開一個環、再合起來可以接住兩段。最少要打開幾個環？`,
      ans: k - 1, traps: [k, k + 1, 2 * (k - 1)], unit: ' 個',
      hints: ['2 段要接 1 個地方。', `${k} 段排成一條，中間有幾個接頭？`],
      explain: `${k} 段排成一條，中間有 ${k - 1} 個接頭，每個接頭打開 1 個環：${k - 1} 個。`,
      steps: ss('接頭：', `${k} − 1 = ${k - 1}`, '打開：', `${k - 1} 個環`), end: `${k - 1} 個。`,
      play: { kind: 'tap', items: range(1, k).map((i) => `⛓${i}`), note: '每一個是一段鐵鍊。點一下做記號，想想接頭在哪裡。' },
    });
  },
  (rng) => {
    const k = rng.int(3, 7);
    return PQ(rng, {
      text: `有 ${k} 段鐵鍊，要接成一個大圓圈。打開一個環可以接住兩段。最少要打開幾個環？`,
      ans: k, traps: [k - 1, k + 1, 2 * k], unit: ' 個',
      hints: ['圍成圈，最後一段還要接回第一段。', '圓圈的接頭數 = 段數。'],
      explain: `${k} 段圍成圈有 ${k} 個接頭：要打開 ${k} 個環。`,
      steps: ss('接成一條：', `${k - 1} 個接頭`, '再接回頭：', `+1 = ${k}`), end: `${k} 個。`,
      play: { kind: 'tap', items: range(1, k).map((i) => `⛓${i}`), note: '把鐵鍊排成一圈，數數接頭。' },
    });
  },
  (rng) => {
    const k = rng.pick([4, 5, 7, 8]);
    let t = 1;
    while (t < k - Math.floor(t / 3)) t++;
    const f = Math.floor(t / 3);
    return PQ(rng, {
      text: `有 ${k} 段鐵鍊，每段都是 3 個環。要接成一個大圓圈，最少要打開幾個環？（打開的環可以拿去接別段）`,
      ans: t, traps: uniq([k, k - 1, t + 1, t - 1], t).map(Number).filter((x) => x > 0), unit: ' 個',
      hints: ['把某一段的 3 個環全部打開，這一段就「不見了」，剩下的段數變少。', `打開 ${f} 整段，剩 ${k - f} 段要接。`],
      explain: `打開 ${f} 整段（${3 * f} 個環）${t > 3 * f ? `，再打開 ${t - 3 * f} 個環` : ''}，一共 ${t} 個環；剩下 ${k - f} 段圍成圈需要 ${k - f} 個環，剛好夠。`,
      steps: ss('打開整段：', `${f} 段 = ${3 * f} 個環`, '剩下要接：', `${k - f} 段 → ${k - f} 個接頭`, '一共打開：', `${t} 個`), end: `${t} 個。`,
      play: { kind: 'tap', items: range(1, k).map((i) => `ⓞⓞⓞ`), note: '每一個是 3 個環的鐵鍊，點一下表示整段打開。' },
    });
  },
]);

// ======================= 想清楚再答 =======================
const chickRabbit = Z('cr', '想清楚再答', '雞兔同籠', 2, [
  (rng) => {
    const c = rng.int(3, 10), r = rng.int(2, 8), H = c + r, L = 2 * c + 4 * r;
    return PQ(rng, {
      text: `籠子裡有雞和兔子，一共 ${H} 個頭、${L} 隻腳。兔子有幾隻？`,
      ans: r, traps: [c, H - r + 1, r + 1], unit: ' 隻',
      hints: [`假設全部是雞：${H} × 2 = ${2 * H} 隻腳。`, '每把一隻雞換成兔子，腳多 2 隻。'],
      explain: `全部是雞有 ${2 * H} 隻腳，少了 ${L} − ${2 * H} = ${L - 2 * H} 隻；每隻兔子多 2 隻腳：${L - 2 * H} ÷ 2 = ${r} 隻兔子。`,
      steps: ss('假設都是雞：', `${H} × 2 = ${2 * H}`, '差：', `${L} − ${2 * H} = ${L - 2 * H}`, '兔子：', `${L - 2 * H} ÷ 2 = ${r}`), end: `${r} 隻。`,
      play: { kind: 'counter', items: [{ n: '🐔 雞', v: [1, 2] }, { n: '🐰 兔', v: [1, 4] }], labels: ['頭', '腳'] },
    });
  },
  (rng) => {
    const a = rng.int(3, 9), b = rng.int(2, 7), N = a + b, W = 2 * a + 3 * b;
    return PQ(rng, {
      text: `公園有腳踏車和三輪車一共 ${N} 台，輪子一共 ${W} 個。三輪車有幾台？`,
      ans: b, traps: [a, b + 1, N - b + 1], unit: ' 台',
      hints: [`假設全部是腳踏車：${N} × 2 = ${2 * N} 個輪子。`, '每換成一台三輪車，多 1 個輪子。'],
      explain: `全部腳踏車 ${2 * N} 個輪子，差 ${W - 2 * N} 個，每台三輪車多 1 個：${W - 2 * N} 台三輪車。`,
      steps: ss('都是腳踏車：', `${N} × 2 = ${2 * N}`, '差：', `${W} − ${2 * N} = ${W - 2 * N}`, '三輪車：', `${b}`), end: `${b} 台。`,
      play: { kind: 'counter', items: [{ n: '🚲 腳踏車', v: [1, 2] }, { n: '🛺 三輪車', v: [1, 3] }], labels: ['台', '輪子'] },
    });
  },
  (rng) => {
    const s = rng.int(2, 6), b = rng.int(2, 6), N = s + b, L = 8 * s + 6 * b;
    return PQ(rng, {
      text: `蜘蛛有 8 隻腳，甲蟲有 6 隻腳。現在有蜘蛛和甲蟲一共 ${N} 隻，腳一共 ${L} 隻。蜘蛛有幾隻？`,
      ans: s, traps: [b, s + 1, s + 2], unit: ' 隻',
      hints: [`假設都是甲蟲：${N} × 6 = ${6 * N} 隻腳。`, '每換一隻蜘蛛多 2 隻腳。'],
      explain: `都是甲蟲 ${6 * N} 隻腳，差 ${L - 6 * N}，÷ 2 = ${s} 隻蜘蛛。`,
      steps: ss('都是甲蟲：', `${N} × 6 = ${6 * N}`, '差：', `${L} − ${6 * N} = ${L - 6 * N}`, '蜘蛛：', `${L - 6 * N} ÷ 2 = ${s}`), end: `${s} 隻。`,
      play: { kind: 'counter', items: [{ n: '🕷 蜘蛛', v: [1, 8] }, { n: '🪲 甲蟲', v: [1, 6] }], labels: ['隻', '腳'] },
    });
  },
]);

const ageSum = Z('age', '想清楚再答', '年齡問題', 2, [
  (rng) => {
    const [a, b] = pick(rng, 2), y = rng.int(6, 10), d = rng.int(2, 6), o = y + d, S = y + o;
    return PQ(rng, {
      text: `${a}和${b}的年齡加起來是 ${S} 歲，${a}比${b}大 ${d} 歲。${a}幾歲？`,
      ans: o, traps: [y, S / 2 === Math.floor(S / 2) ? S / 2 + 1 : o + 1, o - 1], unit: ' 歲',
      hints: [`如果${a}少 ${d} 歲，兩人就一樣大。`, `(${S} − ${d}) ÷ 2 是${b}的年齡。`],
      explain: `${b}：(${S} − ${d}) ÷ 2 = ${y} 歲，${a}：${y} + ${d} = ${o} 歲。`,
      steps: ss(`${b}：`, `(${S} − ${d}) ÷ 2 = ${y}`, `${a}：`, `${y} + ${d} = ${o}`), end: `${o} 歲。`,
      play: { kind: 'age', names: [a, b], ages: [o - 4, y - 4] },
    });
  },
  (rng) => {
    let s, f, k, x;
    do { k = rng.int(2, 4); s = rng.int(4, 10); f = rng.int(28, 40); x = (f - k * s) / (k - 1); } while (!(Number.isInteger(x) && x > 0 && x <= 15));
    return PQ(rng, {
      text: `古威市長今年 ${f} 歲，他的姪子今年 ${s} 歲。幾年後，市長的年齡是姪子的 ${k} 倍？`,
      ans: x, traps: [x + 1, x + 2, Math.abs(x - 1) || x + 3], unit: ' 年',
      hints: [`兩人永遠相差 ${f - s} 歲。`, `市長是姪子的 ${k} 倍時，相差的 ${f - s} 歲是姪子年齡的 ${k - 1} 倍。`],
      explain: `差 ${f - s} 歲 ÷ ${k - 1} = ${s + x} 歲（那時姪子的年齡），${s + x} − ${s} = ${x} 年後。`,
      steps: ss('年齡差：', `${f} − ${s} = ${f - s}`, '那時姪子：', `${f - s} ÷ ${k - 1} = ${s + x}`, '幾年後：', `${s + x} − ${s} = ${x}`), end: `${x} 年後。`,
      play: { kind: 'age', names: ['市長', '姪子'], ages: [f, s] },
    });
  },
  (rng) => {
    const [a, b, c] = pick(rng, 3), x = rng.int(5, 9), d1 = rng.int(1, 3), d2 = rng.int(1, 3), S = x + (x + d1) + (x + d1 + d2);
    return PQ(rng, {
      text: `${a}比${b}大 ${d1} 歲，${b}比${c}大 ${d2} 歲，三人年齡加起來 ${S} 歲。${c}幾歲？`,
      ans: x, traps: [x + d1, x + 1, Math.round(S / 3)].filter((v) => v !== x), unit: ' 歲',
      hints: [`把${a}、${b}都變成和${c}一樣大，要減掉多少？`, `${a}比${c}大 ${d1 + d2} 歲。`],
      explain: `${S} − ${d1 + d2} − ${d2} = ${3 * x}，÷ 3 = ${x} 歲。`,
      steps: ss('都變成和' + c + '一樣：', `${S} − ${d1 + d2} − ${d2} = ${3 * x}`, `${c}：`, `${3 * x} ÷ 3 = ${x}`), end: `${x} 歲。`,
      play: { kind: 'age', names: [b, c], ages: [x + d2, x] },
    });
  },
]);

const pigeon = Z('pigeon', '想清楚再答', '最倒楣的情況', 2, [
  (rng) => {
    const c = rng.int(3, 5);
    return PQ(rng, {
      text: `抽屜裡有 ${c} 種顏色的襪子，每種都很多。閉著眼睛拿，至少要拿幾隻，才能保證有 2 隻同顏色？`,
      ans: c + 1, traps: [c, 2 * c, 2], unit: ' 隻',
      hints: ['想想最倒楣的情況：每種顏色都先拿到 1 隻。', `拿了 ${c} 隻都不同色，再拿 1 隻一定會重複。`],
      explain: `最倒楣：前 ${c} 隻各一種顏色；第 ${c + 1} 隻一定和前面某一隻同色。`,
      steps: ss('最倒楣：', `${c} 隻都不同色`, '再拿 1 隻：', `${c + 1} 隻`), end: `${c + 1} 隻。`,
      play: { kind: 'bag', colors: ['🔴', '🔵', '🟢', '🟡', '🟣'].slice(0, c) },
    });
  },
  (rng) => {
    const r = rng.int(3, 8), b = rng.int(3, 8), ans = Math.max(r, b) + 1;
    return PQ(rng, {
      text: `袋子裡有紅球 ${r} 顆、藍球 ${b} 顆。閉著眼睛拿，至少要拿幾顆，才能保證拿到兩種顏色都有？`,
      ans, traps: [2, 3, r + b], unit: ' 顆',
      hints: ['最倒楣：一直拿到同一種顏色。', `最多會連續拿到 ${Math.max(r, b)} 顆同色。`],
      explain: `最倒楣把 ${Math.max(r, b)} 顆${r >= b ? '紅' : '藍'}球全拿完，再拿 1 顆一定是另一色：${ans} 顆。`,
      steps: ss('最倒楣：', `${Math.max(r, b)} 顆同色`, '再 1 顆：', `${ans}`), end: `${ans} 顆。`,
      play: { kind: 'bag', colors: ['🔴', '🔵'], unit: '顆' },
    });
  },
  (rng) => {
    const r = rng.int(3, 6), b = rng.int(2, 6), g = rng.int(2, 6), ans = b + g + 2;
    return PQ(rng, {
      text: `箱子裡有紅積木 ${r} 個、藍積木 ${b} 個、綠積木 ${g} 個。閉著眼睛拿，至少拿幾個才能保證有 2 個紅的？`,
      ans, traps: [3, 2 + b, r + 1].filter((x) => x !== ans), unit: ' 個',
      hints: ['最倒楣：先把不是紅色的全部拿光。', `藍 ${b} + 綠 ${g} 都拿完，再拿 2 個。`],
      explain: `最倒楣：${b} + ${g} = ${b + g} 個都不是紅色，接著再拿 2 個都是紅的：${ans} 個。`,
      steps: ss('不是紅的：', `${b} + ${g} = ${b + g}`, '再拿 2 個紅：', `${ans}`), end: `${ans} 個。`,
      play: { kind: 'bag', colors: ['🟥', '🟦', '🟩'], unit: '個' },
    });
  },
]);

const pages = Z('pages', '想清楚再答', '數頁碼', 3, [
  (rng) => {
    const n = rng.int(20, 60), ans = 9 + 2 * (n - 9);
    return PQ(rng, {
      text: `一本故事書有 ${n} 頁，從第 1 頁開始編頁碼。印頁碼一共要用幾個數字？（例如 12 用 2 個數字）`,
      ans, traps: [2 * n, n, ans + 9], unit: ' 個',
      hints: ['1～9 頁每頁 1 個數字。', `10～${n} 頁每頁 2 個數字。`],
      explain: `1～9：9 個；10～${n}：${n - 9} 頁 × 2 = ${2 * (n - 9)} 個；一共 ${ans} 個。`,
      steps: ss('1～9 頁：', '9', `10～${n} 頁：`, `${n - 9} × 2 = ${2 * (n - 9)}`, '合起來：', `${ans}`), end: `${ans} 個。`,
      play: { kind: 'pages', start: 9 },
    });
  },
  (rng) => {
    const n = rng.int(20, 80), D = 9 + 2 * (n - 9);
    return PQ(rng, {
      text: `一本書的頁碼一共用了 ${D} 個數字（從第 1 頁開始）。這本書有幾頁？`,
      ans: n, traps: [Math.round(D / 2), n + 9, n - 1], unit: ' 頁',
      hints: ['前 9 頁用了 9 個數字。', `剩下 ${D - 9} 個數字，每頁 2 個。`],
      explain: `(${D} − 9) ÷ 2 = ${n - 9} 頁（兩位數的頁），9 + ${n - 9} = ${n} 頁。`,
      steps: ss('兩位數頁：', `(${D} − 9) ÷ 2 = ${n - 9}`, '一共：', `9 + ${n - 9} = ${n}`), end: `${n} 頁。`,
      play: { kind: 'pages', start: 9 },
    });
  },
  (rng) => {
    const n = rng.int(20, 40), d = rng.int(1, 3);
    const ans = range(1, n).map(String).join('').split('').filter((x) => x === String(d)).length;
    return PQ(rng, {
      text: `從 1 寫到 ${n}，數字「${d}」一共寫了幾次？（例如 ${d}${d} 要算 2 次）`,
      ans, traps: [ans - 1, ans + 1, ans + 10].filter((x) => x > 0), unit: ' 次',
      hints: [`先數個位是 ${d} 的數。`, `再數十位是 ${d} 的數（${d}0～${d}9）。`],
      explain: `個位是 ${d}：${range(1, n).filter((x) => x % 10 === d).join('、')}；十位是 ${d}：${range(1, n).filter((x) => Math.floor(x / 10) === d).join('、') || '沒有'}。一共 ${ans} 次。`,
      steps: ss('個位：', `${range(1, n).filter((x) => x % 10 === d).length} 次`, '十位：', `${range(1, n).filter((x) => Math.floor(x / 10) === d).length} 次`, '合起來：', `${ans}`), end: `${ans} 次。`,
      play: { kind: 'cross', from: 1, to: n },
    });
  },
]);

const games = Z('games', '想清楚再答', '比賽幾場', 2, [
  (rng) => {
    const n = rng.int(4, 7), ns = pick(rng, n), ans = (n * (n - 1)) / 2;
    return PQ(rng, {
      text: `${ns.join('、')}比賽下棋，每兩個人都要比一場。一共要比幾場？`,
      ans, traps: [n * (n - 1), n * 2, ans + 1], unit: ' 場',
      hints: [`每個人要和其他 ${n - 1} 人比。`, `${n} × ${n - 1}，但每一場被算了 2 次。`],
      explain: `${n} × ${n - 1} ÷ 2 = ${ans} 場。`,
      steps: ss('每人比：', `${n - 1} 場`, '一共：', `${n} × ${n - 1} ÷ 2 = ${ans}`), end: `${ans} 場。`,
      play: { kind: 'connect', names: ns },
    });
  },
  (rng) => {
    const n = rng.int(6, 16);
    return PQ(rng, {
      text: `${n} 隊參加淘汰賽，每場比賽輸的隊伍就被淘汰，最後剩 1 隊冠軍。一共要比幾場？`,
      ans: n - 1, traps: [n, Math.ceil(n / 2), n + 1], unit: ' 場',
      hints: ['每比一場，就淘汰 1 隊。', `要淘汰幾隊才剩冠軍？`],
      explain: `${n} 隊要淘汰 ${n - 1} 隊，每場淘汰 1 隊：${n - 1} 場。`,
      steps: ss('要淘汰：', `${n} − 1 = ${n - 1} 隊`, '每場淘汰 1 隊：', `${n - 1} 場`), end: `${n - 1} 場。`,
      play: { kind: 'group', n, cap: 2, emoji: '⚽', box: '🏟' },
    });
  },
  (rng) => {
    const n = rng.int(4, 8), M = (n * (n - 1)) / 2;
    return PQ(rng, {
      text: `一群小朋友比賽，每兩人都比一場，一共比了 ${M} 場。有幾位小朋友？`,
      ans: n, traps: [n + 1, n - 1, Math.round(M / 2)], unit: ' 位',
      hints: ['試試看：4 人比 6 場、5 人比 10 場……', '人數 × (人數 − 1) ÷ 2 = 場數。'],
      explain: `${n} × ${n - 1} ÷ 2 = ${M}，所以有 ${n} 位。`,
      steps: range(3, n).map((k) => ({ say: `${k} 人：`, eq: `${(k * (k - 1)) / 2} 場` })), end: `${n} 位。`,
      play: { kind: 'connect', names: pick(rng, Math.min(n, 7)) },
    });
  },
]);

const lineup = Z('line', '想清楚再答', '排隊與方陣', 1, [
  (rng) => {
    const a = rng.int(4, 12), b = rng.int(4, 12), w = rng.pick(NAMES);
    return PQ(rng, {
      text: `${w}排隊，從前面數是第 ${a} 個，從後面數是第 ${b} 個。這一排一共有幾個人？`,
      ans: a + b - 1, traps: [a + b, a + b + 1, a + b - 2], unit: ' 人',
      hints: [`${w}被數了兩次。`, `${a} + ${b} 要減掉重複的 1。`],
      explain: `${a} + ${b} − 1 = ${a + b - 1} 人。`,
      steps: ss('相加：', `${a} + ${b} = ${a + b}`, `${w}算了兩次：`, `${a + b} − 1 = ${a + b - 1}`), end: `${a + b - 1} 人。`,
      play: { kind: 'tap', items: range(1, Math.min(a + b - 1, 16)).map(() => '🧍'), note: '點一個當作自己，從前面、後面各數數看。' },
    });
  },
  (rng) => {
    const k = rng.int(4, 9), ans = 4 * k - 4;
    return PQ(rng, {
      text: `狗狗們排成正方形方陣，每邊 ${k} 隻。最外面一圈有幾隻？`,
      ans, traps: [4 * k, k * k, 4 * k - 2], unit: ' 隻',
      hints: ['四個角上的狗狗同時在兩條邊上。', `4 × ${k} 要扣掉重複的 4 個角。`],
      explain: `4 × ${k} − 4 = ${ans} 隻。`,
      steps: ss('四邊：', `4 × ${k} = ${4 * k}`, '扣掉角：', `${4 * k} − 4 = ${ans}`), end: `${ans} 隻。`,
      play: { kind: 'cutgrid' },
    });
  },
  (rng) => {
    const a = rng.int(3, 8), b = rng.int(3, 8), [x, y] = pick(rng, 2), m = rng.int(1, 4), tot = a + 1 + m + 1 + b;
    return PQ(rng, {
      text: `${x}前面有 ${a} 個人，${y}後面有 ${b} 個人，${x}和${y}中間有 ${m} 個人（${x}在${y}前面）。這一排有幾個人？`,
      ans: tot, traps: [a + b + m, a + b + m + 1, tot + 1], unit: ' 人',
      hints: [`把${x}和${y}自己也算進去。`, `${a} + 1 + ${m} + 1 + ${b}`],
      explain: `${a} + 1（${x}）+ ${m} + 1（${y}）+ ${b} = ${tot} 人。`,
      steps: ss('前面：', `${a}`, `加${x}、中間、${y}：`, `+ 1 + ${m} + 1`, '後面：', `+ ${b} = ${tot}`), end: `${tot} 人。`,
      play: { kind: 'tap', items: range(1, Math.min(tot, 18)).map(() => '🧍'), note: '點兩個當作' + x + '和' + y + '，排排看。' },
    });
  },
]);

const coins = Z('coins', '想清楚再答', '湊錢', 3, [
  (rng) => {
    const N = rng.int(11, 25);
    let ans = 0;
    for (let t = 0; t * 10 <= N; t++) for (let f = 0; t * 10 + f * 5 <= N; f++) ans++;
    return PQ(rng, {
      text: `用 1 元、5 元、10 元硬幣（每種都很多）湊出 ${N} 元，有幾種不同的湊法？`,
      ans, traps: [ans + 1, ans - 1, ans + 2], unit: ' 種',
      hints: ['先決定用幾個 10 元，再決定用幾個 5 元，剩下的用 1 元補。', '有系統地一個一個列出來。'],
      explain: `10 元可以用 0～${Math.floor(N / 10)} 個，每一種再看 5 元能用幾個；一共 ${ans} 種。`,
      steps: range(0, Math.floor(N / 10)).map((t) => ({ say: `用 ${t} 個 10 元：`, eq: `5 元可以用 0～${Math.floor((N - 10 * t) / 5)} 個 → ${Math.floor((N - 10 * t) / 5) + 1} 種` })), end: `${ans} 種。`,
      play: { kind: 'counter', items: [{ n: '🪙 1 元', v: [1] }, { n: '🪙 5 元', v: [5] }, { n: '🪙 10 元', v: [10] }], labels: ['一共（元）'] },
    });
  },
  (rng) => {
    const N = rng.int(23, 99), f = Math.floor(N / 50), r1 = N % 50, t = Math.floor(r1 / 10), r2 = r1 % 10, v = Math.floor(r2 / 5), o = r2 % 5, ans = f + t + v + o;
    return PQ(rng, {
      text: `用 1 元、5 元、10 元、50 元硬幣湊出 ${N} 元，最少要用幾枚硬幣？`,
      ans, traps: [ans + 1, ans + 2, ans - 1].filter((x) => x > 0), unit: ' 枚',
      hints: ['先用最大的硬幣，能用就用。', '剩下的再用小一點的。'],
      explain: `${f ? `50 元 ${f} 枚、` : ''}10 元 ${t} 枚、5 元 ${v} 枚、1 元 ${o} 枚，一共 ${ans} 枚。`,
      steps: ss('50 元：', `${f} 枚`, '10 元：', `${t} 枚`, '5 元：', `${v} 枚`, '1 元：', `${o} 枚`), end: `${ans} 枚。`,
      play: { kind: 'counter', items: [{ n: '1 元', v: [1, 1] }, { n: '5 元', v: [5, 1] }, { n: '10 元', v: [10, 1] }, { n: '50 元', v: [50, 1] }], labels: ['錢', '枚數'] },
    });
  },
  (rng) => {
    const N = rng.int(14, 30);
    let ans = 0;
    const ways = [];
    for (let f = 0; f * 5 <= N; f++) if ((N - 5 * f) % 2 === 0) { ans++; ways.push(`${f} 個 5 元 + ${(N - 5 * f) / 2} 個 2 元`); }
    return PQ(rng, {
      text: `只有 2 元和 5 元的硬幣（每種都很多），要剛好湊出 ${N} 元，有幾種湊法？`,
      ans, traps: [ans + 1, ans + 2, Math.max(ans - 1, 0) || ans + 3], unit: ' 種',
      hints: ['先決定用幾個 5 元。', '剩下的錢要能被 2 整除才行。'],
      explain: ways.join('；') + `，一共 ${ans} 種。`,
      steps: ways.map((w, i) => ({ say: i ? '' : '列出來：', eq: w })), end: `${ans} 種。`,
      play: { kind: 'counter', items: [{ n: '2 元', v: [2] }, { n: '5 元', v: [5] }], labels: ['一共（元）'] },
    });
  },
]);

// ======================= 推理偵探 =======================
export function liarMid(rng, mode, what = '花瓶被打破了', verb = '打破') {
  for (let t = 0; t < 200; t++) {
    const ns = pick(rng, 4);
    const forms = [
      (s, k) => ({ text: `「是${ns[k]}${verb}的。」`, f: (c) => c === k }),
      (s, k) => ({ text: `「不是${ns[k]}${verb}的。」`, f: (c) => c !== k }),
      (s, k) => ({ text: `「不是我。」`, f: (c) => c !== s }),
      (s, k) => ({ text: `「是我${verb}的。」`, f: (c) => c === s }),
    ];
    const stmts = ns.map((_, s) => { const k = rng.pick([0, 1, 2, 3].filter((x) => x !== s)); return forms[rng.int(0, 3)](s, k); });
    const r = uniqueTruth(4, [0, 1, 2, 3], stmts.map((x) => x.f), mode);
    if (!r) continue;
    const c = r.c, tv = r.truth(c);
    return PQ(rng, {
      text: `${what}，是${ns.join('、')}其中一位${verb}的。${ns.map((n, i) => `${n}說：${stmts[i].text}`).join('')}已知只有一個人說${mode === 'oneTrue' ? '真話' : '假話'}。是誰${verb}的？`,
      ans: ns[c], wrongs: ns.filter((_, i) => i !== c),
      hints: [`一個一個假設：如果是某某人${verb}的，每句話是真還是假？`, `找出剛好只有 1 句${mode === 'oneTrue' ? '真話' : '假話'}的那一種。`],
      explain: `假設是${ns[c]}：${ns.map((n, i) => `${n}說${tv[i] ? '真話' : '假話'}`).join('、')}，剛好只有 1 句${mode === 'oneTrue' ? '真話' : '假話'}。`,
      steps: ns.map((n, i) => ({ say: i ? '' : `假設是${ns[c]}：`, eq: `${n}${stmts[i].text} → ${tv[i] ? '真' : '假'}` })), end: `是${ns[c]}。`,
      play: { kind: 'suppose', names: ns, stmts: ns.map((n, i) => ({ who: n, text: stmts[i].text, f: stmts[i].f })), ask: `點一個人，假設是他${verb}的。` },
    });
  }
  throw new Error('liar');
}
const liar4 = Z('liar', '推理偵探', '誰說了真話', 2, [
  (rng) => liarMid(rng, 'oneTrue'),
  (rng) => liarMid(rng, 'oneFalse'),
  (rng) => liarMid(rng, rng.pick(['oneTrue', 'oneFalse'])),
]);

const match4 = Z('match', '推理偵探', '配對表格', 2, [
  (rng) => matchPlay(matchQ(rng, {
    n: 4, people: NAMES, things: ['🍎 蘋果', '🍌 香蕉', '🍇 葡萄', '🍓 草莓', '🍉 西瓜'].map((x) => x.split(' ')[1]),
    story: (p, t) => `${p}每人喜歡一種水果（${t}），每人都不一樣。`, not: (p, t) => `${p}不喜歡${t}`, is: (p, t) => `${p}喜歡${t}`, ask: (p) => `${p}喜歡什麼？`, askT: (t) => `誰喜歡${t}？`,
  })),
  (rng) => matchPlay(matchQ(rng, {
    n: 4, people: NAMES, things: ['消防車', '警車', '挖土機', '直升機', '潛水艇'],
    story: (p, t) => `${p}每人開一台車（${t}），每人都不一樣。`, not: (p, t) => `${p}沒有開${t}`, ask: (p) => `${p}開什麼？`, askT: (t) => `誰開${t}？`,
  })),
  (rng) => matchPlay(matchQ(rng, {
    n: 4, people: NAMES, things: ['紅色', '藍色', '黃色', '綠色', '粉紅色'],
    story: (p, t) => `${p}每人穿一種顏色的衣服（${t}），顏色都不一樣。`, not: (p, t) => `${p}沒有穿${t}`, is: (p, t) => `${p}穿${t}`, ask: (p) => `${p}穿什麼顏色？`, askT: (t) => `誰穿${t}？`,
  })),
]);

const order4 = Z('order', '推理偵探', '排名次', 2, [
  (rng) => orderPlay(orderQ(rng, {
    n: 4, items: NAMES, story: (x) => `${x}賽跑，沒有同時到的。`,
    before: (a, b) => `${a}比${b}先到`, next: (a, b) => `${a}剛好在${b}後面一名`, isnt: (a, k) => `${a}不是第 ${k + 1} 名`,
    ask: (k) => `第 ${k + 1} 名是誰？`, label: (i) => `第 ${i + 1} 名：`,
  }), (i) => `第${i + 1}名`),
  (rng) => orderPlay(orderQ(rng, {
    n: 4, items: NAMES, story: (x) => `${x}住在同一條街上，從東到西排成一排。`,
    before: (a, b) => `${a}住在${b}的東邊`, next: (a, b) => `${a}住在${b}西邊隔壁`, isnt: (a, k) => `${a}不住從東邊數來第 ${k + 1} 間`, gap: (a, b) => `${a}和${b}中間隔一間`,
    ask: (k) => `從東邊數來第 ${k + 1} 間住誰？`, label: (i) => `第 ${i + 1} 間：`,
  }), (i) => `第${i + 1}間`),
  (rng) => orderPlay(orderQ(rng, {
    n: 5, items: NAMES, story: (x) => `${x}量身高，沒有一樣高的。`,
    before: (a, b) => `${a}比${b}高`, next: (a, b) => `${a}只比${b}矮一名`, isnt: (a, k) => `${a}不是第 ${k + 1} 高`,
    ask: (k) => `第 ${k + 1} 高的是誰？`, label: (i) => `第 ${i + 1} 高：`,
  }), (i) => `第${i + 1}高`),
]);

const labelBox = Z('label', '推理偵探', '貼錯標籤的盒子', 3, (() => {
  const SETS = [['蘋果', '橘子'], ['巧克力', '糖果'], ['紅球', '藍球'], ['骨頭餅乾', '肉乾']];
  const base = (rng, f) => {
    const [A, B] = rng.pick(SETS), got = rng.pick([A, B]), other = got === A ? B : A;
    return { A, B, got, other };
  };
  return [
    (rng) => {
      const { A, B } = base(rng);
      return PQ(rng, {
        text: `三個盒子分別貼著「${A}」「${B}」「混合」，但三個標籤全部貼錯了。只能從一個盒子摸出一樣東西來看，就要知道每個盒子裝什麼。要從哪個盒子摸？`,
        ans: '標著「混合」的盒子', wrongs: [`標著「${A}」的盒子`, `標著「${B}」的盒子`, '哪個都可以'],
        hints: ['標著「混合」的盒子一定不是混合的。', '所以它裡面只有一種東西，摸一個就知道是哪種。'],
        explain: `標著「混合」的盒子一定只裝一種，摸一個就知道它是${A}還是${B}；再用「標籤都錯」推出另外兩盒。`,
        steps: ss('「混合」標籤錯：', '裡面只有一種', '摸一個：', '就知道是哪一種', '另外兩盒：', '用「標籤都錯」推出來'), end: '從標著「混合」的盒子摸。',
        play: { kind: 'labels', fruits: [A, B] },
      });
    },
    (rng) => {
      const { A, B, got, other } = base(rng);
      return PQ(rng, {
        text: `三個盒子貼著「${A}」「${B}」「混合」，三個標籤全部貼錯。從標著「混合」的盒子摸出一個${got}。標著「${other}」的盒子裡裝什麼？`,
        ans: '混合', wrongs: [A, B, '空的'],
        hints: [`標著「混合」的盒子其實裝的是${got}。`, `標著「${other}」的盒子不能是${other}，也不能是${got}（已經被用掉了）。`],
        explain: `「混合」盒是${got}；標著「${other}」的盒不是${other}、也不是${got}，只能是混合。`,
        steps: ss('「混合」盒：', got, `「${other}」盒：`, `不是${other}、不是${got} → 混合`), end: '混合的。',
        play: { kind: 'labels', fruits: [A, B] },
      });
    },
    (rng) => {
      const { A, B, got, other } = base(rng);
      return PQ(rng, {
        text: `三個盒子貼著「${A}」「${B}」「混合」，三個標籤全部貼錯。從標著「混合」的盒子摸出一個${got}。標著「${got}」的盒子裡裝什麼？`,
        ans: other, wrongs: [got, '混合', '空的'],
        hints: [`標著「${other}」的盒子裝的是混合。`, `剩下的只有${other}。`],
        explain: `「混合」盒是${got}，「${other}」盒是混合，所以「${got}」盒是${other}。`,
        steps: ss('「混合」盒：', got, `「${other}」盒：`, '混合', `「${got}」盒：`, other), end: `${other}。`,
        play: { kind: 'labels', fruits: [A, B] },
      });
    },
  ];
})());

const guessNum = Z('guess', '推理偵探', '猜猜我是誰', 2, [
  (rng) => {
    for (;;) {
      const t = rng.int(2, 9), u = rng.int(0, t - 1), k = t - u, s = t + u;
      const c = range(10, 99).filter((x) => Math.floor(x / 10) - (x % 10) === k && Math.floor(x / 10) + (x % 10) === s);
      if (c.length !== 1) continue;
      const n = c[0];
      return PQ(rng, {
        text: `我是一個兩位數。十位數字比個位數字大 ${k}，兩個數字加起來是 ${s}。我是多少？`,
        ans: n, traps: [10 * u + t, n + 1, n + 10], max: 99,
        hints: [`和是 ${s}、差是 ${k}。`, `十位 = (${s} + ${k}) ÷ 2。`],
        explain: `十位 (${s} + ${k}) ÷ 2 = ${t}，個位 ${t} − ${k} = ${u}，所以是 ${n}。`,
        steps: ss('十位：', `(${s} + ${k}) ÷ 2 = ${t}`, '個位：', `${s} − ${t} = ${u}`), end: `${n}。`,
        play: { kind: 'cross', from: 10 * t - 10 >= 10 ? 10 * t - 10 : 10, to: Math.min(10 * t + 19, 99) },
      });
    }
  },
  (rng) => {
    for (;;) {
      const [p, q] = rng.pick([[3, 4], [4, 5], [3, 5], [2, 7], [4, 6]]), L = (p * q) / (p === 4 && q === 6 ? 2 : 1);
      const a = rng.int(20, 60), b = a + rng.int(8, 14);
      const c = range(a, b).filter((x) => x % p === 0 && x % q === 0);
      if (c.length !== 1) continue;
      return PQ(rng, {
        text: `我在 ${a} 和 ${b} 之間，我是 ${p} 的倍數，也是 ${q} 的倍數。我是多少？`,
        ans: c[0], traps: [c[0] + p, c[0] - q, c[0] + L], max: 999,
        hints: [`先列出 ${a}～${b} 之間 ${q} 的倍數。`, `再看哪一個也是 ${p} 的倍數。`],
        explain: `${a}～${b} 之間，${q} 的倍數有 ${range(a, b).filter((x) => x % q === 0).join('、')}，其中只有 ${c[0]} 也是 ${p} 的倍數。`,
        steps: ss(`${q} 的倍數：`, range(a, b).filter((x) => x % q === 0).join('、'), `也是 ${p} 的倍數：`, `${c[0]}`), end: `${c[0]}。`,
        play: { kind: 'cross', from: a, to: b },
      });
    }
  },
  (rng) => {
    for (;;) {
      const r3 = rng.int(1, 2), r4 = rng.int(1, 3), a = rng.int(10, 40), b = a + 11;
      const c = range(a, b).filter((x) => x % 3 === r3 && x % 4 === r4);
      if (c.length !== 1) continue;
      return PQ(rng, {
        text: `一盒糖果的顆數在 ${a} 到 ${b} 之間。3 顆 3 顆數，剩 ${r3} 顆；4 顆 4 顆數，剩 ${r4} 顆。這盒有幾顆？`,
        ans: c[0], traps: [c[0] + 1, c[0] + 3, c[0] - 4], unit: ' 顆',
        hints: [`先找 4 個 4 個數剩 ${r4} 的數。`, `再看哪一個 3 個 3 個數剩 ${r3}。`],
        explain: `${a}～${b} 中除以 4 餘 ${r4} 的：${range(a, b).filter((x) => x % 4 === r4).join('、')}；其中除以 3 餘 ${r3} 的只有 ${c[0]}。`,
        steps: ss(`除以 4 餘 ${r4}：`, range(a, b).filter((x) => x % 4 === r4).join('、'), `除以 3 餘 ${r3}：`, `${c[0]}`), end: `${c[0]} 顆。`,
        play: { kind: 'cross', from: a, to: b },
      });
    }
  },
]);

// 誠實村與說謊村：每人不是一直說真話，就是一直說謊
export function knightsQ(rng, n) {
  for (let t = 0; t < 300; t++) {
    const ns = pick(rng, n);
    const forms = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) {
      forms.push({ s: i, text: `「${ns[j]}說謊。」`, f: (a) => !a[j] });
      forms.push({ s: i, text: `「${ns[j]}說真話。」`, f: (a) => a[j] });
      forms.push({ s: i, text: `「我和${ns[j]}一樣。」`, f: (a) => a[i] === a[j] });
    }
    for (let i = 0; i < n; i++) {
      forms.push({ s: i, text: '「我們都說謊。」', f: (a) => a.every((x) => !x) });
      forms.push({ s: i, text: '「我們之中只有一個人說真話。」', f: (a) => a.filter(Boolean).length === 1 });
    }
    const chosen = range(0, n - 1).map((i) => rng.pick(forms.filter((f) => f.s === i)));
    const all = range(0, 2 ** n - 1).map((m) => range(0, n - 1).map((i) => !!((m >> i) & 1)));
    const ok = all.filter((a) => chosen.every((c) => c.f(a) === a[c.s]));
    if (ok.length !== 1) continue;
    const sol = ok[0], k = rng.int(0, n - 1);
    const lab = (a) => ns.map((x, i) => `${x}${a[i] ? '誠實' : '說謊'}`).join('、');
    return PQ(rng, {
      text: `${ns.join('、')}每個人不是「誠實村」的（只說真話），就是「說謊村」的（只說謊話）。${chosen.map((c) => `${ns[c.s]}說：${c.text}`).join('')}${ns[k]}是哪一村的？`,
      ans: sol[k] ? '誠實村' : '說謊村', wrongs: [sol[k] ? '說謊村' : '誠實村', '兩村都有可能', '猜不出來'],
      hints: [`先假設${ns[0]}說真話，看看會不會矛盾。`, '誠實的人說的話一定是真的；說謊的人說的話一定是假的。'],
      explain: `只有「${lab(sol)}」每句話都說得通。所以${ns[k]}是${sol[k] ? '誠實村' : '說謊村'}的。`,
      steps: chosen.map((c, i) => ({ say: i ? '' : `${lab(sol)}：`, eq: `${ns[c.s]}${c.text} → ${c.f(sol) ? '真' : '假'}，${sol[c.s] ? '誠實的人說真話 ✓' : '說謊的人說假話 ✓'}` })), end: `${ns[k]}是${sol[k] ? '誠實村' : '說謊村'}的。`,
      play: { kind: 'suppose', names: all.map(lab), stmts: chosen.map((c) => ({ who: ns[c.s], text: c.text, f: (i) => c.f(all[i]) })), verdict: (i) => (chosen.every((c) => c.f(all[i]) === all[i][c.s]) ? '每句話都說得通 ✓' : '有人說的話和他是哪一村不合 ✗'), ask: '點一種情況，看看每句話是真是假。' },
    });
  }
  throw new Error('knights');
}
const knights = Z('knight', '推理偵探', '誠實村與說謊村', 3, [
  (rng) => knightsQ(rng, 2),
  (rng) => knightsQ(rng, 2),
  (rng) => knightsQ(rng, 3),
]);

const heavy = Z('heavy', '推理偵探', '誰最重', 2, (() => {
  const OBJ = ['🍎 蘋果', '🍐 梨子', '🍊 橘子', '🍋 檸檬', '🥭 芒果', '🍑 桃子'];
  const mk = (rng, n, askHi) => {
    const items = rng.sample(OBJ, n).map((x) => x.split(' ')[1]), w = rng.shuffle(range(1, n)); // w：重量名次
    const ord = range(0, n - 1).sort((a, b) => w[b] - w[a]);
    const pairs = rng.shuffle(range(0, n - 2).map((i) => [ord[i], ord[i + 1]]));
    const clues = pairs.map(([a, b]) => (rng.chance(0.5) ? `${items[a]}比${items[b]}重` : `${items[b]}比${items[a]}輕`));
    const ans = items[askHi ? ord[0] : ord[n - 1]];
    return PQ(rng, {
      text: `用天平比一比：${clues.join('；')}。哪一個最${askHi ? '重' : '輕'}？`,
      ans, wrongs: items.filter((x) => x !== ans),
      hints: ['把「比較重」的放上面，排成一直列。', '一條一條接起來。'],
      explain: `從重到輕：${ord.map((i) => items[i]).join(' ＞ ')}。最${askHi ? '重' : '輕'}的是${ans}。`,
      steps: [...clues.map((c, i) => ({ say: i ? '' : '線索：', eq: c })), { say: '排起來：', eq: ord.map((i) => items[i]).join(' ＞ ') }], end: `${ans}。`,
      play: { kind: 'balance', items: items.map((x, i) => ({ n: x, w: w[i] })) },
    });
  };
  return [(rng) => mk(rng, 4, true), (rng) => mk(rng, 4, false), (rng) => mk(rng, 5, rng.chance(0.5))];
})());

// ======================= 數字魔術 =======================
const LOSHU = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
function magicSq(rng, off, step = 1) {
  let g = LOSHU.map((r) => r.map((v) => off + (v - 1) * step));
  if (rng.chance(0.5)) g = g.map((r) => [...r].reverse());
  if (rng.chance(0.5)) g = g[0].map((_, j) => g.map((r) => r[j]));
  if (rng.chance(0.5)) g = [...g].reverse();
  return g;
}
const magic = Z('magic', '數字魔術', '九宮格魔方陣', 2, [
  (rng) => {
    const g = magicSq(rng, 1), S = 15;
    const cells = rng.shuffle(range(0, 8)).filter((p) => p !== 4);
    const ask = cells[0], [ar, ac] = [Math.floor(ask / 3), ask % 3];
    // 給的數字：讓 ask 那一格的某一條線只缺它
    const line = rng.pick([g[ar].map((_, j) => ar * 3 + j), [0, 1, 2].map((i) => i * 3 + ac)]);
    const show = new Set([...line.filter((p) => p !== ask), 4, ...cells.slice(1, 3)]);
    show.delete(ask);
    const grid = g.map((r, i) => r.map((v, j) => (show.has(i * 3 + j) ? v : null)));
    const others = line.filter((p) => p !== ask).map((p) => g[Math.floor(p / 3)][p % 3]);
    const ans = g[ar][ac];
    return PQ(rng, {
      text: `把 1～9 填進九宮格，每一橫排、每一直行、兩條斜線加起來都是 15。圖中「？」要填多少？`,
      visual: `<table class="gtab">${grid.map((r, i) => `<tr>${r.map((v, j) => `<td>${i * 3 + j === ask ? '？' : v ?? ''}</td>`).join('')}</tr>`).join('')}</table>`,
      ans, traps: [15 - others[0], 10 - ans, ans + 1].filter((x) => x !== ans && x > 0 && x < 10),
      hints: ['找一條已經有兩個數字、只缺「？」的線。', `15 減掉那兩個數。`],
      explain: `「？」所在的那條線：${others.join(' + ')} + ？ = 15，？ = ${ans}。`,
      steps: ss('那條線：', `${others.join(' + ')} + ？ = 15`, '？：', `15 − ${sum(others)} = ${ans}`), end: `${ans}。`,
      play: { kind: 'fill', mode: 'magic', grid },
    });
  },
  (rng) => {
    const off = rng.int(2, 8), S = 3 * (off + 4);
    return PQ(rng, {
      text: `把 ${off}～${off + 8} 這九個數填進九宮格，讓每一橫排、每一直行、兩條斜線的和都一樣。這個和是多少？`,
      ans: S, traps: [S + 3, S - 3, 9 * off + 36], max: 999,
      hints: [`九個數全部加起來是 ${9 * off + 36}。`, '三個橫排剛好用完九個數，每排一樣多。'],
      explain: `${off} + … + ${off + 8} = ${9 * off + 36}，分成 3 排：${9 * off + 36} ÷ 3 = ${S}。`,
      steps: ss('九個數的和：', `${9 * off + 36}`, '每排：', `${9 * off + 36} ÷ 3 = ${S}`), end: `${S}。`,
      play: { kind: 'fill', mode: 'magic', grid: magicSq(rng, off).map((r, i) => r.map((v, j) => (i === 1 && j === 1 ? v : null))) },
    });
  },
  (rng) => {
    const off = rng.int(2, 10), c = off + 4;
    return PQ(rng, {
      text: `把 ${off}～${off + 8} 這九個連續的數填進九宮格魔方陣（每一排、每一行、斜線的和都一樣）。正中間要填多少？`,
      ans: c, traps: [c + 1, off, off + 8], max: 999,
      hints: ['正中間的數，會在 4 條線上（橫、直、兩條斜線）。', '魔方陣正中間是九個數的「中間那個」。'],
      explain: `九個連續數的中間那個是 ${c}，魔方陣的中間一定是它。`,
      steps: ss('九個數：', `${off}～${off + 8}`, '中間的數：', `${c}`), end: `${c}。`,
      play: { kind: 'fill', mode: 'magic', grid: magicSq(rng, off).map((r, i) => r.map((v, j) => ((i + j) % 2 === 0 && !(i === 1 && j === 1) ? v : null))) },
    });
  },
]);

const sudoku4 = Z('sudoku', '數字魔術', '四宮格數獨', 2, [6, 5, 4].map((gv) => (rng) => {
  const S = sudoku(rng, { size: 4, givens: gv + 2, naked: gv > 4 });
  const [r, c] = S.ask, ans = S.sol[r][c];
  return PQ(rng, {
    text: '每一橫排、每一直行、每個 2×2 粗框都要有 1、2、3、4。「？」要填多少？',
    visual: `<table class="gtab sudoku">${S.puzzle.map((row, i) => `<tr>${row.map((v, j) => `<td>${i === r && j === c ? '？' : v || ''}</td>`).join('')}</tr>`).join('')}</table>`,
    ans, traps: [1, 2, 3, 4].filter((x) => x !== ans),
    hints: ['看「？」那一排、那一行、那個粗框已經有哪些數字。', '缺哪一個，就填哪一個。'],
    explain: `「？」的同一排、同一行、同一框已經有 ${S.seen.join('、')}${S.seen.length === 3 ? `，只剩 ${ans}` : `，再配合其他格推出來是 ${ans}`}。`,
    steps: ss('已經出現：', S.seen.join('、'), '「？」：', `${ans}`), end: `${ans}。`,
    play: { kind: 'fill', mode: 'sudoku', grid: S.puzzle.map((row) => row.map((v) => v || null)), size: '1～4' },
  });
}));

const pyramid = Z('pyr', '數字魔術', '數字金字塔', 2, [
  (rng) => {
    const b = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)], m = [b[0] + b[1], b[1] + b[2]], t = m[0] + m[1];
    return PQ(rng, {
      text: `數字金字塔：每一格等於它下面兩格的和。最下面一排是 ${b.join('、')}，最上面是多少？`,
      ans: t, traps: [sum(b), t + b[1], t - 1], max: 999,
      hints: ['先算中間那一排。', `${b[0]} + ${b[1]} 和 ${b[1]} + ${b[2]}。`],
      explain: `中間：${m[0]}、${m[1]}；最上：${m[0]} + ${m[1]} = ${t}。`,
      steps: ss('中間一排：', `${m[0]}、${m[1]}`, '最上面：', `${m[0]} + ${m[1]} = ${t}`), end: `${t}。`,
      play: { kind: 'fill', mode: 'pyramid', grid: [[null], [null, null], b] },
    });
  },
  (rng) => {
    const b = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)], m = [b[0] + b[1], b[1] + b[2]], t = m[0] + m[1];
    return PQ(rng, {
      text: `數字金字塔（每一格等於下面兩格的和）：最上面是 ${t}，最下面一排左邊是 ${b[0]}、右邊是 ${b[2]}。最下面中間是多少？`,
      ans: b[1], traps: [t - b[0] - b[2], b[1] + 1, Math.abs(b[1] - 1) || b[1] + 2].filter((x) => x !== b[1]),
      hints: [`最上面 = 左 + 中 + 中 + 右（中間那格被用了 2 次）。`, `${t} − ${b[0]} − ${b[2]} 再除以 2。`],
      explain: `${t} = ${b[0]} + 2 × 中間 + ${b[2]}，中間 = (${t} − ${b[0] + b[2]}) ÷ 2 = ${b[1]}。`,
      steps: ss('最上面：', `左 + 2 × 中 + 右`, '中間：', `(${t} − ${b[0] + b[2]}) ÷ 2 = ${b[1]}`), end: `${b[1]}。`,
      play: { kind: 'fill', mode: 'pyramid', grid: [[t], [null, null], [b[0], null, b[2]]] },
    });
  },
  (rng) => {
    const b = [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)];
    const r2 = [b[0] + b[1], b[1] + b[2], b[2] + b[3]], r1 = [r2[0] + r2[1], r2[1] + r2[2]], t = r1[0] + r1[1];
    return PQ(rng, {
      text: `四層數字金字塔（每一格等於下面兩格的和），最下面一排是 ${b.join('、')}。最上面是多少？`,
      ans: t, traps: [sum(b), t + 2, t - 3], max: 999,
      hints: ['一層一層往上算。', `第三層：${r2.join('、')}。`],
      explain: `第三層 ${r2.join('、')}；第二層 ${r1.join('、')}；最上面 ${t}。`,
      steps: ss('第三層：', r2.join('、'), '第二層：', r1.join('、'), '最上面：', `${t}`), end: `${t}。`,
      play: { kind: 'fill', mode: 'pyramid', grid: [[null], [null, null], [null, null, null], b] },
    });
  },
]);

const magicTri = Z('tri', '數字魔術', '三角形填數', 3, [
  (rng) => {
    const S = rng.int(9, 12), corner = 3 * S - 21;
    return PQ(rng, {
      text: `把 1～6 填在三角形的三個角和三條邊的中間（每個數用一次），讓每條邊上 3 個數的和都是 ${S}。三個角上的數加起來是多少？`,
      ans: corner, traps: [21 - corner, corner + 3, S], max: 99,
      hints: ['三條邊加起來，角上的數會被算兩次。', `3 × ${S} = (1 + 2 + … + 6) + 三個角。`],
      explain: `3 × ${S} = ${3 * S}；1～6 的和是 21；多出來的 ${3 * S} − 21 = ${corner} 就是三個角的和。`,
      steps: ss('三條邊：', `3 × ${S} = ${3 * S}`, '1～6：', '21', '角的和：', `${3 * S} − 21 = ${corner}`), end: `${corner}。`,
      play: { kind: 'fill', mode: 'tri', grid: [[null], [null, null], [null, null, null]], size: '1～6' },
    });
  },
  (rng) => {
    const S = rng.pick([9, 12]), C = S === 9 ? '1、2、3' : '4、5、6';
    return PQ(rng, {
      text: `把 1～6 填在三角形的三個角和三條邊的中間，讓每條邊 3 個數的和都是 ${S}。三個角要填哪三個數？`,
      ans: C, wrongs: ['1、2、3', '4、5、6', '1、3、5', '2、4、6'].filter((x) => x !== C),
      hints: [`三個角的和 = 3 × ${S} − 21 = ${3 * S - 21}。`, `哪三個數加起來是 ${3 * S - 21}？`],
      explain: `角的和是 ${3 * S - 21}，在 1～6 裡只有 ${C} 加起來是 ${3 * S - 21}。`,
      steps: ss('角的和：', `3 × ${S} − 21 = ${3 * S - 21}`, '三個角：', C), end: `${C}。`,
      play: { kind: 'fill', mode: 'tri', grid: [[null], [null, null], [null, null, null]], size: '1～6' },
    });
  },
  (rng) => {
    const S = rng.int(10, 11), sol = S === 10 ? [[1], [6, 5], [3, 2, 4]] : [[2], [6, 4], [3, 1, 5]];
    const t = sol[0][0], ml = sol[1][0], bl = sol[2][0];
    return PQ(rng, {
      text: `1～6 填在三角形上，每條邊的和都是 ${S}。已經知道上面的角是 ${t}，左邊中間是 ${ml}。左下角是多少？`,
      ans: bl, traps: [1, 2, 3, 4, 5, 6].filter((x) => x !== bl && x !== t && x !== ml),
      hints: ['左邊這條邊：上角 + 左中 + 左下角。', `${S} − ${t} − ${ml}。`],
      explain: `左邊：${t} + ${ml} + ？ = ${S}，？ = ${bl}。`,
      steps: ss('左邊那條邊：', `${t} + ${ml} + ？ = ${S}`, '？：', `${bl}`), end: `${bl}。`,
      play: { kind: 'fill', mode: 'tri', grid: [[t], [ml, null], [null, null, null]], size: '1～6' },
    });
  },
]);

const cardNum = Z('card', '數字魔術', '數字卡排數', 2, [
  (rng) => {
    const d = rng.sample(range(1, 9), 4), big = [...d].sort((a, b) => b - a).join(''), small = [...d].sort((a, b) => a - b).join('');
    const ask = rng.chance(0.5);
    const ans = ask ? big : small;
    return PQ(rng, {
      text: `用數字卡 ${d.join('、')} 各一次，排成一個四位數。最${ask ? '大' : '小'}是多少？`,
      ans: +ans, traps: [+(ask ? small : big), +ans + (ask ? -9 : 9), +[...ans].reverse().join('')].filter((x) => x !== +ans), max: 9999,
      hints: [`最${ask ? '大' : '小'}的數字放在最前面（千位）。`, `接著依序${ask ? '從大到小' : '從小到大'}排。`],
      explain: `${ask ? '從大到小' : '從小到大'}排：${ans}。`,
      steps: ss('排列：', ans.split('').join(' → ')), end: `${ans}。`,
      play: { kind: 'slots', slots: ['千', '百', '十', '個'], chips: d.map(String) },
    });
  },
  (rng) => {
    const d = [0, ...rng.sample(range(1, 9), 3)], s = d.filter((x) => x).sort((a, b) => a - b);
    const ans = +`${s[0]}0${s[1]}${s[2]}`;
    return PQ(rng, {
      text: `用數字卡 ${rng.shuffle([...d]).join('、')} 各一次，排成一個四位數（0 不能放最前面）。最小是多少？`,
      ans, traps: [+`0${s.join('')}` || +`${s.join('')}0`, +`${s[0]}${s[1]}0${s[2]}`, +`${s.join('')}0`].filter((x) => x !== ans && x > 999), max: 9999,
      hints: ['0 不能放千位，千位放最小的「不是 0」的數。', '0 放到百位最划算。'],
      explain: `千位放 ${s[0]}，百位放 0，再放 ${s[1]}、${s[2]}：${ans}。`,
      steps: ss('千位：', `${s[0]}`, '百位：', '0', '十位、個位：', `${s[1]}、${s[2]}`), end: `${ans}。`,
      play: { kind: 'slots', slots: ['千', '百', '十', '個'], chips: d.map(String) },
    });
  },
  (rng) => {
    const d = rng.sample(range(1, 9), 3);
    const all = [...new Set([0, 1, 2].flatMap((i) => [0, 1, 2].flatMap((j) => [0, 1, 2].filter((k) => new Set([i, j, k]).size === 3).map((k) => `${d[i]}${d[j]}${d[k]}`))))];
    return PQ(rng, {
      text: `用數字卡 ${d.join('、')} 各一次，可以排出幾個不同的三位數？`,
      ans: all.length, traps: [3, 9, 27], unit: ' 個',
      hints: ['百位有 3 種選法。', '百位選好後，十位剩 2 種，個位剩 1 種。'],
      explain: `3 × 2 × 1 = 6 個：${all.join('、')}。`,
      steps: ss('百位：', '3 種', '十位：', '2 種', '個位：', '1 種', '一共：', '3 × 2 × 1 = 6'), end: '6 個。',
      play: { kind: 'enum', chips: d.map(String), k: 3 },
    });
  },
]);

const fillOps = Z('ops', '數字魔術', '填加減號', 2, [3, 4, 5].map((n) => (rng) => {
  for (;;) {
    const nums = range(1, n).map(() => rng.int(1, 9));
    const val = (sg) => nums.reduce((a, x, i) => (i ? (sg[i - 1] === '+' ? a + x : a - x) : x), 0);
    const signs = range(1, n - 1).map(() => rng.pick(['+', '−']));
    const T = val(signs);
    if (T < 0) continue;
    const allS = range(0, 2 ** (n - 1) - 1).map((m) => range(0, n - 2).map((i) => ((m >> i) & 1 ? '−' : '+')));
    const good = allS.filter((s) => val(s) === T);
    if (good.length !== 1) continue;
    const bad = rng.shuffle(allS.filter((s) => val(s) !== T && val(s) >= 0));
    if (bad.length < 3) continue;
    const show = (s) => nums.map((x, i) => (i ? ` ${s[i - 1]} ${x}` : `${x}`)).join('');
    return PQ(rng, {
      text: `在 ${nums.join(' □ ')} = ${T} 的 □ 裡填「+」或「−」，讓算式成立。要怎麼填？`,
      ans: `${show(signs)} = ${T}`, wrongs: bad.slice(0, 3).map((s) => `${show(s)} = ${T}`),
      hints: ['每個選項都自己算算看。', '從左到右一步一步算。'],
      explain: `${show(signs)} = ${T}，只有這樣是對的。`,
      steps: ss('從左到右算：', `${show(signs)} = ${T}`), end: `${show(signs)} = ${T}。`,
      play: { kind: 'ops', nums, target: T },
    });
  }
}));

// ======================= 火柴棒 =======================
export function moveQ(rng, A, Cm) {
  const r = matchMove(rng, A, Cm);
  const others = new Set();
  while (others.size < 3) {
    const op = rng.pick(['+', '−']), a = rng.int(0, A), b = rng.int(0, A), c = op === '+' ? a + b : a - b;
    const e = `${a}${op}${b}=${c}`;
    if (c >= 0 && c <= Cm && e !== r.good) others.add(e);
  }
  return {
    ...Q(rng, {
      text: `火柴算式「${fmtEq(r.wrong)}」是錯的。只移動 1 根火柴，讓它變成對的算式。會變成哪一個？`,
      visual: matchSvg(r.wrong),
      ans: fmtEq(r.good), wrongs: [...others].map(fmtEq),
      hints: ['選項裡的算式都是對的，但只有一個是「移動 1 根」就能變出來的。', '比比看每個數字少了或多了哪一根。'],
      explain: `移動 1 根火柴：${fmtEq(r.wrong)} → ${fmtEq(r.good)}。`,
      fig: matchSvg(r.good),
      steps: ss('原本：', fmtEq(r.wrong), '移動 1 根：', fmtEq(r.good)), end: `${fmtEq(r.good)}。`,
    }),
    play: { kind: 'matcheq', eq: r.wrong },
  };
}
export function fixQ(rng, mode, A, Cm) {
  const r = matchFix(rng, mode, A, Cm), w = mode === 'remove' ? '拿走' : '加上';
  const others = new Set();
  while (others.size < 3) {
    const op = rng.pick(['+', '−']), a = rng.int(0, A), b = rng.int(0, A), c = op === '+' ? a + b : a - b;
    const e = `${a}${op}${b}=${c}`;
    if (c >= 0 && c <= Cm && e !== r.good) others.add(e);
  }
  return {
    ...Q(rng, {
      text: `火柴算式「${fmtEq(r.wrong)}」是錯的。只${w} 1 根火柴，讓它變成對的算式。會變成哪一個？`,
      visual: matchSvg(r.wrong),
      ans: fmtEq(r.good), wrongs: [...others].map(fmtEq),
      hints: [`想想哪個數字${w}一根會變成另一個數字（例如 ${mode === 'remove' ? '8 拿走一根變 9、0 或 6' : '3 加一根變 9、5 加一根變 6'}）。`, '也可以改「+」和「−」。'],
      explain: `${w} 1 根：${fmtEq(r.wrong)} → ${fmtEq(r.good)}。`,
      fig: matchSvg(r.good),
      steps: ss('原本：', fmtEq(r.wrong), `${w} 1 根：`, fmtEq(r.good)), end: `${fmtEq(r.good)}。`,
    }),
    play: { kind: 'matcheq', eq: r.wrong, mode },
  };
}
const move1 = Z('move', '火柴棒', '移動一根火柴', 3, [(rng) => moveQ(rng, 9, 18), (rng) => moveQ(rng, 9, 18), (rng) => moveQ(rng, 9, 18)]);
const removeStick = Z('remove', '火柴棒', '拿走一根火柴', 2, [(rng) => fixQ(rng, 'remove', 9, 18), (rng) => fixQ(rng, 'remove', 9, 18), (rng) => fixQ(rng, 'remove', 9, 18)]);
const addStick = Z('add', '火柴棒', '加上一根火柴', 2, [(rng) => fixQ(rng, 'add', 9, 18), (rng) => fixQ(rng, 'add', 9, 18), (rng) => fixQ(rng, 'add', 9, 18)]);

const countSq = Z('sq', '火柴棒', '方格裡的正方形', 3, [
  (rng) => {
    const n = rng.int(2, 4), ans = range(1, n).reduce((a, k) => a + k * k, 0);
    return PQ(rng, {
      text: `用火柴排成 ${n} × ${n} 的方格。圖裡一共有幾個正方形（大大小小都算）？`,
      ans, traps: [n * n, n * n + 1, ans + n], unit: ' 個',
      hints: ['先數最小的 1 × 1，再數 2 × 2……', `k × k 的正方形有 (${n} − k + 1) × (${n} − k + 1) 個。`],
      explain: range(1, n).map((k) => `${k}×${k}：${(n - k + 1) ** 2} 個`).join('、') + `，一共 ${ans} 個。`,
      steps: range(1, n).map((k) => ({ say: `${k} × ${k}：`, eq: `${(n - k + 1) ** 2} 個` })), end: `${ans} 個。`,
      play: { kind: 'matchgrid' },
    });
  },
  (rng) => {
    const r = rng.int(2, 4), c = rng.int(2, 5), ans = (r + 1) * c + (c + 1) * r;
    return PQ(rng, {
      text: `用火柴排成 ${r} 橫排、${c} 直行的方格（共 ${r * c} 個小正方形）。要用幾根火柴？`,
      ans, traps: [4 * r * c, ans - 1, ans + r], unit: ' 根',
      hints: [`橫的火柴：${r + 1} 條線，每條 ${c} 根。`, `直的火柴：${c + 1} 條線，每條 ${r} 根。`],
      explain: `橫的 ${r + 1} × ${c} = ${(r + 1) * c}，直的 ${c + 1} × ${r} = ${(c + 1) * r}，一共 ${ans} 根。`,
      steps: ss('橫的：', `${r + 1} × ${c} = ${(r + 1) * c}`, '直的：', `${c + 1} × ${r} = ${(c + 1) * r}`, '一共：', `${ans}`), end: `${ans} 根。`,
      play: { kind: 'matchgrid' },
    });
  },
  (rng) => {
    const n = rng.int(3, 6), ans = (n * (n + 1)) / 2;
    return PQ(rng, {
      text: `用火柴排成一長排 ${n} 個小正方形。圖裡一共有幾個長方形（正方形也算長方形，大大小小都算）？`,
      ans, traps: [n, n + 1, ans + 1], unit: ' 個',
      hints: ['一格的有幾個？兩格連在一起的有幾個？', `${n} + ${n - 1} + … + 1`],
      explain: `${range(1, n).reverse().join(' + ')} = ${ans} 個。`,
      steps: range(1, n).map((k) => ({ say: `${k} 格的：`, eq: `${n - k + 1} 個` })), end: `${ans} 個。`,
      play: { kind: 'matchrow', shape: 'square' },
    });
  },
]);

const bigNum = Z('bignum', '火柴棒', '火柴排大數', 3, [
  (rng) => {
    const n = rng.int(6, 13), ans = maxNum(n);
    return PQ(rng, {
      text: `用 ${n} 根火柴排數字（像電子鐘那樣，火柴全部用完）。可以排出最大的數是多少？`,
      ans: +ans, traps: [+(ans.slice(0, -1) || '7'), +('7'.repeat(Math.max(1, Math.floor(n / 3)))), +ans + 6].filter((x) => x !== +ans), max: 99999999,
      hints: ['位數越多，數就越大。「1」只要 2 根，最省火柴。', '如果剩 1 根，把最前面的 1 換成 7（3 根）。'],
      explain: `${n} 根盡量排「1」：${n % 2 ? `最前面放 7（3 根），後面 ${(n - 3) / 2} 個 1` : `${n / 2} 個 1`} → ${ans}。`,
      steps: ss('1 用 2 根：', `最多 ${Math.floor(n / 2)} 位數`, n % 2 ? '剩 1 根：' : '剛好用完：', n % 2 ? '最前面改成 7' : '全部是 1', '最大：', ans), end: `${ans}。`,
      play: { kind: 'matchdigits' },
    });
  },
  (rng) => {
    const n = rng.int(8, 14), ans = minNum(n);
    return PQ(rng, {
      text: `用 ${n} 根火柴排數字（火柴全部用完，最前面不能是 0）。可以排出最小的數是多少？`,
      ans: +ans, traps: [+ans + 2, +ans + 10, +maxNum(n) > 99999 ? +ans + 100 : +maxNum(n)].filter((x) => x !== +ans), max: 99999999,
      hints: ['位數越少越小，所以每位數用越多根越好（「8」用 7 根最多）。', '位數決定好以後，最前面放最小的數字。'],
      explain: `${n} 根至少要排 ${ans.length} 位數；從最前面開始挑最小的數字：${ans}。`,
      steps: ss('最少位數：', `${ans.length} 位`, '從前面放最小的：', ans), end: `${ans}。`,
      play: { kind: 'matchdigits' },
    });
  },
  (rng) => {
    const n = rng.int(6, 12);
    const c = range(10, 99).filter((x) => STICKS[Math.floor(x / 10)] + STICKS[x % 10] === n);
    const ans = Math.max(...c);
    return PQ(rng, {
      text: `用 ${n} 根火柴（全部用完）排一個兩位數。最大是多少？`,
      ans, traps: [Math.min(...c), c.length > 2 ? c[c.length - 2] : ans - 10, ans + 1].filter((x) => x !== ans && x > 9), max: 99,
      hints: ['十位越大越好，先試試十位放 9、8、7……', `十位用掉幾根，個位就剩幾根。`],
      explain: `十位放 ${Math.floor(ans / 10)}（${STICKS[Math.floor(ans / 10)]} 根），個位剩 ${n - STICKS[Math.floor(ans / 10)]} 根，最大放 ${ans % 10}：${ans}。`,
      steps: ss('十位：', `${Math.floor(ans / 10)}（${STICKS[Math.floor(ans / 10)]} 根）`, '個位：', `${ans % 10}（${STICKS[ans % 10]} 根）`), end: `${ans}。`,
      play: { kind: 'matchdigits' },
    });
  },
]);

// ======================= 過河與搬運 =======================
const kidsBoat = Z('kids', '過河與搬運', '大人小孩過河', 3, [
  [1, 2, '一個大人'], [2, 2, '兩個大人'], [1, 2, '萊德'],
].map(([A, K, who], vi) => (rng) => {
  const kn = pick(rng, 3).filter((x) => x !== '萊德').slice(0, K);
  const names = vi === 2 ? ['萊德', ...kn] : [...range(1, A).map((i) => `大人${A > 1 ? i : ''}`), ...kn];
  const w = names.map((_, i) => (i < A ? 2 : 1));
  const r = riverSolve(names.length, (l) => sum(l.map((i) => w[i])) <= 2, () => true);
  return PQ(rng, {
    text: `${who === '萊德' ? '萊德' : who}和兩隻狗狗（${kn.join('、')}）要過河。小船一次只能載 1 個${vi === 2 ? '人（萊德）' : '大人'}，或是 2 隻狗狗；大家都會划船。最少要划幾趟（去或回都算一趟）？`,
    ans: r.trips, traps: [r.trips - 2, r.trips + 2, r.trips + 1], unit: ' 趟',
    hints: ['先讓兩隻狗狗一起過去，一隻划回來。', `然後${vi === 2 ? '萊德' : '大人'}自己過去，對岸那隻狗狗再划回來接。`],
    explain: `每送一個${vi === 2 ? '人' : '大人'}過去要 4 趟（狗狗去、狗狗回、大人去、狗狗回），最後兩隻狗狗再一起過去 1 趟：${r.trips} 趟。`,
    steps: r.path.map((l, i) => ({ say: `第 ${i + 1} 趟：`, eq: l.map((j) => names[j]).join('、') })), end: `${r.trips} 趟。`,
    play: { kind: 'river', items: names, cap: 2, w, wcap: 2 },
  });
}));

const torchQ = (rng, ts, names) => {
  const ans = torchMin(ts), s = [...ts].sort((a, b) => a - b);
  const naive = ts.length === 3 ? s[0] + s[1] + s[2] + s[0] : s.slice(1).reduce((a, x) => a + x, 0) + s[0] * (ts.length - 2);
  return PQ(rng, {
    text: `晚上${names.join('、')}要過一座橋，一次最多 2 個人走，而且一定要拿著唯一的手電筒。他們過橋分別要 ${ts.join('、')} 分鐘，兩人一起走時用比較慢的速度。最少要幾分鐘全部過橋？`,
    ans, traps: uniq([naive, ans + 2, sum(ts), ans + 1], ans).map(Number).slice(0, 3), unit: ' 分鐘',
    hints: ['每次有人過去，都要有人把手電筒拿回來，最快的人來拿最省時間。', ts.length >= 4 ? '最慢的兩個人一起走，可以省時間！' : '讓最快的人來回接送。'],
    explain: `最快的安排一共 ${ans} 分鐘${ts.length >= 4 ? `（先讓最快的兩人過去，一人回來；再讓最慢的兩人一起過去，另一個快的人回來……）` : `（最快的人陪每個人過去，再自己回來）`}。`,
    steps: ss('最快的安排：', `${ans} 分鐘`), end: `${ans} 分鐘。`,
    play: { kind: 'torch', people: names.map((n, i) => [n, ts[i]]) },
  });
};
const torch = Z('torch', '過河與搬運', '手電筒過橋', 3, [
  (rng) => torchQ(rng, [1, rng.int(2, 3), rng.int(4, 6)], pick(rng, 3)),
  (rng) => torchQ(rng, [1, 2, 5, 10], pick(rng, 4)),
  (rng) => torchQ(rng, [1, rng.int(2, 3), rng.int(6, 8), rng.int(9, 12)], pick(rng, 4)),
]);

const hanoi = Z('hanoi', '過河與搬運', '河內塔', 2, [
  (rng) => {
    const n = rng.int(2, 4), ans = 2 ** n - 1;
    return PQ(rng, {
      text: `河內塔：A 柱上有 ${n} 個大小不同的盤子（大的在下面）。一次只能搬 1 個，大盤子不能放在小盤子上面。把全部搬到 C 柱，最少要搬幾次？`,
      ans, traps: [2 * n, ans + 1, n * n], unit: ' 次',
      hints: ['先想 1 個盤子要 1 次、2 個盤子要 3 次。', '要搬最大的盤子之前，上面的盤子要先全部搬到 B。'],
      explain: `1 個：1 次；2 個：3 次；3 個：7 次……每多一個盤子，次數 × 2 + 1。${n} 個要 ${ans} 次。`,
      steps: range(1, n).map((k) => ({ say: `${k} 個盤子：`, eq: `${2 ** k - 1} 次` })), end: `${ans} 次。`,
      play: { kind: 'hanoi', n },
    });
  },
  (rng) => {
    const n = rng.int(3, 4), ans = 2 ** (n - 1);
    return PQ(rng, {
      text: `${n} 個盤子的河內塔用最少的次數搬完。最小的那個盤子一共被搬了幾次？`,
      ans, traps: [n, 2 ** n - 1, ans - 1], unit: ' 次',
      hints: ['動手搬一次看看，注意最小的盤子。', '最小的盤子每隔一步就會動一次。'],
      explain: `最少要 ${2 ** n - 1} 次，其中每隔一步就是動最小的盤子（第 1、3、5…步），一共 ${ans} 次。`,
      steps: ss('全部：', `${2 ** n - 1} 次`, '最小的盤子：', `第 1、3、5…步 → ${ans} 次`), end: `${ans} 次。`,
      play: { kind: 'hanoi', n },
    });
  },
  (rng) => {
    const n = 3, s = rng.int(2, 6), ans = 7 * s;
    return PQ(rng, {
      text: `用最少的次數把 3 個盤子的河內塔搬完。每搬一次要 ${s} 秒，一共要幾秒？`,
      ans, traps: [3 * s, 6 * s, 8 * s], unit: ' 秒',
      hints: ['3 個盤子最少要搬幾次？', '次數 × 每次的秒數。'],
      explain: `3 個盤子最少搬 7 次，7 × ${s} = ${ans} 秒。`,
      steps: ss('次數：', '7', '時間：', `7 × ${s} = ${ans}`), end: `${ans} 秒。`,
      play: { kind: 'hanoi', n },
    });
  },
]);

const truck = Z('truck', '過河與搬運', '搬運幾趟', 2, [
  (rng) => {
    const k = rng.int(3, 6), n = rng.int(10, 30), ans = Math.ceil(n / k);
    return PQ(rng, {
      text: `小礫的推土機一次最多載 ${k} 塊大石頭。要搬 ${n} 塊石頭，最少要載幾趟？`,
      ans, traps: [Math.floor(n / k) === ans ? ans + 1 : Math.floor(n / k), ans + 2, n - k], unit: ' 趟',
      hints: [`${n} ÷ ${k} = ${Math.floor(n / k)} … ${n % k}`, '剩下的石頭也要再載一趟。'],
      explain: `${n} ÷ ${k} = ${Math.floor(n / k)} 餘 ${n % k}${n % k ? `，剩下的 ${n % k} 塊還要 1 趟` : ''}：${ans} 趟。`,
      steps: ss('除法：', `${n} ÷ ${k} = ${Math.floor(n / k)} … ${n % k}`, '趟數：', `${ans}`), end: `${ans} 趟。`,
      play: { kind: 'group', n, cap: k, emoji: '🪨', box: '🚜' },
    });
  },
  (rng) => {
    const k = rng.int(3, 5), n = rng.int(8, 20), ans = Math.ceil(n / k) * 2 - 1;
    return PQ(rng, {
      text: `${n} 隻狗狗要從冒險灣坐巡邏車到山上，車子一次載 ${k} 隻（司機萊德不算）。送完之後萊德就留在山上。萊德最少要開幾趟（去或回都算一趟）？`,
      ans, traps: [Math.ceil(n / k), Math.ceil(n / k) * 2, ans - 2], unit: ' 趟',
      hints: [`要載 ${Math.ceil(n / k)} 次。`, '最後一次載過去以後就不用回來了。'],
      explain: `載 ${Math.ceil(n / k)} 次，中間要回來 ${Math.ceil(n / k) - 1} 次：${Math.ceil(n / k)} + ${Math.ceil(n / k) - 1} = ${ans} 趟。`,
      steps: ss('去：', `${Math.ceil(n / k)} 趟`, '回：', `${Math.ceil(n / k) - 1} 趟`, '一共：', `${ans}`), end: `${ans} 趟。`,
      play: { kind: 'group', n, cap: k, emoji: '🐶', box: '🚗' },
    });
  },
  (rng) => {
    const k = rng.int(3, 5), m = rng.int(4, 8), n = m * (k - 1) + 1, ans = 2 * m - 1;
    return PQ(rng, {
      text: `${n} 個人要過河，小船一次最多坐 ${k} 人，而且每次都要有一個人把船划回來。最少要划幾趟（去或回都算一趟）？`,
      ans, traps: [Math.ceil(n / k) * 2 - 1, 2 * m, ans + 2], unit: ' 趟',
      hints: [`每來回一次，對岸只多 ${k - 1} 人（有一人要划回來）。`, `最後一趟坐 ${k} 人過去，不用回來。`],
      explain: `最後一趟送 ${k} 人；前面 ${n - k} 人每來回送 ${k - 1} 人，要來回 ${(n - k) / (k - 1)} 次 = ${2 * (m - 1)} 趟；一共 ${ans} 趟。`,
      steps: ss('最後一趟：', `${k} 人`, '前面：', `${n - k} ÷ ${k - 1} = ${m - 1} 次來回 = ${2 * (m - 1)} 趟`, '一共：', `${ans}`), end: `${ans} 趟。`,
      play: { kind: 'group', n, cap: k - 1, emoji: '🧒', box: '⛵' },
    });
  },
]);

const catDog = Z('catdog', '過河與搬運', '貓狗過河', 3, [[2, 2], [3, 2], [2, 3]].map(([n, cap]) => (rng) => {
  const items = [...range(1, n).map((i) => `🐶狗${i}`), ...range(1, n).map((i) => `🐱貓${i}`)];
  const ok = (side) => { for (const s of [0, 1]) { let d = 0, c = 0; side.forEach((x, i) => { if (x === s) i < n ? d++ : c++; }); if (d && c > d) return false; } return true; };
  const r = riverSolve(2 * n, (l) => l.length <= cap, ok);
  return PQ(rng, {
    text: `${n} 隻狗狗和 ${n} 隻貓咪要過河，小船一次最多坐 ${cap} 隻，大家都會划船。不管在哪一岸（上岸後），只要有狗狗在，貓咪的數量就不能比狗狗多（不然會吵架）。最少要划幾趟？`,
    ans: r.trips, traps: [r.trips + 2, r.trips - 2, r.trips + 1], unit: ' 趟',
    hints: ['船要有人划回來，想想誰回來比較安全。', '每次上岸後都要檢查兩岸。'],
    explain: `最少 ${r.trips} 趟：${r.path.map((l) => l.map((j) => items[j].slice(2)).join('+')).join(' → ')}。`,
    steps: r.path.map((l, i) => ({ say: `第 ${i + 1} 趟${i % 2 ? '（回）' : '（去）'}：`, eq: l.map((j) => items[j]).join('、') })), end: `${r.trips} 趟。`,
    play: { kind: 'river', items, cap, rule: (side) => (ok(side) ? '' : '糟糕！有一岸貓咪比狗狗多，吵起來了！') },
  });
}));

// ======================= 倒水與秤重 =======================
const pour2 = Z('pour', '倒水與秤重', '量出幾公升', 3, [[3, 5, 4], [4, 9, 6], [5, 7, 3]].map(([A, B, G]) => (rng) => {
  const path = pourSteps(A, B, G), n = path.length - 1;
  return PQ(rng, {
    text: `只有一個 ${A} 公升和一個 ${B} 公升的空水桶（沒有刻度），旁邊有水龍頭。要量出 ${G} 公升的水，最少要幾步？（裝滿、倒掉、從一桶倒到另一桶，各算一步）`,
    ans: n, traps: [n + 1, n + 2, n - 1], unit: ' 步',
    hints: [`可以先把 ${B} 公升裝滿，再倒進 ${A} 公升的桶子。`, '動手試試看，數數用了幾步。'],
    explain: `最少 ${n} 步：${path.map(([x, y]) => `(${x}, ${y})`).join(' → ')}（括號是兩桶的水量）。`,
    steps: path.slice(1).map(([x, y], i) => ({ say: `第 ${i + 1} 步：`, eq: `${A}L 桶 ${x}、${B}L 桶 ${y}` })), end: `${n} 步。`,
    play: { kind: 'pour', caps: [A, B] },
  });
}));

const fakeCoin = Z('fake', '倒水與秤重', '找假硬幣', 3, [
  (rng) => {
    const n = rng.int(3, 9), ans = Math.ceil(Math.log(n) / Math.log(3) - 1e-9);
    return PQ(rng, {
      text: `${n} 枚硬幣裡有 1 枚是假的，假的比較重。用一台沒有砝碼的天平，最少要秤幾次才「一定」能找出假硬幣？`,
      ans, traps: [ans + 1, ans + 2, n - 1], unit: ' 次',
      hints: ['把硬幣分成三堆：左盤、右盤、不上天平。', '秤一次就能知道假幣在三堆的哪一堆。'],
      explain: `每秤一次，可疑的硬幣最多剩三分之一。1 次可以從 3 枚找出，2 次可以從 9 枚找出。${n} 枚要 ${ans} 次。`,
      steps: ss('1 次：', '最多 3 枚', '2 次：', '最多 9 枚', `${n} 枚：`, `${ans} 次`), end: `${ans} 次。`,
      play: { kind: 'weigh', n, heavy: true },
    });
  },
  (rng) => {
    const k = rng.int(1, 3), ans = 3 ** k;
    return PQ(rng, {
      text: `有一堆硬幣，其中 1 枚假的比較輕。用天平秤 ${k} 次，最多可以從幾枚硬幣中「一定」找出假的？`,
      ans, traps: [2 ** k, 2 * k + 1, ans + 1], unit: ' 枚',
      hints: ['秤 1 次可以從 3 枚中找出：左右各放 1 枚，平的話就是沒放上去的那枚。', '每多秤一次，可以多處理 3 倍。'],
      explain: `秤 1 次 3 枚，秤 2 次 9 枚，秤 3 次 27 枚。秤 ${k} 次最多 ${ans} 枚。`,
      steps: range(1, k).map((i) => ({ say: `秤 ${i} 次：`, eq: `${3 ** i} 枚` })), end: `${ans} 枚。`,
      play: { kind: 'weigh', n: Math.min(ans, 9), heavy: false },
    });
  },
  (rng) => {
    const n = rng.pick([9, 27]), ans = n / 3;
    return PQ(rng, {
      text: `${n} 枚硬幣裡有 1 枚假的比較重。要用最少的次數找出來，第一次秤的時候，天平左邊要放幾枚？`,
      ans, traps: [Math.floor(n / 2), n / 3 + 1, n / 9], unit: ' 枚',
      hints: ['分成三堆一樣多：左邊、右邊、旁邊。', `${n} ÷ 3`],
      explain: `分成三堆，每堆 ${ans} 枚：左右各放 ${ans} 枚，旁邊留 ${ans} 枚。`,
      steps: ss('分三堆：', `${n} ÷ 3 = ${ans}`), end: `${ans} 枚。`,
      play: { kind: 'weigh', n: 9, heavy: true },
    });
  },
]);

const swapWeigh = Z('swap', '倒水與秤重', '等量代換', 2, [
  (rng) => {
    const a = rng.int(2, 3), b = rng.int(2, 4);
    return PQ(rng, {
      text: `天平上：1 顆西瓜和 ${a} 顆鳳梨一樣重，1 顆鳳梨和 ${b} 顆蘋果一樣重。1 顆西瓜和幾顆蘋果一樣重？`,
      ans: a * b, traps: [a + b, a * b + 1, a * b - 1], unit: ' 顆',
      hints: [`西瓜換成 ${a} 顆鳳梨。`, `每顆鳳梨再換成 ${b} 顆蘋果。`],
      explain: `1 西瓜 = ${a} 鳳梨 = ${a} × ${b} = ${a * b} 蘋果。`,
      steps: ss('西瓜：', `${a} 鳳梨`, '換成蘋果：', `${a} × ${b} = ${a * b}`), end: `${a * b} 顆。`,
      play: { kind: 'exchange', start: '🍉', rules: [['🍉', a, '🍍'], ['🍍', b, '🍎']] },
    });
  },
  (rng) => {
    const x = rng.int(2, 6), k = rng.int(2, 4), m = rng.int(1, k - 1), extra = (k - m) * x;
    return PQ(rng, {
      text: `天平左邊放 ${k} 個一樣的積木，右邊放 ${m} 個同樣的積木和一個 ${extra} 公克的砝碼，天平平衡。1 個積木重幾公克？`,
      ans: x, traps: [Math.round(extra / k) === x ? x + 1 : Math.round(extra / k), x + 2, extra].filter((v) => v !== x), unit: ' 公克',
      hints: [`兩邊同時拿走 ${m} 個積木，天平還是平衡。`, `剩下 ${k - m} 個積木 = ${extra} 公克。`],
      explain: `兩邊各拿走 ${m} 個：${k - m} 個積木 = ${extra} 公克，1 個 = ${extra} ÷ ${k - m} = ${x} 公克。`,
      steps: ss('兩邊各拿走：', `${m} 個`, '剩下：', `${k - m} 個 = ${extra} 公克`, '1 個：', `${x} 公克`), end: `${x} 公克。`,
      play: { kind: 'balance', items: [{ n: `${k} 個積木`, w: k * x }, { n: `${m} 個積木 + ${extra}g`, w: m * x + extra }, { n: `${k - m} 個積木`, w: (k - m) * x }, { n: `${extra}g 砝碼`, w: extra }] },
    });
  },
  (rng) => {
    const a = rng.int(2, 4), b = rng.int(2, 3), c = a * b * rng.int(1, 2);
    return PQ(rng, {
      text: `${a} 顆鳳梨和 ${a * b} 顆蘋果一樣重。${c} 顆蘋果和幾顆鳳梨一樣重？`,
      ans: c / b, traps: [c / b + 1, c * b, c / b - 1].filter((v) => v > 0), unit: ' 顆',
      hints: [`1 顆鳳梨 = ${b} 顆蘋果。`, `${c} 顆蘋果裡有幾個 ${b}？`],
      explain: `1 鳳梨 = ${b} 蘋果，${c} ÷ ${b} = ${c / b} 顆鳳梨。`,
      steps: ss('1 顆鳳梨：', `${a * b} ÷ ${a} = ${b} 顆蘋果`, `${c} 顆蘋果：`, `${c} ÷ ${b} = ${c / b}`), end: `${c / b} 顆。`,
      play: { kind: 'exchange', start: '🍍', rules: [['🍍', b, '🍎']] },
    });
  },
]);

const weights = Z('weights', '倒水與秤重', '砝碼秤重', 3, [
  (rng) => {
    const k = rng.int(3, 4), W = range(0, k - 1).map((i) => 2 ** i), ans = 2 ** k - 1;
    return PQ(rng, {
      text: `有 ${W.join('、')} 公克的砝碼各一個，只能放在天平的同一邊。可以秤出幾種不同的重量（1 公克、2 公克……）？`,
      ans, traps: [k, ans + 1, sum(W) - 2], unit: ' 種',
      hints: ['每個砝碼可以用或不用。', `最重可以秤到 ${sum(W)} 公克，中間每一種都秤得出來嗎？`],
      explain: `1～${sum(W)} 公克每一種都能湊出來，一共 ${ans} 種。`,
      steps: ss('最重：', `${W.join(' + ')} = ${sum(W)}`, '每一種都湊得出來：', `${ans} 種`), end: `${ans} 種。`,
      play: { kind: 'pick', items: W.map((v) => ({ n: `${v}g`, v })), unit: '公克' },
    });
  },
  (rng) => {
    const W = [1, 3, 9], x = rng.pick([2, 5, 6, 7, 8]);
    const way = { 2: '3 放右邊、1 放左邊（和東西同一邊）', 5: '9 放右邊、3 和 1 放左邊', 6: '9 放右邊、3 放左邊', 7: '9 放右邊、3 放左邊、1 放右邊', 8: '9 放右邊、1 放左邊' }[x];
    const wr = ['做不到', '要再多一個砝碼', `${x === 2 ? '1 和 1' : '3 和 3'} 放右邊`];
    return PQ(rng, {
      text: `有 1、3、9 公克的砝碼各一個，砝碼可以放天平的兩邊。東西放在左邊，要怎麼秤出 ${x} 公克？`,
      ans: way, wrongs: wr,
      hints: ['砝碼放在東西那一邊，就是「減掉」。', `例如 3 − 1 = 2。`],
      explain: `${way}：右邊減左邊的砝碼剛好 ${x} 公克。`,
      steps: ss('右邊 − 左邊：', `= ${x}`), end: way + '。',
      play: { kind: 'pick', items: W.map((v) => ({ n: `${v}g`, v })), twoPan: true, unit: '公克' },
    });
  },
  (rng) => {
    const W = [1, 3, 9];
    return PQ(rng, {
      text: `有 1、3、9 公克的砝碼各一個，砝碼可以放在天平的兩邊。最多可以秤出幾種不同的重量？`,
      ans: 13, traps: [7, 9, 12], unit: ' 種',
      hints: ['砝碼可以放東西那一邊（減）、另一邊（加），或不用。', '最重是 1 + 3 + 9 = 13 公克，1～13 都秤得出來嗎？'],
      explain: '1～13 公克每一種都能用加加減減秤出來，一共 13 種。',
      steps: ss('最重：', '1 + 3 + 9 = 13', '1～13 都可以：', '13 種'), end: '13 種。',
      play: { kind: 'pick', items: W.map((v) => ({ n: `${v}g`, v })), twoPan: true, unit: '公克' },
    });
  },
]);

// ======================= 巧妙計時 =======================
const sandGlass = Z('sand', '巧妙計時', '沙漏計時', 3, [
  (rng) => {
    const [a, b] = rng.pick([[7, 4], [5, 3], [8, 5], [9, 5], [11, 7]]);
    return PQ(rng, {
      text: `有 ${a} 分鐘和 ${b} 分鐘的沙漏各一個，同時翻過來開始漏。${b} 分鐘的漏完時，${a} 分鐘的還剩幾分鐘？`,
      ans: a - b, traps: [b, a + b, Math.abs(2 * b - a) === a - b ? a - b + 1 : Math.abs(2 * b - a)], unit: ' 分鐘',
      hints: [`${b} 分鐘時，${a} 分鐘的沙漏也漏了 ${b} 分鐘。`, `${a} − ${b}`],
      explain: `${a} − ${b} = ${a - b} 分鐘。`,
      steps: ss(`${b} 分鐘時：`, `${a} 分鐘的漏了 ${b}`, '還剩：', `${a - b}`), end: `${a - b} 分鐘。`,
      play: { kind: 'sand', glasses: [a, b] },
    });
  },
  (rng) => {
    const [a, b] = rng.pick([[7, 4], [5, 3], [8, 5], [9, 5], [11, 7]]), ans = 2 * b - a;
    return PQ(rng, {
      text: `${a} 分鐘和 ${b} 分鐘的沙漏同時開始。${b} 分鐘的一漏完，馬上把它翻過來。等到 ${a} 分鐘的漏完時，${b} 分鐘的沙漏上面還剩幾分鐘的沙？`,
      ans, traps: [a - b, b - 1 === ans ? b : b - 1, ans + 1].filter((x) => x !== ans), unit: ' 分鐘',
      hints: [`第 ${b} 分鐘翻過來，到第 ${a} 分鐘又漏了 ${a - b} 分鐘。`, `${b} − ${a - b}`],
      explain: `翻過來後又漏了 ${a} − ${b} = ${a - b} 分鐘，上面還剩 ${b} − ${a - b} = ${ans} 分鐘。`,
      steps: ss('翻過來後漏了：', `${a} − ${b} = ${a - b}`, '還剩：', `${b} − ${a - b} = ${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'sand', glasses: [a, b] },
    });
  },
  (rng) => {
    const [a, b] = rng.pick([[7, 4], [8, 5], [9, 5], [11, 7]]), ans = 2 * a - b;
    return PQ(rng, {
      text: `${a} 分鐘和 ${b} 分鐘的沙漏同時開始。${b} 分鐘的漏完就翻過來；${a} 分鐘的漏完時，再把 ${b} 分鐘的翻過來。等到 ${b} 分鐘的再漏完，一共過了幾分鐘？`,
      ans, traps: [a + b, 2 * a, ans - 1], unit: ' 分鐘',
      hints: [`第 ${a} 分鐘時，${b} 分鐘的沙漏下面已經有 ${a - b} 分鐘的沙。`, `翻過來，這 ${a - b} 分鐘的沙要再漏完。`],
      explain: `第 ${a} 分鐘翻 ${b} 分鐘沙漏，上面剛好有 ${a - b} 分鐘的沙，再漏 ${a - b} 分鐘：${a} + ${a - b} = ${ans} 分鐘。`,
      steps: ss(`第 ${b} 分鐘：`, `翻 ${b} 分鐘沙漏`, `第 ${a} 分鐘：`, `再翻，上面有 ${a - b} 分鐘`, '一共：', `${a} + ${a - b} = ${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'sand', glasses: [a, b] },
    });
  },
]);

const burnRope = Z('burn', '巧妙計時', '燒繩子計時', 3, [
  (rng) => {
    const T = rng.pick([40, 60, 80, 100]);
    return PQ(rng, {
      text: `一條繩子從一頭點火，燒完要 ${T} 分鐘，但燒的速度不均勻（有的地方快、有的地方慢）。如果兩頭同時點火，燒完要幾分鐘？`,
      ans: T / 2, traps: [T, T / 4, T / 2 + 10], unit: ' 分鐘',
      hints: ['兩頭的火會在中間某處相遇。', '兩個火一起燒，燒的速度變 2 倍。'],
      explain: `兩頭一起燒，相當於兩倍速度，${T} ÷ 2 = ${T / 2} 分鐘（不管燒得均不均勻）。`,
      steps: ss('兩頭點火：', '速度變 2 倍', '時間：', `${T} ÷ 2 = ${T / 2}`), end: `${T / 2} 分鐘。`,
      play: { kind: 'burn', ropes: [T] },
    });
  },
  (rng) => {
    const T = rng.pick([40, 60, 80]), ans = (3 * T) / 4;
    return PQ(rng, {
      text: `有兩條繩子，各燒 ${T} 分鐘（燒得不均勻）。A 繩兩頭同時點、B 繩只點一頭；A 燒完時，馬上點 B 繩的另一頭。B 燒完時，一共過了幾分鐘？`,
      ans, traps: [T, T / 2, T + T / 2], unit: ' 分鐘',
      hints: [`A 燒完是第 ${T / 2} 分鐘，那時 B 還剩 ${T / 2} 分鐘的量。`, `B 剩下的兩頭一起燒，只要一半時間。`],
      explain: `第 ${T / 2} 分鐘 A 燒完，B 還剩 ${T / 2} 分鐘；兩頭燒只要 ${T / 4} 分鐘：${T / 2} + ${T / 4} = ${ans} 分鐘。`,
      steps: ss('A 燒完：', `${T / 2} 分鐘`, 'B 剩下兩頭燒：', `${T / 4} 分鐘`, '一共：', `${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'burn', ropes: [T, T] },
    });
  },
  (rng) => {
    const T = rng.pick([40, 60, 80]);
    return PQ(rng, {
      text: `有兩條燒 ${T} 分鐘的繩子（燒得不均勻）。要量出 ${(3 * T) / 4} 分鐘，該怎麼點火？`,
      ans: 'A 兩頭點、B 點一頭；A 燒完時點 B 的另一頭', wrongs: ['A、B 都只點一頭', 'A、B 都兩頭點', `把 A 剪成 4 段再點`],
      hints: ['兩頭點火可以量出一半的時間。', `${T / 2} + ${T / 4} = ${(3 * T) / 4}`],
      explain: `A 兩頭點量出 ${T / 2} 分鐘；這時 B 剩 ${T / 2} 分鐘的量，再點另一頭，又過 ${T / 4} 分鐘。`,
      steps: ss('A 兩頭：', `${T / 2} 分鐘`, 'B 再點另一頭：', `+ ${T / 4} 分鐘`), end: `一共 ${(3 * T) / 4} 分鐘。`,
      play: { kind: 'burn', ropes: [T, T] },
    });
  },
]);

const pancake = Z('pancake', '巧妙計時', '煎餅', 3, [
  (rng) => {
    const n = rng.pick([3, 5, 7]), t = rng.int(1, 3), ans = n * t;
    return PQ(rng, {
      text: `平底鍋一次可以煎 2 片餅，每片兩面都要煎，每面要 ${t} 分鐘。煎好 ${n} 片餅最少要幾分鐘？`,
      ans, traps: [(n + 1) * t, 2 * n * t, (n - 1) * t], unit: ' 分鐘',
      hints: [`一共有 ${2 * n} 面要煎，鍋子每次煎 2 面。`, '不要讓鍋子空著：輪流翻面。'],
      explain: `${2 * n} 面 ÷ 2 = ${n} 次，每次 ${t} 分鐘：${ans} 分鐘。（例如 3 片：A正B正、A反C正、B反C反）`,
      steps: ss('要煎的面：', `${n} × 2 = ${2 * n}`, '次數：', `${2 * n} ÷ 2 = ${n}`, '時間：', `${n} × ${t} = ${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'pan', n, cap: 2 },
    });
  },
  (rng) => {
    const n = rng.int(4, 7), ans = Math.ceil((2 * n) / 3);
    return PQ(rng, {
      text: `鍋子一次可以煎 3 片餅，每片兩面各要 1 分鐘。煎好 ${n} 片餅最少要幾分鐘？`,
      ans, traps: [2 * Math.ceil(n / 3), ans + 1, n].filter((x) => x !== ans), unit: ' 分鐘',
      hints: [`一共 ${2 * n} 面，每分鐘最多煎 3 面。`, '想辦法每一分鐘都把鍋子放滿。'],
      explain: `${2 * n} ÷ 3 = ${(2 * n) / 3 === ans ? ans : `${Math.floor((2 * n) / 3)} 餘 ${(2 * n) % 3}`}，最少 ${ans} 分鐘。`,
      steps: ss('要煎的面：', `${2 * n}`, '每分鐘最多：', '3 面', '時間：', `${ans} 分鐘`), end: `${ans} 分鐘。`,
      play: { kind: 'pan', n, cap: 3 },
    });
  },
  (rng) => {
    const n = rng.pick([3, 5]);
    return PQ(rng, {
      text: `鍋子一次煎 2 片，每面 1 分鐘。毛毛說：「${n} 片餅要 ${n + 1} 分鐘。」路馬說可以更快。最少要幾分鐘？`,
      ans: n, traps: [n + 1, 2 * n, n - 1], unit: ' 分鐘',
      hints: ['毛毛的方法有一分鐘鍋子只放 1 片。', '最後 3 片輪流煎：A正B正 → A反C正 → B反C反。'],
      explain: `${2 * n} 面每分鐘煎 2 面，最少 ${n} 分鐘。`,
      steps: ss('面數：', `${2 * n}`, '最少：', `${n} 分鐘`), end: `${n} 分鐘。`,
      play: { kind: 'pan', n, cap: 2 },
    });
  },
]);

const planTime = Z('plan', '巧妙計時', '安排時間', 2, [
  (rng) => {
    const boil = rng.int(8, 12), side = [['洗茶壺', rng.int(1, 2)], ['洗茶杯', rng.int(2, 3)], ['拿茶葉', 1]], brew = rng.int(1, 2);
    const ans = 1 + boil + brew;
    return PQ(rng, {
      text: `古威市長要泡茶：洗水壺 1 分鐘、燒開水 ${boil} 分鐘、${side.map(([n, t]) => `${n} ${t} 分鐘`).join('、')}、泡茶 ${brew} 分鐘。最少要幾分鐘才能喝到茶？`,
      ans, traps: [1 + boil + brew + sum(side.map((x) => x[1])), ans + 2, boil + brew], unit: ' 分鐘',
      hints: ['燒開水的時候，不用站著等。', '洗茶壺、洗茶杯、拿茶葉都可以在燒水時做。'],
      explain: `洗水壺 1 分鐘 → 燒水 ${boil} 分鐘（同時洗茶壺、茶杯、拿茶葉）→ 泡茶 ${brew} 分鐘：${ans} 分鐘。`,
      steps: ss('洗水壺：', '1', '燒水（同時做其他事）：', `${boil}`, '泡茶：', `${brew}`, '一共：', `${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'plan', main: ['燒開水', boil], side, after: [['洗水壺（先做）', 1], ['泡茶', brew]] },
    });
  },
  (rng) => {
    const rice = rng.int(20, 30), side = [['洗菜', rng.int(4, 6)], ['切菜', rng.int(5, 8)], ['炒菜', rng.int(8, 12)]], ans = Math.max(rice, sum(side.map((x) => x[1])));
    return PQ(rng, {
      text: `煮晚餐：電鍋煮飯要 ${rice} 分鐘（按下去就不用管）。另外還要${side.map(([n, t]) => `${n} ${t} 分鐘`).join('、')}（一個人一次只能做一件）。最少要幾分鐘飯菜都好？`,
      ans, traps: [rice + sum(side.map((x) => x[1])), Math.min(rice, sum(side.map((x) => x[1]))), ans + 5], unit: ' 分鐘',
      hints: ['先按電鍋，煮飯的時候去弄菜。', '看看煮飯和弄菜，哪一個比較久。'],
      explain: `先按電鍋（${rice} 分鐘），同時洗菜、切菜、炒菜共 ${sum(side.map((x) => x[1]))} 分鐘；兩個取比較久的：${ans} 分鐘。`,
      steps: ss('煮飯：', `${rice}`, '弄菜：', `${side.map((x) => x[1]).join(' + ')} = ${sum(side.map((x) => x[1]))}`, '同時做，取久的：', `${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'plan', main: ['電鍋煮飯', rice], side },
    });
  },
  (rng) => {
    const wash = rng.int(30, 45), side = [['掃地', rng.int(10, 15)], ['擦桌子', rng.int(5, 10)]], hang = rng.int(5, 10), ans = wash + hang;
    return PQ(rng, {
      text: `灰灰要做家事：洗衣機洗衣服 ${wash} 分鐘、${side.map(([n, t]) => `${n} ${t} 分鐘`).join('、')}、洗好後晾衣服 ${hang} 分鐘。最少要幾分鐘全部做完？`,
      ans, traps: [wash + hang + sum(side.map((x) => x[1])), wash, ans + side[1][1]], unit: ' 分鐘',
      hints: ['洗衣機在洗的時候，可以去掃地、擦桌子。', '晾衣服要等洗好才能做。'],
      explain: `先開洗衣機，洗的時候掃地、擦桌子（${sum(side.map((x) => x[1]))} 分鐘，比 ${wash} 分鐘短），洗好再晾 ${hang} 分鐘：${wash} + ${hang} = ${ans} 分鐘。`,
      steps: ss('洗衣（同時掃地擦桌）：', `${wash}`, '晾衣服：', `${hang}`, '一共：', `${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'plan', main: ['洗衣機', wash], side, after: [['晾衣服', hang]] },
    });
  },
]);

// ======================= 必勝策略 =======================
const grab = Z('grab', '必勝策略', '搶最後一個', 2, [
  (rng) => {
    const k = rng.int(2, 4);
    let n;
    do n = rng.int(10, 25); while (n % (k + 1) === 0);
    const ans = n % (k + 1);
    return PQ(rng, {
      text: `桌上有 ${n} 顆石頭，兩人輪流拿，每次可以拿 1～${k} 顆，拿到最後一顆的人贏。你先拿，第一次要拿幾顆才能一定贏？`,
      ans, traps: range(1, k).filter((x) => x !== ans).concat([k + 1]).slice(0, 3), unit: ' 顆',
      hints: [`每一輪你和對方加起來拿 ${k + 1} 顆，就能控制局面。`, `讓剩下的石頭是 ${k + 1} 的倍數給對方。`],
      explain: `${n} ÷ ${k + 1} = ${Math.floor(n / (k + 1))} 餘 ${ans}。先拿 ${ans} 顆，之後對方拿 x 顆你就拿 ${k + 1} − x 顆，最後一顆一定是你的。`,
      steps: ss('除法：', `${n} ÷ ${k + 1} = ${Math.floor(n / (k + 1))} … ${ans}`, '先拿：', `${ans} 顆`, '之後：', `每輪湊成 ${k + 1}`), end: `${ans} 顆。`,
      play: { kind: 'nim', n, k },
    });
  },
  (rng) => {
    const k = rng.int(2, 3), N = rng.pick([20, 21, 30]);
    let ans = N % (k + 1);
    if (!ans) return PQ(rng, {
      text: `兩人輪流從 1 開始往上數，每次可以數 1～${k} 個數，誰數到 ${N} 誰贏。你應該先數還是讓對方先數？`,
      ans: '讓對方先數', wrongs: ['自己先數', '都一樣', '看運氣'],
      hints: [`想贏要搶到 ${N}，那就要先搶到 ${N - k - 1}。`, `一直往回推：要搶的數都是 ${k + 1} 的倍數。`],
      explain: `要搶的數是 ${k + 1}、${2 * (k + 1)}…${N}。對方先數時，你每次都能湊到 ${k + 1} 的倍數。`,
      steps: ss('要搶的數：', `${k + 1} 的倍數`, `${N}：`, `是 ${k + 1} 的倍數`, '所以：', '讓對方先數'), end: '讓對方先數。',
      play: { kind: 'nim', n: N, k, emoji: '🔢' },
    });
    return PQ(rng, {
      text: `兩人輪流從 1 開始往上數，每次可以數 1～${k} 個數，誰數到 ${N} 誰贏。你先數，第一次要數到幾才能一定贏？`,
      ans, traps: range(1, k).filter((x) => x !== ans).concat([k + 1]).slice(0, 3),
      hints: [`往回推：想搶到 ${N}，要先搶到 ${N - k - 1}。`, `要搶的數：${N}、${N - k - 1}、${N - 2 * (k + 1)}……`],
      explain: `要搶的數是除以 ${k + 1} 餘 ${ans} 的數：${range(0, Math.floor(N / (k + 1))).map((i) => ans + i * (k + 1)).join('、')}。第一次就數到 ${ans}。`,
      steps: ss('往回推：', range(0, Math.floor(N / (k + 1))).map((i) => N - i * (k + 1)).filter((x) => x > 0).join('、'), '第一次：', `數到 ${ans}`), end: `數到 ${ans}。`,
      play: { kind: 'nim', n: N, k, emoji: '🔢' },
    });
  },
  (rng) => {
    const k = rng.int(2, 3);
    let n;
    do n = rng.int(9, 20); while ((n - 1) % (k + 1) === 0);
    const ans = (n - 1) % (k + 1);
    return PQ(rng, {
      text: `${n} 顆糖果，兩人輪流拿，每次拿 1～${k} 顆，拿到最後一顆的人「輸」。你先拿，第一次要拿幾顆才能一定贏？`,
      ans, traps: range(1, k).filter((x) => x !== ans).concat([k + 1]).slice(0, 3), unit: ' 顆',
      hints: ['要讓對方拿最後一顆，就是你要拿到「倒數第二顆」。', `把 ${n} 顆看成 ${n - 1} 顆的「搶最後」遊戲。`],
      explain: `${n} − 1 = ${n - 1}，${n - 1} ÷ ${k + 1} 餘 ${ans}：先拿 ${ans} 顆，之後每輪湊成 ${k + 1}，最後剩 1 顆給對方。`,
      steps: ss('不要拿最後一顆：', `看成 ${n - 1} 顆`, '除法：', `${n - 1} ÷ ${k + 1} 餘 ${ans}`, '先拿：', `${ans}`), end: `${ans} 顆。`,
      play: { kind: 'nim', n, k, lastWins: false, emoji: '🍬' },
    });
  },
]);

const twoPiles = Z('piles', '必勝策略', '兩堆石頭', 3, [
  (rng) => {
    const a = rng.int(3, 8), b = rng.int(1, a - 1);
    return PQ(rng, {
      text: `兩堆石頭，一堆 ${a} 顆、一堆 ${b} 顆。兩人輪流，每次從「其中一堆」拿任意顆（至少 1 顆），拿到最後一顆的贏。你先拿，要從 ${a} 顆那堆拿幾顆才能一定贏？`,
      ans: a - b, traps: [a, b, a - b + 1].filter((x) => x !== a - b), unit: ' 顆',
      hints: ['如果兩堆一樣多，對方怎麼拿，你就在另一堆學他。', `讓兩堆都變成 ${b} 顆。`],
      explain: `拿 ${a - b} 顆讓兩堆都是 ${b} 顆。之後對方在一堆拿幾顆，你就在另一堆拿一樣多，最後一顆一定是你的。`,
      steps: ss('讓兩堆一樣：', `${a} − ${b} = ${a - b}`, '之後：', '學對方'), end: `${a - b} 顆。`,
      play: { kind: 'piles', piles: [a, b] },
    });
  },
  (rng) => {
    const a = rng.int(3, 7);
    return PQ(rng, {
      text: `兩堆石頭各 ${a} 顆。兩人輪流，每次從其中一堆拿任意顆，拿到最後一顆的贏。如果兩人都很聰明，誰會贏？`,
      ans: '後拿的人', wrongs: ['先拿的人', '平手', '看運氣'],
      hints: ['兩堆一樣多，後拿的人可以一直「學」先拿的人。', '先拿的人怎麼拿，都會讓兩堆不一樣。'],
      explain: '後拿的人每次在另一堆拿一樣多，讓兩堆一直一樣多，最後一顆一定是後拿的人拿到。',
      steps: ss('兩堆一樣：', `${a} 和 ${a}`, '後拿的人：', '學對方 → 贏'), end: '後拿的人。',
      play: { kind: 'piles', piles: [a, a] },
    });
  },
  (rng) => {
    const a = rng.int(4, 9), b = rng.int(1, a - 2), [x] = pick(rng, 1);
    return PQ(rng, {
      text: `兩堆積木，一堆 ${a} 個、一堆 ${b} 個。${x}和你輪流，每次從其中一堆拿任意個，拿到最後一個的贏。你先拿，要怎麼拿才能一定贏？`,
      ans: `從 ${a} 個那堆拿 ${a - b} 個`, wrongs: [`從 ${b} 個那堆拿 ${b} 個`, `從 ${a} 個那堆拿 ${a} 個`, `從 ${a} 個那堆拿 1 個`],
      hints: ['讓兩堆一樣多，再學對方。', `${a} − ${b}`],
      explain: `從 ${a} 個那堆拿 ${a - b} 個，兩堆都剩 ${b} 個，之後學${x}就贏了。`,
      steps: ss('兩堆變一樣：', `${b} 和 ${b}`, '之後：', '學對方'), end: `從 ${a} 個那堆拿 ${a - b} 個。`,
      play: { kind: 'piles', piles: [a, b], emoji: '🧱' },
    });
  },
]);

const ttt = Z('ttt', '必勝策略', '井字遊戲', 2, [
  (rng) => PQ(rng, {
    text: '玩井字遊戲（先連成一條線的贏）。對方先下在「角落」，你下哪裡才不會輸？',
    ans: '正中間', wrongs: ['相鄰的邊', '對面的角落', '隨便都可以'],
    hints: ['對方下角落時，很多位置都會讓他製造「兩條線同時威脅」。', '中間那格同時在 4 條線上。'],
    explain: '對方下角落，只有下正中間才不會被逼輸；下其他地方，對方都有辦法同時做出兩條快連成的線。',
    steps: ss('對方：', '角落', '你：', '正中間'), end: '正中間。',
    play: { kind: 'ttt', pcFirst: true },
  }),
  ...[0, 1].map(() => (rng) => {
    for (;;) {
      const b = Array(9).fill('');
      const k = rng.int(2, 3);
      const cells = rng.shuffle(range(0, 8));
      cells.slice(0, k).forEach((c) => (b[c] = 'X'));
      cells.slice(k, 2 * k - 1).forEach((c) => (b[c] = 'O'));
      const pre = [...b];
      if (tttWin(b)) continue;
      const ms = tttMoves(b, 'O'), best = Math.max(...ms.filter((x) => x !== null));
      const good = ms.map((x, i) => (x === best ? i : -1)).filter((i) => i >= 0);
      if (good.length !== 1 || best < 0) continue;
      // 不能已經有人贏
      if (ms.filter((x) => x !== null).length < 4) continue;
      const ans = good[0] + 1;
      const S = { X: '❌', O: '⭕', '': '' };
      return PQ(rng, {
        text: `井字遊戲，你是 ⭕，現在輪到你。格子編號 1～9（左上是 1，右下是 9）。下第幾格才不會輸？`,
        visual: `<table class="gtab ttt">${[0, 1, 2].map((r) => `<tr>${[0, 1, 2].map((c) => `<td>${S[pre[r * 3 + c]] || `<small>${r * 3 + c + 1}</small>`}</td>`).join('')}</tr>`).join('')}</table>`,
        ans, traps: rng.shuffle(range(1, 9).filter((i) => !pre[i - 1] && i !== ans)).slice(0, 3), unit: ' 號',
        hints: ['先看對方是不是快要連成一條線了，要擋住。', '再看自己能不能直接連成一條。'],
        explain: `下第 ${ans} 格。${best === 1 ? '這樣你會贏。' : '這樣才能擋住對方，不會輸。'}其他格子都會讓對方有機會贏。`,
        steps: ss('檢查對方：', '快連成的線要擋', '你下：', `第 ${ans} 格`), end: `第 ${ans} 格。`,
        play: { kind: 'ttt', board: pre },
      });
    }
  }),
]);

const findHeavy = Z('findmax', '倒水與秤重', '找出最重的', 2, [
  (rng) => {
    const n = rng.int(4, 9);
    return PQ(rng, {
      text: `有 ${n} 顆大小一樣、重量都不同的球。用天平每次比兩顆，最少要比幾次才能找出最重的一顆？`,
      ans: n - 1, traps: [n, Math.ceil(n / 2), n - 2], unit: ' 次',
      hints: ['每比一次，輸（比較輕）的那顆就淘汰。', `要淘汰幾顆才剩最重的？`],
      explain: `每比一次淘汰 1 顆，${n} 顆要淘汰 ${n - 1} 顆：${n - 1} 次。`,
      steps: ss('要淘汰：', `${n} − 1 = ${n - 1} 顆`, '每次淘汰 1 顆：', `${n - 1} 次`), end: `${n - 1} 次。`,
      play: { kind: 'balance', items: rng.shuffle(range(1, Math.min(n, 6))).map((w, i) => ({ n: `球${i + 1}`, w })) },
    });
  },
  (rng) => PQ(rng, {
    text: '有 3 顆重量都不同的球，用天平每次比兩顆。最多要比幾次，才能「一定」把三顆從重到輕排好？',
    ans: 3, traps: [2, 4, 6], unit: ' 次',
    hints: ['先比 A 和 B，再比比看 C。', '運氣好 2 次就夠，但「一定」要考慮運氣不好的時候。'],
    explain: 'A、B 比 1 次；C 和比較重的比 1 次；如果 C 比較輕，還要和另一顆再比 1 次：最多 3 次。',
    steps: ss('第 1 次：', 'A 和 B', '第 2 次：', 'C 和重的那顆', '第 3 次：', 'C 和輕的那顆'), end: '3 次。',
    play: { kind: 'balance', items: rng.shuffle([1, 2, 3]).map((w, i) => ({ n: `球${'ABC'[i]}`, w })) },
  }),
  (rng) => {
    const n = rng.pick([8, 16]), ans = n - 1;
    return PQ(rng, {
      text: `${n} 位小朋友比腕力，用淘汰賽（兩兩比，輸的淘汰）找出最大力的人。一共要比幾次？`,
      ans, traps: [n / 2, n, Math.log2(n)], unit: ' 次',
      hints: [`第一輪比 ${n / 2} 次……`, '或者想：每比一次就淘汰 1 人。'],
      explain: `${range(0, Math.log2(n) - 1).map((i) => n / 2 ** (i + 1)).join(' + ')} = ${ans} 次（淘汰 ${ans} 人）。`,
      steps: range(0, Math.log2(n) - 1).map((i) => ({ say: `第 ${i + 1} 輪：`, eq: `${n / 2 ** (i + 1)} 次` })), end: `${ans} 次。`,
      play: { kind: 'group', n, cap: 2, emoji: '💪', box: '🏟' },
    });
  },
]);

const clockFast = Z('clock', '巧妙計時', '時鐘快慢', 2, [
  (rng) => {
    const a = rng.int(2, 5), h = rng.int(3, 9), H = 8 + h, ans = a * h;
    return PQ(rng, {
      text: `毛毛的時鐘每小時快 ${a} 分鐘。早上 8 點把它對準，到了真正的${H > 12 ? `下午 ${H - 12}` : `中午 ${H}`} 點，時鐘一共快了幾分鐘？`,
      ans, traps: [a * (h + 1), a * H, ans - a], unit: ' 分鐘',
      hints: [`從 8 點到 ${H} 點過了幾小時？`, `每小時快 ${a} 分。`],
      explain: `過了 ${h} 小時，${h} × ${a} = ${ans} 分鐘。`,
      steps: ss('經過：', `${H} − 8 = ${h} 小時`, '快了：', `${h} × ${a} = ${ans}`), end: `${ans} 分鐘。`,
      play: { kind: 'clock', h: 8 },
    });
  },
  (rng) => {
    const a = rng.pick([2, 3, 4, 5, 6, 10]), ans = 60 / a;
    return PQ(rng, {
      text: `咕咕雞的時鐘每天慢 ${a} 分鐘。從對準的那天開始，幾天後會慢 1 小時？`,
      ans, traps: [ans + 1, a * 6, 24].filter((x) => x !== ans), unit: ' 天',
      hints: ['1 小時 = 60 分鐘。', `60 ÷ ${a}`],
      explain: `60 ÷ ${a} = ${ans} 天。`,
      steps: ss('1 小時：', '60 分鐘', '天數：', `60 ÷ ${a} = ${ans}`), end: `${ans} 天。`,
      play: { kind: 'clock', h: 12 },
    });
  },
  (rng) => {
    const h = rng.int(1, 11), ans = 12 - h;
    return PQ(rng, {
      text: `灰灰從鏡子裡看牆上的時鐘（沒有數字，只有刻度），看起來好像是 ${h} 點整。真正是幾點？`,
      ans, traps: [h, (h + 6) % 12 || 12, ans + 1 > 12 ? 1 : ans + 1].filter((x) => x !== ans), unit: ' 點',
      hints: ['鏡子會左右相反，時針指的方向也左右顛倒。', '鏡子裡的點數 + 真正的點數 = 12。'],
      explain: `左右相反：12 − ${h} = ${ans} 點。`,
      steps: ss('鏡子裡：', `${h} 點`, '真正：', `12 − ${h} = ${ans} 點`), end: `${ans} 點。`,
      play: { kind: 'clock', h, mirror: true },
    });
  },
]);

// 翻杯子：全部朝上，每次翻 k 個，最少幾次全部朝下（不行回傳 -1）
function flipMin(n, k) {
  const dist = new Map([[0, 0]]), q = [0];
  while (q.length) {
    const d = q.shift();
    if (d === n) return dist.get(d);
    for (let j = 0; j <= Math.min(d, k); j++) { if (k - j > n - d) continue; const e = d - j + (k - j); if (!dist.has(e)) { dist.set(e, dist.get(d) + 1); q.push(e); } }
  }
  return -1;
}
const flipCups = Z('flip', '必勝策略', '翻杯子', 3, [
  (rng) => {
    const n = rng.pick([4, 6, 8]), k = n - 1, ans = flipMin(n, k);
    return PQ(rng, {
      text: `桌上 ${n} 個杯子杯口全部朝上。每次一定要同時翻 ${k} 個杯子。最少要翻幾次，才能讓全部杯口朝下？`,
      ans, traps: [1, ans - 1, ans + 1], unit: ' 次',
      hints: [`每次翻 ${k} 個，等於有 1 個「沒翻到」。`, '讓每個杯子輪流當那個「沒翻到」的。'],
      explain: `翻 ${n} 次，每次留不同的 1 個不翻。每個杯子都被翻了 ${k} 次（單數次），所以全部朝下。`,
      steps: ss('每次：', `翻 ${k} 個、留 1 個`, `${n} 次後：`, `每個杯子翻了 ${k} 次（單數）`, '全部：', '朝下 ✓'), end: `${ans} 次。`,
      play: { kind: 'flip', n, k },
    });
  },
  (rng) => {
    const n = rng.pick([3, 5, 7]);
    return PQ(rng, {
      text: `${n} 個杯子杯口都朝上，每次一定要翻 2 個。能不能翻到全部朝下？`,
      ans: '不能', wrongs: ['可以，翻 2 次', `可以，翻 ${n} 次`, `可以，翻 ${n + 1} 次`],
      hints: ['每次翻 2 個，朝下的杯子數量會 +2、−2，或不變。', `朝下的數量一直是雙數，${n} 是單數。`],
      explain: `朝下的杯子一開始 0 個（雙數），每次翻 2 個只會讓它 +2、0 或 −2，永遠是雙數，不可能變成 ${n}（單數）。`,
      steps: ss('朝下的數量：', '一直是雙數', `${n}：`, '單數 → 不可能'), end: '不能。',
      play: { kind: 'flip', n, k: 2 },
    });
  },
  (rng) => {
    const n = rng.pick([4, 6]), k = 3;
    const ans = flipMin(n, k);
    return PQ(rng, {
      text: `${n} 個杯子杯口都朝上，每次一定要同時翻 3 個。最少要翻幾次，才能讓全部朝下？`,
      ans, traps: [ans + 1, ans + 2, n / 2 === ans ? 3 : n / 2].filter((x) => x !== ans), unit: ' 次',
      hints: [n === 6 ? '6 個分成兩組，各翻一次。' : '4 個杯子，每次翻 3 個 = 每次有 1 個不翻。', '動手試試看！'],
      explain: n === 6 ? '前 3 個翻一次、後 3 個翻一次：2 次。' : '每次留不同的 1 個不翻，翻 4 次後每個杯子都被翻了 3 次（單數），全部朝下：4 次。',
      steps: ss('每次翻：', '3 個', '最少：', `${ans} 次`), end: `${ans} 次。`,
      play: { kind: 'flip', n, k },
    });
  },
]);

export default [
  pond, stairsTime, bellTime, foldHole, ropeFold, chain,
  chickRabbit, ageSum, pigeon, pages, games, lineup, coins,
  liar4, match4, order4, labelBox, guessNum, knights, heavy,
  magic, sudoku4, pyramid, magicTri, cardNum, fillOps,
  move1, removeStick, addStick, countSq, bigNum,
  kidsBoat, torch, hanoi, truck, catDog,
  pour2, fakeCoin, swapWeigh, weights, findHeavy,
  sandGlass, burnRope, pancake, planTime, clockFast,
  grab, twoPiles, ttt, flipCups,
];
