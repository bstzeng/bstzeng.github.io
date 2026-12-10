// 資優數學專區・一年級（第 31～50 題）：每題三種變化，出題時隨機挑一種
import { Q, mkP, htab, lightCells, sum, range, NAMES, animSteps, sfx, sudoku, orderQ, uniqueTruth } from './gkit.js';
import { beadRow, gridSq, shp, addHL, clearHL, HL } from './art.js';

const P = mkP(1);
const $$ = (root, sel) => [...root.querySelectorAll(sel)];

// ======================= 找規律 =======================
const COL = { 紅: '#ef5350', 藍: '#42a5f5', 黃: '#fdd835', 綠: '#66bb6a' };
// 紅、藍；紅、藍、藍；紅、藍、藍、藍……
const growSeq = (len) => { const s = []; for (let k = 1; s.length < len; k++) { s.push('紅'); for (let i = 0; i < k && s.length < len; i++) s.push('藍'); } return s; };
const patGrowRep = P('pat-growrep', '找規律', '越排越長', 2, [
  (rng) => {
    const N = rng.int(10, 20), seq = growSeq(N), ans = seq[N - 1];
    return Q(rng, {
      text: `阿奇照規律串珠子：紅、藍，紅、藍、藍，紅、藍、藍、藍……每次藍珠子都多 1 顆。第 ${N} 顆是什麼顏色？`,
      visual: beadRow(growSeq(9).map((c) => COL[c]), { q: true }),
      ans: `${ans}色`, wrongs: ['紅色', '藍色', '黃色', '綠色'],
      hints: ['把紅珠子的位置找出來：第 1、3、6……顆。', '紅珠子在第 1、3、6、10、15……顆，每次多跳 1 格。'],
      explain: `紅珠子在第 1、3、6、10、15、21 顆，第 ${N} 顆${ans === '紅' ? '剛好是紅色' : '不在裡面，是藍色'}。`,
      async anim(S) {
        await S.say('把珠子一顆一顆排出來：');
        const fig = S.html(beadRow(seq.map((c) => COL[c])), 'gfig');
        const bd = $$(fig, '.bead');
        bd.forEach((e) => e.classList.add('dim'));
        for (let i = 0; i < N; i++) { bd[i].classList.remove('dim'); if (seq[i] === '紅') sfx('tick'); await S.wait(170); }
        bd[N - 1].innerHTML = '<b>★</b>';
        await S.say(`第 ${N} 顆是${ans}色。`);
      },
    });
  },
  (rng) => {
    const k = rng.int(4, 6), ans = k + (k * (k + 1)) / 2;
    return Q(rng, {
      text: `天天照規律串珠子：紅、藍，紅、藍、藍，紅、藍、藍、藍……每一組都是 1 顆紅珠子加上藍珠子，藍珠子每組多 1 顆。串完第 ${k} 組，一共有幾顆珠子？`,
      visual: beadRow(growSeq(9).map((c) => COL[c]), { q: true }),
      ans, traps: [ans - k, 2 * k + 1, ans + 1, ans - 1], unit: ' 顆',
      hints: ['第 1 組 2 顆，第 2 組 3 顆，第 3 組 4 顆……', `第 ${k} 組有 ${k + 1} 顆。把每一組加起來。`],
      explain: `${range(2, k + 1).join(' + ')} = ${ans} 顆。`,
      steps: [
        { say: '每一組的顆數：', eq: range(1, k).map((i) => `第${i}組 ${i + 1} 顆`).join('、') },
        { say: '加起來：', eq: `${range(2, k + 1).join(' + ')} = ${ans}` },
      ],
      end: `一共 ${ans} 顆。`,
    });
  },
  (rng) => {
    const N = rng.int(10, 21), seq = growSeq(N), ans = seq.filter((c) => c === '紅').length;
    return Q(rng, {
      text: `毛毛照規律串珠子：紅、藍，紅、藍、藍，紅、藍、藍、藍……前 ${N} 顆珠子裡，有幾顆紅珠子？`,
      visual: beadRow(growSeq(9).map((c) => COL[c]), { q: true }),
      ans, traps: [ans + 1, ans - 1, N - ans, Math.floor(N / 2)], unit: ' 顆',
      hints: ['紅珠子在第 1、3、6……顆。', '紅珠子的位置：1、3、6、10、15、21，數數看有幾個不超過 ' + N + '。'],
      explain: `紅珠子在第 ${[1, 3, 6, 10, 15, 21].filter((x) => x <= N).join('、')} 顆，一共 ${ans} 顆。`,
      async anim(S) {
        const fig = S.html(beadRow(seq.map((c) => COL[c])), 'gfig');
        const bd = $$(fig, '.bead');
        await S.say('一顆一顆數紅珠子：');
        let c = 0;
        for (let i = 0; i < N; i++) if (seq[i] === '紅') { c++; bd[i].innerHTML = `<b>${c}</b>`; sfx('tick', c); await S.wait(500); }
        await S.say(`有 ${ans} 顆紅珠子。`);
      },
    });
  },
]);

const AR4 = [['↑', '上'], ['→', '右'], ['↓', '下'], ['←', '左']];
const AR8 = [['↑', '上'], ['↗', '右上'], ['→', '右'], ['↘', '右下'], ['↓', '下'], ['↙', '左下'], ['←', '左'], ['↖', '左上']];
const arLab = (a) => `${a[0]}（${a[1]}）`;
function arrowQ(rng, list, step, desc) {
  const L = list.length, s = rng.int(0, L - 1), N = rng.int(7, 15);
  const at = (i) => list[(((s + step * i) % L) + L) % L];
  const ans = at(N - 1);
  return Q(rng, {
    text: `路馬的指南針箭頭${desc}。前 5 個是 ${range(0, 4).map((i) => at(i)[0]).join(' ')}。照這樣轉下去，第 ${N} 個箭頭指向哪裡？`,
    visual: `<div class="big-num">${range(0, 4).map((i) => at(i)[0]).join(' ')} …</div>`,
    ans: arLab(ans), wrongs: list.map(arLab),
    hints: ['轉幾次會回到一開始的方向？', `每 ${L} 個一輪，第 ${L + 1} 個又和第 1 個一樣。`],
    explain: `每 ${L / Math.abs(step)} 個一輪，第 ${N} 個和第 ${((N - 1) % (L / Math.abs(step))) + 1} 個一樣，指向${ans[1]}。`,
    steps: [
      { say: '一個一個寫下去：', eq: range(0, N - 1).map((i) => at(i)[0]).join(' ') },
      { say: `第 ${N} 個：`, eq: arLab(ans) },
    ],
    end: `指向${ans[1]}。`,
  });
}
const patArrow = P('pat-arrow', '找規律', '箭頭轉向', 2, [
  (rng) => arrowQ(rng, AR4, 1, '每次都順著時鐘的方向轉一格（上→右→下→左）'),
  (rng) => arrowQ(rng, AR4, -1, '每次都逆著時鐘的方向轉一格（上→左→下→右）'),
  (rng) => arrowQ(rng, AR8, 1, '每次順著時鐘的方向轉半格（上→右上→右→右下……）'),
]);

function ruleQ(rng, { rule, desc, make, hint2 }) {
  const ex = [make(rng), make(rng)];
  while (ex[1][0] === ex[0][0] && ex[1][1] === ex[0][1]) ex[1] = make(rng);
  const q = make(rng), ans = rule(q[0], q[1]);
  const row = (a, b, c) => [a, b, c];
  return Q(rng, {
    text: `咕咕雞的數字格子，每一排都用同一個規則：前兩格的數，變出第三格的數。第三排的 ？ 是多少？`,
    visual: htab([row(ex[0][0], ex[0][1], rule(...ex[0])), row(ex[1][0], ex[1][1], rule(...ex[1])), row(q[0], q[1], '？')]),
    ans, traps: [q[0] + q[1] === ans ? Math.abs(q[0] - q[1]) : q[0] + q[1], ans + 1, ans - 1, ans + 2],
    hints: ['看第一排：前兩格的數，怎麼變成第三格？加起來？相減？', hint2],
    explain: `規則是：${desc}。第三排：${desc.includes('相差') ? `${Math.max(...q)} − ${Math.min(...q)}` : `${q[0]} + ${q[1]}${desc.includes('再加 1') ? ' + 1' : ''}`} = ${ans}。`,
    fig: htab([row(ex[0][0], ex[0][1], rule(...ex[0])), row(ex[1][0], ex[1][1], rule(...ex[1])), row(q[0], q[1], ans)], [[2, 2]]),
    steps: [
      { say: '先看第一排：', eq: `${ex[0][0]}、${ex[0][1]} → ${rule(...ex[0])}` },
      { say: '第二排也一樣嗎？', eq: `${ex[1][0]}、${ex[1][1]} → ${rule(...ex[1])}` },
      { say: `規則：${desc}`, eq: `${q[0]}、${q[1]} → ${ans}` },
    ],
    end: `？ 是 ${ans}。`,
  });
}
const patCell = P('pat-cell', '找規律', '格子裡的規則', 2, [
  (rng) => ruleQ(rng, { rule: (a, b) => a + b, desc: '前兩格加起來', make: (r) => [r.int(2, 9), r.int(2, 9)], hint2: '試試看把前兩格加起來。' }),
  (rng) => ruleQ(rng, { rule: (a, b) => Math.abs(a - b), desc: '前兩格相差多少（大減小）', make: (r) => { const a = r.int(5, 18), b = r.int(1, a - 1); return r.chance(0.5) ? [a, b] : [b, a]; }, hint2: '試試看用大的數減小的數。' }),
  (rng) => ruleQ(rng, { rule: (a, b) => a + b + 1, desc: '前兩格加起來，再加 1', make: (r) => [r.int(1, 8), r.int(1, 8)], hint2: '先加起來，比比看和第三格差多少。' }),
]);

const clockSVG = (h) => {
  const ang = ((h % 12) * 30 * Math.PI) / 180;
  let s = '<circle cx="60" cy="60" r="52" fill="#fff" stroke="#37474f" stroke-width="4"/>';
  for (let i = 1; i <= 12; i++) { const a = (i * 30 * Math.PI) / 180; s += `<text x="${(60 + 41 * Math.sin(a)).toFixed(1)}" y="${(66 - 41 * Math.cos(a)).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="900" fill="#37474f">${i}</text>`; }
  s += `<line x1="60" y1="60" x2="${(60 + 26 * Math.sin(ang)).toFixed(1)}" y2="${(60 - 26 * Math.cos(ang)).toFixed(1)}" stroke="#e53935" stroke-width="6" stroke-linecap="round"/><line x1="60" y1="60" x2="60" y2="16" stroke="#1e88e5" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="4" fill="#263238"/>`;
  return `<svg class="gsvg" viewBox="0 0 120 120" width="130" aria-hidden="true">${s}</svg>`;
};
const h12 = (h) => ((h - 1) % 12) + 1;
const patClock = P('pat-clock', '找規律', '時鐘的規律', 2, [
  (rng) => {
    const s = rng.int(1, 4), g = rng.int(2, 3), n = rng.int(3, 4), ans = s + g * (n - 1);
    return Q(rng, {
      text: `小礫的鬧鐘第一次在 ${s} 時響，之後每 ${g} 小時響一次。第 ${n} 次響是幾時？`,
      visual: clockSVG(s),
      ans: `${ans} 時`, wrongs: [`${ans + g} 時`, `${ans - g} 時`, `${ans + 1} 時`, `${ans - 1} 時`],
      hints: [`第 2 次是 ${s} + ${g} = ${s + g} 時。`, `每次都再加 ${g} 小時。`],
      explain: `${range(0, n - 1).map((i) => `${s + g * i} 時`).join('、')}，第 ${n} 次是 ${ans} 時。`,
      steps: [{ say: `每次加 ${g} 小時：`, eq: range(0, n - 1).map((i) => `第${i + 1}次 ${s + g * i} 時`).join('、') }],
      end: `第 ${n} 次是 ${ans} 時。`,
    });
  },
  (rng) => {
    const h = rng.int(8, 11), k = rng.int(3, 6), ans = h12(h + k);
    return Q(rng, {
      text: `時鐘現在是 ${h} 時整。再過 ${k} 小時，時鐘上是幾時？`,
      visual: clockSVG(h),
      ans: `${ans} 時`, wrongs: [`${h + k} 時`, `${h12(ans + 1)} 時`, `${h12(ans + 11)} 時`, `${k} 時`],
      hints: ['時鐘上只有 1 到 12，過了 12 又從 1 開始。', `從 ${h} 時開始，一小時一小時往後數 ${k} 次。`],
      explain: `${range(1, k).map((i) => `${h12(h + i)} 時`).join(' → ')}，是 ${ans} 時。`,
      steps: [{ say: '時針一格一格走：', eq: [h, ...range(1, k).map((i) => h12(h + i))].join(' → ') }],
      end: `是 ${ans} 時。`,
      fig: clockSVG(ans),
    });
  },
  (rng) => {
    const n = rng.int(3, 6), ans = (n * (n + 1)) / 2;
    return Q(rng, {
      text: `冒險灣的大鐘，幾點就敲幾下：1 時敲 1 下，2 時敲 2 下……從 1 時到 ${n} 時（每個整點都敲），一共敲了幾下？`,
      ans, traps: [n, ans - 1, ans + n, 2 * n], unit: ' 下',
      hints: ['把每個整點敲的下數寫出來。', `1 + 2 + … + ${n}。`],
      explain: `${range(1, n).join(' + ')} = ${ans} 下。`,
      steps: [{ say: '每個整點敲的：', eq: range(1, n).map((i) => `${i}時 ${i} 下`).join('、') }, { say: '加起來：', eq: `${range(1, n).join(' + ')} = ${ans}` }],
      end: `一共 ${ans} 下。`,
    });
  },
]);

// ======================= 邏輯推理 =======================
const SHAPE4 = ['●', '▲', '■', '★'];
function sudokuQ(rng, { size, label, what }) {
  const z = sudoku(rng, { size, givens: size === 4 ? rng.int(7, 9) : 4, naked: true });
  const L = (v) => label(v);
  const cells = z.puzzle.map((row, r) => row.map((v, c) => (r === z.ask[0] && c === z.ask[1] ? '？' : v ? L(v) : '')));
  const ans = z.sol[z.ask[0]][z.ask[1]];
  const all = range(1, size).map(L);
  const rule = size === 4 ? `每一橫排、每一直行、每個粗框的 2 × 2 小方塊裡，${what}都剛好各一個` : `每一橫排、每一直行裡，${what}都剛好各一個`;
  const vis = htab(cells, [], size === 4 ? 'sdk' : 'sdk3');
  return Q(rng, {
    text: `${rule}。？ 的地方應該是什麼？`,
    visual: vis,
    ans: String(L(ans)), wrongs: [...all.map(String), '猜不出來'],
    hints: ['看 ？ 那一橫排、那一直行' + (size === 4 ? '和那個小方塊' : '') + '，已經有哪些了？', `已經有 ${z.seen.map(L).join('、')}，還缺哪一個？`],
    explain: `${z.seen.map(L).join('、')} 都出現過了，只剩 ${L(ans)}。`,
    async anim(S) {
      const fig = S.html(vis, 'gfig');
      const [r, c] = z.ask;
      const marks = [];
      for (let k = 0; k < size; k++) { marks.push([r, k]); marks.push([k, c]); }
      if (size === 4) { const br = r - (r % 2), bc = c - (c % 2); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) marks.push([br + i, bc + j]); }
      await S.say('看同一橫排、同一直行' + (size === 4 ? '和同一個小方塊：' : '：'));
      await lightCells(S, fig, marks.filter(([a, b]) => z.puzzle[a][b]), 260);
      await animSteps(S, [{ say: '已經出現：', eq: z.seen.map(L).join('、') }, { say: '只剩：', eq: String(L(ans)) }]);
      const e = fig.querySelector(`td[data-r="${r}"][data-c="${c}"]`);
      e.textContent = L(ans); e.classList.add('on'); sfx('ding');
      await S.say(`？ 是 ${L(ans)}。`);
    },
  });
}
const logSudoku = P('log-sudoku', '邏輯推理', '小數獨', 2, [
  (rng) => sudokuQ(rng, { size: 4, label: (v) => v, what: '1、2、3、4' }),
  (rng) => sudokuQ(rng, { size: 4, label: (v) => SHAPE4[v - 1], what: '●、▲、■、★' }),
  (rng) => sudokuQ(rng, { size: 3, label: (v) => v, what: '1、2、3' }),
]);

const logSeat = P('log-seat', '邏輯推理', '誰坐哪裡', 2, [
  (rng) => orderQ(rng, {
    n: 3, items: NAMES, story: (x) => `${x}坐在一排 3 個位子上（從左邊數）。`,
    before: (a, b) => `${a}坐在${b}的左邊`, next: (a, b) => `${a}坐在${b}的右邊隔壁`, isnt: (a, k) => `${a}不坐${['最左邊', '中間', '最右邊'][k]}`,
    ask: (k) => `誰坐${['最左邊', '中間', '最右邊'][k]}？`, label: (i) => `${['最左邊', '中間', '最右邊'][i]}：`,
  }),
  (rng) => orderQ(rng, {
    n: 3, items: ['球', '書', '積木', '娃娃'], story: (x) => `櫃子有上、中、下三層，${x}各放一層。`,
    before: (a, b) => `${a}放得比${b}高`, next: (a, b) => `${a}放在${b}的下面一層`, isnt: (a, k) => `${a}不在${['上層', '中層', '下層'][k]}`,
    ask: (k) => `${['上層', '中層', '下層'][k]}放的是什麼？`, label: (i) => `${['上層', '中層', '下層'][i]}：`,
  }),
  (rng) => orderQ(rng, {
    n: 4, items: NAMES, story: (x) => `${x}排成一排拍照（從左邊數）。`,
    before: (a, b) => `${a}站在${b}的左邊`, next: (a, b) => `${a}站在${b}的右邊隔壁`, isnt: (a, k) => `${a}不站在左邊數來第 ${k + 1} 個`,
    ask: (k) => `左邊數來第 ${k + 1} 個是誰？`, label: (i) => `左邊第 ${i + 1} 個：`,
  }),
]);

const CHANCE = ['一定', '可能', '不可能'];
function chanceQ(rng, { text, kind, why }) {
  return Q(rng, {
    text,
    ans: kind, wrongs: [...CHANCE, '說不出來'],
    hints: ['想想看：每一次都會這樣嗎？有沒有可能這樣？', why],
    explain: why,
    steps: [{ say: '想一想：', eq: why }, { say: '所以是：', eq: kind }],
    end: `答案是「${kind}」。`,
  });
}
const logMaybe = P('log-maybe', '邏輯推理', '一定、可能、不可能', 1, [
  (rng) => {
    const [x, y] = rng.sample(['紅', '藍', '黃', '綠'], 2), a = rng.int(2, 6), b = rng.int(2, 6);
    const t = rng.int(0, 2);
    const bag = t === 0 ? `${a} 顆${x}球` : `${a} 顆${x}球和 ${b} 顆${y}球`;
    const ask = t === 2 ? rng.pick(['紫', '白']) : x;
    const kind = t === 0 ? '一定' : t === 1 ? '可能' : '不可能';
    const why = t === 0 ? `袋子裡全部都是${x}球，摸出來一定是${x}球。` : t === 1 ? `袋子裡有${x}球也有${y}球，可能摸到${x}球，也可能摸到${y}球。` : `袋子裡沒有${ask}球，不可能摸到${ask}球。`;
    return chanceQ(rng, { text: `袋子裡有 ${bag}。閉著眼睛摸出 1 顆，摸到${ask}球是「一定」、「可能」還是「不可能」？`, kind, why });
  },
  (rng) => {
    const opts = [
      ['擲出的點數比 7 小', '一定', '骰子最大是 6，每一面都比 7 小。'],
      ['擲出 7 點', '不可能', '骰子只有 1 到 6 點，沒有 7 點。'],
      ['擲出雙數', '可能', '2、4、6 是雙數，1、3、5 不是，可能擲到也可能沒有。'],
      ['擲出 0 點', '不可能', '骰子最少是 1 點。'],
      ['擲出比 3 大的點數', '可能', '4、5、6 比 3 大，1、2、3 不是。'],
      ['擲出的點數比 0 大', '一定', '每一面都至少 1 點，都比 0 大。'],
    ];
    const [e, kind, why] = rng.pick(opts);
    return chanceQ(rng, { text: `萊德擲一顆骰子（1 到 6 點）。「${e}」是「一定」、「可能」還是「不可能」？`, kind, why });
  },
  (rng) => {
    const n = rng.int(5, 9), t = rng.int(0, 2);
    const X = t === 0 ? 0 : t === 1 ? rng.int(2, n - 1) : n + rng.int(0, 3);
    const kind = t === 0 ? '一定' : t === 1 ? '可能' : '不可能';
    const why = t === 0 ? `卡片是 1 到 ${n}，每一張都比 ${X} 大。` : t === 1 ? `有的卡片比 ${X} 大，有的沒有。` : `最大的卡片是 ${n}，沒有比 ${X} 大的。`;
    return chanceQ(rng, { text: `天天有 1 到 ${n} 號的數字卡各一張，蓋起來抽 1 張。抽到的數比 ${X} 大，是「一定」、「可能」還是「不可能」？`, kind, why });
  },
]);

function boxQ(rng, n, mode) {
  for (let t = 0; t < 400; t++) {
    const st = range(0, n - 1).map((i) => {
      const k = rng.int(0, 3), j = rng.pick(range(0, n - 1).filter((x) => x !== i));
      return [[`糖果在這個盒子裡`, (c) => c === i], [`糖果不在這個盒子裡`, (c) => c !== i], [`糖果在 ${j + 1} 號盒`, (c) => c === j], [`糖果不在 ${j + 1} 號盒`, (c) => c !== j]][k];
    });
    const u = uniqueTruth(n, range(0, n - 1), st.map((s) => s[1]), mode);
    if (!u) continue;
    const c = u.c, rule = mode === 'oneTrue' ? '只有一個盒子上寫的是真話' : '只有一個盒子上寫的是假話';
    const cnt = (x) => u.truth(x).filter(Boolean).length;
    const other = rng.pick(range(0, n - 1).filter((x) => x !== c));
    return Q(rng, {
      text: `古威市長把糖果藏在 ${n} 個盒子的其中一個。${st.map((s, i) => `${i + 1} 號盒上寫：「${s[0]}」。`).join('')}${rule}。糖果在幾號盒？`,
      ans: `${c + 1} 號盒`, wrongs: range(1, n).map((i) => `${i} 號盒`).concat(['猜不出來']),
      hints: ['一個一個假設：如果糖果在 1 號盒，每個盒子上的話是真的還是假的？', `試試看假設在 ${other + 1} 號盒：會有 ${cnt(other)} 句真話。`],
      explain: `只有假設糖果在 ${c + 1} 號盒時，才${rule}。`,
      steps: [
        { say: `題目說${rule}，一個一個假設：`, eq: st.map((s, i) => `${i + 1} 號：${s[0]}`).join('<br>') },
        ...range(0, n - 1).map((x) => ({ say: '', eq: `在 ${x + 1} 號盒：真話 ${cnt(x)} 句 ${(mode === 'oneTrue' ? cnt(x) === 1 : cnt(x) === n - 1) ? '✓' : '✗'}` })),
      ],
      end: `糖果在 ${c + 1} 號盒。`,
    });
  }
  throw new Error('box');
}
const logBox = P('log-box', '邏輯推理', '真話假話', 3, [
  (rng) => boxQ(rng, 3, 'oneTrue'),
  (rng) => boxQ(rng, 3, 'oneFalse'),
  (rng) => boxQ(rng, 4, 'oneTrue'),
]);

// ======================= 圖形與空間 =======================
const rectsOf = (r, c, h, w) => { const o = []; for (let i = 0; i + h <= r; i++) for (let j = 0; j + w <= c; j++) o.push([i, j, h, w]); return o; };
async function hlRects(S, fig, groups, u, wait) {
  let cnt = 0;
  for (const [title, list] of groups) {
    await S.say(title);
    for (const [i, j, h, w] of list) {
      clearHL(fig);
      addHL(fig, `<rect x="${10 + j * u + 4}" y="${10 + i * u + 4}" width="${w * u - 8}" height="${h * u - 8}" fill="${HL[cnt % HL.length]}" fill-opacity=".45" stroke="${HL[cnt % HL.length]}" stroke-width="5"/>`);
      cnt++;
      S.cap.textContent = `第 ${cnt} 個`;
      sfx('tick', cnt);
      await S.wait(wait);
    }
  }
  clearHL(fig);
}
function rectQ(rng, r, c, { squares = true, story }) {
  const u = 48, shapes = [];
  for (let h = 1; h <= r; h++) for (let w = 1; w <= c; w++) if (squares || h !== w) shapes.push([h, w]);
  const groups = shapes.map(([h, w]) => [`${h} 排 ${w} 格的：`, rectsOf(r, c, h, w)]).filter((g) => g[1].length);
  const ans = sum(groups.map((g) => g[1].length));
  return Q(rng, {
    text: story,
    visual: gridSq(r, c, { u }),
    ans, traps: [r * c, ans + 1, ans - 1, ans + r * c], unit: ' 個',
    hints: ['依形狀分開數，一種一種數，才不會漏掉。', `${groups[0][0].replace('：', '')}有 ${groups[0][1].length} 個。`],
    explain: `${groups.map((g) => `${g[0].replace('的：', '')} ${g[1].length} 個`).join('、')}，一共 ${ans} 個。`,
    async anim(S) { const fig = S.html(gridSq(r, c, { u }), 'gfig'); await hlRects(S, fig, groups, u, 380); await S.say(`一共 ${ans} 個。`); },
  });
}
const geoRect = P('geo-rect1', '圖形與空間', '數長方形', 3, [
  (rng) => { const [r, c] = rng.pick([[2, 2], [1, 4], [1, 5]]); return rectQ(rng, r, c, { story: `萊德的窗戶有 ${r} 排、每排 ${c} 格。窗戶上一共可以找到幾個長方形？（正方形也算是長方形，大的小的都要算）` }); },
  (rng) => { const [r, c] = rng.pick([[2, 3], [3, 2]]); return rectQ(rng, r, c, { story: `毛毛的巧克力有 ${r} 排、每排 ${c} 格。沿著格線，一共可以找到幾個長方形？（正方形也算，大的小的都要算）` }); },
  (rng) => { const [r, c] = rng.pick([[2, 2], [2, 3], [1, 5]]); return rectQ(rng, r, c, { squares: false, story: `小礫的地墊有 ${r} 排、每排 ${c} 格。一共可以找到幾個「不是正方形」的長方形？` }); },
]);

const ITEMS = ['🦴', '⭐', '🍎', '🎾', '🚒', '🐚', '🎁', '🌼'];
const DIRS = { 上: [-1, 0], 下: [1, 0], 左: [0, -1], 右: [0, 1] };
function walkBoard(rng, n) {
  const B = Array.from({ length: n }, () => Array(n).fill(''));
  const start = [rng.int(1, n - 2), rng.int(1, n - 2)];
  B[start[0]][start[1]] = '🐶';
  const its = rng.sample(ITEMS, 5);
  const spots = rng.sample(range(0, n * n - 1).filter((p) => p !== start[0] * n + start[1]), 5);
  spots.forEach((p, i) => { B[Math.floor(p / n)][p % n] = its[i]; });
  return { B, start, its, spots };
}
const geoWalk = P('geo-walk', '圖形與空間', '上下左右走格子', 2, [
  (rng) => {
    for (;;) {
      const n = 5, w = walkBoard(rng, n);
      let [r, c] = w.start;
      const moves = [];
      for (let k = 0; k < 3; k++) {
        const d = rng.pick(Object.keys(DIRS)), s = rng.int(1, 3);
        const nr = r + DIRS[d][0] * s, nc = c + DIRS[d][1] * s;
        if (nr < 0 || nc < 0 || nr >= n || nc >= n) { k--; continue; }
        moves.push([d, s, nr, nc]); r = nr; c = nc;
      }
      const v = w.B[r][c];
      if (!v || v === '🐶') continue;
      const wr = w.its.filter((x) => x !== v);
      return Q(rng, {
        text: `🐶 從自己的位置出發，${moves.map(([d, s]) => `往${d}走 ${s} 格`).join('，再')}。最後停在哪一個東西上？`,
        visual: htab(w.B),
        ans: v, wrongs: wr,
        hints: ['用手指頭在格子上一步一步走。', `第一步：往${moves[0][0]}走 ${moves[0][1]} 格。`],
        explain: `照著走，最後停在 ${v}。`,
        async anim(S) {
          const fig = S.html(htab(w.B), 'gfig');
          let [pr, pc] = w.start;
          for (const [d, s] of moves) {
            await S.say(`往${d}走 ${s} 格：`);
            for (let i = 0; i < s; i++) { pr += DIRS[d][0]; pc += DIRS[d][1]; await lightCells(S, fig, [[pr, pc]], 380); }
          }
          await S.say(`停在 ${v}。`);
        },
      });
    }
  },
  (rng) => {
    const n = 5, w = walkBoard(rng, n), i = rng.int(0, 4), t = [Math.floor(w.spots[i] / n), w.spots[i] % n];
    const dr = t[0] - w.start[0], dc = t[1] - w.start[1], ans = Math.abs(dr) + Math.abs(dc);
    if (ans < 2) return geoWalk.variants[1](rng);
    const parts = [dr && `往${dr > 0 ? '下' : '上'} ${Math.abs(dr)} 格`, dc && `往${dc > 0 ? '右' : '左'} ${Math.abs(dc)} 格`].filter(Boolean);
    return Q(rng, {
      text: `🐶 要去拿 ${w.its[i]}，只能上下左右走，不能斜著走。最少要走幾格？`,
      visual: htab(w.B),
      ans, traps: [ans + 1, ans + 2, ans - 1, Math.max(Math.abs(dr), Math.abs(dc))], unit: ' 格',
      hints: ['先算上下要走幾格，再算左右要走幾格。', parts.join('，') + '。'],
      explain: `${parts.join('、')}，一共 ${ans} 格。`,
      steps: [{ say: '分開算：', eq: parts.join('，') }, { say: '加起來：', eq: `${Math.abs(dr)} + ${Math.abs(dc)} = ${ans}` }],
      fig: htab(w.B, [w.start, t]),
      end: `最少 ${ans} 格。`,
    });
  },
  (rng) => {
    const n = 5, w = walkBoard(rng, n), i = rng.int(0, 4), t = [Math.floor(w.spots[i] / n), w.spots[i] % n];
    const dr = t[0] - w.start[0], dc = t[1] - w.start[1];
    if (!dr || !dc) return geoWalk.variants[2](rng);
    const V = (x) => `往${x > 0 ? '下' : '上'} ${Math.abs(x)} 格`, H = (x) => `往${x > 0 ? '右' : '左'} ${Math.abs(x)} 格`;
    const right = `${V(dr)}，${H(dc)}`;
    return Q(rng, {
      text: `🐶 要去拿 ${w.its[i]}。下面哪一種走法可以走到？`,
      visual: htab(w.B),
      ans: right, wrongs: [`${V(-dr)}，${H(dc)}`, `${V(dr)}，${H(-dc)}`, `${V(-dr)}，${H(-dc)}`, `${V(dc)}，${H(dr)}`],
      hints: [`${w.its[i]} 在 🐶 的上面還是下面？左邊還是右邊？`, `上下差 ${Math.abs(dr)} 格，左右差 ${Math.abs(dc)} 格。`],
      explain: `${w.its[i]} 在 🐶 的${dr > 0 ? '下' : '上'}面 ${Math.abs(dr)} 格、${dc > 0 ? '右' : '左'}邊 ${Math.abs(dc)} 格，所以是「${right}」。`,
      steps: [{ say: '上下：', eq: V(dr) }, { say: '左右：', eq: H(dc) }],
      fig: htab(w.B, [w.start, t]),
      end: right,
    });
  },
]);

const HALF = [['半個愛心', '❤️ 愛心'], ['半個圓', '⚪ 圓形'], ['半個星星', '⭐ 星星'], ['半棵聖誕樹', '🎄 聖誕樹'], ['半個蝴蝶', '🦋 蝴蝶']];
const SYM = ['A', 'H', 'M', 'O', 'T', 'U', 'V', 'W', 'X', 'Y'], NSYM = ['F', 'G', 'J', 'L', 'N', 'P', 'R', 'S', 'Z'];
const geoFold = P('geo-fold1', '圖形與空間', '對折剪紙', 1, [
  (rng) => {
    const [h, full] = rng.pick(HALF);
    return Q(rng, {
      text: `天天把紙對折，沿著折線剪下${h}的形狀，再把紙打開。打開以後是什麼形狀？`,
      ans: full, wrongs: HALF.map((x) => x[1]),
      hints: ['對折剪下來的，打開後左右兩邊會一模一樣。', `${h}，左右合起來就是完整的形狀。`],
      explain: `對折剪的形狀，打開後左右對稱，${h}變成完整的${full.split(' ')[1]}。`,
      steps: [{ say: '對折剪下：', eq: h }, { say: '打開，左右一樣：', eq: full }],
      end: `是${full.split(' ')[1]}。`,
    });
  },
  (rng) => {
    const ans = rng.pick(SYM), w = rng.sample(NSYM, 3);
    return Q(rng, {
      text: `哪一個英文字母，沿著中間直直對折，左右兩邊會完全疊在一起？`,
      visual: `<div class="big-num">${rng.shuffle([ans, ...w]).join('　')}</div>`,
      ans, wrongs: w,
      hints: ['在字母中間畫一條直線，看看左右兩邊是不是一樣。', `${w[0]} 的左邊和右邊不一樣。`],
      explain: `${ans} 的左右兩邊一模一樣，是左右對稱的。`,
      steps: [{ say: '中間畫一條直線，左右一樣的是：', eq: ans }],
      end: `答案是 ${ans}。`,
    });
  },
  (rng) => {
    const ans = rng.pick(NSYM), w = rng.sample(SYM, 3);
    return Q(rng, {
      text: `下面哪一個英文字母，「不是」左右對稱的？（沿著中間直直對折，左右兩邊不會疊在一起）`,
      visual: `<div class="big-num">${rng.shuffle([ans, ...w]).join('　')}</div>`,
      ans, wrongs: w,
      hints: ['一個一個在中間畫直線，看看左右兩邊。', `${w.join('、')} 的左右都一樣。`],
      explain: `${w.join('、')} 都是左右對稱，只有 ${ans} 不是。`,
      steps: [{ say: '左右對稱的：', eq: w.join('、') }, { say: '不是的：', eq: ans }],
      end: `答案是 ${ans}。`,
    });
  },
]);

const geoTile = P('geo-tile', '圖形與空間', '拼圖要幾塊', 2, [
  (rng) => {
    const n = rng.int(2, 4), ans = n * n;
    return Q(rng, {
      text: `小礫用邊長 1 公分的小正方形，拼出一個邊長 ${n} 公分的大正方形。要用幾塊小正方形？`,
      visual: gridSq(1, 1, { u: 30 }),
      ans, traps: [4 * n, 2 * n, ans + n, ans - 1], unit: ' 塊',
      hints: [`大正方形每一邊可以排 ${n} 塊。`, `有 ${n} 排，每排 ${n} 塊。`],
      explain: `${Array(n).fill(n).join(' + ')} = ${ans} 塊。`,
      fig: gridSq(n, n, { u: 40 }),
      steps: [{ say: `${n} 排，每排 ${n} 塊：`, eq: `${Array(n).fill(n).join(' + ')} = ${ans}` }],
      end: `要 ${ans} 塊。`,
    });
  },
  (rng) => {
    const [a, b] = rng.pick([[2, 3], [2, 4], [2, 5], [4, 3], [2, 6]]), ans = (a * b) / 2;
    return Q(rng, {
      text: `毛毛要用「兩格連在一起」的長方形磁磚，把 ${a} 排、每排 ${b} 格的地板剛好鋪滿（不重疊、不切開）。要用幾塊磁磚？`,
      visual: gridSq(a, b, { u: 34 }),
      ans, traps: [a * b, ans + 1, ans - 1, a + b], unit: ' 塊',
      hints: [`地板一共有幾格？`, `一共 ${a * b} 格，每塊磁磚蓋 2 格。`],
      explain: `${a * b} 格，2 格一塊：${ans} 塊（${Array(ans).fill(2).join(' + ')} = ${a * b}）。`,
      fig: gridSq(a, b, { u: 34 }),
      steps: [{ say: '數一數格子：', eq: `${Array(a).fill(b).join(' + ')} = ${a * b}` }, { say: '2 格 2 格數：', eq: `${Array(ans).fill(2).join(' + ')} = ${a * b}，${ans} 塊` }],
      end: `要 ${ans} 塊。`,
    });
  },
  (rng) => {
    const n = rng.int(3, 4), k = rng.int(2, n * n - 3), fill = rng.sample(range(0, n * n - 1), k);
    const cells = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (fill.includes(r * n + c) ? '🧩' : '')));
    const ans = n * n - k;
    return Q(rng, {
      text: `灰灰在拼一個 ${n} × ${n} 的正方形拼圖，已經放好的是 🧩。還要再放幾塊才會拼滿？`,
      visual: htab(cells),
      ans, traps: [k, n * n, ans + 1, ans - 1], unit: ' 塊',
      hints: [`拼滿一共要幾塊？${n} 排，每排 ${n} 塊。`, `一共 ${n * n} 塊，已經放了 ${k} 塊。`],
      explain: `${n * n} − ${k} = ${ans} 塊。`,
      async anim(S) {
        const fig = S.html(htab(cells), 'gfig');
        await S.say('把空格一格一格數：');
        let c = 0;
        const empt = []; cells.forEach((row, r) => row.forEach((v, j) => { if (!v) empt.push([r, j, ++c]); }));
        await lightCells(S, fig, empt, 350);
        await animSteps(S, [{ say: '也可以用算的：', eq: `${n * n} − ${k} = ${ans}` }], `還要 ${ans} 塊。`);
      },
    });
  },
]);

// ======================= 有系統的數 =======================
const cntLine = P('cnt-line', '有系統的數', '排隊有幾種排法', 2, [
  (rng) => {
    const w = rng.sample(NAMES, 3), L = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    return Q(rng, {
      text: `${w.join('、')}三個排成一排拍照。換來換去，一共有幾種不同的排法？`,
      ans: 6, traps: [3, 9, 4, 8], unit: ' 種',
      hints: [`先決定最左邊是誰：可以是${w.join('、')}。`, '最左邊決定以後，剩下兩個可以換位置，有 2 種。'],
      explain: '最左邊有 3 種選法，每一種剩下兩個再排 2 種：2 + 2 + 2 = 6 種。',
      steps: L.map((p, i) => ({ say: i ? '' : '有順序地列出來：', eq: `${i + 1}. ${p.map((x) => w[x]).join('、')}` })),
      end: '一共 6 種。',
    });
  },
  (rng) => {
    const w = rng.sample(NAMES, 3), mid = rng.chance(0.5), X = w[0];
    const rest = w.slice(1);
    return Q(rng, {
      text: `${w.join('、')}三個排成一排，${X}一定要站在${mid ? '中間' : '最左邊'}。一共有幾種排法？`,
      ans: 2, traps: [6, 3, 1, 4], unit: ' 種',
      hints: [`${X}的位置已經固定了，只要排另外兩個。`, `${rest[0]}和${rest[1]}可以換位置。`],
      explain: `${X}不動，${rest[0]}和${rest[1]}可以換，一共 2 種。`,
      steps: [
        { say: '1.', eq: mid ? `${rest[0]}、${X}、${rest[1]}` : `${X}、${rest[0]}、${rest[1]}` },
        { say: '2.', eq: mid ? `${rest[1]}、${X}、${rest[0]}` : `${X}、${rest[1]}、${rest[0]}` },
      ],
      end: '一共 2 種。',
    });
  },
  (rng) => {
    const w = rng.sample(NAMES, 4), pairs = [];
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) pairs.push(`${w[i]}和${w[j]}`);
    return Q(rng, {
      text: `${w.join('、')}四個裡面，要選 2 個去參加比賽。一共有幾種選法？`,
      ans: 6, traps: [4, 8, 12, 5], unit: ' 種',
      hints: [`先看${w[0]}，可以和誰一組？`, `${w[0]}有 3 種，${w[1]}還有 2 種新的，${w[2]}還有 1 種。`],
      explain: `3 + 2 + 1 = 6 種：${pairs.join('、')}。`,
      steps: pairs.map((p, i) => ({ say: i ? '' : '有順序地列出來：', eq: `${i + 1}. ${p}` })),
      end: '一共 6 種。',
    });
  },
]);

const cntSplit = P('cnt-split', '有系統的數', '分糖果', 2, [
  (rng) => {
    const n = rng.int(5, 10), ans = n - 1, [a, b] = rng.sample(NAMES, 2);
    return Q(rng, {
      text: `${n} 顆糖果要全部分給${a}和${b}，每個人至少要分到 1 顆。一共有幾種分法？（${a} 1 顆、${b} ${n - 1} 顆，和倒過來，算不同的分法）`,
      ans, traps: [n, n + 1, Math.floor(n / 2), n - 2], unit: ' 種',
      hints: [`${a}可以分到 1 顆、2 顆……最多幾顆？`, `${a}最多 ${n - 1} 顆（要留 1 顆給${b}）。`],
      explain: `${a}可以分 1～${n - 1} 顆，一共 ${ans} 種。`,
      steps: range(1, n - 1).map((k, i) => ({ say: i ? '' : `依${a}分到的顆數列：`, eq: `${a} ${k}、${b} ${n - k}` })).slice(0, 9),
      end: `一共 ${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(4, 9), ans = n + 1;
    return Q(rng, {
      text: `${n} 顆彈珠要全部放進紅盒和藍盒，盒子可以是空的。一共有幾種放法？`,
      ans, traps: [n, n - 1, n + 2, Math.floor(n / 2)], unit: ' 種',
      hints: ['紅盒可以放 0 顆、1 顆……最多幾顆？', `紅盒可以放 0 到 ${n} 顆，別忘了 0。`],
      explain: `紅盒放 0、1、2……${n} 顆，一共 ${ans} 種。`,
      steps: range(0, n).map((k, i) => ({ say: i ? '' : '依紅盒的顆數列：', eq: `紅 ${k}、藍 ${n - k}` })),
      end: `一共 ${ans} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(5, 12), ans = Math.floor((n - 1) / 2);
    const list = range(1, n).filter((x) => x > n - x && n - x >= 1);
    return Q(rng, {
      text: `${n} 片餅乾分給哥哥和弟弟，全部分完，兩個人都至少 1 片，而且哥哥要比弟弟多。一共有幾種分法？`,
      ans, traps: [n - 1, ans + 1, ans - 1 || ans + 2, Math.ceil(n / 2)], unit: ' 種',
      hints: ['弟弟可以分 1 片、2 片……但是要比哥哥少。', `弟弟分到的要比 ${n} 的一半少。`],
      explain: `${list.map((x) => `哥哥 ${x}、弟弟 ${n - x}`).join('；')}，一共 ${ans} 種。`,
      steps: list.map((x, i) => ({ say: i ? '' : '一種一種列：', eq: `哥哥 ${x}、弟弟 ${n - x}` })),
      end: `一共 ${ans} 種。`,
    });
  },
]);

const DIE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const cntDice = P('cnt-dice', '有系統的數', '兩顆骰子', 2, [
  (rng) => {
    const s = rng.int(3, 11), list = [];
    for (let a = 1; a <= 6; a++) if (s - a >= 1 && s - a <= 6) list.push([a, s - a]);
    return Q(rng, {
      text: `萊德擲一顆紅骰子和一顆藍骰子，兩顆點數加起來是 ${s}。紅、藍骰子的點數一共有幾種可能？（紅 1 藍 2 和紅 2 藍 1 算不同）`,
      ans: list.length, traps: [list.length + 1, list.length - 1 || list.length + 2, Math.ceil(list.length / 2), 6], unit: ' 種',
      hints: ['紅骰子是 1 點時，藍骰子要幾點？紅骰子是 2 點時呢？', '骰子最多只有 6 點，太大的不行。'],
      explain: `${list.map(([a, b]) => `紅${a}藍${b}`).join('、')}，一共 ${list.length} 種。`,
      steps: list.map(([a, b], i) => ({ say: i ? '' : '依紅骰子的點數列：', eq: `紅 ${DIE[a]} ${a} + 藍 ${DIE[b]} ${b} = ${s}` })),
      end: `一共 ${list.length} 種。`,
    });
  },
  (rng) => {
    const s = rng.int(4, 10), list = [];
    for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) if (a + b === s) list.push([a, b]);
    return Q(rng, {
      text: `天天擲兩顆一樣的骰子，點數加起來是 ${s}。兩顆骰子的點數有幾種可能？（1 和 3、3 和 1 算同一種）`,
      ans: list.length, traps: [list.length + 1, list.length * 2, list.length - 1 || 5, s - 1], unit: ' 種',
      hints: ['讓第一顆比較小（或一樣），從 1 開始列。', '例如：1 和 ' + (s - 1) + '、2 和 ' + (s - 2) + '……'],
      explain: `${list.map(([a, b]) => `${a} 和 ${b}`).join('、')}，一共 ${list.length} 種。`,
      steps: list.map(([a, b], i) => ({ say: i ? '' : '小的放前面，一種一種列：', eq: `${DIE[a]} ${a} + ${DIE[b]} ${b} = ${s}` })),
      end: `一共 ${list.length} 種。`,
    });
  },
  (rng) => {
    const d = rng.int(1, 4), list = [];
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (Math.abs(a - b) === d) list.push([a, b]);
    return Q(rng, {
      text: `毛毛擲一顆紅骰子和一顆藍骰子，兩顆的點數相差 ${d}。紅、藍骰子的點數一共有幾種可能？（紅 1 藍 ${1 + d} 和紅 ${1 + d} 藍 1 算不同）`,
      ans: list.length, traps: [list.length / 2, list.length + 1, list.length - 1, 6], unit: ' 種',
      hints: ['先找「紅比藍大」的，再找「藍比紅大」的。', `紅比藍大 ${d}：紅 ${1 + d} 藍 1、紅 ${2 + d} 藍 2……`],
      explain: `紅比藍大的 ${list.length / 2} 種，藍比紅大的也 ${list.length / 2} 種，一共 ${list.length} 種。`,
      steps: [
        { say: '紅比藍大：', eq: list.filter(([a, b]) => a > b).map(([a, b]) => `紅${a}藍${b}`).join('、') },
        { say: '藍比紅大：', eq: list.filter(([a, b]) => a < b).map(([a, b]) => `紅${a}藍${b}`).join('、') },
      ],
      end: `一共 ${list.length} 種。`,
    });
  },
]);

const cntMake = P('cnt-make', '有系統的數', '湊湊看', 3, [
  (rng) => {
    let s, list;
    do { s = rng.int(8, 16); list = range(0, Math.floor(s / 3)).filter((b) => (s - 3 * b) % 2 === 0).map((b) => [(s - 3 * b) / 2, b]); } while (list.length < 2);
    return Q(rng, {
      text: `阿奇玩投籃，投進近的得 2 分，投進遠的得 3 分。他一共得了 ${s} 分，2 分球和 3 分球可能各投進幾球？一共有幾種可能？`,
      ans: list.length, traps: [list.length + 1, list.length - 1 || list.length + 2, Math.floor(s / 2), Math.floor(s / 3)], unit: ' 種',
      hints: ['3 分球從 0 球開始試：剩下的分數能不能用 2 分球剛好湊到？', '剩下的分數要是雙數才行。'],
      explain: `${list.map(([a, b]) => `2 分 ${a} 球、3 分 ${b} 球`).join('；')}，一共 ${list.length} 種。`,
      steps: range(0, Math.floor(s / 3)).map((b, i) => ({ say: i ? '' : '3 分球一球一球試：', eq: `3 分 ${b} 球，剩 ${s - 3 * b} 分：${(s - 3 * b) % 2 ? '不行 ✗' : `2 分 ${(s - 3 * b) / 2} 球 ✓`}` })),
      end: `一共 ${list.length} 種。`,
    });
  },
  (rng) => {
    const s = rng.int(7, 12), list = [];
    for (let a = 1; a <= 9; a++) for (let b = a + 1; b <= 9; b++) for (let c = b + 1; c <= 9; c++) if (a + b + c === s) list.push([a, b, c]);
    return Q(rng, {
      text: `從 1 到 9 的數字卡裡拿 3 張不一樣的，加起來剛好是 ${s}。有幾種拿法？（拿到的卡一樣就算同一種，不管順序）`,
      ans: list.length, traps: [list.length + 1, list.length - 1 || list.length + 2, list.length + 2, 3], unit: ' 種',
      hints: ['讓三張從小排到大，最小的那張先從 1 開始。', `最小是 1 時，另外兩張加起來是 ${s - 1}。`],
      explain: `${list.map((x) => x.join(' + ')).join('、')}，一共 ${list.length} 種。`,
      steps: list.map((x, i) => ({ say: i ? '' : '從小排到大，一種一種列：', eq: `${x.join(' + ')} = ${s}` })),
      end: `一共 ${list.length} 種。`,
    });
  },
  (rng) => {
    const n = rng.int(6, 10), list = [];
    for (let a = 1; a <= n; a++) for (let b = a; b <= n; b++) { const c = n - a - b; if (c >= b) list.push([a, b, c]); }
    return Q(rng, {
      text: `${n} 顆蘋果放進 3 個一樣的盤子，每個盤子至少放 1 顆，全部放完。有幾種不同的放法？（只看每盤幾顆，不管是哪一個盤子）`,
      ans: list.length, traps: [list.length + 1, list.length - 1, list.length + 2, n - 2], unit: ' 種',
      hints: ['讓三盤從少排到多，第一盤先放 1 顆。', `第一盤 1 顆時，另外兩盤加起來是 ${n - 1}，第二盤不能比第一盤少。`],
      explain: `${list.map((x) => x.join('、')).join('；')}，一共 ${list.length} 種。`,
      steps: list.map((x, i) => ({ say: i ? '' : '從少排到多，一種一種列：', eq: `${x.join(' + ')} = ${n}` })),
      end: `一共 ${list.length} 種。`,
    });
  },
]);

// ======================= 巧算與倒推 =======================
const smartEven = P('smart-even', '巧算與倒推', '移多補少', 2, [
  (rng) => {
    const y = rng.int(2, 10), g = rng.int(1, 5), x = y + 2 * g, [p, q] = rng.sample(NAMES, 2);
    return Q(rng, {
      text: `${p}有 ${x} 根骨頭，${q}有 ${y} 根。${p}要給${q}幾根，兩個才會一樣多？`,
      ans: g, traps: [2 * g, x - y + 1, g + 1, Math.floor((x + y) / 2)], unit: ' 根',
      hints: [`${p}比${q}多幾根？`, `多 ${x - y} 根，分一半給${q}。`],
      explain: `多 ${x - y} 根，給一半 ${g} 根：兩個都是 ${y + g} 根。`,
      steps: [{ say: '相差：', eq: `${x} − ${y} = ${x - y}` }, { say: '多的分一半：', eq: `${g} + ${g} = ${x - y}，給 ${g} 根` }, { say: '驗算：', eq: `${x} − ${g} = ${y + g}，${y} + ${g} = ${y + g}` }],
      end: `給 ${g} 根。`,
    });
  },
  (rng) => {
    const m = rng.int(4, 8), d1 = rng.int(1, 3), d2 = rng.int(1, 3);
    const piles = rng.shuffle([m + d1 + d2, m - d1, m - d2]);
    if (Math.min(...piles) < 1) return smartEven.variants[1](rng);
    const ans = d1 + d2;
    return Q(rng, {
      text: `小礫有三堆積木，分別是 ${piles.join('、')} 塊。要搬動一些積木讓三堆一樣多，最少要搬幾塊？`,
      visual: `<div class="eqrows">${piles.map((x) => `<div>${'🧱'.repeat(x)}</div>`).join('')}</div>`,
      ans, traps: [ans + 1, m, Math.max(...piles) - Math.min(...piles), ans * 2], unit: ' 塊',
      hints: [`三堆一共 ${3 * m} 塊，一樣多的話每堆幾塊？`, `每堆 ${m} 塊。多的那一堆要拿走幾塊？`],
      explain: `一共 ${3 * m} 塊，每堆 ${m} 塊，只有 ${m + d1 + d2} 那堆多了 ${ans} 塊，搬 ${ans} 塊就好。`,
      steps: [{ say: '加起來：', eq: `${piles.join(' + ')} = ${3 * m}` }, { say: '每堆一樣多：', eq: `${m} + ${m} + ${m} = ${3 * m}` }, { say: '多的那一堆：', eq: `${m + d1 + d2} − ${m} = ${ans}` }],
      end: `最少搬 ${ans} 塊。`,
    });
  },
  (rng) => {
    const k = rng.int(2, 7), [p, q] = rng.sample(NAMES, 2);
    return Q(rng, {
      text: `${p}給了${q} ${k} 顆糖以後，兩個的糖就一樣多了。原來${p}比${q}多幾顆？`,
      ans: 2 * k, traps: [k, k + 1, 3 * k, 2 * k + 1], unit: ' 顆',
      hints: [`${p}給出 ${k} 顆，自己少了 ${k}，${q}多了 ${k}。`, '一個少、一個多，兩個人的差距變小了兩次。'],
      explain: `${p}少 ${k}、${q}多 ${k}，原來差 ${k} + ${k} = ${2 * k} 顆。`,
      steps: [{ say: `${p}少了：`, eq: `${k}` }, { say: `${q}多了：`, eq: `${k}` }, { say: '原來的差：', eq: `${k} + ${k} = ${2 * k}` }],
      end: `多 ${2 * k} 顆。`,
    });
  },
]);

// 魔術三角形：三個角加三個邊中間，每邊三個數加起來一樣
function triSVG(v) {
  const pts = [[150, 22], [40, 200], [260, 200], [95, 111], [205, 111], [150, 200]];
  let s = '<polygon points="150,22 40,200 260,200" fill="none" stroke="#90a4ae" stroke-width="4"/>';
  pts.forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y}" r="21" fill="${v[i] === '？' ? '#fff3e0' : '#fff'}" stroke="#37474f" stroke-width="3"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="#263238">${v[i] ?? ''}</text>`; });
  return `<svg class="gsvg" viewBox="0 0 300 225" width="250" aria-hidden="true">${s}</svg>`;
}
// 1～6 的魔術三角形：三個角是 1,2,3／4,5,6／1,3,5／2,4,6，每邊加起來 9／12／10／11
const MAGIC_C = [[[1, 2, 3], 9], [[4, 5, 6], 12], [[1, 3, 5], 10], [[2, 4, 6], 11]];
// 回傳 [上, 左, 右, 左邊中間, 右邊中間, 底邊中間]
const magicT = (rng) => { const [cs, S] = rng.pick(MAGIC_C); const [a, b, c] = rng.shuffle([...cs]); return [a, b, c, S - a - b, S - a - c, S - b - c]; };
const smartTri = P('smart-tri', '巧算與倒推', '魔術圖形', 3, [
  (rng) => {
    const S = rng.int(9, 18), a = rng.int(1, Math.min(9, S - 2)), b = rng.int(1, Math.min(9, S - a - 1)), ans = S - a - b;
    if (ans > 9) return smartTri.variants[0](rng);
    const v = [a, null, null, '？', null, null];
    v[1] = b;
    return Q(rng, {
      text: `魔術三角形的每一條邊上，3 個數加起來都是 ${S}。左邊這條邊上，上面是 ${a}、下面是 ${b}，中間的 ？ 是多少？`,
      visual: triSVG(v),
      ans, traps: [S - a, S - b, ans + 1, a + b], max: 30,
      hints: [`${a} + ？ + ${b} = ${S}。`, `先算 ${a} + ${b} = ${a + b}，${S} 還差多少？`],
      explain: `${S} − ${a} − ${b} = ${ans}。`,
      steps: [{ say: '先加兩個角：', eq: `${a} + ${b} = ${a + b}` }, { say: `還差多少到 ${S}：`, eq: `${S} − ${a + b} = ${ans}` }],
      fig: triSVG([a, b, null, ans, null, null]),
      end: `？ 是 ${ans}。`,
    });
  },
  (rng) => {
    const m = magicT(rng), S = m[0] + m[1] + m[3], hide = rng.int(3, 5);
    const v = m.map((x, i) => (i === hide ? '？' : x));
    const side = hide === 3 ? [0, 1] : hide === 4 ? [0, 2] : [1, 2];
    return Q(rng, {
      text: '萊德把 1 到 6 放進三角形的 6 個圈圈裡，每一條邊上 3 個數加起來都一樣。？ 是多少？',
      visual: triSVG(v),
      ans: m[hide], traps: range(1, 6).filter((x) => x !== m[hide]),
      hints: ['先找一條數字都有的邊，算出每條邊加起來是多少。', `每條邊加起來是 ${S}。`],
      explain: `每條邊是 ${S}，？ 那條邊：${S} − ${m[side[0]]} − ${m[side[1]]} = ${m[hide]}。`,
      steps: [
        { say: '完整的那條邊：', eq: `每條邊都是 ${S}` },
        { say: '？ 那條邊：', eq: `${m[side[0]]} + ？ + ${m[side[1]]} = ${S}，？ = ${m[hide]}` },
      ],
      fig: triSVG(m),
      end: `？ 是 ${m[hide]}。`,
    });
  },
  (rng) => {
    const c = rng.int(1, 9), a = rng.int(1, 9), b = rng.int(1, 9), d = rng.int(1, 9), e = a + b - d;
    if (e < 1 || e > 9) return smartTri.variants[2](rng);
    const cells = [[null, a, null], [d, c, '？'], [null, b, null]];
    return Q(rng, {
      text: `十字架上，直的一排 3 個數加起來，和橫的一排 3 個數加起來一樣多（中間的 ${c} 兩排都有算）。？ 是多少？`,
      visual: htab(cells),
      ans: e, traps: [a + b, e + 1, e - 1 || e + 2, a + b + c - d], max: 30,
      hints: ['中間的數兩排都有，可以先不管它。', `上 + 下 = 左 + 右：${a} + ${b} = ${d} + ？`],
      explain: `${a} + ${b} = ${a + b}，${d} + ${e} = ${a + b}，？ = ${e}。`,
      steps: [{ say: '中間都有，先拿掉：', eq: `${a} + ${b} = ${d} + ？` }, { say: '算算看：', eq: `${a + b} − ${d} = ${e}` }],
      fig: htab([[null, a, null], [d, c, e], [null, b, null]], [[1, 2]]),
      end: `？ 是 ${e}。`,
    });
  },
]);

const smartBox = P('smart-box', '巧算與倒推', '□ 裡填數字', 2, [
  (rng) => {
    const x = rng.int(2, 9), a = rng.int(1, 9), s = 2 * x + a;
    return Q(rng, {
      text: `□ + □ + ${a} = ${s}，兩個 □ 是同一個數。□ 是多少？`,
      visual: `<div class="big-num sm">□ + □ + ${a} = ${s}</div>`,
      ans: x, traps: [s - a, x + 1, x - 1, s - a - 1], max: 30,
      hints: [`先把 ${a} 拿掉：□ + □ = ${s} − ${a}。`, `□ + □ = ${s - a}，哪個數加自己是 ${s - a}？`],
      explain: `□ + □ = ${s - a}，${x} + ${x} = ${s - a}，□ = ${x}。`,
      steps: [{ say: `拿掉 ${a}：`, eq: `□ + □ = ${s} − ${a} = ${s - a}` }, { say: '兩個一樣的數：', eq: `${x} + ${x} = ${s - a}` }],
      end: `□ 是 ${x}。`,
    });
  },
  (rng) => {
    const x = rng.int(2, 9), s = 3 * x;
    return Q(rng, {
      text: `□ + □ + □ = ${s}，三個 □ 是同一個數。□ 是多少？`,
      visual: `<div class="big-num sm">□ + □ + □ = ${s}</div>`,
      ans: x, traps: [x + 1, x - 1, s - 2, Math.floor(s / 2)], max: 30,
      hints: ['試試看：□ 是 2 時，2 + 2 + 2 是多少？', `一個一個試，找三個一樣加起來是 ${s} 的數。`],
      explain: `${x} + ${x} + ${x} = ${s}，□ = ${x}。`,
      steps: range(Math.max(1, x - 2), x).map((k) => ({ say: k === Math.max(1, x - 2) ? '一個一個試：' : '', eq: `${k} + ${k} + ${k} = ${3 * k} ${k === x ? '✓' : '✗'}` })),
      end: `□ 是 ${x}。`,
    });
  },
  (rng) => {
    const t = rng.int(1, 4), o = rng.int(1, 8), x = rng.int(1, 9 - o), y = rng.int(1, 5 - t), A = 10 * t + o, B = 10 * y + x, C = A + B;
    const tens = Math.floor(C / 10), ones = C % 10;
    return Q(rng, {
      text: `□ 裡藏了數字：${t}□ + ${y}${x} = ${tens}${ones}。□ 是多少？`,
      visual: `<div class="big-num sm">${t}□ + ${y}${x} = ${C}</div>`,
      ans: o, traps: [ones, x, o + 1, o - 1 || o + 2],
      hints: ['先看個位：□ + ' + x + ' 的個位是 ' + ones + '。', `□ + ${x} = ${ones}，□ 是多少？`],
      explain: `個位：${o} + ${x} = ${ones}，□ = ${o}。驗算：${A} + ${B} = ${C}。`,
      steps: [{ say: '只看個位：', eq: `□ + ${x} = ${ones}` }, { say: '所以：', eq: `□ = ${o}` }, { say: '驗算：', eq: `${A} + ${B} = ${C}` }],
      end: `□ 是 ${o}。`,
    });
  },
]);

const smartChain = P('smart-chain', '巧算與倒推', '連加巧算', 2, [
  (rng) => {
    const k = rng.int(3, 6), ans = 9 * k;
    return Q(rng, {
      text: `${Array(k).fill(9).join(' + ')} = ？用最快的方法算。`,
      visual: `<div class="big-num sm">${Array(k).fill(9).join(' + ')}</div>`,
      ans, traps: [10 * k, ans + 1, ans - 1, 10 * k - 2], max: 99,
      hints: ['9 很接近 10。', `每個 9 都比 10 少 1，${k} 個就少 ${k}。`],
      explain: `${k} 個 10 是 ${10 * k}，少 ${k}：${10 * k} − ${k} = ${ans}。`,
      steps: [{ say: '先當成 10：', eq: `${Array(k).fill(10).join(' + ')} = ${10 * k}` }, { say: `每個多算 1，一共多 ${k}：`, eq: `${10 * k} − ${k} = ${ans}` }],
      end: `答案是 ${ans}。`,
    });
  },
  (rng) => {
    const a = rng.int(1, 9), b = rng.pick(range(1, 9).filter((x) => x !== a && x !== 10 - a && x !== 5)), list = rng.shuffle([a, b, 10 - a, 10 - b]);
    return Q(rng, {
      text: `${list.join(' + ')} = ？用最快的方法算。`,
      visual: `<div class="big-num sm">${list.join(' + ')}</div>`,
      ans: 20, traps: [19, 21, 18, 22],
      hints: ['找找看：哪兩個數加起來剛好是 10？', `${a} 和 ${10 - a} 是一對好朋友。`],
      explain: `${a} + ${10 - a} = 10，${b} + ${10 - b} = 10，10 + 10 = 20。`,
      steps: [{ say: '湊十：', eq: `${a} + ${10 - a} = 10` }, { say: '再湊十：', eq: `${b} + ${10 - b} = 10` }, { say: '加起來：', eq: '10 + 10 = 20' }],
      end: '答案是 20。',
    });
  },
  (rng) => {
    const a = rng.int(11, 70), k = rng.pick([9, 8]), ans = a + k;
    return Q(rng, {
      text: `${a} + ${k} = ？用「先加 10 再減」的方法算算看。`,
      visual: `<div class="big-num sm">${a} + ${k}</div>`,
      ans, traps: [a + 10, ans + 1, ans - 1, ans - 10], max: 99,
      hints: [`${k} 比 10 少 ${10 - k}。`, `先算 ${a} + 10 = ${a + 10}，再減 ${10 - k}。`],
      explain: `${a} + 10 = ${a + 10}，${a + 10} − ${10 - k} = ${ans}。`,
      steps: [{ say: '先加 10：', eq: `${a} + 10 = ${a + 10}` }, { say: `多加了 ${10 - k}，減回來：`, eq: `${a + 10} − ${10 - k} = ${ans}` }],
      end: `答案是 ${ans}。`,
    });
  },
]);

void shp; void sum;
export default [
  patGrowRep, patArrow, patCell, patClock,
  logSudoku, logSeat, logMaybe, logBox,
  geoRect, geoWalk, geoFold, geoTile,
  cntLine, cntSplit, cntDice, cntMake,
  smartEven, smartTri, smartBox, smartChain,
];
