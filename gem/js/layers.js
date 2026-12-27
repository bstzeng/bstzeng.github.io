import { layers, T } from '../../lib/tour/kx.js'; import { MU } from '../../lib/tour/mus/tab.js';
// 貼圖層：名稱、每重複一次的公尺數、粗糙度、來源
const TAB = MU + `|sier 8 .8 new|cart 5 .45 new|onyx 6 .3 new|slotW 6 .8 new|gpan 6 .75 new|mesh 6 .5 new|ctil 7 .5 new|clst 6 .4 new|terz 5 .16 new|dflr 5 .14 new|nile 8 .6 new|hiera 1.6 .8 new|hierG 1.2 .3 new|reliG 1.6 .3 new|reliS 2.4 .8 new|mumy 1 .5 new|rishi .5 .35 new|gband .4 .28 new|burW 2.4 .8 new|papy 1.4 .85 new|sgnE 1 .5 new
sand 7 .97 pyramid:sand|coreP 5 .95 pyramid:core|casO 6 .85 pyramid:casingO|palm 1 .8 pyramid:palm|cityE 12 .9 pyramid:city|cedar 1.6 .6 pyramid:cedar|alab 2.4 .35 pyramid:alab|poster 1 .7 president:pics|rope .5 .9 pyramid:rope|reed 1 .9 pyramid:reed`;
export const { NAMES, ROUGH } = layers(TAB);
