import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Signal, UP_COL, DN_COL, MOBILE, clamp, smooth, lerp, V } from './common.js';
import * as desk from './scenes/desk.js';
import * as wire from './scenes/wire.js';
import * as board from './scenes/board.js';
import * as cpu from './scenes/cpu.js';
import * as transistor from './scenes/transistor.js';
import * as room from './scenes/room.js';
import * as fiber from './scenes/fiber.js';
import * as ocean from './scenes/ocean.js';
import * as dc from './scenes/dc.js';
import * as gpu from './scenes/gpu.js';

const BUILDERS = { desk, wire, board, cpu, transistor, room, fiber, ocean, dc, gpu };
const $ = (s) => document.querySelector(s);

// ======================= 路段（示意耗時，單位 ms） =======================
function buildLegs(mode) {
  const W = mode === 'wifi';
  const L = [
    { id: 'key', sc: 'desk', tr: 'intro', dur: 10, ms: 4, name: '按下 Enter', place: '書桌 · 鍵盤 → USB 線', who: '按鍵訊號 → USB 封包', scale: '公分 · 10⁻² m' },
    { id: 'usb', sc: 'wire', tr: 'run', dur: 8, ms: 1, name: 'USB 線內部', place: 'USB 線內部', who: 'D+ / D− 差分電壓波', scale: '0.1 毫米 · 10⁻⁴ m', toast: '放大 ×100：鑽進 USB 線' },
    { id: 'mb', sc: 'board', tr: 'toCpu', dur: 8, ms: 0.5, name: '主機板', place: '主機板 · USB → 晶片組 → CPU', who: '銅箔走線上的電訊號', scale: '毫米 · 10⁻³ m', toast: '抵達主機板' },
    { id: 'cpu', sc: 'cpu', tr: 'run', dur: 12, ms: 0.3, name: 'CPU 內部', place: 'CPU 晶片內部', who: '在核心與快取間穿梭的資料', scale: '0.1 毫米 · 10⁻⁴ m', toast: '縮小 ×10：進入 CPU 晶片' },
    { id: 'tr', sc: 'transistor', tr: 'run', dur: 11, ms: 0, frozen: true, name: '電晶體', place: '金屬導線層 → 電晶體', who: '閘極上的一個電壓', scale: '奈米 · 10⁻⁹ m', toast: '縮小 ×100,000：進入電晶體' },
    { id: 'nic', sc: 'board', tr: W ? 'toWifi' : 'toNic', dur: 6, ms: 0.005, name: W ? 'Wi‑Fi 網卡' : '網路卡', place: W ? '主機板 · CPU → Wi‑Fi 網卡' : '主機板 · CPU → 網路卡', who: 'PCIe 封包', scale: '毫米 · 10⁻³ m', toast: '放大回主機板' },
    { id: 'home', sc: 'room', tr: W ? 'wifiOut' : 'wiredOut', dur: 8, ms: W ? 2.6 : 0.12, name: W ? '家中 Wi‑Fi' : '家中網路線', place: W ? '家中 · Wi‑Fi → 路由器 → 光纖數據機' : '家中 · 網路線 → 路由器 → 光纖數據機', who: W ? '5 GHz 電磁波' : '乙太網路電訊號', scale: '公尺 · 10⁰ m', toast: '放大 ×1,000：回到房間' },
    { id: 'fib', sc: 'fiber', tr: 'out', dur: 8, ms: 1.5, name: '光纖', place: '光纖內部 · 往網路骨幹', who: '光脈衝（光子）', scale: '微米 · 10⁻⁶ m', toast: '縮小 ×100,000：鑽進光纖纖芯' },
    { id: 'sea', sc: 'ocean', tr: 'out', dur: 12, ms: 56, km: 11000, name: '海底電纜', place: '海底電纜 · 橫越太平洋', who: '光脈衝（光子）', scale: '公里 · 10³ m', toast: '放大 ×10⁹：跨洋海底電纜' },
    { id: 'dc', sc: 'dc', tr: 'in', dur: 12, ms: 42, name: '資料中心', place: '資料中心 · 路由 → 伺服器', who: '封包 → token', scale: '公尺 · 10⁰ m', toast: '登陸！進入資料中心' },
    { id: 'gpu', sc: 'gpu', tr: 'run', dur: 24, ms: 121, name: 'GPU 推論', place: 'GPU · HBM → SM → Tensor Core', who: '矩陣乘法裡的數字', scale: '0.1 毫米 · 10⁻⁴ m', toast: '縮小 ×10,000：進入 GPU' },
    { id: 'sea2', sc: 'ocean', tr: 'back', dur: 10, ms: 61.8, km: 12000, dn: true, name: '海底電纜（回程）', place: '海底電纜 · 回程', who: '帶著「天空」的光脈衝', scale: '公里 · 10³ m', toast: '回程：再橫越一次太平洋' },
    { id: 'fib2', sc: 'fiber', tr: 'back', dur: 6, ms: 0.6, dn: true, name: '光纖（回程）', place: '光纖內部 · 回家', who: '光脈衝（光子）', scale: '微米 · 10⁻⁶ m', toast: '縮小：回到光纖' },
    { id: 'home2', sc: 'room', tr: W ? 'wifiIn' : 'wiredIn', dur: 7, ms: W ? 1.6 : 0.12, dn: true, name: W ? '家中 Wi‑Fi（回程）' : '家中網路線（回程）', place: W ? '家中 · 光纖數據機 → 路由器 → Wi‑Fi' : '家中 · 光纖數據機 → 路由器 → 電腦', who: W ? '5 GHz 電磁波' : '乙太網路電訊號', scale: '公尺 · 10⁰ m', toast: '到家了' },
    { id: 'scr', sc: 'desk', tr: 'toScreen', dur: 12, ms: 9.52, dn: true, name: '螢幕像素', place: '顯示卡 → 顯示線 → 螢幕像素', who: '一個字「天空」', scale: '公分 → 子像素', toast: '最後一段：送到螢幕上' },
  ];
  let t = 0, g = 0;
  L.forEach((l) => { l.t0 = t; t += l.ms; l.g0 = g; g += l.dur; });
  L.total = t; L.gTotal = g;
  return L;
}

// ======================= 渲染器 =======================
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !MOBILE, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, MOBILE ? 1.5 : 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const camera = new THREE.PerspectiveCamera(MOBILE ? 64 : 55, 1, 0.1, 1000);
const composer = new EffectComposer(renderer);
const rp = new RenderPass(new THREE.Scene(), camera);
composer.addPass(rp);
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.8, 0.45, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = w < h ? 70 : MOBILE ? 64 : 55;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const signal = new Signal();
const M = {};
const st = { mode: 'wired', legs: buildLegs('wired'), cur: 0, t: 0, u: 0, speed: 1, playing: false, phase: 'loading', endT: 0, time: 0, flipped: false, endShown: false };
const cam = { pos: V(0, 0, 0), look: V(0, 0, 0), yaw: 0, pitch: 0, zoom: 1, drag: false, idle: 99 };

// ======================= 時間變形（某些地方放慢） =======================
const slowCache = new Map();
function slowMap(mod, tr) {
  const key = mod.name + ':' + tr;
  if (slowCache.has(key)) return slowCache.get(key);
  const prof = mod.slow?.[tr];
  let fn = (t) => t;
  if (prof) {
    const N = 600, cum = [0];
    const w = (u) => { let v = 1; for (const [a, k] of prof) if (u >= a) v = k; return v; };
    for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + w((i - 0.5) / N));
    const tot = cum[N];
    fn = (t) => {
      const target = t * tot;
      let lo = 0, hi = N;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] < target) lo = m; else hi = m; }
      const f = (target - cum[lo]) / Math.max(1e-9, cum[hi] - cum[lo]);
      return clamp((lo + f) / N, 0, 1);
    };
  }
  slowCache.set(key, fn);
  return fn;
}

// ======================= 鏡頭 =======================
const lenCache = new WeakMap();
const clen = (c) => { if (!lenCache.has(c)) lenCache.set(c, c.getLength()); return lenCache.get(c); };
const _a = V(0, 0, 0), _b = V(0, 0, 0), UP = V(0, 1, 0);
function ptExt(c, u, out) {
  if (u >= 0 && u <= 1) return c.getPointAt(u, out);
  const e = u < 0 ? 0 : 1;
  c.getPointAt(e, out);
  const T = c.getTangentAt(e);
  return out.addScaledVector(T, (u - e) * clen(c));
}
function interp(arr, u) {
  if (u <= arr[0][0]) return arr[0][1];
  for (let i = 1; i < arr.length; i++) if (u <= arr[i][0]) return lerp(arr[i - 1][1], arr[i][1], (u - arr[i - 1][0]) / Math.max(1e-6, arr[i][0] - arr[i - 1][0]));
  return arr[arr.length - 1][1];
}
function camTarget(leg, mod, u, p) {
  const tr = mod.tracks[leg.tr];
  const cfg = { dist: 6, h: 2, side: 0, ...(mod.cams?.[leg.tr] || {}) };
  const pos = V(0, 0, 0), look = V(0, 0, 0);
  if (cfg.mode === 'orbit') {
    const yaw = lerp(cfg.yaw0, cfg.yaw1, u), r = lerp(cfg.r0, cfg.r1, u), h = lerp(cfg.h0, cfg.h1, u);
    pos.set(p.x + Math.cos(yaw) * r, p.y + h, p.z + Math.sin(yaw) * r);
    look.copy(p);
  } else {
    const k = cfg.zoom ? interp(cfg.zoom, u) : 1;
    const dist = cfg.dist * k, h = cfg.h * k;
    const ct = mod.tracks[leg.tr + 'Cam'] || tr;
    ptExt(ct, u - dist / clen(ct), pos);
    tr.getPointAt(Math.min(1, u + 0.008), _a); tr.getPointAt(Math.max(0, u - 0.008), _b);
    const T = _a.sub(_b); if (T.lengthSq() < 1e-12) T.set(0, 0, -1); T.normalize();
    const B = T.clone().cross(UP); if (B.lengthSq() < 1e-6) B.set(1, 0, 0); B.normalize();
    pos.addScaledVector(UP, h).addScaledVector(B, cfg.side * k);
    look.copy(p).addScaledVector(T, dist * 0.35);
  }
  for (const s of mod.shots?.[leg.tr] || []) {
    const w = s.dir === 'in' ? 1 - smooth(s.a, s.b, u) : smooth(s.a, s.b, u);
    pos.lerp(s.pos, w); look.lerp(s.look, w);
  }
  return { pos, look };
}
function applyFree(t) {
  const off = t.pos.clone().sub(t.look).multiplyScalar(cam.zoom);
  off.applyAxisAngle(UP, cam.yaw);
  const right = off.clone().cross(UP);
  if (right.lengthSq() > 1e-8) {
    right.normalize();
    const cur = Math.asin(clamp(off.y / off.length(), -1, 1));
    const p = clamp(cam.pitch, -1.35 - cur, 1.35 - cur);
    off.applyAxisAngle(right, -p);
  }
  t.pos.copy(t.look).add(off);
  return t;
}

// ======================= 路段切換 =======================
let mod, leg, tmap;
function enterLeg(i, opts = {}) {
  st.cur = clamp(i, 0, st.legs.length - 1);
  leg = st.legs[st.cur];
  mod = M[leg.sc];
  st.t = opts.t ?? 0;
  tmap = slowMap(mod, leg.tr);
  st.u = tmap(st.t);
  rp.scene = mod.scene;
  signal.attach(mod.scene, mod.sig, mod.lightK);
  camera.near = mod.near; camera.far = mod.far; camera.updateProjectionMatrix();
  bloom.strength = mod.bloom.s; bloom.radius = mod.bloom.r; bloom.threshold = mod.bloom.t;
  st.flipped = false;
  updateColor(true);
  cam.yaw = cam.pitch = 0; cam.zoom = 1;
  const p = mod.tracks[leg.tr].getPointAt(st.u);
  const t = camTarget(leg, mod, st.u, p);
  cam.pos.copy(t.pos); cam.look.copy(t.look);
  if (opts.flash !== false) flash();
  if (opts.toast !== false && leg.toast) toast(leg.toast);
  $('#place').textContent = leg.place;
  $('#who').textContent = leg.who;
  $('#scale').textContent = leg.scale;
  $('#legms').textContent = leg.frozen ? '這一段 ≈ 0.0000002 ms（1 個時脈）' : `這一段 ≈ ${fmtMs(leg.ms)} ms`;
  document.body.classList.toggle('dn', !!leg.dn);
  renderBar();
}
function updateColor(force) {
  const fl = mod.flip?.[leg.tr];
  const dn = leg.dn || (fl != null && st.u >= fl);
  if (fl != null && st.u >= fl && !st.flipped) {
    st.flipped = true;
    if (!force) toast(`第一個 token「天空」誕生 · T+${(leg.t0 + leg.ms).toFixed(1)} ms`, 3.2);
    document.body.classList.add('dn');
  }
  signal.setColor(dn ? DN_COL : UP_COL);
}
const fmtMs = (v) => (v >= 10 ? v.toFixed(1) : v >= 1 ? v.toFixed(2) : v.toFixed(3));

// ======================= HUD =======================
let toastTimer;
function toast(text, sec = 2.4) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), sec * 1000);
}
function flash() { const el = $('#flash'); el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); }

function renderBar() {
  const bar = $('#segs');
  if (bar.dataset.mode !== st.mode) {
    bar.dataset.mode = st.mode;
    bar.innerHTML = st.legs.map((l, i) => `<div class="seg${l.dn ? ' dn' : ''}" data-i="${i}" style="flex:${l.dur}" title="${l.name}"><span>${l.name}</span></div>`).join('');
  }
  bar.querySelectorAll('.seg').forEach((s, i) => { s.classList.toggle('on', i === st.cur); s.classList.toggle('done', i < st.cur); });
}
function hud() {
  const sim = leg.t0 + leg.ms * st.u;
  $('#sim').textContent = sim.toFixed(3);
  let extra = '';
  if (leg.km) extra = `已前進 ${Math.round(st.u * leg.km).toLocaleString()} / ${leg.km.toLocaleString()} km`;
  else if (leg.frozen) extra = '時間幾乎靜止：電晶體一秒開關幾十億次';
  else if (st.flipped) extra = '「天空」出發回家！';
  else if (st.phase === 'end') extra = `第一個字出現：T+${st.legs.total.toFixed(1)} ms`;
  $('#extra').textContent = extra;
  const g = (leg.g0 + leg.dur * st.t) / st.legs.gTotal;
  $('#head').style.left = `${g * 100}%`;
}
function showEnd() {
  const L = st.legs, max = Math.max(...L.map((l) => l.ms));
  const other = buildLegs(st.mode === 'wifi' ? 'wired' : 'wifi').total;
  $('#endTotal').textContent = L.total.toFixed(1);
  $('#endMode').textContent = st.mode === 'wifi' ? 'Wi‑Fi' : '有線';
  $('#endOther').textContent = `${st.mode === 'wifi' ? '有線' : 'Wi‑Fi'}：${other.toFixed(1)} ms`;
  $('#endRows').innerHTML = L.map((l) => `<div class="row${l.dn ? ' dn' : ''}"><span class="n">${l.name}</span><span class="b"><i style="width:${Math.max(0.6, (l.ms / max) * 100)}%"></i></span><span class="v">${l.frozen ? '≈0' : fmtMs(l.ms)}</span></div>`).join('');
  $('#switch').textContent = st.mode === 'wifi' ? '改用有線再飛一次' : '改用 Wi‑Fi 再飛一次';
  $('#end').hidden = false;
}

// ======================= 控制 =======================
function setPlaying(p) { st.playing = p; $('#play').textContent = p ? '❚❚' : '▶'; $('#play').setAttribute('aria-label', p ? '暫停' : '播放'); }
function setSpeed(s) { st.speed = s; document.querySelectorAll('.spd').forEach((b) => b.classList.toggle('on', +b.dataset.s === s)); }
function start() {
  if (st.phase !== 'start') return;
  $('#start').hidden = true;
  document.body.classList.add('running');
  st.phase = 'run';
  enterLeg(0, { flash: false, toast: false });
  setPlaying(true);
  toast('Enter！你變成一個訊號了', 2.2);
}
function restart(mode) {
  if (mode && mode !== st.mode) setMode(mode, true);
  $('#end').hidden = true;
  st.phase = 'run'; st.endT = 0; st.endShown = false; signal.fade = 1;
  document.body.classList.remove('dn');
  enterLeg(0, { toast: false });
  setPlaying(true);
}
function setMode(m, silent) {
  if (m === st.mode) return;
  const id = leg?.id, t = st.t;
  st.mode = m;
  st.legs = buildLegs(m);
  $('#segs').dataset.mode = '';
  document.querySelectorAll('.mode').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
  if (!silent && st.phase === 'run') { const i = st.legs.findIndex((l) => l.id === id); enterLeg(i, { t, toast: false }); toast(m === 'wifi' ? '改走 Wi‑Fi' : '改走網路線'); }
  else if (st.phase !== 'loading') renderBar();
}
function jumpLeg(d) {
  if (st.phase === 'start') return start();
  if (st.phase === 'end') { st.phase = 'run'; $('#end').hidden = true; signal.fade = 1; }
  enterLeg(st.cur + d);
}
function scrub(frac) {
  if (st.phase === 'start') { $('#start').hidden = true; document.body.classList.add('running'); }
  if (st.phase !== 'run') { st.phase = 'run'; $('#end').hidden = true; signal.fade = 1; }
  const g = clamp(frac, 0, 0.9999) * st.legs.gTotal;
  const i = st.legs.findIndex((l) => g >= l.g0 && g < l.g0 + l.dur);
  const t = (g - st.legs[i].g0) / st.legs[i].dur;
  if (i !== st.cur) enterLeg(i, { t, toast: false });
  else { st.t = t; st.u = tmap(t); }
}

$('#go').addEventListener('click', start);
$('#play').addEventListener('click', () => { if (st.phase === 'start') return start(); if (st.phase === 'end') return restart(); setPlaying(!st.playing); });
$('#prev').addEventListener('click', () => jumpLeg(-1));
$('#next').addEventListener('click', () => jumpLeg(1));
document.querySelectorAll('.spd').forEach((b) => b.addEventListener('click', () => setSpeed(+b.dataset.s)));
document.querySelectorAll('.mode').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.m)));
$('#replay').addEventListener('click', () => restart());
$('#switch').addEventListener('click', () => restart(st.mode === 'wifi' ? 'wired' : 'wifi'));
const segs = $('#segs');
let scrubbing = false;
const scrubEv = (e) => { const r = segs.getBoundingClientRect(); scrub((e.clientX - r.left) / r.width); };
segs.addEventListener('pointerdown', (e) => { scrubbing = true; segs.setPointerCapture(e.pointerId); scrubEv(e); });
segs.addEventListener('pointermove', (e) => { if (scrubbing) scrubEv(e); });
segs.addEventListener('pointerup', () => { scrubbing = false; });
addEventListener('keydown', (e) => {
  if (e.target.closest?.('input,textarea')) return;
  if (e.key === 'Enter') { if (st.phase === 'start') start(); else if (st.phase === 'end') restart(); e.preventDefault(); }
  else if (e.key === ' ') { e.preventDefault(); if (st.phase === 'run') setPlaying(!st.playing); else if (st.phase === 'start') start(); }
  else if (e.key === 'ArrowRight') jumpLeg(1);
  else if (e.key === 'ArrowLeft') jumpLeg(-1);
  else if ('1234'.includes(e.key) && e.key.length === 1) setSpeed([0.5, 1, 2, 4][+e.key - 1]);
});

// 自由環顧：拖曳旋轉、滾輪／雙指縮放；放開後慢慢回正
const ptrs = new Map();
let pinch0 = 0, zoom0 = 1;
canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); cam.drag = true; cam.idle = 0; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = cam.zoom; } });
canvas.addEventListener('pointermove', (e) => {
  if (!ptrs.has(e.pointerId)) return;
  const prev = ptrs.get(e.pointerId);
  ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); cam.zoom = clamp(zoom0 * pinch0 / Math.max(1, d), 0.35, 3); return; }
  cam.yaw -= (e.clientX - prev[0]) * 0.006;
  cam.pitch = clamp(cam.pitch + (e.clientY - prev[1]) * 0.005, -1.4, 1.4);
  cam.idle = 0;
});
const up = (e) => { ptrs.delete(e.pointerId); if (!ptrs.size) cam.drag = false; };
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', up);
canvas.addEventListener('wheel', (e) => { e.preventDefault(); cam.zoom = clamp(cam.zoom * Math.exp(e.deltaY * 0.001), 0.35, 3); cam.idle = 0; }, { passive: false });

// ======================= 主迴圈 =======================
let last = performance.now();
const sigPos = V(0, 0, 0);
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  st.time += dt;
  if (st.phase === 'run' && st.playing && !scrubbing) {
    st.t += (dt * st.speed) / leg.dur;
    if (st.t >= 1) {
      if (st.cur < st.legs.length - 1) enterLeg(st.cur + 1);
      else { st.t = 1; st.phase = 'end'; st.endT = 0; toast(`「天空」出現在你的螢幕上！T+${st.legs.total.toFixed(1)} ms`, 4); }
    }
    st.u = tmap(st.t);
  }
  if (st.phase === 'end') {
    st.endT += dt;
    signal.fade = 1 - smooth(0.4, 1.6, st.endT);
    if (st.endT > 8.5 && !st.endShown) { st.endShown = true; showEnd(); }
  } else if (st.phase === 'start') signal.fade = 0;
  else signal.fade = 1;

  mod.tracks[leg.tr].getPointAt(st.u, sigPos);
  signal.update(sigPos, st.time);
  updateColor(false);
  mod.update?.(st.time, dt, { legId: leg.id, track: leg.tr, u: st.u, phase: st.phase, endT: st.endT, sigPos, dn: !!leg.dn || st.flipped });

  // 鏡頭
  let t;
  if (st.phase === 'start') {
    const e = M.desk.establish;
    t = { pos: e.pos.clone().add(V(Math.sin(st.time * 0.25) * 6, Math.sin(st.time * 0.3) * 2, 0)), look: e.look.clone() };
  } else if (st.phase === 'end') {
    const k = smooth(2.2, 5.8, st.endT);
    t = { pos: M.desk.closePos.clone().lerp(M.desk.endView.pos, k), look: desk.PIXEL.clone().lerp(M.desk.endView.look, k) };
  } else t = camTarget(leg, mod, st.u, sigPos);
  if (!cam.drag) { cam.idle += dt; if (cam.idle > 1.8) { const k = 1 - Math.exp(-dt * 1.6); cam.yaw *= 1 - k; cam.pitch *= 1 - k; cam.zoom += (1 - cam.zoom) * k * 0.5; } }
  applyFree(t);
  const kp = 1 - Math.exp(-dt * (cam.drag ? 14 : 5)), kl = 1 - Math.exp(-dt * 8);
  cam.pos.lerp(t.pos, kp); cam.look.lerp(t.look, kl);
  camera.position.copy(cam.pos);
  camera.lookAt(cam.look);
  hud();
  composer.render(dt);
  requestAnimationFrame(frame);
}

// ======================= 載入 =======================
async function init() {
  try { await Promise.race([document.fonts.load('900 56px "Noto Sans TC"', '天空藍色'), new Promise((r) => setTimeout(r, 2500))]); } catch { /* 字型載入失敗就用系統字 */ }
  const names = Object.keys(BUILDERS);
  for (let i = 0; i < names.length; i++) {
    const n = names[i];
    $('#loadTxt').textContent = `建構場景：${n} (${i + 1}/${names.length})`;
    M[n] = BUILDERS[n].build();
    if (M[n].env) { M[n].scene.environment = envTex; M[n].scene.environmentIntensity = M[n].env; }
    signal.attach(M[n].scene, M[n].sig, M[n].lightK);
    renderer.compile(M[n].scene, camera);
    $('#loadBar').style.width = `${((i + 1) / names.length) * 100}%`;
    await new Promise((r) => requestAnimationFrame(r));
  }
  st.phase = 'start';
  enterLeg(0, { flash: false, toast: false });
  st.phase = 'start';
  const e = M.desk.establish; cam.pos.copy(e.pos); cam.look.copy(e.look);
  $('#load').hidden = true;
  $('#start').hidden = false;
  requestAnimationFrame((t) => { last = t; frame(t); });
}
init().catch((err) => { $('#loadTxt').textContent = '載入失敗：' + err.message; console.error(err); });

window.__s3 = {
  st, M, camera, renderer,
  get leg() { return leg; },
  start, restart, setSpeed, setMode, scrub,
  jump(i, t = 0) { if (st.phase !== 'run') { $('#start').hidden = true; $('#end').hidden = true; document.body.classList.add('running'); st.phase = 'run'; } enterLeg(i, { t, toast: false }); },
};
