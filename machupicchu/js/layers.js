import { layers } from '../../lib/tour/kx.js';
// 貼圖層：名稱、每重複一次的公尺數、粗糙度、來源
const TAB = `plain 1 .85 colosseum:plain|lamp 1 .4 colosseum:lamp|leaf 1 .85 colosseum:leaf|bark 1 .95 colosseum:bark|plank 1.6 .82 colosseum:plank|beam 1 .8 colosseum:beam|water 7 .07 colosseum:water|canop 40 .95 angkor:canop|jleaf 1 .9 angkor:jleaf|rubM 2.3 .92 new|rubD 3 .95 new|ashM 2.4 .82 new|polM 2.4 .82 new|rockM 4 .92 new|clifM 30 .95 new|hillN 90 .95 new
grasM 3 .95 new|sandM 3 .96 new|slabM 2.6 .9 new|ichu 2 .97 new|ichU 2 .95 new|wovA .8 .92 new|wovB .8 .92 new|potM 1 .6 new|maizM 1 .9 new|fernM 1 .9 new|tuft 1 .92 new|wool .8 .97 new|orch 1 .85 new|cloth 1 .92 bingmayong:cloth|glasW 3 .15 bingmayong:glasW|bronze 1 .34 colosseum:bronze`;
export const { NAMES, ROUGH } = layers(TAB);
