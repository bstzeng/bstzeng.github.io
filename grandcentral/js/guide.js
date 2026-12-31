import { BY } from './text.js';
export const routes = spaces => { const SP = new Map(spaces.map(s => [s.id, s])), st = (id, t, o = {}) => { const s = BY[id] || SP.get(id); if (!s) throw Error('景點 ' + id); const p = o.at, a = p ? [p[0], p[1], p[4] ?? s.at[2], s.at[4]] : [s.at[0], s.at[1], s.at[2], s.at[4]], w = p ? p[2] : s.at[3], q = p ? p[3] || 0 : s.at[5] || 0; return { n: s.n, sp: s.id, t: [t || s.t].flat().flatMap(v => v.split('\n')), look: [a[0] - Math.sin(w) * 8, a[2] + 1.5 + Math.tan(q) * 8, a[1] - Math.cos(w) * 8], at: a, ...(o.jump ? { jump: 1 } : {}) }; }, J = { jump: 1 }, $ = (...a) => a.map(k => Array.isArray(k) ? st(...k) : k[0] == '^' ? st(k.slice(1), 0, J) : st(k));
  return [
    { id: 'all', n: '精華路線', d: '大廳星空、服務台的鐘、耳語廊、月台、鐘的後面', stops: $('o1', 'sde', 'van', 'brg', 'conW', 'bw', ['conE', ['從這裡看星空最清楚。跟著金色的線找找看：螃蟹、雙胞胎、公牛。', '有一個祕密：這片天空左右畫反了！有人說畫家看錯了圖，有人說這是從宇宙往下看的天空。', '螃蟹旁邊有一小塊黑黑的，那是故意不洗的，讓大家看以前有多髒。'], { at: [6, 9, Math.PI / 4, .5] }], 'bth', 'gB', 'u27', 'tr0', 'cab', '^rme', 'whg', 'oy2', '^ten', 'clk', '^atc', '^ter', ['a1', ['大中央車站，地上有皇宮一樣的大廳，地下有六十七條鐵軌。', '按「秀」，可以自己開火車進站，或把大廳的燈關掉看星星！'], J]) },
    { id: 'sky', n: '星空的祕密', d: '大廳、陽台、玻璃走道、天花板的背面', stops: $('^conW', 'bw', 'bn1', '^be', '^cwE0', 'cwE1', 'cwE2', 'cwE3', 'cor6', 'cwW3', 'cwW2', '^atc') },
    { id: 'train', n: '火車在哪裡？', d: '上層、下層、北邊的通道、祕密軌道', stops: $('^gA', 'u29', '^u27', 'tr1', 'tr0', 'cab', '^nwp', 'x47', 'u32', '^w6c', 'w61', '^lg2', 'l109', 'x45', 'l105') },
    { id: 'eat', n: '吃東西、逛市場', d: '餐飲大廳、耳語廊、生蠔吧、市場', stops: $('^dcW', 'dcE', 'bt2', 'laf', '^whg', 'oy2', 'oy1', 'oyk', 'oy3', '^mk0', 'mk1', 'mk2', '^cal', 'cam') },
    { id: 'pass', n: '走廊裡的藝術', d: '接吻室、野花、雲的天花板、水晶樹', stops: $('^o3', 'swc', 'wsp', 'bil', 'smo', '^epn', 'grb', 'grb2', '^mk2', 'mk1', 'lxp', 'svc', 'tmg') },
    { id: 'up', n: '樓上藏了什麼？', d: '攝影棚、控制中心、網球場、大鐘', stops: $('^of1', 'cbs', 'lng', 'of2', 'occ', 'cor6', 'prc', 'ten', 'clk') },
    { id: 'deep', n: '一直往下走', d: '發電機房、二〇二三年的新車站、最深的月台', stops: $('^m42', 'm4c', '^mde', 'mad', 'mxa', 'cmw', 'cuw', 'cme', 'cle') },
    { id: 'out', n: '外面走一圈', d: '高架道、雕像、鐵鷹、旁邊的高樓', stops: $('^o1', 'o2', 'o6', 'o5', '^o3', 'o4', '^wro', 'ter', 'ero', 'vdk', '^a2', '^a4', '^a3', '^a5', '^a6') },
    { id: 'sub', n: '轉乘地鐵', d: '從大廳走到地鐵車廂', stops: $('^conE', 'eps', 'esp', 'sbm', 'sbp', 'sbt') },
  ]; };
