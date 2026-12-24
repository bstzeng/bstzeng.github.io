// 掌上遊樂場共用底層：畫布、輸入、迴圈、音效、選單、結算、最高分（localStorage）
export const TAU = Math.PI * 2;
export const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const irnd = (a, b) => Math.floor(rnd(a, b + 1));
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const ease = { out: (t) => 1 - (1 - t) ** 3, inOut: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, in: (t) => t * t * t };
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- 儲存 ----------
export const store = {
  get(k, d) { try { const v = localStorage.getItem("play." + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("play." + k, JSON.stringify(v)); } catch { /* 無痕模式 */ } },
};

// ---------- 音效（全部即時合成） ----------
let ac = null, master = null, noiseBuf = null, muted = store.get("muted", false);
export function audio() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : .5;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === "suspended" && !document.hidden) ac.resume();
  return ac;
}
addEventListener("pointerdown", audio, { capture: true, passive: true });
/** 接到輸出；pan 為 -1(左)~1(右) */
const out = (g, pan) => { if (pan === undefined || !ac.createStereoPanner) return g.connect(master); const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(master); };
export const isMuted = () => muted;
export function tone(f, dur = .12, { type = "sine", vol = .3, to, at = 0, attack = .004, pan } = {}) {
  if (!ac || muted) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); out(g, pan); o.start(t); o.stop(t + dur + .02);
}
export function noise(dur = .15, { vol = .3, f = 1200, to, q = 1, type = "bandpass", at = 0, pan } = {}) {
  if (!ac || muted) return; const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(b); b.connect(g); out(g, pan); s.start(t, Math.random()); s.stop(t + dur + .02);
}
/** 持續音（引擎、風聲）。回傳 set(freq, vol) / stop() */
export function drone(type = "sawtooth", filter = 700) {
  let n = null;
  const make = () => {
    if (!ac) return null; const g = ac.createGain(), b = ac.createBiquadFilter(); g.gain.value = 0; b.type = "lowpass"; b.frequency.value = filter;
    let s; if (type === "noise") { s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; } else { s = ac.createOscillator(); s.type = type; }
    s.connect(b); b.connect(g); g.connect(master); s.start(); return { s, g, b };
  };
  return {
    set(f, v) { n ||= make(); if (!n) return; const t = ac.currentTime; if (type === "noise") n.b.frequency.setTargetAtTime(f, t, .05); else n.s.frequency.setTargetAtTime(f, t, .04); n.g.gain.setTargetAtTime(v, t, .05); },
    stop() { if (n) n.g.gain.setTargetAtTime(0, ac.currentTime, .05); },
  };
}
const P = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
export const sfx = {
  tap() { tone(620, .06, { type: "triangle", vol: .22 }); },
  pop(n = 0) { const f = 330 * 2 ** (P[Math.min(n, 12)] / 12); tone(f, .13, { type: "triangle", vol: .34, to: f * 1.5 }); },
  coin() { tone(988, .07, { type: "square", vol: .1 }); tone(1319, .22, { type: "square", vol: .1, at: .07 }); },
  good() { [523, 659, 784].forEach((f, i) => tone(f, .16, { type: "triangle", vol: .26, at: i * .06 })); },
  bad() { tone(220, .28, { type: "sawtooth", vol: .16, to: 95 }); },
  hit(v = 1) { noise(.09, { vol: .4 * v, f: 900, to: 220 }); tone(150, .12, { vol: .42 * v, to: 55 }); },
  boom() { noise(.55, { vol: .6, f: 800, to: 70, type: "lowpass" }); tone(110, .5, { vol: .5, to: 32 }); },
  whoosh(v = 1) { noise(.24, { vol: .24 * v, f: 500, to: 2600, q: 1.4 }); },
  click() { noise(.025, { vol: .3, f: 3200, q: 2 }); },
  tick() { tone(1250, .035, { type: "square", vol: .07 }); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .24, { type: "triangle", vol: .28, at: i * .1 })); },
  lose() { [392, 349, 311, 262].forEach((f, i) => tone(f, .28, { type: "triangle", vol: .24, at: i * .15 })); },
};
export const buzz = (ms = 12) => { try { if (!muted) navigator.vibrate?.(ms); } catch { /* 不支援 */ } };

// ---------- 畫圖小工具 ----------
export function rr(c, x, y, w, h, r) { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); }
export const FONT = '"Noto Sans TC",system-ui,-apple-system,"PingFang TC","Microsoft JhengHei",sans-serif';
export function text(c, s, x, y, size, color = "#fff", { align = "center", base = "middle", weight = 900, stroke, sw = 4 } = {}) {
  c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = base;
  if (stroke) { c.lineJoin = "round"; c.lineWidth = sw; c.strokeStyle = stroke; c.strokeText(s, x, y); }
  c.fillStyle = color; c.fillText(s, x, y);
}
export function emoji(c, s, x, y, size, rot = 0) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#000"; c.fillText(s, 0, size * .06); c.restore(); }
/** 色碼轉數字：#rgb、#rrggbb、rgb() 都吃 */
export function hexN(h) { if (h[0] !== "#") { const m = h.match(/\d+/g); return m ? (+m[0] << 16) | (+m[1] << 8) | +m[2] : 0; } return parseInt(h.length === 4 ? h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h.slice(1, 7), 16); }
export function shade(hex, k) { const n = hexN(hex); const f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
export class FX {
  constructor() { this.p = []; this.t = []; this.shake = 0; }
  burst(x, y, color, n = 14, { sp = 240, life = .6, size = 5, g = 500, shape = "c", up = 0 } = {}) { for (let i = 0; i < n && this.p.length < 420; i++) { const a = rnd(TAU), s = rnd(.25, 1) * sp; this.p.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - up, l: life * rnd(.6, 1), m: life, s: size * rnd(.5, 1.2), c: Array.isArray(color) ? pick(color) : color, g, shape, r: rnd(TAU), vr: rnd(-9, 9) }); } }
  ring(x, y, color, r = 60, life = .4) { this.p.push({ x, y, vx: 0, vy: 0, l: life, m: life, s: r, c: color, g: 0, shape: "o" }); }
  say(s, x, y, color = "#fff", size = 26, life = .9) { this.t.push({ s, x, y, c: color, z: size, l: life, m: life }); }
  confetti(w, n = 90) { for (let i = 0; i < n; i++) this.p.push({ x: rnd(w), y: rnd(-160, -10), vx: rnd(-40, 40), vy: rnd(90, 280), l: 3.2, m: 3.2, s: rnd(5, 10), c: pick(["#ffcf3f", "#ff5d73", "#38d6c4", "#6d8bff", "#ffffff"]), g: 60, shape: "r", r: rnd(TAU), vr: rnd(-8, 8) }); }
  update(dt) {
    this.shake = Math.max(0, this.shake - dt * 40);
    for (let i = this.p.length; i--;) { const p = this.p[i]; p.l -= dt; if (p.l <= 0) { this.p.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += (p.vr || 0) * dt; }
    for (let i = this.t.length; i--;) { const t = this.t[i]; t.l -= dt; t.y -= 46 * dt; if (t.l <= 0) this.t.splice(i, 1); }
  }
  draw(c) {
    for (const p of this.p) {
      const k = p.l / p.m; c.globalAlpha = Math.min(1, k * 1.8); c.fillStyle = p.c;
      if (p.shape === "o") { c.strokeStyle = p.c; c.lineWidth = 5 * k; circ(c, p.x, p.y, p.s * (1 - k * k)); c.stroke(); }
      else if (p.shape === "r") { c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); c.restore(); }
      else { circ(c, p.x, p.y, p.s * (.35 + .65 * k)); c.fill(); }
    }
    for (const t of this.t) { const k = 1 - t.l / t.m; c.globalAlpha = Math.min(1, (1 - k) * 2.5); text(c, t.s, t.x, t.y, t.z * (k < .15 ? .6 + k * 3.4 : 1.1), t.c, { stroke: "rgba(0,0,0,.55)", sw: 5 }); }
    c.globalAlpha = 1;
  }
}

// ---------- 圖示 ----------
const I = {
  back: '<path d="M15 5l-7 7 7 7"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  on: '<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 010 6"/>', off: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>',
};
const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

/**
 * 啟動一款遊戲。
 * o: { id, title, tag, how:[[圖示,文字]], theme, modes:[{id,name,sub}], levels:數量, three, hud:{key:label}, unit, low(分數越低越好),
 *      fmt, start(mode|level), update(dt), draw(ctx,w,h), resize(w,h), down/move/up({x,y,id,sx,sy}), key(code,down), step(固定步長) }
 */
export function boot(o) {
  const root = document.documentElement;
  for (const [k, v] of Object.entries(o.theme || {})) root.style.setProperty("--" + k, v);
  { const k = (o.theme?.ink || "").match(/^#(..)(..)(..)$/); if (k && k.slice(1).reduce((a, v) => a + parseInt(v, 16), 0) < 360) root.style.setProperty("--hm", "30%"); }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", o.theme?.bg || "#12131c");
  const cv = document.getElementById("c") || document.body.appendChild(Object.assign(document.createElement("canvas"), { id: "c" }));
  const ctx = o.three ? null : cv.getContext("2d");
  const g = { o, cv, ctx, w: 0, h: 0, dpr: 1, t: 0, state: "menu", mode: null, fx: new FX(), top: 60, ptr: new Map() };
  const fmt = o.fmt || ((v) => Math.round(v).toLocaleString("en-US"));

  const top = el("div", "k-top"), back = el("a", "k-ic", svg("back")), hud = el("div", "k-hud"), snd = el("button", "k-ic"), pau = el("button", "k-ic", svg("pause"));
  back.href = "../"; back.setAttribute("aria-label", "回遊戲列表"); pau.setAttribute("aria-label", "暫停"); snd.setAttribute("aria-label", "音效開關"); snd.innerHTML = svg(muted ? "off" : "on");
  top.append(back, hud, snd, pau); const toast = el("div", "k-toast"); toast.setAttribute("role", "status"); document.body.append(top, toast);
  const hv = {};
  for (const [k, label] of Object.entries(o.hud || {})) { const d = el("div", "", `<small>${label}</small><b>0</b>`); hv[k] = d; hud.append(d); }
  g.hud = (k, v, bump) => { const b = hv[k].lastChild; v = String(v); if (b.textContent !== v) { b.textContent = v; if (bump) { hv[k].classList.remove("bump"); void hv[k].offsetWidth; hv[k].classList.add("bump"); } } };
  g.hudShow = (k, on) => { hv[k].hidden = !on; };
  g.hudLabel = (k, s) => { hv[k].firstChild.textContent = s; };
  let tt; g.toast = (s, ms = 1100) => { toast.textContent = s; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), ms); };
  g.dock = (items) => { g._dock?.remove(); if (!items) return null; const d = el("div", "k-dock" + (o.side ? " side" : "")); g._dock = d; g.dockBtns = items.map((it) => { const b = el("button", "k-b " + (it.main ? "" : "g"), it.html); b.onclick = () => { if (g.state === "play") it.fn(b); }; d.append(b); return b; }); document.body.append(d); return d; };
  snd.onclick = () => { muted = !muted; store.set("muted", muted); audio(); if (master) master.gain.value = muted ? 0 : .5; snd.innerHTML = svg(muted ? "off" : "on"); };

  const key = (m) => o.id + ".best" + (m && !o.levels ? "." + m : "");
  g.best = (m = g.mode) => store.get(key(m), null);
  g.save = (k, v) => store.set(o.id + "." + k, v);
  g.load = (k, d) => store.get(o.id + "." + k, d);

  let scr = null;
  const show = (html, cls = "") => { scr?.remove(); scr = el("div", "k-scr"); const inn = el("div", "k-in " + cls, html); scr.append(inn); document.body.append(scr); return inn; };
  const hide = () => { scr?.remove(); scr = null; };
  const btns = (list) => { const d = el("div", "k-btns" + (list.length === 2 || list.length === 4 ? " two" : list.length === 3 && !list.some((l) => l.wide) ? " three" : "")); for (const l of list) { const b = el("button", "k-b" + (l.g ? " g" : ""), l.html); b.onclick = () => { audio(); sfx.tap(); l.fn(); }; d.append(b); } return d; };

  g.menu = () => {
    g.state = "menu"; pau.hidden = true; hud.style.visibility = "hidden"; g.dock(null); o.menu?.();
    const n = show(`<h1>${o.title}</h1><p class="tag">${o.tag}</p><ul class="k-how">${o.how.map(([i, t]) => `<li><span>${i}</span><span>${t}</span></li>`).join("")}</ul>`);
    if (o.levels) {
      const st = g.load("stars", []), open = Math.min(o.levels - 1, st.length), wrap = el("div", "k-lv");
      for (let i = 0; i < o.levels; i++) { const b = el("button", i === open ? "cur" : "", `${i + 1}<small>${"★".repeat(st[i] || 0)}</small>`); b.setAttribute("aria-label", `第 ${i + 1} 關`); b.disabled = i > open; b.onclick = () => { audio(); sfx.tap(); g.play(i); }; wrap.append(b); }
      n.append(wrap, btns([{ html: open || st.length ? `繼續第 ${open + 1} 關` : "開始", fn: () => g.play(open) }]));
      setTimeout(() => { const c = wrap.querySelector(".cur"); if (c) wrap.scrollTop = c.offsetTop - wrap.offsetTop - 60; }, 0);
    } else {
      const ms = o.modes || [{ id: "", name: "開始" }];
      const bs = ms.map((m) => { const v = o.noBest ? null : store.get(key(m.id), null); return { html: `${m.name}<small>${[m.sub, v !== null ? "最佳 " + fmt(v) : ""].filter(Boolean).join("｜")}</small>`, fn: () => g.play(m.id) }; });
      if (ms.length === 1) { bs[0].html = ms[0].name; const v = o.noBest ? null : store.get(key(ms[0].id), null); if (v !== null) n.append(el("p", "k-best", `最佳紀錄 ${fmt(v)}${o.unit || ""}`)); }
      n.append(btns(bs));
    }
  };
  g.play = (m) => { hide(); g.mode = m; g.level = m; g.state = "play"; pau.hidden = false; hud.style.visibility = ""; g.fx = new FX(); g.dock(null); g.ptr.clear(); g.time = 0; o.start(m); };
  g.pause = () => {
    if (g.state !== "play") return; g.state = "pause"; o.pause?.();
    const n = show("<h2>暫停中</h2>", "k-res");
    n.append(btns([{ html: "繼續", wide: 1, fn: () => { hide(); g.state = "play"; o.resume?.(); } }, { html: "重新開始", g: 1, fn: () => g.play(g.mode) }, { html: "回選單", g: 1, fn: () => g.menu() }]));
  };
  pau.onclick = g.pause;
  /** 結算。e: { title, score, sub, stars, win, delay, noScore } */
  g.end = (e = {}) => {
    if (g.state !== "play") return; g.state = "over"; pau.hidden = true; g.dock(null); o.pause?.();
    let rec = false;
    if (o.levels) { if (e.win) { const st = g.load("stars", []); st[g.level] = Math.max(st[g.level] || 0, e.stars || 1); g.save("stars", st); store.set(o.id + ".best", st.length); } }
    else if (e.score !== undefined && !e.noBest) { const b = g.best(); rec = b === null ? e.score > 0 : o.low ? e.score < b : e.score > b; if (rec) store.set(key(g.mode), e.score); }
    if (e.win ?? rec) sfx.win(); else if (e.win === false) sfx.lose(); else sfx.good();
    setTimeout(() => {
      if (g.state !== "over") return;
      const n = show(`<h2>${e.title || "時間到"}</h2>${e.stars !== undefined ? `<div class="st">${[1, 2, 3].map((i) => `<i class="${i <= e.stars ? "" : "off"}" style="animation-delay:${i * .15}s">★</i>`).join("")}</div>` : ""}${e.score !== undefined ? `<div class="n">${fmt(e.score)}</div>` : ""}${rec ? '<p class="rec">新紀錄！</p>' : ""}${e.sub ? `<p>${e.sub}</p>` : ""}${!rec && e.score !== undefined && !e.noBest && g.best() !== null && !o.levels ? `<p>最佳紀錄 ${fmt(g.best())}${o.unit || ""}</p>` : ""}`, "k-res");
      const L = [];
      if (o.levels && e.win && g.level + 1 < o.levels) L.push({ html: "下一關", fn: () => g.play(g.level + 1) });
      L.push({ html: "再玩一次", g: L.length > 0, fn: () => g.play(g.mode) }, { html: o.modes || o.levels ? "回選單" : "選單", g: 1, fn: () => g.menu() });
      if (L.length === 3) L[0].wide = 1;
      n.append(btns(L));
    }, e.delay ?? 700);
  };
  /** 遊戲中途三選一等。opts: [{icon,name,sub,fn}] */
  g.choose = (title, sub, opts) => {
    g.state = "choose"; const n = show(`<h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}`, "k-res"); const d = el("div", "k-pick");
    for (const p of opts) { const b = el("button", "", `<span>${p.icon}</span><div>${p.name}<small>${p.sub || ""}</small></div>`); b.onclick = () => { sfx.good(); hide(); g.state = "play"; p.fn(); }; d.append(b); } n.append(d);
  };

  // 畫布大小
  g.maxDpr = o.three ? 2 : 2.5;
  const fit = (first) => { const w = innerWidth, h = innerHeight; g.w = w; g.h = h; g.dpr = Math.min(devicePixelRatio || 1, g.maxDpr); g.top = top.offsetHeight + 4; if (ctx) { cv.width = Math.round(w * g.dpr); cv.height = Math.round(h * g.dpr); } if (first !== true) o.resize?.(w, h, g); };
  g.fit = fit;
  // 輸入
  const pt = (e) => ({ x: e.clientX, y: e.clientY, id: e.pointerId });
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); const p = pt(e); p.sx = p.px = p.x; p.sy = p.py = p.y; p.t0 = performance.now(); g.ptr.set(p.id, p); try { cv.setPointerCapture(p.id); } catch { /* 忽略 */ } if (g.state === "play") o.down?.(p); });
  cv.addEventListener("pointermove", (e) => { const p = g.ptr.get(e.pointerId); if (p) { p.px = p.x; p.py = p.y; p.x = e.clientX; p.y = e.clientY; if (g.state === "play") o.move?.(p); } else if (g.state === "play") o.hover?.(pt(e)); });
  const up = (e) => { const p = g.ptr.get(e.pointerId); if (!p) return; g.ptr.delete(p.id); if (e.type === "pointerup") { p.x = e.clientX; p.y = e.clientY; } p.dt = (performance.now() - p.t0) / 1000; if (g.state === "play") o.up?.(p); };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  document.addEventListener("contextmenu", (e) => e.preventDefault());
  document.addEventListener("gesturestart", (e) => e.preventDefault());
  addEventListener("keydown", (e) => { if (e.repeat) return; if (e.code === "Escape") return g.pause(); if (g.state === "play" && o.key) { o.key(e.code, true); if (/Arrow|Space/.test(e.code)) e.preventDefault(); } });
  addEventListener("keyup", (e) => { if (g.state === "play") o.key?.(e.code, false); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { g.pause(); ac?.suspend(); } else ac?.resume(); });
  addEventListener("resize", fit); addEventListener("orientationchange", () => setTimeout(fit, 200));

  // 主迴圈
  let last = 0, acc = 0, slow = 0;
  g.tick = (dt) => {
    g.t += dt;
    if (g.state === "play") { g.time += dt; if (o.step) { acc += dt; while (acc >= o.step && g.state === "play") { o.update(o.step); acc -= o.step; } } else o.update?.(dt); } else o.idle?.(dt);
    if (g.state !== "pause") g.fx.update(dt);
  };
  g.paint = () => {
    if (ctx) { const s = g.fx.shake; ctx.setTransform(g.dpr, 0, 0, g.dpr, s ? rnd(-s, s) * g.dpr : 0, s ? rnd(-s, s) * g.dpr : 0); o.draw(ctx, g.w, g.h); } else o.draw(null, g.w, g.h);
  };
  const frame = (now) => {
    requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; const dt = Math.min(raw, 1 / 20); if (g.manual) return;
    if (raw > .03 && raw < .3) slow++; else slow = Math.max(0, slow - .5);
    if (slow > 50 && g.maxDpr > 1) { g.maxDpr = Math.max(1, g.maxDpr - .5); slow = 0; fit(); }
    g.tick(dt); g.paint();
  };
  window.__g = g; window.__o = o;
  fit(true); o.init?.(g); fit(); g.menu(); requestAnimationFrame((n) => { last = n; frame(n); });
  document.fonts?.ready.then(() => o.fonts?.());
  return g;
}
