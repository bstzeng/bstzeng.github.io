/** 六角格：尖頂 odd-r；橫向螢幕時轉置成平頂 */
import { circ, rr, TAU } from "./kit.js"; import { ath, RUN, STAND } from "./ath.js";
const S3 = Math.sqrt(3);
export function HX(C, R) {
  const N = C * R, id = (c, r) => c >= 0 && r >= 0 && c < C && r < R ? r * C + c : -1;
  const nb = Array.from({ length: N }, (_, i) => { const r = Math.floor(i / C), c = i % C, o = r & 1; return [[1, 0], [-1, 0], [o, -1], [o - 1, -1], [o, 1], [o - 1, 1]].map(([a, b]) => id(c + a, r + b)); });
  const cu = (i) => { const r = Math.floor(i / C), q = i % C - (r - (r & 1)) / 2; return [q, r]; };
  const dist = (a, b) => { const [q, r] = cu(a), [s, t] = cu(b); return (Math.abs(q - s) + Math.abs(r - t) + Math.abs(q + r - s - t)) / 2; };
  const H = { C, R, N, nb, NB: nb.map((L) => L.filter((j) => j >= 0)), dist,
    lay(x, y, w, h, l) { const [W, K] = l ? [h, w] : [w, h]; const s = Math.min(W / (S3 * (C + .5)), K / (1.5 * R + .5)); H.s = s; H.l = l; const tw = S3 * s * (C + .5), th = s * (1.5 * R + .5); H.x = x + (w - (l ? th : tw)) / 2; H.y = y + (h - (l ? tw : th)) / 2; return s; },
    XY(i) { const r = Math.floor(i / C), a = S3 * H.s * (i % C + .5 + .5 * (r & 1)), b = H.s * (1.5 * r + 1); return H.l ? [H.x + b, H.y + a] : [H.x + a, H.y + b]; },
    path(c, i, k = 1) { const [x, y] = H.XY(i); H.hexP(c, x, y, H.s * k); }, hexP(c, x, y, s) { c.beginPath(); for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3 + (H.l ? 0 : Math.PI / 6); c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } c.closePath(); },
    /** 第 k 個鄰居方向的那條邊 */ edge(c, i, k) { const [x, y] = H.XY(i); let a = [0, Math.PI, -Math.PI / 3, -2 * Math.PI / 3, Math.PI / 3, 2 * Math.PI / 3][k]; if (H.l) a = Math.PI / 2 - a; c.moveTo(x + Math.cos(a - Math.PI / 6) * H.s, y + Math.sin(a - Math.PI / 6) * H.s); c.lineTo(x + Math.cos(a + Math.PI / 6) * H.s, y + Math.sin(a + Math.PI / 6) * H.s); },
    at(p) { let b = -1, d = H.s; for (let i = 0; i < N; i++) { const [x, y] = H.XY(i), e = Math.hypot(x - p.x, y - p.y); if (e < d) { d = e; b = i; } } return b; } }; return H;
}
/** 小兵 k: s劍 p槍 k騎 b弓 m法 g將；腳底在 (x,y) */
export function soldier(c, x, y, s, k, C, D, o = {}) {
  c.save(); c.translate(x, y); c.scale(o.f || 1, 1); let oy = 0;
  if (k === "k") { const q = Math.sin(o.w || 0); c.fillStyle = "#8a5a3a"; c.beginPath(); c.ellipse(0, -s * .42, s * .36, s * .17, 0, 0, TAU); c.fill(); c.strokeStyle = "#6a4024"; c.lineWidth = s * .075; for (const [e, f] of [[-.26, 1], [-.18, -1], [.2, -1], [.28, 1]]) { c.beginPath(); c.moveTo(e * s, -s * .35); c.lineTo((e + q * f * .12) * s, 0); c.stroke(); } c.beginPath(); c.moveTo(s * .22, -s * .5); c.lineTo(s * .4, -s * .84); c.lineTo(s * .58, -s * .7); c.lineTo(s * .4, -s * .42); c.fillStyle = "#8a5a3a"; c.fill(); oy = -s * .34; }
  const a = o.a || 0, p = a > 0 ? { t: .25, h: [.5, -.5], k: [.3, .3], a: [.8, 1.6], e: [.9, .1] } : o.w ? { ...RUN(o.w, .5), a: [.7, 1.1], e: [1, .8] } : { ...STAND, a: [.4, 1], e: [.8, .8] }; if (k === "k") { p.h = [1.2, 1.1]; p.k = [1.1, 1]; }
  ath(c, 0, oy, s * (k === "k" ? .72 : .9), { ...p, prop: (c, E) => { const [X, Y] = E[1]; c.lineCap = "round"; if (k === "b") { c.strokeStyle = "#8a5a2a"; c.lineWidth = s * .055; c.beginPath(); c.arc(X - s * .06, Y, s * .22, -1.2, 1.2); c.stroke(); return; } if (k === "m") { c.strokeStyle = "#8a5a2a"; c.lineWidth = s * .05; c.beginPath(); c.moveTo(X, Y + s * .25); c.lineTo(X, Y - s * .3); c.stroke(); circ(c, X, Y - s * .34, s * .08); c.fillStyle = "#c88aff"; c.fill(); return; } c.strokeStyle = "#e8ecf4"; c.lineWidth = s * .06; c.beginPath(); if (k === "p") { c.strokeStyle = "#a87a44"; c.moveTo(X - s * .2, Y + s * .16); c.lineTo(X + s * .34, Y - s * .3); c.stroke(); c.fillStyle = "#e8ecf4"; c.beginPath(); c.moveTo(X + s * .43, Y - s * .38); c.lineTo(X + s * .27, Y - s * .32); c.lineTo(X + s * .36, Y - s * .2); c.fill(); return; } c.moveTo(X, Y); c.lineTo(X + s * .2, Y - s * .32); c.stroke(); } }, { shirt: C, pants: D, hair: k === "m" ? C : "#8a94a4", band: k === "g" ? "#ffcf3a" : "#c8d0dc", shoe: "#3a2a1a" });
  if (k === "g") { c.fillStyle = "#ffcf3a"; c.beginPath(); const Y = -s * .86; c.moveTo(-s * .12, Y); c.lineTo(-s * .13, Y - s * .16); c.lineTo(-s * .04, Y - s * .08); c.lineTo(s * .01, Y - s * .19); c.lineTo(s * .06, Y - s * .08); c.lineTo(s * .15, Y - s * .16); c.lineTo(s * .14, Y); c.fill(); }
  c.restore();
}
