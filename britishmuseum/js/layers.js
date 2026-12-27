import { layers, T } from '../../lib/tour/kx.js'; import { MU } from '../../lib/tour/mus/tab.js';
// 貼圖層：名稱、每重複一次的公尺數、粗糙度、來源
const TAB = MU + `|coffP 2.4 .8 new|bkW 2.4 .5 new|rdbk 3 .7 new|ceilK 2.6 .8 new|frzP 2 .5 new|metop 2 .5 new|amar 2 .6 new|kasc 2.6 .8 new|roset 1 .4 new|iznik .5 .25 new|mash 1.6 .6 new|porc .5 .12 new|jprt 1 .8 new|drw 1 .85 new|clkd 1 .4 new|turq .16 .35 new|benin 1 .4 new|silk 2 .5 new|geoF 11 .9 new|sgnM 1 .5 new
assy 2.4 .85 louvre:assy|hiera 1.4 .85 louvre:hier|vasB 1 .35 louvre:vasB|vasR 1 .35 louvre:vasR|mosa 2.4 .5 louvre:mosa|cune 1 .7 louvre:cune|mumy 1 .5 gem:mumy|burW 2.4 .8 gem:burW|papy 1.4 .85 gem:papy|rishi .5 .35 gem:rishi|slate 3 .7 louvre:slate|hierG 1.2 .3 gem:hierG`;
export const { NAMES, ROUGH } = layers(TAB);
// 埃及模組用到、但本主題沒有獨立貼圖的層，改用相近的材質
for (const [a, b] of [['cedar', 'wood'], ['alab', 'marb'], ['reliG', 'hierG'], ['reliS', 'hiera'], ['reed', 'bark'], ['terz', 'stone'], ['dflr', 'gran'], ['slotW', 'wood']]) T[a] ??= T[b];
