import { WORLD, ZONES, COMPS, LINKS, compById, linkById, PROBE_TRACES } from './layout.js';
import { PROMPT, REPLY } from './timeline.js';

const NS = 'http://www.w3.org/2000/svg';
export const COL = { up: '#22f3ff', dn: '#ffb23d', other: '#9a8cff' };

// ---------- 幾何 ----------
export function polyLen(pts) {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
}
export function pointAt(pts, s) {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const l = Math.hypot(x1 - x0, y1 - y0);
    if (s <= l || i === pts.length - 1) {
      const f = l ? Math.min(1, Math.max(0, s / l)) : 0;
      return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, ang: Math.atan2(y1 - y0, x1 - x0) };
    }
    s -= l;
  }
  const p = pts[pts.length - 1];
  return { x: p[0], y: p[1], ang: 0 };
}
function subPath(pts, s0, s1) {
  const out = [];
  const a = pointAt(pts, s0);
  out.push([a.x, a.y]);
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    acc += l;
    if (acc > s0 && acc < s1) out.push(pts[i]);
  }
  const b = pointAt(pts, s1);
  out.push([b.x, b.y]);
  return out;
}
function offsetPts(pts, d) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let nx = 0, ny = 0, k = 0;
    const seg = (q0, q1) => { const dx = q1[0] - q0[0], dy = q1[1] - q0[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    if (i > 0) { const s = seg(a, p); nx += s[0]; ny += s[1]; k++; }
    if (i < n - 1) { const s = seg(p, b); nx += s[0]; ny += s[1]; k++; }
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    let scale = 1;
    if (i > 0 && i < n - 1) { const s = seg(a, p); const dot = s[0] * nx + s[1] * ny; scale = 1 / Math.max(0.5, dot); }
    out.push([p[0] + nx * d * scale, p[1] + ny * d * scale]);
  }
  return out;
}
const dStr = (pts) => 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

const laneCache = new Map();
export function lane(linkId, dir) {
  const key = linkId + (dir > 0 ? '+' : '-');
  if (laneCache.has(key)) return laneCache.get(key);
  const L = linkById[linkId];
  let pts = L.pts.map((p) => p.slice());
  if (dir < 0) pts.reverse();
  const off = L.media === 'radio' ? 0 : L.media === 'chip' ? 3 : 6;
  pts = offsetPts(pts, off);
  const len = polyLen(pts);
  const from = compById[dir > 0 ? L.a : L.b], to = compById[dir > 0 ? L.b : L.a];
  const v = { pts, len, d: dStr(pts), media: L.media, from, to, link: L };
  laneCache.set(key, v);
  return v;
}

export class World {
  constructor(svg, mini) {
    this.svg = svg;
    this.mini = mini;
    this.cam = { x: 0, y: 0, w: WORLD.w, h: WORLD.h };
    this.target = { ...this.cam };
    this.mode = 'wired';
    this.compEls = {};
    this.monitorKey = '';
    this.build();
    this.buildMini();
  }

  build() {
    const s = this.svg;
    s.setAttribute('viewBox', `0 0 ${WORLD.w} ${WORLD.h}`);
    s.innerHTML = `<defs>
      <pattern id="pcbgrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="rgba(80,200,160,.08)" stroke-width="1"/></pattern>
      <pattern id="dcgrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="rgba(255,138,216,.06)" stroke-width="1"/></pattern>
      <linearGradient id="ocean" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06203a"/><stop offset="1" stop-color="#031022"/></linearGradient>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="glow2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
    </defs>`;
    this.root = el('g', { id: 'worldRoot' }, s);
    const gz = el('g', { class: 'zones' }, this.root);
    for (const z of ZONES) {
      const fill = z.kind === 'board' ? '#071712' : z.kind === 'ocean' ? 'url(#ocean)' : z.kind === 'server' ? '#0d0a18' : 'rgba(255,255,255,.015)';
      el('rect', { x: z.x, y: z.y, width: z.w, height: z.h, rx: z.kind === 'board' ? 14 : 28, fill, stroke: z.kind === 'board' ? '#1f6b52' : z.kind === 'ocean' ? '#12416b' : 'rgba(150,170,220,.25)', 'stroke-width': z.kind ? 3 : 2, 'stroke-dasharray': z.kind ? '' : '14 10' }, gz);
      if (z.kind === 'board') el('rect', { x: z.x, y: z.y, width: z.w, height: z.h, rx: 14, fill: 'url(#pcbgrid)' }, gz);
      if (z.id === 'z-dc') el('rect', { x: z.x, y: z.y, width: z.w, height: z.h, rx: 28, fill: 'url(#dcgrid)' }, gz);
      if (z.kind === 'ocean') {
        for (let i = 0; i < 9; i++) el('path', { d: `M${z.x + 20} ${z.y + 120 + i * 120} q 40 -14 80 0 t 80 0 t 80 0`, fill: 'none', stroke: 'rgba(80,160,255,.12)', 'stroke-width': 3 }, gz);
      }
      const t = el('text', { x: z.x + 22, y: z.y + 40, class: 'zlabel' + (z.kind === 'board' ? ' zboard' : '') }, gz);
      t.textContent = z.label;
      if (z.sub) { const t2 = el('text', { x: z.x + 22, y: z.y + 66, class: 'zsub' }, gz); t2.textContent = z.sub; }
    }
    // 連線底圖
    this.gLinks = el('g', { class: 'links' }, this.root);
    this.linkEls = {};
    for (const L of LINKS) {
      const g = el('g', { class: 'link m-' + L.media + (L.mode ? ' mode-' + L.mode : ''), 'data-link': L.id }, this.gLinks);
      const d = dStr(L.pts);
      if (L.media === 'trace') {
        el('path', { d: dStr(offsetPts(L.pts, 2.6)), class: 'cu' }, g);
        el('path', { d: dStr(offsetPts(L.pts, -2.6)), class: 'cu' }, g);
      } else if (L.media === 'bus') {
        for (let k = -3; k <= 3; k++) el('path', { d: dStr(offsetPts(L.pts, k * 4)), class: 'cu' }, g);
      } else if (L.media === 'radio') {
        el('path', { d, class: 'radioguide' }, g);
      } else if (L.media === 'fiber') {
        el('path', { d, class: 'fib0' }, g);
        el('path', { d, class: 'fib1' }, g);
      } else if (L.media === 'nvlink') {
        for (let k = -2; k <= 2; k++) el('path', { d: dStr(offsetPts(L.pts, k * 7)), class: 'nvl' }, g);
      } else if (L.media === 'chip') {
        el('path', { d, class: 'chipln' }, g);
      } else {
        el('path', { d, class: 'cab0' }, g);
        el('path', { d, class: 'cab1' }, g);
      }
      if (PROBE_TRACES[L.id]) {
        g.classList.add('probeable');
        el('path', { d, class: 'hit' }, g);
      }
      this.linkEls[L.id] = g;
    }
    // 元件
    this.gComps = el('g', { class: 'comps' }, this.root);
    for (const c of COMPS) this.drawComp(c);
    // 標記：分岔點與匯合點
    const gm = el('g', { class: 'marks' }, this.root);
    this.mark(gm, 1256, 742, '分岔點：有線／Wi‑Fi');
    this.mark(gm, 2030, 1226, '匯合點');
    // 動態層
    this.gActive = el('g', { class: 'active' }, this.root);
    this.gFx = el('g', { class: 'fx' }, this.root);
    this.gTags = el('g', { class: 'tags' }, this.root);
  }

  mark(g, x, y, text) {
    const w = text.length * 15 + 26;
    const m = el('g', { class: 'mark' }, g);
    el('rect', { x: x - 6, y: y - 22, width: w, height: 32, rx: 16 }, m);
    const t = el('text', { x: x + 8, y: y }, m);
    t.textContent = '◆ ' + text;
  }

  drawComp(c) {
    const g = el('g', { class: 'comp k-' + c.kind + (c.mode ? ' mode-' + c.mode : ''), 'data-comp': c.id }, this.gComps);
    const { x, y, w, h } = c;
    const glow = el('rect', { x: x - 6, y: y - 6, width: w + 12, height: h + 12, rx: 14, class: 'cglow' }, g);
    if (c.kind === 'monitor') {
      el('rect', { x, y, width: w, height: h, rx: 16, class: 'mon' }, g);
      el('rect', { x: x + 16, y: y + 16, width: w - 32, height: h - 52, rx: 6, class: 'screen' }, g);
      el('rect', { x: x + w / 2 - 40, y: y + h, width: 80, height: 40, class: 'stand' }, g);
      el('rect', { x: x + w / 2 - 110, y: y + h + 36, width: 220, height: 14, rx: 7, class: 'stand' }, g);
      this.screenG = el('g', { class: 'screenui' }, g);
      this.screenBox = { x: x + 16, y: y + 16, w: w - 32, h: h - 52 };
    } else if (c.kind === 'keyboard') {
      el('rect', { x, y, width: w, height: h, rx: 14, class: 'kb' }, g);
      for (let r = 0; r < 4; r++) for (let k = 0; k < 12; k++) {
        if (r >= 2 && k >= 10) continue;
        el('rect', { x: x + 16 + k * 34, y: y + 70 + r * 24, width: 28, height: 19, rx: 3, class: 'key' }, g);
      }
      el('rect', { x: x + 16, y: y + 16, width: 360, height: 44, rx: 6, class: 'kbm' }, g);
      const t = el('text', { x: x + 30, y: y + 45, class: 'clabel small' }, g); t.textContent = '鍵盤：按鍵矩陣';
    } else if (c.kind === 'key') {
      this.enterG = el('g', { class: 'enterkey' }, g);
      el('rect', { x, y, width: w, height: h, rx: 8, class: 'keybig' }, this.enterG);
      const t = el('text', { x: x + w / 2, y: y + h / 2 + 8, class: 'clabel', 'text-anchor': 'middle' }, this.enterG); t.textContent = 'Enter ↵';
    } else if (c.kind === 'dram') {
      const n = w > 110 ? 2 : 1, sw = n === 2 ? (w - 14) / 2 : w;
      for (let i = 0; i < n; i++) {
        el('rect', { x: x + i * (sw + 14), y, width: sw, height: h, rx: 4, class: 'dimm' }, g);
        for (let k = 0; k < 6; k++) el('rect', { x: x + i * (sw + 14) + 8, y: y + 20 + k * (h - 40) / 6, width: sw - 16, height: (h - 40) / 6 - 10, rx: 2, class: 'dchip' }, g);
      }
      this.label(g, c, x + w / 2, y + h + 26, true);
    } else if (c.kind === 'antenna') {
      el('path', { d: `M${x + w / 2} ${y + h} L${x + w / 2} ${y - 50}`, class: 'antstick' }, g);
      el('path', { d: `M${x + 8} ${y + h} L${x + w - 8} ${y + h} L${x + w / 2} ${y + 20}Z`, class: 'antbase' }, g);
      this.label(g, c, x + w / 2 + 50, y + 10, false);
    } else if (c.kind === 'ocean') {
      // 無
    } else {
      const cls = { cpu: 'cpu', gpu: 'gpu', pch: 'chipbig', chip: 'chip', sub: 'sub', port: 'port', device: 'dev', router: 'dev', soft: 'soft', small: 'chip' }[c.kind] || 'chip';
      el('rect', { x, y, width: w, height: h, rx: c.kind === 'soft' ? 12 : 8, class: 'cbox ' + cls }, g);
      if (c.kind === 'cpu' || c.kind === 'chip' || c.kind === 'pch' || c.kind === 'gpu') {
        // 針腳
        const pins = el('g', { class: 'pins' }, g);
        const n = Math.max(3, Math.floor(w / 16));
        for (let i = 1; i < n; i++) {
          el('rect', { x: x + (i * w) / n - 2, y: y - 6, width: 4, height: 6 }, pins);
          el('rect', { x: x + (i * w) / n - 2, y: y + h, width: 4, height: 6 }, pins);
        }
      }
      if (c.kind === 'cpu') el('rect', { x: x + w * 0.22, y: y + h * 0.36, width: w * 0.56, height: h * 0.44, rx: 4, class: 'die' }, g);
      if (c.kind === 'gpu') {
        el('rect', { x: x + 60, y: y + 90, width: w - 120, height: h - 150, rx: 6, class: 'die' }, g);
        const hb = [[x + 14, y + 90], [x + 14, y + 170], [x + w - 50, y + 90], [x + w - 50, y + 170]];
        for (const [hx, hy] of hb) {
          el('rect', { x: hx, y: hy, width: 36, height: 66, rx: 3, class: 'hbm' }, g);
          const t = el('text', { x: hx + 18, y: hy + 40, class: 'tiny', 'text-anchor': 'middle' }, g); t.textContent = 'HBM';
        }
        const t = el('text', { x: x + w / 2, y: y + 190, class: 'tiny', 'text-anchor': 'middle' }, g); t.textContent = '運算單元';
      }
      if (c.kind === 'device' || c.kind === 'router') {
        for (let i = 0; i < 4; i++) el('circle', { cx: x + w - 18 - i * 14, cy: y + h - 14, r: 4, class: 'led' }, g);
      }
      if (c.kind === 'device' && c.id === 'router') {
        el('path', { d: `M${x + 60} ${y} L${x + 50} ${y - 70} M${x + 130} ${y} L${x + 140} ${y - 70}`, class: 'antstick' }, g);
      }
      const big = ['router', 'pch', 'cpu', 'gpu1', 'gpu0', 'hcpu'].includes(c.id) || c.kind === 'device' && c.id === 'router';
      if (c.id === 'router' || c.id === 'pch') this.label(g, c, x + 14, y + 30, false, 'left');
      else if (c.kind === 'cpu') this.label(g, c, x + w / 2, y + 38, true);
      else if (c.kind === 'gpu') this.label(g, c, x + w / 2, y + 40, true);
      else this.label(g, c, x + w / 2, y + h / 2 + (c.sub ? -4 : 7), true);
      void big;
    }
    this.compEls[c.id] = { g, glow };
  }

  label(g, c, x, y, center, align) {
    const t = el('text', { x, y, class: 'clabel' + (c.kind === 'sub' || c.kind === 'small' || c.w < 100 ? ' small' : ''), 'text-anchor': center ? 'middle' : 'start' }, g);
    t.textContent = c.label;
    if (c.sub) {
      const t2 = el('text', { x, y: y + 22, class: 'csub', 'text-anchor': center ? 'middle' : 'start' }, g);
      t2.textContent = c.sub;
    }
    void align;
  }

  buildMini() {
    const m = this.mini;
    m.setAttribute('viewBox', `0 0 ${WORLD.w} ${WORLD.h}`);
    let h = '';
    for (const z of ZONES) h += `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="30" class="mz ${z.kind || ''}"/>`;
    for (const L of LINKS) h += `<path d="${dStr(L.pts)}" class="ml${L.mode ? ' mode-' + L.mode : ''}"/>`;
    for (const c of COMPS) if (!c.parent) h += `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" class="mc${c.mode ? ' mode-' + c.mode : ''}"/>`;
    h += '<g id="miniDots"></g><rect id="miniView" x="0" y="0" width="10" height="10"/>';
    m.innerHTML = h;
    this.miniDots = m.querySelector('#miniDots');
    this.miniView = m.querySelector('#miniView');
  }

  setMode(mode) {
    this.mode = mode;
    this.svg.classList.toggle('wifi', mode === 'wifi');
    this.svg.classList.toggle('wired', mode !== 'wifi');
    this.mini.classList.toggle('wifi', mode === 'wifi');
    this.mini.classList.toggle('wired', mode !== 'wifi');
  }

  // ---------- 相機 ----------
  fitRect(ids, pad = 90) {
    if (!ids || ids[0] === 'all') return { x: 0, y: 0, w: WORLD.w, h: WORLD.h };
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const id of ids) {
      const c = compById[id];
      if (!c) continue;
      x0 = Math.min(x0, c.x); y0 = Math.min(y0, c.y); x1 = Math.max(x1, c.x + c.w); y1 = Math.max(y1, c.y + c.h);
    }
    return { x: x0 - pad, y: y0 - pad - 30, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 + 30 };
  }
  aspectFix(r, el = this.svg) {
    const W = el.clientWidth || 1, H = el.clientHeight || 1, a = W / H;
    let { x, y, w, h } = r;
    if (w / h < a) { const nw = h * a; x -= (nw - w) / 2; w = nw; } else { const nh = w / a; y -= (nh - h) / 2; h = nh; }
    return { x, y, w, h };
  }
  stepCam(dt, snap) {
    const t = this.aspectFix(this.target);
    const k = snap ? 1 : 1 - Math.exp(-dt * 3.2);
    for (const key of ['x', 'y', 'w', 'h']) this.cam[key] += (t[key] - this.cam[key]) * k;
    const c = this.cam;
    this.svg.setAttribute('viewBox', `${c.x.toFixed(1)} ${c.y.toFixed(1)} ${c.w.toFixed(1)} ${c.h.toFixed(1)}`);
    this.miniView.setAttribute('x', c.x); this.miniView.setAttribute('y', c.y);
    this.miniView.setAttribute('width', c.w); this.miniView.setAttribute('height', c.h);
  }
  zoomed() { return this.cam.w < WORLD.w * 0.8; }
  // 螢幕座標 → 世界座標
  toWorld(px, py) {
    const r = this.svg.getBoundingClientRect(), c = this.cam;
    return { x: c.x + ((px - r.left) / r.width) * c.w, y: c.y + ((py - r.top) / r.height) * c.h };
  }

  // ---------- 每格更新 ----------
  update(f) {
    const { step, p, color } = f;
    const col = COL[color] || COL.up;
    // 元件亮度
    const inten = {}, work = [], involved = new Set();
    const bump = (id, v, c) => { if (!inten[id] || inten[id].v < v) inten[id] = { v, c }; };
    if (step) {
      for (const h of step.hops || []) {
        const ln = lane(h.l, h.d);
        involved.add(ln.from.id); involved.add(ln.to.id);
        const [a, b] = h.t;
        if (p >= a && p <= a + 0.1) bump(ln.from.id, 1 - (p - a) / 0.1, col);
        if (p >= b && p <= b + 0.14) bump(ln.to.id, 1 - (p - b) / 0.14, col);
        if (p > a && p < b) bump(ln.from.id, 0.25, col);
      }
      for (const w of [...(step.work || []), ...(f.extraWork || [])]) {
        involved.add(w.c);
        if (p >= w.t[0] && p <= w.t[1]) {
          const c = w.other ? COL.other : col;
          bump(w.c, 0.85 + 0.15 * Math.sin(f.time * 8), c);
          work.push({ ...w, prog: (p - w.t[0]) / Math.max(1e-6, w.t[1] - w.t[0]), color: c });
        }
      }
    }
    for (const id in this.compEls) {
      const e = this.compEls[id];
      const it = inten[id];
      const base = involved.has(id) ? 0.18 : 0;
      const v = Math.max(base, it ? it.v : 0);
      e.glow.style.opacity = v.toFixed(3);
      e.glow.style.stroke = (it ? it.c : col);
      e.glow.style.fill = (it ? it.c : col) + '22';
      e.g.classList.toggle('inv', involved.has(id));
    }
    // 連線：作用中的通道
    let act = '', fx = '', tags = '', mini = '';
    const s = this.cam.w / (this.svg.clientWidth || 1); // 世界單位 / 像素
    const fs = Math.max(13, Math.min(44, 13 * s));
    if (step) {
      for (const h of step.hops || []) {
        const ln = lane(h.l, h.d);
        const [a, b] = h.t;
        const started = p >= a, done = p > b;
        const cur = p >= a && p <= b;
        const op = cur ? 1 : done ? 0.5 : 0.22;
        const lw = ln.media === 'radio' ? 0 : h.thin ? 2.5 : 4;
        if (ln.media !== 'radio') act += `<path d="${ln.d}" class="lane${cur ? ' cur' : ''}" stroke="${col}" stroke-width="${lw}" opacity="${op}" ${started ? '' : 'stroke-dasharray="10 10"'}/>`;
        else act += `<path d="${ln.d}" class="lane" stroke="${col}" stroke-width="2" opacity="${op * 0.8}" stroke-dasharray="6 14"/>`;
        // 箭頭
        const step2 = Math.max(70, 60 * s);
        for (let d = step2 * 0.5; d < ln.len - 10; d += step2) {
          const q = pointAt(ln.pts, d);
          const sz = Math.max(7, 6 * s);
          act += `<path d="M${-sz} ${-sz * 0.7}L${sz} 0L${-sz} ${sz * 0.7}Z" transform="translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${(q.ang * 180 / Math.PI).toFixed(1)})" fill="${col}" opacity="${op}"/>`;
        }
        // 起訖標籤（目前這一跳，或最近完成的一跳）
        if (cur || (done && p - b < 0.06) || (!started && a - p < 0.04)) {
          const q = pointAt(ln.pts, ln.len * 0.5);
          const txt = `${ln.from.label} → ${ln.to.label}`;
          const tw = txt.length * fs * 0.92 + fs * 1.2;
          const ny = q.y - fs * 1.6;
          tags += `<g class="tag" opacity="${cur ? 1 : 0.7}"><rect x="${(q.x - tw / 2).toFixed(1)}" y="${(ny - fs * 1.05).toFixed(1)}" width="${tw.toFixed(1)}" height="${(fs * 1.5).toFixed(1)}" rx="${(fs * 0.75).toFixed(1)}" stroke="${col}"/><text x="${q.x.toFixed(1)}" y="${(ny).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" fill="${col}">${esc(txt)}</text></g>`;
        }
        // 脈衝
        if (cur) {
          const fpos = (p - a) / Math.max(1e-6, b - a);
          const dist = fpos * ln.len;
          const head = pointAt(ln.pts, dist);
          mini += `<circle cx="${head.x.toFixed(0)}" cy="${head.y.toFixed(0)}" r="40" fill="${col}"/>`;
          if (ln.media === 'radio') {
            const src = ln.pts[0], dst = ln.pts[ln.pts.length - 1];
            const R = Math.hypot(dst[0] - src[0], dst[1] - src[1]) * fpos;
            for (let k = 0; k < 6; k++) {
              const r = R - k * 46;
              if (r <= 4) continue;
              fx += `<circle cx="${src[0]}" cy="${src[1]}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(5 - k * 0.6).toFixed(1)}" opacity="${(0.85 - k * 0.13).toFixed(2)}" class="wave"/>`;
            }
            fx += `<circle cx="${head.x.toFixed(1)}" cy="${head.y.toFixed(1)}" r="10" fill="${col}" class="pulse" data-hop="1"/>`;
          } else {
            const tail = ln.media === 'fiber' ? 160 : 70;
            const sp = subPath(ln.pts, Math.max(0, dist - tail), dist);
            if (ln.media === 'fiber') {
              fx += `<path d="${dStr(sp)}" stroke="${col}" stroke-width="14" fill="none" opacity=".45" filter="url(#glow2)"/>`;
              fx += `<path d="${dStr(sp)}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
              fx += `<circle cx="${head.x.toFixed(1)}" cy="${head.y.toFixed(1)}" r="11" fill="#fff" filter="url(#glow)" class="pulse"/>`;
            } else {
              // 差動：一條升高（＋）、一條降低（－）
              const a1 = head.ang + Math.PI / 2;
              const ox = Math.cos(a1) * 4, oy = Math.sin(a1) * 4;
              const spP = sp.map((q) => [q[0] + ox, q[1] + oy]), spN = sp.map((q) => [q[0] - ox, q[1] - oy]);
              fx += `<path d="${dStr(sp)}" stroke="${col}" stroke-width="16" fill="none" opacity=".35" filter="url(#glow2)"/>`;
              fx += `<path d="${dStr(spP)}" stroke="${col}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
              fx += `<path d="${dStr(spN)}" stroke="#ff4fa3" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".9"/>`;
              fx += `<circle cx="${head.x.toFixed(1)}" cy="${head.y.toFixed(1)}" r="9" fill="${col}" filter="url(#glow)" class="pulse"/>`;
              if (s < 1.4) fx += `<text x="${(head.x + ox * 3).toFixed(1)}" y="${(head.y + oy * 3 + 4).toFixed(1)}" class="pm" fill="${col}" text-anchor="middle">+</text><text x="${(head.x - ox * 3).toFixed(1)}" y="${(head.y - oy * 3 + 4).toFixed(1)}" class="pm" fill="#ff4fa3" text-anchor="middle">−</text>`;
            }
          }
        }
      }
      // 運算標籤
      for (const w of work) {
        if (!w.label) continue;
        const c = compById[w.c];
        const txt = w.label;
        const tw = txt.length * fs * 0.92 + fs * 1.4;
        const x = c.x + c.w / 2, y = c.y + c.h + fs * 1.6;
        tags += `<g class="tag work"><rect x="${(x - tw / 2).toFixed(1)}" y="${(y - fs * 1.1).toFixed(1)}" width="${tw.toFixed(1)}" height="${(fs * 1.9).toFixed(1)}" rx="${(fs * 0.5).toFixed(1)}" stroke="${w.color}"/><text x="${x.toFixed(1)}" y="${(y + fs * 0.05).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" fill="#fff">${esc(txt)}</text><rect x="${(x - tw / 2 + fs * 0.5).toFixed(1)}" y="${(y + fs * 0.4).toFixed(1)}" width="${((tw - fs) * Math.min(1, w.prog)).toFixed(1)}" height="${(fs * 0.18).toFixed(1)}" fill="${w.color}"/></g>`;
      }
      // 介質轉換說明
      for (const cv of step.convert || []) {
        if (p < cv.t[0] || p > cv.t[1]) continue;
        const c = compById[cv.c];
        const txt = '⇄ ' + cv.text;
        const tw = txt.length * fs * 0.92 + fs * 1.4;
        const x = c.x + c.w / 2, y = c.y - fs * 1.4;
        tags += `<g class="tag conv"><rect x="${(x - tw / 2).toFixed(1)}" y="${(y - fs * 1.1).toFixed(1)}" width="${tw.toFixed(1)}" height="${(fs * 1.6).toFixed(1)}" rx="${(fs * 0.8).toFixed(1)}"/><text x="${x.toFixed(1)}" y="${(y + fs * 0.05).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}">${esc(txt)}</text></g>`;
      }
    }
    this.gActive.innerHTML = act;
    this.gFx.innerHTML = fx;
    this.gTags.innerHTML = tags;
    this.miniDots.innerHTML = mini;
    // Enter 鍵按下
    if (this.enterG) this.enterG.classList.toggle('down', !!(step && step.key === 'enter' && p < 0.5 && f.started));
    this.updateScreen(f);
  }

  // 螢幕上的聊天畫面
  updateScreen(f) {
    const { tl, sim, started } = f;
    const sent = started && sim >= tl.st.S3.t1;
    let shown = '';
    if (started) for (const c of tl.chunks) if (sim >= c.shown - 0.005) shown += c.text;
    const thinking = sent && !shown;
    const key = `${sent}|${shown.length}|${thinking}|${started}|${Math.floor(f.time * 2) % 2}`;
    if (key === this.monitorKey) return;
    this.monitorKey = key;
    const b = this.screenBox;
    const x = b.x, y = b.y, W = b.w;
    let h = `<rect x="${x}" y="${y}" width="${W}" height="30" class="sbar"/><text x="${x + 14}" y="${y + 21}" class="stitle">● ● ●　AI 對話（瀏覽器）</text>`;
    const wrap = (s, n) => { const out = []; for (let i = 0; i < s.length; i += n) out.push(s.slice(i, i + n)); return out; };
    let cy = y + 62;
    if (sent) {
      const tw = PROMPT.length * 19 + 30;
      h += `<rect x="${x + W - tw - 14}" y="${cy - 24}" width="${tw}" height="36" rx="18" class="ubub"/><text x="${x + W - 29}" y="${cy}" text-anchor="end" class="stext">${PROMPT}</text>`;
      cy += 44;
      if (thinking) h += `<text x="${x + 18}" y="${cy}" class="sdim">AI 正在回覆${Math.floor(f.time * 2) % 2 ? '…' : '‥'}</text>`;
      else {
        const lines = wrap(shown, 26);
        const show = lines.slice(Math.max(0, lines.length - 6));
        show.forEach((ln, i) => { h += `<text x="${x + 18}" y="${cy + i * 26}" class="stext ai">${esc(ln)}${i === show.length - 1 && shown.length < REPLY.join('').length ? '▍' : ''}</text>`; });
      }
    }
    // 輸入框
    const iy = y + b.h - 50;
    h += `<rect x="${x + 12}" y="${iy}" width="${W - 24}" height="38" rx="10" class="sinput"/>`;
    if (!sent) h += `<text x="${x + 26}" y="${iy + 26}" class="stext">${PROMPT}<tspan class="caret">${Math.floor(f.time * 2) % 2 ? '|' : ' '}</tspan></text><text x="${x + W - 26}" y="${iy + 26}" text-anchor="end" class="sdim">按 Enter 送出</text>`;
    else h += `<text x="${x + 26}" y="${iy + 26}" class="sdim">輸入訊息…</text>`;
    this.screenG.innerHTML = h;
  }
}
