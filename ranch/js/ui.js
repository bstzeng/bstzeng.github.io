// 介面：HUD、工具列、種子袋、所有視窗
import * as D from './data.js';
import {
  G, toast, dateInfo, clock, inv, addItem, spend, feedCap, depositFeed, pens, penInfo, penFree, addAnimal, animalAct,
  animalPrice, canBreed, hire, fire, buildCost, unlocked, rushBuilding, goalProgress, completeGoal, checkGoals, endDay,
  WEATHER_ZH, WEATHER_ICON, toolTier, season, sellAnimal,
} from './game.js';
import { forecast } from './sched.js';
import { iconURL, charFrame, animalFrame } from './sprites.js';
import { canCook, cook, eat, haveIng, adoptPet, petPet, fishNow } from './extras.js';
import { R } from './render.js';
import { sfx } from './audio.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ic = (name, cls = '') => `<img class="ic ${cls}" src="${iconURL(name)}" alt="">`;
const money = n => n.toLocaleString('zh-TW');
const hearts = (v) => { const n = Math.floor(v || 0); return '<span class="hearts" title="好感 ' + n + ' / 10">' + '♥'.repeat(n) + '<span class="off">' + '♥'.repeat(10 - n) + '</span></span>'; };
export const UI = { open: null, tab: {}, onClose: null };

// ---------------------------------------------------------------- 訊息
export function showToast(msg, kind = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.textContent = msg;
  $('#toasts').appendChild(el);
  while ($('#toasts').children.length > 4) $('#toasts').firstChild.remove();
  setTimeout(() => el.remove(), kind === 'goal' ? 4500 : 2600);
  if (kind === 'bad') sfx('bad');
}

// ---------------------------------------------------------------- HUD
let hudT = 0;
export function updateHUD(dt, force = false) {
  const st = G.st;
  if (!st) return;
  hudT -= dt;
  if (hudT > 0 && !force) return;
  hudT = 0.25;
  const di = dateInfo();
  $('#hDate').textContent = `第 ${di.year} 年　${D.SEASON_EMOJI[di.season]} ${D.SEASONS[di.season]}　第 ${di.dos} 天`;
  $('#hTime').textContent = '🕒 ' + clock();
  $('#hWeather').innerHTML = `${WEATHER_ICON[st.weather]} 明天 ${WEATHER_ICON[st.tomorrow]}`;
  $('#hWeather').title = '今天' + WEATHER_ZH[st.weather] + '，明天' + WEATHER_ZH[st.tomorrow];
  $('#hMoney').textContent = money(st.money) + ' 元';
  const sp = st.stamina / st.maxStamina;
  $('#hStamina').style.width = (sp * 100) + '%';
  $('#hStamina').style.background = sp < .25 ? '#e07a62' : '#9ad06a';
  $('#hStaminaTxt').textContent = '體力 ' + Math.ceil(st.stamina);
  const extra = [];
  const tool = D.TOOLS[st.tool].id;
  if (tool === 'can') extra.push('💧 水壺 ' + st.water + ' / ' + D.CAN_CAP[toolTier('can')]);
  if (tool === 'seeds') extra.push('🌱 ' + D.CROPS[st.selSeed].name + ' 種子 ' + (st.seeds[st.selSeed] || 0));
  if (st.animals.length || st.feed) extra.push('🌾 飼料倉 ' + st.feed + ' / ' + feedCap());
  const working = st.workers.filter(w => w._on).length;
  if (st.workers.length) extra.push('👥 ' + (st.strike ? '員工罷工中' : st.time >= D.WORK_END ? '員工已下班' : working + ' 人上工中'));
  if (tool === 'rod') extra.push('🎣 池塘現在有 ' + fishNow().length + ' 種魚');
  if (st.buff && (st.buff.speed || st.buff.thrift || st.buff.both)) extra.push('🍰 ' + D.BUFF_ZH[st.buff.both ? 'both' : st.buff.speed && st.buff.thrift ? 'both' : st.buff.speed ? 'speed' : 'thrift']);
  if (st.tomorrow === 'typhoon') extra.push('<b class="bad">🌀 颱風警報：明天颱風</b>');
  $('#hExtra').innerHTML = extra.join('<br>');
  if (UI.open === 'sched' && st.time - (UI.schedT || 0) > 15) renderPanel();
}

export function buildHotbar() {
  const st = G.st;
  $('#hotbar').innerHTML = D.TOOLS.map((t, i) => `
    <button class="slotb ${st.tool === i ? 'sel' : ''}" data-tool="${i}" title="${t.name}（${D.TIER_NAMES[toolTier(t.id)]}）：${t.desc}">
      <span class="k">${t.key}</span><img src="${iconURL('tool_' + t.id + '_' + toolTier(t.id))}" alt="${t.name}">
      <span class="t">${D.TIER_NAMES[toolTier(t.id)]}</span>
      ${t.id === 'can' ? `<span class="n">${st.water}</span>` : ''}
    </button>`).join('');
  buildSeedbar();
}
export function selectTool(i) {
  const st = G.st;
  st.tool = (i + D.TOOLS.length) % D.TOOLS.length;
  sfx('click');
  buildHotbar();
  updateHUD(0, true);
}

export function buildSeedbar() {
  const st = G.st;
  const bar = $('#seedbar');
  if (D.TOOLS[st.tool].id !== 'seeds') { bar.hidden = true; return; }
  bar.hidden = false;
  const s = season();
  bar.innerHTML = D.CROP_IDS.map(id => {
    const c = D.CROPS[id];
    const ok = c.seasons.includes(s);
    return `<div class="seed ${st.selSeed === id ? 'sel' : ''} ${ok ? '' : 'off'}" data-seed="${id}" title="${c.name}：${c.seasons.map(x => D.SEASONS[x]).join('、')}天種，${c.grow} 天長大${c.regrow ? '，收成後 ' + c.regrow + ' 天再長' : ''}，賣 ${c.sell} 元${ok ? '' : '（這季不能在戶外種）'}">
      ${ic('seed_' + id, 's')}<span>${c.name} ×${st.seeds[id] || 0}</span>
      <span class="muted">${c.seed} 元</span>
      <span><button class="btn" data-buyseed="${id}" data-n="1">+1</button><button class="btn" data-buyseed="${id}" data-n="10">+10</button></span>
    </div>`;
  }).join('');
}
export function buySeed(id, n) {
  const st = G.st;
  const cost = D.CROPS[id].seed * n;
  if (!spend(cost)) return toast('錢不夠（' + cost + ' 元）', 'bad');
  st.seeds[id] = (st.seeds[id] || 0) + n;
  st.selSeed = id;
  sfx('coin');
  buildSeedbar();
  updateHUD(0, true);
}

// ---------------------------------------------------------------- 視窗
export function openPanel(name, opts = {}) {
  UI.open = name;
  UI.opts = opts;
  G.paused = true;
  $('#modal').hidden = false;
  renderPanel();
  sfx('click');
}
export function closePanel() {
  if (!UI.open) return;
  const cb = UI.onClose;
  UI.open = null; UI.onClose = null;
  $('#modal').hidden = true;
  G.paused = !!R.ui.build || !$('#typhoon').hidden;
  buildHotbar();
  updateHUD(0, true);
  if (cb) cb();
}
export function renderPanel() {
  const name = UI.open;
  if (!name) return;
  const f = PANELS[name];
  const [title, body] = f(UI.opts || {});
  $('#mTitle').innerHTML = title;
  $('#mBody').innerHTML = body;
  if (name === 'sched') drawTimeline();
  for (const cv of $('#mBody').querySelectorAll('canvas[data-pet]')) {
    const fr = animalFrame(cv.dataset.pet, 'adult', 'stand', 0, 3);
    cv.width = fr.w; cv.height = fr.h;
    cv.getContext('2d').drawImage(fr.cv, 0, 0);
  }
  for (const cv of $('#mBody').querySelectorAll('canvas[data-look]')) {
    const look = JSON.parse(cv.dataset.look);
    const fr = charFrame(look, +(cv.dataset.dir || 4), 'stand', 0);
    cv.width = 18; cv.height = 24;
    cv.getContext('2d').drawImage(fr.cv, 0, 0);
  }
}
const tabs = (panel, list) => {
  const cur = UI.tab[panel] || list[0][0];
  return `<div class="tabs">${list.map(([id, label]) => `<button class="btn small ${cur === id ? 'sel' : ''}" data-tab="${panel}:${id}">${label}</button>`).join('')}</div>`;
};
const curTab = (panel, def) => UI.tab[panel] || def;

const PANELS = {
  // ---------------- 商店
  shop() {
    const st = G.st;
    const t = curTab('shop', 'seeds');
    let h = tabs('shop', [['seeds', '🌱 種子'], ['goods', '🌾 飼料和道具'], ['animals', '🐮 買動物'], ['sellA', '💰 賣動物'], ['tools', '🔧 工具升級']]);
    if (t === 'seeds') {
      h += `<p class="muted">現在是${D.SEASONS[season()]}天。拿著種子袋時，畫面下方也能直接買。</p><div class="list">`;
      for (const id of D.CROP_IDS) {
        const c = D.CROPS[id];
        const ok = c.seasons.includes(season());
        h += `<div class="item">${ic('seed_' + id)}<div class="grow"><b>${c.name}</b> <span class="${ok ? 'good' : 'muted'}">${c.seasons.map(x => D.SEASONS[x]).join('、')}天</span><br>
          <span class="muted">${c.grow} 天長大${c.regrow ? '・收成後 ' + c.regrow + ' 天再長' : ''}${c.feed ? '・可當飼料（1 根 = ' + c.feed + ' 份）' : ''}・賣 ${c.sell} 元・背包 ${st.seeds[id] || 0}</span></div>
          <span class="price">${c.seed} 元</span><button class="btn" data-buyseed="${id}" data-n="1">買 1</button><button class="btn" data-buyseed="${id}" data-n="10">買 10</button></div>`;
      }
      h += '</div>';
    } else if (t === 'goods') {
      const cap = feedCap();
      h += `<div class="box">🌾 飼料倉：<b>${st.feed}</b> / ${cap} 份${cap ? '' : '（還沒有飼料倉）'}。買的乾草會直接倒進飼料倉，倒不下的放背包。</div><div class="list">`;
      for (const id of ['hay', 'medicine', 'breed', 'wood', 'stone']) {
        const it = D.ITEMS[id];
        const desc = { hay: '動物的飼料，1 捆 = 1 份', medicine: '治好生病的動物（員工也會自己買來用）', breed: '對成年母動物使用，一定會懷孕（同牧場要有成年公的）', wood: '蓋東西用', stone: '蓋東西用' }[id];
        h += `<div class="item">${ic(it.icon)}<div class="grow"><b>${it.name}</b><br><span class="muted">${desc}・背包 ${inv(id)}</span></div>
          <span class="price">${it.buy} 元</span><button class="btn" data-buy="${id}" data-n="1">買 1</button><button class="btn" data-buy="${id}" data-n="10">買 10</button></div>`;
      }
      h += '</div>';
    } else if (t === 'animals') {
      const ps = pens().list;
      if (!ps.length) h += '<div class="box warn">還沒有用柵欄圍好的牧場。到「建造」放柵欄，圍成一圈（留一個柵欄門）。</div>';
      const pid = UI.opts.pen || (ps[0] && ps[0].id);
      if (ps.length > 1) h += '<div class="row">放到：' + ps.map((p, i) => `<button class="btn small ${p.id === pid ? 'sel' : ''}" data-pen="${p.id}">牧場 ${i + 1}（空位 ${penFree(p.id).toFixed(1)}）</button>`).join('') + '</div>';
      const free = pid ? penFree(pid) : 0;
      h += `<p class="muted">每隻動物要的空間：雞 1 格、羊 3 格、豬 3 格、牛 4 格（寶寶一半）。這個牧場還有 <b>${free.toFixed(1)}</b> 格空位。</p><div class="list">`;
      for (const sp of D.SPECIES) {
        const a = D.ANIMALS[sp];
        const prodName = D.ITEMS[a.product].name;
        const room = free >= a.area;
        h += `<div class="item"><div class="grow"><b>${a.name}</b>　<span class="muted">每天吃 ${a.feed} 份飼料・${a.femaleOnly ? '母的' : '公母都'}會產${prodName}${a.every ? '（每 ' + a.every + ' 天）' : ''}・${a.pregWord} ${a.preg} 天・寶寶 ${a.grow} 天長大・要 ${a.area} 格</span></div>
          <span class="price">${a.buy} 元</span>
          <button class="btn ${room ? '' : 'off'}" data-buyanimal="${sp}" data-sex="f">買母的</button><button class="btn ${room ? '' : 'off'}" data-buyanimal="${sp}" data-sex="m">買公的</button></div>`;
      }
      h += '</div>';
    } else if (t === 'sellA') {
      if (!st.animals.length) h += '<p class="muted">還沒有動物。</p>';
      h += '<div class="list">' + st.animals.map(a => `<div class="item"><div class="grow"><b>${esc(a.name)}</b> ${a.sex === 'f' ? '♀' : '♂'} ${a.baby ? D.ANIMALS[a.sp].baby : D.ANIMALS[a.sp].name}<br><span class="muted">心情 ${Math.round(a.mood)}${a.sick ? '・生病' : ''}${a.preg ? '・' + D.ANIMALS[a.sp].pregWord + '中' : ''}</span></div>
        <span class="price">${animalPrice(a)} 元</span><button class="btn danger" data-sellanimal="${a.id}">賣掉</button></div>`).join('') + '</div>';
    } else if (t === 'tools') {
      h += '<p class="muted">升級後：鋤頭、水壺、種子、鐮刀一次處理的範圍變大（1 格 → 1×3 → 3×3），每次用的體力變少；斧頭、十字鎬力道變強；水壺裝更多水；刷子讓動物更開心。員工用的也是農場的工具。</p><div class="list">';
      for (const t2 of D.TOOLS) {
        const tier = toolTier(t2.id);
        const next = tier + 1;
        let eff = D.AREA_TOOLS.includes(t2.id) ? '範圍 ' + D.TIER_AREA[tier] + (next < 3 ? ' → ' + D.TIER_AREA[next] : '') : '';
        if (t2.id === 'can') eff += '・水量 ' + D.CAN_CAP[tier] + (next < 3 ? ' → ' + D.CAN_CAP[next] : '');
        if (t2.id === 'axe' || t2.id === 'pick') eff = '力道 ×' + D.TIER_POWER[tier] + (next < 3 ? ' → ×' + D.TIER_POWER[next] : '');
        if (t2.id === 'brush') eff = '心情 +' + D.BRUSH_MOOD[tier] + (next < 3 ? ' → +' + D.BRUSH_MOOD[next] : '');
        if (t2.id === 'rod') eff = '綠區 ' + Math.round(D.ROD_ZONE[tier] * 100) + '%' + (next < 3 ? ' → ' + Math.round(D.ROD_ZONE[next] * 100) + '%' : '') + '・稀有魚 ×' + D.ROD_RARE[tier] + (next < 3 ? ' → ×' + D.ROD_RARE[next] : '');
        eff += '・體力 ' + (t2.cost * D.TIER_COST_MUL[tier]).toFixed(1).replace('.0', '') + (next < 3 ? ' → ' + (t2.cost * D.TIER_COST_MUL[next]).toFixed(1).replace('.0', '') : '');
        h += `<div class="item">${ic('tool_' + t2.id + '_' + tier)}<div class="grow"><b>${t2.name}</b>（${D.TIER_NAMES[tier]}）<br><span class="muted">${eff}</span></div>
          ${next < 3 ? `<span class="price">${money(D.UPGRADE_PRICE[next])} 元</span><button class="btn" data-upgrade="${t2.id}">升到${D.TIER_NAMES[next]}</button>` : '<span class="good">已經最強</span>'}</div>`;
      }
      h += '</div>';
    }
    return ['🏪 商店　<span class="muted">' + money(st.money) + ' 元</span>', h];
  },

  // ---------------- 建造
  build() {
    const st = G.st;
    let h = '<p class="muted">大建築交給外面的建築公司，付錢後 7 天完工（多付一倍錢加急，3 天）。材料不夠時可以用錢補（1 份 ' + D.MAT_PRICE + ' 元）。木材用斧頭砍樹，石材用十字鎬敲石頭。</p>';
    h += `<div class="row"><span>${ic('item_wood', 's')} 木材 ${inv('wood')}</span><span>${ic('item_stone', 's')} 石材 ${inv('stone')}</span></div><h3>交給建築公司</h3><div class="list">`;
    for (const [k, b] of Object.entries(D.BUILDINGS)) {
      const ok = unlocked(k);
      const c = buildCost(k);
      h += `<div class="item"><div class="grow"><b>${b.name}</b>（${b.w}×${b.h}）<br><span class="muted">${b.desc}</span><br>
        <span>${money(b.money)} 元${b.wood ? '・木材 ' + b.wood : ''}${b.stone ? '・石材 ' + b.stone : ''}</span>
        ${c.lackW + c.lackS ? `<span class="bad">（材料不夠，總共要付 ${money(c.money)} 元）</span>` : ''}</div>
        ${ok ? `<button class="btn" data-place="${k}">選位置</button>` : `<span class="muted">🔒 完成目標「${D.GOALS.find(g => g.id === b.unlock).name}」解鎖</span>`}</div>`;
    }
    h += '</div><h3>自己蓋（立刻完成）</h3><div class="list">';
    for (const [k, b] of Object.entries(D.SMALL_BUILD)) {
      h += `<div class="item"><div class="grow"><b>${b.name}</b><br><span class="muted">${b.wood ? '木材 ' + b.wood : '石材 ' + b.stone}（沒有就付 ${(b.wood || b.stone) * D.MAT_PRICE} 元）・按住拖曳可以一次放一整排</span></div><button class="btn" data-place="${k}">開始放</button></div>`;
    }
    h += `<div class="item"><div class="grow"><b>搬移建築</b><br><span class="muted">點一棟建築，再點新位置（農舍不能動）</span></div><button class="btn" data-place="move">搬移</button></div>`;
    h += `<div class="item"><div class="grow"><b>拆除</b><br><span class="muted">點柵欄、柵欄門、石板路或建築拆掉；建築退還一半的錢和材料</span></div><button class="btn danger" data-place="remove">拆除模式</button></div></div>`;
    const sites = st.buildings.filter(b => !b.done);
    if (sites.length) {
      h += '<h3>施工中</h3><div class="list">' + sites.map(b => `<div class="item"><div class="grow"><b>${D.BUILDINGS[b.kind].name}</b>　還要 ${b.days} 天${b.rush ? '（已加急）' : ''}
        <div class="bar"><i style="width:${(1 - b.days / b.total) * 100}%"></i></div></div>${b.rush ? '' : `<button class="btn" data-rush="${b.id}">加急（${money(D.BUILDINGS[b.kind].money)} 元）</button>`}</div>`).join('') + '</div>';
    }
    return ['🔨 建造', h];
  },

  // ---------------- 排班
  sched() {
    const st = G.st;
    UI.schedT = st.time;
    const fc = forecast();
    UI.fc = fc;
    let status;
    if (st.typhoonDay) status = '颱風天，員工放假';
    else if (st.strike) status = '<span class="bad">今天付不出薪水，員工罷工</span>';
    else if (!st.workers.length) status = '還沒有員工（到「員工」雇人）';
    else if (st.time >= D.WORK_END) status = '員工已經下班了（明天 6:00 再來）';
    else status = `今天 ${fc.workers} 人上班，從 ${clock(fc.T0)} 排到 18:00`;
    let h = `<div class="row"><span>${status}</span></div>`;
    if (fc.mustLeft > 0) {
      h += `<div class="box warn">⚠ 「必做」的工作預計還有 <b>${fc.mustLeft}</b> 件今天做不完。${fc.need ? '再雇 <b>' + fc.need + '</b> 人就做得完；' : ''}也可以把重要的工作往上拉、把不急的改成「有空再做」，或自己去做。</div>`;
    } else if (st.workers.length && !st.strike) {
      h += `<div class="box ok">✓ 「必做」的工作今天都做得完${fc.freeLeft ? '；「有空再做」還會剩 ' + fc.freeLeft + ' 件' : ''}。</div>`;
    }
    h += '<canvas class="timeline" id="tl" width="600" height="10"></canvas>';
    h += '<div class="legend">' + D.TASK_IDS.map(t => `<span><i style="background:${D.TASKS[t].color}"></i>${D.TASKS[t].name}</span>`).join('') + '<span><i style="background:#b8303a"></i>做不完</span></div>';
    h += '<h3>工作順序（拖曳或按 ▲▼ 排順序；員工會先做完「必做」再做「有空再做」）</h3><div class="list" id="taskList">';
    for (const t of st.sched.order) {
      const d = D.TASKS[t];
      const p = fc.per[t];
      const cat = st.sched.cat[t];
      let est = '';
      if (cat === 'never') est = `<span class="muted">今天 ${p.total} 件・不做</span>`;
      else if (!p.total) est = '<span class="muted">今天沒有</span>';
      else if (p.left > 0) est = `<span class="bad">⚠ ${p.total} 件，${p.left} 件做不完</span>`;
      else est = `<span class="good">${p.total} 件・預計 ${clock(p.finish)} 做完</span>`;
      h += `<div class="task ${cat}" draggable="true" data-task="${t}">
        <span class="handle">⋮⋮</span>${ic(d.icon)}
        <div><b>${d.name}</b> <span class="est">${est}</span>${d.desc ? '<br><span class="muted">' + d.desc + '</span>' : ''}</div>
        <div class="ctrl row"><span class="cats">${[['must', '必做'], ['free', '有空再做'], ['never', '不做']].map(([c, l]) => `<button class="btn ${cat === c ? 'sel' : ''}" data-cat="${t}:${c}">${l}</button>`).join('')}</span>
        <span class="arrows"><button class="btn" data-move="${t}:-1">▲</button><button class="btn" data-move="${t}:1">▼</button></span></div></div>`;
    }
    h += '</div>';
    h += `<h3>員工收成、撿到的產品</h3><div class="row"><button class="btn ${st.sched.ship ? 'sel' : ''}" data-ship="1">直接放進出貨箱（晚上賣掉）</button><button class="btn ${!st.sched.ship ? 'sel' : ''}" data-ship="0">放進背包</button></div>
      <p class="muted">預估用：員工走路距離、每件工作花的時間、水壺沒水要回池塘裝水。下雨天不用澆水；灑水器範圍內的田早上就澆好了。</p>`;
    return ['📋 排班', h];
  },

  // ---------------- 員工
  staff() {
    const st = G.st;
    const total = st.workers.reduce((s, w) => s + w.wage, 0);
    let h = `<p class="muted">員工每天早上 6:00 上班、18:00 下班，什麼工作都會做，照「排班」的順序做事。薪水每天早上先付；付不出來那天就不上班。</p>
      <div class="box">目前 ${st.workers.length} 人，每天薪水共 <b>${money(total)}</b> 元。</div><h3>我的員工</h3><div class="list">`;
    if (!st.workers.length) h += '<p class="muted">還沒有員工。</p>';
    for (const w of st.workers) {
      const state = st.strike ? '罷工' : w._on ? (w._task ? '正在' + (D.TASKS[w._task.type]?.name || ({ refill: '裝水', ship: '出貨' }[w._task.type] || '')) : '找事做') : (st.time >= D.WORK_END ? '下班' : w.paidDay === st.day ? '上班途中' : '明天上班');
      h += `<div class="item"><canvas class="portrait" data-look='${JSON.stringify(w.look)}'></canvas><div class="grow"><b>${esc(w.name)}</b>　日薪 ${w.wage} 元<br><span class="muted">${state}</span></div><button class="btn danger" data-fire="${w.id}">解雇</button></div>`;
    }
    h += '</div><h3>今天來應徵的人</h3><div class="list">';
    for (const [i, c] of st.candidates.entries()) {
      h += `<div class="item"><canvas class="portrait" data-look='${JSON.stringify(c.look)}'></canvas><div class="grow"><b>${esc(c.name)}</b><br><span class="muted">日薪 ${c.wage} 元・全能</span></div><button class="btn primary" data-hire="${i}">雇用</button></div>`;
    }
    if (!st.candidates.length) h += '<p class="muted">今天沒有人了，明天再來看看。</p>';
    return ['👥 員工', h + '</div>'];
  },

  // ---------------- 背包
  inv() {
    const st = G.st;
    let h = `<div class="box">🌾 飼料倉 ${st.feed} / ${feedCap()} 份　💧 水壺 ${st.water} / ${D.CAN_CAP[toolTier('can')]}</div><h3>物品</h3><div class="grid">`;
    const items = Object.entries(st.inv).filter(([, n]) => n > 0);
    if (!items.length) h += '<p class="muted">背包是空的。</p>';
    for (const [id, n] of items) {
      const it = D.ITEMS[id];
      h += `<div class="cell">${ic(it.icon)}<span>${it.name}<br>×${n}</span>${it.dish ? `<button class="btn small primary" data-eat="${id}" title="體力 +${D.RECIPES[id.slice(5)].sta}">吃</button>` : ''}</div>`;
    }
    h += '</div><h3>種子</h3><div class="grid">';
    for (const id of D.CROP_IDS) if (st.seeds[id]) h += `<div class="cell">${ic('seed_' + id)}<span>${D.CROPS[id].name}<br>×${st.seeds[id]}</span></div>`;
    h += `</div><h3>🐟 魚類圖鑑　<span class="muted">${Object.keys(st.stats.fishKinds).length} / ${D.FISH_IDS.length}</span></h3><div class="grid">`;
    for (const id of D.FISH_IDS) {
      const f = D.FISH[id], n = st.stats.fishKinds[id];
      const when = [f.seasons.length === 4 ? '四季' : f.seasons.map(x => D.SEASONS[x]).join('、') + '天', f.hours ? f.hours[0] + '～' + f.hours[1] + ' 點' : '', f.rain ? '雨天' : '', f.night ? '晚上或雨天' : ''].filter(Boolean).join('・');
      h += `<div class="cell" title="${n ? f.name + '：賣 ' + f.sell + ' 元・' + when : '還沒釣過'}">${ic('fish_' + id, n ? '' : 'unknown')}<span>${n ? f.name + '<br>×' + n : '？？？<br><span class="muted">' + when + '</span>'}</span></div>`;
    }
    h += '</div><p class="muted">要賣東西：點農舍旁邊的出貨箱。要補飼料：點飼料倉。料理在家裡的廚房做。</p>';
    return ['🎒 背包', h];
  },

  // ---------------- 目標
  goals() {
    const st = G.st;
    checkGoals();
    let h = '<p class="muted">沒有結局，完成目標會拿到獎勵、解鎖新建築。全部完成之後還是可以繼續玩。</p><div class="list">';
    for (const g of D.GOALS) {
      const done = st.goals[g.id];
      const pr = g.need ? Math.min(g.need, goalProgress(g)) : (done ? 1 : 0);
      const r = g.reward || {};
      const rw = [r.money ? money(r.money) + ' 元' : '', r.hay ? '乾草 ×' + r.hay : '', r.breed ? '配種劑 ×' + r.breed : '', g.unlock ? '解鎖「' + g.unlock + '」' : '', g.id === 'g15' ? '金色獎盃 🏆' : ''].filter(Boolean).join('、');
      h += `<div class="item"><span>${done ? '✅' : '⬜'}</span><div class="grow"><b>${g.name}</b>${rw ? '<br><span class="muted">獎勵：' + rw + '</span>' : ''}
        ${g.need && !done ? `<div class="bar"><i style="width:${pr / g.need * 100}%"></i></div><span class="muted">${money(pr)} / ${money(g.need)}</span>` : ''}</div>${done ? '<span class="good">第 ' + done + ' 天完成</span>' : ''}</div>`;
    }
    return ['🏆 牧場目標　<span class="muted">' + Object.keys(st.goals).length + ' / ' + D.GOALS.length + '</span>', h + '</div>'];
  },

  // ---------------- 選單
  menu() {
    const h = `<div class="list">
      <div class="item"><div class="grow"><b>存檔</b><br><span class="muted">每分鐘、每晚睡覺、關掉網頁時都會自動存進瀏覽器</span></div><button class="btn" data-menu="save">現在存</button></div>
      <div class="item"><div class="grow"><b>匯出存檔</b><br><span class="muted">下載一個小檔案，換電腦或清掉瀏覽器資料也能救回農場</span></div><button class="btn" data-menu="export">下載</button></div>
      <div class="item"><div class="grow"><b>回到標題畫面</b><br><span class="muted">會先存檔</span></div><button class="btn" data-menu="title">回標題</button></div>
      </div>
      <h3>操作</h3>
      <div class="box">
      <b>左鍵點地板</b>：走過去（點得遠會自動跑）。<br>
      <b>左鍵點東西</b>：走過去用手上的工具處理（鋤頭翻土、水壺澆水、斧頭砍樹⋯）。<br>
      <b>拿著工具按住左鍵拖曳</b>：一次排好好幾格，小人會一格一格做。<br>
      <b>右鍵</b>：空手互動（打開動物資料、撿雞蛋、收成、打開出貨箱／飼料倉、進農舍），或取消動作。<br>
      <b>滾輪 / 數字鍵 1～7</b>：換工具。<b>WASD / 方向鍵</b>：直接走（按住 Shift 跑）。<b>Esc</b>：關視窗。<br>
      <b>右下 ＋／－</b>：放大縮小畫面。手機：點一下 = 左鍵，長按 = 右鍵。<br>
      一天 6 分鐘（06:00 到隔天 02:00），每天早上在家裡的床上醒來。點農舍或走到門口就能進屋，晚上回家上床睡覺；撐到 02:00 會累倒。
      </div>`;
    return ['☰ 選單', h];
  },

  // ---------------- 動物資料卡
  animal({ a }) {
    const st = G.st;
    if (!st.animals.includes(a)) return ['動物', '<p>這隻動物已經不在了。</p>'];
    const d = D.ANIMALS[a.sp];
    const status = [];
    if (a.sick) status.push('<span class="bad">生病了（不會產' + D.ITEMS[d.product].name + '），要餵藥</span>');
    if (a.hunger) status.push('<span class="bad">餓了 ' + a.hunger + ' 天</span>');
    if (a.preg) status.push('<span class="good">' + d.pregWord + '中，再 ' + a.preg + ' 天出生</span>');
    if (a.baby) status.push(d.baby + '，再 ' + Math.max(0, d.grow - a.age) + ' 天長大');
    if (a.prod && (a.sp === 'cow')) status.push('<span class="good">可以擠奶了</span>');
    if (a.prod && a.sp === 'sheep') status.push('<span class="good">羊毛長好了，用刷子刷就能收</span>');
    const breedWhy = canBreed(a);
    const h = `<div class="row"><div class="grow">
      <b style="font-size:16px">${esc(a.name)}</b> ${a.sex === 'f' ? '♀ 母' : '♂ 公'}${a.baby ? d.baby : d.name}・${a.age} 天大<br>
      心情 <div class="bar" style="display:inline-block;width:120px;vertical-align:middle"><i style="width:${a.mood}%;background:${a.mood > 60 ? '#9ad06a' : a.mood > 30 ? '#f2b84a' : '#e07a62'}"></i></div> ${Math.round(a.mood)}<br>
      好感 ${hearts(a.love)}<br>
      今天：${a.petted ? '摸過了 ✓' : '還沒摸'}・${a.brushed ? '刷過了 ✓' : '還沒刷'}<br>${status.join('<br>')}</div></div>
      <div class="row" style="margin-top:8px">
        <button class="btn" data-aact="pet">🤚 摸摸</button>
        ${a.sp === 'cow' && a.prod ? '<button class="btn primary" data-aact="milk">🥛 擠奶</button>' : ''}
        ${a.sick ? `<button class="btn primary" data-aact="medicine">💊 餵藥（背包 ${inv('medicine')}）</button>` : ''}
        ${!a.baby && a.sex === 'f' && !a.preg ? `<button class="btn ${breedWhy || !inv('breed') ? 'off' : ''}" data-aact="breed" title="${breedWhy || ''}">💗 用配種劑（背包 ${inv('breed')}）</button>` : ''}
        <button class="btn danger" data-aact="sell">賣掉（${animalPrice(a)} 元）</button>
      </div>
      <p class="muted">${breedWhy && !a.baby && a.sex === 'f' ? '配種：' + breedWhy + '。' : ''}心情好（60 以上）的母動物，同牧場有公的就有機會自然懷孕；用配種劑一定成功。刷毛請拿刷子點牠。</p>
      <p class="muted">好感：每天摸摸、刷毛、讓牠吃飽會慢慢增加（員工刷毛也會加一點），餓肚子或生病會掉。3 顆心以上開始有機會產出<b>優質產品</b>（賣比較貴），10 顆心一定是優質的。現在優質機率 ${Math.round(D.goodChance(a.love) * 100)}%。</p>`;
    return [(a.sp === 'chicken' ? '🐔 ' : a.sp === 'cow' ? '🐮 ' : a.sp === 'sheep' ? '🐑 ' : '🐷 ') + esc(a.name), h];
  },

  // ---------------- 廚房
  cook() {
    const st = G.st;
    let h = '<p class="muted">用作物、雞蛋、牛奶、魚做菜。做好的料理可以吃（補體力，有些還有特別效果），也可以放進出貨箱賣。</p><div class="list">';
    for (const [id, r] of Object.entries(D.RECIPES)) {
      const ok = canCook(id);
      const made = st.stats.dishKinds[id];
      const need = Object.entries(r.need).map(([k, n]) => {
        const have = haveIng(k);
        const name = D.INGREDIENT_ZH[k] || D.ITEMS[k].name;
        return `<span class="${have >= n ? '' : 'lack'}">${name} ${have}/${n}</span>`;
      }).join('、');
      h += `<div class="item recipe">${ic('dish_' + id, made ? '' : 'unknown')}<div class="grow"><b>${r.name}</b> ${made ? '<span class="good">★ 做過 ' + made + ' 次</span>' : '<span class="muted">新食譜</span>'}<br>
        <span class="need">${need}</span><br><span class="muted">體力 +${r.sta}${r.buff ? '・<b>' + D.BUFF_ZH[r.buff] + '</b>' : ''}・賣 ${r.sell} 元・背包 ${inv('dish_' + id)}</span></div>
        <button class="btn ${ok ? 'primary' : 'off'}" data-cook="${id}">做</button>${inv('dish_' + id) ? `<button class="btn" data-eat="dish_${id}">吃</button>` : ''}</div>`;
    }
    h += '</div>';
    return ['🍳 廚房　<span class="muted">食譜 ' + Object.keys(st.stats.dishKinds).length + ' / ' + Object.keys(D.RECIPES).length + '　體力 ' + Math.ceil(st.stamina) + ' / ' + st.maxStamina + '</span>', h];
  },

  // ---------------- 寵物
  petPick() {
    const st = G.st;
    const card = (sp) => `<div class="card"><canvas data-pet="${sp}" width="26" height="22"></canvas><b>${D.PETS[sp].name}</b><br>
      名字 <input id="petName_${sp}" maxlength="8" value="${D.PET_NAMES[sp][st.day % D.PET_NAMES[sp].length]}"><br>
      <button class="btn primary" data-adopt="${sp}" style="margin-top:6px">帶牠回家</button></div>`;
    return ['🐾 門口有小動物', `<p>農舍門口縮著一隻小狗和一隻小貓，看起來又冷又餓……要收養哪一隻呢？</p>
      <div class="pet-pick">${card('dog')}${card('cat')}</div>
      <p class="muted">寵物會跟著你走，晚上在壁爐前睡覺。每天摸摸牠會增加好感，好感夠了牠會叼東西回來給你。</p>
      <div class="row center"><button class="btn" data-petlater="1">以後再說</button></div>`];
  },
  pet() {
    const st = G.st;
    const pt = st.pet;
    if (!pt) return ['寵物', '<p>還沒有寵物。</p>'];
    return [(pt.sp === 'dog' ? '🐕 ' : '🐈 ') + esc(pt.name), `<div class="row"><canvas data-pet="${pt.sp}" width="26" height="22" style="width:78px;height:66px;image-rendering:pixelated"></canvas>
      <div class="grow"><b style="font-size:16px">${esc(pt.name)}</b>（${D.PETS[pt.sp].word}）・在家第 ${st.day - pt.adopted + 1} 天<br>
      好感 ${hearts(pt.love)}<br>今天：${pt.petted ? '摸過了 ✓' : '還沒摸'}${pt.gift && !pt.petted ? '・<span class="good">嘴巴裡好像叼著什麼</span>' : ''}</div></div>
      <div class="row" style="margin-top:8px"><button class="btn primary" data-petpet="1">🤚 摸摸</button><button class="btn" data-petrename="1">改名字</button></div>
      <p class="muted">每天摸一次好感 +1，一天沒摸會掉一點。好感 2 顆心以上，牠有時會叼木材、乾草、石頭或魚回來；6 顆心以上還可能叼松露。</p>`];
  },

  // ---------------- 床（一天的結束）
  bed() {
    const st = G.st;
    if (st.typhoonDay) {
      return ['🛏️ 床', `<p>外面颱風呼呼地吹……今天就早點睡吧。</p><p class="muted">睡一覺，明天颱風就過去了。</p>
        <div class="row"><button class="btn primary" data-sleep="1">😴 睡到明天</button><button class="btn" data-close="1">再待一下</button></div>`];
    }
    return ['🛏️ 床', `<p>現在 ${clock()}。要上床睡覺、結束今天嗎？</p><p class="muted">睡覺會補滿體力、結算出貨箱、存檔，明天早上在這張床上醒來。${st.time >= 24 * 60 ? '已經過半夜了，太晚睡隔天會比較累。' : ''}</p>
        <div class="row"><button class="btn primary" data-sleep="1">😴 睡覺</button><button class="btn" data-close="1">還不要</button></div>`];
  },

  // ---------------- 建築
  building({ b }) {
    const st = G.st;
    if (!b.done) {
      const bd = D.BUILDINGS[b.kind];
      return ['🚧 ' + bd.name + '（施工中）', `<p>建築公司正在蓋，還要 <b>${b.days}</b> 天。</p><div class="bar"><i style="width:${(1 - b.days / b.total) * 100}%"></i></div>
        <div class="row" style="margin-top:8px">${b.rush ? '<span class="muted">已經加急</span>' : `<button class="btn" data-rush="${b.id}">加急（多付 ${money(bd.money)} 元，總工期 3 天）</button>`}</div>`];
    }
    if (b.kind === 'farmhouse') return PANELS.bed();
    if (b.kind === 'bin') {
      let h = '<p class="muted">放進出貨箱的東西，晚上睡覺時會賣掉換成錢。</p>';
      const binItems = Object.entries(st.bin);
      const binTotal = binItems.reduce((s, [id, n]) => s + D.ITEMS[id].sell * n, 0);
      h += `<div class="box">今晚會賣：${binItems.length ? binItems.map(([id, n]) => D.ITEMS[id].name + ' ×' + n).join('、') : '（空的）'}　共 <b>${money(binTotal)}</b> 元
        ${binItems.length ? '<button class="btn small" data-unbin="1">全部拿回來</button>' : ''}</div><div class="list">`;
      const items = Object.entries(st.inv).filter(([id, n]) => n > 0 && D.ITEMS[id].sell > 0);
      if (!items.length) h += '<p class="muted">背包裡沒有可以賣的東西。</p>';
      for (const [id, n] of items) {
        h += `<div class="item">${ic(D.ITEMS[id].icon)}<div class="grow">${D.ITEMS[id].name} ×${n}<br><span class="muted">每個 ${D.ITEMS[id].sell} 元</span></div>
          <button class="btn" data-ship="${id}" data-n="1">放 1</button><button class="btn" data-ship="${id}" data-n="all">全部（${money(D.ITEMS[id].sell * n)} 元）</button></div>`;
      }
      return ['📦 出貨箱', h + '</div>'];
    }
    if (b.kind === 'silo') {
      const cap = feedCap();
      const daily = st.animals.reduce((s, a) => s + D.ANIMALS[a.sp].feed * (a.baby ? .5 : 1), 0);
      let h = `<div class="box">飼料 <b>${st.feed}</b> / ${cap} 份　<div class="bar"><i style="width:${cap ? st.feed / cap * 100 : 0}%"></i></div>
        動物每天共吃 ${daily} 份${daily ? '，大約還能吃 ' + Math.floor(st.feed / daily) + ' 天' : ''}。</div>
        <p class="muted">動物每天早上自己來吃。見底的話動物會餓、心情變差、不產東西，餓兩天就會生病。冬天草不會長，秋天要先囤飼料。</p><div class="list">`;
      h += `<div class="item">${ic('item_hay')}<div class="grow">乾草 ×${inv('hay')}<br><span class="muted">1 捆 = 1 份（用鐮刀割雜草得到）</span></div><button class="btn" data-dep="hay">全部倒進去</button></div>`;
      h += `<div class="item">${ic('crop_corn')}<div class="grow">玉米 ×${inv('corn')}<br><span class="muted">1 根 = 3 份</span></div><button class="btn" data-dep="corn">全部倒進去</button></div>`;
      h += `<div class="item">${ic('item_feed')}<div class="grow">花錢買乾草<br><span class="muted">${D.ITEMS.hay.buy} 元一捆，直接倒進飼料倉</span></div><button class="btn" data-buyfeed="10">買 10（${D.ITEMS.hay.buy * 10} 元）</button><button class="btn" data-buyfeed="fill">買到滿</button></div>`;
      return ['🌾 飼料倉', h + '</div>'];
    }
    const bd = D.BUILDINGS[b.kind];
    return [bd.name, `<p>${bd.desc}</p><p class="muted">要搬移或拆掉，請到「建造」。</p>`];
  },

  // ---------------- 一天結束
  summary({ sum }) {
    const st = G.st;
    const di = dateInfo();
    let h = '';
    if (sum.passedOut) h += '<div class="box warn">😵 撐到半夜 2 點累倒了，被抬回家裡的床上。</div>';
    h += `<h3>出貨收入：${money(sum.income)} 元</h3>`;
    if (sum.sold.length) h += '<div class="grid">' + sum.sold.map(([id, n, p]) => `<div class="cell">${ic(D.ITEMS[id].icon)}<span>${D.ITEMS[id].name} ×${n}<br>${money(p)} 元</span></div>`).join('') + '</div>';
    if (sum.wages) h += `<p>今天早上付了員工薪水 ${money(sum.wages)} 元。</p>`;
    if (sum.births.length) h += '<div class="box ok">🍼 ' + sum.births.map(b => D.ANIMALS[b.sp].baby + '「' + esc(b.name) + '」出生了！').join('<br>') + '</div>';
    if (sum.done.length) h += '<div class="box ok">🏗 ' + sum.done.map(b => D.BUILDINGS[b.kind].name + '完工了！').join('<br>') + '</div>';
    if (sum.notes.length) h += '<div class="box">' + sum.notes.map(esc).join('<br>') + '</div>';
    h += `<p>今天：${WEATHER_ICON[st.weather]} ${WEATHER_ZH[st.weather]}　明天預報：${WEATHER_ICON[st.tomorrow]} ${WEATHER_ZH[st.tomorrow]}</p>
      <p>現在有 <b>${money(st.money)}</b> 元。</p><div class="row center"><button class="btn primary" data-close="1">開始第 ${di.year} 年${D.SEASONS[di.season]}天第 ${di.dos} 天</button></div>`;
    return ['🌙 第 ' + sum.day + ' 天結束', h];
  },
};

// ---------------------------------------------------------------- 排班時間軸
function drawTimeline() {
  const fc = UI.fc;
  const cv = $('#tl');
  if (!cv || !fc) return;
  const rows = fc.sims.filter(s => !s.virtual);
  const rowH = 14, top = 14, left = 56;
  cv.width = 600;
  cv.height = top + Math.max(1, rows.length) * rowH + 4;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#f4e2c0'; ctx.fillRect(0, 0, cv.width, cv.height);
  const T0 = D.WORK_START, T1 = D.WORK_END;
  const X = t => Math.round(left + (t - T0) / (T1 - T0) * (cv.width - left - 6));
  ctx.font = '12px "Fusion Pixel 12px Proportional Traditional Chinese", monospace';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#5c3d34';
  for (let h = 6; h <= 18; h += 2) { ctx.fillText(h + ':00', X(h * 60) - 12, 0); ctx.fillRect(X(h * 60), top - 2, 1, cv.height); }
  if (!rows.length) { ctx.fillText('沒有員工上班', left, top + 1); }
  rows.forEach((s, i) => {
    const y = top + i * rowH;
    ctx.fillStyle = '#3b2723';
    ctx.fillText(s.name.slice(0, 4), 2, y + 1);
    ctx.fillStyle = '#dcc39a'; ctx.fillRect(left, y + 2, cv.width - left - 6, rowH - 4);
    for (const b of s.blocks) {
      ctx.fillStyle = b.over ? '#b8303a' : D.TASKS[b.type]?.color || '#888';
      ctx.fillRect(X(b.t0), y + 2, Math.max(1, X(b.t1) - X(b.t0)), rowH - 4);
    }
  });
  const now = G.st.time;
  if (now >= T0 && now <= T1) { ctx.fillStyle = '#3b2723'; ctx.fillRect(X(now), top - 4, 2, cv.height); }
}

// ---------------------------------------------------------------- 事件處理（委派）
export function bindUI(handlers) {
  $('#mClose').onclick = () => closePanel();
  $('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal') closePanel(); });
  document.querySelector('.side').addEventListener('click', e => {
    const b = e.target.closest('[data-open]');
    if (b) openPanel(b.dataset.open);
  });
  $('#hotbar').addEventListener('click', e => {
    const b = e.target.closest('[data-tool]');
    if (b) selectTool(+b.dataset.tool);
  });
  $('#seedbar').addEventListener('click', e => {
    const buy = e.target.closest('[data-buyseed]');
    if (buy) { buySeed(buy.dataset.buyseed, +buy.dataset.n); return; }
    const s = e.target.closest('[data-seed]');
    if (s) { G.st.selSeed = s.dataset.seed; sfx('click'); buildSeedbar(); updateHUD(0, true); }
  });
  const body = $('#mBody');
  body.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    const st = G.st;
    const d = t.dataset;
    if (d.tab) { const [p, id] = d.tab.split(':'); UI.tab[p] = id; renderPanel(); return; }
    if (d.close) { closePanel(); return; }
    if (d.buyseed) { buySeed(d.buyseed, +d.n); renderPanel(); return; }
    if (d.buy) {
      const n = +d.n, it = D.ITEMS[d.buy];
      if (!spend(it.buy * n)) return toast('錢不夠', 'bad');
      addItem(d.buy, n);
      if (d.buy === 'hay') { const put = depositFeed('hay', n); if (put) toast('倒了 ' + put + ' 份進飼料倉'); }
      sfx('coin'); renderPanel(); return;
    }
    if (d.pen) { UI.opts.pen = +d.pen; renderPanel(); return; }
    if (d.buyanimal) {
      const ps = pens().list;
      const pid = UI.opts.pen || (ps[0] && ps[0].id);
      if (!pid) return toast('先用柵欄圍一個牧場', 'bad');
      const a = D.ANIMALS[d.buyanimal];
      if (penFree(pid) < a.area) return toast('牧場空間不夠，把柵欄圍大一點', 'bad');
      if (!spend(a.buy)) return toast('錢不夠', 'bad');
      const an = addAnimal(d.buyanimal, d.sex, pid);
      completeGoal('g3'); checkGoals();
      sfx('love');
      toast('買了一隻' + (d.sex === 'f' ? '母' : '公') + a.name + '「' + an.name + '」');
      renderPanel(); return;
    }
    if (d.sellanimal) { const a = st.animals.find(x => x.id === +d.sellanimal); if (a && confirm('確定要賣掉「' + a.name + '」嗎？')) { sellAnimal(a); renderPanel(); } return; }
    if (d.upgrade) {
      const id = d.upgrade, next = st.tools[id] + 1;
      if (next > 2) return;
      if (!spend(D.UPGRADE_PRICE[next])) return toast('錢不夠', 'bad');
      st.tools[id] = next;
      if (id === 'can') st.water = D.CAN_CAP[next];
      if (next >= 1) completeGoal('g8');
      checkGoals();
      sfx('fanfare');
      toast(D.TOOLS.find(t2 => t2.id === id).name + '升級到' + D.TIER_NAMES[next] + '了！');
      renderPanel(); return;
    }
    if (d.place) { closePanel(); handlers.startBuild(d.place); return; }
    if (d.rush) { const b = st.buildings.find(x => x.id === +d.rush); if (b) rushBuilding(b); renderPanel(); return; }
    if (d.cat) { const [task, c] = d.cat.split(':'); st.sched.cat[task] = c; handlers.schedChanged(); renderPanel(); return; }
    if (d.move) {
      const [task, dir] = d.move.split(':');
      const o = st.sched.order, i = o.indexOf(task), j = i + +dir;
      if (j >= 0 && j < o.length) { [o[i], o[j]] = [o[j], o[i]]; handlers.schedChanged(); renderPanel(); }
      return;
    }
    if (d.ship !== undefined && UI.open === 'sched') { st.sched.ship = d.ship === '1'; renderPanel(); return; }
    if (d.fire) { const w = st.workers.find(x => x.id === +d.fire); if (w && confirm('確定要解雇 ' + w.name + ' 嗎？')) { fire(w); renderPanel(); } return; }
    if (d.hire) { const c = st.candidates[+d.hire]; if (c) { hire(c); handlers.schedChanged(); renderPanel(); } return; }
    if (d.menu) { handlers.menu(d.menu); return; }
    if (d.aact) {
      const a = UI.opts.a;
      if (d.aact === 'sell') { if (!confirm('確定要賣掉「' + a.name + '」嗎？')) return; animalAct(a, 'sell'); closePanel(); return; }
      animalAct(a, d.aact); renderPanel(); return;
    }
    if (d.sleep) { closePanel(); handlers.sleep(); return; }
    if (d.cook) { cook(d.cook); renderPanel(); updateHUD(0, true); return; }
    if (d.eat) { eat(d.eat); renderPanel(); updateHUD(0, true); return; }
    if (d.adopt) { const name = ($('#petName_' + d.adopt).value || '').trim(); closePanel(); adoptPet(d.adopt, name); return; }
    if (d.petlater) { st.petAsk = st.day; closePanel(); return; }
    if (d.petpet) { petPet(); renderPanel(); return; }
    if (d.petrename) { const n = prompt('幫' + st.pet.name + '取新名字（最多 8 個字）', st.pet.name); if (n && n.trim()) st.pet.name = n.trim().slice(0, 8); renderPanel(); return; }
    if (d.ship !== undefined) {
      const id = d.ship, n = d.n === 'all' ? inv(id) : Math.min(1, inv(id));
      if (n <= 0) return;
      addItem(id, -n);
      st.bin[id] = (st.bin[id] || 0) + n;
      sfx('pop'); renderPanel(); return;
    }
    if (d.unbin) { for (const [id, n] of Object.entries(st.bin)) addItem(id, n); st.bin = {}; renderPanel(); return; }
    if (d.dep) {
      const n = depositFeed(d.dep);
      if (!n) toast(feedCap() <= st.feed ? '飼料倉滿了' : '背包裡沒有' + D.ITEMS[d.dep].name, 'bad'); else { sfx('pop'); toast('倒了 ' + n + (d.dep === 'corn' ? ' 根玉米' : ' 捆乾草') + '進飼料倉'); }
      renderPanel(); return;
    }
    if (d.buyfeed) {
      const room = feedCap() - st.feed;
      const n = d.buyfeed === 'fill' ? room : Math.min(+d.buyfeed, room);
      if (n <= 0) return toast('飼料倉已經滿了', 'bad');
      if (!spend(n * D.ITEMS.hay.buy)) return toast('錢不夠', 'bad');
      st.feed += n;
      sfx('coin'); renderPanel(); return;
    }
  });
  // 排班：拖曳排序
  let dragTask = null;
  body.addEventListener('dragstart', e => { const el = e.target.closest('[data-task]'); if (el) { dragTask = el.dataset.task; el.classList.add('drag'); } });
  body.addEventListener('dragover', e => { if (dragTask) e.preventDefault(); });
  body.addEventListener('drop', e => {
    const el = e.target.closest('[data-task]');
    if (!el || !dragTask) return;
    e.preventDefault();
    const o = G.st.sched.order;
    o.splice(o.indexOf(dragTask), 1);
    o.splice(o.indexOf(el.dataset.task), 0, dragTask);
    dragTask = null;
    handlers.schedChanged();
    renderPanel();
  });
  body.addEventListener('dragend', () => { dragTask = null; });
}
