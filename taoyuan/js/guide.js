import { BY } from './text.js';
export const routes = spaces => { const SP = new Map(spaces.map(s => [s.id, s])), st = (id, t, o = {}) => { const s = BY[id] || SP.get(id); if (!s) throw Error('景點 ' + id); const p = o.at, a = p ? [p[0], p[1], p[4] ?? s.at[2], s.at[4]] : [s.at[0], s.at[1], s.at[2], s.at[4]], w = p ? p[2] : s.at[3], q = p ? p[3] || 0 : s.at[5] || 0; return { n: s.n, sp: s.id, t: [t || s.t].flat().flatMap(v => v.split('\n')), look: [a[0] - Math.sin(w) * 8, a[2] + 1.5 + Math.tan(q) * 8, a[1] - Math.cos(w) * 8], at: a, ...(o.jump ? { jump: 1 } : {}) }; }, J = { jump: 1 }, $ = (...a) => a.map(k => Array.isArray(k) ? st(...k) : k[0] == '^' ? st(k.slice(1), 0, J) : st(k));
  return [
    { id: 'all', n: '精華路線', d: '報到、安檢、登機、駕駛艙、行李場、塔台、第一航廈', stops: $('o1', '^chk', 'secn', 'immn', 'dfsn', '^D5', 'D5n', 'br1', 'jd2', 'jck', 'jbz', 'je1', '^jfh', '^p1', '^srt', '^wc', '^dkN', '^str1', '^t1d', '^t3h', ['a1', ['這就是桃園國際機場。每天有十幾萬人，從這裡出發、回家。', '按右下角的「坐著看」，跟著行李走，或是坐飛機起飛吧！'], J]) },
    { id: 'go', n: '我要出國！', d: '從車道一路走到飛機上', stops: $('^cur3', 'chk', 's1', 'secn', 'immn', 'dfsn', 'dn1', '^D5', 'D5n', 'br1', 'br2', 'jd2', 'jfg', 'jck', 'jbz', 'jb2', 'je1', 'je2', 'jag', 'jcr') },
    { id: 'bag', n: '行李的旅程', d: '地下的輸送帶、大圓環、飛機的肚子', stops: $('^chk', '^bhx', 'ebs', 'srt', 'mku', '^bhc', '^p2', 'jfh', 'jee', '^bag', 'g0', 'g1', 'cus', 'arr') },
    { id: 'atc', n: '塔台裡的人', d: '航管員、雷達、模擬機，爬到六十五公尺高的塔台', stops: $('o2', 't0l', 't0r', 't0s', 't0e', 't1m', 't1c', '^t0c', 't0d', '^t0g', '^w0', 'w1', '^wq', 'wc', '^aoc') },
    { id: 'home', n: '回家囉！', d: '下飛機、查驗、拿行李、搭捷運', stops: $('^br1', 'D5n', 'Da1', 'quan', 'iman', 'bag', 'cus', 'arr', 'o4', '^fcb', 'mrc', 'mrp') },
    { id: 't2f', n: '第二航廈樓上', d: '美食、書店、老街、兩座觀景台', stops: $('^a4', 'fc4', 'exh', 'vip', 'lg1', '^bk4', 'kid', 'rst', '^a5', 'n5a', 'sky1', 'dkN', 'sky2', '^b5', 's5a', 'str1', 'cap', 'dkS', 'dkU', 'dkT') },
    { id: 't1', n: '老航廈變新', d: '第一航廈的大屋頂、A 和 B 登機門', stops: $('^o3', 't1d', 'v1', 't1a', 't1b', '^t1s', '^t1h', 'acn', 'A7', '^pmB', '^B6', '^t1v', '^m1c', 'm1p', '^t3h', 't3m', '^D14') },
    { id: 'fix', n: '看不見的英雄', d: '消防隊、修飛機的人、貨運站', stops: $('^f1', 'fg', 'fw', 'fy', 'fd', '^h1', 'hg', 'he', 'hp', 'hs', 'hc', '^ca', 'cr', 'cb', 'cc', 'cv', '^c1', 'fr', 'frc') },
  ]; };
