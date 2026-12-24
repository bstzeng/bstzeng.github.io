/** 雙人棋類共用外殼：對電腦（兩級）或兩人同機；限時迭代加深搜尋；悔棋；動畫 */
import { boot, sfx, buzz, clamp, rnd, pick, text, rr } from "./kit.js";
export function think(o, s, ms, maxD, noise = 0) {
  const t0 = performance.now(); let stop = 0, nodes = 0; const ord = (L, s) => o.ord ? L.sort((a, b) => o.ord(s, b) - o.ord(s, a)) : L;
  const rec = (s, d, a, b) => { if ((++nodes & 63) === 0 && performance.now() - t0 > ms) { stop = 1; return 0; } const w = o.over(s); if (w) return w.w * s.t * (1e5 + d * 100) + (w.v || 0) * s.t; if (d <= 0) return o.ev(s) * s.t; const L = ord(o.moves(s), s); let v = -1e9; for (const m of L) { const n = o.play(s, m); const q = n.t === s.t ? rec(n, d - (o.ext ? .5 : 1), a, b) : -rec(n, d - 1, -b, -a); if (stop) return 0; if (q > v) v = q; if (q > a) a = q; if (a >= b) break; } return v; };
  let L = o.moves(s).map((m) => ({ m, v: 0 })); if (L.length < 2) return L[0]?.m; L = ord(L.map((q) => q.m).sort(() => rnd() - .5), s).map((m) => ({ m, v: 0 })); let best = L[0].m;
  for (let d = 1; d <= maxD; d++) { let a = -1e9; const R = []; for (const q of L) { const n = o.play(s, q.m); const v = n.t === s.t ? rec(n, d - 1, noise ? -1e9 : a, 1e9) : -rec(n, d - 1, -1e9, noise ? 1e9 : -a); if (stop) break; R.push({ m: q.m, v: noise ? v + rnd(noise) : v > a ? v : Math.min(v, a) - .001 - R.length * 1e-6 }); if (v > a) a = v; } if (stop) { if (R.length) { R.sort((x, y) => y.v - x.v); if (d > 1 && R.length > 0 && R[0].m !== best && !noise) best = R[0].m; } break; } R.sort((x, y) => y.v - x.v); L = R; best = R[0].m; if (R[0].v > 9e4 || R[0].v < -9e4 && d > 3) break; }
  return best;
}
export function brd(o) {
  let g; const k = { sel: null, hist: [], at: 1, an: null, last: null }; const dur = o.dur ?? .28; const N = o.names || ["你", "電腦"], N2 = o.names2 || ["先手", "後手"];
  const hud = () => { const t = k.md === "2" ? N2 : N; g.hud("t", k.s.t > 0 ? t[0] : t[1], true); const h = o.hud?.(k); for (const q in h || {}) g.hud(q, h[q]); };
  const go = (m) => { const p = k.s; k.hist.push(p); if (k.hist.length > 80) k.hist.shift(); k.prev = p; k.s = o.play(p, m); k.last = m; k.at = 0; k.d = typeof dur === "function" ? dur(k, m) : dur; k.sel = null; k.wait = 0; k.n = (k.n || 0) + 1; if (g.state === "play") { (o.snd || (() => sfx.hit(.18)))(k, m); buzz(9); hud(); } };
  const G = {
    id: o.id, title: o.title, unit: "", tag: o.tag, theme: o.theme, side: 1, hud: { t: "輪到", ...o.huds }, how: o.how, modes: o.modes || [{ id: "e", name: "新手電腦", sub: "輕鬆下" }, { id: "h", name: "高手電腦", sub: "認真想" }, { id: "2", name: "兩人對戰", sub: "同一台手機" }],
    init(q) { g = k.g = q; this.menu(); }, resize(w, h) { k.U = o.layout(g, k); }, rs(md) { k.md = md; k.s = o.init(k); k.hist = []; k.sel = null; k.at = 1; k.last = null; k.n = 0; k.fin = 0; k.prev = null; k.wait = 0; k.U = o.layout(g, k); },
    menu() { this.rs("0"); }, start(m) { this.rs(m); hud(); g.dock([{ html: "悔棋", fn: () => { if (k.fin || !k.hist.length) return; let n = 0; do { k.s = k.hist.pop(); n++; } while (k.hist.length && k.md !== "2" && k.s.t < 0); k.sel = null; k.last = null; k.an = null; k.at = 1; k.prev = null; k.wait = 0; sfx.pop(2); hud(); } }]); },
    human: () => k.md === "2" || k.s.t > 0, down(p) { if (k.fin || k.at < 1 || !this.human()) return; const m = o.pick(k, p); if (m) go(m); else if (o.over(k.s)) return; }, move(p) { o.drag?.(k, p); }, key(q, d) { if (d && !k.fin && k.at >= 1 && this.human()) { const m = o.key?.(k, q); if (m) go(m); } },
    sim(dt, demo) { if (k.at < 1) { k.at = Math.min(1, k.at + dt / k.d); return; } if (k.fin) return; const w = o.over(k.s); if (w) { if (demo) { k.wait += dt; if (k.wait > 1.5) this.menu(); return; } k.fin = 1; k.res = w; const two = k.md === "2", win = w.w > 0; if (two ? w.w : win) { sfx.win(); g.fx.confetti(g.w, 60); } else w.w ? sfx.lose() : sfx.good(); const sc = o.score ? o.score(k, w) : win ? 100 : w.w ? 0 : 50; g.end({ title: !w.w ? "平手！" : two ? `${N2[w.w > 0 ? 0 : 1]}贏了！` : win ? pick(["你贏了！", "漂亮！", "下得好！"]) : "電腦贏了", score: sc, noBest: true, win: two ? true : win, sub: w.why || `${k.n} 手`, delay: o.endDelay ?? 1100 }); return; } if (demo || !this.human()) { k.wait += dt; if (k.wait > (demo ? .5 : k.s.t === k.prev?.t ? .25 : .45)) { k.wait = 0; const hd = k.md === "h"; const m = o.ai ? o.ai(k.s, hd) : hd ? think(o, k.s, o.ms || 260, o.maxD || 12) : think(o, k.s, 120, o.ez || 2, o.nz ?? 8); if (m) go(m); } } },
    idle(dt) { this.sim(dt, 1); }, update(dt) { this.sim(dt, 0); }, draw(c, w, h) { o.draw(c, w, h, k); if (g.state !== "menu") g.fx.draw(c); },
  };
  window.__d = () => ({ k, o, go, think: (ms, d) => think(o, k.s, ms, d), get fin() { return k.fin; } }); boot(G); return k;
}
/** 對手資訊條 */
export function tag(c, x, y, s, on, col, al = "center") { c.font = "700 16px sans-serif"; const w = c.measureText(s).width + 30; const X = al === "center" ? x - w / 2 : x; rr(c, X, y - 14, w, 28, 14); c.fillStyle = on ? col : "rgba(0,0,0,.25)"; c.fill(); text(c, s, X + w / 2, y + 1, 15, "#fff"); }
