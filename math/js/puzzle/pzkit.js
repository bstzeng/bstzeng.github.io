// 益智挑戰共用工具：題目格式、火柴棒算式
export { Q, ss, sum, range, NAMES, htab, orderQ, matchQ, uniqueTruth, gcd, lcm } from '../gifted/gkit.js';

// 每題三種變化；id 前面加上年級段
export const mkZ = (band) => (id, theme, name, level, gens) => ({
  id: `pz${band}-${id}`, theme, name, level, variants: gens,
  gen: (rng) => gens[rng.int(0, gens.length - 1)](rng),
});

// ---------- 火柴棒 ----------
// 七段：a 上、b 右上、c 右下、d 下、e 左下、f 左上、g 中間
export const SEG = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
export const STICKS = SEG.map((s) => s.length); // 0～9 各要幾根
const OPS = { '+': 'hv', '−': 'h' };
const norm = (s) => [...s].sort().join('');
const charOf = (set) => {
  const k = norm(set);
  const d = SEG.findIndex((x) => norm(x) === k);
  if (d >= 0) return String(d);
  for (const [o, v] of Object.entries(OPS)) if (norm(v) === k) return o;
  return null;
};
const setOf = (ch) => (ch in OPS ? OPS[ch] : SEG[+ch]);
const ALL = { d: 'abcdefg', o: 'hv' };

// 算式字串（例如 "3+5=8"）的每一個字，移動一根火柴能變成的所有算式
export function oneMove(eq) {
  const [lhs, rhs] = eq.split('=');
  const chars = [...lhs, '=', ...rhs];
  const out = new Set();
  chars.forEach((ci, i) => {
    if (ci === '=') return;
    const si = setOf(ci);
    for (const s of si) {
      const rem = si.replace(s, '');
      // 同一個字裡挪位置
      const pool = ci in OPS ? ALL.o : ALL.d;
      for (const t of pool) {
        if (si.includes(t) || t === s) continue;
        const c = charOf(rem + t);
        if (c && (ci in OPS) === (c in OPS)) { const n = [...chars]; n[i] = c; out.add(n.join('')); }
      }
      const c1 = rem.length ? charOf(rem) : null;
      if (!c1 || (ci in OPS) !== (c1 in OPS)) continue;
      chars.forEach((cj, j) => {
        if (j === i || cj === '=') return;
        const sj = setOf(cj), pj = cj in OPS ? ALL.o : ALL.d;
        for (const t of pj) {
          if (sj.includes(t)) continue;
          const c2 = charOf(sj + t);
          if (c2 && (cj in OPS) === (c2 in OPS)) { const n = [...chars]; n[i] = c1; n[j] = c2; out.add(n.join('')); }
        }
      });
    }
  });
  return [...out];
}
// 拿走一根／加上一根火柴能變成的算式（「=」不動）
function changeOne(eq, add) {
  const chars = [...eq], out = new Set();
  chars.forEach((ci, i) => {
    if (ci === '=') return;
    const si = setOf(ci), pool = ci in OPS ? ALL.o : ALL.d;
    const cands = add ? [...pool].filter((t) => !si.includes(t)).map((t) => si + t) : [...si].map((t) => si.replace(t, ''));
    for (const set of cands) {
      const c = set.length ? charOf(set) : null;
      if (c && (ci in OPS) === (c in OPS)) { const n = [...chars]; n[i] = c; out.add(n.join('')); }
    }
  });
  return [...out];
}
export const removeOne = (eq) => changeOne(eq, false);
export const addOne = (eq) => changeOne(eq, true);
// mode：'remove' 拿走一根、'add' 加上一根；錯的算式只有一種改法
export function matchFix(rng, mode, maxA, maxC) {
  const back = mode === 'remove' ? addOne : removeOne, fwd = mode === 'remove' ? removeOne : addOne;
  for (let t = 0; t < 600; t++) {
    const op = rng.pick(['+', '−']);
    const a = rng.int(1, maxA), b = rng.int(1, maxA), c = op === '+' ? a + b : a - b;
    if (c < 0 || c > maxC) continue;
    const good = `${a}${op}${b}=${c}`;
    const wrongs = rng.shuffle(back(good).filter((w) => /^\d+[+−]\d+=\d+$/.test(w) && !isTrue(w)));
    for (const w of wrongs) {
      const fixes = fwd(w).filter(isTrue);
      if (fixes.length === 1 && fixes[0] === good) return { wrong: w, good };
    }
  }
  return null;
}

// ---------- 過河：最少趟數（BFS） ----------
// n 個東西；fits(load) 判斷這些能不能一起坐船；ok(side) 判斷上岸後安不安全
export function riverSolve(n, fits, ok) {
  const start = 0, goal = (1 << n) - 1;
  const key = (m, b) => m * 2 + b;
  const dist = new Map([[key(start, 0), 0]]), prev = new Map();
  const q = [[start, 0]];
  while (q.length) {
    const [m, b] = q.shift(), d = dist.get(key(m, b));
    if (m === goal) {
      const path = [];
      let k = key(m, b);
      while (prev.has(k)) { const [pk, load] = prev.get(k); path.unshift(load); k = pk; }
      return { trips: d, path };
    }
    const here = [];
    for (let i = 0; i < n; i++) if (((m >> i) & 1) === b) here.push(i);
    for (let mask = 1; mask < 1 << here.length; mask++) {
      const load = here.filter((_, j) => (mask >> j) & 1);
      if (!fits(load)) continue;
      let nm = m;
      for (const i of load) nm ^= 1 << i;
      const side = Array.from({ length: n }, (_, i) => (nm >> i) & 1);
      if (!ok(side, 1 - b)) continue;
      const k = key(nm, 1 - b);
      if (!dist.has(k)) { dist.set(k, d + 1); prev.set(k, [key(m, b), load]); q.push([nm, 1 - b]); }
    }
  }
  return null;
}
// 過橋（手電筒）：一次最多 2 人，要拿手電筒回來；回傳最短時間
export function torchMin(ts) {
  const a = [...ts].sort((x, y) => x - y);
  let n = a.length, t = 0;
  while (n > 3) { t += Math.min(a[0] + 2 * a[1] + a[n - 1], 2 * a[0] + a[n - 2] + a[n - 1]); n -= 2; }
  if (n === 3) t += a[0] + a[1] + a[2];
  else if (n === 2) t += a[1];
  else t += a[0];
  return t;
}
// 幾個瓶子倒水（只能互倒，沒有水龍頭）：最少幾步
export function pourMulti(caps, init, goalFn) {
  const key = (s) => s.join(',');
  const seen = new Map([[key(init), null]]), q = [init];
  while (q.length) {
    const s = q.shift();
    if (goalFn(s)) { const path = []; let k = key(s); while (k !== null) { path.unshift(k.split(',').map(Number)); k = seen.get(k); } return path; }
    for (let i = 0; i < caps.length; i++) for (let j = 0; j < caps.length; j++) {
      if (i === j || !s[i] || s[j] === caps[j]) continue;
      const t = Math.min(s[i], caps[j] - s[j]), n = [...s];
      n[i] -= t; n[j] += t;
      if (!seen.has(key(n))) { seen.set(key(n), key(s)); q.push(n); }
    }
  }
  return null;
}
// 井字遊戲：board 是 9 格的陣列（'X'、'O'、''）；回傳輪到 who 時每一步的結果（1 贏、0 和、-1 輸）
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const tttWin = (b) => { for (const [x, y, z] of LINES) if (b[x] && b[x] === b[y] && b[y] === b[z]) return b[x]; return ''; };
export function tttScore(b, who) {
  const w = tttWin(b);
  if (w) return w === who ? 1 : -1;
  if (b.every(Boolean)) return 0;
  let best = -2;
  const other = who === 'X' ? 'O' : 'X';
  for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = who; best = Math.max(best, -tttScore(b, other)); b[i] = ''; if (best === 1) break; }
  return best;
}
export function tttMoves(b, who) {
  const other = who === 'X' ? 'O' : 'X';
  return b.map((v, i) => { if (v) return null; const n = [...b]; n[i] = who; return -tttScore(n, other); });
}

export function isTrue(eq) {
  const m = eq.match(/^(\d+)([+−])(\d+)=(\d+)$/);
  if (!m) return false;
  if (m[1].length > 1 && m[1][0] === '0') return false;
  if (m[3].length > 1 && m[3][0] === '0') return false;
  if (m[4].length > 1 && m[4][0] === '0') return false;
  return (m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3]) === +m[4];
}
// 出一題「移動一根火柴讓算式成立」：錯的算式只有一種改法
export function matchMove(rng, maxA, maxC) {
  for (let t = 0; t < 400; t++) {
    const op = rng.pick(['+', '−']);
    const a = rng.int(1, maxA), b = rng.int(1, maxA), c = op === '+' ? a + b : a - b;
    if (c < 0 || c > maxC) continue;
    const good = `${a}${op}${b}=${c}`;
    const wrongs = oneMove(good).filter((w) => /^\d+[+−]\d+=\d+$/.test(w) && !isTrue(w));
    rng.shuffle(wrongs);
    for (const w of wrongs) {
      const fixes = oneMove(w).filter(isTrue);
      if (fixes.length === 1 && fixes[0] === good) return { wrong: w, good };
    }
  }
  return null;
}
// 火柴算式畫成 SVG
const P = { a: [6, 4, 30, 4], b: [32, 6, 32, 32], c: [32, 38, 32, 64], d: [6, 66, 30, 66], e: [4, 38, 4, 64], f: [4, 6, 4, 32], g: [6, 35, 30, 35] };
export function matchSvg(eq, hi = -1) {
  let x = 6;
  const parts = [];
  [...eq].forEach((ch, i) => {
    const col = i === hi ? '#e8590c' : '#c2410c';
    const st = (x1, y1, x2, y2) => `<line x1="${x + x1}" y1="${y1}" x2="${x + x2}" y2="${y2}" stroke="#f4c27a" stroke-width="6" stroke-linecap="round"/><circle cx="${x + x2}" cy="${y2}" r="4" fill="${col}"/>`;
    if (/\d/.test(ch)) { for (const s of SEG[+ch]) parts.push(st(...P[s])); x += 46; }
    else if (ch === '+') { parts.push(st(4, 35, 30, 35), st(17, 22, 17, 48)); x += 40; }
    else if (ch === '−') { parts.push(st(4, 35, 30, 35)); x += 40; }
    else if (ch === '=') { parts.push(st(4, 28, 30, 28), st(4, 42, 30, 42)); x += 40; }
  });
  return `<svg class="matchsvg" viewBox="0 0 ${x} 72" width="${Math.min(x * 1.4, 520)}" role="img" aria-label="${eq}">${parts.join('')}</svg>`;
}
// 用 n 根火柴能排出的最大數、最小數（每根都要用完，不能以 0 開頭）
export function maxNum(n) {
  if (n < 2) return null;
  return (n % 2 ? '7' : '1') + '1'.repeat(Math.floor(n / 2) - 1);
}
export function minNum(n) {
  // 位數越少越小；同位數時一位一位挑最小的
  for (let len = 1; len <= n; len++) {
    if (len * 2 > n || len * 7 < n) continue;
    let s = '', left = n;
    for (let i = 0; i < len; i++) {
      for (let d = i === 0 ? 1 : 0; d <= 9; d++) {
        const r = left - STICKS[d], k = len - i - 1;
        if (r >= k * 2 && r <= k * 7) { s += d; left = r; break; }
      }
    }
    return s;
  }
  return null;
}
