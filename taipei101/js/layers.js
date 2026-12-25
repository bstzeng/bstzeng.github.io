// 貼圖層：[名稱, 每次重複的公尺數, 粗糙度]
const A = [['plain', 1, .8], ['plast', 4, .9], ['marb', 3.6, .35], ['marbF', 2.4, .22], ['gran', 2.4, .3], ['paver', 3, .85], ['wood', 2.4, .5], ['woodP', 2.4, .5], ['carp', 4, .95], ['carpB', 3, .95], ['ceil', 2.4, .85], ['perf', 2.4, .6], ['glaz', 4.2, .16], ['glazM', 4.2, .16], ['louv', 1.6, .6], ['alu', 2.4, .4],
  ['steel', 1, .35], ['conc', 4, .92], ['asph', 6, .95], ['cityA', 14.4, .7], ['cityB', 14.4, .3], ['roofB', 6, .9], ['grass', 4, .95], ['leaf', 1, .9], ['bark', 1.4, .95], ['water', 9, .06], ['mount', 420, .95], ['scr', 1, .4], ['shelf', 1, .7], ['bags', 1, .6], ['gold', 1.2, .42], ['cable', .5, .45],
  ['fab', 1, .95], ['leath', 1.4, .55], ['tilW', 1.2, .25], ['food', 1, .6], ['dig', 1, .6], ['sgA', 1, .6], ['sgB', 1, .6], ['sgC', 1, .6], ['tmap', 1, .6], ['esc', 1, .45], ['grate', 1.2, .6], ['lamp', 1, .6], ['park', 5, .5], ['post', 1, .7], ['book', 1, .85], ['ruyi', 1, .5]];
export const NAMES = A.map(a => a[0]), SZ = A.map(a => a[1]), ROUGH = A.map(a => a[2]), L = Object.fromEntries(A.map((a, i) => [a[0], i]));
// 文字招牌：每張 8 列
export const SG = { sgA: ['觀景台售票處', '觀景台入口', '電梯 LIFT', '洗手間 RESTROOM', '服務台', '美食街 FOOD', '超級市場', '停車場 PARKING'], sgB: ['精品服飾', '名錶珠寶', '皮件鞋履', '美妝香氛', '書店文具', '咖啡 CAFE', '餐廳', '伴手禮'], sgC: ['3C 數位', '生活家飾', '捷運站 MRT', '出口 EXIT', '會議中心', '風阻尼球', '戶外觀景台', '信義路大廳'] };
export const sign = n => { for (const k in SG) { const i = SG[k].findIndex(s => s.startsWith(n)); if (i >= 0) return [L[k], [0, 1 - (i + 1) / 8, 1, 1 - i / 8]]; } return [L.sgA, [0, .875, 1, 1]]; };
