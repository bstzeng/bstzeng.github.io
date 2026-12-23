// 浮動搖桿：手指按哪裡，搖桿就出現在哪裡
import { circ } from "./kit.js";
export function stick(g, R = 52) {
  let p = null; const K = {};
  return {
    down(q) { if (!p) p = q; }, up(q) { if (q === p) p = null; }, clear() { p = null; },
    key(c, d) { const k = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d", KeyA: "l", KeyD: "r", KeyW: "u", KeyS: "d" }[c]; if (k) K[k] = d; },
    get v() { let x = (K.r ? 1 : 0) - (K.l ? 1 : 0), y = (K.d ? 1 : 0) - (K.u ? 1 : 0); if (p) { x = (p.x - p.sx) / R; y = (p.y - p.sy) / R; } const m = Math.hypot(x, y); if (m < .16) return [0, 0]; const s = Math.min(1, m) / m; return [x * s, y * s]; },
    draw(c, col = "255,255,255") { if (!p) return; let x = p.x - p.sx, y = p.y - p.sy; const m = Math.hypot(x, y); if (m > R) { x *= R / m; y *= R / m; } circ(c, p.sx, p.sy, R); c.fillStyle = `rgba(${col},.12)`; c.fill(); c.strokeStyle = `rgba(${col},.4)`; c.lineWidth = 2.5; c.stroke(); circ(c, p.sx + x, p.sy + y, R * .46); c.fillStyle = `rgba(${col},.55)`; c.fill(); },
  };
}
