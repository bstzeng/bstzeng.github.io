import { layers } from '../../lib/tour/kx.js';
// 貼圖層：名稱、每重複一次的公尺數、粗糙度、來源
const TAB = `plain 1 .85 colosseum:plain|lamp 1 .4 colosseum:lamp|leaf 1 .85 colosseum:leaf|bark 1 .95 colosseum:bark|plank 1.6 .7 colosseum:plank|beam 1 .8 colosseum:beam|water 7 .07 colosseum:water|canop 40 .95 angkor:canop|clifM 30 .95 machupicchu:clifM|hillN 90 .95 machupicchu:hillN|grasM 3 .95 machupicchu:grasM|sandM 3 .96 machupicchu:sandM|cloth 1 .92 bingmayong:cloth|glasW 3 .15 bingmayong:glasW|bronze 1 .34 colosseum:bronze|asph 6 .95 bingmayong:asph
wwash 3.2 .95 new|rwash 3.2 .95 new|ywash 3.2 .95 new|penbe 1.6 .97 new|friez 1.6 .9 new|winT 1 .8 new|bayT 1 .8 new|valan 1.6 .9 new|valaY 1.6 .9 new|yak 1 .97 new|yakS 3 .97 new|beamT 1.6 .6 new|capT 1 .6 new|pilR .8 .8 new|ceilT 3 .85 new|ceilR 3 .85 new
murA 1.8 .7 new|murB 3 .7 new|murC 3 .7 new|than 1 .8 new|koku 1 .9 new|aga 2 .24 new|flagT 3 .8 new|rubT 2.4 .95 new|gemG .9 .32 new|goldR 1.4 .36 new|goldP 1 .3 new|embG 1 .36 new|rugT 1.6 .95 new|rugR 1.2 .95 new|brocT .7 .7 new|bookT 1.6 .8 new
doorT 1 .6 new|doorF 1 .65 new|mandT 1 .7 new|plaq 1 .5 new|crag 9 .95 new|scrb 5 .97 new`;
export const { NAMES, ROUGH } = layers(TAB);
