// 每一格畫面的更新：時間、玩家、員工、動物、建築工人
import * as D from './data.js';
import {
  G, emit, toast, walkable, animalWalkable, pathTo, near, adjacentGoal, tileAction, applyAction, areaTiles, toolCost,
  objAt, cropAt, penAt, penInfo, inMap, rnd, pick, ENTRANCE, depositFeed, inv, addItem, checkGoals, animalAct, productOf,
} from './game.js';
import { genTasks, pickNext, nearestWater } from './sched.js';
import { findPath } from './path.js';
import { speedBuff, initPetRuntime } from './extras.js';
import { home, homeWalkable, enterHome, exitHome, getUp, useFurniture, farmDoor, DOOR_TILE, DOOR_IN } from './home.js';

const N = D.N;
export function dirFrom(dx, dy) {
  const sx = (dx - dy) * 16, sy = (dx + dy) * 8;
  if (Math.abs(sx) < 1e-6 && Math.abs(sy) < 1e-6) return null;
  const a = Math.atan2(sx, -sy);
  return ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
}

function stepAlong(e, speed, dt, pass = walkable) {
  if (!e._path && !e.path) return true;
  const path = e._path || e.path;
  let remain = speed * dt;
  while (remain > 0 && path.length) {
    const [tx, ty] = path[0];
    const gx = tx + .5, gy = ty + .5;
    const dx = gx - e.fx, dy = gy - e.fy;
    const d = Math.hypot(dx, dy);
    const nd = dirFrom(dx, dy);
    if (nd !== null) e.dir = nd;
    if (d <= remain) { e.fx = gx; e.fy = gy; path.shift(); remain -= d; }
    else { e.fx += dx / d * remain; e.fy += dy / d * remain; remain = 0; }
  }
  if (!path.length) { if (e._path) e._path = null; else e.path = null; return true; }
  return false;
}

function animate(e, action, dt) {
  const n = action === 'walk' ? 6 : action === 'run' ? 8 : 2;
  const rate = action === 'stand' ? 1.6 : action === 'run' ? 14 : 9;
  if (e._anim !== action) { e._anim = action; e.frame = 0; e._ft = 0; }
  e._ft = (e._ft || 0) + dt * rate;
  e.frame = Math.floor(e._ft) % n;
  e.action = action;
}

// ---------------------------------------------------------------- 玩家
export const keys = new Set();

function jobTarget(job) {
  if (job.type === 'animal') {
    const a = G.st.animals.find(x => x.id === job.id);
    if (!a) return null;
    return [Math.floor(a.fx), Math.floor(a.fy), a];
  }
  if (job.type === 'building') {
    const b = G.st.buildings.find(x => x.id === job.id);
    if (!b) return null;
    return [b.x, b.y, b];
  }
  return [job.x, job.y];
}

function reached(job, p) {
  if (job.type === 'door') {
    const d = farmDoor();
    return !p.path && d && d.tiles.some(([x, y]) => Math.floor(p.fx) === x && Math.floor(p.fy) === y);
  }
  if (job.type === 'move') return Math.floor(p.fx) === job.x && Math.floor(p.fy) === job.y;
  if (job.type === 'building') {
    const b = G.st.buildings.find(x => x.id === job.id);
    if (!b) return true;
    const cx = Math.max(b.x, Math.min(b.x + b.w - 1, Math.floor(p.fx)));
    const cy = Math.max(b.y, Math.min(b.y + b.h - 1, Math.floor(p.fy)));
    return near(p.fx, p.fy, cx, cy, 1.7);
  }
  const t = jobTarget(job);
  if (!t) return true;
  if (job.type === 'animal') return Math.hypot(t[2].fx - p.fx, t[2].fy - p.fy) < 1.5;
  return near(p.fx, p.fy, t[0], t[1], 1.6);
}

function planPath(job, p) {
  if (job.type === 'door') {
    const d = farmDoor();
    if (!d) return null;
    return pathTo(p.fx, p.fy, (x, y) => d.tiles.some(t => t[0] === x && t[1] === y), d.x, d.y);
  }
  if (job.type === 'move') return pathTo(p.fx, p.fy, (x, y) => x === job.x && y === job.y, job.x, job.y);
  if (job.type === 'building') {
    const b = G.st.buildings.find(x => x.id === job.id);
    if (!b) return null;
    return pathTo(p.fx, p.fy, (x, y) => walkable(x, y) && x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h, b.x, b.y);
  }
  const t = jobTarget(job);
  if (!t) return null;
  return pathTo(p.fx, p.fy, adjacentGoal(t[0], t[1]), t[0], t[1]);
}

function doPlayerJob(job) {
  const st = G.st;
  const p = G.player;
  if (job.type === 'tool') {
    const tool = job.tool;
    const tiles = areaTiles(tool, job.x, job.y, p.fx, p.fy);
    const acts = tiles.map(([x, y]) => [x, y, tileAction(tool, x, y)]).filter(t => t[2] && t[2] !== 'empty');
    if (!acts.length) {
      if (tool === 'can' && tileAction('can', job.x, job.y) === 'empty') toast('水壺空了，點池塘裝水', 'bad');
      return;
    }
    const collectOnly = acts.every(a => a[2] === 'collect');
    const cost = collectOnly || acts.every(a => a[2] === 'refill') ? 0 : toolCost(tool);
    if (st.stamina < cost) { toast('太累了！回家上床睡覺補體力', 'bad'); cancel(); return; }
    st.stamina = Math.max(0, st.stamina - cost);
    for (const [x, y, act] of acts) {
      if (act === 'water' && st.water <= 0) { toast('水壺空了，點池塘裝水', 'bad'); break; }
      applyAction(act, x, y, 'player');
    }
    p.swing = { tool, t: .3 };
    checkGoals();
  } else if (job.type === 'collect' || job.type === 'hand') {
    const act = job.act;
    applyAction(act, job.x, job.y, 'player');
    checkGoals();
  } else if (job.type === 'animal') {
    const a = st.animals.find(x => x.id === job.id);
    if (!a) return;
    if (job.act === 'brush') {
      const c = toolCost('brush');
      if (st.stamina < c) { toast('太累了！', 'bad'); return; }
      st.stamina -= c;
      p.swing = { tool: 'brush', t: .4 };
    }
    if (job.act === 'card') emit('open', { panel: 'animal', a });
    else animalAct(a, job.act);
    const dx = a.fx - p.fx, dy = a.fy - p.fy;
    const d = dirFrom(dx, dy);
    if (d !== null) p.dir = d;
  } else if (job.type === 'building') {
    const b = st.buildings.find(x => x.id === job.id);
    if (b) emit('open', { panel: 'building', b });
  } else if (job.type === 'door') {
    enterHome();
  }
}
function cancel() { const p = G.player; p.queue = []; p.job = null; p.path = null; }

function updatePlayer(dt) {
  const p = G.player;
  const st = G.st;
  if (p.scene === 'home') { updatePlayerHome(dt); return; }
  if (p.swing) { p.swing.t -= dt; if (p.swing.t <= 0) p.swing = null; }
  // 鍵盤移動（WASD / 方向鍵）：畫面上下左右
  let kx = 0, ky = 0;
  if (keys.has('w') || keys.has('arrowup')) { kx -= 1; ky -= 1; }
  if (keys.has('s') || keys.has('arrowdown')) { kx += 1; ky += 1; }
  if (keys.has('a') || keys.has('arrowleft')) { kx -= 1; ky += 1; }
  if (keys.has('d') || keys.has('arrowright')) { kx += 1; ky -= 1; }
  if (kx || ky) {
    cancel();
    const l = Math.hypot(kx, ky);
    const sp = (keys.has('shift') ? D.RUN_SPEED : D.WALK_SPEED) * 0.75 * speedBuff();
    const vx = kx / l * sp * dt, vy = ky / l * sp * dt;
    const tryMove = (nx, ny) => {
      const r = .22;
      for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (!walkable(Math.floor(nx + ox), Math.floor(ny + oy))) return false;
      return true;
    };
    if (tryMove(p.fx + vx, p.fy + vy)) { p.fx += vx; p.fy += vy; }
    else if (tryMove(p.fx + vx, p.fy)) p.fx += vx;
    else if (tryMove(p.fx, p.fy + vy)) p.fy += vy;
    const d = dirFrom(kx, ky);
    if (d !== null) p.dir = d;
    animate(p, keys.has('shift') ? 'run' : 'walk', dt);
    // 往農舍門口走過去 → 進屋
    const door = farmDoor();
    if (door && vy < 0 && Math.abs(p.fx - door.x) < .65 && p.fy < door.y + .4 && p.fy > door.y - .1) enterHome();
    return;
  }
  if (p.busy > 0) {
    p.busy -= dt;
    animate(p, 'stand', dt);
    if (p.busy <= 0) { const j = p.job; p.job = null; if (j) doPlayerJob(j); }
    return;
  }
  if (!p.job && p.queue.length) { p.job = p.queue.shift(); p.path = null; p.tried = false; }
  const job = p.job;
  if (job) {
    if (job.type !== 'move' && reached(job, p)) {
      const t = jobTarget(job);
      if (t) { const d = dirFrom(t[0] + .5 - p.fx, t[1] + .5 - p.fy); if (d !== null) p.dir = d; }
      p.path = null;
      p.busy = job.type === 'tool' ? .32 : .15;
      return;
    }
    if (job.type === 'move' && reached(job, p) && !p.path) { p.job = null; animate(p, 'stand', dt); return; }
    if (!p.path) {
      if (p.tried && job.type !== 'animal') { p.job = null; toast('走不過去', 'bad'); return; }
      p.path = planPath(job, p);
      p.tried = true;
      p.pathLen = p.path ? p.path.length : 0;
      if (!p.path) { p.job = null; toast('走不過去', 'bad'); return; }
      if (!p.path.length) { p.path = null; if (job.type === 'move') p.job = null; return; }
    }
    if (job.type === 'animal' && p.path && p.path.length > 1) {
      // 動物會動：每隔一下重算路線
      p.repath = (p.repath || 0) + dt;
      if (p.repath > .6) { p.repath = 0; p.path = null; p.tried = false; return; }
    }
    const run = p.pathLen > 6;
    const arrived = stepAlong(p, (run ? D.RUN_SPEED : D.WALK_SPEED) * speedBuff(), dt);
    animate(p, run ? 'run' : 'walk', dt);
    if (arrived && job.type === 'move') p.job = null;
    return;
  }
  animate(p, 'stand', dt);
}

// ---------------------------------------------------------------- 玩家（屋裡）
function homePass(x, y) { return homeWalkable(x, y); }
function planHome(job, p) {
  const n = home().n + 1;
  const sx = Math.floor(p.fx), sy = Math.floor(p.fy);
  let goal, hx, hy;
  if (job.type === 'exit') { goal = (x, y) => x === DOOR_TILE[0] && y === DOOR_TILE[1]; [hx, hy] = DOOR_TILE; }
  else if (job.type === 'furn') {
    const f = job.f;
    goal = (x, y) => homeWalkable(x, y) && !(x === DOOR_TILE[0] && y === DOOR_TILE[1]) &&
      x >= f.x - 1 && x <= f.x + f.w && y >= f.y - 1 && y <= f.y + f.h;
    hx = f.x; hy = f.y;
  } else { goal = (x, y) => x === job.x && y === job.y; hx = job.x; hy = job.y; }
  if (goal(sx, sy)) return [];
  return findPath(n, homePass, sx, sy, goal, hx, hy, 800);
}
function updatePlayerHome(dt) {
  const p = G.player;
  p.swing = null;
  let kx = 0, ky = 0;
  if (keys.has('w') || keys.has('arrowup')) { kx -= 1; ky -= 1; }
  if (keys.has('s') || keys.has('arrowdown')) { kx += 1; ky += 1; }
  if (keys.has('a') || keys.has('arrowleft')) { kx -= 1; ky += 1; }
  if (keys.has('d') || keys.has('arrowright')) { kx += 1; ky -= 1; }
  // 剛醒來：在床上躺一下，按鍵或點地板就起床
  if (p.inBed > 0) {
    if (kx || ky || p.queue.length) getUp();
    else { p.inBed -= dt; if (p.inBed <= 0) getUp(); return; }
  }
  if (kx || ky) {
    p.queue = []; p.job = null; p.path = null;
    const l = Math.hypot(kx, ky);
    const sp = (keys.has('shift') ? D.RUN_SPEED : D.WALK_SPEED) * 0.6 * speedBuff();
    const vx = kx / l * sp * dt, vy = ky / l * sp * dt;
    const ok = (nx, ny) => {
      const r = .22;
      for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (!homeWalkable(Math.floor(nx + ox), Math.floor(ny + oy))) return false;
      return true;
    };
    if (ok(p.fx + vx, p.fy + vy)) { p.fx += vx; p.fy += vy; }
    else if (ok(p.fx + vx, p.fy)) p.fx += vx;
    else if (ok(p.fx, p.fy + vy)) p.fy += vy;
    const d = dirFrom(kx, ky);
    if (d !== null) p.dir = d;
    animate(p, 'walk', dt);
    if (p.fy > home().n - .1) exitHome();
    return;
  }
  if (p.busy > 0) {
    p.busy -= dt;
    animate(p, 'stand', dt);
    if (p.busy <= 0) { const j = p.job; p.job = null; if (j && j.type === 'furn') useFurniture(j.f); }
    return;
  }
  if (!p.job && p.queue.length) { p.job = p.queue.shift(); p.path = null; p.tried = false; }
  const job = p.job;
  if (!job) { animate(p, 'stand', dt); return; }
  if (!p.path) {
    if (p.tried) {
      // 走到了
      p.job = null;
      if (job.type === 'exit') { exitHome(); return; }
      if (job.type === 'furn') {
        const f = job.f;
        const d = dirFrom(f.x + f.w / 2 - p.fx, f.y + f.h / 2 - p.fy);
        if (d !== null) p.dir = d;
        p.job = job; p.busy = .15; p.tried = false;
      }
      animate(p, 'stand', dt);
      return;
    }
    p.path = planHome(job, p);
    p.tried = true;
    if (!p.path) { p.job = null; toast('走不過去', 'bad'); return; }
    if (!p.path.length) { p.path = null; return; }
  }
  stepAlong(p, D.WALK_SPEED * .8, dt, homePass);
  animate(p, 'walk', dt);
}

// ---------------------------------------------------------------- 寵物：跟著你走，晚上在壁爐前睡
const PET_BED = [1.5, 6.5];
function petAnim(pt, action, dt) {
  const n = { stand: 2, walk: 4, eat: 2, sleep: 1 }[action];
  const rate = { stand: 1.4, walk: 9, eat: 3, sleep: 1 }[action];
  if (pt._action !== action) { pt._action = action; pt._ft = 0; }
  pt._ft += dt * rate;
  pt._frame = Math.floor(pt._ft) % n;
}
function petPath(pt, goal, hx, hy) {
  const inside = pt.scene === 'home';
  const n = inside ? home().n + 1 : N;
  const pass = inside ? homeWalkable : walkable;
  const sx = Math.floor(pt.fx), sy = Math.floor(pt.fy);
  if (!pass(sx, sy)) return null;
  if (goal(sx, sy)) return [];
  return findPath(n, pass, sx, sy, goal, hx, hy, 1500);
}
function updatePet(dt) {
  const st = G.st, pt = st.pet, p = G.player;
  if (!pt) return;
  if (pt._action === undefined) initPetRuntime(pt);
  const sleepy = p.inBed > 0 || (p.scene === 'home' && st.time >= 20 * 60);
  if (sleepy) {
    if (pt.scene !== 'home') { pt.scene = 'home'; pt.fx = PET_BED[0]; pt.fy = PET_BED[1]; pt._path = null; }
    if (Math.hypot(pt.fx - PET_BED[0], pt.fy - PET_BED[1]) > .25) {
      if (!pt._path) pt._path = petPath(pt, (x, y) => x === Math.floor(PET_BED[0]) && y === Math.floor(PET_BED[1]), 1, 6);
      if (!pt._path || !pt._path.length) { pt.fx = PET_BED[0]; pt.fy = PET_BED[1]; pt._path = null; }
      else { stepAlong(pt, 2.4, dt); petAnim(pt, 'walk', dt); return; }
    }
    pt.dir = 7;
    petAnim(pt, 'sleep', dt);
    return;
  }
  // 你換場景（進屋 / 出門）牠就跟過去
  if (pt.scene !== p.scene) {
    pt.scene = p.scene;
    if (p.scene === 'home') { pt.fx = DOOR_IN[0] - .2; pt.fy = DOOR_IN[1] - .1; }
    else { pt.fx = p.fx + .7; pt.fy = p.fy + .3; }
    pt._path = null;
  }
  const d = Math.hypot(p.fx - pt.fx, p.fy - pt.fy);
  if (d > 14) { pt.fx = p.fx + .6; pt.fy = p.fy + .6; pt._path = null; }
  if (d > 1.8) {
    pt._repath -= dt;
    if (!pt._path || pt._repath <= 0) {
      pt._repath = .7;
      const tx = Math.floor(p.fx), ty = Math.floor(p.fy);
      const pass = pt.scene === 'home' ? homeWalkable : walkable;
      pt._path = petPath(pt, (x, y) => pass(x, y) && Math.max(Math.abs(x - tx), Math.abs(y - ty)) <= 1, tx, ty);
    }
    if (pt._path && pt._path.length) {
      stepAlong(pt, d > 4 ? 5.2 : 3.2, dt);
      petAnim(pt, 'walk', dt);
      return;
    }
    pt._path = null;
  }
  // 在旁邊：站著，偶爾低頭聞一聞，面向你
  pt._t += dt;
  if (d > .4) { const dd = dirFrom(p.fx - pt.fx, p.fy - pt.fy); if (dd !== null && pt._action !== 'eat') pt.dir = dd; }
  petAnim(pt, pt._t % 9 > 7.5 ? 'eat' : 'stand', dt);
}

// ---------------------------------------------------------------- 員工
const claimed = new Map();      // 工作 id → 員工 id
const skipUntil = new Map();    // 工作 id → 遊戲時間（走不過去的先跳過）
let taskCache = null, taskCacheT = -1;

function tasksNow() {
  const now = performance.now();
  if (!taskCache || now - taskCacheT > 400) { taskCache = genTasks(); taskCacheT = now; }
  return taskCache;
}
export function invalidateTasks() { taskCache = null; }

function workerWorking(w) {
  const st = G.st;
  return st.time >= D.WORK_START && st.time < D.WORK_END && !st.strike && !st.typhoonDay && w.paidDay === st.day;
}
function bagCount(w) { return Object.values(w._bag).reduce((a, b) => a + b, 0); }
function shipBag(w) {
  for (const [k, n] of Object.entries(w._bag)) G.st.bin[k] = (G.st.bin[k] || 0) + n;
  w._bag = {};
}

function releaseTask(w) {
  if (w._task) claimed.delete(w._task.id);
  w._task = null; w._path = null; w._timer = 0;
}

function finishWorkerTask(w) {
  const st = G.st;
  const t = w._task;
  const bag = st.sched.ship ? w._bag : null;
  const animal = t.aid ? st.animals.find(a => a.id === t.aid) : null;
  let ok = false;
  switch (t.type) {
    case 'refill': w._water = D.CAN_CAP[st.tools.can]; ok = true; break;
    case 'ship': shipBag(w); ok = true; emit('sfx', 'coin'); break;
    case 'water':
      if (!cropAt(t.x, t.y) || st.wet[t.y * N + t.x]) break;
      st.wet[t.y * N + t.x] = 1; w._water--; ok = true; break;
    case 'harvest': ok = applyAction('harvest', t.x, t.y, 'worker', bag); break;
    case 'replant': ok = applyAction('plant', t.x, t.y, 'worker'); break;
    case 'collect':
      if (animal) {
        const B = bag || st.inv;
        if (animal.sp === 'cow' && animal.prod) { const it = productOf(animal, 'milk'); animal.prod = false; animal.prodQ = false; B[it] = (B[it] || 0) + 1; ok = true; }
        if (animal.sp === 'sheep' && animal.prod) { const it = productOf(animal, 'wool'); animal.prod = false; animal.prodQ = false; animal.woolDays = 0; B[it] = (B[it] || 0) + 1; ok = true; }
      } else ok = applyAction('collect', t.x, t.y, 'worker', bag);
      break;
    case 'brush':
      if (animal && !animal.brushed) { animal.brushed = true; animal.mood = Math.min(100, animal.mood + D.BRUSH_MOOD[st.tools.brush]); animal.love = Math.min(D.LOVE_MAX, (animal.love || 0) + .25); ok = true; emit('heart', animal); }
      break;
    case 'nurse':
      if (animal && animal.sick) {
        if (inv('medicine') <= 0) {
          if (st.money >= D.ITEMS.medicine.buy) { st.money -= D.ITEMS.medicine.buy; addItem('medicine', 1); emit('money', -D.ITEMS.medicine.buy); }
          else break;
        }
        addItem('medicine', -1); animal.sick = false; animal.hunger = 0; ok = true; emit('sfx', 'heal');
      }
      break;
    case 'feed': ok = depositFeed('hay') > 0; break;
    case 'weed': ok = applyAction('cut', t.x, t.y, 'worker'); break;
    case 'clear': {
      const o = objAt(t.x, t.y);
      if (!o) break;
      const act = (o.k === 'branch' || o.k === 'stump') ? 'chop' : 'mine';
      for (let i = 0; i < 12 && objAt(t.x, t.y) === o; i++) applyAction(act, t.x, t.y, 'worker');
      ok = true; break;
    }
    case 'chop':
      for (let i = 0; i < 20 && objAt(t.x, t.y); i++) applyAction('chop', t.x, t.y, 'worker');
      ok = true; break;
  }
  if (ok && D.TASKS[t.type]) { st.stats.taskKinds[t.type] = 1; checkGoals(); }
  releaseTask(w);
  invalidateTasks();
}

function workerChoose(w) {
  const st = G.st;
  const T = tasksNow();
  const skip = new Set(claimed.keys());
  for (const [id, until] of skipUntil) { if (until > st.time) skip.add(id); else skipUntil.delete(id); }
  let task = null;
  const bc = bagCount(w);
  const late = st.time > D.WORK_END - 45;
  if (bc >= 12 || (bc > 0 && late)) {
    const bin = st.buildings.find(b => b.kind === 'bin');
    if (bin) task = { id: 'ship:' + w.id, type: 'ship', x: bin.x, y: bin.y, dur: D.TASK_DUR.ship };
  }
  if (!task) task = pickNext(T, w.fx, w.fy, skip);
  if (!task && bc > 0) {
    const bin = st.buildings.find(b => b.kind === 'bin');
    if (bin) task = { id: 'ship:' + w.id, type: 'ship', x: bin.x, y: bin.y, dur: D.TASK_DUR.ship };
  }
  if (!task) return false;
  if (task.type === 'water' && w._water <= 0) {
    const wt = nearestWater(w.fx, w.fy);
    if (!wt) return false;
    task = { id: 'refill:' + w.id, type: 'refill', x: wt[0], y: wt[1], dur: D.TASK_DUR.refill };
  }
  const path = pathTo(w.fx, w.fy, adjacentGoal(task.x, task.y), task.x, task.y);
  if (!path) { skipUntil.set(task.id, st.time + 120); return true; }
  w._task = task;
  w._path = path;
  if (task.type !== 'refill' && task.type !== 'ship') claimed.set(task.id, w.id);
  return true;
}

function updateWorker(w, dt) {
  const st = G.st;
  if (!workerWorking(w)) {
    releaseTask(w);
    if (!w._on) return;
    // 下班：走回入口
    if (!w._leave) {
      if (bagCount(w)) shipBag(w);
      w._leave = true;
      w._path = pathTo(w.fx, w.fy, (x, y) => x === ENTRANCE[0] && y === ENTRANCE[1], ENTRANCE[0], ENTRANCE[1]) || [];
    }
    if (stepAlong(w, D.WORKER_SPEED, dt)) { w._on = false; w._leave = false; }
    animate(w, 'walk', dt);
    return;
  }
  if (!w._on) { w._on = true; w._leave = false; w.fx = ENTRANCE[0] + .5; w.fy = ENTRANCE[1] + .5; }
  if (w._timer > 0) {
    w._timer -= dt;
    animate(w, 'stand', dt);
    w.swing = w._task ? { tool: toolFor(w._task.type), t: .2 } : null;
    if (w._timer <= 0) { w.swing = null; finishWorkerTask(w); }
    return;
  }
  if (w._task) {
    if (w._path && w._path.length) {
      stepAlong(w, D.WORKER_SPEED, dt);
      animate(w, 'walk', dt);
      // 動物會走動：靠近就好
      if (w._task.aid) {
        const a = st.animals.find(x => x.id === w._task.aid);
        if (a && Math.hypot(a.fx - w.fx, a.fy - w.fy) < 1.4) w._path = null;
      }
      return;
    }
    // 到了：檢查工作還在不在
    const t = w._task;
    if (t.aid) {
      const a = st.animals.find(x => x.id === t.aid);
      if (!a) { releaseTask(w); return; }
      if (Math.hypot(a.fx - w.fx, a.fy - w.fy) > 1.8) {
        w._path = pathTo(w.fx, w.fy, adjacentGoal(Math.floor(a.fx), Math.floor(a.fy)), Math.floor(a.fx), Math.floor(a.fy));
        if (!w._path) { skipUntil.set(t.id, st.time + 60); releaseTask(w); }
        return;
      }
      a._hold = 1.5;
      const d = dirFrom(a.fx - w.fx, a.fy - w.fy); if (d !== null) w.dir = d;
    } else {
      const d = dirFrom(t.x + .5 - w.fx, t.y + .5 - w.fy); if (d !== null) w.dir = d;
    }
    w._timer = t.dur;
    return;
  }
  w._idle = (w._idle || 0) - dt;
  if (w._idle <= 0) {
    if (!workerChoose(w)) w._idle = 1.5;
  }
  animate(w, 'stand', dt);
}
function toolFor(type) {
  return { water: 'can', harvest: 'sickle', replant: 'seeds', weed: 'sickle', brush: 'brush', clear: 'pick', chop: 'axe', collect: null, nurse: null, feed: null, refill: 'can', ship: null }[type] || null;
}

// ---------------------------------------------------------------- 動物
function updateAnimal(a, dt) {
  const st = G.st;
  const night = st.time >= 20 * 60;
  if (a._hold > 0) { a._hold -= dt; a._action = 'stand'; tickAnim(a, dt); return; }
  if (night) { a._path = null; a._action = 'sleep'; a._frame = 0; return; }
  const curPen = penAt(Math.floor(a.fx), Math.floor(a.fy));
  if (curPen && a.pen !== curPen) a.pen = curPen;
  if (a._path) {
    const sp = a.baby ? 1.3 : (a.sp === 'chicken' ? 1.5 : 1.1);
    if (stepAlong(a, sp, dt, (x, y) => animalWalkable(x, y, a.pen))) { a._wait = 1 + Math.random() * 4; a._action = Math.random() < .35 ? 'eat' : 'stand'; }
    else a._action = 'walk';
    tickAnim(a, dt);
    return;
  }
  a._wait -= dt;
  if (a._wait <= 0) {
    const x0 = Math.floor(a.fx), y0 = Math.floor(a.fy);
    let target = null;
    // 早上餓了：走到飼料倉旁邊吃
    const p = penInfo(a.pen);
    if (p && p.silo && st.time < 9 * 60 && Math.random() < .5 && st.feed > 0) {
      const s = p.silo;
      const cand = p.free.filter(([x, y]) => x >= s.x - 1 && x <= s.x + s.w && y >= s.y - 1 && y <= s.y + s.h);
      if (cand.length) target = pick(cand);
    }
    for (let i = 0; i < 8 && !target; i++) {
      const tx = x0 + rnd(-4, 4), ty = y0 + rnd(-4, 4);
      if (inMap(tx, ty) && animalWalkable(tx, ty, a.pen || null) && (a.pen || Math.hypot(tx - x0, ty - y0) < 5)) target = [tx, ty];
    }
    if (target) {
      const path = pathTo(a.fx, a.fy, (x, y) => x === target[0] && y === target[1], target[0], target[1], (x, y) => animalWalkable(x, y, a.pen || null));
      if (path && path.length) a._path = path.slice(0, 10);
    }
    a._wait = 2 + Math.random() * 4;
    if (!a._path) a._action = Math.random() < .4 ? 'eat' : 'stand';
  }
  tickAnim(a, dt);
}
function tickAnim(a, dt) {
  const n = { stand: 2, walk: 4, eat: 2, sleep: 1 }[a._action] || 1;
  const rate = { stand: 1.2, walk: 7, eat: 3, sleep: 1 }[a._action] || 1;
  a._ft = (a._ft || 0) + dt * rate;
  a._frame = Math.floor(a._ft) % n;
}

// ---------------------------------------------------------------- 建築工人（只是看得到的小人）
function updateBuilders(dt) {
  const st = G.st;
  const sites = st.buildings.filter(b => !b.done);
  const working = sites.length && st.time >= 8 * 60 && st.time < 17 * 60 && !st.typhoonDay;
  if (!working) { G.builders = []; return; }
  if (G.builders.length < Math.min(4, sites.length * 2)) {
    const site = sites[G.builders.length % sites.length];
    G.builders.push({ site: site.id, fx: ENTRANCE[0] + .5, fy: ENTRANCE[1] + .5, dir: 4, look: { skin: rnd(0, 3), hair: rnd(0, 3), hairc: rnd(0, 5), shirt: 3, pants: 2, acc: 1 }, _path: null, _wait: 0, frame: 0 });
  }
  for (const bd of G.builders) {
    const site = st.buildings.find(b => b.id === bd.site) || sites[0];
    if (!site) continue;
    if (bd._path) { stepAlong(bd, 2.0, dt); animate(bd, 'walk', dt); bd.swing = null; continue; }
    bd._wait -= dt;
    animate(bd, 'stand', dt);
    bd.swing = { tool: 'pick', t: .2 };
    if (bd._wait <= 0) {
      const side = rnd(0, 3);
      const tx = side === 0 ? site.x - 1 : side === 1 ? site.x + site.w : site.x + rnd(0, site.w - 1);
      const ty = side === 2 ? site.y - 1 : side === 3 ? site.y + site.h : site.y + rnd(0, site.h - 1);
      if (inMap(tx, ty) && walkable(tx, ty)) bd._path = pathTo(bd.fx, bd.fy, (x, y) => x === tx && y === ty, tx, ty);
      bd._wait = 2 + Math.random() * 3;
      const d = dirFrom(site.x + site.w / 2 - bd.fx, site.y + site.h / 2 - bd.fy);
      if (d !== null) bd.dir = d;
    }
  }
}

// ---------------------------------------------------------------- 主更新
let hourMark = -1;
export function update(dt) {
  const st = G.st;
  if (!st || G.paused) return;
  dt = Math.min(dt, 0.1);
  st.playMs += dt * 1000;
  if (st.typhoonDay) { updatePlayer(dt); updatePet(dt); return; }
  st.time += dt * D.MIN_PER_SEC;
  if (st.time >= D.DAY_END) {
    st.time = D.DAY_END;
    G.paused = true;
    emit('passOut');
    return;
  }
  const h = Math.floor(st.time / 60);
  if (h !== hourMark) { hourMark = h; emit('hour', h); }
  updatePlayer(dt);
  updatePet(dt);
  for (const w of st.workers) updateWorker(w, dt);
  for (const a of st.animals) updateAnimal(a, dt);
  updateBuilders(dt);
}
export function resetSim() { claimed.clear(); skipUntil.clear(); taskCache = null; hourMark = -1; }
