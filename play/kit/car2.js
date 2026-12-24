/** 小汽車美術：carBack 車尾、carTop 俯視 */
import { rr, circ, shade } from "./kit.js";
/** 車尾視角：x,y＝底部中心，s＝車寬 */
export function carBack(c, x, y, s, col, o = {}) {
  const k = o.truck ? 1.25 : .62; c.save(); c.translate(x, y); if (o.r) c.rotate(o.r); c.scale(s, s);
  c.beginPath(); c.ellipse(0, 0, .56, .07, 0, 0, 7); c.fillStyle = "rgba(0,0,0,.35)"; c.fill(); c.fillStyle = "#16161c"; for (const e of [-1, 1]) { rr(c, e * .4 - .09, -.17, .18, .18, .04); c.fill(); }
  if (o.truck) { rr(c, -.48, -k, .96, k - .12, .04); c.fillStyle = col; c.fill(); c.fillStyle = "rgba(255,255,255,.16)"; c.fillRect(-.44, -k + .05, .88, .1); c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = .02; c.beginPath(); c.moveTo(0, -k + .04); c.lineTo(0, -.3); c.stroke(); c.fillStyle = "#3a3f4a"; c.fillRect(-.48, -.27, .96, .15); }
  else { c.beginPath(); c.moveTo(-.34, -.34); c.lineTo(-.26, -k); c.lineTo(.26, -k); c.lineTo(.34, -.34); c.closePath(); c.fillStyle = shade(col, -.15); c.fill(); c.beginPath(); c.moveTo(-.29, -.36); c.lineTo(-.23, -k + .05); c.lineTo(.23, -k + .05); c.lineTo(.29, -.36); c.closePath(); c.fillStyle = "#1e2a3c"; c.fill(); rr(c, -.5, -.4, 1, .3, .08); c.fillStyle = col; c.fill(); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(-.45, -.385, .9, .04); if (o.wing) { c.fillStyle = shade(col, -.3); c.fillRect(-.42, -.5, .84, .05); c.fillRect(-.34, -.46, .05, .08); c.fillRect(.29, -.46, .05, .08); } }
  for (const e of [-1, 1]) { rr(c, e * .37 - .1, o.truck ? -.24 : -.3, .2, .08, .03); c.fillStyle = o.brake ? "#ff4a3a" : "#c81e1e"; c.fill(); } rr(c, -.13, o.truck ? -.24 : -.21, .26, .08, .02); c.fillStyle = "#f4f0e0"; c.fill(); if (!o.truck) { c.fillStyle = "#2a2a30"; for (const e of [-1, 1]) { circ(c, e * .22, -.09, .035); c.fill(); } } c.restore();
}
/** 俯視：中心 x,y，車頭朝 r（0＝右），L＝車長 */
export function carTop(c, x, y, r, L, col, o = {}) {
  const W = L * (o.truck ? .42 : .5); if (o.truck) L *= 1.7; c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = "rgba(0,0,0,.28)"; rr(c, -L / 2 + 2, -W / 2 + 3, L, W, W * .25); c.fill(); c.fillStyle = "#15151c"; if (!o.truck) for (const a of [-.3, .3]) for (const b of [-1, 1]) c.fillRect(a * L - L * .1, b * W * .5 - W * .08, L * .2, W * .16);
  rr(c, -L / 2, -W / 2, L, W, o.truck ? 3 : W * .3); c.fillStyle = col; c.fill(); if (o.truck) { c.fillStyle = "rgba(255,255,255,.2)"; c.fillRect(-L * .46, -W * .4, L * .66, W * .8); c.fillStyle = shade(col, -.35); c.fillRect(L * .22, -W / 2, L * .02, W); c.fillStyle = "#1e2a3c"; c.fillRect(L * .32, -W * .42, L * .08, W * .84); } else { rr(c, -L * .24, -W * .4, L * .46, W * .8, W * .18); c.fillStyle = "#1e2a3c"; c.fill(); rr(c, -L * .14, -W * .36, L * .23, W * .72, W * .12); c.fillStyle = shade(col, .12); c.fill(); if (o.st) { c.fillStyle = o.st; c.fillRect(-L / 2, -W * .09, L, W * .18); } if (o.wing) { c.fillStyle = shade(col, -.35); c.fillRect(-L * .52, -W * .55, L * .09, W * 1.1); } }
  c.fillStyle = "#fff4b0"; for (const e of [-1, 1]) c.fillRect(L * .45, e * W * .32 - W * .09, L * .05, W * .18); c.fillStyle = o.brake ? "#ff3a2a" : "#b81a1a"; for (const e of [-1, 1]) c.fillRect(-L * .5, e * W * .32 - W * .09, L * .04, W * .18); c.restore();
}
