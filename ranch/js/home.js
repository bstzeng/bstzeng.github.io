// 農舍室內：房間 8×8 格、家具佔地、能不能走、進出門
import { data } from './sprites.js';
import { G, emit, toast, cancelJobs, HOME_WAKE } from './game.js';

export const home = () => data().home;
// 門口：屋裡最前面那排 (4, 7) 往外一格 (4, 8) 就是出門
export const DOOR_IN = [4.5, 7.35];
export const DOOR_TILE = [4, 8];
// 枕頭在世界座標的位置（床佔 (0,1) 2×2）
export const PILLOW = [0.55, 2.0];

let occ = null, occFor = null;
function occupancy() {
  const H = home();
  if (occ && occFor === H) return occ;
  occ = new Map();
  occFor = H;
  for (const f of H.furniture) for (let y = f.y; y < f.y + f.h; y++) for (let x = f.x; x < f.x + f.w; x++) occ.set(x + ',' + y, f);
  return occ;
}
export function furnAt(x, y) { return occupancy().get(x + ',' + y) || null; }
export function homeWalkable(x, y) {
  const n = home().n;
  if (x === DOOR_TILE[0] && y === DOOR_TILE[1]) return true;
  if (x < 0 || y < 0 || x >= n || y >= n) return false;
  return !furnAt(x, y);
}
export function inHome() { return G.player && G.player.scene === 'home'; }

// 農舍正門（戶外）：門在 +y 那面的中間
export function farmDoor() {
  const fh = G.st.buildings.find(b => b.kind === 'farmhouse');
  if (!fh) return null;
  return { x: fh.x + 2, y: fh.y + fh.h, tiles: [[fh.x + 1, fh.y + fh.h], [fh.x + 2, fh.y + fh.h]] };
}

export function enterHome() {
  const p = G.player;
  cancelJobs();
  Object.assign(p, { scene: 'home', fx: DOOR_IN[0], fy: DOOR_IN[1], dir: 1, inBed: 0 });
  emit('sfx', 'door');
  emit('scene', 'home');
}
export function exitHome() {
  const p = G.player;
  if (G.st.typhoonDay) {
    toast('🌀 外面颱風，門打不開！上床睡到明天吧', 'bad');
    cancelJobs();
    p.fx = DOOR_IN[0]; p.fy = DOOR_IN[1] - .2;
    return;
  }
  const d = farmDoor();
  cancelJobs();
  Object.assign(p, { scene: 'farm', fx: d ? d.x : 16, fy: d ? d.y + .65 : 15.65, dir: 4, inBed: 0 });
  emit('sfx', 'door');
  emit('scene', 'farm');
}
export function getUp() {
  const p = G.player;
  p.inBed = 0;
  p.fx = HOME_WAKE[0]; p.fy = HOME_WAKE[1]; p.dir = 3;
}
// 上床（睡覺動畫用）：人藏起來，頭放在枕頭上
export function lieDown() {
  const p = G.player;
  cancelJobs();
  p.scene = 'home';
  p.inBed = 1e9;
}

// 家具點了會怎樣
const LINES = {
  bookshelf: ['翻了翻《好吃的蕪菁料理 100 道》。', '書裡夾著一張乾掉的四葉草。', '《牧場經營入門》：員工的薪水要記得準備好喔。', '《動物的心情》：每天刷毛，動物會更開心。'],
  cupboard: ['碗盤洗得亮晶晶的。'],
  plant: ['葉子綠油油的，長得很好。'],
  nightstand: ['檯燈發出暖暖的光。'],
  table: ['花瓶裡的花還很新鮮。'],
  stool1: ['坐起來剛剛好。'], stool2: ['坐起來剛剛好。'],
  fireplace: ['柴火劈啪劈啪，暖呼呼的。', '在壁爐前烤烤手……好暖。'],
};
export function useFurniture(f) {
  const st = G.st;
  if (f.id === 'bed') { emit('open', { panel: 'bed' }); return; }
  if (f.id === 'counter') { emit('open', { panel: 'cook' }); return; }
  if (f.id === 'armchair') {
    if (st.restDay === st.day) { toast('今天已經在扶手椅上休息過了'); return; }
    st.restDay = st.day;
    const add = Math.min(st.maxStamina - st.stamina, 15);
    st.stamina += add;
    toast(add > 0 ? '在扶手椅上休息一下……體力 +' + Math.round(add) : '坐了一下，精神很好');
    emit('sfx', 'heal');
    return;
  }
  const lines = LINES[f.id] || ['（' + f.name + '）'];
  toast(lines[(st.day + st.time | 0) % lines.length]);
}
