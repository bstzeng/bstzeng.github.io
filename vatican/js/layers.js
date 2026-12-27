import { layers, T, SZ } from '../../lib/tour/kx.js'; import { MU } from '../../lib/tour/mus/tab.js';
// SWAP conc=new:cob louv=new:sCur rust=new:trav terr=new:rooT roofG=new:gvlt bone=new:vasG cityB=new:sob scr=new:crest basa=louvre:basa
// 貼圖層：名稱、每重複一次的公尺數、粗糙度、來源
const TAB = MU + `|cosm 2.4 .3 new|bmar 9 .2 new|gcof 2.6 .5 new|bpil 6 .3 new|mosE 1 .5 new|dmos 1 .5 new|frz 1 .5 new|sL1 1 .8 new|sL2 1 .8 new|sS 1 .8 new|sP1 1 .8 new|sP2 1 .8 new|sLun 1 .8 new|sArc 2 .7 new|sWal 1 .8 new|sJud 1 .8 new|rAth 1 .8 new|rSt 1 .8 new|pTra 1 .6 new|pnt 1 .6 new|gmap 1 .8 new|tape 1 .95 new|frsB 2.4 .8 new|lat 1.2 .7 new|rmos 2 .5 new|sgnV 1 .5 new|modA 1 .7 new|marR 1.6 .2 new|hiera 1.6 .8 gem:hiera|mumy 1 .5 gem:mumy`;
export const { NAMES, ROUGH } = layers(TAB);
// 換過來源的層：改名並調整每重複一次的公尺數
for (const [a, b, s] of [['cob', 'conc', 3], ['sCur', 'louv', 3.2], ['trav', 'rust', 4], ['rooT', 'terr', 3], ['gvlt', 'roofG', 3], ['vasG', 'bone', 1], ['sob', 'cityB', 1], ['crest', 'scr', 1]]) { T[a] = T[b]; SZ[T[b]] = s; }
for (const [a, b] of [['gold', 'gilt'], ['reliG', 'gilt'], ['reliS', 'stone'], ['hierG', 'gilt'], ['rishi', 'gilt'], ['gband', 'gilt'], ['terz', 'stone'], ['dflr', 'gran'], ['slotW', 'wood'], ['alab', 'marb'], ['reed', 'bark'], ['papy', 'plast'], ['iznik', 'marbC'], ['porc', 'marb'], ['clkd', 'gilt'], ['jprt', 'pnt'], ['silk', 'fab'], ['amar', 'hiera'], ['kasc', 'hiera'], ['carpet', 'carp'], ['turq', 'marbC'], ['benin', 'bron'], ['drw', 'pnt'], ['mash', 'wood'], ['roset', 'gilt'], ['bric', 'trav']]) T[a] ??= T[b];
