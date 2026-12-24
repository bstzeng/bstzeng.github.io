// 貼圖層：名稱、每重複一次的公尺數、粗糙度
const T = `plain 1 .85|sand 7 .97|gravel 5 .97|rock 9 .95|core 5 .95|blockA 1 .95|casing 6 .5|casingO 6 .85|lime 4 .82|limeR 4 .95|granite 3.2 .35|graniteB 1.6 .3|basalt 3 .55|alab 2.4 .35|cedar 1.6 .7|gold 1 .25
ramp 1.05 .8|tomb 3 .9|relA 3.2 .85|relB 3.2 .85|relC 3.2 .85|glyph 1.6 .85|falseD 1 .85|queens 1 .85|stele 1 .7|belz 1 .8|graf 2 .9|rope .5 .9|reed 1 .9|palm 1 .8|water 9 .12|graniteR 3 .85
city 12 .9|road 5 .9|strata 8 .95|restor 2.4 .9|nemes 1 .6|dior .8 .3|gemF 3 .2|gemW 2.4 .6|steel 1.5 .35|board 1 .5|lamp 1 .4|field 14 .95|mud 2.4 .95|glass 1.5 .1|gablD 4 .92|night 1 .9`.split(/[|\n]/).map(s => s.split(' '));
export const NAMES = T.map(a => a[0]), L = Object.fromEntries(NAMES.map((n, i) => [n, i])), SZ = T.map(a => +a[1]), ROUGH = T.map(a => +a[2]);
