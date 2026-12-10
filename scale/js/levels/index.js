// 所有尺度的清單（由小到大）與交界位置（log10 公尺）
import { buildQuark, buildNucleus, buildAtom, buildDNA, buildNucleosome } from './micro.js';
import { buildCell, buildLeafSurface, buildLeaf } from './bio.js';
import { buildTree, buildCity, buildTaipei, buildTaiwan, buildEarth, buildEarthMoon } from './earthlv.js';
import { buildInner, buildOuter, buildOort, buildNearby, buildGalaxy, buildLocalGroup, buildWeb, buildUniverse } from './space.js';

export const LEVEL_BUILDERS = [
  { label: '夸克', build: buildQuark },
  { label: '原子核', build: buildNucleus },
  { label: '原子', build: buildAtom },
  { label: 'DNA', build: buildDNA },
  { label: '核小體', build: buildNucleosome },
  { label: '細胞', build: buildCell },
  { label: '葉子表面', build: buildLeafSurface },
  { label: '葉子', build: buildLeaf },
  { label: '大樹', build: buildTree },
  { label: '城市', build: buildCity },
  { label: '台北盆地', build: buildTaipei },
  { label: '台灣', build: buildTaiwan },
  { label: '地球', build: buildEarth },
  { label: '月球', build: buildEarthMoon },
  { label: '太陽系', build: buildInner },
  { label: '外太陽系', build: buildOuter },
  { label: '歐特雲', build: buildOort },
  { label: '鄰近恆星', build: buildNearby },
  { label: '銀河系', build: buildGalaxy },
  { label: '本星系群', build: buildLocalGroup },
  { label: '宇宙網', build: buildWeb },
  { label: '可觀測宇宙', build: buildUniverse },
];
export const TRANSITIONS = [-14.55, -13.3, -9.1, -7.8, -6.3, -3.9, -2.2, 0.2, 1.9, 3.65, 5.0, 6.4, 8.1, 10.3, 12.4, 14.5, 16.8, 18.7, 21.9, 23.9, 26.0];
