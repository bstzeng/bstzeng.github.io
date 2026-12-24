// 貼圖層：名稱、每重複一次的公尺數、粗糙度
const T = `plain 1 .8|deck 2.2 .75|steelW 3 .5|steelB 3.6 .55|steelR 3.6 .7|carved 1.2 .4|oak 1.4 .42|panelW 1.1 .35|mahog 1.2 .28|pine 1.3 .55|plaster 1.5 .6|ceilW 1.6 .55|linoR 1.35 .4|linoS 1.35 .4|linoG 1.2 .3|linoP .9 .5
rose 1.6 .95|carpB 1.6 .95|carpG 1.5 .95|carpA 2.6 .95|velvet .8 .8|leather .8 .45|wicker .5 .8|linen .9 .9|wool 1.1 .95|brass .8 .3|iron 1.2 .4|dome 1.6 .3|stained 1 .3|windowW 1 .3|port 1 .3|mirror 1 .06
coal 2 .7|boiler 1 .5|chequer 1.2 .55|bunker 3 .75|engine 2 .4|pipes 1.6 .45|tileT 1.1 .18|tileW 1.2 .2|crate 1 .85|sacks 1.4 .95|canvas 1.2 .9|water 9 .12|ice 9 .35|books 1.1 .7|galley 1.6 .4|leaf 1 .8
tapestry 1 .95|harbour 1 .5|clock 1 .4|section 1 .5|range 1 .4|rope .5 .9|cork 1.5 .95|bricks 1.2 .85|lamp 1 .3|dial 1 .3|mail 1 .8|cloth .8 .9|gilt 1 .35|marble 1.6 .2|tatami 1 .9|night 1 .9`.split(/[|\n]/).map(s => s.split(' '));
export const NAMES = T.map(a => a[0]), L = Object.fromEntries(NAMES.map((n, i) => [n, i])), SZ = T.map(a => +a[1]), ROUGH = T.map(a => +a[2]);
