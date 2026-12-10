// 紀錄只存在這台裝置的瀏覽器（localStorage）
const KEY = 'mathRescue.v1';
const WRONG_MAX = 60;

function blank() {
  return { stats: {}, wrong: [], history: [], gifted: {}, lab: {}, settings: { muted: false } };
}

let data = load();

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && d.stats) return { ...blank(), ...d };
  } catch (e) {
    /* 讀不到就從頭開始 */
  }
  return blank();
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    /* 私密模式等情況存不了，就算了 */
  }
}

export const get = () => data;

export function setSetting(k, v) {
  data.settings[k] = v;
  save();
}

// result: 'first' 一次答對、'second' 第二次答對、'miss' 兩次都錯
export function record({ typeId, seed, text, result, review }) {
  const s = (data.stats[typeId] ||= { n: 0, first: 0, second: 0, miss: 0 });
  s.n++;
  s[result]++;
  const idx = data.wrong.findIndex((w) => w.typeId === typeId && w.seed === seed);
  if (result === 'first') {
    if (review && idx >= 0) data.wrong.splice(idx, 1);
  } else if (idx < 0) {
    data.wrong.unshift({ typeId, seed, text, at: Date.now() });
    data.wrong.length = Math.min(data.wrong.length, WRONG_MAX);
  } else {
    data.wrong[idx].at = Date.now();
  }
  save();
}

export function addHistory(h) {
  data.history.unshift({ ...h, at: Date.now() });
  data.history.length = Math.min(data.history.length, 50);
  save();
}

export function removeWrong(typeId, seed) {
  data.wrong = data.wrong.filter((w) => !(w.typeId === typeId && w.seed === seed));
  save();
}

// 資優專區：每題只留最好的成績（star 自己想出來 > hint 用了提示或第二次才對 > miss）
const RANK = { miss: 0, hint: 1, star: 2 };
export function recordGifted(id, result) {
  data.gifted ||= {};
  const g = (data.gifted[id] ||= { best: result, n: 0 });
  g.n++;
  if (RANK[result] > RANK[g.best]) g.best = result;
  g.at = Date.now();
  save();
}

export function resetAll() {
  const muted = data.settings.muted;
  data = blank();
  data.settings.muted = muted;
  save();
}

// 概念動畫教室：記下看過哪些課
export function markLab(id) {
  (data.lab ||= {})[id] = (data.lab[id] || 0) + 1;
  save();
}
