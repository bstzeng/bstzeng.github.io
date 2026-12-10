// 資優數學專區：依年級登記題目；之後新增年級，只要在這裡加一個檔案
import g1 from './g1.js';
import g2 from './g2.js';
import g1m from './g1m.js';
import g2m from './g2m.js';
import g3 from './g3.js';
import g4 from './g4.js';
import g5 from './g5.js';
import g6 from './g6.js';

const CN = ['', '一', '二', '三', '四', '五', '六'];
export const THEMES = ['找規律', '邏輯推理', '圖形與空間', '有系統的數', '巧算與倒推'];
// 同一個主題的題目排在一起（新加的題目接在原本的後面）
const byTheme = (list) => THEMES.flatMap((t) => list.filter((p) => p.theme === t));
const BY_GRADE = { 1: byTheme([...g1, ...g1m]), 2: byTheme([...g2, ...g2m]),
  3: byTheme(g3), 4: byTheme(g4), 5: byTheme(g5), 6: byTheme(g6),
};
export const GIFTED = [1, 2, 3, 4, 5, 6].map((g) => ({ id: g, name: `${CN[g]}年級`, short: CN[g], problems: BY_GRADE[g] || [] }));
export const findGifted = (id) => {
  for (const g of GIFTED) {
    const i = g.problems.findIndex((p) => p.id === id);
    if (i >= 0) return { grade: g, i, p: g.problems[i] };
  }
  return null;
};
