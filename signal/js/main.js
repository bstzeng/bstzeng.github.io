import { buildTimeline, CHAPTERS, CATS, REPLY } from './timeline.js';
import { World, lane, COL } from './world.js';
import { compById, linkById, PROBE_TRACES, WORLD } from './layout.js';
import { PANELS, fmtMs } from './panels.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const q = new URLSearchParams(location.search);
const state = {
  mode: q.get('mode') === 'wifi' ? 'wifi' : 'wired',
  t: 0, playing: false, started: false, speed: 1,
  follow: true, overview: false, panelPin: null, probeTrace: null,
  stopsDone: new Set(), lastStepKey: '', time: 0, ganttAll: false,
};
let tl = buildTimeline(state.mode);
let tlOther = buildTimeline(state.mode === 'wifi' ? 'wired' : 'wifi');

const world = new World($('world'), $('mini'));
world.setMode(state.mode);
const view2 = $('view2');

// ---------- 時間換算 ----------
function stepAt(t) {
  const S = tl.steps;
  for (let i = S.length - 1; i >= 0; i--) if (t >= S[i].p0) return S[i];
  return S[0];
}
function frameInfo() {
  const step = stepAt(state.t);
  const p = step.dur ? clamp((state.t - step.p0) / step.dur, 0, 1) : 1;
  const sim = step.sim[0] + (step.sim[1] - step.sim[0]) * p;
  const local = step.local ? p * step.local.span : null;
  return { step, p, sim, local };
}
function tForSim(ms) {
  for (const s of tl.steps) {
    if (ms >= s.sim[0] && ms <= s.sim[1] && s.sim[1] > s.sim[0]) return s.p0 + ((ms - s.sim[0]) / (s.sim[1] - s.sim[0])) * s.dur;
  }
  return ms <= 0 ? 0 : tl.total;
}
function seek(t, opts = {}) {
  state.t = clamp(t, 0, tl.total);
  state.started = true;
  hideStart();
  // 往回拖時，已經停過的點可以再停一次
  for (const k of [...state.stopsDone]) { const [key, s] = k.split(':'); const st = tl.steps.find((x) => x.key === key); if (st && state.t < st.p0 + +s * st.dur - 1e-3) state.stopsDone.delete(k); }
  if (!opts.keepPin) state.panelPin = null;
}

// ---------- 播放 ----------
function play() {
  if (!state.started) { pressEnter(); return; }
  if (state.t >= tl.total - 1e-3) { replay(); return; }
  state.playing = true;
  state.follow = true;
  updatePlayBtn();
}
function pause() { state.playing = false; updatePlayBtn(); }
function toggle() { state.playing ? pause() : play(); }
function pressEnter() {
  state.started = true;
  state.t = 0;
  state.stopsDone.clear();
  state.playing = true;
  state.follow = true;
  hideStart();
  updatePlayBtn();
}
function replay() { state.panelPin = null; pressEnter(); }
function nextStep() { const { step } = frameInfo(); const n = tl.steps[step.i + 1]; if (n) { seek(n.p0 + 1e-4); } }
function prevStep() { const { step, p } = frameInfo(); const tgt = p > 0.12 || step.i === 0 ? step : tl.steps[step.i - 1]; seek(tgt.p0 + 1e-4); }
function frameStep(dLocal) {
  const { step, p } = frameInfo();
  pause();
  if (step.local) seek(step.p0 + clamp(p + dLocal / step.local.span, 0, 0.9999) * step.dur, { keepPin: true });
  else seek(state.t + Math.sign(dLocal) / 30, { keepPin: true });
}
function updatePlayBtn() {
  $('bPlay').innerHTML = state.playing ? '⏸<span>暫停</span>' : '▶<span>播放</span>';
  $('bPlay').setAttribute('aria-label', state.playing ? '暫停' : '播放');
}
function hideStart() { $('startHint').hidden = true; }

function switchMode(m, restart) {
  if (m === state.mode) { if (restart) replay(); return; }
  const { step, p } = frameInfo();
  const oldTl = tl;
  state.mode = m;
  tl = buildTimeline(m);
  tlOther = buildTimeline(m === 'wifi' ? 'wired' : 'wifi');
  world.setMode(m);
  document.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
  history.replaceState(null, '', m === 'wifi' ? '?mode=wifi' : location.pathname);
  if (restart) { replay(); }
  else {
    let ns = tl.steps.find((s) => s.key === step.key);
    let np = p;
    if (!ns && step.grp) {
      const og = oldTl.steps.filter((s) => s.grp === step.grp), ng = tl.steps.filter((s) => s.grp === step.grp);
      const of = (state.t - og[0].p0) / (og[og.length - 1].p1 - og[0].p0);
      const nt = ng[0].p0 + of * (ng[ng.length - 1].p1 - ng[0].p0);
      state.t = nt;
    } else if (ns) state.t = ns.p0 + np * ns.dur;
  }
  state.lastStepKey = '';
  buildScrubTicks();
  drawGantt(true);
  toast(m === 'wifi' ? '已切換為 Wi‑Fi：同一句 prompt，改走無線電波' : '已切換為有線：同一句 prompt，改走雙絞線');
}

// ---------- 面板 ----------
const panelHost = $('panel');
let curPanel = null, curPanelKey = '';
const api = {
  frameStep, switchMode, replay,
  jumpSim(which) {
    pause();
    const ms = which === 'tok' ? tl.tFirstToken : tl.tFirstShown;
    let t = tForSim(ms);
    if (which === 'show') { const s = tl.steps.find((x) => x.key === 'screen'); t = s.p1 - 1e-4; }
    if (which === 'tok') { const s = tl.steps.find((x) => x.key === 'decode'); t = s.p0 + 1e-4; }
    seek(t);
    state.panelPin = 'split';
    state.follow = true;
  },
};
function ensurePanel(name, step) {
  const key = name + '|' + (name === 'bytes' || name === 'model' || name === 'matmul' ? step.panelView : '');
  if (key === curPanelKey) return;
  curPanelKey = key;
  panelHost.innerHTML = '';
  curPanel = null;
  if (!name) { panelHost.classList.add('empty'); panelHost.innerHTML = `<div class="pn idle"><p class="pn-k">本站重點</p><p class="pn-s">這一站沒有額外的放大畫面。可以點畫面上的元件看說明，或點主機板上的走線放探點。</p></div>`; return; }
  panelHost.classList.remove('empty');
  curPanel = PANELS[name](api);
  panelHost.appendChild(curPanel.el);
}

// ---------- 介面：步驟卡、章節、時間 ----------
function buildChapters() {
  const nav = $('chapters');
  nav.innerHTML = CHAPTERS.slice(1).map((c, i) => `<button data-ch="${i + 1}"><b>${'一二三四五'[i]}</b><span>${c}</span></button>`).join('');
  nav.querySelectorAll('button').forEach((b) => (b.onclick = () => { const s = tl.steps.find((x) => x.ch === +b.dataset.ch); seek(s.p0 + 1e-4); state.follow = true; }));
}
function buildScrubTicks() {
  const sc = $('scrub');
  sc.max = tl.total.toFixed(2);
  const tk = $('ticks');
  tk.innerHTML = tl.steps.map((s) => `<i class="${s.ch !== (tl.steps[s.i - 1] || {}).ch ? 'ch' : ''}" style="left:${((s.p0 / tl.total) * 100).toFixed(2)}%" title="${s.title}"></i>`).join('');
}
const mmss = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function curHopText(step, p) {
  let best = null;
  for (const h of step.hops || []) if (p >= h.t[0] && p <= h.t[1]) best = h;
  if (!best) for (const h of step.hops || []) if (p > h.t[1]) best = h;
  if (!best) return '';
  const ln = lane(best.l, best.d);
  const now = p >= best.t[0] && p <= best.t[1];
  return `${now ? '傳送中' : '剛抵達'}：<b>${ln.from.label}</b> → <b>${ln.to.label}</b>`;
}
let lastHop = '';
function updateHud(f) {
  const { step, p, sim, local } = f;
  if (step.key !== state.lastStepKey) {
    state.lastStepKey = step.key;
    $('cardCh').textContent = `${'一二三四五'[step.ch - 1]}、${CHAPTERS[step.ch]}・第 ${step.i + 1}／${tl.steps.length} 站`;
    $('cardTitle').textContent = step.title;
    $('cardText').textContent = step.text;
    $('card').style.setProperty('--c', COL[step.color]);
    document.querySelectorAll('#chapters button').forEach((b) => b.classList.toggle('on', +b.dataset.ch === step.ch));
    $('badge').classList.toggle('flash', !!step.badge);
    if (!state.playing) state.panelPin = state.panelPin; // 保留
  }
  const hop = curHopText(step, p);
  if (hop !== lastHop) { lastHop = hop; $('cardHop').innerHTML = hop || (step.hops && step.hops.length ? '<span class="dim">這一刻在運算，沒有資料在線上移動</span>' : ''); }
  $('tPlay').textContent = `${mmss(state.t)} / ${mmss(tl.total)}`;
  $('tSim').textContent = state.started ? fmtMs(sim).replace(' ', ' ') : '0 ms';
  const showLocal = local != null;
  $('tLocalBox').hidden = !showLocal;
  if (showLocal) $('tLocal').textContent = `＋${local.toFixed(step.local.span > 10 ? 1 : 2)} ns`;
  $('tScale').textContent = showLocal ? '局部放大：奈秒尺度（示意）' : '全程：毫秒尺度（示意）';
  const sc = $('scrub');
  if (!scrubbing) sc.value = state.t;
  sc.style.setProperty('--pct', ((state.t / tl.total) * 100).toFixed(2) + '%');
  sc.setAttribute('aria-valuetext', `${step.title}，教學 ${mmss(state.t)}，示意 ${fmtMs(sim)}`);
}

// ---------- 時間條（毫秒） ----------
function drawGantt(force) {
  const svg = $('gantt');
  const W = svg.clientWidth || 900;
  const range = state.ganttAll ? tl.tEnd : tl.tFirstShown * 1.06;
  const L0 = W < 600 ? 118 : 150, L1 = W - 14;
  const gx = (ms) => L0 + (ms / range) * (L1 - L0);
  const rows = [{ name: '主線（依序）', items: tl.stages }, ...tl.parallel.map((p) => ({ name: p.name, items: [p], par: true }))];
  const H = 17, top = 6;
  let h = '';
  rows.forEach((r, i) => {
    const y = top + i * (H + 4);
    h += `<text x="${L0 - 8}" y="${y + 13}" text-anchor="end" class="gl${r.par ? ' par' : ''}">${r.name}</text>`;
    for (const s of r.items) {
      const a = s.t0 ?? 0, b = s.t1;
      if (a > range) continue;
      const x0 = gx(a), x1 = gx(Math.min(b, range));
      const w = Math.max(1.5, x1 - x0);
      h += `<rect x="${x0.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${H}" rx="3" fill="${CATS[s.cat].color}" opacity="${r.par ? 0.55 : 0.85}" data-sim="${a}"><title>${s.name}：${fmtMs(b - a)}${s.note ? '（' + s.note + '）' : ''}</title></rect>`;
      const nm = s.short || s.name;
      if (w > nm.length * 11 + 10) h += `<text x="${(x0 + 6).toFixed(1)}" y="${y + 13}" class="gt">${nm}</text>`;
    }
  });
  const yb = top + rows.length * (H + 4);
  const pxPerMs = (L1 - L0) / range;
  const stepMs = [10, 25, 50, 100, 250, 500, 1000].find((v) => v * pxPerMs >= 64) || 1000;
  for (let v = 0; v <= range; v += stepMs) h += `<line x1="${gx(v)}" y1="${top}" x2="${gx(v)}" y2="${yb}" class="gg"/><text x="${gx(v)}" y="${yb + 14}" text-anchor="middle" class="ga">${v} ms</text>`;
  [[tl.tFirstToken, '第一個 token', '#fcee0a'], [tl.tFirstShown, '第一段文字出現', '#ffb347']].forEach(([ms, lbl, c], k) => {
    if (ms > range) return;
    h += `<line x1="${gx(ms)}" y1="${top - 4}" x2="${gx(ms)}" y2="${yb + 18 + k * 14}" stroke="${c}" stroke-dasharray="4 3"/><text x="${gx(ms) - 4}" y="${yb + 28 + k * 14}" text-anchor="end" class="ga" fill="${c}">${lbl} ${ms.toFixed(1)} ms</text>`;
  });
  h += `<line id="gHead" x1="0" y1="${top - 6}" x2="0" y2="${yb + 2}" class="ghead"/>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${yb + 48}`);
  svg.style.height = yb + 48 + 'px';
  svg.innerHTML = h;
  svg._gx = gx;
  svg._range = range;
  void force;
}
function updateGanttHead(sim) {
  const svg = $('gantt');
  const hd = svg.querySelector('#gHead');
  if (!hd || !svg._gx) return;
  const x = svg._gx(Math.min(sim, svg._range));
  hd.setAttribute('x1', x); hd.setAttribute('x2', x);
}
$('gantt').addEventListener('click', (e) => {
  const svg = $('gantt');
  const r = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  const x = ((e.clientX - r.left) / r.width) * vb.width;
  const W = vb.width, L0 = W < 600 ? 118 : 150, L1 = W - 14;
  if (x < L0) return;
  const ms = ((x - L0) / (L1 - L0)) * svg._range;
  pause();
  seek(tForSim(ms));
  state.follow = true;
});
document.querySelectorAll('[data-grange]').forEach((b) => (b.onclick = () => {
  state.ganttAll = b.dataset.grange === 'all';
  document.querySelectorAll('[data-grange]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  drawGantt(true);
}));

// ---------- 提示 ----------
let toastT = 0;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; toastT = 3.2; }

// ---------- 世界互動：拖曳、縮放、點選 ----------
const svg = $('world');
const ptrs = new Map();
let drag = null, pinch = null, moved = 0;
function setCamTarget(r) { world.target = r; }
svg.addEventListener('pointerdown', (e) => {
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  moved = 0;
  if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, cam: { ...world.cam } };
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), cam: { ...world.cam }, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; drag = null; }
});
svg.addEventListener('pointermove', (e) => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const r = svg.getBoundingClientRect();
  if (pinch && ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    const k = clamp(pinch.d / d, 0.05, 20);
    const c = pinch.cam;
    const wx = c.x + ((pinch.mx - r.left) / r.width) * c.w, wy = c.y + ((pinch.my - r.top) / r.height) * c.h;
    const nw = clamp(c.w * k, 300, WORLD.w * 1.3), nh = (nw / c.w) * c.h;
    world.cam = { x: wx - ((pinch.mx - r.left) / r.width) * nw, y: wy - ((pinch.my - r.top) / r.height) * nh, w: nw, h: nh };
    world.target = { ...world.cam };
    state.follow = false; moved = 99;
    return;
  }
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    moved = Math.max(moved, Math.hypot(dx, dy));
    if (moved < 6) return;
    const c = drag.cam;
    world.cam = { x: c.x - (dx / r.width) * c.w, y: c.y - (dy / r.height) * c.h, w: c.w, h: c.h };
    world.target = { ...world.cam };
    state.follow = false;
  }
});
const endPtr = (e) => {
  ptrs.delete(e.pointerId);
  if (ptrs.size < 2) pinch = null;
  if (ptrs.size === 0) {
    if (drag && moved < 6 && e.type === 'pointerup') clickWorld(e);
    drag = null;
  }
};
svg.addEventListener('pointerup', endPtr);
svg.addEventListener('pointercancel', endPtr);
svg.addEventListener('wheel', (e) => {
  e.preventDefault();
  const r = svg.getBoundingClientRect(), c = world.cam;
  const k = Math.exp(clamp(e.deltaY, -120, 120) * 0.0022);
  const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
  const nw = clamp(c.w * k, 300, WORLD.w * 1.3), nh = (nw / c.w) * c.h;
  world.cam = { x: c.x + fx * c.w - fx * nw, y: c.y + fy * c.h - fy * nh, w: nw, h: nh };
  world.target = { ...world.cam };
  state.follow = false;
}, { passive: false });

function clickWorld(e) {
  const t = e.target;
  const { step } = frameInfo();
  if (!state.started) {
    if (t.closest('.k-key') || t.closest('[data-comp="keyboard"]')) { pressEnter(); return; }
  }
  if (t.classList && t.classList.contains('pulse')) {
    // 點封包：停下；有停靠點的站跳到下一個停靠點
    pause();
    if (step.stops) {
      const { p } = frameInfo();
      const nx = step.stops.find((s) => s > p + 0.005);
      if (nx != null) { seek(step.p0 + nx * step.dur, { keepPin: true }); state.stopsDone.add(step.key + ':' + nx); }
      toast(nx != null ? (nx === step.stops[0] ? '停在路由器入口：看右邊的「入口收到的訊號」' : '停在路由器出口：比較出口與入口的差別') : '已暫停');
    } else toast('已暫停：箭頭與標籤顯示資料從哪裡來、往哪裡去');
    return;
  }
  const lk = t.closest('.link.probeable');
  if (lk) {
    const id = lk.dataset.link;
    const tr = PROBE_TRACES[id];
    state.probeTrace = id;
    const ps = tl.steps.find((s) => s.key === 'probe');
    pause();
    seek(ps.p0 + ps.dur * 0.42);
    state.follow = true;
    toast(`已選擇走線：${tr.name}，在右側拖動探點 A、B`);
    return;
  }
  const cg = t.closest('[data-comp]');
  if (cg) {
    const c = compById[cg.dataset.comp];
    showTip(c, e.clientX, e.clientY);
    return;
  }
  hideTip();
}
function showTip(c, x, y) {
  const tip = $('tip');
  if (!c.info) { hideTip(); return; }
  tip.innerHTML = `<b>${c.label}</b>${c.sub ? `<small>${c.sub}</small>` : ''}<p>${c.info}</p>`;
  tip.hidden = false;
  const r = $('stage').getBoundingClientRect();
  tip.style.left = clamp(x - r.left + 12, 8, r.width - 300) + 'px';
  tip.style.top = clamp(y - r.top + 12, 8, r.height - 160) + 'px';
}
function hideTip() { $('tip').hidden = true; }

// 小地圖
const mini = $('mini');
function miniJump(e) {
  const r = mini.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * WORLD.w, y = ((e.clientY - r.top) / r.height) * WORLD.h;
  const c = world.cam;
  world.target = { x: x - c.w / 2, y: y - c.h / 2, w: c.w, h: c.h };
  state.follow = false;
}
let miniDrag = false;
mini.addEventListener('pointerdown', (e) => { miniDrag = true; mini.setPointerCapture(e.pointerId); miniJump(e); });
mini.addEventListener('pointermove', (e) => { if (miniDrag) miniJump(e); });
mini.addEventListener('pointerup', () => (miniDrag = false));

// ---------- 控制按鈕 ----------
$('bPlay').onclick = toggle;
$('bNext').onclick = nextStep;
$('bPrev').onclick = prevStep;
$('bReplay').onclick = replay;
$('bEnter').onclick = pressEnter;
$('bFollow').onclick = () => { state.follow = true; state.overview = false; setViewBtns(); };
$('bOverview').onclick = () => { state.follow = false; state.overview = true; world.target = { x: 0, y: 0, w: WORLD.w, h: WORLD.h }; setViewBtns(); };
function setViewBtns() {
  $('bFollow').setAttribute('aria-pressed', String(state.follow));
  $('bOverview').setAttribute('aria-pressed', String(!state.follow && world.target.w >= WORLD.w * 0.99));
}
document.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => switchMode(b.dataset.mode)));
document.querySelectorAll('[data-speed]').forEach((b) => (b.onclick = () => {
  state.speed = +b.dataset.speed;
  document.querySelectorAll('[data-speed]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
}));
let scrubbing = false;
const sc = $('scrub');
sc.addEventListener('input', () => { scrubbing = true; pause(); seek(+sc.value); state.follow = true; });
sc.addEventListener('change', () => (scrubbing = false));
sc.addEventListener('pointerup', () => (scrubbing = false));
$('bSources').onclick = () => $('sources').showModal();
$('bCloseSrc').onclick = () => $('sources').close();
$('bGantt').onclick = () => { const g = $('ganttWrap'); g.hidden = !g.hidden; $('bGantt').setAttribute('aria-pressed', String(!g.hidden)); if (!g.hidden) drawGantt(true); };

addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input, textarea, select, dialog[open]')) { if (e.key !== 'Escape') return; }
  if (e.key === 'Enter' && !state.started) { e.preventDefault(); pressEnter(); return; }
  if (e.key === ' ') { e.preventDefault(); toggle(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); nextStep(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); prevStep(); }
  else if (e.key === '.') frameStep(0.05);
  else if (e.key === ',') frameStep(-0.05);
  else if (e.key === 'r' || e.key === 'R') replay();
  else if (e.key === 'o' || e.key === 'O') $('bOverview').click();
  else if (e.key === 'f' || e.key === 'F') $('bFollow').click();
  else if (e.key === '1') switchMode('wired');
  else if (e.key === '2') switchMode('wifi');
});

// ---------- 主迴圈 ----------
let last = performance.now();
let lastPanelStep = '';
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  state.time += dt;
  if (state.playing) {
    const before = frameInfo();
    let nt = state.t + dt * state.speed;
    // 自動停靠點
    const st = before.step;
    if (st.stops) {
      for (const s of st.stops) {
        const ts = st.p0 + s * st.dur, key = st.key + ':' + s;
        if (state.t < ts && nt >= ts && !state.stopsDone.has(key)) {
          nt = ts; state.stopsDone.add(key); state.playing = false; updatePlayBtn();
          toast(s === st.stops[0] ? '⏸ 停在路由器入口：看右邊的「① 入口收到的訊號」，按 ▶ 繼續' : '⏸ 停在路由器出口：比較 ③ 和 ① 哪些變了、哪些沒變');
          break;
        }
      }
    }
    if (nt >= tl.total) { nt = tl.total; state.playing = false; updatePlayBtn(); }
    state.t = nt;
  }
  const f = frameInfo();
  const { step, p, sim, local } = f;
  if (step.key !== lastPanelStep) { lastPanelStep = step.key; if (state.panelPin && state.playing) state.panelPin = null; }
  // 分割畫面
  const split = (state.panelPin === 'split' || step.panel === 'split') && step.ch === 5 || (state.panelPin === 'split');
  $('stage').classList.toggle('split', !!split);
  // 相機
  if (state.follow) {
    let ids = step.cam;
    if (!state.started) ids = ['keyboard', 'monitor'];
    world.target = world.fitRect(ids, step.camPad || 90);
  }
  world.stepCam(dt, false);
  if (split) {
    const r = world.aspectFix({ x: 3950, y: 360, w: 640, h: 1080 }, view2);
    view2.setAttribute('viewBox', `${r.x} ${r.y} ${r.w} ${r.h}`);
  }
  // 額外：分割畫面時 GPU 持續 decode
  const nTok = tl.tokTimes.filter((t) => t <= sim + 1e-9).length;
  const extraWork = step.ch === 5 && nTok > 0 && nTok < REPLY.length && step.key !== 'end'
    ? [{ c: 'gpu0', t: [0, 1], label: '' }, { c: 'gpu1', t: [0, 1], label: '' }, { c: 'pcisw', t: [0, 1], label: `Decode 中：已產生 ${nTok} 個 token，正在算第 ${nTok + 1} 個` }]
    : [];
  world.update({ step: state.started ? step : null, p, sim, tl, started: state.started, color: step.color, time: state.time, extraWork });
  $('miniWrap').classList.toggle('show', world.zoomed());
  // 面板
  const pname = state.panelPin || step.panel || null;
  ensurePanel(state.started ? pname : null, step);
  if (curPanel) curPanel.update({ tl, tlOther, step, p, sim, local, probeTrace: state.probeTrace || step.probe || (state.mode === 'wifi' ? 'pciewifi' : 'pcienic') });
  updateHud(f);
  updateGanttHead(state.started ? sim : 0);
  setViewBtns();
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').hidden = true; }
  requestAnimationFrame(loop);
}

// ---------- 啟動 ----------
{
  const w = buildTimeline('wired'), f = buildTimeline('wifi');
  $('assume').innerHTML = `<table><thead><tr><th>階段</th><th>有線</th><th>Wi‑Fi</th><th>假設</th></tr></thead><tbody>${w.stages.map((s, i) => `<tr><td>${s.name === f.stages[i].name ? s.name : s.name + '／' + f.stages[i].name}</td><td class="n">${fmtMs(s.dur)}</td><td class="n">${fmtMs(f.stages[i].dur)}</td><td>${s.note === f.stages[i].note ? s.note : s.note + '；Wi‑Fi：' + f.stages[i].note}</td></tr>`).join('')}</tbody></table>
  <p>按下 Enter 到第一段文字出現：有線 ${w.tFirstShown.toFixed(1)} ms、Wi‑Fi ${f.tFirstShown.toFixed(1)} ms。後續 token 每 ${30} ms 一個，服務端每 50 ms 送出一個區塊。</p>`;
}
buildChapters();
buildScrubTicks();
document.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)));
updatePlayBtn();
world.target = world.fitRect(['keyboard', 'monitor'], 90);
world.stepCam(0, true);
drawGantt(true);
addEventListener('resize', () => drawGantt(true));
requestAnimationFrame(loop);
window.__sig = {
  state, get tl() { return tl; }, frameInfo, seek(t) { pause(); seek(t); }, seekStep(key, p = 0) { const s = tl.steps.find((x) => x.key === key); pause(); seek(s.p0 + p * s.dur); state.follow = true; },
  play, pause, pressEnter, switchMode, api, world,
};
