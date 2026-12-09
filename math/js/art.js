// 所有插圖都用 SVG 字串畫，不用外部圖檔
import { CAST, nm } from './core.js';

const S = (vb, body, cls = 'ic') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;

const BALLOON = ['#ef5350', '#42a5f5', '#ffca28', '#66bb6a', '#ab47bc'];

const ICONS = {
  bone: () =>
    `<g fill="#f0c27b" stroke="#9a6a2f" stroke-width="1.6"><circle cx="9" cy="15" r="5.2"/><circle cx="9" cy="25" r="5.2"/><circle cx="31" cy="15" r="5.2"/><circle cx="31" cy="25" r="5.2"/></g><rect x="9" y="14.6" width="22" height="10.8" fill="#f0c27b"/><path d="M11.5 14.3H28.5M11.5 25.7H28.5" stroke="#9a6a2f" stroke-width="1.6"/><circle cx="16" cy="20" r="1.3" fill="#c98a3a"/><circle cx="24" cy="19" r="1.3" fill="#c98a3a"/>`,
  cone: () =>
    `<path d="M20 4L29.5 33H10.5Z" fill="#ff7a1a" stroke="#b34700" stroke-width="1.5" stroke-linejoin="round"/><path d="M15.7 17H24.3L25.9 22H14.1Z" fill="#fff"/><rect x="6" y="32" width="28" height="5" rx="2" fill="#ff7a1a" stroke="#b34700" stroke-width="1.5"/>`,
  bucket: () =>
    `<path d="M8 13Q20 -1 32 13" fill="none" stroke="#555" stroke-width="1.6"/><path d="M8 13H32L29 36H11Z" fill="#e53935" stroke="#8e1b1b" stroke-width="1.5" stroke-linejoin="round"/><ellipse cx="20" cy="13" rx="12" ry="3.6" fill="#64b5f6" stroke="#8e1b1b" stroke-width="1.5"/><path d="M13 22H27" stroke="#ffcdd2" stroke-width="2"/>`,
  rock: () =>
    `<path d="M5 31Q3 19 13 13Q23 6 32 14Q39 22 35 31Z" fill="#a1a1a1" stroke="#5d5d5d" stroke-width="1.6" stroke-linejoin="round"/><path d="M13 19Q18 15 23 18M24 25Q28 23 31 25" stroke="#d0d0d0" stroke-width="1.6" fill="none"/>`,
  bottle: () =>
    `<rect x="16" y="2.5" width="8" height="5" rx="1.2" fill="#2e7d32"/><path d="M16 8H24V12Q30 15 30 20V34Q30 37.5 27 37.5H13Q10 37.5 10 34V20Q10 15 16 12Z" fill="#81c784" stroke="#1b5e20" stroke-width="1.5"/><rect x="12" y="21" width="16" height="7" fill="#fff" opacity=".85"/><path d="M17 24.5l2 1.5 3-3" stroke="#2e7d32" stroke-width="1.4" fill="none"/>`,
  shell: () =>
    `<path d="M20 35L5 17Q20 -1 35 17Z" fill="#f8bbd0" stroke="#c2185b" stroke-width="1.5" stroke-linejoin="round"/><path d="M20 35L12 9M20 35L20 5M20 35L28 9M20 35L7.5 14M20 35L32.5 14" stroke="#c2185b" stroke-width="1.2"/><rect x="15" y="33" width="10" height="4" rx="1.5" fill="#f48fb1" stroke="#c2185b" stroke-width="1.2"/>`,
  egg: () =>
    `<path d="M20 4C11 4 7 18 7 25C7 33 13 37 20 37C27 37 33 33 33 25C33 18 29 4 20 4Z" fill="#fff8e1" stroke="#b08d57" stroke-width="1.6"/><ellipse cx="15" cy="17" rx="2.5" ry="4" fill="#fff" />`,
  balloon: (o = {}) => {
    const c = o.color || BALLOON[o.ci ?? 0];
    return `<path d="M20 30q-3 4 0 8" stroke="#888" stroke-width="1.3" fill="none"/><ellipse cx="20" cy="15.5" rx="11" ry="13" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="1.4"/><path d="M18 28.5h4l-2 2.5z" fill="${c}"/><ellipse cx="15.5" cy="10" rx="2.6" ry="4" fill="#fff" opacity=".55"/>`;
  },
  apple: () =>
    `<path d="M20 12C12 6 4 12 6 22C8 32 14 37.5 20 34.5C26 37.5 32 32 34 22C36 12 28 6 20 12Z" fill="#e53935" stroke="#8e1b1b" stroke-width="1.5"/><path d="M20 12Q21 6 24 3.5" stroke="#5d4037" fill="none" stroke-width="2"/><path d="M22.5 8Q28 3.5 31 8.5Q26 11 22.5 8Z" fill="#43a047"/><ellipse cx="13" cy="18" rx="2.2" ry="3.4" fill="#fff" opacity=".45"/>`,
  star: () =>
    `<path d="M20 3l5 10.5 11.5 1.5-8.5 8 2.2 11.5L20 29l-10.2 5.5L12 23l-8.5-8L15 13.5Z" fill="#ffd54f" stroke="#e09b00" stroke-width="1.5" stroke-linejoin="round"/>`,
  pencil: () =>
    `<path d="M3 16H30L38 20L30 24H3Z" fill="#ffca28" stroke="#a37c06" stroke-width="1.4" stroke-linejoin="round"/><path d="M30 16L38 20L30 24Z" fill="#f5d6a8"/><path d="M35 18.6L38 20L35 21.4Z" fill="#333"/><rect x="1" y="16" width="5" height="8" rx="1.5" fill="#f48fb1" stroke="#a37c06" stroke-width="1.2"/>`,
  paw: () =>
    `<g fill="#8d6e63"><ellipse cx="20" cy="27" rx="9" ry="7.5"/><circle cx="9" cy="16" r="4"/><circle cx="16" cy="10" r="4"/><circle cx="24" cy="10" r="4"/><circle cx="31" cy="16" r="4"/></g>`,
  wheel: () =>
    `<circle cx="20" cy="20" r="16" fill="#37474f"/><circle cx="20" cy="20" r="8" fill="#cfd8dc" stroke="#607d8b" stroke-width="2"/><circle cx="20" cy="20" r="2.5" fill="#607d8b"/>`,
  cup: () =>
    `<path d="M8 8H32L29 35H11Z" fill="#e3f2fd" stroke="#1565c0" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 17H30.5L29 35H11Z" fill="#64b5f6"/>`,
  kite: () =>
    `<path d="M22 3L35 16L22 29L9 16Z" fill="#4fc3f7" stroke="#01579b" stroke-width="1.5" stroke-linejoin="round"/><path d="M22 3V29M9 16H35" stroke="#01579b" stroke-width="1"/><path d="M22 29Q16 33 20 35Q24 37 14 39" stroke="#777" stroke-width="1.2" fill="none"/><path d="M17 33l3 -1l-1 3z M15 37l3 -1l-1 3z" fill="#ef5350"/>`,
  dot: (o = {}) => `<circle cx="20" cy="20" r="13" fill="${o.color || '#ff8a3d'}" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>`,
  cube: () => `<rect x="5" y="5" width="30" height="30" rx="3" fill="#ffb74d" stroke="#c77800" stroke-width="2"/>`,
  clip: () =>
    `<path d="M4 15H33A5 5 0 0 1 33 25H9A3.5 3.5 0 0 1 9 18H29" fill="none" stroke="#607d8b" stroke-width="2.6" stroke-linecap="round"/>`,
};

export function icon(kind, o = {}) {
  const f = ICONS[kind] || ICONS.dot;
  return S('0 0 40 40', f(o));
}
export const BALLOON_COLORS = BALLOON;

// 角色名牌（不畫角色本人，只是一個有名字的圓形徽章）
const PAW = `<g fill="#fff"><ellipse cx="30" cy="36" rx="9" ry="7.5"/><circle cx="19" cy="25" r="4"/><circle cx="26" cy="19" r="4"/><circle cx="34" cy="19" r="4"/><circle cx="41" cy="25" r="4"/></g>`;
export function badge(key, extra = '') {
  const c = CAST[key].color;
  return `<div class="badge ${extra}" data-who="${key}">${S('0 0 60 60', `<circle cx="30" cy="30" r="27" fill="${c}" stroke="#fff" stroke-width="3"/>${PAW}`, 'paw')}<b>${nm(key)}</b></div>`;
}

// ---------- 錢幣（新臺幣 1、5、10、50 元） ----------
const COIN = {
  1: { r: 15, fill: '#d6a15c', edge: '#8d5a1f', text: '#5d3a12' },
  5: { r: 18, fill: '#d9dde0', edge: '#7d8790', text: '#3e4850' },
  10: { r: 20, fill: '#e4e7ea', edge: '#8a949c', text: '#3e4850' },
  50: { r: 23, fill: '#f2cc4e', edge: '#a37c06', text: '#6b4f00' },
};
export function coin(v) {
  const c = COIN[v];
  const s = c.r * 2 + 4;
  return `<svg class="coin c${v}" viewBox="0 0 ${s} ${s}" width="${s * 1.5}" height="${s * 1.5}" aria-label="${v}元"><circle cx="${s / 2}" cy="${s / 2}" r="${c.r}" fill="${c.fill}" stroke="${c.edge}" stroke-width="2"/><circle cx="${s / 2}" cy="${s / 2}" r="${c.r - 4}" fill="none" stroke="${c.edge}" stroke-width="1" stroke-dasharray="2 2"/><text x="${s / 2}" y="${s / 2 + 1}" text-anchor="middle" dominant-baseline="middle" font-size="${v >= 10 ? c.r * 0.9 : c.r}" font-weight="900" fill="${c.text}">${v}</text></svg>`;
}
export function coinRow(list) {
  return `<div class="coins">${list.map((v) => coin(v)).join('')}</div>`;
}

// ---------- 時鐘 ----------
export function clock(h, m, { size = 180 } = {}) {
  return clockAt((h % 12) * 30 + m * 0.5, m * 6, size);
}
export function clockAt(ha, ma, size = 180) {
  let nums = '';
  for (let i = 1; i <= 12; i++) {
    const a = (i * 30 * Math.PI) / 180;
    nums += `<text x="${100 + 72 * Math.sin(a)}" y="${100 - 72 * Math.cos(a) + 1}" text-anchor="middle" dominant-baseline="middle" font-size="20" font-weight="800" fill="#33415c">${i}</text>`;
  }
  let ticks = '';
  for (let i = 0; i < 60; i++) {
    const a = (i * 6 * Math.PI) / 180;
    const r1 = i % 5 ? 88 : 84;
    ticks += `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + 92 * Math.sin(a)}" y2="${100 - 92 * Math.cos(a)}" stroke="#90a4ae" stroke-width="${i % 5 ? 1 : 2.5}"/>`;
  }
  return `<svg class="clock" viewBox="0 0 200 200" width="${size}" height="${size}">
    <circle cx="100" cy="100" r="96" fill="#fff" stroke="#ff8a3d" stroke-width="7"/>${ticks}${nums}
    <g class="hand-h" style="transform:rotate(${ha}deg)"><line x1="100" y1="108" x2="100" y2="54" stroke="#1e3a8a" stroke-width="9" stroke-linecap="round"/></g>
    <g class="hand-m" style="transform:rotate(${ma}deg)"><line x1="100" y1="110" x2="100" y2="26" stroke="#e53935" stroke-width="5" stroke-linecap="round"/></g>
    <circle cx="100" cy="100" r="6" fill="#33415c"/></svg>`;
}

// ---------- 十的長條與一的方塊 ----------
export function tenBar() {
  let cells = '';
  for (let i = 0; i < 10; i++) cells += `<rect x="1" y="${1 + i * 10}" width="12" height="10" fill="#4fc3f7" stroke="#0277bd" stroke-width="1.2"/>`;
  return S('0 0 14 102', cells, 'tenbar');
}
export function oneCube() {
  return S('0 0 14 12', `<rect x="1" y="1" width="12" height="10" fill="#ffb74d" stroke="#c77800" stroke-width="1.2"/>`, 'onecube');
}
export function tensOnes(t, o) {
  return `<div class="tens-ones"><div class="tens">${tenBar().repeat(t)}</div><div class="ones">${oneCube().repeat(o)}</div></div>`;
}

// 十格框（2 列 × 5 格）
export function tenFrame(n, { color = '#ff8a3d', id = '' } = {}) {
  let s = '';
  for (let i = 0; i < 10; i++) {
    const x = (i % 5) * 22 + 2;
    const y = Math.floor(i / 5) * 22 + 2;
    s += `<rect x="${x}" y="${y}" width="22" height="22" fill="#fff" stroke="#90a4ae" stroke-width="1.5"/>`;
    if (i < n) s += `<circle class="tf-dot" data-i="${i}" cx="${x + 11}" cy="${y + 11}" r="8" fill="${color}"/>`;
  }
  return `<svg class="tenframe" ${id ? `id="${id}"` : ''} viewBox="0 0 114 48">${s}</svg>`;
}

// ---------- 平面形狀 ----------
export function shapePath(type, size = 40) {
  const s = size;
  switch (type) {
    case 'circle':
      return `<circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 2}"/>`;
    case 'triangle':
      return `<path d="M${s / 2} 2L${s - 2} ${s - 4}H2Z"/>`;
    case 'square':
      return `<rect x="4" y="4" width="${s - 8}" height="${s - 8}"/>`;
    case 'rect':
      return `<rect x="2" y="${s * 0.25}" width="${s - 4}" height="${s * 0.5}"/>`;
  }
  return '';
}
export function shape(type, { color = '#42a5f5', size = 60, rot = 0 } = {}) {
  return `<svg class="shape" viewBox="0 0 40 40" width="${size}" height="${size}" style="transform:rotate(${rot}deg)"><g fill="${color}" stroke="rgba(0,0,0,.45)" stroke-width="1.6" stroke-linejoin="round">${shapePath(type)}</g></svg>`;
}
export const SHAPE_NAME = { circle: '圓形', triangle: '三角形', square: '正方形', rect: '長方形' };

// ---------- 立體 ----------
export const SOLIDS = {
  ball: { name: '球', svg: `<circle cx="30" cy="32" r="22" fill="#ef5350" stroke="#8e1b1b" stroke-width="2"/><path d="M10 26Q30 40 50 26M14 44Q30 30 46 44" stroke="#fff" stroke-width="3" fill="none"/>` },
  can: { name: '罐子', svg: `<path d="M12 14V48A18 6 0 0 0 48 48V14" fill="#81d4fa" stroke="#0277bd" stroke-width="2"/><ellipse cx="30" cy="14" rx="18" ry="6" fill="#b3e5fc" stroke="#0277bd" stroke-width="2"/><rect x="12" y="24" width="36" height="12" fill="#fff59d"/>` },
  box: { name: '箱子', svg: `<path d="M10 22L30 12L50 22V44L30 54L10 44Z" fill="#d7a86e" stroke="#7a4f1d" stroke-width="2" stroke-linejoin="round"/><path d="M10 22L30 32L50 22M30 32V54" stroke="#7a4f1d" stroke-width="2" fill="none"/><path d="M30 32L50 22V44L30 54Z" fill="#b9874c"/>` },
  prism: { name: '三角積木', svg: `<path d="M8 50L22 14L38 20L52 50Z" fill="#aed581" stroke="#33691e" stroke-width="2" stroke-linejoin="round"/><path d="M22 14L24 50M8 50H24" stroke="#33691e" stroke-width="2" fill="none"/><path d="M22 14L38 20L52 50H24Z" fill="#8bc34a"/>` },
  conesolid: { name: '甜筒', svg: `<path d="M18 22L30 56L42 22Z" fill="#e0b46b" stroke="#8d5a1f" stroke-width="2" stroke-linejoin="round"/><circle cx="30" cy="18" r="13" fill="#f48fb1" stroke="#ad1457" stroke-width="2"/>` },
};
export function solid(kind, size = 70) {
  return `<svg class="solid" viewBox="0 0 60 60" width="${size}" height="${size}">${SOLIDS[kind].svg}</svg>`;
}

// ---------- 散佈的圖（數一數用） ----------
// list: [{html, x, y}] ，x/y 為百分比
export function scatter(list, cls = '') {
  return `<div class="scatter ${cls}">${list
    .map((it, i) => `<span class="sc" data-i="${i}" style="left:${it.x}%;top:${it.y}%;${it.rot ? `transform:translate(-50%,-50%) rotate(${it.rot}deg)` : ''}">${it.html}</span>`)
    .join('')}</div>`;
}
// 在 cols×rows 格子裡隨機挑位置並抖動
export function scatterSpots(rng, n, cols = 5, rows = 4) {
  const cells = rng.sample([...Array(cols * rows).keys()], n);
  return cells.map((c) => ({
    x: ((c % cols) + 0.5) * (100 / cols) + rng.int(-6, 6),
    y: (Math.floor(c / cols) + 0.5) * (100 / rows) + rng.int(-6, 6),
  }));
}

// 物品一排
export function itemRow(kind, n, o = {}) {
  let s = '';
  for (let i = 0; i < n; i++) s += `<span class="it">${icon(kind, { ...o, ci: o.ci ?? i % 5 })}</span>`;
  return `<div class="irow">${s}</div>`;
}
