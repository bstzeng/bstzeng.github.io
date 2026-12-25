import { layers } from '../../lib/tour/kx.js';
// 貼圖層：名稱、每重複一次的公尺數、粗糙度、來源
const TAB = `plain 1 .75 whitehouse:plain|bhd 2.4 .55|hull 9 .7|nskid 4 .95|acp 3 .5|stn 1 .7|stnC 1 .7|sgM 1 .6|gauge 1 .4|swb 1.6 .45|kno 1 .45|lock 1.2 .45|mattr .9 .95|ppi 1 .3|cons 1 .4|statB 1 .4
grnb 1 .5|chart 1 .7|chkB 1.2 .3|vin 1.2 .32|lam 1.2 .45|drB 1 .45|drW 1 .5|ovhd 2.4 .6|mchW 2 .5|bfr 1 .5|ctn 1.8 .8|haz .8 .6|star 1 .7|wash 1.6 .35|ctrl 1 .4|soap .8 .3
steel 1 .4 taipei101:steel|grate 1.2 .6 taipei101:grate|chequer 1.2 .55 titanic:chequer|perf 2.4 .8 taipei101:perf|kitch 1.6 .35 whitehouse:kitch|galley 1.6 .4 titanic:galley|crate 1 .85 titanic:crate|sacks 1.4 .95 titanic:sacks|fab 1 .95 taipei101:fab|leath 1.4 .5 taipei101:leath|carp 4 .95 taipei101:carp|wood 1.4 .4 louvre:wood|panw 1.6 .4 louvre:boise|flag 1 .85 whitehouse:flag|book 1.1 .8 taipei101:book|files 1 .5 president:files
scr 1 .35 taipei101:scr|mail 1 .8 titanic:mail|water 9 .12 titanic:water|rope .5 .9 titanic:rope|lamp 1 .4 louvre:lamp|mirr 1 .08 louvre:mirr|food 1 .7 taipei101:food|drape .8 .85 whitehouse:drape|foam 9 .9`;
export const { NAMES, ROUGH } = layers(TAB); export const SGN = ['飛行甲板', '機庫', '待命室', '艦橋', '餐廳', '醫務室', '輪機艙', '錨鏈艙', '禁閉室', '郵局', '小教堂', '洗衣場', '住艙', '上層甲板', '下層甲板', '出口'];
