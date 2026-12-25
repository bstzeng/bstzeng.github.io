import { run } from '../../lib/tour/app.js'; import { NAMES, ROUGH } from './layers.js'; import { mats, THREE, PI } from '../../lib/tour/kx.js'; import { Sky, DAY } from '../../lib/tour/sky.js'; import { makeTour } from '../../lib/tour/cells.js';
import { C, LV } from './plan.js'; import * as H from './shell.js'; import { text, groups, SITE } from './text.js'; import { routes } from './guide.js'; import { dive, wrap, frag, D, DEP } from './dive.js';
const low_ = Math.min(screen.width, screen.height) < 820, M = wrap(mats({ cut: ['stnC', 'grate'], water: ['water'], macro: ['nskid', 'hull'], by: 'foam', frag }, 'nau'));
// ---------- 地圖 ----------
const bg = x => { x.fillStyle = '#c4dbe4'; x.fillRect(-200, -160, 400, 320); }, line = (x, P, c, s, w) => { x.beginPath(); P.forEach(q => x.lineTo(q[0], q[1])); x.closePath(); if (c) { x.fillStyle = c; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = w; x.stroke(); } };
const XS = [...Array(98)].map((_, i) => -48 + i), out = f => [...XS.map(x => [x, f(x)]), [48.68, 0], ...XS.slice().reverse().map(x => [x, -f(x)])], ghost = x => { bg(x); line(x, out(H.OR), '#dfe8ec', '#8fa4ae', .16); };
const site = x => { bg(x); line(x, out(H.OR), '#6f7a80', '#3c464c', .2); line(x, out(H.DW), '#8f999e', '#4c565c', .12); line(x, H.SAIL, '#e8ecee', '#3c464c', .16); line(x, [[28.1, -.8], [31.9, -.8], [31.9, .8], [28.1, .8]], '#f0e4b0', '#3c464c', .12); line(x, [[H.PLAT[0] - 3.5, H.PLAT[1] - 2.5], [H.PLAT[0] + 3.5, H.PLAT[1] - 2.5], [H.PLAT[0] + 3.5, H.PLAT[1] + 2.5], [H.PLAT[0] - 3.5, H.PLAT[1] + 2.5]], '#f2d878', '#7a6a30', .2); };
const vw = (id, n, draw, labels, o = {}) => ({ id, n, b: [-50, -9, 50, 9], home: low_ ? [2, -8, 34, 8] : [-46, -8, 50, 8], s: low_ ? 14 : 18, r: 9, k0: 16, top: '左舷', bg: '#c4dbe4', p: (x, y, z) => [x, z], draw, labels, ...o });
const LAB = l => C.L.filter(r => (r.lvs || [r.lv]).includes(l) && r.nm && !/通道|梯井|視野|盥洗|備餐|寢室/.test(r.nm)).map(r => [r.nm, ...r.c, 1]);
const zones = { site: { r: [-34, -4, 64, 28], R: .3, K: 3, site: 1 }, D: { r: [-43, -4.5, 41, 4.5], R: .22, K: 6, fn: H.sill } };
const S = { day: 0, dep: 0 }, SK = DAY.map((k, i) => i ? { ...k } : { ...k, a: [.7, .8, .88], dir: [.45, .62, .62] }), sky = new Sky(new THREE.Scene(), { sky: SK, ground: [.2, .32, .38], sh: 56 }); let F, T;
const yaw = (a, b) => Math.atan2(a[0] - b[0], a[1] - b[1]);
const near = P => { const o = []; if (Math.hypot(P.x - 30, P.z) < 9 && P.y < 4) o.push(['hat', 1], ['cq1', 1]); if (P.z < 0 && Math.hypot(P.x - 15.6, P.z + 1.2) < 45 && P.y < 4) o.push(['trk', 1]); return o; };
const cfg = {
  key: 'nautilus', name: '鸚鵡螺號', mats: M, NAMES, ROUGH, tex: new URL('../tex/', import.meta.url).href, S, sky, start: [H.PLAT[0], H.PLAT[1], H.FD, yaw(H.PLAT, [14, 0]), 'site', .02], amb: 0x8e958a, zones, near, far: 9000, sunD: 160,
  parts: [{ k: 'sea', fn: H.sea }, { k: 'seaU', fn: H.seaU, flat: 1 }, { k: 'ice', fn: H.ice }, { k: 'hull', sh: 1, fn: H.hull }, { k: 'stern', sh: 1, fn: H.stern }, { k: 'pr1', sh: 1, fn: H.prop(1) }, { k: 'pr2', sh: 1, fn: H.prop(-1) }, { k: 'deck', z: ['site'], sh: 1, fn: H.deck }, { k: 'ship', fn: H.ship }, { k: 'plat', z: ['site'], sh: 1, fn: H.plat }],
  views: lv => [vw('site', '艇外', site, [['帆罩', 9, 0, 1], ['前艙口', 30, 0, 1], ['觀察平台', ...H.PLAT, 1], ['螺旋槳', -42, 2.6, 1]], { b: [-52, -14, 66, 30], home: low_ ? [4, -12, 64, 30] : [-52, -14, 66, 30], s: low_ ? 6 : 9, r: 24, k0: 6 }), ...LV.map(([l, n]) => vw('l' + l, n, lv(l, { bg: ghost, lw: .06, sg: .25 }), LAB(l), l ? {} : { home: [8, -4, 34, 4] }))],
  text, groups, site: SITE, routes, search: '搜尋艙室，例如 魚雷、餐廳、反應爐', searchTip: '可以改搜「住艙」「控制室」「潛望鏡」。', fallback: '這個艙室的用途，圖上沒有標示。', loading: '正在解纜出航…', credit: '艙室的前後順序、甲板高度與外形比例，量自 1955 年與 1967 年美國海軍公布的剖面圖；內裝對照鸚鵡螺號博物館的照片與美國國家歷史地標文件。反應爐艙與後段輪機艙沒有開放參觀，設備是示意。獨立製作的教學導覽，與潛艇部隊博物館沒有關係。',
  outer: () => ({ n: '鸚鵡螺號', s: DEP[S.dep][0], t: '' }), after: o => F.init(o), tick: (P, dt, cur) => F.tick(P, dt, cur), pre: (cam, P) => { const s = T.dbg.stat(); F.pre(P, s.cur && C.R[s.cur], s.ext); }, onSet: (o, s) => { if ('day' in o) F.onSet(); }, pk: .03,
  quick: { n: '潛水', icon: '<path d="M3 9c2 0 2-1.500 4.500-1.500S10 9 12 9s2-1.500 4.500-1.500S19 9 21 9M12 12v8M8.500 16.500 12 20l3.500-3.500"/>', get: () => S.dep > 0, set: () => F.set(S.dep ? 0 : 2) }
};
T = window.__T = makeTour(C, cfg); sky.scene = T.scene; F = dive(T, sky, () => T.dbg.G); window.__dive = F;
T.free = [36.2, .9, H.FD, 1.35, 'site', 0]; T.free.nf = 1;
T.opts = [{ n: '深度', get: () => S.dep, o: DEP.map(([n], i) => [i, n]), set: v => F.set(+v) }, { n: '時間', get: () => S.day, o: [[0, '白天'], [1, '黃昏'], [2, '夜晚']], set: v => T.set({ day: +v }) }];
run(T);
