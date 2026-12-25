import { layers } from '../../lib/tour/kx.js';
// 貼圖層：名稱、每重複一次的公尺數、粗糙度、來源
const TAB = `plain 1 .75 whitehouse:plain|bhd 2.4 .55 midway:bhd|hull 9 .7 midway:hull|nskid 4 .95 midway:nskid|stn 1 .7 midway:stn|stnC 1 .7 midway:stnC|gauge 1 .4 midway:gauge|swb 1.6 .45 midway:swb|kno 1 .45 midway:kno|lock 1.2 .45 midway:lock|mattr .9 .95 midway:mattr|ppi 1 .3 midway:ppi|cons 1 .4 midway:cons|tgtB 1 .4
chart 1 .7 midway:chart|chkB 1.2 .3 midway:chkB|vin 1.2 .32 midway:vin|lam 1.2 .45 midway:lam|drB 1 .45 midway:drB|drW 1 .5 midway:drW|ovhd 2.4 .6 midway:ovhd|mchW 2 .5 midway:mchW|ctn 1.8 .8 midway:ctn|haz .8 .6 midway:haz|wash 1.6 .35 midway:wash|ctrl 1 .4 midway:ctrl|soap .8 .3 midway:soap|foam 9 .9 midway:foam
camo 1.6 .75|cork 1.6 .6|hcp 1 .4|rctl 1 .4|batt 1 .5|dgau 1 .35|juke 1 .35|ice 26 .5|pole 1 .8|dplate 1 .55|fwd 1.2 .45|usea 9 1 whitehouse:plain
steel 1 .4 taipei101:steel|grate 1.2 .6 taipei101:grate|chequer 1.2 .55 titanic:chequer|perf 2.4 .8 taipei101:perf|kitch 1.6 .35 whitehouse:kitch|galley 1.6 .4 titanic:galley|crate 1 .85 titanic:crate|sacks 1.4 .95 titanic:sacks|fab 1 .95 taipei101:fab|leath 1.4 .5 taipei101:leath|carp 4 .95 taipei101:carp|wood 1.4 .4 louvre:wood|panw 1.6 .4 louvre:boise|flag 1 .85 whitehouse:flag|book 1.1 .8 taipei101:book|files 1 .5 president:files
scr 1 .35 taipei101:scr|water 9 .12 titanic:water|rope .5 .9 titanic:rope|lamp 1 .4 louvre:lamp|mirr 1 .08 louvre:mirr|food 1 .7 taipei101:food|drape .8 .85 whitehouse:drape`;
export const { NAMES, ROUGH } = layers(TAB);
