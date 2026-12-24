// 貼圖層：名稱、每重複一次的公尺數、粗糙度
const T = `plain 1 .75|stone 2.6 .7|marbleF 1.3 .22|parq 1.5 .35|oakF 1.6 .4|panel 1.1 .4|damask 1 .55|stripe .5 .5|zubA 1 .8|zubB 1 .8|rugS 1 .95|rugO 1 .95|rugT 1 .95|rugR 1 .95|rugB 1.4 .95|carp 1.2 .95
ceil 1.8 .7|plast 2 .7|drape .8 .75|sheer 1 .8|sash 1 .4|sashO 1 .2|doorM 1 .3|doorW 1 .4|wood .9 .3|satin .5 .6|leather .8 .42|gilt 1 .34|giltO 1 .35|portW 1 .5|portP 1 .5|land 1 .5
books 1.1 .7|china 1.2 .3|verm 1.2 .3|grass 5 .95|gravel 3 .95|lime 2.2 .75|brick 1.2 .85|hedge .9 .95|leaf 1 .85|flower 1 .85|bark 1 .95|water 5 .1|tile 1.2 .2|steelK 2 .55|conc 3.4 .85|balus 1 .7
fence 1 .5|roof 2.4 .8|screen 1 .4|flag 1 .85|seal 1 .6|kitch 1.6 .35|marb 1.6 .2|lamp 1 .3|mirror 1 .06|photo 1 .4|mural 1 .7|check 1.2 .3|tarp 2 .8|cryst 1 .15|asph 4 .9|road 1 .9`.split(/[|\n]/).map(s => s.split(' '));
export const NAMES = T.map(a => a[0]), L = Object.fromEntries(NAMES.map((n, i) => [n, i])), SZ = T.map(a => +a[1]), ROUGH = T.map(a => +a[2]);
