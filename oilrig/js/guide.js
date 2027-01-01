import { BY } from './text.js';
export const routes = spaces => { const SP = new Map(spaces.map(s => [s.id, s])), st = (id, t, o = {}) => { const s = BY[id] || SP.get(id); if (!s) throw Error('景點 ' + id); const p = o.at, a = p ? [p[0], p[1], p[4] ?? s.at[2], s.at[4]] : [s.at[0], s.at[1], s.at[2], s.at[4]], w = p ? p[2] : s.at[3], q = p ? p[3] || 0 : s.at[5] || 0; return { n: s.n, sp: s.id, t: [t || s.t].flat().flatMap(v => v.split('\n')), look: [a[0] - Math.sin(w) * 8, a[2] + 1.5 + Math.tan(q) * 8, a[1] - Math.cos(w) * 8], at: a, ...(o.jump ? { jump: 1 } : {}) }; }, J = { jump: 1 }, $ = (...a) => a.map(k => Array.isArray(k) ? st(...k) : k[0] == '^' ? st(k.slice(1), 0, J) : st(k));
  return [
    { id: 'all', n: '精華路線', d: '直升機坪、餐廳、控制室、井口、鑽台、海底', stops: $('hdS', 'arr', '^mes', '^gym', '^n21', '^ctl', '^m06', '^m13', '^wdC', '^drf', '^mky', '^u8', '^m1c', '^cxW', 'lb1', ['a1', ['這就是站在海裡的小城市。', '按「秀」，可以看石油怎麼從地底跑出來，還能潛到海底！'], J]) },
    { id: 'fly', n: '第一天上班', d: '坐直升機來，找房間、吃飯、換衣服', stops: $('hdN', '^arr', 'iss', 'bri', 'bag', '^k2', 'n21', '^x5', 'mes', '^s10', '^loc', 'fir', 'h4', 'm08') },
    { id: 'life', n: '下班後做什麼？', d: '電影院、撞球、桌球、健身房、咖啡', stops: $('^lng', 'cin', 'gam', 'lib', 'mus6', '^gym', 'tab', 'sau', '^y7', '^n73', '^s81') },
    { id: 'food', n: '兩百人的廚房', d: '從倉庫到餐桌', stops: $('^pro', '^gal', 'scu', 'bak', 'cld', 'mes', 'bar') },
    { id: 'drill', n: '把井打下去', d: '管架、鑽台、司鑽室、猴台、井架頂', stops: $('^udP', 'bop', 'w13', '^drf', 'dog', '^mky', '^crw', '^w12', 'w14', 'w11') },
    { id: 'oil', n: '跟著石油走', d: '豎井、聖誕樹、分離、冷卻、送出去', stops: $('^ds6', 'c06', '^m06', 'm12', '^m13', '^c07', 'c08', 'c05', '^c10', '^u5', '^a9') },
    { id: 'gas', n: '氣體和電', d: '乾燥、壓縮、發電、火炬', stops: $('^c01', '^m11', '^m10', '^c09b', '^m15', '^c09', '^m23', '^fpo', '^a5') },
    { id: 'deep', n: '走到海底去', d: '工作豎井一路往下，到海面下 141 公尺', stops: $('^c12', '^u13', '^u10', '^u8', '^u5', '^u3', '^u1', '^m2c', '^m1c') },
    { id: 'safe', n: '聽到警報怎麼辦？', d: '集合、穿防寒衣、上救生艇', stops: $('^ctl', '^s10', 'x1', 'cxW', 'se1', 'lb1', '^m23', '^c03') },
    { id: 'deck', n: '逛逛露天甲板', d: '貨櫃、大吊車、補給船', stops: $('^wdN', 'wdC', 'wdS', 'cpS', '^cbS', '^wdE', '^lnS', 'bk0', '^svd', 'svh', 'svm', '^svb') },
    { id: 'work', n: '誰來修理？', d: '工廠、工作室、辦公室', stops: $('^m21', 'm17', '^ins', 'ele', 'm24', '^wks', '^wsp', '^lau', '^n80', '^twr') },
    { id: 'sky', n: '飛起來看', d: '宿舍、鑽井架、火炬、水泥腳', stops: $('^a1', '^a2', '^a3', '^a4', '^a5', '^a6', '^a8', '^a7', '^a9') },
  ]; };
