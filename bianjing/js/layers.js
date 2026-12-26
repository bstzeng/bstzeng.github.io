// SWAP porcelain=new:glaze brickBig=new:brickT renji=new:renjiB brocadeB=new:clothP brocadeY=new:clothP beam=new:beamS board=new:boardS plank=new:plankS ground=new:dust
import { layers, T } from '../../lib/tour/kx.js'; import { JP, alias } from '../../lib/tour/jp/tab.js';
const TAB = JP + `
treeL 1 .95 new:wilP|matB 1.2 .92 new|wicker .42 .92 new|hull 2.4 .8 new|wheel 1 .8 new|ramm 5 .97 new|sack .9 .95 new|umb 1 .9 new|bun 1 .9 new`;
export const { NAMES, ROUGH } = layers(TAB); alias(T);
