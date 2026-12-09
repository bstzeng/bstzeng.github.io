// 共用工具：可重現的亂數、選項產生、角色與故事情境
// 每一題都由 (題型, 種子) 產生，所以錯題本只要存種子就能原題重出。

export function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const R = {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle: (arr) => {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    },
    sample: (arr, k) => R.shuffle(arr).slice(0, k),
  };
  return R;
}

export const newSeed = () => (Math.random() * 2 ** 31) >>> 0;

// 數字選項：答案＋陷阱（常見錯法）優先，不夠再用相近的數補滿 4 個
export function numChoices(rng, answer, traps = [], { min = 0, max = 100, unit = '' } = {}) {
  const set = [answer];
  const push = (v) => {
    if (set.length < 4 && Number.isInteger(v) && v >= min && v <= max && !set.includes(v)) set.push(v);
  };
  traps.forEach(push);
  rng.shuffle([1, -1, 2, -2]).forEach((d) => push(answer + d));
  [3, -3, 10, -10, 4, -4, 5, -5].forEach((d) => push(answer + d));
  let guard = 0;
  while (set.length < 4 && guard++ < 200) push(rng.int(min, max));
  return rng.shuffle(set).map((v) => ({ label: `${v}${unit}`, value: String(v) }));
}

// 文字或圖片選項：answer 與 wrongs 都是 {label, html?}
export function mixChoices(rng, answer, wrongs) {
  const seen = new Set([answer.label]);
  const list = [{ ...answer, value: answer.value ?? answer.label }];
  for (const w of wrongs) {
    if (list.length >= 4) break;
    if (seen.has(w.label)) continue;
    seen.add(w.label);
    list.push({ ...w, value: w.value ?? w.label });
  }
  return rng.shuffle(list);
}
export const lab = (label, html) => ({ label, html });

// ---------- 角色（只用名字，不畫角色） ----------
export const CAST = {
  ryder: { name: '萊德', he: '他', color: '#d84343' },
  chase: { name: '阿奇', he: '他', color: '#2f62d6' },
  marshall: { name: '毛毛', he: '他', color: '#e5533a' },
  rubble: { name: '小礫', he: '他', color: '#e7a400' },
  rocky: { name: '灰灰', he: '他', color: '#3a9d57' },
  zuma: { name: '路馬', he: '他', color: '#f07b1d' },
  skye: { name: '天天', he: '她', color: '#e0559b' },
  goodway: { name: '古威市長', he: '她', color: '#7d55c4' },
  chickaletta: { name: '咕咕雞', he: '她', color: '#b9822a' },
  humdinger: { name: '韓丁納市長', he: '他', color: '#4a5a66' },
};
export const PUPS = ['chase', 'marshall', 'rubble', 'rocky', 'zuma', 'skye'];
export const nm = (k) => CAST[k].name;

// ---------- 物品 ----------
export const KITS = {
  bone: { noun: '狗狗餅乾', unit: '塊' },
  cone: { noun: '交通錐', unit: '個' },
  bucket: { noun: '水', unit: '桶' },
  rock: { noun: '大石頭', unit: '顆' },
  bottle: { noun: '回收瓶', unit: '個' },
  shell: { noun: '貝殼', unit: '個' },
  egg: { noun: '蛋', unit: '顆' },
  balloon: { noun: '氣球', unit: '顆' },
  apple: { noun: '蘋果', unit: '顆' },
};

// ---------- 加減故事情境（依角色個性） ----------
// {a} {b} {c} 會被換成數字
export const SCENES = [
  {
    kit: 'bone', who: 'rubble',
    start: '小礫有 {a} 塊狗狗餅乾', startSome: '小礫有一些狗狗餅乾',
    add: '萊德又給他 {b} 塊', addSome: '萊德又給他一些', addAsk: '萊德給了他幾塊？',
    lose: '他肚子好餓，一口氣吃掉了 {b} 塊', loseSome: '他肚子好餓，吃掉了一些', loseAsk: '小礫吃掉了幾塊？',
    now: '小礫現在有幾塊狗狗餅乾？', left: '小礫還剩幾塊狗狗餅乾？', orig: '小礫原本有幾塊狗狗餅乾？',
    hasNow: '現在有 {c} 塊', leftNow: '還剩 {c} 塊',
  },
  {
    kit: 'cone', who: 'chase',
    start: '阿奇在路口擺了 {a} 個交通錐', startSome: '阿奇在路口擺了一些交通錐',
    add: '萊德請他再多擺 {b} 個', addSome: '萊德請他再多擺一些', addAsk: '阿奇多擺了幾個？',
    lose: '車子通過以後，他收走了 {b} 個', loseSome: '車子通過以後，他收走了一些', loseAsk: '阿奇收走了幾個？',
    now: '路口現在有幾個交通錐？', left: '路口還剩幾個交通錐？', orig: '阿奇原本擺了幾個交通錐？',
    hasNow: '現在路口有 {c} 個', leftNow: '路口還剩 {c} 個',
  },
  {
    kit: 'bucket', who: 'marshall',
    start: '毛毛提了 {a} 桶水要去滅火', startSome: '毛毛提了好幾桶水要去滅火',
    add: '路馬又幫他提來 {b} 桶', addSome: '路馬又幫他提來幾桶', addAsk: '路馬提來幾桶水？',
    lose: '毛毛不小心滑了一跤，打翻了 {b} 桶', loseSome: '毛毛不小心滑了一跤，打翻了幾桶', loseAsk: '毛毛打翻了幾桶水？',
    now: '現在一共有幾桶水？', left: '毛毛還剩幾桶水？', orig: '毛毛原本提了幾桶水？',
    hasNow: '現在有 {c} 桶', leftNow: '還剩 {c} 桶',
  },
  {
    kit: 'egg', who: 'chickaletta',
    start: '咕咕雞的窩裡有 {a} 顆蛋', startSome: '咕咕雞的窩裡有一些蛋',
    add: '咕咕雞又下了 {b} 顆', addSome: '咕咕雞又下了一些', addAsk: '咕咕雞又下了幾顆？',
    lose: '韓丁納市長偷偷拿走了 {b} 顆', loseSome: '韓丁納市長偷偷拿走了一些', loseAsk: '韓丁納市長拿走了幾顆？',
    now: '窩裡現在有幾顆蛋？', left: '窩裡還剩幾顆蛋？', orig: '窩裡原本有幾顆蛋？',
    hasNow: '現在窩裡有 {c} 顆', leftNow: '窩裡還剩 {c} 顆',
  },
  {
    kit: 'bottle', who: 'rocky',
    start: '灰灰撿了 {a} 個回收瓶', startSome: '灰灰撿了一些回收瓶',
    add: '回家的路上又撿到 {b} 個', addSome: '回家的路上又撿到一些', addAsk: '灰灰在路上撿到幾個？',
    lose: '他用掉 {b} 個做成新玩具', loseSome: '他用掉一些做成新玩具', loseAsk: '灰灰用掉了幾個？',
    now: '灰灰現在有幾個回收瓶？', left: '灰灰還剩幾個回收瓶？', orig: '灰灰原本有幾個回收瓶？',
    hasNow: '現在有 {c} 個', leftNow: '還剩 {c} 個',
  },
  {
    kit: 'shell', who: 'zuma',
    start: '路馬在海邊撿到 {a} 個貝殼', startSome: '路馬在海邊撿到一些貝殼',
    add: '天天又送給他 {b} 個', addSome: '天天又送給他一些', addAsk: '天天送給他幾個？',
    lose: '一陣海浪打上來，沖走了 {b} 個', loseSome: '一陣海浪打上來，沖走了一些', loseAsk: '海浪沖走了幾個？',
    now: '路馬現在有幾個貝殼？', left: '路馬還剩幾個貝殼？', orig: '路馬原本有幾個貝殼？',
    hasNow: '現在有 {c} 個', leftNow: '還剩 {c} 個',
  },
  {
    kit: 'balloon', who: 'goodway',
    start: '古威市長為市集準備了 {a} 顆氣球', startSome: '古威市長為市集準備了一些氣球',
    add: '萊德又幫她送來 {b} 顆', addSome: '萊德又幫她送來一些', addAsk: '萊德送來幾顆？',
    lose: '一陣大風吹來，飛走了 {b} 顆', loseSome: '一陣大風吹來，飛走了一些', loseAsk: '飛走了幾顆？',
    now: '市集現在有幾顆氣球？', left: '市集還剩幾顆氣球？', orig: '古威市長原本準備了幾顆氣球？',
    hasNow: '現在有 {c} 顆', leftNow: '還剩 {c} 顆',
  },
  {
    kit: 'apple', who: 'skye',
    start: '天天開直升機幫忙採了 {a} 顆蘋果', startSome: '天天開直升機幫忙採了一些蘋果',
    add: '阿奇又採了 {b} 顆放進同一個籃子', addSome: '阿奇又採了一些放進同一個籃子', addAsk: '阿奇採了幾顆？',
    lose: '她送了 {b} 顆給古威市長', loseSome: '她送了一些給古威市長', loseAsk: '天天送了幾顆？',
    now: '籃子裡現在有幾顆蘋果？', left: '籃子裡還剩幾顆蘋果？', orig: '天天原本採了幾顆蘋果？',
    hasNow: '現在籃子裡有 {c} 顆', leftNow: '籃子裡還剩 {c} 顆',
  },
];

export function fill(str, v) {
  return str.replace(/\{(\w)\}/g, (_, k) => v[k]);
}

// 選一個情境，並幫它套好數字
export function scene(rng, exclude) {
  const list = exclude ? SCENES.filter((s) => s.kit !== exclude) : SCENES;
  return rng.pick(list);
}

// 兩個不同角色＋物品，給比較題用
export function pairOf(rng) {
  const [p, q] = rng.sample(PUPS, 2);
  const kit = rng.pick(['bone', 'cone', 'shell', 'bottle', 'apple', 'rock']);
  return { p, q, kit, ...KITS[kit] };
}
