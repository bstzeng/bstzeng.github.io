import { layers, T } from '../../lib/tour/kx.js'; import { CN, alias } from '../../lib/tour/cn/tab.js';
const TAB = CN + `|roofY 1.8 .46 gugong:roofY|beamSu 1 .55 gugong:beamSu|rock 1.6 .95 gugong:rock|hillG 4.4 .97 new|rockG 6 .95 new|treeB 1 .95 new|treeW 1 .95 new|treeP 1 .95 new|scene 1 .8 new|zhGlaze 1.6 .3 new|stain 1 .3 new|lotus 1 .8 new|treeL 1 .95 new|treeC 1 .95 new`;
export const { NAMES, ROUGH } = layers(TAB); alias(T);
