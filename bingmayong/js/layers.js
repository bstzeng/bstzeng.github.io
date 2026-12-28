import { layers } from '../../lib/tour/kx.js';
// 貼圖層：名稱、每重複一次的公尺數、粗糙度、來源
const TAB = `plain 1 .85 colosseum:plain|lamp 1 .4 colosseum:lamp|leaf 1 .85 colosseum:leaf|bark 1 .95 colosseum:bark|grass 6 .95 colosseum:grass|gravel 3 .95 colosseum:gravel|plank 1.6 .82 colosseum:plank|beam 1 .8 colosseum:beam|bronze 1 .34 colosseum:bronze|clay 1 .9 new|cloth 1 .92 new|armP .36 .86 new|armF .3 .8 new|hairC .16 .9 new|brickQ 1.6 .92 new|earthW 3 .97 new
earthT 6 .97 new|earthF 3 .97 new|mat 1.2 .95 new|matI 1.2 .97 new|shard 2.4 .94 new|steelP 1 .5 new|ceil 4 .8 new:ceilQ|ceilG 4 .5 new|gran 2 .45 new|granD 2 .3 new|terr 2.4 .4 new:terrQ|stoneW 3 .8 new|paveG 3 .85 new|wallP 2 .9 new|velv 1 .95 new|glasW 3 .15 new
verd .8 .6 new|bronP .5 .45 new|hideH .5 .85 new|dirt 4 .97 new:dirtQ|field 24 .97 new:fieldQ|pine 1 .95 new|pomeg 1 .9 new|asph 6 .95 new|rtile 1.6 .85 new|limeA .16 .8 new|motif 1 .6 new|faceT 1 .9 new|canop 40 .95 angkor:canop|jedge 1 .95 angkor:jedge|sgn 1 .6 new|panl 1 .7 new`;
export const { NAMES, ROUGH } = layers(TAB);
