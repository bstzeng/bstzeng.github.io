// 魔導試煉場：第一人稱魔法師法術模擬器
import * as THREE from 'three';
import RAPIER from '../lib/rapier.es.js';
import { buildTown, buildTrees, groundH, groundKind, WORLD, SPAWN, WATER_Y, riverZ } from './world.js';
import { Bricks } from './bricks.js';
import { Trees, TS } from './trees.js';
import { Monsters } from './monsters.js';
import { FX } from './fx.js';
import { Caster, SPELLS } from './spells.js';
import { Hands } from './hands.js';
import { Sound } from './audio.js';
import { ICONS } from './icons.js';

const $ = (id) => document.getElementById(id);
const isTouch = matchMedia('(pointer: coarse)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem('wiz.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('wiz.' + k, JSON.stringify(v)); } catch { } },
};
const QUAL = {
  low:  { pr: 1,   shadow: 0,    cap: 220, hard: 340,  fx: .6 },
  mid:  { pr: 1.5, shadow: 1024, cap: 420, hard: 640,  fx: 1 },
  high: { pr: 2,   shadow: 2048, cap: 750, hard: 1100, fx: 1 },
};
const opt = { q: store.get('q', null), shake: store.get('shake', true), gyro: false, sens: store.get('sens', 1), sfx: store.get('sfx', true), music: store.get('music', true) };
const autoQ = opt.q === null; if (autoQ) opt.q = 'mid';

// ---------- 渲染器與場景 ----------
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: opt.q !== 'low', powerPreference: 'high-performance' });
renderer.autoClear = false;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe2ef, 70, 340);
const camera = new THREE.PerspectiveCamera(72, 1, .08, 1200);
camera.rotation.order = 'YXZ';
scene.add(camera);

const hemi = new THREE.HemisphereLight(0xd8ecff, 0x7c8a5a, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dc, 2.6); scene.add(sun, sun.target);
sun.shadow.bias = -.0005; sun.shadow.normalBias = .05;
Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 400 });
const fireLight = new THREE.PointLight(0xff7a2a, 0, 30, 1.5); fireLight.position.y = -999; scene.add(fireLight);

// 天空
const skyU = { top: { value: new THREE.Color(0x4d9be6) }, bot: { value: new THREE.Color(0xcfe8f7) }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color(0xfff2c0) } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 top; uniform vec3 bot; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vD;
  void main(){ float h = clamp(vD.y * 1.4 + .05, 0., 1.); vec3 c = mix(bot, top, pow(h, .6));
    float s = max(0., dot(normalize(vD), normalize(sunDir))); c += sunCol * (pow(s, 900.) * 3. + pow(s, 12.) * .25);
    gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
  }`,
}));
sky.renderOrder = -10; scene.add(sky);
const stars = (() => {
  const p = []; for (let i = 0; i < 900; i++) { const a = Math.random() * 6.283, y = Math.random() * .95 + .05, r = Math.sqrt(1 - y * y); p.push(Math.cos(a) * r * 900, y * 900, Math.sin(a) * r * 900); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const s = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  scene.add(s); return s;
})();
// 雲
const clouds = new THREE.Group(); scene.add(clouds);
{
  const g = new THREE.IcosahedronGeometry(1, 0), m = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, emissive: 0x555566, fog: false });
  for (let i = 0; i < 16; i++) {
    const c = new THREE.Group(); const n = 3 + Math.floor(Math.random() * 4);
    for (let k = 0; k < n; k++) { const b = new THREE.Mesh(g, m); b.position.set(k * 7 - n * 3.5, Math.random() * 3, Math.random() * 6); b.scale.set(8 + Math.random() * 6, 4 + Math.random() * 3, 6 + Math.random() * 4); c.add(b); }
    const a = Math.random() * 6.283, r = 120 + Math.random() * 260; c.position.set(Math.cos(a) * r, 110 + Math.random() * 50, Math.sin(a) * r);
    clouds.add(c);
  }
  clouds.userData.mat = m;
}

// ---------- 地形 ----------
const N = 150, S = WORLD * 2;
const hverts = new Float32Array((N + 1) * (N + 1) * 3), hidx = [];
for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
  const x = -WORLD + i / N * S, z = -WORLD + j / N * S, k = (j * (N + 1) + i) * 3;
  hverts[k] = x; hverts[k + 1] = groundH(x, z); hverts[k + 2] = z;
}
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; hidx.push(a, c, b, b, c, d); }
{
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(hverts, 3)); g.setIndex(hidx);
  const ng = g.toNonIndexed(); const pos = ng.attributes.position, col = new Float32Array(pos.count * 3);
  const PAL = [[0x7cc35a, 0x6cb34e], [0xc9a36d, 0xb8925e], [0xb7b0a2, 0xa6a094], [0xe6d39a, 0xd8c385], [0x8b8478, 0x7c766b]];
  const c = new THREE.Color();
  for (let t = 0; t < pos.count; t += 3) {
    const cx = (pos.getX(t) + pos.getX(t + 1) + pos.getX(t + 2)) / 3, cz = (pos.getZ(t) + pos.getZ(t + 1) + pos.getZ(t + 2)) / 3, cy = (pos.getY(t) + pos.getY(t + 1) + pos.getY(t + 2)) / 3;
    const k = groundKind(cx, cz); const pal = PAL[k];
    c.set(pal[(Math.sin(cx * 12.9898 + cz * 78.233) * 43758.5453 % 1 + 1) % 1 > .5 ? 0 : 1]);
    if (k === 0) { if (cy > 9) c.lerp(new THREE.Color(0x9fbf6a), Math.min(1, (cy - 9) / 8)); if (cy > 22) c.lerp(new THREE.Color(0x8b8478), Math.min(1, (cy - 22) / 6)); }
    for (let v = 0; v < 3; v++) col.set([c.r, c.g, c.b], (t + v) * 3);
  }
  ng.setAttribute('color', new THREE.BufferAttribute(col, 3)); ng.computeVertexNormals();
  const terrain = new THREE.Mesh(ng, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  terrain.receiveShadow = true; scene.add(terrain);
}
// 河水
{
  const g = new THREE.PlaneGeometry(S, 22, 120, 1).rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + riverZ(p.getX(i)));
  const water = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x3f8fc9, transparent: true, opacity: .82, emissive: 0x0a2a44 }));
  water.position.y = WATER_Y; scene.add(water);
  const fw = new THREE.Mesh(new THREE.CircleGeometry(3.6, 24).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5fb0e0, emissive: 0x0a3050 }));
  fw.position.set(0, .6, 8); scene.add(fw); window.__fw = fw;
}

// ---------- 物理世界 ----------
await RAPIER.init();
const world = new RAPIER.World({ x: 0, y: -20, z: 0 });
world.timestep = 1 / 60;
const tags = new Map();
{
  const tc = world.createCollider(RAPIER.ColliderDesc.trimesh(hverts, new Uint32Array(hidx)).setFriction(.9), world.createRigidBody(RAPIER.RigidBodyDesc.fixed()));
  tags.set(tc.handle, { k: 'ground' });
  // 地圖邊界
  const fb = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  for (const [x, z, hx, hz] of [[WORLD - 4, 0, 1, WORLD], [-WORLD + 4, 0, 1, WORLD], [0, WORLD - 4, WORLD, 1], [0, -WORLD + 4, WORLD, 1]]) world.createCollider(RAPIER.ColliderDesc.cuboid(hx, 120, hz).setTranslation(x, 60, z), fb);
}

const fx = new FX(scene, camera, QUAL[opt.q].fx);
const town = buildTown();
const sound = new Sound();
const bricks = new Bricks(RAPIER, world, scene, town.bricks, tags, {
  onCollapse(n, i) { const p = new THREE.Vector3(bricks.pos[i * 3], bricks.pos[i * 3 + 1], bricks.pos[i * 3 + 2]); sound.collapse(n, p.distanceTo(camera.position)); fx.dust(p.x, p.y, p.z, 2.5, 10); shake(Math.min(.5, n / 300) * Math.max(0, 1 - p.distanceTo(camera.position) / 80)); },
});
const fountainIds = []; { const fb = town.names.indexOf('噴泉'); town.bricks.forEach((b, i) => { if (b.bld === fb && b.y < 1.2) fountainIds.push(i); }); }
const trees = new Trees(RAPIER, world, scene, buildTrees(), tags);
const kccM = world.createCharacterController(.05);
kccM.setUp({ x: 0, y: 1, z: 0 }); kccM.setMaxSlopeClimbAngle(55 * Math.PI / 180); kccM.enableAutostep(.6, .2, true); kccM.enableSnapToGround(.5); kccM.setApplyImpulsesToDynamicBodies(true);
const mons = new Monsters(RAPIER, world, scene, tags, kccM, fx);

// ---------- 玩家 ----------
const kcc = world.createCharacterController(.04);
kcc.setUp({ x: 0, y: 1, z: 0 }); kcc.setMaxSlopeClimbAngle(52 * Math.PI / 180); kcc.setMinSlopeSlideAngle(65 * Math.PI / 180);
kcc.enableAutostep(.55, .2, true); kcc.enableSnapToGround(.35); kcc.setApplyImpulsesToDynamicBodies(true); kcc.setCharacterMass(70);
const PH = .55, PR = .34;
const spawnPos = () => new THREE.Vector3(SPAWN.x, groundH(SPAWN.x, SPAWN.z) + .05, SPAWN.z);
const player = {
  pos: spawnPos(), ext: new THREE.Vector3(), vy: 0, yaw: 0, pitch: -.08, fly: false, grounded: false, air: 0, speed: 0,
  body: world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased()), col: null,
  eye(out = new THREE.Vector3()) { return out.set(this.pos.x, this.pos.y + 1.62, this.pos.z); },
  push(x, y, z) { this.ext.x += x; this.ext.z += z; this.vy = Math.max(this.vy, y); if (y > 1) this.air = .25; },
  wind(x, y, z, dt) { const k = Math.min(1, dt * 2.5); this.ext.x += (x - this.ext.x) * k; this.ext.z += (z - this.ext.z) * k; this.vy += (y - this.vy) * k; if (y > 0) this.air = .25; },
  teleport(p) { this.pos.copy(p); this.ext.set(0, 0, 0); this.vy = 0; this.body.setTranslation({ x: p.x, y: p.y + PH + PR, z: p.z }, true); this.body.setNextKinematicTranslation({ x: p.x, y: p.y + PH + PR, z: p.z }); },
};
player.col = world.createCollider(RAPIER.ColliderDesc.capsule(PH, PR).setFriction(0), player.body);
player.teleport(player.pos);

// ---------- 第一人稱手部、法術 ----------
let trauma = 0, fovKick = 0;
function shake(a) { if (opt.shake) trauma = Math.min(1, trauma + a); }
const flashEl = $('flash');
function flashScreen(c, a) { flashEl.style.transition = 'none'; flashEl.style.background = c; flashEl.style.opacity = a; requestAnimationFrame(() => { flashEl.style.transition = 'opacity .35s'; flashEl.style.opacity = 0; }); }
const caster = new Caster({ RAPIER, world, scene, camera, bricks, trees, mons, fx, audio: sound, player, tags, shake, flashScreen });
caster.fovKick = () => { fovKick = 1; };
const hands = new Hands(caster.rune);

// ---------- 時間（白天 / 黃昏 / 夜晚） ----------
const TIMES = [
  { name: '白天', icon: '☀', top: 0x4d9be6, bot: 0xcfe8f7, fog: 0xcfe2ef, fn: 70, ff: 340, sun: 0xfff2dc, si: 2.6, dir: [.45, 1, .35], hs: 0xd8ecff, hg: 0x7c8a5a, hi: 1.15, win: 0, star: 0, cloud: 0x555566, sc: 0xfff2c0 },
  { name: '黃昏', icon: '🌇', top: 0x3b4f9a, bot: 0xffa66a, fog: 0xe0a585, fn: 60, ff: 300, sun: 0xffa060, si: 1.9, dir: [-.9, .28, -.25], hs: 0xffc8a0, hg: 0x5a4a5a, hi: .8, win: .7, star: .15, cloud: 0x7a4a50, sc: 0xffa050 },
  { name: '夜晚', icon: '🌙', top: 0x050a1c, bot: 0x1b2850, fog: 0x121a32, fn: 40, ff: 250, sun: 0x9fb4ff, si: .55, dir: [.3, .8, -.5], hs: 0x4a5a8a, hg: 0x1a1a28, hi: .5, win: 1.25, star: 1, cloud: 0x10142a, sc: 0xcfd8ff },
];
let ti = 0;
const cur = { top: new THREE.Color(), bot: new THREE.Color(), fog: new THREE.Color(), sun: new THREE.Color(), hs: new THREE.Color(), hg: new THREE.Color(), cloud: new THREE.Color(), sc: new THREE.Color(), dir: new THREE.Vector3(), si: 0, hi: 0, win: 0, star: 0, fn: 0, ff: 0 };
function applyTime(k) {
  const T = TIMES[ti];
  for (const key of ['top', 'bot', 'fog', 'sun', 'hs', 'hg', 'cloud', 'sc']) cur[key].lerp(new THREE.Color(T[key]), k);
  cur.dir.lerp(new THREE.Vector3(...T.dir).normalize(), k);
  for (const key of ['si', 'hi', 'win', 'star', 'fn', 'ff']) cur[key] += (T[key] - cur[key]) * k;
  skyU.top.value.copy(cur.top); skyU.bot.value.copy(cur.bot); skyU.sunDir.value.copy(cur.dir); skyU.sunCol.value.copy(cur.sc);
  scene.fog.color.copy(cur.fog); scene.fog.near = cur.fn; scene.fog.far = cur.ff;
  sun.color.copy(cur.sun); sun.intensity = cur.si; hemi.color.copy(cur.hs); hemi.groundColor.copy(cur.hg); hemi.intensity = cur.hi;
  stars.material.opacity = cur.star; clouds.userData.mat.emissive.copy(cur.cloud);
  bricks.setNight(cur.win);
}
applyTime(1);
function setTime(i) { ti = i; $('bTime').textContent = TIMES[i].icon; sound.setNight(i === 2); toast(TIMES[i].name); }

// ---------- 介面 ----------
let spell = 0;
const spellsEl = $('spells');
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'q', 'e', 'g', 'z', 'x'];
SPELLS.forEach((s, i) => {
  const b = document.createElement('button'); b.className = 'sp'; b.style.setProperty('--c', s.css); b.innerHTML = ICONS[s.id] + `<b>${KEYS[i].toUpperCase()}</b>`;
  b.setAttribute('aria-label', s.name);
  b.addEventListener('click', (e) => { e.stopPropagation(); selectSpell(i); });
  spellsEl.appendChild(b);
});
let nameT = 0;
function selectSpell(i) {
  spell = (i + SPELLS.length) % SPELLS.length;
  [...spellsEl.children].forEach((b, k) => b.classList.toggle('on', k === spell));
  spellsEl.children[spell].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  const S = SPELLS[spell];
  document.documentElement.style.setProperty('--accent', S.css);
  $('castIcon').innerHTML = ICONS[S.id];
  hands.setColor(S.color);
  $('spellName').textContent = S.name; $('spellName').classList.add('show'); nameT = 1.2;
}
selectSpell(0);
let toastT = 0;
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('show'); toastT = 1.6; }

function setQuality(q, silent) {
  opt.q = q; const Q = QUAL[q];
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, Q.pr));
  sun.castShadow = Q.shadow > 0;
  if (Q.shadow) { if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.mapSize.set(Q.shadow, Q.shadow); }
  bricks.cap = Q.cap; bricks.hardCap = Q.hard; fx.q = Q.fx;
  [...$('qSeg').children].forEach(b => b.classList.toggle('on', b.dataset.q === q));
  resize();
  if (!silent) toast('畫質：' + { low: '低', mid: '中', high: '高' }[q]);
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); hands.resize(w / h);
  fx.setScale(h * renderer.getPixelRatio());
}
addEventListener('resize', resize);
setQuality(opt.q, true);

$('bTime').onclick = () => setTime((ti + 1) % 3);
const syncSnd = () => { $('bSfx').classList.toggle('off', !opt.sfx); $('bSfx').textContent = opt.sfx ? '🔊' : '🔇'; $('bMus').classList.toggle('off', !opt.music); sound.setSfx(opt.sfx); sound.setMusic(opt.music); };
$('bSfx').onclick = () => { opt.sfx = !opt.sfx; store.set('sfx', opt.sfx); syncSnd(); };
$('bMus').onclick = () => { opt.music = !opt.music; store.set('music', opt.music); syncSnd(); };
syncSnd();
const ovSet = $('ovSet');
$('bSet').onclick = () => { ovSet.hidden = false; if (document.pointerLockElement) document.exitPointerLock(); };
$('bClose').onclick = () => { ovSet.hidden = true; };
ovSet.addEventListener('pointerdown', (e) => { if (e.target === ovSet) ovSet.hidden = true; });
$('qSeg').addEventListener('click', (e) => { const q = e.target.dataset?.q; if (q) { store.set('q', q); setQuality(q); } });
$('cShake').checked = opt.shake; $('cShake').onchange = (e) => { opt.shake = e.target.checked; store.set('shake', opt.shake); };
$('rSens').value = opt.sens; $('rSens').oninput = (e) => { opt.sens = +e.target.value; store.set('sens', opt.sens); };
$('cGyro').onchange = async (e) => {
  if (e.target.checked && typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) {
    try { const r = await DeviceMotionEvent.requestPermission(); if (r !== 'granted') { e.target.checked = false; toast('未取得陀螺儀權限'); return; } } catch { e.target.checked = false; return; }
  }
  opt.gyro = e.target.checked;
};
function summon() { const h = caster.aimGround(90); const n = mons.summon(h.p.x, h.p.z, 6); toast(n ? `召喚了 ${n} 隻怪物` : '怪物太多了'); sound.cast('void', .3); }
function restoreAll() { caster.restoreAll(); toast('✨ 全城復原'); }
$('bSummon').onclick = () => { ovSet.hidden = true; summon(); };
$('bRestore').onclick = () => { ovSet.hidden = true; restoreAll(); };
$('bHome').onclick = () => { ovSet.hidden = true; player.teleport(spawnPos()); player.yaw = 0; player.pitch = -.08; player.fly = false; syncFly(); };

// ---------- 輸入 ----------
const input = { f: 0, s: 0, run: false, up: false, down: false, jump: false };
const keys = new Set();
let charging = false, chargeT = 0, lastCast = 0, started = false, fullTick = false;
function startCharge() { if (!started || charging || !ovSet.hidden) return; charging = true; chargeT = 0; fullTick = false; }
function releaseCharge() {
  if (!charging) return; charging = false;
  const now = performance.now(); if (now - lastCast < 120) { caster.hidePreview(); return; }
  lastCast = now;
  caster.cast(spell, Math.min(1, chargeT / CHARGE)); hands.cast();
}
const CHARGE = 1.0;
function look(dx, dy, k = 1) {
  const s = .0024 * opt.sens * k;
  player.yaw -= dx * s; player.pitch = Math.max(-1.5, Math.min(1.5, player.pitch - dy * s));
}
function syncFly() { $('bFly').classList.toggle('on', player.fly); $('bDown').hidden = !player.fly; }
function toggleFly() { player.fly = !player.fly; player.vy = 0; syncFly(); toast(player.fly ? '飛行模式' : '步行模式'); }

// 桌機
addEventListener('keydown', (e) => {
  if (!started) return;
  const k = e.key.toLowerCase(); keys.add(k);
  const si = KEYS.indexOf(k); if (si >= 0) selectSpell(si);
  if (k === 'f') toggleFly();
  if (k === 't') setTime((ti + 1) % 3);
  if (k === 'r') restoreAll();
  if (k === 'm') summon();
  if (k === ' ') { input.jump = true; e.preventDefault(); }
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => { keys.clear(); if (charging) releaseCharge(); });
canvas.addEventListener('mousedown', (e) => {
  if (!started || isTouch) return;
  if (document.pointerLockElement !== canvas) { canvas.requestPointerLock?.(); return; }
  if (e.button === 0) startCharge();
  if (e.button === 2) selectSpell(spell + 1);
});
addEventListener('mouseup', (e) => { if (e.button === 0) releaseCharge(); });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('mousemove', (e) => { if (document.pointerLockElement === canvas) look(e.movementX, e.movementY); });
addEventListener('wheel', (e) => { if (started && document.pointerLockElement === canvas) selectSpell(spell + (e.deltaY > 0 ? 1 : -1)); }, { passive: true });
document.addEventListener('pointerlockchange', () => { $('lockHint').hidden = !started || isTouch || document.pointerLockElement === canvas || !ovSet.hidden; if (!document.pointerLockElement && charging) releaseCharge(); });

// 觸控
const joyEl = $('joy'); let joyId = null, joy0 = null, lookId = null, lookP = null, castId = null, castP = null;
const joyV = { x: 0, y: 0 };
canvas.addEventListener('pointerdown', (e) => {
  if (!started || e.pointerType === 'mouse') return;
  if (joyId === null && e.clientX < innerWidth * .42 && e.clientY > innerHeight * .25) {
    joyId = e.pointerId; joy0 = { x: e.clientX, y: e.clientY };
    joyEl.style.display = 'block'; joyEl.style.left = e.clientX + 'px'; joyEl.style.top = e.clientY + 'px'; joyEl.firstElementChild.style.transform = '';
  } else if (lookId === null) { lookId = e.pointerId; lookP = { x: e.clientX, y: e.clientY }; }
  canvas.setPointerCapture?.(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId === joyId) {
    let dx = e.clientX - joy0.x, dy = e.clientY - joy0.y; const d = Math.hypot(dx, dy), m = 54;
    if (d > m) { dx *= m / d; dy *= m / d; }
    joyV.x = dx / m; joyV.y = -dy / m; joyEl.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`;
  } else if (e.pointerId === lookId) { look(e.clientX - lookP.x, e.clientY - lookP.y, 1.7); lookP = { x: e.clientX, y: e.clientY }; }
});
const pUp = (e) => {
  if (e.pointerId === joyId) { joyId = null; joyV.x = joyV.y = 0; joyEl.style.display = 'none'; }
  if (e.pointerId === lookId) lookId = null;
};
canvas.addEventListener('pointerup', pUp); canvas.addEventListener('pointercancel', pUp);
const castBtn = $('cast');
castBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); castId = e.pointerId; castP = { x: e.clientX, y: e.clientY }; castBtn.setPointerCapture?.(e.pointerId); castBtn.classList.add('held'); startCharge(); });
castBtn.addEventListener('pointermove', (e) => { if (e.pointerId === castId) { look(e.clientX - castP.x, e.clientY - castP.y, 1.4); castP = { x: e.clientX, y: e.clientY }; } });
const castUp = (e) => { if (e.pointerId !== castId) return; castId = null; castBtn.classList.remove('held'); releaseCharge(); };
castBtn.addEventListener('pointerup', castUp); castBtn.addEventListener('pointercancel', castUp);
const hold = (id, key) => { const b = $(id); b.addEventListener('pointerdown', (e) => { e.preventDefault(); input[key] = true; if (key === 'up' && !player.fly) input.jump = true; }); const off = () => { input[key] = false; }; b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off); };
hold('bJump', 'up'); hold('bDown', 'down');
$('bFly').addEventListener('pointerdown', (e) => { e.preventDefault(); toggleFly(); });
// 陀螺儀（轉動手機來微調瞄準）
addEventListener('devicemotion', (e) => {
  if (!opt.gyro || !started || !e.rotationRate) return;
  const r = e.rotationRate, dt = Math.min(.05, (e.interval > 1 ? e.interval / 1000 : e.interval) || .016);
  const ang = (screen.orientation && screen.orientation.angle) ?? window.orientation ?? 90;
  let yr, pr;
  if (ang === 90) { yr = r.beta; pr = -r.gamma; } else if (ang === 270 || ang === -90) { yr = -r.beta; pr = r.gamma; } else { yr = r.gamma; pr = r.beta; }
  const D = Math.PI / 180 * opt.sens;
  player.yaw += (yr || 0) * D * dt; player.pitch = Math.max(-1.5, Math.min(1.5, player.pitch + (pr || 0) * D * dt));
});

// ---------- 開始 ----------
$('loading').hidden = true; $('bStart').hidden = false;
// ---------- 全螢幕 ----------
const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
const canFull = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
async function goFull() {
  if (standalone || fsEl()) return true;
  const de = document.documentElement;
  try {
    if (de.requestFullscreen) await de.requestFullscreen({ navigationUI: 'hide' });
    else if (de.webkitRequestFullscreen) de.webkitRequestFullscreen();
  } catch { return false; }
  try { await screen.orientation?.lock?.('landscape'); } catch { }
  return !!fsEl();
}
async function toggleFull() {
  if (fsEl()) { try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { } return; }
  if (!canFull) { toast('iPhone 請按「分享 → 加入主畫面」，從主畫面開啟就是全螢幕'); toastT = 4.5; return; }
  if (!(await goFull())) toast('瀏覽器不允許全螢幕');
}
if (standalone) $('bFull').hidden = true;
$('bFull').onclick = toggleFull;
// 開始時沒成功進入全螢幕的話，第一次觸控再試一次
let fullRetry = isTouch && canFull && !standalone;
addEventListener('pointerup', () => { if (fullRetry && started) { fullRetry = false; if (!fsEl()) goFull(); } }, true);
const syncFull = () => { $('bFull').classList.toggle('on', !!fsEl()); setTimeout(resize, 120); setTimeout(resize, 500); };
document.addEventListener('fullscreenchange', syncFull); document.addEventListener('webkitfullscreenchange', syncFull);

$('bStart').onclick = async () => {
  $('ovStart').hidden = true; started = true;
  sound.init(); syncSnd();
  if (isTouch) await goFull();
  else canvas.requestPointerLock?.();
  fpsWatch = { t: 0, n: 0 };
};
let fpsWatch = null;

// ---------- 主迴圈 ----------
const clock = new THREE.Clock();
const _v = new THREE.Vector3(), _f = new THREE.Vector3(), _r = new THREE.Vector3();
let statT = 0, physAcc = 0;
const basePitch = 0;

function updatePlayer(dt) {
  // 移動輸入
  let f = joyV.y, s = joyV.x;
  if (keys.has('w') || keys.has('arrowup')) f += 1; if (keys.has('s') || keys.has('arrowdown')) f -= 1;
  if (keys.has('d') || keys.has('arrowright')) s += 1; if (keys.has('a') || keys.has('arrowleft')) s -= 1;
  const m = Math.hypot(f, s); if (m > 1) { f /= m; s /= m; }
  const run = keys.has('shift') || Math.hypot(joyV.x, joyV.y) > .92;
  const sp = player.fly ? 18 : run ? 9 : 5.2;
  const cy = Math.cos(player.yaw), sy = Math.sin(player.yaw);
  let vx = (-sy * f + cy * s) * sp, vz = (-cy * f - sy * s) * sp, vyMove = 0;
  if (player.fly) {
    // 飛行：往視線方向前進（含俯仰）
    const cp = Math.cos(player.pitch), spp = Math.sin(player.pitch);
    vx = (-sy * cp * f + cy * s) * sp; vz = (-cy * cp * f - sy * s) * sp; vyMove = spp * f * sp;
    if (input.up || keys.has(' ')) vyMove += 10; if (input.down || keys.has('c') || keys.has('control')) vyMove -= 10;
    player.vy *= Math.max(0, 1 - dt * 3);
  } else {
    player.vy -= 20 * dt;
    if (input.jump && player.grounded) { player.vy = 7.6; player.grounded = false; player.air = .15; }
  }
  input.jump = false;
  player.air -= dt;
  const fr = player.grounded && player.air <= 0 ? 6 : player.fly ? 2.5 : .35;
  player.ext.multiplyScalar(Math.max(0, 1 - fr * dt));
  const mv = { x: (vx + player.ext.x) * dt, y: (player.vy + vyMove) * dt, z: (vz + player.ext.z) * dt };
  kcc.computeColliderMovement(player.col, mv);
  const c = kcc.computedMovement(), t = player.body.translation();
  let nx = t.x + c.x, ny = t.y + c.y, nz = t.z + c.z;
  const B = WORLD - 7; nx = Math.max(-B, Math.min(B, nx)); nz = Math.max(-B, Math.min(B, nz)); ny = Math.min(ny, 180);
  player.body.setNextKinematicTranslation({ x: nx, y: ny, z: nz });
  player.grounded = kcc.computedGrounded();
  if (player.grounded && player.vy < 0 && player.air <= 0) player.vy = 0;
  if (c.y < mv.y - .001 && player.vy > 0) player.vy = 0; // 撞到天花板
  player.speed = Math.hypot(c.x, c.z) / Math.max(dt, 1e-4);
  player.pos.set(nx, ny - PH - PR, nz);
  if (player.pos.y < -25) player.teleport(spawnPos());
  if (player.grounded && player.speed > 1 && !player.fly) sound.step();
}

let simDt = 0;
function loop() { requestAnimationFrame(loop); if (!window.__pause) frame(0); }
// force：0 = 即時，1 = 快轉並繪製，2 = 快轉不繪製（測試用）
function frame(force) {
  const dt = force ? simDt : Math.min(.05, clock.getDelta());
  if (started && ovSet.hidden) {
    updatePlayer(dt);
    if (charging) {
      chargeT += dt;
      caster.preview(spell, Math.min(1, chargeT / CHARGE));
      if (chargeT >= CHARGE && !fullTick) { fullTick = true; sound.tone?.('sine', 880, 1320, .15, .08); }
    }
  }
  mons.update(dt, camera, player.pos);
  // 物理
  physAcc += dt; let steps = 0;
  while (physAcc >= world.timestep && steps < 2) { world.step(); physAcc -= world.timestep; steps++; }
  if (steps === 2) physAcc = 0;
  bricks.update(dt, fx);
  trees.update(dt, fx);
  caster.update(dt);
  fx.update(dt);
  // 火光
  if (bricks.fireCenter) { const [x, y, z, n] = bricks.fireCenter; fireLight.position.set(x, y + 1, z); fireLight.intensity = Math.min(40, 6 + n * 1.2) * (.8 + Math.random() * .4); }
  else fireLight.intensity = Math.max(0, fireLight.intensity - dt * 40);
  // 時間漸變
  applyTime(Math.min(1, dt * 2));
  // 鏡頭
  trauma = Math.max(0, trauma - dt * 1.4);
  const sh = trauma * trauma, tt = performance.now() / 1000;
  player.eye(camera.position);
  camera.position.y += sh * .25 * Math.sin(tt * 37);
  camera.rotation.set(player.pitch + sh * .05 * Math.sin(tt * 41), player.yaw + sh * .05 * Math.sin(tt * 29 + 1), sh * .04 * Math.sin(tt * 23 + 2));
  fovKick = Math.max(0, fovKick - dt * 2.5);
  const fov = (camera.aspect > 1.6 ? 72 : 76) + fovKick * 22 + (player.speed > 7 ? 4 : 0);
  if (Math.abs(camera.fov - fov) > .05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 8); camera.updateProjectionMatrix(); }
  // 太陽陰影跟著玩家
  sun.position.copy(player.pos).addScaledVector(cur.dir, 160); sun.target.position.copy(player.pos);
  sky.position.copy(camera.position); stars.position.copy(camera.position);
  clouds.rotation.y += dt * .003;
  // 手部
  hands.update(dt, player.speed, charging, Math.min(1, chargeT / CHARGE), player.fly);
  // 準星與施法鈕
  const ck = charging ? Math.min(1, chargeT / CHARGE) : 0;
  $('chargeArc').style.strokeDashoffset = 125.7 * (1 - ck);
  $('castArc').style.strokeDashoffset = 289 * (1 - ck);
  $('cross').classList.toggle('full', ck >= 1);
  if (nameT > 0) { nameT -= dt; if (nameT <= 0) $('spellName').classList.remove('show'); }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('show'); }
  // 統計
  statT -= dt;
  if (statT <= 0) {
    statT = .25;
    let tb = 0; for (const t of trees.t) if (t.state !== TS.STAND || t.burnt) tb++;
    const pct = bricks.broken / bricks.nTown * 100;
    let fb = 0; for (const i of fountainIds) if (bricks.state[i] !== 0) fb++; window.__fw.visible = fb < 3;
    $('stats').innerHTML = `🧱 <i>${bricks.broken}</i> · 🌲 <i>${tb}</i> · 👹 <i>${mons.kills}</i> · 破壞 <i>${pct.toFixed(1)}%</i>`;
  }
  // 自動畫質
  if (fpsWatch && autoQ) {
    fpsWatch.t += dt; fpsWatch.n++;
    if (fpsWatch.t > 5) { const fps = fpsWatch.n / fpsWatch.t; if (fps < 30 && opt.q !== 'low') { setQuality('low'); toast('已自動切換為低畫質'); } fpsWatch = null; }
  }
  if (force === 2) return;
  renderer.clear();
  renderer.render(scene, camera);
  renderer.clearDepth();
  renderer.render(hands.scene, hands.cam);
}
loop();
window.__wiz = { bricks, trees, mons, caster, player, world, camera, selectSpell, setTime, startCharge, releaseCharge, get chargeT() { return chargeT; }, set chargeT(v) { chargeT = v; }, start: () => $('bStart').onclick(),
  sim(sec, render) { window.__pause = true; simDt = 1 / 60; const n = Math.round(sec * 60); const t0 = performance.now(); for (let i = 0; i < n; i++) frame(i === n - 1 && render ? 1 : 2); window.__pause = false; return Math.round((performance.now() - t0) / n * 10) / 10; } };
