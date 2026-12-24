/** 小密室引擎：虛擬座標場景(直 400x620 / 橫 760x300)、物品欄、放大面板、密碼鍵盤、提示、倒數 */
import { clamp, rr, circ, text, emoji, sfx, buzz, FONT } from "./kit.js";
import { wrap } from "./ui.js";
export function room(g, F) {
  const r = { inv: [], sel: null, f: {}, zoom: null, msg: "", mt: 0, T: F.time, t: 0, n: 0, hints: 0, btn: [], st: "m", L: null };
  r.size = (w, h) => {
    const l = w > h; const [VW, VH] = l ? [760, 300] : [400, 620];
    const ax = 0, ay = g.top + 2, aw = l ? w - 78 : w, ah = l ? h - g.top - 42 : h - g.top - 122;
    const s = Math.min(aw / VW, ah / VH);
    const Z = l ? Math.min(h - g.top - 12, w * .5) : Math.min(w - 20, ah - 10);
    r.L = { w, h, l, VW, VH, s, ox: ax + (aw - VW * s) / 2, oy: ay + (ah - VH * s) / 2, aw, ah, ay, Z, zx: ax + (aw - Z) / 2, zy: l ? g.top + 6 : ay + (ah - Z) / 2 };
  };
  r.reset = () => { Object.assign(r, { inv: [], sel: null, f: {}, zoom: null, msg: "", mt: 0, T: F.time, t: 0, n: 0, hints: 0, btn: [] }); F.setup(r); };
  r.start = () => { r.reset(); r.st = "go"; g.hud("t", F.time); g.hud("p", `0/${F.steps}`); g.hud("h", 0); r.say(F.intro, 6); };
  r.say = (s, d = 3.6) => { r.msg = s; r.mt = d; };
  r.done = (s) => { r.n++; g.hud("p", `${r.n}/${F.steps}`, true); sfx.good(); buzz(24); if (s) r.say(s, 5); };
  r.has = (k) => r.inv.includes(k);
  r.give = (k, s) => { r.inv.push(k); sfx.coin(); buzz(14); r.say(s || `拿到${F.items[k][1]}`, 4); };
  r.use = (k) => { const i = r.inv.indexOf(k); if (i >= 0) r.inv.splice(i, 1); if (r.sel === k) r.sel = null; };
  r.no = (s) => { sfx.tick(); r.say(s); };
  r.open = (z) => { r.zoom = z; r.btn = []; sfx.pop(2); };
  r.close = () => { r.zoom = null; r.btn = []; };
  r.obj = (id) => F.objs.find((o) => o.id === id);
  r.tapObj = (id) => { const o = r.obj(id); if (o && (!o.vis || o.vis(r))) o.tap?.(r); };
  r.item = (k) => { if (r.sel && r.sel !== k && F.combine?.(r, r.sel, k)) { r.sel = null; return; } r.sel = r.sel === k ? null : k; sfx.click(); if (r.sel) r.say(`${F.items[k][1]}：${F.items[k][2]}`); };
  r.hint = () => { if (r.st !== "go") return; r.T -= 15; r.hints++; g.hud("h", r.hints, true); sfx.click(); r.say("提示：" + F.hint(r), 7); };
  r.win = () => { r.st = "win"; r.zoom = null; sfx.win(); buzz(60); g.fx.confetti(g.w, 50); const k = r.T / F.time; const S = k > .5 && !r.hints ? 3 : k > .25 ? 2 : 1; const u = Math.round(F.time - r.T); g.end({ title: F.win, score: Math.max(1, Math.ceil(r.T)), stars: S, win: true, sub: `用了 ${Math.floor(u / 60)} 分 ${u % 60} 秒`, delay: 1300 }); };
  r.b = (c, x, y, w, h, label, fn, o = {}) => { if (!o.bare) { rr(c, x, y + 3, w, h, o.r ?? 8); c.fillStyle = "rgba(0,0,0,.3)"; c.fill(); rr(c, x, y, w, h, o.r ?? 8); c.fillStyle = o.col || "#f4ead8"; c.fill(); if (o.on) { c.strokeStyle = "#ffe04a"; c.lineWidth = 3; c.stroke(); } if (!o.mute) text(c, label, x + w / 2, y + h / 2 + 1, o.size || 20, o.ink || "#2c2430"); } r.btn.push({ x, y, w, h, label: String(label), fn }); };
  r.pad = ({ title, note, len, code, ok, bad }) => { let v = ""; r.open({ title, d(c) { if (note) text(c, note, 150, 46, 14, "#d8c8b0"); rr(c, 60, 58, 180, 44, 8); c.fillStyle = "#0c1c14"; c.fill(); for (let i = 0; i < len; i++) text(c, v[i] ?? "–", 150 + (i - (len - 1) / 2) * Math.min(34, 168 / len), 82, 28, "#6affa0"); ["1", "2", "3", "4", "5", "6", "7", "8", "9", "←", "0", "OK"].forEach((k, i) => r.b(c, 66 + (i % 3) * 58, 112 + Math.floor(i / 3) * 46, 52, 39, k, () => { if (k === "←") { v = v.slice(0, -1); sfx.tick(); } else if (k === "OK" || (v.length === len - 1 && v.length < len && (v += k))) { if (v === code()) { r.close(); ok(); } else { sfx.bad(); buzz(50); v = ""; r.say(bad || "不對"); } } else if (v.length < len) { v += k; sfx.click(); } }, { col: k === "OK" ? "#6ad88a" : k === "←" ? "#e8a08a" : null })); } }); };
  const slots = () => { const { w, h, l } = r.L; const s = l ? 46 : 50; const o = []; for (let i = 0; i < 6; i++) o.push(l ? [w - 64, g.top + 4 + (i + 1) * Math.min(52, (h - g.top - 8) / 6.4), s, s] : [66 + i * Math.min(56, (w - 74) / 6), h - 66, s, s]); return o; };
  const hb = () => { const { w, h, l } = r.L; return l ? [w - 64, g.top + 4, 46, 46] : [10, h - 66, 50, 50]; };
  const I = (p, b) => p.x > b[0] && p.x < b[0] + b[2] && p.y > b[1] && p.y < b[1] + b[3];
  r.down = (p) => {
    if (r.st !== "go") return; const { s, ox, oy, l, Z, zx, zy } = r.L;
    if (I(p, hb())) { r.hint(); return; }
    const S = slots(); for (let i = 0; i < r.inv.length; i++) if (I(p, S[i])) { r.item(r.inv[i]); return; }
    if (r.zoom) { const k = Z / 300, x = (p.x - zx) / k, y = (p.y - zy) / k; if (x < 0 || y < 0 || x > 300 || y > 300 || (x > 258 && y < 42)) { r.close(); sfx.tick(); return; } for (let i = r.btn.length - 1; i >= 0; i--) { const b = r.btn[i]; if (x > b.x - 2 && x < b.x + b.w + 2 && y > b.y - 2 && y < b.y + b.h + 2) { b.fn(); return; } } return; }
    const x = (p.x - ox) / s, y = (p.y - oy) / s; let best = null, bd = 1e9;
    for (const o of F.objs) { if (!o.tap || (o.vis && !o.vis(r))) continue; const b = l ? o.l : o.p, q = 9; if (x > b[0] - q && x < b[0] + b[2] + q && y > b[1] - q && y < b[1] + b[3] + q) { const d = Math.hypot(x - b[0] - b[2] / 2, y - b[1] - b[3] / 2) + Math.min(b[2], b[3]) * .3; if (d < bd) { bd = d; best = o; } } }
    if (best) best.tap(r); 
  };
  r.press = (lb, k = 0) => { r.btn = []; if (r.zoom) { const c = g.cv.getContext("2d"); c.save(); r.zoom.d(c, r); c.restore(); } const b = r.btn.filter((q) => q.label === String(lb))[k]; if (!b) throw new Error("no btn " + lb); b.fn(); };
  r.update = (dt) => { r.t += dt; r.mt = Math.max(0, r.mt - dt); if (r.st !== "go") return; r.T -= dt; const s = Math.max(0, Math.ceil(r.T)); if (s !== r.ls) { r.ls = s; g.hud("t", s, s < 11); if (s < 11) sfx.tick(); if (s === 60) r.say("只剩一分鐘了！"); } F.tick?.(r, dt); if (r.T <= 0) { r.st = "x"; r.zoom = null; sfx.lose(); g.end({ title: F.lose, score: 0, noBest: true, win: false, sub: `解開 ${r.n}/${F.steps}`, delay: 700 }); } };
  r.draw = (c) => {
    const { w, h, l, VW, VH, s, ox, oy, Z, zx, zy, aw, ah, ay } = r.L, m = g.state === "menu";
    c.fillStyle = F.bg; c.fillRect(-20, -20, w + 40, h + 40);
    c.save(); c.translate(ox, oy); c.scale(s, s); F.back(c, VW, VH, l, r); for (const o of F.objs) if (o.d && (!o.vis || o.vis(r))) { const b = l ? o.l : o.p; c.save(); o.d(c, b[0], b[1], b[2], b[3], r); c.restore(); } F.front?.(c, VW, VH, l, r); c.restore();
    if (m) return;
    const S = slots(), H0 = hb(); c.fillStyle = "rgba(10,8,18,.72)"; if (l) c.fillRect(w - 74, g.top - 2, 94, h); else c.fillRect(-20, h - 76, w + 40, 100);
    rr(c, ...H0, 12); c.fillStyle = "#ffd23a"; c.fill(); text(c, "💡", H0[0] + H0[2] / 2, H0[1] + H0[3] * .4, 22); text(c, "−15秒", H0[0] + H0[2] / 2, H0[1] + H0[3] * .82, 11, "#5a3a04");
    S.forEach((b, i) => { const k = r.inv[i]; rr(c, ...b, 10); c.fillStyle = k && r.sel === k ? "#ffe8a0" : k ? "rgba(255,255,255,.88)" : "rgba(255,255,255,.09)"; c.fill(); if (k && r.sel === k) { c.strokeStyle = "#ff9a2a"; c.lineWidth = 4; c.stroke(); } if (k) emoji(c, F.items[k][0], b[0] + b[2] / 2, b[1] + b[3] / 2, 30); });
    if (r.zoom) { c.fillStyle = "rgba(0,0,0,.62)"; if (l) c.fillRect(-20, -20, w - 54, h + 40); else c.fillRect(-20, -20, w + 40, h - 56); const k = Z / 300; c.save(); c.translate(zx, zy); c.scale(k, k); rr(c, 0, 0, 300, 300, 16); c.fillStyle = r.zoom.bg || F.panel || "#3a3448"; c.fill(); c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 2; c.stroke(); r.btn = []; c.save(); r.zoom.d(c, r); c.restore(); text(c, r.zoom.title, 150, 22, 18, "#fff"); circ(c, 279, 21, 14); c.fillStyle = "rgba(255,255,255,.2)"; c.fill(); text(c, "✕", 279, 22, 17, "#fff"); c.restore(); }
    if (r.mt > 0 && l && r.zoom) { const mw = zx - 22; c.globalAlpha = clamp(r.mt * 3); c.font = `700 15px ${FONT}`; const n = Math.ceil(c.measureText(r.msg).width / (mw - 26) + .15), H = n * 20 + 22; rr(c, 10, h / 2 - H / 2 + 20, mw, H, 10); c.fillStyle = "rgba(255,250,235,.95)"; c.fill(); wrap(c, r.msg, 10 + mw / 2, h / 2 + 20 - (n - 1) * 10, mw - 20, 15, "#2c2430", 1.33, { align: "center" }); c.globalAlpha = 1; } else if (r.mt > 0) { const a = clamp(r.mt * 3); const mw = l ? Math.min(aw - 20, 620) : w - 20, bx = l ? (aw - mw) / 2 : 10, by = l ? h - 38 : h - 122; const f = l ? 15 : 16; c.font = `700 ${f}px ${FONT}`; const two = c.measureText(r.msg).width > mw - 24; c.globalAlpha = a; rr(c, bx, by - (two && l ? 14 : 0), mw, l ? (two ? 48 : 34) : 42, 10); c.fillStyle = "rgba(255,250,235,.95)"; c.fill(); wrap(c, r.msg, bx + mw / 2, (l ? (two ? by - 2 : by + 17) : by + 21) - (two && !l ? 9 : 0), mw - 20, two ? f - 1 : f, "#2c2430", 1.25, { align: "center" }); c.globalAlpha = 1; }
    g.fx.draw(c);
  };
  return r;
}
