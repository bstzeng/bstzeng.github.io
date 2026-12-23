import { boot, clamp, rnd, irnd, pick, sfx, buzz, circ, rr, text, TAU, ease, noise, tone, lerp } from "../kit/kit.js";
// 食物：start→(步驟)→完成→燒焦。珍奶靠搖，不會焦
const F = {
  oyster: { name: "蚵仔煎", price: 70, t: 5.2, flip: true, burn: 4.5, unlock: 0 },
  tea: { name: "珍珠奶茶", price: 45, shakes: 6, unlock: 0 },
  chicken: { name: "大雞排", price: 80, t: 6.5, burn: 4, unlock: 1 },
  sausage: { name: "烤香腸", price: 40, t: 3.6, flip: true, burn: 3.2, unlock: 2 },
};
const NIGHT = 48;
let g, w = 390, h = 844, st, cust, stations, fly, spawnT, left, night, up, combo, served, lost, coins, steam = [];
const names = ["第一晚", "第二晚", "第三晚", "第四晚", "週末大夜"];
function stationsFor(n) { const L = []; const add = (k, c) => { for (let i = 0; i < c; i++) L.push({ k, s: 0, t: 0, fl: false, sh: 0, an: 0, wob: 0 }); }; add("oyster", 2 + (up.pan ? 1 : 0)); add("tea", 2); if (n >= 1) add("chicken", 1 + (up.fry ? 1 : 0)); if (n >= 2) add("sausage", 2); return L; }
function layout() {
  if (!stations) return; const land = w > h, n = stations.length, top = g.top, cy = land ? h * .5 : h * .47; g.counterY = cy;
  const cols = land ? Math.min(n, 8) : n <= 4 ? 2 : n <= 6 ? 3 : n <= 9 ? 3 : 4, rows = Math.ceil(n / cols), ah = h - cy - 26, aw = Math.min(w - 20, 900), cw = aw / cols, ch = Math.min(ah / rows, cw * 1.1);
  stations.forEach((s, i) => { const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols); s.x = w / 2 + (c - (inRow - 1) / 2) * cw; s.y = cy + 26 + (ah - ch * rows) / 2 + ch * (r + .5); s.r = Math.min(cw, ch) * .43; });
}
function slotX(i) { const n = Math.min(4, Math.max(3, Math.floor(w / 125))); return w / 2 + (i - (n - 1) / 2) * Math.min(w / n, 170); }
const maxC = () => Math.min(4, Math.max(3, Math.floor(w / 125)));
const looks = () => ({ skin: pick(["#ffd9b8", "#f3c197", "#d89a6a", "#ffe3cc"]), hair: pick(["#2b2130", "#5a3825", "#1c1c24", "#a55b2a", "#7a7a86"]), shirt: pick(["#ff6f59", "#43aa8b", "#577590", "#f9c74f", "#9d4edd", "#4d96ff"]), style: irnd(0, 3) });
function spawn() {
  const max = maxC(), used = cust.map((c) => c.i), free = [...Array(max).keys()].filter((i) => !used.includes(i)); if (!free.length) return;
  const av = Object.keys(F).filter((k) => F[k].unlock <= night), n = Math.min(3, rnd() < .45 ? 1 : rnd() < .75 || night < 2 ? 2 : 3), items = Array.from({ length: n }, () => ({ k: pick(av), ok: false })), p = (15 + n * 5 - night * 1.3) * (up.lamp ? 1.3 : 1);
  cust.push({ i: pick(free), items, p, pm: p, a: 0, out: 0, happy: 0, l: looks(), ph: rnd(9) });
}
function deliver(k, q, x, y) {
  const c = cust.filter((c) => !c.out && c.items.some((i) => i.k === k && !i.ok)).sort((a, b) => a.p - b.p)[0]; if (!c) return false;
  const it = c.items.find((i) => i.k === k && !i.ok); it.ok = true; fly.push({ k, q, x, y, c, it, t: 0 }); sfx.whoosh(.7); return true;
}
function land(f) {
  const c = f.c, pr = Math.round(F[f.k].price * (f.q ? 1.5 : 1) * (up.price ? 1.2 : 1)); f.it.done = true; c.earn = (c.earn || 0) + pr; const X = slotX(c.i), Y = g.counterY - 70;
  if (c.items.every((i) => i.done)) { combo++; const tip = Math.round(c.p / c.pm * 30 * (1 + Math.min(combo, 10) * .1)); const all = c.earn + tip; coins += all; served++; c.out = .01; c.happy = 1; sfx.coin(); buzz(20); g.fx.say(`+${all}`, X, Y - 60, "#ffd23f", 30); if (combo > 2) g.fx.say(`連續 ${combo} 位`, X, Y - 95, "#fff", 18); g.fx.burst(X, Y, ["#ffd23f", "#fff2b0"], 16, { sp: 220 }); g.hud("coin", coins, true); } else sfx.pop(3);
}
function food(c, k, x, y, r, st = 1, cook = 1) {
  c.save(); c.translate(x, y); c.scale(r / 40, r / 40); const mix = (a, b, t) => { const f = (s, i) => parseInt(s.slice(i, i + 2), 16); return `rgb(${[1, 3, 5].map((i) => Math.round(lerp(f(a, i), f(b, i), clamp(t)))).join()})`; };
  if (k === "oyster") {
    c.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU, q = 31 + Math.sin(a * 5 + 1) * 3; c.lineTo(Math.cos(a) * q, Math.sin(a) * q * .82); } c.closePath(); c.fillStyle = cook < 1 ? mix("#f4f1dc", "#f0b53c", cook) : mix("#f0b53c", "#2b1a10", (cook - 1) * 1.2); c.fill(); c.strokeStyle = "rgba(120,60,0,.35)"; c.lineWidth = 2; c.stroke();
    c.fillStyle = "#6fae4c"; for (const [a, b, q] of [[-14, -8, .4], [10, -12, -.5], [0, 10, .9], [18, 6, .2]]) { c.save(); c.translate(a, b); c.rotate(q); c.beginPath(); c.ellipse(0, 0, 8, 3.4, 0, 0, TAU); c.fill(); c.restore(); }
    for (const [a, b] of [[-17, 6], [-3, -3], [12, 3], [2, 17], [-6, -17]]) { c.fillStyle = "#8d8f8a"; c.beginPath(); c.ellipse(a, b, 6, 4.6, .4, 0, TAU); c.fill(); c.fillStyle = "#d8d9cf"; c.beginPath(); c.ellipse(a - 1, b - 1, 3.4, 2.4, .4, 0, TAU); c.fill(); }
    if (st) { c.strokeStyle = "#d8412f"; c.lineWidth = 4.5; c.lineCap = "round"; c.beginPath(); c.moveTo(-20, -4); c.quadraticCurveTo(-8, -20, 0, -2); c.quadraticCurveTo(8, 16, 21, -2); c.stroke(); }
  } else if (k === "tea") {
    c.beginPath(); c.moveTo(-19, -24); c.lineTo(19, -24); c.lineTo(14, 32); c.quadraticCurveTo(0, 36, -14, 32); c.closePath(); c.fillStyle = "rgba(255,255,255,.35)"; c.fill(); const L = -24 + 6;
    c.beginPath(); c.moveTo(-18.3, L); c.lineTo(18.3, L); c.lineTo(14, 31); c.quadraticCurveTo(0, 35, -14, 31); c.closePath(); if (cook >= 1) c.fillStyle = "#c98f5e"; else { const q = c.createLinearGradient(0, -20, 0, 32); q.addColorStop(0, "#fff3e2"); q.addColorStop(.35 + cook * .3, "#e8c8a0"); q.addColorStop(1, "#8a4f28"); c.fillStyle = q; } c.fill();
    c.fillStyle = "#2c1712"; for (const [a, b] of [[-9, 27], [-1, 29], [7, 27], [-5, 20], [4, 21], [11, 20], [-11, 19]]) { circ(c, a, b, 4); c.fill(); }
    c.fillStyle = "#ff7a8a"; rr(c, -22, -30, 44, 8, 4); c.fill(); if (st) { c.strokeStyle = "#ff5d73"; c.lineWidth = 5; c.beginPath(); c.moveTo(4, -28); c.lineTo(12, -48); c.stroke(); } c.fillStyle = "rgba(255,255,255,.3)"; rr(c, -14, -16, 5, 34, 3); c.fill();
  } else if (k === "chicken") {
    c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, q = 30 + Math.sin(a * 3) * 4 + Math.sin(a * 7) * 2; c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 1.02); } c.closePath(); c.fillStyle = cook < 1 ? mix("#f6dcc0", "#d9862b", cook) : mix("#d9862b", "#22130c", (cook - 1) * 1.2); c.fill(); c.strokeStyle = "rgba(90,40,0,.45)"; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = "rgba(255,225,150,.45)"; for (let i = 0; i < 15; i++) { circ(c, Math.sin(i * 7.1) * 22, Math.cos(i * 4.7) * 22, 2.4); c.fill(); } if (st) { c.fillStyle = "#b4231a"; for (let i = 0; i < 12; i++) c.fillRect(Math.sin(i * 3.7) * 20, Math.cos(i * 5.3) * 20, 2.6, 2.6); }
  } else {
    c.rotate(-.5); c.strokeStyle = "#d9b27a"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(42, 0); c.stroke(); c.beginPath(); c.ellipse(-4, 0, 29, 12, 0, 0, TAU); c.fillStyle = cook < 1 ? mix("#f2a3a0", "#b8402a", cook) : mix("#b8402a", "#1d100c", (cook - 1) * 1.2); c.fill(); c.strokeStyle = "rgba(60,10,0,.5)"; c.lineWidth = 2; for (const a of [-16, -6, 4, 14]) { c.beginPath(); c.moveTo(a - 3, -7); c.lineTo(a + 3, 7); c.stroke(); } c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.ellipse(-8, -5, 15, 2.2, 0, 0, TAU); c.fill();
  } c.restore();
}
function person(c, q, x, y, s) {
  const mood = q.happy ? 1 : q.p / q.pm; c.save(); c.translate(x, y + Math.sin(g.t * 3 + q.ph) * 2); c.scale(s, s); const a = q.out ? 1 - ease.in(clamp(q.out / .7)) : ease.back(clamp(q.a)); c.globalAlpha = clamp(a * 1.4); c.translate(0, (1 - a) * 60);
  rr(c, -30, 8, 60, 70, 22); c.fillStyle = q.l.shirt; c.fill(); c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(-30, 34, 60, 7);
  if (q.l.style === 1) { circ(c, 0, -20, 37); c.fillStyle = q.l.hair; c.fill(); rr(c, -36, -22, 72, 44, 14); c.fill(); }
  circ(c, 0, -18, 31); c.fillStyle = mood < .3 && !q.happy ? "#ff9a7d" : q.l.skin; c.fill(); c.fillStyle = q.l.hair; c.beginPath(); c.arc(0, -22, 32.5, Math.PI, TAU); c.quadraticCurveTo(16, -34, 0, -34); c.quadraticCurveTo(-22, -34, -32.5, -22); c.fill();
  if (q.l.style === 2) { c.fillStyle = q.l.shirt; c.beginPath(); c.arc(0, -28, 32, Math.PI, TAU); c.fill(); rr(c, -6, -33, 44, 7, 3); c.fill(); } if (q.l.style === 3) { circ(c, 0, -56, 11); c.fill(); }
  c.fillStyle = "#2a1c22"; if (q.happy) { c.strokeStyle = "#2a1c22"; c.lineWidth = 3; for (const e of [-11, 11]) { c.beginPath(); c.arc(e, -13, 5, Math.PI, TAU); c.stroke(); } } else for (const e of [-11, 11]) { circ(c, e, -15, 3.8); c.fill(); }
  if (mood < .3 && !q.happy) { c.strokeStyle = "#2a1c22"; c.lineWidth = 3; c.beginPath(); c.moveTo(-17, -25); c.lineTo(-6, -20); c.moveTo(17, -25); c.lineTo(6, -20); c.stroke(); } c.strokeStyle = "#2a1c22"; c.lineWidth = 2.8; c.lineCap = "round"; c.beginPath(); if (mood > .55) c.arc(0, -8, 8, .25, Math.PI - .25); else if (mood > .3) { c.moveTo(-6, -2); c.lineTo(6, -2); } else c.arc(0, 4, 8, Math.PI + .3, -.3); c.stroke();
  c.globalAlpha = .4 * clamp(a); c.fillStyle = "#ff7a7a"; circ(c, -20, -6, 5); c.fill(); circ(c, 20, -6, 5); c.fill(); c.restore();
}
function startNight() { stations = stationsFor(night); cust = []; fly = []; spawnT = .3; left = NIGHT; layout(); g.toast(names[night] + "開張！", 1500); g.hud("night", `${night + 1}/5`); }
const UPS = { pan: ["🍳", "加一口煎台", "多一個位置煎蚵仔煎"], fry: ["🍗", "加一座油鍋", "雞排可以同時炸兩塊"], lamp: ["🏮", "掛上紅燈籠", "客人的耐心多三成"], price: ["🏅", "美食節推薦", "所有餐點貴兩成"], heat: ["🔥", "大火快炒", "料理快四分之一"], safe: ["⏲️", "計時器", "食物晚兩秒才會焦"], hand: ["💪", "麒麟臂", "珍奶少搖三下"] };
function tap(s) {
  const f = F[s.k];
  if (s.k === "tea") { if (s.s === 0) { s.s = 1; s.sh = 0; sfx.pop(1); } else if (s.s === 1) { s.sh++; s.wob = 1; noise(.07, { vol: .25, f: 3000, q: .8 }); buzz(8); if (s.sh >= f.shakes - (up.hand ? 3 : 0)) { s.s = 2; sfx.good(); } } else if (deliver("tea", true, s.x, s.y)) s.s = 0; else none(); return; }
  if (s.s === 0) { s.s = 1; s.t = 0; s.fl = false; noise(.5, { vol: .25, f: 5000, to: 2500, q: .6 }); return; }
  if (s.k !== "tea" && s.t > f.t + burnT(f)) { s.s = 0; sfx.bad(); g.fx.say("燒焦了", s.x, s.y - s.r, "#ff8f7a", 20); combo = 0; return; }
  if (f.flip && !s.fl) { if (s.t < f.t * .38) return g.fx.say("還沒熟", s.x, s.y - s.r, "#fff", 18, .5); s.fl = true; s.an = 1; s.q = s.t < f.t * .72; if (s.t > f.t) s.t = f.t * .7; sfx.whoosh(); noise(.4, { vol: .25, f: 5000, to: 2500, q: .6, at: .25 }); return; }
  if (s.t < f.t) return g.fx.say("還沒熟", s.x, s.y - s.r, "#fff", 18, .5);
  const q = s.t < f.t + 1.6; if (deliver(s.k, q, s.x, s.y)) { if (q) g.fx.say("完美", s.x, s.y - s.r, "#9dffb0", 20, .6); s.s = 0; } else none();
  function none() { g.fx.say("現在沒人點", s.x, s.y - s.r, "#fff", 18, .6); sfx.tick(); }
}
const burnT = (f) => f.burn + (up.safe ? 2 : 0);
boot({
  id: "market", title: "夜市老闆", tag: "五個晚上，一個攤位。在客人翻臉之前把東西端出去。",
  theme: { a: "#ffd23f", b: "#ff5a4f", bg: "#23142e", on: "#3a1a10" }, hud: { night: "晚上", time: "打烊", coin: "營業額" }, unit: " 元",
  how: [["🍳", "點空的煎台開始煮，出現<b>翻面</b>就再點一下，熟了點一下出餐"], ["🧋", "珍奶要<b>連點搖勻</b>，不會燒焦，可以先做好放著"], ["⭐", "剛熟就出餐算<b>完美</b>，多賺五成"]],
  init(k) { g = k; up = {}; night = 1; coins = 0; stations = stationsFor(2); cust = [0, 1, 2].map((i) => ({ i, items: [{ k: ["oyster", "tea", "sausage"][i] }], p: 9, pm: 10, a: 1, out: 0, l: looks(), ph: i })); fly = []; },
  resize(a, b) { w = a; h = b; layout(); },
  menu() { if (cust) cust = [0, 1, 2].map((i) => ({ i, items: [{ k: ["oyster", "tea", "sausage"][i] }], p: 9, pm: 10, a: 1, out: 0, l: looks(), ph: i })); layout(); },
  start() { up = {}; night = 0; coins = 0; combo = 0; served = 0; lost = 0; g.hud("coin", 0); startNight(); },
  down(p) { const s = stations.find((s) => Math.abs(p.x - s.x) < s.r * 1.12 && Math.abs(p.y - s.y) < s.r * 1.12); if (s) tap(s); },
  update(dt) {
    left -= dt; g.hud("time", Math.max(0, Math.ceil(left))); spawnT -= dt; if (left > 6 && (spawnT < 0 || !cust.some((c) => !c.out))) { spawn(); spawnT = rnd(4.6, 6.5) - night * .55; }
    for (const s of stations) { s.an = Math.max(0, s.an - dt * 3); s.wob = Math.max(0, s.wob - dt * 5); if (s.s === 1 && s.k !== "tea") { const f = F[s.k], b = s.t; if (f.flip && !s.fl) s.t = Math.min(s.t + dt * (up.heat ? 1.25 : 1), f.t + burnT(f) + .1); else s.t += dt * (up.heat ? 1.25 : 1); if (b < f.t && s.t >= f.t && (s.fl || !f.flip)) { tone(1400, .1, { type: "triangle", vol: .2 }); } if (rnd() < dt * 5) steam.push({ x: s.x + rnd(-s.r, s.r) * .5, y: s.y, l: 1, b: s.t > f.t + burnT(f) }); } }
    for (const c of cust) { c.a = Math.min(1, c.a + dt * 3); if (c.out) c.out += dt; else if (!fly.some((f) => f.c === c)) { c.p -= dt; if (c.p <= 0) { c.out = .01; lost++; combo = 0; sfx.bad(); buzz(40); g.fx.say("走人了！", slotX(c.i), g.counterY - 130, "#ff8f7a", 24); } } }
    cust = cust.filter((c) => c.out < .7);
    for (const f of fly) { f.t += dt * 2.8; if (f.t >= 1) land(f); } fly = fly.filter((f) => f.t < 1);
    if (left <= 0 && !fly.length) {
      if (night >= 4) return g.end({ title: "收攤！", score: coins, sub: `招待 ${served} 位客人，走掉 ${lost} 位`, delay: 900 });
      night++; const pool = Object.keys(UPS).filter((k) => !up[k] && !(k === "fry" && night < 1)); const o = []; while (o.length < 3) { const k = pick(pool); if (!o.includes(k)) o.push(k); }
      const nw = Object.values(F).find((f) => f.unlock === night); g.choose(`${names[night - 1]}結束`, `目前 ${coins.toLocaleString()} 元${nw ? `，明晚新菜色：${nw.name}` : ""}。\n選一項升級：`, o.map((k) => ({ icon: UPS[k][0], name: UPS[k][1], sub: UPS[k][2], fn() { up[k] = 1; startNight(); } })));
    }
  },
  draw(c) {
    const cy = g.counterY, sk = c.createLinearGradient(0, 0, 0, cy); sk.addColorStop(0, "#1a1030"); sk.addColorStop(1, "#6b2f52"); c.fillStyle = sk; c.fillRect(-20, -20, w + 40, h + 40);
    for (let i = 0; i < 9; i++) { const x = (i * 97 + 30) % (w + 80) - 40, bh = 90 + (i * 53) % 110; c.fillStyle = i % 2 ? "#2a1840" : "#341c48"; c.fillRect(x, cy - bh - 40, 78, bh + 60); c.fillStyle = "#ffcb6b"; for (let k = 0; k < 6; k++) if ((i * 7 + k * 3) % 4) { c.globalAlpha = .5; c.fillRect(x + 12 + (k % 2) * 34, cy - bh - 24 + Math.floor(k / 2) * 30, 14, 16); } c.globalAlpha = 1; }
    const aw = 34; for (let i = -1; i < w / aw + 1; i++) { c.fillStyle = i % 2 ? "#f4ece0" : "#e2483d"; c.beginPath(); c.moveTo(i * aw, 0); c.lineTo((i + 1) * aw, 0); c.lineTo((i + 1) * aw, g.top + 4); c.arc((i + .5) * aw, g.top + 4, aw / 2, 0, Math.PI); c.closePath(); c.fill(); }
    for (let i = 0; i < Math.ceil(w / 90); i++) { const x = 45 + i * 90, y = g.top + 48 + Math.sin(g.t * 1.5 + i) * 3; c.strokeStyle = "#3a1a20"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, g.top + 14); c.lineTo(x, y - 14); c.stroke(); const q = c.createRadialGradient(x, y, 2, x, y, 60); q.addColorStop(0, "rgba(255,150,60,.45)"); q.addColorStop(1, "rgba(255,150,60,0)"); c.fillStyle = q; c.fillRect(x - 60, y - 60, 120, 120); c.beginPath(); c.ellipse(x, y, 15, 17, 0, 0, TAU); c.fillStyle = "#ff5a3c"; c.fill(); c.fillStyle = "#ffcf3f"; c.fillRect(x - 7, y - 19, 14, 4); c.fillRect(x - 7, y + 15, 14, 4); }
    const ps = clamp(Math.min((cy - g.top) / 330, w / maxC() / 105), .55, 1.25);
    for (const q of cust) {
      const x = slotX(q.i), y = cy - 62 * ps; person(c, q, x, y, ps); if (q.out || q.a < .6) continue; const n = q.items.length, iw = 36 * ps, bw = Math.max(74 * ps, n * iw + 14), by = y - 118 * ps; rr(c, x - bw / 2, by - 24 * ps, bw, 56 * ps, 14); c.fillStyle = "#fffaf0"; c.fill(); c.beginPath(); c.moveTo(x - 8, by + 31 * ps); c.lineTo(x + 8, by + 31 * ps); c.lineTo(x, by + 41 * ps); c.fill();
      q.items.forEach((it, i) => { const ix = x + (i - (n - 1) / 2) * iw; c.globalAlpha = it.done ? .3 : 1; food(c, it.k, ix, by - 2, 15.5 * ps); c.globalAlpha = 1; if (it.done) text(c, "✓", ix, by, 24 * ps, "#2a9d4a"); });
      const r = clamp(q.p / q.pm); rr(c, x - bw / 2 + 8, by + 19 * ps, bw - 16, 7 * ps, 4); c.fillStyle = "#e6dccb"; c.fill(); rr(c, x - bw / 2 + 8, by + 19 * ps, (bw - 16) * r, 7 * ps, 4); c.fillStyle = r > .55 ? "#43b36b" : r > .3 ? "#f2a93b" : "#e2483d"; c.fill();
    }
    c.fillStyle = "#a8622f"; c.fillRect(-20, cy, w + 40, h); c.fillStyle = "#d18a4a"; c.fillRect(-20, cy, w + 40, 18); c.fillStyle = "rgba(0,0,0,.16)"; c.fillRect(-20, cy + 18, w + 40, 6); c.strokeStyle = "rgba(60,25,5,.22)"; c.lineWidth = 2; for (let y = cy + 60; y < h; y += 46) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (const s of stations) {
      const f = F[s.k], { x, y, r } = s; rr(c, x - r * 1.07, y - r * 1.0, r * 2.14, r * 2.14, r * .3); c.fillStyle = "rgba(40,15,5,.35)"; c.fill();
      if (s.k === "tea") { rr(c, x - r, y - r, r * 2, r * 2, r * .28); c.fillStyle = "#bfe3dc"; c.fill(); rr(c, x - r * .84, y - r * .84, r * 1.68, r * 1.68, r * .2); c.fillStyle = "#9fcfc6"; c.fill(); }
      else if (s.k === "oyster") { circ(c, x, y, r); c.fillStyle = "#24262c"; c.fill(); circ(c, x, y, r * .88); c.fillStyle = "#3a3d46"; c.fill(); c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r * .8, 3.4, 4.6); c.stroke(); }
      else if (s.k === "chicken") { rr(c, x - r, y - r, r * 2, r * 2, r * .28); c.fillStyle = "#8b9099"; c.fill(); rr(c, x - r * .85, y - r * .85, r * 1.7, r * 1.7, r * .2); c.fillStyle = "#e0a035"; c.fill(); if (s.s) for (let i = 0; i < 9; i++) { circ(c, x + Math.sin(i * 5 + g.t * 2) * r * .68, y + Math.cos(i * 3.3 + g.t * 2.7) * r * .68, 2 + (i * 1.7 + g.t * 9) % 4); c.fillStyle = "rgba(255,240,190,.75)"; c.fill(); } }
      else { rr(c, x - r, y - r, r * 2, r * 2, r * .22); c.fillStyle = "#4a2018"; c.fill(); for (let i = 0; i < 6; i++) { circ(c, x + ((i % 3) - 1) * r * .5, y + (i > 2 ? .35 : -.35) * r, r * .22); c.fillStyle = `rgba(255,${90 + 50 * Math.sin(g.t * 4 + i)},30,.75)`; c.fill(); } c.strokeStyle = "#17171b"; c.lineWidth = 4; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * r * .38, y - r * .9); c.lineTo(x + i * r * .38, y + r * .9); c.stroke(); } }
      if (s.s === 0) { c.globalAlpha = .28; food(c, s.k, x, y - r * .05, r * .62, 1, 1); c.globalAlpha = 1; text(c, f.name, x, y + r * .72, clamp(r * .27, 13, 20), "#fff", { stroke: "rgba(30,10,5,.75)", sw: 4 }); continue; }
      const ck = s.k === "tea" ? (s.s === 2 ? 1 : s.sh / f.shakes * .9) : s.t <= f.t ? s.t / f.t : s.t < f.t + burnT(f) ? 1 : 1.7, lift = Math.sin(s.an * Math.PI) * r * .9, wx = s.wob ? Math.sin(g.t * 60) * r * .14 : 0;
      c.save(); c.translate(x + wx, y - lift); if (s.an) c.scale(1, Math.cos(s.an * Math.PI * 2) || .05); food(c, s.k, 0, 0, r * .72, s.s === 2 || (s.k !== "tea" && s.t >= f.t && (s.fl || !f.flip)), ck); c.restore();
      let lab = "", col = "#ffd23f"; if (s.k === "tea") lab = s.s === 2 ? "出餐！" : "連點搖勻"; else if (s.t > f.t + burnT(f)) { lab = "焦了，丟掉"; col = "#ff9a86"; } else if (f.flip && !s.fl && s.t > f.t * .45) lab = "翻面！"; else if (s.t >= f.t && (s.fl || !f.flip)) { lab = "出餐！"; col = "#9dffb0"; }
      if (lab) text(c, lab, x, y + r * .76, clamp(r * .3, 14, 22) * (1 + Math.sin(g.t * 9) * .05), col, { stroke: "rgba(30,10,5,.85)", sw: 5 });
      const pr = s.k === "tea" ? (s.s === 2 ? 1 : s.sh / (f.shakes - (up.hand ? 3 : 0))) : s.t < f.t ? s.t / f.t : 1 - clamp((s.t - f.t) / burnT(f)); c.lineWidth = r * .1; c.lineCap = "round"; c.strokeStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.arc(x, y, r * .97, -Math.PI / 2, TAU - Math.PI / 2); c.stroke(); c.strokeStyle = s.k !== "tea" && s.t > f.t ? "#ff6b4a" : ck >= 1 ? "#9dffb0" : "#ffd23f"; c.beginPath(); c.arc(x, y, r * .97, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(pr)); c.stroke();
    }
    for (let i = steam.length; i--;) { const q = steam[i]; q.l -= .018; q.y -= .9; q.x += Math.sin(q.y * .06) * .5; if (q.l <= 0) { steam.splice(i, 1); continue; } circ(c, q.x, q.y, 14 - q.l * 8); c.fillStyle = q.b ? `rgba(30,20,20,${q.l * .5})` : `rgba(255,255,255,${q.l * .2})`; c.fill(); }
    for (const f of fly) { const t = ease.inOut(f.t), tx = slotX(f.c.i), ty = cy - 60; food(c, f.k, lerp(f.x, tx, t), lerp(f.y, ty, t) - Math.sin(t * Math.PI) * 90, 32); }
    g.fx.draw(c);
  },
});
