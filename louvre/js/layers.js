// 貼圖層：名稱、每重複一次的公尺數、粗糙度
const T = `plain 1 .75|ash 3.2 .85|rust 3 .85|frz 2 .8|slate 3 .7|lead 3 .55|parq 2.4 .38|parqS 2.4 .4|marbP 3.2 .22|marbC 2 .25|marbR 2 .2|limeF 3 .4|pave 3 .92|coff 2.8 .8|plast 3 .85|dam 1.2 .8
gilt 1 .34|giltO 1 .36|groP 1 .45|coffG 1.6 .4|skyA 1 .8|skyB 1 .8|skyC 1 .8|roofG 2 .3|glaz 2 .1|win 1 .3|winO 1 .25|cast 4 .95|brV 2 .9|assy 2.4 .85|hier 1.4 .85|frisD 2 .6
cune 1 .7|vasB 1 .35|vasR 1 .35|bits 1.2 .6|mosa 2.4 .5|grass 5 .95|hedge 1 .95|leaf 1 .9|bark 1 .95|water 5 .08|grav 4 .95|asph 5 .95|city 14 .85|zinc 6 .6|drape 1 .85|leath .8 .5
carpA 2.4 .95|carpP 3 .95|balu 1 .8|rail 1.2 .5|lamp 1 .4|stat 2 .45|bron 1.4 .35|basa 1.4 .35|wood 1.4 .4|boise 1.6 .5|mesh 3 .4|tapA 1 .95|sgA 1 .6|sgB 1 .6|mirr 1 .08|gob 2 .85`.split(/[|\n]/).map(s => s.split(' '));
export const NAMES = T.map(a => a[0]), L = Object.fromEntries(NAMES.map((n, i) => [n, i])), SZ = T.map(a => +a[1]), ROUGH = T.map(a => +a[2]);
export const SG = { sgA: ['德農館 DENON', '敘利館 SULLY', '黎塞留館 RICHELIEU', '售票處 TICKETS', '服務台 INFO', '寄物處 CLOAKROOM', '書店 BOOKSHOP', '出口 SORTIE'], sgB: ['中世紀羅浮宮', '蒙娜麗莎', '拿破崙三世套房', '咖啡 CAFÉ', '洗手間 TOILETTES', '電梯 LIFT', '卡魯塞爾', '特展廳'] };
export const sign = n => { for (const k in SG) { const i = SG[k].findIndex(s => s.startsWith(n)); if (i >= 0) return [L[k], [0, 1 - (i + 1) / 8, 1, 1 - i / 8]]; } throw new Error('招牌 ' + n); };
