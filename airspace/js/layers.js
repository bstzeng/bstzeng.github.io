import { layers, T, SZ } from '../../lib/tour/kx.js'; import { MU } from '../../lib/tour/mus/tab.js';
// SWAP coff=new:nstri basa=new:foil rust=new:chr terr=new:mars roofG=new:clad bone=new:fabr cityB=new:clou drape=new:sunS limeF=new:terz louv=new:gril marbP=new:moon marbC=new:jupi
// 貼圖層：名稱、每重複一次的公尺數、粗糙度、來源
const TAB = MU + `|acp 3 .38 new:acft|corr 1.2 .4 new|solr 1.2 .3 new|scpn 2.4 .6 new|chky 1 .5 new|erth 1 .6 new|wmap 1 .5 new|spac 6 .6 new|lunP 1 .7 new|circ 4 .4 new|runw 4 .8 new|htil 1.6 .8 new|trus 2.4 .5 new|rnd4 1 .7 new|cpit 1 .4 new|apos 1 .6 new|arts 1 .8 new|bann 1 .9 new|sgA 1 .6 new|sgB 1 .6 new|star 1 .7 midway:star|stn 1 .7 midway:stn|stnC 1 .7 midway:stnC|treeB 1 .95 yiheyuan:treeB`;
export const { NAMES, ROUGH } = layers(TAB);
for (const [a, b, s] of [['nstri', 'coff', 4.2], ['foil', 'basa', 1.6], ['chr', 'rust', 3], ['mars', 'terr', 1], ['clad', 'roofG', 6], ['fabr', 'bone', 2.4], ['clou', 'cityB', 14], ['sunS', 'drape', 2], ['terz', 'limeF', 2.4], ['gril', 'louv', 4], ['moon', 'marbP', 4], ['jupi', 'marbC', 1]]) { T[a] = T[b]; SZ[T[b]] = s; }
