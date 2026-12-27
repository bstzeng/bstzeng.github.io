import { layers, T } from '../../lib/tour/kx.js'; import { MU } from '../../lib/tour/mus/tab.js';
// 貼圖層：名稱、每重複一次的公尺數、粗糙度、來源
const TAB = MU + `|terc 3.6 .82 new|terp 3.6 .82 new|tcol .9 .7 new|tfrz 1 .75 new|panl 3.6 .7 new|ledw 1.6 .3 new|ledD 1.6 .35 new|mosn 2.6 .4 new|mosb 1.2 .4 new|spec 1 .6 new|naty 1 .7 new|cret 1 .8 new|cele 4 .5 new|orbR 3 .4 new|lava 2 .8 new|drwr 1.6 .5 new|spir 1 .3 new|sgnA 1 .6 new|sgnB 1 .6 new|slate 3 .7 louvre:slate|fir 1 .95 academy:fir|poster 1 .7 president:pics|treeP 1 .95 neuschwanstein:treeP|treeB 1 .95 neuschwanstein:treeB|balu 1 .8 louvre:rail|hedge 1 .95 louvre:hedge|timb 1.6 .6 yumeshima:timb`;
export const { NAMES, ROUGH } = layers(TAB);
