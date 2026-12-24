/** 橫向平台：碰撞身體（單位＝一格）與畫面按鈕 */
import { circ, rr, text } from "./kit.js";
/** solid(x,y)：0 空 1 實心 2 單向。b:{x,y,w,h,vx,vy}，x,y＝腳底中心 */
export function move(b, solid, dt) {
  const e = .001, hw = b.w / 2; b.hx = 0; b.hy = 0; const N = Math.max(1, Math.ceil(Math.max(Math.abs(b.vx), Math.abs(b.vy)) * dt / .4)); dt /= N; b.gr = 0;
  for (let k = 0; k < N; k++) {
    b.x += b.vx * dt; const y0 = Math.floor(b.y - b.h + e), y1 = Math.floor(b.y - e);
    if (b.vx > 0) { const X = Math.floor(b.x + hw); for (let y = y0; y <= y1; y++) if (solid(X, y) === 1) { b.x = X - hw - e; b.vx = 0; b.hx = 1; break; } } else if (b.vx < 0) { const X = Math.floor(b.x - hw); for (let y = y0; y <= y1; y++) if (solid(X, y) === 1) { b.x = X + 1 + hw + e; b.vx = 0; b.hx = -1; break; } }
    const oy = b.y; b.y += b.vy * dt; const x0 = Math.floor(b.x - hw + e), x1 = Math.floor(b.x + hw - e);
    if (b.vy >= 0) { const Y = Math.floor(b.y); for (let x = x0; x <= x1; x++) { const s = solid(x, Y); if (s === 1 || (s === 2 && oy <= Y + .02)) { b.y = Y; b.vy = 0; b.gr = 1; break; } } } else { const Y = Math.floor(b.y - b.h); for (let x = x0; x <= x1; x++) if (solid(x, Y) === 1) { b.y = Y + 1 + b.h + e; b.vy = 0; b.hy = 1; b.hit = [Math.abs(b.x - x - .5) > .5 && solid(Math.floor(b.x), Y) === 1 ? Math.floor(b.x) : x, Y]; break; } }
  }
}
/** pads(g, [{id,t,key:[..],at:(w,h,l)=>[x,y,r]}])：多指按鈕；on(id) 是否按住；onDown(id) */
export function pads(g, L, onDown, onUp) {
  const P = new Map(), K = {}; let W = 0, H = 0, R = [];
  const lay = () => { if (W === g.w && H === g.h) return; W = g.w; H = g.h; R = L.map((b) => b.at(W, H, W > H)); };
  const near = (p) => { lay(); let b = null, bd = 1e9; R.forEach(([x, y, r], i) => { const d = Math.hypot(p.x - x, p.y - y) / r; if (d < 1.55 && d < bd) { bd = d; b = L[i].id; } }); return b; };
  const o = {
    down(p) { const i = near(p); if (!i) return false; P.set(p.id ?? p, i); onDown?.(i); return true; }, move(p) { const k = p.id ?? p; if (!P.has(k)) return; const i = near(p); const c = P.get(k); if (i && i !== c && L.find((b) => b.id === i).sl) { P.set(k, i); } }, up(p) { const k = p.id ?? p; const i = P.get(k); P.delete(k); if (i) onUp?.(i); },
    key(c, d) { const b = L.find((b) => b.key?.includes(c)); if (!b) return; if (d) { K[b.id] = 1; onDown?.(b.id); } else { K[b.id] = 0; onUp?.(b.id); } }, on: (i) => !!K[i] || [...P.values()].includes(i), clear() { P.clear(); for (const k in K) K[k] = 0; },
    draw(c, col = "255,255,255") { lay(); L.forEach((b, i) => { const [x, y, r] = R[i], d = o.on(b.id); circ(c, x, y, r); c.fillStyle = `rgba(${col},${d ? .38 : .15})`; c.fill(); c.strokeStyle = `rgba(${col},.5)`; c.lineWidth = 2; c.stroke(); if (b.ic === "l" || b.ic === "r" || b.ic === "u") { const a = { l: Math.PI, r: 0, u: -Math.PI / 2 }[b.ic]; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(r * .42, 0); c.lineTo(-r * .26, -r * .4); c.lineTo(-r * .26, r * .4); c.closePath(); c.fillStyle = `rgba(${col},.85)`; c.fill(); c.restore(); } else text(c, b.t, x, y + 1, r * .46, `rgba(${col},.95)`); }); },
  }; return o;
}
export const LR = [{ id: "l", ic: "l", sl: 1, key: ["ArrowLeft", "KeyA"], at: (w, h, l) => l ? [58, h - 62, 38] : [w * .15, h - 76, 40] }, { id: "r", ic: "r", sl: 1, key: ["ArrowRight", "KeyD"], at: (w, h, l) => l ? [150, h - 62, 38] : [w * .15 + 94, h - 76, 40] }];
export const JB = { id: "j", ic: "u", key: ["Space", "ArrowUp", "KeyW"], at: (w, h, l) => l ? [w - 66, h - 66, 46] : [w - 66, h - 80, 48] };
