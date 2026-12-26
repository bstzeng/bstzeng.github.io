import { layers, T } from '../../lib/tour/kx.js'; import { CN, alias } from '../../lib/tour/cn/tab.js';
const TAB = CN + `|roofY 1.8 .46 gugong:roofY|beamSu 1 .55 gugong:beamSu|rock 1.6 .95 gugong:rock|hillG 4.4 .97 new|rockG 6 .95 new|treeB 1 .95 new|treeW 1 .95 new|treeP 1 .95 new|treeL 1 .95 new|treeC 1 .95 new|scene 1 .8 new|lotus 1 .8 new|zhGlaze 1.6 .3 new|baroR 1.6 .7 new|baroP 1 .7 new|baroW 1 .5 new|ruinS 2.4 .85 new|mazeB 2 .85 new|persp 1 .85 new|jet 1 .3 new|thatch 1.6 .95 new|field 5 .95 new|scaleT 1.4 .3 new
balu 1 .8 louvre:balu|dam 1.2 .8 louvre:dam|boise 1.6 .5 louvre:boise|tapA 1 .95 louvre:tapA|mirr 1 .08 louvre:mirr|parqE 2.4 .4 louvre:parqS|check 1.2 .3 whitehouse:check|skyA 1 .8 louvre:skyA`;
export const { NAMES, ROUGH } = layers(TAB); alias(T);
