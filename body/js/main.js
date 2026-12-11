// 人體運作圖書館：場景、章節切換、互動、步驟導覽
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CHAPTERS, GROUPS, SOON } from './chapters/index.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.localClippingEnabled = true;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;

const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 300);
scene.add(camera);
scene.add(new THREE.HemisphereLight(0xe4ecff, 0x2b1c18, 0.75));
const key = new THREE.DirectionalLight(0xfff2e6, 1.7); key.position.set(4, 5, 3); camera.add(key);
const keyT = new THREE.Object3D(); keyT.position.set(0, 0, -10); camera.add(keyT); key.target = keyT;
const rim = new THREE.DirectionalLight(0x9cc4ff, 0.7); rim.position.set(-6, 3, -8); scene.add(rim);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.minDistance = 0.6; controls.maxDistance = 80;
controls.addEventListener('start', () => { controls.autoRotate = false; fly = null; });

// ---------- 狀態 ----------
const SPEEDS = [['慢速', 0.35], ['中速', 1], ['快速', 2]];
const S = { meta: null, inst: null, root: null, t: 0, step: 0, stepT: 0, speedI: 1, paused: false, auto: false, autoT: 0, labels: true, token: 0 };
let parts = [], hover = null, selected = null, focus = new Set(), fly = null;

// ---------- 部位註冊 ----------
const tmpBox = new THREE.Box3();
const OWN = new WeakMap(), BASE = new WeakMap(), PART = new WeakMap();
function part(obj, name, desc = '', o = {}) {
  const p = { obj, name, desc, go: o.go || null, label: o.label !== false, anchor: o.at ? new THREE.Vector3(...o.at) : null, mats: [], el: null };
  PART.set(obj, p);
  obj.traverse((m) => {
    if (!m.material) return;
    const list = Array.isArray(m.material) ? m.material : [m.material];
    list.forEach((mat, k) => {
      let mm = mat;
      if (OWN.has(mat) && OWN.get(mat) !== p) {
        mm = mat.clone(); mm.onBeforeCompile = mat.onBeforeCompile; mm.customProgramCacheKey = mat.customProgramCacheKey;
        if (Array.isArray(m.material)) m.material[k] = mm; else m.material = mm;
      }
      OWN.set(mm, p);
      if (mm.emissive && !BASE.has(mm)) BASE.set(mm, mm.emissive.clone());
      if (!p.mats.includes(mm)) p.mats.push(mm);
    });
  });
  if (p.label) {
    const el = document.createElement('div'); el.className = 'lbl'; el.innerHTML = '<span></span>';
    el.firstChild.textContent = name; $('#labels').appendChild(el); p.el = el;
  }
  parts.push(p); return obj;
}
const HL = { hover: new THREE.Color(0x3a7a90), focus: new THREE.Color(0xffc861), sel: new THREE.Color(0x5fd4c4) };
function applyHighlights(time) {
  const k = 0.22 + 0.12 * Math.sin(time * 4);
  for (const p of parts) {
    const lv = p === selected ? 'sel' : focus.has(p.name) ? 'focus' : p === hover ? 'hover' : null;
    const amt = lv === 'hover' ? 0.35 : lv ? k : 0;
    for (const m of p.mats) {
      if (m.uniforms && m.uniforms.uHi) { m.uniforms.uHi.value = lv ? 0.8 : 0; continue; }
      if (!m.emissive) continue;
      if (lv) m.emissive.copy(HL[lv]).multiplyScalar(amt).add(BASE.get(m));
      else m.emissive.copy(BASE.get(m));
    }
    if (p.el) p.el.classList.toggle('on', lv === 'focus' || lv === 'sel');
  }
}

// ---------- 標籤 ----------
const _v = new THREE.Vector3();
function updateLabels() {
  const w = innerWidth, h = innerHeight;
  for (const p of parts) {
    if (!p.el) continue;
    const show = (S.labels || focus.has(p.name) || p === selected) && isVisible(p.obj);
    if (!show) { p.el.style.opacity = 0; continue; }
    if (!p.anchor) {
      tmpBox.setFromObject(p.obj, true);
      if (tmpBox.isEmpty()) { p.el.style.opacity = 0; continue; }
      p.anchor = p.obj.worldToLocal(tmpBox.getCenter(new THREE.Vector3()));
    }
    _v.copy(p.anchor); p.obj.localToWorld(_v); _v.project(camera);
    if (_v.z > 1 || Math.abs(_v.x) > 1.1 || Math.abs(_v.y) > 1.1) { p.el.style.opacity = 0; continue; }
    p.el.style.opacity = 1;
    p.el.style.transform = `translate(${(_v.x * 0.5 + 0.5) * w}px, ${(-_v.y * 0.5 + 0.5) * h}px)`;
  }
}
function isVisible(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }

// ---------- 點選 ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(ev) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(parts.map((p) => p.obj), true);
  for (const h of hits) {
    if (!isVisible(h.object)) continue;
    const m = h.object.material; if (m && (m.opacity === 0 || m.visible === false)) continue;
    let o = h.object; while (o && !PART.has(o)) o = o.parent;
    if (o) return PART.get(o);
  }
  return null;
}
let down = null;
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  const p = pick(e); hover = p; canvas.style.cursor = p ? 'pointer' : 'grab';
  const tip = $('#tip');
  if (p) { tip.textContent = p.go ? `${p.name} · 點擊查看` : p.name; tip.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 12}px)`; tip.classList.add('show'); }
  else tip.classList.remove('show');
});
canvas.addEventListener('pointerleave', () => { hover = null; $('#tip').classList.remove('show'); });
canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
  const p = pick(e);
  if (p) showInfo(p); else hideInfo();
});
function showInfo(p) {
  selected = p; $('#info').hidden = false; $('#infoName').textContent = p.name; $('#infoDesc').textContent = p.desc || '';
  const go = $('#infoGo');
  if (p.go) { const c = CHAPTERS.find((x) => x.id === p.go); go.hidden = false; go.textContent = `進入「${c ? c.title : p.go}」→`; go.onclick = () => { location.hash = p.go; }; }
  else go.hidden = true;
}
function hideInfo() { selected = null; $('#info').hidden = true; }
$('#bInfoX').onclick = hideInfo;

// ---------- 相機 ----------
function flyTo(cam, dur = 1.4) {
  if (!cam) return;
  fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...cam.pos), t1: new THREE.Vector3(...cam.target), k: 0, dur };
}
function setCam(cam) { camera.position.set(...cam.pos); controls.target.set(...cam.target); controls.update(); }

// ---------- 步驟 ----------
function steps() { return (S.inst && S.inst.steps) || []; }
function setStep(i, moveCam = true) {
  const st = steps(); if (!st.length) return;
  i = Math.max(0, Math.min(st.length - 1, i)); S.step = i; S.stepT = 0; S.autoT = 0;
  const s = st[i]; focus = new Set(s.focus || []);
  $('#stNo').textContent = `第 ${i + 1} / ${st.length} 步`; $('#stTitle').textContent = s.title; $('#stText').textContent = s.text;
  $('#bPrev').disabled = i === 0; $('#bNext').disabled = i === st.length - 1;
  [...$('#stDots').children].forEach((b, k) => b.classList.toggle('on', k === i));
  if (moveCam && s.cam) flyTo(s.cam);
  if (S.inst.onStep) S.inst.onStep(i, s);
}
function buildDots() {
  const d = $('#stDots'); d.innerHTML = '';
  steps().forEach((s, k) => { const b = document.createElement('button'); b.title = s.title; b.setAttribute('aria-label', `第 ${k + 1} 步：${s.title}`); b.onclick = () => setStep(k); d.appendChild(b); });
}
$('#bPrev').onclick = () => setStep(S.step - 1);
$('#bNext').onclick = () => setStep(S.step + 1);
$('#bAuto').onclick = () => { S.auto = !S.auto; S.autoT = 0; $('#bAuto').setAttribute('aria-pressed', S.auto); $('#bAuto').textContent = S.auto ? '❚❚ 自動' : '▶ 自動'; };
$('#bFold').onclick = () => $('#steps').classList.toggle('min');

// ---------- 工具列 ----------
$('#bSpeed').onclick = () => { S.speedI = (S.speedI + 1) % SPEEDS.length; $('#bSpeed').textContent = SPEEDS[S.speedI][0]; };
$('#bPause').onclick = () => { S.paused = !S.paused; $('#bPause').textContent = S.paused ? '▶' : '⏸'; $('#bPause').setAttribute('aria-label', S.paused ? '播放' : '暫停'); };
$('#bLabels').onclick = () => { S.labels = !S.labels; $('#bLabels').setAttribute('aria-pressed', S.labels); };
$('#bReset').onclick = () => { const s = steps()[S.step]; flyTo((s && s.cam) || S.meta.cam); };

// ---------- 目錄 ----------
function buildMenu() {
  const L = $('#menuList'); L.innerHTML = '';
  for (const g of GROUPS) {
    const h = document.createElement('p'); h.className = 'mgrp'; h.textContent = g.name; L.appendChild(h);
    for (const c of CHAPTERS.filter((x) => x.group === g.id)) {
      const b = document.createElement('button'); b.className = 'mitem'; b.dataset.id = c.id;
      b.innerHTML = `<i>${c.icon}</i><span><b></b><small></small></span>`;
      b.querySelector('b').textContent = c.title; b.querySelector('small').textContent = c.blurb;
      b.onclick = () => { closeMenu(); location.hash = c.id; };
      L.appendChild(b);
    }
  }
  const h = document.createElement('p'); h.className = 'mgrp'; h.textContent = '即將加入'; L.appendChild(h);
  const s = document.createElement('div'); s.className = 'soonlist'; s.textContent = SOON.join('、'); L.appendChild(s);
}
function openMenu() { $('#menu').hidden = false; document.querySelectorAll('.mitem').forEach((b) => b.classList.toggle('on', b.dataset.id === S.meta?.id)); }
function closeMenu() { $('#menu').hidden = true; }
$('#bMenu').onclick = openMenu; $('#bMenuX').onclick = closeMenu;
$('#menu').addEventListener('click', (e) => { if (e.target.id === 'menu') closeMenu(); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeMenu(); hideInfo(); }
  if (e.key === 'ArrowRight') setStep(S.step + 1);
  if (e.key === 'ArrowLeft') setStep(S.step - 1);
  if (e.key === ' ' && e.target === document.body) { e.preventDefault(); $('#bPause').click(); }
});

// ---------- 圖表 ----------
const gcv = $('#graphCv'), gctx = gcv.getContext('2d'); let gbuf = [];
function drawGraph() {
  const g = S.inst && S.inst.graph; if (!g) return;
  const v = g.value(S); gbuf.push(v); if (gbuf.length > 260) gbuf.shift();
  const W = gcv.width, H = gcv.height; gctx.clearRect(0, 0, W, H);
  const y = (x) => H - 10 - ((x - g.min) / (g.max - g.min)) * (H - 20);
  gctx.strokeStyle = 'rgba(255,255,255,.1)'; gctx.lineWidth = 1; gctx.font = '18px sans-serif'; gctx.fillStyle = 'rgba(255,255,255,.4)';
  for (const t of g.ticks || []) { gctx.beginPath(); gctx.moveTo(0, y(t)); gctx.lineTo(W, y(t)); gctx.stroke(); gctx.fillText(t, 4, y(t) - 3); }
  gctx.strokeStyle = g.color || '#5fd4c4'; gctx.lineWidth = 3; gctx.beginPath();
  gbuf.forEach((val, i) => { const x = W - (gbuf.length - 1 - i) * (W / 259); i ? gctx.lineTo(x, y(val)) : gctx.moveTo(x, y(val)); });
  gctx.stroke();
  $('#graphVal').textContent = g.fmt ? g.fmt(v) : `${Math.round(v)} ${g.unit || ''}`;
}

// ---------- 章節載入 ----------
function disposeRoot(root) {
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    ms.forEach((m) => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); });
  });
}
async function open(id) {
  const meta = CHAPTERS.find((c) => c.id === id) || CHAPTERS[0];
  const token = ++S.token;
  $('#fade').classList.remove('off'); closeMenu(); hideInfo();
  const [mod] = await Promise.all([meta.load(), new Promise((r) => setTimeout(r, S.root ? 320 : 0))]);
  if (token !== S.token) return;
  if (S.root) { scene.remove(S.root); disposeRoot(S.root); if (S.inst.dispose) S.inst.dispose(); }
  parts.forEach((p) => p.el && p.el.remove()); parts = []; hover = selected = null; focus = new Set(); gbuf = [];
  S.meta = meta; S.t = 0; S.stepT = 0; S.step = 0;
  const inst = mod.default.build({ part, camera, renderer, scene, controls, state: S });
  S.inst = inst; S.root = inst.root; scene.add(inst.root); inst.root.updateMatrixWorld(true);
  document.title = `${meta.title} · 人體運作圖書館 // NEON LAB`;
  $('#chTitle').textContent = `${meta.icon} ${meta.title}`;
  setCam((inst.steps && inst.steps[0] && inst.steps[0].cam) || meta.cam); fly = null;
  controls.autoRotate = !!meta.autoRotate; controls.autoRotateSpeed = 0.5;
  $('#graph').hidden = !inst.graph; if (inst.graph) { $('#graphTitle').textContent = inst.graph.title; }
  buildDots(); setStep(0, false);
  requestAnimationFrame(() => $('#fade').classList.add('off'));
}
function route() { open((location.hash || '#home').slice(1)); }
addEventListener('hashchange', route);

// ---------- 迴圈 ----------
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w < h ? 52 : 38; camera.setViewOffset(w, h, 0, h * (w < h ? 0.1 : 0.08), w, h); camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
const clock = new THREE.Clock(); let wall = 0;
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05); wall += dt;
  if (fly) {
    fly.k = Math.min(1, fly.k + dt / fly.dur); const e = fly.k < 0.5 ? 4 * fly.k ** 3 : 1 - (-2 * fly.k + 2) ** 3 / 2;
    camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e);
    if (fly.k >= 1) fly = null;
  }
  controls.update(dt);
  if (S.inst) {
    const sdt = S.paused ? 0 : dt * SPEEDS[S.speedI][1];
    S.t += sdt; S.stepT += sdt; S.dt = sdt;
    S.inst.update(sdt, S);
    if (S.auto && !S.paused) { S.autoT += dt; const st = steps()[S.step]; if (S.autoT > ((st && st.dur) || 16)) { if (S.step < steps().length - 1) setStep(S.step + 1); else $('#bAuto').click(); } }
    applyHighlights(wall); updateLabels(); drawGraph();
  }
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
buildMenu(); route(); loop();
