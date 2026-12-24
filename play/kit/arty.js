/** 拋射砲戰共用：反拉瞄準、風向旗、電腦試射搜尋 */
import { clamp, text, rr, circ, TAU } from "./kit.js";
/** drag(g,R)：在任何地方按住往反方向拉；a=弧度(0 右、上為正) p=0..1 */
export function drag(g, R = 150) {
  let P = null; const o = { a: 1, p: .6, on: false,
    down(p) { P = p; o.on = false; o.x = p.x; o.y = p.y; }, move(p) { if (P !== p) return; const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy); o.on = d > 16; if (o.on) { o.a = Math.atan2(-dy, dx); o.p = clamp((d - 10) / R, .08, 1); } o.tx = p.x; o.ty = p.y; },
    up(p) { if (P !== p) return false; P = null; const k = o.on; o.on = false; return k; }, clear() { P = null; o.on = false; },
    draw(c) { if (!o.on) return; c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.tx, o.ty); c.stroke(); c.setLineDash([]); circ(c, o.x, o.y, 7); c.fillStyle = "rgba(255,255,255,.7)"; c.fill(); circ(c, o.tx, o.ty, 20); c.strokeStyle = "#fff"; c.lineWidth = 3; c.stroke(); const deg = Math.round(o.a * 180 / Math.PI), s = `${deg > 90 ? 180 - deg : deg}°　${Math.round(o.p * 100)}%`; rr(c, g.w / 2 - 74, g.h - 46, 148, 32, 16); c.fillStyle = "rgba(0,0,0,.55)"; c.fill(); text(c, s, g.w / 2, g.h - 29, 18, "#fff"); } }; return o;
}
/** 風向：w -1..1 */
export function windF(c, x, y, w, t) { rr(c, x - 48, y - 14, 96, 28, 14); c.fillStyle = "rgba(0,0,0,.4)"; c.fill(); const n = Math.round(Math.abs(w) * 10), s = w < 0 ? -1 : 1; text(c, n ? `風 ${n}` : "無風", x - (n ? 20 : 0), y + 1, 14, "#fff"); if (!n) return; for (let i = 0; i < 1 + n / 4; i++) { const k = x + 18 + s * (i * 9 - 8) + Math.sin(t * 6) * 2 * s; c.fillStyle = n > 6 ? "#ff8a5a" : "#7ae0ff"; c.beginPath(); c.moveTo(k + 6 * s, y); c.lineTo(k - 4 * s, y - 7); c.lineTo(k - 4 * s, y + 7); c.fill(); } }
/** best(sim, dir, n)：sim(a,p)→與目標距離；回傳最好的 [a,p,d] */
export function best(sim, dir, n = 60) { let b = [1, .6, 1e9]; const T = (a, p) => { const d = sim(a, p); if (d < b[2]) b = [a, p, d]; }; for (let i = 0; i < n; i++) { const e = .45 + Math.random() * .95; T(dir > 0 ? e : Math.PI - e, .3 + Math.random() * .7); } for (let i = 0, s = .12; i < n; i++, s *= .95) T(b[0] + (Math.random() - .5) * s, clamp(b[1] + (Math.random() - .5) * s, .1, 1)); return b; }
