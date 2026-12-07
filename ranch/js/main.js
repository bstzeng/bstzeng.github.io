// 小小牧場主 — 進入點：標題、捏人、輸入、主迴圈
import * as D from './data.js';
import { loadSprites, data as spriteData, charFrame, iconURL } from './sprites.js';
import {
  G, on, newGame, load, toast, dateInfo, tileAction, queueJob, cancelJobs, cropAt, objAt, buildingAt, ripe, walkable,
  inMap, placeSmall, placeBuilding, removeAt, moveBuilding, canPlace, buildCost, endDay, randomLook, ground, cropStage, penAt, clock,
} from './game.js';
import { update, keys, resetSim, invalidateTasks } from './sim.js';
import { initRender, draw, R, setZoom, screenToTile, pickAt, floatText, shake } from './render.js';
import { UI, showToast, updateHUD, buildHotbar, selectTool, openPanel, closePanel, bindUI, renderPanel } from './ui.js';
import { audioInit, sfx, music, isMuted, setMuted } from './audio.js';
import { listSlots, saveGame, deleteSlot, exportSlot, importText, SLOTS } from './save.js';
import { forecast } from './sched.js';
import { lieDown, furnAt, DOOR_TILE, homeWalkable, inHome } from './home.js';
import { rollFish, catchFish, petPet } from './extras.js';

const $ = s => document.querySelector(s);
let mode = 'title';      // title | creator | game
let lastT = performance.now();
let saveTimer = 0;

// ---------------------------------------------------------------- 遊戲事件
on((type, p) => {
  switch (type) {
    case 'toast': showToast(p.msg, p.kind); break;
    case 'sfx': sfx(p); break;
    case 'gain': if (p.who && p.who !== 'player' && inHome()) break; floatText((p.x ?? G.player.fx) + (p.x !== undefined && Number.isInteger(p.x) ? .5 : 0), (p.y ?? G.player.fy) + (Number.isInteger(p.y) ? .5 : 0), '+' + p.n, D.ITEMS[p.item]?.icon); break;
    case 'heart': floatText(p.fx, p.fy, '♥', null); break;
    case 'shake': shake(p.x, p.y); break;
    case 'goal': showToast('🏆 完成目標：' + p.name + (p.unlock ? '（解鎖「' + p.unlock + '」）' : ''), 'goal'); break;
    case 'needSeeds': toast('沒有這種種子了，在下面的種子袋直接買', 'bad'); break;
    case 'open':
      if (p.panel === 'animal') openPanel('animal', { a: p.a });
      if (p.panel === 'building') openPanel('building', { b: p.b });
      if (p.panel === 'bed') openPanel('bed', {});
      if (p.panel === 'cook') openPanel('cook', {});
      break;
    case 'scene':
      R.hover = null; $('#tip').hidden = true; fitZoom();
      if (p === 'farm') maybeOfferPet();
      break;
    case 'fish': startFishing(p.x, p.y); break;
    case 'passOut': sleep(true); break;
    case 'hour': refreshBadge(); break;
  }
});

function refreshBadge() {
  if (!G.st || mode !== 'game') return;
  const st = G.st;
  const badge = $('#schedBadge');
  if (!st.workers.length || st.time >= D.WORK_END || st.strike || st.typhoonDay) { badge.hidden = true; return; }
  const fc = forecast(0, false);
  badge.hidden = fc.mustLeft === 0;
  badge.textContent = '⚠' + fc.mustLeft;
  badge.title = '排班：必做的工作預計有 ' + fc.mustLeft + ' 件今天做不完';
}

// 屋裡和牧場各記各的縮放：屋裡自動放大到整個房間剛好塞得下
const zoomFor = { farm: null, home: null };
let zoomScene = null;
function fitZoom() {
  const scene = G.player ? G.player.scene : 'farm';
  if (zoomScene === scene) return;
  if (zoomScene) zoomFor[zoomScene] = R.zoom;
  zoomScene = scene;
  let z = zoomFor[scene];
  if (!z) {
    if (scene === 'home') { z = 1; while (z < 4 && innerWidth / (z + 1) >= 330 && innerHeight / (z + 1) >= 230) z++; }
    else z = innerWidth >= 1500 ? 3 : 2;
  }
  if (z !== R.zoom) setZoom(z);
}

// ---------------------------------------------------------------- 寵物：第一次出門時，門口有小狗和小貓
function maybeOfferPet() {
  const st = G.st;
  if (!st || st.pet || st.petAsk === st.day || mode !== 'game') return;
  setTimeout(() => { if (!G.st.pet && !UI.open && G.player.scene === 'farm') openPanel('petPick'); }, 700);
}

// ---------------------------------------------------------------- 釣魚小遊戲
// 拋竿 → 等 1～3 秒 → 上鉤！指針在條上來回跑，跑進綠區時按下去就釣到
let fishing = null;
function startFishing(x, y) {
  const p = G.player;
  fishing = { x, y, phase: 'wait', t: 1 + Math.random() * 2.2, mark: 0, dir: 1 };
  R.ui.bobber = { x, y, bite: false };
  G.paused = true;
  $('#fishing').hidden = false;
  $('#fishing').className = 'fishing wait';
  $('#fishMsg').textContent = '浮標漂著……';
  $('#fishMsg').className = 'fish-msg';
  sfx('refill');
}
function fishPhaseBite() {
  const f = fishing;
  f.fish = rollFish();
  const diff = f.fish === 'boot' ? 1 : D.FISH[f.fish].diff;
  f.zw = D.ROD_ZONE[G.st.tools.rod] * (1 - (diff - 1) * .1);
  f.za = .08 + Math.random() * (.84 - f.zw);
  f.speed = .55 + diff * .22;
  f.mark = Math.random() < .5 ? 0 : 1;
  f.dir = f.mark ? -1 : 1;
  f.phase = 'bite';
  f.t = 4;
  R.ui.bobber.bite = true;
  $('#fishing').className = 'fishing';
  $('#fishMsg').textContent = '！上鉤了！';
  $('#fishMsg').className = 'fish-msg bite';
  $('#fishZone').style.left = (f.za * 100) + '%';
  $('#fishZone').style.width = (f.zw * 100) + '%';
  sfx('pop');
}
function updateFishing(dt) {
  const f = fishing;
  if (!f) return;
  f.t -= dt;
  if (f.phase === 'wait') { if (f.t <= 0) fishPhaseBite(); return; }
  if (f.phase === 'bite') {
    f.mark += f.dir * f.speed * dt;
    if (f.mark > 1) { f.mark = 1; f.dir = -1; }
    if (f.mark < 0) { f.mark = 0; f.dir = 1; }
    $('#fishMark').style.left = (f.mark * 100) + '%';
    if (f.t <= 0) endFishing('魚跑掉了……（太慢了）', false);
    return;
  }
  if (f.phase === 'done' && f.t <= 0) {
    fishing = null;
    R.ui.bobber = null;
    $('#fishing').hidden = true;
    G.paused = !!UI.open;
  }
}
function fishPress() {
  const f = fishing;
  if (!f) return;
  if (f.phase === 'wait') { endFishing('太早拉了，魚被嚇跑了', false); return; }
  if (f.phase !== 'bite') return;
  const hit = f.mark >= f.za && f.mark <= f.za + f.zw;
  if (hit) { endFishing(f.fish === 'boot' ? '咦？好像不是魚……' : '釣到了！', true); catchFish(f.fish, f.x, f.y); }
  else endFishing('差一點！魚跑掉了', false);
}
function endFishing(msg, ok) {
  const f = fishing;
  f.phase = 'done';
  f.t = ok ? .9 : .7;
  R.ui.bobber.bite = false;
  $('#fishMsg').textContent = msg;
  $('#fishMsg').className = 'fish-msg';
  if (!ok) sfx('bad');
}

// ---------------------------------------------------------------- 睡覺、換日
// 一天的結束一定回到床上：上床 → 畫面變暗 → 結算 → 天亮在床上醒來
let sleeping = false;
function sleep(passedOut = false) {
  if (sleeping) return;
  sleeping = true;
  G.paused = true;
  lieDown();
  sfx('sleep');
  if (passedOut) showToast('撐不住了……昏倒前被扛回床上', 'bad');
  $('#fade').classList.add('on');
  setTimeout(() => {
    const sum = endDay(passedOut);
    G.player.inBed = 1e9;
    resetSim();
    saveGame();
    UI.onClose = afterDayStart;
    openPanel('summary', { sum });
    G.paused = true;
    for (const b of sum.births) sfx('baby');
  }, passedOut ? 1100 : 800);
}
function afterDayStart() {
  sleeping = false;
  fitZoom();
  $('#fade').classList.remove('on');
  G.player.inBed = 1.6;
  buildHotbar();
  refreshBadge();
  if (G.st.typhoonDay) { $('#typhoon').hidden = false; G.paused = true; }
  else G.paused = false;
}
$('#btnTyphoonSleep').onclick = () => { $('#typhoon').hidden = true; G.paused = false; };

// ---------------------------------------------------------------- 標題
function showTitle() {
  mode = 'title';
  $('#title').hidden = false; $('#creator').hidden = true; $('#hud').hidden = true;
  const slots = listSlots();
  $('#slots').innerHTML = slots.map((s, i) => {
    if (!s) return `<div class="slot"><div class="info"><b>存檔 ${i + 1}</b><br><span class="muted">空的</span></div><button class="btn primary" data-new="${i}">開新農場</button></div>`;
    const di = dateInfo(s.day);
    const mins = Math.floor((s.playMs || 0) / 60000);
    return `<div class="slot"><canvas data-slotlook='${JSON.stringify(s.look)}' width="18" height="24"></canvas>
      <div class="info"><b>存檔 ${i + 1}：${s.name.replace(/[<>&"]/g, '')}的牧場</b><br>第 ${di.year} 年${D.SEASONS[di.season]}天第 ${di.dos} 天・${s.money.toLocaleString()} 元・${s.animals.length} 隻動物・${s.workers.length} 位員工<br><span class="muted">玩了 ${mins} 分鐘</span></div>
      <div class="row" style="flex-direction:column"><button class="btn primary" data-load="${i}">繼續</button><button class="btn small" data-export="${i}">匯出</button><button class="btn small danger" data-del="${i}">刪除</button></div></div>`;
  }).join('');
  for (const cv of document.querySelectorAll('[data-slotlook]')) {
    const f = charFrame(JSON.parse(cv.dataset.slotlook), 4, 'stand', 0);
    cv.getContext('2d').drawImage(f.cv, 0, 0);
  }
  startTitleScene();
}
$('#slots').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  audioInit();
  sfx('click');
  if (b.dataset.new !== undefined) showCreator(+b.dataset.new);
  if (b.dataset.load !== undefined) startGame(+b.dataset.load, null);
  if (b.dataset.export !== undefined) exportSlot(+b.dataset.export);
  if (b.dataset.del !== undefined && confirm('確定要刪除存檔 ' + (+b.dataset.del + 1) + ' 嗎？刪掉就救不回來了（除非你有匯出）。')) { deleteSlot(+b.dataset.del); showTitle(); }
});
$('#btnImport').onclick = () => $('#fileImport').click();
$('#fileImport').onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  const slots = listSlots();
  let slot = slots.findIndex(s => !s);
  const ask = prompt('要匯入到哪一個存檔欄位？（1～' + SLOTS + '）' + (slot < 0 ? '\n三個欄位都有存檔，選的那個會被覆蓋。' : ''), String((slot < 0 ? 0 : slot) + 1));
  if (!ask) return;
  slot = Math.max(1, Math.min(SLOTS, +ask || 1)) - 1;
  try {
    importText(await f.text(), slot);
    showToast('匯入成功：存檔 ' + (slot + 1));
    showTitle();
  } catch (err) { showToast('匯入失敗：' + err.message, 'bad'); }
  e.target.value = '';
};

// 標題背景：真的牧場（不存檔）慢慢轉四季
let titleState = null;
function startTitleScene() {
  if (!titleState) {
    titleState = newGame(spriteData().map, 'demo', randomLook());
    titleState.time = 10 * 60;
  }
  G.slot = null;
  load(titleState);
  G.player.scene = 'farm';
  fitZoom();
  G.player.fx = 22; G.player.fy = 15;
}

// ---------------------------------------------------------------- 捏人
const look = { skin: 1, hair: 0, hairc: 0, shirt: 0, pants: 0, acc: 1 };
let cSlot = 0, cDir = 4, cFrame = 0, cT = 0;
function showCreator(slot) {
  cSlot = slot;
  mode = 'creator';
  $('#title').hidden = true; $('#creator').hidden = false;
  buildCreator();
}
function buildCreator() {
  const P = spriteData().char.pal;
  const row = (label, key, opts) => `<div class="opt"><span>${label}</span>${opts}</div>`;
  const sw = (key, i, color) => `<button class="sw ${look[key] === i ? 'sel' : ''}" style="background:${color}" data-k="${key}" data-v="${i}" aria-label="${i}"></button>`;
  const txt = (key, i, label) => `<button class="btn small ${look[key] === i ? 'sel' : ''}" data-k="${key}" data-v="${i}">${label}</button>`;
  $('#cOptions').innerHTML =
    row('膚色', 'skin', P.skins.map((c, i) => sw('skin', i, c[0])).join('')) +
    row('髮型', 'hair', spriteData().char.hairStyles.map((n, i) => txt('hair', i, n)).join('')) +
    row('髮色', 'hairc', P.hairs.map((c, i) => sw('hairc', i, c[1])).join('')) +
    row('上衣', 'shirt', P.shirts.map((c, i) => sw('shirt', i, c[1])).join('')) +
    row('褲子', 'pants', P.pants.map((c, i) => sw('pants', i, c[0])).join('')) +
    row('配件', 'acc', spriteData().char.accTypes.map((n, i) => txt('acc', i, n)).join(''));
}
$('#cOptions').addEventListener('click', e => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  look[b.dataset.k] = +b.dataset.v;
  sfx('click');
  buildCreator();
});
$('#cTurn').onclick = () => { cDir = (cDir + 1) % 8; };
$('#cRandom').onclick = () => { Object.assign(look, randomLook()); buildCreator(); };
$('#cBack').onclick = () => showTitle();
$('#cStart').onclick = () => {
  const name = ($('#cName').value || '牧場主').trim().slice(0, 8) || '牧場主';
  startGame(cSlot, { name, look: { ...look } });
};
function drawCreator(dt) {
  cT += dt;
  cFrame = Math.floor(cT * 8) % 6;
  if (Math.floor(cT / 2.5) !== Math.floor((cT - dt) / 2.5)) cDir = (cDir + 1) % 8;
  const cv = $('#cPreview');
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 18, 24);
  ctx.drawImage(charFrame(look, cDir, 'walk', cFrame).cv, 0, 0);
}

// ---------------------------------------------------------------- 開始遊戲
function startGame(slot, fresh) {
  audioInit();
  let st;
  if (fresh) st = newGame(spriteData().map, fresh.name, fresh.look);
  else st = listSlots()[slot];
  if (!st) return;
  G.slot = slot;
  load(st);
  resetSim();
  sleeping = false;
  $('#fade').classList.remove('on');
  if (fresh) G.player.inBed = 2.2;
  fitZoom();
  fishing = null; R.ui.bobber = null; $('#fishing').hidden = true;
  if (G.player.scene === 'farm') maybeOfferPet();
  mode = 'game';
  $('#title').hidden = true; $('#creator').hidden = true; $('#hud').hidden = false;
  G.paused = false;
  buildHotbar();
  updateHUD(0, true);
  refreshBadge();
  $('#hMoney').previousElementSibling.style.backgroundImage = `url(${iconURL('item_coin')})`;
  if (fresh) {
    saveGame();
    showToast('歡迎來到' + fresh.name + '的牧場！先用鐮刀割草、鋤頭翻土，再種下蕪菁種子');
    setTimeout(() => showToast('從門口走出去就是牧場。右邊「排班」「員工」可以雇人幫忙；晚上回家上床睡覺結束一天'), 2800);
  }
  if (st.typhoonDay) { $('#typhoon').hidden = false; G.paused = true; }
}

// ---------------------------------------------------------------- 建造模式
function startBuild(kind) {
  if (inHome()) { toast('先走出家門，才能在牧場上規劃建造', 'bad'); return; }
  if (kind === 'move') { R.ui.build = { kind: 'move', pickMove: true }; }
  else R.ui.build = { kind };
  G.paused = true;
  const names = { fence: '柵欄', gate: '柵欄門', path: '石板路', remove: '拆除', move: '搬移建築' };
  const bd = D.BUILDINGS[kind];
  $('#buildBanner').hidden = false;
  $('#buildBanner').innerHTML = `🔨 ${bd ? '放置「' + bd.name + '」' : names[kind]}：${kind === 'remove' ? '點要拆的東西' : kind === 'move' ? '先點一棟建築' : '左鍵' + (bd ? '放置' : '放（可拖曳）')}，右鍵或 Esc 結束 <button class="btn small" id="endBuild">結束</button>`;
  $('#endBuild').onclick = endBuild;
}
function endBuild() {
  R.ui.build = null;
  $('#buildBanner').hidden = true;
  G.paused = !UI.open ? false : true;
  invalidateTasks();
  refreshBadge();
}
function buildClick(tx, ty, isDrag) {
  const b = R.ui.build;
  const st = G.st;
  if (!inMap(tx, ty)) return;
  if (b.kind === 'remove') {
    const bb = buildingAt(tx, ty);
    if (bb && !confirm('確定要拆掉' + (D.BUILDINGS[bb.kind]?.name || '這棟建築') + '嗎？')) return;
    removeAt(tx, ty);
    return;
  }
  if (b.kind === 'move') {
    if (b.pickMove) {
      const bb = buildingAt(tx, ty);
      if (!bb) return;
      if (bb.kind === 'farmhouse') return toast('農舍不能搬', 'bad');
      b.moving = bb; b.pickMove = false; b.kindOf = bb.kind;
      $('#buildBanner').firstChild.textContent = '🔨 搬移「' + (D.BUILDINGS[bb.kind]?.name || '出貨箱') + '」：點新位置，';
      return;
    }
    if (moveBuilding(b.moving, tx, ty)) { toast('搬好了'); endBuild(); } else toast('這裡放不下', 'bad');
    return;
  }
  if (D.SMALL_BUILD[b.kind]) { placeSmall(b.kind, tx, ty); return; }
  if (isDrag) return;
  if (!canPlace(b.kind, tx, ty)) return toast('這裡不能蓋（要空地，不能壓到水、樹、石頭、作物或其他建築）', 'bad');
  const c = buildCost(b.kind);
  const cr = buildCost(b.kind, true);
  const bd = D.BUILDINGS[b.kind];
  const msg = `交給建築公司蓋「${bd.name}」？\n\n一般：${c.money.toLocaleString()} 元${c.useW ? '＋木材 ' + c.useW : ''}${c.useS ? '＋石材 ' + c.useS : ''}，${D.BUILD_DAYS} 天完工\n加急：${cr.money.toLocaleString()} 元${cr.useW ? '＋木材 ' + cr.useW : ''}${cr.useS ? '＋石材 ' + cr.useS : ''}，${D.RUSH_DAYS} 天完工\n\n按「確定」= 一般，按「取消」再選加急`;
  if (confirm(msg)) { placeBuilding(b.kind, tx, ty, false); endBuild(); }
  else if (confirm('要加急嗎？（' + cr.money.toLocaleString() + ' 元，' + D.RUSH_DAYS + ' 天）')) { placeBuilding(b.kind, tx, ty, true); endBuild(); }
}

// ---------------------------------------------------------------- 滑鼠 / 觸控
const cv = $('#game');
let down = null;
let longTimer = null;
cv.addEventListener('contextmenu', e => e.preventDefault());
$('#fishing').addEventListener('pointerdown', e => { e.preventDefault(); fishPress(); });
cv.addEventListener('pointerdown', e => {
  audioInit();
  if (fishing) { if (mode === 'game') fishPress(); return; }
  if (mode !== 'game' || G.paused && !R.ui.build) return;
  const [tx, ty] = screenToTile(e.clientX, e.clientY);
  down = { x: e.clientX, y: e.clientY, tx, ty, button: e.button, type: e.pointerType, tiles: [], moved: false, t: performance.now() };
  if (e.pointerType === 'touch') {
    longTimer = setTimeout(() => { if (down && !down.moved) { rightClick(down.x, down.y); down = null; } }, 450);
  }
  if (e.button === 2) { rightClick(e.clientX, e.clientY); down = null; return; }
  if (inHome()) return;
  if (R.ui.build) {
    if (D.SMALL_BUILD[R.ui.build.kind]) { down.tiles = [[tx, ty]]; R.ui.build.drag = down.tiles; }
    return;
  }
  // 拖曳排工作：起點這格要有可做的事
  const tool = D.TOOLS[G.st.tool].id;
  const act = tileAction(tool, tx, ty);
  if (act && act !== 'empty' && act !== 'refill' && !['axe', 'pick'].includes(tool)) { down.tiles = [[tx, ty]]; down.tool = tool; R.ui.drag = down.tiles; }
});
cv.addEventListener('pointermove', e => {
  if (mode !== 'game') return;
  const [tx, ty, fx, fy] = screenToTile(e.clientX, e.clientY);
  R.hover = { x: tx, y: ty, fx, fy };
  if (down && (Math.abs(e.clientX - down.x) > 6 || Math.abs(e.clientY - down.y) > 6)) down.moved = true;
  if (down && down.tiles.length && down.moved) {
    const last = down.tiles[down.tiles.length - 1];
    if (last[0] !== tx || last[1] !== ty) {
      if (!down.tiles.some(([x, y]) => x === tx && y === ty)) {
        if (R.ui.build) down.tiles.push([tx, ty]);
        else if (tileAction(down.tool, tx, ty)) down.tiles.push([tx, ty]);
      }
    }
  }
  updateTip(e);
});
cv.addEventListener('pointerleave', () => { R.hover = null; $('#tip').hidden = true; });
addEventListener('pointerup', e => {
  clearTimeout(longTimer);
  if (!down || mode !== 'game') { down = null; return; }
  const d = down;
  down = null;
  R.ui.drag = null;
  if (R.ui.build) {
    R.ui.build.drag = null;
    if (D.SMALL_BUILD[R.ui.build.kind] && d.tiles.length) { for (const [x, y] of d.tiles) buildClick(x, y, true); return; }
    buildClick(d.tx, d.ty, false);
    return;
  }
  if (e.target !== cv && !d.moved) return;
  if (d.tiles.length > 1) {
    let first = true;
    for (const [x, y] of d.tiles) { queueJob({ type: 'tool', tool: d.tool, x, y }, first); first = false; }
    return;
  }
  leftClick(d.x, d.y);
});

// 屋裡：點家具走過去用、點門口出門、點地板走過去
function homeClick(cx, cy) {
  const pk = pickAt(cx, cy);
  const [tx, ty] = screenToTile(cx, cy);
  if (pk && pk.kind === 'pet') { petPet(); return; }
  if (pk && pk.kind === 'furn') { queueJob({ type: 'furn', f: pk.f }); return; }
  if ((tx === DOOR_TILE[0] && (ty === DOOR_TILE[1] || ty === DOOR_TILE[1] - 1))) { queueJob({ type: 'exit' }); return; }
  const f = furnAt(tx, ty);
  if (f) { queueJob({ type: 'furn', f }); return; }
  if (homeWalkable(tx, ty)) queueJob({ type: 'move', x: tx, y: ty });
}
function homeTip(e) {
  const tip = $('#tip');
  const pk = pickAt(e.clientX, e.clientY);
  const { x, y } = R.hover;
  let t = '';
  const f = pk && pk.kind === 'furn' ? pk.f : furnAt(x, y);
  if (pk && pk.kind === 'pet') t = petTip();
  else if (f) t = `<b>${f.name}</b><br><span class="muted">${{ bed: '點一下：上床睡覺（結束今天）', armchair: '點一下：坐下來休息（每天一次，體力 +15）', counter: '點一下：做料理' }[f.id] || '點一下：看看'}</span>`;
  else if (x === DOOR_TILE[0] && (y === DOOR_TILE[1] || y === DOOR_TILE[1] - 1)) t = '<b>門口</b><br><span class="muted">點一下：出門去牧場</span>';
  if (!t) { tip.hidden = true; return; }
  tip.innerHTML = t;
  tip.hidden = false;
  tip.style.left = Math.min(innerWidth - tip.offsetWidth - 8, e.clientX + 14) + 'px';
  tip.style.top = (e.clientY + 18) + 'px';
}

function petTip() {
  const pt = G.st.pet;
  return `<b>${pt.name.replace(/[<>&"]/g, '')}</b>（${D.PETS[pt.sp].word}）<span class="hearts">${'♥'.repeat(Math.floor(pt.love))}</span>${pt.petted ? '' : '<br><span class="good">今天還沒摸</span>'}<br><span class="muted">左鍵：摸摸・右鍵：看資料</span>`;
}

function leftClick(cx, cy) {
  const st = G.st;
  if (inHome()) { homeClick(cx, cy); return; }
  const tool = D.TOOLS[st.tool].id;
  const pk = pickAt(cx, cy);
  let [tx, ty] = screenToTile(cx, cy);
  if (pk && pk.kind === 'pet') { petPet(); return; }
  if (pk && pk.kind === 'animal') {
    if (tool === 'brush') queueJob({ type: 'animal', id: pk.a.id, act: 'brush' });
    else openPanel('animal', { a: pk.a });
    return;
  }
  if (pk && pk.kind === 'building' && pk.b.kind === 'farmhouse') { queueJob({ type: 'door' }); return; }
  if (pk && pk.kind === 'building') {
    if (!pk.b.done || ['farmhouse', 'bin', 'silo'].includes(pk.b.kind) || tool !== 'seeds' && tool !== 'can' && tool !== 'hoe' && tool !== 'sickle') { queueJob({ type: 'building', id: pk.b.id }); return; }
  }
  if (pk && pk.kind === 'obj') { tx = pk.x; ty = pk.y; }
  const act = tileAction(tool, tx, ty);
  if (act === 'collect') { queueJob({ type: 'collect', act: 'collect', x: tx, y: ty }); return; }
  if (act === 'empty') { toast('水壺空了，點池塘裝水', 'bad'); return; }
  if (act) { queueJob({ type: 'tool', tool, x: tx, y: ty }); return; }
  if (tool === 'seeds' && ground(tx, ty) === 1 && !cropAt(tx, ty) && !(st.seeds[st.selSeed] > 0)) { toast('沒有' + D.CROPS[st.selSeed].name + '種子了，下面直接買', 'bad'); return; }
  if (inMap(tx, ty) && walkable(tx, ty)) queueJob({ type: 'move', x: tx, y: ty });
  else if (inMap(tx, ty)) queueJob({ type: 'tool', tool: 'none', x: tx, y: ty });
}
function rightClick(cx, cy) {
  const st = G.st;
  if (R.ui.build) { endBuild(); return; }
  if (inHome()) { const hp = pickAt(cx, cy); if (hp && hp.kind === 'pet') openPanel('pet'); else cancelJobs(); return; }
  const pk = pickAt(cx, cy);
  if (pk && pk.kind === 'pet') { openPanel('pet'); return; }
  if (pk && pk.kind === 'building' && pk.b.kind === 'farmhouse') { queueJob({ type: 'door' }); return; }
  let [tx, ty] = screenToTile(cx, cy);
  if (pk && pk.kind === 'animal') { openPanel('animal', { a: pk.a }); return; }
  if (pk && pk.kind === 'building') { queueJob({ type: 'building', id: pk.b.id }); return; }
  if (pk && pk.kind === 'obj') { tx = pk.x; ty = pk.y; }
  const o = objAt(tx, ty), c = cropAt(tx, ty);
  if (o && (o.k === 'egg' || o.k === 'truffle')) { queueJob({ type: 'collect', act: 'collect', x: tx, y: ty }); return; }
  if (c && ripe(c)) { queueJob({ type: 'hand', act: 'harvest', x: tx, y: ty }); return; }
  const b = buildingAt(tx, ty);
  if (b) { queueJob({ type: 'building', id: b.id }); return; }
  cancelJobs();
}

function updateTip(e) {
  const tip = $('#tip');
  const st = G.st;
  if (!st || !R.hover || UI.open) { tip.hidden = true; return; }
  if (inHome()) { homeTip(e); return; }
  const pk = pickAt(e.clientX, e.clientY);
  const { x, y } = R.hover;
  let t = '';
  const tool = D.TOOLS[st.tool].id;
  R.ui.target = null;
  if (pk && pk.kind === 'pet') {
    t = petTip();
  } else if (pk && pk.kind === 'animal') {
    const a = pk.a, d = D.ANIMALS[a.sp];
    t = `<b>${a.name}</b> ${a.sex === 'f' ? '♀' : '♂'}${a.baby ? d.baby : d.name}・心情 ${Math.round(a.mood)}・<span class="hearts">♥${Math.floor(a.love || 0)}</span>${a.sick ? '・<span class="bad">生病</span>' : ''}${a.preg ? '・' + d.pregWord + '中' : ''}${a.prod && a.sp === 'cow' ? '・可以擠奶' : ''}${a.prod && a.sp === 'sheep' && !a.baby ? '・羊毛長好了' : ''}<br><span class="muted">${tool === 'brush' ? '左鍵：刷毛' : '左鍵 / 右鍵：看資料'}</span>`;
  } else if (pk && pk.kind === 'building') {
    const b = pk.b;
    const name = { farmhouse: '農舍', bin: '出貨箱' }[b.kind] || D.BUILDINGS[b.kind]?.name;
    t = `<b>${name}</b>${b.done ? '' : '（施工中，還要 ' + b.days + ' 天）'}<br><span class="muted">${{ farmhouse: '點一下：進屋（晚上回家上床睡覺）', bin: '點一下：出貨', silo: '點一下：補飼料' }[b.kind] || ''}</span>`;
  } else if (inMap(x, y)) {
    const tx = pk && pk.kind === 'obj' ? pk.x : x, ty = pk && pk.kind === 'obj' ? pk.y : y;
    const o = objAt(tx, ty), c = cropAt(tx, ty);
    const parts = [];
    if (c) {
      const cd = D.CROPS[c.c];
      parts.push(c.dead ? '<b>枯掉的' + cd.name + '</b>（用鐮刀清掉）' : `<b>${cd.name}</b> ${ripe(c) ? '<span class="good">可以收成了！</span>' : c.age + ' / ' + cd.grow + ' 天'}・${st.wet[ty * D.N + tx] ? '💧已澆水' : '<span class="bad">還沒澆水</span>'}`);
    }
    if (o) {
      const names = { tree: '樹', edge: '邊界樹林（砍不掉）', stump: '樹樁', stone: '石頭', boulder: '大石頭', weed: '雜草', branch: '斷枝', fence: '柵欄', gate: '柵欄門', egg: '雞蛋', truffle: '松露' };
      parts.push('<b>' + (o.q ? '優質' : '') + (names[o.k] || o.k) + '</b>' + (o.q ? ' ✨' : ''));
    }
    if (!o && !c) {
      const g = ground(tx, ty);
      parts.push(['草地', '翻好的土', '', '石板路', '池塘'][g] + (g === 1 && st.wet[ty * D.N + tx] ? '（濕的）' : ''));
    }
    const act = tileAction(tool, tx, ty);
    const ACT = { till: '翻土', water: '澆水', refill: '裝水', plant: '種' + D.CROPS[st.selSeed].name, cut: '割草', harvest: '收成', clearcrop: '清掉', chop: '砍', mine: '敲', unground: '敲回草地', collect: '撿起來', empty: '水壺空了', fish: '釣魚' };
    if (act) { parts.push('<span class="muted">左鍵：' + ACT[act] + '</span>'); R.ui.target = 'tile'; }
    else if (c && ripe(c)) parts.push('<span class="muted">右鍵：收成</span>');
    if (penAt(tx, ty)) parts.push('<span class="muted">（牧場裡）</span>');
    t = parts.join('<br>');
  }
  if (!t || R.ui.build) { tip.hidden = true; return; }
  tip.innerHTML = t;
  tip.hidden = false;
  const w = tip.offsetWidth;
  tip.style.left = Math.min(innerWidth - w - 8, e.clientX + 14) + 'px';
  tip.style.top = (e.clientY + 18) + 'px';
}

cv.addEventListener('wheel', e => {
  if (mode !== 'game' || UI.open) return;
  e.preventDefault();
  selectTool(G.st.tool + (e.deltaY > 0 ? 1 : -1));
}, { passive: false });

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (mode !== 'game') return;
  if (e.target.tagName === 'INPUT') return;
  if (fishing) {
    if (k === ' ' || k === 'enter') { e.preventDefault(); fishPress(); }
    if (k === 'escape') endFishing('收竿了', false);
    return;
  }
  if (k === 'escape') {
    if (UI.open) closePanel();
    else if (R.ui.build) endBuild();
    else cancelJobs();
    return;
  }
  if (UI.open) return;
  if (k >= '1' && k <= String(D.TOOLS.length)) { selectTool(+k - 1); return; }
  keys.add(k);
  if (k === 'shift') keys.add('shift');
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
});
addEventListener('keyup', e => { keys.delete(e.key.toLowerCase()); if (e.key === 'Shift') keys.delete('shift'); });
addEventListener('blur', () => keys.clear());

$('#bZoomIn').onclick = () => { setZoom(R.zoom + 1); zoomFor[zoomScene] = R.zoom; sfx('click'); };
$('#bZoomOut').onclick = () => { setZoom(R.zoom - 1); zoomFor[zoomScene] = R.zoom; sfx('click'); };
$('#bMute').onclick = () => { audioInit(); setMuted(!isMuted()); $('#bMute').textContent = isMuted() ? '🔇' : '🔊'; };

// ---------------------------------------------------------------- 主迴圈
function loop(now) {
  const dt = Math.min(0.1, (now - lastT) / 1000);
  lastT = now;
  if (mode === 'game') {
    updateFishing(dt);
    update(dt);
    updateHUD(dt);
    saveTimer += dt;
    if (saveTimer > 60) { saveTimer = 0; saveGame(); }
    const di = dateInfo();
    music(di.season, G.st.time >= 20 * 60);
  } else if (G.st) {
    // 標題畫面：背景慢慢換季、時間流動
    G.st.time = 10 * 60 + (now / 1000 % 30) * 10;
    G.st.day = 1 + Math.floor(now / 1000 / 6) % 4 * 7;
    G.player.fx = 22 + Math.sin(now / 9000) * 4;
    G.player.fy = 15 + Math.cos(now / 9000) * 2;
    G.player.action = 'stand';
  }
  if (mode === 'creator') drawCreator(dt);
  draw(dt);
  requestAnimationFrame(loop);
}

function saveNow() { if (mode === 'game') saveGame(); }
addEventListener('beforeunload', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
addEventListener('pagehide', saveNow);

// ---------------------------------------------------------------- 開始
async function boot() {
  initRender(cv);
  setZoom(innerWidth >= 1500 ? 3 : 2);
  try {
    await loadSprites('art/sprites.json');
  } catch (err) {
    document.body.insertAdjacentHTML('beforeend', '<p class="wood" style="position:fixed;left:16px;top:16px;z-index:99">讀不到美術資料（art/sprites.json）。請用網頁伺服器開啟。</p>');
    return;
  }
  $('#bMute').textContent = isMuted() ? '🔇' : '🔊';
  bindUI({
    startBuild,
    schedChanged: () => { invalidateTasks(); refreshBadge(); },
    sleep: () => sleep(false),
    menu: (m) => {
      if (m === 'save') { const ok = saveGame(); showToast(ok ? '存好了' : '存檔失敗（瀏覽器不允許儲存）', ok ? '' : 'bad'); }
      if (m === 'export') { saveGame(); exportSlot(G.slot); }
      if (m === 'title') { saveGame(); closePanel(); showTitle(); }
    },
  });
  showTitle();
  requestAnimationFrame(loop);
}
window.__ranch = { G, endDay, forecast, openPanel, closePanel, R };
boot();
