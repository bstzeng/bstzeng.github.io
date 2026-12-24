// 貼圖層：名稱、每重複一次的公尺數、粗糙度
const T = `plain 1 .8|trav 3 .78|travN 3 .6|tufa 2.4 .92|brick 1.2 .88|conc 3 .95|marb 1.8 .35|marbC 3 .3|stuc 3 .75|coff 1.5 .8|sand 4 .95|plank 1.6 .82|beam 1 .8|canv 2 .9|crowd 4 .95|basalt 3 .75
cobble 2 .88|slab 3 .72|herr 1 .85|asph 4 .92|grass 5 .95|moss 2.4 .95|gravel 3 .95|bark 1 .95|leaf 1 .85|pine 1 .85|roofT 2 .85|facA 1 .8|insu 1 .85|bronze 1 .34|bars 1 .5|rail 1.2 .45
rope 1 .9|numer 1 .75|relief 1 .65|inscr 1 .6|water 5 .1|sign 1 .5|steel 1 .4|fresco 1 .8|rubble 2.4 .95|gilt 1 .34|door 1 .6|straw 1.5 .95|cypr 1 .9|conc2 3.4 .85|lamp 1 .4|glass 1 .1`.split(/[|\n]/).map(s => s.split(' '));
export const NAMES = T.map(a => a[0]), L = Object.fromEntries(NAMES.map((n, i) => [n, i])), SZ = T.map(a => +a[1]), ROUGH = T.map(a => +a[2]);
