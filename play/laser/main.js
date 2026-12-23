import { boot, rng, sfx, buzz, rr, circ, text, lerp, tone, TAU } from "../kit/kit.js";
// 方向 0上 1右 2下 3左。鏡子 o:0 是「/」、1 是「\」
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], REF = [[1, 0, 3, 2], [3, 2, 1, 0]];
const COL = ["#ff4b5c", "#35e07f", "#4aa3ff"], hex = (m) => ({ 1: COL[0], 2: COL[1], 4: COL[2], 3: "#ffe14a", 5: "#ff62e3", 6: "#4ff2ef", 7: "#ffffff" })[m];
let g, L, S = 40, ox = 0, oy = 0, segs = [], hit = new Map(), moves = 0, done = 0;
function trace(l) {
  const out = [], hits = new Map(), seen = new Set(), q = l.src.map((s) => ({ x: s.x, y: s.y, d: s.d, c: s.c }));
  while (q.length && out.length < 300) {
    let { x, y, d, c } = q.pop(), x0 = x, y0 = y;
    for (let n = 0; n < 40; n++) {
      const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || ny < 0 || nx >= l.w || ny >= l.h) { out.push([x0, y0, x + DX[d] * .5, y + DY[d] * .5, c]); break; } x = nx; y = ny; const e = l.m[y * l.w + x]; if (!e) continue;
      out.push([x0, y0, x, y, c]); x0 = x; y0 = y; if (e.k === "wall" || e.k === "src") { const s = out[out.length - 1]; s[2] -= DX[d] * .5; s[3] -= DY[d] * .5; break; }
      if (e.k === "goal") { hits.set(e, (hits.get(e) || 0) | c); break; } const key = `${x},${y},${d},${c}`; if (seen.has(key)) break; seen.add(key);
      if (e.k === "filter") { c &= e.c; if (!c) break; } else if (e.k === "mirror") d = REF[e.o][d]; else if (e.k === "split") { q.push({ x, y, d: REF[e.o][d], c }); }
    }
  } return { out, hits };
}
function make(lv) {
  for (let t = 0; t < 4000; t++) {
    const R = rng(lv * 7919 + t * 101 + 17), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), w = lv < 5 ? 5 : lv < 18 ? 6 : 7, h = w + (lv < 8 ? 1 : 2), m = Array(w * h).fill(null), used = new Set(), l = { w, h, m, src: [] }, turns = 2 + Math.floor(lv / 6), sp = lv < 8 ? 0 : lv < 16 ? 1 : lv < 28 ? 2 : 3, two = lv >= 22 ? 2 : 1, fil = lv < 13 ? 0 : lv < 25 ? 1 : 2; let ok = true, spl = sp, goals = 0, fl = fil;
    for (let s = 0; s < two && ok; s++) {
      const side = ri(0, 3), x = side === 1 ? 0 : side === 3 ? w - 1 : ri(0, w - 1), y = side === 2 ? 0 : side === 0 ? h - 1 : ri(0, h - 1); if (m[y * w + x] || used.has(y * w + x)) { ok = false; break; } const c = two > 1 ? [1, 6][s] : 7, src = { k: "src", x, y, d: side, c }; m[y * w + x] = src; l.src.push(src); const q = [{ x, y, d: side, n: Math.max(1, Math.ceil(turns / two)) }];
      while (q.length && ok) {
        const b = q.pop(); let len = ri(1, 4), cells = []; for (let i = 1; i <= len; i++) { const cx = b.x + DX[b.d] * i, cy = b.y + DY[b.d] * i; if (cx < 0 || cy < 0 || cx >= w || cy >= h || m[cy * w + cx]) break; cells.push([cx, cy]); } while (cells.length && used.has(cells[cells.length - 1][1] * w + cells[cells.length - 1][0])) cells.pop(); if (!cells.length) { ok = false; break; }
        const [ex, ey] = cells[cells.length - 1], id = ey * w + ex; for (const [a, z] of cells) used.add(z * w + a); if (fl && cells.length > 1 && R() < .5) { const [a, z] = cells[0]; if (!m[z * w + a]) { m[z * w + a] = { k: "filter", c: [1, 2, 4, 3, 6, 5][ri(0, 5)] }; fl--; } }
        if (b.n <= 0) { m[id] = { k: "goal" }; goals++; continue; } const o = ri(0, 1); if (spl && R() < .6) { spl--; m[id] = { k: "split", o }; q.push({ x: ex, y: ey, d: b.d, n: b.n - 1 }, { x: ex, y: ey, d: REF[o][b.d], n: b.n - 1 }); } else { m[id] = { k: "mirror", o }; q.push({ x: ex, y: ey, d: REF[o][b.d], n: b.n - 1 }); }
      }
    }
    if (!ok || goals < 1 + sp * .7 || goals > 6) continue; const tr = trace(l), G = m.filter((e) => e?.k === "goal"); if (G.some((e) => !tr.hits.get(e))) continue; G.forEach((e) => { e.c = tr.hits.get(e); });
    for (let i = 0; i < 2 + lv / 5; i++) { const id = ri(0, w * h - 1); if (!m[id] && !used.has(id)) m[id] = { k: R() < .6 ? "mirror" : "wall", o: ri(0, 1) }; } const mv = m.filter((e) => e && (e.k === "mirror" || e.k === "split")); l.min = 0; mv.forEach((e) => { e.sol = e.o; }); const onP = mv.filter((e) => used.has(m.indexOf(e))); onP.forEach((e) => { if (R() < .72) { e.o ^= 1; l.min++; } }); if (l.min < Math.min(3, onP.length)) continue; const t2 = trace(l); if (G.every((e) => t2.hits.get(e) === e.c)) continue; mv.forEach((e) => { e.a = e.o; }); return l;
  }
}
function upd() { const t = trace(L); segs = t.out; hit = t.hits; }
const lay = () => { if (!L) return; S = Math.min((g.w - 28) / L.w, (g.h - g.top - 60) / L.h, 96); ox = (g.w - S * L.w) / 2; oy = g.top + (g.h - g.top - 30 - S * L.h) / 2; };
window.__d = () => ({ L, make });
boot({
  id: "laser", title: "光線折射", tag: "轉動鏡子，讓光走到每一個目標。顏色也要對。", levels: 40, theme: { a: "#5cf2e3", b: "#ff62e3", bg: "#0c1024", on: "#06201f" }, hud: { lv: "關卡", mv: "步數" },
  how: [["👆", "點一下<b>鏡子</b>，它會換一個方向"], ["🔷", "半透明的<b>分光鏡</b>會把光分成兩道"], ["🎨", "光穿過<b>濾色片</b>會變色，目標只收自己的顏色"]],
  init(k) { g = k; L = make(12); L.m.forEach((e) => { if (e && e.sol !== undefined) e.o = e.a = e.sol; }); upd(); lay(); }, resize() { lay(); },
  start(i) { L = make(i); moves = 0; done = 0; g.hud("lv", i + 1); g.hud("mv", 0); lay(); upd(); },
  down(p) { if (done) return; const x = Math.floor((p.x - ox) / S), y = Math.floor((p.y - oy) / S), e = x >= 0 && y >= 0 && x < L.w && y < L.h && L.m[y * L.w + x]; if (!e || (e.k !== "mirror" && e.k !== "split")) return; const b = [...hit].filter(([e, c]) => e.c === c).length; e.o ^= 1; g.hud("mv", ++moves, true); sfx.click(); buzz(6); upd(); const G = L.m.filter((e) => e?.k === "goal"), n = G.filter((e) => hit.get(e) === e.c).length; if (n > b) sfx.pop(n * 2); if (n === G.length) { done = 1; } },
  update(dt) { if (done) { done += dt; if (done > 1.6 && done < 9) { const x = moves - L.min; g.end({ win: true, stars: x <= 1 ? 3 : x <= 6 ? 2 : 1, title: "全部點亮！", sub: `用了 ${moves} 步，最少 ${L.min} 步`, delay: 0 }); done = 9; } } },
  draw(c, w, h) {
    c.fillStyle = "#0c1024"; c.fillRect(0, 0, w, h); if (!L) return; const X = (x) => ox + (x + .5) * S, Y = (y) => oy + (y + .5) * S;
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { rr(c, ox + x * S + 2, oy + y * S + 2, S - 4, S - 4, S * .16); c.fillStyle = (x + y) % 2 ? "#161c3a" : "#192042"; c.fill(); }
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const e = L.m[y * L.w + x]; if (!e) continue; if (e.k === "mirror" || e.k === "split") { rr(c, ox + x * S + 3, oy + y * S + 3, S - 6, S - 6, S * .16); c.fillStyle = "#27315f"; c.fill(); } else if (e.k === "wall") { rr(c, ox + x * S + 4, oy + y * S + 4, S - 8, S - 8, S * .14); c.fillStyle = "#4a527a"; c.fill(); rr(c, ox + x * S + 4, oy + y * S + 4, S - 8, S * .3, S * .14); c.fillStyle = "#6b74a0"; c.fill(); } }
    c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; const fl = .85 + Math.sin(g.t * 20) * .06 + (done ? Math.sin(done * 6) * .15 : 0);
    for (const [a, b, d, e, k] of segs) for (const [wd, al] of [[S * .34, .1], [S * .17, .24], [S * .06, 1]]) { c.globalAlpha = al * fl; c.strokeStyle = wd < S * .1 ? "#fff" : hex(k); c.lineWidth = wd; c.beginPath(); c.moveTo(X(a), Y(b)); c.lineTo(X(d), Y(e)); c.stroke(); if (wd < S * .1) { c.globalAlpha = .75; c.strokeStyle = hex(k); c.lineWidth = S * .1; c.stroke(); } } c.restore();
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const e = L.m[y * L.w + x]; if (!e) continue; c.save(); c.translate(X(x), Y(y));
      if (e.k === "src") { c.rotate(e.d * Math.PI / 2); rr(c, -S * .3, -S * .24, S * .6, S * .62, S * .12); c.fillStyle = "#e9ecff"; c.fill(); rr(c, -S * .13, -S * .44, S * .26, S * .26, S * .05); c.fillStyle = "#8e97c9"; c.fill(); circ(c, 0, S * .07, S * .13); c.fillStyle = hex(e.c); c.shadowColor = hex(e.c); c.shadowBlur = 16; c.fill(); if (e.c === 7) { c.shadowBlur = 0; c.strokeStyle = "#8e97c9"; c.lineWidth = 2; c.stroke(); } }
      else if (e.k === "goal") { const on = hit.get(e) === e.c, wr = hit.get(e) && !on, r = S * (on ? .3 + Math.sin(g.t * 6) * .02 : .27); if (on) { c.shadowColor = hex(e.c); c.shadowBlur = 26; } circ(c, 0, 0, r); c.fillStyle = on ? hex(e.c) : "#0c1024"; c.fill(); c.shadowBlur = 0; c.lineWidth = S * .07; c.strokeStyle = hex(e.c); c.stroke(); c.rotate(g.t * (on ? 1.4 : .15)); c.fillStyle = on ? "#0c1024" : hex(e.c); c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .22 : r * .58; c.lineTo(Math.cos(i * TAU / 8) * q, Math.sin(i * TAU / 8) * q); } c.fill(); if (wr) { c.rotate(-g.t * .15); text(c, "✕", S * .28, -S * .28, S * .22, "#ff8a96"); } }
      else if (e.k === "filter") { rr(c, -S * .3, -S * .3, S * .6, S * .6, S * .1); c.globalAlpha = .42; c.fillStyle = hex(e.c); c.fill(); c.globalAlpha = 1; c.strokeStyle = hex(e.c); c.lineWidth = S * .05; c.stroke(); }
      else if (e.k !== "wall") { e.a = lerp(e.a, e.o, .25); c.rotate(-Math.PI / 4 + e.a * Math.PI / 2); const sp = e.k === "split"; rr(c, -S * .4, -S * .065, S * .8, S * .13, S * .05); c.fillStyle = sp ? "rgba(125,220,255,.55)" : "#dfe8ff"; c.fill(); if (sp) { c.strokeStyle = "#bff0ff"; c.lineWidth = 2; c.stroke(); } else { c.fillStyle = "#93a1d8"; c.fillRect(-S * .36, S * .01, S * .72, S * .045); } circ(c, 0, 0, S * .075); c.fillStyle = "#ffcf3f"; c.fill(); } c.restore();
    } g.fx.draw(c);
  },
});
