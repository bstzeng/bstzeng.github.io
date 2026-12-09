// 二年級以上用到的插圖
const S = (vb, body, cls, extra = '') => `<svg class="${cls}" viewBox="${vb}" ${extra} aria-hidden="true">${body}</svg>`;

// ---------- 百、十、一 ----------
export function hundredFlat() {
  let s = `<rect x="1" y="1" width="100" height="100" fill="#81c784" stroke="#2e7d32" stroke-width="2"/>`;
  for (let i = 1; i < 10; i++) s += `<path d="M${1 + i * 10} 1V101M1 ${1 + i * 10}H101" stroke="#2e7d32" stroke-width=".8"/>`;
  return S('0 0 102 102', s, 'flat');
}
export function htoHTML(h, t, o) {
  const bar = S('0 0 14 102', Array.from({ length: 10 }, (_, i) => `<rect x="1" y="${1 + i * 10}" width="12" height="10" fill="#4fc3f7" stroke="#0277bd" stroke-width="1.2"/>`).join(''), 'tenbar');
  const cube = S('0 0 14 12', `<rect x="1" y="1" width="12" height="10" fill="#ffb74d" stroke="#c77800" stroke-width="1.2"/>`, 'onecube');
  return `<div class="hto"><div class="hs">${hundredFlat().repeat(h)}</div><div class="tens">${bar.repeat(t)}</div><div class="ones">${cube.repeat(o)}</div></div>`;
}

// ---------- 尺 ----------
// max 公分長的尺，物品從 from 到 to（公分）
export function ruler(max, { from = null, to = null, color = '#ef5350', label = '' } = {}) {
  const u = 24, pad = 14, W = max * u + pad * 2;
  let s = `<rect x="2" y="40" width="${W - 4}" height="46" rx="6" fill="#fff3c4" stroke="#c9a227" stroke-width="2"/>`;
  for (let c = 0; c <= max; c++) {
    const x = pad + c * u;
    s += `<line x1="${x}" y1="40" x2="${x}" y2="58" stroke="#5d4a00" stroke-width="1.6"/>`;
    s += `<text x="${x}" y="76" text-anchor="middle" font-size="13" font-weight="800" fill="#5d4a00">${c}</text>`;
    if (c < max) s += `<line x1="${x + u / 2}" y1="40" x2="${x + u / 2}" y2="50" stroke="#5d4a00" stroke-width="1"/>`;
  }
  if (from !== null) s += `<rect class="robj" x="${pad + from * u}" y="10" width="${(to - from) * u}" height="22" rx="5" fill="${color}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>`;
  if (label) s += `<text x="${pad + ((from + to) / 2) * u}" y="26" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${label}</text>`;
  return S(`0 0 ${W} 90`, s, 'ruler', `data-u="${u}" data-pad="${pad}"`);
}

// ---------- 分數 ----------
export const frac = (k, n) => `<span class="frac"><i>${k}</i><i>${n}</i></span>`;
// 圓形或長條平分成 n 份，塗 shaded 份；unequal 為不平分的長條
export function fracShape(n, shaded, { kind = 'circle', unequal = false, color = '#ff8a3d', size = 90 } = {}) {
  if (kind === 'circle' && !unequal) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
      const p = (a) => `${50 + 44 * Math.cos(a)} ${50 + 44 * Math.sin(a)}`;
      s += `<path class="fpart" d="M50 50L${p(a0)}A44 44 0 0 1 ${p(a1)}Z" fill="${i < shaded ? color : '#fff'}" stroke="#5d4037" stroke-width="2"/>`;
    }
    return S('0 0 100 100', s, 'fshape', `width="${size}" height="${size}"`);
  }
  // 長條
  let ws = Array(n).fill(1 / n);
  if (unequal) {
    ws = Array.from({ length: n }, (_, i) => (i === 0 ? 2 : 1));
    const t = ws.reduce((a, b) => a + b, 0);
    ws = ws.map((w) => w / t);
  }
  let s = '', x = 4;
  ws.forEach((w, i) => {
    const wd = w * 112;
    s += `<rect class="fpart" x="${x}" y="8" width="${wd}" height="44" fill="${i < shaded ? color : '#fff'}" stroke="#5d4037" stroke-width="2"/>`;
    x += wd;
  });
  return S('0 0 120 60', s, 'fshape', `width="${size * 1.3}" height="${size * 0.65}"`);
}

// ---------- 月曆 ----------
export const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
export const monthDays = (y, m) => new Date(y, m, 0).getDate();
export function calendarHTML(y, m) {
  const first = new Date(y, m - 1, 1).getDay();
  const n = monthDays(y, m);
  let cells = WEEK.map((w) => `<b class="${w === '日' || w === '六' ? 'we' : ''}">${w}</b>`).join('');
  for (let i = 0; i < first; i++) cells += '<span></span>';
  for (let d = 1; d <= n; d++) cells += `<span class="d" data-d="${d}">${d}</span>`;
  return `<div class="cal"><div class="cal-h">${y} 年 ${m} 月</div><div class="cal-g">${cells}</div></div>`;
}

// ---------- 立體積木（等角圖） ----------
// heights[r][c]：每一疊的高度，r 越大越靠前
export function isoStack(heights, s = 30) {
  const R = heights.length, C = heights[0].length;
  const cx = s * 0.866;
  const cubes = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (let z = 0; z < heights[r][c]; z++) cubes.push([r, c, z]);
  cubes.sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[2] - b[2]);
  const maxH = Math.max(...heights.flat());
  const ox = R * cx + 6, oy = maxH * s + 6;
  const pt = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
  let svg = '';
  for (const [r, c, z] of cubes) {
    const px = ox + (c - r) * cx, py = oy + (c + r) * s * 0.5 - z * s;
    svg += `<g class="cube" data-r="${r}" data-c="${c}" data-z="${z}">`;
    svg += `<polygon points="${pt(px, py)} ${pt(px + cx, py + s / 2)} ${pt(px, py + s)} ${pt(px - cx, py + s / 2)}" fill="#ffd180" stroke="#8d5a1f" stroke-width="1.5"/>`;
    svg += `<polygon points="${pt(px - cx, py + s / 2)} ${pt(px, py + s)} ${pt(px, py + 2 * s)} ${pt(px - cx, py + 1.5 * s)}" fill="#ffab40" stroke="#8d5a1f" stroke-width="1.5"/>`;
    svg += `<polygon points="${pt(px, py + s)} ${pt(px + cx, py + s / 2)} ${pt(px + cx, py + 1.5 * s)} ${pt(px, py + 2 * s)}" fill="#f57c00" stroke="#8d5a1f" stroke-width="1.5"/>`;
    svg += '</g>';
  }
  const W = (R + C) * cx + 12, H = (R + C) * s * 0.5 + maxH * s + s + 12;
  return S(`0 0 ${W.toFixed(0)} ${H.toFixed(0)}`, svg, 'iso', `width="${Math.min(260, W * 1.1).toFixed(0)}"`);
}
// 頂面中心位置（給動畫標數字）
export function isoTop(heights, r, c, s = 30) {
  const R = heights.length;
  const maxH = Math.max(...heights.flat());
  const cx = s * 0.866, ox = R * cx + 6, oy = maxH * s + 6;
  const z = heights[r][c] - 1;
  return [ox + (c - r) * cx, oy + (c + r) * s * 0.5 - z * s + s / 2];
}

// 正方體、長方體
export function boxSolid(kind = 'cube', size = 120) {
  const [w, h, d] = kind === 'cube' ? [60, 60, 34] : [90, 44, 30];
  const x0 = 10, y0 = 10 + d;
  const f = `M${x0} ${y0}h${w}v${h}h${-w}Z`;
  const top = `M${x0} ${y0}l${d} ${-d}h${w}l${-d} ${d}Z`;
  const side = `M${x0 + w} ${y0}l${d} ${-d}v${h}l${-d} ${d}Z`;
  const hidden = `M${x0} ${y0 + h}l${d} ${-d}h${w}M${x0 + d} ${y0 + h - d}V${y0 - d}`;
  return S(`0 0 ${x0 * 2 + w + d} ${y0 + h + 10}`, `<path d="${hidden}" stroke="#90a4ae" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/><path class="face f-front" d="${f}" fill="#90caf9" stroke="#0d47a1" stroke-width="2"/><path class="face f-top" d="${top}" fill="#bbdefb" stroke="#0d47a1" stroke-width="2"/><path class="face f-side" d="${side}" fill="#64b5f6" stroke="#0d47a1" stroke-width="2"/>`, 'box3d', `width="${size}"`);
}

// ---------- 多邊形 ----------
export function polygonPts(rng, n) {
  const base = rng.next() * Math.PI * 2;
  const angs = Array.from({ length: n }, (_, i) => base + ((i + 0.25 + rng.next() * 0.5) / n) * Math.PI * 2);
  return angs.map((a) => {
    const r = 34 + rng.next() * 10;
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
  });
}
export function polygonSVG(pts, { color = '#ffcc80', size = 110 } = {}) {
  return S('0 0 100 100', `<polygon class="poly" points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${color}" stroke="#5d4037" stroke-width="2.5" stroke-linejoin="round"/>`, 'polysvg', `width="${size}" height="${size}"`);
}

// ---------- 方格面積 ----------
export function gridShape(cells, { color = '#90caf9', cols = 5, rows = 4, u = 22 } = {}) {
  let s = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += `<rect x="${c * u + 1}" y="${r * u + 1}" width="${u}" height="${u}" fill="#fff" stroke="#e0e0e0"/>`;
  cells.forEach(([r, c], i) => (s += `<rect class="gc" data-i="${i}" x="${c * u + 1}" y="${r * u + 1}" width="${u}" height="${u}" fill="${color}" stroke="#37474f" stroke-width="1.5"/>`));
  return S(`0 0 ${cols * u + 2} ${rows * u + 2}`, s, 'gridshape', `width="${cols * u * 1.3}"`);
}
export function polyomino(rng, k, cols = 5, rows = 4) {
  const key = (r, c) => r * cols + c;
  const set = new Map();
  const start = [rng.int(0, rows - 1), rng.int(0, cols - 1)];
  set.set(key(...start), start);
  let guard = 0;
  while (set.size < k && guard++ < 500) {
    const cells = [...set.values()];
    const [r, c] = rng.pick(cells);
    const [dr, dc] = rng.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !set.has(key(nr, nc))) set.set(key(nr, nc), [nr, nc]);
  }
  return [...set.values()];
}

// ---------- 天平 ----------
export function scaleSVG(left, right, tilt = 0) {
  // tilt > 0 表示左邊比較重（往下）
  const a = Math.max(-1, Math.min(1, tilt)) * 12;
  return S(
    '0 0 220 140',
    `<path d="M110 40V128M80 128H140" stroke="#5d4037" stroke-width="6" stroke-linecap="round"/>
     <g style="transform:rotate(${-a}deg);transform-origin:110px 40px" class="beam">
       <path d="M20 40H200" stroke="#5d4037" stroke-width="6" stroke-linecap="round"/>
       <g style="transform:rotate(${a}deg);transform-origin:20px 40px"><path d="M20 40L2 80H38Z" fill="none" stroke="#8d6e63" stroke-width="2"/><path d="M-2 80h44a22 10 0 0 1 -44 0" fill="#bcaaa4"/><text x="20" y="74" text-anchor="middle" font-size="15" font-weight="900" fill="#3e2723">${left}</text></g>
       <g style="transform:rotate(${a}deg);transform-origin:200px 40px"><path d="M200 40L182 80H218Z" fill="none" stroke="#8d6e63" stroke-width="2"/><path d="M178 80h44a22 10 0 0 1 -44 0" fill="#bcaaa4"/><text x="200" y="74" text-anchor="middle" font-size="15" font-weight="900" fill="#3e2723">${right}</text></g>
     </g><circle cx="110" cy="40" r="7" fill="#ffca28" stroke="#5d4037" stroke-width="2"/>`,
    'scale',
    'width="230"',
  );
}

// 水壺（容量）
export function jug(color = '#42a5f5', label = '') {
  return S('0 0 60 80', `<path d="M14 14H42L48 24V72Q48 76 44 76H16Q12 76 12 72V24Z" fill="#e3f2fd" stroke="#455a64" stroke-width="2"/><path d="M12 36H48V72Q48 76 44 76H16Q12 76 12 72Z" fill="${color}" opacity=".8"/><path d="M48 30Q58 32 56 44Q54 54 48 54" fill="none" stroke="#455a64" stroke-width="3"/><text x="30" y="60" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">${label}</text>`, 'jug', 'width="70"');
}
