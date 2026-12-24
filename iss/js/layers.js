// 貼圖層：名稱、每重複一次的公尺數、粗糙度
const T = `plain 1 .7|rackA 1 .45|rackB 1 .55|rackC 1 .5|glove 1 .4|freez 1 .45|rackJ 1 .5|ctb .55 .9|stand 1 .5|standJ 1 .5|lum 1 .4|endc 1 .6|salm 1.1 .6|table 1 .5|zary 1.6 .8|zarF 1 .7
olive 1.2 .7|zvW 1 .65|zvP 1 .5|nauY 1.2 .55|nauG 1 .6|beam 2 .8|bag 1 .9|scrA 1 .3|scrB 1 .3|scrC 1 .3|keyb .32 .6|hatch 1 .45|ribs .3 .4|patch 1 .7|leafy .3 .8|belt .3 .8
suit .5 .9|gold .4 .3|mli 1.2 .8|hull 1.5 .38|hullR 1.2 .85|solar 2.3 .4|solB 2 .3|rad 3.4 .45|truss 1.2 .5|label 1 .6|vent .3 .5|sleep 1 .9|food 1 .7|port 1 .2|draw 1 .5|velc .5 .95`.split(/[|\n]/).map(s => s.split(' '));
export const NAMES = T.map(a => a[0]), L = Object.fromEntries(NAMES.map((n, i) => [n, i])), SZ = T.map(a => +a[1]), ROUGH = T.map(a => +a[2]);
// 標示圖集（4×8 格）
export const LAB = ['TO LAB', 'TO NOD2', 'TO COL', 'TO JPM', 'TO NOD1', 'TO NOD3', 'TO A/L', 'TO PMM', 'TO JLP', 'TO CUP', 'TO FGB', 'TO SM', 'TO BEAM', 'TO MLM', 'TO MRM1', 'TO MRM2', 'TO CREW LOCK', 'DECK', 'OVHD', 'FWD', 'AFT', 'PORT', 'STBD', 'LAB', 'COLUMBUS', 'KIBO', 'ЗАРЯ', 'ЗВЕЗДА', 'НАУКА', 'TO UM', 'MO1-1111', 'UNITY'];
