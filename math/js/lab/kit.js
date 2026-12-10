// 概念動畫教室：SVG 小舞台。每一課的 run(S) 用這些積木把一個觀念演出來
import { isSlow } from '../anim.js';
import { sfx } from '../audio.js';
export { sfx };

const NS = 'http://www.w3.org/2000/svg';
export const C = {
  orange: '#ff8a3d', blue: '#42a5f5', green: '#66bb6a', red: '#ef5350', yellow: '#ffca28', purple: '#ab47bc',
  ink: '#263238', grey: '#b0bec5', light: '#eceff1', teal: '#26a69a', pink: '#f06292', brown: '#8d6e63',
};
const pace = () => (globalThis.__labFast || (isSlow() ? 2 : 1.4)); // __labFast：自動測試時加速
const NUM = /-?\d*\.?\d+(?:e-?\d+)?/g;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

// 字串裡的數字一起內插（同樣格式的 path、points 都可以變形）
function lerpStr(a, b, t) {
  const na = String(a).match(NUM) || [], nb = String(b).match(NUM) || [];
  if (na.length !== nb.length) return t < 1 ? a : b;
  let i = 0;
  return String(b).replace(NUM, () => { const v = +na[i] + (+nb[i] - +na[i]) * t; i++; return String(Math.round(v * 100) / 100); });
}

export class Scene {
  constructor(S, w = 360, h = 240, cls = '') {
    this.S = S;
    this.w = w; this.h = h;
    const wrap = S.node('div', 'lab-wrap ' + cls);
    this.svg = document.createElementNS(NS, 'svg');
    this.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    this.svg.setAttribute('class', 'lab-svg');
    wrap.appendChild(this.svg);
    this.wrap = wrap;
  }
  el(tag, a = {}, parent = this.svg) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(a)) {
      if (k === 'text') e.textContent = v;
      else if (k === 't') { e._t = { x: 0, y: 0, r: 0, s: 1, ox: 0, oy: 0, ...v }; applyT(e); }
      else e.setAttribute(k, v);
    }
    parent.appendChild(e);
    return e;
  }
  g(a = {}, parent) { return this.el('g', a, parent); }
  rect(x, y, w, h, fill = C.orange, a = {}, p) { return this.el('rect', { x, y, width: w, height: h, fill, stroke: C.ink, 'stroke-width': 1.5, ...a }, p); }
  circle(cx, cy, r, fill = C.orange, a = {}, p) { return this.el('circle', { cx, cy, r, fill, stroke: C.ink, 'stroke-width': 1.5, ...a }, p); }
  line(x1, y1, x2, y2, stroke = C.ink, w = 2, a = {}, p) { return this.el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-linecap': 'round', ...a }, p); }
  path(d, fill = C.orange, a = {}, p) { return this.el('path', { d, fill, stroke: C.ink, 'stroke-width': 1.5, 'stroke-linejoin': 'round', ...a }, p); }
  text(x, y, s, a = {}, p) { return this.el('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-size': 16, 'font-weight': 900, fill: C.ink, text: s, ...a }, p); }
  emoji(x, y, s, size = 26, p) { return this.text(x, y, s, { 'font-size': size, 'font-weight': 400 }, p); }
  // 動畫：attrs 的數值（或含數字的字串）平滑變到新值；t 是位移、旋轉、縮放
  tween(e, to, ms = 600) {
    const els = Array.isArray(e) ? e : [e];
    const jobs = els.map((el) => {
      const from = {};
      for (const k of Object.keys(to)) {
        if (k === 't') from.t = { ...(el._t ||= { x: 0, y: 0, r: 0, s: 1, ox: 0, oy: 0 }) };
        else if (k === 'opacity' || k === 'fill-opacity') from[k] = el.getAttribute(k) ?? 1;
        else from[k] = el.getAttribute(k) ?? 0;
      }
      return { el, from };
    });
    const dur = ms * pace();
    return new Promise((res) => {
      const t0 = performance.now();
      const step = (now) => {
        if (!this.S.alive) return res();
        const p = Math.min(1, (now - t0) / dur), k = ease(p);
        for (const { el, from } of jobs) {
          for (const [key, v] of Object.entries(to)) {
            if (key === 't') { for (const [tk, tv] of Object.entries(v)) el._t[tk] = from.t[tk] + (tv - from.t[tk]) * k; applyT(el); }
            else if (typeof v === 'number' || /\d/.test(String(v))) el.setAttribute(key, lerpStr(from[key], v, k));
            else if (p === 1) el.setAttribute(key, v);
          }
        }
        if (p < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    }).then(() => this.S.chk());
  }
  // 移動的東西放到最上層，才不會被後來畫的框框蓋住
  move(e, t, ms = 600) { (Array.isArray(e) ? e : [e]).forEach((x) => x.parentNode?.appendChild(x)); return this.tween(e, { t }, ms); }
  fade(e, op = 1, ms = 400) { return this.tween(e, { opacity: op }, ms); }
  show(e, ms = 350) { const els = Array.isArray(e) ? e : [e]; els.forEach((x) => x.setAttribute('opacity', 0)); return this.fade(els, 1, ms); }
  async pop(e, ms = 300) { sfx('pop'); return this.show(e, ms); }
  set(e, a) { (Array.isArray(e) ? e : [e]).forEach((x) => { for (const [k, v] of Object.entries(a)) { if (k === 't') { x._t = { ...(x._t || { x: 0, y: 0, r: 0, s: 1, ox: 0, oy: 0 }), ...v }; applyT(x); } else x.setAttribute(k, v); } }); }
  remove(e) { (Array.isArray(e) ? e : [e]).forEach((x) => x.remove()); }
  clear() { this.svg.innerHTML = ''; }
}
function applyT(e) {
  const t = e._t;
  e.setAttribute('transform', `translate(${t.x} ${t.y}) rotate(${t.r} ${t.ox} ${t.oy}) translate(${t.ox} ${t.oy}) scale(${t.s}) translate(${-t.ox} ${-t.oy})`);
}

// 舞台下方的算式／說明列
export async function eq(S, html, cls = '') {
  const d = S.node('div', 'lab-eq pop ' + cls, html);
  sfx('ding');
  await S.wait(300);
  return d;
}
export const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const frac = (k, n) => `<span class="frac"><i>${k}</i><i>${n}</i></span>`;
// 圓上一點（角度從 12 點鐘方向順時針）
export const polar = (cx, cy, r, deg) => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];
// 扇形的 path
export function wedge(cx, cy, r, a0, a1) {
  const [x0, y0] = polar(cx, cy, r, a0), [x1, y1] = polar(cx, cy, r, a1);
  return `M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}Z`;
}
// 一課：{ id, title, sub（看什麼）, icon, run(S) }
export const L = (id, title, sub, icon, run) => ({ id, title, sub, icon, run });
