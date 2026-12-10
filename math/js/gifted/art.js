// 資優專區的插圖：每個圖形都有 class 和 data-i，動畫可以一個一個點亮
const svg = (vb, body, cls, w) => `<svg class="gsvg ${cls}" viewBox="${vb}" width="${w}" aria-hidden="true">${body}</svg>`;
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-size="${o.s || 18}" font-weight="900" fill="${o.c || '#263238'}">${t}</text>`;
export const HL = ['#ef5350', '#42a5f5', '#66bb6a', '#ffa726', '#ab47bc', '#26c6da', '#ec407a', '#8d6e63', '#7e57c2', '#9ccc65'];

// ---------- 形狀排隊 ----------
const SHP = {
  circle: (c) => `<circle cx="20" cy="20" r="16" fill="${c}"/>`,
  triangle: (c) => `<path d="M20 4L36 35H4Z" fill="${c}"/>`,
  square: (c) => `<rect x="5" y="5" width="30" height="30" rx="2" fill="${c}"/>`,
  star: (c) => `<path d="M20 3l4.9 10.5 11.4 1.3-8.5 7.8 2.3 11.3L20 28.2 9.9 33.9l2.3-11.3-8.5-7.8 11.4-1.3z" fill="${c}"/>`,
  heart: (c) => `<path d="M20 35C8 26 3 19 3 12.5 3 7 7.5 3.5 12 3.5c3.5 0 6.4 2.2 8 5 1.6-2.8 4.5-5 8-5 4.5 0 9 3.5 9 9 0 6.5-5 13.5-17 22.5z" fill="${c}"/>`,
};
export const SHP_NAME = { circle: '圓形', triangle: '三角形', square: '正方形', star: '星星', heart: '愛心' };
export const SHP_COLOR = { circle: '#42a5f5', triangle: '#66bb6a', square: '#ffa726', star: '#fdd835', heart: '#ec407a' };
export const shp = (k, size = 34) => `<svg class="shp" viewBox="0 0 40 40" width="${size}" height="${size}"><g stroke="rgba(0,0,0,.35)" stroke-width="1.6" stroke-linejoin="round">${SHP[k](SHP_COLOR[k])}</g></svg>`;
// 一排形狀，最後放一個問號
export function shapeRow(list, { q = true, size = 32 } = {}) {
  return `<div class="shprow">${list.map((k, i) => `<span class="sh" data-i="${i}">${shp(k, size)}</span>`).join('')}${q ? '<span class="sh qm">？</span>' : ''}</div>`;
}
// 一排珠子（顏色）
export function beadRow(colors, { q = false } = {}) {
  return `<div class="beads">${colors.map((c, i) => `<i class="bead" data-i="${i}" style="background:${c}"></i>`).join('')}${q ? '<span class="qm">……</span>' : ''}</div>`;
}

// ---------- 數三角形：一個大三角形，從頂點畫 k 條線 ----------
export function triFan(k, { size = 280, cut = false } = {}) {
  const A = [150, 18], n = k + 2;
  const P = Array.from({ length: n }, (_, i) => [24 + (252 * i) / (n - 1), 176]);
  let s = `<polygon points="${A} ${P[0]} ${P[n - 1]}" fill="#fff8e1" stroke="#37474f" stroke-width="3.5" stroke-linejoin="round"/>`;
  for (let i = 1; i < n - 1; i++) s += `<line x1="${A[0]}" y1="${A[1]}" x2="${P[i][0]}" y2="${P[i][1]}" stroke="#37474f" stroke-width="3"/>`;
  const Q = P.map(([x, y]) => [(A[0] + x) / 2, (A[1] + y) / 2]);
  if (cut) s += `<line x1="${Q[0][0]}" y1="${Q[0][1]}" x2="${Q[n - 1][0]}" y2="${Q[n - 1][1]}" stroke="#37474f" stroke-width="3"/>`;
  s += '<g class="hls"></g>';
  return { html: svg('0 0 300 196', s, 'trifan', size), A, P, Q };
}
// 回傳所有三角形的頂點（給動畫用）；有橫線時，上面那一層也算
export const fanTris = ({ A, P }) => {
  const out = [];
  for (let w = 1; w < P.length; w++) for (let i = 0; i + w < P.length; i++) out.push([A, P[i], P[i + w]]);
  return out;
};

// ---------- 數正方形：r × c 的方格 ----------
export function gridSq(r, c, { u = 56 } = {}) {
  const W = c * u + 20, H = r * u + 20;
  let s = '';
  for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) s += `<rect x="${10 + j * u}" y="${10 + i * u}" width="${u}" height="${u}" fill="#e3f2fd" stroke="#37474f" stroke-width="3"/>`;
  s += '<g class="hls"></g>';
  return svg(`0 0 ${W} ${H}`, s, 'gridsq', Math.min(280, W * 1.2));
}
export const allSquares = (r, c) => {
  const out = [];
  for (let k = 1; k <= Math.min(r, c); k++) for (let i = 0; i + k <= r; i++) for (let j = 0; j + k <= c; j++) out.push([i, j, k]);
  return out;
};

// ---------- 一條線上的點（數線段） ----------
export function pointsLine(n, { size = 290 } = {}) {
  const L = 'ABCDEF';
  const xs = Array.from({ length: n }, (_, i) => 30 + (240 * i) / (n - 1));
  let s = `<g class="hls"></g><line x1="${xs[0]}" y1="110" x2="${xs[n - 1]}" y2="110" stroke="#37474f" stroke-width="4"/>`;
  xs.forEach((x, i) => (s += `<circle cx="${x}" cy="110" r="6" fill="#263238"/>` + T(x, 140, L[i])));
  return { html: svg('0 0 300 150', s, 'ptline', size), xs };
}

// ---------- 圍成一圈的人（握手） ----------
export function circlePeople(names, { size = 260 } = {}) {
  const n = names.length;
  const pts = names.map((_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [150 + 95 * Math.cos(a), 125 + 95 * Math.sin(a)];
  });
  let s = '<g class="hls"></g>';
  pts.forEach(([x, y], i) => {
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="22" fill="${HL[i]}" stroke="#fff" stroke-width="3"/>`;
    s += T(x.toFixed(1), (y + 6).toFixed(1), names[i].slice(0, 1), { c: '#fff', s: 18 });
  });
  return { html: svg('0 0 300 250', s, 'circpeople', size), pts };
}

// ---------- 火柴棒：k 個正方形排一排 ----------
export function matchRow(k, { u = 46 } = {}) {
  const W = k * u + 30;
  const stick = (x1, y1, x2, y2, i) => `<g class="stick" data-i="${i}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#d7a86e" stroke-width="7" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="4.5" fill="#e53935"/></g>`;
  let s = '', i = 0;
  // 先畫最左邊的一根，再每個正方形加 3 根
  s += stick(15, 15 + u, 15, 15, i++);
  for (let j = 0; j < k; j++) {
    const x = 15 + j * u;
    s += stick(x + 4, 15, x + u - 4, 15, i++);
    s += stick(x + 4, 15 + u, x + u - 4, 15 + u, i++);
    s += stick(x + u, 15 + u, x + u, 15, i++);
  }
  return svg(`0 0 ${W} ${u + 30}`, s, 'matchrow', Math.min(300, W * 1.25));
}

// ---------- 走格子路線：r × c 格，從左上 A 走到右下 B ----------
export function pathGrid(r, c, { u = 60 } = {}) {
  const W = c * u + 60, H = r * u + 60;
  let s = '';
  for (let i = 0; i <= r; i++) s += `<line x1="30" y1="${30 + i * u}" x2="${30 + c * u}" y2="${30 + i * u}" stroke="#8d6e63" stroke-width="5" stroke-linecap="round"/>`;
  for (let j = 0; j <= c; j++) s += `<line x1="${30 + j * u}" y1="30" x2="${30 + j * u}" y2="${30 + r * u}" stroke="#8d6e63" stroke-width="5" stroke-linecap="round"/>`;
  s += `<circle cx="30" cy="30" r="13" fill="#42a5f5"/>` + T(30, 36, 'A', { c: '#fff', s: 16 });
  s += `<circle cx="${30 + c * u}" cy="${30 + r * u}" r="13" fill="#ef5350"/>` + T(30 + c * u, 36 + r * u, 'B', { c: '#fff', s: 16 });
  s += '<g class="hls"></g>';
  return svg(`0 0 ${W} ${H}`, s, 'pathgrid', Math.min(280, W * 1.1));
}

// ---------- 木頭鋸成幾段 ----------
export function logSVG(n, { cuts = true } = {}) {
  const W = 280, u = W / n;
  let s = `<rect x="10" y="20" width="${W}" height="36" rx="10" fill="#bc8a5f" stroke="#6d4c41" stroke-width="3"/>`;
  for (let i = 1; i < n; i++) s += `<line class="cut" data-i="${i - 1}" x1="${10 + i * u}" y1="12" x2="${10 + i * u}" y2="64" stroke="${cuts ? '#e53935' : 'transparent'}" stroke-width="3.5" stroke-dasharray="6 4"/>`;
  return svg('0 0 300 76', s, 'logsvg', 290);
}

// ---------- 數字金字塔 ----------
export function pyramid(rows, { q = '？' } = {}) {
  return `<div class="pyr">${rows
    .map((row, r) => `<div class="prow">${row.map((v, i) => `<span class="pc" data-r="${r}" data-i="${i}">${v === null ? q : v}</span>`).join('')}</div>`)
    .join('')}</div>`;
}

// ---------- 排隊 ----------
export function queueRow(n, me, { size = 26 } = {}) {
  return `<div class="queue">${Array.from({ length: n }, (_, i) => `<span class="qp ${i === me ? 'me' : ''}" data-i="${i}" style="width:${size}px;height:${size}px"></span>`).join('')}</div>`;
}

// ---------- 星期 ----------
export const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
export function weekRow(start, n) {
  return `<div class="weekrow">${Array.from({ length: n }, (_, i) => `<span class="wd" data-i="${i}"><small>${i ? `+${i}` : '今天'}</small><b>${WEEK[(start + i) % 7]}</b></span>`).join('')}</div>`;
}

// ---------- 高矮長條 ----------
export function heightBars(list) {
  // list: [{name, h}]，h 越大越高
  return `<div class="hbars">${list.map((p, i) => `<div class="hb" data-i="${i}"><i style="height:${30 + p.h * 26}px;background:${HL[i]}"></i><span>${p.name}</span></div>`).join('')}</div>`;
}

// ---------- 推理表格 ----------
export function logicTable(rows, cols) {
  return `<table class="ltab"><tr><th></th>${cols.map((c) => `<th>${c}</th>`).join('')}</tr>${rows
    .map((r, i) => `<tr><th>${r}</th>${cols.map((_, j) => `<td data-r="${i}" data-c="${j}"></td>`).join('')}</tr>`)
    .join('')}</table>`;
}

// 在 SVG 的 .hls 裡加一個高亮圖形
export function addHL(root, html) {
  const g = root.querySelector('.hls');
  if (!g) return null;
  g.insertAdjacentHTML('beforeend', html);
  return g.lastElementChild;
}
export const clearHL = (root) => {
  const g = root.querySelector('.hls');
  if (g) g.innerHTML = '';
};
