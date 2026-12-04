// 光年之旅：主程式
import * as THREE from 'three';
import {
  AU, LY, PC, C, v3, vadd, vsub, vscale, vlen, vnorm, vdot, vcross, daysSinceJ2000,
  fmtDist, fmtDuration, fmtSpeed, fmtNum, fmtC,
} from './astro.js';
import { World } from './world.js';
import { Sky, Belts, smooth } from './sky.js';
import { Space3D } from './space3d.js';
import { Ship, standoff, throttleToSpeed } from './flight.js';
import { makeShip } from './models.js';
import { SpaceAudio } from './audio.js';
import { Landing } from './landing.js';
import { TOURS, TourRunner } from './tours.js';
import { makeProcTexture } from './textures.js';

const $ = (id) => document.getElementById(id);
const isTouch = matchMedia('(pointer: coarse)').matches;
if (isTouch) document.body.classList.add('touch');

// ---------- 偏好設定 ----------
const PREF_KEY = 'lightyear.prefs.v1';
const prefs = Object.assign({ quality: 'auto', safety: true, invert: false, sens: 10, belts: true, cons: false, orbits: true, labels: true, view: 'chase', sound: true },
  JSON.parse(localStorage.getItem(PREF_KEY) || '{}'));
const savePrefs = () => localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
let quality = prefs.quality;
if (quality === 'auto') {
  const small = Math.min(screen.width, screen.height) < 820;
  quality = isTouch && small ? 'low' : (navigator.hardwareConcurrency || 4) >= 8 ? 'high' : 'mid';
}

// ---------- 渲染器 ----------
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: quality !== 'low', logarithmicDepthBuffer: true, powerPreference: 'high-performance' });
const pxRatio = Math.min(devicePixelRatio || 1, quality === 'high' ? 2 : quality === 'mid' ? 1.5 : 1.25);
renderer.setPixelRatio(pxRatio);
renderer.setSize(innerWidth, innerHeight);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 1e-5, 1e16);
scene.add(camera);
const amb = new THREE.AmbientLight(0xffffff, 0.35);
const dirLight = new THREE.DirectionalLight(0xffffff, 2.4);
scene.add(amb, dirLight, dirLight.target);

let W = innerWidth, H = innerHeight;
addEventListener('resize', () => {
  W = innerWidth; H = innerHeight;
  renderer.setSize(W, H);
  camera.aspect = W / H;
  camera.updateProjectionMatrix();
});

// ---------- 狀態 ----------
let world, sky, belts, space, ship, shipMesh, tours;
const audio = new SpaceAudio();
const landing = new Landing(renderer);
let simMs = Date.now();
const RATES = [[0, '暫停'], [1, '即時'], [60, '1 分鐘/秒'], [3600, '1 小時/秒'], [86400, '1 天/秒'], [604800, '1 週/秒'], [2629800, '1 個月/秒'], [31557600, '1 年/秒']];
let rateIdx = 1;
let target = null;
let view = prefs.view;
let hudHidden = false;
const map = { on: false, focus: null, dist: 60 * AU, yaw: 0.6, pitch: 1.0 };
let face = null; // 對準目標的轉向動畫
const camState = { pos: v3(), q: new THREE.Quaternion() };
let lastInfos = [];
let started = false;

const app = {
  get world() { return world; }, get ship() { return ship; }, audio, landing, prefs,
  freezeTime: false,
  ui: null,
  setTimeRate: (r) => { const i = RATES.findIndex((x) => x[0] === r); if (i >= 0) rateIdx = i; },
  flyTo: (b, opts) => flyTo(b, opts),
  selectTarget: (b) => selectTarget(b),
  openLanding: (b) => openLanding(b),
  closeLanding: () => closeLanding(),
  lookBackAt: (b) => { ship.orbitView = null; ship.lookAt(b.pos); },
  setConstellations: (on) => setCons(on),
};

// ---------- 介面：提示、旁白 ----------
const ui = app.ui = {
  toast(text, sec = 4) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    $('toasts').appendChild(el);
    while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 900); }, sec * 1000);
  },
  narrate(o) {
    $('pNarr').hidden = !o;
    if (!o) return;
    $('nLabel').textContent = o.label;
    $('nTitle').textContent = o.title;
    $('nText').textContent = o.text;
    $('nExtra').textContent = '';
  },
  narrateExtra(t) { $('nExtra').textContent = t; },
};
let hintTimer = 0;
function hint(text, sec = 10) { $('hint').textContent = text; hintTimer = sec; }

// ---------- 載入 ----------
async function load() {
  const [nearby, meta, buf] = await Promise.all([
    fetch('data/nearby.json').then((r) => r.json()),
    fetch('data/stars.json').then((r) => r.json()),
    fetch('data/stars.bin').then((r) => r.arrayBuffer()),
  ]);
  $('loading').textContent = '建立宇宙中…';
  world = new World(nearby);
  world.update(daysSinceJ2000(simMs));
  sky = new Sky(scene, buf, meta, quality);
  sky.consOn = prefs.cons;
  belts = new Belts(scene, quality);
  space = new Space3D(scene, world, quality, 'tex/');
  sky.setMilkyWayTexture(space.tex('milkyway'));
  ship = new Ship(world);
  ship.safety = prefs.safety;
  shipMesh = makeShip();
  scene.add(shipMesh);
  tours = new TourRunner(app);
  buildTourMenu();
  placeAtISS();
  // 先預載主要的貼圖
  for (const id of ['earth', 'moon', 'sun']) { const b = world.byId[id]; if (!space.vis.get(b)) space.makeVisual(b); }
  $('loading').hidden = true;
  $('bStart').hidden = false;
  requestAnimationFrame(loop);
}

function placeAtISS() {
  const iss = world.byId.iss, earth = world.byId.earth;
  const up = vnorm(vsub(iss.pos, earth.pos));
  const side = vnorm(vcross(up, v3(0, 1, 0)));
  const back = vcross(side, up);
  ship.placeNear(iss, vadd(vadd(vscale(up, 0.05), vscale(side, 0.16)), vscale(back, 0.06)));
  ship.lookAt(iss.pos, up);
  ship.beginOrbitView(iss);
  selectTarget(iss);
}

$('bStart').addEventListener('click', () => {
  $('ovStart').hidden = true;
  $('hud').classList.remove('hidden');
  started = true;
  if (prefs.sound) { audio.start(); }
  syncButtons();
  ui.toast('你在國際太空站旁邊，離地面 420 公里', 5);
  hint(isTouch ? '拖曳畫面環繞觀看・點星球名稱，再按「飛往」' : '拖曳畫面環繞觀看・點擊畫面鎖定滑鼠來駕駛・W 加速・Tab 選目標・G 自動駕駛', 14);
});

// ---------- 目標 ----------
function selectTarget(b) {
  if (!b) return;
  target = b;
  $('tName').textContent = b.name;
  $('tEn').textContent = b.en || '';
  audio.blip(1200, 0.05, 0.04);
}

function flyTo(b, opts = {}) {
  if (!b) return;
  if (landing.active) closeLanding();
  if (map.on) toggleMap(false);
  face = null;
  selectTarget(b);
  ship.startAuto(b, opts);
  audio.chime();
}

function bodyKindName(b) {
  const parent = b.parentBody;
  switch (b.type) {
    case 'star': return b.system === 'sol' ? '恆星 · 我們的太陽' : `恆星 · ${b.sysRef.name}系統`;
    case 'planet': return '行星';
    case 'dwarf': return '矮行星';
    case 'moon': return `${parent ? parent.name : ''}的衛星`;
    case 'asteroid': return '小行星';
    case 'comet': return '彗星';
    case 'craft': return '人造天體';
    case 'exoplanet': return `系外行星 · ${b.sysRef.name}`;
    default: return '';
  }
}

function openInfo(b) {
  if (!b) return;
  if (document.pointerLockElement) document.exitPointerLock();
  $('iType').textContent = bodyKindName(b);
  $('iName').textContent = b.name;
  $('iEn').textContent = b.en || '';
  const badge = $('iBadge');
  if (b.type === 'exoplanet') {
    badge.hidden = false;
    badge.textContent = b.status === 'confirmed' ? '已確認的行星 · 外觀為藝術想像' : '候選行星（尚未確認）· 外觀為藝術想像';
  } else badge.hidden = true;
  const dl = $('iFacts');
  dl.innerHTML = '';
  const facts = { ...(b.facts || {}) };
  facts['離你'] = fmtDist(vlen(vsub(b.pos, ship.pos)));
  facts['光從這裡到地球'] = fmtDuration(vlen(vsub(b.pos, world.byId.earth.pos)) / C);
  for (const [k, v] of Object.entries(facts)) {
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = v;
    dl.append(dt, dd);
  }
  $('iText').textContent = b.info || '';
  $('iSys').textContent = (b.sysInfo || (b.sysRef && b.type === 'exoplanet' ? b.sysRef.info : '')) || '';
  $('iGo').onclick = () => { closeModals(); flyTo(b); };
  $('mInfo').hidden = false;
}

// ---------- 降落 ----------
function landConfigFor(b) {
  if (!b) return null;
  if (b.land) return b;
  return null;
}
function openLanding(b) {
  const lb = landConfigFor(b);
  if (!lb) return;
  if (document.pointerLockElement) document.exitPointerLock();
  if (map.on) toggleMap(false);
  landing.open(lb, world, (x) => space.textureFor(x));
  $('hud').classList.add('hidden');
  $('labels').hidden = true;
  $('cockpit').classList.remove('on');
  $('landUI').hidden = false;
  const base = lb.type === 'craft' ? lb.parentBody : lb;
  $('lLabel').textContent = `${lb.type === 'craft' ? lb.name : base.name + '表面'}`;
  $('lText').textContent = lb.land.note;
  let sub = `太陽的角直徑 ${landing.sunAngDeg.toFixed(3)}°（在地球上是 0.533°）`;
  if (landing.showName) sub += `・${landing.showName}的角直徑 ${landing.showAngDeg.toFixed(2)}°（月亮在地球上是 0.52°）`;
  $('lSub').textContent = sub + '・拖曳可以四處看';
  audio.chime();
}
function closeLanding() {
  landing.close();
  $('landUI').hidden = true;
  if (started) $('hud').classList.toggle('hidden', hudHidden);
  $('labels').hidden = hudHidden;
}
$('bLeave').onclick = () => { if (tours.tour && tours.tour.steps[tours.i] && tours.tour.steps[tours.i].land) tours.next(); else closeLanding(); };
$('bLand').onclick = () => openLanding(target);

// ---------- 地圖 ----------
function toggleMap(on = !map.on) {
  map.on = on;
  $('pMap').hidden = !on;
  $('bMap').classList.toggle('on', on);
  if (on) {
    if (document.pointerLockElement) document.exitPointerLock();
    if (!map.focus) mapPreset('sol');
    hint('地圖模式：拖曳旋轉、滾輪縮放、點名稱選擇目標，再按「飛往」', 8);
  }
  syncButtons();
}
function mapPreset(kind) {
  if (kind === 'sol') { map.focus = world.sun; map.dist = 70 * AU; map.pitch = 1.05; }
  else if (kind === 'stars') { map.focus = world.sun; map.dist = 40 * LY; map.pitch = 0.55; }
  else if (kind === 'target' && target) { map.focus = target; map.dist = Math.max(standoff(target) * 30, target.children && target.children.length ? 3e6 : standoff(target) * 30); }
  else if (kind === 'ship') { map.focus = { pos: ship.pos, R: 0.05, isShip: true }; map.dist = Math.max(vlen(ship.rel) * 3, 2e4); }
}
$('bMapSun').onclick = () => mapPreset('sol');
$('bMapStars').onclick = () => mapPreset('stars');
$('bMapFocus').onclick = () => mapPreset('target');
$('bMapShip').onclick = () => mapPreset('ship');

function mapCamera() {
  const f = map.focus.isShip ? ship.pos : map.focus.pos;
  const cp = Math.cos(map.pitch), sp = Math.sin(map.pitch);
  const off = v3(cp * Math.cos(map.yaw) * map.dist, sp * map.dist, cp * Math.sin(map.yaw) * map.dist);
  camState.pos = vadd(f, off);
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(off.x, off.y, off.z), new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0));
  camState.q.setFromRotationMatrix(m);
}

// ---------- 輸入 ----------
const input = { throttleDelta: 0, pitch: 0, yaw: 0, roll: 0, dPitch: 0, dYaw: 0, stop: false, setThrottle: null, orbitDX: 0, orbitDY: 0, zoom: 0 };
const keys = new Set();
addEventListener('keydown', (e) => {
  if (!started || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  const k = e.key.toLowerCase();
  if (k === 'tab') { e.preventDefault(); cycleTarget(); return; }
  if (keys.has(k)) return;
  keys.add(k);
  if (landing.active) { if (k === 'escape' || k === 'enter') closeLanding(); return; }
  switch (k) {
    case 'g': flyTo(target); break;
    case 'f': faceTarget(); break;
    case 'm': toggleMap(); break;
    case 'v': toggleView(); break;
    case 'c': setCons(!prefs.cons, true); break;
    case 'o': prefs.orbits = !prefs.orbits; savePrefs(); syncButtons(); break;
    case 'l': prefs.labels = !prefs.labels; savePrefs(); syncButtons(); break;
    case 'i': openInfo(target); break;
    case 'h': hudHidden = !hudHidden; $('hud').classList.toggle('hidden', hudHidden); $('labels').hidden = hudHidden; break;
    case 't': changeRate(e.shiftKey ? -1 : 1); break;
    case 'x': input.stop = true; ship.cancelAuto(); break;
    case '?': case '/': $('mHelp').hidden = false; break;
    case 'escape': closeModals(); if (map.on) toggleMap(false); break;
    default: break;
  }
});
addEventListener('keyup', (e) => { keys.delete(e.key.toLowerCase()); });
addEventListener('blur', () => keys.clear());

function readKeys() {
  input.throttleDelta = (keys.has('w') ? 0.13 : 0) - (keys.has('s') ? 0.2 : 0);
  if (keys.has('shift') && input.throttleDelta > 0) input.throttleDelta *= 2.5;
  input.roll = (keys.has('a') ? 1.4 : 0) - (keys.has('d') ? 1.4 : 0);
  input.pitch = (keys.has('arrowup') ? 0.9 : 0) - (keys.has('arrowdown') ? 0.9 : 0);
  input.yaw = (keys.has('arrowleft') ? 0.9 : 0) - (keys.has('arrowright') ? 0.9 : 0);
  if (ship.mode === 'auto' && (input.throttleDelta > 0 || input.stop)) ship.cancelAuto();
}

// 指標（滑鼠與觸控）
const pointers = new Map();
let dragMoved = 0, pinchDist = 0;
canvas.addEventListener('pointerdown', (e) => {
  if (!started) return;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  dragMoved = 0;
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchDist = Math.hypot(a.x - b.x, a.y - b.y); }
});
canvas.addEventListener('pointermove', (e) => {
  if (!started) return;
  if (document.pointerLockElement === canvas) {
    rotateBy(e.movementX, e.movementY, true);
    return;
  }
  const p = pointers.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY;
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinchDist > 0) zoomBy(-Math.log(d / pinchDist) * 2.2);
    pinchDist = d;
    return;
  }
  dragMoved += Math.abs(dx) + Math.abs(dy);
  rotateBy(dx, dy, false);
});
const endPointer = (e) => {
  pointers.delete(e.pointerId);
  pinchDist = 0;
  if (e.type === 'pointerup' && dragMoved < 6 && e.pointerType === 'mouse' && !map.on && !landing.active && !ship.orbitView && ship.mode !== 'script') {
    canvas.requestPointerLock && canvas.requestPointerLock();
  }
};
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('dblclick', () => { if (ship.orbitView && !isTouch) { ship.orbitView = null; canvas.requestPointerLock && canvas.requestPointerLock(); } });
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const d = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120) / 120;
  if (map.on || ship.orbitView) zoomBy(d * 0.25);
  else if (!landing.active && ship.mode !== 'script') {
    ship.cancelAuto();
    input.setThrottle = Math.max(0, Math.min(1, ship.throttle - d * 0.0625));
  }
}, { passive: false });
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement === canvas) hint('滑鼠轉向・W/S 油門・A/D 翻滾・Esc 放開滑鼠', 6);
});

function rotateBy(dx, dy, locked) {
  if (landing.active) { landing.look(dx * 0.004, dy * 0.004); return; }
  if (map.on) { map.yaw += dx * 0.005; map.pitch = Math.max(-1.5, Math.min(1.5, map.pitch + dy * 0.005)); return; }
  if (ship.mode === 'script') return;
  if (ship.orbitView) { input.orbitDX += dx * 0.005; input.orbitDY += dy * 0.005; return; }
  if (ship.mode === 'auto') return;
  const k = prefs.sens * (locked ? 0.00018 : 0.00035);
  input.dYaw -= dx * k;
  input.dPitch -= dy * k * (prefs.invert ? -1 : 1);
  face = null;
}
function zoomBy(z) {
  if (landing.active) return;
  if (map.on) { map.dist = Math.max(map.focus.R ? map.focus.R * 2.5 : 1e3, Math.min(3e15, map.dist * Math.exp(z))); return; }
  if (ship.orbitView) input.zoom += z;
}

function cycleTarget() {
  const cands = lastInfos.filter((i) => i.labeled && i.b !== target).map((i) => ({ b: i.b, d: Math.hypot(i.sx - W / 2, i.sy - H / 2) }));
  cands.sort((a, b) => a.d - b.d);
  if (cands.length) selectTarget(cands[0].b);
}

function faceTarget() {
  if (!target || ship.mode !== 'manual') return;
  ship.orbitView = null;
  const from = ship.q.clone();
  ship.lookAt(target.pos, ship.up());
  const to = ship.q.clone();
  ship.q.copy(from);
  face = { from, to, t: 0 };
}

function toggleView() {
  view = view === 'chase' ? 'cockpit' : 'chase';
  prefs.view = view; savePrefs();
  ui.toast(view === 'chase' ? '第三人稱視角' : '駕駛艙視角', 1.5);
  syncButtons();
}

function setCons(on, user) {
  if (user) { prefs.cons = on; savePrefs(); }
  sky.consOn = on;
  syncButtons();
}

function changeRate(dir) {
  rateIdx = Math.max(0, Math.min(RATES.length - 1, rateIdx + dir));
  ui.toast(`時間：${RATES[rateIdx][1]}`, 1.5);
}

// ---------- 按鈕 ----------
$('bInfo').onclick = () => openInfo(target);
$('bFace').onclick = () => faceTarget();
$('bGo').onclick = () => flyTo(target);
$('bFaster').onclick = () => { if (ship.auto) { ship.auto.mul = ship.auto.mul >= 4 ? 1 : ship.auto.mul * 2; $('bFaster').textContent = `⏩ 加速 ×${ship.auto.mul}`; } };
$('bSkip').onclick = () => ship.skipAuto();
$('bCancel').onclick = () => ship.cancelAuto();
$('bSlower').onclick = () => changeRate(-1);
$('bFaster2').onclick = () => changeRate(1);
$('bNow').onclick = () => { simMs = Date.now(); rateIdx = 1; ui.toast('回到現在', 1.5); };
$('bMap').onclick = () => toggleMap();
$('bTour').onclick = () => { if (document.pointerLockElement) document.exitPointerLock(); $('mTour').hidden = false; };
$('bView').onclick = () => toggleView();
$('bCons').onclick = () => setCons(!prefs.cons, true);
$('bOrbits').onclick = () => { prefs.orbits = !prefs.orbits; savePrefs(); syncButtons(); };
$('bLabels').onclick = () => { prefs.labels = !prefs.labels; savePrefs(); syncButtons(); };
$('bSnd').onclick = () => { prefs.sound = audio.toggle(); savePrefs(); syncButtons(); };
$('bSet').onclick = () => { if (document.pointerLockElement) document.exitPointerLock(); $('mSet').hidden = false; };
$('bHelp').onclick = () => { if (document.pointerLockElement) document.exitPointerLock(); $('mHelp').hidden = false; };
$('bFull').onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen || (() => {})).call(document.documentElement);
};
$('bNext').onclick = () => tours.next();
$('bEndTour').onclick = () => tours.stop();
$('bStop').onclick = () => { input.stop = true; ship.cancelAuto(); $('thrSlider').value = 0; };
const thr = $('thrSlider');
let thrDragging = false;
thr.addEventListener('pointerdown', () => { thrDragging = true; });
thr.addEventListener('pointerup', () => { thrDragging = false; });
thr.addEventListener('input', () => { ship.cancelAuto(); input.setThrottle = thr.value / 1000; });
document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = closeModals; });
document.querySelectorAll('.modal').forEach((m) => m.addEventListener('pointerdown', (e) => { if (e.target === m) closeModals(); }));
function closeModals() { document.querySelectorAll('.modal').forEach((m) => { m.hidden = true; }); }

// 設定
$('sQuality').value = prefs.quality;
$('sQuality').onchange = (e) => { prefs.quality = e.target.value; savePrefs(); ui.toast('畫質將在重新載入後套用', 3); };
$('sSafety').checked = prefs.safety;
$('sSafety').onchange = (e) => { prefs.safety = e.target.checked; ship.safety = prefs.safety; savePrefs(); };
$('sInvert').checked = prefs.invert;
$('sInvert').onchange = (e) => { prefs.invert = e.target.checked; savePrefs(); };
$('sSens').value = prefs.sens;
$('sSens').oninput = (e) => { prefs.sens = +e.target.value; savePrefs(); };
$('sBelts').checked = prefs.belts;
$('sBelts').onchange = (e) => { prefs.belts = e.target.checked; savePrefs(); };

function buildTourMenu() {
  const list = $('tourList');
  for (const t of TOURS) {
    const b = document.createElement('button');
    b.innerHTML = `<b></b><i></i><br><span></span>`;
    b.querySelector('b').textContent = t.name;
    b.querySelector('i').textContent = t.time;
    b.querySelector('span').textContent = t.desc;
    b.onclick = () => { closeModals(); if (map.on) toggleMap(false); tours.stop(); tours.start(t.id); };
    list.appendChild(b);
  }
}

function syncButtons() {
  $('bView').classList.toggle('on', view === 'cockpit');
  $('bCons').classList.toggle('on', !!(sky && sky.consOn));
  $('bOrbits').classList.toggle('on', prefs.orbits);
  $('bLabels').classList.toggle('on', prefs.labels);
  $('bSnd').classList.toggle('on', audio.on);
  $('bMap').classList.toggle('on', map.on);
}

// ---------- 標籤 ----------
const labelPool = [];
const labelsEl = $('labels');
function getLabel(i) {
  while (labelPool.length <= i) {
    const el = document.createElement('div');
    el.className = 'lb';
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const b = el._body;
      if (!b) return;
      if (target === b) openInfo(b); else selectTarget(b);
    });
    el.addEventListener('dblclick', (e) => { e.stopPropagation(); if (map.on && el._body) { map.focus = el._body; map.dist = Math.max(standoff(el._body) * 30, map.dist * 0.1); } });
    labelsEl.appendChild(el);
    labelPool.push({ el, text: '', cls: '', shown: false });
  }
  return labelPool[i];
}
const tgtBox = document.createElement('div'); tgtBox.className = 'tgt-box'; labelsEl.appendChild(tgtBox);
const tgtArrow = document.createElement('div'); tgtArrow.className = 'tgt-arrow'; labelsEl.appendChild(tgtArrow);
let starNameCache = [], starNameFrame = 0;

const PRIO = { star: 500, planet: 420, dwarf: 300, comet: 260, asteroid: 240, exoplanet: 230, moon: 200, craft: 180 };
function updateLabels(infos, camPos) {
  let n = 0;
  const boxes = [];
  const fits = (x, y, w, h) => {
    for (const b of boxes) if (x < b[0] + b[2] && x + w > b[0] && y < b[1] + b[3] && y + h > b[1]) return false;
    boxes.push([x, y, w, h]);
    return true;
  };
  const place = (text, cls, x, y, body, small) => {
    const L = getLabel(n++);
    const t = small ? `${text}\u0000${small}` : text;
    if (L.text !== t) {
      L.text = t;
      if (small) { L.el.textContent = text; const s = document.createElement('small'); s.textContent = small; L.el.appendChild(s); }
      else L.el.textContent = text;
    }
    if (L.cls !== cls) { L.cls = cls; L.el.className = 'lb ' + cls; }
    L.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    if (!L.shown) { L.el.style.display = ''; L.shown = true; }
    L.el._body = body;
  };
  for (const i of infos) i.labeled = false;
  // 目標標記
  const ti = target ? infos[target.index] : null;
  if (ti && ti.front && ti.sx > -20 && ti.sx < W + 20 && ti.sy > -20 && ti.sy < H + 20) {
    tgtBox.style.display = '';
    const s = Math.max(26, Math.min(ti.rpx * 2 + 12, 400));
    tgtBox.style.width = tgtBox.style.height = s + 'px';
    tgtBox.style.margin = `${-s / 2}px 0 0 ${-s / 2}px`;
    tgtBox.style.transform = `translate(${ti.sx}px, ${ti.sy}px)`;
    tgtArrow.style.display = 'none';
  } else if (ti) {
    tgtBox.style.display = 'none';
    // 畫面邊緣的箭頭
    let dx = ti.sx - W / 2, dy = ti.sy - H / 2;
    if (!ti.front) { dx = -dx; dy = -dy; }
    const a = Math.atan2(dy, dx);
    const r = Math.min(W, H) * 0.42;
    tgtArrow.style.display = '';
    tgtArrow.style.transform = `translate(${W / 2 + Math.cos(a) * r}px, ${H / 2 + Math.sin(a) * r}px) rotate(${a}rad)`;
  } else { tgtBox.style.display = 'none'; tgtArrow.style.display = 'none'; }

  if (prefs.labels || map.on) {
    const cands = [];
    for (const i of infos) {
      const b = i.b;
      if (!i.front || i.merged) continue;
      if (i.sx < -50 || i.sx > W + 50 || i.sy < -30 || i.sy > H + 30) continue;
      const vis = i.dotAlpha > 0.12 || i.rpx > 1.5;
      if (!vis && b !== target) continue;
      if (b.landmark && i.dist > 4e4 && b !== target) continue;
      if (b.type === 'craft' && !b.landmark && i.dist > 8 * AU && b.parent !== 'sun' && b !== target) continue;
      if (b.isStar && b.system !== 'sol' && b.compIndex > 0 && i.dotAlpha < 0.2 && b !== target) continue;
      let p = PRIO[b.type] || 100;
      if (b.isStar) p += Math.min(100, 1e3 / Math.max(i.dist / LY, 0.01));
      if (b === target) p = 10000;
      cands.push({ i, p });
    }
    cands.sort((a, b) => b.p - a.p);
    for (const { i } of cands) {
      if (n >= 60) break;
      const b = i.b;
      const big = i.rpx > 30;
      const text = b.name;
      const small = b === target ? fmtDist(Math.max(0, vlen(vsub(b.pos, ship.pos)) - (b.R > 100 ? b.R : 0))) : (b.isStar && b.system !== 'sol' && i.dist > 0.05 * LY ? `${(i.dist / LY).toFixed(1)} 光年` : '');
      const w = text.length * 13 + (small ? small.length * 7 + 10 : 0) + 16, h = 16;
      let x = big ? i.sx - w / 2 : i.sx + 4 + Math.min(i.rpx, 30);
      let y = big ? i.sy - Math.min(i.rpx, H * 0.4) - 22 : i.sy - 8;
      if (!fits(x, y, w, h) && b !== target) continue;
      const cls = (b.isStar ? 'star' : b.type === 'planet' ? 'planet' : b.type === 'exoplanet' ? 'exo' : b.type === 'craft' ? 'craft' : '') + (b === target ? ' tgt' : '');
      place(text, cls, x, y, b, small);
      i.labeled = true;
    }
    // 你的位置（地圖模式）
    if (map.on) {
      const rel = vsub(ship.pos, camPos);
      const v = new THREE.Vector3(rel.x, rel.y, rel.z).project(camera);
      if (new THREE.Vector3(rel.x, rel.y, rel.z).dot(new THREE.Vector3(...camFwd())) > 0) place('▲ 你在這裡', 'me', (v.x * 0.5 + 0.5) * W - 6, (-v.y * 0.5 + 0.5) * H - 8, null);
    }
    // 亮星名稱與星座名稱
    const camLy = vscale(camPos, 1 / LY);
    if (++starNameFrame % 20 === 1) {
      starNameCache = [];
      for (const [idx, zh, en] of sky.meta.names) {
        if (idx >= sky.starPos.length) continue;
        const p = sky.starPos[idx];
        const d = Math.hypot(p[0] - camLy.x, p[1] - camLy.y, p[2] - camLy.z);
        const m = sky.starAbs[idx] + 5 * Math.log10(d / 3.26156 / 10);
        if (m < (sky.consOn ? 2.2 : 1.2)) starNameCache.push({ idx, name: zh || en, m });
      }
      starNameCache.sort((a, b) => a.m - b.m);
      starNameCache = starNameCache.slice(0, 30);
    }
    const tmp = new THREE.Vector3();
    for (const s of starNameCache) {
      if (n >= 90) break;
      const p = sky.starPos[s.idx];
      tmp.set(p[0] - camLy.x, p[1] - camLy.y, p[2] - camLy.z).normalize();
      if (tmp.dot(new THREE.Vector3(...camFwd())) <= 0) continue;
      tmp.multiplyScalar(1e12).project(camera);
      if (tmp.z > 1 || tmp.z < -1) continue;
      const x = (tmp.x * 0.5 + 0.5) * W, y = (-tmp.y * 0.5 + 0.5) * H;
      if (x < 0 || x > W || y < 0 || y > H) continue;
      if (!fits(x + 6, y - 7, s.name.length * 11 + 8, 14)) continue;
      place(s.name, 'sname', x + 4, y - 7, null);
    }
    if (sky.consOn) {
      for (const c of sky.cons) {
        if (n >= 120) break;
        if (!c.center) c.center = sky.consCenter(c);
        const p = c.center;
        tmp.set(p[0] - camLy.x, p[1] - camLy.y, p[2] - camLy.z).normalize();
        if (tmp.dot(new THREE.Vector3(...camFwd())) <= 0.2) continue;
        tmp.multiplyScalar(1e12).project(camera);
        const x = (tmp.x * 0.5 + 0.5) * W, y = (-tmp.y * 0.5 + 0.5) * H;
        if (x < 0 || x > W || y < 0 || y > H) continue;
        const w = c.zh.length * 16;
        if (!fits(x - w / 2, y - 8, w, 16)) continue;
        place(c.zh, 'cons', x - w / 2, y - 8, null);
      }
    }
  }
  for (let k = n; k < labelPool.length; k++) if (labelPool[k].shown) { labelPool[k].el.style.display = 'none'; labelPool[k].shown = false; }
}
function camFwd() { const f = new THREE.Vector3(0, 0, -1).applyQuaternion(camState.q); return [f.x, f.y, f.z]; }

// ---------- HUD ----------
let hudFrame = 0;
function updateHUD() {
  if (++hudFrame % 3) return;
  const sp = ship.dispSpeed;
  $('spMain').textContent = sp < 1e-4 ? '靜止' : fmtSpeed(sp);
  let sub;
  if (sp < 1e-4) sub = ship.orbitView ? '停泊中：拖曳畫面可以環繞觀看' : '按住 W 加速';
  else if (sp < 0.5 * C) sub = `光速的 ${(sp / C * 100).toFixed(sp / C < 1e-3 ? 5 : sp / C < 0.01 ? 4 : 2)}%`;
  else sub = `每秒前進 ${fmtDist(sp)}`;
  $('spSub').textContent = sub;
  $('thrFill').style.width = `${(ship.mode === 'auto' ? Math.min(1, Math.log10(Math.max(sp, 1e-3)) / 16 + 0.19) : ship.throttle) * 100}%`;
  const st = $('spState');
  let stt = '手動駕駛', warn = false;
  if (ship.mode === 'auto') stt = '自動駕駛中';
  else if (ship.mode === 'script') stt = '導覽中';
  else if (ship.orbitView) stt = '停泊・環繞觀看';
  else if (ship.limited) { stt = '安全限速中：靠近星球自動減速'; warn = true; }
  if (sp > C && ship.mode !== 'script') stt += '・超光速（遊戲的妥協）';
  st.textContent = stt;
  st.classList.toggle('warn', warn);
  $('refName').textContent = ship.ref ? `相對於${ship.ref.name}` : '相對於銀河系';
  // 目標
  if (target) {
    const d = vlen(vsub(target.pos, ship.pos));
    const surf = Math.max(0, d - (target.R > 100 ? target.R : 0));
    $('tDist').textContent = fmtDist(surf);
    $('tLight').textContent = fmtDuration(d / C);
    let eta = '—';
    if (ship.mode === 'auto' && ship.auto) eta = fmtDuration(Math.max(0, (ship.auto.T - ship.auto.t) / ship.auto.mul + Math.max(0, ship.auto.turn)));
    else if (sp > 0 && ship.mode === 'manual') {
      const dir = vnorm(vsub(target.pos, ship.pos));
      const c = vdot(dir, ship.vel);
      if (c > 0.97) eta = fmtDuration(surf / sp);
      else eta = '沒有對準';
    }
    $('tEta').textContent = eta;
    const canLand = !!landConfigFor(target) && ship.ref === target && d < standoff(target) * 10 && ship.mode !== 'auto';
    $('bLand').hidden = !canLand;
  }
  // 自動駕駛面板
  const a = ship.auto;
  $('pAuto').hidden = !a;
  if (a) {
    $('aTarget').textContent = a.target.name;
    $('aFill').style.width = `${Math.min(100, a.t / a.T * 100)}%`;
    const r = vlen(ship.rel);
    $('aInfo').textContent = a.turn > 0 ? '轉向目標中…' : `還有 ${fmtDist(Math.max(0, r - a.rf))}・${fmtDuration(Math.max(0, (a.T - a.t) / a.mul))} 後抵達`;
    $('bFaster').textContent = `⏩ 加速 ×${a.mul}`;
  }
  // 時間
  const dt = new Date(simMs);
  const pad = (x) => String(x).padStart(2, '0');
  $('clock').textContent = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}`;
  $('rateName').textContent = app.freezeTime ? '（導覽中暫停）' : RATES[rateIdx][1];
  // 地圖
  if (map.on) {
    const wv = 2 * map.dist * Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
    $('mapScale').textContent = `畫面寬度 ≈ ${fmtDist(wv)}`;
  }
  if (!thrDragging) thr.value = Math.round(ship.throttle * 1000);
}

// ---------- 主迴圈 ----------
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) $('hint').textContent = ''; }

  if (landing.active) {
    landing.render(dt, W, H);
    if (tours) tours.update(dt);
    audio.update(0, false);
    return;
  }

  // 時間
  if (started && !app.freezeTime) simMs += dt * 1000 * RATES[rateIdx][0];
  world.update(daysSinceJ2000(simMs));

  // 飛船
  if (started) {
    readKeys();
    if (ship.mode !== 'script') ship.update(dt, input);
    input.stop = false;
    if (face) {
      face.t += dt / 0.8;
      const s = Math.min(1, face.t);
      ship.q.copy(face.from).slerp(face.to, s * s * (3 - 2 * s));
      if (s >= 1) face = null;
    }
    tours.update(dt);
    for (const ev of ship.events) {
      if (ev === 'arrive') {
        ui.toast(`抵達${target ? target.name : ''}`, 3);
        audio.chime();
        if (!tours.tour) hint(isTouch ? '拖曳環繞觀看・雙指縮放・點「資訊」看介紹' : '拖曳環繞觀看・滾輪縮放・按 I 看介紹・雙擊畫面回到駕駛', 8);
      } else ui.toast(ev, 4);
    }
  }

  // 攝影機
  if (map.on) mapCamera();
  else if (view === 'cockpit') {
    const off = new THREE.Vector3(0, 0.0018, -0.011).applyQuaternion(ship.q);
    camState.pos = vadd(ship.pos, v3(off.x, off.y, off.z));
    camState.q.copy(ship.q);
  } else {
    const k = 1 - Math.exp(-dt * 10);
    camState.q.slerp(ship.q, ship.mode === 'manual' && !ship.orbitView ? k : 1);
    const off = new THREE.Vector3(0, 0.017, 0.095).applyQuaternion(camState.q);
    camState.pos = vadd(ship.pos, v3(off.x, off.y, off.z));
  }
  camera.quaternion.copy(camState.q);
  camera.position.set(0, 0, 0);
  camera.updateMatrixWorld();
  const camPos = camState.pos;
  const fwd = camFwd();
  const pxPerRad = (H / 2) / Math.tan(camera.fov * Math.PI / 360);

  // 飛船模型
  const showShip = !map.on && view === 'chase';
  shipMesh.visible = showShip;
  if (showShip) {
    const r = vsub(ship.pos, camPos);
    shipMesh.position.set(r.x, r.y, r.z);
    shipMesh.quaternion.copy(ship.q);
    const lv = Math.max(0, Math.min(1, (Math.log10(Math.max(ship.dispSpeed, 1e-3)) + 3) / 16));
    const ud = shipMesh.userData;
    ud.plume.scale.set(0.6 + lv * 0.6, 0.3 + lv * 1.8, 0.6 + lv * 0.6);
    ud.plumeMat.opacity = ship.dispSpeed > 1e-3 ? 0.25 + lv * 0.45 : 0.08;
    const blink = (now / 1000) % 1.2 < 0.15;
    ud.lights.forEach((l) => { l.visible = blink; });
  }

  // 光源方向（照亮飛船與人造天體）
  const lightStar = ship.ref && ship.ref.system && ship.ref.system !== 'sol' ? world.systems.find((s) => s.id === ship.ref.system).stars[0] : world.sun;
  const L = vnorm(vsub(lightStar.pos, camPos));
  dirLight.position.set(L.x, L.y, L.z);

  // 相對論效應與超光速拉線
  const sp = ship.dispSpeed;
  const relFade = 1 - smooth(1, 2.5, sp / C);
  // 視覺上的 β 上限 0.9：再高的話，整片星空會擠成正前方的一團白光
  const beta = map.on || ship.mode === 'script' ? 0 : Math.min(sp / C, 0.9) * relFade;
  const warp = map.on || ship.mode === 'script' ? 0 : smooth(1.5, 40, sp / C);
  sky.update(vscale(camPos, 1 / LY), ship.vel, beta, pxRatio, sky.consOn ? 0.55 : 0);
  sky.updateStreaks(warp, ship.vel, dt, 0.6 + warp * 2.2);
  const sunRel = vsub(world.sun.pos, camPos);
  belts.update(world.d, sunRel, vlen(sunRel) / AU, pxRatio, prefs.belts);

  // 天體
  const infos = space.update({ pos: camPos, camera, pxPerRad, pxRatio, w: W, h: H, fwd: v3(...fwd) },
    { target, showOrbits: prefs.orbits || map.on, mapMode: map.on, dtReal: dt });
  lastInfos = infos;

  renderer.render(scene, camera);

  if (!hudHidden && started) {
    updateLabels(infos, camPos);
    updateHUD();
  }
  const lvA = Math.max(0, Math.min(1, (Math.log10(Math.max(sp, 1e-3)) + 3) / 16));
  audio.update(sp > 1e-3 ? lvA : 0, sp > C);
  $('cockpit').classList.toggle('on', view === 'cockpit' && !map.on && started);
}

// 給自動測試與除錯用
window.__ly = {
  app, flyTo, selectTarget, openLanding, closeLanding, toggleMap, mapPreset, openInfo,
  get ship() { return ship; }, get world() { return world; }, get tours() { return tours; }, get map() { return map; }, get space() { return space; }, scene, get infos() { return lastInfos; },
  setRate: (i) => { rateIdx = i; }, setView: (v) => { view = v; },
};

load().catch((e) => {
  console.error(e);
  $('loading').textContent = '載入失敗：' + e.message;
});
