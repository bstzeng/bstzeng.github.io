import { boot, sfx, buzz, text, rr, clamp, lerp, ease, noise, wait, circ, TAU } from "../kit/kit.js";
import { deck, drawCard, drawChip, chipStack } from "../kit/cards.js";
let g, w = 390, h = 844, shoe, me, dl, bank, bet, phase = "idle", hand, cur, hint = false, cards = [], msg = "", total = 10, free = false, token = 0, last = 50, peak;
const val = (cs) => { let t = 0, a = 0; for (const c of cs) { const v = Math.min(10, c.r + 1); t += v; if (v === 1) a++; } let soft = false; if (a && t + 10 <= 21) { t += 10; soft = true; } return { t, soft }; };
const bj = (H) => H.cs.length === 2 && val(H.cs).t === 21 && !H.split;
const CW = () => clamp(Math.min(w * .25, h * .145), 48, 130);
function pos(who, i, n, H = 0, HN = 1) { const cw = CW(), land = w > h, dy = land ? g.top + cw * .85 : h * .24, my = land ? h * .6 : h * .55, cx = who === "d" ? w / 2 : w / 2 + (H - (HN - 1) / 2) * w * .46, sp = Math.min(cw * (HN > 1 ? .42 : .62), (HN > 1 ? w * .42 : w * .8) / Math.max(1, n)); return [cx + (i - (n - 1) / 2) * sp, who === "d" ? dy : my]; }
function place() { dl.cs.forEach((c, i) => { [c.tx, c.ty] = pos("d", i, dl.cs.length); }); me.forEach((H, k) => H.cs.forEach((c, i) => { [c.tx, c.ty] = pos("m", i, H.cs.length, k, me.length); })); }
function give(H, up = true) { if (shoe.length < 20) shoe = deck(4); const c = { ...shoe.pop(), x: w + 60, y: g.top, f: 0, up, rot: 1.4 }; H.cs.push(c); cards.push(c); place(); noise(.09, { vol: .22, f: 2600, to: 5000, q: .7 }); return c; }
const sleep = async (ms) => { const k = token; await wait(ms); while (g.state === "pause") await wait(100); if (k !== token || g.state !== "play") throw 0; };
const run = (f) => f().catch((e) => { if (e !== 0) throw e; });
function betUI() {
  phase = "bet"; cards = []; me = [{ cs: [] }]; dl = { cs: [] }; msg = ""; bet = Math.min(bet, bank); hud();
  g.dock([{ html: "清除", fn() { bet = 0; hud(); sfx.click(); } }, { html: `上次 ${last}`, fn() { bet = Math.min(last, bank); hud(); sfx.click(); } }, { html: "發牌", main: 1, fn() { if (bet < 5) return g.toast("先點籌碼下注"); last = bet; bank -= bet; hud(); run(deal); } }]);
}
function hud() { g.hud("bank", bank.toLocaleString()); g.hud("bet", me?.reduce((a, H) => a + (H.bet || 0), 0) || bet); g.hud("hand", free ? hand + 1 : `${Math.min(hand + 1, total)}/${total}`); }
async function deal() {
  phase = "deal"; g.dock(null); me = [{ cs: [], bet }]; dl = { cs: [] }; hud(); give(me[0]); await sleep(260); give(dl); await sleep(260); give(me[0]); await sleep(260); give(dl, false); await sleep(500); cur = 0;
  if (bj(me[0]) || val(dl.cs).t === 21) return dealer(); turn();
}
/** 基本策略（多副牌、莊家軟 17 停） */
function advise() {
  const H = me[cur], { t, soft } = val(H.cs), d = Math.min(10, dl.cs[0].r + 1), can = H.cs.length === 2 && bank >= H.bet, D = (x) => (can ? "加倍" : x);
  if (splittable()) { const p = Math.min(10, H.cs[0].r + 1); if (p === 1 || p === 8 || (p === 9 && ![7, 10, 1].includes(d)) || ((p === 2 || p === 3 || p === 7) && d >= 2 && d <= 7) || (p === 6 && d >= 2 && d <= 6)) return "分牌"; }
  if (soft) { if (t >= 19) return "停牌"; if (t === 18) return d >= 3 && d <= 6 ? D("停牌") : d === 9 || d === 10 || d === 1 ? "要牌" : "停牌"; if (d >= (t === 17 ? 3 : t >= 15 ? 4 : 5) && d <= 6) return D("要牌"); return "要牌"; }
  if (t >= 17) return "停牌"; if (t >= 13) return d >= 2 && d <= 6 ? "停牌" : "要牌"; if (t === 12) return d >= 4 && d <= 6 ? "停牌" : "要牌"; if (t === 11) return d === 1 ? "要牌" : D("要牌"); if (t === 10) return d >= 2 && d <= 9 ? D("要牌") : "要牌"; if (t === 9) return d >= 3 && d <= 6 ? D("要牌") : "要牌"; return "要牌";
}
const splittable = () => { const H = me[cur]; return me.length === 1 && H.cs.length === 2 && Math.min(9, H.cs[0].r) === Math.min(9, H.cs[1].r) && bank >= H.bet; };
function turn() {
  const H = me[cur]; if (val(H.cs).t >= 21) return next(); phase = "turn"; const a = advise(), T = (s) => (hint && a === s ? `${s}<small>建議</small>` : s), m = (s) => !hint || a === s;
  const L = [{ html: T("要牌"), main: hint ? m("要牌") : 1, fn() { act(async () => { give(H); await sleep(420); val(H.cs).t >= 21 ? next() : turn(); }); } }, { html: T("停牌"), main: hint ? m("停牌") : 1, fn() { act(async () => next()); } }];
  if (H.cs.length === 2 && bank >= H.bet) L.push({ html: T("加倍"), main: hint && m("加倍"), fn() { act(async () => { bank -= H.bet; H.bet *= 2; hud(); sfx.coin(); give(H); await sleep(600); next(); }); } });
  if (splittable()) L.push({ html: T("分牌"), main: hint && m("分牌"), fn() { act(async () => { bank -= H.bet; const N = { cs: [H.cs.pop()], bet: H.bet, split: true }; H.split = true; me.push(N); place(); hud(); await sleep(300); give(H); await sleep(300); give(N); await sleep(450); turn(); }); } });
  g.dock(L);
}
function act(f) { phase = "busy"; g.dock(null); run(f); }
function next() { if (cur + 1 < me.length) { cur++; turn(); } else run(dealer); }
async function dealer() {
  phase = "dealer"; g.dock(null); cur = -1; await sleep(350); dl.cs[1].up = true; sfx.whoosh(.6); await sleep(600);
  const alive = me.some((H) => val(H.cs).t <= 21 && !bj(H)); while (alive && val(dl.cs).t < 17) { give(dl); await sleep(650); }
  const D = val(dl.cs).t, db = dl.cs.length === 2 && D === 21; let win = 0, stake = 0;
  for (const H of me) { const t = val(H.cs).t; stake += H.bet; let r; if (t > 21) r = 0; else if (bj(H) && !db) r = 2.5; else if (db && !bj(H)) r = 0; else if (D > 21 || t > D) r = 2; else r = t === D ? 1 : 0; H.res = t > 21 ? "爆牌" : r === 2.5 ? "黑傑克！" : r === 2 ? "贏" : r === 1 ? "平手" : "輸"; win += Math.floor(H.bet * r); }
  bank += win; peak = Math.max(peak, bank); const net = win - stake; msg = net > 0 ? `贏得 ${net}` : net < 0 ? `輸 ${-net}` : "平手，退回籌碼"; phase = "result"; hud(); if (net > 0) { sfx.win(); buzz(40); g.fx.confetti(w, net >= stake ? 60 : 25); } else if (net < 0) sfx.bad(); else sfx.tap();
  await sleep(1700); hand++; if (bank < 5) return g.end({ title: "籌碼輸光了", score: free ? peak : bank, sub: free ? `玩了 ${hand} 局，最高到過 ${peak.toLocaleString()}` : `撐了 ${hand} 局`, win: false }); if (!free && hand >= total) return g.end({ title: "十局結束", score: bank, sub: bank >= 1000 ? `比開始多了 ${(bank - 1000).toLocaleString()}` : `比開始少了 ${(1000 - bank).toLocaleString()}` }); bet = Math.min(last, bank); betUI();
}
const chips = [5, 25, 100, 500]; const chipPos = () => chips.map((v, i) => [w / 2 + (i - 1.5) * Math.min(w * .21, 110), h * (w > h ? .74 : .72), Math.min(w * .088, h * .07, 46), v]);
boot({
  id: "blackjack", title: "21 點", tag: "1,000 枚虛擬籌碼，看你十局後剩多少。籌碼沒有任何金錢價值。",
  theme: { a: "#f0c14b", b: "#c8233a", bg: "#0c2a22", on: "#2a1a05" }, hud: { hand: "局數", bank: "籌碼", bet: "下注" }, unit: " 籌碼",
  how: [["🃏", "點數比莊家更接近 <b>21</b> 就贏，超過就爆牌"], ["⭐", "一開始就拿到 21 是<b>黑傑克</b>，賠 1.5 倍"], ["💡", "練習模式會提示每一步的<b>基本策略</b>"]],
  modes: [{ id: "ten", name: "十局挑戰", sub: "比誰剩最多" }, { id: "learn", name: "練習模式", sub: "有策略提示" }],
  init(k) { g = k; me = [{ cs: [{ s: 0, r: 0 }, { s: 1, r: 10 }], bet: 100 }]; dl = { cs: [{ s: 2, r: 11 }, { s: 3, r: 6 }] }; for (const c of [...me[0].cs, ...dl.cs]) { c.f = 1; c.up = true; c.rot = 0; } dl.cs[1].up = false; dl.cs[1].f = 0; cards = [...me[0].cs, ...dl.cs]; place(); cards.forEach((c) => { c.x = c.tx; c.y = c.ty; }); },
  resize(a, b) { w = a; h = b; if (me && g) place(); },
  start(m) { token++; hint = free = m === "learn"; shoe = deck(4); bank = peak = 1000; hand = 0; bet = 50; last = 50; betUI(); },
  down(p) { if (phase !== "bet") return; for (const [x, y, r, v] of chipPos()) if (Math.hypot(p.x - x, p.y - y) < r * 1.2) { if (bet + v > bank) return g.toast("籌碼不夠"); bet += v; hud(); sfx.click(); buzz(6); g.fx.burst(w / 2, h * .5, "#f0c14b", 5, { sp: 120, g: 0, life: .3, size: 3 }); return; } if (Math.hypot(p.x - w / 2, p.y - h * .5) < 80) { bet = 0; hud(); sfx.click(); } },
  update() {},
  draw(c) {
    const q = c.createRadialGradient(w / 2, h * .42, 20, w / 2, h * .42, Math.max(w, h) * .75); q.addColorStop(0, "#1f7a5a"); q.addColorStop(1, "#0b3529"); c.fillStyle = q; c.fillRect(-20, -20, w + 40, h + 40);
    const my = w > h ? h * .42 : h * .395; c.save(); c.strokeStyle = "rgba(240,205,120,.35)"; c.lineWidth = 2; c.beginPath(); c.ellipse(w / 2, my - h * .3, w * .62, h * .33, 0, .35, Math.PI - .35); c.stroke(); c.restore(); if (h > 500 || phase === "bet") text(c, "黑傑克賠 3 比 2，莊家 17 點停牌", w / 2, my - 14 + (w > h ? 24 : 12), 14, "rgba(240,215,150,.7)", { weight: 700 });
    if (phase === "bet") {
      circ(c, w / 2, h * .5, Math.min(62, h * .1)); c.strokeStyle = "rgba(240,205,120,.55)"; c.setLineDash([8, 7]); c.lineWidth = 3; c.stroke(); c.setLineDash([]);
      if (bet) { chipStack(c, bet, w / 2, h * .5 + 10, Math.min(30, h * .05)); text(c, bet, w / 2, h * .5 + Math.min(84, h * .13), 24, "#ffe08a"); } else text(c, "點籌碼下注", w / 2, h * .5, 17, "rgba(255,255,255,.8)", { weight: 700 });
      for (const [x, y, r, v] of chipPos()) { c.globalAlpha = bet + v > bank ? .3 : 1; drawChip(c, v, x, y, r); c.globalAlpha = 1; }
    }
    const cw = CW(), dt = 1 / 60;
    for (const k of cards) { if (k.x === undefined) { k.x = k.tx; k.y = k.ty; } k.x = lerp(k.x, k.tx, .17); k.y = lerp(k.y, k.ty, .17); k.rot = lerp(k.rot, 0, .16); if (Math.abs(k.x - k.tx) < 40 && k.up) k.f = Math.min(1, k.f + dt * 4.5); drawCard(c, k, k.x, k.y, cw, { flip: k.f, rot: k.rot, dim: phase === "turn" && me.length > 1 && !me[cur]?.cs.includes(k) && !dl.cs.includes(k) ? .45 : 0 }); }
    const LS = w > h; const tag = (s, x, y, bg = "rgba(5,20,15,.75)", col = "#fff") => { c.font = '900 18px "Noto Sans TC",sans-serif'; const tw = c.measureText(s).width + 24; rr(c, x - tw / 2, y - 16, tw, 32, 16); c.fillStyle = bg; c.fill(); text(c, s, x, y + 1, 18, col); };
    if (dl.cs.length && phase !== "bet") { const [, y] = pos("d", 0, 1), vis = dl.cs.filter((k) => k.up); if (vis.length) tag((dl.cs.length > vis.length ? "莊家 " : "莊家 ") + val(vis).t, LS ? w / 2 - cw * 1.75 : w / 2, LS ? y : y + cw * .71 + 22, val(vis).t > 21 ? "#c8233a" : undefined); }
    if (phase !== "bet") me.forEach((H, i) => { if (!H.cs.length) return; const [, y] = pos("m", 0, 1), x = w / 2 + (i - (me.length - 1) / 2) * w * .46, v = val(H.cs); tag(H.res ? `${H.res} ${v.t}` : (v.soft && v.t < 21 ? `${v.t - 10} 或 ` : "") + v.t, LS ? x - cw * 1.75 : x, LS ? y : y - cw * .71 - 24, H.res ? (/贏|黑/.test(H.res) ? "#f0c14b" : H.res === "平手" ? "#5b7d73" : "#c8233a") : i === cur && phase === "turn" ? "#f0c14b" : undefined, (H.res && /贏|黑/.test(H.res)) || (!H.res && i === cur && phase === "turn") ? "#2a1a05" : "#fff"); if (h > 500) chipStack(c, H.bet, x, y + cw * .71 + 44, 18); });
    if (phase === "result") text(c, msg, w / 2, w > h ? h * .88 : h * .76, 34, "#ffe08a", { stroke: "rgba(0,0,0,.6)", sw: 7 });
    g.fx.draw(c);
  },
});
