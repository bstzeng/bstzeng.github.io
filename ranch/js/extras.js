// 釣魚、料理、寵物
import * as D from './data.js';
import { G, emit, toast, inv, addItem, toolTier, season, checkGoals } from './game.js';

// ---------------------------------------------------------------- 釣魚
function hourOk(f, h) {
  if (!f.hours) return true;
  const [a, b] = f.hours;
  return a <= b ? h >= a && h < b : h >= a || h < b;
}
// 現在這個池塘能釣到哪些魚（給圖鑑和提示用）
export function fishNow() {
  const st = G.st;
  const h = Math.floor(st.time / 60) % 24;
  const rain = st.weather === 'rain' || st.weather === 'typhoon';
  const night = h >= 18 || h < 4;
  return D.FISH_IDS.filter(id => {
    const f = D.FISH[id];
    if (!f.seasons.includes(season())) return false;
    if (!hourOk(f, h)) return false;
    if (f.rain && !rain) return false;
    if (f.night && !(night || rain)) return false;
    return true;
  });
}
export function rollFish() {
  const tier = toolTier('rod');
  const pool = fishNow().map(id => [id, D.FISH[id].w * (D.FISH[id].diff >= 3 ? D.ROD_RARE[tier] : 1)]);
  pool.push(['boot', 6 / (1 + tier)]);
  let r = Math.random() * pool.reduce((t, p) => t + p[1], 0);
  for (const [id, w] of pool) { r -= w; if (r <= 0) return id; }
  return 'crucian';
}
export function catchFish(id, x, y) {
  const st = G.st;
  const item = id === 'boot' ? 'boot' : 'fish_' + id;
  addItem(item);
  emit('gain', { item, n: 1, x, y, who: 'player' });
  if (id !== 'boot') {
    const first = !st.stats.fishKinds[id];
    st.stats.fishKinds[id] = (st.stats.fishKinds[id] || 0) + 1;
    emit('sfx', 'fanfare');
    toast((first ? '🎉 第一次釣到' : '釣到了') + '「' + D.FISH[id].name + '」！' + (first ? '（圖鑑 +1）' : ''));
  } else {
    emit('sfx', 'bad');
    toast('……釣到一隻舊靴子');
  }
  checkGoals();
}

// ---------------------------------------------------------------- 料理
// 某種材料背包裡有幾個（'fish' = 所有魚；egg / milk / truffle 也算優質版）
const FISH_ITEMS = () => Object.keys(G.st.inv).filter(id => D.ITEMS[id] && D.ITEMS[id].fish);
export function haveIng(key) {
  if (key === 'fish') return FISH_ITEMS().reduce((t, id) => t + inv(id), 0);
  return inv(key) + (D.GOOD[key] ? inv(D.GOOD[key]) : 0);
}
function useIng(key, n) {
  // 先用便宜的：普通的比優質的先用、魚從便宜的先用
  const order = key === 'fish'
    ? FISH_ITEMS().sort((a, b) => D.ITEMS[a].sell - D.ITEMS[b].sell)
    : [key, D.GOOD[key]].filter(Boolean);
  for (const id of order) {
    while (n > 0 && inv(id) > 0) { addItem(id, -1); n--; }
  }
}
export function canCook(id) {
  return Object.entries(D.RECIPES[id].need).every(([k, n]) => haveIng(k) >= n);
}
export function cook(id) {
  const st = G.st;
  if (!canCook(id)) { toast('材料不夠', 'bad'); return false; }
  for (const [k, n] of Object.entries(D.RECIPES[id].need)) useIng(k, n);
  addItem('dish_' + id);
  const first = !st.stats.dishKinds[id];
  st.stats.dishKinds[id] = (st.stats.dishKinds[id] || 0) + 1;
  emit('sfx', first ? 'fanfare' : 'harvest');
  toast((first ? '📖 新食譜！' : '') + '做好了「' + D.RECIPES[id].name + '」');
  checkGoals();
  return true;
}
export function eat(item) {
  const st = G.st;
  const it = D.ITEMS[item];
  if (!it || !it.dish || inv(item) <= 0) return false;
  const r = D.RECIPES[item.slice(5)];
  addItem(item, -1);
  const before = st.stamina;
  st.stamina = Math.min(st.maxStamina, st.stamina + r.sta);
  let msg = '吃了' + r.name + '，體力 +' + Math.round(st.stamina - before);
  if (r.buff) {
    if (r.buff === 'both') st.buff.both = true; else st.buff[r.buff] = true;
    msg += '；' + D.BUFF_ZH[r.buff];
  }
  emit('sfx', 'heal');
  toast('😋 ' + msg);
  return true;
}
export const speedBuff = () => (G.st.buff && (G.st.buff.speed || G.st.buff.both) ? 1.25 : 1);

// ---------------------------------------------------------------- 寵物
export function adoptPet(sp, name) {
  const st = G.st;
  const p = G.player;
  st.pet = { sp, name: (name || D.PET_NAMES[sp][0]).slice(0, 8), love: 1, petted: false, gift: null, adopted: st.day,
    fx: p.fx + .8, fy: p.fy + .4, dir: 4, scene: p.scene };
  initPetRuntime(st.pet);
  emit('sfx', 'love');
  toast('🐾 ' + st.pet.name + '成為你的家人了！每天記得摸摸牠');
}
export function initPetRuntime(pt) {
  pt._path = null; pt._t = 0; pt._action = 'stand'; pt._frame = 0; pt._ft = 0; pt._repath = 0;
}
export function petPet() {
  const st = G.st;
  const pt = st.pet;
  if (!pt) return;
  if (pt.petted) { toast(pt.name + '開心地搖尾巴'); emit('heart', pt); return; }
  pt.petted = true;
  pt.love = Math.min(D.LOVE_MAX, pt.love + 1);
  emit('sfx', 'love');
  emit('heart', pt);
  let msg = '摸摸' + pt.name + '～' + (pt.love >= D.LOVE_MAX ? '牠最喜歡你了！' : '');
  if (pt.gift) {
    addItem(pt.gift);
    emit('gain', { item: pt.gift, n: 1, x: pt.fx, y: pt.fy, who: 'player' });
    msg += '　牠叼來了「' + D.ITEMS[pt.gift].name + '」';
    pt.gift = null;
  }
  toast(msg);
  checkGoals();
}
