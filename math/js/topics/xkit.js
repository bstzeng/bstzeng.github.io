// 課綱補充題型的共用小工具
import { numChoices, mixChoices, lab, nm, PUPS } from '../core.js';
import { animSteps } from '../shared2.js';
export { nm, PUPS, lab, mixChoices };

export const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const sum = (a) => a.reduce((x, y) => x + y, 0);
export const pup = (rng) => nm(rng.pick(PUPS));
export const pups = (rng, k) => rng.sample(PUPS, k).map(nm);
// 題型：forms 是好幾種出題方式，每次隨機挑一種
export const mk = (id, name, forms) => ({ id, name, gen: (rng) => rng.pick(forms)(rng) });
// 數字選項
export const N = (rng, ans, traps = [], unit = '', max = 99999, min = 0) => ({ choices: numChoices(rng, ans, traps, { min, max, unit }), answer: String(ans) });
// 文字選項（至少要 3 個不一樣的錯誤選項）
export const T = (rng, ans, wrongs) => {
  const ws = [...new Set(wrongs.map(String))].filter((x) => x !== String(ans));
  if (ws.length < 3) throw new Error('wrongs<3: ' + ans);
  return { choices: mixChoices(rng, lab(String(ans)), ws.map((x) => lab(x))), answer: String(ans) };
};
// 組一題：steps 是 [說明, 算式, 說明, 算式…]
export function q(o) {
  const st = [];
  for (let i = 0; i < o.steps.length; i += 2) st.push({ say: o.steps[i], eq: o.steps[i + 1] });
  return {
    text: o.text, visual: o.visual || '', choices: o.choices, answer: o.answer, hint: o.hint, explain: o.explain,
    async anim(S) {
      if (o.fig) { S.html(o.fig, 'xfig'); await S.wait(500); }
      return animSteps(S, st, o.end);
    },
  };
}
export const row = (list, cls = '') => `<div class="xrow ${cls}">${list.map((x) => `<span>${x}</span>`).join('')}</div>`;
export const table = (head, rows) => `<table class="xtab"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
