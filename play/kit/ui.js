// 畫布上的按鈕：每次繪製時重新登記，點到就執行
import { rr, text, shade, clamp } from "./kit.js";
let B = [], last = null, lt = 0;
export const begin = () => { B = []; };
export function hot(x, y, w, h, fn) { B.push([x, y, w, h, fn]); }
export function btn(c, x, y, w, h, label, fn, o = {}) {
  const col = o.col || "#ffd06a", off = o.off, d = last === (o.id || label) && performance.now() - lt < 130 ? 3 : 0, r = Math.min(14, h * .3);
  c.save(); if (off) c.globalAlpha *= .38; rr(c, x, y + 4, w, h, r); c.fillStyle = shade(col, -.38); c.fill(); rr(c, x, y + d, w, h, r); c.fillStyle = col; c.fill();
  text(c, label, x + w / 2, y + h * (o.sub ? .36 : .52) + d, o.size || Math.min(20, h * .42), o.ink || "#33200a"); if (o.sub) text(c, o.sub, x + w / 2, y + h * .72 + d, o.ss || 12.5, o.ink || "#33200a", { weight: 700 }); c.restore();
  if (!off) B.push([x, y, w, h, () => { last = o.id || label; lt = performance.now(); fn(); }]);
}
export const bar = (c, x, y, w, h, k, col, bg = "rgba(0,0,0,.35)") => { rr(c, x, y, w, h, h / 2); c.fillStyle = bg; c.fill(); if (k > 0) { rr(c, x, y, Math.max(h, w * clamp(k)), h, h / 2); c.fillStyle = col; c.fill(); } };
export function tap(p) { for (let i = B.length - 1; i >= 0; i--) { const [x, y, w, h, f] = B[i]; if (p.x >= x - 3 && p.x <= x + w + 3 && p.y >= y - 3 && p.y <= y + h + 5) { f(); return true; } } return false; }
/** 依寬度斷行 */
export function wrap(c, s, x, y, w, size, col, lh = 1.45, o = {}) { const L = []; let q = ""; c.font = `${o.weight || 700} ${size}px sans-serif`; for (const ch of s) { if (ch === "\n") { L.push(q); q = ""; continue; } if (c.measureText(q + ch).width > w && !"，。！？、」".includes(ch)) { L.push(q); q = ch; } else q += ch; } if (q) L.push(q); L.forEach((l, i) => text(c, l, x, y + i * size * lh, size, col, { weight: 700, ...o })); return L.length * size * lh; }
