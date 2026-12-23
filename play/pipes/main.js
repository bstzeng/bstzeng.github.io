import { boot, rng, sfx, buzz, rr, circ, text, lerp, clamp, noise, tone, TAU } from "../kit/kit.js";
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; let g, L, S = 50, ox, oy, water, moves, st, fast, end = 0, best;
const rot = (m, r) => { r = ((r % 4) + 4) % 4; return ((m << r) | (m >> (4 - r))) & 15; };
function make(lv) {
  const R = rng(lv * 977 + 31), w = 4 + Math.min(3, Math.floor(lv / 6)), h = 5 + Math.min(4, Math.floor(lv / 5)), c = Array.from({ length: w * h }, () => ({ m: 0, r: 0, a: 0, f: 0, from: -1 })), sx = Math.floor(R() * w), src = sx, seen = new Set([src]), fr = [src];
  while (seen.size < w * h) { const i = R() < .72 ? fr.length - 1 : Math.floor(R() * fr.length), k = fr[i], x = k % w, y = Math.floor(k / w), o = []; for (let d = 0; d < 4; d++) { const a = x + DX[d], b = y + DY[d]; if (a >= 0 && b >= 0 && a < w && b < h && !seen.has(b * w + a)) o.push(d); } const deg = [0, 1, 2, 3].filter((d) => c[k].m >> d & 1).length; if (!o.length || deg >= 3) { fr.splice(i, 1); if (!fr.length) break; continue; } const d = o[Math.floor(R() * o.length)], n = (y + DY[d]) * w + x + DX[d]; c[k].m |= 1 << d; c[n].m |= 1 << ((d + 2) % 4); seen.add(n); fr.push(n); }
  if (seen.size < w * h) c.forEach((e, i) => { if (!seen.has(i)) e.m = 0; }); c.forEach((e, i) => { const n = [0, 1, 2, 3].filter((d) => e.m >> d & 1).length; e.leaf = n === 1 && i !== src; e.src = i === src; e.sol = e.m; if (!e.src && e.m) { e.r = e.a = Math.floor(R() * 4); } e.hue = Math.floor(R() * 4); });
  return { w, h, c, src, delay: 14 + w * h * 1.05 + Math.min(lv, 10) * .4, sp: .75 - Math.min(lv, 25) * .008, min: c.filter((e) => rot(e.m, e.r) !== e.m).length };
}
const M = (e) => rot(e.m, e.r);
const lay = () => { if (!L) return; S = Math.min((g.w - 24) / L.w, (g.h - g.top - 120) / L.h, 100); ox = (g.w - S * L.w) / 2; oy = g.top + 34 + (g.h - g.top - 120 - S * L.h) / 2; };
function open(i) { water.push(i); L.c[i].f = .001; }
window.__d = () => ({ L, solve() { L.c.forEach((e) => { e.r = 0; }); } });
boot({
  id: "pipes", title: "水管急救", tag: "水馬上就來了。把管線接好，讓每朵花都喝到水。", levels: 30, theme: { a: "#ffd23f", b: "#ff6f59", bg: "#12463f", on: "#2b2205" }, hud: { lv: "關卡", t: "放水", fl: "花朵" },
  how: [["👆", "點水管就會<b>轉 90 度</b>"], ["💧", "倒數結束會放水，水流到<b>沒接好的開口</b>就失敗"], ["⏩", "提早接好可以按<b>放水</b>，剩越多秒星星越多"]],
  init(k) { g = k; L = make(3); L.c.forEach((e) => { e.r = e.a = 0; e.f = 1; }); water = []; lay(); }, resize() { lay(); },
  start(i) { L = make(i); water = []; st = L.delay; best = L.delay; fast = 1; end = 0; moves = 0; g.hud("lv", i + 1); lay(); g.dock([{ html: "放水", main: 1, fn(b) { if (st > 0) { best = st; st = 0; fast = 3.2; b.disabled = true; } } }]); g.hud("fl", `0/${L.c.filter((e) => e.leaf).length}`); },
  down(p) { if (end) return; const x = Math.floor((p.x - ox) / S), y = Math.floor((p.y - oy) / S); if (x < 0 || y < 0 || x >= L.w || y >= L.h) return; const e = L.c[y * L.w + x]; if (e.src || !e.m) return; if (e.f > 0) { sfx.tick(); return; } e.r++; moves++; sfx.click(); buzz(6); },
  update(dt) {
    if (end) { end += dt; return; }
    if (st > 0) { const b = Math.ceil(st); st -= dt; g.hud("t", Math.max(0, Math.ceil(st))); if (Math.ceil(st) !== b && st < 5) sfx.tick(); if (st <= 0) best = 0; return; }
    if (!water.length) { open(L.src); noise(.6, { vol: .3, f: 500, to: 1400 }); g.hud("t", "水來了"); if (g.dockBtns?.[0]) g.dockBtns[0].disabled = true; } if (Math.random() < dt * 9) noise(.12, { vol: .06, f: 900 + Math.random() * 900, q: 4 });
    for (const i of [...water]) { const e = L.c[i]; if (e.f >= 1) continue; e.f += dt / L.sp * fast; if (e.f >= 1) { e.f = 1; const x = i % L.w, y = Math.floor(i / L.w); if (e.leaf) { sfx.pop(L.c.filter((e) => e.leaf && e.f >= 1).length); g.fx.burst(ox + (x + .5) * S, oy + (y + .5) * S, ["#ffd23f", "#ff9ec4", "#fff"], 12, { sp: 150 }); g.hud("fl", `${L.c.filter((e) => e.leaf && e.f >= 1).length}/${L.c.filter((e) => e.leaf).length}`, true); }
      for (let d = 0; d < 4; d++) if (M(e) >> d & 1 && d !== e.from) { const a = x + DX[d], b = y + DY[d], n = b * L.w + a, q = a >= 0 && b >= 0 && a < L.w && b < L.h && L.c[n]; if (!q || !(M(q) >> ((d + 2) % 4) & 1)) { end = .01; L.leak = [x, y, d]; sfx.bad(); noise(1.4, { vol: .4, f: 700, to: 300 }); g.fx.shake = 6; return g.end({ win: false, title: "漏水了！", sub: "有一個開口沒接好", delay: 1500 }); } if (q.f > 0) continue; q.from = (d + 2) % 4; open(n); } } }
    if (L.c.every((e) => !e.leaf || e.f >= 1)) { end = .01; const r = best / L.delay; g.fx.confetti(g.w, 60); g.end({ win: true, stars: r > .45 ? 3 : r > .15 ? 2 : 1, title: "花園得救！", sub: `剩下 ${Math.floor(best)} 秒`, delay: 1000 }); }
  },
  draw(c, w, h) {
    c.fillStyle = "#1d6b57"; c.fillRect(-9, -9, w + 18, h + 18); for (let i = 0; i < 70; i++) { const x = (i * 137) % w, y = (i * 211) % h; c.fillStyle = i % 3 ? "#237a62" : "#195f4d"; c.beginPath(); c.ellipse(x, y, 20 + i % 5 * 5, 8, 0, 0, TAU); c.fill(); } if (!L) return;
    rr(c, ox - 9, oy - 9, L.w * S + 18, L.h * S + 18, 20); c.fillStyle = "#6e4a2f"; c.fill(); rr(c, ox - 4, oy - 4, L.w * S + 8, L.h * S + 8, 16); c.fillStyle = "#8a5f3c"; c.fill();
    const sx = ox + (L.src % L.w + .5) * S, sy = oy + (Math.floor(L.src / L.w) + .5) * S;
    L.c.forEach((e, i) => {
      if (!e.m) return; const x = ox + (i % L.w + .5) * S, y = oy + (Math.floor(i / L.w) + .5) * S; e.a = lerp(e.a, e.r, .28); rr(c, x - S / 2 + 2, y - S / 2 + 2, S - 4, S - 4, S * .14); c.fillStyle = e.f > 0 ? "#7d5434" : "#9b6d47"; c.fill(); c.save(); c.translate(x, y); c.rotate(e.a * Math.PI / 2); const ds = [0, 1, 2, 3].filter((d) => e.m >> d & 1);
      const path = () => { c.beginPath(); if (ds.length === 2 && (ds[0] + 1 === ds[1] || (ds[0] === 0 && ds[1] === 3))) { const [a, b] = ds; c.moveTo(DX[a] * S / 2, DY[a] * S / 2); c.quadraticCurveTo(0, 0, DX[b] * S / 2, DY[b] * S / 2); } else for (const d of ds) { c.moveTo(0, 0); c.lineTo(DX[d] * S / 2, DY[d] * S / 2); } }; c.lineCap = "butt"; c.lineJoin = "round";
      path(); c.strokeStyle = "#3b4a5c"; c.lineWidth = S * .4; c.stroke(); path(); c.strokeStyle = "#c3d2df"; c.lineWidth = S * .31; c.stroke(); path(); c.strokeStyle = "#8296a8"; c.lineWidth = S * .19; c.stroke(); if (ds.length !== 2) { circ(c, 0, 0, S * .2); c.fillStyle = "#c3d2df"; c.fill(); circ(c, 0, 0, S * .095); c.fillStyle = "#8296a8"; c.fill(); }
      for (const d of ds) { c.save(); c.rotate(d * Math.PI / 2); rr(c, -S * .23, -S * .5, S * .46, S * .1, 3); c.fillStyle = "#3b4a5c"; c.fill(); rr(c, -S * .2, -S * .49, S * .4, S * .065, 2); c.fillStyle = "#e4edf4"; c.fill(); c.restore(); }
      if (e.f > 0) { c.rotate(-e.a * Math.PI / 2); c.lineCap = "round"; c.strokeStyle = "#37b6ff"; c.lineWidth = S * .19; const f = e.f, fr = e.from, mk = M(e); const outs = [0, 1, 2, 3].filter((d) => mk >> d & 1 && d !== fr); if (fr >= 0) { const k = clamp(f * 2); c.beginPath(); c.moveTo(DX[fr] * S / 2, DY[fr] * S / 2); if (outs.length === 1 && (outs[0] - fr + 4) % 2) { const o = outs[0]; for (let t = 0; t <= f; t += .1) { const u = 1 - t; c.lineTo(u * u * DX[fr] * S / 2 + t * t * DX[o] * S / 2, u * u * DY[fr] * S / 2 + t * t * DY[o] * S / 2); } c.stroke(); } else { c.lineTo(DX[fr] * S / 2 * (1 - k), DY[fr] * S / 2 * (1 - k)); c.stroke(); } } if (!(fr >= 0 && outs.length === 1 && (outs[0] - fr + 4) % 2)) { const k = fr >= 0 ? clamp(f * 2 - 1) : f; if (k > 0) for (const o of outs) { c.beginPath(); c.moveTo(0, 0); c.lineTo(DX[o] * S / 2 * k, DY[o] * S / 2 * k); c.stroke(); } if (outs.length !== 1 && k > 0) { circ(c, 0, 0, S * .13); c.fillStyle = "#37b6ff"; c.fill(); } } }
      c.restore();
      if (e.leaf) { const on = e.f >= 1, z = S * (on ? .165 + Math.sin(g.t * 4 + i) * .008 : .1); c.save(); c.translate(x, y); c.rotate(Math.sin(g.t * 1.6 + i) * .15); c.fillStyle = on ? ["#ff7bac", "#ffd23f", "#ffffff", "#c58bff"][e.hue] : "#b9a27d"; for (let k = 0; k < 6; k++) { const a = k * TAU / 6; circ(c, Math.cos(a) * z * 1.1, Math.sin(a) * z * 1.1, z * .72); c.fill(); } circ(c, 0, 0, z * .72); c.fillStyle = on ? "#ff9f1c" : "#8a744f"; c.fill(); c.restore(); }
      if (e.src) { circ(c, x, y, S * .27); c.fillStyle = "#e2483d"; c.fill(); c.save(); c.translate(x, y); c.rotate(st > 0 ? 0 : g.t * 3); c.strokeStyle = "#fff"; c.lineWidth = S * .06; circ(c, 0, 0, S * .15); c.stroke(); c.beginPath(); c.moveTo(-S * .15, 0); c.lineTo(S * .15, 0); c.moveTo(0, -S * .15); c.lineTo(0, S * .15); c.stroke(); c.restore(); }
    });
    if (end && L.leak) { const [x, y, d] = L.leak, X = ox + (x + .5 + DX[d] * .5) * S, Y = oy + (y + .5 + DY[d] * .5) * S; if (end < 1.4) g.fx.burst(X, Y, ["#37b6ff", "#a6e0ff"], 5, { sp: 260, life: .7, up: 90 }); }
    if (g.state === "play" && st > 0) { const k = st / L.delay, bw = L.w * S; rr(c, ox, oy - 27, bw, 10, 5); c.fillStyle = "rgba(0,0,0,.3)"; c.fill(); rr(c, ox, oy - 27, bw * k, 10, 5); c.fillStyle = k > .3 ? "#ffd23f" : "#ff6f59"; c.fill(); } g.fx.draw(c);
  },
});
