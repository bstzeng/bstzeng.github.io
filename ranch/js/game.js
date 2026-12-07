// 小小牧場主 — 遊戲狀態與規則
import * as D from './data.js';
import { findPath } from './path.js';

const N = D.N;
export const G = {
  st: null,
  ver: 0,                 // 地圖改變時 +1（柵欄、物件、建築）→ 重新計算牧場範圍
  occ: new Int16Array(N * N),
  pens: null,
  listeners: [],
  player: null,
  paused: false,
  builders: [],
};

export const key = (x, y) => x + ',' + y;
export const inMap = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];
export function on(fn) { G.listeners.push(fn); }
export function emit(type, p) { for (const f of G.listeners) f(type, p); }
export const toast = (msg, kind) => emit('toast', { msg, kind });

// ---------------------------------------------------------------- 時間
export const S = () => G.st;
export function dateInfo(day = G.st.day) {
  const d = day - 1;
  return {
    year: Math.floor(d / (D.SEASON_DAYS * 4)) + 1,
    season: Math.floor((d % (D.SEASON_DAYS * 4)) / D.SEASON_DAYS),
    dos: (d % D.SEASON_DAYS) + 1,
  };
}
export const season = () => dateInfo().season;
export function clock(t = G.st.time) {
  const h = Math.floor(t / 60) % 24, m = Math.floor(t % 60);
  return String(h).padStart(2, '0') + ':' + String(m - m % 10).padStart(2, '0');
}

// ---------------------------------------------------------------- 新遊戲
export function newGame(map, name, look) {
  const st = {
    v: 1, name, look, day: 1, time: D.DAY_START, money: 500, stamina: 100, maxStamina: 100,
    tools: Object.fromEntries(D.TOOLS.map(t => [t.id, 0])), tool: 0, water: D.CAN_CAP[0],
    inv: {}, seeds: { turnip: 6 }, selSeed: 'turnip',
    ground: [], wet: new Array(N * N).fill(0),
    objs: {}, crops: {}, lastCrop: {}, buildings: [], animals: [], workers: [], feed: 0,
    bin: {}, weather: 'sun', tomorrow: 'sun', typhoonYear: 0, typhoonDay: false,
    goals: {}, stats: { weeds: 0, earned: 0, cropKinds: {}, taskKinds: {}, typhoons: 0 },
    sched: { order: D.TASK_IDS.slice(), cat: Object.fromEntries(D.TASK_IDS.map(t => [t, D.TASKS[t].cat])), ship: true },
    candidates: [], strike: false, nextId: 1, player: { fx: HOME_WAKE[0], fy: HOME_WAKE[1], dir: 3, scene: 'home' },
    log: [], playMs: 0,
  };
  for (const row of map.ground) for (const ch of row) st.ground.push(+ch);
  for (const [k, x, y] of map.objs) {
    const o = { k };
    if (k.startsWith('edge_')) { o.k = 'edge'; o.t = k.slice(5); }
    else if (k.startsWith('tree_')) { o.k = 'tree'; o.t = k.slice(5); o.hp = 5; }
    else if (k === 'stone') { o.v = (x * 5 + y * 3) % 2; o.hp = 2; }
    else if (k === 'boulder') o.hp = 5;
    else if (k === 'stump') o.hp = 2.5;
    else if (k === 'weed') o.v = (x * 5 + y * 3) % 2;
    st.objs[key(x, y)] = o;
  }
  for (const b of map.buildings) st.buildings.push({ id: st.nextId++, kind: b.kind, x: b.x, y: b.y, w: b.w, h: b.h, done: true });
  st.candidates = makeCandidates(st);
  return st;
}

export function load(st) {
  G.st = st;
  // 舊存檔補上新欄位
  for (const t of D.TOOLS) if (st.tools[t.id] === undefined) st.tools[t.id] = 0;
  st.stats.fishKinds = st.stats.fishKinds || {};
  st.stats.dishKinds = st.stats.dishKinds || {};
  st.buff = st.buff || {};
  for (const a of st.animals) if (a.love === undefined) a.love = 0;
  if (st.pet) Object.assign(st.pet, { _path: null, _t: 0, _action: 'stand', _frame: 0, _ft: 0, _repath: 0 });
  G.ver++;
  rebuildOcc();
  G.player = { fx: st.player.fx, fy: st.player.fy, dir: st.player.dir, scene: st.player.scene || 'farm', inBed: 0, path: null, queue: [], busy: 0, action: 'stand', frame: 0, t: 0, job: null };
  for (const a of st.animals) initAnimalRuntime(a);
  for (const w of st.workers) initWorkerRuntime(w);
  G.builders = [];
}

// 屋裡：起床的位置（床邊）
export const HOME_WAKE = [2.5, 2.4];

// ---------------------------------------------------------------- 地圖查詢
export const idx = (x, y) => y * N + x;
export const ground = (x, y) => G.st.ground[idx(x, y)];
export const objAt = (x, y) => G.st.objs[key(x, y)];
export const cropAt = (x, y) => G.st.crops[key(x, y)];
export function buildingAt(x, y) {
  if (!inMap(x, y)) return null;
  const i = G.occ[idx(x, y)];
  return i ? G.st.buildings.find(b => b.id === i) : null;
}
export function rebuildOcc() {
  G.occ.fill(0);
  for (const b of G.st.buildings) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (inMap(x, y)) G.occ[idx(x, y)] = b.id;
  G.ver++;
}
const SOLID = new Set(['tree', 'edge', 'stump', 'stone', 'boulder', 'fence']);
export function walkable(x, y) {
  if (!inMap(x, y)) return false;
  if (ground(x, y) === 4) return false;
  const o = objAt(x, y);
  if (o && SOLID.has(o.k)) return false;
  const b = buildingAt(x, y);
  if (b && !(b.kind === 'greenhouse' && b.done)) return false;
  return true;
}
export function animalWalkable(x, y, pen) {
  if (!walkable(x, y)) return false;
  const o = objAt(x, y);
  if (o && o.k === 'gate') return false;
  if (pen && penAt(x, y) !== pen) return false;
  return true;
}
export function inGreenhouse(x, y) {
  const b = buildingAt(x, y);
  return b && b.kind === 'greenhouse' && b.done;
}
export function edgeDist(x, y) { return Math.min(x, y, N - 1 - x, N - 1 - y); }

// ---------------------------------------------------------------- 牧場（柵欄圍起來的範圍）
export function pens() {
  if (G.pens && G.pens.ver === G.ver) return G.pens;
  const lab = new Int16Array(N * N);
  const list = [];
  const isWall = (x, y) => { const o = objAt(x, y); return o && (o.k === 'fence' || o.k === 'gate'); };
  let id = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (lab[idx(x, y)] || isWall(x, y)) continue;
    id++;
    const tiles = [];
    let open = false;
    const st = [[x, y]];
    lab[idx(x, y)] = id;
    while (st.length) {
      const [cx, cy] = st.pop();
      tiles.push([cx, cy]);
      if (cx === 0 || cy === 0 || cx === N - 1 || cy === N - 1) open = true;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (!inMap(nx, ny) || lab[idx(nx, ny)] || isWall(nx, ny)) continue;
        lab[idx(nx, ny)] = id;
        st.push([nx, ny]);
      }
    }
    if (open || tiles.length > 500) { for (const [tx, ty] of tiles) lab[idx(tx, ty)] = -1; id--; continue; }
    const pen = { id, tiles, area: 0, barn: false, silo: false, free: [] };
    for (const [tx, ty] of tiles) {
      const b = buildingAt(tx, ty);
      if (b && b.done && b.kind === 'barn') pen.barn = true;
      if (b && b.kind === 'silo') pen.silo = b;
      if (walkable(tx, ty) && ground(tx, ty) !== 4) { pen.area++; pen.free.push([tx, ty]); }
    }
    list.push(pen);
  }
  for (let i = 0; i < lab.length; i++) if (lab[i] < 0) lab[i] = 0;
  G.pens = { ver: G.ver, lab, list };
  return G.pens;
}
export function penAt(x, y) { return inMap(x, y) ? pens().lab[idx(x, y)] : 0; }
export function penInfo(id) { return pens().list.find(p => p.id === id); }
export function animalSpace(a) { return D.ANIMALS[a.sp].area * (a.baby ? 0.5 : 1); }
export function penUsed(id) {
  let u = 0;
  for (const a of G.st.animals) if (a.pen === id) u += animalSpace(a) + (a.preg ? D.ANIMALS[a.sp].area * 0.5 : 0);
  return u;
}
export function penFree(id) { const p = penInfo(id); return p ? p.area - penUsed(id) : 0; }

// ---------------------------------------------------------------- 背包
export const inv = (id) => G.st.inv[id] || 0;
export function addItem(id, n = 1) {
  G.st.inv[id] = (G.st.inv[id] || 0) + n;
  if (G.st.inv[id] <= 0) delete G.st.inv[id];
}
export function feedCap() { return G.st.buildings.filter(b => b.kind === 'silo' && b.done).length * D.SILO_CAP; }
export function depositFeed(item, max = Infinity) {
  const per = item === 'hay' ? 1 : (D.CROPS[item]?.feed || 0);
  if (!per) return 0;
  let n = 0;
  while (inv(item) > 0 && G.st.feed + per <= feedCap() && n < max) { addItem(item, -1); G.st.feed += per; n++; }
  return n;
}
export function spend(m) {
  if (G.st.money < m) return false;
  G.st.money -= m;
  emit('money', -m);
  return true;
}

// ---------------------------------------------------------------- 工具
export const toolTier = (id) => G.st.tools[id];
export function toolCost(id) {
  const thrift = G.st.buff && (G.st.buff.thrift || G.st.buff.both) ? .5 : 1;
  return D.TOOLS.find(t => t.id === id).cost * D.TIER_COST_MUL[toolTier(id)] * thrift;
}
export function areaTiles(tool, tx, ty, px, py) {
  const tier = D.AREA_TOOLS.includes(tool) ? toolTier(tool) : 0;
  if (tier === 0) return [[tx, ty]];
  if (tier === 2) {
    const out = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inMap(tx + dx, ty + dy)) out.push([tx + dx, ty + dy]);
    return out;
  }
  const dx = tx + .5 - px, dy = ty + .5 - py;
  let sx = 0, sy = 0;
  if (Math.abs(dx) >= Math.abs(dy)) sx = dx >= 0 ? 1 : -1; else sy = dy >= 0 ? 1 : -1;
  return [0, 1, 2].map(i => [tx + sx * i, ty + sy * i]).filter(([x, y]) => inMap(x, y));
}

// 這一格用這個工具能做什麼？回傳動作名稱或 null
export function tileAction(tool, x, y, who = 'player') {
  if (!inMap(x, y)) return null;
  const o = objAt(x, y), c = cropAt(x, y), g = ground(x, y), b = buildingAt(x, y);
  if (o && (o.k === 'egg' || o.k === 'truffle')) return 'collect';
  if (b && !(b.kind === 'greenhouse' && b.done)) return null;
  switch (tool) {
    case 'hoe':
      if (g === 0 && !o && !c) return 'till';
      return null;
    case 'can':
      if (g === 4) return 'refill';
      if (g === 1 && !G.st.wet[idx(x, y)] && (who !== 'player' || G.st.water > 0)) return 'water';
      if (g === 1 && G.st.water <= 0 && who === 'player') return 'empty';
      return null;
    case 'seeds':
      if (g === 1 && !c && !o) return 'plant';
      return null;
    case 'sickle':
      if (o && o.k === 'weed') return 'cut';
      if (c && c.dead) return 'clearcrop';
      if (c && ripe(c)) return 'harvest';
      return null;
    case 'axe':
      if (o && (o.k === 'tree' || o.k === 'stump' || o.k === 'branch')) return 'chop';
      return null;
    case 'rod':
      if (g === 4) return 'fish';
      return null;
    case 'pick':
      if (o && (o.k === 'stone' || o.k === 'boulder')) return 'mine';
      if (!o && !c && (g === 1 || g === 3)) return 'unground';
      return null;
  }
  return null;
}

export function ripe(c) { return !c.dead && c.age >= D.CROPS[c.c].grow; }
export function cropStage(c) {
  if (c.dead) return -1;
  const g = D.CROPS[c.c].grow;
  if (c.age >= g) return 4;
  if (c.age <= 0) return 0;
  return Math.min(3, 1 + Math.floor((c.age / g) * 3));
}
export function cropInSeason(id, x, y) {
  return D.CROPS[id].seasons.includes(season()) || inGreenhouse(x, y);
}

// 套用一個動作（玩家或員工都走這裡）。回傳是否真的做了。
export function applyAction(act, x, y, who = 'player', bag = null) {
  const st = G.st;
  const k = key(x, y);
  const o = st.objs[k], c = st.crops[k];
  const give = (item, n = 1) => {
    if (bag && who !== 'player') bag[item] = (bag[item] || 0) + n;
    else addItem(item, n);
    emit('gain', { item, n, x, y, who });
  };
  switch (act) {
    case 'till':
      st.ground[idx(x, y)] = 1; emit('sfx', 'till'); return true;
    case 'refill':
      st.water = D.CAN_CAP[toolTier('can')]; emit('sfx', 'refill'); if (who === 'player') toast('水壺裝滿了（' + st.water + '）'); return true;
    case 'water':
      if (who === 'player') { if (st.water <= 0) return false; st.water--; }
      st.wet[idx(x, y)] = 1; emit('sfx', 'water'); return true;
    case 'plant': {
      const sid = who === 'player' ? st.selSeed : (st.lastCrop[k] || null);
      if (!sid || !(st.seeds[sid] > 0)) { if (who === 'player') emit('needSeeds'); return false; }
      if (!cropInSeason(sid, x, y)) { if (who === 'player') toast(D.CROPS[sid].name + '這個季節不能種（' + D.CROPS[sid].seasons.map(s => D.SEASONS[s]).join('、') + '）', 'bad'); return false; }
      st.seeds[sid]--;
      st.crops[k] = { c: sid, age: 0 };
      emit('sfx', 'plant');
      return true;
    }
    case 'cut':
      delete st.objs[k]; give('hay'); st.stats.weeds++; G.ver++; emit('sfx', 'cut'); return true;
    case 'clearcrop':
      delete st.crops[k]; emit('sfx', 'cut'); return true;
    case 'harvest': {
      if (!c || !ripe(c)) return false;
      const cd = D.CROPS[c.c];
      give(c.c, cd.yield || 1);
      st.stats.cropKinds[c.c] = 1;
      completeGoal('g1');
      if (cd.regrow) c.age = cd.grow - cd.regrow;
      else { st.lastCrop[k] = c.c; delete st.crops[k]; }
      emit('sfx', 'harvest');
      return true;
    }
    case 'fish':
      emit('fish', { x, y });
      return true;
    case 'collect': {
      if (!o) return false;
      give(o.q && D.GOOD[o.k] ? D.GOOD[o.k] : o.k);
      delete st.objs[k];
      G.ver++;
      emit('sfx', 'pop');
      return true;
    }
    case 'chop': {
      if (!o) return false;
      if (o.k === 'branch') { delete st.objs[k]; give('wood'); G.ver++; emit('sfx', 'chop'); return true; }
      o.hp -= who === 'player' ? D.TIER_POWER[toolTier('axe')] : D.TIER_POWER[toolTier('axe')];
      emit('sfx', 'chop');
      emit('shake', { x, y });
      if (o.hp <= 0) {
        if (o.k === 'tree') { st.objs[k] = { k: 'stump', hp: 2.5 }; give('wood', 4); if (o.t === 'fruit' && season() < 3) give('hay', 1); }
        else { delete st.objs[k]; give('wood', 2); }
        G.ver++;
        emit('sfx', 'fall');
      }
      return true;
    }
    case 'mine': {
      if (!o) return false;
      o.hp -= D.TIER_POWER[toolTier('pick')];
      emit('sfx', 'mine');
      emit('shake', { x, y });
      if (o.hp <= 0) {
        delete st.objs[k];
        give('stone', o.k === 'boulder' ? 5 : 1);
        G.ver++;
        emit('sfx', 'break');
      }
      return true;
    }
    case 'unground': {
      const g = st.ground[idx(x, y)];
      st.ground[idx(x, y)] = 0;
      if (g === 3) give('stone');
      delete st.lastCrop[k];
      emit('sfx', 'mine');
      return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------- 玩家
export function playerTile() { return [Math.floor(G.player.fx), Math.floor(G.player.fy)]; }
export function pathTo(fx, fy, goalTest, hx, hy, pass = walkable) {
  const sx = Math.floor(fx), sy = Math.floor(fy);
  if (goalTest(sx, sy)) return [];
  return findPath(N, pass, sx, sy, goalTest, hx, hy);
}
export const near = (fx, fy, x, y, r = 1.6) => Math.hypot(fx - (x + .5), fy - (y + .5)) <= r;
export function adjacentGoal(x, y) {
  return (tx, ty) => walkable(tx, ty) && Math.max(Math.abs(tx - x), Math.abs(ty - y)) <= 1 && !(tx === x && ty === y && !walkable(x, y));
}

// 把工作排進玩家的佇列
export function queueJob(job, replace = true) {
  const p = G.player;
  if (replace) { p.queue = []; p.job = null; p.path = null; }
  p.queue.push(job);
}
export function cancelJobs() {
  const p = G.player;
  p.queue = []; p.job = null; p.path = null;
}

// ---------------------------------------------------------------- 動物
export function initAnimalRuntime(a) {
  a._path = null; a._t = Math.random() * 3; a._action = 'stand'; a._frame = 0; a._ft = 0; a._wait = Math.random() * 3;
}
export function animalVariant(a) {
  if (a.baby) return 'baby';
  if (a.sp === 'sheep' && !(a.prod)) return 'sheared';
  return 'adult';
}
export function addAnimal(sp, sex, penId, opts = {}) {
  const st = G.st;
  const pen = penInfo(penId);
  if (!pen) return null;
  const free = pen.free.filter(([x, y]) => animalWalkable(x, y));
  const [x, y] = pick(free.length ? free : pen.free);
  const used = new Set(st.animals.map(a => a.name));
  let name = pick(D.ANIMAL_NAMES);
  for (let i = 0; i < 10 && used.has(name); i++) name = pick(D.ANIMAL_NAMES);
  const a = {
    id: st.nextId++, sp, sex, name, age: opts.baby ? 0 : 10, baby: !!opts.baby, mood: opts.baby ? 70 : 60,
    hunger: 0, sick: false, preg: 0, love: 0, prod: sp === 'sheep' && !opts.baby, woolDays: 0, brushed: false, petted: false,
    fx: x + .5, fy: y + .5, dir: rnd(0, 7), pen: penId,
  };
  if (opts.x !== undefined) { a.fx = opts.x; a.fy = opts.y; }
  initAnimalRuntime(a);
  st.animals.push(a);
  return a;
}
export function animalPrice(a) {
  const d = D.ANIMALS[a.sp];
  const base = a.baby ? d.sellBaby : d.sell;
  return Math.round(base * (0.6 + a.mood / 250) * (1 + (a.love || 0) * 0.05) * (a.sick ? 0.5 : 1));
}
export function sellAnimal(a) {
  const st = G.st;
  const p = animalPrice(a);
  st.animals = st.animals.filter(x => x !== a);
  st.money += p;
  emit('money', p);
  emit('sfx', 'coin');
  toast('賣掉了 ' + a.name + '，得到 ' + p + ' 元');
}
// 好感度（0～10 顆心）：摸摸、刷毛、吃飽會慢慢增加；餓肚子、生病會掉
export function addLove(a, n) {
  const before = Math.floor(a.love || 0);
  a.love = Math.max(0, Math.min(D.LOVE_MAX, (a.love || 0) + n));
  if (Math.floor(a.love) > before && a.love >= D.LOVE_MAX) toast('💖 ' + a.name + '的好感滿了！之後產品一定是優質的');
  checkGoals();
}
const rollGood = (a) => Math.random() < D.goodChance(a.love);
export function productOf(a, base) { return a.prodQ && D.GOOD[base] ? D.GOOD[base] : base; }

export function canBreed(a) {
  if (a.baby || a.sex !== 'f' || a.preg || a.sick) return '只有健康、沒懷孕的成年母' + D.ANIMALS[a.sp].name + '可以配種';
  const male = G.st.animals.find(b => b.sp === a.sp && b.sex === 'm' && !b.baby && b.pen === a.pen);
  if (!male) return '同一個牧場裡要有一隻成年公' + D.ANIMALS[a.sp].name;
  if (penFree(a.pen) < D.ANIMALS[a.sp].area * 0.5) return '牧場空間不夠養寶寶，先把柵欄圍大一點';
  return null;
}
export function animalAct(a, act) {
  const st = G.st;
  const d = D.ANIMALS[a.sp];
  switch (act) {
    case 'pet':
      if (a.petted) return toast(a.name + '今天已經摸過了');
      a.petted = true; a.mood = Math.min(100, a.mood + 6); addLove(a, .5); emit('sfx', 'love'); emit('heart', a); return;
    case 'brush': {
      if (a.brushed && !(a.sp === 'sheep' && a.prod && !a.baby)) return toast(a.name + '今天已經刷過了');
      if (!a.brushed) { a.brushed = true; a.mood = Math.min(100, a.mood + D.BRUSH_MOOD[toolTier('brush')]); addLove(a, .5); }
      emit('sfx', 'brush'); emit('heart', a);
      if (a.sp === 'sheep' && a.prod && !a.baby && !a.sick) { const it = productOf(a, 'wool'); a.prod = false; a.prodQ = false; a.woolDays = 0; addItem(it); emit('gain', { item: it, n: 1, x: a.fx, y: a.fy }); }
      return;
    }
    case 'milk':
      if (!(a.sp === 'cow' && a.prod)) return;
      { const it = productOf(a, 'milk'); a.prod = false; a.prodQ = false; addItem(it); emit('gain', { item: it, n: 1, x: a.fx, y: a.fy }); emit('sfx', 'milk'); }
      return;
    case 'medicine':
      if (!a.sick) return;
      if (inv('medicine') <= 0) return toast('背包裡沒有動物藥，可以到商店買', 'bad');
      addItem('medicine', -1); a.sick = false; a.hunger = 0; emit('sfx', 'heal'); toast(a.name + '吃了藥，好多了'); return;
    case 'breed': {
      const why = canBreed(a);
      if (why) return toast(why, 'bad');
      if (inv('breed') <= 0) return toast('背包裡沒有配種劑', 'bad');
      addItem('breed', -1);
      a.preg = d.preg;
      emit('sfx', 'love');
      toast(a.name + '開始' + d.pregWord + '了！' + d.preg + ' 天後會有寶寶');
      return;
    }
    case 'sell':
      sellAnimal(a); return;
  }
}

// ---------------------------------------------------------------- 員工
export function initWorkerRuntime(w) {
  w._task = null; w._path = null; w._timer = 0; w._bag = {}; w._water = D.CAN_CAP[toolTier('can')]; w._action = 'stand'; w._frame = 0; w._ft = 0; w._on = false;
}
export function randomLook() {
  return { skin: rnd(0, 3), hair: rnd(0, 3), hairc: rnd(0, 5), shirt: rnd(0, 5), pants: rnd(0, 3), acc: rnd(0, 3) };
}
export function makeCandidates(st) {
  const used = new Set(st.workers.map(w => w.name));
  const out = [];
  for (let i = 0; i < 3; i++) {
    let name = pick(D.NAMES);
    for (let k = 0; k < 20 && (used.has(name) || out.some(o => o.name === name)); k++) name = pick(D.NAMES);
    out.push({ name, look: randomLook(), wage: rnd(D.WAGE_MIN / 10, D.WAGE_MAX / 10) * 10 });
  }
  return out;
}
export const ENTRANCE = [19, 18];
export function hire(c) {
  const st = G.st;
  if (st.workers.length >= D.MAX_WORKERS) return toast('最多只能雇 ' + D.MAX_WORKERS + ' 個人', 'bad');
  const w = { id: st.nextId++, name: c.name, look: c.look, wage: c.wage, fx: ENTRANCE[0] + .5, fy: ENTRANCE[1] + .5, dir: 4, hiredDay: st.day };
  initWorkerRuntime(w);
  st.workers.push(w);
  st.candidates = st.candidates.filter(x => x !== c);
  // 上班時間雇人：今天的薪水先付，立刻上工
  if (st.time < D.WORK_END && !st.typhoonDay) {
    if (st.money >= w.wage) { st.money -= w.wage; emit('money', -w.wage); w._on = true; w.paidDay = st.day; }
    else toast(c.name + '今天的薪水你付不出來，明天才會來上班', 'bad');
  }
  completeGoal('g4');
  emit('sfx', 'coin');
  toast('雇用了 ' + c.name + '（日薪 ' + c.wage + ' 元）');
}
export function fire(w) {
  G.st.workers = G.st.workers.filter(x => x !== w);
  toast(w.name + ' 離開了農場');
}

// ---------------------------------------------------------------- 建造
export function buildCost(kind, rush = false) {
  const b = D.BUILDINGS[kind] || D.SMALL_BUILD[kind];
  const lackW = Math.max(0, (b.wood || 0) - inv('wood'));
  const lackS = Math.max(0, (b.stone || 0) - inv('stone'));
  const base = b.money || 0;
  return { money: base + (rush ? base : 0) + (lackW + lackS) * D.MAT_PRICE, useW: (b.wood || 0) - lackW, useS: (b.stone || 0) - lackS, lackW, lackS, base };
}
export function canPlace(kind, x, y, ignore = null) {
  const b = D.BUILDINGS[kind];
  const w = b ? b.w : 1, h = b ? b.h : 1;
  for (let ty = y; ty < y + h; ty++) for (let tx = x; tx < x + w; tx++) {
    if (!inMap(tx, ty) || edgeDist(tx, ty) < 2) return false;
    const g = ground(tx, ty);
    if (g === 4) return false;
    const o = objAt(tx, ty);
    if (o && o.k !== 'weed') return false;
    const bb = buildingAt(tx, ty);
    if (bb && bb !== ignore) return false;
    if (cropAt(tx, ty) && kind !== 'greenhouse') return false;
    if (kind === 'path' && g === 3) return false;
    for (const a of G.st.animals) if (Math.floor(a.fx) === tx && Math.floor(a.fy) === ty && b) return false;
    if (b) { const [px, py] = playerTile(); if (px === tx && py === ty) return false; }
  }
  return true;
}
export function placeBuilding(kind, x, y, rush) {
  const st = G.st;
  const bd = D.BUILDINGS[kind];
  const cost = buildCost(kind, rush);
  if (!canPlace(kind, x, y)) return toast('這裡不能蓋', 'bad');
  if (!spend(cost.money)) return toast('錢不夠（需要 ' + cost.money + ' 元）', 'bad');
  addItem('wood', -cost.useW); addItem('stone', -cost.useS);
  for (let ty = y; ty < y + bd.h; ty++) for (let tx = x; tx < x + bd.w; tx++) {
    const o = objAt(tx, ty);
    if (o) delete st.objs[key(tx, ty)];
  }
  st.buildings.push({ id: st.nextId++, kind, x, y, w: bd.w, h: bd.h, done: false, days: rush ? D.RUSH_DAYS : D.BUILD_DAYS, total: rush ? D.RUSH_DAYS : D.BUILD_DAYS, rush, paid: cost.money, wood: bd.wood, stone: bd.stone });
  rebuildOcc();
  emit('sfx', 'build');
  toast('建築公司接下了「' + bd.name + '」，' + (rush ? D.RUSH_DAYS : D.BUILD_DAYS) + ' 天後完工');
}
export function rushBuilding(b) {
  if (b.done || b.rush) return;
  const extra = D.BUILDINGS[b.kind].money;
  if (!spend(extra)) return toast('加急要多付 ' + extra + ' 元', 'bad');
  b.rush = true;
  b.days = Math.min(b.days, D.RUSH_DAYS);
  b.total = Math.max(b.total - (D.BUILD_DAYS - D.RUSH_DAYS), b.days);
  toast('加急了！剩 ' + b.days + ' 天');
}
export function placeSmall(kind, x, y) {
  const st = G.st;
  if (!canPlace(kind, x, y)) return false;
  const c = buildCost(kind);
  if (!spend(c.money)) { toast('錢不夠', 'bad'); return false; }
  addItem('wood', -c.useW); addItem('stone', -c.useS);
  if (kind === 'path') { st.ground[idx(x, y)] = 3; delete st.objs[key(x, y)]; }
  else st.objs[key(x, y)] = { k: kind };
  G.ver++;
  emit('sfx', 'place');
  return true;
}
export function removeAt(x, y) {
  const st = G.st;
  const b = buildingAt(x, y);
  if (b) {
    if (b.kind === 'farmhouse') return toast('農舍不能拆', 'bad');
    if (b.kind === 'bin') return toast('出貨箱不能拆', 'bad');
    const bd = D.BUILDINGS[b.kind];
    if (b.kind === 'silo' && st.buildings.filter(x2 => x2.kind === 'silo' && x2.done).length <= 1 && st.feed > 0) return toast('這是最後一座飼料倉，裡面還有飼料，不能拆', 'bad');
    st.buildings = st.buildings.filter(x2 => x2 !== b);
    const refund = Math.floor((b.done ? bd.money : (b.paid || bd.money)) / 2);
    st.money += refund;
    addItem('wood', Math.floor((bd.wood || 0) / 2));
    addItem('stone', Math.floor((bd.stone || 0) / 2));
    st.feed = Math.min(st.feed, feedCap());
    rebuildOcc();
    emit('sfx', 'break');
    toast('拆掉了' + bd.name + '，退還 ' + refund + ' 元和一半材料');
    return true;
  }
  const o = objAt(x, y);
  if (o && (o.k === 'fence' || o.k === 'gate')) {
    delete st.objs[key(x, y)];
    addItem('wood', o.k === 'gate' ? 1 : 0);
    G.ver++;
    emit('sfx', 'break');
    return true;
  }
  if (ground(x, y) === 3) { st.ground[idx(x, y)] = 0; G.ver++; emit('sfx', 'break'); return true; }
  return false;
}
export function moveBuilding(b, x, y) {
  if (b.kind === 'farmhouse') return false;
  if (!canPlace(b.kind, x, y, b)) return false;
  for (let ty = y; ty < y + b.h; ty++) for (let tx = x; tx < x + b.w; tx++) delete G.st.objs[key(tx, ty)];
  b.x = x; b.y = y;
  rebuildOcc();
  emit('sfx', 'place');
  return true;
}

// ---------------------------------------------------------------- 目標
export function goalProgress(g) {
  const st = G.st;
  switch (g.stat) {
    case 'weeds': return st.stats.weeds;
    case 'earned': return st.stats.earned;
    case 'animals': return st.animals.length;
    case 'cropKinds': return Object.keys(st.stats.cropKinds).length;
    case 'workers': return st.workers.length;
    case 'taskKinds': return Object.keys(st.stats.taskKinds).length;
    case 'goldTools': return Object.values(st.tools).filter(t => t === 2).length;
    case 'money': return st.money;
    case 'fishKinds': return Object.keys(st.stats.fishKinds || {}).length;
    case 'dishKinds': return Object.keys(st.stats.dishKinds || {}).length;
    case 'maxLove': return Math.floor(st.animals.reduce((m, a) => Math.max(m, a.love || 0), 0));
    case 'petLove': return Math.floor(st.pet ? st.pet.love : 0);
  }
  return st.goals[g.id] ? 1 : 0;
}
export function completeGoal(id) {
  const st = G.st;
  if (st.goals[id]) return;
  const g = D.GOALS.find(x => x.id === id);
  st.goals[id] = st.day;
  const r = g.reward || {};
  if (r.money) { st.money += r.money; }
  for (const k of ['hay', 'breed', 'medicine']) if (r[k]) addItem(k, r[k]);
  emit('goal', g);
  emit('sfx', 'fanfare');
}
export function checkGoals() {
  for (const g of D.GOALS) if (!G.st.goals[g.id] && g.need && goalProgress(g) >= g.need) completeGoal(g.id);
}
export function unlocked(kind) {
  const u = D.BUILDINGS[kind]?.unlock;
  return !u || !!G.st.goals[u];
}

// ---------------------------------------------------------------- 天氣
function rollWeather(day) {
  const st = G.st;
  const di = dateInfo(day);
  if (di.year >= 2 && di.season === 1 && st.typhoonYear < di.year && di.dos >= 2 && Math.random() < 0.14) {
    st.typhoonYear = di.year;
    return 'typhoon';
  }
  const r = Math.random();
  if (di.season === 3) return r < 0.35 ? 'snow' : 'sun';
  const rain = [0.25, 0.2, 0.22][di.season];
  return r < rain ? 'rain' : 'sun';
}
export const WEATHER_ZH = { sun: '晴天', rain: '下雨', snow: '下雪', typhoon: '颱風' };
export const WEATHER_ICON = { sun: '☀️', rain: '🌧️', snow: '❄️', typhoon: '🌀' };

// ---------------------------------------------------------------- 換日
export function endDay(passedOut = false) {
  const st = G.st;
  const sum = { day: st.day, income: 0, sold: [], births: [], done: [], notes: [], passedOut };
  // 1. 出貨箱結算
  for (const [id, n] of Object.entries(st.bin)) {
    const p = D.ITEMS[id].sell * n;
    sum.income += p;
    sum.sold.push([id, n, p]);
  }
  st.money += sum.income;
  st.stats.earned += sum.income;
  st.bin = {};
  // 2. 作物生長（昨天有澆水或在溫室）
  for (const [k, c] of Object.entries(st.crops)) {
    if (c.dead) continue;
    const [x, y] = k.split(',').map(Number);
    if (st.wet[idx(x, y)]) c.age++;
  }
  st.wet.fill(0);
  if (passedOut) {
    const lose = Math.min(500, Math.floor(st.money * 0.1));
    st.money -= lose;
    sum.notes.push('半夜累倒了，醫藥費 ' + lose + ' 元');
  }
  // 料理的效果只到今天
  st.buff = {};
  // 寵物：今天沒摸會有點失落；好感夠的話明天可能叼東西回來
  if (st.pet) {
    const pt = st.pet;
    if (!pt.petted) pt.love = Math.max(0, pt.love - .2);
    pt.petted = false;
    pt.gift = null;
    if (pt.love >= 2 && Math.random() < .3 + pt.love * .04) {
      const pool = D.PET_GIFTS.filter(([id]) => id !== 'truffle' || pt.love >= 6);
      let r = Math.random() * pool.reduce((t, g) => t + g[1], 0);
      for (const [id, w] of pool) { r -= w; if (r <= 0) { pt.gift = id; break; } }
    }
  }
  // 3. 動物：長大、懷孕倒數、自然懷孕
  for (const a of st.animals.slice()) {
    const d = D.ANIMALS[a.sp];
    a.age++;
    a.brushed = false; a.petted = false;
    if (a.baby && a.age >= d.grow) { a.baby = false; a.mood = Math.max(a.mood, 60); sum.notes.push(a.name + '長大了'); if (a.sp === 'sheep') a.prod = true; }
    if (a.preg > 0) {
      a.preg--;
      if (a.preg <= 0) {
        if (penFree(a.pen) >= d.area * 0.5 - 0.01 + 0) {
          const baby = addAnimal(a.sp, Math.random() < .5 ? 'f' : 'm', a.pen, { baby: true, x: a.fx + .3, y: a.fy + .3 });
          if (baby) { sum.births.push(baby); completeGoal('g6'); }
        } else { a.preg = 1; sum.notes.push(a.name + '的牧場太擠，寶寶晚一天出生'); }
      }
    } else if (!a.baby && a.sex === 'f' && !a.sick && a.mood >= 60 && !canBreed(a)) {
      const chance = 0.04 + Math.max(0, a.mood - 60) / 400;
      if (Math.random() < chance) { a.preg = d.preg; sum.notes.push(a.name + '自然' + d.pregWord + '了！'); }
    }
  }
  // 4. 換天
  st.day++;
  st.time = D.DAY_START;
  st.stamina = passedOut ? Math.round(st.maxStamina * .5) : st.maxStamina;
  const prevWeather = st.weather;
  st.weather = st.tomorrow;
  st.tomorrow = rollWeather(st.day + 1);
  const di = dateInfo();
  const prev = dateInfo(st.day - 1);
  // 5. 換季：不合季節的作物枯掉
  if (di.season !== prev.season) {
    let dead = 0;
    for (const [k, c] of Object.entries(st.crops)) {
      const [x, y] = k.split(',').map(Number);
      if (!c.dead && !D.CROPS[c.c].seasons.includes(di.season) && !inGreenhouse(x, y)) { c.dead = true; dead++; }
    }
    sum.notes.push('換季了：' + D.SEASONS[di.season] + '天' + (dead ? '，' + dead + ' 株不合季節的作物枯掉了' : ''));
  }
  // 6. 建築公司進度
  for (const b of st.buildings) {
    if (b.done) continue;
    b.days--;
    if (b.days <= 0) { b.done = true; sum.done.push(b); completeGoal('g7'); }
  }
  rebuildOcc();
  // 7. 颱風過後
  if (prevWeather === 'typhoon') typhoonAftermath(sum);
  st.typhoonDay = st.weather === 'typhoon';
  // 8. 早上：下雨澆水、灑水器、溫室
  morning(sum);
  // 9. 雜草長出來
  if (di.season !== 3) spawnWeeds(6 + rnd(0, 4));
  // 10. 薪水
  payWages(sum);
  st.candidates = makeCandidates(st);
  // 每天早上都在自己的床上醒來
  Object.assign(st.player, { fx: HOME_WAKE[0], fy: HOME_WAKE[1], dir: 3, scene: 'home' });
  Object.assign(G.player, { fx: HOME_WAKE[0], fy: HOME_WAKE[1], dir: 3, scene: 'home', inBed: 1.6 });
  cancelJobs();
  st.water = D.CAN_CAP[toolTier('can')];
  checkGoals();
  emit('newDay', sum);
  return sum;
}

function morning(sum) {
  const st = G.st;
  const outdoorWet = st.weather === 'rain' || st.weather === 'typhoon';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (st.ground[idx(x, y)] !== 1) continue;
    if (outdoorWet && !inGreenhouse(x, y)) st.wet[idx(x, y)] = 1;
  }
  for (const b of st.buildings) {
    if (b.kind !== 'sprinkler' || !b.done) continue;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const x = b.x + dx, y = b.y + dy;
      if (inMap(x, y) && st.ground[idx(x, y)] === 1) st.wet[idx(x, y)] = 1;
    }
  }
  // 餵食：動物自己去飼料倉吃
  const ps = pens();
  let need = 0;
  const hungry = [];
  for (const a of st.animals) {
    const d = D.ANIMALS[a.sp];
    const f = d.feed * (a.baby ? .5 : 1);
    const p = ps.list.find(pp => pp.id === a.pen);
    if (st.feed >= f && feedCap() > 0) { st.feed -= f; a.hunger = 0; a.mood = Math.min(100, a.mood + 3); a.love = Math.min(D.LOVE_MAX, (a.love || 0) + .1); }
    else { a.hunger++; a.mood = Math.max(0, a.mood - 15); a.love = Math.max(0, (a.love || 0) - .5); hungry.push(a); }
    need += f;
    if (p && p.barn) a.mood = Math.min(100, a.mood + 3);
    if ((st.weather === 'rain' || st.weather === 'snow') && !(p && p.barn)) a.mood = Math.max(0, a.mood - 4);
    if (a.hunger >= 2 && !a.sick) { a.sick = true; sum.notes.push(a.name + '餓太久生病了，要餵藥'); }
    if (a.sick) { a.mood = Math.max(0, a.mood - 5); a.love = Math.max(0, (a.love || 0) - .3); }
    // 產品
    if (a.baby || a.sick || a.hunger > 0 || st.typhoonDay) continue;
    if (d.femaleOnly && a.sex !== 'f') continue;
    if (a.sp === 'chicken' && a.mood >= 20) dropProduct(a, 'egg', rollGood(a));
    if (a.sp === 'cow' && a.mood >= 20) { if (!a.prod) a.prodQ = rollGood(a); a.prod = true; }
    if (a.sp === 'sheep') { a.woolDays++; if (a.woolDays >= d.every && !a.prod) { a.prod = true; a.prodQ = rollGood(a); } }
    if (a.sp === 'pig' && season() !== 3 && st.weather === 'sun' && Math.random() < 0.65) dropProduct(a, 'truffle', rollGood(a));
  }
  if (hungry.length) sum.notes.push('飼料倉不夠，' + hungry.length + ' 隻動物沒吃飽');
  const daily = st.animals.reduce((s, a) => s + D.ANIMALS[a.sp].feed * (a.baby ? .5 : 1), 0);
  if (st.animals.length && st.feed < daily) sum.notes.push('⚠ 飼料倉只剩 ' + st.feed + ' 份，明天不夠吃（每天要 ' + daily + ' 份）');
}

function dropProduct(a, kind, good = false) {
  const p = penInfo(a.pen);
  if (!p) return;
  const cand = p.free.filter(([x, y]) => !objAt(x, y) && !cropAt(x, y));
  if (!cand.length) return;
  const [x, y] = pick(cand);
  G.st.objs[key(x, y)] = good ? { k: kind, q: 1 } : { k: kind };
  G.ver++;
}

function spawnWeeds(n) {
  const st = G.st;
  for (let i = 0; i < n * 4 && n > 0; i++) {
    const x = rnd(4, N - 5), y = rnd(4, N - 5);
    if (st.ground[idx(x, y)] !== 0 || objAt(x, y) || buildingAt(x, y) || cropAt(x, y)) continue;
    if (Math.floor(G.player.fx) === x && Math.floor(G.player.fy) === y) continue;
    st.objs[key(x, y)] = { k: 'weed', v: rnd(0, 1) };
    n--;
  }
  G.ver++;
}

function typhoonAftermath(sum) {
  const st = G.st;
  let debris = 0, lost = 0;
  for (let i = 0; i < 200 && debris < 26; i++) {
    const x = rnd(5, N - 6), y = rnd(5, N - 6);
    if (st.ground[idx(x, y)] !== 0 || objAt(x, y) || buildingAt(x, y) || cropAt(x, y)) continue;
    st.objs[key(x, y)] = Math.random() < .55 ? { k: 'stone', v: rnd(0, 1), hp: 2 } : { k: 'branch' };
    debris++;
  }
  for (const [k, c] of Object.entries(st.crops)) {
    const [x, y] = k.split(',').map(Number);
    if (inGreenhouse(x, y)) continue;
    if (Math.random() < 0.35) { delete st.crops[k]; lost++; }
  }
  st.stats.typhoons++;
  completeGoal('g13');
  G.ver++;
  sum.notes.push('🌀 颱風過去了：地上多了 ' + debris + ' 堆石塊和斷枝，' + lost + ' 株作物被吹走了');
}

function payWages(sum) {
  const st = G.st;
  st.strike = false;
  for (const w of st.workers) { initWorkerRuntime(w); w.fx = ENTRANCE[0] + .5; w.fy = ENTRANCE[1] + .5; }
  if (!st.workers.length || st.typhoonDay) return;
  const total = st.workers.reduce((s, w) => s + w.wage, 0);
  if (st.money >= total) {
    st.money -= total;
    sum.wages = total;
    for (const w of st.workers) w.paidDay = st.day;
  } else {
    st.strike = true;
    sum.notes.push('⚠ 錢不夠付薪水（要 ' + total + ' 元），員工今天不上班');
  }
}

// ---------------------------------------------------------------- 存檔
export function serialize() {
  const st = G.st;
  st.player.fx = G.player.fx; st.player.fy = G.player.fy; st.player.dir = G.player.dir; st.player.scene = G.player.scene;
  return JSON.stringify(st, (k, v) => (k.startsWith('_') ? undefined : v));
}
