import { BY } from './text.js';
export const routes = spaces => { const SP = new Map(spaces.map(s => [s.id, s])), st = (id, t, o = {}) => { const s = BY[id] || SP.get(id); if (!s) throw Error('景點 ' + id); const p = o.at, a = p ? [p[0], p[1], p[4] ?? s.at[2], s.at[4]] : [s.at[0], s.at[1], s.at[2], s.at[4]], w = p ? p[2] : s.at[3], q = p ? p[3] || 0 : s.at[5] || 0; return { n: s.n, sp: s.id, t: [t || s.t].flat().flatMap(v => v.split('\n')), look: [a[0] - Math.sin(w) * 8, a[2] + 1.5 + Math.tan(q) * 8, a[1] - Math.cos(w) * 8], at: a, ...(o.jump ? { jump: 1 } : {}) }; }, J = { jump: 1 }, $ = (...a) => a.map(k => Array.isArray(k) ? st(...k) : k[0] == '^' ? st(k.slice(1), 0, J) : st(k));
  return [
    { id: 'all', n: '精華路線', d: '入口、電梯、兩座展望台、玻璃地板、心柱、水族館', stops: $('o1', '^o2', '^ent', 'arc', 'elh', '^cn', 'cm', 'cw', 'cg', 'cs', '^gh0', 'gpa', 'rp5', 'rp10', 'rp13', '^as', '^x125', '^hd', '^st0', '^pen', ['a1', ['這就是東京晴空塔：六百三十四公尺，蓋了三年半。', '按右下角的「電梯秀」，坐著看電梯往上衝，或是看它一節一節長高！'], J]) },
    { id: 'up', n: '天望甲板繞一圈', d: '350、345、340 三層都走一遍', stops: $('^cn', 'ce', 'cf', 'cs', 'cg', 'cw', 'cv', 'cm', '^bn', 'be', 'bf', 'bv', '^an', 'ae', 'af', 'as', 'ag', 'aw', 'av') },
    { id: 'gal', n: '走上天空的坡道', d: '445 公尺走到最高的 451.2 公尺', stops: $('^gh0', 'gpa', 'rp1', 'rp3', 'rp5', 'rp7', 'rp8', 'rp9', 'rp11', 'rp13', 'gpb', 'gh5') },
    { id: 'how', n: '為什麼不會倒？', d: '樹根、三隻腳、心柱、減震器', stops: $('^knk', '^s0', '^o2', '^arc', '^x125', 'q125', 'q130', '^x150', '^x155', 'we', 'ws', 'ww', '^hd', 'pr') },
    { id: 'tv', n: '電視從哪裡來', d: '發射機房、屋頂、天線塔、塔頂', stops: $('^gw', 'gs', 'ge', '^hw', 'hs', '^rw', 'rs', 're', '^x250', '^cl8', '^md', '^gan', '^tip', '^a4') },
    { id: 'st', n: '晴空街道', d: '老街、手工藝、餐廳、星象館、空中花園', stops: $('^st0', 'k0', 'k4', 'k5', 'k6', 'k16', 'rv0', '^e4', 'e40', 'e42', '^e5', 'e50', '^e6', 'e61', '^e7', 'plo', 'pln', '^dg2', 'dg3', '^y8w', '^y9w', '^y30w') },
    { id: 'aq', n: '樓上的水族館', d: '水母、大海、企鵝、金魚', stops: $('^aqt', 'jel', 'tnk', 'aql', 'pen', 'gld', '^aq6') },
    { id: 'rail', n: '坐電車來玩', d: '兩個車站、地下的冷熱水工廠、河邊', stops: $('^tkp', 'tkt', '^tks', 'tkc', 'gel', '^osp', 'otr', '^osc', '^eb1', '^dhc', 'htk', '^o7', 'o4', 'o3', '^o1') },
  ]; };
