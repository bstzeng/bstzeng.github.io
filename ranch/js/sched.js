// 排班：列出今天所有工作 → 依優先順序模擬員工 → 預估什麼時候做完、哪些做不完
import * as D from './data.js';
import { G, objAt, cropAt, ripe, inMap, edgeDist, ground, idx, inv, feedCap, cropInSeason, key, ENTRANCE, walkable } from './game.js';

const N = D.N;

export function genTasks() {
  const st = G.st;
  const T = Object.fromEntries(D.TASK_IDS.map(t => [t, []]));
  const rainy = st.weather === 'rain' || st.weather === 'typhoon';
  // 田
  const seedsLeft = { ...st.seeds };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (ground(x, y) !== 1) continue;
    const c = cropAt(x, y);
    const k = key(x, y);
    if (c && !c.dead) {
      if (ripe(c)) T.harvest.push({ type: 'harvest', x, y });
      else if (!st.wet[idx(x, y)]) T.water.push({ type: 'water', x, y });
    } else if (!c && st.lastCrop[k] && !objAt(x, y)) {
      const sid = st.lastCrop[k];
      if (seedsLeft[sid] > 0 && cropInSeason(sid, x, y)) { seedsLeft[sid]--; T.replant.push({ type: 'replant', x, y }); }
    }
  }
  if (rainy) T.water = T.water.filter(t => G.st.buildings.some(b => b.kind === 'greenhouse' && b.done && t.x >= b.x && t.x < b.x + b.w && t.y >= b.y && t.y < b.y + b.h));
  // 物件
  for (const [k, o] of Object.entries(st.objs)) {
    const [x, y] = k.split(',').map(Number);
    if (o.k === 'egg' || o.k === 'truffle') T.collect.push({ type: 'collect', x, y });
    else if (o.k === 'weed' && edgeDist(x, y) >= 5) T.weed.push({ type: 'weed', x, y });
    else if ((o.k === 'stone' || o.k === 'boulder' || o.k === 'branch' || o.k === 'stump') && edgeDist(x, y) >= 2) T.clear.push({ type: 'clear', x, y });
    else if (o.k === 'tree' && edgeDist(x, y) >= 2) T.chop.push({ type: 'chop', x, y });
  }
  // 動物
  for (const a of st.animals) {
    const x = Math.floor(a.fx), y = Math.floor(a.fy);
    if (a.sick) T.nurse.push({ type: 'nurse', x, y, aid: a.id });
    if (!a.baby && a.prod && (a.sp === 'cow' || a.sp === 'sheep') && !a.sick) T.collect.push({ type: 'collect', x, y, aid: a.id });
    if (!a.brushed) T.brush.push({ type: 'brush', x, y, aid: a.id });
  }
  // 飼料倉
  const silo = st.buildings.find(b => b.kind === 'silo' && b.done);
  if (silo && inv('hay') > 0 && st.feed < feedCap()) T.feed.push({ type: 'feed', x: silo.x, y: silo.y + silo.h - 1, bid: silo.id });
  for (const t of D.TASK_IDS) for (const s of T[t]) { s.id = t + ':' + (s.aid ? 'a' + s.aid : s.x + ',' + s.y); s.dur = D.TASK_DUR[t]; }
  return T;
}

export function activeOrder() {
  const st = G.st;
  const out = [];
  for (const cat of ['must', 'free']) for (const t of st.sched.order) if (st.sched.cat[t] === cat) out.push(t);
  return out;
}

function nearest(list, x, y, skip) {
  let best = null, bd = Infinity;
  for (const s of list) {
    if (skip && skip.has(s.id)) continue;
    const d = Math.hypot(s.x + .5 - x, s.y + .5 - y);
    if (d < bd) { bd = d; best = s; }
  }
  return best;
}

export function pickNext(T, x, y, skip) {
  for (const t of activeOrder()) {
    const s = nearest(T[t], x, y, skip);
    if (s) return s;
  }
  return null;
}

let waterTiles = null, waterVer = -1;
export function nearestWater(x, y) {
  if (waterVer !== G.ver || !waterTiles) {
    waterTiles = [];
    for (let ty = 0; ty < N; ty++) for (let tx = 0; tx < N; tx++) {
      if (ground(tx, ty) !== 4) continue;
      let shore = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inMap(tx + dx, ty + dy) && walkable(tx + dx, ty + dy)) shore = true;
      if (shore) waterTiles.push([tx, ty]);
    }
    waterVer = G.ver;
  }
  let best = null, bd = Infinity;
  for (const [tx, ty] of waterTiles) {
    const d = Math.hypot(tx + .5 - x, ty + .5 - y);
    if (d < bd) { bd = d; best = [tx, ty]; }
  }
  return best;
}

// 模擬：回傳每個員工的時間軸、每類工作的預估完成時間、做不完的數量
export function forecast(extra = 0, withSuggest = true) {
  const st = G.st;
  const now = st.time;
  const T0 = Math.max(now, D.WORK_START), T1 = D.WORK_END;
  const T = genTasks();
  const working = st.strike || st.typhoonDay ? [] : st.workers.filter(w => w.paidDay === st.day || (!w.paidDay && false));
  const sims = working.map(w => ({ name: w.name, id: w.id, x: w._on ? w.fx : ENTRANCE[0] + .5, y: w._on ? w.fy : ENTRANCE[1] + .5, t: T0, water: w._water ?? D.CAN_CAP[st.tools.can], blocks: [] }));
  for (let i = 0; i < extra; i++) sims.push({ name: '（多雇一人）', id: -i - 1, x: ENTRANCE[0] + .5, y: ENTRANCE[1] + .5, t: T0, water: D.CAN_CAP[st.tools.can], blocks: [], virtual: true });
  const cap = D.CAN_CAP[st.tools.can];
  const done = new Set();
  const per = {};
  for (const t of D.TASK_IDS) per[t] = { total: T[t].length, done: 0, finish: null, cat: st.sched.cat[t] };
  const toMin = sec => sec * D.MIN_PER_SEC;
  const active = sims.slice();
  let guard = 0;
  while (active.length && guard++ < 20000) {
    active.sort((a, b) => a.t - b.t);
    const w = active[0];
    if (w.t >= T1) { active.shift(); continue; }
    const s = pickNext(T, w.x, w.y, done);
    if (!s) { active.shift(); continue; }
    let t = w.t;
    let x = w.x, y = w.y;
    if (s.type === 'water' && w.water <= 0) {
      const wt = nearestWater(x, y);
      if (wt) {
        t += toMin(Math.hypot(wt[0] + .5 - x, wt[1] + .5 - y) * 1.25 / D.WORKER_SPEED + D.TASK_DUR.refill);
        x = wt[0] + .5; y = wt[1] + .5;
        w.water = cap;
      }
    }
    t += toMin(Math.hypot(s.x + .5 - x, s.y + .5 - y) * 1.25 / D.WORKER_SPEED + s.dur);
    done.add(s.id);
    const blk = w.blocks[w.blocks.length - 1];
    if (t > T1) {
      // 做不完：這件不算完成
      done.delete(s.id);
      if (blk && blk.type === s.type) blk.t1 = T1; else w.blocks.push({ type: s.type, t0: w.t, t1: T1, over: true });
      w.t = T1;
      // 把這件標成「沒人做」，避免別的員工也卡在同一件
      done.add(s.id);
      per[s.type].left = (per[s.type].left || 0) + 1;
      continue;
    }
    if (blk && blk.type === s.type && Math.abs(blk.t1 - w.t) < 0.01) blk.t1 = t; else w.blocks.push({ type: s.type, t0: w.t, t1: t });
    w.t = t; w.x = s.x + .5; w.y = s.y + .5;
    if (s.type === 'water') w.water--;
    per[s.type].done++;
    per[s.type].finish = Math.max(per[s.type].finish || 0, t);
  }
  let mustLeft = 0, freeLeft = 0;
  for (const t of D.TASK_IDS) {
    const p = per[t];
    p.left = p.total - p.done;
    if (p.cat === 'must') mustLeft += p.left;
    if (p.cat === 'free') freeLeft += p.left;
  }
  const res = { sims, per, mustLeft, freeLeft, T0, T1, workers: working.length };
  if (withSuggest && mustLeft > 0) {
    res.need = null;
    for (let k = 1; k <= 6; k++) {
      const r = forecast(extra + k, false);
      if (r.mustLeft === 0) { res.need = k; break; }
    }
  }
  return res;
}
