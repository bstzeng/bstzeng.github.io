import { layers } from '../../lib/tour/kx.js';
// 貼圖層：名稱、每重複一次的公尺數、粗糙度、來源
const TAB = `plain 1 .85 colosseum:plain|lamp 1 .4 colosseum:lamp|leaf 1 .85 colosseum:leaf|bark 1 .95 colosseum:bark|grass 6 .95 colosseum:grass|gravel 3 .95 colosseum:gravel|plank 1.6 .82 colosseum:plank|beam 1 .8 colosseum:beam|bronze 1 .34 colosseum:bronze|water 7 .07 colosseum:water|sand 3 .9 new|sandD 3.2 .93 new|pave 4 .9 new|lat 3 .95 new|roofK 2.4 .9 new|corb 2.4 .93 new
mold 1.6 .88 new|deva 1 .86 new|dev3 1 .86 new|apsF 1 .86 new|pedi 1 .88 new|lint 1 .88 new|pil 1 .88 new|fwin 1 .9 new|fblind 1 .9 new|balC 1 .88 new|fdoor 1 .88 new|rosC 2.4 .75 new|relA 2.2 .72 new|relK 2.2 .72 new|relW 2.2 .72 new|relM 2.2 .72 new
relD 2.2 .7 new|relS 2.2 .7 new|relV 2.2 .7 new|relH 2.2 .72 new|relB 2.6 .8 new|relT 2.6 .8 new|relJ 2.6 .8 new|stat 1.4 .8 new|face 2.6 .9 new|mossy 2.6 .95 new|crest 1 .9 new|dirt 4 .97 new|road 5 .95 new|canop 60 .95 new|jedge 1 .95 new|jleaf 1 .9 new
palmF 1 .9 new|rootB 2.4 .9 new|lily 1 .8 new|robe 1 .85 new`;
export const { NAMES, ROUGH } = layers(TAB);
