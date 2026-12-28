import { layers } from '../../lib/tour/kx.js';
// 貼圖層：名稱、每重複一次的公尺數、粗糙度、來源
const TAB = `plain 1 .8 colosseum:plain|lamp 1 .4 colosseum:lamp|leaf 1 .85 colosseum:leaf|bark 1 .95 colosseum:bark|pine 1 .85 colosseum:pine|cypr 1 .9 colosseum:cypr|grass 5 .95 colosseum:grass|gravel 3 .95 colosseum:gravel|rubble 2.4 .95 colosseum:rubble|basalt 3 .75 colosseum:basalt|tufa 2.4 .92 colosseum:tufa|trav 3 .78 colosseum:trav|marb 1.8 .35 colosseum:marb|marbC 3 .3 colosseum:marbC|stuc 3 .8 new:stucP|brick 1.2 .88 colosseum:brick
plank 1.6 .82 colosseum:plank|beam 1 .8 colosseum:beam|roofT 2 .85 colosseum:roofT|bronze 1 .34 colosseum:bronze|insP 1 .7 new|relief 1 .65 colosseum:relief|bars 1 .5 colosseum:bars|straw 1.5 .95 colosseum:straw|water 5 .1 colosseum:water|corr 1.2 .4 airspace:corr|frR 1 .7 new|frY 1 .7 new|frK 1 .7 new|frW 1 .7 new|frG 1 .75 new|frM 1 .7 new
ser 1 .85 new|ext 1 .88 new|graf 1 .88 new|incA 1.8 .95 new|incB 1.8 .95 new|opR 1.6 .92 new|plR 3 .92 new|plY 3 .92 new|plW 3 .92 new|ash 1 .97 new|mosW 1 .5 new|mosG 1.8 .5 new|osig 1.6 .7 new|mosD 1 .5 new|mosA 1 .5 new|ceil 1.6 .8 new|mosS 1.8 .3 new`;
export const { NAMES, ROUGH } = layers(TAB);
