// 四年級以上用到的插圖
const S = (vb, body, cls, extra = '') => `<svg class="${cls}" viewBox="${vb}" ${extra} aria-hidden="true">${body}</svg>`;
const f1 = (v) => (Math.round(v * 10) / 10).toString();

// ---------- 多位數的位值表 ----------
export const PLACES8 = ['千萬位', '百萬位', '十萬位', '萬位', '千位', '百位', '十位', '個位'];
export const PLACES_DEC = ['十位', '個位', '十分位', '百分位'];
// digits：要放進去的字（陣列，空字串代表空格）；places：表頭
export function placeTableN(digits, places, { hl = -1, dotAfter = -1 } = {}) {
  const n = places.length;
  const head = places.map((p, i) => `<b class="${i === hl ? 'hl' : ''}">${p}</b>`).join('');
  const body = digits.map((d, i) => `<span class="pv-d${i === hl ? ' hl' : ''}${i === dotAfter ? ' dotr' : ''}" data-i="${i}">${d}</span>`).join('');
  return `<div class="pvtn" style="grid-template-columns:repeat(${n},minmax(0,1fr));width:${n > 4 ? n * 42 : n * 66}px">${head}${body}</div>`;
}

// ---------- 量角器 ----------
// side 'R'：角的一邊在右邊 0 度上（看內圈）；'L'：在左邊（看外圈）
export function protractor(deg, { side = 'R', size = 300, ray = true } = {}) {
  const cx = 110, cy = 112, R = 100;
  let s = `<path d="M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}Z" fill="#e3f2fd" fill-opacity=".85" stroke="#1565c0" stroke-width="2"/>`;
  s += `<path d="M${cx - 52} ${cy}A52 52 0 0 1 ${cx + 52} ${cy}" fill="none" stroke="#90caf9" stroke-width="1.5"/>`;
  for (let a = 0; a <= 180; a += 5) {
    const r = (a * Math.PI) / 180, big = a % 10 === 0;
    const c = Math.cos(r), sn = Math.sin(r);
    s += `<line x1="${f1(cx + R * c)}" y1="${f1(cy - R * sn)}" x2="${f1(cx + (big ? R - 9 : R - 5) * c)}" y2="${f1(cy - (big ? R - 9 : R - 5) * sn)}" stroke="#0d47a1" stroke-width="${big ? 1.4 : 0.8}"/>`;
    if (big && a % 10 === 0) {
      // 外圈：從左邊 0 開始；內圈：從右邊 0 開始
      const edge = a === 0 || a === 180;
      const ty = (rr) => f1(edge ? cy - 4 : cy - rr * sn + 2.5);
      s += `<text x="${f1(cx + (R - 15) * c)}" y="${ty(R - 15)}" text-anchor="middle" font-size="7" font-weight="800" fill="#c62828">${180 - a}</text>`;
      s += `<text x="${f1(cx + (R - 31) * c)}" y="${ty(R - 31)}" text-anchor="middle" font-size="6.2" font-weight="800" fill="#1565c0">${a}</text>`;
    }
  }
  s += `<line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="#0d47a1" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="3" fill="#0d47a1"/>`;
  if (ray) {
    const base = side === 'R' ? 0 : 180;
    const other = side === 'R' ? deg : 180 - deg;
    const pt = (a, L) => [cx + L * Math.cos((a * Math.PI) / 180), cy - L * Math.sin((a * Math.PI) / 180)];
    const [bx, by] = pt(base, 106), [ox, oy] = pt(other, 106);
    s += `<path class="angarc" d="M${f1(cx + 20 * Math.cos((base * Math.PI) / 180))} ${cy}A20 20 0 0 ${side === 'R' ? 0 : 1} ${f1(pt(other, 20)[0])} ${f1(pt(other, 20)[1])}" fill="none" stroke="#e53935" stroke-width="2.5"/>`;
    s += `<line class="ray0" x1="${cx}" y1="${cy}" x2="${f1(bx)}" y2="${f1(by)}" stroke="#2e7d32" stroke-width="3.5" stroke-linecap="round"/>`;
    s += `<line class="ray1" x1="${cx}" y1="${cy}" x2="${f1(ox)}" y2="${f1(oy)}" stroke="#2e7d32" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  return S('0 0 220 120', s, 'protr', `width="${size}"`);
}

// ---------- 三角形 ----------
const TRI = {
  acute: [[22, 104], [142, 104], [74, 16]],
  right: [[30, 104], [140, 104], [30, 22]],
  obtuse: [[62, 104], [150, 104], [12, 44]],
  equi: [[30, 104], [130, 104], [80, 17.4]],
  iso: [[40, 104], [120, 104], [80, 14]],
};
export function triSVG(kind, { size = 150, color = '#ffcc80', labels = null } = {}) {
  const p = TRI[kind];
  let s = `<polygon points="${p.map((q) => q.join(',')).join(' ')}" fill="${color}" stroke="#5d4037" stroke-width="3" stroke-linejoin="round"/>`;
  if (kind === 'right') s += `<path d="M${p[0][0] + 13} ${p[0][1]}V${p[0][1] - 13}H${p[0][0]}" fill="none" stroke="#e53935" stroke-width="2.5"/>`;
  if (labels) {
    // labels：三個邊的文字，依序是 底邊、右邊、左邊
    const mid = (a, b, dx, dy) => [(a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy];
    const pos = [mid(p[0], p[1], 0, 14), mid(p[1], p[2], 10, 0), mid(p[2], p[0], -10, 0)];
    const anc = ['middle', 'start', 'end'];
    labels.forEach((t, i) => t && (s += `<text x="${f1(pos[i][0])}" y="${f1(pos[i][1] + (i ? 4 : 2))}" text-anchor="${anc[i]}" font-size="15" font-weight="900" fill="#37474f">${t}</text>`));
  }
  return S('-50 0 260 124', s, 'trisvg', `width="${size}"`);
}

// ---------- 長條圖 ----------
// cats：類別名稱；vals：數值；step：一格代表多少
export function barChart(cats, vals, { step = 10, unit = '', title = '', width = 320 } = {}) {
  const top = Math.ceil(Math.max(...vals) / step) * step + step;
  const L = 36, B = 160, T = 26, Rt = 292, H = B - T;
  const y = (v) => B - (v / top) * H;
  let s = '';
  for (let v = 0; v <= top; v += step) {
    s += `<line x1="${L}" y1="${f1(y(v))}" x2="${Rt}" y2="${f1(y(v))}" stroke="${v ? '#cfd8dc' : '#37474f'}" stroke-width="${v ? 1 : 2}"/>`;
    s += `<text x="${L - 5}" y="${f1(y(v) + 4)}" text-anchor="end" font-size="11" font-weight="800" fill="#455a64">${v}</text>`;
  }
  const n = cats.length, w = (Rt - L) / n;
  const COL = ['#42a5f5', '#ef5350', '#ffb300', '#66bb6a', '#ab47bc', '#ff7043'];
  cats.forEach((c, i) => {
    const x = L + i * w + w * 0.2;
    s += `<rect class="bc" data-i="${i}" x="${f1(x)}" y="${f1(y(vals[i]))}" width="${f1(w * 0.6)}" height="${f1(B - y(vals[i]))}" fill="${COL[i % COL.length]}" stroke="rgba(0,0,0,.3)"/>`;
    s += `<text x="${f1(x + w * 0.3)}" y="${B + 16}" text-anchor="middle" font-size="12" font-weight="900" fill="#37474f">${c}</text>`;
  });
  s += `<line x1="${L}" y1="${T - 4}" x2="${L}" y2="${B}" stroke="#37474f" stroke-width="2"/>`;
  if (unit) s += `<text x="${L - 4}" y="13" text-anchor="end" font-size="11" font-weight="800" fill="#546e7a">(${unit})</text>`;
  if (title) s += `<text x="${(L + Rt) / 2}" y="9" text-anchor="middle" font-size="11" font-weight="900" fill="#37474f">${title}</text>`;
  return S('0 0 300 182', s, 'chart', `width="${width}"`);
}

// ---------- 折線圖 ----------
export function lineChart(labels, vals, { step = 5, min = 0, unit = '', width = 320 } = {}) {
  const top = Math.ceil(Math.max(...vals) / step) * step + step;
  const L = 36, B = 160, T = 26, Rt = 290, H = B - T;
  const y = (v) => B - ((v - min) / (top - min)) * H;
  let s = '';
  for (let v = min; v <= top; v += step) {
    s += `<line x1="${L}" y1="${f1(y(v))}" x2="${Rt}" y2="${f1(y(v))}" stroke="${v > min ? '#cfd8dc' : '#37474f'}" stroke-width="${v > min ? 1 : 2}"/>`;
    s += `<text x="${L - 5}" y="${f1(y(v) + 4)}" text-anchor="end" font-size="11" font-weight="800" fill="#455a64">${v}</text>`;
  }
  const n = labels.length, w = (Rt - L) / n;
  const xs = labels.map((_, i) => L + w * (i + 0.5));
  labels.forEach((t, i) => {
    s += `<line x1="${f1(xs[i])}" y1="${T}" x2="${f1(xs[i])}" y2="${B}" stroke="#eceff1"/>`;
    s += `<text x="${f1(xs[i])}" y="${B + 16}" text-anchor="middle" font-size="11" font-weight="900" fill="#37474f">${t}</text>`;
  });
  s += `<polyline class="lpath" points="${vals.map((v, i) => `${f1(xs[i])},${f1(y(v))}`).join(' ')}" fill="none" stroke="#e53935" stroke-width="3" stroke-linejoin="round"/>`;
  vals.forEach((v, i) => (s += `<circle class="lp" data-i="${i}" cx="${f1(xs[i])}" cy="${f1(y(v))}" r="5" fill="#fff" stroke="#e53935" stroke-width="3"/>`));
  s += `<line x1="${L}" y1="${T - 4}" x2="${L}" y2="${B}" stroke="#37474f" stroke-width="2"/>`;
  if (unit) s += `<text x="${L - 4}" y="13" text-anchor="end" font-size="11" font-weight="800" fill="#546e7a">(${unit})</text>`;
  if (min > 0) s += `<path d="M${L - 5} ${B - 8}l10 -4M${L - 5} ${B - 3}l10 -4" stroke="#37474f" stroke-width="1.5"/>`;
  return S('0 0 300 182', s, 'chart', `width="${width}"`);
}

// ---------- 直線（垂直與平行） ----------
// lines：[{ang, off, label, color}]，ang 是角度，off 是離中心的距離
export function linesFig(lines, { size = 240, grid = true } = {}) {
  const W = 220, H = 160, cx = W / 2, cy = H / 2;
  let s = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="8" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  if (grid) for (let x = 20; x < W; x += 20) s += `<line x1="${x}" y1="2" x2="${x}" y2="${H - 2}" stroke="#eceff1"/>`;
  if (grid) for (let yy = 20; yy < H; yy += 20) s += `<line x1="2" y1="${yy}" x2="${W - 2}" y2="${yy}" stroke="#eceff1"/>`;
  const clip = (px, py, dx, dy, m) => {
    let t0 = -1e9, t1 = 1e9;
    const lim = [[px, dx, m, W - m], [py, dy, m, H - m]];
    for (const [p, d, lo, hi] of lim) {
      if (Math.abs(d) < 1e-9) continue;
      const a = (lo - p) / d, b = (hi - p) / d;
      t0 = Math.max(t0, Math.min(a, b));
      t1 = Math.min(t1, Math.max(a, b));
    }
    return [t0, t1];
  };
  const placed = [];
  lines.forEach((l, i) => {
    const r = (l.ang * Math.PI) / 180, dx = Math.cos(r), dy = -Math.sin(r);
    const px = cx - dy * l.off, py = cy + dx * l.off;
    const [t0, t1] = clip(px, py, dx, dy, 6);
    const [u0, u1] = clip(px, py, dx, dy, 18);
    // 名字寫在離其他名字比較遠的那一端，比較不會疊在一起
    const end = (u) => [px + dx * u - dy * 10, py + dy * u + dx * 10];
    const far = (u) => Math.min(1e9, ...placed.map(([x, y]) => Math.hypot(x - end(u)[0], y - end(u)[1])));
    const ue = far(u0) >= far(u1) ? u0 : u1;
    placed.push(end(ue));
    s += `<line class="ln" data-i="${i}" x1="${f1(px + dx * t0)}" y1="${f1(py + dy * t0)}" x2="${f1(px + dx * t1)}" y2="${f1(py + dy * t1)}" stroke="${l.color || '#37474f'}" stroke-width="3.5" stroke-linecap="round"/>`;
    if (l.label) s += `<text class="lnl" x="${f1(px + dx * ue - dy * 10)}" y="${f1(py + dy * ue + dx * 10 + 5)}" text-anchor="middle" font-size="15" font-weight="900" fill="${l.color || '#37474f'}">${l.label}</text>`;
  });
  return S(`0 0 ${W} ${H}`, s, 'linesfig', `width="${size}"`);
}

// ---------- 四邊形 ----------
const QUAD = {
  square: [[50, 20], [120, 20], [120, 90], [50, 90]],
  rect: [[20, 30], [150, 30], [150, 90], [20, 90]],
  rhombus: [[85, 10], [140, 55], [85, 100], [30, 55]],
  para: [[50, 25], [160, 25], [130, 90], [20, 90]],
  trap: [[55, 25], [120, 25], [155, 90], [15, 90]],
  kite: [[85, 10], [125, 45], [85, 100], [45, 45]],
};
export const QUAD_NAME = { square: '正方形', rect: '長方形', rhombus: '菱形', para: '平行四邊形', trap: '梯形', kite: '箏形' };
export function quadSVG(kind, { size = 120, color = '#a5d6a7' } = {}) {
  const p = QUAD[kind];
  let s = `<polygon class="qd" points="${p.map((q) => q.join(',')).join(' ')}" fill="${color}" stroke="#2e7d32" stroke-width="3" stroke-linejoin="round"/>`;
  if (kind === 'square' || kind === 'rect') s += `<path d="M${p[3][0] + 11} ${p[3][1]}V${p[3][1] - 11}H${p[3][0]}" fill="none" stroke="#e53935" stroke-width="2"/>`;
  return S('0 0 175 110', s, 'quadsvg', `width="${size}"`);
}

// ---------- L 形（大長方形缺一角） ----------
// W×H 的長方形，右上角挖掉 w×h；u 是一公尺畫多長
export function lShape(W, H, w, h, { unit = '公尺', size = 250, cut = true } = {}) {
  const u = Math.min(150 / W, 100 / H), x0 = 56, y0 = 16;
  const X = (v) => f1(x0 + v * u), Y = (v) => f1(y0 + v * u);
  const pts = cut ? [[0, 0], [W - w, 0], [W - w, h], [W, h], [W, H], [0, H]] : [[0, 0], [W, 0], [W, H], [0, H]];
  let s = `<polygon class="lsh" points="${pts.map(([a, b]) => `${X(a)},${Y(b)}`).join(' ')}" fill="#c5e1a5" stroke="#33691e" stroke-width="2.5" stroke-linejoin="round"/>`;
  const t = (x, y, txt, anc = 'middle') => (s += `<text x="${x}" y="${y}" text-anchor="${anc}" font-size="12" font-weight="900" fill="#263238">${txt}</text>`);
  t(X(W / 2), f1(y0 + H * u + 14), `${W} ${unit}`);
  t(f1(x0 - 4), Y(H / 2), `${H} ${unit}`, 'end');
  if (cut) {
    t(X((W - w) / 2), f1(y0 - 3), `${W - w} ${unit}`);
    t(f1(x0 + W * u + 4), Y(h + (H - h) / 2), `${H - h} ${unit}`, 'start');
  }
  return S(`0 0 ${x0 * 2 + W * u + 10} ${y0 + H * u + 24}`, s, 'lshape', `width="${size}"`);
}

// ---------- 百格板（小數） ----------
export function hundredGrid(k, { size = 130, color = '#ff8a3d' } = {}) {
  let s = '';
  for (let i = 0; i < 100; i++) {
    const c = Math.floor(i / 10), r = i % 10; // 一行一行塗：一行是 0.1
    s += `<rect class="hg" data-i="${i}" x="${2 + c * 10}" y="${2 + r * 10}" width="10" height="10" fill="${i < k ? color : '#fff'}" stroke="#90a4ae" stroke-width=".6"/>`;
  }
  s += `<rect x="2" y="2" width="100" height="100" fill="none" stroke="#37474f" stroke-width="2"/>`;
  return S('0 0 104 104', s, 'hgrid', `width="${size}"`);
}
