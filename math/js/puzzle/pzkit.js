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
