// 存檔：3 個欄位存在瀏覽器（localStorage），可以匯出成檔案、再匯入
import { G, serialize } from './game.js';

const KEY = i => 'ranch.slot.' + i;
export const SLOTS = 3;

export function readSlot(i) {
  try {
    const s = localStorage.getItem(KEY(i));
    return s ? JSON.parse(s) : null;
  } catch (e) { return null; }
}
export function listSlots() {
  return Array.from({ length: SLOTS }, (_, i) => readSlot(i));
}
export function saveGame() {
  if (!G.st || G.slot === undefined || G.slot === null) return false;
  try {
    G.st.savedAt = Date.now();
    localStorage.setItem(KEY(G.slot), serialize());
    return true;
  } catch (e) { return false; }
}
export function deleteSlot(i) {
  try { localStorage.removeItem(KEY(i)); } catch (e) { /* 無痕模式 */ }
}
export function exportSlot(i) {
  const st = i === G.slot && G.st ? JSON.parse(serialize()) : readSlot(i);
  if (!st) return;
  const blob = new Blob([JSON.stringify({ game: 'ranch', v: 1, state: st })], { type: 'application/json' });
  const a = document.createElement('a');
  const d = new Date();
  a.href = URL.createObjectURL(blob);
  a.download = `小小牧場主-存檔${i + 1}-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
export function importText(text, slot) {
  const obj = JSON.parse(text);
  const st = obj && obj.game === 'ranch' ? obj.state : obj;
  if (!st || !Array.isArray(st.ground) || !st.objs || typeof st.day !== 'number') throw new Error('不是小小牧場主的存檔');
  localStorage.setItem(KEY(slot), JSON.stringify(st));
  return st;
}
