// 從夸克到宇宙：主程式（相機、各尺度場景的交叉淡入、介面、自動旅行、朗讀）
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { POINT_MATS, makeLabel, clamp, smooth } from './util.js';
import { LEVEL_BUILDERS, TRANSITIONS } from './levels/index.js';

const S_MIN = -15.8, S_MAX = 27.4, BAND = 0.26, FOV = 50;
const $ = (id) => document.getElementById(id);

// ---------- 繪圖器 ----------
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
const DPR = Math.min(window.devicePixelRatio || 1, 1.75);
renderer.setPixelRatio(DPR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const pmrem = new THREE.PMREMGenerator(renderer);
const roomEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const cam = new THREE.PerspectiveCamera(FOV, innerWidth / innerHeight, 0.1, 1000);
// 手機直拿時說明卡在下面、橫拿時在左邊：把畫面焦點移到沒被擋住的地方
function applyViewOffset() {
  const W = innerWidth, H = innerHeight;
  if (W / H < 0.8) cam.setViewOffset(W, H, 0, H * 0.14, W, H);
  else if (H < 560 && W > H) cam.setViewOffset(W, H, -W * 0.14, 0, W, H);
  else cam.clearViewOffset();
}
applyViewOffset();
function makeRT() {
  return new THREE.WebGLRenderTarget(innerWidth * DPR, innerHeight * DPR, { type: THREE.HalfFloatType, samples: 4 });
}
let rtA = makeRT(), rtB = makeRT();

class MixPass extends Pass {
  constructor() {
    super();
    this.u = { tA: { value: null }, tB: { value: null }, w: { value: 0 }, eA: { value: 1 }, eB: { value: 1 } };
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: this.u, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `uniform sampler2D tA, tB; uniform float w, eA, eB; varying vec2 vUv;
        void main(){
          vec3 a = texture2D(tA, vUv).rgb * eA;
          vec3 b = w > 0.0 ? texture2D(tB, vUv).rgb * eB : a;
          gl_FragColor = vec4(min(mix(a, b, w), vec3(10.0)), 1.0);
        }`,
    }));
  }
  render(r, writeBuffer) { r.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.quad.render(r); }
}
const composer = new EffectComposer(renderer);
const mixPass = new MixPass();
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.6, 0.4, 0.85);
composer.addPass(mixPass);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- 狀態 ----------
const state = {
  s: -15.6, sTarget: -15.6,
  az: 0.6, el: 0.82, autoSpin: true, lastTouch: -99,
  tour: null, voice: true, started: false,
};
// 動畫速度：慢 / 中 / 快（記在瀏覽器裡）
const SPEEDS = [
  { name: '慢', icon: '🐢', fly: 2.4, flyMin: 3, flyMax: 18, hold: 8, zoom: 0.5, ease: 2.2 },
  { name: '中', icon: '🚶', fly: 1.5, flyMin: 2, flyMax: 12, hold: 6, zoom: 0.8, ease: 3.5 },
  { name: '快', icon: '🐇', fly: 0.9, flyMin: 1.2, flyMax: 9, hold: 4.5, zoom: 1.1, ease: 5 },
];
let speedIdx = 0;
try { const v = +localStorage.getItem('scaleSpeed'); if (v >= 0 && v < SPEEDS.length) speedIdx = v; } catch (e) {}
const SP = () => SPEEDS[speedIdx];
let levels = [];
const labelLayer = $('labels');

// ---------- 相機：依「畫面寬度 = 10^s 公尺」擺放 ----------
const tmpV = new THREE.Vector3();
function viewDist(s) {
  const aspect = innerWidth / innerHeight;
  return Math.pow(10, s) / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * Math.min(1, aspect));
}
function setupCamera(L, s) {
  const d = viewDist(s) / L.unit;
  const target = L.focus ? L.focus(s) : tmpV.set(0, 0, 0);
  const el = clamp(state.el, L.elMin ?? 0.08, L.elMax ?? 1.5);
  const az = state.az + (L.azOffset || 0);
  cam.position.set(
    target.x + d * Math.cos(el) * Math.sin(az),
    target.y + d * Math.sin(el),
    target.z + d * Math.cos(el) * Math.cos(az));
  cam.up.set(0, 1, 0);
  cam.lookAt(target);
  cam.near = d * (L.nearF ?? 0.01);
  cam.far = d * (L.farF ?? 200);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  return d;
}

// ---------- 交叉淡入權重 ----------
function activeLevels(s) {
  let i = 0;
  while (i < TRANSITIONS.length && s > TRANSITIONS[i]) i++;
  const out = [{ i, w: 1 }];
  if (i < TRANSITIONS.length && s > TRANSITIONS[i] - BAND) {
    const w = smooth(TRANSITIONS[i] - BAND, TRANSITIONS[i] + BAND, s);
    out[0].w = 1 - w; out.push({ i: i + 1, w });
  } else if (i > 0 && s < TRANSITIONS[i - 1] + BAND) {
    const w = smooth(TRANSITIONS[i - 1] - BAND, TRANSITIONS[i - 1] + BAND, s);
    out[0].w = w; out.unshift({ i: i - 1, w: 1 - w });
  }
  return out;
}

// ---------- 標籤 ----------
const projV = new THREE.Vector3();
function placeLabels(L, w, s) {
  for (const lb of L.labels) {
    const on = w > 0.02 && s >= lb.sMin && s <= lb.sMax;
    let op = 0;
    if (on) {
      if (lb.at.isObject3D) lb.at.getWorldPosition(projV); else projV.copy(lb.at);
      projV.project(cam);
      if (projV.z < 1 && Math.abs(projV.x) < 1.05 && Math.abs(projV.y) < 1.05) {
        const fade = Math.min(smooth(lb.sMin, lb.sMin + 0.25, s), 1 - smooth(lb.sMax - 0.25, lb.sMax, s));
        op = w * fade;
        const x = (projV.x * 0.5 + 0.5) * innerWidth, y = (-projV.y * 0.5 + 0.5) * innerHeight;
        lb.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }
    }
    if (op !== lb.op) { lb.el.style.opacity = op.toFixed(3); lb.el.style.visibility = op > 0.01 ? 'visible' : 'hidden'; lb.op = op; }
  }
}
function hideLabels(L) {
  for (const lb of L.labels) if (lb.op) { lb.el.style.opacity = 0; lb.el.style.visibility = 'hidden'; lb.op = 0; }
}

// ---------- 尺寸文字 ----------
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (n) => String(n).split('').map((c) => SUP[c]).join('');
function sig(x) {
  if (x >= 100) return Math.round(x).toLocaleString('zh-TW');
  if (x >= 10) return (Math.round(x * 10) / 10).toString();
  return (Math.round(x * 100) / 100).toString();
}
function cnBig(n, unit) {
  if (n >= 1e12) return sig(n / 1e12) + ' 兆' + unit;
  if (n >= 1e8) return sig(n / 1e8) + ' 億' + unit;
  if (n >= 1e4) return sig(n / 1e4) + ' 萬' + unit;
  return sig(n) + ' ' + unit;
}
const LY = 9.4607e15;
export function fmtLen(m) {
  if (m < 1e-12) return sig(m / 1e-15) + ' 飛米';
  if (m < 1e-9) return sig(m / 1e-12) + ' 皮米';
  if (m < 1e-6) return sig(m / 1e-9) + ' 奈米';
  if (m < 1e-3) return sig(m / 1e-6) + ' 微米';
  if (m < 1e-2) return sig(m / 1e-3) + ' 毫米';
  if (m < 1) return sig(m / 1e-2) + ' 公分';
  if (m < 1e3) return sig(m) + ' 公尺';
  if (m < 0.05 * LY) return cnBig(m / 1e3, '公里');
  return cnBig(m / LY, '光年');
}
function zerosText(s) {
  const n = Math.round(s);
  if (n === 0) return '1 公尺';
  if (n < 0) return `0.${'0'.repeat(-n - 1)}1 公尺（小數點後第 ${-n} 位）`;
  const str = '1' + '0'.repeat(n);
  return str.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ` 公尺（1 後面 ${n} 個 0）`;
}

// ---------- 介面 ----------
let curLevel = -1, speakTimer = 0;
function showInfo(i) {
  const L = levels[i];
  $('infIcon').textContent = L.icon;
  $('infTitle').textContent = L.name;
  $('infSize').textContent = L.sizeText;
  $('infBody').textContent = L.body;
  $('infFact').textContent = L.fact;
  $('infLink').hidden = i > 1; // 夸克、質子：接到對撞機導覽
  $('info').classList.remove('pop'); void $('info').offsetWidth; $('info').classList.add('pop');
  document.querySelectorAll('#ruler button').forEach((b, j) => b.classList.toggle('on', j === i));
  const on = document.querySelector('#ruler button.on');
  if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
}
function speak(i) {
  if (!state.voice || !window.speechSynthesis) return;
  const L = levels[i];
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(`${L.name}。${L.body}${L.fact}`);
  u.lang = 'zh-TW'; u.rate = 0.95; u.pitch = 1.05;
  const v = speechSynthesis.getVoices().find((x) => /zh[-_]TW/i.test(x.lang)) || speechSynthesis.getVoices().find((x) => /^zh/i.test(x.lang));
  if (v) u.voice = v;
  state.speaking = true;
  u.onend = u.onerror = () => { state.speaking = false; };
  speechSynthesis.speak(u);
}
function buildRuler() {
  const r = $('ruler');
  const tip = document.createElement('p');
  tip.className = 'r-tip'; tip.textContent = '點一下直接跳';
  r.appendChild(tip);
  levels.forEach((L, i) => {
    const b = document.createElement('button');
    b.innerHTML = `<i>${L.icon}</i><span>${L.short}</span>`;
    b.title = L.name;
    b.onclick = () => jumpTo(L.k);
    r.appendChild(b);
  });
}

// ---------- 飛行與自動旅行 ----------
function flyTo(k, hold) {
  const from = state.s;
  const dur = clamp(Math.abs(k - from) * SP().fly, SP().flyMin, SP().flyMax);
  state.tour = { phase: 'move', from, to: k, t: 0, dur, hold, auto: hold };
  state.sTarget = from;
  setTourBtn();
}
// 右側尺規：直接快速跳到那一站（約 1 秒，不受慢／中／快影響）
function jumpTo(k) {
  if (window.speechSynthesis) speechSynthesis.cancel();
  const from = state.s;
  if (Math.abs(k - from) < 0.02) return;
  const dur = clamp(Math.abs(k - from) * 0.06, 0.45, 1.2);
  state.tour = { phase: 'move', from, to: k, t: 0, dur, hold: false, auto: false };
  state.sTarget = from;
  setTourBtn();
}
function nextStop() {
  const idx = levels.findIndex((L) => L.k > state.s + 0.05);
  if (idx < 0) { state.tour = null; setTourBtn(); return; }
  flyTo(levels[idx].k, true);
}
function stopTour() { if (state.tour) { state.tour = null; setTourBtn(); } }
function setTourBtn() {
  const auto = state.tour && state.tour.auto;
  $('bTour').innerHTML = auto ? '⏸ 暫停旅行' : '▶ 自動旅行';
  $('bTour').classList.toggle('on', !!auto);
}
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function tickTour(dt) {
  const T = state.tour;
  if (!T) return;
  if (T.phase === 'move') {
    T.t += dt / T.dur;
    state.s = state.sTarget = T.from + (T.to - T.from) * easeIO(Math.min(1, T.t));
    if (T.t >= 1) {
      if (!T.hold) { state.tour = null; setTourBtn(); return; }
      T.phase = 'hold'; T.t = 0; T.holdMin = SP().hold;
      const i = activeLevels(state.s).reduce((a, b) => (b.w > a.w ? b : a)).i;
      if (state.voice) { clearTimeout(speakTimer); speak(i); }
    }
  } else {
    T.t += dt;
    if (T.t > T.holdMin && !(state.voice && state.speaking) && T.t > 2) nextStop();
    if (T.t > 40 + SP().hold) nextStop();
  }
}

// ---------- 操作 ----------
function touch() { state.lastTouch = performance.now() / 1000; }
const pointers = new Map();
let pinch0 = 0;
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); }
  touch();
});
canvas.addEventListener('pointermove', (e) => {
  const p = pointers.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY;
  if (pointers.size === 1) {
    state.az -= dx * 0.006;
    state.el = clamp(state.el + dy * 0.005, 0.1, 1.5);
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinch0 > 0 && d > 0) { stopTour(); state.sTarget = clamp(state.sTarget - Math.log10(d / pinch0) * 1.6, S_MIN, S_MAX); }
    pinch0 = d;
  }
  touch();
});
const up = (e) => { pointers.delete(e.pointerId); pinch0 = 0; };
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', up);
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  stopTour();
  const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
  state.sTarget = clamp(state.sTarget + clamp(dy, -200, 200) * 0.0022, S_MIN, S_MAX);
  touch();
}, { passive: false });
let holdDir = 0;
function holdBtn(el, dir) {
  const on = (e) => { e.preventDefault(); stopTour(); holdDir = dir; };
  const off = () => { holdDir = 0; };
  el.addEventListener('pointerdown', on);
  el.addEventListener('pointerup', off);
  el.addEventListener('pointerleave', off);
  el.addEventListener('pointercancel', off);
}
holdBtn($('bOut'), 1);
holdBtn($('bIn'), -1);
addEventListener('keydown', (e) => {
  if (e.key === '+' || e.key === '=' || e.key === 'ArrowUp') { stopTour(); state.sTarget = clamp(state.sTarget - 0.25, S_MIN, S_MAX); }
  if (e.key === '-' || e.key === 'ArrowDown') { stopTour(); state.sTarget = clamp(state.sTarget + 0.25, S_MIN, S_MAX); }
  if (e.key === ' ') { e.preventDefault(); $('bTour').click(); }
});
$('bTour').onclick = () => {
  if (state.tour && state.tour.auto) { stopTour(); if (window.speechSynthesis) speechSynthesis.cancel(); return; }
  if (state.s > S_MAX - 0.6) { state.s = state.sTarget = levels[0].k; }
  nextStop();
};
$('bHome').onclick = () => flyTo(levels[0].k, false);
$('bEnd').onclick = () => flyTo(levels[levels.length - 1].k, false);
$('bVoice').onclick = () => {
  state.voice = !state.voice;
  $('bVoice').textContent = state.voice ? '🔊' : '🔇';
  if (!state.voice && window.speechSynthesis) speechSynthesis.cancel();
};
function setSpeedBtn() {
  const b = $('bSpeed');
  b.innerHTML = `<i>${SP().icon}</i>${SP().name}`;
  b.title = `動畫速度：${SP().name}（點一下切換）`;
}
setSpeedBtn();
$('bSpeed').onclick = () => {
  speedIdx = (speedIdx + 1) % SPEEDS.length;
  try { localStorage.setItem('scaleSpeed', speedIdx); } catch (e) {}
  setSpeedBtn();
  // 正在飛的話，依新速度重新計算剩下的路程
  const T = state.tour;
  if (T && T.phase === 'move') { const hold = T.hold; flyTo(T.to, hold); }
};
$('bInfo').onclick = () => $('info').classList.toggle('mini');
$('bFull').onclick = () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  else document.exitFullscreen?.();
};

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
  rtA.setSize(innerWidth * DPR, innerHeight * DPR);
  rtB.setSize(innerWidth * DPR, innerHeight * DPR);
  cam.aspect = innerWidth / innerHeight;
  applyViewOffset();
  cam.updateProjectionMatrix();
});

// ---------- 主迴圈 ----------
const clock = new THREE.Clock();
let time = 0;
function renderLevel(L, rt, s, dt) {
  const d = setupCamera(L, s);
  const pxPerUnit = (innerHeight / 2) / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  for (const m of L.pointMats || []) { m.uniforms.uPx.value = pxPerUnit; m.uniforms.uDpr.value = DPR; m.uniforms.uTime.value = time; }
  if (L.update) L.update({ dt, time, s, d, cam, pxPerUnit });
  renderer.setRenderTarget(rt);
  renderer.clear();
  renderer.render(L.scene, cam);
}
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.1);
  time += dt;
  if (holdDir) state.sTarget = clamp(state.sTarget + holdDir * dt * SP().zoom, S_MIN, S_MAX);
  tickTour(dt);
  if (!state.tour) state.s += (state.sTarget - state.s) * (1 - Math.exp(-dt * SP().ease));
  const now = performance.now() / 1000;
  if (now - state.lastTouch > 5) state.az += dt * 0.045;

  const act = activeLevels(state.s);
  const A = act[0], B = act[1];
  renderLevel(levels[A.i], rtA, state.s, dt);
  if (B) renderLevel(levels[B.i], rtB, state.s, dt);
  mixPass.u.tA.value = rtA.texture;
  mixPass.u.tB.value = rtB.texture;
  mixPass.u.w.value = B ? B.w : 0;
  mixPass.u.eA.value = levels[A.i].exposure ?? 1;
  mixPass.u.eB.value = B ? (levels[B.i].exposure ?? 1) : 1;
  const bl = (L) => L.bloom || [0.55, 0.45, 0.85];
  const ba = bl(levels[A.i]), bb = B ? bl(levels[B.i]) : ba, wb = B ? B.w : 0;
  bloom.strength = ba[0] + (bb[0] - ba[0]) * wb;
  bloom.radius = ba[1] + (bb[1] - ba[1]) * wb;
  bloom.threshold = ba[2] + (bb[2] - ba[2]) * wb;
  composer.render(dt);

  // 標籤（每個場景用自己的相機投影）
  levels.forEach((L, i) => {
    const a = act.find((x) => x.i === i);
    if (a) { setupCamera(L, state.s); placeLabels(L, a.w, state.s); } else hideLabels(L);
  });

  // 介面文字
  const dom = act.reduce((a, b) => (b.w > a.w ? b : a)).i;
  if (dom !== curLevel) {
    curLevel = dom;
    showInfo(dom);
    if (state.started && !state.tour) { clearTimeout(speakTimer); speakTimer = setTimeout(() => { if (curLevel === dom && !state.tour) speak(dom); }, 900); }
  }
  const w = Math.pow(10, state.s);
  $('scaleNow').textContent = fmtLen(w);
  $('scaleExp').innerHTML = `10${sup(Math.round(state.s))} 公尺`;
  $('scaleZeros').textContent = zerosText(state.s);
  const pos = (state.s - S_MIN) / (S_MAX - S_MIN);
  $('meterFill').style.width = (pos * 100).toFixed(2) + '%';
}

// ---------- 啟動 ----------
async function init() {
  const ctx = { renderer, roomEnv, pmrem, loader: new THREE.TextureLoader() };
  const bar = $('loadFill'), txt = $('loadTxt');
  for (let i = 0; i < LEVEL_BUILDERS.length; i++) {
    txt.textContent = `建造宇宙中… ${LEVEL_BUILDERS[i].label}`;
    bar.style.width = ((i / LEVEL_BUILDERS.length) * 100).toFixed(0) + '%';
    await new Promise((r) => requestAnimationFrame(r));
    const before = POINT_MATS.length;
    const L = await LEVEL_BUILDERS[i].build(ctx);
    L.pointMats = POINT_MATS.slice(before);
    L.labels = (L.labels || []).map((lb) => {
      const el = makeLabel(lb.text, lb.cls || '');
      el.style.visibility = 'hidden'; el.style.opacity = 0;
      labelLayer.appendChild(el);
      return { ...lb, el, op: 0, sMin: lb.sMin ?? -99, sMax: lb.sMax ?? 99 };
    });
    levels.push(L);
  }
  // 預先編譯所有著色器，避免旅行時卡頓
  txt.textContent = '點亮星星中…';
  for (let i = 0; i < levels.length; i++) {
    renderLevel(levels[i], rtA, levels[i].k, 0);
    if (i % 3 === 2) await new Promise((r) => requestAnimationFrame(r));
  }
  bar.style.width = '100%';
  buildRuler();
  txt.textContent = '準備好了！';
  $('bStart').hidden = false;
  frame();
}
$('bStart').onclick = () => {
  $('ovStart').classList.add('gone');
  state.started = true;
  if (window.speechSynthesis && state.voice) {
    // 在使用者按下按鈕的當下先說一句話，行動裝置才會允許之後的朗讀
    const u = new SpeechSynthesisUtterance('準備出發囉！');
    u.lang = 'zh-TW';
    speechSynthesis.speak(u);
  }
  setTimeout(() => nextStop(), 800);
};
window.__scale = { state, levels, set(v) { state.tour = null; setTourBtn(); state.s = state.sTarget = v; }, ready: false };
init().then(() => { window.__scale.ready = true; }).catch((e) => {
  console.error(e);
  $('loadTxt').textContent = '載入失敗：' + e.message;
});
