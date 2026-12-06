// 棋盤三國：規則核心（純邏輯，不碰畫面）
import { CLASSES, GENERALS, ENEMY_CLASSES, ENEMY_GROW, ENEMY_NAMES, FACTIONS, SKILLS, STRATS, ITEMS, LEVELS } from './data.js';

export const DIRS = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const key = (x, y) => x + ',' + y;

export const TERRAIN = {
  '.': { name: '平地', cost: 1 },
  'r': { name: '石板路', cost: 1 },
  's': { name: '深雪', cost: 2, cavCost: 3, deep: true },
  't': { name: '樹林', cost: 2, cavCost: 3, def: 0.15 },
  'w': { name: '江水', block: true },
  'b': { name: '橋/船', cost: 1 },
  '^': { name: '階梯', cost: 1 },
  'x': { name: '城垛', block: true },
  'h': { name: '營帳', block: true },
  'E': { name: '撤離點', cost: 1 },
  'F': { name: '據點', cost: 1 },
};
export const OBJECT_TYPES = {
  fence: { name: '拒馬', hp: 18, wood: true },
  crate: { name: '木箱', hp: 10, wood: true },
  jar:   { name: '酒甕', hp: 8 },
  gate:  { name: '城門', hp: 45, wood: true, def: 4 },
};

// ---------- 建立戰場 ----------
export function buildBattle(levelIndex, roster) {
  const L = LEVELS[levelIndex];
  const H = L.heights.length, W = L.heights[0].length;
  const tiles = [];
  for (let y = 0; y < H; y++) {
    const row = [];
    for (let x = 0; x < W; x++) row.push({ x, y, h: +L.heights[y][x], t: L.terrain[y][x], stairDir: null });
    tiles.push(row);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = tiles[y][x];
    if (t.t !== '^') continue;
    for (const [dx, dy] of NB) {
      const n = tiles[y + dy]?.[x + dx];
      if (n && n.h === t.h + 1) { t.stairDir = [dx, dy]; break; }
    }
  }
  const st = {
    level: L, levelIndex, W, H, tiles, units: [], objects: [], chests: [],
    turn: 1, phase: 'player', uidSeq: 1, log: [],
  };
  for (const p of L.players) {
    const u = makePlayerUnit(p.id, roster[p.id]);
    place(st, u, p.x, p.y, p.f);
  }
  for (const e of L.enemies) addEnemy(st, e);
  let oid = 1;
  for (const o of L.objects || []) {
    const T = OBJECT_TYPES[o.type];
    st.objects.push({ oid: oid++, type: o.type, name: T.name, x: o.x, y: o.y, hp: T.hp, maxHp: T.hp, def: T.def || 0, alive: true, isObject: true });
  }
  for (const c of L.chests || []) st.chests.push({ ...c, taken: false });
  return st;
}

function place(st, u, x, y, f) {
  u.uid = st.uidSeq++;
  u.x = x; u.y = y; u.facing = f || 'S';
  st.units.push(u);
  return u;
}

export function rosterStats(id, r) {
  // r: { lv, exp, stats:{hp,atk,def,int,mov,sp}, equip:{weapon,armor,acc} }
  const s = { ...r.stats };
  for (const slot of ['weapon', 'armor', 'acc']) {
    const it = r.equip?.[slot] && ITEMS[r.equip[slot]];
    if (!it) continue;
    for (const k of ['hp', 'atk', 'def', 'int', 'mov', 'sp']) if (it[k]) s[k] += it[k];
  }
  return s;
}

export function makePlayerUnit(id, r) {
  const G = GENERALS[id];
  if (!r) r = newRosterEntry(id);
  const s = rosterStats(id, r);
  return {
    id, name: G.name, team: 'player', cls: G.cls, lv: r.lv, exp: r.exp,
    maxHp: s.hp, hp: s.hp, atk: s.atk, def: s.def, int: s.int, mov: s.mov, maxSp: s.sp, sp: s.sp,
    skill: G.skill, skillCd: 0, strats: [...G.strats], buffs: [], look: G.look,
    alive: true, acted: false, moved: false, isEscort: G.cls === 'escort',
  };
}

export function newRosterEntry(id) {
  const G = GENERALS[id];
  return { lv: G.lv, exp: 0, stats: { hp: G.hp, atk: G.atk, def: G.def, int: G.int, mov: G.mov, sp: G.sp }, equip: { weapon: null, armor: null, acc: null } };
}

export function addEnemy(st, e) {
  const L = st.level, fac = FACTIONS[L.faction];
  const T = ENEMY_CLASSES[e.k];
  const lv = e.lv || L.elv;
  const g = lv - 1;
  let hp = Math.round(T.hp + ENEMY_GROW.hp * g);
  if (e.boss) hp = Math.round(hp * 1.6);
  const u = {
    id: 'enemy-' + e.k, name: e.name || ENEMY_NAMES[L.faction][e.k], team: 'enemy', cls: T.cls, lv,
    maxHp: hp, hp,
    atk: Math.round(T.atk + ENEMY_GROW.atk * g + (e.boss ? 3 : 0)),
    def: Math.round(T.def + ENEMY_GROW.def * g + (e.boss ? 2 : 0)),
    int: Math.round(T.int + ENEMY_GROW.int * g), mov: T.mov,
    maxSp: T.sp, sp: T.sp, skill: null, skillCd: 0, strats: [...(T.strats || [])], buffs: [],
    look: { ...fac, weapon: T.weapon, horse: T.horse ? (L.faction === 'wei' ? '#5a4030' : '#7a5a3a') : null, beard: e.boss ? 'bushy' : 'none', boss: !!e.boss, big: !!e.boss },
    alive: true, acted: false, moved: false, boss: !!e.boss, ai: e.ai || 'charge', aiR: e.r ?? 3, provoked: false,
  };
  if (e.boss) u.look.hat = L.faction === 'yellow' ? 'yellowscarf' : 'helmet';
  // 找空位
  let x = e.x, y = e.y;
  if (!isFreeFor(st, u, x, y)) {
    const alt = nearestFree(st, u, x, y);
    if (!alt) return null;
    [x, y] = alt;
  }
  return place(st, u, x, y, e.f);
}

function isFreeFor(st, u, x, y) {
  const t = tile(st, x, y);
  if (!t || TERRAIN[t.t].block) return false;
  if (unitAt(st, x, y) || objectAt(st, x, y)) return false;
  return true;
}
function nearestFree(st, u, x, y) {
  for (let r = 1; r < 6; r++)
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.abs(dx) + Math.abs(dy) !== r) continue;
      if (isFreeFor(st, u, x + dx, y + dy)) return [x + dx, y + dy];
    }
  return null;
}

// ---------- 查詢 ----------
export const tile = (st, x, y) => st.tiles[y]?.[x];
export const unitAt = (st, x, y) => st.units.find(u => u.alive && u.x === x && u.y === y);
export const objectAt = (st, x, y) => st.objects.find(o => o.alive && o.x === x && o.y === y);
export const elev = (st, x, y) => { const t = tile(st, x, y); return t ? t.h + (t.t === '^' ? 0.5 : 0) : 0; };
export const dist = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by);
export const isAlly = (a, b) => (a.team === 'enemy') === (b.team === 'enemy');
export const terrainName = (st, t) => t.t === 's' ? ({ grass: '泥沼', castle: '泥沼', desert: '沙丘', river: '泥灘', snow: '深雪' }[st.level.theme]) : (t.t === 'b' ? (st.level.theme === 'river' ? '戰船' : '木橋') : TERRAIN[t.t].name);

export function canStep(st, ax, ay, bx, by) {
  const a = tile(st, ax, ay), b = tile(st, bx, by);
  if (!a || !b) return false;
  if (TERRAIN[b.t].block) return false;
  const dh = b.h - a.h;
  if (dh === 0) return true;
  if (Math.abs(dh) !== 1) return false;
  const lower = dh > 0 ? a : b;
  return lower.t === '^';
}

export function moveCost(u, t) {
  const T = TERRAIN[t.t];
  if (CLASSES[u.cls].cav && T.cavCost) return T.cavCost;
  return T.cost;
}

// 可移動範圍（Dijkstra）。可穿過友軍但不能停在其上；敵軍與障礙物阻擋。
export function reachable(st, u, movOverride) {
  const mov = movOverride ?? effStat(u, 'mov');
  const best = new Map();
  best.set(key(u.x, u.y), { x: u.x, y: u.y, cost: 0, prev: null });
  const open = [{ x: u.x, y: u.y, cost: 0 }];
  while (open.length) {
    open.sort((a, b) => a.cost - b.cost);
    const cur = open.shift();
    for (const [dx, dy] of NB) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!canStep(st, cur.x, cur.y, nx, ny)) continue;
      if (objectAt(st, nx, ny)) continue;
      const o = unitAt(st, nx, ny);
      if (o && !isAlly(o, u)) continue;
      const c = cur.cost + moveCost(u, tile(st, nx, ny));
      if (c > mov) continue;
      const k = key(nx, ny);
      if (best.has(k) && best.get(k).cost <= c) continue;
      best.set(k, { x: nx, y: ny, cost: c, prev: key(cur.x, cur.y) });
      open.push({ x: nx, y: ny, cost: c });
    }
  }
  // 移除被友軍佔據的格子（可經過不可停留）
  for (const [k, v] of [...best]) {
    const o = unitAt(st, v.x, v.y);
    if (o && o !== u) best.get(k).occupied = true;
  }
  return best;
}

export function pathTo(reach, x, y) {
  const out = [];
  let k = key(x, y);
  while (k) { const n = reach.get(k); if (!n) break; out.unshift([n.x, n.y]); k = n.prev; }
  return out;
}

// ---------- 狀態數值 ----------
export function effStat(u, s) {
  let v = u[s];
  for (const b of u.buffs) if (b.stat === s) v *= b.mult;
  return s === 'mov' ? Math.round(v) : v;
}

export function facingSide(def, ax, ay) {
  const [fx, fy] = DIRS[def.facing];
  const vx = ax - def.x, vy = ay - def.y;
  const dot = vx * fx + vy * fy;
  const crs = Math.abs(vx * fy - vy * fx);
  if (dot < 0 && -dot >= crs) return 'back';
  if (dot > 0 && dot >= crs) return 'front';
  return 'side';
}

export function dirTo(ax, ay, bx, by, fallback = 'S') {
  const dx = bx - ax, dy = by - ay;
  if (dx === 0 && dy === 0) return fallback;
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? 'E' : 'W';
  return dy > 0 ? 'S' : 'N';
}

// 攻擊射程（含高低差加成）
export function inAttackRange(st, u, fx, fy, tx, ty, rmin, rmax) {
  const C = CLASSES[u.cls];
  rmin = rmin ?? C.rmin; rmax = rmax ?? C.rmax;
  if (C.noAttack && rmax === 0) return false;
  const d = dist(fx, fy, tx, ty);
  let bonus = 0;
  if (u.cls === 'archer' && elev(st, fx, fy) - elev(st, tx, ty) >= 1) bonus = 1;
  return d >= rmin && d <= rmax + bonus;
}

export function targetsFrom(st, u, fx, fy, opts = {}) {
  const out = [];
  for (const v of st.units) {
    if (!v.alive || isAlly(u, v)) continue;
    if (inAttackRange(st, u, fx, fy, v.x, v.y, opts.rmin, opts.rmax)) out.push(v);
  }
  if (!opts.unitsOnly && u.team === 'player')
    for (const o of st.objects) if (o.alive && inAttackRange(st, u, fx, fy, o.x, o.y, opts.rmin, opts.rmax)) out.push(o);
  return out;
}

// ---------- 傷害計算 ----------
// 回傳 {dmg, tags, crit}；from 為攻擊者所在格（可能尚未移動）
export function physDamage(st, a, from, t, opts = {}) {
  const mult0 = opts.mult || 1;
  const atk = effStat(a, 'atk');
  if (t.isObject) {
    const dmg = Math.max(1, Math.round((atk - (t.def || 0)) * mult0));
    return { dmg, tags: [], crit: 0 };
  }
  const tt = tile(st, t.x, t.y);
  let def = effStat(t, 'def') * (1 + (TERRAIN[tt.t].def || 0));
  let base = atk - def * 0.55;
  base = Math.max(base, atk * 0.15);
  let mult = mult0;
  const tags = [];
  const dh = elev(st, from[0], from[1]) - elev(st, t.x, t.y);
  if (dh > 0) { const b = Math.min(0.4, 0.2 * Math.ceil(dh)); mult += b; tags.push(`高地 +${Math.round(b * 100)}%`); }
  else if (dh < 0 && !opts.ignoreLow) { const b = Math.min(0.3, 0.15 * Math.ceil(-dh)); mult -= b; tags.push(`仰攻 -${Math.round(b * 100)}%`); }
  if (!opts.noSide) {
    const side = facingSide(t, from[0], from[1]);
    if (side === 'back') { mult += 0.3; tags.push('背擊 +30%'); }
    else if (side === 'side') { mult += 0.1; tags.push('側擊 +10%'); }
  }
  if (TERRAIN[tt.t].def) tags.push(`樹林防禦 +15%`);
  const dmg = Math.max(1, Math.round(base * mult));
  return { dmg, tags, crit: 0.06 };
}

export function canCounter(st, def, att, attFrom) {
  if (def.isObject || !def.alive) return false;
  if (CLASSES[def.cls].noAttack) return false;
  return inAttackRange(st, def, def.x, def.y, attFrom[0], attFrom[1]);
}

// 攻擊預測
export function forecast(st, a, from, t, opts = {}) {
  const hit = physDamage(st, a, from, t, opts);
  const res = { hit, counter: null, kills: hit.dmg >= t.hp };
  if (!res.kills && !opts.noCounter && canCounter(st, t, a, from)) {
    // 反擊時防守方會轉向攻擊者，因此無背擊
    const fake = { ...a, x: from[0], y: from[1], facing: dirTo(from[0], from[1], t.x, t.y) };
    res.counter = physDamage(st, t, [t.x, t.y], fake, { noSide: true });
  }
  return res;
}

export function stratDamage(st, c, from, t, id) {
  const S = STRATS[id];
  const tt = tile(st, t.x, t.y);
  const tags = [];
  if (t.isObject) {
    if (id === 'fire' && OBJECT_TYPES[t.type].wood) return { dmg: t.hp, tags: ['木製障礙燒毀'] };
    return { dmg: Math.round(c.int * 0.8), tags };
  }
  let base = effStat(c, 'int') * 1.35 - effStat(t, 'int') * 0.45 + 6;
  let mult = 1;
  if (id === 'fire') {
    if (tt.t === 'b' && st.level.theme === 'river') { mult = 1.5; tags.push('船上起火 ×1.5'); }
    else if (tt.t === 't' || (tt.t === '.' && st.level.theme === 'grass')) { mult = 1.2; tags.push('草木助燃 ×1.2'); }
    else if (st.level.theme === 'snow') { mult = 0.6; tags.push('雪地 ×0.6'); }
  }
  if (id === 'rockfall') {
    const dh = elev(st, from[0], from[1]) - elev(st, t.x, t.y);
    mult = 0.8 + 0.3 * dh; tags.push(`落差 ${dh} 層`);
  }
  return { dmg: Math.max(1, Math.round(base * mult)), tags };
}

export function canStrat(st, c, from, t, id) {
  const S = STRATS[id];
  if (c.sp < S.cost) return false;
  const d = dist(from[0], from[1], t.x, t.y);
  if (d < S.rmin || d > S.rmax) return false;
  if (S.target === 'ally') return !t.isObject && isAlly(c, t) && t.alive;
  if (t.isObject) return id === 'fire' && t.alive;
  if (isAlly(c, t)) return false;
  if (S.needHigh && elev(st, from[0], from[1]) <= elev(st, t.x, t.y)) return false;
  if (id === 'fire' && tile(st, t.x, t.y).t === 'w') return false;
  return true;
}

export function healAmount(c) { return Math.round(effStat(c, 'int') * 0.9 + 10); }

// ---------- 經驗 ----------
export function expFor(u, t, killed) {
  if (u.team !== 'player') return 0;
  let e = 10 + 4 * ((t.lv || u.lv) - u.lv);
  e = Math.max(3, Math.min(30, e));
  if (t.isObject) e = 2;
  if (killed && !t.isObject) e += t.boss ? 50 : 25;
  return e;
}

export function levelUp(u, id) {
  const G = GENERALS[id];
  const r = () => (Math.random() < 0.5 ? 1 : 0);
  const gains = { hp: G.grow.hp + r(), atk: G.grow.atk + r(), def: G.grow.def + r(), int: G.grow.int + (G.grow.int ? r() : 0) };
  return gains;
}

// ---------- 回合 ----------
export function startPhase(st, team) {
  st.phase = team;
  for (const u of st.units) {
    if (!u.alive) continue;
    if ((team === 'player') !== (u.team !== 'enemy')) continue;
    u.acted = false; u.moved = false;
    u.buffs = u.buffs.map(b => ({ ...b, turns: b.turns - 1 })).filter(b => b.turns > 0);
    if (u.skillCd > 0) u.skillCd--;
    if (u.maxSp > 0) u.sp = Math.min(u.maxSp, u.sp + 1);
  }
}

export function checkOutcome(st) {
  const L = st.level, g = L.goal;
  const players = st.units.filter(u => u.alive && u.team === 'player' && !u.isEscort);
  const lord = st.units.find(u => u.id === 'liubei');
  if (lord && !lord.alive) return { result: 'lose', why: '劉備撤退了' };
  if (!players.length) return { result: 'lose', why: '我軍全數撤退' };
  if (g.type === 'escort') {
    const e = st.units.find(u => u.isEscort);
    if (!e.alive) return { result: 'lose', why: '阿斗母子落入敵手' };
    if (tile(st, e.x, e.y).t === 'E') return { result: 'win' };
  }
  const enemies = st.units.filter(u => u.alive && u.team === 'enemy');
  const pending = (L.events || []).some(ev => ev.type === 'spawn' && !ev.done);
  if (!enemies.length && !pending) return { result: 'win' };
  if (g.type === 'boss' && !st.units.some(u => u.boss && u.alive)) return { result: 'win' };
  if (g.type === 'seize') {
    const u = unitAt(st, g.x, g.y);
    if (u && u.team === 'player') return { result: 'win' };
  }
  if (g.type === 'survive' && st.turn > g.turns) return { result: 'win' };
  return null;
}

// ---------- 敵軍 AI（簡單：衝向最近目標，能打就挑傷害最高的） ----------
function distField(st, u) {
  // 以所有我方單位為源，從敵方的移動規則反推距離（忽略單位阻擋）
  const df = new Map();
  const open = [];
  for (const v of st.units) if (v.alive && !isAlly(u, v)) { df.set(key(v.x, v.y), 0); open.push({ x: v.x, y: v.y, c: 0 }); }
  while (open.length) {
    open.sort((a, b) => a.c - b.c);
    const cur = open.shift();
    for (const [dx, dy] of NB) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!canStep(st, nx, ny, cur.x, cur.y)) continue;
      let c = cur.c + moveCost(u, tile(st, cur.x, cur.y));
      if (objectAt(st, nx, ny)) c += 6;
      const k = key(nx, ny);
      if (df.has(k) && df.get(k) <= c) continue;
      df.set(k, c); open.push({ x: nx, y: ny, c });
    }
  }
  return df;
}

export function planEnemy(st, u) {
  const foes = st.units.filter(v => v.alive && !isAlly(u, v));
  if (!foes.length) return null;
  const nearest = Math.min(...foes.map(v => dist(u.x, u.y, v.x, v.y)));
  let canMove = true;
  if (u.ai === 'hold' && !u.provoked) {
    if (nearest > u.aiR + effStat(u, 'mov')) canMove = false;
    if (u.aiR === 0) canMove = false;
  }
  const reach = canMove ? reachable(st, u) : new Map([[key(u.x, u.y), { x: u.x, y: u.y, cost: 0 }]]);
  let best = null;
  for (const n of reach.values()) {
    if (n.occupied) continue;
    const from = [n.x, n.y];
    for (const v of foes) {
      if (inAttackRange(st, u, n.x, n.y, v.x, v.y)) {
        const f = forecast(st, u, from, v);
        let s = f.hit.dmg + (f.kills ? 40 : 0) + (v.isEscort ? 6 : v.id === 'liubei' ? 4 : 0) - (f.counter ? f.counter.dmg * 0.4 : 0) - n.cost * 0.1;
        if (!best || s > best.score) best = { score: s, move: from, action: { type: 'attack', target: v } };
      }
      for (const sid of u.strats) {
        if (STRATS[sid].target !== 'enemy') continue;
        if (!canStrat(st, u, from, v, sid)) continue;
        const d = stratDamage(st, u, from, v, sid);
        const s = d.dmg * 1.1 + (d.dmg >= v.hp ? 40 : 0) - n.cost * 0.1;
        if (!best || s > best.score) best = { score: s, move: from, action: { type: 'strat', id: sid, target: v } };
      }
    }
    if (u.strats.includes('heal') && u.sp >= STRATS.heal.cost) {
      for (const a of st.units) {
        if (!a.alive || a.team !== 'enemy' || a.hp > a.maxHp * 0.5) continue;
        if (!canStrat(st, u, from, a, 'heal')) continue;
        const s = Math.min(healAmount(u), a.maxHp - a.hp) * 0.9;
        if (!best || s > best.score) best = { score: s, move: from, action: { type: 'strat', id: 'heal', target: a } };
      }
    }
  }
  if (best) return best;
  if (!canMove) return null;
  const df = distField(st, u);
  let mv = null, mvScore = Infinity;
  for (const n of reach.values()) {
    if (n.occupied) continue;
    const d = df.get(key(n.x, n.y)) ?? 999;
    const s = d + n.cost * 0.01;
    if (s < mvScore) { mvScore = s; mv = [n.x, n.y]; }
  }
  if (!mv || (mv[0] === u.x && mv[1] === u.y)) return null;
  return { move: mv, action: null };
}

export { SKILLS, STRATS, CLASSES, GENERALS };
