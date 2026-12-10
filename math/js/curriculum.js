// 課程總表：要擴充新年級，只要在 topics/ 新增一個檔案（匯出題型陣列），再登記到這裡
import g1a from './topics/g1a.js';
import g1b from './topics/g1b.js';
import g2a from './topics/g2a.js';
import g2b from './topics/g2b.js';
import g3a from './topics/g3a.js';
import g3b from './topics/g3b.js';
import g4a from './topics/g4a.js';
import g4b from './topics/g4b.js';
import g5a from './topics/g5a.js';
import g5b from './topics/g5b.js';
import g6a from './topics/g6a.js';
import g6b from './topics/g6b.js';
// 對照 108 課綱補充的題型（每個學期接在原本的題型後面）
import x1 from './topics/x1.js';
import x2 from './topics/x2.js';
import x3 from './topics/x3.js';
import x4 from './topics/x4.js';
import x5 from './topics/x5.js';
import x6 from './topics/x6.js';

const CN = ['', '一', '二', '三', '四', '五', '六'];
const TOPICS = {
  '1a': [...g1a, ...x1.a], '1b': [...g1b, ...x1.b], '2a': [...g2a, ...x2.a], '2b': [...g2b, ...x2.b],
  '3a': [...g3a, ...x3.a], '3b': [...g3b, ...x3.b], '4a': [...g4a, ...x4.a], '4b': [...g4b, ...x4.b],
  '5a': [...g5a, ...x5.a], '5b': [...g5b, ...x5.b], '6a': [...g6a, ...x6.a], '6b': [...g6b, ...x6.b],
};

export const GRADES = [1, 2, 3, 4, 5, 6].map((g) => ({
  id: g,
  name: `${CN[g]}年級`,
  sems: ['a', 'b'].map((h) => {
    const id = `${g}${h}`;
    return {
      id,
      name: `${CN[g]}年級${h === 'a' ? '上' : '下'}學期`,
      short: `${CN[g]}${h === 'a' ? '上' : '下'}`,
      types: TOPICS[id] || [],
    };
  }),
}));

export const ROUND_SIZE = 10;

export const allSems = () => GRADES.flatMap((g) => g.sems);
export const findSem = (id) => allSems().find((s) => s.id === id);
export function findType(typeId) {
  for (const s of allSems()) {
    const i = s.types.findIndex((t) => t.id === typeId);
    if (i >= 0) return { sem: s, type: s.types[i], no: i + 1 };
  }
  return null;
}

// 每種題型各出一題；題型超過一回合題數時，優先出練得最少的，再照課本順序排
export function pickTypes(sem, stats, rng) {
  const types = sem.types;
  if (types.length <= ROUND_SIZE) {
    const out = types.slice();
    let i = 0;
    while (out.length < ROUND_SIZE && types.length) out.push(types[i++ % types.length]);
    return out;
  }
  const ranked = rng
    .shuffle(types)
    .sort((a, b) => (stats[a.id]?.n || 0) - (stats[b.id]?.n || 0))
    .slice(0, ROUND_SIZE);
  return types.filter((t) => ranked.includes(t));
}
