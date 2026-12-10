// 資優數學專區：依年級登記題目；之後新增年級，只要在這裡加一個檔案
import g1 from './g1.js';
import g2 from './g2.js';

const CN = ['', '一', '二', '三', '四', '五', '六'];
const BY_GRADE = { 1: g1, 2: g2 };
export const THEMES = ['找規律', '邏輯推理', '圖形與空間', '有系統的數', '巧算與倒推'];
export const GIFTED = [1, 2, 3, 4, 5, 6].map((g) => ({ id: g, name: `${CN[g]}年級`, short: CN[g], problems: BY_GRADE[g] || [] }));
export const findGifted = (id) => {
  for (const g of GIFTED) {
    const i = g.problems.findIndex((p) => p.id === id);
    if (i >= 0) return { grade: g, i, p: g.problems[i] };
  }
  return null;
};
