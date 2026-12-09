// 五、六年級共用：分數與小數的工具、選項，以及插圖
import { mixChoices, lab } from './core.js';
import { frac } from './art2.js';
import { decStr } from './shared4.js';

// ---------- 分數 ----------
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a, b) => (a / gcd(a, b)) * b;
export const fl = (k, n) => `${n}分之${k}`;
// 化成最簡分數；假分數寫成帶分數
export function fv(n, d) {
  const g = gcd(n, d);
  n /= g; d /= g;
  const w = Math.floor(n / d), r = n % d;
  const label = r === 0 ? `${w}` : w ? `${w}又${fl(r, d)}` : fl(r, d);
  const html = r === 0 ? `<b class="whole">${w}</b>` : w ? `<span class="mixed"><b class="whole">${w}</b>${frac(r, d)}</span>` : frac(r, d);
  return { label, html };
}
export const fvh = (n, d) => fv(n, d).html;
export const fvl = (n, d) => fv(n, d).label;
export const fh = (n, d) => frac(n, d); // 不約分，原樣顯示
// 分數選項：答案是 n/d（會約分），wrongs 是 [分子, 分母] 的陣列
export function fracChoices(rng, [n, d], wrongs = []) {
  const right = fv(n, d);
  const extra = [[n + d, d], [n, d + 1], [n + 1, d], [n * 2 + 1, d * 2], [n + 2 * d, d]];
  const pool = [...wrongs, ...extra]
    .filter(([a, b]) => Number.isInteger(a) && Number.isInteger(b) && a > 0 && b > 0)
    .map(([a, b]) => fv(a, b))
    .filter((x) => x.label !== right.label);
  return { choices: mixChoices(rng, lab(right.label, right.html), pool.map((x) => lab(x.label, x.html))), answer: right.label };
}

// ---------- 小數 ----------
export const fmt = (x) => decStr(Math.round(x * 10000) / 10000, 4);
export function decChoices(rng, v, traps = [], unit = '') {
  const right = fmt(v) + unit;
  const ws = [...traps, v * 10, v / 10, v + 1, v + 0.1, v * 100]
    .filter((x) => x > 0 && Number.isFinite(x))
    .map((x) => fmt(x) + unit)
    .filter((x, i, a) => x !== right && a.indexOf(x) === i && !/^0$/.test(x.replace(unit, '')));
  return { choices: mixChoices(rng, lab(right), ws.map((x) => lab(x))), answer: right };
}
// 文字選項（答案＋錯誤選項字串）
export const textChoices = (rng, right, wrongs) => ({
  choices: mixChoices(rng, lab(right), [...new Set(wrongs.map(String))].filter((x) => x !== right).map((x) => lab(x))),
  answer: right,
});

// ---------- 插圖 ----------
const S = (vb, body, cls, extra = '') => `<svg class="${cls}" viewBox="${vb}" ${extra} aria-hidden="true">${body}</svg>`;
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-size="${o.s || 17}" font-weight="900" fill="${o.c || '#263238'}">${t}</text>`;
const dash = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e53935" stroke-width="2.5" stroke-dasharray="6 4"/><path d="M${x2 + 10} ${y2}v-10h-10" fill="none" stroke="#e53935" stroke-width="2"/>`;
// 平行四邊形、三角形、梯形、長方形，標上底和高
export function shapeDims(kind, { b, h, top, side, unit = '公分', size = 260 } = {}) {
  let s = '';
  const poly = (pts, fill) => (s += `<polygon class="shp" points="${pts.map((p) => p.join(',')).join(' ')}" fill="${fill}" stroke="#37474f" stroke-width="3" stroke-linejoin="round"/>`);
  if (kind === 'para') {
    poly([[30, 126], [190, 126], [240, 36], [80, 36]], '#bbdefb');
    s += dash(80, 36, 80, 126);
    s += T(110, 146, `${b} ${unit}`) + T(86, 86, `${h} ${unit}`, { a: 'start', c: '#e53935' });
    if (side) s += T(232, 90, `${side} ${unit}`, { a: 'start', s: 14, c: '#546e7a' });
  } else if (kind === 'tri') {
    poly([[30, 126], [230, 126], [100, 30]], '#ffe0b2');
    s += dash(100, 30, 100, 126);
    s += T(130, 146, `${b} ${unit}`) + T(106, 90, `${h} ${unit}`, { a: 'start', c: '#e53935' });
    if (side) s += T(52, 70, `${side} ${unit}`, { a: 'end', s: 14, c: '#546e7a' });
  } else if (kind === 'trap') {
    poly([[30, 126], [240, 126], [180, 36], [80, 36]], '#c8e6c9');
    s += dash(80, 36, 80, 126);
    s += T(135, 146, `${b} ${unit}`) + T(130, 28, `${top} ${unit}`) + T(86, 90, `${h} ${unit}`, { a: 'start', c: '#e53935' });
  } else {
    poly([[40, 36], [230, 36], [230, 126], [40, 126]], '#e1bee7');
    s += T(135, 146, `${b} ${unit}`) + T(236, 86, `${h} ${unit}`, { a: 'start' });
  }
  return S('0 0 300 154', s, 'shapedim', `width="${size}"`);
}
// 長方體（斜投影），標長寬高
export function cuboid(l, w, h, { unit = '公分', size = 230, water = 0 } = {}) {
  const X = 30, Y = 50, L = 150, H = 80, D = 36;
  const f = (x, y) => `${x},${y}`;
  let s = '';
  if (water) {
    const wy = Y + H - H * water;
    s += `<polygon points="${f(X, wy)} ${f(X + L, wy)} ${f(X + L, Y + H)} ${f(X, Y + H)}" fill="#81d4fa" opacity=".8"/>`;
  }
  s += `<polygon points="${f(X, Y)} ${f(X + L, Y)} ${f(X + L, Y + H)} ${f(X, Y + H)}" fill="${water ? 'none' : '#ffe0b2'}" stroke="#5d4037" stroke-width="2.5"/>`;
  s += `<polygon points="${f(X, Y)} ${f(X + D, Y - D * 0.7)} ${f(X + L + D, Y - D * 0.7)} ${f(X + L, Y)}" fill="${water ? 'none' : '#ffcc80'}" stroke="#5d4037" stroke-width="2.5"/>`;
  s += `<polygon points="${f(X + L, Y)} ${f(X + L + D, Y - D * 0.7)} ${f(X + L + D, Y + H - D * 0.7)} ${f(X + L, Y + H)}" fill="${water ? 'none' : '#ffb74d'}" stroke="#5d4037" stroke-width="2.5"/>`;
  s += T(X + L / 2, Y + H + 20, `${l} ${unit}`) + T(X + L + D / 2 + 8, Y + H - 2, `${w} ${unit}`, { a: 'start', s: 16 }) + (h === '' ? '' : T(X - 6, Y + H / 2 + 5, `${h} ${unit}`, { a: 'end', s: 16 }));
  return S('-40 0 300 160', s, 'cuboid', `width="${size}"`);
}
// 圓形圖：parts = [{label, pct}]
export function pieChart(parts, { size = 200 } = {}) {
  const COL = ['#42a5f5', '#ef5350', '#ffca28', '#66bb6a', '#ab47bc', '#ff7043'];
  let a0 = -Math.PI / 2, s = '';
  parts.forEach((p, i) => {
    const a1 = a0 + (p.pct / 100) * Math.PI * 2;
    const big = a1 - a0 > Math.PI ? 1 : 0;
    const P = (a, r) => `${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`;
    s += `<path class="pie" data-i="${i}" d="M100 100L${P(a0, 90)}A90 90 0 ${big} 1 ${P(a1, 90)}Z" fill="${COL[i % COL.length]}" stroke="#fff" stroke-width="2"/>`;
    const m = (a0 + a1) / 2;
    s += T((100 + 58 * Math.cos(m)).toFixed(1), (100 + 58 * Math.sin(m) - 2).toFixed(1), p.label, { s: 14, c: '#fff' });
    s += T((100 + 58 * Math.cos(m)).toFixed(1), (100 + 58 * Math.sin(m) + 14).toFixed(1), p.show ?? `${p.pct}%`, { s: 13, c: '#fff' });
    a0 = a1;
  });
  return S('0 0 200 200', s, 'piechart', `width="${size}"`);
}
// 一排樹：n 棵，ends: 'both' 兩端都種、'none' 兩端都不種、'one' 只種一端
export function treeRow(n, ends = 'both', { size = 300 } = {}) {
  const gaps = ends === 'both' ? n - 1 : ends === 'none' ? n + 1 : n;
  const W = 280, x0 = 10, u = W / gaps;
  let s = `<line x1="${x0}" y1="56" x2="${x0 + W}" y2="56" stroke="#8d6e63" stroke-width="5" stroke-linecap="round"/>`;
  const start = ends === 'none' ? 1 : 0;
  for (let i = 0; i < n; i++) {
    const x = x0 + (start + i) * u;
    s += `<g class="tree" data-i="${i}"><rect x="${(x - 2).toFixed(1)}" y="36" width="4" height="20" fill="#6d4c41"/><circle cx="${x.toFixed(1)}" cy="30" r="10" fill="#43a047"/></g>`;
  }
  return S('0 0 300 66', s, 'treerow', `width="${size}"`);
}
