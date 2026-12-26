import { layers, T } from '../../lib/tour/kx.js'; import { CN, alias } from '../../lib/tour/cn/tab.js';
// SWAP wallpaper=whitehouse:plast floorGold=gugong:paveBrick
const TAB = CN + `|roofY 1.8 .46 gugong:roofY|beamSu 1 .55 gugong:beamSu|rock 1.6 .95 gugong:rock|hillG 4.4 .97 new|rockG 6 .95 new|treeB 1 .95 new|treeW 1 .95 new|treeP 1 .95 new|treeL 1 .95 new|treeC 1 .95 new|arhat 4.6 .9 new|kungfu 4.6 .9 new|stele 1 .8 new`;
export const { NAMES, ROUGH } = layers(TAB.replace('wallpaper 1.2', 'wallpaper 3').replace('floorGold 2.6 .13', 'floorGold 3.2 .7')); alias(T);
