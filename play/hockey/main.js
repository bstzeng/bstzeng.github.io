import { boot, clamp, rnd, sfx, buzz, circ, rr, text, TAU, tone } from "../kit/kit.js";
const W = 100, H = 168, GW = 38, PR = 5.2, MR = 8.6, GOAL = 7;
let g, S = 4, ox = 0, oy = 0, rot = false, duo = false, lv = 1;
const puck = { x: 50, y: 84, vx: 0, vy: 0 };
const M = [{ x: 50, y: 140, tx: 50, ty: 140, vx: 0, vy: 0, id: null, c: "#ff4d5e" }, { x: 50, y: 28, tx: 50, ty: 28, vx: 0, vy: 0, id: null, c: "#2f7bff" }];
let score = [0, 0], freeze = 0, trail = [], stuck = 0, aiT = 0, aim = 0, flash = [0, 0], rally = 0;
const toT = (x, y) => { x -= ox; y -= oy; return rot ? [y / S, H - x / S] : [x / S, y / S]; };
function serve(to) { puck.x = 50; puck.y = to ? 66 : 102; puck.vx = puck.vy = 0; freeze = .7; trail = []; stuck = 0; rally = 0; }
function wall(v) { const s = Math.hypot(puck.vx, puck.vy); if (s > 12) { tone(420 + s * 2, .05, { type: "triangle", vol: Math.min(.3, s / 500) }); } }
function goal(i) {
  score[i]++; flash[i] = 1; g.fx.shake = 9; buzz(60); sfx.boom(); sfx.good();
  const [sx, sy] = scr(50, i ? H : 0); g.fx.burst(sx, sy, [M[i].c, "#fff", "#ffcf3f"], 50, { sp: 420, g: 0, life: .9, size: 7 });
  if (score[i] >= GOAL) {
    const win = i === 0;
    g.end(duo ? { title: `${i ? "藍" : "紅"}方獲勝！`, sub: `${score[0]} 比 ${score[1]}`, win: true, noBest: true } : { title: win ? "你贏了！" : "電腦獲勝", sub: `${score[0]} 比 ${score[1]}`, win, score: win ? score[0] - score[1] : undefined, noBest: !win });
  } else serve(i === 0 ? 1 : 0);
}
function scr(x, y) { return rot ? [ox + (H - y) * S, oy + x * S] : [ox + x * S, oy + y * S]; }
function ai(dt) {
  const m = M[1], sp = [52, 88, 135][lv], err = [9, 4, 1.2][lv];
  aiT -= dt; if (aiT < 0) { aiT = rnd(.25, .6); aim = rnd(-err, err); }
  let tx = 50 + (puck.x - 50) * .55, ty = 20;
  if (puck.y < H / 2 + (lv > 1 ? 6 : 0) && freeze <= 0) {
    if (puck.vy < -60) { const t = Math.max(0, (22 - puck.y) / puck.vy); let px = puck.x + puck.vx * t; const a = W - 2 * PR; px = Math.abs((((px - PR) % (2 * a)) + 2 * a) % (2 * a) - a); px = a - px + PR; tx = px + aim; ty = 18; }
    else if (puck.y > m.y + 3) { tx = puck.x + aim * .5 - (50 - puck.x) * .12; ty = puck.y - 2; }
    else { tx = puck.x + (puck.x > 50 ? -14 : 14); ty = Math.max(MR, puck.y - 16); }
  }
  const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy), k = Math.min(d, sp * dt);
  if (d > .1) { m.tx = m.x + dx / d * k; m.ty = m.y + dy / d * k; }
}
g = boot({
  id: "hockey", title: "桌上冰球", tag: "平板放中間，兩個人面對面。先進七球的人贏。", step: 1 / 240,
  theme: { a: "#ffd23f", b: "#ff4d5e", bg: "#0d2233", on: "#0d2233" },
  how: [["👆", "手指按住自己的<b>握把</b>滑動，推冰球進對方球門"], ["👥", "雙人對戰時兩邊可以<b>同時觸控</b>"]],
  modes: [{ id: "duo", name: "雙人對戰", sub: "同一台面對面" }, { id: "0", name: "電腦：輕鬆", sub: "動作慢" }, { id: "1", name: "電腦：普通", sub: "會攔截" }, { id: "2", name: "電腦：高手", sub: "會算反彈" }],
  fmt: (v) => `贏 ${v} 分`, noBest: false,
  resize(w, h) { rot = w > h; const p = 18, t = g?.top || 60, aw = w - p * 2, ah = h - t - p; S = rot ? Math.min(aw / H, ah / W) : Math.min(aw / W, ah / H); const bw = (rot ? H : W) * S, bh = (rot ? W : H) * S; ox = (w - bw) / 2; oy = t + (ah - bh) / 2; },
  init(k) { g = k; },
  start(m) { duo = m === "duo"; lv = duo ? 1 : +m; score = [0, 0]; M[0].x = M[0].tx = M[1].x = M[1].tx = 50; M[0].y = M[0].ty = 140; M[1].y = M[1].ty = 28; M[0].id = M[1].id = null; serve(0); g.toast(duo ? "紅方先攻" : "你是紅色"); },
  down(p) { const [x, y] = toT(p.x, p.y), i = duo && y < H / 2 ? 1 : 0; if (M[i].id === null || !g.ptr.has(M[i].id)) { M[i].id = p.id; this.move(p); } },
  move(p) { const [x, y] = toT(p.x, p.y); for (let i = 0; i < 2; i++) if (M[i].id === p.id) { M[i].tx = x; M[i].ty = y; } },
  up(p) { for (const m of M) if (m.id === p.id) m.id = null; },
  update(dt) {
    if (!duo) ai(dt);
    for (let i = 0; i < 2; i++) {
      const m = M[i]; m.tx = clamp(m.tx, MR, W - MR); m.ty = i ? clamp(m.ty, MR, H / 2 - MR) : clamp(m.ty, H / 2 + MR, H - MR);
      let dx = m.tx - m.x, dy = m.ty - m.y; const d = Math.hypot(dx, dy), mx = 420 * dt; if (d > mx) { dx *= mx / d; dy *= mx / d; }
      dx *= .55; dy *= .55; m.x += dx; m.y += dy; m.vx = m.vx * .8 + dx / dt * .2; m.vy = m.vy * .8 + dy / dt * .2; flash[i] = Math.max(0, flash[i] - dt);
    }
    if (freeze > 0) { freeze -= dt; return; }
    puck.x += puck.vx * dt; puck.y += puck.vy * dt; const f = Math.exp(-.22 * dt); puck.vx *= f; puck.vy *= f;
    for (const m of M) {
      const dx = puck.x - m.x, dy = puck.y - m.y, d = Math.hypot(dx, dy) || .01, R = PR + MR;
      if (d < R) { const nx = dx / d, ny = dy / d; puck.x = m.x + nx * R; puck.y = m.y + ny * R; const rv = (puck.vx - m.vx) * nx + (puck.vy - m.vy) * ny; if (rv < 0) { puck.vx -= 1.85 * rv * nx; puck.vy -= 1.85 * rv * ny; const p = Math.min(1, -rv / 160); if (p > .08) { sfx.hit(p); buzz(8); const [a, b] = scr(puck.x - nx * PR, puck.y - ny * PR); g.fx.burst(a, b, "#fff", 4 + p * 8 | 0, { sp: 160 * p + 40, g: 0, life: .3, size: 3 }); } } }
    }
    const s = Math.hypot(puck.vx, puck.vy); if (s > 260) { puck.vx *= 260 / s; puck.vy *= 260 / s; }
    if (puck.x < PR) { puck.x = PR; puck.vx = Math.abs(puck.vx) * .93; wall(); } if (puck.x > W - PR) { puck.x = W - PR; puck.vx = -Math.abs(puck.vx) * .93; wall(); }
    const inG = Math.abs(puck.x - 50) < GW / 2 - PR * .45;
    if (puck.y < PR && !inG) { puck.y = PR; puck.vy = Math.abs(puck.vy) * .93; wall(); } if (puck.y > H - PR && !inG) { puck.y = H - PR; puck.vy = -Math.abs(puck.vy) * .93; wall(); }
    if (puck.y < -PR) return goal(0); if (puck.y > H + PR) return goal(1);
    if (!duo && s < 6 && puck.y > H / 2 - MR && puck.y < H / 2 + MR || s < 1.5 && Math.abs(puck.y - H / 2) < MR) { stuck += dt; if (stuck > 2) { puck.vy = rnd() < .5 ? 40 : -40; puck.vx = rnd(-20, 20); stuck = 0; } } else stuck = 0;
    trail.push([puck.x, puck.y]); if (trail.length > 48) trail.shift();
  },
  idle(dt) { const t = g.t; if (g.state === "menu") { puck.x = 50 + Math.sin(t * 1.3) * 38; puck.y = 60 + Math.sin(t * .9) * 40; M[0].x = 50 + Math.sin(t) * 20; M[0].y = 126; M[1].x = 50 - Math.sin(t * 1.1) * 20; M[1].y = 24; trail = []; } },
  draw(c, w, h) {
    c.fillStyle = "#0d2233"; c.fillRect(-20, -20, w + 40, h + 40);
    c.save(); if (rot) { c.translate(ox + H * S, oy); c.rotate(Math.PI / 2); } else c.translate(ox, oy); c.scale(S, S);
    rr(c, -2.6, -2.6, W + 5.2, H + 5.2, 9); c.fillStyle = "#c98d4e"; c.fill(); rr(c, -1.2, -1.2, W + 2.4, H + 2.4, 7.5); c.fillStyle = "#8d5a2b"; c.fill();
    rr(c, 0, 0, W, H, 6.5); const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#f7fcff"); gr.addColorStop(1, "#dcedf6"); c.fillStyle = gr; c.fill(); c.save(); c.clip();
    c.fillStyle = "rgba(30,80,120,.13)"; for (let y = 4; y < H; y += 6) for (let x = 5; x < W; x += 6) c.fillRect(x, y, .7, .7);
    c.lineWidth = 1.1; c.strokeStyle = "#e2505d"; c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke(); circ(c, 50, H / 2, 16); c.stroke(); circ(c, 50, H / 2, 1.8); c.fillStyle = "#e2505d"; c.fill();
    c.strokeStyle = "#3d86d8"; for (const y of [0, H]) { circ(c, 50, y, 24); c.stroke(); circ(c, 50, y, 24); c.fillStyle = "rgba(61,134,216,.1)"; c.fill(); }
    c.save(); c.globalAlpha = .13; c.translate(50, H * .75); text(c, score[0], 0, 0, 34, "#c4202f"); c.restore(); c.save(); c.globalAlpha = .13; c.translate(50, H * .25); c.rotate(Math.PI); text(c, score[1], 0, 0, 34, "#1456b8"); c.restore();
    for (let i = 0; i < 2; i++) if (flash[i] > 0) { c.globalAlpha = flash[i] * .5; c.fillStyle = M[i].c; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    c.restore();
    c.fillStyle = "#101a24"; rr(c, 50 - GW / 2, -2.6, GW, 3.4, 1.4); c.fill(); rr(c, 50 - GW / 2, H - .8, GW, 3.4, 1.4); c.fill();
    trail.forEach(([x, y], i) => { c.globalAlpha = i / trail.length * .16; circ(c, x, y, PR * (i / trail.length)); c.fillStyle = "#222"; c.fill(); }); c.globalAlpha = 1;
    const disc = (x, y, r, col, puckish) => { circ(c, x + .9, y + 1.5, r); c.fillStyle = "rgba(20,50,80,.25)"; c.fill(); circ(c, x, y, r); c.fillStyle = col; c.fill(); if (puckish) { circ(c, x, y, r * .72); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = .6; c.stroke(); } else { circ(c, x, y, r * .8); c.fillStyle = "rgba(0,0,0,.2)"; c.fill(); circ(c, x, y - .5, r * .46); c.fillStyle = col; c.fill(); circ(c, x - r * .13, y - r * .22, r * .2); c.fillStyle = "rgba(255,255,255,.5)"; c.fill(); } };
    disc(puck.x, puck.y, PR, "#23262e", true); for (const m of M) disc(m.x, m.y, MR, m.c);
    c.restore(); g.fx.draw(c);
  },
});
