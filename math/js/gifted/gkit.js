// 資優題共用工具：出題格式、表格、數獨、排順序和說真話假話的推理引擎
import { numChoices, nm, PUPS } from '../core.js';
import { animSteps } from '../shared2.js';
import { textChoices, fracChoices, decChoices, fvl, fvh, gcd, lcm, fmt } from '../shared5.js';
export { fvl, fvh, gcd, lcm, fmt };
import { sfx } from '../audio.js';

export const sum = (a) => a.reduce((x, y) => x + y, 0);
export const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const NAMES = ['ryder', ...PUPS].map(nm);
export const nums = (rng, ans, traps, unit = '', max = 9999) => numChoices(rng, ans, traps, { min: 0, max, unit });
export const gi = (k, n) => Array.from({ length: n }, () => `<span class="gi">${k}</span>`).join('');
export { sfx, animSteps };

export async function showThen(S, html, steps, end) {
  S.html(html, 'gfig');
  await S.wait(500);
  await animSteps(S, steps, end);
}
// 一般題目：數字答案（ans 是數字）或文字答案（ans 是字串，配 wrongs）
export function Q(rng, o) {
  const base = o.frac ? fracChoices(rng, o.frac, o.wrongs || [])
    : o.dec !== undefined ? decChoices(rng, o.dec, o.traps || [], o.unit ?? '')
    : typeof o.ans === 'number'
    ? { choices: nums(rng, o.ans, o.traps, o.unit ?? '', o.max ?? 99999), answer: String(o.ans) }
    : textChoices(rng, o.ans, o.wrongs);
  return {
    text: o.text,
    visual: o.visual || '',
    ...base,
    hints: o.hints,
    explain: o.explain,
    anim: o.anim || ((S) => (o.fig ? showThen(S, o.fig, o.steps, o.end) : animSteps(S, o.steps, o.end))),
  };
}
// 每題三種變化，出題時隨機挑一種
export const mkP = (grade) => (id, theme, name, level, gens) => ({
  id: `g${grade}-${id}`, theme, name, level, variants: gens,
  gen: (rng) => gens[rng.int(0, gens.length - 1)](rng),
});

// 表格：cells 是二維陣列；null 是空位（不畫框），'' 是空格；mark 是要上色的格子
export function htab(cells, mark = [], cls = '') {
  return `<table class="htab ${cls}">${cells
    .map((row, i) => `<tr>${row.map((v, j) => {
      const c = [v === null ? 'x' : '', mark.some(([a, b]) => a === i && b === j) ? 'on' : ''].join(' ').trim();
      return `<td class="${c}" data-r="${i}" data-c="${j}">${v ?? ''}</td>`;
    }).join('')}</tr>`)
    .join('')}</table>`;
}
export async function lightCells(S, fig, cells, wait = 500, text = null) {
  for (const [r, c, v] of cells) {
    const e = fig.querySelector(`td[data-r="${r}"][data-c="${c}"]`);
    if (e) { e.classList.add('on'); if (v !== undefined) e.textContent = v; }
    if (text) S.cap.textContent = text(r, c, v);
    sfx('tick');
    await S.wait(wait);
  }
}

export function perms(a) {
  if (a.length <= 1) return [a];
  return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
}

// ---------- 數獨 ----------
// size 4：4×4，每一行、每一列、每個 2×2 方塊都有 1～4；size 3：3×3，每一行、每一列都有 1～3
function solveCount(G, size, box, limit = 2) {
  let cnt = 0;
  const g = G.map((r) => [...r]);
  const ok = (r, c, v) => {
    for (let k = 0; k < size; k++) if (g[r][k] === v || g[k][c] === v) return false;
    if (box) {
      const br = r - (r % 2), bc = c - (c % 2);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (g[br + i][bc + j] === v) return false;
    }
    return true;
  };
  const go = (p) => {
    if (cnt >= limit) return;
    if (p === size * size) { cnt++; return; }
    const r = Math.floor(p / size), c = p % size;
    if (g[r][c]) { go(p + 1); return; }
    for (let v = 1; v <= size; v++) if (ok(r, c, v)) { g[r][c] = v; go(p + 1); g[r][c] = 0; }
  };
  go(0);
  return cnt;
}
// 回傳 { sol, puzzle, ask:[r,c], seen:[看得到的數字] }；naked=true 時，挑一格「同一行、列、方塊已經出現其他所有數字」的
export function sudoku(rng, { size = 4, givens = 7, naked = true } = {}) {
  for (let t = 0; t < 200; t++) {
    let sol;
    if (size === 4) {
      const base = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
      const half = () => (rng.chance(0.5) ? [0, 1] : [1, 0]);
      const order = () => { const a = half(), b = half().map((x) => x + 2); return rng.chance(0.5) ? [...a, ...b] : [...b, ...a]; };
      const R = order(), C = order(), L = rng.shuffle([1, 2, 3, 4]);
      sol = R.map((r) => C.map((c) => L[base[r][c]]));
      if (rng.chance(0.5)) sol = sol[0].map((_, j) => sol.map((row) => row[j]));
    } else {
      const R = rng.shuffle([0, 1, 2]), C = rng.shuffle([0, 1, 2]), L = rng.shuffle([1, 2, 3]);
      sol = R.map((r) => C.map((c) => L[(r + c) % 3]));
    }
    const box = size === 4;
    const P = sol.map((r) => [...r]);
    let left = size * size;
    for (const p of rng.shuffle(range(0, size * size - 1))) {
      if (left <= givens) break;
      const r = Math.floor(p / size), c = p % size, v = P[r][c];
      P[r][c] = 0;
      if (solveCount(P, size, box) === 1) left--; else P[r][c] = v;
    }
    const seenAt = (r, c) => {
      const s = new Set();
      for (let k = 0; k < size; k++) { if (P[r][k]) s.add(P[r][k]); if (P[k][c]) s.add(P[k][c]); }
      if (box) { const br = r - (r % 2), bc = c - (c % 2); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (P[br + i][bc + j]) s.add(P[br + i][bc + j]); }
      return [...s].sort();
    };
    const empties = [];
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!P[r][c]) empties.push([r, c]);
    const good = empties.filter(([r, c]) => (naked ? seenAt(r, c).length === size - 1 : seenAt(r, c).length < size - 1));
    if (!good.length) continue;
    const ask = rng.pick(good);
    return { sol, puzzle: P, ask, seen: seenAt(...ask), box };
  }
  throw new Error('sudoku');
}

// ---------- 排順序推理 ----------
// T: { items, n, story(list), before(a,b), next(a,b), isnt(a,k), gap?(a,b), ask(k), label(i) }
export function orderQ(rng, T) {
  const n = T.n;
  for (let tries = 0; tries < 60; tries++) {
    const items = rng.sample(T.items, n);
    const pos = rng.shuffle(range(0, n - 1));
    const all = perms(range(0, n - 1));
    const pool = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) {
      if (pos[i] < pos[j]) pool.push({ s: T.before(items[i], items[j]), f: (p) => p[i] < p[j] });
      if (pos[i] === pos[j] + 1) pool.push({ s: T.next(items[i], items[j]), f: (p) => p[i] === p[j] + 1 });
      if (T.gap && i < j && Math.abs(pos[i] - pos[j]) === 2) pool.push({ s: T.gap(items[i], items[j]), f: (p) => Math.abs(p[i] - p[j]) === 2 });
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) if (pos[i] !== k) pool.push({ s: T.isnt(items[i], k), isnt: true, f: (p) => p[i] !== k });
    const ordered = pool.map((c) => [c, rng.int(0, 99) + (c.isnt ? 70 : 0)]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
    const clues = [];
    let left = all;
    for (const c of ordered) {
      const nl = left.filter(c.f);
      if (nl.length < left.length) { clues.push(c); left = nl; }
      if (left.length === 1) break;
    }
    for (let i = clues.length - 1; i >= 0; i--) {
      const rest = clues.filter((_, j) => j !== i);
      if (all.filter((p) => rest.every((c) => c.f(p))).length === 1) clues.splice(i, 1);
    }
    if (clues.length > n + 1) continue;
    const k = rng.int(0, n - 1), who = items[pos.indexOf(k)];
    const order = range(0, n - 1).map((x) => items[pos.indexOf(x)]);
    return { meta: { items, n }, ...Q(rng, {
      text: `${T.story(items.join('、'))}${clues.map((c) => c.s).join('；')}。${T.ask(k)}`,
      ans: who, wrongs: [...items.filter((x) => x !== who), ...(n < 4 ? ['猜不出來'] : [])],
      hints: [`把 ${n} 個位置畫出來，一條一條線索試著放進去。`, order[0] === who ? `${T.label(n - 1)}${order[n - 1]}。` : `${T.label(0)}${order[0]}。`],
      explain: `排出來是：${order.map((x, i) => `${T.label(i)}${x}`).join('、')}。所以答案是${who}。`,
      steps: [
        ...clues.map((c, i) => ({ say: i ? '' : '一條一條看線索：', eq: c.s })),
        { say: '只有這樣排，每一條都對：', eq: order.map((x, i) => `${T.label(i)}${x}`).join('<br>') },
      ],
      end: `答案是${who}。`,
    }) };
  }
  throw new Error('order');
}

// ---------- 說真話假話 ----------
// 有 n 個說法，各是 (c) => 真/假；mode：'oneTrue' 只有一句真話、'oneFalse' 只有一句假話；回傳唯一符合的 c
export function uniqueTruth(n, cands, stmts, mode) {
  const truth = (c) => stmts.map((f) => f(c));
  const ok = (c) => { const t = truth(c).filter(Boolean).length; return mode === 'oneTrue' ? t === 1 : t === n - 1; };
  const good = cands.filter(ok);
  return good.length === 1 ? { c: good[0], truth } : null;
}

// ---------- 正方體展開圖 ----------
// 正方體展開圖：把格子「折起來」，算出每一格會變成正方體的哪一面
export const NETS = [
  [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]],
  [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 3]],
  [[0, 2], [1, 0], [1, 1], [1, 2], [1, 3], [2, 0]],
  [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 3]],
  [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [2, 3]],
];
export function foldNet(net) {
  const neg = (v) => v.map((x) => -x || 0);
  const key = (r, c) => `${r},${c}`, has = new Set(net.map(([r, c]) => key(r, c)));
  const face = {}, start = net[0];
  const st = [[start, { b: [0, 0, -1], n: [0, 1, 0], e: [1, 0, 0] }]];
  face[key(...start)] = [0, 0, -1];
  while (st.length) {
    const [[r, c], o] = st.pop();
    const moves = [[0, 1, (x) => ({ b: x.e, e: neg(x.b), n: x.n })], [0, -1, (x) => ({ b: neg(x.e), e: x.b, n: x.n })], [-1, 0, (x) => ({ b: x.n, n: neg(x.b), e: x.e })], [1, 0, (x) => ({ b: neg(x.n), n: x.b, e: x.e })]];
    for (const [dr, dc, f] of moves) {
      const k = key(r + dr, c + dc);
      if (has.has(k) && !face[k]) { const no = f(o); face[k] = no.b; st.push([[r + dr, c + dc], no]); }
    }
  }
  const vecs = net.map(([r, c]) => face[key(r, c)].join());
  const opp = net.map(([r, c]) => net.findIndex(([r2, c2]) => face[key(r2, c2)].join() === neg(face[key(r, c)]).join()));
  return { ok: new Set(vecs).size === 6, opp };
}
export function netView(rng) {
  let net = rng.pick(NETS);
  if (rng.chance(0.5)) net = net.map(([r, c]) => [c, r]);
  const R = Math.max(...net.map((x) => x[0])) + 1, C = Math.max(...net.map((x) => x[1])) + 1;
  const { opp } = foldNet(net);
  const grid = (labels) => Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => { const i = net.findIndex(([a, b]) => a === r && b === c); return i < 0 ? null : labels[i]; }));
  return { net, opp, grid };
}

// ---------- 時鐘 ----------
export function clockFace(h, m) {
  const ma = (m * 6 * Math.PI) / 180, ha = (((h % 12) + m / 60) * 30 * Math.PI) / 180;
  let s = '<circle cx="60" cy="60" r="52" fill="#fff" stroke="#37474f" stroke-width="4"/>';
  for (let i = 1; i <= 12; i++) { const a = (i * 30 * Math.PI) / 180; s += `<text x="${(60 + 41 * Math.sin(a)).toFixed(1)}" y="${(66 - 41 * Math.cos(a)).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="900" fill="#37474f">${i}</text>`; }
  s += `<line x1="60" y1="60" x2="${(60 + 26 * Math.sin(ha)).toFixed(1)}" y2="${(60 - 26 * Math.cos(ha)).toFixed(1)}" stroke="#e53935" stroke-width="6" stroke-linecap="round"/>`;
  s += `<line x1="60" y1="60" x2="${(60 + 38 * Math.sin(ma)).toFixed(1)}" y2="${(60 - 38 * Math.cos(ma)).toFixed(1)}" stroke="#1e88e5" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="4" fill="#263238"/>`;
  return `<svg class="gsvg" viewBox="0 0 120 120" width="140" aria-hidden="true">${s}</svg>`;
}

// 步驟簡寫：ss('說明', '算式', '說明', '算式', …)
export const ss = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push({ say: a[i], eq: a[i + 1] }); return o; };

// ---------- 配對推理（邏輯表格） ----------
// T: { n, people, things, story(people, things), not(p, t), is?(p, t), ask(p) 或 askT(t) }
export function matchQ(rng, T) {
  const n = T.n;
  for (let tries = 0; tries < 80; tries++) {
    const ps = rng.sample(T.people, n), ts = rng.sample(T.things, n), sol = rng.shuffle(range(0, n - 1));
    const all = perms(range(0, n - 1));
    const pool = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (sol[i] !== j) pool.push({ s: T.not(ps[i], ts[j]), f: (p) => p[i] !== j, w: rng.int(0, 99) });
      else if (T.is) pool.push({ s: T.is(ps[i], ts[j]), f: (p) => p[i] === j, w: rng.int(0, 99) + 90 });
    }
    pool.sort((a, b) => a.w - b.w);
    const clues = [];
    let left = all;
    for (const c of pool) { const nl = left.filter(c.f); if (nl.length < left.length) { clues.push(c); left = nl; } if (left.length === 1) break; }
    for (let i = clues.length - 1; i >= 0; i--) { const rest = clues.filter((_, j) => j !== i); if (all.filter((p) => rest.every((c) => c.f(p))).length === 1) clues.splice(i, 1); }
    if (clues.length > (T.maxClues ?? n + 2) || clues.filter((c) => c.w >= 90).length > 1) continue;
    const k = rng.int(0, n - 1);
    const byT = T.askT && rng.chance(0.5);
    const ans = byT ? ps[sol.indexOf(k)] : ts[sol[k]];
    const cells = [['', ...ts], ...ps.map((p, i) => [p, ...ts.map((_, j) => (sol[i] === j ? '○' : '✗'))])];
    return { meta: { ps, ts }, ...Q(rng, {
      text: `${T.story(ps.join('、'), ts.join('、'))}${clues.map((c) => c.s).join('；')}。${byT ? T.askT(ts[k]) : T.ask(ps[k])}`,
      ans, wrongs: [...(byT ? ps : ts), ...(n < 4 ? ['猜不出來'] : [])],
      hints: ['畫一個表格，不可能的打 ✗。', '每一橫排、每一直行只會有一個 ○；某一排只剩一格沒打 ✗，那一格就是 ○。'],
      explain: `配起來是：${ps.map((p, i) => `${p}—${ts[sol[i]]}`).join('、')}。`,
      fig: htab(cells, [], 'logic'),
      steps: [...clues.map((c, i) => ({ say: i ? '' : '把線索放進表格：', eq: c.s })), { say: '只剩一種配法：', eq: ps.map((p, i) => `${p}—${ts[sol[i]]}`).join('，') }],
      end: `答案是${ans}。`,
    }) };
  }
  throw new Error('match');
}

// ---------- 倒水問題：最少幾步 ----------
export function pourSteps(A, B, goal) {
  const key = (x, y) => x * 100 + y, seen = new Map([[0, null]]), q = [[0, 0]];
  while (q.length) {
    const [x, y] = q.shift();
    if (x === goal || y === goal) { const path = []; let k = key(x, y); while (k !== null) { path.unshift([Math.floor(k / 100), k % 100]); k = seen.get(k); } return path; }
    const t = Math.min(x, B - y), u = Math.min(y, A - x);
    for (const [a, b] of [[A, y], [x, B], [0, y], [x, 0], [x - t, y + t], [x + u, y - u]]) {
      const k = key(a, b);
      if (!seen.has(k)) { seen.set(k, key(x, y)); q.push([a, b]); }
    }
  }
  return null;
}
