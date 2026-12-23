// 撲克牌：畫牌面、洗牌
import { rr, text, FONT, shuffle } from "./kit.js";
export const SUITS = ["♠", "♥", "♦", "♣"], RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
export const deck = (n = 1) => { const d = []; for (let k = 0; k < n; k++) for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) d.push({ s, r }); return shuffle(d); };
const PIPS = { 1: [[0, 0]], 2: [[0, -1], [0, 1]], 3: [[0, -1], [0, 0], [0, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]], 7: [[-1, -1], [1, -1], [0, -.5], [-1, 0], [1, 0], [-1, 1], [1, 1]], 8: [[-1, -1], [1, -1], [0, -.5], [-1, 0], [1, 0], [0, .5], [-1, 1], [1, 1]], 9: [[-1, -1], [1, -1], [-1, -.33], [1, -.33], [0, 0], [-1, .33], [1, .33], [-1, 1], [1, 1]], 10: [[-1, -1], [1, -1], [0, -.66], [-1, -.33], [1, -.33], [-1, .33], [1, .33], [0, .66], [-1, 1], [1, 1]] };
/** 以中心 (x,y) 畫一張寬 w 的牌。flip: 0 蓋牌 → 1 翻開 */
export function drawCard(c, card, x, y, w, { flip = 1, rot = 0, glow, dim } = {}) {
  const h = w * 1.42, sx = Math.max(.03, Math.abs(Math.cos(Math.PI * (1 - flip)))), front = flip > .5;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, 1);
  c.save(); c.shadowColor = glow || "rgba(0,0,0,.35)"; c.shadowBlur = glow ? w * .3 : w * .1; c.shadowOffsetY = glow ? 0 : w * .04; rr(c, -w / 2, -h / 2, w, h, w * .09); c.fillStyle = front ? "#fffdf6" : "#f3ead8"; c.fill(); c.restore();
  if (!front) {
    rr(c, -w * .44, -h / 2 + w * .06, w * .88, h - w * .12, w * .06); c.fillStyle = "#8c2234"; c.fill(); c.save(); c.clip(); c.strokeStyle = "rgba(255,214,140,.5)"; c.lineWidth = w * .014; for (let i = -12; i < 13; i++) { c.beginPath(); c.moveTo(i * w * .13, -h); c.lineTo(i * w * .13 + h * 2, h); c.moveTo(i * w * .13, -h); c.lineTo(i * w * .13 - h * 2, h); c.stroke(); } c.restore();
    c.beginPath(); c.arc(0, 0, w * .19, 0, 7); c.fillStyle = "#f3d9a0"; c.fill(); text(c, "N", 0, w * .01, w * .24, "#8c2234");
  } else {
    const red = card.s === 1 || card.s === 2, col = red ? "#c8233a" : "#1d1f2a", R = RANKS[card.r], S = SUITS[card.s] + "\uFE0E", n = card.r + 1;
    const corner = () => { c.fillStyle = col; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 ${w * .23}px ${FONT}`; c.fillText(R, -w * .36, -h * .4, w * .24); c.font = `${w * .19}px ${FONT}`; c.fillText(S, -w * .36, -h * .4 + w * .2); };
    corner(); c.save(); c.rotate(Math.PI); corner(); c.restore();
    if (n > 10) {
      rr(c, -w * .23, -h * .37, w * .46, h * .74, w * .05); c.fillStyle = red ? "#fbe3dc" : "#e1e6f2"; c.fill(); c.strokeStyle = col; c.lineWidth = w * .012; c.stroke();
      for (const k of [0, 1]) { c.save(); if (k) c.rotate(Math.PI); c.beginPath(); c.rect(-w * .23, -h * .37, w * .46, h * .37); c.clip(); const hc = card.r === 10 ? "#7a4a22" : card.r === 11 ? "#d9a441" : "#4a3a34"; c.fillStyle = col; c.beginPath(); c.moveTo(-w * .23, 0); c.lineTo(-w * .16, -h * .12); c.lineTo(w * .16, -h * .12); c.lineTo(w * .23, 0); c.fill(); c.fillStyle = "#f0c14b"; c.fillRect(-w * .03, -h * .13, w * .06, h * .14); c.fillStyle = hc; c.beginPath(); c.ellipse(0, -h * .2, w * .135, w * (card.r === 11 ? .17 : .14), 0, 0, 7); c.fill(); c.fillStyle = "#fbd8b8"; c.beginPath(); c.arc(0, -h * .195, w * .1, 0, 7); c.fill(); c.fillStyle = hc; if (card.r === 12) { c.beginPath(); c.arc(0, -h * .185, w * .1, .2, Math.PI - .2); c.fill(); } c.fillStyle = "#222"; c.fillRect(-w * .045, -h * .21, w * .018, w * .025); c.fillRect(w * .028, -h * .21, w * .018, w * .025); c.fillStyle = "#f0c14b"; c.beginPath(); const y0 = -h * .265; if (card.r === 10) c.rect(-w * .12, y0, w * .24, w * .04); else { c.moveTo(-w * .12, y0 + w * .04); c.lineTo(-w * .14, y0 - w * .06); c.lineTo(-w * .05, y0); c.lineTo(0, y0 - w * .08); c.lineTo(w * .05, y0); c.lineTo(w * .14, y0 - w * .06); c.lineTo(w * .12, y0 + w * .04); } c.fill(); c.restore(); }
    } else { c.fillStyle = col; c.textAlign = "center"; c.textBaseline = "middle"; const z = n === 1 ? w * .56 : w * .24; c.font = `${z}px ${FONT}`; for (const [a, b] of PIPS[n]) { c.save(); c.translate(a * w * .17, b * h * .31); if (b > 0) c.rotate(Math.PI); c.fillText(S, 0, z * .05); c.restore(); } }
  }
  if (dim) { rr(c, -w / 2, -h / 2, w, h, w * .09); c.fillStyle = `rgba(10,20,15,${dim})`; c.fill(); }
  c.restore();
}
const CC = { 5: "#e8e4da", 10: "#3d7de0", 25: "#2f9e5a", 50: "#e2723b", 100: "#22242c", 500: "#7a3fb0", 1000: "#d3a12c" };
export function drawChip(c, v, x, y, r) { const col = CC[v] || "#c33"; c.save(); c.translate(x, y); c.beginPath(); c.arc(0, r * .12, r, 0, 7); c.fillStyle = "rgba(0,0,0,.4)"; c.fill(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = col; c.fill(); c.strokeStyle = v === 5 ? "#c0392b" : "#fff"; c.lineWidth = r * .2; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, 0, r * .89, i * 1.047 - .2, i * 1.047 + .2); c.stroke(); } c.beginPath(); c.arc(0, 0, r * .66, 0, 7); c.fillStyle = "rgba(255,255,255,.16)"; c.fill(); c.lineWidth = r * .05; c.strokeStyle = "rgba(255,255,255,.7)"; c.stroke(); text(c, v >= 1000 ? v / 1000 + "K" : v, 0, r * .03, r * (v >= 100 ? .56 : .66), v === 5 ? "#c0392b" : "#fff"); c.restore(); }
export function chipStack(c, amt, x, y, r) { const L = []; for (const v of [1000, 500, 100, 50, 25, 10, 5]) while (amt >= v && L.length < 14) { L.push(v); amt -= v; } L.forEach((v, i) => drawChip(c, v, x + Math.floor(i / 7) * r * 1.9, y - (i % 7) * r * .22, r)); return L.length; }
