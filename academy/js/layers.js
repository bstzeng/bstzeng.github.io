import { layers } from '../../lib/tour/kx.js';
// 貼圖層：名稱、每重複一次的公尺數、粗糙度、來源
const TAB = `plain 1 .75 whitehouse:plain|plast 3 .85 whitehouse:plast|ashl 3.4 .9 new|rubb 3 .92 new|slat 3.2 .62 new|tilR 2.6 .8 new|gwO 1 .5 new|gwI 1 .6 new|cwO 1 .5 new|cwI 1 .6 new|stn 1 .4 new|rose 1 .4 new|timb 3 .85 new|beamC 2.6 .6 new|flag 2.6 .75 new|cobb 2.6 .85 new
tilP 1.7 .4 new|terr 5 .95 new|clif 11 .95 new|fir 1 .95 new|tuft 1 .95 new|vine 2.4 .95 new|bott 1.7 .35 new|scro 1.6 .8 new|tapH 1 .95 new|pntG 1 .6 new|rune 1 .6 new|starM 4 .7 new|chal 1 .85 new|sgV 1 .6 new|doorG 1 .65 new|spec 1 .4 new
parch 1 .85 new|gril 1 .45 new|flam 1 1 new|copr 2.4 .55 new|sail 6 .8 new|bookT 1.5 .75 new|wood 1.2 .4 louvre:wood|oak 1.2 .5 eiffel:wood|mahog 1.2 .35 taipei101:woodP|panel 1.1 .45 whitehouse:panel|parq 2 .38 louvre:parqS|carp 2.4 .95 taipei101:carp|marb 2.4 .22 whitehouse:marb|marbF 2.4 .2 taipei101:marbF|fab 1 .95 taipei101:fab|leath .8 .5 whitehouse:leather
rugB 1 .95 whitehouse:rugB|leaf 1 .9 louvre:leaf|bark 1.2 .95 whitehouse:bark|flower 1 .9 whitehouse:flower|water 14 .06 louvre:water|gilt 1 .34 louvre:gilt|bron 1.4 .35 louvre:bron|steel 1 .4 taipei101:steel|lamp 1 .4 louvre:lamp|mirr 1 .08 louvre:mirr|crate 1 .8 whitehouse:wood|kitch 1.6 .35 whitehouse:kitch|tile 1.2 .3 whitehouse:tile|moss 4 .95 himeji:moss`;
export const { NAMES, ROUGH } = layers(TAB);
