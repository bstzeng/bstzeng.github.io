import { layers, T } from '../../lib/tour/kx.js'; import { CN, alias } from '../../lib/tour/cn/tab.js';
const TAB = CN + `|gwB 1.6 .9 new|gwS 2.4 .85 new|gwP 1.5 .9 new|ram 1.9 .97 new|reed 1.6 .97 new|hillG 4.4 .97 new|rockG 6 .95 new|gobi 5 .97 new|treeB 1 .95 new|treeW 1 .95 new|treeP 1 .95 new|flameG 1 1 new|sand 5 .95 pyramid:sand|roofB 1.8 .36 tiantan:roofB`;
export const { NAMES, ROUGH } = layers(TAB); alias(T);
