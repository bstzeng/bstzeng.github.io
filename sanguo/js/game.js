// 棋盤三國：遊戲流程（標題、劇情、整備、戰鬥、戰果）
import { Board } from './render.js';
import * as G from './logic.js';
import { LEVELS, GENERALS, ITEMS, POTION, STORAGE_KEY, THEMES, SKILLS, STRATS, CLASSES } from './data.js';
import * as A from './audio.js';
import { portraitURL } from './sprites.js';

const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ================= 存檔 =================
const SET_KEY = 'sanguo-chess-settings';
let settings = { sound: true, closeUp: true, weather: true };
try { Object.assign(settings, JSON.parse(localStorage.getItem(SET_KEY)) || {}); } catch {}
const saveSettings = () => localStorage.setItem(SET_KEY, JSON.stringify(settings));

function newSave() {
  const roster = {};
  for (const id of ['liubei', 'guanyu', 'zhangfei']) roster[id] = G.newRosterEntry(id);
  return { v: 1, level: 0, cleared: [], roster, items: ['pijia'], potions: 3 };
}
function loadSave() { try { const s = JSON.parse(localStorage.getItem(STORAGE_KEY)); if (s && s.v === 1) return s; } catch {} return null; }
function writeSave() { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); }
let save = loadSave();

// ================= 畫面 =================
const board = new Board($('cv'), $('overlay'));
board.closeUpOn = settings.closeUp;
A.setMuted(!settings.sound);

let st = null;           // 戰場狀態
let battle = null;       // 本場額外資料
let ui = { mode: 'off' };

function setBg(theme) {
  const [a, b] = THEMES[theme].bg;
  document.documentElement.style.setProperty('--bg1', a);
  document.documentElement.style.setProperty('--bg2', b);
}
function show(id, on = true) { $(id).classList.toggle('hidden', !on); }
let toastT = 0;
function toast(msg, ms = 1800) {
  const t = $('toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms);
}
async function banner(text, kind = '', ms = 1400) {
  const b = $('banner'); b.className = 'banner ' + kind; b.firstElementChild.textContent = text;
  const span = b.firstElementChild; span.style.animation = 'none'; void span.offsetWidth; span.style.animation = '';
  await sleep(ms); b.classList.add('hidden');
}
async function cutin(u, title, sub) {
  const c = $('cutin');
  c.className = 'cutin ' + (u.team === 'enemy' ? 'enemy' : 'player');
  c.querySelector('img').src = portraitURL(u.look, u.team === 'enemy' ? 'enemy' : 'player', 128);
  c.querySelector('b').textContent = title; c.querySelector('small').textContent = sub || u.name;
  A.sfx.cutin();
  await sleep(1050); c.classList.add('hidden');
}
const portrait = (u, size = 96) => portraitURL(u.look, u.team === 'enemy' ? 'enemy' : 'player', size);

// ================= 對話 =================
function runDialog(lines) {
  return new Promise(resolve => {
    if (!lines || !lines.length) return resolve();
    let i = 0;
    const d = $('dialog');
    const render = () => {
      const [who, text] = lines[i];
      const G0 = GENERALS[who];
      $('dName').textContent = G0 ? G0.name : who;
      $('dText').textContent = text;
      $('dPortrait').src = G0 ? portraitURL(G0.look, 'player', 128) : '';
    };
    const next = (e) => {
      e?.stopPropagation(); A.sfx.click();
      i++;
      if (i >= lines.length) return done();
      render();
    };
    const done = () => { d.removeEventListener('click', next); $('dSkip').removeEventListener('click', skip); show('dialog', false); resolve(); };
    const skip = (e) => { e.stopPropagation(); done(); };
    d.addEventListener('click', next);
    $('dSkip').addEventListener('click', skip);
    render(); show('dialog');
  });
}

// ================= 標題 =================
function previewLevel(idx) {
  const roster = {};
  for (const id of Object.keys(GENERALS)) roster[id] = save?.roster?.[id] || G.newRosterEntry(id);
  const s = G.buildBattle(idx, roster);
  board.build(s);
  for (const u of s.units) board.addUnit(u);
  setBg(s.level.theme);
  board.setWeatherOn(settings.weather);
  board.controls.autoRotate = true; board.controls.autoRotateSpeed = 0.6;
  for (const l of board.labels.values()) l.el.style.display = 'none';
  $('overlay').style.visibility = 'hidden';
}
function showTitle() {
  ui = { mode: 'off' };
  A.setMood('calm');
  ['hud', 'prep', 'result', 'dialog', 'sysmenu'].forEach(id => show(id, false));
  show('title');
  previewLevel(Math.min(save?.level ?? 0, LEVELS.length - 1));
  const cont = $('bContinue');
  if (save && save.level < LEVELS.length) { cont.disabled = false; cont.textContent = `繼續征程：${LEVELS[save.level].name}`; }
  else if (save) { cont.disabled = true; cont.textContent = '第一章已完成'; }
  else { cont.disabled = true; cont.textContent = '繼續征程'; }
  $('bSelect').disabled = !save;
  show('levelList', false);
}
$('bNew').onclick = async () => {
  A.unlock(); A.startMusic(); A.sfx.select();
  if (save && !confirm('開始新的征程會覆蓋目前的進度，確定嗎？')) return;
  save = newSave(); writeSave();
  startLevel(0);
};
$('bContinue').onclick = () => { A.unlock(); A.startMusic(); A.sfx.select(); startLevel(save.level); };
$('bSelect').onclick = () => {
  A.unlock(); A.sfx.click();
  const box = $('levelList');
  box.innerHTML = '';
  LEVELS.forEach((L, i) => {
    const b = document.createElement('button');
    b.innerHTML = `<span>${i + 1}. ${esc(L.name)}</span><small>${THEMES[L.theme].name} · ${esc(L.goal.text)}</small>`;
    b.disabled = i > save.level;
    b.onclick = () => { A.startMusic(); startLevel(i); };
    box.appendChild(b);
  });
  show('levelList', box.classList.contains('hidden'));
};

async function startLevel(idx) {
  show('title', false);
  board.controls.autoRotate = false;
  previewLevel(idx);
  board.controls.autoRotate = true; board.controls.autoRotateSpeed = 0.3;
  A.setMood('calm');
  await runDialog([['旁白', `【${LEVELS[idx].year}】${LEVELS[idx].name}`], ...LEVELS[idx].intro]);
  showPrep(idx);
}

// ================= 出陣準備 / 裝備 =================
function ensureRoster(idx) {
  for (const p of LEVELS[idx].players) if (p.id !== 'escort' && !save.roster[p.id]) save.roster[p.id] = G.newRosterEntry(p.id);
}
function showPrep(idx) {
  ensureRoster(idx); writeSave();
  const L = LEVELS[idx];
  show('prep');
  $('pYear').textContent = `第 ${idx + 1} 關 · ${L.year} · ${THEMES[L.theme].name}`;
  $('pName').textContent = L.name;
  $('pGoal').textContent = '勝利條件：' + L.goal.text + '　敗北條件：劉備撤退' + (L.goal.type === 'escort' ? '、阿斗母子被擊破' : '');
  const box = $('pUnits'); box.innerHTML = '';
  const ids = L.players.map(p => p.id).filter(id => id !== 'escort');
  for (const id of ids) {
    const r = save.roster[id], Gd = GENERALS[id];
    const s = G.rosterStats(id, r);
    const isNew = !save.cleared.length ? false : !LEVELS.slice(0, idx).some(l => l.players.some(p => p.id === id));
    const el = document.createElement('div'); el.className = 'pu';
    el.innerHTML = `<img src="${portraitURL(Gd.look, 'player', 112)}" alt="">
      <div><div class="nm">${Gd.name}<small>${CLASSES[Gd.cls].name} Lv${r.lv}</small>${isNew ? '<span class="new">新加入</span>' : ''}</div>
      <div class="st">兵力 ${s.hp}　攻 ${s.atk}　防 ${s.def}<br>智 ${s.int}　移 ${s.mov}　計略點 ${s.sp}</div>
      <div class="st">技能：${SKILLS[Gd.skill].name}</div></div>
      <div class="slots"></div>`;
    const slots = el.querySelector('.slots');
    for (const [slot, label] of [['weapon', '武器'], ['armor', '防具'], ['acc', '飾品']]) {
      const b = document.createElement('button');
      const it = r.equip[slot];
      b.className = it ? 'has' : '';
      b.textContent = it ? ITEMS[it].name : `（${label}）`;
      b.onclick = () => openPicker(idx, id, slot);
      slots.appendChild(b);
    }
    box.appendChild(el);
  }
  const inv = $('pInv'); inv.innerHTML = '';
  inv.innerHTML += `<div><b>傷藥 ×${save.potions}</b><small>${POTION.desc}</small></div>`;
  for (const it of save.items) inv.innerHTML += `<div><b>${ITEMS[it].name}</b><small>${ITEMS[it].desc}</small></div>`;
  if (!save.items.length) inv.innerHTML += `<div><small>（沒有閒置的裝備）</small></div>`;
  $('bGo').onclick = () => { A.sfx.select(); show('prep', false); beginBattle(idx); };
}
function openPicker(idx, id, slot) {
  A.sfx.click();
  const r = save.roster[id];
  const card = $('picker').querySelector('.card');
  card.innerHTML = `<h3>${GENERALS[id].name}・${{ weapon: '武器', armor: '防具', acc: '飾品' }[slot]}</h3>`;
  const add = (label, sub, fn) => { const b = document.createElement('button'); b.innerHTML = `<span>${label}</span><small>${sub}</small>`; b.onclick = () => { A.sfx.select(); fn(); show('picker', false); showPrep(idx); }; card.appendChild(b); };
  if (r.equip[slot]) add('卸下 ' + ITEMS[r.equip[slot]].name, '放回軍需庫', () => { save.items.push(r.equip[slot]); r.equip[slot] = null; writeSave(); });
  save.items.forEach((it, i) => {
    if (ITEMS[it].slot !== slot) return;
    add(ITEMS[it].name, ITEMS[it].desc, () => {
      save.items.splice(i, 1);
      if (r.equip[slot]) save.items.push(r.equip[slot]);
      r.equip[slot] = it; writeSave();
    });
  });
  const close = document.createElement('button'); close.innerHTML = '<span>返回</span>'; close.onclick = () => show('picker', false); card.appendChild(close);
  show('picker');
}

// ================= 戰鬥開始 =================
async function beginBattle(idx) {
  ensureRoster(idx);
  resetEvents(idx);
  st = G.buildBattle(idx, save.roster);
  battle = { idx, potions: save.potions, over: false };
  for (const u of st.units) { u.gains = { hp: 0, atk: 0, def: 0, int: 0 }; u.startLv = u.lv; }
  board.controls.autoRotate = false;
  board.build(st);
  for (const u of st.units) board.addUnit(u);
  $('overlay').style.visibility = '';
  setBg(st.level.theme);
  board.setWeatherOn(settings.weather);
  show('hud'); show('title', false);
  $('hLevel').textContent = st.level.name;
  $('hGoal').textContent = '勝利：' + st.level.goal.text;
  A.setMood('battle');
  ui = { mode: 'busy' };
  await banner(st.level.name, '', 1500);
  await startPlayerPhase();
}

function updateHud() {
  const g = st.level.goal;
  $('hTurn').textContent = g.type === 'survive' ? `第 ${st.turn} / ${g.turns} 回合` : `第 ${st.turn} 回合`;
  const ph = $('hPhase');
  ph.textContent = st.phase === 'player' ? '我軍' : '敵軍';
  ph.className = 'ph ' + st.phase;
  $('bEnd').disabled = st.phase !== 'player' || ui.mode === 'busy';
}

async function startPlayerPhase() {
  ui = { mode: 'busy' }; updateHud();
  await runEvents();
  if (await checkEnd()) return;
  G.startPhase(st, 'player');
  for (const u of st.units) board.setActed(u, false);
  updateHud();
  A.sfx.turn();
  await banner(`第 ${st.turn} 回合　我軍`, '', 1300);
  setIdle();
}

async function runEvents() {
  for (const ev of st.level.events || []) {
    if (ev.done || ev.turn !== st.turn) continue;
    ev.done = true;
    if (ev.type === 'spawn') {
      await banner(ev.text, 'event', 1800);
      for (const e of ev.units) {
        const u = G.addEnemy(st, e);
        if (!u) continue;
        u.gains = {};
        board.addUnit(u);
        board.fx('dust', u.x, u.y);
        await board.focus(u.x, u.y, 250);
        await sleep(200);
      }
    }
    if (ev.type === 'burn') {
      await banner(ev.text, 'event', 2400);
      A.sfx.fire();
      const boats = [];
      for (const row of st.tiles) for (const t of row) if (t.t === 'b') boats.push(t);
      for (const t of boats) board.fx('fire', t.x, t.y);
      board.shake(500);
      await sleep(600);
      for (const u of st.units.filter(u => u.alive && u.team === 'enemy' && G.tile(st, u.x, u.y).t === 'b')) {
        await applyDamage(u, ev.dmg, false, null);
      }
      await sleep(400);
    }
  }
  // 重複觸發保護（重試時事件需重置）
}

async function checkEnd() {
  if (battle.over) return true;
  const r = G.checkOutcome(st);
  if (!r) return false;
  battle.over = true;
  ui = { mode: 'busy' };
  clearSelection();
  await sleep(400);
  if (r.result === 'win') {
    A.sfx.victory();
    await banner('勝 利', '', 1800);
    await runDialog(st.level.outro);
    finishWin();
  } else {
    A.sfx.defeat();
    await banner('敗 北', 'enemy', 1800);
    showResult(false, r.why);
  }
  return true;
}

// ================= 選取與介面 =================
function clearSelection() {
  board.setHighlights([]);
  show('menu', false); show('forecast', false); show('facing', false);
  board.onFrame = null;
  $('hint').textContent = '';
}

function setIdle() {
  clearSelection();
  ui = { mode: 'idle' };
  updateHud();
  if (st.units.filter(u => u.alive && u.team === 'player' && !u.acted).length === 0) { endPlayerPhase(); return; }
  $('hint').textContent = '點選我方武將';
}

function hlMove(u, reach) {
  const hl = [];
  const seen = new Set();
  for (const n of reach.values()) {
    seen.add(G.key(n.x, n.y));
    if (!n.occupied) hl.push({ x: n.x, y: n.y, color: u.team === 'enemy' ? '#ff8a3a' : '#59d36a' });
  }
  const C = CLASSES[u.cls];
  if (!C.noAttack) {
    for (const n of reach.values()) {
      for (let dy = -C.rmax - 1; dy <= C.rmax + 1; dy++) for (let dx = -C.rmax - 1; dx <= C.rmax + 1; dx++) {
        const x = n.x + dx, y = n.y + dy;
        if (!G.tile(st, x, y) || seen.has(G.key(x, y))) continue;
        if (!G.inAttackRange(st, u, n.x, n.y, x, y)) continue;
        seen.add(G.key(x, y)); hl.push({ x, y, color: '#ff5a4a', alpha: 0.55 });
      }
    }
  }
  return hl;
}

function showInfo(u) {
  const box = $('info');
  if (!u) { show('info', false); return; }
  if (u.isObject) {
    box.className = 'info';
    box.innerHTML = `<div class="nm" style="grid-column:1/-1">${u.name}<small>可破壞障礙物</small></div>
      <div class="bars" style="grid-column:1/-1"><div class="b"><span>耐久</span><span class="t"><i style="width:${100 * u.hp / u.maxHp}%"></i></span><span>${u.hp}/${u.maxHp}</span></div></div>
      <div class="sk">阻擋通行。攻擊可以打破${G.OBJECT_TYPES[u.type].wood ? '，火計可直接燒毀' : ''}。</div>`;
    show('info'); return;
  }
  const t = G.tile(st, u.x, u.y);
  const sk = u.skill ? `<b>${SKILLS[u.skill].name}</b>${u.skillCd ? `（冷卻 ${u.skillCd}）` : ''}：${SKILLS[u.skill].desc}` : '';
  const stl = u.strats.length ? `　計略：${u.strats.map(s => STRATS[s].name).join('、')}` : '';
  const buffs = u.buffs.map(b => `<span class="${b.mult < 1 ? 'neg' : ''}">${{ atk: '攻', def: '防', mov: '移' }[b.stat]}${b.mult > 1 ? '+' : ''}${Math.round((b.mult - 1) * 100)}% ${b.turns}</span>`).join('');
  box.className = 'info' + (u.team === 'enemy' ? ' enemy' : '');
  box.innerHTML = `<img src="${portrait(u)}" alt="">
    <div class="nm">${esc(u.name)}<small>${CLASSES[u.cls].name} Lv${u.lv}${u.boss ? ' · 主將' : ''}</small></div>
    <div class="bars">
      <div class="b"><span>兵力</span><span class="t"><i style="width:${100 * u.hp / u.maxHp}%"></i></span><span>${u.hp}/${u.maxHp}</span></div>
      ${u.maxSp ? `<div class="b sp"><span>計略</span><span class="t"><i style="width:${100 * u.sp / u.maxSp}%"></i></span><span>${u.sp}/${u.maxSp}</span></div>` : ''}
      ${u.team === 'player' && !u.isEscort ? `<div class="b xp"><span>經驗</span><span class="t"><i style="width:${u.exp}%"></i></span><span>${u.exp}/100</span></div>` : ''}
    </div>
    <div class="stats">攻 <b>${Math.round(G.effStat(u, 'atk'))}</b> 防 <b>${Math.round(G.effStat(u, 'def'))}</b> 智 <b>${u.int}</b> 移 <b>${G.effStat(u, 'mov')}</b> 射程 <b>${CLASSES[u.cls].rmin}-${CLASSES[u.cls].rmax}</b>　${G.terrainName(st, t)}・高 ${t.h}　面向 ${{ N: '北', S: '南', E: '東', W: '西' }[u.facing]} <span class="buffs">${buffs}</span></div>
    ${sk || stl ? `<div class="sk">${sk}${stl}</div>` : ''}`;
  show('info');
}

function tileInfo(x, y) {
  const el = $('tileInfo');
  const t = G.tile(st, x, y);
  if (!t) { el.textContent = ''; return; }
  const T = G.TERRAIN[t.t];
  const cost = T.block ? '不可通行' : `移動 ${T.cost}${T.cavCost ? `（騎 ${T.cavCost}）` : ''}`;
  el.textContent = `${G.terrainName(st, t)}　高度 ${t.h}　${cost}${T.def ? '　防禦 +15%' : ''}`;
}

function selectUnit(u) {
  A.sfx.select();
  clearSelection();
  showInfo(u);
  if (u.team === 'player' && !u.acted) {
    const reach = G.reachable(st, u);
    ui = { mode: 'move', sel: u, reach, orig: [u.x, u.y], origFacing: u.facing };
    board.setHighlights(hlMove(u, reach));
    $('hint').textContent = '點綠色格移動（點自己原地行動）';
  } else {
    const reach = G.reachable(st, u);
    ui = { mode: 'idle', viewing: u };
    board.setHighlights(hlMove(u, reach));
    $('hint').textContent = u.team === 'enemy' ? '紅橘色為此敵軍的威脅範圍' : '此武將已行動';
  }
}

// ---------- 點擊 ----------
async function onTap(x, y) {
  if (!st || battle?.over) return;
  const mode = ui.mode;
  if (mode === 'busy' || mode === 'off') return;
  const u = G.unitAt(st, x, y);
  const o = G.objectAt(st, x, y);
  tileInfo(x, y);
  board.setCursor(x, y);

  if (mode === 'idle') {
    if (u) selectUnit(u);
    else if (o) { clearSelection(); showInfo(o); }
    else { clearSelection(); show('info', false); ui = { mode: 'idle' }; $('hint').textContent = '點選我方武將'; }
    return;
  }
  if (mode === 'move') {
    const sel = ui.sel;
    const n = ui.reach.get(G.key(x, y));
    if (n && (!n.occupied || (x === sel.x && y === sel.y))) {
      await doMove(sel, x, y);
      return;
    }
    if (u && !ui.remove) { selectUnit(u); return; }
    if (ui.remove) return;
    A.sfx.cancel(); setIdle(); show('info', false);
    return;
  }
  if (mode === 'target' || mode === 'confirm') {
    const cand = ui.valid.find(t => t.x === x && t.y === y);
    if (!cand) { A.sfx.cancel(); backToMenu(); return; }
    if (mode === 'confirm' && ui.pending === cand) { await confirmAction(); return; }
    ui.pending = cand; ui.mode = 'confirm';
    showForecast(cand);
    return;
  }
  if (mode === 'menu') {
    if (u && u === ui.sel) return;
    return;
  }
}

async function doMove(u, x, y) {
  const path = G.pathTo(ui.reach, x, y);
  ui.mode = 'busy'; clearSelection();
  if (path.length > 1) {
    A.sfx.step();
    await board.moveAlong(u, path);
    u.x = x; u.y = y; u.moved = true;
  }
  // 寶箱
  const ci = st.chests.findIndex(c => !c.taken && c.x === x && c.y === y);
  if (ci >= 0 && u.team === 'player') {
    const c = st.chests[ci]; c.taken = true;
    A.sfx.chest();
    board.openChest(ci);
    if (c.item) { battle.found = [...(battle.found || []), c.item]; board.pop(x, y, `得到 ${ITEMS[c.item].name}`, 'info', 1.6); toast(`${u.name} 打開寶箱：得到「${ITEMS[c.item].name}」（戰後入庫）`); }
    if (c.potion) { battle.potions += c.potion; board.pop(x, y, `傷藥 +${c.potion}`, 'info', 1.6); toast(`${u.name} 打開寶箱：傷藥 +${c.potion}`); }
    await sleep(500);
  }
  if (await checkEnd()) return;
  openMenu(u);
}

function openMenu(u) {
  ui.mode = 'menu';
  ui.sel = u;
  showInfo(u);
  board.setHighlights([{ x: u.x, y: u.y, color: '#ffe14a' }]);
  const m = $('menu'); m.innerHTML = '';
  const add = (label, sub, fn, cls = '', disabled = false) => {
    const b = document.createElement('button');
    b.className = cls; b.disabled = disabled;
    b.innerHTML = `<span>${label}</span>${sub ? `<small>${sub}</small>` : ''}`;
    b.onclick = (e) => { e.stopPropagation(); A.sfx.click(); fn(); };
    m.appendChild(b);
  };
  if (!ui.remove) {
    if (!CLASSES[u.cls].noAttack) {
      const tg = G.targetsFrom(st, u, u.x, u.y);
      add('攻擊', tg.length ? `${tg.length} 個目標` : '無目標', () => enterTarget('attack'), 'atk', !tg.length);
    }
    if (u.skill) {
      const S = SKILLS[u.skill];
      const ok = skillTargets(u).length > 0 || S.target === 'self';
      add(S.name, u.skillCd ? `冷卻 ${u.skillCd}` : '技能', () => enterSkill(u), 'sk', u.skillCd > 0 || !ok);
    }
    if (u.strats.length) add('計略', `${u.sp}/${u.maxSp}`, () => openStratMenu(u));
    if (battle.potions > 0) add('傷藥', `×${battle.potions}`, () => enterTarget('potion'));
  }
  add('待機', '選擇面向', () => enterFacing(u));
  if (!ui.remove) add('取消', '', cancelMove, 'cancel');
  show('menu');
  $('hint').textContent = '選擇行動';
}

function openStratMenu(u) {
  const m = $('menu'); m.innerHTML = '';
  for (const id of u.strats) {
    const S = STRATS[id];
    const n = stratTargets(u, id).length;
    const b = document.createElement('button');
    b.disabled = u.sp < S.cost || !n;
    b.innerHTML = `<span>${S.name}</span><small>${S.cost} 點${!n && u.sp >= S.cost ? '・無目標' : ''}</small>`;
    b.title = S.desc;
    b.onclick = (e) => { e.stopPropagation(); A.sfx.click(); enterTarget('strat', id); };
    m.appendChild(b);
  }
  const back = document.createElement('button'); back.className = 'cancel'; back.innerHTML = '<span>返回</span>';
  back.onclick = (e) => { e.stopPropagation(); A.sfx.cancel(); openMenu(u); };
  m.appendChild(back);
  $('hint').textContent = '選擇計略';
}

async function cancelMove() {
  const u = ui.sel;
  A.sfx.cancel();
  clearSelection();
  if (ui.orig) { u.x = ui.orig[0]; u.y = ui.orig[1]; u.facing = ui.origFacing; u.moved = false; board.placeUnit(u); }
  selectUnit(u);
}

function backToMenu() { show('forecast', false); openMenu(ui.sel); }

// ---------- 目標 ----------
function stratTargets(u, id) {
  const out = [];
  for (const v of st.units) if (v.alive && G.canStrat(st, u, [u.x, u.y], v, id)) out.push(v);
  if (id === 'fire') for (const o of st.objects) if (o.alive && G.canStrat(st, u, [u.x, u.y], o, id)) out.push(o);
  return out;
}
function skillTargets(u) {
  const S = SKILLS[u.skill];
  if (S.target === 'self') return [u];
  return G.targetsFrom(st, u, u.x, u.y, { rmin: S.rmin, rmax: S.rmax, unitsOnly: true });
}
function enterTarget(kind, stratId) {
  const u = ui.sel;
  let valid = [];
  if (kind === 'attack') valid = G.targetsFrom(st, u, u.x, u.y);
  if (kind === 'strat') valid = stratTargets(u, stratId);
  if (kind === 'skill') valid = skillTargets(u);
  if (kind === 'potion') valid = st.units.filter(v => v.alive && v.team === 'player' && G.dist(u.x, u.y, v.x, v.y) <= 1 && v.hp < v.maxHp);
  if (!valid.length) { toast(kind === 'potion' ? '自己和相鄰友軍兵力都是滿的' : '沒有可選的目標'); return; }
  Object.assign(ui, { mode: 'target', kind, stratId, valid, pending: null });
  show('menu', false);
  const col = kind === 'potion' || (kind === 'strat' && STRATS[stratId].target === 'ally') ? '#4ab0ff' : (kind === 'skill' ? '#ffb340' : '#ff5a4a');
  const hl = valid.map(v => ({ x: v.x, y: v.y, color: col }));
  hl.push({ x: u.x, y: u.y, color: '#ffe14a' });
  board.setHighlights(hl);
  $('hint').textContent = '點選目標（再點一次或按確認執行）';
  if (valid.length === 1) { ui.pending = valid[0]; ui.mode = 'confirm'; showForecast(valid[0]); }
}
function enterSkill(u) {
  const S = SKILLS[u.skill];
  if (S.target === 'self') {
    Object.assign(ui, { mode: 'confirm', kind: 'skill', valid: [u], pending: u });
    show('menu', false);
    const hl = [];
    for (let dy = -S.radius; dy <= S.radius; dy++) for (let dx = -S.radius; dx <= S.radius; dx++) {
      if (Math.abs(dx) + Math.abs(dy) > S.radius || !G.tile(st, u.x + dx, u.y + dy)) continue;
      hl.push({ x: u.x + dx, y: u.y + dy, color: '#ffb340', alpha: 0.7 });
    }
    board.setHighlights(hl);
    showForecast(u);
    return;
  }
  enterTarget('skill');
}

function showForecast(t) {
  const u = ui.sel, box = $('forecast');
  const pimg = (v) => v.isObject ? '' : `<img src="${portrait(v, 64)}" alt="">`;
  const side = (v, cls) => `<div class="side ${cls}">${pimg(v)}<div><b>${esc(v.name)}</b><div class="hpline">兵力 ${v.hp}/${v.maxHp}</div></div></div>`;
  let center = '', tags = [], extra = '';
  if (ui.kind === 'attack' || (ui.kind === 'skill' && SKILLS[u.skill].target === 'enemy')) {
    const opts = skillOpts(u, ui.kind);
    const f = G.forecast(st, u, [u.x, u.y], t, opts);
    center = `<div class="big">${f.hit.dmg}</div>`;
    tags = f.hit.tags.slice();
    if (opts.mult && opts.mult !== 1) tags.unshift(`${SKILLS[u.skill].name} ×${opts.mult}`);
    if (f.kills) tags.push('可擊破');
    extra = f.counter ? `<div class="hpline">敵方反擊：約 ${f.counter.dmg} 傷害</div>` : `<div class="hpline">${t.isObject ? '障礙物' : (f.kills ? '擊破後無反擊' : '對方無法反擊')}</div>`;
    if (!t.isObject) extra += `<div class="hpline">暴擊率 ${Math.round(f.hit.crit * 100)}%（1.5 倍）</div>`;
    if (u.skill === 'qinglong' && ui.kind === 'skill') { const b = behind(u, t); if (b) extra += `<div class="hpline">貫穿：${b.name} 也會受到傷害</div>`; }
  } else if (ui.kind === 'strat') {
    const S = STRATS[ui.stratId];
    if (ui.stratId === 'heal') { center = `<div class="big heal">+${Math.min(G.healAmount(u), t.maxHp - t.hp)}</div>`; }
    else if (ui.stratId === 'inspire') { center = `<div class="big heal">攻+25%</div>`; }
    else { const d = G.stratDamage(st, u, [u.x, u.y], t, ui.stratId); center = `<div class="big">${d.dmg}</div>`; tags = d.tags; }
    tags.unshift(`${S.name}　消耗 ${S.cost} 點`);
    extra = `<div class="hpline">${S.desc}</div>`;
  } else if (ui.kind === 'potion') {
    center = `<div class="big heal">+${Math.min(POTION.heal, t.maxHp - t.hp)}</div>`;
    tags = [`傷藥 剩 ${battle.potions}`];
  } else if (ui.kind === 'skill') {
    const S = SKILLS[u.skill];
    center = `<div class="big heal" style="font-size:18px">${S.name}</div>`;
    extra = `<div class="hpline">${S.desc}</div>`;
  }
  const right = t === u ? '<div></div>' : side(t, 'r');
  box.innerHTML = `<div class="vs">${side(u, '')}${center}${right}</div>
    ${tags.length ? `<div class="tags">${tags.map(x => `<span class="${/-|仰/.test(x) ? 'neg' : ''}">${esc(x)}</span>`).join('')}</div>` : ''}
    ${extra}
    <div class="go"><button class="no">取消</button><button class="ok">確認</button></div>`;
  box.querySelector('.ok').onclick = (e) => { e.stopPropagation(); confirmAction(); };
  box.querySelector('.no').onclick = (e) => { e.stopPropagation(); A.sfx.cancel(); backToMenu(); };
  show('forecast');
}

function skillOpts(u, kind) {
  if (kind !== 'skill') return {};
  switch (u.skill) {
    case 'qinglong': return { mult: 1.5 };
    case 'longdan': return { mult: 1.3, noCounter: true };
    case 'baibu': return { mult: 1.6, ignoreLow: true, rmin: 2, rmax: 5 };
  }
  return {};
}
function behind(u, t) {
  const dx = Math.sign(t.x - u.x), dy = Math.sign(t.y - u.y);
  const b = G.unitAt(st, t.x + dx, t.y + dy);
  return b && b.team === 'enemy' ? b : null;
}

async function confirmAction() {
  const u = ui.sel, t = ui.pending, kind = ui.kind, sid = ui.stratId;
  ui.mode = 'busy'; clearSelection(); updateHud();
  if (kind === 'attack') await doAttack(u, t);
  else if (kind === 'strat') await doStrat(u, t, sid);
  else if (kind === 'potion') await doPotion(u, t);
  else if (kind === 'skill') { const again = await doSkill(u, t); if (again) return; }
  await finishUnit(u);
}

// ---------- 面向 ----------
function enterFacing(u) {
  show('menu', false);
  if (innerWidth < 720) show('info', false);
  ui.mode = 'facing';
  const box = $('facing'); box.innerHTML = '';
  const arrows = { N: '↑', S: '↓', E: '→', W: '←' };
  const btns = [];
  for (const d of ['N', 'E', 'S', 'W']) {
    const b = document.createElement('button');
    b.className = d === u.facing ? 'cur' : '';
    b.onclick = (e) => { e.stopPropagation(); A.sfx.click(); u.facing = d; board.setFacing(u); done(); };
    box.appendChild(b); btns.push([b, d]);
  }
  const ok = document.createElement('button'); ok.className = 'ok'; ok.textContent = '✓';
  ok.onclick = (e) => { e.stopPropagation(); A.sfx.click(); done(); };
  box.appendChild(ok);
  const place = () => {
    const [cx, cy] = board.screenOf(u.x, u.y, 0.5);
    for (const [b, d] of btns) {
      const [dx, dy] = G.DIRS[d];
      const [sx, sy] = board.screenOf(u.x + dx, u.y + dy, 0.3);
      // 以螢幕方向放置在 70px 外，並把箭頭轉向該方向
      const vx = sx - cx, vy = sy - cy, L = Math.hypot(vx, vy) || 1;
      b.style.left = Math.round(cx + vx / L * 70) + 'px'; b.style.top = Math.round(cy + vy / L * 70) + 'px';
      b.textContent = '➤';
      b.style.transform = `rotate(${Math.round(Math.atan2(vy, vx) * 20) / 20}rad)`;
    }
    ok.style.left = Math.round(cx) + 'px'; ok.style.top = Math.round(cy) + 'px';
  };
  board.onFrame = place;
  show('facing');
  $('hint').textContent = '選擇面向（背後受擊 +30% 傷害）';
  const done = async () => { board.onFrame = null; show('facing', false); ui.mode = 'busy'; await finishUnit(u); };
}

async function finishUnit(u) {
  if (battle.over) return;
  if (u.alive) { u.acted = true; board.setActed(u, true); }
  board.updateAllLabels(st);
  if (await checkEnd()) return;
  show('info', false);
  setIdle();
}

// ================= 戰鬥動作 =================
async function applyDamage(t, dmg, crit, src) {
  t.hp = Math.max(0, t.hp - dmg);
  board.pop(t.x, t.y, (crit ? '暴擊！' : '') + dmg, crit ? 'crit' : 'dmg');
  board.fx(crit ? 'crit' : 'slash', t.x, t.y);
  if (crit) { A.sfx.crit(); board.shake(200); } else A.sfx.hit();
  board.updateAllLabels(st);
  if (t.team === 'enemy' && t.ai === 'hold') t.provoked = true;
  if (!t.isObject) await board.hurt(t); else await sleep(150);
  if (t.hp <= 0) await defeat(t);
}

async function defeat(t) {
  t.alive = false;
  if (t.isObject) { A.sfx.break(); await board.destroyObject(t); return; }
  if (t.team === 'player') {
    A.sfx.retreat();
    board.pop(t.x, t.y, '撤退', 'info', 1.5);
    toast(t.isEscort ? '阿斗母子被敵軍擒獲……' : `${t.name} 兵力耗盡，撤出戰場（下一關會歸隊）`, 2400);
  } else if (t.boss) {
    board.pop(t.x, t.y, `擊破主將 ${t.name}`, 'info', 1.6);
  }
  await board.kill(t);
}

async function strike(a, t, hit) {
  a.facing = G.dirTo(a.x, a.y, t.x, t.y, a.facing); board.setFacing(a);
  const d = G.dist(a.x, a.y, t.x, t.y);
  if (a.cls === 'archer' && d > 1) { A.sfx.arrow(); await board.projectile([a.x, a.y], [t.x, t.y], 'arrow'); }
  else { const p = board.lunge(a, t.x, t.y, d > 1 ? 0.25 : 0.38); await sleep(120); A.sfx.slash(); await p; }
  const crit = !t.isObject && Math.random() < hit.crit;
  await applyDamage(t, Math.round(hit.dmg * (crit ? 1.5 : 1)), crit, a);
}

async function doAttack(a, t, opts = {}) {
  const from = [a.x, a.y];
  const f = G.forecast(st, a, from, t, opts);
  const exp = [];
  await board.closeUp(a, t, async () => {
    await strike(a, t, f.hit);
    exp.push([a, t, !t.alive]);
    if (t.alive && !t.isObject) {
      t.facing = G.dirTo(t.x, t.y, a.x, a.y, t.facing); board.setFacing(t);
      if (!opts.noCounter && G.canCounter(st, t, a, from)) {
        await sleep(160);
        const c = G.physDamage(st, t, [t.x, t.y], a, { noSide: true });
        await strike(t, a, c);
        exp.push([t, a, !a.alive]);
      }
    }
  });
  for (const [x, y, k] of exp) await gainExp(x, G.expFor(x, y, k));
}

async function doStrat(c, t, id) {
  const S = STRATS[id];
  c.sp -= S.cost;
  c.facing = G.dirTo(c.x, c.y, t.x, t.y, c.facing); board.setFacing(c);
  await board.focus(t.x, t.y, 250);
  board.pop(c.x, c.y, S.name, 'buff', 1.5);
  await board.lunge(c, t.x, t.y, 0.15);
  if (id === 'heal') {
    A.sfx.heal(); board.fx('heal', t.x, t.y);
    const h = Math.min(G.healAmount(c), t.maxHp - t.hp);
    t.hp += h; board.pop(t.x, t.y, '+' + h, 'heal');
    board.updateAllLabels(st); await sleep(600);
    await gainExp(c, 12);
    return;
  }
  if (id === 'inspire') {
    A.sfx.buff(); board.fx('buff', t.x, t.y);
    addBuff(t, 'atk', 1.25, 2);
    board.pop(t.x, t.y, '攻擊 +25%', 'buff'); await sleep(600);
    await gainExp(c, 12);
    return;
  }
  const d = G.stratDamage(st, c, [c.x, c.y], t, id);
  const hits = [[t, d.dmg]];
  if (id === 'fire' && !t.isObject) {
    const tt = G.tile(st, t.x, t.y);
    const spread = tt.t === 't' || tt.t === 'b' || (tt.t === '.' && st.level.theme === 'grass');
    if (spread) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = G.unitAt(st, t.x + dx, t.y + dy);
      if (n && !G.isAlly(c, n)) hits.push([n, Math.round(G.stratDamage(st, c, [c.x, c.y], n, id).dmg * 0.5)]);
    }
  }
  if (id === 'fire') { A.sfx.fire(); for (const [h] of hits) board.fx('fire', h.x, h.y); await sleep(500); }
  if (id === 'rockfall') { A.sfx.rock(); await board.rockfall(t.x, t.y); }
  for (const [h, dmg] of hits) {
    if (!h.alive) continue;
    await applyDamage(h, dmg, false, c);
    await gainExp(c, G.expFor(c, h, !h.alive));
  }
}

function addBuff(u, stat, mult, turns) {
  // 敵方身上的負面效果多 1 回合，才能涵蓋兩次敵軍行動
  if (u.team === 'enemy' && mult < 1) turns += 1;
  u.buffs = u.buffs.filter(b => !(b.stat === stat && (b.mult > 1) === (mult > 1)));
  u.buffs.push({ stat, mult, turns });
}

async function doPotion(u, t) {
  battle.potions--;
  A.sfx.heal(); board.fx('heal', t.x, t.y);
  const h = Math.min(POTION.heal, t.maxHp - t.hp);
  t.hp += h; board.pop(t.x, t.y, '+' + h, 'heal');
  board.updateAllLabels(st);
  await sleep(600);
}

// 回傳 true 表示還要繼續操作（龍膽再移動）
async function doSkill(u, t) {
  const S = SKILLS[u.skill];
  u.skillCd = S.cd + 1;
  await cutin(u, S.name);
  const around = (r, pred) => st.units.filter(v => v.alive && pred(v) && G.dist(u.x, u.y, v.x, v.y) <= r);
  switch (u.skill) {
    case 'rende': {
      A.sfx.heal();
      for (const v of around(2, v => v.team === 'player')) {
        board.fx('heal', v.x, v.y);
        const h = Math.min(Math.round(u.int * 0.8 + 12), v.maxHp - v.hp);
        v.hp += h; addBuff(v, 'atk', 1.15, 2);
        board.pop(v.x, v.y, h ? '+' + h : '攻擊 +15%', h ? 'heal' : 'buff');
      }
      board.updateAllLabels(st); await sleep(800); await gainExp(u, 15);
      return false;
    }
    case 'roar': {
      A.sfx.roar(); board.shake(500); board.fx('shock', u.x, u.y);
      await sleep(300);
      const foes = around(2, v => v.team === 'enemy');
      for (const v of foes) {
        addBuff(v, 'atk', 0.7, 2); addBuff(v, 'def', 0.8, 2);
        board.fx('debuff', v.x, v.y);
        board.pop(v.x, v.y, '攻防下降', 'debuff', 1.6);
      }
      await sleep(400);
      for (const v of foes) { if (v.alive) { await applyDamage(v, Math.round(8 + u.atk * 0.2), false, u); await gainExp(u, G.expFor(u, v, !v.alive)); } }
      if (!foes.length) await sleep(300);
      return false;
    }
    case 'bazhen': {
      A.sfx.buff();
      for (const v of around(2, v => v.team === 'player')) { board.fx('shield', v.x, v.y); addBuff(v, 'def', 1.4, 2); board.pop(v.x, v.y, '防禦 +40%', 'buff'); }
      u.sp = Math.min(u.maxSp, u.sp + 8);
      await sleep(800); await gainExp(u, 15);
      return false;
    }
    case 'qinglong': {
      const b = behind(u, t);
      await doAttack(u, t, { mult: 1.5 });
      if (b && b.alive && u.alive) {
        await sleep(150);
        const hit = G.physDamage(st, u, [u.x, u.y], b, { mult: 0.8, noSide: true });
        board.fx('slash', b.x, b.y);
        await applyDamage(b, hit.dmg, false, u);
        await gainExp(u, G.expFor(u, b, !b.alive));
      }
      return false;
    }
    case 'baibu': await doAttack(u, t, skillOpts(u, 'skill')); return false;
    case 'longdan': {
      await doAttack(u, t, skillOpts(u, 'skill'));
      if (!u.alive || battle.over) return false;
      if (await checkEnd()) return true;
      const reach = G.reachable(st, u, 3);
      ui = { mode: 'move', sel: u, reach, orig: null, remove: true };
      board.setHighlights(hlMove(u, reach).filter(h => h.color !== '#ff5a4a'));
      $('hint').textContent = '龍膽：可再移動 3 格';
      updateHud();
      return true;
    }
  }
  return false;
}

// ---------- 經驗與升級 ----------
async function gainExp(u, e) {
  if (!u || u.team !== 'player' || u.isEscort || !u.alive || !e) return;
  u.exp += e;
  while (u.exp >= 100) {
    u.exp -= 100; u.lv++;
    const g = G.levelUp(u, u.id);
    u.maxHp += g.hp; u.hp += g.hp; u.atk += g.atk; u.def += g.def; u.int += g.int;
    for (const k in g) u.gains[k] += g[k];
    A.sfx.levelup();
    await showLevelUp(u, g);
  }
}
function showLevelUp(u, g) {
  return new Promise(res => {
    const c = $('lvup').querySelector('.card');
    c.innerHTML = `<h3>升 級</h3><img src="${portrait(u, 128)}" alt=""><div><b style="font-size:20px">${u.name}</b>　Lv ${u.lv - 1} → <b>${u.lv}</b></div>
      <div class="g"><span>兵力 ${u.maxHp - g.hp} <b>+${g.hp}</b></span><span>攻擊 ${u.atk - g.atk} <b>+${g.atk}</b></span><span>防禦 ${u.def - g.def} <b>+${g.def}</b></span><span>智力 ${u.int - g.int} <b>+${g.int}</b></span></div>
      <small>點一下繼續</small>`;
    show('lvup');
    const close = () => { clearTimeout(tm); $('lvup').onclick = null; show('lvup', false); res(); };
    const tm = setTimeout(close, 2600);
    $('lvup').onclick = close;
  });
}

// ================= 回合結束 / 敵軍 =================
async function endPlayerPhase() {
  if (battle.over || st.phase !== 'player') return;
  ui = { mode: 'busy' }; clearSelection(); show('info', false);
  st.phase = 'enemy';
  updateHud();
  A.setMood('enemy');
  A.sfx.turn();
  await banner('敵軍回合', 'enemy', 1200);
  G.startPhase(st, 'enemy');
  const enemies = st.units.filter(u => u.alive && u.team === 'enemy');
  // 距離我軍近的先動
  const near = u => Math.min(...st.units.filter(v => v.alive && v.team === 'player').map(v => G.dist(u.x, u.y, v.x, v.y)));
  enemies.sort((a, b) => near(a) - near(b));
  for (const u of enemies) {
    if (!u.alive || battle.over) continue;
    const plan = G.planEnemy(st, u);
    if (!plan) continue;
    await board.focus(u.x, u.y, 280);
    if (plan.move && (plan.move[0] !== u.x || plan.move[1] !== u.y)) {
      const reach = G.reachable(st, u);
      const path = G.pathTo(reach, plan.move[0], plan.move[1]);
      board.setHighlights([...reach.values()].filter(n => !n.occupied).map(n => ({ x: n.x, y: n.y, color: '#ff8a3a', alpha: 0.5 })));
      await sleep(180);
      board.setHighlights([{ x: plan.move[0], y: plan.move[1], color: '#ff8a3a' }]);
      await board.moveAlong(u, path);
      board.setHighlights([]);
      u.x = plan.move[0]; u.y = plan.move[1];
    }
    if (plan.action) {
      const t = plan.action.target;
      board.setHighlights([{ x: t.x, y: t.y, color: '#ff5a4a' }]);
      await sleep(160);
      board.setHighlights([]);
      if (plan.action.type === 'attack') await doAttack(u, t);
      else await doStrat(u, t, plan.action.id);
    }
    u.acted = true;
    if (await checkEnd()) return;
    await sleep(120);
  }
  A.setMood('battle');
  st.turn++;
  await startPlayerPhase();
}

// ================= 戰果 =================
function finishWin() {
  const idx = battle.idx, L = LEVELS[idx];
  const first = !save.cleared.includes(L.id);
  const rows = [];
  for (const u of st.units) {
    if (u.team !== 'player' || u.isEscort) continue;
    const r = save.roster[u.id];
    r.lv = u.lv; r.exp = u.exp;
    for (const k of ['hp', 'atk', 'def', 'int']) r.stats[k] += u.gains[k] || 0;
    rows.push(u);
  }
  const got = [...(battle.found || [])];
  let potions = battle.potions;
  if (first) { got.push(...L.rewards); potions += L.rewardPotions; save.cleared.push(L.id); }
  save.items.push(...got);
  save.potions = potions;
  save.level = Math.max(save.level, idx + 1);
  writeSave();
  showResult(true, '', rows, got, first ? L.rewardPotions : 0);
}

function showResult(win, why, rows = [], got = [], potions = 0) {
  show('hud', false); show('result');
  const idx = battle.idx;
  $('rTitle').textContent = win ? '勝 利' : '敗 北';
  $('rTitle').className = win ? '' : 'lose';
  $('rSub').textContent = win ? `${LEVELS[idx].name}　${st.turn} 回合完成` : why + '。重整旗鼓再戰吧！';
  $('rList').innerHTML = rows.map(u => `<div><img src="${portrait(u, 64)}" alt=""><span><b>${u.name}</b>　Lv ${u.lv}　經驗 ${u.exp}/100${u.alive ? '' : '（撤退）'}</span>${u.lv > u.startLv ? `<span class="up">升 ${u.lv - u.startLv} 級！</span>` : '<span></span>'}</div>`).join('');
  $('rReward').innerHTML = win && (got.length || potions) ? `獲得：${got.map(i => `「${ITEMS[i].name}」`).join('')}${potions ? ` 傷藥 ×${potions}` : ''}` : '';
  const btns = $('rBtns'); btns.innerHTML = '';
  const add = (label, cls, fn) => { const b = document.createElement('button'); b.className = 'btn ' + cls; b.textContent = label; b.onclick = () => { A.sfx.select(); fn(); }; btns.appendChild(b); };
  if (win) {
    if (idx + 1 < LEVELS.length) add('下一關：' + LEVELS[idx + 1].name, 'primary big', () => { show('result', false); startLevel(idx + 1); });
    else add('回到標題', 'primary big', () => { show('result', false); showTitle(); });
    add('出陣準備（換裝）', '', () => { show('result', false); if (idx + 1 < LEVELS.length) { previewLevel(idx + 1); showPrep(idx + 1); } else showTitle(); });
  } else {
    add('重新挑戰', 'primary big', () => { show('result', false); resetEvents(idx); showPrep(idx); });
    add('回到標題', '', () => { show('result', false); showTitle(); });
  }
  if (!win) A.setMood('calm');
}
function resetEvents(idx) { for (const ev of LEVELS[idx].events || []) ev.done = false; }

// ================= 輸入 =================
const cv = $('cv');
let down = null;
cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; A.unlock(); });
cv.addEventListener('pointerup', e => {
  if (!down || down.id !== e.pointerId) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
  const dt = performance.now() - down.t;
  down = null;
  if (moved > 8 || dt > 600) return;
  const p = board.pick(e.clientX, e.clientY);
  if (p) onTap(p.x, p.y);
});
cv.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || !st || ui.mode === 'off' || e.buttons) return;
  const p = board.pick(e.clientX, e.clientY);
  if (p) { board.setCursor(p.x, p.y); tileInfo(p.x, p.y); } else board.setCursor(null);
});
window.addEventListener('keydown', e => {
  if (e.key === 'q' || e.key === 'Q') board.rotate(-1);
  if (e.key === 'e' || e.key === 'E') board.rotate(1);
  if (e.key === 'Escape') {
    if (ui.mode === 'move' && !ui.remove) { setIdle(); show('info', false); }
    else if (ui.mode === 'target' || ui.mode === 'confirm') backToMenu();
    else if (ui.mode === 'menu') cancelMove();
  }
});
$('bRotL').onclick = () => board.rotate(-1);
$('bRotR').onclick = () => board.rotate(1);
$('bZoomIn').onclick = () => board.zoom(0.8);
$('bZoomOut').onclick = () => board.zoom(1.25);
$('bCamReset').onclick = () => board.resetCamera();
$('bEnd').onclick = () => {
  if (st?.phase !== 'player' || ui.mode === 'busy') return;
  if (ui.mode === 'menu' || ui.mode === 'facing' || (ui.mode === 'move' && ui.remove)) { toast('請先完成目前武將的行動'); return; }
  const left = st.units.filter(u => u.alive && u.team === 'player' && !u.acted).length;
  if (left && !confirm(`還有 ${left} 位武將未行動，確定結束回合？`)) return;
  for (const u of st.units) if (u.team === 'player' && u.alive) { u.acted = true; board.setActed(u, true); }
  endPlayerPhase();
};

// 系統選單
$('bMenu').onclick = () => {
  $('oSound').checked = settings.sound; $('oCloseUp').checked = settings.closeUp; $('oWeather').checked = settings.weather;
  show('sysmenu');
};
$('oSound').onchange = e => { settings.sound = e.target.checked; A.setMuted(!settings.sound); if (settings.sound) { A.unlock(); A.startMusic(); } saveSettings(); };
$('oCloseUp').onchange = e => { settings.closeUp = e.target.checked; board.closeUpOn = settings.closeUp; saveSettings(); };
$('oWeather').onchange = e => { settings.weather = e.target.checked; board.setWeatherOn(settings.weather); saveSettings(); };
$('bClose').onclick = () => show('sysmenu', false);
$('bTitle').onclick = () => { if (confirm('放棄本場戰鬥並回到標題？')) { show('sysmenu', false); if (battle) battle.over = true; showTitle(); } };
$('bRetry').onclick = () => { if (confirm('重新開始本關？本場獲得的經驗不會保留。')) { show('sysmenu', false); if (battle) { battle.over = true; resetEvents(battle.idx); show('hud', false); beginBattle(battle.idx); } } };

// 除錯用（自動測試）
window.__game = { get st() { return st; }, get ui() { return ui; }, onTap, board, G, endPlayerPhase, get save() { return save; } };

showTitle();
