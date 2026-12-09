// 三年級以上用到的插圖
const S = (vb, body, cls, extra = '') => `<svg class="${cls}" viewBox="${vb}" ${extra} aria-hidden="true">${body}</svg>`;

// ---------- 位值表 ----------
export const PLACES4 = ['千位', '百位', '十位', '個位'];
export function placeTable(n, { blank = false, hl = -1 } = {}) {
  const ds = String(n).padStart(4, ' ').split('');
  const head = PLACES4.map((p, i) => `<b class="${i === hl ? 'hl' : ''}">${p}</b>`).join('');
  const body = ds.map((d, i) => `<span class="pv-d${i === hl ? ' hl' : ''}" data-i="${i}">${blank || d === ' ' ? '' : d}</span>`).join('');
  return `<div class="pvt">${head}${body}</div>`;
}

// ---------- 有毫米刻度的尺 ----------
// max 公分；物品從 0（或 from）到 to（毫米）
export function rulerMM(max, { from = 0, to = null, color = '#42a5f5' } = {}) {
  const u = 36, pad = 14, W = max * u + pad * 2;
  let s = `<rect x="2" y="40" width="${W - 4}" height="50" rx="6" fill="#fff3c4" stroke="#c9a227" stroke-width="2"/>`;
  for (let mm = 0; mm <= max * 10; mm++) {
    const x = pad + (mm * u) / 10;
    const big = mm % 10 === 0, mid = mm % 5 === 0;
    s += `<line x1="${x}" y1="40" x2="${x}" y2="${big ? 60 : mid ? 53 : 48}" stroke="#5d4a00" stroke-width="${big ? 1.8 : 0.9}"/>`;
    if (big) s += `<text x="${x}" y="80" text-anchor="middle" font-size="14" font-weight="800" fill="#5d4a00">${mm / 10}</text>`;
  }
  if (to !== null) s += `<rect class="robj" x="${pad + (from * u) / 10}" y="12" width="${((to - from) * u) / 10}" height="20" rx="4" fill="${color}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>`;
  return S(`0 0 ${W} 94`, s, 'ruler mm', `data-u="${u}" data-pad="${pad}"`);
}

// ---------- 角 ----------
// 一個角：頂點在左下，一邊水平，另一邊轉 deg 度
export function angleSVG(deg, { arm = 70, arm2 = null, color = '#1565c0', size = 120, arc = true, rot = 0 } = {}) {
  const a2 = arm2 ?? arm;
  const r = (deg * Math.PI) / 180;
  const vx = 72, vy = 94;
  const x2 = vx + a2 * Math.cos(r), y2 = vy - a2 * Math.sin(r);
  let s = `<g transform="rotate(${rot} ${vx} ${vy})">`;
  if (arc) {
    if (deg === 90) s += `<path d="M${vx + 14} ${vy}V${vy - 14}H${vx}" fill="none" stroke="#e53935" stroke-width="2.5"/>`;
    else s += `<path d="M${vx + 18} ${vy}A18 18 0 0 0 ${vx + 18 * Math.cos(r)} ${vy - 18 * Math.sin(r)}" fill="none" stroke="#e53935" stroke-width="2.5"/>`;
  }
  s += `<path d="M${vx + arm} ${vy}L${vx} ${vy}L${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<circle cx="${vx}" cy="${vy}" r="4.5" fill="#37474f"/></g>`;
  return S('0 0 150 116', s, 'angsvg', `width="${size}" height="${(size * 116) / 150}"`);
}

// ---------- 量杯 ----------
export function beaker(maxMl, ml, { step = 100, color = '#4fc3f7', size = 120 } = {}) {
  const top = 14, bot = 134, h = bot - top;
  let s = `<path d="M24 8V134Q24 142 32 142H88Q96 142 96 134V8" fill="#f5fbff" stroke="#546e7a" stroke-width="3"/>`;
  const lvl = bot - (ml / maxMl) * h;
  s += `<path class="water" d="M27 ${lvl.toFixed(1)}H93V134Q93 139 88 139H32Q27 139 27 134Z" fill="${color}" opacity=".75"/>`;
  for (let v = step; v <= maxMl; v += step) {
    const y = bot - (v / maxMl) * h;
    const big = v % (step * 2) === 0 || step >= 200;
    s += `<line x1="96" y1="${y}" x2="${big ? 80 : 86}" y2="${y}" stroke="#37474f" stroke-width="2"/>`;
    if (big) s += `<text x="100" y="${y + 4}" font-size="11" font-weight="800" fill="#37474f">${v}</text>`;
  }
  s += `<text x="60" y="154" text-anchor="middle" font-size="11" font-weight="800" fill="#546e7a">毫公升</text>`;
  return S('0 0 130 160', s, 'beaker', `width="${size}"`);
}

// ---------- 秤（指針） ----------
// 一圈 maxG 公克
export function dialScale(g, { maxG = 1000, step = 100, size = 160 } = {}) {
  let s = `<rect x="20" y="150" width="160" height="24" rx="8" fill="#90a4ae"/><circle cx="100" cy="96" r="80" fill="#fff" stroke="#e53935" stroke-width="7"/>`;
  for (let v = 0; v < maxG; v += step / 2) {
    const a = (v / maxG) * Math.PI * 2;
    const big = v % step === 0;
    const r1 = big ? 60 : 66;
    s += `<line x1="${100 + r1 * Math.sin(a)}" y1="${96 - r1 * Math.cos(a)}" x2="${100 + 72 * Math.sin(a)}" y2="${96 - 72 * Math.cos(a)}" stroke="#37474f" stroke-width="${big ? 2.5 : 1.2}"/>`;
    if (big) s += `<text x="${100 + 46 * Math.sin(a)}" y="${96 - 46 * Math.cos(a) + 4}" text-anchor="middle" font-size="${v >= 1000 ? 10 : 12}" font-weight="800" fill="#37474f">${v}</text>`;
  }
  const a = (g / maxG) * 360;
  s += `<g class="needle" style="transform:rotate(${a}deg);transform-origin:100px 96px"><path d="M100 104L95 44L100 26L105 44Z" fill="#e53935" stroke="#b71c1c" stroke-width="1"/></g><circle cx="100" cy="96" r="6" fill="#37474f"/>`;
  s += `<text x="100" y="80" text-anchor="middle" font-size="11" font-weight="800" fill="#546e7a">公克</text>`;
  return S('0 0 200 180', s, 'dial', `width="${size}"`);
}

// ---------- 圓 ----------
// marks: [{kind:'r'|'d'|'x', label, ang}]
export function circleSVG(marks = [], { size = 160, r = 60 } = {}) {
  const c = 75;
  let s = `<circle cx="${c}" cy="${c}" r="${r}" fill="#e3f2fd" stroke="#1565c0" stroke-width="3"/>`;
  const pt = (ang, rr = r) => [c + rr * Math.cos((ang * Math.PI) / 180), c - rr * Math.sin((ang * Math.PI) / 180)];
  for (const m of marks) {
    let a, b;
    if (m.kind === 'r') { a = [c, c]; b = pt(m.ang); }
    else if (m.kind === 'd') { a = pt(m.ang); b = pt(m.ang + 180); }
    else if (m.kind === 'chord') { a = pt(m.ang); b = pt(m.ang + 110); }
    else { a = [c + 8, c + 4]; b = pt(m.ang, r * 0.75); }
    s += `<line class="seg" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${m.color || '#e53935'}" stroke-width="4" stroke-linecap="round"/>`;
    if (m.label) {
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      s += `<text x="${mx + 6}" y="${my - 6}" font-size="15" font-weight="900" fill="${m.color || '#e53935'}">${m.label}</text>`;
    }
  }
  s += `<circle cx="${c}" cy="${c}" r="3.5" fill="#263238"/>`;
  return S('0 0 150 150', s, 'circsvg', `width="${size}"`);
}

// ---------- 數線 ----------
// 從 0 到 1（或 to），分成 n 份；marks: {位置: 文字}
export function numLine(n, { to = 1, point = null, labels = {}, width = 300 } = {}) {
  const x0 = 20, x1 = 280, total = n * to;
  let s = `<line x1="${x0}" y1="40" x2="${x1}" y2="40" stroke="#37474f" stroke-width="3"/>`;
  for (let i = 0; i <= total; i++) {
    const x = x0 + ((x1 - x0) * i) / total;
    const whole = i % n === 0;
    s += `<line x1="${x}" y1="${whole ? 28 : 33}" x2="${x}" y2="${whole ? 52 : 47}" stroke="#37474f" stroke-width="${whole ? 3 : 2}"/>`;
    if (whole) s += `<text x="${x}" y="72" text-anchor="middle" font-size="16" font-weight="900" fill="#37474f">${i / n}</text>`;
    if (labels[i] != null) s += `<text x="${x}" y="20" text-anchor="middle" font-size="13" font-weight="900" fill="#1565c0">${labels[i]}</text>`;
  }
  if (point != null) {
    const x = x0 + ((x1 - x0) * point) / total;
    s += `<path class="npt" d="M${x} 38l-8 -16h16z" fill="#e53935"/>`;
  }
  return S('0 0 300 80', s, 'nline', `width="${width}"`);
}

// ---------- 表格 ----------
export function tableHTML(head, rows, { cap = '' } = {}) {
  const th = head.map((h) => `<th>${h}</th>`).join('');
  const tr = rows.map((r, i) => `<tr>${r.map((c, j) => (j === 0 ? `<th data-r="${i}">${c}</th>` : `<td data-r="${i}" data-c="${j}">${c}</td>`)).join('')}</tr>`).join('');
  return `<div class="tbl">${cap ? `<div class="tbl-cap">${cap}</div>` : ''}<table><tr>${th}</tr>${tr}</table></div>`;
}

// ---------- 一天的時間線（24 時制） ----------
export function dayLine(marks = []) {
  const x0 = 12, x1 = 348, u = (x1 - x0) / 24;
  let s = `<rect x="${x0}" y="26" width="${u * 6}" height="16" fill="#3949ab"/><rect x="${x0 + u * 6}" y="26" width="${u * 12}" height="16" fill="#ffe082"/><rect x="${x0 + u * 18}" y="26" width="${u * 6}" height="16" fill="#3949ab"/>`;
  s += `<text x="${x0 + u * 12}" y="38" text-anchor="middle" font-size="10" font-weight="900" fill="#6d4c00">白天</text>`;
  for (let h = 0; h <= 24; h++) {
    const x = x0 + h * u;
    s += `<line x1="${x}" y1="42" x2="${x}" y2="${h % 6 === 0 ? 52 : 47}" stroke="#37474f" stroke-width="${h % 6 === 0 ? 2 : 1}"/>`;
    if (h % 3 === 0) s += `<text x="${x}" y="64" text-anchor="middle" font-size="11" font-weight="800" fill="#37474f">${h}</text>`;
  }
  for (const m of marks) {
    const x = x0 + m.h * u;
    s += `<path d="M${x} 24l-6 -10h12z" fill="${m.color || '#e53935'}"/><text x="${x + (m.anchor === 'end' ? -4 : m.anchor === 'start' ? 4 : 0)}" y="11" text-anchor="${m.anchor || 'middle'}" font-size="10" font-weight="900" fill="${m.color || '#e53935'}">${m.label || ''}</text>`;
  }
  return S('0 0 360 70', s, 'dayline', 'width="340"');
}
