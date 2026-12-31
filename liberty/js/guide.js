import { BY } from './text.js';
export const routes = spaces => { const SP = new Map(spaces.map(s => [s.id, s])), st = (id, t, o = {}) => { const s = BY[id] || SP.get(id); if (!s) throw Error('景點 ' + id); const p = o.at, a = p ? [p[0], p[1], p[4] ?? s.at[2], s.at[4]] : [s.at[0], s.at[1], s.at[2], s.at[4]], w = p ? p[2] : s.at[3], q = p ? p[3] || 0 : s.at[5] || 0; return { n: s.n, sp: s.id, t: [t || s.t].flat().flatMap(v => v.split('\n')), look: [a[0] - Math.sin(w) * 8, a[2] + 1.5 + Math.tan(q) * 8, a[1] - Math.cos(w) * 8], at: a, ...(o.jump ? { jump: 1 } : {}) }; }, J = { jump: 1 }, $ = (...a) => a.map(k => Array.isArray(k) ? st(...k) : k[0] == '^' ? st(k.slice(1), 0, J) : st(k));
  return [
    { id: 'all', n: '精華路線', d: '大門、基座、螺旋梯、皇冠、火炬、老火炬', stops: $('o1', '^o4', 'ves', 'lob', 'mzS', 'co1', '^co6', 'baN', '^r7', 's3', '^s6', '^crn', '^brd', '^tgS', '^o5', '^eg3', '^tch', ['a1', ['自由女神像站在這裡，已經一百多年了。', '按「秀」，可以把她的外皮變透明看骨架，或看她從紅銅色慢慢變成綠色！'], J]) },
    { id: 'climb', n: '爬到皇冠', d: '一階一階，走進女神的肚子裡', stops: $('^co6', 'r7', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 'crn') },
    { id: 'torch', n: '祕密的右手臂', d: '平常不開放的窄橋、直梯和火炬陽台', stops: $('^s7', '^s9', 'brd', 'tdr', 'tgS', '^a3') },
    { id: 'ped', n: '基座裡面', d: '跟著樓梯往上走，每一層都出去看看', stops: $('^co1', 'co2', 'co3', 'rgN', 'rgS', '^co35', 'co4', 'lgN', '^lgS', '^co5', 'co6', 'baE', 'baN', 'baW', 'baS') },
    { id: 'old', n: '她是怎麼來的？', d: '老展廳：禮物、敲銅片、坐船、變綠色', stops: $('^mzS', 'gW1', 'gW2', 'gS', 'gE1', 'gE2', '^r2W', 'r2S', 'r2E') },
    { id: 'mus', n: '自由女神像博物館', d: '劇場、大腳丫、女神的臉、真正的老火炬', stops: $('^o9', 'mlo', 'th1', 'th2', 'th3', 'eg3', 'eg2', 'eg1', 'ins', 'tch', '^o10') },
    { id: 'isle', n: '逛逛自由島', d: '坐渡輪上岸，吃東西、買小女神', stops: $('^fe2', 'fe3', '^fe1', 'o3', '^o2', '^ic1', 'ic2', '^aud', '^cf1', 'cf2', '^gf1', 'gf2', '^ice', '^ks2', '^o7', '^o1', '^o8') },
    { id: 'fort', n: '星形堡壘', d: '厚厚的牆、隧道、側門、屋頂廣場', stops: $('^a4', '^o4', 'ves', 'lob', '^cN', '^gE1', 'tun', 'sal', '^o5', 'o6', '^ve2', 'lb2') },
    { id: 'back', n: '後面藏了什麼？', d: '機房、辦公室、典藏室、發電機', stops: $('^me1', 'me2', 'me3', '^cor', 'elc', 'pmp', '^cE', '^ma2', '^ad1', 'ad3', '^gen', '^mst') },
    { id: 'sky', n: '飛起來看', d: '臉、書板、火炬、星形要塞、整座島', stops: $('^a1', '^a2', '^a8', '^a3', '^a5', '^a4', '^a7', '^a6') },
  ]; };
